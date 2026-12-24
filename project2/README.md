# Project 2 — API MiniBlog

API REST de publicaciones de blog. Permite gestionar autores, posts y comentarios con **Node.js, Express, PostgreSQL**, consultas parametrizadas con `pg`, Vitest/Supertest y OpenAPI.

## Ejecutar en Windows

1. En pgAdmin crea una base de datos llamada `miniblogapi`.
2. En PowerShell, dentro de `project2`, instala las dependencias:

   ```powershell
   npm ci
   ```

3. Abre el archivo **.env** (se crea automáticamente al instalar; si no aparece, ejecuta `npm run setup:env`). Escribe tu contraseña de PostgreSQL:

   ```dotenv
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=miniblogapi
   DB_USER=postgres
   DB_PASSWORD=tu_contraseña
   ```

   Cambia el puerto si tu PostgreSQL usa otro, por ejemplo 5433. Nunca publiques .env.

4. Inicia la API:

   ```powershell
   npm start
   ```

5. Abre **http://localhost:3000/docs** (Swagger UI). Usa **Try it out** para probar GET y POST. El servidor crea las tablas automáticamente.

**Requisitos:** Node.js 22+, npm y PostgreSQL. Sin API key de OpenAI: el uso de IA corresponde al proceso de desarrollo documentado.

## Endpoints

| Método | Ruta | Acción |
|---|---|---|
| GET | /authors | Listar autores |
| GET | /authors/:id | Buscar autor |
| POST | /authors | Crear autor |
| PUT | /authors/:id | Actualizar autor |
| DELETE | /authors/:id | Eliminar autor |
| GET | /posts | Listar posts |
| GET | /posts/:id | Buscar post |
| GET | /posts/author/:authorId | Autor y sus posts |
| POST | /posts | Crear post |
| PUT | /posts/:id | Actualizar post |
| DELETE | /posts/:id | Eliminar post |
| GET | /comments | Listar comentarios |
| POST | /comments | Crear comentario |
| GET | /posts/:id/comments | Comentarios de un post |

Ejemplo de autor: `{"name":"Ana","email":"ana@example.com","bio":"Developer"}`. Al crear un post, usa el ID devuelto por el autor: `{"title":"Mi primer post","content":"Hola","author_id":1,"published":true}`.

## Tests

```powershell
npm test
```

Para probar la API con PostgreSQL real, crea una segunda base de datos **miniblogapi_test** en pgAdmin, con las mismas credenciales locales, y ejecuta:

```powershell
npm run test:integration
```

Los tests de integración usan una base dedicada; nunca utilizan DATABASE_URL de producción. Opcionalmente puedes definir TEST_DATABASE_URL apuntando a una base cuyo nombre termine en `_test`.

- [Documentación técnica y despliegue](Documentación/README.md)
- [OpenAPI JSON](openapi.json) y Swagger UI en `/docs`
- [Registro de IA](Documentación/AI.md)
- [Guía oficial para desarrollar el PI](Documentación/Guia-del-PI.md)
- [Roadmap original de estudio](BlogDoc.md)

**Demo original:** [API en Railway](https://proyectom2websterfievre-production.up.railway.app/) · [Swagger original](https://proyectom2websterfievre-production.up.railway.app/docs). La revisión de este repositorio se probó localmente; no se ha desplegado sobre esa aplicación original.

---

# Enunciado original — Módulo 2

## Contexto del proyecto y rol del estudiante

Eres desarrollador/a backend junior en *DevSpark*, una pequeña startup que está construyendo la versión inicial de su servicio de contenidos llamado MiniBlog. El equipo de producto necesita una API estable y simple para gestionar usuarios y publicaciones que servirá como base para futuras funcionalidades (frontend, recomendaciones, autenticación).

Tu tarea es entregar una API REST en Node.js/Express conectada a PostgreSQL que permita crear, leer, actualizar y borrar usuarios y posts, con validaciones, tests básicos y documentación mínima para que el resto del equipo (frontend, DevOps) pueda integrarla y desplegarla en producción.

**Situación real y objetivos claros:**

- Problema: El frontend ya tiene prototipos visuales pero no hay backend funcional. El equipo de producto quiere una API fiable y documentada para seguir con la integración.
- Tu misión: Implementar los endpoints CRUD para users y posts, asegurar que los datos se persisten en PostgreSQL, manejar errores y validaciones básicas, escribir tests unitarios que cubran casos críticos y entregar documentación OpenAPI y scripts de creación/seed de la base.
- Restricciones: Mantener la arquitectura simple, usar consultas SQL directas (pg), exponer respuestas HTTP apropiadas y no introducir dependencias innecesarias. Preparar la aplicación para deployment en Railway siguiendo buenas prácticas básicas (variables de entorno, no subir credenciales a Github).

## Objetivos del Proyecto Integrador

- Modelar un esquema SQL razonable con relaciones entre tablas (FKs, índices básicos).
- Implementar endpoints CRUD claros y coherentes en Express.
- Conectar la app a PostgreSQL usando pg (o una librería ligera) y manejar migraciones/creación de tablas mínimas.
- Añadir tests unitarios que verifiquen la lógica central (p. ej. servicios o controladores).
- Documentar cómo correr localmente y el proceso de deploy en Railway incluyendo pasos, variables de entorno y comandos básicos.
- Entregar código versionado (Git) con commits claros y README útil.

## Consigna

### Detalle

Debes crear una API REST sencilla en Node.js + Express que gestione usuarios y posts (modelo tipo JSONPlaceholder). Usar PostgreSQL para persistencia, implementar operaciones CRUD básicas, pruebas unitarias, documentación OpenAPI y desplegar la aplicación (Railway). El objetivo es practicar conexión Express–Postgres, SQL CRUD, validación y testing sin modelos demasiado complejos.

### Buenas prácticas y recomendaciones

- Mantener relaciones simples: un author puede tener muchos posts.
- Prueba tus endpoints y queries en cada paso, por ejemplo si acabas de setear la base de datos usando el script, asegúrate que puedes hacer todas las consultas CRUD sobre las tablas; cuando enchufes Express a tu base de datos, prueba todos los endpoints.
- Las consultas SQL en services deben estar parametrizadas (evitar SQL injection).
- Escribir unit tests usando supertest.
- En Github, no subir .env con credenciales; sólo subir .env.example.

### Alcance funcional mínimo

**Entidades:**
- authors: id, name, email, bio, created_at
- posts: id, author_id (FK → users.id), title, content, published, created_at

Nota de implementación: la entidad de usuarios se llama `authors`, por lo que la FK referencia `authors.id`.

**Endpoints (REST):**
- GET /authors - listar usuarios
- GET /authors/:id - detalle de usuario
- POST /authors - crear usuario
- PUT /authors/:id - actualizar usuario
- DELETE /authors/:id - eliminar usuario
- GET /posts - listar posts
- GET /posts/:id - detalle post
- GET /posts/author/:authorId - posts con detalle de su author
- POST /posts - crear post
- PUT /posts/:id - actualizar post
- DELETE /posts/:id - eliminar post

**Validaciones:**
- name no vacío para authors
- email único en authors
- title, content, y author_id no vacíos para posts
- Respuestas con códigos HTTP adecuados (200/201/204/400/404/500)

## Extra credit

**Extiende tu API agregando una nueva entidad comments, asociada a posts y authors.**

Tu desafío extra consiste en:

- Diseñar e implementar una nueva tabla comments en PostgreSQL con sus claves foráneas correspondientes.
- Incorporar endpoints REST para crear y listar comentarios.
- Mantener coherencia con la arquitectura actual (services, routes, middlewares).
- Asegurar integridad referencial y comportamiento adecuado ante eliminaciones (por ejemplo, borrado en cascada o manejo de valores nulos).
- Desplegar los cambios en Railway como parte de la aplicación productiva.

## Entregable final

El entregable debe ser un repositorio en GitHub con la siguiente estructura organizada:

**Desarrollo**
- Código fuente (estructura clara).
- Scripts SQL (setup + seed).
- .env.example y README con pasos para ejecutar local y desplegar.
- Tests unitarios mínimos y comando para ejecutarlos.
- Archivo OpenAPI (YAML/JSON).

**Documentación**
- README con descripción del proyecto.
- Requisitos y pasos para ejecutar local (instalar dependencias, ejecutar setup SQL, ejemplo de .env).
- Cómo ejecutar tests.
- Cómo ejecutar la documentación OpenAPI (o link si usan Swagger UI).
- Breve guía de deployment en Railway, env variables, internal URL, public URL.
- Registro del uso de AI en el proyecto.

**Entregable final:** Enlace con el repositorio de GitHub.

### Rúbrica de corrección

En [este archivo](https://docs.google.com/spreadsheets/d/1MO95i42bkyBen-NB7eEf90GJ1wjqGXKwbo1Off5IoJA/edit?usp=sharing) podrás ver las rúbricas de corrección para el Proyecto Integrador del Módulo 2.
