export const aiVisibilitySetupEn = {
  "aiVisibilitySetup.setup.backgroundNote":
    "You can leave this page; setup keeps running.",
  "aiVisibilitySetup.setup.title": "See when AI recommends you",
  "aiVisibilitySetup.setup.description":
    "We’ll research your brand, suggest the questions your customers ask AI, and track which answers mention or cite you.",
  "aiVisibilitySetup.setup.insufficientCreditsTitle":
    "We couldn’t set up AI visibility",
  "aiVisibilitySetup.setup.unreadableError":
    "We couldn’t read this website. Its bot protection may be blocking us. Describe your business below and try again, or check the URL in project settings.",
  "aiVisibilitySetup.setup.subrequestLimitError":
    "Setup needs more outgoing requests than Cloudflare Workers Free allows (50). Upgrade to Workers Paid or run the Docker edition, then try again.",
  "aiVisibilitySetup.setup.everyAppError":
    "We couldn’t finish setting up AI visibility. It needs DataForSEO and OpenRouter on your Every App gateway: if they aren’t set up yet, an owner or admin runs <code>pnpm everyapp secret set DATAFORSEO_API_KEY OPENROUTER_API_KEY</code> (or <code>TREG_API_TOKEN</code> in place of <code>DATAFORSEO_API_KEY</code>). Then try again.",
  "aiVisibilitySetup.setup.genericError":
    "We couldn’t finish setting up AI visibility. Try again.",
  "aiVisibilitySetup.setup.overviewLabel":
    "What you sell, who buys it, and where",
  "aiVisibilitySetup.setup.saveOverviewError":
    "We couldn’t save your description. Try again.",
  "aiVisibilitySetup.openRouterGate.checkError":
    "Could not check the OpenRouter API key.",
  "aiVisibilitySetup.openRouterGate.title": "Add an OpenRouter API key",
  "aiVisibilitySetup.openRouterGate.body":
    "AI visibility uses OpenRouter to research your brand and suggest the prompts worth tracking, so you don't have to write them yourself. The tracking results, what ChatGPT and other AI engines actually answer, come from your DataForSEO account.",
  "aiVisibilitySetup.openRouterGate.steps":
    "Create a key on OpenRouter, set it as <code>OPENROUTER_API_KEY</code>, restart OpenSEO, then confirm here. The <link>OpenRouter API key setup guide</link> has the steps for each deployment.",
  "aiVisibilitySetup.openRouterGate.confirmButton": "Confirm API Key",
  "aiVisibilitySetup.openRouterGate.openKeysButton": "Open OpenRouter Keys",
  "aiVisibilitySetup.research.gate.description":
    "Find questions people ask about your market, see how ChatGPT answers them, and check which sites the answers cite.",
  "aiVisibilitySetup.research.gate.bullets.questions.title":
    "Questions about your market",
  "aiVisibilitySetup.research.gate.bullets.questions.body":
    "See the questions people ask about a keyword, most common first, with ChatGPT's answer to each.",
  "aiVisibilitySetup.research.gate.bullets.cited.title": "Who gets cited",
  "aiVisibilitySetup.research.gate.bullets.cited.body":
    "See which sites ChatGPT cited when it answered, and whether yours is one of them.",
  "aiVisibilitySetup.research.gate.bullets.track.title":
    "Track the ones that matter",
  "aiVisibilitySetup.research.gate.bullets.track.body":
    "Pick the questions worth watching and add them to Prompt Tracking in one step.",
  "aiVisibilitySetup.research.pageDescription":
    "Find the questions people ask AI about your market, and the sites the answers cite.",
  "aiVisibilitySetup.research.backLink": "Relevant keywords",
  "aiVisibilitySetup.research.unconfiguredTitle":
    "Prompt research starts with a tracker",
  "aiVisibilitySetup.research.unconfiguredDescription":
    "Set up prompt tracking to research prompts for your topics.",
  "aiVisibilitySetup.research.setupButton": "Set up prompt tracking",
  "aiVisibilitySetup.research.relevantKeywordsTitle": "Relevant keywords",
  "aiVisibilitySetup.research.relevantKeywordsDescription":
    "Select a keyword to see the prompts people ask AI about it.",
  "aiVisibilitySetup.research.emptyKeywords":
    "Add topics to your tracker, or search a keyword above.",
  "aiVisibilitySetup.research.columns.keyword": "Keyword",
  "aiVisibilitySetup.research.columns.openAriaLabel": "Open",
  "aiVisibilitySetup.research.keywordRequired": "Enter a keyword.",
  "aiVisibilitySetup.research.costNote": "About $0.25 in credits per keyword.",
  "aiVisibilitySetup.research.keywordPlaceholder": "Enter a keyword",
  "aiVisibilitySetup.research.keywordAriaLabel": "Keyword",
  "aiVisibilitySetup.research.editKeywordsTitle": "Edit keywords",
  "aiVisibilitySetup.research.saveKeywordsButton": "Save keywords",
  "aiVisibilitySetup.research.keywordsLabel": "Keywords",
  "aiVisibilitySetup.research.keywordsDescription":
    "Topics from your tracker are always listed and aren't edited here.",
  "aiVisibilitySetup.research.keywordsPlaceholder": "e.g. running shoes",
  "aiVisibilitySetup.research.saveKeywordsError":
    "Could not save these keywords.",
  "aiVisibilitySetup.research.trackPrompts": "Track prompts",
  "aiVisibilitySetup.research.emptyPromptsTitle":
    "No prompts found for “{keyword}”",
  "aiVisibilitySetup.research.emptyPromptsDescription":
    "Try a shorter, broader term.",
  "aiVisibilitySetup.research.resultsHeading": "Prompts about “{keyword}”",
  "aiVisibilitySetup.research.table.columns.prompt": "Prompt",
  "aiVisibilitySetup.research.table.trackedBadge": "Tracked",
  "aiVisibilitySetup.research.table.similarMergedOne":
    "+{count} similar prompt merged",
  "aiVisibilitySetup.research.table.similarMergedOther":
    "+{count} similar prompts merged",
  "aiVisibilitySetup.research.table.columns.sources": "Sources",
  "aiVisibilitySetup.research.table.sourceCountOne": "{count} source",
  "aiVisibilitySetup.research.table.sourceCountOther": "{count} sources",
  "aiVisibilitySetup.research.table.noSources": "No sources",
  "aiVisibilitySetup.research.table.detailsAriaLabel": "Details",
  "aiVisibilitySetup.research.table.expandSourcesAriaLabel":
    "Show sources for {prompt}",
  "aiVisibilitySetup.research.table.selectPromptAriaLabel": "Select {prompt}",
  "aiVisibilitySetup.research.table.brandMentioned": "Your brand is mentioned",
  "aiVisibilitySetup.research.table.brandNotMentioned":
    "Your brand is not mentioned",
  "aiVisibilitySetup.research.table.answeredFromMemory":
    "The AI answered from memory and cited no sources.",
  "aiVisibilitySetup.topic.newTopic": "New topic",
  "aiVisibilitySetup.topic.label": "Topic",
  "aiVisibilitySetup.topic.nameLabel": "Topic name",
  "aiVisibilitySetup.topic.placeholder": "e.g. SEO tools",
  "aiVisibilitySetup.renameTopic.title": "Rename topic",
  "aiVisibilitySetup.renameTopic.submit": "Rename",
  "aiVisibilitySetup.editor.addPromptRequired": "Add at least one prompt.",
  "aiVisibilitySetup.editor.engineRequired": "Select at least one AI engine.",
  "aiVisibilitySetup.editor.topicRequired": "Enter a topic name.",
  "aiVisibilitySetup.editor.topicTooLong":
    "Topic name must be {max} characters or less.",
  "aiVisibilitySetup.editor.promptTooLong":
    "Each prompt must be {max} characters or less.",
  "aiVisibilitySetup.editor.tooManyPrompts":
    "Add up to {max} prompts at a time.",
  "aiVisibilitySetup.editor.addPromptsTitle": "Add prompts",
  "aiVisibilitySetup.editor.settingsTitle": "Tracking settings",
  "aiVisibilitySetup.editor.closeAriaLabel": "Close setup",
  "aiVisibilitySetup.editor.contextHint":
    "Brand details and competitors come from <link>project context</link>.",
  "aiVisibilitySetup.editor.providerMissing":
    "An administrator needs to configure the DataForSEO API key before we can collect data.",
  "aiVisibilitySetup.editor.manageEnginesHint":
    "Manage the active AI engines and country in <link>Tracking settings</link>.",
  "aiVisibilitySetup.editor.reviewPrompts": "Review prompts",
  "aiVisibilitySetup.editor.reviewChanges": "Review changes",
  "aiVisibilitySetup.promptFields.addedCountOne": "Added {count} prompt",
  "aiVisibilitySetup.promptFields.addedCountOther": "Added {count} prompts",
  "aiVisibilitySetup.promptFields.pausedTopicNote":
    "Every prompt in this topic is paused. Prompts you add here will still run.",
  "aiVisibilitySetup.promptFields.label": "Prompts to track",
  "aiVisibilitySetup.promptFields.generating": "Generating…",
  "aiVisibilitySetup.promptFields.generate": "Generate",
  "aiVisibilitySetup.promptFields.promptPlaceholder": "Prompt {index}",
  "aiVisibilitySetup.promptFields.addPrompt": "Add prompt",
  "aiVisibilitySetup.trackingFields.scrapedTitle": "Scraped responses",
  "aiVisibilitySetup.trackingFields.scrapedHelp":
    "Answers as users see them in each AI app.",
  "aiVisibilitySetup.trackingFields.scrapedInfoAriaLabel":
    "About scraped responses",
  "aiVisibilitySetup.trackingFields.apiTitle": "API responses",
  "aiVisibilitySetup.trackingFields.apiHelp":
    "Answers from each model's API, with web search.",
  "aiVisibilitySetup.trackingFields.apiInfoAriaLabel": "About API responses",
  "aiVisibilitySetup.trackingFields.unsupportedCountry":
    "{engine} can't collect answers in {country}.",
  "aiVisibilitySetup.market.fallbackLocation": "Location {code}",
  "aiVisibilitySetup.market.pair": "{country} · {language}",
  "aiVisibilitySetup.setupReview.introEnabled":
    "Review your changes before saving. These settings apply to your enabled schedule.",
  "aiVisibilitySetup.setupReview.introCreating":
    "Review your changes before saving. Tracking runs weekly. The first check is a week from now; use Run now for results sooner.",
  "aiVisibilitySetup.setupReview.introPaused":
    "Review your changes before saving. Track weekly to collect fresh answers once a week. A tracker that has never run on a schedule also runs its first check now.",
  "aiVisibilitySetup.setupReview.engines": "Engines",
  "aiVisibilitySetup.setupReview.newPrompts": "New prompts",
  "aiVisibilitySetup.setupReview.topic": "Topic",
  "aiVisibilitySetup.setupReview.market": "Market",
  "aiVisibilitySetup.setupReview.promptsToAdd": "Prompts to add",
  "aiVisibilitySetup.setupReview.runEstimateOne":
    "Each run collects <count>{count}</count> answer for <cost>{cost}</cost>",
  "aiVisibilitySetup.setupReview.runEstimateOther":
    "Each run collects <count>{count}</count> answers for <cost>{cost}</cost>",
  "aiVisibilitySetup.setupReview.monthlyEstimate":
    "<cost>{cost}</cost> estimated per month if it runs {interval}.",
  "aiVisibilitySetup.setupReview.intervalAdverb.daily": "daily",
  "aiVisibilitySetup.setupReview.intervalAdverb.weekly": "weekly",
  "aiVisibilitySetup.setupReview.intervalAdverb.monthly": "monthly",
  "aiVisibilitySetup.setupReview.backToEditing": "Back to editing",
  "aiVisibilitySetup.setupReview.saveReviewed": "Save reviewed changes",
  "aiVisibilitySetup.setupReview.saveAndTrackWeekly": "Save and track weekly",
  "aiVisibilitySetup.setupReview.saveAsPaused": "Save as paused",
  "aiVisibilitySetup.patchReview.title": "Review tracking change",
  "aiVisibilitySetup.patchReview.closeAriaLabel": "Close review",
  "aiVisibilitySetup.patchReview.saveChange": "Save change",
  "aiVisibilitySetup.promptEditor.title": "Edit prompt",
  "aiVisibilitySetup.promptEditor.closeAriaLabel": "Close prompt editor",
  "aiVisibilitySetup.promptEditor.exactPromptLabel": "Exact prompt",
  "aiVisibilitySetup.promptEditor.reviewChange": "Review change",
  "aiVisibilitySetup.costReview.missingEstimate":
    "Review the estimate before starting.",
  "aiVisibilitySetup.costReview.runNowTitle": "Run now",
  "aiVisibilitySetup.costReview.changeScheduleTitle":
    "Change tracking schedule",
  "aiVisibilitySetup.costReview.scheduleTitle": "Schedule tracking",
  "aiVisibilitySetup.costReview.saveSchedule": "Save schedule",
  "aiVisibilitySetup.costReview.startTracking": "Start tracking",
  "aiVisibilitySetup.costReview.costPerRun": "Cost per run",
  "aiVisibilitySetup.costReview.cost": "Cost",
  "aiVisibilitySetup.costReview.answersOne": "{count} answer",
  "aiVisibilitySetup.costReview.answersOther": "{count} answers",
  "aiVisibilitySetup.costReview.runsOne": "{count} run",
  "aiVisibilitySetup.costReview.runsOther": "{count} runs",
  "aiVisibilitySetup.costReview.scheduleDescription":
    "{answers} · about {monthlyCost} a month ({runs})",
  "aiVisibilitySetup.costReview.checkDescription":
    "{answers} · live answers, ready in {duration}",
  "aiVisibilitySetup.costReview.scheduleUnchanged":
    "Your scheduled tracking doesn't change.",
  "aiVisibilitySetup.duration.fewMinutes": "a few minutes",
  "aiVisibilitySetup.duration.minutes": "about {count} minutes",
  "aiVisibilitySetup.duration.hours": "about {count} hours",
  "aiVisibilitySetup.scheduleSummary.title": "Schedule",
  "aiVisibilitySetup.scheduleSummary.nextRun": " · Next run {time}",
  "aiVisibilitySetup.scheduleSummary.pause": "Pause",
  "aiVisibilitySetup.scheduleSummary.changeSchedule": "Change schedule",
  "aiVisibilitySetup.scheduleSummary.scheduleTracking": "Schedule tracking",
  "aiVisibilitySetup.save.baselineFailed":
    "Weekly tracking is on, but the first check couldn't start. {error}",
  "aiVisibilitySetup.save.scheduleFailed":
    "Prompts saved. We couldn't start weekly tracking. {error}",
} as const;
