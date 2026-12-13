# Decisiones de contrato y rollback

## Dictamen actualizado · 13/12

Python 8dc6710faf5d8c340f14edb257d55da28b75075d, web 22e952bc4cf03625fc86c053668d22b33c969af9. Prevalece sobre notas previas de cada módulo. La prueba de restauración, la carrera de ingresos y revisores y el build SSR se completaron en MySQL descartable. No se probó el hosting. El DDL de prisma/qa no forma parte de migrate deploy. Elevar a HIGH la migración versionada, las identidades válidas y la actualización mayor de Next.

- C1. La nota automática conserva v0, sin incluir historial privado. Una respuesta sin prueba completa exige conciliación. C2. Piloto con identidad de serie y ventana, huella, una revisión inmutable, rol de ingreso separado de revisión. No se edita en v0 ni se distribuye desde QA. Nuevo intento distinto exige revisión de conflicto.
- C3. Semana completa de lunes a lunes, horas locales, autorización WEB_STATS_READ_KEY independiente. Se suprimen menos de diez vistas. Una clave de lectura no accede a estadísticas detalladas. Doce lecturas por proceso y minuto. No activar antes de probar en el ingreso real.
- En la rama se conservan sin activar WEB_PUBLICATION_GUARD_ENABLED, EDITORIAL_TITLE_GUARD, EDITORIAL_CARD_SHADOW, PAPARAZZI_RESERVE_ENABLED, NIGHTLY_NEWSCAST_DIVERSITY_V5, GROWTH_RESERVE_7D, ADMIN_SESSION_ENABLED, WEB_EDITORIAL_V1 y WEB_STATS_V1. No se cambian modo ni consumidores. Rollback requiere detener primero nuevos envíos, reconciliar processing y resultados ambiguos, conservar historial y datos, volver a la versión validada y desactivar nuevos flags. No borrar tablas ni reencolar a ciegas.
