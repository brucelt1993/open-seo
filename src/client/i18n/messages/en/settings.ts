export const settingsEn = {
  "settings.tabs.personal": "Personal",
  "settings.tabs.ariaLabel": "Settings sections",
  "settings.appearance.title": "Appearance",
  "settings.appearance.distanceUnit.label": "Distances",
  "settings.appearance.distanceUnit.miles": "Miles",
  "settings.appearance.distanceUnit.kilometers": "Kilometers",
  "settings.appearance.distanceUnit.savedMiles": "Distances now show in miles",
  "settings.appearance.distanceUnit.savedKilometers":
    "Distances now show in kilometers",
  "settings.appearance.distanceUnit.saveFailed":
    "We couldn't save your distance unit.",
  "settings.about.title": "About",
  "settings.about.version": "Version",
  "settings.common.actionsFor": "Actions for {name}",
  "settings.privacy.title": "Privacy and emails",
  "settings.privacy.saveEmailError": "We couldn't save your email choice.",
  "settings.privacy.usageTitle": "Usage analytics",
  "settings.privacy.usageDescription":
    "Share usage analytics and session replays to help improve OpenSEO.",
  "settings.privacy.usageAriaLabel": "Share usage analytics",
  "settings.privacy.updatesTitle": "Product updates",
  "settings.privacy.updatesDescription":
    "Occasional emails about new features and tips. Unsubscribe anytime.",
  "settings.privacy.updatesAriaLabel": "Get product update emails",
  "settings.mcpConnections.title": "Connected agents",
  "settings.mcpConnections.description":
    "AI clients signed in to OpenSEO with OAuth or added through Stripe Projects.",
  "settings.mcpConnections.loadError":
    "We couldn't load your connected agents.",
  "settings.mcpConnections.empty": "No agents connected yet.",
  "settings.mcpConnections.columns.client": "Client",
  "settings.mcpConnections.columns.connected": "Connected",
  "settings.mcpConnections.disconnect": "Disconnect",
  "settings.mcpConnections.disconnected": "Agent disconnected",
  "settings.mcpConnections.confirmTitle": "Disconnect “{name}”?",
  "settings.mcpConnections.confirmOAuth":
    "It will have to sign in to OpenSEO again.",
  "settings.mcpConnections.confirmStripe":
    "Stripe can't create new keys, and the keys it created stop working. Run stripe projects add openseo/api to connect again.",
  "settings.apiKeys.title": "API keys",
  "settings.apiKeys.subtitle":
    "Authenticate MCP clients when OAuth doesn't work",
  "settings.apiKeys.description":
    "Use this for remote agents like Hermes where the normal login flow doesn't work.",
  "settings.apiKeys.setupGuide": "Setup guide",
  "settings.apiKeys.createButton": "Create API key",
  "settings.apiKeys.loadError": "We couldn't load your API keys.",
  "settings.apiKeys.empty": "No API keys yet.",
  "settings.apiKeys.columns.name": "Name",
  "settings.apiKeys.columns.key": "Key",
  "settings.apiKeys.columns.created": "Created",
  "settings.apiKeys.columns.lastUsed": "Last used",
  "settings.apiKeys.never": "Never",
  "settings.apiKeys.unnamed": "Unnamed key",
  "settings.apiKeys.fallbackName": "API key",
  "settings.apiKeys.revoke": "Revoke key",
  "settings.apiKeys.revoked": "API key revoked",
  "settings.apiKeys.revokeConfirmTitle": "Revoke “{name}”?",
  "settings.apiKeys.revokeConfirmBody": "Clients using it will stop working.",
  "settings.apiKeys.createdTitle": "Copy your new API key",
  "settings.apiKeys.createdDescription":
    "It won't be shown again. Send it as <header>Authorization: Bearer</header> to <url>{url}</url>.",
  "settings.apiKeys.copied": "API key copied",
  "settings.apiKeys.copyLabel": "Copy API key",
  "settings.apiKeys.dialogTitle": "Create API key",
  "settings.apiKeys.nameRequired": "Name is required",
  "settings.apiKeys.namePlaceholder": "Claude Code on laptop",
  "settings.apiKeys.orgScopeHint": "This key works in {organization}.",
  "settings.apiKeys.errors.loadFailed": "Failed to load API keys",
  "settings.apiKeys.errors.createFailed": "Failed to create the key",
  "settings.apiKeys.errors.revokeFailed": "Failed to revoke the key",
  "settings.deleteAccount.title": "Delete account",
  "settings.deleteAccount.delayDays": "{days} days",
  "settings.deleteAccount.delayTwoWeeks": "two weeks",
  "settings.deleteAccount.description":
    "Permanently delete your account, and every workspace where you are the only member, with all its projects and data. You are signed out right away and the deletion happens {delay} later.",
  "settings.deleteAccount.otherMemberOne": "{count} other member",
  "settings.deleteAccount.otherMemberOther": "{count} other members",
  "settings.deleteAccount.blocker":
    "You own “{organization}”, which has {others}. Deleting your account would leave them without an owner. Remove them in Organization settings, or email support@openseo.so to hand the workspace to one of them.",
  "settings.deleteAccount.stopPlan": "cancel its paid plan",
  "settings.deleteAccount.stopAutoReload": "turn off auto-reload",
  "settings.deleteAccount.stopBoth":
    "cancel its paid plan and turn off auto-reload",
  "settings.deleteAccount.billingSummary": "“{organization}”: we'll {stops}.",
  "settings.deleteAccount.errors.forbidden":
    "For your security, sign out and sign back in, then try again.",
  "settings.deleteAccount.errors.validation":
    "Your account can't be deleted yet. Click Delete account again to see why.",
  "settings.deleteAccount.errors.conflict":
    "Your account is already scheduled for deletion.",
  "settings.deleteAccount.blockedTitle": "You can't delete your account yet",
  "settings.deleteAccount.signInAgainTitle": "Sign in again to continue",
  "settings.deleteAccount.signInAgainDescription":
    "For your security, sign out and sign back in before deleting your account.",
  "settings.deleteAccount.scheduledToast":
    "Your account will be deleted on {date}.",
  "settings.deleteAccount.confirmTitle": "Delete your account?",
  "settings.deleteAccount.confirmDescription":
    "You'll be signed out now, and any paid plan and auto-reload on the workspaces deleted with your account are canceled. This can't be undone after the deletion date. Type your email to confirm.",
  "settings.deleteAccount.billingWarningTitle":
    "Deleting your account stops billing",
  "settings.deleteAccount.billingWarningNote":
    "A canceled plan doesn't renew, and you keep its credits until the deletion date.",
  "settings.deleteAccount.emailAriaLabel": "Your email",
  "settings.crawlerAccess.connect": "Connect",
  "settings.crawlerAccess.removed": "Crawler access removed",
  "settings.crawlerAccess.description":
    "Let the audit crawler through Shopify. Paste the signature you created in Shopify admin under Online Store → Preferences → Crawler access. Every audit of that domain in your organization sends it with each request.",
  "settings.crawlerAccess.loadError": "We couldn't load your crawler access.",
  "settings.crawlerAccess.columns.domain": "Domain",
  "settings.crawlerAccess.columns.type": "Type",
  "settings.crawlerAccess.columns.added": "Added",
  "settings.crawlerAccess.columns.expires": "Expires",
  "settings.crawlerAccess.shopifySignature": "Shopify signature",
  "settings.crawlerAccess.unknown": "Unknown",
  "settings.crawlerAccess.expired": "Expired",
  "settings.crawlerAccess.removeAriaLabel": "Remove crawler access for {host}",
  "settings.indexNow.validationRequired": "Enter at least one URL.",
  "settings.indexNow.agentPrompt":
    "Submit the pages I just published to IndexNow.",
  "settings.indexNow.keyStatus.found": "Found",
  "settings.indexNow.keyStatus.missing": "Not found",
  "settings.indexNow.keyStatus.wrongContent": "Should contain only the key",
  "settings.indexNow.keyStatus.redirects":
    "Redirects. The file must load at this address itself",
  "settings.indexNow.keyStatus.moved": "Redirects to another address",
  "settings.indexNow.keyStatus.unreachable": "Couldn't reach this address",
  "settings.indexNow.keyStatus.unknown": "Couldn't check right now",
  "settings.indexNow.loadError": "Couldn't load IndexNow.",
  "settings.indexNow.description":
    "Tell Bing about new and updated pages as soon as you publish them, instead of waiting for it to crawl your site. Bing also powers DuckDuckGo and Yahoo results. Google doesn't use IndexNow.",
  "settings.indexNow.missingDomain":
    "Add your website in General settings to use IndexNow.",
  "settings.indexNow.setupButton": "Set up IndexNow",
  "settings.indexNow.submitStepTitle":
    "Submit pages when you publish or update them",
  "settings.indexNow.submitStepDescription":
    "Paste just the pages that changed, not your whole site.",
  "settings.indexNow.urlsLabel": "URLs (one per line)",
  "settings.indexNow.submitButton": "Submit to IndexNow",
  "settings.indexNow.submitFailed": "Couldn't submit to IndexNow",
  "settings.indexNow.submittedOne": "Submitted {count} URL",
  "settings.indexNow.submittedOther": "Submitted {count} URLs",
  "settings.indexNow.skippedOne": "Skipped {count} URL not on {domain}",
  "settings.indexNow.skippedOther": "Skipped {count} URLs not on {domain}",
  "settings.indexNow.orAskAgent":
    'Or ask your agent: <prompt>"{prompt}"</prompt>',
  "settings.indexNow.promptCopied": "Prompt copied",
  "settings.indexNow.copyPrompt": "Copy prompt",
  "settings.indexNow.agentCodeHint":
    "If it can edit your site's code, it can add the key file too.",
  "settings.indexNow.keyStepVerified": "Your key file is set up",
  "settings.indexNow.keyStepUnverified": "Add this key file to your site",
  "settings.indexNow.downloadKeyFile": "Download key file",
  "settings.indexNow.keyFileLocationHint":
    "Put it at the root of your site, so it opens at:",
  "settings.indexNow.checkAgain": "Check again",
  "settings.indexNow.howToAddTrigger": "How do I add a file to my site?",
  "settings.indexNow.howToAdd.code":
    "Site built from code: put the file in the folder your site serves as-is, often called <code>public</code> or <code>static</code>.",
  "settings.indexNow.howToAdd.wordpress":
    "WordPress: upload it with your host's file manager or SFTP to the folder that holds <code>wp-config.php</code>. SEO plugins like Rank Math can also submit to IndexNow for you.",
  "settings.indexNow.howToAdd.cloudflare":
    "On Cloudflare: turn on Crawler Hints in Cloudflare's caching settings and it submits changed pages to IndexNow for you.",
  "settings.indexNow.howToAdd.builders":
    "Website builders like Webflow, Shopify, Squarespace and Wix usually don't let you add files at the root. Check whether yours already supports IndexNow.",
  "settings.team.title": "Members",
  "settings.team.inviteButton": "Invite teammate",
  "settings.team.description":
    "Teammates join as Admins. Admins have full access to each project except for billing.",
  "settings.team.permissionAction": "invite or remove teammates",
  "settings.team.loadError": "We couldn't load your team right now.",
  "settings.team.columns.member": "Member",
  "settings.team.columns.role": "Role",
  "settings.team.columns.status": "Status",
  "settings.team.roles.owner": "Owner",
  "settings.team.roles.admin": "Admin",
  "settings.team.roles.member": "Member",
  "settings.team.youSuffix": " (you)",
  "settings.team.statusActive": "Active",
  "settings.team.removeMember": "Remove member",
  "settings.team.transferOwnership": "Transfer ownership",
  "settings.team.removeConfirmTitle": "Remove {email} from this organization?",
  "settings.team.removeConfirmBody":
    "They lose access immediately. Search Console and Google Analytics connections made with their Google account are disconnected.",
  "settings.team.memberRemoved": "Member removed",
  "settings.team.invitedExpires": "Invited · expires {date}",
  "settings.team.invitationActions": "Actions for the invitation to {email}",
  "settings.team.resendInvitation": "Resend invitation",
  "settings.team.invitationResent": "Invitation resent",
  "settings.team.cancelInvitation": "Cancel invitation",
  "settings.team.invitationCanceled": "Invitation canceled",
  "settings.team.errors.removeMemberFailed": "Failed to remove the member",
  "settings.team.errors.cancelInvitationFailed":
    "Failed to cancel the invitation",
  "settings.team.invite.title": "Invite a teammate",
  "settings.team.invite.descriptionWithLink":
    "They'll join as an Admin with full access to each project. Share the invitation link with them; they create their account from it. It expires in 7 days.",
  "settings.team.invite.descriptionWithEmail":
    "They'll join as an Admin with full access to each project except for billing. The invitation link expires in 7 days.",
  "settings.team.invite.emailLabel": "Email",
  "settings.team.invite.invalidEmail": "Enter a valid email address.",
  "settings.team.invite.alreadyMember": "This person is already a member.",
  "settings.team.invite.send": "Send invite",
  "settings.team.invite.sent": "Invitation sent",
  "settings.team.invite.linkCopied": "Invitation link copied",
  "settings.team.invite.linkTitle": "Invitation link",
  "settings.team.invite.errors.rateLimited":
    "Invitation limit reached for today. Try again tomorrow.",
  "settings.team.invite.errors.emailFailed":
    "The invitation was saved but the email couldn't be sent. Use Resend in a moment to retry.",
  "settings.team.invite.errors.generic": "We couldn't send that invitation.",
  "settings.team.transfer.title": "Transfer ownership?",
  "settings.team.transfer.description":
    "<member>{name}</member> becomes the owner of this organization and manages its billing. You become an Admin and keep full access to each project.",
  "settings.team.transfer.note":
    "Projects, data, and the subscription stay with the organization. Only the new owner can transfer ownership again.",
  "settings.team.transfer.confirm": "Transfer ownership",
  "settings.team.transfer.success": "{name} is now the owner",
  "settings.team.transfer.errors.teamChanged":
    "Your team changed while this was open. Ownership didn't change.",
  "settings.team.transfer.errors.generic":
    "We couldn't transfer ownership. Ownership didn't change.",
  "settings.everyApp.title": "Every App",
  "settings.everyApp.accountAndTeamTitle": "Account and team",
  "settings.everyApp.accountAndTeamDescription":
    "Your account, teammates and AI connections are managed on Every App.",
  "settings.everyApp.openButton": "Open Every App",
  "settings.everyApp.import.title": "Import from self-hosted OpenSEO",
  "settings.everyApp.import.description":
    "Bring over the projects, history and chats from an OpenSEO you host yourself.",
  "settings.everyApp.import.button": "Import",
  "settings.everyApp.import.dialogDescription":
    "Copies its projects and their history here.",
  "settings.everyApp.import.step1":
    "Update your self-hosted OpenSEO to v{version}",
  "settings.everyApp.import.step2": "Create a transfer code",
  "settings.everyApp.import.createCode": "Create code",
  "settings.everyApp.import.codeCopied": "Transfer code copied",
  "settings.everyApp.import.copyCode": "Copy transfer code",
  "settings.everyApp.import.codeValidity": "Works once, for 24 hours.",
  "settings.everyApp.import.moveRunning":
    "A move is already running. Try again once it finishes.",
  "settings.everyApp.import.step3": "Paste it in your self-hosted OpenSEO",
  "settings.everyApp.import.step3Hint":
    "Settings → Move to Every App → I have a Gateway",
  "settings.everyApp.move.title": "Move to Every App",
  "settings.everyApp.move.description":
    "Get team sign-in and all your apps in one place. Every project, history and chat moves over intact. <link>About Every App</link>",
  "settings.everyApp.move.dialogDescription":
    "Copies your projects and their history to OpenSEO on your Gateway. Nothing is removed here.",
  "settings.everyApp.move.question":
    "Do you already have an Every App Gateway?",
  "settings.everyApp.move.setUpGateway": "Set up my Gateway",
  "settings.everyApp.move.haveGateway": "I have a Gateway",
  "settings.everyApp.move.stop": "Stop",
  "settings.everyApp.move.setupStep1": "Get Every App",
  "settings.everyApp.move.setupStep2": "Create your Gateway",
  "settings.everyApp.move.setupStep2Hint":
    "Needs <link>Cloudflare Workers Paid</link> and a domain on Cloudflare DNS.",
  "settings.everyApp.move.gatewayReady": "My Gateway is ready",
  "settings.everyApp.move.installStep": "Install OpenSEO on your Gateway",
  "settings.everyApp.move.codeStep": "Make a transfer code",
  "settings.everyApp.move.codeStepHint":
    "In OpenSEO on your Gateway, open Settings and click Import from self-hosted OpenSEO.",
  "settings.everyApp.move.pasteStep": "Paste the code here",
  "settings.everyApp.move.codeLabel": "Transfer code",
  "settings.everyApp.move.submit": "Move my data",
  "settings.everyApp.move.phase.data": "Moving projects and history",
  "settings.everyApp.move.phase.chats": "Moving SAM chats",
  "settings.everyApp.move.phase.files": "Moving audit and export files",
  "settings.everyApp.move.filesCountOne": "{count} file",
  "settings.everyApp.move.filesCountOther": "{count} files",
  "settings.everyApp.move.keepOpen": "Keep this page open until it finishes.",
  "settings.everyApp.move.doneTitle": "Your data is on Every App.",
  "settings.everyApp.move.doneGoogle":
    "Everyone connects Google again there for Search Console and Analytics.",
  "settings.everyApp.move.doneCron":
    "This install still runs scheduled checks. Turn it off once you're happy with the move, or they'll run twice.",
  "settings.everyApp.move.openGateway": "Open OpenSEO on your Gateway →",
  "settings.everyApp.move.errors.invalidCode":
    "That isn't a transfer code. Copy it again from OpenSEO on your Gateway.",
  "settings.everyApp.move.errors.codeRejected":
    "This code expired, was used or was replaced. Make a new one and try again.",
  "settings.everyApp.move.errors.versionMismatch":
    "This install and your Gateway run different OpenSEO versions. Update both to the latest release, then try again.",
  "settings.everyApp.move.errors.runningWork":
    "An audit or check is still running here. Try again once it finishes.",
  "settings.everyApp.move.errors.multipleOrgs":
    "This install has more than one organization, and a move can only take one.",
  "settings.everyApp.move.errors.unreachable":
    "Couldn't reach OpenSEO on your Gateway. Check it's installed and up to date, then try again.",
} as const;
