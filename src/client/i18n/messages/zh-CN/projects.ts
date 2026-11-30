import type { projectsEn } from "../en/projects";

export const projectsZhCn = {
  "projects.index.redirectingToBilling":
    "正在跳转至账单页面，以便你开通托管版订阅。",
  "projects.actions.newProject": "新建项目",
  "projects.common.loadError": "无法加载你的项目。",
  "projects.list.description":
    "每个项目均独立管理各自的 Search Console、排名追踪和站点审计。",
  "projects.list.loadError": "加载项目列表失败",
  "projects.list.currentBadge": "当前",
  "projects.list.noDomain": "未设置域名",
  "projects.archived.title": "已归档",
  "projects.archived.restore": "恢复",
  "projects.archived.restoredToast": "项目已恢复",
  "projects.archived.deletedToast": "项目已删除",
  "projects.archived.deleteConfirmTitle": "永久删除“{name}”？",
  "projects.archived.deleteConfirmAction": "永久删除",
  "projects.archived.deleteConfirmBody":
    "此操作将彻底删除该项目及其全部数据，包括站点审计、排名追踪、已保存关键词、报告、AI 可见度及对话记录，且无法撤销。",
  "projects.fields.name": "名称",
  "projects.fields.namePlaceholder": "星辰科技",
  "projects.fields.domainLabelOptional": "域名<muted>（选填）</muted>",
  "projects.fields.domainAuditHintEveryApp":
    "添加你的网站将自动启动一次 50 页站点审计。",
  "projects.fields.domainAuditHint":
    "添加你的网站将启动一次含 JavaScript 渲染的 50 页扫描，渲染过程会消耗你的额度。",
  "projects.market.country": "国家/地区",
  "projects.market.language": "语言",
  "projects.create.nameRequired": "请输入项目名称",
  "projects.create.invalidDomain": "请输入有效的域名，例如 acme.com。",
  "projects.create.defaultConflict":
    "已存在名为“Default”且未绑定域名的项目。请更换项目名称或添加域名。",
  "projects.create.createdToast": "项目已创建",
  "projects.create.domainDescription":
    "创建项目后，你可以关联 Search Console 并配置排名追踪。",
  "projects.create.marketDescription":
    "除非单次查询另行指定，否则关键词、SERP 和域名数据均默认使用此处设置的国家/地区和语言。你可稍后在项目设置中修改。",
  "projects.create.submit": "创建项目",
  "projects.initialAudit.unavailable": "网站已保存，但首次扫描未能启动。",
  "projects.initialAudit.started": "你的 50 页网站扫描正在运行",
  "projects.switcher.switchAriaLabel": "切换项目",
  "projects.switcher.selectPlaceholder": "选择项目",
  "projects.switcher.findPlaceholder": "搜索项目…",
  "projects.switcher.filterAriaLabel": "筛选项目",
  "projects.switcher.noMatches": "没有匹配的项目。",
  "projects.switcher.manageProjects": "管理项目",
  "projects.suggestedSites.yourWebsite": "你的网站",
  "projects.suggestedSites.competitor": "竞争对手",
  "projects.settings.tabsAriaLabel": "项目设置分类",
  "projects.settings.generalTab": "常规",
  "projects.settings.integrationsTab": "集成",
  "projects.settings.loadError": "加载项目失败",
  "projects.settings.notFound": "未找到该项目。",
  "projects.settings.nameRequired": "请输入项目名称。",
  "projects.settings.updatedToast": "项目已更新",
  "projects.settings.generalTitle": "常规",
  "projects.settings.marketDescription":
    "除非单次查询另行指定，否则关键词、SERP 和域名数据均默认使用此处设置的国家/地区和语言。",
  "projects.settings.brandKeepConfirmed": "我们将继续追踪“{name}”。",
  "projects.settings.brandRenameNotice":
    "我们将在 AI 搜索中开始监测“{name}”。<keep>继续追踪“{keepName}”</keep>",
  "projects.settings.archivedToast": "项目已归档",
  "projects.settings.archiveTitle": "归档项目",
  "projects.settings.archiveDescription":
    "归档会将项目从工作区中移除并停止其定时排名追踪。你可以随时在“项目”页面恢复。",
  "projects.settings.archiveOnlyProject": "无法归档仅有的项目。",
  "projects.settings.archiveAriaLabel": "归档 {name}",
  "projects.settings.archiveConfirm": "确认归档项目",
  "projects.websiteSetup.savedToast": "项目上下文已保存",
  "projects.websiteSetup.title": "配置 AI 可见度",
  "projects.websiteSetup.description":
    "我们将调研你的品牌并找出最值得监测的相关主题。",
  "projects.websiteSetup.websiteUrlLabel": "网站 URL",
  "projects.websiteSetup.websiteUrlPlaceholder": "输入你的网站 URL",
  "projects.websiteSetup.insufficientCreditsTitle": "无法调研此网站",
  "projects.websiteSetup.researchError":
    "无法调研此网站。请检查 URL 及服务商设置后重试。",
  "projects.websiteSetup.startResearch": "开始调研",
  "projects.websiteSetup.usageHintEveryApp":
    "调研与提示词首次运行将使用你 Every App 网关上的 DataForSEO 和 OpenRouter 密钥。",
  "projects.websiteSetup.usageHintCredits":
    "调研与提示词首次运行会消耗少量使用额度。",
  "projects.researchProgress.researchingWebsite": "正在调研你的网站",
  "projects.researchProgress.findingCompetitors": "正在查找竞争对手",
  "projects.researchProgress.preparingTopics": "正在生成主题与提示词",
  "projects.researchProgress.stepOf": "第 {current} / {total} 步",
  "projects.researchProgress.srCurrentStep": "：{step}",
  "projects.researchProgress.duration": "这最多可能需要一分钟。",
  "projects.researchProgress.durationWithNote": "这最多可能需要一分钟。{note}",
  "projects.setupReview.completeTitle": "完成项目设置",
  "projects.setupReview.editTitle": "编辑品牌与竞争对手",
  "projects.setupReview.contextHint":
    "你可以随时在<link>项目上下文</link>中进行修改。",
  "projects.setupReview.preserveCompetitors":
    "我们将沿用项目上下文中已保存的竞争对手。",
  "projects.setupReview.columns.name": "名称",
  "projects.setupReview.columns.website": "网站",
  "projects.setupReview.columns.actions": "操作",
  "projects.setupReview.saveError":
    "无法保存你的项目。请检查竞争对手的名称与网站后重试。",
  "projects.setupReview.continue": "继续",
  "projects.setupReview.competitorNameAriaLabel": "竞争对手 {index} 名称",
  "projects.setupReview.competitorNamePlaceholder": "竞争对手名称",
  "projects.setupReview.competitorWebsiteAriaLabel": "竞争对手 {index} 网站",
  "projects.setupReview.doneEditingAriaLabel": "完成编辑竞争对手",
  "projects.setupReview.editCompetitorAriaLabel": "编辑 {name}",
  "projects.setupReview.removeCompetitorAriaLabel": "移除 {name}",
  "projects.setupReview.removeIndexedCompetitorAriaLabel":
    "移除竞争对手 {index}",
  "projects.context.loadError": "加载项目上下文失败",
  "projects.context.updatedToast": "项目上下文已更新",
  "projects.context.intro":
    "Claude Code 及其他已连接的 MCP 客户端了解的当前项目背景信息。它们会在工作前读取这些内容并写回新发现，如有偏差请随时更正。",
  "projects.context.author.user": "你",
  "projects.context.author.mcp": "你的 AI 客户端",
  "projects.context.provenance.updated": "由 {author} 更新 · {time}",
  "projects.context.provenance.added": "由 {author} 添加",
  "projects.context.brandName.label": "品牌名称",
  "projects.context.brandName.description":
    "我们会监测 AI 回答中是否提及该名称。",
  "projects.context.brandName.descriptionBlankDomain":
    "我们会监测 AI 回答中是否提及该名称。留空则默认使用你的域名。",
  "projects.context.brandName.descriptionBlankProject":
    "我们会监测 AI 回答中是否提及该名称。留空则默认使用项目名称。",
  "projects.context.prose.emptyTitle": "暂无记录内容",
  "projects.context.prose.emptyDescription":
    "尽可能先填写关键信息——或者让你的 Agent 根据网站内容草拟一份，再由你核对确认。",
  "projects.context.prose.emptyBadge": "未填写",
  "projects.context.sections.businessOverview.label": "业务概览",
  "projects.context.sections.businessOverview.hint":
    "你的产品或服务、目标客户以及服务地区。",
  "projects.context.sections.businessOverview.placeholder":
    "例如：面向美国和加拿大独立餐厅的预订软件，采购决策者主要是餐厅店主而非市场人员。",
  "projects.context.sections.currentGoal.label": "当前目标",
  "projects.context.sections.currentGoal.hint":
    "目前正在推进的核心目标及预期时间节点。",
  "projects.context.sections.currentGoal.placeholder":
    "例如：在 Q4 前使自然注册量翻倍，当前重点发力竞品对比页面。",
  "projects.context.sections.positioning.label": "产品定位",
  "projects.context.sections.positioning.hint":
    "用户选择你而非替代方案的核心理由。",
  "projects.context.sections.positioning.placeholder":
    "例如：唯一可在一下午内完成部署的预订工具，比传统软件更实惠，比自建方案更简单。",
  "projects.context.sections.writingPreferences.label": "写作偏好",
  "projects.context.sections.writingPreferences.hint":
    "语气风格、禁用词以及需要避开的话题。",
  "projects.context.sections.writingPreferences.placeholder":
    "例如：朴实直接、避免夸张宣传，不使用“无缝衔接”或“颠覆性”等词汇，不讨论竞争对手定价。",
  "projects.context.list.editAriaLabel": "编辑 {label}",
  "projects.context.list.removeAriaLabel": "移除 {label}",
  "projects.context.competitors.title": "竞争对手",
  "projects.context.competitors.hint": "用于对标分析的竞争网站。",
  "projects.context.competitors.add": "添加竞争对手",
  "projects.context.competitors.emptyTitle": "暂无竞争对手",
  "projects.context.competitors.emptyDescription":
    "添加你的竞争对手网站，或让你的 Agent 根据排名数据自动查找并保存到此处。",
  "projects.context.competitors.domainAriaLabel": "竞争对手域名",
  "projects.context.competitors.namePlaceholder": "名称（选填）",
  "projects.context.competitors.nameAriaLabel": "竞争对手名称",
  "projects.context.competitors.notesPlaceholder":
    "关注原因——例如：几乎包揽所有对比类关键词（选填）",
  "projects.context.competitors.notesAriaLabel": "竞争对手备注",
  "projects.context.keyPages.title": "核心页面",
  "projects.context.keyPages.hint":
    "承载全站流量与转化的重点页面精简列表——而非全站页面清单。",
  "projects.context.keyPages.add": "添加页面",
  "projects.context.keyPages.emptyTitle": "暂无核心页面",
  "projects.context.keyPages.emptyDescription":
    "添加必须争取排名的少数关键页面，或让 Agent 根据最近一次站点审计结果推荐。",
  "projects.context.keyPages.targetTopicValue": "目标主题：{topic}",
  "projects.context.keyPages.urlAriaLabel": "页面 URL",
  "projects.context.keyPages.roleAriaLabel": "页面角色",
  "projects.context.keyPages.topicPlaceholder": "目标主题（选填）",
  "projects.context.keyPages.topicAriaLabel": "目标主题",
  "projects.context.keyPages.notesPlaceholder": "备注（选填）",
  "projects.context.keyPages.notesAriaLabel": "页面备注",
  "projects.context.keyPages.roles.hub": "中心页（Hub）",
  "projects.context.keyPages.roles.spoke": "支撑页（Supporting）",
  "projects.context.keyPages.roles.money": "转化页（Money）",
  "projects.context.keyPages.roles.other": "其他",
  "projects.context.customSections.title": "自定义分区",
  "projects.context.customSections.hint":
    "Agent 记录的不属于上方固定分区的补充信息。",
  "projects.context.customSections.emptyTitle": "暂无自定义分区",
  "projects.context.customSections.emptyDescription":
    "当 Agent 发现重要信息且不适合归入上方固定分区时，会自动在此新增分区。",
  "projects.context.customSections.deleteAriaLabel": "删除 {title}",
  "projects.context.customSections.titleAriaLabel": "分区标题",
  "projects.context.customSections.contentAriaLabel": "分区内容",
  "projects.context.researchLog.title": "调研日志",
  "projects.context.researchLog.hint":
    "记录已查询过的付费数据，避免重复购买相同数据。",
  "projects.context.researchLog.emptyTitle": "暂无调研记录",
  "projects.context.researchLog.emptyDescription":
    "Agent 在执行付费数据调研后会自动在此登记记录。",
  "projects.context.researchLog.deleteAriaLabel": "删除 {date} 的日志记录",
} satisfies Record<keyof typeof projectsEn, string>;
