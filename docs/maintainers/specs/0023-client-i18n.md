# Client internationalization (English and Simplified Chinese)

## Status

Accepted.

## Intent and why

OpenSEO's application UI is currently hardcoded in English, and browser auto-translate is intentionally disabled (`<meta name="google" content="notranslate">` and `<html translate="no">`) because third-party DOM mutation breaks React reconciliation. Users who prefer Simplified Chinese cannot reliably translate the interface with browser extensions.

This design adds native, full-coverage English (`en`) and Simplified Chinese (`zh-CN`) switching across the OpenSEO web application, stored in the browser (`localStorage`), with no database changes and no memory regression on the Cloudflare Workers runtime.

## Goals, non-goals, and anti-goals

### Goals

- Instant client-side switching between English (`en`) and Simplified Chinese (`zh-CN`), persisted in `localStorage` and working identically across all five `AUTH_MODE` deployments (`hosted`, `everyapp`, `password`, `cloudflare_access`, `local_noauth`).
- Automatic first-visit locale detection from browser preferences (`navigator.languages` / `navigator.language`: any `zh*` tag selects `zh-CN`, everything else selects `en`).
- Full UI coverage across the main application: all routes and feature views under `src/routes/` and `src/client/`, shared client error messages, UI presentation of site-audit issue titles/explanations/fix guidance, localized number/date/relative-time/country-name formatting, browser tab titles, and the standalone MCP/embed widgets (`src/client/widgets/`).
- Accessible language switching from:
  - **Settings → Appearance** (always available in every `AUTH_MODE`),
  - **Sidebar footer** (inside the account dropdown alongside Theme when Better Auth accounts are active, and as a compact footer switcher in modes without an account dropdown such as `everyapp`, `local_noauth`, and `cloudflare_access`),
  - **Auth shell** (`AuthPageShell`) so users can switch languages before signing in or creating an account.
- Keep Cloudflare Worker startup heap and CPU unchanged: Chinese translation catalogs must never enter server Worker bundles (`ssr`, `open_seo_audit`, or `standalone`).
- Compile-time type safety for translation keys and interpolation parameters, plus structural parity between `en` and `zh-CN` catalogs.

### Non-goals

- The separate marketing and documentation workspace (`web/`).
- The deliberately broken SEO fixture workspace (`tests/badseo/`).
- Per-user server/database persistence of UI locale or URL locale prefixes (such as `/zh/...`).
- SEO research target language or location settings (`languageCode` / `locationCode` sent to DataForSEO).
- Server-generated text outside the interactive web app: MCP tool text output for AI agents, raw stored HTML report documents (`/r/$reportId` and `/s/$token`), transactional emails, server logs, and Zod's internal schema error locale map (which remains English-only).
- Additional languages beyond `en` and `zh-CN` in this change (though the catalog layout makes adding future locales straightforward).

### Anti-goals

- **Raw key leaks:** the UI must never display raw dotted keys (e.g. `keywords.table.volume`); every lookup falls back to English if a locale chunk fails to load.
- **Worker bundle bloat:** Chinese strings must never enter any Cloudflare Worker chunk, where ASCII escaping expands every CJK character to six bytes inside the 128 MB isolate budget.
- **New runtime dependencies or build-plugin complexity:** avoid external i18n frameworks or macro compilers that conflict with Vite 8 (Rolldown), `@cloudflare/vite-plugin`, TanStack Start, `vite-plugin-lean-worker-bundle`, `vite-plugin-mcp-widgets`, or the single-module `standalone` build.
- **Over-translating product/SEO terms:** do not translate brand names, CLI commands, environment variables, URLs, or industry-standard SEO abbreviations into awkward literal Chinese.

## Constraints

- **Client-only shell:** the main app renders inside `<ClientOnly>` in `src/routes/__root.tsx`, avoiding SSR text hydration mismatches for client-selected locales while still allowing route files to be compiled into the SSR worker bundle.
- **Worker memory & ASCII-only build:** `vite.config.ts` emits pure ASCII chunks and `vite-plugin-lean-worker-bundle.ts` enforces denylist checks on Worker entry graphs. Any Chinese catalog loaded by the main app must be dead-code-eliminated from all server builds (`ssr`, `open_seo_audit`, `standalone`).
- **Single-file IIFE widget bundle:** `vite-plugin-mcp-widgets.ts` compiles `src/client/widgets/main.tsx` as a single self-contained IIFE HTML document with no network access and potentially restricted `localStorage`. Dynamic `import()` is unsupported in IIFE output, and the widget HTML is embedded into the Worker via `virtual:openseo-mcp-widget`, so widgets must not import the full app catalog.
- **Shared module boundaries:** modules in `src/shared/` are imported by server code, MCP tools, and `tests/badseo` (which type-checks without the `@/` alias). Shared modules must not import from `src/client/i18n/`.
- **Strict repository checks:** all changes must pass `prettier`, `knip`, `tsc` (app, widgets, badseo), `oxlint --type-aware`, `vitest`, and `vite build`.

## Approaches considered

1. **Zero-dependency strongly-typed domain catalogs with client-only lazy `zh-CN` loading (chosen):** mirrors the existing `src/client/lib/theme.ts` pattern (`localStorage` + `useSyncExternalStore` + `<ScriptOnce>`), uses TypeScript `en` catalogs as the type source of truth, dynamically loads `zh-CN` on the client only, and provides a tiny `<RichText>` helper for inline JSX elements inside translated sentences. Chosen because it adds zero dependencies, fits the repository's flat architecture, enforces compile-time key/parameter safety, and guarantees zero Worker bundle overhead.
2. **`i18next` + `react-i18next` (rejected):** mature runtime ecosystem with `<Trans>`, but adds runtime dependencies, verbose TypeScript augmentation boilerplate, and friction with `knip` and Worker bundle isolation that is unwarranted for a two-locale client-only app.
3. **Compile-time extraction such as Lingui or Paraglide JS (rejected):** keeps English source inline, but requires extra Vite/macro compiler plugins on top of Vite 8 (Rolldown), `@cloudflare/vite-plugin`, TanStack Start, `lean-worker-bundle`, `mcp-widgets`, and `standalone` single-bundle builds, creating high toolchain risk.

## How it works

### Locale state and persistence

`src/client/i18n/core.ts` follows the same external-store pattern as `src/client/lib/theme.ts`:

- **Type & storage:** `AppLocale = "en" | "zh-CN"`, persisted under `localStorage` key `"openseo-locale"`. If `localStorage` throws (private mode or storage restrictions), the selection is held in a module-level fallback variable for the current page session.
- **Initial resolution order:** stored `localStorage` value (if valid) → in-memory fallback → `navigator.languages` / `navigator.language` (any tag starting with `zh`, case-insensitive, resolves to `"zh-CN"`, otherwise `"en"`).
- **Synchronization:** `useLocale()` subscribes via `React.useSyncExternalStore` to both same-tab custom events (`"openseo-locale-change"`) and cross-tab `window` `"storage"` events, and keeps `document.documentElement.lang` synchronized (`"en"` or `"zh-CN"`).
- **Pre-paint head script:** `localeInitScript` is injected with `<ScriptOnce>` in `src/routes/__root.tsx` alongside `themePreferenceInitScript` so `<html lang="...">` is accurate immediately on page load.

### Catalog layout, runtime split, and type safety

To let shared UI modules (such as `DataTable`, `TablePagination`, `RankTrackingColumns`, `RankTrackingTableParts`, and `relative-time`) work identically in both the main app and the single-file IIFE MCP/embed widget bundle without leaking the full app catalog or a dynamic `import()` into widgets, the runtime is split into two layers (builder/architectural call):

- **`src/client/i18n/core.ts` (zero runtime catalog imports):** owns locale state (`useLocale`, `setLocale`, `localeInitScript`), a minimal in-memory catalog registry (`registerMessages`, `registerLocaleLoader`), formatting helpers, `<RichText>`, `useI18n()`, and `tSync()`. It imports `EnMessages` using TypeScript `import type` only, so importing `core.ts` pulls zero translation catalogs and zero dynamic `import()` calls into any consumer.
- **`src/client/i18n/app.ts` (main app bootstrap, imported only by `src/routes/__root.tsx`):** registers the full `enMessages` catalog synchronously and registers the client-only lazy `zh-CN` loader.

Catalogs live under `src/client/i18n/messages/`:

- `messages/en/` splits strings by domain (`common.ts`, `nav.ts`, `auth.ts`, `settings.ts`, `dashboard.ts`, `keywords.ts`, `savedKeywords.ts`, `domain.ts`, `backlinks.ts`, `rankTracking.ts`, `localSeo.ts`, `audit.ts`, `auditIssues.ts`, `aiVisibility.ts`, `aiVisibilitySetup.ts`, `aiSearch.ts`, `searchPerformance.ts`, `reports.ts`, `sam.ts`, `billing.ts`, `projects.ts`, `onboarding.ts`, `integrations.ts`, `help.ts`, `errors.ts`, `widgets.ts`, plus `index.ts` merging them into `enMessages`).
- `messages/zh-CN/` mirrors the same domain modules and merges them in `messages/zh-CN/index.ts` typed as `Record<TranslationKey, string>`, ensuring TypeScript rejects missing or extra keys at compile time.
- **Typed interpolation:** placeholders use `{name}` syntax (e.g. `"{count} keywords"`). `TranslationParams<K>` extracts placeholder names from the `en` string literal types so callers must pass every required placeholder with matching names. Keys without placeholders accept no params argument.
- **Inline rich text:** `<RichText id="..." values={...} components={{ link: ..., code: ... }} />` parses simple `<tag>content</tag>` segments in translated strings into React nodes without `dangerouslySetInnerHTML`, allowing natural word-order changes between English and Chinese when sentences contain `<Link>`, `<a>`, `<code>`, or `<strong>`.
- **Plurals:** because English distinguishes singular/plural while Chinese does not, simple count-sensitive strings either use explicit singular/plural keys (chosen via a tiny `pluralKey(count, oneKey, otherKey)` helper) or clean bilingual wording.

### Worker isolation and flicker-free client loading

- **Zero Worker footprint:** the dynamic import of `messages/zh-CN` is guarded behind `if (!import.meta.env.SSR || import.meta.env.MODE === "test")`. Because Vite replaces `import.meta.env.SSR` statically with `true` in all server builds (`ssr`, `open_seo_audit`, and `standalone`), Rolldown eliminates the `zh-CN` import completely from every Worker bundle.
- **Permanent build guard:** `vite-plugin-lean-worker-bundle.ts` adds an `allWorkerChunks: true` denylist pattern for `/src\/client\/i18n\/messages\/zh-CN\//` checked against all Worker build chunks (including dynamic chunks and standalone builds) so CI fails if Chinese catalogs ever leak into a Worker bundle.
- **Single cached client chunk:** on the client, `messages/zh-CN` builds as one immutable hashed async chunk. If the initial resolved locale is `"zh-CN"`, client bootstrap starts loading it immediately and `<LocaleGate>` inside `<ClientOnly>` waits for that single chunk (showing `<PageLoading />`) before mounting the app tree, eliminating an English-to-Chinese flash. Once cached in memory, all route transitions and subsequent language switches are synchronous.
- **Atomic interactive switching & fallback:** calling `setLocale("zh-CN")` loads the chunk before committing the store update so the interface switches atomically in one render. If chunk loading fails (for example, offline after a deploy), the app does not crash and `t()` always falls back to `enMessages[key]`.

### Formatting, document titles, error messages, and shared registries

- **Formatting (`src/client/i18n/format.ts`):** provides locale-aware `formatNumber` (including `Intl.NumberFormatOptions` for compact/currency formatting), `formatDate`, `formatDateTime`, `formatRelativeTime` (replacing hardcoded `"en-US"` and `"just now"` in `src/client/lib/relative-time.ts`), localized region/country names (`formatCountryName`), and localized language names (`formatLanguageName`) via `Intl.DisplayNames`.
- **Browser tab titles:** `pageHead(titleKey)` sets the route title using the active catalog, and a lightweight `<DocumentTitleSync />` mounted inside `<ClientOnly>` watches route matches and `useLocale()` to update `document.title` immediately when the user switches languages without re-running route loaders.
- **Client error messages (`src/client/lib/error-messages.ts`):**
  - OpenSEO `ErrorCode` messages resolve dynamically through `tSync(...)` at call time rather than caching static English strings at module evaluation time.
  - **Better Auth error localization (our call):** add a `getAuthErrorMessage(error, fallback)` helper backed by `messages/*/errors.ts` that maps Better Auth core, organization, and API-key `error.code` values (such as `INVALID_EMAIL_OR_PASSWORD`, `USER_ALREADY_EXISTS`, `INVALID_TOKEN`, `EMAIL_NOT_VERIFIED`, etc.) to localized copy, falling back to `error.message` and then the localized fallback. Route all `authClient.*` UI error handlers (sign-in, sign-up, password reset, email verification, invitations, team, and API keys) through this helper so Chinese users see localized auth errors consistently.
- **Client-originated AI prompts (our call):**
  - Interactive user prompts triggered from UI buttons or chips (`SamConversation` starter suggestions and MCP widget `conversation.ask()` actions) are localized in `zh-CN`, so Chinese users clicking Chinese UI actions receive replies in Chinese.
  - Copyable agent setup and update prompts (`src/client/features/ai-mcp/agentSetupPrompt.ts`), which intentionally import `.agents/skills/setup-openseo/SKILL.md?raw` and `agentUpdatePrompt.md?raw` as a single source of truth with the shipped skill, keep their copied prompt body in English verbatim while all surrounding UI headings, descriptions, and buttons are localized.
- **Site-audit issue registry (`src/shared/audit-issues.ts`):** stays unchanged in English for server, MCP, and BadSEO consumers. The client audit UI resolves localized `title`, `explanation`, and `howToFix` via a client helper keyed by `AuditIssueType` backed by `messages/*/auditIssues.ts` (falling back to `AUDIT_ISSUE_TYPES[type]`).
- **CSV exports:** human-facing table column headers exported from UI views use the active UI locale; raw SEO values (keywords, domains, URLs, status codes, raw numbers) remain untouched.

### Standalone MCP and embed widgets

`RankTrackerWidget` shares `DataTable`, `TablePagination`, `SortableHeader`, `RankTrackingColumns`, `RankTrackingTableParts`, and `relative-time` with the main app. To keep the IIFE widget bundle self-contained without duplicating rank-table rendering (our call):

- Extract `exportRankTracking` out of `RankTrackingTableParts.tsx` into a dedicated `RankTrackingExport.ts` module so the read-only widget no longer pulls `exportRows` / `exportToSheets` / `error-messages` into the widget bundle.
- Those shared table/rank-tracking components and `relative-time.ts` import only from `src/client/i18n/core.ts` (zero runtime dependency on `messages/en/index.ts` or `messages/zh-CN/index.ts`).
- `src/client/widgets/widgetI18n.ts` registers only the compact EN and ZH subset needed by widgets and the shared rank table (specifically `messages/*/widgets.ts` plus the shared table and rank-table keys) synchronously into `core.ts` at `src/client/widgets/main.tsx` startup. It reads `"openseo-locale"` from `localStorage` inside a `try/catch` (in case a sandboxed MCP iframe denies storage access) and falls back to `navigator.language` and then `"en"`. This guarantees IIFE compatibility, zero table duplication, and a minimal widget HTML payload inside `virtual:openseo-mcp-widget`.

### Language switcher UI

A reusable `LanguagePreferenceRadio` (based on `SegmentedToggle` with options `English` / `中文`), `LanguageCompactToggle`, and `LanguagePreferenceDropdownItems` live in `src/client/components/LanguagePreferenceControl.tsx`:

- **Settings → Appearance** (`src/routes/_app/settings/index.tsx`): placed alongside Theme and Distance unit.
- **Sidebar footer** (`src/client/components/Sidebar.tsx`): shown inside the Account `DropdownMenu` right below Theme when Better Auth accounts are active; when no account dropdown is present (`everyapp`, `local_noauth`, `cloudflare_access`), rendered as a compact footer switcher row beside Settings so switching remains one click away in every auth mode.
- **Auth shell** (`src/client/features/auth/AuthPage.tsx`): placed in the top-right corner of `AuthPageShell` so unauthenticated pages (`/sign-in`, `/sign-up`, `/forgot-password`, `/reset-password`, `/verify-email`) can switch language before login.

### Translation and terminology conventions (`zh-CN`)

- Use natural, concise SaaS product Chinese rather than word-for-word translation.
- Preserve product/vendor/proper names verbatim: `OpenSEO`, `SAM`, `DataForSEO`, `treg`, `Google Search Console`, `GA4`, `Google Maps`, `OpenRouter`, `Cloudflare`, `Every App`, `Shopify`, `IndexNow`, `Lighthouse`, `MCP`, `OAuth`, `API Key`, `ChatGPT`, `Claude`, `Codex`, `Cursor`.
- Preserve standard technical/SEO abbreviations and code tokens (`SEO`, `SERP`, `CTR`, `CPC`, `KD`, `URL`, `HTTP`, `HTML`, `CSV`, `DNS`, `SSL`, `Robots.txt`, `Sitemap`, `Canonical`, `LCP`, `CLS`, `INP`, `FCP`, `TTFB`, CLI commands, environment variable names).
- Standardize core navigation and domain terms consistently across all pages:
  - `Dashboard` → 概览
  - `Keyword Research` → 关键词调研
  - `Saved Keywords` → 已保存关键词
  - `Rank Tracking` → 排名追踪
  - `Local SEO` → 本地 SEO
  - `GSC Insights` → GSC 洞察
  - `Domain Overview` → 域名概览
  - `Backlinks` → 外链分析
  - `Site Audit` → 站点审计
  - `AI Visibility` → AI 可见度
  - `Prompt Tracking` → 提示词追踪
  - `Prompt Research` → 提示词调研
  - `Prompt Explorer` → 提示词探索
  - `Reports` → 报告
  - `Context` → 项目上下文
  - `Agent setup` → Agent 配置

## Left to the builder

- Exact per-domain key naming conventions within `src/client/i18n/messages/<locale>/` (using flat dotted `<domain>.<section>.<label>` keys).
- Exact wording of individual Chinese UI strings outside the standardized core terms above, while preserving accurate meaning, concise button/header lengths, and identical `{placeholder}` tokens.
- Internal helper decomposition and verification suite covering locale resolution, fallback behavior, interpolation, `<RichText>`, and `en` / `zh-CN` key and placeholder parity.
