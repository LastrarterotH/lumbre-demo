/* ============================================================
   florencia/cupula · fila 1 de la hoja: EL HÉROE (docs/era16-plan.md)
   Santa Maria del Fiore hacia 1470, a 25 m por baldosa y con las medidas reales:
   - la cúpula de Brunelleschi (1420-1436): octogonal, de 54,8 m de esquina a esquina afuera, con el perfil APUNTADO de
     quinto agudo (el radio de cada nervio es 4/5 de la luz entre esquinas, el centro del arco del otro lado del eje: no
     es una media esfera), de 55 m (el arranque) a 91,7 m (el anillo de la linterna); los ocho paños de teja (cloister
     vault: cada corte horizontal es un octógono) y los ocho nervios de mármol blanco con su grosor; los lucernarios;
   - el tambor (13 m) con sus ocho óculos y, arriba, la faja en bruto donde iría el balcón (el ballatoio de Baccio
     d'Agnolo es de 1507-1515 y quedó en un solo lado: en 1470 no había ninguno);
   - la linterna de mármol (1446-1461, 21 m): el cuerpo octogonal con sus ventanas, los ocho contrafuertes con volutas,
     el cono y su remate (la bola de Verrocchio sube el 27 de mayo de 1471: `bola` la pone);
   - las tres tribunas poligonales con sus semicúpulas, y las cuatro tribune morte de Brunelleschi (1439-1445) en las
     caras diagonales del octógono; la nave de cuatro tramos con el revestimiento de mármol blanco, verde de Prato y
     rojo, sus ventanas góticas, sus portales y los óculos del claristorio; la fachada de Arnolfo, revestida solo abajo;
   - el campanile de Giotto (1334-1359): 84,7 m, 14,45 m de lado, los hexágonos y los rombos, los nichos con estatuas,
     las ventanas que se abren hacia arriba y la cornisa sin aguja;
   - el Baptisterio de San Giovanni: octogonal (25,6 m), blanco y verde, la scarsella, el techo piramidal, la linterna,
     las tres puertas (la del Paraíso dorada, entre las columnas de pórfido) y las esquinas listadas.
   Las piezas, con el frente a +z: el Duomo con la fachada a +z (el sur a +x, como se ve desde el suroeste), el
   campanile con su cara oeste a +z, el Baptisterio con la Puerta del Paraíso (el este) a +z.
   ============================================================ */
import * as THREE from 'three';
import { FL, pon, caja, propia, textura, r2, O, h3, matRep, matIntonaco, matLastrico, matCoppiCaja, techo, casa, ventana, formaArco, conPiso, conOrillas, persona } from './comun.js';
import { gente, viga } from '../kaifeng/monumentos.js';

export const FILA = { titulo: '1 · La cúpula', sub: 'el héroe que domina el tablero, en el tercio del fondo; las tres a la misma escala, con proporciones reales y un florentino al lado', clase: 'ancha' };
export const ESCALA = { duomo: 25, tejados: 25, grua: 25 };   // metros por baldosa
const ESC = 25, M = v => v / ESC, RM = v => r2(v / ESC);

const CU = {
  bianco: '#f4f0e6', biancoL: '#fbf8f1', biancoD: '#e2dbcc', biancoS: '#cfc6b3',          // el mármol de Carrara
  verde: '#4d7560', verdeD: '#355445', verdeL: '#6e937c',                               // el verde de Prato (serpentina)
  rosa: '#dba597', rosaD: '#c4877a', rosaL: '#ebc3b6',                                  // el rojo de Maremma
  vetro: '#4b5568', vitral: '#5a5f86', porfido: '#7e3a44', hueco: FL.hueco,
};

/* ---------- las texturas (cada una, una cara entera de su muro) ---------- */
const tinta = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const bordo = (g, x, y, w, h, lw, c) => { g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw); };
const rombo = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx + rx, cy); g.lineTo(cx, cy + ry); g.lineTo(cx - rx, cy); g.closePath(); g.fill(); };
const fondo = (g, w, h, s = 1, base = CU.bianco) => {
  tinta(g, 0, 0, w, h, base);
  for (let i = 0; i < 7; i++) tinta(g, h3(i, s, 5) * w, h3(i, s, 6) * h, 10 + h3(i, s, 7) * 22, 6 + h3(i, s, 8) * 12, 'rgba(214,205,186,.32)');
  for (let i = 0; i < 30; i++) tinta(g, h3(i, s) * w, h3(s, i) * h, 4 + h3(i, s, 2) * 14, 1 + h3(i, s, 3) * 1.4, i % 3 ? 'rgba(255,255,255,.45)' : 'rgba(150,140,118,.14)');
};
const specchio = (g, x, y, w, h, s = 1) => { tinta(g, x, y, w, h, [CU.rosa, CU.rosaL, CU.rosaD][Math.floor(h3(x, y, s) * 3)]); bordo(g, x, y, w, h, 2, CU.verde); };
const T = (k, w, h, f) => () => textura(k, w, h, f, { repetir: true });

/* el flanco de la nave y de las tribunas: un tramo (22 m × 26 m) */
const texFianco = T('cu-fianco', 128, 128, (g, w, h) => {
  fondo(g, w, h, 1);
  tinta(g, 0, 112, w, 16, CU.biancoD); tinta(g, 0, 111, w, 3, CU.verde); tinta(g, 0, 121, w, 2, CU.verde);   // el zócalo
  tinta(g, 0, 0, 10, 112, CU.verde); tinta(g, 3, 5, 4, 103, CU.biancoL);                                      // la lesena del borde
  for (const x of [16, 72]) { bordo(g, x, 86, 50, 23, 3, CU.verde); specchio(g, x + 8, 91, 34, 13, 2); }       // abajo, los espejos con el rojo
  for (const x of [16, 100]) { bordo(g, x, 30, 22, 52, 3, CU.verde); rombo(g, x + 11, 56, 6, 14, CU.rosa); }   // al lado de la ventana
  bordo(g, 44, 28, 50, 56, 2, CU.verdeL);
  tinta(g, 0, 22, w, 3, CU.verde); g.strokeStyle = CU.verde; g.lineWidth = 2;                                 // la cornisa de arquillos
  for (let x = 2; x < w; x += 10) { g.beginPath(); g.arc(x + 4, 19, 4, Math.PI, 0); g.stroke(); }
  tinta(g, 0, 0, w, 6, CU.biancoD);
});
const texCleri = T('cu-cleri', 128, 64, (g, w, h) => {
  fondo(g, w, h, 2); tinta(g, 0, 0, 7, h, CU.verde); tinta(g, 2, 4, 3, h - 8, CU.biancoL);
  tinta(g, 0, 0, w, 4, CU.verde); tinta(g, 0, h - 5, w, 5, CU.verde);
  for (const x of [16, 90]) specchio(g, x, 13, 24, 38, 3);
  bordo(g, 47, 10, 38, 44, 2, CU.verdeL);
});
const texTamburo = T('cu-tamburo', 128, 64, (g, w, h) => {
  fondo(g, w, h, 3); bordo(g, 0, 0, w, h, 4, CU.verde);
  for (const x of [10, 94]) { specchio(g, x, 10, 24, 44, 4); rombo(g, x + 12, 32, 5, 10, CU.biancoL); }
  bordo(g, 40, 7, 48, 50, 2, CU.verdeL); tinta(g, 0, h - 8, w, 3, CU.verdeD);
});
const texOttagono = T('cu-ottagono', 128, 128, (g, w, h) => {
  fondo(g, w, h, 4);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 2; r++) { const x = 4 + c * 41, y = 4 + r * 62; bordo(g, x, y, 38, 58, 3, CU.verde); rombo(g, x + 19, y + 29, 11, 19, CU.verde); rombo(g, x + 19, y + 29, 8, 15, r ? CU.rosa : CU.rosaL); }
});
/* lo que quedó en bruto: la piedra y el ladrillo, con los mechinales de los andamios */
const texBruto = T('cu-bruto', 64, 64, (g, w, h) => {
  tinta(g, 0, 0, w, h, '#9a7a5c');
  const C = ['#b08a64', '#a07a55', '#bf9a70', '#94704e', '#c2a27c', '#ab8f72', '#b39274'];
  for (let f = 0; f < 8; f++) { let x = -h3(f, 3) * 12; while (x < w) { const L = 6 + h3(f, x, 1) * 13; tinta(g, x + 0.5, f * 8 + 0.6, L - 1, 6.8, C[Math.floor(h3(f, x, 2) * C.length)]); x += L; } }
  for (let i = 0; i < 4; i++) tinta(g, 6 + h3(i, 9) * 50, 3 + h3(i, 8) * 54, 3, 3, '#3e3026');
});
/* las tejas de la cúpula: las hileras bajan por el paño; tres tonos, el brillo de la cobija y el traslape */
const texTegole = T('cu-tegole', 64, 64, (g, w, h) => {
  tinta(g, 0, 0, w, h, FL.coppoD);
  const C = [FL.coppo, FL.coppoL, FL.coppoV, '#d27a4c', '#bf6440', '#c9734a'];
  for (let c = 0; c < 8; c++) for (let f = 0; f < 4; f++) {
    const x = c * 8, y = f * 16; tinta(g, x + 0.5, y, 5.5, 16, C[Math.floor(h3(c, f, 3) * C.length)]);
    tinta(g, x + 1.5, y, 1.3, 15, 'rgba(255,225,190,.32)'); tinta(g, x + 0.5, y + 14.5, 5.5, 1.5, 'rgba(80,30,12,.28)');
  }
  for (let i = 0; i < 5; i++) tinta(g, h3(i, 1) * 58, h3(i, 2) * 56, 8, 10, 'rgba(120,70,40,.16)');
});
const texFacciata = T('cu-facciata', 128, 64, (g, w, h) => {
  fondo(g, w, h, 5); tinta(g, 0, 55, w, 9, CU.verde); tinta(g, 0, 58, w, 3, CU.biancoD); tinta(g, 0, 0, w, 4, CU.verde);
  for (const x of [0, 30, 94, 124]) { tinta(g, x, 4, 4, 51, CU.verde); tinta(g, x + 1.5, 6, 1, 47, CU.biancoL); }
  for (const x of [6, 100]) { specchio(g, x, 9, 20, 10, 6); bordo(g, x, 22, 20, 30, 2, CU.verde); }
  for (const x of [36, 74]) bordo(g, x, 8, 18, 44, 2, CU.verdeL);
});
const texCamp1 = T('cu-c1', 128, 128, (g, w, h) => {
  fondo(g, w, h, 6); tinta(g, 0, 108, w, 20, CU.biancoD); tinta(g, 0, 108, w, 3, CU.verde); tinta(g, 0, 118, w, 2, CU.verde);
  tinta(g, 0, 53, w, 3, CU.verde); tinta(g, 0, 100, w, 3, CU.verde);
  for (let i = 0; i < 5; i++) {   // los relieves hexagonales de Andrea Pisano
    const cx = 16 + i * 24, cy = 78; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); } g.closePath();
    g.fillStyle = '#e6dfce'; g.fill(); g.strokeStyle = CU.verde; g.lineWidth = 2; g.stroke();
    g.fillStyle = 'rgba(120,108,90,.45)'; g.beginPath(); g.ellipse(cx - 1, cy + 1, 3, 6, 0.2, 0, 7); g.fill(); g.beginPath(); g.arc(cx - 1, cy - 6, 2, 0, 7); g.fill();
  }
  for (let c = 0; c < 4; c++) for (let r = 0; r < 2; r++) { const x = 10 + c * 28, y = 8 + r * 22; if ((c + r) % 2) specchio(g, x, y, 24, 18, 7); else bordo(g, x, y, 24, 18, 2, CU.verde); }
});
const texCamp2 = T('cu-c2', 128, 80, (g, w, h) => {
  fondo(g, w, h, 7); tinta(g, 0, 0, w, 3, CU.verde); tinta(g, 0, h - 3, w, 3, CU.verde);
  for (let i = 0; i < 5; i++) {   // los rombos sobre el azul de mayólica
    const cx = 16 + i * 24; rombo(g, cx, 40, 11, 24, CU.verde); rombo(g, cx, 40, 9, 21, CU.biancoL); rombo(g, cx, 40, 7, 17, '#5f7ba6');
    g.fillStyle = 'rgba(245,240,228,.85)'; g.beginPath(); g.ellipse(cx, 42, 2.5, 6, 0, 0, 7); g.fill(); g.beginPath(); g.arc(cx, 34, 1.8, 0, 7); g.fill();
    if (i < 4) { specchio(g, cx + 9, 10, 6, 10, 8); specchio(g, cx + 9, 60, 6, 10, 9); }
  }
});
const texCamp3 = T('cu-c3', 128, 104, (g, w, h) => {
  fondo(g, w, h, 8); tinta(g, 0, 0, w, 3, CU.verde);
  for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++) { const x = 6 + c * 20, y = 7 + r * 32; if ((c + r) % 2) specchio(g, x, y, 16, 26, 10); else bordo(g, x, y, 16, 26, 2, CU.verde); }
});
const texCamp4 = T('cu-c4', 128, 128, (g, w, h) => {
  fondo(g, w, h, 9); tinta(g, 7, 0, 4, h, CU.verde); tinta(g, w - 11, 0, 4, h, CU.verde);
  tinta(g, 0, h - 15, w, 15, CU.biancoD); for (let c = 0; c < 4; c++) specchio(g, 15 + c * 25, h - 12, 21, 9, 11);
  tinta(g, 0, 0, w, 10, CU.biancoD); for (let x = 2; x < w; x += 8) tinta(g, x + 2, 3, 4, 4, CU.verde);
  bordo(g, 15, 14, w - 30, h - 32, 2, CU.verdeL);
});
const texCampPil = T('cu-cpil', 16, 32, (g, w, h) => { fondo(g, w, h, 10); tinta(g, 0, 0, 2, h, CU.verde); tinta(g, w - 2, 0, 2, h, CU.verde); specchio(g, 5, 9, 6, 14, 12); });
const texCampPar = T('cu-cpar', 128, 32, (g, w, h) => {
  fondo(g, w, h, 11); tinta(g, 0, 0, w, 3, CU.verde);
  for (let c = 0; c < 8; c++) { bordo(g, 2 + c * 16, 6, 13, 22, 2, CU.verde); tinta(g, 6 + c * 16, 10, 5, 14, c % 2 ? CU.rosa : CU.verdeL); }
});
const texBatt1 = T('cu-b1', 128, 128, (g, w, h) => {
  fondo(g, w, h, 12);
  for (const x of [40, 82]) { tinta(g, x, 0, 6, h, CU.verde); tinta(g, x + 2, 10, 2, h - 14, CU.biancoL); }
  tinta(g, 0, 0, w, 9, CU.verde); for (let x = 0; x < w; x += 8) tinta(g, x + 1.5, 2.5, 5, 4, CU.biancoL);
  for (const x of [3, 49, 91]) { bordo(g, x, 15, 34, 108, 3, CU.verde); bordo(g, x + 7, 28, 20, 82, 2, CU.verde); tinta(g, x + 12, 40, 10, 58, CU.verdeL); }
});
const texBatt2 = T('cu-b2', 128, 104, (g, w, h) => {
  fondo(g, w, h, 13); tinta(g, 0, 0, w, 3, CU.verde);
  g.strokeStyle = CU.verde; g.lineWidth = 4;
  for (let i = 0; i < 3; i++) {   // tres arcos por cara, y la ventana con su frontón (triangular o curvo, alternados)
    const cx = 21 + i * 43; g.beginPath(); g.moveTo(cx - 19, h); g.lineTo(cx - 19, 38); g.arc(cx, 38, 19, Math.PI, 0); g.lineTo(cx + 19, h); g.stroke();
    tinta(g, cx - 6, 54, 12, 30, '#3a3432'); bordo(g, cx - 8, 52, 16, 34, 2, CU.verde);
    g.lineWidth = 3; g.beginPath(); if (i === 1) g.arc(cx, 50, 9, Math.PI, 0); else { g.moveTo(cx - 10, 50); g.lineTo(cx, 41); g.lineTo(cx + 10, 50); g.closePath(); } g.stroke(); g.lineWidth = 4;
  }
});
const texBatt3 = T('cu-b3', 128, 48, (g, w, h) => {
  fondo(g, w, h, 14); tinta(g, 0, 0, w, 4, CU.verde); tinta(g, 0, h - 4, w, 4, CU.verde);
  for (let c = 0; c < 8; c++) { bordo(g, c * 16 + 2, 8, 12, 32, 2, CU.verde); tinta(g, c * 16 + 5, 12, 6, 24, c % 2 ? CU.verdeL : CU.biancoD); }
});
const texZebra = T('cu-zebra', 16, 64, (g, w, h) => { for (let i = 0; i < 8; i++) tinta(g, 0, i * 8, w, 8, i % 2 ? CU.verdeD : CU.bianco); });
const texTetto = T('cu-tetto', 64, 64, (g, w, h) => {
  fondo(g, w, h, 15, '#ece6d8');
  for (let x = 0; x < w; x += 8) tinta(g, x, 0, 1, h, 'rgba(120,110,95,.32)');
  for (let y = 0; y < h; y += 12) tinta(g, 0, y, w, 1, 'rgba(120,110,95,.2)');
});
const mt = (K, clave, tex) => matRep(K, clave, tex(), 1, 1);

/* ---------- las geometrías (en metros; salen en baldosas) ---------- */
const GEO = new WeakMap();
const memo = (K, k, f) => { let m = GEO.get(K); if (!m) GEO.set(K, m = new Map()); if (!m.has(k)) m.set(k, f()); return m.get(k); };
const ottagono = (cx, cz, ap) => { const r = ap / Math.cos(Math.PI / 8); return [...Array(8)].map((_, k) => { const f = -Math.PI / 8 + k * Math.PI / 4; return [cx + r * Math.sin(f), cz + r * Math.cos(f)]; }); };
const quadro = s => [[-s, s], [s, s], [s, -s], [-s, -s]];
/* los muros de un polígono (en el orden de φ creciente, φ desde +z hacia +x): cada cara con su textura entera (o
   repetida cada uLen, vLen metros), y la tapa de arriba */
function geoPareti(pts, y0, y1, { chiuso = true, uLen = null, vLen = null, tappo = true } = {}) {
  const P = [], U = [], n = pts.length, a = M(y0), b = M(y1), vr = vLen ? (y1 - y0) / vLen : 1;
  const v3 = (x, y, z, u, v) => { P.push(M(x), y, M(z)); U.push(u, v); };
  for (let i = 0; i < (chiuso ? n : n - 1); i++) {
    const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n], ur = uLen ? Math.hypot(x1 - x0, z1 - z0) / uLen : 1;
    v3(x0, a, z0, 0, 0); v3(x1, a, z1, ur, 0); v3(x1, b, z1, ur, vr); v3(x0, a, z0, 0, 0); v3(x1, b, z1, ur, vr); v3(x0, b, z0, 0, vr);
  }
  if (tappo) { const cx = pts.reduce((s, p) => s + p[0], 0) / n, cz = pts.reduce((s, p) => s + p[1], 0) / n; for (let i = 0; i < n; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % n]; v3(cx, b, cz, 0, 0); v3(x0, b, z0, 0, 0); v3(x1, b, z1, 0, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return propia(g);
}
/* la bóveda de paños (la de la cúpula y las semicúpulas): cada esquina i, en el nivel j, a s_j · r_i del centro y a y_j;
   cada paño, recto en el corte horizontal y curvo en el vertical (las normales, suaves en el paño y quebradas en la
   esquina) */
function geoVolta(c, angoli, raggi, livelli, { chiuso = true, uRep = 1, vRep = 1 } = {}) {
  const P = [], UV = [], I = [], n = livelli.length, k = angoli.length;
  for (let i = 0; i < (chiuso ? k : k - 1); i++) {
    const i2 = (i + 1) % k, base = P.length / 3;
    livelli.forEach(({ s, y }, j) => { for (const [q, u] of [[i, 0], [i2, uRep]]) { const r = raggi[q] * s; P.push(M(c[0] + r * Math.sin(angoli[q])), M(y), M(c[1] + r * Math.cos(angoli[q]))); UV.push(u, vRep * j / (n - 1)); } });
    for (let j = 0; j < n - 1; j++) { const L0 = base + j * 2; I.push(L0, L0 + 1, L0 + 3, L0, L0 + 3, L0 + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return propia(g);
}
/* los nervios: una sección rectangular (ancho w, que sale p del paño y se hunde `dentro`) barrida por la esquina */
function geoCostole(costole, livelli, { w0 = 3, w1 = 2, p = 1, dentro = 1 } = {}) {
  const P = [], V = THREE.Vector3, push = v => P.push(M(v.x), M(v.y), M(v.z)), n = livelli.length;
  for (const { c, phi, r } of costole) {
    const er = new V(Math.sin(phi), 0, Math.cos(phi)), b = new V(Math.cos(phi), 0, -Math.sin(phi));
    const sez = livelli.map((L, j) => {
      const A = livelli[Math.max(0, j - 1)], B = livelli[Math.min(n - 1, j + 1)], dR = (B.s - A.s) * r, dY = B.y - A.y, l = Math.hypot(dR, dY) || 1;
      const pt = new V(c[0] + L.s * r * er.x, L.y, c[1] + L.s * r * er.z), nn = new V(er.x * dY / l, -dR / l, er.z * dY / l), w = (w0 + (w1 - w0) * j / (n - 1)) / 2;
      const o = pt.clone().addScaledVector(nn, p), i = pt.clone().addScaledVector(nn, -dentro);
      return { A: o.clone().addScaledVector(b, -w), B: o.clone().addScaledVector(b, w), C: i.clone().addScaledVector(b, w), D: i.clone().addScaledVector(b, -w) };
    });
    const quad = (a, b2, c2, d) => { push(a); push(b2); push(c2); push(a); push(c2); push(d); };
    for (let j = 0; j < n - 1; j++) { const s0 = sez[j], s1 = sez[j + 1]; quad(s0.A, s0.B, s1.B, s1.A); quad(s0.B, s0.C, s1.C, s1.B); quad(s0.D, s0.A, s1.A, s1.D); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return propia(g);
}
const paredes = (K, pts, y0, y1, mat, op = {}) => K.malla(geoPareti(pts, y0, y1, op), mat, O(op.gr ?? 0.003));

/* el arco apuntado (equilátero, el gótico florentino) y el de medio punto: placas que salen hacia +z desde z = 0 */
function formaOgiva(w, h) {
  const s = new THREE.Shape(), r = w / 2, hs = Math.max(0, h - 0.866 * w);
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hs); s.absarc(-r, hs, w, 0, Math.PI / 3, false); s.absarc(r, hs, w, Math.PI * 2 / 3, Math.PI, false); s.lineTo(-r, 0); return s;
}
function placaOgiva(K, w, h, e, color, op = {}) {
  const { gr = 0.002, ...mo } = op;
  return K.malla(memo(K, `og${r2(w)}_${r2(h)}_${r2(e)}`, () => new THREE.ExtrudeGeometry(formaOgiva(M(w), M(h)), { depth: M(e), bevelEnabled: false, curveSegments: 4 })), color, { grosor: gr, ...mo });
}
function placaTonda(K, w, h, e, color, op = {}) {
  const { gr = 0.002, ...mo } = op;
  return K.malla(memo(K, `to${r2(w)}_${r2(h)}_${r2(e)}`, () => new THREE.ExtrudeGeometry(formaArco(M(w), M(h)), { depth: M(e), bevelEnabled: false, curveSegments: 5 })), color, { grosor: gr, ...mo });
}
function placaForma(K, clave, punti, e, color, op = {}) {
  const { gr = 0.002, ...mo } = op;
  return K.malla(memo(K, 'pf' + clave, () => new THREE.ExtrudeGeometry(new THREE.Shape(punti.map(([x, y]) => new THREE.Vector2(M(x), M(y)))), { depth: M(e), bevelEnabled: false })), color, { grosor: gr, ...mo });
}
function disco(K, r, e, color, op = {}) {
  const { gr = 0.002, lati = 18, ...mo } = op, g = new THREE.Group();
  const d = K.malla(K.cilindro(RM(r), RM(r), RM(e), lati), color, { grosor: gr, ...mo }); d.rotation.x = Math.PI / 2; d.position.z = M(e) / 2; g.add(d); return g;
}
const at = (g, o, x, y, z, ry = 0) => { o.position.set(M(x), M(y), M(z)); if (ry) o.rotation.y = ry; g.add(o); return o; };
/* en la cara de un muro (de P a Q, en metros): el centro, hacia afuera */
function suFaccia(padre, obj, P, Q, y, fuori = 0) {
  const dx = Q[0] - P[0], dz = Q[1] - P[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
  return at(padre, obj, (P[0] + Q[0]) / 2 + nx * fuori, y, (P[1] + Q[1]) / 2 + nz * fuori, Math.atan2(nx, nz));
}

/* ---------- las piezas chicas ---------- */
/* la ventana gótica: el marco verde, el blanco, las luces oscuras (dos o tres) y la rosita del tímpano */
function finestra(K, w, h, luci = 2) {
  const g = new THREE.Group();
  at(g, placaOgiva(K, w + 1.0, h + 0.6, 0.2, CU.verde), 0, -0.3, 0); at(g, placaOgiva(K, w + 0.4, h + 0.25, 0.32, CU.biancoL), 0, -0.1, 0);
  const gap = Math.min(0.4, w * 0.12), wl = (w - (luci - 1) * gap) / luci, hl = h * 0.8;
  for (let i = 0; i < luci; i++) at(g, placaOgiva(K, wl, hl, 0.4, CU.hueco, { sinTinta: true }), -w / 2 + wl / 2 + i * (wl + gap), 0, 0);
  at(g, disco(K, Math.min(w * 0.17, (h - hl) * 0.3), 0.42, CU.hueco, { sinTinta: true, lati: 10 }), 0, hl + (h - hl) * 0.45, 0);
  return g;
}
/* el portal gótico: los marcos verde, blanco y rojo, la puerta, la luneta con su figura y el gablete (la cuspide) */
function portale(K, w, h) {
  const g = new THREE.Group(), bc = w / 2 + 1.4, hb = h * 0.78;
  at(g, placaForma(K, `cv${r2(w)}_${r2(h)}`, [[-bc, hb], [bc, hb], [0, hb + bc * 1.5]], 0.2, CU.verde), 0, 0, 0);
  at(g, placaForma(K, `cr${r2(w)}_${r2(h)}`, [[-bc + 0.9, hb + 0.4], [bc - 0.9, hb + 0.4], [0, hb + bc * 1.5 - 1.1]], 0.28, CU.rosa), 0, 0, 0);
  at(g, placaOgiva(K, w + 1.6, h + 1.0, 0.32, CU.verde), 0, 0, 0); at(g, placaOgiva(K, w + 0.8, h + 0.5, 0.46, CU.biancoL), 0, 0, 0);
  at(g, placaOgiva(K, w, h, 0.56, CU.rosaL), 0, 0, 0);
  at(g, caja(K, RM(w * 0.92), RM(h * 0.62), RM(0.3), FL.maderaD, O(0.0015)), 0, h * 0.31, 0.62);
  at(g, statua(K, h * 0.24), 0, h * 0.62, 0.62);
  return g;
}
/* una estatua de mármol: la figura con su manto y la cabeza */
function statua(K, h, color = CU.biancoL) {
  const g = new THREE.Group();
  at(g, K.malla(K.cilindro(RM(0.14 * h), RM(0.21 * h), RM(0.8 * h), 7), color, O(0.0015)), 0, 0.4 * h, 0);
  at(g, K.malla(K.esfera(RM(0.11 * h), 0.6), color, O(0.0015)), 0, 0.9 * h, 0);
  return g;
}
/* el óculo: el anillo verde, el blanco y el vidrio */
function occhio(K, r, vetro = CU.vetro) {
  const g = new THREE.Group();
  g.add(disco(K, r + 0.75, 0.25, CU.verde, { lati: 20 })); g.add(disco(K, r + 0.3, 0.42, CU.biancoL, { lati: 20 })); g.add(disco(K, r, 0.52, vetro, { lati: 20, sinTinta: true }));
  return g;
}
/* la bola de Verrocchio con su cruz: el centro en el origen (2,3 m de diámetro, cobre dorado) */
function palla(K) {
  const g = new THREE.Group();
  at(g, K.malla(K.esfera(RM(1.15), 0.9), FL.oro, O(0.002)), 0, 0, 0);
  at(g, caja(K, RM(0.3), RM(1.7), RM(0.3), FL.oro, O(0.0015)), 0, 2.0, 0);
  at(g, caja(K, RM(1.1), RM(0.28), RM(0.28), FL.oro, O(0.0015)), 0, 2.3, 0);
  return g;
}

/* ---------- SANTA MARIA DEL FIORE ----------
   En metros, con la fachada en z = 0 y el ábside hacia -z (153 m de largo, 90 en el crucero); el centro del octógono en
   z = -108. El grupo devuelto tiene el origen en el centro de la huella. op.bola: la bola y la cruz (después del 27 de
   mayo de 1471); op.grua: el andamio y la grúa en lo alto, con la bola que sube (userData.animar(t)). */
export const DUOMO = { largo: 153, ancho: 90, alto: 116.5, centro: -76.5 };
export function duomo(K, op = {}) {
  const { bola = false, grua = false, norte = true, gr = 0.003 } = op, lados = norte ? [-1, 1] : [1];   // norte: false ahorra los detalles del flanco norte (-x) cuando no se ve
  const g = new THREE.Group(), d = new THREE.Group(); g.add(d); d.position.z = M(76.5);
  const Zc = -108, mF = mt(K, 'cu-fianco', texFianco), mO = mt(K, 'cu-ottagono', texOttagono), mTe = mt(K, 'cu-tegole', texTegole);
  const ad = (o, x = 0, y = 0, z = 0, ry = 0) => at(d, o, x, y, z, ry);
  const muro = (pts, y0, y1, mat, op2) => d.add(paredes(K, pts, y0, y1, mat, { gr, ...op2 }));

  // la nave: el flanco de cuatro tramos, las lesenas, la cornisa, los techos de las naves laterales y de la central
  muro([[-19, -1], [19, -1], [19, -90], [-19, -90]], 0, 26, mF, { uLen: 22.25 });
  for (let i = 0; i <= 4; i++) for (const s of [-1, 1]) {
    const z = -1 - 22.25 * i; ad(caja(K, RM(1.2), RM(26.6), RM(1.7), CU.biancoD, O(gr)), s * 19.5, 13.3, z); ad(caja(K, RM(0.25), RM(24), RM(0.7), CU.verde, { sinTinta: true }), s * 20.12, 12.4, z);
  }
  ad(caja(K, RM(40.8), RM(1.3), RM(90.5), CU.biancoD, O(gr)), 0, 26.2, -45.5); ad(caja(K, RM(40.3), RM(0.45), RM(90.2), CU.verde, O(gr)), 0, 25.35, -45.4);
  for (const s of [-1, 1]) {
    const an = Math.atan2(3.3, 7.6), w = Math.hypot(7.6, 3.3), t = K.malla(K.caja(RM(89), RM(0.5), RM(w)), matCoppiCaja(K, M(89), M(w)), O(gr));
    t.rotation.y = Math.PI / 2; const p = new THREE.Group(); p.add(t); p.rotation.z = -s * an; at(d, p, s * 15.2, 28.4, -45.5);
  }
  muro([[-11.5, -1], [11.5, -1], [11.5, -86], [-11.5, -86]], 26, 38.2, mt(K, 'cu-cleri', texCleri), { uLen: 22.25 });
  const tn = techo(K, M(24.5), M(87), M(6.2), { tipo: 'capanna', vuelo: M(0.7), canes: false, piñon: CU.bianco }); at(d, tn, 0, 38.2, -44);
  for (let i = 0; i < 4; i++) for (const s of lados) {
    const z = -1 - 22.25 * (i + 0.5);
    at(d, occhio(K, 1.9), s * 11.5, 32.2, z, s * Math.PI / 2);
    at(d, finestra(K, 3.4, 11.2, 2), s * 19, 11.6, z, s * Math.PI / 2);
    if (i === 0 || i === 3) at(d, portale(K, 4.2, 7.0), s * 19, 0, z, s * Math.PI / 2);   // la Porta del Campanile, la de' Canonici; la di Balla, la della Mandorla
  }

  // la fachada de Arnolfo: el muro en bruto hasta arriba, revestida solo la mitad de abajo (con sus portales y sus
  // estatuas en nichos), los tres óculos y los mármoles a medio poner en el borde del revestimiento
  const sF = [[-20, 0], [20, 0], [20, 31], [11.5, 37], [11.5, 46], [0, 53], [-11.5, 46], [-11.5, 37], [-20, 31]];
  ad(K.malla(memo(K, 'fachada', () => new THREE.ExtrudeGeometry(new THREE.Shape(sF.map(([x, y]) => new THREE.Vector2(M(x), M(y)))), { depth: M(2.6), bevelEnabled: false })), matRep(K, 'cu-bruto-f', texBruto(), 4, 4), O(gr)), 0, 0, -1.6);
  ad(K.malla(K.caja(RM(40.6), RM(21), RM(0.7)), mt(K, 'cu-facciata', texFacciata), O(gr)), 0, 10.5, 1.35);
  ad(caja(K, RM(23.4), RM(3.2), RM(0.7), CU.bianco, O(gr)), 0, 22.6, 1.35); ad(caja(K, RM(23.6), RM(0.5), RM(0.85), CU.verde, O(gr)), 0, 21.2, 1.35);
  [[-18, 21], [-14.6, 21], [-8.5, 24.2], [5.5, 24.2], [10.2, 24.2], [16.4, 21]].forEach(([x, y], i) => ad(caja(K, RM(1.4 + h3(i, 2) * 1.2), RM(0.9), RM(0.9), i % 2 ? CU.biancoD : CU.bianco, O(0.002)), x, y + 0.45, 1.3));
  ad(portale(K, 6.2, 12.5), 0, 0, 1.7); for (const s of [-1, 1]) ad(portale(K, 3.6, 8.2), s * 12.4, 0, 1.7);
  for (const x of [-17.6, -7.6, 7.6, 17.6]) for (const y of [1.6, 11.2]) {
    ad(placaOgiva(K, 2.8, 6.4, 0.25, CU.verde), x, y, 1.7); ad(placaOgiva(K, 2.1, 5.8, 0.4, CU.hueco, { sinTinta: true }), x, y + 0.2, 1.7); ad(statua(K, 4.2), x, y + 0.3, 2.35);
  }
  ad(occhio(K, 3.6, CU.vitral), 0, 34, 1.0); for (const s of [-1, 1]) ad(occhio(K, 1.8, CU.vitral), s * 15.5, 26, 1.0);

  // el octógono del crucero y el tambor: las caras de mármol, las lesenas de las esquinas, los ocho óculos y la faja
  // en bruto donde iba el balcón
  const ot = ap => ottagono(0, Zc, ap);
  muro(ot(26.5), 0, 42.4, mO, { vLen: 21 }); muro(ot(27.2), 41.9, 43.1, CU.biancoD); muro(ot(27.0), 41.4, 41.9, CU.verde);
  muro(ot(26.5), 43.1, 52, mt(K, 'cu-tamburo', texTamburo)); muro(ot(27.1), 51.6, 52.6, CU.biancoD);
  muro(ot(26.0), 52.6, 55.05, matRep(K, 'cu-bruto', texBruto(), 1, 1), { uLen: 7.2, vLen: 2.45 });
  for (let k = 0; k < 8; k++) {
    const f = Math.PI / 8 + k * Math.PI / 4, R = 26.5 / Math.cos(Math.PI / 8);
    for (const [y0, y1] of [[20, 41.4], [43.1, 51.6]]) ad(caja(K, RM(1.9), RM(y1 - y0), RM(1.9), CU.biancoL, O(gr)), R * Math.sin(f), (y0 + y1) / 2, Zc + R * Math.cos(f), f);
    const fo = k * Math.PI / 4; ad(occhio(K, 2.4), 26.5 * Math.sin(fo), 47.4, Zc + 26.5 * Math.cos(fo), fo);
  }

  // las tres tribunas: el polígono de cinco caras con sus ventanas, la cornisa y la semicúpula de tejas con sus nervios
  for (const ft of [Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
    const Tc = [26.5 * Math.sin(ft), Zc + 26.5 * Math.cos(ft)], RT = 18 / Math.cos(Math.PI / 8);
    const AR = [[-Math.PI / 2, 18], [-3 * Math.PI / 8, RT], [-Math.PI / 8, RT], [Math.PI / 8, RT], [3 * Math.PI / 8, RT], [Math.PI / 2, 18]];
    const ang = AR.map(([a]) => ft + a), rag = AR.map(([, r]) => r), pts = AR.map(([a, r]) => [Tc[0] + r * Math.sin(ft + a), Tc[1] + r * Math.cos(ft + a)]);
    muro(pts, 0, 26, mF);
    muro(pts.map(([x, z]) => [Tc[0] + (x - Tc[0]) * 1.04, Tc[1] + (z - Tc[1]) * 1.04]), 25.2, 26.7, CU.biancoD, { chiuso: false });
    if (norte || ft !== 3 * Math.PI / 2) for (let i = 1; i <= 3; i++) suFaccia(d, finestra(K, 3.2, 11, 2), pts[i], pts[i + 1], 10.5);
    for (let i = 1; i <= 4; i++) ad(caja(K, RM(1.6), RM(25.4), RM(1.6), CU.biancoL, O(gr)), pts[i][0], 12.7, pts[i][1], ang[i]);
    const liv = []; for (let j = 0; j <= 10; j++) { const a = j / 10 * Math.PI / 2 * 0.94; liv.push({ s: Math.cos(a), y: 26.7 + 12.5 * Math.sin(a) }); }
    d.add(K.malla(geoVolta(Tc, ang, rag, liv, { chiuso: false, uRep: 2, vRep: 3 }), mTe, O(gr)));
    d.add(K.malla(geoCostole([1, 2, 3, 4].map(i => ({ c: Tc, phi: ang[i], r: rag[i] })), liv, { w0: 1.8, w1: 0.8, p: 0.55, dentro: 0.7 }), CU.bianco, O(gr)));
    const corte = [[-18, 26.7], ...liv.map(({ s, y }) => [-18 * s, y]), ...liv.slice().reverse().map(({ s, y }) => [18 * s, y]), [18, 26.7]];   // el corte de la semicúpula contra el octógono
    at(d, placaForma(K, 'corte-tribuna', corte, 1.0, CU.biancoD, { gr }), Tc[0], 0, Tc[1], ft).translateZ(-M(1.0));
  }

  // las cuatro tribune morte de Brunelleschi en las caras diagonales: la exedra de medio cilindro con cinco nichos,
  // las columnas pareadas, el entablamento y la media cúpula de concha; debajo, el volumen de la sacristía
  for (const fd of [1, 3, 5, 7].map(k => k * Math.PI / 4)) {
    const C = [26.5 * Math.sin(fd), Zc + 26.5 * Math.cos(fd)];
    ad(K.malla(K.caja(RM(14.4), RM(26.6), RM(7.5)), mO, O(gr)), C[0] + 3.75 * Math.sin(fd), 13.3, C[1] + 3.75 * Math.cos(fd), fd);
    const tm = new THREE.Group(); at(d, tm, C[0], 0, C[1], fd);
    const semi = (r, h, y, color) => at(tm, K.malla(K.cilindro(RM(r), RM(r), RM(h), 14), color, O(gr)), 0, y + h / 2, 0);
    // (el medio cilindro: un cilindro entero tapado por detrás por el octógono, que es más barato que cortarlo)
    semi(7.0, 1.2, 26.6, CU.biancoD); semi(6.6, 9.6, 27.8, CU.bianco); semi(6.95, 0.5, 36.8, CU.verde); semi(7.2, 1.6, 37.3, CU.biancoD);
    for (const a of [-64, -32, 0, 32, 64].map(v => v * Math.PI / 180)) at(tm, placaTonda(K, 1.9, 6.6, 0.25, CU.hueco, { sinTinta: true }), 6.55 * Math.sin(a), 29.2, 6.55 * Math.cos(a), a);
    for (const a of [-80, -48, -16, 16, 48, 80].map(v => v * Math.PI / 180)) for (const e of [-0.045, 0.045]) at(tm, K.malla(K.cilindro(RM(0.26), RM(0.3), RM(9.4), 6), CU.biancoL, O(0.0015)), 6.85 * Math.sin(a + e), 32.5, 6.85 * Math.cos(a + e));
    const tetto = K.malla(memo(K, 'conchiglia', () => new THREE.LatheGeometry([[7.2, 0], [6.8, 1.3], [5.9, 2.5], [4.5, 3.4], [2.6, 4.1], [0.05, 4.4]].map(([r, y]) => new THREE.Vector2(M(r), M(y))), 12)), CU.biancoD, O(gr));
    at(tm, tetto, 0, 38.9, 0);
  }

  // LA CÚPULA: el perfil de quinto agudo de los nervios de esquina (R = 4/5 de la luz entre esquinas, 54,8 m), del
  // arranque a 55 m hasta el anillo de la linterna (7,5 m de radio, a 36,75 m sobre el arranque)
  const cup = new THREE.Group(); at(d, cup, 0, 55, Zc);
  const RC = 27.4, R = 0.8 * 2 * RC, CC = R - RC, aT = Math.acos((7.5 + CC) / R), N = 22;
  const liv = []; for (let j = 0; j <= N; j++) { const a = aT * j / N; liv.push({ s: (-CC + R * Math.cos(a)) / RC, y: R * Math.sin(a) }); }
  const angC = [...Array(8)].map((_, k) => -Math.PI / 8 + k * Math.PI / 4);
  cup.add(K.malla(geoVolta([0, 0], angC, Array(8).fill(RC), liv, { uRep: 3, vRep: 9 }), mTe, O(gr)));
  cup.add(K.malla(geoCostole(angC.map(phi => ({ c: [0, 0], phi, r: RC })), [{ s: 1, y: -1.8 }, ...liv], { w0: 3.4, w1: 2.0, p: 1.0, dentro: 1.3 }), CU.bianco, O(gr)));
  for (let k = 0; k < 8; k++) for (const t of [0.2, 0.47, 0.72]) {   // los lucernarios de la escalera entre los dos cascos
    const f = k * Math.PI / 4, a = aT * t, rr = (-CC + R * Math.cos(a)) * Math.cos(Math.PI / 8), w = new THREE.Group();
    w.rotation.order = 'YXZ'; w.rotation.y = f; w.rotation.x = -Math.atan2(Math.sin(a) * Math.cos(Math.PI / 8), Math.cos(a));
    w.position.set(M(rr * Math.sin(f)), M(R * Math.sin(a)), M(rr * Math.cos(f)));
    pon(w, caja(K, RM(1.7), RM(2.2), RM(0.5), CU.biancoD, O(0.0015)), 0, 0, 0); pon(w, caja(K, RM(0.9), RM(1.4), RM(0.3), CU.hueco, { sinTinta: true }), 0, 0, M(0.2)); cup.add(w);
  }

  // LA LINTERNA (1446-1461): el zócalo, el cuerpo octogonal con sus ventanas, los ocho contrafuertes con volutas y un
  // paso en arco, el entablamento, el cono y el botón de bronce (sobre el que se asienta la bola)
  const lt = new THREE.Group(), yL = 55 + R * Math.sin(aT); at(d, lt, 0, yL, Zc);
  lt.add(paredes(K, ottagono(0, 0, 7.9), -0.8, 0.9, CU.biancoD, { gr })); lt.add(paredes(K, ottagono(0, 0, 6.4), 0.9, 2.2, CU.bianco, { gr }));
  lt.add(paredes(K, ottagono(0, 0, 4.0), 2.2, 11.6, CU.bianco, { gr }));
  for (let k = 0; k < 8; k++) {
    const f = k * Math.PI / 4, v = new THREE.Group(); at(lt, v, 4.0 * Math.sin(f), 3.3, 4.0 * Math.cos(f), f);
    at(v, placaTonda(K, 1.9, 6.6, 0.2, CU.biancoL), 0, 0, 0); at(v, placaTonda(K, 1.25, 6.0, 0.32, CU.hueco, { sinTinta: true }), 0, 0.15, 0);
    const fc = Math.PI / 8 + k * Math.PI / 4, cb = new THREE.Group(); cb.rotation.y = fc - Math.PI / 2; cb.position.y = M(0.9); lt.add(cb);
    const sh = memo(K, 'contrafuerte', () => { const s = new THREE.Shape(); s.moveTo(M(3.9), 0); s.lineTo(M(7.6), 0); s.lineTo(M(7.6), M(3.6)); s.bezierCurveTo(M(7.6), M(6.8), M(5.3), M(6.6), M(5.3), M(9.6)); s.lineTo(M(4.6), M(10.7)); s.lineTo(M(3.9), M(10.7)); s.lineTo(M(3.9), 0); return new THREE.ExtrudeGeometry(s, { depth: M(1.2), bevelEnabled: false, curveSegments: 6 }); });
    at(cb, K.malla(sh, CU.biancoL, O(gr)), 0, 0, -0.6);
    const vo = K.malla(K.cilindro(RM(0.85), RM(0.85), RM(1.5), 12), CU.bianco, O(0.0015)); vo.rotation.x = Math.PI / 2; at(cb, vo, 6.0, 9.4, 0);
    const vb = K.malla(K.cilindro(RM(0.6), RM(0.6), RM(1.4), 10), CU.biancoD, O(0.0015)); vb.rotation.x = Math.PI / 2; at(cb, vb, 7.3, 3.5, 0);
    at(cb, placaTonda(K, 1.3, 2.4, 0.1, CU.hueco, { sinTinta: true }), 6.0, 0, 0.6); at(cb, placaTonda(K, 1.3, 2.4, 0.1, CU.hueco, { sinTinta: true }), 6.0, 0, -0.6, Math.PI);
  }
  lt.add(paredes(K, ottagono(0, 0, 4.6), 11.6, 12.8, CU.bianco, { gr })); lt.add(paredes(K, ottagono(0, 0, 5.0), 12.6, 13.4, CU.biancoD, { gr }));
  at(lt, K.malla(K.cilindro(RM(4.1), RM(4.2), RM(0.5), 16), CU.biancoD, O(gr)), 0, 13.65, 0);
  at(lt, K.malla(K.cilindro(RM(0.35), RM(3.9), RM(7.0), 16), CU.biancoL, O(gr)), 0, 16.9, 0);
  at(lt, K.malla(K.cilindro(RM(0.4), RM(0.6), RM(0.7), 8), FL.bronce, O(0.0015)), 0, 20.75, 0);
  if (bola) at(lt, palla(K), 0, 22.15, 0);
  if (grua) g.userData.animar = castello(K, lt);

  g.userData.ficha = { titulo: 'Santa Maria del Fiore', texto: 'La catedral de Florencia. La cúpula de Brunelleschi (1420-1436) cubre 45,5 m sin cimbra: dos cascos de ladrillo en espina de pez, ocho nervios de mármol y la linterna de 1461.' };
  g.userData.alto = M(bola ? 116.7 : 113.1);
  return g;
}

/* EL CASTELLO: el andamio sobre el entablamento de la linterna, el mástil, el brazo giratorio con su contrapeso y el
   carro que corre por el brazo (el tornillo de Brunelleschi), y la bola colgando de su cuerda. En metros, sobre la base
   de la linterna. Devuelve animar(t): la bola sube por fuera, el brazo gira, el carro la trae al eje y la asienta. */
function castello(K, lt) {
  const L = FL.madera, LD = FL.maderaD, LL = FL.maderaL, v = (a, b, w, c = L) => lt.add(viga(K, a.map(M), b.map(M), M(w), M(w), c, 0.0015));
  const P = [[-3, -3], [3, -3], [3, 3], [-3, 3]], MA = [-3, -3], YJ = 30.6;
  P.forEach(([x, z]) => v([x, 13.4, z], [x, x === MA[0] && z === MA[1] ? 31.2 : 23.2, z], x === MA[0] && z === MA[1] ? 0.65 : 0.4));
  for (const y of [16.8, 23.0]) P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % 4]; v([x, y, z], [x2, y, z2], 0.3, LD); });
  P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % 4]; v([x, 13.6, z], [x2, 22.8, z2], 0.22, LL); });
  for (const s of [-1, 1]) { v([s * 2.6, 20.6, -3.3], [s * 2.6, 20.6, 3.3], 1.2, LL); v([-3.3, 20.6, s * 2.6], [3.3, 20.6, s * 2.6], 1.2, LL); }   // la plataforma, con el hueco al medio
  [[2.2, -1.4, 0.5], [-1.8, 2.4, 0.4]].forEach(([x, z], i) => at(lt, gente(K, 0.075, i ? FL.azul : FL.lucco, { gorro: FL.negro }), x, 21.2, z));
  const vivo = o => { o.userData.vivo = true; lt.add(o); return o; };
  const brazo = vivo(new THREE.Group()); brazo.position.set(M(MA[0]), M(YJ), M(MA[1]));
  brazo.add(viga(K, [M(-3.8), 0, 0], [M(9.8), 0, 0], M(0.6), M(0.7), LD, 0.0015));
  brazo.add(viga(K, [0, M(2.8), 0], [M(9.4), M(0.25), 0], M(0.16), M(0.16), FL.hierro, 0)); brazo.add(viga(K, [0, M(2.8), 0], [M(-3.6), M(0.25), 0], M(0.16), M(0.16), FL.hierro, 0));
  brazo.add(viga(K, [0, M(-0.4), 0], [0, M(3.0), 0], M(0.55), M(0.55), LD, 0.0015));
  pon(brazo, caja(K, RM(1.5), RM(1.4), RM(1.4), FL.serenaD, O(0.0015)), M(-3.1), M(-0.9), 0);
  const carro = pon(brazo, caja(K, RM(0.8), RM(0.5), RM(0.9), FL.hierro, O(0.0015)), 0, M(-0.45), 0);
  const cuerda = pon(brazo, K.malla(K.cilindro(RM(0.14), RM(0.14), M(1), 5), '#4a3a2c', { sinTinta: true }), 0, 0, 0);
  const bola = vivo(palla(K));
  const AOUT = 3 * Math.PI / 4, AIN = AOUT - Math.PI, DIN = Math.hypot(3, 3), Y0 = 0.9, YA = 25.6, YS = 22.15;
  const ease = x => x * x * (3 - 2 * x), cl = x => Math.max(0, Math.min(1, x));
  const animar = t => {
    const c = t % 20; let a = AOUT, dd = 9, yb;
    if (c < 9) yb = Y0 + (YA - Y0) * ease(cl(c / 9));
    else { yb = YA; a = AOUT + (AIN - AOUT) * ease(cl((c - 9) / 4)); dd = 9 + (DIN - 9) * ease(cl((c - 13) / 2.5)); if (c > 15.5) yb = YA + (YS - YA) * ease(cl((c - 15.5) / 1.5)); }
    brazo.rotation.y = a; carro.position.x = M(dd);
    const Lc = Math.max(0.2, YJ - 0.7 - (yb + 1.15)); cuerda.scale.y = Lc; cuerda.position.set(M(dd), M(-0.7 - Lc / 2), 0);
    bola.position.set(M(MA[0] + dd * Math.cos(a)), M(yb), M(MA[1] - dd * Math.sin(a)));
  };
  animar(0); return animar;
}

/* ---------- EL CAMPANILE DE GIOTTO (1334-1359) ----------
   14,45 m de lado y 84,7 de alto; las esquinas con sus pilastras poligonales; seis cuerpos: los relieves hexagonales,
   los rombos sobre azul, los nichos con estatuas, dos de bíforas, el de la trífora; la cornisa en voladizo sobre
   ménsulas y la terraza (la aguja que dibujó Giotto no se hizo). El frente (+z), la cara oeste. */
export function campanile(K, op = {}) {
  const { gr = 0.003 } = op, g = new THREE.Group(), a = 7.225;
  const muro = (pts, y0, y1, mat, op2) => g.add(paredes(K, pts, y0, y1, mat, { gr, ...op2 }));
  [[0, 16.5, texCamp1, 'cu-c1'], [16.5, 25.5, texCamp2, 'cu-c2'], [25.5, 37.5, texCamp3, 'cu-c3'], [37.5, 50, texCamp4, 'cu-c4'], [50, 62.5, texCamp4, 'cu-c4'], [62.5, 79, texCamp4, 'cu-c4']].forEach(([y0, y1, tx, k]) => {
    muro(quadro(a), y0, y1, mt(K, k, tx));
    if (y1 < 79) { muro(quadro(a + 1.75), y1 - 0.5, y1 + 0.5, CU.biancoD); muro(quadro(a + 1.6), y1 - 0.75, y1 - 0.5, CU.verde); }
  });
  for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) muro(ottagono(sx * a, sz * a, 1.25), 0, 79, mt(K, 'cu-cpil', texCampPil), { vLen: 6.6 });
  for (let k = 0; k < 4; k++) {
    const f = k * Math.PI / 2, fa = new THREE.Group(); at(g, fa, a * Math.sin(f), 0, a * Math.cos(f), f);
    for (const x of [-3.3, 3.3]) { at(fa, finestra(K, 2.5, 8.0, 2), x, 39.6, 0); at(fa, finestra(K, 2.6, 8.6, 2), x, 52.1, 0); }
    at(fa, finestra(K, 5.2, 12.8, 3), 0, 64.6, 0);
    for (const x of [-5.0, -1.8, 1.8, 5.0]) { at(fa, placaOgiva(K, 1.9, 5.0, 0.2, CU.verde), x, 27.6, 0); at(fa, placaOgiva(K, 1.4, 4.6, 0.35, CU.hueco, { sinTinta: true }), x, 27.8, 0); at(fa, statua(K, 3.6), x, 28.0, 0.5); }
    for (let i = 0; i < 11; i++) at(fa, caja(K, RM(0.55), RM(1.2), RM(1.5), CU.biancoL, O(0.0015)), -8.3 + i * 1.66, 78.6, 0.75);   // las ménsulas de la cornisa
  }
  muro(quadro(a + 2.1), 79.2, 80.6, CU.biancoD); muro(quadro(a + 2.0), 80.6, 80.9, CU.biancoL);
  const mP = mt(K, 'cu-cpar', texCampPar);
  for (const s of [-1, 1]) { at(g, K.malla(K.caja(RM(18.6), RM(3.8), RM(0.6)), mP, O(gr)), 0, 82.8, s * (a + 1.8)); at(g, K.malla(K.caja(RM(0.6), RM(3.8), RM(17.4)), mP, O(gr)), s * (a + 1.8), 82.8, 0); }
  g.userData.ficha = { titulo: 'El campanile de Giotto', texto: 'Empezado por Giotto en 1334, seguido por Andrea Pisano y terminado por Francesco Talenti en 1359: 84,7 m de mármol blanco, verde y rojo. La aguja que Giotto dibujó nunca se hizo.' };
  g.userData.alto = M(84.7);
  return g;
}

/* ---------- EL BAPTISTERIO DE SAN GIOVANNI ----------
   Octogonal, 25,6 m entre caras; dos órdenes y el ático de mármol blanco y verde de Prato, las esquinas listadas (1293),
   el techo piramidal blanco con su linterna (1150), la scarsella al oeste y las tres puertas: la del Paraíso de
   Ghiberti (1425-1452) al este, dorada, entre las dos columnas de pórfido; la primera de Ghiberti (1403-1424) al norte y
   la de Andrea Pisano (1330-1336) al sur. El frente (+z), el este. */
export function battistero(K, op = {}) {
  const { gr = 0.003 } = op, g = new THREE.Group(), ap = 12.8, oc = r => ottagono(0, 0, r);
  const muro = (pts, y0, y1, mat, op2) => g.add(paredes(K, pts, y0, y1, mat, { gr, ...op2 }));
  muro(oc(13.3), 0, 1.0, CU.biancoD); muro(oc(13.1), 1.0, 1.4, CU.verde);
  muro(oc(ap), 1.4, 11.6, mt(K, 'cu-b1', texBatt1)); muro(oc(13.35), 11.6, 12.4, CU.biancoD);
  muro(oc(ap), 12.4, 20.9, mt(K, 'cu-b2', texBatt2)); muro(oc(13.35), 20.9, 21.7, CU.biancoD);
  muro(oc(12.5), 21.7, 25.6, mt(K, 'cu-b3', texBatt3));
  const angC = [...Array(8)].map((_, k) => -Math.PI / 8 + k * Math.PI / 4);
  g.add(K.malla(geoVolta([0, 0], angC, Array(8).fill(13.9), [{ s: 1, y: 25.6 }, { s: 0.18, y: 31.4 }], { uRep: 4, vRep: 3 }), mt(K, 'cu-tetto', texTetto), O(gr)));
  const mZ = mt(K, 'cu-zebra', texZebra);
  for (const f of angC) { const R = ap / Math.cos(Math.PI / 8); at(g, K.malla(K.caja(RM(1.3), RM(20.3), RM(1.3)), mZ, O(gr)), R * Math.sin(f), 11.55, R * Math.cos(f), f); }
  // la linterna: los ocho pilares abiertos, la tapa, el cono, la bola y la cruz
  muro(oc(2.6), 30.6, 31.4, CU.biancoD); muro(oc(1.7), 31.4, 34.6, CU.hueco);
  for (const f of angC) at(g, K.malla(K.cilindro(RM(0.2), RM(0.2), RM(3.2), 6), CU.biancoL, O(0.0015)), 2.4 * Math.sin(f), 33.0, 2.4 * Math.cos(f));
  muro(oc(2.6), 34.6, 35.3, CU.bianco);
  at(g, K.malla(K.cilindro(RM(0.15), RM(2.4), RM(2.4), 8), CU.biancoD, O(gr)), 0, 36.5, 0, Math.PI / 8);
  at(g, K.malla(K.esfera(RM(0.4), 0.6), FL.oro, O(0.0015)), 0, 38.1, 0); at(g, caja(K, RM(0.15), RM(0.9), RM(0.15), FL.oroD, { sinTinta: true }), 0, 38.9, 0); at(g, caja(K, RM(0.55), RM(0.13), RM(0.13), FL.oroD, { sinTinta: true }), 0, 39.0, 0);
  // las puertas: el este (+z), el norte (+x) y el sur (-x)
  [[0, FL.oro, FL.oroD, 5], [Math.PI / 2, FL.bronce, FL.oroD, 4], [3 * Math.PI / 2, FL.bronce, '#6e4f2c', 4]].forEach(([f, c, cd, filas]) => {
    const p = new THREE.Group(); at(g, p, ap * Math.sin(f), 0, ap * Math.cos(f), f);
    at(p, caja(K, RM(5.8), RM(8.2), RM(0.5), CU.biancoL, O(gr)), 0, 5.5, 0.25); at(p, caja(K, RM(4.7), RM(7.1), RM(0.6), CU.verde, O(0.0015)), 0, 5.0, 0.3);
    at(p, caja(K, RM(3.4), RM(5.6), RM(0.7), c, O(0.0015)), 0, 4.2, 0.35);
    for (let i = 0; i < 2; i++) for (let j = 0; j < filas; j++) at(p, caja(K, RM(1.3), RM(4.9 / filas), RM(0.1), cd, { sinTinta: true }), (i - 0.5) * 1.6, 1.75 + (j + 0.5) * 5.0 / filas, 0.72);
    if (f === 0) for (const s of [-1, 1]) at(p, K.malla(K.cilindro(RM(0.38), RM(0.42), RM(5.6), 8), CU.porfido, O(0.0015)), s * 3.6, 4.2, 1.1);
  });
  at(g, K.malla(K.caja(RM(9.0), RM(16.5), RM(7.0)), mt(K, 'cu-b1', texBatt1), O(gr)), 0, 8.25, -(ap + 3.3));   // la scarsella
  at(g, caja(K, RM(9.6), RM(0.8), RM(7.6), CU.biancoD, O(gr)), 0, 16.9, -(ap + 3.3));
  g.userData.ficha = { titulo: 'El Baptisterio de San Giovanni', texto: 'Donde se bautizaba a todos los florentinos. Sus puertas de bronce son la historia del siglo: Andrea Pisano (1336), el concurso de 1401 que ganó Ghiberti y la Puerta del Paraíso (1452), que Miguel Ángel llamó así.' };
  g.userData.alto = M(39.4);
  return g;
}

/* la columna de San Zanobi (1384), al norte del Baptisterio */
export function colonnaZanobi(K) {
  const g = new THREE.Group();
  at(g, caja(K, RM(1.8), RM(1.2), RM(1.8), CU.biancoD, O(0.0015)), 0, 0.6, 0); at(g, K.malla(K.cilindro(RM(0.45), RM(0.5), RM(7.0), 8), CU.biancoL, O(0.0015)), 0, 4.7, 0);
  at(g, caja(K, RM(1.1), RM(0.6), RM(1.1), CU.biancoD, O(0.0015)), 0, 8.5, 0); at(g, caja(K, RM(0.2), RM(1.6), RM(0.2), FL.bronce, { sinTinta: true }), 0, 9.6, 0); at(g, caja(K, RM(0.9), RM(0.18), RM(0.18), FL.bronce, { sinTinta: true }), 0, 9.9, 0);
  return g;
}
const COL = [FL.lucco, FL.azul, '#d8c8a0', FL.verde, FL.negro, '#b9774a', FL.azulL, '#8a5a7a'];
function gentio(K, padre, lista, alto = 0.14) { lista.forEach(([x, z], i) => { const p = gente(K, alto * (0.9 + h3(i, 5) * 0.2), COL[i % COL.length], { gorro: i % 3 ? FL.luccoD : FL.negro }); p.position.set(x, 0, z); padre.add(p); }); }

/* casas simples para el fondo del barrio (lo que asoma por detrás de la primera fila: el muro, el techo con su alero y
   la ventana del último piso) */
function casetta(K, W, D, h, color, sem, altana = false) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(W), r2(h), r2(D)), matIntonaco(K, color, W, h), O(0.003)), 0, h / 2, 0);
  pon(g, caja(K, r2(W + 0.02), 0.014, r2(D + 0.02), FL.serenaL, O(0.002)), 0, 0.3, 0);
  const H = Math.min(W, D) * 0.19, t = techo(K, W, D, H, { vuelo: 0.06, canes: false, tipo: h3(sem, 4) < 0.3 ? 'capanna' : 'padiglione', piñon: FL[color] || color }); t.position.y = h; g.add(t);
  const nv = W > 0.8 ? 2 : 1;
  for (let i = 0; i < nv; i++) { const v = ventana(K, 0.065, 0.1, { repisa: false, impannata: h3(sem, i) < 0.4 }); v.position.set(-W / 2 + W * (i + 0.5) / nv, h - 0.19, D / 2); g.add(v); }
  if (altana) {
    const aw = Math.min(0.36, W * 0.5), ad = Math.min(0.26, D * 0.45), ay = h + H * 0.4;
    pon(g, caja(K, r2(aw), r2(H * 0.4 + 0.02), r2(ad), FL[color] || color, O(0.002)), 0, h + H * 0.2, -D * 0.12);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => pon(g, caja(K, 0.016, 0.15, 0.016, FL.madera, O(0.0015)), sx * (aw / 2 - 0.01), ay + 0.075, -D * 0.12 + sz * (ad / 2 - 0.01)));
    const ta = techo(K, aw, ad, 0.045, { vuelo: 0.03, canes: false }); ta.position.set(0, ay + 0.15, -D * 0.12); g.add(ta);
  }
  return g;
}
/* quita las ventanas del costado derecho de una casa de comun.js cuando la vecina se le pega (no se verían) */
function sinCostado(c, W) { c.children.filter(o => o.isGroup && Math.abs(o.rotation.y - Math.PI / 2) < 1e-6 && Math.abs(o.position.x - W / 2) < 1e-6).forEach(o => c.remove(o)); }
const TONOS = ['crema', 'ocre', 'rosa', 'amarillo', 'blanco', 'siena'];
/* el barrio entre la catedral y el río: la primera fila, de casas con carácter, sobre el lungarno; dos filas más
   apretadas detrás y un grupo al este del ábside */
function barrio(K) {
  const g = new THREE.Group();
  const F1 = [
    { W: 0.9, pisos: 3, color: 'crema', bottega: 2 }, { W: 0.7, pisos: 4, color: 'ocre', bottega: 1, sporto: true },
    { W: 1.0, pisos: 3, color: 'rosa', bottega: 3, altana: true }, { W: 0.62, pisos: 4, color: 'amarillo', bottega: 1 },
    { W: 1.5, pisos: 3, hB: 0.36, piedra: true, bugnatoBajo: true, bottega: 3 }, { W: 0.8, pisos: 3, color: 'siena', bottega: 2, techo: 'capanna' },
    { W: 0.45, D: 0.45, pisos: 5, hP: 0.21, torre: true, bottega: 0 }, { W: 0.95, pisos: 4, color: 'blanco', bottega: 2, altana: true },
    { W: 0.75, pisos: 3, color: 'ocre', bottega: 1, sporto: true }, { W: 0.85, pisos: 2, color: 'crema', bottega: 2 },
  ];
  let x = -4.1;
  F1.forEach((o, i) => { const D = o.D || 0.74, c = casa(K, { D, semilla: 20 + i, ...o }); if (i < F1.length - 1 && !o.torre && !F1[i + 1].torre) sinCostado(c, o.W); c.position.set(x + o.W / 2, 0, 4.3 - D / 2 - (o.sporto ? 0.055 : 0)); g.add(c); x += o.W + 0.05; });
  const fila = (x0, x1, zc, D, sem, saltos = []) => {
    let x = x0, i = 0;
    while (x < x1 - 0.35) {
      const W = Math.min(x1 - x, 0.55 + h3(sem, i) * 0.45), h = 0.62 + h3(sem, i, 2) * 0.4, dz = (h3(sem, i, 3) - 0.5) * 0.08;
      if (saltos.includes(i)) { const t = casa(K, { W: 0.42, D: 0.42, pisos: 5, hP: 0.2, torre: true, bottega: 0, semilla: sem + i }); t.position.set(x + 0.21, 0, zc); g.add(t); x += 0.47; i++; continue; }
      const c = casetta(K, W, D, h, TONOS[Math.floor(h3(sem, i, 4) * TONOS.length)], sem + i, h3(sem, i, 5) < 0.18); c.position.set(x + W / 2, 0, zc + dz); g.add(c);
      x += W + (h3(sem, i, 6) < 0.25 ? 0.08 : 0.01); i++;
    }
  };
  fila(-4.1, 4.0, 3.2, 0.64, 3, [5]); fila(-4.1, 4.0, 2.42, 0.58, 7, [8]);
  [[3.95, -1.25], [3.85, -0.45], [4.0, 0.35], [3.9, 1.2]].forEach(([x, z], i) => { const c = casetta(K, 0.76, 0.66, 0.66 + h3(i, 11) * 0.3, TONOS[(i + 2) % 6], 40 + i, i === 2); c.position.set(x, 0, z); c.rotation.y = Math.PI / 2; g.add(c); });   // de frente a la cámara (+x)
  [[-3.95, -1.0], [-3.9, -0.2]].forEach(([x, z], i) => { const c = casetta(K, 0.72, 0.68, 0.7 + h3(i, 12) * 0.25, TONOS[(i + 4) % 6], 50 + i); c.position.set(x, 0, z); g.add(c); });
  pon(g, K.malla(K.caja(8.9, 0.1, 0.09), FL.forte, O(0.003)), -0.1, 0.05, 4.82);   // el muro del río
  gentio(K, g, [[-3.2, 4.5], [-2.1, 4.55], [-0.6, 4.48], [0.9, 4.58], [2.4, 4.5], [3.3, 4.56]], 0.13);
  return g;
}

/* ---------- el despachador ---------- */
export function heroe(K, variante = 'duomo') {
  const g = new THREE.Group();
  if (variante === 'duomo') {
    // A: la fachada a +z, como la ve quien llega del Baptisterio; el sur a +x (el campanile a la derecha de la fachada)
    const inn = new THREE.Group(); inn.position.z = M(44.35); g.add(inn);
    at(inn, duomo(K), 0, 0, -76.5); at(inn, campanile(K), 29.2, 0, -7.6); at(inn, battistero(K), 0, 0, 45, Math.PI); at(inn, colonnaZanobi(K), -18, 0, 41);
    gentio(K, inn, [[-0.5, 0.5], [-0.3, 0.62], [0.2, 0.45], [0.45, 0.6], [-0.15, 1.05], [0.3, 1.1], [0.95, 0.3], [1.2, 0.55], [0.75, 1.5], [-0.75, 1.75], [-0.9, 0.9], [1.4, 2.1], [0.6, 2.75], [-0.6, 2.45]].map(([x, z]) => [x, z]));
    g.userData.ficha = { titulo: 'La piazza del Duomo', texto: 'La catedral, el campanile y el Baptisterio: lo primero que ve quien llega a Florencia.' };
  } else if (variante === 'tejados') {
    // B: la orientación real vista desde el sureste (desde la otra orilla): la fachada al oeste (-x), el río al sur (+z)
    at(g, duomo(K, { norte: false }), 0, 0, 0, -Math.PI / 2); at(g, campanile(K), -68.9, 0, 29.2, -Math.PI / 2);
    g.add(barrio(K));
    g.userData.ficha = { titulo: 'La cúpula sobre los tejados', texto: 'Desde el Arno, la cúpula y el campanile salen sobre los techos de la ciudad.' };
  } else {
    // C: la misma orientación de B (la cara sur a +z), con la plaza y la gente mirando para arriba
    const du = duomo(K, { grua: true, norte: false }); at(g, du, 0, 0, 0, -Math.PI / 2); at(g, campanile(K), -68.9, 0, 29.2, -Math.PI / 2);
    gentio(K, g, [[-1.6, 2.05], [-1.3, 2.3], [-0.9, 2.1], [-0.5, 2.4], [-0.1, 2.15], [0.3, 2.35], [0.65, 2.1], [1.0, 2.45], [1.4, 2.2], [1.8, 2.4], [-0.3, 2.75], [0.5, 2.8], [1.2, 2.85], [-1.0, 2.7], [2.3, 2.2], [-2.0, 2.5]]);
    g.userData.animar = du.userData.animar;
    g.userData.ficha = { titulo: 'La bola de Verrocchio', texto: 'El 27 de mayo de 1471 el taller de Verrocchio sube la bola de cobre dorado a la linterna, con las máquinas de Brunelleschi.' };
  }
  return g;
}

/* el enlosado de la plaza en la hoja (una losa fina sobre el suelo) */
const plaza = (K, w, d, x, z) => { const p = K.malla(K.caja(w, 0.008, d), matLastrico(K, w, d), { sinTinta: true, sombra: false }); p.position.set(x, 0.004, z); return p; };
export function opciones(K) {
  const A = heroe(K, 'duomo'), B = heroe(K, 'tejados'), C = heroe(K, 'grua');
  return [
    { ...conPiso(K, A, 5.4, 9.9, [persona(K, 2.15, 4.15, 0.4)], { enlosado: true }), reco: true,
      nombre: 'El Duomo con el campanile y el Baptisterio',
      texto: 'A 25 m por baldosa, con las proporciones reales (153 m de largo, 90 en el crucero, 116,5 hasta la cruz: 6,1 × 3,6 × 4,7 baldosas). La cúpula de Brunelleschi (1420-1436): octogonal, de doble casco, 45,5 m de luz adentro y 54,8 afuera, con los ocho nervios de mármol blanco, los paños de teja y el perfil apuntado de «quinto agudo» (el radio de cada nervio es cuatro quintos de la luz; no es media esfera), del arranque a 55 m al anillo a 91,7; el tambor de 13 m con sus ocho óculos; la linterna de mármol (1446-1461) con sus contrafuertes de volutas y su cono. Abajo, las tres tribunas con sus semicúpulas, las cuatro tribune morte de Brunelleschi (1439-1445) en las caras diagonales, la nave de cuatro tramos de mármol blanco de Carrara, verde de Prato y rojo de Maremma, con sus ventanas góticas, sus portales y los óculos de arriba, y la fachada de Arnolfo revestida solo hasta la mitad. A la derecha, el campanile de Giotto (1334-1359: 84,7 m y 14,45 de lado), con los hexágonos y los rombos abajo, las estatuas en sus nichos, las ventanas que se abren hacia arriba (bíforas, bíforas, trífora) y la cornisa sin aguja. Delante, el Baptisterio octogonal blanco y verde, con su techo piramidal, su linterna, la scarsella y la Puerta del Paraíso de Ghiberti (1452) dorada mirando a la catedral, entre las columnas de pórfido; al norte, la columna de San Zanobi (1384).',
      nota: 'Se ve justo antes de la bola: la linterna termina en su botón de bronce, y la bola de Verrocchio llega con el cierre de la época (la C es ese momento, y su grúa se puede montar sobre esta). Gira el eje real (oeste-este) para que la fachada mire a la cámara: así la cúpula, el campanile y la fachada se leen sin taparse y el Baptisterio queda a un lado. Ojo: la fachada de Arnolfo se demolió en 1587 y se conoce por un dibujo de esa época (atribuido a Bernardino Poccetti); sus portales, nichos y estatuas van simplificados. El balcón del tambor no existía: el de Baccio d\'Agnolo es de 1507-1515 y quedó en un solo lado.' },
    { ...conOrillas(K, B, 10.6, [[-2.3, 4.88, false], [4.88, 6.55, true], [6.55, 7.05, false]], [persona(K, 3.9, 6.8, 0.5), plaza(K, 7.6, 4.4, -0.2, -0.05)], -0.05),
      nombre: 'La cúpula sobre los tejados, desde el Arno',
      texto: 'La misma cúpula a la misma escala (25 m por baldosa), con la orientación real vista desde la otra orilla, al sureste: el campanile a la izquierda, la cúpula al centro, como en todas las vistas de la ciudad desde la Veduta della Catena (hacia 1480). Delante, un barrio apretado: la primera fila sobre el lungarno, de casas de revoque crema, ocre, rosa, amarillo y siena, con sus tiendas de arco, sus aleros anchos sobre canes, un sporto, dos altanas, una casa-torre y un palacio almohadillado; detrás, dos filas de techos y otra torre. Las casas tapan la nave: sobre los tejados salen el claristorio, las tribunas, el tambor, la cúpula y el campanile.',
      nota: 'Es la postal: el héroe es la silueta de la ciudad y trae el río. Ojo: la distancia está muy acortada (de la catedral al Arno hay unos 600 m) y el río, angostado; los lungarni anchos con su muro son en buena parte del siglo XIX (en 1470 muchas casas daban al agua). El barrio compite con las filas 2 a 4 y con las casas de la maqueta.' },
    { ...conPiso(K, C, 7.0, 5.3, [persona(K, 3.05, 2.35, 0.5)], { enlosado: true, pz: 0.25 }), anim: t => C.userData.animar(t),
      nombre: 'La grúa en lo alto y la bola de Verrocchio',
      texto: 'A 25 m por baldosa, vista desde el sureste. El 27 de mayo de 1471 la bola de cobre dorado (unos 2,3 m de diámetro y cerca de dos toneladas), hecha por el taller de Andrea del Verrocchio, sube a la linterna con su cruz. En lo alto, sobre el cono, el andamio de madera con su plataforma, el mástil y la grúa giratoria con su contrapeso y el carro que corre por el brazo con un tornillo, como el «castello» de Brunelleschi. La bola sube despacio por fuera de la linterna, el brazo gira, el carro la trae al eje y la baja a su asiento sobre el botón de bronce. Abajo, la gente en la plaza mira para arriba.',
      nota: 'Es la imagen del cierre de la época: el taller de Verrocchio corona la obra de Brunelleschi, y Leonardo, que estaba en ese taller, anotó años después «acuérdate de las soldaduras con que se soldó la bola de Santa Maria del Fiore» (Manuscrito G, hacia 1515) y dibujó las grúas de Brunelleschi. Ojo: no se sabe qué máquina exacta se usó (esta sigue la grúa giratoria que dibujaron Leonardo y Buonaccorso Ghiberti) y las fuentes no concuerdan en la fecha: la Opera del Duomo dice 27 de mayo de 1471; otras, el 28, y hay quien la corre a 1469 o 1472. Que Leonardo trabajara en la bola misma no está probado.' },
  ];
}
