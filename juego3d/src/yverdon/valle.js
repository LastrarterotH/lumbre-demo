/* ============================================================
   yverdon/valle
   Yverdon en 3D (Época 17), el tablero B de la hoja (juego3d/bocetos/yverdon.html, «AAAAB»; tablero.js es su punto de
   partida): el castillo cerrado de 1810 en la esquina del fondo, la plaza con el templo, el ayuntamiento y el logis de las
   niñas, el lago de Neuchâtel de 1810 al frente con su muelle, sus juncos y sus barcas, la colina de los castaños a la
   derecha (por donde sale el paseo), pocas casas de Vaud distintas y, detrás del borde de z = 2, el Jura como telón.
   El año (ESTACIONES_YVERDON del motor) viste el suelo: el prado tierno de la primavera con sus flores, el verano dorado,
   el otoño de los castaños y la vendimia y el invierno con la nieve en el Jura.
   La geometría es la del motor (09m-yverdon, espejada en lugares.js); el relieve, la costa y las casas son las del tablero
   B de la hoja (TABLEROS.lago).
   ============================================================ */
import * as THREE from 'three';
import { azar, PAL } from '../kit.js';
import { YV, h3, pon, caja, propia, O, r2, casa, arbol, matPaves, matTablas, texAgua } from './comun.js';
import * as LG from './lago.js';
import { TABLEROS, alturaDe, juraEn } from './tablero.js';
import * as L from './lugares.js';

export const E0 = 2, E1 = 18, LADO = E1 - E0, CENTRO = 10;
export const Z0 = -0.5;                       // el suelo sigue detrás del borde de z = 2: el pie del Jura
export const NIVEL = -0.035;
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const T = TABLEROS.lago;
const alt = alturaDe(T);
export const TABLERO = T;

/* ---------- la altura: el lago, la costa, la colina de los castaños y el Jura; lo demás es llano ---------- */
export const altura = (x, z) => alt(x, z);
/* donde se camina: el muelle de tablas va sobre el agua */
export function alturaPaso(x, z) {
  if (L.enMuelle(x, z)) return 0.045;
  const h = altura(x, z); return h > 0 ? h : 0;
}
export const CAMINOS = T.caminos;
export const enCamino = (x, z, m = 0) => CAMINOS.some(p => LG.distLinea(p, x, z) < 0.16 + m);

/* ---------- el suelo: cada celda sabe qué es y el año la pinta ---------- */
const PRADO = ['#b9d289', '#bfd690', '#b3cd83', '#c3d994', '#b6cf86'], TIERRA = ['#ebdfbe', '#e6d8b2', '#efe5c8', '#e1d2a8', '#e9dcb8'];
const PLAYA = ['#e6dfcc', '#ddd4bd', '#e9e2d0', '#d6cdb5'], CAMINO = ['#e3d3a6', '#dccb9b', '#e6d8b0'], LOMA = ['#a9c47c', '#b2cb85', '#a1bf74', '#b8cf8c'], PAVES = ['#cfc6ad', '#c8bfa8'];
const VIRA = [null, ['#d4d48a', 0.38], ['#d3b073', 0.55], ['#e3e7e1', 0.62]];                       // cada estación tiñe el prado: verano seco, otoño dorado, invierno pálido
const TONO_TIERRA = [null, ['#efdcae', 0.3], ['#e6d2a4', 0.3], ['#e8e6dc', 0.5]];
const prado = (x, z) => Math.sin(x * 1.13 + z * 0.77) * Math.sin(z * 1.01 - x * 0.62) + 0.25 * Math.sin(x * 3.1 - z * 2.3) > 0.2;
const enVilla = (x, z) => z < 13.4;
const C = new THREE.Color(), C2 = new THREE.Color();
const tinta = (c, e, V = VIRA) => { if (V[e]) c.lerp(C2.set(V[e][0]), V[e][1]); return c; };
const veteado = LG.veteado;
const NIEVE_JURA = 0.5;
/* lo que cada celda ES no cambia con el año (se mide una vez); el año solo la tiñe */
const JURA = 0, FONDO = 1, PLAYAC = 2, CAMINOC = 3, PAVESC = 4, LOMAC = 5, TIERRAC = 6, PRADOC = 7;
function clasificar(x, z, h, pend) {
  const J = juraEn(T, x, z);
  if (J.h > 0.06 && J.h >= h - 0.005 && h > NIVEL) return { k: JURA, c: LG.tonoJura(h, pend, ss(J.v / 2.4), x, z, { hBosque: 0.32, hPasto: 1.35 }).clone(), nieve: NIEVE_JURA * 1.5 * ss((h - 0.42) / 0.7) };
  if (h < NIVEL - 0.004) return { k: FONDO, c: LG.tonoFondo(h).clone() };
  if (L.distLago(x, z) > -0.42) return { k: PLAYAC, c: new THREE.Color(veteado(PLAYA, x, z, 5)) };
  for (const p of CAMINOS) if (LG.distLinea(p, x, z) < 0.16) return { k: CAMINOC, c: new THREE.Color(veteado(CAMINO, x, z, 5)) };
  if (L.enPlaza(x, z)) return { k: PAVESC, c: new THREE.Color(PAVES[(Math.floor(x * 2) + Math.floor(z * 2)) & 1]) };
  if (h > 0.04) return { k: LOMAC, c: new THREE.Color(veteado(LOMA, x, z, 2.5)).lerp(C2.set('#9cbd6e'), Math.min(1, h / 1.2) * 0.4) };
  if (enVilla(x, z) && !(prado(x, z) && z > 9)) return { k: TIERRAC, c: new THREE.Color(veteado(TIERRA, x, z, 2)) };
  return { k: PRADOC, c: new THREE.Color(veteado(PRADO, x, z, 2)) };
}
function tonoDe(q, e, out) {
  out.copy(q.c);
  switch (q.k) {
    case JURA: if (e === 3) out.lerp(C2.set('#f4f6f8'), q.nieve); break;
    case PLAYAC: if (e === 3) out.lerp(C2.set('#e9ecea'), 0.4); break;
    case CAMINOC: if (e === 3) out.lerp(C2.set('#e8e6dc'), 0.4); break;
    case LOMAC: case PRADOC: tinta(out, e); break;
    case TIERRAC: tinta(out, e, TONO_TIERRA); break;
  }
  return out;
}
export function suelo(K) {
  const RES = 4, s = 1 / RES, nx = LADO * RES, nz = Math.round((E1 - Z0) * RES);
  const H = new Float32Array((nx + 1) * (nz + 1));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) H[i * (nz + 1) + j] = alt(E0 + i * s, Z0 + j * s);
  const pos = [], cel = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x0 = E0 + i * s, z0 = Z0 + j * s, x1 = x0 + s, z1 = z0 + s;
    const a = H[i * (nz + 1) + j], b = H[i * (nz + 1) + j + 1], e = H[(i + 1) * (nz + 1) + j], f = H[(i + 1) * (nz + 1) + j + 1];
    const gx = ((e + f) - (a + b)) / (2 * s), gz = ((b + f) - (a + e)) / (2 * s), pend = 1 - 1 / Math.sqrt(1 + gx * gx + gz * gz);
    cel.push(clasificar(x0 + s / 2, z0 + s / 2, (a + b + e + f) / 4, pend));
    for (const p of [[x0, a, z0], [x0, b, z1], [x1, e, z0], [x1, e, z0], [x0, b, z1], [x1, f, z1]]) pos.push(...p);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const col = new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3); geo.setAttribute('color', col);
  geo.computeVertexNormals(); geo.userData.propia = true;
  const pintar = ({ i, j, k }) => {
    const c = new THREE.Color(), a = new THREE.Color(), arr = col.array;
    for (let t = 0; t < cel.length; t++) {
      tonoDe(cel[t], i, c); if (k > 0 && j !== i) { a.copy(c); tonoDe(cel[t], j, c); c.copy(a.lerp(c, k)); }
      for (let q = 0; q < 6; q++) { const o = (t * 6 + q) * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    }
    col.needsUpdate = true;
  };
  pintar({ i: 0, j: 0, k: 0 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}

/* ---------- el agua del lago: azul claro, con su textura, la crecida y las estelas que van y vienen ---------- */
export function agua(K, vivos) {
  const g = new THREE.Group();
  const tex = texAgua().clone(); tex.needsUpdate = true; tex.repeat.set(Math.round(LADO / 1.6), Math.round(LADO / 1.6));
  const plano = new THREE.Mesh(propia(new THREE.PlaneGeometry(LADO, LADO)), K.matMapa(tex, { transparent: true, opacity: 0.78, depthWrite: false }));
  plano.rotation.x = -Math.PI / 2; plano.position.set(CENTRO, NIVEL, CENTRO); plano.receiveShadow = true; plano.renderOrder = 2; plano.userData.vivo = true; g.add(plano);
  /* las estelas: rayitas claras que se encienden y se apagan sobre el lago (un lago de aguas quietas con su brisa) */
  const onda = new THREE.PlaneGeometry(0.34, 0.022); onda.userData.propia = true;
  const mo = new THREE.MeshBasicMaterial({ color: '#f4fafc', transparent: true, opacity: 0.45, depthWrite: false });
  const olas = [], rr = azar(1710);
  for (let k = 0; k < 40; k++) {
    let x, z; for (let n = 0; n < 40; n++) { x = E0 + 0.3 + rr() * (LADO - 0.6); z = 14.2 + rr() * 3.8; if (L.distLago(x, z) > 0.45 && !L.enMuelle(x, z)) break; }
    const m = new THREE.Mesh(onda, mo.clone()); m.rotation.x = -Math.PI / 2; m.rotation.z = (rr() - 0.5) * 0.3; m.userData.vivo = true; g.add(m); olas.push({ m, x, z, f: rr(), v: 0.07 + rr() * 0.05 });
  }
  vivos.push((t, dt) => olas.forEach(o => {
    const f = (t * o.v + o.f) % 1; o.m.position.set(o.x + (f - 0.5) * 0.5, plano.position.y + 0.006, o.z); o.m.material.opacity = 0.5 * Math.sin(Math.PI * f);
  }));
  return { g, plano };
}

/* ---------- la losa del diorama: el corte de la tierra del Plateau de Vaud en los dos bordes que ve la cámara ---------- */
export function losa(K) {
  const g = new THREE.Group();
  const pared = (fijo, eje) => {
    const pos = [], col = [], c = new THREE.Color(), paso = 0.125;
    const quad = (p0, p1, p2, p3, color) => { c.set(color); for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
    for (let u = E0; u < E1 - 1e-6; u += paso) {
      const u1 = u + paso, P = (uu, y) => eje === 'x' ? [fijo, y, uu] : [uu, y, fijo];
      const xa = eje === 'x' ? fijo : u, za = eje === 'x' ? u : fijo, xb = eje === 'x' ? fijo : u1, zb = eje === 'x' ? u1 : fijo;
      const h0 = alt(xa, za), h1 = alt(xb, zb);
      if (h0 < NIVEL || h1 < NIVEL) quad(P(u, NIVEL), P(u1, NIVEL), P(u1, Math.min(NIVEL, h1)), P(u, Math.min(NIVEL, h0)), YV.aguaD);
      quad(P(u, h0), P(u1, h1), P(u1, Math.min(h1, -0.12)), P(u, Math.min(h0, -0.12)), h0 < NIVEL ? '#8f8a66' : h0 > 0.05 ? '#a9b578' : '#d9c296');
      quad(P(u, Math.min(h0, -0.12)), P(u1, Math.min(h1, -0.12)), P(u1, -0.52), P(u, -0.52), PAL.corte1);
      quad(P(u, -0.52), P(u1, -0.52), P(u1, -1.0), P(u, -1.0), PAL.corte2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals(); geo.userData.propia = true;
    return new THREE.Mesh(geo, K.mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  };
  g.add(pared(E1, 'x'), pared(E1, 'z'));
  const b = K.malla(K.caja(LADO, 0.5, LADO), PAL.corte2, { grosor: 0.03, sombra: false, recibe: false }); b.position.set(CENTRO, -0.76, CENTRO); g.add(b);
  /* en el corte, lo que la tierra guarda: cascotes de teja, una moneda de Berna y una concha del lago (los lagos de entonces
     eran más altos y sus orillas, de conchas) */
  const r = azar(1710);
  for (let i = 0; i < 14; i++) {
    const izq = r() < 0.5, s = E0 + 0.4 + r() * (LADO - 0.8), y = -(0.14 + r() * 0.34), rr = 0.035 + r() * 0.04, k = i % 4, moneda = i === 6;
    const p = K.malla(moneda ? K.cilindro(0.03, 0.03, 0.006, 10) : k === 0 ? K.caja(rr * 2.2, rr * 0.7, 0.02) : k === 1 ? K.esfera(rr, 0.4) : K.roca(rr, 170 + i),
      moneda ? '#cdb36a' : k === 0 ? YV.tuile : k === 1 ? '#efe6d2' : '#b8a184', { sinTinta: true, sombra: false, recibe: false });
    if (moneda) p.rotation.x = Math.PI / 2; else if (k === 0) p.rotation.z = (r() - 0.5) * 1.2; else p.scale.set(1.4, 0.8, 1.4);
    if (izq) p.position.set(s, y, E1 + 0.008); else { p.position.set(E1 + 0.008, y, s); p.rotation.y = Math.PI / 2; }
    g.add(p);
  }
  return g;
}

/* ---------- las casas de Vaud: pocas y distintas, de revoque de colores con algo afuera (la leña, el huerto, la ropa) ---------- */
/* LA CIUDAD CON MÁS VIDA (2026-10-21, tras jugarla como Luis: «se ve rala»): sin cambiar el tablero B, unas casas de Vaud más (cada una con
   algo afuera), un bosquecillo de castaños más en la colina y, en la colina del frente, lo del lugar: la viña en terrazas con su muro de
   piedra seca. Lo bajo no tapa a Rousseau ni a los niños; las casas se reservan como las otras (el camino las rodea). */
const CASAS_MAS = [
  [10.4, 10.95, 0.0, { W: 0.8, D: 0.66, pisos: 2, color: 'crema', techo: 'croupe', afuera: ['banco', 'barril'], volets: YV.rojo, semilla: 21 }],
  [13.4, 10.95, 0.1, { W: 0.72, D: 0.62, pisos: 3, color: 'gris', H: 0.42, afuera: ['ropa'], volets: YV.azul, semilla: 22 }],
  [5.35, 11.75, Math.PI / 2, { W: 0.78, D: 0.64, pisos: 2, color: 'salmon', afuera: ['lena', 'huerto'], volets: YV.verde, semilla: 23 }],
  [12.3, 14.15, -0.2, { W: 0.74, D: 0.62, pisos: 2, color: 'blanco', cochera: true, afuera: ['carro'], semilla: 24 }],
];
const ARBOLEDAS_MAS = [[17.45, 10.9, 'castanoO', 5, 0.55, 24], [16.5, 8.7, 'castanoO', 3, 0.5, 25]];

export function casas(K, choca = () => false) {   // choca(rect): ¿pisa algo que va a ocupar un saber? (la casa se corre un poco)
  const g = new THREE.Group(), puestas = []; g.userData.puestas = puestas;
  [...T.casas, ...CASAS_MAS].forEach(([x0, z0, ry, op], i) => {
    let x = x0, z = z0, ok = false;
    const rc = (a, b) => { const W = op.W ?? 0.8, D = op.D ?? 0.66, gira = Math.abs(Math.sin(ry)) > 0.7, w = gira ? D : W, d = gira ? W : D; return { x0: a - w / 2 - 0.08, x1: a + w / 2 + 0.08, z0: b - d / 2 - 0.08, z1: b + d / 2 + 0.08 }; };
    for (const [dx, dz] of [[0, 0], [-0.3, 0], [0.3, 0], [0, -0.3], [-0.6, 0], [0.6, 0], [0, -0.6], [-0.4, -0.4], [0.4, -0.4], [-0.9, 0], [0.9, 0]]) { if (!choca(rc(x0 + dx, z0 + dz))) { x = x0 + dx; z = z0 + dz; ok = true; break; } }
    if (!ok) return;                                   // el saber va a ocupar ese sitio (el seminario es una casa más)
    const c = casa(K, { semilla: i + 1, ...op }), r = Math.max(op.W ?? 0.8, op.D ?? 0.66) / 2;
    const y = Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(([a, b]) => alt(x + a * r, z + b * r)));
    c.position.set(x, Math.max(0, y), z); c.rotation.y = ry; g.add(c);
    const gira = Math.abs(Math.sin(ry)) > 0.7, W = op.W ?? 0.8, D = op.D ?? 0.66;
    puestas.push({ x, z, w: gira ? D : W, d: gira ? W : D, i, ficha: null });
  });
  return g;
}

/* ---------- los árboles: el castañar de la colina, los nogales y frutales, y los sauces y álamos de la orilla; los que el año tiñe ---------- */
export function vegetacion(K, vivos, libre = () => true) {
  const g = new THREE.Group(), r = azar(1710), puestos = [], propios = new Map();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), e = new THREE.Euler();
  /* el claro de la colina: delante de Rousseau y de los niños que lo escuchan no crece nada (los castaños los tapaban, 2026-10-21) */
  const enClaro = (x, z) => { const a = x - 16.0, b = z - 11.3, d = a + b, l = a - b; return Math.hypot(a, b) < 1.3 || (d > 0 && d < 5.2 && Math.abs(l) < 1.3); };   // y lo que queda en la línea de la cámara, delante de ellos
  const ok = (x, z, rr = 0.2) => !(enClaro(x, z) || x < E0 + 0.15 || z < E0 + 0.15 || x > E1 - 0.15 || z > E1 - 0.15 || alt(x, z) < NIVEL + 0.02 || L.distLago(x, z) > -0.45 || enCamino(x, z, 0.05) || L.enPlaza(x, z, 0.1) || L.enCastillo(x, z, 0.3) || !libre(x, z, rr));
  const arboles = new THREE.Group(); g.add(arboles);
  const poner = (t, x, z, rr) => { t.position.set(x, alt(x, z) - 0.02, z); arboles.add(t); puestos.push({ x, z, r: rr }); };
  [...T.arboledas, ...ARBOLEDAS_MAS].forEach(([x, z, esp, n, radio, sem]) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996 + h3(sem, i) * 0.8, rr = radio * Math.sqrt((i + 0.5) / n) * (0.75 + h3(i, sem) * 0.3), sc = 1.25 + h3(i, sem, 4) * 0.4;
      const tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr; if (!ok(tx, tz)) continue;
      poner(LG.arbolL(K, esp, sc, sem * 13 + i, { otono: 0 }), tx, tz, esp === 'castanoO' ? 0.2 : 0.14);
    }
  });
  T.arboles.forEach(([x, z, esp, sc], i) => { if (ok(x, z, 0.12)) poner(LG.arbolL(K, esp, sc, 40 + i), x, z, 0.12); });
  /* las copas, que el año tiñe: materiales propios por color (el fundido los respeta) */
  arboles.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color || o.geometry.type !== 'SphereGeometry') return;
    const hx = o.material.color.getHexString();
    if (!propios.has(hx)) propios.set(hx, { m: o.material.clone(), base: new THREE.Color('#' + hx) });
    o.material = propios.get(hx).m;
  });
  g.userData.puestos = puestos;
  /* los juncos de la costa (con la casilla de los pescadores en lago()) */
  const Jn = T.juncal, jun = [];
  for (let k = 0; k < 9000 && jun.length < 260; k++) {
    const x = Jn.x0 + r() * (Jn.x1 - Jn.x0), z = Jn.z0 + r() * (Jn.z1 - Jn.z0), a = alt(x, z);
    if (a > -0.04 || a < -0.17 || x < E0 + 0.1 || x > E1 - 0.1 || z > E1 - 0.1 || Math.hypot(x - L.MUELLE.x, z - L.MUELLE.y) < 1.1 || !libre(x, z, 0.02)) continue; jun.push([x, z, 0.14 + r() * 0.14, r()]);
  }
  const ju = K.instancias(K.cono(0.012, 1, 4), '#bdb46c', Math.max(1, jun.length), { sinTinta: true }); ju.material = ju.material.clone();
  jun.forEach(([x, z, h, k], i) => { q.setFromEuler(e.set((k - 0.5) * 0.35, 0, (k - 0.5) * 0.35)); m4.compose(v.set(x, Math.max(alt(x, z), NIVEL - 0.1) + h / 2, z), q, s.set(1, h, 1)); ju.setMatrixAt(i, m4); });
  ju.count = jun.length;
  /* matas de zarzas y arbustos redondos en los prados y la costa */
  const mat = [];
  for (let k = 0; k < 4000 && mat.length < 50; k++) {
    const x = E0 + 0.2 + r() * (LADO - 0.4), z = E0 + 0.2 + r() * (LADO - 0.4), d = L.distLago(x, z);
    if (!((d < -0.5 && d > -1.2) || (prado(x, z) && r() < 0.25)) || !ok(x, z, 0.15) || reservado(x, z, 0.12)) continue;
    mat.push([x, z, 0.05 + r() * 0.04, r()]);
  }
  const ma = K.instancias(K.esfera(1, 0.45), '#7f9f56', Math.max(1, mat.length), { grosor: 0.002 }); ma.material = ma.material.clone();
  mat.forEach(([x, z, rr, k], i) => { m4.compose(v.set(x, alt(x, z) + rr * 0.6, z), q.setFromEuler(e.set(0, k * 6, 0)), s.set(rr * 1.3, rr, rr * 1.1)); ma.setMatrixAt(i, m4); });
  ma.count = mat.length;
  /* las flores del prado en primavera (las que los niños cuentan): margaritas, botones de oro y malvas */
  const flo = [];
  for (let k = 0; k < 7000 && flo.length < 220; k++) {
    const x = E0 + 0.2 + r() * (LADO - 0.4), z = E0 + 0.2 + r() * (LADO - 0.4);
    if ((z < 9 && !prado(x, z)) || !ok(x, z, 0.06) || L.distLago(x, z) > -0.7 || reservado(x, z, 0.06) || alt(x, z) > 0.5) continue;
    flo.push([x, z, r()]);
  }
  const fl = K.instancias(K.esfera(1, 0.3), '#ffffff', Math.max(1, flo.length), { sinTinta: true, sombra: false }); fl.material = fl.material.clone();
  const cf = new THREE.Color();
  flo.forEach(([x, z, k], i) => { m4.compose(v.set(x, alt(x, z) + 0.02, z), q.identity(), s.set(0.018, 0.012, 0.018)); fl.setMatrixAt(i, m4); fl.setColorAt?.(i, cf.set(k < 0.4 ? '#f3eed8' : k < 0.75 ? '#f0d36a' : '#d9a3c4')); });
  if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
  fl.count = flo.length;
  g.add(ju, ma, fl);
  const c = new THREE.Color(), c2 = new THREE.Color();
  const TINTE = [['#cfe58c', 0.2], ['#6f9a4c', 0], ['#e0a83a', 0.62], ['#8f8468', 0.74]];   // las copas: tiernas, de verano, doradas y de rama gris en invierno (con el '#cfc6a8' de antes se perdían en la nieve)
  const copa = (base, i) => c2.copy(base).lerp(c.set(TINTE[i][0]), TINTE[i][1]).clone();
  return {
    g, puestos,
    vestir(i, k, j) {
      for (const { m, base } of propios.values()) m.color.copy(copa(base, i).lerp(copa(base, j), k));
      const JU = ['#aab466', '#b8b062', '#bda35a', '#c4bda2'], MA = ['#7fa456', '#8c9a4e', '#a8984e', '#a8ac98'];
      ju.material.color.set(JU[i]).lerp(c.set(JU[j]), k); ma.material.color.set(MA[i]).lerp(c.set(MA[j]), k);
      const flor = [1, 0.25, 0, 0][i] * (1 - k) + [1, 0.25, 0, 0][j] * k; fl.visible = flor > 0.05; fl.count = Math.round(flo.length * flor);
    },
  };
}

/* ---------- el Jura: el telón azul detrás del borde de z = 2, con los bosques de sus laderas ---------- */
export function bosqueJura(K) {
  const pts = [], x0 = E0, x1 = E1;
  for (let k = 0; pts.length < 240 && k < 9000; k++) {
    const x = x0 + (x1 - x0) * h3(k, 3, 7), z = Z0 + (E0 - Z0) * h3(7, k, 3), j = juraEn(T, x, z), h = alt(x, z);
    if (j.h > 0.4 && j.h < 1.55 && h > 0.3) pts.push([x, h, z, 0.8 + h3(k, 5) * 0.5]);
  }
  return LG.bosqueLejano(K, pts);
}

/* la viña de Vaud en terrazas (Lavaux, Yvonand: la vid sube por la colina entre muros de piedra seca) y un tramo de muro suelto: todo bajo,
   a un costado del camino y del claro de Rousseau */
export function colinaVida(K) {
  const g = new THREE.Group(), piedra = ['#aeb196', '#9da189', '#bcbfa6'], o = { sinTinta: true, sombra: false };
  const y = (x, z) => Math.max(0, alt(x, z));
  for (let k = 0; k < 7; k++) {
    const z = 12.95 + k * 0.46, xa = 17.0 + (k % 2) * 0.05;   // desde el camino (x 16,6) y las cosas del paseo (z 12,4) hacia el borde
    for (let x = xa; x < 17.88; x += 0.18) {
      const yy = y(x, z); if (yy < 0.1) continue;
      pon(g, K.malla(K.caja(0.2, 0.05 + h3(x, z) * 0.02, 0.035), piedra[(Math.floor(x * 9) + k) % 3], O(0.0012)), x + 0.09, yy + 0.015, z - 0.07);        // el murete de la terraza
      for (let j = 0; j < 2; j++) {
        const vx = x + 0.045 + j * 0.09, vz = z + 0.07;
        pon(g, K.malla(K.cilindro(0.004, 0.004, 0.07, 4), YV.maderaD, o), vx, y(vx, vz) + 0.035, vz);                                                                // el rodrigón
        const m = pon(g, K.malla(K.esfera(0.035, 0.5), (k + j) % 4 === 3 ? '#7a8a46' : '#6f9a44', o), vx, y(vx, vz) + 0.06, vz); m.scale.set(1.3, 0.75, 1.1);   // la vid
        if ((Math.floor(x * 9) + j + k) % 3 === 0) pon(g, K.malla(K.esfera(0.014, 0.4), '#5a3a6a', o), vx + 0.02, y(vx, vz) + 0.04, vz + 0.03);                      // un racimo
      }
    }
  }
  // un tramo de muro de piedra seca a lo largo del pie de la colina, al fondo
  for (let x = 16.7; x < 17.9; x += 0.13) {
    const z = 10.3 + (x - 16.7) * 0.05, yy = y(x, z); if (yy < 0.02) continue;
    pon(g, K.malla(K.caja(0.14, 0.05 + h3(x, 7) * 0.03, 0.045), piedra[Math.floor(x * 7) % 3], O(0.0012)), x, yy + 0.03, z);
  }
  return g;
}

/* ---------- el lago: el muelle, las redes, la casilla de los pescadores, las barcas amarradas y el juncal ---------- */
export function orillaLago(K, libre = () => true) {
  const g = new THREE.Group();
  const M = L.MUELLE, mu = LG.embarcadero(K, M.largo, 0.42); mu.position.set(M.x, 0, M.y); mu.rotation.y = Math.PI / 2; g.add(mu);
  for (const [x, z, ry] of T.redes) { const rd = LG.redes(K, 1.0); rd.position.set(x, alt(x, z), z); rd.rotation.y = ry; g.add(rd); }
  for (const [x, z, ry] of T.casillas) { const c = LG.casilla(K); c.position.set(x, alt(x, z), z); c.rotation.y = ry; g.add(c); }
  /* dos barcas amarradas junto al muelle y a la orilla (la de carga, con la vela arriada, y la del pescador) */
  const carga = LG.barcaCarga(K, { vela: 'arriada', toneles: 6, L: 2.3, B: 0.55 }); carga.position.set(8.15, NIVEL + 0.02, 15.55); carga.rotation.y = Math.PI / 2 + 0.05; g.add(carga);
  const chica = LG.barquita(K, { redes: true }); chica.position.set(12.0, NIVEL + 0.02, 16.8); chica.rotation.y = 0.5; g.add(chica);
  g.userData.amarradas = [carga, chica];
  /* el montón de leña de la casilla y los barriles del puerto */
  [[7.05, 14.5], [8.05, 14.2]].forEach(([x, z], i) => { const b = new THREE.Group(); pon(b, K.malla(K.cilindro(0.06, 0.06, 0.15, 10), '#a5774b', O(0.0015)), 0, 0.075, 0); [0.04, 0.11].forEach(f => pon(b, K.malla(K.cilindro(0.062, 0.062, 0.012, 10), YV.hierro, { sinTinta: true }), 0, f, 0)); b.position.set(x, alt(x, z) + 0.002, z); b.rotation.y = i; g.add(b); });
  return g;
}
/* la barca de carga que cruza el lago con la vela izada (el vino de Vaud, que bajaba por el canal de Entreroches) */
export function barcaViaje(K) { const b = LG.barcaCarga(K, { vela: 'izada', toneles: 6, L: 2.3, B: 0.55 }); b.scale.setScalar(0.85); return b; }

/* ---------- la plaza: el empedrado, la fuente, el mercado y un carro ---------- */
export function plazaVida(K, huellas = []) {
  const g = new THREE.Group();
  for (const [x0, x1, z0, z1] of L.PLAZA) { const w = x1 - x0, d = z1 - z0, p = K.malla(K.caja(r2(w), 0.008, r2(d)), matPaves(K, w, d), { sinTinta: true, sombra: false }); p.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); g.add(p); }
  return g;
}
/* las cosas del paseo tiradas donde nacen (castañas con su erizo y hojas bajo el castañar; piedras, plumas y caracoles en la orilla) */
export function cosasDelPaseo(K) {
  const g = new THREE.Group(), m = new THREE.Object3D();
  const sitio = (S, tipo, sem) => {
    const Tp = tipo === 'castana' ? [[K.esfera(0.03, 0.4), '#7d9a3c'], [K.esfera(0.028, 0.4), '#6d5230'], [K.cilindro(0.045, 0.045, 0.006, 6), '#d9a441']]
      : [[K.esfera(0.04, 0.4), '#c9c4b6'], [K.esfera(0.035, 0.4), '#b3ad9f'], [K.toro(0.02, 0.011, Math.PI * 2, 0.5), '#c99b5a'], [K.caja(0.1, 0.004, 0.02), '#f1ede2']];
    Tp.forEach(([geo, c], t) => {
      const n = 8, im = K.instancias(geo, c, n, { sinTinta: true, sombra: false });
      for (let i = 0; i < n; i++) {
        const a = h3(sem, i, t) * Math.PI * 2, rr = S.r * Math.sqrt(h3(i, sem, t + 3)); let px = S.x + Math.cos(a) * rr, pz = S.y + Math.sin(a) * rr;
        if (alt(px, pz) < NIVEL + 0.004) { px = S.x + (px - S.x) * 0.3; pz = S.y + (pz - S.y) * 0.3; }
        m.position.set(px, Math.max(alt(px, pz), NIVEL) + 0.015, pz); m.rotation.set(0, h3(i, t) * 6, 0); m.scale.set(1, 1, 1); m.updateMatrix(); im.setMatrixAt(i, m.matrix);
      }
      im.instanceMatrix.needsUpdate = true; g.add(im);
    });
  };
  sitio(L.COSAS_COLINA, 'castana', 5); sitio(L.COSAS_ORILLA, 'orilla', 6);
  return g;
}
