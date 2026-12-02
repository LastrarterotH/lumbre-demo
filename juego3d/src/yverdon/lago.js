/* ============================================================
   yverdon/lago · fila 2 de la hoja: EL LAGO Y EL JURA (docs/era17-plan.md)
   El lago de Neuchâtel en Yverdon hacia 1810, ANTES de la primera corrección de las aguas del Jura (1868-1891): el lago
   estaba unos 2,5 m más alto (Diccionario histórico de Suiza, «Lac de Neuchâtel», M. Egloff y G. Kern, 2008/2010:
   «abaissement du niveau d'env. 2,5 m»), así que la orilla quedaba más cerca de la villa y la llanura del Orbe era
   pantano (su desecación empezó recién en 1854). La Grande Cariçaie de hoy nació de las playas que quedaron en seco
   después de 1891: aquí no está.
   - Las barcas (DHS, «Navigation», H.-U. Schiedt, 2009/2012): planas, sin quilla, a remo y a vela; la vela CUADRADA,
     sobre todo con el viento de popa; en el agua baja, a la pértiga. El puerto de Yverdon tenía 24 barcas y el canal de
     Entreroches (en servicio hasta 1829) llevaba sobre todo vino de Vaud (85 %) y sal de Bex (DHS, «Entreroches, canal d'»).
   - El Jura desde Yverdon: al oeste el Suchet (1588 m) y las Aiguilles de Baulmes (1559 m), al noroeste el Chasseron
     (1607 m), que sigue por la orilla norte del lago; el lago se abre al noreste; la llanura del Orbe, al suroeste.
   El Jura es un telón (está a 12-15 km): sus cumbres van en su orden, no a escala.
   Aquí viven también las herramientas de paisaje que usa la fila del paseo (paseo.js): el terreno con relieve y agua,
   el juncal, los árboles que faltan en comun.js (el abeto del Jura, el haya, el aliso), la cesta y la gente sobre el suelo.
   ============================================================ */
import * as THREE from 'three';
import { YV, pon, caja, propia, r2, O, h3, matTablas, techo, arbol, persona, animarGente, fundir, texAgua, PAL } from './comun.js';

export const FILA = { titulo: '2 · El lago y el Jura', sub: 'el lago de Neuchâtel de 1810 (unos 2,5 m más alto que después de 1891), su orilla de juncos, las barcas y, al fondo, el Jura azul', clase: 'ancha' };

/* ---------- las herramientas de paisaje ---------- */
export const NIVEL = -0.035;                                   // el agua de la hoja (la de comun.js)
export const W = 8.4, D = 6.6;                                 // el diorama de las dos filas (como los del castillo)
export const G = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));  // una campana
export const suave = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const TC = new THREE.Color(), TC2 = new THREE.Color();
export const col = (a, b = null, t = 0) => { const c = new THREE.Color(a); if (b !== null) c.lerp(TC2.set(b), t); return c; };
/* un tono que varía un poco por baldosa (como el piso de comun.js) */
export const veteado = (lista, x, z, f = 2.5) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
/* el pie de un cerro sobre el llano o el lago: sube suave desde lo que haya (el lago no queda tapado por la cola del cerro) */
export const pie = (h, j, orla = 0) => Math.max(h, j + orla - (0.25 + orla) * (1 - suave(0, 0.3, j)));
/* el fondo bajo el agua: arena junto a la orilla, azul en lo hondo (el agua es translúcida y lo deja ver) */
export const tonoFondo = h => col('#d9d2ae', '#4f86a3', suave(NIVEL - 0.01, -0.17, h));
/* la distancia de (x, z) a una polilínea [[x, z], ...] */
export function distLinea(pts, x, z) {
  let m = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)), px = ax + dx * t, pz = az + dz * t;
    m = Math.min(m, Math.hypot(x - px, z - pz));
  }
  return m;
}

/* EL TERRENO: una malla de alturas alto(x, z) con el color de cada cara tono(x, z, h, pendiente) (pendiente: 0 plano,
   1 vertical), el agua translúcida a la altura NIVEL donde el suelo queda debajo, y la losa del diorama con su corte (el
   borde sigue el relieve: el agua se ve azul en el corte). */
export function terreno(K, w, d, { alto, tono, paso = 0.2, agua = true, sombra = false } = {}) {
  const g = new THREE.Group(), nx = Math.max(2, Math.round(w / paso)), nz = Math.max(2, Math.round(d / paso));
  const H = (x, z) => Math.max(-0.2, alto(x, z)), X = i => -w / 2 + w * i / nx, Z = j => -d / 2 + d * j / nz;
  const hs = new Float32Array((nx + 1) * (nz + 1));
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) hs[j * (nx + 1) + i] = H(X(i), Z(j));
  const V = (i, j) => [X(i), hs[j * (nx + 1) + i], Z(j)];
  const pos = [], cols = [];
  const tri = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx_ = uy * vz - uz * vy, ny_ = uz * vx - ux * vz, nz_ = ux * vy - uy * vx, L = Math.hypot(nx_, ny_, nz_) || 1;
    const xc = (a[0] + b[0] + c[0]) / 3, yc = (a[1] + b[1] + c[1]) / 3, zc = (a[2] + b[2] + c[2]) / 3;
    TC.set(tono(xc, zc, yc, 1 - Math.abs(ny_ / L)));
    pos.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) cols.push(TC.r, TC.g, TC.b);
  };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = V(i, j), b = V(i + 1, j), c = V(i, j + 1), e = V(i + 1, j + 1);
    if ((i + j) % 2) { tri(a, c, e); tri(a, e, b); } else { tri(a, c, b); tri(b, c, e); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  g.add(K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra }));
  // el borde de la losa: del suelo (o del agua) hasta -0,07, siguiendo el relieve; debajo, las dos capas del corte
  const bp = [], bc = [], cTierra = new THREE.Color('#d6c59c'), cTierraD = new THREE.Color('#c4b088'), cAgua = new THREE.Color(YV.aguaD);
  const quad = (x0, z0, x1, z1, y0a, y1a, y0b, y1b, c) => { // de (x0,z0) a (x1,z1), de y1 (arriba) a y0 (abajo)
    for (const [x, y, z] of [[x0, y1a, z0], [x0, y0a, z0], [x1, y0b, z1], [x0, y1a, z0], [x1, y0b, z1], [x1, y1b, z1]]) { bp.push(x, y, z); bc.push(c.r, c.g, c.b); }
  };
  const borde = (pts) => {
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, z0, h0] = pts[k], [x1, z1, h1] = pts[k + 1];
      if (agua && (h0 < NIVEL || h1 < NIVEL)) quad(x0, z0, x1, z1, Math.max(-0.07, Math.min(h0, NIVEL)), NIVEL, Math.max(-0.07, Math.min(h1, NIVEL)), NIVEL, cAgua);
      const a0 = h0, a1 = h1;
      if (a0 > -0.07 || a1 > -0.07) quad(x0, z0, x1, z1, -0.07, Math.max(-0.07, a0), -0.07, Math.max(-0.07, a1), (k % 4 < 2) ? cTierra : cTierraD);
    }
  };
  const ladoX = (j) => { const p = []; for (let i = 0; i <= nx; i++) p.push([X(i), Z(j), hs[j * (nx + 1) + i]]); return p; };
  const ladoZ = (i) => { const p = []; for (let j = 0; j <= nz; j++) p.push([X(i), Z(j), hs[j * (nx + 1) + i]]); return p; };
  borde(ladoX(0)); borde(ladoX(nz)); borde(ladoZ(0)); borde(ladoZ(nx));
  const gb = new THREE.BufferGeometry(); gb.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); gb.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3)); gb.computeVertexNormals();
  g.add(K.malla(propia(gb), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false, recibe: false, side: THREE.DoubleSide }));
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(w, y1 - y0, d), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(0, (y0 + y1) / 2, 0); g.add(b); };
  capa(-0.22, -0.07, PAL.corte1); capa(-0.34, -0.22, PAL.corte2);
  if (agua) {   // el agua: translúcida, deja ver la arena de la orilla y el azul de lo hondo
    const tex = texAgua().clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(d / 1.6)));
    const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d)), K.matMapa(tex, { transparent: true, opacity: 0.74, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = NIVEL; m.receiveShadow = true; m.renderOrder = 2; g.add(m);
  }
  g.userData.alto = H;
  return g;
}

/* el juncal: matas de juncos donde el suelo queda entre hmin y hmax (la orilla), metidas en el agua si toca; tres tonos
   y una malla instanciada por tono (sin tinta: así cuestan poco) */
export function juncal(K, alto, { n = 160, hmin = -0.11, hmax = 0.03, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2, altura = 0.24, semilla = 1, mata = 6, dentro = null } = {}) {
  const g = new THREE.Group(), geo = K.cono(0.013, 1, 4), m = new THREE.Object3D(), pts = [];
  for (let k = 0, intentos = 0; pts.length < n && intentos < n * 40; intentos++, k++) {
    const x = x0 + (x1 - x0) * h3(semilla, k, 1), z = z0 + (z1 - z0) * h3(k, semilla, 2), h = alto(x, z);
    if (h < hmin || h > hmax || (dentro && !dentro(x, z))) continue;
    for (let i = 0; i < mata && pts.length < n; i++) pts.push([x + (h3(k, i, 3) - 0.5) * 0.16, z + (h3(i, k, 4) - 0.5) * 0.16]);
  }
  [[YV.junco, 0], [YV.juncoD, 1], [YV.juncoL, 2], ['#a9b06a', 3]].forEach(([c, t]) => {
    const mios = pts.filter((_, i) => i % 4 === t), im = K.instancias(geo, c, Math.max(1, mios.length), { sinTinta: true });
    mios.forEach(([x, z], i) => {
      const base = alto(x, z), sobre = Math.max(0, NIVEL - base), hh = altura * (0.6 + h3(semilla, i, t + 5) * 0.65) + sobre;
      m.position.set(x, base + hh / 2, z); m.rotation.set((h3(i, t, 5) - 0.5) * 0.35, 0, (h3(t, i, 6) - 0.5) * 0.35); m.scale.set(1, hh, 1); m.updateMatrix(); im.setMatrixAt(i, m.matrix);
    });
    im.count = mios.length; im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}

/* los árboles que faltan en comun.js. 'abeto' (el abeto y el pícea del Jura: pisos de conos oscuros), 'haya' (el haya de
   los bosques del Plateau y de las laderas del Jura: copa alta y clara, tronco gris), 'aliso' (el aliso de la orilla y de
   los arroyos: copa angosta y oscura). otono: 0-1, la copa se vuelve dorada. Los demás tipos van a arbol() de comun.js. */
export function arbolL(K, tipo = 'haya', s = 1, semilla = 1, { otono = 0 } = {}) {
  if (!['abeto', 'haya', 'aliso', 'castanoO'].includes(tipo)) return arbol(K, tipo, s, semilla);
  const g = new THREE.Group(), r = n => h3(semilla, n, 5);
  const OT = ['#e2ac45', '#d38b37', '#e8c25a', '#c97a34'];   // el otoño: unas partes de la copa doradas o rojizas, otras verdes todavía
  const dor = (c, i) => otono && h3(semilla, i, 8) < otono ? OT[(i + semilla) % OT.length] : c;
  const copa = (lista, gr = 0.004) => lista.forEach(([x, y, z, rr, c, sy = 1], i) => { const m = K.malla(K.esfera(1, 0.5), dor(c, i), O(gr)); const q = rr * s * (0.9 + r(i) * 0.2); m.scale.set(q, q * sy, q); m.position.set(x * s, y * s, z * s); g.add(m); });
  if (tipo === 'abeto') {
    pon(g, K.malla(K.cilindro(r2(0.016 * s), r2(0.026 * s), r2(0.22 * s), 5), YV.troncoD, O(0.0015)), 0, 0.11 * s, 0);
    const T = ['#3c6650', '#477559', '#355d48'];
    [[0.17, 0.36, 0.3], [0.135, 0.32, 0.5], [0.1, 0.28, 0.69], [0.062, 0.22, 0.86]].forEach(([rr, hh, yy], i) => {
      const m = K.malla(K.cono(1, 1, 7), T[(i + semilla) % 3], O(0.003)); m.scale.set(rr * s * (0.92 + r(i) * 0.16), hh * s, rr * s * (0.92 + r(i + 3) * 0.16)); m.position.y = yy * s; g.add(m);
    });
  } else if (tipo === 'haya') {
    pon(g, K.malla(K.cilindro(r2(0.028 * s), r2(0.042 * s), r2(0.34 * s), 6), '#8b8a7e', O(0.002)), 0, 0.17 * s, 0);
    copa([[0, 0.6, 0, 0.23, '#78a653', 1.25], [0.12, 0.55, 0.06, 0.16, '#93bf67', 1.1], [-0.11, 0.52, -0.05, 0.16, '#5f8c43', 1.15], [0.02, 0.8, 0.02, 0.14, '#a3c876']]);
  } else if (tipo === 'aliso') {
    pon(g, K.malla(K.cilindro(r2(0.02 * s), r2(0.032 * s), r2(0.26 * s), 6), '#5e5446', O(0.002)), 0, 0.13 * s, 0);
    copa([[0, 0.5, 0, 0.15, '#4f7a42', 1.9], [0.05, 0.62, 0.04, 0.1, '#64904f', 1.7], [-0.04, 0.4, -0.03, 0.11, '#41683a', 1.5]]);
  } else {   // el castaño, con el otoño
    pon(g, K.malla(K.cilindro(r2(0.035 * s), r2(0.05 * s), r2(0.28 * s), 6), YV.tronco, O(0.002)), 0, 0.14 * s, 0);
    copa([[0, 0.5, 0, 0.25, YV.castano, 0.85], [0.14, 0.5, 0.07, 0.17, YV.castanoL, 0.85], [-0.13, 0.48, -0.06, 0.17, YV.castanoD, 0.85], [0.03, 0.66, 0.02, 0.15, '#7fab5e', 0.8]]);
  }
  g.rotation.y = r(9) * 6.28; return g;
}
/* el bosque lejano de las laderas del Jura: conitos instanciados (sin tinta), azulados por la distancia */
export function bosqueLejano(K, pts, { tonos = ['#5f7f80', '#6c8b8a', '#557576'], s = 1 } = {}) {
  const g = new THREE.Group(), geo = K.cono(1, 1, 6), m = new THREE.Object3D();
  tonos.forEach((c, t) => {
    const mios = pts.filter((_, i) => i % tonos.length === t); if (!mios.length) return;
    const im = K.instancias(geo, c, mios.length, { sinTinta: true });
    mios.forEach(([x, y, z, q = 1], i) => { const hh = 0.3 * s * q; m.position.set(x, y + hh / 2 - 0.02, z); m.rotation.set(0, 0, 0); m.scale.set(0.085 * s * q, hh, 0.085 * s * q); m.updateMatrix(); im.setMatrixAt(i, m.matrix); });
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* puntos al azar donde se cumple una condición sobre el terreno */
export function sembrar(alto, n, cond, { semilla = 1, x0 = -W / 2, x1 = W / 2, z0 = -D / 2, z1 = D / 2 } = {}) {
  const out = [];
  for (let k = 0; out.length < n && k < n * 60; k++) {
    const x = x0 + (x1 - x0) * h3(semilla, k, 11), z = z0 + (z1 - z0) * h3(k, semilla, 12), h = alto(x, z);
    if (cond(x, z, h)) out.push([x, h, z, 0.8 + h3(k, semilla, 13) * 0.5]);
  }
  return out;
}
/* la cesta de mimbre, con lo que lleva adentro (una lista de colores: castañas, piedras, hojas, la greda) */
export function cesta(K, { r = 0.07, carga = ['#7a4a2a', '#8a5a32', '#9aa3a6'], asa = true } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(r2(r), r2(r * 0.78), r2(r * 0.9), 10), '#c39a5c', O(0.0015)), 0, r * 0.45, 0);
  pon(g, K.malla(K.toro(r2(r), r2(r * 0.09), Math.PI * 2, 0.5), '#a87f45', { sinTinta: true }), 0, r * 0.9, 0).rotation.x = Math.PI / 2;
  if (asa) pon(g, K.malla(K.toro(r2(r * 0.85), r2(r * 0.07), Math.PI, 0.5), '#a87f45', O(0.001)), 0, r * 0.9, 0);
  carga.forEach((c, i) => pon(g, K.malla(K.esfera(r2(r * 0.32), 0.4), c, { sinTinta: true }), Math.cos(i * 2.3) * r * 0.45, r * 0.92, Math.sin(i * 2.3) * r * 0.45));
  return g;
}
/* la gente sobre el suelo: [x, z, giro, tipo, pose, semilla, extra] → los pone a la altura del terreno */
export function gente(K, alto, lista, { y = null } = {}) {
  const g = new THREE.Group();
  lista.forEach(([x, z, rot, tipo, pose = 'quieto', semilla = 0, extra = {}]) => {
    const o = persona(K, x, z, rot, { tipo, pose, semilla, ...extra }); o.position.y = (extra.y ?? y ?? alto(x, z)); g.add(o);
  });
  return g;
}
/* mirar hacia (x, z) desde (x0, z0) */
export const hacia = (x0, z0, x, z) => Math.atan2(x - x0, z - z0);

/* ---------- las barcas ---------- */
/* el casco de las barcas de los lagos suizos: plano, sin quilla, la proa larga y levantada; abierto (con su fondo de
   tablas). El largo a lo largo de x (la proa a +x). */
function casco(K, L, B, h, { color = YV.maderaD, proa = 0.22 } = {}) {
  const g = new THREE.Group(), a = L / 2, b = B / 2;
  const plano = (k) => { const s = new THREE.Shape(), A = a * k, Bb = b * k; s.moveTo(-A, -Bb * 0.82); s.lineTo(A * 0.45, -Bb); s.quadraticCurveTo(A * 0.95, -Bb * 0.7, A, 0); s.quadraticCurveTo(A * 0.95, Bb * 0.7, A * 0.45, Bb); s.lineTo(-A, Bb * 0.82); s.closePath(); return s; };
  const s = plano(1), hueco = plano(0.86);
  s.holes.push(new THREE.Path(hueco.getPoints(12).reverse()));
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }); geo.rotateX(-Math.PI / 2);
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / a; let lift = u > 0.3 ? ((u - 0.3) / 0.7) ** 2 * proa : (u < -0.85 ? ((-u - 0.85) / 0.15) ** 2 * 0.03 : 0); p.setY(i, p.getY(i) + lift); }
  geo.computeVertexNormals();
  pon(g, K.malla(propia(geo), color, O(0.003)), 0, -0.05, 0);
  pon(g, K.malla(K.caja(r2(L * 0.8), 0.01, r2(B * 0.78)), matTablas(K, L, B), { sinTinta: true }), -L * 0.05, -0.04, 0);   // el fondo de tablas
  pon(g, caja(K, r2(L * 0.62), 0.014, 0.014, YV.maderaL, O(0.001)), -L * 0.12, h - 0.045, b * 0.98);                     // la regala clara
  pon(g, caja(K, r2(L * 0.62), 0.014, 0.014, YV.maderaL, O(0.001)), -L * 0.12, h - 0.045, -b * 0.98);
  return g;
}
/* la barca de carga del lago y del canal: el mástil con su vela cuadrada (izada, a la vista del viento de popa, o
   arriada), los toneles de vino de Vaud, el remo de gobierno a popa */
export function barcaCarga(K, { L = 2.6, B = 0.62, vela = 'izada', toneles = 6, sacos = 2 } = {}) {
  const g = casco(K, L, B, 0.15, { proa: 0.26 });
  const xm = L * 0.12, hm = 2.05;
  pon(g, K.malla(K.cilindro(0.018, 0.026, hm, 6), YV.madera, O(0.002)), xm, hm / 2 - 0.04, 0);   // el mástil
  if (vela === 'izada') {
    const yv = hm - 0.12, ws = B * 2.1, hs = 1.25;
    const ver = pon(g, K.malla(K.cilindro(0.012, 0.012, r2(ws + 0.12), 5), YV.maderaD, O(0.0015)), xm + 0.03, yv, 0); ver.rotation.x = Math.PI / 2;   // la verga
    const geo = new THREE.PlaneGeometry(ws, hs, 6, 5), pp = geo.getAttribute('position');
    for (let i = 0; i < pp.count; i++) { const u = pp.getX(i) / ws + 0.5, v = pp.getY(i) / hs + 0.5; pp.setZ(i, Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.1)) * 0.2); }
    geo.rotateY(Math.PI / 2); geo.computeVertexNormals();
    pon(g, K.malla(propia(geo), '#efe6cf', { grosor: 0.003, side: THREE.DoubleSide }), xm + 0.05, yv - hs / 2 - 0.01, 0);
    [-1, 1].forEach(l => { const c = K.malla(K.cilindro(0.003, 0.003, 1.0, 3), YV.maderaD, { sinTinta: true }); c.position.set(xm - 0.25, yv - hs - 0.08 + 0.5 * 0.35, l * ws * 0.42); c.rotation.z = 1.2; g.add(c); });   // las escotas
  } else {   // arriada: la verga baja, con la vela recogida
    const ver = pon(g, K.malla(K.cilindro(0.03, 0.03, r2(B * 1.6), 6), '#e6dcc2', O(0.0015)), xm + 0.03, 0.55, 0); ver.rotation.x = Math.PI / 2;
  }
  pon(g, caja(K, 0.012, 0.012, 0.9, YV.maderaD, { sinTinta: true }), xm, hm - 0.3, 0).rotation.z = 0.9;   // el estay
  for (let i = 0; i < toneles; i++) {   // los toneles, echados, en dos filas
    const t = new THREE.Group(), xi = -L * 0.32 + Math.floor(i / 2) * 0.17, zi = (i % 2 ? 1 : -1) * 0.12;
    pon(t, K.malla(K.cilindro(0.06, 0.06, 0.15, 10), '#a5774b', O(0.0015)), 0, 0, 0);
    [-0.05, 0.05].forEach(f => pon(t, K.malla(K.cilindro(0.062, 0.062, 0.012, 10), YV.hierro, { sinTinta: true }), 0, f, 0));
    t.rotation.x = Math.PI / 2; t.position.set(xi, 0.035, zi); g.add(t);
  }
  for (let i = 0; i < sacos; i++) pon(g, K.malla(K.esfera(0.07, 0.5), '#e7dfc9', O(0.0015)), L * 0.3 - i * 0.14, 0.01, (i % 2 ? 0.08 : -0.06)).scale.set(1.2, 0.7, 0.9);   // la sal de Bex, en sacos
  const gob = caja(K, 0.03, 0.03, 0.85, YV.maderaL, O(0.001)); gob.position.set(-L / 2 - 0.2, 0.08, 0); gob.rotation.set(0, Math.PI / 2, 0.35); g.add(gob);   // el remo de gobierno
  g.userData.vivo = true;   // se mece: no se funde
  return g;
}
/* la tripulación: la gente de una barca va en el grupo de la gente (no cuenta en los triángulos de la pieza) y la barca la
   lleva: tripular(barca, [[persona, x, y, z, giro], ...]) → una función que la acomoda cada cuadro */
export function tripular(barca, lista) {
  const v = new THREE.Vector3();
  const f = () => { barca.updateMatrixWorld(true); lista.forEach(([o, x, y, z, r = 0]) => { v.set(x, y, z); barca.localToWorld(v); o.position.copy(v); o.rotation.y = barca.rotation.y + r; }); };
  f(); return f;
}
/* la barca chica del pescador, plana, de remo */
export function barquita(K, { L = 1.15, B = 0.36, redes = true } = {}) {
  const g = casco(K, L, B, 0.11, { proa: 0.14, color: '#7d5634' });
  [-0.12, 0.2].forEach(f => pon(g, caja(K, 0.05, 0.012, r2(B * 0.85), YV.madera, O(0.001)), f * L, 0.03, 0));
  if (redes) pon(g, K.malla(K.esfera(0.09, 0.5), '#b9ad8c', O(0.0015)), L * 0.3, 0.0, 0.02).scale.set(1.3, 0.45, 1);
  const remo = caja(K, 0.014, 0.014, r2(L * 0.68), YV.maderaL, O(0.001)); remo.position.set(-L * 0.05, 0.06, B * 0.75); remo.rotation.set(0.3, 0.25, 0); g.add(remo);
  return g;
}
/* las redes tendidas a secar entre palos (una lámina con la malla pintada, recortada) */
let TEX_RED = null;
export function redes(K, largo = 1.2, alto = 0.42) {
  const g = new THREE.Group();
  if (!TEX_RED) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#8a7a5a'; x.lineWidth = 1.6; for (let i = 0; i <= 64; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 32, 64); x.stroke(); x.beginPath(); x.moveTo(i, 0); x.lineTo(i - 32, 64); x.stroke(); } x.fillStyle = '#8a7a5a'; x.fillRect(0, 0, 64, 4); TEX_RED = new THREE.CanvasTexture(c); TEX_RED.wrapS = TEX_RED.wrapT = THREE.RepeatWrapping; TEX_RED.colorSpace = THREE.SRGBColorSpace; }
  const t = TEX_RED.clone(); t.needsUpdate = true; t.repeat.set(Math.round(largo / 0.22), Math.round(alto / 0.22));
  const lam = new THREE.Mesh(propia(new THREE.PlaneGeometry(largo, alto)), K.matMapa(t, { alphaTest: 0.35, side: THREE.DoubleSide, transparent: false })); lam.position.y = 0.2 + alto / 2 - 0.04; lam.castShadow = true; g.add(lam);
  const n = Math.max(2, Math.round(largo / 0.4)) + 1;
  for (let i = 0; i < n; i++) pon(g, K.malla(K.cilindro(0.008, 0.011, 0.66, 5), YV.maderaD, O(0.0012)), -largo / 2 + largo * i / (n - 1), 0.33, 0);
  pon(g, K.malla(K.cilindro(0.004, 0.004, largo, 3), '#8a7a5a', { sinTinta: true }), 0, 0.62, 0).rotation.z = Math.PI / 2;
  return g;
}
/* el embarcadero de tablas sobre pilotes, a lo largo de x */
export function embarcadero(K, largo = 1.6, ancho = 0.42) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(largo), 0.03, r2(ancho)), matTablas(K, largo, ancho), O(0.003)), 0, 0.03, 0);
  for (let i = 0; i <= 4; i++) [-1, 1].forEach(s => pon(g, K.malla(K.cilindro(0.022, 0.026, 0.26, 6), YV.maderaD, O(0.0015)), -largo / 2 + 0.05 + (largo - 0.1) * i / 4, -0.06, s * (ancho / 2 - 0.03)));
  [0.35, -0.2].forEach(f => pon(g, K.malla(K.cilindro(0.024, 0.024, 0.2, 6), YV.maderaD, O(0.0015)), f * largo, 0.13, ancho / 2 - 0.03));   // los bolardos
  return g;
}
/* la casilla de los pescadores: tablas, techo de tejas a dos aguas */
export function casilla(K, w = 0.62, d = 0.48, h = 0.36) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), matTablas(K, w, h, 'madera'), O(0.003)), 0, h / 2, 0);
  pon(g, caja(K, 0.12, 0.2, 0.01, YV.hueco, { sinTinta: true }), w * 0.15, 0.1, d / 2 + 0.004);
  const t = techo(K, w, d, { forma: 'pignon', H: 0.24, vuelo: 0.06, piñon: YV.madera }); t.position.y = h; g.add(t);
  return g;
}

/* ---------- el Jura: el color de sus laderas ----------
   abajo los prados y viñas del pie, después el bosque oscuro (haya abajo, abeto arriba), arriba los pastos claros y, donde
   es muy empinado, la roca caliza. lejos: 0 (cerca) a 1 (lejos), cuánto lo azula la distancia. */
export function tonoJura(h, pend, lejos, x, z, { hBosque = 0.32, hPasto = 1.5 } = {}) {
  let c;
  if (h < hBosque) c = col(veteado(['#b7cf8c', '#aec886', '#bcd395'], x, z), '#9fbf86', suave(0.1, hBosque, h));
  else if (pend > 0.66 && h > hBosque + 0.4) c = col('#d7d6cc', '#c2c4bd', h3(Math.floor(x * 3), Math.floor(z * 3)));   // la caliza
  else if (h < hPasto + (h3(Math.floor(x * 2), Math.floor(z * 2)) - 0.5) * 0.3) c = col(veteado(['#55785f', '#5e8266', '#4d6f58'], x, z, 3), '#3f6a52', suave(hBosque, hPasto, h) * 0.6);
  else c = col(veteado(['#a8c48d', '#b2cb98', '#9fbe87'], x, z));
  return c.lerp(TC2.set(YV.jura), 0.3 + 0.5 * lejos);
}

/* ---------- las tres opciones ---------- */
const tonoPrado = (x, z, flores = 0) => col(veteado(['#b9d289', '#bfd690', '#b3cd83', '#c3d994', '#b6cf86'], x, z));
const tonoPlaya = (x, z) => col(veteado(['#e6dfcc', '#ddd4bd', '#e9e2d0', '#d6cdb5'], x, z, 5));
const tonoJunquera = (x, z) => col(veteado(['#c8c98f', '#bec386', '#cfcd98'], x, z, 4));

/* A · LA ORILLA DE LA VILLA. El lago atrás a la derecha (el noreste), el Jura atrás a la izquierda (el oeste y el
   noroeste: el Suchet, las Aiguilles de Baulmes y el Chasseron, que sigue por la orilla norte); adelante, la playa de
   cantos donde los niños juntan piedras, la boca de la Thièle con el embarcadero y la barca de carga. */
function opcionA(K) {
  const jura = (x, z) => {
    const u = x + W / 2, P = 1.3 + 0.95 * G(z, -1.6, 0.85) + 0.7 * G(z, 0.35, 0.42) + 0.62 * G(z, 1.95, 0.75) - 0.3 * G(z, 1.15, 0.3) - 0.35 * suave(-2.0, -3.3, z);
    return P * (1 - 0.6 * suave(2.3, 3.3, z)) * (u < 0.45 ? 1 : Math.exp(-(((u - 0.45) / 1.05) ** 2) * 1.3));
  };
  const zs = x => 0.55 + 0.32 * Math.sin(x * 0.9 + 0.4) - 0.1 * G(x, 1.7, 0.5), xs = z => -1.9 + 0.3 * Math.sin(z * 1.3);
  const lagoF = (x, z) => Math.min(zs(x) - z, x - xs(z));                        // > 0: el lago
  const rio = z => 1.75 + 0.14 * Math.sin(z * 1.4);
  const alto = (x, z) => {
    let h = 0.07 + 0.025 * Math.sin(x * 1.7) * Math.cos(z * 1.3);
    h -= suave(-0.1, 0.75, lagoF(x, z)) * 0.27;
    const dr = Math.abs(x - rio(z)); if (z > zs(x) - 0.2) h = Math.min(h, -0.13 + suave(0.18, 0.3, dr) * 0.2);   // la Thièle
    return pie(h, jura(x, z));
  };
  const tono = (x, z, h, pend) => {
    const jj = jura(x, z);
    if (jj > 0.12 && jj >= h - 0.01) return tonoJura(h, pend, 1 - Math.min(1, (x + W / 2) / 2.2) * 0.6, x, z);
    if (h < NIVEL - 0.005) return tonoFondo(h);
    const f = lagoF(x, z);
    if (f > -1.0 && x > -0.5) return tonoPlaya(x, z);
    if (f > -1.1) return tonoJunquera(x, z);
    return tonoPrado(x, z);
  };
  const T = terreno(K, W, D, { alto, tono });
  const pieza = new THREE.Group(); pieza.add(T);
  pieza.add(juncal(K, alto, { n: 230, hmin: -0.12, hmax: 0.02, x1: -0.45, semilla: 3 }));
  pieza.add(juncal(K, alto, { n: 50, hmin: -0.13, hmax: 0.03, x0: 2.0, z0: 0.8, semilla: 8, dentro: (x, z) => Math.abs(x - rio(z)) > 0.18 }));
  const lejos = sembrar(alto, 150, (x, z, h) => jura(x, z) >= h - 0.01 && h > 0.4 && h < 1.45, { semilla: 4, x1: -1.2 });
  pieza.add(bosqueLejano(K, lejos));
  [[-1.25, 2.55, 'aliso', 1.3], [-1.6, 2.15, 'alamo', 1.75], [-0.75, 2.95, 'sauce', 1.15], [1.15, 1.65, 'sauce', 1.2], [2.55, 2.85, 'alamo', 1.8], [2.85, 2.3, 'aliso', 1.25], [3.5, 3.0, 'nogal', 1.25], [-2.3, 1.35, 'alamo', 1.6], [-3.3, 2.7, 'haya', 1.3]]
    .forEach(([x, z, t, s], i) => { const a = arbolL(K, t, s, i + 2); a.position.set(x, alto(x, z), z); pieza.add(a); });
  const emb = embarcadero(K, 1.5, 0.42); emb.rotation.y = Math.PI / 2; emb.position.set(2.45, 0.0, 0.2); pieza.add(emb);
  const ba = barcaCarga(K, { vela: 'arriada', toneles: 6 }); ba.rotation.y = Math.PI / 2 + 0.06; ba.position.set(3.02, NIVEL + 0.02, -0.75); pieza.add(ba);
  const bq = barquita(K); bq.userData.vivo = true; bq.position.set(0.2, NIVEL + 0.02, -1.4); bq.rotation.y = 0.7; pieza.add(bq);
  const rd = redes(K, 1.0); rd.position.set(3.45, alto(3.45, 1.9), 1.9); rd.rotation.y = Math.PI / 2 - 0.25; pieza.add(rd);
  fundir(K, pieza, 0.012);
  const gg = gente(K, alto, [
    [0.3, 1.45, 2.4, 'maestro', 'narrar'], [-0.15, 1.1, 2.9, 'nino', 'agachado', 21], [0.55, 0.95, 3.4, 'nina', 'agachado', 22],
    [0.05, 1.8, 3.1, 'nino', 'quieto', 23], [0.85, 1.55, 0.6, 'nino', 'senal', 24], [-0.45, 1.6, 2.0, 'nina', 'quieto', 25],
    [2.45, -0.25, Math.PI, 'campesino', 'cargar', 0, { y: 0.05 }], [2.5, 0.75, 0.4, 'campesino', 'quieto', 0, { y: 0.05 }],
  ]);
  const pc = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'pescarSentado', e: { asiento: 0.06 } }), pb = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'quieto' });
  gg.add(pc, pb);
  const t1 = tripular(bq, [[pc, 0.05, 0.03, 0, -Math.PI / 2]]), t2 = tripular(ba, [[pb, -0.6, 0.05, 0.05, 1.2]]);
  const c1 = cesta(K, { carga: ['#b9b3a3', '#9e9a8e', '#cfc9b8'] }); c1.position.set(0.12, alto(0.12, 1.25), 1.25); gg.add(c1);
  const g = new THREE.Group(); g.add(pieza, gg);
  return { g, pieza, anim: (t, dt) => { animarGente(gg, t, dt); ba.position.y = NIVEL + 0.02 + Math.sin(t * 1.1) * 0.01; bq.rotation.z = Math.sin(t * 1.3) * 0.03; t1(); t2(); } };
}

/* B · LA LLANURA DEL ORBE. Mirando al oeste desde Yverdon: el Jura grande al fondo (el Suchet a la izquierda, las
   Aiguilles de Baulmes al medio, el Chasseron a la derecha), adelante el pantano del Orbe con sus charcas, juncos y alisos,
   el canal de Entreroches con una barca de vino a la pértiga, el cerro de Chamblon y, en la esquina, la cabeza del lago. */
function opcionB(K) {
  const jura = (x, z) => {
    const v = z + D / 2, P = 1.6 + 0.85 * G(x, -2.5, 0.85) + 0.8 * G(x, -0.35, 0.45) + 0.55 * G(x, 0.75, 0.6) + 1.05 * G(x, 2.6, 1.0) - 0.2 * G(x, 1.35, 0.35);
    return P * (1 - 0.55 * suave(3.1, 4.2, x)) * (v < 0.5 ? 1 : Math.exp(-(((v - 0.5) / 1.25) ** 2) * 1.35));
  };
  const canal = [[4.2, 2.15], [1.6, 1.85], [-1.4, 1.2], [-4.2, 0.55]];
  const lagoF = (x, z) => (x + z) - 4.4 + 0.25 * Math.sin(x * 2.1);
  const alto = (x, z) => {
    let h = 0.05 + 0.02 * Math.sin(x * 2.3 + z) * Math.cos(z * 1.9);
    [[-2.6, 2.4, 0.55], [0.4, 2.85, 0.45], [-0.6, -0.15, 0.4], [2.4, 0.9, 0.5], [-3.3, -0.4, 0.45], [1.6, 3.0, 0.3]].forEach(([cx, cz, r]) => { h -= 0.15 * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)); });   // las charcas del pantano
    h += 0.85 * Math.exp(-(((x + 1.1) / 0.95) ** 2 + ((z - 0.35) / 0.75) ** 2) * 1.0);    // el Mont de Chamblon
    h -= suave(-0.2, 0.9, lagoF(x, z)) * 0.26;
    const dc = distLinea(canal, x, z);
    if (dc < 0.62) h = dc < 0.33 ? -0.13 : Math.max(h, 0.1 - Math.max(0, dc - 0.45) * 0.6);   // el canal con sus bordos (el camino de sirga)
    return pie(h, jura(x, z));
  };
  const tono = (x, z, h, pend) => {
    const jj = jura(x, z);
    if (jj > 0.12 && jj >= h - 0.01) return tonoJura(h, pend, 1 - Math.min(1, (z + D / 2) / 2.6) * 0.75, x, z);
    if (h < NIVEL - 0.005) return tonoFondo(h);
    if (h > 0.28) return col(veteado(['#9fbe76', '#a8c47f', '#95b56d'], x, z, 3));    // el cerro
    const dc = distLinea(canal, x, z); if (dc < 0.62) return col(veteado(['#d9cfa8', '#d2c79e'], x, z, 4));   // el camino de sirga
    if (lagoF(x, z) > -0.5) return tonoPlaya(x, z);
    return col(veteado(['#c3c78c', '#bac186', '#cacb95', '#b6c283', '#c1cf8f'], x, z, 2.2));   // el pantano: carrizo y juncia
  };
  const T = terreno(K, W, D, { alto, tono });
  const pieza = new THREE.Group(); pieza.add(T);
  pieza.add(juncal(K, alto, { n: 330, hmin: -0.12, hmax: 0.045, z0: -0.8, semilla: 5, dentro: (x, z) => distLinea(canal, x, z) > 0.6 && Math.hypot(x + 1.1, z - 0.35) > 0.9 }));
  const lejos = sembrar(alto, 170, (x, z, h) => jura(x, z) >= h - 0.01 && h > 0.38 && h < 1.5, { semilla: 6, z1: -0.6 });
  pieza.add(bosqueLejano(K, lejos, { tonos: ['#557a6a', '#618574', '#4c7061'] }));
  [[-1.45, 0.05, 'haya', 1.2], [-0.75, 0.15, 'haya', 1.1], [-1.15, 0.75, 'haya', 1.15], [-1.8, 0.55, 'abeto', 1.2], [-0.5, 0.6, 'abeto', 1.05],   // el bosque del cerro
    [-0.3, 0.95, 'alamo', 1.75], [0.9, 2.17, 'alamo', 1.7], [-2.0, 1.52, 'alamo', 1.75], [-3.0, 3.0, 'aliso', 1.3], [0.25, 3.15, 'sauce', 1.15], [2.2, 0.3, 'aliso', 1.25], [-3.6, 1.95, 'sauce', 1.1]]
    .forEach(([x, z, t, s], i) => { const a = arbolL(K, t, s, i + 7); a.position.set(x, alto(x, z), z); pieza.add(a); });
  const ba = barcaCarga(K, { vela: 'arriada', toneles: 6, L: 2.3, B: 0.52 }), rumbo = Math.atan2(0.65, -3.0) + Math.PI;   // hacia el lago
  ba.position.set(-1.0, NIVEL + 0.02, 1.286); ba.rotation.y = rumbo; pieza.add(ba);
  fundir(K, pieza, 0.012);
  const pt = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'pertiga' });
  pt.userData.persona.sostener((() => { const p = K.malla(K.cilindro(0.008, 0.008, 1.5, 4), YV.maderaL, O(0.001)); p.position.y = -0.2; return p; })());
  const pg = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'quieto' });
  const gg = gente(K, alto, [
    [1.25, 2.3, 3.0, 'maestro', 'senal'], [0.95, 2.5, 3.3, 'nino', 'quieto', 31], [1.55, 2.55, 2.8, 'nina', 'quieto', 32], [0.65, 2.72, 3.5, 'nino', 'quieto', 33],
    [-2.6, 2.95, 0.4, 'campesino', 'labrar'],
  ]);
  gg.add(pt, pg);
  const tr = tripular(ba, [[pt, -0.55, 0.05, 0.12, Math.PI / 2], [pg, -1.0, 0.05, -0.05, Math.PI / 2]]);
  const g = new THREE.Group(); g.add(pieza, gg);
  return { g, pieza, anim: (t, dt) => { animarGente(gg, t, dt); const s = Math.sin(t * 0.25) * 0.3; ba.position.x = -1.0 + s * 0.977; ba.position.z = 1.286 + s * 0.212; tr(); } };
}

/* C · EL LAGO ABIERTO. La playa de cantos en media luna, con las barquitas varadas, las redes y la casilla; los niños se
   bañan con su maestro (en verano se bañaban en el lago); en el agua, la barca de carga con la vela cuadrada al viento de
   popa; al fondo, del otro lado, la orilla norte al pie del Jura. */
function opcionC(K) {
  const jura = (x, z) => {
    const u = x + W / 2, v = z + D / 2;
    const a = (1.35 + 0.45 * G(z, -1.2, 1.1)) * (1 - suave(-0.9, 0.6, z)) * (u < 0.35 ? 1 : Math.exp(-(((u - 0.35) / 0.8) ** 2) * 1.4));
    const b = (1.1 - 0.5 * suave(-4, 4.2, x) + 0.2 * G(x, -1.2, 0.8)) * (v < 0.3 ? 1 : Math.exp(-(((v - 0.3) / 0.65) ** 2) * 1.4));
    return Math.max(a, b);
  };
  const zs = x => 2.15 - 0.065 * (x + 0.5) ** 2 - 0.13 * Math.max(0, x);
  const lagoF = (x, z) => zs(x) - z;
  const alto = (x, z) => {
    let h = 0.08 + 0.03 * Math.sin(x * 1.5) * Math.cos(z * 2.0);
    h -= suave(-0.15, 1.0, lagoF(x, z)) * 0.28;
    return pie(h, jura(x, z), 0.1);   // la orilla de enfrente
  };
  const tono = (x, z, h, pend) => {
    const jj = jura(x, z);
    if (jj > 0.1 && h > NIVEL) return tonoJura(h, pend, 0.85, x, z, { hBosque: 0.25, hPasto: 1.15 });
    if (h < NIVEL - 0.005) return tonoFondo(h);
    const f = lagoF(x, z);
    if (f > -0.55) return tonoPlaya(x, z);
    return tonoPrado(x, z);
  };
  const T = terreno(K, W, D, { alto, tono });
  const pieza = new THREE.Group(); pieza.add(T);
  pieza.add(juncal(K, alto, { n: 120, hmin: -0.12, hmax: 0.04, x1: -2.6, z0: -0.5, semilla: 9 }));
  pieza.add(juncal(K, alto, { n: 90, hmin: -0.12, hmax: 0.04, x0: 2.6, semilla: 10 }));
  const lejos = sembrar(alto, 110, (x, z, h) => jura(x, z) > 0.3 && h > 0.3 && h < 1.1, { semilla: 11 });
  pieza.add(bosqueLejano(K, lejos, { s: 0.75, tonos: ['#6e8c90', '#7a979a', '#657f84'] }));
  [[-3.4, 2.4, 'sauce', 1.2], [-2.75, 2.85, 'alamo', 1.75], [-3.7, 3.0, 'alamo', 1.6], [-1.9, 3.0, 'tilo', 1.3], [3.1, 1.7, 'alamo', 1.75], [3.7, 2.4, 'sauce', 1.15], [2.4, 2.9, 'nogal', 1.2]]
    .forEach(([x, z, t, s], i) => { const a = arbolL(K, t, s, i + 12); a.position.set(x, alto(x, z), z); pieza.add(a); });
  const cs = casilla(K); cs.position.set(1.55, alto(1.55, 2.75), 2.75); cs.rotation.y = -0.35; pieza.add(cs);
  const rd = redes(K, 1.1); rd.position.set(0.25, alto(0.25, 2.85), 2.85); rd.rotation.y = 0.1; pieza.add(rd);
  [[-1.3, 2.05, 0.35], [2.35, 1.55, -0.6]].forEach(([x, z, r]) => { const b = barquita(K); b.userData.vivo = false; b.position.set(x, alto(x, z) + 0.05, z); b.rotation.set(0, r, 0.06); pieza.add(b); });   // varadas en la playa
  const ba = barcaCarga(K, { vela: 'izada', toneles: 6 }); ba.position.set(0.2, NIVEL + 0.02, -0.9); ba.rotation.y = 0.35; pieza.add(ba);
  const bq = barquita(K, { redes: false }); bq.userData.vivo = true; bq.position.set(-2.1, NIVEL + 0.02, 0.15); bq.rotation.y = -0.4; pieza.add(bq);
  fundir(K, pieza, 0.012);
  const gg = gente(K, alto, [
    [0.15, 2.05, 2.8, 'maestro', 'quieto'], [-0.35, 1.3, 0.3, 'nino', 'bailar', 41, { e: { estilo: 2 } }], [0.45, 1.15, -0.4, 'nino', 'quieto', 42], [-0.9, 1.45, 0.9, 'nina', 'agachado', 43],
    [0.8, 1.75, 2.4, 'nino', 'agachado', 44], [-0.55, 2.25, 2.6, 'nina', 'quieto', 45],
  ]);
  const pe = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'pescar' }), p1 = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'quieto' }), p2 = persona(K, 0, 0, 0, { tipo: 'campesino', pose: 'pertiga' });
  gg.add(pe, p1, p2);
  const t1 = tripular(bq, [[pe, -0.1, 0.03, 0, Math.PI / 2]]), t2 = tripular(ba, [[p1, 0.6, 0.05, -0.08, -Math.PI / 2], [p2, -0.95, 0.05, 0.05, Math.PI / 2]]);
  const g = new THREE.Group(); g.add(pieza, gg);
  return { g, pieza, anim: (t, dt) => { animarGente(gg, t, dt); const s = Math.sin(t * 0.12); ba.position.x = 0.2 + s * 0.9; ba.position.z = -0.9 - s * 0.32; ba.position.y = NIVEL + 0.02 + Math.sin(t * 1.2) * 0.012; ba.rotation.z = Math.sin(t * 0.9) * 0.02; bq.rotation.z = Math.sin(t * 1.4) * 0.035; t1(); t2(); } };
}

export function opciones(K) {
  const A = opcionA(K), B = opcionB(K), C = opcionC(K);
  return [
    { ...A, reco: true,
      nombre: 'La orilla de la villa',
      texto: 'El lago de 1810 llega hasta la villa. En la playa, el maestro y los niños juntan piedras; en el muelle, la barca del vino. Atrás, el Jura: el Suchet, las Aiguilles de Baulmes y el Chasseron.',
      nota: 'El lago estaba unos 2,5 m más alto (así lo da el Diccionario histórico de Suiza; no encontré los 2,7). No encontré el puerto de 1810: el muelle y las redes son genéricos. El Jura es un telón, no va a escala.' },
    { ...B,
      nombre: 'La llanura del Orbe, al pie del Jura',
      texto: 'Mirando al oeste, el Jura grande. Adelante, el pantano del Orbe, el cerro de Chamblon y el canal de Entreroches, con la barca del vino a la pértiga. El maestro les muestra el Jura a los niños.',
      nota: 'El pantano es de antes de 1854, cuando empezó la desecación. El canal funcionó hasta 1829; no sé si en él se usaba pértiga o sirga. El bosque es de especies del lugar, no de un mapa.' },
    { ...C,
      nombre: 'El lago abierto, con la barca a vela',
      texto: 'El lago llena el tablero. En la playa, las barquitas, las redes y la casilla del pescador; los niños se bañan con su maestro. En el agua, la barca con su vela cuadrada; al fondo, el Jura.',
      nota: 'Los baños en el lago los cuenta De Guimps, alumno del instituto. La vela cuadrada servía con el viento de popa. No encontré medidas ni dibujos de las barcas de este lago hacia 1810.' },
  ];
}
