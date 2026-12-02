/* ============================================================
   fiesta
   LA FIESTA DEL FINAL (2026-10-08, pedida por el usuario para la charla: «el agradecimiento… con chaya, serpentina,
   sonidos, todos los monitos bailando de todas las épocas»). Cuando el viaje termina (la pregunta abierta del valle de
   hoy), al cerrar la última tarjeta empieza la fiesta: cae chaya, vuelan serpentinas, suena la bulla (palmas, tambor,
   campanas y el griterío: efectos, no música) y llegan caminando los de todas las épocas a bailar alrededor del fuego,
   junto a la gente del valle, Bloom y la Abuela, que da palmas. Unos segundos después, el agradecimiento, abajo, para
   que la fiesta se vea. La fiesta queda (S.fiesta): el valle sigue bailando, y cada tanto vuelve a caer chaya.
   Lo de la época (dónde bailan, quién llega) lo pone epocas/epoca21.js con crearInvitados(); aquí, lo de la pantalla.
   ============================================================ */

import * as YC from './yverdon/comun.js';
import * as YP from './yverdon/piezas.js';
import * as NLP from './newlanark/piezas.js';
import * as EXP from './exposicion/piezas.js';
import * as SNP from './santiniketan/piezas.js';
import * as CWP from './conwy/piezas.js';
import * as ANP from './angicos/piezas.js';
import * as MIP from './mit/piezas.js';
import * as MVP from './montevideo/piezas.js';

/* los de las épocas que vinieron después (2026-12-01): la ropa la arma cada mundo con sus propias opciones (opcionesJuego…)
   y su `decorar` (los sombreros de Conwy y Angicos, la moña de Montevideo), que se hornea en la malla; el adorno va en una
   propiedad que no se copia con las opciones, y epoca21 lo aplica al crear a cada invitado */
const conAdorno = (op, decorar, base) => decorar ? Object.defineProperty(op, 'adorno', { value: (K, p) => decorar(K, p, base) }) : op;
const deMundo = (opciones, decorar) => base => conAdorno({ ...opciones(base) }, decorar, base);
const YV = deMundo(YC.opcionesJuego), NL = deMundo(NLP.opcionesJuegoNL), EX = deMundo(EXP.opcionesJuegoEx), SN = deMundo(SNP.opcionesJuegoSn, SNP.decorar),
  CW = deMundo(CWP.opcionesJuegoCw, CWP.decorar), AN = deMundo(ANP.opcionesJuegoAn, ANP.decorar), MI = deMundo(MIP.opcionesJuegoMit, MIP.decorar), MV = deMundo(MVP.opcionesJuegoMvd, MVP.decorar);

/* dos de cada época, con los trajes de sus mundos (los de cada epocas/epocaN.js y sus piezas), en el orden del viaje */
export const INVITADOS = [
  { piel: 2, pelo: 'greñas', colorRopa: '#8a6247', vincha: '#8a6247' },                                              // el fogón
  { piel: 0, pelo: 'melena', colorRopa: '#9a7a52' },
  { piel: 1, pelo: 'rizos', colorPelo: '#1e1712', barba: '#1e1712', ropa: 'kaunakes', colorRopa: '#efe6cf', colorMechon: '#e2d6b8', collar: true },   // Sumer
  { piel: 3, pelo: 'rapado', ropa: 'kaunakes', colorRopa: '#e9e0cc', colorMechon: '#d9ccb0', torsoDesnudo: true },
  { piel: 2, corona: 'doble', ropa: 'corta', colorRopa: '#efe6d2', torsoDesnudo: true, sinFlecos: true, usej: true, barba: '#3a2c1c' },   // Egipto
  { piel: 1, pelo: 'rapado', ropa: 'tunica', colorRopa: '#f2ead2', orla: '#c9a24a', usej: ['#3e8f6c', '#e2ac45'] },
  { piel: 1, pelo: 'rizos', colorPelo: '#3a2a1e', barba: true, ropa: 'tunica', colorRopa: '#f4efe2', orla: '#c9b48a', vincha: '#3f6b3a', chal: '#ece4d0' },   // Atenas
  { piel: 0, pelo: 'moño', colorPelo: '#3a2a1e', ropa: 'tunica', colorRopa: '#e8d6c0', orla: '#b8574a', chal: '#b8574a', sinFlecos: true },
  { piel: 1, pelo: 'moño', colorPelo: '#2e2620', ropa: 'tunica', colorRopa: '#e9e2d2', orla: '#c9a24a', chal: '#3d4a5e' },   // Alejandría (Hipatia)
  { piel: 1, pelo: 'rizos', colorPelo: '#4a3a2c', barba: true, ropa: 'tunica', colorRopa: '#f1ebdc', orla: '#3f6b8a', chal: '#3f6b8a' },
  { piel: 0, pelo: 'corto', colorPelo: '#4a3424', ropa: 'tunica', colorRopa: '#f4efe2', orla: '#6a2a4a', chal: '#f8f4ea', sinFlecos: true },   // Roma
  { edad: 'nino', piel: 2, pelo: 'corto', colorPelo: '#2a1f18', ropa: 'tunica', colorRopa: '#b9583e', orla: '#7a3424', sinFlecos: true },
  { piel: 1, pelo: 'corto', colorPelo: '#4a4038', barba: '#7a7068', ropa: 'tunica', colorRopa: '#3e4660', orla: '#c9a24a', chal: '#2a2f44', turbante: '#5a4e44' },   // Bagdad
  { piel: 2, pelo: 'melena', colorPelo: '#1e1610', ropa: 'tunica', colorRopa: '#2f6f6a', orla: '#c9a24a', velo: '#e8dcc4', sinFlecos: true },
  { piel: 0, pelo: 'moño', colorPelo: '#1a1716', ropa: 'tunica', colorRopa: '#e9dcc8', orla: '#7fa996', chal: '#8fbcaa', sinFlecos: true },   // Kaifeng (Li Qingzhao)
  { piel: 0, pelo: 'corto', colorPelo: '#1a1716', ropa: 'tunica', colorRopa: '#3e5a8a', orla: '#2a3a5a', futou: true, alas: true, sinFlecos: true },
  { piel: 1, pelo: 'corto', colorPelo: '#3a2a1e', tonsura: true, ropa: 'tunica', colorRopa: '#2a2622', orla: '#1e1c1a', capucha: '#6a2a2a', sinFlecos: true },   // París
  { piel: 0, pelo: 'revuelto', colorPelo: '#8a5a2e', ropa: 'tunica', colorRopa: '#5a6a3a', orla: '#3e4a28', capucha: '#5a6a3a', sinFlecos: true },
  { piel: 0, pelo: 'corto', colorPelo: '#4a3426', ropa: 'tunica', colorRopa: '#a8322c', orla: '#7a201c', bonete: '#7a201c', sinFlecos: true },   // Florencia (un florentino de lucco)
  { piel: 0, pelo: 'corto', colorPelo: '#3a2a20', ropa: 'tunica', colorRopa: '#f1ece0', orla: '#e2dccf', velo: '#24201f', sinFlecos: true },   // (Plautilla Nelli)
  { piel: 2, pelo: 'corto', colorPelo: '#1e1610', ropa: 'tunica', colorRopa: '#efe6d2', orla: '#b8352f', chal: '#3f7fb8', penacho: true },   // Tenochtitlan
  { piel: 3, pelo: 'trenza', colorPelo: '#1e1610', ropa: 'tunica', colorRopa: '#efe0c8', orla: '#b8352f', chal: '#2f9a8a' },
  { piel: 0, pelo: 'corto', colorPelo: '#e8e4dc', barba: '#e8e4dc', ropa: 'tunica', colorRopa: '#2a2a2e', orla: '#1a1a1e', chal: '#e8e4dc', bonete: '#1e1c1a', sinFlecos: true },   // Ámsterdam (Comenio)
  { piel: 0, pelo: 'moño', colorPelo: '#6a4a2a', ropa: 'tunica', colorRopa: '#1e1c22', orla: '#14121a', chal: '#f4f0e6', sinFlecos: true },
  YV(YP.vecino(1)),                                   // Yverdon: una dama de talle alto y capota
  YV(YP.nino(3)),                                     // y un niño del castillo, con su cuello de volantes
  NL(NLP.obrera(52)),                                 // New Lanark: una obrera de la hilandería, con su chal
  NL(NLP.nino(4)),                                    // y un niño de la escuela de Owen
  EX(EXP.dama(10)),                                   // la Exposición de París: una dama que visita la feria
  EX(EXP.nino(2)),                                    // y el escolar de blusa negra
  SN(SNP.nina(3)),                                    // Santiniketan: una niña de sari, con su trenza
  SN(SNP.maestro(1)),                                 // y un maestro de dhoti y chal ocre
  CW(CWP.evacuado(1, { etiqueta: false, mascara: false, maleta: false })),   // Conwy: un niño que volvió a casa en 1945, sin etiqueta ni máscara
  CW(CWP.maestra(2)),                                 // y una maestra
  AN(ANP.campesino(2)),                               // Angicos: un campesino de sombrero de paja
  AN(ANP.campesina(1)),                               // y una campesina de pañuelo, de los círculos de cultura
  MI(MIP.nina70(3)),                                  // el MIT: una niña de los años setenta, de las que programaron la tortuga
  MI(MIP.estudiante(5)),                              // y un estudiante
  MV({ tipo: 'nino', semilla: 3 }),                   // Montevideo: un niño de túnica blanca y moña
  MV({ tipo: 'maestra', semilla: 2 }),                // y una maestra
];

/* ---------- la chaya y las serpentinas: una capa de papel sobre el mundo y bajo el agradecimiento (que se lea), que no se come los toques ---------- */
const COLORES = ['#e8484f', '#f4ac1d', '#3fa06a', '#3f7fb8', '#9a5ab8', '#f28ab2', '#ffd84a', '#4fc3c9', '#ff7a3d'];
let capa = null, ctx = null, papeles = [], cintas = [], corriendo = false, tAntes = 0;
const azar = (a, b) => a + Math.random() * (b - a);
function lienzo() {
  if (capa) return;
  capa = document.createElement('canvas'); capa.id = 'chaya';
  capa.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:104';
  const g = document.getElementById('gracias');   // en el mismo contenedor que el agradecimiento (105), justo debajo: el texto se lee
  if (g && g.parentNode) g.parentNode.insertBefore(capa, g); else document.body.appendChild(capa);
  ctx = capa.getContext('2d');
}
function medir() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = capa.clientWidth || innerWidth, H = capa.clientHeight || innerHeight;
  if (capa.width !== Math.round(W * dpr) || capa.height !== Math.round(H * dpr)) { capa.width = Math.round(W * dpr); capa.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { W, H, s: Math.max(0.6, Math.min(1.3, H / 800)) };
}
/* la chaya: n papelitos; desde: 'arriba' (llueve) o 'lados' (los puñados que se tiran desde las esquinas de abajo) */
export function chaya(n = 160, desde = 'arriba') {
  lienzo(); const { W, H, s } = medir();
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1, tira = desde === 'lados';
    papeles.push({
      x: tira ? (lado < 0 ? azar(-10, W * 0.08) : azar(W * 0.92, W + 10)) : azar(0, W), y: tira ? H + azar(0, 20) : azar(-H * 0.5, -10),
      vx: tira ? -lado * azar(120, 520) * s : azar(-30, 30), vy: tira ? -azar(650, 1150) * s : azar(40, 160),
      r: azar(0, 6.3), vr: azar(-9, 9), w: azar(5, 9) * s, h: azar(3, 6) * s, redondo: Math.random() < 0.35,
      c: COLORES[i % COLORES.length], fase: azar(0, 6.3), retraso: tira ? azar(0, 0.35) : azar(0, 1.2),
    });
  }
  arrancar();
}
/* las serpentinas: cintas que se lanzan desde abajo y se desenrollan en el aire, ondulando, hasta caer */
export function serpentinas(n = 10) {
  lienzo(); const { W, H, s } = medir();
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1;
    cintas.push({
      x: lado < 0 ? azar(W * 0.02, W * 0.3) : azar(W * 0.7, W * 0.98), y: H + 10,
      vx: -lado * azar(60, 260) * s, vy: -azar(700, 1000) * s, c: COLORES[(i * 4) % COLORES.length],
      cola: [], fase: azar(0, 6.3), ancho: azar(3, 4.5) * s, retraso: azar(0, 0.8),
    });
  }
  arrancar();
}
function arrancar() { if (corriendo) return; corriendo = true; tAntes = performance.now(); requestAnimationFrame(cuadro); }
function cuadro(now) {
  const dt = Math.min(0.05, (now - tAntes) / 1000); tAntes = now;
  const { W, H, s } = medir();
  ctx.clearRect(0, 0, W, H);
  papeles = papeles.filter(p => {
    if (p.retraso > 0) { p.retraso -= dt; return true; }
    p.vy += 900 * s * dt; p.vx *= Math.pow(0.35, dt); p.vy = Math.min(p.vy, (110 + 40 * Math.sin(p.fase)) * s);   // el papel frena en el aire y baja aleteando
    p.fase += dt * 5; p.x += (p.vx + Math.sin(p.fase) * 40 * s) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.fase))); ctx.fillStyle = p.c;
    if (p.redondo) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.45, 0, 6.3); ctx.fill(); } else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
    return p.y < H + 30 && p.x > -60 && p.x < W + 60;
  });
  cintas = cintas.filter(c => {
    if (c.retraso > 0) { c.retraso -= dt; return true; }
    c.vy += 700 * s * dt; c.vx *= Math.pow(0.5, dt); c.vy = Math.min(c.vy, 140 * s); c.fase += dt * 7;
    c.x += (c.vx + Math.sin(c.fase) * 70 * s) * dt; c.y += c.vy * dt;
    c.cola.push([c.x, c.y]); if (c.cola.length > 46) c.cola.shift();
    ctx.strokeStyle = c.c; ctx.lineWidth = c.ancho; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); c.cola.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
    return c.cola.some(([, y]) => y < H + 20);
  });
  if (papeles.length || cintas.length) requestAnimationFrame(cuadro);
  else { corriendo = false; ctx.clearRect(0, 0, W, H); }
}

/* ---------- la bulla: el puñado de chaya que revienta, las campanas, el griterío, las palmas y el tambor ---------- */
export function bulla(dur = 9) {
  if (typeof tono !== 'function' || typeof ruido !== 'function') return;
  [0, 0.16].forEach(c => { ruido(0.09, 0.09, c, 2600); tono(170, 0.16, 'sine', 0.11, c); });
  [[784, 0.1], [988, 0.28], [1175, 0.46], [1568, 0.64]].forEach(([f, c]) => { tono(f, 1.4, 'triangle', 0.06, c); tono(f * 2, 0.6, 'sine', 0.015, c); });
  ruido(2.4, 0.05, 0.25, 1700, 0.35); ruido(2.0, 0.035, 0.6, 2600, 0.3); ruido(1.6, 0.03, 2.6, 2000, 0.4);   // el griterío que sube y se va
  for (let i = 0; i < 14; i++) ruido(0.02, 0.025, azar(0.1, 1.6), 4200);                                       // los papelitos
  for (let c = 0.7, k = 0; c < dur; c += 0.46, k++) {                                                         // las palmas y el tambor, parejos
    ruido(0.03, 0.05, c + azar(-0.015, 0.015), 2900); ruido(0.025, 0.03, c + 0.02, 1900);
    if (k % 2 === 0) { tono(120, 0.18, 'sine', 0.11, c); tono(78, 0.3, 'sine', 0.08, c + 0.01); }
  }
}

/* ---------- el comienzo: al cerrar la tarjeta del final, antes del agradecimiento ---------- */
let empezada = false;
export const fiestaActiva = () => S.era === 21 && !!S.ganadoFu && !!S.fiesta;
export function empezarFiesta() {
  S.fiesta = true; empezada = performance.now(); if (typeof guardar === 'function') guardar();
  const quieto = typeof MOV_REDUCIDO !== 'undefined' && MOV_REDUCIDO;
  chaya(quieto ? 60 : 220, 'lados'); setTimeout(() => chaya(quieto ? 40 : 140, 'arriba'), 900);
  if (!quieto) { serpentinas(12); setTimeout(() => serpentinas(8), 2200); }
  bulla(9);
  acercar();
}
/* la cámara se acerca a la fiesta (y ahí se queda: es el final); quien la mueva, la toma */
const RONDA = { x: 7.9, y: 10.9 };
function acercar() {
  if (typeof zoom === 'undefined' || typeof T2X === 'undefined') return;
  const z0 = zoom, x0 = ox, y0 = oy, z1 = Math.max(z0, Math.min(z0 * 1.9, innerWidth <= 640 ? 1.6 : 2.3));
  const x1 = W / 2 - (RONDA.x - RONDA.y) * T2X * z1, y1 = H * 0.42 - (RONDA.x + RONDA.y) * T2Y * z1, t0 = performance.now();
  let tomo = false; const soltar = () => { tomo = true; };
  document.getElementById('scene')?.addEventListener('pointerdown', soltar, { once: true });
  const paso = now => {
    if (tomo) return;
    const k = Math.min(1, (now - t0) / 1800), e = k * k * (3 - 2 * k);
    zoom = z0 + (z1 - z0) * e; ox = x0 + (x1 - x0) * e; oy = y0 + (y1 - y0) * e;
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
export const fiestaRecien = () => empezada && performance.now() - empezada < 20000;   // los invitados entran caminando solo si la fiesta empezó ahora

/* ---------- LA CARTA DE DICIEMBRE DE 2026 (el epílogo, pedido por Luis el 2026-12-01: «una reflexión sobre el futuro, sobre la
   educación, sobre el año en el que se terminó esto… el indicador METR… agradecerle»). La carta sabe cuándo se escribió y mira
   la fecha de quien la lee: dice cuántos meses pasaron y cuántas veces se habría duplicado el indicador si la curva siguió su
   paso. Las cifras son las de METR al 20 de noviembre de 2026 (docs/retomar.md, «El epílogo del final»): hasta 27 horas de horizonte en tareas de
   programación y una duplicación cada 3,6 meses. (La hora de comienzos de 2025 no va en la carta: es de otro conjunto de tareas y,
   puesta al lado, no cuadra con la duplicación.)
   LAS TRES LÁMINAS (2026-12-01, Luis: «es poco elegante, con scroll»): la carta ya no es un texto que se desplaza sino tres láminas
   con su gráfico que se pasan (la cuenta, cada vez más cerca, la Abuela). EL TEXTO ES DE LUIS: está en CARTA_LAMINAS, una entrada por
   lámina, para reescribirlo sin tocar nada más; lo que dice la cuenta bajo la escalera, en CARTA_PIE. ---------- */
const CARTA = { ano: 2026, mes: 11, horas: 27, duplica: 3.6, tope: 60 };   // escrita en diciembre de 2026 (mes 11); pasados cinco años la cuenta ya no se hace
const CARTA_LAMINAS = [
  { titulo: 'La cuenta',
    texto: [
      'Este juego se terminó en diciembre de 2026.',
      'Un mes antes, el laboratorio METR midió las tareas de programación más largas que una máquina termina sola la mitad de las veces: hasta <b>27 horas</b> de trabajo de una persona del oficio. La cifra se duplica más o menos cada tres meses y medio.',
    ],
    fuente: 'Fuente: el horizonte de tiempo de METR, actualización del 20 de noviembre de 2026. ⚖️ El margen de error es ancho y nada asegura que la curva siga a ese paso.' },
  { titulo: 'Cada vez más cerca',
    barras: [   // `anos` solo da el largo de la barra (escala logarítmica); lo que se lee es `cifra`
      { rotulo: 'De las manos en la cueva a la primera tablilla', cifra: 'más de 30.000 años', anos: 30000 },
      { rotulo: 'De la tablilla a la imprenta', cifra: 'casi 5.000 años', anos: 5000 },
      { rotulo: 'De la imprenta a la tortuga de Papert', cifra: 'cinco siglos', anos: 500 },
      { rotulo: 'De la tortuga a la máquina que responde', cifra: 'medio siglo', anos: 50 },
    ],
    remate: 'Ahora la cuenta va en meses.',
    nota: 'Escala logarítmica: cada marca vale diez veces la anterior.' },
  { titulo: 'La Abuela',
    texto: [
      'Ramon Llull soñó hace siete siglos con unos discos que respondieran cualquier pregunta. Hoy las máquinas que heredaron ese sueño trabajan solas en tareas de más de un día.',
      'La Abuela sigue haciendo lo mismo que la primera noche, cuando juntó a los niños alrededor del fuego para contarles algo que quería que recordaran.',
    ],
    pregunta: 'Hoy una máquina responde casi todo. ¿Qué nos toca enseñar ahora?',
    gracias: 'Gracias por llegar hasta aquí. Si cuando leas esto la carta ya quedó vieja, escríbeme y cuéntame qué enseñas ahora.',
    firma: 'Luis Lastra', fecha: 'Diciembre de 2026' },
];
const CARTA_PIE = {
  sigue: '<i>Si la curva siguió su paso.</i> Yo no puedo saber si siguió; tú ya lo sabes.',
  noDuplica: '<i>Si la curva siguió su paso,</i> la cifra todavía no alcanza a duplicarse otra vez. Yo no puedo saber si siguió; tú ya lo sabes.',
  mismoMes: 'Tú la lees el mismo mes en que se escribió. La cuenta todavía está donde la dejé.',
  noCabe: 'Esa cuenta ya no cabe en esta carta. Tú sabes mejor que yo cómo siguió.',
};
const MESES_CARTA = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const EN_LETRAS = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte'];
const letras = n => EN_LETRAS[n] || String(n);
const hoyCarta = () => {   // en el laboratorio, ?hoy=2028-03 hace leer la carta en otra fecha
  const q = new URLSearchParams(location.search), m = q.has('lab') && /^(\d{4})-(\d{1,2})$/.exec(q.get('hoy') || '');
  return m ? new Date(+m[1], +m[2] - 1, 15) : new Date();
};
/* las horas de trabajo, dichas como las diría una persona: la semana de 40 horas, el mes de 167 (el de METR) y el año de 2.000 */
function enTrabajo(h) {
  const dos = n => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(n)) - 1)); return (Math.round(n / p) * p).toLocaleString('es-CL'); };   // dos cifras que importan: 1.400, no 1.437
  if (h < 80) return `unas ${Math.round(h)} horas`;
  if (h < 334) return `unas ${letras(Math.round(h / 40))} semanas de trabajo`;
  if (h < 2900) return `unos ${letras(Math.round(h / 167))} meses de trabajo`;
  const a = h / 2000; return a < 1.75 ? 'más de un año de trabajo' : `unos ${a < 20.5 ? letras(Math.round(a)) : dos(a)} años de trabajo`;
}
export function cuentaCarta(hoy = hoyCarta()) {
  const crudo = (hoy.getFullYear() - CARTA.ano) * 12 + hoy.getMonth() - CARTA.mes, meses = Math.max(0, crudo), anos = Math.floor(meses / 12), resto = meses % 12;
  const veces = Math.floor(meses / CARTA.duplica + 1e-9), horas = CARTA.horas * Math.pow(2, veces);   // la cifra del peldaño en que va la escalera (duplicaciones enteras): lo que se lee es lo que se ve dibujado
  const deMeses = n => n === 1 ? 'un mes' : `${letras(n)} meses`, deAnos = n => n === 1 ? 'un año' : `${letras(n)} años`;
  const lapso = !anos ? deMeses(resto) : !resto ? deAnos(anos) : `${deAnos(anos)} y ${deMeses(resto)}`;
  return { meses, veces, horas, lapso, antes: crudo < 0, cuando: `${MESES_CARTA[hoy.getMonth()]} de ${hoy.getFullYear()}` };
}
/* lo que dice la cuenta bajo la escalera de la lámina 1 (vacío si el reloj del aparato dice que diciembre de 2026 no ha llegado) */
export function hoyEnLaCarta(hoy) {
  const c = cuentaCarta(hoy);
  if (c.antes) return '';
  if (!c.meses) return CARTA_PIE.mismoMes;
  if (c.meses > CARTA.tope) return `Tú la lees en <b>${c.cuando}</b>, <b>${c.lapso}</b> después. ${CARTA_PIE.noCabe}`;
  return c.veces < 1 ? CARTA_PIE.noDuplica : CARTA_PIE.sigue;
}
/* LA ESCALERA DE LA CUENTA: parte en 27 h en noviembre de 2026 y sube un peldaño por duplicación (cada 3,6 meses) hasta la fecha de
   quien lee, marcada en brasa con la cifra en palabras. Los peldaños son todos de la misma altura (la escala es logarítmica), así que
   con dieciséis duplicaciones sigue legible. Sin lector (el reloj antes de diciembre de 2026 o el mismo mes) el paso va como esquema,
   punteado; pasados cinco años, los dieciséis peldaños se desvanecen y no hay marca. Las formas van en un SVG estirado
   (preserveAspectRatio none, trazos que no se estiran) y los rótulos en HTML encima, por porcentaje: la letra no se deforma */
const MES_CORTO = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
function graficoCuenta(c) {
  const lector = !c.antes && c.meses > 0 && c.meses <= CARTA.tope, pasado = c.meses > CARTA.tope, esquema = !lector && !pasado;
  const fin = lector ? c.meses : pasado ? CARTA.tope : 4 * CARTA.duplica;
  const pasos = Math.floor(fin / CARTA.duplica + 1e-9), alto = Math.max(1, pasos);
  const X = m => Math.round((m + 1) / (fin + 1) * 1000), Y = k => Math.round(1000 - k / alto * 1000), en = (x, y) => `--x:${(x / 1000).toFixed(3)};--y:${(y / 1000).toFixed(3)}`;
  const fecha = m => { const t = CARTA.mes + Math.floor(m); return { mes: t % 12, ano: CARTA.ano + Math.floor(t / 12) }; };
  let d = `M0 ${Y(0)}`;
  for (let k = 1; k <= pasos; k++) d += ` H${X(k * CARTA.duplica)} V${Y(k)}`;
  d += ' H1000';
  /* el trazo grueso y redondeado del juego, encendido de la brasa (el fogón) a la chispa (la IA), como la cinta de la portada;
     pasados cinco años se apaga hacia la punta, y como esquema va en puntos gruesos */
  const fuego = (id, apaga) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0"><stop class="cc-b" offset="0" stop-color="#f06a1c"/>` +
    `<stop class="cc-r" offset="${apaga ? .3 : .5}" stop-color="#c8679a"/><stop class="cc-c" offset="${apaga ? .6 : 1}" stop-color="#3f9dff"/>${apaga ? '<stop class="cc-c" offset="1" stop-color="#3f9dff" stop-opacity=".1"/>' : ''}</linearGradient>`;
  const svg = `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">` +
    `<defs>${fuego('cc-fuego', pasado)}` +
    `<linearGradient id="cc-relleno" gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0"><stop class="cc-b" offset="0" stop-color="#f06a1c" stop-opacity="${esquema ? .07 : .16}"/><stop class="cc-c" offset="1" stop-color="#3f9dff" stop-opacity="${esquema ? .1 : pasado ? .05 : .26}"/></linearGradient></defs>` +
    `<path d="${d} V1000 H0 Z" fill="url(#cc-relleno)"/>` +
    `<line class="cc-base" x1="0" y1="1000" x2="1000" y2="1000" stroke="#8a6a3a" stroke-opacity=".28" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/>` +
    (lector ? `<line x1="1000" y1="${Y(pasos)}" x2="1000" y2="1000" stroke="#3f9dff" stroke-width="3" stroke-linecap="round" stroke-dasharray="0 7" vector-effect="non-scaling-stroke"/>` : '') +
    `<path class="cc-trazo" d="${d}" fill="none" stroke="url(#cc-fuego)" stroke-width="${esquema ? 5 : 6}" stroke-linejoin="round" stroke-linecap="round"${esquema ? ' stroke-dasharray="0 11"' : ''} vector-effect="non-scaling-stroke"/>` +
    `</svg>`;
  let eje = `<span class="cc-x cc-en ini" style="${en(0, 1000)}">nov. 2026</span>`;
  for (let m = 1; m < fin; m += 12) if (X(m) > 320 && X(m) < (esquema ? 920 : 680)) eje += `<span class="cc-x cc-en" style="${en(X(m), 1000)}">${fecha(m).ano}</span>`;   // los eneros que quepan entre los dos extremos
  const f = fecha(fin);
  if (!esquema) eje += `<span class="cc-x cc-en fin${lector ? ' tu' : ''}" style="${en(1000, 1000)}">${MES_CORTO[f.mes]} ${f.ano}</span>`;
  const marca = lector ? `<span class="cc-punto cc-en" style="${en(1000, Y(pasos))}"></span>` +
    `<span class="cc-tu cc-en" style="${en(1000, Y(pasos))}"><small>tú, ${c.cuando}</small><strong>${enTrabajo(c.horas)}</strong></span>` : '';
  const paso = esquema || pasado ? '<span class="cc-paso">×2 cada 3,6 meses</span>' : '';
  const veces = c.veces < 1 ? 'todavía no alcanza a duplicarse' : c.veces === 1 ? 'se duplicó una vez' : `se duplicó ${letras(c.veces)} veces`;
  const dice = 'Una escalera: la cifra parte en 27 horas de trabajo en noviembre de 2026 y sube un peldaño cada vez que se duplica, más o menos cada tres meses y medio.' +
    (lector ? ` Si siguió su paso, en ${c.cuando} ${veces} y va por ${enTrabajo(c.horas)}.` : pasado ? ' La escalera llega hasta diciembre de 2031 y ahí se desvanece.' : '');
  return `<div class="cc" role="img" aria-label="${dice}"><div class="cc-area">${svg}</div><span class="cc-y0">27 h</span><span class="cc-ini cc-en" style="${en(0, 1000)}"></span>${paso}${eje}${marca}</div>`;
}
/* CADA VEZ MÁS CERCA: cuatro barras en escala logarítmica (de 1 a 40.000 años, una marca por década) y la brasa donde iría la quinta */
function graficoBarras(L) {
  const tope = Math.log10(40000), pc = v => `${(v * 100 / tope).toFixed(2)}%`;
  const filas = L.barras.map(b => `<div class="cb-fila"><div class="cb-rot">${b.rotulo}</div><div class="cb-pista"><div class="cb-barra" style="--w:${pc(Math.log10(b.anos))}"><span>${b.cifra}</span></div></div></div>`).join('');
  const eje = ['1 año', '10', '100', '1.000', '10.000 años'].map((t, i) => `<span style="left:${pc(i)}">${t}</span>`).join('');
  const dice = `Cuatro barras que se acortan, en escala logarítmica: ${L.barras.map(b => `${b.rotulo.charAt(0).toLowerCase() + b.rotulo.slice(1)}, ${b.cifra}`).join('; ')}.`;
  return `<div class="cb" role="img" aria-label="${dice}" style="--decada:${pc(1)}">${filas}<div class="cb-fila"><div></div><div class="cb-eje">${eje}</div></div></div>` +
    `<div class="cb-ahora"><span class="cb-brasa" aria-hidden="true"></span><p>${L.remate}</p></div><p class="cb-nota">${L.nota}</p>`;
}
function laminasCarta() {
  const c = cuentaCarta(), pie = hoyEnLaCarta(), tot = CARTA_LAMINAS.length;
  const [L1, L2, L3] = CARTA_LAMINAS;
  const tit = L => `<h3 class="ca-tit">${L.titulo}</h3>`;
  const texto = L => `<div class="ca-texto">${L.texto.map(p => `<p>${p}</p>`).join('')}</div>`;
  const lam = (i, clase, html) => `<section class="ca-lam ${clase}${i ? '' : ' on'}" aria-roledescription="lámina" aria-label="${i + 1} de ${tot}: ${CARTA_LAMINAS[i].titulo}"${i ? ' aria-hidden="true" inert' : ''}>${html}</section>`;
  const contacto = typeof CONTACTO_COMENTARIOS !== 'undefined' ? CONTACTO_COMENTARIOS : '';   // «escríbeme» tiene que poder hacerse desde la carta
  const escribir = contacto ? `<a id="b-carta-escribir" class="ca-escribir" href="${contacto}" target="_blank" rel="noopener">✉️ Escribirme</a>` : '<span></span>';
  return lam(0, 'l1 dos', `<div class="ca-a">${tit(L1, 0)}${texto(L1)}</div>` +
      `<div class="ca-b"><figure class="ca-fig">${graficoCuenta(c)}${pie ? `<figcaption class="ca-hoy">${pie}</figcaption>` : ''}</figure></div>` +
      `<p class="ca-fuente">${L1.fuente}</p>`) +
    lam(1, 'l2', `${tit(L2, 1)}<div class="ca-barras">${graficoBarras(L2)}</div>`) +
    lam(2, 'l3 dos', `<div class="ca-a">${tit(L3, 2)}${texto(L3)}</div>` +
      `<div class="ca-b"><p class="ca-preg">${L3.pregunta}</p><p>${L3.gracias}</p>` +
      `<div class="ca-firma">${escribir}<div><div class="firma">${L3.firma}</div><div class="ca-fecha">${L3.fecha}</div></div></div></div>`);
}
/* pasar las láminas: los puntos, «‹ Atrás», el botón principal («Siguiente ›»; en la última, «Seguir», que cierra como siempre), el dedo
   (deslizar) y las flechas del teclado; Escape cierra. Las láminas que no se ven quedan inertes (ni el foco ni el lector entran) */
let trasLaCarta = null, laminaCarta = 0;
const cartaAbierta = () => { const c = document.getElementById('carta'); return !!c && getComputedStyle(c).display !== 'none'; };
function verLamina(n) {
  const c = document.getElementById('carta'), ls = [...c.querySelectorAll('.ca-lam')], tot = ls.length;
  if (!tot) return;
  n = Math.max(0, Math.min(tot - 1, n)); laminaCarta = n;
  ls.forEach((l, i) => { const on = i === n; l.classList.toggle('on', on); l.style.setProperty('--lado', i < n ? -1 : 1); l.setAttribute('aria-hidden', on ? 'false' : 'true'); l.inert = !on; });
  c.querySelectorAll('.ca-punto').forEach((p, i) => { if (i === n) p.setAttribute('aria-current', 'step'); else p.removeAttribute('aria-current'); });
  const atras = document.getElementById('b-carta-atras'), sig = document.getElementById('b-carta');
  const foco = document.activeElement, perdido = !!foco && (!!foco.closest?.('.ca-lam') || (foco === atras && n === 0));
  atras.disabled = n === 0;
  sig.textContent = n === tot - 1 ? 'Seguir' : 'Siguiente ›';
  document.getElementById('carta-estado').textContent = `Lámina ${n + 1} de ${tot}: ${CARTA_LAMINAS[n].titulo}`;
  if (perdido) sig.focus({ preventScroll: true });
}
export function abrirCarta(luego) {
  const c = document.getElementById('carta');
  if (!c) { if (luego) luego(); return; }
  document.getElementById('carta-laminas').innerHTML = laminasCarta();
  trasLaCarta = luego || null;
  if (typeof cerrarSuperficies === 'function') cerrarSuperficies();
  c.classList.toggle('quieto', typeof MOV_REDUCIDO !== 'undefined' && MOV_REDUCIDO);
  c.style.display = 'flex'; c.classList.remove('abre'); void c.offsetWidth; c.classList.add('abre');
  verLamina(0);
  document.getElementById('b-carta')?.focus({ preventScroll: true });
}
function cerrarCarta() {
  document.getElementById('carta').style.display = 'none';
  if (!S.vioCarta) { S.vioCarta = true; if (typeof guardar === 'function') guardar(); }   // vista es leída y cerrada: si la página se recarga con la carta abierta, vuelve a salir
  const f = trasLaCarta; trasLaCarta = null; if (f) f();
}
document.getElementById('b-carta')?.addEventListener('click', () => { if (laminaCarta >= CARTA_LAMINAS.length - 1) cerrarCarta(); else verLamina(laminaCarta + 1); });
document.getElementById('b-carta-atras')?.addEventListener('click', () => verLamina(laminaCarta - 1));
(() => {
  const puntos = document.getElementById('carta-puntos');
  if (puntos) puntos.innerHTML = CARTA_LAMINAS.map((L, i) => `<button type="button" class="ca-punto" data-i="${i}" aria-label="Lámina ${i + 1} de ${CARTA_LAMINAS.length}: ${L.titulo}"></button>`).join('');
  puntos?.addEventListener('click', e => { const b = e.target.closest('.ca-punto'); if (b) verLamina(+b.dataset.i); });
  const zona = document.getElementById('carta-laminas'); let x0 = null, y0 = 0;
  zona?.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  zona?.addEventListener('pointerup', e => {
    if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(dy)) verLamina(laminaCarta + (dx < 0 ? 1 : -1));
  });
  zona?.addEventListener('pointercancel', () => { x0 = null; });
  document.addEventListener('keydown', e => {
    if (!cartaAbierta() || document.body.classList.contains('en-escena')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); verLamina(laminaCarta + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); verLamina(laminaCarta - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); cerrarCarta(); }
    else if (e.key === 'Tab') {   // el foco no sale del diálogo: da la vuelta entre lo tocable de la lámina que se ve y el pie
      const t = [...document.querySelectorAll('#carta a[href], #carta button')].filter(el => !el.disabled && !el.closest('[inert]') && el.offsetParent);
      if (!t.length) return;
      const i = t.indexOf(document.activeElement), j = i < 0 ? 0 : (i + (e.shiftKey ? -1 : 1) + t.length) % t.length;
      e.preventDefault(); t[j].focus();
    }
  });
})();
const cerrarGracias = () => { const g = document.getElementById('gracias'); if (g) g.style.display = 'none'; };

/* EL ORDEN DEL FINAL: la fiesta, la carta, el agradecimiento. Desde el agradecimiento quedan a mano la carta y la escena de después */
if (typeof window.abrirGracias === 'function') {
  const abrir0 = window.abrirGracias;
  window.abrirGracias = function () {
    if (document.body.classList.contains('en-escena')) return;   // durante la escena de después (escenafinal.js) no se abre nada debajo de las franjas
    const final = S.era === 21 && S.ganadoFu;
    document.getElementById('gracias')?.classList.toggle('fiesta', final);
    const boton = document.getElementById('b-gracias-cerrar'); if (final && boton) boton.textContent = 'Seguir en la fiesta';   // las llegadas de frontera.js ponen el suyo
    const conPapel = () => { abrir0(); setTimeout(() => chaya(90, 'arriba'), 500); };
    if (final && !S.fiesta) { S.vioGracias = true;   // en los 6,5 s de espera el latido del motor (15-economia ~1312) veía «sin agradecimiento visto» y reabría la tarjeta de la pregunta abierta debajo del agradecimiento
      empezarFiesta(); return; }   // la carta llega sola a los 6,5 s (seguirFiesta), y al cerrarla, el agradecimiento
    if (final && !S.vioCarta) { abrirCarta(conPapel); return; }   // quien toca a la Abuela antes de que llegue la carta, la lee ya
    abrir0();
    if (final) chaya(120, 'arriba');
  };
  document.getElementById('b-gracias-carta')?.addEventListener('click', () => { cerrarGracias(); abrirCarta(() => window.abrirGracias()); });
}
/* VOLVER A VER EL AGRADECIMIENTO: en la fiesta, tocar a la Abuela junto al fuego lo abre otra vez (la tarjeta lo dice) */
if (typeof window.mostrarFicha === 'function') {
  const ficha0 = window.mostrarFicha;
  window.mostrarFicha = function (p) {
    if (p && p.ficha && p.ficha.k === 'pensador' && p.ficha.id === 'abuela' && fiestaActiva() && typeof window.abrirGracias === 'function') { window.abrirGracias(); return; }
    return ficha0.apply(this, arguments);
  };
}
/* cada tanto, mientras dura la fiesta y se mira, vuelve a caer un puñado (epoca21 lo llama cada cuadro) */
let proxima = 0, fiestaDesde = 0;
const seVe = id => { const el = document.getElementById(id); return !!el && getComputedStyle(el).display !== 'none'; };
const algoAbierto = () => ['carta', 'gracias', 'portada', 'victoria', 'visita', 'secreto', 'pregunta', 'otratab'].some(seVe);
export function seguirFiesta(now = performance.now()) {
  if (!fiestaActiva() || document.hidden) return;
  if (!fiestaDesde) fiestaDesde = now;
  /* LA CARTA LLEGA SOLA mientras no se haya leído y cerrado: a los 6,5 s de empezar la fiesta o, si la página se recargó antes de
     leerla (o la partida terminó cuando la carta no existía), a los 4 s de volver. Espera a que no haya otra ventana abierta. Es
     una regla y no un temporizador: no puede abrirla dos veces ni perderse con una recarga (revisión del 2026-12-01) */
  if (!S.vioCarta && now - (empezada || fiestaDesde) > (empezada ? 6500 : 4000) && !algoAbierto()) { abrirCarta(() => window.abrirGracias()); return; }
  if (!proxima) proxima = now + 30000;
  if (now >= proxima) { proxima = now + 35000 + Math.random() * 15000; chaya(70, 'arriba'); if (Math.random() < 0.5) serpentinas(4); }
}
