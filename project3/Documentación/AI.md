## About the Use of AI During Development

This project was built with assistance from Claude (Anthropic) as a
development copilot. Summary of the process:

- The AI was asked to generate the base SPA structure (Part 0 and
  Part 1 of the guide) with simple routing before integrating an AI provider.
- The AI provider was first tested with Gemini, temporarily migrated to
  OpenAI (because of API key availability), and later changed back to Gemini
  to align with what was taught in the course's `M3L7`. The
  `M3L7/resolution` architecture was used as a reference (generic payload in the frontend +
  provider-specific adapter in the backend), reproduced in
  `src/engine/` and `api/utils/`. Thanks to that separation, each provider change
  only required changes to `api/chat.js` and the adapter file
  (`api/utils/gemini.js`), without modifying the rest of the app.
- Decisions based on AI suggestions included choosing Yoda, Tony Stark, and
  Hermione Granger because they have very distinctive voices that are easy to capture
  in a short system prompt. Pure functions (`utils.js`, `characters.js`, `engine/`, `api/utils/`)
  were separated from code with side effects (DOM, localStorage, fetch, API calls)
  specifically to make Vitest testing possible with very little mocking.
- All generated code was reviewed and run locally (`npm test`
  and real API calls) before being considered valid.
# ProyectoM3_WebsterFievre

## Revisión de diciembre de 2026

**Prompt:** el estudiante compartió la consigna del módulo 3, sus capturas, guía, rúbrica y código original para incorporarlo en project3.

**Resultado:** ChatGPT mantuvo los personajes, el diseño y la SPA original. Revisó y endureció el proxy serverless: el modelo, prompt y límites se deciden en el servidor, se validan las entradas, la clave se transmite en cabecera a Google y no se exponen errores del proveedor. Se actualizó el modelo de Gemini, se agregó un build de recursos públicos (sin .env), mejoras de teclado, cancelación de la vista anterior, almacenamiento robusto, prueba de la función con Gemini simulado y captura de los tres anchos de pantalla. Las capturas y el código históricos pertenecen a la versión original.
