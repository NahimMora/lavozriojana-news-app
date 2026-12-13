# MEDIUM · 12/12/2026

## MEDIUM · rama aislada, integración bloqueada
[Informe](02-WEB-REPORT.md) · [Resultados](02-WEB-RESULTS.json) · [Traspaso](02-HANDOFF.md) · [Revisión](01-WEB-AUDIT.md). Se conserva el corte anterior como histórico. LOW autorizado el 13/12. Se conserva el orden cronológico de la evidencia.


## M1 · proteger confirmaciones, canales, caché y datos públicos

Desde 89adbf5. Transacción para post, etiquetas, redirección y fuentes, slug estable ante edición, proyección explícita de respuestas públicas y clave solo en memoria. npm test 69/69, check.mjs con marcadores privados y typecheck OK tras corregir inferencia de tupla. Sin DB. HIGH debe validar C2, permisos y transición a versión soportada de Next antes de habilitar. Revisar compatibilidad de consumidores de campos omitidos.

## M4 · validar piloto y aislar medición semanal

Python y web comparten contract.json sin cambios. Antes metadata aceptaba denominador cero. El validador piloto exige serie acotada y la mutación bloquea editorialV1, incluso si un PATCH intenta quitarlo. Ningún piloto habilitado hasta C2. GET privado stats/posts agregado con WEB_STATS_V1=true, semana semiabierta -03, sin caché, recuento PageView ≥10, sin filas ni inferencia de sesiones. Apagado devuelve 404 para aggregate, ruta clásica igual. Falta credencial separada de lectura, prueba MySQL y cuota antes de activar. npm test 69 OK, npm run typecheck y node docs/refactor/evidence/check.mjs OK con día inexistente, futuro y campos extra.

## M5 · probar variantes, diversidad de tomas y lectura móvil

En el componente Sources de React con CSS real, texto sintético sin espacios y raíz 20 px, scrollWidth pasó de 482 a 320/360 en ambos anchos móviles, estable 768. [Antes](antes.png) · [Después](despues.png). node docs/refactor/evidence/mobile.mjs <ruta a chrome-headless-shell>. Captura de foco programático y comparación CSS sin arrancar Next. No mide el sitio completo. Se unifica titular H1 y NewsArticle, se escapa JSON-LD, se filtran enlaces de fuentes y se elimina el calificativo «verificadas» sin respaldo. HTML vacío tras sanitización se rechaza en mutaciones. Comprobar compatibilidad de notas solo multimedia antes de adoptar. typecheck, npm test 69 y check.mjs OK.

## M1.1 · exigir confirmación de identidad y fecha del CMS

Se quitó el detalle interno de excepción de POST y PATCH privados. La respuesta de éxito conserva el post con metadata para la verificación del emisor, la API pública la omite. npm test 69, typecheck y check.mjs OK. Revalidar con MySQL de prueba antes de integrar.

## M4.2 · validar revisión e identidad en MySQL descartable

13/12. Sustituye la limitación de M4. Docker Desktop sin motor. Se verificó firma de MySQL Community para Windows, suma del archivo oficial y escucha solo local. MySQL reportó 8.4.13. Se aplicaron las cuatro migraciones previas a lvr_qa, se creó autor y categoría de prueba y se restauró el dump en lvr_restore con cuatro filas de migraciones, una categoría y un autor. Se ejecutó prisma/qa/editorial-import.sql únicamente en lvr_qa. La tabla adicional queda fuera de migrate deploy y requiere decisión de HIGH antes de integrar. El cliente Prisma debe regenerarse.

WEB_EDITORIAL_V1=false. POST /api/private/editorial con EDITORIAL_IMPORT_KEY solo recibe DRAFT. GET por externalId y PATCH de aprobación o rechazo exigen EDITORIAL_REVIEW_KEY y el voto necesita EDITORIAL_REVIEW_ACTOR de servidor. Ingreso, revisión y agregado usan claves distintas de al menos 32 caracteres, también diferentes de la clave general. WEB_STATS_V1 exige WEB_STATS_READ_KEY. No se activaron fuera de fixtures. No hay distribución. Revisión 1 inmutable, discrepancia 409, sin ediciones hasta que HIGH defina revisiones posteriores. La respuesta privada GET permite revisar el contenido sanitizado. Falta panel de revisión con sesiones individuales.

npx prisma generate y validate, npm run typecheck, npm run lint, npm test 69 y check.mjs OK. LVR_MYSQL_QA=isolated node tests/editorial-qa.mjs con DATABASE_URL local. Se enfrentaron dos ingresos y dos revisores, una fila y una decisión. El error intencional de fuente de 300 caracteres revirtió post y etiqueta, el rechazo conservó DRAFT y las dos redirecciones apuntaron al destino final. El lector no puede usar estadísticas generales. Diez observaciones en el inicio contaron y la del límite final quedó fuera. La primera prueba de rutas falló por resolución ESM de next/server, corregida únicamente en loader de test. Categoría y autor ya participan de la transacción. Las rutas antiguas rechazan cambios a pilotos.

## M4.3 · cruzar borrador de estación y veinte artículos públicos

Muestra del 13/12 en [sample-medium.json](sample-medium.json), script sample_medium.py del autopublicador. Dos pasadas sistemáticas sin JS por los centros de veinte bloques del sitemap de 5000 artículos. Se conserva la segunda con comparación normalizada. Como en HIGH, 20/20 HTTP 200, canonical esperado, H1 único, NewsArticle y una fuente. Sin imágenes carentes del atributo alt. Texto de bajada y cuerpo de 185 a 420 palabras. Ninguno de los veinte H1 era idéntico al headline, pero coincidieron los veinte al normalizar Unicode, mayúsculas y espacios. Diferencia de presentación, sin evidencia de diferencia factual. Tres enlaces de dominios institucionales candidatos, dos consultados con 200 y el tercero excluido por el filtro de URL. Ninguna secuencia compartida de ocho palabras de 232 y 296 distintas en esas dos notas frente a párrafos extraídos de 383 y 565 palabras. No demuestra originalidad ni veracidad. Sin títulos ni identificadores exportados. Posible efecto de GET sobre contadores de banners según W08. No se ejecutó JavaScript. El piloto de Python se importó dos veces sobre MySQL QA con un solo ID en borrador.

## M4.4 · cerrar semanas y probar medición concurrente

W04–09. Sitemap amplía el límite de 5000 a 45000 con error explícito si supera el límite o falla DB. Pendiente partición. Actualizar solo flags conserva updatedAt. PageView exige usuario no bot, IP disponible y ANALYTICS_SALT. Dos consultas concurrentes para una nota publicada ahora producen una vista y un incremento, borrador excluido. Operaciones serializadas por nota, medir contención antes de adoptar. C3 exige semana de lunes a lunes y cuota de 12 lecturas por minuto y proceso. Click usa destino activo registrado y filtra bots conocidos, sin interpretar impresión servida como visible. QA aplica prisma/qa/consent.sql para cambiar el valor por defecto a falso sin alterar filas previas. Prueba MySQL de ausencia de consentimiento, paginación inválida, sitemap y fecha de flags OK. Ejemplos de variables sin secretos.

## M1.2 · probar sesiones acotadas y build SSR local

W03. Next 14.2.5 → 14.2.35 como parche compatible. La actualización mayor sigue a cargo de HIGH, no se afirma soporte ni cierre de seguridad. ADMIN_SESSION_ENABLED=false conserva la compatibilidad. En QA con true el panel usa cookie HttpOnly, Secure, SameSite Strict, válida 900 s, origen HTTPS exacto y secretos diferentes para rol, firma y API. Moderación solo accede al resumen y comentarios. Revisión requiere además WEB_EDITORIAL_V1, muestra texto y fuentes y decide sobre la huella vista. Prueba MySQL cubre origen, separación de roles, rotación de firma y borrado de cookie. Sesión sin estado, cerrar el navegador no revoca una copia antes de expirar. Rotar clave para invalidación anticipada. No sustituye identidad personal corporativa, usar un actor responsable por clave y no compartirla. Decidir política y versión soportada antes de integrar.

npm test 69, lint y typecheck OK. npx --no-install next build con NEXT_TELEMETRY_DISABLED=1, sin script npm ni migraciones de build, DATABASE_URL de lvr_qa. Dos compilaciones OK, 34/34 páginas estáticas, ruta admin dinámica. Avisos de Browserslist desactualizada y edge. No se levantó el servidor de producción.

## M1–M5 · Cierre MEDIUM y traspaso a LOW

Build local 34/34 con base descartable. Ver [informe Python](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/base/refactor-editorial-2026-12-m0/docs/refactor/evidence/02-MEDIUM-REPORT.md) y 02-WEB-RESULTS.json. Sin activación.
