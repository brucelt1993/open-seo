import type { errorsEn } from "../en/errors";

export const errorsZhCn = {
  "errors.unexpected.hosted":
    "服务端出现异常。请重试；如果问题持续存在，请联系支持团队。",
  "errors.unexpected.selfhost": "出现异常。请重试，或查看服务端日志了解详情。",
  "errors.code.unauthenticated": "请先登录后再试。",
  "errors.code.authConfigEveryApp":
    "OpenSEO 目前无法连接你的 Every App 网关。所有者或管理员可运行 pnpm everyapp status 检查配置。",
  "errors.code.authConfigAccess":
    "OpenSEO 尚未配置认证。请按照 README 中的 Cloudflare Access 步骤完成设置。",
  "errors.code.paymentRequired": "需要有效的托管订阅才能继续使用 OpenSEO。",
  "errors.code.insufficientCredits":
    "当前额度不足。请升级套餐或购买更多额度后继续。",
  "errors.code.paymentMethodRequired":
    "无法从已绑定的银行卡扣款。请在账单门户中添加或更新付款方式后重试。",
  "errors.code.paymentActionRequired":
    "银行需要更多时间或额外验证才能完成此笔扣款。请稍后查看余额；如仍未到账，可点击购买额度按钮完成首次充值，并开启自动续充。",
  "errors.code.auditRenderingSelfhost":
    "当前部署未配置 JavaScript 渲染。请联系管理员启用渲染器。",
  "errors.code.auditRenderingEveryApp":
    "你的 Every App 网关尚未配置 JavaScript 渲染。所有者或管理员可运行 pnpm everyapp secret set CONTEXT_API_KEY 进行设置。",
  "errors.code.forbidden": "你没有权限访问该资源。",
  "errors.code.notFound": "未找到请求的资源。",
  "errors.code.auditCapacityReached":
    "你的账户已达到审计数量上限。请从项目中删除旧的审计记录后再启动新审计。",
  "errors.code.auditPageLimit":
    "免费套餐每次审计最多支持 {count} 个页面。升级套餐即可审计更多页面。",
  "errors.code.auditAlreadyRunning":
    "同时运行的审计任务已达上限。请等待其中一个完成或先删除后再启动新任务。",
  "errors.code.validation": "请检查输入内容后重试。",
  "errors.code.unknownLocation":
    "未找到对应的城市、区县或地区。请从列表中选择地区，或清空该字段以搜索整个国家。",
  "errors.code.crawlTargetBlocked": "该抓取目标已被安全策略拦截。",
  "errors.code.dataProviderBilling":
    "已连接的 DataForSEO 账户存在账单或余额问题。",
  "errors.code.aiVisibility": "无法完成 AI 可见度请求。请检查追踪配置后重试。",
  "errors.code.dataforseoAuthEveryApp":
    "Every App 网关尚未配置 DataForSEO，或持有的密钥被拒绝。所有者或管理员可运行 pnpm everyapp secret set DATAFORSEO_API_KEY 进行设置，或设置 TREG_API_TOKEN 改用 treg。",
  "errors.code.dataforseoAuthDirect":
    "DataForSEO 拒绝了当前凭据。请确认 DATAFORSEO_API_KEY 为 DataForSEO login:password 的 Base64 编码，且账户已完成验证并开通 API 权限；如果改用 TREG_API_TOKEN，请在 treg.to 检查令牌与余额。",
  "errors.code.rateLimited": "请求过于频繁，请稍后再试。",
  "errors.code.upstreamUnavailable": "数据服务暂时不可用，请稍后重试。",
  "errors.code.subrequestLimit":
    "Cloudflare 因单次运行的子请求数达到上限而中止了操作。在 Workers Paid 套餐下，重新部署 OpenSEO 即可提升限额。",
  "errors.code.conflict": "当前请求与已有数据冲突。",
  "errors.dataforseo.helpHint":
    "请在 <link>DataForSEO 配置指南</link>中检查 <code>DATAFORSEO_API_KEY</code>。",
  "errors.auth.invalidEmailOrPassword": "邮箱或密码错误。",
  "errors.auth.userAlreadyExists": "该邮箱已注册账户。",
  "errors.auth.invalidToken": "令牌无效或已过期。",
  "errors.auth.tokenExpired": "该链接或令牌已过期。",
  "errors.auth.emailNotVerified": "邮箱尚未验证。",
  "errors.auth.emailAlreadyVerified": "该邮箱已完成验证。",
  "errors.auth.emailMismatch": "邮箱与当前账户不匹配。",
  "errors.auth.invalidEmail": "邮箱格式无效。",
  "errors.auth.invalidPassword": "密码无效。",
  "errors.auth.passwordTooShort": "密码长度过短。",
  "errors.auth.passwordTooLong": "密码长度过长。",
  "errors.auth.userNotFound": "未找到该用户。",
  "errors.auth.failedToCreateUser": "创建用户失败。",
  "errors.auth.failedToCreateSession": "创建会话失败。",
  "errors.auth.failedToUpdateUser": "更新用户信息失败。",
  "errors.auth.sessionExpired": "会话已过期，请重新登录。",
  "errors.auth.sessionNotFresh": "请重新登录后再执行此操作。",
  "errors.auth.credentialAccountNotFound": "该账户未启用密码登录。",
  "errors.auth.accountAlreadyLinked": "该账户已关联。",
  "errors.auth.rateLimited": "请求过于频繁，请稍后再试。",
  "errors.auth.organizationAlreadyExists": "该组织已存在。",
  "errors.auth.organizationSlugTaken": "该组织标识已被占用。",
  "errors.auth.organizationNotFound": "未找到该组织。",
  "errors.auth.notOrganizationMember": "你不是该组织的成员。",
  "errors.auth.alreadyOrganizationMember": "该用户已是此组织的成员。",
  "errors.auth.alreadyInvited": "该用户已收到此组织的邀请。",
  "errors.auth.invitationNotFound": "未找到该邀请。",
  "errors.auth.invitationExpired": "该邀请已过期。",
  "errors.auth.notInvitationRecipient": "此邀请对应的是其他邮箱地址。",
  "errors.auth.invitationEmailVerificationRequired":
    "请先验证你的邮箱，再处理该邀请。",
  "errors.auth.notAllowedToInvite": "你没有权限邀请成员加入此组织。",
  "errors.auth.notAllowedToRemoveMember": "你没有权限移除该成员。",
  "errors.auth.notAllowedToCancelInvitation": "你没有权限取消该邀请。",
  "errors.auth.notAllowedToUpdateOrganization": "你没有权限修改此组织。",
  "errors.auth.notAllowedToDeleteOrganization": "你没有权限删除此组织。",
  "errors.auth.cannotLeaveWithoutOwner": "离开组织前请先转移所有权。",
  "errors.auth.memberNotFound": "未找到该成员。",
  "errors.auth.invitationLimitReached": "已达到邀请数量上限。",
  "errors.auth.membershipLimitReached": "已达到组织成员数量上限。",
  "errors.auth.invalidApiKey": "无效的 API Key。",
  "errors.auth.apiKeyNotFound": "未找到该 API Key。",
  "errors.auth.apiKeyDisabled": "该 API Key 已停用。",
  "errors.auth.apiKeyExpired": "该 API Key 已过期。",
  "errors.auth.apiKeyNameRequired": "请输入 API Key 名称。",
  "errors.auth.apiKeyNameInvalidLength": "API Key 名称长度不符合要求。",
  "errors.auth.failedToUpdateApiKey": "更新 API Key 失败。",
  "errors.auth.insufficientApiKeyPermissions": "你没有权限管理 API Key。",
} satisfies Record<keyof typeof errorsEn, string>;
