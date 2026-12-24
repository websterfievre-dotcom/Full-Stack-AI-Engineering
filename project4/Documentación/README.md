# Documentación técnica — Project 4

## Arquitectura

React SPA → Firebase Auth (sesión y token ID) → Firestore (CRUD y onSnapshot). El email tiene una ruta separada: React envía el token ID → Vercel Function → Firebase Admin verifica token y email → Firestore consulta las tareas del UID verificado → AWS SES envía el resumen a ese email.

- `src/components/`: ProtectedRoute, TodoForm, TodoList.
- `src/pages/`: Login, Register, Dashboard.
- `src/context/`: AuthContext, useAuth.
- `src/services/`: Firebase, sesión, tareas, email.
- `src/types/`: Task; `src/utils/`: validaciones y filtros.
- `api/send-email.ts`: integración con Firebase Admin y SES; `server/emailHandler.ts`: lógica comprobable de forma aislada.
- `firestore.rules`: reglas de Firestore; `firebase.json`: configuración del emulador.
- `tests/`: pruebas de la función de email, reglas y servicios; tests de componentes junto a sus archivos.

## Configuración

1. Instala Node.js 22+ y npm. Ejecuta `npm ci` en project4.
2. Crea un **proyecto Firebase de desarrollo**. Activa Authentication → Sign-in method → Email/password y Google (opcional). Crea una aplicación web y copia su configuración a VITE_FIREBASE_* en .env. Crea Firestore Database.
3. En Firestore → Rules, copia el contenido de `firestore.rules` y publica en tu proyecto de desarrollo. No utilices reglas de modo test.
4. `npm run dev` inicia sólo el frontend. Para email, sigue los pasos siguientes.

## Variables de entorno

`npm ci` crea .env a partir de .env.example sin sobrescribir un archivo existente. El archivo real queda ignorado por Git.

**Frontend Firebase** (configuración pública de la app, no es una credencial de administrador): VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID.

**Servidor únicamente** (nunca usar VITE_): FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY (del Admin SDK de tu propio proyecto Firebase), AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, SES_FROM_EMAIL. Si copias la clave privada PEM en .env, usa comillas dobles y los saltos `\n` del JSON de la cuenta de servicio. Protege y rota las credenciales como corresponda.

## Modelo y seguridad

Una tarea: id, userId, title, description, completed, createdAt, updatedAt. Description puede estar ausente en documentos antiguos. El título no puede estar vacío; máximo 120 caracteres; descripción máximo 1.000. Firestore filtra por userId y sus reglas verifican el propietario en cada operación. Los clientes no pueden cambiar userId ni createdAt, ni acceder a la colección interna _emailLimits. El frontend por sí solo no es un control de autorización.

## Flujo de email (AWS SES)

En AWS SES, verifica la identidad de envío, selecciona región y crea una credencial IAM de mínimo privilegio (sólo ses:SendEmail y la identidad autorizada). Configura SES_FROM_EMAIL en servidor. Si SES está en sandbox, también verifica cada destinatario; no uses un destinatario fijo ni cambies el correo del usuario para evitar la restricción. [AWS SES sandbox](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).

Inicia `npm run dev:full` (Vercel Dev), registra o autentica una cuenta de prueba. Si no está verificada, solicita un correo de verificación desde el dashboard; verifica el enlace y pulsa Refresh verification. Después, Send summary by email.

La función verifica un token Firebase legítimo y no revocado; sólo acepta email_verified. No acepta del cliente un destinatario, asunto o contenido personalizado. El UID verificado controla la consulta Admin SDK; se reserva una cuota de 1 solicitud por minuto y 5 por día UTC, mediante transacción. La cuota también cuenta un intento fallido para limitar abuso. Hay un máximo de 500 tareas/250.000 caracteres por envío. SES confirma aceptación, no entrega final. No se registran tokens ni contenido de tareas.

Referencia: [Firebase ID token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens) y [Firestore field rules](https://firebase.google.com/docs/firestore/security/rules-fields).

## Pruebas

`npm test` ejecuta unit tests y tests de componentes, con mocks. `npm run build` verifica tipado y genera el frontend.

Pruebas de reglas Firestore (Java y Firebase CLI necesarios): desde project4 ejecuta:

```powershell
npx firebase-tools emulators:exec --only firestore --project demo-task4 "npm run test:rules"
```

El prefijo demo usa el emulador local, no una base de producción. La prueba simula dos usuarios y un visitante sin sesión, comprueba que sólo el propietario puede leer/modificar/borrar, impide transferir propiedad y protege la cuota.

## Despliegue en Vercel

Importa Full-Stack-AI-Engineering → main → Root Directory `project4` → preset Vite → npm run build → dist. Configura todas las variables en Settings → Environment Variables. Configura reglas en Firestore y dominios autorizados de Firebase Auth (incluido el dominio de Vercel). Verifica el remitente y destinatario si SES está en sandbox. Prueba cuentas sintéticas; no uses datos personales reales durante las pruebas. Antes de publicar, comprueba las cuotas de SES y las reglas.

La [demo original](https://proyecto-m4-webster-fievre-3i38.vercel.app/) responde en su URL; esta revisión no se ha desplegado. No se enviaron emails reales. No se republicaron las capturas antiguas con direcciones de correo o datos de cuenta.

## Uso de IA

[Registro de IA](AI.md), [guía original](Guia-del-PI.md).

## Verificación de diciembre de 2026

- 26 tests unitarios/de componentes aprobados (Firebase y SES simulados).
- 1 prueba integral de reglas aprobada contra el emulador Firestore, con casos de acceso anónimo, entre usuarios, propiedad inmutable, consulta filtrada y colección privada de límites.
- Build TypeScript + Vite exitoso.
- Se comprobó HTTP 200 de la demo original de Vercel, sin acceder a cuentas ni enviar correo. No se ha publicado la revisión en Vercel. Configura y prueba con tus credenciales y una cuenta de prueba antes de considerar el flujo de correo verificado en producción.
