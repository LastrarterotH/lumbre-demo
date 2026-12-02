/* ============================================================
   newlanark/tablero · fila 5 de la hoja: EL TABLERO (docs/era18-plan.md, docs/decisiones-trio-2026-11-16.md)
   Las tres composiciones del tablero de New Lanark hacia 1816-1818 para la hoja de bocetos (juego3d/bocetos/newlanark.html),
   con lo que el trío eligió: los cuatro molinos ENTEROS en línea con sus ruedas y el canal (molinos A); a la cabeza, el
   azud sobre Dundaff Linn y la compuerta del canal (río A), el Clyde pardo y Corra Linn solo de telón (río B); el Institute
   por fuera con su explanada y la marcha de túnicas blancas detrás de la flauta (institute A); Caithness Row en curva con
   la Counting House y la casa de Owen, con huertos (hileras C); la ladera arbolada, y el tablero del monitor silencioso a
   la entrada de la hilandería (recurso del juego, no hecho documentado).
   El tablero es el de Yverdon: 16 × 16 baldosas (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la
   esquina de x + z chicas) con su franja de telón detrás de los dos bordes del fondo. El criterio de escala también: los
   molinos y el Institute a 8 m por baldosa con sus medidas (el héroe domina: 2,6 a 3 baldosas de alto); las casas «a la
   vara», a 10 m por baldosa (algo menos que las reales, como las casas de la villa de Yverdon: 1,2 de alto con el techo,
   puerta de 0,25); la gente, a la escala del juego (~0,85), y lo que la gente toca (la compuerta, el tablero del
   monitor), a la escala de la gente, como los puestos del mercado de Yverdon.
   EL PROBLEMA: la fila de los cuatro molinos mide unos 190 m, 24 baldosas, y el tablero 16. Cada composición lo resuelve
   distinto (TABLEROS[v].resuelve): A aprieta los molinos (menos vanos, todo lo demás real), B los pone en la diagonal
   larga con sus largos firmes (solo se recortan los huecos y los largos estimados del 2 y el 4), C los tuerce junto al
   río con un apriete moderado.
   Las piezas: molino, rueda, el agua, los árboles, el monitor y la gente vienen de comun.js; el Institute, las casas, la
   compuerta y el azud se rehacen aquí a la escala del tablero con las primitivas de comun.js (en sus filas no están
   exportados y van a otra escala). Los anillos ámbar son las anclas de los seis saberes; los azules, lo demás que se toca;
   el violeta, la ventana del secreto; el rótulo verde, donde nacen las luces del algodón.
   ============================================================ */
import * as THREE from 'three';
import { PAL, fundir } from '../kit.js';
import { POSES } from '../actores.js';
import { NL, metros, pon, caja, propia, r2, O, h3, matTablas, piedra, poligonos, matPizarra, PIZ_M, ventanaGuillotina, enCara, puertaNL,
  techoPizarra, molino, aguaTurba, caida, rueda, monitorSilencioso, arbolNL, roca, sueloConHuecos, texTurba, gente, animarTodo,
  TONOS_PRADO, TONOS_CALLE } from './comun.js';

export const E0 = 2, E1 = 18, NIVEL = -0.36, PI = Math.PI, M8 = metros(8), EH = 10, MH = metros(EH);
const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const lerp = (a, b, t) => a + (b - a) * t;
const C = new THREE.Color();
const veteado = (lista, x, z, f = 2.5) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
const f1 = n => (Math.round(n * 10) / 10).toLocaleString('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const xz = ([x, z]) => `(${f1(x)}, ${f1(z)})`;

/* ---------- geometría plana ---------- */
function distPoli(pts, x, z) {
  let d = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return d;
}
export function enPoli(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
export function suave(pts, anchos, n = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = (pts.length - 1) * n;
  const P = c.getPoints(N).map(v => [v.x, v.z]), A = P.map((_, i) => { const f = i / N * (anchos.length - 1), k = Math.min(anchos.length - 2, Math.floor(f)); return anchos[k] + (anchos[k + 1] - anchos[k]) * (f - k); });
  return { pts: P, anchos: A };
}
/* el río: la distancia al borde (negativa adentro) */
export function rioEn(R, x, z) {
  let best = 1e9;
  for (let i = 0; i < R.pts.length - 1; i++) {
    const [ax, az] = R.pts[i], [bx, bz] = R.pts[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)) : 0;
    const w = R.anchos[i] + (R.anchos[i + 1] - R.anchos[i]) * t, d = Math.hypot(x - ax - vx * t, z - az - vz * t) - w / 2;
    if (d < best) best = d;
  }
  return best;
}
/* recorta un polígono con un rectángulo [x0, x1, z0, z1] (Sutherland-Hodgman) */
function recortar(P, [x0, x1, z0, z1]) {
  const planos = [[p => p[0] >= x0, (a, b) => { const t = (x0 - a[0]) / (b[0] - a[0]); return [x0, a[1] + (b[1] - a[1]) * t]; }],
    [p => p[0] <= x1, (a, b) => { const t = (x1 - a[0]) / (b[0] - a[0]); return [x1, a[1] + (b[1] - a[1]) * t]; }],
    [p => p[1] >= z0, (a, b) => { const t = (z0 - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, z0]; }],
    [p => p[1] <= z1, (a, b) => { const t = (z1 - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, z1]; }]];
  let out = P;
  for (const [dentro, corte] of planos) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) { const a = inp[i], b = inp[(i + 1) % inp.length]; if (dentro(b)) { if (!dentro(a)) out.push(corte(a, b)); out.push(b); } else if (dentro(a)) out.push(corte(a, b)); }
  }
  return out;
}
/* un marco girado: (ox, oz) en baldosas y ry como rotation.y de three.js; lo local va en METROS */
export function marco(ox, oz, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  return { ox, oz, ry,
    tab: (lx, lz) => { const x = lx / 8, z = lz / 8; return [ox + x * c + z * s, oz - x * s + z * c]; },
    loc: (x, z) => { const dx = x - ox, dz = z - oz; return [(dx * c - dz * s) * 8, (dx * s + dz * c) * 8]; },
    poner: o => { o.position.set(ox, 0, oz); o.rotation.y = ry; return o; } };
}

/* ---------- la flauta del maestro (la pose es la de la fila del Institute; si esa fila no cargó, se registra aquí) ---------- */
const brazosFlauta = (o, t) => { const a = Math.sin(t * 5); o['bI.x'] = -1.5; o['cI.x'] = -1.65; o['bI.z'] = 0.05; o['bD.x'] = -1.35; o['cD.x'] = -1.7; o['bD.z'] = -0.55 + 0.04 * a; o['ca.x'] = 0.1; o['ca.y'] = 0.18; };
if (!POSES.nlFlautaAndar) POSES.nlFlautaAndar = (o, t, e, sc) => { const y = POSES.andar(o, t, e, sc); brazosFlauta(o, t); return y; };
export function conFlauta(K, o) {
  const p = o.userData.persona; if (!p || !p.cabeza) return;
  const f = new THREE.Group(), tubo = K.malla(K.cilindro(0.02, 0.018, 0.34, 6), '#e2bb7c', { grosor: 0.005 }); tubo.rotation.z = PI / 2; f.add(tubo);
  f.position.set(-0.1, -0.1, 0.21); f.rotation.set(0, 0.3, -0.18); p.cabeza.add(f);
}

/* ============================================================
   LAS PIEZAS A LA ESCALA DEL TABLERO
   ============================================================ */
export const VANO = 46 / 15;                                   // el vano de los molinos (m): 15 en 46 m
const MOL = [{ n: 1, pisos: 5, tono: 'crema' }, { n: 2, pisos: 5, tono: 'arenisca' }, { n: 3, pisos: 6, tono: 'parda' }, { n: 4, pisos: 5, tono: 'arenisca' }];
export const FOSO = { z1: 7.7, ancho: 4.4, muro: 0.6 }, LADE = { z0: 7.7, z1: 14.1 }, RUEDA = { r: 3.15, y: 0.4, ancho: 3.0 }, N_LADE = -0.1, N_FOSO = -2.2;
export const HM = 0.15 + 0.34 * 8, HQ = 3.4;                  // los muros de los fosos (hasta el fondo de la losa) y los del canal y el muelle (bajo el agua del río)

/* la compuerta de tablas con su torno: dos postes, el travesaño, la tabla levantada y la rueda de hierro; a la escala de
   la gente (un poco más grande que la real, para que se toque); w en m, cruza el agua a lo largo de x */
export function compuertaNL(K, w = 3.4) {
  const M = M8, g = new THREE.Group(), alta = 2.4;
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(0.45)), r2(M(alta)), r2(M(0.45)), NL.maderaD, O(0.0015)), s * M(w / 2 + 0.2), M(alta / 2), 0));
  pon(g, caja(K, r2(M(w + 1.2)), r2(M(0.4)), r2(M(0.5)), NL.madera, O(0.0015)), 0, M(alta), 0);
  pon(g, K.malla(K.caja(r2(M(w)), r2(M(1.5)), r2(M(0.2))), matTablas(K, M(w), M(1.5), 'madera'), O(0.0015)), 0, M(1.15), M(0.05));
  pon(g, caja(K, r2(M(0.16)), r2(M(1.2)), r2(M(0.16)), NL.hierro, O(0.001)), 0, M(alta + 0.5), 0);
  const t = K.malla(K.toro(r2(M(0.7)), r2(M(0.09)), PI * 2, 0.7), NL.hierro, O(0.0012)); t.position.set(0, M(alta + 1.1), 0); g.add(t);
  return g;
}

/* LA FILA DE LOS MOLINOS en su marco local (m): los cuatro a lo largo de x, el frente (las ruedas) en z = 0 mirando a +z,
   los fosos de las ruedas, el canal (el lade) de z 7,7 a 14,1, la toma con su compuerta y el patio de grava con sus huecos.
   vanos: los de cada molino (15, 13, 15, 12 los de la fila 1); toma: { x, w, z0, z1, zc } (zc: la compuerta); quay: el muelle
   del lado del río (atrás o adelante); puerta: { i, dx } la puerta de la hilandería en el frente, con su pasarela */
function filaMolinos(K, { vanos, hueco = 2, toma = null, ladeX1 = null, quay = null, puerta = null, patioX = null }) {
  const M = M8, quieto = new THREE.Group();
  const L = vanos.map(v => v * VANO), total = L.reduce((a, b) => a + b, 0) + hueco * 3;
  let x = -total / 2;
  const D = MOL.map((m, i) => { const cx = x + L[i] / 2; x += L[i] + hueco; return { ...m, vanos: vanos[i], largo: L[i], cx, x0: cx - L[i] / 2, x1: cx + L[i] / 2, ruedas: [-1 / 3, 0, 1 / 3].map(f => cx + f * L[i]) }; });
  D.forEach(m => { const mo = molino(K, { esc: 8, largo: m.largo, ancho: 12, pisos: m.pisos, vanos: m.vanos, tono: m.tono, buhardillas: Math.max(2, Math.round(m.vanos / 3)), puerta: m.n === 4, semilla: m.n }); mo.position.set(M(m.cx), 0, M(-6)); quieto.add(mo); });
  const ru = D.flatMap(m => m.ruedas);
  const lx0 = toma ? toma.x - toma.w / 2 - 0.8 : ru[0] - 4.5, lx1 = ladeX1 ?? ru[ru.length - 1] + 4.5;
  // el canal: el agua parda que corre hacia +x y sus dos muros con albardilla (con el hueco de la toma)
  quieto.add(aguaTurba(K, lx1 - lx0, LADE.z1 - LADE.z0 - 1.6, (lx0 + lx1) / 2, (LADE.z0 + LADE.z1) / 2, { esc: 8, nivel: N_LADE, vel: 0.1, flujo: [1, 0], losa: false }));
  const muro = (xa, xb, zc, hm = HQ) => { if (xb - xa < 0.05) return; const cx = (xa + xb) / 2, lw = xb - xa; quieto.add(piedra(K, lw, hm, 0.8, cx, 0.15 - hm / 2, zc, { tono: 'parda', esc: 8, gr: 0.002 })); quieto.add(piedra(K, lw, 0.22, 0.94, cx, 0.11, zc, { tono: 'crema', esc: 8, gr: 0.0015 })); };
  const gap = toma ? [toma.x - toma.w / 2, toma.x + toma.w / 2] : null, atras = toma && toma.z0 < 0;
  const conHueco = (zc, g) => { if (!g) muro(lx0, lx1, zc); else { muro(lx0, g[0], zc); muro(g[1], lx1, zc); } };
  conHueco(LADE.z0 + 0.4, atras ? gap : null); conHueco(LADE.z1 - 0.4, toma && !atras ? gap : null);
  [[lx0, 0.4], [lx1, -0.4]].forEach(([xe, s]) => quieto.add(piedra(K, 0.8, HQ, LADE.z1 - LADE.z0, xe + s, 0.15 - HQ / 2, (LADE.z0 + LADE.z1) / 2, { tono: 'parda', esc: 8, gr: 0.002 })));
  // la toma: el canalito que trae el agua del río al canal, con la compuerta
  let compuerta = null;
  if (toma) {
    const zA = Math.min(toma.z0, toma.z1), zB = Math.max(toma.z0, toma.z1), zm = (zA + zB) / 2, len = zB - zA;
    quieto.add(aguaTurba(K, toma.w, len, toma.x, zm, { esc: 8, nivel: N_LADE, vel: 0.12, flujo: [0, atras ? 1 : -1], losa: false }));
    [-1, 1].forEach(s => { const xc = toma.x + s * (toma.w / 2 + 0.4); quieto.add(piedra(K, 0.8, HQ, len, xc, 0.15 - HQ / 2, zm, { tono: 'parda', esc: 8, gr: 0.002 })); quieto.add(piedra(K, 0.94, 0.22, len, xc, 0.11, zm, { tono: 'crema', esc: 8, gr: 0.0015 })); });
    if (atras) muro(toma.x - toma.w / 2 - 0.8, toma.x + toma.w / 2 + 0.8, toma.z0 + 0.4);   // el muro de la boca, sobre el río
    const co = compuertaNL(K, toma.w); co.position.set(M(toma.x), M(0.15), M(toma.zc)); quieto.add(co); compuerta = [toma.x, toma.zc];
  }
  // el patio de grava, con los huecos de los fosos y de la toma; el muelle del lado del río
  const px0 = patioX ? patioX[0] : Math.min(lx0, D[0].x0) - 2.5, px1 = patioX ? patioX[1] : Math.max(lx1, D[3].x1) + 2.5, pz0 = -13.5;
  const fosos = ru.map(xw => [xw - FOSO.ancho / 2 - FOSO.muro, xw + FOSO.ancho / 2 + FOSO.muro, 0, FOSO.z1]);
  const huecos = [...fosos]; if (atras) huecos.push([toma.x - toma.w / 2 - 0.8, toma.x + toma.w / 2 + 0.8, pz0, LADE.z0]);
  quieto.add(sueloConHuecos(K, px0, px1, pz0, LADE.z0, huecos, { esc: 8, tipo: 'patio' }));
  const huellas = [{ r: [px0, px1, pz0, LADE.z0], h: -0.05 }, { r: [lx0, lx1, LADE.z0, LADE.z1], h: -0.05 }, ...fosos.map(r => ({ r, h: -0.3 }))];
  if (toma) huellas.push({ r: [toma.x - toma.w / 2 - 0.8, toma.x + toma.w / 2 + 0.8, Math.min(toma.z0, toma.z1), Math.max(toma.z0, toma.z1)], h: -0.05 });
  if (quay === 'atras') { if (atras) { muro(px0, toma.x - toma.w / 2 - 0.8, pz0 + 0.4); muro(toma.x + toma.w / 2 + 0.8, px1, pz0 + 0.4); } else muro(px0, px1, pz0 + 0.4); }
  if (quay > 0) { quieto.add(sueloConHuecos(K, lx0, lx1, LADE.z1, LADE.z1 + quay, toma && !atras ? [[gap[0] - 0.8, gap[1] + 0.8, LADE.z1, LADE.z1 + quay]] : [], { esc: 8, tipo: 'patio' })); huellas.push({ r: [lx0, lx1, LADE.z1, LADE.z1 + quay], h: -0.05 }); muro(lx0, lx1, LADE.z1 + quay - 0.4); }
  // los fosos de las ruedas, con el agua que cae del canal y la compuerta de cada una
  ru.forEach(xw => {
    const f = new THREE.Group(); f.position.set(M(xw), 0, 0); quieto.add(f);
    const zc = (FOSO.muro + FOSO.z1) / 2, zr = zc - 0.4;
    [-1, 1].forEach(s => { f.add(piedra(K, FOSO.muro, HM, FOSO.z1, s * (FOSO.ancho / 2 + FOSO.muro / 2), 0.15 - HM / 2, FOSO.z1 / 2, { tono: 'parda', esc: 8, gr: 0.002 })); f.add(piedra(K, FOSO.muro + 0.14, 0.22, FOSO.z1, s * (FOSO.ancho / 2 + FOSO.muro / 2), 0.11, FOSO.z1 / 2, { tono: 'crema', esc: 8, gr: 0.0015 })); });
    f.add(piedra(K, FOSO.ancho, HM, FOSO.muro, 0, 0.15 - HM / 2, FOSO.muro / 2, { tono: 'parda', esc: 8, gr: 0.002 }));
    f.add(aguaTurba(K, FOSO.ancho, FOSO.z1 - FOSO.muro, 0, zc, { esc: 8, nivel: N_FOSO, flujo: [0, -1], vel: 0.25, losa: false }));
    const r = rueda(K, { esc: 8, r: RUEDA.r, ancho: RUEDA.ancho, vel: -0.06 - h3(xw, 1) * 0.02 }); r.position.set(0, M(RUEDA.y), M(zr)); f.add(r);
    const ca = caida(K, { esc: 8, ancho: 2.8, alto: 1.9, avance: 0.45 }); ca.rotation.y = PI; ca.position.set(0, M(N_LADE), M(FOSO.z1 - 0.02)); f.add(ca);
    const co = compuertaNL(K, 3.0); co.scale.setScalar(0.7); co.position.set(0, M(0.15), M(LADE.z0 + 0.4)); f.add(co);
  });
  // la puerta de la hilandería en el frente, entre dos fosos, y la pasarela de tablas sobre el canal
  let entrada = null;
  if (puerta) {
    const xd = puerta.x;
    if (puerta.door) enCara(quieto, puertaNL(K, 1.8, 3.0, { esc: 8, color: 'maderaD' }), 'z', 1, 0.03, xd, 0.05, 8);
    if (puerta.pasarela !== false) pon(quieto, K.malla(K.caja(r2(M(2.4)), r2(M(0.3)), r2(M(LADE.z1 - LADE.z0 + 1.0))), matTablas(K, M(2.4), M(6), 'maderaL'), O(0.0015)), M(xd), M(0.3), M((LADE.z0 + LADE.z1) / 2));
    if (puerta.pasarela !== false) [-1, 1].forEach(s => pon(quieto, caja(K, r2(M(0.14)), r2(M(1.0)), r2(M(LADE.z1 - LADE.z0 + 1.0)), NL.maderaD, O(0.001)), M(xd + s * 1.15), M(0.9), M((LADE.z0 + LADE.z1) / 2)));
    entrada = [xd, 0];
  }
  return { quieto, D, total, lx: [lx0, lx1], huellas, compuerta, entrada, ruedas: ru };
}

/* EL INSTITUTE a 8 m por baldosa (institute.js lo arma a 2): 34 × 13 m, 3 pisos, 10 vanos, el cuerpo central de 3 vanos
   adelantado con su frontón y su óculo, la puerta con su escalinata, el techo a cuatro aguas y las chimeneas. La VENTANA
   ALTA del secreto es la del segundo piso, en el costado este (+x), la de adelante: lleva su propio vidrio (userData.
   ventanaSecreto) para que el juego lo encienda de noche */
export function instituteNL(K) {
  const esc = 8, M = M8, g = new THREE.Group(), L = 34, D = 13, hB = 4.2, h1 = 4.6, h2 = 3.6, alto = hB + h1 + h2, vanos = 10, paso = L / vanos, zf = D / 2, xf = L / 2;
  const xs = [...Array(vanos)].map((_, i) => -L / 2 + paso * (i + 0.5)), C0 = 4, C1 = 6, xc0 = xs[C0] - paso / 2, xc1 = xs[C1] + paso / 2, xc = (xc0 + xc1) / 2, wc = xc1 - xc0, sale = 0.7, zs = [-4.5, -1.5, 1.5, 4.5];
  g.add(piedra(K, L, alto, D, 0, alto / 2, 0, { tono: 'arenisca', esc }));
  g.add(piedra(K, wc, alto, sale, xc, alto / 2, zf + sale / 2, { tono: 'crema', esc }));
  g.add(piedra(K, L + 0.24, 0.8, D + 0.24, 0, 0.4, 0, { tono: 'parda', esc, gr: 0.002 }));
  g.add(piedra(K, L + 0.6, 0.5, D + 0.6, 0, alto - 0.22, 0, { tono: 'crema', esc, gr: 0.002 }));
  g.add(piedra(K, wc + 0.6, 0.5, sale + 0.3, xc, alto - 0.22, zf + sale / 2 + 0.15, { tono: 'crema', esc, gr: 0.002 }));
  [hB, hB + h1].forEach(y => { pon(g, caja(K, r2(M(L + 0.12)), r2(M(0.22)), r2(M(0.16)), NL.areniscaL, O(0.0012)), 0, M(y - 0.05), M(zf + 0.08)); pon(g, caja(K, r2(M(0.16)), r2(M(0.22)), r2(M(D + 0.12)), NL.areniscaL, O(0.0012)), M(xf + 0.08), M(y - 0.05), 0); pon(g, caja(K, r2(M(wc + 0.12)), r2(M(0.22)), r2(M(0.16)), NL.areniscaL, O(0.0012)), M(xc), M(y - 0.05), M(zf + sale + 0.08)); });
  const hfr = 3.0, sh = new THREE.Shape(); sh.moveTo(-M(wc / 2 + 0.3), 0); sh.lineTo(M(wc / 2 + 0.3), 0); sh.lineTo(0, M(hfr)); sh.closePath();
  const fr = K.malla(propia(new THREE.ExtrudeGeometry(sh, { depth: M(0.9), bevelEnabled: false })), NL.areniscaL, O(0.002)); fr.position.set(M(xc), M(alto), M(zf + sale - 0.75)); g.add(fr);
  const ocu = K.malla(K.cilindro(r2(M(0.55)), r2(M(0.55)), r2(M(0.1)), 14), NL.vidrio, O(0.0012)); ocu.rotation.x = PI / 2; ocu.position.set(M(xc), M(alto + 1.05), M(zf + sale + 0.17)); g.add(ocu);
  const pisos = [{ y: 1.05, h: 2.0 }, { y: hB + 0.55, h: 2.7 }, { y: hB + h1 + 0.5, h: 1.75 }];
  let secreto = null;
  pisos.forEach(({ y, h }, p) => {
    xs.forEach((x, i) => { if (p === 0 && i === 5) return; enCara(g, ventanaGuillotina(K, 1.2, h, { esc }), 'z', 1, i >= C0 && i <= C1 ? zf + sale : zf, x, y, esc); });
    zs.forEach(z => { enCara(g, ventanaGuillotina(K, 1.2, h, { esc }), 'x', 1, xf, z, y, esc); if (p === 2 && z === 4.5) secreto = { x: M(xf + 0.1), y: M(y + h / 2), z: M(z), w: M(1.2), h: M(h) }; });
  });
  const vs = K.malla(K.caja(0.004, r2(secreto.h * 0.92), r2(secreto.w * 0.85)), NL.vidrio, { sinTinta: true }); vs.position.set(secreto.x, secreto.y, secreto.z); vs.userData.vivo = true; vs.userData.ventanaSecreto = true; vs.name = 'ventana-secreto'; g.add(vs);
  const xP = xs[5], zP = zf + sale;
  enCara(g, puertaNL(K, 1.8, 3.0, { esc, color: '#4c5a52' }), 'z', 1, zP, xP, 0.75, esc);
  for (let k = 0; k < 3; k++) g.add(piedra(K, 3.6 - k * 0.3, 0.25, 1.6 - k * 0.45, xP, 0.125 + k * 0.25, zP + 0.8 - k * 0.22, { tono: 'crema', esc, gr: 0.0012 }));
  const t = techoPizarra(K, L, D, 4.4, { esc, vuelo: 0.4 }); t.position.y = M(alto); g.add(t);
  [[-11, -1.4], [-4.5, 1.6], [6.5, 1.6], [12, -1.4]].forEach(([x, z]) => { const y0 = alto + 4.4 * (1 - Math.abs(z) / (D / 2)) - 0.6; g.add(piedra(K, 0.9, 2.6, 1.8, x, y0 + 1.3, z, { tono: 'parda', esc, gr: 0.0015 })); });
  g.userData.secreto = [secreto.x, secreto.y, secreto.z]; g.userData.puerta = [M(xP), M(zP + 2.2)];
  return g;
}

/* ---------- las casas, a la vara (10 m por baldosa) ---------- */
/* el techo a dos aguas de pizarra (la cumbrera a lo largo de x) con sus hastiales de piedra; W, D, H en m; base en y = 0 */
export function techo2(K, W, D, H, { vuelo = 0.35 } = {}) {
  const M = MH, g = new THREE.Group(), a = M(W / 2 + 0.2), w = M(W / 2), b = M(D / 2 + vuelo), d = M(D / 2), Hh = M(H), y0 = -M(vuelo) * (H / (D / 2)), s = PIZ_M / EH;
  g.add(K.malla(poligonos([[[-a, y0, b], [a, y0, b], [a, Hh, 0], [-a, Hh, 0]], [[a, y0, -b], [-a, y0, -b], [-a, Hh, 0], [a, Hh, 0]], [[-a, y0, -b], [a, y0, -b], [a, y0, b], [-a, y0, b]]], s), matPizarra(K), O(0.0015)));
  g.add(K.malla(poligonos([[[w, 0, d], [w, 0, -d], [w, Hh * 0.97, 0]], [[-w, 0, -d], [-w, 0, d], [-w, Hh * 0.97, 0]]], s), NL.parda, O(0.0012)));
  pon(g, caja(K, r2(2 * a), r2(M(0.22)), r2(M(0.36)), NL.plomo, O(0.001)), 0, Hh + M(0.03), 0);
  return g;
}
export function chimeneaH(K, g, x, y, z, n = 2, sem = 1) {
  g.add(piedra(K, 1.6, 1.5, 0.9, x, y + 0.75, z, { tono: 'parda', esc: EH, gr: 0.0012 }));
  for (let i = 0; i < n; i++) pon(g, K.malla(K.cilindro(r2(MH(0.14)), r2(MH(0.17)), r2(MH(0.5)), 6), ['#a9603f', '#b8714c'][(i + sem) % 2], { sinTinta: true }), MH(x + (i - (n - 1) / 2) * 0.55), MH(y + 1.75), MH(z));
}
/* una casa de Caithness Row: tres vanos, tres pisos, la puerta al medio con su peldaño, el techo a dos aguas y la chimenea */
export function casaHilera(K, sem = 1) {
  const g = new THREE.Group(), W = 8.4, D = 8.4, hB = 3.0, hP = 2.7, alto = hB + hP * 2, xs = [-2.8, 0, 2.8];
  g.add(piedra(K, W, alto, D, 0, alto / 2, 0, { tono: 'parda', esc: EH, gr: 0.002 }));
  g.add(piedra(K, W + 0.16, 0.6, D + 0.16, 0, 0.3, 0, { tono: 'parda', esc: EH, gr: 0.0012 }));
  g.add(piedra(K, W + 0.24, 0.26, D + 0.3, 0, alto - 0.13, 0, { tono: 'crema', esc: EH, gr: 0.001 }));
  const colP = ['maderaD', '#5b4634', NL.verdeR, 'madera', NL.azulD][sem % 5];
  xs.forEach((x, j) => [0, 1, 2].forEach(p => {
    if (p === 0 && j === 1) { enCara(g, puertaNL(K, 1.25, 2.5, { esc: EH, color: colP }), 'z', 1, D / 2, x, 0.05, EH); g.add(piedra(K, 1.7, 0.2, 0.6, x, 0.1, D / 2 + 0.3, { tono: 'crema', esc: EH, gr: 0.0008 })); return; }
    enCara(g, ventanaGuillotina(K, 1.0, p === 2 ? 1.2 : 1.4, { esc: EH }), 'z', 1, D / 2, x, p === 0 ? 0.9 : hB + (p - 1) * hP + 0.7, EH);
  }));
  const te = techo2(K, W, D, 3.5); te.position.y = MH(alto); g.add(te);
  chimeneaH(K, g, W / 2 - 0.9, alto + 2.6, 0, 2 + (sem % 2), sem);
  return g;
}
/* la Counting House (1810-16): dos pisos, tres vanos, la puerta verde bajo su abanico de vidrio, el techo a cuatro aguas */
export function countingHouse(K) {
  const g = new THREE.Group(), W = 10.8, D = 9, A = 6.2;
  g.add(piedra(K, W, A, D, 0, A / 2, 0, { tono: 'arenisca', esc: EH, gr: 0.002 }));
  g.add(piedra(K, W + 0.16, 0.6, D + 0.16, 0, 0.3, 0, { tono: 'parda', esc: EH, gr: 0.0012 }));
  g.add(piedra(K, W + 0.3, 0.3, D + 0.3, 0, A - 0.15, 0, { tono: 'crema', esc: EH, gr: 0.001 }));
  enCara(g, puertaNL(K, 1.3, 2.5, { esc: EH, color: NL.verdeR }), 'z', 1, D / 2, 0, 0.05, EH);
  const ab = K.malla(propia(new THREE.CylinderGeometry(MH(0.8), MH(0.8), MH(0.1), 12, 1, false, -PI / 2, PI)), NL.vidrio, O(0.0008)); ab.rotation.x = PI / 2; ab.position.set(0, MH(2.7), MH(D / 2 + 0.06)); g.add(ab);
  [-3.4, 3.4].forEach(x => enCara(g, ventanaGuillotina(K, 1.1, 1.6, { esc: EH }), 'z', 1, D / 2, x, 0.85, EH));
  [-3.4, 0, 3.4].forEach(x => enCara(g, ventanaGuillotina(K, 1.1, 1.6, { esc: EH }), 'z', 1, D / 2, x, 3.85, EH));
  [-2.2, 2.2].forEach(z => [0.85, 3.85].forEach(y => enCara(g, ventanaGuillotina(K, 1.1, 1.6, { esc: EH }), 'x', 1, W / 2, z, y, EH)));
  const t = techoPizarra(K, W, D, 3.6, { esc: EH, vuelo: 0.35 }); t.position.y = MH(A); g.add(t);
  [-1, 1].forEach(s => chimeneaH(K, g, s * (W / 2 - 2.2), A + 1.4, 0, 2, 3 + s));
  return g;
}
/* la casa de Owen: dos pisos, cinco vanos, la puerta al centro con escalinata, el techo a cuatro aguas */
export function casaOwen(K) {
  const g = new THREE.Group(), W = 14, D = 9, A = 6.5;
  g.add(piedra(K, W, A, D, 0, A / 2, 0, { tono: 'crema', esc: EH, gr: 0.002 }));
  g.add(piedra(K, W + 0.16, 0.7, D + 0.16, 0, 0.35, 0, { tono: 'arenisca', esc: EH, gr: 0.0012 }));
  g.add(piedra(K, W + 0.3, 0.3, D + 0.3, 0, A - 0.15, 0, { tono: 'arenisca', esc: EH, gr: 0.001 }));
  enCara(g, puertaNL(K, 1.3, 2.5, { esc: EH, color: '#3b3a3a' }), 'z', 1, D / 2, 0, 0.75, EH);
  for (let i = 0; i < 3; i++) g.add(piedra(K, 2.6 - i * 0.4, 0.25, 0.5, 0, 0.125 + i * 0.25, D / 2 + 1.3 - i * 0.45, { tono: 'arenisca', esc: EH, gr: 0.0008 }));
  [-4.8, -2.4, 2.4, 4.8].forEach(x => enCara(g, ventanaGuillotina(K, 1.15, 1.75, { esc: EH }), 'z', 1, D / 2, x, 1.05, EH));
  [-4.8, -2.4, 0, 2.4, 4.8].forEach(x => enCara(g, ventanaGuillotina(K, 1.15, 1.65, { esc: EH }), 'z', 1, D / 2, x, 4.2, EH));
  [-2.2, 2.2].forEach(z => [1.05, 4.2].forEach(y => enCara(g, ventanaGuillotina(K, 1.15, 1.65, { esc: EH }), 'x', 1, W / 2, z, y, EH)));
  const t = techoPizarra(K, W, D, 3.8, { esc: EH, vuelo: 0.4 }); t.position.y = MH(A); g.add(t);
  [-1, 1].forEach(s => chimeneaH(K, g, s * (W / 2 - 2.6), A + 1.5, 0, 2, 5 + s));
  return g;
}
/* el huerto de coles y papas con su murete de piedra seca (w × d en baldosas, centrado; la entrada hacia +z) */
export function huerto(K, w, d, sem = 1) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), 0.01, r2(d)), '#8a6c4a', { sinTinta: true, sombra: false }), 0, 0.006, 0);
  const W = w * EH, Dd = d * EH, dique = (lw, ld, x, z) => g.add(piedra(K, lw, 0.85, ld, x, 0.42, z, { tono: 'parda', esc: EH, gr: 0.0008 }));
  dique(W, 0.45, 0, -Dd / 2); dique(0.45, Dd, -W / 2, 0); dique(0.45, Dd, W / 2, 0); dique(W / 2 - 0.8, 0.45, -W / 4 - 0.4, Dd / 2); dique(W / 2 - 0.8, 0.45, W / 4 + 0.4, Dd / 2);
  const geo = K.esfera(1, 0.5), o = new THREE.Object3D(), filas = Math.max(2, Math.floor((d - 0.12) / 0.075)), por = Math.max(2, Math.floor((w * 0.5 - 0.08) / 0.06));
  [['#4f7a5c', 0], ['#6a9469', 1]].forEach(([c, t]) => {
    const im = K.instancias(geo, c, filas * por, { grosor: 0.001 }); let n = 0;
    for (let f = 0; f < filas; f++) for (let k = 0; k < por; k++) { const r = 0.024 + h3(sem, f * 9 + k, t) * 0.012; o.position.set(-w / 2 + 0.07 + k * 0.06 + t * 0.02, r * 0.6, -d / 2 + 0.08 + f * 0.075); o.scale.set(r, r * 0.8, r); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
    im.count = n; im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  for (let f = 0; f < filas; f++) pon(g, K.malla(K.caja(r2(w * 0.4), 0.025, 0.035), f % 2 ? '#6f9a4f' : '#7fa85c', { sinTinta: true }), w * 0.22, 0.02, -d / 2 + 0.08 + f * 0.075);
  return g;
}
/* el jardín de Owen: el césped, el sendero de grava, el murete con su portón de pilares y los rosales (w × d en baldosas;
   el portón hacia +z) */
export function jardin(K, w, d) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), 0.008, r2(d)), '#a9c97f', { sinTinta: true, sombra: false }), 0, 0.005, 0);
  pon(g, K.malla(K.caja(0.16, 0.009, r2(d)), NL.grava, { sinTinta: true, sombra: false }), 0, 0.007, 0);
  const W = w * EH, Dd = d * EH;
  g.add(piedra(K, W / 2 - 1.2, 1.0, 0.45, -W / 4 - 0.6, 0.5, Dd / 2, { tono: 'parda', esc: EH, gr: 0.0008 })); g.add(piedra(K, W / 2 - 1.2, 1.0, 0.45, W / 4 + 0.6, 0.5, Dd / 2, { tono: 'parda', esc: EH, gr: 0.0008 }));
  [-1, 1].forEach(s => { g.add(piedra(K, 0.45, 1.0, Dd, s * W / 2, 0.5, 0, { tono: 'parda', esc: EH, gr: 0.0008 })); g.add(piedra(K, 0.7, 1.7, 0.7, s * 1.3, 0.85, Dd / 2, { tono: 'arenisca', esc: EH, gr: 0.0008 })); });
  for (let i = 0; i < 6; i++) { const x = (i % 3 - 1) * w * 0.3 + (i % 3 === 1 ? 0.18 : 0), z = (Math.floor(i / 3) - 0.5) * d * 0.45, ro = K.malla(K.esfera(1, 0.5), '#4f7a44', O(0.0008)); ro.scale.set(0.05, 0.045, 0.05); ro.position.set(x, 0.04, z); g.add(ro); pon(g, K.malla(K.esfera(0.012, 0.4), ['#c24a5a', '#e3b2b8', '#f2efe6'][i % 3], { sinTinta: true }), x, 0.08, z); }
  return g;
}

/* EL TABLERO DEL MONITOR SILENCIOSO (recurso del juego, no hecho documentado): un tablero de tablas sobre dos postes, con
   su alerito, a la entrada de la hilandería; colgados, los tacos de cuatro caras de Owen con la cara que toca a cada uno
   (negro, azul, amarillo, blanco). A la escala de la gente: alto como una persona, para que se vea y se toque */
export function tableroMonitor(K) {
  const g = new THREE.Group();
  [-1, 1].forEach(s => pon(g, caja(K, 0.05, 0.86, 0.05, NL.maderaD, O(0.0012)), s * 0.33, 0.43, 0));
  pon(g, K.malla(K.caja(0.74, 0.44, 0.035), matTablas(K, 0.74, 0.44, 'madera'), O(0.0015)), 0, 0.6, 0.01);
  pon(g, caja(K, 0.66, 0.05, 0.006, '#3f5a3e', { sinTinta: true }), 0, 0.775, 0.03);
  const al = caja(K, 0.86, 0.025, 0.2, NL.maderaD, O(0.0012)); al.position.set(0, 0.86, 0.02); al.rotation.x = 0.35; g.add(al);
  ['negro', 'azul', 'amarillo', 'blanco'].forEach((c, i) => { const m = monitorSilencioso(K, c, { esc: 8, tam: 1.15 }); m.position.set(-0.24 + i * 0.16, 0.72, 0.035); g.add(m); });
  for (let i = 0; i < 4; i++) pon(g, caja(K, 0.1, 0.03, 0.006, '#f1ead8', { sinTinta: true }), -0.24 + i * 0.16, 0.44, 0.03);   // las tarjetitas con los puestos
  return g;
}

/* el azud de piedra sobre Dundaff Linn: la cresta de sillares de A a B (baldosas), el agua que cae por encima, las rocas
   y la espuma al pie; arriba el agua queda en `arriba`, abajo en NIVEL */
export function azud(K, [ax, az], [bx, bz], arriba, { alto = 0.27 } = {}) {
  const g = new THREE.Group(), L = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax), cx = (ax + bx) / 2, cz = (az + bz) / 2;
  const cr = new THREE.Group(); cr.position.set(cx, 0, cz); cr.rotation.y = -ang; g.add(cr);
  cr.add(piedra(K, L * 8, 0.9, 2.2, 0, (arriba + 0.02) * 8 - 0.45, 0, { tono: 'parda', esc: 8, gr: 0.0015 }));
  const ca = caida(K, { esc: 8, ancho: L * 8 - 0.5, alto: (arriba - NIVEL) * 8 + 0.4, avance: 1.6, vel: 1.1 }); ca.position.set(0, arriba + 0.004, 0.13); cr.add(ca);
  for (let i = 0; i < 7; i++) { const r = roca(K, 1.0 + h3(i, 7) * 1.1, { esc: 8, semilla: i + 3, musgo: i % 2 === 0 }); r.position.set((i / 6 - 0.5) * L * 0.95, NIVEL - 0.02, 0.38 + h3(i, 9) * 0.25); cr.add(r); }
  for (let i = 0; i < 8; i++) { const e = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.002, sombra: false }); e.scale.set(0.16, 0.025, 0.1); e.position.set((h3(i, 4) - 0.5) * L * 0.9, NIVEL + 0.012, 0.45 + h3(i, 5) * 0.4); cr.add(e); }
  return g;
}
/* Corra Linn de telón: la cascada grande que cae de la peña (no a escala) en la franja de fuera del tablero */
export function corraLinn(K, C) {
  const g = new THREE.Group(), ca = caida(K, { esc: 8, ancho: C.ancho * 8, alto: (C.top - C.pie) * 8, avance: 2.6, vel: 0.75 });
  ca.position.set(C.x, C.top, C.z); ca.rotation.y = C.ry; g.add(ca);
  return g;
}

/* ---------- los rótulos y las anclas ---------- */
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
const TIPO_ANCLA = { saber: ['#f2b441', '#d69a2a', '#4a3216'], toca: ['#7fb0d8', '#4f7ea8', '#22384d'], secreto: ['#b79ae0', '#7a5ab0', '#3a2a5a'], algodon: [null, '#5f9a4e', '#2f4a26'] };
function ancla(K, texto, x, z, y, tipo = 'saber', { alto = 1.0, poste = true } = {}) {
  const g = new THREE.Group(), [cA, cB, cT] = TIPO_ANCLA[tipo];
  if (cA && poste) {
    const r = new THREE.Mesh(propia(new THREE.RingGeometry(0.3, 0.4, 36)), K.mat(cA, { side: THREE.DoubleSide })); r.rotation.x = -PI / 2; r.position.set(x, y + 0.03, z); g.add(r);
    const p = K.malla(K.cilindro(0.022, 0.022, 0.5, 6), cB, { grosor: 0.003 }); p.position.set(x, y + 0.25, z); g.add(p);
  }
  const l = rotulo(texto, { borde: cB, tinta: cT }); l.position.set(x, y + alto, z); g.add(l);
  return g;
}
/* el contorno de las baldosas libres para la pieza de un saber (las tiras ámbar en el suelo) */
function parcela(K, cx, cz, w, d, ry, y) {
  const g = new THREE.Group(), m = K.mat('#e9b955'), t = 0.05;
  [[0, d / 2, w, t], [0, -d / 2, w, t], [w / 2, 0, t, d], [-w / 2, 0, t, d]].forEach(([x, z, a, b]) => { const o = new THREE.Mesh(propia(new THREE.PlaneGeometry(a, b)), m); o.rotation.x = -PI / 2; o.position.set(x, 0.012, z); g.add(o); });
  for (let i = 0; i < 2; i++) { const o = new THREE.Mesh(propia(new THREE.PlaneGeometry(w - 0.1, d - 0.1)), K.mat('#f3dfa6', { transparent: true, opacity: 0.35, depthWrite: false })); o.rotation.x = -PI / 2; o.position.y = 0.01; if (!i) g.add(o); }
  g.position.set(cx, y, cz); g.rotation.y = ry; return g;
}

/* ============================================================
   EL SUELO: la malla de alturas del tablero y su franja de telón, el agua parda, la losa
   ============================================================ */
export const D0 = -1;   // las franjas de telón llegan hasta x = -1 y z = -1
export const FONDO = ['#6a5034', '#5c4128', '#735737'], ORILLA = ['#cbbf9f', '#bfb291', '#d6cbad', '#b7a888'], ROCA = ['#a5846b', '#927460', '#b6977b', '#826757', '#bea286'];
const BOSQUE = ['#86a862', '#7f9f5b', '#8cad66', '#7a9a58'], MURO = ['#c4a272', '#b08c5e', '#c9a87a', '#bc9a6a'], LEJOS = new THREE.Color('#b9c7c4');
export function alturaDe(T) {
  return (x, z) => {
    let h = T.alt0(x, z);
    if (T.rio && !(T.sinRio && T.sinRio(x, z))) { const d = rioEn(T.rio, x, z); if (d < 0) h = Math.min(h, NIVEL - 0.04 - 0.2 * ss(-d / 0.5)); else if (d < T.orilla) h = Math.min(h, lerp(NIVEL + 0.03, h, ss(d / T.orilla))); }
    if (T.arriba && h < T.arriba.nivel - 0.04 && enPoli(T.arriba.poli, x, z)) h = Math.max(h, NIVEL + 0.08);
    for (const P of T.pozas || []) { const d = Math.hypot(x - P.x, z - P.z); if (d < P.r) h = Math.min(h, P.y - 0.06); else if (d < P.r + 0.35) h = Math.min(h, lerp(P.y + 0.02, h, ss((d - P.r) / 0.35))); }
    for (const H of T.huellas || []) { const [lx, lz] = H.m.loc(x, z); for (const R of H.rects) { const [a, b, c, d] = R.r; if (lx >= a && lx <= b && lz >= c && lz <= d) h = Math.min(h, R.h); } }
    return h;
  };
}
function tonoDe(T, alt) {
  return (x, z, h, pend) => {
    const v = Math.max(E0 - x, E0 - z, 0);
    const agua = T.nivelEn(x, z);
    if (h < agua - 0.004) C.set(veteado(FONDO, x, z, 4));
    else if (T.roca && T.roca(x, z, h, pend)) C.set(ROCA[Math.abs(Math.floor(h * 3)) % 3]);
    else if (h < agua + 0.08 || (T.rio && rioEn(T.rio, x, z) < 0.18)) C.set(veteado(ORILLA, x, z, 5));
    else if (T.muro && T.muro(x, z, h, pend)) C.set(MURO[Math.abs(Math.floor(h * 14)) % MURO.length]);
    else if (pend > 0.42) C.set(veteado(ROCA, x, z, 4)).lerp(new THREE.Color('#8a9a63'), 0.35);
    else if ((T.caminos || []).some(p => distPoli(p, x, z) < (p.ancho || 0.2))) C.set(veteado(TONOS_CALLE, x, z, 5));
    else if (T.bosque && T.bosque(x, z, h)) C.set(veteado(BOSQUE, x, z, 3));
    else C.set(veteado(TONOS_PRADO, x, z, 2.5));
    if (v > 0) C.lerp(LEJOS, ss(v / 3.2) * 0.4);
    return C;
  };
}
function suelo(K, alt, tono) {
  const RES = 6, s = 1 / RES, n = Math.round((E1 - D0) * RES), H = new Float32Array((n + 1) * (n + 1));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) H[i * (n + 1) + j] = alt(D0 + i * s, D0 + j * s);
  const pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x0 = D0 + i * s, z0 = D0 + j * s, x1 = x0 + s, z1 = z0 + s;
    const a = H[i * (n + 1) + j], b = H[i * (n + 1) + j + 1], e = H[(i + 1) * (n + 1) + j], f = H[(i + 1) * (n + 1) + j + 1];
    const gx = ((e + f) - (a + b)) / (2 * s), gz = ((b + f) - (a + e)) / (2 * s), pend = 1 - 1 / Math.sqrt(1 + gx * gx + gz * gz);
    c.copy(tono(x0 + s / 2, z0 + s / 2, (a + b + e + f) / 4, pend));
    for (const p of [[x0, a, z0], [x0, b, z1], [x1, e, z0], [x1, e, z0], [x0, b, z1], [x1, f, z1]]) { pos.push(...p); col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
}
/* el agua parda: un plano en un polígono (recortado al dominio) que corre en la dirección `flujo` */
export function aguaPoli(K, pts, y, flujo, vel = 0.04) {
  const P = recortar(pts, [D0, E1, D0, E1]); if (P.length < 3) return new THREE.Group();
  const sh = new THREE.Shape(); P.forEach(([x, z], i) => i ? sh.lineTo(x, -z) : sh.moveTo(x, -z));
  const geo = new THREE.ShapeGeometry(sh); geo.rotateX(-PI / 2);
  const uv = geo.getAttribute('uv'), p = geo.getAttribute('position'); for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.4, p.getZ(i) / 1.4);
  const tex = texTurba().clone(); tex.needsUpdate = true;
  const m = new THREE.Mesh(propia(geo), K.matMapa(tex)); m.position.y = y; m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => tex.offset.set(-flujo[0] * vel * t, flujo[1] * vel * t);
  return m;
}
/* la losa del diorama: el corte en los dos bordes que ve la cámara (con el agua parda donde la corta) y la base */
export function losa(K, alt, nivelEn) {
  const g = new THREE.Group();
  const pared = (fijo, eje) => {
    const pos = [], col = [], c = new THREE.Color(), paso = 0.125;
    const quad = (p0, p1, p2, p3, color) => { c.set(color); for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
    for (let u = D0; u < E1 - 1e-6; u += paso) {
      const u1 = u + paso, P = (uu, y) => eje === 'x' ? [fijo, y, uu] : [uu, y, fijo];
      const [xa, za, xb, zb] = eje === 'x' ? [fijo, u, fijo, u1] : [u, fijo, u1, fijo];
      const h0 = alt(xa, za), h1 = alt(xb, zb), n0 = nivelEn(xa, za);
      if (h0 < n0 || h1 < n0) quad(P(u, n0), P(u1, n0), P(u1, Math.min(n0, h1)), P(u, Math.min(n0, h0)), NL.turbaD);
      quad(P(u, h0), P(u1, h1), P(u1, Math.min(h1, -0.14)), P(u, Math.min(h0, -0.14)), h0 < n0 ? '#7b6a4c' : h0 > 0.05 ? '#a9b578' : '#d9c296');
      quad(P(u, Math.min(h0, -0.14)), P(u1, Math.min(h1, -0.14)), P(u1, -0.55), P(u, -0.55), PAL.corte1);
      quad(P(u, -0.55), P(u1, -0.55), P(u1, -1.0), P(u, -1.0), PAL.corte2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    return new THREE.Mesh(propia(geo), K.mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  };
  g.add(pared(E1, 'x'), pared(E1, 'z'));
  const w = E1 - D0, b = K.malla(K.caja(w, 0.5, w), PAL.corte2, { grosor: 0.03, sombra: false, recibe: false }); b.position.set(D0 + w / 2, -0.76, D0 + w / 2); g.add(b);
  return g;
}

/* ---------- la gente que camina: por una polilínea [[x, z, y?], ...], en bucle, apareciendo y desapareciendo ---------- */
function caminantes(K, ruta, lista, alt, { vel = 0.55, sep = 0.8, vuelta = false } = {}) {
  const g = new THREE.Group(), segs = []; let Lt = 0;
  for (let i = 0; i < ruta.length - 1; i++) { const [ax, az] = ruta[i], [bx, bz] = ruta[i + 1], l = Math.hypot(bx - ax, bz - az); segs.push({ a: ruta[i], b: ruta[i + 1], l, L0: Lt }); Lt += l; }
  const en = s => { for (const S of segs) if (s <= S.L0 + S.l) { const f = (s - S.L0) / S.l, x = lerp(S.a[0], S.b[0], f), z = lerp(S.a[1], S.b[1], f), ya = S.a[2] ?? null, yb = S.b[2] ?? null; return { x, z, y: ya !== null && yb !== null ? lerp(ya, yb, f) : Math.max(0, alt(x, z)), rot: Math.atan2(S.b[0] - S.a[0], S.b[1] - S.a[1]) }; } const S = segs[segs.length - 1]; return { x: S.b[0], z: S.b[1], y: Math.max(0, alt(S.b[0], S.b[1])), rot: 0 }; };
  const os = lista.map((op, i) => { const o = gente(K, 0, 0, 0, { pose: 'andar', ...op }); o.userData.d = i * sep; g.add(o); return o; });
  const mover = t => os.forEach(o => { const s = ((t * vel + o.userData.d) % Lt + Lt) % Lt, p = en(s), k = Math.max(0.001, Math.min(1, s / 0.5, (Lt - s) / 0.5)); o.position.set(p.x, p.y, p.z); o.rotation.y = p.rot; o.scale.setScalar(k); });
  mover(3); g.userData.animar = t => mover(3 + t);
  return g;
}
/* LA MARCHA: el maestro con su flauta y los niños de túnica blanca de dos en dos, dando la vuelta a un óvalo (en el marco
   de la explanada: centro, giro, semiejes) */
function marcha(K, cx, cz, ry, ax, az, y, n = 12) {
  const g = new THREE.Group(), fila = [], c = Math.cos(ry), s = Math.sin(ry), per = 2 * PI * Math.sqrt((ax * ax + az * az) / 2);
  const m = gente(K, 0, 0, 0, { tipo: 'maestro', pose: 'nlFlautaAndar' }); m.userData.paso = 0; m.userData.lado = 0; conFlauta(K, m); g.add(m); fila.push(m);
  for (let i = 0; i < n; i++) { const o = gente(K, 0, 0, 0, { tipo: i % 3 === 1 ? 'ninaEscuela' : 'ninoEscuela', semilla: 30 + i, pose: 'andar' }); o.userData.paso = 0.75 + Math.floor(i / 2) * 0.5; o.userData.lado = i % 2 ? 0.17 : -0.17; g.add(o); fila.push(o); }
  const mover = t => fila.forEach(o => {
    const ph = (t * 0.42 - o.userData.paso) / per * 2 * PI, lx = ax * Math.cos(ph), lz = az * Math.sin(ph), tx = -ax * Math.sin(ph), tz = az * Math.cos(ph), tl = Math.hypot(tx, tz);
    const nx = tz / tl, nz = -tx / tl, px = lx + nx * o.userData.lado, pz = lz + nz * o.userData.lado;
    o.position.set(cx + px * c + pz * s, y, cz - px * s + pz * c); o.rotation.y = Math.atan2(tx, tz) + ry;
  });
  mover(5); g.userData.animar = t => mover(5 + t);
  return g;
}


/* ============================================================
   LAS TRES COMPOSICIONES
   Cada una declara dónde va la fila de los molinos y cómo se aprieta (fila), su suelo (suelo: el relieve, el río, el agua
   de arriba del azud, Corra Linn, los caminos) y arma lo demás (arma) en coordenadas de baldosa del tablero.
   ============================================================ */
const MOTOR_COMUN = 'New Lanark no tiene motor todavía: su 09n declararía MOLINOS (las cuatro huellas, que no se caminan; tocar cualquiera abre el molino como maqueta, la opción C de la fila 1), la PUERTA de la hilandería (adonde caminan los que el modal #jornada manda a hilar), la COMPUERTA, el INSTITUTE con su puerta y la EXPLANADA (el suelo de la marcha), la VENTANA ALTA del secreto, la COUNTING HOUSE, la CASA DE OWEN, el MONITOR, las ANCLAS de los seis saberes, los HOGARES (las casas de Caithness Row) y las LUCES del algodón (el patio de los molinos, en la función libre(x, y) de LUMBRE); el Clyde y el canal, con enAgua por distancia, como el Nilo.';
const sumar = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const ARBOLES = ['roble', 'fresno', 'haya', 'roble', 'abedul'];

export const TABLEROS = {
  /* A · LA ESCUELA AL FRENTE: la fila apretada al fondo contra el Clyde (el canal del lado de la aldea, mirando a la
     cámara); el Institute y su explanada al medio y adelante; Caithness Row a la izquierda, contra la ladera */
  escuela: {
    nombre: 'La escuela al frente: la fila apretada contra el Clyde',
    resuelve: 'Aprieta la fila: cada molino conserva su alto, su fondo de 12 m, sus pisos (el 3, seis), sus tres ruedas y su frontón, pero lleva menos vanos (9, 8, 9 y 7 en vez de 15, 13, 15 y 12) y los huecos bajan a 2,4 m: la fila mide 108 m, 13,5 baldosas, y cabe entera a lo largo del borde del fondo.',
    fila: F => ({ vanos: [9, 8, 9, 7], hueco: 2.4, marco: total => marco(3.75 + total / 16, 3.9, 0),
      toma: total => ({ x: -total / 2 - 4.1, w: 4.2, z0: -13.5, z1: LADE.z0, zc: 5.4 }), quay: 'atras', puerta: 'hueco23',
      ladeX1: (m) => m.loc(17.65, 5)[0], patioX: (m, toma) => [toma.x - 4.6, m.loc(17.8, 5)[0]] }),
    suelo: () => ({
      rio: suave([[0.25, 0.92], [2.0, 0.92], [4.5, 1.0], [9, 1.05], [13.5, 0.95], [18.8, 1.1]], [1.1, 1.65, 1.85, 2.0, 2.0, 2.1]), orilla: 0.3, flujo: [1, 0],
      sinRio: (x, z) => x < 0.2,
      arriba: { poli: [[0.1, -0.7], [2.08, -0.7], [2.55, 2.5], [0.1, 2.5]], nivel: NIVEL + 0.24 },
      corra: { x: 0.14, z: 0.92, ry: PI / 2, top: 1.72, pie: NIVEL + 0.24, ancho: 0.95 },
      azud: [[2.08, 0.06], [2.52, 1.82]],
      alt0: (x, z) => {
        let h = 0.95 * ss((3.95 - x) / 1.9) * ss((z - 5.2) / 1.4);                                   // la ladera del borde izquierdo
        if (x < E0) h = Math.max(h, (0.95 + 1.0 * ss((E0 - x) / 2.6)) * ss((z - 2.7) / 2.2));
        h = Math.max(h, 0.6 * ss((0.05 - z) / 1.05));                                               // la otra orilla del desfiladero
        if (x < 0.16 && z < 3) h = Math.max(h, 1.72 + 0.3 * ss((0.16 - x) / 1.0) + 0.06 * Math.sin(z * 4));   // la peña de Corra Linn
        const dl = x - 0.16, db = Math.abs(z - 0.92);
        if (dl >= 0 && dl < 1.6 && db > 0.42 + dl * 0.2 && z < 2.7) h = Math.max(h, 1.72 * ss(1 - dl / 1.7));
        return h;
      },
      roca: (x, z, h, pend) => pend > 0.3 && h > NIVEL + 0.06 && x < 1.3 && z < 2.9,
      bosque: (x, z, h) => h > 0.16,
      caminos: [[[3.0, 6.3], [18.2, 6.3]], [[5.4, 6.5], [5.55, 8.5], [5.55, 11], [5.7, 14], [6.3, 18.2]], [[10.42, 13.8], [10.5, 16], [11.0, 18.2]], [[13.1, 6.5], [13.4, 9.5], [13.8, 12.5], [14.5, 14.5], [16.8, 15.6], [18.2, 15.9]]],
    }),
    arma(K, X) {
      const { P, A, arbol, bosque, poner, alt } = X;
      // el Institute, su explanada, el muro bajo con el portón y la marcha
      const I = poner(instituteNL(K), 10.2, 9.9, 0); X.ins = I;
      X.explanada(7.75, 12.65, 10.95, 13.7, 0, 10.2);
      X.gente.add(marcha(K, 10.2, 12.3, 0, 1.75, 0.8, 0));
      // Caithness Row en curva (de la Counting House, junto a la calle, hacia adelante), los huertos y la ladera
      const cai = X.arco(14.5, 12.0, 10.0, -1.19, [['ch', 1.08], ...[0, 1, 2, 3, 4].map(i => ['casa', 0.84])]);
      X.huerto(6.55, 9.75, 1.25, 0.95, 1); X.huerto(6.55, 11.05, 1.25, 1.1, 2); X.huerto(6.6, 12.5, 1.2, 1.0, 3);
      // la casa de Owen con su jardín, al otro lado de la explanada
      const ow = poner(casaOwen(K), 15.6, 9.35, 0); X.jardin(15.6, 10.75, 1.7, 1.25);
      bosque(150, (x, z) => (x < 3.75 && z > 5.9) || z < -0.15 || (x < 1.9 && z > 2.2), 1, 0.3);
      [[12.8, 14.8, 'haya', 1.6], [17.2, 12.6, 'roble', 1.7], [8.9, 16.9, 'fresno', 1.4], [13.7, 17.3, 'abedul', 1.2], [17.3, 17.4, 'roble', 1.5], [3.6, 17.3, 'haya', 1.6], [7.6, 14.3, 'abedul', 1.15]].forEach(([x, z, t, s], i) => arbol(x, z, t, s, 70 + i));
      // la gente: los que van a hilar por la calle y la pasarela; la paga en la Counting House; Owen en su puerta
      const en = X.entrada, mon = [en[0] + 0.62, 6.08];
      X.monitor(mon[0], mon[1], 0);
      X.gente.add(caminantes(K, [[5.5, 15.4], [5.55, 11], [5.45, 7.4], [6.2, 6.3], [en[0], 6.3], [en[0], 5.75, 0.058], [en[0], 4.75, 0.058], [en[0], 4.2, 0.005]], [{ tipo: 'nino', semilla: 2 }, { tipo: 'obrera', semilla: 4 }, { tipo: 'nina', semilla: 3 }, { tipo: 'obrero', semilla: 1 }, { tipo: 'nino', semilla: 5 }, { tipo: 'nina', semilla: 6 }], alt, { vel: 0.5, sep: 1.6 }));
      P(mon[0] + 0.32, mon[1] + 0.42, -2.6, { tipo: 'encargado', semilla: 3, pose: 'senal' }); P(mon[0] - 0.35, mon[1] + 0.5, 2.7, { tipo: 'nina', semilla: 8, pose: 'quieto' });
      const chF = cai.ch.frente; P(chF[0] + 0.15, chF[1] - 0.25, cai.ch.ry + 0.3, { tipo: 'encargado', semilla: 4, pose: 'leer' });
      [['obrero', 11], ['obrera', 12], ['obrero', 13]].forEach(([tipo, s], i) => P(chF[0] + 0.55 + i * 0.38, chF[1] + 0.1 + i * 0.22, -1.9, { tipo, semilla: s, pose: 'quieto' }));
      P(15.25, 10.05, 0.3, { tipo: 'owen', pose: 'narrar' }); P(15.85, 10.1, -0.4, { tipo: 'obrera', semilla: 20, pose: 'quieto', vestir: { cofia: false, sombrero: 'capota' }, colorRopa: '#6d4f6a' });
      P(X.compuerta[0] + 0.5, X.compuerta[1] + 0.45, -2.4, { tipo: 'obrero', semilla: 7, pose: 'pertiga' });
      P(8.3, 14.3, 2.6, { tipo: 'obrera', semilla: 22, pose: 'quieto' }); P(8.75, 14.45, -2.8, { tipo: 'visitante', pose: 'quieto' });
      // las anclas
      const pz = { 3: [5.7, 16.15, 1.4, 1.15], 5: [15.1, 13.2, 1.5, 1.1], 6: [15.6, 16.5, 1.5, 1.2] };
      return { ow, cai, pz, mon, rutas: 'los que van a hilar bajan por el camino de Caithness Row (x ≈ 5,5), siguen la calle del canal (z ≈ 6,3) y cruzan la pasarela; la marcha da la vuelta a la explanada; Owen sale de su puerta a la explanada por el sendero de (13, 6,5) a (16,8, 15,6)' };
    },
    nota: 'La más fiel a la aldea: todo en la misma orilla, como era (el río, los molinos, la calle, las hileras y la ladera), y el Institute donde se lo ve primero. Lo movido: el canal corre del lado de la aldea y no del río (las referencias no lo confirman; el agua tiene que llegar más alta que el río, y así las ruedas miran a la cámara), la casa de Owen pasa al otro lado de la explanada y la ladera, al borde izquierdo. El costo: los molinos pierden un tercio de su largo y el Clyde queda casi todo detrás de ellos; se lo ve en la esquina del azud y en el corte.',
    texto: 'La escuela manda: el Institute con su explanada ocupa el medio y adelante, y los niños de túnica blanca dan la vuelta detrás de la flauta. Al fondo, contra el Clyde, los cuatro molinos apretados en línea con sus doce ruedas y el canal a la vista; en la esquina, el azud sobre Dundaff Linn y la compuerta. A la izquierda, Caithness Row en curva con la Counting House, sus huertos y la ladera de robles; a la derecha, la casa de Owen con su jardín. Corra Linn cae de telón en la esquina del fondo.',
  },
  /* B · LA FÁBRICA AL FRENTE: los cuatro molinos de frente a la cámara en la diagonal larga, el Clyde al pie; la aldea
     sube detrás en dos terrazas */
  fabrica: {
    nombre: 'La fábrica al frente: la diagonal larga y la aldea en terrazas',
    resuelve: 'La diagonal larga: la fila va de esquina a esquina (la diagonal del tablero mide 22,6 baldosas), con los molinos 1 y 3 enteros (15 vanos, 46 m, lo firme); solo se recortan los huecos (1 m) y los largos estimados del 2 y del 4 (11 y 8 vanos). Mide 153 m, 19 baldosas, de frente a la cámara.',
    fila: F => ({ vanos: [15, 11, 15, 8], hueco: 1, marco: () => marco(10.07, 10.17, PI / 4),
      toma: total => { const r0 = -total / 2 + 23 - 46 / 3; return { x: r0 - 2.2, w: 4.2, z0: LADE.z1, z1: 15.6, zc: 15.0 }; },
      ladeX1: (m, D) => D[3].ruedas[2] + 2.9, patioX: (m, toma, D) => [D[0].x0, D[3].x1] }),
    suelo: (m) => {
      const S = (x, z) => x + z, U = (x, z) => (x - z) * Math.SQRT1_2;
      const R = suave([-150, -100, -50, 0, 50, 100, 150].map((lx, i) => m.tab(lx, [26.4, 26.6, 26.8, 26.4, 26.2, 26.6, 27.0][i])), [3.3, 3.3, 3.35, 3.3, 3.25, 3.35, 3.4]);
      const rampa = (x, z) => Math.abs(U(x, z) + 1.25) < 0.4;
      return {
        rio: R, orilla: 0.25, flujo: [0.7, -0.7],
        arriba: { poli: [m.tab(-68, 16.6), m.tab(-40, 38.6), m.tab(-40, 75), m.tab(-140, 75), m.tab(-140, 16.6)], nivel: NIVEL + 0.22 },
        azud: [m.tab(-68, 16.9), m.tab(-40, 38.6)],
        corra: { x: 0.56, z: 0.56, ry: PI / 4, top: 3.55, pie: 2.7, ancho: 0.9 },
        pozas: [{ x: 1.0, z: 1.0, r: 0.42, y: 2.7 }],
        alt0: (x, z) => {
          const s = S(x, z);
          let h = 0;
          if (s < 16.5) h = 1.5 * ss((16.5 - s) / 0.45);
          if (rampa(x, z) && s < 16.9 && s > 13.6) h = 1.5 * ss((16.9 - s) / 2.9);
          if (s < 9.35) h = 1.5 + 0.9 * ss((9.35 - s) / 0.45);
          if (s < 5.6) h = 2.4 + 0.15 * (5.6 - s) + 0.06 * Math.sin(x * 2.3) * Math.cos(z * 1.9);
          if (s < 1.2) h = Math.max(h, 3.55 + 0.15 * ss((1.2 - s) / 1.5));
          return h;
        },
        muro: (x, z, h, pend) => pend > 0.35 && ((S(x, z) > 15.9 && S(x, z) < 16.8) || (S(x, z) > 8.7 && S(x, z) < 9.5)) && !rampa(x, z),
        roca: (x, z, h, pend) => pend > 0.35 && S(x, z) < 2.4,
        bosque: (x, z, h) => S(x, z) < 5.7,
        caminos: [Object.assign([[6.45, 6.1], [7.05, 6.95], [8.4, 8.4]], { ancho: 0.24 }), [[4.95, 8.25], [6.1, 6.95]], [[3.6, 5.2], [5.0, 4.4]]],
      };
    },
    arma(K, X) {
      const { P, A, arbol, bosque, poner, alt } = X, q = PI / 4, en = (u, n) => [10 + (u + n) * Math.SQRT1_2, 10 + (n - u) * Math.SQRT1_2];
      // terraza 1: el Institute con su explanada y la marcha (a la derecha); Caithness Row en curva (a la izquierda)
      const ic = en(1.35, -6.6), I = poner(instituteNL(K), ic[0], ic[1], q); X.ins = I;
      const ec = en(1.35, -4.85); X.explanada(-1.95, 1.95, -0.85, 0.85, q, null, ec, 1.5);
      X.gente.add(marcha(K, ec[0], ec[1], q, 1.4, 0.55, 1.5));
      const cai = X.lista([['ch', en(-2.45, -4.35), q + 0.05], ['casa', en(-3.45, -4.45), q + 0.12], ['casa', en(-4.3, -4.62), q + 0.2], ['casa', en(-5.1, -4.92), q + 0.3]], 1.5);
      [[-3.6, -5.6, 1.1, 0.75], [-2.3, -5.75, 1.0, 0.7]].forEach(([u, n, w, d], i) => { const c = en(u, n), h = huerto(K, w, d, i + 1); h.position.set(c[0], 1.5, c[1]); h.rotation.y = q + 0.25; X.quieto.add(h); });
      // terraza 2: la casa de Owen con su jardín, bajo el bosque
      const oc = en(-1.3, -9.1), ow = poner(casaOwen(K), oc[0], oc[1], q, 2.4); const jc = en(-1.3, -8.22); X.jardin(jc[0], jc[1], 1.5, 0.55, q, 2.4);
      bosque(130, (x, z) => x + z < 5.4 && Math.hypot(x - 1.0, z - 1.0) > 0.8 && x + z > 1.4 || x + z < 0.9, 2, 0.6);
      // los muros de contención de las dos terrazas (con el hueco de la rampa)
      const muroT = (c, y0, y1, grosorS, gap) => {
        const xa = Math.max(D0 + 0.1, c - 17.85), xb = Math.min(17.85, c - D0 - 0.1), ua = (2 * xa - c) * Math.SQRT1_2 + 0.25, ub = (2 * xb - c) * Math.SQRT1_2 - 0.25, nn = (c - 20) * Math.SQRT1_2;
        const tramos = gap ? [[ua, gap[0]], [gap[1], ub]] : [[ua, ub]];
        tramos.forEach(([a, b]) => { if (b - a < 0.1) return; const w = new THREE.Group(), cc = en((a + b) / 2, nn); w.position.set(cc[0], 0, cc[1]); w.rotation.y = q; w.add(piedra(K, (b - a) * 8, (y1 - y0) * 8, grosorS * Math.SQRT1_2 * 8, 0, (y0 + y1) * 4, 0, { tono: 'parda', esc: 8, gr: 0.002 })); w.add(piedra(K, (b - a) * 8, 0.35, grosorS * Math.SQRT1_2 * 8 + 0.4, 0, y1 * 8 + 0.1, 0, { tono: 'crema', esc: 8, gr: 0.0015 })); X.quieto.add(w); });
      };
      muroT(16.3, -0.05, 1.5, 0.5, [-1.7, -0.8]); muroT(9.13, 1.45, 2.4, 0.48, null);
      [[en(4.6, -5.9), 'haya', 1.5], [en(-0.4, -7.7), 'abedul', 1.15], [en(3.2, -8.0), 'roble', 1.5], [en(-6.4, -3.9), 'roble', 1.4]].forEach(([[x, z], t, s], i) => arbol(x, z, t, s, 80 + i));
      // la otra orilla: el prado bajo y los alisos (el frente; sin casas, que taparían los molinos)
      [[11.6, 17.4, 'aliso', 1.0], [15.3, 14.6, 'aliso', 1.05], [17.4, 11.6, 'abedul', 0.95], [13.6, 16.8, 'abedul', 0.85], [16.6, 15.9, 'aliso', 0.9]].forEach(([x, z, t, s], i) => arbol(x, z, t, s, 90 + i));
      // el monitor en lo alto de la rampa, donde la calle baja a los molinos; la gente que baja a hilar
      const mon = en(-1.8, -3.75); X.monitor(mon[0], mon[1], q, 1.5);
      const r1 = en(-1.25, -4.4), r2_ = en(-1.25, -3.6), r3 = en(-1.25, -2.4), r4 = en(0.5, -1.75);
      X.gente.add(caminantes(K, [en(-4.4, -4.1), en(-2.0, -4.05), r1, r2_, r3, r4], [{ tipo: 'nino', semilla: 2 }, { tipo: 'obrera', semilla: 4 }, { tipo: 'nina', semilla: 3 }, { tipo: 'obrero', semilla: 1 }, { tipo: 'nina', semilla: 6 }], alt, { vel: 0.45, sep: 1.5 }));
      const mo2 = en(-1.45, -3.6); P(mo2[0], mo2[1], q + PI + 0.4, { tipo: 'encargado', semilla: 3, pose: 'senal' }, 1.5);
      const chF = cai.ch.frente; [['obrero', 11], ['obrera', 12], ['obrero', 13]].forEach(([tipo, s], i) => { const p = sumar(chF, [0.55 + i * 0.3, 0.35 + i * 0.1]); P(p[0], p[1], q + PI - 0.4, { tipo, semilla: s, pose: 'quieto' }, 1.5); });
      const owp = en(-1.3, -8.15); P(owp[0] - 0.25, owp[1] + 0.05, q, { tipo: 'owen', pose: 'narrar' }, 2.4); P(owp[0] + 0.15, owp[1] - 0.25, q - 0.3, { tipo: 'obrera', semilla: 20, pose: 'quieto', vestir: { cofia: false, sombrero: 'capota' }, colorRopa: '#6d4f6a' }, 2.4);
      P(X.compuerta[0] + 0.45, X.compuerta[1] - 0.45, -0.9, { tipo: 'obrero', semilla: 7, pose: 'pertiga' });
      const pz = { 3: [...en(0.95, -8.85), 1.15, 0.95], 5: [...en(4.45, -5.0), 1.0, 1.2] };
      return { ow, cai, pz, mon, ry: q, altoMon: 1.95, altoCh: 1.05, rutas: 'los que van a hilar salen de Caithness Row por la terraza, pasan junto al monitor y bajan por la rampa del muro (de (5,9, 7,7) a (7,6, 9,3)) a la calle de atrás de los molinos, donde queda la PUERTA de la hilandería, que no se ve; la marcha da la vuelta a la explanada de la terraza' };
    },
    nota: 'La que mejor sirve al héroe: los molinos de frente, como en un grabado, con las medidas firmes; las ruedas, el canal y el Clyde quedan al pie y a la vista, y la aldea se escalona como en el valle (la terraza estrecha y la ladera). Lo movido: los largos estimados del 2 y del 4, el muro de las terrazas, que el Institute quede más alto que la calle. El costo: detrás de unos molinos de 3 baldosas no se ve nada a menos de 5, así que la calle y la puerta de la hilandería quedan ocultas, la aldea se aprieta en la esquina del fondo y solo caben dos parcelas libres a la vista (la Ley de Fábricas iría como cartel en el monitor). Corra Linn no puede ir río arriba, que aquí es el corte del frente: queda de telón detrás de la ladera.',
    texto: 'La fábrica manda: los cuatro molinos de frente a la cámara, de esquina a esquina, con sus doce ruedas en los fosos, el canal y el Clyde pardo al pie, y el azud largo con la compuerta a la cabeza. Detrás, la aldea sube por la ladera en dos terrazas: el Institute con su explanada y su marcha, Caithness Row en curva con la Counting House, el monitor en lo alto de la rampa y arriba la casa de Owen, bajo el bosque. Corra Linn, de telón, en la esquina del fondo.',
  },
  /* C · EL RÍO EN DIAGONAL: el Clyde baja de Corra Linn y cruza el tablero; los molinos lo siguen en la orilla del fondo, la
     escuela y las hileras quedan en la de adelante; la calle cruza el río por un puente hasta la puerta de la hilandería */
  calle: {
    nombre: 'El río en diagonal: la fábrica de un lado, la escuela del otro',
    resuelve: 'Tuerce la fila: los molinos siguen al río, girados 30° (como la Thièle de Yverdon, el río cruza el tablero en diagonal), y se aprietan un cuarto (11, 10, 11 y 9 vanos; huecos de 1,5 m): la fila mide 130 m, 16 baldosas, y cabe con sus ruedas, su canal y su muelle.',
    fila: F => ({ vanos: [11, 10, 11, 9], hueco: 1.5, marco: () => marco(10.1, 7.5, -PI / 6), quay: 2.0,
      toma: total => { const r0 = -total / 2 + 11 * VANO / 2 - 11 * VANO / 3; return { x: r0 - 2.2, w: 4.2, z0: LADE.z1, z1: LADE.z1 + 2.0, zc: 15.0 }; },
      puerta: 'm2', puente: 38.8 }),
    suelo: (m) => {
      const n = (x, z) => m.loc(x, z)[1] / 8;
      const R = suave([[-0.1, 5.55], ...[-62, -20, 20, 60, 100, 140].map((lx, i) => m.tab(lx, [26.6, 26.2, 26.8, 26.0, 26.6, 27.0][i]))], [1.6, 2.4, 2.5, 2.6, 2.5, 2.6, 2.8]);
      return {
        rio: R, orilla: 0.28, flujo: [0.87, 0.5],
        sinRio: (x, z) => x < 0.3 && z < 6.4,
        arriba: { poli: [m.tab(-56, 15.5), m.tab(-56, 40), m.tab(-130, 40), m.tab(-130, 15.5)], nivel: NIVEL + 0.24 },
        azud: [m.tab(-56, 16.4), m.tab(-56, 37.6)],
        corra: { x: 0.28, z: 5.6, ry: Math.atan2(0.87, 0.5), top: 1.75, pie: NIVEL + 0.24, ancho: 0.95 },
        alt0: (x, z) => {
          const nn = n(x, z);
          let h = 1.55 * ss((-1.75 - nn) / 2.4);                                                   // la ladera detrás de los molinos
          if (z < E0) h = Math.max(h, (1.4 + 0.9 * ss((E0 - z) / 2.6)) * ss((-1.2 - nn) / 1.5));
          if (x < E0 && nn < 1.6) h = Math.max(h, (1.0 + 0.9 * ss((E0 - x) / 2.4)) * ss((1.6 - nn) / 1.4));
          if (x < E0 && nn > 5.4) h = Math.max(h, 0.85 * ss((E0 - x) / 2.4) * ss((nn - 5.4) / 1.2));
          const a = (x - 0.28) * 0.87 + (z - 5.6) * 0.5, b = Math.abs(-(x - 0.28) * 0.5 + (z - 5.6) * 0.87);   // la peña de Corra Linn
          if (a < 0.04 && b < 2.2 && x < 1.2) h = Math.max(h, 1.75 + 0.3 * ss(-a / 1.0));
          if (a >= 0 && a < 1.6 && b > 0.42 + a * 0.2 && b < 2.4 && x < 2.6) h = Math.max(h, 1.75 * ss(1 - a / 1.7));
          return h;
        },
        roca: (x, z, h, pend) => pend > 0.3 && x < 2.4 && h > NIVEL + 0.06 && z > 3.2 && z < 8.6,
        bosque: (x, z, h) => h > 0.16,
        caminos: [[[5.85, 10.65], [5.0, 10.95], [4.4, 11.8], [4.25, 14.2], [4.3, 16.4], [4.6, 18.2]], [[5.85, 10.65], [7.0, 11.9], [7.6, 13.6]], [[9.1, 16.9], [10.6, 17.2], [12.3, 17.0]], [[11.2, 14.6], [12.8, 14.9], [14.6, 15.5], [16.4, 16.4], [18.2, 17.0]]],
      };
    },
    arma(K, X) {
      const { P, A, arbol, bosque, poner, alt } = X, ry = -PI / 6, mf = X.mf, en = (u, nn) => mf.tab(u * 8, nn * 8), n = (x, z) => mf.loc(x, z)[1] / 8;
      // la orilla de adelante: el Institute, su explanada y la marcha, paralelos al río
      const ic = en(1.55, 6.0), I = poner(instituteNL(K), ic[0], ic[1], ry); X.ins = I;
      const ec = en(1.55, 8.2); X.explanada(-2.35, 2.35, -1.25, 1.25, ry, null, ec, 0);
      X.gente.add(marcha(K, ec[0], ec[1], ry, 1.75, 0.75, 0));
      // Caithness Row en curva a la izquierda, con la Counting House junto al puente; los huertos delante
      const cai = X.arco(13.6, 13.6, 10.4, -1.26, [['ch', 1.08], ...[0, 1, 2, 3, 4].map(() => ['casa', 0.84])], -1);
      X.huerto(3.25, 17.15, 1.1, 0.9, 1);
      // la casa de Owen con su jardín, río abajo
      const oc = en(6.85, 6.15), ow = poner(casaOwen(K), oc[0], oc[1], ry); const jc = en(6.85, 7.25); X.jardin(jc[0], jc[1], 1.6, 0.95, ry);
      bosque(170, (x, z) => n(x, z) < -1.85 || (x < 1.9 && n(x, z) < 1.2) || (x < 1.7 && n(x, z) > 6), 3, 0.35);
      [[en(-3.4, 6.0), 'haya', 1.55], [en(5.4, 8.9), 'fresno', 1.35], [en(9.1, 6.2), 'roble', 1.5], [en(-1.6, 9.9), 'abedul', 1.1], [en(10.6, 4.7), 'aliso', 1.0], [en(3.6, 4.85), 'aliso', 0.95], [en(-5.2, 4.8), 'aliso', 1.0]].forEach(([[x, z], t, s], i) => arbol(x, z, t, s, 80 + i));
      // el monitor al pie del puente; los que van a hilar cruzan el puente hasta la puerta
      const pf = X.puente, mon = sumar(pf.cerca, [0.55, 0.38]);
      X.monitor(mon[0], mon[1], ry);
      X.gente.add(caminantes(K, [[4.3, 16.3], [4.25, 13.5], [4.5, 11.6], [pf.cerca[0] + 0.1, pf.cerca[1] + 0.15], [...pf.cerca, 0.115], [...pf.lejos, 0.115], [...pf.puerta, 0.01]], [{ tipo: 'nino', semilla: 2 }, { tipo: 'obrera', semilla: 4 }, { tipo: 'nina', semilla: 3 }, { tipo: 'obrero', semilla: 1 }, { tipo: 'nino', semilla: 5 }, { tipo: 'nina', semilla: 6 }], alt, { vel: 0.5, sep: 1.5 }));
      P(mon[0] + 0.35, mon[1] + 0.4, -2.4, { tipo: 'encargado', semilla: 3, pose: 'senal' });
      const chF = cai.ch.frente; P(chF[0] + 0.1, chF[1] + 0.3, cai.ch.ry + 0.2, { tipo: 'encargado', semilla: 4, pose: 'leer' });
      [['obrero', 11], ['obrera', 12], ['obrero', 13]].forEach(([tipo, s], i) => P(chF[0] + 0.5 + i * 0.36, chF[1] + 0.55 + i * 0.18, -2.1, { tipo, semilla: s, pose: 'quieto' }));
      const owp = en(6.85, 6.85); P(owp[0] - 0.2, owp[1] + 0.1, ry, { tipo: 'owen', pose: 'narrar' }); P(owp[0] + 0.25, owp[1] + 0.2, ry - 0.3, { tipo: 'obrera', semilla: 20, pose: 'quieto', vestir: { cofia: false, sombrero: 'capota' }, colorRopa: '#6d4f6a' });
      P(X.compuerta[0] + 0.35, X.compuerta[1] - 0.5, -0.4, { tipo: 'obrero', semilla: 7, pose: 'pertiga' });
      P(13.1, 15.0, -2.5, { tipo: 'visitante', pose: 'quieto' });
      const pz = { 3: [...en(0.1, 10.55), 1.3, 0.85, ry], 5: [...en(4.95, 5.95), 1.3, 1.05, ry], 6: [...en(9.6, 5.55), 1.15, 0.95, ry] };
      return { ow, cai, pz, mon, ry, rutas: 'los que van a hilar salen de Caithness Row por el camino de las huertas (x ≈ 4,3), pasan junto al monitor, cruzan el puente y entran por la puerta del Mill 2; la marcha da la vuelta a la explanada; Owen sale por el camino de la orilla' };
    },
    nota: 'La que mejor sirve al juego: las dos respuestas de la época quedan frente a frente, el molino de un lado y la escuela del otro, y el gesto de la campana se ve como un camino: cruzar el puente o no. Todo se lee a la vez (las ruedas, el río, el Institute, las hileras, el monitor) y sobran baldosas libres para los saberes. Lo movido: en 1816 toda la aldea quedaba en la orilla norte y no había puente; aquí el río pasa entre la fábrica y la escuela, y la fila va girada y apretada un cuarto. Recomiendo esta.',
    texto: 'El Clyde baja de Corra Linn por el borde izquierdo y cruza el tablero en diagonal. En la orilla del fondo, los cuatro molinos siguen el río con sus doce ruedas, el canal, el azud y la compuerta, con la ladera de robles detrás; en la de adelante, el Institute con su explanada y la marcha, Caithness Row en curva con la Counting House y la casa de Owen. Los une la calle, que cruza el río por un puente de piedra hasta la puerta de la hilandería, con el tablero del monitor al pie del puente.',
  },
};
export const VARIANTE = 'calle';

/* ---------- LA MAQUETA ---------- */
export function maqueta(K, variante = VARIANTE) {
  const T = TABLEROS[variante], raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const quieto = new THREE.Group(), gente_ = new THREE.Group(), marcas = new THREE.Group(); g.add(quieto, gente_, marcas);
  // 1) la fila de los molinos, en su marco
  const Fo = T.fila(), total = Fo.vanos.reduce((a, b) => a + b, 0) * VANO + Fo.hueco * 3, mf = Fo.marco(total);
  const toma = Fo.toma ? Fo.toma(total) : null;
  const L = Fo.vanos.map(v => v * VANO); let x = -total / 2; const Dp = L.map(l => { const cx = x + l / 2; x += l + Fo.hueco; return { cx, x0: cx - l / 2, x1: cx + l / 2, ruedas: [-1 / 3, 0, 1 / 3].map(f => cx + f * l) }; });
  const puerta = Fo.puerta === 'hueco23' ? { x: (Dp[1].x1 + Dp[2].x0) / 2, door: false } : Fo.puerta === 'm2' ? { x: Dp[1].cx - L[1] / 6, door: true } : null;
  const F = filaMolinos(K, { vanos: Fo.vanos, hueco: Fo.hueco, toma, quay: Fo.quay ?? null, ladeX1: Fo.ladeX1 ? Fo.ladeX1(mf, Dp) : null, patioX: Fo.patioX ? Fo.patioX(mf, toma, Dp) : null, puerta: puerta && { x: puerta.x, door: puerta.door, pasarela: !Fo.puente } });
  // el puente de piedra (C): de la pasarela del canal a la otra orilla, en el marco de la fila
  if (Fo.puente) {
    const z0 = LADE.z0 - 0.5, z1 = Fo.puente, zm = (z0 + z1) / 2, len = z1 - z0, pb = new THREE.Group(), xd = puerta.x;
    pb.add(piedra(K, 4.4, 0.9, len, xd, 0.45, zm, { tono: 'parda', esc: 8, gr: 0.002 }));
    [-1, 1].forEach(s => pb.add(piedra(K, 0.5, 0.9, len, xd + s * 2.0, 1.35, zm, { tono: 'crema', esc: 8, gr: 0.0015 })));
    [LADE.z1 + 2.0 + 6.5, LADE.z1 + 2.0 + 14].forEach(z => pb.add(piedra(K, 5.2, 4.6, 2.6, xd, -1.65, z, { tono: 'parda', esc: 8, gr: 0.002 })));
    F.quieto.add(pb);
  }
  mf.poner(F.quieto); quieto.add(F.quieto);
  // 2) el suelo
  const S = T.suelo(mf);
  S.huellas = [{ m: mf, rects: F.huellas }];
  S.nivelEn = (x, z) => { for (const P of S.pozas || []) if (Math.hypot(x - P.x, z - P.z) < P.r + 0.1) return P.y; return S.arriba && enPoli(S.arriba.poli, x, z) ? S.arriba.nivel : NIVEL; };
  const alt = alturaDe(S);
  g.add(suelo(K, alt, tonoDe(S, alt)), losa(K, alt, S.nivelEn));
  const vivo = new THREE.Group(); g.add(vivo);
  vivo.add(aguaPoli(K, [[D0, D0], [E1, D0], [E1, E1], [D0, E1]], NIVEL, S.flujo));
  if (S.arriba) vivo.add(aguaPoli(K, S.arriba.poli, S.arriba.nivel, S.flujo));
  for (const P of S.pozas || []) { const d = new THREE.Mesh(propia(new THREE.CircleGeometry(P.r + 0.12, 20)), K.matMapa(texTurba())); d.rotation.x = -PI / 2; d.position.set(P.x, P.y, P.z); vivo.add(d); }
  if (S.azud) quieto.add(azud(K, S.azud[0], S.azud[1], S.arriba ? S.arriba.nivel : NIVEL + 0.2));
  if (S.corra) vivo.add(corraLinn(K, S.corra));
  // 3) los ayudantes de la composición
  const yDe = (x, z) => Math.max(0, alt(x, z));
  const X = {
    alt, mf, quieto, gente: gente_, compuerta: F.compuerta && mf.tab(...F.compuerta), entrada: F.entrada && mf.tab(F.entrada[0], LADE.z1 + 1.2),
    poner: (o, x, z, ry = 0, y = null) => { o.position.set(x, y ?? yDe(x, z), z); o.rotation.y = ry; quieto.add(o); return o; },
    P: (x, z, rot, op, y = null) => { const o = gente(K, x, z, rot, op); o.position.y = y ?? yDe(x, z); gente_.add(o); return o; },
    arbol: (x, z, t, s, sem) => { if (alt(x, z) < S.nivelEn(x, z) + 0.03) return; const a = arbolNL(K, t, s, sem); a.position.set(x, alt(x, z) - 0.02, z); quieto.add(a); },
    bosque: (n, cond, sem, dentro = 0.4) => { let k = 0; for (let i = 0; i < 6000 && k < n; i++) { const x = D0 + 0.2 + h3(i, sem, 3) * (E1 - D0 - 0.4), z = D0 + 0.2 + h3(sem, i, 5) * (E1 - D0 - 0.4); if (!cond(x, z)) continue; const h = alt(x, z); if (h < 0.12 || h < S.nivelEn(x, z) + 0.1) continue; const fuera = x < E0 || z < E0; if (!fuera && h3(i, 9) > dentro) continue; const a = arbolNL(K, ARBOLES[i % 5], (fuera ? 1.25 : 1.4) + h3(i, 4) * 0.45, i + sem * 100); a.position.set(x, h - 0.03, z); quieto.add(a); k++; } },
    explanada: (x0, x1, z0, z1, ry, puertaX, centro = null, y = 0) => {
      const w = x1 - x0, d = z1 - z0, c = centro || [(x0 + x1) / 2, (z0 + z1) / 2], e = new THREE.Group(); e.position.set(c[0], y, c[1]); e.rotation.y = ry;
      pon(e, K.malla(K.caja(r2(w), 0.01, r2(d)), '#ddd2b8', { sinTinta: true, sombra: false }), 0, 0.006, 0);
      for (let i = 0; i < 18; i++) pon(e, K.malla(K.caja(0.05, 0.004, 0.05), '#c9bea5', { sinTinta: true, sombra: false }), (h3(i, 2) - 0.5) * w * 0.9, 0.012, (h3(i, 3) - 0.5) * d * 0.9);
      const px = puertaX === null ? 0.21 : puertaX - c[0];
      [[-w / 2, px - 0.28], [px + 0.28, w / 2]].forEach(([a, b]) => e.add(piedra(K, (b - a) * 8, 0.9, 0.5, (a + b) * 4, 0.45, d * 4, { tono: 'parda', esc: 8, gr: 0.0012 })));
      [-1, 1].forEach(s => e.add(piedra(K, 0.8, 1.9, 0.8, (px + s * 0.28) * 8, 0.95, d * 4, { tono: 'crema', esc: 8, gr: 0.0012 })));
      quieto.add(e); X.expl = { c, w, d, ry };
    },
    huerto: (x, z, w, d, sem) => { const h = huerto(K, w, d, sem); h.position.set(x, yDe(x, z), z); quieto.add(h); },
    jardin: (x, z, w, d, ry = 0, y = null) => { const j = jardin(K, w, d); j.position.set(x, y ?? yDe(x, z), z); j.rotation.y = ry; quieto.add(j); },
    monitor: (x, z, ry = 0, y = null) => { const m = tableroMonitor(K); m.position.set(x, y ?? yDe(x, z), z); m.rotation.y = ry; quieto.add(m); },
    /* las casas de Caithness Row en un arco (centro, radio, el ángulo de la primera y la lista [tipo, ancho]); miran al centro */
    arco: (cx, cz, R, th0, lista, signo = -1) => {
      let th = th0; const out = { casas: [] };
      lista.forEach(([tipo, w], i) => {
        if (i) th += signo * (w / 2 + 0.05) / R;
        const px = cx + R * Math.sin(th), pz = cz - R * Math.cos(th), o = tipo === 'ch' ? countingHouse(K) : casaHilera(K, i + 1);
        o.position.set(px, yDe(px, pz), pz); o.rotation.y = -th; quieto.add(o);
        const fr = [px - Math.sin(th) * 0.7, pz + Math.cos(th) * 0.7], rec = { pos: [px, pz], ry: -th, frente: fr };
        if (tipo === 'ch') out.ch = rec; else out.casas.push(rec);
        th += signo * (w / 2 + 0.05) / R;
      });
      return out;
    },
    /* las casas en una lista [tipo, [x, z], ry] (B) */
    lista: (L, y = 0) => {
      const out = { casas: [] };
      L.forEach(([tipo, [px, pz], ry], i) => { const o = tipo === 'ch' ? countingHouse(K) : casaHilera(K, i + 1); o.position.set(px, y, pz); o.rotation.y = ry; quieto.add(o); const fr = [px + Math.sin(ry) * 0.7, pz + Math.cos(ry) * 0.7], rec = { pos: [px, pz], ry, frente: fr }; if (tipo === 'ch') out.ch = rec; else out.casas.push(rec); });
      return out;
    },
  };
  if (Fo.puente) X.puente = { cerca: mf.tab(puerta.x, Fo.puente - 0.3), lejos: mf.tab(puerta.x, LADE.z0 - 0.3), puerta: mf.tab(puerta.x, 1.0) };
  const R = T.arma(K, X);
  // 4) las anclas
  const yA = (x, z) => yDe(x, z);
  const mid = mf.tab((Dp[1].cx + Dp[2].cx) / 2, 4), anc = [];
  const ancla_ = (t, [x, z], tipo, op) => { marcas.add(ancla(K, t, x, z, yA(x, z), tipo, op)); anc.push([t, [x, z]]); };
  const E = X.entrada || X.puente?.puerta || mf.tab((Dp[1].x1 + Dp[2].x0) / 2, -13.8);
  ancla_('1 · la hilandería de Dale', X.puente ? mf.tab(puerta.x, 5) : mf.tab((Dp[1].x1 + Dp[2].x0) / 2, 3.5), 'saber', { alto: 1.55 });
  ancla_('2 · el monitor silencioso', [R.mon[0], R.mon[1] + 0.02], 'saber', { alto: R.altoMon ?? 1.35 });
  const insP = ([lx, ly, lz]) => { const o = X.ins, c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y); return { x: o.position.x + lx * c + lz * s, y: o.position.y + ly, z: o.position.z - lx * s + lz * c }; };
  const ip = insP([X.ins.userData.puerta[0], 0, X.ins.userData.puerta[1]]), ins = [ip.x, ip.z];
  ancla_('4 · el Institute', ins, 'saber', { alto: 2.6 });
  const vs = insP(X.ins.userData.secreto);
  marcas.add(ancla(K, 'la ventana alta (de noche)', vs.x + 0.3, vs.z, vs.y + 0.5, 'secreto', { poste: false, alto: 0.4 })); anc.push(['ventana', [vs.x, vs.z]]);
  ancla_('la compuerta', X.compuerta, 'toca', { alto: 1.15 });
  ancla_('la Counting House', R.cai.ch.frente, 'toca', { alto: R.altoCh ?? 1.55 });
  const owF = [R.ow.position.x + Math.sin(R.ry || 0) * 0.75, R.ow.position.z + Math.cos(R.ry || 0) * 0.75]; ancla_('la casa de Owen', owF, 'toca', { alto: 1.5 });
  const NOMBRE_PZ = { 3: '3 · la escuela de párvulos', 5: '5 · los monitores de Lancaster', 6: '6 · la Ley de Fábricas' };
  for (const [k, [cx, cz, w, d, ryp = R.ry || 0]] of Object.entries(R.pz)) { marcas.add(parcela(K, cx, cz, w, d, ryp, yA(cx, cz))); ancla_(NOMBRE_PZ[k], [cx, cz], 'saber', { alto: 0.9 }); }
  const alg = X.puente ? mf.tab(puerta.x - 18, 4.5) : X.entrada ? mf.tab(puerta.x - 30, 4.5) : mf.tab(-34, 3.5);
  marcas.add(ancla(K, 'el algodón: luces del patio', alg[0], alg[1], 0.05, 'algodon', { alto: 0.75 }));
  fundir(K, quieto, 0.01);
  raiz.userData.tablero = T;
  // el motor: dónde va cada cosa (en baldosas del tablero)
  const ext = [mf.tab(-total / 2, -6), mf.tab(total / 2, -6)];
  const mol = Dp.map((m, i) => `${i + 1} ${xz(mf.tab(m.cx, -6))}`).join(', ');
  const vsY = f1(vs.y);
  const libres = Object.entries(R.pz).map(([k, [cx, cz, w, d]]) => `el saber ${k} en ${xz([cx, cz])} (${f1(w)} × ${f1(d)})`).join(', ');
  const motor = ` Aquí: los MOLINOS de ${xz(ext[0])} a ${xz(ext[1])}, girados ${Math.abs(Math.round(mf.ry * 180 / PI))}° respecto del borde, con su frente (las ruedas) hacia la cámara; los centros: ${mol} (cada uno es un ancla: al tocarlo se abre el molino); la PUERTA de la hilandería en ${xz(E)}; la COMPUERTA en ${xz(X.compuerta)}; el INSTITUTE en ${xz([X.ins.position.x, X.ins.position.z])}, su puerta en ${xz(ins)} y la EXPLANADA alrededor de ${xz(X.expl.c)}; la VENTANA ALTA es la del segundo piso, en el costado este del Institute, la de adelante: en ${xz([vs.x, vs.z])} a ${vsY} de alto, con su propio vidrio (userData.ventanaSecreto) para encenderla de noche; la COUNTING HOUSE en ${xz(R.cai.ch.pos)}; la CASA DE OWEN en ${xz([R.ow.position.x, R.ow.position.z])}; el MONITOR en ${xz(R.mon)}; la gente: ${R.rutas}. Libres para las piezas por etapas: ${libres}.`;
  return { raiz, motor };
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 a escala real, como el de Yverdon: los molinos y el Institute a 8 m por baldosa, las casas a la vara y la gente a la escala del juego. Cada composición resuelve distinto que la fila de cuatro molinos mida 24 baldosas. Anillos ámbar: los seis saberes (con las parcelas libres); azules: lo demás que se toca; violeta: la ventana del secreto; verde: el algodón', clase: 'tablero', lista: true, propio: true };
export function opciones(K) {
  return Object.keys(TABLEROS).map(v => {
    const T = TABLEROS[v], { raiz, motor } = maqueta(K, v);
    return { g: raiz, pieza: raiz, nombre: T.nombre, texto: T.texto + ' ' + T.resuelve, motor: MOTOR_COMUN + motor, nota: T.nota, reco: v === VARIANTE, anim: (t, dt) => animarTodo(raiz, t, dt) };
  });
}
