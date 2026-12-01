import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { useI18n } from "@/client/i18n";
import {
  RESEARCH_SCOPES,
  RESEARCH_SCOPE_EXAMPLES,
  type ResearchScope,
} from "@/shared/researchScope";

type Props = {
  value: ResearchScope;
  onChange: (scope: ResearchScope) => void;
  /** Greys the whole control (e.g. a brand-keyword lookup) with this reason. */
  disabledReason?: string;
  className?: string;
  "aria-label"?: string;
};

const SCOPE_KEY_MAP = {
  exact_url: {
    label: "common.researchScope.exactUrl.label",
    description: "common.researchScope.exactUrl.description",
  },
  subfolder: {
    label: "common.researchScope.subfolder.label",
    description: "common.researchScope.subfolder.description",
  },
  domain: {
    label: "common.researchScope.domain.label",
    description: "common.researchScope.domain.description",
  },
  subdomains: {
    label: "common.researchScope.subdomains.label",
    description: "common.researchScope.subdomains.description",
  },
} as const satisfies Record<
  ResearchScope,
  {
    label:
      | "common.researchScope.exactUrl.label"
      | "common.researchScope.subfolder.label"
      | "common.researchScope.domain.label"
      | "common.researchScope.subdomains.label";
    description:
      | "common.researchScope.exactUrl.description"
      | "common.researchScope.subfolder.description"
      | "common.researchScope.domain.description"
      | "common.researchScope.subdomains.description";
  }
>;

/**
 * The shared research-scope selector: Exact URL / Subfolder / Domain /
 * Subdomains. Each option explains what it covers. Every research input that
 * accepts a URL or domain renders this next to the input so scope is explicit
 * instead of inferred.
 */
export function ResearchScopeSelect({
  value,
  onChange,
  disabledReason,
  className,
  "aria-label": ariaLabel,
}: Props) {
  const { t } = useI18n();
  const items = RESEARCH_SCOPES.map((scope) => ({
    value: scope,
    label: t(SCOPE_KEY_MAP[scope].label),
  }));

  return (
    <Select
      items={items}
      value={value}
      onValueChange={(scope) => {
        if (scope != null) onChange(scope);
      }}
      disabled={disabledReason != null}
    >
      <SelectTrigger
        className={className}
        aria-label={ariaLabel ?? t("common.researchScope.ariaLabel")}
        title={disabledReason}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false} className="w-72">
        {RESEARCH_SCOPES.map((scope) => (
          <SelectItem key={scope} value={scope} className="items-start py-1.5">
            <span className="flex flex-col whitespace-normal">
              <span>{t(SCOPE_KEY_MAP[scope].label)}</span>
              <span className="text-xs text-muted-foreground">
                {t(SCOPE_KEY_MAP[scope].description)}
              </span>
              <span className="font-mono text-xs text-muted-foreground/70">
                {RESEARCH_SCOPE_EXAMPLES[scope]}
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
