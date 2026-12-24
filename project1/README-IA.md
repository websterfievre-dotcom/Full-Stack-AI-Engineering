# Documentación de uso de IA

Este proyecto se desarrolló con asistencia de **Claude Code** (Anthropic). A continuación, el registro de los prompts usados durante la sesión y el resultado de cada uno, en orden cronológico.



## 1. Cambio de interacción: un clic copia, doble clic bloquea

**Prompt:**
> "cuando hago doble click quiero bloquear un card para su color no cambia cuando hago solo un click hay que copiar el color implementa"

**Resultado:** se rediseñó la interacción en `index.js`:
- Se eliminó el botón de candado independiente.
- Un clic sobre el color dispara `copiarHex()` después de un pequeño retardo (300ms).
- Si llega un segundo clic dentro de ese retardo (doble clic), se cancela la copia y se alterna el bloqueo (`alternarBloqueo()`), con su propio toast ("Color bloqueado" / "Color desbloqueado").
- Se agregó equivalente de teclado: `Enter` copia, `Shift+Enter` bloquea/desbloquea, para no perder accesibilidad al sacar el botón dedicado.
- Se actualizó el texto de ayuda en `index.html` y el indicador visual (🔒) pasó de botón a badge decorativo (`aria-hidden`).

Capturas:

| Doble clic bloquea | Clic simple copia | Generar conservando el bloqueado |
|---|---|---|
| ![Color bloqueado](Documentación/capturas/03-color-bloqueado-toast.png) | ![Copiar HEX](Documentación/capturas/04-copiar-hex-toast.png) | ![Generar con bloqueado](Documentación/capturas/05-generar-con-bloqueado.png) |

## 2. Documentación

**Prompt:**
> "crea esso ahora: Documentación — README.md con instrucciones de uso, decisiones técnicas y pasos para ejecutar y desplegar la aplicación. Carpeta con capturas o GIF... otro Readme como documentación del uso de la IA, incluyendo los prompts utilizados y sus resultados (con capturas)."

**Resultado:** este documento, más `Documentación/README.md` y la carpeta `Documentación/capturas/` con 7 screenshots tomados automáticamente (Playwright headless) recorriendo el flujo principal: estado inicial → generar 9 colores → bloquear → copiar → regenerar conservando el bloqueado → guardar → ver guardadas.

![Estado inicial](Documentación/capturas/01-estado-inicial.png)

## Notas sobre el proceso

- Las capturas no son mockups: se generaron ejecutando la app real en un navegador headless y haciendo clic/doble clic/escribiendo como lo haría un usuario, para verificar que cada función descrita realmente ocurre.

