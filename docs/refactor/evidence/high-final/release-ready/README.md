# Cierre coordinado de la web · 13/12/2026

El candidato web 26e4484a73e110c00aa31e76811f07e1c0205bab conserva su código. Los ajustes de extensión, redacción, revisión y composición están en el [emisor](https://github.com/NahimMora/news-auto-publisher-lavozriojana/commit/446a18ba8d860557eb2a49a41b20b27edd513bc3). No se cambió el esquema, la base, la interfaz de importación ni la presentación de producción.

## Prueba ejecutada

- [11 sobres sintéticos](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/275c2818089591f2c374fb2ff47c268878cdd6fe/docs/refactor/evidence/high-final/release-ready/contracts.json) reconstruidos en memoria por [Python](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/275c2818089591f2c374fb2ff47c268878cdd6fe/docs/refactor/evidence/high-final/release-ready/contract.py) a partir de Gemini real y respuestas aprobadas por los validadores. Ocho notas de la serie principal y tres casos de párrafo largo. Cinco necesitaron una revisión. Ver [texto antes y después](https://github.com/NahimMora/news-auto-publisher-lavozriojana/blob/275c2818089591f2c374fb2ff47c268878cdd6fe/docs/refactor/evidence/high-final/release-ready/web.md).
- [Prueba local](contract.mjs) contra postCreateSchema estricto, huella canónica y articlePartsForDisplay. Los once casos conservaron el lead. Se comprobó que modificar el título cambia la huella. [Resultados](results.txt) por caso con SHA-256 y cantidad de palabras del HTML sin etiquetas. Las variantes 31, 32 y 33 conservan a propósito identidad y revisión de 1, 3 y 11 con otra huella. Son alternativas independientes y deben dar conflicto si se intenta importar ambas. **Nunca enviar el archivo al CMS**.
- npm test pasó 69/69. Se usaron módulos TypeScript locales. La prueba de este corte no abrió una base ni invocó handlers HTTP. El antecedente de MySQL y SSR permanece en [el corte anterior](../editorial-close/WEB-REVIEW.md).

~~~powershell
npm.cmd test
node docs/refactor/evidence/high-final/release-ready/contract.mjs RUTA_AL_ARCHIVO_CONTRACTS_JSON
~~~

## Orden para una liberación futura

Mantener todo apagado. Antes de cualquier operación real se necesita autorización, verificación de SHA y runtime de hosting, copia y restauración probadas, inventario de identidad y revisión, permisos, revocación de sesiones y controles compartidos entre instancias. Validar las rutas privadas y la lectura pública con datos sintéticos fuera de producción. Confirmar que un borrador no es público y que la lectura comprueba digest, revisión, identidad, decisión, fecha y URL. Los bloqueos W01, W02 y W03 siguen en la [matriz](../FINAL-HIGH-REVIEW.md).

Una vez aprobado el cambio, desplegar receptor antes que emisor. Mantener inicialmente el ingreso cerrado. Probar primero en entorno aislado y verificar contenido completo, atribución, permisos y privacidad. Ante un desvío cortar altas, conservar revisiones y conciliar reservas. Desactivar EDITORIAL_BLOCKS_ENABLED para revertir la presentación. No degradar a importación anterior ni repetir escrituras ambiguas. No se autorizó ni ejecutó despliegue.
