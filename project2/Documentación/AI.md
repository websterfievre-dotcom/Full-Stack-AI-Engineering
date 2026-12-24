## Registro de uso de IA

Ver también [`BlogDoc.md`](./BlogDoc.md#ai-usage-log) para la plantilla del registro.
Algunos de los prompts usados con Claude Code durante esta etapa de documentación:

| Prompt | Cómo influyó en el proyecto |
|---|---|
| "Necesito `.env.example` y README con pasos para ejecutar local y desplegar; tests unitarios mínimos y comando para ejecutarlos; archivo OpenAPI (YAML/JSON); carpeta Documentación con README (descripción, requisitos, cómo correr tests, cómo ver OpenAPI, guía de deployment en Railway)." | Se restauró `README.md` en la raíz (había sido borrado) cubriendo todos esos puntos. Antes de escribir nada se revisó el código existente y se confirmó que `.env.example`, los tests y Swagger UI ya estaban implementados, así que no se recrearon desde cero. |
| "translate my blogdoc in english" | Se tradujo `BlogDoc.md` completo al inglés manteniendo la misma estructura (headings, tablas, bloques de código), y se corrigió el link ancla en `README.md` que apuntaba a la sección en portugués. |
| "verify if all this has been implement [captura de la rúbrica]" | Se revisó cada categoría de la rúbrica contra el código real (controllers, services, middlewares, tests), se corrieron los 27 tests contra Postgres local y se probaron los endpoints del deploy en producción (Railway) en vivo, no solo leyendo el código. |
| "mi reademe tiene que estar en esoanol" | Se reescribió `README.md` completo en español (antes estaba en portugués). |
| "si o no piensas que mi aplcacion respecta todo en este miniblog [captura de la rúbrica]" | Se comparó cada fila de la rúbrica con la evidencia ya verificada y se identificó una brecha real: falta un archivo OpenAPI estático (YAML/JSON) separado del Swagger UI interactivo, que la rúbrica pide explícitamente en la fila de Documentación. |

> Este registro no es exhaustivo — quedan afuera los prompts usados en etapas
> anteriores del desarrollo (armado de rutas, servicios, validaciones, etc.). Se
> recomienda completarlo a medida que se sigan usando herramientas de IA en el
> proyecto.

## Revisión de diciembre de 2026

**Prompt:** «create project2» acompañado de la consigna, capturas, guía, rúbrica y código original.

**Resultado:** revisión con ChatGPT; se conserva la arquitectura Express/pg. Se corrigen validaciones, manejo de errores, configuración local y seguridad de logs, se agrega el archivo OpenAPI JSON, los endpoints de comentarios y pruebas del flujo REST. No se cambió el servicio de producción original. El historial previo describe la versión original, no implica que esta revisión esté publicada en Railway.
