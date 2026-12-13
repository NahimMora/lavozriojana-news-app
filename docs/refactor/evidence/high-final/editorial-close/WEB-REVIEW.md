# Apartado 8 · Consumo web y prueba de revisión

**Apto para revisión editorial en QA. Despliegue bloqueado.** Base [c8b4385](https://github.com/NahimMora/lavozriojana-news-app/commit/c8b43854e904aaca0a76de312309b50b6c6315fa), pull directo a 603bfd8 (solo instrucciones), [implementación web](https://github.com/NahimMora/lavozriojana-news-app/commit/5ef9ddf9963e342765b9fd0c09917e4f3aec3a56), [emisor](https://github.com/NahimMora/news-auto-publisher-lavozriojana/commit/0c56e47210ef8f62ee6f132466561b78939fffef). Se conservaron [bloqueos anteriores](../FINAL-HIGH-REVIEW.md). [Comparación completa](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/base/refactor-editorial-2026-12-m0/docs/refactor/evidence/high-final/editorial-close/SAMPLES.md) y [dictamen conjunto](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/base/refactor-editorial-2026-12-m0/docs/refactor/evidence/high-final/editorial-close/FINAL-EDITORIAL-REVIEW.md).

## Defecto observado y corrección

El primer SSR de la nota breve mostraba la apertura de la biblioteca. La gratuidad del préstamo, presente en excerpt, no llegaba al lector porque se usaba siempre el primer párrafo como bajada. [lib/article-html.ts L65](https://github.com/NahimMora/lavozriojana-news-app/blob/5ef9ddf9963e342765b9fd0c09917e4f3aec3a56/lib/article-html.ts#L65) y [app/noticias/[slug]/page.tsx L135](https://github.com/NahimMora/lavozriojana-news-app/blob/5ef9ddf9963e342765b9fd0c09917e4f3aec3a56/app/noticias/[slug]/page.tsx#L135) ahora conservan ambos datos cuando el bloque está habilitado, la nota pertenece a importación v2 y la bajada es distinta del título y cuerpo. Texto plano mediante React y HTML con sanitizador anterior. Para una bajada ya incluida en el contenido o una nota legacy se conserva la presentación anterior. Es una comparación textual, todavía puede haber redundancia semántica. No hubo cambios de layout general, autores, históricos, slugs, indexación, pauta o panel.

|Entrada sintética|Control|Candidato y comprobación|
|---|---|---|
|Breve|Arranque repetido y encabezado genérico|Bajada sobre gratuidad y lead sobre horario visibles|
|Policial|Estructura fija|Fiscalía, denuncia y falta de imputación sin condena ni llamado a opinar|
|Servicio|Requisitos en cuerpo heredado|Guía con fuente coincidente, hora y documento, CTA opcional ausente|
|Contexto|Encabezado genérico|Sección sobre el techo, acta de 2024 enlazada en fuentes|
|Rectificación|Titular desactualizado en el control congelado|Suspensión y corrección de la comuna|
|Investigación|Prosa de referencia sin control de metodología|Registro sintético de dos de cuatro centros con método y límites en editorialV1|

[Doce registros SSR](ssr.json). En Chrome local a 360 px, JS desactivado, imágenes y red externa bloqueadas, las doce páginas respetaron el ancho, mostraron H1, firma, fecha, canonical y JSON-LD. Cero encabezados, párrafos o elementos de lista vacíos detectados. Dos bloques de evidencia en seis candidatos. La muestra no evalúa carga de imágenes ni experiencia con lector de pantalla. Los pares comparan la prosa del control de Python 3718acf y la candidata en el mismo renderer web. También se probó la función con flag apagado y metadatos legacy. No se atribuye este resultado a dos despliegues distintos.

## Contrato y permisos

[Prueba de ida y vuelta](https://github.com/NahimMora/lavozriojana-news-app/blob/5ef9ddf9963e342765b9fd0c09917e4f3aec3a56/tests/editorial-close.mjs) con seis sobres de [Python](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/0c56e47210ef8f62ee6f132466561b78939fffef/docs/refactor/evidence/high-final/editorial-close/candidate.json). El emisor real preparó los payloads, Node invocó los handlers en memoria con credenciales efímeras y MySQL 8.4.13 en loopback. Se cotejó cada huella, revisión y lectura, 409 al cambiar digest. Persistieron guide y editorialV1. El detalle público no expuso metadata, ficha ni identidad de importación. Un borrador dio 404 público, el revisor autenticado verificó texto, huella y denominador en preview, rechazó voto para otra revisión y aceptó el exacto únicamente en QA. La variante control utiliza createPost para cargar muestras sintéticas. No hay IA en Next ni campos geográficos externos. La aprobación de QA no equivale a permiso para publicar.

### Reproducción aislada

Con una base descartable lvr_qa en 127.0.0.1:49389, LVR_MYSQL_QA=isolated, NEXT_PUBLIC_SITE_URL=https://example.org, feed en loopback y variables de prueba, instalar desde el lock y aplicar migraciones solo a esa base. Desde la raíz web ejecutar npm run typecheck, npm run lint, npm test, npm run build y python tests/editorial-ssr.py RUTA_CHROME RUTA_EDITORIAL_CLOSE_PYTHON. [Script](https://github.com/NahimMora/lavozriojana-news-app/blob/5ef9ddf9963e342765b9fd0c09917e4f3aec3a56/tests/editorial-ssr.py) llama a Node y abre exclusivamente el servidor de prueba local en 49396. Usar esquema vacío para repetir la transición DRAFT. Suite 69/69, build 32/32, lint y tipos correctos. Persisten avisos previos de middleware y Edge. Tras la prueba se cerró el MySQL descartable. No se guardaron credenciales en Git.

Desactivar EDITORIAL_BLOCKS_ENABLED devuelve la presentación previa. Conservar datos y revisiones, no aprobar borradores pendientes para probar ni duplicar importaciones. El acceso al hosting y la homologación de roles reales siguen pendientes.
