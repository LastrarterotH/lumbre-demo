/* ============================================================
   santiniketan/valle
   Santiniketan en 3D (época id 11, la escuela de Tagore, 1901-1930), el tablero A de la hoja
   (juego3d/bocetos/santiniketan.html, santiniketan/tablero.js, TABLEROS.A) SIN LAS PIEZAS: el templo de vidrio con la
   Chhatimtala, los seis saberes, los hoyos y sus árboles, la campana, la feria, el baúl y la gente son de piezas.js,
   maquetas.js y epocas/epoca11.js. Aquí va lo de abajo y lo del fondo:
   - EL TERRENO: la tierra roja de laterita de Birbhum, casi pelada a la llegada; la MESETA del templo en la esquina del
     fondo (0,6 de alto), con su escalera de ladrillo y la rampa de la Chhatimtala hundida en el borde; el estanque del riego
     al pie de la meseta; los caminos de tierra apisonada entre las anclas (los de lugares.js, más dos sobre la meseta y el
     de Surul); los caminitos de la khoai entre las celdas; el pasto ralo que AVANZA con la época (`verdor`, de 0 a 1: la
     tierra roja se pone verde a medida que crece la arboleda).
   - EL AÑO de las seis estaciones bengalíes (`estacion`): el calor (la tierra pálida, el pasto pajizo, el polvo que corre,
     el Kopai bajo), las lluvias (la laterita mojada y oscura, el verde intenso, los charcos en los caminos, el estanque y el
     río crecidos y turbios, los arrozales inundados con sus brotes), el otoño (el arroz alto y verde, las plumas blancas del
     kash en la orilla), el rocío (el arroz dorado), el frío (el rastrojo y las parvas, la neblina baja sobre el río y los
     campos) y la primavera (los campos en barbecho y los palash, la «llama del bosque», en flor).
   - EL BORDE Y EL TELÓN: detrás del borde z = 2, las cárcavas de la khoai, los barrancos rojos y el río Kopai con su otra
     orilla; detrás del borde x = 2, la llanura de Birbhum con los arrozales, la vía de Bolpur (con su puente sobre el
     Kopai), las chozas santal, las palmeras tal y los sal. El tren vivo lo pone la época (`tren(K)`, `ponerTren`).
   - LA GRILLA por donde anda la gente (`pisable`): no se camina el escarpe de la meseta (se sube por la escalera o por la
     rampa), ni el estanque, ni las celdas de los hoyos (sí sus caminitos), ni el río.
   Las posiciones salen de lugares.js (la única fuente de la geometría). Coordenadas del tablero: x, z de 2 a 18; la losa
   llega a LOSA.x0, LOSA.z0. La cámara mira desde +x +z.
   ============================================================ */
import * as THREE from 'three';
import { SN, TONOS_LATERITA, TONOS_PASTO, TONOS_ARENA, pon, r2, O, h3, propia, textura, arbol } from './comun.js';
import * as L from './lugares.js';

const PI = Math.PI;
export const E0 = 2, E1 = 18, X0 = L.LOSA.x0, Z0 = L.LOSA.z0, D0 = Math.min(X0, Z0), FONDO = -0.85, NIVEL = -0.5;
export const TABLERO = 'A';
export const MESETA = L.MESETA, MESETA_Y = L.MESETA.h, RIO = L.RIO;
/* las seis estaciones bengalíes (ritu), en el orden de ESTACIONES_SANTI del motor (14-reglas) */
export const ESTACIONES = ['calor', 'lluvias', 'otoño', 'rocío', 'frío', 'primavera'];
const NE = ESTACIONES.length;
/* la escalera de ladrillo del templo (baja a lo largo de +z) y la rampa de la Chhatimtala, hundida en el borde de la meseta */
export const ESCALERA = { x: L.ESCALERA.x, w: 1.0, z0: L.ESCALERA.y, n: 4, paso: 0.18 }; ESCALERA.z1 = ESCALERA.z0 + ESCALERA.n * ESCALERA.paso;
export const RAMPA = { x: 10.0, w: 0.8, z0: 6.3, z1: 7.9 };
/* el estanque del riego: el hueco (la pieza puede ponerle sus escalones) */
export const ESTANQUE = { x: L.ESTANQUE.x, z: L.ESTANQUE.y, r: L.ESTANQUE.r, fondo: -0.42 };
/* los caminos: los de lugares.js, más el de la meseta (del templo a la escalera), el de la clase (de la Chhatimtala a la rampa) y
   el de Surul (del camino de la izquierda a la fila de Surul, entre los hoyos y Sriniketan) */
export const CAMINOS = [
  ...L.CAMINOS,
  { p: [[5.3, 5.35], [5.3, 7.05]], w: 0.9, meseta: true },
  { p: [[10.0, 5.25], [10.0, 6.3]], w: 0.7, meseta: true },
  { p: [[2.2, 15.6], [7.2, 15.6]], w: 0.55 },
];
/* las celdas de la khoai (4 × 3, de 2 baldosas) y las de Surul (4, de 1,2), en coordenadas del tablero */
export const HOYOS = Array.from({ length: 16 }, (_, i) => { const p = L.hoyoXY(i); return { i, x: p.x, z: p.y, lado: i < 12 ? L.KHOAI.paso : L.SURUL.paso, surul: i >= 12 }; });
export const KHOAI = { x0: L.KHOAI.centro.x - L.KHOAI.w / 2, x1: L.KHOAI.centro.x + L.KHOAI.w / 2, z0: L.KHOAI.centro.y - L.KHOAI.d / 2, z1: L.KHOAI.centro.y + L.KHOAI.d / 2 };
const SU = L.SURUL, KS = { x0: SU.x0 - SU.paso / 2 - 0.2, x1: SU.x0 + 3.5 * SU.paso + 0.2, z0: SU.y - SU.paso / 2 - 0.2, z1: SU.y + SU.paso / 2 + 0.2 };

/* cuántas instancias se dibujan (también las del casco de tinta, que comparte las matrices: si no, dibuja las que sobran en el origen) */
const contar = (m, n) => { m.count = n; if (m.userData.casco) m.userData.casco.count = n; };
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl01 = v => Math.min(1, Math.max(0, v));
function dPoli(p, x, z) {
  let d = 1e9;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
export const enCamino = (x, z, m = 0) => CAMINOS.some(c => dPoli(c.p, x, z) < c.w / 2 + m);
export const enKhoai = (x, z, m = 0) => (x > KHOAI.x0 - m && x < KHOAI.x1 + m && z > KHOAI.z0 - m && z < KHOAI.z1 + m) || (x > KS.x0 - m && x < KS.x1 + m && z > KS.z0 - m && z < KS.z1 + m);
/* ¿en qué celda de hoyo cae? (el índice del motor, o -1). La celda sin sus caminitos: 1,8 de las de 2 y 0,9 de las de 1,2 */
export function enHoyo(x, z, m = 0) {
  for (const h of HOYOS) { const a = h.surul ? 0.45 : 0.85; if (Math.abs(x - h.x) < a + m && Math.abs(z - h.z) < a + m) return h.i; }
  return -1;
}
export const enEstanque = (x, z, m = 0) => Math.hypot(x - ESTANQUE.x, z - ESTANQUE.z) < ESTANQUE.r + m;
export const enEscalera = (x, z) => Math.abs(x - ESCALERA.x) < ESCALERA.w / 2 && z > ESCALERA.z0 - 0.15 && z < ESCALERA.z1 + 0.05;
export const enRampa = (x, z) => Math.abs(x - RAMPA.x) < RAMPA.w / 2 && z > RAMPA.z0 - 0.1 && z < RAMPA.z1 + 0.05;

/* ---------- EL RELIEVE (el de hacerRelieve de la hoja, con la escalera, la rampa y el estanque de verdad) ---------- */
function base(x, z) {
  const m = MESETA, b = m.b;
  const fx = Math.min(sm(m.x0 - b, m.x0, x), sm(m.x1 + b, m.x1, x)), fz0 = sm(m.z0 - b, m.z0, z);
  let fz1 = sm(m.z1 + b, m.z1, z);
  // la rampa: una bajada larga y suave hundida en el borde (con sus paredes a los lados)
  const wR = 1 - sm(RAMPA.w / 2, RAMPA.w / 2 + 0.16, Math.abs(x - RAMPA.x));
  if (wR > 0) fz1 += (cl01((RAMPA.z1 - z) / (RAMPA.z1 - RAMPA.z0)) - fz1) * wR;
  // la escalera: debajo de los peldaños, una rampa recta (los peldaños la tapan)
  const wS = 1 - sm(ESCALERA.w / 2, ESCALERA.w / 2 + 0.05, Math.abs(x - ESCALERA.x));
  if (wS > 0) fz1 += (cl01((ESCALERA.z1 - z) / (ESCALERA.z1 - ESCALERA.z0)) - fz1) * wS;
  let y = m.h * Math.min(fx, fz0, fz1);
  const d = Math.hypot(x - ESTANQUE.x, z - ESTANQUE.z);
  if (d < ESTANQUE.r + 0.15) { const f = sm(ESTANQUE.r + 0.12, ESTANQUE.r - 0.14, d); y = y * (1 - f) + ESTANQUE.fondo * f; }
  return y;
}
/* los dedos de las cárcavas a lo largo del borde del fondo */
const dedo = s => Math.pow(Math.max(0, Math.sin(s * 2.3 + 1.4 * Math.sin(s * 0.61 + 1))), 2);
export function alturaDe(x, z) {
  const r = RIO, w = z, s = x;
  if (w >= r.k0) { const f = Math.max(0, 1 - (w - r.k0) / 0.7); return base(x, z) - 0.32 * dedo(s) * f * f; }
  const b0 = base(x, r.k0);
  if (w >= r.r0) { const t = (r.k0 - w) / (r.k0 - r.r0); return b0 + (-0.58 - b0) * sm(0, 1, t) - (0.3 * dedo(s) + 0.07 * Math.sin(s * 5.3 + w * 4)) * Math.sin(PI * t); }
  if (w >= r.r1) return -0.8;
  return -0.8 + 0.66 * sm(r.r1, r.r1 - 0.5, w);
}
export const altura = alturaDe, alturaPaso = alturaDe;
/* lo empinado (el escarpe de la meseta, las paredes del estanque, los barrancos) */
export const pendiente = (x, z, e = 0.08) => Math.hypot(alturaDe(x + e, z) - alturaDe(x - e, z), alturaDe(x, z + e) - alturaDe(x, z - e)) / (2 * e);
export const enMeseta = (x, z) => alturaDe(x, z) > MESETA_Y - 0.02;
export const enRio = (x, z) => z < RIO.r0 + 0.1 && z > RIO.r1 - 0.45;
export const enAgua = (x, z) => enRio(x, z) || enEstanque(x, z, -0.05);

/* ---------- dónde van las piezas (de lugares.js): el valle no pone pasto ni árboles encima ----------
   cajas [x0, x1, z0, z1] en baldosas; la época puede sumar las suyas en RESERVAS antes de armar la vegetación */
const cajaGirada = (x, z, w, d, ry = 0, m = 0) => { const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hw = (w * c + d * s) / 2 + m, hd = (w * s + d * c) / 2 + m; return [x - hw, x + hw, z - hd, z + hd]; };
export const PIEZAS_A = {
  templo: cajaGirada(L.TEMPLO.x, L.TEMPLO.y, L.TEMPLO.w, L.TEMPLO.d, 0, 0.1),
  chhatimtala: cajaGirada(L.CHHATIMTALA.x, L.CHHATIMTALA.y, L.CHHATIMTALA.w + 0.4, L.CHHATIMTALA.d + 1.9, 0),
  ...Object.fromEntries(Object.entries(L.SABERES).map(([k, s]) => [k, cajaGirada(s.x, s.y, s.w * s.esc, s.d * s.esc, s.ry, 0.05)])),
  feria: cajaGirada(L.FERIA.x, L.FERIA.y, 1.9, 1.3),
  campana: cajaGirada(L.CAMPANA.x, L.CAMPANA.y, 0.6, 0.6),
  semillas: cajaGirada(L.DEPOSITO_SEMILLAS.x, L.DEPOSITO_SEMILLAS.y, 0.9, 0.7),
  herencias: cajaGirada(L.HERENCIAS.x, L.HERENCIAS.y, 0.9, 0.7),
  baul: cajaGirada(L.BAUL.x, L.BAUL.y, 1.0, 1.0),
};
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const enPieza = (x, z, m = 0) => Object.values(PIEZAS_A).some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

/* ---------- EL TELÓN: la vía, los arrozales, las chozas y los árboles (de la hoja, corridos para que nada se corte arriba) ---------- */
export const VIA = { x: -1.15, z0: Z0, z1: E1, puente: [RIO.r1 - 0.6, RIO.k0 + 0.05] };
/* los campos de arroz de la llanura [x0, x1, z0, z1]: a los dos lados de la vía, sin pisar el camino de Bolpur ni las chozas */
const CAMPOS = [[-2.32, -1.56, 2.25, 7.35], [-2.32, -1.56, 8.5, 17.85], [-0.72, 0.72, 8.5, 12.15], [-0.72, 0.02, 13.35, 17.85]];
export const ARROZALES = CAMPOS.flatMap(([x0, x1, z0, z1], c) => {
  const nx = Math.max(1, Math.round((x1 - x0) / 0.72)), nz = Math.max(1, Math.round((z1 - z0) / 0.82)), w = (x1 - x0) / nx, d = (z1 - z0) / nz, out = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push({ x0: x0 + i * w, x1: x0 + (i + 1) * w, z0: z0 + j * d, z1: z0 + (j + 1) * d, c, s: c * 37 + i * 7 + j });
  return out;
});
const enArrozal = (x, z, m = 0) => CAMPOS.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);
export const CHOZAS = [[0.45, 15.6, 0.4], [0.55, 4.7, -0.3], [-0.35, 3.55, 0.5], [1.15, 13.1, -0.2], [16.9, -2.85, 0.3]];
/* los árboles fijos: los del telón (tal, sal, mango y los palash que florecen en la primavera) y los dos sueltos del tablero (el sal
   junto a la casa Santiniketan y el mango del baul, al borde derecho). La época los quita si caen en una pieza (RESERVAS) */
const CAND = [
  // las palmeras tal: altas y solas, en los bordos de los arrozales y en la otra orilla (las del rincón del fondo, más bajas)
  ['tal', 'grande', -1.9, 6.4, 0.8],['tal', 'grande', 0.3, 12.8, 0.92], ['tal', 'grande', -0.2, 17.3, 0.96], ['tal', 'grande', -1.6, 8.6, 0.84],
  ['tal', 'grande', -1.95, 14.2, 0.9], ['tal', 'grande', 7.0, -2.75, 0.7], ['tal', 'grande', 11.8, -2.9, 0.82], ['tal', 'grande', 15.4, -2.7, 0.9],
  ['tal', 'joven', 3.3, -2.85, 1.0], ['tal', 'joven', 0.45, 6.9, 1.0],
  // los sal y los mangos de la llanura
  ['sal', 'grande', -1.95, 11.3, 0.62], ['mango', 'grande', -2.0, 16.2, 0.7], ['mango', 'grande', 9.3, -2.85, 0.62], ['sal', 'grande', 13.6, -2.85, 0.6],
  ['mango', 'joven', 1.25, 2.6, 1.0], ['sal', 'joven', 17.6, -2.4, 1.0],
  // los palash (Butea monosperma): un sal joven de copa, que en la primavera se cubre de flores rojo anaranjadas
  ['palash', 'joven', 1.35, 16.75, 1.15], ['palash', 'joven', 1.25, 9.05, 1.1], ['palash', 'joven', 5.2, -2.95, 1.05],
  // los del tablero (TABLEROS.A): el sal de la casa Santiniketan y el mango del baul
  /* (el mango del baul va al filo del tablero, no en MANGO.x = 17,5, que cae sobre el camino de la derecha: su copa da sombra al camino) */
  ['sal', 'grande', 12.4, 2.7, 0.8], ['mango', 'grande', 17.78, L.MANGO.y, 0.78],
];
export const ARBOLES = CAND.filter(([, , x, z]) => (x < E0 || z < E0) ? !enAgua(x, z) && !enCamino(x, z, 0.2) : !enCamino(x, z, 0.04) && !enKhoai(x, z, 0.2) && pendiente(x, z) < 0.3)
  .map(([esp, edad, x, z, s], i) => ({ esp, edad, x, z, s, sem: 50 + i }));

/* ---------- ¿se camina? (para el A* de los paseantes y para que las luces nazcan donde se puede). Sin las piezas: la época suma el
   templo, la Chhatimtala, los edificios y los árboles que se plantan ---------- */
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  if (enEstanque(x, z, 0.18)) return false;
  if (enHoyo(x, z) >= 0) return false;
  if (!enEscalera(x, z) && pendiente(x, z) > 0.45) return false;                 // el escarpe de la meseta y las paredes de la rampa
  for (const t of ARBOLES) if (Math.abs(x - t.x) < 0.25 && Math.abs(z - t.z) < 0.25 && Math.hypot(x - t.x, z - t.z) < 0.2) return false;
  return true;
}
export const libre = pisable;
/* la lista de lo que estorba, para quien prefiera rectángulos y círculos */
export const OBSTACULOS = () => [
  ...ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.2, tipo: 'tronco' })),
  ...HOYOS.map(h => { const a = h.surul ? 0.45 : 0.85; return { x0: h.x - a, x1: h.x + a, z0: h.z - a, z1: h.z + a, tipo: 'hoyo', i: h.i }; }),
  { x: ESTANQUE.x, z: ESTANQUE.z, r: ESTANQUE.r + 0.18, tipo: 'estanque' },
  { tipo: 'escarpe', nota: 'el borde de la meseta: pendiente(x, z) > 0,45, salvo la escalera (x ≈ 5,3) y la rampa (x ≈ 10)' },
];

/* ---------- LAS ZONAS con nombre, en coordenadas del tablero ---------- */
export const ZONAS = {
  meseta: { ...MESETA, y: MESETA_Y, nota: 'lo alto: el templo y la Chhatimtala (piezas) van a y = MESETA_Y; se sube por la escalera o la rampa' },
  escalera: { x: ESCALERA.x, z0: ESCALERA.z0, z1: ESCALERA.z1, ancho: ESCALERA.w },
  rampa: { x: RAMPA.x, z0: RAMPA.z0, z1: RAMPA.z1, ancho: RAMPA.w },
  caminos: CAMINOS.map(c => ({ p: c.p, w: c.w })),
  khoai: { ...KHOAI, surul: { ...KS }, celdas: HOYOS.map(h => ({ i: h.i, x: h.x, z: h.z, lado: h.lado })), nota: 'las celdas son de piezas (hoyos y árboles); el valle pinta la tierra y los caminitos entre ellas' },
  estanque: { ...ESTANQUE },
  rio: { z0: RIO.r1, z1: RIO.r0, x0: X0, x1: E1, flujo: [-1, 0], nota: 'el Kopai, detrás del borde z = 2, bajo los barrancos' },
  telon: { via: VIA, arrozales: CAMPOS, chozas: CHOZAS, arboles: ARBOLES.filter(t => t.x < E0 || t.z < E0) },
  piezas: PIEZAS_A,
};

/* ============================================================
   EL SUELO: un relieve continuo con los colores por zona, que el año y el verdor repintan
   ============================================================ */
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const TONOS_KHOAI = ['#c97d55', '#c27650', '#cf845a', '#bf7550'], TONOS_CAMINO = ['#b3603b', '#ad5a37', '#b96741'];
const TONOS_TELON = ['#b4be72', '#aab868', '#bcc47c', '#a6b363', '#c2c582'];
const CORTE = [SN.lateritaD, SN.lateritaS, '#b86a46', '#c97a52'], CORTE_HONDO = [SN.corte1, SN.lateritaS, '#8a4a34'];
const K_LAT = 0, K_CAM = 1, K_KHO = 2, K_TEL = 3, K_COR = 4, K_HON = 5, K_ARE = 6;
/* cuánto verde por estación (se suma al del verdor) y cómo vira cada material: [color, cuánto] */
const VERDE_E = [-0.1, 0.22, 0.15, 0.06, -0.03, 0.0];
const VIRA_PASTO = [['#cdb979', 0.55], ['#6aa645', 0.62], ['#97b55c', 0.4], ['#adb064', 0.32], ['#c4bf8c', 0.42], ['#b9c26e', 0.15]];
const VIRA_LAT = [['#ebbc95', 0.3], ['#b0573a', 0.32], ['#c97a52', 0.1], null, ['#dcaa8f', 0.16], ['#e2a37a', 0.08]];
const VIRA_CAM = [['#d39f7a', 0.32], ['#93452b', 0.38], ['#a85a3a', 0.12], null, ['#c48c6e', 0.14], null];
const VIRA_COR = [['#d99a74', 0.15], ['#7c3a26', 0.25], null, null, null, null];
const NIEBLA_E = [0.42, 0.12, 0.2, 0.26, 0.3, 0.3];                    // la bruma de la lejanía: el polvo del calor la sube
const LEJOS = new THREE.Color('#e6d9c2'), C1 = new THREE.Color(), C2 = new THREE.Color();
/* las manchas del pasto: ruido suave con algo de grano (la misma de la hoja) */
const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
/* el umbral de verde: con verdor 0 (la llegada) un poco; con 1, casi todo el tablero */
const verdeDe = (v, e) => 0.08 + 0.66 * v + VERDE_E[e];
function zona(x, z) {
  if (enCamino(x, z)) return K_CAM;
  if (x < E0 || z < E0) return K_TEL;
  if (enKhoai(x, z)) return K_KHO;
  return K_LAT;
}
function tono(q, e, v, out) {
  const vira = (V) => { if (V[e]) out.lerp(C2.set(V[e][0]), V[e][1]); };
  if (q.k === K_COR || q.k === K_HON) { out.copy(q.c0); vira(VIRA_COR); }
  else if (q.k === K_ARE) out.copy(q.c0);
  else if (q.k === K_CAM) { out.copy(q.c0); vira(VIRA_CAM); }
  else {
    const g = verdeDe(v, e), um = q.k === K_TEL ? 0.42 - VERDE_E[e] * 1.5 :q.k === K_KHO ? 1 - g * 0.55 : 1 - g;
    if (q.m > um) { out.copy(q.c1); vira(VIRA_PASTO); }
    else { out.copy(q.c0); vira(VIRA_LAT); }
  }
  if (q.lejos) out.lerp(LEJOS, q.lejos * NIEBLA_E[e] / 0.3);
  return out;
}
/* la grilla, alineada con el borde del frente (x, z = 18) para que el borde del tablero caiga en una línea */
const R = 0.2;
const ejes = a0 => { const l = []; for (let u = E1; u > a0 + 1e-6; u -= R) l.unshift(Math.round(u * 1000) / 1000); l.unshift(a0); return l; };
const XS = ejes(X0), ZS = ejes(Z0);
/* los barrancos rojos de la khoai, en estratos (las capas de la laterita que el agua dejó a la vista) */
const ESTRATOS = ['#c4774d', '#b5653f', '#cf8a5c', '#a85f3e', '#d39467', '#b86a46'];
const enBarranco = (x, z, y) => z < RIO.k0 + 0.35 && z > RIO.r0 - 0.12 && y > -0.62;
const estrato = (x, y, z) => ESTRATOS[Math.abs(Math.floor(y * 11 + Math.sin(x * 1.7) * 0.35 + 40)) % ESTRATOS.length];
/* EL SUELO. El color va por vértice de la grilla (los bordes de los caminos y de las manchas quedan suaves, sin dientes); los
   triángulos empinados (el escarpe de la meseta, las paredes del estanque) llevan el color del corte, entero */
export function suelo(K) {
  const NX = XS.length, NZ = ZS.length, H = XS.map(x => ZS.map(z => alturaDe(x, z)));
  // los puntos de la grilla: su zona y sus colores
  const pts = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = XS[i], z = ZS[j], y = H[i][j];
    const k = enBarranco(x, z, y) ? K_HON : y < -0.3 ? K_ARE : zona(x, z);
    const c0 = new THREE.Color(k === K_HON ? estrato(x, y, z) : k === K_ARE ? veteado(TONOS_ARENA, x, z) : k === K_CAM ? veteado(TONOS_CAMINO, x, z, 3)
      : k === K_KHO ? veteado(TONOS_KHOAI, x, z, 3) : veteado(TONOS_LATERITA, x, z, 3));
    const c1 = new THREE.Color(k === K_TEL ? veteado(TONOS_TELON, x, z, 3) : veteado(TONOS_PASTO, x, z, 3));
    const fuera = Math.max(E0 - x, E0 - z, 0);
    pts.push({ k, c0, c1, m: mancha(x, z), lejos: fuera > 0 ? Math.min(1, fuera / 4) * 0.3 : 0, c: new THREE.Color() });
  }
  const pos = [], ref = [], cortes = [], va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, q, s) => {
    if (Math.max(p[1], q[1], s[1]) < -0.64) return;                               // el lecho del río, siempre bajo el agua
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    const x = (p[0] + q[0] + s[0]) / 3, y = (p[1] + q[1] + s[1]) / 3, z = (p[2] + q[2] + s[2]) / 3;
    if (Math.abs(n.y) < 0.8 && !enBarranco(x, z, y)) {
      cortes.push({ k: K_COR, c0: new THREE.Color(y < -0.3 ? veteado(CORTE_HONDO, x, z, 4) : veteado(CORTE, x, z, 4)), ini: pos.length / 3, lejos: 0 });
      for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(-1); }
    } else for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(v[3]); }
  };
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) {
    const P = (a, b) => [XS[a], H[a][b], ZS[b], a * NZ + b];
    const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j), e = P(i + 1, j + 1);
    // el corte de la celda por la diagonal que sigue el relieve (menos dientes en el borde de la meseta)
    if (Math.abs(a[1] - e[1]) <= Math.abs(b[1] - d[1])) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); propia(geo);
  const otro = new THREE.Color();
  const pintar = ({ i, j = i, k = 0, v = 0 }) => {
    const arr = col.array;
    for (const q of pts) { tono(q, i, v, q.c); if (k > 0 && j !== i) q.c.lerp(tono(q, j, v, otro), k); }
    for (let t = 0; t < ref.length; t++) { if (ref[t] < 0) continue; const c = pts[ref[t]].c, o = t * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    for (const q of cortes) {
      tono(q, i, v, C1); if (k > 0 && j !== i) C1.lerp(tono(q, j, v, otro), k);
      for (let t = 0; t < 3; t++) { const o = (q.ini + t) * 3; arr[o] = C1.r; arr[o + 1] = C1.g; arr[o + 2] = C1.b; }
    }
    col.needsUpdate = true;
  };
  pintar({ i: 0 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}

/* ---------- la losa: el corte en las dos caras que mira la cámara (x = 18 y z = 18), por capas, siguiendo el relieve ---------- */
export function losa(K) {
  const pos = [], col = [], c = new THREE.Color(), P = 0.1;
  const CAPAS = [[-0.07, 9, SN.lateritaD], [-0.22, -0.07, SN.corte1], [-0.34, -0.22, SN.corte2], [FONDO, -0.34, '#6a372a']];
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

/* ---------- la escalera de ladrillo del templo (con sus pretiles) y los caminitos de la khoai ---------- */
function escalera(K) {
  const g = new THREE.Group(), { n, paso, w } = ESCALERA, h = MESETA_Y;
  for (let i = 0; i < n; i++) {
    const top = h * (1 - i / n) + 0.012, bot = h * (1 - (i + 1) / n) - 0.04;
    pon(g, K.malla(K.caja(w, r2(top - bot), paso + 0.01), i % 2 ? SN.ladrillo : SN.ladrilloD, O(0.002)), ESCALERA.x, (top + bot) / 2, ESCALERA.z0 + (i + 0.5) * paso);
    pon(g, K.malla(K.caja(w - 0.04, 0.012, 0.035), '#d9a080', { sinTinta: true, sombra: false }), ESCALERA.x, top + 0.003, ESCALERA.z0 + i * paso + 0.02);   // el canto gastado
  }
  // los pretiles: dos muretes que bajan con la escalera
  const L_ = ESCALERA.z1 - ESCALERA.z0 + 0.12, ang = Math.atan2(h, ESCALERA.z1 - ESCALERA.z0);
  for (const s of [-1, 1]) {
    const m = K.malla(K.caja(0.1, 0.16, r2(L_ / Math.cos(ang))), SN.ladrilloD, O(0.002));
    m.position.set(ESCALERA.x + s * (w / 2 + 0.05), h / 2 + 0.07, (ESCALERA.z0 + ESCALERA.z1) / 2); m.rotation.x = ang; g.add(m);
    pon(g, K.malla(K.caja(0.14, 0.2, 0.14), SN.ladrillo, O(0.002)), ESCALERA.x + s * (w / 2 + 0.05), 0.1, ESCALERA.z1 + 0.02);
  }
  return g;
}
function caminitos(K) {
  const g = new THREE.Group(), cam = (w, d, x, z) => pon(g, K.malla(K.caja(r2(w), 0.016, r2(d)), SN.arena, { sinTinta: true, sombra: false }), x, 0.008, z);
  const C = L.KHOAI.paso, xs = [0, 1, 2, 3].map(i => L.KHOAI.x0 + i * C), zs = [0, 1, 2].map(j => L.KHOAI.y0 + j * C);
  for (let i = 0; i <= 4; i++) cam(0.2, 3 * C + 0.2, xs[0] - C / 2 + i * C, zs[1]);
  for (let j = 0; j <= 3; j++) cam(4 * C + 0.2, 0.2, (xs[0] + xs[3]) / 2, zs[0] - C / 2 + j * C);
  // la fila de Surul: un caminito delante y detrás, y los cortes entre celdas
  const P = SU.paso, sx0 = SU.x0 - P / 2, sx1 = SU.x0 + 3.5 * P;
  for (const dz of [-P / 2, P / 2]) cam(sx1 - sx0 + 0.16, 0.16, (sx0 + sx1) / 2, SU.y + dz);
  for (let i = 0; i <= 4; i++) cam(0.16, P + 0.16, sx0 + i * P, SU.y);
  return g;
}

/* ============================================================
   EL AGUA: el Kopai bajo los barrancos, el estanque del riego y los charcos de las lluvias
   ============================================================ */
const texAgua = () => textura('sn-va-agua', 64, 64, (g, w, h) => {
  g.fillStyle = '#7fb3b6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 12; g.fillStyle = i % 3 ? '#6fa3a8' : '#a3cdca'; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(h3(i, 7) * w, h3(i, 8) * h, 4, 1);
}, { repetir: true });
/* el agua turbia del monzón: el Kopai y el estanque bajan color de la laterita */
const texTurbia = () => textura('sn-va-turbia', 64, 64, (g, w, h) => {
  g.fillStyle = '#a99178'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 30; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 14; g.fillStyle = i % 3 ? '#9a8068' : '#c7b7a2'; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
  g.fillStyle = 'rgba(225,236,240,0.55)'; for (let i = 0; i < 9; i++) { const x = h3(i, 7) * w, l = 5 + h3(i, 9) * 8; g.fillRect(x, h3(i, 8) * h, l, 1.5); }
}, { repetir: true });
const texCharco = () => textura('sn-va-charco', 64, 64, (g, w, h) => {
  const r = g.createRadialGradient(w * 0.45, h * 0.42, 2, w / 2, h / 2, w / 2);
  r.addColorStop(0, '#a9c1c0'); r.addColorStop(0.6, '#8eaaa8'); r.addColorStop(0.86, '#7d8f86'); r.addColorStop(1, '#8a5a40');
  g.fillStyle = r; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(w * 0.3, h * 0.38, 12, 1.5); g.fillRect(w * 0.5, h * 0.56, 7, 1.5);
});
const texBruma = () => textura('sn-va-bruma', 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.55, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
/* el nivel del agua por estación: el Kopai y el estanque bajan en el calor y se llenan con el monzón */
const NIVEL_RIO = [-0.57, -0.47, -0.5, -0.52, -0.54, -0.56], NIVEL_EST = [-0.24, -0.07, -0.09, -0.12, -0.16, -0.2];
/* el agua turbia del monzón (el Kopai baja color de la laterita) */
const TINTE_AGUA = ['#ffffff', '#ffffff', '#f4eee2', '#f8f5ee', '#ffffff', '#ffffff'];
/* una malla de agua hecha de las celdas de la grilla que pueden quedar bajo el agua (su orilla sigue el relieve: no flota) */
function aguaGrilla(K, dentro, techo, mat) {
  const pos = [], uv = [];
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const x0 = XS[i], x1 = XS[i + 1], z0 = ZS[j], z1 = ZS[j + 1];
    if (!dentro((x0 + x1) / 2, (z0 + z1) / 2)) continue;
    if (Math.min(alturaDe(x0, z0), alturaDe(x1, z0), alturaDe(x0, z1), alturaDe(x1, z1)) > techo) continue;
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x0, z1], [x1, z1], [x1, z0]]) { pos.push(x, 0, z); uv.push(x / 1.4, -z / 1.4); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const m = new THREE.Mesh(propia(geo), mat); m.receiveShadow = true; m.userData.vivo = true; return m;
}
export function rio(K, vivos = []) {
  const g = new THREE.Group();
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  const texE = texAgua().clone(); texE.wrapS = texE.wrapT = THREE.RepeatWrapping; texE.needsUpdate = true;
  const mat = K.matMapa(tex), matE = K.matMapa(texE);
  const tu = texTurbia().clone(); tu.wrapS = tu.wrapT = THREE.RepeatWrapping; tu.needsUpdate = true;
  const tuE = texTurbia().clone(); tuE.wrapS = tuE.wrapT = THREE.RepeatWrapping; tuE.needsUpdate = true;
  const agua = aguaGrilla(K, (x, z) => z < RIO.k0, Math.max(...NIVEL_RIO) + 0.01, mat);
  const est = aguaGrilla(K, (x, z) => enEstanque(x, z, 0.3), Math.max(...NIVEL_EST) + 0.01, matE);
  g.add(agua, est);
  // el agua en el corte de la losa (x = 18): una cortina que sube y baja con el nivel
  const cols = []; for (let z = RIO.r1 - 0.7; z < RIO.k0; z += 0.1) cols.push([z, alturaDe(E1, z)]);
  const pc = new Float32Array((cols.length - 1) * 18), gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.BufferAttribute(pc, 3));
  const matC = K.mat('#5f8f98', { side: THREE.DoubleSide }).clone(), cortina = new THREE.Mesh(propia(gc), matC); cortina.userData.vivo = true; g.add(cortina);
  const subirCortina = y => {
    let o = 0;
    for (let i = 0; i < cols.length - 1; i++) {
      const [za, ha] = cols[i], [zb, hb] = cols[i + 1], ba = Math.min(ha, y), bb = Math.min(hb, y), x = E1 + 0.002;
      for (const [zz, yy] of [[za, ba], [zb, bb], [za, y], [za, y], [zb, bb], [zb, y]]) { pc[o++] = x; pc[o++] = yy; pc[o++] = zz; }
    }
    gc.attributes.position.needsUpdate = true; gc.computeVertexNormals(); gc.computeBoundingSphere();
  };
  // LA BRUMA del frío y del rocío: manchas bajas sobre el río y sobre los arrozales; EL POLVO del calor: manchas cálidas que corren
  const mb = new THREE.MeshBasicMaterial({ map: texBruma(), transparent: true, opacity: 0, depthWrite: false, color: '#f3f1ec' });
  const mp = new THREE.MeshBasicMaterial({ map: texBruma(), transparent: true, opacity: 0, depthWrite: false, color: '#ecc9a0' });
  const gp = propia(new THREE.PlaneGeometry(1, 1)); gp.rotateX(-PI / 2);
  const brumas = [], polvos = [];
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(gp, mb); m.scale.set(2.8 + h3(i, 1) * 0.8, 1, 1.2); m.userData = { vivo: true, x: X0 + i * 3.6, z: -1.35, y: -0.38 + h3(i, 2) * 0.1, f: h3(i, 3) * 6, a: X0 + 0.8, b: E1 - 0.8 }; brumas.push(m); }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(gp, mb); m.scale.set(1.3, 1, 2.6 + h3(i, 4)); m.userData = { vivo: true, eje: 'z', x: -1.1 + h3(i, 5) * 1.4, z: 3 + i * 3.2, y: 0.1 + h3(i, 6) * 0.1, f: h3(i, 7) * 6, a: 2.8, b: E1 - 1.3 }; brumas.push(m); }
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(gp, mp); m.scale.set(1.6 + h3(i, 8) * 1.2, 1, 1.1 + h3(i, 9) * 0.6); m.rotation.y = 0.5; m.userData = { vivo: true, polvo: true, x: 3 + h3(i, 10) * 14, z: 3 + h3(i, 11) * 14, y: 0.2 + h3(i, 12) * 0.35, f: h3(i, 13) * 6 }; polvos.push(m); }
  for (const m of [...brumas, ...polvos]) { m.renderOrder = 3; g.add(m); }
  const animBruma = t => {
    if (mb.opacity > 0.001) for (const m of brumas) {
      const u = m.userData, w = 0.5 + 0.5 * Math.sin(t * 0.13 + u.f), Lr = u.b - u.a, s = ((((u.eje ? u.z : u.x) + t * 0.05) - u.a) % Lr + Lr) % Lr + u.a;
      if (u.eje) m.position.set(u.x, u.y + w * 0.04, s); else m.position.set(s, u.y + w * 0.04, u.z);
      const borde = Math.max(0.05, Math.min(1, (s - u.a) / 1.4, (u.b - s) / 1.4)); m.scale[u.eje ? 'z' : 'x'] = (u.eje ? 2.6 : 2.8) * borde;
    }
    if (mp.opacity > 0.001) for (const m of polvos) {
      const u = m.userData, a = 3.2, b = 17.2, Lr = b - a, x = ((u.x + t * 0.22 - a) % Lr + Lr) % Lr + a, z = ((u.z - t * 0.09 - a) % Lr + Lr) % Lr + a;
      const borde = Math.max(0.05, Math.min(1, (x - a) / 1.5, (b - x) / 1.5, (z - a) / 1.5, (b - z) / 1.5));
      m.position.set(x, u.y + 0.06 * Math.sin(t * 0.7 + u.f), z); m.scale.setScalar(borde); m.scale.x *= 1.6 + h3(u.f, 1); m.scale.z *= 1.2; m.rotation.y = 0.5 + t * 0.05 + u.f;
    }
  };
  vivos.push((t) => { tex.offset.set(0.035 * t, 0); tu.offset.set(0.05 * t, 0); texE.offset.set(0.004 * t, 0.003 * t); tuE.offset.copy(texE.offset); animBruma(t); });
  g.userData.vestir = (i, k = 0, j = i) => {
    const w = e => (i === e ? 1 - k : 0) + (j === e && j !== i ? k : 0), mez = A => A[i] * (1 - k) + A[j] * k;
    const yr = mez(NIVEL_RIO), ye = mez(NIVEL_EST);
    agua.position.y = yr; est.position.y = ye; subirCortina(yr);
    const tA = new THREE.Color(TINTE_AGUA[i]); if (k > 0 && j !== i) tA.lerp(new THREE.Color(TINTE_AGUA[j]), k);
    mat.color.copy(tA); matE.color.copy(tA).lerp(new THREE.Color('#ffffff'), 0.4);
    const turbia = w(1) >= 0.5;                                                    // en las lluvias, el agua color de la laterita
    matC.color.set(turbia ? '#8c7660' : '#5f8f98');
    if ((mat.map === tu) !== turbia) { mat.map = turbia ? tu : tex; matE.map = turbia ? tuE : texE; mat.needsUpdate = matE.needsUpdate = true; }
    mb.opacity = 0.7 * w(4) + 0.38 * w(3); mp.opacity = 0.32 * w(0);
    mb.visible = mb.opacity > 0.01; mp.visible = mp.opacity > 0.01;
  };
  g.userData.vestir(0);
  return g;
}
/* los charcos del monzón: en los caminos, en los caminitos de la khoai y en los bajos de la llanura */
export const CHARCOS = [[3.4, 7.95, 0.34], [8.6, 7.82, 0.28], [12.2, 8.02, 0.3], [16.3, 7.9, 0.26], [7.2, 12.6, 0.24], [7.22, 9.4, 0.2], [11.0, 15.62, 0.28],
  [15.2, 15.65, 0.22], [17.45, 10.5, 0.2], [5.3, 6.1, 0.22], [10.4, 10.65, 0.2], [14.4, 12.6, 0.22], [12.4, 14.6, 0.18], [0.4, 6.4, 0.3], [1.5, 12.0, 0.26], [4.2, 15.62, 0.2], [14.4, 5.3, 0.2]];
function charcos(K) {
  const g = new THREE.Group(), mat = K.matMapa(texCharco()), geo = propia(new THREE.CircleGeometry(1, 18)); geo.rotateX(-PI / 2);
  for (const [x, z, r] of CHARCOS) { const m = new THREE.Mesh(geo, mat); m.scale.set(r * (1.1 + h3(x, z) * 0.5), 1, r * (0.75 + h3(z, x) * 0.3)); m.rotation.y = h3(x, z, 3) * PI; m.position.set(x, alturaDe(x, z) + 0.022, z); m.receiveShadow = true; m.userData.base = m.scale.clone(); g.add(m); }
  g.userData.vivo = true;
  g.userData.vestir = (i, k = 0, j = i) => { const w = (i === 1 ? 1 - k : 0) + (j === 1 && j !== i ? k : 0); g.visible = w > 0.15; g.children.forEach(m => m.scale.set(m.userData.base.x * (0.4 + 0.6 * w), 1, m.userData.base.z * (0.4 + 0.6 * w))); };
  g.userData.vestir(0);
  return g;
}

/* ============================================================
   EL TELÓN: la vía de Bolpur con su puente sobre el Kopai, las chozas santal, los arrozales que el año viste y los árboles
   ============================================================ */
/* la choza santal: barro con zócalo oscuro y techo de paja a cuatro aguas; la puerta se enciende de noche (mat: el de la luz) */
function choza(K, matPuerta, s = 1) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.62 * s, 0.4 * s, 0.48 * s), '#c58459', O(0.003)), 0, 0.2 * s, 0);
  pon(g, K.malla(K.caja(0.64 * s, 0.08 * s, 0.5 * s), '#5a4034', O(0.002)), 0, 0.04 * s, 0);
  // los dibujos blancos del muro santal (una franja con rombos)
  pon(g, K.malla(K.caja(0.63 * s, 0.035 * s, 0.49 * s), '#efe2c8', { sinTinta: true }), 0, 0.3 * s, 0);
  pon(g, K.malla(K.caja(0.14 * s, 0.24 * s, 0.02), matPuerta, { sinTinta: true }), 0.1 * s, 0.13 * s, 0.245 * s);
  const t = K.malla(K.cono(0.55 * s, 0.38 * s, 4), SN.paja, O(0.003)); t.scale.set(1.15, 1, 0.92); t.rotation.y = PI / 4; t.position.y = 0.4 * s + 0.19 * s; g.add(t);
  return g;
}
/* la vía: el terraplén, los durmientes y los rieles, a lo largo de z (de z0 a z1), con el puente de vigas sobre el Kopai */
function via(K) {
  const g = new THREE.Group(), { x, z0, z1 } = VIA, [p0, p1] = VIA.puente;
  const tramo = (a, b) => {
    const Lt = b - a, zc = (a + b) / 2;
    pon(g, K.malla(K.caja(0.62, 0.1, r2(Lt)), '#a8957c', O(0.003)), x, 0.03, zc);
    pon(g, K.malla(K.caja(0.8, 0.05, r2(Lt)), '#bfae92', { sinTinta: true, sombra: false }), x, -0.005, zc);
  };
  tramo(z0, p0); tramo(p1, z1);
  // el puente: dos estribos de ladrillo, dos pilas en el río y las vigas de hierro con sus diagonales
  const yP = 0.08, Lp = p1 - p0;
  for (const z of [p0 + 0.12, p1 - 0.12]) pon(g, K.malla(K.caja(0.8, 0.95, 0.3), SN.ladrilloD, O(0.003)), x, yP - 0.47, z);
  for (const f of [0.36, 0.66]) { const z = p0 + Lp * f; pon(g, K.malla(K.caja(0.5, 0.95, 0.22), SN.ladrillo, O(0.003)), x, -0.4, z); pon(g, K.malla(K.caja(0.58, 0.05, 0.3), SN.blancoD, O(0.002)), x, 0.075, z); }
  pon(g, K.malla(K.caja(0.56, 0.05, r2(Lp)), '#4e4a48', O(0.003)), x, yP + 0.0, (p0 + p1) / 2);
  for (const s of [-1, 1]) {
    pon(g, K.malla(K.caja(0.035, 0.035, r2(Lp)), '#3e4448', O(0.002)), x + s * 0.3, yP + 0.3, (p0 + p1) / 2);
    pon(g, K.malla(K.caja(0.03, 0.03, r2(Lp)), '#3e4448', O(0.002)), x + s * 0.3, yP + 0.04, (p0 + p1) / 2);
    const nd = Math.round(Lp / 0.32);
    for (let i = 0; i < nd; i++) { const z = p0 + (i + 0.5) * Lp / nd, m = K.malla(K.caja(0.022, 0.36, 0.022), '#3e4448', { sinTinta: true }); m.position.set(x + s * 0.3, yP + 0.17, z); m.rotation.x = (i % 2 ? 1 : -1) * 0.62; g.add(m); }
    for (let i = 0; i <= nd; i++) pon(g, K.malla(K.caja(0.022, 0.27, 0.022), '#3e4448', { sinTinta: true }), x + s * 0.3, yP + 0.17, p0 + i * Lp / nd);
  }
  // los durmientes y los rieles, de punta a punta
  const Lv = z1 - z0, n = Math.round(Lv / 0.22), im = K.instancias(K.caja(0.46, 0.025, 0.06), '#6b5444', n, { sinTinta: true }), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * Lv / n; o.position.set(x, (z > p0 && z < p1 ? yP + 0.035 : 0.09), z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true; g.add(im);
  for (const s of [-1, 1]) {
    pon(g, K.malla(K.caja(0.025, 0.03, r2(p0 - z0)), '#5a5a5e', { sinTinta: true }), x + s * 0.15, 0.115, (z0 + p0) / 2);
    pon(g, K.malla(K.caja(0.025, 0.03, r2(z1 - p1)), '#5a5a5e', { sinTinta: true }), x + s * 0.15, 0.115, (p1 + z1) / 2);
    pon(g, K.malla(K.caja(0.025, 0.03, r2(Lp)), '#5a5a5e', { sinTinta: true }), x + s * 0.15, yP + 0.06, (p0 + p1) / 2);
  }
  // los postes del telégrafo a lo largo de la vía
  for (let z = 3.2; z < 18; z += 2.6) { pon(g, K.malla(K.cilindro(0.016, 0.022, 0.75, 5), '#6e5a48', { sinTinta: true }), x - 0.42, 0.37, z); pon(g, K.malla(K.caja(0.16, 0.02, 0.02), '#6e5a48', { sinTinta: true }), x - 0.42, 0.7, z); }
  return g;
}
/* EL TREN DE BOLPUR (la East Indian Railway): la locomotora de vapor con su humo y tres coches granate; el frente a +z.
   Lo pone la época, vivo, con ponerTren(o, u) a lo largo de la vía (u de 0 a 1: del borde del frente al del fondo) */
export function tren(K) {
  const g = new THREE.Group(), y0 = 0.13;
  const cal = K.malla(K.cilindro(0.13, 0.13, 0.72, 12), '#2e3236', O(0.003)); cal.rotation.x = PI / 2; cal.position.set(0, y0 + 0.24, 0.2); g.add(cal);
  pon(g, K.malla(K.caja(0.34, 0.08, 1.05), '#3a3a3e', O(0.003)), 0, y0 + 0.08, 0.05);
  pon(g, K.malla(K.caja(0.34, 0.36, 0.3), '#4a2a26', O(0.003)), 0, y0 + 0.3, -0.3);
  pon(g, K.malla(K.caja(0.38, 0.04, 0.36), '#2a2a2e', O(0.002)), 0, y0 + 0.5, -0.3);
  pon(g, K.malla(K.cilindro(0.045, 0.05, 0.2, 8), '#2a2a2e', O(0.002)), 0, y0 + 0.45, 0.46);
  pon(g, K.malla(K.cilindro(0.03, 0.03, 0.05, 8), '#d8b04a', { sinTinta: true }), 0, y0 + 0.39, 0.1);
  for (const z of [-0.25, 0.05, 0.35]) for (const s of [-1, 1]) { const w = K.malla(K.cilindro(0.08, 0.08, 0.03, 10), '#7a2a24', O(0.0015)); w.rotation.z = PI / 2; w.position.set(s * 0.18, y0 + 0.02, z); g.add(w); }
  const humo = new THREE.Group(); humo.userData.vivo = true;
  for (let i = 0; i < 5; i++) humo.add(K.malla(K.esfera(0.08 + i * 0.03, 0.5), i % 2 ? '#e6e2da' : '#d2cdc4', { sinTinta: true }));
  humo.userData.animar = t => humo.children.forEach((b, i) => { const f = ((t * 0.35 + i / 5) % 1); b.position.set(0.04 * Math.sin(i), y0 + 0.62 + f * 0.9, 0.46 - f * 0.9); b.scale.setScalar(0.6 + f * 1.1); });
  humo.userData.animar(0); g.add(humo);
  for (let k = 0; k < 3; k++) {
    const z = -0.95 - k * 0.92;
    pon(g, K.malla(K.caja(0.36, 0.34, 0.84), k === 1 ? '#7a3a2c' : '#86412f', O(0.003)), 0, y0 + 0.27, z);
    const te = K.malla(K.cilindro(0.2, 0.2, 0.86, 10, 1, true, 0, PI), '#5a5450', O(0.002)); te.rotation.set(PI / 2, 0, PI / 2); te.scale.set(1, 1, 0.35); te.position.set(0, y0 + 0.44, z); g.add(te);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.01, 0.1, 0.12), '#e8d9a8', { sinTinta: true }), s * 0.181, y0 + 0.32, z - 0.3 + i * 0.2);
    for (const dz of [-0.28, 0.28]) for (const s of [-1, 1]) { const w = K.malla(K.cilindro(0.07, 0.07, 0.03, 10), '#2a2a2e', O(0.0015)); w.rotation.z = PI / 2; w.position.set(s * 0.17, y0 + 0.02, z + dz); g.add(w); }
  }
  g.userData.vivo = true; g.userData.largo = 3.7;
  return g;
}
/* el tren en la vía: u = 0, la locomotora entrando por el borde del frente; u = 1, el último coche saliendo por el fondo (va
   hacia −z, la locomotora delante). Sobre el puente sube a su tablero */
export function ponerTren(o, u) {
  /* girado (π), la locomotora va hacia −z: su frente queda 0,55 delante del origen y la cola 3,25 detrás; siempre entero en la losa */
  const a = VIA.z1 - 3.3, b = VIA.z0 + 0.6;
  o.rotation.y = PI; o.position.set(VIA.x, 0.02, a + (b - a) * Math.min(1, Math.max(0, u)));
  return o;
}
/* el arroz por estación: qué se ve en el campo y de qué color es el barro de abajo */
const PISO_ARROZ = ['#d6a882', '#8fb1a6', '#86ad56', '#c9b066', '#c8b27e', '#d1a47c'];
export function arrozales(K) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  // el piso de cada parcela, con su color, y el agua de las lluvias
  const pos = [], cols = [], c = new THREE.Color();
  for (const a of ARROZALES) for (const [x, z] of [[a.x0, a.z0], [a.x0, a.z1], [a.x1, a.z0], [a.x0, a.z1], [a.x1, a.z1], [a.x1, a.z0]]) { pos.push(x, 0.012, z); cols.push(1, 1, 1); }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const cp = new THREE.Float32BufferAttribute(new Float32Array(cols), 3); gp.setAttribute('color', cp); gp.computeVertexNormals();
  const piso = K.malla(propia(gp), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); piso.userData.vivo = true; g.add(piso);
  const pintarPiso = cc => { const base = new THREE.Color(cc); ARROZALES.forEach((a, n) => { c.copy(base).offsetHSL(0, 0, (h3(a.s, 3) - 0.5) * 0.06); for (let t = 0; t < 6; t++) cp.setXYZ(n * 6 + t, c.r, c.g, c.b); }); cp.needsUpdate = true; };
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(0.6, 0.6); tex.needsUpdate = true;
  const ga = propia(gp.clone()); ga.deleteAttribute('color'); ga.setAttribute('uv', new THREE.Float32BufferAttribute(pos.flatMap((v, i) => i % 3 === 0 ? [v / 1.2] : i % 3 === 2 ? [-v / 1.2] : []), 2)); ga.translate(0, 0.012, 0);
  const aguaA = new THREE.Mesh(ga, K.matMapa(tex, { color: new THREE.Color('#d8e6e0') })); aguaA.userData.vivo = true; g.add(aguaA);
  // los bordos (aal) entre parcelas: tiras de tierra con pasto
  const bordos = [];
  for (const a of ARROZALES) { bordos.push([a.x0, a.z0, a.x1, a.z0], [a.x0, a.z0, a.x0, a.z1]); if (a.x1 >= CAMPOS[a.c][1] - 1e-6) bordos.push([a.x1, a.z0, a.x1, a.z1]); if (a.z1 >= CAMPOS[a.c][3] - 1e-6) bordos.push([a.x0, a.z1, a.x1, a.z1]); }
  const ib = K.instancias(K.caja(1, 1, 1), '#c3946a', bordos.length, { sinTinta: true, sombra: false }), ibv = K.instancias(K.caja(1, 1, 1), '#a3a55e', bordos.length, { sinTinta: true, sombra: false });
  bordos.forEach(([x0, z0, x1, z1], n) => { const lx = Math.abs(x1 - x0), lz = Math.abs(z1 - z0); o.position.set((x0 + x1) / 2, 0.025, (z0 + z1) / 2); o.rotation.set(0, 0, 0); o.scale.set(lx + 0.07, 0.05, lz + 0.07); o.updateMatrix(); ib.setMatrixAt(n, o.matrix); o.position.y = 0.052; o.scale.set(lx ? lx + 0.04 : 0.04, 0.008, lz ? lz + 0.04 : 0.04); o.updateMatrix(); ibv.setMatrixAt(n, o.matrix); });
  for (const m of [ib, ibv]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  ibv.material = ibv.material.clone(); const baseBordo = new THREE.Color('#a3a55e');
  // las matas de arroz: los brotes de las lluvias, la mies del otoño y del rocío (el año la dora) y el rastrojo del frío
  const pts = [];
  for (const a of ARROZALES) for (let x = a.x0 + 0.08; x < a.x1 - 0.05; x += 0.12) for (let z = a.z0 + 0.08; z < a.z1 - 0.05; z += 0.13) if (!ARBOLES.some(t => Math.hypot(x - t.x, z - t.z) < 0.22)) pts.push([x, z, pts.length]);
  const geoM = K.cono(0.04, 0.2, 4), mk = (cc, n) => { const m = K.instancias(geoM, cc, n, { sinTinta: true, sombra: false }); m.material = m.material.clone(); m.userData.vivo = true; return m; };
  const brotes = mk('#7fc25a', pts.length), mies = mk('#6fa441', pts.length), rastrojo = mk('#b9a070', pts.length);
  pts.forEach(([x, z, i]) => {
    const j = (h3(i, 1) - 0.5) * 0.04, k = (h3(i, 2) - 0.5) * 0.04, r = h3(i, 3) * 6;
    o.rotation.set((h3(i, 4) - 0.5) * 0.25, r, (h3(i, 5) - 0.5) * 0.25);
    o.position.set(x + j, 0.05, z + k); o.scale.set(0.8, 0.45, 0.8); o.updateMatrix(); brotes.setMatrixAt(i, o.matrix);
    o.position.set(x + j, 0.13, z + k); o.scale.set(1.25, 1.25 + h3(i, 6) * 0.3, 1.25); o.updateMatrix(); mies.setMatrixAt(i, o.matrix);
    o.position.set(x + j, 0.03, z + k); o.scale.set(0.7, 0.25, 0.7); o.updateMatrix(); rastrojo.setMatrixAt(i, o.matrix);
  });
  for (const m of [brotes, mies, rastrojo]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  // las parvas del frío (pilas de paja de arroz junto a las chozas y en las esquinas de los campos)
  const PARVAS = [[0.1, 5.6], [-0.9, 3.0], [1.0, 14.3], [-0.45, 12.6], [-2.1, 7.7], [0.6, 16.6]];
  const parvas = new THREE.Group(); parvas.userData.vivo = true;
  for (const [x, z] of PARVAS) { pon(parvas, K.malla(K.cilindro(0.17, 0.2, 0.2, 9), '#d2ad62', O(0.003)), x, 0.1, z); pon(parvas, K.malla(K.cono(0.2, 0.24, 9), '#dcbb72', O(0.003)), x, 0.32, z); }
  g.add(parvas);
  const TINTE_MIES = ['#6fa441', '#6fa441', '#6fa441', '#d6b24c'], cc2 = new THREE.Color();
  g.userData.vestir = (i, k = 0, j = i) => {
    const w = e => (i === e ? 1 - k : 0) + (j === e && j !== i ? k : 0), dom = k < 0.5 ? i : j;
    c.set(PISO_ARROZ[i]); if (k > 0 && j !== i) c.lerp(cc2.set(PISO_ARROZ[j]), k); pintarPiso('#' + c.getHexString());
    aguaA.visible = w(1) + w(2) * 0.6 > 0.4;
    brotes.visible = dom === 1;
    mies.visible = dom === 2 || dom === 3;
    mies.material.color.set(TINTE_MIES[2]).lerp(cc2.set(TINTE_MIES[3]), w(3));
    rastrojo.visible = dom === 4;
    parvas.visible = dom === 4;
    ibv.material.color.copy(baseBordo).lerp(cc2.set(dom === 1 || dom === 2 ? '#79ad4c' : dom === 0 ? '#c4b07a' : '#a9a764'), 0.6);
  };
  g.userData.vestir(0);
  return g;
}
export function telon(K) {
  const g = new THREE.Group();
  g.add(via(K));
  const matPuerta = K.mat('#3b2f2a').clone(); matPuerta.emissive = new THREE.Color('#000000');
  for (const [x, z, r] of CHOZAS) { const o = choza(K, matPuerta); o.position.set(x, alturaDe(x, z), z); o.rotation.y = r; g.add(o); }
  g.userData.noche = v => matPuerta.emissive.set('#ffb45a').multiplyScalar(0.9 * v);
  return g;
}

/* ============================================================
   LA VEGETACIÓN: los árboles fijos (tal, sal, mango y los palash), el pasto ralo que avanza con el verdor y el kash del otoño
   ============================================================ */
export function vegetacion(K, libreEpoca = () => true) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  for (let i = ARBOLES.length - 1; i >= 0; i--) { const t = ARBOLES[i]; if (t.x >= E0 && t.z >= E0 && (reservado(t.x, t.z, 0.2) || !libreEpoca(t.x, t.z, 0.22))) ARBOLES.splice(i, 1); }
  const palash = [];
  for (const t of ARBOLES) {
    const a = arbol(K, t.esp === 'palash' ? 'sal' : t.esp, t.edad, { semilla: t.sem, escala: t.s, protector: false });
    a.position.set(t.x, alturaDe(t.x, t.z) - 0.02, t.z); g.add(a);
    if (t.esp === 'palash') palash.push(t);
  }
  // las flores del palash (la primavera): racimos rojo anaranjados sobre la copa
  const nF = palash.length * 34, fl = [K.instancias(K.esfera(0.085, 0.4), '#ff3a14', nF, { sinTinta: true }), K.instancias(K.esfera(0.075, 0.4), '#ffae1a', nF, { sinTinta: true })], kf = [0, 0];
  for (const t of palash) for (let f = 0; f < 68; f++) {
    const a = f * 2.399 + t.sem, e = h3(t.sem, f, 3), r = (0.25 + 0.5 * Math.sqrt(h3(t.sem, f, 4))) * t.s * 0.55, w = f % 2;
    o.position.set(t.x + Math.cos(a) * r, alturaDe(t.x, t.z) + (0.62 + e * 0.5) * t.s, t.z + Math.sin(a) * r); o.rotation.set(0, 0, 0); o.scale.setScalar(0.8 + h3(t.sem, f, 5) * 0.6); o.updateMatrix();
    if (kf[w] < nF) fl[w].setMatrixAt(kf[w]++, o.matrix);
  }
  fl.forEach((m, w) => { contar(m, kf[w]); m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  // EL KASH del otoño (Saccharum spontaneum): las plumas blancas en la orilla del Kopai y al pie de los barrancos
  const pk = [];
  for (let i = 0; i < 900 && pk.length < 260; i++) {
    const x = X0 + 0.2 + h3(i, 1, 9) * (E1 - X0 - 0.4), z = Z0 + 0.1 + h3(i, 2, 9) * (RIO.k0 + 0.2 - Z0), y = alturaDe(x, z);
    if (z > RIO.r0 + 0.35 || (z > RIO.r1 - 0.3 && z < RIO.r0 - 0.05) || y < -0.62 || Math.abs(x - VIA.x) < 0.5) continue;
    pk.push([x, y, z, i]);
  }
  const tallo = K.instancias(K.cilindro(0.006, 0.01, 0.34, 3), '#a7a46a', pk.length, { sinTinta: true, sombra: false }), pluma = K.instancias(K.cono(0.045, 0.2, 5), '#f6f3ea', pk.length, { sinTinta: true });
  pk.forEach(([x, y, z, i], n) => {
    const inc = (h3(i, 3) - 0.5) * 0.5, s = 0.8 + h3(i, 4) * 0.5;
    o.rotation.set(0, 0, inc); o.position.set(x, y + 0.17 * s, z); o.scale.setScalar(s); o.updateMatrix(); tallo.setMatrixAt(n, o.matrix);
    o.position.set(x - Math.sin(inc) * 0.36 * s, y + 0.38 * s, z); o.rotation.set(PI, 0, inc); o.updateMatrix(); pluma.setMatrixAt(n, o.matrix);
  });
  const kash = new THREE.Group(); kash.add(tallo, pluma); kash.userData.vivo = true;
  for (const m of [tallo, pluma]) m.instanceMatrix.needsUpdate = true;
  g.add(kash);
  // LAS PIEDRAS de laterita: los nódulos oscuros que el agua deja sueltos al pie del escarpe, en las cárcavas y en el borde del barranco
  const pr = [];
  for (let i = 0; i < 6000 && pr.length < 120; i++) {
    const x = X0 + 0.2 + h3(i, 1, 13) * (E1 - X0 - 0.4), z = Z0 + 0.2 + h3(i, 2, 13) * (E1 - Z0 - 0.4), y = alturaDe(x, z), pe = pendiente(x, z);
    const pie = pe > 0.08 && pe < 0.5 && Math.abs(y) < 0.12 && !enEstanque(x, z, 0.3), barr = z < RIO.k0 + 0.6 && z > RIO.r0 + 0.1 && y > -0.5;
    if (!(pie || barr || (h3(i, 3) < 0.04 && x >= E0 && z >= E0))) continue;
    if (enCamino(x, z, 0.1) || enHoyo(x, z, 0.1) >= 0 || enArrozal(x, z, 0.1) || Math.abs(x - VIA.x) < 0.45 || (x >= E0 && z >= E0 && enPieza(x, z, 0.05))) continue;
    pr.push([x, y, z, i]);
  }
  const piedras = [K.instancias(K.roca(1, 3), '#9a5034', pr.length, { grosor: 0.003 }), K.instancias(K.roca(1, 7), '#b5653f', pr.length, { grosor: 0.003 })], kp = [0, 0];
  pr.forEach(([x, y, z, i]) => { const w = i % 2, s = 0.03 + h3(i, 4) * 0.05; o.position.set(x, y + s * 0.3, z); o.rotation.set(h3(i, 5) * 3, h3(i, 6) * 6, 0); o.scale.set(s * 1.3, s * 0.8, s); o.updateMatrix(); piedras[w].setMatrixAt(kp[w]++, o.matrix); });
  piedras.forEach((m, w) => { contar(m, kp[w]); m.instanceMatrix.needsUpdate = true; g.add(m); });
  // EL PASTO RALO: matas que nacen en el orden de las manchas (las más verdes primero); el verdor y el año dicen cuántas se ven
  const cand = [];
  for (let i = 0; i < 9000 && cand.length < 1700; i++) {
    const x = X0 + 0.15 + h3(i, 1, 7) * (E1 - X0 - 0.3), z = Z0 + 0.15 + h3(i, 2, 7) * (E1 - Z0 - 0.3), y = alturaDe(x, z);
    if (y < -0.25 || enCamino(x, z, 0.08) || enHoyo(x, z, 0.04) >= 0 || enArrozal(x, z, 0.08) || pendiente(x, z) > 0.35 || enEstanque(x, z, 0.25)) continue;
    if (x >= E0 && z >= E0 && (enPieza(x, z, 0.05) || reservado(x, z, 0.05) || !libreEpoca(x, z, 0.05))) continue;
    if (ARBOLES.some(t => Math.hypot(x - t.x, z - t.z) < 0.18) || Math.abs(x - VIA.x) < 0.42 || CHOZAS.some(([cx, cz]) => Math.hypot(x - cx, z - cz) < 0.45)) continue;
    const tel = x < E0 || z < E0, kh = enKhoai(x, z);
    // el umbral: en el telón, casi siempre; en la khoai, más tarde; en el tablero, según la mancha
    const u = tel ? 0.1 + h3(i, 3) * 0.5 : (1 - mancha(x, z)) + (kh ? 0.18 : 0) + (h3(i, 4) - 0.5) * 0.12;
    cand.push({ x, y, z, u, i });
  }
  cand.sort((a, b) => a.u - b.u);
  const tonos = [SN.pasto, SN.pastoD, SN.pastoL], geoC = K.cono(0.045, 0.11, 4);
  const pastos = tonos.map(cc => { const m = K.instancias(geoC, cc, cand.length * 3, { sinTinta: true, sombra: false }); m.material = m.material.clone(); m.userData.base = new THREE.Color(cc); m.userData.vivo = true; return m; });
  const cuenta = [0, 0, 0], corte = [[], [], []];
  cand.forEach((p, n) => {
    const t = n % 3, m = pastos[t];
    for (let j = 0; j < 3; j++) { o.position.set(p.x + (j - 1) * 0.035, p.y + 0.05, p.z + (j % 2) * 0.03); o.rotation.set((j - 1) * 0.35, 0, (j % 2 - 0.5) * 0.4); o.scale.setScalar(0.7 + h3(p.i, j, t) * 0.6); o.updateMatrix(); m.setMatrixAt(cuenta[t]++, o.matrix); }
    corte[t].push(p.u);
  });
  pastos.forEach(m => { m.instanceMatrix.needsUpdate = true; g.add(m); });
  const puestos = ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.2 }));
  const cc = new THREE.Color(), c2 = new THREE.Color();
  const tinteP = (base, e, out) => { out.copy(base); const V = VIRA_PASTO[e]; if (V) out.lerp(c2.set(V[0]), V[1] * 0.9); return out; };
  let est = { i: 0, k: 0, j: 0 }, verdor = 0;
  function aplicar() {
    const { i, k, j } = est, w = e => (i === e ? 1 - k : 0) + (j === e && j !== i ? k : 0);
    const g0 = verdeDe(verdor, i) * (1 - k) + verdeDe(verdor, j) * k;
    pastos.forEach((m, t) => {
      let n = 0; const lista = corte[t]; while (n < lista.length && lista[n] < g0) n++;
      contar(m, n * 3);
      tinteP(m.userData.base, i, cc); if (k > 0 && j !== i) cc.lerp(tinteP(m.userData.base, j, new THREE.Color()), k); m.material.color.copy(cc);
    });
    fl.forEach(m => m.visible = w(5) >= 0.4);
    kash.visible = w(2) + w(3) * 0.6 >= 0.35;
  }
  function vestir(i, k = 0, j = i) { est = { i, k, j }; aplicar(); }
  function verde(v) { verdor = cl01(v); aplicar(); }
  aplicar();
  return { g, puestos, vestir, verdor: verde };
}

/* ============================================================
   TODO EL VALLE de una vez: lo quieto (que la época funde: lo vivo, lo instanciado y lo transparente se salta solo), el año de
   las seis estaciones, el verdor de la época y la noche
   ============================================================ */
export function crearValle(K, vivos = [], { libre: libreEpoca, caminitos: conCaminitos = true } = {}) {
  const quieto = new THREE.Group();
  const s = suelo(K), r = rio(K, vivos), ch = charcos(K), ar = arrozales(K), tel = telon(K), veg = vegetacion(K, libreEpoca);
  quieto.add(s, losa(K), escalera(K), r, ch, ar, tel, veg.g);
  if (conCaminitos) quieto.add(caminitos(K));
  let verdor = 0, pasoAño = null, pasoSuelo = null, est = { i: 0, k: 0, j: 1 };
  const repintar = () => {
    const { i, k, j } = est, p = `${i}|${j}|${Math.round(k * 40)}|${Math.round(verdor * 40)}`;
    if (p !== pasoSuelo) { pasoSuelo = p; s.userData.pintar({ i, j, k, v: verdor }); }
  };
  /* el año: acepta la estación del motor ({ i, k, sig }) o { i, j, k } */
  const año = e => {
    const i = ((e.i % NE) + NE) % NE, k = Math.round((e.k || 0) * 40) / 40, j = e.j ?? (i + 1) % NE, p = `${i}|${j}|${k}`;
    est = { i, k, j }; repintar();
    if (p === pasoAño) return; pasoAño = p;
    veg.vestir(i, k, j); r.userData.vestir(i, k, j); ch.userData.vestir(i, k, j); ar.userData.vestir(i, k, j);
  };
  /* la estación por su nombre o su índice (calor, lluvias, otoño, rocío, frío, primavera) y el paso a la siguiente (k) */
  const estacion = (e, k = 0) => año({ i: typeof e === 'number' ? e : Math.max(0, ESTACIONES.indexOf(e)), k });
  /* cuánto verde tiene la época: 0 a la llegada (la tierra roja casi pelada), 1 con la arboleda completa */
  const verde = v => { const n = Math.round(cl01(v) * 40) / 40; if (n === verdor && pasoSuelo) return; verdor = n; veg.verdor(verdor); repintar(); };
  año({ i: 0, k: 0 });
  return { quieto, suelo: s, rio: r, veg, telon: tel, año, estacion, verdor: verde, noche: v => tel.userData.noche(Math.max(0, Math.min(1, v))), farolas: [], puestos: veg.puestos };
}
