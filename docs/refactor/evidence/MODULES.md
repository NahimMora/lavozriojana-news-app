# Inventario estático HIGH

Corte anterior a cambios funcionales. Lectura estática de fuentes versionadas. Símbolos públicos iniciales o encabezado, dependencias por raíz y puntos de E/S detectados por nombre. Los imports dinámicos y los alias requieren seguimiento manual. Sin consumidores detectados no implica código muerto. Tests excluidos de este índice.

|Archivo|Función o símbolos|Dependencias directas|Señales de E/S|
|---|---|---|---|
|app/admin-lite/page.tsx|dynamic, metadata, AdminLitePage|@/components/admin/AdminLiteClient, next||
|app/api/banner-click/[id]/route.ts|runtime, GET|@/lib/http, @/lib/prisma, @/lib/site, next/server|prisma|
|app/api/comments/route.ts|runtime, POST, OPTIONS|@/lib/http, @/lib/prisma, @/lib/request, @/lib/sanitize, @/lib/schemas, next/server|jsonOk, post, prisma|
|app/api/contact/route.ts|runtime, POST, OPTIONS|@/lib/http, @/lib/prisma, @/lib/request, @/lib/sanitize, @/lib/schemas, next/server|jsonOk, prisma|
|app/api/phone-leads/route.ts|runtime, POST, OPTIONS|@/lib/http, @/lib/prisma, @/lib/sanitize, @/lib/schemas, next/server|jsonOk, prisma|
|app/api/posts/[id]/view/route.ts|runtime, dynamic, POST|@/lib/analytics, @/lib/http, next/server||
|app/api/posts/next/route.ts|runtime, dynamic, GET|@/lib/posts, @/lib/prisma, @/lib/sanitize, @prisma/client, next/server|post, prisma|
|app/api/private/authors/[id]/route.ts|runtime, PATCH|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas, @/lib/slug, @prisma/client|jsonOk, prisma|
|app/api/private/authors/route.ts|runtime, GET, POST|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas, @/lib/slug, @prisma/client|jsonOk, prisma|
|app/api/private/banners/[id]/route.ts|runtime, PATCH, DELETE|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas|jsonOk, prisma|
|app/api/private/banners/route.ts|runtime, GET, POST|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas, @prisma/client|jsonOk, prisma|
|app/api/private/categories/[id]/route.ts|runtime, PATCH|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas, @/lib/slug|jsonOk, prisma|
|app/api/private/categories/route.ts|runtime, GET, POST|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas, @/lib/slug|jsonOk, prisma|
|app/api/private/comments/[id]/route.ts|runtime, PATCH, DELETE|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/sanitize, @/lib/schemas|jsonOk, prisma|
|app/api/private/comments/route.ts|runtime, GET|@/lib/auth, @/lib/http, @/lib/prisma, @prisma/client|jsonOk, post, prisma|
|app/api/private/contact-messages/[id]/route.ts|runtime, PATCH|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas|jsonOk, prisma|
|app/api/private/contact-messages/route.ts|runtime, GET|@/lib/auth, @/lib/http, @/lib/prisma, @prisma/client|jsonOk, prisma|
|app/api/private/phone-leads/[id]/route.ts|runtime, PATCH|@/lib/auth, @/lib/http, @/lib/prisma, @/lib/schemas|jsonOk, prisma|
|app/api/private/phone-leads/route.ts|runtime, GET|@/lib/auth, @/lib/http, @/lib/prisma, @prisma/client|jsonOk, prisma|
|app/api/private/posts/[id]/route.ts|runtime, GET, PATCH, DELETE|@/lib/auth, @/lib/http, @/lib/post-mutations, @/lib/posts, @/lib/prisma, @/lib/schemas, @prisma/client|jsonOk, post, prisma|
|app/api/private/posts/route.ts|runtime, GET, POST|@/lib/auth, @/lib/http, @/lib/post-mutations, @/lib/posts, @/lib/prisma, @/lib/schemas, @prisma/client|jsonOk, post, prisma|
|app/api/private/stats/posts/route.ts|runtime, GET|@/lib/auth, @/lib/http, @/lib/posts, @/lib/prisma, @prisma/client|jsonOk, post, prisma|
|app/api/private/stats/route.ts|runtime, GET|@/lib/auth, @/lib/http, @/lib/prisma, @prisma/client|jsonOk, post, prisma|
|app/api/public/categories/route.ts|dynamic, runtime, GET|@/lib/http, @/lib/posts, @/lib/prisma|jsonOk, prisma|
|app/api/public/posts/[slug]/route.ts|runtime, GET|@/lib/http, @/lib/posts|jsonOk, post|
|app/api/public/posts/route.ts|runtime, GET|@/lib/http, @/lib/posts, @/lib/prisma, @prisma/client|jsonOk, post, prisma|
|app/atom.xml/route.ts|runtime, dynamic, revalidate, GET|@/lib/prisma, @/lib/site, @/lib/xml, @prisma/client|post, prisma|
|app/autores/[slug]/page.tsx|runtime, revalidate, generateMetadata, AuthorPage|@/components/news/Breadcrumbs, @/components/news/Pagination, @/components/news/PostCard, @/lib/author, @/lib/posts, @/lib/seo, @/lib/site, next, next/image, next/navigation|post|
|app/buscar/page.tsx|dynamic, runtime, generateMetadata, SearchPage|@/components/news/Pagination, @/components/news/PostCard, @/lib/posts, @/lib/seo, @/lib/site, next|post|
|app/categoria/[slug]/page.tsx|runtime, revalidate, generateMetadata, CategoryPage|@/components/feed/SectionTrends, @/components/news/BannerAd, @/components/news/Breadcrumbs, @/components/news/MostRead, @/components/news/Pagination, @/components/news/PostCard, @/components/services/ServiceCards, @/lib/feed, @/lib/posts, @/lib/prisma, @/lib/seo, @/lib/site, next, next/navigation|post, prisma|
|app/contacto/page.tsx|revalidate, generateMetadata, ContactPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/equipo/page.tsx|runtime, revalidate, generateMetadata, TeamCard, TeamPage|@/components/news/Breadcrumbs, @/lib/author, @/lib/posts, @/lib/seo, @/lib/site, @prisma/client, next, next/image, next/link|prisma|
|app/favicon.ico/route.ts|GET|next/server||
|app/feed.xml/route.ts|runtime, dynamic, revalidate, GET|@/lib/prisma, @/lib/site, @/lib/xml, @prisma/client|post, prisma|
|app/layout.tsx|metadata, viewport, RootLayout, gtag|@/components/layout/BackToTopButton, @/components/layout/CookieConsent, @/components/layout/Footer, @/components/layout/Header, @/lib/adsense, @/lib/gtag, @/lib/seo, @/lib/site, next, next/font/local, next/script||
|app/llms.txt/route.ts|runtime, dynamic, revalidate, GET|@/lib/prisma, @/lib/site, @prisma/client|post, prisma|
|app/manifest.webmanifest/route.ts|GET|@/lib/site||
|app/not-found.tsx|metadata, NotFound|@/lib/posts, @/lib/site, @/lib/slug, next, next/link||
|app/noticias/[slug]/page.tsx|runtime, revalidate, generateMetadata, NewsPage|@/components/feed/VideoFeature, @/components/feed/VideosRail, @/components/forms/CommentForm, @/components/news/AdSenseUnit, @/components/news/ArchiveContextNote, @/components/news/ArticleBody, @/components/news/ArticleVideo, @/components/news/AuthorBox, @/components/news/BannerAd, @/components/news/Breadcrumbs, @/components/news/InfiniteArticleFeed, @/components/news/PostCard, @/components/news/PostViewTracker, @/components/news/ShareLinks, @/components/news/Sources, @/components/news/StoryTimeline, @/components/news/UpdateNotice, @/components/services/ServiceCards, @/lib/article-html, @/lib/author, @/lib/feed, @/lib/feed-select, @/lib/format, @/lib/headline, @/lib/posts, @/lib/prisma, @/lib/seo, @/lib/site, next, next/image, next/navigation|post, prisma|
|app/og/article/route.tsx|runtime, GET|@/lib/site, next/og||
|app/page.tsx|runtime, revalidate, metadata, CategorySection, LoUltimoSlice, EnFocoSlice, HomePage|@/components/feed/HomeRankings, @/components/feed/ServicesSummary, @/components/feed/SiteNotices, @/components/feed/VideosBand, @/components/news/AdSenseUnit, @/components/news/AhoraMore, @/components/news/BannerAd, @/components/news/BreakingNewsBar, @/components/news/PostCard, @/components/services/ServiceCards, @/lib/banners, @/lib/feed, @/lib/headline, @/lib/posts, @/lib/seo, @/lib/site, next, next/image, next/link|post|
|app/politica-de-correcciones/page.tsx|revalidate, generateMetadata, CorrectionsPolicyPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/politica-de-privacidad/page.tsx|revalidate, generateMetadata, PrivacyPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/politica-de-uso-de-ia/page.tsx|revalidate, generateMetadata, AIUsePolicyPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/politica-editorial/page.tsx|revalidate, generateMetadata, EditorialPolicyPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/publicidad/page.tsx|revalidate, generateMetadata, AdvertisingPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/quienes-somos/page.tsx|revalidate, generateMetadata, AboutPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/robots.ts|robots|@/lib/site, next||
|app/rss.xml/route.ts|GET|next/server||
|app/servicios/page.tsx|runtime, revalidate, metadata, ServicesPage|@/components/news/Breadcrumbs, @/components/services/AlertsList, @/components/services/CutsWidget, @/components/services/DollarWidget, @/components/services/HolidaysWidget, @/components/services/PaymentsWidget, @/components/services/QuakesWidget, @/components/services/WeatherWidget, @/lib/feed, @/lib/feed-select, @/lib/seo, next, next/link||
|app/sitemap-news.xml/route.ts|runtime, dynamic, revalidate, GET|@/lib/prisma, @/lib/site, @/lib/xml, @prisma/client|post, prisma|
|app/sitemap.ts|dynamic, runtime, sitemap|@/lib/prisma, @/lib/site, @prisma/client, next|post, prisma|
|app/terminos-y-condiciones/page.tsx|revalidate, generateMetadata, TermsPage|@/components/news/InstitutionalPage, @/lib/seo, next||
|app/videos/page.tsx|runtime, revalidate, metadata, VideosPage|@/components/feed/VideoFeature, @/components/feed/VideosRail, @/components/news/Breadcrumbs, @/lib/feed, @/lib/seo, next||
|components/admin/AdminLiteClient.tsx|AdminLiteClient, privateFetch, loadData, moderateComment|react|fetch, post|
|components/feed/HomeRankings.tsx|HomeRankings, HomeRankingsData|./RankingTabs, ./TrendingTabs, @/components/news/MostRead, @/lib/feed, @/lib/posts, react||
|components/feed/InstagramPlayer.tsx|INSTAGRAM_PRIVACY_NOTE, InstagramPlayer|@/lib/instagram-player, react|post|
|components/feed/RankingTabs.tsx|RankingTabs|react||
|components/feed/SectionTrends.tsx|SectionTrends|@/lib/feed, next/link||
|components/feed/ServicesSummary.tsx|ServicesSummary, ServicesSummaryData|@/components/services/ServiceIcon, @/lib/feed, @/lib/feed-select, next/link, react||
|components/feed/SiteNotices.tsx|SiteNotices, SiteNoticesData|./SiteNoticesClient, @/lib/feed, @/lib/feed-select, react||
|components/feed/SiteNoticesClient.tsx|SiteNoticesClient, AlertBand|next/link, react||
|components/feed/TrendingTabs.tsx|TrendingList, TrendingTabs|@/lib/feed, next/link, react||
|components/feed/VideoCard.tsx|VideoThumb, VideoCard|./InstagramPlayer, @/components/layout/OverlayDialog, @/lib/feed, next/link, react||
|components/feed/VideoFeature.tsx|VideoFeature|./InstagramPlayer, ./VideoCard, @/lib/feed, next/link, react||
|components/feed/VideosBand.tsx|VideosBand, VideosBandData|./VideosRail, @/lib/feed, @/lib/posts, next/link, react||
|components/feed/VideosRail.tsx|VideosRail|./VideoCard, @/lib/feed||
|components/forms/CommentForm.tsx|CommentForm, onSubmit|react|fetch|
|components/forms/ContactForm.tsx|ContactForm, onSubmit|react|fetch|
|components/forms/PhoneLeadForm.tsx|PhoneLeadForm|||
|components/layout/BackToTopButton.tsx|BackToTopButton|react||
|components/layout/CategoryNavLink.tsx|CategoryNavLink|next/link, next/navigation, react||
|components/layout/CookieConsent.tsx|CookieConsent, openPreferences, save|@/lib/consent, react||
|components/layout/CookiePreferencesButton.tsx|CookiePreferencesButton|@/lib/consent||
|components/layout/Footer.tsx|Footer|./CookiePreferencesButton, @/lib/posts, @/lib/site, @/lib/slug, next/image, next/link||
|components/layout/Header.tsx|HeaderWeather, Header|./CategoryNavLink, ./MobileMenu, ./ScrollShrinkEffect, ./SearchOverlay, @/lib/feed, @/lib/feed-select, @/lib/format, @/lib/posts, @/lib/site, @/lib/slug, next/image, next/link, react||
|components/layout/MobileMenu.tsx|MobileMenu|./CategoryNavLink, ./OverlayDialog, react||
|components/layout/OverlayDialog.tsx|OverlayDialog|react||
|components/layout/ScrollShrinkEffect.tsx|ScrollShrinkEffect|react||
|components/layout/SearchOverlay.tsx|SearchOverlay, handleSubmit|./OverlayDialog, next/navigation, react||
|components/news/AdSenseUnit.tsx|AdSenseUnit|@/lib/adsense, react||
|components/news/AhoraMore.tsx|AhoraMore|react||
|components/news/ArchiveContextNote.tsx|isArchiveContextEntry, safeHref, parseArchiveContext, ArchiveContextNote|@/lib/feed-url|post|
|components/news/ArticleBody.tsx|ArticleBody, ArticleLead|@/lib/sanitize||
|components/news/ArticleVideo.tsx|ArticleVideo|react||
|components/news/AuthorBox.tsx|AuthorBox|@/lib/author, @prisma/client, next/image, next/link|prisma|
|components/news/BannerAd.tsx|BannerAd, BannerSquare|@/lib/banners, @prisma/client, next/image|prisma|
|components/news/Breadcrumbs.tsx|Breadcrumbs|next/link||
|components/news/BreakingNewsBar.tsx|BreakingNewsBar|./BreakingTicker, @/lib/feed, @/lib/format, @/lib/headline, @/lib/posts|post|
|components/news/BreakingTicker.tsx|BreakingTicker|next/link, react||
|components/news/InfiniteArticleFeed.tsx|formatDate, ArticleSkeleton, InlineRelated, InlineArticle, InfiniteArticleFeed|@/lib/article-html, @/lib/headline, next/image, next/link, react|fetch, post|
|components/news/InstitutionalPage.tsx|InstitutionalPage|@/components/forms/ContactForm, @/components/news/ArticleBody, @/components/news/Breadcrumbs, @/lib/site, @/lib/static-pages||
|components/news/MostRead.tsx|MostRead|@/lib/headline, @/lib/posts, next/link|post|
|components/news/Pagination.tsx|Pagination, ChevronLeft, ChevronRight|next/link||
|components/news/PostCard.tsx|VideoBadge, VideoChip, PostCard|./PostCardMedia, @/lib/author, @/lib/format, @/lib/headline, @/lib/posts, next/link|post|
|components/news/PostCardMedia.tsx|CategoryFallback, CardImage|@/lib/posts, next/image, react|post|
|components/news/PostViewTracker.tsx|PostViewTracker|react|fetch|
|components/news/ShareLinks.tsx|ShareLinks, handleCopy|@/lib/site, react||
|components/news/Sources.tsx|Sources|@prisma/client|prisma|
|components/news/StoryTimeline.tsx|StoryTimeline|@/lib/feed-select, @/lib/format, @/lib/headline||
|components/news/UpdateNotice.tsx|UpdateNotice|next/link||
|components/services/AlertsList.tsx|AlertsList|./ServiceIcon, @/lib/feed-select||
|components/services/CutsWidget.tsx|CutsWidget|./ServiceIcon, ./ServiceMeta, @/lib/feed-select||
|components/services/DollarWidget.tsx|Price, DollarWidget|./ServiceIcon, ./ServiceMeta, @/lib/feed-select||
|components/services/HolidaysWidget.tsx|HolidaysWidget|./ServiceIcon, ./ServiceMeta, @/lib/feed-select||
|components/services/PaymentsWidget.tsx|PaymentItem, PaymentsWidget|./ServiceIcon, ./ServiceMeta, @/lib/feed-select, @/lib/feed-types||
|components/services/QuakesWidget.tsx|QuakesWidget|./ServiceIcon, ./ServiceMeta, @/lib/feed-select||
|components/services/ServiceCards.tsx|ServiceCards, ServiceCardsData, hasData, renderCard, Card, WeatherCard, DollarCard, HolidayCard|./ServiceIcon, @/lib/feed, @/lib/feed-select, next/link, react||
|components/services/ServiceIcon.tsx|ServiceIcon, skyIcon|||
|components/services/ServiceMeta.tsx|ServiceMeta|@/lib/feed-select||
|components/services/WeatherWidget.tsx|range, WeatherWidget, WeatherFallback|./ServiceIcon, ./ServiceMeta, @/lib/feed-select||
|lib/adsense.ts|ADSENSE_CLIENT_ID|||
|lib/analytics.ts|recordPostView|@/lib/prisma, @/lib/request|prisma|
|lib/article-html.ts|textFromHtmlFragment, splitFirstArticleParagraph, splitArticleHtmlAfterParagraphs|||
|lib/auth.ts|isValidApiKey, requireApiKey|@/lib/http, node:crypto||
|lib/author.ts|parseSocialLinks, authorInitials, authorProfileUrl|||
|lib/banners.ts|getActiveBanners, getActiveBanner|@/lib/prisma, @prisma/client|prisma|
|lib/consent.ts|CONSENT_STORAGE_KEY, CONSENT_REOPEN_EVENT, readStoredConsent, writeStoredConsent, applyConsentToGtag|||
|lib/csp.ts|so, INSTAGRAM_CDN_SRC, INSTAGRAM_FRAME_SRC, buildContentSecurityPolicy|||
|lib/feed-core.ts|DEFAULT_FEED_BASE_URL, normalizeFeedBaseUrl, createFeedClient, fetchJson, fallback, fail, fetchAndValidate, load|./feed-types, zod|fetch, requests|
|lib/feed-select.ts|LA_RIOJA_TZ, MINUTE, HOUR, DAY, laRiojaDateKey, daysBetween, formatClock, formatArs|./feed-types|post|
|lib/feed-types.ts|FEED_VERSION, isoDateTime, isoDate, lenientArray, optionalPart, weatherAlertSchema, ultimoMomentoSchema, actualizacionesSchema|./feed-url, zod||
|lib/feed-url.ts|parseHttpUrl, safeExternalUrl, toNewsLink, newsSlugFromPath, toInstagramLink, toInstagramThumbnail, toInstagramVideo, instagramEmbedUrl||post|
|lib/feed.ts|per, getUltimoMomentoFeed, getServiciosFeed, getMasVistoFeed, getActualizacionesFeed, getHistoriasFeed, getVideosFeed, getActiveAlerts|./feed-core, ./feed-select, ./feed-types, ./feed-url, ./format, ./headline, ./posts, ./prisma, ./weather, @prisma/client, react|post, prisma|
|lib/format.ts|formatDate, formatDateShort, formatTodayLabel, formatDateTime, formatDateTime24, formatTime, formatWireTime, estimateReadingMinutes|||
|lib/gtag.ts|GA_MEASUREMENT_ID|||
|lib/headline.ts|collectEvidence, formatHeadline|||
|lib/http.ts|jsonOk, jsonError, getPagination, parseNumericId|next/server|jsonOk|
|lib/instagram-player.ts|IFRAME_TIMEOUT_MS, IFRAME_DEFAULT_HEIGHT, initialStage, nextStage, readEmbedMessage|||
|lib/post-mutations.ts|resolveCategory, resolveAuthor, replacePostSources, replacePostTags, imageFields, videoFields, createPost, updatePost|@/lib/posts, @/lib/prisma, @/lib/sanitize, @/lib/schemas, @/lib/slug, @prisma/client, zod|post, prisma|
|lib/posts.ts|publicPostInclude, sortCategories, publicPostWhere, getCategoriesSafe, getHomeData, getPostBySlug, getRelatedPosts, getStoryTimeline|@/lib/feed-types, @/lib/prisma, @/lib/site, @prisma/client|post, prisma|
|lib/prisma.ts|isDatabaseConfigured, prisma|@prisma/client|prisma|
|lib/r2.ts|getR2Endpoint, getR2Client, uploadBufferToR2|@aws-sdk/client-s3||
|lib/request.ts|getRequestIp, hashValue, isLikelyBot|node:crypto||
|lib/sanitize.ts|sanitizeArticleHtml, plainTextFromHtml, sanitizePlainText, sanitizeCommentBody|sanitize-html||
|lib/schemas.ts|postStatusSchema, commentStatusSchema, leadStatusSchema, mainImageSchema, videoSchema, postSourceSchema, postCreateSchema, postPatchSchema|@prisma/client, zod|prisma|
|lib/seo.ts|postDocumentTitle, postSocialImage, postModifiedDate, FEED_ALTERNATES, pageMetadata, notFoundMetadata, parsePageParam, institutionalMetadata|@/lib/posts, @/lib/site, @/lib/static-pages, next|post|
|lib/site.ts|SITE_NAME, SITE_SLOGAN, SITE_URL, MEDIA_URL, FACEBOOK_URL, INSTAGRAM_URL, WHATSAPP_NUMBER_DISPLAY, WHATSAPP_NEWS_URL|||
|lib/slug.ts|slugify, ensureUniquePostSlug, ensureUniqueCategorySlug, ensureUniqueAuthorSlug|@/lib/prisma|post, prisma|
|lib/static-pages.ts|getStaticPage|@/lib/prisma|prisma|
|lib/weather.ts|getLaRiojaWeather||fetch|
|lib/xml.ts|escapeXml, formatRssDate|||
|middleware.ts|middleware, config|@/lib/csp, @/lib/site, next/server||
|next-env.d.ts||||
|next.config.mjs||||
|postcss.config.mjs||||
|prisma/merge-authors-into-fernando.js|main||post, prisma|
|prisma/seed.js|slugify, stripHtml, articleHtml, main||post, prisma|
|prisma/upsert-institutional-pages.js|main||prisma|
|prisma/upsert-team.js|main||prisma|
|scripts/content-quality-audit.js|wordCount, normalizeTitle, levenshtein, main||post, prisma|
|scripts/density-behavior-qa.mjs|open|node:fs/promises, node:module|post, writeFile|
|scripts/density-visual-qa.mjs|measure|node:fs/promises, node:module, node:path|post, writeFile|
|scripts/editorial-preview.mjs|getLaRiojaWeather|./feed-preview-fixtures.mjs, node:child_process, node:fs/promises, node:os, node:path, node:url|prisma, readFile, writeFile|
|scripts/editorial-visual-qa.js|||post, requests|
|scripts/feed-behavior-qa.mjs|open|node:fs/promises, node:module|fetch, post, readFile, requests, writeFile|
|scripts/feed-preview-fixtures.mjs|laRiojaIso, shiftDates, writePreviewFeeds|node:fs/promises, node:path, node:url|readFile, writeFile|
|scripts/feed-visual-qa.mjs|PAGES|node:fs/promises, node:module, node:path|post, readFile, writeFile|
|scripts/fixtures/editorial-prisma.ts|matches, model, prisma, isDatabaseConfigured|@prisma/client|post, prisma|
|tailwind.config.ts||tailwindcss||
|types/react-cache.d.ts|cache|||
