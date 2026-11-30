import { Sparkles } from "lucide-react";
import { Badge } from "@/client/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { useI18n } from "@/client/i18n/core";
import { isGoogleRedirect } from "@/shared/google-serp-url";
import type { RankTrackingDeviceResult } from "@/types/schemas/rank-tracking";

const SERP_FEATURE_DEFS = {
  featured_snippet: {
    short: "FS",
    tooltipKey: "widgets.serpFeature.tooltip.featured_snippet",
  },
  people_also_ask: {
    short: "PAA",
    tooltipKey: "widgets.serpFeature.tooltip.people_also_ask",
  },
  ai_overview: {
    short: "AI",
    tooltipKey: "widgets.serpFeature.tooltip.ai_overview",
  },
  local_pack: {
    shortKey: "widgets.serpFeature.short.local_pack",
    tooltipKey: "widgets.serpFeature.tooltip.local_pack",
  },
  knowledge_panel: {
    short: "KP",
    tooltipKey: "widgets.serpFeature.tooltip.knowledge_panel",
  },
  video: {
    shortKey: "widgets.serpFeature.short.video",
    tooltipKey: "widgets.serpFeature.tooltip.video",
  },
  images: {
    shortKey: "widgets.serpFeature.short.images",
    tooltipKey: "widgets.serpFeature.tooltip.images",
  },
  shopping: {
    shortKey: "widgets.serpFeature.short.shopping",
    tooltipKey: "widgets.serpFeature.tooltip.shopping",
  },
  top_stories: {
    shortKey: "widgets.serpFeature.short.top_stories",
    tooltipKey: "widgets.serpFeature.tooltip.top_stories",
  },
} as const;

type SerpFeatureKey = keyof typeof SERP_FEATURE_DEFS;

function isSerpFeatureKey(value: string): value is SerpFeatureKey {
  return Object.hasOwn(SERP_FEATURE_DEFS, value);
}

export function SerpFeatureTags({ features }: { features: string[] }) {
  const { t } = useI18n();
  const notable = features.filter(isSerpFeatureKey);
  if (notable.length === 0) return null;
  return (
    <div className="flex gap-1 flex-wrap">
      {notable.map((feature) => {
        const def = SERP_FEATURE_DEFS[feature];
        const shortLabel = "short" in def ? def.short : t(def.shortKey);
        return (
          <Badge
            key={feature}
            variant="secondary"
            size="sm"
            className="cursor-help"
            title={t(def.tooltipKey)}
          >
            {feature === "ai_overview" && <Sparkles />}
            {shortLabel}
          </Badge>
        );
      })}
    </div>
  );
}

export function DeviceRankCell({
  result,
}: {
  result: RankTrackingDeviceResult;
}) {
  const { t } = useI18n();
  const { position, previousPosition } = result;

  // Nothing at all
  if (position === null && previousPosition === null) {
    return <span className="text-muted-foreground">-</span>;
  }

  // Was ranking, now lost
  if (position === null && previousPosition !== null) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className="w-6 text-right font-mono text-xs text-muted-foreground">
          {previousPosition}
        </span>
        <span className="text-muted-foreground/60">→</span>
        <span className="font-mono rounded px-1.5 py-0.5 text-xs font-semibold bg-destructive/15 text-destructive">
          {t("widgets.rankTable.lost")}
        </span>
      </span>
    );
  }

  // First check — no previous data
  if (previousPosition === null) {
    return <span className="font-mono">{position}</span>;
  }

  // Both exist — show old → new with colored badge
  const change = previousPosition - position!;
  let badgeClass = "bg-muted text-foreground";
  if (change > 0) badgeClass = "bg-success/20 text-success";
  if (change < 0) badgeClass = "bg-warning/20 text-warning";

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="w-6 text-right font-mono text-xs text-muted-foreground">
        {previousPosition}
      </span>
      <span className="text-muted-foreground/60">→</span>
      <span
        className={`font-mono rounded px-1.5 py-0.5 text-xs font-semibold ${badgeClass}`}
      >
        {position}
      </span>
    </span>
  );
}

export function DeviceUrlCell({
  result,
  domain,
}: {
  result: RankTrackingDeviceResult;
  domain: string;
}) {
  const { t } = useI18n();
  if (!result.rankingUrl) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }
  const href = toFullUrl(result.rankingUrl, domain);
  // Until a run resolves them, Google's goto links have no useful path to show.
  if (isGoogleRedirect(result.rankingUrl)) {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-fit text-xs underline"
            />
          }
        >
          {t("widgets.rankTable.viewPage")}
        </TooltipTrigger>
        <TooltipContent>
          {t("widgets.rankTable.hiddenUrlTooltip")}
        </TooltipContent>
      </Tooltip>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block truncate text-xs hover:underline"
      title={result.rankingUrl}
    >
      {toPath(result.rankingUrl)}
    </a>
  );
}

export function VolumeCell({ value }: { value: number | null }) {
  const { formatNumber } = useI18n();
  if (value == null) return <span className="text-muted-foreground">-</span>;
  return (
    <span className="font-mono text-sm">
      {formatNumber(value, {
        notation: "compact",
        maximumFractionDigits: 1,
      })}
    </span>
  );
}

export function CpcCell({ value }: { value: number | null }) {
  if (value == null) return <span className="text-muted-foreground">-</span>;
  return <span className="font-mono text-sm">${value.toFixed(2)}</span>;
}

function toPath(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

function toFullUrl(url: string, domain: string): string {
  if (url.startsWith("http")) return url;
  return `https://${domain}${url}`;
}
