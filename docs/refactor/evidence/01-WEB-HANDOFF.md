# WEB → MEDIUM · pendiente de aprobación

## Actualización M0 · 12/12/2026

- [x] Código web conciliado para pruebas aisladas. [M0 y revisión W01–12](M0-WEB.md). Usar base/refactor-editorial-2026-12-m0 en ambos repositorios. Árbol web de c89d0f3 y emisor de 1df831e, más evidencia M0. Evitar empezar desde las ramas de documentación. MEDIUM sigue pendiente de autorización.
- [ ] Antes de integración operativa comprobar SHA real en el hosting, aún sin verificar. W01–03 siguen P0. Coordinar con [handoff actualizado](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/base/refactor-editorial-2026-12-m0/docs/refactor/evidence/01-HANDOFF.md), en especial A09, A14, A16. El contrato C1–C3 y sus fixtures no cambian.

- [ ] Confirmar HEAD, controles del hosting, despliegues externos y entorno MySQL descartable. No usar npm run build en host conectado. Leer W01–W12, C1–C3 y el [handoff Python](https://github.com/NahimMora/news-auto-publisher-lavozriojana/tree/docs/refactor-editorial-2026-12/docs/refactor/evidence/01-HANDOFF.md).
- [ ] W02–03. Agregar proyecciones en lib/posts y rutas, sesiones de admin y pruebas de roles, origen, URLs, errores y límites. Preparar parche de dependencias contra avisos vigentes con rollback de lockfile y test SSR. No cambia claves.
- [ ] W01, W10. Probar post-mutations, sanitización y state machine en DB aislada con rollback. Verificar fuente obligatoria según tipo, confirmación, idempotencia y redirección. Antes de schema, aprobar plan de respaldo y restauración con HIGH. Contrato idéntico en ambos commits. Nunca publicar para probar.
- [ ] W04–06. Matriz canonical/OG/autor/fechas/enlaces/archivadas/errores. Ampliar muestra manual con antiguas fuera del sitemap, servicios breves y artículos sin fuente. Calificar por evidencia adicional verificable, seguimiento, método y acción útil. No borrar ni pedir revisión AdSense sin autorización y evidencia del panel.
- [ ] W07–09. Probar C3 solo lectura, cuota, retención, nulos y anonimización con el colector semanal. W11 validar prototipos con mediciones móviles, lector de pantalla y tráfico simulado. W12 queda diferido.
- [ ] Entregar 02-WEB-REPORT.md y 02-WEB-RESULTS.json con SHA, antes/después, fallos y rollback. Si cambian contrato, riesgos o alcance, registrar contraejemplo y escalar a HIGH. LOW solo después de aprobación.

HIGH ejecutó npm test en clon limpio (faltó typescript, 2 archivos fallidos), npm ci --ignore-scripts --no-audit --no-fund, npm test (69/69), node docs/refactor/evidence/check.mjs (6/6, transpila esquemas con enums locales, sin Prisma generado). Sin build, migración, consultas privadas, verificación de despliegue, medición de campo ni publicación. No considerar esos controles superados.
