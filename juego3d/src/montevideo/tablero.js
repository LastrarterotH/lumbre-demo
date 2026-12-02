/* ============================================================
   montevideo/tablero · fila 5 de la hoja: EL TABLERO (docs/era20-plan.md, «El lugar: la llegada, el héroe y el tablero» y
   «El gesto: QUE LLEGUE A TODOS»)
   Las tres composiciones del tablero entero de Montevideo (época id 20: la red y la pandemia, 1995-2020) con las piezas de
   las filas 1 a 4, a media época (hacia 2012), más la recomendada tal como se ve A LA LLEGADA (1995: pocas líneas, casas con
   tele, radio o nada, el niño en el cordón con su laptop) y la misma EN 2020 (la escuela cerrada con su mesa de cuadernillos,
   las ventanas del barrio, una apagándose, la maestra caminando).
   La isla es la de las otras épocas: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la
   esquina de x + z chicas), con su telón detrás de los bordes del fondo: el Río de la Plata ancho como un mar, el Cerro con
   su fortaleza al otro lado de la bahía, el puerto con sus grúas y el cielo amplio.
   EL PALACIO SALVO VA COMO PIEZA DEL TABLERO, no como telón: a escala 1 mide 4,0 × 3,0 y sube a ~4,9 con la aguja; puesto en
   el telón (x + z < 4) su punta se cortaría por arriba en la vista entera del escritorio, así que va sobre la isla, cerca de
   la esquina del fondo, con su plaza delante. Lo que se mide en cada tarjeta dice dónde queda su punta.
   EL BARRIO DEL GESTO (BARRIO, exportado: la disposición que copia el modal #red): doce casas en tres hileras que miran a +z.
   La de atrás tiene la escuela al centro con dos casas a cada lado (A1 A2 · escuela · A3 A4); delante, cruzando la calle,
   dos manzanas de cuatro (B1-B4 a la izquierda y C1-C4 a la derecha), separadas por la calle que baja desde la puerta de la
   escuela. Once líneas (vecinos, hermanos, el grupo de la clase), ninguna se cruza, a lo sumo tres por casa; la casa del
   grupo de la clase es C2; las de la orilla son las cuatro puntas (A1, A4, B1, C4). En A y B el barrio va derecho; en C va
   girado un octavo de vuelta (las hileras de frente a la cámara), con la misma disposición.
   LICENCIAS (del plan): el barrio de doce casas es inventado; el tablero junta lo que está a cuadras (el Salvo, la rambla y
   un barrio de casas bajas). El niño con su laptop llega con el Plan Ceibal (2007), no en 1995 (trío del 2026-12-01).
   ESCALA: la del kit (comun.js): 1 = una baldosa; casa de 0,66 de pared; escuela de 1,12; adulto ~0,9; niño ~0,65.
   Lo que se mide y se escribe en cada tarjeta (como en el MIT): cuánto del Salvo se ve desde la cámara (rayos desde su
   torre, su remate y su fachada); si algún rótulo pisa a otro; lo que ve un celular vertical de 390 × 844 con la proyección
   del juego (la vista completa ⌂ y la de apertura, 1,75 ×, que se dibuja en la tarjeta como un marco azul: si el Salvo entra
   entero, si la escuela y el niño se ven, cuántas de las 12 casas entran y a qué altura); y dónde queda lo más alto en la
   vista entera del escritorio (1440 × 900).
   ============================================================ */
import * as THREE from 'three';
import { MV, TONOS, pon, propia, h3, r2, O, fundir, animarTodo, matRep, textura, rambla, arbol, poste, colgar, gente, LUCES, xo, vereda, casa, escuela, panoSalvo } from './comun.js';
import { salvo, plaza, M as MS } from './salvo.js';
import { casaRed, linea, pulso, visita, emisora, mundo } from './red.js';
import { cibercafe, escuelaCeibal, plazaWifi, bibliotecaWiki, estudioVideo, escuelaCerrada } from './saberes.js';
import { brechner, maestraBarrio, pantallaRemix, datos, hermanosCelular, abuelaRadio } from './gente.js';
import { velero } from '../mit/comun.js';
import { playaRambla, monumentoIemanja, ofrendasIemanja } from './playa.js';
import * as PL from './lugares.js';

const PI = Math.PI, E0 = 2, E1 = 18, FONDO = -0.8, NIVEL = -0.16, LECHO = -0.44;
const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2);
const CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100); CAM.position.copy(DIR).multiplyScalar(40); CAM.lookAt(0, 0, 0); CAM.updateMatrixWorld();
/* la proyección del juego: en el celular vertical (zoom de la vista completa y de apertura) y en el escritorio de 1440 × 900 */
const PXU = 32 * Math.SQRT2, PXY = PXU * Math.cos(PI / 6);
const ZM = Math.min((390 - 20) / (16 * 66), (844 - 168 - 150 - 24) / (16 * 34 + 90)), ZC = Math.min(0.78, ZM * 1.75), BANDA = [168, 694];
const ZD = Math.max(0.5, Math.min((1440 - 80) / (16 * 70), (900 - 230) / (16 * 45))), HUD_D = 56;
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const TONOS_TELON = ['#94bd66', '#8fb862', '#9cc26c', '#92ba64'], TONOS_GRANITO = [MV.granito, MV.granitoD, '#b88e82', MV.granitoL];
const marcoDe = o => { const c = Math.cos(o.ry), s = Math.sin(o.ry); return (lx, lz) => [o.x + lx * c + lz * s, o.z - lx * s + lz * c]; };

/* ============================================================
   EL BARRIO DEL GESTO: la disposición de las 12 casas (el modal #red usa la misma). Marco local: la escuela en el origen,
   el frente de todo a +z. Cada casa: id, posición [x, z] y su conexión en cada momento (laptop, celular, celular
   compartido entre hermanos, tele, radio o nada). Las líneas: quién le pasa a quién.
   ============================================================ */
export const BARRIO = {
  escuela: [0, 0],
  casas: [
    { id: 'A1', p: [-3.05, 0] }, { id: 'A2', p: [-2.05, 0] }, { id: 'A3', p: [2.05, 0] }, { id: 'A4', p: [3.05, 0] },
    { id: 'B1', p: [-4.35, 3] }, { id: 'B2', p: [-3.35, 3] }, { id: 'B3', p: [-2.35, 3] }, { id: 'B4', p: [-1.35, 3] },
    { id: 'C1', p: [1.35, 3] }, { id: 'C2', p: [2.35, 3] }, { id: 'C3', p: [3.35, 3] }, { id: 'C4', p: [4.35, 3] },
  ],
  lineas: [['A1', 'A2'], ['A3', 'A4'], ['A2', 'B3'], ['A3', 'C2'], ['B1', 'B2'], ['B2', 'B3'], ['B3', 'B4'], ['B4', 'C1'], ['C1', 'C2'], ['C2', 'C3'], ['C3', 'C4']],
  grupo: 'C2', orilla: ['A1', 'A4', 'B1', 'C4'],
  conexion: {
    llegada: { A1: 'tele', A2: 'radio', A3: 'tele', A4: 'nada', B1: 'nada', B2: 'tele', B3: 'radio', B4: 'tele', C1: 'tele', C2: 'celular', C3: 'radio', C4: 'nada' },
    media: { A1: 'tele', A2: 'laptop', A3: 'laptop', A4: 'celular', B1: 'nada', B2: 'compartido', B3: 'laptop', B4: 'laptop', C1: 'laptop', C2: 'laptop', C3: 'celular', C4: 'radio' },
    y2020: { A1: 'tele', A2: 'laptop', A3: 'laptop', A4: 'laptop', B1: 'nada', B2: 'compartido', B3: 'laptop', B4: 'laptop', C1: 'laptop', C2: 'laptop', C3: 'celular', C4: 'tele' },
  },
  /* las calles del barrio (marco local): la de la escuela, la del frente y la que baja desde la puerta */
  calles: [{ p: [[-6.6, 1.6], [6.6, 1.6]], w: 1.1 }, { p: [[-6.6, 4.35], [6.6, 4.35]], w: 0.9 }, { p: [[0, 1.6], [0, 4.35]], w: 1.2 }],
  veredas: [{ p: [[-5.4, 0.75], [5.4, 0.75]], w: 0.5 }, { p: [[-5.2, 3.65], [-0.6, 3.65]], w: 0.5 }, { p: [[0.6, 3.65], [5.2, 3.65]], w: 0.5 }],
  /* las manzanas (marco local): el suelo de baldosa bajo cada hilera; detrás, los fondos verdes */
  manzanas: [[-3.65, -0.45, 3.65, 0.5], [-4.95, 2.55, -0.75, 3.4], [0.75, 2.55, 4.95, 3.4]],
  nino: [-0.55, 1.13], puertaEscuela: [0, 1.3],
};
const CASA = Object.fromEntries(BARRIO.casas.map((c, i) => [c.id, i]));
/* lo que corre por cada línea: entre dos laptops, el cable; si hay un celular, el mensaje; si no, a pie (los vecinos) */
const tipoLinea = (a, b) => {
  const red = c => c === 'laptop' ? 2 : (c === 'celular' || c === 'compartido') ? 1 : 0, m = Math.min(red(a), red(b));
  return m === 2 ? 'internet' : m === 1 ? 'celular' : 'visita';
};

const SABER = { 1: '1 · la web en el barrio', 2: '2 · Ceibal: la escuela', 3: '3 · Wikipedia', 4: '4 · Scratch y el remix', 5: '5 · la escuela en casa', 6: '6 · la vuelta' };
export const ANCLAS = ['salvo', 'plaza', 'rambla', 'escuela', 'casas', 'saber1', 'saber2', 'saber3', 'saber4', 'saber5', 'saber6', 'brechner', 'maestra', 'herencia', 'material', 'secreto', 'cierre', 'telon'];

/* ---------- los rótulos y las anclas (los de la fila 5 del MIT) ---------- */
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
function ancla(K, texto, x, z, y, tipo = 'saber', { alto = 1.0, poste: conPoste = true } = {}) {
  const g = new THREE.Group(), [cA, cB, cT] = TIPO_ANCLA[tipo];
  if (conPoste) {
    g.add(anillo(K, x, y, z, cA, 0.4));
    const p = K.malla(K.cilindro(0.022, 0.022, 0.5, 6), cB, { grosor: 0.003 }); p.position.set(x, y + 0.25, z); g.add(p);
  }
  const l = rotulo(texto, { borde: cB, tinta: cT }); l.position.set(x, y + alto, z); g.add(l);
  g.userData.rotulo = l;
  return g;
}

/* ---------- el agua y el relieve ---------- */
export function dPoli(p, x, z) {
  let d = 1e9; const n = p.length;
  for (let i = 0; i < n; i++) {
    const [ax, az] = p[i], [bx, bz] = p[(i + 1) % n], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
export function dentroPoli(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
const distAgua = polis => (x, z) => { let d = -1e9; for (const p of polis) { const b = dPoli(p, x, z); d = Math.max(d, dentroPoli(p, x, z) ? b : -b); } return d; };
export function dLinea(p, x, z) {
  let d = 1e9;
  for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1; const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz)); }
  return d;
}
/* LA COSTA de una rambla: el muro sigue z = c + curva · u² a lo largo de x (eje 'x') o x = c + curva · u² a lo largo de z
   (eje 'z'); lado −1: el río hacia las coordenadas chicas, +1 hacia las grandes. Devuelve el muro (puntos) y el polígono
   del agua, que empieza justo bajo la cara de afuera del muro. */
export function costa({ eje, c, t0, t1, curva = 0, lado }) {
  const n = 24, m = (t0 + t1) / 2, L = (t1 - t0) / 2, f = t => c + curva * Math.pow((t - m) / L, 2), muro = [], borde = [];
  const P = (t, v) => eje === 'x' ? [t, v] : [v, t];
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; muro.push(P(t, f(t))); borde.push(P(t, f(t) + lado * 0.07)); }
  const a = t0 <= 2.1 ? t0 - 30 : t0, b = t1 >= 17.9 ? t1 + 30 : t1, lejos = c + lado * 40;
  const agua = [P(a, f(t0) + lado * 0.07), ...borde, P(b, f(t1) + lado * 0.07), P(b, lejos), P(a, lejos)];
  return { muro, agua, f };
}
function hacerRelieve(T) { const dA = distAgua(T.agua); T.dAgua = dA; return (x, z) => LECHO * sm(-0.04, 0.16, dA(x, z)); }
function zonaDe(T) {
  return (x, z) => {
    for (const c of T.calles) if (dLinea(c.p, x, z) < c.w / 2) return 'calle';
    for (const c of T.veredas || []) if (dLinea(c.p, x, z) < c.w / 2) return 'pav';
    for (const p of T.pav || []) if (dentroPoli(p, x, z)) return 'pav';
    if (x < E0 || z < E0 || x > E1 || z > E1) return 'telon';
    return 'tablero';
  };
}

/* ---------- el suelo: el relieve con colores por zona y su corte en las dos caras que mira la cámara ---------- */
function terreno(K, T) {
  const R = 0.25, { x0, z0 } = T.losa, nx = Math.round((E1 - x0) / R), nz = Math.round((E1 - z0) / R), A = T.alto;
  const H = []; for (let i = 0; i <= nx; i++) { H[i] = []; for (let j = 0; j <= nz; j++) H[i][j] = A(x0 + i * R, z0 + j * R); }
  const pos = [], col = [], c = new THREE.Color(), va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const tono = (x, y, z, ny) => {
    if (ny < 0.8) return veteado(TONOS_GRANITO, x, z, 4);
    const zn = T.zona(x, z);
    if (zn === 'calle') return veteado(TONOS.asfalto, x, z);
    if (zn === 'pav') return veteado(TONOS.vereda, x, z);
    if (zn === 'telon') return veteado(TONOS_TELON, x, z);
    return veteado(TONOS.pasto, x + h3(Math.floor(x * 2), Math.floor(z * 2), 3) * 0.6, z);
  };
  const tri = (p, q, s) => {
    if (Math.max(p[1], q[1], s[1]) < NIVEL - 0.2) return;
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    c.set(tono((p[0] + q[0] + s[0]) / 3, (p[1] + q[1] + s[1]) / 3, (p[2] + q[2] + s[2]) / 3, Math.abs(n.y)));
    for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); col.push(c.r, c.g, c.b); }
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + i * R, z = z0 + j * R, a = [x, H[i][j], z], b = [x, H[i][j + 1], z + R], d = [x + R, H[i + 1][j], z], e = [x + R, H[i + 1][j + 1], z + R];
    tri(a, b, d); tri(b, e, d);
  }
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const P = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [P(pa, ya0), P(pa, Math.max(ya0, ya1)), P(pb, Math.max(yb0, yb1)), P(pa, ya0), P(pb, Math.max(yb0, yb1)), P(pb, yb0)]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  const CAPAS = [[-0.07, 9, MV.pastoD], [-0.24, -0.07, MV.tierra], [-0.46, -0.24, MV.tierraD], [FONDO, -0.46, MV.losaD]];
  for (const enX of [true, false]) {
    const u0 = enX ? z0 : x0, N = Math.round((E1 - u0) / R);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * R, pb = pa + R, ha = enX ? A(E1, pa) : A(pa, E1), hb = enX ? A(E1, pb) : A(pb, E1);
      if (ha < NIVEL || hb < NIVEL) capa(MV.rioD, Math.min(ha, NIVEL), NIVEL, Math.min(hb, NIVEL), NIVEL, pa, pb, enX);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
}
/* EL RÍO DEL TABLERO: el color de león, más quieto que el de la fila 1 para que se lea como agua desde lejos (sin costuras:
   las manchas y las ondas se repiten por los cuatro bordes), con las bandas claras del cielo que se refleja */
export const texRioTab = () => textura('mv-tab-rio', 256, 256, (g, w, h) => {
  g.fillStyle = '#b09670'; g.fillRect(0, 0, w, h);
  const envolver = f => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) f(dx, dy); };
  for (let i = 0; i < 18; i++) { const x = h3(i, 7) * w, y = h3(i, 8) * h, rx = 40 + h3(i, 9) * 50, ry = 8 + h3(i, 5) * 10; g.fillStyle = h3(i, 6) > 0.5 ? 'rgba(196,206,212,0.26)' : 'rgba(140,110,74,0.18)'; envolver((dx, dy) => { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); g.fill(); }); }
  for (let i = 0; i < 170; i++) {
    const x = h3(i, 1) * w, y = h3(i, 2) * h, L = 5 + h3(i, 3) * 12;
    g.strokeStyle = h3(i, 4) > 0.35 ? 'rgba(246,238,220,0.7)' : 'rgba(128,98,64,0.35)'; g.lineWidth = 1.4;
    envolver((dx, dy) => { g.beginPath(); g.moveTo(x + dx, y + dy); g.quadraticCurveTo(x + dx + L / 2, y + dy - 3, x + dx + L, y + dy); g.stroke(); });
  }
}, { repetir: true });
/* el agua color de león: un plano a la altura NIVEL sobre toda la losa (la tierra lo tapa donde no hay agua), que corre */
function aguas(K, T) {
  const { x0, z0 } = T.losa, w = E1 - x0, d = E1 - z0;
  const mat = matRep(K, 'mv-tab-rio', texRioTab(), w / 2.6, d / 2.6);
  const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2)), mat); m.position.set((x0 + E1) / 2, NIVEL, (z0 + E1) / 2); m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => mat.map.offset.set(T.flujo[0] * 0.012 * t, T.flujo[1] * 0.012 * t);
  return m;
}

/* ---------- lo propio del tablero: el telón (el Cerro, el puerto, la ciudad) y los edificios de la rambla ---------- */
/* EL CERRO DE MONTEVIDEO al otro lado de la bahía: la loma ancha y baja, verde con matorrales, y en la cumbre la fortaleza
   (la muralla baja de piedra, sus baluartes y el faro blanco). Simplificado y apretado a escala: alto ~1,25. */
export function cerro(K, { s = 1 } = {}) {
  const g = new THREE.Group();
  const perfil = [[2.3, -0.2], [1.95, 0.12], [1.45, 0.48], [0.95, 0.86], [0.5, 1.1], [0, 1.2]].map(([r, y]) => new THREE.Vector2(r, y));
  const loma = K.malla(propia(new THREE.LatheGeometry(perfil, 18)), '#93ab6a', O(0.003)); loma.scale.set(1, 1, 0.72); g.add(loma);
  for (let i = 0; i < 22; i++) { const a = h3(i, 1) * PI * 2, r = 0.5 + h3(i, 2) * 1.6, y = 1.0 - Math.pow(r / 2.6, 1.6) * 1.1; pon(g, K.malla(K.esfera(0.08 + h3(i, 3) * 0.06, 0.4), i % 3 ? '#6f8f4e' : '#7e9a58', { sinTinta: true }), Math.cos(a) * r, Math.max(0, y), Math.sin(a) * r * 0.72); }
  const f = new THREE.Group(); f.position.y = 1.16; g.add(f);
  pon(f, K.malla(K.caja(0.62, 0.14, 0.42), '#c9bfa8', O(0.0015)), 0, 0.07, 0);
  for (const [x, z] of [[-0.31, -0.21], [0.31, -0.21], [-0.31, 0.21], [0.31, 0.21]]) pon(f, K.malla(K.cilindro(0.07, 0.08, 0.16, 6), '#bdb39c', O(0.0012)), x, 0.08, z);
  pon(f, K.malla(K.caja(0.2, 0.12, 0.16), '#d8d0bc', O(0.001)), 0, 0.2, 0);
  pon(f, K.malla(K.cilindro(0.04, 0.05, 0.3, 8), '#f2efe6', O(0.0012)), 0.12, 0.3, 0);
  pon(f, K.malla(K.cilindro(0.05, 0.05, 0.05, 8), '#c8402e', O(0.0008)), 0.12, 0.47, 0);
  g.scale.setScalar(s);
  return g;
}
/* EL PUERTO: el muelle de hormigón con sus contenedores, dos grúas de pórtico (los brazos sobre el agua) y un carguero
   amarrado. A lo largo de x, el agua hacia +z. */
export function puerto(K, { L = 4 } = {}) {
  const g = new THREE.Group(), y0 = NIVEL + 0.02;
  pon(g, K.malla(K.caja(L, 0.2, 0.9), '#a7a39b', O(0.002)), 0, y0 - 0.06, 0);
  for (let i = 0; i < 9; i++) { const x = -L / 2 + 0.35 + (i % 5) * 0.32, z = i < 5 ? -0.2 : -0.02, cols = ['#b5523a', '#3f6e8c', '#c8963e', '#5e7d4e', '#8a8f94']; pon(g, K.malla(K.caja(0.28, 0.13, 0.12), cols[(i * 3) % 5], O(0.0008)), x, y0 + 0.1 + (i % 2 ? 0.13 : 0), z); }
  for (const x of [0.6, 1.4]) {
    const gr = new THREE.Group(); gr.position.set(x - L / 2 + 1.6, y0 + 0.04, 0.1); g.add(gr);
    for (const [dx, dz] of [[-0.12, -0.18], [0.12, -0.18], [-0.12, 0.18], [0.12, 0.18]]) pon(gr, K.malla(K.caja(0.03, 0.7, 0.03), '#c86a3a', O(0.0008)), dx, 0.35, dz);
    pon(gr, K.malla(K.caja(0.3, 0.06, 0.42), '#c86a3a', O(0.0008)), 0, 0.72, 0);
    pon(gr, K.malla(K.caja(0.05, 0.05, 1.05), '#c86a3a', O(0.0008)), 0, 0.78, 0.4);
    pon(gr, K.malla(K.caja(0.14, 0.1, 0.12), '#e8e2d4', O(0.0008)), 0, 0.82, -0.05);
  }
  // el carguero
  const b = new THREE.Group(); b.position.set(L * 0.12, NIVEL, 0.85); g.add(b);
  pon(b, K.malla(K.caja(2.0, 0.2, 0.42), '#3b4652', O(0.0015)), 0, 0.06, 0);
  pon(b, K.malla(K.caja(2.0, 0.05, 0.43), '#9a3a2e', { sinTinta: true }), 0, -0.02, 0);
  pon(b, K.malla(K.caja(0.36, 0.28, 0.34), '#ece8de', O(0.0012)), -0.72, 0.3, 0);
  pon(b, K.malla(K.caja(0.08, 0.14, 0.08), '#c8402e', O(0.0008)), -0.78, 0.5, 0);
  for (let i = 0; i < 5; i++) pon(b, K.malla(K.caja(0.22, 0.12, 0.32), ['#b5523a', '#3f6e8c', '#c8963e', '#5e7d4e', '#8a8f94'][i], O(0.0008)), -0.35 + i * 0.25, 0.22, 0);
  return g;
}
/* UN EDIFICIO DE LA RAMBLA: el bloque de apartamentos de 1950-1970, claro, con sus balcones corridos (mira a +z) */
export function edificio(K, { w = 1.1, d = 0.9, h = 1.5, semilla = 1 } = {}) {
  const g = new THREE.Group(), col = ['#ebe3d0', '#e6dcc6', '#f0ebe0', '#ddd3bd'][semilla % 4], pisos = Math.round(h / 0.17);
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), col, O(0.0022)), 0, h / 2, 0);
  const pz = panoSalvo(K, w - 0.06, h - 0.12, { pisos, semilla, pil: 2, balcon: true }); pz.position.set(0, 0.06, d / 2 + 0.004); g.add(pz);
  const px = panoSalvo(K, d - 0.06, h - 0.12, { pisos, semilla: semilla + 3, pil: 2, balcon: false }); px.position.set(w / 2 + 0.004, 0.06, 0); px.rotation.y = PI / 2; g.add(px);
  pon(g, K.malla(K.caja(r2(w + 0.03), 0.04, r2(d + 0.03)), MV.pretil, O(0.001)), 0, h + 0.02, 0);
  pon(g, K.malla(K.caja(0.3, 0.14, 0.24), MV.azotea, O(0.001)), -w * 0.2, h + 0.09, -d * 0.1);
  return g;
}
/* el bote de pesca del río: el casco con su cabina chica (navega a lo largo de x) */
export function bote(K, { vel = 0.12, L = 6, semilla = 1 } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  pon(b, K.malla(K.caja(0.42, 0.08, 0.16), ['#e8e2d4', '#3f6e8c', '#c8643a'][semilla % 3], O(0.001)), 0, 0.03, 0);
  pon(b, K.malla(K.caja(0.12, 0.09, 0.1), '#f4f0e6', O(0.0008)), -0.06, 0.11, 0);
  const off = h3(semilla, 4) * L;
  g.userData.x0 = 0; g.userData.animar = t => { g.position.x = g.userData.x0 + ((t * vel + off) % L) - L / 2; b.rotation.z = Math.sin(t * 1.1 + semilla) * 0.05; };
  return g;
}

/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara su losa (hasta dónde llega el telón), sus ramblas (la costa con su agua), las calles y veredas fuera
   del barrio, dónde va el barrio (el origen y el giro de su marco), la apertura del celular, y arma(K, X, fase) pone las
   piezas ('media': hacia 2012; 'llegada': 1995; 'y2020': marzo de 2020).
   ============================================================ */
export const TABLEROS = {
  /* A · el barrio en primer plano con la escuela al centro; al fondo la rambla, el río y el Salvo recortado contra el cielo */
  A: {
    nombre: 'El barrio en primer plano, la escuela al centro; al fondo la rambla, el río y el Salvo',
    texto: 'El barrio ocupa la mitad de abajo: la escuela al centro de su hilera, con dos casas a cada lado, y delante, cruzando la calle, las dos manzanas de cuatro casas, partidas por la calle que baja desde la puerta de la escuela; el niño con su laptop, en el cordón. Detrás del barrio, una avenida con la biblioteca, la plaza con wifi y la casa que será estudio. Al fondo, en la esquina, el Palacio Salvo sobre su plaza, y la rambla que da la vuelta por los dos bordes del fondo con su muro de granito, sus faroles y la fila de edificios; detrás, el río color de león, el Cerro con su fortaleza al otro lado del agua y el puerto con sus grúas.',
    losa: { x0: -3.4, z0: -3.4 }, flujo: [1, 0.4],
    ramblas: [{ eje: 'z', c: 2.55, t0: 2.0, t1: 18, curva: 0.3, lado: -1, faroles: 6, bancos: 3 }, { eje: 'x', c: 2.55, t0: 2.0, t1: 18, curva: 0.3, lado: -1, faroles: 6, bancos: 2 }],
    playa: true,   // la playa de la rambla de la izquierda (playa.js): el muro se abre en L.PLAYA.escalera
    barrio: { x: 10.4, z: 11.55, ry: 0 },
    calles: [{ p: [[3.5, 3.0], [3.5, 18]], w: 0.5 }, { p: [[9.0, 3.5], [18, 3.5]], w: 0.5 }, { p: [[8.7, 9.25], [18, 9.25]], w: 0.8 }],
    veredas: [], pav: [],
    apertura: [7.6, 9.6],
    arma(K, X, fase) {
      const media = fase === 'media', y20 = fase === 'y2020';
      X.salvo(6.6, 5.15, 0);
      X.plaza(6.6, 7.9, 0, { w: 3.9, d: 1.8 });
      X.cerro(-2.6, 8.0, 0.4, 1.1);
      X.puerto(12.6, -1.4, 0, 4.4);
      X.botes([[-1.0, 13.0, 'z'], [-0.2, 5.0, 'z'], [6.0, 0.4, 'x']]);
      [[10.6, 4.55, 1.5, 1], [12.0, 4.6, 1.9, 2], [13.4, 4.55, 1.35, 3], [14.8, 4.6, 1.7, 4], [16.3, 4.55, 1.45, 5]].forEach(([x, z, h, s]) => X.edificio(x, z, h, s));
      // la avenida detrás del barrio: la biblioteca, la casa que será estudio, la plaza con wifi
      X.saber(3, bibliotecaWiki, 9.6, 7.35, 0, { etapa: media ? 2 : y20 ? 3 : 0 });
      X.estudio(12.1, 7.4, 0, fase);
      X.saber(4, plazaWifi, 15.3, 7.1, 0, { etapa: media ? 2 : y20 ? 3 : 0 });
      if (media) X.herencia(15.75, 7.35, -0.4);
      X.barrio(fase);
      X.casaOrilla(4.6, 17.15, 0);
      X.secreto(PL.SECRETO.x, PL.SECRETO.y, { playa: true });
      if (y20) X.emisora(16.9, 11.0);
      X.material(media ? [[11.3, 12.9], [16.2, 15.1], [14.6, 7.9]] : y20 ? [[11.3, 12.9]] : [[16.2, 15.1]], fase);
      [[17.4, 10.2, 'platano'], [17.4, 11.8, 'paraiso'], [17.4, 13.3, 'platano'], [17.4, 6.4, 'paraiso'], [4.3, 9.2, 'platano'], [4.4, 10.8, 'paraiso'], [4.3, 12.4, 'platano'], [4.4, 14.0, 'paraiso'], [4.2, 15.6, 'jacaranda'], [4.2, 7.6, 'ceibo'], [7.4, 17.4, 'platano'], [12.5, 17.5, 'ceibo'], [16.6, 17.4, 'platano'], [17.4, 16.4, 'paraiso']].forEach(([x, z, e], i) => X.arbol(e, 0.85, x, z, 60 + i));
      return {
        camino: 'la rambla corre por los dos bordes del fondo (x ≈ 3,5 y z ≈ 3,5); la avenida de los saberes cruza por z ≈ 9,25; en el barrio, la calle de la escuela, la del frente y la que baja desde la puerta de la escuela',
        telon: 'detrás de los dos bordes del fondo, el muro de la rambla y el Río de la Plata; al otro lado del agua, a la izquierda, el Cerro con su fortaleza; detrás del borde de la derecha, el puerto con sus grúas y un carguero; botes en el río',
      };
    },
    nota: 'La más legible para el gesto: el barrio entero queda abajo, a mano del pulgar, y la escuela en su centro, con el niño a la vista; las líneas se leen sobre el asfalto y nada alto tapa las casas. El Salvo manda desde el fondo con el río detrás, como en las fotos desde la bahía. El costo: el Salvo mira de costado (hacia abajo a la izquierda) y no a la cámara; la rambla queda lejos y chica, detrás de la plaza y los edificios.',
  },
  /* B · la rambla y el río al frente (abajo), el barrio subiendo detrás y el Salvo arriba al fondo */
  B: {
    nombre: 'La rambla y el río al frente, el barrio subiendo detrás y el Salvo arriba al fondo',
    texto: 'Como se ve Montevideo desde el agua: la rambla corre por el borde del frente con su muro de granito, sus faroles, sus bancos y la gente caminando, y dobla por el borde de la izquierda, donde se abre la bahía con el Cerro y su fortaleza al otro lado. Detrás de la rambla, la calle de la costa y el barrio: las dos manzanas de cuatro casas y, más atrás, la escuela con sus cuatro casas vecinas. Arriba, en la esquina del fondo, el Palacio Salvo de frente a la cámara, sobre su plaza; a su derecha, la biblioteca, la casa que será estudio y la plaza con wifi.',
    losa: { x0: -3.4, z0: -0.6 }, flujo: [1, 0], aguaExtra: [[[-30, 15.1], [2.6, 15.1], [2.6, 40], [-30, 40]]],
    ramblas: [{ eje: 'x', c: 15.25, t0: 2.45, t1: 18, curva: -0.25, lado: 1, faroles: 7, bancos: 4 }, { eje: 'z', c: 2.55, t0: 2.0, t1: 15.3, curva: 0.2, lado: -1, faroles: 5, bancos: 2 }],
    barrio: { x: 10.2, z: 8.85, ry: 0 },
    calles: [{ p: [[3.4, 14.25], [18, 14.25]], w: 0.62 }, { p: [[3.45, 2.0], [3.45, 14.25]], w: 0.5 }, { p: [[8.6, 5.6], [18, 5.6]], w: 0.6 }],
    veredas: [], pav: [],
    apertura: [8.6, 9.0],
    arma(K, X, fase) {
      const media = fase === 'media', y20 = fase === 'y2020';
      X.salvo(5.85, 4.95, PI / 4);
      X.plaza(7.58, 6.68, PI / 4, { w: 3.0, d: 1.5 });
      X.cerro(-2.5, 10.5, 0.2, 1.15);
      X.puerto(-1.2, 4.2, PI / 2, 3.6);
      X.botes([[6.0, 16.6, 'x'], [12.0, 17.4, 'x'], [-0.8, 14.0, 'z']]);
      X.ciudad([[3.0, 0.7], [4.0, 0.7], [5.0, 0.7], [9.0, 0.7], [10.0, 0.7], [11.0, 0.7], [12.0, 0.7], [13.0, 0.7], [14.0, 0.7], [15.0, 0.7], [16.0, 0.7], [17.0, 0.7]], 0);
      X.saber(3, bibliotecaWiki, 10.6, 4.3, 0, { etapa: media ? 2 : y20 ? 3 : 0 });
      X.estudio(13.0, 4.35, 0, fase);
      X.saber(4, plazaWifi, 15.8, 4.1, 0, { etapa: media ? 2 : y20 ? 3 : 0 });
      if (media) X.herencia(16.25, 4.35, -0.4);
      X.barrio(fase);
      X.paseantes([[5.0, 14.85, 'madre', 'andar', 1.5], [5.3, 15.0, 'ninaCasa', 'andar', 1.5], [9.6, 14.9, 'abuelo', 'quieto', 0.1], [13.4, 14.85, 'padre', 'andar', -1.6]], fase);
      X.casaOrilla(17.1, 7.2, PI / 2);
      X.secreto(1.9, 10.0);
      if (y20) X.emisora(17.0, 10.4);
      X.material(media ? [[11.6, 10.25], [7.0, 13.6], [15.1, 4.9]] : y20 ? [[11.6, 10.25]] : [[16.1, 13.4]], fase);
      [[8.9, 2.6, 'platano'], [17.4, 2.6, 'paraiso'], [17.4, 6.9, 'platano'], [17.4, 8.6, 'paraiso'], [17.4, 10.2, 'platano'], [3.95, 7.2, 'platano'], [3.95, 8.8, 'ceibo'], [3.95, 10.4, 'paraiso'], [3.9, 12.0, 'platano'], [3.9, 13.4, 'jacaranda'], [17.4, 12.6, 'platano'], [12.0, 2.6, 'platano'], [14.6, 2.6, 'paraiso']].forEach(([x, z, e], i) => X.arbol(e, 0.85, x, z, 60 + i));
      return {
        camino: 'la rambla corre por el borde del frente (z ≈ 14,6) y dobla por la izquierda (x ≈ 3,2); la calle de la costa pasa delante del barrio (z ≈ 14,25); la de los saberes, detrás (z ≈ 5,6)',
        telon: 'delante del borde del frente y a la izquierda, el Río de la Plata; en la bahía de la izquierda, el puerto con sus grúas y, al otro lado del agua, el Cerro con su fortaleza; detrás del borde de la derecha, la ciudad',
      };
    },
    nota: 'La más reconocible de un vistazo: el agua con la rambla abajo, la gente caminando junto al muro y el Salvo de frente en lo alto, como en una postal. El costo: lo del gesto queda en el medio y no abajo (abajo está la rambla); la escuela queda detrás de las manzanas y el niño del cordón se ve más chico; el agua del frente es una franja angosta y la mitad del fondo, a la derecha, queda floja (los saberes chicos y lejos).',
  },
  /* C · en diagonal: la avenida del Salvo y la plaza (arriba) al barrio y la escuela (abajo) */
  C: {
    nombre: 'En diagonal: la avenida baja del Salvo y su plaza (arriba) a la escuela y el barrio (abajo)',
    texto: 'Un eje parte el tablero de arriba abajo: el Palacio Salvo de frente a la cámara en la esquina del fondo, su plaza, la avenida que baja y, al final, la escuela; delante de la escuela, el niño con su laptop en el cordón, y a los dos lados las doce casas, con las hileras de frente a la cámara. A la izquierda de la avenida, la biblioteca y la casa que será estudio; a la derecha, la plaza con wifi. La rambla corre por el borde del fondo de la derecha con su muro y sus edificios, y el río se abre detrás, con el puerto y el Cerro al otro lado del agua; por la izquierda, la ciudad.',
    losa: { x0: -0.6, z0: -3.4 }, flujo: [1, 0],
    ramblas: [{ eje: 'x', c: 2.5, t0: 2.0, t1: 18, curva: 0.28, lado: -1, faroles: 6, bancos: 2 }],
    barrio: { x: 11.15, z: 11.15, ry: PI / 4 },
    calles: [{ p: [[8.25, 8.25], [10.6, 10.6]], w: 1.0 }, { p: [[9.0, 3.45], [18, 3.45]], w: 0.5 }],
    veredas: [], pav: [],
    apertura: [9.6, 9.6],
    arma(K, X, fase) {
      const media = fase === 'media', y20 = fase === 'y2020';
      X.salvo(6.0, 6.0, PI / 4);
      X.plaza(7.73, 7.73, PI / 4, { w: 3.0, d: 1.5 });
      X.cerro(8.0, -2.9, -0.3, 1.1);
      X.puerto(15.0, -1.0, 0, 4.0);
      X.botes([[4.0, 0.6, 'x'], [11.0, -0.6, 'x']]);
      [[10.6, 4.55, 1.4, 1], [12.0, 4.6, 1.8, 2], [13.4, 4.55, 1.3, 3], [14.8, 4.6, 1.6, 4], [16.3, 4.55, 1.4, 5]].forEach(([x, z, h, s]) => X.edificio(x, z, h, s));
      X.ciudad(Array.from({ length: 14 }, (_, i) => [0.9, 3.0 + i * 1.0]), PI / 2);
      X.saber(3, bibliotecaWiki, 5.9, 10.6, PI / 4, { etapa: media ? 2 : y20 ? 3 : 0 });
      X.estudio(4.1, 12.5, PI / 4, fase);
      X.saber(4, plazaWifi, 11.2, 6.6, PI / 4, { etapa: media ? 2 : y20 ? 3 : 0 });
      if (media) X.herencia(11.6, 6.9, PI / 4 - 0.3);
      X.barrio(fase);
      X.casaOrilla(5.1, 16.9, PI / 4);
      X.secreto(10.0, 1.9);
      if (y20) X.emisora(16.9, 7.0);
      X.material(media ? [[13.05, 13.05], [16.9, 15.2], [9.2, 6.9]] : y20 ? [[13.05, 13.05]] : [[16.9, 15.2]], fase);
      [[9.6, 3.4, 'platano'], [3.4, 9.0, 'platano'], [7.6, 9.9, 'platano'], [9.9, 7.6, 'platano'], [3.4, 15.4, 'paraiso'], [7.6, 17.3, 'jacaranda'], [17.4, 8.6, 'platano'], [17.3, 12.8, 'paraiso'], [14.0, 17.2, 'ceibo'], [17.3, 17.2, 'platano']].forEach(([x, z, e], i) => X.arbol(e, 0.85, x, z, 60 + i));
      return {
        camino: 'la avenida baja en diagonal desde la plaza del Salvo (8,3; 8,3) hasta la espalda de la escuela (10,6; 10,6); la rambla corre por el borde del fondo de la derecha (z ≈ 3,5); en el barrio, las calles giradas con él',
        telon: 'detrás del borde del fondo de la derecha, el muro de la rambla y el Río de la Plata con el puerto y, al otro lado, el Cerro con su fortaleza; detrás del borde de la izquierda, la ciudad de casas bajas',
      };
    },
    nota: 'La más ceremonial: un solo eje del Salvo a la escuela, el Salvo y las hileras de frente a la cámara, la escuela al final de la avenida y el niño justo debajo, en el centro de la pantalla. El costo: el barrio girado deja triángulos vacíos en las esquinas de la isla; la rambla y el río quedan detrás del Salvo, a un costado y más chicos; y el cibercafé de la esquina queda pegado al borde de la derecha.',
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
function cajaCam(o) {
  o.updateMatrixWorld(true);
  const v = new THREE.Vector3(), min = new THREE.Vector2(1e9, 1e9), max = new THREE.Vector2(-1e9, -1e9);
  o.traverse(h => {
    if (!h.isMesh || h.isInstancedMesh || !h.geometry) return; if (!h.geometry.boundingBox) h.geometry.computeBoundingBox(); const lb = h.geometry.boundingBox; if (lb.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(h.matrixWorld).applyMatrix4(CAM.matrixWorldInverse); min.x = Math.min(min.x, v.x); min.y = Math.min(min.y, v.y); max.x = Math.max(max.x, v.x); max.y = Math.max(max.y, v.y); }
  });
  return { min, max };
}
function enLocal(o, lx, lz) { const ry = o.rotation.y; return [o.position.x + lx * Math.cos(ry) + lz * Math.sin(ry), o.position.z - lx * Math.sin(ry) + lz * Math.cos(ry)]; }
function cajaPropia(p) { const pa = p.parent; if (pa) pa.remove(p); p.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(p); if (pa) pa.add(p); return b; }

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE, fase = 'media', { marco = true } = {}) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), vivo = new THREE.Group(), marcas = new THREE.Group(); vivo.userData.vivo = true; g.add(quieto, vivo, marcas);
  const media = fase === 'media', llegada = fase === 'llegada', y20 = fase === 'y2020';
  // la costa, el barrio y sus calles, antes del relieve
  const costas = T.ramblas.map(costa), LB = marcoDe(T.barrio);
  T.agua = [...costas.map(c => c.agua), ...(T.aguaExtra || [])];
  T.calles = [...(T.calles || []).filter(c => !c.barrio), ...BARRIO.calles.map(c => ({ p: c.p.map(q => LB(...q)), w: c.w, barrio: true }))];
  T.veredas = BARRIO.veredas.map(c => ({ p: c.p.map(q => LB(...q)), w: c.w }));
  T.pav = BARRIO.manzanas.map(([a, b, c, d]) => [LB(a, b), LB(c, b), LB(c, d), LB(a, d)]);
  T.alto = hacerRelieve(T); T.zona = zonaDe(T);
  quieto.add(terreno(K, T));
  vivo.add(aguas(K, T));
  const bloquean = [], A = [], casasPos = [];
  let heroe = null, esc = null, ninoP = null, anim = null;
  const add = (o, x, z, ry = 0, s = 1, { vive = false, bloquea = true, y = 0 } = {}) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); (vive ? vivo : quieto).add(o); if (bloquea) bloquean.push(o); return o; };
  // las ramblas con su muro
  T.ramblas.forEach((r, i) => {
    const L = r.t1 - r.t0, m = (r.t0 + r.t1) / 2;
    const o = rambla(K, { L, ancho: 0.7, curva: r.curva, z0: r.c, x0: r.eje === 'x' ? m : -m, lado: r.lado, alto: 0.18, faroles: r.faroles, bancos: r.bancos, huecos: T.playa && i === 0 ? [-PL.PLAYA.escalera] : [] });
    if (r.eje === 'z') o.rotation.y = PI / 2;
    quieto.add(o);
    if (i === 0) { const t = r.t0 + L * (r.eje === 'x' ? 0.62 : 0.55), [x, z] = r.eje === 'x' ? [t, costas[i].f(t)] : [costas[i].f(t), t]; A.push({ t: 'la rambla y el río', p: [x - (r.eje === 'z' ? r.lado * 0.35 : 0), z - (r.eje === 'x' ? r.lado * 0.35 : 0)], tipo: 'toca', alto: 0.95, y0: 0, anillo: false, clave: 'rambla' }); }
  });
  /* el halo de una línea: un tubo de luz más grueso que el cable, para que la red se lea desde la vista entera */
  const halo = (pts, tipo) => {
    const curva = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(q[0], q[1], q[2])));
    const m = new THREE.Mesh(propia(new THREE.TubeGeometry(curva, 28, tipo === 'internet' ? 0.034 : 0.024, 6)), new THREE.MeshBasicMaterial({ color: tipo === 'internet' ? '#4f9cff' : '#9fd6ff', transparent: true, opacity: tipo === 'internet' ? 0.72 : 0.55, depthWrite: false }));
    m.userData.propia = true; return m;
  };
  const X = {
    /* EL PALACIO SALVO: la pieza héroe, a escala 1 (4,0 × 3,0, alto ~4,9) */
    salvo: (x, z, ry) => {
      heroe = salvo(K, { etapa: y20 ? 3 : media ? 2 : 1 }); add(heroe, x, z, ry);
      const [ax, az] = enLocal(heroe, 0, MS.base.d / 2 + 0.55);
      A.push({ t: 'el Palacio Salvo', p: [ax, az], tipo: 'toca', alto: Math.min(5.3, heroe.userData.alto + 0.4), y0: 0, anillo: false, clave: 'salvo' });
    },
    plaza: (x, z, ry, op) => { const p = plaza(K, { ...op, semilla: 3 }); add(p, x, z, ry, 1, { bloquea: false, y: 0.012 }); A.push({ t: 'la plaza', p: [x, z], tipo: 'toca', alto: 0, y0: 0, sinRotulo: true, clave: 'plaza' }); },
    cerro: (x, z, ry, s) => add(cerro(K, { s }), x, z, ry, 1, { bloquea: false, y: NIVEL }),
    puerto: (x, z, ry, L) => add(puerto(K, { L }), x, z, ry, 1, { bloquea: false }),
    botes: lista => lista.forEach(([x, z, eje], i) => { const h = new THREE.Group(); h.position.set(x, NIVEL + 0.02, z); h.rotation.y = eje === 'x' ? 0 : PI / 2; const b = i === 1 ? velero(K, { s: 0.9, semilla: i + 2, vel: 0.1, L: 3 }) : bote(K, { vel: 0.1, L: 3, semilla: i }); if (b.userData.x0 === undefined) b.userData.x0 = 0; h.add(b); vivo.add(h); }),
    edificio: (x, z, h, s) => add(edificio(K, { h, semilla: s }), x, z, 0),
    ciudad: (lista, ry) => lista.forEach(([x, z], i) => { const c = casa(K, { w: 0.95, d: 0.8, pisos: h3(i, 4) > 0.6 ? 2 : 1, semilla: i + 3, ventana: 'apagada', puerta: i % 2 ? 'der' : 'izq' }); add(c, x, z, ry, 1, { bloquea: false }); }),
    arbol: (e, s, x, z, sem) => { const a = arbol(K, s * (0.9 + h3(sem, 3) * 0.2), sem, { especie: e }); add(a, x, z, 0, 1, { bloquea: x > E0 && z > E0 }); },
    /* un edificio de los saberes (saberes.js), con su ancla al frente; etapa 0: todavía no está (solo el ancla) */
    saber: (n, fn, x, z, ry, op) => {
      if (!op.etapa) { A.push({ t: SABER[n], p: [x, z], tipo: 'saber', alto: 0.85, y0: 0, clave: 'saber' + n }); return null; }
      const p = fn(K, op), b = cajaPropia(p), plano = fn === plazaWifi;
      add(p, x, z, ry, 1, { vive: true, y: plano ? 0.012 : 0 });
      A.push({ t: SABER[n], p: enLocal(p, (b.min.x + b.max.x) / 2, Math.min(b.max.z, 0.9) + 0.25), tipo: 'saber', alto: Math.max(0.7, b.max.y) + 0.35, y0: 0, clave: 'saber' + n });
      return p;
    },
    /* el saber 5: hasta 2020 es una casa de dos plantas como las otras; en 2020, el estudio con su luz de aro */
    estudio: (x, z, ry, f) => {
      if (f === 'y2020') return X.saber(5, estudioVideo, x, z, ry, { etapa: 2 });
      add(casa(K, { w: 1.05, d: 0.85, pisos: 2, color: '#e2b5b8', conexion: 'nada', ventana: 'apagada', semilla: 2, conTanque: true }), x, z, ry);
      A.push({ t: SABER[5], p: [x + Math.sin(ry) * 0.75, z + Math.cos(ry) * 0.75], tipo: 'saber', alto: 1.75, y0: 0, clave: 'saber5' });
    },
    herencia: (x, z, ry) => {
      const m = new THREE.Group(); pon(m, K.malla(K.caja(0.36, 0.03, 0.26), '#b8956a', O(0.001)), 0, 0.3, 0);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(m, K.malla(K.caja(0.025, 0.3, 0.025), '#8a6a44', { sinTinta: true }), sx * 0.15, 0.15, sz * 0.1);
      const l = pantallaRemix(K, { s: 2.0 }); l.position.set(0, 0.315, 0); m.add(l);
      add(m, x, z, ry, 1, { vive: true, y: 0.012 });
      A.push({ t: 'la herencia: el remix', p: [x, z], tipo: 'toca', alto: 1.15, y0: 0, clave: 'herencia' });
    },
    /* EL BARRIO: las 12 casas, la escuela, sus líneas, el envío que corre, el niño en el cordón y la gente */
    barrio: f => {
      const ry = T.barrio.ry, CON = BARRIO.conexion[f === 'llegada' ? 'llegada' : f === 'y2020' ? 'y2020' : 'media'];
      const VEN = f === 'y2020' ? { B1: 'apagandose' } : {};
      // la escuela con su vereda alta
      const [ex, ez] = LB(0, 0);
      esc = f === 'llegada' ? escuela(K, { antena: false, abierta: true, semilla: 3 }) : f === 'y2020' ? escuelaCerrada(K, { fila: true }) : escuelaCeibal(K, { etapa: 2 });
      add(esc, ex, ez, ry);
      const [vx, vz] = LB(0, 0.77); add(vereda(K, 2.7, 0.5, 0, 0, { alto: 0.06 }), vx, vz, ry, 1, { bloquea: false });
      A.push({ t: SABER[2], p: LB(0.95, 1.05), tipo: 'saber', alto: 1.9, y0: 0, clave: 'escuela' });
      // las casas
      const casas = BARRIO.casas.map((c, i) => {
        const con = CON[c.id], h = casaRed(K, { conexion: con === 'compartido' ? 'celular' : con, compartido: con === 'compartido', ventana: VEN[c.id] || 'encendida', etapa: f === 'y2020' ? 3 : 2, semilla: i + 2, pisos: [1, 4, 7, 9].includes(i) ? 2 : 1, puerta: i % 2 ? 'der' : 'izq', jardin: false });
        const [x, z] = LB(...c.p); add(h, x, z, ry, 1, { vive: true });
        const pu = mundo([x, 0, z], ry, [h.userData.puerta[0], 0, h.userData.puerta[1] + 0.05]);
        marcas.add(anillo(K, pu[0], 0.005, pu[2], TIPO_ANCLA.gesto[0], 0.2)); casasPos.push({ id: c.id, p: [pu[0], pu[2]], con });
        return h;
      });
      const W = (i, a) => mundo(casas[i].position.toArray(), ry, a);
      const az = i => W(i, casas[i].userData.azotea), te = i => W(i, casas[i].userData.techo), pu = i => W(i, [casas[i].userData.puerta[0], 0.02, casas[i].userData.puerta[1]]);
      // las líneas (a la llegada, pocas: los vecinos que se pasan las cosas a pie)
      const lineas = {};
      const lista = f === 'llegada' ? [['A1', 'A2'], ['B3', 'B4'], ['C2', 'C3']] : BARRIO.lineas;
      for (const [a, b] of lista) {
        const ia = CASA[a], ib = CASA[b], tipo = tipoLinea(CON[a], CON[b]);
        const l = tipo === 'internet' ? linea(K, az(ia), az(ib), 'internet', { flecha: 0.09 }) : tipo === 'celular' ? linea(K, te(ia), te(ib), 'celular') : linea(K, pu(ia), pu(ib), 'visita');
        vivo.add(l); if (tipo !== 'visita') vivo.add(halo(l.userData.camino, tipo));
        lineas[a + b] = l; lineas[b + a] = { userData: { camino: [...l.userData.camino].reverse() } };
      }
      // el envío que corre: la lucecita por el cable (A3 → C2 → C1 → B4) y el sobre por el mensaje (B3 → B2)
      if (f !== 'llegada') {
        const cam = ['A3C2', 'C2C1', 'C1B4'].flatMap(k => lineas[k].userData.camino);
        vivo.add(pulso(K, cam, { forma: 'luz', vel: 0.75 }));
        if (lineas.B3B2) vivo.add(pulso(K, lineas.B3B2.userData.camino, { forma: 'sobre', vel: 0.45 }));
      }
      if (f === 'y2020') {   // la tele y la radio también llevan la lección (desde el saber 5)
        X.ola = [CASA.A1, CASA.C4].map(i => te(i));
        // la maestra camina hacia la casa de la orilla (B1), con tapabocas y algo cansada
        const ruta = [[0, 1.3], [0, 1.6], [-0.6, 1.6], [-0.6, 4.35], [-4.2, 4.35], [-4.55, 3.6]].map(q => LB(...q));
        const vi = visita(K, ruta, { tapabocas: true, cansancio: 0.55, espera: 4, vel: 0.5 }); vivo.add(vi); bloquean.push(vi);
        A.push({ t: 'la maestra del barrio', p: LB(-2.6, 4.35), tipo: 'toca', alto: 1.25, y0: 0, clave: 'maestra' });
      }
      A.push({ t: 'las 12 casas: que llegue a todos', p: LB(-2.85, 2.05), tipo: 'gesto', alto: 1.3, y0: 0, anillo: false, clave: 'casas' });
      // el niño en el cordón con su laptop (desde Ceibal; no en 2020: la escuela está cerrada)
      if (f !== 'y2020') {
        const [nx, nz] = LB(...BARRIO.nino), r = ry + 0.3;
        if (f !== 'llegada') {   // el niño con su XO llega con el Plan Ceibal (trío del 2026-12-01): en 1995 la vereda está vacía
          const n = gente(K, 0, 0, 0, { tipo: 'nino', semilla: 1, pose: 'sentado', e: { asiento: 0.06 } }); add(n, nx, nz, r, 1, { vive: true });
          const lp = xo(K, { s: 1.5, abierta: 1.95 }); add(lp, nx + Math.sin(r) * 0.12, nz + Math.cos(r) * 0.12, r + PI, 1, { vive: true, y: 0.15 });
        }
        ninoP = [nx, nz];
        A.push({ t: 'el cierre: la pregunta', p: LB(BARRIO.nino[0] - 0.25, BARRIO.nino[1] + 0.35), tipo: 'toca', alto: f === 'llegada' ? 0 : 0.95, y0: 0, sinRotulo: f === 'llegada', clave: 'cierre' });
        // Brechner (la consejería hasta el cierre) en la vereda de la escuela
        const b = brechner(K, 0, 0, 0); add(b, ...LB(0.85, 0.85), ry - 0.2, 1, { vive: true });
        A.push({ t: 'Miguel Brechner', p: LB(1.25, 0.85), tipo: 'toca', alto: 1.3, y0: 0, clave: 'brechner' });
        // dos niños de túnica que salen de la escuela y una madre
        [['nina', 0.35, 0.95, 0.4, 'andar', 'xo', 5], ['nino', -1.0, 0.85, -0.3, 'quieto', f === 'llegada' ? null : 'xo', 6], ['madre', 0.7, 2.2, 2.6, 'andar', null, 3]].forEach(([t, x, z, rr, pose, lleva, s]) => add(gente(K, 0, 0, 0, { tipo: t, semilla: s, pose, lleva }), ...LB(x, z), ry + rr, 1, { vive: true }));
        if (f === 'media') { add(hermanosCelular(K, 0, 0, 0), ...LB(-3.55, 3.95), ry, 1, { vive: true }); add(abuelaRadio(K, 0, 0, 0), ...LB(4.75, 3.95), ry + 0.3, 1, { vive: true }); }
      } else A.push({ t: 'el cierre: la pregunta', p: LB(BARRIO.nino[0] - 0.25, BARRIO.nino[1] + 0.35), tipo: 'toca', alto: 0, y0: 0, sinRotulo: true, clave: 'cierre' });
      // el cibercafé en la esquina del frente (saber 1, la herencia: está desde la llegada)
      const [cx, cz] = LB(5.6, 3.0); X.saber(1, cibercafe, cx, cz, ry, { etapa: f === 'llegada' ? 1 : 2 });
      // el saber 6, la vuelta: en la calle que baja de la puerta de la escuela
      A.push({ t: SABER[6], p: LB(0, 3.05), tipo: 'saber', alto: 0.8, y0: 0, clave: 'saber6' });
      // el poste de la esquina con los cables de la calle a dos casas
      const [px, pz] = LB(-0.75, 3.75), po = poste(K); add(po, px, pz, ry, 1, { bloquea: false });
      const pt = [px, po.userData.punta[1], pz];
      for (const i of [CASA.B4, CASA.B3]) quieto.add(colgar(K, pt, W(i, casas[i].userData.cable), { flecha: 0.06 }));
    },
    emisora: (x, z) => {
      const e = emisora(K, { h: 1.5 }); add(e, x, z, 0, 1, { vive: true });
      for (const t of X.ola || []) vivo.add(linea(K, [x, 1.53, z], t, 'ola'));
    },
    paseantes: (lista, f) => lista.forEach(([x, z, t, pose, r], i) => add(gente(K, 0, 0, 0, { tipo: t, semilla: 20 + i, pose, tapabocas: f === 'y2020' }), x, z, r, 1, { vive: true, bloquea: false })),
    /* los datos (el material): nacen donde hay señal; el primero de la lista lleva el rótulo */
    material: (lista, f) => lista.forEach(([x, z], i) => { add(datos(K), x, z, 0, 1.6, { vive: true, bloquea: false, y: 0.012 }); if (!i) A.push({ t: 'los datos', p: [x, z], tipo: 'luz', alto: 0.95, y0: 0, clave: 'material' }); }),
    /* una casa más de la orilla, fuera del barrio (hasta el 2026-12-01 fue la del secreto viejo, la ventana de una noche de invierno) */
    casaOrilla: (x, z, ry) => { const c = casa(K, { w: 0.85, d: 0.75, pisos: 1, color: '#c3d4de', conexion: 'nada', ventana: 'apagada', semilla: 9, puerta: 'der' }); add(c, x, z, ry); },
    /* EL SECRETO: las ofrendas a Iemanjá en la playa de la rambla (playa.js). Con playa: la playa con su escalera, el monumento en la
       vereda y la escena (como una noche de verano); el tablero declara `playa: true` para que su rambla de la izquierda abra el hueco */
    secreto: (x, z, { playa = false } = {}) => {
      if (playa) {
        const pl = playaRambla(K); vivo.add(pl);   // la espuma se anima con animarTodo (userData.animar)
        const mo = monumentoIemanja(K); add(mo, PL.MONUMENTO.x, PL.MONUMENTO.y, -PI / 2, 1, { y: 0.045 });
        const of = ofrendasIemanja(K); vivo.add(of); for (let i = 0; i < 80; i++) of.userData.actualizar(i * 0.1, true, false, 1);
        of.userData.animar = t => of.userData.actualizar(8 + t, true, false, 1);
      }
      A.push({ t: 'las ofrendas a Iemanjá', p: [x, z], tipo: 'secreto', alto: 1.05, y0: 0, clave: 'secreto' });
    },
  };
  const R = T.arma(K, X, fase);
  g.updateMatrixWorld(true);
  const visto = salvoVisto(heroe, bloquean);
  const sprites = [];
  const SOLO = { llegada: ['salvo', 'rambla', 'escuela', 'brechner', 'saber1', 'casas'], y2020: ['salvo', 'rambla', 'escuela', 'casas', 'saber5', 'maestra', 'material'] };
  for (const a of A) {
    if (a.sinRotulo || (SOLO[fase] && !SOLO[fase].includes(a.clave))) continue;
    const m = ancla(K, a.t, a.p[0], a.p[1], a.y0, a.tipo, { alto: a.alto, poste: a.anillo !== false && !(llegada || y20) }); marcas.add(m); sprites.push({ t: a.t, s: m.userData.rotulo });
  }
  g.updateMatrixWorld(true);
  separar(sprites);
  const pisa = pisados(sprites);
  const cel = celular(heroe, esc, ninoP, casasPos, [quieto, vivo], T.apertura);
  const ap = T.apertura, marcoS = marco ? marcoCelular(K, new THREE.Vector3(ap[0] - 10, 0, ap[1] - 10), cajaCam(raiz)) : null;
  fundir(K, quieto, 0.008);
  raiz.userData.tablero = T;
  const pct = v => Math.round(v * 100) + ' %';
  const vista = `El Salvo a la vista desde la cámara: ${pct(visto)} (rayos desde ${N_PUNTOS} puntos de su torre, su remate, su fachada y sus torretas hacia la cámara).`;
  const rot = pisa.length ? `Rótulos que se pisan: ${pisa.join('; ')}.` : 'Ningún rótulo pisa a otro.';
  const lista = A.map(a => `${a.clave.toUpperCase()} (${a.t}) en ${xz(a.p)}`).join('; ');
  const casasTxt = casasPos.map(c => `${c.id} ${c.con} ${xz(c.p)}`).join(', ');
  const motor = ` Las anclas: ${lista}; las puertas de las 12 casas (id, conexión, puerta): ${casasTxt}; las líneas: ${BARRIO.lineas.map(l => l.join('-')).join(', ')} (el grupo de la clase, ${BARRIO.grupo}; la orilla, ${BARRIO.orilla.join(', ')}); el camino: ${R.camino}; el telón: ${R.telon}.`;
  return { raiz, motor, vista, rot, cel, visto, pisa, marcoS, anim };
}
/* cuánto del Salvo se ve: rayos desde la torre (las cuatro caras al medio), el remate, la fachada de la plaza, el costado y
   las torretas, hacia la cámara (en el marco local del Salvo, origen al pie del centro de la base) */
const PUNTOS = (() => {
  const l = [], zt = MS.torre.z, a = MS.torre.a / 2;
  for (const y of [1.8, 2.3, 2.8, 3.2]) l.push([0, y, zt + a + 0.01], [a + 0.01, y, zt], [a * 0.7, y, zt + a * 0.7]);
  l.push([0, 3.6, zt], [0, 4.0, zt], [0, 4.4, zt], [0.35, 3.5, zt + 0.35], [-0.35, 3.5, zt + 0.35]);
  for (const x of [-1.6, -0.9, 0.9, 1.6]) l.push([x, 0.6, 1.53], [x, 1.15, 1.53]);
  for (const z of [-1.0, 0, 1.0]) l.push([2.01, 0.8, z]);
  for (const [x, z] of [[1.75, 1.25], [-1.75, 1.25], [1.75, -1.25]]) l.push([x, 1.8, z]);
  return l;
})();
const N_PUNTOS = PUNTOS.length;
function salvoVisto(d, bloquean) {
  if (!d) return 1;
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(); let n = 0;
  d.updateMatrixWorld(true);
  const otros = bloquean.filter(o => o !== d);
  for (const p of PUNTOS) {
    v.set(...p).applyMatrix4(d.matrixWorld); ray.set(v.addScaledVector(DIR, 0.03), DIR); ray.far = 60;
    if (!ray.intersectObjects(otros, true).length) n++;
  }
  return n / PUNTOS.length;
}
function separar(sprites) {
  const v = new THREE.Vector3(), caja = s => { s.updateMatrixWorld(true); s.getWorldPosition(v); v.applyMatrix4(CAM.matrixWorldInverse); return { x: v.x, y: v.y, w: s.scale.x / 2, h: s.scale.y / 2 }; };
  const choca = (a, b) => Math.abs(a.x - b.x) < a.w + b.w + 0.06 && Math.abs(a.y - b.y) < a.h + b.h + 0.06;
  const puestos = [];
  for (const { s } of sprites) {
    let k = 0, c = caja(s);
    while (k < 14 && puestos.some(p => choca(c, p))) { s.position.y += 0.2; c = caja(s); k++; }
    puestos.push(c);
  }
}
function pisados(sprites) {
  const v = new THREE.Vector3(), R = sprites.map(({ t, s }) => { s.getWorldPosition(v); v.applyMatrix4(CAM.matrixWorldInverse); return { t, x: v.x, y: v.y, w: s.scale.x / 2, h: s.scale.y / 2 }; });
  const out = [];
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (Math.abs(a.x - b.x) < a.w + b.w + 0.03 && Math.abs(a.y - b.y) < a.h + b.h + 0.03) out.push(`${a.t} con ${b.t}`); }
  return out;
}
/* el celular vertical (390 × 844) y el escritorio (1440 × 900) con la proyección del juego */
function celular(heroe, esc, nino, casas, grupos, ap) {
  const sx = (x, z, cx, zoom, u0) => cx + ((x - z) - u0) * 32 * zoom;
  const sy = (x, yy, z, cy, zoom, v0) => cy + ((x + z) - v0) * 16 * zoom - yy * PXY * zoom;
  const cyC = 168 + (844 - 168 - 150) / 2 + 24 * ZM; let ymin = 1e9, ymD = 1e9, ymS = 1e9;
  const v = new THREE.Vector3();
  const recorrer = (grp, f) => grp.traverse(o => { if (!o.isMesh || !o.geometry || o.isSprite) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const lb = o.geometry.boundingBox; if (lb.isEmpty()) return; for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(o.matrixWorld); f(v.x + 10, v.y, v.z + 10); } });
  for (const grp of grupos) recorrer(grp, (x, y, z) => { if (y < 0.05) return; ymin = Math.min(ymin, sy(x, y, z, cyC, ZM, 20)); ymD = Math.min(ymD, sy(x, y, z, 450, ZD, 20)); });
  recorrer(heroe, (x, y, z) => { ymS = Math.min(ymS, sy(x, y, z, 450, ZD, 20)); });
  const cyA = (BANDA[0] + BANDA[1]) / 2, u0 = ap[0] - ap[1], v0 = ap[0] + ap[1];
  const caja = o => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; recorrer(o, (x, y, z) => { const X_ = sx(x, z, 195, ZC, u0), Y_ = sy(x, y, z, cyA, ZC, v0); x0 = Math.min(x0, X_); x1 = Math.max(x1, X_); y0 = Math.min(y0, Y_); y1 = Math.max(y1, Y_); }); return [x0, x1, y0, y1]; };
  const corteDe = ([x0, x1, y0, y1]) => Math.max(0, -x0) + Math.max(0, x1 - 390) + Math.max(0, BANDA[0] - y0) + Math.max(0, y1 - BANDA[1]);
  const cs = caja(heroe), ce = caja(esc), corte = corteDe(cs), corteE = corteDe(ce);
  const dentroP = ([x, z]) => { const X_ = sx(x, z, 195, ZC, u0), Y_ = sy(x, 0, z, cyA, ZC, v0); return { ok: X_ > 22 && X_ < 368 && Y_ > BANDA[0] && Y_ < BANDA[1], Y_ }; };
  let dentro = 0, ymed = 0;
  for (const c of casas) { const d = dentroP(c.p); if (d.ok) dentro++; ymed += d.Y_ / casas.length; }
  const tercio = (ymed - BANDA[0]) / (BANDA[1] - BANDA[0]);
  const ninoOk = nino ? dentroP(nino).ok : null;
  const alt = t => t > 0.62 ? 'el tercio de abajo' : t > 0.45 ? 'el medio, algo abajo' : 'el medio de arriba';
  return { ymin, corte: Math.round(corte), corteE: Math.round(corteE), dentro, tercio, ninoOk, ymD, ymS, cajaS: cs.map(Math.round),
    texto: `Celular vertical (390 × 844, la cámara del juego): en la vista completa (⌂, zoom ${f1(ZM)}) lo más alto queda ${ymin >= 168 ? `${Math.round(ymin - 168)} px bajo el HUD` : `${Math.round(168 - ymin)} px detrás del HUD (se corta)`}. Al abrir (1,75 ×, zoom ${f1(ZC)}, centrada en ${xz(ap)}; el marco azul): el Salvo ${corte ? `se corta ${Math.round(corte)} px` : `entra entero (la punta en y = ${Math.round(cs[2])}, de ${Math.round(cs[0])} a ${Math.round(cs[1])} px de ancho)`}; la escuela ${corteE ? `se corta ${Math.round(corteE)} px` : 'entra entera'}${nino ? `, el niño con su laptop ${ninoOk ? 'se ve' : 'queda fuera'}` : ''}; entran ${dentro} de las 12 casas, en ${alt(tercio)} de la pantalla (a mano del pulgar ${tercio > 0.5 ? 'sí' : 'a medias'}). Escritorio (1440 × 900, zoom ${f1(ZD)}, vista entera): la punta del Salvo queda a ${Math.round(ymS)} px del borde de arriba (${ymS >= HUD_D ? 'bajo el HUD' : 'detrás del HUD'}) y lo más alto de todo (el telón incluido) a ${Math.round(ymD)} px.` };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala del kit: el Palacio Salvo como pieza del tablero (4,0 × 3,0, alto ~4,9), la rambla con su muro y el río, la escuela pública al centro del gesto con el niño y su laptop en el cordón, las 12 casas del barrio con su conexión y sus líneas, los seis saberes y el telón con el Río de la Plata, el Cerro y el puerto. Las tres composiciones hacia 2012 (casas con laptop y con celular, tres edificios en etapa 2, un envío corriendo por el cable) y, al final, la recomendada a la llegada (1995) y en 2020. Anillos ámbar: los saberes; naranjas: el gesto (la puerta de cada casa); azules: lo demás que se toca; violeta: el secreto (las ofrendas a Iemanjá en la playa de la rambla); verde: los datos. El marco azul es lo que ve un celular vertical al abrir', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  const animar = M => (t, dt) => { if (M.marcoS && !M.marcoS.parent) M.raiz.add(M.marcoS); animarTodo(M.raiz, t, dt); if (M.anim) M.anim(t); };
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const marco = !new URLSearchParams(location.search).has('sinmarco');
  window.__mvd = window.__mvd || {};
  const out = ORDEN.map(v => {
    const T = TABLEROS[v], M = maqueta(K, v, 'media', { marco });
    window.__mvd['tablero' + v] = { visto: M.visto, pisa: M.pisa, cel: M.cel };
    return { g: M.raiz, pieza: M.raiz, nombre: T.nombre, texto: T.texto, nota: `${T.nota} ${M.vista} ${M.rot} ${M.cel.texto} Costo: ${Math.round(tri(M.raiz) / 1000)} k triángulos.`, luz: LUCES.dia,
      motor: 'El motor de la época tendría que declarar el Salvo con su plaza (no se camina por dentro), el agua del río con el muro de la rambla, las calles, las 12 casas (los blancos de #red, con la disposición de BARRIO) y sus líneas, la escuela de donde salen los envíos, las anclas de los seis saberes, los datos (su querencia: la vereda de la escuela, el cibercafé y la plaza con wifi), la playa del secreto y el sitio del consejero.' + M.motor,
      reco: v === VARIANTE, anim: animar(M) };
  });
  const L = maqueta(K, VARIANTE, 'llegada', { marco });
  window.__mvd.tableroLlegada = { visto: L.visto, pisa: L.pisa, cel: L.cel };
  out.push({ g: L.raiz, pieza: L.raiz, etq: 'La llegada · ' + VARIANTE, nombre: 'La recomendada a la llegada: el verano de 1995', luz: LUCES.dia,
    texto: 'Lo que se ve al cruzar: el barrio de 1995, con antenas de varillas para la tele, mástiles de radio y azoteas limpias; una sola casa con celular y apenas tres líneas, las de los vecinos que se pasan las cosas a pie. El cibercafé de la esquina es la única conexión del barrio. El cordón de la escuela está vacío: el niño con su laptop llega con el Plan Ceibal; Miguel Brechner mira desde la vereda. Todavía no hay biblioteca, ni plaza con wifi, ni antena en la escuela: solo sus anclas. Al fondo, el Salvo sobre su plaza, la rambla y el río.',
    nota: `${L.vista} ${L.rot} ${L.cel.texto} Licencia: la laptop del niño es de 2007 (Ceibal) y se ve desde la llegada para que la primera vista diga Montevideo y el Plan Ceibal a la vez.`, motor: 'Momento del laboratorio sugerido: «montevideo» (la llegada).', anim: animar(L) });
  const Z = maqueta(K, VARIANTE, 'y2020', { marco });
  window.__mvd.tablero2020 = { visto: Z.visto, pisa: Z.pisa, cel: Z.cel };
  out.push({ g: Z.raiz, pieza: Z.raiz, etq: '2020 · ' + VARIANTE, nombre: 'La recomendada en 2020: la escuela cerrada', luz: LUCES.dia,
    texto: 'Marzo de 2020: la escuela cerrada de día, con el portón trancado, el cartel y, en la puerta, la mesa con los cuadernillos y las canastas y la fila de vecinos con tapabocas. Casi todas las casas tienen ya su laptop; la tele y la radio también llevan la lección (las ondas desde el mástil de la emisora). Las ventanas del barrio están encendidas; la de la casa de la orilla se apaga despacio, y la maestra del barrio camina hacia ella con su carpeta y su tapabocas. La casa de dos plantas ya es el estudio de las clases en video.',
    nota: `${Z.vista} ${Z.rot} ${Z.cel.texto} Licencia: la fila de los cuadernillos junto a la de la comida.`, motor: 'Momento del laboratorio sugerido: «escuelaencasa» (2020).', anim: animar(Z) });
  return out;
}
