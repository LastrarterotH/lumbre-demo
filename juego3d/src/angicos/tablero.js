/* ============================================================
   angicos/tablero · fila 5 de la hoja: EL TABLERO (docs/era13-plan.md, «El lugar: la llegada, el héroe y el tablero» y
   «El gesto: ELEGIR LA PALABRA»)
   Las tres composiciones del tablero entero de Angicos (época id 13, Rio Grande do Norte, Brasil, verano de 1963: las 40
   horas de Freire) con las piezas de las filas 1 a 4, más la recomendada tal como se ve A LA LLEGADA (enero de 1963, al
   atardecer: la calle de tierra, la gente que llega con su silla al hombro, la primera ficha encendida, el mural vacío) y la
   misma con la luz de día del juego (la época vive al atardecer y de noche: todo tiene que leerse también de día).
   La isla es la de las otras épocas: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la
   esquina de x + z chicas), con su franja de telón detrás de los dos bordes del fondo: la caatinga, las serras y el Pico do
   Cabugi contra el cielo.
   Lo que va en cada tablero (las ANCLAS, con nombre): la sala del círculo con la ficha proyectada (el emblema, que en el
   juego es además donde se abre el gesto #palabra); los otros cuatro círculos del pueblo (la casa, el patio, la cárcel y el
   árbol: los blancos del gesto, con un anillo naranja); el MURAL de las familias silábicas (el marcador de progreso de la
   época); la Matriz de São José con su cruzeiro y su plaza; los seis saberes, la cárcel (es uno de los cuatro círculos: el de
   Marcos Guerra) y la feria; Marcos Guerra; por dónde llega Freire desde Recife (el camino de Natal); la teleaula (la herencia
   de Skinner, que es también el saber 5); las palabras (el material, abajo, a mano del pulgar); la última casa que da a la
   caatinga (el secreto, al borde); la plaza de la hora 40 (el cierre) y el telón.
   LA ESCALA: todas las piezas van a la escala del kit (1 = una baldosa, la gente mide ~0,9), salvo la Matriz, que va a 1,4
   para dominar como héroe (la vara: alto ≥ 3, huella ≥ 4 × 3); los círculos miden 4,7 × 3 cada uno y son lo más grande del
   pueblo después de ella, porque son el gesto.
   Lo que se mide y se escribe en cada tarjeta: cuánto se ve desde la cámara de la ficha encendida, de la Matriz y de la cima
   del Cabugi (rayos hacia la cámara); si algún rótulo pisa a otro; si alguna pieza se monta sobre otra o se sale de la isla;
   y lo que ve un celular vertical de 390 × 844 con la proyección del juego (como en Conwy: fitZoom, 168 px de HUD arriba y
   150 abajo; la cámara de apertura a 1,75 × fitZoom), dibujado en la tarjeta como un marco azul.
   Exporta TABLEROS, VARIANTE, maqueta(K, variante, fase) para el juego, y FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  AN, TONOS_TIERRA, TONOS_CALLE, TONOS_PLAZA, pon, r2, O, h3, fundir, propia, animarTodo, mirar, casa, FACHADAS, matriz, cruzeiro,
  cabugi, mandacaru, xiquexique, juazeiro, algaroba, carnauba, matorral, lajedo, matas, banco, tamborete, pote, gente, LUCES,
} from './comun.js';
import { circulo, M as MCI } from './circulo.js';
import { circuloLugar, tiraFamilias } from './palabra.js';
import { escuela, casaPalabras, casaFichas, teleaula, plazaHora40, feria } from './saberes.js';
import { freire, guerra, benzedeira, ninaEscucha, coordinadora, libreta, tiraPalabra } from './gente.js';

const PI = Math.PI, E0 = 2, E1 = 18, F = PI / 4, SQ = Math.SQRT2, SMAT = 1.4;
const DIR = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2);
const CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100); CAM.position.copy(DIR).multiplyScalar(40); CAM.lookAt(0, 0, 0); CAM.updateMatrixWorld();
/* la proyección del juego en el celular vertical: px por unidad de la cámara a zoom 1, el zoom de la vista completa y el de apertura */
const PXU = 32 * SQ, PXY = PXU * Math.cos(PI / 6);
const ZM = Math.min((390 - 20) / (16 * 66), (844 - 168 - 150 - 24) / (16 * 34 + 90)), ZC = Math.min(0.78, ZM * 1.75), BANDA = [168, 694];
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
/* de (u, v), el plano de la cámara (u a la derecha, v hacia ella), al tablero; el centro (10, 10) es (0; 14,1) */
const D2 = (u, v) => [(v + u) / SQ, (v - u) / SQ];
/* el radio del Cabugi (en fracciones de r) a una altura dada (en fracciones del alto): el perfil de cabugi() en comun.js */
const PERFIL = [[1.0, 0], [0.86, 0.05], [0.66, 0.15], [0.48, 0.32], [0.34, 0.55], [0.24, 0.78], [0.17, 0.92], [0.11, 0.985], [0, 1.0]];
const perfilCabugi = k => { for (let i = 1; i < PERFIL.length; i++) if (k <= PERFIL[i][1]) { const [a0, b0] = PERFIL[i - 1], [a1, b1] = PERFIL[i]; return a0 + (a1 - a0) * (k - b0) / (b1 - b0); } return 0; };
/* la caatinga del telón que comparten las tres composiciones (en el tablero; se salta lo que cae dentro del Cabugi) */
const TELON = [[-1.8, 3.6], [1.2, 8.8], [-1.6, 13.4], [1.1, 14.6], [-0.4, 17.4], [-2.0, 10.4], [1.3, 4.4], [4.6, 0.9], [7.0, -1.8], [10.4, 0.6], [14.4, -1.6], [17.4, -0.6], [9.2, -2.6], [-2.1, -2.4], [1.4, -0.6]];
/* el giro que lleva el +x local de una pieza de a hacia b (para el camión, que avanza por su +x) */
const rumbo = (a, b) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
/* la luz de la tarde del tablero: la del atardecer de la hoja, un poco menos naranja para que la tierra no se queme */
const TARDE = { ...LUCES.atardecer, cielo: ['#ffe4c4', '#a88f74', 1.15], sol: ['#ffb27e', 2.35], dir: [0.85, 0.5, 0.35] };
const TONOS_CAAT = ['#d2c6a3', '#cbbf9b', '#d7ccab', '#c6ba96', '#cec29e'];
const TONOS_CAATV = ['#bdc391', '#b4bb89', '#c4c899'];
const TONOS_MANCHA = ['#d9bf93', '#d4b98b', '#ddc49b'];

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
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[k].t, depthTest: false, transparent: true })); s.scale.set(0.42 * TEX[k].a, 0.42, 1); s.renderOrder = 10; return s;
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

/* ---------- las zonas del suelo ---------- */
function dPoli(p, x, z) {
  let d = 1e9;
  for (let i = 0; i < p.length - 1; i++) {
    const [ax, az] = p[i], [bx, bz] = p[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)); d = Math.min(d, Math.hypot(x - ax - t * vx, z - az - t * vz));
  }
  return d;
}
function dentroPoli(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, zi] = p[i], [xj, zj] = p[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
  return c;
}
function zonaDe(T) {
  return (x, z) => {
    for (const c of T.calles) if (dPoli(c.p, x, z) < c.w / 2) return 'calle';
    for (const p of T.plazas || []) if (dentroPoli(p, x, z)) return 'plaza';
    if (x < E0 || z < E0 || x > E1 || z > E1) return 'telon';
    return 'tierra';
  };
}

/* ---------- el suelo: la tierra clara del sertón con sus zonas, la losa con su corte ---------- */
function terreno(K, T, verde) {
  const R = 0.25, { x0, z0 } = T.losa, nx = Math.round((E1 - x0) / R), nz = Math.round((E1 - z0) / R);
  const pos = [], col = [], c = new THREE.Color();
  const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3) + (h3(Math.floor(x * 2), Math.floor(z * 2), 5) - 0.5) * 0.18;
  const tono = (x, z) => {
    const zn = T.zona(x, z);
    if (zn === 'calle') return veteado(TONOS_CALLE, x, z);
    if (zn === 'plaza') return veteado(TONOS_PLAZA, x, z);
    if (zn === 'telon') return verde && mancha(x, z) > 0.72 ? veteado(TONOS_CAATV, x, z) : veteado(TONOS_CAAT, x, z);
    return mancha(x, z) > 0.8 ? veteado(TONOS_MANCHA, x, z) : veteado(TONOS_TIERRA, x, z);
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x = x0 + i * R, z = z0 + j * R;
    c.set(tono(x + R / 2, z + R / 2));
    for (const [a, b] of [[0, 0], [0, R], [R, 0], [0, R], [R, R], [R, 0]]) { pos.push(x + a, 0, z + b); col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const g = new THREE.Group();
  g.add(K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }));
  // la losa: capas de tierra y roca, con el corte que se ve en las dos caras de la cámara
  const w = E1 - x0, d = E1 - z0;
  for (const [ya, yb, cc] of [[-0.09, -0.004, AN.tierraD], [-0.3, -0.09, AN.tierraS], [-0.52, -0.3, AN.rocaD], [-0.9, -0.52, AN.rocaS]]) {
    const b = K.malla(K.caja(r2(w), r2(yb - ya), r2(d)), cc, { grosor: 0.012, sombra: false, recibe: false }); b.position.set(x0 + w / 2, (ya + yb) / 2, z0 + d / 2); g.add(b);
  }
  return g;
}

/* ---------- las huellas: rectángulos locales llevados al tablero, para medir solapes y bordes ---------- */
function esquinas(x, z, ry, s, [a0, a1, b0, b1]) {
  const co = Math.cos(ry), si = Math.sin(ry);
  return [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([lx, lz]) => [x + (lx * co + lz * si) * s, z + (-lx * si + lz * co) * s]);
}
function sePisan(P, Q, tol = 0.04) {
  for (const poli of [P, Q]) for (let i = 0; i < 4; i++) {
    const [ax, az] = poli[i], [bx, bz] = poli[(i + 1) % 4], nx = az - bz, nz = bx - ax, L = Math.hypot(nx, nz);
    const pr = R => R.map(([x, z]) => (x * nx + z * nz) / L), p = pr(P), q = pr(Q);
    if (Math.max(...p) - tol <= Math.min(...q) || Math.max(...q) - tol <= Math.min(...p)) return false;
  }
  return true;
}
/* un punto en coordenadas locales de una pieza → el tablero */
function enLocal(o, lx, lz) { const ry = o.rotation.y, s = o.scale.x; return [o.position.x + (lx * Math.cos(ry) + lz * Math.sin(ry)) * s, o.position.z + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * s]; }

/* ---------- lo propio del tablero ---------- */
/* el camión «pau-de-arara» del camino de Natal: la cabina redonda, la carrocería de tablas con sus barandas y los bancos */
function camion(K) {
  const g = new THREE.Group(), C = '#5f7f6a', CD = '#465f50';
  pon(g, K.malla(K.caja(1.25, 0.08, 0.5), '#2a2a2e', O(0.0015)), 0, 0.17, 0);                                 // el chasis
  pon(g, K.malla(K.caja(0.32, 0.26, 0.46), C, O(0.002)), 0.45, 0.34, 0);                                       // el capó
  pon(g, K.malla(K.caja(0.3, 0.42, 0.5), C, O(0.002)), 0.18, 0.42, 0);                                         // la cabina
  pon(g, K.malla(K.caja(0.31, 0.04, 0.52), CD, O(0.001)), 0.18, 0.65, 0);
  pon(g, K.malla(K.caja(0.02, 0.15, 0.4), '#9bb6c2', { sinTinta: true }), 0.335, 0.5, 0);                     // el parabrisas
  pon(g, K.malla(K.caja(0.06, 0.08, 0.42), '#c8c4b8', O(0.001)), 0.62, 0.3, 0);                                 // la parrilla
  pon(g, K.malla(K.caja(0.66, 0.06, 0.52), AN.maderaL, O(0.0015)), -0.33, 0.24, 0);                            // la carrocería
  for (const s of [-1, 1]) for (const y of [0.36, 0.5]) pon(g, K.malla(K.caja(0.66, 0.04, 0.03), AN.madera, O(0.001)), -0.33, y, s * 0.25);
  for (const s of [-1, 1]) for (const x of [-0.63, -0.33, -0.03]) pon(g, K.malla(K.caja(0.035, 0.32, 0.035), AN.maderaD, O(0.001)), x, 0.4, s * 0.25);
  pon(g, K.malla(K.caja(0.04, 0.3, 0.52), AN.madera, O(0.001)), -0.65, 0.4, 0);
  for (const [x, z] of [[0.42, 0.25], [0.42, -0.25], [-0.38, 0.25], [-0.38, -0.25]]) { const r = K.malla(K.cilindro(0.11, 0.11, 0.08, 12), '#232326', O(0.0012)); r.rotation.x = PI / 2; r.position.set(x, 0.11, z); g.add(r); }
  return g;
}
/* la última casa (el secreto): la casa de cal con su corredor bajo el alero, la benzedeira en su tamborete con el ramo y la
   niña que escucha a sus pies; la puerta mira a +z */
function ultimaCasa(K, gente_, x, z, ry, y = 0) {
  const g = new THREE.Group();
  const c = casa(K, { w: 1.15, d: 0.8, muro: AN.cal, barra: AN.ocre, puerta: AN.verde, ventanas: 1, lado: -1, semilla: 77 }); g.add(c);
  pon(g, K.malla(K.caja(1.3, 0.04, 0.42), AN.calS, O(0.0015)), 0, 0.02, 0.6);                                  // la tarima del corredor
  const al = K.malla(K.caja(1.35, 0.03, 0.46), AN.teja, { ...O(0.0012), sombra: false }); al.position.set(0, 0.62, 0.6); al.rotation.x = 0.16; g.add(al);
  for (const sx of [-0.6, 0.6]) pon(g, K.malla(K.cilindro(0.02, 0.024, 0.6, 6), AN.maderaD, O(0.001)), sx, 0.3, 0.8);
  const t = tamborete(K); t.position.set(0.18, 0.04, 0.62); g.add(t);
  g.position.set(x, y, z); g.rotation.y = ry;
  const [bx, bz] = enLocal(g, 0.18, 0.62), [nx, nz] = enLocal(g, 0.52, 0.8);
  const b = benzedeira(K, bx, bz, ry + 0.95, { e: { asiento: 0.205 } }); b.position.y = y + 0.04; gente_.add(b);
  const n = ninaEscucha(K, nx, nz, mirar(nx, nz, bx, bz), { semilla: 3 }); n.position.y = y + 0.04; gente_.add(n);
  return g;
}
/* las palabras (el material): el sitio donde se recogen, con la coordinadora que anota, el pote del agua y las tiras en el suelo */
function sitioPalabras(K, gente_, x, z, ry, conGente = true) {
  const g = new THREE.Group();
  const p = pote(K); p.position.set(-0.35, 0, -0.1); g.add(p);
  const tb = tamborete(K); tb.position.set(0.3, 0, 0.05); g.add(tb);
  const l = libreta(K); l.scale.setScalar(1.5); l.rotation.x = -PI / 2; l.position.set(0.3, 0.2, 0.05); g.add(l);
  ['CHUVA', 'INVERNO', 'MEDO', 'CORAGEM'].forEach((w, i) => { const t = tiraPalabra(K, w); t.scale.setScalar(1.6); t.rotation.x = -PI / 2; t.rotation.z = (h3(i, 4) - 0.5) * 0.6; t.position.set(-0.15 + (i % 2) * 0.45, 0.012, 0.42 + Math.floor(i / 2) * 0.22); g.add(t); });
  g.position.set(x, 0, z); g.rotation.y = ry;
  if (conGente) {
    const [cx, cz] = enLocal(g, 0.55, -0.15), [lx, lz] = enLocal(g, -0.1, -0.45);
    gente_.add(coordinadora(K, cx, cz, mirar(cx, cz, lx, lz), { semilla: 12, lleva: 'cuaderno' }));
    gente_.add(gente(K, lx, lz, mirar(lx, lz, cx, cz), { tipo: 'lavandera', semilla: 6, lleva: 'trouxa', pose: 'narrar' }));
  }
  return g;
}

/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara su losa (hasta dónde llega el telón), sus calles y plazas (polilíneas y polígonos en el tablero), el sitio
   de apertura del celular, y arma(K, X, fase) pone las piezas ('media': media época; 'llegada': la primera vista). Las de A y
   B se escriben en (u, v), el plano de la cámara, con D2; los círculos, el emblema y la Matriz miran a la cámara (giro F).
   ============================================================ */
const FN = { escuela, casaPalabras, casaFichas, teleaula, plazaHora40, feria };
const SABER = {
  escuela: '1 · la campaña y la cartilla', casaPalabras: '2 · escuchar al pueblo', casaFichas: '3 · las fichas de cultura',
  teleaula: '5 · pasos chicos (Skinner)', plazaHora40: '6 · la hora 40', feria: 'la feria del sábado',
};
const LUGAR = { casa: 'el círculo de la casa', patio: 'el círculo del patio', carcel: 'la cárcel: el círculo de Guerra', arbol: 'el círculo del árbol' };
/* las huellas de las piezas, en coordenadas locales (lo que de verdad ocupa el suelo, sin lo que sobresale arriba) */
const HUELLA = {
  emblema: [-2.12, 2.12, -1.5, 1.72], casa: [-2.18, 2.55, -1.31, 1.69], patio: [-2.18, 2.55, -1.3, 1.69], carcel: [-2.18, 2.55, -1.31, 1.62], arbol: [-2.45, 2.54, -1.6, 1.84],
  matriz: [-0.9, 1.31, -1.31, 1.76], mural: [-2.0, 2.0, -0.25, 0.37],
};
export const TABLEROS = {
  /* A · la calle principal en diagonal, de la esquina del frente a la plaza del fondo, con la sala del círculo al centro */
  A: {
    nombre: 'La calle principal en diagonal, con la sala del círculo al centro y la Matriz y el Cabugi al fondo',
    texto: 'La calle de tierra sube en diagonal desde la esquina del frente hasta la plaza de la Matriz, al fondo, y el Cabugi se alza detrás, contra el cielo: es la línea del ojo. A media calle, en el centro del tablero, la sala del círculo abre su frente a la calle, con la ficha encendida en el hastial, de cara a la cámara. Los otros cuatro círculos la rodean: el del patio a su izquierda, el de la casa y el de la cárcel a los dos lados de la calle, más abajo, y el del árbol al final, en la punta. A la derecha de la Matriz, el mural de las familias; junto a la sala, el estrado de la hora 40. Una calle cruza el pueblo de lado a lado y se vuelve, a la derecha, el camino de Natal, por donde llega Freire. En las dos esquinas de los costados, los otros saberes, la feria y la última casa, que da a la caatinga.',
    losa: { x0: -2.6, z0: -3.6 },
    apertura: D2(0, 9.6),
    calles: [
      { p: [D2(0, 15.25), D2(0, 19.2)], w: 0.9 },
      { p: [D2(-6.6, 15.75), D2(9.0, 15.75), D2(12.6, 13.35), D2(16, 11.0)], w: 0.72 },
      { p: [D2(0, 11.4), D2(0, 9.4)], w: 0.9 },
    ],
    plazas: [[D2(-2.5, 9.25), D2(2.5, 9.25), D2(2.5, 11.75), D2(-2.5, 11.75)]],
    arma(K, X, fase) {
      const media = fase === 'media', P = D2;
      // el telón: el Cabugi detrás de la esquina del fondo, corrido a la derecha de la torre, y la caatinga
      X.cabugi(...P(4.8, -1.3), { alto: 4.0, r: 3.3 });
      X.telonM([[-0.6, 6.5], [0.4, 11.5], [-0.9, 16.4], [0.6, 2.2], [8.0, 0.4], [12.8, -0.2], [16.4, 0.8], [3.0, -1.6], [-1.3, 0.0]]);
      // la Matriz con su plaza y el cruzeiro; el mural a su derecha
      X.matriz(...P(0, 6.8), F);
      X.cruzeiro(...P(1.5, 10.4));
      X.planta('c', ...P(-2.0, 8.0), 1.0, 3);
      X.mural(...P(4.0, 9.3), F, media ? 4 : 0, media ? 1 : 0);
      // la sala del círculo (el emblema), al centro; el estrado de la hora 40 a su derecha
      X.emblema(...P(0, 13.4), F, fase);
      X.saber('plazaHora40', ...P(4.3, 12.9), F, media ? 2 : 1);
      // los cuatro círculos del gesto
      X.lugar('casa', ...P(-4.65, 13.4), F, media ? 'palabra' : 'cerrado', 'TIJOLO');
      X.lugar('arbol', ...P(-3.0, 17.9), F, media ? 'espera' : 'cerrado', 'CHUVA');
      X.lugar('carcel', ...P(3.0, 17.9), F, media ? 'palabra' : 'cerrado', 'VOTO');
      X.lugar('patio', ...P(-0.05, 21.2), F, media ? 'ejercita' : 'cerrado', 'POVO');
      if (media) X.guerra(...P(6.0, 17.1), F - 0.9);
      // las palabras (el material), abajo a la izquierda, a mano del pulgar
      X.palabras(...P(-3.15, 20.75), F, media);
      // el camino de Natal: Freire que llega (a media época, de visita) y el pau-de-arara
      if (media) X.freire(...P(6.9, 15.75), mirar(...P(6.9, 15.75), ...P(0, 15.75)));
      X.camion(...P(9.45, 15.45), rumbo(P(12.6, 13.35), P(9.0, 15.75)));
      // los costados: a la izquierda los saberes 1, 2 y 3; a la derecha el 5 y la feria; la última casa al borde izquierdo
      X.saber('casaPalabras', ...P(-3.0, 8.4), F, 1);
      X.saber('escuela', ...P(-5.6, 10.3), F, 1);
      X.saber('casaFichas', ...P(-8.6, 13.4), F, media ? 2 : 1);
      X.saber('teleaula', ...P(7.4, 13.55), F, media ? 2 : 1);
      X.saber('feria', ...P(7.2, 11.65), F, 1);
      X.secreto(...P(-6.3, 17.2), F);
      X.casas([[...P(3.3, 20.6), F, 2], [...P(-7.7, 16.3), F, 4]]);
      X.matorral([[...P(-9.0, 10.8)], [...P(-7.8, 18.6)], [...P(7.6, 18.6)], [...P(9.4, 16.3)], [...P(-1.6, 23.6)], [...P(1.6, 23.4)], [...P(-5.0, 21.0)], [...P(5.2, 20.6)], [...P(-6.6, 8.6)], [...P(6.4, 8.4)]]);
      X.plantas([['m', ...P(-4.9, 20.0), 0.9], ['m', ...P(5.1, 19.9), 0.85], ['x', ...P(-1.0, 24.1), 0.8], ['j', ...P(8.6, 17.6), 0.9], ['m', ...P(-9.6, 15.7), 0.95], ['x', ...P(10.2, 15.0), 0.8], ['a', ...P(-7.0, 9.4), 0.85], ['m', ...P(6.2, 8.0), 0.9], ['x', ...P(-3.6, 22.4), 0.7]]);
      // la gente: a la llegada, los que vienen con su silla hacia la sala; a media época, los que van y vienen
      const sala = P(0, 15.2);
      if (media) X.paseo([['campesino', -4.5, 15.75, 'banco'], ['campesina', 2.0, 15.75, null], ['nino', 0.25, 19.0, null], ['vaquero', 4.6, 15.6, null]], sala);
      else X.paseo([['campesino', 0.2, 16.0, 'silla'], ['campesina', -0.25, 16.8, 'silla'], ['albanil', 0.25, 17.7, 'banco'], ['nino', -0.15, 18.4, null], ['mayor', 0.2, 19.2, 'tamborete'], ['lavandera', -2.6, 15.8, 'silla'], ['campesino', -4.4, 15.7, 'banco'], ['nina', -3.5, 15.9, null], ['vaquero', 3.2, 15.7, null], ['campesina', 5.0, 15.8, 'silla']], sala);
      return {
        camino: 'la calle principal sube por la diagonal del tablero (u = 0) de la punta del frente a la sala del círculo, y de la sala a la plaza; la calle que cruza (v ≈ 15,6) va de la esquina izquierda a la derecha y sale por el borde derecho como el camino de Natal',
        telon: 'detrás de la esquina del fondo, el Pico do Cabugi (corrido a la derecha para que la torre no le tape la cima); la caatinga con mandacarus y juazeiros en la franja del telón',
      };
    },
    nota: 'Recomiendo esta: es la que cuenta la época de un vistazo, en la línea del ojo de abajo hacia arriba: la calle de tierra, la sala con la ficha encendida, la plaza con la Matriz blanca y el Cabugi contra el cielo, uno detrás de otro y sin taparse. En el celular, al abrir, entran juntos la ficha, la Matriz, el Cabugi y los cuatro círculos, y los círculos quedan abajo, a mano del pulgar. El costo: todo lo del medio mira a la cámara, como un escenario, y los saberes de los costados quedan fuera de la vista de apertura (se ven al alejar).',
  },
  /* B · la plaza de la Matriz al centro y los círculos en sus cuatro esquinas */
  B: {
    nombre: 'La plaza de la Matriz al centro y los cuatro círculos en sus esquinas',
    texto: 'La plaza es el corazón del tablero: al fondo la Matriz blanca con su cruzeiro, y en medio de la plaza el estrado de la hora 40, donde terminará la época. Los cuatro círculos del gesto ocupan las cuatro esquinas de la plaza, de cara a la cámara: arriba el del patio y el del árbol, abajo el de la casa y el de la cárcel. La sala del círculo cierra la plaza por el frente, en la punta, con la ficha encendida mirando a la cámara. A los costados, en las puntas de la isla, las fichas de cultura y la teleaula; la feria en el brazo derecho de la plaza; el mural de las familias junto a la Matriz; la escuela y las palabras abajo, a los lados de la sala. El camino de Natal entra por el borde de la derecha y el Cabugi asoma a la izquierda de la torre.',
    losa: { x0: -2.6, z0: -3.6 },
    apertura: D2(0, 9.4),
    calles: [
      { p: [D2(6.4, 15.0), D2(8.0, 16.4), D2(9.6, 18.4)], w: 0.72 },
      { p: [D2(-6.6, 14.6), D2(-8.8, 14.6)], w: 0.6 },
    ],
    plazas: [[D2(-3.0, 9.7), D2(3.0, 9.7), D2(3.0, 19.3), D2(-3.0, 19.3)], [D2(-6.6, 13.4), D2(6.6, 13.4), D2(6.6, 15.9), D2(-6.6, 15.9)]],
    arma(K, X, fase) {
      const media = fase === 'media', P = D2;
      X.cabugi(...P(-3.9, -1.1), { alto: 4.0, r: 3.3 });
      X.telonM([[-0.6, 6.5], [0.4, 11.5], [-0.9, 16.4], [8.0, 0.4], [12.8, -0.2], [16.4, 0.8], [3.4, 0.6], [-1.3, 0.0]]);
      X.matriz(...P(0, 7.2), F);
      X.cruzeiro(...P(1.45, 10.6));
      X.saber('plazaHora40', ...P(0, 12.9), F, media ? 2 : 1);
      X.mural(...P(3.9, 9.05), F, media ? 4 : 0, media ? 1 : 0);
      X.lugar('patio', ...P(-4.6, 11.4), F, media ? 'ejercita' : 'cerrado', 'POVO');
      X.lugar('arbol', ...P(4.4, 11.4), F, media ? 'espera' : 'cerrado', 'CHUVA');
      X.lugar('casa', ...P(-3.65, 17.4), F, media ? 'palabra' : 'cerrado', 'TIJOLO');
      X.lugar('carcel', ...P(3.6, 17.4), F, media ? 'palabra' : 'cerrado', 'VOTO');
      X.emblema(...P(0, 20.8), F, fase);
      if (media) X.guerra(...P(6.3, 17.2), F - 0.9);
      X.palabras(...P(3.0, 20.2), F, media);
      if (media) X.freire(...P(7.3, 15.9), mirar(...P(7.3, 15.9), ...P(4, 14.6)));
      X.saber('casaPalabras', ...P(-2.9, 7.6), F, 1);
      X.saber('casaFichas', ...P(-8.4, 13.6), F, media ? 2 : 1);
      X.saber('teleaula', ...P(7.9, 13.8), F, media ? 2 : 1);
      X.saber('escuela', ...P(-3.1, 20.0), F, 1);
      X.saber('feria', ...P(5.0, 14.6), F, 1);
      X.secreto(...P(-6.75, 16.4), F);
      X.matorral([[...P(-9.0, 11.8)], [...P(-7.6, 18.4)], [...P(7.6, 18.9)], [...P(9.6, 12.0)], [...P(-1.4, 23.6)], [...P(1.5, 23.4)], [...P(-6.4, 8.8)], [...P(6.4, 8.6)], [...P(-5.0, 21.0)]]);
      X.plantas([['m', ...P(-5.0, 20.2), 0.9], ['j', ...P(5.6, 19.6), 0.8], ['x', ...P(-1.0, 24.1), 0.8], ['m', ...P(-9.7, 15.8), 0.95], ['a', ...P(-6.8, 9.6), 0.8], ['m', ...P(6.3, 8.0), 0.9], ['x', ...P(9.9, 15.6), 0.8], ['c', ...P(-2.2, 9.4), 0.95]]);
      const sala = P(0, 22.5);
      if (media) X.paseo([['campesino', -5.6, 14.6, 'banco'], ['campesina', 2.0, 15.4, null], ['nino', -0.6, 16.4, null], ['vaquero', 1.2, 11.0, null], ['mayor', -1.6, 15.8, null]], P(0, 14));
      else X.paseo([['campesino', 0.3, 15.3, 'silla'], ['campesina', -0.4, 16.2, 'silla'], ['albanil', 0.4, 17.1, 'banco'], ['nino', -0.2, 17.9, null], ['mayor', 0.5, 18.6, 'tamborete'], ['lavandera', -4.6, 14.6, 'silla'], ['campesino', 5.4, 14.6, 'banco'], ['nina', 1.2, 14.2, null], ['vaquero', -2.2, 14.0, null], ['campesina', 7.0, 15.7, 'silla']], sala);
      return {
        camino: 'la plaza llena el centro (u entre −3 y 3, v entre 9,7 y 19,3, con dos brazos hasta u = ±6,6); el camino de Natal entra por el borde derecho del frente hasta el brazo derecho de la plaza; un callejón sale a la izquierda hacia la punta',
        telon: 'detrás de la esquina del fondo, el Cabugi a la izquierda de la torre; la caatinga del telón, con mandacarus y juazeiros',
      };
    },
    nota: 'La más ordenada y la que mejor dice «pueblo con plaza»: el eje Matriz, estrado y sala corre de arriba abajo por el medio, y los cuatro círculos quedan en cruz, todos de cara a la cámara y dentro del celular al abrir. El costo: la sala del círculo queda en la punta del frente, abajo de todo (se ve entera, pero lejos de la Matriz), y los círculos de abajo tapan los brazos de la plaza (la feria del brazo derecho se ve a medias detrás de la cárcel); las fichas de cultura y la teleaula quedan en las puntas, fuera del celular al abrir.',
  },
  /* C · el pueblo en una franja al fondo y la caatinga abierta delante, con el Cabugi dominando */
  C: {
    nombre: 'El pueblo en una franja al fondo, la caatinga abierta delante y el Cabugi dominando',
    texto: 'El Cabugi, grande, manda sobre todo el tablero desde atrás. El pueblo es una franja al fondo, a lo largo de su calle: la Matriz con su plaza a la izquierda, el mural de las familias, la sala del círculo con la ficha encendida y el estrado de la hora 40 a la derecha, donde la calle sale como el camino de Natal. Delante se abre la caatinga, con sus mandacarus y sus lajas, y en ella los círculos repartidos como en los sitios del sertón: la cárcel a la orilla del pueblo, la casa, el árbol y el patio más abajo, a mano del pulgar; entre ellos la escuela aislada, la casa de las palabras, la teleaula y las fichas de cultura, la feria junto a la calle y, en la esquina, la última casa.',
    losa: { x0: -2.6, z0: -3.6 },
    apertura: D2(0.6, 10.6),
    calles: [
      { p: [[2.0, 8.4], [18.0, 8.4]], w: 0.8 },
      { p: [[8.6, 8.8], [8.6, 13.6]], w: 0.5 },
      { p: [[12.4, 8.8], [12.0, 14.4], [11.9, 16.8]], w: 0.5 },
    ],
    plazas: [[[2.2, 7.0], [6.0, 7.0], [6.0, 8.0], [2.2, 8.0]]],
    arma(K, X, fase) {
      const media = fase === 'media';
      X.cabugi(6.6, -2.4, { alto: 5.4, r: 4.4 });
      X.telonM([[-0.6, 6.5], [0.4, 11.5], [-0.9, 16.4], [12.0, 0.4], [15.6, 0.2], [17.0, 1.2], [1.0, 0.8], [-1.3, 0.0]]);
      // la franja del pueblo, de izquierda a derecha, mirando a la calle (+z)
      X.matriz(3.66, 4.3, 0);
      X.cruzeiro(5.9, 7.5);
      X.mural(7.75, 6.3, 0, media ? 4 : 0, media ? 1 : 0);
      X.emblema(12.0, 5.2, 0, fase);
      X.saber('plazaHora40', 15.85, 5.0, PI / 2, media ? 2 : 1);
      // la caatinga de adelante, con los círculos
      X.lugar('carcel', 5.6, 11.4, 0, media ? 'palabra' : 'cerrado', 'VOTO');
      X.lugar('casa', 12.6, 11.5, 0, media ? 'palabra' : 'cerrado', 'TIJOLO');
      X.lugar('arbol', 9.9, 15.6, 0, media ? 'espera' : 'cerrado', 'CHUVA');
      X.lugar('patio', 15.4, 16.1, 0, media ? 'ejercita' : 'cerrado', 'POVO');
      if (media) X.guerra(8.75, 12.9, 0.4);
      X.palabras(6.55, 17.2, 0, media);
      if (media) X.freire(15.6, 8.4, -PI / 2);
      X.camion(17.2, 8.45, PI);
      X.saber('escuela', 4.9, 16.4, 0, 1);
      X.saber('feria', 9.3, 9.6, 0, 1);
      X.saber('teleaula', 15.8, 10.0, 0, media ? 2 : 1);
      X.saber('casaFichas', 16.6, 12.65, 0, 1);
      X.saber('casaPalabras', 3.25, 13.9, 0, media ? 2 : 1);
      X.secreto(2.85, 17.05, 0);
      X.matorral([[9.6, 12.4], [14.6, 14.0], [6.6, 14.2], [10.4, 14.2], [3.4, 11.0], [13.4, 13.6], [7.2, 17.6], [10.6, 17.6], [17.4, 14.2], [2.8, 9.6], [16.8, 9.8]]);
      X.plantas([['m', 9.9, 13.2, 1.0], ['m', 14.0, 14.0, 0.95], ['x', 6.9, 13.9, 0.8], ['j', 2.9, 10.0, 0.9], ['l', 10.7, 15.0, 0.8], ['m', 3.4, 15.3, 0.9], ['x', 13.6, 17.6, 0.8], ['c', 10.6, 13.6, 1.0], ['a', 17.2, 13.9, 0.85], ['m', 7.0, 17.7, 0.85], ['l', 6.6, 9.8, 0.7], ['x', 17.3, 11.9, 0.7]]);
      const sala = [12.0, 7.6];
      if (media) X.paseo([['campesino', 3.0, 8.4, 'banco'], ['campesina', 10.4, 8.4, null], ['nino', 8.6, 11.2, null], ['vaquero', 12.2, 13.8, null]], sala, (a, b) => [a, b]);
      else X.paseo([['campesino', 11.2, 8.5, 'silla'], ['campesina', 10.4, 8.3, 'silla'], ['albanil', 9.6, 8.5, 'banco'], ['nino', 8.6, 9.6, null], ['mayor', 8.6, 10.6, 'tamborete'], ['lavandera', 12.3, 9.8, 'silla'], ['campesino', 12.15, 11.0, 'banco'], ['nina', 7.0, 8.4, null], ['vaquero', 13.6, 8.4, null], ['campesina', 6.0, 8.5, 'silla']], sala, (a, b) => [a, b]);
      return {
        camino: 'la calle del pueblo corre a lo largo de la franja (z ≈ 8,4) y sale por el borde derecho como el camino de Natal; dos senderos bajan a la caatinga (x ≈ 8,6 y 12,2)',
        telon: 'detrás del borde del fondo de la derecha, el Pico do Cabugi grande; la caatinga del telón, con mandacarus y juazeiros',
      };
    },
    nota: 'La más dramática y la más sertaneja: el Cabugi grande arriba y la caatinga abierta abajo dicen «sertón» antes que nada, y los círculos repartidos en el monte cuentan que el método salió de la sala a los sitios. El costo: todo va de costado (las piezas miran a la calle, no a la cámara), así que la ficha encendida se ve en escorzo; la franja del pueblo es angosta y el mural y la sala quedan arriba, lejos del pulgar, y dos círculos rozan los bordes del celular al abrir.',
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
  const v = new THREE.Vector3(), min = new THREE.Vector2(1e9, 1e9), max = new THREE.Vector2(-1e9, -1e9);
  o.traverse(h => {
    if (!h.isMesh || h.isInstancedMesh || !h.geometry) return; if (!h.geometry.boundingBox) h.geometry.computeBoundingBox(); const lb = h.geometry.boundingBox; if (lb.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(h.matrixWorld).applyMatrix4(CAM.matrixWorldInverse); min.x = Math.min(min.x, v.x); min.y = Math.min(min.y, v.y); max.x = Math.max(max.x, v.x); max.y = Math.max(max.y, v.y); }
  });
  return { min, max };
}

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE, fase = 'media', { marco = true } = {}) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), vivo = new THREE.Group(), gente_ = new THREE.Group(), marcas = new THREE.Group(); g.add(quieto, vivo, gente_, marcas);
  T.zona = zonaDe(T);
  const media = fase === 'media';
  quieto.add(terreno(K, T, media));
  const A = [], huellas = [], lugares = [], ojo = { ficha: [], matriz: [], cabugi: [] }, bloquean = [];
  let emblema = null, laMatriz = null, elCabugi = null, cab = null;
  const sueltas = [];   // las matas del matorral (se instancian juntas)
  /* pone una pieza: la cuelga del grupo que le toca, anota su huella (nombre, rectángulo local) y si tapa la vista */
  const poner = (o, x, z, ry = 0, s = 1, { nombre = null, rect = null, telon = false, tapa = true } = {}) => {
    o.position.set(x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); (o.userData.vivo ? vivo : quieto).add(o);
    if (tapa) bloquean.push(o);
    if (nombre) {
      let r = rect;
      if (!r) { const q = o.position.clone(), rr = o.rotation.y, ss = o.scale.x; o.position.set(0, 0, 0); o.rotation.y = 0; o.scale.setScalar(1); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); r = [b.min.x, b.max.x, b.min.z, b.max.z]; o.position.copy(q); o.rotation.y = rr; o.scale.setScalar(ss); }
      huellas.push({ nombre, quad: esquinas(x, z, ry, s, r), telon });
    }
    return o;
  };
  const X = {
    persona: (tipo, x, z, rot, op = {}) => { const p = gente(K, x, z, rot, { tipo, ...op }); gente_.add(p); return p; },
    cabugi: (x, z, { alto = 4, r = 3.4 } = {}) => {
      elCabugi = cabugi(K, { alto, r, lejos: 0.32 }); poner(elCabugi, x, z, 0, 1, { tapa: false }); cab = { x, z, r };
      // los puntos que se miden: el borde del cono que mira a la cámara, del último quinto hasta la cima
      for (const k of [0.8, 0.88, 0.95]) for (const da of [-0.7, 0, 0.7]) { const a = PI / 4 + da, rr = perfilCabugi(k) * r + 0.03; ojo.cabugi.push([x + Math.sin(a) * rr, alto * k, z + Math.cos(a) * rr]); }
      return elCabugi;
    },
    /* la caatinga del telón: un mandacaru, un juazeiro o un xique-xique con sus matas alrededor */
    telonM: lista => [...lista, ...TELON].forEach(([x, z], i) => { if (cab && Math.hypot(x - cab.x, z - cab.z) < cab.r * 0.9) return; X.planta(i % 3 === 0 ? 'm' : i % 3 === 1 ? 'j' : 'x', x, z, 0.85 + h3(i, 7) * 0.2, 40 + i); sueltas.push([x + 0.5, z + 0.3, 1.1], [x - 0.4, z + 0.5, 0.9], [x + 0.2, z - 0.6, 1.0]); }),
    /* la gente que camina: [tipo, u, v, lo que lleva] (en el plano de la cámara si se da conv), mirando hacia donde va */
    paseo: (lista, destino, conv = D2) => lista.forEach(([t, a, b, lleva], i) => { const [x, z] = conv(a, b); X.persona(t, x, z, mirar(x, z, destino[0], destino[1]), { semilla: 70 + i, pose: i % 4 === 3 ? 'quieto' : 'andar', lleva }); }),
    planta: (t, x, z, s = 1, sem = 1) => {
      if (t === 'l') { const l = lajedo(K, 0, 0, { s, semilla: sem }); poner(l, x, z, 0, 1, { tapa: false }); return l; }
      const f = { m: mandacaru, x: xiquexique, j: juazeiro, a: algaroba, c: carnauba }[t]; const p = f(K, s, sem);
      poner(p, x, z, 0, 1, { tapa: false });
      if (t === 'm' || t === 'c') p.traverse(h => { if (h.isMesh) h.castShadow = false; });   // las columnas del mandacaru y la palma echan astillas de sombra con el sol bajo
      return p;
    },
    plantas: lista => lista.forEach(([t, x, z, s], i) => X.planta(t, x, z, s, 60 + i)),
    matorral: lista => lista.forEach(([x, z], i) => { for (let k = 0; k < 4; k++) sueltas.push([x + (h3(i, k) - 0.5) * 1.1, z + (h3(k, i, 3) - 0.5) * 1.1, 0.8 + h3(i, k, 5) * 0.5]); }),
    matriz: (x, z, ry) => {
      laMatriz = matriz(K); poner(laMatriz, x, z, ry, SMAT, { nombre: 'la Matriz', rect: HUELLA.matriz });
      const at = K.malla(K.caja(2.3, 0.014, 1.0), AN.polvo, { sinTinta: true, sombra: false }); const [ax, az] = enLocal(laMatriz, 0, 2.15); at.position.set(ax, 0.007, az); at.rotation.y = ry; quieto.add(at);
      // los puntos que se miden: la fachada, la torre y el chapitel
      for (const [lx, ly, lz] of [[0, 0.4, 1.4], [-0.5, 1.0, 1.36], [0.5, 1.0, 1.36], [0, 1.6, 1.33], [0, 2.3, 1.33], [0, 2.9, 1.2], [0, 3.2, 1.15]]) { const [px, pz] = enLocal(laMatriz, lx, lz); ojo.matriz.push([px, ly * SMAT, pz]); }
      const [tx, tz] = enLocal(laMatriz, 0, 2.1);
      A.push({ t: 'la Matriz de São José', p: [tx, tz], tipo: 'toca', alto: 5.8, y0: 0, clave: 'matriz', anillo: false });
      return laMatriz;
    },
    cruzeiro: (x, z) => poner(cruzeiro(K), x, z, 0, 1.25, { nombre: 'el cruzeiro', rect: [-0.15, 0.15, -0.15, 0.15] }),
    mural: (x, z, ry, llenas, apag) => {
      const m = tiraFamilias(K, { forma: 'mural', familias: 8, llenas, apagandose: apag }); poner(m, x, z, ry, 1, { nombre: 'el mural', rect: HUELLA.mural });
      const [px, pz] = enLocal(m, 0, 0.45);
      A.push({ t: 'el mural de las familias', p: [px, pz], tipo: 'toca', alto: 2.95, y0: 0, clave: 'mural', anillo: false });
      return m;
    },
    emblema: (x, z, ry, f) => {
      const ll = f === 'llegada';
      emblema = circulo(K, { etapa: ll ? 1 : 2, palabra: 'BELOTA', encendido: true, noche: false, haz: 0.7, semilla: 31 });
      poner(emblema, x, z, ry, 1, { nombre: 'la sala del círculo', rect: HUELLA.emblema });
      const Fi = MCI.ficha, zf = MCI.sala.z0 + MCI.sala.grueso / 2;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const lx = Fi.x + (i / 4 - 0.5) * Fi.w * 0.9, ly = Fi.y + (j / 2 - 0.5) * Fi.h * 0.85; const [px, pz] = enLocal(emblema, lx, zf + 0.02); ojo.ficha.push([px, ly, pz]); }
      // el rótulo va sobre el hastial (no sobre la ficha); el anillo del gesto, en la puerta
      const [px, pz] = enLocal(emblema, 0.2, -1.4), pu = enLocal(emblema, 0, 1.95);
      marcas.add(anillo(K, pu[0], 0, pu[1], TIPO_ANCLA.gesto[0], 0.4));
      A.push({ t: '4 · el círculo: elegir la palabra', p: [px, pz], tipo: 'gesto', alto: 3.3, y0: 0, clave: 'emblema', anillo: false });
      return emblema;
    },
    /* un círculo del gesto; 'cerrado' (a la llegada todavía no hay círculo): la casa del pueblo que lo tendrá, con la puerta cerrada */
    lugar: (lugar, x, z, ry, estado, palabra) => {
      let o;
      if (estado === 'cerrado') {
        const f = FACHADAS[{ casa: 1, patio: 5, carcel: 7, arbol: 3 }[lugar]];
        o = lugar === 'arbol' ? new THREE.Group() : casa(K, { w: 1.5, d: 1.0, muro: lugar === 'carcel' ? AN.calD : f[0], barra: lugar === 'carcel' ? AN.rocaD : f[1], puerta: lugar === 'carcel' ? AN.negro : f[2], semilla: 20 + x, ventanas: 2, lado: 0 });
        if (lugar === 'arbol') { const a = algaroba(K, 1.3, 7); a.position.set(-0.6, 0, -0.4); o.add(a); }
        poner(o, x, z, ry, 1, { nombre: LUGAR[lugar], rect: [-0.8, 0.8, -0.55, 0.6] });
      } else {
        o = circuloLugar(K, lugar, { estado, palabra, etapa: 2, semilla: 3 + lugares.length });
        poner(o, x, z, ry, 1, { nombre: LUGAR[lugar], rect: HUELLA[lugar] });
      }
      const pu = enLocal(o, 0, estado === 'cerrado' ? 0.75 : 1.85), pa = enLocal(o, 0.1, -1.1);
      marcas.add(anillo(K, pu[0], 0, pu[1], TIPO_ANCLA.gesto[0], 0.34));
      lugares.push({ lugar, estado, p: pu, pantalla: pa });
      // el rótulo, sobre la pared de la ficha (si fuera en la puerta, taparía la palabra)
      A.push({ t: LUGAR[lugar], p: estado === 'cerrado' ? pu : pa, tipo: 'gesto', alto: estado === 'cerrado' ? 1.5 : (o.userData.alto || 2.2) + 0.45, y0: 0, clave: lugar, anillo: false });
      return o;
    },
    saber: (clave, x, z, ry, etapa) => {
      const o = FN[clave](K, { etapa }); poner(o, x, z, ry, 1, { nombre: SABER[clave] });
      const p = enLocal(o, 0, 0.9);
      A.push({ t: SABER[clave], p, tipo: clave === 'feria' ? 'toca' : 'saber', alto: (o.userData.alto || 1.2) + 0.55, y0: 0, clave });
      return o;
    },
    casas: lista => lista.forEach(([x, z, ry, f], i) => { const [mu, ba, pu] = FACHADAS[f % FACHADAS.length]; poner(casa(K, { w: 1.05, d: 0.8, muro: mu, barra: ba, puerta: pu, semilla: 50 + i, abierta: i % 2 === 0, ventanas: 1 + (i % 2), lado: i % 2 ? 1 : -1 }), x, z, ry, 1, { nombre: 'una casa ' + i, rect: [-0.56, 0.56, -0.49, 0.62] }); }),
    guerra: (x, z, r) => { const p = guerra(K, x, z, r, { semilla: 1 }); gente_.add(p); A.push({ t: 'Marcos Guerra', p: [x, z], tipo: 'toca', alto: 1.5, y0: 0, clave: 'guerra' }); return p; },
    freire: (x, z, r) => { const p = freire(K, x, z, r, { pose: 'andar' }); gente_.add(p); A.push({ t: 'llega Freire, de Recife', p: [x, z], tipo: 'toca', alto: 1.55, y0: 0, clave: 'freire' }); return p; },
    camion: (x, z, ry) => poner(camion(K), x, z, ry, 1, { nombre: 'el pau-de-arara', rect: [-0.7, 0.7, -0.3, 0.3] }),
    palabras: (x, z, ry, conGente) => { const o = sitioPalabras(K, gente_, x, z, ry, conGente); quieto.add(o); huellas.push({ nombre: 'las palabras', quad: esquinas(x, z, ry, 1, [-0.5, 0.8, -0.3, 0.7]) }); A.push({ t: 'las palabras (el material)', p: [x, z], tipo: 'luz', alto: 1.35, y0: 0, clave: 'palabras' }); return o; },
    secreto: (x, z, ry) => { const o = ultimaCasa(K, gente_, x, z, ry); quieto.add(o); bloquean.push(o); huellas.push({ nombre: 'la última casa', quad: esquinas(x, z, ry, 1, [-0.72, 0.72, -0.45, 0.9]) }); const p = enLocal(o, 0.3, 0.8); A.push({ t: 'la última casa (al caer la tarde)', p, tipo: 'secreto', alto: 1.25, y0: 0, clave: 'secreto' }); return o; },
  };
  const R = T.arma(K, X, fase);
  // el matorral y las matitas: lejos de las calles, las plazas y lo que ocupa una pieza
  const ocupado = (px, pz) => huellas.some(h => dentroPoli(h.quad, px, pz));
  const libre = (px, pz) => { const zn = T.zona(px, pz); return zn !== 'calle' && zn !== 'plaza' && !ocupado(px, pz); };
  const mat = sueltas.filter(([px, pz]) => libre(px, pz));
  if (mat.length) quieto.add(matorral(K, mat, { verde: false, semilla: 3 }));
  quieto.add(matas(K, E1 - T.losa.x0, E1 - T.losa.z0, (E1 + T.losa.x0) / 2, (E1 + T.losa.z0) / 2, { n: 900, semilla: 5, libre, verde: media }));
  // lo que se mide antes de fundir
  g.updateMatrixWorld(true);
  const visto = { ficha: verse(ojo.ficha, [quieto, vivo, gente_], emblema), matriz: verse(ojo.matriz, [quieto, vivo, gente_], laMatriz), cabugi: verse(ojo.cabugi, [quieto, vivo, gente_], elCabugi) };
  const sprites = [];
  for (const a of (media ? A : [])) { const m = ancla(K, a.t, a.p[0], a.p[1], a.y0, a.tipo, { alto: a.alto, poste: a.anillo !== false }); marcas.add(m); sprites.push({ t: a.t, s: m.userData.rotulo }); }
  g.updateMatrixWorld(true);
  separar(sprites);
  const pisa = pisados(sprites);
  // los solapes entre piezas y lo que se sale de la isla
  const solapes = [], fuera = [];
  for (let i = 0; i < huellas.length; i++) {
    const h = huellas[i];
    if (!h.telon && h.quad.some(([px, pz]) => px < E0 - 0.05 || pz < E0 - 0.05 || px > E1 + 0.05 || pz > E1 + 0.05)) fuera.push(h.nombre);
    for (let j = i + 1; j < huellas.length; j++) if (sePisan(h.quad, huellas[j].quad)) solapes.push(`${h.nombre} con ${huellas[j].nombre}`);
  }
  const cel = celular({ emblema, matriz: laMatriz, cabugi: elCabugi, ficha: ojo.ficha }, lugares, [quieto, vivo], T.apertura);
  const ap = T.apertura, marcoS = marco ? marcoCelular(K, new THREE.Vector3(ap[0] - 10, 0, ap[1] - 10), cajaCam(raiz)) : null;
  fundir(K, quieto, 0.006);
  raiz.userData.tablero = T;
  const pct = v => Math.round(v * 100) + ' %';
  const vista = `A la vista desde la cámara (rayos hacia ella): la ficha encendida ${pct(visto.ficha)}, la Matriz ${pct(visto.matriz)}, la cima del Cabugi ${pct(visto.cabugi)}.`;
  const rot = media ? (pisa.length ? `Rótulos que se pisan: ${pisa.join('; ')}.` : 'Ningún rótulo pisa a otro.') : '';
  const sol = solapes.length || fuera.length ? `Piezas montadas: ${solapes.join('; ') || 'ninguna'}; fuera de la isla: ${fuera.join(', ') || 'ninguna'}.` : 'Ninguna pieza se monta sobre otra ni se sale de la isla.';
  const lista = A.map(a => `${a.t.toUpperCase()} en ${xz(a.p)}`).join('; ');
  const motor = ` Aquí: ${lista}; las puertas de los círculos en ${lugares.map(c => xz(c.p)).join(', ')}; el camino: ${R.camino}; el telón: ${R.telon}.`;
  return { raiz, motor, vista, rot, sol, cel, visto, pisa, solapes, fuera, marcoS, lugares: lugares.length };
}
/* cuánto se ve de una lista de puntos: un rayo de cada uno hacia la cámara; lo tapan las mallas opacas que no son de la pieza */
function verse(puntos, grupos, propia_) {
  if (!puntos.length) return 1;
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(), d = DIR.clone(); let n = 0;
  const deLaPieza = o => { for (let p = o; p; p = p.parent) if (p === propia_) return true; return false; };
  for (const p of puntos) {
    v.set(p[0] - 10, p[1], p[2] - 10).addScaledVector(d, 0.03); ray.set(v, d); ray.far = 60;
    const hits = ray.intersectObjects(grupos, true).filter(h => h.object.isMesh && !h.object.isSprite && !(h.object.material && h.object.material.transparent) && !(propia_ && deLaPieza(h.object) && h.distance < 0.25));
    if (!hits.length) n++;
  }
  return n / puntos.length;
}
/* separa los rótulos: en el orden de las anclas, cada uno sube de a poco (su poste queda en el suelo) hasta no pisar a ninguno */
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
/* el celular vertical (390 × 844) con la proyección del juego: la vista completa y la de apertura */
function celular(P, lugares, grupos, ap) {
  const sx = (x, z, cx, zoom, u0) => cx + ((x - z) - u0) * 32 * zoom;
  const sy = (x, yy, z, cy, zoom, v0) => cy + ((x + z) - v0) * 16 * zoom - yy * PXY * zoom;
  const v = new THREE.Vector3();
  // la vista completa (⌂): lo más alto de todo
  const cyC = 168 + (844 - 168 - 150) / 2 + 24 * ZM; let ymin = 1e9;
  for (const grp of grupos) grp.traverse(o => { if (!o.isMesh || !o.geometry || o.isInstancedMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const lb = o.geometry.boundingBox; if (lb.isEmpty()) return;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? lb.max.x : lb.min.x, i & 2 ? lb.max.y : lb.min.y, i & 4 ? lb.max.z : lb.min.z).applyMatrix4(o.matrixWorld); ymin = Math.min(ymin, sy(v.x + 10, v.y, v.z + 10, cyC, ZM, 20)); } });
  // la apertura (1,75 ×)
  const cyA = (BANDA[0] + BANDA[1]) / 2, u0 = ap[0] - ap[1], v0 = ap[0] + ap[1];
  const caja = o => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; if (!o) return null; o.updateMatrixWorld(true);
    o.traverse(h => { if (!h.isMesh || h.isInstancedMesh || !h.geometry || h.userData.tinta) return; const Pp = h.geometry.getAttribute('position'); const paso = Math.max(1, Math.floor(Pp.count / 400));
      for (let i = 0; i < Pp.count; i += paso) { v.fromBufferAttribute(Pp, i).applyMatrix4(h.matrixWorld); const X_ = sx(v.x + 10, v.z + 10, 195, ZC, u0), Y_ = sy(v.x + 10, v.y, v.z + 10, cyA, ZC, v0); x0 = Math.min(x0, X_); x1 = Math.max(x1, X_); y0 = Math.min(y0, Y_); y1 = Math.max(y1, Y_); } });
    return [x0, x1, y0, y1]; };
  const entra = b => b && b[0] >= 0 && b[1] <= 390 && b[2] >= BANDA[0] && b[3] <= BANDA[1];
  const fi = P.ficha.map(([x, y, z]) => [sx(x, z, 195, ZC, u0), sy(x, y, z, cyA, ZC, v0)]);
  const bFi = [Math.min(...fi.map(p => p[0])), Math.max(...fi.map(p => p[0])), Math.min(...fi.map(p => p[1])), Math.max(...fi.map(p => p[1]))];
  const bMa = caja(P.matriz), bCa = caja(P.cabugi);
  const cimaCa = bCa ? bCa[2] : 0, cimaVisible = bCa && bCa[2] >= BANDA[0];
  let dentro = 0, ymed = 0;
  for (const c of lugares) { const [x, z] = c.p, X_ = sx(x, z, 195, ZC, u0), Y_ = sy(x, 0, z, cyA, ZC, v0); if (X_ > 22 && X_ < 368 && Y_ > BANDA[0] && Y_ < BANDA[1]) dentro++; ymed += Y_ / lugares.length; }
  const tercio = (ymed - BANDA[0]) / (BANDA[1] - BANDA[0]);
  const ok = { ficha: entra(bFi), matriz: entra(bMa), cabugi: cimaVisible && bCa[0] < 390 && bCa[1] > 0 };
  return { ymin, tope: ymin - 168, dentro, tercio, ok, cajas: { ficha: bFi.map(Math.round), matriz: bMa && bMa.map(Math.round), cabugi: bCa && bCa.map(Math.round) },
    texto: `Celular vertical (390 × 844, la cámara del juego): en la vista completa (⌂, zoom ${f1(ZM)}) lo más alto queda ${ymin >= 168 ? `${Math.round(ymin - 168)} px bajo el HUD` : `${Math.round(168 - ymin)} px detrás del HUD (se corta)`}. Al abrir (1,75 ×, zoom ${f1(ZC)}, centrada en ${xz(ap)}; el marco azul): la ficha encendida ${ok.ficha ? 'entra entera' : 'se corta'}, la Matriz ${ok.matriz ? 'entra entera, con su torre' : 'se corta'}, el Cabugi ${ok.cabugi ? `asoma con su cima (a ${Math.round(cimaCa - BANDA[0])} px del HUD)` : 'queda fuera o cortado arriba'}; entran ${dentro} de los ${lugares.length} círculos del gesto, con sus puertas en el ${tercio > 0.62 ? 'tercio de abajo' : tercio > 0.45 ? 'medio, algo abajo' : 'medio de arriba'} de la pantalla (a mano del pulgar ${tercio > 0.5 ? 'sí' : 'a medias'}).` };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala de juego: las piezas de las filas 1 a 4 a la escala del kit y la Matriz a 1,4 (el héroe domina). Las tres composiciones a media época, al atardecer (dos círculos con su palabra, uno ejercitando, uno esperando; el mural a medias); después, la recomendada tal como se ve a la llegada y la misma con la luz de día del juego. Anillos ámbar: los saberes; naranjas: el gesto (la sala del círculo y los cuatro círculos); azules: lo demás que se toca; violeta: la última casa del secreto; verde: las palabras. El marco azul es lo que ve un celular vertical al abrir', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  const animar = M => (t, dt) => { if (M.marcoS && !M.marcoS.parent) M.raiz.add(M.marcoS); animarTodo(M.raiz, t, dt); };
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const marco = !new URLSearchParams(location.search).has('sinmarco');
  const qa = window.__angicos = Object.assign(window.__angicos || {}, { tablero: {} });
  const dato = (M) => ({ visto: M.visto, pisa: M.pisa, solapes: M.solapes, fuera: M.fuera, cel: { ymin: Math.round(M.cel.ymin), dentro: M.cel.dentro, tercio: Math.round(M.cel.tercio * 100) / 100, ok: M.cel.ok, cajas: M.cel.cajas } });
  const out = ORDEN.map(v => {
    const T = TABLEROS[v], M = maqueta(K, v, 'media', { marco });
    qa.tablero[v] = dato(M);
    return { g: M.raiz, pieza: M.raiz, luz: TARDE, nombre: T.nombre, texto: T.texto, nota: `${T.nota} ${M.vista} ${M.rot} ${M.sol} ${M.cel.texto} Costo: ${Math.round(tri(M.raiz) / 1000)} k triángulos.`,
      motor: `El motor de la época tendría que declarar la sala del círculo (donde se abre #palabra), los ${M.lugares} círculos del gesto con sus puertas, el mural (el marcador de las familias), la Matriz con su plaza (no se camina por dentro), las calles, las anclas de los seis saberes, la cárcel y la feria, el sitio de las palabras (su querencia), el camino de Natal y el sitio del consejero.` + M.motor,
      reco: v === VARIANTE, anim: animar(M) };
  });
  const L = maqueta(K, VARIANTE, 'llegada', { marco });
  qa.tablero.llegada = dato(L);
  out.push({ g: L.raiz, pieza: L.raiz, luz: TARDE, etq: 'La llegada · ' + VARIANTE, nombre: 'La recomendada a la llegada: enero de 1963, al atardecer',
    texto: 'Lo que se ve al cruzar: el sol bajo sobre la calle de tierra; la gente del pueblo que vuelve del trabajo y camina hacia la sala con su silla al hombro, su banco o su tamborete; en la sala, los primeros sentados frente a la ficha de «belota», ya encendida en el hastial: es el primer círculo. El mural de las familias, en blanco. Los otros círculos todavía no existen: en sus sitios hay casas cerradas y una algaroba. Detrás, la Matriz y el Cabugi contra el cielo naranja.',
    nota: `${L.vista} ${L.sol} ${L.cel.texto}`, motor: 'Momento del laboratorio sugerido: «angicos» (la llegada).', anim: animar(L) });
  const D = maqueta(K, VARIANTE, 'media', { marco: false });
  qa.tablero.dia = dato(D);
  out.push({ g: D.raiz, pieza: D.raiz, etq: 'De día · ' + VARIANTE, nombre: 'La recomendada con la luz de día del juego',
    texto: 'La misma media época a mediodía, con la luz de siempre del juego: la época vive al atardecer y de noche, pero el ciclo del día pasa por aquí y todo tiene que leerse igual. Las fichas encendidas brillan solas (no dependen de la noche), el mural se lee por su color y la Matriz blanca se recorta contra la caatinga gris.',
    nota: `${D.vista}`, motor: '', anim: animar(D) });
  return out;
}
