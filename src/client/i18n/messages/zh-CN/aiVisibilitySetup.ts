import type { aiVisibilitySetupEn } from "../en/aiVisibilitySetup";

export const aiVisibilitySetupZhCn = {
  "aiVisibilitySetup.setup.backgroundNote":
    "你可以先离开此页面，配置将在后台继续运行。",
  "aiVisibilitySetup.setup.title": "了解 AI 何时向用户推荐你",
  "aiVisibilitySetup.setup.description":
    "我们将调研你的品牌、推荐客户常向 AI 提出的问题，并持续追踪哪些回答提及或引用了你。",
  "aiVisibilitySetup.setup.insufficientCreditsTitle": "无法完成 AI 可见度配置",
  "aiVisibilitySetup.setup.unreadableError":
    "我们无法读取该网站内容，可能是网站的防爬虫保护拦截了访问。请在下方描述你的业务后重试，或在项目设置中检查网站 URL。",
  "aiVisibilitySetup.setup.subrequestLimitError":
    "配置过程所需的外部请求数超出了 Cloudflare Workers 免费版上限（50 次）。请升级至 Workers Paid 套餐或改用 Docker 版本后重试。",
  "aiVisibilitySetup.setup.everyAppError":
    "未能完成 AI 可见度配置。该功能需要在你的 Every App 网关上配置 DataForSEO 和 OpenRouter：如尚未设置，请联系所有者或管理员运行 <code>pnpm everyapp secret set DATAFORSEO_API_KEY OPENROUTER_API_KEY</code>（或使用 <code>TREG_API_TOKEN</code> 替代 <code>DATAFORSEO_API_KEY</code>），然后重试。",
  "aiVisibilitySetup.setup.genericError": "未能完成 AI 可见度配置，请重试。",
  "aiVisibilitySetup.setup.overviewLabel":
    "你提供什么产品或服务、目标客户是谁以及面向哪些地区",
  "aiVisibilitySetup.setup.saveOverviewError": "无法保存你的业务描述，请重试。",
  "aiVisibilitySetup.openRouterGate.checkError":
    "无法检查 OpenRouter API Key 状态。",
  "aiVisibilitySetup.openRouterGate.title": "添加 OpenRouter API Key",
  "aiVisibilitySetup.openRouterGate.body":
    "AI 可见度功能会通过 OpenRouter 调研你的品牌并推荐值得追踪的提示词，无需你手动撰写；而 ChatGPT 等 AI 引擎的实际回答追踪结果则来自你的 DataForSEO 账户。",
  "aiVisibilitySetup.openRouterGate.steps":
    "请在 OpenRouter 创建密钥并将其设置为 <code>OPENROUTER_API_KEY</code>，重启 OpenSEO 后点击此处确认。各部署方式的具体步骤请参考 <link>OpenRouter API Key 配置指南</link>。",
  "aiVisibilitySetup.openRouterGate.confirmButton": "确认 API Key",
  "aiVisibilitySetup.openRouterGate.openKeysButton": "前往 OpenRouter 获取密钥",
  "aiVisibilitySetup.research.gate.description":
    "发现用户在你所在市场常向 AI 提出的问题，查看 ChatGPT 的回答内容以及其中引用的网站。",
  "aiVisibilitySetup.research.gate.bullets.questions.title": "了解市场常问问题",
  "aiVisibilitySetup.research.gate.bullets.questions.body":
    "按常见程度查看人们围绕某一关键词向 AI 提出的问题，以及 ChatGPT 对每个问题的回答。",
  "aiVisibilitySetup.research.gate.bullets.cited.title": "查看哪些网站被引用",
  "aiVisibilitySetup.research.gate.bullets.cited.body":
    "查看 ChatGPT 回答时引用了哪些网站，以及你的网站是否位列其中。",
  "aiVisibilitySetup.research.gate.bullets.track.title": "一键追踪重点问题",
  "aiVisibilitySetup.research.gate.bullets.track.body":
    "筛选值得持续关注的问题，一步添加到提示词追踪中。",
  "aiVisibilitySetup.research.pageDescription":
    "发现人们向 AI 提出的相关市场问题，以及回答中引用的网站。",
  "aiVisibilitySetup.research.backLink": "相关关键词",
  "aiVisibilitySetup.research.unconfiguredTitle": "提示词调研需要先开启追踪器",
  "aiVisibilitySetup.research.unconfiguredDescription":
    "请先配置提示词追踪，然后再针对你的主题开展提示词调研。",
  "aiVisibilitySetup.research.setupButton": "去配置提示词追踪",
  "aiVisibilitySetup.research.relevantKeywordsTitle": "相关关键词",
  "aiVisibilitySetup.research.relevantKeywordsDescription":
    "选择一个关键词，查看人们向 AI 提出的与之相关的问题。",
  "aiVisibilitySetup.research.emptyKeywords":
    "请向追踪器添加主题，或在上方搜索任意关键词。",
  "aiVisibilitySetup.research.columns.keyword": "关键词",
  "aiVisibilitySetup.research.columns.openAriaLabel": "打开",
  "aiVisibilitySetup.research.keywordRequired": "请输入关键词。",
  "aiVisibilitySetup.research.costNote": "每个关键词约消耗 $0.25 额度。",
  "aiVisibilitySetup.research.keywordPlaceholder": "输入关键词",
  "aiVisibilitySetup.research.keywordAriaLabel": "关键词",
  "aiVisibilitySetup.research.editKeywordsTitle": "编辑关键词",
  "aiVisibilitySetup.research.saveKeywordsButton": "保存关键词",
  "aiVisibilitySetup.research.keywordsLabel": "关键词",
  "aiVisibilitySetup.research.keywordsDescription":
    "追踪器中的主题会自动保留在列表中，不在此处编辑。",
  "aiVisibilitySetup.research.keywordsPlaceholder": "例如：跑鞋",
  "aiVisibilitySetup.research.saveKeywordsError": "无法保存这些关键词。",
  "aiVisibilitySetup.research.trackPrompts": "追踪所选提示词",
  "aiVisibilitySetup.research.emptyPromptsTitle":
    "未找到与“{keyword}”相关的提示词",
  "aiVisibilitySetup.research.emptyPromptsDescription":
    "请尝试更简短、更宽泛的搜索词。",
  "aiVisibilitySetup.research.resultsHeading": "关于“{keyword}”的提示词",
  "aiVisibilitySetup.research.table.columns.prompt": "提示词",
  "aiVisibilitySetup.research.table.trackedBadge": "已追踪",
  "aiVisibilitySetup.research.table.similarMergedOne":
    "已合并 {count} 条相似提示词",
  "aiVisibilitySetup.research.table.similarMergedOther":
    "已合并 {count} 条相似提示词",
  "aiVisibilitySetup.research.table.columns.sources": "引用来源",
  "aiVisibilitySetup.research.table.sourceCountOne": "{count} 个来源",
  "aiVisibilitySetup.research.table.sourceCountOther": "{count} 个来源",
  "aiVisibilitySetup.research.table.noSources": "无来源",
  "aiVisibilitySetup.research.table.detailsAriaLabel": "详情",
  "aiVisibilitySetup.research.table.expandSourcesAriaLabel":
    "查看“{prompt}”的引用来源",
  "aiVisibilitySetup.research.table.selectPromptAriaLabel": "选择“{prompt}”",
  "aiVisibilitySetup.research.table.brandMentioned": "回答中提及了你的品牌",
  "aiVisibilitySetup.research.table.brandNotMentioned": "回答中未提及你的品牌",
  "aiVisibilitySetup.research.table.answeredFromMemory":
    "AI 根据自身记忆作答，未引用任何外部来源。",
  "aiVisibilitySetup.topic.newTopic": "新建主题",
  "aiVisibilitySetup.topic.label": "主题",
  "aiVisibilitySetup.topic.nameLabel": "主题名称",
  "aiVisibilitySetup.topic.placeholder": "例如：SEO 工具",
  "aiVisibilitySetup.renameTopic.title": "重命名主题",
  "aiVisibilitySetup.renameTopic.submit": "重命名",
  "aiVisibilitySetup.editor.addPromptRequired": "请至少添加一条提示词。",
  "aiVisibilitySetup.editor.engineRequired": "请至少选择一个 AI 引擎。",
  "aiVisibilitySetup.editor.topicRequired": "请输入主题名称。",
  "aiVisibilitySetup.editor.topicTooLong":
    "主题名称请控制在 {max} 个字符以内。",
  "aiVisibilitySetup.editor.promptTooLong":
    "每条提示词请控制在 {max} 个字符以内。",
  "aiVisibilitySetup.editor.tooManyPrompts": "单次最多添加 {max} 条提示词。",
  "aiVisibilitySetup.editor.addPromptsTitle": "添加提示词",
  "aiVisibilitySetup.editor.settingsTitle": "追踪设置",
  "aiVisibilitySetup.editor.closeAriaLabel": "关闭设置",
  "aiVisibilitySetup.editor.contextHint":
    "品牌信息与竞争对手配置来自<link>项目上下文</link>。",
  "aiVisibilitySetup.editor.providerMissing":
    "需要由管理员配置 DataForSEO API Key 后才能开始采集数据。",
  "aiVisibilitySetup.editor.manageEnginesHint":
    "如需调整启用的 AI 引擎或目标国家/地区，请前往<link>追踪设置</link>。",
  "aiVisibilitySetup.editor.reviewPrompts": "确认提示词",
  "aiVisibilitySetup.editor.reviewChanges": "确认更改",
  "aiVisibilitySetup.promptFields.addedCountOne": "已添加 {count} 条提示词",
  "aiVisibilitySetup.promptFields.addedCountOther": "已添加 {count} 条提示词",
  "aiVisibilitySetup.promptFields.pausedTopicNote":
    "该主题下的所有提示词当前均已暂停，但你在此新增的提示词仍会正常运行。",
  "aiVisibilitySetup.promptFields.label": "待追踪的提示词",
  "aiVisibilitySetup.promptFields.generating": "正在生成…",
  "aiVisibilitySetup.promptFields.generate": "AI 生成",
  "aiVisibilitySetup.promptFields.promptPlaceholder": "提示词 {index}",
  "aiVisibilitySetup.promptFields.addPrompt": "添加提示词",
  "aiVisibilitySetup.trackingFields.scrapedTitle": "网页端实采回答",
  "aiVisibilitySetup.trackingFields.scrapedHelp":
    "模拟真实用户在各 AI 应用界面中看到的回答。",
  "aiVisibilitySetup.trackingFields.scrapedInfoAriaLabel": "关于网页端实采回答",
  "aiVisibilitySetup.trackingFields.apiTitle": "API 联网回答",
  "aiVisibilitySetup.trackingFields.apiHelp":
    "通过各模型官方 API（开启联网搜索）获取的回答。",
  "aiVisibilitySetup.trackingFields.apiInfoAriaLabel": "关于 API 联网回答",
  "aiVisibilitySetup.trackingFields.unsupportedCountry":
    "{engine} 暂不支持在{country}采集回答。",
  "aiVisibilitySetup.market.fallbackLocation": "地区 {code}",
  "aiVisibilitySetup.market.pair": "{country} · {language}",
  "aiVisibilitySetup.setupReview.introEnabled":
    "保存前请核对你的更改。这些设置将应用于当前已启用的定时计划。",
  "aiVisibilitySetup.setupReview.introCreating":
    "保存前请核对你的更改。追踪默认每周运行一次，首次检查将在一周后执行；如需立即查看结果，请点击“立即运行”。",
  "aiVisibilitySetup.setupReview.introPaused":
    "保存前请核对你的更改。开启每周追踪后，系统将每周自动采集最新回答；从未执行过定时运行的追踪器也会立即启动首次检查。",
  "aiVisibilitySetup.setupReview.engines": "AI 引擎",
  "aiVisibilitySetup.setupReview.newPrompts": "新增提示词",
  "aiVisibilitySetup.setupReview.topic": "主题",
  "aiVisibilitySetup.setupReview.market": "目标市场",
  "aiVisibilitySetup.setupReview.promptsToAdd": "即将添加的提示词",
  "aiVisibilitySetup.setupReview.runEstimateOne":
    "每次运行预计收集 <count>{count}</count> 条回答，费用约 <cost>{cost}</cost>",
  "aiVisibilitySetup.setupReview.runEstimateOther":
    "每次运行预计收集 <count>{count}</count> 条回答，费用约 <cost>{cost}</cost>",
  "aiVisibilitySetup.setupReview.monthlyEstimate":
    "若按{interval}频率运行，每月预估费用约 <cost>{cost}</cost>。",
  "aiVisibilitySetup.setupReview.intervalAdverb.daily": "每天",
  "aiVisibilitySetup.setupReview.intervalAdverb.weekly": "每周",
  "aiVisibilitySetup.setupReview.intervalAdverb.monthly": "每月",
  "aiVisibilitySetup.setupReview.backToEditing": "返回修改",
  "aiVisibilitySetup.setupReview.saveReviewed": "保存确认的更改",
  "aiVisibilitySetup.setupReview.saveAndTrackWeekly": "保存并开启每周追踪",
  "aiVisibilitySetup.setupReview.saveAsPaused": "保存但保持暂停",
  "aiVisibilitySetup.patchReview.title": "确认追踪变更",
  "aiVisibilitySetup.patchReview.closeAriaLabel": "关闭确认窗口",
  "aiVisibilitySetup.patchReview.saveChange": "保存更改",
  "aiVisibilitySetup.promptEditor.title": "编辑提示词",
  "aiVisibilitySetup.promptEditor.closeAriaLabel": "关闭提示词编辑器",
  "aiVisibilitySetup.promptEditor.exactPromptLabel": "提示词原文",
  "aiVisibilitySetup.promptEditor.reviewChange": "确认更改",
  "aiVisibilitySetup.costReview.missingEstimate": "请先查看费用预估后再启动。",
  "aiVisibilitySetup.costReview.runNowTitle": "立即运行",
  "aiVisibilitySetup.costReview.changeScheduleTitle": "调整追踪计划",
  "aiVisibilitySetup.costReview.scheduleTitle": "开启定时追踪",
  "aiVisibilitySetup.costReview.saveSchedule": "保存计划",
  "aiVisibilitySetup.costReview.startTracking": "开始追踪",
  "aiVisibilitySetup.costReview.costPerRun": "单次运行费用",
  "aiVisibilitySetup.costReview.cost": "预计费用",
  "aiVisibilitySetup.costReview.answersOne": "{count} 条回答",
  "aiVisibilitySetup.costReview.answersOther": "{count} 条回答",
  "aiVisibilitySetup.costReview.runsOne": "{count} 次运行",
  "aiVisibilitySetup.costReview.runsOther": "{count} 次运行",
  "aiVisibilitySetup.costReview.scheduleDescription":
    "{answers} · 每月约 {monthlyCost}（{runs}）",
  "aiVisibilitySetup.costReview.checkDescription":
    "{answers} · 实时获取回答，预计耗时{duration}",
  "aiVisibilitySetup.costReview.scheduleUnchanged":
    "你原有的定时追踪计划不会受到影响。",
  "aiVisibilitySetup.duration.fewMinutes": "几分钟",
  "aiVisibilitySetup.duration.minutes": "约 {count} 分钟",
  "aiVisibilitySetup.duration.hours": "约 {count} 小时",
  "aiVisibilitySetup.scheduleSummary.title": "定时计划",
  "aiVisibilitySetup.scheduleSummary.nextRun": " · 下次运行：{time}",
  "aiVisibilitySetup.scheduleSummary.pause": "暂停",
  "aiVisibilitySetup.scheduleSummary.changeSchedule": "调整计划",
  "aiVisibilitySetup.scheduleSummary.scheduleTracking": "设置定时追踪",
  "aiVisibilitySetup.save.baselineFailed":
    "已开启每周追踪，但首次检查未能启动。{error}",
  "aiVisibilitySetup.save.scheduleFailed":
    "提示词已保存，但无法开启每周追踪。{error}",
} satisfies Record<keyof typeof aiVisibilitySetupEn, string>;
