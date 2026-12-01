import type { samEn } from "../en/sam";

export const samZhCn = {
  "sam.pageTitle": "SAM",
  "sam.access.loadError": "无法加载 AI Agent 配置状态。",
  "sam.betaGate.title": "SAM 目前处于 Beta 测试阶段",
  "sam.betaGate.body":
    "SAM 是将 OpenSEO MCP 与技能封装在应用内聊天窗口中的助手。你常用的 Claude Code、ChatGPT、Grok Bot 或 Hermes 等 Agent 可以在更成熟的运行环境中调用完全相同的工具集，我们更建议在这些工具中使用 OpenSEO。",
  "sam.betaGate.caveat":
    "你仍然可以试用 SAM，但目前仍处于早期阶段，体验尚不完善。",
  "sam.betaGate.setupAgent": "配置你的 Agent",
  "sam.betaGate.continueButton": "仍要使用 SAM",
  "sam.setupGate.title": "启用 AI 功能",
  "sam.setupGate.everyAppDescription":
    "OpenSEO 的应用内 AI Agent SAM 需要通过你的 Every App 网关调用 OpenRouter。请由管理员在 OpenRouter 创建密钥并在网关运行 <code>pnpm everyapp secret set OPENROUTER_API_KEY</code> 完成配置，然后在此点击确认。",
  "sam.setupGate.selfHostDescription":
    "OpenSEO 的应用内 AI Agent SAM 需要 OpenRouter API Key。请在 OpenRouter 创建密钥，将其设置为环境变量 <code>OPENROUTER_API_KEY</code> 并重启 OpenSEO，然后在此点击确认。",
  "sam.setupGate.guideHint":
    "各部署方式的详细步骤请参考 <link>OpenRouter API Key 配置指南</link>。",
  "sam.setupGate.confirmButton": "确认 API Key",
  "sam.setupGate.openKeysButton": "前往 OpenRouter 获取密钥",
  "sam.setupGate.missingKeyAlert":
    "当前部署尚未设置 OPENROUTER_API_KEY。请将其添加到环境变量并重启 OpenSEO，然后在此点击确认。",
  "sam.chat.loadChatsError": "无法加载对话列表。",
  "sam.chat.startChatError": "无法新建对话。",
  "sam.chat.sessionMissing": "该对话已被归档或不存在。",
  "sam.chat.goToLatest": "前往最近对话",
  "sam.chat.projectMemory": "项目记忆",
  "sam.composer.placeholder": "让 SAM 帮你调研、分析或追踪任何 SEO 问题…",
  "sam.composer.stopAriaLabel": "停止",
  "sam.composer.sendAriaLabel": "发送消息",
  "sam.conversation.rewindError": "无法修改对话内容，请重试。",
  "sam.conversation.clearHistoryDev": "清空历史（开发）",
  "sam.conversation.welcomeIntro":
    "你好，我是 SAM —— 你的应用内 SEO 助手。我可以帮你调研关键词、分析竞争对手、查看 SERP、外链、排名追踪与 Search Console 数据，并将其转化为针对本项目的可执行建议。",
  "sam.conversation.welcomePrompt":
    "你可以直接向我提问，或从下面选一个话题开始：",
  "sam.conversation.recovering": "正在保存刚才中断的回复…",
  "sam.conversation.turnError": "SAM 未能完成本次回复。",
  "sam.conversation.connectionError": "与 SAM 的连接已断开。",
  "sam.conversation.reconnect": "重新连接",
  "sam.conversation.reconnecting": "正在重新连接…",
  "sam.suggestions.focusKeywords": "接下来我应该重点关注哪些关键词？",
  "sam.suggestions.serpCompetitors": "谁是我在 SERP 上的主要竞争对手？",
  "sam.suggestions.searchConsoleTrend": "我的 Search Console 流量趋势如何？",
  "sam.suggestions.quickWinKeywords": "帮我找出已有排名且容易快速提升的关键词",
  "sam.sidebar.betaBadge": "Beta",
  "sam.sidebar.betaNoticeBody":
    "如需更强大的 AI 工作流，可将 OpenSEO MCP 接入你常用的 Agent（如 Claude Code 或 Hermes）。",
  "sam.sidebar.setupMcpLink": "配置 MCP →",
  "sam.sidebar.optInPrompt": "加入 Beta 测试后，你的对话记录会显示在这里。",
  "sam.sidebar.newChat": "新建对话",
  "sam.sidebar.loadError": "无法加载对话列表。",
  "sam.sidebar.empty": "暂无对话，发起一个新对话吧。",
  "sam.sidebar.archiveAriaLabel": "归档对话",
  "sam.sidebar.ageMinutes": "{count}分钟",
  "sam.sidebar.ageHours": "{count}小时",
  "sam.sidebar.ageDays": "{count}天",
} satisfies Record<keyof typeof samEn, string>;
