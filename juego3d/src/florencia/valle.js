/* ============================================================
   florencia/valle
   Florencia en 3D (Época 16), la maqueta B de la hoja (juego3d/bocetos/florencia.html, ABABB): el Arno cruza el tablero en
   diagonal con su agua verde, sus juncos y los álamos de la orilla, y el Ponte Vecchio lo salta a la derecha. Atrás, la
   ciudad: el Duomo con el campanile y el Baptisterio por el borde izquierdo (el héroe), Orsanmichele en el centro, el
   enlosado de pietra forte de las calles y las casas de revoque con sus aleros; adelante, el Oltrarno de los artesanos, con
   la bottega en su patio, y las colinas del borde derecho con sus terrazas de olivos, sus cipreses y la villa de Careggi.
   El año (ESTACIONES_FLORENCIA del motor) viste el suelo: el verde tierno de la primavera, el verano dorado y seco con el
   Arno bajo, el otoño de la vendimia con el río crecido y el invierno pálido, con la nieve rara de los años fríos.
   La geometría es la del motor (09l-florencia, espejada en lugares.js).
   ============================================================ */
import * as THREE from 'three';
import { azar, PAL } from '../kit.js';
import { FL, casa, olivo, cipres, pino, h3 } from './comun.js';
import { alamo } from '../santiago/monumentos.js';
import * as L from './lugares.js';

export const E0 = 2, E1 = 18, LADO = E1 - E0, CENTRO = 10;
export const NIVEL = -0.06;
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function distPoli(pts, x, z) {
  let d = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz;
    const t = L2 ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return d;
}
function enPoligono(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }

/* ---------- las calles: de la cabeza del puente a la plaza del Duomo, por delante de Orsanmichele; y, del otro lado, del pie
   del puente a la bottega, entre los studia y el río. El enlosado de pietra forte cubre la plaza de la ciudad ---------- */
export const CAMINOS = [[[12.0, 6.0], [10.6, 7.4], [8.6, 8.4], [6.8, 9.4]], [[16.0, 10.0], [14.3, 11.1], [13.75, 12.6], [13.8, 13.9], [14.45, 14.1], [14.75, 15.2], [14.7, 16.4]], [[10.7, 7.2], [10.2, 6.9]]];   // el del Oltrarno rodea los studia por la izquierda y entra al patio de la bottega por su lado abierto
export const ENLOSADO = [[6.6, 6.9], [11.0, 6.9], [12.6, 6.7], [9.8, 10.2], [7.2, 12.4], [6.6, 12.4]];
export const enCamino = (x, z, m = 0) => CAMINOS.some(p => distPoli(p, x, z) < 0.2 + m);
export const enEnlosado = (x, z) => enPoligono(ENLOSADO, x, z);
/* los prados: manchas de pasto donde no hay calle ni enlosado (el año las viste) */
const prado = (x, z) => Math.sin(x * 1.13 + z * 0.77) * Math.sin(z * 1.01 - x * 0.62) + 0.25 * Math.sin(x * 3.1 - z * 2.3) > 0.25;

/* ---------- la altura: el lecho del Arno con su playa, las colinas del borde derecho en terrazas (los ciglioni de la
   Toscana); lo demás es llano (el puente pone su propio tablero) ---------- */
function colina(x, z) {
  const C = L.COLINA, d = Math.hypot((x - C.x) / C.rx, (z - C.y) / C.ry);
  let v = C.H * ss(1 - d);
  if (v > 0.01) { const st = 0.15, f = v / st, k = Math.floor(f), r = f - k; v = (k + ss((r - 0.78) / 0.22)) * st; }
  return v;
}
export function altura(x, z) {
  const d = L.distArno(x, z);
  if (d < 0) return NIVEL - 0.02 - 0.28 * ss(-d / 0.8);
  if (d < 0.32) return NIVEL + 0.015 + (-NIVEL - 0.015) * ss(d / 0.32);
  return colina(x, z) * ss((d - 0.32) / 1.2);
}
/* el tablero del Ponte Vecchio: la calle de las tiendas a 0,36 entre las cabezas, y las rampas de 1 baldosa a cada lado */
const PASO_PV = { alto: 0.36, cabeza: 1.78, rampa: 1.0 };
export function alturaPaso(x, z) {
  if (!L.enPuente(x, z)) return altura(x, z) > 0 ? altura(x, z) : 0;
  const a = Math.abs(L.aLoLargo(x, z)), P = PASO_PV;
  return a <= P.cabeza ? P.alto : Math.max(0, P.alto * (1 - (a - P.cabeza) / P.rampa));
}

/* ---------- las casas: pocas y distintas, de revoque de colores con sus aleros. En la ciudad, la casa-torre de los
   tiempos de los bandos, la casa de la altana, la botica del speziale (donde se compran los colores) y la del orfebre junto
   al puente; en el Oltrarno, las casas de los artesanos; en las colinas, la villa de Careggi (el secreto) ---------- */
export const CASAS = [
  [13.8, 3.0, 0, { W: 0.45, D: 0.45, pisos: 6, torre: true, bottega: 0 }, null],
  [15.6, 3.0, -Math.PI / 2, { W: 0.9, D: 0.7, pisos: 3, color: 'siena', altana: true }, null],
  [13.3, 4.6, 0, { W: 0.85, D: 0.65, pisos: 3, color: 'amarillo', bottega: 1 }, null],
  [7.6, 11.4, 0, { W: 0.95, D: 0.7, pisos: 3, color: 'crema', bottega: 2 }, 'boticaFl'],
  [2.9, 13.2, 0, { W: 0.85, D: 0.7, pisos: 4, color: 'ocre', sporto: true }, null],
  [3.8, 15.2, 0, { W: 0.9, D: 0.7, pisos: 3, color: 'rosa', bottega: 2 }, null],
  [8.0, 17.2, 0, { W: 0.8, D: 0.6, pisos: 2, color: 'blanco', techo: 'capanna' }, null],
  [L.VILLA.x, L.VILLA.y, -0.5, { W: 1.0, D: 0.8, pisos: 2, color: 'crema', altana: true, torre: false }, 'villaFl'],
];
export function casas(K) {
  const g = new THREE.Group(), puestas = []; g.userData.puestas = puestas;
  CASAS.forEach(([x, z, ry, o, ficha], i) => {
    const c = casa(K, { semilla: i + 1, ...o }); c.position.set(x, altura(x, z), z); c.rotation.y = ry; g.add(c);
    const gira = Math.abs(Math.sin(ry)) > 0.7;
    puestas.push({ x, z, w: gira ? o.D : o.W, d: gira ? o.W : o.D, i, ficha });
  });
  return g;
}

/* ---------- los árboles: los olivos en las terrazas de la colina, los cipreses de las villas, los pinos de la plaza y los
   álamos de la orilla del Arno (los únicos que el año desnuda) ---------- */
export const ARBOLEDAS = [[17.6, 13.9, 'olivo', 6, 1.0, 11], [17.3, 10.6, 'cipres', 3, 0.45, 12], [17.6, 15.6, 'olivo', 3, 0.5, 16], [2.6, 11.6, 'cipres', 2, 0.3, 13],
  [5.4, 17.6, 'pino', 2, 0.4, 14], [17.2, 4.4, 'cipres', 3, 0.45, 15], [11.4, 2.6, 'pino', 1, 0.1, 17]];
export const ALAMOS = [[18.2, 7.4], [17.4, 8.5], [10.6, 12.8], [9.4, 14.4], [6.6, 14.0], [4.4, 16.0], [12.6, 11.6]];
export function vegetacion(K, vivos, libre = () => true) {
  const g = new THREE.Group(), r = azar(1616), puestos = [], propios = new Map();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler();
  const ok = (x, z, rr = 0.2) => !(x < E0 + 0.15 || z < E0 + 0.15 || x > E1 - 0.15 || z > E1 - 0.15 || L.distArno(x, z) < 0.18 || enCamino(x, z, 0.05) || L.enDuomo(x, z, 0.1) || L.enPlaza(x, z, 0.1) || enEnlosado(x, z) || L.enPuente(x, z) || !libre(x, z, rr));
  ARBOLEDAS.forEach(([x, z, esp, n, radio, sem]) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + h3(sem, i) * 0.8, rr = radio * Math.sqrt((i + 0.5) / n) * (0.75 + h3(i, sem) * 0.3), sc = 0.85 + h3(i, sem, 4) * 0.3;
      const tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr;
      if (!ok(tx, tz)) continue;
      const t = esp === 'cipres' ? cipres(K, 1.25 * sc, sem * 13 + i) : esp === 'pino' ? pino(K, 1.3 * sc, sem * 7 + i) : olivo(K, 0.95 * sc, sem * 5 + i);
      t.position.set(tx, altura(tx, tz) - 0.02, tz); g.add(t); puestos.push({ x: tx, z: tz, r: esp === 'cipres' ? 0.12 : 0.24 });
    }
  });
  const alamos = new THREE.Group(); g.add(alamos);
  ALAMOS.forEach(([x, z], i) => { if (!ok(x, z, 0.12)) return; const t = alamo(K, 1.05 + h3(i, 3) * 0.25, FL.hierba); t.position.set(x, altura(x, z) - 0.02, z); t.rotation.y = h3(i, 9) * 6; alamos.add(t); puestos.push({ x, z, r: 0.14 }); });
  g.userData.puestos = puestos;
  /* las copas de los álamos, que el año tiñe: verdes en primavera y verano, amarillas en otoño, casi desnudas en invierno */
  alamos.traverse(o => { if (!o.isMesh || !o.material || !o.material.color) return; const hx = o.material.color.getHexString(); if (o.geometry.type === 'CylinderGeometry') return;
    if (!propios.has(hx)) propios.set(hx, { m: o.material.clone(), base: new THREE.Color('#' + hx) }); o.material = propios.get(hx).m; });
  /* los juncos y las cañas de las orillas, en matas (no bajo el puente) */
  const jun = [];
  for (let k = 0; k < 6000 && jun.length < 240; k++) {
    const x = E0 + 0.05 + r() * (LADO - 0.1), z = E0 + 0.1 + r() * (LADO - 0.2), a = altura(x, z);
    if (a > -0.055 || a < -0.17 || Math.hypot(x - L.PUENTE.x, z - L.PUENTE.y) < 1.4 || L.enPuente(x, z)) continue; jun.push([x, z, 0.12 + r() * 0.14, r()]);
  }
  const ju = K.instancias(K.cilindro(0.005, 0.009, 1, 4), '#8aa45a', Math.max(1, jun.length), { sinTinta: true }); ju.material = ju.material.clone();
  jun.forEach(([x, z, h, k], i) => { q.setFromEuler(e.set((k - 0.5) * 0.35, 0, (k - 0.5) * 0.35)); m4.compose(v.set(x, NIVEL + h / 2, z), q, s.set(1, h, 1)); ju.setMatrixAt(i, m4); });
  /* las matas de romero y de lavanda de las orillas y los prados, redondas y bajas */
  const mat = [];
  for (let k = 0; k < 4000 && mat.length < 60; k++) {
    const x = E0 + 0.2 + r() * (LADO - 0.4), z = E0 + 0.2 + r() * (LADO - 0.4), d = L.distArno(x, z);
    const orilla = d > 0.35 && d < 1.0, pr = prado(x, z) && !enEnlosado(x, z);
    if (!(orilla || (pr && r() < 0.25)) || !ok(x, z, 0.15) || reservado(x, z, 0.12)) continue;
    mat.push([x, z, 0.05 + r() * 0.04, r()]);
  }
  const ma = K.instancias(K.esfera(1, 0.45), '#7f9f56', Math.max(1, mat.length), { grosor: 0.002 }); ma.material = ma.material.clone();
  mat.forEach(([x, z, rr, k], i) => { m4.compose(v.set(x, altura(x, z) + rr * 0.6, z), q.setFromEuler(e.set(0, k * 6, 0)), s.set(rr * 1.3, rr, rr * 1.1)); ma.setMatrixAt(i, m4); });
  /* las flores de la primavera en los prados: los lirios morados (el lirio es el emblema de la ciudad), las amapolas y las
   margaritas (el año las muestra o las esconde) */
  const flo = [];
  for (let k = 0; k < 6000 && flo.length < 150; k++) {
    const x = E0 + 0.2 + r() * (LADO - 0.4), z = E0 + 0.2 + r() * (LADO - 0.4);
    if (!prado(x, z) || !ok(x, z, 0.06) || L.distArno(x, z) < 0.4 || reservado(x, z, 0.06)) continue;
    flo.push([x, z, r()]);
  }
  const fl = K.instancias(K.esfera(1, 0.3), '#ffffff', Math.max(1, flo.length), { sinTinta: true, sombra: false }); fl.material = fl.material.clone();
  const cf = new THREE.Color();
  flo.forEach(([x, z, k], i) => { m4.compose(v.set(x, altura(x, z) + 0.02, z), q.identity(), s.set(0.018, 0.012, 0.018)); fl.setMatrixAt(i, m4); fl.setColorAt?.(i, cf.set(k < 0.45 ? '#8a6ac8' : k < 0.75 ? '#d8402e' : '#f6eee0')); });
  if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
  g.add(ju, ma, fl);
  const c = new THREE.Color(), c2 = new THREE.Color();
  const TINTE = [['#c4e07a', 0.15], ['#7a9a3c', 0.1], ['#e2b84a', 0.7], ['#c8c2a8', 0.65]];
  const copa = (base, i) => c2.copy(base).lerp(c.set(TINTE[i][0]), TINTE[i][1]).clone();
  return {
    g, puestos,
    vestir(i, k, j) {
      for (const { m, base } of propios.values()) m.color.copy(copa(base, i).lerp(copa(base, j), k));
      const des = [0, 0, 0.15, 0.55][i] * (1 - k) + [0, 0, 0.15, 0.55][j] * k;   // los álamos pierden la copa en invierno
      alamos.traverse(o => { if (o.isMesh && o.geometry.type !== 'CylinderGeometry') o.scale.x = o.scale.z = 1 - des * 0.6; });
      const JU = ['#8aa65a', '#9aa456', '#b0a05a', '#b4b09a'], MA = ['#7fa456', '#8c9a4e', '#a8984e', '#a8ac98'];
      ju.material.color.set(JU[i]).lerp(c.set(JU[j]), k); ma.material.color.set(MA[i]).lerp(c.set(MA[j]), k);
      const flor = [1, 0.2, 0, 0][i] * (1 - k) + [1, 0.2, 0, 0][j] * k; fl.visible = flor > 0.05; fl.count = Math.round(flo.length * flor);
    },
  };
}

/* ---------- el suelo: cada triángulo sabe qué es (agua, playa, orilla, calle, enlosado, prado, colina, tierra) y el año lo pinta ---------- */
const AGUA = 0, PLAYA = 1, ORILLA = 2, CAMINO = 3, LOSA = 4, PRADO = 5, LADERA = 6, TIERRA = 7;
function clase(x, z, h) {
  if (h < NIVEL + 0.004) return AGUA;
  const d = L.distArno(x, z);
  if (d > 0 && d < 0.34) return PLAYA;
  if (enEnlosado(x, z)) return LOSA;
  if (enCamino(x, z)) return CAMINO;
  if (h > 0.03) return LADERA;
  if (d > 0 && d < 1.3) return ORILLA;
  if (prado(x, z)) return PRADO;
  return TIERRA;
}
/* la paleta del año (primavera, verano, otoño, invierno): la tierra clara de la Toscana; las laderas de olivos y viñas; el
   enlosado de pietra forte; en invierno, la escarcha y, a veces, la nieve */
const TIERRAS = [['#ecdfba', '#e6d8b0', '#efe3c2', '#e2d2a7', '#e9dcb4'], ['#efdcb0', '#e9d5a6', '#f2e1b8', '#e5d09f', '#ecd9ac'], ['#e8d6ac', '#e2cfa2', '#ebdab4', '#ddc99a', '#e5d3a8'], ['#e8e4d8', '#e2ddd0', '#ede9de', '#dcd7c9', '#e5e0d4']];
const PRADOS = [['#bcd58a', '#b4cf82', '#c3da92', '#aec97c', '#b8d286'], ['#c8c884', '#c0c07c', '#cecf8c', '#babb76', '#c4c480'], ['#cfbe86', '#c7b67e', '#d5c48e', '#c1b078', '#cbba82'], ['#d8dccb', '#d0d5c3', '#dee2d2', '#cacfbd', '#d4d9c7']];
const LADERAS = [['#a8c47a', '#9fbc72'], ['#aeb46a', '#a6ac62'], ['#b8a064', '#ad965c'], ['#c4c8b6', '#bcc0ad']];
const ORILLAS = [['#c4d793', '#bcd18b'], ['#c6cc8a', '#bec482'], ['#cdc28c', '#c5ba84'], ['#d4d8c8', '#ccd0c0']];
const LOSAS = [['#ddd0b0', '#d6c7a3'], ['#e0d2b0', '#d9c9a4'], ['#d9cba9', '#d2c39e'], ['#e4e0d4', '#dedace']];
export function suelo(K) {
  const RES = 4, N = LADO * RES, s = 1 / RES, pos = [], hondo = [], cen = [];
  const tri = (a, b, d) => { for (const q of [a, b, d]) pos.push(q[0], q[1], q[2]); hondo.push((a[1] + b[1] + d[1]) / 3); cen.push((a[0] + b[0] + d[0]) / 3, (a[2] + b[2] + d[2]) / 3); };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = E0 + i * s, z0 = E0 + j * s, x1 = x0 + s, z1 = z0 + s, v = (x, z) => [x, altura(x, z), z];
    tri(v(x0, z0), v(x0, z1), v(x1, z0)); tri(v(x1, z0), v(x0, z1), v(x1, z1));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); geo.userData.propia = true;
  const cls = hondo.map((h, t) => { const x = cen[2 * t], z = cen[2 * t + 1]; return [clase(x, z, h), Math.abs(Math.floor(x * 2) * 7 + Math.floor(z * 2) * 13) % 5, x, z]; });
  const c = new THREE.Color(), c2 = new THREE.Color();
  const base = (t, e) => {
    const [k, tab, x, z] = cls[t], h = hondo[t];
    switch (k) {
      case AGUA: return c.set('#a8c4b0').lerp(c2.set('#5e8a80'), Math.min(1, (NIVEL - h) / 0.22));
      case PLAYA: return c.set(e === 3 ? ['#e8e4d8', '#e4e0d4', '#ece8dc', '#e0dcd0', '#e6e2d6'][tab] : ['#eadcb2', '#e6d8ae', '#eee0b8', '#e2d4aa', '#e8dab2'][tab]);
      case LOSA: return c.set(LOSAS[e][((Math.floor(x * 1.6) + Math.floor(z * 1.6 + (Math.floor(x * 1.6) % 2) * 0.5)) & 1)]);
      case CAMINO: return c.set(((Math.floor(x * 3) + Math.floor(z * 3)) & 1) ? '#d3c39c' : '#cbb994').lerp(c2.set('#e8e4da'), e === 3 ? 0.4 : 0);
      case LADERA: return c.set(LADERAS[e][((Math.floor(x * 2) + Math.floor(z * 2)) & 1)]).lerp(c2.set(TIERRAS[e][tab]), Math.max(0, 0.3 - h * 0.4));
      case ORILLA: { const d = L.distArno(x, z); return c.set(ORILLAS[e][tab & 1]).lerp(c2.set(TIERRAS[e][tab]), ss((d - 0.4) / 0.9)); }
      case PRADO: return c.set(PRADOS[e][tab]);
      default: return c.set(TIERRAS[e][tab]);
    }
  };
  const pintar = ({ i, j, k }) => {
    for (let t = 0; t < hondo.length; t++) {
      base(t, i); if (k > 0) { const a = c.clone(); base(t, j); c.copy(a.lerp(c, k)); }
      for (let q = 0; q < 3; q++) col.setXYZ(t * 3 + q, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  };
  pintar({ i: 0, j: 0, k: 0 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}

/* ---------- el agua del Arno: verde, más clara en la orilla, con su corriente río abajo (bajo en verano, crecido en otoño) ---------- */
export function agua(K, vivos) {
  const g = new THREE.Group(), RES = 4, s = 1 / RES, pos = [], prof = [];
  for (let i = 0; i < LADO * RES; i++) for (let j = 0; j < LADO * RES; j++) {
    const x0 = E0 + i * s, z0 = E0 + j * s, x1 = x0 + s, z1 = z0 + s;
    const hs = [altura(x0, z0), altura(x1, z0), altura(x0, z1), altura(x1, z1)];
    if (Math.min(...hs) > NIVEL - 0.004) continue;
    for (const [x, z, h] of [[x0, z0, hs[0]], [x0, z1, hs[2]], [x1, z0, hs[1]], [x1, z0, hs[1]], [x0, z1, hs[2]], [x1, z1, hs[3]]]) { pos.push(x, 0, z); prof.push(h); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); geo.userData.propia = true;
  const c = new THREE.Color(), c2 = new THREE.Color();
  for (let i = 0; i < prof.length; i++) {
    const k = Math.min(1, Math.max(0, (NIVEL - prof[i]) / 0.26));
    if (k < 0.3) c.set(FL.aguaL).lerp(c2.set(FL.agua), k / 0.3); else c.set(FL.agua).lerp(c2.set(FL.aguaD), (k - 0.3) / 0.7);
    col.setXYZ(i, c.r, c.g, c.b);
  }
  const rio = new THREE.Mesh(geo, K.mat('#ffffff', { vertexColors: true, transparent: true, opacity: 0.94 })); rio.receiveShadow = true; rio.position.y = NIVEL; rio.userData.vivo = true;
  g.add(rio);
  /* la corriente: estelas claras que bajan por el eje, a distintas distancias de la orilla (no bajo el puente) */
  const onda = new THREE.PlaneGeometry(0.026, 0.4); onda.userData.propia = true;
  const mo = new THREE.MeshBasicMaterial({ color: '#f2f6ee', transparent: true, opacity: 0.4, depthWrite: false });
  const olas = [], rr = azar(1602);
  for (let k = 0; k < 46; k++) { const m = new THREE.Mesh(onda, mo.clone()); m.rotation.order = 'YXZ'; m.rotation.x = -Math.PI / 2; g.add(m); olas.push({ m, u: rr() * L.LARGO_ARNO, lado: (rr() - 0.5) * 0.8, f: rr(), v: 0.1 + rr() * 0.05 }); }
  vivos.push((t, dt) => olas.forEach(o => {
    o.u += (dt || 0) * o.v; if (o.u > L.LARGO_ARNO) o.u -= L.LARGO_ARNO;
    const q = L.enEje(o.u), x = q.x - q.tz * o.lado * q.ancho / 2, z = q.z + q.tx * o.lado * q.ancho / 2, f = (t * 0.15 + o.f) % 1;
    o.m.position.set(x, rio.position.y + 0.006, z); o.m.rotation.y = Math.atan2(q.tx, q.tz);
    const ok = z > E0 + 0.2 && z < E1 - 0.2 && x > E0 + 0.2 && x < E1 - 0.2 && altura(x, z) < -0.16 && !L.enPuente(x, z) && Math.hypot(x - L.PUENTE.x, z - L.PUENTE.y) > 1.2;
    o.m.material.opacity = ok ? 0.42 * Math.sin(Math.PI * f) : 0;
  }));
  return { g, rio };
}

/* ---------- la losa del diorama: el corte de la tierra del valle del Arno, con sus capas de grava y arcilla de las
   crecidas y, en el corte, los cascotes de terracota de la Impruneta y una moneda vieja ---------- */
export function losa(K) {
  const g = new THREE.Group();
  const pared = (fijo, eje) => {
    const pos = [], col = [], c = new THREE.Color(), paso = 0.125;
    const quad = (p0, p1, p2, p3, color) => { c.set(color); for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
    for (let u = E0; u < E1 - 1e-6; u += paso) {
      const u1 = u + paso, P = (uu, y) => eje === 'x' ? [fijo, y, uu] : [uu, y, fijo];
      const xa = eje === 'x' ? fijo : u, za = eje === 'x' ? u : fijo, xb = eje === 'x' ? fijo : u1, zb = eje === 'x' ? u1 : fijo;
      const h0 = altura(xa, za), h1 = altura(xb, zb);
      if (h0 < NIVEL || h1 < NIVEL) quad(P(u, NIVEL), P(u1, NIVEL), P(u1, Math.min(NIVEL, h1)), P(u, Math.min(NIVEL, h0)), FL.aguaD);
      quad(P(u, h0), P(u1, h1), P(u1, Math.min(h1, 0) - 0.1), P(u, Math.min(h0, 0) - 0.1), h0 < NIVEL ? '#8f8a66' : h0 > 0.03 ? '#a9b578' : '#d9c296');
      quad(P(u, Math.min(h0, 0) - 0.1), P(u1, Math.min(h1, 0) - 0.1), P(u1, -0.32), P(u, -0.32), PAL.corte1);
      quad(P(u, -0.32), P(u1, -0.32), P(u1, -0.38), P(u, -0.38), '#b8a07a');   // una capa de grava de una crecida vieja
      quad(P(u, -0.38), P(u1, -0.38), P(u1, -0.55), P(u, -0.55), PAL.corte1);
      quad(P(u, -0.55), P(u1, -0.55), P(u1, -1.05), P(u, -1.05), PAL.corte2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals(); geo.userData.propia = true;
    const m = new THREE.Mesh(geo, K.mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = false; return m;
  };
  g.add(pared(E1, 'x'), pared(E1, 'z'));
  const cj = (w, h, d, x, y, z, color) => { const m = K.malla(K.caja(w, h, d), color, { grosor: 0.03, sombra: false, recibe: false }); m.position.set(x, y, z); g.add(m); };
  cj(LADO, 0.46, 0.06, CENTRO, -0.23, E0 + 0.03, PAL.corte1); cj(0.06, 0.46, LADO, E0 + 0.03, -0.23, CENTRO, PAL.corte1);
  cj(LADO - 0.02, 0.6, LADO - 0.02, CENTRO, -0.76, CENTRO, PAL.corte2);
  const r = azar(1616);
  for (let i = 0; i < 16; i++) {
    const izq = r() < 0.5, s = E0 + 0.4 + r() * (LADO - 0.8), y = -(0.2 + r() * 0.75), rr = 0.04 + r() * 0.05, tiesto = i % 3 !== 0, moneda = i === 7;
    const p = K.malla(moneda ? K.cilindro(0.03, 0.03, 0.006, 10) : tiesto ? K.caja(rr * 2.2, rr * 0.7, 0.02) : K.roca(rr, 160 + i), moneda ? '#d9b04a' : tiesto ? ['#b8643c', '#c97a4a', '#a8582e'][i % 3] : '#b8a184', { sinTinta: true, sombra: false, recibe: false });
    if (moneda) p.rotation.x = Math.PI / 2; else if (tiesto) p.rotation.z = (r() - 0.5) * 1.2; else p.scale.set(1.4, 0.8, 1.4);
    if (izq) p.position.set(s, y, E1 + 0.008); else { p.position.set(E1 + 0.008, y, s); p.rotation.y = Math.PI / 2; }
    g.add(p);
  }
  return g;
}
export { distPoli, enPoligono };
