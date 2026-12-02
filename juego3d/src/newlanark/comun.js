/* ============================================================
   newlanark/comun
   Lo que comparten las piezas de New Lanark (Época 18, docs/era18-plan.md: la Revolución Industrial, la aldea fábrica
   de Robert Owen hacia 1816-1820; cómo se veía, en docs/era18-referencias.md): la paleta (la arenisca de sillares, de
   crema a parda; la pizarra gris; la madera; el Clyde pardo de turba; el verde húmedo del desfiladero; el blanco del
   algodón), las texturas, los muros de sillares con uv en metros del mundo (la piedra sigue de una caja a la otra), la
   ventana de guillotina con su marco de piedra, el techo a cuatro aguas de pizarra con buhardillas, el molino entero (o
   quemado, como el Mill 3 en 1819), la rueda hidráulica que gira, el agua que cae, el agua de turba que corre, el canal
   (el lade), la ladera, los árboles del desfiladero, el andamio, el monitor silencioso de Owen y la gente de 1816.
   ESCALA: todas las medidas se dan EN METROS y cada función recibe `esc` (metros por baldosa; 8 por defecto, la de
   Yverdon). Una persona del juego mide ~0,85 baldosas, como en todas las épocas. El frente de cada pieza mira a +z y su
   costado visible a +x (las caras que ve la cámara).
   Reutiliza de yverdon/comun.js (sin copiarlo): pon, caja, propia, textura, fundir, h3, r2, O, matRep, matMundo, memoGeo,
   piso, persona, animarGente, juncos.
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, PAL, h3, r2, O, matRep, matMundo, memoGeo, matTablas, piso, persona, animarGente, juncos, YV } from '../yverdon/comun.js';

export { pon, caja, propia, textura, fundir, PAL, h3, r2, O, matRep, matMundo, memoGeo, matTablas, persona, animarGente, juncos, YV };

export const ESC = 8;                                   // metros por baldosa por defecto
export const metros = (esc = ESC) => v => v / esc;      // const M = metros(esc); M(46) → baldosas

export const NL = {
  // la arenisca de sillares: crema (Mill 1), dorada, parda (la del Mill 3 y las hileras viejas)
  arenisca: '#e2cfa6', areniscaL: '#eedfbf', areniscaD: '#c8b083', parda: '#c4a272', pardaL: '#d3b689', pardaD: '#a5845a',
  corte: '#a88d6c', corteD: '#8b7356',
  pizarra: '#6d7680', pizarraL: '#8b949c', pizarraD: '#525a63', plomo: '#4d5258',
  madera: '#94683f', maderaD: '#634329', maderaL: '#c39a69', maderaV: '#7c5a3a', carbon: '#3a2c22',
  marco: '#ece5d4', vidrio: '#3f4b57', vidrioL: '#6b7d8c', hueco: '#2a2420', hollin: '#4a423c', hollinD: '#332d29', enlucido: '#efe6d2', enlucidoD: '#ddd1b8',
  hierro: '#46433f', hierroL: '#6b6761', laton: '#c2a050',
  turba: '#7b5a3a', turbaD: '#5c4128', turbaL: '#a8865c', espuma: '#f1e9d8', espumaD: '#d8ccb3',
  prado: '#93b56f', pradoL: '#a8c681', pradoD: '#7a9d5a', musgo: '#6f8f4e', helecho: '#7e9e4a', helechoD: '#5f7f38',
  roble: '#557d3e', robleL: '#6e9850', robleD: '#41662f', fresno: '#6c9447', abedul: '#8fae5c', abedulT: '#e9e4d6', aliso: '#4d7039', haya: '#5f8a3f',
  tronco: '#6a553f', troncoD: '#4f3e2d',
  roca: '#a59d8d', rocaL: '#bdb6a6', rocaD: '#837b6c',
  grava: '#d7cdb6', calzada: '#bfb5a0', camino: '#d9c9a0', tierra: '#cdb893',
  algodon: '#f7f4ec', algodonD: '#e3ddcf', arpillera: '#c9b48c', arpilleraD: '#a8936a',
  // la ropa de 1816 en la aldea
  lino: '#e6dcc6', linoD: '#cfc3a8', pardo: '#7a5a3c', pardoD: '#5a4029', gris: '#6e6a64', azul: '#4a5d7c', azulD: '#34445e',
  verdeR: '#56694f', rojoR: '#9a4a3a', tartan: '#4f5d43', mostaza: '#b8963e', negro: '#2d2a2b',
};
export const TONOS_PRADO = ['#97b873', '#9fbf7a', '#8fb06b', '#a5c47f', '#92b46e'];   // el verde húmedo del desfiladero
export const TONOS_PATIO = ['#d6ccb5', '#d0c5ac', '#dbd2bd', '#cbbfa5', '#d3c9b2'];   // el patio de grava de los molinos
export const TONOS_CALLE = ['#cbbd9d', '#c4b594', '#d1c4a6', '#bfae8c', '#c8b998'];

/* ---------- las texturas ---------- */
const SILL = {
  arenisca: { j: '#b9a477', t: ['#e6d3aa', '#dcc69a', '#ead9b4', '#d4bd8e', '#e1cca1', '#cfb689', '#e8d7b0'] },
  crema: { j: '#c4b088', t: ['#efe2c4', '#e8d8b6', '#f2e6cc', '#e1cfa9', '#ecdcbc', '#dfcca5'] },
  parda: { j: '#94764e', t: ['#c9a87a', '#bc9a6a', '#d2b386', '#b08c5e', '#c4a272', '#a9855a', '#c8a676'] },
  quemada: { j: '#3a332d', t: ['#6b6157', '#5a5149', '#7a6e61', '#4f4741', '#8a7c6a', '#62584e'] },
};
/* la arenisca en sillares: seis hiladas parejas por repetición (unos 2 m), bloques de largo variado, el canto de arriba
   más claro, el grano, las manchas de la intemperie y la junta fina */
export const texSillares = (tono = 'arenisca') => textura('nl-sill-' + tono, 128, 128, (g, w, h) => {
  const S = SILL[tono] || SILL.arenisca; g.fillStyle = S.j; g.fillRect(0, 0, w, h);
  const F = 6, hf = h / F;
  for (let f = 0; f < F; f++) {
    let x = -h3(f, 2, tono.length) * 40;
    while (x < w) {
      const L = 26 + h3(f, x, 3) * 30, y = f * hf, c = S.t[Math.floor(h3(f, x, 4) * S.t.length)];
      g.fillStyle = c; g.fillRect(x + 1, y + 1, L - 1.4, hf - 1.4);
      g.fillStyle = 'rgba(255,250,235,.16)'; g.fillRect(x + 1, y + 1, L - 1.4, 2.2);              // el canto de arriba
      g.fillStyle = 'rgba(70,50,25,.10)'; g.fillRect(x + 1, y + hf - 3, L - 1.4, 1.6);            // la sombra de abajo
      for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? 'rgba(90,70,40,.12)' : 'rgba(255,248,225,.14)'; g.fillRect(x + 3 + h3(f, x, k) * (L - 7), y + 4 + h3(x, f, k) * (hf - 8), 2, 1); }
      if (h3(x, f, 7) < 0.2) { g.fillStyle = 'rgba(80,90,60,.10)'; g.beginPath(); g.ellipse(x + L * 0.5, y + hf * 0.6, L * 0.35, hf * 0.3, 0, 0, 7); g.fill(); }
      x += L;
    }
  }
  if (tono === 'quemada') { g.fillStyle = 'rgba(20,16,14,.35)'; for (let i = 0; i < 9; i++) g.fillRect(h3(i, 3) * w, 0, 4 + h3(i, 4) * 10, h); }
}, { repetir: true });
export const SILL_M = 2.0;   // lo que mide una repetición de los sillares en el mundo (m)
/* la pizarra: hiladas de lajas trabadas, seis grises con un punto azul, la sombra de cada hilada */
export const texPizarra = () => textura('nl-pizarra', 64, 64, (g, w, h) => {
  g.fillStyle = NL.pizarraD; g.fillRect(0, 0, w, h);
  const T = ['#6f7882', '#666f79', '#7a838c', '#5f6871', '#737c85', '#838b93', '#6a7178'];
  for (let f = 3; f >= 0; f--) {
    for (let c = -1; c < 6; c++) {
      const L = 12, x = c * L + (f % 2) * 6, y = f * 16;
      g.fillStyle = T[Math.floor(h3(c + 3, f, 5) * T.length)]; g.fillRect(x + 0.6, y, L - 1.2, 15.4);
      g.fillStyle = 'rgba(230,236,240,.12)'; g.fillRect(x + 1.5, y + 1, 2, 12);
      if (h3(c, f, 8) < 0.12) { g.fillStyle = 'rgba(170,175,140,.35)'; g.beginPath(); g.arc(x + 6, y + 9, 1.6, 0, 7); g.fill(); }   // el liquen
    }
    g.fillStyle = 'rgba(20,24,30,.35)'; g.fillRect(0, f * 16, w, 2);
  }
}, { repetir: true });
export const PIZ_M = 1.0;
/* la ventana de guillotina de doce vidrios (seis arriba y seis abajo): el marco pintado claro, el travesaño del medio más
   grueso, el vidrio oscuro con el reflejo del cielo arriba. `dentro`: vista desde adentro (el vidrio claro de la luz) */
export const texGuillotina = (dentro = false) => textura('nl-guill-' + dentro, 32, 48, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h);
  if (dentro) { gr.addColorStop(0, '#e4eef2'); gr.addColorStop(1, '#b7cdd8'); } else { gr.addColorStop(0, '#71808e'); gr.addColorStop(0.45, NL.vidrio); gr.addColorStop(1, '#333d47'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = dentro ? '#e8e0cc' : NL.marco;
  g.fillRect(0, 0, w, 2.5); g.fillRect(0, h - 2.5, w, 2.5); g.fillRect(0, 0, 2.5, h); g.fillRect(w - 2.5, 0, 2.5, h);
  g.fillRect(w / 3 - 0.6, 0, 1.3, h); g.fillRect(2 * w / 3 - 0.6, 0, 1.3, h);
  g.fillRect(0, h / 2 - 1.6, w, 3.2); g.fillRect(0, h / 4 - 0.6, w, 1.3); g.fillRect(0, 3 * h / 4 - 0.6, w, 1.3);
  if (!dentro) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(4, 4, 5, 6); g.fillRect(14, 28, 4, 5); }
});
/* el agua del Clyde y del lade: parda de turba, con sus ondas claras, el reflejo y las motas de espuma */
export const texTurba = () => textura('nl-turba3', 128, 128, (g, w, h) => {
  g.fillStyle = '#5e4c39'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(70,48,26,.35)'; g.beginPath(); g.ellipse((i * 53 + 30) % 128, (i * 23 + 60) % 128, 30, 9, 0, 0, 7); g.fill(); }   // lo hondo, más pardo
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(165,180,190,.24)'; g.beginPath(); g.ellipse((i * 41 + 10) % 128, (i * 37 + 20) % 128, 38, 6, 0, 0, 7); g.fill(); }   // el cielo reflejado
  for (let i = 0; i < 24; i++) { const y = (i * 37 + 5) % 128, x = (i * 53) % 128, L = 10 + (i % 4) * 4; g.strokeStyle = i % 2 ? 'rgba(240,236,226,.85)' : 'rgba(178,190,198,.6)'; g.lineWidth = i % 2 ? 1.2 : 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 2, x + L, y); g.stroke(); }
  g.fillStyle = 'rgba(245,240,228,.8)'; for (let i = 0; i < 14; i++) g.fillRect(h3(i, 5) * w, h3(i, 6) * h, 1.5, 1);
}, { repetir: true });
/* el agua que cae: hebras verticales claras sobre el pardo, que la animación hace bajar */
export const texCaida = () => textura('nl-caida', 32, 128, (g, w, h) => {
  g.fillStyle = '#cdbfa6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 22; i++) { const x = h3(i, 1) * w, L = 20 + h3(i, 2) * 60, y = h3(i, 3) * h; g.fillStyle = ['#f7f1e4', '#ebe1cc', '#a88c66', '#8a6e4c', '#fffaf0'][i % 5]; g.fillRect(x, y, 1.5 + h3(i, 4) * 2.5, L); g.fillRect(x, y - h, 1.5 + h3(i, 4) * 2.5, L); }
}, { repetir: true });

const matSill = (K, tono) => matMundo(K, 'nl-sill-' + tono, texSillares(tono));
export const matPizarra = K => matMundo(K, 'nl-pizarra', texPizarra());
const matGuill = (K, dentro = false) => matMundo(K, 'nl-guill-' + dentro, texGuillotina(dentro));

/* ---------- las formas con uv en metros del mundo ---------- */
/* una caja con uv del mundo: u y v se miden en metros desde el origen del mundo (x0, y0, z0 = la posición donde irá),
   así la textura sigue de una caja a la vecina. s: lo que mide una repetición, en baldosas */
function geoCajaMundo(w, h, d, x0, y0, z0, s) {
  const g = new THREE.BoxGeometry(w, h, d), p = g.getAttribute('position'), n = g.getAttribute('normal'), uv = g.getAttribute('uv');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + x0, y = p.getY(i) + y0, z = p.getZ(i) + z0, nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    if (Math.abs(nx) > 0.5) uv.setXY(i, (nx > 0 ? -z : z) / s, y / s);
    else if (Math.abs(ny) > 0.5) uv.setXY(i, x / s, z / s);
    else uv.setXY(i, (nz > 0 ? x : -x) / s, y / s);
  }
  return propia(g);
}
/* un bloque de sillares (dimensiones y posición en METROS; el centro de la caja en x, y, z) */
export function piedra(K, w, h, d, x, y, z, { tono = 'arenisca', esc = ESC, gr = 0.003 } = {}) {
  const M = metros(esc);
  const m = K.malla(geoCajaMundo(r2(M(w)), r2(M(h)), r2(M(d)), M(x), M(y), M(z), SILL_M / esc), matSill(K, tono), O(gr));
  m.position.set(M(x), M(y), M(z)); return m;
}
/* caras planas (triángulos o cuadriláteros, en baldosas) con uv en el plano de cada cara: u horizontal, v pendiente
   arriba (las hiladas de la pizarra quedan horizontales en cualquier faldón). s: una repetición, en baldosas */
export function poligonos(caras, s) {
  const pos = [], uv = [], up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3(), P = new THREE.Vector3();
  for (const c of caras) {
    const v = c.map(q => new THREE.Vector3(...q));
    a.subVectors(v[1], v[0]); b.subVectors(v[2], v[0]); n.crossVectors(a, b).normalize();
    U.crossVectors(up, n); if (U.lengthSq() < 1e-6) U.set(1, 0, 0); U.normalize(); V.crossVectors(n, U).normalize();
    const tri = v.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2];
    for (const i of tri) { P.copy(v[i]); pos.push(P.x, P.y, P.z); uv.push(P.dot(U) / s, P.dot(V) / s); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  return propia(geo);
}

/* ---------- la ventana de guillotina ----------
   w × h en metros; el marco de piedra (las jambas, el dintel algo más alto y la repisa que sale), el vidrio de doce con
   su marco claro. Base en y = 0, cara en z = 0, mira a +z. `hueco`: sin vidrio (la ruina); `hollin`: la mancha negra
   que el fuego dejó sobre el dintel; `dentro`: el vidrio claro visto desde adentro (sin piedra) */
export function ventanaGuillotina(K, w = 1.1, h = 1.7, { esc = ESC, marco = NL.areniscaL, hueco = false, hollin = false, dentro = false, gr = 0.0015 } = {}) {
  const M = metros(esc), g = new THREE.Group(), W = M(w), H = M(h), m = M(0.16), e = Math.max(0.004, M(0.06));
  if (dentro) { pon(g, K.malla(K.caja(r2(W + m), r2(H + m), r2(e)), NL.enlucidoD, O(gr)), 0, H / 2, e / 2); pon(g, K.malla(K.caja(r2(W), r2(H), r2(e * 0.5)), matGuill(K, true), { sinTinta: true }), 0, H / 2, e * 1.1); return g; }
  pon(g, K.malla(K.caja(r2(W + m * 2), r2(H + m), r2(e)), marco, O(gr)), 0, (H + m) / 2 - m * 0.2, e / 2);              // las jambas y el fondo del marco
  pon(g, K.malla(K.caja(r2(W + m * 2.4), r2(m * 1.3), r2(e * 1.4)), marco, O(gr)), 0, H + m * 0.55, e * 0.7);           // el dintel
  pon(g, K.malla(K.caja(r2(W + m * 2.6), r2(m * 0.7), r2(e * 2.2)), marco, O(gr)), 0, -m * 0.35, e * 1.1);              // la repisa
  if (hueco) {
    pon(g, K.malla(K.caja(r2(W), r2(H), r2(e * 0.5)), NL.hueco, { sinTinta: true }), 0, H / 2, e * 1.02);
    if (hollin) { pon(g, K.malla(K.caja(r2(W * 1.15), r2(H * 0.55), r2(e * 0.3)), NL.hollin, { sinTinta: true }), 0, H + m + H * 0.27, e * 0.9); pon(g, K.malla(K.caja(r2(W * 0.7), r2(H * 0.4), r2(e * 0.3)), NL.hollinD, { sinTinta: true }), 0, H + m + H * 0.2, e * 1.05); }
  } else pon(g, K.malla(K.caja(r2(W), r2(H), r2(e * 0.5)), matGuill(K), { sinTinta: true }), 0, H / 2, e * 1.02);
  return g;
}
/* pone un objeto que mira a +z sobre una cara del edificio: eje 'z' (la cara en z = c, u corre por x) o 'x' (la cara en
   x = c, u corre por z); s, hacia dónde mira. Todo en metros */
export function enCara(g, o, eje, s, c, u, y, esc = ESC) {
  const M = metros(esc);
  if (eje === 'z') { o.position.set(M(u), M(y), M(c)); o.rotation.y = s > 0 ? 0 : Math.PI; }
  else { o.position.set(M(c), M(y), M(u)); o.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; }
  g.add(o); return o;
}
/* la puerta de tablas con su marco de piedra (en metros; base en y = 0, mira a +z) */
export function puertaNL(K, w = 1.3, h = 2.4, { esc = ESC, marco = NL.areniscaL, color = 'maderaD', gr = 0.0015 } = {}) {
  const M = metros(esc), g = new THREE.Group(), W = M(w), H = M(h), m = M(0.2), e = Math.max(0.005, M(0.08));
  pon(g, K.malla(K.caja(r2(W + m * 2), r2(H + m), r2(e)), marco, O(gr)), 0, (H + m) / 2, e / 2);
  pon(g, K.malla(K.caja(r2(W), r2(H), r2(e * 0.6)), matTablas(K, W, H, YV[color] ? color : NL[color] || color), O(gr)), 0, H / 2, e * 1.05);
  return g;
}

/* ---------- el techo a cuatro aguas de pizarra ----------
   W (a lo largo de x) × D (fondo, z) × H (alto de la cumbrera sobre el alero), en metros; los cuatro faldones con la
   misma pendiente (las limatesas a 45° en planta), el alero corto de las fábricas escocesas, la cumbrera y las limatesas
   de plomo. `cortaIzq`: el techo termina en x = -W/2 con el corte a la vista (la maqueta abierta). Base en y = 0 */
export function techoPizarra(K, W, D, H, { esc = ESC, vuelo = 0.3, cortaIzq = false, gr = 0.003 } = {}) {
  const M = metros(esc), g = new THREE.Group(), w = M(W) / 2, d = M(D) / 2, v = M(vuelo), Hh = M(H), k = Hh / d;
  const a = w + v, b = d + v, y0 = -v * k, r = Math.max(0.001, w - d), s = PIZ_M / esc, xi = cortaIzq ? -w : -a;
  const caras = [
    [[xi, y0, b], [a, y0, b], [r, Hh, 0], [cortaIzq ? -w : -r, Hh, 0]],
    [[a, y0, -b], [xi, y0, -b], [cortaIzq ? -w : -r, Hh, 0], [r, Hh, 0]],
    [[a, y0, b], [a, y0, -b], [r, Hh, 0]],
  ];
  if (!cortaIzq) caras.push([[-a, y0, -b], [-a, y0, b], [-r, Hh, 0]]);
  caras.push([[xi, y0, -b], [a, y0, -b], [a, y0, b], [xi, y0, b]]);   // el plano de abajo del alero (cierra el sólido para la tinta)
  g.add(K.malla(poligonos(caras, s), matPizarra(K), O(gr)));
  if (cortaIzq) { const c = K.malla(poligonos([[[-w, y0, b], [-w, Hh, 0], [-w, y0, -b]]], s), NL.corte, O(gr)); g.add(c); }
  // la cumbrera y las limatesas de plomo
  const xr0 = cortaIzq ? -w : -r, Lr = r - xr0;
  if (Lr > 0.002) pon(g, caja(K, r2(Lr + 0.004), r2(M(0.22)), r2(M(0.32)), NL.plomo, O(0.0015)), (r + xr0) / 2, Hh + M(0.06), 0);
  const lima = (x1, z1) => { const A = new THREE.Vector3(x1, y0, z1), B = new THREE.Vector3(Math.sign(x1) * r, Hh, 0), L = A.distanceTo(B), o = caja(K, r2(M(0.24)), r2(M(0.16)), r2(L), NL.plomo, O(0.0012)); o.position.copy(A).lerp(B, 0.5); o.position.y += M(0.05); o.lookAt(B.x, B.y + M(0.05), B.z); g.add(o); };
  lima(a, b); lima(a, -b); if (!cortaIzq) { lima(-a, b); lima(-a, -b); }
  g.userData.alto = Hh; g.userData.altoEn = z => y0 + (b - Math.abs(z)) * k;   // la altura del faldón del frente a la profundidad z (en baldosas)
  return g;
}
/* la buhardilla chica: el frente de piedra con su ventanita, los costados de pizarra y su techito a cuatro aguas */
export function buhardilla(K, { esc = ESC, w = 1.5, h = 1.6, fondo = 2.4 } = {}) {
  const M = metros(esc), g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(M(w)), r2(M(h)), r2(M(fondo))), matPizarra(K), O(0.0015)), 0, M(h) / 2, -M(fondo) / 2);
  pon(g, K.malla(K.caja(r2(M(w + 0.1)), r2(M(h)), r2(M(0.12))), NL.areniscaL, O(0.0015)), 0, M(h) / 2, 0);
  const v = ventanaGuillotina(K, w - 0.6, h - 0.55, { esc }); v.position.set(0, M(0.25), M(0.06)); g.add(v);
  const t = techoPizarra(K, fondo + 0.3, w + 0.3, 0.75, { esc, vuelo: 0.12 }); t.rotation.y = Math.PI / 2; t.position.set(0, M(h), -M(fondo) / 2 + M(0.1)); g.add(t);
  return g;
}

/* ---------- el molino de algodón ----------
   El molino de New Lanark hacia 1816 (docs/era18-referencias.md): arenisca de sillares, 5 a 6 pisos, unos 45-50 m de largo
   por 11-12 de ancho, 15 vanos por piso, el frontón central de 3 vanos, el techo a cuatro aguas de pizarra con buhardillas
   chicas, las ventanas de guillotina. Centrado en x; el frente (el lado del río, donde van las ruedas) en z = +D/2.
   op (en metros): largo, ancho, pisos, hB (la planta baja), hP (los demás), vanos, vanosFondo, tono ('arenisca' | 'crema' |
   'parda'), fronton, buhardillas, puerta (en el costado +x), estado ('entero' | 'quemado'). Devuelve el grupo, con
   userData { largo, ancho, alto, ruedas: [x de cada rueda en m] } */
export function molino(K, op = {}) {
  const { esc = ESC, largo = 46, ancho = 12, pisos = 5, hB = 3.6, hP = 3.2, vanos = 15, vanosFondo = 4, tono = 'arenisca', fronton = true,
    buhardillas = 5, puerta = true, estado = 'entero', semilla = 1, gr = 0.004 } = op;
  const M = metros(esc), g = new THREE.Group(), L = largo, D = ancho, alto = hB + hP * (pisos - 1), zf = D / 2, xf = L / 2;
  const quemado = estado === 'quemado', marco = tono === 'parda' ? NL.arenisca : NL.areniscaL;
  const paso = L / vanos, xs = [...Array(vanos)].map((_, i) => -L / 2 + paso * (i + 0.5));
  const pasoF = D / vanosFondo, zs = [...Array(vanosFondo)].map((_, i) => -D / 2 + pasoF * (i + 0.5));
  const yv = p => p === 0 ? 0.95 : hB + (p - 1) * hP + 0.75;            // el antepecho de cada piso
  const hv = p => p === 0 ? 1.65 : p === pisos - 1 ? 1.45 : 1.7;         // el último piso, con ventanas algo más bajas
  if (!quemado) {
    g.add(piedra(K, L, alto, D, 0, alto / 2, 0, { tono, esc, gr }));
    g.add(piedra(K, L + 0.24, 0.9, D + 0.24, 0, 0.45, 0, { tono: 'parda', esc, gr: 0.002 }));                             // el zócalo
    g.add(piedra(K, L + 0.5, 0.45, D + 0.5, 0, alto - 0.2, 0, { tono: 'crema', esc, gr: 0.002 }));                        // la cornisa
    // la imposta entre la planta baja y el primer piso (solo en las caras que se ven)
    pon(g, caja(K, r2(M(L + 0.1)), r2(M(0.18)), r2(M(0.14)), marco, O(0.0015)), 0, M(hB - 0.05), M(zf + 0.07));
    pon(g, caja(K, r2(M(0.14)), r2(M(0.18)), r2(M(D + 0.1)), marco, O(0.0015)), M(xf + 0.07), M(hB - 0.05), 0);
  } else {
    // la ruina: cuatro muros sin techo ni pisos, el remate roto, el hollín por dentro
    const e = 0.9, rem = (x0, x1, z0, z1, eje) => {   // el muro con su remate irregular (tramos de alto distinto)
      const Lm = eje === 'x' ? x1 - x0 : z1 - z0; let u = 0, i = 0;
      while (u < Lm - 0.01) {
        const tr = Math.min(Lm - u, 2.2 + h3(semilla, i, 1) * 3.4), baja = h3(semilla, i, 2) < 0.55 ? h3(semilla, i, 3) * 2.6 : 0, hh = alto - 0.3 - baja;
        if (eje === 'x') g.add(piedra(K, tr, hh, z1 - z0, x0 + u + tr / 2, hh / 2, (z0 + z1) / 2, { tono, esc, gr }));
        else g.add(piedra(K, x1 - x0, hh, tr, (x0 + x1) / 2, hh / 2, z0 + u + tr / 2, { tono, esc, gr }));
        u += tr; i++;
      }
    };
    rem(-xf, xf, zf - e, zf, 'x'); rem(-xf, xf, -zf, -zf + e, 'x'); rem(xf - e, xf, -zf + e, zf - e, 'z'); rem(-xf, -xf + e, -zf + e, zf - e, 'z');
    g.add(piedra(K, L + 0.24, 0.9, D + 0.24, 0, 0.45, 0, { tono: 'parda', esc, gr: 0.002 }));
    // el hollín por dentro: placas en las caras de adentro de los cuatro muros
    const hi = alto - 2.4, mi = (w, d, x, z) => g.add(piedra(K, w, hi, d, x, hi / 2 + 0.3, z, { tono: 'quemada', esc, gr: 0.001 }));
    mi(L - 2 * e - 0.1, 0.06, 0, -zf + e + 0.03); mi(L - 2 * e - 0.1, 0.06, 0, zf - e - 0.03); mi(0.06, D - 2 * e - 0.1, -xf + e + 0.03, 0); mi(0.06, D - 2 * e - 0.1, xf - e - 0.03, 0);
    // los huecos que se ven desde arriba en las caras de adentro (el muro del fondo y el de la izquierda)
    for (let p = 0; p < pisos; p++) {
      xs.forEach(x => { const o = caja(K, r2(M(1.1)), r2(M(hv(p))), r2(M(0.04)), NL.hueco, { sinTinta: true }); o.position.set(M(x), M(yv(p) + hv(p) / 2), M(-zf + e + 0.07)); if (yv(p) + hv(p) < alto - 1.2) g.add(o); });
      zs.forEach(z => { const o = caja(K, r2(M(0.04)), r2(M(hv(p))), r2(M(1.1)), NL.hueco, { sinTinta: true }); o.position.set(M(-xf + e + 0.07), M(yv(p) + hv(p) / 2), M(z)); if (yv(p) + hv(p) < alto - 1.2) g.add(o); });
    }
    // adentro: el escombro, las vigas quemadas que quedaron apoyadas
    for (let i = 0; i < 14; i++) { const r = 0.9 + h3(semilla, i, 4) * 1.6, o = K.malla(K.roca(r2(M(r)), 3 + (i % 4)), ['#6d6359', '#554c44', '#7f7466', '#4a423b'][i % 4], O(0.002)); o.position.set(M(-L / 2 + 2 + h3(semilla, i, 5) * (L - 4)), M(r * 0.3), M(-D / 2 + 1.6 + h3(semilla, i, 6) * (D - 3.2))); o.scale.y = 0.55; g.add(o); }
    for (let i = 0; i < 9; i++) { const Lb = 5 + h3(semilla, i, 7) * 4, o = caja(K, r2(M(0.3)), r2(M(0.3)), r2(M(Lb)), NL.carbon, O(0.0015)); o.position.set(M(-L / 2 + 3 + i * (L - 6) / 8), M(Lb * 0.3), M(-D / 2 + e + Lb * 0.38 * (i % 2 ? 1 : 0.8))); o.rotation.set(0.9 + h3(i, 2) * 0.3, h3(i, 3) * 0.4 - 0.2, 0); g.add(o); }
  }
  // el frontón central de tres vanos (adelantado), con su óculo
  const ic = Math.floor(vanos / 2), wf = paso * 3;
  if (fronton) {
    if (!quemado) g.add(piedra(K, wf + 0.3, alto, 0.5, xs[ic], alto / 2, zf + 0.25, { tono: tono === 'parda' ? 'parda' : 'crema', esc, gr }));
    const hfr = 2.6, sh = new THREE.Shape(); sh.moveTo(-M(wf / 2 + 0.3), 0); sh.lineTo(M(wf / 2 + 0.3), 0); sh.lineTo(0, M(hfr)); sh.closePath();
    const fr = K.malla(memoGeo(K, `nlfr${r2(wf)}_${esc}`, () => propia(new THREE.ExtrudeGeometry(sh, { depth: M(0.6), bevelEnabled: false }))), tono === 'parda' ? NL.parda : NL.areniscaL, O(0.002));
    fr.position.set(M(xs[ic]), M(alto), M(zf - 0.1)); if (!quemado) g.add(fr);
    if (!quemado) { const ocu = K.malla(K.cilindro(r2(M(0.55)), r2(M(0.55)), r2(M(0.08)), 16), NL.vidrio, O(0.0015)); ocu.rotation.x = Math.PI / 2; ocu.position.set(M(xs[ic]), M(alto + 1.0), M(zf + 0.52)); g.add(ocu);
      const anillo = K.malla(K.toro(r2(M(0.62)), r2(M(0.1)), Math.PI * 2, 0.6), NL.areniscaL, O(0.0012)); anillo.position.set(M(xs[ic]), M(alto + 1.0), M(zf + 0.52)); g.add(anillo); }
  }
  // las ventanas del frente (+z) y del costado (+x)
  const fz = fronton && !quemado ? i => (Math.abs(i - ic) <= 1 ? zf + 0.5 : zf) : () => zf;
  for (let p = 0; p < pisos; p++) {
    if (quemado && yv(p) + hv(p) > alto - 1.4) continue;
    xs.forEach((x, i) => enCara(g, ventanaGuillotina(K, 1.1, hv(p), { esc, marco, hueco: quemado, hollin: quemado && p > 0 }), 'z', 1, fz(i), x, yv(p), esc));
    zs.forEach((z, i) => { if (puerta && p === 0 && i === vanosFondo - 1) return; enCara(g, ventanaGuillotina(K, 1.1, hv(p), { esc, marco, hueco: quemado, hollin: quemado && p > 0 }), 'x', 1, xf, z, yv(p), esc); });
  }
  if (puerta) enCara(g, puertaNL(K, 1.5, 2.6, { esc, marco }), 'x', 1, xf, zs[vanosFondo - 1], 0.05, esc);
  // el techo de pizarra con las buhardillas del frente
  if (!quemado) {
    const H = 4.4, t = techoPizarra(K, L, D, H, { esc, vuelo: 0.35 }); t.position.y = M(alto); g.add(t);
    const n = buhardillas, cand = xs.map((x, i) => i).filter(i => Math.abs(i - ic) > 1);
    for (let j = 0; j < n; j++) {
      const i = cand[Math.round((j + 0.5) * cand.length / n - 0.5)], b = buhardilla(K, { esc }), zb = D / 2 - 1.6;
      b.position.set(M(xs[i]), M(alto) + t.userData.altoEn(M(zb)) - M(0.25), M(zb)); g.add(b);
    }
  }
  g.userData.molino = { largo: L, ancho: D, alto, xs, zs };
  g.userData.alto = M(alto + (quemado ? 0 : 4.4));
  return g;
}

/* ---------- el agua ---------- */
/* el agua de turba que corre: un plano a la altura `nivel` (m) con la textura parda, que la animación hace correr en la
   dirección de `flujo`; con `losa`, las capas de la maqueta debajo. Dimensiones y posición en metros */
export function aguaTurba(K, w, d, x = 0, z = 0, { esc = ESC, nivel = -0.3, flujo = [1, 0], vel = 0.05, losa = true } = {}) {
  const M = metros(esc), g = new THREE.Group(), W = M(w), Dd = M(d);
  const tex = texTurba().clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(W / 1.2)), Math.max(1, Math.round(Dd / 1.2)));
  const top = new THREE.Mesh(propia(new THREE.PlaneGeometry(W, Dd)), K.matMapa(tex)); top.rotation.x = -Math.PI / 2; top.position.set(M(x), M(nivel), M(z)); top.receiveShadow = true; g.add(top);
  if (losa) {   // las capas de la maqueta bajo el agua, hasta el fondo de la losa (-0,34); si el agua está más abajo que la losa, nada
    const capa = (y0, y1, color) => { const b = K.malla(K.caja(r2(W), r2(y1 - y0), r2(Dd)), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(M(x), (y0 + y1) / 2, M(z)); g.add(b); };
    const top = M(nivel) - 0.004, yb = Math.max(M(nivel) - 0.16, -0.34);
    if (yb < top) capa(yb, top, NL.turbaD); if (yb > -0.34 + 0.002) capa(-0.34, yb, PAL.corte2);
  }
  g.userData.vivo = true;
  g.userData.animar = t => tex.offset.set(-flujo[0] * vel * t, flujo[1] * vel * t);
  return g;
}
/* el agua que cae: una lámina curva (de la boca, en y = 0, hacia abajo y adelante +z) con las hebras que bajan y la
   espuma que hierve al pie. ancho, alto y avance en metros */
export function caida(K, { esc = ESC, ancho = 3, alto = 3, avance = 1.2, espuma = true, vel = 0.9 } = {}) {
  const M = metros(esc), g = new THREE.Group(), N = 10, pos = [], uv = [], idx = [], W = M(ancho) / 2;
  for (let i = 0; i <= N; i++) { const s = i / N, z = M(avance) * Math.sqrt(s) * (0.6 + 0.4 * s), y = -M(alto) * s * s * 0.35 - M(alto) * s * 0.65; pos.push(-W, y, z, W, y, z); uv.push(0, 1 - s * 2, 1, 1 - s * 2); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const tex = texCaida().clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(M(ancho) / 0.12)), 1);
  const lam = new THREE.Mesh(propia(geo), K.matMapa(tex, { side: THREE.DoubleSide })); g.add(lam);
  const bolas = [];
  if (espuma) for (let i = 0; i < 9; i++) { const b = K.malla(K.esfera(1, 0.5), i % 3 ? NL.espuma : NL.espumaD, { grosor: 0.002, sombra: false }); const r = M(0.35 + h3(i, 3) * 0.35); b.scale.set(r, r * 0.55, r); b.position.set((h3(i, 1) - 0.5) * W * 2.1, -M(alto), M(avance) + (h3(i, 2) - 0.3) * M(1.2)); b.userData.r = r; b.userData.y0 = b.position.y; g.add(b); bolas.push(b); }
  g.userData.vivo = true;
  g.userData.animar = t => { tex.offset.y = t * vel; bolas.forEach((b, i) => { const k = 0.8 + 0.3 * Math.sin(t * 5 + i * 1.7); b.scale.set(b.userData.r * k, b.userData.r * 0.55 * k, b.userData.r * k); b.position.y = b.userData.y0 + 0.004 * Math.sin(t * 6 + i); }); };
  return g;
}
/* el canal (el lade) que trae el agua a las ruedas: a lo largo de x, los dos muros de sillares con su albardilla y el agua
   parda que corre. L, ancho, en metros; centrado en x, z; el borde de arriba de los muros en y = 0,15 m */
export function canal(K, L, ancho = 4, x = 0, z = 0, { esc = ESC, muro = 0.8, nivel = -0.5, vel = 0.12, losa = true, flujo = [1, 0] } = {}) {
  const g = new THREE.Group();
  g.add(aguaTurba(K, L, ancho - muro * 2 + 0.02, x, z, { esc, nivel, vel, losa, flujo }));
  [-1, 1].forEach(s => { const zc = z + s * (ancho / 2 - muro / 2); const hm = 0.15 + 0.34 * esc; g.add(piedra(K, L, hm, muro, x, 0.15 - hm / 2, zc, { tono: 'parda', esc, gr: 0.002 })); g.add(piedra(K, L, 0.22, muro + 0.14, x, 0.11, zc, { tono: 'crema', esc, gr: 0.0015 })); });
  g.userData.vivo = true; return g;
}

/* ---------- la rueda hidráulica ----------
   De madera, de pecho (el agua entra a media altura): dos llantas, los rayos, los cangilones entre las llantas, el cubo y el
   eje de hierro. Eje a lo largo de x; gira alrededor de x. r y ancho en metros. Devuelve el grupo (vivo) con
   userData.animar(t). vel: vueltas por segundo con el signo del giro (negativo = la parte de arriba va hacia -z) */
export function rueda(K, { esc = ESC, r = 3.5, ancho = 3.2, rayos = 8, cangilones = 32, vel = -0.07, gr = 0.0015 } = {}) {
  const M = metros(esc), g = new THREE.Group(), gira = new THREE.Group(); g.add(gira);
  const R = M(r), A = M(ancho), tt = M(0.2);
  [-1, 1].forEach(s => {
    const ll = K.malla(K.toro(r2(R), r2(tt), Math.PI * 2, 1.4), NL.maderaD, O(gr)); ll.rotation.y = Math.PI / 2; ll.position.x = s * A / 2; gira.add(ll);
    const ll2 = K.malla(K.toro(r2(R * 0.78), r2(tt * 0.7), Math.PI * 2, 1.2), NL.madera, O(gr)); ll2.rotation.y = Math.PI / 2; ll2.position.x = s * A / 2; gira.add(ll2);
    for (let i = 0; i < rayos; i++) { const a = i / rayos * Math.PI * 2, ry = caja(K, r2(M(0.16)), r2(R * 1.96), r2(M(0.22)), NL.madera, O(gr)); ry.rotation.x = a; ry.position.x = s * A / 2; if (i < rayos / 2) gira.add(ry); }
  });
  for (let i = 0; i < cangilones; i++) {   // los cangilones: tablas entre las dos llantas, inclinadas
    const a = i / cangilones * Math.PI * 2, c = caja(K, r2(A), r2(M(0.9)), r2(M(0.08)), i % 2 ? NL.maderaV : NL.madera, O(0.0012));
    c.position.set(0, Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9); c.rotation.x = -a + 0.5; gira.add(c);
  }
  const fondo = K.malla(memoGeo(K, `nlsol${r2(R)}_${r2(A)}`, () => propia(new THREE.CylinderGeometry(r2(R * 0.8), r2(R * 0.8), r2(A * 0.96), 28, 1, true))), NL.maderaV, { grosor: gr, side: THREE.DoubleSide }); fondo.rotation.z = Math.PI / 2; gira.add(fondo);   // el tambor de tablas del fondo de los cangilones (abierto: se ven los rayos)
  const cubo = K.malla(K.cilindro(r2(M(0.55)), r2(M(0.55)), r2(A + M(0.5)), 10), NL.hierro, O(gr)); cubo.rotation.z = Math.PI / 2; gira.add(cubo);
  const eje = K.malla(K.cilindro(r2(M(0.2)), r2(M(0.2)), r2(A + M(2.4)), 8), NL.hierroL, O(gr)); eje.rotation.z = Math.PI / 2; g.add(eje);
  fundir(K, gira, 0.002);
  g.userData.vivo = true; g.userData.r = R; g.userData.ancho = A;
  g.userData.animar = t => { gira.rotation.x = t * vel * Math.PI * 2; };
  return g;
}

/* ---------- el monitor silencioso de Owen ----------
   El taco de madera de cuatro caras (negro: malo; azul: indiferente; amarillo: bueno; blanco: excelente) colgado junto a
   cada puesto, con la cara que toca hacia el pasillo. Real: unos 5 × 2,5 cm; `tam` (m) lo agranda para que se lea */
export const CARAS_MONITOR = { negro: '#2b2827', azul: '#3d6aa8', amarillo: '#e5c13d', blanco: '#f6f3ea' };
export function monitorSilencioso(K, cara = 'amarillo', { esc = ESC, tam = 0.16, gr = 0.0012 } = {}) {
  const M = metros(esc), g = new THREE.Group(), C = CARAS_MONITOR, orden = ['negro', 'azul', 'amarillo', 'blanco'];
  // las caras del BoxGeometry: +x, -x, +y, -y, +z, -z; la que toca va a +z
  const k = orden.indexOf(cara), lados = [orden[(k + 1) % 4], orden[(k + 3) % 4]], atras = orden[(k + 2) % 4];
  const mats = [C[lados[0]], C[lados[1]], NL.maderaL, NL.maderaL, C[cara], C[atras]].map(c => K.mat(c));
  const t = K.malla(K.caja(r2(M(tam * 0.55)), r2(M(tam)), r2(M(tam * 0.55))), mats, O(gr)); t.position.y = -M(tam) / 2; g.add(t);
  pon(g, caja(K, r2(M(0.025)), r2(M(0.12)), r2(M(0.025)), NL.hierro, { sinTinta: true }), 0, M(0.06), 0);   // el clavo
  return g;
}

/* ---------- la ladera, los árboles y las rocas ---------- */
/* la ladera del desfiladero: un perfil (z, alto en m) estirado a lo largo de x, con la cara de corte de la maqueta en los
   costados y el verde húmedo arriba; perfil: [[z, y], ...] de adelante (+z) hacia atrás */
export function ladera(K, w, perfil, x = 0, { esc = ESC } = {}) {
  const M = metros(esc), sh = new THREE.Shape(), P = perfil.map(([z, y]) => [M(z), M(y)]), base = -0.34;
  sh.moveTo(-P[0][0], base); P.forEach(([z, y]) => sh.lineTo(-z, y)); sh.lineTo(-P[P.length - 1][0], base); sh.closePath();
  const geo = propia(new THREE.ExtrudeGeometry(sh, { depth: r2(M(w)), bevelEnabled: false, curveSegments: 4 })); geo.rotateY(Math.PI / 2); geo.translate(M(x) - M(w) / 2, 0, 0);
  const m = K.malla(geo, [K.mat(PAL.corte1), K.mat(NL.prado)], O(0.02)); m.receiveShadow = true; return m;
}
/* los árboles del desfiladero del Clyde: 'roble', 'fresno', 'haya', 'abedul' (el tronco blanco) y 'aliso' (el de la
   orilla); s ~1 mide unos 8 m (una baldosa a la escala de 8) */
export function arbolNL(K, tipo = 'roble', s = 1, semilla = 1) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 7);
  const tr = (h, rr, col = NL.tronco) => pon(g, K.malla(K.cilindro(r2(rr * 0.65), r2(rr), r2(h), 6), col, O(0.002)), 0, h / 2, 0);
  const copa = (lista, gr = 0.004) => lista.forEach(([x, y, z, rr, c, sy = 1], i) => { const m = K.malla(K.esfera(1, 0.5), c, O(gr)); const q = rr * s * (0.88 + r(i) * 0.24); m.scale.set(q, q * sy, q); m.position.set(x * s, y * s, z * s); g.add(m); });
  if (tipo === 'abedul') { tr(0.42 * s, 0.03 * s, NL.abedulT); copa([[0, 0.62, 0, 0.17, NL.abedul, 1.5], [0.07, 0.75, 0.04, 0.12, '#a5c26f', 1.4], [-0.06, 0.52, -0.03, 0.12, '#7c9a4c', 1.3]], 0.003); pon(g, caja(K, 0.012, 0.01, 0.012, '#3a3330', { sinTinta: true }), 0.02 * s, 0.18 * s, 0.025 * s); }
  else if (tipo === 'aliso') { tr(0.3 * s, 0.04 * s, NL.troncoD); copa([[0, 0.55, 0, 0.19, NL.aliso, 1.35], [0.08, 0.66, 0.04, 0.13, '#5f8446', 1.3], [-0.07, 0.48, -0.04, 0.13, '#3f5e2f', 1.2]]); }
  else if (tipo === 'fresno') { tr(0.36 * s, 0.04 * s); copa([[0, 0.6, 0, 0.22, NL.fresno, 0.85], [0.14, 0.58, 0.06, 0.15, '#82a95b', 0.8], [-0.13, 0.56, -0.05, 0.15, '#5b8040', 0.8], [0.02, 0.72, 0.02, 0.13, '#93b86a', 0.8]]); }
  else if (tipo === 'haya') { tr(0.3 * s, 0.05 * s, '#8a8072'); copa([[0, 0.55, 0, 0.26, NL.haya, 0.95], [0.15, 0.55, 0.07, 0.17, '#74a04e', 0.9], [-0.14, 0.52, -0.06, 0.17, '#4d7634', 0.9], [0.02, 0.74, 0.02, 0.16, '#86b05e', 0.85]]); }
  else { tr(0.3 * s, 0.055 * s); copa([[0, 0.52, 0, 0.27, NL.roble, 0.8], [0.15, 0.5, 0.08, 0.19, NL.robleL, 0.8], [-0.15, 0.49, -0.06, 0.19, NL.robleD, 0.8], [0.03, 0.68, 0.02, 0.17, '#7ba55b', 0.75], [-0.05, 0.6, 0.13, 0.13, '#628c45', 0.8]]); }
  g.rotation.y = r(9) * 6.28; return g;
}
/* una roca de arenisca gris del cauce (con su musgo arriba); r en metros */
export function roca(K, r = 1.2, { esc = ESC, semilla = 1, musgo = true } = {}) {
  const M = metros(esc), g = new THREE.Group(), R = M(r);
  const m = K.malla(K.roca(r2(R), semilla % 7 + 1), [NL.roca, NL.rocaL, NL.rocaD][semilla % 3], O(0.003)); m.scale.set(1, 0.62, 0.9); g.add(m);
  if (musgo) { const c = K.malla(K.esfera(1, 0.5), NL.musgo, O(0.002)); c.scale.set(R * 0.6, R * 0.2, R * 0.5); c.position.set(-R * 0.1, R * 0.48, 0); g.add(c); }
  return g;
}
/* las matas de helecho y de pasto húmedo (instanciadas: no cuestan llamadas); w, d en metros */
export function matas(K, w, d, x = 0, z = 0, { esc = ESC, n = null, semilla = 1, y = 0, yDe = null } = {}) {
  const M = metros(esc), g = new THREE.Group(), N = n ?? Math.max(4, Math.round(M(w) * M(d) * 18)), geo = K.esfera(1, 0.4), o = new THREE.Object3D();
  [[NL.helecho, 0], [NL.helechoD, 1], [NL.pradoL, 2]].forEach(([c, t]) => {
    const im = K.instancias(geo, c, N, { grosor: 0.0015 });
    for (let i = 0; i < N; i++) { const r = M(0.5 + h3(semilla, i, t) * 0.7), zm = z + (h3(semilla, t + 2, i) - 0.5) * d; o.position.set(M(x) + (h3(i, semilla, t + 1) - 0.5) * M(w), M(yDe ? yDe(zm) : y) + r * 0.25, M(zm)); o.scale.set(r, r * 0.55, r); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* el suelo de la hoja (con su losa): 'prado' (el verde húmedo), 'patio' (la grava de los molinos) o 'calle'; en metros */
export function suelo(K, w, d, x = 0, z = 0, { esc = ESC, tipo = 'prado', flores = 0, semilla = 1 } = {}) {
  const M = metros(esc), tonos = tipo === 'patio' ? TONOS_PATIO : tipo === 'calle' ? TONOS_CALLE : TONOS_PRADO;
  return piso(K, M(w), M(d), M(x), M(z), { tipo: tipo === 'prado' ? 'pre' : 'tierra', tonos, flores, semilla });
}

/* el suelo de un rectángulo [x0, x1] × [z0, z1] (m) con huecos rectangulares (los fosos de las ruedas, el canal): lo
   arma con los menos rectángulos que puede, cortando por los bordes de los huecos. huecos: [[x0, x1, z0, z1], ...] */
export function sueloConHuecos(K, x0, x1, z0, z1, huecos = [], op = {}) {
  const g = new THREE.Group(), xs = [...new Set([x0, x1, ...huecos.flatMap(h => [h[0], h[1]]).filter(x => x > x0 && x < x1)])].sort((a, b) => a - b);
  let previo = null;
  const tiras = [];
  for (let i = 0; i < xs.length - 1; i++) {
    const a = xs[i], b = xs[i + 1], m = (a + b) / 2, cortes = huecos.filter(h => h[0] <= m && h[1] >= m).map(h => [Math.max(z0, h[2]), Math.min(z1, h[3])]).sort((p, q) => p[0] - q[0]);
    const libres = []; let z = z0; for (const [c0, c1] of cortes) { if (c0 > z) libres.push([z, c0]); z = Math.max(z, c1); } if (z < z1) libres.push([z, z1]);
    const clave = JSON.stringify(libres);
    if (previo && previo.clave === clave) previo.b = b; else { previo = { a, b, libres, clave }; tiras.push(previo); }
  }
  for (const t of tiras) for (const [c0, c1] of t.libres) if (c1 - c0 > 0.01) g.add(suelo(K, t.b - t.a, c1 - c0, (t.a + t.b) / 2, (c0 + c1) / 2, op));
  return g;
}

/* ---------- el andamio de madera ----------
   Los pies derechos de rollizo cada ~2 m, los largueros, las tablas de los pisos de trabajo y la escalera, contra una cara
   a lo largo de x (el andamio sale hacia +z). L, alto en metros; base en y = 0 */
export function andamio(K, L, alto, { esc = ESC, sale = 1.5, pisos = null, escalera = true } = {}) {
  const M = metros(esc), g = new THREE.Group(), n = Math.max(2, Math.round(L / 2.2) + 1), niv = pisos ?? Math.max(1, Math.floor(alto / 2.2));
  const poste = (x, z, h) => pon(g, K.malla(K.cilindro(r2(M(0.08)), r2(M(0.1)), r2(M(h)), 5), NL.maderaL, O(0.001)), M(x), M(h / 2), M(z));
  for (let i = 0; i < n; i++) { const x = -L / 2 + L * i / (n - 1), h = alto + 0.8 + h3(i, 3) * 0.6; poste(x, 0.25, h); poste(x, sale, h); }
  for (let k = 1; k <= niv; k++) {
    const y = k * alto / niv;
    [0.25, sale].forEach(z => pon(g, K.malla(K.cilindro(r2(M(0.07)), r2(M(0.07)), r2(M(L + 0.4)), 5), NL.madera, O(0.001)), 0, M(y), M(z)).rotation.z = Math.PI / 2);
    pon(g, K.malla(K.caja(r2(M(L)), r2(M(0.06)), r2(M(sale - 0.1))), matTablas(K, M(L), M(sale), 'maderaL'), O(0.0012)), 0, M(y + 0.08), M((sale + 0.25) / 2 + 0.05));
    if (k % 2) for (let i = 0; i < n - 1; i++) { const x0 = -L / 2 + L * i / (n - 1), x1 = -L / 2 + L * (i + 1) / (n - 1), dx = x1 - x0, dy = alto / niv, Lc = Math.hypot(dx, dy); const c = K.malla(K.cilindro(r2(M(0.05)), r2(M(0.05)), r2(M(Lc)), 4), NL.maderaV, O(0.001)); c.position.set(M((x0 + x1) / 2), M(y - dy / 2), M(sale + 0.05)); c.rotation.z = Math.atan2(dx, dy) * (i % 2 ? 1 : -1); g.add(c); }
  }
  if (escalera) { const ex = L / 2 + 0.5, Le = alto / niv + 0.8, e = new THREE.Group(); [-0.25, 0.25].forEach(s => pon(e, K.malla(K.cilindro(r2(M(0.05)), r2(M(0.05)), r2(M(Le)), 4), NL.maderaL, O(0.001)), M(s), M(Le / 2), 0)); for (let i = 1; i < Le / 0.35; i++) pon(e, K.malla(K.cilindro(r2(M(0.03)), r2(M(0.03)), r2(M(0.5)), 4), NL.madera, { sinTinta: true }), 0, M(i * 0.35), 0).rotation.z = Math.PI / 2; e.position.set(M(ex), 0, M(sale * 0.6)); e.rotation.x = -0.25; e.rotation.y = Math.PI / 2; g.add(e); }
  return g;
}

/* ---------- la gente de 1816 ----------
   Sobre persona() de yverdon/comun.js (que a su vez viste crearPersona): los tipos de la aldea.
   'obrero' (camisa de lino y chaleco), 'obrera' (falda, delantal y cofia), 'nino' y 'nina' (los niños de la hilandería, con
   la ropa de trabajo), 'ninoEscuela' y 'ninaEscuela' (la túnica blanca de algodón de la escuela de Owen), 'encargado' (el
   capataz, de levita gris), 'owen' (casaca oscura y sombrero de copa), 'maestro' (de levita parda: James Buchanan, el
   tejedor que hacía marchar a los niños con su flauta) y 'visitante' (levita y copa). */
const ROPA_OBRERO = [NL.lino, NL.linoD, '#d8cfbb', NL.gris], CHALECO = [NL.pardo, NL.azulD, NL.tartan, NL.pardoD, NL.rojoR];
const ROPA_OBRERA = [NL.azul, NL.pardo, NL.rojoR, NL.verdeR, '#7d6b8a', NL.mostaza], ROPA_NINO = [NL.pardo, NL.gris, NL.azul, NL.tartan, '#8a7458', NL.linoD];
export function gente(K, x, z, rot = 0.5, op = {}) {
  const { tipo = 'obrero', semilla = 0, pose = 'quieto', ...resto } = op, s = semilla;
  const piel = Math.floor(h3(s, 2) * 2), pelo = ['#5a3d25', '#8a5a2e', '#3a2a1e', '#b07a3e', '#2e241c'][s % 5];
  let o;
  if (tipo === 'obrero') o = { tipo: 'campesino', colorRopa: ROPA_OBRERO[s % 4], pantalon: [NL.pardo, NL.gris, NL.pardoD][s % 3], piel, colorPelo: pelo, chal: CHALECO[s % 5], vestir: { sombrero: s % 3 === 0 ? 'ala' : null } };
  else if (tipo === 'obrera') o = { tipo: 'dama', colorRopa: ROPA_OBRERA[s % 6], delantal: NL.lino, piel, colorPelo: pelo, chal: s % 2 ? NL.rojoR : null, vestir: { sombrero: null, talle: null, cofia: true } };
  else if (tipo === 'nino') o = { tipo: 'nino', colorRopa: ROPA_NINO[s % 6], pantalon: [NL.pardo, NL.gris][s % 2], zapato: NL.pardoD, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'nina') o = { tipo: 'nina', colorRopa: ROPA_OBRERA[(s + 2) % 6], delantal: NL.lino, piel, colorPelo: pelo, vestir: { cofia: s % 2 === 0 } };
  else if (tipo === 'ninoEscuela') o = { tipo: 'nino', ropa: 'tunica', colorRopa: NL.algodon, orla: NL.algodonD, pantalon: null, zapato: NL.pardoD, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'ninaEscuela') o = { tipo: 'nina', colorRopa: NL.algodon, delantal: null, piel, colorPelo: pelo, vestir: { cofia: false } };
  else if (tipo === 'encargado') o = { tipo: 'maestro', colorRopa: NL.gris, pelo: 'corto', colorPelo: '#4a3a2c', vestir: { corbata: true, cuello: '#55524c' } };
  else if (tipo === 'owen') o = { tipo: 'caballero', colorRopa: '#2f3a52', pantalon: NL.lino, colorPelo: '#6a4a2e', vestir: { faldones: '#2f3a52', cuello: '#232c3f' } };
  else if (tipo === 'maestro') o = { tipo: 'maestro', colorRopa: NL.pardo, colorPelo: '#5a3d25', vestir: { cuello: NL.pardoD } };
  else o = { tipo };
  return persona(K, x, z, rot, { ...o, semilla: s, pose, ...resto });
}
/* anima todo lo vivo de un grupo: las ruedas, el agua, lo que traiga userData.animar y la gente (la lista se arma una vez) */
export function animarTodo(grupo, t, dt) {
  if (!grupo.userData.vivos) { const l = []; grupo.traverse(o => { if (o.userData.animar) l.push(o); }); grupo.userData.vivos = l; }
  for (const o of grupo.userData.vivos) o.userData.animar(t, dt);
  animarGente(grupo, t, dt);
}
/* una pieza con su suelo, para la hoja: funde lo que no se mueve y devuelve { g, pieza } */
export function conSuelo(K, pieza, extra = [], { fundirla = true } = {}) {
  const g = new THREE.Group(); if (fundirla) fundir(K, pieza, 0.012); g.add(pieza); extra.forEach(e => g.add(e)); return { g, pieza };
}
