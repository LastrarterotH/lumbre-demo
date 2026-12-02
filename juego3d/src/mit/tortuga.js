/* ============================================================
   mit/tortuga · fila 2 de la hoja: INSTRUIR A LA TORTUGA (docs/era19-plan.md, «El gesto» y «La hoja de bocetos»)
   Las piezas del gesto tal como se ven EN EL TABLERO (no el modal 2D), sin letreros que expliquen:
   · EL PUESTO de un proyecto: la mesa con su máquina, la hoja de papel en el piso con la tortuga y el niño o la niña dueños
     del proyecto, en CINCO ESTADOS: 'espera' (en la fila, con su idea en un cartón), 'dibujando' (el trazo a medias),
     'error' (la figura salió torcida: el tramo torcido en otro color, la lupa encima y el niño que lo mira con curiosidad),
     'terminado' (el dibujo completo, colgado) y 'procedimiento' (hecho con un procedimiento definido: la figura repetida,
     limpia y más grande, la ficha verde sobre la mesa).
   · LA PALETA DE PROCEDIMIENTOS: el marcador de progreso de la época, grande y visible desde la vista entera. Forma 'a':
     pared de corcho con las fichas grandes colgadas; forma 'b': estante con cajas de fichas. Vacía, con dos, llena.
   · LA FILA DE PROYECTOS que vienen: los niños con su cartón, y delante de cada uno las fichas que pide su proyecto (si ya
     hay un procedimiento que le sirve, pide menos, y son verdes).
   · LA TORTUGA EN SU EVOLUCIÓN: la de piso con cable (la amarilla, MIT 1969-70), la inalámbrica (la antena y las ondas) y
     la de pantalla (el triángulo grande en la microcomputadora de los ochenta).
   Lo firme (docs/era19-plan.md): la primera tortuga, con cable, es del MIT (1969-70, Tom Callahan); «Irving», la primera
   inalámbrica, de BBN (1972, Paul Wexelblat); Logo en las microcomputadoras hacia 1981-82. Lo estimado: los colores (la
   inalámbrica con cúpula transparente y antena es una licencia: los datos de su aspecto no están verificados), el tamaño de
   la tortuga (agrandada: r = 0,16 a 0,2 cuando la real es de unos 0,13 a escala de juego) y la forma de la paleta.
   Colores con sentido: el trazo bueno es tinta azul; el tramo torcido, naranja rojizo (y un disco ámbar bajo él); lo que
   se definió como procedimiento es VERDE (el trazo, la ficha, el borde): la paleta crece en verde.
   Exporta para el juego: puesto, paleta, filaProyectos, tortugaEtapa, cuadro, carton, ficha (con su interfaz comentada),
   FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  MI, pon, r2, O, h3, propia, animarTodo, mirar, textura, suelo, franja, gente, terminal, micro, teletipo, mesa, silla,
  tortugaPiso, cable, segmento, disquete, trazo, LUCES, lamina, fundir,
} from './comun.js';

/* las tarjetas de esta fila son anchas (una por renglón, con el texto al lado) para que las piezas se vean grandes */
if (typeof document !== 'undefined' && !document.getElementById('estilo-tortuga')) {
  const st = document.createElement('style'); st.id = 'estilo-tortuga';
  st.textContent = `.fila.tortuga { grid-template-columns: 1fr; }
  .fila.tortuga .tarjeta { display: grid; grid-template-columns: minmax(0, 1fr) 340px; }
  .fila.tortuga .vista { height: auto; min-height: 500px; }
  body.grande .fila.tortuga .tarjeta { grid-template-columns: 1fr; }
  body.grande .fila.tortuga .vista { height: var(--alto-grande, 760px); min-height: 0; }
  @media (max-width: 980px) { .fila.tortuga .tarjeta { grid-template-columns: 1fr; } .fila.tortuga .vista { height: 380px; } }`;
  document.head.appendChild(st);
}

export const FILA = {
  titulo: '2 · Instruir a la tortuga: los proyectos, la paleta y sus estados', lista: true, clase: 'tortuga', propio: true,
  sub: 'las piezas del gesto en el tablero: el puesto de un proyecto en sus cinco estados (esperando, dibujando, con un error, terminado y hecho con un procedimiento), la paleta de procedimientos que crece, la fila de proyectos que vienen y la tortuga en sus tres etapas',
};

/* ---------- los colores y los datos ---------- */
const TINTA = MI.tinta, VERDE = '#1f7a5a', VERDE_D = '#17543e', ERROR = '#e2552a', AMBAR = '#ffcf4a', CARTON = '#cfa968', ALFOMBRA = '#86a4b4';
export const ESTADOS = ['espera', 'dibujando', 'error', 'terminado', 'procedimiento'];
export const ETAPAS = ['piso', 'inalambrica', 'pantalla'];
/* las fichas posibles de la paleta, en el orden en que la clase las va definiendo */
export const FICHAS = ['cuadrado', 'triangulo', 'casa', 'estrella', 'flor', 'espiral'];
const TRI = [[-0.5, -0.433], [0.5, -0.433], [0, 0.433], [-0.5, -0.433]];
/* los puntos de una figura, centrada y con su lado mayor = 1 (y hacia arriba). 'triangulo' no está en comun.js */
const puntos = f => f === 'triangulo' ? TRI : trazo(f);
/* cuántas fichas pide un proyecto sin procedimiento, y qué procedimientos le sirven */
export const PIDE = { cuadrado: 8, triangulo: 6, casa: 14, estrella: 10, flor: 14, espiral: 16 };
export const USA = { cuadrado: ['cuadrado'], triangulo: ['triangulo'], casa: ['cuadrado', 'triangulo'], estrella: [], flor: ['cuadrado'], espiral: [] };

/* ---------- el camino: cortarlo, torcerlo ---------- */
function cortar(pts, f) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = L[L.length - 1] * f, out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (L[i] <= T + 1e-9) out.push(pts[i]);
    else { const t = (T - L[i - 1]) / (L[i] - L[i - 1]); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); break; }
  }
  return out;
}
/* la figura que salió torcida: desde el punto k (poco más de la mitad) el resto del camino queda girado */
function torcer(pts, ang = 0.8) {
  const k = Math.max(1, Math.round((pts.length - 1) * 0.55)), o = pts[k], c = Math.cos(ang), s = Math.sin(ang);
  return { k, pts: pts.map((p, i) => i <= k ? p : [o[0] + (p[0] - o[0]) * c - (p[1] - o[1]) * s, o[1] + (p[0] - o[0]) * s + (p[1] - o[1]) * c]) };
}
/* lo que se dibuja en cada estado, en coordenadas de figura (y arriba): capas de color, dónde está la tortuga y hacia
   dónde mira, y la caja que hay que acomodar en el papel */
function planear(estado, figura) {
  const P = puntos(figura), cap = [], mover = (a, dx) => a.map(p => [p[0] + dx, p[1]]);
  let fin = P[0], dir = [P[1][0] - P[0][0], P[1][1] - P[0][1]], caja = [1, 1], tramoMalo = null;
  const mira = a => { fin = a[a.length - 1]; const q = a[a.length - 2]; dir = [fin[0] - q[0], fin[1] - q[1]]; };
  if (estado === 'dibujando') { const a = cortar(P, 0.55); cap.push({ pts: a, color: TINTA }); mira(a); }
  else if (estado === 'error') { const T = torcer(P); cap.push({ pts: T.pts.slice(0, T.k + 1), color: TINTA }, { pts: T.pts.slice(T.k), color: ERROR, malo: true }); tramoMalo = T.pts.slice(T.k); mira(T.pts); }
  else if (estado === 'terminado') { cap.push({ pts: P, color: TINTA }); mira(P); }
  else if (estado === 'procedimiento') { for (let c = 0; c < 3; c++) cap.push({ pts: mover(P, (c - 1) * 1.1), color: VERDE }); mira(mover(P, 1.1)); caja = [3.2, 1]; }
  return { P, cap, fin, dir, caja, tramoMalo };
}

/* ---------- las texturas: el cartón, la ficha, la pantalla ---------- */
function trazar(g, pts, s, cx, cy, color, lw) {
  g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
  pts.forEach((p, i) => { const x = cx + p[0] * s, y = cy - p[1] * s; if (i) g.lineTo(x, y); else g.moveTo(x, y); });
  g.stroke();
}
/* la figura sobre fondo claro (el cartón de la idea, el dibujo colgado); copias = la figura repetida en fila */
const texFigura = (figura, color, copias = 1) => textura(`tor-fig-${figura}-${color}-${copias}`, 128 * copias, 128, (g, w, h) => {
  g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h);
  for (let c = 0; c < copias; c++) trazar(g, puntos(figura), copias > 1 ? 100 : 84, 64 + 128 * c, 64, color, copias > 1 ? 7 : 7);
});
/* LA FICHA del procedimiento: la tarjeta crema con su franja verde arriba (con las rayitas de «PARA»), la figura grande y
   las rayitas del programa abajo. Sin letras: a escala de juego no se leerían */
const texFicha = figura => textura(`tor-ficha-${figura}`, 128, 140, (g, w, h) => {
  g.fillStyle = '#f8f3e2'; g.fillRect(0, 0, w, h);
  g.fillStyle = VERDE; g.fillRect(0, 0, w, 32);
  g.fillStyle = '#e3f3e8'; g.fillRect(12, 11, 30, 10); g.fillRect(48, 11, 62, 10);
  trazar(g, puntos(figura), 66, w / 2, 78, VERDE_D, 7);
  g.fillStyle = '#b9b3a2'; g.fillRect(16, 114, 96, 6); g.fillRect(16, 125, 62, 6);
  g.strokeStyle = VERDE_D; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
});
/* la pantalla verde con el trazo (capas de color) y el triángulo GRANDE de la tortuga de pantalla en la punta */
function texTraza(clave, capas, fin, dir, escala = 80, L = 17, cx = 80, cy = 60) {
  return textura(clave, 160, 120, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); rg.addColorStop(0, '#12301a'); rg.addColorStop(1, MI.pantalla);
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
    g.shadowBlur = 4;
    for (const { pts, color } of capas) { const c = color === ERROR ? '#ffb347' : MI.fosforo; g.shadowColor = c; trazar(g, pts, escala, cx, cy, c, 2.6); }
    g.shadowColor = MI.fosforo; g.fillStyle = MI.fosforo; g.strokeStyle = MI.fosforo;
    const px = cx + fin[0] * escala, py = cy - fin[1] * escala, m = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / m, dy = -dir[1] / m;
    g.beginPath(); g.moveTo(px + dx * L, py + dy * L); g.lineTo(px - dx * L * 0.4 + dy * L * 0.6, py - dy * L * 0.4 - dx * L * 0.6); g.lineTo(px - dx * L * 0.4 - dy * L * 0.6, py - dy * L * 0.4 + dx * L * 0.6); g.closePath();
    g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1; g.lineWidth = 2.4; g.stroke();
  });
}
const MC = new WeakMap();
function memo(K, clave, f) { let m = MC.get(K); if (!m) MC.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
const matImg = (K, tex, emis = false) => memo(K, 'img' + tex.uuid + emis, () => K.matMapa(tex, emis ? { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.9 } : {}));
/* cambia lo que muestra la pantalla de una terminal o de una microcomputadora (la lámina más grande) */
function pantallaCon(K, maquina, tex) {
  let mejor = null, w0 = 0;
  maquina.traverse(h => { if (h.isMesh && h.geometry.type === 'PlaneGeometry' && h.geometry.parameters.width > w0) { mejor = h; w0 = h.geometry.parameters.width; } });
  if (mejor) mejor.material = matImg(K, tex, true);
}

/* ---------- las piezas chicas ---------- */
/* EL CARTÓN de la idea: el cartón con la hoja y el dibujo que el niño quiere hacer (mira a +z). w: el ancho */
export function carton(K, figura = 'casa', { w = 0.26, color = TINTA } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), r2(w * 1.05), 0.012), CARTON, O(0.0012)), 0, 0, 0);
  const l = lamina(K, matImg(K, texFigura(figura, color)), w * 0.86, w * 0.86); l.position.set(0, w * 0.01, 0.0075); g.add(l);
  return g;
}
/* LA FICHA de un procedimiento ya definido (mira a +z): w × h con la figura. */
export function ficha(K, figura = 'cuadrado', { w = 0.5, h = 0.54 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), r2(h), 0.014), '#f8f3e2', O(0.0012)), 0, 0, 0);
  const l = lamina(K, matImg(K, texFicha(figura)), w, h); l.position.z = 0.0075; g.add(l);
  pon(g, K.malla(K.esfera(0.018, 0.4), '#d23a3a', { sinTinta: true }), 0, h / 2 - 0.035, 0.02);
  return g;
}
/* EL DIBUJO COLGADO: el panel de madera sobre dos postes, con la hoja y el dibujo (copias = la figura repetida). → Group
   (apoya en y = 0, mira a +z) */
export function cuadro(K, figura = 'casa', { w = 0.56, h = 0.5, copias = 1, color = TINTA, base = 0.42 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.016, 0.018, base + 0.05, 6), MI.marron, { sinTinta: true }), s * (w / 2 - 0.05), (base + 0.05) / 2, 0);
  pon(g, K.malla(K.caja(r2(w + 0.07), r2(h + 0.07), 0.03), '#8a5a35', O(0.0015)), 0, base + h / 2, 0);
  const l = lamina(K, matImg(K, texFigura(figura, color, copias)), w, h); l.position.set(0, base + h / 2, 0.017); g.add(l);
  for (const [sx, sy] of [[-1, 1], [1, 1]]) pon(g, K.malla(K.esfera(0.014, 0.4), '#d23a3a', { sinTinta: true }), sx * (w / 2 - 0.02), base + h / 2 + sy * (h / 2 - 0.02), 0.026);
  g.userData.alto = base + h + 0.04;
  return g;
}
/* LA LUPA: el aro con su vidrio y el mango, plana (apoya en y = 0; el mango hacia -x). Para mirar el error de cerca */
function lupa(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.toro(0.075, 0.011, Math.PI * 2, 0.6), '#2a2a2e', { sinTinta: true }), 0, 0.02, 0).rotation.x = Math.PI / 2;
  const v = new THREE.Mesh(propia(new THREE.CircleGeometry(0.072, 18)), K.mat('#cfe9f6', { transparent: true, opacity: 0.35, depthWrite: false })); v.rotation.x = -Math.PI / 2; v.position.y = 0.021; v.renderOrder = 5; g.add(v);
  const m = K.malla(K.cilindro(0.011, 0.011, 0.17, 6), '#5a3a28', { sinTinta: true }); m.rotation.z = Math.PI / 2; m.position.set(-0.155, 0.02, 0); g.add(m);
  return g;
}

/* LA LÍNEA del trazo sobre el papel: una cinta plana a lo largo de los puntos [x, z] (grueso en baldosas) */
function linea(K, P, color, grueso) {
  const hw = grueso / 2, pos = [], y = 0.0075;
  for (let i = 1; i < P.length; i++) {
    const a = P[i - 1], b = P[i], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, nx = -uz * hw, nz = ux * hw;
    const a0 = [a[0] - ux * hw, a[1] - uz * hw], b0 = [b[0] + ux * hw, b[1] + uz * hw];
    pos.push(a0[0] + nx, y, a0[1] + nz, a0[0] - nx, y, a0[1] - nz, b0[0] + nx, y, b0[1] + nz, b0[0] + nx, y, b0[1] + nz, a0[0] - nx, y, a0[1] - nz, b0[0] - nx, y, b0[1] - nz);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(propia(geo), K.mat(color, { side: THREE.DoubleSide })); m.receiveShadow = true;
  return m;
}
/* LA HOJA de papel en el piso, con sus cintas adhesivas (y = 0 es la cara de abajo; el trazo va en y = 0,0075) */
function hoja(K, w, d) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), 0.006, r2(d)), MI.papel, O(0.0015)), 0, 0.003, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(g, K.malla(K.caja(0.07, 0.002, 0.03), '#e8dfae', { sinTinta: true }), sx * (w / 2 - 0.02), 0.007, sz * (d / 2 - 0.01)).rotation.y = sx * sz * 0.6;
  return g;
}
/* el disco ámbar bajo el tramo torcido (lo que «se ilumina») */
function halo(K, r = 0.17) {
  const m = K.malla(K.cilindro(r, r, 0.0018, 20), K.mat(AMBAR, { transparent: true, opacity: 0.6, emissive: AMBAR, emissiveIntensity: 0.6 }), { sinTinta: true, sombra: false });
  return m;
}
/* una antena: el mástil, la bolita y las ondas (aros claros que se agrandan) */
function antena(K, h = 0.18, ondas = true) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.008, 0.01, h, 6), '#4a4a50', { sinTinta: true }), 0, h / 2, 0);
  pon(g, K.malla(K.esfera(0.022, 0.4), '#e2552a', { sinTinta: true }), 0, h + 0.012, 0);
  if (ondas) for (const [r, o] of [[0.07, 0.8], [0.11, 0.55], [0.15, 0.35]]) pon(g, K.malla(K.toro(r, 0.005, Math.PI * 2, 0.4), '#3a8fd0', { sinTinta: true, transparent: true, opacity: o }), 0, h + 0.012, 0).rotation.x = Math.PI / 2;
  return g;
}

/* ---------- LA TORTUGA EN SUS TRES ETAPAS ---------- */
/* La de piso con cable: la amarilla, la primera (MIT, 1969-70); la inalámbrica: cúpula transparente (más opaca que la de
   comun.js para que se lea) con su antena; la de pantalla va en la micro. r: el radio (agrandada). → Group */
function tortuga(K, etapa = 'piso', r = 0.17) {
  if (etapa === 'piso') return tortugaPiso(K, { r, variante: 'amarilla' });
  const t = tortugaPiso(K, { r, variante: 'transparente' });
  t.traverse(h => { if (h.isMesh && h.material.transparent && Math.abs(h.material.opacity - 0.45) < 0.01) { h.material = h.material.clone(); h.material.opacity = 0.62; h.material.color.set('#8fd0f0'); } });
  const a = antena(K, 0.2, true); a.position.set(0, t.userData.conector[1], -r * 0.2); t.add(a);
  return t;
}
/* LA TORTUGA DE UNA ETAPA, sobre su peana, para mostrarlas juntas. etapa: 'piso' (la amarilla con cable al teletipo, 1969-70),
   'inalambrica' (la de la antena y las ondas, con su terminal) o 'pantalla' (el triángulo grande en la micro de los
   ochenta). figura/avance: lo que dibuja. escala: el tamaño del conjunto. → Group con userData { ancho, alto } */
export function tortugaEtapa(K, etapa = 'piso', { figura = 'casa', avance = 0.62, escala = 1 } = {}) {
  const g = new THREE.Group(), E = new THREE.Group();
  pon(E, K.malla(K.caja(1.7, 0.05, 1.25), '#b89868', O(0.0015)), 0, 0.025, 0);
  const P = puntos(figura), cap = cortar(P, avance);
  if (etapa === 'pantalla') {
    const m = mesa(K, { w: 0.9, d: 0.5, h: 0.3 }); m.position.set(0, 0.05, -0.1); E.add(m);
    const mi = micro(K, { encendida: true, modo: 'tortuga', figura, avance }); mi.scale.setScalar(1.7); mi.position.set(-0.15, 0.35, -0.08); E.add(mi);
    const u = cap[cap.length - 1], q = cap[cap.length - 2];
    pantallaCon(K, mi, texTraza(`tor-etp-${figura}-${avance}`, [{ pts: cap, color: TINTA }], u, [u[0] - q[0], u[1] - q[1]], 66, 30));
    const d1 = disquete(K, { tipo: '5' }); d1.position.set(0.4, 0.355, 0.05); d1.rotation.y = 0.4; E.add(d1);
  } else {
    const w = 0.95, d = 0.7, lado = 0.52, ox = 0.2, oz = 0.08;
    const h = hoja(K, w, d); h.position.set(ox, 0.05, oz); E.add(h);
    const L2 = cap.map(p => [p[0] * lado, -p[1] * lado]); h.add(linea(K, L2, TINTA, 0.028));
    const fin = cap[cap.length - 1], q = cap[cap.length - 2], rum = Math.atan2(fin[0] - q[0], -(fin[1] - q[1]));
    const t = tortuga(K, etapa, 0.2); t.position.set(ox + fin[0] * lado - Math.sin(rum) * 0.03, 0.057, oz - fin[1] * lado - Math.cos(rum) * 0.03); t.rotation.y = rum; E.add(t);
    if (etapa === 'piso') {
      const tt = teletipo(K); tt.scale.setScalar(0.8); tt.position.set(-0.55, 0.05, -0.35); tt.rotation.y = 0.3; E.add(tt);
      const cn = [t.position.x, t.position.y + t.userData.conector[1] + 0.008, t.position.z];
      E.add(cable(K, [[-0.35, 0.2, -0.28], [-0.25, 0.07, -0.05], [-0.1, 0.062, 0.2], [cn[0] - 0.18, 0.1, cn[2] + 0.05], cn], { r: 0.012 }));
    } else {
      const te = terminal(K, { modo: 'tortuga', figura, avance: 0.6, conTeclado: true }); te.scale.setScalar(1.0); te.position.set(-0.55, 0.05, -0.34); te.rotation.y = 0.3; E.add(te);
      pantallaCon(K, te, texTraza(`tor-etp2-${figura}-${avance}`, [{ pts: cap, color: TINTA }], fin, [fin[0] - q[0], fin[1] - q[1]]));
      pon(E, K.malla(K.caja(0.14, 0.09, 0.1), '#4a4a50', O(0.001)), -0.2, 0.095, -0.4);
      const a2 = antena(K, 0.28, true); a2.position.set(-0.2, 0.14, -0.4); E.add(a2);
    }
  }
  E.scale.setScalar(escala); g.add(E);
  g.userData = { ancho: 1.7 * escala, alto: 0.7 * escala, etapa };
  return g;
}

/* ---------- LAS PERSONAS ---------- */
const TIPOS = { piso: ['nino70', 'nina70'], inalambrica: ['nino70', 'nina70'], pantalla: ['nino80', 'nina80'] };
/* un niño o una niña del proyecto; con figura lleva su cartón con la idea en las manos (pose 'leer') */
function nino(K, x, z, rot, { etapa = 'piso', semilla = 1, pose = 'quieto', figura = null, color = TINTA, ancho = 0.26 } = {}) {
  const tipo = TIPOS[etapa][semilla % 2];
  const n = gente(K, x, z, rot, { tipo, semilla, pose });
  if (figura) { const c = carton(K, figura, { w: ancho, color }); c.position.set(0, 0.4, 0.17); c.rotation.x = -0.28; n.add(c); }
  return n;
}

/* ---------- EL PUESTO ---------- */
/* UN PUESTO. estado: 'espera' | 'dibujando' | 'error' | 'terminado' | 'procedimiento'; figura: 'cuadrado' | 'casa' |
   'estrella' | 'espiral' | 'flor' | 'triangulo'; etapa: 'piso' (tortuga amarilla con cable, niños de los setenta) |
   'inalambrica' | 'pantalla' (la micro de los ochenta: sin tortuga en el piso; el dibujo sale en la pantalla con el triángulo y la hoja es la que imprime la impresora); semilla: elige
   quién es el niño. El origen es el centro de la mesa, el frente a +z; mide ~2,3 × 2,0 (con procedimiento, 3,2 de ancho).
   → Group con userData { estado, figura, etapa, ancho, centro: [x, z] } */
export function puesto(K, { estado = 'espera', figura = 'casa', etapa = 'piso', semilla = 1 } = {}) {
  const g = new THREE.Group(), proc = estado === 'procedimiento', pant = etapa === 'pantalla';
  const pl = planear(estado, figura), pap = proc ? { w: 2.1, d: 1.0, x: 0.6, z: 0.46, grueso: 0.034 } : { w: 1.3, d: 1.0, x: 0.3, z: 0.46, grueso: 0.03 };
  const rx0 = -1.0, rx1 = proc ? 1.75 : 0.95;
  pon(g, K.malla(K.caja(r2(rx1 - rx0), 0.008, 1.95), ALFOMBRA, { sinTinta: true, sombra: false }), (rx0 + rx1) / 2, 0.004, 0.18);
  // la mesa con su máquina
  const M = mesa(K, { w: 0.9, d: 0.5, h: 0.38 }); M.position.set(-0.15, 0, -0.62); g.add(M);
  let maq, conector = null;
  if (pant) { maq = micro(K, { encendida: true, modo: 'tortuga', figura, avance: 0.5 }); maq.scale.setScalar(1.45); maq.position.set(-0.16, 0.38, -0.62); }
  else { maq = terminal(K, { modo: 'tortuga', figura, avance: 0.5 }); maq.scale.setScalar(1.3); maq.position.set(-0.15, 0.38, -0.6); conector = [maq.position.x, 0.38 + 0.12 * 1.3, maq.position.z - 0.22 * 1.3]; }
  g.add(maq);
  // lo que muestra la pantalla
  if (estado === 'espera') pantallaCon(K, maq, texTraza('tor-pant-espera', [], [0, 0], [0, 1], 80));
  else { const sc = proc ? 24 : 70; pantallaCon(K, maq, texTraza(`tor-pant-${estado}-${figura}-${proc ? 'p' : 's'}-${etapa}`, pl.cap, pl.fin, pl.dir, sc, pant ? 28 : 17)); }
  {
    // el papel con el trazo (en la etapa de pantalla es la hoja que sale de la impresora) y, si hay, la tortuga de piso y su cable
    const lado = Math.min((pap.w - 0.26) / pl.caja[0], (pap.d - 0.26) / pl.caja[1]);
    const h = hoja(K, pap.w, pap.d); h.position.set(pap.x, 0.008, pap.z); g.add(h);
    for (const c of pl.cap) h.add(linea(K, c.pts.map(p => [p[0] * lado, -p[1] * lado]), c.color, pap.grueso));
    if (pl.tramoMalo) {
      const mt = pl.tramoMalo, m = [(mt[1][0] + mt[2][0]) / 2, (mt[1][1] + mt[2][1]) / 2], d = halo(K); d.position.set(m[0] * lado, 0.0045, -m[1] * lado); h.add(d);
      const lp = lupa(K); lp.position.set(pap.x + m[0] * lado - 0.02, 0.009, pap.z - m[1] * lado + 0.02); lp.rotation.y = 0.25; lp.scale.setScalar(1.15); g.add(lp);
    }
    if (!pant) {
    const t = tortuga(K, etapa, 0.145), rum = Math.atan2(pl.dir[0], -pl.dir[1]);
    const tx = pap.x + pl.fin[0] * lado - Math.sin(rum) * 0.02, tz = pap.z - pl.fin[1] * lado - Math.cos(rum) * 0.02;
    t.position.set(tx, 0.015, tz); t.rotation.y = rum; g.add(t);
    if (etapa === 'piso') {
      const A = [0.5, 0.012, -0.1], cn = [tx, t.position.y + t.userData.conector[1], tz], B = [(A[0] + cn[0]) / 2, 0.2, (A[2] + cn[2]) / 2];
      g.add(cable(K, [conector, [conector[0], 0.22, conector[2] - 0.08], [0.5, 0.012, conector[2] - 0.06], [0.5, 0.012, -0.3], A], { r: 0.011 }));
      const s1 = segmento(K, { r: 0.011 }), s2 = segmento(K, { r: 0.011 }); s1.set(A, B); s2.set(B, cn); g.add(s1, s2);
    } else {
      pon(g, K.malla(K.caja(0.15, 0.09, 0.1), '#4a4a50', O(0.001)), 0.2, 0.38 + 0.045, -0.58);       // el transmisor junto a la terminal, con su antena
      const a = antena(K, 0.26, true); a.position.set(0.2, 0.38 + 0.09, -0.58); g.add(a);
    }
    }
  }
  // el dibujo colgado (terminado y procedimiento) y la ficha verde sobre la mesa (procedimiento)
  if (estado === 'terminado' || proc) {
    const cd = proc ? cuadro(K, figura, { w: 1.05, h: 0.5, copias: 3, color: VERDE }) : cuadro(K, figura, { w: 0.56, h: 0.5 });
    cd.position.set(proc ? 1.3 : 1.0, 0, -0.6); cd.rotation.y = -0.1; g.add(cd);
  }
  if (proc) { const f = ficha(K, figura, { w: 0.34, h: 0.37 }); f.position.set(-0.62, 0.38 + 0.19, -0.5); f.rotation.x = -0.12; f.rotation.y = 0.35; g.add(f); }
  // el niño o la niña dueños del proyecto
  const pc = [pap.x, pap.z];
  if (estado === 'espera') g.add(nino(K, -0.78, 0.45, 0.75, { etapa, semilla, pose: 'leer', figura }));
  else if (estado === 'dibujando') g.add(nino(K, -0.62, 0.52, mirar(-0.62, 0.52, pc[0] + 0.1, pc[1]), { etapa, semilla, pose: 'senal' }));
  else if (estado === 'error') g.add(nino(K, -0.55, 0.5, mirar(-0.55, 0.5, pc[0] + 0.25, pc[1] + 0.05), { etapa, semilla, pose: 'agachado' }));
  else g.add(nino(K, -0.7, 0.28, 0.85, { etapa, semilla, pose: 'narrar' }));
  g.userData = { estado, figura, etapa, ancho: proc ? 3.2 : 2.3, centro: [0.2, 0.2] };
  return g;
}

/* ---------- LA PALETA DE PROCEDIMIENTOS ---------- */
const texCorcho = () => textura('tor-corcho', 128, 128, (g, w, h) => {
  g.fillStyle = '#c99a62'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 380; i++) { g.fillStyle = h3(i, 3) > 0.5 ? 'rgba(120,80,40,0.28)' : 'rgba(240,205,150,0.35)'; g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 1 + h3(i, 4) * 2.5, 1 + h3(i, 5) * 2); }
}, { repetir: true });
/* los que ya están definidos: un número (los primeros) o una lista de nombres de FICHAS */
const lista = d => typeof d === 'number' ? FICHAS.slice(0, Math.max(0, Math.min(FICHAS.length, d))) : (d || []).filter(f => FICHAS.includes(f));
/* LA PALETA: el marcador de progreso de la época. definidos: cuántas fichas (0 a 6) o la lista de nombres; forma: 'a' (pared
   de corcho con las fichas grandes colgadas, con su cabecera verde) o 'b' (estante con cajas de fichas); nueva: true marca
   la última definida como recién entrada (más grande, adelantada y con un halo ámbar). Mide ~1,95 × 1,45 (ancho × alto),
   mira a +z. → Group con userData { n, forma, fichas: [objeto de cada ficha o caja], alto } */
export function paleta(K, { definidos = 0, forma = 'a', nueva = false } = {}) {
  const g = new THREE.Group(), L = lista(definidos), n = L.length, fichas = [];
  const W = 1.9, H = 1.2, y0 = 0.22, cxs = [-0.62, 0, 0.62], cys = [0.29, -0.3];
  const slot = i => [cxs[i % 3], y0 + H / 2 + cys[Math.floor(i / 3)]];
  if (forma === 'b') {
    // el estante: los dos costados, las tres tablas, el fondo y la franja verde de arriba
    const mad = '#b07a46', madD = '#8a5a35';
    pon(g, K.malla(K.caja(W, H, 0.02), '#c89562', O(0.0012)), 0, y0 + H / 2, -0.15);
    for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.06, H + 0.06, 0.34), mad, O(0.0015)), s * (W / 2 + 0.03), y0 + H / 2, 0);
    for (const yy of [0, 0.585, 1.17]) pon(g, K.malla(K.caja(r2(W + 0.12), 0.05, 0.34), madD, O(0.0015)), 0, y0 + yy + 0.01, 0);
    pon(g, K.malla(K.caja(r2(W + 0.12), 0.1, 0.36), VERDE, O(0.0015)), 0, y0 + H + 0.1, 0);
    for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.08, y0, 0.3), madD, { sinTinta: true }), s * (W / 2 + 0.03), y0 / 2, 0);
    L.forEach((f, i) => {
      const [x] = slot(i), yb = y0 + (i >= 3 ? 0 : 0.585) + 0.035, nuevo = nueva && i === n - 1, c = new THREE.Group();
      const caja = K.malla(K.caja(0.5, 0.27, 0.27), '#e3cf94', O(0.0012)); caja.position.set(0, 0.135, 0.0); c.add(caja);
      pon(c, K.malla(K.caja(0.5, 0.025, 0.272), VERDE, { sinTinta: true }), 0, 0.27, 0);
      const lb = lamina(K, matImg(K, texFicha(f)), 0.34, 0.37); lb.position.set(0, 0.17, 0.138); lb.rotation.x = -0.1; c.add(lb);
      [[0.12, '#f8f3e2'], [0.04, VERDE], [-0.04, '#f2d27a'], [-0.12, '#f8f3e2']].forEach(([dz, col]) => pon(c, K.malla(K.caja(0.46, 0.14, 0.014), col, { sinTinta: true }), 0, 0.32, dz - 0.03));
      c.position.set(x, yb, nuevo ? 0.14 : 0); c.scale.setScalar(nuevo ? 1.12 : 1); g.add(c); fichas.push(c);
      if (nuevo) { const h = halo(K, 0.36); h.position.set(x, yb + 0.003, 0.06); g.add(h); }
    });
  } else {
    // la pared de corcho con su marco, su cabecera verde y los huecos de las fichas
    const mc = K.matMapa(texCorcho(), {}); mc.map.repeat.set(2, 1.2);
    pon(g, K.malla(K.caja(r2(W), r2(H), 0.05), mc, O(0.0012)), 0, y0 + H / 2, 0);
    for (const [w, h, x, y] of [[W + 0.12, 0.07, 0, H / 2 + 0.035], [W + 0.12, 0.07, 0, -H / 2 - 0.035], [0.07, H, -W / 2 - 0.035, 0], [0.07, H, W / 2 + 0.035, 0]]) pon(g, K.malla(K.caja(r2(w), r2(h), 0.07), '#8a5a35', O(0.0015)), x, y0 + H / 2 + y, 0.005);
    pon(g, K.malla(K.caja(r2(W + 0.12), 0.12, 0.08), VERDE, O(0.0015)), 0, y0 + H + 0.13, 0.005);
    for (let i = 0; i < 4; i++) pon(g, K.malla(K.caja(0.12 + (i % 2) * 0.08, 0.025, 0.012), '#e3f3e8', { sinTinta: true }), -0.85 + i * 0.2, y0 + H + 0.13, 0.05);
    for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.08, y0 + 0.05, 0.12), '#6a4a2a', O(0.0012)), s * (W / 2 - 0.15), (y0 + 0.05) / 2 - 0.01, -0.03);
    for (let i = 0; i < 6; i++) {
      const [x, y] = slot(i), f = L[i];
      if (!f) {   // el hueco vacío: el marco apenas dibujado y su chinche
        for (const [w, h, dx, dy] of [[0.58, 0.026, 0, 0.27], [0.58, 0.026, 0, -0.27], [0.026, 0.56, -0.28, 0], [0.026, 0.56, 0.28, 0]]) pon(g, K.malla(K.caja(w, h, 0.004), '#8a5f33', { sinTinta: true, sombra: false }), x + dx, y + dy, 0.027);
        pon(g, K.malla(K.esfera(0.016, 0.4), '#b9b3a2', { sinTinta: true }), x, y + 0.23, 0.04);
        continue;
      }
      const nuevo = nueva && i === n - 1, fi = ficha(K, f);
      fi.position.set(x, y, 0.04 + (nuevo ? 0.1 : 0)); fi.rotation.z = (h3(i, 7) - 0.5) * 0.07; fi.scale.setScalar(nuevo ? 1.16 : 1); g.add(fi); fichas.push(fi);
      if (nuevo) { const hl = K.malla(K.caja(0.7, 0.74, 0.01), K.mat(AMBAR, { emissive: AMBAR, emissiveIntensity: 0.8 }), { sinTinta: true, sombra: false }); hl.position.set(x, y, 0.045); g.add(hl); }
    }
  }
  g.userData = { n, forma, fichas, alto: y0 + H + 0.2, ancho: W + 0.2 };
  return g;
}

/* ---------- LA FILA DE PROYECTOS QUE VIENEN ---------- */
/* LA FILA: los niños con su cartón (la idea) en fila a lo largo de x (el primero a la izquierda, el que sigue), mirando
   al frente; delante de cada uno, en el piso, las fichas que pide su proyecto: ámbar si lo hace sin procedimiento y
   VERDES, y menos, si ya hay uno que le sirve (definidos: nombres de FICHAS). figuras: ['casa', 'estrella', …] (hasta 4);
   etapa: la de la ropa. Cada niño ocupa ~0,95 de ancho. → Group con userData { ancho, fichas: [cuántas pide cada uno] } */
export function filaProyectos(K, figuras = ['casa', 'estrella', 'flor'], { definidos = [], etapa = 'piso', semilla = 3 } = {}) {
  const g = new THREE.Group(), def = lista(definidos), pide = [];
  figuras.forEach((f, i) => {
    const sirve = (USA[f] || []).some(u => def.includes(u)), cuantas = sirve ? Math.max(2, Math.round(PIDE[f] / 3)) : PIDE[f];
    pide.push(cuantas);
    const x = i * 0.98, z = i * 0.06;
    const n = nino(K, x, z, 0.5, { etapa, semilla: semilla + i * 3 + 1, pose: 'leer', figura: f, ancho: 0.3 }); g.add(n);
    // las fichas que pide, en una fila en el piso delante del niño
    const w = 0.07, esp = 0.085, filas = Math.ceil(cuantas / 6);
    for (let k = 0; k < cuantas; k++) {
      const col = k % 6, fila = Math.floor(k / 6), cant = fila === filas - 1 ? cuantas - fila * 6 : 6;
      const m = K.malla(K.caja(w, 0.02, 0.1), sirve ? VERDE : '#e0b43a', O(0.001));
      m.position.set(x + (col - (cant - 1) / 2) * esp - 0.1, 0.012, z + 0.34 + fila * 0.13); m.rotation.y = 0.5; g.add(m);
    }
  });
  g.userData = { ancho: figuras.length * 0.98, fichas: pide };
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const kt = n => Math.round(n / 1000) + ' k';
  const piso = (w, d, cx, cz, tipo = 'pav', semilla = 3) => { const s = suelo(K, w, d, cx, cz, { tipo, semilla }); fundir(K, s, 0.005); return s; };

  // A: el puesto en sus cinco estados: tres atrás (esperan, dibujan, se equivocan) y dos delante (terminan, definen)
  const ET = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('etapa')) || 'piso';   // ?etapa=inalambrica | pantalla muestra la tarjeta A en esa etapa
  const gA = new THREE.Group(), figsA = ['estrella', 'casa', 'casa', 'casa', 'casa'];
  const posA = [[0, 0], [2.7, 0], [5.4, 0], [1.0, 2.75], [4.2, 2.75]];
  gA.add(piso(8.0, 5.5, 2.65, 1.3, 'pav', 2));
  ESTADOS.forEach((e, i) => { const p = puesto(K, { estado: e, figura: figsA[i], etapa: ET, semilla: i + 1 }); p.position.set(posA[i][0], 0, posA[i][1]); gA.add(p); });

  // B: la paleta en tres momentos, forma a (corcho) atrás y forma b (estante) adelante
  const gB = new THREE.Group(), SB = 2.5, mom = [{ definidos: 0 }, { definidos: 2, nueva: true }, { definidos: 6 }];
  gB.add(piso(SB * 2 + 3.2, 4.7, SB, 1.15, 'pav', 5));
  [['a', -0.3], ['b', 2.2]].forEach(([forma, z]) => mom.forEach((m, i) => { const p = paleta(K, { ...m, forma }); p.position.set(i * SB, 0, z); gB.add(p); }));
  // un par de niños que miran la paleta que se llena
  gB.add(gente(K, SB * 2 + 1.5, 0.5, 0.5, { tipo: 'nina80', semilla: 4, pose: 'quieto' }));
  gB.add(gente(K, SB * 2 + 1.5, 3.0, 0.5, { tipo: 'nino70', semilla: 7, pose: 'quieto' }));

  // C: las tres tortugas al fondo y la fila de proyectos delante; a la derecha, la misma fila con un procedimiento definido
  const gC = new THREE.Group(), SC = 2.6;
  gC.add(piso(SC * 2 + 2.9, 5.2, SC + 0.3, 1.2, 'pav', 8));
  ETAPAS.forEach((e, i) => { const t = tortugaEtapa(K, e, { figura: 'casa', escala: 1.3 }); t.position.set(i * SC, 0, -0.6); gC.add(t); });
  const f1 = filaProyectos(K, ['casa', 'estrella', 'flor'], { definidos: [], etapa: 'piso' }); f1.position.set(-0.6, 0, 2.7); gC.add(f1);
  const f2 = filaProyectos(K, ['casa', 'estrella', 'flor'], { definidos: ['cuadrado', 'triangulo'], etapa: 'pantalla', semilla: 11 }); f2.position.set(3.0, 0, 2.7); gC.add(f2);

  const nA = tri(gA), nB = tri(gB), nC = tri(gC);
  window.__mit = Object.assign(window.__mit || {}, { tortuga: { A: nA, B: nB, C: nC } });
  return [
    { g: gA, anim: (t, dt) => animarTodo(gA, t, dt), luz: LUCES.dia,
      nombre: 'El puesto de un proyecto, en sus cinco estados',
      texto: 'En el orden del gesto (arriba de izquierda a derecha y luego abajo), un mismo puesto (la mesa con su terminal verde, la hoja de papel en el piso con la tortuga amarilla y su cable, el niño o la niña dueños. ESPERA: la hoja en blanco y el niño con un cartón donde está lo que quiere dibujar. DIBUJANDO: el trazo a medias en azul tinta, la tortuga en la punta del camino y la pantalla con el mismo trazo. CON UN ERROR: la figura salió torcida, el tramo torcido va en naranja con un disco ámbar debajo y una lupa encima, y el niño se agacha a mirarlo. TERMINADO: el dibujo completo y, además, colgado en su panel con chinches. CON UN PROCEDIMIENTO: la figura repetida tres veces, en verde, limpia y más grande sobre una hoja más ancha, con la ficha verde apoyada en la mesa y el dibujo colgado de tres figuras.',
      nota: 'Lo que cambia entre estados se lee sin texto: la hoja (vacía, a medias, torcida, completa, repetida), el color (azul de tinta, naranja del error, verde de lo definido), el dibujo colgado (solo en los dos últimos) y la postura del niño (con su cartón, señalando, agachado con la lupa, contando lo hecho). El error es información, no castigo: el niño lo mira de cerca, sin gesto de pena. Licencia: en 1969-70 la tortuga no dibujaba junto a una terminal de pantalla verde; el plan junta las épocas.',
      motor: `En el juego: cada proyecto de S.proyectos es un puesto; su estado sale del avance del proyecto, de si tiene errores por depurar y de si usó un procedimiento definido. Por etapa de la época, la tortuga cambia (ver C). El puesto mide ~2,3 × 2,0 baldosas (3,2 de ancho con procedimiento; con ?etapa=inalambrica o ?etapa=pantalla la tarjeta se ve en esas etapas) · ${kt(nA)} triángulos las cinco.` },
    { g: gB, anim: (t, dt) => animarTodo(gB, t, dt), luz: LUCES.dia, reco: true,
      nombre: 'La paleta de procedimientos, vacía, con dos y llena',
      texto: 'El marcador de progreso de la época, en las dos formas y en tres momentos (a la izquierda vacía, al centro con dos fichas y la segunda recién entrada, a la derecha llena con las seis). FORMA A (atrás): pared de corcho con su marco de madera, la cabecera verde y seis huecos; cada procedimiento definido es una ficha grande colgada con su chinche (franja verde, la figura, las rayitas del programa). FORMA B (adelante): estante de dos pisos con cajas de fichas, cada caja con la ficha asomando; la última definida sale un poco adelante con un disco ámbar. En la recién entrada, la ficha crece, se adelanta y lleva un halo.',
      nota: `RECOMIENDO LA FORMA A (el corcho): es la que más se ve desde la vista entera (las fichas son grandes y planas, con su dibujo mirando a la cámara; el estante las esconde detrás de las cajas) y cuenta mejor lo que es un procedimiento (una tarjeta con su nombre que se cuelga). Los huecos vacíos hacen visible lo que falta. La B es más de aula y se llena menos a la vista. Estimado: las seis fichas (cuadrado, triángulo, casa, estrella, flor, espiral): el plan nombra PARA CUADRADO, PARA TRIÁNGULO y PARA CASA.`,
      motor: `En el juego: junto al laboratorio, de cara al camino, a escala grande (mide ~1,95 × 1,45 baldosas, más alto que una persona); cada procedimiento definido enciende una ficha con la animación de entrada (crece y se adelanta). Los niños se ponen delante cuando la paleta cambia. · ${kt(nB)} triángulos.` },
    { g: gC, anim: (t, dt) => animarTodo(gC, t, dt), luz: LUCES.dia,
      nombre: 'La fila de proyectos que vienen y las tres tortugas',
      texto: 'Al fondo, la tortuga en sus tres etapas sobre su peana, de izquierda a derecha: la de piso con cable (la amarilla del MIT, 1969-70, con su cable al teletipo), la de BBN, «Irving» (aquí con cúpula transparente, antena y ondas, con su terminal y su transmisor: es licencia, no hay fuente de su aspecto ni de que fuera inalámbrica) y la de pantalla de los ochenta (la microcomputadora con el triángulo grande en la punta del trazo). Delante, a la izquierda, tres niños con su cartón (una casa, una estrella, una flor de cuadrados) y delante de cada uno, en fichas ámbar, lo que pide su proyecto. A la derecha, la misma fila ya con el procedimiento definido: los proyectos que lo usan piden menos fichas y son verdes (la casa y la flor se acortan; la estrella, que no lo usa, queda igual).',
      nota: 'La decisión del gesto se ve aquí: de la fila de la izquierda a la de la derecha cambian las fichas de cada niño (la casa de 14 a 5, la flor de 14 a 5, la estrella sigue en 10), que es justo lo que decide cuándo conviene definir. Tortugas agrandadas (r = 0,2 en la peana; la real a esa escala es ~0,13) y la amarilla opaca contra la transparente para que se distingan a tamaño de tarjeta. Licencia: Irving (BBN, 1972) tenía otra forma; aquí la inalámbrica es la transparente con antena, sin datos de su aspecto verificados.',
      motor: `En el juego: la fila son los proyectos de la lista, con su cartón y su cuenta de fichas visibles; el modal #tortuga lleva la misma fila en tarjetas. La tortuga del puesto cambia con la época (cable, antena, pantalla). · ${kt(nC)} triángulos.` },
  ];
}
