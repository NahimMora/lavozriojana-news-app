# Diseño web · decisiones HIGH

[Contrato C1–C3](CONTRACT.md) y [tres prototipos HTML locales](prototipos.html). Guardar el archivo y abrirlo sin servidor. Sin JS, sin solicitudes a terceros, módulos de una columna a ancho móvil. No son pantallas desplegadas.

1. Seguimiento en Chamical. Mostrar novedad y estado verificado arriba, pendiente debajo. Reusar lib/feed-select y event: solo con correspondencia del hecho y post público. Evitar carrusel de titulares sin razón. Si falta la evidencia, decirlo. Corrección enlaza a versión y motivo.
2. Servicio en aeropuerto. Orden por acción, vigencia ART y destino oficial comprobado. En móvil, estado antes que foto. Expirado sale de destacados y de CTA, conserva su URL y fecha. Enlace al canal solo si es válido y existe cobertura de ese aviso.
3. Serie de calor. Datos calculados una sola vez en Python, React pinta tabla con caption, encabezados y faltantes explícitos. Con serie suficiente, barras SVG de base cero, unidad y alternativa textual. Mapa solo con geografía pública precisa y relevante. Nunca construir desde prosa del modelo. Si faltan campos volver al texto respaldado o retener draft.

## ADR W13 · composición y control

Insertar en app/noticias/[slug] después del resumen y antes del primer aviso, con fuente y fecha adyacentes. Mantener Sources legado y ampliar con créditos y licencia. Identificar ilustraciones. Sin firmas ficticias. Metadatos visibles y NewsArticle deben coincidir en titular semántico, canonical, imagen, firma, fechas y corrección. No introducir segundo h1. Aceptar solo URL y assets validados por contenido, tamaño y destino. Nunca cargar recursos de un borrador público. Preview autenticada sin compartir caché. Registro privado de decisiones con revisión y hash. En Admin Lite separar revisión de autoría y publicación con permisos de servidor antes de permitir aprobar. Probar rechazo y ausencia en sitemap, feeds y redes. Mantener automatización convencional.

## ADR W14 · experiencia, ingresos y privacidad

Conservar BannerAd etiquetado y dimensiones reservadas por breakpoint. Patrocinio claramente identificado antes de leer y separado de selección editorial. Sin intersticial, píxeles nuevos ni prometer aprobación. Simular sin consentimiento, aceptar y revocar, verificar scripts efectivos de terceros, minimizar datos y validar requisitos aplicables con responsable antes de activar. Probar ruta de baja y caducidad. Distinguir vista de artículo filtrada, solicitud de banner, exposición instrumentada y clic. Reservar visible para umbral documentado de área y tiempo continuo con pestaña activa. Sin instrumentación queda null. Probar 0%, 50% y 100% visible, scroll, cambios de pestaña y precarga. No convertir ingresos privados en evidencia pública.

Para C3 agregar UTM de lista cerrada y origen por clase, sin URL completa. No hay sesión medible hoy. Si se autoriza, definir sesión por 30 min de inactividad con consentimiento, sin unir dispositivos. Retener el mínimo, agregar en servidor y eliminar detalle vencido mediante política aprobada. Tasa de lectura solo con denominador instrumentado y visible. CWV por dispositivo p75 en campo con cobertura, laboratorio separado (mismas imágenes, red y caché, cinco repeticiones, bytes, LCP y CLS, interacción de teclado y tacto). Evitar JS adicional mientras no se demuestre beneficio. Media kit privado comparte definiciones del índice de analytics. No compartir facturación.

## Orden y reversión

Primero W02–03 y pruebas de contrato, luego W01 y revisión, preceden a piloto. W04–06 y W07–09 en paralelo lógico. W10–11 solo con fixtures y flags propuestos WEB_EDITORIAL_V1 y WEB_STATS_V1 en false. Reusar stack, costo incremental externo previsto cero en pruebas. Costos de hosting, consultas y migración desconocidos. Sin capacidad web el cliente sigue en v0 y no manda investigaciones. Desactivar flags en orden emisor → lector, preservar redirecciones y datos. Ante cambio irreversible volver a HIGH antes de migrar.
