/* ============================================================
   conwy/tablero · fila 5 de la hoja: EL TABLERO (docs/era12-plan.md, «El lugar: la llegada, el héroe y el tablero» y
   «El gesto: HACER SITIO»)
   Las tres composiciones del tablero entero de Conwy (época id 12, Gales, 1939-1945: el pueblo que recibe a los niños
   evacuados de Liverpool) con las piezas de las filas 1 a 4, más la recomendada tal como se ve A LA LLEGADA (septiembre de
   1939: el tren saliendo del puente tubular, los niños en el andén con su etiqueta, el pueblo todavía sin ellos).
   La isla es la de las otras épocas: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la
   esquina de x + z chicas), con su franja de telón detrás de los dos bordes del fondo: el estuario del Conwy, el mar y los
   montes de Snowdonia. La época es SOBRIA: nada de violencia a la vista.
   Lo que va en cada tablero (las ANCLAS, con nombre): el castillo con sus dos puentes y el estuario (el emblema); la vía y
   la estación con su andén (por donde llega el tren: cada tren es una ronda del gesto); la sala del pueblo; las NUEVE casas
   que reciben (los cinco tipos de alojar.js; son los blancos del gesto, con un anillo naranja en la puerta); los seis
   edificios de los saberes; Lady Reading; por dónde llega Susan Isaacs; el camino de la costa por donde llega el grupo de
   Gwrych hacia la granja de la ladera; el buzón (el material: las cartas, abajo, a mano del pulgar); el aula de la radio
   del secreto (discreta, al borde); el estante de la herencia; y el telón.
   LA ESCALA: el castillo va a la escala de su fila (×1, el héroe no se achica); los edificios de pueblo.js, las casas y la
   sala de alojar.js salen a 0,72 de su tamaño de hoja (que ya es ×1,4): quedan a ~1 del kit, con casas de ~1,1 de alto y
   puertas a la medida de un niño, y el castillo (3,3 con sus torrecillas) los dobla o los triplica. La gente mide lo del kit.
   Lo que se mide y se escribe en cada tarjeta: cuánto del castillo se ve desde la cámara (rayos desde sus ocho torres); si
   algún rótulo pisa a otro; y lo que ve un celular vertical de 390 × 844 con la proyección del juego (19-render: fitZoom;
   168 px de HUD arriba y 150 abajo; ui3d: la cámara de apertura a 1,75 × fitZoom): la vista completa (⌂) y la de apertura,
   que se dibuja en la tarjeta como un marco azul, con cuántas casas del gesto entran y a qué altura de la pantalla.
   ============================================================ */
import * as THREE from 'three';
import { CW, TONOS_PASTO, TONOS_GRAVA, TONOS_ARENA, pon, r2, O, h3, fundir, propia, uvMundo, texAgua, animarTodo, mirar, via, tren, montes, arbol, barca, banco, casaGalesa, cabina, sacos, gente, maleta, matas, lienzo, torre } from './comun.js';
import { castillo, M as MC } from './castillo.js';
import { sala, casaTipo, buzonCarta } from './alojar.js';
import { escuela, estacion, capilla, granja, correos, radio as casaRadio } from './pueblo.js';
import { isaacs, ladyReading, grupoGwrych, radio as aparato, estante, maestraLiverpool, jefeEstacion, sacoCorreo } from './gente.js';

const PI = Math.PI, E0 = 2, E1 = 18, FONDO = -0.9, NIVEL = -0.24, LECHO = -0.62;
const SE = 0.72;   // los edificios, las casas y la sala: 0,72 de su tamaño de hoja (ver la cabecera)
const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2);
const CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100); CAM.position.copy(DIR).multiplyScalar(40); CAM.lookAt(0, 0, 0); CAM.updateMatrixWorld();
/* la proyección del juego en el celular vertical: px por unidad de la cámara a zoom 1, el zoom de la vista completa y el de apertura */
const PXU = 32 * Math.SQRT2, PXY = PXU * Math.cos(PI / 6);
const ZM = Math.min((390 - 20) / (16 * 66), (844 - 168 - 150 - 24) / (16 * 34 + 90)), ZC = Math.min(0.78, ZM * 1.75), BANDA = [168, 694];
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const D2 = (u, v) => [(v + u) / Math.SQRT2, (v - u) / Math.SQRT2];   // de (u, v), el plano de la cámara (u a la derecha, v hacia ella), al tablero
const CORTE = [CW.roca, CW.rocaD, CW.rocaL, CW.piedraD], TONOS_TELON = ['#8fae69', '#87a663', '#98b672', '#a1b878', '#8aa866'];
const TONOS_HELECHO = ['#a3bd7a', '#9cb874', '#a8c07f'];

/* los seis edificios de los saberes (pueblo.js) y su número en el plan. El saber 6 no tiene edificio propio en pueblo.js:
   va en la capilla, cuya etapa 3 suma la sala nueva (donde iría el cartel del art. 26). Está por decidir. */
const FN = { radio: casaRadio, estacion, escuela, correos, granja, capilla };
const SABER = { radio: '1 · la radio escolar', estacion: '2 · la evacuación', escuela: '3 · el turno doble', correos: '4 · lo que dicen los niños', granja: '5 · entrenar a millones', capilla: '6 · la secundaria para todos' };
/* la estación de pueblo.js trae su vía delante: en z = 1,4 × 1,4 (y × SE en el tablero) */
const VIA_EST = 1.4 * 1.4 * SE, Z_VIA = MC.vias;   // las dos vías del castillo, en su z local (la del norte y la del sur)

/* ---------- los rótulos y las anclas (los de la fila 5 de Santiniketan) ---------- */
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
const TIPO_ANCLA = { saber: ['#f2b441', '#d69a2a', '#4a3216'], toca: ['#7fb0d8', '#4f7ea8', '#22384d'], gesto: ['#e8875a', '#b8522e', '#4a2416'], secreto: ['#b79ae0', '#7a5ab0', '#3a2a5a'], luz: ['#8cc47a', '#5f9a4e', '#2f4a26'] };
function anillo(K, x, y, z, color, r = 0.34) {
  const m = new THREE.Mesh(propia(new THREE.RingGeometry(r * 0.76, r, 36)), K.mat(color, { side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.set(x, y + 0.04, z); return m;
}
function ancla(K, texto, x, z, y, tipo = 'saber', { alto = 1.0, poste = true, dx = 0, dz = 0 } = {}) {
  const g = new THREE.Group(), [cA, cB, cT] = TIPO_ANCLA[tipo];
  if (poste) {
    g.add(anillo(K, x, y, z, cA, 0.4));
    const p = K.malla(K.cilindro(0.022, 0.022, 0.5, 6), cB, { grosor: 0.003 }); p.position.set(x, y + 0.25, z); g.add(p);
  }
  const l = rotulo(texto, { borde: cB, tinta: cT }); l.position.set(x + dx, y + alto, z + dz); g.add(l);
  g.userData.rotulo = l;
  return g;
}

/* ---------- el agua y el relieve ---------- */
function dPoli(p, x, z, cerrado = false) {
  let d = 1e9; const n = p.length;
  for (let i = 0; i < (cerrado ? n : n - 1); i++) {
    const [ax, az] = p[i], [bx, bz] = p[(i + 1) % n], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
function dentroPoli(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
/* la distancia con signo al agua: positiva adentro (la unión de los polígonos del agua) */
const distAgua = polis => (x, z) => { let d = -1e9; for (const p of polis) { const b = dPoli(p, x, z, true); d = Math.max(d, dentroPoli(p, x, z) ? b : -b); } return d; };
function hacerRelieve(T) {
  const dA = distAgua(T.agua), base = T.base || (() => 0);
  T.dAgua = dA;
  return (x, z) => { let y = base(x, z); const d = dA(x, z); if (d > -0.55) { const t = sm(-0.55, 0.35, d); y = y * (1 - t) + LECHO * t; } return y; };
}
function zonaDe(T) {
  return (x, z) => {
    for (const c of T.calles) if (dPoli(c.p, x, z) < c.w / 2) return 'calle';
    for (const c of T.campos || []) if (dentroPoli(c, x, z)) return 'campo';
    if (x < E0 || z < E0 || x > E1 || z > E1) return 'telon';
    return 'tablero';
  };
}

/* ---------- el suelo: el relieve con colores por zona y su corte en las dos caras que mira la cámara ---------- */
function terreno(K, T, verde) {
  const R = 0.25, { x0, z0 } = T.losa, nx = Math.round((E1 - x0) / R), nz = Math.round((E1 - z0) / R), A = T.alto;
  const H = []; for (let i = 0; i <= nx; i++) { H[i] = []; for (let j = 0; j <= nz; j++) H[i][j] = A(x0 + i * R, z0 + j * R); }
  const pos = [], col = [], c = new THREE.Color(), va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
  const tono = (x, y, z, ny) => {
    if (ny < 0.8) return veteado(CORTE, x, z, 4);
    if (y < -0.1) return veteado(TONOS_ARENA, x, z);
    const zn = T.zona(x, z);
    if (zn === 'calle') return veteado(TONOS_GRAVA, x, z);
    if (zn === 'campo') return verde > 0.3 ? (Math.floor((x + z) * 2.6) % 2 ? veteado(['#d9c07a', '#d2b872'], x, z) : veteado(['#8a6e4c', '#7f6646'], x, z)) : veteado(['#9fc074', '#97ba6e'], x, z);
    if (zn === 'telon') return mancha(x, z) > 0.78 ? veteado(TONOS_HELECHO, x, z) : veteado(TONOS_TELON, x, z);
    return mancha(x, z) > 1 - verde ? veteado(['#a7c77f', '#a0c279', '#acc985'], x, z) : veteado(TONOS_PASTO, x, z);
  };
  const tri = (p, q, s) => {
    if (Math.max(p[1], q[1], s[1]) < NIVEL - 0.25) return;   // el lecho, bajo el agua
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    c.set(tono((p[0] + q[0] + s[0]) / 3, (p[1] + q[1] + s[1]) / 3, (p[2] + q[2] + s[2]) / 3, n.y));
    for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); col.push(c.r, c.g, c.b); }
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + i * R, z = z0 + j * R, a = [x, H[i][j], z], b = [x, H[i][j + 1], z + R], d = [x + R, H[i + 1][j], z], e = [x + R, H[i + 1][j + 1], z + R];
    tri(a, b, d); tri(b, e, d);
  }
  // el corte de la losa: x = 18 (a lo largo de z) y z = 18 (a lo largo de x), por capas, siguiendo el relieve
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const P = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [P(pa, ya0), P(pa, Math.max(ya0, ya1)), P(pb, Math.max(yb0, yb1)), P(pa, ya0), P(pb, Math.max(yb0, yb1)), P(pb, yb0)]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  const CAPAS = [[-0.07, 9, '#6f8f4e'], [-0.24, -0.07, CW.tierra], [-0.46, -0.24, CW.rocaD], [FONDO, -0.46, CW.rocaS]];
  for (const enX of [true, false]) {
    const u0 = enX ? z0 : x0, N = Math.round((E1 - u0) / R);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * R, pb = pa + R, ha = enX ? A(E1, pa) : A(pa, E1), hb = enX ? A(E1, pb) : A(pb, E1);
      if (ha < NIVEL || hb < NIVEL) capa(CW.aguaD, Math.min(ha, NIVEL), NIVEL, Math.min(hb, NIVEL), NIVEL, pa, pb, enX);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
}
/* el agua: un plano a la altura NIVEL sobre toda la losa (la tierra lo tapa donde no hay agua), con la textura del estuario que corre */
function aguas(K, T) {
  const { x0, z0 } = T.losa, w = E1 - x0, d = E1 - z0;
  const geo = uvMundo(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), 'agua');
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  const m = new THREE.Mesh(propia(geo), K.matMapa(tex)); m.position.set((x0 + E1) / 2, NIVEL, (z0 + E1) / 2); m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => tex.offset.set(T.flujo[0] * 0.02 * t, T.flujo[1] * 0.02 * t);
  return m;
}

/* ---------- lo propio del tablero: la muralla de la villa, la mesa del té, la radio del secreto ---------- */
/* un tramo de la muralla de la villa (1283-1287, con sus torres en D): de a hasta b, con una torre en cada cabo */
function muralla(K, a, b, { torres = true } = {}) {
  const g = new THREE.Group(); g.add(lienzo(K, a, b, { h: 0.92, grueso: 0.18, afuera: 1 }));
  if (torres) for (const p of [a, b]) { const t = torre(K, { r: 0.24, h: 1.12, saeteras: 1, semilla: Math.round(p[0] * 3) }); t.position.set(p[0], 0, p[1]); g.add(t); }
  return g;
}
/* la radio del secreto, al borde: un cobertizo de pizarra abierto al frente con la mesa, la radio de la escuela y una silla */
function rinconRadio(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.9, 0.62, 0.06), CW.piedraD, O(0.002)), 0, 0.31, -0.3);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.06, 0.62, 0.6), CW.piedra, O(0.002)), s * 0.42, 0.31, 0);
  const t = K.malla(K.caja(1.0, 0.05, 0.74), CW.pizarra, O(0.002)); t.position.set(0, 0.66, 0.02); t.rotation.x = 0.12; g.add(t);
  pon(g, K.malla(K.caja(0.5, 0.03, 0.3), '#8a6a48', O(0.0015)), 0, 0.3, -0.1);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(g, K.malla(K.caja(0.025, 0.3, 0.025), '#6e5238', { sinTinta: true }), sx * 0.22, 0.15, -0.1 + sz * 0.12);
  const r = aparato(K, { encendida: false }); r.scale.setScalar(0.42); r.position.set(0, 0.315, -0.12); g.add(r);
  return g;
}

/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara su losa (hasta dónde llega el telón), su agua (polígonos en el tablero), su relieve (base), sus
   calles, el castillo (centro, giro: el castillo de castillo.js corre a lo largo de su x local con los puentes en +x y el
   frente con las vías en +z) y arma(K, X, fase) pone las piezas ('media': media época; 'llegada': la primera vista).
   ============================================================ */
/* el marco local de un castillo puesto en (x, z) con giro ry: (lx, lz) → el tablero, y del tablero → (lx, lz) */
const marcoC = c => { const co = Math.cos(c.ry), si = Math.sin(c.ry); return { a: (lx, lz) => [c.x + lx * co + lz * si, c.z - lx * si + lz * co], de: (x, z) => { const dx = x - c.x, dz = z - c.z; return [dx * co - dz * si, dx * si + dz * co]; } }; };
const banda = (L, a0 = MC.orilla[0], a1 = MC.orilla[1]) => [L(a0, -30), L(a1, -30), L(a1, 30), L(a0, 30)];   // el estuario entre las orillas del castillo
const CB = { x: D2(2.4, 9.6)[0], z: D2(2.4, 9.6)[1], ry: PI / 4 }, LB = marcoC(CB).a;
const CC = { x: 10.68, z: 11.38, ry: -0.485 }, MCc = marcoC(CC), LC = MCc.a, RYC = CC.ry + PI / 2;
const dRect = (lx, lz, x0, x1, z0, z1) => Math.min(lx - x0, x1 - lx, lz - z0, z1 - lz);
export const TABLEROS = {
  /* A · el castillo al fondo sobre su roca, el estuario detrás, el pueblo bajando hacia la cámara */
  A: {
    nombre: 'El castillo al fondo sobre su roca, el estuario detrás y el pueblo bajando hacia la cámara',
    texto: 'El castillo de Eduardo I corre a lo largo del borde izquierdo del fondo, sobre su roca, con sus ocho torres; sus dos puentes salen por detrás hacia el estuario, que pasa por el borde del fondo y se abre al mar a la derecha, con Snowdonia en la otra orilla. Del puente tubular sale la vía, que baja por todo el tablero al pie del castillo hasta la estación, del lado del castillo, y entra al pueblo por la muralla de la villa. Del otro lado de la vía, el pueblo baja hacia la cámara: arriba, junto al camino de la costa, la escuela, la capilla y la granja en su loma; al medio, la sala del pueblo con Lady Reading, el correo y la casa de la radio; abajo, en tres calles, las nueve casas que reciben, con el buzón en la esquina.',
    losa: { x0: -2.6, z0: -3.6 },
    flujo: [-1, 0],
    castillo: { x: 4.0, z: 5.6, ry: PI / 2 },
    // el estuario: la franja entre las orillas del castillo (z de −1,95 a 1,5), que se abre al mar a la derecha
    agua: [[[-9, -1.95], [30, -1.95], [30, 1.5], [-9, 1.5]], [[12.6, -9], [30, -9], [30, 1.5], [12.6, 1.5]]],
    base: (x, z) => 0.42 * (1 - sm(1.4, 3.0, Math.hypot(x - 16.3, z - 4.8))),   // la loma de la granja
    calles: [
      { p: [[7.75, 2.75], [18, 2.75]], w: 0.7 },
      { p: [[7.75, 2.75], [7.75, 18]], w: 0.72 },
      { p: [[7.75, 10.55], [18, 10.55]], w: 0.8 },
      { p: [[7.75, 13.07], [18, 13.07]], w: 0.58 },
      { p: [[7.75, 15.56], [18, 15.56]], w: 0.58 },
      { p: [[11.95, 2.75], [11.95, 10.55]], w: 0.56 },
    ],
    apertura: [7.85, 7.15],
    arma(K, X, fase) {
      const media = fase === 'media';
      // el telón: la otra orilla del estuario con sus árboles y la casita del peaje; los montes; las barcas; el mar a la derecha
      X.montes(16, 4.6, -3.25, 0, { alto: 1.9, n: 6, semilla: 3 });
      X.montes(17, -2.15, 9.6, PI / 2, { alto: 1.05, n: 6, semilla: 7, prof: 0.6 });
      [[-1.5, -2.6, 'roble', 0.85], [0.6, -2.7, 'pino', 0.9], [2.2, -2.5, 'roble', 0.8], [6.0, -2.75, 'fresno', 0.85], [8.8, -2.55, 'roble', 0.8], [11.2, -2.7, 'pino', 0.85],
       [-1.6, 4.5, 'pino', 0.9], [-0.9, 13.0, 'roble', 0.85], [-1.4, 16.8, 'pino', 0.8], [0.3, 7.6, 'roble', 0.75]].forEach(([x, z, t, s], i) => X.arbol(t, s, x, z, 30 + i));
      X.poner(casaGalesa(K, { w: 0.55, d: 0.45, pisos: 1, muro: 'piedra', chimeneas: 1, semilla: 7 }), 4.9, -2.55, 0, 1, { bloquea: false });
      X.barcas([[9.5, 0.2, '#3f5e6e', 0.4], [12.0, -0.8, '#e0d8c6', -0.3], [15.5, -1.6, '#8a4a3a', 0.2], [14.0, 0.6, '#3f5e6e', -0.8]]);
      // el héroe con sus vías, la estación y el tren
      X.castillo(media ? 2 : 1);
      const st = X.estacion(-7.0, media ? 2 : 1);
      X.vias(-12.4, st);
      if (media) X.tren(-8.75, 0, 3); else X.tren(0.45, 0, 3);
      X.anden(st, fase);
      X.poner(muralla(K, [2.25, 15.35], [5.45, 15.35]), 0, 0, 0, 1, { bloquea: true, y: 0 });
      // el pueblo: los edificios de los saberes y la sala
      X.edificio('escuela', 10.0, 4.0, 0, media ? 2 : 1);
      X.edificio('capilla', 13.35, 4.05, 0, 1);
      X.edificio('granja', 16.2, 4.45, 0, media ? 2 : 1);
      X.edificio('correos', 14.2, 8.4, 0, media ? 2 : 1);
      X.edificio('radio', 16.75, 7.95, 0, 1, { secreto: [0.35, -1.05, PI / 2] });
      X.sala(9.9, 8.2, 0, media ? 2 : 1);
      // las nueve casas del gesto, en tres calles
      const E = media ? ['recibido', 'recibido', 'vacia', 'hermanos', 'extraña', 'vacia', 'recibido', 'volvio', 'vacia'] : Array(9).fill('vacia');
      [['libros', 9.6, 11.45], ['granja', 12.9, 11.45], ['galesa', 16.2, 11.45], ['hermanos', 9.4, 13.95], ['tienda', 13.4, 13.95], ['libros', 16.4, 13.95], ['galesa', 9.5, 16.45], ['granja', 12.8, 16.45], ['hermanos', 15.9, 16.45]]
        .forEach(([t, x, z], i) => X.casa(t, x, z, 0, E[i], media && i % 3 !== 2 ? 2 : 1));
      // el buzón, la herencia, la consejera, la pensadora, los de Gwrych
      X.buzon(8.05, 17.25, -PI / 4);
      if (media) X.herencia(8.75, 6.3, 0);
      X.reading(9.9, 10.05, mirar(9.9, 10.05, 9.3, 11.2));
      if (media) X.isaacs(17.25, 10.55, -PI / 2);
      if (media) X.gwrych(14.7, 2.75, -PI / 2);
      X.arbol('roble', 0.8, 11.3, 6.4, 71); X.arbol('fresno', 0.75, 15.2, 6.5, 72); X.arbol('roble', 0.7, 17.6, 9.3, 73);
      [[2.7, 11.6, 'roble', 0.85], [3.1, 13.3, 'fresno', 0.8], [2.6, 14.6, 'roble', 0.7], [3.0, 16.6, 'pino', 0.85], [4.6, 17.2, 'roble', 0.8], [2.6, 17.5, 'roble', 0.7]].forEach(([x, z, t, s], i) => X.arbol(t, s, x, z, 80 + i));
      return {
        reading: [9.9, 10.05], isaacs: [17.25, 10.55], gwrych: [14.7, 2.75], buzon: [8.05, 17.25], herencia: [8.75, 6.3],
        camino: 'la vía sale del portal del tubular en (6,6, 1,9) y baja a lo largo de x ≈ 6,3 y 7,0 hasta el borde del frente; el camino de la estación la acompaña en x ≈ 7,75; el camino de la costa corre por z ≈ 2,75 desde el borde derecho; la calle mayor, z ≈ 10,55; las de las casas, z ≈ 13,1 y 15,6',
        telon: 'detrás del borde z = 2, el estuario con los dos puentes, que se abre al mar a la derecha (x > 12,5), y en la otra orilla los montes de Snowdonia; detrás del borde x = 2, las lomas y los pinos',
      };
    },
    nota: 'Recomiendo esta: es la del plan (el castillo en la esquina del fondo, el estuario por un borde con los dos puentes, la estación del lado del castillo, la escuela, la capilla y la sala hacia el frente) y la que cuenta la llegada de un vistazo: el tren sale del tubular y baja junto al castillo hacia el pueblo, en la misma línea que el ojo. Nada alto queda delante del castillo, porque el pueblo está al otro lado de la vía; las casas del gesto quedan abajo, en tres calles derechas, a mano del pulgar. El costo: el castillo se ve de costado y no de frente, y el estuario es una franja angosta detrás del borde.',
  },
  /* B · el castillo a la derecha, de frente; la vía cruza el tablero en diagonal, de esquina a esquina, con la estación al medio */
  B: {
    nombre: 'El castillo a un lado, de frente, y la vía cruzando en diagonal con la estación al medio',
    texto: 'La vía cruza el tablero en diagonal, de la esquina de la derecha a la de la izquierda, y lo parte en dos. Arriba, el castillo de frente a la cámara, con sus ocho torres en fila sobre la roca, y a su derecha los dos puentes sobre el estuario, que corta la esquina y se abre en una bahía detrás; del tubular sale la vía, que pasa al pie del castillo y llega a la estación, al medio, del lado del castillo; detrás, discretas, la capilla y la casa de la radio. Abajo, todo de frente: la escuela, la sala del pueblo con Lady Reading, el correo y la granja en su loma junto al camino de la costa, por donde suben los jóvenes de Gwrych; más abajo, en tres calles que se angostan hacia la esquina, las ocho casas que reciben, con el buzón en la punta.',
    losa: { x0: -2.6, z0: -3.6 },
    flujo: [0.5, -0.5],
    castillo: CB,
    agua: [banda(LB), [[9.4, -9], [30, -9], [30, -1.25], [9.4, -1.25]]],
    base: (x, z) => 0.4 * (1 - sm(1.3, 2.8, Math.hypot(x - D2(4.4, 15.0)[0], z - D2(4.4, 15.0)[1]))),
    calles: [
      { p: [D2(-10.6, 13.55), D2(6.3, 13.55)], w: 0.7 },
      { p: [D2(6.3, 13.55), D2(6.3, 19.2)], w: 0.6 },
      { p: [D2(-8.7, 16.75), D2(6.3, 16.75)], w: 0.5 },
      { p: [D2(-6.4, 19.05), D2(6.3, 19.05)], w: 0.5 },
      { p: [D2(-4.1, 21.35), D2(4.1, 21.35)], w: 0.5 },
    ],
    apertura: D2(3.85, 13.0),
    campos: [[[5.1, 2.35], [7.9, 2.35], [7.9, 3.9], [5.1, 3.9]], [[2.35, 2.35], [4.5, 2.35], [4.5, 3.6], [2.35, 3.6]]],
    arma(K, X, fase) {
      const media = fase === 'media', F = PI / 4, P = D2;
      // el telón: los montes detrás y a la izquierda, la otra orilla con el peaje y sus árboles, las barcas
      X.montes(13, 3.0, -3.25, 0, { alto: 1.9, n: 5, semilla: 3 });
      X.montes(17, -2.15, 9.6, PI / 2, { alto: 1.05, n: 6, semilla: 7, prof: 0.6 });
      [[-1.4, -2.6, 'roble', 0.85], [1.0, -2.7, 'pino', 0.9], [4.0, -2.5, 'roble', 0.8], [7.0, -2.7, 'fresno', 0.85], [16.9, 0.3, 'roble', 0.8], [17.6, -0.7, 'pino', 0.85], [15.6, 0.9, 'roble', 0.7],
       [-1.6, 4.5, 'pino', 0.9], [-0.9, 12.0, 'roble', 0.85], [-1.5, 16.6, 'pino', 0.8], [0.4, 7.4, 'roble', 0.75]].forEach(([x, z, t, s], i) => X.arbol(t, s, x, z, 30 + i));
      X.poner(casaGalesa(K, { w: 0.55, d: 0.45, pisos: 1, muro: 'piedra', chimeneas: 1, semilla: 7 }), 15.0, -0.45, -PI / 4, 1, { bloquea: false });
      X.barcas([[13.0, -1.0, '#3f5e6e', 0.9], [15.8, -2.6, '#e0d8c6', 0.3], [17.4, 3.6, '#8a4a3a', -0.7], [11.5, -2.4, '#3f5e6e', 1.6]]);
      // el héroe, la vía, la estación y el tren
      X.castillo(media ? 2 : 1);
      const st = X.estacion(-7.0, media ? 2 : 1);
      X.vias(-17, st);
      if (media) X.tren(-8.75, 0, 3); else X.tren(0.45, 0, 3);
      X.anden(st, fase);
      // detrás de la vía, discretas: la capilla y la casa de la radio con el rincón del secreto
      X.edificio('capilla', ...P(-3.6, 8.2), F, 1);
      X.edificio('radio', ...P(-1.0, 5.95), F, 1, { secreto: [1.35, 0.15, 0] });
      // abajo: la escuela, la sala, el correo y la granja en su loma
      X.edificio('escuela', ...P(-6.6, 14.9), F, media ? 2 : 1);
      X.sala(...P(-2.4, 14.9), F, media ? 2 : 1);
      X.edificio('correos', ...P(1.35, 14.9), F, media ? 2 : 1);
      X.edificio('granja', ...P(4.4, 14.9), F, media ? 2 : 1);
      // las ocho casas, en tres calles y la punta
      const E = media ? ['recibido', 'hermanos', 'vacia', 'recibido', 'extraña', 'recibido', 'vacia', 'volvio'] : Array(8).fill('vacia');
      [['galesa', -5.3, 17.4], ['hermanos', -2.3, 17.4], ['libros', 1.0, 17.4], ['tienda', 3.9, 17.4], ['granja', -2.6, 19.7], ['galesa', 0.4, 19.7], ['libros', 3.1, 19.7], ['granja', -0.2, 22.0]]
        .forEach(([t, u, v], i) => X.casa(t, ...P(u, v), F, E[i], media && i % 3 !== 2 ? 2 : 1));
      X.buzon(...P(1.85, 22.3), F);
      if (media) X.herencia(...P(-8.55, 15.9), F);
      X.reading(...P(-2.4, 16.75), F + 0.3);
      if (media) X.isaacs(...P(-9.3, 13.55), 3 * PI / 4);
      if (media) X.gwrych(...P(6.3, 16.3), -3 * PI / 4);
      X.arbol('roble', 0.8, ...P(-5.0, 7.6), 74); X.arbol('roble', 0.7, ...P(-8.6, 12.0), 75);
      [[2.5, 9.6, 'roble', 0.8], [2.4, 6.0, 'fresno', 0.8], [3.1, 7.2, 'roble', 0.75], [2.4, 7.6, 'pino', 0.8], [4.4, 6.6, 'roble', 0.7], [-0.6, 5.6, 'roble', 0.8], [0.6, 10.2, 'pino', 0.8], [-0.4, 14.4, 'roble', 0.75], [0.7, 1.4, 'roble', 0.8]].forEach(([x, z, t, s], i) => X.arbol(t, s, x, z, 90 + i));
      return {
        reading: P(-2.4, 16.75), isaacs: P(-9.3, 13.55), gwrych: P(6.3, 16.3), buzon: P(1.85, 22.3), herencia: P(-8.55, 15.9),
        camino: 'la vía sale del tubular en la esquina de la derecha y cruza en diagonal hasta el borde de la izquierda (x + z ≈ 16,8 y 17,8); el camino de la estación la acompaña (x + z ≈ 19,2); el camino de la costa baja junto al estuario (x − z ≈ 8,9) hasta el borde del frente; las calles de las casas, x + z ≈ 23,7, 26,9 y 30,2',
        telon: 'el estuario corta la esquina de la derecha y se abre en una bahía detrás del borde z = 2; en la otra orilla, el peaje y los árboles; detrás del borde x = 2, las lomas, y al fondo los montes de Snowdonia',
      };
    },
    nota: 'La más ceremonial: el castillo se ve de frente, entero, con sus ocho torres en fila, y la vía es la línea que ordena todo el tablero; la estación queda al medio de la vía. El costo: el castillo y sus puentes ocupan casi todo el ancho de arriba, así que en el celular, al abrir, el castillo entra pero la punta de los puentes o una casa del borde se salen; la capilla y la casa de la radio quedan detrás del castillo (la radio, a propósito: es la del secreto) y caben solo ocho casas.',
  },
  /* C · el estuario al frente, con los puentes entrando por la esquina; el pueblo sube la ladera en terrazas */
  C: {
    nombre: 'El estuario al frente, los puentes entrando por la esquina, y el pueblo subiendo la ladera en terrazas',
    texto: 'El agua va abajo: el estuario cruza el frente del tablero y los dos puentes entran por la esquina de la cámara, desde la punta de la otra orilla. El castillo se alza en la orilla, visto en escorzo, y detrás de él la vía sube por una trinchera hasta la estación. El pueblo sube la ladera a los dos lados, en terrazas: abajo, junto al camino de la costa, las casas que reciben (a mano del pulgar), por donde llegan los jóvenes de Gwrych; más arriba, la sala del pueblo con Lady Reading, el correo, la casa de la radio con su rincón y la capilla; arriba de todo, la escuela y la granja en lo alto de la loma.',
    losa: { x0: -2.6, z0: -3.6 },
    flujo: [0.47, -0.88],
    castillo: CC,
    agua: [banda(LC)],
    base: (x, z) => {
      const [lx, lz] = MCc.de(x, z);
      let y = 0.28 * (sm(1.3, 0.7, lx) + sm(-2.2, -2.8, lx) + sm(-5.7, -6.3, lx)) + 0.2 * (1 - sm(0.8, 2.2, Math.hypot(lx + 9.6, lz + 3.4)));
      const dc = Math.max(dRect(lx, lz, -9.4, 6, -2.35, 3.55), dRect(lx, lz, -40, -9.0, 1.75, 3.55));
      return y * (1 - sm(-0.32, 0.02, dc));
    },
    calles: [
      { p: [LC(3.75, -12), LC(3.75, -2.15), LC(-9.4, -2.15)], w: 0.5 },
      { p: [LC(0.5, -12), LC(0.5, -2.35)], w: 0.42 },
      { p: [LC(0.5, 3.6), LC(0.5, 9)], w: 0.42 },
      { p: [LC(-2.95, -9), LC(-2.95, -2.35)], w: 0.4 },
      { p: [LC(-2.95, 3.6), LC(-2.95, 9.5)], w: 0.4 },
    ],
    apertura: D2(1.5, 9.8),
    arma(K, X, fase) {
      const media = fase === 'media', L = LC, R = RYC;
      // el telón: los montes detrás de los dos bordes del fondo; la punta de la otra orilla con el peaje; las barcas
      X.montes(16, 5.0, -3.25, 0, { alto: 2.0, n: 6, semilla: 3 });
      X.montes(17, -2.15, 9.6, PI / 2, { alto: 1.5, n: 6, semilla: 7, prof: 0.7 });
      [[-1.4, -2.6, 'pino', 0.85], [1.6, -2.7, 'roble', 0.9], [8.0, -2.6, 'pino', 0.85], [12.5, -2.7, 'roble', 0.8], [15.8, -2.5, 'pino', 0.85], [-1.6, 4.2, 'roble', 0.9], [-1.0, 13.0, 'pino', 0.85], [-1.5, 16.8, 'roble', 0.8], [0.5, 6.4, 'roble', 0.8], [0.9, 9.6, 'fresno', 0.8], [0.4, 12.0, 'roble', 0.75], [0.8, 15.2, 'pino', 0.8], [-0.4, 8.0, 'pino', 0.8], [3.0, -0.4, 'roble', 0.8], [6.0, 0.6, 'fresno', 0.75]].forEach(([x, z, t, s], i) => X.arbol(t, s, x, z, 30 + i));
      X.poner(casaGalesa(K, { w: 0.55, d: 0.45, pisos: 1, muro: 'piedra', chimeneas: 1, semilla: 7 }), ...L(8.5, 1.4), RYC, 1, { bloquea: false });
      X.barcas([[...L(5.0, -6.0), '#3f5e6e', 0.2], [...L(6.2, -9.0), '#e0d8c6', -0.4], [...L(5.4, 6.0), '#8a4a3a', 1.0], [...L(6.6, 4.4), '#3f5e6e', 0.6]].map(([x, z, c, r]) => [x, z, c, r]));
      // el héroe, la vía en su trinchera, la estación y el tren
      X.castillo(media ? 2 : 1);
      const st = X.estacion(-7.0, media ? 2 : 1);
      X.vias(-16, st);
      if (media) X.tren(-8.75, 0, 3); else X.tren(0.45, 0, 3);
      X.anden(st, fase);
      // las terrazas de la derecha: abajo dos filas de casas; más arriba el correo y la radio; arriba la escuela y la granja
      const E = media ? ['hermanos', 'recibido', 'vacia', 'recibido', 'extraña', 'vacia', 'recibido', 'volvio'] : Array(8).fill('vacia');
      [['hermanos', 2.15, -3.88], ['granja', 2.15, -7.34], ['libros', 2.15, -10.25], ['galesa', -0.95, -3.57], ['tienda', -0.95, -6.12], ['libros', -0.95, -8.7], ['galesa', 1.85, 4.88], ['hermanos', -4.35, 7.09]]
        .forEach(([t, lx, lz], i) => X.casa(t, ...L(lx, lz), R, E[i], media && i % 3 !== 2 ? 2 : 1));
      X.edificio('correos', ...L(-4.35, -3.95), R, media ? 2 : 1);
      X.edificio('radio', ...L(-4.35, -5.6), R, 1, { secreto: [0.1, -0.95, 0] });
      X.edificio('escuela', ...L(-7.9, -4.36), R, media ? 2 : 1);
      X.edificio('granja', ...L(-9.75, -3.3), R, media ? 2 : 1);
      // la izquierda: la sala en la terraza baja; la capilla arriba, junto a la última casa
      X.sala(...L(-0.95, 5.35), R, media ? 2 : 1);
      X.edificio('capilla', ...L(-4.35, 4.3), R, 1);
      X.buzon(...L(3.45, 3.75), R);
      if (media) X.herencia(...L(-6.55, -6.0), R);
      X.reading(...L(0.95, 5.0), R + 0.4);
      if (media) X.isaacs(...L(0.5, -9.4), CC.ry);
      if (media) X.gwrych(...L(3.75, -5.4), CC.ry);
      return {
        reading: L(0.95, 5.0), isaacs: L(0.5, -9.4), gwrych: L(3.75, -5.4), buzon: L(3.45, 3.75), herencia: L(-6.55, -6.0),
        camino: 'el camino de la costa corre por la orilla (x ≈ 3,75 en el marco del castillo) y sube junto al pie norte del castillo hasta la estación; las calles de las terrazas van en x ≈ 0,5 y −2,95 de ese marco; la vía sube por su trinchera de la orilla al borde del fondo',
        telon: 'el estuario cruza el frente; la punta de la otra orilla, con el peaje, en la esquina de la cámara; detrás de los dos bordes del fondo, los montes de Snowdonia',
      };
    },
    nota: 'La más dramática: el agua abajo y los puentes que entran por la esquina dicen «estuario» antes que nada, y el castillo en la orilla no lo tapa nada (todo lo demás está detrás o a los lados); las terrazas y la trinchera de la vía dan el relieve de la ladera galesa. El costo: el castillo se ve en escorzo, más corto; el pueblo queda partido en dos laderas, de modo que en el celular, al abrir, las casas de los bordes se salen, y la escuela y la granja quedan arriba, lejos del pulgar.',
  },
};
export const VARIANTE = 'A';
const ORDEN = ['A', 'B', 'C'];

/* ---------- el marco del celular: lo que ve un celular vertical al abrir, dibujado en la tarjeta ---------- */
function marcoCelular(K, centro, bb) {
  const c = centro.clone().applyMatrix4(CAM.matrixWorldInverse);
  const w = 390 / (PXU * ZC), h = (BANDA[1] - BANDA[0]) / (PXU * ZC), E = 2, W = 390 * E, H = (BANDA[1] - BANDA[0]) * E;
  const px = x => (x - (c.x - w / 2)) / w * W, py = y => ((c.y + h / 2) - y) / h * H;
  const x0 = Math.max(0, px(bb.min.x)), x1 = Math.min(W, px(bb.max.x)), y0 = Math.max(0, py(bb.max.y)), y1 = Math.min(H, py(bb.min.y));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.strokeStyle = 'rgba(47,111,208,0.85)'; g.lineWidth = 4; g.setLineDash([18, 10]);
  const raya = (a, b, cc, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(cc, d); g.stroke(); };
  if (px(bb.min.x) <= 2) raya(2, y0, 2, y1);
  if (px(bb.max.x) >= W - 2) raya(W - 2, y0, W - 2, y1);
  if (py(bb.max.y) <= 2) raya(x0, 2, x1, 2);
  if (py(bb.min.y) >= H - 2) raya(x0, H - 2, x1, H - 2);
  g.setLineDash([]); g.font = '700 26px "Avenir Next", "Nunito", sans-serif'; g.textBaseline = 'top';
  const tx = 'el celular al abrir', tw = g.measureText(tx).width + 24;
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(10, y0 + 8, tw, 38); g.strokeStyle = 'rgba(47,111,208,0.9)'; g.lineWidth = 3; g.strokeRect(10, y0 + 8, tw, 38);
  g.fillStyle = '#1f3f73'; g.fillText(tx, 22, y0 + 15);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, transparent: true })); s.scale.set(w, h, 1); s.position.copy(centro); s.renderOrder = 11;
  return s;
}
/* la caja de un objeto en el plano de la cámara, malla por malla */
function cajaCam(o) {
  o.updateMatrixWorld(true);
  const b = new THREE.Box3(), v = new THREE.Vector3(), min = new THREE.Vector2(1e9, 1e9), max = new THREE.Vector2(-1e9, -1e9);
  o.traverse(h => {
    if (!h.isMesh || h.isInstancedMesh || !h.geometry) return; if (!h.geometry.boundingBox) h.geometry.computeBoundingBox(); const lb = h.geometry.boundingBox; if (lb.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(h.matrixWorld).applyMatrix4(CAM.matrixWorldInverse); min.x = Math.min(min.x, v.x); min.y = Math.min(min.y, v.y); max.x = Math.max(max.x, v.x); max.y = Math.max(max.y, v.y); }
  });
  return { min, max };
}
/* un punto en coordenadas locales (ya escaladas) de una pieza → el tablero */
function enLocal(o, lx, lz) { const ry = o.rotation.y; return [o.position.x + lx * Math.cos(ry) + lz * Math.sin(ry), o.position.z - lx * Math.sin(ry) + lz * Math.cos(ry)]; }
/* la caja en el tablero de un rectángulo local (ya escalado) de una pieza */
function rectLocal(o, x0, x1, z0, z1) {
  const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([a, b]) => enLocal(o, a, b));
  return [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1]))];
}

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE, fase = 'media', { marco = true } = {}) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), vivo = new THREE.Group(), gente_ = new THREE.Group(), marcas = new THREE.Group(); g.add(quieto, vivo, gente_, marcas);
  T.alto = hacerRelieve(T); T.zona = zonaDe(T);
  const media = fase === 'media';
  quieto.add(terreno(K, T, media ? 0.42 : 0.2));
  vivo.add(aguas(K, T));
  const bloquean = [], ocupado = [], A = [], casas = [], y = (x, z) => T.alto(x, z);
  const C = T.castillo, cC = Math.cos(C.ry), sC = Math.sin(C.ry);
  const enC = (lx, lz) => [C.x + lx * cC + lz * sC, C.z - lx * sC + lz * cC];
  const dentroLosa = ([x, z]) => x >= T.losa.x0 && z >= T.losa.z0 && x <= E1 && z <= E1;
  let cast = null;
  const X = {
    y,
    poner: (o, x, z, ry = 0, s = 1, { bloquea = true, y: yy } = {}) => { o.position.set(x, yy ?? y(x, z), z); o.rotation.y = ry; o.scale.setScalar(s); (o.userData.vivo ? vivo : quieto).add(o); if (bloquea) bloquean.push(o); return o; },
    P: (x, z, rot, op, yy) => { const o = gente(K, x, z, rot, op); o.position.y = yy ?? y(x, z); gente_.add(o); return o; },
    arbol: (t, s, x, z, sem) => { const a = arbol(K, t, s, sem); a.position.set(x, y(x, z), z); quieto.add(a); if (x >= E0 && z >= E0) { bloquean.push(a); ocupado.push([x - 0.45 * s, x + 0.45 * s, z - 0.45 * s, z + 0.45 * s]); } return a; },
    montes: (w, x, z, ry, op) => { const m = montes(K, w, op); m.position.set(x, 0, z); m.rotation.y = ry; quieto.add(m); return m; },
    barcas: lista => lista.forEach(([x, z, col, ry], i) => { const b = barca(K, { color: col, semilla: 4 + i, mastil: i % 3 !== 1 }); b.position.set(x, NIVEL - 0.03, z); b.rotation.y = ry; quieto.add(b); }),
    /* el castillo con sus puentes (etapa 2: el muelle con las barcas) */
    castillo: etapa => {
      cast = castillo(K, { etapa }); cast.position.set(C.x, 0, C.z); cast.rotation.y = C.ry; g.add(cast);
      const pt = enC(-0.4, 1.85);
      A.push({ t: 'el castillo y los puentes', p: pt, tipo: 'toca', alto: 3.75, y0: 0, clave: 'castillo', anillo: false });
      ocupado.push(rectLocal(cast, -5.1, 8.6, -2.1, 2.1));
      return cast;
    },
    /* la estación de pueblo.js a lo largo de la vía del norte, del lado del castillo; su vía es la del norte en ese tramo */
    estacion: (lx, etapa) => {
      const o = new THREE.Group(), [x, z] = enC(lx, Z_VIA[0] - VIA_EST); o.position.set(x, 0, z); o.rotation.y = C.ry; quieto.add(o);
      const p = estacion(K, { etapa }); p.scale.setScalar(SE); o.add(p); bloquean.push(o);
      A.push({ t: SABER.estacion, p: enLocal(o, -1.3, 0.55), tipo: 'saber', alto: 1.75, y0: 0, clave: 'estacion' });
      A.push({ t: 'el andén: llega el tren', p: enLocal(o, 0.9, 0.62), tipo: 'gesto', alto: 1.15, y0: 0.12, clave: 'anden' });
      ocupado.push(rectLocal(o, -1.9, 1.9, -0.8, 1.8));
      return { o, lx, L: 3.6 * 1.4 * SE };
    },
    /* las dos vías: del portal del tubular hacia el oeste hasta hasta (lx < 0), sin el tramo de la estación en la del norte */
    vias: (hasta, st) => {
      const pon1 = (a, b, lz) => { if (b - a < 0.05) return; const v = via(K, r2(b - a), { ancho: 0.62 }); const [x, z] = enC((a + b) / 2, lz); v.position.set(x, 0, z); v.rotation.y = C.ry; quieto.add(v); };
      const x0 = MC.tubo.x0 + 0.02;
      for (const lz of Z_VIA) {
        let a = hasta; while (!dentroLosa(enC(a, lz)) && a < x0) a += 0.05;
        if (lz === Z_VIA[0] && st) { pon1(a, st.lx - st.L / 2, lz); pon1(st.lx + st.L / 2, x0, lz); } else pon1(a, x0, lz);
      }
    },
    /* la gente del andén (en coordenadas de la estación, a SE): a la llegada, los niños con su etiqueta, su maestra, la
       señora del WVS y el jefe de estación; a media época, dos niños con la señora junto a la mesa de las etiquetas */
    anden: (st, f) => {
      const o = st.o, yA = 0.12 * 1.4 * SE, mira = C.ry + PI / 4 - 0.3;
      const pon2 = (lx, lz, fn) => { const [x, z] = enLocal(o, lx, lz); const p = fn(x, z); p.position.y = yA; gente_.add(p); return p; };
      if (f === 'llegada') {
        [-1.55, -1.2, -0.85, -0.5, -0.15, 0.25, 0.6, 1.0].forEach((lx, i) => pon2(lx, 0.42 + (i % 2) * 0.2, (x, z) => gente(K, x, z, mira + (i % 3 - 1) * 0.3, { tipo: i % 2 ? 'evacuada' : 'evacuado', semilla: 20 + i })));
        pon2(-1.75, 0.25, (x, z) => maestraLiverpool(K, x, z, mira));
        pon2(0.45, 0.15, (x, z) => gente(K, x, z, mira - 0.4, { tipo: 'wvs', semilla: 5 }));
        pon2(1.45, 0.55, (x, z) => jefeEstacion(K, x, z, C.ry - PI / 2));
      } else {
        pon2(-0.2, 0.55, (x, z) => gente(K, x, z, mira, { tipo: 'evacuado', semilla: 31 }));
        pon2(0.15, 0.62, (x, z) => gente(K, x, z, mira, { tipo: 'evacuada', semilla: 32 }));
        pon2(0.1, 0.18, (x, z) => gente(K, x, z, C.ry, { tipo: 'wvs', semilla: 6 }));
      }
    },
    tren: (lx, iv, coches) => { const t = tren(K, { coches }); const [x, z] = enC(lx, Z_VIA[iv]); t.position.set(x, 0, z); t.rotation.y = C.ry; vivo.add(t); return t; },
    /* un edificio de los saberes en su etapa, a SE */
    edificio: (clave, x, z, ry, etapa, { secreto = false } = {}) => {
      const o = new THREE.Group(); o.position.set(x, y(x, z), z); o.rotation.y = ry; quieto.add(o);
      const p = FN[clave](K, { etapa }); p.scale.setScalar(SE); o.add(p); bloquean.push(o);
      const b = new THREE.Box3().setFromObject(p);
      A.push({ t: SABER[clave], p: enLocal(o, (b.min.x + b.max.x) / 2, b.max.z + 0.1), tipo: 'saber', alto: Math.max(0.6, b.max.y) + 0.35, y0: o.position.y, clave });
      if (secreto) {
        const [rx, rz, rr] = secreto, r = rinconRadio(K); r.position.set(rx, 0, rz); r.rotation.y = rr; o.add(r);
        A.push({ t: 'la radio sola (noches de invierno)', p: enLocal(o, rx, rz), tipo: 'secreto', alto: 1.0, y0: o.position.y, clave: 'secreto' });
        ocupado.push(rectLocal(o, rx - 0.6, rx + 0.6, rz - 0.6, rz + 0.6));
      }
      ocupado.push(rectLocal(o, b.min.x, b.max.x, b.min.z, b.max.z));
      return o;
    },
    sala: (x, z, ry, etapa) => {
      const o = new THREE.Group(); o.position.set(x, y(x, z), z); o.rotation.y = ry; quieto.add(o);
      const p = sala(K, { etapa }); p.scale.setScalar(SE); o.add(p); bloquean.push(o);
      const b = new THREE.Box3().setFromObject(p);
      A.push({ t: 'la sala del pueblo: ¿dónde vivirá?', p: enLocal(o, -0.7, b.max.z - 0.2), tipo: 'gesto', alto: b.max.y + 0.3, y0: o.position.y, clave: 'sala' });
      ocupado.push(rectLocal(o, b.min.x, b.max.x, b.min.z, b.max.z));
      return o;
    },
    /* una casa del gesto (casaTipo a SE) y sus niños a tamaño del kit en la puerta: recibido, hermanos, extraña */
    casa: (tipo, x, z, ry, estado, etapa) => {
      const o = new THREE.Group(); o.position.set(x, y(x, z), z); o.rotation.y = ry; quieto.add(o);
      const p = casaTipo(K, tipo, { estado, etapa, gente: false }); p.scale.setScalar(SE); o.add(p); bloquean.push(o);
      const U = p.userData, [px, pz] = [U.puerta[0] * SE, U.puerta[1] * SE], [ex, ez] = [U.escalon[0] * SE, U.escalon[1] * SE];
      const sem = casas.length * 5 + 3, en = (dx, dz) => enLocal(o, px + dx, pz + dz), mira = ry + PI / 4;
      const nino = (dx, dz, t, s, pose = 'quieto', r = mira) => { const [qx, qz] = en(dx, dz); return X.P(qx, qz, r, { tipo: t, semilla: sem + s, pose, etiqueta: false, mascara: false, maleta: false }, o.position.y); };
      if (estado === 'recibido') { nino(-0.1, 0.3, casas.length % 2 ? 'evacuada' : 'evacuado', 1, 'andar'); const [bx, bz] = en(0.35, 0.42); const bola = K.malla(K.esfera(0.06, 0.5), CW.rojo, { sinTinta: true }); bola.position.set(bx, o.position.y + 0.06, bz); gente_.add(bola); }
      if (estado === 'hermanos') { nino(-0.42, 0.3, 'evacuado', 1, 'andar'); nino(0.02, 0.36, 'evacuada', 2); nino(0.44, 0.3, 'evacuado', 4, 'andar', mira - 0.2); }
      if (estado === 'extraña') {
        const [qx, qz] = enLocal(o, ex, ez + 0.12);
        X.P(qx, qz, mira, { tipo: 'evacuado', semilla: sem + 3, pose: 'sentado', e: { asiento: 0.08 }, etiqueta: true, mascara: true, maleta: false }, o.position.y);
        const m = maleta(K); m.scale.setScalar(0.64); const [mx, mz] = enLocal(o, ex + 0.36, ez + 0.22); m.position.set(mx, o.position.y + 0.07, mz); m.rotation.y = ry + 0.5; gente_.add(m);
      }
      const b = new THREE.Box3().setFromObject(p);
      const pu = en(0, 0.05); marcas.add(anillo(K, pu[0], o.position.y, pu[1], TIPO_ANCLA.gesto[0], 0.3));
      casas.push({ tipo, estado, p: pu, y: o.position.y });
      ocupado.push(rectLocal(o, b.min.x, b.max.x, b.min.z, b.max.z + 0.3));
      return o;
    },
    buzon: (x, z, ry) => {
      const b = buzonCarta(K, { carta: true }); X.poner(b, x, z, ry, 0.62, { bloquea: false });
      const s = sacoCorreo(K, { atado: true }); X.poner(s, x + 0.35, z + 0.1, ry + 0.4, 0.9, { bloquea: false });
      A.push({ t: 'el buzón: las cartas', p: [x, z], tipo: 'luz', alto: 1.15, y0: y(x, z), clave: 'buzon' });
    },
    herencia: (x, z, ry) => { const e = estante(K); X.poner(e, x, z, ry, 0.8); A.push({ t: 'la herencia', p: [x, z], tipo: 'toca', alto: 1.15, y0: y(x, z), clave: 'herencia' }); },
    reading: (x, z, r) => { const p = ladyReading(K, x, z, r); p.position.y = y(x, z); gente_.add(p); A.push({ t: 'Lady Reading', p: [x, z], tipo: 'toca', alto: 1.45, y0: y(x, z), clave: 'reading' }); },
    isaacs: (x, z, r) => { const p = isaacs(K, x, z, r, { pose: 'andar' }); p.position.y = y(x, z); gente_.add(p); A.push({ t: 'llega Susan Isaacs', p: [x, z], tipo: 'toca', alto: 1.5, y0: y(x, z), clave: 'isaacs' }); },
    gwrych: (x, z, r) => { const p = grupoGwrych(K, x, z, r, { n: 4 }); p.position.y = y(x, z); gente_.add(p); A.push({ t: 'los jóvenes de Gwrych', p: [x, z], tipo: 'toca', alto: 1.45, y0: y(x, z), clave: 'gwrych' }); },
  };
  const R = T.arma(K, X, fase);
  // los setos de los campos (el «Cava por la victoria»: a media época, trigo y papas; a la llegada, pasto)
  for (const c of T.campos || []) for (let i = 0; i < c.length; i++) {
    const [ax, az] = c[i], [bx, bz] = c[(i + 1) % c.length], L = Math.hypot(bx - ax, bz - az), m = K.malla(K.caja(r2(L), 0.12, 0.1), CW.robleD, O(0.0015));
    m.position.set((ax + bx) / 2, y((ax + bx) / 2, (az + bz) / 2) + 0.06, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax); quieto.add(m);
    ocupado.push([Math.min(ax, bx) - 0.1, Math.max(ax, bx) + 0.1, Math.min(az, bz) - 0.1, Math.max(az, bz) + 0.1]);
  }
  for (const c of T.campos || []) { const xs = c.map(p => p[0]), zs = c.map(p => p[1]); ocupado.push([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]); }
  // el rótulo de las casas: uno solo, sobre la casa más cercana al pulgar que no tenga rótulo encima
  if (casas.length) { const c = casas.reduce((a, b) => (b.p[0] + b.p[1] > a.p[0] + a.p[1] ? b : a)); A.push({ t: 'las casas que reciben', p: c.p, tipo: 'gesto', alto: 1.75, y0: c.y, clave: 'casas', anillo: false }); }
  // las matas: en el tablero y en el telón, lejos de las calles, el agua y lo que ocupa una pieza
  const libre = (px, pz) => { const zn = T.zona(px, pz); return zn !== 'calle' && Math.abs(y(px, pz)) < 0.03 && T.dAgua(px, pz) < -0.7 && !ocupado.some(([a, b, c, d]) => px > a && px < b && pz > c && pz < d); };
  const ms = matas(K, E1 - T.losa.x0, E1 - T.losa.z0, (E1 + T.losa.x0) / 2, (E1 + T.losa.z0) / 2, { n: media ? 520 : 320, semilla: 5, libre }); quieto.add(ms);
  // lo que se mide antes de fundir
  g.updateMatrixWorld(true);
  const visto = castilloVisto(cast, bloquean);
  const sprites = [];
  for (const a of (media ? A : [])) { const m = ancla(K, a.t, a.p[0], a.p[1], a.y0, a.tipo, { alto: a.alto, poste: a.anillo !== false }); marcas.add(m); sprites.push({ t: a.t, s: m.userData.rotulo }); }
  g.updateMatrixWorld(true);
  separar(sprites);
  const pisa = pisados(sprites);
  const cel = celular(cast, casas, [quieto, vivo], T.apertura);
  const ap = T.apertura, marcoS = marco ? marcoCelular(K, new THREE.Vector3(ap[0] - 10, y(ap[0], ap[1]), ap[1] - 10), cajaCam(raiz)) : null;
  fundir(K, quieto, 0.008);
  raiz.userData.tablero = T;
  const pct = v => Math.round(v * 100) + ' %';
  const vista = `El castillo a la vista desde la cámara: ${pct(visto)} (rayos desde ${N_PUNTOS} puntos de sus ocho torres y sus lienzos hacia la cámara).`;
  const rot = media ? (pisa.length ? `Rótulos que se pisan: ${pisa.join('; ')}.` : 'Ningún rótulo pisa a otro.') : '';
  const lista = A.map(a => `${a.t.toUpperCase()} en ${xz(a.p)}`).join('; ');
  const motor = ` Aquí: ${lista}; las puertas de las casas en ${casas.map(c => xz(c.p)).join(', ')}; el camino: ${R.camino}; el telón: ${R.telon}.`;
  return { raiz, motor, vista, rot, cel, visto, pisa, marcoS, casas: casas.length };
}
/* cuánto del castillo se ve: rayos desde las ocho torres (a tres alturas) y desde los lienzos del sur, hacia la cámara */
const PUNTOS = (() => {
  const l = [], T = MC.torres, Y = MC.rocaY;
  for (const x of T.xs) for (const z of [-T.z, T.z]) for (const yy of [0.7, 1.5, 2.25]) l.push([x, Y + yy, z]);
  for (let i = 0; i < 3; i++) for (const yy of [0.5, 1.2]) l.push([(T.xs[i] + T.xs[i + 1]) / 2, Y + yy, T.z + 0.15]);
  return l;
})();
const N_PUNTOS = PUNTOS.length;
function castilloVisto(c, bloquean) {
  if (!c) return 1;
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(); let n = 0;
  c.updateMatrixWorld(true);
  for (const p of PUNTOS) { v.set(...p).applyMatrix4(c.matrixWorld); ray.set(v.addScaledVector(DIR, 0.02), DIR); ray.far = 60; if (!ray.intersectObjects(bloquean, true).length) n++; }
  return n / PUNTOS.length;
}
/* separa los rótulos: en el orden de las anclas, cada uno sube de a poco (su poste queda en el suelo) hasta no pisar a
   ninguno de los ya puestos (como mucho 2,4 baldosas) */
function separar(sprites) {
  const v = new THREE.Vector3(), caja = s => { s.updateMatrixWorld(true); s.getWorldPosition(v); v.applyMatrix4(CAM.matrixWorldInverse); return { x: v.x, y: v.y, w: s.scale.x / 2, h: s.scale.y / 2 }; };
  const choca = (a, b) => Math.abs(a.x - b.x) < a.w + b.w + 0.06 && Math.abs(a.y - b.y) < a.h + b.h + 0.06;
  const puestos = [];
  for (const { s } of sprites) {
    let k = 0, c = caja(s);
    while (k < 12 && puestos.some(p => choca(c, p))) { s.position.y += 0.2; c = caja(s); k++; }
    puestos.push(c);
  }
}
/* los rótulos que se pisan, en el plano de la cámara */
function pisados(sprites) {
  const v = new THREE.Vector3(), R = sprites.map(({ t, s }) => { s.getWorldPosition(v); v.applyMatrix4(CAM.matrixWorldInverse); return { t, x: v.x, y: v.y, w: s.scale.x / 2, h: s.scale.y / 2 }; });
  const out = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (Math.abs(a.x - b.x) < a.w + b.w + 0.03 && Math.abs(a.y - b.y) < a.h + b.h + 0.03) out.push(`«${a.t}» con «${b.t}»`); }
  return out;
}
/* el celular vertical (390 × 844) con la proyección del juego */
function celular(cast, casas, grupos, ap) {
  const sx = (x, z, cx, zoom, u0) => cx + ((x - z) - u0) * 32 * zoom;
  const sy = (x, yy, z, cy, zoom, v0) => cy + ((x + z) - v0) * 16 * zoom - yy * PXY * zoom;
  // la vista completa (⌂): lo más alto de todo
  const cyC = 168 + (844 - 168 - 150) / 2 + 24 * ZM; let ymin = 1e9;
  const bb = new THREE.Box3(), v = new THREE.Vector3();
  for (const grp of [...grupos, cast]) grp.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const lb = o.geometry.boundingBox; if (lb.isEmpty()) return; const m = o.matrixWorld;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(m); ymin = Math.min(ymin, sy(v.x + 10, v.y, v.z + 10, cyC, ZM, 20)); } });
  // la apertura (1,75×): el castillo entero o cortado, y cuántas casas del gesto entran y a qué altura
  const cyA = (BANDA[0] + BANDA[1]) / 2, u0 = ap[0] - ap[1], v0 = ap[0] + ap[1];
  let tx0 = 1e9, tx1 = -1e9, ty0 = 1e9, ty1 = -1e9;
  // vértice por vértice (la caja del mundo de una malla fundida y girada exagera las esquinas)
  cast.updateMatrixWorld(true);
  cast.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry) return; const P = o.geometry.getAttribute('position');
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const X_ = sx(v.x + 10, v.z + 10, 195, ZC, u0), Y_ = sy(v.x + 10, v.y, v.z + 10, cyA, ZC, v0); tx0 = Math.min(tx0, X_); tx1 = Math.max(tx1, X_); ty0 = Math.min(ty0, Y_); ty1 = Math.max(ty1, Y_); } });
  const corte = Math.max(0, -tx0) + Math.max(0, tx1 - 390) + Math.max(0, BANDA[0] - ty0) + Math.max(0, ty1 - BANDA[1]);
  let dentro = 0, ymed = 0;
  for (const c of casas) { const [x, z] = c.p, X_ = sx(x, z, 195, ZC, u0), Y_ = sy(x, c.y, z, cyA, ZC, v0); if (X_ > 22 && X_ < 368 && Y_ > BANDA[0] && Y_ < BANDA[1]) dentro++; ymed += Y_ / casas.length; }
  const tercio = (ymed - BANDA[0]) / (BANDA[1] - BANDA[0]);
  return { ymin, tope: ymin - 168, corte: Math.round(corte), ty0: Math.round(ty0), caja: [tx0, tx1, ty0, ty1].map(Math.round), dentro, tercio,
    texto: `Celular vertical (390 × 844, la cámara del juego): en la vista completa (⌂, zoom ${f1(ZM)}) lo más alto queda ${ymin >= 168 ? `${Math.round(ymin - 168)} px bajo el HUD` : `${Math.round(168 - ymin)} px detrás del HUD (se corta)`}. Al abrir (1,75 ×, zoom ${f1(ZC)}, centrada en ${xz(ap)}; el marco azul): el castillo ${Math.round(corte) ? `se corta ${Math.round(corte)} px` : `entra entero, con sus puentes (la punta en y = ${Math.round(ty0)})`}; entran ${dentro} de las ${casas.length} casas del gesto, con sus puertas en el ${tercio > 0.62 ? 'tercio de abajo' : tercio > 0.45 ? 'medio, algo abajo' : 'medio de arriba'} de la pantalla (a mano del pulgar ${tercio > 0.5 ? 'sí' : 'a medias'}).` };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala de juego: el castillo a la escala de su fila (el héroe no se achica) y los edificios, la sala y las casas a 0,72 de su tamaño de hoja. Las tres composiciones a media época y, al final, la recomendada tal como se ve a la llegada. Anillos ámbar: los seis saberes; naranjas: el gesto (el andén, la sala y la puerta de cada casa que recibe); azules: lo demás que se toca; violeta: la radio del secreto; verde: el buzón de las cartas. El marco azul es lo que ve un celular vertical al abrir', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  const animar = M => (t, dt) => { if (M.marcoS && !M.marcoS.parent) M.raiz.add(M.marcoS); animarTodo(M.raiz, t, dt); };
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const marco = !new URLSearchParams(location.search).has('sinmarco');
  const out = ORDEN.map(v => {
    const T = TABLEROS[v], M = maqueta(K, v, 'media', { marco });
    window.__conwy = Object.assign(window.__conwy || {}, { ['tablero' + v]: { visto: M.visto, pisa: M.pisa, cel: M.cel } });
    return { g: M.raiz, pieza: M.raiz, nombre: T.nombre, texto: T.texto, nota: `${T.nota} ${M.vista} ${M.rot} ${M.cel.texto} Costo: ${Math.round(tri(M.raiz) / 1000)} k triángulos.`,
      motor: `El motor de la época tendría que declarar el castillo y sus puentes (no se caminan), el agua del estuario, la vía con la estación (por donde llega cada tren: una ronda del gesto), la sala, las ${M.casas} casas con sus puertas (los blancos de #alojar), las calles, las anclas de los seis saberes, el buzón (la querencia de las cartas) y el sitio de la consejera.` + M.motor,
      reco: v === VARIANTE, anim: animar(M) };
  });
  const L = maqueta(K, VARIANTE, 'llegada', { marco });
  window.__conwy.llegada = { visto: L.visto, cel: L.cel };
  out.push({ g: L.raiz, pieza: L.raiz, etq: 'La llegada · ' + VARIANTE, nombre: 'La recomendada a la llegada: septiembre de 1939',
    texto: 'Lo que se ve al cruzar: el tren de la LMS sale del puente tubular con su humo, al pie del castillo; en el andén esperan los niños de Liverpool con su etiqueta de cartón al cuello, la caja de la máscara y la maleta chica, con su maestra, la señora del WVS y el jefe de estación. El pueblo todavía no los tiene: las nueve casas con los postigos cerrados, la escuela compartida sin ala ni antena, la sala sola. Todo lo demás se hace sitio.',
    nota: `${L.vista} ${L.cel.texto}`, motor: 'Momento del laboratorio sugerido: «conwy» (la llegada).', anim: animar(L) });
  return out;
}
