/* ============================================================
   florencia/piezas
   Los seis saberes de Florencia hacia 1470 en 3D (Época 16, docs/era16-plan.md), cada uno con sus etapas (la máxima del
   proyecto: subir de nivel se VE, con piezas nuevas y no con brillos; cada etapa cambia al menos el 8 % de la silueta, lo
   mide la hoja juego3d/bocetos/florencia-etapas.html y el QA de juego3d/qa.html): el libro del arte de Cennini (93), la
   bottega con el retablo (94, el gesto), la escuela de ábaco (95), la perspectiva frente al Baptisterio (96), los studia
   humanitatis (97) y la Academia del Dibujo (98).
   Se arman a la escala del juego (una persona mide 0,9): los edificios, a la de las casas del tablero (con el techo,
   1,0-1,3; la bottega, la más grande, con sus dos pisos); lo de adentro, a la medida de su gente (una mesa 0,4, un
   caballete 1,0). Los ladrillos son los de comun.js (el techo de alero ancho, la pietra serena, el revoque) y los de la
   hoja de bocetos (bottega.js: la loggia de Brunelleschi, la macina, las tablas, el políptico; a 5 m por baldosa, aquí
   achicados los edificios ×0,8 y agrandadas las cosas ×2,6, porque la gente del juego es más grande que la de la hoja).
   EL ACUERDO CON LA ÉPOCA (epoca16.js): cada pieza va DETRÁS de su gente y le deja libre el arco de adelante (+x +z); lo
   de cada pieza se reparte a lo largo de la diagonal de la pantalla (x − z) para no tapar a nadie. SITIOS dice dónde se
   para cada maestro. La bottega trae además P.puestos (dónde se para quien pinta cada parte del retablo, en el mundo),
   P.paneles (cada parte con su pintar(k), de 0, el yeso liso, a 1, terminada) y P.encargo(partes) (las partes que lleva
   el encargo: las que no lleva, las pinta otra; sin oro, el fondo es un paisaje).
   Más la gente de la época: los maestros, los aprendices, los vecinos, Vittorino, Plautilla, Ficino, Cosimo y el speziale.
   ============================================================ */
import * as THREE from 'three';
import { pieza } from '../piezas.js';
import * as L from './lugares.js';
import { FL, pon, caja as cajaC, propia, textura, cipres, h3, r2, O, matIntonaco, matSerena, matLastrico, matForte, techo, arco, placaArco, formaArco } from './comun.js';
import * as BG from './bottega.js';
import { matTex, lamina } from '../agora/monumentos.js';

const { BT } = BG;
const ST = { sinTinta: true };
const ubic = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx, ry, rz); return m; };
const caja = (K, w, h, d, color, o = O(0.002)) => K.malla(K.caja(r2(w), r2(h), r2(d)), color, o);
const cil = (K, r1, rb, h, n, color, o = O(0.002)) => K.malla(K.cilindro(r2(r1), r2(rb), r2(h), n), color, o);
const esf = (K, r, color, o = O(0.002), q = 0.5) => K.malla(K.esfera(r2(r), q), color, o);
const en = (P, obj, x, y, h = 0, ry = 0) => { obj.position.copy(P.en(x, y)); obj.position.y += h; obj.rotation.y = ry; P.obj.add(obj); return obj; };
const poner = (P, B, obj, dx, dz, ry = 0, h = 0) => en(P, obj, B.x + dx, B.y + dz, h, ry);
const grupo = (padre, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; padre.add(g); return g; };
/* lo de la hoja de bocetos (a 5 m por baldosa) a otra escala */
const esc = (obj, s) => { const g = new THREE.Group(); g.add(obj); g.scale.setScalar(s); return g; };
const HUM = 2.6, ARQ = 0.8;   // de la hoja al juego: las cosas, a la medida de la gente; los edificios, a la de las casas
const cartel = (K, clave, w, h, pinta, ancho, alto) => lamina(K, matTex(K, clave, textura(clave, w, h, pinta)), ancho, alto);
const SERIF = '"Iowan Old Style", "Palatino", "Georgia", serif';
const TINTA = '#3a2a20', PAPEL = '#efe4c8', CUERO = '#7a4a2e', CUEROD = '#5a3420', ROJO = '#a8382a';
const sm = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
const poli = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };

export const ANCLAS = {
  libro: { x: L.LIBRO.x, y: L.LIBRO.y }, bottega: { x: L.ANCLA_BOTTEGA.x, y: L.ANCLA_BOTTEGA.y }, abaco: { x: L.ABACO.x, y: L.ABACO.y },
  perspectiva: { x: L.PERSPECTIVA.x, y: L.PERSPECTIVA.y }, studia: { x: L.STUDIA.x, y: L.STUDIA.y }, academia: { x: L.ACADEMIA.x, y: L.ACADEMIA.y },
};
const A = ANCLAS;

/* ---------- los muebles y las cosas, a la medida de la gente ---------- */
function mesa(K, W, D, alto = 0.4, { tapa = FL.maderaL, pata = FL.madera, mantel = null } = {}) {
  const g = new THREE.Group();
  pon(g, caja(K, W, 0.03, D, tapa), 0, alto - 0.015, 0);
  if (mantel) { pon(g, caja(K, W + 0.03, 0.012, D + 0.03, mantel, O(0.0015)), 0, alto + 0.005, 0); pon(g, caja(K, W + 0.035, 0.1, 0.01, mantel, O(0.0015)), 0, alto - 0.045, D / 2 + 0.018); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, caja(K, 0.032, alto - 0.03, 0.032, pata, O(0.0015)), a * (W / 2 - 0.04), (alto - 0.03) / 2, b * (D / 2 - 0.04)));
  return g;
}
function banco(K, Lb = 0.6, alto = 0.2, D = 0.13) {
  const g = new THREE.Group();
  pon(g, caja(K, Lb, 0.03, D, FL.maderaL), 0, alto - 0.015, 0);
  [-1, 1].forEach(l => pon(g, caja(K, 0.03, alto - 0.03, D - 0.02, FL.madera, O(0.0015)), l * (Lb / 2 - 0.06), (alto - 0.03) / 2, 0));
  return g;
}
function taburete(K, alto = 0.22) {
  const g = new THREE.Group();
  pon(g, cil(K, 0.075, 0.075, 0.025, 10, FL.maderaL), 0, alto - 0.012, 0);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, p = caja(K, 0.022, alto, 0.022, FL.madera, O(0.0015)); p.position.set(Math.sin(a) * 0.05, alto / 2 - 0.01, Math.cos(a) * 0.05); p.rotation.set(Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15); g.add(p); }
  return g;
}
/* el códice: tapas de cuero con sus broches, el canto de las hojas */
function codice(K, w = 0.11, d = 0.14, e = 0.035, tapa = CUERO) {
  const g = new THREE.Group();
  pon(g, caja(K, w, e, d, PAPEL, O(0.0012)), 0, e / 2, 0);
  pon(g, caja(K, w + 0.008, 0.007, d + 0.008, tapa, O(0.0012)), 0, 0.0035, 0); pon(g, caja(K, w + 0.008, 0.007, d + 0.008, tapa, O(0.0012)), 0, e - 0.0035, 0);
  pon(g, caja(K, 0.008, e, d + 0.008, tapa, O(0.0012)), -w / 2, e / 2, 0);
  [-1, 1].forEach(l => pon(g, caja(K, 0.016, e * 0.6, 0.012, FL.oroD, ST), w / 2 + 0.004, e / 2, l * d * 0.25));
  return g;
}
function pila(K, n, semilla = 1, w = 0.11, d = 0.14) {
  const g = new THREE.Group(); let y = 0;
  for (let i = 0; i < n; i++) { const e = 0.028 + h3(semilla, i) * 0.02, c = codice(K, w * (0.9 + h3(i, semilla) * 0.2), d * (0.9 + h3(i, 2) * 0.15), e, [CUERO, '#8a3a2e', '#5a4a3a', CUEROD][(i + semilla) % 4]); c.position.y = y; c.rotation.y = (h3(i, semilla, 3) - 0.5) * 0.4; g.add(c); y += e + 0.008; }
  return g;
}
/* el atril de pie con un libro abierto (la lámina de sus dos páginas) */
function atril(K, mat, alto = 0.46, ancho = 0.26) {
  const g = new THREE.Group();
  pon(g, caja(K, 0.18, 0.03, 0.16, FL.maderaD), 0, 0.015, 0);
  pon(g, cil(K, 0.022, 0.026, alto, 7, FL.madera), 0, alto / 2, 0);
  const t = new THREE.Group(); t.position.set(0, alto, 0); t.rotation.x = -0.55; g.add(t);
  pon(t, caja(K, ancho, 0.02, ancho * 0.7, FL.maderaL), 0, 0, 0);
  pon(t, caja(K, ancho, 0.02, 0.02, FL.maderaD, O(0.0015)), 0, 0.02, ancho * 0.35);
  const l = lamina(K, mat, ancho * 0.92, ancho * 0.62); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.018, -0.005); t.add(l);
  pon(t, caja(K, ancho * 0.94, 0.012, ancho * 0.64, PAPEL, O(0.0012)), 0, 0.011, -0.005);
  return g;
}
/* el caballete de pie (las patas abiertas, la tercera atrás) con su cara: un material o un lienzo */
function caballete(K, mat, w, h, y0 = 0.3, { e = 0.022 } = {}) {
  const g = new THREE.Group(), H = y0 + h + 0.08;
  [-1, 1].forEach(l => { const p = caja(K, 0.028, H, 0.028, FL.madera, O(0.0015)); p.position.set(l * w * 0.4, H / 2, 0.02); p.rotation.z = -l * 0.06; g.add(p); });
  const p3 = caja(K, 0.026, H * 0.95, 0.026, FL.maderaD, O(0.0015)); p3.position.set(0, H * 0.46, -0.16); p3.rotation.x = -0.34; g.add(p3);
  pon(g, caja(K, w * 1.06, 0.03, 0.06, FL.maderaL, O(0.0015)), 0, y0 - 0.015, 0.04);
  const t = new THREE.Group(); t.position.set(0, y0, 0.03); t.rotation.x = -0.08; g.add(t);
  pon(t, caja(K, w, h, e, BT.pioppo, O(0.0015)), 0, h / 2, 0);
  const cara = lamina(K, mat, w - 0.012, h - 0.012); cara.position.set(0, h / 2, e / 2 + 0.002); t.add(cara);
  pon(t, caja(K, 0.03, 0.03, 0.05, FL.maderaD, O(0.001)), 0, h + 0.015, 0.01);
  g.userData.cara = cara;
  return g;
}
/* el pórtico: una loggia de pietra serena de n tramos (la de bottega.js), con sus muros de los costados y su techo de alero
   ancho; se arma a la escala de la hoja y se achica con f */
function portico(K, n, f, { p = 0.7, hc = 0.72, hT = 1.2, fondo = 0.72, color = 'blanco', muro = 'crema', vuelo = 0.22, tondos = true } = {}) {
  const g = new THREE.Group(), s = new THREE.Group(); s.scale.setScalar(f); g.add(s);
  s.add(BG.loggia(K, n, p, hc, hT, fondo, { color, tondos }));
  const Lp = n * p;
  [-1, 1].forEach(l => pon(s, K.malla(K.caja(0.08, hT, r2(fondo)), matIntonaco(K, muro, fondo, hT), O(0.0025)), l * (Lp / 2 + 0.02), hT / 2, -fondo / 2));
  const t = techo(K, r2(Lp + 0.2), r2(fondo + 0.1), null, { vuelo }); t.position.set(0, hT + 0.04, -fondo / 2 + 0.02); s.add(t);
  g.userData.ancho = (Lp + 0.2) * f; g.userData.fondo = fondo * f; g.userData.alto = (hT + 0.04 + t.userData.alto) * f;
  return g;
}
/* la herma: el pilar de pietra serena con el busto de mármol de un antiguo */
function herma(K, alto = 0.5, color = FL.marmol) {
  const g = new THREE.Group();
  pon(g, caja(K, 0.16, 0.04, 0.16, FL.serena), 0, 0.02, 0);
  pon(g, K.malla(K.caja(0.12, r2(alto - 0.08), 0.12), matSerena(K, 0.12, alto), O(0.002)), 0, alto / 2, 0);
  pon(g, caja(K, 0.15, 0.035, 0.15, FL.serenaL), 0, alto - 0.02, 0);
  const b = esc(BG.busto(K, color, FL.marmolD), 2.3); b.position.y = alto - 0.07; g.add(b);
  return g;
}
/* el laurel: un árbol bajo y apretado, de hojas oscuras */
function laurel(K, s = 1) {
  const g = new THREE.Group();
  pon(g, cil(K, 0.035 * s, 0.05 * s, 0.32 * s, 7, '#6a5038'), 0, 0.16 * s, 0);
  [[0, 0.52, 0, 0.26, '#3f6a3e'], [0.15, 0.44, 0.06, 0.18, '#355e36'], [-0.14, 0.45, -0.05, 0.19, '#4a7646'], [0.03, 0.66, -0.03, 0.18, '#4a7646'], [-0.04, 0.4, 0.15, 0.15, '#355e36']].forEach(([x, y, z, r, c]) => pon(g, esf(K, r * s, c, O(0.004), 0.7), x * s, y * s, z * s));
  return g;
}
/* el limonero en su maceta de la Impruneta (la de la hoja, a la medida del patio) */
function limonero(K, s = 1, i = 0) {
  const g = new THREE.Group();
  pon(g, cil(K, 0.13 * s, 0.1 * s, 0.17 * s, 10, BT.terracota, O(0.002)), 0, 0.085 * s, 0);
  pon(g, cil(K, 0.14 * s, 0.14 * s, 0.025 * s, 10, BT.terracotaD, O(0.0015)), 0, 0.17 * s, 0);
  pon(g, cil(K, 0.018 * s, 0.022 * s, 0.24 * s, 6, FL.maderaD, O(0.0015)), 0, 0.29 * s, 0);
  pon(g, esf(K, 0.19 * s, i ? '#5f8a4e' : '#6b9455', O(0.003), 0.6), 0, 0.5 * s, 0).scale.set(1, 0.88, 1);
  for (let j = 0; j < 6; j++) pon(g, esf(K, 0.022 * s, '#f0cf4a', ST, 0.3), Math.cos(j * 1.3) * 0.16 * s, 0.44 * s + h3(j, i) * 0.13 * s, Math.sin(j * 1.3) * 0.16 * s);
  return g;
}
/* las gallinas del patio (el huevo de la temple): picotean */
function gallinas(K, P, B, lugares) {
  lugares.forEach(([dx, dz, ry, roja], i) => {
    const gl = BG.gallina(K, 2.4, roja ? BT.gallinaR : BT.gallina); gl.userData.vivo = true; poner(P, B, gl, dx, dz, ry);
    const f = i * 1.7; P.vivos.push(t => { const c = (t * 0.8 + f) % 3; gl.rotation.x = c < 0.5 ? 0.35 * Math.sin(c / 0.5 * Math.PI) : 0; });
  });
}

/* ---------- las pinturas (lienzos en caché: no se liberan con la pieza) ---------- */
/* el tul del velo: transparente, en caché por kit (no se funde ni se libera) */
const VELOS = new WeakMap();
const matVelo = K => { if (!VELOS.has(K)) VELOS.set(K, K.matMapa(textura('fl-velo', 64, 64, pVelo), { transparent: true, side: THREE.DoubleSide, depthWrite: false })); return VELOS.get(K); };
const lineas = (g, x, y, w, n, paso, color = TINTA, alto = 2, sem = 1) => { g.fillStyle = color; for (let i = 0; i < n; i++) g.fillRect(x, y + i * paso, w * (0.7 + h3(i, sem) * 0.3), alto); };
/* el libro del arte abierto: el título en rojo y el texto a la izquierda, a la derecha una cabeza dibujada */
const pLibro = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,50,.3)'; g.fillRect(w / 2 - 1, 0, 2, h);
  g.fillStyle = ROJO; g.font = `700 11px ${SERIF}`; g.textAlign = 'left'; g.fillText('Il libro', 8, 15); g.fillText("dell'arte", 8, 27);
  g.fillStyle = '#2f4f8f'; g.fillRect(8, 34, 10, 10); lineas(g, 21, 35, 36, 2, 5, TINTA, 2, 1); lineas(g, 8, 47, 50, 5, 5, TINTA, 2, 2);
  g.strokeStyle = '#6a6a72'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(w * 0.75, h * 0.4, 12, 15, 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(w * 0.75 - 8, h * 0.62); g.quadraticCurveTo(w * 0.75, h * 0.72, w * 0.75 + 12, h * 0.62); g.stroke();
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(w * 0.75 + 4 + i * 2, h * 0.32 + i * 3); g.lineTo(w * 0.75 + 10 + i * 2, h * 0.36 + i * 3); g.stroke(); }
  lineas(g, w / 2 + 8, h * 0.8, 48, 2, 5, TINTA, 2, 3);
};
/* la tablita de boj preparada con hueso molido y dibujada con punta de plata */
const pBoj = (g, w, h) => {
  g.fillStyle = '#ece6d4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8a47a'; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
  g.strokeStyle = '#7a7a84'; g.lineWidth = 1; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.2, h * 0.2, 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(w * 0.3, h * 0.85); g.quadraticCurveTo(w / 2, h * 0.62, w * 0.7, h * 0.85); g.stroke();
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w * 0.55 + i * 2, h * 0.3 + i * 3); g.lineTo(w * 0.65 + i * 2, h * 0.34 + i * 3); g.stroke(); }
};
/* la tabla de contar de la escuela de ábaco: las cifras de la India y una multiplicación «per gelosia» */
const pGelosia = (g, w, h) => {
  g.fillStyle = '#efe6cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a5a3a'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = TINTA; g.font = `700 15px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  '1234567890'.split('').forEach((c, i) => g.fillText(c, 14 + i * (w - 28) / 9, 17));
  const x0 = 18, y0 = 34, c = 22, a = [9, 3, 4], b = [3, 1, 4];
  g.strokeStyle = TINTA; g.lineWidth = 1.5;
  for (let i = 0; i <= 3; i++) { g.beginPath(); g.moveTo(x0 + i * c, y0); g.lineTo(x0 + i * c, y0 + 3 * c); g.stroke(); g.beginPath(); g.moveTo(x0, y0 + i * c); g.lineTo(x0 + 3 * c, y0 + i * c); g.stroke(); }
  g.strokeStyle = ROJO; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x0 + (i + 1) * c, y0 + j * c); g.lineTo(x0 + i * c, y0 + (j + 1) * c); g.stroke(); }
  g.font = `600 9px ${SERIF}`; g.fillStyle = TINTA;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = a[i] * b[j]; g.fillText(String(Math.floor(p / 10)), x0 + i * c + 6, y0 + j * c + 7); g.fillText(String(p % 10), x0 + i * c + 15, y0 + j * c + 15); }
  g.font = `700 12px ${SERIF}`; a.forEach((d, i) => g.fillText(String(d), x0 + i * c + c / 2, y0 - 7)); b.forEach((d, j) => g.fillText(String(d), x0 + 3 * c + 8, y0 + j * c + c / 2));
  g.fillStyle = ROJO; g.fillText('293276', x0 + 1.5 * c, y0 + 3 * c + 11);
  g.fillStyle = TINTA; g.font = `italic 600 10px ${SERIF}`; g.textAlign = 'left'; g.fillText('Regola del tre:', w * 0.6, 44); g.font = `600 10px ${SERIF}`; g.fillText('3 : 12 = 7 : 28', w * 0.6, 60);
  lineas(g, w * 0.6, 72, w * 0.32, 4, 7, '#5a4a3a', 2, 5);
};
/* el libro de cuentas del cambio */
const pCuentas = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,50,.3)'; g.fillRect(w / 2 - 1, 0, 2, h);
  g.fillStyle = TINTA; g.font = `600 8px ${SERIF}`; g.textAlign = 'right';
  for (let i = 0; i < 6; i++) { g.fillRect(6, 8 + i * 9, 22, 1.5); g.fillText(['f 12', 'f 7', 'f 31', 'f 4', 'f 18', 'f 72'][i], w / 2 - 4, 11 + i * 9); g.fillRect(w / 2 + 5, 8 + i * 9, 22, 1.5); g.fillText(String(140 + i * 37), w - 5, 11 + i * 9); }
};
/* el Baptisterio pintado (la tablita de Brunelleschi y su reflejo en el espejo): el octógono de mármol blanco y verde */
const pBaptisterio = (g, w, h) => {
  const cielo = g.createLinearGradient(0, 0, 0, h * 0.6); cielo.addColorStop(0, '#8fb2d0'); cielo.addColorStop(1, '#dfe8e4'); g.fillStyle = cielo; g.fillRect(0, 0, w, h);
  g.fillStyle = '#cfc4a8'; g.fillRect(0, h * 0.78, w, h * 0.22);
  g.fillStyle = FL.marmol; g.fillRect(w * 0.2, h * 0.38, w * 0.6, h * 0.42);
  g.fillStyle = FL.verde; [0.2, 0.4, 0.6, 0.8].forEach(x => g.fillRect(w * x - 1.5, h * 0.38, 3, h * 0.42)); g.fillRect(w * 0.2, h * 0.52, w * 0.6, 2.5); g.fillRect(w * 0.2, h * 0.66, w * 0.6, 2.5);
  g.fillStyle = '#e8e2d2'; g.beginPath(); g.moveTo(w * 0.17, h * 0.38); g.lineTo(w * 0.5, h * 0.2); g.lineTo(w * 0.83, h * 0.38); g.fill();
  g.fillStyle = FL.marmol; g.fillRect(w * 0.45, h * 0.1, w * 0.1, h * 0.1); g.fillStyle = FL.verde; g.fillRect(w * 0.46, h * 0.06, w * 0.08, h * 0.04);
  g.fillStyle = FL.hueco; [0.3, 0.5, 0.7].forEach(x => g.fillRect(w * x - 3, h * 0.42, 6, 7)); g.fillRect(w * 0.45, h * 0.68, w * 0.1, h * 0.12);
};
const pEspejo = (g, w, h) => { pBaptisterio(g, w, h); g.fillStyle = 'rgba(230,240,245,.28)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.1, h * 0.35); g.lineTo(w * 0.35, h * 0.1); g.stroke(); };
/* el velo de Alberti: el tul claro, los hilos finos y los gruesos de la cuadrícula (con su transparencia) */
const pVelo = (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(240,234,218,.28)'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(70,56,44,.9)'; for (let i = 0; i <= 8; i++) { g.lineWidth = i % 4 ? 1 : 2; g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
};
/* la hoja cuadriculada donde se pasa lo que se ve por el velo */
const pCuadricula = (g, w, h) => {
  g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(122,90,58,.6)'; g.lineWidth = 1;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
  g.strokeStyle = TINTA; g.lineWidth = 1.5; g.beginPath(); g.ellipse(w * 0.5, h * 0.4, w * 0.16, h * 0.2, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.3, h * 0.9); g.quadraticCurveTo(w * 0.5, h * 0.6, w * 0.7, h * 0.9); g.stroke();
};
/* la construcción legítima de Alberti: el piso en damero que se aleja, las líneas que van al punto de fuga, la del horizonte */
function damero(g, x0, y0, w, h, vx, vy, n = 6, filas = 6) {
  const P = (u, v) => { const k = 1 / (1 + v * 1.6); return [vx + (x0 + u * w - vx) * k, vy + (y0 + h - vy) * k]; };
  for (let j = 0; j < filas; j++) for (let i = 0; i < n; i++) {
    const v0 = j / filas * 2.2, v1 = (j + 1) / filas * 2.2, a = P(i / n, v0), b = P((i + 1) / n, v0), c = P((i + 1) / n, v1), d = P(i / n, v1);
    g.fillStyle = (i + j) % 2 ? '#3a3430' : '#efe8d8'; poli(g, [a, b, c, d]); g.fill();
  }
}
const pDamero = (g, w, h) => {
  g.fillStyle = '#efe6d0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#7a5a3a'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  const vx = w * 0.5, vy = h * 0.36;
  damero(g, w * 0.08, h * 0.36, w * 0.84, h * 0.58, vx, vy);
  g.strokeStyle = ROJO; g.lineWidth = 1; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(w * 0.08 + i * w * 0.84 / 6, h * 0.94); g.lineTo(vx, vy); g.stroke(); }
  g.strokeStyle = '#2f4f8f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(8, vy); g.lineTo(w - 8, vy); g.stroke();
  g.fillStyle = ROJO; g.beginPath(); g.arc(vx, vy, 3, 0, 7); g.fill();
  g.fillStyle = '#5a4a3a'; g.fillRect(w * 0.3, h * 0.5, 4, 14); g.beginPath(); g.arc(w * 0.3 + 2, h * 0.5 - 2, 3, 0, 7); g.fill();
};
/* la ciudad ideal (como las tablas de Urbino y Baltimore): el templo redondo al centro, los palacios que se alejan, la plaza */
const pCiudad = (g, w, h) => {
  const cielo = g.createLinearGradient(0, 0, 0, h * 0.5); cielo.addColorStop(0, '#9fbcd8'); cielo.addColorStop(1, '#eef0e4'); g.fillStyle = cielo; g.fillRect(0, 0, w, h);
  const vx = w * 0.5, vy = h * 0.5;
  damero(g, -w * 0.1, vy, w * 1.2, h * 0.5, vx, vy, 10, 7);
  [[-1, '#e8d4b0', '#c9a46a'], [1, '#efe2c4', '#dcbd86']].forEach(([l, c1, c2]) => {
    for (let k = 0; k < 3; k++) {
      const xa = vx + l * w * (0.5 - k * 0.12), xb = vx + l * w * (0.38 - k * 0.12), ha = h * (0.42 - k * 0.09), hb = h * (0.34 - k * 0.07);
      g.fillStyle = k % 2 ? c2 : c1; poli(g, [[xa, vy + h * 0.06 * (3 - k) / 3], [xb, vy + h * 0.04 * (2 - k) / 2], [xb, vy - hb], [xa, vy - ha]]); g.fill();
      g.fillStyle = FL.hueco; for (let j = 0; j < 2; j++) g.fillRect((xa + xb) / 2 - 2, vy - ha * (0.4 + j * 0.3), 4, 5);
    }
  });
  g.fillStyle = FL.marmol; g.fillRect(vx - w * 0.1, vy - h * 0.28, w * 0.2, h * 0.3);
  g.fillStyle = '#cfc7b4'; for (let i = 0; i < 7; i++) g.fillRect(vx - w * 0.095 + i * w * 0.031, vy - h * 0.26, 2, h * 0.26);
  g.fillStyle = '#e8e2d2'; g.beginPath(); g.ellipse(vx, vy - h * 0.28, w * 0.1, h * 0.12, 0, Math.PI, 0); g.fill();
  g.fillStyle = FL.marmolD; g.fillRect(vx - 2, vy - h * 0.46, 4, h * 0.06);
};
/* la Institutio oratoria de Quintiliano, abierta: la rúbrica roja, la inicial azul y oro, las líneas negras */
const pQuintiliano = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,90,50,.3)'; g.fillRect(w / 2 - 1, 0, 2, h);
  g.fillStyle = ROJO; g.font = `700 7px ${SERIF}`; g.textAlign = 'left'; g.fillText('M·FABII QVINTILIANI', 6, 11); g.fillText('INSTITVTIONIS', 6, 20); g.fillText('ORATORIAE LIB. I', 6, 29);
  g.fillStyle = '#2f4f8f'; g.fillRect(6, 34, 13, 13); g.fillStyle = FL.oro; g.font = `700 11px ${SERIF}`; g.fillText('Q', 8, 45);
  lineas(g, 22, 36, 34, 2, 5, TINTA, 1.5, 4); lineas(g, 6, 50, 52, 5, 5, TINTA, 1.5, 5); lineas(g, w / 2 + 6, 8, 52, 12, 5.5, TINTA, 1.5, 6);
};
/* el blanco del tiro con arco: la paja con sus anillos pintados */
const pBlanco = (g, w, h) => { [['#e8d8a8', 0.5], ['#f4efe2', 0.42], ['#2e2826', 0.33], ['#c0392b', 0.24], ['#f4efe2', 0.15], ['#e2b84c', 0.07]].forEach(([c, r]) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2, h / 2, w * r, 0, 7); g.fill(); }); };
/* el cartón: un estudio de figura con su paño, a la sanguina, con los agujeritos del estarcido */
const pCarton = (g, w, h) => {
  g.fillStyle = '#e8d9b8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8503a'; g.lineWidth = 1.6;
  g.beginPath(); g.arc(w * 0.5, h * 0.18, h * 0.08, 0, 7); g.stroke();
  const c = [[w * 0.42, h * 0.27], [w * 0.36, h * 0.55], [w * 0.3, h * 0.92], [w * 0.7, h * 0.92], [w * 0.62, h * 0.5], [w * 0.58, h * 0.27]];
  g.beginPath(); g.moveTo(...c[0]); c.slice(1).forEach(p => g.lineTo(...p)); g.stroke();
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w * (0.38 + i * 0.05), h * 0.45); g.quadraticCurveTo(w * (0.36 + i * 0.05), h * 0.7, w * (0.34 + i * 0.065), h * 0.9); g.stroke(); }
  g.fillStyle = 'rgba(90,60,40,.55)'; for (let i = 0; i < 30; i++) { const p = c[i % c.length], q = c[(i + 1) % c.length], t = (i % 5) / 5; g.fillRect(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, 1, 1); }
};
/* el estandarte de la Academia: las tres coronas entrelazadas (la pintura, la escultura y la arquitectura) y su lema */
const pCoronas = (g, w, h) => {
  g.fillStyle = '#2f4f8f'; g.fillRect(0, 0, w, h); g.strokeStyle = FL.oro; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
  const r = w * 0.2, cs = [[w * 0.5, h * 0.3], [w * 0.36, h * 0.48], [w * 0.64, h * 0.48]];
  cs.forEach(([x, y], i) => { g.strokeStyle = ['#5f9a5a', '#4f8a4a', '#6aa864'][i]; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = '#2f5a2e'; g.lineWidth = 1.5; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); g.lineTo(x + Math.cos(a + 0.18) * (r + 3), y + Math.sin(a + 0.18) * (r + 3)); g.stroke(); } });
  g.fillStyle = '#efe6cc'; g.fillRect(w * 0.1, h * 0.76, w * 0.8, h * 0.11); g.fillStyle = TINTA; g.font = `700 7px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('LEVAN DI TERRA', w / 2, h * 0.795); g.fillText("AL CIEL NOSTR'INTELLETTO", w / 2, h * 0.845);
};

/* ================= 93 · EL LIBRO DEL ARTE: el atril, la losa de pórfido, las tablitas de boj, la mesa de dorar =================
   FUENTES: Cennino Cennini, Il libro dell'arte (hacia 1400; Broecke 2015, Thompson 1933): un año dibujando en la tablita
   de boj preparada con hueso molido, con la punta de plata (caps. V-VIII); seis moliendo los colores en la losa de pórfido
   (cap. XXXVI), enyesando y dorando (el bol, el pan de oro, el bruñidor de diente: caps. CXXXI-CXXXVIII); seis pintando.
   Etapas: 0 el pórtico con el atril y el libro abierto · 1 la losa de pórfido con la moleta y los colores molidos, el
   mortero y los frascos · 2 el escritorio con las tablitas de boj, el cuenco del hueso y la punta de plata · 3 la mesa
   de dorar (el cojín, el librito de los panes de oro, el cuenco del bol, el bruñidor) y el armario de los colores. */
export function libro(K, n) {
  const B = A.libro, P = pieza(B);
  poner(P, B, portico(K, 2, 0.7), -0.5, -0.55);
  poner(P, B, atril(K, matTex(K, 'fl-libroarte', textura('fl-libroarte', 128, 84, pLibro)), 0.48, 0.3), -0.32, 0.04, Math.PI / 4);
  poner(P, B, taburete(K, 0.22), -0.62, -0.12, 0.3);
  poner(P, B, pila(K, 3, 2), -0.72, -0.62, 0.4, 0.012);   // los cuadernos del aprendiz, en el piso de la loggia
  P.toc = [{ x: B.x - 0.32, y: B.y + 0.04, k: 'libroFl' }];
  if (n >= 1) {   // la losa de pórfido con la moleta y los colores molidos; el mortero de bronce en su tronco; los frascos
    poner(P, B, esc(BG.macina(K, [BT.ultramar, BT.bermellon, BT.verdeT, BT.ocre]), HUM), 0.3, -0.52, -0.35);
    const mo = new THREE.Group(); poner(P, B, mo, 0.72, -0.78);
    mo.add(ubic(cil(K, 0.11, 0.12, 0.2, 9, '#8a6a48'), 0, 0.1, 0)); mo.add(ubic(cil(K, 0.08, 0.06, 0.1, 10, BT.bronce), 0, 0.25, 0)); mo.add(ubic(cil(K, 0.014, 0.014, 0.2, 5, BT.bronceD), 0.03, 0.34, 0, 0, 0, 0.4));
    const fr = esc(BG.frascos(K, 5, 3, 1), 2.4); poner(P, B, fr, 0.62, -0.42, -0.6);
    poner(P, B, mesa(K, 0.32, 0.16, 0.16, { tapa: FL.madera }), 0.62, -0.42, -0.6);
    fr.position.y = 0.16;
  }
  if (n >= 2) {   // el año en la tablita: el escritorio con las tablitas de boj, el cuenco del hueso molido y la punta de plata
    const es = new THREE.Group(); poner(P, B, es, -0.98, -0.02, Math.PI / 2 - 0.25);
    es.add(mesa(K, 0.52, 0.28, 0.36));
    const tapa = new THREE.Group(); tapa.position.set(0, 0.37, 0); tapa.rotation.x = -0.32; es.add(tapa);
    pon(tapa, caja(K, 0.5, 0.025, 0.26, FL.maderaL), 0, 0.02, 0);
    [-0.15, 0.02, 0.17].forEach((x, i) => { const t = cartel(K, 'fl-boj', 48, 64, pBoj, 0.12, 0.16); t.rotation.x = -Math.PI / 2; t.rotation.z = (i - 1) * 0.12; t.position.set(x, 0.035, 0.0); tapa.add(t); pon(tapa, caja(K, 0.125, 0.012, 0.165, '#d9c08a', O(0.001)), x, 0.03, 0).rotation.y = -(i - 1) * 0.12; });
    es.add(ubic(cil(K, 0.045, 0.035, 0.04, 9, '#efe8d8'), 0.2, 0.43, -0.1)); es.add(ubic(cil(K, 0.006, 0.006, 0.14, 4, '#b8bcc4', ST), -0.2, 0.44, -0.1, 0, 0, 1.4));
    poner(P, B, taburete(K, 0.22), -0.72, 0.22, 0);
    for (let i = 0; i < 4; i++) { const t = BG.tabla(K, 0.13, 0.18, { cara: '#ece6d4', e: 0.014 }); t.rotation.x = -0.2; poner(P, B, t, -1.12 + i * 0.03, -0.52 + i * 0.012, 0.9); }   // la pila de tablitas, apoyada en el pórtico
  }
  if (n >= 3) {   // el oro: la mesa de dorar con el cojín, el librito de los panes, el cuenco del bol rojo y el bruñidor de diente; y el armario de los colores
    const md = mesa(K, 0.5, 0.3, 0.4); poner(P, B, md, 0.82, -0.32, -0.7);
    md.add(ubic(caja(K, 0.18, 0.025, 0.12, '#8a5a38', O(0.0012)), -0.1, 0.43, 0)); md.add(ubic(caja(K, 0.07, 0.004, 0.07, FL.oro, ST), -0.1, 0.445, 0.0));
    md.add(ubic(caja(K, 0.08, 0.018, 0.07, '#c9b896', O(0.001)), 0.06, 0.42, -0.05)); md.add(ubic(caja(K, 0.07, 0.006, 0.06, FL.oro, ST), 0.06, 0.432, -0.05));
    md.add(ubic(cil(K, 0.04, 0.03, 0.035, 9, '#efe8d8'), 0.16, 0.432, 0.06)); md.add(ubic(cil(K, 0.032, 0.032, 0.006, 9, BT.bolo, ST), 0.16, 0.452, 0.06));
    md.add(ubic(cil(K, 0.008, 0.01, 0.16, 5, FL.madera, ST), 0.02, 0.43, 0.09, 0, 0.3, Math.PI / 2)); md.add(ubic(K.malla(K.cono(0.012, 0.03, 5), '#f4efe2', ST), -0.07, 0.43, 0.115, 0, 0, Math.PI / 2));
    const ar = new THREE.Group(); poner(P, B, ar, 0.28, -1.0, -0.15);
    ar.add(ubic(caja(K, 0.5, 0.78, 0.2, FL.maderaD), 0, 0.39, 0));
    [0.2, 0.42, 0.62].forEach((y, f) => { ar.add(ubic(caja(K, 0.44, 0.015, 0.16, FL.madera, O(0.001)), 0, y, 0.03)); const fr = esc(BG.frascos(K, 5, f * 2 + 1, 1), 2.2); fr.position.set(-0.02, y + 0.008, 0.04); ar.add(fr); });
    [-1, 1].forEach(l => { const pu = caja(K, 0.25, 0.7, 0.02, FL.madera, O(0.0015)); pu.position.set(l * 0.37, 0.4, 0.17); pu.rotation.y = l * 0.9; ar.add(pu); });
    ar.add(ubic(caja(K, 0.54, 0.04, 0.24, FL.maderaL), 0, 0.8, 0));
  }
  return P;
}

/* ================= 94 · LA BOTTEGA: el patio con el retablo (la opción B de la hoja) =================
   FUENTES: el taller de Andrea del Verrocchio hacia 1470 (Butterfield, The Sculptures of Andrea del Verrocchio, 1997); los
   pasos del retablo: la tabla enyesada, el bol y el oro, el dibujo, los ropajes, el paisaje, las figuras (Cennini; los
   contratos que piden la figura «de su mano»: Baxandall 1972); el políptico de fondo de oro, del tipo de los que Neri di
   Bicci anotaba en sus Ricordanze (1453-1475); el huevo de la temple (Cennini, cap. CXLVII: la yema de gallina de ciudad).
   Las dos alas con su loggia de pietra serena, los pisos de arriba y los techos; el patio enlosado abierto hacia la cámara.
   Etapas: 0 las alas con la loggia, el lugar del que muele (la losa y la moleta), las tablas secándose y el primer encargo
   (una tabla sola en su caballete y la que se enyesa) · 1 EL RETABLO, el políptico en sus caballetes, y el segundo
   caballete de enyesar · 2 el andamio y la torre del retablo, el estante de los colores y las gallinas · 3 la predela en
   un segundo caballete, el busto de yeso, los limoneros, el pozo y el banco del taller.
   P.puestos, P.paneles y P.encargo: arriba, en la cabecera. */
const PARTES = ['tabla', 'dorado', 'paisaje', 'ropaje', 'angel', 'figura'];
/* quién pinta cada región del retablo: la primera parte de la lista que lleve el encargo */
const DUENO = { tabla: ['tabla'], fondo: ['dorado', 'paisaje'], suelo: ['paisaje', 'ropaje', 'figura'], predela: ['paisaje', 'dorado', 'figura'], angel: ['angel', 'ropaje', 'figura'], santo: ['ropaje', 'figura'], virgen: ['figura'] };
const PASOS = 24;   // el avance se repinta de a 1/24 (cada lienzo se sube a la GPU solo cuando cambia de paso)
const GESSO = BT.gesso, LINEA = '#7a6650';
function gesso(g, w, h) { g.fillStyle = GESSO; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(205,195,175,.22)'; for (let y = 5; y < h; y += 9) g.fillRect(2, y, w - 4, 1); }
/* el fondo de oro: el bol rojo que baja y, encima, los panes de oro de a uno, de arriba abajo; al final, el bruñido y el punzonado */
function fondoOro(g, w, ys, k) {
  if (k <= 0) return;
  g.fillStyle = BT.bolo; g.fillRect(0, 0, w, Math.ceil(ys * sm(k, 0, 0.2)));
  if (k <= 0.2) return;
  const lado = Math.max(6, Math.round(w / 5)), cols = Math.ceil(w / lado), fil = Math.ceil(ys / lado), n = Math.round(sm(k, 0.2, 0.92) * cols * fil);
  for (let i = 0; i < n; i++) { const f = Math.floor(i / cols), c = i % cols, hh = Math.min(lado, ys - f * lado); g.fillStyle = h3(c, f, 2) < 0.5 ? BG.ORO : '#eac35e'; g.fillRect(c * lado, f * lado, lado, hh); g.fillStyle = 'rgba(150,100,30,.28)'; g.fillRect(c * lado, f * lado + hh - 1, lado, 1); }
  if (k >= 0.92) { g.save(); g.globalAlpha = sm(k, 0.92, 1); BG.fondoOro(g, w, ys); g.restore(); }
}
/* sin oro, el fondo es un cielo con sus colinas: primero el dibujo, después el cielo de arriba abajo y al final los cerros */
function fondoCielo(g, w, ys, k) {
  if (k <= 0) return;
  const yh = ys * 0.62;
  g.save(); g.globalAlpha = sm(k, 0, 0.15); g.strokeStyle = LINEA; g.lineWidth = 1; g.beginPath(); g.moveTo(0, yh); g.quadraticCurveTo(w * 0.3, yh - ys * 0.08, w * 0.6, yh); g.quadraticCurveTo(w * 0.8, yh + ys * 0.05, w, yh - ys * 0.04); g.stroke(); g.restore();
  const kc = sm(k, 0.15, 0.6); if (kc > 0) { const c = g.createLinearGradient(0, 0, 0, yh); c.addColorStop(0, '#7fa4c8'); c.addColorStop(1, '#e4eae0'); g.fillStyle = c; g.fillRect(0, 0, w, Math.ceil(yh * kc) + 1); }
  const kh = sm(k, 0.6, 1); if (kh > 0) {
    g.fillStyle = '#9fb0a0'; g.beginPath(); g.moveTo(0, ys); g.lineTo(0, yh); g.quadraticCurveTo(w * 0.3, yh - ys * 0.08, w * 0.6, yh); g.quadraticCurveTo(w * 0.8, yh + ys * 0.05, w, yh - ys * 0.04); g.lineTo(w, ys); g.fill();
    g.fillStyle = '#86a06e'; g.fillRect(0, yh + (ys - yh) * (1 - kh) * 0.6 + (ys - yh) * 0.4, w, ys);
    if (kh > 0.6) { g.fillStyle = '#4f6a3e'; for (let i = 0; i < 4; i++) { const x = w * (0.12 + i * 0.25); g.fillRect(x - 0.5, yh - 4, 1.5, 7); g.beginPath(); g.arc(x, yh - 6, 3, 0, 7); g.fill(); } }
  }
}
/* el suelo bajo los pies: con el paisaje, las colinas, el río y los arbolitos; si no, un prado que se pinta de un lado a otro */
function suelo(g, w, ys, h, k, dueno) {
  if (k <= 0) return;
  const d = h - ys;
  if (dueno !== 'paisaje') { g.fillStyle = '#6f7d52'; g.fillRect(0, ys, Math.ceil(w * k), d); return; }
  g.save(); g.globalAlpha = sm(k, 0, 0.2); g.strokeStyle = LINEA; g.lineWidth = 1; g.beginPath(); g.moveTo(0, ys + d * 0.4); g.quadraticCurveTo(w * 0.5, ys, w, ys + d * 0.45); g.stroke(); g.restore();
  const bandas = [['#a9b98a', 0, 0.45], ['#86a06e', 0.35, 0.75], ['#5f7a4a', 0.7, 1]];
  bandas.forEach(([c, a, b], i) => { const kk = sm(k, 0.2 + i * 0.22, 0.42 + i * 0.22); if (kk <= 0) return; g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, ys + d * a + 1); g.quadraticCurveTo(w * 0.5, ys + d * (a - 0.2), w, ys + d * (a + 0.05)); g.lineTo(w, h); g.closePath(); g.save(); g.clip(); g.fillRect(0, ys, Math.ceil(w * kk), d); g.restore(); });
  if (k > 0.85) { g.fillStyle = '#6f98b4'; g.fillRect(w * 0.15, ys + d * 0.62, w * 0.5, 2); g.fillStyle = '#3f5a32'; [0.1, 0.82].forEach(x => { g.fillRect(w * x, ys - 2, 1.5, 6); g.beginPath(); g.arc(w * x + 0.7, ys - 3, 3.2, 0, 7); g.fill(); }); }
}
/* las figuras: la reserva (la silueta queda en yeso: el oro se pone alrededor), el dibujo (sus líneas aparecen) y el color,
   que sube de abajo arriba; la cara, al final */
function reservaYdibujo(g, k, reserva, dibujo) { g.fillStyle = GESSO; reserva(); if (k > 0 && k < 1) { g.save(); g.globalAlpha = sm(k, 0, 0.2); dibujo(); g.restore(); } }
function colorSube(g, k, x0, y0, x1, y1, pinta) { const kc = sm(k, 0.2, 1); if (kc <= 0) return; g.save(); g.beginPath(); g.rect(x0, y1 - (y1 - y0) * kc, x1 - x0, (y1 - y0) * kc + 1); g.clip(); pinta(); g.restore(); }
function santoK(g, cx, top, w, h, k, op = {}) {
  const hr = w * 0.13, hy = top + hr * 1.6;
  const cuerpo = [[cx - w * 0.17, hy + hr * 1.2], [cx + w * 0.17, hy + hr * 1.2], [cx + w * 0.36, top + h], [cx - w * 0.36, top + h]];
  const mant = [[cx - w * 0.2, hy + hr * 1.3], [cx + w * 0.05, hy + hr * 1.6], [cx + w * 0.3, top + h * 0.72], [cx + w * 0.38, top + h], [cx - w * 0.38, top + h]];
  reservaYdibujo(g, k, () => { poli(g, cuerpo); g.fill(); poli(g, mant); g.fill(); g.beginPath(); g.arc(cx, hy, hr * 1.75, 0, 7); g.fill(); }, () => BG.santo(g, cx, top, w, h, { ...op, estado: 'dibujo' }));
  colorSube(g, k, cx - w * 0.5, hy - hr * 2, cx + w * 0.5, top + h, () => BG.santo(g, cx, top, w, h, { ...op, estado: k < 0.97 ? 'ropaje' : 'listo' }));
}
function virgenK(g, cx, top, w, h, k) {
  const hr = w * 0.085, hy = top + h * 0.27;
  reservaYdibujo(g, k, () => { g.fillRect(cx - w * 0.4, top + h * 0.17, w * 0.8, h * 0.76); g.beginPath(); g.arc(cx, hy, hr * 1.85, 0, 7); g.fill(); }, () => {
    g.strokeStyle = LINEA; g.lineWidth = 1; g.strokeRect(cx - w * 0.36, top + h * 0.18, w * 0.72, h * 0.66);
    poli(g, [[cx, hy - hr * 1.1], [cx + w * 0.15, hy + hr * 1.5], [cx + w * 0.3, top + h * 0.86], [cx - w * 0.3, top + h * 0.86], [cx - w * 0.15, hy + hr * 1.5]]); g.stroke();
    g.beginPath(); g.arc(cx, hy, hr, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + w * 0.04, top + h * 0.5, hr * 0.7, 0, 7); g.stroke(); BG.halo(g, cx, hy, hr * 1.8, true);
  });
  colorSube(g, k, cx - w * 0.5, top + h * 0.08, cx + w * 0.5, top + h * 0.95, () => BG.virgen(g, cx, top, w, h, { estado: k < 0.97 ? 'cara' : 'listo' }));
}
/* el ángel del costado, de rodillas, mirando hacia el centro (el del Bautismo: el manto azul, la túnica clara, las alas) */
function angelK(g, cx, top, w, h, k, mira = 1) {
  const X = x => cx + mira * x, hr = w * 0.14, hx = X(w * 0.06), hy = top + hr * 1.8;
  const ala = [[X(-w * 0.02), hy + hr * 0.6], [X(-w * 0.44), top + h * 0.06], [X(-w * 0.5), top + h * 0.4], [X(-w * 0.18), top + h * 0.6]];
  const tunica = [[hx - w * 0.16, hy + hr * 1.1], [hx + w * 0.16, hy + hr * 1.1], [cx + w * 0.34, top + h], [cx - w * 0.34, top + h]];
  const manto = [[X(w * 0.14), hy + hr * 1.3], [X(w * 0.32), top + h * 0.62], [X(w * 0.4), top + h], [X(-w * 0.06), top + h], [X(-w * 0.16), top + h * 0.66]];
  reservaYdibujo(g, k, () => { poli(g, ala); g.fill(); poli(g, tunica); g.fill(); poli(g, manto); g.fill(); g.beginPath(); g.arc(hx, hy, hr * 1.75, 0, 7); g.fill(); }, () => {
    g.strokeStyle = LINEA; g.lineWidth = 1; [ala, tunica, manto].forEach(p => { poli(g, p); g.stroke(); }); g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.stroke(); BG.halo(g, hx, hy, hr * 1.75, true);
  });
  colorSube(g, k, cx - w * 0.55, top - hr, cx + w * 0.55, top + h, () => {
    g.fillStyle = '#efe2c4'; poli(g, ala); g.fill(); g.strokeStyle = '#c9a86a'; g.lineWidth = 1; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X(-w * 0.04), hy + hr * 0.6); g.lineTo(X(-w * (0.5 - i * 0.04)), top + h * (0.08 + i * 0.1)); g.stroke(); }
    g.fillStyle = '#efe6d6'; poli(g, tunica); g.fill(); g.fillStyle = BT.azurita; poli(g, manto); g.fill(); g.fillStyle = '#e8c87a'; g.fillRect(Math.min(X(-w * 0.06), X(w * 0.4)), top + h - 2, w * 0.46, 2);
    g.strokeStyle = 'rgba(30,40,80,.4)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(X(w * (0.12 + i * 0.08)), top + h * 0.7); g.lineTo(X(w * (0.06 + i * 0.1)), top + h * 0.98); g.stroke(); }
    if (k >= 0.97) BG.halo(g, hx, hy, hr * 1.75);
    g.fillStyle = k >= 0.97 ? BT.piel : '#a9b08a'; g.beginPath(); g.arc(hx, hy, hr, 0, 7); g.fill();
    g.fillStyle = '#c99a4a'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(hx + (i - 2) * hr * 0.42, hy - hr * 0.55 + Math.abs(i - 2) * hr * 0.2, hr * 0.38, 0, 7); g.fill(); }
  });
}
/* un panel: el yeso, el fondo (de oro o de cielo), el suelo y su figura */
function pPanel(fig) {
  return (g, w, h, kDe, dueno) => { const ys = Math.round(h * 0.86); gesso(g, w, h); (dueno('fondo') === 'dorado' ? fondoOro : fondoCielo)(g, w, ys, kDe('fondo')); suelo(g, w, ys, h, kDe('suelo'), dueno('suelo')); fig(g, w, h, kDe, dueno); };
}
const SANTOS = [{ manto: BT.bermellon, vestido: BT.ultramar, barba: true, libro: true }, { manto: BT.verdeT, vestido: BT.ocre }, { manto: BT.laca, vestido: '#7a5a3a', barba: true }, { manto: BT.ultramar, vestido: '#efe6d6' }];
const figSanto = i => (g, w, h, kDe) => santoK(g, w / 2, h * 0.2, w * 0.8, h * 0.68, kDe('santo'), SANTOS[i % 4]);
const figAngel = (g, w, h, kDe, dueno) => dueno('angel') === 'angel' ? angelK(g, w / 2, h * 0.34, w * 0.86, h * 0.54, kDe('angel'), -1) : santoK(g, w / 2, h * 0.2, w * 0.8, h * 0.68, kDe('angel'), SANTOS[3]);
const figVirgen = (g, w, h, kDe) => virgenK(g, w / 2, h * 0.06, w * 0.98, h * 0.86, kDe('virgen'));
/* la tabla sola del primer encargo (la pala): la Virgen al centro, un santo a la izquierda y el ángel a la derecha, mirándola */
const pPala = (g, w, h, kDe, dueno) => {
  const ys = Math.round(h * 0.86); gesso(g, w, h); (dueno('fondo') === 'dorado' ? fondoOro : fondoCielo)(g, w, ys, kDe('fondo')); suelo(g, w, ys, h, kDe('suelo'), dueno('suelo'));
  virgenK(g, w * 0.5, h * 0.08, w * 0.5, h * 0.82, kDe('virgen'));
  if (dueno('angel') === 'angel') angelK(g, w * 0.84, h * 0.5, w * 0.28, h * 0.4, kDe('angel'), -1); else santoK(g, w * 0.85, h * 0.3, w * 0.24, h * 0.6, kDe('angel'), SANTOS[3]);
  santoK(g, w * 0.15, h * 0.26, w * 0.26, h * 0.64, kDe('santo'), SANTOS[0]);
};
/* las cúspides: el fondo (oro, con un serafín al final; o cielo con su estrella) */
const pCuspide = (g, w, h, kDe, dueno) => {
  gesso(g, w, h); const k = kDe('fondo');
  if (dueno('fondo') === 'dorado') { fondoOro(g, w, h, k); if (k >= 0.97) { g.fillStyle = BT.bermellon; g.beginPath(); g.ellipse(w / 2, h * 0.62, w * 0.2, h * 0.08, 0, 0, 7); g.fill(); g.fillStyle = BT.piel; g.beginPath(); g.arc(w / 2, h * 0.6, w * 0.07, 0, 7); g.fill(); } }
  else { fondoCielo(g, w, h * 1.6, k); if (k >= 0.97) { g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(w / 2, h * 0.62, 3, 0, 7); g.fill(); } }
};
/* la predela: cinco escenitas (con el paisaje: el cielo, los cerros y tres figuritas; si no, medias figuras), de a una */
const pPredela = (g, w, h, kDe, dueno) => {
  gesso(g, w, h); const k = kDe('predela'), d = dueno('predela'), n = 5;
  for (let i = 0; i < n; i++) {
    const x = i * w / n + 3, ww = w / n - 6, kk = sm(k, i / n, (i + 1) / n);
    if (kk <= 0) { g.strokeStyle = 'rgba(122,102,80,.5)'; g.lineWidth = 1; g.strokeRect(x + 2, 4, ww - 4, h - 8); continue; }
    g.save(); g.beginPath(); g.rect(x, 0, ww * Math.min(1, kk * 1.25), h); g.clip();
    if (d === 'paisaje') { g.fillStyle = '#9fb7cf'; g.fillRect(x, 2, ww, h * 0.45); g.fillStyle = '#9aa476'; g.fillRect(x, 2 + h * 0.42, ww, h * 0.55); }
    else if (d === 'dorado') { g.fillStyle = BG.ORO; g.fillRect(x, 2, ww, h - 4); } else { g.fillStyle = '#d8cdb4'; g.fillRect(x, 2, ww, h - 4); }
    if (kk > 0.6) [0.3, 0.55, 0.78].forEach((p, j) => { g.fillStyle = [BT.bermellon, BT.ultramar, BT.verdeR][(i + j) % 3]; g.fillRect(x + ww * p - 2, h * 0.36, 4, h * 0.5); g.fillStyle = BT.piel; g.fillRect(x + ww * p - 1.5, h * 0.24, 3, 3); });
    g.restore();
  }
};
/* la tabla que se enyesa: el álamo desnudo con las tiras de lino sobre las juntas; el yeso grueso en capas, de arriba abajo, y
   el yeso fino, raspado hasta quedar liso como el marfil */
const pTabla = (g, w, h, kDe) => {
  const k = kDe('tabla');
  g.fillStyle = BT.pioppo; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(150,110,60,.45)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, i * h / 12 + 3); g.bezierCurveTo(w * 0.3, i * h / 12 + 6, w * 0.7, i * h / 12, w, i * h / 12 + 4); g.stroke(); }
  g.fillStyle = '#d8ccb0'; [0.34, 0.68].forEach(x => g.fillRect(w * x - 4, 0, 8, h));
  const kg = sm(k, 0, 0.6); if (kg > 0) { g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, w, Math.ceil(h * kg)); g.strokeStyle = 'rgba(160,150,130,.6)'; for (let i = 0; i < 18; i++) { const y = (i + 0.5) * h / 18; if (y > h * kg) break; g.beginPath(); g.moveTo(2 + h3(i, 1) * 8, y); g.lineTo(w - 2 - h3(i, 2) * 8, y + (h3(i, 3) - 0.5) * 4); g.stroke(); } }
  const ks = sm(k, 0.6, 1); if (ks > 0) { g.fillStyle = GESSO; g.fillRect(0, 0, w, Math.ceil(h * ks)); }
};
function lienzoVivo(K, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.propia = true;   // propia: se libera con la pieza
  return { c, g: c.getContext('2d'), t, m: K.matMapa(t) };
}
function superficie(K, w, h, regiones, pinta) { return { ...lienzoVivo(K, w, h), regiones, pinta }; }
/* el que reparte el avance de cada parte entre los lienzos: cada lienzo se repinta solo si cambió una parte que lo pinta */
function controlRetablo(sups) {
  const k = Object.fromEntries(PARTES.map(p => [p, 0])); let lleva = new Set(PARTES);
  const dueno = r => DUENO[r].find(p => lleva.has(p)) || DUENO[r][DUENO[r].length - 1];
  const kDe = r => k[dueno(r)];
  const pintar = s => { s.pinta(s.g, s.c.width, s.c.height, kDe, dueno); s.t.needsUpdate = true; };
  sups.forEach(pintar);
  return {
    k, dueno,
    pintar(p, v) { const q = Math.round(Math.max(0, Math.min(1, +v || 0)) * PASOS) / PASOS; if (!(p in k) || k[p] === q) return; k[p] = q; sups.forEach(s => { if (s.regiones.some(r => dueno(r) === p)) pintar(s); }); },
    encargo(partes) { const n = new Set((partes && partes.length ? partes : PARTES).filter(p => p in k)); n.add('tabla'); n.add('figura'); if ([...n].sort().join() === [...lleva].sort().join()) return; lleva = n; sups.forEach(pintar); },
  };
}
/* EL RETABLO, plantado en el patio y girado hacia la cámara: su centro (desde el ancla), su giro y sus ejes (U a lo largo, de
   izquierda a derecha mirándolo; N hacia adelante, hacia la cámara) */
const CR = { dx: 0.35, dz: -0.08 }, TH = Math.PI / 4 - 0.12, U = { x: Math.cos(TH), z: -Math.sin(TH) }, NR = { x: Math.sin(TH), z: Math.cos(TH) };
const FIGURA = { u: 0.35, w: 0.75 };   // el maestro, delante de la tabla del centro pero corrido a un lado (no tapa las tablas: queda bajo la predela)
const F_RET = 1.45;   // el retablo, al doble de una persona (un políptico florentino medía 3-4 m): ~2,0 de alto con los pináculos
const enRet = (u, w) => ({ dx: CR.dx + u * U.x + w * NR.x, dz: CR.dz + u * U.z + w * NR.z });
/* el políptico (el de la hoja, B): cinco tablas de arco entre pilastras doradas, con sus cúspides y su predela; se arma a
   1,6 × 1,4 y se agranda ×F_RET (2,3 de ancho y 2,0 de alto: las tablas empiezan a 0,57, por encima de quien está adelante).
   Cada cara es un lienzo vivo */
function poliptico(K, R, S) {
  const y0 = 0.22, hp = 0.15, yb = y0 + hp + 0.024, hh = 0.6, e = 0.045, pil = 0.045, anchos = [0.24, 0.24, 0.34, 0.24, 0.24], claves = ['l2', 'l1', 'c', 'r1', 'r2'];
  const W = anchos.reduce((a, b) => a + b, 0) + pil * 6;
  for (let i = 0; i < 6; i++) pon(R, caja(K, (W + 0.04) / 6, hp, e + 0.02, BT.pioppo), -(W + 0.04) / 2 + (i + 0.5) * (W + 0.04) / 6, y0 + hp / 2, 0);   // en tramos: cada uno mide su huella
  const pr = lamina(K, S.predela.m, W - 0.05, hp - 0.035); pr.position.set(0, y0 + hp / 2, e / 2 + 0.011); R.add(pr);
  pon(R, caja(K, W + 0.08, 0.024, e + 0.05, FL.oroD, O(0.0015)), 0, y0 + hp + 0.012, 0.01);
  pon(R, caja(K, W + 0.06, 0.022, e + 0.04, FL.oroD, O(0.0015)), 0, y0 + 0.011, 0.01);
  const pilastra = xp => { pon(R, caja(K, pil, hh + 0.02, e + 0.03, FL.oro, O(0.0015)), xp, yb + (hh + 0.02) / 2, 0.01); const pn = K.malla(K.cono(0.03, 0.2, 4), FL.oro, O(0.0015)); pn.position.set(xp, yb + hh + 0.14, 0.01); pn.rotation.y = Math.PI / 4; R.add(pn); pon(R, caja(K, 0.055, 0.035, 0.06, FL.oroD, O(0.0015)), xp, yb + hh + 0.03, 0.01); };
  let x = -W / 2 + pil;
  anchos.forEach((w, i) => {
    pilastra(x - pil / 2);
    const cx = x + w / 2, k = claves[i];
    const fondo = placaArco(K, w, hh, e, BT.pioppoD, { gr: 0.0015 }); fondo.position.set(cx, yb, -e / 2); R.add(fondo);
    const cara = BG.laminaForma(K, formaArco(w - 0.012, hh - 0.008), S[k].m); cara.position.set(cx, yb + 0.004, e / 2 + 0.002); R.add(cara);
    const r = w / 2, am = BG.arquivolta(K, cx, yb + hh - r, r - 0.004, 0.018, 0.02, FL.oro); am.position.z = e / 2; R.add(am);
    const hc = w * 0.95, ct = BG.laminaForma(K, BG.triangulo(w * 0.84, hc * 0.78), S.cuspide.m); ct.position.set(cx, yb + hh + 0.025, e / 2 + 0.003); R.add(ct);
    const cb = K.malla(propia(new THREE.ExtrudeGeometry(BG.triangulo(w + 0.03, hc), { depth: e, bevelEnabled: false })), FL.oroD, O(0.0015)); cb.position.set(cx, yb + hh + 0.005, -e / 2 + 0.002); R.add(cb);
    pon(R, esf(K, 0.02, FL.oro, O(0.001), 0.45), cx, yb + hh + hc + 0.02, 0.005);
    x += w + pil;
  });
  pilastra(x - pil / 2);
  // los dos caballetes que lo sostienen
  [-0.52, 0.52].forEach(xx => { pon(R, caja(K, 0.07, 0.035, 0.3, FL.madera, O(0.0015)), xx, y0 - 0.018, 0.02); [-1, 1].forEach(l => { const p = caja(K, 0.026, y0, 0.026, FL.maderaD, O(0.0012)); p.position.set(xx, y0 / 2 - 0.01, 0.02 + l * 0.09); p.rotation.x = l * 0.3; R.add(p); }); });
  return W;
}
/* la tabla sola del primer encargo, en su caballete grande */
function pala(K, R, S) {
  const w = 0.52, h = 0.74, y0 = 0.34, e = 0.04;
  [-1, 1].forEach(l => { const p = caja(K, 0.032, y0 + h + 0.12, 0.032, FL.madera, O(0.0015)); p.position.set(l * w * 0.42, (y0 + h + 0.12) / 2, 0.03); p.rotation.z = -l * 0.05; R.add(p); });
  const p3 = caja(K, 0.03, y0 + h, 0.03, FL.maderaD, O(0.0015)); p3.position.set(0, (y0 + h) * 0.47, -0.2); p3.rotation.x = -0.32; R.add(p3);
  pon(R, caja(K, w + 0.08, 0.035, 0.08, FL.maderaL, O(0.0015)), 0, y0 - 0.02, 0.04);
  const fondo = placaArco(K, w + 0.04, h + 0.03, e, FL.oroD, { gr: 0.0015 }); fondo.position.set(0, y0 - 0.01, -e / 2); R.add(fondo);
  const cara = BG.laminaForma(K, formaArco(w - 0.01, h - 0.01), S.pala.m); cara.position.set(0, y0 + 0.004, e / 2 + 0.002); R.add(cara);
  const am = BG.arquivolta(K, 0, y0 + h - w / 2, w / 2 - 0.004, 0.02, 0.022, FL.oro); am.position.z = e / 2; R.add(am);
  return w + 0.04;
}
/* el caballete de enyesar: dos burros de madera y la tabla tendida encima, ladeada hacia la cámara, con su cara viva */
function enyesar(K, cara, w = 0.5, d = 0.66) {
  const g = new THREE.Group();
  [-1, 1].forEach(l => { const b = new THREE.Group(); b.position.set(l * (w / 2 - 0.06), 0, 0); g.add(b); pon(b, caja(K, 0.035, 0.035, d * 0.75, FL.maderaL, O(0.0015)), 0, 0.33, 0); [-1, 1].forEach(m => [-1, 1].forEach(q => { const p = caja(K, 0.024, 0.36, 0.024, FL.madera, O(0.0012)); p.position.set(q * 0.05, 0.165, m * d * 0.3); p.rotation.z = q * 0.25; b.add(p); })); });
  const t = new THREE.Group(); t.position.set(0, 0.36, 0); t.rotation.x = 0.42; g.add(t);
  pon(t, caja(K, w, 0.03, d, BT.pioppoD, O(0.0015)), 0, 0.015, 0);
  if (cara) { const c = lamina(K, cara, w - 0.02, d - 0.02); c.rotation.x = -Math.PI / 2; c.position.y = 0.032; t.add(c); }
  else pon(t, caja(K, w - 0.02, 0.006, d - 0.02, GESSO, ST), 0, 0.034, 0);
  pon(g, cil(K, 0.06, 0.05, 0.08, 9, FL.blanco), w * 0.62, 0.04, 0.12); pon(g, cil(K, 0.05, 0.05, 0.008, 9, '#f6f1e3', ST), w * 0.62, 0.082, 0.12);   // el cubo del yeso
  return g;
}
/* arma el retablo en un grupo agrandado y pasa cada pieza al grupo del retablo, ya con su escala (así cada una mide su
   propia huella: la del retablo entero sería una caja girada enorme) */
function agrandado(R, f, arma) {
  const G = new THREE.Group(); G.scale.setScalar(f); R.add(G); const r = arma(G);
  R.updateWorldMatrix(true, true); [...G.children].forEach(c => R.attach(c)); R.remove(G);
  return r * f;
}
export function bottega(K, n) {
  const B = A.bottega, P = pieza(B);
  // LAS ALAS (las de la hoja, ×0,8): el ala del fondo con su loggia de cuatro tramos y el ala izquierda con la suya de tres,
  // los pisos de arriba y los techos. La loggia de la izquierda queda en x −1,47 y la del fondo en z −1,2 (desde el ancla)
  const ed = new THREE.Group(); ed.scale.setScalar(ARQ); poner(P, B, ed, -0.35, -0.32);
  const p = 0.7, hT = 1.2, fz = 0.72, xa = -1.4, za = -1.1;
  const lf = BG.loggia(K, 4, p, 0.72, hT, fz); lf.position.set(xa + 2 * p, 0, za); ed.add(lf);
  const li = BG.loggia(K, 3, p, 0.72, hT, fz, { tondos: true }); li.rotation.y = Math.PI / 2; li.position.set(xa, 0, za + 1.5 * p); ed.add(li);
  const Wf = 4 * p + 0.75, Df = fz + 0.05, xf = xa + 2 * p - 0.375 + 0.03, zf = za - fz / 2 + 0.04;
  const yT = BG.pisosAltos(K, ed, Wf, Df, hT + 0.04, [0.78], 'crema', { nz: 5, nx: 1, x0: xf, z0: zf, vw: 0.18, vh: 0.32, semilla: 7 });
  const Wi = fz + 0.05, Di = 3 * p + 0.06, xi = xa - fz / 2 + 0.04, zi = za + 1.5 * p + 0.05;
  BG.pisosAltos(K, ed, Wi, Di, hT + 0.04, [0.78], 'crema', { nz: 0, nx: 3, x0: xi, z0: zi, vw: 0.18, vh: 0.32, caras: 'x', semilla: 8 });
  const Ht = r2(0.42 * Df / 2);
  const tf = techo(K, Wf, Df, Ht, { vuelo: 0.24 }); tf.position.set(xf, yT, zf); ed.add(tf);
  const ti = techo(K, Wi, Di, r2(0.42 * Wi / 2), { vuelo: 0.24 }); ti.position.set(xi, yT, zi); ed.add(ti);
  // el patio: el enlosado de pietra forte, abierto hacia la cámara, con su borde de serena; el muro del huerto cierra la esquina de atrás
  const px0 = -1.47, px1 = 2.2, pz0 = -1.2, pz1 = 1.5;
  poner(P, B, K.malla(K.caja(r2(px1 - px0), 0.014, r2(pz1 - pz0)), matLastrico(K, px1 - px0, pz1 - pz0), { sinTinta: true }), (px0 + px1) / 2, (pz0 + pz1) / 2, 0, 0.007);
  poner(P, B, caja(K, px1 - px0, 0.02, 0.06, FL.serena, O(0.0015)), (px0 + px1) / 2, pz1, 0, 0.01); poner(P, B, caja(K, 0.06, 0.02, pz1 - pz0, FL.serena, O(0.0015)), px1, (pz0 + pz1) / 2, 0, 0.01);
  [[0.9, pz0, px1, pz0], [px1, pz0, px1, -0.62]].forEach(([x0, z0, x1, z1]) => { const Lm = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(z1 - z0, x1 - x0); const m = new THREE.Group(); poner(P, B, m, (x0 + x1) / 2, (z0 + z1) / 2, -ry); m.add(ubic(K.malla(K.caja(r2(Lm), 0.42, 0.1), matIntonaco(K, 'crema', Lm, 0.42), O(0.002)), 0, 0.21, 0)); m.add(ubic(caja(K, Lm + 0.04, 0.04, 0.16, FL.coppoD, O(0.0015)), 0, 0.44, 0)); });
  // EL QUE MUELE, en la loggia de la izquierda (el tramo del medio): la losa de pórfido con la moleta y los frascos
  const MOLER = { dx: -1.66, dz: -0.36 };
  poner(P, B, esc(BG.macina(K, [BT.ultramar, BT.bermellon, BT.ocre, BT.verdeT]), HUM), MOLER.dx, MOLER.dz, Math.PI / 2);
  poner(P, B, esc(BG.frascos(K, 4, 0, 1), 2.2), -1.66, -0.66, Math.PI / 2);
  // EL POZO del patio, de pietra serena, con su arco de hierro (junto a él esperan los que no tienen parte)
  const pz = new THREE.Group(); poner(P, B, pz, -1.22, 1.18);
  pz.add(ubic(K.malla(K.cilindro(0.17, 0.18, 0.3, 10), matSerena(K, 0.6, 0.3), O(0.002)), 0, 0.15, 0)); pz.add(ubic(cil(K, 0.19, 0.19, 0.035, 10, FL.serenaL), 0, 0.3, 0)); pz.add(ubic(cil(K, 0.14, 0.14, 0.008, 10, '#4d6a6a', ST), 0, 0.29, 0));
  [-1, 1].forEach(l => pz.add(ubic(caja(K, 0.025, 0.5, 0.025, BT.hierro, O(0.001)), l * 0.15, 0.55, 0))); pz.add(ubic(caja(K, 0.33, 0.022, 0.022, BT.hierro, O(0.001)), 0, 0.8, 0)); pz.add(ubic(cil(K, 0.045, 0.045, 0.022, 8, FL.madera, O(0.001)), 0, 0.76, 0, 0, 0, Math.PI / 2));
  // LAS TABLAS QUE SE SECAN, contra el muro del huerto
  [[1.1, -1.1, 0.36, 0.5, 0], [2.1, -0.95, 0.3, 0.44, -Math.PI / 2, BT.bolo]].forEach(([dx, dz, w, h, ry, cara]) => { const g = new THREE.Group(); poner(P, B, g, dx, dz, ry); BG.apoyada(K, g, w, h, 0, 0, 0, cara ? { cara } : {}); });
  // EL RETABLO: la tabla sola (etapa 0) o el políptico, al doble de una persona; y la tabla que se enyesa, adelante
  const R = new THREE.Group(); poner(P, B, R, CR.dx, CR.dz, TH);
  const S = {}, sups = [];
  const su = (clave, w, h, regiones, pinta) => { S[clave] = superficie(K, w, h, regiones, pinta); sups.push(S[clave]); };
  let mitad;
  if (n === 0) { su('pala', 112, 160, ['fondo', 'suelo', 'virgen', 'angel', 'santo'], pPala); mitad = agrandado(R, F_RET, G => pala(K, G, S)) / 2; }
  else {
    su('l2', 48, 120, ['fondo', 'suelo', 'santo'], pPanel(figSanto(1))); su('l1', 48, 120, ['fondo', 'suelo', 'santo'], pPanel(figSanto(0)));
    su('c', 72, 128, ['fondo', 'suelo', 'virgen'], pPanel(figVirgen)); su('r1', 48, 120, ['fondo', 'suelo', 'angel'], pPanel(figAngel)); su('r2', 48, 120, ['fondo', 'suelo', 'santo'], pPanel(figSanto(2)));
    su('cuspide', 48, 48, ['fondo'], pCuspide); su('predela', 300, 26, ['predela'], pPredela);
    mitad = agrandado(R, F_RET, G => poliptico(K, G, S)) / 2;
  }
  su('tabla', 48, 64, ['tabla'], pTabla);
  const TABLA = { dx: 1.0, dz: 1.3, ry: 0 };
  poner(P, B, enyesar(K, S.tabla.m), TABLA.dx, TABLA.dz, TABLA.ry);
  const ctl = controlRetablo(sups);
  P.paneles = Object.fromEntries(PARTES.map(q => [q, { pintar: v => ctl.pintar(q, v), get k() { return ctl.k[q]; } }]));
  P.encargo = partes => ctl.encargo(partes);
  P.toc = [{ x: B.x + CR.dx, y: B.y + CR.dz, k: 'bottegaFl' }];
  if (n >= 1) {   // el segundo caballete de enyesar, con una tabla ya lisa, y el cubo de la cola
    poner(P, B, enyesar(K, null, 0.42, 0.56), 0.3, 1.3, 0);
  }
  let torre = null, tablado = null;
  if (n >= 2) {   // EL ANDAMIO, a la medida del retablo: el tablado en la punta izquierda (quien pinta ahí queda a un costado de las
                  // tablas) y la torre más allá de la punta derecha, a la altura de las cúspides, con su escalera de mano
    tablado = { u0: -mitad - 0.5, u1: -mitad + 0.2, w0: 0.12, w1: 0.48, h: 0.55 };
    const tu = (tablado.u0 + tablado.u1) / 2, tw = (tablado.w0 + tablado.w1) / 2, tl = tablado.u1 - tablado.u0, td = tablado.w1 - tablado.w0;
    pon(R, caja(K, tl, 0.03, td, FL.maderaL, O(0.0015)), tu, tablado.h, tw);
    [tablado.u0 + 0.03, tu, tablado.u1 - 0.03].forEach(u => [tablado.w0 + 0.03, tablado.w1 - 0.03].forEach(w => pon(R, caja(K, 0.032, tablado.h, 0.032, FL.madera, O(0.001)), u, tablado.h / 2, w)));
    pon(R, caja(K, tl, 0.018, 0.018, FL.maderaD, O(0.001)), tu, tablado.h * 0.45, tablado.w1 - 0.03);
    [[tablado.u0 + 0.12, 0.2], [tablado.u0 + 0.24, 0.38]].forEach(([u, w], i) => { pon(R, cil(K, 0.045, 0.04, 0.07, 8, i ? BT.terracota : FL.blanco), u, tablado.h + 0.05, w); pon(R, cil(K, 0.038, 0.038, 0.006, 8, i ? BT.ultramar : BT.bermellon, ST), u, tablado.h + 0.087, w); });   // los cacharros de los colores
    const tela = caja(K, tl - 0.08, tablado.h - 0.12, 0.012, '#e8dcc0', O(0.001)); tela.position.set(tu, tablado.h / 2 + 0.04, tablado.w1 + 0.006); R.add(tela);   // el paño colgado del tablado, manchado de colores
    [[-0.2, BT.ultramar], [0.05, BT.bermellon], [0.22, BT.ocre]].forEach(([du, c]) => pon(R, caja(K, 0.07, 0.05, 0.004, c, ST), tu + du, tablado.h * 0.4, tablado.w1 + 0.014));
    const es1 = new THREE.Group(); es1.position.set(tablado.u0 + 0.08, 0, tablado.w1 + 0.16); es1.rotation.x = -0.3; R.add(es1);   // su escalera
    [-1, 1].forEach(l => pon(es1, caja(K, 0.02, 0.62, 0.02, FL.maderaD, O(0.001)), l * 0.07, 0.31, 0)); for (let s = 1; s < 7; s++) pon(es1, caja(K, 0.14, 0.014, 0.014, FL.madera, ST), 0, s * 0.085, 0);
    torre = { u: mitad + 0.32, w: 0.15, h: 1.0 };
    const ht = torre.h + 0.26, tx = 0.17, tz = 0.16;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(R, caja(K, 0.034, ht, 0.034, FL.madera, O(0.001)), torre.u + a * tx, ht / 2, torre.w + b * tz));
    [0.48, torre.h].forEach(y => pon(R, caja(K, 2 * tx + 0.05, 0.03, 2 * tz + 0.05, FL.maderaL, O(0.0015)), torre.u, y, torre.w));
    [[0, -tz, 2 * tx, 0.018], [tx, 0, 0.018, 2 * tz], [-tx, 0, 0.018, 2 * tz]].forEach(([du, dw, a, b]) => pon(R, caja(K, a, 0.018, b, FL.maderaD, O(0.001)), torre.u + du, torre.h + 0.2, torre.w + dw));
    [[0.24, 0.5], [0.72, -0.5]].forEach(([y, r]) => [-1, 1].forEach(a => { const d = caja(K, 0.02, 0.56, 0.02, FL.maderaD, O(0.001)); d.position.set(torre.u + a * tx, y, torre.w - tz); d.rotation.z = a * r; R.add(d); }));   // las cruces de san Andrés que la arriostran
    const so = new THREE.Group(); so.position.set(torre.u, torre.h + 1.02, torre.w); so.rotation.x = -0.18; R.add(so);   // el toldito que le da sombra al que dora (por encima de su cabeza)
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(R, caja(K, 0.022, torre.h + 1.0 - ht, 0.022, FL.maderaD, O(0.001)), torre.u + a * tx, (ht + torre.h + 1.0) / 2, torre.w + b * tz));
    pon(so, caja(K, 2 * tx + 0.14, 0.014, 2 * tz + 0.16, '#efe4c8', O(0.0015)), 0, 0, 0);
    for (let i = 0; i < 3; i++) pon(so, caja(K, 0.08, 0.016, 2 * tz + 0.16, BT.laca, ST), -tx + i * tx, 0.001, 0);
    pon(so, caja(K, 2 * tx + 0.14, 0.07, 0.012, '#efe4c8', O(0.001)), 0, -0.035, tz + 0.08);
    const es = new THREE.Group(); es.position.set(torre.u + 0.04, 0, torre.w + tz + 0.3); es.rotation.x = -0.3; R.add(es);
    [-1, 1].forEach(l => pon(es, caja(K, 0.022, 1.08, 0.022, FL.maderaD, O(0.001)), l * 0.08, 0.54, 0));
    for (let s = 1; s < 12; s++) pon(es, caja(K, 0.16, 0.014, 0.014, FL.madera, ST), 0, s * 0.088, 0);
    // el estante de los colores, contra el fondo de la loggia de la izquierda (con sus frascos y los vaciados de yeso de Verrocchio)
    poner(P, B, esc(BG.estante(K, 0.46, 5), 1.9), -1.9, 0.18, Math.PI / 2);
    const mc = mesa(K, 0.44, 0.24, 0.36); poner(P, B, mc, -1.0, 0.32, Math.PI / 2 - 0.2);   // la mesa de los colores templados, con sus escudillas
    for (let i = 0; i < 5; i++) mc.add(ubic(cil(K, 0.03, 0.022, 0.025, 8, '#efe8d8', O(0.001)), -0.16 + i * 0.08, 0.375, (i % 2) * 0.06 - 0.03));
    for (let i = 0; i < 5; i++) mc.add(ubic(cil(K, 0.024, 0.024, 0.004, 8, [BT.ultramar, BT.bermellon, BT.verdeT, BT.ocre, BT.laca][i], ST), -0.16 + i * 0.08, 0.389, (i % 2) * 0.06 - 0.03));
    mc.add(ubic(esf(K, 0.03, '#f4e6b0', O(0.001), 0.4), 0.16, 0.39, -0.06)).scale.set(0.8, 1, 0.8);   // el huevo de la temple
    gallinas(K, P, B, [[1.6, 0.92, 0.6], [2.0, 0.38, -1.4], [-0.25, 1.05, 2.5, true]]);
  }
  if (n >= 3) {   // el taller entero: la predela en su caballete, el busto de yeso, los limoneros, el candelero y la altana del techo
    const pr = new THREE.Group(); poner(P, B, pr, 1.62, 0.78, Math.PI / 4 - 0.15);
    pr.add(caballete(K, matTex(K, 'fl-predela-fija', textura('fl-predela-fija', 200, 40, (g, w, h) => pPredela(g, w, h, () => 1, () => 'paisaje'))), 0.64, 0.16, 0.36));
    const pe = new THREE.Group(); poner(P, B, pe, 2.02, -0.45, -0.6);
    pe.add(ubic(K.malla(K.caja(0.16, 0.42, 0.16), matSerena(K, 0.16, 0.42), O(0.002)), 0, 0.21, 0)); pe.add(ubic(caja(K, 0.2, 0.035, 0.2, FL.serenaL), 0, 0.43, 0));
    const bu = esc(BG.busto(K, FL.blanco, FL.marmolD), 2.6); bu.position.y = 0.445; pe.add(bu);
    poner(P, B, limonero(K, 1.15, 0), 2.02, 1.3); poner(P, B, limonero(K, 1.05, 1), -0.22, 1.42);
    poner(P, B, BG.candelero(K), 1.48, 1.38, 0).scale.setScalar(2.2);   // el candelero de bronce del taller (el de 1468, para la Signoria)
    // la altana sobre el ala del fondo: cuatro postes, la baranda, su techito y las telas tendidas
    const al = new THREE.Group(); al.position.set(xf + 0.5, yT + Ht * 0.45, zf + 0.02); ed.add(al);
    const aw = 1.3, ad = 0.56, ah = 0.44;
    al.add(ubic(K.malla(K.caja(aw, Ht * 0.6, ad), matIntonaco(K, 'crema', aw, 0.2), O(0.002)), 0, -Ht * 0.25, 0));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => al.add(ubic(caja(K, 0.04, ah, 0.04, FL.madera, O(0.0012)), a * (aw / 2 - 0.03), ah / 2, b * (ad / 2 - 0.03))));
    al.add(ubic(caja(K, aw, 0.03, 0.03, FL.madera, O(0.001)), 0, 0.14, ad / 2 - 0.03));
    const ta = techo(K, aw, ad, 0.1, { vuelo: 0.08, canes: false }); ta.position.y = ah; al.add(ta);
    [[-0.42, BT.laca], [-0.14, '#e8dcc0'], [0.14, BT.azurita], [0.42, BT.ocre]].forEach(([x, c]) => al.add(ubic(caja(K, 0.22, 0.28, 0.012, c, O(0.001)), x, ah - 0.17, 0.05)));
  }
  // LOS PUESTOS: dónde se para quien pinta cada parte (en el mundo), mirando lo que pinta; h, si se para en el andamio. Nadie
  // queda entre la cámara y las tablas: los que pintan, a los costados del retablo, en la punta del tablado o en la torre; el
  // del paisaje y el maestro, adelante pero lejos y abajo (tapan a lo sumo la predela); los que esperan y el que muele, en la
  // loggia de la izquierda y junto al pozo
  const W2 = (q, mira, h = 0) => ({ x: B.x + q.dx, y: B.y + q.dz, ...(h ? { h } : {}), mira: { x: B.x + mira.dx, y: B.y + mira.dz } });
  const panel = u => enRet(u, 0);
  P.puestos = {
    figura: W2(enRet(FIGURA.u, FIGURA.w), panel(0)),
    angel: W2(enRet(Math.max(mitad + 0.1, 0.85), 0.62), panel(mitad * 0.42)),
    dorado: torre ? W2(enRet(torre.u, torre.w), panel(mitad * 0.6), torre.h) : W2(enRet(mitad + 0.32, 0.22), panel(mitad * 0.5)),
    ropaje: tablado ? W2(enRet(-mitad - 0.17, 0.3), panel(-mitad * 0.6), tablado.h) : W2(enRet(-mitad - 0.2, 0.35), panel(-mitad * 0.6)),
    paisaje: W2(enRet(-mitad * 0.45, 0.74), panel(-mitad * 0.4)),
    tabla: W2({ dx: TABLA.dx, dz: TABLA.dz - 0.4 }, TABLA),
    moler: W2({ dx: MOLER.dx - 0.24, dz: MOLER.dz }, MOLER),
    espera: [{ dx: -1.74, dz: -0.92 }, { dx: -1.7, dz: 0.24 }, { dx: -1.3, dz: 0.72 }, { dx: -0.92, dz: 1.44 }].map(q => W2(q, enRet(0, 0.3))),
  };
  return P;
}

/* ================= 95 · LA ESCUELA DE ÁBACO: la sala, la tabla de contar, el banco del cambio, el barril =================
   FUENTES: Villani, Nuova cronica XII, 94 (1338: mil a mil doscientos aprenden el ábaco en seis escuelas); Fibonacci, Liber
   abaci (1202): las cifras de la India; la multiplicación «per gelosia» de los libros de ábaco (Grendler, Schooling in
   Renaissance Italy, 1989); el florín de oro y la balanza de los cambiadores; medir los barriles a ojo, la cuenta que el
   mercader comparte con el que mira un cuadro (Baxandall, Painting and Experience, 1972). Etapas: 0 la sala de la escuela,
   con su piso de arriba, y los bancos · 1 la tabla de contar con las cifras y la gelosia · 2 el banco del cambio: el paño
   verde, la balanza, los florines y el libro de cuentas · 3 el barril en su cuna, con la vara de medir clavada en el
   agujero, y el tonel de pie. */
export function abaco(K, n) {
  const B = A.abaco, P = pieza(B);
  const sala = new THREE.Group(); poner(P, B, sala, -0.25, -0.62);
  const f = 0.62, s = new THREE.Group(); s.scale.setScalar(f); sala.add(s);
  s.add(BG.loggia(K, 3, 0.7, 0.72, 1.2, 0.72, { tondos: true, color: 'amarillo' }));
  [-1, 1].forEach(l => pon(s, K.malla(K.caja(0.08, 1.2, 0.72), matIntonaco(K, 'ocre', 0.72, 1.2), O(0.0025)), l * 1.07, 0.6, -0.36));
  const yT = BG.pisosAltos(K, s, 2.3, 0.8, 1.24, [0.66], 'ocre', { nz: 3, nx: 1, x0: 0, z0: -0.36, vw: 0.18, vh: 0.3, semilla: 3 });
  const t = techo(K, 2.3, 0.8, 0.16, { vuelo: 0.22 }); t.position.set(0, yT, -0.36); s.add(t);
  poner(P, B, banco(K, 0.62, 0.2, 0.13), -0.98, -0.12, Math.PI / 2 - 0.15);
  poner(P, B, banco(K, 0.5, 0.2, 0.13), -0.62, 0.32, Math.PI / 2 - 0.15);
  poner(P, B, pila(K, 2, 6), -0.98, -0.12, 0.2, 0.2);
  P.toc = [{ x: B.x - 0.25, y: B.y - 0.45, k: 'abacoFl' }];
  if (n >= 1) {   // la tabla de contar: las cifras de la India, la multiplicación por gelosia y la regla de tres
    const tb = new THREE.Group(); poner(P, B, tb, 0.78, -0.82, 0.5);
    [-1, 1].forEach(l => tb.add(ubic(caja(K, 0.04, 0.95, 0.04, FL.maderaD), l * 0.37, 0.475, 0)));
    tb.add(ubic(caja(K, 0.78, 0.52, 0.03, FL.madera), 0, 0.62, 0));
    const pz = cartel(K, 'fl-gelosia', 192, 128, pGelosia, 0.74, 0.48); pz.position.set(0, 0.62, 0.017); tb.add(pz);
    tb.add(ubic(caja(K, 0.8, 0.03, 0.06, FL.maderaL), 0, 0.345, 0.02));
    tb.add(ubic(caja(K, 0.86, 0.04, 0.08, FL.maderaD), 0, 0.9, 0));
  }
  if (n >= 2) {   // el banco del cambio: el paño verde, la balanza, los florines apilados, la bolsa y el libro de cuentas
    const bc = mesa(K, 0.62, 0.34, 0.4, { mantel: '#3f6a4a' }); poner(P, B, bc, -1.05, -0.62, Math.PI / 2 - 0.15);
    const ba = new THREE.Group(); ba.position.set(0.12, 0.41, -0.04); bc.add(ba);
    ba.add(ubic(caja(K, 0.1, 0.02, 0.08, FL.maderaD), 0, 0.01, 0)); ba.add(ubic(cil(K, 0.012, 0.014, 0.36, 6, BT.bronce), 0, 0.19, 0)); ba.add(ubic(caja(K, 0.32, 0.014, 0.014, BT.bronce, O(0.001)), 0, 0.37, 0));
    [-1, 1].forEach(l => { [-1, 1].forEach(m => ba.add(ubic(cil(K, 0.003, 0.003, 0.17, 3, BT.bronceD, ST), l * 0.15 + m * 0.025, 0.285, 0, 0, 0, m * 0.15))); ba.add(ubic(cil(K, 0.055, 0.04, 0.018, 10, BT.bronceL), l * 0.15, 0.2 - (l > 0 ? 0.015 : 0), 0)); });
    ba.add(ubic(cil(K, 0.018, 0.018, 0.012, 8, FL.oro, ST), 0.15, 0.2, 0));
    [[-0.18, 0.06, 7], [-0.1, 0.1, 4], [-0.05, 0.02, 9], [0.0, 0.12, 5]].forEach(([x, z, m]) => { for (let i = 0; i < m; i++) bc.add(ubic(cil(K, 0.02, 0.02, 0.006, 8, i % 2 ? FL.oro : FL.oroD, ST), x, 0.418 + i * 0.006, z)); });
    bc.add(ubic(esf(K, 0.05, '#8a5a38', O(0.0012), 0.5), 0.2, 0.44, 0.09)).scale.set(1, 0.8, 1);
    const cu = cartel(K, 'fl-cuentas', 96, 64, pCuentas, 0.2, 0.13); cu.rotation.x = -Math.PI / 2; cu.position.set(-0.12, 0.419, -0.08); bc.add(cu);
    poner(P, B, taburete(K, 0.24), -1.28, -0.22, 0);
    const ar = new THREE.Group(); poner(P, B, ar, -0.62, -0.3, 0.3);   // el arca de los florines, con sus flejes de hierro y el candado
    ar.add(ubic(caja(K, 0.34, 0.2, 0.22, '#7a4a2e'), 0, 0.1, 0)); ar.add(ubic(caja(K, 0.36, 0.06, 0.24, '#6a3e24'), 0, 0.23, 0));
    [-0.1, 0.1].forEach(x => ar.add(ubic(caja(K, 0.025, 0.27, 0.25, BT.hierro, O(0.001)), x, 0.13, 0))); ar.add(ubic(caja(K, 0.05, 0.05, 0.02, BT.hierroL, O(0.001)), 0, 0.17, 0.12));
  }
  if (n >= 3) {   // medir el barril: el tonel tendido en su cuna, con sus aros y la vara de medir metida por el agujero; otro de pie
    const br = new THREE.Group(); poner(P, B, br, -0.92, 0.72, -0.5);
    [-1, 1].forEach(l => br.add(ubic(caja(K, 0.06, 0.12, 0.36, FL.madera), l * 0.2, 0.06, 0)));
    const cuerpo = cil(K, 0.17, 0.17, 0.56, 14, '#a8784a', O(0.003)); cuerpo.rotation.z = Math.PI / 2; cuerpo.position.y = 0.27; br.add(cuerpo);
    [-1, 1].forEach(l => { const ab = cil(K, 0.2, 0.2, 0.2, 14, '#b88a5a', O(0.003)); ab.rotation.z = Math.PI / 2; ab.position.set(l * 0.15, 0.27, 0); br.add(ab); const ta = cil(K, 0.16, 0.16, 0.02, 14, '#8a5f3a', O(0.002)); ta.rotation.z = Math.PI / 2; ta.position.set(l * 0.285, 0.27, 0); br.add(ta); });
    [-0.24, -0.08, 0.08, 0.24].forEach(x => { const ar = K.malla(K.toro(Math.abs(x) > 0.2 ? 0.175 : 0.205, 0.008, Math.PI * 2, 1), BT.hierro, O(0.001)); ar.rotation.y = Math.PI / 2; ar.position.set(x, 0.27, 0); br.add(ar); });
    const vara = cil(K, 0.008, 0.008, 0.72, 5, FL.maderaL, O(0.001)); vara.position.set(0.03, 0.62, 0.02); vara.rotation.set(0, 0, 0.55); br.add(vara);
    for (let i = 0; i < 6; i++) { const m = caja(K, 0.024, 0.01, 0.024, ROJO, ST); m.position.set(0.03 - Math.sin(0.55) * (i * 0.06 - 0.12), 0.62 + Math.cos(0.55) * (i * 0.06 - 0.12), 0.02); br.add(m); }
    const tp = new THREE.Group(); poner(P, B, tp, -1.25, 0.25, 0.3);
    tp.add(ubic(cil(K, 0.13, 0.11, 0.38, 12, '#a8784a', O(0.003)), 0, 0.19, 0)); [0.05, 0.33].forEach(y => tp.add(ubic(K.malla(K.toro(0.12, 0.007, Math.PI * 2, 1), BT.hierro, O(0.001)), 0, y, 0, Math.PI / 2, 0, 0)));
    tp.add(ubic(cil(K, 0.12, 0.12, 0.012, 12, '#8a5f3a', O(0.0015)), 0, 0.385, 0));
  }
  return P;
}

/* ================= 96 · LA PERSPECTIVA: la tablita y el espejo frente al Baptisterio, el velo, el damero, la ciudad ideal =================
   FUENTES: Antonio Manetti, Vita di Filippo Brunelleschi (hacia 1480): la tablita del Baptisterio con su agujero en el punto
   de fuga, mirada por detrás en un espejo (hacia 1415); Alberti, De pictura (1435; la versión toscana de 1436, dedicada a
   Brunelleschi): la construcción legítima del piso en damero y el velo de hilos (II, 31); las tablas de la ciudad ideal
   (Urbino, Baltimore, hacia 1480-1490) (Kemp, The Science of Art, 1990). MIRA HACIA −x: el Baptisterio está a la izquierda.
   Etapas: 0 la tarima con la tablita en su pie y el espejo enfrente, apuntados al Baptisterio, y el banco con la caja de
   la tablita · 1 el velo de Alberti delante de un busto, con la hoja cuadriculada · 2 el piso en damero y el tablero con
   las líneas de fuga · 3 el caballete con la ciudad ideal. */
export function perspectiva(K, n) {
  const B = A.perspectiva, P = pieza(B);
  // la tarima: el que mira se para en (−0,1, −0,15), de espaldas a la cámara, mirando al Baptisterio por el agujero
  poner(P, B, caja(K, 0.85, 0.05, 0.6, FL.serenaL), -0.38, -0.3, 0, 0.0).position.y = 0.025;
  poner(P, B, caja(K, 0.85, 0.02, 0.06, FL.serena, O(0.0015)), -0.38, 0.0, 0, 0.05);
  const tb = new THREE.Group(); poner(P, B, tb, -0.42, -0.24);
  tb.add(ubic(caja(K, 0.12, 0.03, 0.12, FL.maderaD), 0, 0.065, 0)); tb.add(ubic(cil(K, 0.016, 0.02, 0.62, 6, FL.madera), 0, 0.36, 0));
  const tab = new THREE.Group(); tab.position.set(0, 0.74, 0); tb.add(tab);
  tab.add(ubic(caja(K, 0.025, 0.22, 0.22, BT.pioppo), 0, 0, 0));
  const pin = cartel(K, 'fl-baptisterio', 64, 64, pBaptisterio, 0.2, 0.2); pin.rotation.y = -Math.PI / 2; pin.position.x = -0.014; tab.add(pin);   // lo pintado mira al espejo (−x)
  tab.add(ubic(cil(K, 0.012, 0.012, 0.03, 8, FL.hueco, ST), 0.002, 0.01, 0.0, 0, 0, Math.PI / 2));   // el agujero, en el punto de fuga
  const es = new THREE.Group(); poner(P, B, es, -0.8, -0.24);
  es.add(ubic(caja(K, 0.12, 0.03, 0.12, FL.maderaD), 0, 0.065, 0)); es.add(ubic(cil(K, 0.016, 0.02, 0.62, 6, FL.madera), 0, 0.36, 0));
  const ma = new THREE.Group(); ma.position.set(0, 0.74, 0); es.add(ma);
  ma.add(ubic(caja(K, 0.03, 0.26, 0.26, BT.bronce), 0, 0, 0));
  const ref = cartel(K, 'fl-espejo', 64, 64, pEspejo, 0.22, 0.22); ref.rotation.y = Math.PI / 2; ref.position.x = 0.017; ma.add(ref);   // el espejo mira a la tablita (+x)
  // el banco con la caja de la tablita y los pinceles
  poner(P, B, banco(K, 0.5, 0.22, 0.14), -0.42, -0.72, 0.1);
  const cj = new THREE.Group(); poner(P, B, cj, -0.32, -0.72, 0.4, 0.22); cj.add(ubic(caja(K, 0.2, 0.06, 0.14, FL.maderaD), 0, 0.03, 0)); cj.add(ubic(caja(K, 0.19, 0.012, 0.13, BT.pioppoL, O(0.001)), 0, 0.066, 0));
  for (let i = 0; i < 4; i++) cj.add(ubic(cil(K, 0.004, 0.004, 0.12, 4, FL.maderaL, ST), -0.06 + i * 0.03, 0.08, 0, Math.PI / 2, 0, 0));
  P.toc = [{ x: B.x - 0.42, y: B.y - 0.24, k: 'perspectivaFl' }];
  if (n >= 1) {   // el velo de Alberti: el marco con la cuadrícula de hilos delante de un busto en su columna, y la hoja cuadriculada
    const ve = new THREE.Group(); poner(P, B, ve, 0.18, -0.86, Math.PI / 4);
    ve.add(ubic(caja(K, 0.14, 0.03, 0.14, FL.maderaD), 0, 0.015, 0)); ve.add(ubic(cil(K, 0.016, 0.02, 0.36, 6, FL.madera), 0, 0.2, 0));
    const lado = 0.46, y0 = 0.38;
    [[0, y0, lado + 0.04, 0.03], [0, y0 + lado, lado + 0.04, 0.03]].forEach(([x, y, w, h]) => ve.add(ubic(caja(K, w, h, 0.03, FL.madera, O(0.0015)), x, y, 0)));
    [-1, 1].forEach(l => ve.add(ubic(caja(K, 0.03, lado, 0.03, FL.madera, O(0.0015)), l * lado / 2, y0 + lado / 2, 0)));
    const tul = new THREE.Mesh(propia(new THREE.PlaneGeometry(lado, lado)), matVelo(K)); tul.position.set(0, y0 + lado / 2, 0); tul.userData.vivo = true; ve.add(tul);
    const co = new THREE.Group(); poner(P, B, co, -0.12, -1.18, Math.PI / 4);
    co.add(ubic(K.malla(K.cilindro(0.07, 0.08, 0.5, 10), matSerena(K, 0.4, 0.5), O(0.002)), 0, 0.25, 0)); co.add(ubic(caja(K, 0.18, 0.04, 0.18, FL.serenaL), 0, 0.52, 0));
    const bu = esc(BG.busto(K, FL.marmol, FL.marmolD), 2.6); bu.position.y = 0.54; co.add(bu);
    const me = mesa(K, 0.4, 0.26, 0.36); poner(P, B, me, 0.6, -0.55, Math.PI / 4 - 0.3);
    const hj = cartel(K, 'fl-cuadricula', 64, 64, pCuadricula, 0.22, 0.22); hj.rotation.x = -Math.PI / 2; hj.position.set(0, 0.368, 0); me.add(hj);
  }
  if (n >= 2) {   // la construcción legítima: el piso en damero de mármol, y el tablero con las líneas que van al punto de fuga
    const dm = new THREE.Group(); poner(P, B, dm, 0.15, 0.25, 0);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) dm.add(ubic(caja(K, 0.19, 0.014, 0.19, (i + j) % 2 ? '#3a4a46' : FL.marmol, ST), (i - 2.5) * 0.19, 0.007, (j - 2) * 0.19));
    dm.add(ubic(caja(K, 1.18, 0.012, 0.98, FL.serena, ST), 0, 0.004, 0));
    const cb = caballete(K, matTex(K, 'fl-damero', textura('fl-damero', 160, 112, pDamero)), 0.62, 0.44, 0.32); poner(P, B, cb, -0.68, 0.55, Math.PI / 4 + 0.15);
  }
  if (n >= 3) {   // la ciudad ideal: el caballete grande con la vista de la plaza, el templo redondo y los palacios
    const ci = caballete(K, matTex(K, 'fl-ciudad', textura('fl-ciudad', 240, 96, pCiudad)), 0.82, 0.34, 0.42); poner(P, B, ci, 0.62, -1.08, Math.PI / 4 - 0.2);
    poner(P, B, taburete(K, 0.24), 0.82, -0.72, 0);
    const re = new THREE.Group(); poner(P, B, re, 0.82, -0.72, 0.6, 0.24);   // la escuadra y el compás sobre el taburete
    re.add(ubic(caja(K, 0.12, 0.008, 0.015, BT.hierroL, ST), 0, 0.005, 0)); re.add(ubic(caja(K, 0.015, 0.008, 0.12, BT.hierroL, ST), -0.055, 0.005, 0.05));
  }
  return P;
}

/* ================= 97 · LOS STUDIA HUMANITATIS: el pórtico de lectura, Quintiliano, la Casa Giocosa, el jardín de los antiguos =================
   FUENTES: Poggio Bracciolini, carta a Guarino (1416): la Institutio oratoria entera en Sankt Gallen; Bruni, De studiis et
   litteris (hacia 1424); Vittorino da Feltre y la Casa Giocosa de Mantua (1423): la pelota, la carrera, el salto, el tiro
   (Woodward, Vittorino da Feltre and Other Humanist Educators, 1897; Grafton y Jardine, From Humanism to the Humanities,
   1986); los bustos de los antiguos en los jardines de los humanistas (el de San Marco de los Médici). Etapas: 0 el pórtico
   de lectura con su banco, el atril y los códices · 1 el estante de los manuscritos y la Institutio de Quintiliano abierta en
   su pupitre · 2 el patio de juego de la Casa Giocosa: el cerco, la pelota de cuero, la cuerda en su palo, el blanco del
   arco · 3 el jardín: los bustos de los antiguos en sus hermas, el laurel y el seto de boj. */
export function studia(K, n) {
  const B = A.studia, P = pieza(B);
  poner(P, B, portico(K, 2, 0.7, { color: 'rosa', muro: 'rosa' }), -0.45, -0.82);
  poner(P, B, banco(K, 0.7, 0.2, 0.14), -0.45, -0.52, 0);
  poner(P, B, pila(K, 3, 1), -0.62, -0.52, 0.3, 0.2);
  poner(P, B, atril(K, matTex(K, 'fl-libroarte', textura('fl-libroarte', 128, 84, pLibro)), 0.46, 0.26), 0.12, -0.5, Math.PI / 4);
  P.toc = [{ x: B.x - 0.2, y: B.y - 0.5, k: 'studiaFl' }];
  if (n >= 1) {   // los manuscritos: el estante con los códices tendidos y la Institutio de Quintiliano abierta en su pupitre
    const et = new THREE.Group(); poner(P, B, et, 0.2, -1.08, -0.45);
    et.add(ubic(caja(K, 0.44, 0.78, 0.18, FL.maderaD), 0, 0.39, -0.02));
    [0.12, 0.34, 0.56].forEach((y, f) => { et.add(ubic(caja(K, 0.4, 0.016, 0.16, FL.madera, O(0.001)), 0, y, 0.01)); const pl = pila(K, 2 + f % 2, f + 5, 0.15, 0.12); pl.position.set(-0.08, y + 0.008, 0.02); et.add(pl); const p2 = pila(K, 2, f + 9, 0.12, 0.12); p2.position.set(0.11, y + 0.008, 0.02); et.add(p2); });
    et.add(ubic(caja(K, 0.48, 0.04, 0.2, FL.maderaL), 0, 0.8, -0.02));
    const pu = new THREE.Group(); poner(P, B, pu, -1.05, -0.38, Math.PI / 4 + 0.2);
    pu.add(mesa(K, 0.38, 0.26, 0.4));
    const tp = new THREE.Group(); tp.position.set(0, 0.41, 0); tp.rotation.x = -0.35; pu.add(tp);
    tp.add(ubic(caja(K, 0.36, 0.02, 0.24, FL.maderaL), 0, 0.01, 0));
    const ql = cartel(K, 'fl-quintiliano', 128, 84, pQuintiliano, 0.32, 0.2); ql.rotation.x = -Math.PI / 2; ql.position.y = 0.024; tp.add(ql);
    pu.add(ubic(cil(K, 0.004, 0.004, 0.3, 3, BT.hierro, ST), 0.16, 0.36, 0.1, 0.4, 0, 0));   // la cadena del libro
  }
  if (n >= 2) {   // la Casa Giocosa: el cerco del patio de juego, la pelota de cuero, la cuerda colgada de su palo y el blanco del arco
    const pj = new THREE.Group(); poner(P, B, pj, -1.12, 0.38, 0);
    const W = 0.72, D = 0.9;
    pj.add(ubic(caja(K, W, 0.008, D, '#e0cfa2', ST), 0, 0.004, 0));
    for (let i = 0; i <= 4; i++) [-1, 1].forEach(l => { pj.add(ubic(caja(K, 0.022, 0.16, 0.022, FL.madera, O(0.001)), -W / 2 + i * W / 4, 0.08, l * D / 2)); if (i < 4) pj.add(ubic(caja(K, W / 4, 0.016, 0.014, FL.maderaL, O(0.001)), -W / 2 + (i + 0.5) * W / 4, 0.12, l * D / 2)); });
    for (let i = 0; i <= 4; i++) pj.add(ubic(caja(K, 0.022, 0.16, 0.022, FL.madera, O(0.001)), -W / 2, 0.08, -D / 2 + i * D / 4));
    const po = new THREE.Group(); po.position.set(-0.22, 0, -0.22); pj.add(po);
    po.add(ubic(caja(K, 0.04, 0.82, 0.04, FL.maderaD), 0, 0.41, 0)); po.add(ubic(caja(K, 0.34, 0.04, 0.04, FL.maderaD), 0.15, 0.8, 0));
    po.add(ubic(cil(K, 0.008, 0.008, 0.5, 4, '#c8b080', O(0.0008)), 0.28, 0.54, 0)); po.add(ubic(esf(K, 0.025, '#c8b080', O(0.0008), 0.4), 0.28, 0.28, 0));
    const pe = esf(K, 0.07, '#8a5a38', O(0.0015), 0.6); pe.position.set(0.08, 0.07, 0.12); pj.add(pe);
    [0, 1.57].forEach(a => { const c = K.malla(K.toro(0.071, 0.004, Math.PI * 2, 1), '#5a3420', ST); c.position.copy(pe.position); c.rotation.set(a, 0.4, 0); pj.add(c); });
    const bl = new THREE.Group(); bl.position.set(0.14, 0, 0.28); bl.rotation.y = Math.PI / 4 - 0.3; pj.add(bl);
    [[-1, 0.06], [1, 0.06], [0, -0.1]].forEach(([l, z]) => { const p = caja(K, 0.022, 0.5, 0.022, FL.madera, O(0.001)); p.position.set(l * 0.1, 0.24, z); p.rotation.set(z < 0 ? -0.3 : 0.08, 0, -l * 0.15); bl.add(p); });
    bl.add(ubic(cil(K, 0.17, 0.17, 0.07, 14, '#d9c48a', O(0.002)), 0, 0.42, 0.06, Math.PI / 2 - 0.15, 0, 0));
    const an = cartel(K, 'fl-blanco', 64, 64, pBlanco, 0.32, 0.32); an.position.set(0, 0.425, 0.1); an.rotation.x = -0.15; bl.add(an);
    pj.add(ubic(cil(K, 0.006, 0.006, 0.5, 4, '#5a3420', ST), -0.05, 0.03, 0.3, 0, 0.6, Math.PI / 2));   // el arco en el suelo
  }
  if (n >= 3) {   // el jardín de los antiguos: dos hermas con sus bustos, el laurel y el seto de boj
    poner(P, B, herma(K, 0.52), 0.2, -0.79, -0.5); poner(P, B, herma(K, 0.56, FL.marmolD), 0.3, -1.42, -0.8);
    poner(P, B, laurel(K, 1.2), -1.25, -0.78);
    for (let i = 0; i < 4; i++) poner(P, B, esf(K, 0.1, i % 2 ? '#3f6a3e' : '#4a7646', O(0.002), 0.5), -1.6 + i * 0.12, -0.42 + i * 0.13, 0, 0.06).scale.set(1, 0.75, 0.8);
  }
  return P;
}

/* ================= 98 · LA ACADEMIA DEL DIBUJO: la sala de dibujar, el yeso antiguo, el esqueleto y los cartones, el estandarte =================
   FUENTES: la Accademia delle Arti del Disegno de Vasari y Cosimo I (1563), con Miguel Ángel, que vivía en Roma, de cabeza;
   el emblema de las tres coronas entrelazadas (la pintura, la escultura y la arquitectura) y su lema, «levan di terra al ciel
   nostr'intelletto»; el dibujo de los yesos antiguos y la anatomía (Pevsner, Academies of Art, 1940; Barzman, The Florentine
   Academy and the Early Modern State, 2000). Nada de desnudos vivos: se dibujaban los yesos. Etapas: 0 la sala de dibujar
   con sus bancos y tableros · 1 el yeso de una estatua antigua, de toga, sobre su peana · 2 el esqueleto en su horca y los
   cartones colgados · 3 el estandarte de las tres coronas y el sitial vacío de Miguel Ángel en su tarima. */
function estatua(K) {   // el vaciado de yeso de un orador romano de toga (como el Arringatore): de pie, el brazo alzado
  const g = new THREE.Group(), Y = '#f1ece2', YD = '#ddd6c8';
  g.add(ubic(cil(K, 0.11, 0.13, 0.32, 12, Y, O(0.002)), 0, 0.16, 0));
  for (let i = 0; i < 5; i++) g.add(ubic(cil(K, 0.018, 0.024, 0.3, 5, YD, O(0.001)), Math.sin(i * 1.1 - 2.2) * 0.11, 0.16, Math.cos(i * 1.1 - 2.2) * 0.11 + 0.01));
  g.add(ubic(cil(K, 0.085, 0.11, 0.24, 12, Y, O(0.002)), 0, 0.44, 0));
  g.add(ubic(caja(K, 0.07, 0.28, 0.06, YD, O(0.0015)), -0.07, 0.42, 0.06, 0.2, 0, 0.35));   // la toga cruzada
  g.add(ubic(cil(K, 0.03, 0.035, 0.05, 8, Y, O(0.001)), 0, 0.58, 0)); g.add(ubic(esf(K, 0.06, Y, O(0.0015), 0.6), 0, 0.65, 0.005));
  const br = new THREE.Group(); br.position.set(0.1, 0.52, 0); br.rotation.set(-1.2, 0, -0.5); g.add(br); br.add(ubic(cil(K, 0.022, 0.026, 0.2, 6, Y, O(0.001)), 0, -0.1, 0));
  return g;
}
function esqueleto(K) {   // el esqueleto colgado de su horca, para la anatomía
  const g = new THREE.Group(), H = '#efe6d2', M = (geo) => K.malla(geo, H, O(0.0012));
  g.add(ubic(caja(K, 0.22, 0.03, 0.16, FL.maderaD), 0, 0.015, -0.1)); g.add(ubic(caja(K, 0.035, 0.98, 0.035, FL.madera), 0, 0.49, -0.12)); g.add(ubic(caja(K, 0.035, 0.035, 0.16, FL.madera), 0, 0.96, -0.05));
  g.add(ubic(cil(K, 0.004, 0.004, 0.06, 3, '#5a4a3a', ST), 0, 0.92, 0.02));
  g.add(ubic(M(K.esfera(0.055, 0.6)), 0, 0.84, 0.02)); g.add(ubic(caja(K, 0.06, 0.03, 0.05, H, O(0.0012)), 0, 0.79, 0.03));
  g.add(ubic(M(K.cilindro(0.01, 0.01, 0.34, 5)), 0, 0.6, 0.0));
  for (let i = 0; i < 5; i++) { const c = M(K.toro(0.06 - i * 0.004, 0.007, Math.PI * 1.5, 0.6)); c.rotation.set(Math.PI / 2, 0, Math.PI * 0.75); c.position.set(0, 0.73 - i * 0.04, 0.01); g.add(c); }
  g.add(ubic(caja(K, 0.12, 0.05, 0.05, H, O(0.0012)), 0, 0.43, 0));
  [-1, 1].forEach(l => { g.add(ubic(M(K.cilindro(0.008, 0.008, 0.24, 4)), l * 0.085, 0.63, 0.0, 0, 0, l * 0.12)); g.add(ubic(M(K.cilindro(0.007, 0.007, 0.2, 4)), l * 0.11, 0.42, 0.02, -0.2, 0, l * 0.05)); g.add(ubic(M(K.cilindro(0.009, 0.009, 0.24, 4)), l * 0.04, 0.29, 0.0)); g.add(ubic(M(K.cilindro(0.008, 0.008, 0.22, 4)), l * 0.045, 0.07, 0.0)); });
  return g;
}
export function academia(K, n) {
  const B = A.academia, P = pieza(B);
  poner(P, B, portico(K, 3, 0.7, { color: 'blanco', muro: 'amarillo' }), -0.52, -0.78);
  [[-1.18, -0.3, 0.2], [-0.82, -0.1, 0.05], [-1.0, 0.25, 0.3]].forEach(([dx, dz, ry]) => {
    const b = new THREE.Group(); poner(P, B, b, dx, dz, Math.PI / 4 + ry);
    b.add(banco(K, 0.36, 0.2, 0.14)); const t = new THREE.Group(); t.position.set(0, 0.22, 0.1); t.rotation.x = -0.5; b.add(t);
    t.add(ubic(caja(K, 0.3, 0.02, 0.22, BT.pioppo), 0, 0, 0)); t.add(ubic(caja(K, 0.26, 0.004, 0.19, '#e8d9b8', ST), 0, 0.012, 0));
  });
  P.toc = [{ x: B.x - 0.52, y: B.y - 0.6, k: 'academiaFl' }];
  if (n >= 1) {   // el yeso de una estatua antigua sobre su peana, para que lo dibujen
    const pe = new THREE.Group(); poner(P, B, pe, 0.2, -0.42, Math.PI / 4 + 0.4);
    pe.add(ubic(K.malla(K.caja(0.26, 0.3, 0.26), matSerena(K, 0.26, 0.3), O(0.002)), 0, 0.15, 0)); pe.add(ubic(caja(K, 0.3, 0.035, 0.3, FL.serenaL), 0, 0.31, 0)); pe.add(ubic(caja(K, 0.3, 0.035, 0.3, FL.serenaL), 0, 0.017, 0));
    const es = estatua(K); es.position.y = 0.33; es.scale.setScalar(1.05); pe.add(es);
  }
  if (n >= 2) {   // la anatomía: el esqueleto en su horca y los cartones a la sanguina, colgados de su bastidor
    poner(P, B, esqueleto(K), -1.42, 0.28, Math.PI / 4 + 0.3);
    const ca = new THREE.Group(); poner(P, B, ca, 0.68, -0.6, -0.7);
    [-1, 1].forEach(l => ca.add(ubic(caja(K, 0.035, 0.92, 0.035, FL.maderaD), l * 0.32, 0.46, 0))); ca.add(ubic(caja(K, 0.7, 0.035, 0.035, FL.maderaD), 0, 0.9, 0));
    [[-0.16, 0.6, 0.05], [0.16, 0.56, -0.04]].forEach(([x, y, r], i) => { const c = cartel(K, 'fl-carton', 96, 80, pCarton, 0.3, 0.42); c.position.set(x, y, 0.025 + i * 0.004); c.rotation.z = r; ca.add(c); });
    ca.add(ubic(caja(K, 0.66, 0.5, 0.012, '#c9b48a', O(0.001)), 0, 0.6, 0.012));
  }
  if (n >= 3) {   // el estandarte de las tres coronas y el sitial vacío de Miguel Ángel (vivía en Roma) en su tarima, con su paño de honor
    const et = new THREE.Group(); poner(P, B, et, -1.38, -0.62, Math.PI / 4);
    et.add(ubic(caja(K, 0.16, 0.08, 0.16, FL.serena), 0, 0.04, 0)); et.add(ubic(cil(K, 0.016, 0.02, 1.42, 6, FL.maderaD), 0, 0.71, 0)); et.add(ubic(caja(K, 0.46, 0.022, 0.022, FL.maderaD, O(0.001)), 0, 1.36, 0.02));
    et.add(ubic(esf(K, 0.03, FL.oro, O(0.001), 0.45), 0, 1.44, 0));
    const ba = cartel(K, 'fl-coronas', 96, 128, pCoronas, 0.42, 0.56); ba.position.set(0, 1.07, 0.035); et.add(ba);
    et.add(ubic(caja(K, 0.44, 0.58, 0.01, '#2f4f8f', O(0.001)), 0, 1.07, 0.028));
    const si = new THREE.Group(); poner(P, B, si, -0.38, -0.3, Math.PI / 4);
    si.add(ubic(caja(K, 0.56, 0.05, 0.46, FL.serena), 0, 0.025, 0)); si.add(ubic(caja(K, 0.44, 0.05, 0.36, FL.serenaL), 0, 0.075, -0.03));
    const ch = new THREE.Group(); ch.position.set(0, 0.1, -0.05); si.add(ch);
    ch.add(ubic(caja(K, 0.3, 0.04, 0.26, FL.maderaD), 0, 0.2, 0)); ch.add(ubic(caja(K, 0.3, 0.6, 0.04, FL.maderaD), 0, 0.52, -0.12)); ch.add(ubic(caja(K, 0.34, 0.05, 0.06, FL.oroD, O(0.0015)), 0, 0.84, -0.12));
    [-1, 1].forEach(l => { ch.add(ubic(caja(K, 0.04, 0.2, 0.04, FL.maderaD, O(0.0015)), l * 0.13, 0.1, 0.1)); ch.add(ubic(caja(K, 0.04, 0.2, 0.22, FL.madera, O(0.0015)), l * 0.15, 0.32, 0.0)); ch.add(ubic(esf(K, 0.03, FL.oro, O(0.001), 0.4), l * 0.15, 0.88, -0.12)); });
    ch.add(ubic(caja(K, 0.24, 0.035, 0.2, '#a8322c', O(0.0012)), 0, 0.235, 0.01));
    ch.add(ubic(caja(K, 0.22, 0.4, 0.008, '#a8322c', O(0.001)), 0, 0.52, -0.095));
  }
  return P;
}

/* LAS PIEZAS: con su índice de saber (la auditoría de etapas de juego3d/qa.html) */
export const PIEZAS = [
  { id: 'libro', i: 93, crear: libro },
  { id: 'bottega', i: 94, crear: bottega },
  { id: 'abaco', i: 95, crear: abaco },
  { id: 'perspectiva', i: 96, crear: perspectiva },
  { id: 'studia', i: 97, crear: studia },
  { id: 'academia', i: 98, crear: academia },
];

/* dónde se para cada uno (epoca16 los usa): el maestro de cada pieza, delante de ella; el de la bottega es el que pinta la
   figura principal (P.puestos.figura); la puerta de la botica, donde se compra el pigmento; el lugar de Vittorino. El de la
   perspectiva trae a qué mira (el Baptisterio): se para de espaldas a la cámara, mirando por el agujero de la tablita */
export const SITIOS = {
  libro: { x: A.libro.x + 0.2, y: A.libro.y + 0.06 },
  bottega: { x: A.bottega.x + enRet(FIGURA.u, FIGURA.w).dx, y: A.bottega.y + enRet(FIGURA.u, FIGURA.w).dz },
  abaco: { x: A.abaco.x + 0.18, y: A.abaco.y + 0.12 },
  perspectiva: { x: A.perspectiva.x - 0.18, y: A.perspectiva.y - 0.22, mira: { x: L.HEROE.x, y: 9.9 } },
  studia: { x: A.studia.x + 0.08, y: A.studia.y + 0.15 },
  academia: { x: A.academia.x + 0.18, y: A.academia.y + 0.12 },
  botica: { x: L.HOGARES[3][0], y: L.HOGARES[3][1] },
  vittorino: { x: L.LUGAR_VITTORINO.x, y: L.LUGAR_VITTORINO.y },
};

/* ---------- LA GENTE DE FLORENCIA HACIA 1470 ----------
   Los ciudadanos: el lucco (la toga larga, roja o morada para los de los gremios mayores) y el cappuccio con su mazzocchio,
   o el bonete; los del taller, la ropa corta (el farsetto y las calze de colores) con el delantal; las mujeres, la gamurra
   de color con la camicia blanca asomando, el pelo recogido o el velo (Frick, Dressing Renaissance Florence, 2002). */
const FARSETTO = ['#b0473a', '#3f5f8f', '#5f7a4a', '#c9a24a', '#7a4a6a', '#a8643a', '#4f7a8a'];
const CALZE = ['#c0392b', '#2f4f7f', '#e8dcc0', '#4a5a3a', '#8a3a34', '#2e2826', '#c9a24a'];
const DELANTAL = ['#d9c9a6', '#cbb48a', '#bfa47a', '#d6c8b0'];
/* los aprendices de la bottega: muchachos de 12 a 18 (los más chicos, de edad 'nino'), de ropa corta y delantal del taller */
export function aprendiz(k, extra = {}) {
  return { edad: k % 3 === 2 ? 'adulto' : 'nino', piel: [0, 1, 0, 2, 1][k % 5], pelo: ['corto', 'revuelto', 'corto', 'melena', 'revuelto'][k % 5], colorPelo: ['#4a3426', '#6a4a30', '#2e2420', '#8a6a40', '#3a2a1e', '#a8783a'][k % 6],
    ropa: 'corta', colorRopa: FARSETTO[k % FARSETTO.length], pantalon: CALZE[(k * 3 + 2) % CALZE.length], delantal: DELANTAL[k % DELANTAL.length], bonete: k % 4 === 1 ? '#5a3a2a' : undefined, sinFlecos: true, ...extra };
}
/* la gente de la ciudad: mercaderes de lucco y cappuccio, mujeres de gamurra y velo o el pelo recogido, artesanos de ropa corta */
export function vecino(i, extra = {}) {
  const k = i % 6;
  if (k === 0 || k === 3) return { piel: [0, 1][i % 2], pelo: 'corto', colorPelo: ['#4a3426', '#2e2420', '#8a7a6a'][i % 3], ropa: 'tunica', colorRopa: [FL.lucco, '#6a2a4a', FL.luccoD, '#2e2826'][i % 4], orla: FL.luccoD, cappuccio: [FL.luccoD, '#2e2826', '#5a2420'][i % 3], sinFlecos: true, ...extra };
  if (k === 1 || k === 4) return { piel: [0, 1, 0][i % 3], pelo: ['moño', 'trenza'][i % 2], colorPelo: ['#6a4a30', '#c9a060', '#3a2a1e'][i % 3], ropa: 'tunica', colorRopa: ['#3f6a5a', '#9a3a4a', '#4f5f8f', '#b07a3a'][i % 4], orla: '#f1ece0', chal: ['#f1ece0', '#e8dcc0'][i % 2], velo: i % 4 === 1 ? '#f4efe4' : undefined, sinFlecos: true, ...extra };
  return { piel: [1, 0, 2][i % 3], pelo: ['corto', 'revuelto'][i % 2], colorPelo: '#3a2a1e', ropa: 'corta', colorRopa: ['#6a5a44', '#4f5f6a', '#8a6a3a'][i % 3], pantalon: ['#5a4a3a', '#3a3a4a', '#7a3a30'][i % 3], bonete: ['#3a3230', '#5a3a2a', undefined][i % 3], sinFlecos: true, ...extra };
}
/* los maestros (LEX().nombres de Florencia): Andrea del Verrocchio (el bonete negro, el delantal sobre la ropa oscura),
   Domenico Ghirlandaio (joven, de melena y lucco rojo), fra Filippo Lippi (carmelita: el hábito pardo oscuro, la tonsura),
   Neri di Bicci (lucco azul oscuro y cappuccio rojo), Antonio del Pollaiuolo (orfebre: ropa corta y delantal de cuero) y el
   maestro de la bottega de la esquina */
export const MAESTROS = [
  { piel: 0, pelo: 'corto', colorPelo: '#3a2a20', ropa: 'tunica', colorRopa: '#3a3236', orla: '#2a2426', bonete: '#2a2426', delantal: '#c9b896', sinFlecos: true },
  { piel: 0, pelo: 'melena', colorPelo: '#4a3020', ropa: 'tunica', colorRopa: FL.lucco, orla: FL.luccoD, cappuccio: FL.luccoD, sinFlecos: true },
  { piel: 1, pelo: 'corto', colorPelo: '#8a7a6a', tonsura: 'ancha', ropa: 'tunica', colorRopa: '#4a3a2e', orla: '#3a2c22', capucha: '#3a2c22', sinFlecos: true },
  { piel: 0, pelo: 'corto', colorPelo: '#7a6a5a', ropa: 'tunica', colorRopa: '#3f4a5e', orla: '#2a3242', cappuccio: '#6a2420', sinFlecos: true },
  { piel: 1, pelo: 'corto', colorPelo: '#2e2420', ropa: 'corta', colorRopa: '#8a3a2a', pantalon: '#3a3a4a', delantal: '#8a5a38', bonete: '#2e2826', sinFlecos: true },
  { piel: 2, pelo: 'revuelto', colorPelo: '#3a2a1e', ropa: 'corta', colorRopa: '#6a5a44', pantalon: '#5a4a3a', delantal: '#d9c9a6', bonete: '#5a3a2a', sinFlecos: true },
];
/* Vittorino da Feltre: bajito, la túnica oscura y sencilla, el gorro alto y redondo de la medalla de Pisanello (hacia 1446) */
export const VITTORINO = { edad: 'anciana', piel: 0, pelo: 'corto', colorPelo: '#b8b0a4', ropa: 'tunica', colorRopa: '#2e2a2c', orla: '#1e1a1c', gorroAlto: '#2a2426', sinFlecos: true };
/* Plautilla Nelli: monja dominica de Santa Catalina de Siena: el hábito blanco, la capa y el velo negros, la toca blanca */
export const PLAUTILLA = { piel: 0, pelo: 'corto', colorPelo: '#3a2a20', ropa: 'tunica', colorRopa: '#f1ece0', orla: '#e2dccf', velo: '#24201f', toca: '#f8f5ee', capa: '#24201f', sinFlecos: true };
/* el secreto: Cosimo viejo (1463), de lucco morado oscuro y cappuccio; Marsilio Ficino, de treinta años, de túnica de clérigo */
export const COSIMO = { edad: 'anciana', piel: 0, pelo: 'corto', colorPelo: '#c8c0b4', ropa: 'tunica', colorRopa: '#5a2420', orla: '#3e1814', cappuccio: '#6a2a24', sinFlecos: true };
export const FICINO = { piel: 0, pelo: 'revuelto', colorPelo: '#a8703a', ropa: 'tunica', colorRopa: '#26222a', orla: '#1a171e', bonete: '#26222a', sinFlecos: true };
/* el speziale, el boticario que vende los colores: la ropa larga verde oscura, el delantal blanco, el bonete y la barba */
export const SPEZIALE = { piel: 1, pelo: 'corto', colorPelo: '#5a4a3a', barba: '#5a4a3a', ropa: 'tunica', colorRopa: '#2f4a3e', orla: '#22362c', delantal: '#efe8d8', bonete: '#2a3a32', sinFlecos: true };
