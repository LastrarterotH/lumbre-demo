/* ============================================================
   angicos/valle
   Angicos en 3D (época id 13, la posguerra: televisión y alfabetización, en el verano de 1963: las 40 horas de Freire), el
   tablero A de la hoja (juego3d/bocetos/angicos.html, angicos/tablero.js, TABLEROS.A) SIN LAS PIEZAS: la Matriz con su
   cruzeiro, la sala del círculo, los cuatro círculos, el mural, los saberes, la feria, la última casa, el camión, los faroles
   y la gente son de piezas.js, maquetas.js y epocas/epoca13.js. El valle solo les deja su sitio. Aquí va:
   - EL TERRENO DEL SERTÓN: la tierra clara y el polvo, la calle principal de tierra apisonada en diagonal (con sus huellas
     de ruedas), la calle que cruza y se vuelve el CAMINO DE NATAL por donde llega Freire, la PLAZA DE LOSAS ante la Matriz y
     los patios de tierra batida ante la puerta de cada círculo.
   - EL RIACHO: el lecho seco de arena y piedras redondas detrás del borde izquierdo, que lleva agua solo con las lluvias, y
     el LAVADERO en su poza, con las lajas de lavar.
   - LOS CORRALES de palos con sus cabras y las CERCAS de piedra.
   - LA CAATINGA que rodea el pueblo (matorral, mandacarus, xique-xiques, juazeiros, algarobas y carnaúbas): gris en la seca,
     verde de golpe con las lluvias. Es el gran cambio del año del sertón (ESTACIONES_ANGICOS: seca, primeras lluvias,
     invierno, San Juan).
   - EL TELÓN: el Pico do Cabugi y las serras. El Cabugi va corrido a la derecha de la Matriz y algo adelante de la esquina del
     fondo, y el rincón del fondo de la losa va achaflanado: así nada se corta por arriba y quedan al menos 40 px bajo el HUD
     en la vista entera del escritorio (la cuenta, en altoPermitido). El cielo lo pone el juego.
   - LA NOCHE: el valle no enciende nada (farolas: []); los faroles de queroseno y las fichas son de las piezas. noche(v)
     solo da un brillo de luna al agua del riacho cuando lo hay.
   - LA GRILLA (`pisable`): no se camina el riacho mojado, la poza, los corrales, las cercas, la Matriz ni los troncos.
   Las posiciones salen de lugares.js; las calles, la plaza y la losa, de TABLEROS.A (lugares.js no las trae).
   ============================================================ */
import * as THREE from 'three';
import { AN, TONOS_TIERRA, TONOS_CALLE, TONOS_PLAZA, pon, r2, O, h3, propia, textura, cabugi, serras, mandacaru, xiquexique, juazeiro, algaroba, carnauba } from './comun.js';
import * as L from './lugares.js';

const PI = Math.PI, SQ = Math.SQRT2, F = PI / 4;
export const E0 = 2, E1 = 18, X0 = -2.6, Z0 = -3.6, D0 = Math.min(X0, Z0), FONDO = -0.9;
export const TABLERO = 'A';
/* las cuatro estaciones, en el orden de ESTACIONES_ANGICOS del motor (14-reglas) */
export const ESTACIONES = ['seca', 'primeras lluvias', 'invierno', 'San Juan'];
const NE = ESTACIONES.length;
/* cuánto verde y cuánta agua trae cada estación (la caatinga reverdece de golpe con las lluvias) */
const VERDE = [0, 0.55, 1, 0.5], AGUA = [0, 0.55, 1, 0.25];
/* de (u, v), el plano de la cámara (u a la derecha, v hacia ella), al tablero (como en la hoja) */
export const D2 = (u, v) => [(v + u) / SQ, (v - u) / SQ];
/* el chaflán del rincón del fondo: la losa no pasa de x + z = CHAFLAN (el rincón es lo más alto de la pantalla) */
export const CHAFLAN = -3.2;

/* ---------- las calles, la plaza y los patios (de TABLEROS.A) ---------- */
export const CALLES = [
  { p: [D2(0, 15.25), D2(0, 25.5)], w: 0.9, principal: true },                       // la calle principal, de la sala a la punta del frente
  { p: [D2(-6.6, 15.75), D2(9.0, 15.75), D2(12.6, 13.35), D2(16, 11.0)], w: 0.72 },  // la que cruza y se vuelve el camino de Natal (por la derecha)
  { p: [D2(0, 11.4), D2(0, 9.4)], w: 0.9, principal: true },                         // de la plaza a la sala
];
export const CAMINOS = CALLES;
export const NATAL = { p: [D2(9.0, 15.75), D2(12.6, 13.35), D2(16, 11.0)], espera: { x: L.ESPERA_FREIRE.x, z: L.ESPERA_FREIRE.y }, nota: 'el camino de Natal sale por el rincón de la derecha (x = 18, z ≈ 2,3)' };
export const PLAZA = [D2(-2.5, 9.25), D2(2.5, 9.25), D2(2.5, 11.75), D2(-2.5, 11.75)];
export const PATIOS = L.CIRCULOS.map(c => ({ k: c.k, x: c.px - 0.35, z: c.py - 0.35, r: 0.75 }));
/* la Matriz de la hoja: su centro y su caja (la pieza va a 1,4) */
export const MATRIZ = { x: D2(0, 6.8)[0], z: D2(0, 6.8)[1], ry: F, escala: 1.4 };

/* ---------- el riacho y el lavadero, detrás del borde izquierdo ---------- */
export const RIACHO = [[-1.7, -1.6], [-1.2, 1.2], [-0.4, 4.6], [-0.9, 8.4], [-0.25, 11.6], [-0.8, 14.9], [-1.25, 18.2]];
export const LAVADERO = { x: -0.15, z: 11.7, r: 0.6 };
export const CORRAL = { x0: 0.25, x1: 1.55, z0: 15.55, z1: 17.15 };
/* las cercas de piedra (segmentos [x0, z0, x1, z1]) */
export const CERCAS = [[1.75, 2.6, 1.75, 9.0], [0.1, 6.6, 1.75, 6.6], [11.4, 1.55, 17.6, 1.55], [13.8, -1.8, 13.8, 1.55]];

const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const cl01 = v => Math.min(1, Math.max(0, v));
const contar = (m, n) => { m.count = n; if (m.userData.casco) m.userData.casco.count = n; };
function dPoli(p, x, z) {
  let d = 1e9;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], vx = bx - ax, vz = bz - az, l = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / l)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
function dentroPoli(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
export const enCalle = (x, z, m = 0) => CALLES.some(c => dPoli(c.p, x, z) < c.w / 2 + m);
export const enCamino = enCalle;
export const enPlaza = (x, z) => dentroPoli(PLAZA, x, z);
export const enPatio = (x, z, m = 0) => PATIOS.some(p => Math.hypot(x - p.x, z - p.z) < p.r + m);
export const dRiacho = (x, z) => dPoli(RIACHO, x, z);
export const enRiacho = (x, z, m = 0) => dRiacho(x, z) < 0.42 + m || Math.hypot(x - LAVADERO.x, z - LAVADERO.z) < LAVADERO.r + m;
export const enCorral = (x, z, m = 0) => x > CORRAL.x0 - m && x < CORRAL.x1 + m && z > CORRAL.z0 - m && z < CORRAL.z1 + m;
export const enCerca = (x, z, m = 0) => CERCAS.some(([a, b, c, d]) => dPoli([[a, b], [c, d]], x, z) < 0.1 + m);
export const enLosa = (x, z) => x >= X0 && z >= Z0 && x <= E1 && z <= E1 && x + z >= CHAFLAN;

/* ---------- EL RELIEVE: el pueblo plano; el telón con lomas suaves; el riacho hundido con su poza ---------- */
export function alturaDe(x, z) {
  let y = 0;
  if (x < E0 || z < E0) y = 0.08 * Math.sin(x * 0.9 + 1.3) * Math.sin(z * 0.7) * Math.min(1, Math.max(E0 - x, E0 - z) / 1.2);
  const d = dRiacho(x, z), dl = Math.hypot(x - LAVADERO.x, z - LAVADERO.z);
  if (d < 0.75) y = y * sm(0.25, 0.7, d) - 0.22 * (1 - sm(0.22, 0.62, d));
  if (dl < LAVADERO.r + 0.35) y = Math.min(y, -0.3 * (1 - sm(LAVADERO.r - 0.25, LAVADERO.r + 0.3, dl)));
  return y;
}
export const altura = alturaDe, alturaPaso = alturaDe;
export const pendiente = (x, z, e = 0.08) => Math.hypot(alturaDe(x + e, z) - alturaDe(x - e, z), alturaDe(x, z + e) - alturaDe(x, z - e)) / (2 * e);

/* ---------- dónde van las piezas (de la hoja): el valle no pone plantas encima ----------
   cajas [x0, x1, z0, z1]; la época puede sumar las suyas en RESERVAS antes de armar la caatinga */
const cajaGirada = ([cx, cz], w, d, m = 0) => { const h = (w + d) / (2 * SQ) + m; return [cx - h, cx + h, cz - h, cz + h]; };
export const PIEZAS_A = {
  matriz: cajaGirada([MATRIZ.x, MATRIZ.z], 3.1, 4.3), sala: cajaGirada(D2(0, 13.4), 4.3, 3.3), hora40: cajaGirada(D2(4.3, 12.9), 2.2, 1.6), mural: cajaGirada(D2(4.0, 9.3), 4.0, 0.7),
  casa: cajaGirada(D2(-4.65, 13.4), 4.7, 3.0), arbol: cajaGirada(D2(-3.0, 17.9), 5.0, 3.4), carcel: cajaGirada(D2(3.0, 17.9), 4.7, 3.0), patio: cajaGirada(D2(-0.05, 21.2), 4.7, 3.0),
  escuchar: cajaGirada(D2(-3.0, 8.4), 2.2, 1.8), campana: cajaGirada(D2(-5.6, 10.3), 2.4, 1.9), fichas: cajaGirada(D2(-8.6, 13.4), 2.4, 1.9), pasos: cajaGirada(D2(7.4, 13.55), 2.4, 1.9),
  feria: cajaGirada(D2(7.2, 11.65), 2.6, 1.8), secreto: cajaGirada(D2(-6.3, 17.2), 1.6, 1.4), material: cajaGirada(D2(-3.15, 20.75), 1.4, 1.2),
  casa1: cajaGirada(D2(3.3, 20.6), 1.4, 1.1), casa2: cajaGirada(D2(-7.7, 16.3), 1.4, 1.1), camion: cajaGirada(D2(9.45, 15.45), 1.4, 0.7),
};
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const enPieza = (x, z, m = 0) => Object.values(PIEZAS_A).some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

/* ---------- lo que se permite de alto en el telón: con la proyección del juego (19-render: fitZoom, el centro del tablero en
   x + z = 20), en el escritorio de 1400 × 900 (zoom 0,93; HUD de ~56 px) un punto a ras de suelo con x + z = s queda en
   y = 450 + (s − 20) · 14,9 px, y cada unidad de alto lo sube 36,5 px. Se piden 44 px de aire bajo el HUD ---------- */
export const AIRE = 56;   // el HUD real termina en y = 67, no en 56 (medido en el juego): con 44 quedaban 29 a 37 px de aire
export const altoPermitido = s => Math.max(0, (450 + (s - 20) * 14.9 - 56 - AIRE) / 36.5);
/* EL CABUGI: corrido a la derecha de la Matriz (u ≈ 6,4) y adelante de la esquina (v ≈ 4,6), detrás del borde del fondo */
const CAB_UV = [6.4, 4.6], CAB_XZ = D2(...CAB_UV);
export const CABUGI = { x: CAB_XZ[0], z: CAB_XZ[1], r: 2.7, alto: Math.min(4.0, altoPermitido(CAB_XZ[0] + CAB_XZ[1]) - 0.3) };

/* ---------- LA CAATINGA: las plantas sueltas (de la hoja: el telón y los bordes del pueblo) y el matorral ---------- */
const P = D2;
const TELON = [[-1.8, 3.6], [1.2, 8.8], [-1.6, 13.4], [1.1, 14.6], [-0.4, 17.4], [-2.0, 10.4], [1.3, 4.4], [4.6, 0.9], [7.0, -1.8], [10.4, 0.6], [14.4, -1.6], [17.4, -0.6], [9.2, -2.6], [-2.1, -2.4], [1.4, -0.6],
  [-0.6, 6.5], [0.4, 11.5], [-0.9, 16.4], [0.6, 2.2], [8.0, 0.4], [12.8, -0.2], [16.4, 0.8], [3.0, -1.6], [-1.3, 0.0]];
const ALTO_P = { m: 1.3, x: 0.35, j: 1.15, a: 1.1, c: 2.0 };
const CAND_P = [
  ...TELON.map(([x, z], i) => [i % 3 === 0 ? 'm' : i % 3 === 1 ? 'j' : 'x', x, z, 0.85 + h3(i, 7) * 0.2]),
  ['m', ...P(-4.9, 20.0), 0.9], ['m', ...P(5.1, 19.9), 0.85], ['x', ...P(-1.0, 24.1), 0.8], ['j', ...P(8.6, 17.6), 0.9], ['m', ...P(-9.6, 15.7), 0.95], ['x', ...P(10.2, 15.0), 0.8],
  ['a', ...P(-7.0, 9.4), 0.85], ['m', ...P(6.2, 8.0), 0.9], ['x', ...P(-3.6, 22.4), 0.7], ['c', ...P(-2.0, 8.0), 1.0],
  // las carnaúbas del riacho
  ['c', -1.6, 6.6, 0.95], ['c', 0.5, 13.1, 0.9], ['c', -1.9, 15.9, 1.0], ['a', 0.7, 9.9, 0.9],
];
export const PLANTAS = CAND_P.filter(([t, x, z, s]) => enLosa(x, z) && ALTO_P[t] * s < altoPermitido(x + z) && Math.hypot(x - CABUGI.x, z - CABUGI.z) > CABUGI.r * 0.95
  && !enRiacho(x, z, 0.15) && !enCalle(x, z, 0.2) && !enCorral(x, z, 0.2) && !enCerca(x, z, 0.15))
  .map(([t, x, z, s], i) => ({ t, x, z, s, sem: 40 + i }));
/* los matorrales: alrededor de cada planta del telón y en los bordes del pueblo (de la hoja) */
const MATOS = [[...P(-9.0, 10.8)], [...P(-7.8, 18.6)], [...P(7.6, 18.6)], [...P(9.4, 16.3)], [...P(-1.6, 23.6)], [...P(1.6, 23.4)], [...P(-5.0, 21.0)], [...P(5.2, 20.6)], [...P(-6.6, 8.6)], [...P(6.4, 8.4)]];
/* las cabras del corral */
export const CABRAS = [[0.6, 15.95, 0.4], [1.15, 16.4, 2.2], [0.75, 16.8, -1.2], [1.3, 15.85, 1.0]];

/* ---------- ¿se camina? Sin las piezas: la época suma la Matriz, los círculos, los saberes y la feria ---------- */
let MOJADO = 0;
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  if (L.enMatriz(x, z)) return false;
  if (MOJADO > 0.3 && enRiacho(x, z)) return false;
  if (Math.hypot(x - LAVADERO.x, z - LAVADERO.z) < LAVADERO.r) return false;
  if (enCorral(x, z, 0.05) || enCerca(x, z)) return false;
  for (const t of PLANTAS) if (Math.abs(x - t.x) < 0.25 && Math.abs(z - t.z) < 0.25 && Math.hypot(x - t.x, z - t.z) < 0.18) return false;
  return true;
}
export const libre = pisable;
export const OBSTACULOS = () => [
  { x0: L.MATRIZ.x - L.MATRIZ.w / 2, x1: L.MATRIZ.x + L.MATRIZ.w / 2, z0: L.MATRIZ.y - L.MATRIZ.d / 2, z1: L.MATRIZ.y + L.MATRIZ.d / 2, tipo: 'Matriz (la caja del motor)' },
  ...PLANTAS.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.18, tipo: 'planta' })),
  { ...CORRAL, tipo: 'corral' }, ...CERCAS.map(([a, b, c, d]) => ({ a: [a, b], b: [c, d], r: 0.1, tipo: 'cerca' })),
  { p: RIACHO, r: 0.42, tipo: 'riacho', nota: 'solo cuando lleva agua (las lluvias)' }, { x: LAVADERO.x, z: LAVADERO.z, r: LAVADERO.r, tipo: 'poza del lavadero' },
];

/* ---------- LAS ZONAS con nombre, en coordenadas del tablero ---------- */
export const ZONAS = {
  calles: CALLES.map(c => ({ p: c.p, w: c.w })), natal: NATAL, plaza: PLAZA, patios: PATIOS, matriz: MATRIZ,
  riacho: { p: RIACHO, ancho: 0.84, nota: 'detrás del borde izquierdo; lleva agua con las lluvias' }, lavadero: LAVADERO, corral: CORRAL, cercas: CERCAS, cabras: CABRAS,
  telon: { cabugi: CABUGI, chaflan: CHAFLAN, plantas: PLANTAS.filter(t => t.x < E0 || t.z < E0) },
  piezas: PIEZAS_A,
};

/* ============================================================
   EL SUELO: el relieve con sus colores por vértice (bordes suaves) y por cara en lo empinado; el año lo repinta
   ============================================================ */
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const TONOS_CAAT = ['#d2c6a3', '#cbbf9b', '#d7ccab', '#c6ba96', '#cec29e'], TONOS_CAATV = ['#b4bf86', '#aab67c', '#bcc590'];
const TONOS_MANCHA = ['#d9bf93', '#d4b98b', '#ddc49b'], TONOS_PATIO = ['#d3b58a', '#cdae82', '#d8bb90'];
const TONOS_LECHO = ['#ece4d2', '#e4dac4', '#f0e9da'], CORTE = [AN.tierraD, AN.tierraS, '#c4a578'];
const TONOS_CALLE_A = ['#c9a477', '#c39e70', '#cfaa7e', '#bf986a'];
const K_TIE = 0, K_CAL = 1, K_PLA = 2, K_TEL = 3, K_LEC = 4, K_COR = 5, K_PAT = 6;
const LEJOS = new THREE.Color('#d9cdbb'), C1 = new THREE.Color(), C2 = new THREE.Color(), VERDOR = new THREE.Color('#a9b574');
const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
function zona(x, z, y) {
  if (dRiacho(x, z) < 0.5 || Math.hypot(x - LAVADERO.x, z - LAVADERO.z) < LAVADERO.r + 0.1) return K_LEC;
  if (enPlaza(x, z)) return K_PLA;
  if (enCalle(x, z)) return K_CAL;
  if (x < E0 || z < E0) return K_TEL;
  if (enPatio(x, z)) return K_PAT;
  return K_TIE;
}
/* el color de un punto en una estación: v es el verde de la estación (0 la seca, 1 el invierno) */
function tono(q, v, out) {
  if (q.k === K_TEL) { out.copy(q.c0); if (q.m > 0.66 - 0.2 * v) out.lerp(q.c1, cl01(v * 1.4)); }
  else if (q.k === K_TIE) { out.copy(q.m > 0.8 ? q.c1 : q.c0); if (q.m > 0.74) out.lerp(VERDOR, 0.5 * v); }
  else out.copy(q.c0);
  if (q.k === K_CAL || q.k === K_PAT) out.lerp(C2.set('#c9ad83'), 0.12 * v);   // la tierra pisada se oscurece con la humedad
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
    const c0 = new THREE.Color(k === K_LEC ? veteado(TONOS_LECHO, x, z, 4) : k === K_PLA ? veteado(TONOS_PLAZA, x, z, 4) : k === K_CAL ? veteado(TONOS_CALLE_A, x, z, 3)
      : k === K_PAT ? veteado(TONOS_PATIO, x, z, 3) : k === K_TEL ? veteado(TONOS_CAAT, x, z, 3) : veteado(TONOS_TIERRA, x, z, 3));
    const c1 = new THREE.Color(k === K_TEL ? veteado(TONOS_CAATV, x, z, 3) : veteado(TONOS_MANCHA, x, z, 3));
    const fuera = Math.max(E0 - x, E0 - z, 0);
    pts.push({ k, c0, c1, m: mancha(x, z), lejos: fuera > 0 ? Math.min(1, fuera / 5) * 0.25 : 0, c: new THREE.Color() });
  }
  const pos = [], ref = [], cortes = [], va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, q, s) => {
    for (const v of [p, q, s]) if (v[0] + v[2] < CHAFLAN - 1e-6) return;            // el chaflán del rincón del fondo
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    const x = (p[0] + q[0] + s[0]) / 3, z = (p[2] + q[2] + s[2]) / 3;
    if (Math.abs(n.y) < 0.8) { cortes.push({ k: K_COR, c0: new THREE.Color(veteado(CORTE, x, z, 4)), ini: pos.length / 3, lejos: 0 }); for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(-1); } }
    else for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(v[3]); }
  };
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) {
    const Pt = (a, b) => [XS[a], H[a][b], ZS[b], a * NZ + b];
    const a = Pt(i, j), b = Pt(i, j + 1), d = Pt(i + 1, j), e = Pt(i + 1, j + 1);
    // junto al chaflán, la diagonal b-d (x + z constante) deja el borde derecho
    if (a[0] + a[2] < CHAFLAN + 0.45) { tri(a, b, d); tri(b, e, d); continue; }
    if (Math.abs(a[1] - e[1]) <= Math.abs(b[1] - d[1])) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); propia(geo);
  const pintar = v => {
    const arr = col.array;
    for (const q of pts) tono(q, v, q.c);
    for (let t = 0; t < ref.length; t++) { if (ref[t] < 0) continue; const c = pts[ref[t]].c, o = t * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    for (const q of cortes) { C1.copy(q.c0); for (let t = 0; t < 3; t++) { const o = (q.ini + t) * 3; arr[o] = C1.r; arr[o + 1] = C1.g; arr[o + 2] = C1.b; } }
    col.needsUpdate = true;
  };
  pintar(0);
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}
/* la losa: el corte en las dos caras que mira la cámara (x = 18 y z = 18), por capas, siguiendo el relieve */
export function losa(K) {
  const pos = [], col = [], c = new THREE.Color(), Pp = 0.1;
  const CAPAS = [[-0.09, 9, AN.tierraD], [-0.3, -0.09, AN.tierraS], [-0.52, -0.3, AN.rocaD], [FONDO, -0.52, AN.rocaS]];
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const Q = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [Q(pa, ya0), Q(pb, Math.max(yb0, yb1)), Q(pa, Math.max(ya0, ya1)), Q(pa, ya0), Q(pb, yb0), Q(pb, Math.max(yb0, yb1))]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  for (const enX of [true, false]) {
    const u0 = enX ? Z0 : X0, N = Math.ceil((E1 - u0) / Pp - 1e-6);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * Pp, pb = Math.min(E1, pa + Pp), ha = enX ? alturaDe(E1, pa) : alturaDe(pa, E1), hb = enX ? alturaDe(E1, pb) : alturaDe(pb, E1);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, recibe: false, side: THREE.DoubleSide });
}

/* ============================================================
   LO DEL PUEBLO: la plaza de losas, las huellas de ruedas de la calle, el corral de palos con sus cabras y las cercas de piedra
   ============================================================ */
export function pueblo(K) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  // LA PLAZA DE LOSAS: placas de piedra clara con sus juntas, en el plano de la cámara (girada 45°)
  const losas = [];
  for (let u = -2.25; u <= 2.26; u += 0.5) for (let v = 9.5; v <= 11.51; v += 0.5) losas.push([...D2(u, v), losas.length]);
  const ml = [TONOS_PLAZA[0], TONOS_PLAZA[1], TONOS_PLAZA[3]].map(c => K.instancias(K.caja(1, 1, 1), c, losas.length, { sinTinta: true, sombra: false })), kl = [0, 0, 0];
  losas.forEach(([x, z, i]) => { const w = Math.floor(h3(i, 3) * 3); o.position.set(x, 0.008, z); o.rotation.set(0, F, 0); o.scale.set(0.47, 0.016, 0.47); o.updateMatrix(); ml[w].setMatrixAt(kl[w]++, o.matrix); });
  ml.forEach((m, w) => { contar(m, kl[w]); m.instanceMatrix.needsUpdate = true; g.add(m); });
  // el cordón de piedra de la plaza
  for (let i = 0; i < 4; i++) {
    const a = PLAZA[i], b = PLAZA[(i + 1) % 4], Lb = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const m = K.malla(K.caja(r2(Lb + 0.08), 0.04, 0.08), AN.rocaL, O(0.0015)); m.position.set((a[0] + b[0]) / 2, 0.02, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(m);
  }
  // las huellas de ruedas en la calle principal (dos surcos más oscuros a lo largo de la diagonal)
  const surcos = [];
  for (const c of CALLES) for (let i = 0; i < c.p.length - 1; i++) {
    const [ax, az] = c.p[i], [bx, bz] = c.p[i + 1], Lr = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / Lr, uz = (bz - az) / Lr, n = Math.floor(Lr / 0.3);
    for (let k = 0; k < n; k++) for (const s of [-0.17, 0.17]) { const x = ax + ux * (k + 0.5) * 0.3 - uz * s, z = az + uz * (k + 0.5) * 0.3 + ux * s; if (!enLosa(x, z) || x > E1 - 0.05 || z > E1 - 0.05 || enPlaza(x, z)) continue; surcos.push([x, z, Math.atan2(uz, ux), k]); }
  }
  const ms = K.instancias(K.caja(1, 1, 1), '#b08a5e', surcos.length, { sinTinta: true, sombra: false });
  surcos.forEach(([x, z, a, k], i) => { o.position.set(x, 0.004, z); o.rotation.set(0, -a, 0); o.scale.set(0.3, 0.006, 0.05 + h3(k, i) * 0.02); o.updateMatrix(); ms.setMatrixAt(i, o.matrix); });
  ms.instanceMatrix.needsUpdate = true; g.add(ms);
  // EL CORRAL DE PALOS: estacas torcidas de jurema con dos varas atadas, y la tranquera
  const { x0, x1, z0, z1 } = CORRAL, postes = [];
  const lado = (ax, az, bx, bz, hueco = false) => { const Ll = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(Ll / 0.22)); for (let i = 0; i <= n; i++) { const f = i / n; if (hueco && f > 0.35 && f < 0.65) continue; postes.push([ax + (bx - ax) * f, az + (bz - az) * f, i]); } };
  lado(x0, z0, x1, z0); lado(x1, z0, x1, z1); lado(x1, z1, x0, z1, true); lado(x0, z1, x0, z0);
  const mp = K.instancias(K.cilindro(0.016, 0.022, 0.4, 5), AN.maderaD, postes.length, { grosor: 0.0015 });
  postes.forEach(([x, z, i], k) => { o.position.set(x, alturaDe(x, z) + 0.19, z); o.rotation.set((h3(k, 1) - 0.5) * 0.15, h3(k, 2) * 3, (h3(k, 3) - 0.5) * 0.15); o.scale.set(1, 0.85 + h3(k, 4) * 0.3, 1); o.updateMatrix(); mp.setMatrixAt(k, o.matrix); });
  mp.instanceMatrix.needsUpdate = true; g.add(mp);
  const vara = (ax, az, bx, bz, y) => { const Ll = Math.hypot(bx - ax, bz - az), m = K.malla(K.cilindro(0.01, 0.01, r2(Ll), 5), AN.madera, { grosor: 0.001 }); m.rotation.z = PI / 2; const gg = new THREE.Group(); gg.add(m); gg.position.set((ax + bx) / 2, y, (az + bz) / 2); gg.rotation.y = -Math.atan2(bz - az, bx - ax); g.add(gg); };
  for (const y of [0.14, 0.3]) { vara(x0, z0, x1, z0, y); vara(x1, z0, x1, z1, y); vara(x0, z1, x0, z0, y); vara(x1, z1, x0 + (x1 - x0) * 0.65, z1, y); vara(x0 + (x1 - x0) * 0.35, z1, x0, z1, y); }
  // el cocho (el comedero de tronco) y las cabras
  pon(g, K.malla(K.caja(0.36, 0.08, 0.12), AN.maderaL, O(0.0015)), x0 + 0.35, 0.05, z0 + 0.3);
  const N = CABRAS.length, cu = K.instancias(K.esfera(1, 0.5), '#b88a5c', N, { grosor: 0.003 }), ca = K.instancias(K.esfera(1, 0.4), '#e9e2d4', N, { grosor: 0.002 }), pa = K.instancias(K.caja(0.02, 0.09, 0.02), '#4a3a2c', N * 4, { sinTinta: true });
  CABRAS.forEach(([x, z, r], i) => {
    const y = alturaDe(x, z), c = Math.cos(r), s = Math.sin(r);
    o.rotation.set(0, r, 0); o.position.set(x, y + 0.13, z); o.scale.set(0.1, 0.06, 0.055); o.updateMatrix(); cu.setMatrixAt(i, o.matrix);
    o.position.set(x + c * 0.12, y + 0.17, z - s * 0.12); o.scale.set(0.04, 0.035, 0.03); o.updateMatrix(); ca.setMatrixAt(i, o.matrix);
    [[0.06, 0.03], [0.06, -0.03], [-0.06, 0.03], [-0.06, -0.03]].forEach(([a, b], k) => { o.position.set(x + c * a + s * b, y + 0.045, z - s * a + c * b); o.scale.setScalar(1); o.updateMatrix(); pa.setMatrixAt(i * 4 + k, o.matrix); });
  });
  for (const m of [cu, ca, pa]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  // LAS CERCAS DE PIEDRA: piedras de granito apiladas sin mezcla
  const pi = [];
  for (const [a, b, c, d] of CERCAS) { const Ll = Math.hypot(c - a, d - b), n = Math.round(Ll / 0.12), ang = Math.atan2(d - b, c - a); for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = a + (c - a) * f, z = b + (d - b) * f; if (!enLosa(x, z) || enCalle(x, z, 0.1) || (x > E0 - 0.1 && z > E0 - 0.1)) continue; pi.push([x, alturaDe(x, z), z, ang, i]); } }
  const mpi = [K.instancias(K.roca(1, 2), AN.roca, pi.length, { grosor: 0.002 }), K.instancias(K.roca(1, 4), AN.rocaD, pi.length, { grosor: 0.002 })], kp = [0, 0];
  pi.forEach(([x, y, z, a, i]) => { const w = i % 2, hh = 0.09 + h3(i, x) * 0.04; o.position.set(x, y + hh * 0.7, z); o.rotation.set(0, -a + h3(i, z), 0); o.scale.set(0.08, hh, 0.07); o.updateMatrix(); mpi[w].setMatrixAt(kp[w]++, o.matrix); });
  mpi.forEach((m, w) => { contar(m, kp[w]); m.instanceMatrix.needsUpdate = true; g.add(m); });
  return g;
}

/* ============================================================
   EL RIACHO: el agua de las lluvias (sube y corre), la poza del lavadero con sus lajas y las piedras redondas del lecho
   ============================================================ */
const texAgua = () => textura('an-va-agua', 64, 64, (g, w, h) => {
  g.fillStyle = '#8fb0a6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 10; g.fillStyle = i % 3 ? '#7fa398' : '#c4d8cf'; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
}, { repetir: true });
export function riacho(K, vivos = []) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  // el agua: las celdas de la grilla del lecho (su orilla sigue el relieve)
  const pos = [], uv = [];
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const xa = XS[i], xb = XS[i + 1], za = ZS[j], zb = ZS[j + 1], cx = (xa + xb) / 2, cz = (za + zb) / 2;
    if (!enLosa(xa, za) || !(dRiacho(cx, cz) < 0.6 || Math.hypot(cx - LAVADERO.x, cz - LAVADERO.z) < LAVADERO.r + 0.3)) continue;
    if (Math.min(alturaDe(xa, za), alturaDe(xb, za), alturaDe(xa, zb), alturaDe(xb, zb)) > -0.07) continue;
    for (const [x, z] of [[xa, za], [xa, zb], [xb, za], [xa, zb], [xb, zb], [xb, za]]) { pos.push(x, 0, z); uv.push(x / 1.2, -z / 1.2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  const mat = K.matMapa(tex, { emissive: new THREE.Color('#000000') });
  const agua = new THREE.Mesh(propia(geo), mat); agua.receiveShadow = true; agua.userData.vivo = true; agua.visible = false; g.add(agua);
  // la cortina del agua en el corte del frente (z = 18), donde el riacho sale de la losa
  const cols = []; for (let x = -2.4; x < 0.2; x += 0.1) cols.push([x, alturaDe(x, E1)]);
  const pc = new Float32Array((cols.length - 1) * 18), gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.BufferAttribute(pc, 3));
  const cortina = new THREE.Mesh(propia(gc), K.mat('#6f9389', { side: THREE.DoubleSide })); cortina.userData.vivo = true; cortina.visible = false; g.add(cortina);
  const subir = y => { let k = 0; for (let i = 0; i < cols.length - 1; i++) { const [xa, ha] = cols[i], [xb, hb] = cols[i + 1]; for (const [xx, yy] of [[xa, Math.min(ha, y)], [xb, Math.min(hb, y)], [xa, y], [xa, y], [xb, Math.min(hb, y)], [xb, y]]) { pc[k++] = xx; pc[k++] = yy; pc[k++] = E1 + 0.002; } } gc.attributes.position.needsUpdate = true; gc.computeVertexNormals(); gc.computeBoundingSphere(); };
  // las piedras redondas del lecho (se ven en la seca; con agua quedan medio tapadas)
  const pr = [];
  for (let i = 0; i < 3000 && pr.length < 90; i++) { const x = X0 + h3(i, 1, 21) * (2.8 - X0), z = Z0 + h3(i, 2, 21) * (E1 - Z0); if (!enLosa(x, z) || dRiacho(x, z) > 0.45) continue; pr.push([x, alturaDe(x, z), z, i]); }
  const mpr = [K.instancias(K.roca(1, 3), AN.rocaL, pr.length, { grosor: 0.002 }), K.instancias(K.roca(1, 5), AN.roca, pr.length, { grosor: 0.002 })], kp = [0, 0];
  pr.forEach(([x, y, z, i]) => { const w = i % 2, s = 0.035 + h3(i, 4) * 0.05; o.position.set(x, y + s * 0.3, z); o.rotation.set(h3(i, 5) * 3, h3(i, 6) * 6, 0); o.scale.set(s * 1.3, s * 0.7, s); o.updateMatrix(); mpr[w].setMatrixAt(kp[w]++, o.matrix); });
  mpr.forEach((m, w) => { contar(m, kp[w]); m.instanceMatrix.needsUpdate = true; g.add(m); });
  // EL LAVADERO: las lajas de lavar inclinadas al borde de la poza, la batea y la cuerda con ropa tendida entre dos varas
  const LV = LAVADERO;
  for (let i = 0; i < 4; i++) {
    const a = PI * 0.15 + i * 0.42, x = LV.x + Math.cos(a) * (LV.r + 0.05), z = LV.z + Math.sin(a) * (LV.r + 0.05);
    const m = K.malla(K.caja(0.3, 0.05, 0.2), i % 2 ? AN.rocaL : AN.roca, O(0.002)); m.position.set(x, alturaDe(x, z) + 0.03, z); m.rotation.set(0, -a + PI / 2, -0.25); g.add(m);
  }
  const bx = LV.x + 0.95, bz = LV.z + 0.2;
  pon(g, K.malla(K.cilindro(0.15, 0.12, 0.07, 12), AN.maderaL, O(0.0015)), bx, alturaDe(bx, bz) + 0.035, bz);
  const v1 = [LV.x + 0.75, LV.z - 0.55], v2 = [LV.x + 0.95, LV.z + 0.75];
  for (const [x, z] of [v1, v2]) pon(g, K.malla(K.cilindro(0.012, 0.016, 0.55, 5), AN.maderaD, { grosor: 0.001 }), x, alturaDe(x, z) + 0.27, z);
  { const Lc = Math.hypot(v2[0] - v1[0], v2[1] - v1[1]), ang = Math.atan2(v2[1] - v1[1], v2[0] - v1[0]), gg = new THREE.Group(); gg.position.set((v1[0] + v2[0]) / 2, alturaDe(...v1) + 0.5, (v1[1] + v2[1]) / 2); gg.rotation.y = -ang; g.add(gg);
    const cu = K.malla(K.cilindro(0.004, 0.004, r2(Lc), 4), '#d8cbb0', { sinTinta: true }); cu.rotation.z = PI / 2; gg.add(cu);
    ['#e9e2d4', '#c95f4f', '#5f86b8', '#efe9dc'].forEach((c, i) => pon(gg, K.malla(K.caja(0.14, 0.17, 0.008), c, { sinTinta: true }), -Lc / 2 + 0.25 + i * 0.27, -0.09, 0)); }
  let nivel = -1, w = 0;
  vivos.push(t => { if (agua.visible) tex.offset.set(0, -0.06 * t); });
  g.userData.vestir = (v) => {
    w = v; MOJADO = v;
    nivel = -0.24 + 0.17 * v; agua.position.y = nivel; agua.visible = v > 0.12;
    cortina.visible = agua.visible; if (agua.visible) subir(nivel);
  };
  g.userData.noche = v => mat.emissive.set('#26344a').multiplyScalar(0.5 * v);
  g.userData.vestir(0);
  return g;
}

/* ============================================================
   EL TELÓN: el Pico do Cabugi y las serras
   ============================================================ */
export function telon(K) {
  const g = new THREE.Group();
  const c = cabugi(K, { alto: CABUGI.alto, r: CABUGI.r, lejos: 0.3 }); c.position.set(CABUGI.x, -0.02, CABUGI.z); g.add(c);
  c.traverse(h => { if (h.isMesh) h.castShadow = false; });
  /* las serras: lomas largas y azuladas detrás de los bordes, con el alto que permite su lugar */
  const fila = (pa, pb, n, op) => {
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = pa[0] + (pb[0] - pa[0]) * f, z = pa[1] + (pb[1] - pa[1]) * f, Ls = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / n;
      if (!enLosa(x, z) || Math.hypot(x - CABUGI.x, z - CABUGI.z) < CABUGI.r * 0.9) continue;
      const ux = (pb[0] - pa[0]) / (Ls * n), uz = (pb[1] - pa[1]) / (Ls * n), sMin = x + z - Math.abs(ux + uz) * Ls * 0.65;   // el cabo más alto en la pantalla
      const alto = Math.min(op.alto, altoPermitido(sMin) / 1.3);
      if (alto < 0.12) continue;
      const m = serras(K, Ls * 1.2, { alto, semilla: op.semilla + i, n: 2 }); m.position.set(x, 0, z); m.rotation.y = op.ry; g.add(m);
    }
  };
  fila([12.0, -3.25], [17.9, -3.25], 3, { alto: 0.8, ry: 0, semilla: 3 });
  fila([0.2, -3.25], [4.6, -3.25], 2, { alto: 0.6, ry: 0, semilla: 6 });
  fila([-2.3, 1.0], [-2.3, 17.8], 6, { alto: 0.75, ry: PI / 2, semilla: 9 });
  return g;
}

/* ============================================================
   LA CAATINGA: las plantas (mandacaru, xique-xique, juazeiro, algaroba, carnaúba) y el matorral que el año vuelve verde
   ============================================================ */
const MATO_SECO = [AN.caat, AN.caatD, AN.caatL], MATO_VERDE = [AN.caatV, AN.caatVD, AN.caatVL];
export function caatinga(K, libreEpoca = () => true) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  for (let i = PLANTAS.length - 1; i >= 0; i--) { const t = PLANTAS[i]; if (t.x >= E0 && t.z >= E0 && (reservado(t.x, t.z, 0.2) || !libreEpoca(t.x, t.z, 0.22) || enPieza(t.x, t.z, 0.1))) PLANTAS.splice(i, 1); }
  const FN = { m: mandacaru, x: xiquexique, j: juazeiro, a: algaroba, c: carnauba };
  for (const t of PLANTAS) {
    const p = FN[t.t](K, t.s, t.sem); p.position.set(t.x, alturaDe(t.x, t.z) - 0.01, t.z); g.add(p);
    if (t.t === 'm' || t.t === 'c') p.traverse(h => { if (h.isMesh) h.castShadow = false; });   // con el sol bajo echan astillas de sombra
  }
  // EL MATORRAL: arbustos ralos alrededor de cada planta del telón, en los bordes del pueblo y sueltos por la caatinga
  const pts = [];
  PLANTAS.filter(t => t.x < E0 || t.z < E0).forEach((t, i) => pts.push([t.x + 0.5, t.z + 0.3, 1.1], [t.x - 0.4, t.z + 0.5, 0.9], [t.x + 0.2, t.z - 0.6, 1.0]));
  MATOS.forEach(([x, z], i) => { for (let k = 0; k < 4; k++) pts.push([x + (h3(i, k) - 0.5) * 1.1, z + (h3(k, i, 3) - 0.5) * 1.1, 0.8 + h3(i, k, 5) * 0.5]); });
  for (let i = 0; i < 4000 && pts.length < 200; i++) { const x = X0 + h3(i, 1, 31) * (E1 - X0), z = Z0 + h3(i, 2, 31) * (E1 - Z0); if (!(x < E0 - 0.1 || z < E0 - 0.1)) continue; pts.push([x, z, 0.7 + h3(i, 3) * 0.6]); }
  const ok = pts.filter(([x, z]) => enLosa(x, z) && !enRiacho(x, z, 0.1) && !enCalle(x, z, 0.15) && !enCorral(x, z, 0.15) && !enCerca(x, z, 0.1) && Math.hypot(x - CABUGI.x, z - CABUGI.z) > CABUGI.r * 0.85
    && !(x >= E0 && z >= E0 && (enPieza(x, z, 0.1) || reservado(x, z, 0.1) || !libreEpoca(x, z, 0.1) || enPlaza(x, z) || enPatio(x, z))));
  const matos = MATO_SECO.map(c => { const m = K.instancias(K.esfera(1, 0.35), c, ok.length * 2, { grosor: 0.003 }); m.material = m.material.clone(); return m; }), km = [0, 0, 0];
  ok.forEach(([x, z, s], i) => { for (let j = 0; j < 2; j++) { const t = (i + j) % 3, dx = (h3(i, j, 7) - 0.5) * 0.2 * s, dz = (h3(j, i, 7) - 0.5) * 0.2 * s, rr = (0.11 + h3(i, j + 2) * 0.06) * s; o.position.set(x + dx, alturaDe(x, z) + rr * 0.7, z + dz); o.scale.set(rr, rr * 0.8, rr); o.rotation.set(0, i, 0); o.updateMatrix(); matos[t].setMatrixAt(km[t]++, o.matrix); } });
  matos.forEach((m, t) => { contar(m, km[t]); m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  // las matitas del suelo: secas en la seca, verdes y más con las lluvias (las que nacen con el agua se ven solo con verde)
  const mt = [];
  for (let i = 0; i < 9000 && mt.length < 900; i++) {
    const x = X0 + 0.1 + h3(i, 1, 7) * (E1 - X0 - 0.2), z = Z0 + 0.1 + h3(i, 2, 7) * (E1 - Z0 - 0.2);
    if (!enLosa(x, z) || enRiacho(x, z, 0.05) || enCalle(x, z, 0.06) || enPlaza(x, z) || enPatio(x, z) || enCorral(x, z) || enCerca(x, z, 0.06)) continue;
    if (x >= E0 && z >= E0 && (enPieza(x, z, 0.05) || reservado(x, z, 0.05) || !libreEpoca(x, z, 0.05))) continue;
    mt.push([x, alturaDe(x, z), z, i, h3(i, 9)]);
  }
  mt.sort((a, b) => a[4] - b[4]);
  const geoC = K.cono(0.035, 0.08, 4), matas = MATO_SECO.map(c => { const m = K.instancias(geoC, c, mt.length * 3, { sinTinta: true, sombra: false }); m.material = m.material.clone(); return m; }), kc = [0, 0, 0], orden = [[], [], []];
  mt.forEach(([x, y, z, i, u]) => { const t = i % 3; for (let j = 0; j < 3; j++) { o.position.set(x + (j - 1) * 0.03, y + 0.035, z + (j % 2) * 0.03); o.rotation.set((j - 1) * 0.4, 0, (j % 2 - 0.5) * 0.5); o.scale.setScalar(0.7 + h3(i, j, t) * 0.6); o.updateMatrix(); matas[t].setMatrixAt(kc[t]++, o.matrix); } orden[t].push(u); });
  matas.forEach(m => { m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  const puestos = PLANTAS.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.18 }));
  const cc = new THREE.Color();
  function vestir(v) {
    matos.forEach((m, t) => m.material.color.copy(cc.set(MATO_SECO[t]).lerp(new THREE.Color(MATO_VERDE[t]), v)));
    matas.forEach((m, t) => { m.material.color.copy(cc.set(MATO_SECO[t]).lerp(new THREE.Color(MATO_VERDE[t]), v)); let n = 0; const l = orden[t], hasta = 0.45 + 0.55 * v; while (n < l.length && l[n] < hasta) n++; contar(m, n * 3); });
  }
  vestir(0);
  return { g, puestos, vestir };
}

/* ============================================================
   TODO EL VALLE de una vez: lo quieto (que la época funde: lo vivo, lo instanciado y lo transparente se salta solo), el año y la
   noche (sin luces: las pone la época)
   ============================================================ */
export function crearValle(K, vivos = [], { libre: libreEpoca } = {}) {
  const quieto = new THREE.Group();
  const s = suelo(K), ri = riacho(K, vivos), tel = telon(K), caa = caatinga(K, libreEpoca);
  quieto.add(s, losa(K), pueblo(K), ri, tel, caa.g);
  let paso = null;
  /* el año: acepta la estación del motor ({ i, k, sig }) o { i, j, k }. La caatinga reverdece y el riacho corre según VERDE y AGUA */
  const año = e => {
    const i = ((e.i % NE) + NE) % NE, k = Math.round((e.k || 0) * 40) / 40, j = e.j ?? (i + 1) % NE, p = `${i}|${j}|${k}`;
    if (p === paso) return; paso = p;
    const v = VERDE[i] * (1 - k) + VERDE[j] * k, a = AGUA[i] * (1 - k) + AGUA[j] * k;
    s.userData.pintar(v); caa.vestir(v); ri.userData.vestir(a);
  };
  const estacion = (e, k = 0) => año({ i: typeof e === 'number' ? e : Math.max(0, ESTACIONES.indexOf(e)), k });
  const noche = v => ri.userData.noche(Math.max(0, Math.min(1, v)));
  año({ i: 0, k: 0 });
  return { quieto, suelo: s, riacho: ri, rio: ri, telon: tel, veg: caa, año, estacion, noche, farolas: [], puestos: caa.puestos, mojado: () => MOJADO };
}
