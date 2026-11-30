import { tSync, type TranslationKey } from "@/client/i18n";
import type { ResearchScope } from "@/shared/researchScope";

const SCOPE_LABEL_KEYS = {
  exact_url: "common.researchScope.exactUrl.label",
  subfolder: "common.researchScope.subfolder.label",
  domain: "common.researchScope.domain.label",
  subdomains: "common.researchScope.subdomains.label",
} as const satisfies Record<ResearchScope, TranslationKey>;

export function getResearchScopeLabel(
  scope: ResearchScope,
  t: typeof tSync = tSync,
): string {
  return t(SCOPE_LABEL_KEYS[scope]);
}

export function localizeResearchTargetError(
  message: string,
  t: typeof tSync = tSync,
): string {
  switch (message) {
    case "Enter a domain or URL":
      return t("domain.validation.domainOrUrlRequired");
    case "Enter a valid domain like example.com":
      return t("domain.validation.invalidDomain");
    case "URLs with embedded credentials are not supported":
      return t("domain.validation.embeddedCredentials");
    case "Add a path to use Subfolder (e.g. example.com/blog)":
      return t("domain.validation.subfolderNeedsPath");
    case "Remove the query string or fragment (? or #) to look up an exact page":
      return t("backlinks.validation.exactUrlNoQueryOrHash");
    default:
      return message;
  }
}
