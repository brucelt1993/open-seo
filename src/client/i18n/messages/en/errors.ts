export const errorsEn = {
  "errors.unexpected.hosted":
    "Something went wrong on our end. Please try again, and contact support if it keeps happening.",
  "errors.unexpected.selfhost":
    "Something went wrong. Please try again, or check the server logs for details.",
  "errors.code.unauthenticated": "Please sign in and try again.",
  "errors.code.authConfigEveryApp":
    "OpenSEO can't reach your Every App gateway for this right now. An owner or admin can check its setup with pnpm everyapp status.",
  "errors.code.authConfigAccess":
    "OpenSEO auth is not configured. Follow the README setup steps for Cloudflare Access.",
  "errors.code.paymentRequired":
    "An active hosted subscription is required before you can use OpenSEO.",
  "errors.code.insufficientCredits":
    "You don't have enough credits for this. Upgrade your plan or buy more credits to keep going.",
  "errors.code.paymentMethodRequired":
    "We couldn't charge a card on file. Add or update your card in the billing portal, then try again.",
  "errors.code.paymentActionRequired":
    "Your bank needs more time or a confirmation for this charge. Check your balance in a minute; if nothing arrived, buy your first top-up with the Buy credits button, then turn on auto-reload.",
  "errors.code.auditRenderingSelfhost":
    "JavaScript rendering is not configured on this deployment. Ask your administrator to enable a renderer.",
  "errors.code.forbidden": "You do not have access to this resource.",
  "errors.code.notFound": "The requested resource was not found.",
  "errors.code.auditCapacityReached":
    "You've reached audit capacity for your account. Delete old audits from your projects to start a new one.",
  "errors.code.auditPageLimit":
    "Free plan audits are limited to {count} pages. Upgrade to run larger audits.",
  "errors.code.auditAlreadyRunning":
    "You've reached the limit of audits running at once. Wait for one to finish or delete it before starting another.",
  "errors.code.validation": "Please check your input and try again.",
  "errors.code.unknownLocation":
    "We couldn't find that city, county, or region. Pick a location from the list, or clear the field to search the whole country.",
  "errors.code.crawlTargetBlocked":
    "This crawl target is blocked by security policy.",
  "errors.code.dataProviderBilling":
    "The connected DataForSEO account has a billing or balance issue.",
  "errors.code.aiVisibility":
    "The AI visibility request could not be completed. Review the tracking settings and try again.",
  "errors.code.dataforseoAuthEveryApp":
    "DataForSEO isn't set up on your Every App gateway yet, or rejected the key it holds. An owner or admin sets it with pnpm everyapp secret set DATAFORSEO_API_KEY, or TREG_API_TOKEN to use treg instead.",
  "errors.code.dataforseoAuthDirect":
    "DataForSEO rejected the credentials. Check that DATAFORSEO_API_KEY is the base64 of your DataForSEO login:password, and that the DataForSEO account is verified and has API access. If you use TREG_API_TOKEN instead, check the token and its balance at treg.to.",
  "errors.code.rateLimited": "Too many requests. Please wait and try again.",
  "errors.code.upstreamUnavailable":
    "The data provider is temporarily unavailable. Please retry in a moment.",
  "errors.code.subrequestLimit":
    "Cloudflare stopped this at its limit on requests per run. On Workers Paid, redeploy OpenSEO to raise it.",
  "errors.code.conflict": "This request conflicts with existing data.",
  "errors.dataforseo.helpHint":
    "Verify <code>DATAFORSEO_API_KEY</code> in the <link>DataForSEO setup guide</link>.",
} as const;
