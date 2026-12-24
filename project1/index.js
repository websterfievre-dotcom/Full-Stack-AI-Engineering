const CLAVE_GUARDADAS = "colorfly:paletas";

let paletteState = [];

function hslToHex(h, s, l) {
  l = l / 100;

  const a = (s * Math.min(l, 1 - l)) / 100;

  const f = function (n) {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);

    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };

  return "#" + f(0) + f(8) + f(4);
}

function generarColor() {
  const h = Math.floor(Math.random() * 360);

  return {
    hsl: `hsl(${h}, 70%, 60%)`,
    hex: hslToHex(h, 70, 60),
  };
}

// Convierte los códigos de las paletas guardadas en HSL.
function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h = (h * 60 + 360) % 360;
  }
  return `hsl(${Math.round(h) % 360}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

/* TOAST (microfeedback) */

const toast = document.getElementById("toast");
let toastTimeout = null;

function mostrarToast(mensaje) {
  if (!toast) return;

  toast.textContent = mensaje;
  toast.classList.add("toast--visible");

  if (toastTimeout) clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove("toast--visible");
  }, 2200);
}

/* PORTAPAPELES */

function copiarHex(hex) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(hex)
      .then(() => mostrarToast(`Copiado ${hex}`))
      .catch(() => mostrarToast("No se pudo copiar el color"));
  } else {
    mostrarToast("Tu navegador no permite copiar automáticamente");
  }
}

/* SWATCH */

function alternarBloqueo(indice, control = "copiar") {
  paletteState[indice].locked = !paletteState[indice].locked;
  mostrarToast(paletteState[indice].locked ? "Color bloqueado" : "Color desbloqueado");
  pintarPaleta();
  galeria.querySelector(`[data-indice="${indice}"] [data-control="${control}"]`)?.focus({ preventScroll: true });
}

function crearSwatch(item, indice) {
  const swatch = document.createElement("article");
  swatch.className = "swatch" + (item.locked ? " swatch--locked" : "");
  swatch.dataset.indice = indice;

  const color = document.createElement("button");
  color.type = "button";
  color.dataset.control = "copiar";
  color.className = "swatch__color";
  color.style.background = item.hex;
  color.setAttribute(
    "aria-label",
    `Color ${item.hex}. Clic para copiar, doble clic para ${item.locked ? "desbloquear" : "bloquear"}.`
  );

  const copiar = () => copiarHex(item.hex);

  let clickPendiente = null;

  color.addEventListener("click", () => {
    if (clickPendiente) {
      clearTimeout(clickPendiente);
      clickPendiente = null;
      alternarBloqueo(indice);
    } else {
      clickPendiente = setTimeout(() => {
        clickPendiente = null;
        copiar();
      }, 300);
    }
  });

  color.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter" || evento.key === " ") {
      evento.preventDefault();
      if (evento.shiftKey) {
        alternarBloqueo(indice);
      } else {
        copiar();
      }
    }
  });

  if (item.locked) {
    const indicador = document.createElement("span");
    indicador.className = "swatch__indicador";
    indicador.setAttribute("aria-hidden", "true");
    indicador.textContent = "🔒";
    color.appendChild(indicador);
  }

  const info = document.createElement("div");
  info.className = "swatch__info";

  const elNombre = document.createElement("p");
  elNombre.className = "swatch__nombre";
  elNombre.textContent = "Color " + (indice + 1);

  const elCodigo = document.createElement("p");
  elCodigo.className = "swatch__codigo";
  elCodigo.textContent = formato.value === "hsl" ? item.hsl : item.hex;
  const bloqueo = document.createElement("button");
  bloqueo.type = "button";
  bloqueo.className = "boton boton--texto swatch__bloqueo";
  bloqueo.dataset.control = "bloquear";
  bloqueo.textContent = item.locked ? "Desbloquear" : "Bloquear";
  bloqueo.setAttribute("aria-label", `Bloqueo del color ${indice + 1}`);
  bloqueo.setAttribute("aria-pressed", String(item.locked));
  bloqueo.addEventListener("click", () => alternarBloqueo(indice, "bloquear"));

  info.append(elNombre, elCodigo, bloqueo);
  swatch.append(color, info);

  return swatch;
}

/* RENDER PALETA */

const galeria = document.getElementById("galeria");

function pintarPaleta() {
  galeria.innerHTML = "";

  paletteState.forEach((item, indice) => {
    galeria.appendChild(crearSwatch(item, indice));
  });
}

function renderPaleta(cantidad) {
  const nuevoState = [];

  for (let i = 0; i < cantidad; i++) {
    if (paletteState[i] && paletteState[i].locked) {
      nuevoState.push(paletteState[i]);
    } else {
      nuevoState.push({ ...generarColor(), locked: false });
    }
  }

  paletteState = nuevoState;
  pintarPaleta();
}

/* PALETAS GUARDADAS (localStorage) */

const listaGuardadas = document.getElementById("listaGuardadas");
const guardadasVacio = document.getElementById("guardadasVacio");

function leerGuardadas() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_GUARDADAS));
    return Array.isArray(datos) ? datos.filter((p) =>
      p && typeof p.id === "number" && Array.isArray(p.colores) &&
      [6, 8, 9].includes(p.colores.length) &&
      p.colores.every((hex) => typeof hex === "string" && /^#[0-9a-f]{6}$/i.test(hex))
    ) : [];
  } catch {
    return [];
  }
}

function guardarEnStorage(paletas) {
  try {
    localStorage.setItem(CLAVE_GUARDADAS, JSON.stringify(paletas));
    return true;
  } catch {
    mostrarToast("No se pudo guardar en este navegador");
    return false;
  }
}

function pintarGuardadas() {
  const paletas = leerGuardadas();

  listaGuardadas.innerHTML = "";
  guardadasVacio.hidden = paletas.length > 0;

  paletas.forEach((paleta) => {
    const item = document.createElement("li");
    item.className = "paleta-guardada";

    const franja = document.createElement("div");
    franja.className = "paleta-guardada__franja";

    paleta.colores.forEach((hex) => {
      const bloque = document.createElement("span");
      bloque.style.background = hex;
      franja.appendChild(bloque);
    });

    const acciones = document.createElement("div");
    acciones.className = "paleta-guardada__acciones";

    const usar = document.createElement("button");
    usar.type = "button";
    usar.className = "boton boton--secundario";
    usar.textContent = "Usar";
    usar.addEventListener("click", () => usarPaleta(paleta));

    const eliminar = document.createElement("button");
    eliminar.type = "button";
    eliminar.className = "boton boton--texto";
    eliminar.textContent = "Eliminar";
    eliminar.addEventListener("click", () => eliminarPaleta(paleta.id));

    acciones.append(usar, eliminar);
    item.append(franja, acciones);
    listaGuardadas.appendChild(item);
  });
}

function usarPaleta(paleta) {
  paletteState = paleta.colores.map((hex) => ({
    hex,
    hsl: hexToHsl(hex),
    locked: false,
  }));

  pintarPaleta();

  const opcion = String(paleta.colores.length);
  if ([...selector.options].some((o) => o.value === opcion)) {
    selector.value = opcion;
  }

  document.getElementById("generador").scrollIntoView({ behavior: "smooth" });
  mostrarToast("Paleta cargada");
}

function eliminarPaleta(id) {
  const paletas = leerGuardadas().filter((p) => p.id !== id);
  if (!guardarEnStorage(paletas)) return;
  pintarGuardadas();
  mostrarToast("Paleta eliminada");
}

function guardarPaletaActual() {
  if (paletteState.length === 0) return;

  const paletas = leerGuardadas();

  paletas.push({
    id: Date.now(),
    colores: paletteState.map((item) => item.hex),
  });

  if (!guardarEnStorage(paletas)) return;
  pintarGuardadas();
  mostrarToast("Paleta guardada");
}

/* EVENTOS */

const boton = document.getElementById("generar");
const selector = document.getElementById("cantidad");
const botonGuardar = document.getElementById("guardar");
const formato = document.getElementById("formato");
formato.addEventListener("change", () => {
  pintarPaleta();
  mostrarToast("Formato actualizado");
});

if (boton) {
  boton.addEventListener("click", function () {
    renderPaleta(Number(selector.value));
    mostrarToast("Nueva paleta generada");
  });
}

if (selector) {
  selector.addEventListener("change", function () {
    renderPaleta(Number(this.value));
    mostrarToast("Cantidad actualizada");
  });
}

if (botonGuardar) {
  botonGuardar.addEventListener("click", guardarPaletaActual);
}

renderPaleta(6);
pintarGuardadas();
