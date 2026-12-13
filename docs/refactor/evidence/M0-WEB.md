# M0 WEB · base de implementación y 12 revalidaciones

12/12/2026. [Coordinación con autopublicador](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/base/refactor-editorial-2026-12-m0/docs/refactor/evidence/M0.md). Nueva rama aislada base/refactor-editorial-2026-12-m0. Partida c89d0f3adbe4683d1b738d2470ce57f9f400acd4, descendiente directo por tres commits documentales de 73487c5a399dc271e39435732a8eadf7aa356a7e. Git no muestra ramas remotas adicionales sin integrar en c89d0f3 al corte. Los 11 archivos agregados son de docs/refactor. El resto coincide en ruta, modo y blob con main. Ver [verificador común](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/base/refactor-editorial-2026-12-m0/docs/refactor/evidence/m0_verify.py). Ninguna migración, actualización o cambio de aplicación. Mantener contrato y fixture HIGH idénticos entre repositorios.

**Producción sin SHA verificable.** GH API deployments devolvió lista vacía, actions/runs total_count 0, status combinado de 73487c5 sin chequeos (total_count 0). GET públicos limitados a robots.txt y politica-editorial devolvieron 200 sin x-git-sha, x-commit-sha, x-revision ni SHA completo de main en cuerpo. robots referencia sitemap-news.xml. Consistencia parcial, insuficiente para identificar la compilación. README:108,176–188 describe Hostinger y posible fuente GitHub. No hubo acceso a panel, logs de despliegue, artefacto firmado o servidor. No vincular automáticamente ningún branch. Aceptar para pruebas aisladas la identidad del árbol Git. Para integración real exigir el último release exitoso con SHA y hora verificables del proveedor. Si difiere, comparar primero manifiesto, código, lock y migraciones en una copia. Nunca ejecutar build como sonda, incluye prisma migrate deploy.

## W01–12

Misma prioridad y responsable que en [auditoría](01-WEB-AUDIT.md). Revalidación de rutas, identidad Git, contratos y pruebas locales. Sin afirmar explotación, experiencia de campo o cambios posteriores a HIGH.

|ID|Estado en la base correcta|Condición para MEDIUM|
|---|---|---|
|W01 P0|post-mutations:156–197,215–265 y schema.prisma:100–107 sin identidad única de importación ni atomicidad global. A02 reproduce tres POST ante pérdida|Mantener C2, probar commit remoto y recuperación. Nada de migraciones reales|
|W02 P0|lib/posts:6–18,134ss y rutas public/posts mantienen include. Emisor conserva metadata interna|Proyecciones positivas y tests de privacidad antes de ampliar campos|
|W03 P0|AdminLiteClient:22,42 y auth.ts sin cambios. Lock Next 14.2.5, instalación local repite advertencia del paquete|Sesión y roles separados, actualización controlada posterior en entorno aislado|
|W04 P1|sitemap.ts:40 conserva 5000, news 48 h y 1000. robots observado apunta a sitemap de noticias|Comparar solo con elegibles de CMS y probar caída DB. Archivo derivado no es ese censo|
|W05 P1|seo.ts:26 sigue usando updatedAt. Mayor precisión temporal de la entrada no diferencia edición de flags|Separar fecha editorial y metadatos administrativos|
|W06 P1|content-quality-audit.js:66–112 mantiene heurística y pares. Ampliación de bajada o fuente en Python no prueba originalidad|Mantener muestra histórica, comparar aportes completos y casos breves antes de decidir|
|W07 P1|analytics.ts y stats/posts conservan ventana de 60 s por IP derivada y siete días móviles|Pruebas de concurrencia, cortes C3 y fallos. No derivar sesiones de eventos|
|W08 P1|banners.ts:24 cuenta consulta y banner-click solicitudes|Separar servido, visible y clic sin inferir ingresos|
|W09 P1|schemas.ts:160 exige true, schema.prisma:245 lo presupone. Sin evidencia nueva de retención|Verificar todas las rutas y ciclo de consentimiento. Nunca convertir aportes WA en leads|
|W10 P1|schemas.ts:59 limita fuentes, sanitizer conserva lr-context y quita table. El check Python aún acepta once|Limitar antes de enviar, preservar borrador y revisión explícita. No agregar IA en web|
|W11 P2|No hubo cambio en página, assets o navegación. Hipótesis móvil permanece abierta|Medición aislada y de campo con consentimiento, sin extrapolar desde HTTP 200|
|W12 P3|Sin evidencia para proveedor adicional|Diferido, validar primero cobertura del contrato C3|

## Pruebas y entrega

Clon vacío de secretos. npm ci --ignore-scripts --no-audit --no-fund desde lock, npm test 69/69, node docs/refactor/evidence/check.mjs 6/6 sin Prisma generado. No se usó DB, build, mutaciones remotas ni panel privado. En los clones de implementación, git diff --exit-code 73487c5 HEAD -- . ':!docs' debe dar vacío al entregar M0.

**Handoff**. Usar la rama base, no desarrollar en el índice documental. W01–03 junto a A02–04 primero. Sostener C1–C3 sin breaking change. A09/A14/A16 son bloqueos del emisor, no nuevas funciones web. W04–12 conservan orden. No usar POST, PATCH ni stories reales para verificar. MEDIUM no iniciado. Reversión M0 por abandono de la rama aislada, sin revertir releases ni borrar evidencia.
