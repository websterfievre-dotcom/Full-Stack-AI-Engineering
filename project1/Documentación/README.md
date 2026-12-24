# Colorfly Studio — Generador de Paletas de Colores

Aplicación web estática e interactiva para generar paletas de colores aleatorias a partir de un único botón principal. Proyecto del Módulo 1 (Fullstack).

## Capturas originales (junio de 2026)

Ver carpeta [`capturas/`](capturas) para el flujo completo. Algunas vistas:

| Paso | Captura |
|---|---|
| Estado inicial | ![Estado inicial](capturas/01-estado-inicial.png) |
| Paleta de 9 colores | ![Paleta de 9 colores](capturas/02-paleta-9-colores.png) |
| Doble clic bloquea un color (toast) | ![Color bloqueado](capturas/03-color-bloqueado-toast.png) |
| Clic simple copia el HEX (toast) | ![Copiar HEX](capturas/04-copiar-hex-toast.png) |
| Generar de nuevo con un color bloqueado | ![Generar con bloqueado](capturas/05-generar-con-bloqueado.png) |
| Guardar paleta (toast) | ![Guardar paleta](capturas/06-guardar-paleta-toast.png) |
| Sección "Paletas guardadas" | ![Paletas guardadas](capturas/07-paletas-guardadas.png) |

## Funcionalidades

### Obligatorias
- Botón "Generar paleta" que genera colores aleatorios.
- Selector de cantidad de colores: 6, 8 o 9.
- Cada color se genera en HSL y se convierte a HEX; el selector alterna la visualización entre HEX y HSL sin cambiar los colores.
- Render dinámico de la grilla según la cantidad elegida.
- Microfeedback visible: toast (`role="status"`, `aria-live="polite"`) en cada acción relevante (generar, copiar, bloquear/desbloquear, guardar, eliminar, cargar).
- HTML semántico: `header`, `nav`, `main`, `section`, `article`, `footer`.
- Accesibilidad básica: `label` asociado al `select`, foco visible (`:focus-visible` con halo de alto contraste) en todos los elementos interactivos, atajos de teclado (`Enter` copia, `Shift+Enter` bloquea/desbloquea).

### Extra credit
- **Bloqueo de colores**: doble clic sobre un color o botón de bloqueo lo bloquea (no cambia al generar una nueva paleta); un clic simple copia su HEX.
- **Guardado de paletas en `localStorage`** (clave `colorfly:paletas`), con sección "Guardadas" para reutilizarlas o eliminarlas.
- **Copiar HEX al portapapeles** al hacer clic sobre un color (`navigator.clipboard.writeText`).
- **Animaciones sutiles**: aparición de cada swatch al renderizar, elevación al pasar el mouse.
- Mejoras de UI: paleta de marca con variables CSS, tipografías Fredoka/Nunito.

## Estructura

```
index.html              Markup semántico (generador + paletas guardadas + toast)
styles.css              Estilos, variables de marca, animaciones, foco visible
index.js                Lógica: generación de color, render, bloqueo, copiado, localStorage
README-IA.md            Documentación del uso de la IA (prompts y resultados)
Documentación/
  README.md             Este archivo
  capturas/             Screenshots del flujo principal
```

`index.html`, `styles.css` e `index.js` se mantienen en la raíz del repositorio de la carpeta `project1`; GitHub Pages puede publicar toda la rama desde la raíz y servir esta carpeta en `/project1/`.

## Decisiones técnicas

- **Sin frameworks ni build step**: HTML/CSS/JS vanilla, para que el proyecto corra abriendo el archivo directamente o con cualquier servidor estático.
- **HSL → HEX**: los colores se generan en HSL (matiz aleatorio, saturación y luminosidad fijas para mantener una estética coherente; los códigos se muestran sobre una superficie neutra de alto contraste) y se convierten a HEX con una función propia (`hslToHex`), evitando dependencias externas.
- **Interacción accesible**: se conserva el temporizador de 300 ms para distinguir clic de doble clic, y se agrega un botón de bloqueo explícito con estado accesible y recuperación de foco.
- **Estado de la paleta en memoria** (`paletteState`): cada render conserva los colores bloqueados y solo regenera los que no lo están.
- **Persistencia simple con `localStorage`**: las paletas guardadas son solo un array de códigos HEX; no se persiste el estado de bloqueo porque no aplica al reutilizar una paleta guardada.

## Historial de commits (GitHub)

| Commit | Fecha | Mensaje |
|---|---|---|
| [`c8dc8dc`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/c8dc8dc) | 2026-06-22 19:20 | first commit |
| [`8683463`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/8683463) | 2026-06-22 21:35 | add new features |
| [`1d0ad9c`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/1d0ad9c) | 2026-06-22 21:52 | add readme |
| [`ce00c21`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/ce00c21) | 2026-06-24 22:38 | add new features |

Historial del repositorio original: https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commits/main

## Cómo ejecutar localmente

Abre `project1/index.html` con Live Server en VS Code o ejecuta desde `project1`:

```powershell
py -m http.server 8000
```

Visita http://localhost:8000. El navegador necesita HTTPS o localhost para el portapapeles. No hay instalación para la aplicación.

## Cómo desplegar en GitHub Pages

En el repositorio Full-Stack-AI-Engineering, ve a Settings → Pages → Deploy from a branch → main → / (root) → Save. Cuando termine, abre https://websterfievre-dotcom.github.io/Full-Stack-AI-Engineering/project1/. Comprueba que el sitio está disponible; esta URL depende de activar Pages.

La [demo original de junio de 2026](https://websterfever.github.io/ProyectoM1_WebsterFievre/) sigue siendo una referencia histórica; no representa las nuevas correcciones de esta revisión.

## Revisión de diciembre de 2026

- Selector HEX/HSL (la rúbrica requiere alternar formatos).
- Al recuperar paletas guardadas se reconstruye el HSL.
- Botón de bloqueo con foco visible, idioma español, título principal semántico, contraste mejorado y respeto a movimiento reducido.
- Manejo de datos inválidos o almacenamiento no disponible.
- Prueba automatizada de navegador en `tests/test_browser.py`; incluye tamaños, formato, bloqueo, copia, guardado, recuperación y diseño móvil.

### Evidencia de la revisión

Prueba automatizada ejecutada en Chromium: 6/8/9 colores, formato, generación, bloqueo, navegación por teclado, copia HEX, guardado, restauración, eliminación, almacenamiento inválido y ausencia de desbordamiento horizontal a 375 px. Sin errores JavaScript durante el recorrido.

- [Selector HSL](capturas/revision/01-formato-hsl.png)
- [Bloqueo y copia](capturas/revision/02-bloqueo-copia.png)
- [Paleta restaurada](capturas/revision/03-paleta-guardada.png)
- [Vista móvil](capturas/revision/04-mobile.png)
