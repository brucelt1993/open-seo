import type { auditIssuesEn } from "../en/auditIssues";

export const auditIssuesZhCn = {
  "auditIssues.blocked-page.title": "爬虫被拦截",
  "auditIssues.blocked-page.explanation":
    "站点未返回页面内容，而是返回了人机验证或拒绝访问响应（例如 Cloudflare 验证或 403）。我们如实报告这一情况，而不是将其误判为页面损坏——但这表明该页面无法完成审计，搜索引擎等其他爬虫也可能遇到类似阻碍。",
  "auditIssues.blocked-page.howToFix":
    '如果你是该站点所有者，请在 WAF 或防爬设置中将 "OpenSEO-Audit" User-Agent 加入白名单（在 Cloudflare 中，可创建一条 WAF 自定义规则，当 User-Agent 包含 "OpenSEO-Audit" 时跳过机器人防护；部分免费套餐可能需要适当放宽防护策略），然后重新运行审计。若站点托管于 Shopify，请改用 Crawler access（在 Shopify 后台依次进入 Online Store → Preferences → Crawler access），并将生成的签名粘贴到 OpenSEO 的 Settings → Crawler access 中。允许并验证爬虫的方法：https://openseo.so/docs/crawler',
  "auditIssues.javascript-rendering-suspected.title":
    "页面内容可能需要 JavaScript 渲染",
  "auditIssues.javascript-rendering-suspected.explanation":
    "该页面的 HTML 中包含 JavaScript 应用容器，但几乎没有可读文本，也没有标题、链接或图片。页面内容可能依赖浏览器动态加载，或在渲染时仍在加载中。由于当前 HTML 可能不完整，已跳过内容检查。",
  "auditIssues.javascript-rendering-suspected.howToFix":
    "如果本次审计未启用 JavaScript 渲染，请开启 Render JavaScript 后重新运行审计以检查加载后的内容。为确保可靠抓取，建议通过服务端渲染或预渲染在初始 HTML 中输出核心内容与导航。该提示并不代表搜索引擎一定无法索引此页面。",
  "auditIssues.rate-limited-page.title": "请求速率受限 (429)",
  "auditIssues.rate-limited-page.explanation":
    "服务器返回了 429 Too Many Requests，导致该页面无法审计。爬虫已按照服务器返回的 Retry-After 等待并重试一次后跳过该页面。",
  "auditIssues.rate-limited-page.howToFix":
    '请提高针对爬虫的速率限制阈值，或在限流规则中将 "OpenSEO-Audit" User-Agent 加入白名单（在 Cloudflare 中，可为匹配该 User-Agent 的请求添加限流规则例外），然后重新运行审计。如果限制较严，减少抓取页面数也有助于完成扫描。对于 Shopify 站点，若本次审计未启用 JavaScript 渲染，请开启 Render JavaScript 后重试。允许并验证爬虫的方法：https://openseo.so/docs/crawler',
  "auditIssues.crawl-rate-limited.title": "抓取提前终止：触发速率限制",
  "auditIssues.crawl-rate-limited.explanation":
    "站点连续多次返回 429 Too Many Requests 拒绝请求，或让爬虫等待过久，因此我们已停止继续抓取。当前报告数据不完整；未请求的 URL 不会被记为损坏或受限。",
  "auditIssues.crawl-rate-limited.howToFix":
    "请等待站点速率限制重置后重新运行审计，或联系站点所有者放行 OpenSEO-Audit 爬虫（https://openseo.so/docs/crawler）。对于 Shopify 站点，若本次审计未启用 JavaScript 渲染，请开启 Render JavaScript 后重试。",
  "auditIssues.crawl-time-limit.title": "抓取提前终止：达到时间上限",
  "auditIssues.crawl-time-limit.explanation":
    "启用 JavaScript 渲染的审计会在 {hours} 小时后停止抓取，本次审计已达到该上限。当前报告数据不完整；尚未抓取的 URL 不会被记为损坏页面。",
  "auditIssues.crawl-time-limit.howToFix":
    "请调低页面数量上限后重新运行审计；如果站点内容和链接已直接包含在初始 HTML 中，也可以关闭 Render JavaScript 后再运行。系统仅按实际渲染的页面计费。",
  "auditIssues.crawl-credits-exhausted.title": "抓取提前终止：达到费用上限",
  "auditIssues.crawl-credits-exhausted.explanation":
    "该站点有大量页面需要使用高级渲染器，导致本次审计达到费用上限并停止。系统仅会按实际完成渲染的页面计费。",
  "auditIssues.crawl-credits-exhausted.howToFix":
    "如果站点无需依赖 JavaScript 即可展示内容，请关闭 Render JavaScript 后重新运行审计。",
  "auditIssues.crawl-page-limit.title": "抓取提前终止：达到页面上限",
  "auditIssues.crawl-page-limit.explanation":
    "审计在访问完所有已发现的 URL 前就达到了页面数量上限，因此本报告仅覆盖站点的一部分。部分抓取不会执行孤立页面检查。",
  "auditIssues.crawl-page-limit.howToFix":
    '请调高页面数量上限后重新运行审计。如果已达到最大上限，可在 robots.txt 中为 "OpenSEO-Audit" User-Agent 添加规则，屏蔽无需审计的路径（例如标签归档页或筛选列表页），将抓取额度集中到关键页面：https://openseo.so/docs/crawler',
  "auditIssues.server-error.title": "服务器错误 (5xx)",
  "auditIssues.server-error.explanation":
    "该页面返回了 5xx 服务器错误。若搜索引擎反复遇到服务器错误，会降低对站点的抓取频率，甚至将该页面移出索引。",
  "auditIssues.server-error.howToFix":
    "请检查该 URL 对应的服务器日志并修复底层错误。如果该页面已下线，请改用 404/410 状态码或将其重定向到相关有效页面，避免持续返回服务器错误。",
  "auditIssues.broken-internal-link.title": "内部死链",
  "auditIssues.broken-internal-link.explanation":
    "该页面链接到了一个返回错误状态码（4xx/5xx）的站内 URL。死链会浪费抓取预算、损耗权重传递并影响用户体验，是最常见且危害较大的技术 SEO 问题之一。",
  "auditIssues.broken-internal-link.howToFix":
    "将链接更新为正确的有效 URL，或直接移除该链接。如果目标页面已迁移，建议直接链接到新 URL，而不是依赖重定向跳转。",
  "auditIssues.missing-title.title": "缺少标题标签",
  "auditIssues.missing-title.explanation":
    "该页面没有 <title> 标签。页面标题是最核心的站内相关性信号，也是搜索结果中展示的主标题；缺少时搜索引擎会自行生成，效果通常不理想。",
  "auditIssues.missing-title.howToFix":
    "为页面添加一个唯一且具有描述性的 <title> 标签，长度控制在约 50–60 个字符，并包含页面核心主题。",
  "auditIssues.broken-page.title": "页面返回错误 (4xx)",
  "auditIssues.broken-page.explanation":
    "该已抓取的 URL 返回了客户端错误（例如 404）。如果站点地图或其它页面仍引用了该链接，爬虫会不断对其发起无效请求。",
  "auditIssues.broken-page.howToFix":
    "如果该页面理应存在，请恢复它。如果是有意下线，请将其从 sitemap.xml 和站内链接中移除，并考虑使用 301 重定向指向最相关的有效页面。",
  "auditIssues.duplicate-title.title": "标题重复",
  "auditIssues.duplicate-title.explanation":
    "多个页面使用了相同的 title 标签。搜索引擎依靠标题区分不同页面；标题重复会导致页面互相竞争排名，并拉低点击率。",
  "auditIssues.duplicate-title.howToFix":
    "为每个页面编写能够准确概括其专属内容的唯一标题。对于模板生成的页面，可在标题模板中加入区分属性（如名称、分类或地区）。",
  "auditIssues.duplicate-meta-description.title": "Meta 描述重复",
  "auditIssues.duplicate-meta-description.explanation":
    "多个页面共用了相同的 Meta 描述，导致搜索结果中呈现完全一致的摘要，用户难以区分不同页面。",
  "auditIssues.duplicate-meta-description.howToFix":
    "为每个页面撰写独特的 Meta 描述，或直接移除重复的描述——由搜索引擎从页面正文提取摘要，也比使用错误的重复描述更好。",
  "auditIssues.duplicate-content.title": "页面内容重复",
  "auditIssues.duplicate-content.explanation":
    "两个或多个 URL 返回了完全一致的可见正文。搜索引擎会任选其一进行索引并忽略其余版本，从而分散原本集中的排名信号。",
  "auditIssues.duplicate-content.howToFix":
    '整合重复页面：确定规范 URL，在其他重复页面中添加 rel="canonical" 指向规范页，并在可行时通过 301 重定向收敛（常见诱因包括末尾斜杠差异、URL 参数、http/https 或 www 变体）。',
  "auditIssues.missing-meta-description.title": "缺少 Meta 描述",
  "auditIssues.missing-meta-description.explanation":
    "该页面没有设置 Meta 描述。搜索引擎会从正文中自动拼凑摘要，往往缺乏吸引力，从而影响点击率。",
  "auditIssues.missing-meta-description.howToFix":
    "添加一段约 70–160 个字符的 Meta 描述，简明概括页面内容并提供点击理由。",
  "auditIssues.missing-h1.title": "缺少 H1 标题",
  "auditIssues.missing-h1.explanation":
    "该页面缺少 H1 标题。H1 用于向用户和搜索引擎明确传达页面主题；缺少 H1 往往会削弱页面主题的清晰度。",
  "auditIssues.missing-h1.howToFix":
    "添加一个且仅一个 H1 标题来说明页面核心主题，并与 title 标签保持一致。",
  "auditIssues.multiple-h1.title": "存在多个 H1 标题",
  "auditIssues.multiple-h1.explanation":
    "该页面包含多个 H1 标题，这会稀释页面核心主题信号，通常源于模板标记错误（例如同时将 Logo 和主标题都标记为 H1）。",
  "auditIssues.multiple-h1.howToFix":
    "仅保留一个 H1 用于页面主标题，将其余标题降级为 H2/H3（Logo 等非标题元素则应使用普通标签）。",
  "auditIssues.redirect-chain.title": "重定向链",
  "auditIssues.redirect-chain.explanation":
    "访问最终页面需要经过两次或更多次连续重定向。每一跳都会增加延迟、损耗链接权重并消耗抓取预算；过长的重定向链甚至可能不会被搜索引擎完整追踪。",
  "auditIssues.redirect-chain.howToFix":
    "将起始 URL（以及所有站内链接）直接指向最终目标页面，确保最多只经过一次重定向。",
  "auditIssues.redirect-loop.title": "重定向循环",
  "auditIssues.redirect-loop.explanation":
    "该重定向最终又指回了自身，导致 URL 永远无法正常解析。浏览器和爬虫会在报错后放弃访问。",
  "auditIssues.redirect-loop.howToFix":
    "排查该 URL 的重定向规则并打破循环，使重定向链最终能够正常抵达返回 200 状态码的真实页面。",
  "auditIssues.canonical-conflict.title": "Canonical 信号冲突",
  "auditIssues.canonical-conflict.explanation":
    '页面在 HTML 的 <link rel="canonical"> 与 HTTP Link 响应头中声明了不同的规范 URL。当信号发生冲突时，搜索引擎会同时忽略两者并自行判断规范页。',
  "auditIssues.canonical-conflict.howToFix":
    '确定唯一的规范 URL 并仅在一处声明（最常见为置于 HTML head 中的 rel="canonical"）；删除另一处冲突声明或使两者保持完全一致。',
  "auditIssues.thin-content.title": "内容单薄",
  "auditIssues.thin-content.explanation":
    "该页面的可见文本内容过少。内容单薄的页面通常难以获得排名，并可能拉低全站质量评估；如果站点采用客户端渲染，也可能意味着内容对普通 HTML 爬虫不可见。",
  "auditIssues.thin-content.howToFix":
    "使用有实际价值的文本充实页面内容、为其添加 noindex，或将其整合到内容更完善的页面中。如果内容其实存在但由 JavaScript 动态渲染，请确保启用服务端渲染或预渲染。",
  "auditIssues.images-missing-alt.title": "图片缺少 Alt 文本",
  "auditIssues.images-missing-alt.explanation":
    "页面中有一张或多张图片缺少 alt 属性。Alt 文本不仅是无障碍访问的基本要求，也是搜索引擎理解图片内容的主要途径。",
  "auditIssues.images-missing-alt.howToFix":
    '为传达实质信息的图片添加描述性 alt 文本；仅对纯装饰性图片使用空的 alt 属性（alt=""）。',
  "auditIssues.orphan-page.title": "孤立页面",
  "auditIssues.orphan-page.explanation":
    "已抓取的页面中没有任何链接指向该 URL——它仅能通过 sitemap.xml 被发现。缺少内链的页面很难获得抓取关注和站内权重传递，用户也无法通过浏览站内导航找到它。",
  "auditIssues.orphan-page.howToFix":
    "从相关页面（导航栏、相关内容或专题聚合页）添加指向该页面的内链；如果该页面不需要被索引，请将其从 sitemap.xml 中移除。",
  "auditIssues.no-outgoing-links.title": "页面无出站链接",
  "auditIssues.no-outgoing-links.explanation":
    "该页面未包含任何链接，形成了一个浏览死胡同。流入该页面的链接权重在此中断，爬虫无处可去，用户也只能点击浏览器返回按钮。",
  "auditIssues.no-outgoing-links.howToFix":
    "添加指向相关页面、上级分类页或首页的链接。如果页面导航是由 JavaScript 渲染的，请确保在服务端渲染的初始 HTML 中也包含这些链接。",
  "auditIssues.title-too-long.title": "标题过长",
  "auditIssues.title-too-long.explanation":
    "页面标题超过约 60 个字符，在搜索结果中可能会被截断，导致末尾词句显示不完整。",
  "auditIssues.title-too-long.howToFix":
    "将标题精简至约 50–60 个字符，并将最重要的核心词汇放在前面。",
  "auditIssues.title-too-short.title": "标题过短",
  "auditIssues.title-too-short.explanation":
    "页面标题不足约 10 个字符，通常过于笼统，难以准确描述页面内容或吸引点击。",
  "auditIssues.title-too-short.howToFix":
    "将标题扩写为更具描述性的短语（约 30–60 个字符），清晰说明页面提供的核心信息。",
  "auditIssues.meta-description-too-long.title": "Meta 描述过长",
  "auditIssues.meta-description-too-long.explanation":
    "Meta 描述超过约 160 个字符，搜索引擎会在结果摘要中将其截断。",
  "auditIssues.meta-description-too-long.howToFix":
    "将描述精简至约 70–160 个字符，同时保留核心信息与行动号召。",
  "auditIssues.meta-description-too-short.title": "Meta 描述过短",
  "auditIssues.meta-description-too-short.explanation":
    "Meta 描述不足约 70 个字符。过短的描述浪费了搜索结果提供的展示空间，搜索引擎往往会忽略它而自行从页面正文抓取文本。",
  "auditIssues.meta-description-too-short.howToFix":
    "将描述扩充至约 70–160 个字符，完整概括页面内容并吸引用户点击。",
  "auditIssues.heading-order-skip.title": "标题层级跳跃",
  "auditIssues.heading-order-skip.explanation":
    "标题层级存在跨级跳跃（例如在 H2 之后直接使用 H4）。这会削弱文档结构，影响无障碍辅助工具和内容解析。",
  "auditIssues.heading-order-skip.howToFix":
    "调整标题标签，使其按层级逐级递减（H1 → H2 → H3），不要跳级使用。",
  "auditIssues.slow-response.title": "服务器响应过慢",
  "auditIssues.slow-response.explanation":
    "HTML 响应耗时超过 1.5 秒。过慢的首字节时间（TTFB）会拖累所有后续性能指标，并降低大型站点的抓取速率。",
  "auditIssues.slow-response.howToFix":
    "排查该路由的服务端处理时间、数据库查询及缓存配置；提供缓存后的 HTML 或静态生成页面通常可以有效解决该问题。",
  "auditIssues.noindex-page.title": "页面设置了 noindex",
  "auditIssues.noindex-page.explanation":
    "该页面通过 robots meta 标签或 X-Robots-Tag 响应头指示搜索引擎不要索引自己。这通常是有意配置——本项仅为提示，并非错误。",
  "auditIssues.noindex-page.howToFix":
    "如果该页面需要参与搜索排名，请移除 noindex 指令。如果属于有意设置（如后台页、感谢页或筛选页），则无需处理。",
  "auditIssues.canonicalized-page.title": "Canonical 指向其他 URL",
  "auditIssues.canonicalized-page.explanation":
    "该页面将另一个 URL 声明为规范页，告知搜索引擎优先索引目标 URL。如果是刻意为之（如参数页、内容聚合页）则属正常；若原本希望当前页面获得排名，则需修正。",
  "auditIssues.canonicalized-page.howToFix":
    '如果当前页面需要独立参与排名，请将其 rel="canonical" 指向自身；否则无需处理。',
  "auditIssues.deep-page.title": "页面站点层级过深",
  "auditIssues.deep-page.explanation":
    "从首页到达该页面需要点击 5 次及以上。层级过深的页面抓取频率较低，获得的站内链接权重也更少。",
  "auditIssues.deep-page.howToFix":
    "从高层级页面（专题聚合页、分类页、站内导航）添加指向该页面的链接，以缩短访问路径。",
} satisfies Record<keyof typeof auditIssuesEn, string>;
