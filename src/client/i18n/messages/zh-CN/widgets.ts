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
  "widgets.table.selectRow": "选择该行",
  "widgets.table.selectAllRows": "全选所有行",
  "widgets.table.noFilteredRowsTitle": "没有符合筛选条件的数据",
  "widgets.table.noFilteredRowsDescription":
    "调整或清空筛选条件以查看更多数据。",
  "widgets.table.clearFilters": "清空筛选",
  "widgets.table.sortBy": "按{label}排序",
  "widgets.pagination.rowsPerPage": "每页行数",
  "widgets.pagination.page": "第 {page} 页",
  "widgets.pagination.pageOf": "第 {page} / {totalPages} 页",
  "widgets.pagination.rowsRange": "第 {start}–{end} 条",
  "widgets.pagination.rowsRangeTotal": "第 {start}–{end} 条，共 {total} 条",
  "widgets.pagination.previousPage": "上一页",
  "widgets.pagination.nextPage": "下一页",
  "widgets.rankTable.lost": "跌出",
  "widgets.rankTable.viewPage": "查看页面",
  "widgets.rankTable.hiddenUrlTooltip": "Google 隐藏了该页面的地址。",
  "widgets.serpFeature.short.local_pack": "本地",
  "widgets.serpFeature.short.video": "视频",
  "widgets.serpFeature.short.images": "图片",
  "widgets.serpFeature.short.shopping": "购物",
  "widgets.serpFeature.short.top_stories": "资讯",
  "widgets.serpFeature.tooltip.featured_snippet":
    "精选摘要（Featured Snippet）——搜索结果顶部的高亮答案框",
  "widgets.serpFeature.tooltip.people_also_ask":
    "大家还问（People Also Ask）——可展开的相关问题",
  "widgets.serpFeature.tooltip.ai_overview":
    "AI 概览（AI Overview）——搜索结果顶部的 AI 生成摘要",
  "widgets.serpFeature.tooltip.local_pack":
    "本地商户包（Local Pack）——带地图的本地商家列表",
  "widgets.serpFeature.tooltip.knowledge_panel":
    "知识面板（Knowledge Panel）——实体信息卡片",
  "widgets.serpFeature.tooltip.video": "视频——SERP 中展示的视频结果",
  "widgets.serpFeature.tooltip.images": "图片——SERP 中展示的图片结果",
  "widgets.serpFeature.tooltip.shopping": "购物——含价格的商品列表",
  "widgets.serpFeature.tooltip.top_stories": "头条新闻——新闻资讯轮播",
} satisfies Record<keyof typeof widgetsEn, string>;
