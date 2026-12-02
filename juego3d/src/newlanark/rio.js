/* ============================================================
   newlanark/rio · fila 2 de la hoja: EL RÍO (docs/era18-plan.md, docs/era18-referencias.md)
   El Clyde hacia 1816-1820, pardo de turba, en el fondo de su desfiladero de arenisca roja y bosque:
   - A, Dundaff Linn: la cascada chica junto a la aldea, el azud que desvía el agua río arriba, la boca del túnel (unos
     300 m bajo el cerro, firme) y el lade que sale del cerro rumbo a los molinos (a 3 m por baldosa);
   - B, Corra Linn: la gran cascada (unos 26 m, EST) en tres saltos, el desfiladero, las ruinas del castillo de Corra y
     el pabellón del mirador; el telón del fondo (a 6 m por baldosa);
   - C, el río manso: el lade con su puente de tablas, la orilla de las lavanderas (la ropa pisada en tinas, la que se
     blanquea en el pasto, la tendida) y los niños en el vado (a 2,5 m por baldosa).
   Cada tarjeta se encuadra sola (`propio`): la gente va a su tamaño real (1,9 m, apenas más para que se lea) junto a
   las puertas y los árboles. Nada de vapor, gas ni ferrocarril.
   Los ayudantes propios de esta fila (el relieve con su corte de maqueta, el agua en polígonos, la espuma que corre, la
   bruma, el humo, el portal del túnel, la compuerta, la garza, los patos) viven aquí abajo.
   ============================================================ */
import * as THREE from 'three';
import { NL, PAL, TONOS_PRADO, metros, pon, caja, propia, textura, r2, O, h3, fundir, matTablas, piedra, texTurba, caida, canal, aguaTurba,
  arbolNL, roca, suelo, gente, animarTodo, juncos, techoPizarra, enCara, puertaNL, ventanaGuillotina } from './comun.js';

export const FILA = {
  titulo: '2 · El río', lista: true, propio: true,
  sub: 'el Clyde pardo de turba que lo mueve todo: el azud, el túnel y el lade que llevan el agua a las ruedas, las cascadas de Dundaff Linn y Corra Linn y la orilla de la aldea. Cada tarjeta va a su escala y se encuadra sola; la gente, a su tamaño real',
};
export const ESCALA = { dundaff: 3, corra: 6, orilla: 2.5 };   // metros por baldosa

/* ---------- ayudantes ---------- */
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;
const ruido = (x, z, s = 1) => Math.sin(x * 0.37 * s + 1.3) * Math.cos(z * 0.29 * s + 0.7) * 0.6 + Math.sin(x * 0.11 * s - z * 0.17 * s) * 0.4;

/* la gente a su tamaño real: la del juego mide ~0,9 baldosas; aquí, 1,9 m a la escala de la tarjeta */
const ALTO_ADULTO = 1.9;
function gentio(K, esc, par) {
  const M = metros(esc), k = ALTO_ADULTO / (0.8976 * esc);
  return (x, z, rot, op, y = 0) => { const o = gente(K, M(x), M(z), rot, op); o.scale.setScalar(k); o.position.y = M(y); o.userData.k = k; par.add(o); return o; };
}

/* el relieve: una malla de alturas h(x, z) (m) con los colores que pide col(x, y, z, pendiente) por triángulo, y el
   corte de la maqueta en las dos caras que ve la cámara (el frente +z y el costado +x), con sus estratos y el agua
   cortada donde el agua está más alta que el suelo. agua(x, z): el nivel del agua ahí (m) o null */
function relieve(K, esc, { x0, x1, z0, z1, paso = 1, h, col, agua = () => null, estratos = null, fondo = null }) {
  const M = metros(esc), nx = Math.round((x1 - x0) / paso), nz = Math.round((z1 - z0) / paso), H = [];
  let hmin = 1e9;
  for (let i = 0; i <= nx; i++) { H.push([]); for (let j = 0; j <= nz; j++) { const v = h(x0 + i * paso, z0 + j * paso); H[i].push(v); hmin = Math.min(hmin, v); } }
  const FONDO = fondo ?? (M(hmin) - 0.3);
  const pos = [], cols = [], c = new THREE.Color(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  const tri = (p, q, r) => {
    a.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]); b.set(r[0] - p[0], r[1] - p[1], r[2] - p[2]); n.crossVectors(a, b).normalize();
    const cx = (p[0] + q[0] + r[0]) / 3, cy = (p[1] + q[1] + r[1]) / 3, cz = (p[2] + q[2] + r[2]) / 3;
    c.set(col(cx, cy, cz, 1 - Math.abs(n.y)));
    for (const v of [p, q, r]) { pos.push(M(v[0]), M(v[1]), M(v[2])); cols.push(c.r, c.g, c.b); }
  };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const X0 = x0 + i * paso, X1 = X0 + paso, Z0 = z0 + j * paso, Z1 = Z0 + paso;
    const p00 = [X0, H[i][j], Z0], p10 = [X1, H[i + 1][j], Z0], p01 = [X0, H[i][j + 1], Z1], p11 = [X1, H[i + 1][j + 1], Z1];
    if ((i + j) % 2) { tri(p00, p01, p10); tri(p10, p01, p11); } else { tri(p00, p01, p11); tri(p00, p11, p10); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); geo.computeVertexNormals();
  const g = new THREE.Group();
  g.add(K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true }));
  // el corte de la maqueta: el frente (z = z1, recorre x) y el costado (x = x1, recorre z)
  const sp = [], sc = [];
  const ESTR = estratos || { verde: NL.pradoD, capas: [PAL.corte1, '#c9a77f', PAL.corte1, '#b8946c'], alto: 1.4, fondo: PAL.corte2 };
  const clip = (poly, y, arriba) => { const out = []; for (let k = 0; k < poly.length; k++) { const A = poly[k], B = poly[(k + 1) % poly.length], ia = arriba ? A[1] >= y : A[1] <= y, ib = arriba ? B[1] >= y : B[1] <= y; if (ia) out.push(A); if (ia !== ib) { const t = (y - A[1]) / (B[1] - A[1]); out.push([A[0] + (B[0] - A[0]) * t, y]); } } return out; };
  const pared = (P0, P1, ya, yb, wa, wb) => {   // P0, P1: los extremos (x, z) en m; ya, yb: el suelo; wa, wb: el agua (o null)
    const pt = (s, y) => [M(P0[0] + (P1[0] - P0[0]) * s), y, M(P0[1] + (P1[1] - P0[1]) * s)];
    const poner = (poly, color) => { if (poly.length < 3) return; c.set(color); for (let k = 1; k < poly.length - 1; k++) for (const v of [poly[0], poly[k], poly[k + 1]]) { sp.push(...pt(v[0], v[1])); sc.push(c.r, c.g, c.b); } };
    // de abajo arriba: el fondo oscuro de la losa, los estratos de la roca y una franja verde de 0,35 m bajo el suelo
    const A = M(ya), B = M(yb), verde = M(0.35), capa = M(ESTR.alto), piso0 = FONDO + 0.1, L = ESTR.capas.length;
    const base = [[0, FONDO], [1, FONDO], [1, B - verde], [0, A - verde]];
    poner(clip(base, piso0, false), ESTR.fondo);
    for (let y = piso0; y < Math.max(A, B); y += capa) {
      const k = Math.round((y - piso0) / capa);
      poner(clip(clip(base, y, true), y + capa, false), ESTR.capas[k % L]);
    }
    poner([[0, A - verde], [1, B - verde], [1, B], [0, A]], ESTR.verde);
    if (wa !== null && wb !== null) {
      const WA = M(wa), WB = M(wb);
      if (WA > A || WB > B) poner([[0, Math.min(A, WA)], [1, Math.min(B, WB)], [1, WB], [0, WA]], NL.turbaD);
    }
  };
  for (let i = 0; i < nx; i++) { const xa = x0 + i * paso, xb = xa + paso; pared([xa, z1], [xb, z1], H[i][nz], H[i + 1][nz], agua(xa, z1), agua(xb, z1)); }
  for (let j = 0; j < nz; j++) { const za = z0 + j * paso, zb = za + paso; pared([x1, zb], [x1, za], H[nx][j + 1], H[nx][j], agua(x1, zb), agua(x1, za)); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); sg.computeVertexNormals();
  g.add(K.malla(propia(sg), '#ffffff', { vertexColors: true, sinTinta: true, side: THREE.DoubleSide, sombra: false, recibe: false }));
  // el canto de la losa: una línea oscura en las dos esquinas de abajo (la tinta de la maqueta)
  pon(g, K.malla(K.caja(r2(M(x1 - x0)), 0.01, 0.01), PAL.corte2, O(0.006)), M((x0 + x1) / 2), FONDO, M(z1));
  pon(g, K.malla(K.caja(0.01, 0.01, r2(M(z1 - z0))), PAL.corte2, O(0.006)), M(x1), FONDO, M((z0 + z1) / 2));
  g.userData.fondo = FONDO; g.userData.alto = (x, z) => h(x, z);
  return g;
}

/* el agua en un polígono convexo (vértices [x, z] en m, en cualquier orden de vuelta), al nivel `nivel` (m), con la
   textura de turba que corre según `flujo` */
function aguaPoli(K, esc, pts, nivel, { flujo = [1, 0], vel = 0.05, rep = 1.2, caja: bx = null } = {}) {
  const M = metros(esc), tex = texTurba().clone(); tex.needsUpdate = true;
  if (bx) {   // recortado a la maqueta [x0, x1, z0, z1]
    const corta = (poly, eje, lim, mayor) => { const out = []; for (let k = 0; k < poly.length; k++) { const A = poly[k], B = poly[(k + 1) % poly.length], ia = mayor ? A[eje] >= lim : A[eje] <= lim, ib = mayor ? B[eje] >= lim : B[eje] <= lim; if (ia) out.push(A); if (ia !== ib) { const t = (lim - A[eje]) / (B[eje] - A[eje]); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } } return out; };
    pts = corta(corta(corta(corta(pts, 0, bx[0], true), 0, bx[1], false), 1, bx[2], true), 1, bx[3], false);
    if (pts.length < 3) return new THREE.Group();
  }
  const pos = [], uv = [], y = M(nivel);
  for (let k = 1; k < pts.length - 1; k++) for (const p of [pts[0], pts[k], pts[k + 1]]) { pos.push(M(p[0]), y, M(p[1])); uv.push(M(p[0]) / rep, -M(p[1]) / rep); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const m = new THREE.Mesh(propia(geo), K.matMapa(tex, { side: THREE.DoubleSide })); m.receiveShadow = true;
  m.userData.vivo = true; m.userData.animar = t => tex.offset.set(-flujo[0] * vel * t, flujo[1] * vel * t);
  return m;
}

/* la lámina de una cascada: más blanca que la de las ruedas, con hebras de espuma y de turba que bajan, un poco más
   ancha abajo, y la corona de espuma que hierve al pie. Desde la boca (y = 0) hacia abajo y adelante (+z); en m */
const texLamina = () => textura('nl-lamina-rio2', 128, 128, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d2c5ad'); gr.addColorStop(0.5, '#e6dfd1'); gr.addColorStop(1, '#f3eee5'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    const x = h3(i, 1) * w, L = 20 + h3(i, 2) * 80, y = h3(i, 3) * h, a = 0.8 + h3(i, 4) * 2.6, c = ['#ffffff', '#f7f3ea', '#b39b78', '#fffdf6', '#d6dde0', '#8f7556', '#ffffff', '#ece6da'][i % 8];
    g.fillStyle = c; g.globalAlpha = i % 8 === 5 ? 0.45 : 0.85;
    for (const dy of [0, -h]) { g.beginPath(); g.moveTo(x, y + dy); g.quadraticCurveTo(x + (h3(i, 6) - 0.5) * 6, y + dy + L / 2, x + (h3(i, 7) - 0.5) * 4, y + dy + L); g.lineTo(x + a, y + dy + L); g.quadraticCurveTo(x + a + (h3(i, 6) - 0.5) * 6, y + dy + L / 2, x + a, y + dy); g.fill(); }
  }
  g.globalAlpha = 1;
}, { repetir: true });
function lamina(K, esc, { ancho = 4, alto = 6, avance = 1.5, vel = 0.9, espuma = true, semilla = 1 } = {}) {
  // la lámina: 14 filas de alto y 6 columnas de ancho; se abomba al medio (el agua sale más por el centro del chorro)
  const M = metros(esc), g = new THREE.Group(), N = 14, C = 6, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, W = M(ancho) / 2 * (1 + 0.14 * s), z = M(avance) * (s < 0.15 ? Math.sin(s / 0.15 * Math.PI / 2) * 0.55 : 0.55 + (s - 0.15) * 0.53), y = -M(alto) * (s < 0.15 ? s * s / 0.15 * 0.5 : s - 0.075);
    for (let j = 0; j <= C; j++) { const q = j / C * 2 - 1, borde = 1 - q * q; pos.push(q * W * (1 + 0.04 * Math.sin(s * 9 + j)), y, z + M(avance) * 0.18 * borde * Math.min(1, s * 3)); uv.push((q + 1) / 2 * ancho / 4, -s * alto / 4); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j, b = a + C + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const tex = texLamina().clone(); tex.needsUpdate = true;
  g.add(new THREE.Mesh(propia(geo), K.matMapa(tex, { side: THREE.DoubleSide, emissive: '#3b3833' })));
  const bolas = [];
  if (espuma) for (let i = 0; i < Math.max(5, Math.round(ancho * 1.6)); i++) {
    const b = K.malla(K.esfera(1, 0.5), i % 3 ? NL.espuma : '#ffffff', { grosor: 0.0015, sombra: false }), r = M(Math.min(2.2, 0.35 + alto * 0.06) * (0.7 + h3(semilla, i, 3) * 0.6));
    b.scale.set(r, r * 0.5, r); b.position.set((h3(semilla, i, 1) - 0.5) * M(ancho) * 1.15, -M(alto) + r * 0.1, M(avance) + (h3(semilla, i, 2) - 0.2) * M(1 + alto * 0.08)); b.userData.r = r; b.userData.y0 = b.position.y; g.add(b); bolas.push(b);
  }
  g.userData.vivo = true;
  g.userData.animar = t => { tex.offset.y = t * vel; bolas.forEach((b, i) => { const k = 0.8 + 0.28 * Math.sin(t * 4.5 + i * 1.7); b.scale.set(b.userData.r * k, b.userData.r * 0.5 * k, b.userData.r * k); }); };
  return g;
}

/* la espuma que corre: copos blancos aplastados que bajan con la corriente dentro de un rectángulo (m) y vuelven a
   empezar; `nivel`, el del agua. Las motas nacen chicas, crecen y se deshacen */
function espumaQueCorre(K, esc, { x0, x1, z0, z1, nivel, vel = 1.2, n = 18, tam = 0.5, semilla = 1, mapa = (u, v) => [u, v], ang = 0 }) {
  // x0..x1: a lo largo de la corriente; z0..z1: a lo ancho; `mapa` lleva esas coordenadas al mundo (por defecto, la
  // corriente va hacia +x); `ang`, el giro de las motas
  const M = metros(esc), g = new THREE.Group(), L = x1 - x0, motas = [];
  for (let i = 0; i < n; i++) {
    const b = K.malla(K.esfera(1, 0.4), i % 3 ? NL.espuma : NL.espumaD, { sinTinta: true, sombra: false });
    b.userData.u = h3(semilla, i, 1); b.userData.v = h3(semilla, i, 2); b.userData.r = tam * (0.5 + h3(semilla, i, 3)); b.rotation.y = ang; g.add(b); motas.push(b);
  }
  const ver = t => motas.forEach(b => {
    const u = ((b.userData.u + t * vel / L) % 1 + 1) % 1, k = Math.sin(u * Math.PI), [x, z] = mapa(x0 + u * L, z0 + b.userData.v * (z1 - z0));
    const r = M(b.userData.r) * Math.max(0.05, k); b.scale.set(r * 1.6, r * 0.25, r); b.position.set(M(x), M(nivel) + 0.002, M(z));
  });
  ver(0); g.userData.vivo = true; g.userData.animar = t => ver(t);
  return g;
}
/* la bruma al pie de una caída: bolas claras y transparentes que suben, se hinchan y se deshacen; en m */
function bruma(K, esc, x, y, z, { ancho = 6, sube = 5, n = 9, vel = 0.12, semilla = 3, dir = [0, 1] } = {}) {
  const M = metros(esc), g = new THREE.Group(), bolas = [];
  const mats = [K.mat('#f6f3ec', { transparent: true, opacity: 0.42, depthWrite: false }), K.mat('#eef0ee', { transparent: true, opacity: 0.3, depthWrite: false })];
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(K.esfera(1, 0.6), mats[i % 2]); b.userData.f = i / n; b.userData.dx = (h3(semilla, i, 1) - 0.5) * ancho; b.userData.dz = h3(semilla, i, 2) * ancho * 0.4; g.add(b); bolas.push(b); }
  const ver = t => bolas.forEach(b => {
    const f = ((b.userData.f + t * vel) % 1 + 1) % 1, r = M(ancho * 0.18 * (0.5 + f * 1.3)) * (f < 0.85 ? 1 : (1 - f) / 0.15);
    const a = b.userData.dx * (0.6 + f * 0.5), fr = b.userData.dz + f * 1.5;   // a lo ancho y hacia adelante (dir)
    b.scale.set(r, r * 0.75, r); b.position.set(M(x + a * dir[1] + fr * dir[0]), M(y + f * sube), M(z - a * dir[0] + fr * dir[1]));
  });
  ver(0); g.userData.vivo = true; g.userData.animar = t => ver(t);
  return g;
}
/* el humo de un fuego (la tina de la colada) o de una chimenea: bocanadas que suben y se abren con la brisa; en m */
function humo(K, esc, { sube = 5, ancho = 0.9, n = 6, vel = 0.22, deriva = [1.2, -0.4], semilla = 1 } = {}) {
  const M = metros(esc), g = new THREE.Group(), bolas = [];
  const mats = ['#ece8e0', '#dcd7cf', '#f4f1ea'].map(c => K.mat(c, { transparent: true, opacity: 0.62, depthWrite: false }));
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(K.esfera(1, 0.5), mats[i % 3]); b.userData.f = i / n + h3(semilla, i) * 0.05; g.add(b); bolas.push(b); }
  const ver = t => bolas.forEach(b => {
    const f = ((b.userData.f + t * vel) % 1 + 1) % 1, r = M(ancho * (0.35 + f * 1.1)) * (f < 0.8 ? Math.min(1, f * 8 + 0.2) : (1 - f) / 0.2);
    b.scale.setScalar(Math.max(0.0005, r)); b.position.set(M(deriva[0] * f * f * sube * 0.4), M(f * sube), M(deriva[1] * f * f * sube * 0.4));
  });
  ver(0); g.userData.vivo = true; g.userData.animar = t => ver(t);
  return g;
}

/* la boca del túnel: el muro de sillares contra el cerro con su arco de dovelas y la clave; mira a +z. ancho y alto del
   hueco en m; el muro, `muro` × `altoMuro` */
function portal(K, esc, { ancho = 3.4, alto = 2.6, muro = 7.5, altoMuro = 5.2, fondo = 1.2, base = 0 } = {}) {
  const M = metros(esc), g = new THREE.Group(), r = ancho / 2, yArr = alto - r;
  // el muro en tres piezas alrededor del hueco (a los lados y encima)
  const lado = (muro - ancho) / 2;
  [-1, 1].forEach(s => g.add(piedra(K, lado, altoMuro, fondo, s * (ancho / 2 + lado / 2), base + altoMuro / 2, -fondo / 2, { tono: 'parda', esc, gr: 0.002 })));
  g.add(piedra(K, ancho, altoMuro - alto, fondo, 0, base + alto + (altoMuro - alto) / 2, -fondo / 2, { tono: 'parda', esc, gr: 0.002 }));
  g.add(piedra(K, muro + 0.4, 0.4, fondo + 0.3, 0, base + altoMuro + 0.2, -fondo / 2 + 0.1, { tono: 'crema', esc, gr: 0.0015 }));   // la albardilla
  // el hueco oscuro: el rectángulo y el medio disco del arco, hundidos
  pon(g, K.malla(K.caja(r2(M(ancho)), r2(M(yArr)), r2(M(fondo * 0.9))), NL.hueco, { sinTinta: true }), 0, M(base + yArr / 2), -M(fondo * 0.5));
  const semi = K.malla(propia(new THREE.CylinderGeometry(M(r), M(r), M(fondo * 0.9), 16, 1, false, -Math.PI / 2, Math.PI)), NL.hueco, { sinTinta: true });
  semi.rotation.x = Math.PI / 2; semi.position.set(0, M(base + yArr), -M(fondo * 0.5)); g.add(semi);
  // las dovelas y la clave, en dos tonos
  const nd = 9;
  for (let i = 0; i < nd; i++) {
    const a = Math.PI * (i + 0.5) / nd, clave = i === Math.floor(nd / 2), d = caja(K, r2(M(clave ? 0.62 : 0.5)), r2(M(clave ? 0.9 : 0.72)), r2(M(0.32)), clave ? NL.areniscaL : (i % 2 ? NL.arenisca : NL.areniscaD), O(0.0012));
    d.position.set(M(Math.cos(a) * (r + 0.3)), M(base + yArr + Math.sin(a) * (r + 0.3)), M(0.06)); d.rotation.z = a - Math.PI / 2; g.add(d);
  }
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(0.5)), r2(M(yArr)), r2(M(0.3)), NL.areniscaD, O(0.0012)), s * M(r + 0.25), M(base + yArr / 2), M(0.05)));   // las jambas
  return g;
}
/* la compuerta de tablas entre dos pilares, con el torno arriba y la pasarela; a lo ancho de x; base en y = 0 (m) */
function compuertaRio(K, esc, ancho = 4, { alto = 2.2, abierta = 0.6 } = {}) {
  const M = metros(esc), g = new THREE.Group();
  [-1, 1].forEach(s => g.add(piedra(K, 0.8, alto + 0.6, 1.2, s * (ancho / 2 + 0.4), (alto + 0.6) / 2 - 0.6, 0, { tono: 'parda', esc, gr: 0.0015 })));
  const tabla = K.malla(K.caja(r2(M(ancho)), r2(M(alto * 0.8)), r2(M(0.16))), matTablas(K, M(ancho), M(alto), 'madera'), O(0.0012)); tabla.position.set(0, M(-0.6 + alto * 0.4 + abierta), 0); g.add(tabla);
  [-0.3, 0.3].forEach(f => pon(g, caja(K, r2(M(0.12)), r2(M(alto + 0.6)), r2(M(0.12)), NL.hierro, O(0.001)), M(f * ancho), M(alto * 0.5), M(0.14)));   // los vástagos dentados
  pon(g, K.malla(K.caja(r2(M(ancho + 1.8)), r2(M(0.16)), r2(M(1.3))), matTablas(K, M(ancho + 1.8), M(1.3), 'maderaL'), O(0.0012)), 0, M(alto + 0.08), M(0.75));   // la pasarela
  const ej = K.malla(K.cilindro(r2(M(0.1)), r2(M(0.1)), r2(M(ancho * 0.8)), 6), NL.hierroL, O(0.001)); ej.rotation.z = Math.PI / 2; ej.position.set(0, M(alto + 0.7), M(0.14)); g.add(ej);
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(0.16)), r2(M(0.7)), r2(M(0.16)), NL.maderaD, O(0.001)), s * M(ancho * 0.42), M(alto + 0.4), M(0.14)));
  const tor = K.malla(K.toro(r2(M(0.45)), r2(M(0.05)), Math.PI * 2, 0.6), NL.hierro, O(0.001)); tor.rotation.y = Math.PI / 2; tor.position.set(M(ancho * 0.42 + 0.2), M(alto + 0.7), M(0.14)); g.add(tor);
  [-1, 1].forEach(s => { pon(g, caja(K, r2(M(0.08)), r2(M(1.0)), r2(M(0.08)), NL.madera, O(0.001)), s * M(ancho / 2 + 0.8), M(alto + 0.6), M(1.35)); });
  pon(g, caja(K, r2(M(ancho + 1.6)), r2(M(0.08)), r2(M(0.08)), NL.maderaL, O(0.001)), 0, M(alto + 1.05), M(1.35));   // la baranda
  return g;
}
/* la garza real: gris, el cuello en S, el pico amarillo y la cresta negra; mide ~0,9 m (en m). Baja y sube la cabeza */
function garza(K, esc) {
  const M = metros(esc), g = new THREE.Group(), cuerpo = new THREE.Group(); g.add(cuerpo);
  [-0.08, 0.08].forEach(s => pon(g, K.malla(K.cilindro(r2(M(0.02)), r2(M(0.02)), r2(M(0.42)), 4), '#c3a24c', { sinTinta: true }), M(s), M(0.21), 0));
  const tr = K.malla(K.esfera(1, 0.6), '#a3a9ad', O(0.0008)); tr.scale.set(M(0.17), M(0.15), M(0.3)); tr.position.set(0, M(0.52), 0); tr.rotation.x = 0.35; cuerpo.add(tr);
  const al = K.malla(K.esfera(1, 0.6), '#7c858c', { sinTinta: true }); al.scale.set(M(0.18), M(0.11), M(0.27)); al.position.set(0, M(0.56), -M(0.04)); al.rotation.x = 0.4; cuerpo.add(al);
  const cuello = new THREE.Group(); cuello.position.set(0, M(0.6), M(0.2)); cuerpo.add(cuello);
  const cu = K.malla(K.cilindro(r2(M(0.04)), r2(M(0.055)), r2(M(0.36)), 6), '#e6e6e2', O(0.0006)); cu.position.y = M(0.16); cu.rotation.x = -0.35; cuello.add(cu);
  const ca = K.malla(K.esfera(r2(M(0.06)), 0.6), '#f1f0ec', O(0.0006)); ca.position.set(0, M(0.34), M(0.06)); cuello.add(ca);
  const pi = K.malla(K.cono(r2(M(0.025)), r2(M(0.2)), 5), '#d9a93a', { sinTinta: true }); pi.rotation.x = Math.PI / 2; pi.position.set(0, M(0.33), M(0.2)); cuello.add(pi);
  pon(cuello, caja(K, r2(M(0.02)), r2(M(0.02)), r2(M(0.16)), '#2a2a2c', { sinTinta: true }), 0, M(0.38), -M(0.02)).rotation.x = -0.5;
  g.userData.vivo = true; g.userData.animar = t => { const c = (t * 0.13) % 1; cuello.rotation.x = c < 0.25 ? Math.sin(c / 0.25 * Math.PI) * 0.9 : 0; };
  return g;
}
/* el pato real (el macho de cabeza verde o la hembra parda); en m */
function pato(K, esc, macho = true) {
  const M = metros(esc), g = new THREE.Group();
  const cu = K.malla(K.esfera(1, 0.6), macho ? '#b9b2a6' : '#8a6c4c', O(0.0006)); cu.scale.set(M(0.14), M(0.1), M(0.24)); cu.position.y = M(0.06); g.add(cu);
  const co = K.malla(K.esfera(1, 0.5), macho ? '#5b4a3c' : '#6d543c', { sinTinta: true }); co.scale.set(M(0.1), M(0.08), M(0.1)); co.position.set(0, M(0.1), -M(0.2)); g.add(co);
  const ca = K.malla(K.esfera(r2(M(0.075)), 0.6), macho ? '#2f6a4a' : '#7a5c40', O(0.0006)); ca.position.set(0, M(0.2), M(0.18)); g.add(ca);
  pon(g, caja(K, r2(M(0.06)), r2(M(0.025)), r2(M(0.1)), '#d8a23a', { sinTinta: true }), 0, M(0.19), M(0.28));
  if (macho) pon(g, K.malla(K.cilindro(r2(M(0.06)), r2(M(0.06)), r2(M(0.02)), 8), '#f1efe8', { sinTinta: true }), 0, M(0.13), M(0.15));
  return g;
}
/* las matas sobre el relieve: helechos, pasto alto y retamas en los puntos que se den ([x, z] en m) */
function matasEn(K, esc, puntos, alturaDe, { semilla = 1, tam = 0.8 } = {}) {
  const M = metros(esc), g = new THREE.Group(), geo = K.esfera(1, 0.4), o = new THREE.Object3D(), N = puntos.length;
  [[NL.helecho, 0], [NL.helechoD, 1], ['#9cb36a', 2]].forEach(([c, t]) => {
    const im = K.instancias(geo, c, N, { grosor: 0.0015 });
    puntos.forEach(([x, z], i) => { const r = M(tam * (0.55 + h3(semilla, i, t) * 0.8)), dx = (h3(i, t, semilla) - 0.5) * 1.4, dz = (h3(t, i, semilla + 2) - 0.5) * 1.4; o.position.set(M(x + dx), M(alturaDe(x + dx, z + dz)) + r * 0.2, M(z + dz)); o.scale.set(r, r * 0.6, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* los colores del desfiladero: la arenisca roja vieja en estratos, el musgo, la grava de la orilla, el pasto húmedo */
const ROCA_T = ['#a5846b', '#927460', '#b6977b', '#826757', '#bea286', '#9a7f6c'];
const MUSGO_T = ['#7f8c56', '#8c8a5f', '#6f804c', '#94966a'];
const GRAVA_T = ['#cbbf9f', '#bfb291', '#d6cbad', '#b7a888'];
const BOSQUE_T = ['#80a25f', '#87a866', '#7a9b58', '#8fae6c'];
function colorDesfiladero(aguaEn, { camino = () => false, bosque = () => false } = {}) {
  return (x, y, z, pend) => {
    const w = aguaEn(x, z), k = Math.floor(h3(Math.floor(x * 1.3), Math.floor(z * 1.3), 7) * 4);
    if (w !== null && y < w + 0.25) return pend > 0.3 ? '#6a5546' : GRAVA_T[k];
    if (pend > 0.42) { const b = Math.floor(y / 1.25 + h3(Math.floor(x / 5), Math.floor(z / 5)) * 0.8); return ROCA_T[((b % 6) + 6) % 6]; }
    if (pend > 0.24) return (h3(Math.floor(x / 4), Math.floor(z / 4), 3) < 0.55 ? MUSGO_T[k] : ROCA_T[((Math.floor(y / 1.25) % 6) + 6) % 6]);
    if (w !== null && y < w + 0.9) return GRAVA_T[k];
    if (camino(x, z)) return ['#d9c9a0', '#cfbd92', '#e0d1aa', '#cbb88c'][k];
    if (bosque(x, z)) return BOSQUE_T[k];
    return TONOS_PRADO[(k + Math.floor(h3(Math.floor(x / 3), Math.floor(z / 3), 2) * 5)) % 5];
  };
}
const ESTRATOS_ROJOS = { verde: '#6e8d4c', capas: ['#b08d6f', '#9c7c63', '#c09f80', '#8f735e'], alto: 1.5, fondo: PAL.corte2 };

/* ============================================================
   A · DUNDAFF LINN, EL AZUD, LA BOCA DEL TÚNEL Y EL LADE (a 3 m por baldosa)
   El río corre hacia +x. Río arriba (a la izquierda) el azud cruza el cauce en diagonal y lleva el agua a la toma, con
   su compuerta y su rejilla, en la boca del túnel que entra al cerro; el agua sigue bajo el cerro y sale por la otra
   boca, a la derecha, ya como el lade, que corre a nivel hacia los molinos. En medio, Dundaff Linn: el río salta unos
   3 m sobre un escalón de roca, partido en chorros por los peñascos.
   ============================================================ */
const EA = 3;
const RA = { z0: 0, z1: 17 };                                          // el cauce
const xAzud = z => -18 + (10 / 17) * z;                                 // la línea del azud
const xLinn = z => 6 + 0.1 * (z - 8.5);                                 // el labio de la cascada
const NIV_A = { arriba: -0.7, medio: -1.1, abajo: -4.0, lade: -0.35 };
const TOMA = { x0: -23, x1: -19, z0: -9, z1: 0 }, PORTAL_T = { x: -21, z: -6 };
const LADE_A = [{ x0: 2, x1: 6, z0: -13, z1: -3 }, { x0: 2, x1: 24, z0: -7, z1: -3 }], PORTAL_L = { x: 4, z: -11 };
const cerroZ = x => -6 - 5 * sstep(-12, -2, x);
function dentro(r, x, z, m = 0.001) { return x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m; }
function alturaA(x, z) {
  if (dentro(TOMA, x, z) && z > -7.5) return -1.9;
  if (LADE_A.some(r => dentro(r, x, z)) && !(z < PORTAL_L.z - 1.2)) return -1.2;
  const t = sstep(xLinn(z) - 0.35, xLinn(z) + 0.35, x), lecho = mezcla(-1.9, -4.7, t) + ruido(x, z, 2.2) * 0.25;
  // las orillas: la de la aldea (atrás, plana hasta el cerro) y la de enfrente (adelante, sube despacio)
  const cz = cerroZ(x);
  let orilla = z < RA.z0 ? (z < cz ? Math.min(11, (cz - z) * 1.25 + ruido(x, z) * 0.8) + Math.max(0, (cz - z - 4)) * 0.3 : 0.05 * ruido(x, z, 3))
    : 0.5 + (z - RA.z1) * 0.28 + ruido(x, z, 1.4) * 0.35;
  orilla = Math.max(orilla, z < RA.z0 && z < cz ? 0 : orilla);
  const d = z < RA.z0 ? RA.z0 - z : z > RA.z1 ? z - RA.z1 : -1, ancho = mezcla(2.2, 0.6, t);
  if (d < 0) return lecho;
  if (d >= ancho) return orilla;
  return mezcla(lecho, orilla, sstep(0, ancho, d));
}
function aguaA(x, z) {
  if (dentro(TOMA, x, z, -0.01) && z > -7.5) return NIV_A.arriba;
  if (LADE_A.some(r => dentro(r, x, z, -0.01))) return NIV_A.lade;
  if (z < RA.z0 - 3 || z > RA.z1 + 3) return null;
  return x < xAzud(z) ? NIV_A.arriba : x < xLinn(z) ? NIV_A.medio : NIV_A.abajo;
}
function dundaff(K) {
  const esc = EA, M = metros(esc), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group();
  const X0 = -24, X1 = 24, Z0 = -22, Z1 = 22, P = gentio(K, esc, gente_);
  const camino = (x, z) => z < -0.6 && z > -2.6 && x > -18 && !(x > 1.5 && x < 6.5 && z < -2.8);
  const bosque = (x, z) => z < cerroZ(x) - 0.5 || z > RA.z1 + 2.5;
  const rel = relieve(K, esc, { x0: X0, x1: X1, z0: Z0, z1: Z1, paso: 1, h: alturaA, agua: aguaA, col: colorDesfiladero(aguaA, { camino, bosque }), estratos: ESTRATOS_ROJOS });
  g.add(rel);
  // el agua: arriba del azud, entre el azud y la cascada, abajo; la toma y el lade
  const zA = RA.z0 - 3, zB = RA.z1 + 3;
  vivos.add(aguaPoli(K, esc, [[X0, zA], [xAzud(zA), zA], [xAzud(zB), zB], [X0, zB]], NIV_A.arriba, { flujo: [1, 0.15], vel: 0.03 }));
  vivos.add(aguaPoli(K, esc, [[xAzud(zA), zA], [xLinn(zA), zA], [xLinn(zB), zB], [xAzud(zB), zB]], NIV_A.medio, { flujo: [1, -0.1], vel: 0.07 }));
  vivos.add(aguaPoli(K, esc, [[xLinn(zA), zA], [X1, zA], [X1, zB], [xLinn(zB), zB]], NIV_A.abajo, { flujo: [1, 0.05], vel: 0.09 }));
  vivos.add(aguaPoli(K, esc, [[TOMA.x0, -7.5], [TOMA.x1, -7.5], [TOMA.x1, 0.5], [TOMA.x0, 0.5]], NIV_A.arriba, { flujo: [0, -1], vel: 0.06 }));
  LADE_A.forEach((r, i) => vivos.add(aguaPoli(K, esc, [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]], NIV_A.lade, { flujo: i ? [1, 0] : [0, 1], vel: 0.1 })));
  // el azud: el muro de sillares en diagonal, el agua que lo cruza en lámina y la espuma al pie
  const dA = new THREE.Vector2(10, 17).normalize(), nA = new THREE.Vector2(dA.y, -dA.x), angA = Math.atan2(nA.x, nA.y), angB = Math.atan2(-dA.y, dA.x);
  for (let s = -1.5; s < 21.5; s += 2) {
    const z = s * dA.y, x = xAzud(z), b = piedra(K, 2.05, 1.3, 1.1, 0, 0, 0, { tono: 'parda', esc, gr: 0.0015 }); b.position.set(M(x), M(-1.45), M(z)); b.rotation.y = angB; g.add(b);
    const cr = piedra(K, 2.05, 0.2, 1.3, 0, 0, 0, { tono: 'crema', esc, gr: 0.0012 }); cr.position.set(M(x), M(-0.78), M(z)); cr.rotation.y = angB; g.add(cr);
    if (z > RA.z0 - 0.5 && z < RA.z1 + 0.3) {
      const ca = caida(K, { esc, ancho: 2.1, alto: 0.42, avance: 0.5, vel: 1.1, espuma: false }); ca.position.set(M(x + nA.x * 0.6), M(-0.68), M(z + nA.y * 0.6)); ca.rotation.y = angA; vivos.add(ca);
    }
  }
  for (let s = 0; s < 19; s += 0.9) { const z = s * dA.y, x = xAzud(z) + nA.x * 1.3, es = K.malla(K.esfera(1, 0.4), s % 1.8 < 0.9 ? NL.espuma : NL.espumaD, { sinTinta: true, sombra: false }); es.scale.set(M(0.7), M(0.08), M(0.45)); es.position.set(M(x), M(NIV_A.medio + 0.02), M(z + nA.y * 1.3)); es.rotation.y = angB; if (z > 0 && z < 17) g.add(es); }
  vivos.add(espumaQueCorre(K, esc, { x0: -16, x1: -4, z0: 0.5, z1: 16, nivel: NIV_A.medio, flujo: [1, 0], vel: 1.4, n: 22, tam: 0.45, semilla: 4 }));
  // Dundaff Linn: los peñascos del labio, los chorros entre ellos, la espuma, la bruma chica y la corriente abajo
  const pe = [[1.7, 1.1], [6.3, 1.3], [10.9, 1.0], [15.1, 1.2]];
  pe.forEach(([z, r], i) => { const o = roca(K, r, { esc, semilla: i + 3, musgo: i % 2 === 0 }); o.position.set(M(xLinn(z) - 0.3), M(-1.3), M(z)); o.scale.y *= 1.2; g.add(o); });
  [[-0.2, 2.6], [4.0, 4.2], [8.6, 4.2], [13.0, 3.8], [16.6, 2.2]].forEach(([z, w], i) => {
    const ca = lamina(K, esc, { ancho: w, alto: 2.9, avance: 1.0 + h3(i, 2) * 0.4, vel: 1.1 + i * 0.07, semilla: i + 1 }); ca.position.set(M(xLinn(z) + 0.05), M(NIV_A.medio + 0.05), M(z)); ca.rotation.y = Math.PI / 2; vivos.add(ca);
  });
  vivos.add(bruma(K, esc, xLinn(8.5) + 1.6, NIV_A.abajo, 8.5, { ancho: 9, sube: 2.4, n: 8, vel: 0.1 }));
  vivos.add(espumaQueCorre(K, esc, { x0: 7.5, x1: 24, z0: 0.6, z1: 16.4, nivel: NIV_A.abajo, flujo: [1, 0], vel: 2.0, n: 30, tam: 0.6, semilla: 7 }));
  for (let i = 0; i < 9; i++) { const x = 10 + h3(i, 1) * 13, z = 1.5 + h3(i, 2) * 14, r = 0.6 + h3(i, 3) * 1.1, o = roca(K, r, { esc, semilla: i + 11, musgo: i % 3 === 0 }); o.position.set(M(x), M(NIV_A.abajo - 0.3), M(z)); g.add(o);
    const es = K.malla(K.esfera(1, 0.5), NL.espuma, { grosor: 0.0012, sombra: false }); es.scale.set(M(r * 1.2), M(0.08), M(r * 0.8)); es.position.set(M(x - r * 0.8), M(NIV_A.abajo + 0.02), M(z)); g.add(es); }
  for (let i = 0; i < 6; i++) { const x = -22 + h3(i, 4) * 14, z = 2 + h3(i, 5) * 14, r = 0.5 + h3(i, 6) * 0.6, o = roca(K, r, { esc, semilla: i + 20, musgo: true }); o.position.set(M(x), M(NIV_A.arriba - 0.45), M(z)); g.add(o); }
  // la toma: los muros de su canal, la compuerta con su pasarela, la rejilla y la boca del túnel en el cerro
  [[TOMA.x0 + 0.35], [TOMA.x1 - 0.35]].forEach(([x]) => { g.add(piedra(K, 0.7, 2.2, -7 - TOMA.z0 + 7.6, x, -0.8, (-6.6 + 0.6) / 2, { tono: 'parda', esc, gr: 0.0015 })); g.add(piedra(K, 0.84, 0.2, 7.2, x, 0.35, -3.0, { tono: 'crema', esc, gr: 0.0012 })); });
  const cp = compuertaRio(K, esc, TOMA.x1 - TOMA.x0 - 0.6, { alto: 1.6, abierta: 1.0 }); cp.position.set(M(PORTAL_T.x), M(-0.9), M(-1.0)); g.add(cp);
  const rej = new THREE.Group(); for (let i = 0; i < 10; i++) pon(rej, caja(K, r2(M(0.07)), r2(M(2.0)), r2(M(0.07)), NL.hierro, { sinTinta: true }), M(-1.45 + i * 0.32), M(0.6), 0).rotation.x = 0.25; pon(rej, caja(K, r2(M(3.2)), r2(M(0.12)), r2(M(0.12)), NL.hierroL, O(0.001)), 0, M(1.55), M(0.25)); rej.position.set(M(PORTAL_T.x), M(-1.2), M(-4.6)); g.add(rej);
  const pt = portal(K, esc, { ancho: 3.2, alto: 2.7, muro: 8, altoMuro: 5.4, fondo: 1.4, base: -1.2 }); pt.position.set(M(PORTAL_T.x), 0, M(PORTAL_T.z)); g.add(pt);
  // el lade: sus muros, la boca de salida, la pasarela de tablas y la corriente
  const muroLade = (w, d, x, z) => { g.add(piedra(K, w, 1.5, d, x, -0.5, z, { tono: 'parda', esc, gr: 0.0015 })); g.add(piedra(K, w + 0.14, 0.2, d + 0.14, x, 0.3, z, { tono: 'crema', esc, gr: 0.0012 })); };
  muroLade(0.7, 8.2, 2.35, -7.1); muroLade(0.7, 4.0, 5.65, -9.0); muroLade(18, 0.7, 15, -6.65); muroLade(22, 0.7, 13, -3.35);
  const pl = portal(K, esc, { ancho: 2.8, alto: 2.4, muro: 7, altoMuro: 5.0, fondo: 1.4, base: -1.0 }); pl.position.set(M(PORTAL_L.x), 0, M(PORTAL_L.z)); g.add(pl);
  vivos.add(espumaQueCorre(K, esc, { x0: 3, x1: 24, z0: -6.1, z1: -3.9, nivel: NIV_A.lade, flujo: [1, 0], vel: 1.6, n: 12, tam: 0.3, semilla: 9 }));
  const pas = new THREE.Group(); pon(pas, K.malla(K.caja(r2(M(1.6)), r2(M(0.14)), r2(M(5.2))), matTablas(K, M(1.6), M(5.2), 'maderaL'), O(0.0012)), 0, M(0.42), 0);
  [-1, 1].forEach(s => { pon(pas, caja(K, r2(M(0.07)), r2(M(0.07)), r2(M(5.2)), NL.madera, O(0.001)), s * M(0.75), M(1.4), 0); [-2.2, 0, 2.2].forEach(z => pon(pas, caja(K, r2(M(0.09)), r2(M(1.0)), r2(M(0.09)), NL.maderaD, O(0.001)), s * M(0.75), M(0.95), M(z))); });
  pas.position.set(M(15), 0, M(-5)); g.add(pas);
  // los árboles: robles, fresnos y hayas en el cerro; alisos y abedules en la orilla de enfrente (pocos: no tapan)
  for (let i = 0; i < 26; i++) {
    const x = X0 + 1.5 + h3(i, 31) * (X1 - X0 - 3), z = cerroZ(x) - 2.5 - h3(i, 32) * (cerroZ(x) - Z0 - 3.5);
    if (Math.abs(x - PORTAL_T.x) < 5 && z > -11) continue; if (Math.abs(x - PORTAL_L.x) < 5 && z > -15) continue;
    const H = 10 + h3(i, 33) * 6, a = arbolNL(K, ['roble', 'fresno', 'haya', 'roble', 'abedul'][i % 5], H / esc / 0.85, i + 1); a.position.set(M(x), M(alturaA(x, z)) - 0.02, M(z)); g.add(a);
  }
  [[-22, 20.2, 'aliso', 8], [-16.5, 21, 'abedul', 7], [-9, 21.2, 'aliso', 7.5], [-3.2, 21.4, 'abedul', 6.5], [-12.8, 20.4, 'aliso', 6]].forEach(([x, z, t, H], i) => { const a = arbolNL(K, t, H / esc / 0.85, i + 40); a.position.set(M(x), M(alturaA(x, z)) - 0.02, M(z)); g.add(a); });
  [[-12, -1.4, 'abedul', 6.5], [20, -1.2, 'aliso', 7], [-4, -4.8, 'aliso', 6.5]].forEach(([x, z, t, H], i) => { const a = arbolNL(K, t, H / esc / 0.85, i + 60); a.position.set(M(x), M(alturaA(x, z)) - 0.02, M(z)); g.add(a); });
  const pts = []; for (let i = 0; i < 90; i++) { const x = X0 + 1 + h3(i, 41) * (X1 - X0 - 2); pts.push([x, h3(i, 42) < 0.62 ? cerroZ(x) - 0.8 - h3(i, 43) * (cerroZ(x) - Z0 - 1.5) : RA.z1 + 1.6 + h3(i, 44) * 3]); }
  g.add(matasEn(K, esc, pts.filter(([x, z]) => !(Math.abs(x - PORTAL_T.x) < 4.5 && z > -9) && !(Math.abs(x - PORTAL_L.x) < 4 && z > -13)), alturaA, { semilla: 5 }));
  [[-17, 18.4], [-6, 18.3], [-21, -0.6], [14, 18.6]].forEach(([x, z], i) => { const j = juncos(K, M(4), M(0.9), { semilla: i + 3, alto: M(1.1) }); j.position.set(M(x), M(alturaA(x, z)), M(z)); g.add(j); });
  const gz = garza(K, esc); gz.position.set(M(12.4), M(NIV_A.abajo + 0.35), M(6.2)); gz.rotation.y = -2.2; vivos.add(gz);
  const rg = roca(K, 0.9, { esc, semilla: 30, musgo: false }); rg.position.set(M(12.4), M(NIV_A.abajo - 0.25), M(6.2)); g.add(rg);
  // la gente: el que cuida la toma en la pasarela, el del lade que limpia la boca, una madre con su hija que miran
  // la cascada, el pescador de truchas en la orilla de enfrente y la fila de la escuela por el camino de la orilla
  P(PORTAL_T.x + 1.0, -0.4, Math.PI - 0.3, { tipo: 'obrero', semilla: 3, pose: 'pertiga' }, 0.85);
  P(7.2, -9.4, -Math.PI / 2 - 0.4, { tipo: 'obrero', semilla: 6, pose: 'pertiga' }, 0);
  P(8.6, -1.0, 0.5, { tipo: 'obrera', semilla: 4, pose: 'quieto' }); P(9.5, -0.6, 0.9, { tipo: 'nina', semilla: 5, pose: 'narrar' });
  const pesc = P(13.5, 18.2, Math.PI + 0.2, { tipo: 'nino', semilla: 8, pose: 'pescar' }, alturaA(13.5, 18.2));
  const cana = K.malla(K.cilindro(r2(M(0.02)), r2(M(0.035)), r2(M(3.2)), 4), NL.maderaL, { sinTinta: true }); cana.position.set(M(13.3), M(alturaA(13.5, 18.2) + 1.6), M(16.9)); cana.rotation.x = -1.0; g.add(cana);
  const fila = [{ tipo: 'maestro' }, { tipo: 'ninoEscuela', semilla: 21 }, { tipo: 'ninaEscuela', semilla: 22 }, { tipo: 'ninoEscuela', semilla: 23 }, { tipo: 'ninaEscuela', semilla: 24 }].map((op, i) => { const o = P(0, 0, Math.PI / 2, { ...op, pose: 'andar' }); o.userData.paso = i === 0 ? 0 : 2.2 + (i - 1) * 1.3; o.userData.lado = i === 0 ? 0 : (i % 2 ? 0.4 : -0.4); return o; });
  const XA = -16, XB = 23, span = XB - XA;
  const mover = t => fila.forEach(o => { const s = ((t * 1.1 - o.userData.paso) % span + span) % span; o.position.set(M(XA + s), M(0.05), M(-1.6 + o.userData.lado)); const k = o.userData.k * Math.max(0.001, Math.min(1, s / 3, (span - s) / 3)); o.scale.setScalar(k); });
  mover(10); gente_.userData.animar = t => mover(10 + t);
  pieza.add(pt, pl, cp);
  return { g, vivos, gente: gente_, pieza };
}

/* ============================================================
   B · CORRA LINN: LA GRAN CASCADA EN SU DESFILADERO (a 6 m por baldosa)
   El desfiladero corre en diagonal, de la esquina del fondo a la del frente, de cara a la cámara, y el río baja hacia
   ella en tres saltos: 5 m, el grande de 18 y 3 m, unos 26 en total. A la izquierda, sobre el borde, las ruinas del
   castillo de Corra; a la derecha, el pabellón del mirador, el sendero y la baranda de los visitantes; los dos bordes
   con bosque de robles, fresnos y abedules, y abedules colgados de las cornisas.
   Coordenadas propias: u a lo largo del río (hacia la cámara), v a lo ancho (hacia la derecha de la pantalla).
   ============================================================ */
const EB = 6, R2 = Math.SQRT1_2;
const aUV = (x, z) => [(x + z) * R2, (x - z) * R2], aXZ = (u, v) => [(u + v) * R2, (u - v) * R2];
const LIP = [-24, -15, -5], NIV_B = [26, 21, 3, 0];
const ejeB = u => 2.5 * Math.sin(u * 0.05);
const anchoB = u => u < LIP[0] ? 7.5 : u < LIP[2] ? 9 + (u - LIP[0]) * 0.04 : 10 + (u - LIP[2]) * 0.1;
const nivelB = u => u < LIP[0] ? NIV_B[0] : u < LIP[1] ? NIV_B[1] : u < LIP[2] ? NIV_B[2] : NIV_B[3];
function alturaBuv(u, v) {
  const w = nivelB(u), lecho = w - 1.3 + ruido(u, v, 1.8) * 0.4, d = Math.abs(v - ejeB(u)) - anchoB(u);
  const izq = v < ejeB(u), tope = izq ? 40 - (u + 60) * 0.12 : 37 - (u + 60) * 0.17;
  if (d < 0) return lecho;
  // la pared: cornisas de arenisca (escalones de unos 3 m que asoman), más tendida arriba
  const W = izq ? 8 : 10, t = sstep(0, W, d), base = mezcla(lecho, tope, Math.pow(t, 0.7));
  const esc3 = Math.round(base / 3.2) * 3.2, cornisa = mezcla(base, esc3, 0.55 * (1 - t * 0.6));
  if (d < W) return cornisa + ruido(u, v, 3) * 0.6;
  return tope + ruido(u, v, 0.8) * 1.3;
}
const alturaB = (x, z) => alturaBuv(...aUV(x, z));
function aguaB(x, z) { const [u, v] = aUV(x, z); return Math.abs(v - ejeB(u)) < anchoB(u) + 4 ? nivelB(u) : null; }
function corra(K) {
  const esc = EB, M = metros(esc), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group();
  const X0 = -42, X1 = 42, Z0 = -42, Z1 = 42, P = gentio(K, esc, gente_), DIAG = Math.PI / 4, FL = [R2, R2];
  const enUV = (u, v) => aXZ(u, ejeB(u) + v);                         // v medido desde el eje del río
  const sendero = (x, z) => { const [u, v] = aUV(x, z), s = ejeB(u) + anchoB(u) + 15 + Math.sin(u * 0.12) * 2; return Math.abs(v - s) < 1.1 && u > -40; };
  const bosque = (x, z) => { const [u, v] = aUV(x, z); return Math.abs(v - ejeB(u)) > anchoB(u) + 10; };
  g.add(relieve(K, esc, { x0: X0, x1: X1, z0: Z0, z1: Z1, paso: 1.5, h: alturaB, agua: aguaB, col: colorDesfiladero(aguaB, { camino: sendero, bosque }), estratos: ESTRATOS_ROJOS }));
  // el agua de los cuatro tramos (polígonos a lo largo del eje, más anchos que el cauce: las paredes los tapan)
  const tramo = (ua, ub, nivel, vel) => { const w = Math.max(anchoB(ua), anchoB(ub)) + 4; vivos.add(aguaPoli(K, esc, [enUV(ua, -w), enUV(ub, -w), enUV(ub, w), enUV(ua, w)], nivel, { flujo: FL, vel, caja: [X0, X1, Z0, Z1] })); };
  tramo(-62, LIP[0], NIV_B[0], 0.06); tramo(LIP[0], LIP[1], NIV_B[1], 0.05); tramo(LIP[1], LIP[2], NIV_B[2], 0.08); tramo(LIP[2], 62, NIV_B[3], 0.07);
  // los tres saltos: las láminas partidas por peñascos, la espuma y la bruma del grande
  const salto = (ul, alto, chorros, avance) => chorros.forEach(([dv, w], i) => {
    const ca = lamina(K, esc, { ancho: w, alto, avance: avance * (0.85 + h3(i, ul) * 0.3), vel: 0.8 + i * 0.08, semilla: i + ul }), [x, z] = enUV(ul - 0.1, dv);
    ca.position.set(M(x), M(nivelB(ul - 0.5) + 0.05), M(z)); ca.rotation.y = DIAG; vivos.add(ca);
  });
  salto(LIP[0], 5, [[-4.4, 5.0], [0.6, 5.6], [5.4, 3.8]], 1.6);
  salto(LIP[1], 18, [[-5.0, 6.6], [1.4, 7.4], [7.0, 3.4]], 4.4);
  salto(LIP[2], 3, [[-5.4, 6.2], [1, 6.8], [6.8, 4.6]], 1.2);
  [[LIP[0], -2, 1.8], [LIP[0], 3.4, 1.6], [LIP[1], -1.6, 2.2], [LIP[1], 5.4, 1.8], [LIP[1], -8.6, 2.6], [LIP[2], -2.2, 1.7], [LIP[2], 4.2, 1.9], [LIP[2], -8.6, 1.6]].forEach(([ul, dv, r], i) => {
    const o = roca(K, r, { esc, semilla: i + 2, musgo: i % 2 === 0 }), [x, z] = enUV(ul - 0.5, dv); o.position.set(M(x), M(nivelB(ul - 0.5) - 0.6), M(z)); o.scale.y *= 1.6; g.add(o);
  });
  { const [x, z] = enUV(LIP[1] + 3, 0); vivos.add(bruma(K, esc, x, NIV_B[2], z, { ancho: 16, sube: 13, n: 11, vel: 0.07, semilla: 2, dir: FL })); }
  { const [x, z] = enUV(LIP[2] + 2, 0); vivos.add(bruma(K, esc, x, NIV_B[3], z, { ancho: 12, sube: 4, n: 7, vel: 0.1, semilla: 5, dir: FL })); }
  const espuma = (u0, u1, nivel, vel, n, tam, s, w) => vivos.add(espumaQueCorre(K, esc, { x0: u0, x1: u1, z0: -w, z1: w, nivel, vel, n, tam, semilla: s, mapa: enUV, ang: -DIAG }));
  espuma(LIP[1] + 1, LIP[2] - 0.5, NIV_B[2], 1.4, 18, 1.2, 3, 8); espuma(LIP[2] + 1, 60, NIV_B[3], 2.4, 40, 1.0, 6, 10); espuma(-58, LIP[0] - 0.5, NIV_B[0], 1.8, 16, 0.8, 8, 6); espuma(LIP[0] + 0.5, LIP[1] - 0.5, NIV_B[1], 1.2, 8, 0.8, 9, 7);
  for (let i = 0; i < 12; i++) { const u = LIP[2] + 4 + h3(i, 1) * 50, [x, z] = enUV(u, (h3(i, 2) - 0.5) * anchoB(u) * 1.6), r = 1 + h3(i, 3) * 1.6, o = roca(K, r, { esc, semilla: i + 12, musgo: i % 3 === 0 }); o.position.set(M(x), M(-0.5), M(z)); g.add(o); }
  // las ruinas del castillo de Corra, sobre el borde de la izquierda, encima de los saltos
  const [cx, cz] = enUV(-26, -anchoB(-26) - 14), cy = alturaB(cx, cz) - 0.6, cas = new THREE.Group();
  const muro = (w, h, d, x, z) => cas.add(piedra(K, w, h, d, x, h / 2, z, { tono: 'parda', esc, gr: 0.002 }));
  muro(11, 9.5, 1.2, 0, 4); muro(1.2, 12.5, 9, 5.4, 0); muro(1.2, 7, 9, -5.4, 0); muro(11, 13.5, 1.2, 0, -4);
  [[-3.5, 9.5], [-1.5, 8.2], [1.5, 10.5], [3.6, 7.6]].forEach(([x, h]) => cas.add(piedra(K, 2, 1.2, 1.2, x, h + 0.6, 4, { tono: 'parda', esc, gr: 0.002 })));   // el remate roto
  [[2, 10.9], [-2, 12.9]].forEach(([z, h]) => cas.add(piedra(K, 1.2, 1.4, 1.8, 5.4, h + 0.7, z, { tono: 'parda', esc, gr: 0.002 })));
  [[-2.5, 2.5], [2.5, 2.5], [0, 6.2], [-3, 6.8]].forEach(([x, y]) => pon(cas, caja(K, r2(M(0.8)), r2(M(1.3)), r2(M(0.1)), NL.hueco, { sinTinta: true }), M(x), M(y), M(4.62)));
  [[-1.8, 3], [2, 7.4], [-2.4, 10]].forEach(([z, y]) => pon(cas, caja(K, r2(M(0.1)), r2(M(1.3)), r2(M(0.8)), NL.hueco, { sinTinta: true }), M(6.02), M(y), M(z)));
  for (let i = 0; i < 10; i++) { const o = K.malla(K.esfera(1, 0.5), ['#4b6b36', '#5b7d40', '#3f5c2e'][i % 3], O(0.0015)); const r = M(0.9 + h3(i, 2) * 0.9); o.scale.set(r, r * 1.6, r * 0.5); o.position.set(M(-4 + h3(i, 3) * 9), M(1.5 + h3(i, 4) * 7), M(4.7)); cas.add(o); }   // la hiedra
  for (let i = 0; i < 6; i++) { const o = K.malla(K.roca(r2(M(0.9 + h3(i, 5) * 0.8)), i + 2), ['#8e7a66', '#a08a73', '#7c6a59'][i % 3], O(0.0015)); o.scale.y = 0.5; o.position.set(M(-6 + h3(i, 6) * 14), M(0.3), M(5.5 + h3(i, 7) * 2)); cas.add(o); }
  cas.position.set(M(cx), M(cy), M(cz)); cas.rotation.y = -0.3; g.add(cas); pieza.add(cas);
  // el pabellón del mirador en el borde de la derecha, frente al salto grande, y la baranda al borde
  const [px, pz] = enUV(-22, anchoB(-22) + 18), py = alturaB(px, pz) - 0.2, pab = new THREE.Group();
  pab.add(piedra(K, 5, 4.2, 5, 0, 2.1, 0, { tono: 'arenisca', esc, gr: 0.002 }));
  pab.add(piedra(K, 5.4, 0.35, 5.4, 0, 4.2, 0, { tono: 'crema', esc, gr: 0.0015 }));
  const tp = techoPizarra(K, 5.4, 5.4, 2.6, { esc, vuelo: 0.3 }); tp.position.y = M(4.35); pab.add(tp);
  enCara(pab, puertaNL(K, 1.2, 2.3, { esc }), 'z', 1, 2.5, 0, 0.05, esc);
  enCara(pab, ventanaGuillotina(K, 1.1, 1.6, { esc }), 'x', 1, 2.5, 0, 1.2, esc);
  pab.position.set(M(px), M(py), M(pz)); pab.rotation.y = -DIAG - Math.PI / 2 + 0.4; g.add(pab); pieza.add(pab);
  const bar = new THREE.Group(), vB = anchoB(-12) + 10.5, puntoB = u => { const [x, z] = enUV(u, vB); return [x, alturaB(x, z), z]; };
  for (let i = 0; i < 8; i++) { const [x, y, z] = puntoB(-17 + i * 1.6); pon(bar, caja(K, r2(M(0.15)), r2(M(1.1)), r2(M(0.15)), NL.maderaD, O(0.001)), M(x), M(y + 0.5), M(z)); }
  { const [xa, ya, za] = puntoB(-17), [xb, yb, zb] = puntoB(-17 + 7 * 1.6), L = Math.hypot(xb - xa, zb - za), r = caja(K, r2(M(0.12)), r2(M(0.12)), r2(M(L)), NL.madera, O(0.001)); r.position.set(M((xa + xb) / 2), M((ya + yb) / 2 + 1.05), M((za + zb) / 2)); r.rotation.y = DIAG; bar.add(r); }
  g.add(bar);
  // los árboles: los dos bordes con bosque y abedules chicos colgados de las cornisas
  let n = 0;
  for (let i = 0; i < 220 && n < 54; i++) {
    const x = X0 + 2 + h3(i, 51) * (X1 - X0 - 4), z = Z0 + 2 + h3(i, 52) * (Z1 - Z0 - 4), [u, v] = aUV(x, z), d = Math.abs(v - ejeB(u)) - anchoB(u);
    if (d < 9) continue; if (Math.hypot(x - cx, z - cz) < 10 || (Math.hypot(x - cx, z - cz) < 20 && x + z > cx + cz) || Math.hypot(x - px, z - pz) < 6 || sendero(x, z)) continue;
    if (v > ejeB(u) && u > -20 && u < -4 && d < 16) continue;   // el mirador queda despejado
    const H = 11 + h3(i, 53) * 7, a = arbolNL(K, ['roble', 'fresno', 'haya', 'roble', 'abedul', 'fresno'][i % 6], H / esc / 0.85, i + 1); a.position.set(M(x), M(alturaB(x, z)) - 0.02, M(z)); g.add(a); n++;
  }
  for (let i = 0; i < 18; i++) {   // en las cornisas de la pared
    const u = -55 + h3(i, 61) * 105, s = h3(i, 62) < 0.5 ? -1 : 1, [x, z] = enUV(u, s * (anchoB(u) + 2.5 + h3(i, 63) * 4));
    const a = arbolNL(K, i % 3 ? 'abedul' : 'aliso', (5 + h3(i, 64) * 3) / esc / 0.85, i + 80); a.position.set(M(x), M(alturaB(x, z)) - 0.02, M(z)); g.add(a);
  }
  const pts = []; for (let i = 0; i < 150; i++) { const x = X0 + 1 + h3(i, 71) * (X1 - X0 - 2), z = Z0 + 1 + h3(i, 72) * (Z1 - Z0 - 2), [u, v] = aUV(x, z); if (Math.abs(v - ejeB(u)) - anchoB(u) > 8) pts.push([x, z]); }
  g.add(matasEn(K, esc, pts, alturaB, { semilla: 9, tam: 1.3 }));
  // la gente: Owen con sus visitantes en la baranda; una pintora con su caballete; dos niños asomados a la otra orilla
  const mira = -DIAG - Math.PI / 2 - 0.5;   // hacia el salto grande, al otro lado
  const sobre = (u, dv, rot, op) => { const [x, z] = enUV(u, vB + dv); return P(x, z, rot, op, alturaB(x, z)); };
  sobre(-15.4, 1.2, mira, { tipo: 'owen', pose: 'narrar' }); sobre(-13.8, 1.6, mira + 0.2, { tipo: 'visitante', pose: 'quieto' }); sobre(-12.2, 1.3, mira - 0.1, { tipo: 'obrera', semilla: 12, pose: 'quieto' });
  sobre(-9.4, 2.8, mira + 0.3, { tipo: 'visitante', semilla: 3, pose: 'pintar' });
  const cab = new THREE.Group(); [[-0.3, 0.2], [0.3, 0.2], [0, -0.35]].forEach(([dx, dz]) => { const p = caja(K, r2(M(0.06)), r2(M(1.6)), r2(M(0.06)), NL.madera, { sinTinta: true }); p.position.set(M(dx), M(0.75), M(dz)); p.rotation.set(dz * 0.4, 0, -dx * 0.4); cab.add(p); });
  pon(cab, caja(K, r2(M(0.8)), r2(M(0.6)), r2(M(0.04)), '#e9e0c8', O(0.0008)), 0, M(1.2), M(0.12)).rotation.x = -0.15;
  { const [x, z] = enUV(-10.3, vB + 2.0); cab.position.set(M(x), M(alturaB(x, z)), M(z)); cab.rotation.y = mira + 0.3; g.add(cab); }
  { const vI = -(anchoB(-20) + 8.6); [[-19, 0, 'nino', 15, 'senal'], [-17.6, -0.6, 'nina', 16, 'quieto']].forEach(([u, dv, tipo, s, pose]) => { const [x, z] = enUV(u, vI + dv); P(x, z, -DIAG + Math.PI / 2 + 0.3, { tipo, semilla: s, pose }, alturaB(x, z)); }); }
  return { g, vivos, gente: gente_, pieza };
}

/* ============================================================
   C · EL RÍO MANSO Y LA ORILLA DE LAS LAVANDERAS (a 2,5 m por baldosa)
   Atrás, el lade entre sus muros con el puente de tablas y la ladera; en medio, la orilla: el camino, las tinas donde
   se pisa la ropa, el caldero al fuego, las sábanas que se blanquean en el pasto y la ropa tendida; adelante, el Clyde
   ancho y manso con el vado de grava donde chapotean los niños, los patos y el bote amarrado.
   ============================================================ */
const EC = 2.5;
function orilla(K) {
  const esc = EC, M = metros(esc), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group();
  const X0 = -20, X1 = 20, P = gentio(K, esc, gente_);
  const LADE = { z0: -13, z1: -8 }, ORI = { z0: -8, z1: 1 }, RIO = { z0: 1, z1: 15 }, ENF = { z0: 15, z1: 19 }, LAD = { z0: -22, z1: -13 };
  // el suelo: la orilla de la aldea, la de enfrente y la franja de la ladera; el agua del lade y del río
  g.add(suelo(K, X1 - X0, ORI.z1 - ORI.z0, 0, (ORI.z0 + ORI.z1) / 2, { esc, tipo: 'prado', flores: 4, semilla: 3 }));
  g.add(suelo(K, X1 - X0, ENF.z1 - ENF.z0, 0, (ENF.z0 + ENF.z1) / 2, { esc, tipo: 'prado', flores: 3, semilla: 8 }));
  pon(g, K.malla(K.caja(r2(M(X1 - X0)), 0.004, r2(M(1.8))), NL.camino, { sinTinta: true, sombra: false }), 0, 0.003, M(-6.2));
  vivos.add(canal(K, X1 - X0, LADE.z1 - LADE.z0, 0, (LADE.z0 + LADE.z1) / 2, { esc, nivel: -0.35, vel: 0.12, flujo: [1, 0] }));
  vivos.add(espumaQueCorre(K, esc, { x0: X0, x1: X1, z0: -11.8, z1: -9.2, nivel: -0.35, flujo: [1, 0], vel: 1.4, n: 10, tam: 0.22, semilla: 2 }));
  vivos.add(aguaTurba(K, X1 - X0, RIO.z1 - RIO.z0, 0, (RIO.z0 + RIO.z1) / 2, { esc, nivel: -0.45, flujo: [1, 0.04], vel: 0.025 }));
  // las riberas de cantos y el vado de grava junto a la orilla de la aldea
  [[RIO.z0, 1], [RIO.z1, -1]].forEach(([z, s]) => { const b = K.malla(K.caja(r2(M(X1 - X0)), r2(M(0.5)), r2(M(1.2))), '#cbbf9f', { grosor: 0.004 }); b.position.set(0, -M(0.22), M(z + s * 0.35)); b.rotation.x = s * 0.35; g.add(b); });
  const vado = K.malla(propia(new THREE.CylinderGeometry(1, 1, 1, 20)), '#d3c6a5', { grosor: 0.003, sombra: false }); vado.scale.set(M(6.5), M(0.3), M(2.4)); vado.position.set(M(4), -M(0.5), M(2.4)); g.add(vado);
  for (let i = 0; i < 14; i++) { const o = K.malla(K.roca(r2(M(0.18 + h3(i, 3) * 0.2)), i % 5 + 1), [NL.roca, NL.rocaL, NL.rocaD][i % 3], O(0.0012)); o.position.set(M(-1.5 + h3(i, 1) * 11), -M(0.4), M(1.4 + h3(i, 2) * 2.4)); g.add(o); }
  vivos.add(espumaQueCorre(K, esc, { x0: X0, x1: X1, z0: 4, z1: 14, nivel: -0.45, flujo: [1, 0], vel: 0.7, n: 16, tam: 0.3, semilla: 5 }));
  // la ladera de atrás, con su bosque
  const lad = new THREE.Group();
  const yL = z => { const dz = LAD.z1 - z; return dz < 2 ? dz * 0.3 : 0.6 + (dz - 2) * 0.9; };
  g.add(suelo(K, X1 - X0, 1.2, 0, LAD.z1 + 0.6 - 1.2, { esc, tipo: 'prado', semilla: 2 }));
  const ladera_ = (() => { const sh = new THREE.Shape(), perfil = [[LAD.z1 - 0.6, 0], [LAD.z1 - 2, 0.6], [LAD.z1 - 5, 3.3], [LAD.z1 - 9, 6.9]], base = -0.34; sh.moveTo(-M(perfil[0][0]), base); perfil.forEach(([z, y]) => sh.lineTo(-M(z), M(y))); sh.lineTo(-M(perfil[perfil.length - 1][0]), base); sh.closePath(); const geo = propia(new THREE.ExtrudeGeometry(sh, { depth: r2(M(X1 - X0)), bevelEnabled: false })); geo.rotateY(Math.PI / 2); geo.translate(-M(X1 - X0) / 2, 0, 0); return K.malla(geo, [K.mat(PAL.corte1), K.mat(NL.prado)], O(0.02)); })();
  lad.add(ladera_); g.add(lad);
  for (let i = 0; i < 16; i++) { const x = X0 + 1.5 + h3(i, 11) * (X1 - X0 - 3), dz = 2.5 + h3(i, 12) * 6.5, z = LAD.z1 - dz, H = 7.5 + h3(i, 13) * 4, a = arbolNL(K, ['roble', 'fresno', 'haya', 'abedul'][i % 4], H / esc / 0.85, i + 1); a.position.set(M(x), M(yL(z)) - 0.02, M(z)); g.add(a); }
  [[-18, 17.2, 'aliso', 8], [-11, 17.8, 'aliso', 7], [10, 17.4, 'abedul', 7], [17.5, 17.6, 'aliso', 8.5], [-3, 18.2, 'abedul', 6]].forEach(([x, z, t, H], i) => { const a = arbolNL(K, t, H / esc / 0.85, i + 30); a.position.set(M(x), 0, M(z)); g.add(a); });
  [[-14, 15.8], [2, 15.9], [14, 15.7]].forEach(([x, z], i) => { const j = juncos(K, M(4.5), M(0.8), { semilla: i + 4, alto: M(1.0) }); j.position.set(M(x), 0, M(z)); g.add(j); });
  [[-17, 0.6], [15, 0.7]].forEach(([x, z], i) => { const j = juncos(K, M(3.5), M(0.6), { semilla: i + 9, alto: M(0.9) }); j.position.set(M(x), 0, M(z)); g.add(j); });
  // el puente de tablas sobre el lade, con su baranda
  const pte = new THREE.Group(), Lp = LADE.z1 - LADE.z0 + 1.2;
  pon(pte, K.malla(K.caja(r2(M(1.5)), r2(M(0.12)), r2(M(Lp))), matTablas(K, M(1.5), M(Lp), 'maderaL'), O(0.0012)), 0, M(0.5), 0);
  [-1, 1].forEach(s => { pon(pte, caja(K, r2(M(0.07)), r2(M(0.07)), r2(M(Lp)), NL.madera, O(0.001)), s * M(0.72), M(1.45), 0); [-Lp / 2 + 0.2, 0, Lp / 2 - 0.2].forEach(z => pon(pte, caja(K, r2(M(0.09)), r2(M(1.0)), r2(M(0.09)), NL.maderaD, O(0.001)), s * M(0.72), M(1.0), M(z))); });
  [-1, 1].forEach(s => pon(pte, caja(K, r2(M(0.25)), r2(M(0.25)), r2(M(Lp)), NL.maderaD, O(0.001)), s * M(0.6), M(0.32), 0));
  pte.position.set(M(-6), 0, M((LADE.z0 + LADE.z1) / 2)); g.add(pte); pieza.add(pte);
  // la colada: dos tinas donde se pisa la ropa, el caldero al fuego con su trípode, los cestos, el banco
  const tina = (x, z) => { const t = new THREE.Group(); const cu = K.malla(K.cilindro(r2(M(0.62)), r2(M(0.5)), r2(M(0.55)), 14), NL.madera, O(0.0012)); cu.position.y = M(0.28); t.add(cu); [0.12, 0.42].forEach(y => { const ar = K.malla(K.toro(r2(M(0.58)), r2(M(0.03)), Math.PI * 2, 0.6), NL.hierro, { sinTinta: true }); ar.rotation.x = Math.PI / 2; ar.position.y = M(y); t.add(ar); }); const ag = K.malla(K.cilindro(r2(M(0.56)), r2(M(0.56)), 0.003, 14), '#cfc6b2', { sinTinta: true }); ag.position.y = M(0.48); t.add(ag); for (let i = 0; i < 4; i++) { const r = K.malla(K.esfera(1, 0.4), i % 2 ? NL.lino : NL.algodon, { sinTinta: true }); r.scale.set(M(0.25), M(0.06), M(0.18)); r.position.set(M((h3(i, x) - 0.5) * 0.6), M(0.5), M((h3(x, i) - 0.5) * 0.6)); t.add(r); } t.position.set(M(x), 0, M(z)); g.add(t); };
  tina(-1.5, -2.6); tina(1.2, -3.4);
  const cal = new THREE.Group(); [0, 2.1, 4.2].forEach(a => { const p = caja(K, r2(M(0.06)), r2(M(1.7)), r2(M(0.06)), NL.maderaD, { sinTinta: true }); p.position.set(M(Math.cos(a) * 0.45), M(0.8), M(Math.sin(a) * 0.45)); p.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); cal.add(p); });
  const ol = K.malla(K.esfera(r2(M(0.38)), 0.7), NL.hierro, O(0.0012)); ol.scale.y = 0.8; ol.position.y = M(0.62); cal.add(ol);
  for (let i = 0; i < 5; i++) { const l = caja(K, r2(M(0.7)), r2(M(0.1)), r2(M(0.1)), NL.tronco, { sinTinta: true }); l.position.set(0, M(0.1), 0); l.rotation.y = i * 1.25; cal.add(l); }
  const fu = K.malla(K.cono(r2(M(0.22)), r2(M(0.4)), 6), '#f2a23a', { sinTinta: true, emissive: '#c25a12' }); fu.position.y = M(0.32); cal.add(fu);
  const hu = humo(K, esc, { sube: 4.5, ancho: 0.5, n: 6, vel: 0.2, deriva: [1.6, -0.3], semilla: 4 }); hu.position.y = M(1.0); cal.add(hu);
  cal.position.set(M(4.2), 0, M(-4.4)); vivos.add(cal);
  const cesto = (x, z, lleno) => { const c = new THREE.Group(); pon(c, K.malla(K.cilindro(r2(M(0.42)), r2(M(0.32)), r2(M(0.35)), 10), '#b58d55', O(0.0012)), 0, M(0.18), 0); if (lleno) for (let i = 0; i < 3; i++) { const r = K.malla(K.esfera(1, 0.4), i % 2 ? NL.algodon : NL.linoD, { sinTinta: true }); r.scale.set(M(0.25), M(0.1), M(0.2)); r.position.set(M((i - 1) * 0.15), M(0.38), 0); c.add(r); } c.position.set(M(x), 0, M(z)); g.add(c); };
  cesto(-3.2, -3.3, true); cesto(2.6, -2.2, true); cesto(-0.2, -4.6, false);
  // las sábanas que se blanquean al sol sobre el pasto, sujetas con piedras
  [[-12.5, -2.6, 0.1], [-9.8, -2.0, -0.08], [-11.2, -4.8, 0.05], [-14.4, -4.4, -0.1]].forEach(([x, z, r], i) => { const s = K.malla(K.caja(r2(M(2.2)), 0.004, r2(M(1.5))), i % 2 ? NL.algodon : '#f1ece0', O(0.0006)); s.position.set(M(x), 0.006, M(z)); s.rotation.y = r; g.add(s); [[-1, -1], [1, 1]].forEach(([a, b]) => { const p = K.malla(K.roca(r2(M(0.12)), i + 2), NL.rocaD, { sinTinta: true }); p.position.set(M(x + a * 1.05), 0.01, M(z + b * 0.7)); g.add(p); }); });
  // la ropa tendida entre postes: camisas, enaguas, medias y una sábana, que la brisa mueve
  const tend = new THREE.Group(), XT0 = 8, XT1 = 17, ZT = -6.8, YT = 1.9;
  [XT0, (XT0 + XT1) / 2, XT1].forEach(x => pon(tend, caja(K, r2(M(0.1)), r2(M(YT + 0.2)), r2(M(0.1)), NL.maderaD, O(0.001)), M(x), M((YT + 0.2) / 2), M(ZT)));
  pon(tend, K.malla(K.cilindro(r2(M(0.012)), r2(M(0.012)), r2(M(XT1 - XT0)), 3), '#d9cfb8', { sinTinta: true }), M((XT0 + XT1) / 2), M(YT), M(ZT)).rotation.z = Math.PI / 2;
  const prendas = [];
  [[8.7, 0.55, 0.75, NL.algodon], [9.6, 0.5, 0.65, NL.lino], [10.5, 0.24, 0.5, NL.gris], [11.1, 0.24, 0.5, NL.gris], [12.3, 1.5, 1.1, '#f3eee2'], [13.9, 0.6, 0.8, NL.azul], [14.9, 0.55, 0.9, NL.rojoR], [15.9, 0.5, 0.65, NL.linoD]].forEach(([x, w, h, c], i) => {
    const pv = new THREE.Group(); pv.position.set(M(x), M(YT), M(ZT));
    pon(pv, K.malla(K.caja(r2(M(w)), r2(M(h)), r2(M(0.02))), c, O(0.0006)), 0, -M(h / 2), 0);
    if (i === 0 || i === 1 || i === 7) [-1, 1].forEach(s => pon(pv, K.malla(K.caja(r2(M(0.18)), r2(M(0.35)), r2(M(0.02))), c, { sinTinta: true }), s * M(w / 2 + 0.07), -M(0.18), 0));
    pon(pv, caja(K, r2(M(0.03)), r2(M(0.08)), r2(M(0.04)), NL.maderaL, { sinTinta: true }), 0, M(0.02), 0);
    tend.add(pv); prendas.push(pv);
  });
  tend.userData.vivo = true; tend.userData.animar = t => prendas.forEach((p, i) => { p.rotation.x = -0.12 - 0.12 * Math.sin(t * 1.7 + i * 0.9); p.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
  vivos.add(tend);
  // el bote amarrado a su estaca en la orilla
  const bote = new THREE.Group(); const casco = K.malla(propia(new THREE.CylinderGeometry(1, 1, 1, 12, 1, true, Math.PI / 2, Math.PI)), NL.madera, { grosor: 0.002, side: THREE.DoubleSide }); casco.rotation.z = Math.PI / 2; casco.rotation.y = 0; casco.scale.set(M(0.5), M(3.6), M(0.7)); casco.rotation.set(0, 0, Math.PI / 2); casco.position.y = M(0.3); bote.add(casco);
  [-0.8, 0.6].forEach(x => pon(bote, caja(K, r2(M(0.25)), r2(M(0.06)), r2(M(1.2)), NL.maderaL, O(0.0008)), M(x), M(0.25), 0));
  const remo = caja(K, r2(M(2.6)), r2(M(0.05)), r2(M(0.08)), NL.maderaL, { sinTinta: true }); remo.position.set(0, M(0.32), M(0.45)); remo.rotation.y = 0.25; bote.add(remo);
  bote.position.set(M(-15.5), M(-0.45), M(2.6)); bote.rotation.y = 0.15; vivos.add(bote);
  bote.userData.vivo = true; bote.userData.animar = t => { bote.rotation.z = 0.03 * Math.sin(t * 1.1); bote.position.y = M(-0.45) + 0.003 * Math.sin(t * 1.4); };
  pon(g, caja(K, r2(M(0.14)), r2(M(1.1)), r2(M(0.14)), NL.maderaD, O(0.001)), M(-15.8), M(0.2), M(0.6));
  pon(g, K.malla(K.cilindro(r2(M(0.015)), r2(M(0.015)), r2(M(2.2)), 3), '#cbbf9f', { sinTinta: true }), M(-15.7), M(0.0), M(1.6)).rotation.x = 1.25;
  // los patos que bajan con la corriente
  const patos = [true, false, false, true, false].map((m, i) => { const p = pato(K, esc, m); vivos.add(p); return p; });
  const nadar = t => patos.forEach((p, i) => { const span = X1 - X0 - 2, s = ((t * 0.35 + i * 1.6 + (i > 2 ? 14 : 0)) % span + span) % span; p.position.set(M(X0 + 1 + s), M(-0.45), M(7 + (i > 2 ? 4 : 0) + (i % 3) * 0.8 + Math.sin(t * 0.5 + i) * 0.3)); p.rotation.y = Math.PI / 2 + 0.2 * Math.sin(t * 0.7 + i); });
  const bandada = new THREE.Group(); bandada.userData.vivo = true; bandada.userData.animar = t => nadar(t); vivos.add(bandada); nadar(0);
  // la gente: las que pisan la ropa en las tinas, la del caldero, la que tiende, la que lleva el cesto; los niños en
  // el vado y en la orilla; el que cruza el puente con el saco
  const pisa = (x, z, s) => { const o = P(x, z, 0.4 + s, { tipo: 'obrera', semilla: s, pose: 'bailar' }, 0.35); return o; };
  pisa(-1.5, -2.6, 2); pisa(1.2, -3.4, 5);
  P(3.4, -3.6, -0.9, { tipo: 'obrera', semilla: 3, pose: 'pertiga' });
  P(11.7, -6.0, Math.PI, { tipo: 'obrera', semilla: 4, pose: 'ofrendar' });
  P(-3.6, -2.4, 0.9, { tipo: 'obrera', semilla: 6, pose: 'quieto' });
  P(-12, -3.4, 0.4, { tipo: 'nina', semilla: 7, pose: 'agachado' });
  [[3.0, 2.4, 'nino', 9, 'bailar'], [4.6, 1.9, 'nina', 10, 'quieto'], [6.0, 2.8, 'nino', 11, 'agachado']].forEach(([x, z, tipo, s, pose]) => P(x, z, 0.3 + s, { tipo, semilla: s, pose }, -0.35));
  P(-6.2, -5.4, Math.PI, { tipo: 'obrero', semilla: 12, pose: 'cargar' });
  P(-17.5, 0.2, 1.0, { tipo: 'nino', semilla: 13, pose: 'pescar' });
  pieza.add(tend);
  return { g, vivos, gente: gente_, pieza };
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const A = dundaff(K), B = corra(K), C = orilla(K);
  const arma = ({ g, vivos, gente: gg, pieza }) => { fundir(K, g, 0.008); const r = new THREE.Group(); r.add(g, vivos, gg, pieza); return r; };
  const gA = arma(A), gB = arma(B), gC = arma(C);
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  return [
    { g: gA, pieza: A.g, anim: vivo(gA), reco: true,
      nombre: 'Dundaff Linn, el azud y la boca del túnel',
      texto: 'A 3 m por baldosa: el tramo del río que hace andar la fábrica. Río arriba, el azud de sillares cruza el cauce en diagonal y lleva el agua a la toma, con su compuerta, su pasarela y la rejilla, en la boca del túnel que entra al cerro; el agua cruza bajo el cerro y sale por la otra boca, a la derecha, ya como el lade, que corre a nivel entre sus muros hacia los molinos. En medio, Dundaff Linn: el Clyde salta unos 3 m sobre un escalón de arenisca roja, partido en cinco chorros por los peñascos, con su espuma, su bruma y la corriente que baja. Un hombre cuida la toma, otro limpia la boca del lade, una madre y su hija miran la cascada, un niño pesca truchas en la orilla de enfrente, una garza espera en una roca y la fila de la escuela pasa por el camino.',
      nota: 'Firme: el azud río arriba, el túnel de unos 300 m y el lade que alimenta las ruedas (Canmore 754975); Dundaff Linn es la cascada chica junto a la aldea. Estimado: la forma del azud y de las dos bocas, la altura del salto, el color de la roca y del agua (pardo de turba). El túnel está acortado: aquí mide unos 25 m.',
      motor: 'En el juego: la franja del río al frente del tablero, de borde a borde, con la toma a la izquierda y el lade saliendo hacia los molinos; la compuerta se toca (abierta, las ruedas andan; con el río crecido en invierno, cerrarla un rato), y la cascada da el sonido de fondo de toda la época.' },
    { g: gB, pieza: B.g, anim: vivo(gB),
      nombre: 'Corra Linn, la gran cascada en su desfiladero',
      texto: 'A 6 m por baldosa: el espectáculo que iba a ver todo visitante de New Lanark. El Clyde baja hacia la cámara en tres saltos, uno de 5 m, el grande de 18 y uno de 3, unos 26 en total, entre paredes de arenisca roja con cornisas y abedules colgados; la bruma sube del pozo y la espuma corre río abajo. Sobre el borde de la izquierda, las ruinas del castillo de Corra con su hiedra; en el de la derecha, el pabellón del mirador, el sendero y la baranda donde Owen muestra la cascada a sus visitantes, mientras una pintora la copia en su caballete y dos niños se asoman desde la otra orilla.',
      nota: 'Firme: Corra Linn es la mayor de las cascadas del Clyde, río arriba de la aldea, y fue paseo de viajeros, poetas y pintores desde el siglo XVIII. Estimado: los 26 m y su reparto en tres saltos, el pabellón (hubo uno en Bonnington, hacia 1708, para mirarla; su forma aquí es inventada) y el aspecto exacto de las ruinas del castillo. Está a más de un kilómetro de los molinos: en el tablero sería el telón, no un vecino.',
      motor: 'En el juego: el telón del fondo, detrás de los molinos y fuera de lo que se camina; los visitantes de Owen suben por el sendero hasta la baranda (como los de Yverdon por el camino de Berna), y es buen sitio para el secreto: una noche de invierno, la luz en la ventana del pabellón.' },
    { g: gC, pieza: C.g, anim: vivo(gC),
      nombre: 'El río manso y la orilla de las lavanderas',
      texto: 'A 2,5 m por baldosa, de cerca: la vida de la aldea junto al agua. Atrás corre el lade entre sus muros, con el puente de tablas por donde un obrero cruza con su saco, y la ladera de robles. En la orilla, dos mujeres pisan la ropa en las tinas con la falda recogida, otra atiza el caldero al fuego, las sábanas se blanquean al sol sobre el pasto sujetas con piedras y la ropa tendida se mueve con la brisa. Adelante, el Clyde ancho y manso, con el vado de grava donde chapotean tres niños, un bote amarrado a su estaca, los patos que bajan con la corriente y un niño que pesca.',
      nota: 'Firme: lavar pisando la ropa en tinas y blanquearla tendida en el pasto era la costumbre escocesa de la época. Estimado: que se hiciera en esta orilla (la aldea pudo tener su lavadero), el puente, el bote y el vado. Es la propuesta de la vida diaria: la que no muestra la fábrica.',
      motor: 'En el juego: la orilla del frente del tablero, donde se ve el ánimo de la aldea: con el ánimo alto hay colada, niños en el vado y ropa tendida; con el ánimo bajo, la orilla queda sola. Los niños que no fueron ni a la hilandería ni a la escuela juegan aquí.' },
  ];
}
