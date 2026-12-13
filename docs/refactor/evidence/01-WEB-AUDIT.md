# Web HIGH · diagnóstico al 12/12/2026

> Corte original HIGH. Para la base conciliada, consultar [Conciliación y matriz M0](M0-WEB.md) · [Handoff vigente](01-WEB-HANDOFF.md).

Base 3b454a2. Contra origin/main 73487c5 sólo difería la consigna. README y README_API describen MySQL/Prisma, R2, Hostinger y Admin Lite. El ajuste SEO e92d0ca ya trabajó OG, www, paginación y redirecciones. No repetirlo sin regresión. [Mapa de módulos](MODULES.md). App Router sirve portada, categorías, autores, búsqueda, nota, videos, servicios e institucionales. lib/posts consulta Prisma, lib/feed* consume material del autopublicador y comprueba publicaciones y event: antes de armar cronologías. Escritura privada separada de páginas, comentarios, contactos y estadísticas. No se observó workflow versionado de deploy. Configuración externa desconocida. package.json build ejecuta migrate deploy. No se ejecutó.

## Evidencia externa y originalidad

[Medición](01-WEB-BASELINE.json). Selección intencional reproducible en el archivo privado derivado: por cada día UTC y categoría del JSON, SELECT canonical_url FROM archive_articles WHERE category=? AND published_at LIKE ? ORDER BY id LIMIT 1 con sufijo %. GET HTML vía utils.safe_http.safe_get con timeout 10 s, pausa 1 s, sin navegador ni JS ni credenciales. Una lectura preliminar adicional para identificar selectores. No se enviaron eventos de vista. La aplicación puede contar solicitudes de banner al servir páginas. Medición estructural con BeautifulSoup: 20/20 HTTP 200, canonical igual al archivo, un h1, cadena NewsArticle presente, 0 imágenes sin atributo alt, exactamente un enlace en .sources-box. No demuestra calidad del texto alternativo, validez de JSON-LD, visibilidad de avisos ni indexación. El dominio público puede correr otra revisión.

Cruce exacto de href contra url en noticias_ejecutadas* con párrafos disponibles. Comparación de apertura de .article-main con inicio archivado en 17/20. Tres sin pareja (Interior 20/11, Economía e Interior 10/12, enlaces oficiales), no imputarles originalidad ni ausencia de ella. Archivo del scraper sujeto a truncamiento. No es muestra aleatoria ni cotejo exhaustivo de cuerpos, derechos o primarias. No exportar las notas. Evidencia cualitativa:

|Fecha UTC y caso|Qué se puede sostener|Valor a encargar|
|---|---|---|
|20/8 consumo|Apertura conserva cifra, base interanual real y orden de la fuente casi literal|Precisar alcance nacional y conseguir serie local comparable antes de inferir situación riojana|
|20/8 terminal de Chamical|Reordena anuncio, fecha relativa y financiamiento|Actualizar solo con constancia de habilitación y recorridos vigentes|
|15/10 saneamiento municipal|Repite descripción de tareas tras introducción causal|Distinguir actividad comunicada de reducción efectiva del riesgo|
|15/10 red de agua en Guanchín|Transforma ampliación en garantía de acceso en la apertura|Confirmar conexiones efectivas y zona con prestador|
|20/11 sorteo|Resultados del 18 en nota posterior con adjetivación|Fecha absoluta, fuente primaria y vigencia, evitar relleno|
|10/12 aeropuerto|Identifica escala nacional y posible impacto local en apertura|Separar anuncio de cancelación, horarios confirmados y vía de consulta|
|10/12 siniestro|Reitera consecuencias de la fuente en apertura|Eliminar repetición y datos personales innecesarios, sumar información vial comprobada|

Estas aperturas no acreditan investigación independiente. Un único enlace visible tampoco prueba que hubo una única consulta. La reescritura, chips y longitud por sí solos no explican el rechazo. Sin mensaje completo del panel, propiedad Search Console, GA, base CMS ni facturas, la atribución causal queda bloqueada. Para revisión privada pedir al operador texto exacto y fecha, alcance de política, ejemplos y exportación agregada de cobertura, canonical elegido, consultas y rendimiento. No volver a solicitar aprobación ahora.

[Inventario replicado](https://support.google.com/publisherpolicies/answer/11190248) exige valor añadido real. [Políticas de spam](https://developers.google.com/search/docs/essentials/spam-policies) tratan producción a escala sin valor para quien lee. [Google News](https://support.google.com/news/publisher-center/answer/6204050) enfatiza transparencia, fechas, firmas y patrocinio claro. [Article](https://developers.google.com/search/docs/appearance/structured-data/article) orienta la representación estructurada. Son controles distintos. La existencia de /equipo, /contacto, /quienes-somos, /publicidad, privacidad, términos, correcciones, política editorial y de IA es positiva. Revisar que el flujo real cumpla lo que promete, que el contacto funcione y que una firma institucional explique método y responsable sin atribuir cobertura presencial.

## Matriz web

Todas confirmadas en código salvo hipótesis H. Abiertas para MEDIUM (M), diseño o aprobación HIGH (H), comprobación LOW (L). Costos relativos S cambio acotado, M transversal, L requiere coordinación o datos. Última columna es aceptación futura.

|ID · prioridad · dueño · costo|Evidencia y consecuencia|Decisión y prueba frente a alternativa|
|---|---|---|
|W01 P0 M L|post-mutations.ts:156–197 crea antes de tags y fuentes, :215–265 actualiza antes de redirect. Prisma Post slug único, sourceUrl no único. Error parcial o POST repetido puede dejar nota incompleta o duplicada|C2. Fallo inyectado en relaciones revierte todo. Dos altas concurrentes dan una nota. Slug libre solo no alcanza|
|W02 P0 M M|lib/posts.ts:6–18,134ss y API public/posts y [slug] devuelven objetos incluidos, incluso campos internos. publisher.py:230–245 añade diagnósticos. Riesgo de difusión indebida, sin confirmar exposición en producción|DTO explícito y selección mínima en cada ruta, incluidos autores y comentarios. Fixture con marcadores privados ausentes de lista, detalle, JSON-LD, caché y errores. Ocultarlo en CSS no sirve|
|W03 P0 H M|AdminLiteClient.tsx:22,42 conserva llave en navegador, lib/auth.ts compara secreto compartido. No discrimina aprobación. package.json fija Next 14.2.5 anterior a la [corrección oficial](https://nextjs.org/blog/security-update-2025-12-11) y fuera de [soporte](https://nextjs.org/support-policy)|Priorizar versión soportada probada con SSR/feeds/imágenes en staging aislado, sin actualizar todo junto. Separar permisos, sesión breve de servidor, sin clave persistente, protección de origen/CSRF si cookies, límites por ruta. Sin permisos no se muta nada|
|W04 P1 M M|app/sitemap.ts:40 top 5000 y catch entrega estáticas. Proxy 9823 URL no equivale a elegibles. sitemap-news.xml:12–23 48 h/1000 con catch vacío. Listado público también oculta caída como vacío|Medir elegibles reales, paginar estable con índice y conservar última versión buena o 503. Fixture 5001, fechas iguales, error DB, cero borradores. Evitar noindex masivo|
|W05 P1 M S|lib/seo.ts:26 updatedAt alimenta dateModified y sitemap. PATCH de flags puede refrescar fechas sin cambio editorial. SQL de vistas evita ese efecto|Separar revisión sustantiva. Cambiar destacado conserva fechas, corregir hecho deja motivo y hora visibles, comprobar canonical/redirect|
|W06 P1 M M|scripts/content-quality-audit.js:66–112 usa palabras, autor institucional, título y distancia por pares. 5000 implican 12.497.500 pares potenciales. Falso positivo en aviso breve, falso negativo en paráfrasis larga|Bloques por fecha/entidades, URL y huellas de texto, comparar candidatos y contrastar con muestra ciega. Reportar precisión y pérdidas, tiempo y memoria. Nunca bloquear por score solo|
|W07 P1 M M|analytics.ts:4–36 consulta por post e IP derivada 60 s antes de transacción. Carrera y subcuenta en red compartida. endpoint view devuelve 204 aun si falla. stats/posts:16–36 ventana móvil o ranking acumulado|C3, contabilizar fallos y cobertura, prueba concurrente con reloj fijo. Evitar llamar usuarios a eventos|
|W08 P1 M S|banners.ts:24 incrementa al consultar, banner-click:16ss cuenta solicitudes. BannerAd identifica Publicidad. No verifica visibilidad|Separar servido, visible consentido y clic válido, probar sin viewport, bots, doble navegación y slot vacío. No facturar exposición deducida|
|W09 P1 H M|lib/schemas.ts:160 exige consentimiento pero PhoneLead:245 lo presume por default en DB. PageView:260 guarda hashes, sin UTM. Retención externa no comprobada|Exigir señal afirmativa en toda alta, fecha y versión privadas, baja y vencimiento comprobables. Nunca reutilizar leads para WA ni exportar hashes|
|W10 P1 M M|schemas.ts:40–93 metadata libre, lib/sanitize.ts no conserva table. Panel solo recientes y moderación. No hay circuito completo de revisión de datos|C1 y C2, método y tabla accesible sin HTML arbitrario. Prueba draft invisible y rechazo sin derivados|
|W11 P2 L S H|App/noticias muestra variantes de titular y contenido partido, sidebar, videos y anuncios. CLS, foco, navegación móvil, vacíos y rendimiento sin medir|Contrastar titular visible con schema, test teclado y 320/360/768, zoom 200%, lista vacía, paginación inválida y red lenta. Comparar antes/después, no afirmar CWV por HTML|
|W12 P3 H L|No hay evidencia de que otra plataforma de analítica mejore conversión|Diferir proveedor nuevo hasta demostrar hueco tras C3, costo y consentimiento|

Sin sondeos ofensivos ni validación de explotación. Revisar dependencias y parches vigentes antes de cualquier entrega operativa.

## MEDIUM · revisión sobre M0 sin despliegue

|ID|Cambio y alcance pendiente|
|---|---|
|W01|Transacción completa, identidad única solo piloto, dos revisores, rollback y redirecciones A→C. Falta garantía convencional.|
|W02|Proyección explícita y serialización JSON-LD. Verificar alcance histórico y SSR.|
|W03|Roles y cookie 900 s optativos. Parche Next 14.2.35. Falta salto soportado, identidades individuales y revisión HIGH.|
|W04|Sitemap hasta 45000 y fallo explícito. Falta partición y verificación en Search Console.|
|W05|H1 y JSON-LD alineados. Edición solo de flags conserva updatedAt. Pendiente fecha editorial independiente.|
|W06|20 nuevas lecturas, 2 cotejos institucionales parciales. No prueba originalidad ni cumplimiento AdSense.|
|W07|Dos solicitudes simultáneas, una vista. C3 semanal privado limitado por proceso. Falta prueba de carga y cobertura.|
|W08|Clic valida banner vigente, filtra bots conocidos. Sin medición de visibilidad ni certificación de facturación.|
|W09|Consentimiento explícito en API y default false solo en QA. Históricos intactos, política de retención a HIGH.|
|W10|Borrador privado, preview y voto por revisión con claves distintas. Falta edición con revisión posterior y permisos de hosting.|
|W11|Fuentes a 320/360/768 sin desborde en fixture. Falta página completa, zoom y lector.|
|W12|Diferida nueva plataforma.|
