## Use of Artificial Intelligence

This project was developed with the assistance of an AI assistant (Claude) in a step-by-step mentoring workflow: the assistant explained concepts and proposed code, and each change was implemented, tested, and manually verified before moving forward. Below is a record of the most relevant prompts and decisions (trivial steps are omitted):

---

**Prompt used:** Step-by-step guidance to initialize a React + TypeScript project with Vite, configure Git, and review `.gitignore` before the first commit.

**What I learned:** The difference between a remote repository (GitHub) and a local repository (`git init`); `git init/add/commit` are local operations, while only `git push` requires network access; Vite's default `.gitignore` does not protect `.env` files.

**Decision I made:** Add `.env` and `.env.local` to `.gitignore` from the first milestone, before any real `.env` file existed, to avoid accidentally committing credentials later.

---

**Prompt used:** Guidance for enabling Firebase Authentication with the email/password provider, plus an explanation of the Observer pattern behind `onAuthStateChanged`.

**What I learned:** Firebase Authentication requiere activar explícitamente cada proveedor de login; el token de sesión se persiste en el navegador, por eso la sesión forvive a un refresh.

**Decision I made:** Use only the "Email/password" provider, without social login or MFA, to keep the project scope aligned with the defined requirements.

---

**Prompt used:** Design Firestore Security Rules so a user cannot read or modify another user's tasks, and verify them before building the CRUD.

**What I learned:** The difference between `resource.data` (existing data) and `request.resource.data` (data being written) in Firestore rules; how to use the Rules Playground to simulate requests with different UIDs without needing application code.

**Decision I made:** Explicitly verify, with two cross-user simulations (User A reading User B's data, and the owner reading their own), that data isolation worked before moving on to the CRUD — development did not proceed until both cases were confirmed.

---

**Prompt used:** Explain why React should not call AWS SES directly, and design the React → Vercel Function → AWS SES architecture.

**What I learned:** The difference between public environment variables (`VITE_...`, included in the browser bundle) and private ones (without a prefix, only available to serverless functions); and the principle of least privilege applied to AWS credentials (IAM permissions limited to SES instead of full account access).

**Decision I made:** Restrict the AWS IAM user to the `AmazonSESFullAccess` policy only, and keep email delivery limited to a verified address while the SES account remains in sandbox mode, documenting the limitation instead of trying to remove it outside the project scope.

---

**Prompt used:** Migrate task loading from `getDocs` (one-time query) to `onSnapshot` (real-time synchronization), and explain the risk of memory leaks if the subscription is not cancelled.

**What I learned:** The difference between requesting data once and subscribing to continuous changes; why the `useEffect` cleanup function is required to cancel active subscriptions when a component unmounts or its dependencies change.

**Decision I made:** Remove all manual "refresh data" calls after creating/editing/deleting tasks, allowing `onSnapshot` to update the UI automatically — reducing duplicate code and the chance of the UI becoming out of sync with Firestore.

---

**Prompt used:** Configure tests with Vitest + React Testing Library, including mocked Firebase calls with `vi.mock`.

**What I learned:** Why tests should not call real external services (slowness, network dependency, and non-deterministic side effects such as creating real users); how `vi.mock` replaces an entire module during a test; and the difference between `mockResolvedValue` (success) and `mockRejectedValueOnce` (error for a single case).

**Decision I made:** Write at least one error-case test for each tested component (not only the happy path), verifying that error messages are displayed correctly when Firebase rejects an operation.


## Revisión de diciembre de 2026

**Prompt:** el estudiante proporcionó la consigna, código original, guía y rúbrica del módulo 4 para incorporarlos a project4.

**Resultado:** ChatGPT comparó la solución original y los requisitos. Se conservó React/TypeScript, Firebase y SES. Se corrigieron el modelo de tareas (descripción), validación y estados de UI, se añadieron filtros, componentes separados y pruebas. La función SES ahora verifica el ID token de Firebase, consulta únicamente las tareas del UID autenticado y envía el resumen sólo al email verificado de esa cuenta, con una cuota persistente. Firestore impide cambios de propietario. Las verificaciones locales usan servicios simulados, no se enviaron emails reales ni se tocaron datos existentes. Se omitieron capturas antiguas con direcciones de email y datos de cuenta.
