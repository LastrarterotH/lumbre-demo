/* ============================================================
   conwy/valle
   Conwy en 3D (época id 12, la radio y la Segunda Guerra Mundial, desde septiembre de 1939), el tablero A de la hoja
   (juego3d/bocetos/conwy.html, conwy/tablero.js, TABLEROS.A) SIN LAS PIEZAS: el castillo con su roca y sus dos puentes, los
   edificios de los saberes, las casas, la sala, la estación con su andén, el tren vivo y la gente son de piezas.js,
   maquetas.js y epocas/epoca12.js. El valle solo les deja su sitio. Aquí va lo de abajo y lo del fondo:
   - EL TERRENO con sus niveles: el pueblo a 0, la loma de la granja, la ladera de Gales que sube detrás del borde izquierdo,
     la orilla del estuario con el MUELLE de piedra (un muro derecho al agua, con bolardos y su escalera), las calles
     empedradas y los caminos (el de la costa, por donde llega el grupo de Gwrych, el de la estación, la calle mayor y las
     de las casas), el pie de roca del castillo.
   - LA VÍA: el terraplén de balasto y las dos vías del portal del puente tubular al borde del frente (sin el tramo de la
     estación en la vía del norte: la estación de pueblo.js trae el suyo con su andén), y el PASO A NIVEL con sus portones.
   - LA MURALLA de la villa al sur de la estación, con sus dos torres.
   - EL ESTUARIO del Conwy y el mar, con su MAREA suave (sube y baja: los bancos de arena asoman en la bajamar) y las
     barcas de pesca, fondeadas y amarradas al muelle; la otra orilla con la casita del peaje.
   - LOS PRADOS de la ladera con sus muros de piedra seca y las ovejas.
   - LOS HUERTOS «Dig for Victory» (Cava por la victoria), que APARECEN con la época: `huertos(v)`, de 0 a 1 (entre las casas,
     junto a la capilla y fuera de la muralla).
   - EL AÑO de las cuatro estaciones de ESTACIONES_CONWY (primavera, verano, otoño, invierno): el pasto tierno, lleno, el
     helecho dorado de las laderas y la escarcha del invierno con nieve en Snowdonia.
   - LA NOCHE DEL OSCURECIMIENTO: `noche(v)` no enciende NINGUNA farola ni ventana (farolas: []); solo el reflejo de la luna
     en el agua. El cielo y la luna los pone el cielo del juego.
   - EL TELÓN: los montes de Snowdonia detrás de la otra orilla y las lomas detrás del borde izquierdo, a la altura justa
     para que nada se corte por arriba en la vista entera del escritorio ni del celular.
   - LA GRILLA (`pisable`): no se camina el agua, la roca del castillo, la vía (salvo el paso a nivel), la muralla, los
     huertos que ya aparecieron ni los troncos.
   Las posiciones salen de lugares.js. Coordenadas del tablero: x, z de 2 a 18; la losa llega a LOSA.x0, LOSA.z0.
   ============================================================ */
import * as THREE from 'three';
import { CW, TONOS_PASTO, TONOS_GRAVA, TONOS_ARENA, pon, r2, O, h3, propia, textura, texAgua, uvMundo, via, tren as trenKit, montes, arbol, barca, banco, casaGalesa, lienzo, torre } from './comun.js';
import * as L from './lugares.js';

const PI = Math.PI;
export const E0 = 2, E1 = 18, X0 = L.LOSA.x0, Z0 = L.LOSA.z0, D0 = Math.min(X0, Z0), FONDO = -0.9, NIVEL = -0.24, LECHO = -0.62;
export const TABLERO = 'A';
/* las cuatro estaciones, en el orden de ESTACIONES_CONWY del motor (14-reglas) */
export const ESTACIONES = ['primavera', 'verano', 'otoño', 'invierno'];
const NE = ESTACIONES.length;
export const CALLES = L.CALLES, CAMINOS = L.CALLES;
export const CASTILLO = L.CASTILLO, MURALLA = L.MURALLA;
/* la vía: las dos vías (x) del portal del tubular al borde del frente; el tramo de la estación (en la vía del norte) lo pone la
   estación de pueblo.js; el paso a nivel cruza las dos vías entre la estación y la muralla */
export const VIA = { xs: L.VIA, z0: L.TUBULAR.y + 0.02, z1: E1, estacion: [L.ESTACION.y - 1.82, L.ESTACION.y + 1.82] };
export const PASO_NIVEL = { z: 14.88, w: 0.62, x0: 5.55, x1: 7.75 };
/* el muelle de piedra en la orilla del pueblo (entre el castillo y el mar) */
export const MUELLE = { x0: 7.55, x1: 12.4, z: 1.45, escalera: 10.0 };
/* la loma de la granja */
export const LOMA = L.LOMA;

const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl01 = v => Math.min(1, Math.max(0, v));
const contar = (m, n) => { m.count = n; if (m.userData.casco) m.userData.casco.count = n; };
function dPoli(p, x, z, cerrado = false) {
  let d = 1e9; const n = p.length;
  for (let i = 0; i < (cerrado ? n : n - 1); i++) {
    const [ax, az] = p[i], [bx, bz] = p[(i + 1) % n], vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
function dentroPoli(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
/* la distancia con signo al agua (positiva adentro) */
export const dAgua = (x, z) => { let d = -1e9; for (const p of L.ESTUARIO) { const b = dPoli(p, x, z, true); d = Math.max(d, dentroPoli(p, x, z) ? b : -b); } return d; };
export const enCalle = (x, z, m = 0) => CALLES.some(c => dPoli(c.p, x, z) < c.w / 2 + m);
export const enCamino = enCalle;
export const enVia = (x, z, m = 0) => x > VIA.xs[0] - 0.36 - m && x < VIA.xs[1] + 0.36 + m && z > VIA.z0 - 0.1 && z < E1 + 0.1;
export const enPasoNivel = (x, z) => Math.abs(z - PASO_NIVEL.z) < PASO_NIVEL.w / 2 && x > PASO_NIVEL.x0 - 0.1 && x < PASO_NIVEL.x1;
export const enMuralla = (x, z, m = 0) => dPoli(MURALLA, x, z) < 0.14 + m || MURALLA.some(([mx, mz]) => Math.hypot(x - mx, z - mz) < 0.3 + m);
export const enMuelle = (x, z) => x > MUELLE.x0 && x < MUELLE.x1 && z > MUELLE.z - 0.02 && z < 2.05;

/* ---------- EL RELIEVE: el pueblo a 0, la loma de la granja, la ladera de Gales detrás del borde izquierdo y la otra orilla que
   sube; la orilla del estuario baja al lecho, salvo en el muelle, que cae derecho ---------- */
function base(x, z) {
  let y = LOMA.alto * (1 - sm(LOMA.r0, LOMA.r1, Math.hypot(x - LOMA.x, z - LOMA.z)));
  y += 0.34 * sm(1.3, X0 + 0.2, x) * sm(0.6, 2.6, z);                              // la ladera de Gales, detrás del borde izquierdo
  y += 0.3 * sm(-2.3, Z0 + 0.1, z) * (1 - sm(11.5, 13.0, x)) * sm(-0.5, 3.0, x);   // la otra orilla, hacia los montes (baja en el rincón del fondo, que es lo más alto de la vista)
  y *= 1 - sm(-3.5, -6.0, x + z);                                                   // el rincón del fondo, a ras: es lo más alto de la pantalla
  return y;
}
export function alturaDe(x, z) {
  const y = base(x, z);
  if (x > MUELLE.x0 - 0.3 && x < MUELLE.x1 + 0.3 && z < 2.1 && z > -1.0) {            // el muelle: derecho al agua
    const w = Math.min(sm(MUELLE.x0 - 0.3, MUELLE.x0, x), sm(MUELLE.x1 + 0.3, MUELLE.x1, x));
    const yq = z >= MUELLE.z ? 0 : z > MUELLE.z - 0.14 ? LECHO * (MUELLE.z - z) / 0.14 : LECHO;
    const d = dAgua(x, z), t = d > -0.55 ? sm(-0.55, 0.35, d) : 0, yn = y * (1 - t) + LECHO * t;
    return yn * (1 - w) + yq * w;
  }
  const d = dAgua(x, z);
  if (d > -0.55) { const t = sm(-0.55, 0.35, d); return y * (1 - t) + LECHO * t; }
  return y;
}
export const altura = alturaDe, alturaPaso = alturaDe;
export const pendiente = (x, z, e = 0.08) => Math.hypot(alturaDe(x + e, z) - alturaDe(x - e, z), alturaDe(x, z + e) - alturaDe(x, z - e)) / (2 * e);
export const enAgua = (x, z) => alturaDe(x, z) < NIVEL + 0.06;

/* ---------- dónde van las piezas (de lugares.js): el valle no pone pasto alto, árboles ni huertos encima ----------
   cajas [x0, x1, z0, z1]; la época puede sumar las suyas en RESERVAS antes de armar la vegetación */
const caja = (x, z, w, d, m = 0) => [x - w / 2 - m, x + w / 2 + m, z - d / 2 - m, z + d / 2 + m];
export const PIEZAS_A = {
  castillo: [CASTILLO.x0, CASTILLO.x1, CASTILLO.y0, CASTILLO.y1],
  estacion: [L.ESTACION.x - 0.8, L.ESTACION.x + 1.8, L.ESTACION.y - 1.9, L.ESTACION.y + 1.9],
  escuela: caja(L.ESCUELA.x, L.ESCUELA.y, 3.2, 2.5), capilla: caja(L.CAPILLA.x, L.CAPILLA.y, 2.2, 2.4), granja: caja(L.GRANJA.x, L.GRANJA.y, 2.6, 2.4),
  correos: caja(L.CORREOS.x, L.CORREOS.y, 2.5, 1.9), radio: caja(L.RADIO.x, L.RADIO.y, 2.2, 2.1), horsa: caja(L.HORSA.x, L.HORSA.y, 1.5, 0.9),
  sala: caja(L.SALA.x, L.SALA.y, 2.6, 1.9), herencia: caja(L.HERENCIA.x, L.HERENCIA.y, 0.6, 0.5), buzon: caja(L.BUZON.x, L.BUZON.y, 0.7, 0.5),
  ...Object.fromEntries(L.CASAS.map(c => [c.k, caja(c.x, c.y, 1.55, 1.15)])),
};
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const enPieza = (x, z, m = 0) => Object.values(PIEZAS_A).some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

/* ---------- LOS HUERTOS «Dig for Victory»: entre las casas de cada calle, junto a la capilla y fuera de la muralla. Aparecen en
   este orden con huertos(v) ---------- */
export const HUERTOS = [
  [10.45, 12.05, 11.0, 11.95], [14.2, 15.1, 13.5, 14.45], [10.45, 12.05, 16.0, 16.95], [12.35, 14.55, 5.55, 7.15],
  [14.2, 15.1, 11.0, 11.95], [10.35, 12.6, 13.5, 14.45], [3.45, 5.55, 15.75, 16.75], [14.0, 15.1, 16.0, 16.95],
].map(([x0, x1, z0, z1], i) => ({ i, x0, x1, z0, z1 }));
const enHuertoN = (x, z, n, m = 0) => { for (let k = 0; k < n; k++) { const h = HUERTOS[k]; if (x > h.x0 - m && x < h.x1 + m && z > h.z0 - m && z < h.z1 + m) return k; } return -1; };
let HUERTOS_VISTOS = 0;
export const enHuerto = (x, z, m = 0) => enHuertoN(x, z, HUERTOS_VISTOS, m) >= 0;

/* ---------- EL TELÓN: los prados de la ladera con sus muros de piedra seca y las ovejas, los árboles, los montes ---------- */
/* los muros de piedra seca de la ladera de Gales (segmentos [x0, z0, x1, z1]) */
export const MUROS = [[-2.5, 3.2, 1.4, 3.2], [-2.5, 6.9, 1.4, 6.9], [-2.5, 10.4, 1.6, 10.4], [-2.5, 13.8, 1.7, 13.8], [-0.6, 3.2, -0.6, 17.9], [1.7, 10.4, 1.7, 17.9],
  [-2.4, -2.45, 3.7, -2.45], [5.6, -2.45, 11.0, -2.45], [2.6, -3.5, 2.6, -2.45], [8.2, -3.5, 8.2, -2.45]];
/* las ovejas (x, z, giro) */
export const OVEJAS = [[-1.6, 4.3, 0.4], [-1.1, 5.4, 2.2], [0.4, 4.8, -1.0], [-2.0, 8.6, 1.4], [0.6, 8.1, 3.0], [-1.3, 11.6, 0.2], [0.9, 12.2, -2.1], [-1.8, 15.6, 2.6],
  [-0.1, 15.9, 0.9], [1.0, 16.9, -0.4], [0.9, -2.95, 0.6], [4.1, -3.1, 2.4], [6.6, -2.95, -1.2], [9.6, -3.05, 1.8], [-0.2, 9.4, 1.1]];
/* lo que se permite de alto en el telón para que nada se corte arriba: con la proyección del juego (19-render: fitZoom, el centro
   en x + z = 20), en el escritorio de 1400 × 900 (zoom 0,93; HUD de ~56 px) un punto a ras de suelo con x + z = s queda en
   y = 450 + (s − 20) · 14,9 px, y cada unidad de alto lo sube 36,5 px. Se deja un margen de 30 px */
const altoPermitido = s => Math.max(0, (450 + (s - 20) * 14.9 - 56 - 30) / 36.5);
const CAND_ARB = [
  [0.6, -2.7, 'pino', 0.9], [2.2, -2.5, 'roble', 0.8], [6.0, -2.75, 'fresno', 0.85], [8.8, -2.55, 'roble', 0.8], [11.2, -2.7, 'pino', 0.85],
  [-1.6, 4.5, 'pino', 0.9], [-0.9, 13.0, 'roble', 0.85], [-1.4, 16.8, 'pino', 0.8], [0.3, 7.6, 'roble', 0.75], [-2.0, 9.9, 'roble', 0.8], [1.2, 14.8, 'fresno', 0.75],
  // los del tablero (TABLEROS.A, sin el roble de (11,3, 6,4), que sobra: lugares.js)
  [15.2, 6.5, 'fresno', 0.75], [17.6, 9.3, 'roble', 0.7],
  [2.7, 11.6, 'roble', 0.85], [3.1, 13.3, 'fresno', 0.8], [2.6, 14.6, 'roble', 0.7], [3.0, 16.6, 'pino', 0.85], [4.6, 17.2, 'roble', 0.8], [2.6, 17.5, 'roble', 0.7],
];
const ALTO_ARB = { roble: 1.25, fresno: 1.45, pino: 1.3 };
export const ARBOLES = CAND_ARB.filter(([x, z, t, s]) => ALTO_ARB[t] * s < altoPermitido(x + z) && !enAgua(x, z) && !enCalle(x, z, 0.15) && !enVia(x, z, 0.2))
  .map(([x, z, t, s], i) => ({ x, z, t, s, sem: 30 + i }));
/* las barcas: fondeadas en el estuario y amarradas al muelle (x, z, color, giro) */
export const BARCAS = [[9.5, 0.2, '#3f5e6e', 0.4], [12.0, -0.8, '#e0d8c6', -0.3], [15.5, -1.6, '#8a4a3a', 0.2], [14.0, 0.6, '#3f5e6e', -0.8], [8.3, 1.12, '#8a4a3a', 0.05], [11.2, 1.14, '#e0d8c6', -0.08], [16.8, -0.4, '#55705a', 1.2]];
/* los bancos de arena del estuario: asoman en la bajamar */
const BANCOS = [[10.6, -1.2, 1.6, 0.6], [2.6, -0.9, 1.4, 0.5], [15.8, 0.2, 1.3, 0.55]];

/* ---------- ¿se camina? (para el A* de los paseantes y para que las luces nazcan donde se puede). Sin las piezas: la época suma
   el castillo, los edificios, las casas y la estación. Los huertos que ya aparecieron no se caminan: tras huertos(v), la
   época rehace los caminos ---------- */
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  if (alturaDe(x, z) < NIVEL + 0.12) return false;                               // el agua y su orilla
  if (L.enCastillo(x, z)) return false;                                          // la roca del castillo
  if (enVia(x, z) && !enPasoNivel(x, z)) return false;                           // la vía, salvo el paso a nivel
  if (enMuralla(x, z)) return false;
  if (enHuerto(x, z, 0.05)) return false;
  for (const t of ARBOLES) if (Math.abs(x - t.x) < 0.25 && Math.abs(z - t.z) < 0.25 && Math.hypot(x - t.x, z - t.z) < 0.18) return false;
  return true;
}
export const libre = pisable;
export const OBSTACULOS = () => [
  { x0: CASTILLO.x0, x1: CASTILLO.x1, z0: CASTILLO.y0, z1: CASTILLO.y1, tipo: 'roca del castillo' },
  { x0: VIA.xs[0] - 0.36, x1: VIA.xs[1] + 0.36, z0: VIA.z0, z1: E1, tipo: 'vía', salvo: { z0: PASO_NIVEL.z - PASO_NIVEL.w / 2, z1: PASO_NIVEL.z + PASO_NIVEL.w / 2 } },
  { a: MURALLA[0], b: MURALLA[1], r: 0.14, tipo: 'muralla' },
  ...ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.18, tipo: 'tronco' })),
  ...HUERTOS.slice(0, HUERTOS_VISTOS).map(h => ({ x0: h.x0, x1: h.x1, z0: h.z0, z1: h.z1, tipo: 'huerto', i: h.i })),
  { tipo: 'agua', nota: 'alturaDe(x, z) < NIVEL + 0,12: el estuario y su orilla (detrás del borde z = 2)' },
];

/* ---------- LAS ZONAS con nombre, en coordenadas del tablero ---------- */
export const ZONAS = {
  calles: CALLES.map(c => ({ p: c.p, w: c.w })),
  costa: { p: CALLES[0].p, nota: 'el camino de la costa: entra por el borde derecho (x = 18) en z ≈ 2,75; por ahí llega el grupo de Gwrych a la granja' },
  via: { xs: VIA.xs, z0: VIA.z0, z1: VIA.z1, tramoEstacion: VIA.estacion, nota: 'el tramo de la estación en la vía del norte lo trae la estación de pueblo.js' },
  pasoNivel: { ...PASO_NIVEL },
  castillo: { ...CASTILLO, nota: 'la roca y el castillo con sus puentes son de piezas; no se caminan' },
  muralla: MURALLA, muelle: { ...MUELLE, y: 0, borde: [[MUELLE.x0, MUELLE.z], [MUELLE.x1, MUELLE.z]] },
  estuario: { poligonos: L.ESTUARIO, nivel: NIVEL, flujo: [-1, 0], nota: 'el nivel sube y baja con la marea (valle.marea())' },
  loma: LOMA, huertos: HUERTOS.map(h => ({ ...h })), muros: MUROS, ovejas: OVEJAS, barcas: BARCAS,
  telon: { arboles: ARBOLES.filter(t => t.x < E0 || t.z < E0), peaje: [4.9, -2.55] },
  piezas: PIEZAS_A,
};

/* ============================================================
   EL SUELO: el relieve con sus colores por vértice (bordes suaves) y por cara en lo empinado; el año lo repinta
   ============================================================ */
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const TONOS_TELON = ['#8fae69', '#87a663', '#98b672', '#a1b878', '#8aa866'], TONOS_HELECHO = ['#a3bd7a', '#9cb874', '#a8c07f'];
const TONOS_ADOQUIN = ['#bdb5a3', '#b2aa97', '#c6bfae', '#aaa18d', '#c0b8a6'], TONOS_BALASTO = ['#a49b8b', '#9a9182', '#ada595'];
const TONOS_PIE = [CW.rocaL, CW.roca, '#9d978a', CW.gravaD];
const CORTE = [CW.roca, CW.rocaD, CW.rocaL, CW.piedraD];
const K_PAS = 0, K_CAL = 1, K_TEL = 2, K_ARE = 3, K_COR = 4, K_VIA = 5, K_PIE = 6, K_MUE = 7;
/* cómo vira cada material con el año [color, cuánto] (primavera, verano, otoño, invierno) */
const VIRA_PASTO = [['#a4cf72', 0.28], null, ['#b3a865', 0.3], ['#c9d0c6', 0.42]];
const VIRA_TEL = [['#9fca70', 0.25], ['#a9b468', 0.15], ['#b48d52', 0.5], ['#c2c8bf', 0.45]];
const VIRA_PIEDRA = [null, null, null, ['#d7dbd8', 0.22]];
const LEJOS = new THREE.Color('#c5cfd2'), C1 = new THREE.Color(), C2 = new THREE.Color();
const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
function zona(x, z, y) {
  if (y < NIVEL + 0.1) return K_ARE;
  if (enMuelle(x, z)) return K_MUE;
  if (enVia(x, z, 0.1) && z > VIA.z0) return K_VIA;
  if (enCalle(x, z) || enPasoNivel(x, z)) return K_CAL;
  if (x > CASTILLO.x0 - 0.35 && x < CASTILLO.x1 + 0.2 && z > CASTILLO.y0 - 0.3 && z < CASTILLO.y1 + 0.35) return K_PIE;
  if (x < E0 || z < E0) return K_TEL;
  return K_PAS;
}
function tono(q, e, out) {
  const vira = V => { if (V[e]) out.lerp(C2.set(V[e][0]), V[e][1]); };
  out.copy(q.c0);
  if (q.k === K_PAS) { if (q.m > 0.82) out.copy(q.c1); vira(VIRA_PASTO); }
  else if (q.k === K_TEL) { if (q.m > 0.78) out.copy(q.c1); vira(VIRA_TEL); }
  else if (q.k === K_CAL || q.k === K_VIA || q.k === K_PIE || q.k === K_MUE || q.k === K_COR) vira(VIRA_PIEDRA);
  if (q.lejos) out.lerp(LEJOS, q.lejos);
  return out;
}
const R = 0.2;
const ejes = a0 => { const l = []; for (let u = E1; u > a0 + 1e-6; u -= R) l.unshift(Math.round(u * 1000) / 1000); l.unshift(a0); return l; };
const XS = ejes(X0), ZS = ejes(Z0);
export function suelo(K) {
  const NX = XS.length, NZ = ZS.length, H = XS.map(x => ZS.map(z => alturaDe(x, z)));
  const pts = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = XS[i], z = ZS[j], y = H[i][j], k = zona(x, z, y);
    const c0 = new THREE.Color(k === K_ARE ? veteado(TONOS_ARENA, x, z) : k === K_CAL ? veteado(TONOS_ADOQUIN, x, z, 6) : k === K_VIA ? veteado(TONOS_BALASTO, x, z, 5)
      : k === K_PIE ? veteado(TONOS_PIE, x, z, 4) : k === K_MUE ? veteado(TONOS_GRAVA, x, z, 4) : k === K_TEL ? veteado(TONOS_TELON, x, z, 3) : veteado(TONOS_PASTO, x, z, 3));
    const c1 = new THREE.Color(k === K_TEL ? veteado(TONOS_HELECHO, x, z, 3) : veteado(['#a7c77f', '#a0c279', '#acc985'], x, z, 3));
    const fuera = Math.max(E0 - x, E0 - z, 0);
    pts.push({ k, c0, c1, m: mancha(x, z), lejos: fuera > 0 ? Math.min(1, fuera / 5) * 0.28 : 0, c: new THREE.Color() });
  }
  const pos = [], ref = [], cortes = [], va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, q, s) => {
    if (Math.max(p[1], q[1], s[1]) < NIVEL - 0.28) return;                        // el lecho, siempre bajo el agua
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    const x = (p[0] + q[0] + s[0]) / 3, z = (p[2] + q[2] + s[2]) / 3;
    if (Math.abs(n.y) < 0.75) { cortes.push({ k: K_COR, c0: new THREE.Color(veteado(CORTE, x, z, 4)), ini: pos.length / 3, lejos: 0 }); for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(-1); } }
    else for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(v[3]); }
  };
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) {
    const P = (a, b) => [XS[a], H[a][b], ZS[b], a * NZ + b];
    const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j), e = P(i + 1, j + 1);
    if (Math.abs(a[1] - e[1]) <= Math.abs(b[1] - d[1])) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); propia(geo);
  const otro = new THREE.Color();
  const pintar = ({ i, j = i, k = 0 }) => {
    const arr = col.array;
    for (const q of pts) { tono(q, i, q.c); if (k > 0 && j !== i) q.c.lerp(tono(q, j, otro), k); }
    for (let t = 0; t < ref.length; t++) { if (ref[t] < 0) continue; const c = pts[ref[t]].c, o = t * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    for (const q of cortes) { tono(q, i, C1); if (k > 0 && j !== i) C1.lerp(tono(q, j, otro), k); for (let t = 0; t < 3; t++) { const o = (q.ini + t) * 3; arr[o] = C1.r; arr[o + 1] = C1.g; arr[o + 2] = C1.b; } }
    col.needsUpdate = true;
  };
  pintar({ i: 2 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}
/* la losa: el corte en las dos caras que mira la cámara (x = 18 y z = 18) */
export function losa(K) {
  const pos = [], col = [], c = new THREE.Color(), P = 0.1;
  const CAPAS = [[-0.07, 9, '#6f8f4e'], [-0.24, -0.07, CW.tierra], [-0.46, -0.24, CW.rocaD], [FONDO, -0.46, CW.rocaS]];
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const Q = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [Q(pa, ya0), Q(pb, Math.max(yb0, yb1)), Q(pa, Math.max(ya0, ya1)), Q(pa, ya0), Q(pb, yb0), Q(pb, Math.max(yb0, yb1))]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  for (const enX of [true, false]) {
    const u0 = enX ? Z0 : X0, N = Math.ceil((E1 - u0) / P - 1e-6);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * P, pb = Math.min(E1, pa + P), ha = enX ? alturaDe(E1, pa) : alturaDe(pa, E1), hb = enX ? alturaDe(E1, pb) : alturaDe(pb, E1);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, recibe: false, side: THREE.DoubleSide });
}

/* ============================================================
   LO CONSTRUIDO DEL VALLE: la vía con su terraplén y el paso a nivel, la muralla, el muelle
   ============================================================ */
export function vias(K) {
  const g = new THREE.Group(), { xs, z0, z1 } = VIA, [e0, e1] = VIA.estacion;
  // el terraplén de balasto bajo las dos vías, con su cuneta de piedra a los lados
  const xc = (xs[0] + xs[1]) / 2, ancho = xs[1] - xs[0] + 0.78;
  pon(g, K.malla(K.caja(r2(ancho), 0.03, r2(z1 - z0)), CW.balasto, { grosor: 0.002, sombra: false }), xc, 0.006, (z0 + z1) / 2);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.05, 0.05, r2(z1 - z0)), CW.piedraD, { sinTinta: true }), xc + s * (ancho / 2 + 0.03), 0.025, (z0 + z1) / 2);
  // las vías (via() de comun corre a lo largo de x: se gira); la del norte, sin el tramo de la estación
  const tramo = (x, a, b) => { if (b - a < 0.05) return; const v = via(K, r2(b - a), { ancho: 0.62 }); v.position.set(x, 0.015, (a + b) / 2); v.rotation.y = PI / 2; g.add(v); };
  tramo(xs[0], z0, e0); tramo(xs[0], e1, z1); tramo(xs[1], z0, z1);
  // EL PASO A NIVEL: el tablón entre los rieles, los portones blancos (abiertos, a lo largo de la vía) y la casilla del guardabarrera
  const pz = PASO_NIVEL.z, pw = PASO_NIVEL.w;
  for (const x of xs) pon(g, K.malla(K.caja(0.46, 0.03, r2(pw)), '#8a6e50', { grosor: 0.0015 }), x, 0.1, pz);
  pon(g, K.malla(K.caja(r2(PASO_NIVEL.x1 - PASO_NIVEL.x0), 0.02, r2(pw)), TONOS_ADOQUIN[1], { sinTinta: true, sombra: false }), (PASO_NIVEL.x0 + PASO_NIVEL.x1) / 2, 0.012, pz);
  for (const [x, s] of [[xs[0] - 0.42, -1], [xs[1] + 0.42, 1]]) for (const dz of [-1, 1]) {
    const zp = pz + dz * (pw / 2 + 0.05);
    pon(g, K.malla(K.caja(0.05, 0.36, 0.05), '#f1eee6', O(0.0015)), x, 0.18, zp);
    const p = K.malla(K.caja(0.04, 0.12, 0.62), '#f1eee6', O(0.0015)); p.position.set(x, 0.22, zp + dz * 0.33); g.add(p);
    pon(g, K.malla(K.caja(0.042, 0.03, 0.08), CW.rojo, { sinTinta: true }), x, 0.24, zp + dz * 0.33);
    pon(g, K.malla(K.cilindro(0.025, 0.025, 0.01, 10), CW.rojo, { sinTinta: true }), x + s * 0.026, 0.3, zp).rotation.z = PI / 2;   // el disco rojo, apagado (el oscurecimiento)
  }
  const cs = new THREE.Group(); cs.position.set(xs[1] + 0.78, 0, pz + 0.55); g.add(cs);
  pon(cs, K.malla(K.caja(0.36, 0.36, 0.3), CW.cal, O(0.002)), 0, 0.18, 0);
  const t = K.malla(K.cono(0.3, 0.2, 4), CW.pizarra, O(0.002)); t.rotation.y = PI / 4; t.scale.set(1, 1, 0.85); t.position.y = 0.46; cs.add(t);
  pon(cs, K.malla(K.caja(0.12, 0.2, 0.02), CW.puertaVerde, { sinTinta: true }), -0.18 - 0.001, 0.12, 0).rotation.y = PI / 2;
  return g;
}
export function muralla(K) {
  const g = new THREE.Group(), [a, b] = MURALLA;
  g.add(lienzo(K, a, b, { h: 0.92, grueso: 0.18, afuera: 1 }));
  for (const p of [a, b]) { const t = torre(K, { r: 0.24, h: 1.12, saeteras: 1, semilla: Math.round(p[0] * 3) }); t.position.set(p[0], 0, p[1]); g.add(t); }
  return g;
}
export function muelle(K) {
  const g = new THREE.Group(), L_ = MUELLE.x1 - MUELLE.x0, xc = (MUELLE.x0 + MUELLE.x1) / 2;
  // el muro de piedra derecho al agua y la losa del borde
  const muro = K.malla(K.caja(r2(L_), r2(-LECHO + 0.02), 0.22), CW.piedraD, O(0.003)); muro.position.set(xc, (LECHO + 0.02) / 2, MUELLE.z - 0.1); g.add(muro);
  pon(g, K.malla(K.caja(r2(L_ + 0.04), 0.04, 0.3), CW.piedraL, O(0.002)), xc, 0.02, MUELLE.z + 0.02);
  // las hiladas del muro (tiras más oscuras) y el verdín de la marea
  for (let y = LECHO + 0.12; y < -0.02; y += 0.11) pon(g, K.malla(K.caja(r2(L_ + 0.004), 0.012, 0.004), CW.piedraS, { sinTinta: true, sombra: false }), xc, y, MUELLE.z - 0.211);
  pon(g, K.malla(K.caja(r2(L_ + 0.006), 0.07, 0.004), '#5d6b4c', { sinTinta: true, sombra: false }), xc, NIVEL + 0.02, MUELLE.z - 0.212);
  // la escalera que baja al agua, pegada al muro
  for (let i = 0; i < 4; i++) pon(g, K.malla(K.caja(0.4, 0.06, 0.16), i % 2 ? CW.piedra : CW.piedraL, O(0.0015)), MUELLE.escalera + i * 0.0, -0.06 - i * 0.12, MUELLE.z - 0.29 - i * 0.12);
  // los bolardos de hierro y un rollo de cabo
  for (let x = MUELLE.x0 + 0.5; x < MUELLE.x1 - 0.2; x += 1.15) { pon(g, K.malla(K.cilindro(0.035, 0.045, 0.1, 8), CW.hierroD, O(0.0015)), x, 0.09, MUELLE.z + 0.06); pon(g, K.malla(K.cilindro(0.05, 0.05, 0.02, 8), CW.hierroD, { sinTinta: true }), x, 0.15, MUELLE.z + 0.06); }
  pon(g, K.malla(K.toro(0.06, 0.02, PI * 2, 0.6), '#b59a6a', { sinTinta: true }), MUELLE.x0 + 1.1, 0.06, MUELLE.z + 0.18).rotation.x = PI / 2;
  // las cajas de pescado y una red tendida
  pon(g, K.malla(K.caja(0.2, 0.1, 0.14), '#9a7a58', O(0.0015)), MUELLE.x1 - 1.0, 0.09, MUELLE.z + 0.22);
  pon(g, K.malla(K.caja(0.18, 0.08, 0.13), '#8a6c4c', O(0.0015)), MUELLE.x1 - 0.8, 0.08, MUELLE.z + 0.3);
  return g;
}

/* ============================================================
   EL ESTUARIO: el agua con su marea, los bancos de arena de la bajamar, las barcas y el reflejo de la luna
   ============================================================ */
/* la marea por estación (el «crecida» de ESTACIONES_CONWY) y su vaivén suave */
const CRECIDA = [1.05, 0.95, 1.1, 1.0];
const TINTE_AGUA = ['#ffffff', '#f4fbfb', '#eef2f0', '#d9e0e2'];
const texLuna = () => textura('cw-va-luna', 32, 128, (g, w, h) => {
  for (let i = 0; i < 40; i++) { const y = h3(i, 1) * h, a = 0.25 + 0.75 * Math.sin(PI * y / h), l = 4 + h3(i, 2) * 14; g.fillStyle = `rgba(235,240,255,${(0.5 * a).toFixed(2)})`; g.fillRect(w / 2 - l / 2 + (h3(i, 3) - 0.5) * 8, y, l, 1.6); }
});
export function estuario(K, vivos = []) {
  const g = new THREE.Group();
  const w = E1 - X0, d = 2.3 - Z0, geo = uvMundo(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), 'agua');
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  const mat = K.matMapa(tex, { emissive: new THREE.Color('#000000') });
  const agua = new THREE.Mesh(propia(geo), mat); agua.position.set((X0 + E1) / 2, NIVEL, (Z0 + 2.3) / 2); agua.receiveShadow = true; agua.userData.vivo = true; g.add(agua);
  // el agua en el corte de la losa (x = 18), que sube y baja con la marea
  const cols = []; for (let z = Z0; z < 2.25; z += 0.1) cols.push([z, alturaDe(E1, z)]);
  const pc = new Float32Array((cols.length - 1) * 18), gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.BufferAttribute(pc, 3));
  const cortina = new THREE.Mesh(propia(gc), K.mat(CW.aguaD, { side: THREE.DoubleSide })); cortina.userData.vivo = true; g.add(cortina);
  const subirCortina = y => {
    let o = 0;
    for (let i = 0; i < cols.length - 1; i++) {
      const [za, ha] = cols[i], [zb, hb] = cols[i + 1], ba = Math.min(ha, y), bb = Math.min(hb, y), x = E1 + 0.002;
      for (const [zz, yy] of [[za, ba], [zb, bb], [za, y], [za, y], [zb, bb], [zb, y]]) { pc[o++] = x; pc[o++] = yy; pc[o++] = zz; }
    }
    gc.attributes.position.needsUpdate = true; gc.computeVertexNormals(); gc.computeBoundingSphere();
  };
  // los bancos de arena (asoman cuando baja la marea)
  for (const [x, z, bw, bd] of BANCOS) { const b = banco(K, bw, bd, { y: NIVEL - 0.09, semilla: Math.round(x * 3), color: CW.arena }); b.position.set(x, 0, z); g.add(b); }
  // las barcas: se mecen con la marea
  const barcas = new THREE.Group(); barcas.userData.vivo = true; g.add(barcas);
  BARCAS.forEach(([x, z, c, ry], i) => { const b = barca(K, { color: c, semilla: 4 + i, mastil: i % 3 !== 1 }); b.position.set(x, NIVEL - 0.03, z); b.rotation.y = ry; b.userData.f = h3(i, 7) * 6; barcas.add(b); });
  // el reflejo de la luna en el mar (la única luz del oscurecimiento, y no es nuestra): una estela que mira a la cámara
  const ml = new THREE.MeshBasicMaterial({ map: texLuna(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const gl = propia(new THREE.PlaneGeometry(0.7, 3.4)); gl.rotateX(-PI / 2);
  const luna = new THREE.Mesh(gl, ml); luna.rotation.y = PI / 4; luna.position.set(15.2, NIVEL + 0.01, -0.9); luna.renderOrder = 4; luna.visible = false; luna.userData.vivo = true; g.add(luna);
  let crecida = 0, nivel = NIVEL;
  /* la marea: un vaivén de ±0,04 cada ~90 s sobre lo que sube la estación */
  const marea = t => NIVEL + crecida + 0.04 * Math.sin(t * 0.07);
  vivos.push(t => {
    tex.offset.set(-0.02 * t, 0.004 * Math.sin(t * 0.2));
    nivel = marea(t); agua.position.y = nivel; luna.position.y = nivel + 0.01;
    if (Math.abs(nivel - (g.userData.yc ?? 0)) > 0.004) { subirCortina(nivel); g.userData.yc = nivel; }
    barcas.children.forEach(b => { b.position.y = nivel - 0.03 + 0.008 * Math.sin(t * 1.3 + b.userData.f); b.rotation.z = 0.04 * Math.sin(t * 0.9 + b.userData.f); });
    ml.opacity = luna.userData.v * (0.75 + 0.25 * Math.sin(t * 1.7));
  });
  luna.userData.v = 0;
  subirCortina(NIVEL);
  g.userData.vestir = (i, k = 0, j = i) => {
    crecida = ((CRECIDA[i] * (1 - k) + CRECIDA[j] * k) - 1) * 0.3;
    const c = new THREE.Color(TINTE_AGUA[i]); if (k > 0 && j !== i) c.lerp(new THREE.Color(TINTE_AGUA[j]), k); mat.color.copy(c);
  };
  g.userData.noche = v => { luna.userData.v = v; luna.visible = v > 0.02; mat.emissive.set('#1c2a3a').multiplyScalar(0.35 * v); };
  g.userData.nivel = () => nivel;
  g.userData.vestir(2);
  return g;
}

/* ============================================================
   EL TELÓN: los montes de Snowdonia (con su nieve de invierno), las lomas del borde izquierdo y la casita del peaje
   ============================================================ */
export function telon(K) {
  const g = new THREE.Group(), nevados = new Map();
  /* una fila de montes a lo largo de una línea, por tramos, cada uno con el alto que le permite su lugar. Los de la fila de atrás
     (los azulados) llevan su material propio: el invierno los empolva de nieve */
  const fila = (pa, pb, n, op) => {
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = pa[0] + (pb[0] - pa[0]) * f, z = pa[1] + (pb[1] - pa[1]) * f, Lt = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / n;
      const alto = Math.min(op.alto, altoPermitido(x + z - op.prof * 0.6) / 1.18);
      if (alto < 0.18) continue;
      const m = montes(K, Lt * 1.15, { semilla: op.semilla + i, n: 2, alto, prof: op.prof });
      m.position.set(x, op.y ?? 0, z); m.rotation.y = op.ry; g.add(m);
      if (op.nieve) m.traverse(o => {
        if (!o.isMesh || o.userData.tinta || !o.material || !o.material.color) return;
        const hx = o.material.color.getHexString();
        if (hx !== CW.lejos.slice(1) && hx !== CW.lejosD.slice(1)) return;
        if (!nevados.has(o.material)) { const c = o.material.clone(); c.userData.base = c.color.clone(); nevados.set(o.material, c); }
        o.material = nevados.get(o.material);
      });
    }
  };
  fila([-2.4, -3.3], [12.9, -3.3], 6, { alto: 2.1, prof: 0.55, ry: 0, semilla: 3, nieve: true, y: 0.2 });
  fila([-2.25, 2.4], [-2.25, 17.6], 5, { alto: 1.15, prof: 0.6, ry: PI / 2, semilla: 7, nieve: true, y: 0.25 });
  const p = casaGalesa(K, { w: 0.55, d: 0.45, pisos: 1, muro: 'piedra', chimeneas: 1, semilla: 7 }); p.position.set(4.9, alturaDe(4.9, -2.55), -2.55); g.add(p);
  const blanco = new THREE.Color('#e9edef');
  g.userData.vestir = (i, k = 0, j = i) => { const w = (i === 3 ? 1 - k : 0) + (j === 3 && j !== i ? k : 0); for (const m of nevados.values()) m.color.copy(m.userData.base).lerp(blanco, 0.6 * w); };
  return g;
}

/* ============================================================
   EL CAMPO: los árboles, los muros de piedra seca, las ovejas, el pasto en matas que el año tiñe y LOS HUERTOS
   ============================================================ */
export function campo(K, libreEpoca = () => true) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  for (let i = ARBOLES.length - 1; i >= 0; i--) { const t = ARBOLES[i]; if (t.x >= E0 && t.z >= E0 && (reservado(t.x, t.z, 0.2) || !libreEpoca(t.x, t.z, 0.22))) ARBOLES.splice(i, 1); }
  for (const t of ARBOLES) { const a = arbol(K, t.t, t.s, t.sem); a.position.set(t.x, alturaDe(t.x, t.z) - 0.02, t.z); g.add(a); }
  // LOS MUROS DE PIEDRA SECA: piedras grises apiladas a lo largo de cada segmento (instanciadas), con su albardilla de lajas
  const piedras = [];
  for (const [x0, z0, x1, z1] of MUROS) {
    const Lm = Math.hypot(x1 - x0, z1 - z0), n = Math.round(Lm / 0.11), a = Math.atan2(z1 - z0, x1 - x0);
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f;
      if (x > E0 - 0.15 && z > E0 - 0.15) continue;
      if (enAgua(x, z) || enCalle(x, z, 0.05) || enVia(x, z, 0.1) || L.enCastillo(x, z, 0.3)) continue;
      piedras.push([x, alturaDe(x, z), z, a, i]);
    }
  }
  const mp = [K.instancias(K.caja(1, 1, 1), CW.piedra, piedras.length, { grosor: 0.002 }), K.instancias(K.caja(1, 1, 1), CW.piedraD, piedras.length, { grosor: 0.002 })], kp = [0, 0];
  piedras.forEach(([x, y, z, a, i]) => { const w = i % 2, hh = 0.2 + h3(x, z) * 0.05; o.position.set(x, y + hh / 2, z); o.rotation.set(0, -a, (h3(i, x) - 0.5) * 0.08); o.scale.set(0.12, hh, 0.1); o.updateMatrix(); mp[w].setMatrixAt(kp[w]++, o.matrix); });
  const alb = K.instancias(K.caja(1, 1, 1), CW.piedraL, piedras.length, { sinTinta: true }); let ka = 0;
  piedras.forEach(([x, y, z, a, i]) => { if (i % 2) return; o.position.set(x, y + 0.255, z); o.rotation.set(0, -a, 0); o.scale.set(0.2, 0.03, 0.13); o.updateMatrix(); alb.setMatrixAt(ka++, o.matrix); });
  mp.forEach((m, w) => { contar(m, kp[w]); m.instanceMatrix.needsUpdate = true; g.add(m); }); contar(alb, ka); alb.instanceMatrix.needsUpdate = true; g.add(alb);
  // LAS OVEJAS galesas: el vellón crema, la cara y las patas negras
  const ov = OVEJAS.filter(([x, z]) => !enAgua(x, z)), N = ov.length;
  const cuerpo = K.instancias(K.esfera(1, 0.5), '#ece6d6', N, { grosor: 0.003 }), cabeza = K.instancias(K.esfera(1, 0.4), '#2e2a28', N, { grosor: 0.002 }), patas = K.instancias(K.caja(0.025, 0.08, 0.025), '#2e2a28', N * 4, { sinTinta: true });
  ov.forEach(([x, z, r], i) => {
    const y = alturaDe(x, z), c = Math.cos(r), s = Math.sin(r);
    o.rotation.set(0, r, 0); o.position.set(x, y + 0.12, z); o.scale.set(0.11, 0.075, 0.075); o.updateMatrix(); cuerpo.setMatrixAt(i, o.matrix);
    o.position.set(x + c * 0.13, y + 0.135, z - s * 0.13); o.scale.set(0.045, 0.04, 0.035); o.updateMatrix(); cabeza.setMatrixAt(i, o.matrix);
    [[0.06, 0.04], [0.06, -0.04], [-0.06, 0.04], [-0.06, -0.04]].forEach(([a, b], k) => { o.position.set(x + c * a + s * b, y + 0.04, z - s * a + c * b); o.scale.setScalar(1); o.updateMatrix(); patas.setMatrixAt(i * 4 + k, o.matrix); });
  });
  for (const m of [cuerpo, cabeza, patas]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  // EL PASTO en matas (el año lo tiñe; en el invierno, escarchado)
  const cand = [];
  for (let i = 0; i < 9000 && cand.length < 1100; i++) {
    const x = X0 + 0.15 + h3(i, 1, 7) * (E1 - X0 - 0.3), z = Z0 + 0.15 + h3(i, 2, 7) * (E1 - Z0 - 0.3), y = alturaDe(x, z);
    if (y < NIVEL + 0.15 || enCalle(x, z, 0.08) || enVia(x, z, 0.12) || enPasoNivel(x, z) || enMuralla(x, z, 0.1) || enMuelle(x, z) || L.enCastillo(x, z, 0.25) || pendiente(x, z) > 0.6) continue;
    if (x >= E0 && z >= E0 && (enPieza(x, z, 0.05) || reservado(x, z, 0.05) || !libreEpoca(x, z, 0.05) || enHuertoN(x, z, HUERTOS.length, 0.08) >= 0)) continue;
    if (ARBOLES.some(t => Math.hypot(x - t.x, z - t.z) < 0.18)) continue;
    cand.push([x, y, z, i]);
  }
  const tonosP = [CW.pasto, CW.pastoD, CW.pastoL], geoC = K.cono(0.045, 0.12, 4);
  const pastos = tonosP.map(cc => { const m = K.instancias(geoC, cc, cand.length, { sinTinta: true, sombra: false }); m.material = m.material.clone(); m.userData.base = new THREE.Color(cc); return m; }), kc = [0, 0, 0];
  cand.forEach(([x, y, z, i]) => { const t = i % 3; for (let j = 0; j < 1; j++) { o.position.set(x, y + 0.05, z); o.rotation.set((h3(i, 4) - 0.5) * 0.5, 0, (h3(i, 5) - 0.5) * 0.5); o.scale.setScalar(0.7 + h3(i, 6) * 0.6); o.updateMatrix(); pastos[t].setMatrixAt(kc[t]++, o.matrix); } });
  pastos.forEach((m, t) => { contar(m, kc[t]); m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  // LOS HUERTOS: la tierra labrada con su borde de tablas, los surcos de papas, las coles y las varas de las arvejas
  const huertos = new THREE.Group(); huertos.userData.vivo = true; g.add(huertos);
  const tierras = [], surcos = [], coles = [], varas = [], matas = [];
  HUERTOS.forEach((h, n) => {
    const w = h.x1 - h.x0, d = h.z1 - h.z0, cx = (h.x0 + h.x1) / 2, cz = (h.z0 + h.z1) / 2;
    tierras.push([cx, cz, w, d, n]);
    const filas = Math.max(2, Math.floor(d / 0.16)), largo = w - 0.16;
    for (let f = 0; f < filas; f++) {
      const z = h.z0 + 0.1 + f * (d - 0.2) / Math.max(1, filas - 1), tipo = (f + n) % 3;
      if (tipo === 0) { surcos.push([cx, z, largo, n]); for (let x = h.x0 + 0.12; x < h.x1 - 0.08; x += 0.13) matas.push([x, z, n]); }
      else if (tipo === 1) for (let x = h.x0 + 0.13; x < h.x1 - 0.08; x += 0.15) coles.push([x, z, n]);
      else for (let x = h.x0 + 0.16; x < h.x1 - 0.1; x += 0.24) varas.push([x, z, n]);
    }
  });
  const mT = K.instancias(K.caja(1, 1, 1), '#6e5640', tierras.length, { grosor: 0.002, sombra: false }), mB = K.instancias(K.caja(1, 1, 1), '#9a7a58', tierras.length * 4, { sinTinta: true });
  const mS = K.instancias(K.caja(1, 1, 1), '#5e4836', surcos.length, { sinTinta: true, sombra: false }), mM = K.instancias(K.esfera(1, 0.35), '#6f9a4c', matas.length, { sinTinta: true });
  const mC = K.instancias(K.esfera(1, 0.45), '#7ea27a', coles.length, { grosor: 0.002 }), mV = K.instancias(K.cono(0.07, 0.34, 4), '#a58a5e', varas.length, { sinTinta: true }), mVh = K.instancias(K.esfera(1, 0.35), '#5f8d45', varas.length, { sinTinta: true });
  const ord = { mT: [], mB: [], mS: [], mM: [], mC: [], mV: [] };
  tierras.forEach(([x, z, w, d, n], i) => {
    const y = alturaDe(x, z); o.rotation.set(0, 0, 0); o.position.set(x, y + 0.02, z); o.scale.set(w, 0.04, d); o.updateMatrix(); mT.setMatrixAt(i, o.matrix); ord.mT.push(n);
    [[0, d / 2, w + 0.04, 0.03], [0, -d / 2, w + 0.04, 0.03], [w / 2, 0, 0.03, d], [-w / 2, 0, 0.03, d]].forEach(([dx, dz, sx, sz], k) => { o.position.set(x + dx, y + 0.04, z + dz); o.scale.set(sx, 0.08, sz); o.updateMatrix(); mB.setMatrixAt(i * 4 + k, o.matrix); ord.mB.push(n); });
  });
  surcos.forEach(([x, z, l, n], i) => { o.position.set(x, alturaDe(x, z) + 0.05, z); o.scale.set(l, 0.03, 0.07); o.rotation.set(0, 0, 0); o.updateMatrix(); mS.setMatrixAt(i, o.matrix); ord.mS.push(n); });
  matas.forEach(([x, z, n], i) => { o.position.set(x, alturaDe(x, z) + 0.08, z); o.scale.set(0.055, 0.04, 0.055); o.rotation.set(0, h3(i, 1) * 3, 0); o.updateMatrix(); mM.setMatrixAt(i, o.matrix); ord.mM.push(n); });
  coles.forEach(([x, z, n], i) => { o.position.set(x, alturaDe(x, z) + 0.075, z); o.scale.set(0.055, 0.045, 0.055); o.rotation.set(0, h3(i, 2) * 3, 0); o.updateMatrix(); mC.setMatrixAt(i, o.matrix); ord.mC.push(n); });
  varas.forEach(([x, z, n], i) => { const y = alturaDe(x, z); o.position.set(x, y + 0.21, z); o.scale.setScalar(1); o.rotation.set(0, PI / 4, 0); o.updateMatrix(); mV.setMatrixAt(i, o.matrix); o.position.set(x, y + 0.2, z); o.scale.set(0.06, 0.13, 0.06); o.updateMatrix(); mVh.setMatrixAt(i, o.matrix); ord.mV.push(n); });
  const listas = [[mT, ord.mT], [mB, ord.mB], [mS, ord.mS], [mM, ord.mM], [mC, ord.mC], [mV, ord.mV], [mVh, ord.mV]];
  for (const [m] of listas) { m.instanceMatrix.needsUpdate = true; huertos.add(m); }
  const puestos = ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.18 }));
  let est = { i: 2, k: 0, j: 3 }, nH = 0;
  const cc = new THREE.Color(), c2 = new THREE.Color();
  const tinte = (base, e, out) => { out.copy(base); const V = VIRA_PASTO[e]; if (V) out.lerp(c2.set(V[0]), V[1]); return out; };
  function aplicar() {
    const { i, k, j } = est, dom = k < 0.5 ? i : j;
    pastos.forEach(m => { tinte(m.userData.base, i, cc); if (k > 0 && j !== i) cc.lerp(tinte(m.userData.base, j, new THREE.Color()), k); m.material.color.copy(cc); });
    // los huertos: cuántos se ven (están ordenados por huerto) y qué crece en cada estación
    const hasta = lista => { let n = 0; while (n < lista.length && lista[n] < nH) n++; return n; };
    for (const [m, l] of listas) contar(m, hasta(l));
    mM.visible = dom === 0 || dom === 1; mVh.visible = dom === 1 || dom === 2; mV.visible = dom !== 3;
    huertos.visible = nH > 0;
  }
  function vestir(i, k = 0, j = i) { est = { i, k, j }; aplicar(); }
  function huertosV(v) { nH = Math.round(cl01(v) * HUERTOS.length); HUERTOS_VISTOS = nH; aplicar(); return nH; }
  aplicar();
  return { g, puestos, vestir, huertos: huertosV };
}

/* el tren de la LMS (el de comun.js; (el tren vivo lo pone la época). ponerTren(o, z, iv): la locomotora en z de la vía
   iv (0, la del norte; 1, la del sur), con los coches detrás, hacia el portal del tubular */
export const tren = trenKit;
export function ponerTren(o, z, iv = 1) { o.rotation.y = PI / 2; o.position.set(VIA.xs[iv], 0.015, z); return o; }

/* ============================================================
   TODO EL VALLE de una vez: lo quieto (que la época funde: lo vivo, lo instanciado y lo transparente se salta solo), el año, los
   huertos y la noche del oscurecimiento
   ============================================================ */
export function crearValle(K, vivos = [], { libre: libreEpoca } = {}) {
  const quieto = new THREE.Group();
  const s = suelo(K), es = estuario(K, vivos), tel = telon(K), cam = campo(K, libreEpoca);
  quieto.add(s, losa(K), vias(K), muralla(K), muelle(K), es, tel, cam.g);
  let pasoAño = null;
  /* el año: acepta la estación del motor ({ i, k, sig }) o { i, j, k } */
  const año = e => {
    const i = ((e.i % NE) + NE) % NE, k = Math.round((e.k || 0) * 40) / 40, j = e.j ?? (i + 1) % NE, p = `${i}|${j}|${k}`;
    if (p === pasoAño) return; pasoAño = p;
    s.userData.pintar({ i, j, k }); es.userData.vestir(i, k, j); tel.userData.vestir(i, k, j); cam.vestir(i, k, j);
  };
  const estacion = (e, k = 0) => año({ i: typeof e === 'number' ? e : Math.max(0, ESTACIONES.indexOf(e)), k });
  /* los huertos «Dig for Victory»: de 0 (ninguno, a la llegada) a 1 (todos); devuelve cuántos se ven */
  const huertos = v => cam.huertos(v);
  /* EL OSCURECIMIENTO: ni farolas ni ventanas; solo la luna en el agua */
  const noche = v => es.userData.noche(Math.max(0, Math.min(1, v)));
  año({ i: 2, k: 0 }); huertos(0);
  return { quieto, suelo: s, estuario: es, rio: es, telon: tel, veg: cam, año, estacion, huertos, noche, marea: () => es.userData.nivel(), farolas: [], puestos: cam.puestos };
}
