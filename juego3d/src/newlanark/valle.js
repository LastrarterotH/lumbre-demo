/* ============================================================
   newlanark/valle
   New Lanark en 3D (Época 18), el tablero A de la hoja (juego3d/bocetos/newlanark.html, «la escuela al frente»; tablero.js
   es su plano y de ahí salen el relieve, el río y las casas): la ladera arbolada del borde izquierdo, el Clyde que asoma
   detrás de los molinos con su espuma, el azud sobre Dundaff Linn y la compuerta en la esquina, Corra Linn de telón, el canal
   de las ruedas con sus muros y la pasarela, el patio de grava con los doce huecos de los fosos (FOSOS de piezas.js: los
   llena la hilandería, que trae los molinos), Caithness Row en curva con la Counting House, los huertos, la casa de Owen con
   su jardín y el camino marcado por donde los niños se reparten cada mañana. Los molinos (105) y el Institute con su
   explanada (108) son piezas: el valle no los dibuja.
   El año (estacion() del motor) viste el suelo y las copas: el verde húmedo de la primavera, el verano, el otoño de los
   robles y el invierno pálido, con escarcha.
   ============================================================ */
import * as THREE from 'three';
import { NL, pon, h3, r2, piedra, aguaTurba, sueloConHuecos, matTablas, arbolNL, TONOS_PRADO, TONOS_CALLE, caja, O, metros } from './comun.js';
import { TABLEROS, E0, E1, NIVEL, D0, VANO, FOSO, LADE, HQ, marco, alturaDe, rioEn, enPoli, aguaPoli, losa as losaT, azud, corraLinn, casaHilera, countingHouse, casaOwen, huerto, jardin, compuertaNL, ROCA } from './tablero.js';
import { FOSOS } from './piezas.js';
import * as L from './lugares.js';

export { NIVEL };
export const RESERVAS = [];
export const reservado = (x, z, m = 0) => RESERVAS.some(r => r.r ? Math.hypot(x - r.x, z - r.z) < r.r + m : x > r.x0 - m && x < r.x1 + m && z > r.z0 - m && z < r.z1 + m);
const M = metros(8), ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
export const TABLERO = TABLEROS.escuela;

/* ---------- la fila del tablero A, sin los molinos: el canal, la toma con su compuerta, el patio y la pasarela ---------- */
const FA = { vanos: [9, 8, 9, 7], hueco: 2.4 };
const TOTAL = FA.vanos.reduce((a, b) => a + b, 0) * VANO + FA.hueco * 3;
export const MF = marco(3.75 + TOTAL / 16, 3.9, 0);
const LARGOS = FA.vanos.map(v => v * VANO);
const DP = (() => { let x = -TOTAL / 2; return LARGOS.map(l => { const cx = x + l / 2; x += l + FA.hueco; return { cx, x0: cx - l / 2, x1: cx + l / 2, ruedas: [-1 / 3, 0, 1 / 3].map(f => cx + f * l) }; }); })();
const TOMA = { x: -TOTAL / 2 - 4.1, w: 4.2, z0: -13.5, z1: LADE.z0, zc: 5.4 };
const LX0 = TOMA.x - TOMA.w / 2 - 0.8, LX1 = MF.loc(17.65, 5)[0];
const PX0 = TOMA.x - 4.6, PX1 = MF.loc(17.8, 5)[0], PZ0 = -13.5;
const PUERTA_X = (DP[1].x1 + DP[2].x0) / 2;
const RU = DP.flatMap(m => m.ruedas);
const FOS = RU.map(xw => [xw - FOSO.ancho / 2 - FOSO.muro, xw + FOSO.ancho / 2 + FOSO.muro, 0, FOSO.z1]);
const HUECO_TOMA = [TOMA.x - TOMA.w / 2 - 0.8, TOMA.x + TOMA.w / 2 + 0.8, PZ0, LADE.z0];
const HUELLAS = [{ r: [PX0, PX1, PZ0, LADE.z0], h: -0.05 }, { r: [LX0, LX1, LADE.z0, LADE.z1], h: -0.05 }, ...FOS.map(r => ({ r, h: -0.3 })), { r: [HUECO_TOMA[0], HUECO_TOMA[1], TOMA.z0, TOMA.z1], h: -0.05 }];
/* en baldosas del mundo */
const T0 = (lx, lz) => MF.tab(lx, lz);
export const PATIO = { x0: T0(PX0, 0)[0], x1: T0(PX1, 0)[0], z0: T0(0, PZ0)[1], z1: T0(0, LADE.z0)[1] };
export const LADE_T = { x0: T0(LX0, 0)[0], x1: T0(LX1, 0)[0], z0: T0(0, LADE.z0)[1], z1: T0(0, LADE.z1)[1] };
export const PASARELA = { x: T0(PUERTA_X, 0)[0], w: 2.4 / 8 };
const TOMA_T = { x0: T0(HUECO_TOMA[0], 0)[0], x1: T0(HUECO_TOMA[1], 0)[0] };
export const enFoso = (x, z, m = 0) => FOSOS.some(f => x > f.x0 - m && x < f.x1 + m && z > f.y0 - m && z < f.y1 + m);
export const enPatio = (x, z) => x > PATIO.x0 && x < PATIO.x1 && z > PATIO.z0 && z < PATIO.z1 && !(x > TOMA_T.x0 && x < TOMA_T.x1);
export const enLade = (x, z) => x > LADE_T.x0 - 0.1 && x < LADE_T.x1 + 0.1 && z > LADE_T.z0 - 0.02 && z < LADE_T.z1 + 0.02;
export const enPasarela = (x, z) => Math.abs(x - PASARELA.x) < PASARELA.w / 2 - 0.02 && z > LADE_T.z0 - 0.1 && z < LADE_T.z1 + 0.1;

/* ---------- el suelo del tablero A: el relieve, el río, el agua de arriba del azud, Corra Linn y las huellas de la fila ---------- */
const S = TABLERO.suelo();
S.huellas = [{ m: MF, rects: HUELLAS }];
S.nivelEn = (x, z) => S.arriba && enPoli(S.arriba.poli, x, z) ? S.arriba.nivel : NIVEL;
/* el camino marcado (los dos rumbos de la mañana) se pinta como las calles */
S.caminos = [...S.caminos, Object.assign(L.RUMBO_ESC.map(([x, y]) => [x, y]), { ancho: 0.17 })];
const alt = alturaDe(S);
export const altura = (x, z) => alt(x, z);
export const nivelEn = S.nivelEn;
/* donde se pisa: el patio y la pasarela van sobre su huella */
export function alturaPaso(x, z) {
  if (enPasarela(x, z)) return 0.055;
  if (enPatio(x, z)) return 0;
  const h = alt(x, z); return h > 0 ? h : 0;
}
const distPoli = (pts, x, z) => { let d = 1e9; for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, Lq = vx * vx + vz * vz, t = Lq ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / Lq)) : 0; d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };
export const enCamino = (x, z, m = 0) => S.caminos.some(p => distPoli(p, x, z) < (p.ancho || 0.2) + m);
/* ¿se camina? (sin las piezas ni los árboles, que pone la época) */
export function pisable(x, z) {
  if (x < E0 + 0.25 || z < E0 + 0.25 || x > E1 - 0.25 || z > E1 - 0.25) return false;
  if (enPasarela(x, z)) return true;
  if (enLade(x, z) || enFoso(x, z, 0.04) || L.enMolinos(x, z, 0.05)) return false;
  if (enPatio(x, z)) return true;
  const h = alt(x, z); return h > -0.03 && h < 0.55;
}

/* ---------- el suelo: cada celda sabe qué es y el año la tiñe ---------- */
const FONDO_C = ['#6a5034', '#5c4128', '#735737'], ORILLA_C = ['#cbbf9f', '#bfb291', '#d6cbad', '#b7a888'], BOSQUE_C = ['#86a862', '#7f9f5b', '#8cad66', '#7a9a58'];
const LEJOS = new THREE.Color('#b9c7c4'), C2 = new THREE.Color();
const veteado = (lista, x, z, f = 2.5) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const K_FONDO = 0, K_ROCA = 1, K_ORILLA = 2, K_CALLE = 3, K_BOSQUE = 4, K_PRADO = 5;
const VIRA = [null, ['#b9c27a', 0.28], ['#c9a96a', 0.45], ['#dfe3dc', 0.6]];          // verano algo seco, otoño dorado, invierno de escarcha
const VIRA_CALLE = [null, null, ['#c9b48c', 0.15], ['#e4e2da', 0.45]];
function clasificar(x, z, h, pend) {
  const v = Math.max(E0 - x, E0 - z, 0), agua = S.nivelEn(x, z), c = new THREE.Color(); let k;
  if (h < agua - 0.004) { k = K_FONDO; c.set(veteado(FONDO_C, x, z, 4)); }
  else if (S.roca && S.roca(x, z, h, pend)) { k = K_ROCA; c.set(ROCA[Math.abs(Math.floor(h * 3)) % 3]); }
  else if (h < agua + 0.08 || rioEn(S.rio, x, z) < 0.18) { k = K_ORILLA; c.set(veteado(ORILLA_C, x, z, 5)); }
  else if (pend > 0.42) { k = K_ROCA; c.set(veteado(ROCA, x, z, 4)).lerp(C2.set('#8a9a63'), 0.35); }
  else if (S.caminos.some(p => distPoli(p, x, z) < (p.ancho || 0.2))) { k = K_CALLE; c.set(veteado(TONOS_CALLE, x, z, 5)); }
  else if (S.bosque && S.bosque(x, z, h)) { k = K_BOSQUE; c.set(veteado(BOSQUE_C, x, z, 3)); }
  else { k = K_PRADO; c.set(veteado(TONOS_PRADO, x, z, 2.5)); }
  const lejos = v > 0 ? ss(v / 3.2) * 0.4 : 0;
  return { k, c, lejos };
}
function tono(q, e, out) {
  out.copy(q.c);
  if ((q.k === K_PRADO || q.k === K_BOSQUE) && VIRA[e]) out.lerp(C2.set(VIRA[e][0]), VIRA[e][1] * (q.k === K_BOSQUE ? 0.8 : 1));
  else if (q.k === K_CALLE && VIRA_CALLE[e]) out.lerp(C2.set(VIRA_CALLE[e][0]), VIRA_CALLE[e][1]);
  else if ((q.k === K_ROCA || q.k === K_ORILLA) && e === 3) out.lerp(C2.set('#e6e8e4'), 0.25);
  if (q.lejos) out.lerp(LEJOS, q.lejos);
  return out;
}
export function suelo(K) {
  const RES = 5, s = 1 / RES, n = Math.round((E1 - D0) * RES), H = new Float32Array((n + 1) * (n + 1));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) H[i * (n + 1) + j] = alt(D0 + i * s, D0 + j * s);
  const pos = [], cel = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x0 = D0 + i * s, z0 = D0 + j * s, x1 = x0 + s, z1 = z0 + s;
    const a = H[i * (n + 1) + j], b = H[i * (n + 1) + j + 1], e = H[(i + 1) * (n + 1) + j], f = H[(i + 1) * (n + 1) + j + 1];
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
      tono(cel[t], i, c); if (k > 0 && j !== i) { a.copy(c); tono(cel[t], j, c); c.copy(a.lerp(c, k)); }
      for (let q = 0; q < 6; q++) { const o = (t * 6 + q) * 3; arr[o] = c.r; arr[o + 1] = c.g; arr[o + 2] = c.b; }
    }
    col.needsUpdate = true;
  };
  pintar({ i: 0, j: 0, k: 0 });
  const m = K.malla(geo, '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
  m.userData.suelo = true; m.userData.pintar = pintar; m.userData.vivo = true;
  return m;
}
export const losa = K => losaT(K, alt, S.nivelEn);

/* ---------- el agua parda del Clyde y la de arriba del azud; Dundaff Linn (el azud) y Corra Linn de telón ---------- */
export function rio(K, vivos) {
  const g = new THREE.Group(), anim = [];
  const bajo = aguaPoli(K, [[D0, D0], [E1, D0], [E1, E1], [D0, E1]], NIVEL, S.flujo); g.add(bajo); anim.push(bajo);
  if (S.arriba) { const a = aguaPoli(K, S.arriba.poli, S.arriba.nivel, S.flujo); g.add(a); anim.push(a); }
  const az = azud(K, S.azud[0], S.azud[1], S.arriba ? S.arriba.nivel : NIVEL + 0.2); g.add(az);
  const co = corraLinn(K, S.corra); g.add(co);
  /* la franja de espuma de Dundaff Linn que asoma detrás de los molinos, junto a la compuerta (encargo del trío) */
  for (let i = 0; i < 14; i++) { const e = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.002, sombra: false }); e.scale.set(0.2 + h3(i, 3) * 0.15, 0.02, 0.07 + h3(i, 4) * 0.05); e.position.set(2.7 + i * 0.62 + h3(i, 5) * 0.2, NIVEL + 0.012, 1.55 + h3(i, 6) * 0.45); e.userData.vivo = true; e.userData.f = h3(i, 7) * 6; g.add(e); anim.push({ userData: { animar: t => { e.position.x = 2.7 + ((i * 0.62 + t * 0.05) % 8.7); e.scale.x = 0.18 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.8 + e.userData.f)); } } }); }
  g.traverse(o => { if (o.userData.animar) { o.userData.vivo = true; if (!anim.includes(o)) anim.push(o); } });
  vivos.push((t, dt) => anim.forEach(o => o.userData.animar(t, dt)));
  return g;
}

/* ---------- la fila sin los molinos (en su marco, en metros): el canal, la toma, el patio con los huecos de los fosos, el muro del
   río y la pasarela de la hilandería ---------- */
export function fila(K, vivos) {
  const q = new THREE.Group(), anim = [];
  const muro = (xa, xb, zc, hm = HQ) => { if (xb - xa < 0.05) return; const cx = (xa + xb) / 2, lw = xb - xa; q.add(piedra(K, lw, hm, 0.8, cx, 0.15 - hm / 2, zc, { tono: 'parda', esc: 8, gr: 0.002 })); q.add(piedra(K, lw, 0.22, 0.94, cx, 0.11, zc, { tono: 'crema', esc: 8, gr: 0.0015 })); };
  const lade = aguaTurba(K, LX1 - LX0, LADE.z1 - LADE.z0 - 1.6, (LX0 + LX1) / 2, (LADE.z0 + LADE.z1) / 2, { esc: 8, nivel: -0.1, vel: 0.1, flujo: [1, 0], losa: false }); q.add(lade);
  const gap = [TOMA.x - TOMA.w / 2, TOMA.x + TOMA.w / 2];
  muro(LX0, gap[0], LADE.z0 + 0.4); muro(gap[1], LX1, LADE.z0 + 0.4); muro(LX0, LX1, LADE.z1 - 0.4);
  [[LX0, 0.4], [LX1, -0.4]].forEach(([xe, s]) => q.add(piedra(K, 0.8, HQ, LADE.z1 - LADE.z0, xe + s, 0.15 - HQ / 2, (LADE.z0 + LADE.z1) / 2, { tono: 'parda', esc: 8, gr: 0.002 })));
  const zA = TOMA.z0, zB = TOMA.z1, zm = (zA + zB) / 2, len = zB - zA;
  q.add(aguaTurba(K, TOMA.w, len, TOMA.x, zm, { esc: 8, nivel: -0.1, vel: 0.12, flujo: [0, 1], losa: false }));
  [-1, 1].forEach(s => { const xc = TOMA.x + s * (TOMA.w / 2 + 0.4); q.add(piedra(K, 0.8, HQ, len, xc, 0.15 - HQ / 2, zm, { tono: 'parda', esc: 8, gr: 0.002 })); q.add(piedra(K, 0.94, 0.22, len, xc, 0.11, zm, { tono: 'crema', esc: 8, gr: 0.0015 })); });
  muro(TOMA.x - TOMA.w / 2 - 0.8, TOMA.x + TOMA.w / 2 + 0.8, TOMA.z0 + 0.4);
  const co = compuertaNL(K, TOMA.w); co.position.set(M(TOMA.x), M(0.15), M(TOMA.zc)); q.add(co);
  q.add(sueloConHuecos(K, PX0, PX1, PZ0, LADE.z0, [...FOS, HUECO_TOMA], { esc: 8, tipo: 'patio' }));
  muro(PX0, TOMA.x - TOMA.w / 2 - 0.8, PZ0 + 0.4); muro(TOMA.x + TOMA.w / 2 + 0.8, PX1, PZ0 + 0.4);
  /* la pasarela de tablas sobre el canal, con sus barandas */
  pon(q, K.malla(K.caja(r2(M(2.4)), r2(M(0.3)), r2(M(LADE.z1 - LADE.z0 + 1.0))), matTablas(K, M(2.4), M(6), 'maderaL'), O(0.0015)), M(PUERTA_X), M(0.3), M((LADE.z0 + LADE.z1) / 2));
  [-1, 1].forEach(s => pon(q, caja(K, r2(M(0.14)), r2(M(1.0)), r2(M(LADE.z1 - LADE.z0 + 1.0)), NL.maderaD, O(0.001)), M(PUERTA_X + s * 1.15), M(0.9), M((LADE.z0 + LADE.z1) / 2)));
  MF.poner(q);
  q.traverse(o => { if (o.userData.animar) { o.userData.vivo = true; anim.push(o); } });
  vivos.push((t, dt) => anim.forEach(o => o.userData.animar(t, dt)));
  return q;
}
/* las tapas de los doce fosos: el patio de grava sobre los huecos mientras no hay hilandería (o mientras el molino está abierto) */
export function tapasFosos(K) {
  const g = new THREE.Group();
  RU.forEach(xw => g.add(sueloConHuecos(K, xw - FOSO.ancho / 2 - FOSO.muro - 0.01, xw + FOSO.ancho / 2 + FOSO.muro + 0.01, -0.01, FOSO.z1 + 0.01, [], { esc: 8, tipo: 'patio' })));
  MF.poner(g); g.position.y = 0.002;
  return g;
}

/* ---------- la aldea: Caithness Row en curva con la Counting House, los huertos, la casa de Owen con su jardín ---------- */
export function aldea(K) {
  const g = new THREE.Group(), puestas = [], yDe = (x, z) => Math.max(0, alt(x, z));
  /* las casas en arco (el del tablero A): miran al centro del arco */
  const cx = 14.5, cz = 12.0, R = 10.0, lista = [['ch', 1.08], ...[0, 1, 2, 3, 4].map(() => ['casa', 0.84])];
  let th = -1.19; const casas = []; let ch = null;
  lista.forEach(([tipo, w], i) => {
    if (i) th -= (w / 2 + 0.05) / R;
    const px = cx + R * Math.sin(th), pz = cz - R * Math.cos(th), o = tipo === 'ch' ? countingHouse(K) : casaHilera(K, i + 1);
    o.position.set(px, yDe(px, pz), pz); o.rotation.y = -th; g.add(o);
    const fr = { x: px - Math.sin(th) * 0.7, y: pz + Math.cos(th) * 0.7 }, rec = { x: px, y: pz, ry: -th, frente: fr, w };
    if (tipo === 'ch') ch = rec; else casas.push(rec);
    const hw = (tipo === 'ch' ? 1.08 : 0.84) / 2 + 0.06; puestas.push({ x0: px - hw, x1: px + hw, z0: pz - hw, z1: pz + hw, casa: true });
    th -= (w / 2 + 0.05) / R;
  });
  [[6.55, 9.75, 1.25, 0.95, 1], [6.55, 11.05, 1.25, 1.1, 2], [6.6, 12.5, 1.2, 1.0, 3]].forEach(([x, z, w, d, sem]) => { const h = huerto(K, w, d, sem); h.position.set(x, yDe(x, z), z); g.add(h); puestas.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, huerto: true }); });
  const ow = casaOwen(K); ow.position.set(L.CASA_OWEN.x, yDe(15.6, 9.35), 9.35); g.add(ow); puestas.push({ x0: 15.6 - 0.76, x1: 15.6 + 0.76, z0: 9.35 - 0.52, z1: 9.35 + 0.52, casa: true });
  const j = jardin(K, 1.7, 1.25); j.position.set(15.6, yDe(15.6, 10.75), 10.75); g.add(j); puestas.push({ x0: 15.6 - 0.86, x1: 15.6 + 0.86, z0: 10.75 - 0.63, z1: 10.75 + 0.63, jardin: true });
  /* el banco del pago, delante de la Counting House: la mesa del cajero con su libro y la caja de los jornales */
  const pago = new THREE.Group(), fr = ch.frente;
  pon(pago, caja(K, 0.36, 0.03, 0.2, NL.madera, O(0.0015)), 0, 0.27, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(pago, caja(K, 0.025, 0.26, 0.025, NL.maderaD, O(0.001)), a * 0.15, 0.13, b * 0.08));
  pon(pago, caja(K, 0.12, 0.015, 0.09, '#efe5c9', { sinTinta: true }), -0.07, 0.293, 0); pon(pago, caja(K, 0.09, 0.05, 0.07, '#5a3420', O(0.001)), 0.1, 0.31, 0);
  pago.position.set(fr.x + 0.32, yDe(fr.x, fr.y), fr.y + 0.12); pago.rotation.y = ch.ry; g.add(pago);
  return { g, puestas, casas, ch, owen: { x: 15.6, y: 9.35 } };
}

/* ---------- la ladera y los árboles (robles, fresnos, hayas, abedules y alisos), las copas que el año tiñe ---------- */
const ARBOLES = ['roble', 'fresno', 'haya', 'roble', 'abedul'];
export function vegetacion(K, libre = () => true) {
  const g = new THREE.Group(), puestos = [], propios = new Map();
  const poner = (x, z, t, s, sem, fuera) => { const h = alt(x, z); if (h < S.nivelEn(x, z) + 0.06) return; if (!fuera && (!libre(x, z, 0.22) || enCamino(x, z, 0.08))) return; const a = arbolNL(K, t, s, sem); a.position.set(x, h - 0.03, z); g.add(a); if (!fuera) puestos.push({ x, z, r: 0.18 }); };
  const cond = (x, z) => (x < 3.75 && z > 5.9) || z < -0.15 || (x < 1.9 && z > 2.2);
  let k = 0;
  for (let i = 0; i < 7000 && k < 170; i++) {
    const x = D0 + 0.2 + h3(i, 1, 3) * (E1 - D0 - 0.4), z = D0 + 0.2 + h3(1, i, 5) * (E1 - D0 - 0.4); if (!cond(x, z)) continue;
    const h = alt(x, z); if (h < 0.12 || h < S.nivelEn(x, z) + 0.1) continue;
    const fuera = x < E0 || z < E0; if (!fuera && h3(i, 9) > 0.32) continue;
    const n0 = g.children.length; poner(x, z, ARBOLES[i % 5], (fuera ? 1.25 : 1.4) + h3(i, 4) * 0.45, i + 100, fuera); if (g.children.length > n0) k++;
  }
  [[12.8, 14.8, 'haya', 1.6], [17.2, 12.6, 'roble', 1.7], [8.9, 16.9, 'fresno', 1.4], [13.7, 17.3, 'abedul', 1.2], [17.3, 17.4, 'roble', 1.5], [3.6, 17.3, 'haya', 1.6], [7.6, 14.3, 'abedul', 1.15],
    [16.9, 8.3, 'fresno', 1.3], [13.3, 8.2, 'abedul', 1.05], [6.9, 16.9, 'roble', 1.35], [11.9, 16.6, 'aliso', 1.1], [17.5, 15.2, 'haya', 1.4]].forEach(([x, z, t, s], i) => poner(x, z, t, s, 70 + i, false));
  g.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color || o.geometry.type !== 'SphereGeometry') return;
    const hx = o.material.color.getHexString();
    if (!propios.has(hx)) propios.set(hx, { m: o.material.clone(), base: new THREE.Color('#' + hx) });
    o.material = propios.get(hx).m;
  });
  const c = new THREE.Color(), c2 = new THREE.Color();
  const TINTE = [['#a9cf7a', 0.15], ['#5f8a3f', 0], ['#c98a3a', 0.55], ['#8a8170', 0.7]];   // tiernas, de verano, de cobre y de rama gris en invierno
  const copa = (base, i) => c2.copy(base).lerp(c.set(TINTE[i][0]), TINTE[i][1]).clone();
  return { g, puestos, vestir(i, kk, j) { for (const { m, base } of propios.values()) m.color.copy(copa(base, i).lerp(copa(base, j), kk)); } };
}

/* ---------- EL CAMINO MARCADO: las losas de piedra por donde los niños se reparten cada mañana, de la campana a la pasarela de la
   hilandería y, por el costado del Institute, al portillo de la explanada ---------- */
export function caminoMarcado(K) {
  const pts = [], paso = 0.21, añadir = lista => { for (let i = 0; i < lista.length - 1; i++) { const [ax, az] = lista[i], [bx, bz] = lista[i + 1], L2 = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L2 / paso)); for (let k = 0; k < n; k++) { const f = k / n, x = ax + (bx - ax) * f, z = az + (bz - az) * f; if (!enPasarela(x, z) && !enLade(x, z)) pts.push([x, z, Math.atan2(bx - ax, bz - az), pts.length]); } } };
  añadir(L.RUMBO_ESC); añadir(L.RUMBO_HIL.slice(0, 3));
  const im = K.instancias(K.caja(1, 1, 1), '#d9ccb0', pts.length, { sinTinta: true, sombra: false }), o = new THREE.Object3D();
  pts.forEach(([x, z, a, i], k) => { const lado = (i % 2 ? 1 : -1) * 0.045; o.position.set(x + Math.cos(a) * lado, alturaPaso(x, z) + 0.006, z - Math.sin(a) * lado); o.rotation.set(0, a + (h3(i, 3) - 0.5) * 0.5, 0); o.scale.set(0.1 + h3(i, 4) * 0.04, 0.012, 0.08 + h3(i, 5) * 0.03); o.updateMatrix(); im.setMatrixAt(k, o.matrix); });
  im.instanceMatrix.needsUpdate = true;
  return im;
}
