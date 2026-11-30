import type { billingEn } from "../en/billing";

export const billingZhCn = {
  "billing.plans.free.name": "免费套餐",
  "billing.plans.base.name": "基础套餐",
  "billing.plans.base.description": "适合个人网站使用。",
  "billing.plans.base.features.seo": "关键词调研、外链分析、排名追踪和站点审计",
  "billing.plans.base.features.ai": "AI 可见度、提示词调研与追踪",
  "billing.plans.base.features.agents": "可在 Claude、Cursor 和 ChatGPT 中使用",
  "billing.plans.base.features.gsc": "免费接入 Google Search Console 数据",
  "billing.plans.pro.name": "专业套餐",
  "billing.plans.pro.description": "适合自由职业者和成长型团队。",
  "billing.plans.pro.features.base": "包含基础套餐全部功能",
  "billing.plans.pro.features.bonus": "赠送额外 20% 使用额度",
  "billing.plans.pro.features.support": "优先邮件技术支持",
  "billing.plans.agency.name": "机构套餐",
  "billing.plans.agency.description": "适合服务多客户的代理商团队。",
  "billing.plans.agency.features.pro": "包含专业套餐全部功能",
  "billing.plans.agency.features.bonus": "赠送额外 20% 使用额度",
  "billing.plans.agency.features.slack": "专属 Slack Connect 沟通频道",
  "billing.plans.agency.features.enablement":
    "AI 赋能支持：一对一协助团队配置 Agent 与工作流",
  "billing.plans.monthlyCredits": "每月包含 ${amount} 使用额度",
  "billing.plans.period.month": "月",
  "billing.plans.period.year": "年",
  "billing.plans.guarantee":
    "<guarantee>30 天无理由退款保障</guarantee>，随时可取消，由 Stripe 提供支付支持。",
  "billing.plans.guaranteeTooltip":
    "如果觉得不合适，可在扣款后 30 天内发送邮件至 {email}，我们将为你全额退款。",
  "billing.subscribe.pageTitle": "选择套餐",
  "billing.subscribe.alreadyOnPlan": "你当前已是{plan}",
  "billing.subscribe.onPlan": "你当前使用的是{plan}",
  "billing.subscribe.switchByEmailHint":
    "如需切换到{plan}，请发送邮件至 {email}。",
  "billing.subscribe.finalizingTitle": "正在确认你的订阅…",
  "billing.subscribe.finalizingDescription": "通常只需几秒钟。",
  "billing.subscribe.finalizingFooter":
    "等待时间过长？请<email>发送邮件至 {email}</email>。",
  "billing.subscribe.unavailableTitle": "账单服务暂不可用",
  "billing.subscribe.unavailableFallback": "暂时无法验证你的账单状态，请重试。",
  "billing.subscribe.checkoutFailed": "无法启动结账流程，请重试。",
  "billing.subscribe.backToApp": "返回应用",
  "billing.subscribe.titleChange": "变更套餐",
  "billing.subscribe.titleUpgrade": "升级套餐",
  "billing.subscribe.titleWelcomeNamed": "欢迎使用 OpenSEO，{name}！",
  "billing.subscribe.titleWelcome": "欢迎使用 OpenSEO！",
  "billing.subscribe.subtitle":
    "自由掌控你的 SEO。以合理的价格在一处使用全套 SEO 工具。",
  "billing.subscribe.periodAriaLabel": "计费周期",
  "billing.subscribe.monthly": "按月付费",
  "billing.subscribe.yearly": "按年付费",
  "billing.subscribe.yearlyBadge": "立省 2 个月",
  "billing.subscribe.subscribe": "订阅",
  "billing.subscribe.redirecting": "正在跳转…",
  "billing.subscribe.ownerOnlyChange":
    "只有组织所有者可以变更套餐。如需更大额度，请联系组织所有者。",
  "billing.subscribe.ownerOnlySubscribe":
    "只有组织所有者可以订阅套餐，请联系组织所有者升级该组织。",
  "billing.subscribe.creditsEstimatorLink": "使用额度大致能用多久？",
  "billing.subscribe.questionsFooter":
    "有疑问？请发送邮件至 <email>{email}</email>。",
  "billing.planChange.changePlan": "变更套餐",
  "billing.planChange.switchToYearly": "切换为年付",
  "billing.planChange.currentPlan": "当前套餐",
  "billing.planChange.upgrade": "升级",
  "billing.planChange.emailToSwitch": "发邮件联系切换",
  "billing.annualDialog.title": "目前需通过邮件协助切换为年付套餐",
  "billing.annualDialog.description":
    "请发送邮件至 {email}，我们将为你切换到{plan}（${price}/年），并把本月剩余额度折算抵扣。",
  "billing.annualDialog.cta": "发送邮件",
  "billing.upgradeDialog.title": "升级到{plan}",
  "billing.upgradeDialog.description":
    "新套餐从今天起重新计算周期，你尚未用完的额度会结转至下次续费。",
  "billing.upgradeDialog.dueToday": "今日应付",
  "billing.upgradeDialog.then": "之后",
  "billing.upgradeDialog.perMonth": "${amount}/月",
  "billing.upgradeDialog.creditsUntil": "截至 {date} 的使用额度",
  "billing.upgradeDialog.creditsBreakdown":
    "${plan} 套餐额度 + ${carried} 结转额度",
  "billing.upgradeDialog.payAndUpgrade": "支付 ${amount} 并升级",
  "billing.upgradeDialog.errors.paymentActionRequired":
    "银行需要更多时间或额外验证才能完成此笔扣款。请一分钟后在“账单”页面查看套餐状态，确认未成功后重试。",
  "billing.upgradeDialog.errors.upgradeFailed": "无法升级你的套餐，请重试。",
  "billing.upgradeDialog.errors.previewFailed":
    "无法计算本次升级费用，请重试。",
  "billing.paidGate.unlockTitle": "解锁{feature}",
  "billing.paidGate.planRequirement":
    "该功能基于更高成本的 AI 数据服务，包含在{plan}中（${price}/月，含 ${credits} 使用额度）。",
  "billing.paidGate.viewPlan": "查看套餐",
  "billing.summary.loadError": "暂时无法加载你的账单详情，请重试。",
  "billing.summary.refreshError": "刷新账单详情失败",
  "billing.summary.planCardTitle": "套餐",
  "billing.summary.monthlyCreditsAllowance": "每月包含 ${amount} 额度",
  "billing.summary.freePlanHint": "升级套餐即可解锁全部功能并获得更多月度额度",
  "billing.summary.upgradePlan": "升级套餐",
  "billing.summary.portalError": "无法打开账单管理门户，请重试。",
  "billing.summary.redirectingToStripe": "正在跳转至 Stripe…",
  "billing.summary.manageSubscription": "管理订阅",
  "billing.summary.ownerOnlyManage":
    "只有组织所有者可以变更套餐或购买额度。如需更多额度，请联系组织所有者。",
  "billing.summary.topUpTitle": "充值额度",
  "billing.summary.topUpSummaryFree":
    "月度额度不够用？升级至付费套餐后可随时按需购买充值额度，充值额度永久有效。",
  "billing.summary.topUpSummaryPaid": "永久有效，并在月度额度用完后优先消耗。",
  "billing.summary.buyCredits": "购买额度",
  "billing.summary.topUpAriaLabel": "充值金额（美元）",
  "billing.summary.buyAmount": "购买 ${amount} 额度",
  "billing.summary.topUpRangeError": "请输入 ${min}–${max} 之间的整数金额。",
  "billing.summary.budgetSpentNotice":
    "你已达到本月自动续充预算上限，请在下方调高预算后再购买。",
  "billing.summary.autoReloadFreeSummary":
    "在付费套餐下，额度不足时将按你设定的月度预算自动补充购买。",
  "billing.summary.poweredByStripe": "账单与支付由 Stripe 提供支持。",
  "billing.credits.title": "额度",
  "billing.credits.remaining": "剩余",
  "billing.credits.outFree": "你的免费额度已用完，请升级套餐后继续使用。",
  "billing.credits.outPaidWithDate":
    "本月额度已用完。你可以在下方购买更多额度继续使用，或等待 {date} 自动重置。",
  "billing.credits.outPaid": "本月额度已用完，请在下方购买更多额度后继续使用。",
  "billing.credits.lowFree":
    "当前额度即将耗尽。升级即可每月获得 ${amount} 额度。",
  "billing.credits.lowPaid": "当前额度即将耗尽。请在下方购买更多额度。",
  "billing.credits.freeNoRefill": "免费额度不会每月自动重置。",
  "billing.credits.monthlyLabel": "月度额度",
  "billing.credits.monthlyOf": "/ ${amount}",
  "billing.credits.monthlyProgressAriaLabel": "本月剩余额度",
  "billing.credits.refillsOn": "{date} 重置",
  "billing.credits.topUpsLabel": "充值额度",
  "billing.autoReload.title": "自动续充",
  "billing.autoReload.savedOn": "已开启自动续充",
  "billing.autoReload.savedOff": "已关闭自动续充",
  "billing.autoReload.retry": "重试",
  "billing.autoReload.turnOn": "开启",
  "billing.autoReload.retryAndBuy": "立即重试并充值 ${amount}",
  "billing.autoReload.turnOnAndBuy": "立即开启并充值 ${amount}",
  "billing.autoReload.turnOnFull": "开启自动续充",
  "billing.autoReload.summaryOn":
    "<state>已开启</state> · 当充值额度降至 ${threshold} 时自动补充 ${amount} · 本月预算已用 ${spent} / ${limit}",
  "billing.autoReload.summaryResets": "，{date} 重置",
  "billing.autoReload.summaryOff":
    "已关闭 · 当充值额度降至 ${threshold} 时自动购买补充",
  "billing.autoReload.amountLabel": "每次充值金额",
  "billing.autoReload.budgetLabel": "月度预算上限",
  "billing.autoReload.rangeError": "请输入 ${min}–${max} 之间的整数。",
  "billing.autoReload.budgetNote":
    "月度预算会限制你每月在充值额度上的总支出（包括手动购买的额度）。",
  "billing.autoReload.turnOff": "关闭自动续充",
  "billing.autoReload.saveError": "无法保存自动续充设置，请重试。",
  "billing.autoReload.hintBudgetUnderSpend":
    "你本月已在充值额度上花费 ${spent}。请将月度预算至少设为 ${min} 以继续使用。",
  "billing.autoReload.hintRetryCharge":
    "点击重试将立即从你的银行卡扣款 ${amount}。",
  "billing.autoReload.hintTurnOnWithTopUps":
    "你的充值额度当前为 ${remaining}，开启后将立即购买 ${amount} 额度。",
  "billing.autoReload.hintTurnOnEmpty":
    "你当前还没有充值额度，开启后将立即购买 ${amount} 额度。充值额度将在月度额度耗尽后使用。",
  "billing.autoReload.failure.chargeFailed": "银行卡被拒付",
  "billing.autoReload.failure.suspended": "银行卡多次扣款失败",
  "billing.autoReload.failure.missingMethod": "未绑定付款银行卡",
  "billing.autoReload.failure.unsupportedMethod": "当前付款方式不支持自动扣款",
  "billing.autoReload.failure.delayedMethod": "当前付款方式结算延迟过高",
  "billing.autoReload.failure.generic": "扣款失败",
  "billing.autoReload.noticeFailed":
    "{date} 自动续充失败：{reason}。{nextStep}",
  "billing.autoReload.noticeRetryHint": "请更新银行卡后重试。",
  "billing.autoReload.noticeNextTimeHint":
    "请更新银行卡，以便下次额度不足时顺利续充。",
  "billing.autoReload.noticeBroken":
    "自动续充当前暂不可用。请在上方手动购买额度，并发送邮件至 {email}。",
  "billing.autoReload.noticeBudgetPaused":
    "你已达到 ${limit} 的月度预算上限，自动续充已暂停。",
  "billing.autoReload.noticeBudgetPausedUntil":
    "你已达到 ${limit} 的月度预算上限，自动续充已暂停（{date} 重置）。",
  "billing.autoReload.noticeRaiseHint": "调高预算即可继续使用。",
  "billing.autoReload.raiseBudget": "将预算调高至 ${amount}",
  "billing.autoReload.openingStripe": "正在打开 Stripe…",
  "billing.autoReload.updateCard": "更新银行卡",
  "billing.tabs.usage": "用量",
  "billing.tabs.invoices": "账单发票",
  "billing.usage.seriesLabel": "用量",
  "billing.usage.loadError": "加载用量失败",
  "billing.usage.emptyTitle": "暂无用量记录",
  "billing.usage.emptyDescription":
    "过去 30 天按天、按功能和按项目的消费明细将显示在这里。",
  "billing.usage.totalLabel": "过去 30 天消费总额",
  "billing.usage.projectTrackingNotice":
    "按项目统计始于 11 月 1 日，此前的用量记录将归类为“工作区”。",
  "billing.usage.byFeature": "按功能统计用量",
  "billing.usage.byProject": "按项目统计用量",
  "billing.usage.feature.aiCitations": "AI 引用",
  "billing.usage.feature.aiPromptResponses": "AI 提示词回复",
  "billing.usage.feature.aiSearch": "AI 搜索",
  "billing.usage.feature.onboarding": "新手引导",
  "billing.usage.feature.samAgent": "SAM Agent",
  "billing.usage.other": "其他",
  "billing.usage.workspace": "工作区",
  "billing.usage.archivedProject": "{name}（已归档）",
  "billing.invoices.emailReceiptsLabel": "每次开票时向我发送收据邮件",
  "billing.invoices.emailReceiptsDescription":
    "每次付款后，Stripe 会将收据发送至你账户的账单邮箱。",
  "billing.invoices.saveSettingError": "无法保存此设置，请重试。",
  "billing.invoices.loadError": "无法加载账单发票，请重试。",
  "billing.invoices.emptyTitle": "暂无账单发票",
  "billing.invoices.emptyDescription":
    "你的套餐订阅和额度充值发票将显示在这里。",
  "billing.invoices.columns.invoice": "发票编号",
  "billing.invoices.columns.date": "日期",
  "billing.invoices.columns.period": "计费周期",
  "billing.invoices.columns.amount": "金额",
  "billing.invoices.columns.status": "状态",
  "billing.invoices.columns.download": "下载",
  "billing.invoices.downloadAriaLabel": "下载 {invoice} PDF",
  "billing.invoices.invoiceFallback": "发票",
  "billing.invoices.pdfButton": "PDF",
  "billing.invoices.hasMore":
    "当前仅显示最近的发票。前往“管理订阅”可查看更早期的发票。",
  "billing.invoices.status.paid": "已支付",
  "billing.invoices.status.open": "待支付",
  "billing.invoices.status.uncollectible": "无法收回",
  "billing.invoices.status.void": "已作废",
  "billing.invoices.status.draft": "草稿",
  "billing.banner.budgetOwner":
    "你已达到 ${limit} 的月度自动续充预算上限，额度已暂停使用。<link>调高预算</link>即可继续使用。",
  "billing.banner.budgetOwnerUntil":
    "你已达到 ${limit} 的月度自动续充预算上限，额度已暂停使用（{date} 重置）。<link>调高预算</link>即可继续使用。",
  "billing.banner.budgetMember":
    "你的组织已达到月度自动续充预算上限，额度已暂停使用。请联系组织所有者调高预算。",
  "billing.banner.budgetMemberUntil":
    "你的组织已达到月度自动续充预算上限，额度已暂停使用（{date} 重置）。请联系组织所有者调高预算。",
  "billing.banner.autoReloading":
    "你的额度已用完，自动续充正在为你补充 ${amount}。",
  "billing.banner.memberOutCardFailed":
    "你的组织额度已用完且银行卡扣款失败。请联系组织所有者更新付款银行卡。",
  "billing.banner.memberOut":
    "你的组织已用完所有额度。请联系组织所有者补充额度。",
  "billing.banner.memberLow":
    "你的组织额度即将耗尽。请联系组织所有者补充额度。",
  "billing.banner.outFree":
    "你的免费额度已用完。<link>升级套餐</link>即可每月获得 ${amount} 额度。",
  "billing.banner.outCardFailed":
    "你的额度已用完，且自动续充无法从银行卡扣款。请<link>更新银行卡</link>以继续使用。",
  "billing.banner.outAutoReloadFailed":
    "你的额度已用完，且自动续充未能成功购买。请<link>购买更多额度</link>以继续使用。",
  "billing.banner.outPaid":
    "本月额度已用完。请<link>购买更多额度</link>以继续使用。",
  "billing.banner.outPaidWithDate":
    "本月额度已用完。请<link>购买更多额度</link>继续使用，或等待 {date} 自动重置。",
  "billing.banner.lowFree":
    "当前额度即将耗尽。<link>升级套餐</link>以继续使用 OpenSEO。",
  "billing.banner.lowPaid":
    "当前额度即将耗尽。<link>购买更多额度</link>以继续使用 OpenSEO。",
  "billing.banner.freeEnjoy":
    "感谢使用 OpenSEO！你可以<upgrade>随时升级套餐</upgrade>，如有疑问欢迎<support>联系我们</support>。",
  "billing.insufficientCredits.goToBilling": "前往账单页面",
  "billing.insufficientCredits.upgradePlan": "升级套餐",
  "billing.insufficientCredits.updateCard": "更新银行卡",
  "billing.insufficientCredits.buyCredits": "购买额度",
  "billing.insufficientCredits.raiseBudget": "调高预算",
  "billing.insufficientCredits.free":
    "当前额度不足。升级套餐即可每月获得 ${amount} 额度。",
  "billing.insufficientCredits.autoReloading":
    "你的额度已用完，自动续充正在补充 ${amount}，请稍后再试。",
  "billing.insufficientCredits.cardFailed":
    "你的额度已用完，且自动续充无法从银行卡扣款。请更新银行卡后继续。",
  "billing.insufficientCredits.autoReloadFailed":
    "你的额度已用完，且自动续充未能成功购买。请购买额度后继续。",
  "billing.insufficientCredits.budgetSpent":
    "你已达到 ${limit} 的月度自动续充预算上限，额度已暂停使用。调高预算即可继续。",
  "billing.insufficientCredits.budgetSpentUntil":
    "你已达到 ${limit} 的月度自动续充预算上限，额度已暂停使用（{date} 重置）。调高预算即可继续。",
  "billing.insufficientCredits.paidWithDate":
    "当前额度不足。请购买更多额度，或等待 {date} 月度额度重置。你也可以开启自动续充以便下次自动补充。",
  "billing.insufficientCredits.paid":
    "当前额度不足。请购买更多额度以继续使用。你也可以开启自动续充以便下次自动补充。",
  "billing.fixPayment.checkingTitle": "正在检查付款状态…",
  "billing.fixPayment.checkingDescription":
    "Stripe 正在使用你更新后的银行卡重试扣款，通常只需几秒钟。",
  "billing.fixPayment.allSetTitle": "付款已完成",
  "billing.fixPayment.upToDateTitle": "你的账单状态正常",
  "billing.fixPayment.paidThrough": "扣款已成功，你的订阅已恢复有效。",
  "billing.fixPayment.nothingOutstanding": "你的账户目前没有待处理账单。",
  "billing.fixPayment.backToBilling": "返回账单页面",
  "billing.fixPayment.title": "处理付款失败",
  "billing.fixPayment.memberNotice":
    "该组织有一笔付款未能成功。只有组织所有者可以更新付款银行卡，请联系其访问此页面处理。",
  "billing.fixPayment.stillUnpaidTitle": "仍显示为未支付",
  "billing.fixPayment.stillUnpaidDescription":
    "你的订阅仍处于逾期状态。Stripe 可能需要几分钟才能完成重试扣款。如果你已添加新卡但门户中仍有未结账单，可以直接在门户中手动支付。",
  "billing.fixPayment.pastDueDescription":
    "你最近的一笔付款未成功，通常是因为银行卡过期或银行拒付。目前服务尚未停用。",
  "billing.fixPayment.updateCardTitle": "更新付款方式",
  "billing.fixPayment.updateCardDescription":
    "在账单门户中添加一张有效的银行卡。它将作为后续续费的默认付款方式，你也可以在同一页面直接支付未结账单。",
  "billing.fixPayment.openPortal": "打开账单门户",
  "billing.fixPayment.footer": "遇到问题？请发送邮件至 {email}。",
} satisfies Record<keyof typeof billingEn, string>;
