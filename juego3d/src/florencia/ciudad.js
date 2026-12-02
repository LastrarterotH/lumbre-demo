/* ============================================================
   florencia/ciudad
   La hoja juego3d/bocetos/florencia-ciudad.html: cómo hacer más densa la Florencia de la Época 16 sin mover nada de lo
   que el juego toca. Arma el tablero de HOY (el de valle.js y epoca16.js, sin el motor) y tres opciones que le SUMAN:
   A · la ciudad apretada: hileras de casas de tres y cuatro pisos, casas-torre y la losa reducida a la plaza del Duomo;
   B · la ciudad que trabaja: el Mercato Vecchio con su columna, el tiratoio del Arte della Lana en la orilla del Oltrarno,
       los bastidores de los paños, los tintoreros y los huertos;
   C · la ciudad amurallada: la muralla de Arnolfo con su puerta del norte, sus torres y la Torre della Zecca; en el
       Oltrarno, la Porta San Niccolò, y los olivares y cipreses que entran al tablero.
   En las tres, un suelo menos uniforme: la losa de pietra forte con juntas y tonos (más cálida y oscura: al mediodía la
   luz del juego satura lo claro a blanco), la tierra batida donde no hay losa y los prados más verdes.
   Más las variantes de Orsanmichele (más bajo, corrido hacia el puente, girado con el nicho de frente).
   Nada de esto entra al juego hasta que Luis elija: valle.js, piezas.js, comun.js y lugares.js no se tocan. Lo nuevo
   entra en V.RESERVAS (así la vegetación del valle no lo pisa) y `revisar()` mide lo que el juego necesita libre: las
   anclas y los puestos, los talleres posibles, los asientos, por dónde se camina y qué queda tapado desde la cámara.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import { crearPersona } from '../actores.js';
import { huellasDe } from '../caminos.js';
import * as L from './lugares.js';
import * as V from './valle.js';
import * as PZ from './piezas.js';
import { FL, casa, techo, arco, pon, caja, propia, textura, cipres, olivo, pino, h3, r2, O, matForte, matMundo } from './comun.js';
import { duomo, campanile, battistero, colonnaZanobi } from './cupula.js';
import { ponteVecchio } from './rio.js';
import { orsanmichele, ballatoio } from './plaza.js';
import { alamo } from '../santiago/monumentos.js';

/* ---------- lo de epoca16.js que el tablero necesita libre (allá no se exporta: si cambia allá, cambia aquí) ---------- */
export const EP = {
  plautilla: { x: 14.95, y: 17.25 }, entraVit: { x: 11.2, y: 2.3 }, llega: { x: 16.3, y: 10.4 }, sale: { x: 11.7, y: 5.6 }, plazaDuomo: { x: 7.6, y: 8.6 },
};
export const TALLERES_CAND = [[13.3, 5.3], [2.95, 13.95], [3.85, 15.95], [8.0, 16.75], [14.0, 3.55], [9.4, 12.6], [16.6, 9.3], [5.2, 13.6], [11.2, 3.0], [6.6, 16.6], [16.8, 15.0], [4.4, 17.2]];
const SI = PZ.SITIOS;
const Q4 = Math.PI / 4, Q2 = Math.PI / 2;

/* ---------- los revoques de 1470, un punto más oscuros y cálidos que los de comun.js (al sol del mediodía, el
   crema de comun.js sale casi blanco) ---------- */
export const REVOQUE = { ocre: '#d6a466', siena: '#c98c5e', rosa: '#d6a28c', giallo: '#dbb56e', crema: '#e2cfa4', grigio: '#c2b59a', salvia: '#c8c49c' };
const rev = c => REVOQUE[c] || c;

/* ======================================================================
   1 · LAS PIEZAS DE HOY (las de epoca16.js): se arman una vez por kit y cada tablero lleva su copia
   ====================================================================== */
const Mt = m => m / 25;
function sinGentecita(obj) { const fuera = []; obj.traverse(o => { if (o.userData.gente) fuera.push(o); }); fuera.forEach(o => o.parent && o.parent.remove(o)); return obj; }
function heroeFl(K) {
  const g = new THREE.Group(), inn = new THREE.Group(); inn.position.z = Mt(44.35); g.add(inn);
  const at = (o, x, y, z, ry = 0) => { o.position.set(Mt(x), Mt(y), Mt(z)); o.rotation.y = ry; inn.add(o); return o; };
  at(duomo(K, { grua: true }), 0, 0, -76.5);
  at(campanile(K), 29.2, 0, -7.6); at(battistero(K), 0, 0, 45, Math.PI); at(colonnaZanobi(K), -18, 0, 41);
  return sinGentecita(g);
}
const BASE = new WeakMap();
function base(K) {
  if (BASE.has(K)) return BASE.get(K);
  const b = {};
  const heroe = heroeFl(K); heroe.position.set(L.HEROE.x, 0, L.HEROE.y);
  b.huHeroe = huellasDe(heroe, 0.06); fundir(K, heroe, 0.01); b.heroe = heroe;
  const puente = sinGentecita(ponteVecchio(K)); puente.position.set(L.PUENTE.x, 0, L.PUENTE.y); puente.rotation.y = Math.atan2(L.PUENTE.nx, L.PUENTE.ny);
  fundir(K, puente, 0.01); b.puente = puente;
  /* los seis saberes en su última etapa: lo que el valle les guarda (las huellas «futuro» de epoca16) */
  b.futuro = [];
  for (const d of PZ.PIEZAS) { const P = d.crear(K, 3); P.obj.position.set(P.ancla.x, 0, P.ancla.y); for (const h of huellasDe(P.obj, 0.05)) b.futuro.push({ ...h, futuro: true }); }
  b.piezas = {};   // n → { g (fundido), huellas }
  b.orsan = {};
  BASE.set(K, b); return b;
}
/* los seis saberes en la etapa n, fundidos (para la hoja: se copian a cada tablero) */
export function piezasEn(K, n) {
  const b = base(K);
  if (!b.piezas[n]) {
    const g = new THREE.Group(), hu = [];
    for (const d of PZ.PIEZAS) { const P = d.crear(K, n); P.obj.position.set(P.ancla.x, 0, P.ancla.y); P.anim(1.3, 0.016); hu.push(...huellasDe(P.obj, 0.05)); fundir(K, P.obj, 0.01); g.add(P.obj); }
    b.piezas[n] = { g, huellas: hu };
  }
  return b.piezas[n];
}

/* ======================================================================
   2 · ORSANMICHELE: hoy y sus variantes (sobre la opción B de plaza.js, sin tocarla)
   ====================================================================== */
export const ORSAN = {
  hoy: { nombre: 'Hoy', dx: 0, dz: 0, ry: 0, bajo: false, andamio: 'delante',
    texto: 'El bloque de la loggia del grano con sus dos pisos de granero, en medio de la plaza: tapa la tribuna derecha de la cúpula, y el andamio de la bottega cubre el nicho vacío.' },
  bajo: { nombre: 'Más bajo', dx: 0, dz: 0, ry: 0, bajo: true, andamio: 'lado',
    texto: 'Un piso de granero menos y el andamio corrido al costado: el nicho de la Mercanzia queda a la vista, vacío, esperando el Santo Tomás.',
    nota: 'Lo histórico: el de verdad tiene los dos pisos del granero (1380-1404); bajarlo es una licencia de escala, como las casas.' },
  corrido: { nombre: 'Corrido hacia el puente', dx: 0.78, dz: -0.3, ry: 0, bajo: false, andamio: 'lado',
    texto: 'Entero, tres cuartos de baldosa más cerca del puente y dentro de la misma plaza: ya no se cruza con la cúpula. El andamio va al costado y el nicho vacío se ve.',
    nota: 'Lo histórico: queda más cerca de su lugar real, sobre via de\' Calzaiuoli, entre el Duomo y el Ponte Vecchio.' },
  girado: { nombre: 'Girado, el nicho de frente', dx: 0.35, dz: -0.15, ry: Q4, bajo: true, andamio: 'lado', sinLamberti: true,
    texto: 'Más bajo y girado 45°: la fachada de via de\' Calzaiuoli, con el nicho vacío al centro, mira de frente a la cámara y el bloque se ve más angosto. Sin las casas de via dei Lamberti.',
    nota: 'Lo histórico: una licencia, como el Ponte Vecchio en diagonal. De frente recibe menos sol que hoy.' },
};
/* el edificio en su variante: más bajo (sin el segundo piso del granero) y con el andamio corrido al costado del nicho */
function orsanVariante(K, v) {
  const o = sinGentecita(orsanmichele(K)), ed = o.children[0], H0 = 1.3, H1 = 2.15, H2 = 3.0, W = 1.84, D = 2.7;
  ed.position.set(v.dx || 0, 0, v.dz || 0); ed.rotation.y = v.ry || 0;
  if (v.sinLamberti) o.children.slice(1, 3).forEach(c => o.remove(c));
  if (v.bajo) {
    const quitar = [];
    ed.children.forEach((c, i) => {
      if (i === 0) quitar.push(c);                                                     // el bloque entero de 3,0
      else if (c.position.y >= H2 - 0.01) c.position.y -= H2 - H1;                     // el remate y el techo bajan un piso
      else if (Math.abs(c.position.y - H1) < 0.01) quitar.push(c);                    // la cornisa del segundo piso
      else if (c.isGroup && c.position.y === 0) c.children.forEach(h => { if (h.position.y > H1 - 0.02) quitar.push(h); });   // las bíforas del segundo piso
    });
    quitar.forEach(c => c.parent.remove(c));
    pon(ed, caja(K, W, H1, D, matForte(K, W * 2.2, H1 * 2.2), O()), 0, H1 / 2, 0);
    ed.userData.alto = H1 + 0.33;
  }
  if (v.andamio === 'lado') {   // el andamio de la bottega, del nicho vacío al pilar de la derecha: el nicho se ve
    const frente = ed.children.find(c => c.isGroup && c.rotation.y === 0 && Math.abs(c.position.z - D / 2) < 0.01);
    const an = frente && frente.children.find(c => c.isGroup && Math.abs(c.position.x) < 0.01 && Math.abs(c.position.z - 0.06) < 0.001);
    if (an) { an.position.x = 0.5; an.position.z = 0.1; an.scale.set(0.75, 0.85, 0.85); }
  }
  return o;
}
export function orsanDe(K, clave) {
  const b = base(K), v = ORSAN[clave] || ORSAN.hoy;
  if (!b.orsan[clave]) {
    const o = orsanVariante(K, v); o.position.set(L.PLAZA.x, 0, L.PLAZA.y);
    const hu = huellasDe(o, 0.05); fundir(K, o, 0.01);
    b.orsan[clave] = { g: o, huellas: hu };
  }
  return b.orsan[clave];
}

/* ======================================================================
   3 · LO NUEVO: las casas, el mercado, el tiratoio, los bastidores, los huertos, la muralla
   Cada cosa lleva su huella como rectángulo orientado { x, z, w, d, ry, h } (h: su alto, para medir qué tapa).
   ====================================================================== */
const TELAS = ['#b2382a', '#2f4f8a', '#e6dcc2', '#c99a34', '#6a2a4a', '#4f6f3a', '#a8643a'];   // la grana, el guado, lo crudo, la gualda, el paonazzo, el verde, el leonado
const texToldo = (a, b) => textura(`fl-toldo-${a}-${b}`, 32, 32, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32 / 6, 0, 32 / 6 + 0.5, h); } g.fillStyle = 'rgba(60,30,10,.18)'; g.fillRect(0, h - 3, w, 3); }, { repetir: true });
const matToldo = (K, a, b) => matMundo(K, `fl-toldo-${a}-${b}`, texToldo(a, b));

/* el banco del mercado (a la medida de la gente, ×0,85): la mesa con su tabla de frente, las mercancías y el toldo de rayas */
function banco(K, sem = 1, { toldo = ['#b8402e', '#efe2c4'], que = 'verdura' } = {}) {
  const g = new THREE.Group(), s = 1.0, gr = O(0.0012);
  pon(g, caja(K, r2(0.5 * s), 0.03, r2(0.28 * s), FL.maderaL, gr), 0, 0.34 * s, 0);
  pon(g, caja(K, r2(0.5 * s), r2(0.3 * s), 0.02, FL.madera, gr), 0, 0.17 * s, r2(0.13 * s));
  [-1, 1].forEach(l => {
    pon(g, caja(K, 0.022, r2(0.34 * s), 0.022, FL.maderaD, gr), l * 0.22 * s, 0.17 * s, -0.12 * s);
    pon(g, caja(K, 0.018, r2(0.86 * s), 0.018, FL.maderaD, gr), l * 0.25 * s, 0.43 * s, -0.14 * s);
    pon(g, caja(K, 0.016, r2(0.72 * s), 0.016, FL.maderaD, gr), l * 0.25 * s, 0.36 * s, 0.22 * s);
  });
  const t = K.malla(K.caja(r2(0.6 * s), 0.012, r2(0.44 * s)), matToldo(K, toldo[0], toldo[1]), O(0.0015)); t.position.set(0, 0.8 * s, 0.04 * s); t.rotation.x = 0.3; g.add(t);
  const y = 0.355 * s;
  if (que === 'verdura') {
    const C = ['#6f9a42', '#86ad58', '#c96a2a', '#b8402e', '#d9b440', '#5f8a3a'];
    for (let i = 0; i < 3; i++) { const ce = K.malla(K.cilindro(0.055, 0.045, 0.05, 8), '#b8925a', O(0.0008)); ce.position.set((i - 1) * 0.14 * s, y + 0.025, 0); g.add(ce);
      for (let k = 0; k < 4; k++) pon(g, K.malla(K.esfera(r2(0.026 + h3(sem, i, k) * 0.012), 0.45), C[Math.floor(h3(sem, k, i) * C.length)], { sinTinta: true }), (i - 1) * 0.14 * s + (h3(i, k, 1) - 0.5) * 0.05, y + 0.06, (h3(k, i, 2) - 0.5) * 0.05); }
  } else if (que === 'pesce') {
    pon(g, caja(K, r2(0.44 * s), 0.02, r2(0.22 * s), '#8a6a46', O(0.0008)), 0, y + 0.01, 0);
    for (let k = 0; k < 7; k++) { const p = K.malla(K.esfera(0.03, 0.4), k % 2 ? '#aeb8bc' : '#c8cfd0', { sinTinta: true }); p.scale.set(2.2, 0.45, 0.8); p.position.set(-0.15 + k * 0.05, y + 0.03, (k % 2 - 0.5) * 0.06); p.rotation.y = 0.3; g.add(p); }
  } else if (que === 'pano') {
    for (let k = 0; k < 4; k++) pon(g, caja(K, r2(0.1), r2(0.035 + h3(sem, k) * 0.03), 0.14, TELAS[(k + sem) % TELAS.length], O(0.0008)), -0.15 + k * 0.1, y + 0.03, 0);
  } else {   // la loza de Montelupo: jarras y cuencos
    for (let k = 0; k < 5; k++) { const j = K.malla(K.cilindro(0.025, 0.035, r2(0.06 + h3(sem, k) * 0.05), 8), k % 2 ? '#e6dcc4' : '#c9683f', O(0.0008)); j.position.set(-0.16 + k * 0.08, y + 0.04, (k % 2 - 0.5) * 0.05); g.add(j); }
  }
  return g;
}
/* la columna de la Abundancia (1431): la columna de granito con la Dovizia de Donatello arriba (la canasta en la cabeza y
   la cornucopia), en el centro del Mercato Vecchio, el viejo foro romano */
function colonna(K) {
  const g = new THREE.Group(), gr = O(0.0015);
  pon(g, caja(K, 0.36, 0.06, 0.36, FL.serenaL, gr), 0, 0.03, 0);
  pon(g, caja(K, 0.28, 0.06, 0.28, FL.serena, gr), 0, 0.09, 0);
  pon(g, caja(K, 0.17, 0.16, 0.17, FL.serenaL, gr), 0, 0.2, 0);
  pon(g, K.malla(K.cilindro(0.045, 0.054, 1.2, 10), '#b7aea0', gr), 0, 0.88, 0);
  pon(g, caja(K, 0.15, 0.05, 0.15, FL.serenaL, gr), 0, 1.5, 0);
  pon(g, K.malla(K.cilindro(0.045, 0.07, 0.26, 8), '#d8cfbc', gr), 0, 1.66, 0);
  pon(g, K.malla(K.esfera(0.036, 0.6), '#d8cfbc', gr), 0, 1.83, 0);
  pon(g, K.malla(K.cilindro(0.05, 0.04, 0.035, 8), '#c9b48a', gr), 0, 1.88, 0);
  const co = K.malla(K.cono(0.026, 0.14, 6), '#d8cfbc', gr); co.position.set(0.06, 1.7, 0.03); co.rotation.z = -0.6; g.add(co);
  return g;
}
/* la tettoia de los pescaderos: el cobertizo de madera con su techo de coppi y el mostrador */
function tettoia(K, W = 1.0, D = 0.5) {
  const g = new THREE.Group(), h = 0.62, gr = O(0.0012);
  const n = Math.max(2, Math.round(W / 0.33));
  for (let i = 0; i <= n; i++) [-1, 1].forEach(l => pon(g, caja(K, 0.03, h, 0.03, FL.maderaD, gr), -W / 2 + 0.03 + i * (W - 0.06) / n, h / 2, l * (D / 2 - 0.03)));
  const t = techo(K, W, D, 0.11, { vuelo: 0.06, canes: false }); t.position.y = h; g.add(t);
  pon(g, caja(K, r2(W - 0.12), 0.05, 0.16, FL.maderaL, gr), 0, 0.3, D / 2 - 0.12);
  pon(g, caja(K, r2(W - 0.14), 0.3, 0.02, FL.madera, gr), 0, 0.15, D / 2 - 0.05);
  for (let k = 0; k < 6; k++) { const p = K.malla(K.esfera(0.026, 0.4), k % 2 ? '#aeb8bc' : '#c8cfd0', { sinTinta: true }); p.scale.set(2.2, 0.45, 0.8); p.position.set(-W / 2 + 0.16 + k * (W - 0.3) / 5, 0.34, D / 2 - 0.12); g.add(p); }
  for (let k = 0; k < 3; k++) pon(g, K.malla(K.cilindro(0.05, 0.045, 0.07, 8), '#b8925a', O(0.0008)), -W / 2 + 0.2 + k * 0.3, 0.035, -0.04);
  return g;
}
/* el tiratoio del Arte della Lana: el galpón largo de piedra con el piso de arriba abierto, donde los paños teñidos se
   estiraban y se secaban al aire, colgados entre los pilares (el de la Pergola, el del Uccello) */
function tiratoio(K, W = 1.9, D = 0.62) {
  const g = new THREE.Group(), hB = 0.38, hL = 0.36, gr = O(0.0015);
  pon(g, K.malla(K.caja(r2(W), hB, r2(D)), matForte(K, W, hB), O()), 0, hB / 2, 0);
  for (let i = 0; i < 4; i++) { const a = arco(K, 0.2, 0.28, { marco: FL.forteL, ancho: 0.024, sale: 0.01 }); a.position.set(-W / 2 + W * (i + 0.5) / 4, 0, D / 2); g.add(a); }
  pon(g, caja(K, r2(W + 0.04), 0.03, r2(D + 0.04), FL.forteL, gr), 0, hB + 0.015, 0);
  const n = 6;
  for (let i = 0; i <= n; i++) [-1, 1].forEach(l => pon(g, caja(K, 0.045, hL, 0.045, i % 3 === 0 ? FL.forteS : FL.maderaD, gr), -W / 2 + 0.03 + i * (W - 0.06) / n, hB + hL / 2, l * (D / 2 - 0.03)));
  pon(g, caja(K, r2(W), 0.025, 0.025, FL.maderaD, gr), 0, hB + hL - 0.03, D / 2 - 0.03);
  /* los paños: una fila adentro, a la sombra, y la de afuera colgada de la baranda del frente, al sol, de colores */
  for (let i = 0; i < n; i++) { const p = caja(K, r2((W - 0.1) / n - 0.05), 0.22, 0.008, TELAS[(i * 3 + 1) % TELAS.length], O(0.0008)); p.position.set(-W / 2 + 0.05 + (i + 0.5) * (W - 0.1) / n, hB + hL - 0.16, -0.08); g.add(p); }
  pon(g, caja(K, r2(W), 0.03, 0.03, FL.madera, gr), 0, hB + 0.13, D / 2 + 0.02);   // la baranda
  for (let i = 0; i < n; i++) {
    const lw = (W - 0.1) / n - 0.035, lh = 0.24 + h3(i, 7) * 0.12, col = TELAS[(i * 2 + 3) % TELAS.length];
    const p = caja(K, r2(lw), r2(lh), 0.01, col, O(0.001)); p.position.set(-W / 2 + 0.05 + (i + 0.5) * (W - 0.1) / n, hB + 0.13 - lh / 2 + 0.02, D / 2 + 0.035); g.add(p);
  }
  [-1, 1].forEach(l => { const pe = caja(K, 0.018, 0.018, 0.42, FL.maderaD, gr); pe.position.set(l * (W / 2 - 0.25), hB + hL - 0.06, D / 2 + 0.2); g.add(pe);
    const pa = caja(K, 0.16, 0.26, 0.008, TELAS[l > 0 ? 3 : 1], O(0.0008)); pa.position.set(l * (W / 2 - 0.25), hB + hL - 0.2, D / 2 + 0.36); g.add(pa); });
  const t = techo(K, W, D, 0.12, { vuelo: 0.07 }); t.position.y = hB + hL; g.add(t);
  return g;
}
/* el tiratore al aire: el bastidor largo de madera con el paño estirado en sus ganchos */
function bastidor(K, Lb = 1.3, color = TELAS[0]) {
  const g = new THREE.Group(), h = 0.56, gr = O(0.0012), n = Math.max(2, Math.round(Lb / 0.42));
  for (let i = 0; i <= n; i++) pon(g, caja(K, 0.026, h, 0.026, FL.maderaD, gr), -Lb / 2 + i * Lb / n, h / 2, 0);
  [0.1, h - 0.04].forEach(y => pon(g, caja(K, r2(Lb + 0.04), 0.022, 0.03, FL.madera, gr), 0, y, 0));
  pon(g, caja(K, r2(Lb - 0.06), r2(h - 0.2), 0.008, color, O(0.0008)), 0, 0.1 + (h - 0.14) / 2, 0.02);
  return g;
}
/* el tintorero en la orilla: la tina con su color, las pértigas con los paños que escurren */
function tintoria(K, sem = 1) {
  const g = new THREE.Group(), gr = O(0.0012);
  [[0, 0, TELAS[1]], [0.3, 0.12, TELAS[0]]].forEach(([x, z, c]) => {
    pon(g, K.malla(K.cilindro(0.12, 0.105, 0.2, 10), '#8a5a36', gr), x, 0.1, z);
    pon(g, K.malla(K.cilindro(0.1, 0.1, 0.01, 10), c, { sinTinta: true }), x, 0.2, z);
  });
  const pe = new THREE.Group(); pe.position.set(-0.05, 0, 0.42); g.add(pe);
  [-0.32, 0.32].forEach(x => pon(pe, caja(K, 0.024, 0.7, 0.024, FL.maderaD, gr), x, 0.35, 0));
  pon(pe, caja(K, 0.7, 0.02, 0.02, FL.madera, gr), 0, 0.68, 0);
  for (let k = 0; k < 3; k++) pon(pe, caja(K, 0.16, r2(0.3 + h3(sem, k) * 0.08), 0.008, TELAS[(k * 3 + sem) % TELAS.length], O(0.0008)), -0.2 + k * 0.2, 0.67 - (0.3 + h3(sem, k) * 0.08) / 2, 0.012);
  return g;
}
/* el huerto: la tierra en surcos, las coles, las habas en sus cañas y el cerco de cañas; con pozo, si se pide */
function huerto(K, W, D, sem = 1, { pozo = false, cerco = true } = {}) {
  const g = new THREE.Group(), gr = O(0.001), nf = Math.max(2, Math.floor(D / 0.16));
  pon(g, K.malla(K.caja(r2(W), 0.02, r2(D)), '#8c6c48', { sinTinta: true, sombra: false }), 0, 0.01, 0);
  for (let f = 0; f < nf; f++) pon(g, K.malla(K.caja(r2(W - 0.08), 0.022, 0.06), '#76583a', { sinTinta: true, sombra: false }), 0, 0.012, -D / 2 + (f + 0.5) * D / nf);
  const coles = [], cañas = [];
  for (let f = 0; f < nf; f++) for (let i = 0; i < Math.floor((W - 0.12) / 0.11); i++) {
    const x = -W / 2 + 0.1 + i * 0.11, z = -D / 2 + (f + 0.5) * D / nf;
    if ((f + Math.floor(sem)) % 3 === 2) cañas.push([x, z]); else coles.push([x, z, h3(sem, f, i)]);
  }
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
  if (coles.length) { const im = K.instancias(K.esfera(1, 0.5), '#ffffff', coles.length, { grosor: 0.002 }); im.material = im.material.clone(); const c = new THREE.Color();
    coles.forEach(([x, z, k], i) => { const r = 0.035 + k * 0.015; M.compose(v.set(x, 0.03 + r * 0.5, z), q.identity(), s.set(r, r * 0.75, r)); im.setMatrixAt(i, M); im.setColorAt(i, c.set(k < 0.4 ? '#6f9a42' : k < 0.75 ? '#86ad58' : '#5d8a6a')); });
    if (im.instanceColor) im.instanceColor.needsUpdate = true; g.add(im); }
  cañas.forEach(([x, z]) => { pon(g, K.malla(K.cilindro(0.005, 0.006, 0.32, 4), '#c9b07a', { sinTinta: true }), x, 0.16, z); pon(g, K.malla(K.esfera(0.035, 0.4), '#6a9a48', { sinTinta: true }), x, 0.24, z).scale.set(0.8, 1.8, 0.8); });
  if (cerco) {
    const lado = (L2, x, z, ry) => { const c = caja(K, r2(L2), 0.1, 0.018, '#c2a26c', O(0.0008)); c.position.set(x, 0.05, z); c.rotation.y = ry; g.add(c); };
    lado(W, 0, D / 2, 0); lado(W, 0, -D / 2, 0); lado(D, -W / 2, 0, Q2); lado(D, W / 2, 0, Q2);
  }
  if (pozo) {
    const p = new THREE.Group(); p.position.set(W / 2 - 0.16, 0, -D / 2 + 0.16); g.add(p);
    pon(p, K.malla(K.cilindro(0.1, 0.11, 0.16, 10), FL.forteS, gr), 0, 0.08, 0);
    pon(p, K.malla(K.cilindro(0.08, 0.08, 0.01, 10), '#3e5a5a', { sinTinta: true }), 0, 0.162, 0);
    [-1, 1].forEach(l => pon(p, caja(K, 0.02, 0.36, 0.02, FL.maderaD, gr), l * 0.1, 0.18, 0));
    pon(p, caja(K, 0.24, 0.02, 0.02, FL.madera, gr), 0, 0.35, 0);
  }
  return g;
}
/* LA MURALLA DE ARNOLFO (1284-1333): 11,6 m de alto y las torres cada 115 m, de unos 23 (en 1470 todavía enteras: las
   rebajó Sangallo en 1526). Un tramo recto de (ax, az) a (bx, bz), con su camino de ronda y las almenas güelfas */
function muro(K, Lm, { h = 0.78, e = 0.24 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(Lm), h, e), matForte(K, Lm * 1.6, h * 1.6), O(0.002)), 0, h / 2, 0);
  pon(g, caja(K, r2(Lm + 0.01), 0.03, r2(e + 0.04), FL.forteL, O(0.0012)), 0, h - 0.01, 0);
  const n = Math.max(1, Math.floor(Lm / 0.15)), geoM = K.caja(0.075, 0.09, 0.07);
  for (let i = 0; i < n; i++) { const m = K.malla(geoM, FL.forte, O(0.0012)); m.position.set(-Lm / 2 + (i + 0.5) * Lm / n, h + 0.045, -e / 2 + 0.035); g.add(m); }
  return g;
}
function torreMuro(K, w = 0.5, h = 1.5, sem = 1) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, h, w), matForte(K, w * 1.6, h * 1.6), O(0.002)), 0, h / 2, 0);
  pon(g, caja(K, r2(w + 0.03), 0.03, r2(w + 0.03), FL.forteL, O(0.0012)), 0, h * 0.55, 0);
  for (let k = 0; k < 3; k++) { pon(g, caja(K, 0.03, 0.1, 0.01, FL.hueco, { sinTinta: true }), (h3(sem, k) - 0.5) * w * 0.5, h * (0.3 + k * 0.22), w / 2 + 0.003);
    const s2 = caja(K, 0.01, 0.1, 0.03, FL.hueco, { sinTinta: true }); s2.position.set(w / 2 + 0.003, h * (0.38 + k * 0.2), (h3(k, sem) - 0.5) * w * 0.5); g.add(s2); }
  const b = ballatoio(K, w, w, { hc: 0.09, sale: 0.045, hp: 0.07, e: 0.02, paso: 0.07, merlo: 'guelfo', mw: 0.06, mh: 0.08, mp: 0.11 }); b.position.y = h; g.add(b);
  g.userData.alto = h + 0.2; return g;
}
/* la puerta: la torre de la puerta con el pasaje de arco de lado a lado, el escudo del lirio y el ballatoio arriba */
function puerta(K, { W = 0.78, D = 0.62, H = 1.85, paso = 0.36, techoP = false } = {}) {
  const g = new THREE.Group(), hp = 0.56, lado = (W - paso) / 2;
  [-1, 1].forEach(l => pon(g, K.malla(K.caja(r2(lado), hp, D), matForte(K, lado * 1.6, hp * 1.6), O(0.002)), l * (paso / 2 + lado / 2), hp / 2, 0));
  pon(g, K.malla(K.caja(W, r2(H - hp), D), matForte(K, W * 1.6, (H - hp) * 1.6), O(0.002)), 0, hp + (H - hp) / 2, 0);
  [-1, 1].forEach(f => { const a = arco(K, paso, 0.2, { marco: FL.forteL, hueco: FL.forteS, ancho: 0.03, sale: 0.008 }); a.position.set(0, hp - 0.2 + 0.001, f * D / 2); if (f < 0) a.rotation.y = Math.PI; g.add(a); });
  const es = K.malla(K.cilindro(0.075, 0.075, 0.012, 14), '#f1ece0', O(0.001)); es.rotation.x = Q2; es.position.set(0, H * 0.62, D / 2 + 0.006); g.add(es);
  [[0, 0.03, 0.022, 0.05], [-0.025, 0.01, 0.018, 0.035], [0.025, 0.01, 0.018, 0.035], [0, -0.03, 0.05, 0.012]].forEach(([x, y, w, hh]) => pon(g, caja(K, w, hh, 0.006, '#b8302a', { sinTinta: true }), x, H * 0.62 + y, D / 2 + 0.014));
  const b = ballatoio(K, W, D, { hc: 0.1, sale: 0.05, hp: 0.08, e: 0.02, paso: 0.075, merlo: 'guelfo', mw: 0.06, mh: 0.09, mp: 0.12 }); b.position.y = H; g.add(b);
  if (techoP) { const t = techo(K, W - 0.06, D - 0.06, 0.16, { vuelo: 0.02, canes: false }); t.position.y = H + 0.12; g.add(t); }
  g.userData.alto = H + 0.25; return g;
}
/* los bultos de la calle: cajas, un barril y sacos (a la medida de la gente) */
function bultos(K, sem = 1) {
  const g = new THREE.Group(), gr = O(0.001);
  pon(g, caja(K, 0.18, 0.14, 0.16, FL.madera, gr), 0, 0.07, 0).rotation.y = h3(sem, 1) * 0.6;
  pon(g, caja(K, 0.14, 0.11, 0.13, FL.maderaL, gr), 0.02, 0.195, 0.01).rotation.y = h3(sem, 2);
  pon(g, K.malla(K.cilindro(0.075, 0.07, 0.2, 9), '#8a5a36', gr), 0.2, 0.1, -0.06);
  [[0.06, 0.16], [-0.12, 0.14]].forEach(([x, z], k) => { const sa = K.malla(K.esfera(0.07, 0.5), k ? '#d9c8a0' : '#cdb98e', gr); sa.scale.set(1, 1.15, 0.85); sa.position.set(x, 0.075, z); g.add(sa); });
  return g;
}
/* una persona de la ciudad (la escala del juego: ~0,9) */
function vecino(K, i, x, z, y = 0, mira = null) {
  const p = crearPersona(K, PZ.vecino(i + 3)); p.anim(0, { pose: 'quieto', instantaneo: true }); p.obj.position.set(x, y, z);
  p.obj.rotation.y = mira ? Math.atan2(mira[0] - x, mira[1] - z) : h3(i, 7) * 6.28; return p.obj;
}

/* ======================================================================
   4 · LAS TRES OPCIONES (y la de hoy). Cada cosa: { t (tipo), x, z, ry, ... } en coordenadas del mundo.
   ====================================================================== */
const C = (x, z, ry, o) => ({ t: 'casa', x, z, ry, ...o });
/* la orilla del Oltrarno: c = x + z del centro de la casa (24,8 la deja con la espalda sobre la playa), s = x − z */
const orillaS = (s, c = 24.85) => [(c + s) / 2, (c - s) / 2];
const CALLE_VIT = [[11.25, 2.2], [11.4, 3.6], [11.6, 5.7]];   // la calle del norte, por donde llega Vittorino (en el juego es suelo libre)

export const OPCIONES = {
  hoy: {
    letra: 'Hoy', nombre: 'El tablero como está', orsan: 'hoy', enlosado: V.ENLOSADO, suelo: 'hoy', cosas: [], calles: [],
    texto: 'Ocho casas para toda la ciudad, el enlosado claro y la tierra crema: al mediodía la luz del juego los lleva casi a blanco. Lo verde es una sola esquina de colinas.',
  },
  /* A · LA CIUDAD APRETADA */
  apretada: {
    letra: 'A', nombre: 'La ciudad apretada', orsan: 'hoy', suelo: 'nuevo',
    enlosado: [[6.55, 6.85], [9.3, 6.85], [10.2, 7.35], [9.5, 8.7], [8.3, 10.0], [7.6, 11.0], [6.55, 11.0]],
    calles: [CALLE_VIT],
    cosas: [
      // la manzana del norte, al pie de la puerta: hileras de tres y cuatro pisos y una casa-torre
      C(12.62, 2.55, 0, { W: 1.25, D: 0.7, pisos: 3, hB: 0.36, hP: 0.27, color: 'grigio', piedra: true, bugnatoBajo: true, bottega: 0, ventanas: 4, sem: 101 }),   // un palacio nuevo de bugnato, como el de los Médici
      C(12.32, 3.72, 0, { W: 0.45, D: 0.45, pisos: 7, torre: true, bottega: 0, sem: 102 }),
      C(14.88, 3.88, 0, { W: 0.55, D: 0.45, pisos: 3, color: 'salvia', bottega: 1, sem: 116 }),
      C(14.6, 2.48, 0, { W: 0.8, D: 0.6, pisos: 3, color: 'rosa', sporto: true, bottega: 1, sem: 103 }),
      C(16.62, 2.42, 0, { W: 0.85, D: 0.55, pisos: 4, color: 'giallo', altana: true, bottega: 2, sem: 104 }),
      // la hilera del borde izquierdo, delante del Baptisterio, con el frente a la plaza
      C(2.47, 11.55, Q2, { W: 0.75, D: 0.55, pisos: 3, color: 'siena', bottega: 1, todas: true, sem: 105 }),
      C(2.47, 12.35, Q2, { W: 0.8, D: 0.55, pisos: 4, color: 'crema', bottega: 2, todas: true, sem: 106 }),
      C(2.42, 14.68, Q2, { W: 0.75, D: 0.5, pisos: 3, color: 'ocre', bottega: 1, todas: true, sem: 107 }),
      C(2.45, 15.58, Q2, { W: 0.8, D: 0.55, pisos: 4, color: 'rosa', altana: true, bottega: 2, todas: true, sem: 108 }),
      C(2.45, 16.5, 0, { W: 0.48, D: 0.48, pisos: 6, torre: true, bottega: 1, sem: 109 }),
      // la orilla del Oltrarno: las casas con la espalda al Arno y el frente a la calle de la bottega
      C(...orillaS(-1.65), Q4, { W: 0.75, D: 0.6, pisos: 3, color: 'giallo', bottega: 2, sem: 110 }),
      C(...orillaS(-0.6), Q4, { W: 0.7, D: 0.6, pisos: 4, color: 'rosa', sporto: true, bottega: 1, sem: 111 }),
      C(...orillaS(0.4), Q4, { W: 0.62, D: 0.55, pisos: 2, color: 'crema', altana: true, bottega: 1, sem: 112 }),
      // la Torre dei Mannelli, al pie del puente del lado del Oltrarno (la que el corredor de Vasari tuvo que rodear)
      C(17.3, 8.85, 0, { W: 0.5, D: 0.5, pisos: 6, torre: true, bottega: 1, sem: 113 }),
      C(...orillaS(9.0, 24.95), Q4, { W: 0.6, D: 0.5, pisos: 3, color: 'ocre', bottega: 1, sem: 115 }),
      // abajo, junto a la casa de la capanna
      C(9.15, 17.25, 0, { W: 0.7, D: 0.55, pisos: 3, color: 'siena', bottega: 2, sem: 114 }),
      C(7.0, 17.52, 0, { W: 0.55, D: 0.45, pisos: 3, color: 'giallo', bottega: 1, sem: 117 }),
      { t: 'bultos', x: 13.02, z: 3.6, ry: 0.2, w: 0.42, d: 0.36, h: 0.3, sem: 4 },
      // en la orilla de la ciudad, la espalda al Arno
      C(4.85, 14.72, -3 * Q4, { W: 0.7, D: 0.5, pisos: 3, color: 'crema', bottega: 1, todas: true, sem: 118 }),
    ],
    arboles: [],
    texto: 'Hileras de tres y cuatro pisos con revoques ocre, siena, rosa y amarillo, un palacio nuevo de bugnato y tres casas-torre. Una manzana llena el triángulo junto a la calle de Vittorino, otra hilera cierra la plaza del Baptisterio y en el Oltrarno las casas dan la espalda al Arno. La losa queda solo en la plaza del Duomo.',
    nota: 'Lo histórico: así la pinta la Veduta della Catena (hacia 1472), con unas 40 000 almas dentro de los muros (el catasto de 1427) y las torres de las familias todavía en pie, como la de los Mannelli al pie del Ponte Vecchio.',
  },
  /* B · LA CIUDAD QUE TRABAJA */
  trabaja: {
    letra: 'B', nombre: 'La ciudad que trabaja', orsan: 'hoy', suelo: 'nuevo',
    enlosado: [[6.6, 6.9], [11.0, 6.9], [12.6, 6.7], [9.8, 10.2], [7.2, 12.4], [6.6, 12.4]],
    mercado: [[11.95, 3.05], [15.3, 3.05], [15.9, 3.7], [12.9, 6.6], [11.95, 6.6]],
    calles: [CALLE_VIT],
    cosas: [
      C(12.6, 2.5, 0, { W: 0.95, D: 0.6, pisos: 4, color: 'ocre', bottega: 2, sem: 101 }),
      C(16.62, 2.42, 0, { W: 0.85, D: 0.55, pisos: 4, color: 'giallo', altana: true, bottega: 2, sem: 104 }),
      // el Mercato Vecchio: la columna de la Abundancia, los bancos con sus toldos y la tettoia de los pescaderos
      { t: 'colonna', x: 14.75, z: 4.35, ry: 0, w: 0.36, d: 0.36, h: 1.9 },
      { t: 'tettoia', x: 14.62, z: 2.5, ry: 0, w: 1.0, d: 0.5, h: 0.75 },
      { t: 'banco', x: 12.45, z: 3.85, ry: 0, que: 'verdura', toldo: ['#b8402e', '#efe2c4'], sem: 1, w: 0.6, d: 0.46, h: 0.85 },
      { t: 'banco', x: 14.3, z: 5.15, ry: 0, que: 'pano', toldo: ['#2f4f8a', '#efe2c4'], sem: 2, w: 0.6, d: 0.46, h: 0.85 },
      { t: 'banco', x: 15.45, z: 3.95, ry: -Q2, que: 'loza', toldo: ['#c99a34', '#efe2c4'], sem: 3, w: 0.6, d: 0.46, h: 0.85 },
      { t: 'banco', x: 12.5, z: 5.0, ry: Q2, que: 'verdura', toldo: ['#5f7a3a', '#efe2c4'], sem: 4, w: 0.6, d: 0.46, h: 0.85 },
      { t: 'bultos', x: 13.1, z: 3.55, ry: 0.3, w: 0.42, d: 0.36, h: 0.3, sem: 1 },
      // las casas de los lanaioli en la orilla del Oltrarno, la espalda al Arno, y dos en el borde izquierdo
      C(...orillaS(-1.65), Q4, { W: 0.72, D: 0.55, pisos: 3, color: 'ocre', bottega: 2, sem: 120 }),
      C(...orillaS(-0.7), Q4, { W: 0.65, D: 0.55, pisos: 2, color: 'salvia', altana: true, bottega: 1, sem: 121 }),
      C(...orillaS(0.25), Q4, { W: 0.7, D: 0.6, pisos: 3, color: 'rosa', sporto: true, bottega: 1, sem: 122 }),
      C(2.42, 14.68, Q2, { W: 0.75, D: 0.5, pisos: 3, color: 'giallo', bottega: 1, todas: true, sem: 123 }),
      C(2.45, 15.58, Q2, { W: 0.75, D: 0.5, pisos: 4, color: 'siena', bottega: 2, todas: true, sem: 124 }),
      // el tiratoio del Arte della Lana río arriba del puente, en la orilla del Oltrarno, con los paños de frente
      { t: 'tiratoio', x: orillaS(8.6, 24.98)[0], z: orillaS(8.6, 24.98)[1], ry: Q4, w: 1.85, d: 0.62, h: 0.9 },
      // el tintorero y los bastidores de los paños en el Oltrarno de abajo
      { t: 'tintoria', x: 7.06, z: 17.53, ry: 0, w: 0.62, d: 0.5, h: 0.72, sem: 2 },
      { t: 'bastidor', x: 9.2, z: 17.5, ry: 0, L: 0.95, color: TELAS[0], w: 1.0, d: 0.1, h: 0.56 },
      { t: 'bastidor', x: 9.0, z: 16.72, ry: 0, L: 0.95, color: TELAS[1], w: 1.0, d: 0.1, h: 0.56 },
      // los huertos (los orti dentro de los muros): junto al Baptisterio, abajo a la izquierda y en la colina
      { t: 'huerto', x: 2.78, z: 11.85, ry: 0, w: 1.0, d: 1.15, h: 0.3, sem: 1, pozo: true },
      { t: 'huerto', x: 2.68, z: 16.62, ry: 0, w: 0.95, d: 0.68, h: 0.3, sem: 2 },
      { t: 'huerto', x: 16.85, z: 11.0, ry: 0, w: 0.9, d: 0.55, h: 0.3, sem: 3 },
    ],
    arboles: [[2.55, 13.75, 'cipres', 1, 0.05, 41], [16.6, 15.85, 'olivo', 3, 0.45, 42], [17.55, 11.0, 'cipres', 2, 0.25, 43], [6.2, 17.35, 'olivo', 1, 0.05, 44], [17.6, 13.1, 'olivo', 3, 0.5, 45]],
    verde: 0.12, pasto: (x, z) => x > 15 && z > 9 ? 0.15 : 0,
    texto: 'Junto al puente, el Mercato Vecchio: la columna de la Abundancia, bancos con toldos de rayas y la tettoia de los pescaderos. En el Oltrarno, el tiratoio del Arte della Lana con los paños de colores, el tintorero y los bastidores; siete casas de lanaioli y huertos con su pozo.',
    nota: 'Lo histórico: la Dovizia de Donatello coronó la columna desde 1431. La lana era la industria de Florencia, y el Arte della Lana (el gremio del primer encargo del juego) estiraba y secaba sus paños en los tiratoi.',
  },
  /* C · LA CIUDAD AMURALLADA */
  amurallada: {
    letra: 'C', nombre: 'La ciudad amurallada', orsan: 'hoy', suelo: 'nuevo',
    enlosado: [[6.6, 6.9], [11.0, 6.9], [12.6, 6.7], [9.8, 10.2], [7.2, 12.4], [6.6, 12.4]],
    calles: [CALLE_VIT],
    cosas: [
      // la muralla del norte: de detrás de Orsanmichele hasta el Arno, con la puerta por donde llega Vittorino
      { t: 'muro', x: 10.2, z: 2.2, ry: 0, L: 0.95, w: 0.95, d: 0.24, h: 0.87 },
      { t: 'puerta', x: 11.25, z: 2.33, ry: 0, w: 0.78, d: 0.62, h: 2.1, techo: true, pilares: true },
      { t: 'muro', x: 12.35, z: 2.2, ry: 0, L: 1.43, w: 1.43, d: 0.24, h: 0.87 },
      { t: 'torre', x: 13.3, z: 2.27, ry: 0, w: 0.48, d: 0.48, h: 1.7, sem: 1 },
      { t: 'muro', x: 14.32, z: 2.2, ry: 0, L: 1.55, w: 1.55, d: 0.24, h: 0.87 },
      { t: 'torre', x: 15.3, z: 2.27, ry: 0, w: 0.48, d: 0.48, h: 1.7, sem: 2 },
      { t: 'muro', x: 16.2, z: 2.2, ry: 0, L: 1.3, w: 1.3, d: 0.24, h: 0.87 },
      { t: 'torre', x: 17.12, z: 2.33, ry: 0, w: 0.55, d: 0.55, h: 1.65, sem: 3 },   // la Torre della Zecca, en el Arno
      // en el Oltrarno: la Porta San Niccolò junto al río y el muro que sube por la orilla de la colina
      { t: 'puerta', x: 17.6, z: 7.08, ry: Q2, w: 0.78, d: 0.62, h: 2.25, techo: false, pilares: true },
      { t: 'muro', x: 17.75, z: 8.4, ry: Q2, L: 1.9, w: 0.24, d: 1.9, h: 0.87 },
      { t: 'torre', x: 17.68, z: 9.55, ry: 0, w: 0.46, d: 0.46, h: 1.55, sem: 4 },
      { t: 'muro', x: 17.78, z: 10.45, ry: Q2, L: 1.4, w: 0.24, d: 1.4, h: 0.87 },
      // el muro del poniente, por el borde izquierdo, hasta el Arno
      { t: 'muro', x: 2.17, z: 11.48, ry: Q2, L: 0.56, w: 0.24, d: 0.56, h: 0.87 },
      { t: 'torre', x: 2.28, z: 12.0, ry: 0, w: 0.46, d: 0.46, h: 1.55, sem: 6 },
      { t: 'muro', x: 2.17, z: 13.35, ry: Q2, L: 2.24, w: 0.24, d: 2.24, h: 0.87 },
      { t: 'torre', x: 2.28, z: 14.7, ry: 0, w: 0.46, d: 0.46, h: 1.55, sem: 7 },
      { t: 'muro', x: 2.17, z: 15.8, ry: Q2, L: 1.74, w: 0.24, d: 1.74, h: 0.87 },
      { t: 'torre', x: 2.3, z: 16.9, ry: 0, w: 0.48, d: 0.48, h: 1.6, sem: 8 },
      // pocas casas nuevas, dentro de los muros
      C(12.55, 2.85, 0, { W: 0.85, D: 0.5, pisos: 3, color: 'ocre', bottega: 2, sem: 101 }),
      C(14.45, 2.88, 0, { W: 0.75, D: 0.5, pisos: 3, color: 'rosa', sporto: true, bottega: 1, sem: 103 }),
      C(...orillaS(-1.3), Q4, { W: 0.75, D: 0.6, pisos: 3, color: 'giallo', bottega: 2, sem: 110 }),
      C(...orillaS(-0.3), Q4, { W: 0.7, D: 0.55, pisos: 2, color: 'crema', altana: true, bottega: 1, sem: 112 }),
      { t: 'huerto', x: 15.55, z: 3.75, ry: 0, w: 0.8, d: 0.55, h: 0.3, sem: 5, pozo: true },
      C(9.15, 17.25, 0, { W: 0.7, D: 0.55, pisos: 3, color: 'giallo', bottega: 2, sem: 125 }),
      C(...orillaS(0.65), Q4, { W: 0.6, D: 0.5, pisos: 3, color: 'siena', bottega: 1, sem: 126 }),
      { t: 'bultos', x: 11.85, z: 3.15, ry: 0.5, w: 0.42, d: 0.36, h: 0.3, sem: 3 },
    ],
    // los olivares y los cipreses que entran: el borde izquierdo, la orilla del Oltrarno, la colina y el pie de la muralla
    arboles: [[2.85, 16.25, 'olivo', 2, 0.3, 51], [2.75, 11.6, 'cipres', 3, 0.3, 52], [16.75, 8.2, 'olivo', 3, 0.4, 53], [16.75, 15.95, 'olivo', 3, 0.45, 54],
      [17.1, 11.15, 'cipres', 3, 0.3, 55], [15.9, 4.6, 'cipres', 2, 0.2, 56], [16.6, 3.3, 'olivo', 2, 0.3, 57], [9.2, 17.35, 'olivo', 2, 0.3, 58],
      [6.2, 17.35, 'olivo', 1, 0.05, 59], [17.6, 13.1, 'olivo', 3, 0.5, 60], [3.3, 11.3, 'olivo', 2, 0.25, 61]],
    verde: 0.08, pasto: (x, z) => (z < 3.4 && x > 9.6) || (x < 3.2 && z > 11) || (x > 16.6 && z > 6.6 && z < 11.5) ? 0.4 : 0,
    texto: 'La muralla de Arnolfo cierra los dos bordes de atrás: almenas güelfas, cinco torres, la Torre della Zecca sobre el Arno y la puerta del norte, por donde entra Vittorino. Del otro lado, la Porta San Niccolò y su muro. Adentro, olivos, cipreses, un huerto y seis casas.',
    nota: 'Lo histórico: la sexta muralla (1284-1333) tenía 8,5 km y 73 torres de unos 23 m, enteras en 1470 (Sangallo las rebajó en 1526). La Porta San Niccolò y la Torre della Zecca siguen en pie, río arriba.',
  },
};
export const RECOMENDADA = 'trabaja';

/* ======================================================================
   5 · LAS HUELLAS (rectángulos orientados) y las RESERVAS que el valle respeta
   ====================================================================== */
function huellaDe(c) {
  if (c.t === 'casa') { const sp = c.sporto ? 0.055 : 0, hB = c.hB ?? 0.3, hP = c.hP ?? 0.22; return { x: c.x + Math.sin(c.ry) * sp / 2, z: c.z + Math.cos(c.ry) * sp / 2, w: c.W, d: c.D + sp, ry: c.ry, h: (c.torre ? hB + hP * (c.pisos - 1) + 0.08 : hB + hP * (c.pisos - 1) + Math.min(c.W, c.D) * 0.19) + (c.altana ? 0.25 : 0), casa: true }; }
  if (c.t === 'muro') return { x: c.x, z: c.z, w: c.L, d: 0.24, ry: c.ry, h: c.h };
  return { x: c.x, z: c.z, w: c.w, d: c.d, ry: c.ry || 0, h: c.h };
}
/* el pasaje de una puerta se camina: su huella son los dos pilares */
function huellasCosa(c) {
  const H = { ...huellaDe(c), nombre: (c.t === 'casa' ? (c.torre ? 'casa-torre' : 'casa') : c.t) + ` (${r2(c.x)}, ${r2(c.z)})` };
  if (c.t === 'puerta' && c.pilares) {
    const lado = (0.78 - 0.36) / 2, ca = Math.cos(c.ry), sa = Math.sin(c.ry), off = 0.36 / 2 + lado / 2;
    return [-1, 1].map(l => ({ ...H, x: c.x + l * off * ca, z: c.z - l * off * sa, w: lado })).concat([{ ...H, sobre: true }]);
  }
  return [H];
}
const enOBB = (o, x, z, m = 0) => { const dx = x - o.x, dz = z - o.z, c = Math.cos(o.ry), s = Math.sin(o.ry), u = dx * c - dz * s, v = dx * s + dz * c; return Math.abs(u) < o.w / 2 + m && Math.abs(v) < o.d / 2 + m; };
const aabb = (o, m = 0) => { const c = Math.abs(Math.cos(o.ry)), s = Math.abs(Math.sin(o.ry)), hw = (o.w * c + o.d * s) / 2 + m, hd = (o.w * s + o.d * c) / 2 + m; return { x0: o.x - hw, x1: o.x + hw, z0: o.z - hd, z1: o.z + hd }; };
/* llena V.RESERVAS como epoca16.reservar() y le suma lo nuevo; devuelve las huellas nuevas (las que bloquean el paso) */
export function reservar(K, T) {
  const b = base(K), R = V.RESERVAS; R.length = 0;
  for (const [k, A] of Object.entries(PZ.ANCLAS)) R.push({ x: A.x, z: A.y, r: 0.85, pieza: k });
  for (const k of ['libro', 'abaco', 'perspectiva', 'studia', 'academia']) if (SI[k]) R.push({ x: SI[k].x, z: SI[k].y, r: 0.3, maestro: true });
  [EP.plautilla, L.LUGAR_VITTORINO, L.ESPERA_VITTORINO].forEach(m => R.push({ x: m.x, z: m.y, r: 0.28, sitio: true }));
  R.push(...b.futuro);
  for (const h of b.huHeroe) R.push({ ...h, heroe: true });
  for (const h of orsanDe(K, T.orsan).huellas) R.push({ ...h, heroe: true });
  const casas = V.casas(K);
  for (const c of casas.userData.puestas) R.push({ x0: c.x - c.w / 2 - 0.06, x1: c.x + c.w / 2 + 0.06, z0: c.z - c.d / 2 - 0.06, z1: c.z + c.d / 2 + 0.06, casa: true });
  const nuevas = [];
  for (const c of T.cosas) for (const H of huellasCosa(c)) {
    if (H.sobre) continue;
    nuevas.push(H);
    if (Math.abs(Math.sin(H.ry * 2)) < 1e-6) R.push({ ...aabb(H, H.casa ? 0.06 : 0.03), nuevo: true, casa: !!H.casa });
    else { const n = Math.max(1, Math.round(H.w / Math.min(H.w, H.d))), rr = Math.min(H.w, H.d) / 2 + 0.06, c2 = Math.cos(H.ry), s2 = Math.sin(H.ry);   // girada: una fila de círculos
      for (let i = 0; i < n; i++) { const u = -H.w / 2 + (i + 0.5) * H.w / n; R.push({ x: H.x + u * c2, z: H.z - u * s2, r: rr, nuevo: true, bloquea: true, casa: !!H.casa }); } }
  }
  return { casas, nuevas };
}

/* ======================================================================
   6 · EL SUELO NUEVO: la losa con juntas, las calles, la tierra batida, los prados y la colina más verdes
   ====================================================================== */
/* la pietra forte en losas grandes e irregulares, en hileras, con la junta oscura (Florencia se enlosó desde 1339) */
const texLosa = () => textura('fl-losa-calida', 128, 128, (g, w, h) => {
  g.fillStyle = '#8c7a5c'; g.fillRect(0, 0, w, h);
  const T = ['#c4b08c', '#bba684', '#ccb995', '#b39f7c', '#c6b08a', '#d0bf9c', '#b8a582'];
  const filas = [0, 22, 41, 64, 85, 106, 128];
  for (let f = 0; f < filas.length - 1; f++) {
    let x = -h3(f, 11) * 30;
    while (x < w) {
      const Lg = 20 + h3(f, x, 12) * 26, y0 = filas[f], y1 = filas[f + 1];
      g.fillStyle = T[Math.floor(h3(f, x, 13) * T.length)]; g.fillRect(x + 1.2, y0 + 1.2, Lg - 2.2, y1 - y0 - 2.2);
      g.fillStyle = 'rgba(255,240,210,.10)'; g.fillRect(x + 1.2, y0 + 1.2, Lg - 2.2, 2);
      g.fillStyle = 'rgba(70,50,25,.10)'; for (let k = 0; k < 5; k++) g.fillRect(x + 3 + h3(f, x, k) * (Lg - 6), y0 + 3 + h3(x, f, k) * (y1 - y0 - 6), 2, 1);
      if (h3(f, x, 14) < 0.15) { g.strokeStyle = 'rgba(80,60,35,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x + Lg * 0.3, y0 + 2); g.lineTo(x + Lg * 0.5, y0 + (y1 - y0) * 0.6); g.lineTo(x + Lg * 0.45, y1 - 2); g.stroke(); }
      x += Lg;
    }
  }
}, { repetir: true });
export const ESCALA_LOSA = 1.15;   // una repetición de la textura, en baldosas
function malla2D(K, geo, mat, y) { geo.userData.propia = true; const m = K.malla(geo, mat, { sinTinta: true, sombra: false }); m.position.y = y; return m; }
/* la losa: un polígono (x, z) con la textura en coordenadas del mundo */
function losaPoligono(K, poli, y = 0.004) {
  const s = new THREE.Shape(poli.map(([x, z]) => new THREE.Vector2(x, -z)));
  const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2);
  const p = geo.getAttribute('position'), uv = geo.getAttribute('uv');
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / ESCALA_LOSA, p.getZ(i) / ESCALA_LOSA);
  return malla2D(K, geo, matMundo(K, 'fl-losa-calida', texLosa()), y);
}
/* la calle: una cinta a lo largo de una polilínea, a la altura del suelo */
function calleCinta(K, pts, ancho = 0.42, y = 0.005) {
  const pos = [], uv = [], idx = [];
  const P = []; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.2)); for (let k = 0; k < n; k++) P.push([ax + (bx - ax) * k / n, az + (bz - az) * k / n]); } P.push(pts[pts.length - 1]);
  P.forEach(([x, z], i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tx = b[0] - a[0], tz = b[1] - a[1], l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
    [-1, 1].forEach(sg => { const X = x + nx * ancho / 2 * sg, Z = z + nz * ancho / 2 * sg; pos.push(X, Math.max(0, V.alturaPaso(X, Z)) + y, Z); uv.push(X / ESCALA_LOSA, Z / ESCALA_LOSA); });
    if (i < P.length - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return malla2D(K, geo, matMundo(K, 'fl-losa-calida', texLosa()), 0);
}
/* el ruido suave (valor por celdas, con semilla) para que la tierra no sea pareja */
const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function ruido(x, z, sem = 1) { const xi = Math.floor(x), zi = Math.floor(z), fx = ss(x - xi), fz = ss(z - zi), a = h3(xi, zi, sem), b = h3(xi + 1, zi, sem), c = h3(xi, zi + 1, sem), d = h3(xi + 1, zi + 1, sem); return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz; }
/* los colores de base: al sol del juego salen ~1,35 veces más claros (y un poco más cálidos), así que van oscuros */
const TIERRA_C = ['#cdb68a', '#c8b083', '#d2bc91', '#c4ab7f', '#cbb388'];
const TIERRA_O = ['#c0a47a', '#b89c72', '#c4a97f', '#b49870'];   // la tierra batida, más oscura, en manchas
const PRADO_C = ['#9fb46e', '#97ad68', '#a6ba75', '#90a762'];
const LADERA_C = ['#93ad62', '#8aa55b', '#9ab36a', '#84a056'];
const ORILLA_C = ['#a9bb76', '#a2b46f'];
const PLAYA_C = ['#d2c19c', '#cbb893', '#d6c6a2'];
const mezclar = (pal, k) => { const f = Math.max(0, Math.min(0.999, k)) * (pal.length - 1), i = Math.floor(f); return c3.set(pal[i]).lerp(c4.set(pal[i + 1]), f - i); };
const c3 = new THREE.Color(), c4 = new THREE.Color();
export function sueloNuevo(K, T) {
  const RES = 4, N = V.LADO * RES, s = 1 / RES, pos = [], col = [], c = new THREE.Color(), c2 = new THREE.Color();
  const enLosa = (x, z) => V.enPoligono(T.enlosado, x, z) || (T.mercado && V.enPoligono(T.mercado, x, z));
  const enCalle = (x, z) => V.enCamino(x, z) || (T.calles || []).some(p => V.distPoli(p, x, z) < 0.21);
  const tono = (x, z, h) => {
    const d = L.distArno(x, z), n1 = ruido(x * 0.55, z * 0.55, 3), n2 = ruido(x * 1.5, z * 1.5, 7), n3 = ruido(x * 3.1, z * 3.1, 13), gr = h3(Math.floor(x * 4), Math.floor(z * 4), 5) * 0.12 - 0.06;
    if (h < V.NIVEL + 0.004) return c.set('#7fa59a');
    if (d > 0 && d < 0.34) return c.copy(mezclar(PLAYA_C, n3 + gr));
    if (enLosa(x, z) || enCalle(x, z)) return c.set('#b9a47f');                       // debajo de la losa (la tapa la textura)
    if (h > 0.03) { c.copy(mezclar(LADERA_C, n3 + gr)); if (!T.verde) c.lerp(c2.set('#b0ad72'), 0.25); return c.lerp(c2.copy(mezclar(TIERRA_C, n2)), Math.max(0, 0.25 - h * 0.35)); }
    const umbral = (L.orilla(x, z) === 'oltrarno' ? 0.6 : 0.7) - (T.verde || 0) - (T.pasto ? T.pasto(x, z) : 0);
    const pr = n2 > umbral;
    const tierra = () => { c.copy(mezclar(TIERRA_C, n3 + gr)); if (n1 > 0.55) c.lerp(c2.copy(mezclar(TIERRA_O, n3)), ss((n1 - 0.55) / 0.2) * 0.85); return c; };
    if (d > 0 && d < 1.0) { const o = c2.copy(mezclar(ORILLA_C, n3)).clone(); tierra(); return c.lerp(o, 1 - ss((d - 0.35) / 0.65)); }
    if (pr) { const o = c2.copy(mezclar(PRADO_C, n3 + gr)).clone(); tierra(); return c.lerp(o, ss((n2 - umbral) / 0.05)); }
    return tierra();
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = V.E0 + i * s, z0 = V.E0 + j * s, x1 = x0 + s, z1 = z0 + s, v = (x, z) => [x, V.altura(x, z), z];
    const q = [v(x0, z0), v(x0, z1), v(x1, z0), v(x1, z0), v(x0, z1), v(x1, z1)];
    for (let t = 0; t < 2; t++) { const tri = q.slice(t * 3, t * 3 + 3), cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cz = (tri[0][2] + tri[1][2] + tri[2][2]) / 3, hy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      tono(cx, cz, hy); for (const p of tri) { pos.push(...p); col.push(c.r, c.g, c.b); } }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  geo.userData.propia = true;
  const g = new THREE.Group();
  g.add(K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }));
  g.add(losaPoligono(K, T.enlosado));
  if (T.mercado) g.add(losaPoligono(K, T.mercado, 0.0045));
  for (const p of [...V.CAMINOS, ...(T.calles || [])]) g.add(calleCinta(K, p));
  return g;
}

/* ======================================================================
   7 · EL TABLERO ENTERO
   ====================================================================== */
const PERSONAS = [[8.3, 7.9, [4.6, 3.9]], [10.3, 7.55, null], [13.4, 7.4, null, 0.36], [14.7, 8.7, null, 0.36], [11.5, 4.3, null], [13.9, 4.55, [14.75, 4.35]], [6.3, 13.5, null], [3.7, 14.2, null], [14.3, 11.5, null], [13.7, 13.3, null], [16.0, 15.2, null], [8.7, 16.4, null], [11.2, 6.4, null]];
export function tablero(K, clave, { piezas = 0, personas = true, orsan = null } = {}) {
  const T = orsan ? { ...OPCIONES[clave], orsan } : OPCIONES[clave], b = base(K), raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const { casas, nuevas } = reservar(K, T);
  /* lo de hoy: el héroe, el puente, Orsanmichele, las casas del valle, el agua, la losa del diorama y los árboles */
  g.add(b.heroe.clone(), b.puente.clone(), orsanDe(K, T.orsan).g.clone());
  const quieto = new THREE.Group(); g.add(quieto);
  quieto.add(casas, V.losa(K));
  const vivos = [];
  const suelo = T.suelo === 'nuevo' ? sueloNuevo(K, T) : V.suelo(K);
  const agua = V.agua(K, vivos); vivos.forEach(f => f(3.2, 0.016));
  const libreV = (x, z, r) => !V.reservado(x, z, r);
  const veg = V.vegetacion(K, vivos, libreV); veg.vestir(0, 0, 0);
  quieto.add(veg.g);
  /* lo nuevo */
  const arbolesNuevos = [];
  for (const c of T.cosas) {
    let o;
    if (c.t === 'casa') o = casa(K, { W: c.W, D: c.D, pisos: c.pisos, hB: c.hB, hP: c.hP, piedra: c.piedra, bugnatoBajo: c.bugnatoBajo, ventanas: c.ventanas, color: rev(c.color || 'crema'), bottega: c.bottega ?? 1, sporto: c.sporto, altana: c.altana, torre: c.torre, todas: c.todas, techo: c.techo, semilla: c.sem || 1 });
    else if (c.t === 'banco') o = banco(K, c.sem, { toldo: c.toldo, que: c.que });
    else if (c.t === 'colonna') o = colonna(K);
    else if (c.t === 'bultos') o = bultos(K, c.sem || 1);
    else if (c.t === 'tettoia') o = tettoia(K, c.w, c.d);
    else if (c.t === 'tiratoio') o = tiratoio(K, c.w, c.d);
    else if (c.t === 'tintoria') o = tintoria(K, c.sem);
    else if (c.t === 'bastidor') o = bastidor(K, c.L, c.color);
    else if (c.t === 'huerto') o = huerto(K, c.w, c.d, c.sem, { pozo: c.pozo });
    else if (c.t === 'muro') o = muro(K, c.L, { h: c.h - 0.09 });
    else if (c.t === 'torre') o = torreMuro(K, c.w, c.h - 0.2, c.sem);
    else if (c.t === 'puerta') o = puerta(K, { W: 0.78, D: 0.62, H: c.h - 0.25, techoP: c.techo });
    if (!o) continue;
    o.position.set(c.x, Math.max(0, V.altura(c.x, c.z)), c.z); o.rotation.y = c.ry || 0; quieto.add(o);
  }
  /* los árboles nuevos: donde no haya reserva, camino, agua ni losa */
  const ok = (x, z, rr) => !(x < V.E0 + 0.15 || z < V.E0 + 0.15 || x > V.E1 - 0.15 || z > V.E1 - 0.15 || L.distArno(x, z) < 0.25 || V.enCamino(x, z, 0.08) || L.enDuomo(x, z, 0.1) || L.enPlaza(x, z, 0.1) || L.enPuente(x, z) || V.enPoligono(T.enlosado, x, z) || V.reservado(x, z, rr) || nuevas.some(n => enOBB(n, x, z, rr)));
  for (const [x, z, esp, n, radio, sem] of T.arboles || []) for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + h3(sem, i) * 0.8, rr = radio * Math.sqrt((i + 0.5) / n) * (0.75 + h3(i, sem) * 0.3), sc = 0.85 + h3(i, sem, 4) * 0.3, tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr;
    if (!ok(tx, tz, esp === 'cipres' ? 0.12 : 0.2)) continue;
    const t = esp === 'cipres' ? cipres(K, 1.25 * sc, sem * 13 + i) : esp === 'pino' ? pino(K, 1.3 * sc, sem * 7 + i) : olivo(K, 0.95 * sc, sem * 5 + i);
    t.position.set(tx, V.altura(tx, tz) - 0.02, tz); quieto.add(t); arbolesNuevos.push({ x: tx, z: tz, r: esp === 'cipres' ? 0.12 : 0.24 });
  }
  fundir(K, quieto);
  g.add(suelo, agua.g);
  /* los seis saberes (se cambian desde la hoja) */
  const ranura = new THREE.Group(); g.add(ranura);
  const ponerPiezas = n => { ranura.clear(); if (n !== null && n !== undefined && n >= 0) ranura.add(piezasEn(K, n).g.clone()); };
  ponerPiezas(piezas);
  /* la gente, para la escala */
  const nv = [...nuevas, ...arbolesNuevos.map(a => ({ x: a.x, z: a.z, w: a.r * 2, d: a.r * 2, ry: 0 }))];
  if (personas) PERSONAS.forEach(([x, z, mira, y = 0], i) => {
    if (!(y > 0) && (V.reservado(x, z, 0.12) || nv.some(n => enOBB(n, x, z, 0.12)) || V.altura(x, z) < -0.03)) return;
    g.add(vecino(K, i, x, z, y > 0 ? V.alturaPaso(x, z) : V.altura(x, z), mira));
  });
  raiz.userData = { T, clave, ponerPiezas, nuevas, arboles: [...veg.puestos, ...arbolesNuevos] };
  return raiz;
}

/* el recorte de la fila de Orsanmichele: la caja del mundo (en coordenadas del tablero) que encuadra la cúpula y Orsanmichele */
export const RECORTE = { x0: 2.6, x1: 11.4, z0: 2.0, z1: 8.6, y1: 4.9 };
/* los puntos que encuadran el tablero entero: las esquinas de la losa del diorama y la punta de la linterna */
export function marcoTablero() {
  const p = []; for (const x of [V.E0, V.E1]) for (const z of [V.E0, V.E1]) p.push([x - 10, 0.05, z - 10], [x - 10, -1.06, z - 10]);
  p.push([L.CUPULA.x - 10, 4.95, L.CUPULA.y - 10]); return p;
}

/* ======================================================================
   8 · LA REVISIÓN: lo que el juego necesita libre, medido con la grilla de caminos de epoca16 (0,25 baldosas)
   ====================================================================== */
const PASO = 0.25, X0 = 2.1, NC = Math.ceil((17.9 - X0) / PASO);
export function revisar(K, clave, { piezas = 3 } = {}) {
  const T = OPCIONES[clave], { nuevas } = reservar(K, T), b = base(K);
  const rects = V.RESERVAS.filter(r => r.x0 !== undefined && !r.futuro);
  const circ = V.RESERVAS.filter(r => r.r && r.bloquea);
  const pz = piezas >= 0 ? piezasEn(K, piezas).huellas : [];
  /* los árboles: los del valle (como los pondría la vegetación) y los nuevos */
  const veg = V.vegetacion(K, [], (x, z, r) => !V.reservado(x, z, r)); const arb = veg.puestos.slice();
  const ok = (x, z, rr) => !(L.distArno(x, z) < 0.25 || V.enCamino(x, z, 0.08) || L.enDuomo(x, z, 0.1) || L.enPlaza(x, z, 0.1) || L.enPuente(x, z) || V.enPoligono(T.enlosado, x, z) || V.reservado(x, z, rr) || nuevas.some(n => enOBB(n, x, z, rr)));
  for (const [x, z, esp, n, radio, sem] of T.arboles || []) for (let i = 0; i < n; i++) { const a = i * 2.39996 + h3(sem, i) * 0.8, rr = radio * Math.sqrt((i + 0.5) / n) * (0.75 + h3(i, sem) * 0.3), tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr; if (ok(tx, tz, esp === 'cipres' ? 0.12 : 0.2)) arb.push({ x: tx, z: tz, r: esp === 'cipres' ? 0.12 : 0.24 }); }
  veg.g.traverse(o => { if (o.geometry && o.geometry.userData.propia) o.geometry.dispose(); });
  const orx1 = L.PLAZA.x1;   // el edificio se mueve dentro de PLAZA: la regla de epoca16 de detrás de Orsanmichele no cambia
  const bloquea = (x, z) => (V.altura(x, z) < -0.03 && !L.enPuente(x, z)) || V.altura(x, z) > 0.62 || rects.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) || x < 2.25 || z < 2.25 || x > 17.75 || z > 17.75
    || (x < L.DUOMO.x0 + 0.1 && z < L.DUOMO.y1 + 0.2) || (z < L.PLAZA.y0 + 0.4 && x < orx1 + 0.3)
    || circ.some(c => Math.hypot(x - c.x, z - c.z) < c.r) || arb.some(a => Math.hypot(x - a.x, z - a.z) < a.r) || pz.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
  const ocup = new Uint8Array(NC * NC), cen = i => X0 + (i + 0.5) * PASO;
  for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) ocup[i * NC + j] = bloquea(cen(i), cen(j)) ? 1 : 0;
  const celda = (x, z) => [Math.floor((x - X0) / PASO), Math.floor((z - X0) / PASO)];
  const libreC = (i, j) => i >= 0 && j >= 0 && i < NC && j < NC && !ocup[i * NC + j];
  const libre = (x, z) => libreC(...celda(x, z));
  /* lo que se alcanza desde el patio de la bottega */
  const visto = new Uint8Array(NC * NC); let [i0, j0] = celda(L.ANCLA_BOTTEGA.x, L.ANCLA_BOTTEGA.y); for (let r = 0; r < 8 && !libreC(i0, j0); r++) j0++;
  const cola = [[i0, j0]]; visto[i0 * NC + j0] = 1; let alcanzables = 0;
  while (cola.length) { const [i, j] = cola.pop(); alcanzables++; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, bb = j + dj; if (a < 0 || bb < 0 || a >= NC || bb >= NC || visto[a * NC + bb] || !libreC(a, bb)) continue; visto[a * NC + bb] = 1; cola.push([a, bb]); } }
  const llega = (x, z, r = 0) => { const [ci, cj] = celda(x, z); const R = Math.ceil(r / PASO); for (let a = -R; a <= R; a++) for (let bb = -R; bb <= R; bb++) { const ii = ci + a, jj = cj + bb; if (libreC(ii, jj) && visto[ii * NC + jj]) return true; } return false; };
  /* los puntos que el juego usa */
  const PUNTOS = {
    'maestro del libro': SI.libro, 'maestro del ábaco': SI.abaco, 'maestro de la perspectiva': SI.perspectiva, 'maestro de los studia': SI.studia, 'maestro de la Academia': SI.academia,
    'Plautilla': EP.plautilla, 'lugar de Vittorino': L.LUGAR_VITTORINO, 'espera de Vittorino': L.ESPERA_VITTORINO, 'llegan los aprendices': EP.llega, 'cabeza del puente': EP.sale,
    'plaza del Duomo': EP.plazaDuomo, 'botica': L.BOTICA, ...Object.fromEntries(L.HOGARES.map(([x, y], i) => ['hogar ' + (i + 1), { x, y }])),
  };
  const fallas = [];
  for (const [n, p] of Object.entries(PUNTOS)) {
    const radio = /hogar|botica/.test(n) ? 0.3 : 0.12;
    if (nuevas.some(o => enOBB(o, p.x, p.y, 0.05))) fallas.push(n + ': lo nuevo lo pisa');
    else if (!llega(p.x, p.y, radio)) fallas.push(n + ': no se llega');
  }
  if (!llega(EP.entraVit.x, EP.entraVit.y, 0.5)) fallas.push('entrada de Vittorino: no se llega');
  /* los talleres que pueden abrir (epoca16 toma hasta 8) */
  const talleres = TALLERES_CAND.filter(([x, z]) => libre(x, z) && L.distArno(x, z) > 0.5 && !V.reservado(x, z, 0.25)).length;
  const talleresHoy = clave === 'hoy' ? talleres : null;
  /* los asientos de los corros (como buscarAsientos de epoca16) */
  const ocupadoSitio = (x, z) => V.RESERVAS.some(r => !r.maestro && !r.sitio && !r.pieza && !r.futuro && (r.r ? Math.hypot(x - r.x, z - r.z) < r.r + 0.03 : x > r.x0 - 0.03 && x < r.x1 + 0.03 && z > r.z0 - 0.03 && z < r.z1 + 0.03));
  const usados = [];
  const asientos = (m, cupo, r0 = 0.5) => { const cand = []; for (const r of [r0, r0 + 0.3, r0 + 0.6, r0 + 0.9]) for (let k = 0; k < 20; k++) { const a = Math.PI / 4 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (0.38 / r); cand.push({ x: m.x + Math.sin(a) * r, z: m.y + Math.cos(a) * r, d: Math.ceil(k / 2) * 0.38 + r * 2.2 }); }
    cand.sort((u, v) => u.d - v.d); let n = 0;
    for (const c of cand) { if (n >= cupo) break; if (![[0, 0], [0.15, 0], [-0.15, 0], [0, 0.15], [0, -0.15]].every(([a, bb]) => libre(c.x + a, c.z + bb)) || V.altura(c.x, c.z) < -0.02 || ocupadoSitio(c.x, c.z)) continue; if (usados.some(u => Math.hypot(u.x - c.x, u.z - c.z) < 0.27)) continue; usados.push(c); n++; }
    return n; };
  const sVit = asientos(L.LUGAR_VITTORINO, 5), sAba = asientos(SI.abaco || L.ABACO, 4), sPla = asientos(EP.plazaDuomo, 12, 0.4);
  if (sVit < 5) fallas.push(`corro de Vittorino: ${sVit} de 5 asientos`); if (sAba < 4) fallas.push(`corro del ábaco: ${sAba} de 4`); if (sPla < 12) fallas.push(`la plaza del Duomo: ${sPla} de 12 sitios`);
  /* qué tapa lo nuevo desde la cámara: un obstáculo de alto h a d baldosas DELANTE de un punto (hacia la cámara, +x +z)
     le tapa la cintura (0,45) si h > 0,45 + d · tan 30° */
  const DIRC = [Math.SQRT1_2, Math.SQRT1_2], tapados = [];
  const tapa = (p, nombre) => { for (let d = 0.15; d <= 3; d += 0.1) { const x = p.x + DIRC[0] * d, z = p.y + DIRC[1] * d, alto = 0.45 + d * Math.tan(Math.PI / 6); const o = nuevas.find(o => o.h > alto && enOBB(o, x, z)); if (o) { tapados.push(nombre); return; } } };
  for (const [n, p] of Object.entries(PUNTOS)) tapa(p, n);
  for (const [k, A] of Object.entries(PZ.ANCLAS)) tapa(A, 'saber ' + k);
  tapa(L.VILLA, 'villa de Careggi'); tapa({ x: L.ANCLA_BOTTEGA.x - 0.8, y: L.ANCLA_BOTTEGA.y - 0.8 }, 'el retablo');
  /* lo nuevo contra lo que ya estaba: el héroe, Orsanmichele, las casas, los saberes (su última etapa), los puestos, el agua,
     los caminos y el puente (se mide en nueve puntos de cada huella) */
  const choques = [];
  const tipo = r => r.pieza ? 'el saber ' + r.pieza : r.maestro ? 'un maestro' : r.sitio ? 'un sitio' : r.futuro ? 'un saber crecido' : r.heroe ? 'el Duomo u Orsanmichele' : r.casa ? 'una casa' : 'algo';
  for (const o of nuevas) {
    const c = Math.cos(o.ry), s2 = Math.sin(o.ry), pts = [];
    for (const u of [-0.45, 0, 0.45]) for (const v of [-0.45, 0, 0.45]) { const a = u * o.w, bb = v * o.d; pts.push([o.x + a * c + bb * s2, o.z - a * s2 + bb * c]); }
    const r = V.RESERVAS.find(r => { if (r.nuevo) return false; const sh = r.casa ? 0.055 : 0; return pts.some(([x, z]) => r.r ? Math.hypot(x - r.x, z - r.z) < r.r : x > r.x0 + sh && x < r.x1 - sh && z > r.z0 + sh && z < r.z1 - sh); });
    if (r) choques.push(o.nombre + ' pisa ' + tipo(r));
    else if (pts.some(([x, z]) => L.distArno(x, z) < 0)) choques.push(o.nombre + ' está en el agua');
    else if (pts.some(([x, z]) => V.enCamino(x, z, 0.05) || L.enPuente(x, z))) choques.push(o.nombre + ' pisa el camino');
  }
  let libresTotal = 0; for (let k = 0; k < ocup.length; k++) if (!ocup[k]) libresTotal++;
  return { puntos: Object.keys(PUNTOS).length + 1, fallas, tapados, choques, talleres, talleresHoy, alcanzables, libres: libresTotal, asientos: { vittorino: sVit, abaco: sAba, plaza: sPla }, nuevas: nuevas.length };
}

/* ---------- lo que pesa cada tablero ---------- */
export function triangulos(obj) {
  let n = 0;
  obj.traverseVisible(o => { if (o.isMesh && o.geometry) { const g = o.geometry, t = (g.index ? g.index.count : g.getAttribute('position').count) / 3; n += t * (o.isInstancedMesh ? o.count : 1); } });
  return n;
}
