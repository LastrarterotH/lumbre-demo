/* ============================================================
   mit/tablero · fila 5 de la hoja: EL TABLERO (docs/era19-plan.md, «El lugar: la llegada, el héroe y el tablero» y
   «El gesto: INSTRUIR A LA TORTUGA»)
   Las tres composiciones del tablero entero del MIT (época id 19: Cambridge, Massachusetts, 1967-1993, la computadora en el
   aula) con las piezas de las filas 1 a 4, más la recomendada tal como se ve A LA LLEGADA (hacia 1969: el patio con la gran
   hoja de papel, la tortuga amarilla con su cable dibujando, dos niños y Cynthia Solomon; la paleta vacía; pocos edificios).
   La isla es la de las otras épocas: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la
   esquina de x + z chicas), con su franja de telón detrás de los dos bordes del fondo: el Charles con sus veleros, el puente
   de Harvard, la silueta de Boston al otro lado (las casas de ladrillo de Back Bay, dos torres de oficinas y la torre de
   vidrio de 1976) y los árboles de Cambridge.
   LICENCIAS (del plan): el tablero junta lo que estaba a menos de dos kilómetros y de 1967 a 1993 en una sola escena; el
   laboratorio Logo estaba en Technology Square, no junto al patio Killian; la escuela Hennigan está en Boston.
   Lo que va en cada tablero (las ANCLAS, con nombre; `ANCLAS` las lista): domo (el Gran Domo con el patio Killian, el
   emblema), rio (el Charles y sus veleros), puestos (los cuatro proyectos: los blancos del gesto, con su anillo naranja),
   fila (los proyectos que vienen), paleta (los procedimientos, el marcador de progreso), saber1..saber6, solomon (la
   consejera), papert (por dónde llega), herencia (el libro de Vygotsky), material (los disquetes), secreto (el Golem en la
   ventana del edificio 20), cierre (donde la tortuga sale) y el telón.
   Los seis saberes y su lugar: 1 · la tortuga de piso → BBN (donde nació Logo, 1967); 2 · la sala de computación → la sala
   de los ochenta, abierta; 3 · los procedimientos y la depuración → el laboratorio Logo de Technology Square; 4 · el
   compañero que sabe → la mesa de las parejas, con el libro de Vygotsky al lado; 5 · la tortuga que se construye → la escuela
   Hennigan (Headlight); 6 · el CD-ROM → el Media Lab. El edificio 20 queda para el secreto.
   ESCALA: la del kit (1 = una baldosa; una persona ~0,9, un niño ~0,6); el domo mide 7,8 × 5,8 y sube a 3,05; la paleta se
   agranda × 1,15 para que se lea desde la vista entera (es el marcador de progreso); la caja de disquetes, × 2,4.
   Lo que se mide y se escribe en cada tarjeta (como en Conwy): cuánto del domo se ve desde la cámara (rayos desde sus
   columnas, su cúpula y sus alas); si algún rótulo pisa a otro; y lo que ve un celular vertical de 390 × 844 con la
   proyección del juego: la vista completa (⌂) y la de apertura (1,75 ×), que se dibuja en la tarjeta como un marco azul,
   con cuántos puestos del gesto entran y a qué altura de la pantalla.
   ============================================================ */
import * as THREE from 'three';
import {
  MI, TONOS_CESPED, TONOS_OTONO, TONOS_PAV, TONOS_ASF, pon, propia, h3, r2, O, fundir, animarTodo, mirar, texAgua, matRep,
  bloque, arbol, velero, franja, mesa, micro, teletipo, tortugaPiso, papelDibujo, cable, segmento, LUCES,
} from './comun.js';
import { domo, patio } from './domo.js';
import { puesto, paleta, filaProyectos } from './tortuga.js';
import { bbn, laboratorioLogo, edificio20, hennigan, salaComputacion, mediaLab } from './salas.js';
import { papert, solomon, gente, libroVygotsky, cajaMaterial, figuraGolem, libroGolem } from './gente.js';

const PI = Math.PI, E0 = 2, E1 = 18, FONDO = -0.8, NIVEL = -0.14, LECHO = -0.44;
const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2);
const CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100); CAM.position.copy(DIR).multiplyScalar(40); CAM.lookAt(0, 0, 0); CAM.updateMatrixWorld();
/* la proyección del juego en el celular vertical: px por unidad de la cámara a zoom 1, el zoom de la vista completa y el de apertura */
const PXU = 32 * Math.SQRT2, PXY = PXU * Math.cos(PI / 6);
const ZM = Math.min((390 - 20) / (16 * 66), (844 - 168 - 150 - 24) / (16 * 34 + 90)), ZC = Math.min(0.78, ZM * 1.75), BANDA = [168, 694];
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const TONOS_TELON = ['#93bb68', '#8db463', '#99bf6f', '#8fb766'], TONOS_GRANITO = ['#b3aea3', '#aaa59a', '#bbb6ab', '#a39e93'];
const TONOS_LLEGADA = ['#a9c66e', '#b2c873', '#a3c068', '#b8c97a', '#a6c26a', '#adc571'];

/* el marco local de una pieza puesta en (x, z) con giro ry: (lx, lz) → el tablero */
const marcoDe = o => { const c = Math.cos(o.ry), s = Math.sin(o.ry); return (lx, lz) => [o.x + lx * c + lz * s, o.z - lx * s + lz * c]; };
const rectW = (a, lx0, lx1, lz0, lz1) => [a(lx0, lz0), a(lx1, lz0), a(lx1, lz1), a(lx0, lz1)];

/* los saberes: el número del plan, el rótulo */
const SABER = { 1: '1 · la tortuga de piso', 2: '2 · la sala de computación', 3: '3 · procedimientos y depuración', 4: '4 · el compañero que sabe', 5: '5 · la tortuga que se construye', 6: '6 · el CD-ROM' };
export const ANCLAS = ['domo', 'rio', 'puestos', 'fila', 'paleta', 'saber1', 'saber2', 'saber3', 'saber4', 'saber5', 'saber6', 'solomon', 'papert', 'herencia', 'material', 'secreto', 'cierre', 'telon'];

/* ---------- los rótulos y las anclas (los de la fila 5 de Conwy) ---------- */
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
function ancla(K, texto, x, z, y, tipo = 'saber', { alto = 1.0, poste = true } = {}) {
  const g = new THREE.Group(), [cA, cB, cT] = TIPO_ANCLA[tipo];
  if (poste) {
    g.add(anillo(K, x, y, z, cA, 0.4));
    const p = K.malla(K.cilindro(0.022, 0.022, 0.5, 6), cB, { grosor: 0.003 }); p.position.set(x, y + 0.25, z); g.add(p);
  }
  const l = rotulo(texto, { borde: cB, tinta: cT }); l.position.set(x, y + alto, z); g.add(l);
  g.userData.rotulo = l;
  return g;
}

/* ---------- el agua y el relieve ---------- */
function dPoli(p, x, z) {
  let d = 1e9; const n = p.length;
  for (let i = 0; i < n; i++) {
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
const distAgua = polis => (x, z) => { let d = -1e9; for (const p of polis) { const b = dPoli(p, x, z); d = Math.max(d, dentroPoli(p, x, z) ? b : -b); } return d; };
/* la orilla del Charles es un malecón de granito: el suelo cae casi a pique al lecho */
function hacerRelieve(T) { const dA = distAgua(T.agua); T.dAgua = dA; return (x, z) => LECHO * sm(-0.04, 0.16, dA(x, z)); }
function dLinea(p, x, z) {
  let d = 1e9;
  for (let i = 0; i < p.length - 1; i++) { const [ax, az] = p[i], [bx, bz] = p[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1; const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz)); }
  return d;
}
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
function terreno(K, T, llegada) {
  const R = 0.25, { x0, z0 } = T.losa, nx = Math.round((E1 - x0) / R), nz = Math.round((E1 - z0) / R), A = T.alto;
  const H = []; for (let i = 0; i <= nx; i++) { H[i] = []; for (let j = 0; j <= nz; j++) H[i][j] = A(x0 + i * R, z0 + j * R); }
  const pos = [], col = [], c = new THREE.Color(), va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const CESPED = llegada ? TONOS_LLEGADA : TONOS_CESPED;
  const tono = (x, y, z, ny) => {
    if (ny < 0.8) return veteado(TONOS_GRANITO, x, z, 4);
    const zn = T.zona(x, z);
    if (zn === 'calle') return veteado(TONOS_ASF, x, z);
    if (zn === 'pav') return veteado(TONOS_PAV, x, z);
    if (zn === 'telon') return veteado(llegada ? TONOS_OTONO : TONOS_TELON, x, z);
    return veteado(CESPED, x + h3(Math.floor(x * 2), Math.floor(z * 2), 3) * 0.6, z);
  };
  const tri = (p, q, s) => {
    if (Math.max(p[1], q[1], s[1]) < NIVEL - 0.2) return;   // el lecho, bajo el agua
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    c.set(tono((p[0] + q[0] + s[0]) / 3, (p[1] + q[1] + s[1]) / 3, (p[2] + q[2] + s[2]) / 3, Math.abs(n.y)));
    for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); col.push(c.r, c.g, c.b); }
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + i * R, z = z0 + j * R, a = [x, H[i][j], z], b = [x, H[i][j + 1], z + R], d = [x + R, H[i + 1][j], z], e = [x + R, H[i + 1][j + 1], z + R];
    tri(a, b, d); tri(b, e, d);
  }
  // el corte de la losa: x = 18 y z = 18, por capas, siguiendo el relieve; donde hay agua, el agua y el lecho
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const P = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [P(pa, ya0), P(pa, Math.max(ya0, ya1)), P(pb, Math.max(yb0, yb1)), P(pa, ya0), P(pb, Math.max(yb0, yb1)), P(pb, yb0)]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  const CAPAS = [[-0.07, 9, MI.cespedD], [-0.24, -0.07, MI.tierra], [-0.46, -0.24, MI.tierraD], [FONDO, -0.46, MI.granitoD]];
  for (const enX of [true, false]) {
    const u0 = enX ? z0 : x0, N = Math.round((E1 - u0) / R);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * R, pb = pa + R, ha = enX ? A(E1, pa) : A(pa, E1), hb = enX ? A(E1, pb) : A(pb, E1);
      if (ha < NIVEL || hb < NIVEL) capa(MI.rioD, Math.min(ha, NIVEL), NIVEL, Math.min(hb, NIVEL), NIVEL, pa, pb, enX);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
}
/* el agua: un plano a la altura NIVEL sobre toda la losa (la tierra lo tapa donde no hay agua), con la textura que corre */
function aguas(K, T) {
  const { x0, z0 } = T.losa, w = E1 - x0, d = E1 - z0;
  const mat = matRep(K, 'mit-tab-agua', texAgua(), w / 1.3, d / 1.3);
  const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2)), mat); m.position.set((x0 + E1) / 2, NIVEL, (z0 + E1) / 2); m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => mat.map.offset.set(T.flujo[0] * 0.015 * t, T.flujo[1] * 0.015 * t);
  return m;
}
/* el parapeto de granito del malecón, a lo largo de la orilla (a → b) */
function malecon(K, a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = K.malla(K.caja(r2(L), 0.07, 0.09), MI.granito, O(0.0015));
  m.position.set((a[0] + b[0]) / 2, 0.035, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); return m;
}

/* ---------- lo propio del tablero: el puente, Boston, el autobús, la mesa de las parejas, la ventana del secreto ---------- */
/* EL PUENTE DE HARVARD (1891, el de la avenida Massachusetts): el tablero bajo de vigas de acero sobre pilas de granito, con
   su calzada, sus barandas y sus faroles; a lo largo de x, centrado, el tablero a 0,14 sobre el suelo */
function puente(K, L) {
  const g = new THREE.Group(), y = 0.1;
  pon(g, K.malla(K.caja(r2(L), 0.1, 0.42), '#7d837a', O(0.002)), 0, y - 0.06, 0);
  pon(g, K.malla(K.caja(r2(L), 0.04, 0.5), '#a9ab9f', O(0.0015)), 0, y + 0.01, 0);
  pon(g, K.malla(K.caja(r2(L), 0.012, 0.34), MI.asfalto, { sinTinta: true }), 0, y + 0.036, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(L), 0.05, 0.025), '#5d635c', O(0.001)), 0, y + 0.06, s * 0.235);
  const n = Math.max(2, Math.round(L / 0.75));
  for (let i = 0; i <= n; i++) {
    const x = -L / 2 + i * L / n;
    pon(g, K.malla(K.caja(0.16, 0.42, 0.52), MI.granito, O(0.0015)), x, -0.2, 0);
    if (i % 2 === 0) for (const s of [-1, 1]) { pon(g, K.malla(K.cilindro(0.008, 0.01, 0.26, 5), '#3f4540', { sinTinta: true }), x, y + 0.15, s * 0.24); pon(g, K.malla(K.esfera(0.022, 0.4), '#f2e6c0', { sinTinta: true }), x, y + 0.29, s * 0.24); }
  }
  return g;
}
/* LA OTRA ORILLA: Boston visto desde Cambridge, a lo largo de x y mirando a +z (hacia el río). Delante, la arboleda de la
   orilla (el Esplanade); después, la hilera de casas de ladrillo de Back Bay; detrás, las torres: dos de oficinas y la torre
   de vidrio de 1976, más alta y angosta. Sin nombres ni marcas. */
function boston(K, L, { semilla = 1, otono = false } = {}) {
  const g = new THREE.Group();
  for (let x = -L / 2 + 0.3; x < L / 2; x += 0.72 + h3(semilla, x * 3) * 0.3) { const a = arbol(K, 0.72 + h3(x, semilla) * 0.15, Math.round(x * 7 + semilla), { especie: h3(x, 2) > 0.5 ? 'olmo' : 'arce', otono }); a.position.set(x, 0, 0.35); g.add(a); }
  for (let x = -L / 2 + 0.2, i = 0; x < L / 2 - 0.3; i++) {
    const w = 0.42 + h3(i, semilla) * 0.4, h = 0.5 + h3(semilla, i) * 0.38;
    const b = bloque(K, { tipo: i % 4 === 3 ? 'caliza' : 'ladrillo', w, d: 0.55, h, pisos: 3, semilla: semilla * 9 + i, caras: ['z', 'x'] }); b.position.set(x + w / 2, 0, -0.45); g.add(b);
    x += w + 0.05;
  }
  const torres = [[-0.32, 1.55, 0.7, 0.6, 'hormigon'], [-0.1, 2.25, 0.62, 0.62, 'corona'], [0.16, 2.7, 0.78, 0.3, 'vidrio'], [0.36, 1.35, 0.8, 0.55, 'caliza']];
  for (const [fx, h, w, d, tipo] of torres) {
    const x = fx * L;
    if (tipo === 'vidrio') {
      const v = K.malla(K.caja(w, h, d), '#8fb2cc', O(0.003)); v.position.set(x, h / 2, -1.45); v.rotation.y = 0.18; g.add(v);
      for (let k = 1; k < 9; k++) { const l = K.malla(K.caja(w + 0.004, 0.006, d + 0.004), '#a9c6da', { sinTinta: true }); l.position.set(x, h * k / 9, -1.45); l.rotation.y = 0.18; g.add(l); }
    } else {
      const b = bloque(K, { tipo: tipo === 'corona' ? 'hormigon' : tipo, w, d, h, pisos: Math.round(h / 0.2), semilla: semilla + h * 10, caras: ['z', 'x'] }); b.position.set(x, 0, -1.45); g.add(b);
      if (tipo === 'corona') pon(g, K.malla(K.caja(w * 0.7, 0.14, d * 0.7), MI.hormigonD, O(0.0015)), x, h + 0.1, -1.45);
    }
  }
  return g;
}
/* EL AUTOBÚS AMARILLO de la escuela: a lo largo de x, la trompa a +x */
function autobus(K) {
  const g = new THREE.Group(), L = 1.0, W = 0.34, H = 0.32, y0 = 0.08, am = '#f0be2e';
  pon(g, K.malla(K.caja(L, H, W), am, O(0.0018)), 0, y0 + H / 2, 0);
  pon(g, K.malla(K.caja(0.18, 0.18, W - 0.02), am, O(0.0015)), L / 2 + 0.09, y0 + 0.09, 0);
  pon(g, K.malla(K.caja(L - 0.12, 0.1, W + 0.006), '#2c3644', { sinTinta: true }), -0.02, y0 + H - 0.09, 0);
  for (const yy of [0.1, 0.17]) pon(g, K.malla(K.caja(L + 0.006, 0.014, W + 0.008), '#2a2a2a', { sinTinta: true }), 0, y0 + yy, 0);
  pon(g, K.malla(K.caja(L - 0.04, 0.02, W - 0.06), '#f5d468', { sinTinta: true }), 0, y0 + H + 0.01, 0);
  for (const [x, z] of [[0.32, 1], [0.32, -1], [-0.32, 1], [-0.32, -1]]) { const w = K.malla(K.cilindro(0.065, 0.065, 0.05, 12), '#222', O(0.001)); w.rotation.x = PI / 2; w.position.set(x, 0.065, z * W / 2); g.add(w); }
  return g;
}
/* LA MESA DE LAS PAREJAS (saber 4): dos micros y, frente a cada una, un niño que ya sabe y otro que busca su error */
function parejas(K) {
  const g = new THREE.Group();
  const m = mesa(K, { w: 1.0, d: 0.36, h: 0.38 }); g.add(m);
  [-0.25, 0.25].forEach((x, i) => { const mi = micro(K, { figura: i ? 'casa' : 'cuadrado', avance: 0.5 + i * 0.3 }); mi.scale.setScalar(0.85); mi.position.set(x, 0.38, -0.02); g.add(mi); });
  [[-0.38, 0.42, 'nino80', 'senal'], [-0.12, 0.45, 'nina80', 'quieto'], [0.16, 0.45, 'nina70', 'senal'], [0.42, 0.42, 'nino70', 'quieto']].forEach(([x, z, tipo, pose], i) => g.add(gente(K, x, z, PI + (i % 2 ? 0.2 : -0.2), { tipo, semilla: 60 + i, pose })));
  return g;
}

/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara su losa (hasta dónde llega el telón), su agua (polígonos), sus calles y veredas, el domo (centro y giro:
   el pórtico mira a +z en su marco), la apertura del celular y arma(K, X, fase) pone las piezas ('media': media época;
   'llegada': la primera vista, hacia 1969).
   ============================================================ */
const ESC_PALETA = 1.15;
const MEDIA = { puestos: [['dibujando', 'casa', 'inalambrica'], ['error', 'estrella', 'piso'], ['terminado', 'triangulo', 'pantalla'], ['procedimiento', 'cuadrado', 'inalambrica']], fila: ['casa', 'estrella', 'flor', 'espiral'], definidos: ['cuadrado', 'triangulo'] };
/* A */
const DA = { x: 6.1, z: 4.4, ry: 0 };
/* B */
const DB = { x: 7.2, z: 10.0, ry: 0 };
/* C: el domo de frente a la cámara, en diagonal, a la izquierda */
const DC = { x: 6.4, z: 12.4, ry: PI / 4 }, LC = marcoDe(DC);

export const TABLEROS = {
  /* A · el domo al fondo, el patio bajando hacia la cámara y el Charles a un costado, con Boston enfrente */
  A: {
    nombre: 'El domo al fondo, el patio bajando hacia la cámara y el Charles a un costado',
    texto: 'El Gran Domo ocupa la esquina del fondo, con su patio Killian abierto hacia la cámara; del patio baja el césped con los cuatro puestos de los proyectos, la fila de los que vienen y la paleta de procedimientos a su lado. El Charles corre por el costado izquierdo, detrás del malecón, con sus veleros, y del otro lado se levanta Boston: la arboleda de la orilla, las casas de ladrillo de Back Bay y sus torres. La avenida Massachusetts entra por el puente de Harvard y cruza el frente; por ella llega el autobús amarillo a la escuela. A la derecha, en columna junto a una calle del campus, Technology Square con el laboratorio Logo, BBN, la sala de computación y la escuela; entre el domo y esa calle, el Media Lab y la mesa de las parejas; el edificio 20, abajo a la izquierda, al borde.',
    losa: { x0: -4.6, z0: -1.6 },
    flujo: [0, 1],
    domo: DA,
    agua: [[[-30, -30], [1.25, -30], [1.25, 30], [-30, 30]]],
    calles: [
      { p: [[1.7, -2], [1.7, 30]], w: 0.5 },                                   // Memorial Drive, en la orilla (telón)
      { p: [[-3, 16.0], [18, 16.0]], w: 0.8 },                                 // la avenida Massachusetts, desde el puente
      { p: [[13.6, 2], [13.6, 15.6]], w: 0.56 },                               // la calle del campus
    ],
    veredas: [{ p: [[6.1, 8.3], [6.1, 15.6]], w: 0.34 }, { p: [[2.6, 9.2], [13.3, 9.2]], w: 0.26 }],
    pav: [],
    malecon: [[[1.3, -1.5], [1.3, 18]]],
    apertura: [7.6, 8.9],
    paletaLlegada: [11.6, 11.3, 0],
    arma(K, X, fase) {
      const media = fase === 'media';
      // el telón: Boston al otro lado del río; detrás del borde del fondo, los árboles de Cambridge; el puente; los veleros
      X.telon(boston(K, 19, { semilla: 3, otono: !media }), -2.55, 8.2, PI / 2);
      X.puente(16.0, [-2.6, 1.8], 'x');
      X.veleros([[[0.0, 4.0], [0.0, 13.5], 0.13, '#f6f3ea'], [[-0.9, 2.0], [-0.9, 10.0], 0.09, '#f2e6c8'], [[-0.4, 9.5], [-0.4, 15.0], 0.11, '#f6f3ea']]);
      [[3.0, -0.7, 'arce'], [5.0, -0.9, 'olmo'], [7.6, -0.6, 'arce'], [10.4, -0.9, 'olmo'], [12.6, -0.7, 'arce'], [15.2, -0.9, 'roble'], [17.3, -0.7, 'arce'], [2.4, 0.6, 'roble'], [11.4, 0.7, 'arce']].forEach(([x, z, e], i) => X.arbol(e, 0.95, x, z, 30 + i));
      // el héroe y su patio
      X.domo();
      // la columna del campus, a la derecha de la calle
      X.saber(3, laboratorioLogo, 16.3, 3.3, 0, { etapa: media ? 2 : 1 });
      X.saber(1, bbn, 16.2, 6.7, 0, { etapa: media ? 2 : 1 });
      if (media) X.saber(2, salaComputacion, 16.4, 9.95, 0, { etapa: 2, abierta: true });
      X.saber(5, hennigan, 16.0, 12.85, 0, { etapa: media ? 2 : 1 });
      X.bus(14.6, 16.0, 0);
      // entre el domo y la calle: el Media Lab y la mesa de las parejas con el libro
      if (media) X.saber(6, mediaLab, 11.6, 4.1, 0, { etapa: 1 });
      if (media) { X.parejas(11.4, 7.3, 0); X.herencia(12.55, 7.55, -0.3); }
      // el edificio 20, al borde, con la ventana del secreto
      X.secreto(3.7, 17.2, 0);
      if (media) {
        // el gesto: los cuatro puestos en el césped que baja del patio, la fila, la paleta, la consejera, el material
        X.puestos([[4.7, 10.35], [7.55, 10.35], [4.7, 12.8], [7.4, 12.8]], 0);
        X.fila(3.6, 14.55, 0);
        X.paleta(11.6, 11.3, 0);
        X.solomon(6.1, 11.6, mirar(6.1, 11.6, 7.5, 10.3));
        X.material(9.8, 14.7, 0);
        X.papert(2.7, 16.0, PI / 2);
      } else X.llegada();
      X.cierre(6.1, 6.6);
      [[2.6, 9.0, 'olmo'], [2.7, 12.4, 'arce'], [2.5, 14.6, 'roble'], [12.6, 13.6, 'arce'], [12.7, 15.0, 'olmo'], [14.4, 1.0, 'arce'], [10.6, 1.2, 'olmo'], [17.3, 17.2, 'arce'], [9.0, 17.3, 'olmo'], [11.0, 17.4, 'arce']].forEach(([x, z, e], i) => X.arbol(e, 0.85, x, z, 60 + i));
      return {
        camino: 'la avenida Massachusetts entra por el puente de Harvard (z ≈ 16) y cruza el frente; la calle del campus baja por x ≈ 13,6; Memorial Drive corre por la orilla, detrás del borde de la izquierda; las veredas del patio bajan por x ≈ 6,1',
        telon: 'detrás del borde x = 2, el malecón, el Charles con sus veleros y, del otro lado, Boston (la arboleda de la orilla, las casas de ladrillo y las torres); detrás del borde z = 2, los árboles de Cambridge',
      };
    },
    nota: 'La más ordenada: el domo manda desde la esquina del fondo y todo lo del gesto baja del patio en línea recta hacia la cámara (los puestos, la fila y la paleta, juntos, abajo); el campus en una columna a la derecha y el río con Boston a la izquierda, sin tapar nada. El costo: el pórtico mira de costado (hacia abajo a la izquierda) y no a la cámara, y el río queda a un costado del domo y no delante, como en la realidad (licencia).',
  },
  /* B · el Charles al frente y el domo mirándolo, como en la realidad; el campus detrás */
  B: {
    nombre: 'El Charles al frente y el domo mirándolo, como en la realidad; el campus detrás, subiendo',
    texto: 'Como en la foto de siempre: el Charles corre por el borde del frente, con Memorial Drive y sus veleros, y dobla por la izquierda, donde Boston se levanta en la otra orilla; el puente de Harvard la cruza hacia la avenida Massachusetts, que pasa por detrás del domo. El Gran Domo mira al río con su patio abierto; a su derecha, en el césped junto a Memorial Drive, los cuatro puestos de los proyectos con la fila de los que vienen delante, la paleta de procedimientos detrás y, en la esquina, la mesa de las parejas con el libro de Vygotsky. Entre la avenida y el gesto, la sala de computación abierta y la escuela con su autobús; detrás de la avenida sube el campus: el edificio 20 al borde, el Media Lab, BBN y la torre de Technology Square.',
    losa: { x0: -4.6, z0: -0.6 },
    flujo: [1, 0],
    domo: DB,
    agua: [[[-30, 15.35], [30, 15.35], [30, 40], [-30, 40]], [[-30, 3.8], [1.3, 3.8], [1.3, 40], [-30, 40]]],
    calles: [
      { p: [[2.0, 14.45], [18, 14.45]], w: 0.56 },                             // Memorial Drive, a lo largo del frente
      { p: [[1.9, 3.6], [1.9, 14.45]], w: 0.42 },                              // y doblando por la orilla de la izquierda
      { p: [[-3, 5.5], [18, 5.5]], w: 0.8 },                                   // la avenida Massachusetts, desde el puente
    ],
    veredas: [{ p: [[11.35, 6.0], [11.35, 14.1]], w: 0.24 }],
    pav: [],
    malecon: [[[1.35, 15.3], [18, 15.3]], [[1.35, 3.8], [1.35, 15.3]]],
    apertura: [8.45, 10.0],
    paletaLlegada: [13.6, 7.4, 0],
    arma(K, X, fase) {
      const media = fase === 'media';
      X.telon(boston(K, 13.2, { semilla: 5, otono: !media }), -2.55, 9.6, PI / 2);
      X.puente(5.5, [-2.6, 1.8], 'x');
      X.veleros([[[3.0, 16.4], [16.0, 16.4], 0.12, '#f6f3ea'], [[5.0, 17.3], [15.0, 17.3], 0.08, '#f2e6c8'], [[0.1, 8.0], [0.1, 14.5], 0.1, '#f6f3ea'], [[-0.9, 11.0], [-0.9, 17.0], 0.07, '#f2e6c8']]);
      [[2.4, 0.4, 'arce'], [4.4, 0.1, 'olmo'], [6.8, 0.5, 'arce'], [9.6, 0.1, 'roble'], [13.0, 0.4, 'arce'], [15.6, 0.1, 'olmo'], [17.4, 0.5, 'arce'], [-1.4, 1.6, 'olmo'], [0.4, 0.9, 'arce'], [-0.2, 2.6, 'roble']].forEach(([x, z, e], i) => X.arbol(e, 0.95, x, z, 30 + i));
      X.domo();
      // detrás de la avenida: el campus que sube
      X.secreto(4.0, 3.2, 0);
      if (media) X.saber(6, mediaLab, 8.3, 3.4, 0, { etapa: 1 });
      X.saber(1, bbn, 12.5, 3.75, 0, { etapa: media ? 2 : 1 });
      X.saber(3, laboratorioLogo, 16.3, 3.3, 0, { etapa: media ? 2 : 1 });
      // entre la avenida y los puestos: la mesa de las parejas, la sala y la escuela con su autobús
      if (media) X.saber(2, salaComputacion, 10.3, 7.0, 0, { etapa: 2, abierta: true });
      X.saber(5, hennigan, 16.35, 6.95, 0, { etapa: media ? 2 : 1 });
      X.bus(14.3, 5.5, PI);
      if (media) {
        X.puestos([[12.35, 9.65], [15.1, 9.65], [12.35, 12.05], [14.85, 12.05]], 0);
        X.fila(12.3, 13.45, 0);
        X.paleta(13.6, 7.4, 0);
        X.solomon(13.65, 10.95, mirar(13.65, 10.95, 15.0, 9.8));
        X.material(11.75, 13.9, 0);
        X.parejas(17.15, 12.7, 0); X.herencia(17.35, 13.85, -0.3);
        X.papert(2.9, 5.5, PI / 2);
      } else X.llegada();
      X.cierre(7.2, 11.75);
      [[2.6, 2.6, 'olmo'], [6.2, 2.4, 'arce'], [10.3, 2.5, 'olmo'], [14.4, 2.6, 'arce'], [17.6, 5.0, 'roble'], [2.7, 6.4, 'arce'], [2.6, 8.0, 'olmo']].forEach(([x, z, e], i) => X.arbol(e, 0.85, x, z, 60 + i));
      return {
        camino: 'Memorial Drive corre por el frente (z ≈ 14,5) y dobla por la orilla de la izquierda (x ≈ 1,9); la avenida Massachusetts entra por el puente de Harvard y pasa detrás del domo (z ≈ 5,5); una vereda baja entre el domo y los puestos (x ≈ 11,3)',
        telon: 'el Charles cruza el frente (z > 15,3) y dobla por la izquierda (x < 1,3), donde Boston se levanta en la otra orilla; detrás del borde z = 2, los árboles de Cambridge',
      };
    },
    nota: 'Recomiendo esta: es la del plan y la de la realidad (el pórtico mira al río, y el río va por el borde del frente con Memorial Drive), y se reconoce de un vistazo: el agua con sus veleros abajo, el domo con su patio mirándola y Boston en la otra orilla. Nada alto queda delante del domo: la torre de Technology Square está atrás y a la derecha, y los puestos, la fila y la paleta, junto al río, quedan abajo, a mano del pulgar. El costo: el gesto queda a un costado del domo y no en su eje, todo apretado en la mitad derecha, y la sala de computación asoma detrás del ala del domo; la mitad de atrás del tablero queda más vacía.',
  },
  /* C · en diagonal: el domo de frente a la cámara a un lado, la calle con Technology Square, el edificio 20 y la escuela al otro */
  C: {
    nombre: 'En diagonal: el domo de frente a la cámara a un lado, la calle con Technology Square, el edificio 20 y la escuela al otro',
    texto: 'Una calle cruza el tablero en diagonal, del puente de Harvard (arriba) a la esquina del frente, y lo parte en dos. A la izquierda, el Gran Domo de frente a la cámara, girado como el tablero, con el patio Killian bajando hacia el pulgar: en el patio y en su boca, los cuatro puestos de los proyectos, y delante la fila de los que vienen. A la derecha de la calle, todo en fila hacia el fondo: la escuela con su autobús, la paleta de procedimientos, la sala de computación, el Media Lab, la mesa de las parejas, BBN, la torre de Technology Square y, en la esquina, el edificio 20. El Charles corre detrás del borde del fondo, con Boston enfrente.',
    losa: { x0: -1.4, z0: -4.6 },
    flujo: [1, 0],
    domo: DC,
    agua: [[[-30, -30], [30, -30], [30, 1.3], [-30, 1.3]]],
    calles: [
      { p: [[3.0, 1.0], [18.6, 16.6]], w: 0.84 },                              // la calle en diagonal, desde el puente
      { p: [[-2, 1.75], [30, 1.75]], w: 0.42 },                                // Memorial Drive, en la orilla (telón)
    ],
    veredas: [{ p: [LC(0, 3.9), LC(0, 6.5)], w: 0.3 }],
    pav: [],
    malecon: [[[-1.2, 1.35], [18, 1.35]]],
    apertura: [9.3, 12.0],
    paletaLlegada: [13.3, 9.9, 0],
    arma(K, X, fase) {
      const media = fase === 'media';
      X.telon(boston(K, 18, { semilla: 7, otono: !media }), 9.0, -2.55, 0);
      X.puente(3.0, [-2.6, 1.8], 'z');
      X.veleros([[[2.0, 0.1], [12.0, 0.1], 0.12, '#f6f3ea'], [[6.0, -0.9], [16.0, -0.9], 0.08, '#f2e6c8'], [[11.0, -0.3], [17.0, -0.3], 0.1, '#f6f3ea']]);
      [[-0.6, 3.0, 'arce'], [-0.9, 5.6, 'olmo'], [-0.5, 8.2, 'arce'], [-0.9, 11.0, 'roble'], [-0.6, 13.6, 'arce'], [-0.9, 16.4, 'olmo'], [0.8, 4.4, 'roble'], [0.7, 9.8, 'arce'], [0.8, 15.0, 'olmo']].forEach(([x, z, e], i) => X.arbol(e, 0.95, x, z, 30 + i));
      X.domo();
      // a la derecha de la calle, hacia el fondo
      X.saber(3, laboratorioLogo, 7.4, 3.25, 0, { etapa: media ? 2 : 1 });
      X.saber(1, bbn, 11.4, 3.75, 0, { etapa: media ? 2 : 1 });
      X.secreto(16.0, 2.9, 0);
      if (media) X.saber(6, mediaLab, 14.7, 6.75, 0, { etapa: 1 });
      if (media) { X.parejas(13.5, 4.75, 0); X.herencia(12.5, 5.2, 0.3); }
      if (media) X.saber(2, salaComputacion, 11.35, 7.0, 0, { etapa: 2, abierta: true });
      X.saber(5, hennigan, 16.25, 10.7, PI / 2, { etapa: media ? 2 : 1 });
      X.bus(13.9, 12.5, -PI / 4);
      if (media) {
        X.puestos([LC(-1.3, 1.65), LC(1.3, 1.65), LC(-1.3, 4.1), LC(1.15, 4.1)], DC.ry);
        X.fila(...LC(-0.4, 5.75), DC.ry);
        X.paleta(13.3, 9.9, 0);
        X.solomon(...LC(0.0, 2.95), DC.ry + PI);
        X.material(...LC(3.1, 4.3), DC.ry);
        X.papert(4.3, 2.9, PI / 4);
      } else X.llegada();
      X.cierre(...LC(0, 6.9));
      [[3.4, 3.4, 'olmo'], [3.0, 5.9, 'arce'], [9.3, 5.4, 'olmo'], [17.4, 5.4, 'arce'], [17.4, 13.6, 'olmo'], [17.3, 15.4, 'arce'], [12.2, 1.0, 'arce'], [15.6, 0.9, 'olmo'], [5.3, 0.6, 'arce']].forEach(([x, z, e], i) => X.arbol(e, 0.85, x, z, 60 + i));
      return {
        camino: 'la calle cruza en diagonal desde el puente de Harvard (x − z ≈ 2) hasta la esquina del frente; Memorial Drive corre por la orilla, detrás del borde del fondo; la vereda del patio baja por el eje del domo',
        telon: 'detrás del borde z = 2, el malecón, el Charles con sus veleros y, del otro lado, Boston (la arboleda de la orilla, las casas de ladrillo y las torres); detrás del borde x = 2, los árboles de Cambridge',
      };
    },
    nota: 'La más ceremonial: el domo de frente, simétrico, con el pórtico mirando a la cámara y el patio que baja hacia el pulgar con los puestos adentro; la calle en diagonal ordena el resto. El costo: el patio se llena (los puestos ocupan el lugar de la tortuga de la llegada); a la derecha de la calle todo queda apretado, con la paleta lejos de los puestos; y el río va detrás del domo, al revés que en la realidad (licencia), así que el pórtico no mira al agua.',
  },
};
export const VARIANTE = 'B';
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
  const v = new THREE.Vector3(), min = new THREE.Vector2(1e9, 1e9), max = new THREE.Vector2(-1e9, -1e9);
  o.traverse(h => {
    if (!h.isMesh || h.isInstancedMesh || !h.geometry) return; if (!h.geometry.boundingBox) h.geometry.computeBoundingBox(); const lb = h.geometry.boundingBox; if (lb.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(h.matrixWorld).applyMatrix4(CAM.matrixWorldInverse); min.x = Math.min(min.x, v.x); min.y = Math.min(min.y, v.y); max.x = Math.max(max.x, v.x); max.y = Math.max(max.y, v.y); }
  });
  return { min, max };
}
/* un punto en coordenadas locales de una pieza → el tablero */
function enLocal(o, lx, lz) { const ry = o.rotation.y; return [o.position.x + lx * Math.cos(ry) + lz * Math.sin(ry), o.position.z - lx * Math.sin(ry) + lz * Math.cos(ry)]; }
/* la caja de una pieza en su propio marco (sin padre) */
function cajaPropia(p) { const pa = p.parent; if (pa) pa.remove(p); p.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(p); if (pa) pa.add(p); return b; }

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE, fase = 'media', { marco = true } = {}) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), vivo = new THREE.Group(), marcas = new THREE.Group(); vivo.userData.vivo = true; g.add(quieto, vivo, marcas);
  const media = fase === 'media', llegada = !media;
  T.alto = hacerRelieve(T); T.zona = zonaDe(T);
  quieto.add(terreno(K, T, llegada));
  vivo.add(aguas(K, T));
  for (const [a, b] of T.malecon || []) quieto.add(malecon(K, a, b));
  const D = T.domo, LD = marcoDe(D);
  const bloquean = [], A = [], puestos = [];
  let dm = null, anim = null;
  const add = (o, x, z, ry = 0, s = 1, { vive = false, bloquea = true } = {}) => { o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); (vive ? vivo : quieto).add(o); if (bloquea) bloquean.push(o); return o; };
  const X = {
    telon: (o, x, z, ry) => add(o, x, z, ry, 1, { bloquea: false }),
    /* el puente de Harvard: a lo largo de x (en z = c) o de z (en x = c), de t0 a t1 */
    puente: (c, [t0, t1], eje) => { const p = puente(K, t1 - t0); add(p, eje === 'x' ? (t0 + t1) / 2 : c, eje === 'x' ? c : (t0 + t1) / 2, eje === 'x' ? 0 : PI / 2, 1, { bloquea: false }); },
    /* los veleros del Charles: cada uno navega de a hasta b */
    veleros: lista => lista.forEach(([a, b, vel, vela], i) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), h = new THREE.Group(); h.position.set((a[0] + b[0]) / 2, NIVEL + 0.04, (a[1] + b[1]) / 2); h.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      const v = velero(K, { s: 1.1, vela, semilla: i + 2, vel, L }); v.userData.x0 = 0; h.add(v); vivo.add(h);
      if (i === 0) A.push({ t: 'el Charles y sus veleros', p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], tipo: 'toca', alto: 0.95, y0: NIVEL, anillo: false, clave: 'rio' });
    }),
    arbol: (e, s, x, z, sem) => { const a = arbol(K, s * (0.9 + h3(sem, 3) * 0.2), sem, { especie: e, otono: llegada }); add(a, x, z, 0, 1, { bloquea: x > E0 && z > E0 }); },
    /* el Gran Domo con el patio Killian (el patio y sus árboles son parte del emblema: no cuentan como lo que lo tapa) */
    domo: () => {
      dm = domo(K, { etapa: media ? 2 : 1 }); dm.position.set(D.x, 0, D.z); dm.rotation.y = D.ry; g.add(dm);
      const pt = patio(K, { semilla: 2, otono: llegada, arboles: media });   // a la llegada, sin los árboles del patio: la tortuga se ve entera pt.position.set(D.x, 0, D.z); pt.rotation.y = D.ry; quieto.add(pt);
      A.push({ t: 'el Gran Domo', p: LD(0, -1.15), tipo: 'toca', alto: 3.55, y0: 0, anillo: false, clave: 'domo' });
    },
    /* un edificio de los saberes (salas.js), con su ancla al frente */
    saber: (n, fn, x, z, ry, op) => {
      const p = fn(K, op), b = cajaPropia(p), vive = fn === salaComputacion;
      add(p, x, z, ry, 1, { vive });
      A.push({ t: SABER[n], p: enLocal(p, (b.min.x + b.max.x) / 2, Math.min(b.max.z, 0.9) + 0.25), tipo: 'saber', alto: Math.max(0.7, b.max.y) + 0.35, y0: 0, clave: 'saber' + n });
      return p;
    },
    bus: (x, z, ry) => add(autobus(K), x, z, ry),
    parejas: (x, z, ry) => { add(parejas(K), x, z, ry, 1, { vive: true }); A.push({ t: SABER[4], p: [x, z + 0.55], tipo: 'saber', alto: 1.25, y0: 0, clave: 'saber4' }); },
    herencia: (x, z, ry) => {
      const m = mesa(K, { w: 0.42, d: 0.32, h: 0.34 }); add(m, x, z, ry);
      const l = libroVygotsky(K); l.scale.setScalar(1.6); l.position.set(x, 0.34, z); l.rotation.y = ry; vivo.add(l);
      A.push({ t: 'la herencia: Vygotsky', p: [x, z], tipo: 'toca', alto: 1.3, y0: 0, clave: 'herencia' });
    },
    /* el edificio 20 con su ventana encendida y, en su alféizar, la figurita de barro del Golem (las letras ámbar) y el libro de Wiener */
    secreto: (x, z, ry) => {
      const e = edificio20(K, { etapa: 1, luz: 1 }); add(e, x, z, ry);
      const al = K.malla(K.caja(0.28, 0.022, 0.1), '#d9d1bd', O(0.001)); al.position.set(-0.8, 0.705, 0.36); e.add(al);
      const f = figuraGolem(K); f.position.set(-0.845, 0.716, 0.37); f.rotation.y = 0.3; f.userData.letras.material.color.set('#ffcf6a'); e.add(f);
      const l = libroGolem(K); l.position.set(-0.725, 0.716, 0.345); l.rotation.set(-0.17, -0.15, 0); e.add(l);
      A.push({ t: 'el edificio 20, de noche', p: enLocal(e, -0.8, 0.4), tipo: 'secreto', alto: 1.35, y0: 0, clave: 'secreto' });
    },
    /* los cuatro puestos del gesto, en sus estados de media época, con su anillo naranja */
    puestos: (lista, ry) => {
      lista.forEach(([x, z], i) => {
        const [estado, figura, etapa] = MEDIA.puestos[i], p = puesto(K, { estado, figura, etapa, semilla: 3 + i * 2 });
        add(p, x, z, ry, 1, { vive: true });
        const c = enLocal(p, 0.0, 0.25); marcas.add(anillo(K, c[0], 0, c[1], TIPO_ANCLA.gesto[0], 0.36)); puestos.push({ p: c, estado });
      });
      const cx = lista.reduce((s, q) => s + q[0], 0) / lista.length, cz = lista.reduce((s, q) => s + q[1], 0) / lista.length;
      A.push({ t: 'los proyectos: instruir a la tortuga', p: [cx, cz], tipo: 'gesto', alto: 1.25, y0: 0, anillo: false, clave: 'puestos' });
    },
    fila: (x, z, ry) => {
      const f = filaProyectos(K, MEDIA.fila, { definidos: MEDIA.definidos, etapa: 'pantalla', semilla: 7 }); add(f, x, z, ry, 1, { vive: true });
      A.push({ t: 'la fila: lo que viene', p: enLocal(f, 1.45, 0.5), tipo: 'gesto', alto: 1.0, y0: 0, clave: 'fila' });
    },
    paleta: (x, z, ry, definidos = MEDIA.definidos) => {
      const p = paleta(K, { definidos, forma: 'a', nueva: definidos.length > 1 }); add(p, x, z, ry, ESC_PALETA, { vive: true });
      A.push({ t: 'la paleta de procedimientos', p: enLocal(p, 0, 0.5), tipo: 'gesto', alto: p.userData.alto * ESC_PALETA + 0.3, y0: 0, clave: 'paleta' });
    },
    solomon: (x, z, r) => { add(solomon(K, 0, 0, 0, { pose: 'narrar' }), x, z, r, 1, { vive: true }); A.push({ t: 'Cynthia Solomon', p: [x, z], tipo: 'toca', alto: 1.35, y0: 0, clave: 'solomon' }); },
    papert: (x, z, r) => { add(papert(K, 0, 0, 0, { pose: 'andar' }), x, z, r, 1, { vive: true }); A.push({ t: 'llega Papert', p: [x, z], tipo: 'toca', alto: 1.4, y0: 0, clave: 'papert' }); },
    material: (x, z, ry) => {
      const m = mesa(K, { w: 0.5, d: 0.34, h: 0.3 }); add(m, x, z, ry);
      const c = cajaMaterial(K); c.scale.setScalar(2.4); c.position.set(x, 0.3, z); c.rotation.y = ry; vivo.add(c);
      A.push({ t: 'los disquetes', p: [x, z], tipo: 'luz', alto: 1.15, y0: 0, clave: 'material' });
    },
    cierre: (x, z) => A.push({ t: 'el cierre: la tortuga sale', p: [x, z], tipo: 'toca', alto: media ? 0.85 : 1.6, y0: 0, anillo: media ? true : false, clave: 'cierre' }),
    /* LA LLEGADA (hacia 1969): en el patio, la gran hoja de papel, la tortuga amarilla con su cable al teletipo, dos niños y
       Cynthia Solomon; la paleta vacía junto al patio; la maestra con dos niños de la escuela que mira desde la vereda */
    llegada: () => {
      const s = new THREE.Group(); s.position.set(D.x, 0, D.z); s.rotation.y = D.ry; vivo.add(s);
      const P = [0.55, 2.05], w = 2.1, d = 1.55;
      const papel = papelDibujo(K, 'casa', { w, d, avance: 0.6, grueso: 0.045 }); papel.position.set(P[0], 0.004, P[1]); s.add(papel);
      const tort = tortugaPiso(K, { r: 0.21, variante: 'amarilla' }); s.add(tort);
      const tt = teletipo(K); tt.position.set(-1.7, 0, 1.55); tt.rotation.y = 0.5; s.add(tt);
      const c0 = [-1.62, 0.36, 1.6], A0 = [P[0] - w / 2 - 0.1, 0.012, P[1] - 0.2];
      s.add(cable(K, [c0, [-1.5, 0.15, 1.75], [-1.2, 0.012, 1.9], [(c0[0] + A0[0]) / 2, 0.012, 1.95], A0], { r: 0.012 }));
      const s1 = segmento(K, { r: 0.012 }), s2 = segmento(K, { r: 0.012 }); s.add(s1, s2);
      const n1 = gente(K, P[0] + w / 2 + 0.2, P[1] - 0.1, 0, { tipo: 'nina70', semilla: 4, pose: 'agachado' });
      const n2 = gente(K, P[0] - w / 2 + 0.1, P[1] + d / 2 + 0.25, 0, { tipo: 'nino70', semilla: 7, pose: 'senal' });
      const so = solomon(K, -1.45, 2.2, mirar(-1.45, 2.2, P[0], P[1]), { pose: 'narrar' });
      s.add(n1, n2, so);
      const fijar = f => {
        papel.userData.avance(f); const [px, pz, r] = papel.userData.punto(f), x = P[0] + px - Math.sin(r) * 0.02, z = P[1] + pz - Math.cos(r) * 0.02;
        tort.position.set(x, 0.008, z); tort.rotation.y = r;
        const cn = [x, tort.userData.conector[1] + 0.008, z], B = [(A0[0] + x) / 2, 0.26, (A0[2] + z) / 2]; s1.set(A0, B); s2.set(B, cn);
        n1.rotation.y = mirar(n1.position.x, n1.position.z, x, z); n2.rotation.y = mirar(n2.position.x, n2.position.z, x, z);
      };
      fijar(0.7); anim = t => fijar(0.55 + 0.4 * ((t / 24 + 0.4) % 1));
      const pc = LD(0, 2.1), sp = LD(-1.45, 2.2);
      puestos.push({ p: pc, estado: 'llegada' });
      marcas.userData.llegada = true;
      A.push({ t: 'Cynthia Solomon', p: sp, tipo: 'toca', alto: 1.35, y0: 0, clave: 'solomon' });
      X.paletaLlegada();
      // la maestra de la escuela pública con dos niños, en la vereda del patio
      const v = LD(3.4, 4.6), vr = D.ry + PI + 0.5;
      [['maestra', 0, 0], ['nino70', 0.35, 0.25], ['nina70', -0.3, 0.3]].forEach(([tipo, dx, dz], i) => { const q = LD(3.4 + dx, 4.6 + dz); add(gente(K, 0, 0, 0, { tipo, semilla: 2 + i, pose: 'quieto' }), q[0], q[1], vr, 1, { vive: true }); });
      void v;
    },
    paletaLlegada: () => { const q = T.paletaLlegada || LD(4.9, 5.3); X.paleta(q[0], q[1], q[2] ?? D.ry, []); },
  };
  const R = T.arma(K, X, fase);
  // lo que se mide antes de fundir
  g.updateMatrixWorld(true);
  const visto = domoVisto(dm, D, bloquean);
  const sprites = [];
  for (const a of A) { if (llegada && !['domo', 'solomon', 'rio', 'paleta'].includes(a.clave)) continue; const m = ancla(K, a.t, a.p[0], a.p[1], a.y0, a.tipo, { alto: a.alto, poste: a.anillo !== false }); marcas.add(m); sprites.push({ t: a.t, s: m.userData.rotulo }); }
  g.updateMatrixWorld(true);
  separar(sprites);
  const pisa = pisados(sprites);
  const cel = celular(dm, puestos, [quieto, vivo], T.apertura);
  const ap = T.apertura, marcoS = marco ? marcoCelular(K, new THREE.Vector3(ap[0] - 10, 0, ap[1] - 10), cajaCam(raiz)) : null;
  fundir(K, quieto, 0.008);
  raiz.userData.tablero = T;
  const pct = v => Math.round(v * 100) + ' %';
  const vista = `El domo a la vista desde la cámara: ${pct(visto)} (rayos desde ${N_PUNTOS} puntos de sus columnas, su cúpula y sus alas hacia la cámara).`;
  const rot = media ? (pisa.length ? `Rótulos que se pisan: ${pisa.join('; ')}.` : 'Ningún rótulo pisa a otro.') : '';
  const lista = A.map(a => `${a.clave.toUpperCase()} («${a.t}») en ${xz(a.p)}`).join('; ');
  const motor = ` Las anclas: ${lista}; las puertas de los puestos en ${puestos.map(c => xz(c.p)).join(', ')}; el camino: ${R.camino}; el telón: ${R.telon}.`;
  return { raiz, motor, vista, rot, cel, visto, pisa, marcoS, puestos: puestos.length, anim };
}
/* cuánto del domo se ve: rayos desde las diez columnas (arriba y al medio), la cúpula, el ático y las alas, hacia la cámara */
const PUNTOS = (() => {
  const l = [];
  for (let i = 0; i < 10; i++) { const x = -1.71 + i * 0.38; l.push([x, 1.35, 0.3], [x, 0.75, 0.3]); }
  l.push([0, 3.0, -1.15], [0.9, 2.45, -1.15], [-0.9, 2.45, -1.15], [0, 2.45, -0.2], [1.5, 1.85, 0.3], [-1.5, 1.85, 0.3]);
  for (const s of [-1, 1]) l.push([s * 3.4, 1.6, 3.75], [s * 3.4, 0.8, 3.75], [s * 2.9, 1.3, 1.5], [s * 2.9, 1.3, 0.2], [s * 3.2, 1.5, -0.6]);
  return l;
})();
const N_PUNTOS = PUNTOS.length;
function domoVisto(d, D, bloquean) {
  if (!d) return 1;
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(); let n = 0;
  d.updateMatrixWorld(true);
  for (const p of PUNTOS) {
    v.set(...p);
    // las caras que no miran a la cámara (las del costado de un domo girado) no cuentan como tapadas
    v.applyMatrix4(d.matrixWorld); ray.set(v.addScaledVector(DIR, 0.03), DIR); ray.far = 60;
    if (!ray.intersectObjects(bloquean, true).length) n++;
  }
  return n / PUNTOS.length;
}
/* separa los rótulos: en el orden de las anclas, cada uno sube de a poco hasta no pisar a ninguno de los ya puestos */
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
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (Math.abs(a.x - b.x) < a.w + b.w + 0.03 && Math.abs(a.y - b.y) < a.h + b.h + 0.03) out.push(`«${a.t}» con «${b.t}»`); }
  return out;
}
/* el celular vertical (390 × 844) con la proyección del juego */
function celular(dm, puestos, grupos, ap) {
  const sx = (x, z, cx, zoom, u0) => cx + ((x - z) - u0) * 32 * zoom;
  const sy = (x, yy, z, cy, zoom, v0) => cy + ((x + z) - v0) * 16 * zoom - yy * PXY * zoom;
  const cyC = 168 + (844 - 168 - 150) / 2 + 24 * ZM; let ymin = 1e9;
  const v = new THREE.Vector3();
  for (const grp of [...grupos, dm]) grp.traverse(o => { if (!o.isMesh || !o.geometry || o.isSprite) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const lb = o.geometry.boundingBox; if (lb.isEmpty()) return; const m = o.matrixWorld;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(m); ymin = Math.min(ymin, sy(v.x + 10, v.y, v.z + 10, cyC, ZM, 20)); } });
  const cyA = (BANDA[0] + BANDA[1]) / 2, u0 = ap[0] - ap[1], v0 = ap[0] + ap[1];
  let tx0 = 1e9, tx1 = -1e9, ty0 = 1e9, ty1 = -1e9;
  dm.updateMatrixWorld(true);
  dm.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry) return; const P = o.geometry.getAttribute('position');
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const X_ = sx(v.x + 10, v.z + 10, 195, ZC, u0), Y_ = sy(v.x + 10, v.y, v.z + 10, cyA, ZC, v0); tx0 = Math.min(tx0, X_); tx1 = Math.max(tx1, X_); ty0 = Math.min(ty0, Y_); ty1 = Math.max(ty1, Y_); } });
  const corte = Math.max(0, -tx0) + Math.max(0, tx1 - 390) + Math.max(0, BANDA[0] - ty0) + Math.max(0, ty1 - BANDA[1]);
  let dentro = 0, ymed = 0;
  for (const c of puestos) { const [x, z] = c.p, X_ = sx(x, z, 195, ZC, u0), Y_ = sy(x, 0, z, cyA, ZC, v0); if (X_ > 22 && X_ < 368 && Y_ > BANDA[0] && Y_ < BANDA[1]) dentro++; ymed += Y_ / puestos.length; }
  const tercio = (ymed - BANDA[0]) / (BANDA[1] - BANDA[0]);
  const llegada = puestos.length === 1 && puestos[0].estado === 'llegada';
  const cuenta = llegada ? `la tortuga del patio ${dentro ? 'entra' : 'queda fuera'}, a ${tercio > 0.62 ? 'un tercio del borde de abajo' : tercio > 0.45 ? 'media pantalla, algo abajo' : 'media pantalla, arriba'}` : `entran ${dentro} de los ${puestos.length} puestos del gesto, en el ${tercio > 0.62 ? 'tercio de abajo' : tercio > 0.45 ? 'medio, algo abajo' : 'medio de arriba'} de la pantalla (a mano del pulgar ${tercio > 0.5 ? 'sí' : 'a medias'})`;
  return { ymin, tope: ymin - 168, corte: Math.round(corte), ty0: Math.round(ty0), caja: [tx0, tx1, ty0, ty1].map(Math.round), dentro, tercio,
    texto: `Celular vertical (390 × 844, la cámara del juego): en la vista completa (⌂, zoom ${f1(ZM)}) lo más alto queda ${ymin >= 168 ? `${Math.round(ymin - 168)} px bajo el HUD` : `${Math.round(168 - ymin)} px detrás del HUD (se corta)`}. Al abrir (1,75 ×, zoom ${f1(ZC)}, centrada en ${xz(ap)}; el marco azul): el domo ${Math.round(corte) ? `se corta ${Math.round(corte)} px` : `entra entero (la cúpula en y = ${Math.round(ty0)}, de ${Math.round(tx0)} a ${Math.round(tx1)} px de ancho)`}; ${cuenta}.` };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala del kit: el domo (7,8 × 5,8, alto 3,05), los edificios de los saberes, los puestos del gesto y el telón con el Charles, el puente de Harvard y Boston. Las tres composiciones a media época (cuatro puestos en distintos estados, uno con su error; la paleta con dos procedimientos; cuatro edificios en etapa 2) y, al final, la recomendada tal como se ve a la llegada. Anillos ámbar: los seis saberes; naranjas: el gesto (cada puesto, la fila y la paleta); azules: lo demás que se toca; violeta: la ventana del secreto; verde: los disquetes. El marco azul es lo que ve un celular vertical al abrir', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  const animar = M => (t, dt) => { if (M.marcoS && !M.marcoS.parent) M.raiz.add(M.marcoS); animarTodo(M.raiz, t, dt); if (M.anim) M.anim(t); };
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const marco = !new URLSearchParams(location.search).has('sinmarco');
  window.__mit = window.__mit || {};
  const out = ORDEN.map(v => {
    const T = TABLEROS[v], M = maqueta(K, v, 'media', { marco });
    window.__mit['tablero' + v] = { visto: M.visto, pisa: M.pisa, cel: M.cel };
    return { g: M.raiz, pieza: M.raiz, nombre: T.nombre, texto: T.texto, nota: `${T.nota} ${M.vista} ${M.rot} ${M.cel.texto} Costo: ${Math.round(tri(M.raiz) / 1000)} k triángulos.`, luz: LUCES.dia,
      motor: `El motor de la época tendría que declarar el domo con su patio (no se camina por dentro), el agua del Charles con su malecón, las calles, los ${M.puestos} puestos (los blancos de #tortuga), la fila y la paleta, las anclas de los seis saberes, la mesa del material (la querencia de los disquetes), la ventana del secreto y el sitio de la consejera.` + M.motor,
      reco: v === VARIANTE, anim: animar(M) };
  });
  const L = maqueta(K, VARIANTE, 'llegada', { marco });
  window.__mit.tableroLlegada = { visto: L.visto, cel: L.cel };
  out.push({ g: L.raiz, pieza: L.raiz, etq: 'La llegada · ' + VARIANTE, nombre: 'La recomendada a la llegada: otoño de 1969', luz: LUCES.dia,
    texto: 'Lo que se ve al cruzar: el otoño de Cambridge, con los arces rojos y los olmos amarillos. En el patio Killian, frente al pórtico, una gran hoja de papel pegada con cinta; la tortuga amarilla (la primera, la del MIT, con su cable al teletipo) avanza dibujando una casa; una niña se agacha a mirarla, un niño la sigue señalando y Cynthia Solomon les enseña junto al teletipo. La maestra mira desde la vereda con dos niños de su escuela. Todavía no hay sala de computación, ni Media Lab, ni puestos: la paleta de procedimientos está vacía, con sus huecos marcados; BBN, Technology Square y la escuela, en su primera etapa; el edificio 20 al borde. El Charles con sus veleros y Boston enfrente.',
    nota: `${L.vista} ${L.cel.texto} Licencia: en 1969 la tortuga dibujaba en el piso del laboratorio, no en el patio (el plan acerca el laboratorio, que estaba en Technology Square); aquí sale al patio para que la primera vista diga «el MIT» y «Logo» a la vez.`, motor: 'Momento del laboratorio sugerido: «mit» (la llegada).', anim: animar(L) });
  return out;
}
