
## M1 · proteger confirmaciones, canales, caché y datos públicos

Desde 89adbf5. Transacción para post, etiquetas, redirección y fuentes, slug estable ante edición, proyección explícita de respuestas públicas y clave solo en memoria. npm test 69/69, check.mjs con marcadores privados y typecheck OK tras corregir inferencia de tupla. Sin DB. HIGH debe validar C2, permisos y transición a versión soportada de Next antes de habilitar. Revisar compatibilidad de consumidores de campos omitidos.

## M4 · validar piloto y aislar medición semanal

Python y web comparten contract.json sin cambios. Antes metadata aceptaba denominador cero. El validador piloto exige serie acotada y la mutación bloquea editorialV1, incluso si un PATCH intenta quitarlo. Ningún piloto habilitado hasta C2. GET privado stats/posts agregado con WEB_STATS_V1=true, semana semiabierta -03, sin caché, recuento PageView ≥10, sin filas ni inferencia de sesiones. Apagado devuelve 404 para aggregate, ruta clásica igual. Falta credencial separada de lectura, prueba MySQL y cuota antes de activar. npm test 69 OK, npm run typecheck y node docs/refactor/evidence/check.mjs OK con día inexistente, futuro y campos extra.

## M5 · probar variantes, diversidad de tomas y lectura móvil

En el componente Sources de React con CSS real, texto sintético sin espacios y raíz 20 px, scrollWidth pasó de 482 a 320/360 en ambos anchos móviles, estable 768. [Antes](antes.png) · [Después](despues.png). node docs/refactor/evidence/mobile.mjs <ruta a chrome-headless-shell>. Captura de foco programático y comparación CSS sin arrancar Next. No mide el sitio completo. Se unifica titular H1 y NewsArticle, se escapa JSON-LD, se filtran enlaces de fuentes y se elimina el calificativo «verificadas» sin respaldo. HTML vacío tras sanitización se rechaza en mutaciones. Comprobar compatibilidad de notas solo multimedia antes de adoptar. typecheck, npm test 69 y check.mjs OK.

## M1.1 · exigir confirmación de identidad y fecha del CMS

Se quitó el detalle interno de excepción de POST y PATCH privados. La respuesta de éxito conserva el post con metadata para la verificación del emisor, la API pública la omite. npm test 69, typecheck y check.mjs OK. Revalidar con MySQL de prueba antes de integrar.
