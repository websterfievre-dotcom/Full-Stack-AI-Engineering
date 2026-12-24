## AI-Assisted Development Log

The project requirements include documenting meaningful AI-assisted development moments. The goal of this section is to show how AI was used to understand problems, evaluate options, review code, improve tests, and make technical decisions rather than simply copying generated code.

| Area | Example Use | Learning / Decision |
|---|---|---|
| Planning | Broke the project into implementation phases | Followed a staged workflow so authentication, catalog, cart, orders, admin, cloud upload, security, testing, and deployment could be validated separately. |
| Code review | Reviewed TypeScript types and Context design | Improved understanding of domain types, reducer actions, payloads, and separation of responsibilities. |
| Technical decision | Compared client-side uploads with S3 presigned URLs | Chose server-generated presigned URLs so permanent AWS credentials remain server-side. |
| Testing | Reviewed reducer, hook, provider, and integration test cases | Learned to test behavior in isolation and mock Firebase/AWS dependencies. |
| Problem solving | Investigated Firestore permission errors and role rules | Strengthened Firestore rules to prevent role self-promotion and restrict admin order updates. |
| Stock validation | Used AI to review the checkout/order flow after project feedback and identify the risk of validating stock only in the UI | Moved stock validation into `createOrder` and used a Firestore transaction so stock is read at purchase time, insufficient stock cancels the operation, and stock reduction plus order creation happen atomically. |
| Concurrency review | Asked AI to evaluate what happens if two customers try to buy the last unit at the same time | Learned why a Firestore transaction is safer than separate reads/writes: Firestore retries on concurrent changes and prevents an order from being committed with stale stock. |


## Revisión de diciembre de 2026

**Prompt:** el estudiante compartió el enunciado, la rúbrica, guía y código original y pidió incorporarlos como project5.

| Área | Acción real de revisión | Decisión |
|---|---|---|
| Arquitectura | Se revisaron reducer, contexts y servicios originales | Se conservó React 18 y Context/useReducer; el carrito se aísla por UID y persiste en Firestore. |
| Code review | Se detectó que la regla permitía a cualquier cliente modificar stock y crear órdenes arbitrarias | Checkout y cambio de estado pasan por funciones autenticadas con Admin SDK. |
| Validación | Se compararon precios del carrito con el catálogo | El precio y stock se leen dentro de la transacción; se rechaza un precio cambiado y se reutiliza el identificador para reintentos. |
| Seguridad AWS | Se revisó la firma de URLs S3 | Sólo admin; tipo y tamaño limitados, clave aleatoria, expiración de cinco minutos; credenciales de servidor. |
| Testing | Se añadieron pruebas negativas y de flujo de checkout | Tests del cliente con mocks, lógica de negocio aislada y prueba de reglas/transacción con el emulador. |
| Resolución de problemas | Se revisó el seed y la cancelación | Stock inicial para productos de ejemplo; cancelación repone stock una sola vez si el producto existe. |
