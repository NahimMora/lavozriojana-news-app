
## WHF5 · Verificar semana privada y medición con consentimiento

**PARCIAL · A12/A13/A21/W07/W09.** [Contrato C3.2](contract-v2.json) por GET privado aggregate=week2 con from/to de lunes a lunes AR y WEB_STATS_READ_KEY separada. Semana cerrada semiabierta, solo filas observadas, cobertura desconocida, mínimo 10. Sin subtotales ni paginación. Clic, sesión, lectura, usuarios y geografía no se deducen. Llaves extra y duplicadas se rechazan. La clave de lectura no habilita escritura. 12 lecturas/minuto por proceso, falta cuota global en el ingreso. WEB_STATS_V1=false. Sin cambios retrospectivos.

La vista del navegador requiere consentimiento de analíticas antes de enviar el evento. Solo se admite catálogo instagram/facebook/whatsapp y se omite referrer. Cabecera del cliente insuficiente para certificar consentimiento legal. Cambia cobertura, no comparar totales con cortes anteriores. No se incorporó seguimiento de usuarios ni se facturan impresiones. Antes de habilitar, verificar retención, revocación y tráfico real con el operador. Quedan pendientes medición de visibilidad y adhesiones.

En QA aislada, node tests/editorial-qa.mjs valida semana y roles. bridge.py consume la respuesta de la ruta real con transporte de prueba. python -m unittest tests.test_weekly_final tests.test_weekly_export tests.test_ig_insights, 12 OK tras adaptar mocks para exigir cero redirects. El descubrimiento completo encontró otros dos mocks con el contrato HTTP anterior. También se actualizaron para rechazar redirects. Dos ventanas consecutivas sin superposición por horizonte. No sumar 7/30/90. No activar tareas ni envío.

prisma/migrations/202612130002_source añade origen a PageView y reserva de URL inicial de los ingresos v2. Evita que dos claves distintas de importación reclamen la misma fuente en paralelo. No modifica claves viejas. Tras npm ci se detectó cliente Prisma incompleto, typecheck genera primero el cliente sin migrar.
