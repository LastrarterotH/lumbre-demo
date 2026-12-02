/* ============================================================
   exposicion/escuela · fila 4 de la hoja: LA ESCUELA NORMAL Y LOS PABELLONES (docs/era10-plan.md, la hoja de bocetos)
   Las piezas de la escuela pública de 1850-1900 vistas desde la Exposición de París de 1889, a escala de juego (la gente
   mide 1; las casas, 0,85-1,2 con el techo; los edificios públicos, más altos). El frente mira a +z y el costado visible a +x.
   - escuelaNormal(K, { etapa }): el saber 2 (el gesto). Ladrillo y caliza de la Tercera República, mansarda de zinc,
     ventanales altos, el pabellón central de piedra con el rótulo, el reloj, el campanario de hierro con su campana y la
     bandera, y el patio de grava con castaños y el pórtico de gimnasia. 1 la casa con su patio; 2 el ala de las maestras
     (la ley Paul Bert de 1879, Fontenay 1880); 3 la estación: el andén con el baúl, el cartel de salidas, la pareja de
     normalistas con su maleta y el vapor que llega.
   - escuelaPrusia(K, { etapa }): el saber 1. El aula de pueblo de entramado, abierta como maqueta (los muros del frente y
     del costado cortados al antepecho), con los pupitres en fila y el pizarrón; 2 el aula crece y suma la campana y el mapa;
     3 el seminario de maestros detrás.
   - kindergarten(K, { etapa }): el saber 3. 1 el cantero con la maestra y dos niños; 2 un cantero por niño y la mesa
     cuadriculada con los dones de Fröbel; 3 el pabellón bajo de la escuela maternal, la ronda (se mueve) y el árbol.
   - laLey(K, { etapa }): el saber 4. 1 el cartel de la gratuita en un muro; 2 la mairie-école con la campana y la lista a
     la puerta; 3 la reja de la «ÉCOLE LAÏQUE», el maestro en la puerta, el busto de Marianne y el préau.
   - libroLectura(K, { etapa }): el saber 5. 1 el atril con el libro; 2 la librería con las pilas de «Le Tour de la France
     par deux enfants»; 3 los niños que leen el mismo libro en los bancos.
   - pabellonArgentina(K), pabellonChile(K), pabellonJapon(K): la calle de los pabellones.
   La gente que traen las piezas lleva userData.vivo (no se funde: se anima). Exporta además FILA y opciones(K) para la hoja;
   con ?etapas la hoja muestra las cinco piezas por etapas y mide cuánto cambia la silueta.
   ============================================================ */
import * as THREE from 'three';
import { EX, pon, propia, textura, r2, O, h3, fundir, matRep, memoGeo, matTablas, suelo, parterre, farola, banco, castano, bandera, gente, animarTodo, conSuelo, texCaliza, texZinc } from './comun.js';

export const FILA = {
  titulo: '4 · La Escuela Normal y los pabellones', lista: true, propio: true,
  sub: 'la Escuela Normal con su patio y su estación, la calle de los pabellones de los países y el kindergarten; cada tarjeta trae además un saber chico (la escuela de Prusia, el libro de lectura, la ley). La gente mide 1. Cada tarjeta se encuadra sola',
};

const PI = Math.PI;
const clampE = e => Math.max(1, Math.min(3, Math.round(e || 3)));
const hacia = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);

/* ---------- los materiales ---------- */
/* la caliza y el zinc del kit, repetidos de verdad (las texturas de comun.js no traen RepeatWrapping) */
const TX = new Map();
const tx = (k, f) => { if (!TX.has(k)) TX.set(k, f()); return TX.get(k); };
const conRep = t => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.needsUpdate = true; return c; };
const mCal = (K, w, h) => matRep(K, 'esc-cal', tx('cal', () => conRep(texCaliza())), w / 0.3, h / 0.3);
const mZn = (K, w, h) => matRep(K, 'esc-zn', tx('zn', () => conRep(texZinc())), w / 0.12, h / 0.5);
/* el ladrillo de las escuelas de Ferry: hiladas con tres tonos y la junta clara */
const texLad = () => textura('esc-ladrillo', 64, 64, (g, w, h) => {
  g.fillStyle = '#d8c8a6'; g.fillRect(0, 0, w, h);
  const T = ['#b5583e', '#a64e37', '#c1664a', '#9b4832', '#b9604a', '#ad5a40'];
  for (let f = 0; f < 8; f++) for (let i = -1; i < 4; i++) { const x = i * 16 + (f % 2) * 8, y = f * 8; g.fillStyle = T[(f * 7 + i * 3 + 20) % T.length]; g.fillRect(x + 1, y + 1, 14, 6); }
}, { repetir: true });
const mLad = (K, w, h) => matRep(K, 'esc-lad', texLad(), w / 0.4, h / 0.2);
/* la teja roja de Prusia */
const texTej = () => textura('esc-tejas', 32, 32, (g, w, h) => {
  g.fillStyle = '#8e3f2c'; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 4; f++) for (let i = -1; i < 4; i++) { g.fillStyle = ['#b6573c', '#a94f37', '#c0654a'][(f + i + 6) % 3]; g.fillRect(i * 8 + (f % 2) * 4 + 1, f * 8 + 1, 6, 6); }
}, { repetir: true });
const mTej = (K, w, h) => matRep(K, 'esc-tej', texTej(), w / 0.16, h / 0.16);
/* las mayólicas del pabellón argentino: azulejos con su rombo */
const texMay = () => textura('esc-mayolica', 64, 32, (g) => {
  const C = ['#2a7880', '#f0d25c', '#f4efe2', '#3b68a6', '#c4744b'];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = C[(i + j * 2) % 5]; g.fillRect(i * 8, j * 8, 8, 8);
    g.fillStyle = C[(i + j * 2 + 2) % 5]; g.beginPath(); g.moveTo(i * 8 + 4, j * 8 + 1); g.lineTo(i * 8 + 7, j * 8 + 4); g.lineTo(i * 8 + 4, j * 8 + 7); g.lineTo(i * 8 + 1, j * 8 + 4); g.fill();
  }
}, { repetir: true });
const mMay = (K, w, h) => matRep(K, 'esc-may', texMay(), w / 0.24, h / 0.12);
/* el papel de los shoji: retícula de listones oscuros y el zócalo de madera */
const texShoji = () => textura('esc-shoji', 32, 32, (g, w, h) => {
  g.fillStyle = '#f1e8d2'; g.fillRect(0, 0, w, h); g.fillStyle = '#5a4030';
  for (let i = 0; i <= 4; i++) g.fillRect(i * 8 - 1, 0, 2, h);
  for (let j = 0; j < 3; j++) g.fillRect(0, j * 8 + 2, w, 1.5);
  g.fillStyle = '#7a5a40'; g.fillRect(0, 24, w, 8);
}, { repetir: true });
const mShoji = (K, w, h) => matRep(K, 'esc-shoji', texShoji(), w / 0.3, 1);
/* la teja gris del Japón */
const texTejJp = () => textura('esc-tejjp', 32, 32, (g, w, h) => {
  g.fillStyle = '#4e5662'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#6c7682' : '#626b77'; g.fillRect(i * 8 + 1, 0, 6, h); }
}, { repetir: true });
const mTejJp = (K, w, h) => matRep(K, 'esc-tejjp', texTejJp(), w / 0.1, h / 0.3);
/* la mesa cuadriculada de Fröbel: cuadrados de una pulgada con la línea roja */
const texCuad = () => textura('esc-cuadricula', 64, 32, (g, w, h) => {
  g.fillStyle = '#ecdcb8'; g.fillRect(0, 0, w, h); g.fillStyle = '#b5523c';
  for (let i = 0; i <= 16; i++) g.fillRect(i * 4, 0, 1, h);
  for (let j = 0; j <= 8; j++) g.fillRect(0, j * 4, w, 1);
});
/* la página del libro: renglones y una viñeta */
const texPagina = () => textura('esc-pagina', 32, 48, (g, w, h) => {
  g.fillStyle = '#f7f1e0'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a9286';
  for (let j = 0; j < 9; j++) g.fillRect(4, 22 + j * 2.6, w - 8, 1);
  g.fillStyle = '#b9ad94'; g.fillRect(6, 4, w - 12, 15); g.fillStyle = '#7d8a74'; g.fillRect(8, 12, w - 16, 5);
});
/* el toldo a rayas de la librería */
const texToldo = () => textura('esc-toldo', 32, 8, (g, w, h) => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f1e8d0' : '#3f6b55'; g.fillRect(i * 8, 0, 8, h); } }, { repetir: true });
/* el sol de mayo del pabellón argentino */
const texSol = () => textura('esc-sol', 64, 64, (g, w, h) => {
  g.fillStyle = '#34597d'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6b53e';
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI; g.beginPath(); g.moveTo(32 + Math.cos(a - 0.08) * 12, 32 + Math.sin(a - 0.08) * 12); g.lineTo(32 + Math.cos(a) * (i % 2 ? 24 : 30), 32 + Math.sin(a) * (i % 2 ? 24 : 30)); g.lineTo(32 + Math.cos(a + 0.08) * 12, 32 + Math.sin(a + 0.08) * 12); g.fill(); }
  g.beginPath(); g.arc(32, 32, 12, 0, 7); g.fill();
});
/* la carátula del reloj: números en rayas, a las diez y diez */
const texReloj = () => textura('esc-reloj', 96, 96, (g) => {
  g.fillStyle = '#f7f2e4'; g.fillRect(0, 0, 96, 96); g.strokeStyle = '#2b2829'; g.lineWidth = 4; g.beginPath(); g.arc(48, 48, 44, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; g.lineWidth = i % 3 ? 2 : 5; g.beginPath(); g.moveTo(48 + Math.sin(a) * 33, 48 - Math.cos(a) * 33); g.lineTo(48 + Math.sin(a) * 41, 48 - Math.cos(a) * 41); g.stroke(); }
  g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(48, 48); g.lineTo(48 + Math.sin(-PI / 3) * 21, 48 - Math.cos(-PI / 3) * 21); g.stroke();
  g.lineWidth = 3.5; g.beginPath(); g.moveTo(48, 48); g.lineTo(48 + Math.sin(PI / 3) * 32, 48 - Math.cos(PI / 3) * 32); g.stroke();
});
/* un mapa mural (el de la clase de geografía) */
const texMapa = () => textura('esc-mapa', 64, 48, (g, w, h) => {
  g.fillStyle = '#f0e6c8'; g.fillRect(0, 0, w, h); g.fillStyle = '#a8c7d0'; g.fillRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#d9c98f'; g.beginPath(); g.moveTo(14, 8); g.lineTo(44, 7); g.lineTo(54, 20); g.lineTo(46, 40); g.lineTo(24, 42); g.lineTo(10, 30); g.closePath(); g.fill();
  g.strokeStyle = '#b5523c'; g.lineWidth = 1; g.beginPath(); g.moveTo(20, 15); g.lineTo(40, 30); g.lineTo(30, 38); g.stroke();
  g.fillStyle = '#9fbf7a'; g.fillRect(28, 14, 10, 8);
});
/* las banderas de los países (la francesa es la del kit) */
function estrella(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.4 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
const texBandera = tipo => textura('esc-bandera-' + tipo, 60, 40, (g, w, h) => {
  if (tipo === 'ar') { g.fillStyle = '#75aadb'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7f5ee'; g.fillRect(0, h / 3, w, h / 3); g.fillStyle = '#e8b33a'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.11, 0, 7); g.fill(); }
  else if (tipo === 'cl') { g.fillStyle = '#d52b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#0039a6'; g.fillRect(0, 0, w / 3, h / 2); estrella(g, w / 6, h / 4, h * 0.15, '#f7f5ee'); }
  else { g.fillStyle = '#f7f5ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202e'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, 7); g.fill(); }
});

/* ---------- las herramientas de construcción ---------- */
function bx(K, g, w, h, d, m, x, y, z, gr = 0.003) {
  const mm = K.malla(K.caja(r2(w), r2(h), r2(d)), m, gr ? O(gr) : { sinTinta: true });
  mm.position.set(x, y + h / 2, z); g.add(mm); return mm;
}
function cil(K, g, rt, rb, h, lados, m, x, y, z, gr = 0.0025) {
  const mm = K.malla(K.cilindro(r2(rt), r2(rb), r2(h), lados), m, gr ? O(gr) : { sinTinta: true });
  mm.position.set(x, y + h / 2, z); g.add(mm); return mm;
}
/* un disco de frente (eje z): para arcos, ruedas y relojes */
function disco(K, g, r, e, lados, m, x, y, z, gr = 0.0015) { const d = K.malla(K.cilindro(r2(r), r2(r), r2(e), lados), m, gr ? O(gr) : { sinTinta: true }); d.rotation.x = PI / 2; d.position.set(x, y, z); g.add(d); return d; }
/* el techo de cuatro aguas o la mansarda (top: lo que queda arriba, en fracción; 0 = pirámide) */
function tejado(K, w, d, h, { top = 0.5, mat = null, gr = 0.003 } = {}) {
  const geo = memoGeo(K, `esc-tej${r2(w)}_${r2(d)}_${r2(h)}_${top}`, () => { const q = propia(new THREE.CylinderGeometry(0.7071 * top, 0.7071, h, 4, 1)); q.rotateY(PI / 4); q.scale(w, 1, d); q.translate(0, h / 2, 0); return q; });
  return K.malla(geo, mat || mZn(K, w, d), O(gr));
}
/* el prisma de dos aguas: sección triangular de base w y alto h, a lo largo de x (base en y = 0) */
function prisma(K, w, h, largo, m, gr = 0.003) {
  const geo = memoGeo(K, `esc-pri${r2(w)}_${r2(h)}_${r2(largo)}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const q = propia(new THREE.ExtrudeGeometry(s, { depth: largo, bevelEnabled: false })); q.translate(0, 0, -largo / 2); q.rotateY(PI / 2); return q; });
  return K.malla(geo, m, O(gr));
}
const semiesfera = (K, r) => memoGeo(K, 'esc-se' + r2(r), () => propia(new THREE.SphereGeometry(r, 14, 6, 0, 2 * PI, 0, PI / 2)));
/* el cupulín: tambor, media esfera y remate dorado (base en y) */
function cupulin(K, g, r, x, y, z, color, { tambor = null, sy = 1.1 } = {}) {
  cil(K, g, r * 1.02, r * 1.02, 0.06, 12, tambor || '#36504f', x, y, z, 0.001); cil(K, g, r * 1.12, r * 1.12, 0.025, 12, tambor || '#36504f', x, y + 0.06, z, 0.001);
  const c = K.malla(semiesfera(K, r2(r)), color, O(0.0015)); c.scale.set(1, sy, 1); c.position.set(x, y + 0.085, z); g.add(c);
  cil(K, g, 0.022, 0.03, 0.05, 6, color, x, y + 0.085 + r * sy - 0.01, z, 0.001); cil(K, g, 0.005, 0.01, 0.12, 6, EX.oro, x, y + 0.12 + r * sy, z, 0); pon(g, K.malla(K.esfera(0.02, 0.4), EX.oro, { sinTinta: true }), x, y + 0.25 + r * sy, z);
}
const medioDisco = (K, r) => memoGeo(K, 'esc-md' + r2(r), () => propia(new THREE.CircleGeometry(r, 14, 0, PI)));
/* el ventanal: marco de piedra, vidrio, la cruz blanca y, si se pide, el arco de medio punto con su clave */
function ventanal(K, w, h, { arco = false, marco = EX.calizaL, vid = EX.vidrio, cruz = EX.blanco, repisa = true, clave = true } = {}) {
  const g = new THREE.Group(), e = 0.022;
  bx(K, g, w + e * 2, h + e, 0.02, marco, 0, -e / 2, 0.01, 0.0015);
  bx(K, g, w, h, 0.012, vid, 0, 0, 0.022, 0);
  if (arco) {
    disco(K, g, w / 2 + e, 0.02, 14, marco, 0, h, 0.01);
    const v = K.malla(medioDisco(K, w / 2), vid, { sinTinta: true }); v.position.set(0, h, 0.0285); g.add(v);
    if (clave) bx(K, g, 0.04, 0.05, 0.03, marco, 0, h + w / 2 - 0.012, 0.016, 0.0015);
  }
  bx(K, g, 0.012, arco ? h + w * 0.45 : h, 0.008, cruz, 0, 0, 0.032, 0);
  bx(K, g, w, 0.012, 0.008, cruz, 0, h * 0.64, 0.032, 0);
  if (repisa) bx(K, g, w + 0.06, 0.022, 0.05, marco, 0, -0.032, 0.02, 0.0015);
  return g;
}
/* la puerta de dos hojas con tableros y, si se pide, el arco con su vidrio */
function portal(K, w, h, { arco = true, marco = EX.calizaL, hoja = '#5b3a26', vid = EX.vidrio } = {}) {
  const g = new THREE.Group(), e = 0.03;
  bx(K, g, w + e * 2, h + e, 0.025, marco, 0, 0, 0.0125, 0.0015);
  [-1, 1].forEach(s => {
    bx(K, g, w / 2 - 0.006, h, 0.015, hoja, s * w / 4, 0, 0.03, 0.0015);
    bx(K, g, w / 2 - 0.05, h * 0.34, 0.006, '#3e2a1c', s * w / 4, h * 0.1, 0.04, 0);
    bx(K, g, w / 2 - 0.05, h * 0.34, 0.006, '#3e2a1c', s * w / 4, h * 0.56, 0.04, 0);
  });
  if (arco) { disco(K, g, w / 2 + e, 0.025, 14, marco, 0, h, 0.0125); const v = K.malla(medioDisco(K, w / 2), vid, { sinTinta: true }); v.position.set(0, h, 0.027); g.add(v); }
  return g;
}
/* la cadena de sillares de la esquina (alterna largo y corto en cada cara) */
function chaine(K, g, cx, cz, sx, sz, y0, y1, color = EX.calizaL, hb = 0.075) {
  for (let y = y0, k = 0; y + hb * 0.6 < y1; y += hb, k++) {
    const hh = Math.min(hb, y1 - y) - 0.008, [wx, wz] = k % 2 ? [0.15, 0.09] : [0.09, 0.15];
    bx(K, g, wx, hh, wz, color, cx + sx * (0.008 - wx / 2), y + 0.004, cz + sz * (0.008 - wz / 2), 0.0012);
  }
}
/* el muro bajo con su reja de hierro fundido; eje 'x' (de a a b en x, en c = z) o 'z' */
function verja(K, g, a, b, c, { eje = 'x', muro = 0.12, alto = 0.22 } = {}) {
  const L = Math.abs(b - a), m = (a + b) / 2, X = eje === 'x';
  const P = (u, y, w, h, d, col, gr) => bx(K, g, X ? w : d, h, X ? d : w, col, X ? u : c, y, X ? c : u, gr);
  P(m, 0, L, muro, 0.09, mCal(K, L, muro), 0.002); P(m, muro, L + 0.02, 0.02, 0.11, EX.calizaL, 0.0015);
  const n = Math.max(2, Math.round(L / 0.07));
  for (let i = 0; i < n; i++) P(a + (i + 0.5) * L / n * Math.sign(b - a || 1), muro + 0.02, 0.012, alto, 0.012, EX.fundicion, 0);
  P(m, muro + 0.05, L, 0.014, 0.016, EX.fundicion, 0.001); P(m, muro + alto - 0.01, L, 0.014, 0.016, EX.fundicion, 0.001);
}
function pilar(K, g, x, z, h = 0.5) { bx(K, g, 0.13, h, 0.13, mCal(K, 0.13, h), x, 0, z, 0.002); bx(K, g, 0.17, 0.035, 0.17, EX.calizaL, x, h, z, 0.0015); pon(g, K.malla(K.esfera(0.045, 0.5), EX.calizaL, O(0.0015)), x, h + 0.075, z); }
/* un rótulo pintado (una o varias líneas), plano y de frente (+z) */
function rotulo(K, lineas, w, h, { fondo = EX.calizaL, tinta = '#3a2f26', borde = null, serif = true, peso = 'bold' } = {}) {
  const L = Array.isArray(lineas) ? lineas : [lineas], W = 512, H = Math.min(512, Math.max(48, Math.round(W * h / w)));
  const t = textura('esc-rot|' + L.join('/') + '|' + fondo + tinta + (borde || '') + W + 'x' + H, W, H, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    if (borde) { const lw = Math.max(3, H * 0.04); g.strokeStyle = borde; g.lineWidth = lw; g.strokeRect(lw * 1.5, lw * 1.5, W - lw * 3, H - lw * 3); }
    g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    const lh = H / L.length, fam = serif ? 'Georgia, "Times New Roman", serif' : 'Helvetica, Arial, sans-serif';
    L.forEach((s, i) => { let fs = lh * (i === 0 && L.length > 2 ? 0.72 : 0.62); g.font = `${peso} ${fs}px ${fam}`; const m = g.measureText(s).width; if (m > W * 0.88) { fs *= W * 0.88 / m; g.font = `${peso} ${fs}px ${fam}`; } g.fillText(s, W / 2, lh * (i + 0.54)); });
  });
  const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), K.matMapa(t)); m.receiveShadow = true; return m;
}
function rot(K, g, lineas, w, h, x, y, z, op = {}, ry = 0) { const r = rotulo(K, lineas, w, h, op); r.position.set(x, y, z); r.rotation.y = ry; g.add(r); return r; }
function reloj(K, g, r, x, y, z) {
  const m = new THREE.Mesh(memoGeo(K, 'esc-relojg' + r2(r), () => propia(new THREE.CircleGeometry(r, 20))), K.matMapa(texReloj())); m.position.set(x, y, z); g.add(m);
  const a = K.malla(K.toro(r2(r), 0.012), EX.oroD, { sinTinta: true }); a.position.set(x, y, z); g.add(a);
}
/* el campanario de hierro con su campana; userData.alto */
function campanario(K, { ancho = 0.22, alto = 0.24, color = EX.fundicion } = {}) {
  const g = new THREE.Group(), a = ancho / 2 - 0.015;
  bx(K, g, ancho + 0.04, 0.05, ancho + 0.04, EX.zincD, 0, 0, 0, 0.0015);
  for (const [x, z] of [[-a, -a], [a, -a], [a, a], [-a, a]]) bx(K, g, 0.022, alto, 0.022, color, x, 0.05, z, 0.001);
  bx(K, g, ancho, 0.02, ancho, color, 0, 0.05 + alto * 0.62, 0, 0.001);
  cil(K, g, 0.03, 0.058, 0.08, 10, '#a8823a', 0, 0.05 + alto * 0.3, 0, 0.0015);
  pon(g, K.malla(K.esfera(0.016, 0.4), '#a8823a', { sinTinta: true }), 0, 0.05 + alto * 0.27, 0);
  pon(g, tejado(K, ancho + 0.08, ancho + 0.08, 0.14, { top: 0, mat: EX.zincD, gr: 0.0015 }), 0, 0.05 + alto, 0);
  cil(K, g, 0.006, 0.01, 0.1, 6, EX.oroD, 0, 0.19 + alto, 0, 0);
  g.userData.alto = alto + 0.3; return g;
}
/* la bandera de un país en su mástil (el paño ondea: userData.vivo); 'fr' es la del kit */
function banderaPais(K, tipo, { h = 1.3, ancho = 0.42, semilla = 0, vel = 1 } = {}) {
  if (tipo === 'fr') return bandera(K, { h, ancho, semilla, vel });
  const g = new THREE.Group(), alto = ancho * 2 / 3;
  pon(g, K.malla(K.cilindro(0.012, 0.02, h, 6), EX.blanco, O(0.002)), 0, h / 2, 0);
  pon(g, K.malla(K.esfera(0.028, 0.4), EX.oro, { sinTinta: true }), 0, h + 0.02, 0);
  const geo = propia(new THREE.PlaneGeometry(ancho, alto, 8, 2)); geo.translate(ancho / 2, 0, 0);
  const base = Float32Array.from(geo.getAttribute('position').array);
  const pano = new THREE.Mesh(geo, K.matMapa(texBandera(tipo), { side: THREE.DoubleSide })); pano.position.set(0.012, h - alto / 2 - 0.02, 0); pano.rotation.y = -0.5; pano.castShadow = true;
  pano.userData.vivo = true;
  pano.userData.animar = t => { const p = geo.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = base[i * 3], u = x / ancho; p.setZ(i, Math.sin(x * 9 - (t + semilla) * 4.2 * vel) * 0.06 * ancho * u * 2 + u * u * 0.05 * ancho); p.setY(i, base[i * 3 + 1] - u * u * 0.04 * alto); } p.needsUpdate = true; };
  pano.userData.animar(0); g.add(pano); return g;
}
/* una persona de 1889 dentro de una pieza: no se funde (se anima) */
function pers(K, g, tipo, x, z, r, { pose = 'quieto', semilla = 1, y = 0, e } = {}) {
  const p = gente(K, x, z, r, { tipo, semilla, pose, e }); p.position.y = y; p.userData.vivo = true; g.add(p); return p;
}
function maleta(K, g, x, y, z, ry = 0, color = '#5a3a22') {
  const m = new THREE.Group(); bx(K, m, 0.16, 0.12, 0.06, color, 0, 0, 0, 0.0015); bx(K, m, 0.17, 0.012, 0.065, '#3a2a1e', 0, 0.04, 0, 0); bx(K, m, 0.05, 0.02, 0.012, '#2b2829', 0, 0.12, 0, 0);
  m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
}
/* la lucarna de la mansarda: el cajón de piedra, la ventanita y su techito */
function lucarna(K, g, x, y, zf, ry = 0) {
  const l = new THREE.Group();
  bx(K, l, 0.19, 0.2, 0.2, EX.calizaL, 0, 0, -0.1, 0.0015);
  const v = ventanal(K, 0.11, 0.12, { repisa: false }); v.position.set(0, 0.035, 0); l.add(v);
  const p = prisma(K, 0.25, 0.09, 0.22, EX.zincD, 0.0015); p.rotation.y = PI / 2; p.position.set(0, 0.2, -0.1); l.add(p);
  l.position.set(x, y, zf); l.rotation.y = ry; g.add(l);
}
/* EL CUERPO de un edificio escolar de la Tercera República: zócalo de caliza, uno o dos pisos de ladrillo (o de piedra),
   la faja entre pisos, la cornisa doble y la mansarda de zinc con lucarnas, o el techo de dos aguas, o el de pabellón.
   frente: las bahías de la cara +z (desplazamientos en x); lado: las de la cara del costado (en z), del lado ladoS. */
const Z0 = 0.12, P1 = 0.54, P2 = 0.5;
function cuerpo(K, g, { x = 0, z = 0, w, d, pisos = 2, muro = 'ladrillo', frente = [], lado = [], ladoS = 1, techo = 'mansarda', hTecho = 0.36, lucarnas = [], chimeneas = [], esquinas = true, arcoBajo = true, vw = 0.16, matTecho = null } = {}) {
  const mm = (ww, hh) => muro === 'ladrillo' ? mLad(K, ww, hh) : mCal(K, ww, hh);
  bx(K, g, w + 0.04, Z0, d + 0.04, mCal(K, w, Z0), x, 0, z, 0.003);
  bx(K, g, w, P1, d, mm(w, P1), x, Z0, z);
  let y = Z0 + P1;
  bx(K, g, w + 0.04, 0.05, d + 0.04, EX.caliza, x, y, z, 0.002); y += 0.05;
  if (pisos >= 2) { bx(K, g, w, P2, d, mm(w, P2), x, y, z); y += P2; }
  const yc = y;
  bx(K, g, w + 0.06, 0.04, d + 0.06, EX.calizaL, x, y, z, 0.002); bx(K, g, w + 0.12, 0.035, d + 0.12, EX.caliza, x, y + 0.04, z, 0.002); y += 0.075;
  const fz = z + d / 2, fx = x + ladoS * w / 2;
  const v = (vx, vz, ry, piso) => { const q = piso === 0 ? ventanal(K, vw, 0.28, { arco: arcoBajo }) : ventanal(K, vw, 0.3); q.position.set(vx, piso === 0 ? Z0 + 0.09 : Z0 + P1 + 0.13, vz); q.rotation.y = ry; g.add(q); };
  frente.forEach(o => { v(x + o, fz, 0, 0); if (pisos >= 2) v(x + o, fz, 0, 1); });
  lado.forEach(o => { v(fx, z + o, ladoS * PI / 2, 0); if (pisos >= 2) v(fx, z + o, ladoS * PI / 2, 1); });
  if (esquinas) { chaine(K, g, x + w / 2, fz, 1, 1, Z0, yc); chaine(K, g, x - w / 2, fz, -1, 1, Z0, yc); chaine(K, g, fx, z - d / 2, ladoS, -1, Z0, yc); }
  let top = y;
  if (techo === 'mansarda') {
    pon(g, tejado(K, w + 0.1, d + 0.1, hTecho, { top: 0.55, mat: matTecho }), x, y, z); top = y + hTecho;
    bx(K, g, Math.max(0.05, (w + 0.1) * 0.55 - (d + 0.1) * 0.45), 0.025, 0.04, EX.zincD, x, top, z, 0.0015);
    lucarnas.forEach(o => lucarna(K, g, x + o, y, fz + 0.03));
  } else if (techo === 'pabellon') {
    pon(g, tejado(K, w + 0.12, d + 0.12, hTecho, { top: 0.25, mat: matTecho }), x, y, z); top = y + hTecho;
  } else {
    pon(g, prisma(K, d + 0.16, hTecho, w + 0.1, matTecho || '#5d6672'), x, y, z); top = y + hTecho;
    bx(K, g, w + 0.12, 0.025, 0.035, '#474e58', x, top - 0.012, z, 0.0012);
  }
  chimeneas.forEach(o => { bx(K, g, 0.1, hTecho + 0.1, 0.16, mLad(K, 0.1, 0.4), x + o, y, z - d * 0.18); bx(K, g, 0.13, 0.03, 0.19, EX.calizaL, x + o, y + hTecho + 0.1, z - d * 0.18, 0.0012); });
  return { top, yc, fz, fx };
}
/* el castaño de los patios, un poco más bajo que el del Campo de Marte */
const arbol = (K, g, x, z, s, sem) => pon(g, castano(K, s, sem), x, 0, z);

/* ============================================================
   EL SABER 2 · LA ESCUELA NORMAL
   ============================================================ */
export function escuelaNormal(K, { etapa = 3, decauville = false } = {}) {   // decauville: la vía de 60 cm y el trencito de la Exposición (el juego); sin él, la hoja de siempre
  const g = new THREE.Group(), e = clampE(etapa), PZ = -0.1;
  const xL = e >= 2 ? -1.75 : -1.9;
  // el patio de grava, rastrillado
  bx(K, g, 1.9 - xL, 0.02, 2.0, '#e6dabf', (1.9 + xL) / 2, 0, 1.5, 0);
  for (let i = 0; i < 6; i++) bx(K, g, 1.86 - xL, 0.004, 0.012, '#d9cba9', (1.9 + xL) / 2, 0.02, 0.75 + i * 0.32, 0);
  // el ala principal: dos pisos de ladrillo con su piedra, la mansarda y sus lucarnas
  cuerpo(K, g, { x: 0, z: PZ, w: 3.4, d: 1.0, frente: [-1.38, -1.08, -0.78, 0.78, 1.08, 1.38], lado: [-0.3, 0.2], lucarnas: [-1.38, -1.08, -0.78, 0.78, 1.08, 1.38], chimeneas: [-1.25, 1.25] });
  // el pabellón central, de piedra
  const pz = PZ + 0.02, pd = 1.16, pf = pz + pd / 2;
  bx(K, g, 1.04, Z0, pd + 0.04, mCal(K, 1.04, Z0), 0, 0, pz, 0.003);
  bx(K, g, 1.0, 1.38, pd, mCal(K, 1.0, 1.38), 0, Z0, pz);
  bx(K, g, 1.04, 0.05, pd + 0.04, EX.calizaL, 0, 0.66, pz, 0.002);
  bx(K, g, 1.04, 0.035, pd + 0.04, EX.calizaL, 0, 1.2, pz, 0.0015);
  [-1, 1].forEach(s => bx(K, g, 0.09, 1.38, 0.03, EX.calizaL, s * 0.455, Z0, pf + 0.015, 0.0015));
  const pt = portal(K, 0.3, 0.36); pt.position.set(0, Z0, pf); g.add(pt);
  [[0.62, 0.3, 0], [0.52, 0.2, 0.04], [0.42, 0.1, 0.08]].forEach(([w, dd, y]) => bx(K, g, w, 0.04, dd, EX.calizaD, 0, y, pf + dd / 2, 0.0015));
  [-0.26, 0, 0.26].forEach(o => { const q = ventanal(K, 0.13, 0.3); q.position.set(o, 0.8, pf); g.add(q); });
  bx(K, g, 0.44, 0.03, 0.1, EX.caliza, 0, 0.75, pf + 0.05, 0.0015);
  for (let i = 0; i < 9; i++) bx(K, g, 0.01, 0.13, 0.01, EX.fundicion, -0.2 + i * 0.05, 0.78, pf + 0.095, 0);
  bx(K, g, 0.42, 0.014, 0.014, EX.fundicion, 0, 0.91, pf + 0.095, 0.001);
  // el ático con el rótulo
  rot(K, g, 'ÉCOLE NORMALE', 0.82, 0.11, 0, 1.36, pf + 0.003, { fondo: EX.calizaL, tinta: '#3d3128' });
  [1.295, 1.425].forEach(y => bx(K, g, 0.86, 0.012, 0.01, EX.oroD, 0, y, pf + 0.006, 0));
  bx(K, g, 1.08, 0.04, pd + 0.08, EX.calizaL, 0, 1.5, pz, 0.002); bx(K, g, 1.14, 0.035, pd + 0.14, EX.caliza, 0, 1.54, pz, 0.002);
  // el techo de pabellón, de zinc, con la lucarna del reloj, el campanario y la bandera
  const yT = 1.575; pon(g, tejado(K, 1.16, pd + 0.16, 0.5, { top: 0.28 }), 0, yT, pz);
  bx(K, g, 0.34, 0.3, 0.12, mCal(K, 0.34, 0.3), 0, yT, pf + 0.02, 0.002);
  const fr = K.malla(K.cilindro(0.17, 0.17, 0.12, 14, ), EX.calizaL, O(0.002)); fr.rotation.x = PI / 2; fr.position.set(0, yT + 0.3, pf + 0.02); fr.scale.set(1, 1, 0.6); g.add(fr);
  reloj(K, g, 0.11, 0, yT + 0.17, pf + 0.083);
  const cp = campanario(K); cp.position.set(0, yT + 0.5, pz); g.add(cp);
  const b = bandera(K, { h: 0.55, ancho: 0.36, semilla: 2 }); b.position.set(0, yT + 0.5 + cp.userData.alto - 0.05, pz); g.add(b);
  // el patio: castaños, el pórtico de gimnasia, los bancos y la reja con el portón
  for (const [x, z, s] of [[-1.48, 1.05, 0.72], [1.5, 1.05, 0.75], [-1.48, 2.0, 0.7], [1.5, 2.0, 0.72]]) arbol(K, g, x, z, s, x * 3 + z);
  [0.62, 1.12].forEach(x => bx(K, g, 0.04, 0.85, 0.04, EX.madera, x, 0, 2.1, 0.0015));
  bx(K, g, 0.62, 0.05, 0.05, EX.maderaD, 0.87, 0.85, 2.1, 0.0015);
  [0.74, 0.87, 1.0].forEach((x, i) => cil(K, g, 0.006, 0.006, 0.5 + i * 0.05, 5, '#b9a27a', x, 0.35 - i * 0.05, 2.1, 0));
  bx(K, g, 0.012, 0.012, 0.3, '#b9a27a', 1.0, 0.3, 2.1, 0);
  pon(g, banco(K, { L: 0.6 }), -0.95, 0, 0.72); pon(g, banco(K, { L: 0.6 }), 0.95, 0, 0.72);
  verja(K, g, xL, -0.38, 2.5); verja(K, g, 0.38, 1.9, 2.5);
  pilar(K, g, -0.38, 2.5); pilar(K, g, 0.38, 2.5);
  if (e === 1) verja(K, g, 0.45, 2.45, -1.9, { eje: 'z' });
  verja(K, g, 0.45, 2.45, 1.9, { eje: 'z' });
  // los normalistas con su profesor
  pers(K, g, 'maestro', 0.2, 1.15, hacia(0.2, 1.15, 0.5, 1.5), { pose: 'narrar', semilla: 3 });
  [[0.55, 1.0], [0.62, 1.42], [0.28, 1.6]].forEach(([x, z], i) => pers(K, g, i === 1 ? 'caballero' : 'maestro', x, z, hacia(x, z, 0.2, 1.15), { semilla: 7 + i }));

  // 2 · el ala de las maestras (ley Paul Bert, 1879), cerrando el patio por la izquierda
  if (e >= 2) {
    const wx = -2.33, wz = 0.85, ww = 1.16, wd = 2.9;
    const c = cuerpo(K, g, { x: wx, z: wz, w: ww, d: wd, frente: [-0.3, 0.3], lado: [-0.1, 0.25, 0.6, 0.95, 1.3], ladoS: 1, chimeneas: [] });
    const p2 = portal(K, 0.26, 0.36); p2.position.set(wx, Z0, c.fz); g.add(p2);
    [[0.42, 0.24, 0], [0.34, 0.14, 0.04], [0.28, 0.07, 0.08]].forEach(([w, dd, y]) => bx(K, g, w, 0.04, dd, EX.calizaD, wx, y, c.fz + dd / 2, 0.0015));
    rot(K, g, 'INSTITUTRICES', 0.36, 0.07, wx, 0.98, c.fz + 0.004, { fondo: EX.calizaL, tinta: '#3d3128' });
    // las lucarnas del costado que mira al patio
    [0.25, 0.85, 1.45, 2.05].forEach(z => lucarna(K, g, -1.72, c.yc + 0.075, z, PI / 2));
    pon(g, tejado(K, 0.5, 0.5, 0.22, { top: 0 }), wx, c.top, wz + 1.0);
    // las maestras en el patio
    [[-1.15, 1.45, 'institutriz'], [-0.9, 1.68, 'institutriz']].forEach(([x, z, t], i) => pers(K, g, t, x, z, hacia(x, z, -0.85, 1.4), { semilla: 21 + i, pose: i === 0 ? 'narrar' : 'quieto' }));
  }

  // 3 · la estación: el andén, la vía, el cartel de salidas, el baúl, la pareja que sale y el vapor
  if (e >= 3) {
    const zA = 3.05, zV = 3.68;
    bx(K, g, 5.5, 0.1, 0.6, mCal(K, 5.5, 0.1), -0.35, 0, zA, 0.003);
    bx(K, g, 5.46, 0.012, 0.5, EX.gravaD, -0.35, 0.1, zA - 0.03, 0);
    bx(K, g, 5.5, 0.012, 0.06, '#f2ead6', -0.35, 0.1, zA + 0.26, 0);
    if (decauville) {   // la vía angosta de 60 cm (Decauville): balasto fino, durmientes cortos y los rieles juntos
      bx(K, g, 6.4, 0.03, 0.34, '#b3a998', -0.4, 0, zV, 0);
      for (let i = 0; i < 26; i++) bx(K, g, 0.05, 0.025, 0.28, EX.maderaD, -3.45 + i * 0.245, 0.03, zV, 0);
      [-1, 1].forEach(s => bx(K, g, 6.4, 0.022, 0.016, '#5f5c58', -0.4, 0.055, zV + s * 0.075, 0.001));
    } else {
    bx(K, g, 6.8, 0.04, 0.56, '#b3a998', -0.2, 0, zV, 0);
    for (let i = 0; i < 34; i++) bx(K, g, 0.07, 0.03, 0.48, EX.maderaD, -3.5 + i * 0.2, 0.04, zV, 0);
    [-1, 1].forEach(s => bx(K, g, 6.8, 0.03, 0.025, '#5f5c58', -0.2, 0.07, zV + s * 0.15, 0.0015));
    }
    // la marquesina de hierro y zinc, con su lambrequín
    for (const cx of [-2.85, -1.9]) { cil(K, g, 0.022, 0.03, 0.9, 8, EX.fundicion, cx, 0.1, zA - 0.2); bx(K, g, 0.07, 0.04, 0.07, EX.fundicionL, cx, 0.98, zA - 0.2, 0.001); }
    const tm = bx(K, g, 1.4, 0.03, 0.74, mZn(K, 1.4, 0.74), -2.37, 1.0, zA + 0.02, 0.002); tm.rotation.x = 0.12;
    for (let i = 0; i < 16; i++) { const q = bx(K, g, 0.05, 0.05, 0.012, EX.fundicionL, -3.0 + i * 0.085, 0.92, zA + 0.38, 0); q.rotation.z = PI / 4; }
    bx(K, g, 1.4, 0.03, 0.02, EX.fundicion, -2.37, 0.955, zA + 0.385, 0.001);
    pon(g, banco(K, { L: 0.6 }), -2.37, 0.1, zA - 0.1);
    rot(K, g, 'GARE', 0.34, 0.09, -2.37, 0.82, zA + 0.33, { fondo: EX.fundicion, tinta: EX.crema });
    // el cartel de las salidas
    [-1.55, -0.95].forEach(x => bx(K, g, 0.03, 0.92, 0.03, EX.fundicion, x, 0.1, zA - 0.2, 0.001));
    bx(K, g, 0.66, 0.44, 0.03, EX.fundicionD, -1.25, 0.56, zA - 0.2, 0.0015);
    rot(K, g, ['DÉPARTS', 'Quimper   8 h 12', 'Rodez   9 h 40', 'Gap   11 h 05', 'Nevers   14 h 30'], 0.6, 0.38, -1.25, 0.78, zA - 0.183, { fondo: '#26302b', tinta: '#efe6cf', serif: false });
    // el baúl del normalista
    const bX = -0.55, bZ = zA + 0.03, bY = 0.112;
    bx(K, g, 0.34, 0.17, 0.2, '#7a4a2a', bX, bY, bZ, 0.002);
    const tapa = K.malla(K.cilindro(0.1, 0.1, 0.34, 12), '#6a3f24', O(0.002)); tapa.rotation.z = PI / 2; tapa.position.set(bX, bY + 0.17, bZ); g.add(tapa);
    [-0.11, 0.11].forEach(o => { bx(K, g, 0.025, 0.175, 0.206, '#3a2a1e', bX + o, bY, bZ, 0); const a = K.malla(K.cilindro(0.103, 0.103, 0.025, 12), '#3a2a1e', { sinTinta: true }); a.rotation.z = PI / 2; a.position.set(bX + o, bY + 0.17, bZ); g.add(a); });
    bx(K, g, 0.045, 0.05, 0.01, '#c9a24a', bX, bY + 0.11, bZ + 0.102, 0);
    maleta(K, g, bX - 0.02, bY + 0.27, bZ, 0.2, '#4a5a3a');
    // la pareja de normalistas: el maestro y la maestra con su maleta, que miran llegar el tren
    pers(K, g, 'maestro', -0.08, zA + 0.04, 0.55, { semilla: 41, y: bY });
    pers(K, g, 'institutriz', 0.2, zA + 0.1, 0.7, { semilla: 42, y: bY });
    maleta(K, g, 0.36, bY, zA + 0.04, 0.6); maleta(K, g, -0.25, bY, zA + 0.14, 0.3, '#6a3f2a');
    // el vapor que llega
    if (decauville) { const tr = trenDecauville(K); tr.position.set(0.55, 0.077, zV); g.add(tr); g.userData.tren = tr; }
    else { const lo = locomotora(K); lo.position.set(0.95, 0.1, zV); g.add(lo); }
  }
  g.userData.ficha = { titulo: 'La Escuela Normal', texto: 'Forma a los maestros que el mapa manda a los pueblos.' };
  return g;
}
/* EL TRENCITO DECAUVILLE de la Exposición (1889: la línea de 60 cm que llevaba a los visitantes de la explanada de los
   Inválidos al Campo de Marte): la locomotora-tanque chica de cabina abierta (mira a -x: llega) y tres coches abiertos de
   verano con su toldo a rayas y sus bancos. Se mueve entero (userData.vivo; el humo, aparte). El riel, en y = 0. Largo ~2,2 */
function trenDecauville(K) {
  const g = new THREE.Group(), V = '#3d5a3a', VL = '#55764f', N = '#232224', R = '#9a2f28', L = '#c9a24a';
  const rueda = (x, z, r) => { const w = K.malla(K.cilindro(r, r, 0.022, 10), R, O(0.0012)); w.rotation.x = PI / 2; w.position.set(x, r, z); g.add(w); };
  // la locomotora: el bastidor, las ruedas rojas, el tanque, la caldera con sus aros de latón, la chimenea de embudo y la cabina
  bx(K, g, 0.62, 0.04, 0.2, N, 0.3, 0.06, 0, 0.0015);
  [0.12, 0.28, 0.44].forEach(x => [-1, 1].forEach(s => rueda(x, s * 0.09, 0.05)));
  const cal = K.malla(K.cilindro(0.075, 0.075, 0.34, 12), V, O(0.002)); cal.rotation.z = PI / 2; cal.position.set(0.24, 0.2, 0); g.add(cal);
  [0.12, 0.3].forEach(x => { const a = K.malla(K.cilindro(0.078, 0.078, 0.014, 12), L, { sinTinta: true }); a.rotation.z = PI / 2; a.position.set(x, 0.2, 0); g.add(a); });
  const fr = K.malla(K.cilindro(0.08, 0.08, 0.05, 12), N, O(0.0015)); fr.rotation.z = PI / 2; fr.position.set(0.06, 0.2, 0); g.add(fr);
  [-1, 1].forEach(s => bx(K, g, 0.3, 0.09, 0.05, VL, 0.26, 0.1, s * 0.09, 0.0012));
  cil(K, g, 0.018, 0.022, 0.15, 8, N, 0.08, 0.27, 0, 0.001); cil(K, g, 0.042, 0.02, 0.05, 8, N, 0.08, 0.42, 0, 0.001);
  pon(g, K.malla(K.esfera(0.035, 0.5), L, O(0.001)), 0.24, 0.29, 0);
  bx(K, g, 0.18, 0.2, 0.22, V, 0.52, 0.08, 0, 0.0018);
  [-1, 1].forEach(s => bx(K, g, 0.1, 0.08, 0.004, '#22313a', 0.52, 0.2, s * 0.112, 0));
  [[0.44, -1], [0.44, 1], [0.6, -1], [0.6, 1]].forEach(([x, s]) => bx(K, g, 0.014, 0.16, 0.014, N, x, 0.28, s * 0.1, 0));
  bx(K, g, 0.22, 0.018, 0.26, N, 0.52, 0.44, 0, 0.0012);
  bx(K, g, 0.03, 0.05, 0.24, R, 0.0, 0.05, 0, 0.001);
  // los tres coches abiertos de verano: el chasis, los dos ejes, el piso, dos bancos, los cuatro postes y el toldo a rayas
  const toldo = matRep(K, 'esc-toldo', texToldo(), 3, 1);
  for (let i = 0; i < 3; i++) {
    const x = 0.95 + i * 0.56;
    bx(K, g, 0.5, 0.035, 0.18, N, x, 0.06, 0, 0.0012);
    [-0.15, 0.15].forEach(dx => [-1, 1].forEach(s => rueda(x + dx, s * 0.08, 0.04)));
    bx(K, g, 0.5, 0.015, 0.25, EX.madera, x, 0.095, 0, 0.0012);
    [-1, 1].forEach(s => bx(K, g, 0.5, 0.05, 0.012, VL, x, 0.11, s * 0.125, 0.001));
    [-0.12, 0.12].forEach(dx => { bx(K, g, 0.05, 0.015, 0.22, EX.maderaL, x + dx, 0.17, 0, 0.001); bx(K, g, 0.012, 0.07, 0.22, EX.maderaD, x + dx - 0.025, 0.185, 0, 0); });
    [[-0.23, -1], [-0.23, 1], [0.23, -1], [0.23, 1]].forEach(([dx, s]) => bx(K, g, 0.012, 0.32, 0.012, EX.fundicion, x + dx, 0.11, s * 0.118, 0));
    const t = K.malla(K.caja(0.54, 0.014, 0.29), toldo, O(0.0012)); t.position.set(x, 0.44, 0); g.add(t);
    [-1, 1].forEach(s => bx(K, g, 0.54, 0.035, 0.006, i % 2 ? '#f1e8d0' : '#3f6b55', x, 0.415, s * 0.147, 0));
  }
  // el humo: bolitas que suben y se abren hacia atrás
  const humo = new THREE.Group(), bolas = [];
  for (let i = 0; i < 4; i++) { const b = K.malla(K.esfera(0.05, 0.5), '#ece8e0', { sinTinta: true, sombra: false }); humo.add(b); bolas.push(b); }
  humo.userData.vivo = true;
  humo.userData.animar = t => bolas.forEach((b, i) => { const u = (t * 0.4 + i / 4) % 1; b.position.set(0.08 + u * 0.55, 0.46 + u * 0.4, Math.sin(u * 3 + i) * 0.03); b.scale.setScalar(0.5 + u * 1.6); });
  humo.userData.animar(0); g.add(humo);
  fundir(K, g, 0.0015);   // lo quieto del tren en pocas mallas (el humo queda aparte)
  g.name = 'decauville'; g.userData.vivo = true;
  return g;
}
/* la locomotora (mira a -x: llega), con su ténder y el humo que se mueve; el riel en y = 0 */
function locomotora(K) {
  const g = new THREE.Group(), V = '#2e4a3c', VL = '#3f6150', N = '#232224', R = '#9a2f28', L = '#c9a24a';
  bx(K, g, 1.75, 0.07, 0.34, N, 0.95, 0.06, 0, 0.002);
  bx(K, g, 0.04, 0.1, 0.42, R, 0.06, 0.05, 0, 0.0015);
  [-0.13, 0.13].forEach(s => { const q = K.malla(K.cilindro(0.025, 0.025, 0.08, 8), N, O(0.001)); q.rotation.z = PI / 2; q.position.set(0.0, 0.1, s); g.add(q); });
  const cal = K.malla(K.cilindro(0.16, 0.16, 0.85, 14), V, O(0.003)); cal.rotation.z = PI / 2; cal.position.set(0.62, 0.32, 0); g.add(cal);
  [0.35, 0.62, 0.9].forEach(x => { const a = K.malla(K.cilindro(0.164, 0.164, 0.02, 14), L, { sinTinta: true }); a.rotation.z = PI / 2; a.position.set(x, 0.32, 0); g.add(a); });
  const hz = K.malla(K.cilindro(0.17, 0.17, 0.16, 14), N, O(0.003)); hz.rotation.z = PI / 2; hz.position.set(0.16, 0.32, 0); g.add(hz);
  const pu = K.malla(K.cilindro(0.12, 0.12, 0.02, 14), '#3a393b', O(0.001)); pu.rotation.z = PI / 2; pu.position.set(0.075, 0.32, 0); g.add(pu);
  cil(K, g, 0.055, 0.04, 0.24, 10, N, 0.18, 0.46, 0); cil(K, g, 0.075, 0.055, 0.05, 10, N, 0.18, 0.7, 0);
  pon(g, K.malla(K.esfera(0.07, 0.6), L, O(0.0015)), 0.62, 0.48, 0); pon(g, K.malla(K.esfera(0.055, 0.6), V, O(0.0015)), 0.42, 0.47, 0);
  bx(K, g, 0.36, 0.42, 0.4, VL, 1.22, 0.13, 0, 0.003);
  [-1, 1].forEach(s => bx(K, g, 0.16, 0.12, 0.006, '#22313a', 1.22, 0.38, s * 0.202, 0));
  bx(K, g, 0.44, 0.03, 0.46, N, 1.22, 0.55, 0, 0.002);
  bx(K, g, 0.5, 0.3, 0.38, V, 1.68, 0.13, 0, 0.003); bx(K, g, 0.44, 0.04, 0.32, '#1c1b1d', 1.68, 0.43, 0, 0); bx(K, g, 0.51, 0.02, 0.39, L, 1.68, 0.36, 0, 0);
  [0.35, 0.68, 1.0].forEach(x => [-1, 1].forEach(s => { const r = K.malla(K.cilindro(0.1, 0.1, 0.035, 14), R, O(0.002)); r.rotation.x = PI / 2; r.position.set(x, 0.1, s * 0.19); g.add(r); }));
  [1.55, 1.82].forEach(x => [-1, 1].forEach(s => { const r = K.malla(K.cilindro(0.07, 0.07, 0.03, 12), R, O(0.0015)); r.rotation.x = PI / 2; r.position.set(x, 0.07, s * 0.19); g.add(r); }));
  [-1, 1].forEach(s => bx(K, g, 0.7, 0.02, 0.012, '#8b8a86', 0.68, 0.09, s * 0.215, 0));
  // el humo: bolas que suben y se abren hacia atrás
  const humo = new THREE.Group(), bolas = [];
  for (let i = 0; i < 5; i++) { const b = K.malla(K.esfera(0.09, 0.5), '#ece8e0', { sinTinta: true, sombra: false }); humo.add(b); bolas.push(b); }
  humo.userData.vivo = true;
  humo.userData.animar = t => bolas.forEach((b, i) => { const u = (t * 0.35 + i / 5) % 1; b.position.set(0.2 + u * 0.95, 0.8 + u * 0.7, Math.sin(u * 3 + i) * 0.05); b.scale.setScalar(0.45 + u * 1.5); });
  humo.userData.animar(0); g.add(humo);
  return g;
}

/* ============================================================
   EL SABER 1 · LA ESCUELA DE PRUSIA
   ============================================================ */
const CAL = '#efe7d4', VIG = '#5b3f2a';
/* el muro de entramado: el revoque y las vigas a la vista en la cara `lado` (eje 'x': de a a b en x, en z = c) */
function entramado(K, g, eje, c, a, b, y0, H, lado) {
  const L = b - a, m = (a + b) / 2, t = 0.06, X = eje === 'x', off = c + lado * (t / 2 + 0.007);
  const P = (u, y, w, h, giro = 0) => { const q = K.malla(K.caja(r2(X ? w : 0.014), r2(h), r2(X ? 0.014 : w)), VIG, O(0.0012)); q.position.set(X ? u : off, y, X ? off : u); if (giro) { if (X) q.rotation.z = giro; else q.rotation.x = -giro; } g.add(q); };
  bx(K, g, X ? L : t, H, X ? t : L, CAL, X ? m : c, y0, X ? c : m, 0.002);
  P(m, y0 + 0.02, L, 0.04); P(m, y0 + H - 0.02, L, 0.04); P(m, y0 + H * 0.5, L, 0.025);
  const n = Math.max(2, Math.round(L / 0.36));
  for (let i = 0; i <= n; i++) P(a + i * L / n, y0 + H / 2, 0.035, H);
  for (let i = 0; i < n; i += 2) { const u0 = a + i * L / n, u1 = u0 + L / n, hh = H * 0.5, len = Math.hypot(u1 - u0, hh), ang = Math.atan2(hh, u1 - u0); P((u0 + u1) / 2, y0 + hh / 2, len, 0.025, ang); }
}
function pupitre(K, g, x, z, L = 0.46, y0 = 0.11) {
  bx(K, g, L, 0.025, 0.14, EX.madera, x, y0 + 0.25, z - 0.02, 0.0015);
  bx(K, g, L, 0.2, 0.02, EX.maderaD, x, y0 + 0.05, z - 0.085, 0.0015);
  [-1, 1].forEach(s => bx(K, g, 0.02, 0.25, 0.14, EX.maderaD, x + s * (L / 2 - 0.01), y0, z - 0.02, 0.001));
  bx(K, g, L, 0.025, 0.09, EX.madera, x, y0 + 0.15, z + 0.14, 0.0015);
  [-1, 1].forEach(s => bx(K, g, 0.02, 0.15, 0.08, EX.maderaD, x + s * (L / 2 - 0.02), y0, z + 0.14, 0.001));
  bx(K, g, 0.05, 0.004, 0.035, '#f1ead8', x - L * 0.2, y0 + 0.277, z - 0.02, 0); bx(K, g, 0.05, 0.004, 0.035, '#f1ead8', x + L * 0.2, y0 + 0.277, z - 0.02, 0);
}
export function escuelaPrusia(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), e = clampE(etapa), F = 0.11;
  const xa = -1.0, xb = e >= 2 ? 1.1 : 0.5, za = -0.5, zb = e >= 2 ? 0.85 : 0.6, H = 0.72, W = xb - xa, D = zb - za, cx = (xa + xb) / 2, cz = (za + zb) / 2;
  bx(K, g, W + 0.08, 0.1, D + 0.08, '#c8bb9a', cx, 0, cz, 0.003);
  bx(K, g, W - 0.04, 0.012, D - 0.04, matTablas(K, W, D), cx, 0.1, cz, 0);
  // el fondo y la izquierda, enteros; el frente y la derecha, cortados al antepecho (la maqueta)
  entramado(K, g, 'x', za + 0.03, xa, xb, 0.1, H, 1);
  entramado(K, g, 'z', xa + 0.03, za, zb, 0.1, H, 1);
  bx(K, g, W, 0.16, 0.06, CAL, cx, 0.1, zb - 0.03, 0.002); bx(K, g, 0.06, 0.16, D, CAL, xb - 0.03, 0.1, cz, 0.002);
  bx(K, g, W + 0.02, 0.03, 0.07, VIG, cx, 0.26, zb - 0.03, 0.0012); bx(K, g, 0.07, 0.03, D + 0.02, VIG, xb - 0.03, 0.26, cz, 0.0012);
  for (const [x, z] of [[xb - 0.03, zb - 0.03], [xa + 0.03, zb - 0.03], [xb - 0.03, za + 0.03]]) bx(K, g, 0.045, H, 0.045, VIG, x, 0.1, z, 0.0012);
  bx(K, g, W, 0.04, 0.06, VIG, cx, 0.1 + H - 0.04, zb - 0.03, 0.0012); bx(K, g, 0.06, 0.04, D, VIG, xb - 0.03, 0.1 + H - 0.04, cz, 0.0012);
  // la armadura del techo a la vista: el piñón de la izquierda, las cerchas y la cumbrera
  const yT = 0.1 + H, hT = 0.46, mD = D / 2 + 0.06, ang = Math.atan2(hT, mD), lr = Math.hypot(mD, hT);
  const pi = prisma(K, D + 0.02, hT, 0.06, CAL, 0.002); pi.position.set(xa + 0.03, yT, cz); g.add(pi);
  const nC = Math.max(2, Math.round(W / 0.5));
  for (let i = 1; i <= nC; i++) {
    const x = xa + i * W / nC - (i === nC ? 0.04 : 0);
    [-1, 1].forEach(s => { const q = K.malla(K.caja(0.035, 0.035, r2(lr)), VIG, O(0.0012)); q.position.set(x, yT + hT / 2, cz + s * mD / 2); q.rotation.x = s * ang; g.add(q); });
    bx(K, g, 0.035, 0.035, D, VIG, x, yT - 0.02, cz, 0.0012);
  }
  bx(K, g, W + 0.06, 0.04, 0.04, VIG, cx, yT + hT - 0.03, cz, 0.0012);
  // las correas entre las cerchas (el techo, abierto como maqueta)
  [-1, 1].forEach(sg => [0.33, 0.66].forEach(f => bx(K, g, W + 0.06, 0.025, 0.03, VIG, cx, yT + hT * f - 0.02, cz + sg * mD * (1 - f), 0.001)));
  // el pizarrón, la tarima del maestro, la estufa y los pupitres en fila
  const pzX = xa + 0.55 + (e >= 2 ? 0.25 : 0);
  bx(K, g, 0.68, 0.36, 0.015, EX.maderaD, pzX, F + 0.24, za + 0.07, 0.0012);
  rot(K, g, ['a  b  c  d  e', 'A  B  C  D  E', '1 + 2 = 3'], 0.62, 0.3, pzX, F + 0.42, za + 0.08, { fondo: '#2c3a33', tinta: '#e8eee6', serif: false });
  bx(K, g, 0.62, 0.05, 0.3, EX.maderaD, pzX, F, za + 0.24, 0.0012);
  bx(K, g, 0.28, 0.22, 0.14, EX.madera, pzX + 0.12, F + 0.05, za + 0.27, 0.0012);
  cil(K, g, 0.06, 0.07, 0.3, 10, '#2b2829', xa + 0.2, F, za + 0.25); cil(K, g, 0.016, 0.016, 0.4, 6, '#2b2829', xa + 0.2, F + 0.3, za + 0.25, 0.001);
  pers(K, g, 'maestro', pzX - 0.15, za + 0.25, 0.25, { pose: 'narrar', semilla: 61, y: F + 0.05 });
  const cols = e >= 2 ? [-0.55, 0.0, 0.55] : [-0.55, 0.0], filas = e >= 2 ? [0.02, 0.3, 0.58] : [0.02, 0.32];
  let k = 0; const SENTADOS = [[0, 3, 4, 7], [0, 3, 5, 8, 13], [0, 3, 5, 8, 13]];
  for (const z of filas) for (const x0 of cols) {
    const x = x0 + (e >= 2 ? 0.25 : 0) - 0.15; pupitre(K, g, x, z);
    [-0.11, 0.11].forEach(o => { if (SENTADOS[e - 1].includes(k++)) pers(K, g, k % 2 ? 'nino' : 'nina', x + o, z + 0.14, PI, { pose: 'sentado', semilla: 70 + k, y: F, e: { asiento: 0.18 } }); });
  }
  // 2 · el aula crece: la campana en el piñón y el mapa mural
  if (e >= 2) {
    const cp = campanario(K, { ancho: 0.16, alto: 0.18, color: VIG }); cp.position.set(xa + 0.03, yT + hT - 0.06, cz); g.add(cp);
    const mp = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.42, 0.3)), K.matMapa(texMapa())); mp.position.set(xa + 0.075, F + 0.42, cz + 0.2); mp.rotation.y = PI / 2; g.add(mp);
    bx(K, g, 0.01, 0.34, 0.46, EX.maderaD, xa + 0.068, F + 0.25, cz + 0.2, 0);
  }
  // 3 · el seminario de maestros, detrás
  if (e >= 3) {
    const sx0 = -1.0, sx1 = 0.6, sz0 = -1.85, sz1 = -0.72, sW = sx1 - sx0, sD = sz1 - sz0, scx = (sx0 + sx1) / 2, scz = (sz0 + sz1) / 2;
    bx(K, g, sW + 0.06, 0.1, sD + 0.06, '#c8bb9a', scx, 0, scz, 0.003);
    entramado(K, g, 'x', sz1 - 0.03, sx0, sx1, 0.1, 0.6, 1); entramado(K, g, 'z', sx1 - 0.03, sz0, sz1, 0.1, 0.6, 1);
    entramado(K, g, 'x', sz1 - 0.03, sx0, sx1, 0.7, 0.55, 1); entramado(K, g, 'z', sx1 - 0.03, sz0, sz1, 0.7, 0.55, 1);
    bx(K, g, sW - 0.12, 1.15, sD - 0.12, CAL, scx, 0.1, scz, 0);
    for (const z of [-1.62, -1.28]) for (const y of [0.32, 0.86]) { const v = ventanal(K, 0.13, 0.2, { marco: '#f6f1e4', vid: EX.vidrio, cruz: '#f6f1e4' }); v.position.set(sx1 + 0.005, y, z); v.rotation.y = PI / 2; g.add(v); [-1, 1].forEach(s => bx(K, g, 0.012, 0.21, 0.07, '#3f6b55', sx1 + 0.012, y, z + s * 0.11, 0)); }
    for (const x of [-0.75, -0.35, 0.05, 0.4]) { const v = ventanal(K, 0.13, 0.2, { marco: '#f6f1e4', cruz: '#f6f1e4' }); v.position.set(x, 0.86, sz1 + 0.005); g.add(v); }
    const pu = portal(K, 0.22, 0.32, { arco: false, marco: VIG, hoja: '#6e3a2a' }); pu.position.set(sx1 + 0.005, 0.1, -0.98); pu.rotation.y = PI / 2; g.add(pu);
    rot(K, g, 'SEMINAR', 0.3, 0.07, sx1 + 0.012, 0.5, -0.98, { fondo: '#f3ecd8', tinta: '#3a2f26' }, PI / 2);
    pon(g, prisma(K, sD + 0.18, 0.5, sW + 0.14, mTej(K, sW, 0.8), 0.003), scx, 1.25, scz);
    const gp = prisma(K, sD - 0.02, 0.46, 0.03, CAL, 0.002); gp.position.set(sx1 - 0.03, 1.25, scz); g.add(gp);
    bx(K, g, 0.1, 0.62, 0.14, mLad(K, 0.1, 0.4), scx - 0.4, 1.25, scz - 0.15, 0.0015);
    pers(K, g, 'maestro', sx1 + 0.3, -1.05, hacia(sx1 + 0.3, -1.05, 0.9, 0.0), { semilla: 81, pose: 'andar' });
  }
  g.userData.ficha = { titulo: 'La escuela de Prusia', texto: 'El aula de pupitres en fila y el seminario de maestros al lado.' };
  return g;
}

/* ============================================================
   EL SABER 3 · EL KINDERGARTEN
   ============================================================ */
function cantero(K, g, x, z, w, d, sem = 1, { nombre = false } = {}) {
  const t = 0.035, h = 0.1;
  bx(K, g, w, h * 0.85, d, '#6b4f37', x, 0, z, 0);
  [-1, 1].forEach(s => { bx(K, g, w, h, t, EX.maderaD, x, 0, z + s * (d / 2 - t / 2), 0.0012); bx(K, g, t, h, d, EX.maderaD, x + s * (w / 2 - t / 2), 0, z, 0.0012); });
  const nf = Math.max(2, Math.round(d / 0.11)), nc = Math.max(2, Math.round(w / 0.1));
  for (let i = 0; i < nf; i++) for (let j = 0; j < nc; j++) {
    const px = x - w / 2 + 0.06 + j * (w - 0.12) / Math.max(1, nc - 1), pz = z - d / 2 + 0.06 + i * (d - 0.12) / Math.max(1, nf - 1);
    const fl = h3(sem, i, j) > 0.78;
    pon(g, K.malla(K.esfera(fl ? 0.026 : 0.022, 0.4), fl ? EX.flor[(i + j + sem) % 4] : (h3(sem, j, i) > 0.5 ? '#6ea24a' : '#82b558'), { sinTinta: true }), px, h * 0.85 + 0.018, pz);
  }
  if (nombre) { bx(K, g, 0.012, 0.16, 0.012, EX.maderaD, x + w / 2 - 0.05, 0, z + d / 2 + 0.02, 0); bx(K, g, 0.09, 0.05, 0.008, '#f4efe2', x + w / 2 - 0.05, 0.13, z + d / 2 + 0.026, 0.001); }
}
function regadera(K, g, x, z) { cil(K, g, 0.045, 0.05, 0.08, 10, '#6f8c99', x, 0, z, 0.0012); const p = bx(K, g, 0.012, 0.012, 0.09, '#6f8c99', x, 0.05, z + 0.07, 0); p.rotation.x = -0.6; bx(K, g, 0.01, 0.04, 0.06, '#5a7380', x, 0.08, z - 0.01, 0); }
export function kindergarten(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), e = clampE(etapa);
  // 1 · el cantero con la maestra y dos niños
  bx(K, g, 1.5, 0.012, 1.0, '#d7c79f', -1.0, 0, 0.35, 0);
  cantero(K, g, -1.0, 0.3, 0.8, 0.45, 3);
  pers(K, g, 'institutriz', -1.68, 0.35, hacia(-1.68, 0.35, -1.0, 0.3), { pose: 'narrar', semilla: 91 });
  pers(K, g, 'nino', -1.05, 0.74, PI, { pose: 'agachado', semilla: 92 });
  pers(K, g, 'nina', -0.42, 0.62, hacia(-0.42, 0.62, -0.8, 0.3), { semilla: 93 });
  regadera(K, g, -0.52, 0.82);
  // 2 · un cantero por niño, la cerca y la mesa cuadriculada con los dones de Fröbel
  if (e >= 2) {
    [[-1.62, -0.38], [-1.0, -0.38], [-0.38, -0.38], [-1.62, 1.12], [-1.0, 1.12], [-0.38, 1.12]].forEach(([x, z], i) => cantero(K, g, x, z, 0.42, 0.3, 10 + i, { nombre: true }));
    const fx0 = -2.02, fx1 = 0.04, fz0 = -0.78, fz1 = 1.46, FW = fx1 - fx0, FD = fz1 - fz0;
    bx(K, g, FW, 0.01, FD, '#e3d6b4', (fx0 + fx1) / 2, 0, (fz0 + fz1) / 2, 0);
    const est = (x, z) => bx(K, g, 0.025, 0.2, 0.025, '#f1ece0', x, 0, z, 0.001);
    const nx = Math.round(FW / 0.1), nz = Math.round(FD / 0.1);
    for (let i = 0; i <= nx; i++) { const x = fx0 + i * FW / nx; if (Math.abs(x + 1.0) > 0.2) est(x, fz1); est(x, fz0); }
    for (let i = 1; i < nz; i++) { est(fx0, fz0 + i * FD / nz); est(fx1, fz0 + i * FD / nz); }
    [0.08, 0.16].forEach(y => {
      bx(K, g, FW, 0.016, 0.012, '#e8e2d2', (fx0 + fx1) / 2, y, fz0, 0); bx(K, g, 0.012, 0.016, FD, '#e8e2d2', fx0, y, (fz0 + fz1) / 2, 0); bx(K, g, 0.012, 0.016, FD, '#e8e2d2', fx1, y, (fz0 + fz1) / 2, 0);
      [[fx0, -1.2], [-0.8, fx1]].forEach(([a, b]) => bx(K, g, b - a, 0.016, 0.012, '#e8e2d2', (a + b) / 2, y, fz1, 0));
    });
    // la mesa cuadriculada (de una pulgada) con los dones: los seis ovillos, la esfera, el cubo y el cilindro
    const tX = 1.05, tZ = -0.1, tY = 0.25;
    const tapa = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.92, 0.46)), K.matMapa(texCuad())); tapa.rotation.x = -PI / 2; tapa.position.set(tX, tY + 0.031, tZ); g.add(tapa);
    bx(K, g, 0.96, 0.03, 0.5, EX.madera, tX, tY, tZ, 0.0015);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(K, g, 0.03, tY, 0.03, EX.maderaD, tX + sx * 0.43, 0, tZ + sz * 0.2, 0.001);
    ['#d9473c', '#e8893a', '#f0d25c', '#5ba255', '#3b68a6', '#8a5aa6'].forEach((c, i) => pon(g, K.malla(K.esfera(0.028, 0.5), c, O(0.001)), tX - 0.36 + i * 0.065, tY + 0.06, tZ - 0.15));
    pon(g, K.malla(K.esfera(0.055, 0.7), '#d9473c', O(0.0015)), tX - 0.14, tY + 0.088, tZ + 0.04);
    bx(K, g, 0.1, 0.1, 0.1, '#3b68a6', tX + 0.02, tY + 0.033, tZ + 0.04, 0.0015);
    cil(K, g, 0.05, 0.05, 0.11, 14, '#f0c43c', tX + 0.18, tY + 0.033, tZ + 0.04, 0.0015);
    for (let i = 0; i < 8; i++) bx(K, g, 0.042, 0.042, 0.042, i % 3 ? '#d9b27a' : '#c99a5e', tX + 0.33 + (i % 2) * 0.046, tY + 0.033 + Math.floor(i / 4) * 0.046, tZ - 0.08 + (Math.floor(i / 2) % 2) * 0.046, 0.0008);
    // los niños en sus sillitas, de frente a los dones (los de atrás, para que los dones se vean)
    [[tX - 0.25, tZ - 0.4, 0], [tX + 0.18, tZ - 0.4, 0], [tX - 0.62, tZ, PI / 2]].forEach(([x, z, r], i) => {
      bx(K, g, 0.14, 0.13, 0.14, EX.maderaL, x, 0, z, 0.001);
      pers(K, g, i % 2 ? 'nina' : 'nino', x, z, r, { pose: 'sentado', semilla: 100 + i, e: { asiento: 0.13 } });
    });
    pers(K, g, 'institutriz', tX + 0.66, tZ + 0.05, -PI / 2, { pose: 'narrar', semilla: 105 });
  }
  // 3 · el patio: el pabellón bajo de la escuela maternal, la ronda (se mueve) y el árbol
  if (e >= 3) {
    const c = cuerpo(K, g, { x: -0.3, z: -1.7, w: 2.8, d: 0.8, pisos: 1, frente: [-1.1, -0.7, 0.7, 1.1], lado: [-0.15, 0.15], techo: 'dos', hTecho: 0.36, chimeneas: [0.8] });
    const pu = portal(K, 0.28, 0.34); pu.position.set(-0.3, Z0, c.fz); g.add(pu);
    rot(K, g, 'ÉCOLE MATERNELLE', 0.62, 0.08, -0.3, 0.72, c.fz + 0.01, { fondo: EX.calizaL, tinta: '#3d3128' });
    bx(K, g, 0.9, 0.03, 0.42, mZn(K, 0.9, 0.42), -0.3, 0.78, c.fz + 0.2, 0.0015).rotation.x = 0.18;
    [-0.7, 0.1].forEach(x => cil(K, g, 0.016, 0.02, 0.76, 6, EX.fundicion, x, 0, c.fz + 0.38, 0.001));
    const cp = campanario(K, { ancho: 0.16, alto: 0.16 }); cp.position.set(-0.3, c.top - 0.02, -1.7); g.add(cp);
    arbol(K, g, -2.55, 1.0, 1.2, 77);
    pon(g, banco(K, { L: 0.6 }), -2.55, 0, 1.7, 0);
    // la ronda: seis niños de la mano que giran, en el pasto abierto
    const ronda = new THREE.Group(); ronda.position.set(1.2, 0, 1.55);
    const n = 6, R = 0.52;
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, x = Math.cos(a) * R, z = Math.sin(a) * R; const p = gente(K, x, z, Math.atan2(-x, -z), { tipo: i % 2 ? 'nina' : 'nino', semilla: 110 + i, pose: 'bailar', e: { estilo: 2 } }); ronda.add(p); }
    ronda.userData.vivo = true; ronda.userData.animar = t => { ronda.rotation.y = t * 0.45; };
    g.add(ronda);
    const fl = K.malla(K.cilindro(0.78, 0.78, 0.012, 24), '#a9cd7e', { sinTinta: true }); fl.position.set(1.2, 0.006, 1.55); g.add(fl);
  }
  g.userData.ficha = { titulo: 'El kindergarten', texto: 'El jardín de los niños: un cantero para cada uno, los dones y la ronda.' };
  return g;
}

/* ============================================================
   EL SABER 4 · LA LEY: GRATUITA, OBLIGATORIA Y LAICA
   ============================================================ */
export function laLey(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), e = clampE(etapa);
  // 1 · el muro con el cartel de la escuela gratuita (ley del 16 de junio de 1881)
  const mx = -0.9, mz = 0.9;
  bx(K, g, 1.1, 0.62, 0.14, mCal(K, 1.1, 0.62), mx, 0, mz, 0.003);
  bx(K, g, 1.16, 0.05, 0.2, EX.calizaD, mx, 0.62, mz, 0.0015);
  rot(K, g, ['RÉPUBLIQUE FRANÇAISE', 'LOI DU 16 JUIN 1881', 'ENSEIGNEMENT PRIMAIRE', 'GRATUIT'], 0.4, 0.32, mx + 0.12, 0.34, mz + 0.072, { fondo: '#f6f1e2', tinta: '#2b2829', borde: '#2b2829' });
  [EX.azul, EX.blanco, EX.rojo].forEach((c, i) => bx(K, g, 0.13, 0.025, 0.006, c, mx + 0.12 - 0.13 + i * 0.13, 0.515, mz + 0.072, 0));
  rot(K, g, ['AVIS', 'Mairie'], 0.18, 0.22, mx - 0.3, 0.3, mz + 0.072, { fondo: '#ece0c2', tinta: '#5a5048' });
  pers(K, g, 'caballero', mx + 0.15, mz + 0.35, PI, { semilla: 131 });
  pers(K, g, 'nino', mx - 0.05, mz + 0.48, PI - 0.2, { semilla: 133 });
  // 2 · la mairie-école: la alcaldía al centro con su reloj, su campana y su bandera; las escuelas de niños y de niñas a los lados
  if (e >= 2) {
    const zc = -1.0;
    const m = cuerpo(K, g, { x: 0, z: zc, w: 1.0, d: 0.9, muro: 'caliza', frente: [-0.28, 0.28], lado: [0], techo: 'pabellon', hTecho: 0.42, esquinas: true });
    const pu = portal(K, 0.26, 0.36); pu.position.set(0, Z0, m.fz); g.add(pu);
    rot(K, g, 'MAIRIE', 0.4, 0.08, 0, 0.98, m.fz + 0.004, { fondo: EX.calizaL, tinta: '#3d3128' });
    const fr = prisma(K, 0.9, 0.24, 0.1, EX.calizaL, 0.002); fr.rotation.y = PI / 2; fr.position.set(0, m.yc + 0.075, m.fz - 0.03); g.add(fr);
    reloj(K, g, 0.075, 0, m.yc + 0.16, m.fz + 0.022);
    const cp = campanario(K, { ancho: 0.2, alto: 0.22 }); cp.position.set(0, m.top, zc); g.add(cp);
    const b = bandera(K, { h: 0.5, ancho: 0.34, semilla: 5 }); b.position.set(0, m.top + cp.userData.alto - 0.05, zc); g.add(b);
    [-1, 1].forEach(s => {
      const c = cuerpo(K, g, { x: s * 0.98, z: zc + 0.05, w: 0.95, d: 0.75, pisos: 1, frente: [s * -0.25, s * 0.25], lado: s > 0 ? [0] : [], ladoS: s, techo: 'dos', hTecho: 0.3 });
      const p2 = portal(K, 0.22, 0.34, { arco: true }); p2.position.set(s * 0.98, Z0, c.fz); g.add(p2);
      rot(K, g, s < 0 ? 'ÉCOLE DE GARÇONS' : 'ÉCOLE DE FILLES', 0.5, 0.065, s * 0.98, 0.73, c.fz + 0.012, { fondo: EX.calizaL, tinta: '#3d3128' });
    });
    // la lista de asistencia a la puerta de los niños, y los que esperan en fila
    bx(K, g, 0.16, 0.2, 0.02, EX.maderaD, -0.98 + 0.22, 0.3, -0.575 + 0.012, 0.001);
    rot(K, g, ['APPEL', 'Martin', 'Durand', 'Petit', 'Moreau'], 0.13, 0.17, -0.98 + 0.22, 0.4, -0.575 + 0.024, { fondo: '#f4eedc', tinta: '#2b2829', serif: false });
    [[-0.98, -0.15], [-0.98, 0.15]].forEach(([x, z], i) => pers(K, g, i === 1 ? 'nina' : 'nino', x, z, PI, { semilla: 140 + i }));
    verja(K, g, 0.36, 1.45, 0.9);
    pilar(K, g, -0.33, 0.9); pilar(K, g, 0.36, 0.9);
    bx(K, g, 2.9, 0.012, 1.4, '#e2d6b9', 0, 0, 0.2, 0);
  }
  // 3 · la escuela laica (ley Goblet, 1886): la reja con su rótulo, el maestro en la puerta, el busto de Marianne y el préau
  if (e >= 3) {
    const arco = K.malla(K.toro(0.36, 0.014, PI), EX.fundicion, O(0.001)); arco.position.set(0.015, 0.55, 0.9); g.add(arco);
    const ar2 = K.malla(K.toro(0.3, 0.01, PI), EX.fundicion, O(0.001)); ar2.position.set(0.015, 0.55, 0.9); g.add(ar2);
    rot(K, g, 'ÉCOLE LAÏQUE', 0.5, 0.1, 0.015, 0.76, 0.915, { fondo: EX.fundicion, tinta: EX.oroL });
    rot(K, g, 'LIBERTÉ · ÉGALITÉ · FRATERNITÉ', 0.86, 0.045, 0, 1.235, -0.548, { fondo: EX.calizaL, tinta: '#3d3128' });
    pers(K, g, 'maestro', 0.22, -0.4, 0.2, { semilla: 151, pose: 'narrar' });
    // el busto de Marianne con su gorro frigio, sobre su pedestal
    const bxM = 0.68, bzM = 0.25, BL = '#f2efe6';
    bx(K, g, 0.22, 0.06, 0.22, EX.calizaD, bxM, 0, bzM, 0.0015); bx(K, g, 0.16, 0.5, 0.16, mCal(K, 0.16, 0.5), bxM, 0.06, bzM, 0.002); bx(K, g, 0.21, 0.04, 0.21, EX.calizaL, bxM, 0.56, bzM, 0.0015);
    const hom = K.malla(K.esfera(0.1, 0.7), BL, O(0.0015)); hom.scale.set(1.15, 0.6, 0.7); hom.position.set(bxM, 0.66, bzM); g.add(hom);
    cil(K, g, 0.035, 0.04, 0.07, 8, BL, bxM, 0.68, bzM);
    pon(g, K.malla(K.esfera(0.065, 0.7), BL, O(0.0015)), bxM, 0.8, bzM + 0.005);
    const gorro = K.malla(K.cono(0.066, 0.11, 10), BL, O(0.0015)); gorro.position.set(bxM, 0.88, bzM - 0.01); gorro.rotation.x = -0.45; g.add(gorro);
    pon(g, K.malla(K.esfera(0.03, 0.5), BL, O(0.001)), bxM, 0.9, bzM + 0.04);
    rot(K, g, 'RF', 0.1, 0.06, bxM, 0.38, bzM + 0.082, { fondo: '#e8dfc8', tinta: '#5a4a38' });
    // el préau: el patio techado de los recreos de lluvia
    for (const [x, z] of [[1.6, -0.95], [2.6, -0.95], [1.6, 0.3], [2.6, 0.3], [2.1, -0.95], [2.1, 0.3]]) bx(K, g, 0.05, 0.66, 0.05, EX.madera, x, 0, z, 0.001);
    [-0.95, 0.3].forEach(z => bx(K, g, 1.06, 0.05, 0.06, EX.maderaD, 2.1, 0.64, z, 0.001));
    pon(g, tejado(K, 1.3, 1.5, 0.3, { top: 0.3 }), 2.1, 0.69, -0.32);
    bx(K, g, 1.1, 0.012, 1.3, '#d9cba9', 2.1, 0, -0.32, 0);
    [[2.0, -0.25, 'nina']].forEach(([x, z, t], i) => pers(K, g, t, x, z, hacia(x, z, 1.95, -0.6) + 0.4, { semilla: 160 + i, pose: i ? 'andar' : 'quieto' }));
  }
  g.userData.ficha = { titulo: 'La ley', texto: 'Gratuita (1881), obligatoria (1882) y laica (1886).' };
  return g;
}

/* ============================================================
   EL SABER 5 · EL LIBRO DE LECTURA
   ============================================================ */
function libroAbierto(K, g, x, y, z, s = 1, inc = 0) {
  const l = new THREE.Group();
  bx(K, l, 0.3 * s, 0.012, 0.21 * s, '#8a3b2e', 0, -0.006, 0, 0.001);
  const pag = K.matMapa(texPagina());
  [-1, 1].forEach(k => { const p = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.14 * s, 0.2 * s)), pag); p.rotation.x = -PI / 2; p.rotation.y = -k * 0.1; p.position.set(k * 0.072 * s, 0.009 + 0.006 * s, 0); l.add(p); });
  l.position.set(x, y, z); l.rotation.x = inc; g.add(l); return l;
}
export function libroLectura(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), e = clampE(etapa);
  // 1 · el atril con el libro abierto y su cartel
  const aX = -1.0, aZ = 0.35;
  bx(K, g, 0.6, 0.012, 0.5, '#e2d4b4', aX, 0, aZ + 0.05, 0);
  [0, PI / 2].forEach(r => { const q = bx(K, g, 0.26, 0.03, 0.04, EX.maderaD, aX, 0, aZ, 0.001); q.rotation.y = r; });
  cil(K, g, 0.022, 0.03, 0.46, 8, EX.maderaD, aX, 0.03, aZ, 0.0012);
  const tab = bx(K, g, 0.36, 0.02, 0.26, EX.madera, aX, 0.48, aZ, 0.0015); tab.rotation.x = 0.42;
  bx(K, g, 0.36, 0.03, 0.02, EX.maderaD, aX, 0.42, aZ + 0.125, 0.001);
  libroAbierto(K, g, aX, 0.53, aZ - 0.005, 1.05, 0.42);
  bx(K, g, 0.03, 0.42, 0.03, EX.maderaD, aX + 0.42, 0, aZ + 0.05, 0.001);
  bx(K, g, 0.36, 0.24, 0.02, EX.maderaD, aX + 0.42, 0.3, aZ + 0.05, 0.001);
  rot(K, g, ['LE TOUR DE LA FRANCE', 'PAR DEUX ENFANTS', 'G. Bruno'], 0.33, 0.21, aX + 0.42, 0.42, aZ + 0.062, { fondo: '#8a3b2e', tinta: '#f3e3b0' });
  pers(K, g, 'nina', aX - 0.02, aZ + 0.32, PI, { pose: 'leer', semilla: 171 });
  // 2 · la librería: el puesto de madera verde con su toldo, los estantes y las pilas del mismo libro
  if (e >= 2) {
    const kx = 0.45, kz = -0.25, V = EX.verdeKiosco, VD = '#2c4d3d';
    bx(K, g, 1.3, 0.06, 0.62, EX.calizaD, kx, 0, kz, 0.002);
    bx(K, g, 1.3, 0.92, 0.05, V, kx, 0.06, kz - 0.29, 0.003);
    [-1, 1].forEach(s => bx(K, g, 0.05, 0.92, 0.62, V, kx + s * 0.63, 0.06, kz, 0.003));
    for (let i = 0; i < 3; i++) { bx(K, g, 1.2, 0.02, 0.16, VD, kx, 0.36 + i * 0.2, kz - 0.2, 0.001); for (let j = 0; j < 14; j++) bx(K, g, 0.05, 0.13 + h3(i, j) * 0.04, 0.12, ['#8a3b2e', '#7a2e35', '#3d5a8a', '#a8823a', '#5c6e3a', '#8a3b2e'][(i * 5 + j) % 6], kx - 0.55 + j * 0.08, 0.38 + i * 0.2, kz - 0.2, 0); }
    // el mostrador inclinado con las pilas
    bx(K, g, 1.24, 0.34, 0.2, V, kx, 0.06, kz + 0.22, 0.002);
    const mo = bx(K, g, 1.28, 0.025, 0.3, EX.maderaL, kx, 0.4, kz + 0.24, 0.0015); mo.rotation.x = 0.22;
    for (let j = 0; j < 7; j++) { const hh = 0.05 + (j % 3) * 0.03, py = 0.42 + 0.02 - (0.0) ; bx(K, g, 0.12, hh, 0.16, j % 4 === 3 ? '#3d5a8a' : '#8a3b2e', kx - 0.5 + j * 0.165, py, kz + 0.24, 0.001); bx(K, g, 0.122, 0.006, 0.162, '#f3e3b0', kx - 0.5 + j * 0.165, py + hh - 0.006, kz + 0.24, 0); }
    // el toldo a rayas y el rótulo
    const tol = K.malla(K.caja(1.4, 0.02, 0.5), matRep(K, 'esc-toldo', texToldo(), 6, 1), O(0.0015)); tol.position.set(kx, 1.0, kz + 0.42); tol.rotation.x = 0.35; g.add(tol);
    for (let i = 0; i < 10; i++) { const q = bx(K, g, 0.07, 0.07, 0.01, i % 2 ? '#f1e8d0' : V, kx - 0.63 + i * 0.14, 0.86, kz + 0.66, 0); q.rotation.z = PI / 4; }
    bx(K, g, 1.36, 0.16, 0.05, VD, kx, 1.08, kz - 0.06, 0.002);
    rot(K, g, 'LIBRAIRIE CLASSIQUE', 1.26, 0.12, kx, 1.16, kz - 0.032, { fondo: VD, tinta: EX.oroL });
    pers(K, g, 'caballero', kx + 0.25, kz - 0.05, 0, { semilla: 175 });
  }
  // 3 · los niños leen el mismo libro en los bancos
  if (e >= 3) {
    [[-0.55, 1.15], [0.55, 1.15]].forEach(([x, z], b) => {
      pon(g, banco(K, { L: 0.72 }), x, 0, z);
      [-0.17, 0.17].forEach((o, i) => { pers(K, g, (b + i) % 2 ? 'nina' : 'nino', x + o, z - 0.03, 0, { pose: 'sentado', semilla: 180 + b * 2 + i, e: { asiento: 0.2 } }); libroAbierto(K, g, x + o, 0.34, z + 0.12, 0.6, 0.5); });
    });
    pers(K, g, 'nina', 1.15, 1.25, -0.9, { pose: 'leer', semilla: 186 });
    pon(g, farola(K), 0.0, 0, 1.3);
  }
  g.userData.ficha = { titulo: 'El libro de lectura', texto: 'El mismo libro en todas las manos.' };
  return g;
}

/* ============================================================
   LA CALLE DE LOS PABELLONES
   ============================================================ */
/* la cúpula de vidrio con sus nervios (r: radio; base en y = 0) */
function cupulaVidrio(K, g, r, x, y, z, { vid = '#9cc4d6', nervio = '#25425f', n = 8, sy = 0.95 } = {}) {
  const c = K.malla(K.esfera(r2(r), 1), vid, O(0.002)); c.scale.set(1, sy, 1); c.position.set(x, y, z); g.add(c);
  const ng = new THREE.Group(); ng.position.set(x, y, z); ng.scale.set(1, sy, 1);
  for (let i = 0; i < n; i++) { const t = K.malla(K.toro(r2(r * 1.005), 0.012, PI, 0.5), nervio, { sinTinta: true }); t.rotation.y = i * PI / n; ng.add(t); }
  g.add(ng);
}
const HA = '#34597d', HAL = '#4a77a0', HAD = '#25425f', VA = '#86a8bf';
export function pabellonArgentina(K) {
  const g = new THREE.Group();
  bx(K, g, 2.9, 0.12, 2.1, mCal(K, 2.9, 0.12), 0, 0, 0, 0.003);
  [[1.1, 0.3, 0], [0.9, 0.2, 0.04], [0.74, 0.1, 0.08]].forEach(([w, d, y]) => bx(K, g, w, 0.04, d, EX.calizaD, 0, y, 1.05 + d / 2, 0.0015));
  // el cuerpo de vidrio con su retícula de hierro y las fajas de mayólicas
  bx(K, g, 2.8, 1.0, 2.0, VA, 0, 0.12, 0, 0.003);
  for (let i = 0; i <= 8; i++) bx(K, g, 0.05, 1.0, 0.03, HA, -1.4 + i * 0.35, 0.12, 1.01, 0.001);
  for (let i = 0; i <= 5; i++) bx(K, g, 0.03, 1.0, 0.05, HA, 1.41, 0.12, -1.0 + i * 0.4, 0.001);
  [0.5, 0.78].forEach(y => { bx(K, g, 2.82, 0.025, 0.03, HAD, 0, y, 1.01, 0.001); bx(K, g, 0.03, 0.025, 2.02, HAD, 1.41, y, 0, 0.001); });
  bx(K, g, 2.84, 0.14, 2.04, mMay(K, 2.84, 0.14), 0, 0.12, 0, 0.002);
  bx(K, g, 2.86, 0.18, 2.06, mMay(K, 2.86, 0.18), 0, 0.94, 0, 0.002);
  bx(K, g, 2.94, 0.05, 2.14, HAD, 0, 1.12, 0, 0.002); bx(K, g, 2.96, 0.015, 2.16, EX.oro, 0, 1.17, 0, 0);
  bx(K, g, 2.8, 0.03, 2.0, EX.zincD, 0, 1.185, 0, 0);
  for (let i = 0; i < 20; i++) bx(K, g, 0.02, 0.09, 0.02, EX.oroD, -1.38 + i * 0.145, 1.2, 1.04, 0);
  for (let i = 0; i < 14; i++) bx(K, g, 0.02, 0.09, 0.02, EX.oroD, 1.44, 1.2, -0.98 + i * 0.15, 0);
  bx(K, g, 2.86, 0.02, 0.025, EX.oroD, 0, 1.29, 1.04, 0); bx(K, g, 0.025, 0.02, 2.06, EX.oroD, 1.44, 1.29, 0, 0);
  // las luces eléctricas de la cornisa
  for (let i = 0; i < 9; i++) pon(g, K.malla(K.esfera(0.026, 0.4), '#fff4cf', { sinTinta: true, emissive: '#7a6a30' }), -1.2 + i * 0.3, 1.1, 1.09);
  // las cuatro torres de esquina con sus cupulines de cobre
  for (const [x, z] of [[-1.28, -0.88], [1.28, -0.88], [1.28, 0.88], [-1.28, 0.88]]) {
    bx(K, g, 0.34, 1.42, 0.34, HA, x, 0.12, z, 0.003);
    bx(K, g, 0.36, 0.22, 0.36, mMay(K, 0.36, 0.22), x, 1.18, z, 0.0015);
    bx(K, g, 0.4, 0.04, 0.4, HAD, x, 1.54, z, 0.0015);
    const v = ventanal(K, 0.12, 0.42, { arco: true, marco: HAL, vid: '#9fc2d4', cruz: HAD, repisa: false }); v.position.set(x, 0.42, z + 0.17); g.add(v);
    if (x > 0) { const v2 = ventanal(K, 0.12, 0.42, { arco: true, marco: HAL, vid: '#9fc2d4', cruz: HAD, repisa: false }); v2.position.set(x + 0.17, 0.42, z); v2.rotation.y = PI / 2; g.add(v2); }
    cupulin(K, g, 0.15, x, 1.58, z, '#c07a45', { tambor: HAD, sy: 1.25 });
  }
  // el portal: el gran ventanal de medio punto, el rótulo y el sol de mayo
  bx(K, g, 0.9, 1.5, 0.16, HA, 0, 0.12, 1.06, 0.003);
  bx(K, g, 0.58, 0.72, 0.02, '#9fc2d4', 0, 0.48, 1.15, 0);
  const md = K.malla(medioDisco(K, 0.29), '#9fc2d4', { sinTinta: true }); md.position.set(0, 1.2, 1.161); g.add(md);
  const ar = K.malla(K.toro(0.3, 0.025, PI), HAD, O(0.001)); ar.position.set(0, 1.2, 1.165); g.add(ar);
  for (let i = 1; i < 6; i++) { const a = i / 6 * PI, q = bx(K, g, 0.012, 0.29, 0.01, HAD, 0, 0, 0, 0); q.geometry = q.geometry; q.position.set(Math.cos(a) * 0.145, 1.2 + Math.sin(a) * 0.145, 1.168); q.rotation.z = a - PI / 2; }
  [-0.15, 0, 0.15].forEach(x => bx(K, g, 0.014, 0.72, 0.01, HAD, x, 0.48, 1.165, 0));
  [0.72, 0.96].forEach(y => bx(K, g, 0.58, 0.014, 0.01, HAD, 0, y, 1.165, 0));
  const pu = portal(K, 0.36, 0.3, { arco: false, marco: HAL, hoja: '#2f4a66' }); pu.position.set(0, 0.12, 1.14); g.add(pu);
  rot(K, g, 'RÉPUBLIQUE ARGENTINE', 0.84, 0.085, 0, 1.53, 1.142, { fondo: HAD, tinta: EX.oroL });
  const fr = K.malla(K.cilindro(0.34, 0.34, 0.12, 16), HA, O(0.002)); fr.rotation.x = PI / 2; fr.position.set(0, 1.62, 1.06); g.add(fr);
  const sol = new THREE.Mesh(memoGeo(K, 'esc-solg', () => propia(new THREE.CircleGeometry(0.15, 18))), K.matMapa(texSol())); sol.position.set(0, 1.74, 1.122); g.add(sol);
  // la gran cúpula de vidrio con su tambor, su linterna y las cuatro figuras aladas
  const cz = -0.05;
  cil(K, g, 0.52, 0.52, 0.26, 16, VA, 0, 1.2, cz, 0.002);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; bx(K, g, 0.035, 0.26, 0.035, HA, Math.cos(a) * 0.52, 1.2, cz + Math.sin(a) * 0.52, 0.001); }
  cil(K, g, 0.56, 0.56, 0.04, 16, HAD, 0, 1.46, cz, 0.0015);
  cupulaVidrio(K, g, 0.5, 0, 1.5, cz);
  cil(K, g, 0.1, 0.1, 0.16, 10, HA, 0, 1.96, cz, 0.0015);
  pon(g, K.malla(K.esfera(0.1, 0.6), EX.oro, O(0.0015)), 0, 2.12, cz);
  cil(K, g, 0.005, 0.014, 0.2, 6, EX.oro, 0, 2.18, cz, 0);
  for (const [x, z] of [[-0.62, -0.62], [0.62, -0.62], [0.62, 0.55], [-0.62, 0.55]]) {
    bx(K, g, 0.1, 0.08, 0.1, HAD, x, 1.2, z, 0.001);
    cil(K, g, 0.03, 0.05, 0.2, 8, EX.oro, x, 1.28, z, 0.001); pon(g, K.malla(K.esfera(0.03, 0.5), EX.oro, { sinTinta: true }), x, 1.51, z);
    [-1, 1].forEach(s => { const a = bx(K, g, 0.12, 0.1, 0.01, EX.oroL, x + s * 0.06, 1.38, z - 0.02, 0.001); a.rotation.z = s * 0.5; a.rotation.y = Math.atan2(-x, -z) ; });
  }
  const b = banderaPais(K, 'ar', { h: 0.55, ancho: 0.32, semilla: 3 }); b.position.set(-1.28, 2.08, 0.88); g.add(b);
  g.userData.ficha = { titulo: 'El pabellón argentino', texto: 'Hierro, vidrio y mayólicas; después viajó desarmado a Buenos Aires.' };
  return g;
}
const HC = '#4d6a6e', HCD = '#36504f', CRC = '#e7dcc1', VC = '#8fb0bf';
export function pabellonChile(K) {
  const g = new THREE.Group();
  bx(K, g, 2.5, 0.1, 2.2, mCal(K, 2.5, 0.1), 0, 0, 0, 0.003);
  [[0.8, 0.26, 0], [0.66, 0.16, 0.035], [0.54, 0.08, 0.07]].forEach(([w, d, y]) => bx(K, g, w, 0.035, d, EX.calizaD, 0, y, 1.1 + d / 2, 0.0015));
  // la nave central de vidrio y su bóveda de cañón con nervios de hierro
  bx(K, g, 1.2, 1.0, 2.1, VC, 0, 0.1, 0, 0.003);
  const bov = memoGeo(K, 'esc-boveda', () => { const q = propia(new THREE.CylinderGeometry(0.6, 0.6, 2.1, 18, 1, false, PI / 2, PI)); q.rotateX(PI / 2); return q; });
  const bv = K.malla(bov, '#a3c2cf', O(0.003)); bv.position.set(0, 1.1, 0); g.add(bv);
  for (let i = 0; i < 8; i++) { const t = K.malla(K.toro(0.605, 0.018, PI, 0.6), HC, { sinTinta: true }); t.position.set(0, 1.1, -1.0 + i * 0.2857); g.add(t); }
  bx(K, g, 0.05, 0.04, 2.12, HCD, 0, 1.68, 0, 0.001);
  // las galerías bajas de los costados
  [-1, 1].forEach(s => { bx(K, g, 0.6, 0.62, 0.78, VC, s * 0.9, 0.1, 0, 0.002); bx(K, g, 0.64, 0.05, 0.82, HCD, s * 0.9, 0.72, 0, 0.0015); bx(K, g, 0.62, 0.06, 0.8, '#c4744b', s * 0.9, 0.1, 0, 0.001); for (let i = 0; i <= 4; i++) bx(K, g, 0.03, 0.62, 0.03, HC, s * 1.205, 0.1, -0.39 + i * 0.195, 0.001); });
  // los cuatro cuerpos de esquina, cada uno con su cupulín
  for (const [x, z] of [[-0.9, -0.74], [0.9, -0.74], [0.9, 0.74], [-0.9, 0.74]]) {
    bx(K, g, 0.6, 1.25, 0.66, CRC, x, 0.1, z, 0.003);
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1]]) bx(K, g, 0.05, 1.25, 0.05, HC, x + sx * 0.29, 0.1, z + sz * 0.32, 0.001);
    bx(K, g, 0.62, 0.06, 0.68, '#c4744b', x, 0.66, z, 0.001);
    bx(K, g, 0.66, 0.05, 0.72, HCD, x, 1.35, z, 0.0015); bx(K, g, 0.62, 0.06, 0.68, HC, x, 1.4, z, 0.0015);
    const v = ventanal(K, 0.16, 0.4, { arco: true, marco: HC, vid: '#7f9fb0', cruz: HCD }); v.position.set(x, 0.24, z + 0.33); g.add(v);
    const v2 = ventanal(K, 0.16, 0.22, { marco: HC, vid: '#7f9fb0', cruz: HCD }); v2.position.set(x, 0.86, z + 0.33); g.add(v2);
    if (x > 0) { const v3 = ventanal(K, 0.16, 0.4, { arco: true, marco: HC, vid: '#7f9fb0', cruz: HCD }); v3.position.set(x + 0.3, 0.24, z); v3.rotation.y = PI / 2; g.add(v3); }
    cupulin(K, g, 0.17, x, 1.46, z, '#7f9aa0', { tambor: HCD });
  }
  // el pórtico de toda la altura, con el arco, la estrella y el rótulo
  [-1, 1].forEach(s => { bx(K, g, 0.12, 1.75, 0.16, HC, s * 0.62, 0.1, 1.1, 0.002); bx(K, g, 0.16, 0.05, 0.2, HCD, s * 0.62, 1.85, 1.1, 0.001); });
  const ar = K.malla(K.toro(0.62, 0.04, PI, 0.6), HC, O(0.0015)); ar.position.set(0, 1.1, 1.12); g.add(ar);
  for (let i = 1; i < 6; i++) { const a = i / 6 * PI, q = bx(K, g, 0.014, 0.6, 0.012, HCD, 0, 0, 0, 0); q.position.set(Math.cos(a) * 0.3, 1.1 + Math.sin(a) * 0.3, 1.11); q.rotation.z = a - PI / 2; }
  bx(K, g, 1.2, 0.05, 0.05, HC, 0, 1.06, 1.1, 0.001);
  [-0.3, 0.3].forEach(x => bx(K, g, 0.02, 0.96, 0.012, HCD, x, 0.1, 1.06, 0));
  const pu = portal(K, 0.36, 0.42, { arco: false, marco: HC, hoja: HCD }); pu.position.set(0, 0.1, 1.06); g.add(pu);
  rot(K, g, 'CHILI', 0.42, 0.1, 0, 0.82, 1.075, { fondo: HCD, tinta: EX.oroL });
  const es = memoGeo(K, 'esc-estrella', () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? 0.045 : 0.11; if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r); else s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return propia(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false })); });
  const st = K.malla(es, '#f4f1e8', O(0.0015)); st.position.set(0, 1.82, 1.12); g.add(st);
  // el cupulín central en lo alto de la bóveda
  cil(K, g, 0.18, 0.2, 0.1, 12, HC, 0, 1.6, 0, 0.0015);
  cupulin(K, g, 0.2, 0, 1.7, 0, '#7f9aa0', { tambor: HCD, sy: 1.2 });
  const b = banderaPais(K, 'cl', { h: 0.5, ancho: 0.3, semilla: 4 }); b.position.set(0.62, 1.9, 1.1); g.add(b);
  g.userData.ficha = { titulo: 'El pabellón chileno', texto: 'Hierro y vidrio; hoy es el Museo Artequin, en Santiago.' };
  return g;
}
export function pabellonJapon(K) {
  const g = new THREE.Group(), MD = '#4a3428', MDL = '#6a4a36';
  bx(K, g, 2.0, 0.1, 1.7, '#a49d90', 0, 0, 0, 0.003);
  for (let i = 0; i < 9; i++) bx(K, g, 0.2, 0.1, 0.06, i % 2 ? '#8f887b' : '#b3ad9f', -0.8 + i * 0.2, 0, 0.84, 0.0008);
  bx(K, g, 1.84, 0.06, 1.54, MDL, 0, 0.1, 0, 0.002);
  [[0.5, 0.2, 0], [0.4, 0.12, 0.05]].forEach(([w, d, y]) => bx(K, g, w, 0.05, d, '#8f887b', 0, y, 0.85 + d / 2, 0.0015));
  // los muros de shoji entre los postes
  bx(K, g, 1.5, 0.54, 1.2, mShoji(K, 1.5, 0.54), 0, 0.16, -0.05, 0.002);
  for (let i = 0; i <= 5; i++) { bx(K, g, 0.05, 0.6, 0.05, MD, -0.88 + i * 0.352, 0.16, 0.74, 0.001); }
  for (let i = 0; i <= 3; i++) bx(K, g, 0.05, 0.6, 0.05, MD, 0.88, 0.16, -0.7 + i * 0.48, 0.001);
  for (let i = 0; i <= 4; i++) bx(K, g, 0.04, 0.54, 0.04, MD, -0.75 + i * 0.375, 0.16, 0.56, 0.001);
  bx(K, g, 1.84, 0.06, 0.06, MD, 0, 0.74, 0.74, 0.001); bx(K, g, 0.06, 0.06, 1.5, MD, 0.88, 0.74, 0, 0.001);
  bx(K, g, 1.5, 0.05, 0.05, MD, 0, 0.7, 0.56, 0.001);
  // la baranda de la galería, abierta en la entrada
  [[-0.58, 0.6], [0.58, 0.6]].forEach(([x, L]) => { bx(K, g, L, 0.02, 0.025, MD, x, 0.32, 0.74, 0.001); for (let i = 0; i < 5; i++) bx(K, g, 0.018, 0.16, 0.018, MD, x - L / 2 + 0.06 + i * (L - 0.12) / 4, 0.16, 0.74, 0); });
  // la cortina noren de la puerta
  bx(K, g, 0.4, 0.15, 0.01, '#2c3e66', 0, 0.55, 0.59, 0.001);
  disco(K, g, 0.035, 0.004, 12, '#f4efe2', 0, 0.62, 0.597, 0);
  // el techo irimoya: el alero que se levanta, la cadera de teja gris, el hastial de arriba y la cumbrera
  pon(g, tejado(K, 2.3, 2.0, 0.07, { top: 0.88, mat: '#6f7884' }), 0, 0.77, 0);
  pon(g, tejado(K, 2.02, 1.76, 0.32, { top: 0.44, mat: mTejJp(K, 2.0, 0.6) }), 0, 0.84, 0);
  pon(g, prisma(K, 0.8, 0.3, 0.98, mTejJp(K, 1.0, 0.4)), 0, 1.16, 0);
  [-1, 1].forEach(s => { const p = prisma(K, 0.68, 0.25, 0.02, '#f2ead8', 0.0015); p.position.set(s * 0.47, 1.17, 0); g.add(p); });
  bx(K, g, 1.06, 0.06, 0.08, '#474e58', 0, 1.44, 0, 0.0015);
  [-1, 1].forEach(s => bx(K, g, 0.07, 0.12, 0.1, '#474e58', s * 0.53, 1.42, 0, 0.0015));
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const pu = K.malla(K.cono(0.045, 0.2, 6), '#474e58', O(0.0012)); pu.position.set(sx * 1.13, 0.84, sz * 0.98);
    pu.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(sx, 0.9, sz).normalize()); g.add(pu);
  }
  // el farol de piedra, el pino y el letrero
  const lx = 0.75, lz = 1.3, PG = '#a39d92';
  cil(K, g, 0.07, 0.09, 0.06, 6, PG, lx, 0, lz); cil(K, g, 0.03, 0.035, 0.22, 6, PG, lx, 0.06, lz); bx(K, g, 0.14, 0.04, 0.14, PG, lx, 0.28, lz, 0.001);
  bx(K, g, 0.11, 0.1, 0.11, '#b9b3a6', lx, 0.32, lz, 0.001); bx(K, g, 0.06, 0.05, 0.115, '#ffe3a0', lx, 0.345, lz, 0);
  pon(g, tejado(K, 0.22, 0.22, 0.07, { top: 0, mat: '#8a857c', gr: 0.001 }), lx, 0.42, lz); pon(g, K.malla(K.esfera(0.025, 0.4), PG, { sinTinta: true }), lx, 0.5, lz);
  const px = -0.78, pz = 1.22;
  const tr = K.malla(K.cilindro(0.03, 0.045, 0.6, 6), '#5a4436', O(0.0015)); tr.position.set(px, 0.3, pz); tr.rotation.z = 0.25; g.add(tr);
  [[0.0, 0.62, 0.0, 0.2], [-0.16, 0.5, 0.06, 0.15], [0.14, 0.44, -0.04, 0.14], [-0.05, 0.76, 0.02, 0.13]].forEach(([x, y, z, r], i) => { const c = K.malla(K.esfera(1, 0.5), i % 2 ? '#3f5f3a' : '#4e7046', O(0.002)); c.scale.set(r * 1.4, r * 0.55, r * 1.2); c.position.set(px + x - 0.05, y, pz + z); g.add(c); });
  bx(K, g, 0.03, 0.62, 0.03, MD, 0.42, 0.1, 1.0, 0.001);
  rot(K, g, ['J', 'A', 'P', 'O', 'N'], 0.1, 0.4, 0.42, 0.5, 1.017, { fondo: '#efe3c8', tinta: '#2b2829' });
  const b = banderaPais(K, 'jp', { h: 1.2, ancho: 0.34, semilla: 6 }); b.position.set(0.95, 0, 1.0); g.add(b);
  g.userData.ficha = { titulo: 'El pabellón del Japón', texto: 'Madera, papel y el tejado curvo.' };
  return g;
}

/* ---------- la silueta (para medir cuánto cambia cada etapa, como el diff de píxeles de qa.html) ---------- */
const DIRV = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2).normalize();
const RX = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), DIRV).normalize(), RY = new THREE.Vector3().crossVectors(DIRV, RX).normalize();
function triangulos2D(obj) {
  obj.updateMatrixWorld(true); const T = [], v = new THREE.Vector3(), m = new THREE.Matrix4(), mi = new THREE.Matrix4();
  obj.traverseVisible(o => {
    if (!o.isMesh || !o.geometry || o.userData.tinta) return;
    const pos = o.geometry.getAttribute('position'), idx = o.geometry.index, n = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < n; k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, mi); m.multiplyMatrices(o.matrixWorld, mi); } else m.copy(o.matrixWorld);
      const P = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); P[i * 2] = v.dot(RX); P[i * 2 + 1] = v.dot(RY); }
      const c = idx ? idx.count : pos.count;
      for (let i = 0; i < c; i += 3) { const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, d = idx ? idx.getX(i + 2) : i + 2; T.push(P[a * 2], P[a * 2 + 1], P[b * 2], P[b * 2 + 1], P[d * 2], P[d * 2 + 1]); }
    }
  });
  return T;
}
function siluetas(objs, N = 260) {
  const Ts = objs.map(triangulos2D); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const T of Ts) for (let i = 0; i < T.length; i += 2) { x0 = Math.min(x0, T[i]); x1 = Math.max(x1, T[i]); y0 = Math.min(y0, T[i + 1]); y1 = Math.max(y1, T[i + 1]); }
  const s = Math.max(x1 - x0, y1 - y0) / N, W = Math.ceil((x1 - x0) / s) + 1, H = Math.ceil((y1 - y0) / s) + 1;
  return Ts.map(T => {
    const M = new Uint8Array(W * H);
    for (let i = 0; i < T.length; i += 6) {
      const ax = (T[i] - x0) / s, ay = (T[i + 1] - y0) / s, bx_ = (T[i + 2] - x0) / s, by = (T[i + 3] - y0) / s, cx = (T[i + 4] - x0) / s, cy = (T[i + 5] - y0) / s;
      const den = (by - cy) * (ax - cx) + (cx - bx_) * (ay - cy); if (Math.abs(den) < 1e-9) continue;
      const mx0 = Math.max(0, Math.floor(Math.min(ax, bx_, cx))), mx1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx_, cx))), my0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), my1 = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      for (let y = my0; y <= my1; y++) for (let x = mx0; x <= mx1; x++) {
        const px = x + 0.5, py = y + 0.5, l1 = ((by - cy) * (px - cx) + (cx - bx_) * (py - cy)) / den, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
        if (l1 >= 0 && l2 >= 0 && l1 + l2 <= 1) M[y * W + x] = 1;
      }
    }
    return M;
  });
}
function cambioEtapas(f) {
  const M = siluetas([1, 2, 3].map(e => f(e)));
  return [1, 2].map(i => { let dif = 0, n = 0; for (let k = 0; k < M[i].length; k++) { if (M[i][k]) n++; if (M[i][k] !== M[i - 1][k]) dif++; } return Math.round(dif / Math.max(1, n) * 100); });
}

/* ---------- las tres opciones (y, con ?etapas, las cinco piezas por etapas) ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const k = n => Math.round(n / 1000) + ' k';
  const Q = new URLSearchParams(location.search);
  window.__expo = window.__expo || {};

  if (Q.has('etapas')) {
    const piezas = [['La Escuela Normal (saber 2)', escuelaNormal, 7.2], ['La escuela de Prusia (saber 1)', escuelaPrusia, 3.0], ['El kindergarten (saber 3)', kindergarten, 4.4], ['La ley (saber 4)', laLey, 5.0], ['El libro de lectura (saber 5)', libroLectura, 3.4]];
    const sil = {};
    const items = piezas.map(([nombre, f, dx], i) => {
      const cam = cambioEtapas(e => f(K, { etapa: e })); sil[f.name] = cam;
      const gg = new THREE.Group(), ps = [1, 2, 3].map(e => f(K, { etapa: e }));
      ps.forEach((p, j) => { p.position.x = (j - 1) * dx; fundir(K, p, 0.006); gg.add(p); });
      gg.add(suelo(K, dx * 3 + 1, dx * 0.9 + 1, 0, 0.3, { tipo: 'grava', semilla: 3 + i }));
      return { g: gg, pieza: ps[2], anim: vivo(gg), etq: 'Etapas ' + (i + 1), nombre, texto: 'Las etapas 1, 2 y 3, de izquierda a derecha.', nota: `Cambio de silueta: ${cam[0]} % (1 a 2) y ${cam[1]} % (2 a 3). Triángulos: ${ps.map(p => k(tri(p))).join(', ')}.` };
    });
    window.__expo.escuela = Object.assign(window.__expo.escuela || {}, { sil });
    return items;
  }

  // A: la Escuela Normal entera (etapa 3) y, al lado, la escuela de Prusia (etapa 3)
  const nA = escuelaNormal(K, { etapa: 3 }), prA = escuelaPrusia(K, { etapa: 3 });
  prA.position.set(3.5, 0, 0.5);
  const pA = new THREE.Group(); pA.add(nA, prA);
  const gA = conSuelo(K, pA, [suelo(K, 9.2, 6.6, 0.6, 1.0, { tipo: 'grava', semilla: 41 })], { grosor: 0.006 }).g;
  const fA = new THREE.Group();
  for (const [x, z] of [[-3.5, 2.4], [2.4, 2.45], [4.7, 2.3]]) pon(fA, farola(K), x, 0, z);
  arbol(K, fA, 4.7, -1.8, 0.95, 5); arbol(K, fA, 2.4, -1.6, 0.85, 6); arbol(K, fA, -3.6, -1.2, 0.9, 7);
  pon(fA, parterre(K, 1.6, 0.7, 3.6, 3.6, { semilla: 6 }), 0, 0, 0);
  fundir(K, fA, 0.005); gA.add(fA);
  [['caballero', 3.0, 2.6, 2.6]].forEach(([t, x, z, r], i) => gA.add(gente(K, x, z, r, { tipo: t, semilla: 201 + i, pose: 'andar' })));

  // B: la calle de los pabellones, con el quiosco del libro de lectura al final
  const pB = new THREE.Group(), ar = pabellonArgentina(K), cl = pabellonChile(K), jp = pabellonJapon(K), li = libroLectura(K, { etapa: 3 });
  ar.position.set(-3.3, 0, -0.8); cl.position.set(0, 0, -0.85); jp.position.set(3.05, 0, -0.75); li.position.set(5.6, 0, -0.35);
  pB.add(ar, cl, jp, li);
  for (const [x, t, s] of [[-4.75, 'fr', 1], [-1.65, 'ar', 2], [1.5, 'cl', 3], [4.0, 'jp', 4], [6.6, 'fr', 5]]) { const b = banderaPais(K, t, { h: 1.55, ancho: 0.44, semilla: s }); b.position.set(x, 0, 2.3); pB.add(b); }
  const gB = conSuelo(K, pB, [suelo(K, 13.0, 4.9, 1.0, 0.3, { tipo: 'grava', semilla: 43 })], { grosor: 0.006 }).g;
  const fB = new THREE.Group();
  for (const x of [-3.3, 0, 3.05]) pon(fB, parterre(K, 1.5, 0.45, x, 1.05, { semilla: 7 + x, macizo: false }), 0, 0, 0);
  for (const x of [-4.8, -1.6, 1.45, 4.05, 6.65]) pon(fB, farola(K), x + 0.35, 0, 2.3);
  arbol(K, fB, -5.0, -1.6, 1.0, 9); arbol(K, fB, 4.2, -2.0, 0.9, 10);
  fundir(K, fB, 0.005); gB.add(fB);
  [['caballero', -3.9, 1.7, 2.8], ['dama', -3.6, 1.85, 3.1], ['visitante', -0.6, 1.8, 0.3], ['nina', -0.35, 1.95, 0.2],
   ['soldado', 1.0, 1.65, 2.6], ['institutriz', 2.25, 1.7, 1.6], ['nino', 2.5, 1.85, 1.5], ['dama', 4.6, 2.4, -0.4], ['obrero', 6.3, 1.0, -1.5]]
    .forEach(([t, x, z, r], i) => gB.add(gente(K, x, z, r, { tipo: t, semilla: 221 + i, pose: i % 4 === 3 ? 'quieto' : 'andar' })));

  // C: el kindergarten entero (etapa 3) y, detrás a la derecha, la ley (la mairie-école laica, etapa 3)
  const kC = kindergarten(K, { etapa: 3 }), lC = laLey(K, { etapa: 3 });
  lC.position.set(4.3, 0, -1.2);
  const pC = new THREE.Group(); pC.add(kC, lC);
  const gC = conSuelo(K, pC, [suelo(K, 10.0, 5.0, 1.4, -0.15, { tipo: 'cesped', semilla: 45 })], { grosor: 0.006 }).g;
  const fC = new THREE.Group(); arbol(K, fC, 6.0, 0.8, 0.9, 11); arbol(K, fC, -3.0, -1.9, 0.85, 12); pon(fC, farola(K), 2.4, 0, 1.4); fundir(K, fC, 0.005); gC.add(fC);

  const tA = tri(gA), tB = tri(gB), tC = tri(gC);
  window.__expo.escuela = Object.assign(window.__expo.escuela || {}, { tri: { A: tA, B: tB, C: tC } });
  return [
    { g: gA, pieza: pA, anim: vivo(gA), reco: true,
      nombre: 'La Escuela Normal, con su estación (y la escuela de Prusia)',
      texto: 'Una normal departamental de la Tercera República: dos pisos de ladrillo con la piedra caliza en los sillares de las esquinas, las fajas y los marcos; la mansarda de zinc con sus lucarnas; ventanales altos, de medio punto abajo. Al centro, el pabellón de piedra con la escalinata, el balcón, el rótulo ÉCOLE NORMALE, el reloj en su lucarna, el campanario de hierro con la campana y la bandera. Delante, el patio de grava con castaños, bancos y el pórtico de gimnasia, cerrado por la reja con su portón. A la izquierda, el ala de las maestras; al frente, la estación: el andén con la marquesina, el cartel de las salidas, el baúl, la pareja de normalistas con sus maletas y el vapor que llega echando humo. Atrás a la derecha, la escuela de Prusia: el aula de entramado abierta como maqueta, con los pupitres en fila y el pizarrón, y el seminario de maestros detrás.',
      nota: `Recomiendo esta: la Escuela Normal es el gesto de la época (el mapa de los normalistas) y la tarjeta cuenta la historia entera, del patio al tren. Es el saber 2 por etapas: 1 la casa con su patio, 2 el ala de las maestras (ley Paul Bert de 1879), 3 la estación. La escuela de Prusia es el saber 1: 1 el aula, 2 el aula crece con la campana y el mapa, 3 el seminario. Licencias: la estación pegada a la escuela (en la realidad, a unas calles) y el cartel de salidas con pueblos de ejemplo. La tarjeta: ${k(tA)} triángulos.`,
      motor: 'En el juego: el gesto. Cada normalista que egresa sale por el portón al andén con su maleta y sube al tren que lo lleva a su pueblo del mapa.' },
    { g: gB, pieza: pB, anim: vivo(gB),
      nombre: 'La calle de los pabellones (y el libro de lectura)',
      texto: 'Tres pabellones de los países, con su gente y sus banderas. El de Argentina, de Albert Ballu: hierro pintado y vidrio, fajas de mayólicas de colores, las cuatro torres con sus cupulines de cobre, la gran cúpula de vidrio con su linterna dorada y las cuatro figuras aladas, el ventanal de medio punto con el sol de mayo y la fila de luces eléctricas de la cornisa. El de Chile, de Henri Picq: más sobrio, la nave de vidrio con su bóveda de cañón entre cuatro cuerpos de esquina con cupulines, el pórtico de toda la altura con la estrella y un cupulín en lo alto. El de Japón: madera oscura, muros de shoji, el techo curvo de teja gris con sus puntas levantadas, el farol de piedra y el pino. Al final de la calle, el quiosco del libro de lectura: el atril, la librería con las pilas del Tour de la France por dos niños y los niños que lo leen en los bancos.',
      nota: `Firme: el argentino de hierro y vidrio con cinco cúpulas, mayólicas y cuatro figuras aladas (Ballu; se inauguró el 25 de mayo de 1889 y después se rearmó en Buenos Aires) y el chileno de Picq con su bóveda entre cuatro cuerpos (hoy el Museo Artequin). Estimado: los colores del hierro y la forma del pabellón japonés. El libro de lectura es el saber 5: 1 el atril, 2 la librería, 3 los lectores. La tarjeta: ${k(tB)} triángulos.`,
      motor: 'En el juego: cada pabellón se toca y cuenta cómo hizo su escuela ese país (la ley 1420 en Argentina, las normales de Sarmiento en Chile). Los tres se exportan por separado: pabellonArgentina, pabellonChile, pabellonJapon.' },
    { g: gC, pieza: pC, anim: vivo(gC),
      nombre: 'El kindergarten, con su ronda (y la ley)',
      texto: 'El jardín de los niños de Fröbel y la escuela maternal de Pauline Kergomard. Un cantero para cada niño con su estaca y su nombre, dentro de la cerca de estacas blancas; el cantero grande donde la maestra enseña a regar; la mesa cuadriculada con los dones bien a la vista (los seis ovillos de colores, la esfera roja, el cubo azul, el cilindro amarillo y el cubo de ocho cubitos) y los niños en sus sillitas. Atrás, el pabellón bajo de ladrillo con su campanita, el alero y el rótulo ÉCOLE MATERNELLE; al frente, la ronda de seis niños de la mano que gira, y el árbol con su banco. Atrás a la derecha, la ley: la mairie-école con la alcaldía, su reloj, su campana y la bandera, la escuela de niños y la de niñas, la lista de asistencia a la puerta, el cartel de la gratuita en el muro, la reja con el rótulo ÉCOLE LAÏQUE, el maestro en la puerta, el busto de Marianne y el préau.',
      nota: `La más viva y de colores (los dones y la ronda que gira). El kindergarten es el saber 3: 1 el cantero, 2 el jardín y la mesa de los dones, 3 el patio con el pabellón y la ronda. La ley es el saber 4: 1 el cartel, 2 la mairie-école, 3 la escuela laica. Licencia: los dones agrandados para que se vean. La tarjeta: ${k(tC)} triángulos.`,
      motor: 'En el juego: con el kindergarten los menores dejan de esperar en la calle; la ronda gira cuando el saber está aprendido, y el busto y el rótulo llegan con la ley laica.' },
  ];
}
