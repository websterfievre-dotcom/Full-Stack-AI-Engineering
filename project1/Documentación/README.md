# Colorfly Studio — Generador de Paletas de Colores

Aplicación web estática e interactiva para generar paletas de colores aleatorias a partir de un único botón principal. Proyecto del Módulo 1 (Fullstack).

## Capturas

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
- Cada color se genera en HSL y se convierte a HEX; se muestra el código HEX (y el HSL) junto a cada swatch.
- Render dinámico de la grilla según la cantidad elegida.
- Microfeedback visible: toast (`role="status"`, `aria-live="polite"`) en cada acción relevante (generar, copiar, bloquear/desbloquear, guardar, eliminar, cargar).
- HTML semántico: `header`, `nav`, `main`, `section`, `article`, `footer`.
- Accesibilidad básica: `label` asociado al `select`, foco visible (`:focus-visible` con halo de alto contraste) en todos los elementos interactivos, atajos de teclado (`Enter` copia, `Shift+Enter` bloquea/desbloquea).

### Extra credit
- **Bloqueo de colores**: doble clic sobre un color lo bloquea (no cambia al generar una nueva paleta); un clic simple copia su HEX.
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

`index.html`, `styles.css` e `index.js` se mantienen en la raíz del repositorio porque GitHub Pages (modo "Deploy from a branch") solo publica desde la raíz o desde `/docs`.

## Decisiones técnicas

- **Sin frameworks ni build step**: HTML/CSS/JS vanilla, para que el proyecto corra abriendo el archivo directamente o con cualquier servidor estático.
- **HSL → HEX**: los colores se generan en HSL (matiz aleatorio, saturación y luminosidad fijas para que todos los colores tengan buen contraste) y se convierten a HEX con una función propia (`hslToHex`), evitando dependencias externas.
- **Un único listener para copiar/bloquear**: en vez de un botón de candado separado, el mismo color usa un pequeño temporizador (300ms) para distinguir clic simple (copiar) de doble clic (bloquear), evitando que un doble clic dispare la copia dos veces.
- **Estado de la paleta en memoria** (`paletteState`): cada render conserva los colores bloqueados y solo regenera los que no lo están.
- **Persistencia simple con `localStorage`**: las paletas guardadas son solo un array de códigos HEX; no se persiste el estado de bloqueo porque no aplica al reutilizar una paleta guardada.

## Historial de commits (GitHub)

| Commit | Fecha | Mensaje |
|---|---|---|
| [`c8dc8dc`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/c8dc8dc) | 2026-06-22 19:20 | first commit |
| [`8683463`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/8683463) | 2026-06-22 21:35 | add new features |
| [`1d0ad9c`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/1d0ad9c) | 2026-06-22 21:52 | add readme |
| [`ce00c21`](https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commit/ce00c21) | 2026-06-24 22:38 | add new features |

Ver historial completo: https://github.com/WebsterFever/ProyectoM1_WebsterFievre/commits/main

## Cómo ejecutar localmente

No requiere instalación. Cualquiera de estas opciones funciona:

1. **Abrir directamente**: doble clic en `index.html` (protocolo `file://`). Todo funciona excepto que algunos navegadores restringen `navigator.clipboard` fuera de `https`/`localhost`; si el copiado al portapapeles no funciona, usar la opción 2.
2. **Servidor estático local** (recomendado):
   ```bash
   cd ProyectoM1_WebsterFievre
  
   ```
   con la extensión "Live Server" de VS Code.

## Cómo desplegar en GitHub Pages

1. Hacer push del contenido del repositorio (con `index.html` en la raíz) a GitHub (rama `main`).
2. En el repo: **Settings → Pages**.
3. En "Build and deployment" elegir **Deploy from a branch**, rama `main`, carpeta `/ (root)`.
4. Guardar y esperar 1-2 minutos; GitHub Pages publica la URL (`https://<usuario>.github.io/<repo>/`).
5. Verificar que la app cargue y funcione igual que en local (generar, bloquear, copiar, guardar).

**Demo en vivo:** https://websterfever.github.io/ProyectoM1_WebsterFievre/
