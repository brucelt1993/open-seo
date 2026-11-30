import type { widgetsEn } from "../en/widgets";

export const widgetsZhCn = {
  "widgets.loading": "正在加载 OpenSEO 结果…",
  "widgets.openInOpenSeo": "在 OpenSEO 中打开",
  "widgets.refresh": "刷新",
  "widgets.error.withConversation":
    "无法读取这些结果。请让助手重新运行该 OpenSEO 工具。",
  "widgets.error.withoutConversation": "无法读取这些结果。请刷新重试。",
  "widgets.rankTracker.title": "排名追踪",
  "widgets.rankTracker.empty": "暂无排名追踪任务。",
  "widgets.rankTracker.noKeywords": "暂无关键词",
  "widgets.rankTracker.checked": "检查于 {time}",
  "widgets.rankTracker.desktop": "桌面端",
  "widgets.rankTracker.mobile": "移动端",
  "widgets.rankTracker.countSummary": "显示 {shown} / {total} 个关键词",
  "widgets.searchConsole.title": "搜索表现",
  "widgets.serp.title": "Google 搜索结果",
} satisfies Record<keyof typeof widgetsEn, string>;
