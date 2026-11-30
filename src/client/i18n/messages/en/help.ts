export const helpEn = {
  "help.support.title": "We want to hear from you",
  "help.support.description":
    "We want to talk to you! We're super open to feedback and want to learn how you work so we can make OpenSEO better.",
  "help.support.email.title": "Email",
  "help.support.email.description":
    "Send ideas, problems, questions, or feedback directly.",
  "help.support.email.copied": "Email copied to clipboard",
  "help.support.discord.title": "Discord",
  "help.support.discord.description":
    "Ask for help, share ideas and learn from the community.",
  "help.support.discord.cta": "Join the Discord",
  "help.support.github.title": "GitHub Issues",
  "help.support.github.description":
    "Report bugs or request features on GitHub.",
  "help.support.github.cta": "Open an issue",
  "help.secret.commandCopied": "Command copied",
  "help.secret.copyCommand": "Copy command",
  "help.secret.stepsTitle": "Steps",
  "help.secret.notAdminHint": "Not an owner or admin? Send this page to one.",
  "help.secret.cloudflareTitle": "Cloudflare Workers (Dashboard UI)",
  "help.secret.cloudflareStep1":
    "In Cloudflare, go to <compute>Compute</compute> -> <workers>Workers & Pages</workers> and open your OpenSEO Worker.",
  "help.secret.cloudflareStep2": "Open <code>Settings</code>.",
  "help.secret.cloudflareStep3":
    "Go to <vars>Variables & Secrets</vars> and add a new secret named <code>{secretName}</code>.",
  "help.secret.terminalHeading":
    "Or set the same secret from your terminal with:",
  "help.dataforseo.pageTitle": "DataForSEO API key",
  "help.dataforseo.title": "Set up your DataForSEO API key",
  "help.dataforseo.intro":
    "OpenSEO needs the <code>DATAFORSEO_API_KEY</code> secret before keyword, domain, and SEO data workflows can run.",
  "help.dataforseo.everyAppIntro":
    "OpenSEO's keyword, domain, backlink and rank data comes from DataForSEO. On Every App the gateway holds the key once, for every app.",
  "help.dataforseo.steps.request":
    "Go to <link>DataForSEO API Access</link> and request API credentials by email.",
  "help.dataforseo.steps.encode":
    "Base64 encode your DataForSEO login and API password in this format:",
  "help.dataforseo.steps.save":
    "Save the output as the <code>DATAFORSEO_API_KEY</code> secret in your environment.",
  "help.dataforseo.everyAppSteps.runCommand":
    "An owner or admin runs this from the Every App checkout and pastes the value:",
  "help.dataforseo.everyAppSteps.reload":
    "Reload OpenSEO: it uses the key on its next request.",
  "help.dataforseo.everyAppSteps.treg":
    "No DataForSEO account? Create a team at <link>treg</link>, which sells DataForSEO calls from a prepaid balance, and set its API token instead:",
  "help.dataforseo.dashboardPasteStep":
    "Paste the base64 value from the terminal command above and save.",
  "help.dataforseo.terminalPromptHint":
    "Use the base64 value of <code>login:password</code> when prompted.",
  "help.openrouter.pageTitle": "OpenRouter API key",
  "help.openrouter.title": "Set up your OpenRouter API key",
  "help.openrouter.intro":
    "OpenSEO needs the <code>OPENROUTER_API_KEY</code> secret before AI features like SAM, the in-app SEO agent, can run. It is optional — everything else in OpenSEO works without it.",
  "help.openrouter.everyAppIntro":
    "SAM, prompt suggestions and website research run on OpenRouter. On Every App the gateway holds the key once, for every app.",
  "help.openrouter.steps.account":
    "Create an account at <link>openrouter.ai</link> and add credits (pay-as-you-go, like DataForSEO).",
  "help.openrouter.steps.createKey":
    'Go to <link>OpenRouter API Keys</link> and click "Create API Key".',
  "help.openrouter.steps.save":
    "Save the key as the <code>OPENROUTER_API_KEY</code> secret in your environment:",
  "help.openrouter.steps.saveDocker": "Docker self-hosting: <code>.env</code>",
  "help.openrouter.steps.saveCloudflare":
    "Cloudflare: set it in the Workers UI (see below)",
  "help.openrouter.steps.saveLocal":
    "Local development: <code>.env.local</code>",
  "help.openrouter.steps.restart": "Restart OpenSEO.",
  "help.openrouter.everyAppSteps.runCommand":
    "An owner or admin runs this from the Every App checkout and pastes the key:",
  "help.openrouter.everyAppSteps.reload": "Reload OpenSEO.",
  "help.openrouter.dashboardPasteStep":
    "Paste your OpenRouter API key and save.",
  "help.openrouter.terminalPromptHint":
    "Paste your OpenRouter API key when prompted.",
  "help.agentSetup.title": "Set up your agent",
  "help.agentSetup.orAnyMcpClient": "or any MCP client",
  "help.agentSetup.panelDescription":
    "Paste this prompt into your agent to automatically configure OpenSEO for you.",
  "help.agentSetup.pluginTitle": "OpenSEO plugin",
  "help.agentSetup.pluginSubtitle": "MCP connection + SEO skills",
  "help.agentSetup.copySetupPrompt": "Copy setup prompt",
  "help.agentSetup.setupPromptCopied": "Setup prompt copied",
  "help.agentSetup.manualSetup": "Manual setup",
  "help.agentSetup.addToAgent": "<prefix>Add to </prefix>{name}",
  "help.agentSetup.connected": "Connected",
  "help.agentSetup.copiedHint":
    "Paste it into your agent and approve the connection.",
  "help.agentSetup.goToDashboard": "Go to dashboard",
  "help.aiPage.description":
    "The most powerful way to use OpenSEO is through the AI agent you already use. Set it up once, then ask it anything.",
  "help.aiPage.tabs.skills": "Skills",
  "help.aiPage.setupCard.description":
    "Paste the setup prompt into your agent to connect OpenSEO and install its SEO skills. It will guide you through any manual steps.",
  "help.aiPage.setupCard.instructions": "Setup instructions",
  "help.aiPage.coachFooter":
    "Once connected, ask your agent to use <link>SEO Coach</link> to help you choose what to do next.",
  "help.aiPage.updateCard.title": "Update your skills",
  "help.aiPage.updateCard.description":
    "Already connected? Paste the update prompt into your agent to get the latest OpenSEO skills while preserving your connection settings and personal edits.",
  "help.aiPage.updateCard.copyPrompt": "Copy update prompt",
  "help.aiPage.updateCard.promptCopied": "Update prompt copied",
  "help.aiPage.updateCard.instructions": "Update instructions",
  "help.aiPage.cloudflareAccessAlert":
    "This instance is behind Cloudflare Access, so MCP clients connect through Managed OAuth on your Access application. If a client gets a login page instead of connecting, check that Managed OAuth is on. <link>Setup guide</link>",
  "help.aiPage.mcpServerUrl":
    "MCP server URL for this instance: <code>{url}</code>",
  "help.aiPage.mcpUrlCopied": "MCP URL copied",
  "help.aiPage.skillsIntroEveryApp":
    "Install them with npx skills add every-app/open-seo. Run one by name when you want a full report instead of a quick answer.",
  "help.aiPage.skillsIntroStandard":
    "The setup prompt installs these. Run one by name when you want a full report instead of a quick answer.",
  "help.aiPage.everyApp.connectTitle": "Connect your agent to Every App",
  "help.aiPage.everyApp.connectDescription":
    "Every App has one address for your agent, and it covers OpenSEO and your other apps. Connect it once.",
  "help.aiPage.everyApp.installSkillsTitle": "Install the SEO skills",
  "help.aiPage.everyApp.installSkillsDescription":
    "Run this in a terminal to add OpenSEO's skills to your agent. They use OpenSEO through your Every App connection.",
  "help.aiPage.skills.seoCoach":
    "Explains where you stand and picks your next step.",
  "help.aiPage.skills.seoProjectSetup":
    "Saves your goals, competitors, and key pages as shared context.",
  "help.aiPage.skills.seoAudit":
    "One-page site audit built around a single do-this-week action.",
  "help.aiPage.skills.aiVisibilityAudit":
    "Finds the few changes most likely to get you cited in AI answers.",
  "help.aiPage.skills.aiPromptResearch":
    "Finds what people ask ChatGPT about your market and who gets cited.",
  "help.aiPage.skills.keywordResearch":
    "Finds keyword opportunities from a few seed topics.",
  "help.aiPage.skills.keywordClustering":
    "Groups keywords by intent and maps them to pages.",
  "help.aiPage.skills.competitiveLandscape":
    "Maps who wins in your market and why.",
  "help.aiPage.skills.competitorAnalysis":
    "Studies one competitor's keywords, content, and backlinks.",
  "help.aiPage.skills.linkProspecting":
    "Finds link prospects and drafts outreach.",
  "help.aiPage.skills.localSeo":
    "Audits a Google Business Profile and Maps visibility.",
  "help.aiPage.skills.seoReport":
    "Saves any of the above as a report on your Reports page.",
} as const;
