/* ============================================================
   florencia/bottega
   La segunda pieza de Florencia (Época 16, docs/era16-plan.md): la bottega, el taller del maestro y la escuela de la
   época, con los peldaños del oficio a la vista (Cennini, Il libro dell'arte, cap. CIV: un año dibujando en la
   tablilla, seis moliendo colores, cociendo colas, enyesando y dorando tablas, seis pintando). El modelo es el taller
   de Andrea del Verrocchio hacia 1470 (pintura, escultura, orfebrería y bronce a la vez; Leonardo, Perugino, Lorenzo
   di Credi), probablemente en su casa de la esquina de via dell'Agnolo con via de' Macci. Tres versiones:
   - A 'calle': la planta baja abierta a la calle con arcos anchos de pietra forte, el retablo en obra adentro y el
     aprendiz que muele en la puerta, con las tablas enyesadas secándose al sol;
   - B 'patio': el cortile con su loggia de pietra serena y, al centro, un políptico de fondo de oro en su andamio,
     cada parte en otra etapa y a cargo de otro peldaño (el gesto del retablo hecho escena);
   - C 'fundicion': el patio de atrás con el horno, la fosa de colar y la bola de cobre de la linterna del Duomo
     (1468-1471) en obra, martillada en gajos.
   Escala: 5 m por baldosa en las tres (una persona de 1,7 m mide 0,34). Lo que pasa adentro se ve por un frente
   abierto hacia +z / +x o a cielo abierto, que es lo que alcanza la cámara del juego. El frente mira a +z.
   ============================================================ */
import * as THREE from 'three';
import { FL, pon, caja, propia, textura, cipres, h3, r2, O, matRep, matMundo, matIntonaco, matSerena, matLastrico, matCoppiCaja,
  texForte, texIntonaco, texSerena, formaArco, placaArco, arco, techo, conPiso, persona } from './comun.js';
import { matTex } from '../agora/monumentos.js';

export const FILA = { titulo: '2 · La bottega', sub: 'el taller del maestro, la escuela de la época: de 2 a 3 de alto (a escala de maqueta, no de héroe)', clase: '' };
export const ESCALA = { calle: 5, patio: 5, fundicion: 5 };   // metros por baldosa

export const BT = {
  porfido: '#7e3f4a', porfidoD: '#5c2b36', porfidoL: '#a0606a',
  gesso: '#f6f1e3', gessoD: '#e4dcc8', bolo: '#b9563b', pioppo: '#dcbd8c', pioppoD: '#b8945e', pioppoL: '#ead2a6',
  ultramar: '#2b4aa3', azurita: '#4f78ba', bermellon: '#d8432b', verdeT: '#86a274', verdeR: '#2f907a', ocre: '#d9a23f',
  siena: '#b8663a', biacca: '#f4f0e6', negro: '#3a302c', laca: '#a3324a',
  cobre: '#d6804a', cobreD: '#b0643a', cobreL: '#eeaa72', hierro: '#4c4642', hierroL: '#6b645e',
  ladrillo: '#c46c4a', ladrilloD: '#9c5039', ladrilloL: '#da8c66', barro: '#a97a50', barroD: '#86603e', barroL: '#c39a6c',
  terracota: '#c97c56', terracotaD: '#a65f3e', bronce: '#93693a', bronceD: '#6e4c28', bronceL: '#c0935a',
  fuego: '#ffb24a', brasa: '#e2582a', carbon: '#3b3431', paja: '#e1c27a', cuero: '#8a5a38', cueroD: '#6a4228',
  piel: '#e9b994', pielD: '#d29c78', gallina: '#f2ece0', gallinaR: '#b5582f', cresta: '#d23a2a',
};

/* ---------- utilidades ---------- */
function uvEsc(geo, su, sv = su) { const uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); uv.needsUpdate = true; return geo; }
const mForte = K => matMundo(K, 'bt-forte', texForte());
const mInto = (K, tono) => matMundo(K, 'bt-into-' + tono, texIntonaco(tono));
const mSerena = K => matMundo(K, 'bt-serena', texSerena());
/* el ladrillo de los hornos y la fosa: hiladas a soga con la junta clara */
const texLadrillo = () => textura('bt-ladrillo', 64, 64, (g, w, h) => {
  g.fillStyle = '#d9c3a3'; g.fillRect(0, 0, w, h);
  const T = [BT.ladrillo, BT.ladrilloD, BT.ladrilloL, '#b86044', '#cf7a52'];
  for (let f = 0; f < 8; f++) for (let c = -1; c < 4; c++) { const x = c * 18 + (f % 2) * 9; g.fillStyle = T[Math.floor(h3(f, c, 3) * T.length)]; g.fillRect(x + 1, f * 8 + 1, 16, 6); }
}, { repetir: true });
const matLadrillo = (K, w, h) => matRep(K, 'bt-ladr', texLadrillo(), w / 0.4, h / 0.4);
/* el cotto del piso: baldosas de barro cocido en espiga */
const texCotto = () => textura('bt-cotto', 64, 64, (g, w, h) => {
  g.fillStyle = '#a8644a'; g.fillRect(0, 0, w, h);
  const T = ['#c98563', '#bf7a58', '#d39070', '#b8714f', '#cc8a66'];
  for (let f = 0; f < 8; f++) for (let c = 0; c < 4; c++) { g.fillStyle = T[Math.floor(h3(f, c, 5) * T.length)]; if ((f + c) % 2) g.fillRect(c * 16 + 1, f * 8 + 1, 14, 6); else { g.fillRect(c * 16 + 1, f * 8 + 1, 6, 6); g.fillRect(c * 16 + 9, f * 8 + 1, 6, 6); } }
}, { repetir: true });
const matCotto = (K, w, d) => matRep(K, 'bt-cotto', texCotto(), w / 0.5, d / 0.5);

/* un muro de largo L (a lo largo de x, centrado), alto h y espesor e, con sus vanos de arco que llegan al suelo:
   un solo polígono que rodea los arcos, extruido (las uv en unidades del mundo, escaladas a la textura) */
export function muroArcos(K, L, h, e, vanos, mat, esc) {
  const s = new THREE.Shape(); s.moveTo(-L / 2, 0);
  for (const { x, w, h: ha } of [...vanos].sort((a, b) => a.x - b.x)) { const r = w / 2, hr = ha - r; s.lineTo(x - r, 0); s.lineTo(x - r, hr); s.absarc(x, hr, r, Math.PI, 0, true); s.lineTo(x + r, 0); }
  s.lineTo(L / 2, 0); s.lineTo(L / 2, h); s.lineTo(-L / 2, h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 12 }); geo.translate(0, 0, -e / 2); uvEsc(geo, 1 / esc);
  return K.malla(propia(geo), mat, O(0.003));
}
/* las dovelas de un arco de medio punto: piedras radiales de tres tonos, la clave un poco más larga */
export function dovelas(K, x, hr, r, a, e, n = 11, semilla = 1, tonos = [FL.forteL, FL.forte, FL.forteS, '#c8a26a']) {
  const g = new THREE.Group(), tt = r2(Math.PI * (r + a / 2) / n * 0.93);
  for (let i = 0; i < n; i++) {
    const t = Math.PI * (i + 0.5) / n, clave = i === (n - 1) / 2, al = clave ? a * 1.25 : a, R = r + al / 2;
    const d = caja(K, tt, r2(al), r2(e), tonos[Math.floor(h3(semilla, i, 2) * tonos.length)], O(0.0015));
    d.position.set(x + Math.cos(t) * R, hr + Math.sin(t) * R, 0); d.rotation.z = t - Math.PI / 2; g.add(d);
  }
  return g;
}
/* la arquivolta de pietra serena de las loggias de Brunelleschi: media corona saliente */
export function arquivolta(K, x, hr, r, a, e, color = FL.serenaL) {
  const s = new THREE.Shape(); s.absarc(0, 0, r + a, 0, Math.PI, false); s.absarc(0, 0, r, Math.PI, 0, true);
  const geo = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 12 });
  const m = K.malla(propia(geo), color, O(0.0015)); m.position.set(x, hr, 0); return m;
}
/* la ventana a esta escala: el marco de pietra serena, el hueco (o la impannata de tela encerada) y la repisa */
export function finestra(K, w, h, { imp = false, scuri = false, semilla = 1 } = {}) {
  const g = new THREE.Group();
  g.add(placaArco(K, r2(w + 0.05), r2(h + 0.03), 0.018, FL.serenaL, { gr: 0.0015 }));
  const hu = placaArco(K, r2(w), r2(h), 0.004, imp ? FL.impannata : FL.hueco, { sinTinta: true }); hu.position.z = 0.019; g.add(hu);
  if (imp) for (let k = 1; k < 3; k++) pon(g, caja(K, r2(w), 0.004, 0.003, '#cdb98c', { sinTinta: true }), 0, r2(h * k / 3.4), 0.024);   // los listones de la impannata
  pon(g, caja(K, r2(w + 0.08), 0.018, 0.04, FL.serena, O(0.0015)), 0, -0.006, 0.018);
  if (scuri) [-1, 1].forEach(l => { const p = caja(K, r2(w / 2), r2(h * 0.78), 0.012, h3(semilla, 3) < 0.5 ? '#6f7d55' : FL.madera, O(0.0015)); p.position.set(l * (w * 0.75 + 0.02), h * 0.39, 0.03); p.rotation.y = l * 0.35; g.add(p); });
  return g;
}

/* ---------- la gente del taller ----------
   Figuritas a escala real de la maqueta (s = alto en baldosas): calzas, la túnica corta del aprendiz o la cioppa larga
   del maestro, el bonete; brazos y piernas articulados para el oficio: moler, pintar, dibujar sentado, martillar, alzar. */
const POSE = {
   pie:     { b: 0,    R: [0.05, 0.14, -0.15], L: [0.05, -0.14, -0.15] },
   pinta:   { b: 0.06, R: [-1.25, 0.1, -0.55], L: [-0.35, -0.2, -1.3] },
   alza:    { b: -0.08, R: [-2.55, 0.15, -0.25], L: [-0.4, -0.2, -1.2] },
   muele:   { b: 0.55, R: [-0.95, -0.25, -0.35], L: [-0.95, 0.25, -0.35] },
   sentado: { b: 0.12, R: [-0.55, 0.05, -1.25], L: [-0.4, -0.1, -1.35], sent: true },
   martilla:{ b: 0.3,  R: [-2.7, 0.2, -0.6], L: [-0.85, -0.2, -0.6] },
   carga:   { b: 0.05, R: [-0.75, 0.15, -1.0], L: [-0.75, -0.15, -1.0] },
   sopla:   { b: 0.35, R: [-0.55, 0.12, -0.55], L: [-0.55, -0.12, -0.55] },
   mira:    { b: 0,    R: [-0.25, 0.05, -1.7], L: [0.05, -0.12, -0.2] },
};
function figura(K, { s = 0.34, pose = 'pie', ropa = '#6f8fb0', ropaD = null, calze = '#9a3b33', calzeL = null, gorro = null, pelo = '#5a3b26', piel = BT.piel, larga = false, mandil = null, enR = null, enL = null, banco = false } = {}) {
  const g = new THREE.Group(), H = s, P = POSE[pose] || POSE.pie, M = (geo, c) => K.malla(geo, c, O(0.0012));
  const cyl = (rt, rb, h, n = 6) => K.cilindro(r2(rt), r2(rb), r2(h), n), hip = 0.47 * H;
  const raiz = new THREE.Group(); if (P.sent) raiz.position.y = -0.23 * H; g.add(raiz);
  // las piernas: el muslo y la canilla, con el zapato
  [-1, 1].forEach(l => {
    const p = new THREE.Group(); p.position.set(l * 0.045 * H, hip, 0); p.rotation.x = P.sent ? -1.52 : (pose === 'martilla' || pose === 'muele' ? l * 0.12 : 0); raiz.add(p);
    pon(p, M(cyl(0.036 * H, 0.03 * H, 0.25 * H), l < 0 ? calze : (calzeL || calze)), 0, -0.125 * H, 0);
    const k = new THREE.Group(); k.position.y = -0.25 * H; k.rotation.x = P.sent ? 1.52 : -(p.rotation.x); p.add(k);
    pon(k, M(cyl(0.03 * H, 0.025 * H, 0.2 * H), l < 0 ? calze : (calzeL || calze)), 0, -0.1 * H, 0);
    pon(k, M(K.caja(r2(0.055 * H), r2(0.03 * H), r2(0.1 * H)), '#4a3426'), 0, -0.205 * H, 0.022 * H);
  });
  // la falda de la túnica (o la cioppa hasta los tobillos)
  const fl = larga ? hip - 0.05 * H : 0.17 * H;
  if (!P.sent || larga) pon(raiz, M(cyl(0.085 * H, larga ? 0.13 * H : 0.105 * H, fl, 8), ropaD || ropa), 0, hip - fl / 2 + 0.02 * H, P.sent ? 0.04 * H : 0);
  else pon(raiz, M(K.caja(r2(0.19 * H), r2(0.06 * H), r2(0.2 * H)), ropaD || ropa), 0, hip + 0.01 * H, 0.06 * H);
  // el torso (se inclina al trabajar), la cabeza, el pelo o el bonete
  const t = new THREE.Group(); t.position.y = hip; t.rotation.x = P.b; raiz.add(t);
  pon(t, M(cyl(0.1 * H, 0.08 * H, 0.33 * H, 8), ropa), 0, 0.165 * H, 0);
  pon(t, M(cyl(0.083 * H, 0.083 * H, 0.03 * H, 8), ropaD || '#5a4030'), 0, 0.02 * H, 0);   // el cinto
  if (mandil) pon(t, M(K.caja(r2(0.15 * H), r2(0.34 * H), r2(0.02 * H)), mandil), 0, -0.02 * H, 0.085 * H);   // el delantal de cuero
  pon(t, M(cyl(0.03 * H, 0.035 * H, 0.05 * H), piel), 0, 0.35 * H, 0);
  pon(t, M(K.esfera(r2(0.072 * H), 0.5), piel), 0, 0.42 * H, 0.005 * H);
  if (gorro) pon(t, M(cyl(0.07 * H, 0.078 * H, 0.06 * H, 8), gorro), 0, 0.485 * H, -0.004 * H);
  else pon(t, M(K.esfera(r2(0.076 * H), 0.5), pelo), 0, 0.44 * H, -0.016 * H).scale.set(1, 0.92, 1);
  // los brazos: hombro y codo; en la mano, la herramienta
  [[-1, P.R, enR], [1, P.L, enL]].forEach(([l, [ax, az, ae], en]) => {
    const b = new THREE.Group(); b.position.set(-l * 0.115 * H, 0.31 * H, 0); b.rotation.set(ax, 0, -l * az); t.add(b);
    pon(b, M(cyl(0.03 * H, 0.027 * H, 0.18 * H), ropa), 0, -0.09 * H, 0);
    const c = new THREE.Group(); c.position.y = -0.18 * H; c.rotation.x = ae; b.add(c);
    pon(c, M(cyl(0.026 * H, 0.022 * H, 0.16 * H), ropaD || ropa), 0, -0.08 * H, 0);
    pon(c, M(K.esfera(r2(0.027 * H), 0.4), piel), 0, -0.17 * H, 0);
    if (en === 'pincel') pon(c, M(cyl(0.006 * H, 0.006 * H, 0.16 * H, 4), FL.maderaL), 0, -0.2 * H, 0.05 * H).rotation.x = 1.2;
    if (en === 'paleta') pon(c, M(cyl(0.07 * H, 0.07 * H, 0.012 * H, 9), FL.maderaL), 0, -0.18 * H, 0.03 * H).rotation.x = 1.4;
    if (en === 'tablilla') pon(c, M(K.caja(r2(0.15 * H), r2(0.012 * H), r2(0.11 * H)), '#efe7d2'), 0.03 * H * l, -0.18 * H, 0.04 * H);
    if (en === 'martillo') { const m = new THREE.Group(); m.position.y = -0.18 * H; c.add(m); pon(m, M(cyl(0.008 * H, 0.008 * H, 0.15 * H, 4), FL.madera), 0, 0, 0.06 * H).rotation.x = Math.PI / 2; pon(m, M(K.caja(r2(0.04 * H), r2(0.07 * H), r2(0.04 * H)), BT.hierro), 0, 0, 0.13 * H); }
    if (en === 'compas') pon(c, M(K.cono(r2(0.02 * H), r2(0.14 * H), 4), BT.hierroL), 0, -0.24 * H, 0);
  });
  if (banco) { pon(g, M(K.cilindro(r2(0.07 * H), r2(0.07 * H), r2(0.03 * H), 8), FL.maderaL), 0, 0.215 * H, -0.02 * H); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, M(cyl(0.01 * H, 0.012 * H, 0.2 * H, 4), FL.madera), a * 0.045 * H, 0.1 * H, b * 0.045 * H - 0.02 * H)); }
  return g;
}
const nino = (K, o) => figura(K, { s: 0.29, ...o });   // el aprendiz de doce años (1,45 m)
function pone(padre, obj, x, z, ry = 0, y = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; padre.add(obj); return obj; }
/* la gallina del patio (el huevo de la temple: Cennini quiere la yema de gallina de ciudad para las caras jóvenes) */
export function gallina(K, s = 1, color = BT.gallina) {
  const g = new THREE.Group();
  pon(g, K.malla(K.esfera(r2(0.032 * s), 0.45), color, O(0.001)), 0, 0.04 * s, 0).scale.set(1, 0.85, 1.25);
  pon(g, K.malla(K.esfera(r2(0.016 * s), 0.4), color, O(0.001)), 0, 0.072 * s, 0.03 * s);
  pon(g, K.malla(K.caja(r2(0.006 * s), r2(0.012 * s), r2(0.012 * s)), BT.cresta, { sinTinta: true }), 0, 0.088 * s, 0.03 * s);
  pon(g, K.malla(K.cono(r2(0.006 * s), r2(0.014 * s), 4), BT.ocre, { sinTinta: true }), 0, 0.072 * s, 0.05 * s).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.caja(r2(0.03 * s), r2(0.03 * s), r2(0.012 * s)), color, O(0.001)), 0, 0.06 * s, -0.04 * s).rotation.x = -0.5;
  return g;
}

/* ---------- lo del oficio ---------- */
/* la macina: la losa de pórfido sobre su banco de madera, el macinello en la mano y los montoncitos de color molido */
export function macina(K, colores = [BT.ultramar, BT.bermellon, BT.ocre]) {
  const g = new THREE.Group();
  pon(g, caja(K, 0.17, 0.02, 0.12, FL.maderaL, O(0.0015)), 0, 0.14, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, caja(K, 0.014, 0.13, 0.014, FL.madera, O(0.0012)), a * 0.07, 0.065, b * 0.045));
  pon(g, caja(K, 0.11, 0.016, 0.085, BT.porfido, O(0.0015)), -0.01, 0.158, 0);
  for (let k = 0; k < 9; k++) pon(g, caja(K, 0.006, 0.002, 0.006, k % 2 ? BT.porfidoL : BT.porfidoD, { sinTinta: true }), -0.055 + h3(k, 1) * 0.09, 0.167, -0.035 + h3(k, 2) * 0.07);
  colores.forEach((c, k) => pon(g, K.malla(K.cono(0.012, 0.008, 6), c, { sinTinta: true }), -0.04 + k * 0.03, 0.17, 0.028));
  pon(g, K.malla(K.cilindro(0.008, 0.016, 0.03, 6), BT.porfidoL, O(0.001)), 0.02, 0.181, -0.005);   // el macinello
  pon(g, K.malla(K.cilindro(0.012, 0.009, 0.014, 6), FL.blanco, O(0.001)), 0.065, 0.173, 0.03);      // la escudilla del agua
  return g;
}
/* los frascos de los pigmentos: cada uno con su color en la boca */
export const PIGMENTOS = [BT.ultramar, BT.bermellon, BT.verdeT, BT.ocre, BT.siena, BT.azurita, BT.verdeR, BT.biacca, BT.laca, BT.negro];
export function frascos(K, n = 6, semilla = 1, s = 1) {
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) {
    const c = PIGMENTOS[(k + semilla) % PIGMENTOS.length], h = (0.03 + h3(semilla, k) * 0.018) * s, r = (0.012 + h3(k, semilla) * 0.006) * s, x = (k - (n - 1) / 2) * 0.034 * s;
    const vidrio = h3(k, semilla, 3) < 0.5 ? '#e8e0cc' : '#7f98b8';
    pon(g, K.malla(K.cilindro(r2(r * 0.9), r2(r), r2(h), 7), vidrio, O(0.001)), x, h / 2, 0);
    pon(g, K.malla(K.cilindro(r2(r * 0.85), r2(r * 0.85), 0.006, 7), c, { sinTinta: true }), x, h + 0.002, 0);
  }
  return g;
}
/* el estante del taller con sus frascos y los vaciados de yeso (Verrocchio, dice Vasari, vaciaba manos, pies y rodillas
   para estudiar) */
export function estante(K, L = 0.6, semilla = 1) {
  const g = new THREE.Group();
  [0.16, 0.32].forEach((y, f) => { pon(g, caja(K, r2(L), 0.012, 0.07, FL.madera, O(0.0015)), 0, y, 0); const fr = frascos(K, Math.round(L / 0.05), semilla + f * 3); fr.position.set(-L * 0.12, y + 0.006, 0); g.add(fr); });
  [-1, 1].forEach(l => pon(g, caja(K, 0.014, 0.38, 0.07, FL.maderaD, O(0.0015)), l * L / 2, 0.19, 0));
  pon(g, K.malla(K.esfera(0.025, 0.45), FL.blanco, O(0.001)), L * 0.36, 0.36, 0).scale.set(1.2, 0.7, 0.8);   // un vaciado: una mano
  pon(g, K.malla(K.cilindro(0.012, 0.018, 0.05, 6), FL.blanco, O(0.001)), L * 0.42, 0.195, 0);              // un pie
  return g;
}
/* la tabla de álamo enyesada (el gesso grosso y el sottile), con el canto de madera; con bolo, el rojo para el oro */
export function tabla(K, w, h, { cara = BT.gesso, e = 0.025 } = {}) {
  const g = new THREE.Group();
  pon(g, caja(K, r2(w), r2(h), r2(e), BT.pioppo, O(0.0015)), 0, h / 2, 0);
  pon(g, caja(K, r2(w - 0.008), r2(h - 0.008), 0.004, cara, { sinTinta: true }), 0, h / 2, e / 2 + 0.002);
  pon(g, caja(K, r2(w * 0.9), 0.022, 0.012, BT.pioppoD, O(0.001)), 0, h * 0.25, -e / 2 - 0.006);   // los travesaños de atrás
  pon(g, caja(K, r2(w * 0.9), 0.022, 0.012, BT.pioppoD, O(0.001)), 0, h * 0.75, -e / 2 - 0.006);
  return g;
}
/* apoyada contra un muro: inclinada hacia atrás */
export function apoyada(K, padre, w, h, x, z, ry = 0, op = {}) { const t = tabla(K, w, h, op), p = new THREE.Group(); t.rotation.x = -0.16; t.position.z = -h * 0.08; p.add(t); p.position.set(x, 0, z); p.rotation.y = ry; padre.add(p); return p; }
/* el caballete de tres patas con la tabla pintada encima */
export function caballete(K, mat, w, h, { y0 = 0.14 } = {}) {
  const g = new THREE.Group(), H = y0 + h * 0.9;
  [-1, 1].forEach(l => { const p = caja(K, 0.014, r2(H + 0.06), 0.014, FL.madera, O(0.0012)); p.position.set(l * w * 0.42, (H + 0.06) / 2, 0.02); p.rotation.x = 0.1; g.add(p); });
  const p3 = caja(K, 0.014, r2(H), 0.014, FL.maderaD, O(0.0012)); p3.position.set(0, H / 2 - 0.01, -0.11); p3.rotation.x = -0.32; g.add(p3);
  pon(g, caja(K, r2(w * 1.05), 0.016, 0.04, FL.maderaL, O(0.0012)), 0, y0 - 0.008, 0.03);
  const t = tabla(K, w, h), cara = new THREE.Mesh(propia(new THREE.PlaneGeometry(r2(w - 0.01), r2(h - 0.01))), mat); cara.position.set(0, h / 2, 0.0145); t.add(cara);
  t.position.set(0, y0, 0.02); t.rotation.x = -0.08; g.add(t);
  return g;
}

/* ---------- las pinturas (texturas) ---------- */
export const ORO = '#e2b84c';
export function fondoOro(g, w, h, { punzon = true } = {}) {
  g.fillStyle = ORO; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,240,180,.55)'); gr.addColorStop(0.5, 'rgba(255,230,150,0)'); gr.addColorStop(1, 'rgba(150,100,30,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (punzon) { g.fillStyle = '#b98d34'; for (let x = 5; x < w - 3; x += 5) { g.fillRect(x, 3, 2, 2); g.fillRect(x, h - 5, 2, 2); } for (let y = 5; y < h - 3; y += 5) { g.fillRect(3, y, 2, 2); g.fillRect(w - 5, y, 2, 2); } }
}
export function halo(g, x, y, r, dibujo = false) {
  if (dibujo) { g.strokeStyle = '#7a6650'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); return; }
  g.fillStyle = '#f0d27a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#a87c2a'; g.lineWidth = 1.2; g.stroke();
  g.fillStyle = '#b98d34'; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; g.fillRect(x + Math.cos(a) * r * 0.78 - 0.6, y + Math.sin(a) * r * 0.78 - 0.6, 1.3, 1.3); }
}
/* un santo de pie: estado 'listo', 'ropaje' (los paños a medio pintar sobre el dibujo, la cara en verdaccio) o 'dibujo' */
export function santo(g, cx, top, w, h, { manto = BT.bermellon, vestido = BT.ultramar, estado = 'listo', barba = false, libro = false }) {
  const hr = w * 0.13, hy = top + hr * 1.6, dib = estado === 'dibujo';
  halo(g, cx, hy, hr * 1.75, dib);
  const cuerpo = [[cx - w * 0.17, hy + hr * 1.2], [cx + w * 0.17, hy + hr * 1.2], [cx + w * 0.36, top + h], [cx - w * 0.36, top + h]];
  const mant = [[cx - w * 0.2, hy + hr * 1.3], [cx + w * 0.05, hy + hr * 1.6], [cx + w * 0.3, top + h * 0.72], [cx + w * 0.38, top + h], [cx - w * 0.38, top + h]];
  const poly = (p, fill, stroke) => { g.beginPath(); g.moveTo(...p[0]); p.slice(1).forEach(q => g.lineTo(...q)); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 1; g.stroke(); } };
  if (dib) {
    poly(cuerpo, null, '#6b5a48'); poly(mant, null, '#6b5a48');
    g.strokeStyle = '#8a7a66'; g.lineWidth = 0.8; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(cx - w * 0.25 + k * w * 0.12, top + h * 0.55); g.lineTo(cx - w * 0.3 + k * w * 0.13, top + h * 0.97); g.stroke(); }
    g.strokeStyle = '#6b5a48'; g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.stroke(); return;
  }
  poly(cuerpo, vestido); poly(mant, manto);
  g.strokeStyle = 'rgba(40,20,20,.35)'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx - w * 0.2 + k * w * 0.13, top + h * 0.5); g.quadraticCurveTo(cx - w * 0.24 + k * w * 0.14, top + h * 0.8, cx - w * 0.28 + k * w * 0.15, top + h * 0.99); g.stroke(); }
  if (estado === 'ropaje') {   // la mitad de arriba todavía en grisalla sobre el dibujo
    g.fillStyle = 'rgba(214,206,190,.88)'; g.fillRect(cx - w * 0.42, hy + hr * 1.1, w * 0.84, (top + h * 0.48) - (hy + hr * 1.1));
    g.strokeStyle = '#6b5a48'; g.lineWidth = 0.8; poly(mant, null, '#6b5a48');
  }
  g.fillStyle = estado === 'ropaje' ? '#a9b08a' : BT.piel; g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.fill();
  g.fillStyle = barba ? '#8a8078' : '#6a4a30'; g.beginPath(); g.arc(cx, hy - hr * 0.3, hr * 0.95, Math.PI, 0); g.fill();
  if (barba) { g.beginPath(); g.arc(cx, hy + hr * 0.5, hr * 0.7, 0, Math.PI); g.fill(); }
  if (libro) { g.fillStyle = BT.laca; g.fillRect(cx - w * 0.06, top + h * 0.42, w * 0.18, w * 0.14); }
}
/* la Virgen en el trono con el Niño */
export function virgen(g, cx, top, w, h, { estado = 'listo' } = {}) {
  g.fillStyle = '#e6d6c8'; g.fillRect(cx - w * 0.36, top + h * 0.18, w * 0.72, h * 0.66);   // el trono de mármol
  g.fillStyle = '#c99a8a'; g.fillRect(cx - w * 0.36, top + h * 0.18, w * 0.72, h * 0.04); g.fillRect(cx - w * 0.4, top + h * 0.84, w * 0.8, h * 0.08);
  g.fillStyle = '#7a1f2a'; g.fillRect(cx - w * 0.28, top + h * 0.22, w * 0.56, h * 0.3);   // el paño de honor
  const hr = w * 0.085, hy = top + h * 0.27; halo(g, cx, hy, hr * 1.8);
  g.fillStyle = BT.bermellon; g.beginPath(); g.moveTo(cx - w * 0.1, hy + hr); g.lineTo(cx + w * 0.1, hy + hr); g.lineTo(cx + w * 0.18, top + h * 0.6); g.lineTo(cx - w * 0.18, top + h * 0.6); g.fill();
  g.fillStyle = BT.ultramar; g.beginPath(); g.moveTo(cx, hy - hr * 1.1); g.lineTo(cx + w * 0.15, hy + hr * 1.5); g.lineTo(cx + w * 0.3, top + h * 0.86); g.lineTo(cx - w * 0.3, top + h * 0.86); g.lineTo(cx - w * 0.15, hy + hr * 1.5); g.closePath(); g.fill();
  g.strokeStyle = '#1c2f6a'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(cx - w * 0.12 + k * w * 0.08, top + h * 0.6); g.lineTo(cx - w * 0.24 + k * w * 0.16, top + h * 0.85); g.stroke(); }
  g.fillStyle = '#e8c87a'; g.fillRect(cx - w * 0.3, top + h * 0.85, w * 0.6, 2);   // la orla de oro del manto
  g.fillStyle = estado === 'cara' ? '#a9b08a' : BT.piel; g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.fill();
  halo(g, cx + w * 0.04, top + h * 0.5, hr * 1.1); g.fillStyle = BT.piel; g.beginPath(); g.arc(cx + w * 0.04, top + h * 0.5, hr * 0.7, 0, 7); g.fill();
  g.fillRect(cx - w * 0.03, top + h * 0.53, w * 0.13, h * 0.08);
}
/* A: el Bautismo de Cristo en obra (el de Verrocchio, hacia 1470-1475): Cristo en el Jordán, el Bautista, dos ángeles
   a la izquierda, uno terminado y el otro todavía en dibujo */
const texBautismo = () => textura('bt-bautismo', 112, 128, (g, w, h) => {
  const cielo = g.createLinearGradient(0, 0, 0, h * 0.5); cielo.addColorStop(0, '#9fbcd8'); cielo.addColorStop(1, '#e8eadc'); g.fillStyle = cielo; g.fillRect(0, 0, w, h);
  g.fillStyle = '#9aa88a'; g.beginPath(); g.moveTo(0, h * 0.45); g.quadraticCurveTo(w * 0.3, h * 0.36, w * 0.55, h * 0.46); g.quadraticCurveTo(w * 0.8, h * 0.38, w, h * 0.44); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#b5a07a'; g.fillRect(w * 0.8, h * 0.25, w * 0.2, h * 0.75);   // las rocas de la derecha
  g.fillStyle = '#8fb0b4'; g.fillRect(w * 0.25, h * 0.82, w * 0.5, h * 0.18);  // el Jordán
  g.fillStyle = '#6e8a5c'; g.fillRect(w * 0.06, h * 0.12, 3, h * 0.6); g.beginPath(); g.arc(w * 0.075, h * 0.12, 9, 0, 7); g.fill();   // la palmera
  santo(g, w * 0.5, h * 0.18, w * 0.3, h * 0.72, { manto: '#efe6d6', vestido: BT.piel });   // Cristo
  santo(g, w * 0.76, h * 0.14, w * 0.28, h * 0.78, { manto: BT.laca, vestido: '#7a5a3a', barba: true });   // el Bautista
  santo(g, w * 0.17, h * 0.5, w * 0.2, h * 0.44, { manto: BT.ultramar, vestido: '#e8d7a8' });   // el ángel de Leonardo
  santo(g, w * 0.33, h * 0.52, w * 0.18, h * 0.42, { estado: 'dibujo' });
  g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(w * 0.5, h * 0.08, 4, 0, 7); g.fill();   // la paloma
});
/* B: las tablas del políptico, cada una en su etapa (de derecha a izquierda: preparar, el fondo, el dibujo, los
   ropajes, la figura) */
const texPanel = (clave, est) => textura('bt-panel-' + clave, 96, 192, (g, w, h) => {
  if (est.fondo === 'gesso') { g.fillStyle = BT.gesso; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(180,170,150,.4)'; g.lineWidth = 1; for (let y = 10; y < h; y += 14) { g.beginPath(); g.moveTo(4, y); g.lineTo(w - 4, y + 2); g.stroke(); } return; }
  if (est.fondo === 'bolo') {   // el bolo rojo, con los panes de oro puestos de arriba abajo
    g.fillStyle = BT.bolo; g.fillRect(0, 0, w, h);
    for (let f = 0; f < 16; f++) for (let c = 0; c < 8; c++) if (f < 7 || (f < 9 && h3(f, c) < 0.6)) { g.fillStyle = h3(c, f, 2) < 0.5 ? ORO : '#eac35e'; g.fillRect(c * 12, f * 12, 12, 12); g.fillStyle = 'rgba(150,100,30,.25)'; g.fillRect(c * 12, f * 12 + 11, 12, 1); }
  } else fondoOro(g, w, h);
  g.fillStyle = est.fondo === 'bolo' ? 'rgba(0,0,0,0)' : '#6f7d52'; g.fillRect(0, h * 0.9, w, h * 0.1);   // el prado bajo los pies
  if (est.virgen) virgen(g, w / 2, h * 0.08, w * 0.95, h * 0.88, est);
  else santo(g, w / 2, h * 0.2, w * 0.75, h * 0.72, est);
});
const texCuspide = (clave, pintada) => textura('bt-cusp-' + clave, 64, 64, (g, w, h) => {
  if (pintada === 'gesso') { g.fillStyle = BT.gesso; g.fillRect(0, 0, w, h); return; }
  if (pintada === 'bolo') { g.fillStyle = BT.bolo; g.fillRect(0, 0, w, h); return; }
  fondoOro(g, w, h, { punzon: false });
  if (pintada) { halo(g, w / 2, h * 0.58, 8); g.fillStyle = BT.piel; g.beginPath(); g.arc(w / 2, h * 0.58, 5, 0, 7); g.fill(); g.fillStyle = pintada; g.beginPath(); g.moveTo(w * 0.3, h); g.lineTo(w / 2, h * 0.66); g.lineTo(w * 0.7, h); g.fill(); }
});
const texPredella = (clave, n, hechas) => textura('bt-pred-' + clave, 160, 32, (g, w, h) => {
  g.fillStyle = BT.gesso; g.fillRect(0, 0, w, h);
  for (let k = 0; k < n; k++) {
    const x = k * w / n + 3, ww = w / n - 6;
    if (k < hechas) {
      g.fillStyle = '#9fb7cf'; g.fillRect(x, 3, ww, h * 0.45); g.fillStyle = '#9aa476'; g.fillRect(x, 3 + h * 0.45, ww, h * 0.4);
      [0.3, 0.55, 0.75].forEach((p, j) => { g.fillStyle = [BT.bermellon, BT.ultramar, BT.verdeR][(k + j) % 3]; g.fillRect(x + ww * p - 2, h * 0.38, 4, h * 0.45); g.fillStyle = BT.piel; g.fillRect(x + ww * p - 1.5, h * 0.26, 3, 3); });
    } else { g.strokeStyle = '#8a7a66'; g.lineWidth = 0.8; g.strokeRect(x + 2, 6, ww - 4, h - 12); }
    g.fillStyle = ORO; g.fillRect(x - 3, 0, 3, h);
  }
});

/* una lámina con forma (de arco o de triángulo) y sus uv de 0 a 1 sobre su caja */
export function laminaForma(K, forma, mat) {
  const geo = new THREE.ShapeGeometry(forma, 10); geo.computeBoundingBox(); const b = geo.boundingBox, uv = geo.getAttribute('uv'), p = geo.getAttribute('position');
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y));
  return new THREE.Mesh(propia(geo), mat);
}
export const triangulo = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return s; };

/* ---------- el políptico en obra (B) ----------
   Cinco tablas de arco bajo sus cúspides, entre pilastras doradas con pináculos, sobre la predella; cada tabla en otra
   etapa. El marco dorado; la parte derecha todavía en bolo. En la hoja va ×1,15: unos 7 × 5 m. */
export function poliptico(K) {
  const g = new THREE.Group(), y0 = 0.18, hp = 0.12, hP = 0.56, wc = 0.27, wl = 0.19, pil = 0.035, e = 0.04;
  const est = [   // de izquierda a derecha
    { k: 'l2', w: wl, fondo: 'oro', estado: 'dibujo', cusp: BT.verdeR },
    { k: 'l1', w: wl, fondo: 'oro', estado: 'ropaje', manto: BT.verdeT, vestido: BT.ocre, cusp: BT.ultramar, barba: true },
    { k: 'c', w: wc, fondo: 'oro', virgen: true, cusp: BT.bermellon },
    { k: 'r1', w: wl, fondo: 'bolo', estado: 'dibujo', cusp: 'bolo' },
    { k: 'r2', w: wl, fondo: 'gesso', cusp: 'gesso' },
  ];
  const W = est.reduce((a, b) => a + b.w, 0) + pil * 6;
  // la predella (con sus escenas, tres hechas y dos por hacer) y su repisa
  pon(g, caja(K, r2(W + 0.04), r2(hp), r2(e + 0.02), BT.pioppo, O(0.002)), 0, y0 + hp / 2, 0);
  const pr = new THREE.Mesh(propia(new THREE.PlaneGeometry(r2(W - 0.04), r2(hp - 0.03))), matTex(K, 'bt-pred', texPredella('p', 5, 3))); pr.position.set(0, y0 + hp / 2, e / 2 + 0.011); g.add(pr);
  pon(g, caja(K, r2(W + 0.08), 0.022, r2(e + 0.05), FL.oroD, O(0.0015)), 0, y0 + hp + 0.011, 0.01);
  pon(g, caja(K, r2(W + 0.06), 0.02, r2(e + 0.04), FL.oroD, O(0.0015)), 0, y0 + 0.01, 0.01);
  let x = -W / 2 + pil;
  const yb = y0 + hp + 0.022;
  const pilastra = (xp, oro = true) => {
    pon(g, caja(K, pil, r2(hP + 0.02), r2(e + 0.03), oro ? FL.oro : BT.bolo, O(0.0015)), xp, yb + (hP + 0.02) / 2, 0.01);
    const pn = K.malla(K.cono(0.026, 0.2, 4), oro ? FL.oro : BT.bolo, O(0.0015)); pn.position.set(xp, yb + hP + 0.12, 0.01); pn.rotation.y = Math.PI / 4; g.add(pn);   // el pináculo
    pon(g, caja(K, 0.045, 0.03, 0.05, oro ? FL.oroD : BT.bolo, O(0.0015)), xp, yb + hP + 0.025, 0.01);
  };
  est.forEach((p, i) => {
    pilastra(x - pil / 2, i < 3);
    const cx = x + p.w / 2, hh = hP - 0.02;
    // la tabla de álamo con su cara pintada en arco
    const fondo = placaArco(K, r2(p.w), r2(hh), e, BT.pioppoD, { gr: 0.0015 }); fondo.position.set(cx, yb, -e / 2); g.add(fondo);
    const cara = laminaForma(K, formaArco(p.w - 0.012, hh - 0.008), matTex(K, 'bt-panel-' + p.k, texPanel(p.k, p))); cara.position.set(cx, yb + 0.004, e / 2 + 0.002); g.add(cara);
    // la moldura dorada del arco y la cúspide triangular encima
    const r = p.w / 2, hr = hh - r, oro = i < 3 ? FL.oro : BT.bolo;
    const am = arquivolta(K, cx, yb + hr, r - 0.004, 0.016, 0.02, oro); am.position.z = e / 2; g.add(am);
    const hc = p.w * 0.95, ct = laminaForma(K, triangulo(p.w * 0.86, hc * 0.8), matTex(K, 'bt-cusp-' + p.k, texCuspide(p.k, p.cusp))); ct.position.set(cx, yb + hh + 0.02, e / 2 + 0.003); g.add(ct);
    const cb = new THREE.ExtrudeGeometry(triangulo(p.w + 0.03, hc), { depth: e, bevelEnabled: false }); const cbm = K.malla(propia(cb), i < 3 ? FL.oroD : BT.bolo, O(0.0015)); cbm.position.set(cx, yb + hh + 0.005, -e / 2 + 0.002); g.add(cbm);
    const fin = K.malla(K.esfera(0.016, 0.45), oro, O(0.001)); fin.position.set(cx, yb + hh + 0.005 + hc + 0.012, 0.005); g.add(fin);   // el florón
    x += p.w + pil;
  });
  pilastra(x - pil / 2, false);
  // los caballetes que la sostienen
  [-0.45, 0.45].forEach(xx => { pon(g, caja(K, 0.05, 0.03, 0.22, FL.madera, O(0.0015)), xx, y0 - 0.015, 0.02); [-1, 1].forEach(l => { const p = caja(K, 0.018, 0.2, 0.018, FL.maderaD, O(0.001)); p.position.set(xx + l * 0.02, 0.085, 0.02 + l * 0.06); p.rotation.x = l * 0.3; g.add(p); }); });
  g.userData.ancho = W; return g;
}

/* ---------- los bloques de casa a esta escala ----------
   Los pisos de arriba de revoque con su marcapiano de pietra serena y sus ventanas en las caras +z y +x */
export function pisosAltos(K, padre, W, D, y0, hs, color, { nz = 3, nx = 2, x0 = 0, z0 = 0, vw = 0.19, vh = 0.34, caras = 'zx', semilla = 1, imp = 0.35 } = {}) {
  let y = y0;
  hs.forEach((h, p) => {
    pon(padre, K.malla(K.caja(r2(W), r2(h), r2(D)), matIntonaco(K, color, W, h), O(0.003)), x0, y + h / 2, z0);
    pon(padre, caja(K, r2(W + 0.04), 0.03, r2(D + 0.04), FL.serenaL, O(0.002)), x0, y + 0.015, z0);   // el marcapiano
    const yv = y + (h - vh) * 0.42;
    if (caras.includes('z')) for (let i = 0; i < nz; i++) { const v = finestra(K, vw, vh, { imp: h3(semilla, p, i) < imp, scuri: h3(semilla, i, p + 7) < 0.3, semilla: i + p }); v.position.set(x0 - W / 2 + W * (i + 0.5) / nz, yv, z0 + D / 2); padre.add(v); }
    if (caras.includes('x')) for (let i = 0; i < nx; i++) { const v = finestra(K, vw, vh, { imp: h3(semilla, p, i + 5) < imp }); v.rotation.y = Math.PI / 2; v.position.set(x0 + W / 2, yv, z0 + D / 2 - D * (i + 0.5) / nx); padre.add(v); }
    y += h;
  });
  pon(padre, caja(K, r2(W + 0.05), 0.035, r2(D + 0.05), FL.serena, O(0.002)), x0, y - 0.0175, z0);   // la cornisa bajo el alero
  return y;
}

/* ============================================================
   A · el taller abierto a la calle
   La casa de la esquina (15 × 10 m): la planta baja de pietra forte con tres arcos anchos a la calle y dos al costado
   (5 m de alto), dos pisos de revoque encima y el techo de alero ancho. Adentro, el Bautismo en su caballete con el
   maestro y el joven de rosa en el ángel; al lado, el oficial en una Virgen; afuera, el aprendiz que muele, las tablas
   enyesadas al sol, el que dibuja sentado en el poyo copiando un busto, el candelero de bronce y las gallinas.
   ============================================================ */
export function bottegaCalle(K) {
  const g = new THREE.Group(), W = 3.0, D = 2.0, hB = 1.0, e = 0.14;
  const vF = [{ x: -1.0, w: 0.72, h: 0.86 }, { x: -0.04, w: 0.72, h: 0.86 }, { x: 0.9, w: 0.7, h: 0.86 }];
  const vS = [{ x: -0.35, w: 0.68, h: 0.84 }, { x: 0.58, w: 0.66, h: 0.84 }];   // en coordenadas del muro del costado (x local = -z)
  const mf = muroArcos(K, W, hB, e, vF, mForte(K), 0.42); mf.position.z = D / 2 - e / 2; g.add(mf);
  vF.forEach((v, i) => { const d = dovelas(K, v.x, v.h - v.w / 2, v.w / 2, 0.11, e + 0.02, 13, i + 1); d.position.z = D / 2 - e / 2; g.add(d); });
  const ms = new THREE.Group(); ms.rotation.y = Math.PI / 2; ms.position.set(W / 2 - e / 2, 0, -e / 2); g.add(ms);
  ms.add(muroArcos(K, D - e, hB, e, vS, mForte(K), 0.42));
  vS.forEach((v, i) => ms.add(dovelas(K, v.x, v.h - v.w / 2, v.w / 2, 0.11, e + 0.02, 13, i + 5)));
  pon(g, K.malla(K.caja(e, hB, D), mForte(K), O(0.003)), -W / 2 + e / 2, hB / 2, 0);   // el muro medianero
  pon(g, K.malla(K.caja(W, hB, e), mForte(K), O(0.003)), 0, hB / 2, -D / 2 + e / 2);
  pon(g, caja(K, 0.01, r2(hB - 0.02), r2(D - 2 * e), FL.blanco, { sinTinta: true }), -W / 2 + e + 0.005, hB / 2, 0);   // el encalado de adentro
  pon(g, caja(K, r2(W - 2 * e), r2(hB - 0.02), 0.01, FL.blanco, { sinTinta: true }), 0, hB / 2, -D / 2 + e + 0.005);
  pon(g, K.malla(K.caja(r2(W - 2 * e), 0.01, r2(D - 2 * e)), matCotto(K, W, D), { sinTinta: true }), 0, 0.005, 0);   // el piso de cotto
  // el poyo de piedra (el muricciolo) a lo largo del frente, entre los arcos
  [[-1.43, 0.12], [-0.52, 0.2], [0.43, 0.2]].forEach(([x, w]) => pon(g, caja(K, w, 0.09, 0.09, FL.forteL, O(0.0015)), x, 0.045, D / 2 + 0.045));
  pon(g, caja(K, 0.09, 0.09, 0.62, FL.forteL, O(0.0015)), W / 2 + 0.045, 0.045, -0.05);
  // los pisos de arriba, el techo
  const yT = pisosAltos(K, g, W, D, hB, [0.76, 0.72], 'ocre', { nz: 4, nx: 3, vw: 0.2, vh: 0.36, semilla: 3 });
  const t = techo(K, W, D, 0.3, { vuelo: 0.3 }); t.position.y = yT; g.add(t);
  // la pértiga con un paño tendido en una ventana, y la lucerna de hierro de la esquina
  pon(g, K.malla(K.cilindro(0.008, 0.008, 0.5, 5), FL.madera, O(0.0012)), -0.6, 1.25, D / 2 + 0.25).rotation.x = Math.PI / 2;
  pon(g, caja(K, 0.16, 0.2, 0.006, BT.laca, O(0.001)), -0.6, 1.14, D / 2 + 0.33);
  // el tabernáculo de la esquina (la Virgen de las esquinas de Florencia), en diagonal
  const tab = new THREE.Group(); tab.position.set(W / 2 + 0.01, 1.22, D / 2 + 0.01); tab.rotation.y = Math.PI / 4; g.add(tab);
  pon(tab, caja(K, 0.24, 0.32, 0.05, FL.serenaL, O(0.0015)), 0, 0.16, 0);
  const vg = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.16, 0.22)), matTex(K, 'bt-panel-tab', texPanel('tab', { fondo: 'oro', virgen: true }))); vg.position.set(0, 0.15, 0.026); tab.add(vg);
  pon(tab, caja(K, 0.3, 0.03, 0.1, FL.serena, O(0.0015)), 0, 0.33, 0.02);
  pon(tab, caja(K, 0.26, 0.02, 0.08, FL.serena, O(0.0015)), 0, -0.01, 0.02);
  pon(tab, K.malla(K.cilindro(0.012, 0.016, 0.03, 6), FL.oro, O(0.001)), 0, -0.04, 0.07);
  // ADENTRO: el Bautismo en su caballete, el maestro a la derecha y el joven de túnica rosa en el ángel
  const bau = caballete(K, matTex(K, 'bt-bau', texBautismo()), 0.3, 0.354, { y0: 0.13 }); bau.position.set(-0.42, 0, 0.5); bau.rotation.y = 0.2; g.add(bau);
  pone(g, figura(K, { pose: 'pinta', ropa: '#3a3236', ropaD: '#2a2426', larga: true, gorro: '#2e2628', enR: 'pincel', enL: 'paleta', pelo: '#6a5a50' }), -0.17, 0.6, -1.9);   // Verrocchio
  pone(g, figura(K, { pose: 'pinta', ropa: '#e59a9a', ropaD: '#c97a7a', calze: '#e8dcc0', pelo: '#a07040', enR: 'pincel' }), -0.6, 0.7, 2.3);   // el joven de rosa (Leonardo)
  const vir = caballete(K, matTex(K, 'bt-panel-of', texPanel('of', { fondo: 'oro', virgen: true })), 0.22, 0.32, { y0: 0.14 }); vir.position.set(-1.33, 0, 0.42); vir.rotation.y = 0.4; g.add(vir);
  pone(g, figura(K, { pose: 'pinta', ropa: '#5a7a5a', ropaD: '#47634a', calze: '#c9a24a', gorro: BT.laca, enR: 'pincel', enL: 'paleta' }), -1.08, 0.6, -1.3);   // el oficial en los paños
  const est = estante(K, 0.62, 2); est.position.set(0.5, 0, 0.18); est.rotation.y = 0; g.add(est);
  pon(g, caja(K, 0.6, 0.02, 0.22, FL.maderaL, O(0.0015)), 0.5, 0.16, 0.4);   // el banco de trabajo
  [-0.25, 0.25].forEach(dx => pon(g, caja(K, 0.03, 0.15, 0.18, FL.madera, O(0.0012)), 0.5 + dx, 0.075, 0.4));
  const fr = frascos(K, 6, 4); fr.position.set(0.42, 0.17, 0.42); g.add(fr);
  pon(g, caja(K, 0.1, 0.16, 0.1, FL.maderaD, O(0.0012)), 1.1, 0.08, 0.14); const bz = busto(K, BT.bronceL, BT.bronce); bz.position.set(1.1, 0.16, 0.14); bz.rotation.y = 0.8; g.add(bz);   // un bronce que se cincela
  pone(g, figura(K, { pose: 'muele', ropa: '#8a6a4a', ropaD: '#6a4f36', calze: '#5a5a6a', mandil: BT.cuero, gorro: '#4a3a30', enR: 'martillo' }), 1.27, -0.04, -0.75);
  // AFUERA: el aprendiz que muele en la puerta, las tablas al sol, las gallinas
  const mc = macina(K); mc.position.set(-1.0, 0, 1.33); g.add(mc);
  pone(g, nino(K, { pose: 'muele', ropa: '#c9b48a', ropaD: '#a8946a', calze: '#7a5040', pelo: '#3a2a1e' }), -1.0, 1.19, 0);
  const fm = frascos(K, 4, 0); fm.position.set(-0.78, 0, 1.24); g.add(fm);
  [[-1.42, 0.3, 0.38, 0.1], [-0.52, 0.22, 0.3, -0.05], [0.42, 0.26, 0.34, 0.06]].forEach(([x, w, h, ry], i) => apoyada(K, g, w, h, x, D / 2 + 0.11, ry, i === 1 ? { cara: BT.bolo } : {}));
  // las tablas en los caballetes de secar, al sol de la calle
  const sec = new THREE.Group(); sec.position.set(0.4, 0, 1.42); sec.rotation.y = -0.12; g.add(sec);
  [-0.17, 0.17].forEach(dx => [-1, 1].forEach(l => { const p = caja(K, 0.014, 0.17, 0.014, FL.madera, O(0.001)); p.position.set(dx + l * 0.05, 0.08, 0); p.rotation.z = l * 0.35; sec.add(p); }));
  [0.17, 0.19].forEach((y, k) => { const t2 = tabla(K, 0.46, 0.27, {}); t2.rotation.x = -Math.PI / 2; t2.position.set(0.0, y + k * 0.03, 0.14); sec.add(t2); });
  // el que dibuja en su tablilla, sentado en el poyo del costado, copiando un busto de terracota
  pone(g, nino(K, { pose: 'sentado', ropa: '#6f8fb0', ropaD: '#56738f', calze: '#a03a33', enL: 'tablilla', enR: 'pincel', pelo: '#7a5030' }), W / 2 + 0.06, 0.05, Math.PI / 2 + 0.25, 0.32 * 0.23 + 0.09 - 0.29 * 0.23);
  const bt = busto(K); bt.position.set(W / 2 + 0.045, 0.09, -0.3); bt.rotation.y = Math.PI / 2 + 0.4; g.add(bt);
  // el candelero de bronce en la puerta (el de 1468 para la capilla del Palazzo della Signoria: 1,57 m)
  const cd = candelero(K); cd.position.set(0.47, 0, D / 2 + 0.24); g.add(cd);
  [[-1.3, 1.45, 0.4], [-1.42, 1.25, -1.2], [-0.62, 1.6, 2.2]].forEach(([x, z, r], i) => pone(g, gallina(K, 1, i === 1 ? BT.gallinaR : BT.gallina), x, z, r));
  // el tablón de álamo que llega del legnaiolo, en la calle del costado
  [0, 1, 2].forEach(k => pon(g, caja(K, 0.12, 0.022, 0.62, [BT.pioppo, BT.pioppoL, BT.pioppoD][k], O(0.0012)), W / 2 + 0.4 + k * 0.005, 0.011 + k * 0.022, 0.55 - k * 0.03));
  return g;
}
/* el busto de terracota (o de bronce) sobre su peana */
export function busto(K, c = BT.terracota, cD = BT.terracotaD) {
  const g = new THREE.Group();
  pon(g, caja(K, 0.06, 0.03, 0.05, FL.serenaL, O(0.001)), 0, 0.015, 0);
  pon(g, K.malla(K.cilindro(0.035, 0.05, 0.05, 8), cD, O(0.001)), 0, 0.055, 0).scale.set(1.3, 1, 0.8);
  pon(g, K.malla(K.cilindro(0.012, 0.014, 0.02, 6), c, O(0.001)), 0, 0.088, 0);
  pon(g, K.malla(K.esfera(0.022, 0.5), c, O(0.001)), 0, 0.112, 0.002).scale.set(0.9, 1.1, 1);
  return g;
}
/* el candelero de bronce: el pie de tres garras, el fuste de balaustre con sus nudos y el platillo */
export function candelero(K) {
  const g = new THREE.Group(), C = [BT.bronce, BT.bronceL, BT.bronceD];
  pon(g, K.malla(K.cilindro(0.03, 0.05, 0.03, 8), C[2], O(0.001)), 0, 0.015, 0);
  [[0.06, 0.035, 0.08, 1], [0.13, 0.018, 0.06, 0], [0.18, 0.028, 0.04, 1], [0.23, 0.016, 0.05, 0]].forEach(([y, r, h, k]) => pon(g, K.malla(K.cilindro(r, r * 0.85, h, 8), C[k], O(0.001)), 0, y, 0));
  pon(g, K.malla(K.esfera(0.026, 0.45), C[1], O(0.001)), 0, 0.27, 0);
  pon(g, K.malla(K.cilindro(0.04, 0.018, 0.02, 9), C[0], O(0.001)), 0, 0.3, 0);
  pon(g, K.malla(K.cilindro(0.008, 0.008, 0.035, 5), FL.blanco, { sinTinta: true }), 0, 0.325, 0);
  return g;
}

/* ============================================================
   B · el patio con el retablo grande
   El cortile de la casa a cielo abierto: dos alas en L con su loggia de columnas de pietra serena y arcos de medio
   punto (a la manera de Brunelleschi: el revoque blanco, la piedra gris), un piso de revoque encima y el techo. Al
   centro, el políptico (6 × 5 m) en su andamio, girado hacia la cámara: cada tabla en otra etapa y en otras manos.
   ============================================================ */
export function columna(K, h) {
  const g = new THREE.Group();
  pon(g, caja(K, 0.12, 0.025, 0.12, FL.serena, O(0.0015)), 0, 0.0125, 0);
  pon(g, K.malla(K.cilindro(0.052, 0.058, 0.025, 10), FL.serenaL, O(0.0015)), 0, 0.037, 0);
  pon(g, K.malla(K.cilindro(0.04, 0.045, r2(h - 0.13), 10), mSerena(K), O(0.0015)), 0, 0.05 + (h - 0.13) / 2, 0);
  pon(g, K.malla(K.cilindro(0.068, 0.042, 0.05, 10), FL.serenaL, O(0.0015)), 0, h - 0.055, 0);   // el capitel
  pon(g, caja(K, 0.15, 0.022, 0.15, FL.serena, O(0.0015)), 0, h - 0.019, 0);                      // el ábaco
  pon(g, caja(K, 0.11, 0.035, 0.11, FL.serenaL, O(0.0015)), 0, h + 0.0175, 0);                    // el pulvino
  return g;
}
/* la loggia: n tramos de paso p a lo largo de x, abierta hacia +z; columnas de alto hc; la faja de las enjutas hasta hT */
export function loggia(K, n, p, hc, hT, fondo, { color = 'blanco', tondos = true } = {}) {
  const g = new THREE.Group(), L = n * p, imp = hc + 0.035, r = p / 2, e = 0.08;
  for (let i = 0; i <= n; i++) g.add(Object.assign(columna(K, hc), {}).translateX(-L / 2 + i * p));
  const s = new THREE.Shape(); s.moveTo(-L / 2 - 0.06, imp); s.lineTo(-L / 2, imp);
  for (let i = 0; i < n; i++) s.absarc(-L / 2 + r + i * p, imp, r, Math.PI, 0, true);
  s.lineTo(L / 2 + 0.06, imp); s.lineTo(L / 2 + 0.06, hT); s.lineTo(-L / 2 - 0.06, hT);
  const geo = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 12 }); geo.translate(0, 0, -e / 2); uvEsc(geo, 1 / 0.6);
  g.add(K.malla(propia(geo), mInto(K, color), O(0.0025)));
  for (let i = 0; i < n; i++) {
    const a = arquivolta(K, -L / 2 + r + i * p, imp, r, 0.035, 0.016); a.position.z = e / 2; g.add(a);
    if (tondos && i > 0) { const td = K.malla(K.cilindro(0.045, 0.045, 0.012, 12), FL.serenaL, O(0.0012)); td.rotation.x = Math.PI / 2; td.position.set(-L / 2 + i * p, imp + r * 0.7, e / 2 + 0.006); g.add(td); const ti = K.malla(K.cilindro(0.032, 0.032, 0.006, 12), '#5f7fa8', { sinTinta: true }); ti.rotation.x = Math.PI / 2; ti.position.set(-L / 2 + i * p, imp + r * 0.7, e / 2 + 0.013); g.add(ti); }
  }
  pon(g, caja(K, r2(L + 0.14), 0.04, r2(e + 0.04), FL.serena, O(0.0015)), 0, hT + 0.02, 0.01);   // el arquitrabe
  // el piso de la loggia y el muro del fondo con sus puertas
  pon(g, K.malla(K.caja(r2(L + 0.12), 0.012, r2(fondo)), matSerena(K, L, fondo), { sinTinta: true }), 0, 0.006, -fondo / 2);
  pon(g, K.malla(K.caja(r2(L + 0.12), r2(hT), 0.08), matIntonaco(K, 'crema', L, hT), O(0.0025)), 0, hT / 2, -fondo + 0.04);
  return g;
}
export function bottegaPatio(K) {
  const g = new THREE.Group(), p = 0.7, hc = 0.72, hT = 1.2, fz = 0.72;
  // el ala del fondo: cinco tramos a lo largo de x, la loggia mira a +z
  const xa = -1.4, za = -1.1;
  const lf = loggia(K, 4, p, hc, hT, fz); lf.position.set(xa + 2 * p, 0, za); g.add(lf);
  // el ala izquierda: tres tramos a lo largo de z, la loggia mira a +x
  const li = loggia(K, 3, p, hc, hT, fz, { tondos: true }); li.rotation.y = Math.PI / 2; li.position.set(xa, 0, za + 1.5 * p); g.add(li);
  // los pisos de arriba y los techos (la misma pendiente, para que se encuentren en un limahoya)
  const Wf = 4 * p + 0.75, Df = fz + 0.05, xf = xa + 2 * p - 0.375 + 0.03, zf = za - fz / 2 + 0.04;
  const yT = pisosAltos(K, g, Wf, Df, hT + 0.04, [0.78], 'crema', { nz: 5, nx: 1, x0: xf, z0: zf, vw: 0.18, vh: 0.32, semilla: 7 });
  const Wi = fz + 0.05, Di = 3 * p + 0.06, xi = xa - fz / 2 + 0.04, zi = za + 1.5 * p + 0.03 + 0.02;
  pisosAltos(K, g, Wi, Di, hT + 0.04, [0.78], 'crema', { nz: 0, nx: 3, x0: xi, z0: zi, vw: 0.18, vh: 0.32, caras: 'x', semilla: 8 });
  const k = 0.42;
  const tf = techo(K, Wf, Df, r2(k * Df / 2), { vuelo: 0.24 }); tf.position.set(xf, yT, zf); g.add(tf);
  const ti = techo(K, Wi, Di, r2(k * Wi / 2), { vuelo: 0.24 }); ti.position.set(xi, yT, zi); g.add(ti);
  // el patio: el enlosado de pietra forte con su borde de serena
  const cx0 = xa, cx1 = 1.72, cz0 = za, cz1 = 1.45;
  pon(g, K.malla(K.caja(r2(cx1 - cx0), 0.012, r2(cz1 - cz0)), matLastrico(K, cx1 - cx0, cz1 - cz0), { sinTinta: true }), (cx0 + cx1) / 2, 0.006, (cz0 + cz1) / 2);
  // el pozo del patio, de pietra serena, con su arco de hierro y la roldana
  const pz = new THREE.Group(); pz.position.set(1.3, 0, -0.66); g.add(pz);
  pon(pz, K.malla(K.cilindro(0.12, 0.13, 0.17, 8), mSerena(K), O(0.0015)), 0, 0.085, 0);
  pon(pz, K.malla(K.cilindro(0.135, 0.135, 0.025, 8), FL.serenaL, O(0.0015)), 0, 0.18, 0);
  pon(pz, K.malla(K.cilindro(0.1, 0.1, 0.006, 8), '#4d6a6a', { sinTinta: true }), 0, 0.17, 0);
  [-1, 1].forEach(l => pon(pz, caja(K, 0.018, 0.3, 0.018, BT.hierro, O(0.001)), l * 0.11, 0.33, 0));
  pon(pz, caja(K, 0.24, 0.016, 0.016, BT.hierro, O(0.001)), 0, 0.48, 0);
  pon(pz, K.malla(K.cilindro(0.03, 0.03, 0.015, 8), FL.madera, O(0.001)), 0, 0.455, 0).rotation.z = Math.PI / 2;
  pon(pz, K.malla(K.cilindro(0.028, 0.022, 0.04, 7), FL.madera, O(0.001)), 0.06, 0.2, 0.1);   // el balde
  // los limoneros en sus macetas de la Impruneta
  [[1.5, 1.2], [-0.35, -0.86]].forEach(([x, z], i) => { const lm = new THREE.Group(); lm.position.set(x, 0, z); g.add(lm); pon(lm, K.malla(K.cilindro(0.08, 0.06, 0.1, 9), BT.terracota, O(0.0012)), 0, 0.05, 0); pon(lm, K.malla(K.cilindro(0.085, 0.085, 0.015, 9), BT.terracotaD, O(0.001)), 0, 0.1, 0); pon(lm, caja(K, 0.014, 0.12, 0.014, FL.maderaD, O(0.001)), 0, 0.16, 0); pon(lm, K.malla(K.esfera(0.1, 0.55), i ? '#5f8a4e' : '#6b9455', O(0.0015)), 0, 0.28, 0).scale.set(1, 0.9, 1); for (let j = 0; j < 5; j++) pon(lm, K.malla(K.esfera(0.012, 0.3), '#f0cf4a', { sinTinta: true }), Math.cos(j * 1.3) * 0.085, 0.25 + h3(j, i) * 0.08, Math.sin(j * 1.3) * 0.085); });
  // EL RETABLO en el centro, girado hacia la cámara, con su andamio
  const R = new THREE.Group(); R.position.set(0.18, 0, 0.08); R.rotation.y = Math.PI / 4 - 0.12; g.add(R);
  const pol = poliptico(K); pol.scale.setScalar(1.15); R.add(pol);
  const W = pol.userData.ancho * 1.15, zP = 0.24, yP = 0.3;
  // el tablado delante de la mitad izquierda (los ropajes, la Virgen) y la torre de la derecha (el oro de arriba)
  pon(R, caja(K, 0.86, 0.022, 0.2, FL.maderaL, O(0.0015)), -0.24, yP, zP);
  [-0.64, -0.24, 0.16].forEach(x => [-1, 1].forEach(l => pon(R, caja(K, 0.022, yP, 0.022, FL.madera, O(0.001)), x, yP / 2, zP + l * 0.085)));
  pon(R, caja(K, 0.86, 0.012, 0.012, FL.maderaD, O(0.001)), -0.24, yP * 0.45, zP + 0.085);
  const xt = W / 2 - 0.13, zt = 0.2, yt2 = 0.66;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(R, caja(K, 0.022, yt2 + 0.18, 0.022, FL.madera, O(0.001)), xt + a * 0.12, (yt2 + 0.18) / 2, zt + b * 0.09));
  [yP, yt2].forEach(y => pon(R, caja(K, 0.28, 0.022, 0.21, FL.maderaL, O(0.0015)), xt, y, zt));
  pon(R, caja(K, 0.26, 0.012, 0.012, FL.maderaD, O(0.001)), xt, yt2 + 0.12, zt + 0.09);   // la baranda
  const esc = new THREE.Group(); esc.position.set(xt + 0.16, 0, zt + 0.02); esc.rotation.x = 0; esc.rotation.z = 0.2; R.add(esc);   // la escalera de mano
  [-1, 1].forEach(l => pon(esc, caja(K, 0.014, 0.72, 0.014, FL.maderaD, O(0.001)), 0, 0.36, l * 0.05));
  for (let s = 1; s < 9; s++) pon(esc, caja(K, 0.01, 0.01, 0.1, FL.madera, { sinTinta: true }), 0, s * 0.08, 0);
  // los peldaños, cada uno en su parte: el maestro en la Virgen, el oficial en los paños, el que dibuja la tabla de la
  // izquierda, el que pone el oro (en el bolo) y el que dora la cúspide arriba
  pone(R, figura(K, { pose: 'alza', ropa: '#3a3236', ropaD: '#2a2426', larga: true, gorro: '#2e2628', enR: 'pincel', enL: 'paleta' }), -0.02, zP, Math.PI - 0.35, yP + 0.011);
  pone(R, figura(K, { pose: 'pinta', ropa: '#5a7a5a', ropaD: '#47634a', calze: '#c9a24a', gorro: BT.laca, enR: 'pincel', enL: 'paleta' }), -0.3, zP + 0.02, Math.PI + 0.3, yP + 0.011);
  pone(R, figura(K, { s: 0.32, pose: 'alza', ropa: '#e59a9a', ropaD: '#c97a7a', calze: '#e8dcc0', pelo: '#a07040', enR: 'pincel' }), -0.56, zP, Math.PI + 0.2, yP + 0.011);
  pone(R, figura(K, { s: 0.31, pose: 'pinta', ropa: '#c9a24a', ropaD: '#a8843a', calze: '#5a6a8a', pelo: '#3a2a1e', enR: 'pincel' }), xt - 0.04, zt + 0.02, Math.PI - 0.25, yP + 0.011);
  pone(R, nino(K, { pose: 'alza', ropa: '#9a5a7a', ropaD: '#7a4560', calze: '#8a8a6a', enR: 'pincel' }), xt + 0.02, zt, Math.PI + 0.15, yt2 + 0.011);
  // EN LA LOGGIA DEL FONDO: el aprendiz que muele y el estante de los colores
  const mc = macina(K); mc.position.set(0.62, 0, -1.42); g.add(mc);
  pone(g, nino(K, { pose: 'muele', ropa: '#c9b48a', ropaD: '#a8946a', calze: '#7a5040', pelo: '#3a2a1e' }), 0.62, -1.56, 0);
  const es = estante(K, 0.62, 5); es.position.set(-0.2, 0, -1.76); g.add(es);
  apoyada(K, g, 0.24, 0.34, 0.98, -1.72, 0); apoyada(K, g, 0.2, 0.28, 1.22, -1.72, 0.05, { cara: BT.bolo });
  // EN LA LOGGIA DE LA IZQUIERDA: el más chico, sentado con su tablilla
  pone(g, nino(K, { pose: 'sentado', ropa: '#6f8fb0', ropaD: '#56738f', calze: '#a03a33', enL: 'tablilla', enR: 'pincel', pelo: '#7a5030', banco: true }), -1.68, 0.05, Math.PI / 2 - 0.2, 0.012);
  const bu = busto(K); bu.position.set(-1.62, 0, 0.42); bu.rotation.y = -0.4; g.add(bu);
  // EN EL PATIO, AL SOL: el que enyesa una tabla sobre los caballetes y las tablas secándose
  const yes = new THREE.Group(); yes.position.set(0.95, 0, 1.0); yes.rotation.y = -0.3; g.add(yes);
  [-0.15, 0.15].forEach(dx => [-1, 1].forEach(l => { const q = caja(K, 0.014, 0.17, 0.014, FL.madera, O(0.001)); q.position.set(dx + l * 0.045, 0.08, 0); q.rotation.z = l * 0.35; yes.add(q); }));
  const ty = tabla(K, 0.42, 0.3); ty.rotation.x = -Math.PI / 2; ty.position.set(0, 0.17, 0.15); yes.add(ty);
  pon(yes, K.malla(K.cilindro(0.03, 0.025, 0.035, 8), FL.blanco, O(0.001)), 0.26, 0.018, 0.05);   // el cubo del gesso
  pone(yes, nino(K, { s: 0.3, pose: 'muele', ropa: '#b06a4a', ropaD: '#8a5038', calze: '#5a5a6a', pelo: '#5a3b26' }), 0, -0.2, 0);
  [[1.62, 0.32, -Math.PI / 2 + 0.1], [1.62, 0.02, -Math.PI / 2]].forEach(([x, z, r], i) => apoyada(K, g, 0.26 - i * 0.04, 0.36 - i * 0.05, x, z, r));
  [[0.55, 1.3, 0.6], [1.25, 0.6, -1.4], [-0.85, 1.1, 2.5]].forEach(([x, z, r], i) => pone(g, gallina(K, 1.1, i === 2 ? BT.gallinaR : BT.gallina), x, z, r));
  return g;
}

/* ============================================================
   C · el patio de la fundición
   El patio de atrás del taller: la fachada trasera de la casa, el cobertizo de la leña, el horno de ladrillo con su
   chimenea y la boca encendida, el fuelle, la fosa de colar con el molde de barro atado con flejes y la cabria encima;
   y al centro la bola de cobre de la linterna del Duomo (2,3 m) en su cuna, con el armazón de hierro y los gajos
   martillados puestos a medias, uno en el tronco del yunque y la cimbra de madera que da la curva.
   ============================================================ */
function bola(K, r, faltan = [2, 3]) {
  const g = new THREE.Group(), n = 8, T = [BT.cobre, BT.cobreL, BT.cobreD, '#d4834c'];
  for (let k = 0; k < n; k++) {
    if (faltan.includes(k)) continue;
    const geo = new THREE.SphereGeometry(r, 4, 12, k * Math.PI * 2 / n + 0.008, Math.PI * 2 / n - 0.016);
    g.add(K.malla(propia(geo), T[k % T.length], { grosor: 0.0015, side: THREE.DoubleSide }));
  }
  for (let k = 0; k < 4; k++) { const a = K.malla(K.toro(r2(r * 0.985), 0.005, Math.PI * 2, 1), BT.hierro, O(0.001)); a.rotation.y = k * Math.PI / 4; g.add(a); }   // el armazón: los meridianos
  const ec = K.malla(K.toro(r2(r * 0.985), 0.006, Math.PI * 2, 1), BT.hierro, O(0.001)); ec.rotation.x = Math.PI / 2; g.add(ec);
  pon(g, K.malla(K.cilindro(0.008, 0.008, r2(r * 2), 5), BT.hierroL, O(0.001)), 0, 0, 0);   // el eje
  pon(g, K.malla(K.cilindro(0.04, 0.05, 0.03, 10), BT.bronce, O(0.001)), 0, r - 0.005, 0);   // el cuello de arriba (donde va la cruz)
  return g;
}
/* un gajo suelto, con el origen en su centro y el lomo mirando a `hacia` */
function gajo(K, r, hacia = new THREE.Vector3(0, 1, 0)) {
  const geo = new THREE.SphereGeometry(r, 4, 12, 0, Math.PI / 4), d = new THREE.Vector3(-Math.cos(Math.PI / 8), 0, Math.sin(Math.PI / 8));
  geo.translate(-d.x * r, 0, -d.z * r); geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(d, hacia.clone().normalize()));
  return K.malla(propia(geo), BT.cobreL, { grosor: 0.0015, side: THREE.DoubleSide });
}
export function bottegaFundicion(K) {
  const g = new THREE.Group();
  // la fachada de atrás de la casa (15 × 3 m de fondo a la vista), tres pisos
  const xC = -0.5, WC = 3.2, zC = -1.6, DC = 0.6, hB = 0.82;
  pon(g, K.malla(K.caja(WC, hB, DC), matIntonaco(K, 'crema', WC, hB), O(0.003)), xC, hB / 2, zC);
  const pt = arco(K, 0.42, 0.62, { marco: FL.forte, ancho: 0.05, sale: 0.02 }); pt.position.set(xC - 0.7, 0, zC + DC / 2); g.add(pt);   // el portón del taller
  const pt2 = arco(K, 0.2, 0.36, { marco: FL.serena, ancho: 0.03 }); pt2.position.set(xC + 0.9, 0, zC + DC / 2); g.add(pt2);
  const v0 = finestra(K, 0.18, 0.24, { imp: true }); v0.position.set(xC + 0.25, 0.42, zC + DC / 2); g.add(v0);
  const yT = pisosAltos(K, g, WC, DC, hB, [0.7, 0.62], 'crema', { nz: 5, nx: 1, x0: xC, z0: zC, vw: 0.18, vh: 0.32, semilla: 11 });
  const tc = techo(K, WC, DC, 0.13, { vuelo: 0.26 }); tc.position.set(xC, yT, zC); g.add(tc);
  // el ballatoio: la galería de madera del primer piso, sobre canes
  pon(g, caja(K, 1.1, 0.03, 0.18, FL.madera, O(0.0015)), xC + 0.6, hB + 0.04, zC + DC / 2 + 0.09);
  pon(g, caja(K, 1.1, 0.014, 0.014, FL.maderaD, O(0.001)), xC + 0.6, hB + 0.2, zC + DC / 2 + 0.17);
  for (let i = 0; i < 9; i++) pon(g, caja(K, 0.01, 0.16, 0.01, FL.madera, { sinTinta: true }), xC + 0.06 + i * 0.135, hB + 0.12, zC + DC / 2 + 0.17);
  // el muro del fondo a la derecha y el cobertizo de la leña y el carbón
  pon(g, K.malla(K.caja(1.1, 0.95, 0.12), matLadrillo(K, 1.1, 0.95), O(0.0025)), 1.65, 0.475, -1.8);
  const tet = new THREE.Group(); tet.position.set(1.65, 0, -1.4); g.add(tet);
  [-0.48, 0, 0.48].forEach(x => pon(tet, caja(K, 0.04, 0.68, 0.04, FL.madera, O(0.0012)), x, 0.34, 0.42));
  const tt = K.malla(K.caja(1.2, 0.04, 0.72), matCoppiCaja(K, 1.2, 0.72), O(0.002)); tt.position.set(0, 0.79, 0.12); tt.rotation.x = 0.28; tet.add(tt);
  pon(tet, caja(K, 1.16, 0.04, 0.04, FL.gronda, O(0.001)), 0, 0.68, 0.43);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3 - (i % 2); j++) pon(tet, K.malla(K.cilindro(0.035, 0.035, 0.5, 6), [FL.maderaL, FL.madera, '#b07a4a'][(i + j) % 3], O(0.001)), -0.2, 0.035 + i * 0.06, -0.15 + j * 0.07 + (i % 2) * 0.035).rotation.z = Math.PI / 2;   // la leña
  [[0.3, 0.05], [0.42, 0.2], [0.24, 0.24]].forEach(([x, z]) => pon(tet, K.malla(K.esfera(0.07, 0.45), BT.carbon, O(0.001)), x, 0.06, z).scale.set(1, 0.9, 1.1));   // los sacos de carbón
  // EL HORNO: de ladrillo, la boca al +x con el fuego, la chimenea alta
  const H = new THREE.Group(); H.position.set(-1.4, 0, -0.55); g.add(H);
  pon(H, K.malla(K.caja(0.62, 0.48, 0.56), matLadrillo(K, 0.62, 0.48), O(0.0025)), 0, 0.24, 0);
  const bov = K.malla(K.cilindro(0.28, 0.28, 0.62, 12), matLadrillo(K, 0.62, 0.3), O(0.0025)); bov.rotation.z = Math.PI / 2; bov.scale.set(1, 1, 0.55); bov.position.set(0, 0.48, 0); H.add(bov);
  pon(H, K.malla(K.caja(0.22, 1.55, 0.22), matLadrillo(K, 0.22, 1.55), O(0.0025)), -0.18, 0.78 + 0.32, -0.12);
  pon(H, caja(K, 0.28, 0.05, 0.28, BT.ladrilloD, O(0.0015)), -0.18, 1.9, -0.12);
  pon(H, K.malla(K.esfera(0.09, 0.5), '#d8d0c4', { sinTinta: true, transparent: true, opacity: 0.55 }), -0.15, 2.02, -0.1).scale.set(1.3, 0.8, 1.1);   // el humo
  const boca = new THREE.Group(); boca.position.set(0.08, 0, 0.285); H.add(boca);
  boca.add(arco(K, 0.18, 0.24, { marco: BT.ladrilloD, ancho: 0.035, sale: 0.015 }));
  const fu = placaArco(K, 0.15, 0.18, 0.004, BT.fuego, { sinTinta: true, emissive: '#d0601a' }); fu.position.set(0, 0.02, 0.02); boca.add(fu);
  const br = K.malla(K.esfera(0.05, 0.45), BT.brasa, { sinTinta: true, emissive: '#a03010' }); br.position.set(0, 0.05, 0.03); br.scale.set(1.4, 0.6, 0.6); boca.add(br);
  const fuego = new THREE.Group(); fuego.userData.vivo = true; fuego.position.set(0.08, 0.06, 0.33); H.add(fuego);   // la llama que asoma (late)
  [[0, 0.06, 0.05], [0.02, 0.1, 0.035]].forEach(([x, y, r], k) => pon(fuego, K.malla(K.cono(r, r * 2.4, 6), k ? '#ffe08a' : BT.fuego, { sinTinta: true, emissive: k ? '#e0a040' : '#c06018' }), x, y, k * 0.02));
  fuego.userData.anim = t => { fuego.scale.y = 0.85 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3); };
  // la canaleta del horno a la fosa
  pon(H, caja(K, 0.5, 0.05, 0.08, BT.barroD, O(0.0015)), 0.55, 0.22, 0.2);
  // el fuelle de cuero con su palanca y el que lo trabaja
  const fl = new THREE.Group(); fl.position.set(-0.98, 0, -0.08); fl.rotation.y = 0.5; g.add(fl);
  [0, 1].forEach(k => { const q = caja(K, 0.24, 0.02, 0.16, FL.madera, O(0.001)); q.position.set(0, 0.1 + k * 0.09, 0); q.rotation.z = k ? 0.18 : 0; fl.add(q); });
  pon(fl, caja(K, 0.2, 0.08, 0.14, BT.cuero, O(0.001)), -0.01, 0.145, 0);
  pon(fl, K.malla(K.cono(0.02, 0.14, 6), BT.hierro, O(0.001)), 0.17, 0.1, 0).rotation.z = -Math.PI / 2;
  pone(g, nino(K, { pose: 'sopla', ropa: '#8a7a5a', ropaD: '#6a5a40', calze: '#6a4a3a', pelo: '#3a2a1e', mandil: BT.cuero }), -0.82, 0.12, -1.0);
  // LA FOSA DE COLAR: el brocal de ladrillo, el molde de barro con sus flejes y el embudo, la cabria encima
  const F = new THREE.Group(); F.position.set(-0.45, 0, -0.2); g.add(F);
  pon(F, K.malla(K.caja(0.66, 0.012, 0.66), BT.carbon, { sinTinta: true }), 0, 0.006, 0);
  [[0, 0.33, 0.72, 0.07], [0, -0.33, 0.72, 0.07]].forEach(([x, z, w, d]) => pon(F, K.malla(K.caja(w, 0.08, d), matLadrillo(K, w, 0.08), O(0.0015)), x, 0.04, z));
  [[0.33, 0], [-0.33, 0]].forEach(([x, z]) => pon(F, K.malla(K.caja(0.07, 0.08, 0.6), matLadrillo(K, 0.6, 0.08), O(0.0015)), x, 0.04, z));
  const mol = K.malla(K.esfera(0.17, 0.6), BT.barro, O(0.0015)); mol.position.set(0, 0.04, 0); mol.scale.set(1, 0.85, 1); F.add(mol);
  [[0.08, 0.166], [0.15, 0.13]].forEach(([y, rr]) => pon(F, K.malla(K.toro(rr, 0.007, Math.PI * 2, 1), BT.hierro, O(0.001)), 0, y, 0).rotation.x = Math.PI / 2);
  pon(F, K.malla(K.cilindro(0.05, 0.025, 0.06, 8), BT.barroL, O(0.001)), 0.04, 0.2, 0.02);   // la copa de colada
  pon(F, K.malla(K.cilindro(0.015, 0.015, 0.08, 6), BT.barroD, O(0.001)), -0.06, 0.18, -0.04);   // un respiradero
  const cab = new THREE.Group(); F.add(cab);
  [[0.32, 0.3], [-0.32, 0.3], [0, -0.38]].forEach(([x, z]) => { const L = Math.hypot(x, z, 1.05), v = caja(K, 0.03, r2(L), 0.03, FL.madera, O(0.0012)); v.position.set(x / 2, 0.525, z / 2); v.lookAt(0, 1.05, 0); v.rotateX(Math.PI / 2); v.position.set(x / 2, 0.525, z / 2); cab.add(v); });
  pon(cab, K.malla(K.cilindro(0.035, 0.035, 0.02, 10), FL.maderaD, O(0.001)), 0, 1.0, 0).rotation.x = Math.PI / 2;
  pon(cab, K.malla(K.cilindro(0.004, 0.004, 0.75, 4), '#c8b080', { sinTinta: true }), 0, 0.62, 0);
  // moldes viejos, una campana colada, el barro y la paja
  [[0.42, -0.9, 0.09, 0.2], [0.6, -0.85, 0.07, 0.15]].forEach(([x, z, r, h]) => { pon(g, K.malla(K.cilindro(r2(r * 0.6), r, h, 10), BT.barroL, O(0.0012)), x, h / 2, z); pon(g, K.malla(K.toro(r2(r * 0.85), 0.006, Math.PI * 2, 1), BT.hierro, O(0.001)), x, h * 0.4, z).rotation.x = Math.PI / 2; });
  pon(g, K.malla(K.cilindro(0.055, 0.1, 0.13, 12), BT.bronce, O(0.0012)), 0.2, 0.065, -0.95);   // una campanita recién colada
  pon(g, K.malla(K.esfera(0.08, 0.4), BT.paja, O(0.001)), -0.85, 0.04, 0.55).scale.set(1.3, 0.5, 1);
  // LA BOLA de la linterna: en su cuna, con dos gajos sin poner del lado que se ve
  const r = 0.23, B = new THREE.Group(); B.position.set(0.5, 0, 0.62); g.add(B);
  const cuna = new THREE.Group(); B.add(cuna);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(cuna, caja(K, 0.04, 0.12, 0.04, FL.madera, O(0.001)), a * 0.15, 0.06, b * 0.15));
  [-1, 1].forEach(l => { pon(cuna, caja(K, 0.36, 0.035, 0.04, FL.maderaL, O(0.001)), 0, 0.13, l * 0.15); pon(cuna, caja(K, 0.04, 0.035, 0.36, FL.maderaL, O(0.001)), l * 0.15, 0.13, 0); });
  const bl = bola(K, r, [3]); bl.position.y = 0.13 + r * 0.72; bl.rotation.y = 0.1; B.add(bl);
  // el andamito para martillar arriba
  pon(B, caja(K, 0.18, 0.02, 0.14, FL.maderaL, O(0.001)), -0.32, 0.2, -0.05);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(B, caja(K, 0.018, 0.2, 0.018, FL.madera, O(0.001)), -0.32 + a * 0.07, 0.1, -0.05 + b * 0.05));
  pone(B, figura(K, { pose: 'martilla', ropa: '#7a6a5a', ropaD: '#5a4c40', calze: '#8a3a34', mandil: BT.cuero, gorro: '#4a3a30', enR: 'martillo' }), -0.31, -0.05, Math.PI / 2, 0.21);
  // el gajo en el tronco del yunque, con el que lo martilla
  const yu = new THREE.Group(); yu.position.set(1.3, 0, 1.0); g.add(yu);
  pon(yu, K.malla(K.cilindro(0.075, 0.085, 0.16, 9), '#8a6a48', O(0.0012)), 0, 0.08, 0);
  pon(yu, K.malla(K.esfera(0.06, 0.5), BT.hierroL, O(0.001)), 0, 0.17, 0).scale.set(1, 0.6, 1);   // la bigornia de cabeza redonda
  const gj = gajo(K, r); gj.rotation.y = 0.4; gj.position.set(0, 0.215, 0); yu.add(gj);
  pone(yu, figura(K, { pose: 'martilla', ropa: '#a85a3a', ropaD: '#8a4a30', calze: '#5a5a6a', mandil: BT.cuero, enR: 'martillo', pelo: '#2a2018' }), -0.24, 0.02, Math.PI / 2);
  // otros gajos esperando, apoyados en la cuna, y la cimbra de madera que da la curva
  [0, 1].forEach(k => { const q = gajo(K, r, new THREE.Vector3(0.6 + k * 0.3, 0.25, 0.8 - k * 0.3)); q.position.set(1.0 + k * 0.17, r * 0.98, 0.3 - k * 0.12); g.add(q); });
  const cim = K.malla(K.toro(r2(r + 0.01), 0.012, Math.PI, 1), FL.maderaL, O(0.001)); cim.position.set(-0.3, 0.012, 1.3); cim.rotation.y = 0.5; g.add(cim);
  pon(g, caja(K, r2(2 * r + 0.06), 0.03, 0.03, FL.madera, O(0.001)), -0.3, 0.015, 1.3).rotation.y = 0.5;
  // el maestro con el compás, mirando la curva, y el aprendiz que trae el carbón
  pone(g, figura(K, { pose: 'mira', ropa: '#3a3236', ropaD: '#2a2426', larga: true, gorro: '#2e2628', enR: 'compas', pelo: '#6a5a50' }), 0.05, 1.2, 2.3);
  pone(g, nino(K, { pose: 'carga', ropa: '#c9b48a', ropaD: '#a8946a', calze: '#7a5040', pelo: '#3a2a1e' }), -0.7, 0.62, -2.2);
  pon(g, K.malla(K.esfera(0.055, 0.4), BT.carbon, O(0.001)), -0.74, 0.17, 0.53).scale.set(1.2, 0.8, 1);
  // la tina del agua para templar y una gallina que se atreve
  pon(g, K.malla(K.cilindro(0.11, 0.09, 0.12, 10), FL.madera, O(0.0012)), -1.25, 0.06, 1.15);
  pon(g, K.malla(K.cilindro(0.1, 0.1, 0.005, 10), '#6f8a8a', { sinTinta: true }), -1.25, 0.115, 1.15);
  pone(g, gallina(K, 1.1, BT.gallinaR), 1.85, 1.05, -0.8);
  return g;
}

/* ---------- el despachador y la fila de la hoja ---------- */
export function bottega(K, variante = 'calle') {
  if (variante === 'patio') return bottegaPatio(K);
  if (variante === 'fundicion') return bottegaFundicion(K);
  return bottegaCalle(K);
}

export function opciones(K) {
  return [
    { ...conPiso(K, bottegaCalle(K), 4.6, 3.4, [persona(K, 2.35, -0.95, 0.6)], { px: 0.45, pz: 0.3, enlosado: true }),
      nombre: 'El taller abierto a la calle',
      texto: 'A 5 m por baldosa. La casa de la esquina, como la de Verrocchio en via dell\'Agnolo con via de\' Macci, donde estaba su taller hacia 1470: 15 × 10 m, la planta baja de pietra forte con tres arcos de 3,5 m a la calle y dos al costado (las tiendas florentinas se abrían enteras), dos pisos de revoque, el alero ancho y el tabernáculo de la Virgen en la esquina. Adentro, el Bautismo de Cristo en su caballete: el maestro en Cristo y el joven de túnica rosa en el ángel; al lado, el oficial en los paños de una Virgen; al fondo, el que cincela un bronce. Afuera, el aprendiz de doce años que muele en la losa de pórfido junto a la puerta (Cennini: seis años moliendo, enyesando y dorando), las tablas de álamo enyesadas secándose al sol, el que dibuja en su tablilla copiando un busto, el candelero de bronce (el de 1468, 1,57 m) y las gallinas del huevo de la temple.',
      nota: 'Es lo que dice el plan del saber 94 («el aprendiz que muele en la puerta y las tablas secándose»), y encaja en la calle como una casa más. Ojo: lo de adentro se ve solo por los arcos; los peldaños de la calle se leen bien, los de adentro menos. Que la casa fuera la del taller es probable, no seguro (después alquiló cuartos detrás de la catedral); el ángel de Leonardo es de hacia 1475.' },
    { ...conPiso(K, bottegaPatio(K), 4.4, 3.6, [persona(K, -1.85, 1.5, 0.7)], { px: 0, pz: 0 }), reco: true,
      nombre: 'El patio con el retablo grande',
      texto: 'A 5 m por baldosa. El cortile de la casa, a cielo abierto, con su loggia en L de columnas de pietra serena y arcos de medio punto (el revoque blanco y la piedra gris de Brunelleschi), el pozo y los limoneros en macetas de la Impruneta. Al centro, un políptico de fondo de oro de unos 7 m de ancho y 5 de alto en su andamio, del tamaño de la Coronación de Lorenzo Monaco (1414) y del tipo de los que Neri di Bicci anotaba en sus Ricordanze (1453-1475): cada tabla en otra etapa y en otras manos, de derecha a izquierda la tabla recién enyesada, el bolo rojo con los panes de oro a medio poner, el santo en dibujo, el santo con los paños a medio pintar (el oficial) y la Virgen con el Niño (el maestro, «de su mano»); arriba, el que dora las cúspides; en la loggia, el que muele y el más chico con su tablilla; en el patio, el que enyesa una tabla al sol.',
      nota: 'Es el gesto del juego hecho escena: el encargo repartido en partes, cada una con su peldaño, y se lee entero desde la cámara porque no tiene techo. Ojo: hacia 1470 la pala florentina de moda ya era cuadrada y con paisaje; el fondo de oro seguía en los encargos conservadores (Neri di Bicci vivía de ellos). Pintar a cielo abierto es licencia de la maqueta: se pintaba bajo techo.' },
    { ...conPiso(K, bottegaFundicion(K), 4.6, 3.6, [persona(K, 2.2, 1.5, 0.4)], { px: 0.2, pz: 0.15 }),
      nombre: 'El patio de la fundición con la bola del Duomo',
      texto: 'A 5 m por baldosa. El patio de atrás del taller: la fachada trasera con su galería de madera, el cobertizo de la leña y el carbón, el horno de ladrillo con la boca encendida y su chimenea de 10 m, el fuelle, la fosa de colar con el molde de barro atado con flejes y la cabria encima. Al centro, la bola de cobre de la linterna de Santa Maria del Fiore (encargada a Verrocchio en 1468, unos 2,3 m de diámetro y casi dos toneladas): chapas martilladas sobre un armazón de hierro, soldadas y doradas al final; aquí con un gajo sin poner que deja ver el armazón, otro en el tronco del yunque, la cimbra de madera que da la curva y el maestro con el compás. Subió a la linterna el 27 de mayo de 1471.',
      nota: 'Es el puente con la cúpula (la bola que sube en la fila 1) y muestra el taller que hacía de todo. Ojo: no se sabe dónde se armó la bola ni cuántos gajos tenía (aquí ocho); las fuentes dan de 2,3 a 2,5 m. Leonardo lo recordaba décadas después: «ricordati delle saldature con che si saldò la palla». Se lee menos como escuela: los peldaños quedan en el oficio del metal.' },
  ];
}
