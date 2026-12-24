# MiniBlog — documentación técnica

## Arquitectura

`Request → Express route → middleware → controller → service → pg Pool → PostgreSQL → JSON response`.

```
project2/
├── index.js                  conexión + arranque
├── src/
│   ├── app.js                Express, CORS, Swagger, errores
│   ├── config/               entorno, Pool, esquema, OpenAPI
│   ├── routes/               rutas HTTP
│   ├── controllers/          validan flujo y construyen respuesta
│   ├── middlewares/          validaciones y errores
│   └── services/             SQL parametrizado
├── sql/                      setup + seed
├── scripts/setup-env.js      crea .env solo si no existe
├── tests/                    Vitest + Supertest
├── openapi.json
└── .env.example
```

**Relaciones:** authors 1:N posts; posts 1:N comments; authors 1:N comments. Las referencias son obligatorias. El borrado de un autor elimina sus posts y comentarios, y el borrado de un post elimina sus comentarios mediante ON DELETE CASCADE.

Las consultas usan parámetros `$1, $2...`, no concatenan valores. El REST devuelve 201 al crear, 200 al leer/actualizar, 204 al eliminar, 400 para datos inválidos/duplicados, 404 si no existe y 500 para problemas internos. PUT admite actualización parcial para conservar el comportamiento original del ejercicio.

## Preparación y ejecución

Sigue el [README principal](../README.md). El script `sql/setup.sql` también puede ejecutarse directamente en pgAdmin (Query Tool) sobre miniblogapi. El seed de ejemplo es opcional; ejecuta después `sql/seed.sql`. El seed es repetible y no depende de IDs fijos. El setup usa CREATE TABLE IF NOT EXISTS; no es una herramienta de migración para transformar tablas que ya existían.

La instalación ejecuta un script local que copia .env.example a .env sin sobrescribir un archivo existente. .env no se versiona. Configura DB_PASSWORD. Las variables PORT, DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_MAX_CONNECT, DB_IDLETIMEOUT, DB_CONNECTIONTIMEOUT pueden modificarse según tu entorno.

## Tests y OpenAPI

`npm test` ejecuta las pruebas unitarias de las validaciones sin necesidad de PostgreSQL. Crea miniblogapi_test en tu PostgreSQL local y ejecuta `npm run test:integration` para el flujo HTTP de Supertest y PostgreSQL real. No uses datos de producción.

Swagger UI: http://localhost:3000/docs. Archivo estático: [openapi.json](../openapi.json), también accesible en GET /openapi.json. Se usa el mismo archivo para ambas vistas.

## Deploy en Railway

1. Crea un proyecto **de demostración separado** y añade un servicio PostgreSQL.
2. Desde GitHub selecciona Full-Stack-AI-Engineering, rama main. Configura Root Directory como `/project2`.
3. En el servicio de Node, añade `DATABASE_URL` usando la referencia al PostgreSQL del mismo proyecto, por ejemplo `${{Postgres.DATABASE_URL}}` (usa el nombre real de tu servicio). Railway define PORT; no publiques credenciales. La API usa la URL privada del servicio dentro de Railway, no DATABASE_PUBLIC_URL.
4. Railway ejecuta `npm start`; el servidor crea las tablas. Si necesitas datos de ejemplo, ejecuta seed SQL solo en la base de demostración.
5. Settings → Networking → Generate Domain. Abre la URL pública y verifica GET /, GET /docs y GET /openapi.json.

La [demo original](https://proyectom2websterfievre-production.up.railway.app/) pertenece al repositorio anterior. La nueva revisión no está desplegada en producción. Por diseño académico no hay autenticación ni autorización; no publiques información personal o datos reales y no uses la API como un servicio productivo abierto.

## Registro de uso de IA

[AI.md](AI.md) incluye los prompts históricos, su efecto y la revisión actual.

## Verificación de esta revisión (diciembre de 2026)

- 22 pruebas unitarias aprobadas.
- 14 pruebas HTTP de integración aprobadas contra un servidor PostgreSQL local aislado.
- Se ejecutó el seed dos veces: cinco posts, sin duplicados.
- Swagger UI y /openapi.json respondieron correctamente.
- La demo original en Railway respondió HTTP 200 en GET /; no se accedió a datos de usuarios ni se modificó producción.
