import {
  Bookmark,
  Bot,
  Brain,
  ChartLine,
  ClipboardCheck,
  FileText,
  Globe,
  LayoutDashboard,
  Link2,
  MapPin,
  MessageSquare,
  Search,
  TrendingUp,
} from "lucide-react";
import { linkOptions } from "@tanstack/react-router";
import { GoogleGlyphMuted } from "@/client/features/gsc/GoogleGlyph";

const projectNavItems = [
  {
    to: "/p/$projectId" as const,
    labelKey: "nav.dashboard" as const,
    icon: LayoutDashboard,
    // Without exact matching, the index path is a prefix of every project
    // route and the Dashboard item would render active everywhere.
    activeOptions: { exact: true, includeSearch: false },
  },
  {
    to: "/p/$projectId/keywords" as const,
    labelKey: "nav.keywordResearch" as const,
    icon: Search,
  },
  {
    to: "/p/$projectId/saved" as const,
    labelKey: "nav.savedKeywords" as const,
    icon: Bookmark,
  },
  {
    to: "/p/$projectId/rank-tracking" as const,
    labelKey: "nav.rankTracking" as const,
    icon: TrendingUp,
  },
  {
    to: "/p/$projectId/local-seo" as const,
    labelKey: "nav.localSeo" as const,
    icon: MapPin,
  },
  {
    to: "/p/$projectId/search-performance" as const,
    labelKey: "nav.gscInsights" as const,
    icon: GoogleGlyphMuted,
  },
  {
    to: "/p/$projectId/domain" as const,
    labelKey: "nav.domainOverview" as const,
    icon: Globe,
  },
  {
    to: "/p/$projectId/backlinks" as const,
    labelKey: "nav.backlinks" as const,
    icon: Link2,
  },
  {
    to: "/p/$projectId/audit" as const,
    labelKey: "nav.siteAudit" as const,
    icon: ClipboardCheck,
  },
  {
    to: "/p/$projectId/ai-visibility" as const,
    labelKey: "nav.promptTracking" as const,
    icon: ChartLine,
    activeOptions: { exact: true, includeSearch: false },
  },
  {
    to: "/p/$projectId/ai-visibility/research" as const,
    labelKey: "nav.promptResearch" as const,
    icon: Search,
  },
  {
    to: "/p/$projectId/prompt-explorer" as const,
    labelKey: "nav.promptExplorer" as const,
    icon: MessageSquare,
  },
  {
    to: "/p/$projectId/reports" as const,
    labelKey: "nav.reports" as const,
    icon: FileText,
  },
  {
    to: "/p/$projectId/context" as const,
    labelKey: "nav.context" as const,
    icon: Brain,
  },
] as const;

// Project-independent. Rendered inside the project "AI Tools" group when a project
// is selected, and on its own (connectNavGroup) when none is.
const aiNavItem = linkOptions({
  to: "/ai" as const,
  labelKey: "nav.agentSetup" as const,
  icon: Bot,
});

// Shown only when no project is selected; with a project, Agent setup lives in
// the "AI Tools" group below.
export const connectNavGroup = {
  labelKey: "nav.group.aiTools" as const,
  items: [aiNavItem],
};

function getProjectNavItems(projectId: string) {
  return linkOptions(
    projectNavItems.map((item) => ({
      ...item,
      params: { projectId },
      search: {},
    })),
  );
}

// Grouped by scope: "My Site" is the project's own domain (tracked data),
// "Research" is point-at-anything lookup tools.
export function getProjectNavGroups(projectId: string) {
  const all = getProjectNavItems(projectId);
  const byPath = <TPath extends (typeof projectNavItems)[number]["to"]>(
    path: TPath,
  ) =>
    all.find(
      (i): i is Extract<(typeof all)[number], { to: TPath }> => i.to === path,
    )!;

  return [
    {
      labelKey: "nav.group.overview" as const,
      items: [byPath("/p/$projectId")],
    },
    {
      labelKey: "nav.group.research" as const,
      items: [
        byPath("/p/$projectId/keywords"),
        byPath("/p/$projectId/domain"),
        byPath("/p/$projectId/backlinks"),
      ],
    },
    {
      labelKey: "nav.group.aiVisibility" as const,
      items: [
        byPath("/p/$projectId/ai-visibility/research"),
        byPath("/p/$projectId/prompt-explorer"),
        byPath("/p/$projectId/ai-visibility"),
      ],
    },
    {
      labelKey: "nav.group.mySite" as const,
      items: [
        byPath("/p/$projectId/search-performance"),
        byPath("/p/$projectId/rank-tracking"),
        byPath("/p/$projectId/local-seo"),
        byPath("/p/$projectId/saved"),
        byPath("/p/$projectId/audit"),
      ],
    },
    {
      labelKey: "nav.group.aiTools" as const,
      items: [
        byPath("/p/$projectId/reports"),
        byPath("/p/$projectId/context"),
        aiNavItem,
      ],
    },
  ];
}

export const dataforseoHelpLinkOptions = linkOptions({
  to: "/help/dataforseo-api-key",
});
