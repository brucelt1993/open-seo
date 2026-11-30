import type { integrationsEn } from "../en/integrations";

export const integrationsZhCn = {
  "integrations.authError.whatProvider": "{provider} 连接",
  "integrations.authError.whatSignIn": "登录",
  "integrations.authError.providerGoogle": "Google",
  "integrations.authError.providerSignIn": "登录服务提供商",
  "integrations.authError.accountDeletion.title": "该账户正在删除中",
  "integrations.authError.accountDeletion.description":
    "你已申请删除此账户，因此无法登录。如需保留该账户，请在删除日期前发送邮件至 support@openseo.so。",
  "integrations.authError.accountNotLinked.title": "该邮箱已注册账户",
  "integrations.authError.accountNotLinked.description":
    "请使用之前的方式登录。如果之前使用的是邮箱和密码且尚未确认邮箱，请先完成邮箱确认。",
  "integrations.authError.chatgptEmailNotVerified.title":
    "请先在 ChatGPT 中验证你的邮箱",
  "integrations.authError.chatgptEmailNotVerified.description":
    "OpenAI 尚未验证你 ChatGPT 账户的邮箱，因此我们无法据此创建 OpenSEO 账户。请在 ChatGPT 中完成验证，或改用 Google 或邮箱注册。",
  "integrations.authError.signUpEmailRefused.title": "无法使用该邮箱地址",
  "integrations.authError.signUpEmailRefused.description":
    "请更换其他邮箱注册。",
  "integrations.authError.stateMismatch.title": "{what}未完成",
  "integrations.authError.stateMismatch.description":
    "本次操作已过期或被中断。请在单个浏览器标签页中重试，并在 10 分钟内完成所有步骤。如果问题持续出现，请检查浏览器是否允许本站使用 Cookie。",
  "integrations.authError.accessDenied.title": "{what}已取消",
  "integrations.authError.accessDenied.description":
    "授权页面已关闭或被拒绝，准备好后可随时重试。",
  "integrations.authError.scopeNotGranted.title": "{what}缺少必要权限",
  "integrations.authError.scopeNotGranted.description":
    "OpenSEO 未能获取你的 {target} 数据权限，因为 Google 授权页面中有权限复选框未被勾选。请重试并在继续前勾选所有权限。",
  "integrations.authError.connectionSaveFailed.title": "{what}未完成",
  "integrations.authError.connectionSaveFailed.description":
    "无法保存此连接。请重试——如果持续失败，请联系支持团队。",
  "integrations.authError.default.title": "{what}未完成",
  "integrations.authError.default.description":
    "与 {provider} 通信时出现异常。请重试——如果持续失败，请联系支持团队。",
  "integrations.google.gsc.pitchTitle": "查看用户如何在 Google 上找到你",
  "integrations.google.ga4.pitchTitle": "查看你的自然流量与转化数据",
  "integrations.google.connectedToast": "已连接 {name}",
  "integrations.google.disconnectedToast": "已断开此项目的 {name} 连接",
  "integrations.google.loadingConnectionAriaLabel": "正在加载连接状态",
  "integrations.google.checkConnectionError": "无法检查此项目的连接状态。",
  "integrations.google.permissionAction": "更改此项目的连接",
  "integrations.google.status.connected": "已连接",
  "integrations.google.status.setupRequired": "需要配置",
  "integrations.google.status.notConnected": "未连接",
  "integrations.google.propertyId": "ID {id}",
  "integrations.google.changePropertyOrAccount": "更换媒体资源或账户",
  "integrations.google.manageAccounts": "管理 Google 账户",
  "integrations.google.disconnecting": "正在断开…",
  "integrations.google.disconnectProject": "断开项目连接",
  "integrations.google.choosePropertyPrompt":
    "请选择一个 {name} 媒体资源以完成此项目的连接。",
  "integrations.google.connectPrompt": "连接 {name} 以查看此项目的数据。",
  "integrations.google.openingGoogle": "正在前往 Google…",
  "integrations.google.chooseProperty": "选择媒体资源",
  "integrations.google.connect": "连接",
  "integrations.google.saveProperty": "保存媒体资源",
  "integrations.google.loadingProperties": "正在加载媒体资源…",
  "integrations.google.loadPropertiesError": "无法加载媒体资源。",
  "integrations.google.selectPropertyPlaceholder": "选择一个媒体资源…",
  "integrations.google.searchPropertiesAriaLabel": "搜索媒体资源",
  "integrations.google.noMatchingProperties": "没有匹配的媒体资源。",
  "integrations.google.noPropertiesAvailable":
    "暂无可用媒体资源，请检查下方的 Google 账户。",
  "integrations.google.gscNoPermission":
    "请向媒体资源所有者申请“完整”权限，或在 Search Console 中验证所有权。",
  "integrations.google.ga4NoPermission": "未获得已验证的访问权限",
  "integrations.google.havingTrouble": "遇到问题？<link>查看配置指南 ↗</link>",
  "integrations.google.accountFallback": "Google 账户 · {suffix}",
  "integrations.google.accountStatus.expired": "连接已过期",
  "integrations.google.accountStatus.apiDisabled": "Search Console API 未启用",
  "integrations.google.accountStatus.loadError": "无法加载媒体资源",
  "integrations.google.accountStatus.noWebsites": "未找到网站",
  "integrations.google.accountStatus.noProperties": "未找到媒体资源",
  "integrations.google.accountsCount": "{count} 个 Google 账户",
  "integrations.google.accountsTitle": "Google 账户",
  "integrations.google.accountsDescription": "媒体资源列表来自以下账户。",
  "integrations.google.addAccount": "添加 Google 账户",
  "integrations.google.howToEnable": "如何启用 ↗",
  "integrations.google.reconnect": "重新连接",
  "integrations.google.reconnectAriaLabel": "重新连接 {label}",
  "integrations.google.retryAriaLabel": "重试 {label}",
  "integrations.google.removeAriaLabel": "移除 {label}",
  "integrations.google.accountRemovedToast": "已移除 Google 账户",
  "integrations.google.removeDialog.title": "移除 Google 账户？",
  "integrations.google.removeDialog.description":
    "这会从 OpenSEO 中移除该账户的 {name} 连接，之后随时可以重新连接。",
  "integrations.google.removeDialog.checkingImpact": "正在检查已关联的项目…",
  "integrations.google.removeDialog.impactError": "无法检查已关联的项目。",
  "integrations.google.removeDialog.impactOne":
    "同时也会断开 {count} 个项目的 {name} 连接。",
  "integrations.google.removeDialog.impactOther":
    "同时也会断开 {count} 个项目的 {name} 连接。",
  "integrations.google.removeDialog.impactNone": "不会影响任何项目。",
  "integrations.google.removeDialog.removing": "正在移除…",
  "integrations.google.removeDialog.confirm": "移除账户",
  "integrations.google.oauthWarning.everyAppTitle":
    "请先在 Every App 中添加 Google",
  "integrations.google.oauthWarning.everyAppDescription":
    "所有者或管理员只需配置一次：创建一个回调 URI 为 <uri>{redirectUri}</uri> 的 Google OAuth 客户端，然后在 Every App 的「Manage workspace → Providers」中粘贴 Client ID 与 Secret，或运行 <cmd>{command}</cmd>。完成后再在此连接 {integrationName}。",
  "integrations.google.oauthWarning.everyAppLink": "如何添加提供商",
  "integrations.google.oauthWarning.standardTitle":
    "尚未配置 Google OAuth 客户端",
  "integrations.google.oauthWarning.standardDescription":
    "在连接 {integrationName} 之前，请先在此 OpenSEO 部署中配置 Google Client ID 和 Client Secret。",
  "integrations.gscHelp.title": "未找到你的网站",
  "integrations.gscHelp.checkedAccounts": "已检查 {accounts}。",
  "integrations.gscHelp.grantAccessOne":
    "请将你的网站添加到 Search Console，或联系站点管理员为此账户授予访问权限。",
  "integrations.gscHelp.grantAccessOther":
    "请将你的网站添加到 Search Console，或联系站点管理员为其中任一账户授予访问权限。",
  "integrations.gscHelp.openSearchConsole": "打开 Search Console ↗",
  "integrations.gscHelp.setupGuide": "配置指南",
  "integrations.gscHelp.refreshing": "正在刷新…",
  "integrations.gscHelp.useDifferentAccount": "使用其他 Google 账户",
  "integrations.gscNudge.title": "连接 Google Search Console",
  "integrations.gscNudge.description":
    "将真实的点击量、展示量和排名数据接入 OpenSEO，并通过 MCP 在 Claude 或 Codex 中直接查询，整个过程不消耗任何额度。",
  "integrations.gscNudge.maybeLater": "以后再说",
  "integrations.gscNudge.connect": "使用 Google 连接",
  "integrations.crawlerAccess.setupHintEveryApp":
    "管理员可使用 <code>pnpm everyapp secret set CRAWLER_ACCESS_SECRET --app openseo</code> 设置 <code>CRAWLER_ACCESS_SECRET</code>。",
  "integrations.crawlerAccess.setupHintSelfHost":
    "管理员需在部署环境变量中将 <code>CRAWLER_ACCESS_SECRET</code> 设为至少 32 位随机字符，然后重新部署。",
  "integrations.crawlerAccess.validation.hostRequired": "请输入域名。",
  "integrations.crawlerAccess.validation.signatureInputRequired":
    "请输入 Signature-Input。",
  "integrations.crawlerAccess.validation.expired":
    "该签名已过期，请在 Shopify 后台重新生成。",
  "integrations.crawlerAccess.validation.signatureRequired":
    "请输入 Signature。",
  "integrations.crawlerAccess.savedToast": "已为 {host} 保存爬虫访问凭据",
  "integrations.crawlerAccess.errors.wrongDomain":
    "该签名是为 {signedHost} 生成的，而非 {host}。请在 Shopify 后台为 {host} 创建签名。",
  "integrations.crawlerAccess.errors.rejected":
    "Shopify 未接受 {host} 的签名。请确认它是为 {host} 生成的，且已完整复制两个字段的值。",
  "integrations.crawlerAccess.notConfigured": "爬虫访问凭据尚未配置。",
  "integrations.crawlerAccess.fields.domain": "域名",
  "integrations.crawlerAccess.fields.signatureDescription":
    "Shopify 还会显示一个 Signature-Agent 值，无需粘贴：OpenSEO 会在每次请求时自动附带。",
  "integrations.crawlerAccess.saveButton": "保存签名",
  "integrations.embeds.title": "嵌入链接",
  "integrations.embeds.loadError": "无法加载嵌入链接。",
  "integrations.embeds.enableLabel": "在其他看板中展示此项目",
  "integrations.embeds.enabledDescription":
    "关闭后，此项目的所有嵌入链接都将立即失效。",
  "integrations.embeds.disabledDescription":
    "生成可嵌入任意支持页面的实时只读视图，任何拥有链接的人均可查看。",
  "integrations.embeds.viewAriaLabel": "视图",
  "integrations.embeds.linkAriaLabel": "嵌入链接",
  "integrations.embeds.linkCopied": "已复制链接",
  "integrations.embeds.views.overview": "概览",
  "integrations.embeds.views.searchConsole": "Search Console",
} satisfies Record<keyof typeof integrationsEn, string>;
