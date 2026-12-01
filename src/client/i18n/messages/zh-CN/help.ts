import type { helpEn } from "../en/help";

export const helpZhCn = {
  "help.support.title": "期待你的反馈",
  "help.support.description":
    "非常欢迎与我们交流！我们很期待听到你的建议，也希望了解你的实际工作方式，帮助我们把 OpenSEO 做得更好。",
  "help.support.email.title": "电子邮件",
  "help.support.email.description": "直接发送你的想法、问题或反馈建议。",
  "help.support.email.copied": "已复制邮箱地址",
  "help.support.discord.title": "Discord",
  "help.support.discord.description":
    "寻求帮助、分享经验，并与社区成员一起交流。",
  "help.support.discord.cta": "加入 Discord",
  "help.support.github.title": "GitHub Issues",
  "help.support.github.description": "在 GitHub 上反馈 Bug 或提交功能需求。",
  "help.support.github.cta": "提交 Issue",
  "help.secret.commandCopied": "已复制命令",
  "help.secret.copyCommand": "复制命令",
  "help.secret.stepsTitle": "操作步骤",
  "help.secret.notAdminHint":
    "不是组织所有者或管理员？请将此页面转发给具备权限的成员。",
  "help.secret.cloudflareTitle": "Cloudflare Workers（控制台界面）",
  "help.secret.cloudflareStep1":
    "在 Cloudflare 控制台中，进入 <compute>Compute</compute> → <workers>Workers & Pages</workers>，打开你的 OpenSEO Worker。",
  "help.secret.cloudflareStep2": "打开 <code>Settings</code>。",
  "help.secret.cloudflareStep3":
    "进入 <vars>Variables & Secrets</vars>，新增一个名为 <code>{secretName}</code> 的密钥（Secret）。",
  "help.secret.terminalHeading": "你也可以在终端运行以下命令设置同一密钥：",
  "help.dataforseo.pageTitle": "DataForSEO API Key",
  "help.dataforseo.title": "配置你的 DataForSEO API Key",
  "help.dataforseo.intro":
    "OpenSEO 需要配置 <code>DATAFORSEO_API_KEY</code> 密钥后，才能运行关键词、域名及其他 SEO 数据分析工作流。",
  "help.dataforseo.everyAppIntro":
    "OpenSEO 的关键词、域名、外链和排名数据均来自 DataForSEO。在 Every App 中，只需在网关配置一次密钥即可供所有应用共用。",
  "help.dataforseo.steps.request":
    "前往 <link>DataForSEO API Access</link> 页面，通过邮件申请 API 凭据。",
  "help.dataforseo.steps.encode":
    "按以下格式对你的 DataForSEO 登录账号和 API 密码进行 Base64 编码：",
  "help.dataforseo.steps.save":
    "将输出结果保存为部署环境中的 <code>DATAFORSEO_API_KEY</code> 密钥。",
  "help.dataforseo.everyAppSteps.runCommand":
    "请所有者或管理员在 Every App 仓库目录中运行以下命令并粘贴编码后的值：",
  "help.dataforseo.everyAppSteps.reload":
    "重新加载 OpenSEO：下次发起请求时便会生效。",
  "help.dataforseo.everyAppSteps.treg":
    "没有 DataForSEO 账户？可以在 <link>treg</link> 创建一个团队（支持按预付余额购买 DataForSEO 调用），并改用其 API Token：",
  "help.dataforseo.dashboardPasteStep":
    "粘贴上方终端命令生成的 Base64 字符串并保存。",
  "help.dataforseo.terminalPromptHint":
    "按提示粘贴 <code>login:password</code> 的 Base64 编码值。",
  "help.openrouter.pageTitle": "OpenRouter API Key",
  "help.openrouter.title": "配置你的 OpenRouter API Key",
  "help.openrouter.intro":
    "OpenSEO 需要配置 <code>OPENROUTER_API_KEY</code> 密钥后，才能使用应用内 SEO 助手 SAM 等 AI 功能。此配置为可选项——不配置也不会影响 OpenSEO 的其他功能。",
  "help.openrouter.everyAppIntro":
    "SAM、提示词建议和网站调研均基于 OpenRouter 运行。在 Every App 中，只需在网关配置一次密钥即可供所有应用共用。",
  "help.openrouter.steps.account":
    "前往 <link>openrouter.ai</link> 注册账号并充值（与 DataForSEO 一样按量计费）。",
  "help.openrouter.steps.createKey":
    "前往 <link>OpenRouter API Keys</link> 页面并点击「Create API Key」。",
  "help.openrouter.steps.save":
    "将该密钥保存为部署环境中的 <code>OPENROUTER_API_KEY</code> 密钥：",
  "help.openrouter.steps.saveDocker": "Docker 自托管：<code>.env</code>",
  "help.openrouter.steps.saveCloudflare":
    "Cloudflare：在 Workers 控制台中设置（见下方说明）",
  "help.openrouter.steps.saveLocal": "本地开发：<code>.env.local</code>",
  "help.openrouter.steps.restart": "重启 OpenSEO。",
  "help.openrouter.everyAppSteps.runCommand":
    "请所有者或管理员在 Every App 仓库目录中运行以下命令并粘贴密钥：",
  "help.openrouter.everyAppSteps.reload": "重新加载 OpenSEO。",
  "help.openrouter.dashboardPasteStep": "粘贴你的 OpenRouter API Key 并保存。",
  "help.openrouter.terminalPromptHint": "按提示粘贴你的 OpenRouter API Key。",
  "help.agentSetup.title": "配置你的 Agent",
  "help.agentSetup.orAnyMcpClient": "或任意 MCP 客户端",
  "help.agentSetup.panelDescription":
    "将此提示词粘贴到你的 Agent 中，即可自动为你配置 OpenSEO。",
  "help.agentSetup.pluginTitle": "OpenSEO 插件",
  "help.agentSetup.pluginSubtitle": "MCP 连接 + SEO 技能",
  "help.agentSetup.copySetupPrompt": "复制配置提示词",
  "help.agentSetup.setupPromptCopied": "已复制配置提示词",
  "help.agentSetup.manualSetup": "手动配置",
  "help.agentSetup.addToAgent": "<prefix>添加到 </prefix>{name}",
  "help.agentSetup.connected": "已连接",
  "help.agentSetup.copiedHint": "请将其粘贴到你的 Agent 中并确认授权连接。",
  "help.agentSetup.goToDashboard": "前往概览",
  "help.aiPage.description":
    "使用 OpenSEO 最强大高效的方式，就是直接通过你常用的 AI Agent 来操作。配置一次，之后随时提问即可。",
  "help.aiPage.tabs.skills": "技能",
  "help.aiPage.setupCard.description":
    "将配置提示词粘贴到你的 Agent 中，即可连接 OpenSEO 并安装其 SEO 技能。Agent 会引导你完成所需的手动步骤。",
  "help.aiPage.setupCard.instructions": "配置说明",
  "help.aiPage.coachFooter":
    "连接完成后，让你的 Agent 运行 <link>SEO Coach</link>，帮你确定下一步最值得优先处理的事项。",
  "help.aiPage.updateCard.title": "更新你的技能",
  "help.aiPage.updateCard.description":
    "已经连接好了？将更新提示词粘贴到你的 Agent 中，即可获取最新版的 OpenSEO 技能，同时保留你的连接设置和个人修改。",
  "help.aiPage.updateCard.copyPrompt": "复制更新提示词",
  "help.aiPage.updateCard.promptCopied": "已复制更新提示词",
  "help.aiPage.updateCard.instructions": "更新说明",
  "help.aiPage.cloudflareAccessAlert":
    "当前实例部署在 Cloudflare Access 后方，因此 MCP 客户端需通过 Access 应用的 Managed OAuth 进行连接。如果客户端收到登录页而无法连接，请确认已开启 Managed OAuth。<link>配置指南</link>",
  "help.aiPage.mcpServerUrl": "当前实例的 MCP 服务地址：<code>{url}</code>",
  "help.aiPage.mcpUrlCopied": "已复制 MCP URL",
  "help.aiPage.skillsIntroEveryApp":
    "使用 npx skills add every-app/open-seo 安装这些技能。当你需要一份完整报告而非简短答复时，按名称运行对应技能即可。",
  "help.aiPage.skillsIntroStandard":
    "配置提示词会自动安装以下技能。当你需要一份完整报告而非简短答复时，按名称运行对应技能即可。",
  "help.aiPage.everyApp.connectTitle": "将你的 Agent 连接到 Every App",
  "help.aiPage.everyApp.connectDescription":
    "Every App 为你的 Agent 提供统一连接地址，覆盖 OpenSEO 及你的其他应用，只需连接一次。",
  "help.aiPage.everyApp.installSkillsTitle": "安装 SEO 技能",
  "help.aiPage.everyApp.installSkillsDescription":
    "在终端运行以下命令，将 OpenSEO 的技能添加到你的 Agent 中。它们会通过你的 Every App 连接调用 OpenSEO。",
  "help.aiPage.skills.seoCoach": "梳理当前站点表现，并为你选定下一步行动。",
  "help.aiPage.skills.seoProjectSetup":
    "将你的目标、竞争对手和核心页面保存为共享项目上下文。",
  "help.aiPage.skills.seoAudit":
    "围绕本周最重要的一项改进动作，生成单页精简站点审计报告。",
  "help.aiPage.skills.aiVisibilityAudit":
    "找出最有可能提升 AI 回答引用率的关键改进点。",
  "help.aiPage.skills.aiPromptResearch":
    "发掘用户向 ChatGPT 提问的市场高频问题，以及回答中被引用的网站。",
  "help.aiPage.skills.keywordResearch":
    "基于少数种子主题发掘高潜力关键词机会。",
  "help.aiPage.skills.keywordClustering":
    "按搜索意图对关键词聚类，并映射到对应页面。",
  "help.aiPage.skills.competitiveLandscape":
    "梳理所在市场的领跑者及其胜出原因。",
  "help.aiPage.skills.competitorAnalysis":
    "深入拆解单个竞争对手的关键词、内容布局与外链情况。",
  "help.aiPage.skills.linkProspecting": "筛选外链潜在合作站点并草拟外联邮件。",
  "help.aiPage.skills.localSeo":
    "审计 Google Business Profile 及 Google Maps 本地曝光表现。",
  "help.aiPage.skills.seoReport":
    "将上述任意分析保存为报告，并展示在“报告”页面中。",
} satisfies Record<keyof typeof helpEn, string>;
