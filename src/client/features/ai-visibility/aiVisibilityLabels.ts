import { formatNumber, tSync, type AppLocale } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import {
  getIsoCountryCode,
  LOCATION_OPTIONS,
  SERP_LANGUAGE_OPTIONS,
} from "@/shared/keyword-locations";
import {
  AI_LIVE_ANSWERS_PER_STEP,
  AI_LIVE_STEP_SECONDS,
  AI_PROMPT_LIMIT,
  type AiEngine,
  type AiObservationStatus,
  type AiRun,
} from "@/shared/ai-visibility";
import {
  AI_PROMPT_MAX_LENGTH,
  AI_TOPIC_MAX_LENGTH,
  aiEngineSchema,
  aiTrackerPatchSchema,
  type AiTrackerPatch,
} from "@/types/schemas/ai-visibility";

export const RUN_STATUS_KEYS = {
  queued: "aiVisibility.runStatus.queued",
  running: "aiVisibility.runStatus.running",
  completed: "aiVisibility.runStatus.completed",
  partial: "aiVisibility.runStatus.partial",
  failed: "aiVisibility.runStatus.failed",
} as const satisfies Record<
  AiRun["status"],
  | "aiVisibility.runStatus.queued"
  | "aiVisibility.runStatus.running"
  | "aiVisibility.runStatus.completed"
  | "aiVisibility.runStatus.partial"
  | "aiVisibility.runStatus.failed"
>;

const KNOWN_AI_FAILURE_KEYS = {
  "Our data provider hasn't returned this answer yet. You'll only be charged credits if we get it, and the answer will appear here.":
    "aiVisibility.errors.notArrived",
  "Our data provider hasn't returned some answers yet. You'll only be charged credits for the ones we get.":
    "aiVisibility.errors.notCollected",
  "The last check could not collect answers.": "aiVisibility.errors.runFailed",
  "Collection could not start.": "aiVisibility.errors.notStarted",
  "Collection stopped before it started.":
    "aiVisibility.errors.stoppedBeforeStart",
  "Collection stopped before it finished.": "aiVisibility.errors.stopped",
  "The scheduled check could not start.":
    "aiVisibility.errors.scheduledNotStarted",
  "An operator must configure DATAFORSEO_API_KEY before collection. Your saved tracker remains available.":
    "aiVisibility.errors.providerNotConfigured",
  "The selected project is not available for collection.":
    "aiVisibility.errors.projectUnavailable",
  "Add or unpause prompts before starting a check.":
    "aiVisibility.errors.noActivePrompts",
  "Choose active prompt IDs from this tracker. Archived or paused prompts cannot be checked.":
    "aiVisibility.errors.invalidPromptSelection",
  "A check is already collecting answers. Read that run instead of starting another; this check was not started or charged.":
    "aiVisibility.errors.runInProgressDetailed",
  "A check is already collecting answers. Try again shortly.":
    "aiVisibility.errors.runInProgress",
} as const;

type KnownFailureMessage = keyof typeof KNOWN_AI_FAILURE_KEYS;

function isKnownFailureMessage(
  message: string,
): message is KnownFailureMessage {
  return Object.hasOwn(KNOWN_AI_FAILURE_KEYS, message);
}

export function localizeAiFailureMessage(
  message: string,
  t: typeof tSync = tSync,
): string {
  if (isKnownFailureMessage(message)) {
    return t(KNOWN_AI_FAILURE_KEYS[message]);
  }
  return getStandardErrorMessage(new Error(message));
}

export function localizeObservationStatus(
  status: AiObservationStatus,
  t: typeof tSync = tSync,
): string {
  if (status === "pending") return t("aiVisibility.status.inProgress");
  return status === "completed"
    ? t("aiVisibility.status.completed")
    : t("aiVisibility.status.failed");
}

export function localizeNoAnswerLabel(
  engine: AiEngine,
  t: typeof tSync = tSync,
): string {
  return engine === "google_ai_overview"
    ? t("aiVisibility.status.noAiOverview")
    : t("aiVisibility.status.noSubstantiveAnswer");
}

export function localizeAiCountry(
  locationCode: number,
  locale: AppLocale,
  formatCountryName: (code: string) => string,
  t: typeof tSync = tSync,
): string {
  const option = LOCATION_OPTIONS.find((item) => item.code === locationCode);
  if (!option) {
    return t("aiVisibilitySetup.market.fallbackLocation", {
      code: locationCode,
    });
  }
  if (locale === "en") return option.label;
  return formatCountryName(getIsoCountryCode(locationCode).toUpperCase());
}

export function localizeAiMarket(
  market: { locationCode: number; languageCode: string },
  locale: AppLocale,
  formatCountryName: (code: string) => string,
  t: typeof tSync = tSync,
): string {
  const country = localizeAiCountry(
    market.locationCode,
    locale,
    formatCountryName,
    t,
  );
  const fallbackLanguage =
    SERP_LANGUAGE_OPTIONS.find((option) => option.code === market.languageCode)
      ?.label ?? market.languageCode;
  let language = fallbackLanguage;
  if (locale !== "en") {
    try {
      language =
        new Intl.DisplayNames([locale], { type: "language" }).of(
          market.languageCode,
        ) ?? fallbackLanguage;
    } catch {
      language = fallbackLanguage;
    }
  }
  return t("aiVisibilitySetup.market.pair", { country, language });
}

export function localizeAiLiveRunDuration(
  answers: number,
  t: typeof tSync = tSync,
  formatNumberFn: (value: number) => string = (value) => formatNumber(value),
): string {
  const minutes =
    (Math.ceil(answers / AI_LIVE_ANSWERS_PER_STEP) * AI_LIVE_STEP_SECONDS) / 60;
  if (minutes <= 5) return t("aiVisibilitySetup.duration.fewMinutes");
  if (minutes < 90) {
    return t("aiVisibilitySetup.duration.minutes", {
      count: formatNumberFn(Math.ceil(minutes / 10) * 10),
    });
  }
  return t("aiVisibilitySetup.duration.hours", {
    count: formatNumberFn(Math.round(minutes / 60)),
  });
}

type TrackerDraftInput = {
  locationCode: number;
  languageCode: string;
  engines: AiEngine[];
  topic: { name: string; prompts: string[] };
};

function validatePromptDraft(
  topic: TrackerDraftInput["topic"],
  t: typeof tSync,
  formatNumberFn: (value: number) => string,
):
  | { ok: true; prompts: { text: string; topic: string }[] }
  | { ok: false; message: string } {
  const trimmedPrompts = topic.prompts
    .map((text) => text.trim())
    .filter(Boolean);
  if (trimmedPrompts.length === 0) {
    return {
      ok: false,
      message: t("aiVisibilitySetup.editor.addPromptRequired"),
    };
  }
  if (trimmedPrompts.length > AI_PROMPT_LIMIT) {
    return {
      ok: false,
      message: t("aiVisibilitySetup.editor.tooManyPrompts", {
        max: formatNumberFn(AI_PROMPT_LIMIT),
      }),
    };
  }
  const topicName = topic.name.trim();
  if (!topicName) {
    return {
      ok: false,
      message: t("aiVisibilitySetup.editor.topicRequired"),
    };
  }
  if (topicName.length > AI_TOPIC_MAX_LENGTH) {
    return {
      ok: false,
      message: t("aiVisibilitySetup.editor.topicTooLong", {
        max: formatNumberFn(AI_TOPIC_MAX_LENGTH),
      }),
    };
  }
  if (trimmedPrompts.some((text) => text.length > AI_PROMPT_MAX_LENGTH)) {
    return {
      ok: false,
      message: t("aiVisibilitySetup.editor.promptTooLong", {
        max: formatNumberFn(AI_PROMPT_MAX_LENGTH),
      }),
    };
  }
  return {
    ok: true,
    prompts: trimmedPrompts.map((text) => ({ text, topic: topicName })),
  };
}

function mapTrackerPatchIssue(
  issue: { path: PropertyKey[]; code: string },
  t: typeof tSync,
  formatNumberFn: (value: number) => string,
): string {
  const [root, , nested] = issue.path;
  if (root === "engines" && issue.code === "too_small") {
    return t("aiVisibilitySetup.editor.engineRequired");
  }
  if (root === "prompts") {
    if (nested === "topic") {
      return issue.code === "too_big"
        ? t("aiVisibilitySetup.editor.topicTooLong", {
            max: formatNumberFn(AI_TOPIC_MAX_LENGTH),
          })
        : t("aiVisibilitySetup.editor.topicRequired");
    }
    if (nested === "text" && issue.code === "too_big") {
      return t("aiVisibilitySetup.editor.promptTooLong", {
        max: formatNumberFn(AI_PROMPT_MAX_LENGTH),
      });
    }
    if (nested === undefined && issue.code === "too_big") {
      return t("aiVisibilitySetup.editor.tooManyPrompts", {
        max: formatNumberFn(AI_PROMPT_LIMIT),
      });
    }
  }
  return t("errors.code.validation");
}

export function parseTrackerDraftPatch(
  draft: TrackerDraftInput,
  options: { adding: boolean; hasTracker: boolean },
  t: typeof tSync = tSync,
  formatNumberFn: (value: number) => string = (value) => formatNumber(value),
): { ok: true; patch: AiTrackerPatch } | { ok: false; message: string } {
  const includeTrackingFields = !(options.adding && options.hasTracker);
  if (includeTrackingFields && draft.engines.length === 0) {
    return {
      ok: false,
      message: t("aiVisibilitySetup.editor.engineRequired"),
    };
  }
  if (
    includeTrackingFields &&
    draft.engines.length > aiEngineSchema.options.length
  ) {
    return { ok: false, message: t("errors.code.validation") };
  }
  let prompts: { text: string; topic: string }[] | undefined;
  if (options.adding) {
    const promptValidation = validatePromptDraft(
      draft.topic,
      t,
      formatNumberFn,
    );
    if (!promptValidation.ok) return promptValidation;
    prompts = promptValidation.prompts;
  }
  const parsed = aiTrackerPatchSchema.safeParse({
    ...(includeTrackingFields
      ? {
          engines: draft.engines,
          locationCode: draft.locationCode,
          languageCode: draft.languageCode,
        }
      : {}),
    prompts,
  });
  if (!parsed.success) {
    const messages = [
      ...new Set(
        parsed.error.issues.map((issue) =>
          mapTrackerPatchIssue(issue, t, formatNumberFn),
        ),
      ),
    ];
    return {
      ok: false,
      message: messages.join(" ") || t("errors.code.validation"),
    };
  }
  return { ok: true, patch: parsed.data };
}
