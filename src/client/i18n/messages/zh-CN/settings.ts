import type { settingsEn } from "../en/settings";

export const settingsZhCn = {
  "settings.tabs.personal": "个人",
  "settings.tabs.ariaLabel": "设置分类",
  "settings.appearance.title": "外观",
  "settings.appearance.distanceUnit.label": "距离单位",
  "settings.appearance.distanceUnit.miles": "英里",
  "settings.appearance.distanceUnit.kilometers": "公里",
  "settings.appearance.distanceUnit.savedMiles": "距离单位已切换为英里",
  "settings.appearance.distanceUnit.savedKilometers": "距离单位已切换为公里",
  "settings.appearance.distanceUnit.saveFailed": "无法保存你的距离单位设置。",
  "settings.about.title": "关于",
  "settings.about.version": "版本",
  "settings.common.actionsFor": "{name} 的操作",
  "settings.privacy.title": "隐私与邮件",
  "settings.privacy.saveEmailError": "无法保存你的邮件订阅选择。",
  "settings.privacy.usageTitle": "使用数据分析",
  "settings.privacy.usageDescription":
    "分享使用数据和会话回放，帮助我们改进 OpenSEO。",
  "settings.privacy.usageAriaLabel": "分享使用数据分析",
  "settings.privacy.updatesTitle": "产品动态邮件",
  "settings.privacy.updatesDescription":
    "不定期接收新功能介绍和使用技巧，可随时退订。",
  "settings.privacy.updatesAriaLabel": "接收产品动态邮件",
  "settings.mcpConnections.title": "已连接的 Agent",
  "settings.mcpConnections.description":
    "通过 OAuth 登录 OpenSEO 或通过 Stripe Projects 添加的 AI 客户端。",
  "settings.mcpConnections.loadError": "无法加载已连接的 Agent。",
  "settings.mcpConnections.empty": "暂未连接任何 Agent。",
  "settings.mcpConnections.columns.client": "客户端",
  "settings.mcpConnections.columns.connected": "连接时间",
  "settings.mcpConnections.disconnect": "断开连接",
  "settings.mcpConnections.disconnected": "Agent 已断开连接",
  "settings.mcpConnections.confirmTitle": "确定断开“{name}”？",
  "settings.mcpConnections.confirmOAuth":
    "断开后，该客户端需要重新登录 OpenSEO。",
  "settings.mcpConnections.confirmStripe":
    "Stripe 将无法创建新密钥，且已创建的密钥将失效。重新运行 stripe projects add openseo/api 即可重新连接。",
  "settings.apiKeys.title": "API Key",
  "settings.apiKeys.subtitle": "在无法使用 OAuth 时用于 MCP 客户端身份认证",
  "settings.apiKeys.description":
    "适用于 Hermes 等无法使用常规登录流程的远程 Agent。",
  "settings.apiKeys.setupGuide": "配置指南",
  "settings.apiKeys.createButton": "创建 API Key",
  "settings.apiKeys.loadError": "无法加载你的 API Key。",
  "settings.apiKeys.empty": "暂无 API Key。",
  "settings.apiKeys.columns.name": "名称",
  "settings.apiKeys.columns.key": "密钥",
  "settings.apiKeys.columns.created": "创建时间",
  "settings.apiKeys.columns.lastUsed": "上次使用",
  "settings.apiKeys.never": "从未",
  "settings.apiKeys.unnamed": "未命名密钥",
  "settings.apiKeys.fallbackName": "API Key",
  "settings.apiKeys.revoke": "吊销密钥",
  "settings.apiKeys.revoked": "API Key 已吊销",
  "settings.apiKeys.revokeConfirmTitle": "确定吊销“{name}”？",
  "settings.apiKeys.revokeConfirmBody": "正在使用该密钥的客户端将立即失效。",
  "settings.apiKeys.createdTitle": "复制你的新 API Key",
  "settings.apiKeys.createdDescription":
    "该密钥仅显示一次，请妥善保存。请将其作为 <header>Authorization: Bearer</header> 发送至 <url>{url}</url>。",
  "settings.apiKeys.copied": "已复制 API Key",
  "settings.apiKeys.copyLabel": "复制 API Key",
  "settings.apiKeys.dialogTitle": "创建 API Key",
  "settings.apiKeys.nameRequired": "请输入名称",
  "settings.apiKeys.namePlaceholder": "笔记本上的 Claude Code",
  "settings.apiKeys.orgScopeHint": "该密钥适用于 {organization}。",
  "settings.apiKeys.errors.loadFailed": "加载 API Key 失败",
  "settings.apiKeys.errors.createFailed": "创建 API Key 失败",
  "settings.apiKeys.errors.revokeFailed": "吊销 API Key 失败",
  "settings.deleteAccount.title": "删除账户",
  "settings.deleteAccount.delayDays": "{days} 天",
  "settings.deleteAccount.delayTwoWeeks": "两周",
  "settings.deleteAccount.description":
    "永久删除你的账户，以及仅你一名成员的工作区及其全部项目和数据。提交后你会立即退出登录，账户将在 {delay}后正式删除。",
  "settings.deleteAccount.otherMemberOne": "另有 {count} 名成员",
  "settings.deleteAccount.otherMemberOther": "另有 {count} 名成员",
  "settings.deleteAccount.blocker":
    "你是“{organization}”的所有者，该组织{others}。删除账户将导致该组织失去所有者。请先在“组织”设置中移除相关成员，或发送邮件至 support@openseo.so 将工作区移交给其中一位成员。",
  "settings.deleteAccount.stopPlan": "取消付费套餐",
  "settings.deleteAccount.stopAutoReload": "关闭自动续充",
  "settings.deleteAccount.stopBoth": "取消付费套餐并关闭自动续充",
  "settings.deleteAccount.billingSummary": "“{organization}”：我们将{stops}。",
  "settings.deleteAccount.errors.forbidden":
    "为保障安全，请退出后重新登录再试。",
  "settings.deleteAccount.errors.validation":
    "你的账户暂无法删除。请再次点击“删除账户”查看原因。",
  "settings.deleteAccount.errors.conflict": "你的账户已安排删除。",
  "settings.deleteAccount.blockedTitle": "暂无法删除你的账户",
  "settings.deleteAccount.signInAgainTitle": "请重新登录后继续",
  "settings.deleteAccount.signInAgainDescription":
    "为保障安全，请在删除账户前退出并重新登录。",
  "settings.deleteAccount.scheduledToast": "你的账户将于 {date} 删除。",
  "settings.deleteAccount.confirmTitle": "确定删除你的账户？",
  "settings.deleteAccount.confirmDescription":
    "操作后你将立即退出登录，随账户一并删除的工作区上的所有付费套餐和自动续充也将被取消。删除日期过后将无法恢复。请输入你的邮箱以确认。",
  "settings.deleteAccount.billingWarningTitle": "删除账户将停止计费",
  "settings.deleteAccount.billingWarningNote":
    "已取消的套餐不会续费，现有额度可保留至删除日期。",
  "settings.deleteAccount.emailAriaLabel": "你的邮箱",
  "settings.crawlerAccess.connect": "连接",
  "settings.crawlerAccess.removed": "已移除爬虫访问凭据",
  "settings.crawlerAccess.description":
    "允许审计爬虫访问 Shopify 站点。请粘贴你在 Shopify 后台「Online Store → Preferences → Crawler access」中生成的签名。你所在组织对该域名的每次站点审计都会在请求中附带此签名。",
  "settings.crawlerAccess.loadError": "无法加载你的爬虫访问凭据。",
  "settings.crawlerAccess.columns.domain": "域名",
  "settings.crawlerAccess.columns.type": "类型",
  "settings.crawlerAccess.columns.added": "添加时间",
  "settings.crawlerAccess.columns.expires": "过期时间",
  "settings.crawlerAccess.shopifySignature": "Shopify 签名",
  "settings.crawlerAccess.unknown": "未知",
  "settings.crawlerAccess.expired": "已过期",
  "settings.crawlerAccess.removeAriaLabel": "移除 {host} 的爬虫访问凭据",
  "settings.indexNow.validationRequired": "请至少输入一个 URL。",
  "settings.indexNow.agentPrompt": "将我刚发布的页面提交到 IndexNow。",
  "settings.indexNow.keyStatus.found": "已验证",
  "settings.indexNow.keyStatus.missing": "未找到",
  "settings.indexNow.keyStatus.wrongContent": "文件内容应仅包含密钥本身",
  "settings.indexNow.keyStatus.redirects":
    "存在重定向，文件必须直接在此地址加载",
  "settings.indexNow.keyStatus.moved": "重定向至其他地址",
  "settings.indexNow.keyStatus.unreachable": "无法访问此地址",
  "settings.indexNow.keyStatus.unknown": "暂时无法检查",
  "settings.indexNow.loadError": "无法加载 IndexNow 配置。",
  "settings.indexNow.description":
    "发布新页面或更新页面后，立即主动通知 Bing，无需等待爬虫抓取。Bing 同时也为 DuckDuckGo 和 Yahoo 提供搜索结果。Google 不支持 IndexNow。",
  "settings.indexNow.missingDomain":
    "请先在“通用”设置中添加你的网站域名，再使用 IndexNow。",
  "settings.indexNow.setupButton": "配置 IndexNow",
  "settings.indexNow.submitStepTitle": "发布或更新页面时提交 URL",
  "settings.indexNow.submitStepDescription":
    "只需粘贴有变动的页面 URL，无需提交全站。",
  "settings.indexNow.urlsLabel": "URL 列表（每行一个）",
  "settings.indexNow.submitButton": "提交到 IndexNow",
  "settings.indexNow.submitFailed": "无法提交到 IndexNow",
  "settings.indexNow.submittedOne": "已提交 {count} 个 URL",
  "settings.indexNow.submittedOther": "已提交 {count} 个 URL",
  "settings.indexNow.skippedOne": "已跳过 {count} 个不属于 {domain} 的 URL",
  "settings.indexNow.skippedOther": "已跳过 {count} 个不属于 {domain} 的 URL",
  "settings.indexNow.orAskAgent":
    "或者让你的 Agent 执行：<prompt>“{prompt}”</prompt>",
  "settings.indexNow.promptCopied": "已复制提示词",
  "settings.indexNow.copyPrompt": "复制提示词",
  "settings.indexNow.agentCodeHint":
    "如果它能修改你的站点代码，也可以顺便帮你添加密钥文件。",
  "settings.indexNow.keyStepVerified": "密钥文件已配置完成",
  "settings.indexNow.keyStepUnverified": "将此密钥文件添加到你的网站",
  "settings.indexNow.downloadKeyFile": "下载密钥文件",
  "settings.indexNow.keyFileLocationHint":
    "请将该文件放在网站根目录，使其可通过以下地址访问：",
  "settings.indexNow.checkAgain": "重新检查",
  "settings.indexNow.howToAddTrigger": "如何将文件添加到网站？",
  "settings.indexNow.howToAdd.code":
    "代码构建的站点：将文件放入按原样提供静态资源的目录中，通常为 <code>public</code> 或 <code>static</code>。",
  "settings.indexNow.howToAdd.wordpress":
    "WordPress：通过主机文件管理器或 SFTP 将文件上传到包含 <code>wp-config.php</code> 的目录。Rank Math 等 SEO 插件也可以帮你提交 IndexNow。",
  "settings.indexNow.howToAdd.cloudflare":
    "Cloudflare：在 Cloudflare 缓存设置中开启 Crawler Hints，即可自动将变更页面提交到 IndexNow。",
  "settings.indexNow.howToAdd.builders":
    "Webflow、Shopify、Squarespace 和 Wix 等建站平台通常不支持在根目录添加文件，请查看对应平台是否已内置 IndexNow 支持。",
  "settings.team.title": "成员",
  "settings.team.inviteButton": "邀请成员",
  "settings.team.description":
    "受邀成员将以管理员身份加入。除账单外，管理员拥有所有项目的完整访问权限。",
  "settings.team.permissionAction": "邀请或移除团队成员",
  "settings.team.loadError": "暂时无法加载团队信息。",
  "settings.team.columns.member": "成员",
  "settings.team.columns.role": "角色",
  "settings.team.columns.status": "状态",
  "settings.team.roles.owner": "所有者",
  "settings.team.roles.admin": "管理员",
  "settings.team.roles.member": "成员",
  "settings.team.youSuffix": "（我）",
  "settings.team.statusActive": "已加入",
  "settings.team.removeMember": "移除成员",
  "settings.team.transferOwnership": "转移所有权",
  "settings.team.removeConfirmTitle": "将 {email} 从此组织移除？",
  "settings.team.removeConfirmBody":
    "移除后对方将立即失去访问权限，且使用其 Google 账户绑定的 Google Search Console 和 Google Analytics 连接也将断开。",
  "settings.team.memberRemoved": "已移除成员",
  "settings.team.invitedExpires": "已邀请 · 有效期至 {date}",
  "settings.team.invitationActions": "针对 {email} 邀请的操作",
  "settings.team.resendInvitation": "重新发送邀请",
  "settings.team.invitationResent": "已重新发送邀请",
  "settings.team.cancelInvitation": "取消邀请",
  "settings.team.invitationCanceled": "已取消邀请",
  "settings.team.errors.removeMemberFailed": "移除成员失败",
  "settings.team.errors.cancelInvitationFailed": "取消邀请失败",
  "settings.team.invite.title": "邀请团队成员",
  "settings.team.invite.descriptionWithLink":
    "对方将以管理员身份加入并拥有各项目的完整权限。请将邀请链接发送给对方以创建账户，链接 7 天内有效。",
  "settings.team.invite.descriptionWithEmail":
    "对方将以管理员身份加入，除账单外拥有各项目的完整权限。邀请链接 7 天内有效。",
  "settings.team.invite.emailLabel": "邮箱",
  "settings.team.invite.invalidEmail": "请输入有效的邮箱地址。",
  "settings.team.invite.alreadyMember": "该用户已经是团队成员。",
  "settings.team.invite.send": "发送邀请",
  "settings.team.invite.sent": "已发送邀请",
  "settings.team.invite.linkCopied": "已复制邀请链接",
  "settings.team.invite.linkTitle": "邀请链接",
  "settings.team.invite.errors.rateLimited":
    "今日邀请次数已达上限，请明天再试。",
  "settings.team.invite.errors.emailFailed":
    "邀请已保存，但邮件发送失败。请稍后点击“重新发送邀请”重试。",
  "settings.team.invite.errors.generic": "无法发送该邀请。",
  "settings.team.transfer.title": "确定转移所有权？",
  "settings.team.transfer.description":
    "<member>{name}</member> 将成为该组织的所有者并负责管理账单。你将转为管理员，继续保留所有项目的完整访问权限。",
  "settings.team.transfer.note":
    "项目、数据和订阅均保留在组织内。转移后只有新所有者才能再次转移所有权。",
  "settings.team.transfer.confirm": "转移所有权",
  "settings.team.transfer.success": "{name} 已成为新所有者",
  "settings.team.transfer.errors.teamChanged":
    "操作期间团队成员发生了变动，所有权未变更。",
  "settings.team.transfer.errors.generic": "无法转移所有权，所有权未变更。",
  "settings.everyApp.title": "Every App",
  "settings.everyApp.accountAndTeamTitle": "账户与团队",
  "settings.everyApp.accountAndTeamDescription":
    "你的账户、团队成员和 AI 连接均在 Every App 上管理。",
  "settings.everyApp.openButton": "打开 Every App",
  "settings.everyApp.import.title": "从自托管 OpenSEO 导入",
  "settings.everyApp.import.description":
    "从你自行部署的 OpenSEO 实例迁移项目、历史记录和对话。",
  "settings.everyApp.import.button": "导入",
  "settings.everyApp.import.dialogDescription":
    "将原有项目及其历史记录复制到此处。",
  "settings.everyApp.import.step1": "将你的自托管 OpenSEO 更新至 v{version}",
  "settings.everyApp.import.step2": "生成迁移码",
  "settings.everyApp.import.createCode": "生成迁移码",
  "settings.everyApp.import.codeCopied": "已复制迁移码",
  "settings.everyApp.import.copyCode": "复制迁移码",
  "settings.everyApp.import.codeValidity": "仅可使用一次，24 小时内有效。",
  "settings.everyApp.import.moveRunning":
    "已有迁移正在进行中，请等待其完成后再试。",
  "settings.everyApp.import.step3": "在你的自托管 OpenSEO 中粘贴迁移码",
  "settings.everyApp.import.step3Hint":
    "设置 → 迁移到 Every App → 我已有 Gateway",
  "settings.everyApp.move.title": "迁移到 Every App",
  "settings.everyApp.move.description":
    "统一管理团队登录和所有应用，完整迁移全部项目、历史记录与对话。<link>了解 Every App</link>",
  "settings.everyApp.move.dialogDescription":
    "将你的项目及其历史记录复制到 Gateway 上的 OpenSEO，当前部署中的数据不会被删除。",
  "settings.everyApp.move.question": "你是否已有 Every App Gateway？",
  "settings.everyApp.move.setUpGateway": "配置新 Gateway",
  "settings.everyApp.move.haveGateway": "我已有 Gateway",
  "settings.everyApp.move.stop": "停止",
  "settings.everyApp.move.setupStep1": "安装 Every App",
  "settings.everyApp.move.setupStep2": "创建你的 Gateway",
  "settings.everyApp.move.setupStep2Hint":
    "需要 <link>Cloudflare Workers Paid</link> 套餐及一个托管在 Cloudflare DNS 上的域名。",
  "settings.everyApp.move.gatewayReady": "我的 Gateway 已就绪",
  "settings.everyApp.move.installStep": "在你的 Gateway 上安装 OpenSEO",
  "settings.everyApp.move.codeStep": "生成迁移码",
  "settings.everyApp.move.codeStepHint":
    "在 Gateway 上的 OpenSEO 中打开“设置”，点击“从自托管 OpenSEO 导入”。",
  "settings.everyApp.move.pasteStep": "在此粘贴迁移码",
  "settings.everyApp.move.codeLabel": "迁移码",
  "settings.everyApp.move.submit": "开始迁移数据",
  "settings.everyApp.move.phase.data": "正在迁移项目和历史记录",
  "settings.everyApp.move.phase.chats": "正在迁移 SAM 对话",
  "settings.everyApp.move.phase.files": "正在迁移审计和导出文件",
  "settings.everyApp.move.filesCountOne": "{count} 个文件",
  "settings.everyApp.move.filesCountOther": "{count} 个文件",
  "settings.everyApp.move.keepOpen": "在迁移完成前请保持此页面打开。",
  "settings.everyApp.move.doneTitle": "你的数据已迁移至 Every App。",
  "settings.everyApp.move.doneGoogle":
    "所有成员需要在新实例中重新关联 Google Search Console 和 Google Analytics。",
  "settings.everyApp.move.doneCron":
    "当前旧部署仍会运行定时检查。确认迁移无误后请关闭旧部署，以免重复执行。",
  "settings.everyApp.move.openGateway": "在 Gateway 上打开 OpenSEO →",
  "settings.everyApp.move.errors.invalidCode":
    "这不是有效的迁移码，请从 Gateway 上的 OpenSEO 重新复制。",
  "settings.everyApp.move.errors.codeRejected":
    "该迁移码已过期、已使用或已被替换，请重新生成后再试。",
  "settings.everyApp.move.errors.versionMismatch":
    "当前部署与你的 Gateway 运行的 OpenSEO 版本不一致，请将双方都更新到最新版本后重试。",
  "settings.everyApp.move.errors.runningWork":
    "当前仍有审计或检查任务在运行，请等待结束后再试。",
  "settings.everyApp.move.errors.multipleOrgs":
    "当前部署包含多个组织，单次迁移仅支持一个组织。",
  "settings.everyApp.move.errors.unreachable":
    "无法连接到你 Gateway 上的 OpenSEO，请确认其已安装且为最新版本后重试。",
} satisfies Record<keyof typeof settingsEn, string>;
