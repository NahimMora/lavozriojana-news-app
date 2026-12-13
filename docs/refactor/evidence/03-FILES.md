# Cambios desde 89adbf5 hasta LOW QA

El cierre documental agrega este inventario, la revisión final y enlaces en el índice e informe LOW. Python actualiza también CURRENT_STATE.

~~~text
40461cd medium(M1): proteger confirmaciones, canales, caché y datos públicos
fc8a209 medium(M4): validar piloto y aislar medición semanal
909676f medium(M5): probar variantes, diversidad de tomas y lectura móvil
dba0b40 medium(M1.1): exigir confirmación de identidad y fecha del CMS
36670ce medium(M4.2): validar revisión e identidad en MySQL descartable
340eba0 medium(M4.3): cruzar borrador de estación y veinte artículos públicos
30a1e09 medium(M4.4): cerrar semanas y probar medición concurrente
22e952b medium(M1.2): probar sesiones acotadas y build SSR local
717adab medium(M1–M5): Cierre MEDIUM y traspaso a LOW
0ff1fb6 low(QA): Verificación conjunta y revisión visual

M	.env.example
M	app/admin-lite/page.tsx
A	app/api/admin-lite/route.ts
M	app/api/banner-click/[id]/route.ts
M	app/api/phone-leads/route.ts
M	app/api/posts/[id]/view/route.ts
A	app/api/private/editorial/route.ts
M	app/api/private/posts/[id]/route.ts
M	app/api/private/posts/route.ts
M	app/api/private/stats/posts/route.ts
M	app/api/private/stats/route.ts
M	app/api/public/posts/[slug]/route.ts
M	app/api/public/posts/route.ts
M	app/autores/[slug]/page.tsx
M	app/categoria/[slug]/page.tsx
M	app/equipo/page.tsx
M	app/globals.css
M	app/layout.tsx
M	app/noticias/[slug]/page.tsx
M	app/sitemap.ts
M	components/admin/AdminLiteClient.tsx
M	components/news/BannerAd.tsx
M	components/news/Sources.tsx
M	docs/refactor/evidence/00-INDEX.md
M	docs/refactor/evidence/01-WEB-AUDIT.md
A	docs/refactor/evidence/02-ADR.md
A	docs/refactor/evidence/02-HANDOFF.md
A	docs/refactor/evidence/02-WEB-REPORT.md
A	docs/refactor/evidence/02-WEB-RESULTS.json
A	docs/refactor/evidence/03-LOW-REPORT.md
A	docs/refactor/evidence/antes.png
M	docs/refactor/evidence/check.mjs
A	docs/refactor/evidence/despues.png
A	docs/refactor/evidence/mobile.mjs
A	docs/refactor/evidence/pilot.synthetic.json
A	docs/refactor/evidence/sample-medium.json
M	lib/analytics.ts
M	lib/auth.ts
A	lib/editorial-output.ts
A	lib/editorial-review.ts
M	lib/http.ts
M	lib/post-mutations.ts
A	lib/public-projection.ts
M	lib/schemas.ts
M	lib/slug.ts
A	lib/week.ts
M	next-env.d.ts
M	package-lock.json
M	package.json
A	prisma/qa/consent.sql
A	prisma/qa/editorial-import.sql
M	prisma/schema.prisma
A	tests/editorial-qa.mjs
M	tests/helpers/load-ts.mjs
~~~
