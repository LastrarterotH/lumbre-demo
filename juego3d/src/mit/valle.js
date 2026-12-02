/* ============================================================
   mit/valle
   El MIT en 3D (época id 19, la computadora en el aula, 1967-1993, en Cambridge, Massachusetts), el tablero B de la hoja
   (juego3d/bocetos/mit.html, mit/tablero.js, TABLEROS.B) SIN LAS PIEZAS: el Gran Domo con su patio Killian, los edificios de
   los saberes, la sala, la escuela y su autobús, los puestos, la fila, la paleta y la gente son de piezas.js, maquetas.js y
   epocas/epoca19.js. El valle solo les deja su sitio. Aquí va:
   - EL SUELO DE UNA CIUDAD: el césped con sus senderos, las veredas con sus cordones, el asfalto de Memorial Drive y de la
     avenida Massachusetts con sus líneas, los cruces peatonales, los autos de época estacionados (genéricos, sin marcas) y
     el estacionamiento de atrás.
   - EL CHARLES: el río por el borde del frente que dobla por la izquierda, con su malecón de granito, su corriente suave,
     los VELEROS del club y los BOTES DE REMO (animados), y el puente de Harvard; Memorial Drive con su hilera de árboles.
   - LA OTRA ORILLA: Boston como telón bajo (la arboleda del Esplanade, las casas de ladrillo, unas torres sin nada
     reconocible), con la altura justa para que nada se corte arriba.
   - LAS ESTACIONES DE NUEVA INGLATERRA (ESTACIONES_MIT: primavera, verano, otoño, invierno): el verde tierno y los magnolios
     en flor; el verde lleno; los ARCES rojos y naranjas con las hojas caídas en el césped; la NIEVE en el césped, las ramas
     desnudas y nevadas, los techos de Boston y de los autos, el río con placas de hielo y sin botes.
   - LA NOCHE: las FAROLAS de calle se encienden (farolas: sus posiciones) y la ciudad lejana muestra sus ventanas; las de
     los edificios del campus las encienden las piezas.
   - LA GRILLA (`pisable`): no se camina el río, las calzadas (salvo los cruces), los troncos ni las farolas.
   Las posiciones salen de lugares.js. Coordenadas del tablero: x, z de 2 a 18; la losa llega a (−4,6, −0,6) y su rincón del
   fondo va achaflanado (x + z ≥ CHAFLAN): es lo más alto de la pantalla.
   ============================================================ */
import * as THREE from 'three';
import { MI, TONOS_CESPED, TONOS_OTONO, TONOS_PAV, TONOS_ASF, pon, r2, O, h3, propia, textura, texAgua, bloque, velero } from './comun.js';
import * as L from './lugares.js';

const PI = Math.PI;
export const E0 = 2, E1 = 18, X0 = -4.6, Z0 = -0.6, D0 = Math.min(X0, Z0), FONDO = -0.8, NIVEL = -0.14, LECHO = -0.44;
export const TABLERO = 'B';
/* las cuatro estaciones, en el orden de ESTACIONES_MIT del motor (14-reglas) */
export const ESTACIONES = ['primavera', 'verano', 'otoño', 'invierno'];
const NE = ESTACIONES.length;
export const CHAFLAN = -2.6;

/* ---------- lo que se permite de alto en el telón ----------
   La proyección del juego (19-render: fitZoom; el centro del tablero en x + z = 20), en el escritorio de 1400 × 900 (zoom
   0,93): un punto con x + z = s y alto y queda en la pantalla en 450 + (s − 20) · 14,9 − 36,5 · y px. Medido en el juego (con
   window.__juego3d, en Angicos) da lo mismo al píxel. El HUD de arriba termina en y = 67: se piden 45 px de aire. */
export const HUD = 67, AIRE = 45;
export const pantallaY = (s, y = 0) => 450 + (s - 20) * 14.9 - 36.5 * y;
export const altoPermitido = s => Math.max(0, (pantallaY(s) - HUD - AIRE) / 36.5);

/* ---------- el río, las calles, las veredas y los cruces ---------- */
/* el Charles: por el frente (z > 15,35) y por la izquierda (x de −1,95 a 1,3, desde z = 3,8); Boston en la otra orilla (x < −1,95) */
export const BOSTON_X = -1.95;
export const RIO = [[[-30, 15.35], [30, 15.35], [30, 40], [-30, 40]], [[BOSTON_X, 3.8], [1.3, 3.8], [1.3, 40], [BOSTON_X, 40]]];
export const CALLES = L.CALLES, CAMINOS = L.CALLES;
const [MEMORIAL, MEMORIAL_IZQ, MASS] = CALLES;
/* las veredas: a los dos lados de la avenida, del lado del campus en Memorial Drive, el paseo del malecón y la vereda que baja
   entre el domo y los puestos */
export const VEREDAS = [
  { p: [[-3, 4.95], [18, 4.95]], w: 0.3 }, { p: [[1.3, 6.05], [18, 6.05]], w: 0.3 },
  { p: [[2.3, 13.92], [18, 13.92]], w: 0.26 }, { p: [[2.3, 4.2], [2.3, 13.92]], w: 0.22 },
  { p: [[1.35, 15.13], [18, 15.13]], w: 0.3 }, { p: [[1.52, 3.8], [1.52, 15.13]], w: 0.3 },
  { ...L.VEREDA },
];
/* los cruces peatonales: [x o z del cruce, la calle] */
export const CRUCES = [{ x: 7.2, calle: 'mass' }, { x: 11.35, calle: 'mass' }, { x: 7.2, calle: 'memorial' }, { x: 11.35, calle: 'memorial' }, { z: 9.0, calle: 'izq' }];
/* el estacionamiento de atrás (detrás del borde del fondo) y los autos junto al cordón de la avenida */
export const ESTACIONAMIENTO = { x0: 10.6, x1: 15.3, z0: 0.15, z1: 1.75 };
export const PUENTE = { z: MASS.p[0][1], x0: -2.6, x1: 1.8 };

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
export const dAgua = (x, z) => { let d = -1e9; for (const p of RIO) { const b = dPoli(p, x, z, true); d = Math.max(d, dentroPoli(p, x, z) ? b : -b); } return d; };
export const enCalle = (x, z, m = 0) => CALLES.some(c => dPoli(c.p, x, z) < c.w / 2 + m) && !enPuente(x, z, -0.01);
export const enCamino = enCalle;
export const enVereda = (x, z, m = 0) => VEREDAS.some(c => dPoli(c.p, x, z) < c.w / 2 + m);
export const enPuente = (x, z, m = 0) => x > PUENTE.x0 - m && x < PUENTE.x1 + m && Math.abs(z - PUENTE.z) < 0.25 + m;
export function enCruce(x, z) {
  for (const c of CRUCES) {
    if (c.calle === 'mass' && Math.abs(x - c.x) < 0.22 && Math.abs(z - MASS.p[0][1]) < MASS.w / 2 + 0.05) return true;
    if (c.calle === 'memorial' && Math.abs(x - c.x) < 0.22 && Math.abs(z - MEMORIAL.p[0][1]) < MEMORIAL.w / 2 + 0.05) return true;
    if (c.calle === 'izq' && Math.abs(z - c.z) < 0.22 && Math.abs(x - MEMORIAL_IZQ.p[0][0]) < MEMORIAL_IZQ.w / 2 + 0.05) return true;
  }
  return false;
}
export const enLosa = (x, z) => x >= X0 && z >= Z0 && x <= E1 && z <= E1 && x + z >= CHAFLAN;
export const enBoston = (x, z) => x < BOSTON_X - 0.15 && z > 3.8 && z < 15.2;
export const enEstacionamiento = (x, z, m = 0) => x > ESTACIONAMIENTO.x0 - m && x < ESTACIONAMIENTO.x1 + m && z > ESTACIONAMIENTO.z0 - m && z < ESTACIONAMIENTO.z1 + m;

/* ---------- EL RELIEVE: la ciudad a 0; la orilla del Charles es un malecón de granito (el suelo cae casi a pique al lecho) ---------- */
export function alturaDe(x, z) { return LECHO * sm(-0.04, 0.16, dAgua(x, z)); }
export const altura = alturaDe, alturaPaso = alturaDe;
export const enAgua = (x, z) => alturaDe(x, z) < NIVEL + 0.04;

/* ---------- dónde van las piezas (de lugares.js; las cajas de los edificios, estimadas): el valle no pone árboles ni autos
   encima. La época puede sumar las suyas en RESERVAS antes de armar la vegetación ---------- */
const caja = (p, w, d, m = 0) => [p.x - w / 2 - m, p.x + w / 2 + m, p.y - d / 2 - m, p.y + d / 2 + m];
export const PIEZAS_B = {
  domo: [L.DOMO_CONJUNTO.x0, L.DOMO_CONJUNTO.x1, L.DOMO_CONJUNTO.y0 - 1.0, L.DOMO_CONJUNTO.y1],
  edificio20: caja(L.SECRETO, 3.0, 1.4), medialab: caja(L.MEDIALAB, 2.4, 1.6), bbn: caja(L.BBN, 2.2, 1.5), logo: caja(L.LOGO, 2.4, 1.6),
  sala: caja(L.SALA, 2.0, 1.5), hennigan: caja(L.HENNIGAN, 2.4, 1.6), bus: caja(L.BUS, 1.2, 0.5), paleta: caja(L.PALETA, 1.3, 0.8),
  ...Object.fromEntries(L.PUESTOS.map((p, i) => ['puesto' + i, caja(p, 1.3, 1.1)])), fila: caja(L.FILA, 2.4, 0.6), parejas: caja(L.PAREJAS, 1.2, 0.9), herencia: caja(L.HERENCIA, 0.6, 0.5),
};
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const enPieza = (x, z, m = 0) => Object.values(PIEZAS_B).some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

/* ---------- LOS ÁRBOLES: la hilera de Memorial Drive (arces), los del campus y los de Cambridge detrás del borde, y la arboleda
   del Esplanade en la otra orilla. Las especies: arce (rojo en el otoño), olmo (amarillo), roble (pardo); los magnolios
   florecen en la primavera ---------- */
const CAND_ARB = [];
for (let x = 2.8; x < 17.9; x += 1.45) if (Math.abs(x - 7.2) > 0.5 && Math.abs(x - 11.35) > 0.5) CAND_ARB.push([x, 14.92, 'arce', 0.7]);
for (let z = 4.6; z < 14.6; z += 1.15) if (Math.abs(z - 9.0) > 0.45 && Math.abs(z - PUENTE.z) > 0.55) CAND_ARB.push([1.53, z, 'arce', 0.72]);
CAND_ARB.push(
  // del tablero: los de Cambridge detrás del borde del fondo y los del campus
  [2.4, 0.4, 'arce', 0.95], [4.4, 0.1, 'olmo', 0.95], [6.8, 0.5, 'arce', 0.95], [9.6, 0.1, 'roble', 0.95], [15.6, 0.1, 'olmo', 0.95], [17.4, 0.5, 'arce', 0.95], [-1.4, 1.6, 'olmo', 0.95], [0.4, 0.9, 'arce', 0.95], [-0.2, 2.6, 'roble', 0.95],
  [2.6, 2.6, 'olmo', 0.85], [6.2, 2.4, 'arce', 0.85], [10.3, 2.5, 'olmo', 0.85], [14.4, 2.6, 'arce', 0.85], [17.6, 5.0, 'roble', 0.85], [2.7, 6.4, 'magnolio', 0.85], [2.75, 8.0, 'olmo', 0.85],
  [17.55, 8.3, 'magnolio', 0.75], [16.1, 13.3, 'arce', 0.7],
);
// la arboleda del Esplanade, en la orilla de Boston
for (let z = 4.4; z < 15.0; z += 0.85) CAND_ARB.push([-2.3, z + (h3(z, 1) - 0.5) * 0.2, h3(z, 2) > 0.5 ? 'olmo' : 'arce', 0.66]);
const ALTO_ARB = 1.45;
export const ARBOLES = CAND_ARB.filter(([x, z, , s]) => enLosa(x, z) && !enAgua(x, z) && !enCalle(x, z, 0.12) && !enEstacionamiento(x, z, 0.2) && ALTO_ARB * s < altoPermitido(x + z) && !(x > E0 && z > E0 && enPieza(x, z, 0.15)))
  .map(([x, z, e, s], i) => ({ x, z, e, s, sem: 30 + i }));
/* LAS FAROLAS de calle: a lo largo de Memorial Drive (del lado del río), de la avenida (a los dos lados) y de la vuelta por la orilla */
const CAND_FAR = [];
for (let x = 3.55; x < 17.9; x += 2.9) CAND_FAR.push([x, 14.86]);
for (let x = 2.9; x < 17.9; x += 2.4) CAND_FAR.push([x, 4.88], [x + 1.2, 6.12]);
for (let z = 5.1; z < 14.0; z += 2.3) CAND_FAR.push([1.6, z + 0.6]);
export const FAROLAS = CAND_FAR.filter(([x, z]) => enLosa(x, z) && !ARBOLES.some(t => Math.hypot(x - t.x, z - t.z) < 0.35) && !(x > E0 && z > E0 && enPieza(x, z, 0.05)) && !enCruce(x, z))
  .map(([x, z]) => ({ x, z, y: 0 }));
/* los autos: junto al cordón norte de la avenida y en el estacionamiento */
const CAND_AUTO = [[3.5, 5.24, 0], [4.6, 5.24, 0], [8.6, 5.24, 0], [9.65, 5.24, 0], [12.9, 5.24, PI], [16.7, 5.24, PI]];
for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if (!(i === 2 && j === 1)) CAND_AUTO.push([ESTACIONAMIENTO.x0 + 0.6 + i * 1.15, ESTACIONAMIENTO.z0 + 0.38 + j * 0.85, PI / 2 + (j ? PI : 0)]);
export const AUTOS = CAND_AUTO.filter(([x, z]) => !(x > E0 && z > E0 && enPieza(x, z, 0.05)) && !enCruce(x, z)).map(([x, z, r], i) => ({ x, z, r, i }));

/* ---------- ¿se camina? Sin las piezas: la época suma el domo (con su patio, que sí se camina), los edificios y los puestos ---------- */
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  if (alturaDe(x, z) < -0.02) return false;                                       // el río y el malecón
  if (enCalle(x, z) && !enCruce(x, z)) return false;                              // las calzadas, salvo los cruces
  if (L.enDomoConjunto(x, z)) return false;
  for (const t of ARBOLES) if (Math.abs(x - t.x) < 0.25 && Math.abs(z - t.z) < 0.25 && Math.hypot(x - t.x, z - t.z) < 0.15) return false;
  for (const f of FAROLAS) if (Math.hypot(x - f.x, z - f.z) < 0.08) return false;
  return true;
}
export const libre = pisable;
export const OBSTACULOS = () => [
  ...CALLES.map(c => ({ p: c.p, w: c.w, tipo: 'calzada', salvo: 'los cruces (CRUCES)' })),
  ...ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.15, tipo: 'tronco' })),
  ...FAROLAS.filter(f => f.x >= E0 && f.z >= E0).map(f => ({ x: f.x, z: f.z, r: 0.08, tipo: 'farola' })),
  { tipo: 'río', nota: 'alturaDe(x, z) < −0,02: el Charles y su malecón (z > 15,3, x < 1,35)' },
];

/* ---------- LAS ZONAS con nombre, en coordenadas del tablero ---------- */
export const ZONAS = {
  calles: CALLES.map(c => ({ p: c.p, w: c.w })), veredas: VEREDAS, cruces: CRUCES, puente: PUENTE, estacionamiento: ESTACIONAMIENTO,
  memorial: { p: MEMORIAL.p, nota: 'Memorial Drive: z ≈ 14,45, con su hilera de arces del lado del río y el paseo del malecón (z ≈ 15,1)' },
  mass: { p: MASS.p, nota: 'la avenida Massachusetts: z ≈ 5,5, cruza el río por el puente de Harvard; por ahí llega Papert' },
  rio: { poligonos: RIO, nivel: NIVEL, flujo: [1, 0], nota: 'el Charles: los veleros y los botes de remo los anima el valle' },
  boston: { x1: BOSTON_X, z0: 3.8, z1: 15.35 }, arboles: ARBOLES, farolas: FAROLAS, autos: AUTOS, piezas: PIEZAS_B,
  telon: { chaflan: CHAFLAN, nota: 'el rincón del fondo achaflanado: lo más alto de la pantalla queda a ~46 px bajo el HUD (y = 67) en el escritorio' },
};

/* ============================================================
   EL SUELO: el césped, las veredas, el asfalto y el granito del malecón; el año lo repinta (el otoño amarillea el pasto y el
   invierno lo cubre de nieve)
   ============================================================ */
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const TONOS_GRANITO = ['#b3aea3', '#aaa59a', '#bbb6ab', '#a39e93'], TONOS_TELON = ['#93bb68', '#8db463', '#99bf6f', '#8fb766'];
const K_CES = 0, K_PAV = 1, K_ASF = 2, K_GRA = 3, K_TEL = 4;
const VIRA_CES = [['#aed67e', 0.25], null, ['#b2c272', 0.22], ['#eef2f4', 0.86]];
const VIRA_PAV = [null, null, null, ['#eef1f2', 0.42]], VIRA_ASF = [null, null, null, ['#c9ced2', 0.14]];
const C1 = new THREE.Color(), C2 = new THREE.Color(), LEJOS = new THREE.Color('#c9d3d6');
const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
function zona(x, z) {
  if (enCalle(x, z) && !enPuente(x, z)) return K_ASF;
  if (enVereda(x, z) || enBoston(x, z) && x < BOSTON_X - 0.6 || enEstacionamiento(x, z)) return enEstacionamiento(x, z) ? K_ASF : K_PAV;
  if (x < E0 || z < E0) return K_TEL;
  return K_CES;
}
function tono(q, e, out) {
  const vira = V => { if (V[e]) out.lerp(C2.set(V[e][0]), V[e][1] * (q.k === K_CES || q.k === K_TEL ? 0.92 + 0.16 * (q.m - 0.5) : 1)); };
  out.copy(q.c0);
  if (q.k === K_CES || q.k === K_TEL) vira(VIRA_CES);
  else if (q.k === K_PAV || q.k === K_GRA) vira(VIRA_PAV);
  else vira(VIRA_ASF);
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
    const x = XS[i], z = ZS[j], k = zona(x, z);
    const c0 = new THREE.Color(k === K_ASF ? veteado(TONOS_ASF, x, z, 3) : k === K_PAV ? veteado(TONOS_PAV, x, z, 3) : k === K_TEL ? veteado(TONOS_TELON, x, z, 3) : veteado(TONOS_CESPED, x + h3(Math.floor(x * 2), Math.floor(z * 2), 3) * 0.6, z, 3));
    const fuera = Math.max(E0 - x, E0 - z, 0);
    pts.push({ k, c0, m: mancha(x, z), lejos: fuera > 0 ? Math.min(1, fuera / 6) * 0.22 : 0, c: new THREE.Color() });
  }
  const pos = [], ref = [], cortes = [], va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, q, s) => {
    for (const v of [p, q, s]) if (v[0] + v[2] < CHAFLAN - 1e-6) return;
    if (Math.max(p[1], q[1], s[1]) < NIVEL - 0.15) return;                       // el lecho, bajo el agua
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    const x = (p[0] + q[0] + s[0]) / 3, z = (p[2] + q[2] + s[2]) / 3;
    if (Math.abs(n.y) < 0.8) { cortes.push({ k: K_GRA, c0: new THREE.Color(veteado(TONOS_GRANITO, x, z, 4)), ini: pos.length / 3, lejos: 0 }); for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(-1); } }
    else for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(v[3]); }
  };
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) {
    const P = (a, b) => [XS[a], H[a][b], ZS[b], a * NZ + b];
    const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j), e = P(i + 1, j + 1);
    if (a[0] + a[2] < CHAFLAN + 0.45) { tri(a, b, d); tri(b, e, d); continue; }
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
  pintar({ i: 1 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}
/* la losa: el corte en las dos caras que mira la cámara, por capas; donde hay río, el agua y el lecho */
export function losa(K) {
  const pos = [], col = [], c = new THREE.Color(), P = 0.1;
  const CAPAS = [[-0.07, 9, MI.cespedD], [-0.24, -0.07, MI.tierra], [-0.46, -0.24, MI.tierraD], [FONDO, -0.46, MI.granitoD]];
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const Q = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [Q(pa, ya0), Q(pb, Math.max(yb0, yb1)), Q(pa, Math.max(ya0, ya1)), Q(pa, ya0), Q(pb, yb0), Q(pb, Math.max(yb0, yb1))]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  for (const enX of [true, false]) {
    const u0 = enX ? Z0 : X0, N = Math.ceil((E1 - u0) / P - 1e-6);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * P, pb = Math.min(E1, pa + P), ha = enX ? alturaDe(E1, pa) : alturaDe(pa, E1), hb = enX ? alturaDe(E1, pb) : alturaDe(pb, E1);
      if (ha < NIVEL || hb < NIVEL) capa(MI.rioD, Math.min(ha, NIVEL), NIVEL, Math.min(hb, NIVEL), NIVEL, pa, pb, enX);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, recibe: false, side: THREE.DoubleSide });
}

/* ============================================================
   LA CIUDAD: los cordones, las líneas y los cruces, el malecón, el puente de Harvard, el estacionamiento y los autos
   ============================================================ */
function auto(K, color, i) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.46, 0.1, 0.21), color, O(0.0015)), 0, 0.09, 0);
  pon(g, K.malla(K.caja(0.25, 0.085, 0.19), color, O(0.0012)), -0.03, 0.18, 0);
  pon(g, K.malla(K.caja(0.255, 0.05, 0.195), '#3a4652', { sinTinta: true }), -0.03, 0.185, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.47, 0.018, 0.012), '#d8d8d4', { sinTinta: true }), 0, 0.06, s * 0.106);   // el paragolpes y la moldura cromada
  for (const [x, z] of [[0.15, 1], [0.15, -1], [-0.15, 1], [-0.15, -1]]) { const w = K.malla(K.cilindro(0.045, 0.045, 0.03, 10), '#1f1f22', O(0.001)); w.rotation.x = PI / 2; w.position.set(x, 0.045, z * 0.1); g.add(w); }
  const nieve = K.malla(K.caja(0.24, 0.02, 0.18), '#f2f5f6', { sinTinta: true }); nieve.position.set(-0.03, 0.232, 0); g.add(nieve); g.userData.nieve = nieve;
  return g;
}
const COLORES_AUTO = ['#8a3a2e', '#c9b48a', '#4e6a4a', '#e3dccb', '#3c4f6e', '#a86a2e', '#6e6e6a', '#7a2e3a', '#b8b8b2'];
export function ciudad(K) {
  const g = new THREE.Group(), o = new THREE.Object3D(), nieves = [];
  // LOS CORDONES: el borde de granito de cada calzada, a los dos lados
  for (const c of CALLES) for (let i = 0; i < c.p.length - 1; i++) {
    const [ax, az] = c.p[i], [bx, bz] = c.p[i + 1], Lc = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / Lc, uz = (bz - az) / Lc;
    for (const s of [-1, 1]) {
      // por tramos: sin cordón sobre el puente ni en el agua ni fuera de la losa
      let t0 = null;
      for (let t = 0; t <= Lc + 1e-6; t += 0.1) {
        const x = ax + ux * t - uz * s * (c.w / 2 + 0.02), z = az + uz * t + ux * s * (c.w / 2 + 0.02), ok = enLosa(x, z) && !enAgua(x, z) && !enPuente(x, z, 0.1) && x <= E1 && z <= E1;
        if (ok && t0 === null) t0 = t;
        if ((!ok || t + 0.1 > Lc + 1e-6) && t0 !== null) {
          const t1 = ok ? t : t - 0.1; if (t1 - t0 > 0.1) { const m = K.malla(K.caja(r2(t1 - t0), 0.03, 0.04), MI.granito, { grosor: 0.001, sombra: false }); const tm = (t0 + t1) / 2; m.position.set(ax + ux * tm - uz * s * (c.w / 2 + 0.02), 0.015, az + uz * tm + ux * s * (c.w / 2 + 0.02)); m.rotation.y = -Math.atan2(uz, ux); g.add(m); }
          t0 = null;
        }
      }
    }
  }
  // LAS LÍNEAS: la doble amarilla del medio de la avenida y la discontinua blanca de Memorial Drive
  const lineas = [];
  for (let x = -2.9; x < 17.95; x += 0.32) { if (enPuente(x, MASS.p[0][1], -0.2) || CRUCES.some(c => c.calle === 'mass' && Math.abs(x - c.x) < 0.3) || !enLosa(x, MASS.p[0][1])) continue; lineas.push([x, MASS.p[0][1] - 0.02, '#e6c34a'], [x, MASS.p[0][1] + 0.02, '#e6c34a']); }
  for (let x = 2.2; x < 17.9; x += 0.42) { if (CRUCES.some(c => c.calle === 'memorial' && Math.abs(x - c.x) < 0.3)) continue; lineas.push([x, MEMORIAL.p[0][1], '#f2efe6']); }
  const amar = lineas.filter(l => l[2] !== '#f2efe6'), blan = lineas.filter(l => l[2] === '#f2efe6');
  for (const [lista, color, L_] of [[amar, '#e6c34a', 0.3], [blan, '#f2efe6', 0.18]]) {
    const im = K.instancias(K.caja(1, 1, 1), color, lista.length, { sinTinta: true, sombra: false });
    lista.forEach(([x, z], k) => { o.position.set(x, 0.004, z); o.rotation.set(0, 0, 0); o.scale.set(L_, 0.004, 0.018); o.updateMatrix(); im.setMatrixAt(k, o.matrix); });
    im.instanceMatrix.needsUpdate = true; g.add(im);
  }
  // LOS CRUCES PEATONALES: las franjas blancas de lado a lado de la calzada
  const franjas = [];
  for (const c of CRUCES) {
    if (c.calle === 'izq') { const x0 = MEMORIAL_IZQ.p[0][0]; for (let x = x0 - MEMORIAL_IZQ.w / 2 + 0.05; x < x0 + MEMORIAL_IZQ.w / 2 - 0.02; x += 0.09) franjas.push([x, c.z, 0.045, 0.36]); continue; }
    const cl = c.calle === 'mass' ? MASS : MEMORIAL, z0 = cl.p[0][1];
    for (let z = z0 - cl.w / 2 + 0.05; z < z0 + cl.w / 2 - 0.02; z += 0.09) franjas.push([c.x, z, 0.36, 0.045]);
  }
  const fz = K.instancias(K.caja(1, 1, 1), '#f2efe6', franjas.length, { sinTinta: true, sombra: false });
  franjas.forEach(([x, z, w, d], k) => { o.position.set(x, 0.005, z); o.rotation.set(0, 0, 0); o.scale.set(w, 0.004, d); o.updateMatrix(); fz.setMatrixAt(k, o.matrix); });
  fz.instanceMatrix.needsUpdate = true; g.add(fz);
  // EL MALECÓN: el parapeto de granito a lo largo de la orilla del campus
  for (const [a, b] of [[[1.35, 15.3], [18, 15.3]], [[1.35, 3.8], [1.35, 15.3]], [[BOSTON_X, 3.9], [BOSTON_X, 15.3]]]) {
    const Lm = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.malla(K.caja(r2(Lm), 0.07, 0.09), MI.granito, O(0.0015));
    m.position.set((a[0] + b[0]) / 2, 0.035, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(m);
  }
  // EL PUENTE DE HARVARD (1891): el tablero bajo de vigas sobre pilas de granito, con su calzada, barandas y faroles
  { const Lp = PUENTE.x1 - PUENTE.x0, p = new THREE.Group(), y = 0.1; p.position.set((PUENTE.x0 + PUENTE.x1) / 2, 0, PUENTE.z); g.add(p);
    pon(p, K.malla(K.caja(r2(Lp), 0.1, 0.42), '#7d837a', O(0.002)), 0, y - 0.06, 0);
    pon(p, K.malla(K.caja(r2(Lp), 0.04, 0.5), '#a9ab9f', O(0.0015)), 0, y + 0.01, 0);
    pon(p, K.malla(K.caja(r2(Lp), 0.012, 0.34), MI.asfalto, { sinTinta: true }), 0, y + 0.036, 0);
    for (const s of [-1, 1]) pon(p, K.malla(K.caja(r2(Lp), 0.05, 0.025), '#5d635c', O(0.001)), 0, y + 0.06, s * 0.235);
    const n = Math.max(2, Math.round(Lp / 0.75));
    for (let i = 0; i <= n; i++) pon(p, K.malla(K.caja(0.16, 0.42, 0.52), MI.granito, O(0.0015)), -Lp / 2 + i * Lp / n, -0.2, 0);
    const ns = K.malla(K.caja(r2(Lp), 0.015, 0.34), '#eef1f2', { sinTinta: true }); ns.position.set(0, y + 0.045, 0); p.add(ns); nieves.push(ns); }
  // EL ESTACIONAMIENTO: las líneas de los puestos
  const E = ESTACIONAMIENTO;
  for (let i = 0; i <= 4; i++) pon(g, K.malla(K.caja(0.02, 0.004, 0.62), '#f2efe6', { sinTinta: true, sombra: false }), E.x0 + 0.03 + i * 1.15, 0.005, E.z0 + 0.38);
  for (let i = 0; i <= 4; i++) pon(g, K.malla(K.caja(0.02, 0.004, 0.62), '#f2efe6', { sinTinta: true, sombra: false }), E.x0 + 0.03 + i * 1.15, 0.005, E.z0 + 1.23);
  // LOS AUTOS de época (genéricos, sin marcas)
  for (const a of AUTOS) { const c = auto(K, COLORES_AUTO[(a.i * 5) % COLORES_AUTO.length], a.i); c.position.set(a.x, 0, a.z); c.rotation.y = a.r; g.add(c); nieves.push(c.userData.nieve); }
  for (const s of nieves) { s.userData.vivo = true; s.visible = false; }
  g.userData.vestir = (i, k = 0, j = i) => { const w = (i === 3 ? 1 - k : 0) + (j === 3 && j !== i ? k : 0); nieves.forEach(s => s.visible = w >= 0.4); };
  return g;
}

/* ============================================================
   EL CHARLES: el agua con su corriente, las placas de hielo del invierno, los veleros del club y los botes de remo
   ============================================================ */
/* el bote de remo (un ocho del club): el casco largo y fino, los remeros y los remos que barren (userData.remar) */
function boteRemo(K, { n = 4, color = '#e8e2d2' } = {}) {
  const g = new THREE.Group(), L_ = 0.25 + n * 0.17;
  const sh = new THREE.Shape(); sh.moveTo(-L_ / 2, 0); sh.quadraticCurveTo(-L_ * 0.3, 0.05, 0, 0.05); sh.quadraticCurveTo(L_ * 0.3, 0.05, L_ / 2, 0); sh.quadraticCurveTo(L_ * 0.3, -0.05, 0, -0.05); sh.quadraticCurveTo(-L_ * 0.3, -0.05, -L_ / 2, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false, curveSegments: 5 }); geo.rotateX(-PI / 2);
  g.add(K.malla(propia(geo), color, O(0.0012)));
  const remos = [];
  for (let i = 0; i < n; i++) {
    const x = -L_ / 2 + 0.2 + i * 0.17;
    pon(g, K.malla(K.caja(0.05, 0.07, 0.05), i % 2 ? '#c23f2a' : '#2f3a55', { grosor: 0.001 }), x, 0.075, 0);
    pon(g, K.malla(K.esfera(0.024, 0.4), '#d9b08c', { sinTinta: true }), x, 0.13, 0);
    const r = new THREE.Group(); r.position.set(x + 0.02, 0.06, 0); g.add(r);
    const s = i % 2 ? 1 : -1, remo = K.malla(K.cilindro(0.005, 0.005, 0.36, 4), '#c9b48a', { sinTinta: true }); remo.rotation.x = PI / 2; remo.position.z = s * 0.18; r.add(remo);
    pon(r, K.malla(K.caja(0.025, 0.004, 0.06), '#f2efe6', { sinTinta: true }), 0, 0, s * 0.35);
    remos.push(r);
  }
  g.userData.remar = t => remos.forEach(r => { r.rotation.y = 0.45 * Math.sin(t * 3.2); r.rotation.x = 0.06 * Math.cos(t * 3.2); });
  g.userData.remar(0);
  return g;
}
/* las rutas: [a, b, velocidad, tipo, color]; cada bote va y vuelve por su ruta y gira al llegar */
const RUTAS = [
  [[3.0, 16.35], [16.4, 16.35], 0.14, 'vela', '#f6f3ea'], [[5.0, 17.3], [15.4, 17.3], 0.1, 'vela', '#f2e6c8'], [[-0.05, 7.2], [-0.05, 14.6], 0.12, 'vela', '#f6f3ea'],
  [[2.5, 16.85], [17.0, 16.85], 0.22, 'remo', '#e8e2d2'], [[-0.85, 5.0], [-0.85, 16.8], 0.2, 'remo', '#d8c8a0'], [[8.0, 15.8], [14.0, 15.8], 0.09, 'vela', '#e9b8a0'],
];
export function charles(K, vivos = []) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  // el agua: las celdas de la grilla que pueden quedar bajo el nivel (su orilla sigue el malecón)
  const pos = [], uv = [];
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const xa = XS[i], xb = XS[i + 1], za = ZS[j], zb = ZS[j + 1];
    if (!enLosa(xa, za) || !enLosa(xb, zb) && xb + zb < CHAFLAN) continue;
    if (Math.min(alturaDe(xa, za), alturaDe(xb, za), alturaDe(xa, zb), alturaDe(xb, zb)) > NIVEL - 0.005) continue;
    for (const [x, z] of [[xa, za], [xa, zb], [xb, za], [xa, zb], [xb, zb], [xb, za]]) { pos.push(x, 0, z); uv.push(x / 1.4, -z / 1.4); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  const mat = K.matMapa(tex, { emissive: new THREE.Color('#000000') });
  const agua = new THREE.Mesh(propia(geo), mat); agua.position.y = NIVEL; agua.receiveShadow = true; agua.userData.vivo = true; g.add(agua);
  // LAS PLACAS DE HIELO del invierno: lajas blancas azuladas pegadas al malecón y alguna suelta, a la deriva
  const placas = [];
  for (let i = 0; i < 2600 && placas.length < 95; i++) {
    const x = X0 + h3(i, 1, 41) * (E1 - X0), z = 3.8 + h3(i, 2, 41) * (E1 - 3.8);
    if (!enLosa(x, z) || alturaDe(x, z) > NIVEL - 0.05) continue;
    const borde = Math.min(Math.abs(z - 15.35), Math.abs(x - 1.3), Math.abs(x - BOSTON_X)), suelta = h3(i, 3) < 0.04;
    if (borde > 0.4 && !suelta) continue;
    placas.push([x, z, i]);
  }
  const hielo = [K.instancias(K.caja(1, 1, 1), '#e8f0f4', placas.length, { grosor: 0.0012, sombra: false }), K.instancias(K.caja(1, 1, 1), '#cfdfe8', placas.length, { grosor: 0.0012, sombra: false })], kh = [0, 0];
  placas.forEach(([x, z, i]) => { const w = i % 2, s = 0.2 + h3(i, 4) * 0.28; o.position.set(x, NIVEL + 0.012, z); o.rotation.set(0, h3(i, 5) * 3, 0); o.scale.set(s * (1 + h3(i, 6) * 0.8), 0.018, s); o.updateMatrix(); hielo[w].setMatrixAt(kh[w]++, o.matrix); });
  const gh = new THREE.Group(); gh.userData.vivo = true; hielo.forEach((m, w) => { contar(m, kh[w]); m.instanceMatrix.needsUpdate = true; gh.add(m); }); g.add(gh);
  // LOS BOTES: los veleros del club y los botes de remo
  const botes = new THREE.Group(); botes.userData.vivo = true; g.add(botes);
  const lista = RUTAS.filter(([a, b]) => enLosa(...a) && enLosa(...b)).map(([a, b, vel, tipo, color], i) => {
    const b_ = tipo === 'vela' ? velero(K, { s: 1.1, vela: color, semilla: i + 2 }) : boteRemo(K, { n: 4 + (i % 2) * 2, color });
    botes.add(b_);
    return { o: b_, a, b, vel, tipo, L: Math.hypot(b[0] - a[0], b[1] - a[1]), f: h3(i, 9) };
  });
  const mover = t => {
    for (const q of lista) {
      const u = ((t * q.vel) / q.L + q.f) % 2, ida = u < 1, s = ida ? u : 2 - u, e = s * s * (3 - 2 * s) * 0.15 + s * 0.85;
      const x = q.a[0] + (q.b[0] - q.a[0]) * e, z = q.a[1] + (q.b[1] - q.a[1]) * e, dir = Math.atan2(-(q.b[1] - q.a[1]), q.b[0] - q.a[0]) + (ida ? 0 : PI);
      q.o.position.set(x, NIVEL + 0.02 + 0.006 * Math.sin(t * 1.4 + q.f * 6), z); q.o.rotation.set(Math.sin(t * 1.1 + q.f * 9) * 0.04, dir, 0);
      if (q.o.userData.remar) q.o.userData.remar(t + q.f * 3);
    }
  };
  mover(0);
  vivos.push(t => { tex.offset.set(0.012 * t, 0); if (botes.visible) mover(t); });
  g.userData.vestir = (i, k = 0, j = i) => {
    const w = (i === 3 ? 1 - k : 0) + (j === 3 && j !== i ? k : 0);
    gh.visible = w >= 0.35; botes.visible = w < 0.5;
    mat.color.set('#ffffff').lerp(C2.set('#c9d6de'), 0.5 * w);
  };
  g.userData.noche = v => mat.emissive.set('#1c2a40').multiplyScalar(0.4 * v);
  g.userData.botes = lista.map(q => q.o);
  g.userData.vestir(1);
  return g;
}

/* ============================================================
   BOSTON EN LA OTRA ORILLA: las casas de ladrillo de Back Bay y unas torres (sin nada reconocible), bajas para que nada se corte;
   de noche, sus ventanas; en el invierno, nieve en los techos
   ============================================================ */
export function boston(K) {
  const g = new THREE.Group(), nieves = [], ventanas = [];
  const pon1 = (x, z, w, d, h, tipo, sem) => {
    const hh = Math.min(h, altoPermitido(x - w / 2 + z - d / 2) - 0.08); if (hh < 0.3) return;
    const b = bloque(K, { tipo, w, d, h: hh, pisos: Math.max(2, Math.round(hh / 0.2)), semilla: sem, caras: ['z', 'x'] }); b.position.set(x, 0, z); g.add(b);
    const n = K.malla(K.caja(r2(w - 0.05), 0.025, r2(d - 0.05)), '#f2f5f6', { sinTinta: true }); n.position.set(x, hh + 0.03, z); g.add(n); nieves.push(n);
    // las ventanas de la noche, en la cara que mira al río (+x) y en la del frente (+z)
    const pisos = Math.max(2, Math.round(hh / 0.2)), cols = Math.max(1, Math.round(d / 0.16)), colsZ = Math.max(1, Math.round(w / 0.16));
    for (let p = 0; p < pisos; p++) {
      for (let c = 0; c < cols; c++) if (h3(sem, p, c) < 0.38) ventanas.push([x + w / 2 + 0.006, (p + 0.55) * hh / pisos, z - d / 2 + (c + 0.5) * d / cols, PI / 2]);
      for (let c = 0; c < colsZ; c++) if (h3(sem + 5, p, c) < 0.3) ventanas.push([x - w / 2 + (c + 0.5) * w / colsZ, (p + 0.55) * hh / pisos, z + d / 2 + 0.006, 0]);
    }
  };
  // la hilera de casas de ladrillo (Back Bay), frente al río
  let z = 4.2, i = 0;
  while (z < 15.0) { const w = 0.42 + h3(i, 7) * 0.36; pon1(-3.1, z + w / 2, 0.55, w, 0.5 + h3(7, i) * 0.4, i % 4 === 3 ? 'caliza' : 'ladrillo', 70 + i); z += w + 0.05; i++; }
  // las torres, más atrás: altas solo donde la pantalla lo permite (hacia el frente de la orilla)
  for (const [zt, w, d, h, tipo] of [[13.6, 0.62, 0.6, 2.6, 'hormigon'], [11.2, 0.55, 0.55, 2.2, 'caliza'], [8.6, 0.6, 0.5, 1.8, 'hormigon'], [6.2, 0.7, 0.55, 1.4, 'caliza'], [15.6, 0.5, 0.5, 1.6, 'caliza']]) pon1(-4.1, zt, d, w, h, tipo, 90 + zt * 3);
  // la torre de vidrio angosta, la más alta, donde más se puede
  { const x = -4.0, zt = 12.4, w = 0.3, d = 0.62, h = Math.min(3.1, altoPermitido(x + zt - 0.5) - 0.1);
    const v = K.malla(K.caja(w, h, d), '#8fb2cc', O(0.003)); v.position.set(x, h / 2, zt); g.add(v);
    for (let k = 1; k < 10; k++) pon(g, K.malla(K.caja(w + 0.004, 0.006, d + 0.004), '#a9c6da', { sinTinta: true }), x, h * k / 10, zt);
    for (let p = 0; p < 10; p++) for (let c = 0; c < 4; c++) if (h3(p, c, 3) < 0.45) ventanas.push([x + w / 2 + 0.006, (p + 0.5) * h / 10, zt - d / 2 + (c + 0.5) * d / 4, PI / 2]); }
  for (const n of nieves) { n.userData.vivo = true; n.visible = false; }
  const mv = new THREE.MeshBasicMaterial({ color: '#ffd98e', transparent: true, opacity: 0, depthWrite: false }), o = new THREE.Object3D();
  const iv = new THREE.InstancedMesh(propia(new THREE.PlaneGeometry(0.06, 0.07)), mv, ventanas.length);
  ventanas.forEach(([x, y, zz, ry], k) => { o.position.set(x, y, zz); o.rotation.set(0, ry, 0); o.updateMatrix(); iv.setMatrixAt(k, o.matrix); });
  iv.instanceMatrix.needsUpdate = true; iv.userData.vivo = true; iv.visible = false; iv.renderOrder = 3; g.add(iv);
  g.userData.vestir = (i, k = 0, j = i) => { const w = (i === 3 ? 1 - k : 0) + (j === 3 && j !== i ? k : 0); nieves.forEach(n => n.visible = w >= 0.4); };
  g.userData.noche = v => { mv.opacity = Math.min(1, v * 1.2); iv.visible = v > 0.05; };
  return g;
}

/* ============================================================
   LOS ÁRBOLES (instanciados: el año los tiñe): troncos y ramas siempre; las copas en cuatro tonos (verde tierno, verde lleno,
   los rojos y naranjas del otoño; en el invierno se van), las flores de los magnolios, la nieve en las ramas y las hojas
   caídas en el césped
   ============================================================ */
const COPA = [[0, 1.0, 0, 0.46, 0.9], [0.24, 0.9, 0.14, 0.32, 0.9], [-0.23, 0.88, -0.12, 0.32, 0.9], [0.04, 1.22, 0.04, 0.27, 0.85], [-0.08, 1.02, 0.25, 0.27, 0.85]];
const TONOS = {
  0: ['#9fd27a', '#88c066', '#b2dc8e', '#a6d47f'],                // la primavera
  1: [MI.hoja, MI.hojaD, MI.hojaL, '#6aa356'],                    // el verano
  2: [MI.otA, MI.otB, MI.otC, MI.otD],                            // el otoño (los olmos y los robles se corren en vestir)
};
export function arboleda(K, libreEpoca = () => true) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  for (let i = ARBOLES.length - 1; i >= 0; i--) { const t = ARBOLES[i]; if (t.x >= E0 && t.z >= E0 && (reservado(t.x, t.z, 0.2) || !libreEpoca(t.x, t.z, 0.2))) ARBOLES.splice(i, 1); }
  const N = ARBOLES.length;
  const tr = K.instancias(K.cilindro(0.045, 0.068, 0.6, 6), MI.tronco, N, { grosor: 0.003 });
  const ra = K.instancias(K.cilindro(0.01, 0.024, 0.48, 4), MI.troncoD, N * 5, { grosor: 0.002 });
  const copas = [0, 1, 2, 3].map(t => { const m = K.instancias(K.esfera(1, 0.45), TONOS[1][t], N * 2, { grosor: 0.004 }); m.material = m.material.clone(); return m; }), kc = [0, 0, 0, 0];
  const nieve = K.instancias(K.esfera(1, 0.3), '#f4f7f8', N * 5, { sinTinta: true });
  const magnolios = ARBOLES.filter(t => t.e === 'magnolio' || h3(t.sem, 4) < 0.12);
  const flores = [K.instancias(K.esfera(0.045, 0.35), '#f4c6d4', magnolios.length * 14, { sinTinta: true }), K.instancias(K.esfera(0.04, 0.35), '#faf2f0', magnolios.length * 10, { sinTinta: true })], kf = [0, 0];
  ARBOLES.forEach((t, i) => {
    const s = t.s, rot = h3(t.sem, 9) * 6.28, y0 = alturaDe(t.x, t.z), cs = Math.cos(rot), sn = Math.sin(rot), en = (lx, ly, lz) => [t.x + (lx * cs + lz * sn) * s, y0 + ly * s, t.z + (-lx * sn + lz * cs) * s];
    o.position.set(t.x, y0 + 0.3 * s, t.z); o.rotation.set(0, rot, 0); o.scale.setScalar(s); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
    for (let b = 0; b < 5; b++) {
      const a = rot + b * 1.257, inc = 0.6 + h3(t.sem, b, 2) * 0.35, yb = (0.74 + h3(t.sem, b) * 0.2) * s;
      o.position.set(t.x + Math.cos(a) * 0.11 * s, y0 + yb, t.z + Math.sin(a) * 0.11 * s); o.rotation.set(0, 0, 0); o.rotateOnAxis(new THREE.Vector3(Math.sin(a), 0, -Math.cos(a)), inc); o.scale.setScalar(s); o.updateMatrix(); ra.setMatrixAt(i * 5 + b, o.matrix);
      // la nieve en la punta de la rama
      const pr = 0.24 * s * Math.sin(inc); o.position.set(t.x + Math.cos(a) * (0.11 * s + pr), y0 + yb + 0.24 * s * Math.cos(inc) + 0.015, t.z + Math.sin(a) * (0.11 * s + pr)); o.rotation.set(0, 0, 0); o.scale.set(0.05 * s, 0.022 * s, 0.05 * s); o.updateMatrix(); nieve.setMatrixAt(i * 5 + b, o.matrix);
    }
    COPA.forEach(([lx, ly, lz, rr, sy], k) => { const tt = (i + k) % 4; if (kc[tt] >= N * 2) return; const q = rr * s * (0.9 + h3(t.sem, k, 11) * 0.2); o.position.set(...en(lx, ly, lz)); o.rotation.set(0, 0, 0); o.scale.set(q, q * sy, q); o.updateMatrix(); copas[tt].setMatrixAt(kc[tt]++, o.matrix); });
    if (magnolios.includes(t)) for (let f = 0; f < 24; f++) { const a = f * 2.4 + rot, e = 0.2 + h3(t.sem, f, 20) * 1.1, r = 0.38 + h3(t.sem, f, 21) * 0.1, w = f % 12 < 7 ? 0 : 1; if (kf[w] >= (w ? magnolios.length * 10 : magnolios.length * 14)) continue; o.position.set(t.x + Math.cos(a) * Math.cos(e) * r * s, y0 + (1.0 + Math.sin(e) * 0.3) * s, t.z + Math.sin(a) * Math.cos(e) * r * s); o.rotation.set(0, 0, 0); o.scale.setScalar(s); o.updateMatrix(); flores[w].setMatrixAt(kf[w]++, o.matrix); }
  });
  for (const m of [tr, ra]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  copas.forEach((m, t) => { contar(m, kc[t]); m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  nieve.instanceMatrix.needsUpdate = true; nieve.userData.vivo = true; g.add(nieve);
  flores.forEach((m, w) => { contar(m, kf[w]); m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  // LAS HOJAS CAÍDAS del otoño, en el césped y las veredas alrededor de cada árbol
  const HO = [MI.otA, MI.otB, MI.otD], hojas = HO.map(c => K.instancias(K.caja(1, 1, 1), c, N * 8, { sinTinta: true, sombra: false })), kh = [0, 0, 0];
  ARBOLES.forEach((t, i) => { for (let f = 0; f < 22; f++) { const a = h3(t.sem, f, 30) * 6.28, r = 0.12 + h3(t.sem, f, 31) * 0.75, x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r, w = f % 3; if (kh[w] >= N * 8 || !enLosa(x, z) || alturaDe(x, z) < -0.01 || x > E1 || z > E1) continue; o.position.set(x, 0.006, z); o.rotation.set(0, a * 3, 0); o.scale.set(0.055, 0.005, 0.035); o.updateMatrix(); hojas[w].setMatrixAt(kh[w]++, o.matrix); } });
  hojas.forEach((m, w) => { contar(m, kh[w]); m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  const puestos = ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.15 }));
  const cc = new THREE.Color(), c2 = new THREE.Color();
  const tonoE = (e, t) => e === 3 ? null : TONOS[e][t];
  function vestir(i, k = 0, j = i) {
    const w = e => (i === e ? 1 - k : 0) + (j === e && j !== i ? k : 0);
    copas.forEach((m, t) => { const a = tonoE(i, t) || TONOS[2][t], b = tonoE(j, t) || TONOS[2][t]; m.material.color.copy(cc.set(a).lerp(c2.set(b), k)); m.visible = w(3) < 0.5; });
    nieve.visible = w(3) >= 0.5;
    flores.forEach(m => m.visible = w(0) >= 0.4);
    hojas.forEach(m => m.visible = w(2) >= 0.35 || w(3) > 0 && w(3) < 0.5);
  }
  vestir(1);
  return { g, puestos, vestir };
}

/* ============================================================
   LAS FAROLAS de calle (de noche se encienden: el farol, el charco de luz en el suelo y el halo)
   ============================================================ */
const texBrillo = () => textura('mi-va-brillo', 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,220,150,1)'); r.addColorStop(0.35, 'rgba(255,200,120,0.45)'); r.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
export function farolas(K) {
  const g = new THREE.Group(), o = new THREE.Object3D(), N = FAROLAS.length, HF = 1.15;
  const poste = K.instancias(K.cilindro(0.016, 0.024, HF, 6), '#4a4e52', N, { grosor: 0.0015 }), brazo = K.instancias(K.caja(0.16, 0.02, 0.025), '#4a4e52', N, { grosor: 0.001 });
  const cabeza = K.instancias(K.caja(0.1, 0.035, 0.06), '#5a5e62', N, { grosor: 0.001 }), luz = K.instancias(K.caja(0.085, 0.012, 0.05), '#e6e2d6', N, { sinTinta: true });
  luz.material = luz.material.clone(); luz.material.emissive = new THREE.Color('#000000');
  // el brazo mira hacia la calzada más cercana
  const haciaCalle = f => { let best = null; for (const c of CALLES) { const [ax, az] = c.p[0], [bx, bz] = c.p[1]; if (ax === bx) { const d = Math.abs(f.x - ax); if (!best || d < best.d) best = { d, dx: Math.sign(ax - f.x), dz: 0 }; } else { const d = Math.abs(f.z - az); if (!best || d < best.d) best = { d, dx: 0, dz: Math.sign(az - f.z) }; } } return best; };
  const cabezas = [];
  FAROLAS.forEach((f, i) => {
    const h = haciaCalle(f), ry = Math.atan2(-h.dz, h.dx), hx = f.x + h.dx * 0.12, hz = f.z + h.dz * 0.12;
    o.rotation.set(0, 0, 0); o.position.set(f.x, HF / 2, f.z); o.scale.setScalar(1); o.updateMatrix(); poste.setMatrixAt(i, o.matrix);
    o.rotation.set(0, ry, 0); o.position.set(f.x + h.dx * 0.07, HF - 0.01, f.z + h.dz * 0.07); o.updateMatrix(); brazo.setMatrixAt(i, o.matrix);
    o.position.set(hx, HF - 0.03, hz); o.updateMatrix(); cabeza.setMatrixAt(i, o.matrix);
    o.position.set(hx, HF - 0.052, hz); o.updateMatrix(); luz.setMatrixAt(i, o.matrix);
    cabezas.push({ x: hx, y: HF - 0.06, z: hz }); f.y = HF - 0.06; f.hx = hx; f.hz = hz;
  });
  for (const m of [poste, brazo, cabeza, luz]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  // el brillo de noche: el charco de luz en el suelo y el halo del farol (planos aditivos, sin escribir profundidad)
  const mb = new THREE.MeshBasicMaterial({ map: texBrillo(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const gs = propia(new THREE.PlaneGeometry(1.3, 1.3)); gs.rotateX(-PI / 2);
  const gh = propia(new THREE.PlaneGeometry(0.42, 0.42));
  const suelos = new THREE.InstancedMesh(gs, mb, N), halos = new THREE.InstancedMesh(gh, mb, N);
  const DIRc = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2).normalize(), qh = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), DIRc);
  cabezas.forEach((c, i) => { o.position.set(c.x, 0.014, c.z); o.quaternion.identity(); o.scale.setScalar(1); o.updateMatrix(); suelos.setMatrixAt(i, o.matrix); o.position.set(c.x, c.y, c.z); o.quaternion.copy(qh); o.updateMatrix(); halos.setMatrixAt(i, o.matrix); });
  for (const m of [suelos, halos]) { m.instanceMatrix.needsUpdate = true; m.renderOrder = 4; m.frustumCulled = false; m.visible = false; m.userData.vivo = true; g.add(m); }
  const encendido = new THREE.Color('#ffd28a');
  return { g, noche(v) { v = Math.max(0, Math.min(1, v)); luz.material.emissive.copy(encendido).multiplyScalar(v); mb.opacity = v * 0.6; suelos.visible = halos.visible = v > 0.02; } };
}

/* ============================================================
   TODO EL VALLE de una vez: lo quieto (que la época funde: lo vivo, lo instanciado y lo transparente se salta solo), el año y la
   noche (las farolas y las ventanas de Boston)
   ============================================================ */
export function crearValle(K, vivos = [], { libre: libreEpoca } = {}) {
  const quieto = new THREE.Group();
  const s = suelo(K), ci = ciudad(K), ch = charles(K, vivos), bo = boston(K), ar = arboleda(K, libreEpoca), fa = farolas(K);
  quieto.add(s, losa(K), ci, ch, bo, ar.g, fa.g);
  let paso = null;
  /* el año: acepta la estación del motor ({ i, k, sig }) o { i, j, k } */
  const año = e => {
    const i = ((e.i % NE) + NE) % NE, k = Math.round((e.k || 0) * 40) / 40, j = e.j ?? (i + 1) % NE, p = `${i}|${j}|${k}`;
    if (p === paso) return; paso = p;
    s.userData.pintar({ i, j, k }); ci.userData.vestir(i, k, j); ch.userData.vestir(i, k, j); bo.userData.vestir(i, k, j); ar.vestir(i, k, j);
  };
  const estacion = (e, k = 0) => año({ i: typeof e === 'number' ? e : Math.max(0, ESTACIONES.indexOf(e)), k });
  const noche = v => { v = Math.max(0, Math.min(1, v)); fa.noche(v); bo.userData.noche(v); ch.userData.noche(v); };
  año({ i: 1, k: 0 }); noche(0);
  return { quieto, suelo: s, rio: ch, telon: bo, veg: ar, año, estacion, noche, botes: ch.userData.botes, farolas: FAROLAS.map(f => ({ x: f.hx ?? f.x, y: f.y, z: f.hz ?? f.z })), puestos: ar.puestos };
}
