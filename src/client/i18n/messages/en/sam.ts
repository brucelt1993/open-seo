export const samEn = {
  "sam.pageTitle": "SAM",
  "sam.access.loadError": "Could not load AI agent setup status.",
  "sam.betaGate.title": "Sam is in beta",
  "sam.betaGate.body":
    "Sam is the OpenSEO MCP and skills wrapped in a chat window. The agent you already use, like Claude Code, ChatGPT, Grok Bot, or Hermes, runs that same toolset on a much more capable harness. We recommend using OpenSEO there.",
  "sam.betaGate.caveat":
    "You can still use Sam, but it is early and has rough edges.",
  "sam.betaGate.setupAgent": "Set up your agent",
  "sam.betaGate.continueButton": "Use Sam anyway",
  "sam.setupGate.title": "Enable AI Features",
  "sam.setupGate.everyAppDescription":
    "SAM, OpenSEO's in-app AI agent, uses OpenRouter through your Every App gateway. An admin creates a key on OpenRouter and sets it on the gateway with <code>pnpm everyapp secret set OPENROUTER_API_KEY</code>, then confirm here.",
  "sam.setupGate.selfHostDescription":
    "SAM, OpenSEO's in-app AI agent, needs an OpenRouter API key. Create a key on OpenRouter, set it as the <code>OPENROUTER_API_KEY</code> environment variable, restart OpenSEO, then confirm here.",
  "sam.setupGate.guideHint":
    "Step-by-step instructions for every deployment are in the <link>OpenRouter API key setup guide</link>.",
  "sam.setupGate.confirmButton": "Confirm API Key",
  "sam.setupGate.openKeysButton": "Open OpenRouter Keys",
  "sam.setupGate.missingKeyAlert":
    "OPENROUTER_API_KEY is not set for this deployment yet. Add it to your environment, restart OpenSEO, then confirm here.",
  "sam.chat.loadChatsError": "Failed to load your chats.",
  "sam.chat.startChatError": "Failed to start a new chat.",
  "sam.chat.sessionMissing": "This chat was archived or does not exist.",
  "sam.chat.goToLatest": "Go to your latest chat",
  "sam.chat.projectMemory": "Project memory",
  "sam.composer.placeholder":
    "Ask SAM to research, analyze, or track anything…",
  "sam.composer.stopAriaLabel": "Stop",
  "sam.composer.sendAriaLabel": "Send message",
  "sam.conversation.rewindError":
    "Couldn't change the conversation. Try again.",
  "sam.conversation.clearHistoryDev": "Clear history (dev)",
  "sam.conversation.welcomeIntro":
    "Hey, I’m SAM — your in-app SEO agent. I can research keywords, size up competitors, read your SERPs, backlinks, rank tracking and Search Console, and turn it into next steps for this project.",
  "sam.conversation.welcomePrompt":
    "Ask me anything, or start with one of these:",
  "sam.conversation.recovering": "Saving the reply that got cut off…",
  "sam.conversation.turnError": "SAM stopped before finishing this reply.",
  "sam.conversation.connectionError": "Lost the connection to SAM.",
  "sam.conversation.reconnect": "Reconnect",
  "sam.conversation.reconnecting": "Reconnecting…",
  "sam.suggestions.focusKeywords": "What keywords should I focus on next?",
  "sam.suggestions.serpCompetitors": "Who are my top SERP competitors?",
  "sam.suggestions.searchConsoleTrend":
    "How is my Search Console traffic trending?",
  "sam.suggestions.quickWinKeywords":
    "Find quick-win keywords I already rank for",
  "sam.sidebar.betaBadge": "Beta",
  "sam.sidebar.betaNoticeBody":
    "For more powerful AI workflows, use the OpenSEO MCP with your own agent like Claude Code or Hermes.",
  "sam.sidebar.setupMcpLink": "Set up the MCP →",
  "sam.sidebar.optInPrompt":
    "Your chats will show here once you opt in to the beta.",
  "sam.sidebar.newChat": "New chat",
  "sam.sidebar.loadError": "Failed to load chats.",
  "sam.sidebar.empty": "No chats yet. Start a new one.",
  "sam.sidebar.archiveAriaLabel": "Archive chat",
  "sam.sidebar.ageMinutes": "{count}m",
  "sam.sidebar.ageHours": "{count}h",
  "sam.sidebar.ageDays": "{count}d",
} as const;
