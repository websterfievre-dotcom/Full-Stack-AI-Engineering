# Documentación técnica

## Arquitectura

Browser → `src/engine/payload.js` → POST /api/chat → función Vercel → Google Gemini GenerateContent API → respuesta adaptada → DOM.

- `src/router.js`: History API; inicialización de rutas, navegación y popstate.
- `src/views/`: Home, Chat, About, NotFound.
- `src/characters.js`: personajes, personalidad y temperatura elegida.
- `src/storage.js`: historial separado por personaje, persistencia local y tolerancia a almacenamiento no disponible.
- `api/chat.js`: valida el cuerpo, selecciona en el servidor el prompt, modelo y límite, llama a Gemini y devuelve errores genéricos.
- `server/utils/`: funciones de validación, adaptación y respuesta.
- `scripts/build.mjs`: genera dist/ solo con recursos públicos.
- `scripts/dev.mjs`: servidor HTTP local que ejecuta el mismo handler de Vercel.
- `tests/`: Vitest con mocks de Fetch; prueba opcional de navegador.
- `.env.example`: plantilla sin secretos; se copia a .env solo si no existe.

## Configuración y ejecución

Consulta el [README principal](../README.md). Node.js 22 o superior. El flujo directo es `npm ci`, completar GEMINI_API_KEY dentro de .env y `npm run dev`. Para utilizar Vercel CLI, ejecuta `npm run local` (equivale a `npx vercel dev`).

El modelo predeterminado es `gemini-3.5-flash-lite`; la versión original usaba `gemini-2.5-flash`. [Google documenta esta sustitución](https://ai.google.dev/gemini-api/docs/deprecations#gemini-2.5-flash-models). El modelo sigue siendo configurable únicamente en el servidor. Consulta el [catálogo de Gemini](https://ai.google.dev/gemini-api/docs/models) para confirmar los modelos habilitados para tu cuenta.

## Decisiones de seguridad

- La solicitud del cliente contiene únicamente characterId y messages. El servidor calcula el prompt y limita la salida a 400 tokens.
- Máximo 10 mensajes recientes, 2.000 caracteres por mensaje. El historial completo permanece visible en el navegador; sólo la parte reciente se envía al proveedor para controlar tokens. Se combinan mensajes consecutivos del mismo rol para una secuencia válida.
- La API key se envía a Google desde el servidor en una cabecera, no se registra ni se devuelve. Errores del proveedor son genéricos.
- El HTML de los mensajes se escapa. El build no incluye .env ni módulos del servidor.
- El chat es ficticio, no solicita información privada. Historial local borrable.
- Esta es una POC educativa: antes de abrir el proxy al público con una clave de pago, habilitar autenticación o protección de deployment/rate limiting en Vercel y configurar cuotas en Gemini. Los límites por petición no equivalen a un control de gasto global.

## Tests y capturas

`npm test`: tests unitarios y del handler con Gemini simulado.
Para la prueba visual, desde project3 (inicia su propio servidor local de pruebas):
```powershell
py -m pip install playwright
py -m playwright install chromium
py tests/browser_flow.py
```

Las capturas originales de septiembre permanecen en [src/asset](../src/asset/). Las nuevas capturas se generan con la prueba de navegador, que intercepta las respuestas para no depender de credenciales ni consumir cuota de IA. El texto de prueba está claramente identificado.

## Despliegue en Vercel

1. Importa Full-Stack-AI-Engineering en Vercel, selecciona main y Root Directory `project3`.
2. Framework preset Other; Node.js 22+; Build Command `npm run build`; Output Directory `dist`.
3. Añade GEMINI_API_KEY y GEMINI_MODEL en Settings → Environment Variables. Nunca uses variables públicas para la clave.
4. Despliega, verifica /home, /chat, /about, back/forward y envía una pregunta de prueba. Confirma que el backend responde y que la clave no aparece en el navegador.
5. Verifica cuotas/límites de acceso antes de exponer públicamente las funciones.

[Demo histórica del proyecto original](https://proyecto-m3-webster-fievre.vercel.app/). No se modificó ese deployment ni se confirmó una llamada real a Gemini en la revisión. La integración se prueba con mocks hasta que el estudiante configure la clave.

## AI

[Registro del uso de IA](AI.md), [guía del curso](Guia-del-PI.md).

### Resultado de la revisión

- 67 tests de Vitest aprobados (13 archivos).
- Recorrido Chromium aprobado: 390, 768 y 1280 px, navegación, mensajes de prueba, historial al recargar, error 429, borrado, tema y back/forward. No se observó desbordamiento horizontal ni errores JS.
- [Home móvil](capturas/home-390.png), [tablet](capturas/home-768.png), [desktop](capturas/home-1280.png), [chat con respuesta simulada](capturas/chat-mocked.png).
- El build sirve únicamente los recursos públicos; la API real requiere una clave válida de Gemini.
