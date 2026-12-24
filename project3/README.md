# Project 3 — Chat with Your Favorite Character

Single Page Application para conversar con personajes ficticios usando **Google Gemini AI**, HTML, CSS, JavaScript, History API, Vercel Functions y Vitest.

## Ejecutar en Windows

1. Abre `project3` en VS Code.
2. Instala las dependencias:

   ```powershell
   npm ci
   ```

3. Abre **.env** (se crea automáticamente al instalar; también puedes usar `npm run setup:env`). Coloca tu clave de [Google AI Studio](https://aistudio.google.com/apikey):

   ```dotenv
   GEMINI_API_KEY=tu_clave
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```

4. Inicia la aplicación:

   ```powershell
   npm run dev
   ```

5. Abre **http://localhost:3000**, elige un personaje y envía un mensaje.

También puedes usar el flujo de la consigna con `npm run local` (Vercel Dev; puede pedir acceso a Vercel). No necesitas una API key de OpenAI para este ejercicio. Nunca subas tu archivo .env.

## Personajes

| Personaje | Personalidad |
|---|---|
| Yoda | Sabio, filosófico, estilo de habla peculiar |
| Tony Stark | Ingenioso, sarcástico y seguro |
| Hermione Granger | Estudiosa, curiosa y articulada |

Es una experiencia ficticia de IA, no una conversación con personas reales. Los mensajes recientes se envían a Gemini y el historial se guarda por personaje en tu navegador. Puedes borrarlo.

## Funcionalidades

- Home, Chat y About sin recargar la página, History API y back/forward.
- Chat responsive, indicador de escritura, manejo de error, scroll y timestamps.
- Tres personajes con prompts distintos, seleccionados por el servidor.
- Historial en localStorage, borrado e indicador de historial, modo claro/oscuro y copia de respuestas.
- API key utilizada exclusivamente en la función de servidor.

## Pruebas

```powershell
npm test
```

Las pruebas no llaman a Gemini ni requieren una clave. La prueba de navegador opcional está descrita en la [documentación técnica](Documentación/README.md). Prueba una conversación real después de configurar tu propia clave.

- [Documentación de arquitectura, instalación y despliegue](Documentación/README.md)
- [Registro del uso de IA](Documentación/AI.md)
- [Guía de desarrollo del PI](Documentación/Guia-del-PI.md)

**Demo original:** [Vercel](https://proyecto-m3-webster-fievre.vercel.app/). El frontend original responde; esta revisión se probó localmente y no se ha desplegado sobre la aplicación original.

---

# Enunciado original — Módulo 3

## Contexto del proyecto y rol del estudiante

**Chatea con tu personaje favorito**

Eres desarrollador/a frontend junior en ComicSansCon, una agencia digital especializada en experiencias interactivas para fans de videojuegos, películas y series de televisión.

El equipo de producto quiere lanzar una prueba de concepto (POC) de una aplicación web donde los usuarios puedan chatear con personajes ficticios usando inteligencia artificial. Tu tarea es crear una Single Page Application responsive que permita a los usuarios tener conversaciones naturales con un personaje conocido de alguna franquicia popular de tu elección, integrando una API de AI de forma segura mediante Vercel Functions, implementando routing básico, y desplegando la aplicación funcional en Vercel para que el equipo de producto pueda mostrarla a stakeholders y decidir si quieren ampliar o no el proyecto.

## Objetivos del Proyecto Integrador

- Diseñar interfaces responsive usando mobile-first, Flexbox/Grid y media queries. Crear la interfaz del chat con diferenciación visual entre mensajes y estados apropiados.
- Implementar SPA usando History API para navegación sin recargas. Estructurar la aplicación con vistas (Home, Chat, About) que se renderizan dinámicamente según la ruta.
- Dominar Promises y async/await para operaciones asíncronas. Utilizar Fetch API manejando errores y mostrando estados de carga con estilos CSS.
- Navegar estructuras JSON y transformar datos de APIs. Separar responsabilidades en funciones de fetching, transformación/parseo y renderizado.
- Aplicar técnicas de prompting efectivo proporcionando contexto relevante. Utilizar AI como herramienta de aprendizaje desarrollando criterio para evaluar sugerencias.
- Conectar con APIs de AI comprendiendo estructura de peticiones (roles, mensajes) y diseñando system prompts efectivos. Entender conceptos como tokens, temperature y rate limiting.
- Comprender por qué no exponer API keys en frontend. Implementar Vercel Serverless Functions como proxy seguro usando variables de entorno local y en producción.
- Escribir unit tests con Vitest y mockear fetch para tests sin red. Desplegar en Vercel conectando GitHub, configurando variables de entorno y verificando funcionamiento completo en producción.

## Consigna

### Detalle

Crear una Single Page Application que permita a usuarios chatear con un personaje ficticio usando Google Gemini AI. La aplicación debe tener una interfaz responsive que sea mobile-first, es decir, debe verse en celular; Implementar routing básico (Home, Chat, About), y conectarse a Gemini AI de forma segura mediante Vercel Functions para no exponer la API key. La aplicación se desplegará en Vercel con tests unitarios implementados.

### Buenas prácticas y recomendaciones

- Elegir un personaje que sea interesante y que tenga personalidad distintiva (puede ser de películas, series, libros, videojuegos, etc.).
- El system/context prompt es crucial: define cómo habla el personaje, qué sabe, qué limitaciones tiene, y que debe dar respuestas cortas apropiadas para chat.
- Probar el chat extensivamente: la AI debe mantener contexto de la conversación, responder en el tono del personaje, y manejar diferentes tipos de preguntas.
- No exponer nunca la API key en el código del cliente.
- Testear la aplicación en diferentes tamaños usando DevTools del navegador.
- El historial de conversación se mantiene solo durante la sesión (mientras no se recargue la aplicación).
- Usar console.log para debuggear pero eliminarlos o comentarlos antes de desplegar.
- Verificar que el deployment en Vercel funciona correctamente incluyendo las serverless functions.

### Alcance funcional mínimo

**Vistas/Rutas:**
- /home: Página de bienvenida con descripción del personaje y botón para empezar a chatear.
- /chat: Interfaz de chat donde se desarrolla la conversación.
- /about: Información sobre el proyecto y el personaje elegido.

**Funcionalidad del Chat:**
- Diferenciación visual clara entre mensajes del usuario y mensajes del personaje.
- Input para escribir mensajes con botón de enviar.
- Estado de "escribiendo..." mientras el AI genera respuesta.
- Manejo de errores si la petición a la api de AI falla.
- Historial de conversación mantenido durante la sesión (mientras no se recargue la aplicación).
- Scroll automático al último mensaje al recibir respuestas.

**Integración con AI:**
- System/Context prompt bien diseñado que define la personalidad del personaje.
- Respuestas del AI parseadas y mostradas correctamente.
- Manejo apropiado de errores de la API.

**Routing (SPA):**
- Navegación entre vistas sin recargar la página.
- URLs que reflejan la vista actual (/home, /chat, /about).
- Funcionalidad correcta de botones back/forward del navegador.
- Links de navegación que usan History API.

**Responsive Design:**
- Diseño mobile-first para celulares que se adapta a tablets y desktop.
- Media queries apropiadas para los breakpoints escogidos.
- Interfaz usable en móviles, tablets y desktop (escoger 3 tamaños).

## Extra credit

1. Persistencia del historial con localStorage: guardar el historial de conversación en localStorage, cargar conversaciones anteriores cuando se recarga la aplicación, agregar botón para borrar historial que limpie localStorage y mostrar indicador visual de cuándo hay historial guardado.
2. Selección de múltiples personajes: crear una vista de galería de personajes con al menos 3 personajes diferentes, permitir elección, cada personaje debe tener su propio system/context prompt único y tarjetas atractivas.
3. Funcionalidades adicionales: agregar timestamps, indicador de escritura animado, Enter para enviar además del botón, copiar respuestas del AI al portapapeles y modo oscuro/claro con toggle.

Implementa una, dos, o las tres opciones según tu interés y disponibilidad. Puedes escoger la que más te llame la atención.

## Entregable Final

**Desarrollo**
- Código fuente (estructura clara).
- Serverless functions funcionando.
- .env.example con las variables necesarias (sin valores reales).
- Al menos 4 tests unitarios con Vitest.
- URL pública de la aplicación desplegada en Vercel.

**Documentación**
- README con descripción del personaje elegido.
- Requisitos y pasos para ejecutar local (instalar dependencias, configurar .env, ejecutar con vercel dev).
- Cómo ejecutar tests.
- Cómo desplegar a Vercel.
- Capturas de pantalla de la aplicación funcionando.
- Link a la aplicación desplegada.
- Registro del uso de AI en el proyecto.

**Entregable final:** Enlace con el repositorio de GitHub.

### Estructura sugerida del proyecto (simple)

- /api/functions.js (Vercel Serverless Function)
- /src/index.html, styles.css, app.js (lógica principal, routing), chat.js (lógica específica del chat), utils.js (funciones de transformación de datos)
- /tests/utils.test.js, app.test.js
- .env.example, .gitignore, README.md, package.json

### Rúbrica de corrección

En [este archivo](https://docs.google.com/spreadsheets/d/12bw-cgZ6TNJlcDAtLgHqFZEAL3OEHBlxALtX02ciNh0/edit?usp=drive_link) podrás ver las rúbricas de corrección para el Proyecto Integrador del Módulo.
