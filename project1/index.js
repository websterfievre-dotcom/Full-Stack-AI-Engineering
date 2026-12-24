const CLAVE_GUARDADAS = "colorfly:paletas";

let paletteState = [];

function generarColorHSL() {
  const h = Math.round(Math.random() * 360);
  return "hsl(" + h + ", 70%, 60%)";
}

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
  const h = Math.round(Math.random() * 360);

  return {
    hsl: `hsl(${h}, 70%, 60%)`,
    hex: hslToHex(h, 70, 60),
  };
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

function alternarBloqueo(indice) {
  paletteState[indice].locked = !paletteState[indice].locked;
  mostrarToast(paletteState[indice].locked ? "Color bloqueado" : "Color desbloqueado");
  pintarPaleta();
}

function crearSwatch(item, indice) {
  const swatch = document.createElement("article");
  swatch.className = "swatch" + (item.locked ? " swatch--locked" : "");

  const color = document.createElement("div");
  color.className = "swatch__color";
  color.style.background = item.hex;
  color.tabIndex = 0;
  color.setAttribute("role", "button");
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
  elCodigo.textContent = item.hsl ? `${item.hex} · ${item.hsl}` : item.hex;

  info.append(elNombre, elCodigo);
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
    return JSON.parse(localStorage.getItem(CLAVE_GUARDADAS)) || [];
  } catch {
    return [];
  }
}

function guardarEnStorage(paletas) {
  localStorage.setItem(CLAVE_GUARDADAS, JSON.stringify(paletas));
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
    hsl: null,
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
  guardarEnStorage(paletas);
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

  guardarEnStorage(paletas);
  pintarGuardadas();
  mostrarToast("Paleta guardada");
}

/* EVENTOS */

const boton = document.getElementById("generar");
const selector = document.getElementById("cantidad");
const botonGuardar = document.getElementById("guardar");

if (boton) {
  boton.addEventListener("click", function () {
    renderPaleta(Number(selector.value));
    mostrarToast("Nueva paleta generada");
  });
}

if (selector) {
  selector.addEventListener("change", function () {
    renderPaleta(Number(this.value));
  });
}

if (botonGuardar) {
  botonGuardar.addEventListener("click", guardarPaletaActual);
}

renderPaleta(6);
pintarGuardadas();
