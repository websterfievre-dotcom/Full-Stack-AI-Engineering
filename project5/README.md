# Project 5 — AI-Driven E-Commerce (Patagonix Tech)

Aplicación SPA de e-commerce con **React 18, TypeScript, Vite, Context API/useReducer, Firebase Authentication, Firestore, AWS S3 y Vercel Functions**. Checkout simulado: no se procesan pagos reales.

## Ejecutar en Windows

1. Abre `project5` en VS Code.
2. Ejecuta:

   ```powershell
   npm ci
   ```

3. Abre **.env** (se crea durante la instalación; también `npm run setup:env`). Añade la configuración web de tu proyecto Firebase; configura Authentication y Firestore, y publica `firestore.rules` e índices. Completa las variables privadas de Firebase Admin y AWS para las funciones de servidor.
4. Inicia:

   ```powershell
   npm run dev:full
   ```

   Esto ejecuta Vercel Dev con las funciones de checkout y S3. Si sólo quieres estudiar el frontend: `npm run dev` (funciones serverless no disponibles). Sigue la [guía de configuración](Documentación/README.md).

5. Registra un cliente de prueba, agrega productos al carrito y confirma una orden. Para el administrador, usa el procedimiento documentado; los usuarios no pueden asignarse el rol admin.

No necesitas OpenAI/Gemini API key: la IA se utilizó como apoyo durante el desarrollo, no como funcionalidad obligatoria del producto.

## Funciones

- Catálogo, búsqueda con debounce, categoría, detalles de producto.
- Carrito Context/useReducer con persistencia aislada por usuario.
- Registro, login y Google; rutas privadas y roles.
- Checkout con precio y stock calculados en el servidor; orden e inventario en transacción.
- Historial de órdenes; gestión admin de productos, imágenes y estados.
- Presigned URLs S3 sólo para administradores.

## Tests

```powershell
npm test
npm run build
```

Las pruebas estándar usan mocks; consulta la [documentación](Documentación/README.md) para ejecutar las pruebas de Firestore con su emulador.

- [Arquitectura, configuración AWS/Firebase y deploy](Documentación/README.md)
- [Bitácora de IA (más de cinco entradas)](Documentación/AI.md)
- [Guía del PI](Documentación/Guia-del-PI.md)
- [Presentación original](https://docs.google.com/presentation/d/1h3W1gGomn3kFodQhsRLR_rYeGwmyrspTEkvheAwUU5U/edit?usp=drive_link)

**Demo original:** [Vercel](https://ecommerce-front-puce.vercel.app). La revisión de seguridad no se ha desplegado sobre esa demo; no se utilizaron cuentas, órdenes ni imágenes reales para las pruebas. No uses datos reales en la versión anterior.

## Bitácora de revisión con IA

| Momento | Uso | Decisión |
|---|---|---|
| Planificación | Revisión de la estructura original | Conservar módulos React, Context y services. |
| Code review | Revisar reglas de stock y órdenes | Eliminar escrituras directas de clientes y usar serverless. |
| Decisión técnica | Revisar precios y reintentos | Validar catálogo y stock dentro de transacción, UUID idempotente. |
| Testing | Diseñar y ejecutar casos de reglas y checkout | Comprobar roles, aislamiento y operaciones atómicas en emulador. |
| Resolución de problemas | Revisar firma S3 y seed | Firma de MIME/tamaño, sólo admin, stock inicial explícito. |

Ver [bitácora completa](Documentación/AI.md) para el registro original y la revisión.

---

# Enunciado original — Módulo 5

## AI Driven E-Commerce

### Contexto del proyecto y rol del estudiante

**Patagonix Tech** es una software factory especializada en desarrollar aplicaciones web para clientes del sector retail. Un cliente del sector ha solicitado una plataforma de ecommerce que permita a sus usuarios finales comprar productos de manera online, con una experiencia moderna y funcionalidades de administración robustas.

### Requerimientos del cliente

El cliente solicita una solución escalable, mantenible y basada en servicios administrados (BaaS) para reducir costos de infraestructura y acelerar el timetomarket. La aplicación debe soportar dos tipos de usuarios:

- Clientes que navegan y compran productos.
- Administradores que gestionan el catálogo y las órdenes de compra.

### Stack técnico definido

- Frontend: React 18 + TypeScript + Vite para una SPA moderna y typesafe.
- Backend as a Service: Firebase (Authentication + Firestore) para autenticación y base de datos en tiempo real.
- Almacenamiento de archivos: AWS S3 para imágenes de productos con uploads seguros mediante presigned URLs.
- Backend serverless: Vercel Serverless Functions para lógica de backend sin servidor.
- Testing: Vitest + React Testing Library para garantizar calidad del código.
- Deploy: Vercel para deployment continuo y hosting escalable.

### Tu rol como Desarrollador/a

Serás responsable de diseñar, implementar, testear y documentar una aplicación SPA completamente funcional que permita:

- Registro y autenticación de usuarios con roles diferenciados (customer/admin).
- Gestión completa del catálogo de productos (CRUD) desde el panel de administración.
- Experiencia de compra fluida: navegación, filtrado, carrito y checkout (este último es simulado).
- Persistencia de datos en la nube por usuario (carrito, órdenes, perfil).
- Upload seguro de imágenes de productos a AWS S3.
- Gestión de órdenes con estados y seguimiento.
- Deploy público accesible vía URL con variables de entorno configuradas.

Deberás aplicar buenas prácticas de arquitectura (separación de responsabilidades en capas), tipado estricto con TypeScript, testing de componentes y lógica de negocio, seguridad (manejo de credenciales, roles de usuario), y control de versiones profesional con commits descriptivos. Además, utilizarás AI como herramienta de desarrollo para validar decisiones técnicas, generar tests y obtener code reviews.

## Objetivos del Proyecto Integrador

- **Uso de AI como herramienta de desarrollo:** mejora tu uso de AI (ChatGPT, Claude, Gemini) para acelerar el desarrollo. Aprende a formular prompts efectivos para planificar arquitectura de aplicaciones, solicitar code reviews detallados que identifiquen bugs y mejoras, validar decisiones técnicas antes de implementar, generar casos de test, explicar conceptos complejos (presigned URLs, CORS, IAM, Serverless Functions), validar flujos de negocio y descubrir patrones de diseño aplicables a tu código.
- **Arquitectura y organización:** diseñar aplicaciones React priorizando la lógica de negocio, de modo que las funcionalidades sean fáciles de ubicar. Como opción, se puede aplicar Screaming Architecture o una organización por features. En ambos casos, mantener una separación clara con módulos como pages, components, contexts, services, types y hooks, de forma que la estructura permita entender el propósito del proyecto (por ejemplo, un e-commerce) sin revisar el código en detalle.
- **TypeScript avanzado:** definir interfaces completas para entidades del negocio, usar tipos genéricos y aprovechar type safety.
- **Context API y useReducer:** gestionar estado global complejo con múltiples acciones y lógica centralizada.
- **Firebase:** implementar autenticación (email/password, Google), queries de Firestore con filtros, y gestión de roles de usuario.
- **AWS S3 y Serverless:** integrar almacenamiento de imágenes con S3, usar presigned URLs para uploads seguros, y crear Vercel Serverless Functions.
- **Testing:** escribir tests unitarios y de integración con Vitest y React Testing Library, mockear servicios externos.
- **Componentes reutilizables:** aplicar principios de responsabilidad única y crear componentes configurables con props avanzadas.
- **Diseño mobilefirst y estados de UI:** aplicar un diseño responsivo desde el inicio priorizando mobile.

## Consigna

### Detalle

Tu tarea es diseñar, desarrollar, testear y desplegar una Single Page Application (SPA) funcional utilizando React 18 + TypeScript + Vite, con Firebase como backend de autenticación y base de datos, AWS S3 para el almacenamiento de imágenes, y Vercel para el deploy y las funciones serverless.

La aplicación debe soportar dos tipos de usuarios:
- clientes, que navegan el catálogo, agregan productos al carrito y realizan compras;
- administradores, que gestionan productos y órdenes desde un panel protegido.

Durante el desarrollo, deberás utilizar herramientas de IA (Claude, ChatGPT, Gemini u otras) de forma estratégica para planificar la arquitectura, validar decisiones técnicas, solicitar code reviews, generar casos de test y resolver problemas.

Este proceso debe quedar documentado en una bitácora incluida en el README, con al menos 5 entradas que muestren evidencia real de cómo la IA te ayudó a aprender y tomar decisiones.

### Requerimientos funcionales

**Autenticación de usuarios**
- Registro con email/password o Google.
- Login y logout.
- Diferenciación de roles: customer y admin.
- Persistencia de sesión.

**Catálogo de productos**
- Listar productos desde Firestore.
- Filtrar por categoría.
- Búsqueda por nombre (con debounce).
- Ver detalle de producto.

**Carrito de compras**
- Agregar productos al carrito.
- Eliminar productos del carrito.
- Actualizar cantidad de productos.
- Calcular total automáticamente.
- Persistir carrito en Context.

**Checkout y órdenes**
- Flujo de checkout: revisar carrito y confirmar.
- Crear orden en Firestore con estados (pending, processing, completed, cancelled).
- Checkout de pago (solo simulación de pago, no es requisito usar ninguna pasarela de pago).
- Historial de órdenes del usuario.
- Ver detalle de órdenes pasadas.

**Panel de administración**
- CRUD completo de productos.
- Upload de imágenes a AWS S3.
- Ver todas las órdenes.
- Filtrar órdenes por estado.
- Cambiar estado de órdenes.
- Layout diferenciado del panel de cliente.

**Componentes y UI**
- Diseño mobilefirst, UI responsiva trabajando con firstmobile.
- Spinners o skeletons durante carga de datos.
- Mensajes cuando no hay productos, órdenes o items en carrito.
- Manejo visual de errores con mensajes claros.
- Componentes reutilizables con props tipadas y validación de formularios.

**Testing**
- Crear wrapper de providers para testear componentes que dependen de múltiples contexts.
- Testear custom hooks (useCart, useAuth) con renderHook de forma aislada.
- Testear cartReducer verificando que cada action produce el estado correcto.
- Tests de integración simulando flujos completos de usuario (agregar al carrito, checkout).
- Mockear Firebase y AWS SDK para que tests no dependan de servicios externos.
- Usar AI para generar casos de test y validar cobertura de casos edge.

**Deploy**
- Deploy en Vercel con integración continua desde GitHub.
- URL pública funcional y accesible.
- Variables de entorno configuradas correctamente en Vercel.
- Build de producción optimizado.
- Verificación de todos los flujos en producción.

**Seguridad**
- Crear .env para desarrollo local y .env.example sin valores reales.
- Las credenciales de Firebase (API keys, project ID) deben manejarse como variables de entorno.
- Las credenciales de AWS (Access Key ID, Secret Access Key) deben manejarse como variables de entorno en Vercel Functions.
- No exponer secretos en el frontend (las credenciales de AWS solo deben estar en el backend serverless).
- Añadir .env en el archivo .gitignore.
- Commits realizados excluyendo variables de entorno.
- Validación de roles de usuario en el frontend y queries de Firestore con reglas de seguridad.

### Tech Stack necesario

- Frontend: React 18, TypeScript, Vite, React Router, TailwindCSS, Context API.
- Backend/Servicios: Firebase Authentication, Firebase Firestore (NoSQL), AWS S3, Vercel Serverless Functions.
- Testing: Vitest y React Testing Library.
- Deployment: Vercel y GitHub.

### Extra credit

- Dashboard de Analytics: incluir métricas de ventas, productos más vendidos e ingresos usando gráficos (Recharts o Chart.js).
- Paginación de Productos: limit() y startAfter() en Firestore.
- Reviews y Ratings: permitir calificar y comentar productos, estructurar información y calcular promedios.

Estos extras no son obligatorios, pero pueden ayudarte a demostrar iniciativa y profundidad técnica.

## Entregable Final

Repositorio en GitHub.

**Desarrollo**
- Código organizado por capas (components, pages, contexts, services, hooks, types, api).
- Commits semánticos y descriptivos (ej: feat: add product filtering, fix: cart total calculation).

**Documentación**
- README profesional con descripción del proyecto y contexto del cliente.
- Decisiones arquitectónicas: por qué Context API + useReducer, por qué S3 para imágenes, estructura de carpetas.
- Instrucciones de instalación y configuración paso a paso.
- Variables de entorno necesarias (incluir .env.example en el repo).
- URL de producción desplegada en Vercel.
- Flujo de upload de imágenes a S3 con presigned URLs.
- Bitácora de uso de IA: tabla que documente al menos 5 momentos clave, mostrando cómo AI ayudó a aprender y tomar decisiones. Debe evidenciar planificación, code reviews, validación de decisiones técnicas, generación de tests y resolución de problemas.

**Aplicación desplegada en Vercel con**
- Autenticación funcional con Firebase (registro, login, logout, persistencia de sesión).
- CRUD completo de productos persistente en Firestore.
- Upload de imágenes a AWS S3 mediante presigned URLs generadas por Vercel Serverless Functions.
- Gestión de carrito de compras con Context API y useReducer.
- Flujo de checkout completo que crea órdenes en Firestore.
- Panel de administración con rutas protegidas por rol.
- Variables de entorno configuradas correctamente (Firebase config, AWS credentials).

### Presentación y defensa

Preparar presentación que incluya:
- Demostración en vivo del proyecto funcional.
- Explicación de las partes del proyecto (arquitectura, estructura de carpetas).
- Walkthrough de las partes más desafiantes.
- Aprendizajes obtenidos.
- Uso de la IA como asistente para tomar decisiones.
- Desafíos en el desarrollo del proyecto y su resolución.

### Rúbrica de corrección

En [este archivo](https://docs.google.com/spreadsheets/d/15EaaeFEroaDr1tTNWWKotbYv_pA4RiqK0BxOzb2No8g/edit?usp=drive_link) podrás ver las rúbricas de corrección para el Proyecto Integrador del Módulo.
