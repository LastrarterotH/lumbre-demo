/* ============================================================
   santiniketan/tablero · fila 5 de la hoja: EL TABLERO (docs/era11-santiniketan-plan.md, «El lugar» y «El gesto»)
   Las tres composiciones del tablero entero de Santiniketan (época id 11, la escuela de Tagore, 1901-1930) con las piezas
   de las filas 1 a 4, más la recomendada tal como se ve A LA LLEGADA (la primera impresión de la época).
   La isla es la de las otras épocas: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la
   esquina de x + z chicas), con su franja de telón detrás de los dos bordes del fondo: la llanura de Birbhum con las
   palmeras tal, la vía y el tren de Bolpur, y el río Kopai con los barrancos rojos de la khoai.
   Lo que va en cada tablero (las ANCLAS): el templo de vidrio con la Chhatimtala y la clase de la llegada (el emblema), la
   khoai del gesto (la grilla de 4 × 3 hoyos, en celdas de 2 baldosas), los seis edificios de los saberes, Pratima Devi, el
   lugar por donde llega Tagore (el camino de la estación de Bolpur), el baúl de las herencias, el depósito de semillas (el
   material, abajo, a mano del pulgar), el sitio de la feria de Poush y el rincón del baul (al borde, discreto).
   LA ESCALA: el templo y los árboles van a la escala de sus filas (el héroe no se achica); los edificios bajan (ESC) para
   que quepa la huella de su etapa 3, que se marca en el suelo con una línea clara. La gente mide 1.
   Lo que se mide y se escribe en cada tarjeta: cuánto del templo se ve desde la cámara con la arboleda de media época y con
   los doce hoyos hechos árboles grandes (rayos desde puntos del templo hacia la cámara); si algún rótulo pisa a otro; y lo
   que ve un celular vertical de 390 × 844 con la proyección del juego (19-render: fitZoom; reservaHud medida en jugar.html:
   168 px de HUD arriba y 150 abajo; ui3d: la cámara de apertura a 1,75 × fitZoom): la vista completa (⌂) y la de apertura,
   que se dibuja en la tarjeta como un marco azul.
   ============================================================ */
import * as THREE from 'three';
import { SN, TONOS_LATERITA, TONOS_PASTO, TONOS_ARENA, pon, r2, O, h3, fundir, propia, textura, matas, arbol, gente, corro, mirar, animarTodo } from './comun.js';
import { templo, M as MT } from './templo.js';
import { hoyo, bancal, kunja, celda } from './arboleda.js';
import { santinikentanGriha, dormitorio, kalaBhavana, singhaSadan, biblioteca, sriniketan } from './casas.js';
import { tagore, pratima, baul, puesto, guirnalda, fogata, herencias, sacoSemillas, cestoSemillas } from './feria.js';

const PI = Math.PI, E0 = 2, E1 = 18, FONDO = -0.85, NIVEL = -0.5, CG = 2.0;
const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2);
const CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100); CAM.position.copy(DIR).multiplyScalar(40); CAM.lookAt(0, 0, 0); CAM.updateMatrixWorld();
/* la proyección del juego en el celular vertical: px por unidad de la cámara a zoom 1, el zoom de la vista completa y el de apertura */
const PXU = 32 * Math.SQRT2, PXY = PXU * Math.cos(PI / 6);
const ZM = Math.min((390 - 20) / (16 * 66), (844 - 168 - 150 - 24) / (16 * 34 + 90)), ZC = Math.min(0.78, ZM * 1.75), BANDA = [168, 694];
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const CORTE = [SN.lateritaD, SN.lateritaS, '#b86a46', '#c97a52'], CORTE_HONDO = [SN.corte1, SN.lateritaS, '#8a4a34'];
const TONOS_KHOAI = ['#c97d55', '#c27650', '#cf845a', '#bf7550'], TONOS_CAMINO = ['#bb6a43', '#b56540', '#c07048'];
const TONOS_TELON = ['#b4be72', '#aab868', '#bcc47c', '#a6b363', '#c2c582'];
/* la huella de la etapa 3 de cada edificio (de casas.js) y su alto */
const D2 = (u, v) => [(v + u) / Math.SQRT2, (v - u) / Math.SQRT2];   // de (u', v'), el plano girado de la cámara, al tablero
const BASE3 = { griha: [3.8, 2.4, 1.85], dormitorio: [4.1, 2.3, 1.2], kala: [5.0, 3.6, 1.3], singha: [3.5, 2.2, 2.5], biblioteca: [3.4, 1.8, 1.9], sriniketan: [5.4, 2.3, 1.65] };
const FN = { griha: santinikentanGriha, dormitorio, kala: kalaBhavana, singha: singhaSadan, biblioteca, sriniketan };
const SABER = { griha: '1 · la casa Santiniketan', dormitorio: '2 · los dormitorios', kala: '3 · Kala Bhavana', singha: '4 · Singha Sadan', biblioteca: '5 · la biblioteca', sriniketan: '6 · Sriniketan' };

/* ---------- los rótulos y las anclas (los de la fila 5 de la Exposición) ---------- */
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
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[k].t, depthTest: false, transparent: true })); s.scale.set(0.4 * TEX[k].a, 0.4, 1); s.renderOrder = 10; s.userData.a = TEX[k].a; return s;
}
const TIPO_ANCLA = { saber: ['#f2b441', '#d69a2a', '#4a3216'], toca: ['#7fb0d8', '#4f7ea8', '#22384d'], gesto: ['#e8875a', '#b8522e', '#4a2416'], secreto: ['#b79ae0', '#7a5ab0', '#3a2a5a'], luz: [null, '#5f9a4e', '#2f4a26'] };
function ancla(K, texto, x, z, y, tipo = 'saber', { alto = 1.0, poste = true } = {}) {
  const g = new THREE.Group(), [cA, cB, cT] = TIPO_ANCLA[tipo];
  if (cA && poste) {
    const r = new THREE.Mesh(propia(new THREE.RingGeometry(0.3, 0.4, 36)), K.mat(cA, { side: THREE.DoubleSide })); r.rotation.x = -PI / 2; r.position.set(x, y + 0.04, z); g.add(r);
    const p = K.malla(K.cilindro(0.022, 0.022, 0.5, 6), cB, { grosor: 0.003 }); p.position.set(x, y + 0.25, z); g.add(p);
  }
  const l = rotulo(texto, { borde: cB, tinta: cT }); l.position.set(x, y + alto, z); g.add(l);
  g.userData.rotulo = l;
  return g;
}

/* ---------- el relieve: la llanura, la meseta (si hay), el estanque y el Kopai con los barrancos de la khoai ----------
   rio: { lado: 'z' (el río corre a lo largo de x, detrás del borde z = 2) | 'x', k0: donde empiezan los barrancos, r0 y r1:
   las orillas del agua }. Entre k0 y r0 la tierra roja baja en dedos (las cárcavas); más allá, la otra orilla. */
function hacerRelieve(R) {
  const base = (x, z) => {
    let y = 0;
    const m = R.meseta;
    if (m) { const b = m.b ?? 0.3; y = m.h * Math.min(sm(m.x0 - b, m.x0, x), sm(m.x1 + b, m.x1, x), sm(m.z0 - b, m.z0, z), sm(m.z1 + b, m.z1, z)); }
    const e = R.estanque;
    if (e) { const f = Math.min(sm(e.x - e.w / 2 - 0.12, e.x - e.w / 2 + 0.12, x), sm(e.x + e.w / 2 + 0.12, e.x + e.w / 2 - 0.12, x), sm(e.z - e.d / 2 - 0.12, e.z - e.d / 2 + 0.12, z), sm(e.z + e.d / 2 + 0.12, e.z + e.d / 2 - 0.12, z)); y = y * (1 - f) - 0.42 * f; }
    return y;
  };
  const r = R.rio; if (!r) return base;
  return (x, z) => {
    const w = r.lado === 'z' ? z : x, s = r.lado === 'z' ? x : z;
    const dedo = Math.pow(Math.max(0, Math.sin(s * 2.3 + 1.4 * Math.sin(s * 0.61 + 1))), 2);
    if (w >= r.k0) { const f = Math.max(0, 1 - (w - r.k0) / 0.7); return base(x, z) - 0.32 * dedo * f * f; }
    const b0 = r.lado === 'z' ? base(x, r.k0) : base(r.k0, z);
    if (w >= r.r0) { const t = (r.k0 - w) / (r.k0 - r.r0); return b0 + (-0.58 - b0) * sm(0, 1, t) - (0.3 * dedo + 0.07 * Math.sin(s * 5.3 + w * 4)) * Math.sin(PI * t); }
    if (w >= r.r1) return -0.8;
    return -0.8 + 0.66 * sm(r.r1, r.r1 - 0.5, w);
  };
}
/* la distancia de un punto a una polilínea */
function dPoli(p, x, z) {
  let d = 1e9;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
/* las coordenadas locales de la khoai: (lx, lz) en su marco, girado ry */
const enKhoai = (k, x, z) => { const c = Math.cos(k.ry || 0), s = Math.sin(k.ry || 0), dx = x - k.x, dz = z - k.z; return [dx * c - dz * s, dx * s + dz * c]; };
const medidaKhoai = k => { const C = k.C || CG; return { W: 4 * C + (k.gap || 0) + 0.8, D: 3 * C + 0.8, C }; };
function zonaDe(T) {
  return (x, z) => {
    for (const c of T.caminos) if (dPoli(c.p, x, z) < c.w / 2) return 'camino';
    const k = T.khoai;
    if (k) { const [lx, lz] = enKhoai(k, x, z), { W, D } = medidaKhoai(k); if (Math.abs(lx) < W / 2 && Math.abs(lz) < D / 2) return k.gap && Math.abs(lx) < k.gap / 2 - 0.1 ? 'camino' : 'khoai'; }
    if (x < E0 || z < E0 || x > E1 || z > E1) return 'telon';
    return 'tablero';
  };
}

/* ---------- el suelo: un relieve con colores por zona y su corte en las dos caras que mira la cámara ---------- */
function terreno(K, T, verde) {
  const R = 0.25, { x0, z0 } = T.losa, nx = Math.round((E1 - x0) / R), nz = Math.round((E1 - z0) / R), A = T.alto;
  const H = []; for (let i = 0; i <= nx; i++) { H[i] = []; for (let j = 0; j <= nz; j++) H[i][j] = A(x0 + i * R, z0 + j * R); }
  const pos = [], col = [], c = new THREE.Color(), va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  // las manchas de pasto seco: más en el tablero de media época que en la llegada
  const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
  const tono = (x, y, z, ny) => {
    if (ny < 0.8) return veteado(y < -0.3 ? CORTE_HONDO : CORTE, x, z, 4);
    if (y < -0.3) return veteado(TONOS_ARENA, x, z);
    const zn = T.zona(x, z);
    if (zn === 'camino') return veteado(TONOS_CAMINO, x, z);
    if (zn === 'khoai') return veteado(TONOS_KHOAI, x, z);
    if (zn === 'telon') return mancha(x, z) > 0.32 ? veteado(TONOS_TELON, x, z) : veteado(TONOS_LATERITA, x, z);
    return mancha(x, z) > 1 - verde ? veteado(TONOS_PASTO, x, z) : veteado(TONOS_LATERITA, x, z);
  };
  const tri = (p, q, s) => {
    if (Math.max(p[1], q[1], s[1]) < -0.7) return;   // el lecho del río, bajo el agua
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
  const CAPAS = [[-0.07, 9, SN.lateritaD], [-0.22, -0.07, SN.corte1], [-0.34, -0.22, SN.corte2], [FONDO, -0.34, '#6a372a']];
  for (const enX of [true, false]) {
    const u0 = enX ? z0 : x0, N = Math.round((E1 - u0) / R);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * R, pb = pa + R, ha = enX ? A(E1, pa) : A(pa, E1), hb = enX ? A(E1, pb) : A(pb, E1);
      if (ha < NIVEL || hb < NIVEL) { capa('#5f8f98', Math.min(ha, NIVEL), NIVEL, Math.min(hb, NIVEL), NIVEL, pa, pb, enX); }
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
}
/* el agua: el Kopai (una franja detrás de un borde) y el estanque, con la textura que corre */
const texAgua = () => textura('sn-tab-agua', 64, 64, (g, w, h) => {
  g.fillStyle = '#7fb3b6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, l = 6 + h3(i, 3) * 12; g.fillStyle = i % 3 ? '#6fa3a8' : '#a3cdca'; g.fillRect(x, y, l, 1.5); if (x + l > w) g.fillRect(x - w, y, l, 1.5); }
}, { repetir: true });
function plano(K, x0, z0, x1, z1, y, flujo) {
  const geo = propia(new THREE.PlaneGeometry(x1 - x0, z1 - z0)); geo.rotateX(-PI / 2);
  const tex = texAgua().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set((x1 - x0) / 1.4, (z1 - z0) / 1.4); tex.needsUpdate = true;
  const m = new THREE.Mesh(geo, K.matMapa(tex)); m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => tex.offset.set(flujo[0] * 0.03 * t, flujo[1] * 0.03 * t);
  return m;
}
function aguas(K, T) {
  const g = new THREE.Group(), r = T.relieve.rio, e = T.relieve.estanque, { x0, z0 } = T.losa;
  if (r) g.add(r.lado === 'z' ? plano(K, x0, r.r1 - 0.35, E1, r.r0 + 0.1, NIVEL, [-1, 0]) : plano(K, r.r1 - 0.35, z0, r.r0 + 0.1, E1, NIVEL, [0, -1]));
  if (e) g.add(plano(K, e.x - e.w / 2 + 0.02, e.z - e.d / 2 + 0.02, e.x + e.w / 2 - 0.02, e.z + e.d / 2 - 0.02, -0.12, [0.3, 0.2]));
  return g;
}

/* ---------- las piezas propias del tablero ---------- */
/* la choza santal del telón: barro con zócalo oscuro y techo de paja a cuatro aguas */
function choza(K, s = 1) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.62 * s, 0.4 * s, 0.48 * s), '#c58459', O(0.003)), 0, 0.2 * s, 0);
  pon(g, K.malla(K.caja(0.64 * s, 0.08 * s, 0.5 * s), '#5a4034', O(0.002)), 0, 0.04 * s, 0);
  pon(g, K.malla(K.caja(0.14 * s, 0.24 * s, 0.02), '#3b2f2a', { sinTinta: true }), 0.1 * s, 0.13 * s, 0.245 * s);
  const t = K.malla(K.cono(0.55 * s, 0.38 * s, 4), SN.paja, O(0.003)); t.scale.set(1.15, 1, 0.92); t.rotation.y = PI / 4; t.position.y = 0.4 * s + 0.19 * s; g.add(t);
  return g;
}
/* la vía de Bolpur: el terraplén, los durmientes y los rieles, a lo largo de z */
function via(K, L) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.62, 0.08, L), '#a8957c', O(0.003)), 0, 0.04, 0);
  const n = Math.round(L / 0.22), im = K.instancias(K.caja(0.46, 0.025, 0.06), '#6b5444', n, { sinTinta: true }), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { o.position.set(0, 0.09, -L / 2 + (i + 0.5) * L / n); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true; g.add(im);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.025, 0.03, L), '#5a5a5e', { sinTinta: true }), s * 0.15, 0.115, 0);
  return g;
}
/* el tren de Bolpur (la East Indian Railway): la locomotora de vapor con su humo y tres coches granate; el frente a +z */
function tren(K) {
  const g = new THREE.Group(), y0 = 0.13;
  const cal = K.malla(K.cilindro(0.13, 0.13, 0.72, 12), '#2e3236', O(0.003)); cal.rotation.x = PI / 2; cal.position.set(0, y0 + 0.24, 0.2); g.add(cal);
  pon(g, K.malla(K.caja(0.34, 0.08, 1.05), '#3a3a3e', O(0.003)), 0, y0 + 0.08, 0.05);
  pon(g, K.malla(K.caja(0.34, 0.36, 0.3), '#4a2a26', O(0.003)), 0, y0 + 0.3, -0.3);
  pon(g, K.malla(K.caja(0.38, 0.04, 0.36), '#2a2a2e', O(0.002)), 0, y0 + 0.5, -0.3);
  pon(g, K.malla(K.cilindro(0.045, 0.05, 0.2, 8), '#2a2a2e', O(0.002)), 0, y0 + 0.45, 0.46);
  pon(g, K.malla(K.cilindro(0.03, 0.03, 0.05, 8), '#d8b04a', { sinTinta: true }), 0, y0 + 0.39, 0.1);
  for (const z of [-0.25, 0.05, 0.35]) for (const s of [-1, 1]) { const w = K.malla(K.cilindro(0.08, 0.08, 0.03, 10), '#7a2a24', O(0.0015)); w.rotation.z = PI / 2; w.position.set(s * 0.18, y0 + 0.02, z); g.add(w); }
  // el humo: bolas grises que suben y se deshacen (se animan)
  const humo = new THREE.Group(); humo.userData.vivo = true;
  for (let i = 0; i < 5; i++) { const b = K.malla(K.esfera(0.08 + i * 0.03, 0.5), i % 2 ? '#e6e2da' : '#d2cdc4', { sinTinta: true }); humo.add(b); }
  humo.userData.animar = t => humo.children.forEach((b, i) => { const f = ((t * 0.35 + i / 5) % 1); b.position.set(0.04 * Math.sin(i), y0 + 0.62 + f * 0.9, 0.46 - f * 0.9); b.scale.setScalar(0.6 + f * 1.1); });
  humo.userData.animar(0); g.add(humo);
  for (let k = 0; k < 3; k++) {
    const z = -0.95 - k * 0.92;
    pon(g, K.malla(K.caja(0.36, 0.34, 0.84), k === 1 ? '#7a3a2c' : '#86412f', O(0.003)), 0, y0 + 0.27, z);
    const te = K.malla(K.cilindro(0.2, 0.2, 0.86, 10, 1, true, 0, PI), '#5a5450', O(0.002)); te.rotation.set(PI / 2, 0, PI / 2); te.scale.set(1, 1, 0.35); te.position.set(0, y0 + 0.44, z); g.add(te);
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.01, 0.1, 0.12), '#e8d9a8', { sinTinta: true }), s * 0.181, y0 + 0.32, z - 0.3 + i * 0.2);
    for (const dz of [-0.28, 0.28]) for (const s of [-1, 1]) { const w = K.malla(K.cilindro(0.07, 0.07, 0.03, 10), '#2a2a2e', O(0.0015)); w.rotation.z = PI / 2; w.position.set(s * 0.17, y0 + 0.02, z + dz); g.add(w); }
  }
  return g;
}
/* el carro de bueyes (gorur gari): dos cebúes blancos con su joroba, el yugo, las ruedas altas y el toldo de estera; el frente a +z */
function carro(K, { semilla = 1 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) {
    const b = new THREE.Group(), bx = s * 0.17;
    const cu = K.malla(K.esfera(1, 0.6), '#efeae0', O(0.003)); cu.scale.set(0.11, 0.12, 0.26); cu.position.set(0, 0.3, 0); b.add(cu);
    pon(b, K.malla(K.esfera(0.075, 0.5), '#e2dccf', O(0.002)), 0, 0.42, 0.12);
    const ca = K.malla(K.esfera(1, 0.5), '#ece6da', O(0.002)); ca.scale.set(0.06, 0.07, 0.1); ca.position.set(0, 0.36, 0.33); b.add(ca);
    for (const c of [-1, 1]) { const cu2 = K.malla(K.cono(0.018, 0.12, 5), '#6a5a4a', { sinTinta: true }); cu2.position.set(c * 0.05, 0.46, 0.3); cu2.rotation.z = -c * 0.5; b.add(cu2); }
    for (const [px, pz] of [[-0.06, 0.15], [0.06, 0.15], [-0.06, -0.15], [0.06, -0.15]]) pon(b, K.malla(K.cilindro(0.022, 0.018, 0.22, 5), '#d8d1c2', { sinTinta: true }), px, 0.11, pz);
    b.position.set(bx, 0, 0.55); g.add(b);
  }
  pon(g, K.malla(K.caja(0.5, 0.04, 0.05), '#6e5037', O(0.002)), 0, 0.44, 0.67);
  pon(g, K.malla(K.caja(0.05, 0.04, 0.85), '#6e5037', O(0.002)), 0, 0.33, 0.3);
  pon(g, K.malla(K.caja(0.5, 0.05, 0.7), '#8a6a4a', O(0.003)), 0, 0.34, -0.22);
  for (const s of [-1, 1]) { const w = K.malla(K.toro(0.24, 0.025, PI * 2, 0.6), '#5a4232', O(0.002)); w.rotation.y = PI / 2; w.position.set(s * 0.29, 0.25, -0.22); g.add(w); pon(g, K.malla(K.cilindro(0.04, 0.04, 0.06, 8), '#5a4232', { sinTinta: true }), s * 0.29, 0.25, -0.22).rotation.z = PI / 2; }
  const toldo = K.malla(K.cilindro(0.26, 0.26, 0.55, 10, 1, true, -PI / 2, PI), SN.paja, O(0.003)); toldo.rotation.x = PI / 2; toldo.position.set(0, 0.36, -0.26); g.add(toldo);
  g.add(gente(K, 0, 0.2, 0, { tipo: 'aldeano', semilla, pose: 'sentado', e: { asiento: 0.36 } }));
  return g;
}
/* los escalones de la meseta o del estanque: n peldaños de ladrillo que bajan a lo largo de +z */
function escalones(K, w, h, n = 4, color = SN.ladrillo) {
  const g = new THREE.Group(), p = 0.18;
  for (let i = 0; i < n; i++) { const y = h * (1 - (i + 1) / n); pon(g, K.malla(K.caja(w, r2(h / n + 0.02), p), i % 2 ? color : SN.ladrilloD, O(0.002)), 0, y + h / (2 * n), i * p + p / 2); }
  return g;
}

/* ---------- la khoai del gesto: 4 × 3 celdas de CG con sus caminitos y, si hay, una avenida al medio ----------
   mapa: 3 filas (la 0 al fondo, hacia −z local) de 4 celdas: { t: 'hoyo', e: 'vacio'|'reto'|'joven'|'grande', corro, especie }
   | { t: 'bancal', e, sombra } | { t: 'kunja' }. Devuelve el grupo y los centros de las celdas en el tablero. */
const MAPA_LLEGADA = [0, 1, 2].map(() => [0, 1, 2, 3].map(() => ({ t: 'hoyo', e: 'vacio' })));
const MAPA_TODO = [0, 1, 2].map(iz => [0, 1, 2, 3].map(ix => ({ t: 'hoyo', e: 'grande', especie: (ix + iz) % 2 ? 'sal' : 'chhatim' })));
function khoai(K, k, mapa, conGente = true) {
  const g = new THREE.Group(), { C } = medidaKhoai(k), gap = k.gap || 0;
  const xs = [0, 1, 2, 3].map(i => (i - 1.5) * C + (gap ? (i < 2 ? -gap / 2 : gap / 2) : 0)), zs = [-C, 0, C];
  const cam = (w, d, x, z) => pon(g, K.malla(K.caja(r2(w), 0.02, r2(d)), SN.arena, { grosor: 0.003, sombra: false }), x, 0.011, z);
  const mitades = gap ? [[xs[0] - C / 2, xs[1] + C / 2], [xs[2] - C / 2, xs[3] + C / 2]] : [[xs[0] - C / 2, xs[3] + C / 2]];
  for (const [a, b] of mitades) {
    for (let x = a; x <= b + 1e-6; x += C) cam(0.26, 3 * C + 0.26, x, 0);
    for (const z of [-1.5 * C, -0.5 * C, 0.5 * C, 1.5 * C]) cam(b - a + 0.26, 0.26, (a + b) / 2, z);
  }
  const celdas = [];
  mapa.forEach((fila, iz) => fila.forEach((c, ix) => {
    const cel = new THREE.Group(), s = 1 + ix * 7 + iz * 13; cel.position.set(xs[ix], 0, zs[iz]); g.add(cel);
    cel.add(celda(K, 'C', { C }));
    if (c.t === 'kunja') cel.add(kunja(K, { estilo: 'C', semilla: s }));
    else if (c.t === 'bancal') cel.add(bancal(K, c.e, { sombra: !!c.sombra, estilo: 'C', semilla: s, acequia: true }));
    else cel.add(hoyo(K, c.e, { estilo: 'C', especie: c.especie || ((ix + iz) % 2 ? 'sal' : 'chhatim'), semilla: s, corro: conGente && !!c.corro }));
    celdas.push([xs[ix], zs[iz]]);
  }));
  g.position.set(k.x, 0.004, k.z); g.rotation.y = k.ry || 0;
  const cs = Math.cos(k.ry || 0), sn = Math.sin(k.ry || 0);
  return { g, celdas: celdas.map(([lx, lz]) => [k.x + lx * cs + lz * sn, k.z - lx * sn + lz * cs]) };
}

/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara su losa (hasta dónde llega el telón), su relieve, su khoai (centro, giro y avenida), sus caminos de
   tierra roja y arma(K, X, fase) pone las piezas ('media': media época; 'llegada': la primera vista) y devuelve las anclas
   que no son edificios y el punto de la cámara de apertura del celular.
   ============================================================ */
export const TABLEROS = {
  /* A · el templo al fondo, en alto, sobre la meseta; la khoai al centro; el Kopai detrás */
  A: {
    nombre: 'El templo al fondo sobre la meseta, la khoai al centro',
    texto: 'El templo de vidrio y la Chhatimtala dominan desde la esquina del fondo, sobre una meseta baja de laterita que cae, por detrás, en los barrancos rojos de la khoai y el río Kopai. Se baja por una escalera y por la rampa de la Chhatimtala al camino de tierra roja que cruza el tablero: por la izquierda llega de la estación de Bolpur, con la vía y el tren en el telón. Delante, al centro, la khoai del gesto. A la derecha, la casa Santiniketan de 1863 junto a la Chhatimtala y los dormitorios; a la izquierda, Kala Bhavana, la feria de Poush y, en la esquina, Sriniketan, del lado de la aldea de Surul; adelante, Singha Sadan, las semillas y la biblioteca con el baúl de las herencias.',
    losa: { x0: -2.4, z0: -3.2 },
    relieve: { meseta: { x0: 1.1, x1: 11.2, z0: 0.9, z1: 7.1, h: 0.6, b: 0.3 }, rio: { lado: 'z', k0: 0.9, r0: -0.7, r1: -2.0 } },
    khoai: { x: 12.4, z: 11.6, ry: 0, gap: 0 },
    mapa: [
      [{ t: 'bancal', e: 'listo' }, { t: 'bancal', e: 'creciendo' }, { t: 'bancal', e: 'listo' }, { t: 'bancal', e: 'sembrado' }],
      [{ t: 'bancal', e: 'creciendo' }, { t: 'hoyo', e: 'vacio' }, { t: 'bancal', e: 'creciendo', sombra: true }, { t: 'hoyo', e: 'grande', corro: true }],
      [{ t: 'hoyo', e: 'reto' }, { t: 'hoyo', e: 'joven' }, { t: 'hoyo', e: 'grande', corro: true, especie: 'mango' }, { t: 'kunja' }],
    ],
    caminos: [
      { p: [[-2.4, 7.9], [17.7, 7.9]], w: 0.85 },
      { p: [[5.3, 7.0], [5.3, 7.9]], w: 1.1 },
      { p: [[10.0, 6.3], [10.0, 7.9]], w: 0.8 },
      { p: [[7.2, 7.9], [7.2, 18]], w: 0.7 },
      { p: [[7.2, 15.6], [18, 15.6]], w: 0.7 },
      { p: [[17.45, 7.9], [17.45, 15.6]], w: 0.55 },
      { p: [[14.4, 4.4], [14.4, 7.9]], w: 0.55 },
    ],
    apertura: [9.6, 8.6],
    arma(K, X, fase) {
      const media = fase === 'media';
      // el telón: la vía y el tren de Bolpur, las chozas santal, las palmeras tal y los sal de la llanura; la otra orilla del Kopai
      X.poner(via(K, 16.5), -1.15, 9.7, 0, 1, { bloquea: false });
      X.poner(tren(K), -1.15, 14.6, 0, 1, { bloquea: false });
      [[-1.9, 2.6], [0.3, 12.8], [-0.2, 17.3], [4.0, -2.7], [10.5, -2.9], [15.6, -2.6], [-1.7, 5.8]].forEach(([x, z], i) => X.arbol('tal', 'grande', x, z, 0.9 + (i % 3) * 0.06, 50 + i));
      [[-1.9, 11.2], [-2.0, 16.0], [7.6, -2.8], [13.2, -2.85]].forEach(([x, z], i) => X.arbol(i % 2 ? 'mango' : 'sal', 'grande', x, z, 0.75, 60 + i));
      [[0.5, 15.6, 0.4], [0.7, 4.6, -0.3], [-0.4, 3.6, 0.5]].forEach(([x, z, r]) => X.poner(choza(K), x, z, r, 1, { bloquea: false }));
      // el héroe sobre la meseta, con la escalera y la rampa de la Chhatimtala
      X.heroe(5.3, 3.65, 0, fase);
      X.poner(escalones(K, 1.0, 0.6, 4), 5.3, 7.15, 0, 1, { bloquea: false, y: 0 });
      // la khoai
      X.khoai(media ? this.mapa : MAPA_LLEGADA);
      // los edificios (media época: 1 a 4 en etapa 2, la biblioteca en 1, Sriniketan solo su huella)
      X.edificio('griha', 14.4, 3.25, 0, 0.85, media ? 2 : 0);
      X.edificio('dormitorio', 14.6, 6.15, 0, 0.8, media ? 2 : 0);
      X.edificio('kala', 4.75, 11.0, PI / 2, 0.78, media ? 2 : 0);
      X.edificio('singha', 9.55, 17.05, 0, 0.8, media ? 2 : 0);
      X.edificio('biblioteca', 15.3, 17.1, 0, 0.8, media ? 1 : 0);
      X.edificio('sriniketan', 4.5, 17.05, 0, 0.78, 0);
      // la feria de Poush, a la izquierda junto al taller
      if (media) X.feria(4.6, 14.6, PI / 2);
      // Pratima Devi, entre el taller y la feria; Tagore llega por el camino de Bolpur; las semillas; las herencias; el baul
      X.pratima(6.45, 13.4, mirar(6.45, 13.4, 9, 13.4));
      if (media) X.tagore(2.55, 7.9, PI / 2);
      X.poner(carro(K, { semilla: 4 }), media ? 0.7 : 1.2, 7.9, PI / 2, 1, { bloquea: false });
      X.semillas(12.4, 16.75);
      if (media) X.herencias(17.2, 16.7, -0.3);
      X.baul(17.2, 2.55, -2.4, media);
      // los árboles sueltos del tablero: un sal junto a la Griha, un mango al borde derecho
      X.arbol('sal', 'grande', 12.4, 2.7, 0.8, 71);
      X.arbol('mango', 'joven', 17.5, 12.0, 1.0, 72);
      // la gente del adorno
      if (media) {
        X.P(7.2, 10.6, PI, { tipo: 'nino', semilla: 3, pose: 'cargar' }); X.P(7.25, 11.3, PI, { tipo: 'nina', semilla: 4, pose: 'cargar' });
        X.P(11.8, 7.9, -PI / 2, { tipo: 'maestro', semilla: 5, pose: 'andar' }); X.P(15.6, 15.6, -PI / 2, { tipo: 'aldeano', semilla: 6, pose: 'andar' });
      }
      return { pratima: [6.45, 13.4], tagore: [2.55, 7.9], semillas: [12.4, 16.75], herencias: [17.2, 16.7], feria: [4.6, 14.6], baul: [17.2, 2.55],
        camino: 'el camino de Bolpur entra por el borde izquierdo en z ≈ 7,9 y cruza todo el tablero al pie de la meseta; la escalera del templo (x ≈ 5,3) y la rampa de la Chhatimtala (x ≈ 10) bajan a él; el camino de la izquierda (x ≈ 7,2) y el del frente (z ≈ 15,6) rodean la khoai; el de la derecha, x ≈ 17,5',
        telon: 'detrás del borde z = 2, los barrancos de la khoai y el Kopai, con palmeras tal en la otra orilla; detrás del borde x = 2, la llanura de Birbhum con la vía, el tren de Bolpur, el carro de bueyes y chozas santal' };
    },
    nota: 'Recomiendo esta: es la más fiel a la vara (el héroe al fondo, dominando) y al plan (el templo y la Chhatimtala en la esquina del fondo, la khoai al centro hacia el frente); la meseta levanta el templo por encima de la arboleda, de modo que ni los doce hoyos hechos árboles grandes lo tapan, y le da al tablero el relieve rojo de la khoai que lo hace Birbhum; es la que deja la khoai más abajo en el celular, a mano del pulgar, y los edificios más grandes (a 0,8). El costo: el frente queda apretado (Singha Sadan, las semillas y la biblioteca en una franja de dos baldosas) y el templo no está de frente, como en B.',
  },
  /* B · el templo al centro como eje, de frente a la cámara; la khoai delante, partida por la avenida que lleva al templo */
  B: {
    nombre: 'El templo al centro como eje, la khoai delante partida por la avenida',
    texto: 'El templo de vidrio va al centro y de frente, como el eje de todo el tablero: una avenida de tierra roja baja derecho desde su escalinata hasta el borde del frente y parte en dos la khoai del gesto, seis celdas a cada lado, en filas que se leen como un campo plantado. Los edificios se ordenan en dos alas, como en un claustro abierto: a la izquierda la casa Santiniketan, los dormitorios y la biblioteca; a la derecha Singha Sadan, Kala Bhavana y Sriniketan. Al pie de la avenida, las semillas, la feria de Poush y Pratima Devi. Detrás, el Kopai con sus barrancos rojos a la izquierda y la vía de Bolpur a la derecha, por donde llega Tagore.',
    losa: { x0: -3.2, z0: -2.4 },
    relieve: { rio: { lado: 'x', k0: 0.9, r0: -0.7, r1: -2.0 } },
    khoai: { x: D2(0, 16.4)[0], z: D2(0, 16.4)[1], ry: PI / 4, gap: 1.8 },
    mapa: [
      [{ t: 'bancal', e: 'listo' }, { t: 'bancal', e: 'creciendo' }, { t: 'bancal', e: 'listo' }, { t: 'bancal', e: 'creciendo' }],
      [{ t: 'hoyo', e: 'grande', corro: true }, { t: 'bancal', e: 'creciendo', sombra: true }, { t: 'bancal', e: 'sembrado' }, { t: 'hoyo', e: 'joven' }],
      [{ t: 'kunja' }, { t: 'hoyo', e: 'reto' }, { t: 'hoyo', e: 'vacio' }, { t: 'hoyo', e: 'grande', corro: true, especie: 'mango' }],
    ],
    caminos: [
      { p: [D2(0, 10.6), D2(0, 25.5)], w: 1.3 },
      { p: [D2(-9.6, 12.6), D2(-3.2, 12.6), D2(3.2, 12.6), D2(9.6, 12.6)], w: 0.7 },
      { p: [[17.0, -2.4], [17.0, 2.0], D2(10.2, 14.4)], w: 0.7 },
      { p: [D2(-5.5, 20.0), D2(5.5, 20.0)], w: 0.6 },
    ],
    apertura: D2(0.6, 14.4),
    arma(K, X, fase) {
      const media = fase === 'media', P = (u, v) => D2(u, v), F = PI / 4;
      // el telón: la vía y el tren detrás del borde de la derecha; palmeras, sal y chozas; la otra orilla del Kopai
      X.poner(via(K, 19.5), 8.1, -1.25, PI / 2, 1, { bloquea: false });
      X.poner(tren(K), 5.0, -1.25, PI / 2, 1, { bloquea: false });
      [[2.6, -1.9], [12.6, 0.3], [-2.7, 4.0], [-2.9, 10.5], [-2.6, 15.6], [6.0, -2.0], [0.4, -1.6]].forEach(([x, z], i) => X.arbol('tal', 'grande', x, z, 0.9 + (i % 3) * 0.06, 50 + i));
      [[15.2, -2.0], [9.8, -2.1], [-2.8, 7.5], [-2.85, 13.2]].forEach(([x, z], i) => X.arbol(i % 2 ? 'mango' : 'sal', 'grande', x, z, 0.75, 60 + i));
      [[14.0, 0.6, 0.3], [3.8, 0.5, -0.4], [10.5, -0.2, 0.2]].forEach(([x, z, r]) => X.poner(choza(K), x, z, r, 1, { bloquea: false }));
      // el héroe al centro, de frente
      X.heroe(...P(0, 9.0), F, fase);
      X.khoai(media ? this.mapa : MAPA_LLEGADA);
      // las dos alas
      X.edificio('griha', ...P(-5.8, 11.0), F, 0.7, media ? 2 : 0);
      X.edificio('dormitorio', ...P(-8.6, 14.0), F, 0.7, media ? 2 : 0);
      X.edificio('biblioteca', ...P(-6.9, 17.0), F, 0.7, media ? 1 : 0);
      X.edificio('singha', ...P(6.3, 11.4), F, 0.7, media ? 2 : 0);
      X.edificio('kala', ...P(8.3, 13.6), F, 0.7, media ? 2 : 0);
      X.edificio('sriniketan', ...P(6.9, 16.2), F, 0.6, 0);
      if (media) X.herencias(...P(-5.75, 19.3), F);
      // al pie de la avenida: las semillas, la feria y la consejera
      X.semillas(...P(0, 20.7));
      if (media) X.feria(...P(2.4, 21.0), F, 2);
      X.pratima(...P(-2.5, 20.5), F + 0.4);
      if (media) X.tagore(...P(10.2, 14.4), F + PI / 2 + 0.3);
      X.poner(carro(K, { semilla: 4 }), 17.0, media ? 0.2 : 1.0, 0, 1, { bloquea: false });
      X.baul(...P(-4.0, 7.6), 0.6, media);
      X.arbol('sal', 'grande', ...P(-1.9, 4.6), 0.85, 73); X.arbol('sal', 'grande', ...P(1.9, 4.8), 0.8, 74);
      if (media) {
        X.P(...P(0.3, 13.2), F + PI, { tipo: 'nino', semilla: 3, pose: 'cargar' }); X.P(...P(-0.3, 13.6), F + PI, { tipo: 'nina', semilla: 4, pose: 'cargar' });
        X.P(...P(-3.6, 12.6), F + PI / 2, { tipo: 'maestro', semilla: 5, pose: 'andar' }); X.P(...P(4.0, 12.6), F - PI / 2, { tipo: 'aldeano', semilla: 6, pose: 'andar' });
      }
      return { pratima: P(-2.5, 20.5), tagore: P(10.2, 14.4), semillas: P(0, 20.7), herencias: P(-5.75, 19.3), feria: P(2.4, 21.0), baul: P(-4.0, 7.6),
        camino: 'la avenida baja del templo al borde del frente por la diagonal x = z (de (7,5, 7,5) a (18, 18)) y parte la khoai; la cruzada de las alas pasa delante del templo (x + z ≈ 17,8) y la del frente, al pie de la khoai (x + z ≈ 28,3); el camino de Bolpur entra por el borde del fondo a la derecha (x ≈ 17)',
        telon: 'detrás del borde x = 2, los barrancos de la khoai y el Kopai; detrás del borde z = 2, la vía con el tren de Bolpur, el carro de bueyes, chozas y palmeras tal' };
    },
    nota: 'La más ceremonial: el templo es el eje y la avenida lo une al pulgar; la khoai, partida en dos campos de seis, deja ver el templo entero por la avenida aunque toda la arboleda crezca. El costo: los edificios bajan a 0,7 (Sriniketan a 0,6) para caber en las alas del rombo, todos de frente a la cámara (se ve una sola fachada de cada uno) y la feria tiene solo dos puestos.',
  },
  /* C · en diagonal: el templo a la izquierda, la khoai a la derecha y el camino de Bolpur entre ambos */
  C: {
    nombre: 'En diagonal: el templo a un lado, la khoai al otro y el camino de Bolpur entre ambos',
    texto: 'El camino de tierra roja de la estación de Bolpur cruza el tablero en diagonal, de la esquina del fondo a la del frente, y lo parte en dos mitades. A la izquierda, el templo de vidrio con la Chhatimtala vuelta hacia el camino, y bajo el chhatim la clase sentada; más abajo, los dormitorios y la biblioteca con el baúl de las herencias. A la derecha, la khoai del gesto en un campo alto de cuatro filas de tres, que se lee de arriba abajo, con la casa Santiniketan detrás y Sriniketan en la esquina de la derecha. Abajo, al alcance del pulgar, las semillas, Kala Bhavana con la feria de Poush, Singha Sadan y Pratima Devi. Tagore llega por la esquina del fondo, por donde baja el camino.',
    losa: { x0: -2.4, z0: -3.2 },
    relieve: { rio: { lado: 'z', k0: 0.9, r0: -0.7, r1: -2.0 } },
    khoai: { x: 12.4, z: 7.5, ry: -PI / 4, gap: 0 },
    mapa: [
      [{ t: 'bancal', e: 'creciendo' }, { t: 'hoyo', e: 'joven' }, { t: 'hoyo', e: 'grande', corro: true }, { t: 'kunja' }],
      [{ t: 'bancal', e: 'listo' }, { t: 'bancal', e: 'creciendo', sombra: true }, { t: 'hoyo', e: 'vacio' }, { t: 'hoyo', e: 'grande', corro: true, especie: 'mango' }],
      [{ t: 'bancal', e: 'sembrado' }, { t: 'bancal', e: 'listo' }, { t: 'bancal', e: 'creciendo' }, { t: 'hoyo', e: 'reto' }],
    ],
    caminos: [
      { p: [[-2.4, -1.6], [2.0, 2.6], [17.6, 18.2]], w: 0.85 },
      { p: [[5.1, 14.0], [12.0, 14.0]], w: 0.6 },
      { p: [[9.9, 12.4], [9.9, 14.0]], w: 0.6 },
      { p: [[13.6, 14.0], [17.8, 14.0]], w: 0.6 },
    ],
    apertura: [8.05, 9.95],
    arma(K, X, fase) {
      const media = fase === 'media';
      X.poner(via(K, 19.5), -1.2, 8.5, 0, 1, { bloquea: false });
      X.poner(tren(K), -1.2, 12.0, 0, 1, { bloquea: false });
      [[-1.9, 4.2], [0.4, 14.0], [-0.3, 17.4], [4.0, -2.8], [9.8, -2.9], [15.6, -2.6], [-1.8, 9.8]].forEach(([x, z], i) => X.arbol('tal', 'grande', x, z, 0.9 + (i % 3) * 0.06, 50 + i));
      [[-2.0, 15.8], [7.0, -2.8], [13.0, -2.85], [-1.9, 6.4]].forEach(([x, z], i) => X.arbol(i % 2 ? 'mango' : 'sal', 'grande', x, z, 0.75, 60 + i));
      [[0.6, 16.0, 0.4], [0.5, 6.2, -0.3]].forEach(([x, z, r]) => X.poner(choza(K), x, z, r, 1, { bloquea: false }));
      X.heroe(4.4, 11.2, 0, fase);
      X.khoai(media ? this.mapa : MAPA_LLEGADA);
      X.edificio('griha', 6.4, 3.4, 0, 0.8, media ? 2 : 0);
      X.edificio('dormitorio', 3.0, 16.4, PI / 2, 0.75, media ? 2 : 0);
      X.edificio('biblioteca', 6.6, 16.9, 0, 0.8, media ? 1 : 0);
      X.edificio('kala', 12.2, 16.3, 0, 0.75, media ? 2 : 0);
      X.edificio('singha', 16.2, 16.5, 0, 0.8, media ? 2 : 0);
      X.edificio('sriniketan', 15.9, 2.95, 0, 0.75, 0);
      if (media) X.herencias(8.7, 17.1, -0.2);
      X.semillas(14.2, 13.9);
      if (media) X.feria(16.3, 12.6, 0, 2);
      X.pratima(10.6, 14.1, mirar(10.6, 14.1, 12, 12));
      if (media) X.tagore(3.0, 3.6, PI / 4);
      X.poner(carro(K, { semilla: 4 }), media ? 0.6 : 1.3, media ? 1.2 : 1.9, PI / 4, 1, { bloquea: false });
      X.baul(10.1, 2.55, -2.6, media);
      X.arbol('mango', 'grande', 2.7, 7.0, 0.8, 75); X.arbol('sal', 'joven', 17.4, 10.4, 1.0, 76);
      if (media) {
        X.P(9.6, 10.1, PI / 4 + PI, { tipo: 'nino', semilla: 3, pose: 'cargar' }); X.P(10.0, 10.6, PI / 4 + PI, { tipo: 'nina', semilla: 4, pose: 'cargar' });
        X.P(13.0, 13.4, PI / 4, { tipo: 'maestro', semilla: 5, pose: 'andar' }); X.P(6.0, 6.5, PI / 4, { tipo: 'aldeano', semilla: 6, pose: 'andar' });
      }
      return { pratima: [10.6, 14.1], tagore: [3.0, 3.6], semillas: [14.2, 13.9], herencias: [8.7, 17.1], feria: [16.3, 12.6], baul: [10.1, 2.55],
        camino: 'el camino de Bolpur entra por la esquina del fondo y cruza en diagonal hasta la del frente (x − z ≈ −0,5), entre la Chhatimtala y la khoai; la cruzada de abajo (z ≈ 14) une los dormitorios, Kala Bhavana y la feria',
        telon: 'detrás del borde z = 2, los barrancos de la khoai y el Kopai; detrás del borde x = 2, la llanura con la vía, el tren, el carro de bueyes, chozas y palmeras tal' };
    },
    nota: 'La más legible en el celular vertical: templo y khoai quedan lado a lado, ninguno delante del otro, así que la arboleda nunca tapa el templo; el camino entre ambos es el de Bolpur, por donde llegan Tagore y los visitantes. El costo: el héroe no está al fondo sino a media altura a la izquierda (se aparta de la vara), la casa Santiniketan queda detrás de la khoai y la khoai, girada, no sigue la grilla de los otros tableros.',
  },
};
export const VARIANTE = 'A';
const ORDEN = ['A', 'B', 'C'];

/* ---------- el marco del celular: lo que ve un celular vertical al abrir, dibujado en la tarjeta ---------- */
/* Es un sprite (de frente a la cámara) con el marco pintado en un lienzo: un sprite no agranda la caja del mundo con que la
   hoja encuadra la tarjeta, como sí lo haría un marco inclinado. Las rayas se pintan solo dentro de la maqueta (bb, la caja
   en el plano de la cámara): el alto de la pantalla suele pasar el del tablero y quedan solo los dos costados. */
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
/* la caja de un objeto en el plano de la cámara */
/* la caja de un objeto en el plano de la cámara, malla por malla (la caja del mundo entero exagera arriba: su esquina del
   fondo con el alto de lo más alto no es de ninguna pieza) */
function cajaCam(o) {
  o.updateMatrixWorld(true);
  const b = new THREE.Box3(), v = new THREE.Vector3(), min = new THREE.Vector2(1e9, 1e9), max = new THREE.Vector2(-1e9, -1e9);
  o.traverse(h => {
    if (!h.isMesh || h.isInstancedMesh) return; b.setFromObject(h); if (b.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(CAM.matrixWorldInverse); min.x = Math.min(min.x, v.x); min.y = Math.min(min.y, v.y); max.x = Math.max(max.x, v.x); max.y = Math.max(max.y, v.y); }
  });
  return { min, max };
}

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE, fase = 'media', { marco = true } = {}) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), vivo = new THREE.Group(), gente_ = new THREE.Group(), marcas = new THREE.Group(); g.add(quieto, vivo, gente_, marcas);
  T.alto = hacerRelieve(T.relieve); T.zona = zonaDe(T);
  const media = fase === 'media';
  quieto.add(terreno(K, T, media ? 0.42 : 0.14));
  vivo.add(aguas(K, T));
  const bloquean = [], ocupado = [], A = [], y = (x, z) => T.alto(x, z);
  let heroe = null, tem = null, kh = null;
  const X = {
    y,
    poner: (o, x, z, ry = 0, s = 1, { bloquea = true, y: yy } = {}) => { o.position.set(x, yy ?? y(x, z), z); o.rotation.y = ry; o.scale.setScalar(s); (o.userData.vivo ? vivo : quieto).add(o); if (bloquea) bloquean.push(o); return o; },
    P: (x, z, rot, op) => { const o = gente(K, x, z, rot, op); o.position.y = y(x, z); gente_.add(o); return o; },
    arbol: (esp, edad, x, z, s, sem) => { const a = arbol(K, esp, edad, { semilla: sem, escala: s }); a.position.set(x, y(x, z), z); quieto.add(a); if (x >= E0 && z >= E0) bloquean.push(a); return a; },
    /* el templo con la Chhatimtala y, bajo el primer chhatim, la clase de la llegada (como en la fila 1, opción C) */
    heroe: (x, z, ry, f) => {
      heroe = new THREE.Group(); heroe.position.set(x, y(x, z), z); heroe.rotation.y = ry; g.add(heroe);
      tem = templo(K, { etapa: f === 'media' ? 2 : 1 }); heroe.add(tem);
      const Tc = MT.chhatimtala; heroe.add(corro(K, Tc.x - 0.25, Tc.z + Tc.d / 2 + 0.22, { n: 9, r: 0.82, semilla: 3, abre: 0.7 }));
      const fr = enLocal(heroe, 0.0, MT.plinto.d / 2 + 0.5);
      A.push({ t: 'el templo y la Chhatimtala', p: fr, tipo: 'toca', alto: 4.35, y0: heroe.position.y, clave: 'templo' });
      ocupado.push(rectLocal(heroe, -MT.plinto.w / 2 - 0.1, MT.chhatimtala.x + 1.15, -MT.plinto.d / 2 - 0.1, MT.plinto.d / 2 + 1.0));
      return heroe;
    },
    khoai: mapa => {
      kh = khoai(K, T.khoai, mapa); quieto.add(kh.g); bloquean.push(kh.g);
      const k = T.khoai;
      A.push({ t: 'la khoai: plantar', p: [k.x, k.z], tipo: 'gesto', alto: 0.45, y0: 0.05, clave: 'khoai', anillo: false });
      return kh;
    },
    /* un edificio de los saberes: la pieza en su etapa (0: solo la huella) y la huella de la etapa 3 marcada en el suelo */
    edificio: (clave, x, z, ry, s, etapa) => {
      const [w3, d3, h3_] = BASE3[clave], o = new THREE.Group(); o.position.set(x, y(x, z), z); o.rotation.y = ry; o.scale.setScalar(s); quieto.add(o);
      if (etapa) { const p = FN[clave](K, { etapa }); o.add(p); bloquean.push(o); }
      const marca = (w, d, px, pz) => pon(o, K.malla(K.caja(r2(w), 0.012, r2(d)), '#f3e6c8', { sinTinta: true, sombra: false }), px, 0.008, pz);
      if (media) for (const sg of [-1, 1]) { marca(w3 + 0.06, 0.06, 0, sg * d3 / 2); marca(0.06, d3 + 0.06, sg * w3 / 2, 0); }
      const hEt = etapa ? (o.children[0].userData.alto || 1) : 0;
      A.push({ t: SABER[clave], p: enLocal(o, 0, d3 / 2 + 0.45 / s), tipo: 'saber', alto: Math.max(hEt * s, 0.6) + 0.5, y0: o.position.y, clave });
      ocupado.push(rectLocal(o, -w3 / 2, w3 / 2, -d3 / 2, d3 / 2, s));
      return o;
    },
    feria: (x, z, ry, n = 3) => {
      const f = new THREE.Group(); f.position.set(x, y(x, z), z); f.rotation.y = ry; quieto.add(f); bloquean.push(f);
      const L = n * 1.3;
      ['telas', 'barro', 'cestos'].slice(0, n).forEach((tp, i) => { const p = puesto(K, tp, { semilla: i + 2 }); p.position.set(-L / 2 + 0.65 + i * 1.3, 0, -0.35); f.add(p); });
      const q = guirnalda(K, L - 0.2); q.position.set(0, 1.02, 0.45); f.add(q);
      for (const sg of [-1, 1]) pon(f, K.malla(K.cilindro(0.014, 0.018, 1.02, 5), SN.bambuD, O(0.0015)), sg * (L / 2 - 0.1), 0.51, 0.45);
      [['aldeana', -0.6, 0.85, PI], ['nino', 0.5, 0.95, PI + 0.4], ['aldeano', 1.4, 0.8, PI - 0.3]].slice(0, n).forEach(([t, px, pz, r], i) => { const p = gente(K, px * L / 3.9, pz, r, { tipo: t, semilla: 30 + i, pose: 'quieto' }); f.add(p); });
      ocupado.push(rectLocal(f, -L / 2, L / 2, -0.8, 1.0));
      return f;
    },
    pratima: (x, z, r) => { const p = pratima(K, x, z, r, { semilla: 3 }); p.position.y = y(x, z); gente_.add(p); A.push({ t: 'Pratima Devi', p: [x, z], tipo: 'toca', alto: 1.45, y0: y(x, z), clave: 'pratima' }); },
    tagore: (x, z, r) => { const p = tagore(K, x, z, r, { semilla: 1, pose: 'andar' }); p.position.y = y(x, z); gente_.add(p); },
    semillas: (x, z) => {
      const s = new THREE.Group(); s.position.set(x, y(x, z), z); quieto.add(s);
      const a = sacoSemillas(K); a.position.set(-0.22, 0, 0); a.rotation.y = 0.4; s.add(a);
      const b = cestoSemillas(K); b.position.set(0.25, 0, 0.08); s.add(b);
      if (media) { const c = sacoSemillas(K, { semillas: false }); c.position.set(0.02, 0, -0.3); c.rotation.y = -0.6; s.add(c); }
      A.push({ t: 'las semillas', p: [x, z], tipo: 'luz', alto: 0.95, y0: y(x, z), clave: 'semillas' });
    },
    herencias: (x, z, ry) => { const h = herencias(K, { tipo: 'baul' }); X.poner(h, x, z, ry, 1); A.push({ t: 'las herencias', p: [x, z], tipo: 'toca', alto: 1.05, y0: y(x, z), clave: 'herencias' }); },
    baul: (x, z, r, conBaul) => {
      const b = new THREE.Group(); b.position.set(x, y(x, z), z); quieto.add(b);
      const a = arbol(K, 'mango', 'grande', { semilla: 9, escala: 0.8 }); a.position.set(-0.55, 0, -0.45); b.add(a); bloquean.push(a);
      const f = fogata(K, { luz: false }); f.position.set(0.35, 0, 0.3); b.add(f);
      if (conBaul) { const p = baul(K, 0, 0.05, r, { sentado: true }); gente_.add(p); p.position.set(x, y(x, z), z + 0.05); }
      A.push({ t: 'el baul (noches de invierno)', p: [x, z], tipo: 'secreto', alto: 1.25, y0: y(x, z), clave: 'baul' });
    },
  };
  const R = T.arma(K, X, fase);
  if (media) {
    A.push({ t: 'llega Tagore', p: R.tagore, tipo: 'toca', alto: 1.75, y0: y(...R.tagore), clave: 'tagore' });
    A.push({ t: 'la feria de Poush', p: R.feria, tipo: 'toca', alto: 1.55, y0: y(...R.feria), clave: 'feria' });
  }
  // las matas de pasto seco: en el tablero y en la llanura, lejos de los caminos, la khoai, el agua y lo que ocupa una pieza
  const libre = (px, pz) => { const zn = T.zona(px, pz); return (zn === 'tablero' || zn === 'telon') && Math.abs(y(px, pz)) < 0.015 && !ocupado.some(([a, b, c, d]) => px > a && px < b && pz > c && pz < d); };
  quieto.add(matas(K, E1 - T.losa.x0, E1 - T.losa.z0, (E1 + T.losa.x0) / 2, (E1 + T.losa.z0) / 2, { n: media ? 420 : 200, semilla: 5, libre }));
  // lo que se mide antes de fundir
  g.updateMatrixWorld(true);
  const visto = temploVisto(tem, bloquean);
  let peor = null;
  if (kh) { const t2 = khoai(K, T.khoai, MAPA_TODO, false); g.add(t2.g); t2.g.position.x = T.khoai.x; g.updateMatrixWorld(true); peor = temploVisto(tem, [...bloquean.filter(o => o !== kh.g), t2.g]); g.remove(t2.g); }
  // las anclas con sus rótulos, y si alguno pisa a otro
  const sprites = [];
  for (const a of (media ? A : [])) { const m = ancla(K, a.t, a.p[0], a.p[1], a.y0, a.tipo, { alto: a.alto, poste: a.anillo !== false }); marcas.add(m); sprites.push({ t: a.t, s: m.userData.rotulo }); }
  g.updateMatrixWorld(true);
  const pisa = pisados(sprites);
  // el celular: la vista completa y la de apertura, centrada en la apertura del tablero
  const cel = celular(tem, kh, [quieto, vivo], T.apertura);
  // el marco se suma a la maqueta en el primer cuadro (ver opciones): así no entra en el encuadre de la tarjeta
  const ap = T.apertura, marcoS = marco ? marcoCelular(K, new THREE.Vector3(ap[0] - 10, y(ap[0], ap[1]), ap[1] - 10), cajaCam(raiz)) : null;
  fundir(K, quieto, 0.008);
  raiz.userData.tablero = T;
  const pct = v => Math.round(v * 100) + ' %';
  const vista = `El templo a la vista desde la cámara: ${pct(visto)} con la arboleda de media época${peor !== null ? `; ${pct(peor)} si los doce hoyos fueran árboles grandes` : ''} (rayos desde ${N_PUNTOS} puntos del templo hacia la cámara).`;
  const rot = media ? (pisa.length ? `Rótulos que se pisan: ${pisa.join('; ')}.` : 'Ningún rótulo pisa a otro.') : '';
  const lista = A.map(a => `${a.t.toUpperCase()} en ${xz(a.p)}`).join('; ');
  const motor = ` Aquí: ${lista}; las celdas de la khoai en ${kh ? kh.celdas.map(xz).join(', ') : '-'}; el camino: ${R.camino}; el telón: ${R.telon}.`;
  return { raiz, motor, vista, rot, cel, visto, peor, pisa, marcoS };
}
/* un punto en coordenadas locales de una pieza (sin escala) → el tablero */
function enLocal(o, lx, lz) { const ry = o.rotation.y, s = o.scale ? o.scale.x : 1; return [o.position.x + (lx * Math.cos(ry) + lz * Math.sin(ry)) * s, o.position.z + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * s]; }
function rectLocal(o, x0, x1, z0, z1, s = 1) {
  const pts = [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].map(([a, b]) => enLocal({ position: o.position, rotation: o.rotation, scale: { x: s } }, a / (o.scale ? o.scale.x : 1) * s, b / (o.scale ? o.scale.x : 1) * s));
  return [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1]))];
}
/* cuánto del templo se ve: rayos desde puntos de sus fachadas (la de frente y la del costado que mira la cámara) y de su techo */
const PUNTOS = (() => {
  const l = [], S = MT.sala;
  for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) for (const yy of [0.6, 1.15, 1.7]) l.push([x, yy, S.d / 2 + 0.06]);
  for (const z of [-0.8, 0, 0.8]) for (const yy of [0.8, 1.5]) l.push([S.w / 2 + 0.06, yy, z]);
  for (const x of [-1, 0, 1]) for (const yy of [2.3, 2.9]) l.push([x, yy, 0.62]);
  return l;
})();
const N_PUNTOS = PUNTOS.length;
function temploVisto(tem, bloquean) {
  if (!tem) return 1;
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(); let n = 0;
  tem.updateMatrixWorld(true);
  for (const p of PUNTOS) { v.set(...p).applyMatrix4(tem.matrixWorld); ray.set(v.addScaledVector(DIR, 0.02), DIR); ray.far = 60; if (!ray.intersectObjects(bloquean, true).length) n++; }
  return n / PUNTOS.length;
}
/* los rótulos que se pisan, en el plano de la cámara */
function pisados(sprites) {
  const v = new THREE.Vector3(), R = sprites.map(({ t, s }) => { s.getWorldPosition(v); v.applyMatrix4(CAM.matrixWorldInverse); return { t, x: v.x, y: v.y, w: s.scale.x / 2, h: s.scale.y / 2 }; });
  const out = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (Math.abs(a.x - b.x) < a.w + b.w + 0.03 && Math.abs(a.y - b.y) < a.h + b.h + 0.03) out.push(`«${a.t}» con «${b.t}»`); }
  return out;
}
/* el celular vertical (390 × 844) con la proyección del juego */
function celular(tem, kh, grupos, ap) {
  const sx = (x, z, cx, zoom, u0) => cx + ((x - z) - u0) * 32 * zoom;
  const sy = (x, yy, z, cy, zoom, v0) => cy + ((x + z) - v0) * 16 * zoom - yy * PXY * zoom;
  // la vista completa (⌂): lo más alto de todo
  const cyC = 168 + (844 - 168 - 150) / 2 + 24 * ZM; let ymin = 1e9;
  const bb = new THREE.Box3(), v = new THREE.Vector3();
  for (const grp of grupos) grp.traverse(o => { if (!o.isMesh) return; bb.setFromObject(o); if (bb.isEmpty()) return; for (let i = 0; i < 8; i++) { v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z); ymin = Math.min(ymin, sy(v.x + 10, v.y, v.z + 10, cyC, ZM, 20)); } });
  // la apertura (1,75×): el templo entero o cortado, y cuántos hoyos de la khoai entran
  const cyA = (BANDA[0] + BANDA[1]) / 2, u0 = ap[0] - ap[1], v0 = ap[0] + ap[1];
  let tx0 = 1e9, tx1 = -1e9, ty0 = 1e9, ty1 = -1e9;
  tem.traverse(o => { if (!o.isMesh || o.isInstancedMesh) return; bb.setFromObject(o); if (bb.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z); const X_ = sx(v.x + 10, v.z + 10, 195, ZC, u0), Y_ = sy(v.x + 10, v.y, v.z + 10, cyA, ZC, v0); tx0 = Math.min(tx0, X_); tx1 = Math.max(tx1, X_); ty0 = Math.min(ty0, Y_); ty1 = Math.max(ty1, Y_); } });
  const corte = Math.max(0, -tx0) + Math.max(0, tx1 - 390) + Math.max(0, BANDA[0] - ty0) + Math.max(0, ty1 - BANDA[1]);
  let dentro = 0, ymed = 0;
  if (kh) for (const [x, z] of kh.celdas) { const X_ = sx(x, z, 195, ZC, u0), Y_ = sy(x, 0, z, cyA, ZC, v0); if (X_ > 0 && X_ < 390 && Y_ > BANDA[0] && Y_ < BANDA[1]) dentro++; ymed += Y_ / kh.celdas.length; }
  const tercio = (ymed - BANDA[0]) / (BANDA[1] - BANDA[0]);
  return { ymin, tope: ymin - 168, corte: Math.round(corte), ty0: Math.round(ty0), dentro, tercio,
    texto: `Celular vertical (390 × 844, la cámara del juego): en la vista completa (⌂, zoom ${f1(ZM)}) lo más alto queda ${ymin >= 168 ? `${Math.round(ymin - 168)} px bajo el HUD` : `${Math.round(168 - ymin)} px detrás del HUD (se corta)`}. Al abrir (1,75 ×, zoom ${f1(ZC)}, centrada en ${xz(ap)}; el marco azul): el templo ${corte ? `se corta ${Math.round(corte)} px` : `entra entero (su punta en y = ${Math.round(ty0)})`}; entran ${dentro} de los 12 hoyos, con la khoai en el ${tercio > 0.62 ? 'tercio de abajo' : tercio > 0.45 ? 'medio, algo abajo' : 'medio de arriba'} de la pantalla (a mano del pulgar ${tercio > 0.5 ? 'sí' : 'a medias'}).` };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala de juego: el templo y los árboles a la escala de sus filas (el héroe no se achica) y los edificios un poco menores, con la huella de su etapa 3 marcada en el suelo. Las tres composiciones a media época y, al final, la recomendada tal como se ve a la llegada. Anillos ámbar: los seis saberes; azules: lo demás que se toca; naranja: la khoai del gesto; violeta: el baul del secreto; verde: el depósito de semillas. El marco azul es lo que ve un celular vertical al abrir', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  const animar = M => (t, dt) => { if (M.marcoS && !M.marcoS.parent) M.raiz.add(M.marcoS); animarTodo(M.raiz, t, dt); };
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const marco = !new URLSearchParams(location.search).has('sinmarco');
  const out = ORDEN.map(v => {
    const T = TABLEROS[v], M = maqueta(K, v, 'media', { marco });
    window.__santi = Object.assign(window.__santi || {}, { ['tablero' + v]: { visto: M.visto, peor: M.peor, pisa: M.pisa, cel: M.cel } });
    return { g: M.raiz, pieza: M.raiz, nombre: T.nombre, texto: T.texto, nota: `${T.nota} ${M.vista} ${M.rot} ${M.cel.texto} Costo: ${Math.round(tri(M.raiz) / 1000)} k triángulos.`,
      motor: 'El motor de la época tendría que declarar el templo y la Chhatimtala (no se caminan, salvo la escalinata), la khoai con sus 12 celdas (la querencia de las semillas bajo los árboles grandes), los caminos de tierra roja, el agua del estanque o del río, las anclas de los seis saberes y el sitio de la consejera.' + M.motor,
      reco: v === VARIANTE, anim: animar(M) };
  });
  const L = maqueta(K, VARIANTE, 'llegada', { marco });
  window.__santi.llegada = { visto: L.visto, cel: L.cel };
  out.push({ g: L.raiz, pieza: L.raiz, etq: 'La llegada · ' + VARIANTE, nombre: 'La recomendada a la llegada: la primera vista de la época',
    texto: 'Lo que se ve al cruzar: la tierra roja casi pelada, con poco pasto; el templo de vidrio y la Chhatimtala con sus dos chhatim, y bajo el primero, una sola clase sentada en el suelo con el maestro de frente. La khoai son doce hoyos rojos y vacíos con su estaca; en el telón, las palmeras tal, el carro de bueyes en el camino de Bolpur y el tren. Todo lo demás se planta y se construye.',
    nota: `${L.vista} ${L.cel.texto}`, motor: 'Momento del laboratorio sugerido: «santiniketan» (la llegada).', anim: animar(L) });
  return out;
}
