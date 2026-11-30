import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerMessages, setLocale } from "@/client/i18n";
import { enMessages } from "@/client/i18n/messages/en";
import { zhCnMessages } from "@/client/i18n/messages/zh-CN";
import {
  getAuthErrorMessage,
  getStandardErrorMessage,
  getUnexpectedErrorMessage,
} from "@/client/lib/error-messages";

describe("getStandardErrorMessage", () => {
  beforeEach(async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("navigator", { languages: ["en-US"], language: "en-US" });
    vi.stubGlobal("document", { documentElement: { lang: "en" } });
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    });
    registerMessages("en", enMessages);
    registerMessages("zh-CN", zhCnMessages);
    await setLocale("en");
  });

  afterEach(async () => {
    await setLocale("en");
    vi.unstubAllGlobals();
  });

  it("maps known error codes to standard copy", () => {
    expect(getStandardErrorMessage(new Error("PAYMENT_REQUIRED"))).toBe(
      "An active hosted subscription is required before you can use OpenSEO.",
    );
  });

  it("returns custom messages when the error is not a shared code", () => {
    expect(
      getStandardErrorMessage(new Error("Something failed: try again")),
    ).toBe("Something failed: try again");
    expect(getStandardErrorMessage("non-error", "Fallback message")).toBe(
      "Fallback message",
    );
    expect(
      getAuthErrorMessage(
        { code: "UNKNOWN", message: "Custom auth failure" },
        "Fallback message",
      ),
    ).toBe("Custom auth failure");
    expect(getAuthErrorMessage(null, "Fallback message")).toBe(
      "Fallback message",
    );
  });

  it("switches standard, unexpected, and Better Auth error messages dynamically between locales", async () => {
    await setLocale("zh-CN");

    expect(getStandardErrorMessage(new Error("PAYMENT_REQUIRED"))).toBe(
      zhCnMessages["errors.code.paymentRequired"],
    );
    expect(getUnexpectedErrorMessage()).toBe(
      zhCnMessages["errors.unexpected.selfhost"],
    );
    expect(
      getAuthErrorMessage(
        { code: "ORGANIZATION_ALREADY_EXISTS" },
        "Fallback message",
      ),
    ).toBe(zhCnMessages["errors.auth.organizationAlreadyExists"]);
    expect(
      getAuthErrorMessage({ code: "INVALID_API_KEY" }, "Fallback message"),
    ).toBe(zhCnMessages["errors.auth.invalidApiKey"]);
    expect(
      getAuthErrorMessage({ code: "RATE_LIMITED" }, "Fallback message"),
    ).toBe(zhCnMessages["errors.auth.rateLimited"]);
    expect(
      getAuthErrorMessage({ code: "KEY_NOT_FOUND" }, "Fallback message"),
    ).toBe(zhCnMessages["errors.auth.apiKeyNotFound"]);
    expect(
      getAuthErrorMessage(
        { code: "USER_NOT_MEMBER_OF_ORGANIZATION" },
        "Fallback message",
      ),
    ).toBe(zhCnMessages["errors.auth.notOrganizationMember"]);
    expect(
      getAuthErrorMessage(
        { code: "YOU_ARE_NOT_ALLOWED_TO_DELETE_THIS_MEMBER" },
        "Fallback message",
      ),
    ).toBe(zhCnMessages["errors.auth.notAllowedToRemoveMember"]);
  });
});
