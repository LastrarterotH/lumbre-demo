/* ============================================================
   exposicion/tablero · fila 5 de la hoja: EL TABLERO (docs/era10-plan.md, la hoja de bocetos)
   Las tres composiciones del tablero de la Exposición Universal de París de 1889 (época id 10, la escuela pública) con las
   piezas de las filas 1 a 4: la torre terminada y de fiesta (el héroe, que no se achica: 6,3 × 6,3 de base y 15 de alto),
   el Palacio de las Artes Liberales (el saber 6, el Congreso de 1889), la Escuela Normal con su estación (2), la escuela de
   Prusia (1), el kindergarten (3), la ley (4), el libro de lectura (5), los pabellones de los países, el Sena con su muelle
   y sus cajas (donde nacen las luces de los cuadernos), el puente de Iéna, el Trocadéro y Notre-Dame lejana, río arriba.
   El tablero es el de Yverdon y New Lanark: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el
   fondo es la esquina de x + z chicas) con su franja de telón detrás de los dos bordes del fondo.
   LA ESCALA: la torre va a la escala de su fila; las demás piezas grandes bajan un poco para que quepan los seis saberes
   con sitio para caminar entre ellos (ESC: el Palacio × 0,85, la Normal × 0,8, el kindergarten × 0,75, la ley × 0,8, la
   escuela de Prusia, el libro y los pabellones × 0,85). La gente del adorno mide 1, como en el juego.
   Lo que se mide y se escribe en cada tarjeta: los triángulos, qué anclas tapa la torre desde la cámara (un rayo desde
   cada ancla hacia la cámara contra la malla de la torre, antes de fundir) y cuánto del alto de un celular vertical ocupa
   el tablero en la vista completa (⌂) y de cerca (1,75×), con la proyección de la cámara del juego (19-render: fitZoom,
   reservaHud medida en jugar.html a 390 × 844: 168 px de HUD arriba y 150 abajo; ui3d: zoom de cerca = 1,75 × fitZoom).
   Los anillos ámbar son las anclas de los seis saberes; los azules, lo demás que se toca; el violeta, la ventana del
   secreto (el café junto al Campo de Marte); el rótulo verde, donde nacen las luces de los cuadernos.
   ============================================================ */
import * as THREE from 'three';
import { EX, PAL, TONOS_GRAVA, TONOS_CESPED, pon, propia, r2, O, h3, fundir, textura, parterre, farola, banco, castano, bandera, quiosco, gente, animarTodo, matCaliza } from './comun.js';
import { torre } from './torre.js';
import { palacio } from './palacio.js';
import { escuelaNormal, escuelaPrusia, kindergarten, laLey, libroLectura, pabellonArgentina, pabellonChile, pabellonJapon } from './escuela.js';
import { muro, puenteIena, trocadero, vapor, gabarra, gruaMuelle, cajaPais, inmueble } from './rio.js';
import { notreDame } from '../paris/monumentos.js';

const PI = Math.PI, NIVEL = -0.55, FONDO = -0.85, E0 = 2, E1 = 18;
export const ESC = { palacio: 0.85, normal: 0.8, kinder: 0.75, ley: 0.8, prusia: 0.85, libro: 0.85, pabellon: 0.85 };
const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2).normalize();
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const bx = (g, K, w, h, d, color, x, y, z, o = O(0.003)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, o), x, y, z);
const TONOS_ALLEE = ['#efe7d3', '#ebe2cb', '#f2ebdc', '#e8dfc6'];
const TONOS_TELON = ['#a9c98a', '#a3c483', '#afcd90', '#9fc07f'];

/* ---------- los rótulos y las anclas (como en New Lanark) ---------- */
const TEX = {};
function rotulo(texto, { borde = '#d69a2a', fondo = 'rgba(255,250,238,.94)', tinta = '#4a3216' } = {}) {
  const k = texto + borde;
  if (!TEX[k]) {
    const fuente = '700 30px "Avenir Next", "Nunito", sans-serif', med = document.createElement('canvas').getContext('2d'); med.font = fuente;
    const w = Math.ceil(med.measureText(texto).width + 44), h = 60, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.fillStyle = fondo; g.strokeStyle = borde; g.lineWidth = 5;
    const r = 24; g.beginPath(); g.moveTo(r, 3); g.lineTo(w - r, 3); g.arcTo(w - 3, 3, w - 3, r, r); g.arcTo(w - 3, h - 3, w - r, h - 3, r); g.lineTo(r, h - 3); g.arcTo(3, h - 3, 3, r, r); g.arcTo(3, 3, r, 3, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = tinta; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; TEX[k] = { t, a: w / h };
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[k].t, depthTest: false, transparent: true })); s.scale.set(0.4 * TEX[k].a, 0.4, 1); s.renderOrder = 10; return s;
}
const TIPO_ANCLA = { saber: ['#f2b441', '#d69a2a', '#4a3216'], toca: ['#7fb0d8', '#4f7ea8', '#22384d'], secreto: ['#b79ae0', '#7a5ab0', '#3a2a5a'], luz: [null, '#5f9a4e', '#2f4a26'] };
function ancla(K, texto, x, z, y, tipo = 'saber', { alto = 1.0, poste = true } = {}) {
  const g = new THREE.Group(), [cA, cB, cT] = TIPO_ANCLA[tipo];
  if (cA && poste) {
    const r = new THREE.Mesh(propia(new THREE.RingGeometry(0.3, 0.4, 36)), K.mat(cA, { side: THREE.DoubleSide })); r.rotation.x = -PI / 2; r.position.set(x, y + 0.03, z); g.add(r);
    const p = K.malla(K.cilindro(0.022, 0.022, 0.5, 6), cB, { grosor: 0.003 }); p.position.set(x, y + 0.25, z); g.add(p);
  }
  const l = rotulo(texto, { borde: cB, tinta: cT }); l.position.set(x, y + alto, z); g.add(l);
  return g;
}

/* ---------- el Sena (la textura de la fila 3, con su propia clave) ---------- */
const texSena = () => textura('tab-sena', 64, 64, (g, w, h) => {
  g.fillStyle = EX.sena; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 12; g.fillStyle = i % 3 ? EX.senaD : EX.senaL; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
  g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 5; i++) g.fillRect(h3(i, 7) * w, h3(i, 8) * h, 4, 1);
}, { repetir: true });
/* el agua en un polígono [[x, z], …] (en baldosas), con la textura que corre en la dirección del río */
function aguaPoli(K, pts, flujo, vel = 0.035) {
  const s = new THREE.Shape(); pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z)); s.closePath();
  const geo = propia(new THREE.ShapeGeometry(s)); geo.rotateX(-PI / 2);
  const tex = texSena().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1 / 1.3, 1 / 1.3); tex.needsUpdate = true;
  const m = new THREE.Mesh(geo, K.matMapa(tex)); m.position.y = NIVEL; m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => tex.offset.set(-flujo[0] * vel * t, flujo[1] * vel * t);
  return m;
}
/* un muro del muelle (el de la fila 3) a lo largo de un segmento a → b; el agua queda hacia `hacia` */
function muroSeg(K, a, b, hacia, op = {}) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), th = Math.atan2(-dz, dx);
  const lado = Math.sign(Math.sin(th) * hacia[0] + Math.cos(th) * hacia[1]) || 1;
  const g = new THREE.Group(); g.add(muro(K, L, 0, 0, { lado, ...op }));
  g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = th; return g;
}

/* ---------- el suelo: la grava del Campo de Marte, las alamedas, el césped del telón; sin el agua ---------- */
function terreno(K, T) {
  const R = 0.25, { x0, z0 } = T.losa, nx = Math.round((E1 - x0) / R), nz = Math.round((E1 - z0) / R), pos = [], col = [], c = new THREE.Color();
  const tono = (x, z) => { const zn = T.zona(x, z); return veteado(zn === 'allee' ? TONOS_ALLEE : zn === 'cesped' ? TONOS_CESPED : zn === 'telon' ? TONOS_TELON : TONOS_GRAVA, x, z); };
  const tri = (a, b, d) => {
    if (Math.max(T.agua(...a), T.agua(...b), T.agua(...d)) > -0.02) return;
    c.set(tono((a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3));
    for (const p of [a, b, d]) { pos.push(p[0], -0.004, p[1]); col.push(c.r, c.g, c.b); }
  };
  // celdas de 0,5 (el veteado de la grava) que se parten en cuatro cerca del agua, para que el muro tape el borde
  const celda = (x, z, r) => { tri([x, z], [x, z + r], [x + r, z]); tri([x, z + r], [x + r, z + r], [x + r, z]); };
  for (let i = 0; i < nx; i += 2) for (let j = 0; j < nz; j += 2) {
    const x = x0 + i * R, z = z0 + j * R, cerca = [[0, 0], [2, 0], [0, 2], [2, 2], [1, 1]].some(([a, b]) => T.agua(x + a * R, z + b * R) > -0.75);
    if (cerca) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) celda(x + a * R, z + b * R, R); else celda(x, z, 2 * R);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const g = new THREE.Group(); g.add(K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }));
  // el corte de la losa en las dos caras que mira la cámara (x = 18 y z = 18): tierra o agua, por tramos
  const capas = (seco, L, cx, cz, enX) => {
    const lista = seco ? [[-0.07, 0, '#d9c9a0'], [-0.22, -0.07, PAL.corte1], [-0.34, -0.22, PAL.corte2], [FONDO, -0.34, '#9a7656']] : [[NIVEL - 0.16, NIVEL, EX.senaD], [FONDO, NIVEL - 0.16, PAL.corte2]];
    for (const [y0, y1, cc] of lista) { const b = K.malla(K.caja(enX ? 0.05 : r2(L), r2(y1 - y0), enX ? r2(L) : 0.05), cc, { grosor: 0.02, sombra: false, recibe: false }); b.position.set(cx, (y0 + y1) / 2, cz); g.add(b); }
  };
  for (const enX of [true, false]) {
    const a0 = enX ? z0 : x0, paso = 0.05; let ini = a0, seco0 = null;
    for (let u = a0; u <= E1 + 1e-6; u += paso) {
      const [px, pz] = enX ? [E1 - 0.03, u] : [u, E1 - 0.03], seco = T.agua(px, pz) < 0;
      if (seco0 === null) seco0 = seco;
      if (seco !== seco0 || u + paso > E1 + 1e-6) { const L = u - ini, m = (u + ini) / 2; enX ? capas(seco0, L, E1 - 0.025, m, true) : capas(seco0, L, m, E1 - 0.025, false); ini = u; seco0 = seco; }
    }
  }
  return g;
}

/* ---------- el café junto al Campo de Marte: la ventana que de noche será el secreto ---------- */
const texToldo = () => textura('tab-toldo', 32, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f3ecdc' : '#b8332d'; g.fillRect(i * 4, 0, 4, h); } });
const texCafe = () => textura('tab-cafe', 96, 24, (g, w, h) => { g.fillStyle = '#2f3b35'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9c97a'; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAFÉ DU CHAMP-DE-MARS', w / 2, h / 2 + 1, w - 6); });
function cafe(K) {
  const g = new THREE.Group(), W = 1.25, D = 0.8, H = 0.78;
  pon(g, K.malla(K.caja(W, H, D), matCaliza(K, W, H), O(0.003)), 0, H / 2, 0);
  bx(g, K, W + 0.04, 0.05, D + 0.04, EX.calizaL, 0, H + 0.02, 0, O(0.002));
  // la vidriera de la planta baja con sus montantes verdes
  for (let i = 0; i < 3; i++) { const x = -0.38 + i * 0.38; bx(g, K, 0.3, 0.44, 0.02, EX.vidrio, x, 0.3, D / 2 + 0.006, { sinTinta: true }); bx(g, K, 0.025, 0.46, 0.03, EX.fundicion, x - 0.16, 0.3, D / 2 + 0.01, O(0.001)); }
  bx(g, K, 0.025, 0.46, 0.03, EX.fundicion, 0.54, 0.3, D / 2 + 0.01, O(0.001));
  const ls = K.malla(K.caja(0.02, 0.4, 0.5), EX.vidrio, { sinTinta: true }); ls.position.set(W / 2 + 0.006, 0.3, 0); g.add(ls);
  // el letrero y el toldo a rayas
  const le = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.1, 0.12)), K.matMapa(texCafe())); le.position.set(0, 0.62, D / 2 + 0.012); g.add(le);
  const to = K.malla(K.caja(W + 0.06, 0.02, 0.42), K.matMapa(texToldo()), { grosor: 0.002 }); to.position.set(0, 0.5, D / 2 + 0.2); to.rotation.x = 0.42; g.add(to);
  // la mansarda de zinc con su lucarna: la ventana del secreto
  const ms = new THREE.Shape(); ms.moveTo(-D / 2, 0); ms.lineTo(D / 2, 0); ms.lineTo(D / 2 - 0.14, 0.34); ms.lineTo(-D / 2 + 0.14, 0.34); ms.closePath();
  const mg = propia(new THREE.ExtrudeGeometry(ms, { depth: W, bevelEnabled: false })); mg.translate(0, 0, -W / 2); mg.rotateY(PI / 2);
  const man = K.malla(mg, EX.zinc, O(0.002)); man.position.y = H + 0.045; g.add(man);
  bx(g, K, 0.22, 0.24, 0.16, EX.zincL, 0.2, H + 0.2, D / 2 - 0.1, O(0.0015));
  pon(g, K.malla(K.cono(0.16, 0.1, 4), EX.zincD, { sinTinta: true }), 0.2, H + 0.37, D / 2 - 0.1).rotation.y = PI / 4;
  const ven = K.malla(K.caja(0.13, 0.15, 0.02), '#3f4c5a', { sinTinta: true }); ven.position.set(0.2, H + 0.19, D / 2 - 0.015); g.add(ven);
  ven.userData.ventanaSecreto = true; g.userData.ventana = [0.2, H + 0.19, D / 2];
  bx(g, K, 0.1, 0.24, 0.12, '#c99a7a', -0.45, H + 0.3, -0.1, O(0.0012));
  // la terraza: tres mesas redondas con sus sillas, y el farol (la mesa del secreto es la de la farola)
  [[-0.4, 0.75], [0.12, 0.92], [0.52, 0.62]].forEach(([x, z], i) => {
    pon(g, K.malla(K.cilindro(0.11, 0.11, 0.015, 12), EX.calizaL, O(0.0012)), x, 0.3, z);
    pon(g, K.malla(K.cilindro(0.012, 0.03, 0.3, 6), EX.fundicionD, { sinTinta: true }), x, 0.15, z);
    [0, PI].forEach((a, k) => { const sx = x + Math.cos(a + i) * 0.19, sz = z + Math.sin(a + i) * 0.19; bx(g, K, 0.08, 0.02, 0.08, EX.madera, sx, 0.18, sz, O(0.001)); bx(g, K, 0.08, 0.16, 0.015, EX.maderaD, sx + Math.cos(a + i) * 0.04, 0.26, sz + Math.sin(a + i) * 0.04, O(0.001)).rotation.y = -(a + i) + PI / 2; });
  });
  pon(g, farola(K), -0.66, 0, 0.95);
  g.userData.ficha = { titulo: 'El café del Campo de Marte', texto: 'Una terraza junto a los jardines de la Exposición.' };
  return g;
}

/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara su losa (hasta dónde llega el telón), dónde hay agua (agua(x, z) > 0 dentro del río), la dirección del
   río, sus muros, qué suelo es alameda, césped o telón, y arma(K, X) pone las piezas y devuelve las anclas.
   ============================================================ */
const banda = (a, b, v) => Math.min(v - a, b - v);
export const TABLEROS = {
  /* A · la torre en la esquina del fondo, el Campo de Marte en diagonal hacia el frente, el Sena al fondo */
  A: {
    nombre: 'La torre en la esquina del fondo, el Campo de Marte hacia el frente',
    texto: 'La torre de fiesta domina desde la esquina del fondo, con el Sena detrás: el puente de Iéna sale de entre sus pies hacia el Trocadéro, que hace de telón, y río arriba, a la derecha, Notre-Dame chica sobre los tejados. La alameda central baja del puente, pasa por debajo de la torre y cruza el Campo de Marte en diagonal, entre parterres y castaños, hasta la Escuela Normal, que lo cierra en la esquina del frente como la Escuela Militar cerraba el de verdad. A la derecha, el muelle con sus cajas, el Palacio de las Artes Liberales y los pabellones de Argentina y Chile; a la izquierda, el kindergarten, el café, la ley, la escuela de Prusia y el libro de lectura.',
    losa: { x0: -0.6, z0: -3.2 },
    agua: (x, z) => banda(0.2, 2.4, z),
    flujo: [-1, 0],
    muros: [[[-0.6, 2.52], [11.0, 2.52], [0, -1], true], [[11.0, 2.52], [E1, 2.52], [0, -1], false], [[-0.6, 0.08], [E1, 0.08], [0, 1], true]],
    zona: (x, z) => {
      if (z < 0.2) return z > -0.45 ? 'grava' : 'telon';
      if (x < 1.7) return 'telon';
      if ((Math.abs(x - 6) < 0.6 && z < 6) || (Math.abs(x - z) < 0.75 && x + z > 11 && x + z < 27.6)) return 'allee';
      if ((z > 13.45 && z < 14.1 && x < 10.5) || (z > 7.75 && z < 8.3 && x > 9.3) || (z > 3.5 && z < 4.2 && x > 9.4)) return 'allee';
      return 'grava';
    },
    arma(K, X) {
      const { poner, arbol, P } = X;
      // el telón: el Trocadéro al otro lado del puente, Notre-Dame río arriba, los tejados y los castaños de la orilla de Passy
      const tr = poner(trocadero(K), 6.0, -0.95, 0, 0.6);
      X.puente(6.0, 1.3, 0);
      X.notreDame(13.4, -1.45, PI / 2);
      [[9.9, -2.35, 1.0, 1.0], [16.4, -2.3, 1.1, 1.05], [17.5, -2.4, 0.9, 0.95]].forEach(([x, z, w, h], i) => poner(inmueble(K, { w, d: 0.7, h, semilla: i + 3 }), x, z));
      [1.0, 11.6, 15.0].forEach((x, i) => arbol(x, -0.85, 0.75, 30 + i));
      [4.4, 8.6, 12.4, 16.6].forEach((z, i) => arbol(0.75, z, 0.95, 40 + i));
      [[-0.1, 6.5], [-0.1, 14.5]].forEach(([x, z], i) => poner(inmueble(K, { w: 0.9, d: 0.7, h: 0.95, semilla: 9 + i }), x, z, PI / 2));
      // la torre
      const T = X.torre(6.0, 6.0);
      // el muelle: las cajas de los países, la grúa, la gabarra y el vapor
      X.muelle(13.6, 2.85, 0, [[12.5, 2.62, PI]]);
      const ga = poner(gabarra(K, { semilla: 2 }), 14.6, 1.25, 0); ga.position.y = NIVEL;
      const va = poner(vapor(K, { nombre: 'HIRONDELLE', semilla: 1, L: 2.0 }), 9.2, 0.95, PI); va.position.y = NIVEL;
      // el Campo de Marte: los parterres a los dos lados de la alameda y las hileras de castaños
      [10.6, 12.4].forEach((u, i) => [-1, 1].forEach(p => X.parterreD(u, p * 1.3, 1.6, 0.95, 3 + i * 2 + (p > 0))));
      [9.9, 11.2, 12.5].forEach((u, i) => { X.arbolD(u, 2.35, 1.0, 60 + i); if (u > 11) X.arbolD(u, -2.35, 1.0, 70 + i); });
      // el Palacio y los pabellones, a la derecha
      const pal = poner(palacio(K, { etapa: 3 }), 13.2, 5.75, 0, ESC.palacio);
      const arg = poner(pabellonArgentina(K), 14.0, 9.45, 0, ESC.pabellon);
      const chi = poner(pabellonChile(K), 16.75, 10.95, 0, ESC.pabellon);
      // la Escuela Normal cierra la alameda en la esquina del frente
      const nor = poner(escuelaNormal(K, { etapa: 3 }), 14.95, 14.3, 0, ESC.normal);
      // a la izquierda: el kindergarten con el sitio de Kergomard, el café, la ley, Prusia y el libro
      const kin = poner(kindergarten(K, { etapa: 3 }), 4.8, 11.6, 0, ESC.kinder);
      const caf = poner(cafe(K), 8.35, 11.35, 0);
      const ley = poner(laLey(K, { etapa: 3 }), 3.9, 16.2, 0, ESC.ley);
      const pru = poner(escuelaPrusia(K, { etapa: 3 }), 7.65, 16.55, 0, ESC.prusia);
      const lib = poner(libroLectura(K, { etapa: 3 }), 10.35, 16.35, 0, ESC.libro);
      const ker = [6.95, 13.8]; poner(banco(K), ker[0] + 0.15, ker[1] - 0.4, 0);
      [[16.9, 7.6], [17.4, 13.1], [11.4, 13.2], [17.3, 3.9]].forEach(([x, z], i) => arbol(x, z, 0.9, 80 + i));
      [[9.5, 9.6], [12.2, 7.9], [6.2, 13.6]].forEach(([x, z]) => poner(farola(K), x, z));
      poner(quiosco(K), 9.9, 4.0);
      // la gente del adorno (poca): dos que pasan bajo la torre, dos estibadores y una niña con su madre en la alameda
      P(6.25, 4.6, 0.3, { tipo: 'caballero', semilla: 3, pose: 'andar' }); P(5.75, 4.9, 0.2, { tipo: 'dama', semilla: 4, pose: 'andar' });
      P(14.3, 3.2, 1.8, { tipo: 'obrero', semilla: 5, pose: 'cargar' }); P(16.0, 3.35, -1.2, { tipo: 'obrero', semilla: 6, pose: 'cargar' });
      P(11.0, 11.6, 3.9, { tipo: 'nina', semilla: 7, pose: 'andar' }); P(11.35, 11.4, 3.9, { tipo: 'dama', semilla: 8, pose: 'andar' });
      return { T, pal, nor, kin, ley, pru, lib, arg, chi, caf, ker, luz: [15.3, 3.0], tr,
        camino: 'la alameda baja del puente (6,0, 2,6), pasa entre los pies de la torre por (6,0, 6,0) y sigue en diagonal (|x − z| < 0,75) hasta el portón de la Normal en (12,4, 12,4); las cruzadas: z ≈ 13,8 (de x = 2 a la alameda, ante el kindergarten), z ≈ 8,0 (de la alameda al borde derecho, entre el Palacio y los pabellones) y z ≈ 3,8 (el muelle)' };
    },
    nota: 'La más fiel a la vara (el héroe al fondo) y al plano de 1889: el Campo de Marte se abre entero a la vista y Notre-Dame queda río arriba de verdad. Lo que tapa la torre: nada que se toque; detrás de ella solo hay telón (el Sena, el puente y el Trocadéro, que se ven entre los arcos y a su derecha). El costo: el Sena casi no se ve (queda detrás de la torre y del muelle), y la punta de la torre queda apenas bajo el HUD del celular; al abrir de cerca en los saberes del frente, la torre sale del cuadro.',
  },
  /* B · desde el Trocadéro: el Sena cruza el frente con el puente, la torre al centro y el Campo de Marte detrás */
  B: {
    nombre: 'Desde el Trocadéro: el Sena cruza el frente, la torre al centro',
    texto: 'Se mira como desde el Trocadéro: el Sena cruza todo el frente y el puente de Iéna llega derecho a los pies de la torre, que se alza al centro; río arriba, a la izquierda, Notre-Dame en la punta de la Cité. Detrás de la torre se abre el Campo de Marte con sus parterres y castaños hasta el borde del fondo. A la derecha, el Palacio de las Artes Liberales, el pabellón de Argentina y la Escuela Normal, con la estación junto al río; a la izquierda, en fila, la escuela de Prusia, la ley y el kindergarten; adelante, contra el muelle, el libro de lectura, el café y las cajas de los países.',
    losa: { x0: -1, z0: -1 },
    agua: (x, z) => banda(14.2, 16.4, z),
    flujo: [1, 0],
    muros: [[[-1, 14.08], [1.6, 14.08], [0, 1], true], [[1.6, 14.08], [5.9, 14.08], [0, 1], false], [[5.9, 14.08], [E1, 14.08], [0, 1], true], [[-1, 16.52], [E1, 16.52], [0, -1], true]],
    zona: (x, z) => {
      if (z > 16.4) return 'telon';
      if (z < 1.7 || x < 1.7) return Math.abs(x - 9.4) < 0.6 ? 'allee' : 'telon';
      if (Math.abs(x - 9.4) < 0.6 && z < 14.2) return 'allee';
      if ((z > 12.0 && z < 12.55 && x > 5.8 && x < 12.4) || (x > 12.6 && x < 13.2 && z < 10.4 && z > 5.5) || (z > 5.4 && z < 5.95 && x > 12.6)) return 'allee';
      return 'grava';
    },
    arma(K, X) {
      const { poner, arbol, P } = X;
      // el telón: Notre-Dame en su isla, río arriba; los jardines del Trocadéro en la otra orilla; los tejados del fondo
      X.isla(0.35, 15.3, 2.5, 0.95); X.notreDame(0.3, 15.3, PI / 2, 0.02);
      [[3.0, 17.3], [5.4, 17.25], [7.6, 17.35], [12.0, 17.3], [14.4, 17.25], [16.8, 17.35]].forEach(([x, z], i) => arbol(x, z, 0.85, 20 + i));
      poner(quiosco(K), 10.9, 17.0); [8.2, 10.6].forEach(x => poner(farola(K), x, 16.85));
      [[3.6, -0.3], [14.2, -0.25], [16.4, -0.3]].forEach(([x, z], i) => poner(inmueble(K, { w: 1.0, d: 0.7, h: 1.0, semilla: i + 2 }), x, z));
      [[-0.1, 5.0], [-0.1, 9.6]].forEach(([x, z], i) => poner(inmueble(K, { w: 0.9, d: 0.7, h: 0.95, semilla: 7 + i }), x, z, PI / 2));
      [4.9, 7.9].forEach((z, i) => arbol(0.85, z, 0.9, 30 + i));
      // el Sena: el puente, la gabarra y el vapor
      X.puente(9.4, 15.3, 0);
      const ga = poner(gabarra(K, { semilla: 2 }), 4.1, 15.05, 0); ga.position.y = NIVEL;
      const va = poner(vapor(K, { nombre: 'HIRONDELLE', semilla: 1, L: 2.0 }), 13.6, 15.7, PI); va.position.y = NIVEL;
      // la torre al centro, con el Campo de Marte detrás
      const T = X.torre(9.4, 7.9);
      [[7.9, 3.15], [10.9, 3.15]].forEach(([x, z], i) => X.parterreR(x, z, 1.0, 2.2, 3 + i));
      [[7.9, 0.4], [10.9, 0.4]].forEach(([x, z], i) => X.parterreR(x, z, 1.0, 2.0, 7 + i));
      [2.5, 3.8].forEach((z, i) => { arbol(6.3, z, 1.0, 50 + i); if (!i) arbol(12.0, z, 1.0, 55 + i); });
      [-0.4, 1.0].forEach((z, i) => { arbol(6.4, z, 0.9, 58 + i); arbol(12.4, z, 0.9, 62 + i); });
      // la derecha: el Palacio, Argentina y la Normal con su estación junto al río
      const pal = poner(palacio(K, { etapa: 3 }), 14.75, 3.0, 0, ESC.palacio);
      const arg = poner(pabellonArgentina(K), 15.1, 7.55, 0, ESC.pabellon);
      const nor = poner(escuelaNormal(K, { etapa: 3 }), 15.45, 10.45, 0, ESC.normal);
      // la izquierda: Prusia, la ley y el kindergarten (girados hacia la torre), y el sitio de Kergomard
      const pru = poner(escuelaPrusia(K, { etapa: 3 }), 3.15, 3.75, 0, ESC.prusia);
      const ley = poner(laLey(K, { etapa: 3 }), 3.3, 7.45, 0, ESC.ley);
      const kin = poner(kindergarten(K, { etapa: 3 }), 3.75, 10.75, PI / 2, 0.7);
      const ker = [5.75, 12.45]; poner(banco(K), ker[0] - 0.05, ker[1] - 0.45, PI / 2);
      // adelante, contra el muelle: el libro, el café y las cajas
      const lib = poner(libroLectura(K, { etapa: 3 }), 7.35, 12.5, 0, ESC.libro);
      const caf = poner(cafe(K), 11.3, 12.75, 0);
      X.muelle(3.75, 13.55, 0, [[2.2, 13.95, 0]], 3.4);
      [[13.6, 13.6], [17.6, 6.4], [5.8, 2.4]].forEach(([x, z], i) => arbol(x, z, 0.9, 80 + i));
      [[8.6, 13.5], [12.9, 12.3], [5.5, 9.1]].forEach(([x, z]) => poner(farola(K), x, z));
      P(9.65, 7.6, 3.2, { tipo: 'caballero', semilla: 3, pose: 'andar' }); P(9.2, 7.9, 3.0, { tipo: 'dama', semilla: 4, pose: 'andar' });
      P(3.0, 13.55, 1.6, { tipo: 'obrero', semilla: 5, pose: 'cargar' }); P(4.9, 13.5, -1.4, { tipo: 'obrero', semilla: 6, pose: 'cargar' });
      P(9.6, 13.4, 3.3, { tipo: 'nina', semilla: 7, pose: 'andar' });
      return { T, pal, nor, kin, ley, pru, lib, arg, caf, ker, luz: [3.9, 13.45],
        camino: 'la alameda baja del puente (9,4, 13,8), pasa entre los pies de la torre por (9,4, 7,9) y sigue derecha al fondo (x ≈ 9,4) entre los parterres del Campo de Marte; la cruzada del frente, z ≈ 12,3 (del kindergarten al café); la de la derecha, x ≈ 12,9 (del Palacio a la Normal)' };
    },
    nota: 'Lo que tapa la torre: detrás de ella queda solo el Campo de Marte (la alameda, los parterres y los castaños); lo que se toca está a los lados o adelante. Notre-Dame queda en la punta izquierda, lejos de la línea de la torre. El costo: lo de la izquierda se apretó en una columna de cuatro baldosas (el kindergarten va girado, de frente a la torre, y a 0,7) y no caben Chile ni Japón; el Trocadéro es el lugar de la cámara y no se ve.',
  },
  /* C · la torre al centro, el Palacio y la Escuela Normal a los lados, el Sena en diagonal por la esquina del frente */
  C: {
    nombre: 'La torre al centro, el Palacio y la Normal a los lados, el Sena por la esquina',
    texto: 'La torre al centro, de fiesta, con la alameda que la cruza en diagonal: del puente de Iéna, en la esquina del frente, a los parterres del Campo de Marte, en la del fondo. El Sena corta la esquina del frente con su muelle y sus cajas. A un lado, el Palacio de las Artes Liberales con el café, la escuela de Prusia y el pabellón de Argentina asomado al muelle; al otro, la Escuela Normal con su estación, el kindergarten con el sitio de Kergomard y el libro de lectura; la ley, en la orilla, junto al puente. Notre-Dame asoma lejos, sobre los tejados del fondo.',
    losa: { x0: -1, z0: -1 },
    agua: (x, z) => (1.56 - Math.abs(x + z - 31)) / Math.SQRT2,
    flujo: [Math.SQRT1_2, -Math.SQRT1_2],
    muros: [[[11.27, E1], [E1, 11.27], [1, 1], false], [[14.73, E1], [E1, 14.73], [-1, -1], true]],
    zona: (x, z) => {
      if (x + z > 32.6) return 'telon';
      if (x < 1.7 || z < 1.7) return Math.abs(x - z) < 0.75 ? 'allee' : 'telon';
      if (Math.abs(x - z) < 0.75 && x + z < 29.4) return 'allee';
      if ((z > 12.2 && z < 12.8 && x < 6.6) || (x > 12.0 && x < 12.6 && z > 1.7 && z < 6.4) || (z > 8.95 && z < 9.5 && x > 13.4)) return 'allee';
      return 'grava';
    },
    arma(K, X) {
      const { poner, arbol, P } = X;
      // el telón: los tejados de París y Notre-Dame lejana, río arriba; los castaños de las avenidas
      X.notreDame(9.6, -0.35, PI / 2);
      [[6.9, -0.45, 1.0, 1.0], [12.2, -0.45, 1.0, 1.0], [16.2, -0.4, 1.1, 1.05]].forEach(([x, z, w, h], i) => poner(inmueble(K, { w, d: 0.7, h, semilla: i + 2 }), x, z));
      [[-0.1, 6.8], [-0.1, 12.0], [-0.1, 16.2]].forEach(([x, z], i) => poner(inmueble(K, { w: 0.9, d: 0.7, h: 0.95, semilla: 8 + i }), x, z, PI / 2));
      [3.0, 4.6, 13.6].forEach((x, i) => arbol(x, 0.85, 0.9, 30 + i)); [3.2, 4.8, 8.0, 11.4, 15.0].forEach((z, i) => arbol(0.85, z, 0.9, 35 + i));
      // el Sena por la esquina: el puente en el eje de la torre, la gabarra, el vapor, la otra orilla
      X.puente(15.5, 15.5, PI / 4);
      const ga = poner(gabarra(K, { semilla: 2, L: 2.0 }), 17.1, 13.9, PI / 4); ga.position.y = NIVEL;
      const va = poner(vapor(K, { nombre: 'HIRONDELLE', semilla: 1, L: 1.8 }), 13.95, 17.05, PI / 4 + PI); va.position.y = NIVEL;
      arbol(17.3, 17.2, 0.85, 21); poner(quiosco(K), 16.6, 17.5);
      // la torre al centro y el Campo de Marte detrás, en la esquina del fondo
      const T = X.torre(10, 10);
      [4.4].forEach((u, i) => [-1, 1].forEach(p => X.parterreD(u, p * 1.3, 2.0, 0.95, 3 + i + (p > 0))));
      [3.4, 5.0].forEach((u, i) => { X.arbolD(u, 2.5, 1.0, 50 + i); X.arbolD(u, -2.5, 1.0, 55 + i); });
      // un lado: el Palacio, el café, Prusia y Argentina, que mira al río
      const pal = poner(palacio(K, { etapa: 3 }), 14.6, 4.0, 0, ESC.palacio);
      const caf = poner(cafe(K), 10.85, 3.6, 0);
      const pru = poner(escuelaPrusia(K, { etapa: 3 }), 15.25, 8.05, 0, ESC.prusia);
      const arg = poner(pabellonArgentina(K), 16.2, 10.1, 0, ESC.pabellon);
      // el otro: la Normal, el kindergarten con el sitio de Kergomard, la ley y el libro
      const nor = poner(escuelaNormal(K, { etapa: 3 }), 4.9, 14.4, 0, ESC.normal);
      const kin = poner(kindergarten(K, { etapa: 3 }), 4.6, 9.9, 0, ESC.kinder);
      const ley = poner(laLey(K, { etapa: 3 }), 9.55, 15.2, 0, ESC.ley);
      const lib = poner(libroLectura(K, { etapa: 3 }), 3.5, 4.6, 0, ESC.libro);
      const ker = [6.3, 12.55]; poner(banco(K), ker[0] - 0.1, ker[1] - 0.4, 0);
      // el muelle junto al puente, con sus cajas
      X.muelle(15.85, 12.6, PI / 4, [[16.55, 12.55, PI / 4]], 2.2);
      [[13.6, 7.3], [17.6, 6.6], [7.6, 3.0], [8.0, 13.6]].forEach(([x, z], i) => arbol(x, z, 0.9, 80 + i));
      [[12.4, 6.6], [7.0, 12.6], [12.6, 13.6]].forEach(([x, z]) => poner(farola(K), x, z));
      P(10.3, 9.6, 3.9, { tipo: 'caballero', semilla: 3, pose: 'andar' }); P(9.9, 10.0, 3.9, { tipo: 'dama', semilla: 4, pose: 'andar' });
      P(14.75, 13.2, 0.8, { tipo: 'obrero', semilla: 5, pose: 'cargar' }); P(16.9, 11.8, -2.4, { tipo: 'obrero', semilla: 6, pose: 'cargar' });
      P(13.4, 12.6, 3.9, { tipo: 'nina', semilla: 7, pose: 'andar' });
      return { T, pal, nor, kin, ley, pru, lib, arg, caf, ker, luz: [15.6, 12.9],
        camino: 'la alameda cruza en diagonal (|x − z| < 0,75): del puente (14,4, 14,4) a los pies de la torre (10, 10) y de ahí al Campo de Marte del fondo; las cruzadas: z ≈ 12,5 (del borde izquierdo a la torre, entre el kindergarten y la Normal), x ≈ 12,3 (del café al Palacio) y z ≈ 9,2 (de la torre a Argentina)' };
    },
    nota: 'Recomiendo esta: la torre domina desde el centro y casi siempre está en el cuadro, también al abrir de cerca; el Sena con su orilla, el puente en el eje y el muelle de los cuadernos quedan adelante, abajo en la pantalla, a mano del pulgar; y la torre no tapa nada que se toque. Lo que tapa la torre: detrás de ella, en la línea de la cámara, queda solo el Campo de Marte de la esquina del fondo (la alameda, dos parterres y castaños) y el telón. Notre-Dame va sobre los tejados del fondo, a la derecha de la línea de la torre: el río del tablero sale por la esquina del frente y no se lo ve llegar a ella (licencia). El Trocadéro quedaría al otro lado del puente, fuera del tablero.',
  },
};
export const VARIANTE = 'C';

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), vivo = new THREE.Group(), gente_ = new THREE.Group(), marcas = new THREE.Group(); g.add(quieto, vivo, gente_, marcas);
  // el suelo, el agua y los muros
  quieto.add(terreno(K, T));
  const { x0, z0 } = T.losa, pts = [];
  if (variante === 'C') pts.push([31 - 1.56 - E1, E1], [E1, 31 - 1.56 - E1], [E1, 31 + 1.56 - E1], [31 + 1.56 - E1, E1]);
  else { const zs = variante === 'A' ? [0.2, 2.4] : [14.2, 16.4]; pts.push([x0, zs[0]], [E1, zs[0]], [E1, zs[1]], [x0, zs[1]]); }
  vivo.add(aguaPoli(K, pts, T.flujo));
  for (const [a, b, hacia, pretil] of T.muros) quieto.add(muroSeg(K, a, b, hacia, { pretil }));
  // los ayudantes
  let torreG = null; const piezas = [];
  const X = {
    poner: (o, x, z, ry = 0, s = 1) => { o.updateMatrixWorld(true); o.userData.cajaL = new THREE.Box3().setFromObject(o); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); (o.userData.vivo ? vivo : quieto).add(o); piezas.push(o); return o; },
    P: (x, z, rot, op) => { const o = gente(K, x, z, rot, op); gente_.add(o); return o; },
    arbol: (x, z, s, sem) => { const a = castano(K, s, sem); a.position.set(x, 0, z); quieto.add(a); },
    // en la diagonal del tablero: u = (x + z) / 2 a lo largo, p de costado (positivo hacia +x)
    arbolD: (u, p, s, sem) => X.arbol(u + p / Math.SQRT2, u - p / Math.SQRT2, s, sem),
    parterreD: (u, p, L, W, sem) => { const o = new THREE.Group(); o.add(parterre(K, L, W, 0, 0, { semilla: sem, macizo: true })); o.position.set(u + p / Math.SQRT2, 0, u - p / Math.SQRT2); o.rotation.y = -PI / 4; quieto.add(o); },
    parterreR: (x, z, w, d, sem) => quieto.add(parterre(K, w, d, x, z, { semilla: sem, macizo: true })),
    torre: (x, z) => { torreG = torre(K, { etapa: 3, fiesta: true }); torreG.position.set(x, 0, z); g.add(torreG); return torreG; },
    puente: (x, z, ry) => { const p = puenteIena(K, { ancho: 0.8, vano: 0.34, pila: 0.1, estribo: 0.45 }); p.position.set(x, 0, z); p.rotation.y = ry; quieto.add(p); X.pte = { x, z, ry }; return p; },
    notreDame: (x, z, ry, y = 0.01) => { const nd = notreDame(K, 3); nd.scale.setScalar(1.15); nd.rotation.y = ry - PI / 2; nd.position.set(x, y, z); quieto.add(nd); X.nd = [x, z]; return nd; },
    isla: (x, z, w, d) => { const o = new THREE.Group(); pon(o, K.malla(K.caja(w, -NIVEL + 0.12, d), matCaliza(K, w, 0.6), O(0.004)), 0, (NIVEL - 0.1) / 2 + 0.01, 0); bx(o, K, w - 0.08, 0.02, d - 0.08, EX.cespedD, 0, 0.02, 0, { grosor: 0.002 }); o.position.set(x, 0, z); quieto.add(o); },
    /* el muelle: las pilas de cajas con el nombre de cada país, los toneles, los sacos y las grúas; (x, z) es el centro de
       las pilas, ry su giro, L su largo */
    muelle: (x, z, ry, gruas, L = 3.8) => {
      const m = new THREE.Group(), NB = ['JAPON', 'ARGENTINE', 'CHILI', 'U.S.A.', 'MEXIQUE', 'BELGIQUE', 'BRÉSIL', 'SUISSE'];
      let q = 0; const n = Math.max(3, Math.round(L / 0.75));
      for (let k = 0; k < n; k++) { const px = -L / 2 + (k + 0.5) * L / n, alto = 1 + (h3(k, 4) > 0.4) + (h3(k, 5) > 0.7); for (let f = 0; f < 2; f++) for (let a = 0; a < alto - f; a++) { const cj = cajaPais(K, NB[q++ % NB.length], 1.55); cj.position.set(px + f * 0.18 + h3(q, 1) * 0.03 - 0.12, a * 0.295, -0.15 + f * 0.33); cj.rotation.y = (h3(q, 2) - 0.5) * 0.2; m.add(cj); } }
      for (let i = 0; i < 3; i++) { const t = K.malla(K.cilindro(0.075, 0.085, 0.22, 10), '#8a6040', O(0.0015)); t.position.set(L / 2 + 0.2 + (i % 2) * 0.18, 0.11, -0.1 + Math.floor(i / 2) * 0.2); m.add(t); }
      for (let i = 0; i < 3; i++) { const s = K.malla(K.esfera(0.1, 0.5), '#cdb88f', O(0.0015)); s.scale.set(1.2, 0.6, 0.9); s.position.set(-L / 2 - 0.3 + i * 0.2, 0.06, 0.1); m.add(s); }
      m.position.set(x, 0, z); m.rotation.y = ry; quieto.add(m);
      for (const [gx, gz, gry] of gruas) { const gr = gruaMuelle(K, { carga: 'U.S.A.', semilla: gx, alto: 1.1, pluma: 1.05 }); gr.position.set(gx, 0, gz); gr.rotation.y = gry; vivo.add(gr); }
      X.muelleC = [x, z]; X.muelleL = L; X.muelleRy = ry;
    },
  };
  const R = T.arma(K, X);
  // dónde va cada ancla: un punto de la pieza en sus coordenadas locales → el tablero
  const enPieza = (o, lx, lz) => { const s = o.scale.x, c = Math.cos(o.rotation.y), sn = Math.sin(o.rotation.y); return [o.position.x + (lx * c + lz * sn) * s, o.position.z + (-lx * sn + lz * c) * s]; };
  const frente = (o, d = 0.45) => { const b = o.userData.cajaL; return enPieza(o, (b.min.x + b.max.x) / 2, b.max.z + d / o.scale.x); };
  const altoDe = o => o.userData.cajaL.max.y * o.scale.x;
  const A = [];
  const pon_ = (t, p, tipo, alto, extra = {}) => A.push({ t, p, tipo, alto, ...extra });
  pon_('1 · la escuela de Prusia', frente(R.pru), 'saber', altoDe(R.pru) + 0.35);
  pon_('2 · la Escuela Normal y su estación', enPieza(R.nor, -0.55, 3.42), 'saber', altoDe(R.nor) + 0.2);
  pon_('3 · el kindergarten', frente(R.kin), 'saber', altoDe(R.kin) + 0.45);
  pon_('4 · la ley', frente(R.ley), 'saber', altoDe(R.ley) + 0.3);
  pon_('5 · el libro de lectura', frente(R.lib), 'saber', altoDe(R.lib) + 0.45);
  pon_('6 · el Palacio (el Congreso de 1889)', frente(R.pal), 'saber', 2.6);
  pon_('la torre', [R.T.position.x + 1.4, R.T.position.z + 1.4], 'toca', 3.4);
  pon_('Argentina: el baúl de Sarmiento', frente(R.arg), 'toca', altoDe(R.arg) + 0.35);
  if (R.chi) pon_('Chile', frente(R.chi), 'toca', altoDe(R.chi) + 0.3);
  pon_('el café', frente(R.caf, 1.35), 'toca', 1.5);
  pon_('Kergomard (la consejera)', R.ker, 'toca', 1.2);
  const vl = R.caf.userData.ventana, vp = enPieza(R.caf, vl[0], vl[2] + 0.02);
  // las anclas, y lo que la torre tapa: un rayo desde cada una hacia la cámara, contra la malla de la torre (antes de fundir)
  g.updateMatrixWorld(true);
  const ray = new THREE.Raycaster(), tapa = (x, z, y) => { ray.set(new THREE.Vector3(x - 10, y, z - 10), DIR); ray.far = 60; return ray.intersectObject(torreG, true).length > 0; };
  const tapados = [], medio = [];
  for (const a of A) {
    if (a.t === 'la torre') continue;
    const h = [0.25, 0.7, 1.2].map(y => tapa(a.p[0], a.p[1], y)), n = h.filter(Boolean).length;
    if (n === 3) tapados.push(a.t); else if (n) medio.push(a.t);
  }
  const vTapa = tapa(vp[0], vp[1], vl[1]);
  const ndTapa = X.nd ? [0.3, 0.8, 1.3].filter(y => tapa(X.nd[0], X.nd[1], y)).length : 0;
  for (const a of A) marcas.add(ancla(K, a.t, a.p[0], a.p[1], 0, a.tipo, { alto: a.alto }));
  marcas.add(ancla(K, 'la ventana del café (de noche)', vp[0] + 0.25, vp[1] + 0.1, vl[1] + 0.35, 'secreto', { poste: false, alto: 0.35 }));
  marcas.add(ancla(K, 'los cuadernos: luces del muelle', R.luz[0], R.luz[1], 0.05, 'luz', { alto: 1.05 }));
  // la medida del celular vertical (390 × 844): la proyección del juego en la vista completa (⌂) y de cerca (1,75×)
  const zm = Math.min((390 - 20) / (16 * 66), (844 - 168 - 150 - 24) / (16 * 34 + 90)), cy = 168 + (844 - 168 - 150) / 2 + 24 * zm, zc = Math.min(0.78, zm * 1.75);
  const sy = (x, y, z) => cy + (x + z - 20) * 16 * zm - y * 32 * Math.SQRT2 * Math.cos(PI / 6) * zm;
  let ymin = 1e9, ymax = -1e9; const bb = new THREE.Box3(), v = new THREE.Vector3();
  for (const grp of [quieto, vivo, torreG]) grp.traverse(o => { if (!o.isMesh) return; bb.setFromObject(o); if (bb.isEmpty()) return; for (let i = 0; i < 8; i++) { v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z); const y = sy(v.x + 10, v.y, v.z + 10); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y); } });
  const tp = R.T.position, topeT = sy(tp.x, 15.02, tp.z), pieT = sy(tp.x, 0, tp.z), altoT = pieT - topeT, cerca = 15.02 * 32 * Math.SQRT2 * Math.cos(PI / 6) * zc;
  const mide = `Mide (celular vertical 390 × 844, la cámara del juego): en la vista completa (⌂, zoom ${(Math.round(zm * 100) / 100).toLocaleString('es-CL')}) el tablero con la torre y el telón ocupa de y = ${Math.round(ymin)} a y = ${Math.round(ymax)} px, ${Math.round(ymax - ymin)} px (el ${Math.round((ymax - ymin) / 844 * 100)} % del alto; la banda libre entre el HUD de arriba y el de abajo va de 168 a 694); la torre mide ${Math.round(altoT)} px y su punta queda en y = ${Math.round(topeT)}, ${topeT >= 168 ? `entera, ${Math.round(topeT - 168)} px bajo el HUD` : `${Math.round(168 - topeT)} px bajo el HUD (se corta)`}. De cerca (1,75×, zoom ${(Math.round(zc * 100) / 100).toLocaleString('es-CL')}) la torre mide ${Math.round(cerca)} px de los 521 que hay entre el HUD y la consejera: cabe entera si la cámara la encuadra.`;
  fundir(K, quieto, 0.008); fundir(K, torreG, 0.004);
  raiz.userData.tablero = T;
  // el motor: dónde va cada cosa (en baldosas del tablero)
  const lista = A.map(a => `${a.t.toUpperCase()} en ${xz(a.p)}`).join('; ');
  const pte = X.pte, dxp = Math.sin(pte.ry) * 1.5, dzp = Math.cos(pte.ry) * 1.5;
  const mc = X.muelleC, ml = X.muelleL / 2, mr = X.muelleRy, m0 = [mc[0] - Math.cos(mr) * ml, mc[1] + Math.sin(mr) * ml], m1 = [mc[0] + Math.cos(mr) * ml, mc[1] - Math.sin(mr) * ml];
  const motor = ` Aquí: la TORRE en ${xz([tp.x, tp.z])} (base de ${xz([tp.x - 3.17, tp.z - 3.17])} a ${xz([tp.x + 3.17, tp.z + 3.17])}: sus cuatro pies no se caminan, el centro sí); ${lista}; la VENTANA DEL SECRETO, la lucarna del café, en ${xz(vp)} a ${f1(vl[1])} de alto (userData.ventanaSecreto, para encenderla de noche); las LUCES de los cuadernos nacen entre las cajas del MUELLE, de ${xz(m0)} a ${xz(m1)}; el PUENTE de ${xz([pte.x - dxp, pte.z - dzp])} a ${xz([pte.x + dxp, pte.z + dzp])} (se camina encima); NOTRE-DAME, telón, en ${xz(X.nd)}; el camino: ${R.camino}.`;
  const tapa_ = `Medido con un rayo desde cada ancla hacia la cámara: ${tapados.length ? 'la torre tapa ' + tapados.join(', ') : 'la torre no tapa ninguna ancla'}${medio.length ? '; tapa a medias (por los arcos) ' + medio.join(', ') : ''}; la ventana del secreto ${vTapa ? 'queda tapada' : 'se ve'}; Notre-Dame ${ndTapa ? 'queda tapada en parte' : 'se ve entera'}.`;
  return { raiz, motor, mide, tapa: tapa_ };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala de juego, como el de Yverdon y New Lanark: la torre a la escala de su fila (el héroe no se achica) y las demás piezas un poco menores para que quepan los seis saberes con sitio para caminar. Anillos ámbar: los seis saberes; azules: lo demás que se toca; violeta: la ventana del secreto; verde: donde nacen las luces de los cuadernos', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const out = Object.keys(TABLEROS).map(v => {
    const T = TABLEROS[v], { raiz, motor, mide, tapa } = maqueta(K, v);
    const total = tri(raiz), genteT = tri(raiz.children[0].children[2]);
    const costo = `Costo: ${Math.round(total / 1000)} k triángulos con todo (${Math.round((total - genteT) / 1000)} k sin los ${raiz.children[0].children[2].children.length} paseantes del adorno, que suman ${Math.round(genteT / 1000)} k).`;
    window.__expo = Object.assign(window.__expo || {}, { ['tablero' + v]: { total, genteT, mide, tapa } });
    return { g: raiz, pieza: raiz, nombre: T.nombre, texto: T.texto, motor: 'El motor de la época tendría que declarar la torre (su base no se camina, salvo el centro), las anclas de los seis saberes, el muelle (la querencia de los cuadernos en libre(x, y)), el puente que se camina, el Sena con enAgua, el café y su ventana, el pabellón de Argentina y el sitio de la consejera.' + motor, nota: `${T.nota} ${tapa} ${costo} ${mide}`, reco: v === VARIANTE, anim: (t, dt) => animarTodo(raiz, t, dt) };
  });
  return out;
}
