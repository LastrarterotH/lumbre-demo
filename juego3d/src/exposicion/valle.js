/* ============================================================
   exposicion/valle
   La Exposición Universal de París de 1889 en 3D (época id 10, la escuela pública), el tablero C de la hoja
   (juego3d/bocetos/exposicion.html, elegido por el trío: docs/decisiones-trio-2026-11-29.md, consulta 2) SIN LAS PIEZAS:
   la torre, los saberes, los pabellones, el café, el puente, las cajas, los barcos y la gente son de piezas.js/maquetas.js.
   Aquí va lo de abajo: la grava clara del Campo de Marte, la explanada de la torre (6,3 × 6,3 en el centro, libre), la
   alameda en diagonal del puente de Iéna (esquina del frente) a los parterres del fondo, las cruzadas, el césped, los
   parterres con flores, las hileras de castaños, las farolas de gas y los bancos; el Sena verde gris por la esquina del
   frente con su orilla, el pretil y EL MUELLE BAJO (la plataforma de piedra a ras del agua, con su rampa, donde van las
   cajas y nacen las luces de los cuadernos); la orilla de enfrente con su quiosco; y el telón detrás de los dos bordes del
   fondo: los inmuebles de caliza con techos de zinc y, río arriba, UNA CINTA DEL SENA con la isla de la Cité y Notre-Dame
   chica y lejana a su pie (el Sena da la vuelta: así Notre-Dame no queda sin río; ajuste del trío a la objeción del
   historiador). Notre-Dame queda lejos de la línea de la torre en la cámara.
   EL AÑO (docs/era10-plan.md, «el año de París»): primavera, los castaños en flor y los tulipanes; verano, el verde lleno y
   los banderines del 14 de julio en las farolas; otoño, los castaños dorados y las hojas en la grava; invierno, las ramas
   grises, la escarcha en el césped y la niebla baja sobre el río. LA NOCHE: los faroles de gas se encienden (noche(v)).
   Coordenadas del tablero (x, z de 2 a 18; el telón llega a D0). Del tablero.js de la hoja se reimplementa lo mínimo
   (el agua en un polígono, el muro a lo largo de un segmento, la textura del Sena): allá no se exporta.
   ============================================================ */
import * as THREE from 'three';
import { EX, PAL, TONOS_GRAVA, TONOS_CESPED, pon, propia, r2, O, h3, textura, matCaliza, farola, banco, quiosco } from './comun.js';
import { muro, inmueble } from './rio.js';
import { notreDame } from '../paris/monumentos.js';

const PI = Math.PI, S2 = Math.SQRT2;
export const E0 = 2, E1 = 18, D0 = -1.75, NIVEL = -0.55, FONDO = -0.85;
export const TABLERO = 'C';
/* el muelle bajo: a qué altura está la plataforma (el agua, a -0,55; la explanada, a 0) */
export const MUELLE_Y = -0.28;

/* ---------- la geometría del río del tablero C, en ejes del río: n = (x + z) / √2 (hacia el agua), v = (x - z) / √2 (a lo
   largo, positivo río abajo, hacia +x) ---------- */
const AN = 29.27, AF = 32.73, AW0 = 29.44, AW1 = 32.56;          // en x + z: el muro de acá, el de enfrente y el agua
const AI = 27.7;                                                // x + z del borde de adentro del muelle bajo
const N_W = AN / S2, N_I = AI / S2;
const V0 = 0.6, V1 = 1.45, V2 = 3.6, VP = 0.45;                 // la rampa baja de V0 a V1; la plataforma llega a V2; el puente ocupa |v| < VP
const nv = (x, z) => [(x + z) / S2, (x - z) / S2];
const xz = (n, v) => [(n + v) / S2, (n - v) / S2];
/* la cinta del Sena en el telón (corre hacia -x), la dársena de la Cité y la isla */
const CINTA = { z0: 0, z1: 1.5, nivel: -0.3 }, DARSENA = { x0: 7.5, x1: 12.5 };
const ISLA = [[7.75, -0.68], [8.5, -0.12], [11.85, -0.1], [12.2, -0.3], [12.25, -0.7], [12.15, -1.12], [11.8, -1.32], [8.5, -1.28]];
const ND = { x: 10.0, z: -0.7, esc: 1.15 };
const PUENTE_CITE = { x: 8.75, z0: -0.35, z1: 1.72 };

const enPoli = (pts, x, z) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) d = !d; } return d; };
export const enIsla = (x, z) => enPoli(ISLA, x, z);
export const enRio = (x, z) => { const a = x + z; return a > AW0 && a < AW1 && x < E1 + 0.01 && z < E1 + 0.01; };
export const enCinta = (x, z) => (z > CINTA.z0 && z < CINTA.z1 && x > D0 - 0.01 && x < E1 + 0.01) || (x > DARSENA.x0 && x < DARSENA.x1 && z < CINTA.z0 && z > D0 - 0.01 && !enIsla(x, z));
export const enAgua = (x, z) => enRio(x, z) || enCinta(x, z);
export const enMuelle = (x, z) => { const [n, v] = nv(x, z); return n > N_I && n < N_W && v >= V1 && v < V2; };
export const enRampa = (x, z) => { const [n, v] = nv(x, z); return n > N_I && n < N_W && v > V0 && v < V1; };

/* ---------- dónde van las piezas del tablero C (medido en la hoja: sus cajas en baldosas). El valle no pone nada encima;
   la época puede sumar las suyas en RESERVAS antes de armar la vegetación ---------- */
export const PIEZAS_C = {
  palacio: [12.22, 17.85, 2.81, 5.69], cafe: [10.11, 11.51, 3.18, 4.74], prusia: [14.32, 16.3, 6.4, 8.84], argentina: [14.94, 17.46, 9.18, 11.25],
  normal: [2.02, 7.46, 13.81, 17.57], kindergarten: [2.01, 6.12, 8.27, 11.65], ley: [8.34, 11.75, 13.99, 16.51], libro: [2.39, 4.75, 4.09, 5.94],
  torre: [6.83, 13.17, 6.83, 13.17],
};
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const enPiezaC = (x, z, m = 0) => Object.values(PIEZAS_C).some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);

/* ---------- la alameda y las cruzadas (las del tablero C) ---------- */
export const enAlameda = (x, z) => {
  if (Math.abs(x - z) < 0.75 && x + z < AN && x + z > 1.9) return true;
  return (z > 12.2 && z < 12.8 && x < 6.6 && x > E0) || (x > 12.0 && x < 12.6 && z > E0 && z < 6.4) || (z > 8.95 && z < 9.5 && x > 13.4 && x < E1);
};

/* ---------- lo que se planta y se pone (posiciones fijas; se descarta lo que cae en una pieza del tablero C) ---------- */
const libreC = (x, z, m) => !enPiezaC(x, z, m) && !enAgua(x, z) && !enMuelle(x, z) && !enRampa(x, z);
/* los parterres: en la diagonal (ry = -π/4, a los lados de la alameda) o rectos; L a lo largo, W de ancho */
export const PARTERRES = [
  { x: 5.39, z: 3.41, L: 1.6, W: 0.85, ry: -PI / 4 }, { x: 6.79, z: 4.81, L: 1.6, W: 0.85, ry: -PI / 4 }, { x: 4.81, z: 6.79, L: 1.6, W: 0.85, ry: -PI / 4 },
  { x: 3.3, z: 7.15, L: 1.4, W: 0.8, ry: 0 }, { x: 12.75, z: 15.0, L: 1.1, W: 0.7, ry: -PI / 4 },
].filter(p => !enPiezaC(p.x, p.z, 0.2));
export const enParterre = (x, z, m = 0) => PARTERRES.some(p => { const c = Math.cos(p.ry), s = Math.sin(p.ry), dx = x - p.x, dz = z - p.z, lx = dx * c - dz * s, lz = dx * s + dz * c; return Math.abs(lx) < p.L / 2 + m && Math.abs(lz) < p.W / 2 + m; });
/* los castaños: los del tablero, las hileras del Campo de Marte a los dos lados de la alameda, los del muelle alto, los de la
   orilla de enfrente y los del telón (la orilla de la cinta y el borde izquierdo) */
const enD = (u, p) => [u + p / S2, u - p / S2];
const CAND = [
  [13.6, 7.3, 0.9], [17.6, 6.6, 0.9], [7.6, 3.0, 0.9], [8.0, 13.6, 0.9],
  ...[2.7, 3.5, 4.3, 5.1, 5.9].flatMap(u => [[...enD(u, 2.45), 0.95], [...enD(u, -2.45), 0.95]]),
  [17.5, 8.3, 0.9], [13.6, 10.5, 0.85], [13.6, 12.0, 0.85], [9.0, 2.4, 0.9], [12.0, 2.35, 0.85], [2.6, 7.9, 0.85], [5.6, 7.6, 0.85], [7.9, 15.6, 0.85],
  [...xz(28.35 / S2, -2.2), 0.85], [...xz(28.35 / S2, -4.4), 0.85], [12.5, 14.3, 0.8],
  [17.3, 17.2, 0.85], [16.0, 17.6, 0.8], [17.6, 15.9, 0.8],
  ...[-1.2, 0.4, 15.4, 17.0].map(x => [x, 1.8, 0.8]),
  ...[3.2, 4.8, 8.0, 9.6, 11.4, 13.3, 15.0, 16.8].map(z => [0.95, z, 0.9]),
  [8.25, -0.68, 0.55],
];
export const ARBOLES = CAND.filter(([x, z]) => (x < E0 || z < E0 || x + z > AF) ? !enAgua(x, z) : libreC(x, z, 0.3) && !enAlameda(x, z) && !enParterre(x, z, 0.35))
  .map(([x, z, s], i) => ({ x, z, s, sem: i + 11 }));
/* las farolas de gas (las tres del tablero y las de la alameda, el muelle, la orilla de enfrente y el telón) */
export const FAROLAS = [[12.4, 6.6], [7.0, 12.6], [12.6, 13.6], [...enD(3.6, 0.98)], [...enD(6.55, 0.98)], [...enD(6.55, -0.98)], [13.0, 15.45], [15.2, 12.25],
  [...xz(N_W - 0.32, 2.5)], [17.55, 16.1], [6.2, 1.78], [11.3, 1.78], [1.25, 9.6]]
  .filter(([x, z]) => (x < E0 || z < E0 || x + z > AF) || enMuelle(x, z) || libreC(x, z, 0.12)).map(([x, z]) => ({ x, z, y: enMuelle(x, z) ? MUELLE_Y : 0 }));
/* los bancos [x, z, giro] (el frente del banco mira a +z antes de girarlo); el de Kergomard, la consejera, es el del tablero */
export const BANCOS = [[6.2, 12.15, 0], [...enD(5.1, 0.98), -PI / 4], [...xz(28.45 / S2, -1.75), PI / 4], [11.15, 17.05, PI / 4], [16.85, 16.55, -3 * PI / 4], [4.4, 1.8, PI], [13.9, 1.8, PI]]
  .filter(([x, z]) => (x < E0 || z < E0 || x + z > AF) || libreC(x, z, 0.25));
const QUIOSCO = [16.6, 17.5];

/* ---------- EL RELIEVE: la explanada a 0, el muelle bajo a MUELLE_Y, la rampa entre los dos, el agua a NIVEL ---------- */
export function alturaDe(x, z) {
  if (enRio(x, z)) return NIVEL;
  if (enCinta(x, z)) return CINTA.nivel;
  if (enIsla(x, z)) return 0.02;
  const [n, v] = nv(x, z);
  if (n > N_I && n < N_W && v > V0 && v < V2) return v >= V1 ? MUELLE_Y : MUELLE_Y * (v - V0) / (V1 - V0);
  return 0;
}
export const altura = alturaDe, alturaPaso = alturaDe;

/* ¿se camina? (para el A* de los paseantes y para que las luces nazcan donde se puede). Sin las piezas: la época suma la torre,
   los saberes y el puente (que se camina encima y lleva a la orilla de enfrente) */
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  const a = x + z; if (a > AN - 0.17 && a < AF + 0.17) return false;            // el agua y los dos muros con su pretil
  const [n, v] = nv(x, z);
  if (v > V0 - 0.02 && v < V2 + 0.33) {                                          // el muro de contención del muelle bajo y su remate
    if (n > N_I - 0.34 && n < N_I + 0.1) return false;
    if (n > N_I && v > V2 - 0.1) return false;
  }
  if (enParterre(x, z, 0.06)) return false;
  for (const t of ARBOLES) if (Math.abs(x - t.x) < 0.2 && Math.abs(z - t.z) < 0.2 && Math.hypot(x - t.x, z - t.z) < 0.17) return false;
  for (const f of FAROLAS) if (Math.hypot(x - f.x, z - f.z) < 0.1) return false;
  for (const b of BANCOS) if (Math.hypot(x - b[0], z - b[1]) < 0.28) return false;
  if (Math.hypot(x - QUIOSCO[0], z - QUIOSCO[1]) < 0.32) return false;
  return true;
}
export const libre = pisable;
/* la lista de lo que estorba, para quien prefiera rectángulos y círculos (además del agua, x + z entre 29,1 y 32,9) */
export const OBSTACULOS = () => [
  ...ARBOLES.map(t => ({ x: t.x, z: t.z, r: 0.17, tipo: 'tronco' })), ...FAROLAS.map(f => ({ x: f.x, z: f.z, r: 0.1, tipo: 'farola' })),
  ...BANCOS.map(b => ({ x: b[0], z: b[1], r: 0.28, tipo: 'banco' })), ...PARTERRES.map(p => ({ ...p, tipo: 'parterre' })),
  { x: QUIOSCO[0], z: QUIOSCO[1], r: 0.32, tipo: 'quiosco' },
];

/* ---------- LAS ZONAS con nombre, en coordenadas del tablero ---------- */
const P = (n, v) => xz(n, v).map(q => Math.round(q * 100) / 100);
export const ZONAS = {
  explanadaTorre: { x0: 6.83, x1: 13.17, z0: 6.83, z1: 13.17, centro: { x: 10, z: 10 }, nota: 'grava libre: la torre (base de 6,3 × 6,3) y su fuente son de piezas' },
  alameda: [[2.0, 2.0], [6.83, 6.83], [10, 10], [13.17, 13.17], [14.35, 14.35]], anchoAlameda: 1.5,
  cruzadas: [[[2.2, 12.5], [6.6, 12.5]], [[12.3, 2.2], [12.3, 6.4]], [[13.4, 9.22], [17.8, 9.22]]],
  muelle: {
    y: MUELLE_Y,
    borde: [P(N_W - 0.14, V1), P(N_W - 0.14, V2)],                                  // el filo del agua (por donde atracan los barcos)
    plataforma: [P(N_I + 0.06, V1), P(N_I + 0.06, V2 - 0.1), P(N_W - 0.14, V2 - 0.1), P(N_W - 0.14, V1)],
    rampa: [P(N_I + 0.1, V0 - 0.3), P(N_I + 0.1, V1), P(N_W - 0.16, V1), P(N_W - 0.16, V0 - 0.3)],
    cajas: { centro: P((N_I + N_W) / 2 - 0.05, (V1 + V2) / 2), largo: V2 - V1 - 0.2, giro: PI / 4 },
    grua: { x: P(N_W - 0.3, 3.0)[0], z: P(N_W - 0.3, 3.0)[1], giro: PI / 4 },
    nota: 'se baja por la rampa, junto al puente; las cajas y la grúa son de piezas y van sobre la plataforma (y = MUELLE_Y)',
  },
  rio: [[AW0 - E1, E1], [E1, AW0 - E1], [E1, AW1 - E1], [AW1 - E1, E1]], flujo: [Math.SQRT1_2, -Math.SQRT1_2],
  puente: { de: P(N_I - 0.6, 0), a: P(AF / S2 + 0.5, 0), ancho: 0.8, nota: 'el puente de Iéna (piezas) cruza en el eje de la alameda' },
  orillaOpuesta: [[AF - E1, E1], [E1, AF - E1], [E1, E1]],
  parterres: PARTERRES.map(p => ({ ...p })),
  telon: {
    notreDame: { x: ND.x, z: ND.z, escala: ND.esc }, isla: ISLA, cinta: { z0: CINTA.z0, z1: CINTA.z1, x0: D0, x1: E1, flujo: [-1, 0] },
    darsena: { x0: DARSENA.x0, x1: DARSENA.x1, z0: D0, z1: 0 }, puenteCite: PUENTE_CITE,
  },
  kergomard: { x: 6.2, z: 12.15, nota: 'el banco del tablero C donde se sienta la consejera' },
  farolas: FAROLAS, piezas: PIEZAS_C,
};

/* ---------- el suelo: cada celda sabe qué es y el año la tiñe ---------- */
const TONOS_ALLEE = ['#efe7d3', '#ebe2cb', '#f2ebdc', '#e8dfc6'];
const TONOS_TELON = ['#a9c98a', '#a3c483', '#afcd90', '#9fc07f'];
const TONOS_PAVE = ['#ddd3bb', '#d6cbb1', '#e2d9c3', '#d2c7ac'];
const K_GRAVA = 0, K_ALLEE = 1, K_CESPED = 2, K_PAVE = 3, K_EXPL = 4;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const VIRA_CESPED = [['#b9da82', 0.28], null, ['#c7b26a', 0.42], ['#e9eee9', 0.6]];   // tierno, lleno, seco y de escarcha
const VIRA_GRAVA = [null, null, ['#e6c9a0', 0.12], ['#eef1f2', 0.32]];
const LEJOS = new THREE.Color('#c9d3cf'), C2 = new THREE.Color();
function zona(x, z) {
  if (x < E0 || z < E0) {
    if (z < CINTA.z0) return K_PAVE;                                              // la orilla derecha, la de los inmuebles
    if (Math.abs(x - z) < 0.75 && z > CINTA.z1) return K_ALLEE;
    if (z < CINTA.z1 + 0.22) return K_PAVE;                                        // el paseo de la orilla de la cinta
    return K_CESPED;
  }
  const a = x + z;
  if (a > AF) return a > 33.7 ? K_CESPED : K_PAVE;
  if (enAlameda(x, z)) return K_ALLEE;
  if (a > 28.35) return K_PAVE;                                                    // el muelle alto, junto al pretil
  if (x > 6.83 && x < 13.17 && z > 6.83 && z < 13.17) return K_EXPL;
  const d = Math.abs(x - z);
  if (a < 12.4 && d > 0.95 && d < 3.1 && !enPiezaC(x, z, 0.1)) return K_CESPED;     // el césped del Campo de Marte, a los lados de la alameda
  if (z > 13.35 && x > 11.95 && x - z < -0.95 && a < 28.2) return K_CESPED;          // el pradito del muelle alto
  return K_GRAVA;
}
function tonoBase(k, x, z) {
  return k === K_ALLEE ? veteado(TONOS_ALLEE, x, z) : k === K_CESPED ? veteado(x < E0 || z < E0 ? TONOS_TELON : TONOS_CESPED, x, z, 2.5) : k === K_PAVE ? veteado(TONOS_PAVE, x, z, 4) : k === K_EXPL ? veteado(TONOS_GRAVA, x, z, 1.5) : veteado(TONOS_GRAVA, x, z);
}
function tono(q, e, out) {
  out.copy(q.c);
  if (q.k === K_CESPED && VIRA_CESPED[e]) out.lerp(C2.set(VIRA_CESPED[e][0]), VIRA_CESPED[e][1]);
  else if (q.k !== K_CESPED && VIRA_GRAVA[e]) out.lerp(C2.set(VIRA_GRAVA[e][0]), VIRA_GRAVA[e][1] * (q.k === K_PAVE ? 0.7 : 1));
  if (q.lejos) out.lerp(LEJOS, q.lejos);
  return out;
}
/* ¿se dibuja este triángulo del suelo? (el agua, el muelle bajo y la rampa tienen su propia malla) */
const fueraDelSuelo = pts => {
  for (const [x, z] of pts) { const a = x + z; if (a > AW0 - 0.03 && a < AW1 + 0.03 && x <= E1 && z <= E1) return true; const [n, v] = nv(x, z); if (n > N_I + 0.01 && v > V0 + 0.01 && v < V2 - 0.01) return true; }
  const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cz = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
  return enCinta(cx, cz) || (cx > DARSENA.x0 && cx < DARSENA.x1 && cz < 0);
};
export function suelo(K) {
  const R = 0.25, n = Math.round((E1 - D0) / R), pos = [], cel = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x0 = D0 + i * R, z0 = D0 + j * R, x1 = x0 + R, z1 = z0 + R, cx = x0 + R / 2, cz = z0 + R / 2;
    const k = zona(cx, cz), v = Math.max(E0 - cx, E0 - cz, 0);
    const q = { k, c: new THREE.Color(tonoBase(k, cx, cz)), lejos: v > 0 ? Math.min(1, v / 3.5) * 0.32 : 0, ini: pos.length / 3, n: 0 };
    for (const t of [[[x0, z0], [x0, z1], [x1, z0]], [[x0, z1], [x1, z1], [x1, z0]]]) {
      if (fueraDelSuelo(t)) continue;
      for (const [x, z] of t) pos.push(x, -0.004, z);
      q.n += 3;
    }
    if (q.n) cel.push(q);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); geo.userData.propia = true;
  const pintar = ({ i, j = i, k = 0 }) => {
    const c = new THREE.Color(), a = new THREE.Color(), arr = col.array;
    for (const q of cel) {
      tono(q, i, c); if (k > 0 && j !== i) { a.copy(c); tono(q, j, c); c.copy(a.lerp(c, k)); }
      for (let t = 0; t < q.n; t++) { const o = (q.ini + t) * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    }
    col.needsUpdate = true;
  };
  pintar({ i: 0 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}

/* ---------- la losa: el corte en las dos caras que mira la cámara (x = 18 y z = 18), tierra, muelle o agua por tramos ---------- */
export function losa(K) {
  const g = new THREE.Group();
  const capas = (h, L, cx, cz, enX) => {
    const lista = h === 'cinta' ? [[CINTA.nivel - 0.16, CINTA.nivel, EX.senaD], [FONDO, CINTA.nivel - 0.16, PAL.corte2]]
      : h <= NIVEL + 0.01 ? [[NIVEL - 0.16, NIVEL, EX.senaD], [FONDO, NIVEL - 0.16, PAL.corte2]]
      : h < -0.05 ? [[h - 0.05, h, EX.calizaD], [-0.45, h - 0.05, PAL.corte1], [FONDO, -0.45, PAL.corte2]]
      : [[-0.07, 0, '#d9c9a0'], [-0.22, -0.07, PAL.corte1], [-0.34, -0.22, PAL.corte2], [FONDO, -0.34, '#9a7656']];
    for (const [y0, y1, cc] of lista) { const b = K.malla(K.caja(enX ? 0.05 : r2(L), r2(y1 - y0), enX ? r2(L) : 0.05), cc, { grosor: 0.02, sombra: false, recibe: false }); b.position.set(cx, (y0 + y1) / 2, cz); g.add(b); }
  };
  for (const enX of [true, false]) {
    const paso = 0.05; let ini = D0, h0 = null;
    for (let u = D0; u <= E1 + 1e-6; u += paso) {
      const [px, pz] = enX ? [E1 - 0.03, u] : [u, E1 - 0.03], hr = alturaDe(px, pz), h = enCinta(px, pz) ? 'cinta' : hr <= NIVEL + 0.01 ? NIVEL : hr < -0.05 ? MUELLE_Y : 0;
      if (h0 === null) h0 = h;
      if (h !== h0 || u + paso > E1 + 1e-6) { const L = u - ini, m = (u + ini) / 2; enX ? capas(h0, L, E1 - 0.025, m, true) : capas(h0, L, m, E1 - 0.025, false); ini = u; h0 = h; }
    }
  }
  return g;
}

/* ---------- el agua (la textura del Sena de la fila 3, con su clave) en un polígono, que corre en la dirección del río ---------- */
const texSena = () => textura('va-sena', 64, 64, (g, w, h) => {
  g.fillStyle = EX.sena; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 12; g.fillStyle = i % 3 ? EX.senaD : EX.senaL; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(h3(i, 7) * w, h3(i, 8) * h, 4, 1);
}, { repetir: true });
function aguaPoli(K, pts, flujo, vel = 0.035, nivel = NIVEL) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath();
  const geo = propia(new THREE.ShapeGeometry(s)); geo.rotateX(-PI / 2);
  const tex = texSena().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1 / 1.3, 1 / 1.3); tex.needsUpdate = true;
  const m = new THREE.Mesh(geo, K.matMapa(tex)); m.position.y = nivel; m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => tex.offset.set(-flujo[0] * vel * t, flujo[1] * vel * t);
  return m;
}
/* un muro de muelle a lo largo de un segmento a → b; el agua queda hacia `hacia` */
function muroSeg(K, a, b, hacia, op = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = Math.atan2(-dz, dx);
  const lado = Math.sign(Math.sin(th) * hacia[0] + Math.cos(th) * hacia[1]) || 1;
  const g = new THREE.Group(); g.add(muro(K, L, 0, 0, { lado, ...op }));
  g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = th; return g;
}
/* una caja a lo largo del río: centrada en (n, v), largo lv (a lo largo), ancho ln (hacia el agua) */
function cajaRio(K, n, v, lv, ln, y0, y1, color, o = O(0.003)) {
  const m = K.malla(K.caja(r2(lv), r2(y1 - y0), r2(ln)), color, o); const [x, z] = xz(n, v); m.position.set(x, (y0 + y1) / 2, z); m.rotation.y = PI / 4; return m;
}
/* la niebla baja del invierno: manchas planas que se arrastran con el agua */
const texNiebla = () => textura('va-niebla', 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,0.95)'); r.addColorStop(0.55, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });

/* ---------- EL SENA: el río de la esquina del frente con sus muros, el muelle bajo con su rampa, la orilla de enfrente; la
   cinta del telón con su dársena, la isla de la Cité y su puente; la niebla del invierno ---------- */
export function rio(K, vivos = []) {
  const g = new THREE.Group(), anim = [];
  // el agua
  /* la cinta del telón va más alta que el río del frente (licencia: si no, desde la cámara solo se verían sus muros) */
  for (const a of [aguaPoli(K, ZONAS.rio, ZONAS.flujo), aguaPoli(K, [[D0, CINTA.z0], [E1, CINTA.z0], [E1, CINTA.z1], [D0, CINTA.z1]], [-1, 0], 0.03, CINTA.nivel),
    aguaPoli(K, [[DARSENA.x0, D0], [DARSENA.x1, D0], [DARSENA.x1, CINTA.z0 + 0.01], [DARSENA.x0, CINTA.z0 + 0.01]], [-1, 0], 0.02, CINTA.nivel)]) { g.add(a); anim.push(a); }
  // los muros del río: el de acá por tramos (el muelle alto con pretil, el puente, la rampa, el muelle bajo, el muelle alto) y el de enfrente
  const H = [1, 1], F = [-1, -1], seg = (aa, va, vb, hacia, op) => { const p = xz(aa / S2, va), q = xz(aa / S2, vb); g.add(muroSeg(K, p, q, hacia, op)); };
  const vN = (E1 - (AN - E1)) / S2, vF = (E1 - (AF - E1)) / S2;
  seg(AN, -vN, -VP, H, { pretil: true }); seg(AN, -VP, VP, H, { pretil: false }); seg(AN, VP, V1, H, { pretil: false });
  seg(AN, V1, V2, H, { pretil: false, alto: MUELLE_Y }); seg(AN, V2, vN, H, { pretil: true });
  seg(AF, -vF, -VP, F, { pretil: true }); seg(AF, -VP, VP, F, { pretil: false }); seg(AF, VP, vF, F, { pretil: true });
  // EL MUELLE BAJO: la rampa y la plataforma de piedra, un solo cuerpo (perfil en v-y, extruido hacia el agua)
  const sh = new THREE.Shape(); [[V0 - 0.4, 0], [V0, 0], [V1, MUELLE_Y], [V2, MUELLE_Y], [V2, FONDO], [V0 - 0.4, FONDO]].forEach(([v, y], i) => i ? sh.lineTo(v, y) : sh.moveTo(v, y));
  const ge = propia(new THREE.ExtrudeGeometry(sh, { depth: N_W - N_I, bevelEnabled: false }));
  const c = 1 / S2; ge.applyMatrix4(new THREE.Matrix4().set(c, 0, c, N_I * c, 0, 1, 0, 0, -c, 0, c, N_I * c, 0, 0, 0, 1));
  ge.computeVertexNormals(); g.add(K.malla(ge, '#d8ceb6', O(0.003)));
  // las juntas de las losas del muelle y los bolardos de amarre
  for (let v = V1 + 0.3; v < V2 - 0.1; v += 0.42) g.add(cajaRio(K, (N_I + N_W) / 2, v, 0.012, N_W - N_I - 0.1, MUELLE_Y, MUELLE_Y + 0.003, '#c3b89c', { sinTinta: true, sombra: false }));
  for (const v of [V1 + 0.35, (V1 + V2) / 2, V2 - 0.35]) { const [x, z] = xz(N_W - 0.24, v); pon(g, K.malla(K.cilindro(0.04, 0.05, 0.1, 8), EX.fundicionD, O(0.0015)), x, MUELLE_Y + 0.05, z); }
  // el muro de contención entre la explanada y el muelle bajo, con su pretil, y el remate de arriba del río
  const LV = V2 - V0;
  g.add(cajaRio(K, N_I - 0.15, (V0 + V2) / 2, LV, 0.34, -0.3, 0.0, EX.calizaD));
  g.add(cajaRio(K, N_I - 0.07, (V0 + V2) / 2 + 0.03, LV + 0.06, 0.11, 0.0, 0.3, EX.caliza));
  g.add(cajaRio(K, N_I - 0.07, (V0 + V2) / 2 + 0.03, LV + 0.1, 0.16, 0.3, 0.335, EX.calizaL, O(0.002)));
  const nE = (N_I + N_W) / 2;
  g.add(cajaRio(K, nE, V2 + 0.15, 0.36, N_W - N_I + 0.05, -0.3, 0.0, EX.calizaD));
  g.add(cajaRio(K, nE - 0.06, V2 + 0.04, 0.11, N_W - N_I - 0.1, 0.0, 0.3, EX.caliza));
  g.add(cajaRio(K, nE - 0.06, V2 + 0.04, 0.16, N_W - N_I - 0.06, 0.3, 0.335, EX.calizaL, O(0.002)));
  // LA CINTA DEL TELÓN: los muros de la orilla izquierda (con el paso del puente de la Cité), de la derecha y de la dársena
  const pc = PUENTE_CITE.x;
  // (los muros del lado de la cámara van sin pretil, para que el agua se vea)
  g.add(muroSeg(K, [D0, CINTA.z1], [E1, CINTA.z1], [0, -1], { pretil: false }));
  g.add(muroSeg(K, [D0, CINTA.z0], [DARSENA.x0, CINTA.z0], [0, 1], { pretil: true })); g.add(muroSeg(K, [DARSENA.x1, CINTA.z0], [E1, CINTA.z0], [0, 1], { pretil: true }));
  g.add(muroSeg(K, [DARSENA.x0, D0], [DARSENA.x0, CINTA.z0], [1, 0], { pretil: true })); g.add(muroSeg(K, [DARSENA.x1, D0], [DARSENA.x1, CINTA.z0], [-1, 0], { pretil: false }));
  // la isla de la Cité: el cuerpo de caliza hasta el fondo, el césped encima y la punta con su sauce (el square du Vert-Galant)
  const si = new THREE.Shape(); ISLA.forEach(([x, z], i) => i ? si.lineTo(x, -z) : si.moveTo(x, -z)); si.closePath();
  const gi = propia(new THREE.ExtrudeGeometry(si, { depth: 0.02 - FONDO, bevelEnabled: false })); gi.rotateX(-PI / 2); gi.translate(0, FONDO, 0); gi.computeVertexNormals();
  g.add(K.malla(gi, EX.calizaD, O(0.003)));
  const ti = propia(new THREE.ShapeGeometry(si)); ti.rotateX(-PI / 2); const tm = K.malla(ti, '#a6c98a', { sinTinta: true, sombra: false }); tm.position.y = 0.024; g.add(tm);
  // el puente de la Cité (un puente de piedra de dos arcos, al modo del Pont Neuf), de la orilla izquierda a la punta de la isla
  const lp = PUENTE_CITE.z1 - PUENTE_CITE.z0, zc = (PUENTE_CITE.z0 + PUENTE_CITE.z1) / 2;
  pon(g, K.malla(K.caja(0.34, 0.07, r2(lp)), matCaliza(K, 0.34, lp), O(0.002)), pc, 0.045, zc);
  [-1, 1].forEach(s => pon(g, K.malla(K.caja(0.035, 0.09, r2(lp)), EX.caliza, O(0.0015)), pc + s * 0.155, 0.125, zc));
  [0.5, 1.0].forEach(z => { pon(g, K.malla(K.caja(0.34, 0.86, 0.12), EX.calizaD, O(0.002)), pc, FONDO + 0.43, z); pon(g, K.malla(K.cilindro(0.08, 0.08, 0.12, 8), EX.caliza, O(0.0015)), pc, 0.03, z - 0.0).scale.set(1, 1, 0.6); });
  // LA NIEBLA BAJA DEL INVIERNO (sobre el río y sobre la cinta)
  const mn = new THREE.MeshBasicMaterial({ map: texNiebla(), transparent: true, opacity: 0, depthWrite: false, color: '#f4f6f8' });
  const nieblas = [], gp = propia(new THREE.PlaneGeometry(1, 1)); gp.rotateX(-PI / 2);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(gp, mn); m.scale.set(2.4 + h3(i, 1) * 0.8, 1, 1.6); m.rotation.y = PI / 4; m.userData = { vivo: true, rio: true, sx: m.scale.x, v: -4.4 + i * 1.75, y: NIVEL + 0.2 + h3(i, 2) * 0.18, f: h3(i, 3) * 6 }; m.renderOrder = 3; nieblas.push(m); g.add(m); }
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(gp, mn); m.scale.set(2.6 + h3(i, 4) * 0.8, 1, 1.5); m.userData = { vivo: true, rio: false, sx: m.scale.x, x: D0 + i * 3.4, y: CINTA.nivel + 0.08 + h3(i, 5) * 0.12, f: h3(i, 6) * 6 }; m.renderOrder = 3; nieblas.push(m); g.add(m); }
  const animNiebla = t => {
    if (mn.opacity <= 0.001) return;
    for (const m of nieblas) {
      const u = m.userData, w = 0.5 + 0.5 * Math.sin(t * 0.13 + u.f);
      // cada mancha corre con el agua y se achica al llegar al borde del tablero (no se sale de la losa)
      if (u.rio) { const a = vN - 0.9, L = 2 * a, v = ((u.v + t * 0.05 + a) % L + L) % L - a, [x, z] = xz(31 / S2, v); m.position.set(x, u.y + w * 0.04, z); m.scale.x = u.sx * Math.max(0.05, Math.min(1, (a - Math.abs(v)) / 1.4)); }
      else { const a0 = D0 + 1.2, L = E1 - 1.2 - a0, x = (((u.x - t * 0.05) - a0) % L + L) % L + a0; m.position.set(x, u.y + w * 0.04, (CINTA.z0 + CINTA.z1) / 2); m.scale.x = u.sx * Math.max(0.05, Math.min(1, (x - a0) / 1.5, (a0 + L - x) / 1.5)); }
    }
  };
  vivos.push((t, dt) => { anim.forEach(o => o.userData.animar(t, dt)); animNiebla(t); });
  g.userData.vestir = (i, k = 0, j = i) => { const w = (i === 3 ? 1 - k : 0) + (j === 3 && j !== i ? k : 0); mn.opacity = 0.75 * w; mn.visible = w > 0.01; };
  g.userData.vestir(0);
  return g;
}

/* ---------- EL TELÓN: los inmuebles de caliza con techos de zinc (la orilla derecha de la cinta y el borde izquierdo) y Notre-Dame
   chica en la isla, lejos de la línea de la torre ---------- */
export function telon(K) {
  const g = new THREE.Group(), inm = [];
  let x = D0 + 0.05, s = 2;
  for (const w of [1.1, 0.9, 1.2, 1.0, 1.1, 0.95]) { if (x + w > DARSENA.x0 - 0.1) break; inm.push([x + w / 2, -0.88, w, 0.95 + h3(s, 1) * 0.2, 0, s++]); x += w + 0.08; }
  x = DARSENA.x1 + 0.12;
  for (const w of [1.0, 1.2, 0.9, 1.1, 1.0, 0.8]) { if (x + w > E1 + 0.05) break; inm.push([x + w / 2, -0.88, w, 0.95 + h3(s, 1) * 0.2, 0, s++]); x += w + 0.08; }
  for (const [z, w] of [[3.6, 1.0], [6.9, 1.1], [10.2, 1.0], [13.3, 1.15], [16.4, 1.0]]) inm.push([-0.55, z, w, 0.95 + h3(s, 1) * 0.15, PI / 2, s++]);
  for (const [px, pz, w, h, ry, sem] of inm) { const o = inmueble(K, { w, d: 0.7, h, semilla: sem }); o.position.set(px, 0, pz); o.rotation.y = ry; g.add(o); }
  const nd = notreDame(K, 3); nd.scale.setScalar(ND.esc); nd.position.set(ND.x, 0.02, ND.z); g.add(nd);
  // una casita del Hôtel-Dieu en la punta de arriba de la isla
  const hd = inmueble(K, { w: 0.62, d: 0.5, h: 0.62, semilla: 21 }); hd.position.set(11.72, 0.02, -0.72); g.add(hd);
  return g;
}

/* ---------- LA VEGETACIÓN: los castaños instanciados (copas, flores de primavera, ramas del invierno), la hierba del césped, los
   parterres con sus flores de cada estación y las hojas del otoño en la grava ---------- */
const COPA = [[0, 1.0, 0, 0.5, 0.85], [0.26, 0.92, 0.14, 0.34, 0.85], [-0.25, 0.9, -0.1, 0.34, 0.85], [0.05, 1.24, 0.04, 0.29, 0.8]];
const TONOS_COPA = [EX.castano, EX.castanoL, EX.castanoD, '#7aa75b'];
const TINTE_COPA = [['#b6da86', 0.3], null, ['#d9a03a', 0.62], ['#9a8f7e', 0.7]];
const FLORES = [
  { e: 0, colores: ['#d9473c', '#f0d25c', '#e88aa8', '#f4efe2'], esc: [0.034, 0.075, 0.034], dens: 9 },     // tulipanes
  { e: 1, colores: ['#d0372d', '#f4efe2', '#c06aa8'], esc: [0.05, 0.035, 0.05], dens: 11 },               // geranios y begonias
  { e: 2, colores: ['#c8742e', '#a8402e', '#e0b040'], esc: [0.046, 0.04, 0.046], dens: 6 },               // crisantemos
];
export function vegetacion(K, libreEpoca = () => true) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  for (let i = ARBOLES.length - 1; i >= 0; i--) { const t = ARBOLES[i]; if (reservado(t.x, t.z, 0.2) || !libreEpoca(t.x, t.z, 0.22)) ARBOLES.splice(i, 1); }
  const N = ARBOLES.length;
  // los troncos y las ramas (las ramas están siempre: en el invierno, sin copa, son lo que se ve)
  const tr = K.instancias(K.cilindro(0.045, 0.07, 0.62, 7), EX.tronco, N, { grosor: 0.004 });
  const ra = K.instancias(K.cilindro(0.012, 0.026, 0.5, 5), '#7a6e62', N * 5, { grosor: 0.003 });
  // las copas, en cuatro tonos, con su material propio (el año las tiñe)
  const copas = TONOS_COPA.map(c => { const m = K.instancias(K.esfera(1, 0.5), c, N, { grosor: 0.005 }); m.material = m.material.clone(); m.userData.base = new THREE.Color(c); return m; });
  // las flores del castaño (las velas blancas y rosadas de la primavera)
  const fl = [K.instancias(K.cono(0.04, 0.12, 5), '#f6f0e4', N * 7, { sinTinta: true }), K.instancias(K.cono(0.04, 0.12, 5), '#f2c9cf', N * 4, { sinTinta: true })];
  const yDe = (x, z) => alturaDe(x, z) > -0.3 ? Math.max(0, alturaDe(x, z)) : 0;
  ARBOLES.forEach((t, i) => {
    const s = t.s, rot = h3(t.sem, 9) * 6.28, cs = Math.cos(rot), sn = Math.sin(rot), y0 = yDe(t.x, t.z) - 0.02, en = (lx, ly, lz) => [t.x + (lx * cs + lz * sn) * s, y0 + ly * s, t.z + (-lx * sn + lz * cs) * s];
    o.position.set(t.x, y0 + 0.31 * s, t.z); o.rotation.set(0, rot, 0); o.scale.setScalar(s); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
    for (let b = 0; b < 5; b++) { const a = rot + b * 1.257, inc = 0.65 + h3(t.sem, b, 2) * 0.35; o.position.set(t.x + Math.cos(a) * 0.12 * s, y0 + (0.78 + h3(t.sem, b) * 0.2) * s, t.z + Math.sin(a) * 0.12 * s); o.rotation.set(0, 0, 0); o.rotateOnAxis(new THREE.Vector3(Math.sin(a), 0, -Math.cos(a)), inc); o.scale.setScalar(s); o.updateMatrix(); ra.setMatrixAt(i * 5 + b, o.matrix); }
    COPA.forEach(([lx, ly, lz, rr, sy], k) => { const q = rr * s * (0.9 + h3(t.sem, k, 11) * 0.2); o.position.set(...en(lx, ly, lz)); o.rotation.set(0, 0, 0); o.scale.set(q, q * sy, q); o.updateMatrix(); copas[k].setMatrixAt(i, o.matrix); });
    let kf = [0, 0];
    for (let f = 0; f < 11; f++) { const a = f * 2.4 + rot, e = 0.25 + h3(t.sem, f, 20) * 1.1, r = 0.42 + h3(t.sem, f, 21) * 0.08, w = f % 3 === 2 ? 1 : 0; if (kf[w] >= (w ? 4 : 7)) continue; o.position.set(t.x + Math.cos(a) * Math.cos(e) * r * s, y0 + (1.0 + Math.sin(e) * 0.32) * s, t.z + Math.sin(a) * Math.cos(e) * r * s); o.rotation.set(0, 0, 0); o.scale.setScalar(s); o.updateMatrix(); fl[w].setMatrixAt(i * (w ? 4 : 7) + kf[w]++, o.matrix); }
  });
  for (const m of [tr, ra, ...copas, ...fl]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  // las hojas del otoño en la grava (debajo de cada castaño y un poco más allá)
  const HO = ['#d9a03a', '#c0702e', '#9a5a2e'], hojas = HO.map(c => K.instancias(K.caja(1, 1, 1), c, N * 6, { sinTinta: true, sombra: false }));
  const kh = [0, 0, 0];
  ARBOLES.forEach((t, i) => { for (let f = 0; f < 18; f++) { const a = h3(t.sem, f, 30) * 6.28, r = 0.15 + h3(t.sem, f, 31) * 0.85, x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r, w = f % 3; if (kh[w] >= N * 6 || alturaDe(x, z) !== 0 || enParterre(x, z) || x > E1 || z > E1) continue; o.position.set(x, 0.004, z); o.rotation.set(0, a * 3, 0); o.scale.set(0.06, 0.006, 0.04); o.updateMatrix(); hojas[w].setMatrixAt(kh[w]++, o.matrix); } });
  hojas.forEach((m, w) => { m.count = kh[w]; m.instanceMatrix.needsUpdate = true; g.add(m); });
  // la hierba del césped (matas instanciadas en las celdas de césped)
  const pts = [];
  for (let i = 0; i < 2600 && pts.length < 1100; i++) { const x = D0 + h3(i, 1, 7) * (E1 - D0), z = D0 + h3(i, 2, 7) * (E1 - D0); if (zona(x, z) !== K_CESPED || alturaDe(x, z) !== 0 || enParterre(x, z, 0.05) || enIsla(x, z)) continue; pts.push([x, z, i]); }
  const hi = K.instancias(K.cono(0.03, 0.085, 4), '#86b358', pts.length, { sinTinta: true, sombra: false }); hi.material = hi.material.clone(); hi.userData.base = new THREE.Color('#86b358');
  pts.forEach(([x, z, i], k) => { o.position.set(x, 0.03, z); o.rotation.set(0, h3(i, 3) * 6, 0); o.scale.setScalar(0.7 + h3(i, 4) * 0.6); o.updateMatrix(); hi.setMatrixAt(k, o.matrix); });
  hi.instanceMatrix.needsUpdate = true; g.add(hi);
  // LOS PARTERRES: el césped alzado con su material propio, el bordillo de hierro y las flores de cada estación
  const mp = K.mat(EX.cesped).clone(), mpL = K.mat(EX.cespedL).clone(), baseP = [new THREE.Color(EX.cesped), new THREE.Color(EX.cespedL)];
  const sets = FLORES.map(F => ({ F, ms: F.colores.map(c => K.instancias(K.caja(1, 1, 1), c, 400, { sinTinta: true })), k: F.colores.map(() => 0) }));
  for (const p of PARTERRES) {
    const pg = new THREE.Group(); pg.position.set(p.x, 0, p.z); pg.rotation.y = p.ry; g.add(pg);
    pon(pg, K.malla(K.caja(r2(p.L), 0.03, r2(p.W)), mp, { grosor: 0.004 }), 0, 0.015, 0);
    pon(pg, K.malla(K.caja(r2(p.L - 0.16), 0.034, r2(p.W - 0.16)), mpL, { sinTinta: true }), 0, 0.018, 0);
    [[p.L, 0.015, 0, p.W / 2], [p.L, 0.015, 0, -p.W / 2], [0.015, p.W, p.L / 2, 0], [0.015, p.W, -p.L / 2, 0]].forEach(([w, d, x, z]) => pon(pg, K.malla(K.caja(r2(w), 0.05, r2(d)), EX.fundicionD, { sinTinta: true }), x, 0.025, z));
    const c = Math.cos(p.ry), s = Math.sin(p.ry), aMundo = (lx, lz) => [p.x + lx * c + lz * s, p.z - lx * s + lz * c];
    for (const S of sets) {
      const { F } = S, per = 2 * (p.L + p.W) - 0.32, n = Math.round(per * F.dens), ww = p.L - 0.16, dd = p.W - 0.16;
      for (let i = 0; i < n + 10; i++) {
        let lx, lz;
        if (i < n) { const u = i / n * (2 * (ww + dd)); if (u < ww) { lx = -ww / 2 + u; lz = -dd / 2; } else if (u < ww + dd) { lx = ww / 2; lz = -dd / 2 + (u - ww); } else if (u < 2 * ww + dd) { lx = ww / 2 - (u - ww - dd); lz = dd / 2; } else { lx = -ww / 2; lz = dd / 2 - (u - 2 * ww - dd); } lx *= 0.94; lz *= 0.9; }
        else { const a = (i - n) / 10 * 6.283; lx = Math.cos(a) * Math.min(p.L, p.W) * 0.18; lz = Math.sin(a) * Math.min(p.L, p.W) * 0.18; }
        const w = (i + (i >= n ? 1 : 0)) % F.colores.length; if (S.k[w] >= 400) continue;
        const [x, z] = aMundo(lx, lz), q = 0.85 + h3(i, F.e, 5) * 0.35;
        o.position.set(x, 0.035 + F.esc[1] * q / 2, z); o.rotation.set(0, h3(i, 6) * 3, 0); o.scale.set(F.esc[0] * q, F.esc[1] * q, F.esc[2] * q); o.updateMatrix(); S.ms[w].setMatrixAt(S.k[w]++, o.matrix);
      }
    }
  }
  for (const S of sets) S.ms.forEach((m, w) => { m.count = S.k[w]; m.instanceMatrix.needsUpdate = true; g.add(m); });
  const puestos = ARBOLES.map(t => ({ x: t.x, z: t.z, r: 0.17 }));
  const cc = new THREE.Color(), c2 = new THREE.Color();
  const tinte = (base, e, out) => { out.copy(base); if (TINTE_COPA[e]) out.lerp(c2.set(TINTE_COPA[e][0]), TINTE_COPA[e][1]); return out; };
  const VIRA_H = [['#a9d06e', 0.3], null, ['#c2a65a', 0.5], ['#dfe6df', 0.6]];
  const tinteH = (base, e, out) => { out.copy(base); if (VIRA_H[e]) out.lerp(c2.set(VIRA_H[e][0]), VIRA_H[e][1]); return out; };
  function vestir(i, k = 0, j = i) {
    const w = e => (i === e ? 1 - k : 0) + (j === e && j !== i ? k : 0), dom = k < 0.5 ? i : j;
    const a = new THREE.Color();
    for (const m of copas) { tinte(m.userData.base, i, a); if (k > 0 && j !== i) a.lerp(tinte(m.userData.base, j, cc), k); m.material.color.copy(a); m.visible = w(3) < 0.5; }
    fl.forEach(m => m.visible = w(0) >= 0.4);
    hojas.forEach(m => m.visible = w(2) >= 0.35);
    tinteH(hi.userData.base, i, a); if (k > 0 && j !== i) a.lerp(tinteH(hi.userData.base, j, cc), k); hi.material.color.copy(a);
    [mp, mpL].forEach((m, q) => { tinteH(baseP[q], i, a); if (k > 0 && j !== i) a.lerp(tinteH(baseP[q], j, cc), k); m.color.copy(a); });
    for (const S of sets) S.ms.forEach(m => m.visible = S.F.e === dom);
  }
  vestir(0);
  return { g, puestos, vestir };
}

/* ---------- EL MOBILIARIO: las farolas de gas (los faroles se encienden de noche), los bancos, el quiosco de la orilla de enfrente y
   los banderines del 14 de julio del verano ---------- */
const texBrillo = () => textura('va-brillo', 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,214,140,1)'); r.addColorStop(0.35, 'rgba(255,190,110,0.45)'); r.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
export function mobiliario(K) {
  const g = new THREE.Group(), o = new THREE.Object3D(), N = FAROLAS.length, HF = 1.25, YF = HF * 0.84 + 0.11;
  for (const f of FAROLAS) { const fa = farola(K, { h: HF }); fa.remove(fa.userData.farol); delete fa.userData.farol; fa.position.set(f.x, f.y, f.z); g.add(fa); }
  for (const [x, z, ry] of BANCOS) { const b = banco(K); b.position.set(x, 0, z); b.rotation.y = ry; g.add(b); }
  const q = quiosco(K); q.position.set(QUIOSCO[0], 0, QUIOSCO[1]); g.add(q);
  // los faroles: un vidrio instanciado con su material (el que se enciende)
  const vid = K.instancias(K.cilindro(0.075, 0.05, 0.17, 6), EX.luz, N, { grosor: 0.002 }); vid.material = vid.material.clone(); vid.material.emissive = new THREE.Color('#000000');
  FAROLAS.forEach((f, i) => { o.position.set(f.x, f.y + YF, f.z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); vid.setMatrixAt(i, o.matrix); });
  vid.instanceMatrix.needsUpdate = true; g.add(vid);
  // el brillo de noche: el charco de luz en el suelo y el halo del farol (planos aditivos, sin escribir profundidad)
  const mb = new THREE.MeshBasicMaterial({ map: texBrillo(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const gs = propia(new THREE.PlaneGeometry(1.5, 1.5)); gs.rotateX(-PI / 2);
  const gh = propia(new THREE.PlaneGeometry(0.55, 0.55));
  const suelos = new THREE.InstancedMesh(gs, mb, N), halos = new THREE.InstancedMesh(gh, mb, N);
  const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2).normalize(), qh = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), DIR);
  FAROLAS.forEach((f, i) => { o.position.set(f.x, f.y + 0.012, f.z); o.quaternion.identity(); o.updateMatrix(); suelos.setMatrixAt(i, o.matrix); o.position.set(f.x, f.y + YF, f.z); o.quaternion.copy(qh); o.updateMatrix(); halos.setMatrixAt(i, o.matrix); });
  for (const m of [suelos, halos]) { m.instanceMatrix.needsUpdate = true; m.renderOrder = 4; m.frustumCulled = false; m.visible = false; m.userData.vivo = true; g.add(m); }
  // los banderines del 14 de julio: una banderita tricolor en un brazo de cada farola, de cara a la cámara
  const az = K.instancias(K.caja(0.07, 0.11, 0.008), EX.azul, N, { sinTinta: true }), bl = K.instancias(K.caja(0.07, 0.11, 0.008), EX.blanco, N, { sinTinta: true }), ro = K.instancias(K.caja(0.07, 0.11, 0.008), EX.rojo, N, { sinTinta: true });
  const br = K.instancias(K.caja(0.24, 0.012, 0.012), EX.fundicionD, N, { sinTinta: true });
  const ux = Math.SQRT1_2, uz = -Math.SQRT1_2;   // a lo largo, de cara a la cámara (+x +z)
  FAROLAS.forEach((f, i) => {
    const y = f.y + HF * 0.7; o.quaternion.identity(); o.rotation.set(0, PI / 4, 0);
    o.position.set(f.x + ux * 0.12, y + 0.06, f.z + uz * 0.12); o.updateMatrix(); br.setMatrixAt(i, o.matrix);
    [az, bl, ro].forEach((m, k) => { const d = 0.05 + k * 0.07; o.position.set(f.x + ux * d, y, f.z + uz * d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
  });
  const flags = [az, bl, ro, br]; flags.forEach(m => { m.instanceMatrix.needsUpdate = true; m.visible = false; g.add(m); });
  const encendido = new THREE.Color('#ffc86a');
  return {
    g, farolas: FAROLAS.map(f => ({ x: f.x, z: f.z, y: f.y + YF })),
    noche(v) { v = Math.max(0, Math.min(1, v)); vid.material.emissive.copy(encendido).multiplyScalar(v * 0.95); mb.opacity = v * 0.55; suelos.visible = halos.visible = v > 0.02; },
    vestir(i, k = 0, j = i) { const w = (i === 1 ? 1 - k : 0) + (j === 1 && j !== i ? k : 0); flags.forEach(m => m.visible = w >= 0.4); },
  };
}

/* ---------- TODO EL VALLE de una vez: lo quieto (que la época funde: lo vivo, lo instanciado y lo transparente se salta solo), el
   año y la noche ---------- */
export function crearValle(K, vivos = [], { libre: libreEpoca } = {}) {
  const quieto = new THREE.Group();
  const s = suelo(K), r = rio(K, vivos), veg = vegetacion(K, libreEpoca), mob = mobiliario(K);
  quieto.add(s, losa(K), r, telon(K), veg.g, mob.g);
  let paso = -1;
  /* el año: acepta la estación del motor ({ i, k, sig }) o { i, j, k } */
  const año = e => {
    const i = e.i, k = e.k || 0, j = e.j ?? (e.sig && e.sig.i !== undefined ? e.sig.i : (i + 1) % 4), p = i + Math.round(k * 40) / 40 + j * 10;
    if (p === paso) return; paso = p;
    s.userData.pintar({ i, j, k }); veg.vestir(i, k, j); mob.vestir(i, k, j); r.userData.vestir(i, k, j);
  };
  año({ i: 0, k: 0 });
  return { quieto, suelo: s, rio: r, veg, mob, año, noche: v => mob.noche(v), farolas: mob.farolas, puestos: veg.puestos };
}
