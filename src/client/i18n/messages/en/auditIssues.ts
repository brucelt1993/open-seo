export const auditIssuesEn = {
  "auditIssues.blocked-page.title": "Crawler was blocked",
  "auditIssues.blocked-page.explanation":
    "The site returned a bot challenge or access denial (e.g. a Cloudflare challenge or a 403) instead of the page. We report this honestly rather than pretending the page is broken — but it means this page could not be audited, and other crawlers like search engines may face similar friction.",
  "auditIssues.blocked-page.howToFix":
    'If you own this site, allowlist the "OpenSEO-Audit" user agent in your WAF/bot-protection settings (on Cloudflare: a WAF custom rule that skips bot protection when the user agent contains "OpenSEO-Audit"; on some free tiers you may need to relax bot protection). Then re-run the audit. On Shopify, use Crawler access instead (Online Store → Preferences → Crawler access) and paste the signature into OpenSEO under Settings → Crawler access. How to allow and verify the crawler: https://openseo.so/docs/crawler',
  "auditIssues.javascript-rendering-suspected.title":
    "Content may require JavaScript",
  "auditIssues.javascript-rendering-suspected.explanation":
    "The page's HTML contains a JavaScript app container with very little readable content and no headings, links, or images. The page may load its content in the browser, or it was still loading when rendered. Content checks were skipped because this HTML may not represent the complete page.",
  "auditIssues.javascript-rendering-suspected.howToFix":
    'If this audit did not render JavaScript, start a new audit with "Render JavaScript" enabled to check the loaded content. For reliable crawling, serve important content and navigation in the initial HTML using server-side rendering or prerendering. This warning does not prove that search engines cannot index the page.',
  "auditIssues.rate-limited-page.title": "Rate limited (429)",
  "auditIssues.rate-limited-page.explanation":
    "The server answered 429 Too Many Requests, so this page could not be audited. The crawler paused for the server's Retry-After and tried the page once more before moving on.",
  "auditIssues.rate-limited-page.howToFix":
    'Raise the rate limit for crawlers, or allowlist the "OpenSEO-Audit" user agent in your rate-limiting rules (on Cloudflare: a rate-limiting rule exception matching that user agent). Then re-run the audit. Re-running with fewer pages also helps if the limit is strict. On Shopify, if this audit did not render JavaScript, re-run it with Render JavaScript on. How to allow and verify the crawler: https://openseo.so/docs/crawler',
  "auditIssues.crawl-rate-limited.title": "Crawl stopped early: rate limit",
  "auditIssues.crawl-rate-limited.explanation":
    "The site refused several pages in a row with 429 Too Many Requests, or kept the crawler waiting for too long, so we stopped requesting pages. This report is incomplete; URLs we did not fetch are not recorded as broken or rate limited.",
  "auditIssues.crawl-rate-limited.howToFix":
    "Re-run the audit after the site's rate limit resets, or ask the site owner to allow the OpenSEO-Audit crawler (https://openseo.so/docs/crawler). On Shopify, if this audit did not render JavaScript, re-run it with Render JavaScript on.",
  "auditIssues.crawl-time-limit.title": "Crawl stopped early: time limit",
  "auditIssues.crawl-time-limit.explanation":
    "Audits that render JavaScript stop crawling after {hours} hours, and this one reached that limit. This report is incomplete; URLs we did not fetch are not recorded as broken.",
  "auditIssues.crawl-time-limit.howToFix":
    "Re-run the audit with a lower page limit, or without Render JavaScript if the site's content and links are in its HTML. Rendering is billed only for pages actually rendered.",
  "auditIssues.crawl-credits-exhausted.title":
    "Crawl stopped early: cost limit reached",
  "auditIssues.crawl-credits-exhausted.explanation":
    "Many pages on this site needed our advanced renderer, so the audit reached its cost limit and stopped. You were only charged for the pages we rendered.",
  "auditIssues.crawl-credits-exhausted.howToFix":
    "If the site doesn't need JavaScript to show its content, re-run with Render JavaScript off.",
  "auditIssues.crawl-page-limit.title": "Crawl stopped early: page limit",
  "auditIssues.crawl-page-limit.explanation":
    "The audit reached its page limit before visiting every URL it found, so this report covers part of the site. Orphan pages are not checked on a partial crawl.",
  "auditIssues.crawl-page-limit.howToFix":
    'Re-run the audit with a higher page limit. If it is already at the maximum, add a robots.txt group for the "OpenSEO-Audit" user agent that disallows sections you don\'t need audited, such as tag archives or filtered listings, so the limit goes to the pages that matter: https://openseo.so/docs/crawler',
  "auditIssues.server-error.title": "Server error (5xx)",
  "auditIssues.server-error.explanation":
    "The page returned a 5xx server error. Search engines that repeatedly see server errors will crawl the site less and may drop the page from the index.",
  "auditIssues.server-error.howToFix":
    "Check the server logs for this URL and fix the underlying error. If the page is gone, return a 404/410 or redirect it to a relevant page instead of erroring.",
  "auditIssues.broken-internal-link.title": "Broken internal link",
  "auditIssues.broken-internal-link.explanation":
    "This page links to an internal URL that returns an error status (4xx/5xx). Broken links waste crawl budget, leak link equity, and frustrate users — they are among the most common and most damaging technical SEO issues.",
  "auditIssues.broken-internal-link.howToFix":
    "Update the link to point at the correct live URL, or remove it. If the target was moved, prefer linking directly to the new URL rather than relying on a redirect.",
  "auditIssues.missing-title.title": "Missing title tag",
  "auditIssues.missing-title.explanation":
    "The page has no <title>. The title is the strongest on-page relevance signal and the headline shown in search results; without it search engines generate one themselves, usually badly.",
  "auditIssues.missing-title.howToFix":
    "Add a unique, descriptive <title> of roughly 50–60 characters that includes the page's primary topic.",
  "auditIssues.broken-page.title": "Page returns an error (4xx)",
  "auditIssues.broken-page.explanation":
    "This crawled URL returned a client error (e.g. 404). If it is referenced from your sitemap or other pages, crawlers keep wasting requests on it.",
  "auditIssues.broken-page.howToFix":
    "If the page should exist, restore it. If it is intentionally gone, remove it from the sitemap and internal links, and consider a 301 redirect to the closest live page.",
  "auditIssues.duplicate-title.title": "Duplicate title",
  "auditIssues.duplicate-title.explanation":
    "Multiple pages share the same title tag. Search engines use titles to differentiate pages; duplicates make pages compete with each other and depress click-through rates.",
  "auditIssues.duplicate-title.howToFix":
    "Write a unique title for each page describing its specific content. For templated pages, include the distinguishing attribute (name, category, location) in the template.",
  "auditIssues.duplicate-meta-description.title": "Duplicate meta description",
  "auditIssues.duplicate-meta-description.explanation":
    "Multiple pages share the same meta description, so search results show identical snippets and users cannot tell the pages apart.",
  "auditIssues.duplicate-meta-description.howToFix":
    "Write a unique meta description per page, or remove the duplicated one entirely — search engines will generate a snippet from page content, which beats a wrong duplicate.",
  "auditIssues.duplicate-content.title": "Duplicate page content",
  "auditIssues.duplicate-content.explanation":
    "Two or more URLs serve byte-identical visible text. Search engines pick one version to index and ignore the rest, and ranking signals get split across the duplicates.",
  "auditIssues.duplicate-content.howToFix":
    "Consolidate duplicates: pick the canonical URL, add rel=canonical from the others, and 301-redirect duplicate URLs where possible (common causes: trailing-slash variants, URL parameters, http/https or www variants).",
  "auditIssues.missing-meta-description.title": "Missing meta description",
  "auditIssues.missing-meta-description.explanation":
    "The page has no meta description. Search engines will assemble a snippet from page text, which is often less compelling and hurts click-through rate.",
  "auditIssues.missing-meta-description.howToFix":
    "Add a meta description of roughly 70–160 characters that summarizes the page and gives a reason to click.",
  "auditIssues.missing-h1.title": "Missing H1 heading",
  "auditIssues.missing-h1.explanation":
    "The page has no H1. The H1 tells users and search engines what the page is about; pages without one tend to have weaker topical clarity.",
  "auditIssues.missing-h1.howToFix":
    "Add a single H1 that states the page's main topic, consistent with the title tag.",
  "auditIssues.multiple-h1.title": "Multiple H1 headings",
  "auditIssues.multiple-h1.explanation":
    "The page has more than one H1, which dilutes the main-topic signal and usually indicates a templating mistake (e.g. a logo and a headline both marked up as H1).",
  "auditIssues.multiple-h1.howToFix":
    "Keep one H1 for the page's main heading and demote the others to H2/H3 (or unstyled elements for non-headings like logos).",
  "auditIssues.redirect-chain.title": "Redirect chain",
  "auditIssues.redirect-chain.explanation":
    "Reaching the final page requires two or more consecutive redirects. Each hop adds latency, leaks link equity, and burns crawl budget; long chains may not be followed at all.",
  "auditIssues.redirect-chain.howToFix":
    "Point the first URL (and any internal links) directly at the final destination so there is at most one redirect.",
  "auditIssues.redirect-loop.title": "Redirect loop",
  "auditIssues.redirect-loop.explanation":
    "This redirect eventually points back to itself, so the URL never resolves. Browsers and crawlers give up with an error.",
  "auditIssues.redirect-loop.howToFix":
    "Trace the redirect rules for this URL and break the cycle so the chain terminates at a real 200 page.",
  "auditIssues.canonical-conflict.title": "Conflicting canonical signals",
  "auditIssues.canonical-conflict.explanation":
    "The page declares different canonical URLs in its HTML <link rel=canonical> and its HTTP Link header. When signals conflict, search engines ignore both and choose their own canonical.",
  "auditIssues.canonical-conflict.howToFix":
    "Pick one canonical URL and declare it in exactly one place (HTML head is the most common); remove or align the other declaration.",
  "auditIssues.thin-content.title": "Thin content",
  "auditIssues.thin-content.explanation":
    "The page has very little visible text. Thin pages rarely rank, can drag down sitewide quality assessments, and (if the site renders client-side) may indicate content invisible to plain-HTML crawlers.",
  "auditIssues.thin-content.howToFix":
    "Either expand the page with genuinely useful content, noindex it, or consolidate it into a stronger page. If the content exists but is rendered by JavaScript, ensure it is server-rendered or pre-rendered.",
  "auditIssues.images-missing-alt.title": "Images missing alt text",
  "auditIssues.images-missing-alt.explanation":
    "One or more images on the page lack alt attributes. Alt text is an accessibility requirement and the main way search engines understand images.",
  "auditIssues.images-missing-alt.howToFix":
    'Add descriptive alt text to meaningful images; use an empty alt (alt="") only for purely decorative ones.',
  "auditIssues.orphan-page.title": "Orphan page",
  "auditIssues.orphan-page.explanation":
    "No crawled page links to this URL — it was only discoverable via the sitemap. Pages without internal links receive little crawl attention and no internal link equity, and users can't find them by browsing.",
  "auditIssues.orphan-page.howToFix":
    "Link to this page from relevant pages (navigation, related content, hub pages), or remove it from the sitemap if it shouldn't be indexed.",
  "auditIssues.no-outgoing-links.title": "Page has no outgoing links",
  "auditIssues.no-outgoing-links.explanation":
    "The page contains no links at all — a dead end. Link equity that flows into it stops there, crawlers have nowhere to go next, and users have to reach for the back button.",
  "auditIssues.no-outgoing-links.howToFix":
    "Add links to related pages, the parent category, or the homepage. If the page's navigation is rendered by JavaScript, make sure it also exists in the server-rendered HTML.",
  "auditIssues.title-too-long.title": "Title too long",
  "auditIssues.title-too-long.explanation":
    "The title exceeds ~60 characters, so search results will truncate it and the ending may be cut off mid-phrase.",
  "auditIssues.title-too-long.howToFix":
    "Shorten the title to roughly 50–60 characters, front-loading the most important words.",
  "auditIssues.title-too-short.title": "Title too short",
  "auditIssues.title-too-short.explanation":
    "The title is under ~10 characters, which is usually too generic to describe the page or attract clicks.",
  "auditIssues.title-too-short.howToFix":
    "Expand the title into a descriptive phrase (roughly 30–60 characters) that states what the page offers.",
  "auditIssues.meta-description-too-long.title": "Meta description too long",
  "auditIssues.meta-description-too-long.explanation":
    "The meta description exceeds ~160 characters, so search engines will truncate the snippet.",
  "auditIssues.meta-description-too-long.howToFix":
    "Trim the description to roughly 70–160 characters while keeping the core message and call to action.",
  "auditIssues.meta-description-too-short.title": "Meta description too short",
  "auditIssues.meta-description-too-short.explanation":
    "The meta description is under ~70 characters. Short descriptions waste the snippet space search results give you, and search engines often ignore them in favor of text pulled from the page.",
  "auditIssues.meta-description-too-short.howToFix":
    "Expand the description to roughly 70–160 characters that summarize the page and give a reason to click.",
  "auditIssues.heading-order-skip.title": "Heading levels skip",
  "auditIssues.heading-order-skip.explanation":
    "The heading hierarchy skips levels (e.g. an H4 directly after an H2). This weakens document structure for accessibility tools and content parsing.",
  "auditIssues.heading-order-skip.howToFix":
    "Adjust heading levels so they descend one step at a time (H1 → H2 → H3) without skipping.",
  "auditIssues.slow-response.title": "Slow server response",
  "auditIssues.slow-response.explanation":
    "The HTML response took over 1.5 seconds. Slow time-to-first-byte drags down every downstream performance metric and reduces crawl rate on large sites.",
  "auditIssues.slow-response.howToFix":
    "Investigate server/database time and caching for this route; serving cached or statically generated HTML usually fixes it.",
  "auditIssues.noindex-page.title": "Page is noindex",
  "auditIssues.noindex-page.explanation":
    "The page asks search engines not to index it (via robots meta tag or X-Robots-Tag header). That's often intentional — this is a heads-up, not an error.",
  "auditIssues.noindex-page.howToFix":
    "If this page should rank, remove the noindex directive. If it's intentional (admin, thank-you, filter pages), no action is needed.",
  "auditIssues.canonicalized-page.title": "Canonicalized to another URL",
  "auditIssues.canonicalized-page.explanation":
    "The page declares a different URL as its canonical, telling search engines to index that URL instead. Fine when intentional (parameter pages, syndication) — a problem if this page was meant to rank.",
  "auditIssues.canonicalized-page.howToFix":
    "If this page should rank on its own, set its canonical to itself. Otherwise no action is needed.",
  "auditIssues.deep-page.title": "Page is deep in the site structure",
  "auditIssues.deep-page.explanation":
    "The page is 5+ clicks from the homepage. Deep pages get crawled less often and receive less link equity.",
  "auditIssues.deep-page.howToFix":
    "Add links from higher-level pages (hubs, category pages, navigation) to flatten the path to this page.",
} as const;
