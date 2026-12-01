import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerMessages, setLocale } from "@/client/i18n";
import { enMessages } from "@/client/i18n/messages/en";
import { zhCnMessages } from "@/client/i18n/messages/zh-CN";
import { AI_PROMPT_LIMIT } from "@/shared/ai-visibility";
import {
  AI_PROMPT_MAX_LENGTH,
  AI_TOPIC_MAX_LENGTH,
} from "@/types/schemas/ai-visibility";
import {
  localizeAiFailureMessage,
  parseTrackerDraftPatch,
} from "./aiVisibilityLabels";

function baseDraft() {
  return {
    engines: ["chatgpt"] as const,
    locationCode: 2840,
    languageCode: "en",
    topic: {
      name: "SEO Tools",
      prompts: ["Best SEO tools for agencies", "", ""],
    },
  };
}

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("navigator", { languages: ["en-US"], language: "en-US" });
  vi.stubGlobal("document", { documentElement: { lang: "en" } });
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
    dispatchEvent: () => true,
  });
  registerMessages("en", enMessages);
  registerMessages("zh-CN", zhCnMessages);
});

afterEach(async () => {
  await setLocale("en");
  vi.unstubAllGlobals();
});

describe("parseTrackerDraftPatch", () => {
  it("localizes validation errors instead of leaking raw Zod messages in zh-CN", async () => {
    await setLocale("zh-CN");
    const draft = baseDraft();

    expect(
      parseTrackerDraftPatch(
        { ...draft, engines: [] },
        { adding: false, hasTracker: true },
      ),
    ).toEqual({
      ok: false,
      message: zhCnMessages["aiVisibilitySetup.editor.engineRequired"],
    });

    expect(
      parseTrackerDraftPatch(
        {
          ...draft,
          engines: [...draft.engines],
          topic: { name: "   ", prompts: ["Valid prompt"] },
        },
        { adding: true, hasTracker: true },
      ),
    ).toEqual({
      ok: false,
      message: zhCnMessages["aiVisibilitySetup.editor.topicRequired"],
    });

    expect(
      parseTrackerDraftPatch(
        {
          ...draft,
          engines: [...draft.engines],
          topic: { name: "   ", prompts: ["   ", ""] },
        },
        { adding: true, hasTracker: true },
      ),
    ).toEqual({
      ok: false,
      message: zhCnMessages["aiVisibilitySetup.editor.addPromptRequired"],
    });

    expect(
      parseTrackerDraftPatch(
        {
          ...draft,
          engines: [...draft.engines],
          topic: {
            name: "x".repeat(AI_TOPIC_MAX_LENGTH + 1),
            prompts: ["Valid prompt"],
          },
        },
        { adding: true, hasTracker: true },
      ),
    ).toEqual({
      ok: false,
      message: "主题名称请控制在 100 个字符以内。",
    });

    expect(
      parseTrackerDraftPatch(
        {
          ...draft,
          engines: [...draft.engines],
          topic: {
            name: "SEO Tools",
            prompts: ["p".repeat(AI_PROMPT_MAX_LENGTH + 1)],
          },
        },
        { adding: true, hasTracker: true },
      ),
    ).toEqual({
      ok: false,
      message: "每条提示词请控制在 2,000 个字符以内。",
    });

    expect(
      parseTrackerDraftPatch(
        {
          ...draft,
          engines: [...draft.engines],
          topic: {
            name: "SEO Tools",
            prompts: Array.from(
              { length: AI_PROMPT_LIMIT + 1 },
              (_, i) => `Prompt ${i}`,
            ),
          },
        },
        { adding: true, hasTracker: true },
      ),
    ).toEqual({
      ok: false,
      message: "单次最多添加 300 条提示词。",
    });
  });

  it("parses valid settings and prompt-addition drafts cleanly", () => {
    const draft = baseDraft();
    expect(
      parseTrackerDraftPatch(
        { ...draft, engines: [...draft.engines] },
        { adding: false, hasTracker: true },
      ),
    ).toEqual({
      ok: true,
      patch: {
        engines: ["chatgpt"],
        locationCode: 2840,
        languageCode: "en",
      },
    });

    expect(
      parseTrackerDraftPatch(
        {
          ...draft,
          engines: [...draft.engines],
          topic: {
            name: "  SEO Tools  ",
            prompts: ["  Best SEO tools  ", "   "],
          },
        },
        { adding: true, hasTracker: true },
      ),
    ).toEqual({
      ok: true,
      patch: {
        prompts: [{ text: "Best SEO tools", topic: "SEO Tools" }],
      },
    });
  });
});

describe("localizeAiFailureMessage", () => {
  it("translates startRun and scheduled skip reasons in zh-CN", async () => {
    await setLocale("zh-CN");
    const cases: Array<[string, string]> = [
      [
        "Add or unpause prompts before starting a check.",
        zhCnMessages["aiVisibility.errors.noActivePrompts"],
      ],
      [
        "An operator must configure DATAFORSEO_API_KEY before collection. Your saved tracker remains available.",
        zhCnMessages["aiVisibility.errors.providerNotConfigured"],
      ],
      [
        "The selected project is not available for collection.",
        zhCnMessages["aiVisibility.errors.projectUnavailable"],
      ],
      [
        "Choose active prompt IDs from this tracker. Archived or paused prompts cannot be checked.",
        zhCnMessages["aiVisibility.errors.invalidPromptSelection"],
      ],
      [
        "A check is already collecting answers. Read that run instead of starting another; this check was not started or charged.",
        zhCnMessages["aiVisibility.errors.runInProgressDetailed"],
      ],
      [
        "A check is already collecting answers. Try again shortly.",
        zhCnMessages["aiVisibility.errors.runInProgress"],
      ],
      [
        "The scheduled check could not start.",
        zhCnMessages["aiVisibility.errors.scheduledNotStarted"],
      ],
    ];

    for (const [serverMessage, expected] of cases) {
      expect(localizeAiFailureMessage(serverMessage)).toBe(expected);
    }
  });
});
