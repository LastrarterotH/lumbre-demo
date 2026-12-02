/* ============================================================
   angicos/piezas · LAS PIEZAS, LOS CÍRCULOS VIVOS, EL MURAL Y LA GENTE de Angicos en el juego (época id 13, las 40 horas de
   Freire, enero a abril de 1963: docs/era13-plan.md, docs/balance-epoca13.md, «El contrato con Lumbre 3D»).
   La hoja de etapas: juego3d/bocetos/angicos-etapas.html. La geometría viene de lugares.js; como sus anclas son los RÓTULOS de la
   hoja, los centros de las piezas salen del tablero A (angicos/tablero.js: todo de cara a la cámara, girado π/4). Escala del kit
   (1 = una baldosa, la gente ~0,9); la Matriz a ×1,4. Sin violencia, sin destellos, sin música.

   EL CONTRATO (el molde de conwy/piezas.js; epocas/epoca13.js lo consume). Todo en baldosas (x, y del juego = x, z):
   - ANCLAS[id] = { x, y, alto }: el punto que se toca y el rótulo (los de lugares.js). Las de los seis saberes son el origen de
     su pieza: crear(K, n) devuelve P = pieza(ANCLAS[id]) y la época pone P.obj.position.set(ancla.x, 0, ancla.y).
   - PIEZAS: [{ id, i, crear(K, n) }]: 123 campana (la escuela aislada de 1947 y la cartilla), 124 escuchar (la casa celeste del
     levantamiento de las palabras), 125 fichas (la casa rosa de las fichas de cultura), 126 sala (EL EMBLEMA: el círculo de
     cultura abierto, con su gente y la ficha encendida; tocarlo abre #palabra), 127 pasos (la teleaula y la máquina de enseñar,
     la herencia de Skinner), 128 hora40 (el estrado y el coreto de la plaza). n = 0 sin crear: la casa de siempre de la calle
     (para la plaza, el estrado vacío; la sala, ya con su clase de la llegada: la primera vista de la época); 1, 2, 3 el nivel.
   - CUERPOS[id] = { x, y, esc, ry, caja }.
   - EL HÉROE: matrizJuego(K) (la Matriz de São José, ya puesta, ×1,4, de cara a la cámara) con userData.noche(on) (sus vanos
     encendidos de noche). No crece.
   - LO FIJO: feriaJuego(K, { etapa }) (la feria del sábado), carcelJuego no (la cárcel es un círculo), fijos(K) (la Matriz y la
     feria, ya puestas). FIJOS dice dónde va cada cosa.
   - LOS VIVOS: circulosVivos(K), muralVivo(K), llegadaVecinos(K) y freireVivo(K) (ver sus comentarios); benzedeiraSecreto(K),
     salaAbierta(K) y casaFichasAbierta(K) en maquetas.js; mesaFirmas(K) (el cierre: la mesa de la hora 40 con el cuaderno).
   - SITIOS y MAQUETAS.
   - LA GENTE: aPersona(op) y opcionesJuegoAn(op) (para crearPersona del juego) + decorar(K, p, op) (los sombreros de palha y de
     cuero, el pañuelo, el gibão, los anteojos, el traje y la carpeta de Freire, lo que se lleva: silla, banco, tamborete,
     trouxa, cuaderno, farol; todo fundido en la malla de la persona); gente(K, x, z, giro, op) (la hoja); FREIRE, GUERRA,
     COORDINADORA, VALQUIRIA, BENZEDEIRA y campesino(k), campesina(k), lavandera(k), albanil(k), vaquero(k), mayor(k),
     senor(k), nino(k), nina(k), coordinador(k).
   ============================================================ */
import * as THREE from 'three';
import { mergeGeometries } from '../../vendor/addons/BufferGeometryUtils.js';
import { pieza } from '../piezas.js';
import { crearPersona } from '../actores.js';
import { normalesDeTinta } from '../kit.js';
import { AN, pon, r2, O, h3, fundir, textura, mirar, cinta, lamina, matFicha, casa, FACHADAS, matriz, banco, silla, tamborete, farol, pizarra, trouxa, opcionesGente, gente as genteAn } from './comun.js';
import { circulo } from './circulo.js';
import { circuloLugar } from './palabra.js';
import { escuela, casaPalabras, casaFichas, teleaula, plazaHora40, feria } from './saberes.js';
import { freire as freireH, guerra as guerraH, coordinadora as coordinadoraH, valquiria as valquiriaH, benzedeira as benzedeiraH, carpetaFichas, cuadernoFirmas, maquinaEnsenar, tele } from './gente.js';
import * as L from './lugares.js';

export { salaAbierta, casaFichasAbierta, benzedeiraSecreto, SITIOS_FICHAS } from './maquetas.js';

const PI = Math.PI, F = PI / 4, SQ = Math.SQRT2;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const f3 = v => +v.toFixed(3);
const D2 = (u, v) => [f3((v + u) / SQ), f3((v - u) / SQ)];   // del plano de la cámara del tablero (u, v) al tablero
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }
const animarGente = (g, t, dt) => g.traverse(o => o.userData.persona && o.userData.persona.anim(t, { pose: o.userData.pose, ...(o.userData.e || {}), dt }));
function sinGente(obj) { const q = []; obj.traverse(o => { if (o !== obj && o.userData.persona) q.push(o); }); q.forEach(o => o.parent && o.parent.remove(o)); return obj; }
const sinLuces = obj => { const q = []; obj.traverse(o => { if (o.isLight) q.push(o); }); q.forEach(o => o.parent.remove(o)); return obj; };
/* un punto del marco de una pieza girada π/4 (lx, lz) → el tablero */
const enF = (c, lx, lz) => ({ x: f3(c[0] + (lx + lz) * Math.SQRT1_2), y: f3(c[1] + (-lx + lz) * Math.SQRT1_2) });

/* FUNDIR CON COLORES POR VÉRTICE (como en Conwy): lo quieto, opaco y sin mapa en UNA malla; lo de mapa, por material */
function fundirVC(K, obj, grosor = 0.004) {
  obj.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), m = new THREE.Matrix4(), geos = [], quitar = [];
  const andar = o => { for (const h of o.children) {
    if (h.userData.vivo || h.userData.animar || h.userData.persona || h.isLight) continue;
    const mt = h.material, ok = h.isMesh && !h.isInstancedMesh && !h.isSkinnedMesh && !h.userData.tinta && h.visible && mt && !Array.isArray(mt) && !mt.map && !mt.transparent && !mt.vertexColors && !(mt.emissive && mt.emissive.getHex() && mt.emissiveIntensity > 0) && h.children.every(c => c.userData.tinta);
    if (ok) {
      const g = h.geometry.index ? h.geometry.toNonIndexed() : h.geometry.clone();
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
      g.applyMatrix4(m.multiplyMatrices(inv, h.matrixWorld));
      const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), c = mt.color; for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); geos.push(g); quitar.push(h);
    } else andar(h);
  } };
  andar(obj); quitar.forEach(h => h.parent.remove(h));
  if (geos.length) { const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); if (geo) { geo.userData.propia = true; obj.add(K.malla(geo, K.mat('#ffffff', { vertexColors: true }), { grosor })); } }
  fundir(K, obj, grosor);
  return obj;
}

/* ============================================================
   EL TABLERO: los centros del tablero A y las anclas de lugares.js
   ============================================================ */
/* los centros (u, v del tablero A) de cada pieza; todo mira a la cámara (ry = π/4) */
export const CENTROS = {
  matriz: D2(0, 6.8), mural: D2(4.0, 9.3), sala: D2(0, 13.4), hora40: D2(4.3, 12.9),
  escuchar: D2(-3.0, 8.4), campana: D2(-5.6, 10.3), fichas: D2(-8.6, 13.4), pasos: D2(7.4, 13.55), feria: D2(7.2, 11.65), secreto: D2(-6.3, 17.2),
  casa: D2(-4.65, 13.4), arbol: D2(-3.0, 17.9), carcel: D2(3.0, 17.9), patio: D2(-0.05, 21.2),
};
const ALTO = { campana: 1.6, escuchar: 1.75, fichas: 1.6, sala: 3.3, pasos: 2.2, hora40: 1.9 };
export const ANCLAS = {
  campana: { ...L.CAMPANA, alto: ALTO.campana }, escuchar: { ...L.ESCUCHAR, alto: ALTO.escuchar }, fichas: { ...L.FICHAS, alto: ALTO.fichas },
  sala: { ...L.SALA, alto: ALTO.sala }, pasos: { ...L.PASOS, alto: ALTO.pasos }, hora40: { ...L.HORA40, alto: ALTO.hora40 },
  matriz: { x: f3(CENTROS.matriz[0] + 2.08), y: f3(CENTROS.matriz[1] + 2.08), alto: 5.8 }, mural: { ...L.MURAL, alto: 2.95 },
  feria: { ...L.FERIA, alto: 1.3 }, guerra: { ...L.GUERRA, alto: 1.5 }, material: { ...L.MATERIAL, alto: 1.35 }, secreto: { ...L.SECRETO, alto: 1.25 },
};
const A = ANCLAS;
const HUELLA = { campana: [1.9, 1.5], escuchar: [1.7, 1.6], fichas: [2.0, 1.6], sala: [4.1, 3.0], pasos: [1.9, 1.6], hora40: [2.4, 2.0] };
export const CUERPOS = (() => { const C = {}; for (const [id, [w, d]] of Object.entries(HUELLA)) { const [x, y] = CENTROS[id], r = (w + d) / 2 * Math.SQRT1_2; C[id] = { x, y, esc: 1, ry: F, caja: [f3(x - r), f3(y - r), f3(x + r), f3(y + r)] }; } return C; })();
export const FIJOS = {
  matriz: { x: CENTROS.matriz[0], z: CENTROS.matriz[1], ry: F, esc: 1.4 },
  mural: { x: CENTROS.mural[0], z: CENTROS.mural[1], ry: F },
  feria: { x: CENTROS.feria[0], z: CENTROS.feria[1], ry: F },
  secreto: { x: CENTROS.secreto[0], z: CENTROS.secreto[1], ry: F },
  circulos: L.CIRCULOS.map(c => ({ k: c.k, x: CENTROS[c.k][0], z: CENTROS[c.k][1], ry: F })),
};
export const MAQUETAS = {
  sala: { x: CENTROS.sala[0], y: 0, z: CENTROS.sala[1], esc: 1, ry: F },
  fichas: { x: CENTROS.fichas[0], y: 0, z: CENTROS.fichas[1], esc: 0.75, ry: F },
  hora40: { x: CENTROS.hora40[0], y: 0, z: CENTROS.hora40[1], esc: 1, ry: F },
};

/* ============================================================
   LOS SEIS SABERES
   ============================================================ */
function cuerpo(P, id, obj, K, { vc = true } = {}) { if (vc) fundirVC(K, obj); const c = CENTROS[id]; obj.position.copy(P.en(c[0], c[1])); obj.rotation.y = F; P.obj.add(obj); P.vivos.push(animador(obj)); return obj; }
const etapaDe = n => Math.max(0, Math.min(3, Math.round(n || 0)));
/* la casa de siempre (la etapa 0 de las cuatro casas que todavía no son lo que serán): cerrada, con su color */
function casaDeSiempre(K, f) { const [mu, ba, pu] = FACHADAS[f % FACHADAS.length]; return casa(K, { w: 1.3, d: 0.95, muro: mu, barra: ba, puerta: pu, ventanas: 2, lado: 0, semilla: 30 + f }); }
const FN = { campana: escuela, escuchar: casaPalabras, fichas: casaFichas, pasos: teleaula, hora40: plazaHora40 };
const COLOR0 = { campana: 3, escuchar: 2, fichas: 1, pasos: 6 };
function saberSimple(id, i) {
  return (K, n) => {
    const P = Object.assign(pieza(A[id]), { K }), e = etapaDe(n);
    let g;
    if (!e) {
      if (id === 'hora40') { g = new THREE.Group(); bx(g, K, 1.3, 0.12, 0.8, AN.madera, 0, 0.06, 0, O(0.002)); for (let k = 0; k < 6; k++) bx(g, K, 1.2, 0.02, 0.1, k % 2 ? AN.maderaL : AN.madera, 0, 0.13, -0.32 + k * 0.13, { sinTinta: true }); }
      else g = casaDeSiempre(K, COLOR0[id]);
    } else g = sinLuces(sinGente(FN[id](K, { etapa: e })));
    cuerpo(P, id, g, K);
    return P;
  };
}
export const campana = saberSimple('campana', 123), escuchar = saberSimple('escuchar', 124), fichas = saberSimple('fichas', 125), pasos = saberSimple('pasos', 127), hora40 = saberSimple('hora40', 128);
/* 126 · EL CÍRCULO DE LA PALABRA: el emblema, la sala abierta con su clase (la de la llegada: siete en los bancos; 2 la segunda
   fila con las sillas de cada casa y la pizarra; 3 el círculo lleno, los niños en el piso y la pared de las palabras). La ficha
   encendida es «belota»; de noche la época puede llamar P.noche(on). Sin luces puntuales */
export function sala(K, n, { palabra = 'BELOTA' } = {}) {
  const P = Object.assign(pieza(A.sala), { K }), e = Math.max(1, etapaDe(n));
  const g = sinLuces(circulo(K, { etapa: e, palabra, encendido: true, noche: false, haz: 0.7, semilla: 31 }));
  if (e >= 3) g.add(varalPalabras(K));
  cuerpo(P, 'sala', g, K, { vc: false });
  P.vivos.push((t, dt) => animarGente(g, t, dt));
  return P;
}
/* el varal de las palabras (la etapa 3 de la sala: las palabras que el círculo ya aprendió, colgadas al costado de la puerta):
   dos postes, la cuerda y las tiras de papel con su palabra */
function varalPalabras(K) {
  const g = new THREE.Group(), xa = 2.15, xb = 3.75, z0 = 0.95, h = 1.3;
  for (const x of [xa, xb]) bx(g, K, 0.07, h + 0.1, 0.07, AN.maderaD, x, (h + 0.1) / 2, z0, O(0.0015));
  g.add(cinta(K, [xa, h, z0], [(xa + xb) / 2, h - 0.08, z0], 0.014, AN.palhaD, { sinTinta: true })); g.add(cinta(K, [(xa + xb) / 2, h - 0.08, z0], [xb, h, z0], 0.014, AN.palhaD, { sinTinta: true }));
  ['BELOTA', 'TIJOLO', 'CHUVA', 'VOTO'].forEach((w, i) => { const x = xa + 0.25 + i * (xb - xa - 0.5) / 3, t = lamina(K, K.matMapa(textura('anpz-tira-' + w, 160, 64, (c, W, H) => { c.fillStyle = ['#f4ecd6', '#e8f0e0', '#f2e2d6'][i % 3]; c.fillRect(0, 0, W, H); c.strokeStyle = '#b89c6a'; c.lineWidth = 4; c.strokeRect(2, 2, W - 4, H - 4); c.fillStyle = '#2a2019'; c.font = '900 34px "Avenir Next",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(w, W / 2, H / 2 + 1); })), 0.36, 0.15); t.position.set(x, h - 0.2 - Math.sin((i + 0.5) / 4 * PI) * 0.06, z0 + 0.01); g.add(t); bx(g, K, 0.37, 0.16, 0.01, AN.maderaL, x, h - 0.2 - Math.sin((i + 0.5) / 4 * PI) * 0.06, z0 - 0.002, O(0.001)); });
  const b = banco(K, { L: 0.9 }); b.position.set((xa + xb) / 2, 0, z0 + 0.45); g.add(b);
  const p = farol(K, { encendido: false }); p.position.set(xb, h + 0.05, z0); g.add(p);
  return g;
}
export const PIEZAS = [
  { id: 'campana', i: 123, crear: campana },
  { id: 'escuchar', i: 124, crear: escuchar },
  { id: 'fichas', i: 125, crear: fichas },
  { id: 'sala', i: 126, crear: sala },
  { id: 'pasos', i: 127, crear: pasos },
  { id: 'hora40', i: 128, crear: hora40 },
];

/* ============================================================
   EL HÉROE, LA FERIA Y EL CIERRE
   ============================================================ */
export function matrizJuego(K) {
  const g = new THREE.Group(), dia = matriz(K, { luz: false }), noche = matriz(K, { luz: true });
  for (const m of [dia, noche]) { sinLuces(m); fundirVC(K, m, 0.004); m.scale.setScalar(1.4); g.add(m); }
  noche.visible = false; g.userData.noche = on => { noche.visible = !!on; dia.visible = !on; };
  const F0 = FIJOS.matriz; g.position.set(F0.x, 0, F0.z); g.rotation.y = F0.ry;
  g.userData.ficha = { titulo: 'La Matriz de São José', texto: 'La parroquia de 1836 en la plaza José da Penha. Su forma en 1963 no se pudo confirmar con fotos: se modela como una matriz del sertón.' };
  g.name = 'matriz-an';
  return g;
}
export function feriaJuego(K, { etapa = 3 } = {}) { const g = sinLuces(sinGente(feria(K, { etapa }))); fundirVC(K, g); g.userData.ficha = { titulo: 'La feria del sábado', texto: 'Aquí nacen las palabras del precio: lo que se compra, lo que se vende, lo que falta.' }; return g; }
export function fijos(K) {
  const g = new THREE.Group(), m = matrizJuego(K); g.add(m);
  const f = feriaJuego(K); f.position.set(FIJOS.feria.x, 0, FIJOS.feria.z); f.rotation.y = F; g.add(f);
  g.userData = { matriz: m, feria: f }; g.name = 'fijos-angicos';
  return g;
}
/* LA HERENCIA DE SKINNER (no viene: llegan sus cosas): la máquina de enseñar (1954) sobre su mesita y la tele de los sesenta con
   la lección (la Telesecundaria, 1968); para la teleaula o la hoja */
export function herenciaSkinner(K) {
  const g = new THREE.Group(), m = maquinaEnsenar(K); m.position.set(-0.35, 0.42, 0); g.add(m);
  bx(g, K, 0.5, 0.03, 0.34, AN.madera, -0.35, 0.4, 0); for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) bx(g, K, 0.03, 0.38, 0.03, AN.maderaD, -0.35 + sx * 0.21, 0.19, sz * 0.14, O(0.001));
  const tv = tele(K, { encendida: true }); tv.position.set(0.45, 0, 0); g.add(tv);
  g.userData.ficha = { titulo: 'La herencia de Skinner', texto: 'Skinner no vino a Angicos: llegan sus cosas. La máquina de enseñar (1954) parte la lección en pasos chicos con la respuesta al momento; la Telesecundaria (1968) llevó la lección por televisión a pueblos sin profesor.' };
  return g;
}
/* EL CIERRE: la mesa de las firmas de la hora 40 (2-IV-1963): la mesa con su mantel, el cuaderno abierto con la pluma y el
   tintero, dos bancos para esperar el turno; va delante del estrado (MAQUETAS.hora40, en su marco) */
export function mesaFirmas(K) {
  const g = new THREE.Group(), s = new THREE.Group();
  bx(s, K, 0.9, 0.04, 0.46, AN.madera, 0, 0.44, 0); for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) bx(s, K, 0.04, 0.42, 0.04, AN.maderaD, sx * 0.4, 0.21, sz * 0.19, O(0.0012));
  bx(s, K, 0.94, 0.012, 0.5, '#f4efe2', 0, 0.466, 0, { sinTinta: true });
  for (const x of [-0.75, 0.75]) { const b = banco(K, { L: 0.6 }); b.position.set(x, 0, 0.55); b.rotation.y = PI / 2; s.add(b); }
  fundirVC(K, s); g.add(s);
  const c = cuadernoFirmas(K); c.position.set(0, 0.47, 0.02); g.add(c);
  g.userData.sitios = { firma: { x: 0, z: 0.42, mira: [0, 0] }, fila: [[-0.3, 0.9], [-0.1, 1.2], [0.15, 1.5], [0.4, 1.8]].map(([x, z]) => ({ x, z, mira: [0, 0] })) };
  g.userData.ficha = { titulo: 'La hora 40', texto: 'El 2 de abril de 1963 los alumnos escribieron su nombre delante del pueblo. Un año después, el golpe cerró el programa.' };
  return g;
}

/* ============================================================
   LOS SITIOS
   ============================================================ */
const mira = (p, x, y) => ({ ...p, mira: { x: f3(x), y: f3(y) } });
const sitioF = (id, lx, lz, mx, mz, extra = {}) => { const c = CENTROS[id], p = enF(c, lx, lz), m = enF(c, mx, mz); return { x: p.x, y: p.y, alto: 0, mira: { x: m.x, y: m.y }, ...extra }; };
export const SITIOS = {
  sala: { puerta: sitioF('sala', 0, 1.95, 0, 0), coordinador: sitioF('sala', 1.47, -1.02, 0, 0) },
  campana: { banco: [-0.3, 0.3].map(x => sitioF('campana', x, 0.95, x, -1, { sentado: true, asiento: 0.2 })), maestra: sitioF('campana', 0.7, 0.8, 0, 1.2) },
  escuchar: { puerta: [sitioF('escuchar', -0.25, 0.85, -0.25, 2), sitioF('escuchar', 0.3, 1.0, -0.25, 0.85)] },
  fichas: { lienzo: [-0.5, 0, 0.5].map(x => sitioF('fichas', x, 1.05, 0, 0.3)) },
  pasos: { cubiculos: [-0.45, 0.1, 0.6].map(x => sitioF('pasos', x, 0.95, x, 0, { sentado: true, asiento: 0.2 })) },
  hora40: { estrado: sitioF('hora40', 0, 0.1, 0, 2), mesa: sitioF('hora40', 0, 1.25, 0, 0.8), fila: [1.6, 1.9, 2.2, 2.5].map((z, i) => sitioF('hora40', (i % 2 ? 0.15 : -0.15), z, 0, 0.8)) },
  guerra: mira({ x: L.GUERRA.x, y: L.GUERRA.y, alto: 0 }, L.SALA.x, L.SALA.y),
  freire: { espera: mira({ x: L.ESPERA_FREIRE.x, y: L.ESPERA_FREIRE.y, alto: 0 }, L.LUGAR_FREIRE.x, L.LUGAR_FREIRE.y), lugar: mira({ x: L.LUGAR_FREIRE.x, y: L.LUGAR_FREIRE.y, alto: 0 }, CENTROS.sala[0], CENTROS.sala[1]) },
  material: mira({ x: L.MATERIAL.x + 0.4, y: L.MATERIAL.y - 0.3, alto: 0 }, L.MATERIAL.x, L.MATERIAL.y),
  secreto: { toque: { ...enF(CENTROS.secreto, 0.3, 0.75), alto: 0.55 } },
};

/* ============================================================
   LA GENTE DE 1963
   ============================================================ */
const TN = { sacoClaro: '#8e9198', corbata: '#2c3350', camisa: '#f4f1e8' };   // el saco de Freire: gris medio desde el 2026-12-01 (trío, 3 a 0): de claro se confundía con Marcos Guerra (la clave quedó con su nombre viejo)
const NOMBRADOS = {
  freire: () => ({ ropa: 'corta', sinFlecos: true, colorRopa: TN.sacoClaro, pantalon: '#7d8087', zapato: '#3a2c22', piel: 1, pelo: 'corto', colorPelo: '#241c18', titulo: 'Paulo Freire (1921-1997)', texto: 'Dirigía el Servicio de Extensión Cultural de la Universidad de Recife; llegaba de visita con las fichas de cultura. Su regla: leer el mundo antes que la palabra.' }),
  guerra: () => ({ ...opcionesGente('coordinador', 1), colorRopa: '#f4f1e8', pantalon: '#454a58', piel: 1, colorPelo: '#1f1a17', titulo: 'Marcos Guerra', texto: 'Armó en diciembre de 1962 el equipo de coordinadores y coordinó el círculo de la cárcel pública.' }),
  valquiria: () => ({ ...opcionesGente('coordinadora', 7), titulo: 'Valquíria Félix', texto: 'Estudiante de Derecho, coordinó uno de los círculos. Casi no hay datos suyos: la figura es un homenaje.' }),
  benzedeira: () => ({ ...opcionesGente('mayor', 4), colorRopa: '#6a6078', titulo: 'La benzedeira', texto: 'Rezadora del sertón que cura con un ramo verde y una oración en voz baja; aprendió de niña, al oído.' }),
};
export function aPersona(op = {}) {
  const { tipo = 'campesino', semilla = 0, lleva, sombrero, escala, pose, e, ...resto } = op;
  const base = NOMBRADOS[tipo] ? NOMBRADOS[tipo]() : opcionesGente(tipo, semilla);
  return { ...base, ...resto };
}
export const opcionesJuegoAn = op => aPersona(op);
/* los sombreros y pañuelos (los de comun.js, en las unidades de la cabeza: radio 0,2) */
function sombrero(K, cab, tipo, color) {
  const add = (geo, c, p, esc = [1, 1, 1], rot = [0, 0, 0], o = O(0.004)) => { const m = K.malla(geo, c, o); m.position.fromArray(p); m.scale.fromArray(esc); m.rotation.set(...rot); cab.add(m); return m; };
  if (tipo === 'palha') { add(K.cilindro(0.34, 0.34, 0.016, 16), color, [0, 0.13, -0.01], [1, 1, 1], [0.08, 0, 0]); add(K.cilindro(0.16, 0.19, 0.12, 14), color, [0, 0.2, -0.015]); add(K.cilindro(0.192, 0.192, 0.03, 14), '#5a4030', [0, 0.155, -0.015], [1, 1, 1], [0, 0, 0], { sinTinta: true }); }
  else if (tipo === 'cuero') { add(K.esfera(0.2, 0.6), color, [0, 0.13, -0.01], [1, 0.75, 1.05]); add(K.cilindro(0.29, 0.29, 0.016, 16), color, [0, 0.1, -0.02], [1, 1, 0.82], [-0.05, 0, 0]); add(K.toro(0.22, 0.03, PI, 0.5), AN.cueroD, [0, 0.17, 0.05], [1, 1, 1], [-0.35, 0, 0]); }
  else if (tipo === 'panuelo') { add(K.esfera(0.218, 0.7), color, [0, 0.05, -0.03], [1.04, 0.86, 1.06]); add(K.esfera(0.06, 0.45), color, [0, -0.02, -0.22]); }
  else if (tipo === 'boina') { add(K.esfera(0.215, 0.6), color, [0, 0.1, -0.01], [1, 0.48, 1.04]); add(K.caja(0.2, 0.018, 0.12), color, [0, 0.09, 0.2], [1, 1, 1], [0.2, 0, 0]); }
}
/* HORNEAR LO QUE LLEVA ENCIMA en la malla con esqueleto (la persona vuelve a costar dos llamadas): el mismo de Conwy */
function hornearEncima(p, desde) {
  let malla = null, casco = null; p.obj.traverse(o => { if (o.isSkinnedMesh) { if (o.userData.tinta) casco = o; else if (!malla) malla = o; } });
  if (!malla) return;
  const sk = malla.skeleton, bones = sk.bones, invBind = new THREE.Matrix4().copy(malla.bindMatrix).invert();
  p.obj.updateMatrixWorld(true);
  const nuevas = [], quitar = [];
  p.obj.traverse(o => {
    if (desde.has(o) || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.tinta || !o.material || Array.isArray(o.material) || o.material.map || o.material.transparent || (o.material.emissive && o.material.emissive.getHex() && o.material.emissiveIntensity > 0)) return;
    let b = o.parent; while (b && !b.isBone) b = b.parent; if (!b) return;
    const bi = bones.indexOf(b); if (bi < 0) return;
    const rel = new THREE.Matrix4().copy(b.matrixWorld).invert().multiply(o.matrixWorld);
    const M = invBind.clone().multiply(new THREE.Matrix4().copy(sk.boneInverses[bi]).invert()).multiply(rel);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    g.applyMatrix4(M);
    const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), c = o.material.color;
    for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; si[i * 4] = bi; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    nuevas.push(g); quitar.push(o);
  });
  if (!nuevas.length) return;
  const base = malla.geometry.clone(); for (const a of Object.keys(base.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight'].includes(a)) base.deleteAttribute(a);
  const geo = mergeGeometries([base, ...nuevas], false); if (!geo) return;
  normalesDeTinta(geo); geo.userData.propia = true;
  const vieja = malla.geometry; malla.geometry = geo; if (casco) casco.geometry = geo; vieja.dispose(); base.dispose(); nuevas.forEach(g => g.dispose());
  for (const o of quitar) o.parent && o.parent.remove(o);
}
/* lo de Freire: el saco con solapas, la camisa y la corbata, las mangas, el pelo peinado atrás y los anteojos de marco grueso */
function trajeFreire(K, p) {
  const tr = p.cabeza.parent, codoD = p.manoD.parent, codoI = p.manoI.parent, saco = TN.sacoClaro, oscuro = '#' + new THREE.Color(saco).multiplyScalar(0.86).getHexString();
  pon(tr, K.malla(K.cilindro(0.158, 0.2, 0.36, 12), saco, O(0.002)), 0, 0.16, 0); pon(tr, K.malla(K.cilindro(0.204, 0.214, 0.15, 12), saco, O(0.002)), 0, -0.045, 0);
  pon(tr, K.malla(K.caja(0.085, 0.24, 0.02), TN.camisa, { sinTinta: true }), 0, 0.2, 0.176).rotation.x = -0.1;
  pon(tr, K.malla(K.caja(0.028, 0.19, 0.016), TN.corbata, { sinTinta: true }), 0, 0.17, 0.188).rotation.x = -0.1;
  for (const s of [-1, 1]) pon(tr, K.malla(K.caja(0.05, 0.24, 0.02), oscuro, O(0.001)), s * 0.07, 0.2, 0.176).rotation.set(-0.1, 0, -s * 0.28);
  for (const [codo, hom] of [[codoD, codoD.parent], [codoI, codoI.parent]]) { pon(hom, K.malla(K.capsula(0.056, 0.06, 0.6), saco, O(0.0015)), 0, -0.07, 0); pon(codo, K.malla(K.capsula(0.052, 0.05, 0.6), saco, O(0.0015)), 0, -0.065, 0); }
  pon(p.cabeza, K.malla(K.esfera(0.125, 0.6), '#241c18', O(0.003)), 0, 0.12, -0.115).scale.set(1.15, 0.85, 1);
  for (const s of [-1, 1]) { const aro = K.malla(K.toro(0.05, 0.015, PI * 2, 0.5), '#1a1410', { sinTinta: true }); aro.position.set(s * 0.083, 0, 0.188); p.cabeza.add(aro); }
}
/* lo que va encima de la persona del juego (p de crearPersona); con hornear (por defecto) se funde en su malla */
export function decorar(K, p, op = {}, { hornear = true } = {}) {
  if (!p || !p.cabeza) return p;
  const desde = new Set(); p.obj.traverse(o => desde.add(o));
  const { tipo = 'campesino', semilla: s = 0, lleva = null, pose = 'quieto' } = op, cab = p.cabeza, tronco = cab.parent;
  const conSombrero = op.sombrero ?? (pose !== 'sentado' || s % 3 === 0);
  if ((tipo === 'campesino' || tipo === 'senor') && conSombrero) sombrero(K, cab, 'palha', s % 2 ? AN.palha : AN.palhaD);
  if (tipo === 'vaquero') { sombrero(K, cab, 'cuero', AN.cuero); tronco.add(pon(new THREE.Group(), K.malla(K.caja(0.32, 0.3, 0.3), AN.cueroL, O(0.003)), 0, 0.16, 0)); }
  if (tipo === 'albanil' && conSombrero) sombrero(K, cab, s % 2 ? 'boina' : 'palha', s % 2 ? '#d8d0c0' : AN.palha);
  if (tipo === 'lavandera' || tipo === 'mayor' || tipo === 'benzedeira' || (tipo === 'campesina' && s % 3 === 1)) sombrero(K, cab, 'panuelo', ['#e9e2d0', '#c95f4f', '#5f86b8', '#d9a441'][s % 4]);
  if (tipo === 'coordinador' && s % 3 === 0) for (const sg of [-1, 1]) { const m = K.malla(K.toro(0.045, 0.009, PI * 2, 0.5), '#2a2522', { sinTinta: true }); m.position.set(sg * 0.075, 0, 0.19); cab.add(m); }
  if (tipo === 'freire') { trajeFreire(K, p); if (op.carpeta !== false) { const c = carpetaFichas(K); c.position.set(0, -0.1, 0.07); c.rotation.set(0, 0, 0.08); p.sostener(c, 'I'); } }
  if (tipo === 'guerra') { const c = K.malla(K.caja(0.16, 0.22, 0.03), '#6a5a3a', O(0.0015)); c.position.set(0, -0.11, 0.06); p.sostener(c, 'I'); }
  if (lleva === 'silla') { const q = silla(K, { color: '#c99a62', asiento: AN.cueroL }); q.scale.setScalar(1.45); q.rotation.set(PI + 0.35, 0, 0.3); q.position.set(0.12, 0.98, -0.12); tronco.add(q); }
  if (lleva === 'banco') { const b = banco(K, { L: 0.62, color: '#b88a58' }); b.scale.setScalar(1.3); b.rotation.set(PI, PI / 2, 0); b.position.set(0.2, 0.82, 0); tronco.add(b); }
  if (lleva === 'tamborete') { const q = tamborete(K); q.position.set(0, -0.18, 0.04); p.sostener(q, 'D'); }
  if (lleva === 'trouxa') { const q = trouxa(K, { color: ['#efe9dc', '#dfe6ee', '#efe2d0'][s % 3] }); q.position.set(0, 0.29, 0); cab.add(q); }
  if (lleva === 'cuaderno') { const c = K.malla(K.caja(0.16, 0.2, 0.025), '#3f63a3', O(0.0015)); c.position.set(0, -0.12, 0.06); p.sostener(c, 'I'); }
  if (lleva === 'farol') { const f = farol(K, { encendido: true }); f.scale.setScalar(1.3); f.position.set(0, -0.32, 0.03); p.sostener(f, 'D'); }
  if (hornear) hornearEncima(p, desde);
  return p;
}
/* la persona para la hoja: las de nombre con sus extras (gente.js); las demás, gente() de comun.js */
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'campesino', semilla = 0, pose = 'quieto', e = {}, lleva = null } = op, ex = { semilla, pose, e };
  if (tipo === 'freire') return freireH(K, x, z, rot, ex);
  if (tipo === 'guerra') return guerraH(K, x, z, rot, ex);
  if (tipo === 'valquiria') return valquiriaH(K, x, z, rot, ex);
  if (tipo === 'benzedeira') return benzedeiraH(K, x, z, rot, ex);
  return genteAn(K, x, z, rot, { tipo, semilla, pose, e, lleva });
}
function personaJuego(K, op) { const p = crearPersona(K, aPersona(op)); decorar(K, p, op); p.obj.userData.persona = p; return p; }
export const FREIRE = { tipo: 'freire' }, GUERRA = { tipo: 'guerra' }, VALQUIRIA = { tipo: 'valquiria' }, BENZEDEIRA = { tipo: 'benzedeira' };
const tipoK = t => (k, x = {}) => ({ tipo: t, semilla: k, ...x });
export const campesino = tipoK('campesino'), campesina = tipoK('campesina'), lavandera = tipoK('lavandera'), albanil = tipoK('albanil'), vaquero = tipoK('vaquero'), mayor = tipoK('mayor'), senor = tipoK('senor'), nino = tipoK('nino'), nina = tipoK('nina'), coordinador = tipoK('coordinador'), coordinadora = tipoK('coordinadora');

/* ============================================================
   LOS CÍRCULOS VIVOS
   circulosVivos(K) → Group (userData.vivo; en coordenadas del tablero: se agrega en el origen) con
   actualizar(circulos, t, { noche, firma }) cada cuadro: circulos = S.circulosAn (cada uno { k, a, espera, ult }); noche: la hora
   del círculo (luzDia() bajo); firma: la hora 40 (hora40Lista()): todos firman. Cada círculo, SIN letreros y legible de lejos:
   - de día: vacío (el proyector apagado, la pared en blanco) o con dos vecinos conversando en la puerta (los círculos 0 y 2);
   - de noche, esperando su palabra (espera): la pared en blanco con el farol, tres sentados y dos que llegan con su silla, y
     el coordinador junto a la pared;
   - con la palabra (ult = la palabra): la ficha encendida con su dibujo y su palabra, la traducción chica debajo y el haz del
     proyector; la cartilla (ult = 'cartilla'): la lámina de la cartilla en la pared; ejercitando (ult = 'ejercicio'): la
     pizarra de las familias y los cuadernos;
   - cuánta gente: la asistencia a (0,8 a 1) llena de cuatro a nueve asientos: los demás quedan vacíos (los bancos se ven);
   - firmando (firma): la hoja grande con un nombre escrito a mano en la pared y uno de pie que escribe.
   userData.estados(): lo que muestra cada círculo (para el QA). Opción solo: ['casa', …] arma solo esos (la hoja).
   ============================================================ */
const ZP = -1.1, PANT = { casa: [0.1, 1.05], patio: [0.1, 0.92], carcel: [0.1, 1.0], arbol: [0.1, 1.0] };
const ZF = { casa: ZP + 0.064, patio: ZP + 0.074, carcel: ZP + 0.094, arbol: ZP + 0.026 };
const ANG1 = [-82, -62, -42, -22, -2], ANG2 = [-62, -42, -22, 0], T1 = ['lavandera', 'campesino', 'albanil', 'campesina', 'vaquero'], T2 = ['campesina', 'mayor', 'senor', 'campesino'];
const ASIENTOS = (() => { const l = []; ANG1.forEach((a, i) => l.push([1.15, a, T1[i], 1])); ANG2.forEach((a, i) => l.push([1.8, a, T2[i], 2])); return l.map(([R, a, t, fila], i) => { const g = a * PI / 180, x = PANT.casa[0] + R * Math.sin(g), z = ZP + R * Math.cos(g); return { x, z, r: mirar(x, z, PANT.casa[0], ZP + 0.3), t, asiento: i % 3 === 1 ? 0.19 : fila === 1 ? 0.225 : 0.23 }; }); })();
const ORDEN_SIENTA = [0, 2, 4, 6, 1, 3, 7, 5, 8];
/* la traducción de la palabra (PALABRAS_AN del motor si está; si no, la lista de la época) */
const TRAD = { belota: 'la borla de la hamaca', tijolo: 'ladrillo', chuva: 'lluvia', voto: 'voto', povo: 'pueblo', inverno: 'invierno (las lluvias)', medo: 'miedo', coragem: 'coraje', esmola: 'limosna', promessa: 'promesa', feira: 'feria', panela: 'olla', cana: 'caña', vaca: 'vaca', milho: 'maíz', farinha: 'harina', trabalho: 'trabajo', 'sertão': 'el sertón', 'salário': 'salario', sapato: 'zapato', bola: 'pelota', dedo: 'dedo', gato: 'gato', mala: 'maleta', janela: 'ventana', fogo: 'fuego' };
const traduce = w => { if (typeof PALABRAS_AN !== 'undefined') { const p = PALABRAS_AN.find(q => q.w === w); if (p) return p.es; } return TRAD[w] || ''; };
const texTrad = (w, es) => textura(`anpz-trad-${w}`, 512, 90, (c, W, H) => { c.fillStyle = '#efe2c2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b89c6a'; c.lineWidth = 5; c.strokeRect(2.5, 2.5, W - 5, H - 5); c.fillStyle = '#2d1f16'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 44; c.font = `700 ${f}px "Avenir Next", Arial, sans-serif`; const t = `${w} · ${es}`; while (c.measureText(t).width > W - 30 && f > 18) { f--; c.font = `700 ${f}px "Avenir Next", Arial, sans-serif`; } c.fillText(t, W / 2, H / 2 + 2); });
const texCartilla = () => textura('anpz-cartilla', 512, 320, (c, W, H) => { c.fillStyle = '#f4ecd6'; c.fillRect(0, 0, W, H); c.strokeStyle = '#7a5a3a'; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12); c.fillStyle = '#7a2e2a'; c.textAlign = 'center'; c.font = '900 40px Georgia, serif'; c.fillText('CARTILHA', W / 2, 60); c.fillStyle = '#2a2019'; c.font = '700 54px Georgia, serif'; c.fillText('Eva viu a uva', W / 2, 150); c.font = '600 40px Georgia, serif'; c.fillText('va  ve  vi  vo  vu', W / 2, 230); c.fillText('u  uva  Eva', W / 2, 285); });
const texFirma = nombre => textura(`anpz-firma-${nombre}`, 640, 300, (c, W, H) => { c.fillStyle = '#f7f1e0'; c.fillRect(0, 0, W, H); c.strokeStyle = '#b89c6a'; c.lineWidth = 8; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#2a2a30'; c.textAlign = 'center'; c.textBaseline = 'middle'; let t = 140; c.font = `italic 700 ${t}px "Bradley Hand","Snell Roundhand","Segoe Script",cursive`; const a = c.measureText(nombre).width; if (a > W * 0.86) { t = Math.floor(t * W * 0.86 / a); c.font = `italic 700 ${t}px "Bradley Hand","Snell Roundhand","Segoe Script",cursive`; } c.fillText(nombre, W / 2, H * 0.5); c.lineWidth = 6; c.strokeStyle = '#2a2a30'; c.beginPath(); c.moveTo(W * 0.12, H * 0.82); c.lineTo(W * 0.88, H * 0.82); c.stroke(); });
const FIRMAN = ['Antônio', 'Maria', 'Francisca', 'José'];
function haz(lente, Fp, z, k) {
  const v = [[Fp.x - Fp.w / 2, Fp.y - Fp.h / 2], [Fp.x + Fp.w / 2, Fp.y - Fp.h / 2], [Fp.x + Fp.w / 2, Fp.y + Fp.h / 2], [Fp.x - Fp.w / 2, Fp.y + Fp.h / 2]].map(([x, y]) => [x, y, z]);
  const pos = []; for (let i = 0; i < 4; i++) pos.push(...lente, ...v[i], ...v[(i + 1) % 4]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.userData.propia = true;
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd896', transparent: true, opacity: k, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 5; return m;
}
export function circulosVivos(K, { solo = null } = {}) {
  const raiz = new THREE.Group(); raiz.name = 'circulos-vivos'; raiz.userData.vivo = true;
  const C = L.CIRCULOS.map((c, i) => ({ c, i })).filter(({ c }) => !solo || solo.includes(c.k)).map(({ c, i }) => {
    const g = new THREE.Group(), [cx, cz] = CENTROS[c.k]; g.position.set(cx, 0, cz); g.rotation.y = F; raiz.add(g);
    const base = sinLuces(sinGente(circuloLugar(K, c.k, { estado: 'espera', palabra: 'BELOTA', etapa: 3, semilla: 3 + i })));
    base.traverse(o => { if (o.userData.vivo) o.userData.vivo = false; }); fundirVC(K, base, 0.005); g.add(base);
    const [px, py] = PANT[c.k], Fp = { x: px, y: py, w: 1.8, h: 1.12 }, zf = ZF[c.k];
    const capas = new THREE.Group(); capas.userData.vivo = true; g.add(capas);
    const lente = [1.2 - 0.12, 0.72, ZP + 1.05 - 0.1];
    const sentados = ASIENTOS.map((s, j) => { const p = personaJuego(K, { tipo: s.t, semilla: i * 13 + j, pose: 'sentado' }); p.obj.visible = false; g.add(p.obj); return { p, s }; });
    const coord = personaJuego(K, { tipo: i === 2 ? 'guerra' : i % 2 ? 'coordinadora' : 'coordinador', semilla: 3 + i, lleva: null }); coord.obj.visible = false; g.add(coord.obj);
    const llegan = [0, 1].map(j => { const p = personaJuego(K, { tipo: j ? 'campesina' : 'campesino', semilla: 40 + i * 3 + j, lleva: j ? 'tamborete' : 'silla' }); p.obj.visible = false; g.add(p.obj); return p; });
    const vecinos = [0, 1].map(j => { const p = personaJuego(K, { tipo: j ? 'campesina' : 'senor', semilla: 60 + i * 3 + j }); p.obj.visible = false; g.add(p.obj); return p; });
    return { c, i, g, capas, Fp, zf, lente, cache: new Map(), actual: null, clave: '', sentados, coord, llegan, vecinos };
  });
  const capa = (q, clave) => {
    if (q.cache.has(clave)) return q.cache.get(clave);
    const g = new THREE.Group(), { Fp, zf } = q, sobre = (m, w, h, dx = 0, dy = 0, dz = 0.004) => { const l = lamina(K, m, w, h); l.position.set(Fp.x + dx, Fp.y + dy, zf + dz); g.add(l); return l; };
    const [tipo, w] = clave.split('|');
    if (tipo === 'palabra') { sobre(matFicha(K, w.toUpperCase(), true), Fp.w, Fp.h); sobre(K.matMapa(texTrad(w, traduce(w))), 1.0, 0.176, 0, -Fp.h / 2 - 0.13); g.add(haz(q.lente, Fp, zf + 0.002, 0.13)); }
    else if (tipo === 'cartilla') sobre(K.matMapa(texCartilla()), 1.35, 0.85);
    else if (tipo === 'ejercicio') { const pz = pizarra(K, { palabra: w ? w.toUpperCase() : 'BELOTA', w: 1.35, h: 0.95 }); pz.position.set(Fp.x, 0, zf + 0.25); g.add(pz); }
    else if (tipo === 'firma') sobre(K.matMapa(texFirma(w)), 1.6, 0.75, 0, 0, 0.01);
    q.capas.add(g); g.visible = false; q.cache.set(clave, g); return g;
  };
  let tPrev = null;
  raiz.userData.estados = () => C.map(q => q.clave);
  raiz.userData.actualizar = raiz.actualizar = (circulos = [], t = 0, op = {}) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    const noche = !!op.noche, firma = !!op.firma;
    for (const q of C) {
      const c = circulos.find(x => x.k === q.c.k) || circulos[q.i] || { a: 1, espera: true, ult: null };
      let clave = '';
      if (noche) clave = firma ? 'firma|' + FIRMAN[q.i] : c.espera || !c.ult ? '' : c.ult === 'cartilla' ? 'cartilla|' : c.ult === 'ejercicio' ? 'ejercicio|' + (q.ultPal || '') : 'palabra|' + c.ult;
      if (noche && c.ult && c.ult !== 'cartilla' && c.ult !== 'ejercicio') q.ultPal = c.ult;
      if (clave !== q.clave) { if (q.actual) q.actual.visible = false; q.actual = clave ? capa(q, clave) : null; if (q.actual) q.actual.visible = true; q.clave = clave; }
      // la gente: de noche, los sentados según la asistencia (en la espera, tres y dos que llegan); de día, vacío o dos vecinos
      const espera = noche && !firma && (c.espera || !c.ult);
      const nSent = !noche ? 0 : espera ? 3 : Math.round(4 + 5 * sm(0.8, 1.0, c.a ?? 1));
      q.sentados.forEach(({ p, s }, j) => { const k = ORDEN_SIENTA.indexOf(j), on = k < nSent; p.obj.visible = on; if (on) { p.obj.position.set(s.x, 0, s.z); p.obj.rotation.y = s.r; p.anim(t, { pose: 'sentado', asiento: s.asiento, dt }); } });
      const co = q.coord; co.obj.visible = noche;
      if (noche) { const fx = firma ? q.Fp.x + 0.55 : q.Fp.x + q.Fp.w / 2 + 0.38, fz = firma ? ZP + 0.35 : ZP + 0.4; co.obj.position.set(fx, 0, fz); co.obj.rotation.y = firma ? PI : mirar(fx, fz, 0, ZP + 0.8); co.anim(t, { pose: firma ? 'escribir' : espera ? 'quieto' : 'narrar', dt }); }
      q.llegan.forEach((p, j) => { p.obj.visible = espera; if (!espera) return; const u = ((t * 0.12 + j * 0.5) % 1), s = ASIENTOS[ORDEN_SIENTA[3 + j]], x0 = 0.1 + j * 0.3, z0 = 1.9; const k = sm(0, 0.8, u); p.obj.position.set(x0 + (s.x - x0) * k, 0, z0 + (s.z - z0) * k); p.obj.rotation.y = mirar(x0, z0, s.x, s.z); p.anim(t, { pose: u < 0.8 ? 'andar' : 'quieto', dt }); });
      q.vecinos.forEach((p, j) => { const on = !noche && q.i % 2 === 0; p.obj.visible = on; if (!on) return; const x = -0.25 + j * 0.5, z = 1.75; p.obj.position.set(x, 0, z); p.obj.rotation.y = j ? -PI / 2 + 0.3 : PI / 2 - 0.3; p.anim(t, { pose: j ? 'quieto' : 'narrar', dt }); });
    }
  };
  return raiz;
}

/* ============================================================
   EL MURAL DE LAS FAMILIAS
   muralVivo(K) → Group (ya puesto en su sitio del tablero) con actualizar(mural, brillos, t, { noche }): mural = S.mural (o
   muralAn()): por familia { v (0; 0,5 a medias; 1), fr, fija }; brillos: un objeto { familia: brillo } o una función
   f => brilloAn(f). Las 19 familias en dos filas (las 14 simples arriba y abajo, las 5 trabadas al final, con su borde más
   oscuro): vacía (el recuadro punteado), encendida (su color lleno), a medias (media luz, con rayas), fija (un clavo y el
   borde grueso) y la que se olvida SE VA APAGANDO de forma continua (el color palidece hacia el blanco de la cal) y vuelve al
   practicarla. Se redibuja solo cuando algo cambia (el brillo, en pasos de 0,04). Lleva luz propia tenue (de día también: se lee
   desde la vista entera); de noche, su farol y su charco de luz.
   ============================================================ */
const FAMILIAS = typeof FAMILIAS_AN !== 'undefined' ? FAMILIAS_AN : ['b', 'p', 't', 'd', 'f', 'v', 'm', 'n', 'l', 's', 'c', 'g', 'j', 'r', 'ch', 'lh', 'nh', 'ão', 'tr'];
const DIFICILES = ['ch', 'lh', 'nh', 'ão', 'tr'];
const COLORES = ['#e0735a', '#c9b24a', '#e8a23d', '#d98a5a', '#b784c2', '#4f93b8', '#d96f8f', '#7a8fd0', '#6fae6a', '#5fb09a', '#c97a3a', '#8aa84a', '#a46ab0', '#d0625a', '#3f8a8a', '#8a6fc0', '#c05a7a', '#4a7ab0', '#a07a3a'];
const VOC = ['a', 'e', 'i', 'o', 'u'];
export function muralVivo(K) {
  const g = new THREE.Group(), s = new THREE.Group(), W = 4.9, H = 2.75, d = 0.16, cw = 10, CWp = 96, CHp = 190, MG = 20;
  bx(s, K, W + 0.14, H, d, AN.cal, 0, H / 2, 0, O(0.004)); bx(s, K, W + 0.2, 0.14, d + 0.04, AN.ocre, 0, 0.07, 0);
  const techo = K.malla(K.caja(W + 0.34, 0.06, d + 0.24), AN.teja, O(0.002)); techo.position.set(0, H + 0.02, 0.0); techo.rotation.x = 0.08; s.add(techo);
  bx(s, K, 0.06, 0.55, 0.06, AN.maderaD, W / 2 - 0.1, H + 0.25, 0.25, O(0.0012)); bx(s, K, 0.06, 0.06, 0.4, AN.maderaD, W / 2 - 0.1, H + 0.5, 0.42, O(0.0012));
  fundirVC(K, s, 0.004); g.add(s);
  // la lámina pintada: un lienzo propio que se redibuja
  const cv = document.createElement('canvas'); cv.width = cw * CWp + MG * 2; cv.height = 2 * CHp + MG * 3; const cx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.userData.propia = true;
  const mat = new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0, roughness: 0.95 });
  const hL = (W - 0.1) * cv.height / cv.width, lam = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, hL), mat); lam.geometry.userData.propia = true; lam.position.set(0, 0.22 + hL / 2, d / 2 + 0.004); lam.receiveShadow = true; lam.userData.vivo = true; g.add(lam);
  // el farol de la noche, colgado del brazo, y su charco de luz sobre la pared
  const fo = farol(K, { encendido: true }); fo.position.set(W / 2 - 0.1, H + 0.2, 0.62); fo.scale.setScalar(1.6); fo.userData.vivo = true; g.add(fo);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura('anpz-halo', 64, 64, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,210,140,0.85)'); gr.addColorStop(0.4, 'rgba(255,180,100,0.3)'); gr.addColorStop(1, 'rgba(255,160,80,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); halo.scale.set(1.4, 1.4, 1); halo.position.set(W / 2 - 0.1, H + 0.1, 0.65); halo.userData.vivo = true; g.add(halo);
  let firma = '';
  const dibujar = estado => {
    const c = cx; c.fillStyle = '#f6f0e0'; c.fillRect(0, 0, cv.width, cv.height); c.strokeStyle = AN.ocre; c.lineWidth = 12; c.strokeRect(6, 6, cv.width - 12, cv.height - 12);
    FAMILIAS.forEach((f, i) => {
      const fila = i < cw ? 0 : 1, col = fila ? i - cw : i, x0 = MG + col * CWp, y0 = MG + fila * (CHp + MG), e = estado[i], dif = DIFICILES.includes(f);
      const R = (x, y, w, h, r = 10) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
      R(x0 + 5, y0 + 4, CWp - 10, CHp - 8);
      if (!e.v) { c.fillStyle = 'rgba(255,255,255,0.4)'; c.fill(); c.strokeStyle = '#d3c7ab'; c.lineWidth = 4; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(120,100,70,0.25)'; c.font = '900 64px "Avenir Next","Arial Black",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f, x0 + CWp / 2, y0 + 62); return; }
      const k = e.b * (e.v >= 1 ? 1 : 0.55), base = new THREE.Color(COLORES[i % COLORES.length]), crema = new THREE.Color('#f6f0e0'), col2 = crema.clone().lerp(base, Math.max(0.12, k));
      c.fillStyle = '#' + col2.getHexString(); c.fill();
      if (e.v < 1) { c.save(); c.clip(); c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 7; for (let z = -CHp; z < CWp + CHp; z += 18) { c.beginPath(); c.moveTo(x0 + z, y0); c.lineTo(x0 + z + CHp, y0 + CHp); c.stroke(); } c.restore(); R(x0 + 5, y0 + 4, CWp - 10, CHp - 8); }
      c.strokeStyle = dif ? 'rgba(60,30,20,' + (0.4 + 0.5 * k) + ')' : 'rgba(80,50,25,' + (0.25 + 0.5 * k) + ')'; c.lineWidth = e.fija ? 9 : dif ? 6 : 4; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(40,26,16,' + (0.3 + 0.7 * k) + ')';
      c.font = '900 66px "Avenir Next","Arial Black",Arial,sans-serif'; c.fillText(f, x0 + CWp / 2, y0 + 58);
      c.font = '800 21px "Avenir Next",Arial,sans-serif';
      const sil = f === 'ão' ? ['ão', 'ãe', 'õe', '', ''] : VOC.map(v => f + v);
      sil.forEach((t, j) => c.fillText(t, x0 + CWp / 2, y0 + 108 + j * 17));
      if (e.fija) { c.fillStyle = '#5a4030'; c.beginPath(); c.arc(x0 + CWp / 2, y0 + 14, 7, 0, PI * 2); c.fill(); }
    });
  };
  g.userData.vivo = true;
  let tPrev = null, kN = 0;
  g.userData.actualizar = g.actualizar = (mural = {}, brillos = {}, t = 0, op = {}) => {
    const dt = tPrev === null ? 1 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    const br = typeof brillos === 'function' ? brillos : f => (brillos[f] ?? (mural[f] && mural[f].v ? 1 : 0));
    const estado = FAMILIAS.map(f => { const m = mural[f] || {}; const b = m.v ? Math.round(Math.max(0, Math.min(1, br(f))) / 0.04) * 0.04 : 0; return { v: m.v || 0, b, fija: !!m.fija }; });
    const clave = estado.map(e => e.v + ':' + e.b.toFixed(2) + (e.fija ? 'f' : '')).join('|');
    if (clave !== firma) { dibujar(estado); tex.needsUpdate = true; firma = clave; }
    kN += ((op.noche ? 1 : 0) - kN) * Math.min(1, dt * 1.5);
    mat.emissiveIntensity = 0.3 + 0.25 * kN;   // de día un poco de luz propia: la pared mira a la cámara y el sol le pega de costado halo.material.opacity = 0.75 * kN; halo.visible = kN > 0.01;
  };
  g.userData.actualizar({}, {}, 0);
  const Fm = FIJOS.mural; g.position.set(Fm.x, 0, Fm.z); g.rotation.y = Fm.ry;
  g.userData.ficha = { titulo: 'El mural de las familias', texto: 'Lo mejor de cada familia silábica en los cuatro círculos: se llena familia por familia, y la que no se usa se va apagando hasta que se practica.' };
  g.name = 'mural-vivo';
  return g;
}

/* ============================================================
   LA LLEGADA DE LOS VECINOS Y FREIRE
   llegadaVecinos(K) → Group con actualizar(activo, t): activo = al atardecer (o cuando se encienden los círculos). Ocho
   vecinos caminan desde sus casas (HOGARES) por la calle hacia la puerta de cada círculo con su silla al hombro, su banco o su
   tamborete en la mano; al llegar se van adentro (desaparecen en la puerta) y otro sale de su casa. Sin activo, se van.
   freireVivo(K) → Group con actualizar(estado, t): estado = S.freireAn: 0 no está; 1 espera al final del camino de Natal
   (ESPERA_FREIRE) con su carpeta; 2 camina a la sala del círculo (LUGAR_FREIRE) y se queda, de cara a la sala, conversando.
   ============================================================ */
export function llegadaVecinos(K) {
  const raiz = new THREE.Group(); raiz.name = 'llegada-vecinos'; raiz.userData.vivo = true;
  const tipos = [['campesino', 'silla'], ['campesina', 'tamborete'], ['albanil', 'banco'], ['lavandera', 'silla'], ['vaquero', null], ['mayor', 'tamborete'], ['nino', null], ['campesina', 'silla']];
  const H = L.HOGARES, Cs = L.CIRCULOS;
  const v = tipos.map(([tp, ll], i) => { const p = personaJuego(K, { tipo: tp, semilla: 80 + i, lleva: ll }); p.obj.visible = false; raiz.add(p.obj); const a = H[i % H.length], b = Cs[i % Cs.length]; return { p, a: [a[0], a[1]], b: [b.px, b.py], fase: i * 0.13, alfa: 0 }; });
  let tPrev = null;
  raiz.userData.actualizar = raiz.actualizar = (activo = false, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    for (const q of v) {
      q.alfa += ((activo ? 1 : 0) - q.alfa) * Math.min(1, dt * 0.8);
      const L0 = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), per = L0 / 0.5 + 4, u = ((t / per + q.fase) % 1 + 1) % 1, k = Math.min(1, u * per / (L0 / 0.5));
      const on = q.alfa > 0.5 && k < 0.999; q.p.obj.visible = on; if (!on) continue;
      q.p.obj.position.set(q.a[0] + (q.b[0] - q.a[0]) * k, 0, q.a[1] + (q.b[1] - q.a[1]) * k); q.p.obj.rotation.y = mirar(q.a[0], q.a[1], q.b[0], q.b[1]);
      q.p.anim(t, { pose: 'andar', dt });
    }
  };
  return raiz;
}
export function freireVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'freire-vivo'; raiz.userData.vivo = true;
  const p = personaJuego(K, { tipo: 'freire' }); p.obj.visible = false; raiz.add(p.obj);
  p.obj.scale.setScalar(1.1);   // un poco más alto que la gente; y de traje gris desde el 2026-12-01: de claro, sobre la tierra clara y junto a Marcos Guerra, se perdía
  p.obj.userData.ficha = { titulo: 'Paulo Freire', texto: NOMBRADOS.freire().texto };
  const E = L.ESPERA_FREIRE, Lf = L.LUGAR_FREIRE; let x = E.x, z = E.y, tPrev = null;
  raiz.userData.actualizar = raiz.actualizar = (estado = 0, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    p.obj.visible = estado >= 1; if (!estado) { x = E.x; z = E.y; return; }
    const meta = estado >= 2 ? Lf : E, dx = meta.x - x, dz = meta.y - z, d = Math.hypot(dx, dz);
    if (d > 0.02) { const k = Math.min(1, 0.55 * dt / d); x += dx * k; z += dz * k; p.obj.rotation.y = Math.atan2(dx, dz); p.anim(t, { pose: 'andar', dt }); }
    else { p.obj.rotation.y = estado >= 2 ? mirar(x, z, CENTROS.sala[0], CENTROS.sala[1]) : mirar(x, z, Lf.x, Lf.y); p.anim(t, { pose: estado >= 2 ? 'narrar' : 'quieto', dt }); }
    p.obj.position.set(x, 0, z);
  };
  return raiz;
}
