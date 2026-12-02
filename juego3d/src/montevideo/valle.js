/* ============================================================
   montevideo/valle
   Montevideo en 3D (época id 20, la red y la pandemia, 1995-2020), el tablero A de la hoja (juego3d/bocetos/montevideo.html,
   montevideo/tablero.js, TABLEROS.A) SIN LAS PIEZAS: el Palacio Salvo con su plaza, la escuela, las doce casas del barrio, los
   saberes y la gente son de piezas.js y de epocas/epoca20.js. El valle solo les deja su sitio. Aquí va:
   - EL SUELO DE UN BARRIO: el pasto de los fondos y los canteros, las veredas de baldosa, las manzanas, el asfalto de las calles
     con su línea; el año lo repinta (ESTACIONES_MVD: verano, otoño, invierno, primavera).
   - LA RAMBLA que da la vuelta por los dos bordes del fondo con su muro de granito rosado, sus faroles y sus bancos, y EL RÍO DE
     LA PLATA detrás, ancho como un mar y color de león, que corre despacio, con sus botes y un velero; al otro lado del agua, EL
     CERRO con su fortaleza, y a la derecha EL PUERTO con sus grúas y un carguero.
   - LA CIUDAD: la fila de edificios de la rambla (cada uno distinto: alto, ancho, el color de su revoque, la azotea), unas casas
     de dos plantas en el borde de la izquierda y el kiosco de la esquina; los árboles de las veredas (los plátanos que se ponen
     amarillos en otoño y se pelan en invierno, los paraísos, el jacarandá violeta de la primavera y el ceibo en flor).
   - LA NOCHE: los faroles de la rambla y las farolas de las calles se encienden, los edificios y las casas de la ciudad prenden
     sus ventanas (las del barrio las enciende la época: son el gesto), y el río se oscurece.
   - LA PLAYA de la rambla de la izquierda, con su escalera, y el monumento a Iemanjá en la vereda (playa.js): permanentes; la
     escena del secreto (las ofrendas) la pone la época.
   - LA GRILLA (`pisable`): no se camina el río ni el muro (ni la playa, que para la grilla es agua), ni el Salvo, ni los troncos.
   Las posiciones salen de lugares.js. Coordenadas del tablero: x, z de 2 a 18; la losa llega a (−3,4, −3,4) con su rincón del
   fondo achaflanado (x + z ≥ CHAFLAN): es lo más alto de la pantalla.
   ============================================================ */
import * as THREE from 'three';
import { MV, TONOS, pon, r2, O, h3, propia, textura, matRep, rambla, casa, panoSalvo } from './comun.js';
import { costa, dPoli, dentroPoli, dLinea, texRioTab, cerro, puerto, bote } from './tablero.js';
import { velero } from '../mit/comun.js';
import * as L from './lugares.js';
import { fundirVC } from './comun.js';
import { playaRambla, monumentoIemanja } from './playa.js';

const PI = Math.PI;
export const E0 = 2, E1 = 18, X0 = -3.4, Z0 = -3.4, FONDO = -0.8, NIVEL = -0.16, LECHO = -0.44;
export const CHAFLAN = -2.2;
/* las cuatro estaciones, en el orden de ESTACIONES_MVD del motor (14-reglas): el año del hemisferio sur */
export const ESTACIONES = ['verano', 'otoño', 'invierno', 'primavera'];
const NE = ESTACIONES.length;
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- el agua y las calles ---------- */
const COSTAS = L.RAMBLAS.map(costa);
export const AGUA = COSTAS.map(c => c.agua);
export const dAgua = (x, z) => { let d = -1e9; for (const p of AGUA) { const b = dPoli(p, x, z); d = Math.max(d, dentroPoli(p, x, z) ? b : -b); } return d; };
export function alturaDe(x, z) { return LECHO * sm(-0.04, 0.16, dAgua(x, z)); }
export const altura = alturaDe, alturaPaso = alturaDe;
export const enAgua = (x, z) => alturaDe(x, z) < NIVEL + 0.04;
export const enCalle = (x, z, m = 0) => L.CALLES.some(c => dLinea(c.p, x, z) < c.w / 2 + m);
export const enVereda = (x, z, m = 0) => L.VEREDAS.some(c => dLinea(c.p, x, z) < c.w / 2 + m) || L.MANZANAS.some(p => dentroPoli(p, x, z));
export const enLosa = (x, z) => x >= X0 && z >= Z0 && x <= E1 && z <= E1 && x + z >= CHAFLAN;
/* la vereda ancha de la rambla (entre la línea de adentro y el muro) */
const enRambla = (x, z) => COSTAS.some((c, i) => { const r = L.RAMBLAS[i], t = r.eje === 'x' ? x : z, u = r.eje === 'x' ? z : x; return t >= r.t0 - 0.4 && t <= r.t1 && u >= c.f(t) && u <= c.f(t) + 0.72; });
const enPlaza = (x, z) => x > L.PLAZA_CAJA.x0 && x < L.PLAZA_CAJA.x1 && z > L.PLAZA_CAJA.z0 && z < L.PLAZA_CAJA.z1;

/* ---------- dónde van las piezas: el valle no pone árboles ni casas encima (la época suma las suyas en RESERVAS) ---------- */
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const caja = (x0, x1, z0, z1) => ({ x0, x1, z0, z1 });
const FIJO = [
  caja(L.SALVO_CAJA.x0, L.SALVO_CAJA.x1, L.SALVO_CAJA.z0, L.SALVO_CAJA.z1), caja(L.PLAZA_CAJA.x0, L.PLAZA_CAJA.x1, L.PLAZA_CAJA.z0, L.PLAZA_CAJA.z1),
  caja(L.BARRIO.x - 5.0, L.BARRIO.x + 5.0, L.BARRIO.y - 0.7, L.BARRIO.y + 3.75),     // las tres hileras del barrio con su escuela
  caja(8.7, 10.6, 6.6, 8.5), caja(11.4, 12.8, 6.8, 8.4), caja(14.2, 16.4, 6.2, 8.1), caja(15.3, 16.7, 13.9, 15.5),   // la biblioteca, el estudio, la plaza con wifi, el cibercafé
];
const enFijo = (x, z, m = 0) => FIJO.some(r => x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);

/* ---------- LA CIUDAD: los edificios de la rambla (detrás del borde del fondo, junto al Salvo) y las casas de la izquierda ----------
   Cada edificio es distinto: [x, z, ancho, fondo, alto, semilla, remate] (remate: 'tanque', 'mansarda', 'escalon', 'ninguno') */
export const EDIFICIOS = [
  [9.95, 4.6, 0.95, 0.9, 1.25, 2, 'mansarda'], [11.2, 4.65, 1.35, 1.0, 1.95, 1, 'tanque'], [12.55, 4.55, 0.9, 0.85, 1.05, 3, 'escalon'],
  [13.75, 4.65, 1.2, 0.95, 1.65, 4, 'tanque'], [15.0, 4.55, 0.8, 0.85, 1.35, 6, 'ninguno'], [16.25, 4.65, 1.4, 1.0, 2.1, 5, 'escalon'], [17.45, 4.6, 0.7, 0.9, 1.15, 7, 'mansarda'],
];
/* las casas de la ciudad (fuera del barrio del gesto): de una o dos plantas, cada una de su color */
export const CIUDAD = [
  [4.75, 9.7, 0.95, 2, 11], [4.7, 11.25, 0.85, 1, 13], [4.8, 12.85, 1.0, 2, 14], [4.7, 14.55, 0.9, 1, 16],
  [16.95, 10.35, 0.9, 1, 17], [17.2, 12.0, 0.85, 2, 18], [17.1, 13.5, 0.8, 1, 19],
];
/* el kiosco de la esquina y la parada del ómnibus (en el borde del frente: bajos, para que no tapen el barrio) */
export const KIOSCO = { x: 13.6, y: 17.1 }, PARADA = { x: 9.0, y: 17.15 };

/* ---------- LOS ÁRBOLES (del tablero A, más los de la ciudad) ---------- */
const CAND_ARB = [
  [17.4, 6.2, 'paraiso'], [4.3, 8.4, 'ceibo'], [4.2, 16.2, 'jacaranda'], [7.4, 17.4, 'platano'], [12.0, 17.5, 'ceibo'],
  [16.4, 17.4, 'pino'], [17.4, 16.3, 'paraiso'], [17.45, 14.4, 'pino'], [17.5, 8.4, 'jacaranda'],
  [5.75, 9.75, 'pino'], [5.7, 12.0, 'paraiso'], [5.75, 14.0, 'pino'], [8.9, 10.15, 'jacaranda'], [3.95, 6.2, 'pino'], [3.95, 4.4, 'paraiso'],
];
// los plátanos de la avenida, a los dos lados
for (let x = 9.9; x < 17.9; x += 1.55) CAND_ARB.push([x, 8.55, 'platano'], [x + 0.75, 9.95, 'platano']);
// los de la rambla, del lado de la ciudad
for (let x = 10.0; x < 17.9; x += 2.1) CAND_ARB.push([x, 3.95, 'palmera']);
export const ARBOLES = CAND_ARB.filter(([x, z]) => enLosa(x, z) && !enAgua(x, z) && !enCalle(x, z, 0.1) && !enFijo(x, z, 0.1) && !enRambla(x, z) && x <= 17.7 && z <= 17.7)
  .map(([x, z, e], i) => ({ x, z, e, s: e === 'palmera' ? 0.82 : 0.8 + h3(i, 3) * 0.16, sem: 60 + i }));

/* ---------- ¿se camina? ---------- */
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  if (alturaDe(x, z) < -0.02) return false;                                      // el río
  if (x > L.SALVO_CAJA.x0 && x < L.SALVO_CAJA.x1 && z > L.SALVO_CAJA.z0 && z < L.SALVO_CAJA.z1) return false;
  for (const t of ARBOLES) if (Math.abs(x - t.x) < 0.2 && Math.abs(z - t.z) < 0.2) return false;
  for (const [cx, cz, w] of CIUDAD) if (Math.abs(x - cx) < w / 2 + 0.05 && Math.abs(z - cz) < 0.45) return false;
  for (const [ex, ez, w, d] of EDIFICIOS) if (Math.abs(x - ex) < w / 2 && Math.abs(z - ez) < d / 2) return false;
  return true;
}
export const libre = pisable;
export const ZONAS = {
  calles: L.CALLES, veredas: L.VEREDAS, manzanas: L.MANZANAS, ramblas: L.RAMBLAS, edificios: EDIFICIOS, ciudad: CIUDAD, arboles: ARBOLES,
  rio: { nivel: NIVEL, nota: 'el Río de la Plata detrás de la rambla de los dos bordes del fondo (x < 2,6 o z < 2,6)' },
};

/* ============================================================
   EL SUELO: el pasto, las veredas, el asfalto y el granito del muro; el año lo repinta
   ============================================================ */
const veteado = (lista, x, z, f = 2) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const TONOS_GRANITO = [MV.granito, MV.granitoD, '#b88e82', MV.granitoL], TONOS_TELON = ['#94bd66', '#8fb862', '#9cc26c', '#92ba64'];
const K_PAS = 0, K_PAV = 1, K_ASF = 2, K_GRA = 3, K_TEL = 4;
/* el pasto según la estación: el verano seco, el otoño pardo, el invierno gris verdoso, la primavera tierna */
const VIRA_PAS = [['#b9c47a', 0.28], ['#b6a874', 0.34], ['#90a68c', 0.32], ['#a2d27a', 0.18]];
const VIRA_PAV = [null, ['#c9bca2', 0.12], ['#b8bcc0', 0.16], null];
const C1 = new THREE.Color(), C2 = new THREE.Color(), LEJOS = new THREE.Color('#c9d3d6');
const mancha = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.83 + Math.sin(z * 0.61) * 1.6) + 0.25 * Math.cos(z * 0.77 - x * 0.29 + 1.3);
function zona(x, z) {
  if (enCalle(x, z)) return K_ASF;
  if (enVereda(x, z) || enRambla(x, z) || enPlaza(x, z)) return K_PAV;
  if (x < E0 || z < E0) return K_TEL;
  return K_PAS;
}
function tono(q, e, out) {
  out.copy(q.c0);
  const V = q.k === K_PAS || q.k === K_TEL ? VIRA_PAS : q.k === K_PAV || q.k === K_GRA ? VIRA_PAV : null;
  if (V && V[e]) out.lerp(C2.set(V[e][0]), V[e][1] * (q.k === K_PAS ? 0.85 + 0.3 * (q.m - 0.5) : 1));
  if (q.lejos) out.lerp(LEJOS, q.lejos);
  return out;
}
const R = 0.25;
const ejes = a0 => { const l = []; for (let u = E1; u > a0 + 1e-6; u -= R) l.unshift(Math.round(u * 1000) / 1000); l.unshift(a0); return l; };
const XS = ejes(X0), ZS = ejes(Z0);
export function suelo(K) {
  const NX = XS.length, NZ = ZS.length, H = XS.map(x => ZS.map(z => alturaDe(x, z)));
  const pts = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const x = XS[i], z = ZS[j], k = zona(x, z);
    const c0 = new THREE.Color(k === K_ASF ? veteado(TONOS.asfalto, x, z, 3) : k === K_PAV ? veteado(TONOS.vereda, x, z, 3) : k === K_TEL ? veteado(TONOS_TELON, x, z, 3) : veteado(TONOS.pasto, x + h3(Math.floor(x * 2), Math.floor(z * 2), 3) * 0.6, z, 3));
    const fuera = Math.max(E0 - x, E0 - z, 0);
    pts.push({ k, c0, m: mancha(x, z), lejos: fuera > 0 ? Math.min(1, fuera / 6) * 0.22 : 0, c: new THREE.Color() });
  }
  const pos = [], ref = [], cortes = [], va = new THREE.Vector3(), vb = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, q, s) => {
    for (const v of [p, q, s]) if (v[0] + v[2] < CHAFLAN - 1e-6) return;
    if (Math.max(p[1], q[1], s[1]) < NIVEL - 0.15) return;
    va.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); vb.set(s[0] - p[0], s[1] - p[1], s[2] - p[2]); n.crossVectors(va, vb).normalize();
    const x = (p[0] + q[0] + s[0]) / 3, z = (p[2] + q[2] + s[2]) / 3;
    if (Math.abs(n.y) < 0.8) { cortes.push({ k: K_GRA, c0: new THREE.Color(veteado(TONOS_GRANITO, x, z, 4)), ini: pos.length / 3, lejos: 0 }); for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(-1); } }
    else for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); ref.push(v[3]); }
  };
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < NZ - 1; j++) {
    const P = (a, b) => [XS[a], H[a][b], ZS[b], a * NZ + b];
    const a = P(i, j), b = P(i, j + 1), d = P(i + 1, j), e = P(i + 1, j + 1);
    if (Math.abs(a[1] - e[1]) <= Math.abs(b[1] - d[1])) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); propia(geo);
  const otro = new THREE.Color();
  const pintar = ({ i, j = i, k = 0 }) => {
    const arr = col.array;
    for (const q of pts) { tono(q, i, q.c); if (k > 0 && j !== i) q.c.lerp(tono(q, j, otro), k); }
    for (let t = 0; t < ref.length; t++) { if (ref[t] < 0) continue; const c = pts[ref[t]].c, o = t * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    for (const q of cortes) { tono(q, i, C1); if (k > 0 && j !== i) C1.lerp(tono(q, j, otro), k); for (let t = 0; t < 3; t++) { const o = (q.ini + t) * 3; arr[o] = C1.r; arr[o + 1] = C1.g; arr[o + 2] = C1.b; } }
    col.needsUpdate = true;
  };
  pintar({ i: 0 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, side: THREE.DoubleSide });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}
/* la losa: el corte en las dos caras que mira la cámara, por capas; donde hay río, el agua y el lecho */
export function losa(K) {
  const pos = [], col = [], c = new THREE.Color(), P = 0.1;
  const CAPAS = [[-0.07, 9, MV.pastoD], [-0.24, -0.07, MV.tierra], [-0.46, -0.24, MV.tierraD], [FONDO, -0.46, MV.losaD]];
  const capa = (cc, ya0, ya1, yb0, yb1, pa, pb, enX) => {
    if (ya1 <= ya0 && yb1 <= yb0) return; c.set(cc);
    const Q = (u, y) => enX ? [E1, y, u] : [u, y, E1];
    for (const v of [Q(pa, ya0), Q(pb, Math.max(yb0, yb1)), Q(pa, Math.max(ya0, ya1)), Q(pa, ya0), Q(pb, yb0), Q(pb, Math.max(yb0, yb1))]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  };
  for (const enX of [true, false]) {
    const u0 = enX ? Z0 : X0, N = Math.ceil((E1 - u0) / P - 1e-6);
    for (let k = 0; k < N; k++) {
      const pa = u0 + k * P, pb = Math.min(E1, pa + P), ha = enX ? alturaDe(E1, pa) : alturaDe(pa, E1), hb = enX ? alturaDe(E1, pb) : alturaDe(pb, E1);
      if (ha < NIVEL || hb < NIVEL) capa(MV.rioD, Math.min(ha, NIVEL), NIVEL, Math.min(hb, NIVEL), NIVEL, pa, pb, enX);
      for (const [y0, y1, cc] of CAPAS) capa(cc, y0, Math.min(y1, ha), y0, Math.min(y1, hb), pa, pb, enX);
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, recibe: false, side: THREE.DoubleSide });
}

/* ============================================================
   EL RÍO DE LA PLATA: el agua color de león que corre despacio (las celdas que quedan bajo el nivel), los botes, un velero, el
   Cerro con su fortaleza y el puerto con sus grúas
   ============================================================ */
export function rioDeLaPlata(K, vivos = []) {
  const g = new THREE.Group();
  const pos = [], uv = [];
  for (let i = 0; i < XS.length - 1; i++) for (let j = 0; j < ZS.length - 1; j++) {
    const xa = XS[i], xb = XS[i + 1], za = ZS[j], zb = ZS[j + 1];
    if (xa + za < CHAFLAN - 0.3) continue;
    if (Math.min(alturaDe(xa, za), alturaDe(xb, za), alturaDe(xa, zb), alturaDe(xb, zb)) > NIVEL - 0.005) continue;
    for (const [x, z] of [[xa, za], [xa, zb], [xb, za], [xa, zb], [xb, zb], [xb, za]]) { pos.push(x, 0, z); uv.push(x / 2.6, -z / 2.6); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const tex = texRioTab().clone(); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true;
  const mat = K.matMapa(tex, { emissive: new THREE.Color('#000000') });
  const agua = new THREE.Mesh(propia(geo), mat); agua.position.y = NIVEL; agua.receiveShadow = true; agua.userData.vivo = true; g.add(agua);
  // el Cerro, al otro lado de la bahía (a la izquierda), y el puerto con sus grúas detrás del borde del fondo
  const ce = cerro(K, { s: 1.1 }); ce.position.set(-2.4, NIVEL, 8.6); ce.rotation.y = 0.4; g.add(ce);
  const pu = puerto(K, { L: 4.4 }); pu.position.set(12.4, 0, -1.6); g.add(pu);
  // los botes y el velero (animados: van y vuelven por el agua)
  const botes = new THREE.Group(); botes.userData.vivo = true; g.add(botes);
  const lista = [[-0.9, 13.2, 'z', 0], [-0.2, 4.6, 'z', 1], [6.0, 0.3, 'x', 2], [9.5, -0.9, 'x', 3]].map(([x, z, eje, i]) => {
    const h = new THREE.Group(); h.position.set(x, NIVEL + 0.02, z); h.rotation.y = eje === 'x' ? 0 : PI / 2;
    const b = i === 1 ? velero(K, { s: 0.9, semilla: 3, vel: 0.1, L: 3 }) : bote(K, { vel: 0.1, L: 3, semilla: i });
    if (b.userData.x0 === undefined) b.userData.x0 = 0; h.add(b); botes.add(h); return b;
  });
  vivos.push(t => { tex.offset.set(0.012 * t, 0.005 * t); for (const b of lista) b.userData.animar && b.userData.animar(t); });
  g.userData.noche = v => mat.emissive.set('#1c2638').multiplyScalar(0.45 * v);
  return g;
}

/* ============================================================
   LA RAMBLA (las dos, con su muro de granito, sus faroles y sus bancos) y el brillo de sus faroles de noche
   ============================================================ */
function ramblas(K) {
  const g = new THREE.Group(), faroles = [];
  L.RAMBLAS.forEach(r => {
    const Lr = r.t1 - r.t0, m = (r.t0 + r.t1) / 2, x0 = r.eje === 'x' ? m : -m, ancho = 0.7;
    const o = rambla(K, { L: Lr, ancho, curva: r.curva, z0: r.c, x0, lado: r.lado, alto: 0.18, faroles: r.faroles, bancos: r.bancos, huecos: r.eje === 'z' ? [-L.PLAYA.escalera] : [] });   // el hueco de la escalera de la playa
    if (r.eje === 'z') o.rotation.y = PI / 2;
    g.add(o);
    // el muro de granito: un material por tramo (cada uno con su repetición); uno solo para todos, para fundirlo en una malla
    let mg = null; o.traverse(h => { if (h.isMesh && h.material && h.material.map && /granito/.test(h.material.map.name || h.material.name || '') || (h.isMesh && h.material && h.material.map && h.geometry.parameters && h.geometry.parameters.depth === 0.09)) { if (!mg) mg = h.material; else h.material = mg; } });
    const zM = o.userData.zMuro;
    for (let i = 0; i < r.faroles; i++) {
      const lx = x0 - Lr / 2 + Lr * (i + 0.5) / r.faroles + 0.1, lz = zM(lx - 0.1) - r.lado * (ancho - 0.1);
      faroles.push(r.eje === 'z' ? { x: lz, z: -lx, y: 0.045 + 0.82 } : { x: lx, z: lz, y: 0.045 + 0.82 });
    }
  });
  return { g, faroles };
}

/* ============================================================
   LA CIUDAD: los edificios de la rambla (cada uno con su versión de noche: las ventanas encendidas), las casas de la izquierda,
   el kiosco y la parada
   ============================================================ */
const TINTES = new Map();
const teñido = (m, col) => { const k = m.uuid + col; if (!TINTES.has(k)) { const n = m.clone(); n.color = new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.15); TINTES.set(k, n); } return TINTES.get(k); };
const REVOQUES = ['#f1e6d0', '#c4d2dc', '#efc8b0', '#e2d8c0', '#dcb888', '#c8d8c0', '#f4e2c4', '#d0bcb0'];
function edificioRambla(K, [, , w, d, h, sem, remate], luz) {
  const g = new THREE.Group(), col = REVOQUES[sem % REVOQUES.length], pisos = Math.max(4, Math.round(h / 0.17));
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), col, O(0.0022)), 0, h / 2, 0);
  const pz = panoSalvo(K, w - 0.06, h - 0.14, { pisos, semilla: sem, pil: 2, balcon: sem % 2 === 0, luz }); pz.position.set(0, 0.08, d / 2 + 0.004); g.add(pz);
  const px = panoSalvo(K, d - 0.06, h - 0.14, { pisos, semilla: sem + 3, pil: 2, balcon: false, luz }); px.position.set(w / 2 + 0.004, 0.08, 0); px.rotation.y = PI / 2; g.add(px);
  // el revoque de cada uno: la fachada (que viene de la textura del Salvo) se tiñe con su color, para que no sean todos iguales
  for (const pano of [pz, px]) pano.traverse(o => { if (o.isMesh && o.material && o.material.map) o.material = teñido(o.material, col); });
  pon(g, K.malla(K.caja(r2(w + 0.004), 0.08, r2(d + 0.004)), '#8f8478', { sinTinta: true }), 0, 0.04, 0);   // el zócalo
  pon(g, K.malla(K.caja(r2(w + 0.03), 0.04, r2(d + 0.03)), MV.pretil, O(0.001)), 0, h + 0.02, 0);
  if (remate === 'tanque') { pon(g, K.malla(K.caja(0.32, 0.16, 0.26), MV.azotea, O(0.001)), -w * 0.2, h + 0.1, -d * 0.1); pon(g, K.malla(K.cilindro(0.07, 0.07, 0.16, 8), MV.tanque, O(0.001)), w * 0.22, h + 0.1, -d * 0.15); }
  if (remate === 'mansarda') { const m = K.malla(K.caja(r2(w - 0.1), 0.22, r2(d - 0.1)), '#6d7480', O(0.0015)); m.position.set(0, h + 0.13, 0); g.add(m); pon(g, K.malla(K.caja(r2(w - 0.24), 0.02, r2(d - 0.24)), '#5a606a', { sinTinta: true }), 0, h + 0.25, 0); }
  if (remate === 'escalon') { pon(g, K.malla(K.caja(r2(w * 0.6), 0.34, r2(d * 0.6)), col, O(0.0015)), -w * 0.12, h + 0.17, -d * 0.12); pon(g, K.malla(K.caja(r2(w * 0.6 + 0.03), 0.03, r2(d * 0.6 + 0.03)), MV.pretil, O(0.001)), -w * 0.12, h + 0.35, -d * 0.12); }
  return g;
}
export function ciudad(K) {
  const g = new THREE.Group(), dia = new THREE.Group(), noche = new THREE.Group(), ventanas = [];
  for (const e of EDIFICIOS) for (const [grupo, luz] of [[dia, 0], [noche, 0.55]]) { const b = edificioRambla(K, e, luz); fundirVC(K, b); b.position.set(e[0], 0, e[1]); grupo.add(b); }
  g.add(dia, noche); noche.visible = false;
  // las casas de la ciudad: cada una con su ventana, que de noche se enciende (cálida o azul, según la casa)
  for (const [x, z, w, pisos, sem] of CIUDAD) {
    const c = casa(K, { w, d: 0.8, pisos, semilla: sem, conexion: h3(sem, 2) > 0.5 ? 'tele' : 'nada', ventana: 'apagada', puerta: sem % 2 ? 'der' : 'izq' });
    fundirVC(K, c); c.position.set(x, 0, z); g.add(c); ventanas.push({ c, azul: h3(sem, 7) > 0.45 });
  }
  // EL KIOSCO de la esquina: la casilla verde con su toldo y los diarios colgados
  { const k = new THREE.Group(); k.position.set(KIOSCO.x, 0, KIOSCO.y); g.add(k);
    pon(k, K.malla(K.caja(0.46, 0.42, 0.34), '#4f7d5a', O(0.0015)), 0, 0.21, 0);
    pon(k, K.malla(K.caja(0.36, 0.2, 0.02), '#e8dcbc', { sinTinta: true }), 0, 0.27, 0.172);
    for (let i = 0; i < 4; i++) pon(k, K.malla(K.caja(0.07, 0.09, 0.006), ['#f0ece0', '#e8b84a', '#d9583a', '#7ab0d8'][i], { sinTinta: true }), -0.12 + i * 0.08, 0.3, 0.18);
    const t = K.malla(K.caja(0.56, 0.02, 0.24), '#d9583a', O(0.001)); t.position.set(0, 0.45, 0.12); t.rotation.x = 0.25; k.add(t);
    pon(k, K.malla(K.caja(0.5, 0.03, 0.38), '#3e6a4a', O(0.001)), 0, 0.44, 0); fundirVC(K, k); }
  // LA PARADA del ómnibus: el techito sobre dos caños y el banco
  { const p = new THREE.Group(); p.position.set(PARADA.x, 0, PARADA.y); g.add(p);
    for (const s of [-1, 1]) pon(p, K.malla(K.cilindro(0.012, 0.012, 0.5, 5), '#6a6e72', { sinTinta: true }), s * 0.24, 0.25, -0.06);
    pon(p, K.malla(K.caja(0.62, 0.025, 0.26), '#3a6a9a', O(0.001)), 0, 0.51, 0);
    pon(p, K.malla(K.caja(0.5, 0.025, 0.1), '#8a6a4a', O(0.001)), 0, 0.14, -0.04);
    pon(p, K.malla(K.caja(0.5, 0.3, 0.012), '#a8c4d8', { sinTinta: true, transparent: true, opacity: 0.5 }), 0, 0.3, -0.12); fundirVC(K, p); }
  g.userData.noche = on => {
    dia.visible = !on; noche.visible = !!on;
    for (const v of ventanas) { const vid = []; v.c.userData.ventana(on ? 'encendida' : 'apagada'); if (on && !v.azul) v.c.traverse(o => { if (o.isMesh && o.material && o.material.emissive && o.userData.vivo && o.material.emissiveIntensity > 0) vid.push(o); }); vid.forEach(o => { o.material.color.set('#ffd98e'); o.material.emissive.set('#e0a040'); }); }
  };
  return g;
}

/* ============================================================
   LOS ÁRBOLES (instanciados: el año los tiñe y los pela). Las especies: el plátano (amarillo en otoño, pelado en invierno), el
   paraíso (amarillo en otoño, pelado en invierno), el jacarandá (violeta en primavera, pelado en invierno), el ceibo (rojo en
   flor en primavera y verano, pelado en invierno), el pino de los fondos y la palmera de la rambla (siempre verdes)
   ============================================================ */
const COPA = [[0, 0.95, 0, 0.42, 0.85], [0.22, 0.86, 0.13, 0.3, 0.85], [-0.21, 0.84, -0.11, 0.3, 0.85], [0.04, 1.14, 0.04, 0.26, 0.8], [-0.08, 0.98, 0.24, 0.26, 0.8]];
/* el color de la copa de cada especie en cada estación (null: pelado) */
const COPAS = {
  platano: ['#86ab52', '#d0a84a', null, '#a6cf6a'],
  paraiso: ['#5d8c48', '#c6b24e', null, '#78a85a'],
  jacaranda: ['#6f9a4e', '#a3a152', null, '#9584cf'],
  ceibo: ['#5f8a40', '#7e8c48', null, '#6a9a4c'],
  pino: ['#4f7a48', '#4c7646', '#48703f', '#568650'],   // siempre verde: el pino de las plazas y los fondos
};
const FLORES = { ceibo: [1, 0, 0, 1], jacaranda: [0, 0, 0, 0] };   // el ceibo florece rojo en verano y primavera
export function arboleda(K, libreEpoca = () => true) {
  const g = new THREE.Group(), o = new THREE.Object3D();
  for (let i = ARBOLES.length - 1; i >= 0; i--) { const t = ARBOLES[i]; if (t.x >= E0 && t.z >= E0 && (reservado(t.x, t.z, 0.2) || !libreEpoca(t.x, t.z, 0.2))) ARBOLES.splice(i, 1); }
  const hojas = ARBOLES.filter(t => t.e !== 'palmera'), palmas = ARBOLES.filter(t => t.e === 'palmera'), N = hojas.length;
  const tr = K.instancias(K.cilindro(0.045, 0.066, 0.6, 6), '#b9ad94', N, { grosor: 0.003 });
  const ra = K.instancias(K.cilindro(0.01, 0.024, 0.46, 4), MV.troncoD, N * 5, { grosor: 0.002 });
  const copas = K.instancias(K.esfera(1, 0.45), '#ffffff', N * COPA.length, { grosor: 0.004 }); copas.material = copas.material.clone();
  const flores = K.instancias(K.esfera(0.04, 0.35), MV.ceiboL, N * 16, { sinTinta: true });
  const base = [];   // las matrices de las copas, por árbol (para pelarlas en invierno)
  hojas.forEach((t, i) => {
    const s = t.s, rot = h3(t.sem, 9) * 6.28, cs = Math.cos(rot), sn = Math.sin(rot), en = (lx, ly, lz) => [t.x + (lx * cs + lz * sn) * s, ly * s, t.z + (-lx * sn + lz * cs) * s];
    o.position.set(t.x, 0.3 * s, t.z); o.rotation.set(0, rot, 0); o.scale.setScalar(s); o.updateMatrix(); tr.setMatrixAt(i, o.matrix);
    for (let b = 0; b < 5; b++) {
      const a = rot + b * 1.257, inc = 0.6 + h3(t.sem, b, 2) * 0.35, yb = (0.72 + h3(t.sem, b) * 0.2) * s;
      o.position.set(t.x + Math.cos(a) * 0.1 * s, yb, t.z + Math.sin(a) * 0.1 * s); o.rotation.set(0, 0, 0); o.rotateOnAxis(new THREE.Vector3(Math.sin(a), 0, -Math.cos(a)), inc); o.scale.setScalar(s); o.updateMatrix(); ra.setMatrixAt(i * 5 + b, o.matrix);
    }
    COPA.forEach(([lx, ly, lz, rr, sy], k) => { const q = rr * s * (0.9 + h3(t.sem, k, 11) * 0.2); o.position.set(...en(lx, ly, lz)); o.rotation.set(0, 0, 0); o.scale.set(q, q * sy, q); o.updateMatrix(); base.push({ m: o.matrix.clone(), t }); });
    for (let f = 0; f < 16; f++) { const a = f * 2.4 + rot, e = 0.2 + h3(t.sem, f, 20) * 1.1, r = 0.36 + h3(t.sem, f, 21) * 0.1; o.position.set(t.x + Math.cos(a) * Math.cos(e) * r * s, (0.95 + Math.sin(e) * 0.3) * s, t.z + Math.sin(a) * Math.cos(e) * r * s); o.rotation.set(0, 0, 0); o.scale.setScalar(t.e === 'ceibo' ? s : 0.0001); o.updateMatrix(); flores.setMatrixAt(i * 16 + f, o.matrix); }
  });
  for (const m of [tr, ra, flores]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  copas.userData.vivo = true; flores.userData.vivo = true; g.add(copas);
  // las palmeras de la rambla (siempre verdes): el tronco alto en anillos y el penacho
  const pt = K.instancias(K.cilindro(0.04, 0.052, 1.0, 7), MV.tronco, palmas.length, { grosor: 0.003 });
  const pf = K.instancias(K.cono(0.07, 0.5, 4), MV.palma, palmas.length * 8, { grosor: 0.0015 });
  palmas.forEach((t, i) => {
    const s = t.s, h = 1.3 * s; o.position.set(t.x, h / 2, t.z); o.rotation.set(0, 0, 0); o.scale.set(s, h, s); o.updateMatrix(); pt.setMatrixAt(i, o.matrix);
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2 + t.sem; o.position.set(t.x + Math.sin(a) * 0.2 * s, h + 0.02, t.z + Math.cos(a) * 0.2 * s); o.rotation.set(Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9, 'XZY'); o.scale.set(s, s, s * 0.3); o.updateMatrix(); pf.setMatrixAt(i * 8 + k, o.matrix); }
  });
  for (const m of [pt, pf]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  // LAS HOJAS CAÍDAS del otoño (de los plátanos), en las veredas y en el pasto alrededor de cada árbol
  const HO = ['#d0a84a', '#b8863a', '#c9b45a'], caidas = HO.map(c => K.instancias(K.caja(1, 1, 1), c, N * 8, { sinTinta: true, sombra: false })), kh = [0, 0, 0];
  hojas.forEach(t => { for (let f = 0; f < 20; f++) { const a = h3(t.sem, f, 30) * 6.28, r = 0.12 + h3(t.sem, f, 31) * 0.75, x = t.x + Math.cos(a) * r, z = t.z + Math.sin(a) * r, w = f % 3; if (kh[w] >= N * 8 || enAgua(x, z) || x > E1 || z > E1) continue; o.position.set(x, 0.008, z); o.rotation.set(0, a * 3, 0); o.scale.set(0.055, 0.005, 0.035); o.updateMatrix(); caidas[w].setMatrixAt(kh[w]++, o.matrix); } });
  caidas.forEach((m, w) => { m.count = kh[w]; if (m.userData.casco) m.userData.casco.count = kh[w]; m.instanceMatrix.needsUpdate = true; m.userData.vivo = true; g.add(m); });
  const puestos = ARBOLES.filter(t => t.x >= E0 && t.z >= E0).map(t => ({ x: t.x, z: t.z, r: 0.15 }));
  const cc = new THREE.Color(), c2 = new THREE.Color(), M = new THREE.Matrix4(), Sm = new THREE.Matrix4();
  function vestir(i, k = 0, j = i) {
    const w = e => (i === e ? 1 - k : 0) + (j === e && j !== i ? k : 0);
    base.forEach(({ m, t }, n) => {
      const A = COPAS[t.e] || COPAS.platano, a = A[i], b = A[j], pel = (a ? 0 : 1 - k) + (b ? 0 : k);   // cuánto está pelado
      cc.set(a || b || A[1]).lerp(c2.set(b || a || A[1]), k);
      const f = Math.max(0.0001, 1 - pel); M.copy(m); if (f < 0.999) { const e = new THREE.Vector3(); M.decompose(e, new THREE.Quaternion(), new THREE.Vector3()); Sm.makeTranslation(e.x, e.y, e.z).multiply(new THREE.Matrix4().makeScale(f, f, f)).multiply(new THREE.Matrix4().makeTranslation(-e.x, -e.y, -e.z)); M.premultiply(Sm); }
      copas.setMatrixAt(n, M); copas.setColorAt(n, cc);
    });
    copas.instanceMatrix.needsUpdate = true; if (copas.instanceColor) copas.instanceColor.needsUpdate = true;
    flores.visible = w(0) + w(3) >= 0.5;
    caidas.forEach(m => m.visible = w(1) >= 0.35 || (w(2) > 0 && w(2) < 0.5));
  }
  vestir(0);
  return { g, puestos, vestir };
}

/* ============================================================
   LAS FAROLAS de las calles (la avenida, las calles del barrio) y el brillo de los faroles de la rambla, de noche
   ============================================================ */
const texBrillo = () => textura('mv-va-brillo', 64, 64, (g, w, h) => { const r = g.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,220,150,1)'); r.addColorStop(0.35, 'rgba(255,200,120,0.45)'); r.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = r; g.fillRect(0, 0, w, h); });
const CAND_FAR = [];
for (let x = 9.6; x < 17.9; x += 2.4) CAND_FAR.push([x, 8.7, 1], [x + 1.2, 9.8, -1]);
for (const dx of [-5.6, -3.5, 2.6, 5.0]) CAND_FAR.push([L.BARRIO.x + dx, L.BARRIO.y + 1.05, 1], [L.BARRIO.x + dx + 0.3, L.BARRIO.y + 3.85, 1]);
export const FAROLAS = CAND_FAR.filter(([x, z]) => !ARBOLES.some(t => Math.hypot(x - t.x, z - t.z) < 0.35) && !enFijo(x, z, -0.05)).map(([x, z, d]) => ({ x, z, d, y: 1.09 }));
export function farolas(K, extra = []) {
  const g = new THREE.Group(), o = new THREE.Object3D(), N = FAROLAS.length, HF = 1.15;
  const poste = K.instancias(K.cilindro(0.016, 0.024, HF, 6), '#4a4e52', N, { grosor: 0.0015 }), brazo = K.instancias(K.caja(0.025, 0.02, 0.16), '#4a4e52', N, { grosor: 0.001 });
  const cabeza = K.instancias(K.caja(0.06, 0.035, 0.1), '#5a5e62', N, { grosor: 0.001 }), luz = K.instancias(K.caja(0.05, 0.012, 0.085), '#e6e2d6', N, { sinTinta: true });
  luz.material = luz.material.clone(); luz.material.emissive = new THREE.Color('#000000');
  const focos = [];
  FAROLAS.forEach((f, i) => {
    const hz = f.z + f.d * 0.12;
    o.rotation.set(0, 0, 0); o.position.set(f.x, HF / 2, f.z); o.scale.setScalar(1); o.updateMatrix(); poste.setMatrixAt(i, o.matrix);
    o.position.set(f.x, HF - 0.01, f.z + f.d * 0.07); o.updateMatrix(); brazo.setMatrixAt(i, o.matrix);
    o.position.set(f.x, HF - 0.03, hz); o.updateMatrix(); cabeza.setMatrixAt(i, o.matrix);
    o.position.set(f.x, HF - 0.052, hz); o.updateMatrix(); luz.setMatrixAt(i, o.matrix);
    focos.push({ x: f.x, y: HF - 0.06, z: hz });
  });
  for (const m of [poste, brazo, cabeza, luz]) { m.instanceMatrix.needsUpdate = true; g.add(m); }
  const todos = [...focos, ...extra];
  const mb = new THREE.MeshBasicMaterial({ map: texBrillo(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const gs = propia(new THREE.PlaneGeometry(1.2, 1.2)); gs.rotateX(-PI / 2);
  const gh = propia(new THREE.PlaneGeometry(0.4, 0.4));
  const suelos = new THREE.InstancedMesh(gs, mb, todos.length), halos = new THREE.InstancedMesh(gh, mb, todos.length);
  const DIRc = new THREE.Vector3(Math.cos(PI / 6) * Math.SQRT1_2, 0.5, Math.cos(PI / 6) * Math.SQRT1_2).normalize(), qh = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), DIRc);
  todos.forEach((c, i) => { o.position.set(c.x, 0.06, c.z); o.quaternion.identity(); o.scale.setScalar(1); o.updateMatrix(); suelos.setMatrixAt(i, o.matrix); o.position.set(c.x, c.y, c.z); o.quaternion.copy(qh); o.updateMatrix(); halos.setMatrixAt(i, o.matrix); });
  for (const m of [suelos, halos]) { m.instanceMatrix.needsUpdate = true; m.renderOrder = 4; m.frustumCulled = false; m.visible = false; m.userData.vivo = true; g.add(m); }
  const encendido = new THREE.Color('#ffd28a');
  return { g, noche(v) { v = Math.max(0, Math.min(1, v)); luz.material.emissive.copy(encendido).multiplyScalar(v); mb.opacity = v * 0.6; suelos.visible = halos.visible = v > 0.02; } };
}

/* ============================================================
   TODO EL VALLE de una vez: lo quieto (que la época funde: lo vivo, lo instanciado y lo transparente se salta solo), el año y la
   noche
   ============================================================ */
export function crearValle(K, vivos = [], { libre: libreEpoca } = {}) {
  const quieto = new THREE.Group();
  const s = suelo(K), rio = rioDeLaPlata(K, vivos), ra = ramblas(K), ci = ciudad(K), ar = arboleda(K, libreEpoca), fa = farolas(K, ra.faroles);
  // LA PLAYA DE LA RAMBLA (con su escalera) y EL MONUMENTO A IEMANJÁ en la vereda, junto a la punta de atrás: permanentes
  const pl = playaRambla(K), mo = monumentoIemanja(K); mo.position.set(L.MONUMENTO.x, 0.045, L.MONUMENTO.y);
  vivos.push(t => pl.userData.animar(t));
  quieto.add(s, losa(K), rio, ra.g, ci, ar.g, fa.g, pl, mo);
  ci.userData.vivo = true;   // la ciudad tiene día y noche: no se funde entera (sus edificios ya vienen livianos)
  let paso = null, nocheAntes = null;
  /* el año: acepta la estación del motor ({ i, k, sig }) o { i, j, k } */
  const año = e => {
    const i = ((e.i % NE) + NE) % NE, k = Math.round((e.k || 0) * 40) / 40, j = e.j ?? (i + 1) % NE, p = `${i}|${j}|${k}`;
    if (p === paso) return; paso = p;
    s.userData.pintar({ i, j, k }); ar.vestir(i, k, j);
  };
  const estacion = (e, k = 0) => año({ i: typeof e === 'number' ? e : Math.max(0, ESTACIONES.indexOf(e)), k });
  const noche = v => { v = Math.max(0, Math.min(1, v)); fa.noche(v); rio.userData.noche(v); const on = v > 0.45; if (on !== nocheAntes) { nocheAntes = on; ci.userData.noche(on); } };
  año({ i: 0, k: 0 }); noche(0);
  return { quieto, suelo: s, rio, veg: ar, ciudad: ci, playa: pl, monumento: mo, año, estacion, noche, puestos: ar.puestos };
}
