/* ============================================================
   conwy/castillo · fila 1 de la hoja: EL HÉROE (docs/era12-plan.md, «El lugar» y «La hoja de bocetos»)
   El castillo de Conwy (Eduardo I, 1283-1287, obra de Jaime de San Jorge) sobre su roca junto al estuario, y a su pie los
   puentes: el colgante de Telford (1826) y el TUBULAR del ferrocarril de Stephenson (1848), los dos con portales almenados
   para no desentonar con el castillo.
   Lo firme (Cadw y el registro de monumentos; Gatehouse Gazetteer; ICE «Conwy crossings»; National Trust, «History of
   Conwy Suspension Bridge»): un castillo alargado sobre una roca, en dos recintos (el exterior, más largo, al oeste; el
   interior, al este), con OCHO grandes torres redondas almenadas (cuatro por lado, dos de ellas compartidas por el muro que
   separa los recintos) y dos barbacanas, la del oeste con tres torrecillas y la del este junto a la puerta del agua; las
   cuatro torres del recinto interior llevan una torrecilla de vigía; la gran sala, sin techo, en el recinto exterior. En
   1939 el castillo era una ruina sin techos. El puente de Telford cuelga entre dos pares de torres redondas almenadas con
   un arco para el camino; el de Stephenson es un tubo de hierro forjado de un solo tramo (dos tubos lado a lado, uno por
   vía) entre portales almenados con torrecillas en las esquinas; el tren corre al pie del castillo y entra al pueblo
   atravesando la muralla.
   Lo que NO va: el puente de carretera de hoy es de 1958 (Sir William Arrol): en 1939 no existía, así que no se modela.
   Lo estimado: las medidas (a escala de juego el castillo es más corto y más alto que el real), el número de saeteras, la
   ruina de la gran sala reducida a un muro y su arco de piedra, la barbacana del este, el muelle y los bancos de arena.
   A escala de juego: el castillo con sus barbacanas ocupa 8,2 × 3,9 baldosas sobre su roca, las torres llegan a 2,8 y las
   torrecillas a 3,3; con los dos puentes, la huella es de unas 12 × 5,5. La gente mide 1. El héroe no crece (tiene
   setecientos años): la etapa solo suma lo que lo rodea (2: el muelle con las barcas amarradas; 3: los banderines discretos
   del regreso, en 1945, en las torres del puente de Telford).
   Exporta castillo(K, { etapa }) para el juego, FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  CW, pon, r2, O, h3, fundir, celosia, animarTodo, mirar, textura, propia, matM, uvMundo, cajaM, piedraCaja, piedraCil, cinta,
  torre, lienzo, almenas, anilloAlmenas, saetera, roca, suelo, matas, agua, banco, barca, arbol, montes, casaGalesa, sacos,
  buzon, cabina, via, tren, gente, maleta,
} from './comun.js';

export const FILA = {
  titulo: '1 · El castillo', lista: true, clase: 'ancha', propio: true,
  sub: 'el héroe: el castillo de Conwy de Eduardo I (1283-1287), con sus ocho torres redondas sobre la roca del estuario, y a su pie el puente colgante de Telford (1826) y el tubular de Stephenson (1848). Cada tarjeta se encuadra sola',
};

/* ---------- las medidas, en baldosas ---------- */
export const M = {
  rocaY: 0.45,                                   // la cara de arriba de la roca: donde apoya el castillo
  torres: { xs: [-3.0, -1.3, 0.5, 2.2], z: 1.15, r: [0.52, 0.47, 0.49, 0.52], h: 2.2 },
  muro: { h: 1.55, grueso: 0.26 },
  telford: { x0: 3.85, x1: 7.8, z: -0.3, y: 0.24, ancho: 0.56 },
  tubo: { x0: 3.68, x1: 7.85, z: 2.62, sep: 0.74, w: 0.62, h: 1.25, prof: 0.46 },
  vias: [2.25, 2.99],                             // el centro de cada vía (z): la del norte y la del sur
  orilla: [4.1, 7.55],                            // el estuario va entre estas dos x
  anden: { x0: -2.7, x1: 2.9, z0: 3.32, z1: 3.98, h: 0.18 },
};

/* ---------- el castillo ---------- */
function castilloPiedra(K, { semilla = 2 } = {}) {
  const g = new THREE.Group(), T = M.torres, Y = M.rocaY, W = M.muro;
  // LA ROCA del promontorio, con la cara de arriba en y = rocaY
  g.add(roca(K, [[-4.75, -1.15], [-3.7, -1.9], [-1.3, -1.82], [0.5, -1.92], [2.45, -1.86], [3.55, -1.15], [3.62, 1.05], [2.7, 1.86], [0.5, 1.8], [-1.3, 1.78], [-3.5, 1.86], [-4.75, 0.95]], Y - 0.06, { semilla }));
  const c = new THREE.Group(); c.position.y = Y; g.add(c);
  // el pasto de los dos recintos (el castillo era una ruina sin techos)
  const piso = suelo(K, 5.15, 2.1, -0.4, 0, { semilla: 4, matas: 0.7, losa: false }); piso.position.y = 0.012; c.add(piso);
  // LAS OCHO TORRES: cuatro por lado; las del recinto interior (las dos del este de cada lado) con su torrecilla de vigía
  const cx = (T.xs[2] + T.xs[3]) / 2;
  T.xs.forEach((x, i) => [-1, 1].forEach(s => {
    const z = s * T.z, interior = i >= 2;
    const t = torre(K, { r: T.r[i], h: T.h + (i === 0 ? 0.08 : 0), torreta: interior, aTorreta: Math.atan2(cx - x, -z) + (i === 2 ? 0.6 * s : 0), saeteras: 3, semilla: i * 2 + (s > 0 ? 1 : 0) });
    t.position.set(x, 0, z); c.add(t);
  }));
  // LOS LIENZOS: los dos largos (sur y norte), el del oeste con la puerta, el del este y el muro que parte los recintos
  for (let i = 0; i < 3; i++) {
    c.add(lienzo(K, [T.xs[i], T.z], [T.xs[i + 1], T.z], { h: W.h, grueso: W.grueso, afuera: 1, saeteras: i === 0 ? 0 : 2 }));
    c.add(lienzo(K, [T.xs[i], -T.z], [T.xs[i + 1], -T.z], { h: W.h, grueso: W.grueso, afuera: -1, saeteras: 2 }));
  }
  c.add(lienzo(K, [T.xs[0], -T.z], [T.xs[0], T.z], { h: W.h + 0.05, grueso: W.grueso + 0.04, afuera: 1 }));
  c.add(lienzo(K, [T.xs[3], -T.z], [T.xs[3], T.z], { h: W.h, grueso: W.grueso, afuera: -1, saeteras: 1 }));
  c.add(lienzo(K, [T.xs[2], -T.z], [T.xs[2], T.z], { h: W.h - 0.2, grueso: 0.2, afuera: 1, interior: false }));
  // la puerta del oeste: el arco oscuro entre las dos torres y la rampa que sube desde la barbacana
  pon(c, K.malla(K.caja(0.02, 0.42, 0.3), '#2a2622', { sinTinta: true }), T.xs[0] - W.grueso / 2 - 0.025, 0.21, 0);
  const arco = K.malla(K.cilindro(0.15, 0.15, 0.02, 10, 1), '#2a2622', { sinTinta: true }); arco.rotation.z = Math.PI / 2; arco.position.set(T.xs[0] - W.grueso / 2 - 0.025, 0.42, 0); c.add(arco);
  pon(c, piedraCaja(K, 0.1, 0.1, 0.5), T.xs[0] - W.grueso / 2 - 0.07, 0.62, 0);
  // las ventanas de la gran sala en el lienzo del sur (tres altas, entre la primera y la tercera torre)
  for (const x of [-2.35, -1.75, -0.75, -0.1]) {
    pon(c, K.malla(K.caja(0.12, 0.3, 0.02), CW.piedraL, { sinTinta: true }), x, 0.95, T.z + W.grueso / 2 + 0.005);
    pon(c, K.malla(K.caja(0.07, 0.26, 0.022), '#2a2622', { sinTinta: true }), x, 0.94, T.z + W.grueso / 2 + 0.008);
    const a = K.malla(K.cilindro(0.035, 0.035, 0.022, 8, 1), '#2a2622', { sinTinta: true }); a.rotation.x = Math.PI / 2; a.position.set(x, 1.07, T.z + W.grueso / 2 + 0.008); c.add(a);
  }
  // LA GRAN SALA en ruinas: el muro de adentro, bajo y roto, y el arco de piedra que quedó en pie
  for (const [x0, x1, h] of [[-2.65, -1.95, 0.55], [-1.85, -0.85, 0.42], [-0.75, 0.15, 0.6]]) pon(c, piedraCaja(K, x1 - x0, h, 0.16), (x0 + x1) / 2, h / 2, 0.36);
  for (const x of [-2.0, -1.0]) {
    const ar = K.malla(K.toro(0.36, 0.055, Math.PI, 0.7), CW.piedra, O(0.002)); ar.rotation.y = Math.PI / 2; ar.position.set(x, 0.92, 0.75); c.add(ar);
    for (const z of [0.39, 1.11]) pon(c, piedraCaja(K, 0.13, 0.92, 0.13), x, 0.46, z);
  }
  // el pozo del recinto exterior y los muros bajos de las cocinas contra el lienzo del norte
  pon(c, piedraCil(K, 0.13, 0.14, 0.18, 12), -2.2, 0.09, -0.45);
  pon(c, K.malla(K.cilindro(0.09, 0.09, 0.02, 10), '#2a2622', { sinTinta: true }), -2.2, 0.185, -0.45);
  for (const [x, w] of [[-2.2, 0.9], [-0.7, 0.7]]) { pon(c, piedraCaja(K, w, 0.34, 0.12), x, 0.17, -0.58); pon(c, piedraCaja(K, 0.12, 0.34, 0.36), x - w / 2, 0.17, -0.8); }
  // las estancias del rey en el recinto interior: muros bajos sin techo
  pon(c, piedraCaja(K, 1.1, 0.5, 0.14), 1.35, 0.25, 0.55); pon(c, piedraCaja(K, 0.14, 0.5, 0.5), 0.95, 0.25, 0.85);
  pon(c, piedraCaja(K, 0.9, 0.38, 0.14), 1.4, 0.19, -0.55);
  // LA BARBACANA DEL OESTE: el muro bajo con sus tres torrecillas, la entrada de lado y la rampa
  const bw = { x0: -4.45, x1: T.xs[0] - 0.35, z: 0.78, h: 0.72 };
  c.add(lienzo(K, [bw.x0, -bw.z], [bw.x0, bw.z], { h: bw.h, grueso: 0.18, afuera: 1, interior: false }));
  c.add(lienzo(K, [bw.x0, bw.z], [bw.x1, bw.z], { h: bw.h, grueso: 0.18, afuera: 1, interior: false }));
  c.add(lienzo(K, [bw.x0 + 0.42, -bw.z], [bw.x1, -bw.z], { h: bw.h, grueso: 0.18, afuera: -1, interior: false }));
  for (const [x, z] of [[bw.x0, -bw.z], [bw.x0, 0], [bw.x0, bw.z]]) { const t = torre(K, { r: 0.21, h: 0.92, saeteras: 1, semilla: x * 3 + z }); t.position.set(x, 0, z); c.add(t); }
  pon(c, K.malla(K.caja(r2(bw.x1 - bw.x0 - 0.1), 0.02, 1.4), CW.grava, { sinTinta: true, sombra: false }), (bw.x0 + bw.x1) / 2, 0.01, 0);
  for (let k = 0; k < 4; k++) pon(c, piedraCaja(K, 0.36, 0.06 * (k + 1), 0.12), bw.x0 + 0.21, -0.03 + 0.03 * (k + 1), -bw.z - 0.12 - k * 0.11 + 0.36);   // los peldaños de la entrada, de lado
  // LA BARBACANA DEL ESTE (junto a la puerta del agua): muro bajo, dos torrecillas, el jardín
  const be = { x0: T.xs[3] + 0.4, x1: 3.35, z: 0.82, h: 0.66 };
  c.add(lienzo(K, [be.x1, -be.z], [be.x1, be.z], { h: be.h, grueso: 0.17, afuera: -1, interior: false }));
  c.add(lienzo(K, [be.x0, be.z], [be.x1, be.z], { h: be.h, grueso: 0.17, afuera: 1, interior: false }));
  c.add(lienzo(K, [be.x0, -be.z], [be.x1, -be.z], { h: be.h, grueso: 0.17, afuera: -1, interior: false }));
  for (const z of [-be.z, be.z]) { const t = torre(K, { r: 0.2, h: 0.86, saeteras: 1, semilla: 9 + z }); t.position.set(be.x1, 0, z); c.add(t); }
  const jardin = suelo(K, be.x1 - be.x0 - 0.15, 1.45, (be.x0 + be.x1) / 2 - 0.05, 0, { semilla: 8, matas: 1.2, losa: false }); jardin.position.y = 0.01; c.add(jardin);
  // la escalera de la puerta del agua, que baja de la barbacana al estuario
  for (let k = 0; k < 5; k++) pon(g, piedraCaja(K, 0.16, Y - k * 0.09, 0.42, 'piedra', 0.0015), be.x1 + 0.2 + k * 0.1, (Y - k * 0.09) / 2, -0.35);
  return g;
}

/* ---------- el puente colgante de Telford (1826) ---------- */
/* un par de torres: los dos tambores redondos almenados y el arco del camino entre ellos, con su parapeto. Centrado en el
   eje del camino (z = 0), la base en y = 0. */
function torresTelford(K, { banderines = false } = {}) {
  const g = new THREE.Group(), hT = 1.55, r = 0.17, dz = 0.36;
  for (const s of [-1, 1]) {
    pon(g, piedraCil(K, r, r * 1.08, hT, 16), 0, hT / 2, s * dz);
    pon(g, K.malla(K.cilindro(r + 0.03, r, 0.06, 16), CW.piedraD, O(0.0015)), 0, hT + 0.03, s * dz);
    const a = anilloAlmenas(K, r + 0.03, { alto: 0.12, paso: 0.15, grueso: 0.05, antepecho: 0.05 }); a.position.set(0, hT + 0.06, s * dz); g.add(a);
    const sa = saetera(K, { h: 0.16 }); sa.position.set(r + 0.005, hT * 0.6, s * dz); sa.rotation.y = Math.PI / 2; g.add(sa);
  }
  // el arco: el paño de arriba con su parapeto almenado, y los estribos
  pon(g, piedraCaja(K, 0.3, 0.42, dz * 2 - 0.1), 0, hT - 0.27, 0);
  const pa = almenas(K, dz * 2 - 0.1, { alto: 0.1, paso: 0.12, grueso: 0.06, antepecho: 0.05 }); pa.rotation.y = Math.PI / 2; pa.position.set(0.1, hT - 0.06, 0); g.add(pa);
  const pb = almenas(K, dz * 2 - 0.1, { alto: 0.1, paso: 0.12, grueso: 0.06, antepecho: 0.05 }); pb.rotation.y = Math.PI / 2; pb.position.set(-0.1, hT - 0.06, 0); g.add(pb);
  const ar = K.malla(K.toro(0.22, 0.05, Math.PI, 0.6), CW.piedraL, O(0.0015)); ar.rotation.y = Math.PI / 2; ar.position.set(0, hT - 0.48, 0); g.add(ar);
  if (banderines) {
    const cols = ['#c9a54a', '#e8e2d2', '#7a9ab8', '#b8504a'], im = K.instancias(K.cono(0.03, 0.06, 3), '#ffffff', 22, { sinTinta: true }), o = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i <= 21; i++) { const f = i / 21; o.position.set(0.16, hT - 0.12 - Math.sin(f * Math.PI) * 0.18, -dz + f * dz * 2); o.rotation.set(Math.PI, 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.set(cols[i % 4])); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  }
  return g;
}
function puenteColgante(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), T = M.telford, L = T.x1 - T.x0, xm = (T.x0 + T.x1) / 2, cuelga = celosia();
  // el tablero del camino con su baranda
  pon(g, K.malla(K.caja(r2(L), 0.07, T.ancho), '#8f8478', O(0.0025)), xm, T.y, T.z);
  pon(g, K.malla(K.caja(r2(L), 0.012, T.ancho - 0.1), '#b3a68f', { sinTinta: true }), xm, T.y + 0.04, T.z);
  for (const s of [-1, 1]) { cuelga.barra([T.x0, T.y + 0.16, T.z + s * T.ancho / 2], [T.x1, T.y + 0.16, T.z + s * T.ancho / 2], 0.018, CW.hierroD); }
  for (const x of [T.x0, T.x1]) { const t = torresTelford(K, { banderines: etapa >= 3 }); t.position.set(x, x === T.x0 ? 0.0 : 0.0, T.z); g.add(t); }
  // las cadenas: dos por lado, que cuelgan de torre a torre en catenaria, con los tirantes verticales hasta el tablero; y
  // los vientos de atrás, que bajan a los anclajes en tierra
  const yT = 1.42, flecha = 0.95;
  for (const s of [-1, 1]) for (const k of [0, 1]) {
    const z = T.z + s * (0.3 - k * 0.045), y0 = yT - k * 0.05, pts = [];
    for (let i = 0; i <= 24; i++) { const f = i / 24, x = T.x0 + L * f; pts.push([x, y0 - flecha * (1 - Math.pow(2 * f - 1, 2)), z]); }
    cuelga.linea(pts, 0.03, CW.hierro);
    cuelga.barra([T.x0, y0, z], [T.x0 - 0.55, T.y + 0.04, z], 0.03, CW.hierro).barra([T.x1, y0, z], [T.x1 + 0.55, T.y + 0.04, z], 0.03, CW.hierro);
    if (k === 0) for (let i = 1; i < 16; i++) { const f = i / 16, x = T.x0 + L * f; cuelga.barra([x, y0 - flecha * (1 - Math.pow(2 * f - 1, 2)), z], [x, T.y + 0.03, z], 0.01, CW.hierroD); }
  }
  g.add(cuelga.malla(K, { grosor: 0.0012 }));
  // los estribos de piedra donde se anclan las cadenas, a cada lado
  for (const [x, s] of [[T.x0 - 0.5, -1], [T.x1 + 0.5, 1]]) pon(g, piedraCaja(K, 0.36, 0.3, T.ancho + 0.2), x, 0.15, T.z);
  return g;
}

/* ---------- el puente tubular de Stephenson (1848) ---------- */
/* un portal: la torre de piedra con los dos arcos por donde entran los tubos (de lado a lado: el tren la atraviesa), el
   parapeto almenado y las torrecillas de las esquinas. Centrado en el eje del puente; la base en y = 0. */
function portal(K) {
  const P = M.tubo, W = P.sep + P.w + 0.22, H = 1.72, s = new THREE.Shape(), aw = P.w + 0.04, ah = P.h + 0.05;
  s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
  for (const zc of [-P.sep / 2, P.sep / 2]) { const h = new THREE.Path(); h.moveTo(zc - aw / 2, 0); h.lineTo(zc + aw / 2, 0); h.lineTo(zc + aw / 2, ah - aw / 2); h.absarc(zc, ah - aw / 2, aw / 2, 0, Math.PI, false); h.lineTo(zc - aw / 2, 0); s.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: P.prof, bevelEnabled: false, curveSegments: 8 }); geo.translate(0, 0, -P.prof / 2); geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals(); uvMundo(geo, 'piedra');
  const g = new THREE.Group(); g.add(K.malla(propia(geo), matM(K, 'piedra'), O(0.003)));
  // la imposta, el canecillo corrido y el parapeto almenado en las cuatro caras
  pon(g, K.malla(K.caja(P.prof + 0.04, 0.035, W + 0.04), CW.piedraD, O(0.0015)), 0, H * 0.72, 0);
  pon(g, piedraCaja(K, P.prof + 0.08, 0.07, W + 0.08), 0, H + 0.035, 0);
  for (const sx of [-1, 1]) { const a = almenas(K, W + 0.08, { alto: 0.13, grueso: 0.07 }); a.rotation.y = Math.PI / 2; a.position.set(sx * (P.prof / 2 + 0.005), H + 0.07, 0); g.add(a); }
  for (const sz of [-1, 1]) { const a = almenas(K, P.prof, { alto: 0.13, grueso: 0.07 }); a.position.set(0, H + 0.07, sz * (W / 2 + 0.005)); g.add(a); }
  // las torrecillas de las esquinas, que suben por encima del parapeto
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * (P.prof / 2 + 0.02), z = sz * (W / 2 + 0.02);
    pon(g, piedraCil(K, 0.12, 0.12, H + 0.3, 12), x, (H + 0.3) / 2, z);
    const a = anilloAlmenas(K, 0.14, { alto: 0.1, paso: 0.12, grueso: 0.05, antepecho: 0.04 }); a.position.set(x, H + 0.3, z); g.add(a);
    pon(g, K.malla(K.cilindro(0.14, 0.12, 0.05, 12), CW.piedraD, O(0.0012)), x, H + 0.28, z);
  }
  // las saeteras y el escudo sobre los arcos
  for (const sx of [-1, 1]) { const sa = saetera(K, { h: 0.22 }); sa.position.set(sx * (P.prof / 2 + 0.003), H * 0.84, 0); sa.rotation.y = sx * Math.PI / 2; g.add(sa); }
  return g;
}
function puenteTubular(K) {
  const g = new THREE.Group(), P = M.tubo, xa = P.x0 + P.prof / 2, xb = P.x1 - P.prof / 2, L = xb - xa - P.prof;
  for (const x of [xa, xb]) { const p = portal(K); p.position.set(x, 0, P.z); g.add(p); }
  // los dos tubos de hierro forjado, uno por vía, de portal a portal: las planchas remachadas, el borde de arriba y el de abajo
  for (const s of [-1, 1]) {
    const z = P.z + s * P.sep / 2, xm = (xa + xb) / 2;
    pon(g, K.malla(cajaM(L + 0.02, P.h, P.w, 'tubo'), matM(K, 'tubo'), O(0.003)), xm, P.h / 2, z);
    pon(g, K.malla(K.caja(r2(L + 0.02), 0.05, P.w + 0.06), CW.hierroL, O(0.0015)), xm, P.h + 0.02, z);
    pon(g, K.malla(K.caja(r2(L + 0.02), 0.05, P.w + 0.06), CW.hierroD, O(0.0015)), xm, 0.02, z);
    // la boca oscura del tubo, que se ve dentro del arco
    for (const x of [xa, xb]) pon(g, K.malla(K.caja(0.02, P.h - 0.08, P.w - 0.08), '#1e1f22', { sinTinta: true }), x + (x === xa ? P.prof / 2 - 0.08 : -P.prof / 2 + 0.08), P.h / 2, z);
  }
  return g;
}

/* ---------- lo de las etapas ---------- */
/* el muelle de tablas al pie del castillo, con las barcas de pesca amarradas y las nasas */
function muelle(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), x = M.orilla[0], z0 = -2.9, z1 = -1.1;
  pon(g, K.malla(K.caja(0.42, 0.05, r2(z1 - z0)), '#9a7f60', O(0.002)), x + 0.21, 0.02, (z0 + z1) / 2);
  for (let i = 0; i <= 5; i++) pon(g, K.malla(K.cilindro(0.03, 0.03, 0.42, 6), '#6e5a44', O(0.001)), x + 0.4, -0.15, z0 + (z1 - z0) * i / 5);
  [[x + 0.75, -2.6, '#3f5e6e', 0.2], [x + 0.72, -1.8, '#8a4a3a', -0.15], [x + 1.25, -2.25, '#e0d8c6', 0.4]].forEach(([bx, bz, col, ry], i) => { const b = barca(K, { color: col, semilla: semilla + i }); b.position.set(bx, -0.26, bz); b.rotation.y = ry; g.add(b); });
  for (let i = 0; i < 3; i++) pon(g, K.malla(K.cilindro(0.06, 0.07, 0.1, 8), '#8a7a5a', O(0.001)), x + 0.15 + i * 0.1, 0.1, z0 + 0.3 + (i % 2) * 0.12);   // las nasas
  return g;
}

/* ---------- EL HÉROE ----------
   castillo(K, { etapa: 1 | 2 | 3 }) → Group (la base en y = 0; el castillo a lo largo de x, el frente al sur, a +z; los
   puentes al este, en +x, cruzando el estuario). userData: { alto, base, etapa } */
export function castillo(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group();
  solido.add(castilloPiedra(K), puenteColgante(K, { etapa }), puenteTubular(K));
  if (etapa >= 2) solido.add(muelle(K));
  vivos.userData.vivo = true;
  fundir(K, solido, 0.005);
  g.add(solido, vivos);
  g.userData = { alto: M.rocaY + M.torres.h + 0.66, base: [M.telford.x1 + 0.7 + 4.75, 4.6], etapa };
  return g;
}

/* ---------- lo de la hoja: el estuario, el pueblo, las vías y los montes ---------- */
/* el pueblo amurallado al oeste del castillo: los lienzos de la muralla de la villa (con sus torres en D) y las casas */
function pueblo(K, { noche = false, casas = 5, semilla = 1, cinta: conCinta = false } = {}) {
  const g = new THREE.Group();
  const tramos = [[[-4.5, 1.55], [-5.8, 1.62], 1], [[-4.55, -1.45], [-5.8, -2.25], -1], [[-5.8, -2.25], [-5.8, 1.62], 1]];
  for (const [a, b, af] of tramos) {
    g.add(lienzo(K, a, b, { h: 0.92, grueso: 0.16, afuera: af }));
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.25));
    for (let i = 1; i <= n; i++) { const f = i / n, t = K.malla(cilM2(K, 0.2, 1.08), matM(K, 'piedra'), O(0.002)); t.position.set(a[0] + (b[0] - a[0]) * f, 0.54, a[1] + (b[1] - a[1]) * f); g.add(t); const al = anilloAlmenas(K, 0.21, { alto: 0.1, paso: 0.13, grueso: 0.05, antepecho: 0.04 }); al.position.set(t.position.x, 1.08, t.position.z); g.add(al); }
  }
  const sitios = [[-4.95, -0.85, 1.0, 0.6, 2, 'piedra'], [-5.25, 0.55, 0.8, 0.6, 2, 'cal'], [-4.75, 0.55, 0.62, 0.55, 1, 'crema'], [-5.35, -0.4, 0.6, 0.5, 1, 'piedra'], [-5.15, -1.6, 0.85, 0.56, 2, 'cal'], [-4.45, 1.1, 0.5, 0.45, 1, 'piedra']];
  sitios.slice(0, casas).forEach(([x, z, w, d, pisos, muro], i) => {
    const c = casaGalesa(K, { w, d, pisos, muro, noche, cinta: conCinta, semilla: semilla + i, puerta: [CW.puertaVerde, CW.puertaRoja, CW.puertaAzul, CW.puertaNegra][i % 4], lado: i % 3 - 1 });
    c.position.set(x, 0, z); g.add(c);
  });
  return g;
}
const cilM2 = (K, r, h) => { const g = new THREE.CylinderGeometry(r, r * 1.06, h, 14); return propia(uvMundo(g, 'piedra')); };
/* el terreno de la hoja: la tierra del lado del castillo con la roca, el estuario con sus bancos, la otra orilla, las
   vías al pie del castillo y los montes de Snowdonia al fondo */
function terreno(K, { semilla = 3, cielo = null, vias = true, montesN = true } = {}) {
  const g = new THREE.Group(), [o0, o1] = M.orilla, z0 = -4.4, z1 = 4.4;
  const libre = (x, z) => !(x > -4.9 && x < 3.7 && Math.abs(z) < 2.0) && !(z > 1.85 && z < 3.4) && !(x < -4.3 && z > -2.4 && z < 1.7);
  g.add(suelo(K, o0 + 6.1, z1 - z0, (o0 - 6.1) / 2, (z0 + z1) / 2, { semilla, matas: 0.5, libre }));
  g.add(suelo(K, 8.65 - o1, z1 - z0, (o1 + 8.65) / 2, (z0 + z1) / 2, { semilla: semilla + 4, matas: 0.6 }));
  g.add(agua(K, o1 - o0, z1 - z0, (o0 + o1) / 2, (z0 + z1) / 2, { cielo }));
  // las orillas de arena y los bancos de fango de la bajamar
  for (const [x, w] of [[o0 + 0.12, 0.34], [o1 - 0.12, 0.34]]) pon(g, K.malla(K.caja(w, 0.06, r2(z1 - z0)), CW.arena, O(0.002)), x, -0.2, (z0 + z1) / 2);
  const b1 = banco(K, 1.1, 0.7, { semilla: 2 }); b1.position.set(6.3, 0, 3.75); g.add(b1);
  const b2 = banco(K, 0.8, 0.5, { semilla: 5, color: CW.barro }); b2.position.set(4.7, 0, -2.6); g.add(b2);
  // las barcas sueltas del estuario
  [[5.3, -1.6, '#3f5e6e', 0.6], [6.6, 1.2, '#e0d8c6', -0.4], [5.6, 4.0, '#8a4a3a', 1.2]].forEach(([x, z, col, ry], i) => { const b = barca(K, { color: col, semilla: 4 + i, mastil: i !== 1 }); b.position.set(x, -0.26, z); b.rotation.y = ry; g.add(b); });
  // las vías: del portal del tubo hacia el oeste, al pie del castillo
  if (vias) for (const z of M.vias) { const v = via(K, 6.1 + M.tubo.x0, { ancho: 0.62 }); v.position.set((M.tubo.x0 - 6.1) / 2, 0, z); g.add(v); }
  // los árboles: en la otra orilla y en la ladera de atrás
  [[8.2, -2.6, 'roble', 1.0], [8.3, 0.9, 'fresno', 0.9], [8.15, 3.6, 'roble', 0.85], [1.6, -2.55, 'roble', 0.8], [2.6, -2.45, 'pino', 0.9], [3.35, -2.7, 'roble', 0.75], [-5.5, 3.6, 'roble', 0.8]]
    .forEach(([x, z, t, s], i) => { const a = arbol(K, t, s, semilla + i * 3); a.position.set(x, 0, z); g.add(a); });
  // la casita del peaje en la otra orilla, junto al puente de Telford
  const peaje = casaGalesa(K, { w: 0.55, d: 0.45, pisos: 1, muro: 'piedra', chimeneas: 1, semilla: 7 }); peaje.position.set(8.35, 0, -1.3); peaje.rotation.y = -Math.PI / 2; g.add(peaje);
  // los montes de Snowdonia al fondo
  if (montesN) { const m = montes(K, 6.4, { semilla: 3, n: 4, alto: 1.8, prof: 0.85 }); m.position.set(-3.7, 0, -3.75); g.add(m); }
  return g;
}

/* ---------- la llegada: el andén, la estación, los niños ---------- */
/* el rótulo de la estación con su nombre en el blanco de la LMS (en 1939 la grafía inglesa era «Conway») */
const texRotulo = texto => textura('cw-rotulo-' + texto, 128, 32, (q, w, h) => {
  q.fillStyle = '#f2efe6'; q.fillRect(0, 0, w, h); q.strokeStyle = '#7a2c2a'; q.lineWidth = 3; q.strokeRect(2, 2, w - 4, h - 4);
  q.fillStyle = '#2a2a2e'; q.font = 'bold 19px Gill Sans, Futura, Avenir Next, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texto, w / 2, h / 2 + 1);
});
function rotulo(K, texto) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.04, 0.62, 0.04), '#3a3a3e', O(0.001)), s * 0.38, 0.31, 0);
  const t = new THREE.Mesh(propia(new THREE.BoxGeometry(0.86, 0.22, 0.03)), [K.mat('#f2efe6'), K.mat('#f2efe6'), K.mat('#f2efe6'), K.mat('#f2efe6'), K.matMapa(texRotulo(texto)), K.matMapa(texRotulo(texto))]);
  t.position.y = 0.66; t.castShadow = true; g.add(t);
  return g;
}
/* el andén de la llegada con su borde blanco, los faroles apagados, la estación de piedra, el buzón, la cabina, los sacos
   y la mesa del té de las señoras del WVS */
function anden(K) {
  const g = new THREE.Group(), A = M.anden, L = A.x1 - A.x0, d = A.z1 - A.z0, xm = (A.x0 + A.x1) / 2, zm = (A.z0 + A.z1) / 2;
  pon(g, K.malla(cajaM(L, A.h, d, 'piedra'), matM(K, 'piedra'), O(0.003)), xm, A.h / 2, zm);
  pon(g, K.malla(K.caja(r2(L), 0.012, r2(d - 0.06)), CW.grava, { sinTinta: true }), xm, A.h + 0.006, zm + 0.03);
  pon(g, K.malla(K.caja(r2(L), 0.014, 0.06), '#f4f1e8', { sinTinta: true }), xm, A.h + 0.007, A.z0 + 0.03);       // el borde pintado de blanco (por el oscurecimiento)
  for (let i = 0; i < 3; i++) {                                                                                     // los faroles, apagados
    const x = A.x0 + 0.6 + i * 2.0;
    pon(g, K.malla(K.cilindro(0.02, 0.025, 0.85, 6), '#2f4a3a', O(0.001)), x, A.h + 0.42, A.z1 - 0.1);
    pon(g, K.malla(K.cilindro(0.05, 0.04, 0.1, 6), '#2f4a3a', O(0.001)), x, A.h + 0.9, A.z1 - 0.1);
    pon(g, K.malla(K.cilindro(0.025, 0.025, 0.004, 6), '#f4f1e8', { sinTinta: true }), x, A.h + 0.12, A.z1 - 0.1);
  }
  const r = rotulo(K, 'CONWAY'); r.position.set(0.6, A.h, A.z1 - 0.12); g.add(r);
  // la estación: una casa de piedra y pizarra al cabo del andén, con sus sacos de arena en la puerta
  const est = casaGalesa(K, { w: 1.5, d: 0.75, pisos: 1, muro: 'piedra', puerta: CW.puertaRoja, cinta: true, sacos: true, semilla: 11, techoH: 0.38 });
  est.position.set(A.x0 - 0.85, 0, zm + 0.1); est.rotation.y = 0; g.add(est);
  pon(g, K.malla(K.caja(1.6, A.h, 0.4), CW.grava, O(0.002)), A.x0 - 0.85, A.h / 2 - 0.06, A.z0 + 0.05);
  const bz = buzon(K); bz.position.set(A.x0 + 0.35, A.h, A.z1 - 0.18); g.add(bz);
  const cb = cabina(K); cb.position.set(A.x0 - 1.85, 0, zm + 0.25); cb.rotation.y = 0.2; g.add(cb);
  // la mesa del té del WVS: la mesa con su mantel, la tetera grande y las tazas
  const xt = 1.55, zt = A.z0 + 0.27;
  pon(g, K.malla(K.caja(0.5, 0.03, 0.26), '#efeadf', O(0.0015)), xt, A.h + 0.3, zt);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(g, K.malla(K.caja(0.025, 0.3, 0.025), '#6e5a44', { sinTinta: true }), xt + sx * 0.22, A.h + 0.15, zt + sz * 0.11);
  pon(g, K.malla(K.cilindro(0.06, 0.07, 0.16, 10), '#b8b4aa', O(0.0012)), xt - 0.12, A.h + 0.395, zt);
  for (let i = 0; i < 5; i++) pon(g, K.malla(K.cilindro(0.018, 0.015, 0.03, 7), '#f4f1e8', O(0.0008)), xt + 0.02 + i * 0.045, A.h + 0.33, zt + (i % 2) * 0.05 - 0.02);
  // las maletas apiladas a la espera
  [[-1.78, -0.1], [-1.15, -0.12], [-1.45, 0.02], [-2.2, -0.05]].forEach(([x, dz], i) => { const m = maleta(K, { color: i % 2 ? CW.maletaL : CW.maleta }); m.scale.setScalar(0.64); m.position.set(x, A.h + 0.07, A.z1 - 0.1 + dz); m.rotation.y = 0.3 * i; g.add(m); });
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const k = n => Math.round(n / 1000) + ' k', T = M.telford, A = M.anden;
  const sube = (p, y) => { p.position.y = y; return p; };

  // A: el castillo sobrio, de día, con el estuario, los dos puentes, el muelle y el pueblo chico detrás de la muralla
  const cA = castillo(K, { etapa: 2 });
  const gA = new THREE.Group(), eA = new THREE.Group();
  eA.add(terreno(K, { semilla: 3 }), pueblo(K, { casas: 4, semilla: 2 })); fundir(K, eA, 0.005);
  gA.add(cA, eA);
  [['granjero', 4.25, -2.2, 1.2, 'quieto', 0], ['vecina', 5.0, T.z + 0.1, -Math.PI / 2, 'andar', T.y + 0.05], ['vecino', 5.25, T.z - 0.1, -Math.PI / 2, 'andar', T.y + 0.05], ['granjera', -4.9, 2.0, 0.5, 'andar', 0], ['maestro', 8.55, 0.45, -2.2, 'andar', 0]]
    .forEach(([t, x, z, r, pose, y], i) => gA.add(sube(gente(K, x, z, r, { tipo: t, semilla: 3 + i, pose }), y)));

  // B: el anochecer del oscurecimiento: ninguna ventana encendida, solo el cielo y el agua
  const cB = castillo(K, { etapa: 2 });
  const gB = new THREE.Group(), eB = new THREE.Group();
  eB.add(terreno(K, { semilla: 5, cielo: '#9aa6dc' }), pueblo(K, { casas: 6, semilla: 5, noche: true, cinta: true }));
  [[-4.6, 3.75, 0.9, 2, 'cal'], [-3.4, 3.8, 1.0, 2, 'piedra'], [-2.25, 3.75, 0.8, 1, 'crema'], [-1.15, 3.8, 1.0, 2, 'piedra'], [0.0, 3.75, 0.75, 1, 'cal']].forEach(([x, z, w, pisos, muro], i) => {
    const c = casaGalesa(K, { w, d: 0.58, pisos, muro, noche: true, cinta: true, semilla: 20 + i, puerta: [CW.puertaNegra, CW.puertaVerde, CW.puertaRoja][i % 3], sacos: i === 3 }); c.position.set(x, 0, z); eB.add(c);
  });
  const bzB = buzon(K); bzB.position.set(0.75, 0, 3.6); eB.add(bzB);
  fundir(K, eB, 0.005); gB.add(cB, eB);
  [['vecina', 0.9, 3.25, -1.7, 'andar'], ['vecino', -2.8, 3.25, 1.5, 'andar'], ['granjero', 4.3, -2.0, 2.0, 'quieto']]
    .forEach(([t, x, z, r, pose], i) => gB.add(gente(K, x, z, r, { tipo: t, semilla: 31 + i, pose })));

  // C: la llegada: el castillo al fondo y, delante, el tren que sale del tubo hacia el andén, con los niños bajando
  const cC = castillo(K, { etapa: 1 });
  const gC = new THREE.Group(), eC = new THREE.Group();
  eC.add(terreno(K, { semilla: 9 }), pueblo(K, { casas: 5, semilla: 8, cinta: true }), anden(K));
  fundir(K, eC, 0.005); gC.add(cC, eC);
  const tr = tren(K, { coches: 3 }); tr.position.set(A.x0 + 0.4, 0, M.vias[1]); gC.add(tr);
  // la puerta abierta del primer coche, por donde bajan los niños al andén
  const pu = new THREE.Group(); pu.position.set(1.84, 0.3, M.vias[1] + 0.31); pu.rotation.y = -1.2; gC.add(pu);
  pon(pu, K.malla(K.caja(0.17, 0.52, 0.025), CW.lms, O(0.0015)), 0.085, 0.29, 0); pon(pu, K.malla(K.caja(0.1, 0.13, 0.027), '#a9bcc4', { sinTinta: true }), 0.085, 0.42, 0);
  // los niños: unos bajan del coche, otros esperan con su maleta, otros van en fila con la maestra hacia la estación
  const y = A.h, ze = A.z0 + 0.22;
  const P4 = Math.PI / 4, IZ = -Math.PI / 2 + 0.45;   // P4: de frente a la cámara; IZ: caminando hacia la estación
  const ninos = [
    [2.05, 3.5, 0.4, 'andar'], [2.38, 3.7, 0.95, 'quieto'], [2.62, 3.58, 1.1, 'quieto'],          // los que bajan del coche
    [1.55, 3.84, Math.PI, 'quieto'],                                                              // el que toma su té
    [0.95, 3.66, IZ, 'andar'], [0.62, 3.74, IZ, 'andar'], [0.3, 3.66, IZ, 'andar'], [-0.02, 3.74, IZ, 'andar'],   // la fila
    [-1.95, 3.6, P4 + 0.1, 'quieto'], [-1.62, 3.84, P4 - 0.2, 'quieto'], [-1.3, 3.56, P4 + 0.3, 'quieto'], [-0.98, 3.82, P4, 'quieto'],   // los que esperan
  ];
  ninos.forEach(([x, z, r, pose], i) => gC.add(sube(gente(K, x, z, r, { tipo: i % 3 === 1 ? 'evacuada' : 'evacuado', semilla: 50 + i, pose, maleta: i >= 8 ? false : undefined }), y)));
  [['maestra', 2.75, 3.4, 0.5, 'narrar'], ['maestra', -0.38, 3.68, IZ, 'andar'], ['wvs', 1.28, 3.44, 0.7, 'quieto'], ['wvs', 1.86, 3.42, 0.2, 'quieto'], ['jefe', A.x0 + 0.3, 3.45, 0.9, 'quieto']]
    .forEach(([t, x, z, r, pose], i) => gC.add(sube(gente(K, x, z, r, { tipo: t, semilla: 70 + i, pose }), y)));
  [['granjero', -4.1, 4.15, 0.4, 'quieto'], ['wvs', -3.85, 4.2, -0.4, 'quieto']].forEach(([t, x, z, r, pose], i) => gC.add(gente(K, x, z, r, { tipo: t, semilla: 80 + i, pose })));

  const nA = tri(cA);
  window.__conwy = Object.assign(window.__conwy || {}, { castillo: { A: nA, C: tri(cC) } });
  return [
    { g: gA, pieza: cA, anim: vivo(gA),
      nombre: 'El castillo sobrio, de día, sobre el estuario',
      texto: 'El castillo de Eduardo I sobre su roca, alargado como la roca misma: ocho torres redondas almenadas, cuatro por lado, unidas por lienzos con su adarve; el recinto exterior, más largo, con la gran sala en ruinas (un muro roto y su arco de piedra) y el pozo; el interior, con las cuatro torres que llevan torrecilla de vigía. Al oeste, la barbacana de las tres torrecillas; al este, la del jardín y la escalera de la puerta del agua. A su pie, el puente colgante de Telford entre sus dos pares de torres almenadas, con las cadenas y los tirantes, y el tubular de Stephenson: dos tubos de hierro remachado entre portales almenados. Detrás de la muralla del pueblo, las casas de piedra y pizarra; al fondo, Snowdonia.',
      nota: `Firme: la roca, los dos recintos, las ocho torres y las dos barbacanas, las torrecillas del recinto interior, la ruina sin techos, los portales almenados de los dos puentes y los dos tubos de un solo tramo. No va el puente de carretera: es de 1958. Estimado: las medidas (el castillo, más corto y más alto que el real), las saeteras y las ventanas de la sala. El héroe con los puentes: ${k(nA)} triángulos.`,
      motor: 'En el juego: el castillo en la esquina del fondo, con los puentes por el borde del estuario. No crece: tiene setecientos años; la etapa 2 suma el muelle con las barcas y la 3, los banderines del regreso.' },
    { g: gB, pieza: cB, anim: vivo(gB),
      luz: { cielo: ['#8d97cc', '#34323f', 0.8], sol: ['#ffb08a', 0.5],
        fondo: 'radial-gradient(1.5px 1.5px at 18% 12%, #fff 60%, transparent), radial-gradient(1px 1px at 34% 22%, #fff 60%, transparent), radial-gradient(1.5px 1.5px at 62% 9%, #fff 60%, transparent), radial-gradient(1px 1px at 78% 18%, #fff 60%, transparent), radial-gradient(1px 1px at 88% 30%, #fff 60%, transparent), radial-gradient(1px 1px at 8% 30%, #fff 60%, transparent), radial-gradient(1px 1px at 48% 16%, #fff 60%, transparent), linear-gradient(180deg, #1d2346 0%, #474b7a 50%, #b98a86 82%, #e2a487 100%)' },
      nombre: 'Al anochecer, en el oscurecimiento',
      texto: 'Lo de A al caer la tarde de septiembre de 1939: desde el 1 de septiembre ninguna ventana se enciende. Las casas del pueblo y la hilera de la calle de la estación tienen las cortinas negras corridas y la cinta de papel en cruz sobre los vidrios; en una puerta, los sacos de arena. No hay faroles ni luces en el puerto: solo el último resplandor del cielo, que se refleja en el estuario, y las primeras estrellas. Dos vecinos vuelven a casa y un pescador mira el agua.',
      nota: 'La noche del juego: es la única época cuyo pueblo de noche no tiene luces, y eso tiene que verse desde la primera noche. Firme: el oscurecimiento desde el 1-IX-1939, la cinta en las ventanas y los sacos de arena. Estimado: el color del cielo y cuánto brilla el agua; las luces del puerto durante el oscurecimiento están por verificar.',
      motor: 'En el juego: de noche las ventanas de todas las casas pasan a la cortina negra; lo único que brilla en el pueblo es el dial de la radio de la escuela (el secreto).' },
    { g: gC, pieza: cC, anim: vivo(gC), reco: true,
      nombre: 'La llegada: el tren de los evacuados',
      texto: 'La primera vista de la época: el castillo al fondo y, delante, el tren de la LMS (la locomotora negra y los coches granate) que sale del tubo de Stephenson echando humo y se detiene en el andén. Los niños de Liverpool bajan con su etiqueta de cartón colgada al cuello, la cajita de la máscara antigás en bandolera y su maleta chica; una fila camina con su maestra hacia la estación, otros esperan con sus maletas, y las señoras del WVS sirven té en una mesa. El rótulo dice CONWAY, como se escribía en inglés en 1939; en la estación, sacos de arena y cinta en las ventanas; al cabo del andén, el buzón rojo y la cabina K6.',
      nota: 'Recomiendo esta para la llegada: se reconoce Conwy (las torres, los puentes) y se entiende qué pasa (el tren, las etiquetas, el té) sin leer nada. Firme: la etiqueta, la caja de la máscara y la maleta; el WVS en las estaciones; la cabina K6 (1936); el tren corre al pie del castillo. Licencia: el andén delante del castillo (la estación real está dentro de la muralla, un poco más al oeste); si el tren de 1939 paraba ahí está por verificar.',
      motor: 'En el juego: así abre la época en el celular. Con la evacuación (saber 2) cada tren repite esta escena: los niños bajan, esperan en el andén y caminan a la sala del pueblo, donde empieza «¿Dónde vivirá?».' },
  ];
}
