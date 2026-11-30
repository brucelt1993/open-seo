import type { aiSearchEn } from "../en/aiSearch";

export const aiSearchZhCn = {
  "aiSearch.shell.showingEarlierResults": "{error} 当前显示的是此前的结果。",
  "aiSearch.brandLookup.page.description":
    "查看任意品牌名称或域名在 AI 搜索中的引用情况。",
  "aiSearch.brandLookup.gate.description":
    "查看 ChatGPT 和 Google AI Overview 如何引用任意品牌或域名——包括总提及次数、出现该品牌的示例提示词，以及同时被引用的其他页面。",
  "aiSearch.brandLookup.gate.bullets.track.title": "追踪 AI 可见度",
  "aiSearch.brandLookup.gate.bullets.track.body":
    "查看 ChatGPT 和 Google AI Overview 回答中提及或引用你品牌的预估次数，并按月追踪变化趋势。",
  "aiSearch.brandLookup.gate.bullets.prompts.title": "查看真实提示词",
  "aiSearch.brandLookup.gate.bullets.prompts.body":
    "查看大语言模型回答中提及你品牌或域名的示例用户问题。",
  "aiSearch.brandLookup.gate.bullets.competition.title": "洞察竞争格局",
  "aiSearch.brandLookup.gate.bullets.competition.body":
    "发现与你一同被大语言模型引用的页面，了解哪些竞争对手正在争夺 AI 回答中的曝光。",
  "aiSearch.brandLookup.errors.loadFailed": "加载品牌查询结果失败",
  "aiSearch.brandLookup.history.emptyTitle":
    "搜索品牌名称或域名，查看 AI 如何引用它",
  "aiSearch.brandLookup.history.competitorsSubtitle": "对比 {competitors}",
  "aiSearch.brandLookup.validation.queryRequired": "请输入品牌名称或域名",
  "aiSearch.brandLookup.validation.queryTooLong":
    "内容请控制在 {max} 个字符以内",
  "aiSearch.brandLookup.validation.competitorTooLong":
    "每个竞争对手请控制在 {max} 个字符以内",
  "aiSearch.brandLookup.validation.competitorMatchesTarget":
    "“{competitor}”与当前查询的品牌重复，请将其从竞争对手中移除",
  "aiSearch.brandLookup.search.scopeDisabledReason": "研究范围仅适用于域名查询",
  "aiSearch.brandLookup.search.queryPlaceholder": "输入品牌名称或域名",
  "aiSearch.brandLookup.search.queryAriaLabel": "品牌名称或域名",
  "aiSearch.brandLookup.search.competitorsPlaceholder":
    "添加竞争对手（用英文逗号分隔）",
  "aiSearch.brandLookup.search.competitorsAriaLabel": "竞争对手",
  "aiSearch.brandLookup.search.competitorsDescription":
    "最多添加 5 个竞争对手品牌或域名，查看声量份额对比。",
  "aiSearch.brandLookup.search.estimatedCost": "预估 <price>${cost}</price>",
  "aiSearch.brandLookup.search.estimatedCostWithCompetitors":
    "预估 <price>${cost}</price>，对比竞品另需约 ${competitorCost}",
  "aiSearch.brandLookup.domainLevelBadge": "域名级数据",
  "aiSearch.brandLookup.domainLevelTooltip":
    "AI 搜索数据源按整个域名而非单个页面统计提及次数。此数值覆盖整个域名，下方的引用来源列表已按你选择的范围筛选。",
  "aiSearch.brandLookup.youBadge": "己方",
  "aiSearch.brandLookup.moreInfoAriaLabel": "更多说明",
  "aiSearch.brandLookup.platformJoiner": " 和 ",
  "aiSearch.brandLookup.targetType.domain": "域名",
  "aiSearch.brandLookup.targetType.keyword": "关键词",
  "aiSearch.brandLookup.results.unavailableForTarget":
    "暂时无法获取 <target>{target}</target> 的 AI 提及数据，请稍后重试。",
  "aiSearch.brandLookup.results.noMentions":
    "未找到与 <target>{target}</target> 相关的 AI 提及数据。",
  "aiSearch.brandLookup.results.partialPlatformErrorOne":
    "注：{platforms} 暂不可用，部分提及数据可能缺失。",
  "aiSearch.brandLookup.results.partialPlatformErrorOther":
    "注：{platforms} 暂不可用，部分提及数据可能缺失。",
  "aiSearch.brandLookup.stats.platform": "平台",
  "aiSearch.brandLookup.stats.mentions": "提及次数",
  "aiSearch.brandLookup.stats.mentionsTooltip":
    "提及你品牌或引用你网站的 AI 回答数量。",
  "aiSearch.brandLookup.stats.aiSearchVolume": "AI 搜索量",
  "aiSearch.brandLookup.stats.aiSearchVolumeTooltip":
    "你品牌在 AI 回答中出现的相关提示词的预估月搜索量。",
  "aiSearch.brandLookup.stats.total": "总计",
  "aiSearch.brandLookup.stats.chatGptUsEnglishOnly":
    "ChatGPT 数据仅涵盖美国英语市场。",
  "aiSearch.brandLookup.trend.title": "提及趋势（近 12 个月）",
  "aiSearch.brandLookup.sov.title": "声量份额",
  "aiSearch.brandLookup.sov.domainLevelTooltip":
    "声量份额对比的是整个域名的数据，不会受限于你搜索的具体页面或子目录。",
  "aiSearch.brandLookup.sov.noComparableData": "· 暂无可对比数据",
  "aiSearch.brandLookup.sov.sharePct": "· {pct}%",
  "aiSearch.brandLookup.sov.footer": "{platforms} 上的提及占比",
  "aiSearch.brandLookup.sov.barAriaLabel": "{label} 占领先者的声量比例",
  "aiSearch.brandLookup.tabs.queries": "查询词",
  "aiSearch.brandLookup.tabs.citedSources": "引用来源",
  "aiSearch.brandLookup.tabs.pagesScopedDescription":
    "在 <target>{target}</target> 范围内被引用的页面。提示词示例来自已抓取的样本。",
  "aiSearch.brandLookup.tabs.pagesGlobalDescription":
    "在 AI 回答中与 <target>{target}</target> 一同被引用的页面。提示词示例来自已抓取的样本。",
  "aiSearch.brandLookup.tabs.queriesScopedDescription":
    "已抓取的示例提示词，其 AI 回答引用了 <target>{target}</target> 范围内的页面。",
  "aiSearch.brandLookup.tabs.queriesGlobalDescription":
    "已抓取的示例提示词，其 AI 回答在正文或来源中引用了 <target>{target}</target>。",
  "aiSearch.brandLookup.empty.pagesScopedTitle":
    "该域名下最常被引用的页面均不在 {target} 范围内。",
  "aiSearch.brandLookup.empty.pagesScopedDescription":
    "请扩大研究范围以查看整个域名的引用情况。",
  "aiSearch.brandLookup.empty.pagesTitle": "暂无可展示的引用来源。",
  "aiSearch.brandLookup.empty.queriesScopedTitle":
    "样本提示词中暂无引用 {target} 下属页面的记录。",
  "aiSearch.brandLookup.empty.queriesScopedDescription":
    "请扩大研究范围以查看域名级别的提示词。",
  "aiSearch.brandLookup.empty.queriesTitle": "未找到匹配的查询词。",
  "aiSearch.brandLookup.filters.allPlatforms": "全部",
  "aiSearch.brandLookup.filters.includeTerms": "包含词",
  "aiSearch.brandLookup.filters.excludeTerms": "排除词",
  "aiSearch.brandLookup.filters.pagesIncludePlaceholder": "reddit, forbes",
  "aiSearch.brandLookup.filters.pagesExcludePlaceholder": "pinterest, /tag",
  "aiSearch.brandLookup.filters.sourceMentions": "来源提及次数",
  "aiSearch.brandLookup.filters.queriesIncludePlaceholder": "pricing, reviews",
  "aiSearch.brandLookup.filters.queriesExcludePlaceholder": "login, download",
  "aiSearch.brandLookup.table.platformHelp":
    "生成该回答的 AI 平台（ChatGPT 或 Google AI Overview）。",
  "aiSearch.brandLookup.table.runPromptTooltip": "在提示词探索中运行此提示词",
  "aiSearch.brandLookup.table.promptVolumeTooltip":
    "已抓取样本中的提示词搜索量",
  "aiSearch.brandLookup.table.volumeShort": "搜索量 {count}",
  "aiSearch.brandLookup.table.columns.source": "来源",
  "aiSearch.brandLookup.table.columns.sourceHelp":
    "在包含所查品牌或域名的 AI 回答中作为参考来源被引用的页面。",
  "aiSearch.brandLookup.table.columns.citedFor": "触发提示词",
  "aiSearch.brandLookup.table.columns.citedForHelp":
    "已抓取样本中引用了该页面的示例提示词。",
  "aiSearch.brandLookup.table.columns.sourceVol": "来源搜索量",
  "aiSearch.brandLookup.table.columns.sourceVolHelp":
    "DataForSEO 报告的该引用来源的预估月度提示词需求，涵盖提及所查品牌或域名的相关提示词。",
  "aiSearch.brandLookup.table.columns.query": "查询词",
  "aiSearch.brandLookup.table.columns.queryHelp":
    "一条样本用户提示词，其 AI 回答在正文或来源中引用了所查品牌或域名（提示词本身未必包含品牌名称）。",
  "aiSearch.brandLookup.table.brandsPrefix": "提及品牌：{brands}",
  "aiSearch.brandLookup.table.columns.aiSearchVol": "AI 搜索量",
  "aiSearch.brandLookup.table.columns.aiSearchVolHelp":
    "该提示词主题的预估月度搜索需求。该指标反映提示词本身的搜索需求，而非品牌提及次数。",
  "aiSearch.brandLookup.table.actionsAriaLabel": "操作",
  "aiSearch.brandLookup.export.pages.url": "URL",
  "aiSearch.brandLookup.export.pages.domain": "域名",
  "aiSearch.brandLookup.export.pages.platform": "平台",
  "aiSearch.brandLookup.export.pages.sourceMentions": "来源提及次数",
  "aiSearch.brandLookup.export.pages.sourceVolume": "来源 AI 搜索量",
  "aiSearch.brandLookup.export.pages.promptExamples": "样本提示词示例",
  "aiSearch.brandLookup.export.queries.query": "查询词",
  "aiSearch.brandLookup.export.queries.platform": "平台",
  "aiSearch.brandLookup.export.queries.aiSearchVolume": "AI 搜索量",
  "aiSearch.brandLookup.export.queries.firstSeen": "首次出现",
  "aiSearch.brandLookup.export.queries.lastSeen": "最近出现",
  "aiSearch.promptExplorer.page.description":
    "在 ChatGPT、Claude、Gemini 和 Perplexity 上同屏对比任意提示词的回答。",
  "aiSearch.promptExplorer.gate.description":
    "同时向 ChatGPT、Claude、Gemini 和 Perplexity 发送同一提示词并对比回答，查看每个模型具体引用了哪些来源。",
  "aiSearch.promptExplorer.gate.bullets.sideBySide.title": "四大模型同屏对比",
  "aiSearch.promptExplorer.gate.bullets.sideBySide.body":
    "一条提示词同时发送至 ChatGPT、Claude、Gemini 和 Perplexity，在同一视图中对比各模型回答。",
  "aiSearch.promptExplorer.gate.bullets.citations.title": "查看模型引用来源",
  "aiSearch.promptExplorer.gate.bullets.citations.body":
    "每个回答都会列出参考的信息来源，方便你核查各模型的数据出处。",
  "aiSearch.promptExplorer.gate.bullets.mentions.title": "核查品牌提及",
  "aiSearch.promptExplorer.gate.bullets.mentions.body":
    "高亮指定品牌，一眼看清它是否出现在回答正文或引用来源中。",
  "aiSearch.promptExplorer.errors.loadFailed": "加载提示词探索结果失败",
  "aiSearch.promptExplorer.tabs.multiModelLabel": "{prompt} · {count} 个模型",
  "aiSearch.promptExplorer.history.emptyTitle": "看看 AI 如何评价你的市场",
  "aiSearch.promptExplorer.history.emptyDescription":
    "每个模型的回答都会附带其引用的参考来源。",
  "aiSearch.promptExplorer.validation.promptRequired": "请输入提示词",
  "aiSearch.promptExplorer.validation.promptTooLong":
    "提示词请控制在 {max} 个字符以内",
  "aiSearch.promptExplorer.validation.brandTooLong":
    "品牌名称请控制在 {max} 个字符以内",
  "aiSearch.promptExplorer.validation.modelRequired": "请至少选择一个模型",
  "aiSearch.promptExplorer.form.promptLabel": "提示词",
  "aiSearch.promptExplorer.form.promptHint":
    "输入你的客户可能会向 AI 提问的内容。",
  "aiSearch.promptExplorer.form.highlightBrandLabel": "高亮品牌（选填）",
  "aiSearch.promptExplorer.form.highlightBrandHint":
    "系统会标记每个模型的回答是否提及了该品牌。",
  "aiSearch.promptExplorer.form.modelsLabel": "模型",
  "aiSearch.promptExplorer.form.modelCountryInfoAriaLabel":
    "关于 {model} 的国家/地区定向说明",
  "aiSearch.promptExplorer.form.modelCannotSpecifyCountry":
    "{model} 不支持指定国家/地区。",
  "aiSearch.promptExplorer.form.modelCannotSpecifyThisCountry":
    "{model} 不支持指定当前国家/地区。",
  "aiSearch.promptExplorer.form.allowWebSearch": "允许联网搜索",
  "aiSearch.promptExplorer.form.noCountryPreference": "不限国家/地区",
  "aiSearch.promptExplorer.form.countryAriaLabel": "联网搜索国家/地区",
  "aiSearch.promptExplorer.form.noSupportedCountries":
    "没有匹配的可用国家/地区。",
  "aiSearch.promptExplorer.form.countryInfoAriaLabel": "关于国家/地区定向",
  "aiSearch.promptExplorer.form.countryInfoTooltip":
    "当模型支持时，所选国家/地区会引导其联网搜索方向；模型也可能不联网直接作答。若不指定，则可运行全部已选模型。",
  "aiSearch.promptExplorer.form.runModelsOne": "运行 {count} 个模型",
  "aiSearch.promptExplorer.form.runModelsOther": "运行 {count} 个模型",
  "aiSearch.promptExplorer.loadingAriaLabel": "正在加载回答",
  "aiSearch.promptExplorer.results.upstreamError": "该模型暂不可用，请重试。",
  "aiSearch.promptExplorer.results.unsupportedCountry":
    "{model} 不支持将 {country} 作为联网搜索国家/地区。请在上方选择“不限国家/地区”，然后重新运行即可包含 {model}。",
  "aiSearch.promptExplorer.results.countryHintSent":
    "已发送国家/地区提示：{country}（非强制验证的搜索定位）。",
  "aiSearch.promptExplorer.results.noCountryHint":
    "未发送国家/地区提示，联网搜索将使用模型服务商的默认位置。",
  "aiSearch.promptExplorer.results.relatedQueries": "模型延伸检索的相关查询",
  "aiSearch.promptExplorer.results.citedSources": "引用来源 ({count})",
  "aiSearch.promptExplorer.results.skipped": "已跳过",
  "aiSearch.promptExplorer.results.webSearch": "已联网搜索",
  "aiSearch.promptExplorer.results.noWebSearch": "未联网搜索",
  "aiSearch.promptExplorer.results.tokens": "{count} tokens",
  "aiSearch.promptExplorer.results.brandNotMentioned": "未提及 {brand}",
  "aiSearch.promptExplorer.markdown.empty": "模型返回了空响应。",
  "aiSearch.promptExplorer.markdown.readMore": "展开全文",
  "aiSearch.promptExplorer.markdown.modelThinking": "模型思考过程",
} satisfies Record<keyof typeof aiSearchEn, string>;
