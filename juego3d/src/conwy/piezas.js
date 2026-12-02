/* ============================================================
   conwy/piezas · LAS PIEZAS, LAS CASAS VIVAS, EL TREN Y LA GENTE de Conwy en el juego (época id 12, la radio y la Segunda
   Guerra Mundial, desde septiembre de 1939: docs/era12-plan.md, docs/balance-epoca12.md, «El contrato con Lumbre 3D»).
   La hoja de etapas: juego3d/bocetos/conwy-etapas.html. La geometría viene de lugares.js (el tablero A de la hoja). ESCALA: el
   castillo a ×1 (el héroe no se achica); los edificios de pueblo.js, la sala y las casas de alojar.js a 0,72 de su tamaño de
   hoja (que ya es ×1,4), como conwy/tablero.js. La gente mide lo del kit (niño ~0,64, adulto ~0,9). SOBRIA: nada de violencia.

   EL CONTRATO (el mismo molde que santiniketan/piezas.js; epocas/epoca12.js lo consume). Todo en baldosas (x, y del juego = x, z):
   - ANCLAS[id] = { x, y, alto }: el punto que se toca y donde va el rótulo. Las de los seis saberes son el origen de su pieza:
     crear(K, n) devuelve P = pieza(ANCLAS[id]) y la época pone P.obj.position.set(ancla.x, 0, ancla.y) (la granja ya viene
     levantada sobre su loma).
   - PIEZAS: [{ id, i, crear(K, n) }]: 117 radio (la casa de la radio con su mástil), 118 estacion (la evacuación: el andén con
     la mesa de las etiquetas y la marquesina; la vía es del valle), 119 escuela (el turno doble; su etapa 3 es el paseo de
     naturaleza: la mesa de la naturaleza y el huerto escolar, porque la barraca es del saber 6), 120 correos (lo que dicen los
     niños: el correo, el toldo del WVS, el tablón del mapa y la cabina), 121 granja (entrenar a millones: el huerto, el granero,
     el tractor), 122 horsa (la secundaria para todos: el aviso de la ley de 1944, la barraca HORSA y el cartel del art. 26).
     n = 0 sin crear: la 122 es un solar con estacas; las otras cinco son edificios que ya estaban en 1939 y muestran su etapa 1
     con el tablón de avisos y los sacos de arena del que espera; n = 1, 2, 3 (S.tecs[i].nivel, al menos 1 si está creado).
   - CUERPOS[id] = { x, y, esc, ry, caja: [x0, y0, x1, y1] }.
   - EL HÉROE: castilloJuego(K, { etapa }) (castillo.js: 1 la llegada, 2 el muelle con las barcas, 3 los banderines del regreso
     de 1945), ya puesto en CASTILLO con su giro. No crece.
   - LO FIJO: salaJuego(K, { etapa }) (la sala del pueblo: tocarla abre #alojar; etapa = la de 118: 2 la mesa del té, 3 la
     cocina), capillaJuego(K, { etapa }) (su etapa 2, la sacristía como aula, va con el turno doble), buzonJuego(K) (el buzón rojo
     con la carta asomando y el saco del correo: las cartas), herenciaJuego(K) (el estante de Freinet), fijos(K, { etapa }) con
     todo puesto (userData { sala, capilla, buzon, herencia }). FIJOS dice dónde va cada uno.
   - LOS VIVOS: casasVivas(K), trenVivo(K), salaViva(K) y gwrychVivo(K) (ver sus comentarios); radioSecreto(K) en maquetas.js.
   - SITIOS y MAQUETAS (la sala abierta, el aula de la radio, el secreto).
   - LA GENTE: aPersona(op) y opcionesJuegoCw(op) (para crearPersona del juego) + decorar(K, p, op) (los sombreros, la etiqueta
     y la caja de la máscara de los evacuados, la maleta, el cuaderno de Isaacs, el bolso de Lady Reading, la campanilla, el
     banderín, la azada); gente(K, x, z, giro, op) (la hoja); las constantes ISAACS, READING, MAESTRA_LIVERPOOL, MAESTRA_GALESA,
     JEFE, MADRIJ y las funciones evacuado(k), evacuada(k), wvs(k), vecino(k), vecina(k), granjero(k), granjera(k), joven(k).
   ============================================================ */
import * as THREE from 'three';
import { pieza } from '../piezas.js';
import { normalesDeTinta } from '../kit.js';
import { mergeGeometries } from '../../vendor/addons/BufferGeometryUtils.js';
import { crearPersona } from '../actores.js';
import { CW, pon, r2, O, h3, fundir, textura, propia, cinta, sacos, maleta as maletaCw, tren as trenCw, opcionesGente, gente as genteCw, mirar } from './comun.js';
import { castillo } from './castillo.js';
import { sala, casaTipo, buzonCarta } from './alojar.js';
import { escuela as escuelaP, estacion as estacionP, capilla as capillaP, granja as granjaP, correos as correosP, radio as radioP, barraca, cartel } from './pueblo.js';
import { isaacs as isaacsH, ladyReading, maestraLiverpool, maestraGalesa, jefeEstacion, madrij as madrijH, joven as jovenH, grupoGwrych, sacoCorreo, estante, azada } from './gente.js';
import * as L from './lugares.js';

export { salaAbierta, aulaRadio, radioSecreto, SITIOS_AULA } from './maquetas.js';

const PI = Math.PI, SE = 0.72;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const f3 = v => +v.toFixed(3);
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }
/* FUNDIR CON COLORES POR VÉRTICE: todo lo quieto, opaco y sin mapa de obj se vuelve UNA malla con el color de cada pieza en sus
   vértices (y su tinta); lo que tiene mapa (la piedra, la pizarra) se funde después por material. Lo vivo (userData.vivo o
   userData.animar, el humo) y lo instanciado quedan aparte. Las casas tienen veinte colores: con fundir() eran veinte llamadas */
function fundirVC(K, obj, grosor = 0.004) {
  obj.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), m = new THREE.Matrix4(), geos = [], quitar = [];
  const andar = o => { for (const h of o.children) {
    if (h.userData.vivo || h.userData.animar || h.userData.persona) continue;
    const ok = h.isMesh && !h.isInstancedMesh && !h.isSkinnedMesh && !h.userData.tinta && h.visible && h.material && !Array.isArray(h.material) && !h.material.map && !h.material.transparent && !h.material.vertexColors && !(h.material.emissiveIntensity > 0 && h.material.emissive && h.material.emissive.getHex()) && h.children.every(c => c.userData.tinta);
    if (ok) {
      const g = h.geometry.index ? h.geometry.toNonIndexed() : h.geometry.clone();
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
      g.applyMatrix4(m.multiplyMatrices(inv, h.matrixWorld));
      const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), c = h.material.color; for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); geos.push(g); quitar.push(h);
    } else andar(h);
  } };
  andar(obj);
  quitar.forEach(h => h.parent.remove(h));
  if (geos.length) { const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); if (geo) { geo.userData.propia = true; obj.add(K.malla(geo, K.mat('#ffffff', { vertexColors: true }), { grosor })); } }
  fundir(K, obj, grosor);
  return obj;
}
function sinGente(obj) { const q = []; obj.traverse(o => { if (o !== obj && o.userData.persona) q.push(o); }); q.forEach(o => o.parent && o.parent.remove(o)); return obj; }
/* la altura del suelo: la loma de la granja (la misma fórmula del tablero y de lugares.LOMA) */
export const alturaLoma = (x, z) => { const Lm = L.LOMA; return Lm.alto * (1 - sm(Lm.r0, Lm.r1, Math.hypot(x - Lm.x, z - Lm.z))); };
const MOTOR = { get tren() { return typeof TREN_CADA_CW !== 'undefined' ? TREN_CADA_CW : 150; }, get trenes() { return typeof TRENES_CW !== 'undefined' ? TRENES_CW.length : 5; } };

/* ============================================================
   EL TABLERO: dónde va cada cosa (de lugares.js)
   ============================================================ */
/* los seis saberes: el centro de su pieza (los de lugares), su giro y lo que mide su etapa 3 (w × d antes de girar, ya a 0,72) */
const SB = {
  radio: { i: 117, x: L.RADIO.x, y: L.RADIO.y, ry: 0, w: 1.75, d: 1.75, rot: L.RADIO },
  estacion: { i: 118, x: L.ESTACION.x, y: L.ESTACION.y, ry: PI / 2, w: 3.63, d: 1.6, rot: { rx: 5.39, ry: 13.9 } },
  escuela: { i: 119, x: L.ESCUELA.x, y: L.ESCUELA.y, ry: 0, w: 3.4, d: 2.3, rot: L.ESCUELA },
  correos: { i: 120, x: L.CORREOS.x, y: L.CORREOS.y, ry: 0, w: 2.0, d: 1.5, rot: L.CORREOS },
  granja: { i: 121, x: L.GRANJA.x, y: L.GRANJA.y, ry: 0, w: 2.6, d: 2.2, rot: L.GRANJA },
  horsa: { i: 122, x: L.HORSA.x, y: L.HORSA.y, ry: 0, w: 1.8, d: 0.62, rot: { rx: L.HORSA.x - 0.4, ry: L.HORSA.y + 0.62 } },
};
const ALTO_ROT = { radio: 1.75, estacion: 1.75, escuela: 1.5, correos: 1.25, granja: 1.4, horsa: 1.0 };
export const ANCLAS = (() => {
  const A = {};
  for (const [id, s] of Object.entries(SB)) A[id] = { x: s.rot.rx, y: s.rot.ry, alto: ALTO_ROT[id] + (id === 'granja' ? alturaLoma(s.rot.rx, s.rot.ry) : 0) };
  Object.assign(A, {
    castillo: { x: L.ROTULO_CASTILLO.x, y: L.ROTULO_CASTILLO.y, alto: 3.75 },
    sala: { x: L.SALA.rx, y: L.SALA.ry, alto: 1.9 },
    anden: { x: L.ANDEN.x, y: L.ANDEN.y, alto: 1.15 },
    capilla: { x: L.CAPILLA.rx, y: L.CAPILLA.ry, alto: 1.6 },
    buzon: { x: L.BUZON.x, y: L.BUZON.y, alto: 1.15 },
    herencia: { x: L.HERENCIA.x, y: L.HERENCIA.y, alto: 1.15 },
    reading: { x: L.READING.x, y: L.READING.y, alto: 1.45 },
    secreto: { x: L.SECRETO.x, y: L.SECRETO.y, alto: 1.0 },
  });
  return A;
})();
const A = ANCLAS;
export const CUERPOS = (() => {
  const C = {};
  for (const [id, s] of Object.entries(SB)) { const cr = Math.abs(Math.cos(s.ry)) > 0.5, w = (cr ? s.w : s.d) / 2, d = (cr ? s.d : s.w) / 2, ox = id === 'estacion' ? 0.35 : 0, oz = ['escuela', 'granja', 'radio', 'correos'].includes(id) ? 0.45 : 0; C[id] = { x: s.x, y: s.y, esc: SE, ry: s.ry, caja: [f3(s.x - w + ox), f3(s.y - d + oz), f3(s.x + w + ox), f3(s.y + d + oz)] }; }
  return C;
})();
export const FIJOS = {
  castillo: { x: L.CASTILLO.x, z: L.CASTILLO.y, ry: L.CASTILLO.ry },
  sala: { x: L.SALA.x, z: L.SALA.y, ry: 0, esc: SE },
  capilla: { x: L.CAPILLA.x, z: L.CAPILLA.y, ry: 0, esc: SE },
  buzon: { x: L.BUZON.x, z: L.BUZON.y, ry: -PI / 4 },
  herencia: { x: L.HERENCIA.x, z: L.HERENCIA.y, ry: 0, esc: 0.8 },
  secreto: { x: L.SECRETO.x, z: L.SECRETO.y, ry: PI / 2 },
};
export const MAQUETAS = {
  sala: { x: L.SALA.x, y: 0, z: L.SALA.y, esc: 1, ry: 0 },
  aula: { x: L.RADIO.x, y: 0, z: L.RADIO.y + 0.25, esc: 0.8, ry: 0 },
  secreto: { x: L.SECRETO.x, y: 0, z: L.SECRETO.y, esc: 1, ry: PI / 2 },
};

/* ============================================================
   LOS SEIS SABERES
   ============================================================ */
const MT_ = new WeakMap();
function matTexto(K, clave, tex) { let m = MT_.get(K); if (!m) MT_.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, K.matMapa(tex)); return m.get(clave); }
function texAviso(clave, lineas, { w = 160, h = 112, fondo = '#efe8d4', tinta = '#2a2a2e', borde = '#7a2c2a' } = {}) {
  return textura('cwpz-' + clave, w, h, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h); g.strokeStyle = borde; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
    const Lh = [].concat(lineas), lh = (h - 18) / Lh.length; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    Lh.forEach((t, i) => { let f = Math.floor(lh * (i ? 0.58 : 0.74)); g.font = `bold ${f}px Georgia, serif`; while (g.measureText(t).width > w - 18 && f > 7) { f--; g.font = `bold ${f}px Georgia, serif`; } g.fillText(t, w / 2, 9 + lh * (i + 0.5)); });
  });
}
/* el tablón de avisos en dos postes (frente a +z), con su hoja impresa */
function tablon(K, clave, lineas, { w = 0.42, h = 0.3, alto = 0.62 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) bx(g, K, 0.03, alto, 0.03, '#5a4a38', s * (w / 2 - 0.02), alto / 2, 0, O(0.0012));
  bx(g, K, w + 0.04, h + 0.04, 0.025, '#6e5a44', 0, alto - h / 2, 0, O(0.0015));
  const l = new THREE.Mesh(propia(new THREE.PlaneGeometry(w - 0.04, h - 0.04)), matTexto(K, clave, texAviso(clave, lineas))); l.position.set(0, alto - h / 2, 0.014); g.add(l);
  return g;
}
/* lo que espera (la etapa 0 de los cinco que ya estaban): el tablón con el aviso y los sacos de arena */
function espera(K, clave, lineas) { const g = new THREE.Group(); const t = tablon(K, clave, lineas); t.position.set(-0.25, 0, 0); g.add(t); const s = sacos(K, { w: 0.4 }); s.position.set(0.35, 0, 0.05); g.add(s); return g; }
/* el solar de la barraca: el césped marcado con estacas y cordel, la pila de paneles y el tablón */
function solar(K, w, d) {
  const g = new THREE.Group();
  bx(g, K, w, 0.01, d, '#b9b28e', 0, 0.005, 0, { sinTinta: true, sombra: false });
  const est = []; const nX = Math.max(2, Math.round(w / 0.45)); for (let i = 0; i <= nX; i++) est.push([-w / 2 + i * w / nX, -d / 2], [-w / 2 + i * w / nX, d / 2]); est.push([-w / 2, 0], [w / 2, 0]);
  est.forEach(([x, z]) => bx(g, K, 0.022, 0.18, 0.022, '#7a6448', x, 0.09, z, O(0.001)));
  const E = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
  for (let i = 0; i < 4; i++) { const a = E[i], b = E[(i + 1) % 4], Lc = Math.hypot(b[0] - a[0], b[1] - a[1]), m = bx(g, K, Lc, 0.007, 0.007, '#efe6cf', (a[0] + b[0]) / 2, 0.15, (a[1] + b[1]) / 2, { sinTinta: true }); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); }
  for (let i = 0; i < 5; i++) bx(g, K, 0.62, 0.03, 0.26, i % 2 ? '#d9d3bd' : '#c9c3ad', 0.3, 0.015 + i * 0.031, -0.02, O(0.0012));
  return g;
}
/* el cuerpo de un saber en su sitio, girado, a 0,72 y sobre el suelo (la loma), dentro de su pieza */
function cuerpo(P, id, obj, esc = SE) { if (P.K) fundirVC(P.K, obj); const s = SB[id]; obj.scale.multiplyScalar(esc); obj.rotation.y = s.ry; obj.position.copy(P.en(s.x, s.y)); obj.position.y = id === 'granja' ? alturaLoma(s.x, s.y) : 0; P.obj.add(obj); P.vivos.push(animador(obj)); return obj; }
/* lo que va delante de la puerta de un saber (en su marco, sin escalar: x, z en baldosas del tablero desde el centro) */
function delante(P, id, obj, lx, lz) { const s = SB[id], c = Math.cos(s.ry), n = Math.sin(s.ry); const x = s.x + lx * c + lz * n, z = s.y - lx * n + lz * c; obj.position.copy(P.en(x, z)); obj.position.y = id === 'granja' ? alturaLoma(x, z) : 0; obj.rotation.y = s.ry; P.obj.add(obj); return obj; }
const etapaDe = n => Math.max(0, Math.min(3, Math.round(n || 0)));

/* 117 · LA RADIO ESCOLAR (la BBC para las escuelas, desde 1924): la casa de la radio. 1 un hilo entre dos postes; 2 el mástil;
   3 el receptor grande bajo el alero y los bancos de los que escuchan */
export function radio(K, n) {
  const P = Object.assign(pieza(A.radio), { K }), e = etapaDe(n);
  cuerpo(P, 'radio', sinGente(radioP(K, { etapa: Math.max(1, e) })));
  if (!e) delante(P, 'radio', espera(K, 'radio0', ['B.B.C.', 'SCHOOL BROADCASTS']), -0.6, 1.25);
  return P;
}
/* 118 · LA EVACUACIÓN (1-IX-1939): la estación, del lado del castillo, girada como la vía. 1 el andén pelado; 2 la mesa de las
   etiquetas y media marquesina; 3 la marquesina entera, el reloj y la carretilla. Sin su vía (la pone el valle) */
export function estacion(K, n) {
  const P = Object.assign(pieza(A.estacion), { K }), e = etapaDe(n), p = estacionP(K, { etapa: Math.max(1, e) });
  const g0 = p.children[0]; if (g0) g0.children.filter(o => Math.abs(o.position.z - 1.4) < 0.01 && Math.abs(o.position.x) < 0.01 && Math.abs(o.position.y) < 0.01).forEach(o => g0.remove(o));
  cuerpo(P, 'estacion', sinGente(p));
  if (!e) delante(P, 'estacion', espera(K, 'estacion0', ['LMS', 'NOTICE TO PASSENGERS']), 1.25, 0.45);
  return P;
}
/* la mesa de la naturaleza y el huerto escolar (la etapa 3 del turno doble: el paseo con el maestro de la ciudad) */
function naturaleza(K) {
  const g = new THREE.Group();
  bx(g, K, 0.5, 0.03, 0.26, '#9a6a3e', 0, 0.3, 0, O(0.0015));
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) bx(g, K, 0.025, 0.3, 0.025, '#573620', sx * 0.22, 0.15, sz * 0.1, { sinTinta: true });
  [['#cfe0e6', -0.16], ['#d9e6cf', 0.0], ['#e6dccf', 0.15]].forEach(([c, x]) => { pon(g, K.malla(K.cilindro(0.035, 0.035, 0.09, 8), c, O(0.001)), x, 0.36, 0.02); pon(g, K.malla(K.esfera(0.025, 0.4), '#6a8a4a', { sinTinta: true }), x, 0.36, 0.02); });
  for (let i = 0; i < 3; i++) bx(g, K, 0.08, 0.006, 0.05, ['#b4843a', '#8a9a4a', '#c9a54a'][i], -0.12 + i * 0.11, 0.318, -0.08, { sinTinta: true });
  // el huerto: tres surcos con sus matas, la regadera y la estaca con el letrero
  const H = new THREE.Group(); H.position.set(0.05, 0, 0.55); g.add(H);
  bx(H, K, 0.7, 0.04, 0.42, '#6b4f37', 0, 0.02, 0, O(0.0015));
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) pon(H, K.malla(K.cono(0.035, 0.09, 4), f === 1 ? '#7aa44e' : '#5f8f3e', { sinTinta: true }), -0.28 + i * 0.11, 0.08, -0.13 + f * 0.13);
  pon(H, K.malla(K.cilindro(0.04, 0.045, 0.08, 8), '#7a8a90', O(0.001)), 0.42, 0.04, 0.1);
  return g;
}
/* 119 · EL TURNO DOBLE (otoño de 1939): la escuela del pueblo. 1 la compartida; 2 el ala nueva (y la antena); 3 el paseo de
   naturaleza: la mesa de la naturaleza y el huerto escolar en lugar de la barraca de la hoja (la barraca es del saber 6) */
export function escuela(K, n) {
  const P = Object.assign(pieza(A.escuela), { K }), e = etapaDe(n), p = escuelaP(K, { etapa: Math.max(1, e) });
  const g0 = p.children[0]; if (g0 && e >= 3) g0.children.filter(o => Math.abs(o.position.x + 1.55) < 0.02 && Math.abs(o.position.z - 0.8) < 0.02).forEach(o => g0.remove(o));
  cuerpo(P, 'escuela', sinGente(p));
  if (e >= 3) { const nt = naturaleza(K); nt.scale.setScalar(1.25); delante(P, 'escuela', nt, -1.55, 0.6); }
  if (!e) delante(P, 'escuela', espera(K, 'escuela0', ['CONWY SCHOOL', 'EVACUEES · 1939']), -1.25, 1.55);
  return P;
}
/* 120 · LO QUE DICEN LOS NIÑOS (1941): el correo. 1 el buzón; 2 el toldo del WVS; 3 el tablón del mapa de casas y la cabina K6 */
export function correos(K, n) {
  const P = Object.assign(pieza(A.correos), { K }), e = etapaDe(n);
  cuerpo(P, 'correos', sinGente(correosP(K, { etapa: Math.max(1, e) })));
  if (!e) delante(P, 'correos', espera(K, 'correos0', ['POST OFFICE', 'G.P.O.']), 0.85, 1.2);
  return P;
}
/* 121 · ENTRENAR A MILLONES (1941-1945): la granja de la ladera, sobre su loma. 1 la casa y los corderos; 2 el granero y el
   huerto; 3 el tractor (la filmina de la sala lo enseña), el trigal y la parva */
export function granja(K, n) {
  const P = Object.assign(pieza(A.granja), { K }), e = etapaDe(n);
  cuerpo(P, 'granja', sinGente(granjaP(K, { etapa: Math.max(1, e) })));
  if (!e) delante(P, 'granja', espera(K, 'granja0', ["WOMEN'S LAND ARMY", 'join today']), -0.95, 1.3);
  return P;
}
/* el cartel del artículo 26, en la puerta de la barraca */
function cartel26(K) {
  const g = new THREE.Group();
  bx(g, K, 0.44, 0.24, 0.02, '#6e5a44', 0, 0.36, 0, O(0.0012));
  const l = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.4, 0.2)), matTexto(K, 'art26', texAviso('art26', ['TODA PERSONA TIENE', 'DERECHO A LA EDUCACIÓN', 'Art. 26 · 1948'], { w: 200, h: 100, fondo: '#f4efe0', tinta: '#2f3a5a', borde: '#2f3a5a' }))); l.position.set(0, 0.36, 0.012); g.add(l);
  return g;
}
/* 122 · LA SECUNDARIA PARA TODOS Y EL DERECHO A LA EDUCACIÓN (1944, 1945, 1948): junto a la escuela (HORSA de lugares). 0 el
   solar; 1 la losa y el aviso de la ley de 1944; 2 la barraca HORSA de paneles; 3 el cartel del art. 26 en su puerta y el
   macetero de la entrada */
export function horsa(K, n) {
  const P = Object.assign(pieza(A.horsa), { K }), e = etapaDe(n), s = SB.horsa;
  if (!e) { const g = solar(K, s.w, s.d); cuerpo(P, 'horsa', g, 1); return P; }
  if (e === 1) {
    const g = new THREE.Group(); bx(g, K, s.w, 0.04, s.d, '#9a9486', 0, 0.02, 0, O(0.0015));
    for (let i = 0; i < 4; i++) bx(g, K, 0.6, 0.03, 0.24, i % 2 ? '#d9d3bd' : '#c9c3ad', 0.45, 0.055 + i * 0.03, 0, O(0.0012));
    cuerpo(P, 'horsa', g, 1);
    const t = tablon(K, 'ley1944', ['EDUCATION ACT 1944', 'secondary schooling', 'free for all']); delante(P, 'horsa', t, -0.55, 0.42);
    return P;
  }
  const b = barraca(K, { L: 1.7 / SE / 1.0, d: 0.52 / SE }); cuerpo(P, 'horsa', b);
  if (e >= 3) { const c = cartel26(K); delante(P, 'horsa', c, -0.4, 0.33); for (const x of [-0.75, -0.05]) { const m = K.malla(K.cilindro(0.06, 0.05, 0.08, 8), '#8a5a3a', O(0.001)); const q = new THREE.Group(); q.add(m); m.position.y = 0.04; pon(q, K.malla(K.esfera(0.06, 0.5), '#6a9a4a', { sinTinta: true }), 0, 0.12, 0); delante(P, 'horsa', q, x, 0.42); } const t = tablon(K, 'ley1944b', ['EDUCATION ACT 1944', 'secondary schooling', 'free for all'], { alto: 0.55 }); delante(P, 'horsa', t, 0.6, 0.42); }
  return P;
}
export const PIEZAS = [
  { id: 'radio', i: 117, crear: radio },
  { id: 'estacion', i: 118, crear: estacion },
  { id: 'escuela', i: 119, crear: escuela },
  { id: 'correos', i: 120, crear: correos },
  { id: 'granja', i: 121, crear: granja },
  { id: 'horsa', i: 122, crear: horsa },
];

/* ============================================================
   EL HÉROE Y LO FIJO
   ============================================================ */
export function castilloJuego(K, { etapa = 1 } = {}) {
  const c = castillo(K, { etapa: Math.max(1, Math.min(3, Math.round(etapa))) }); const F = FIJOS.castillo;
  c.position.set(F.x, 0, F.z); c.rotation.y = F.ry;
  c.userData.ficha = { titulo: 'El castillo de Conwy', texto: 'Eduardo I lo levantó entre 1283 y 1287, con sus ocho torres redondas. A su pie, el puente colgante de Telford (1826) y el tubular de Stephenson (1848), por donde llega el tren.' };
  fundirVC(K, c, 0.004);
  c.name = 'castillo-cw';
  return c;
}
export function salaJuego(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), s = sala(K, { etapa: Math.max(1, Math.min(3, Math.round(etapa))) }); s.scale.setScalar(SE); g.add(s); fundirVC(K, s, 0.004);
  const U = s.userData; g.userData.puerta = U.puerta ? [f3(L.SALA.x + U.puerta[0] * SE), f3(L.SALA.y + U.puerta[1] * SE)] : [L.SALA.rx, L.SALA.ry];
  g.userData.ficha = { titulo: 'La sala del pueblo', texto: 'Aquí esperan los niños que llegan en el tren, con su etiqueta, mientras las voluntarias del WVS reparten té. ¿Dónde vivirá cada uno?' };
  g.name = 'sala-cw';
  return g;
}
export function capillaJuego(K, { etapa = 1 } = {}) { const g = new THREE.Group(), c = capillaP(K, { etapa: Math.max(1, Math.min(3, Math.round(etapa))) }); c.scale.setScalar(SE); g.add(c); fundirVC(K, c, 0.004); g.userData.ficha = { titulo: 'La capilla galesa', texto: 'Con el turno doble, su sacristía se volvió aula para los que no cabían en la escuela.' }; return g; }
export function buzonJuego(K) {
  const g = new THREE.Group(), b = buzonCarta(K, { carta: true }); b.scale.multiplyScalar(0.62); g.add(b);
  const s = sacoCorreo(K, { atado: true }); s.scale.setScalar(0.9); s.position.set(0.35, 0, 0.1); s.rotation.y = 0.4; g.add(s);
  fundirVC(K, g, 0.003);
  g.userData.ficha = { titulo: 'El buzón rojo', texto: 'Aquí se juntan las cartas de los niños bien recibidos a sus familias. Una carta de casa calma al que extraña.' };
  return g;
}
export function herenciaJuego(K) { const e = estante(K); e.userData.ficha = { titulo: 'La herencia', texto: 'Freinet no estuvo en Gales: la correspondencia entre escuelas es suya, de Francia. Aquí los evacuados escriben a su escuela de Liverpool.' }; return e; }
export function fijos(K, { etapaSala = 1, etapaCapilla = 1 } = {}) {
  const g = new THREE.Group(), F = FIJOS, put = (o, f) => { o.position.set(f.x, 0, f.z); o.rotation.y = f.ry || 0; if (f.esc && f !== F.sala && f !== F.capilla) o.scale.setScalar(f.esc); g.add(o); return o; };
  const sa = put(salaJuego(K, { etapa: etapaSala }), F.sala), ca = put(capillaJuego(K, { etapa: etapaCapilla }), F.capilla), bu = put(buzonJuego(K), F.buzon), he = put(herenciaJuego(K), F.herencia);
  g.userData = { sala: sa, capilla: ca, buzon: bu, herencia: he };
  g.name = 'fijos-conwy';
  return g;
}

/* ============================================================
   LOS SITIOS
   ============================================================ */
const mira = (p, x, y) => ({ ...p, mira: { x: f3(x), y: f3(y) } });
/* el patio de la sala: dos filas delante del porche, sin pisar a Lady Reading (en (9,9, 10,05)) */
const PATIO = (() => { const l = []; for (const [z, xs] of [[9.82, [8.75, 9.05, 9.35, 10.45, 10.75, 11.05]], [10.18, [8.6, 8.9, 9.2, 10.6, 10.9, 11.2]]]) for (const x of xs) l.push(mira({ x, y: z, alto: 0 }, L.SALA.x, L.SALA.y)); return l; })();
export const SITIOS = {
  sala: { patio: PATIO, puerta: mira({ x: L.SALA.rx, y: L.SALA.ry, alto: 0 }, L.SALA.x, L.SALA.y), te: [mira({ x: 10.3, y: 9.75, alto: 0 }, 9.9, 10.4), mira({ x: 9.55, y: 9.75, alto: 0 }, 9.9, 10.4)] },
  anden: { bajan: [0, 1, 2, 3, 4].map(i => mira({ x: 5.55, y: f3(11.0 + i * 0.32), alto: 0.12 }, 6.5, 11.7)), banco: { x: 5.2, y: 11.25, alto: 0.12, mira: { x: 6.3, y: 11.3 }, sentado: true, asiento: 0.2 }, jefe: mira({ x: 5.65, y: 13.6, alto: 0.12 }, 6.25, 13.6) },
  escuela: { patio: [[-0.6, 1.2], [-0.2, 1.3], [0.2, 1.2], [0.6, 1.35]].map(([x, z]) => mira({ x: L.ESCUELA.x + x, y: L.ESCUELA.y + z, alto: 0 }, L.ESCUELA.x, L.ESCUELA.y + 0.5)), maestra: mira({ x: L.ESCUELA.x - 0.2, y: L.ESCUELA.y + 0.75, alto: 0 }, L.ESCUELA.x, L.ESCUELA.y + 1.5), naturaleza: mira({ x: L.ESCUELA.x - 1.55, y: L.ESCUELA.y + 1.0, alto: 0 }, L.ESCUELA.x - 1.55, L.ESCUELA.y + 0.6) },
  correos: { buzon: mira({ x: L.CORREOS.x - 0.3, y: L.CORREOS.y + 0.95, alto: 0 }, L.CORREOS.x - 0.3, L.CORREOS.y) },
  granja: { campo: [[0.6, 1.0], [0.95, 1.2], [1.25, 0.95]].map(([x, z]) => { const X = L.GRANJA.x + x, Z = L.GRANJA.y + z; return mira({ x: f3(X), y: f3(Z), alto: f3(alturaLoma(X, Z)) }, X, Z - 1); }) },
  horsa: { puerta: mira({ x: L.HORSA.x - 0.5, y: L.HORSA.y + 0.55, alto: 0 }, L.HORSA.x - 0.5, L.HORSA.y) },
  reading: mira({ x: L.READING.x, y: L.READING.y, alto: 0 }, 9.3, 11.2),
  isaacs: mira({ x: L.LUGAR_ISAACS.x, y: L.LUGAR_ISAACS.y, alto: 0 }, L.SALA.x, L.SALA.y + 1.2),
  buzon: mira({ x: L.BUZON.x + 0.35, y: L.BUZON.y - 0.4, alto: 0 }, L.BUZON.x, L.BUZON.y),
  secreto: { x: L.SECRETO.x, y: L.SECRETO.y, alto: 0, toque: { x: L.SECRETO.x - 0.05, y: L.SECRETO.y, alto: 0.45 } },
};
import { SITIOS_AULA as SA_ } from './maquetas.js';
SITIOS.aula = SA_.map(p => ({ x: f3(MAQUETAS.aula.x + p.x * MAQUETAS.aula.esc), y: f3(MAQUETAS.aula.z + p.z * MAQUETAS.aula.esc), alto: f3(p.alto * MAQUETAS.aula.esc), mira: { x: f3(MAQUETAS.aula.x + p.mira[0] * MAQUETAS.aula.esc), y: f3(MAQUETAS.aula.z + p.mira[1] * MAQUETAS.aula.esc) }, sentado: !!p.sentado, asiento: p.asiento || 0, maestra: !!p.maestra }));

/* ============================================================
   LA GENTE DE 1939
   Las opciones de crearPersona (comun.js) y lo que se cuelga después (decorar): comun.js pone los sombreros y la etiqueta en su
   gente() de la hoja, pero el juego crea con crearPersona; por eso aquí se repiten, con las mismas medidas.
   ============================================================ */
const NOMBRADOS = {
  isaacs: () => ({ ...opcionesGente('vecina', 2), colorRopa: '#6b6558', pelo: 'moño', colorPelo: '#9a9488', piel: 0, titulo: 'Susan Isaacs', texto: 'Psicóloga y maestra (1885-1948). En 1941 publicó la encuesta de los evacuados de Cambridge y les pidió a los niños que escribieran ellos mismos.' }),
  reading: () => ({ ...opcionesGente('wvs', 1), piel: 0, colorPelo: '#4a3a30', titulo: 'Lady Reading', texto: 'Fundó en 1938 el Servicio Voluntario de Mujeres, cuyas voluntarias recibieron a los evacuados. Dirigía desde Londres y no estuvo en Conwy: aquí habla como la voz de sus voluntarias.' }),
  maestraLiverpool: () => ({ ...opcionesGente('maestra', 1), colorRopa: CW.camel, titulo: 'La maestra de Liverpool', texto: 'Vino con sus alumnos en el tren: la escuela se movía.' }),
  maestraGalesa: () => ({ ...opcionesGente('maestra', 2), colorRopa: '#4a5f78', titulo: 'La maestra del pueblo', texto: 'Con el turno doble enseñaba de mañana a los suyos y de tarde a los evacuados.' }),
  jefe: () => ({ ...opcionesGente('jefe', 1), titulo: 'El jefe de estación', texto: 'Con su gorra de plato y su banderín verde: el que dice cuándo sale el tren.' }),
  madrij: () => ({ ropa: 'corta', sinFlecos: true, colorRopa: '#7a6446', pantalon: '#3d4a5c', zapato: '#3a2e26', piel: 0, pelo: 'corto', colorPelo: '#3a2c22', titulo: 'El madrij', texto: 'El joven guía del grupo de Gwrych. Los jóvenes llegaron solos, sin sus padres, desde la Europa de los nazis.' }),
  joven: s => ({ ropa: 'corta', sinFlecos: true, colorRopa: ['#53647a', '#6a6e4a', '#7a6a4c', '#4f5f5a', '#6d5a50'][s % 5], pantalon: s % 2 ? '#4a4f5e' : '#43505f', zapato: '#3a2e26', piel: Math.floor(h3(s, 2) * 1.99), pelo: s % 2 ? 'trenza' : 'corto', colorPelo: ['#3a2c22', '#6e4a2c', '#2a2420'][s % 3], titulo: 'Los jóvenes de Gwrych', texto: 'Unos doscientos jóvenes judíos llegaron solos de la Europa nazi en los Kindertransport y vivieron desde 1939 en el castillo de Gwrych, a unos 20 km, preparándose para una vida de granjeros.' }),
};
const BASE_TIPO = { isaacs: 'vecina', reading: 'wvs', maestraLiverpool: 'maestra', maestraGalesa: 'maestra', jefe: 'jefe', madrij: 'joven', joven: 'joven' };
export function aPersona(op = {}) {
  const { tipo = 'evacuado', semilla = 0, etiqueta, mascara, maleta, escala, pose, e, azada: az, ...resto } = op;
  const base = NOMBRADOS[tipo] ? NOMBRADOS[tipo](semilla) : opcionesGente(tipo, semilla);
  return { ...base, ...resto };
}
export const opcionesJuegoCw = op => aPersona(op);
/* los sombreros de 1939 (los de comun.js, en las unidades de la cabeza: una esfera de radio 0,2) */
function sombrero(K, cab, tipo, color, banda = null) {
  const add = (geo, c, p, esc = [1, 1, 1], rot = [0, 0, 0]) => { const m = K.malla(geo, c, O(0.004)); m.position.fromArray(p); m.scale.fromArray(esc); m.rotation.set(...rot); cab.add(m); return m; };
  if (tipo === 'gorra') { add(K.esfera(0.218, 0.6), color, [0, 0.09, -0.01], [1, 0.5, 1.04]); add(K.caja(0.22, 0.02, 0.14), color, [0, 0.1, 0.2], [1, 1, 1], [0.18, 0, 0]); if (banda) add(K.toro(0.2, 0.014, PI * 2, 0.5), banda, [0, 0.085, -0.01], [1, 1, 1], [PI / 2, 0, 0]); }
  else if (tipo === 'plana') { add(K.esfera(0.23, 0.6), color, [0, 0.1, 0.02], [1.02, 0.42, 1.12], [0.12, 0, 0]); add(K.caja(0.22, 0.018, 0.1), color, [0, 0.07, 0.22], [1, 1, 1], [0.25, 0, 0]); }
  else if (tipo === 'boina') add(K.esfera(0.235, 0.6), color, [0.02, 0.13, -0.02], [1.05, 0.38, 1.05], [0, 0, -0.15]);
  else if (tipo === 'cloche') { add(K.esfera(0.225, 0.7), color, [0, 0.07, -0.01], [1, 0.82, 1.02]); add(K.cilindro(0.26, 0.26, 0.016, 16), color, [0, 0.02, 0.01], [1, 1, 1], [0.12, 0, 0]); if (banda) add(K.toro(0.218, 0.014, PI * 2, 0.5), banda, [0, 0.08, -0.01], [1, 1, 1], [PI / 2, 0, 0]); }
  else if (tipo === 'fieltro') { add(K.cilindro(0.29, 0.29, 0.016, 16), color, [0, 0.15, -0.01]); add(K.cilindro(0.16, 0.19, 0.15, 14), color, [0, 0.22, -0.01]); if (banda) add(K.cilindro(0.192, 0.192, 0.04, 14), banda, [0, 0.175, -0.01]); }
  else if (tipo === 'visera') { add(K.cilindro(0.22, 0.2, 0.12, 14), color, [0, 0.16, -0.01]); add(K.cilindro(0.2, 0.2, 0.03, 14), banda || CW.filete, [0, 0.12, -0.01]); add(K.caja(0.2, 0.018, 0.12), '#141414', [0, 0.1, 0.19], [1, 1, 1], [0.2, 0, 0]); }
  else if (tipo === 'paja') { add(K.cilindro(0.29, 0.29, 0.014, 16), color, [0, 0.15, -0.01]); add(K.cilindro(0.15, 0.18, 0.12, 14), color, [0, 0.21, -0.01]); if (banda) add(K.cilindro(0.183, 0.183, 0.03, 14), banda, [0, 0.17, -0.01]); }
}
function etiquetaYMascara(K, tronco, { etiqueta = true, mascara = true } = {}) {
  if (etiqueta) {
    const e = K.malla(K.caja(0.13, 0.085, 0.012), CW.carton, O(0.0025)); e.position.set(0, 0.235, 0.165); e.rotation.x = -0.14; tronco.add(e);
    const l = K.malla(K.caja(0.09, 0.008, 0.013), '#7a7060', { sinTinta: true }); l.position.set(0, 0.245, 0.172); l.rotation.x = -0.14; tronco.add(l);
    for (const s of [-1, 1]) tronco.add(cinta(K, [s * 0.05, 0.27, 0.165], [s * 0.1, 0.37, 0.05], 0.012, '#d8cfb4', { sinTinta: true }));
  }
  if (mascara) {
    const c = K.malla(K.caja(0.15, 0.15, 0.11), CW.cajaMasc, O(0.003)); c.position.set(0.215, -0.03, 0.06); c.rotation.y = 0.35; tronco.add(c);
    const t = K.malla(K.caja(0.152, 0.02, 0.112), CW.cajaMascD, { sinTinta: true }); t.position.set(0.215, 0.035, 0.06); t.rotation.y = 0.35; tronco.add(t);
    tronco.add(cinta(K, [-0.11, 0.35, 0.09], [0.2, 0.05, 0.15], 0.026, '#c9b892', { e: 0.012 }));
    tronco.add(cinta(K, [-0.11, 0.35, -0.09], [0.2, 0.05, -0.04], 0.026, '#c9b892', { e: 0.012 }));
  }
}
function enMano(K, p, obj, mano = 'D') { p.sostener(obj, mano); return obj; }
/* lo que va encima de la persona del juego (p de crearPersona), según quién es; con hornear (por defecto) se funde en su malla */
export function decorar(K, p, op = {}, { hornear = true } = {}) {
  if (!p || !p.cabeza) return p;
  const desde = new Set(); p.obj.traverse(o => desde.add(o));
  decorar0(K, p, op);
  if (hornear) hornearEncima(p, desde);
  return p;
}
function decorar0(K, p, op = {}) {
  const { tipo = 'evacuado', semilla: s = 0 } = op, cab = p.cabeza, tronco = cab.parent, nino = tipo === 'evacuado' || tipo === 'evacuada';
  if (tipo === 'evacuado') sombrero(K, cab, 'gorra', [CW.marino, '#6a2a34', '#2f4a3a', '#3a3a44'][s % 4], s % 2 ? CW.filete : null);
  if (tipo === 'evacuada' && s % 3 !== 2) sombrero(K, cab, s % 3 ? 'boina' : 'cloche', ['#7a2e3a', CW.marino, '#3f5e4a'][s % 3]);
  if (tipo === 'wvs' || tipo === 'reading') { sombrero(K, cab, 'fieltro', CW.verdeWvs, CW.burdeo); tronco.add(pon(new THREE.Group(), K.malla(K.caja(0.06, 0.04, 0.01), CW.burdeo, { sinTinta: true }), -0.08, 0.27, 0.15)); }
  if (tipo === 'maestra' || tipo === 'maestraLiverpool' || tipo === 'maestraGalesa') sombrero(K, cab, 'cloche', s % 2 || tipo !== 'maestra' ? '#5a4a3a' : '#3d3f52', '#8a3a3a');
  if (tipo === 'maestro' || tipo === 'vecino') sombrero(K, cab, 'fieltro', '#45423e', '#2a2826');
  if (tipo === 'granjero' || tipo === 'madrij') sombrero(K, cab, 'plana', tipo === 'madrij' ? '#5a5246' : '#6a5e4c');
  if (tipo === 'jefe') sombrero(K, cab, 'visera', '#26304a', CW.filete);
  if (tipo === 'vecina' && s % 2) sombrero(K, cab, 'cloche', '#6a5a50');
  if (tipo === 'joven') { sombrero(K, cab, 'paja', '#d8c58c', '#6a5a3a'); p.obj.scale.multiplyScalar(0.88); }
  if (nino) etiquetaYMascara(K, tronco, { etiqueta: op.etiqueta ?? true, mascara: op.mascara ?? true });
  if (tipo === 'maestraLiverpool') etiquetaYMascara(K, tronco, { etiqueta: false, mascara: true });
  if ((nino && (op.maleta ?? s % 2 === 0)) || (tipo === 'maestraLiverpool' && op.maleta !== false)) { const m = maletaCw(K, { color: s % 3 ? CW.maleta : CW.maletaL }); m.rotation.y = PI / 2; m.position.set(0, -0.14, 0.02); enMano(K, p, m, 'I'); }
  if (tipo === 'isaacs') { const g = new THREE.Group(); pon(g, K.malla(K.caja(0.15, 0.2, 0.03), '#4f6a52', O(0.002)), 0, 0, 0); pon(g, K.malla(K.caja(0.135, 0.185, 0.034), '#efe8d4', { sinTinta: true }), 0.008, 0, 0); g.position.set(0, 0.2, 0.2); g.rotation.set(-0.55, 0, 0); tronco.add(g); }
  if (tipo === 'reading') { const g = new THREE.Group(); pon(g, K.malla(K.caja(0.18, 0.12, 0.07), '#4e3226', O(0.002)), 0, -0.07, 0); enMano(K, p, g, 'D'); }
  if (tipo === 'maestraGalesa') { const g = new THREE.Group(); pon(g, K.malla(K.cilindro(0.025, 0.07, 0.12, 10), '#c9a54a', O(0.0015)), 0, -0.08, 0); pon(g, K.malla(K.cilindro(0.02, 0.02, 0.1, 6), '#5a3a22', O(0.001)), 0, 0.04, 0); enMano(K, p, g, 'D'); }
  if (tipo === 'jefe') { const g = new THREE.Group(); pon(g, K.malla(K.cilindro(0.01, 0.01, 0.62, 5), '#5a4a38', O(0.001)), 0, 0.12, 0); pon(g, K.malla(K.caja(0.2, 0.14, 0.008), '#3f8a4f', O(0.0012)), 0.1, 0.34, 0); enMano(K, p, g, 'D'); }
  if ((tipo === 'joven' || tipo === 'madrij') && op.azada !== false) { const a = azada(K); if (op.azada === 'hombro' || tipo === 'madrij') { a.rotation.x = 2.35; a.position.set(0, 0.4, -0.38); } else { a.position.set(0.07, -0.285, 0.05); a.rotation.z = -0.1; } enMano(K, p, a, 'D'); }
  return p;
}
/* HORNEAR LO QUE LLEVA ENCIMA: los sombreros, la etiqueta, la caja de la máscara, la maleta y lo que tiene en la mano se funden
   en la malla con esqueleto de la persona (cada pieza pegada a su hueso, con el color de su material): la persona vuelve a
   costar dos llamadas de dibujo (su malla y su tinta) en vez de una por cada cosa. Lo que tiene mapa o es transparente queda
   aparte. desde: el conjunto de objetos que ya tenía la persona antes de decorarla */
function hornearEncima(p, desde) {
  let malla = null, casco = null; p.obj.traverse(o => { if (o.isSkinnedMesh) { if (o.userData.tinta) casco = o; else if (!malla) malla = o; } });
  if (!malla) return;
  const sk = malla.skeleton, bones = sk.bones, invBind = new THREE.Matrix4().copy(malla.bindMatrix).invert();
  p.obj.updateMatrixWorld(true);
  const nuevas = [], quitar = [];
  p.obj.traverse(o => {
    if (desde.has(o) || !o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.tinta || !o.material || Array.isArray(o.material) || o.material.map || o.material.transparent) return;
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
  const base = malla.geometry.clone(); base.deleteAttribute('nt');
  for (const a of Object.keys(base.attributes)) if (!['position', 'normal', 'color', 'skinIndex', 'skinWeight'].includes(a)) base.deleteAttribute(a);
  const geo = mergeGeometries([base, ...nuevas], false); if (!geo) return;
  normalesDeTinta(geo); geo.userData.propia = true;
  const vieja = malla.geometry; malla.geometry = geo; if (casco) casco.geometry = geo; vieja.dispose(); base.dispose(); nuevas.forEach(g => g.dispose());
  for (const o of quitar) { o.parent && o.parent.remove(o); }
  /* lo que quedó vacío (los grupos de la maleta o de la azada sin mallas) se queda: no cuesta nada */
}
/* la persona para la hoja: las de nombre con sus extras (gente.js); las demás, gente() de comun.js */
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'evacuado', semilla = 0, pose = 'quieto', e = {} } = op, ex = { semilla, pose, e };
  if (tipo === 'isaacs') return isaacsH(K, x, z, rot, ex);
  if (tipo === 'reading') return ladyReading(K, x, z, rot, ex);
  if (tipo === 'maestraLiverpool') return maestraLiverpool(K, x, z, rot, ex);
  if (tipo === 'maestraGalesa') return maestraGalesa(K, x, z, rot, ex);
  if (tipo === 'jefe') return jefeEstacion(K, x, z, rot, ex);
  if (tipo === 'madrij') return madrijH(K, x, z, rot, { ...ex, azada: op.azada ?? 'hombro' });
  if (tipo === 'joven') return jovenH(K, x, z, rot, { ...ex, chica: semilla % 2 === 1, azada: op.azada ?? 'hombro' });
  return genteCw(K, x, z, rot, { tipo, semilla, pose, e, etiqueta: op.etiqueta, mascara: op.mascara, maleta: op.maleta });
}
/* una persona del juego para los vivos: crearPersona con sus opciones y lo que lleva encima */
function personaJuego(K, op) { const p = crearPersona(K, aPersona(op)); decorar(K, p, op); p.obj.userData.persona = p; return p; }
export const ISAACS = { tipo: 'isaacs' }, READING = { tipo: 'reading' }, MAESTRA_LIVERPOOL = { tipo: 'maestraLiverpool' }, MAESTRA_GALESA = { tipo: 'maestraGalesa' }, JEFE = { tipo: 'jefe' }, MADRIJ = { tipo: 'madrij' };
export const evacuado = (k, x = {}) => ({ tipo: 'evacuado', semilla: k, ...x });
export const evacuada = (k, x = {}) => ({ tipo: 'evacuada', semilla: k, ...x });
export const wvs = (k, x = {}) => ({ tipo: 'wvs', semilla: k, ...x });
export const vecino = (k, x = {}) => ({ tipo: 'vecino', semilla: k, ...x });
export const vecina = (k, x = {}) => ({ tipo: 'vecina', semilla: k, ...x });
export const granjero = (k, x = {}) => ({ tipo: 'granjero', semilla: k, ...x });
export const granjera = (k, x = {}) => ({ tipo: 'granjera', semilla: k, ...x });
export const joven = (k, x = {}) => ({ tipo: 'joven', semilla: k, ...x });
export const maestra = (k, x = {}) => ({ tipo: 'maestra', semilla: k, ...x });

/* ============================================================
   LAS CASAS VIVAS: las nueve casas del gesto
   casasVivas(K, { etapa }) → Group (userData.vivo; en coordenadas del tablero: se agrega en el origen) con
   actualizar(alojados, t, { noche, etapa }) cada cuadro: alojados = S.alojadosCw (cada uno { id, casa: k de CASAS, n, par,
   separado }); t = tFrame; noche: el oscurecimiento (luzDia() bajo); etapa: la del «Cava por la victoria» (1 a 3).
   Cada casa se lee de lejos y SIN letreros: vacía (postigos azules cerrados, sin humo, la verja cerrada); bien recibido (humo en
   la chimenea, la ropa chica de color tendida, el niño jugando con su pelota delante); hermanos juntos (más ropa, dos o tres
   niños); el que extraña su casa, de forma continua con n: con n ≈ 0,25 deja de jugar y se queda quieto en la puerta, desde
   ≈ 0,45 camina al escalón y se sienta, desde 0,5 la casa pierde el humo y la ropa (la del estado «extraña»), y desde 0,7 la
   maleta aparece a su lado; y la casa de la que alguien volvió (la verja abierta, una prenda olvidada, la cortina de arriba a
   medio correr: cuando un niño con n alto desaparece de la lista, hasta que llegue otro). De noche, OSCURECIMIENTO: ninguna
   ventana encendida, las cortinas negras corridas en todas, los niños adentro.
   userData.estados(): el estado de cada casa (para el QA).
   ============================================================ */
const CASA_DIM = { granja: { w: 1.25, d: 0.62, pisos: 1 }, libros: { w: 1.0, d: 0.6, pisos: 2 }, galesa: { w: 0.95, d: 0.6, pisos: 2 }, hermanos: { w: 1.55, d: 0.62, pisos: 2 }, tienda: { w: 1.2, d: 0.6, pisos: 2 } };
const E_CASA = 1.4;   // la escala de alojar.js
/* las cortinas del oscurecimiento sobre cada ventana de una casa (en el marco de casaTipo antes de su ×1,4) */
function cortinas(K, tipo) {
  const g = new THREE.Group(), { w, d, pisos } = CASA_DIM[tipo], n = Math.max(2, Math.round(w / 0.32)), paso = w / n, ip = Math.floor(n / 2), z = d / 2 + 0.026;
  const tapa = (x, y, h, zz = z, ry = 0, ww = 0.12) => { const m = K.malla(K.caja(ww, h, 0.006), CW.cortina, { sinTinta: true, sombra: false }); m.position.set(x, y, zz); m.rotation.y = ry; g.add(m); };
  for (let i = 0; i < n; i++) { const x = -w / 2 + paso * (i + 0.5); if (i !== ip) tapa(x, pisos === 2 ? 0.22 : 0.24, 0.16); if (pisos === 2) tapa(x, 0.58, 0.14); }
  if (pisos === 2) tapa(w / 2 + 0.024, 0.58, 0.12, 0, PI / 2, 0.09);
  if (tipo === 'hermanos') { const ax = w / 2 + 0.36, aw = 0.78, an = Math.max(2, Math.round(aw / 0.32)), ap = aw / an; for (let i = 0; i < an; i++) if (i !== Math.floor(an / 2)) tapa(ax - aw / 2 + ap * (i + 0.5), 0.24, 0.16, 0.54 / 2 + 0.026); for (const sx of [-0.45, 0.45]) tapa(sx, 0.78 + 0.2, 0.08, 0.17 + 0.075 + 0.02, 0, 0.08); }
  return g;
}
export function casasVivas(K, { etapa: etapa0 = 1 } = {}) {
  const raiz = new THREE.Group(); raiz.name = 'casas-vivas'; raiz.userData.vivo = true;
  const casas = L.CASAS.map((c, i) => ({ ...c, i, y0: alturaLoma(c.x, c.y), cache: new Map(), actual: null, clave: '', volvio: false, noche: null, cort: null, pelota: null }));
  const variante = (c, estado, etapa) => {
    const k = estado + etapa; if (c.cache.has(k)) return c.cache.get(k);
    const g = new THREE.Group(), casa = casaTipo(K, c.tipo, { estado, etapa, gente: false }); casa.scale.setScalar(SE);
    const humo = []; casa.traverse(o => { if (o.userData.animar) humo.push(o); });
    humo.forEach(h => { h.userData.vivo = true; });
    fundirVC(K, casa, 0.005);   // lo quieto de la casa en una malla de colores por vértice (el humo queda aparte)
    g.add(casa); g.position.set(c.x, c.y0, c.y); g.visible = false; raiz.add(g);
    const U = casa.userData, info = { g, anim: t => humo.forEach(h => h.userData.animar(t)), puerta: [c.x + U.puerta[0] * SE, c.y + U.puerta[1] * SE], escalon: [c.x + U.escalon[0] * SE, c.y + U.escalon[1] * SE] };
    c.cache.set(k, info); return info;
  };
  for (const c of casas) {
    const cg = cortinas(K, c.tipo); cg.scale.setScalar(E_CASA * SE); cg.position.set(c.x, c.y0, c.y); fundirVC(K, cg, 0.002); cg.userData.vivo = true; cg.visible = false; raiz.add(cg); c.cort = cg;
    const b = K.malla(K.esfera(0.05, 0.5), CW.rojo, { sinTinta: true }); b.visible = false; raiz.add(b); c.pelota = b;
  }
  const ninos = new Map(), prev = new Map();
  const ninoDe = (id, tipo, s) => { const k = id + tipo; if (!ninos.has(k)) { const p = personaJuego(K, { tipo, semilla: s, etiqueta: false, mascara: false, maleta: false }); const m = maletaCw(K); m.scale.setScalar(0.64); m.visible = false; raiz.add(p.obj, m); ninos.set(k, { p, m, x: null, z: 0, pose: 'quieto', usado: false }); } return ninos.get(k); };
  let tPrev = null;
  raiz.userData.estados = () => casas.map(c => c.clave);
  raiz.userData.actualizar = raiz.actualizar = (alojados = [], t = 0, op = {}) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    const noche = !!op.noche, etapa = Math.max(1, Math.min(3, op.etapa ?? etapa0));
    for (const nn of ninos.values()) nn.usado = false;
    const vivos = new Map(alojados.map(a => [a.id + '|' + (a.id2 || 0), a]));
    for (const [k, a] of prev) if (!vivos.has(k) && a.n >= 0.8) { const c = casas.find(q => q.k === a.casa); if (c) c.volvio = true; }
    prev.clear(); for (const [k, a] of vivos) prev.set(k, { casa: a.casa, n: a.n || 0 });
    for (const c of casas) {
      const aqui = alojados.filter(a => a.casa === c.k);
      if (aqui.length) c.volvio = false;
      const nmax = aqui.reduce((m, a) => Math.max(m, a.n || 0), 0), cuenta = aqui.reduce((m, a) => m + (a.par ? 2 : 1), 0);
      const estado = !aqui.length ? (c.volvio ? 'volvio' : 'vacia') : nmax >= 0.5 ? 'extraña' : cuenta >= 2 ? 'hermanos' : 'recibido';
      const clave = estado + etapa;
      if (clave !== c.clave) { if (c.actual) c.actual.g.visible = false; c.actual = variante(c, estado, etapa); c.actual.g.visible = true; c.clave = clave; }
      c.actual.anim(t); c.cort.visible = noche;
      // los niños de la casa: los hermanos de una tarjeta son dos; cada uno en su lugar delante de la puerta
      const lista = []; aqui.forEach(a => { lista.push({ a, tipo: (a.id + (a.id2 || 0)) % 2 ? 'evacuada' : 'evacuado', s: a.id * 3 + (a.id2 || 0) }); if (a.par) lista.push({ a, tipo: 'evacuada', s: a.id * 3 + 7, segundo: true }); });
      let juega = false;
      lista.forEach((q, j) => {
        const nn = ninoDe(q.a.id + '-' + (q.a.id2 || 0) + (q.segundo ? 'b' : ''), q.tipo, q.s); nn.usado = true;
        const n = q.a.n || 0, P = c.actual.puerta, Es = c.actual.escalon, jx = (j - (lista.length - 1) / 2) * 0.32;
        let tx, tz, pose, ry = PI / 4, asiento = 0;
        const amp = 1 - sm(0.2, 0.42, n), fa = c.i * 1.3 + j * 2.1;
        if (n >= 0.45 && j === lista.findIndex(r => (r.a.n || 0) === n)) { tx = Es[0]; tz = Es[1] + 0.02; const cerca = nn.x !== null && Math.hypot(nn.x - tx, nn.z - tz) < 0.06; pose = cerca ? 'sentado' : 'andar'; asiento = 0.09; }
        else { const r = 0.16 * amp; tx = P[0] + jx + 0.1 + Math.cos(t * 1.1 + fa) * r; tz = P[1] + 0.22 + Math.sin(t * 1.1 + fa) * r * 0.7; pose = amp > 0.35 ? 'andar' : 'quieto'; if (amp > 0.35) { ry = Math.atan2(-Math.sin(t * 1.1 + fa), Math.cos(t * 1.1 + fa) * 0.7); juega = true; } }
        if (nn.x === null) { nn.x = tx; nn.z = tz; }
        const dx = tx - nn.x, dz = tz - nn.z, d = Math.hypot(dx, dz), v = pose === 'andar' && d > 0.05 ? 0.6 : 3;
        if (d > 0.001) { const k = Math.min(1, (v * dt) / d); nn.x += dx * k; nn.z += dz * k; if (d > 0.05 && v < 1) ry = Math.atan2(dx, dz); }
        const o = nn.p.obj; o.visible = !noche; o.position.set(nn.x, c.y0 + (pose === 'sentado' ? 0.05 : 0), nn.z); o.rotation.y = ry;
        nn.p.anim(t, { pose, asiento, dt });
        // la maleta, que aparece a su lado desde n = 0,7
        const km = sm(0.7, 0.82, n); nn.m.visible = !noche && km > 0.01; nn.m.scale.setScalar(0.64 * Math.max(0.01, km)); nn.m.position.set(Es[0] + 0.27, c.y0 + 0.07, Es[1] + 0.1); nn.m.rotation.y = 0.5;
      });
      c.pelota.visible = !noche && juega; if (juega) { const P = c.actual.puerta; c.pelota.position.set(P[0] + 0.32 + Math.sin(t * 2.3 + c.i) * 0.12, c.y0 + 0.05 + Math.abs(Math.sin(t * 4.6 + c.i)) * 0.12, P[1] + 0.3); }
    }
    for (const nn of ninos.values()) if (!nn.usado) { nn.p.obj.visible = false; nn.m.visible = false; nn.x = null; }
  };
  return raiz;
}

/* ============================================================
   EL TREN, LA SALA Y LOS DE GWRYCH
   ============================================================ */
/* la vía del andén: el tren corre por x = VIA[0], de la boca del tubo (z ≈ 1,9) hacia el frente; se detiene con la locomotora en
   Z_PARA (los coches a lo largo del andén) y sigue hacia el borde del frente. Lo que está dentro del tubo o pasado el borde no se ve */
const VIA_X = L.VIA[0], Z_TUBO = -2.1, Z_PARA = 14.35, Z_FUERA = 19.2;
/* trenVivo(K) → Group con actualizar(trenT, t, op): trenT = S.trenT (segundos desde el último tren; se reinicia al llegar);
   op: { trenes (S.trenesCw: cuántos llegaron), cierre (0 a 1: el tren de vuelta de 1945; con él, el tren espera en el andén
   hasta 0,7 y sale), volvieron (S.volvieronCw: cada vez que sube, un niño se sienta en el banco del andén con su maleta hasta
   que el próximo tren se va), noche (de noche los coches van con la cortina corrida) }.
   El calendario de cada tren: si faltan trenes, entra por el tubo en los últimos 7 s antes de TREN_CADA_CW; al llegar
   (trenT = 0) queda detenido en el andén 14 s mientras los niños bajan (salaViva los hace caminar a la sala) y sale entre los
   14 y los 24 s. El primer tren, que llega sin aviso, se ve detenido desde el primer segundo. */
export function trenVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'tren-vivo'; raiz.userData.vivo = true;
  const tr = trenCw(K, { coches: 3 }); tr.rotation.y = PI / 2; raiz.add(tr); tr.children.forEach(o => fundirVC(K, o, 0.004));
  const anim = animador(tr), partes = tr.children.map(o => ({ o, x0: o.position.x, L: o.userData.L || 2 }));
  const ease = u => u * u * (3 - 2 * u);
  const vuelve = personaJuego(K, { tipo: 'evacuado', semilla: 41, maleta: false }); const mv = maletaCw(K); mv.scale.setScalar(0.64); raiz.add(vuelve.obj, mv); vuelve.obj.visible = false; mv.visible = false;
  let volvAntes = null, esperaVuelta = false, tPrev = null;
  const poner = zFrente => { tr.position.set(VIA_X, 0, zFrente); for (const q of partes) { const zc = zFrente - (q.x0 + 0.0); q.o.visible = zc > Z_TUBO && zc < Z_FUERA; } };
  raiz.userData.actualizar = raiz.actualizar = (trenT = 999, t = 0, op = {}) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    const cada = MOTOR.tren, faltan = (op.trenes ?? 1) < MOTOR.trenes;
    let z = null, salio = false;
    if (op.cierre != null && op.cierre > 0) { const u = op.cierre; z = u < 0.7 ? Z_PARA : Z_PARA + ease(Math.min(1, (u - 0.7) / 0.3)) * (Z_FUERA + 9 - Z_PARA); salio = u > 0.7; }
    else if (trenT < 14) z = Z_PARA;
    else if (trenT < 24) { z = Z_PARA + ease((trenT - 14) / 10) * (Z_FUERA + 9 - Z_PARA); salio = trenT > 16; }
    else if (faltan && trenT > cada - 7) z = Z_TUBO + 0.5 + ease((trenT - (cada - 7)) / 7) * (Z_PARA - Z_TUBO - 0.5);
    tr.visible = z !== null; if (z !== null) { poner(z); anim(t); }
    // el que vuelve a su ciudad: se sienta en el banco del andén con su maleta y sube cuando el tren se va
    const vv = op.volvieron ?? 0; if (volvAntes !== null && vv > volvAntes) esperaVuelta = true; volvAntes = vv;
    if (esperaVuelta && salio) esperaVuelta = false;
    const B = SITIOS.anden.banco; vuelve.obj.visible = esperaVuelta && !op.noche; mv.visible = vuelve.obj.visible;
    if (vuelve.obj.visible) { vuelve.obj.position.set(B.x, B.alto + 0.0, B.y); vuelve.obj.rotation.y = Math.atan2(B.mira.x - B.x, B.mira.y - B.y); vuelve.anim(t, { pose: 'sentado', asiento: 0.2, dt }); mv.position.set(B.x + 0.05, B.alto + 0.07, B.y + 0.3); mv.rotation.y = 0.4; }
  };
  return raiz;
}
/* salaViva(K) → Group con actualizar(esperan, t, op): esperan = S.esperanCw ({ id, par, t, n }); op: { noche }.
   Los que acaban de llegar (e.t < 6) van todavía en el tren; de 6 a 18 s bajan del andén, cruzan la vía por el paso a nivel y
   caminan a la sala con su etiqueta y su maleta (uno detrás del otro); después esperan en el patio de la sala (SITIOS.sala.patio),
   de pie, mirando la puerta; los que llevan rato (n ≥ 0,4) se sientan en su maleta. De noche esperan adentro. */
const CAMINO_SALA = [[L.ANDEN.x + 0.1, L.ANDEN.y], [6.62, 11.95], [7.6, 11.4], [7.9, 10.6], [8.7, 10.42]];
export function salaViva(K) {
  const raiz = new THREE.Group(); raiz.name = 'sala-viva'; raiz.userData.vivo = true;
  const pool = new Map(); let tPrev = null;
  const de = (k, tipo, s) => { if (!pool.has(k)) { const p = personaJuego(K, { tipo, semilla: s, maleta: true }); raiz.add(p.obj); pool.set(k, { p, usado: false }); } return pool.get(k); };
  const enCamino = u => { const segs = []; let tot = 0; for (let i = 1; i < CAMINO_SALA.length; i++) { const a = CAMINO_SALA[i - 1], b = CAMINO_SALA[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, l]); tot += l; } let d = Math.max(0, Math.min(1, u)) * tot; for (const [a, b, l] of segs) { if (d <= l) { const f = d / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; } d -= l; } const b = CAMINO_SALA.at(-1); return [b[0], b[1], 0]; };
  raiz.userData.actualizar = raiz.actualizar = (esperan = [], t = 0, op = {}) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    for (const q of pool.values()) q.usado = false;
    let sitio = 0, k = 0;
    for (const e of esperan) {
      for (let h = 0; h < (e.par ? 2 : 1); h++, k++) {
        const q = de(e.id + '-' + h, (e.id + h) % 2 ? 'evacuada' : 'evacuado', e.id * 5 + h); q.usado = true;
        const o = q.p.obj, et = (e.t || 0) - k * 0.7;
        if (op.noche || et < 6) { o.visible = false; continue; }
        o.visible = true;
        if (et < 18) { const [x, z, ry] = enCamino((et - 6) / 12); o.position.set(x, x < 6.1 ? 0.12 : 0, z); o.rotation.y = ry; q.p.anim(t, { pose: 'andar', dt }); }
        else { const s = PATIO[sitio % PATIO.length]; sitio++; o.position.set(s.x, 0, s.y); o.rotation.y = Math.atan2(s.mira.x - s.x, s.mira.y - s.y); q.p.anim(t, (e.n || 0) >= 0.4 ? { pose: 'sentado', asiento: 0.1, dt } : { pose: 'quieto', dt }); }
      }
    }
    for (const q of pool.values()) if (!q.usado) q.p.obj.visible = false;
  };
  return raiz;
}
/* gwrychVivo(K) → Group con actualizar(visible, t, op): visible = gwrychVisibleCw(). El madrij y cuatro jóvenes en fila india
   llegan por el camino de la costa desde el borde derecho (z ≈ 2,75), suben a la granja de la ladera y trabajan la tierra con
   sus azadas; cuando deja de ser visible (al anochecer, fuera de la cosecha) vuelven por el mismo camino y se van. Sin
   despedidas. userData.ficha: la de Gwrych. */
const RUTA_GWRYCH = [[19.0, L.GWRYCH.y], [16.9, L.GWRYCH.y], [16.7, 3.5], [16.55, 5.55]];
export function gwrychVivo(K) {
  const raiz = new THREE.Group(); raiz.name = 'gwrych-vivo'; raiz.userData.vivo = true;
  const gente_ = [0, 1, 2, 3, 4].map(i => personaJuego(K, i ? { tipo: 'joven', semilla: 3 + i, azada: 'hombro' } : { tipo: 'madrij' }));
  gente_.forEach(p => { raiz.add(p.obj); p.obj.visible = false; p.obj.userData.ficha = { titulo: 'Los jóvenes de Gwrych', texto: NOMBRADOS.joven(0).texto }; });
  const largo = (() => { let l = 0; for (let i = 1; i < RUTA_GWRYCH.length; i++) l += Math.hypot(RUTA_GWRYCH[i][0] - RUTA_GWRYCH[i - 1][0], RUTA_GWRYCH[i][1] - RUTA_GWRYCH[i - 1][1]); return l; })();
  const enRuta = d => { d = Math.max(0, Math.min(largo, d)); for (let i = 1; i < RUTA_GWRYCH.length; i++) { const a = RUTA_GWRYCH[i - 1], b = RUTA_GWRYCH[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) { const f = d / l; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; } d -= l; } const b = RUTA_GWRYCH.at(-1); return [b[0], b[1], 0]; };
  let avance = 0, tPrev = null;   // 0 afuera; largo en la granja
  const TRABAJO = [[-0.55, 0.0], [-0.15, 0.25], [0.25, -0.05], [0.6, 0.3], [0.05, 0.6]];
  raiz.userData.actualizar = raiz.actualizar = (visible = false, t = 0) => {
    const dt = tPrev === null ? 0.016 : Math.min(0.1, Math.max(0, t - tPrev)); tPrev = t;
    const v = 0.55, meta = visible ? largo + 4 * 0.6 : 0, antes = avance;
    avance += Math.sign(meta - avance) * Math.min(Math.abs(meta - avance), v * dt);
    const camina = Math.abs(avance - antes) > 1e-4, ida = avance >= antes;
    gente_.forEach((p, i) => {
      const d = avance - i * 0.6, o = p.obj;
      if (d <= 0.01) { o.visible = false; return; }
      o.visible = true;
      if (d < largo || camina) { const [x, z, ry] = enRuta(Math.min(d, largo)); const llego = d >= largo; if (llego) { const [ox, oz] = TRABAJO[i]; o.position.set(x + ox, alturaLoma(x + ox, z + oz), z + oz); o.rotation.y = -PI / 2 + 0.4; p.anim(t, { pose: camina ? 'andar' : 'labrar', dt }); } else { o.position.set(x, alturaLoma(x, z), z); o.rotation.y = ida ? ry : ry + PI; p.anim(t, { pose: 'andar', dt }); } }
      else { const [x, z] = enRuta(largo), [ox, oz] = TRABAJO[i]; o.position.set(x + ox, alturaLoma(x + ox, z + oz), z + oz); o.rotation.y = -PI / 2 + 0.4 + i * 0.3; p.anim(t, { pose: 'labrar', dt }); }
    });
  };
  return raiz;
}
