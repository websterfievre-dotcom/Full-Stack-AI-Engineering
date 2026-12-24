# Documentación técnica — AI-Driven E-Commerce

## Arquitectura y decisiones

React 18 + TypeScript + Router + Tailwind.
- `src/pages`: catálogo, autenticación, carrito, checkout, órdenes y panel admin.
- `src/components`: UI reutilizable, formulario de producto, tarjetas y layouts.
- `src/contexts`: Auth, Products, Orders y Cart. Context API evita prop drilling; useReducer centraliza acciones de carrito.
- `src/services`: SDK cliente de Firebase y llamadas HTTP autenticadas a funciones.
- `api`: checkout, cambios de estado, presigned URL S3.
- `server`: Firebase Admin, transacciones de compra y validación de archivos.
- `firestore.rules`, `firestore.indexes.json`, `firebase.json`: autorización e índices.
- `tests` y tests cerca de componentes: lógica, hooks, UI y emulador.

Firestore conserva usuarios, productos, órdenes y carrito en `users/{uid}/cart/current`. Se carga el carrito al iniciar sesión, se guarda al modificarlo y se cambia de contexto por UID. Se sincroniza al guardar/cargar, no es una edición colaborativa en tiempo real.

## Configuración local (Firebase)

1. Instala Node.js 22+, npm y ejecuta `npm ci` dentro de project5. Se crea .env sin sobreescribir un archivo existente.
2. Crea un proyecto Firebase **de prueba**, una aplicación web y activa Authentication (Email/Password y Google opcional). Crea Firestore Database. Copia los valores VITE_FIREBASE_* de la configuración web a .env.
3. Publica las reglas de `firestore.rules` en tu proyecto y el índice de `firestore.indexes.json` para historial de órdenes por UID y fecha. Se puede usar Firebase CLI explícitamente seleccionado al proyecto de prueba.
4. Configura Firebase Admin en el servidor con FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL y FIREBASE_PRIVATE_KEY. Estas variables no empiezan con VITE_. Copia los valores de tu cuenta de servicio; representa los saltos PEM como \n entre comillas dobles. No subas la cuenta de servicio a Git.
5. Arranca `npm run dev:full` (Vercel Dev) para checkout y upload, o `npm run dev` para frontend únicamente. Registra tu cuenta de prueba. Para promover un admin, modifica el campo role del documento de ese UID mediante Firebase Console o ejecuta `scripts/setAdminRole.mjs` con credenciales y proyecto **de desarrollo** verificados. Nunca expongas la promoción por UI cliente.
6. Crea productos con stock inicial mediante admin; existe `scripts/seedProducts.mjs` como ejemplo (sólo ejecutarlo en proyecto de pruebas; agrega documentos). El seed establece stock 10.

## AWS S3 y presigned URL

Configura AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_S3_BUCKET_NAME en servidor. El permiso IAM del firmante debe limitarse a s3:PutObject para `products/*`. Configura CORS para el dominio de desarrollo/producción (PUT, Content-Type) y un mecanismo de lectura pública de imágenes de ese prefijo (por ejemplo CloudFront y PRODUCT_IMAGE_BASE_URL). No hagas público el bucket ni credenciales privadas; el origen de lectura de imágenes puede ser distinto al de escritura.

El navegador solicita POST /api/presigned-url con su token Firebase y el MIME y tamaño. El servidor comprueba token y rol admin, valida JPG/PNG/WebP y hasta 5 MB; firma una URL PUT con nombre aleatorio, content-type y longitud, por cinco minutos. Se realiza PUT directamente al bucket y se guarda solamente la URL de lectura en Firestore. No se confía en el nombre del archivo suministrado por el usuario. MIME declarado no equivale a inspección de contenido; en producción con archivos no confiables añade validación del archivo después de subirlo y una política de limpieza.

## Checkout y órdenes

La confirmación se simula; no existe integración de pago. El cliente envía IDs, cantidades enteras positivas, precio esperado y un UUID para reintentos. El servidor valida el token Firebase y toma el UID de ese token. Una transacción lee los productos, verifica stock, toma precios actuales y rechaza cambios de precio desde la revisión. Calcula total en centavos, crea una orden pendiente y reduce stock de forma atómica. Una repetición del UUID para el mismo usuario y artículos no vuelve a descontar.

Las reglas no permiten que el cliente cree órdenes directamente ni modifique stock. Admin modifica estados mediante /api/order-status. Transiciones: pending → processing/cancelled; processing → completed/cancelled. Cancelar devuelve stock de productos aún existentes una sola vez. No restaura un producto eliminado. Los estados finales no vuelven a abrirse. Los datos y órdenes históricos de una versión anterior no se migraron; prueba la revisión en un proyecto aislado.

## Testing

`npm test` ejecuta reducer, hooks, componentes, flujo de checkout, validación de entradas y función de firma con dependencias simuladas. `npm run build` verifica tipos y genera dist.

Para las reglas y transacciones reales en el emulador (requiere Java compatible con Firebase CLI):

```powershell
npx firebase-tools emulators:exec --only firestore --project demo-ecom5 "npm run test:rules"
```

La prueba usa proyecto demo, valida usuarios separados, reglas y carrito, precio del catálogo, descuento atómico, reintentos y reposición al cancelar. No ejecuta escrituras en el proyecto original.

## Deploy

En Vercel importa Full-Stack-AI-Engineering, main, Root Directory `project5`, preset Vite, salida dist. Configura todas las variables de .env.example en Settings → Environment Variables. Publica primero reglas e índices en Firebase; añade dominio autorizado en Auth; configura S3 CORS e IAM. Comprueba flujo cliente/admin con cuentas y productos sintéticos. La demo original sigue accesible, pero las correcciones no se desplegaron allí.

Referencias técnicas: [Firebase Admin token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [Firestore security rules](https://firebase.google.com/docs/firestore/security/rules-fields), [AWS S3 presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html).

## IA y defensa

[Bitácora de uso de IA](AI.md). Para la defensa, explica en particular la diferencia entre ocultar un botón de admin (frontend) y prohibir una escritura mediante reglas y verificación del token (servidor). Demuestra la transacción: stock inicial 5, compra 2, stock 3, reintento no reduce más, cancelación vuelve a 5.

## Verificación de diciembre de 2026

- 39 pruebas Vitest aprobadas, con mocks de Firebase, AWS y flujo checkout.
- 2 pruebas de integración aprobadas contra el emulador real de Firestore: roles, acceso cruzado, creación directa de órdenes bloqueada, precio y stock, repetición de UUID y cancelación.
- Firma AWS S3 comprobada localmente con una clave ficticia sin subir archivos: Content-Type y Content-Length forman parte de la firma.
- Build TypeScript y Vite aprobados. La demo anterior respondió HTTP 200 en la portada; no se inició sesión, se crearon órdenes ni se subieron imágenes reales.
