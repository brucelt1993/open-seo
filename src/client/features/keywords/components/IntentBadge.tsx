import type { KeywordIntent } from "@/types/keywords";
import { Badge } from "@/client/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { useI18n, type TranslationKey } from "@/client/i18n";

const VARIANTS: Record<
  KeywordIntent,
  "info" | "warning" | "success" | "soft" | "secondary"
> = {
  informational: "info",
  commercial: "warning",
  transactional: "success",
  navigational: "soft",
  unknown: "secondary",
};

const SHORT_LABEL_KEYS = {
  informational: "keywords.intent.short.informational",
  commercial: "keywords.intent.short.commercial",
  transactional: "keywords.intent.short.transactional",
  navigational: "keywords.intent.short.navigational",
  unknown: "keywords.intent.short.unknown",
} as const satisfies Record<KeywordIntent, TranslationKey>;

/** Full intent labels, shared with the keyword filters so both stay in sync. */
export const INTENT_LABEL_KEYS = {
  informational: "keywords.intent.informational",
  commercial: "keywords.intent.commercial",
  transactional: "keywords.intent.transactional",
  navigational: "keywords.intent.navigational",
  unknown: "keywords.intent.unknown",
} as const satisfies Record<KeywordIntent, TranslationKey>;

const DESCRIPTION_KEYS = {
  informational: "keywords.intent.description.informational",
  commercial: "keywords.intent.description.commercial",
  transactional: "keywords.intent.description.transactional",
  navigational: "keywords.intent.description.navigational",
  unknown: "keywords.intent.description.unknown",
} as const satisfies Record<KeywordIntent, TranslationKey>;

export function IntentBadge({ intent }: { intent: KeywordIntent }) {
  const { t } = useI18n();
  const label = t(INTENT_LABEL_KEYS[intent]);

  return (
    <Tooltip>
      <TooltipTrigger
        delay={0}
        render={
          <Badge
            variant={VARIANTS[intent]}
            tabIndex={0}
            className="h-6 min-w-11 cursor-help font-semibold"
          />
        }
        aria-label={t("keywords.intent.ariaLabel", { label })}
      >
        {t(SHORT_LABEL_KEYS[intent])}
      </TooltipTrigger>
      <TooltipContent className="flex-col items-start gap-1">
        <span className="font-semibold">{label}</span>
        <span>{t(DESCRIPTION_KEYS[intent])}</span>
      </TooltipContent>
    </Tooltip>
  );
}
