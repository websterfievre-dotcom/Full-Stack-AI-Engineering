# Project 4 — Gestor estratégico de tareas

SPA de gestión de tareas con **React, TypeScript, Firebase Authentication, Cloud Firestore, AWS SES y Vercel Functions**.

## Ejecutar en Windows

1. Abre la carpeta `project4` en VS Code.
2. Instala dependencias:

   ```powershell
   npm ci
   ```

3. Abre **.env** (se crea automáticamente en la instalación; también puedes ejecutar `npm run setup:env`). Completa las variables VITE_FIREBASE_* desde la configuración de tu aplicación web Firebase. Activa Email/Password (y Google si lo deseas), crea Firestore y publica las reglas de `firestore.rules` en tu proyecto de prueba.
4. Ejecuta:

   ```powershell
   npm run dev
   ```

   Abre http://localhost:5173. Puedes registrar una cuenta de prueba, crear tareas, editarlas, completarlas y eliminarlas.

5. Para probar el envío real por correo, configura además las variables de Firebase Admin y AWS SES (ver [documentación](Documentación/README.md)) y ejecuta `npm run dev:full` para usar Vercel Dev. Verifica el email de tu cuenta Firebase, luego pulsa **Send summary by email**.

**No necesitas OpenAI API key.** El uso de IA fue durante el desarrollo. Nunca subas .env o credenciales reales.

## Funcionalidades

- Registro, inicio/cierre de sesión, rutas protegidas.
- CRUD en tiempo real por usuario, título y descripción, filtros de estado y manejo de errores.
- Resumen de todas las tareas por AWS SES, exclusivamente al email verificado del usuario autenticado.
- Firestore Security Rules para evitar acceso a tareas ajenas y cambios de propietario.

## Tests

```powershell
npm test
npm run build
```

Las pruebas normales simulan Firebase y SES y no envían correos reales. Para ejecutar pruebas de reglas mediante el emulador Firestore, consulta las instrucciones de la documentación.

- [Arquitectura, configuración y despliegue](Documentación/README.md)
- [Registro de IA](Documentación/AI.md)
- [Guía del PI](Documentación/Guia-del-PI.md)

**Demo original:** [Vercel](https://proyecto-m4-webster-fievre-3i38.vercel.app/). La revisión de este repositorio no está desplegada sobre la aplicación original; no se han probado autenticación, datos reales ni envío de correo en producción.

---

# Enunciado original — Módulo 4

## Gestor estratégico de tareas

### Contexto del proyecto y rol del estudiante

MateCode es una startup que desarrolla aplicaciones web para pequeñas empresas. En este caso, un cliente necesita una aplicación web para que sus empleados puedan gestionar tareas diarias de forma organizada, persistente y accesible desde cualquier dispositivo.

La empresa solicita una solución rápida, escalable y basada en servicios administrados (BaaS), por lo que se define el siguiente stack:

- Frontend con React + TypeScript.
- Backend as a Service con Firebase (Auth + Firestore).
- Notificaciones por email con AWS SES.
- Deploy en Vercel.
- Tests de componentes con Vitest y React Testing Library.

Como Desarrollador/a Full Stack Junior, tu rol será diseñar, implementar, testear y documentar una aplicación SPA funcional que permita:

- Registro y autenticación de usuarios.
- Gestión completa de tareas (CRUD).
- Persistencia en la nube por usuario.
- Envío de notificaciones por email.
- Deploy público accesible vía URL.

Deberás aplicar buenas prácticas de arquitectura, tipado, testing, seguridad y control de versiones profesional de código.

## Objetivos del Proyecto Integrador

- Utilizar herramientas de AI como apoyo al desarrollo, redactando prompts claros y documentando su uso, priorizando siempre la comprensión del código.
- Construir interfaces modulares utilizando JSX, componentes reutilizables, props y manejo de estado para organizar y comunicar datos entre componentes.
- Aplicar TypeScript para definir estructuras de datos claras y reducir errores durante el desarrollo.
- Diseñar interfaces responsive con enfoque mobile first e implementar navegación en aplicaciones SPA.
- Integrar formularios, autenticación de usuarios y operaciones CRUD con servicios como Firebase y Firestore.
- Buenas prácticas de desarrollo: aplicar testing, control de versiones con Git y despliegue de aplicaciones en entornos de producción.

## Consigna

### Detalle

Construir una aplicación web SPA de gestión de tareas con autenticación de usuarios, persistencia en la nube, envío de notificaciones por email y deploy en producción, aplicando buenas prácticas de arquitectura, tipado con TypeScript, testing y control de versiones.

### Alcance funcional mínimo

**Autenticación:**
- Registro con email y password y/o con Google.
- Login y logout.
- Protección de rutas privadas (no se debe permitir ver las tareas del usuario antes de que se registre y loguee).
- Manejo claro de errores de autenticación.

**Gestión de tareas (por usuario autenticado):**
- Crear tarea (título + descripción).
- Listar tareas del usuario.
- Editar tarea.
- Eliminar tarea.
- Marcar como completada.
- Persistencia en Firestore.
- Cada usuario solo puede ver sus propias tareas.

**Persistencia y sincronización:**
- Datos almacenados en Cloud Firestore.
- Filtrado por userId.
- Manejo de estados de carga y errores.
- Actualización automática de la UI tras operaciones CRUD.

**Email:**
- Permitir mandar un email con un resumen del estado de todas las tareas mediante un botón.
- La función debe usar AWS SES para enviar un email de confirmación.
- No se deben exponer secretos en el frontend.

**Testing:**
- Tests unitarios de funciones clave.
- Tests de componentes principales (ej: TodoForm, TodoList).
- Mock de servicios externos cuando corresponda.

**Deploy:**
- Deploy en Vercel.
- URL pública funcional.
- Variables de entorno configuradas correctamente.

**Seguridad:**
- Crear .env para desarrollo y .env.example sin data.
- Las credenciales de AWS deben manejarse como variables de entorno.
- Las credenciales de Firebase deben manejarse como variables de entorno.
- Añadir .env en el archivo .gitignore.
- Commits realizados excluyendo variables de entorno.

## Extra credit

1. Agregar filtros: mostrar tareas completadas, pendientes o todas.
2. Implementar drag & drop para reordenar tareas, puedes explorar librerías como dnd-kit.
3. Agregar fechas de vencimiento y ordenar por prioridad.

Estos extras no son obligatorios, pero pueden ayudarte a demostrar iniciativa y profundidad técnica.

## Entregable

**Desarrollo:**
- Código organizado por capas (components, pages, services, hooks, types, api).
- Commits semánticos y descriptivos.
- Aplicación desplegada en Vercel con autenticación funcional, CRUD completo persistente en Firestore, envío real de email mediante AWS SES y AWS SES invocado a través de Vercel Functions.

**Documentación: README con:**
- Descripción del proyecto.
- Decisiones arquitectónicas.
- Instrucciones de instalación.
- Variables de entorno necesarias.
- URL de producción.
- Flujo de envío de emails.
- Explica cómo integraste la IA en tu proceso de trabajo, en qué situaciones fue más efectiva y qué patrones o buenas prácticas descubriste a partir de su uso.

**Entregable final:** Enlace con el repositorio de GitHub.

### Estructura sugerida

```
project-root/
├── src/
│   ├── pages/       # Login, Register, Tasks
│   ├── components/  # TodoForm, TodoList
│   ├── features/    # auth, tasks
│   ├── services/    # Firebase/Auth/Firestore, API calls
│   ├── routes/      # Router + ProtectedRoute
│   ├── hooks/       # useAuth, useTasks
│   ├── types/
│   └── utils/
├── functions/       # Vercel Functions, email SES
├── tests/
├── .env             # Local, no se sube
├── .env.example
├── .gitignore
└── README.md
```

### Rúbrica de corrección

En [este archivo](https://docs.google.com/spreadsheets/d/1HABtdsKprSx9EwULd46lJO36gW2UrQouj8HCa35E2h0/edit?usp=drive_link) podrás ver las rúbricas de corrección para el Proyecto Integrador del Módulo.
