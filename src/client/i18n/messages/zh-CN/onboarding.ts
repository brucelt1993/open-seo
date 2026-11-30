import type { onboardingEn } from "../en/onboarding";

export const onboardingZhCn = {
  "onboarding.pageTitle": "开始使用",
  "onboarding.card.stepsAriaLabel": "新手引导步骤",
  "onboarding.card.stepAriaLabel": "第 {index} 步：{label}",
  "onboarding.steps.website": "网站",
  "onboarding.steps.searchConsole": "Google Search Console",
  "onboarding.steps.preferences": "偏好设置",
  "onboarding.wizard.skip": "跳过",
  "onboarding.wizard.skipForNow": "暂时跳过",
  "onboarding.wizard.continue": "继续",
  "onboarding.wizard.saveAndContinue": "保存并继续",
  "onboarding.common.checking": "正在检查…",
  "onboarding.common.loadProjectError": "无法加载你的项目。",
  "onboarding.website.title": "你的网站是什么？",
  "onboarding.website.description": "我们将为你启动一次站点审计。",
  "onboarding.website.label": "网站",
  "onboarding.website.validationRequired": "请输入你的网站域名。",
  "onboarding.website.validationDomain": "请输入有效的域名，例如 acme.com。",
  "onboarding.website.marketToggle": "选择默认国家/地区和语言",
  "onboarding.searchConsole.title": "关联 Google Search Console",
  "onboarding.searchConsole.description":
    "查看哪些 Google 搜索将用户带到了你的网站。",
  "onboarding.searchConsole.checkError": "无法检查你的 Google 连接状态。",
  "onboarding.searchConsole.connectedTo":
    "已关联至 <property>{property}</property>。",
  "onboarding.searchConsole.openingGoogle": "正在前往 Google…",
  "onboarding.searchConsole.connectGoogle": "使用 Google 关联",
  "onboarding.analytics.title": "帮助我们改进 OpenSEO",
  "onboarding.analytics.description":
    "你可以随时在设置中更改这些选项。查看我们的<privacy>隐私政策</privacy>。",
  "onboarding.analytics.saveEmailError":
    "无法保存你的邮件订阅选择，你可以稍后在设置中更改。",
  "onboarding.analytics.usageTitle": "使用数据分析",
  "onboarding.analytics.usageDescription":
    "分享使用数据和会话回放，帮助我们改进 OpenSEO。",
  "onboarding.analytics.usageAriaLabel": "分享使用数据分析",
  "onboarding.analytics.updatesTitle": "产品动态邮件",
  "onboarding.analytics.updatesDescription":
    "不定期接收新功能介绍和使用技巧，可随时退订。",
  "onboarding.analytics.updatesAriaLabel": "接收产品动态邮件",
} satisfies Record<keyof typeof onboardingEn, string>;
