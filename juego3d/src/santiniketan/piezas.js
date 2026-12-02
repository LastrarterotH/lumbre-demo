/* ============================================================
   santiniketan/piezas · LAS PIEZAS, LA KHOAI VIVA Y LA GENTE de Santiniketan en el juego (época id 11, la escuela de Tagore,
   1901-1930, vista hacia 1922-1925: docs/era11-santiniketan-plan.md, docs/balance-epoca11.md, «El contrato con Lumbre 3D»).
   La hoja de etapas: juego3d/bocetos/santiniketan-etapas.html. La geometría viene de lugares.js (el tablero A de la hoja).

   EL CONTRATO (el mismo molde que exposicion/piezas.js; epocas/epoca11.js lo consume). Todo en baldosas (x, y del juego = x, z):
   - ANCLAS[id] = { x, y, alto }: el punto que se toca y donde va el rótulo. Las de los seis saberes son el origen de su pieza:
     crear(K, n) devuelve P = pieza(ANCLAS[id]) y la época pone P.obj.position.set(ancla.x, 0, ancla.y). Los tres del fondo
     (ashram, escuela, taller) tienen el ancla delante; los tres de la fila del frente (fiestas, visva, sriniketan), que topan
     con el borde del tablero, la tienen DETRÁS, sobre el camino del frente (z ≈ 15,8), donde se para su gente.
   - PIEZAS: [{ id, i, crear(K, n) }] con i = 111 el áshram (la casa Santiniketan de 1863), 112 la escuela bajo los árboles (la
     campana, las esteras y después los asientos de cemento, y los dormitorios de paja), 113 el taller (Kala Bhavana), 114 las
     fiestas de las estaciones (Singha Sadan con el escenario, el columpio de las lluvias y las telas amarillas), 115
     Visva-Bharati (la biblioteca), 116 Sriniketan (la granja del instituto de la aldea). n = 0 (sin crear: el solar con su
     cartel), 1, 2, 3 (S.tecs[i].nivel, al menos 1 si está creado). Sin gente. La etapa 3 cambia la silueta (≥ 8 %, la hoja lo mide).
   - CUERPOS[id] = { x, y, esc, ry, caja: [x0, y0, x1, y1] }: el centro, la escala, el giro y la huella de la etapa 3.
   - EL HÉROE: temploJuego(K, { etapa }) arma el Upasana Griha con la Chhatimtala (templo.js) para el juego; va en
     (L.TEMPLO.x, L.MESETA.h, L.TEMPLO.y). No crece (estaba terminado en 1891): etapa 1 a la llegada, 2 con los canteros (desde el
     áshram creado), 3 con la alpona y las guirnaldas (la fiesta del 7 de Poush). luzTemplo(T, noche01, t): los vidrios se
     encienden desde dentro de forma continua (0 de día, 1 de noche), con las lamparitas del plinto y el charco de luz.
   - LA KHOAI VIVA: khoaiViva(K) → Group (en coordenadas del tablero, ya puesto: se agrega en el origen) con
     actualizar(hoyos, estacion, t, op). Ver su comentario.
   - LO FIJO: deposito(K) (el saco y el cesto de las semillas), herenciasJuego(K) (el baúl abierto con los cuatro libros que no
     vinieron), feriaJuego(K) (la Poush Mela del frente, con userData.noche(on) para sus faroles), campana(K) (el poste con la
     campana) y fijos(K): todo ya puesto, con userData { deposito, herencias, feria }. FIJOS dice dónde va cada uno.
   - EL SECRETO: baulSecreto(K) (maquetas.js) en FIJOS.baul; actualizar(t, baulVisibleSn(), hallado).
   - SITIOS: dónde se sienta o se para la gente ({ x, y, alto, mira: { x, y }, sentado, asiento }).
   - MAQUETAS: dónde se abren el templo (temploAbierto) y la sala de arte (salaArte), con su escala y su giro.
   - LA GENTE: aPersona(op) y opcionesJuegoSn(op) (para crearPersona del juego), decorar(K, p, op) (la barba de Tagore, los
     anteojos y el bastón de Gandhi, la ektara del baul), gente(K, x, z, giro, op) (para la hoja), conCantaro(K, p) (el cántaro
     del riego en la cabeza), las constantes TAGORE, PRATIMA, GANDHI, ELMHIRST, BAUL y las funciones nino(k), nina(k), maestro(k),
     maestra(k), aldeano(k), aldeana(k), visitante(k).
   ============================================================ */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/BufferGeometryUtils.js';
import { pieza } from '../piezas.js';
import { crearPersona, POSES } from '../actores.js';
import { lamparita, SN, pon, propia, r2, O, h3, fundir, textura, arbol, cesto, gente as genteSn, opcionesGente, mirar, estera, matVidrio } from './comun.js';
import { templo, M as MT } from './templo.js';
import { hoyo as hoyoHoja, bancal as bancalHoja } from './arboleda.js';
import { santinikentanGriha, dormitorio, kalaBhavana, singhaSadan, biblioteca, sriniketan as granja } from './casas.js';
import { tagore as tagoreHoja, pratima as pratimaHoja, gandhi as gandhiHoja, elmhirst as elmhirstHoja, baul as baulHoja, ektara, puesto, guirnalda, sacoSemillas, cestoSemillas, herencias } from './feria.js';
import * as L from './lugares.js';
import { baulSecreto } from './maquetas.js';

export { temploAbierto, salaArte, baulSecreto, chhatimtala, SITIOS_TEMPLO, SITIOS_ARTE } from './maquetas.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const f3 = v => +v.toFixed(3);
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }
/* quita la gente que traen las piezas de la hoja (la pone el motor) */
function sinGente(obj) { const q = []; obj.traverse(o => { if (o !== obj && o.userData.persona) q.push(o); }); q.forEach(o => o.parent && o.parent.remove(o)); return obj; }
/* un número del motor si está cargado (los const de nivel superior de los scripts clásicos se ven desde el módulo) */
const MOTOR = {
  get joven() { return typeof ARBOL_JOVEN_SN !== 'undefined' ? ARBOL_JOVEN_SN : 80; },
  get grande() { return typeof ARBOL_GRANDE_SN !== 'undefined' ? ARBOL_GRANDE_SN : 200; },
  get cosecha() { return typeof COSECHA_MIN_SN !== 'undefined' ? COSECHA_MIN_SN : 40; },
};

/* ============================================================
   EL TABLERO: dónde va cada cosa (de lugares.js)
   ============================================================ */
const SB = L.SABERES;
const ID_DE = { ashram: 111, escuela: 112, taller: 113, fiestas: 114, visva: 115, sriniketan: 116 };
const ATRAS = { fiestas: true, visva: true, sriniketan: true };
/* un punto del marco de un saber (lx, lz sin escalar, frente a +z) → el tablero */
function enSaber(id, lx, lz) { const s = SB[id], c = Math.cos(s.ry), n = Math.sin(s.ry); return { x: f3(s.x + (lx * c + lz * n) * s.esc), y: f3(s.y + (-lx * n + lz * c) * s.esc) }; }
const ALTO_ROT = { ashram: 1.85, escuela: 1.2, taller: 1.3, fiestas: 2.5, visva: 1.9, sriniketan: 1.65 };
export const ANCLAS = (() => {
  const A = {};
  for (const id of Object.keys(ID_DE)) {
    const s = SB[id], p = ATRAS[id] ? enSaber(id, 0, -s.d / 2 - 0.3 / s.esc) : enSaber(id, 0, s.d / 2 + 0.45 / s.esc);
    A[id] = { x: p.x, y: p.y, alto: f3(ALTO_ROT[id] * s.esc * 0.55 + 0.45) };
  }
  Object.assign(A, {
    templo: { x: L.TEMPLO.x, y: f3(L.TEMPLO.y + L.TEMPLO.d / 2 + 0.55), alto: 3.9 },
    chhatimtala: { x: L.CHHATIMTALA.x, y: f3(L.CHHATIMTALA.y + 1.2), alto: 1.6 },
    khoai: { x: L.KHOAI.centro.x, y: L.KHOAI.centro.y, alto: 0.45 },
    campana: { x: L.CAMPANA.x, y: L.CAMPANA.y, alto: 1.3 },
    feria: { x: L.FERIA.x, y: f3(L.FERIA.y - 0.85), alto: 1.3 },
    semillas: { x: L.DEPOSITO_SEMILLAS.x, y: L.DEPOSITO_SEMILLAS.y, alto: 0.8 },
    herencias: { x: L.HERENCIAS.x, y: L.HERENCIAS.y, alto: 0.9 },
    pratima: { x: L.PRATIMA.x, y: L.PRATIMA.y, alto: 1.4 },
    baul: { x: L.BAUL.x, y: L.BAUL.y, alto: 1.1 },
  });
  return A;
})();
const A = ANCLAS;
export const CUERPOS = (() => {
  const C = {};
  for (const id of Object.keys(ID_DE)) {
    const s = SB[id], cr = Math.abs(Math.cos(s.ry)) > 0.5, w = (cr ? s.w : s.d) * s.esc / 2, d = (cr ? s.d : s.w) * s.esc / 2;
    C[id] = { x: s.x, y: s.y, esc: s.esc, ry: s.ry, caja: [f3(s.x - w), f3(s.y - d), f3(s.x + w), f3(s.y + d)] };
  }
  return C;
})();
/* lo fijo: { x, z, ry, esc } (el frente de cada pieza mira a +z antes de girar) */
export const FIJOS = {
  deposito: { x: L.DEPOSITO_SEMILLAS.x, z: L.DEPOSITO_SEMILLAS.y, ry: 0.3 },
  herencias: { x: L.HERENCIAS.x, z: L.HERENCIAS.y, ry: -0.3 },
  feria: { x: L.FERIA.x, z: L.FERIA.y, ry: 0 },
  campana: { x: L.CAMPANA.x, z: L.CAMPANA.y, ry: 0 },
  baul: { x: L.BAUL.x, z: L.BAUL.y, ry: 0 },
};
/* las maquetas que se abren en su sitio: el templo (sobre la meseta, en el marco del héroe) y la sala de arte (en el del taller) */
export const MAQUETAS = {
  templo: { x: L.TEMPLO.x, y: L.MESETA.h, z: L.TEMPLO.y, esc: 1, ry: 0 },
  arte: { x: SB.taller.x, y: 0, z: SB.taller.y, esc: SB.taller.esc, ry: SB.taller.ry },
};

/* ============================================================
   LOS AYUDANTES
   ============================================================ */
const MT_ = new WeakMap();
function matTexto(K, clave, tex) { let m = MT_.get(K); if (!m) MT_.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, K.matMapa(tex)); return m.get(clave); }
function texCartel(clave, lineas, { w = 192, h = 112, fondo = '#f1e6c8', tinta = '#5a2e1e', borde = '#7a3c28' } = {}) {
  return textura('snpz-c-' + clave, w, h, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    if (borde) { g.strokeStyle = borde; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); }
    const Lh = [].concat(lineas), lh = (h - 18) / Lh.length;
    g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    Lh.forEach((t, i) => { let f = Math.floor(lh * (i ? 0.6 : 0.78)); g.font = `bold ${f}px Georgia, serif`; while (g.measureText(t).width > w - 20 && f > 8) { f--; g.font = `bold ${f}px Georgia, serif`; } g.fillText(t, w / 2, 9 + lh * (i + 0.5)); });
  });
}
/* el cartel de bambú en dos postes (frente a +z) */
function cartel(K, clave, lineas, { w = 0.5, h = 0.28, alto = 0.66 } = {}) {
  const g = new THREE.Group();
  [-1, 1].forEach(s => pon(g, K.malla(K.cilindro(0.016, 0.02, alto, 5), SN.bambuD, O(0.0012)), s * (w / 2 - 0.03), alto / 2, 0));
  bx(g, K, w + 0.03, h + 0.03, 0.02, '#8a6a4a', 0, alto - h / 2 + 0.02, 0, O(0.0015));
  const l = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), matTexto(K, clave, texCartel(clave, lineas))); l.position.set(0, alto - h / 2 + 0.02, 0.012); g.add(l);
  return g;
}
/* EL SOLAR (la etapa 0 de cada saber): la tierra roja removida, las estacas de bambú con su cordel, el cartel y una pila de lo
   que vendrá (ladrillos, haces de paja, cañas de bambú o vasijas de barro) */
function solar(K, w, d, clave, lineas, { pila = 'ladrillos' } = {}) {
  const g = new THREE.Group();
  bx(g, K, w, 0.012, d, SN.lateritaL, 0, 0.006, 0, { sinTinta: true, sombra: false });
  for (let i = 0; i < 9; i++) { const m = K.malla(K.esfera(1, 0.5), i % 2 ? SN.lateritaS : SN.lateritaD, O(0.002)); const s = 0.07 + h3(i, 4, 2) * 0.05; m.scale.set(s * 1.5, s * 0.6, s * 1.2); m.position.set((h3(i, 1, 3) - 0.5) * w * 0.8, s * 0.25, (h3(i, 2, 3) - 0.5) * d * 0.8); g.add(m); }
  const est = [], nX = Math.max(2, Math.round(w / 0.6)), nZ = Math.max(2, Math.round(d / 0.6));
  for (let i = 0; i <= nX; i++) est.push([-w / 2 + i * w / nX, -d / 2], [-w / 2 + i * w / nX, d / 2]);
  for (let i = 1; i < nZ; i++) est.push([-w / 2, -d / 2 + i * d / nZ], [w / 2, -d / 2 + i * d / nZ]);
  est.forEach(([x, z]) => pon(g, K.malla(K.cilindro(0.012, 0.016, 0.22, 5), SN.bambu, O(0.001)), x, 0.11, z));
  const cordel = (a, b) => { const Lc = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = bx(g, K, Lc, 0.008, 0.008, '#efe6cf', (a[0] + b[0]) / 2, 0.18, (a[1] + b[1]) / 2, { sinTinta: true }); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const E = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]; for (let i = 0; i < 4; i++) cordel(E[i], E[(i + 1) % 4]);
  const ca = cartel(K, clave, lineas); ca.position.set(-w / 2 + 0.35, 0, d / 2 + 0.12); g.add(ca);
  const p = new THREE.Group(); p.position.set(w * 0.18, 0, -d * 0.1); g.add(p);
  if (pila === 'ladrillos') for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) bx(p, K, 0.16, 0.07, 0.3, i % 2 ? SN.ladrilloD : SN.ladrillo, (j - (2 - i) / 2) * 0.17, 0.035 + i * 0.07, 0, O(0.0012));
  if (pila === 'paja') for (let i = 0; i < 5; i++) { const m = K.malla(K.cilindro(0.08, 0.09, 0.5, 7), i % 2 ? SN.paja : SN.pajaD, O(0.0015)); m.rotation.z = PI / 2; m.position.set((i % 3 - 1) * 0.05, 0.08 + Math.floor(i / 3) * 0.15, -0.18 + (i % 3) * 0.17); p.add(m); }
  if (pila === 'bambu') for (let i = 0; i < 7; i++) { const m = K.malla(K.cilindro(0.022, 0.022, 1.0, 5), i % 2 ? SN.bambu : SN.bambuD, O(0.0012)); m.rotation.z = PI / 2; m.position.set(0, 0.022 + Math.floor(i / 3) * 0.04, -0.08 + (i % 3) * 0.05); p.add(m); }
  if (pila === 'barro') for (let i = 0; i < 5; i++) { const v = K.malla(K.esfera(0.09 + (i % 2) * 0.02, 0.5), i % 2 ? SN.ladrillo : SN.laterita, O(0.0015)); v.scale.set(1, 1.2, 1); v.position.set((i % 3 - 1) * 0.22, 0.1, Math.floor(i / 3) * 0.22); p.add(v); }
  return g;
}
/* el cuerpo de un saber, en su sitio, girado y a su escala, dentro de su pieza */
function cuerpo(P, id, obj) { const s = SB[id]; obj.scale.setScalar(s.esc); obj.rotation.y = s.ry; obj.position.copy(P.en(s.x, s.y)); P.obj.add(obj); P.vivos.push(animador(obj)); return obj; }
const etapaDe = n => Math.max(0, Math.min(3, Math.round(n || 0)));
function solarDe(K, P, id, lineas, pila) { const s = SB[id], g = solar(K, s.w * 0.62, s.d * 0.7, id, lineas, { pila }); return cuerpo(P, id, g); }

/* ============================================================
   LOS SEIS SABERES
   ============================================================ */
/* 111 · EL ÁSHRAM: la casa Santiniketan de 1863 (dos pisos con su galería). 0 el solar; 1 la obra; 2 los dos pisos con la galería;
   3 completa, con la balaustrada, la torre de la escalera, los toldos y el jardín */
export function ashram(K, n) {
  const P = pieza(A.ashram), e = etapaDe(n);
  if (!e) { solarDe(K, P, 'ashram', ['SANTINIKETAN GRIHA', 'Debendranath Tagore · 1863'], 'ladrillos'); return P; }
  cuerpo(P, 'ashram', sinGente(santinikentanGriha(K, { etapa: e })));
  return P;
}
/* EL POSTE DE LA CAMPANA de la escuela: dos postes de sal con su travesaño, la campana de bronce y la cuerda */
export function campana(K) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.035, 0.045, 1.25, 7), '#6e5037', O(0.002)), s * 0.28, 0.625, 0);
  bx(g, K, 0.72, 0.06, 0.07, '#5a4030', 0, 1.24, 0, O(0.002));
  pon(g, K.malla(K.cilindro(0.06, 0.12, 0.17, 12), '#b88a3a', O(0.002)), 0, 1.08, 0);
  pon(g, K.malla(K.esfera(0.03, 0.5), '#8a6a2a', { sinTinta: true }), 0, 0.985, 0);
  pon(g, K.malla(K.cilindro(0.005, 0.005, 0.62, 4), '#e9dfc6', { sinTinta: true }), 0.04, 0.68, 0);
  bx(g, K, 0.16, 0.05, 0.16, SN.marmolD, 0, 0.025, 0.32, O(0.0015));
  g.userData.ficha = { titulo: 'La campana de la escuela', texto: 'Marca las horas del áshram: las clases bajo los árboles empiezan y terminan con ella.' };
  return g;
}
/* las esteras (etapa 1) o los asientos de cemento (etapa 2 y 3) de la clase junto a la campana, en el marco de la pieza */
const CORRO_CAMPANA = (() => { const c = { x: L.CAMPANA.x - 0.8, y: L.CAMPANA.y - 0.45 }, l = []; for (let i = 0; i < 6; i++) { const a = -0.25 * PI + i * (1.1 * PI) / 5; l.push({ x: f3(c.x + Math.cos(a) * 0.55), y: f3(c.y + Math.sin(a) * 0.42) }); } return { c, l }; })();
/* 112 · LA ESCUELA BAJO LOS ÁRBOLES (22-XII-1901): 0 el solar; 1 los dormitorios de una choza y la clase de esteras junto a la
   campana; 2 la casa alargada con galería y los asientos de cemento; 3 los dormitorios en L alrededor de su patio */
export function escuela(K, n) {
  const P = pieza(A.escuela), e = etapaDe(n);
  if (!e) { solarDe(K, P, 'escuela', ['BRAHMACHARYA ASHRAM', 'Santiniketan · 1901'], 'paja'); return P; }
  cuerpo(P, 'escuela', sinGente(dormitorio(K, { etapa: e, techo: 'paja' })));
  const cl = new THREE.Group(); P.obj.add(cl);
  const cp = campana(K); cp.position.copy(P.en(L.CAMPANA.x, L.CAMPANA.y)); cl.add(cp);
  for (const q of CORRO_CAMPANA.l) {
    const r = mirar(q.x, q.y, CORRO_CAMPANA.c.x, CORRO_CAMPANA.c.y);
    if (e === 1) { const s = estera(K, { color: '#cdb06e' }); s.position.copy(P.en(q.x, q.y)); s.rotation.y = r; cl.add(s); }
    else { const s = K.malla(K.caja(0.34, 0.16, 0.22), SN.marmolD, O(0.002)); s.position.copy(P.en(q.x, q.y)).setY(0.08); s.rotation.y = r; cl.add(s); }
  }
  if (e >= 2) { const s = K.malla(K.caja(0.4, 0.2, 0.3), SN.marmolS, O(0.002)); s.position.copy(P.en(CORRO_CAMPANA.c.x - 0.15, CORRO_CAMPANA.c.y - 0.55)).setY(0.1); cl.add(s); }
  fundir(K, cl, 0.004);
  return P;
}
/* 113 · EL TALLER (Kala Bhavana, 1919, y los oficios de Sriniketan): 0 el solar; 1 el galpón de lata con el telar; 2 el galpón
   largo con el horno y el torno; 3 el muro encalado con el relieve, el batik al sol y el segundo galpón */
export function taller(K, n) {
  const P = pieza(A.taller), e = etapaDe(n);
  if (!e) { solarDe(K, P, 'taller', ['KALA BHAVANA', 'Santiniketan · 1919'], 'bambu'); return P; }
  cuerpo(P, 'taller', sinGente(kalaBhavana(K, { etapa: e })));
  return P;
}
/* lo de las fiestas de las estaciones, en el marco de Singha Sadan (3,5 × 2,2 en la etapa 3): el escenario bajo, el columpio
   de las lluvias (jhulan) y las telas amarillas de la primavera (basanti) */
function escenario(K) {
  const g = new THREE.Group();
  bx(g, K, 0.9, 0.12, 0.55, '#a07a52', 0, 0.06, 0, O(0.002));
  bx(g, K, 0.9, 0.012, 0.55, '#c99a62', 0, 0.126, 0, { sinTinta: true });
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.016, 0.02, 0.85, 5), SN.bambuD, O(0.0012)), s * 0.42, 0.55, -0.24);
  bx(g, K, 0.9, 0.03, 0.03, SN.bambuD, 0, 0.97, -0.24, O(0.001));
  for (let i = 0; i < 5; i++) bx(g, K, 0.15, 0.2, 0.01, [SN.basanti, SN.rojoSari, SN.khadi, SN.azafran, SN.verdeSari][i], -0.34 + i * 0.17, 0.86, -0.235, { sinTinta: true });
  return g;
}
function columpio(K) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const p = K.malla(K.cilindro(0.02, 0.026, 1.05, 5), '#6e5037', O(0.0015)); p.position.set(s * 0.32, 0.5, 0); p.rotation.z = s * 0.08; g.add(p); }
  bx(g, K, 0.78, 0.04, 0.045, '#5a4030', 0, 1.02, 0, O(0.0015));
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.005, 0.005, 0.66, 4), '#e2d4b0', { sinTinta: true }), s * 0.14, 0.68, 0);
  bx(g, K, 0.36, 0.03, 0.14, '#8a6a4a', 0, 0.35, 0, O(0.0012));
  for (let i = 0; i < 7; i++) pon(g, K.malla(K.esfera(0.03, 0.35), i % 2 ? SN.azafran : '#f0c43a', { sinTinta: true }), -0.3 + i * 0.1, 1.06 - Math.sin(i / 6 * PI) * 0.05, 0.03);
  return g;
}
function telasAmarillas(K, L0 = 3.4) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.016, 0.02, 1.25, 5), SN.bambuD, O(0.0012)), s * L0 / 2, 0.625, 0);
  const n = 11;
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = -L0 / 2 + f * L0, y = 1.2 - Math.sin(f * PI) * 0.18; const t = K.malla(K.caja(0.2, 0.28, 0.012), i % 3 === 1 ? SN.azafran : SN.basanti, { sinTinta: true }); t.position.set(x, y - 0.14, 0); t.rotation.z = (h3(i, 2, 5) - 0.5) * 0.2; g.add(t); }
  pon(g, K.malla(K.cilindro(0.006, 0.006, L0, 4), SN.bambuD, { sinTinta: true }), 0, 1.18, 0).rotation.z = PI / 2;
  return g;
}
/* 114 · LAS FIESTAS DE LAS ESTACIONES (Sharadotsav, hacia 1908; Singha Sadan): 0 el solar; 1 la sala con su campana y el
   escenario bajo; 2 la sala grande y el columpio de las lluvias; 3 la torre del reloj y las telas amarillas de la primavera */
export function fiestas(K, n) {
  const P = pieza(A.fiestas), e = etapaDe(n);
  if (!e) { solarDe(K, P, 'fiestas', ['SINGHA SADAN', 'Santiniketan'], 'bambu'); return P; }
  const g = sinGente(singhaSadan(K, { etapa: e })), x = new THREE.Group(); g.add(x);
  // detrás de la sala, del lado del camino (donde se junta la gente y está el ancla): el escenario a la derecha, que la cámara ve
  // por el costado; el columpio a la izquierda; con la etapa 3, las telas en sus cañas y otra tira a lo largo de la galería
  const es = escenario(K); es.position.set(1.2, 0, -0.95); es.rotation.y = PI; x.add(es);
  if (e >= 2) { const c = columpio(K); c.position.set(-1.35, 0, -0.95); x.add(c); }
  if (e >= 3) { const t = telasAmarillas(K, 3.6); t.position.set(0, 0, -1.35); x.add(t); const t2 = telasAmarillas(K, 3.3); t2.scale.set(1, 0.55, 1); t2.position.set(0, 0, 1.02); x.add(t2); }
  fundir(K, x, 0.004);
  cuerpo(P, 'fiestas', g);
  return P;
}
/* 115 · VISVA-BHARATI (diciembre de 1921): 0 el solar; 1 el cuarto de libros; 2 la sala larga con su arcada; 3 los dos pisos
   con la sala de lectura, el linternón y los baúles de lejos */
export function visva(K, n) {
  const P = pieza(A.visva), e = etapaDe(n);
  if (!e) { solarDe(K, P, 'visva', ['VISVA-BHARATI', 'Santiniketan · 1921'], 'ladrillos'); return P; }
  cuerpo(P, 'visva', sinGente(biblioteca(K, { etapa: e })));
  return P;
}
/* 116 · SRINIKETAN Y LA ALDEA (1922, con Leonard Elmhirst): 0 el solar; 1 el cobertizo con el arado y el pozo; 2 el granero;
   3 la granja entera con la troje (cierra la época) */
export function sriniketan(K, n) {
  const P = pieza(A.sriniketan), e = etapaDe(n);
  if (!e) { solarDe(K, P, 'sriniketan', ['SRINIKETAN', 'Surul · 1922'], 'barro'); return P; }
  cuerpo(P, 'sriniketan', sinGente(granja(K, { etapa: e })));
  return P;
}
/* LAS PIEZAS: con su índice de saber (la ficha única: 111 a 116) */
export const PIEZAS = [
  { id: 'ashram', i: 111, crear: ashram },
  { id: 'escuela', i: 112, crear: escuela },
  { id: 'taller', i: 113, crear: taller },
  { id: 'fiestas', i: 114, crear: fiestas },
  { id: 'visva', i: 115, crear: visva },
  { id: 'sriniketan', i: 116, crear: sriniketan },
];

/* ============================================================
   EL HÉROE EN EL JUEGO: el templo de día y encendido
   ============================================================ */
/* los vidrios se encienden de verdad (emissiveMap = su propio mapa) en una copia de su material por templo, así el encendido es
   continuo; las lamparitas del plinto van instanciadas (dos llamadas) y el charco de luz se suma. Sin luces puntuales. */
const texHalo = () => textura('snpz-halo', 128, 64, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,200,150,0.7)'); gr.addColorStop(0.5, 'rgba(190,150,255,0.3)'); gr.addColorStop(1, 'rgba(120,160,255,0)'); q.save(); q.translate(w / 2, h / 2); q.scale(1, h / w); q.translate(-w / 2, -w / 2); q.fillStyle = gr; q.fillRect(0, 0, w, w); q.restore(); });
const texCharco = () => textura('snpz-charco', 128, 128, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,224,160,0.95)'); gr.addColorStop(0.45, 'rgba(255,180,100,0.5)'); gr.addColorStop(1, 'rgba(255,150,80,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
export function temploJuego(K, { etapa = 1 } = {}) {
  const e = Math.max(1, Math.min(3, Math.round(etapa)));
  const T = templo(K, { etapa: e, encendido: false });
  const vidrios = [];
  T.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.map || o.userData.tinta) return;
    const m = o.material; if (m !== matVidrio(K, { encendido: false }) && m !== matVidrio(K, { encendido: false, tira: true })) return;
    const c = m.clone(); c.emissive = new THREE.Color('#ffffff'); c.emissiveMap = m.map; c.emissiveIntensity = 0; c.needsUpdate = true; o.material = c; vidrios.push(c);
  });
  // quita las lamparitas sueltas de la etapa 3 (una malla y una llama cada una): van instanciadas abajo
  const vivos = T.children[1];
  if (vivos) vivos.children.filter(o => o.userData.vivo && o.children.length === 2).forEach(o => vivos.remove(o));
  // las lamparitas del plinto y de los peldaños (las mismas posiciones de templo.js)
  const Pm = { w: 4.7, d: 3.3, h: 0.32 }, pos = [];
  for (let i = 0; i < 13; i++) { const x = -Pm.w / 2 + 0.15 + i * (Pm.w - 0.3) / 12; if (Math.abs(x) >= 0.66) pos.push([x, Pm.h, Pm.d / 2 + 0.01]); }
  for (let i = 0; i < 9; i++) { const z = -Pm.d / 2 + 0.15 + i * (Pm.d - 0.3) / 8; if (Math.abs(z) >= 0.5) pos.push([Pm.w / 2 + 0.01, Pm.h, z]); }
  for (let s = 0; s < 3; s++) for (const sx of [-1, 1]) pos.push([sx * 0.5, 0.08 * (s + 1), Pm.d / 2 + (3 - s) * 0.11 - 0.05]);
  const noche = new THREE.Group(); noche.userData.vivo = true; T.add(noche);
  const ollas = K.instancias(K.cilindro(0.032, 0.022, 0.02, 8), SN.ladrillo, pos.length, { grosor: 0.0012 });
  const llamas = K.instancias(K.cono(0.012, 0.04, 5), SN.luz, pos.length, { sinTinta: true, emissive: '#ffb040', emissiveIntensity: 1.4 });
  const o3 = new THREE.Object3D();
  pos.forEach(([x, y, z], i) => { o3.position.set(x, y + 0.01, z); o3.scale.setScalar(1); o3.updateMatrix(); ollas.setMatrixAt(i, o3.matrix); });
  ollas.instanceMatrix.needsUpdate = true; noche.add(ollas, llamas);
  const charco = new THREE.Mesh(propia(new THREE.PlaneGeometry(10.5, 8)), new THREE.MeshBasicMaterial({ map: texCharco(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  charco.rotation.x = -PI / 2; charco.position.y = 0.012; noche.add(charco);
  // el resplandor de los vidrios (de noche el templo es lo más luminoso del tablero): un velo aditivo de colores, sin luces puntuales
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  halo.scale.set(6.2, 3.2, 1); halo.position.set(0, 1.25, 0.2); noche.add(halo);
  // la lamparita de la Chhatimtala (la clase se va a casa; el lugar no queda vacío): un pradip grande junto al asiento y su brillo
  const lampa = new THREE.Group(), pr = lamparita(K, { semilla: 7 }); pr.scale.setScalar(2.6); lampa.add(pr);
  const lbrillo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texCharco(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  lbrillo.scale.set(1.5, 1.5, 1); lbrillo.position.y = 0.16; lampa.add(lbrillo);
  lampa.position.set(MT.chhatimtala.x + 0.05, 0.14, MT.chhatimtala.z + 0.55); noche.add(lampa);
  T.userData.luz = { vidrios, ollas, llamas, charco, halo, lampa, lbrillo, pos, siempre: e >= 3 };
  T.userData.ficha = { titulo: 'El templo de vidrio', texto: 'El Upasana Griha (1891): hierro blanco y vidrios de colores sobre mármol. Al lado, los dos chhatim de 1863.' };
  T.name = 'templo-sn';
  luzTemplo(T, 0, 0);
  return T;
}
/* noche01: 0 de día (apagado), 1 de noche; al atardecer, lo que va entre medio. Las lamparitas se prenden con la noche (en la
   etapa 3, la de la fiesta, están siempre: de día se ven apagadas) */
export function luzTemplo(T, noche01 = 0, t = 0) {
  const Lz = T && T.userData.luz; if (!Lz) return;
  const k = Math.max(0, Math.min(1, (noche01 - 0.1) / 0.8));
  for (const m of Lz.vidrios) m.emissiveIntensity = 1.6 * k;
  Lz.halo.material.opacity = 0.55 * k; Lz.halo.visible = k > 0.01;
  Lz.lampa.visible = k > 0.02; if (Lz.lampa.visible) { const f = 0.92 + Math.sin(t * 9) * 0.06 + Math.sin(t * 15) * 0.04; Lz.lbrillo.material.opacity = 0.9 * k * f; Lz.lampa.children[0].scale.setScalar(2.6 * f); }
  Lz.charco.material.opacity = k; Lz.charco.visible = k > 0.01;
  const ve = Lz.siempre || k > 0.02; Lz.ollas.visible = ve; Lz.llamas.visible = k > 0.02;
  if (Lz.llamas.visible) {
    const o3 = new THREE.Object3D();
    Lz.pos.forEach(([x, y, z], i) => { const f = (0.85 + Math.sin(t * 11 + i * 3) * 0.1 + Math.sin(t * 17 + i) * 0.06) * Math.min(1, k * 1.6); o3.position.set(x, y + 0.05, z); o3.scale.set(f, f, f); o3.updateMatrix(); Lz.llamas.setMatrixAt(i, o3.matrix); });
    Lz.llamas.instanceMatrix.needsUpdate = true;
  }
}

/* ============================================================
   LO FIJO DEL TABLERO
   ============================================================ */
/* el depósito de las semillas (adorno: las luces nacen bajo los árboles grandes): dos sacos de yute y el cesto de bambú */
export function deposito(K) {
  const g = new THREE.Group();
  const a = sacoSemillas(K); a.position.set(-0.22, 0, 0); a.rotation.y = 0.4; g.add(a);
  const b = cestoSemillas(K); b.position.set(0.25, 0, 0.08); g.add(b);
  const c = sacoSemillas(K, { semillas: false }); c.position.set(0.02, 0, -0.3); c.rotation.y = -0.6; g.add(c);
  g.userData.ficha = { titulo: 'Las semillas', texto: 'Las semillas del áshram: nacen bajo los árboles grandes y en los bancales cosechados, y pagan la siembra.' };
  return g;
}
/* las herencias: el baúl de viaje abierto con los libros de los que no vinieron (Dewey, Montessori, Decroly y Mistral) */
export function herenciasJuego(K) {
  const g = herencias(K, { tipo: 'baul' });
  g.userData.ficha = { titulo: 'Las herencias', texto: 'Libros que llegaron sin sus autores: Dewey, Montessori, Decroly y Gabriela Mistral nunca estuvieron en Santiniketan.' };
  return g;
}
/* LA POUSH MELA del frente (entre Singha Sadan y la biblioteca: ~3 × 1,6): tres puestos sin vendedor (la gente la pone el motor:
   los vendedores detrás del mostrador, los que compran delante, del lado de la cámara), la guirnalda de faroles en sus dos cañas
   delante de los puestos y, detrás, la estera de un vendedor de barro (el ancla, del lado del camino). userData.noche(on): los faroles
   encendidos (se arman las dos guirnaldas y se alterna cuál se ve) */
export function feriaJuego(K) {
  const g = new THREE.Group(), fijo = new THREE.Group(); g.add(fijo);
  ['telas', 'barro', 'dulces'].forEach((tp, i) => { const p = sinGente(puesto(K, tp, { vendedor: false, semilla: i + 3, ancho: 0.95 })); p.position.set(-1.0 + i * 1.0, 0, 0.1); p.scale.setScalar(0.9); fijo.add(p); });
  for (const s of [-1, 1]) pon(fijo, K.malla(K.cilindro(0.014, 0.018, 1.05, 5), SN.bambuD, O(0.0015)), s * 1.45, 0.52, 0.72);
  const es = estera(K, { w: 0.5, d: 0.36, color: '#cdb06e' }); es.position.set(-1.25, 0, -0.65); fijo.add(es);
  [[-1.38, -0.67], [-1.22, -0.57], [-1.1, -0.73]].forEach(([x, z], i) => { const v = K.malla(K.esfera(0.07 + (i % 2) * 0.02, 0.5), i % 2 ? SN.ladrillo : SN.laterita, O(0.0015)); v.scale.set(1, 1.2, 1); v.position.set(x, 0.08, z); fijo.add(v); });
  fundir(K, fijo, 0.004);
  const apagada = guirnalda(K, 2.8, { encendido: false }), prendida = guirnalda(K, 2.8, { encendido: true });
  for (const q of [apagada, prendida]) { q.position.set(0, 1.0, 0.72); q.userData.vivo = true; g.add(q); }
  prendida.visible = false;
  g.userData.noche = on => { prendida.visible = !!on; apagada.visible = !on; };
  g.userData.ficha = { titulo: 'La feria de Poush', texto: 'Desde 1894, cada 7 de Poush (fines de diciembre): telas, barro y dulces, y lo que hizo el taller. Cantan los bauls.' };
  return g;
}
/* todo lo fijo, ya puesto (el baul del secreto va aparte: baulSecreto(K) en FIJOS.baul) */
export function fijos(K) {
  const g = new THREE.Group(), F = FIJOS, put = (o, f) => { o.position.set(f.x, 0, f.z); o.rotation.y = f.ry || 0; if (f.esc) o.scale.setScalar(f.esc); g.add(o); return o; };
  const de = put(deposito(K), F.deposito), he = put(herenciasJuego(K), F.herencias), fe = put(feriaJuego(K), F.feria);
  g.userData = { deposito: de, herencias: he, feria: fe };
  g.name = 'fijos-santiniketan';
  return g;
}

/* ============================================================
   LOS SITIOS: dónde se sienta o se para cada uno
   ============================================================ */
const mira = (p, x, y) => ({ ...p, mira: { x: f3(x), y: f3(y) } });
const sitioL = (id, lx, lz, mx, mz, extra = {}) => { const p = enSaber(id, lx, lz), m = enSaber(id, mx, mz); return { x: p.x, y: p.y, alto: 0, mira: { x: m.x, y: m.y }, ...extra }; };
export const SITIOS = {
  escuela: {
    campana: mira({ x: f3(L.CAMPANA.x + 0.2), y: f3(L.CAMPANA.y + 0.3), alto: 0 }, L.CAMPANA.x, L.CAMPANA.y),
    corro: CORRO_CAMPANA.l.map(q => ({ ...mira({ x: q.x, y: q.y, alto: 0 }, CORRO_CAMPANA.c.x - 0.15, CORRO_CAMPANA.c.y - 0.55), sentado: true, asiento: 0.16 })),
    maestro: { ...mira({ x: f3(CORRO_CAMPANA.c.x - 0.15), y: f3(CORRO_CAMPANA.c.y - 0.55), alto: 0 }, CORRO_CAMPANA.c.x, CORRO_CAMPANA.c.y + 0.4), sentado: true, asiento: 0.2 },
    puerta: sitioL('escuela', 0, 1.3, 0, 3),
  },
  taller: {
    telar: [sitioL('taller', -1.5, 1.85, -1.5, 1.0), sitioL('taller', -0.4, 1.85, -0.4, 1.0)],
    torno: [sitioL('taller', 1.2, 1.75, 1.2, 1.0, { sentado: true, asiento: 0.12 }), sitioL('taller', 1.7, 1.8, 1.7, 1.0, { sentado: true, asiento: 0.12 })],
    horno: sitioL('taller', 2.5, 0.75, 2.9, -0.2),
    batik: sitioL('taller', -1.75, 1.4, -2.2, 1.4),
  },
  fiestas: {
    escenario: sitioL('fiestas', 1.2, -0.95, 1.2, -3),
    columpio: sitioL('fiestas', -1.35, -0.95, -1.35, -2.0, { sentado: true, asiento: 0.35 }),
    publico: [0.3, 0.75, 1.75].map(x => sitioL('fiestas', x, -1.6, 1.2, -0.95)),
  },
  visva: { lectores: [-0.9, -0.45, 0.45, 0.9].map(x => sitioL('visva', x, -1.35, x, 0)), herencias: mira({ x: f3(L.HERENCIAS.x - 0.55), y: f3(L.HERENCIAS.y - 0.2), alto: 0 }, L.HERENCIAS.x, L.HERENCIAS.y) },
  sriniketan: { campo: [-1.5, -0.6, 0.6].map(x => sitioL('sriniketan', x, -1.45, x, 0)), elmhirst: sitioL('sriniketan', 1.6, -1.5, 0, -2.5) },
  ashram: { galeria: [-0.9, 0, 0.9].map(x => sitioL('ashram', x, 1.55, x, 3)) },
  feria: {
    vendedores: [-1.0, 0, 1.0].map(x => mira({ x: f3(L.FERIA.x + x * 0.9), y: f3(L.FERIA.y - 0.3), alto: 0 }, L.FERIA.x + x * 0.9, L.FERIA.y + 1)),
    visitantes: [[-1.15, 0.78], [-0.35, 0.86], [0.45, 0.8], [1.2, 0.84]].map(([x, z]) => mira({ x: f3(L.FERIA.x + x), y: f3(L.FERIA.y + z), alto: 0 }, L.FERIA.x + x * 0.9, L.FERIA.y)),
  },
  templo: { escalinata: [-0.35, 0.35].map(x => ({ x: f3(L.TEMPLO.x + x), y: f3(L.TEMPLO.y + L.TEMPLO.d / 2 + 0.45), alto: L.MESETA.h, mira: { x: f3(L.TEMPLO.x + x), y: f3(L.TEMPLO.y + 4) } })) },
  pratima: mira({ x: L.PRATIMA.x, y: L.PRATIMA.y, alto: 0 }, L.KHOAI.centro.x, L.KHOAI.centro.y),
  tagore: mira({ x: L.LUGAR_TAGORE.x, y: L.LUGAR_TAGORE.y, alto: 0 }, L.KHOAI.centro.x, L.KHOAI.centro.y),
  deposito: mira({ x: f3(L.DEPOSITO_SEMILLAS.x + 0.45), y: f3(L.DEPOSITO_SEMILLAS.y + 0.35), alto: 0 }, L.DEPOSITO_SEMILLAS.x, L.DEPOSITO_SEMILLAS.y),
  baul: { x: L.BAUL.x, y: L.BAUL.y, alto: 0, toque: { x: f3(L.BAUL.x - 0.07), y: f3(L.BAUL.y + 0.25), alto: 0.45 } },
};
/* los sitios de las maquetas, en baldosas del tablero (el templo abierto y la sala de arte) */
import { SITIOS_TEMPLO as ST_, SITIOS_ARTE as SA_ } from './maquetas.js';
SITIOS.temploAbierto = ST_.map(p => ({ x: f3(MAQUETAS.templo.x + p.x), y: f3(MAQUETAS.templo.z + p.z), alto: f3(MAQUETAS.templo.y + p.alto), mira: { x: f3(MAQUETAS.templo.x + p.mira[0]), y: f3(MAQUETAS.templo.z + p.mira[1]) }, sentado: true, asiento: 0 }));
SITIOS.salaArte = SA_.map(p => { const q = enSaber('taller', p.x, p.z), m = enSaber('taller', p.mira[0], p.mira[1]); return { x: q.x, y: q.y, alto: 0.07, mira: m, sentado: !!p.sentado, asiento: p.asiento || 0, puesto: p.puesto }; });

/* ============================================================
   LA GENTE DE SANTINIKETAN
   ============================================================ */
/* las opciones de crearPersona de cada uno (tipos de comun.js y los cinco con nombre de feria.js) */
const NOMBRADOS = {
  tagore: () => ({ ...opcionesGente('tagore'), titulo: 'Rabindranath Tagore', texto: 'Poeta, terrateniente y fundador de la escuela de Santiniketan (1901). Premio Nobel de Literatura en 1913.' }),
  pratima: () => ({ ...opcionesGente('maestra'), colorRopa: '#f6f1e2', chal: '#a3303a', pelo: 'moño', piel: 1, titulo: 'Pratima Devi', texto: 'La nuera de Tagore: encabezó la danza de la escuela y trabajó con los artesanos de Sriniketan.' }),
  gandhi: () => ({ ...opcionesGente('maestro'), colorRopa: SN.khadi, orla: '#d8cfb8', chal: '#efe8d6', pelo: 'corto', colorPelo: '#3a3530', barba: false, piel: 2, turbante: '#f3eee0', cola: false, titulo: 'Mohandas Gandhi, marzo de 1915', texto: 'Visitó Santiniketan del 6 al 11 de marzo de 1915; su gente de Phoenix ya vivía allí.' }),
  elmhirst: () => ({ ...opcionesGente('maestro'), ropa: 'traje', colorRopa: '#6e6048', orla: '#54483a', chal: false, pantalon: '#58503e', sombrero: 'ala', colorSombrero: '#cfc4a0', piel: 0, pelo: 'corto', colorPelo: '#6a5038', barba: false, zapato: '#4a3626', titulo: 'Leonard Elmhirst', texto: 'Agrónomo inglés; desde 1921 dirigió Sriniketan, la granja y el taller al lado de la escuela.' }),
  baul: () => ({ ...opcionesGente('baul'), turbante: '#d9792a', cola: true, barba: '#2a2522', collar: '#7a3a22', piel: 2, titulo: 'El baul', texto: 'Cantor errante de Birbhum: no pasó por la escuela, su saber va de gurú a discípulo.' }),
  visitante: s => ({ ...opcionesGente('maestro', s), ropa: 'traje', colorRopa: ['#5a5a62', '#6e6048', '#3e3a36'][s % 3], chal: false, pantalon: '#4a4644', sombrero: s % 2 ? 'ala' : null, colorSombrero: '#cfc4a0', piel: s % 2 ? 0 : 1, barba: s % 3 === 0 ? '#5a4a3a' : false }),
};
export function aPersona(op = {}) {
  const { tipo = 'nino', semilla = 0, escala, cantaro, pose, e, ...resto } = op;
  const base = NOMBRADOS[tipo] ? NOMBRADOS[tipo](semilla) : opcionesGente(tipo, semilla);
  return { ...base, ...resto };
}
/* para mo.persona / crearPersona del juego: las opciones aplanadas (op.escala, op.cantaro y op.pose quedan para la época) */
export const opcionesJuegoSn = op => aPersona(op);
/* lo que la persona del juego lleva de más según quién es: la barba y la melena de Tagore (y su altura), los anteojos y el
   bastón de Gandhi, la ektara del baul (sentado: { sentado: true }) y el cántaro de los que riegan (op.cantaro) */
function enCabeza(K, p, geo, color, x, y, z, esc = [1, 1, 1], rot = [0, 0, 0]) { const m = K.malla(geo, color, O(0.002)); m.position.set(x, y, z); m.scale.set(...esc); m.rotation.set(...rot); p.cabeza.add(m); return m; }
export function decorar(K, p, op = {}) {
  if (!p || !p.cabeza) return p;
  const tipo = op.tipo;
  if (tipo === 'tagore') {
    enCabeza(K, p, K.capsula(0.14, 0.42, 0.6), SN.canas, 0, -0.4, 0.1, [1.1, 1, 0.8], [0.12, 0, 0]);
    enCabeza(K, p, K.capsula(0.07, 0.2, 0.6), SN.canas, 0.16, -0.12, -0.05, [0.9, 1, 0.9], [0, 0, 0.1]);
    enCabeza(K, p, K.capsula(0.07, 0.2, 0.6), SN.canas, -0.16, -0.12, -0.05, [0.9, 1, 0.9], [0, 0, -0.1]);
    p.obj.scale.multiplyScalar(1.07);
  } else if (tipo === 'gandhi') {
    for (const s of [-1, 1]) { const t = K.malla(K.toro(0.052, 0.008, PI * 2, 0.5), '#2a2420', { sinTinta: true }); t.position.set(s * 0.082, 0.025, 0.2); p.cabeza.add(t); }
    const pu = K.malla(K.caja(0.05, 0.008, 0.008), '#2a2420', { sinTinta: true }); pu.position.set(0, 0.03, 0.205); p.cabeza.add(pu);
    const b = new THREE.Group(), v = K.malla(K.cilindro(0.012, 0.014, 0.78, 5), '#8a6a4a', { sinTinta: true }); v.position.y = -0.18; b.add(v); p.sostener(b, 'D');
    p.obj.scale.multiplyScalar(0.96);
  } else if (tipo === 'baul') {
    const e = ektara(K); e.position.set(-0.07, op.sentado ? 0.2 : 0.46, 0.2); e.rotation.set(0.12, 0, 0.18); e.scale.setScalar(1.3); p.obj.add(e);
  }
  if (op.cantaro) conCantaro(K, p);
  return p;
}
/* EL CÁNTARO de barro (kalshi) del riego: panza redonda, cuello y boca; en la cabeza de quien lo lleva */
export function cantaro(K) {
  const g = new THREE.Group();
  const pz = K.malla(K.esfera(0.085, 0.6), SN.ladrillo, O(0.0015)); pz.scale.set(1, 0.85, 1); pz.position.y = 0.07; g.add(pz);
  pon(g, K.malla(K.cilindro(0.035, 0.045, 0.05, 8), SN.ladrilloD, O(0.0012)), 0, 0.15, 0);
  pon(g, K.malla(K.cilindro(0.05, 0.04, 0.02, 8), SN.ladrillo, O(0.0012)), 0, 0.18, 0);
  return g;
}
export function conCantaro(K, p) { if (!p || !p.cabeza) return null; const c = cantaro(K); c.position.set(0, 0.13, 0); p.cabeza.add(c); return c; }
/* la persona para la hoja y las maquetas: las de nombre con sus extras (feria.js); las demás, gente() de comun.js */
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'nino', semilla = 0, pose = 'quieto', e = {}, cantaro: conC = false, escala } = op;
  const extra = { semilla, pose, e };
  let o;
  if (tipo === 'tagore') o = tagoreHoja(K, x, z, rot, extra);
  else if (tipo === 'pratima') o = pratimaHoja(K, x, z, rot, extra);
  else if (tipo === 'gandhi') o = gandhiHoja(K, x, z, rot, extra);
  else if (tipo === 'elmhirst') o = elmhirstHoja(K, x, z, rot, extra);
  else if (tipo === 'baul') o = baulHoja(K, x, z, rot, { ...extra, sentado: !!op.sentado });
  else if (tipo === 'visitante') o = genteSn(K, x, z, rot, { ...NOMBRADOS.visitante(semilla), tipo: 'maestro', semilla, pose, e });
  else o = genteSn(K, x, z, rot, { tipo, semilla, pose, e });
  if (conC) conCantaro(K, o.userData.persona);
  if (escala) o.scale.multiplyScalar(escala);
  return o;
}
export const TAGORE = { tipo: 'tagore' };           // Rabindranath Tagore, hacia 1922 (61 años): túnica oscura, barba y melena blancas
export const PRATIMA = { tipo: 'pratima' };         // Pratima Devi, la consejera: sari blanco de borde rojo
export const GANDHI = { tipo: 'gandhi' };           // Gandhi en marzo de 1915, con el atuendo de Kathiawar
export const ELMHIRST = { tipo: 'elmhirst' };       // Leonard Elmhirst, el agrónomo de Sriniketan (1921)
export const BAUL = { tipo: 'baul' };               // el baul del secreto (sentado: { tipo: 'baul', sentado: true })
export const nino = (k, extra = {}) => ({ tipo: 'nino', semilla: k, ...extra });        // kurta blanca o amarilla y dhoti
export const nina = (k, extra = {}) => ({ tipo: 'nina', semilla: k, ...extra });        // sari con el extremo al hombro, trenza
export const maestro = (k, extra = {}) => ({ tipo: 'maestro', semilla: k, ...extra });  // dhoti y kurta blancos, chal ocre
export const maestra = (k, extra = {}) => ({ tipo: 'maestra', semilla: k, ...extra });  // sari blanco de borde rojo
export const aldeano = (k, extra = {}) => ({ tipo: 'aldeano', semilla: k, ...extra });  // el vecino santal de Surul
export const aldeana = (k, extra = {}) => ({ tipo: 'aldeana', semilla: k, ...extra });
export const visitante = (k, extra = {}) => ({ tipo: 'visitante', semilla: k, ...extra }); // los maestros de afuera (Lévi, Kramrisch, Bake): traje y sombrero

/* ============================================================
   LA KHOAI VIVA: la grilla del gesto, hoyo por hoyo
   khoaiViva(K, { xy, suelo }) → Group (userData.vivo: no se funde), ya en coordenadas del tablero: la época lo agrega en el
   origen. xy(i) da el centro de cada hoyo (por defecto hoyoXY de lugares.js, el espejo del motor). suelo: las losas de tierra
   labrada de cada celda y los caminitos entre ellas (el estilo C de la hoja). Por defecto false: en el juego los caminitos y el
   suelo de la khoai los pone valle.js; aquí va solo lo de cada hoyo (la hoja de etapas lo pide con true).
   actualizar(hoyos, estacion, t, op) cada cuadro:
     hoyos: S.hoyosSn (16: null o { p: 'arbol' | 'bancal', e, lluvia, riego }); estacion: lo que devuelve estacion() del motor
     ({ i, k }) o un número fraccionario (i + avance); t: el reloj de la animación (tFrame); op: { disponibles (12 o 16; por
     defecto hoyosDisponiblesSn()), kunja (la regla de Tagore activa; por defecto kunjaActivo()), corros (false de noche: los
     corros se van a dormir) }.
   Lo que dibuja: el hoyo vacío (la tierra removida con su estaca y su cinta), el árbol que CRECE de forma continua con la edad
   (la altura sigue una curva suave; al pasar de brote a joven y de joven a grande cambia el modelo a la misma altura y la
   diferencia se cubre en un segundo), con el cesto de bambú del brote; UN CORRO sentado bajo cada árbol joven (medio corro:
   tres niños) o grande (seis), con su maestro de frente; los que riegan dejan el corro (dos niños menos) y en su hoyo quedan
   el cántaro y la tierra mojada; el KUNJA: con tres o más grandes que se tocan, la sombra verde continua en el suelo y, con la
   regla de Tagore, los banderines de tela entre los troncos, la lámpara y los niños del kunja que cantan dando palmas; el
   bancal sembrado, creciendo (las matas suben con la edad) y listo (h.e >= COSECHA_MIN_SN: las espigas, los frutos y el
   canasto); el bancal a la sombra (pálido y ralo, con la mancha de la copa hacia el árbol que lo tapa).
   LAS SEIS ESTACIONES: las copas en el calor polvorientas, en las lluvias de un verde intenso, en el otoño frescas (y el chhatim
   en flor), en el rocío amarillean, en el frío se ponen ocres y en la primavera vuelven claras con las flores del sal y del
   mango; los bancales: en las lluvias, el arrozal anegado; en el frío, las motas blancas del algodón.
   EL COSTO: cada árbol es una malla de madera y una de hojas (colores por vértice, la geometría compartida por especie y etapa:
   el cambio de estación reescribe los colores de las ~18 geometrías, no de cada árbol); los niños de los corros son mallas
   instanciadas horneadas en su pose (una llamada por variante para los 16 hoyos); solo los maestros son personas animadas.
   ============================================================ */
const ESPECIES = ['chhatim', 'mango', 'sal'];
const ALTO_MODELO = { chhatim: [0.42, 1.5, 3.4], mango: [0.36, 1.1, 2.4], sal: [0.44, 1.6, 3.3] };   // los de arbol() de comun.js, a escala 1
const ALTO_FINAL = { chhatim: 2.75, mango: 2.2, sal: 2.8 };                                          // la altura de un grande ya hecho, en la khoai
const HOJAS = { [SN.chhatimD]: 1, [SN.chhatim]: 1, [SN.chhatimL]: 1, '#6a9a54': 1, '#79a85e': 1, [SN.mango]: 1, [SN.mangoD]: 1, [SN.mangoL]: 1, [SN.mangoNuevo]: 3, [SN.salD]: 1, [SN.sal]: 1, [SN.salL]: 1, '#9cc068': 1 };
const CULTIVO = { '#76ae46': 1, '#8cc255': 1, '#5e9a3e': 1, '#7bb34a': 1, '#b9c27a': 1, '#c7c885': 1, '#8fbf5a': 1 };
const TIERRA_BANCAL = { [SN.corte1]: 2, [SN.lateritaD]: 2, [SN.lateritaL]: 2, '#a86a4a': 2, '#bf7e58': 2 };
/* cómo tiñe cada estación (calor, lluvias, otoño, rocío, frío, primavera): [hacia qué color, cuánto] */
const TINTE = {
  1: [['#b9b07c', 0.3], ['#2c7e34', 0.32], ['#4f8a45', 0.06], ['#9aa04e', 0.2], ['#bf8a3a', 0.5], ['#a4cf5e', 0.25]],   // las copas
  3: [['#b88a5a', 0.2], ['#5a8a3a', 0.45], ['#7a9a4a', 0.4], ['#a88a4a', 0.2], ['#a8653f', 0.1], ['#c2783e', 0.15]],   // los brotes nuevos del mango
  2: [['#e0a676', 0.18], ['#6e8e90', 0.42], ['#8a5e40', 0.14], [null, 0], ['#c88a5a', 0.1], [null, 0]],                // la tierra del bancal (anegada en las lluvias)
  4: [['#c8c27e', 0.35], ['#3f9a3c', 0.3], ['#9ab64e', 0.12], ['#c4b45a', 0.28], ['#aab86a', 0.15], ['#b4cf6a', 0.2]],  // las matas de los bancales
};
const ESPIGA = ['#e2b444', '#a9cf5e', '#e3c04a', '#e6bd48', '#f4f0e6', '#e8be3e'];   // lo que madura: el arroz de las lluvias (verde), del otoño (dorado), el algodón del frío
const FRUTO = ['#d9532f', '#d9532f', '#e0a23a', '#d9532f', '#d9532f', '#e0703a'];
const FLOR = { chhatim: [2, 3], sal: [5], mango: [4, 5] };   // el chhatim florece en otoño; el mango a fines del frío; el sal y el mango, en primavera
const FLOR_COLOR = { chhatim: SN.chhatimFlor, sal: SN.salFlor, mango: '#f0d77a' };

function estNorm(est) {
  if (est == null) { if (typeof estacion === 'function') est = estacion(); else return { i: 0, k: 0 }; }
  if (typeof est === 'number') { const N = 6, i = ((Math.floor(est) % N) + N) % N, f = est - Math.floor(est); return { i, k: f > 0.85 ? (f - 0.85) / 0.15 : 0 }; }
  return { i: ((est.i ?? 0) % 6 + 6) % 6, k: est.k ?? 0 };
}
/* una geometría con colores por vértice hecha de todas las mallas quietas de obj (sin las instanciadas ni las de mapa), con el
   color base y la clase de cada vértice guardados para poder reteñirla (clase: 0 fija, 1 hoja, 2 tierra, 3 brote nuevo, 4 mata) */
function hornearVC(obj, clase = () => 0) {
  obj.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), m = new THREE.Matrix4(), geos = [], ks = [], resto = [];
  obj.traverse(h => {
    if (h === obj || h.userData.tinta) return;
    if (h.isInstancedMesh) { resto.push(h); return; }
    if (!h.isMesh) return;
    if (!h.visible || !h.material || Array.isArray(h.material) || h.material.transparent || h.material.map || h.material.vertexColors) { resto.push(h); return; }
    const g = h.geometry.index ? h.geometry.toNonIndexed() : h.geometry.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    g.applyMatrix4(m.multiplyMatrices(inv, h.matrixWorld));
    const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), c = h.material.color, k = clase('#' + c.getHexString());
    for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); geos.push(g); ks.push(new Uint8Array(n).fill(k));
  });
  if (!geos.length) return { geo: null, resto };
  const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose());
  const kk = new Uint8Array(geo.getAttribute('position').count); let o = 0; for (const a of ks) { kk.set(a, o); o += a.length; }
  geo.userData = { propia: true, base: geo.getAttribute('color').array.slice(), clase: kk, tinte: kk.some(v => v) };
  return { geo, resto };
}
/* retiñe una geometría horneada para la estación E */
const _c = new THREE.Color(), _t = new THREE.Color(), _n = new THREE.Color();
function teñir(geo, E) {
  if (!geo || !geo.userData.tinte) return;
  const col = geo.getAttribute('color'), a = col.array, b = geo.userData.base, k = geo.userData.clase, sig = (E.i + 1) % 6;
  const mezcla = (cls, i, out) => { const [hx, f] = TINTE[cls][i]; if (!hx || !f) return out; _t.set(hx); return out.lerp(_t, f); };
  for (let v = 0; v < k.length; v++) {
    const cls = k[v]; if (!cls || !TINTE[cls]) continue;
    _c.setRGB(b[v * 3], b[v * 3 + 1], b[v * 3 + 2]); mezcla(cls, E.i, _c);
    if (E.k > 0) { _n.setRGB(b[v * 3], b[v * 3 + 1], b[v * 3 + 2]); mezcla(cls, sig, _n); _c.lerp(_n, E.k); }
    a[v * 3] = _c.r; a[v * 3 + 1] = _c.g; a[v * 3 + 2] = _c.b;
  }
  col.needsUpdate = true;
}
/* copia una malla instanciada (comparte geometría y material; la matriz de cada instancia se copia) con su casco de tinta */
function clonarInst(h, mat = h.material) {
  const o = new THREE.InstancedMesh(h.geometry, mat, h.count); o.instanceMatrix.array.set(h.instanceMatrix.array.subarray(0, h.count * 16)); o.count = h.count; o.instanceMatrix.needsUpdate = true;
  o.castShadow = h.castShadow; o.receiveShadow = h.receiveShadow; o.position.copy(h.position); o.quaternion.copy(h.quaternion); o.scale.copy(h.scale);
  if (h.userData.casco) { const c = new THREE.InstancedMesh(h.userData.casco.geometry, h.userData.casco.material, h.count); c.instanceMatrix = o.instanceMatrix; c.count = h.count; c.raycast = () => {}; c.frustumCulled = false; c.userData.tinta = true; o.userData.casco = c; o.add(c); }
  o.frustumCulled = false; o.userData.cultivo = h.userData.cultivo; o.userData.flor = h.userData.flor; o.userData.espiga = h.userData.espiga; o.userData.fruto = h.userData.fruto;
  return o;
}

/* LOS NIÑOS HORNEADOS: una persona de crearPersona puesta en su pose, con la piel horneada en una geometría quieta (colores por
   vértice, el mismo material de la gente), para instanciarla en todos los corros */
const NINOS = new WeakMap();
if (!POSES.snPalmasSuelo) POSES.snPalmasSuelo = (o, t, e, sc) => { const y = POSES.suelo(o, t, e, sc), c = e.palma ?? 0; o['bI.x'] = o['bD.x'] = -1.15; o['bI.z'] = 0.12 + 0.38 * c; o['bD.z'] = -0.12 - 0.38 * c; o['cI.x'] = o['cD.x'] = -1.0; o['ca.x'] = -0.12; return y; };
function hornearPersona(K, op, pose, e = {}) {
  const p = crearPersona(K, op);
  p.anim(0.6, { pose, instantaneo: true, ...e });
  p.obj.updateMatrixWorld(true);
  let malla = null; p.obj.traverse(o => { if (o.isSkinnedMesh && !o.userData.tinta && !malla) malla = o; });
  malla.skeleton.update();
  const geo = malla.geometry, pos = geo.getAttribute('position'), nor = geo.getAttribute('normal'), col = geo.getAttribute('color'), si = geo.getAttribute('skinIndex');
  const inv = new THREE.Matrix4().copy(p.obj.matrixWorld).invert(), bm = malla.skeleton.boneMatrices, nb = malla.skeleton.bones.length;
  const Ms = [], Ns = [];
  for (let b = 0; b < nb; b++) { const M = new THREE.Matrix4().fromArray(bm, b * 16); M.premultiply(inv).multiply(malla.bindMatrix); Ms.push(M); Ns.push(new THREE.Matrix3().getNormalMatrix(M)); }
  const n = pos.count, P = new Float32Array(n * 3), N = new Float32Array(n * 3), v = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const b = si.getX(i); v.fromBufferAttribute(pos, i).applyMatrix4(Ms[b]); w.fromBufferAttribute(nor, i).applyMatrix3(Ns[b]).normalize(); P.set([v.x, v.y, v.z], i * 3); N.set([w.x, w.y, w.z], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(col.array.slice(), 3));
  if (geo.index) g.setIndex(geo.index.clone());
  g.userData.propia = true;
  geo.dispose();
  return g;
}
function ninosHorneados(K) {
  let r = NINOS.get(K); if (r) return r;
  r = { suelo: [], palma: [[], []] };
  for (let s = 0; s < 6; s++) r.suelo.push(hornearPersona(K, opcionesGente(s % 2 ? 'nina' : 'nino', 3 + s * 7), 'suelo'));
  for (let s = 0; s < 4; s++) for (let f = 0; f < 2; f++) r.palma[f].push(hornearPersona(K, opcionesGente(s % 2 ? 'nina' : 'nino', 40 + s * 5), 'snPalmasSuelo', { palma: f }));
  NINOS.set(K, r);
  return r;
}

export function khoaiViva(K, { xy = L.hoyoXY, suelo = false } = {}) {
  const raiz = new THREE.Group(); raiz.name = 'khoai-viva'; raiz.userData.vivo = true;
  const MAT_VC = K.mat('#ffffff', { vertexColors: true });
  const N = 16, P = Array.from({ length: N }, (_, i) => xy(i));
  const pasoDe = i => i >= 12 ? L.SURUL.paso : L.KHOAI.paso;
  const geos = [];                       // las geometrías horneadas de esta khoai (para reteñirlas)
  const protos = new Map();
  const regMat = new Map();              // los materiales propios de lo instanciado (flores, matas, espigas), por clave
  const matDe = (clave, base) => { if (!regMat.has(clave)) { const m = base.clone(); m.userData.base = base.color.clone(); regMat.set(clave, m); } return regMat.get(clave); };

  /* --- el suelo: las losas de cada celda y los caminitos de tierra apisonada (khoai) --- */
  const sueloK = new THREE.Group(), sueloS = new THREE.Group(); raiz.add(sueloK, sueloS);
  if (suelo) {
    for (let i = 0; i < N; i++) { const p = P[i], ps = pasoDe(i); bx(i < 12 ? sueloK : sueloS, K, ps - 0.22, 0.03, ps - 0.22, SN.lateritaD, p.x, 0.012, p.y, { grosor: 0.004, sombra: false }); }
    const Kh = L.KHOAI, x0 = Kh.x0 - Kh.paso / 2, z0 = Kh.y0 - Kh.paso / 2, W = 4 * Kh.paso, D = 3 * Kh.paso;
    for (let c = 0; c <= 4; c++) bx(sueloK, K, 0.22, 0.02, D + 0.22, SN.arena, x0 + c * Kh.paso, 0.011, z0 + D / 2, { grosor: 0.003, sombra: false });
    for (let f = 0; f <= 3; f++) bx(sueloK, K, W + 0.22, 0.02, 0.22, SN.arena, x0 + W / 2, 0.011, z0 + f * Kh.paso, { grosor: 0.003, sombra: false });
    const Su = L.SURUL; bx(sueloS, K, 4 * Su.paso + 0.2, 0.018, 0.2, SN.arena, Su.x0 + 1.5 * Su.paso, 0.01, Su.y - Su.paso / 2, { grosor: 0.003, sombra: false });
    bx(sueloS, K, 4 * Su.paso + 0.2, 0.018, 0.2, SN.arena, Su.x0 + 1.5 * Su.paso, 0.01, Su.y + Su.paso / 2, { grosor: 0.003, sombra: false });
    fundir(K, sueloK, 0.004); fundir(K, sueloS, 0.004);
  }

  /* --- los prototipos (horneados una vez por khoai; los hoyos comparten su geometría) --- */
  const malla = (geo, grosor) => K.malla(geo, MAT_VC, { grosor });
  let sucio = false;   // algo nuevo (un prototipo, un material) que todavía no tiene los colores de la estación
  function proto(clave, crear) { if (!protos.has(clave)) { protos.set(clave, crear()); sucio = true; } return protos.get(clave); }
  function protoArbol(esp, et, v) {
    return proto(`a-${esp}-${et}-${v}`, () => {
      const a = arbol(K, esp, ['reto', 'joven', 'grande'][et], { semilla: 11 + v * 17 + et * 3 + ESPECIES.indexOf(esp) * 5, escala: 1, flor: true, protector: false });
      a.rotation.y = 0; a.updateMatrixWorld(true);
      const madera = new THREE.Group(), hojas = new THREE.Group(), flores = [];
      [...a.children].forEach(h => { if (h.isInstancedMesh) flores.push(h); else if (h.isMesh && HOJAS['#' + h.material.color.getHexString()]) hojas.add(h); else madera.add(h); });
      const gm = hornearVC(madera).geo, gh = hornearVC(hojas, hx => HOJAS[hx] || 1).geo;
      if (gh) geos.push(gh);
      return { gm, gh, flores: flores.map(f => ({ f, mat: matDe('flor-' + esp, f.material) })), alto: ALTO_MODELO[esp][et], gr: [0.004, 0.005, 0.006][et] };
    });
  }
  const protoCesto = () => proto('cesto', () => { const c = cesto(K, { r: 0.2, h: 0.72 }); return { geo: hornearVC(c).geo }; });
  const protoAlcorque = ps => proto('alc-' + ps, () => {
    const g = new THREE.Group(), r = 0.36 * Math.min(1, ps / 2), n = 12;
    pon(g, K.malla(K.cilindro(r * 1.05, r * 1.15, 0.03, 14), SN.lateritaS, O(0.003)), 0, 0.03, 0);
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2, b = K.malla(K.caja(0.2 * r / 0.36, 0.12, 0.11 * r / 0.36), i % 2 ? '#f0dcb8' : '#dcc096', O(0.004)); b.position.set(Math.cos(a) * r * 1.25, 0.06, Math.sin(a) * r * 1.25); b.rotation.y = -a + PI / 2; g.add(b); }
    return { geo: hornearVC(g).geo };
  });
  const protoVacio = ps => proto('vacio-' + ps, () => { const h = hoyoHoja(K, 'vacio', { estilo: 'C' }); h.scale.setScalar(Math.min(1, ps / 2)); const w = new THREE.Group(); w.add(h); return { geo: hornearVC(w).geo }; });
  function protoBancal(est, sombra, ps) {
    return proto(`b-${est}-${sombra}-${ps}`, () => {
      const b = bancalHoja(K, est, { sombra, estilo: 'C', semilla: 3 + (est === 'listo' ? 4 : 0) });
      [...b.children].filter(o => o.isMesh && !o.isInstancedMesh && o.material && o.material.transparent).forEach(o => b.remove(o));   // la mancha de sombra va aparte, hacia el árbol
      const es = ps / 2.1; b.scale.setScalar(es); const w = new THREE.Group(); w.add(b);
      const { geo, resto } = hornearVC(w, hx => TIERRA_BANCAL[hx] || 0);
      if (geo) geos.push(geo);
      const inst = resto.filter(h => h.isInstancedMesh).map(h => {
        const hx = '#' + h.material.color.getHexString(), cl = CULTIVO[hx] ? 'cultivo' : hx === '#e8be3e' ? 'espiga' : hx === '#d9532f' ? 'fruto' : null;
        const mat = cl ? matDe(cl + hx, h.material) : h.material;
        const o = clonarInst(h, mat); o.userData[cl || 'otro'] = true; o.userData.esc = es;
        o.position.multiplyScalar(es); o.scale.multiplyScalar(es);
        return o;
      });
      return { geo, inst };
    });
  }

  /* --- los hoyos --- */
  const slots = P.map((p, i) => ({ i, x: p.x, z: p.y, ps: pasoDe(i), g: null, clave: '', ry: (h3(i, 3, 7) - 0.5) * 1.4, esp: ESPECIES[Math.floor(h3(i, 5, 2) * 2.999)], v: i % 2, altura: 0, nace: -1, cache: new Map(), arbol: null, cultivo: [] }));
  const vista = new THREE.Group(); raiz.add(vista);
  function armar(s, clave, h) {
    if (s.cache.has(clave)) return s.cache.get(clave);
    const g = new THREE.Group(); g.position.set(s.x, 0, s.z); const info = { g, arbol: null, cultivo: [], flores: [] };
    const k0 = Math.min(1, s.ps / 2);
    if (clave === 'vacio') g.add(malla(protoVacio(s.ps).geo, 0.004));
    else if (clave[0] === 'a') {
      const et = +clave[1], pr = protoArbol(s.esp, et, s.v);
      g.add(malla(protoAlcorque(s.ps).geo, 0.004));
      const t = new THREE.Group(); t.position.set(0, 0, -0.3 * k0); t.rotation.y = s.ry;
      if (pr.gm) t.add(malla(pr.gm, pr.gr)); if (pr.gh) t.add(malla(pr.gh, pr.gr));
      for (const { f, mat } of pr.flores) { const o = clonarInst(f, mat); o.userData.flor = s.esp; t.add(o); info.flores.push(o); }
      g.add(t); info.arbol = t; info.alto = pr.alto;
      if (et === 0) { const c = malla(protoCesto().geo, 0.003); c.position.set(0, 0, -0.3 * k0); c.scale.setScalar(k0); g.add(c); }
    } else {
      const [, est, sm] = clave.split('-'), pr = protoBancal(est, sm === 's', s.ps);
      if (pr.geo) g.add(malla(pr.geo, 0.004));
      for (const o of pr.inst) { const c = clonarInst(o, o.material); c.position.copy(o.position); c.scale.copy(o.scale); c.userData.esc = o.userData.esc; g.add(c); if (o.userData.cultivo) info.cultivo.push(c); }
    }
    s.cache.set(clave, info); vista.add(g); g.visible = false;
    return info;
  }

  /* --- los corros, el kunja, la sombra y el riego: mallas instanciadas compartidas por los 16 hoyos --- */
  const NH = ninosHorneados(K), CAP = N * 6;
  const instVC = (geo, n, grosor = 0.018) => { const m = K.instancias(geo, '#ffffff', n, { vertexColors: true, grosor }); m.count = 0; m.frustumCulled = false; if (m.userData.casco) m.userData.casco.count = 0; raiz.add(m); return m; };
  const ninosSuelo = NH.suelo.map(gg => instVC(gg, CAP)), ninosPalma = NH.palma.map(par => par.map(gg => instVC(gg, CAP)));
  const inst = (geo, color, n, o = {}) => { const m = K.instancias(geo, color, n, o); m.count = 0; m.frustumCulled = false; if (m.userData.casco) m.userData.casco.count = 0; raiz.add(m); return m; };
  const esteras = inst(K.caja(0.3, 0.012, 0.24), SN.estera, CAP, { grosor: 0.0015 });
  const asientos = inst(K.caja(0.34, 0.1, 0.28), SN.marmolD, N, { grosor: 0.002 });
  const sombraK = inst(K.cilindro(1, 1, 0.01, 24), '#7d9a52', N, { sinTinta: true, sombra: false }), bordeK = inst(K.cilindro(1, 1, 0.008, 24), '#a3b363', N, { sinTinta: true, sombra: false });
  const banderas = inst(K.cono(0.07, 0.17, 3), '#ffffff', 26 * 6, { sinTinta: true, sombra: false }), cuerdas = inst(K.cilindro(0.006, 0.006, 1, 3), SN.bambuD, 26, { sinTinta: true, sombra: false });
  const lamparas = inst(K.cilindro(0.08, 0.055, 0.12, 8), SN.ladrillo, 8, { grosor: 0.002 }), fuegos = inst(K.esfera(0.05, 0.4), SN.luz, 8, { sinTinta: true, emissive: '#ffb040', emissiveIntensity: 1.5 });
  const mojado = inst(K.cilindro(1, 1, 0.006, 16), '#9a5236', N, { sinTinta: true, sombra: false });
  const cantPanza = inst(K.esfera(0.085, 0.6), SN.ladrillo, N, { grosor: 0.0015 }), cantCuello = inst(K.cilindro(0.035, 0.048, 0.07, 8), SN.ladrilloD, N, { grosor: 0.0012 });
  const matSombra = new THREE.MeshBasicMaterial({ color: '#2a1a2e', transparent: true, opacity: 0.3, depthWrite: false });
  const sombras = new THREE.InstancedMesh(propia(new THREE.CircleGeometry(1, 24).rotateX(-PI / 2)), matSombra, N); sombras.count = 0; sombras.renderOrder = 3; sombras.frustumCulled = false; raiz.add(sombras);
  const COL_BAND = [SN.basanti, SN.rojoSari, '#fbf8f1', SN.azul, SN.azafran].map(c => new THREE.Color(c));
  const maestros = [];   // personas animadas, una por aula, reusadas
  const maestroDe = j => { while (maestros.length <= j) { const k = maestros.length, o = genteSn(K, 0, 0, 0, { tipo: k % 3 === 2 ? 'maestra' : 'maestro', semilla: 5 + k * 3, pose: 'narrarSentada', e: { asiento: 0.1 } }); o.visible = false; raiz.add(o); maestros.push(o); } return maestros[j]; };

  /* --- las reglas (las mismas del motor, sobre el arreglo que llega: así sirve sin el motor, en la hoja) --- */
  const vecinos = i => { if (i >= 12) return [i - 1, i + 1].filter(j => j >= 12 && j < 16); const c = i % 4, f = Math.floor(i / 4), r = []; if (c > 0) r.push(i - 1); if (c < 3) r.push(i + 1); if (f > 0) r.push(i - 4); if (f < 2) r.push(i + 4); return r; };
  const etapaArbol = h => !h || h.p !== 'arbol' ? -1 : h.e >= MOTOR.grande ? 2 : h.e >= MOTOR.joven ? 1 : 0;
  function kunjas(et) { const vis = new Set(), gr = []; for (let i = 0; i < N; i++) { if (vis.has(i) || et[i] !== 2) continue; const g = [], pila = [i]; vis.add(i); while (pila.length) { const k = pila.pop(); g.push(k); for (const j of vecinos(k)) if (!vis.has(j) && et[j] === 2) { vis.add(j); pila.push(j); } } if (g.length >= 3) gr.push(g); } return gr; }
  /* la altura del árbol con la edad: una curva suave (de ~17 % a la altura final) */
  const alturaDe = (esp, e, ps) => ALTO_FINAL[esp] * (ps < 2 ? 0.8 : 1) * (1 - 0.83 * Math.exp(-Math.max(0, e) / 170));

  const o3 = new THREE.Object3D(), ARRIBA = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
  let E0 = null, tPrev = null;
  function estacionar(E) {
    for (const g of geos) teñir(g, E);
    const sig = (E.i + 1) % 6;
    for (const [clave, m] of regMat) {
      const b = m.userData.base;
      if (clave.startsWith('flor-')) { const esp = clave.slice(5), on = FLOR[esp].includes(E.k > 0.5 ? sig : E.i); m.visible = on; m.color.set(FLOR_COLOR[esp]); continue; }
      if (clave.startsWith('cultivo')) { const [h1, f1] = TINTE[4][E.i], [h2, f2] = TINTE[4][sig]; _c.copy(b).lerp(_t.set(h1), f1); if (E.k > 0) _c.lerp(_n.copy(b).lerp(_t.set(h2), f2), E.k); m.color.copy(_c); continue; }
      if (clave.startsWith('espiga')) { m.color.set(ESPIGA[E.i]); if (E.k > 0) m.color.lerp(_t.set(ESPIGA[sig]), E.k); continue; }
      if (clave.startsWith('fruto')) { m.color.set(FRUTO[E.i]); continue; }
    }
  }
  function poner(m, idx, x, y, z, ry, sx = 1, sy = sx, sz = sx, rx = 0) { o3.position.set(x, y, z); o3.rotation.set(rx, ry, 0); o3.scale.set(sx, sy, sz); o3.updateMatrix(); m.setMatrixAt(idx, o3.matrix); }
  function cerrar(m, n) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (m.userData.casco) m.userData.casco.count = n; }

  raiz.userData.actualizar = raiz.actualizar = (hoyos = [], est, t = 0, op = {}) => {
    const dt = tPrev === null ? 1 : Math.min(0.25, Math.max(0, t - tPrev)); tPrev = t;
    const E = estNorm(est);
    if (!E0 || E0.i !== E.i || Math.abs(E0.k - E.k) > 0.02) { estacionar(E); E0 = E; }
    const disp = op.disponibles ?? (typeof hoyosDisponiblesSn === 'function' ? hoyosDisponiblesSn() : hoyos.some((h, i) => i >= 12 && h) ? 16 : 12);
    const kOn = op.kunja ?? (typeof kunjaActivo === 'function' ? kunjaActivo() : true);
    const conCorros = op.corros !== false;
    sueloS.visible = disp > 12;
    const et = Array.from({ length: N }, (_, i) => i < disp ? etapaArbol(hoyos[i]) : -1);
    const sombra = i => vecinos(i).some(j => et[j] >= 1);
    const grupos = kunjas(et), enK = new Set(grupos.flat());
    const ahora = typeof performance !== 'undefined' ? performance.now() / 1000 : t;
    let nE = 0, nA = 0, nS = 0, nW = 0, nC = 0, nSom = 0, jM = 0;
    const nNS = ninosSuelo.map(() => 0), nNP = [[0, 0, 0, 0], [0, 0, 0, 0]];
    // el presupuesto: a lo más 48 niños sentados en toda la khoai (con 16 aulas, medio corro cada una: así el peor caso cuesta menos que la Exposición)
    const nAulas = conCorros ? et.filter(e => e >= 1).length : 0, tope = nAulas ? Math.max(3, Math.floor(48 / nAulas)) : 6;
    for (const s of slots) {
      const h = s.i < disp ? hoyos[s.i] : undefined;
      let clave = '';
      if (s.i < disp) clave = !h ? 'vacio' : h.p === 'arbol' ? 'a' + et[s.i] : 'b-' + (h.e < 8 ? 'sembrado' : h.e < MOTOR.cosecha ? 'creciendo' : 'listo') + '-' + (sombra(s.i) ? 's' : 'n');
      if (clave !== s.clave) {
        if (s.g) s.g.g.visible = false;
        const antes = s.clave; s.clave = clave; s.g = clave ? armar(s, clave, h) : null;
        if (s.g) { s.g.g.visible = true; if (!antes || antes === 'vacio' || !h || antes[0] !== clave[0]) s.nace = ahora; }
        if (!h || h.p !== 'arbol') s.altura = 0;
      }
      if (!s.g) continue;
      const k0 = Math.min(1, s.ps / 2), entra = s.nace < 0 ? 1 : Math.min(1, (ahora - s.nace) / 0.6), suave = entra * entra * (3 - 2 * entra);
      if (h && h.p === 'arbol') {
        const meta = alturaDe(s.esp, h.e, s.ps);
        if (!s.altura) s.altura = meta * 0.4;
        s.altura += (meta - s.altura) * Math.min(1, dt * 2.2);
        const e = et[s.i], sc = Math.min(e === 0 ? 3.2 : 9, s.altura / s.g.alto);
        s.g.arbol.scale.setScalar(sc * (0.25 + 0.75 * suave));
        // el corro: medio (joven) o entero (grande); los que riegan lo dejan
        if (conCorros && e >= 1) {
          let n = e === 2 ? 6 : 3; if (h.riego > 0) n = Math.max(1, n - 2); if (s.ps < 2) n = Math.min(n, 4); n = Math.min(n, tope);
          const canta = kOn && enK.has(s.i), r = (e === 2 ? 0.5 : 0.42) * Math.max(0.75, k0), cz = r * 0.95, tz = s.z - 0.06 * k0;
          const m = maestroDe(jM++); m.visible = true; m.position.set(s.x, 0, tz); m.rotation.y = 0;
          m.userData.persona.anim(t, { pose: canta ? 'palmasSentada' : 'narrarSentada', asiento: 0.1, dt });
          poner(asientos, nA++, s.x, 0.05, tz - 0.02, 0);
          for (let j = 0; j < n; j++) {
            const f = n > 1 ? j / (n - 1) : 0.5, abre = 0.7, ang = PI * (abre * 0.5) + f * PI * (2 - abre);
            const px = s.x + Math.sin(ang) * r * (1 + (h3(s.i, j) - 0.5) * 0.1), pz = tz + cz - Math.cos(ang) * r * (1 + (h3(j, s.i) - 0.5) * 0.1);
            const ry = mirar(px, pz, s.x, tz + cz * 0.35), fa = s.i * 1.7 + j * 2.3;
            poner(esteras, nE++, px, 0.006, pz, ry);
            if (canta) { const fase = Math.sin(t * 6.5 + fa) > 0 ? 1 : 0, q = (s.i * 3 + j) % 4; poner(ninosPalma[fase][q], nNP[fase][q]++, px, 0, pz, ry + 0.05 * Math.sin(t * 3.2 + fa)); }
            else { const q = (s.i * 5 + j * 3) % 6; poner(ninosSuelo[q], nNS[q]++, px, 0, pz, ry + 0.06 * Math.sin(t * 0.7 + fa), 1, 1, 1, 0.03 * Math.sin(t * 1.1 + fa)); }
          }
        }
        // el riego: la tierra mojada y el cántaro junto al hoyo
        if (h.riego > 0) { poner(mojado, nW++, s.x, 0.03, s.z - 0.3 * k0, 0, 0.5 * k0, 1, 0.5 * k0); poner(cantPanza, nC, s.x + 0.42 * k0, 0.07, s.z - 0.55 * k0, 0, 1, 0.85, 1); poner(cantCuello, nC++, s.x + 0.42 * k0, 0.17, s.z - 0.55 * k0, 0); }
      } else if (h && h.p === 'bancal') {
        s.g.g.scale.setScalar(0.6 + 0.4 * suave);
        const cre = Math.max(0, Math.min(1, (h.e - 8) / (MOTOR.cosecha - 8)));
        for (const c of s.g.cultivo) c.scale.y = c.userData.esc * (s.clave.includes('creciendo') ? 0.55 + 0.45 * cre : 1);
        if (h.riego > 0) { poner(mojado, nW++, s.x, 0.03, s.z, 0, 0.55 * k0, 1, 0.45 * k0); poner(cantPanza, nC, s.x + 0.85 * k0, 0.07, s.z + 0.55 * k0, 0, 1, 0.85, 1); poner(cantCuello, nC++, s.x + 0.85 * k0, 0.17, s.z + 0.55 * k0, 0); }
        if (sombra(s.i)) {   // la mancha de la copa, corrida hacia los árboles que lo tapan
          let dx = 0, dz = 0; for (const j of vecinos(s.i)) if (et[j] >= 1) { dx += P[j].x - s.x; dz += P[j].y - s.z; }
          const l = Math.hypot(dx, dz) || 1; poner(sombras, nSom++, s.x + dx / l * 0.35 * s.ps, 0.24, s.z + dz / l * 0.35 * s.ps, -Math.atan2(dz, dx), 0.42 * s.ps, 1, 0.3 * s.ps);
        }
      } else s.g.g.scale.setScalar(1);
    }
    for (let j = jM; j < maestros.length; j++) maestros[j].visible = false;
    // el kunja: la sombra verde continua bajo los grandes que se tocan; con Tagore, los banderines y la lámpara
    let nK = 0, nB = 0, nQ = 0, nL = 0;
    for (const gr of grupos) {
      for (const i of gr) { const s = slots[i], k0 = Math.min(1, s.ps / 2); poner(sombraK, nK, s.x, 0.034, s.z - 0.1, 0, 0.82 * s.ps / 2 * 1.3, 1, 0.82 * s.ps / 2 * 1.3); poner(bordeK, nK++, s.x, 0.03, s.z - 0.1, 0, 1.0 * s.ps / 2 * 1.3, 1, 1.0 * s.ps / 2 * 1.3); }
      if (!kOn) continue;
      let cx = 0, cz = 0;
      for (const i of gr) { cx += slots[i].x; cz += slots[i].z - 0.3; }
      cx /= gr.length; cz /= gr.length;
      for (const i of gr) for (const j of vecinos(i)) if (j > i && gr.includes(j) && nQ < 26) {
        const a = slots[i], b = slots[j], ax = a.x, az = a.z - 0.3 * Math.min(1, a.ps / 2), bx2 = b.x, bz = b.z - 0.3 * Math.min(1, b.ps / 2), Lc = Math.hypot(bx2 - ax, bz - az), y = 1.05;
        o3.position.set((ax + bx2) / 2, y, (az + bz) / 2); o3.quaternion.setFromUnitVectors(ARRIBA, _d.set(bx2 - ax, 0, bz - az).normalize()); o3.scale.set(1, Lc, 1); o3.updateMatrix(); cuerdas.setMatrixAt(nQ++, o3.matrix);
        for (let k = 1; k <= 6; k++) { const f = k / 7, x = ax + (bx2 - ax) * f, z = az + (bz - az) * f, yy = y - Math.sin(f * PI) * 0.1 - 0.09; o3.position.set(x, yy, z); o3.rotation.set(PI, Math.atan2(bx2 - ax, bz - az), 0); o3.scale.setScalar(1); o3.updateMatrix(); banderas.setMatrixAt(nB, o3.matrix); banderas.setColorAt(nB, COL_BAND[(k + i + j) % 5]); nB++; }
      }
      if (nL < 8) { const s0 = slots[gr[0]], s1 = slots[gr[1]], lx = (s0.x + s1.x) / 2, lz = (s0.z + s1.z) / 2 - 0.3; poner(lamparas, nL, lx, 0.92, lz, 0); poner(fuegos, nL++, lx, 0.98, lz, 0, 0.9 + 0.1 * Math.sin(t * 9)); }
    }
    cerrar(esteras, nE); cerrar(asientos, nA); cerrar(mojado, nW); cerrar(cantPanza, nC); cerrar(cantCuello, nC); cerrar(sombras, nSom);
    cerrar(sombraK, nK); cerrar(bordeK, nK); cerrar(cuerdas, nQ); cerrar(banderas, nB); cerrar(lamparas, nL); cerrar(fuegos, nL);
    ninosSuelo.forEach((m, q) => cerrar(m, nNS[q])); ninosPalma.forEach((par, f) => par.forEach((m, q) => cerrar(m, nNP[f][q])));
    if (sucio) { estacionar(E0); sucio = false; }
    raiz.userData.ultimo = { kunjas: grupos, aulas: jM, ninos: nNS.reduce((a, b) => a + b, 0) + nNP.flat().reduce((a, b) => a + b, 0) };
  };
  /* dónde está el árbol de cada hoyo (para los rótulos, las luces de las semillas o la cámara): x, y del tablero */
  raiz.userData.hoyo = i => ({ x: P[i].x, y: P[i].y });
  return raiz;
}
