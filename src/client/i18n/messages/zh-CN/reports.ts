import type { reportsEn } from "../en/reports";

export const reportsZhCn = {
  "reports.index.description": "你的 Agent 保存到此项目的 HTML 报告。",
  "reports.index.templatesButton": "模板",
  "reports.index.loadError": "加载报告失败",
  "reports.list.emptyTitle": "暂无报告",
  "reports.list.emptyDescription":
    "让你的 AI Agent 生成 SEO 审计或竞争对手分析，报告会自动保存在这里。",
  "reports.list.setupAgent": "配置你的 Agent",
  "reports.list.columns.title": "标题",
  "reports.list.columns.createdBy": "创建者",
  "reports.list.columns.type": "类型",
  "reports.list.columns.updated": "更新时间",
  "reports.list.actionsAriaLabel": "“{title}”的操作",
  "reports.list.recentLimitNote": "当前仅展示最近的 {count} 份报告。",
  "reports.detail.loadErrorFallback": "无法加载报告",
  "reports.detail.loadErrorTitle": "无法加载该报告",
  "reports.detail.notFoundTitle": "未找到报告",
  "reports.detail.notFoundDescription": "该报告不存在，或你没有权限查看。",
  "reports.detail.meta.createdBy": "创建者",
  "reports.detail.meta.type": "类型",
  "reports.detail.meta.updated": "更新时间",
  "reports.detail.actions.share": "分享",
  "reports.detail.actions.menuAriaLabel": "报告操作",
  "reports.detail.viewer.fullScreen": "全屏查看",
  "reports.detail.viewer.openInNewTab": "在新标签页打开",
  "reports.detail.viewer.exitFullScreen": "退出全屏",
  "reports.delete.successToast": "报告已删除",
  "reports.delete.title": "删除“{title}”？",
  "reports.delete.confirmLabel": "删除报告",
  "reports.delete.description": "此操作无法撤销。",
  "reports.share.title": "分享",
  "reports.share.publicLinkLabel": "公开链接",
  "reports.share.publicDescription": "拥有链接的任何人均可查看，无需登录。",
  "reports.share.privateDescription":
    "仅你的组织成员可以打开。之前已公开的链接在关闭后最多一分钟内仍可能继续加载。",
  "reports.share.linkAriaLabel": "分享链接",
  "reports.share.openLinkAriaLabel": "打开链接",
  "reports.share.openLinkTitle": "打开",
  "reports.share.copyLink": "复制链接",
  "reports.share.copiedToast": "已复制链接",
  "reports.share.copyError": "无法访问剪贴板",
  "reports.share.linkNotice": "始终展示最新保存的版本，且不会被搜索引擎收录。",
  "reports.share.linkNoticeWithTime":
    "始终展示最新保存的版本，且不会被搜索引擎收录。链接创建时间：{time}。",
  "reports.share.updateError": "更新分享设置失败",
  "reports.templates.description":
    "可供 Agent 在撰写报告时遵循的可复用写作规范：面向的读者、包含哪些章节以及行文语气。",
  "reports.templates.newButton": "新建模板",
  "reports.templates.loadError": "加载模板失败",
  "reports.templates.deletedToast": "模板已删除",
  "reports.templates.deleteTitle": "删除“{name}”？",
  "reports.templates.deleteConfirmLabel": "删除模板",
  "reports.templates.deleteDescription":
    "此前基于该模板生成的报告不会受到影响。",
  "reports.templatesList.emptyTitle": "暂无模板",
  "reports.templatesList.emptyDescription":
    "模板是一类报告的可复用写作规范：明确读者对象、章节结构与行文语气。",
  "reports.templatesList.columns.name": "名称",
  "reports.templatesList.columns.description": "说明",
  "reports.templatesList.columns.updated": "更新时间",
  "reports.templatesList.actionsAriaLabel": "“{name}”的操作",
  "reports.templateForm.validation.nameRequired": "请填写模板名称。",
  "reports.templateForm.validation.nameTooLong": "名称不能超过 {max} 个字符。",
  "reports.templateForm.validation.descriptionRequired":
    "请用一句话说明何时使用此模板。",
  "reports.templateForm.validation.descriptionTooLong":
    "适用说明不能超过 {max} 个字符。",
  "reports.templateForm.validation.instructionsRequired":
    "请说明报告的读者对象及包含的章节。",
  "reports.templateForm.validation.instructionsTooLong":
    "写作指令不能超过 {max} 个字符。",
  "reports.templateForm.errors.duplicateName":
    "当前项目中已存在名为“{name}”的模板，请更换其他名称。",
  "reports.templateForm.errors.projectLimit":
    "当前项目的报告模板数量已达到上限（{max} 个），请先删除一个模板。",
  "reports.templateForm.createdToast": "模板已创建",
  "reports.templateForm.savedToast": "模板已保存",
  "reports.templateForm.newTitle": "新建模板",
  "reports.templateForm.editTitle": "编辑模板",
  "reports.templateForm.createButton": "创建模板",
  "reports.templateForm.fields.name.label": "名称",
  "reports.templateForm.fields.name.placeholder": "月度客户复盘报告",
  "reports.templateForm.fields.description.label": "适用说明",
  "reports.templateForm.fields.description.hint":
    "用一句话说明何时使用该模板，Agent 会据此判断是否选用。",
  "reports.templateForm.fields.description.placeholder":
    "每月发给长期合作客户的月度进展汇报。",
  "reports.templateForm.fields.instructions.label": "写作指令",
  "reports.templateForm.fields.instructions.hint":
    "整个项目的品牌语调请在「项目上下文 › 写作偏好」中配置。",
  "reports.templateForm.fields.instructions.placeholder":
    "受众：客户方的市场负责人，非技术人员。\n章节顺序：当前现状 / 本月已完成工作 / 核心数据变化 / 下月重点计划。\n语气：平实自信，解释所有 SEO 专业术语，不使用感叹号。\n署名：Acme SEO\n强调色：#1C4ED8",
} satisfies Record<keyof typeof reportsEn, string>;
