import {
  AUDIT_ISSUE_TYPES,
  type AuditIssueType,
  type IssueSeverity,
} from "@/shared/audit-issues";
import { RENDERED_CRAWL_TIME_LIMIT_HOURS } from "@/shared/audit-limits";
import {
  tSync,
  type TranslationKey,
  type TranslationParamsArgs,
} from "@/client/i18n";

interface LocalizedAuditIssue {
  severity: IssueSeverity;
  title: string;
  explanation: string;
  howToFix: string;
}

type StaticAuditIssueKey = {
  [K in TranslationKey]: K extends `auditIssues.${string}`
    ? TranslationParamsArgs<K> extends []
      ? K
      : never
    : never;
}[TranslationKey];

type StaticAuditIssueType = Exclude<AuditIssueType, "crawl-time-limit">;

type AuditIssueKeyEntry = {
  title: StaticAuditIssueKey;
  explanation: StaticAuditIssueKey;
  howToFix: StaticAuditIssueKey;
};

const STATIC_ISSUE_KEYS: Record<StaticAuditIssueType, AuditIssueKeyEntry> = {
  "blocked-page": {
    title: "auditIssues.blocked-page.title",
    explanation: "auditIssues.blocked-page.explanation",
    howToFix: "auditIssues.blocked-page.howToFix",
  },
  "javascript-rendering-suspected": {
    title: "auditIssues.javascript-rendering-suspected.title",
    explanation: "auditIssues.javascript-rendering-suspected.explanation",
    howToFix: "auditIssues.javascript-rendering-suspected.howToFix",
  },
  "rate-limited-page": {
    title: "auditIssues.rate-limited-page.title",
    explanation: "auditIssues.rate-limited-page.explanation",
    howToFix: "auditIssues.rate-limited-page.howToFix",
  },
  "crawl-rate-limited": {
    title: "auditIssues.crawl-rate-limited.title",
    explanation: "auditIssues.crawl-rate-limited.explanation",
    howToFix: "auditIssues.crawl-rate-limited.howToFix",
  },
  "crawl-credits-exhausted": {
    title: "auditIssues.crawl-credits-exhausted.title",
    explanation: "auditIssues.crawl-credits-exhausted.explanation",
    howToFix: "auditIssues.crawl-credits-exhausted.howToFix",
  },
  "crawl-page-limit": {
    title: "auditIssues.crawl-page-limit.title",
    explanation: "auditIssues.crawl-page-limit.explanation",
    howToFix: "auditIssues.crawl-page-limit.howToFix",
  },
  "server-error": {
    title: "auditIssues.server-error.title",
    explanation: "auditIssues.server-error.explanation",
    howToFix: "auditIssues.server-error.howToFix",
  },
  "broken-internal-link": {
    title: "auditIssues.broken-internal-link.title",
    explanation: "auditIssues.broken-internal-link.explanation",
    howToFix: "auditIssues.broken-internal-link.howToFix",
  },
  "missing-title": {
    title: "auditIssues.missing-title.title",
    explanation: "auditIssues.missing-title.explanation",
    howToFix: "auditIssues.missing-title.howToFix",
  },
  "broken-page": {
    title: "auditIssues.broken-page.title",
    explanation: "auditIssues.broken-page.explanation",
    howToFix: "auditIssues.broken-page.howToFix",
  },
  "duplicate-title": {
    title: "auditIssues.duplicate-title.title",
    explanation: "auditIssues.duplicate-title.explanation",
    howToFix: "auditIssues.duplicate-title.howToFix",
  },
  "duplicate-meta-description": {
    title: "auditIssues.duplicate-meta-description.title",
    explanation: "auditIssues.duplicate-meta-description.explanation",
    howToFix: "auditIssues.duplicate-meta-description.howToFix",
  },
  "duplicate-content": {
    title: "auditIssues.duplicate-content.title",
    explanation: "auditIssues.duplicate-content.explanation",
    howToFix: "auditIssues.duplicate-content.howToFix",
  },
  "missing-meta-description": {
    title: "auditIssues.missing-meta-description.title",
    explanation: "auditIssues.missing-meta-description.explanation",
    howToFix: "auditIssues.missing-meta-description.howToFix",
  },
  "missing-h1": {
    title: "auditIssues.missing-h1.title",
    explanation: "auditIssues.missing-h1.explanation",
    howToFix: "auditIssues.missing-h1.howToFix",
  },
  "multiple-h1": {
    title: "auditIssues.multiple-h1.title",
    explanation: "auditIssues.multiple-h1.explanation",
    howToFix: "auditIssues.multiple-h1.howToFix",
  },
  "redirect-chain": {
    title: "auditIssues.redirect-chain.title",
    explanation: "auditIssues.redirect-chain.explanation",
    howToFix: "auditIssues.redirect-chain.howToFix",
  },
  "redirect-loop": {
    title: "auditIssues.redirect-loop.title",
    explanation: "auditIssues.redirect-loop.explanation",
    howToFix: "auditIssues.redirect-loop.howToFix",
  },
  "canonical-conflict": {
    title: "auditIssues.canonical-conflict.title",
    explanation: "auditIssues.canonical-conflict.explanation",
    howToFix: "auditIssues.canonical-conflict.howToFix",
  },
  "thin-content": {
    title: "auditIssues.thin-content.title",
    explanation: "auditIssues.thin-content.explanation",
    howToFix: "auditIssues.thin-content.howToFix",
  },
  "images-missing-alt": {
    title: "auditIssues.images-missing-alt.title",
    explanation: "auditIssues.images-missing-alt.explanation",
    howToFix: "auditIssues.images-missing-alt.howToFix",
  },
  "orphan-page": {
    title: "auditIssues.orphan-page.title",
    explanation: "auditIssues.orphan-page.explanation",
    howToFix: "auditIssues.orphan-page.howToFix",
  },
  "no-outgoing-links": {
    title: "auditIssues.no-outgoing-links.title",
    explanation: "auditIssues.no-outgoing-links.explanation",
    howToFix: "auditIssues.no-outgoing-links.howToFix",
  },
  "title-too-long": {
    title: "auditIssues.title-too-long.title",
    explanation: "auditIssues.title-too-long.explanation",
    howToFix: "auditIssues.title-too-long.howToFix",
  },
  "title-too-short": {
    title: "auditIssues.title-too-short.title",
    explanation: "auditIssues.title-too-short.explanation",
    howToFix: "auditIssues.title-too-short.howToFix",
  },
  "meta-description-too-long": {
    title: "auditIssues.meta-description-too-long.title",
    explanation: "auditIssues.meta-description-too-long.explanation",
    howToFix: "auditIssues.meta-description-too-long.howToFix",
  },
  "meta-description-too-short": {
    title: "auditIssues.meta-description-too-short.title",
    explanation: "auditIssues.meta-description-too-short.explanation",
    howToFix: "auditIssues.meta-description-too-short.howToFix",
  },
  "heading-order-skip": {
    title: "auditIssues.heading-order-skip.title",
    explanation: "auditIssues.heading-order-skip.explanation",
    howToFix: "auditIssues.heading-order-skip.howToFix",
  },
  "slow-response": {
    title: "auditIssues.slow-response.title",
    explanation: "auditIssues.slow-response.explanation",
    howToFix: "auditIssues.slow-response.howToFix",
  },
  "noindex-page": {
    title: "auditIssues.noindex-page.title",
    explanation: "auditIssues.noindex-page.explanation",
    howToFix: "auditIssues.noindex-page.howToFix",
  },
  "canonicalized-page": {
    title: "auditIssues.canonicalized-page.title",
    explanation: "auditIssues.canonicalized-page.explanation",
    howToFix: "auditIssues.canonicalized-page.howToFix",
  },
  "deep-page": {
    title: "auditIssues.deep-page.title",
    explanation: "auditIssues.deep-page.explanation",
    howToFix: "auditIssues.deep-page.howToFix",
  },
};

function resolveOrFallback(
  key: TranslationKey,
  fallback: string,
  resolved: string,
): string {
  return resolved === key ? fallback : resolved;
}

function isAuditIssueType(issueType: string): issueType is AuditIssueType {
  return Object.hasOwn(AUDIT_ISSUE_TYPES, issueType);
}

export function getLocalizedAuditIssue(
  type: AuditIssueType,
  t: typeof tSync = tSync,
): LocalizedAuditIssue {
  const descriptor = AUDIT_ISSUE_TYPES[type];
  if (type === "crawl-time-limit") {
    return {
      severity: descriptor.severity,
      title: resolveOrFallback(
        "auditIssues.crawl-time-limit.title",
        descriptor.title,
        t("auditIssues.crawl-time-limit.title"),
      ),
      explanation: resolveOrFallback(
        "auditIssues.crawl-time-limit.explanation",
        descriptor.explanation,
        t("auditIssues.crawl-time-limit.explanation", {
          hours: RENDERED_CRAWL_TIME_LIMIT_HOURS,
        }),
      ),
      howToFix: resolveOrFallback(
        "auditIssues.crawl-time-limit.howToFix",
        descriptor.howToFix,
        t("auditIssues.crawl-time-limit.howToFix"),
      ),
    };
  }

  const keys = STATIC_ISSUE_KEYS[type];
  return {
    severity: descriptor.severity,
    title: resolveOrFallback(keys.title, descriptor.title, t(keys.title)),
    explanation: resolveOrFallback(
      keys.explanation,
      descriptor.explanation,
      t(keys.explanation),
    ),
    howToFix: resolveOrFallback(
      keys.howToFix,
      descriptor.howToFix,
      t(keys.howToFix),
    ),
  };
}

/**
 * String-keyed lookup for issue rows read from the database, where an unknown
 * or retired issue type returns `null` rather than throwing.
 */
export function getLocalizedIssueDescriptor(
  issueType: string,
  t: typeof tSync = tSync,
): LocalizedAuditIssue | null {
  if (!isAuditIssueType(issueType)) return null;
  return getLocalizedAuditIssue(issueType, t);
}
