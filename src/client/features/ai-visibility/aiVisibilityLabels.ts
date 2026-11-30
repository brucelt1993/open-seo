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
  type AiEngine,
  type AiObservationStatus,
  type AiRun,
} from "@/shared/ai-visibility";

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
