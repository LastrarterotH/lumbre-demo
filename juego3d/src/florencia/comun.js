/* ============================================================
   florencia/comun
   Lo que comparten las piezas de Florencia (Época 16, docs/era16-plan.md: el Renacimiento, la ciudad hacia 1470):
   la paleta toscana, las texturas (los coppi de los techos, la pietra forte ocre de los palacios y los puentes, el
   almohadillado, el revoque de colores, la pietra serena gris de los marcos y las columnas, el enlosado y el agua del
   Arno), el techo florentino de pendiente baja con su ALERO ANCHO sobre canes de madera (la gronda, lo que más se
   reconoce de la ciudad desde arriba), las ventanas de arco con su marco de pietra serena, la casa florentina (tienda
   de arco en la planta baja, revoque arriba, cornisas entre pisos; a veces con sporto, con altana o en torre) y lo de
   la hoja de bocetos (el suelo con su losa, el río y un florentino con su lucco para medir).
   Escala: 1 = una baldosa; una persona mide ~1,0; las casas, 0,85-1,2 con el techo. El frente de cada pieza mira a +z.
   ============================================================ */
import * as THREE from 'three';
import { PAL, fundir } from '../kit.js';
import { pon, caja, propia, textura, olivo } from '../agora/monumentos.js';
import { cipres, pino } from '../roma/monumentos.js';
import { crearPersona } from '../actores.js';

export { pon, caja, propia, textura, olivo, cipres, pino, fundir, PAL };

export const FL = {
  coppo: '#c9683f', coppoD: '#a24f2f', coppoL: '#e08a5c', coppoV: '#b8714e',    // los coppi: terracota de la Impruneta
  forte: '#c9a46a', forteD: '#a8844f', forteL: '#dcbd86', forteS: '#b8935c',    // la pietra forte: arenisca ocre parda
  serena: '#9aa3a1', serenaD: '#7c8583', serenaL: '#b9c0bd',                   // la pietra serena de Fiesole: gris azulada
  crema: '#efe2c4', ocre: '#e3b878', amarillo: '#ebcb83', rosa: '#e7b9a1', blanco: '#f3ecdc', siena: '#d39a6a',   // los revoques
  marmol: '#f3efe6', marmolD: '#ddd6c8', verde: '#4f7a62', verdeD: '#3d6250', rojo: '#c87a6e',   // los mármoles: Carrara, el verde de Prato, el rosa de Siena
  gronda: '#7a5636', grondaD: '#5a3e26', madera: '#9a6a42', maderaD: '#6c4a2c', maderaL: '#c08f5e',
  hueco: '#3a2e28', impannata: '#efe0b6', hierro: '#4a4440', oro: '#e2b84c', oroD: '#b98d34', bronce: '#8c6538',
  agua: '#93bcb2', aguaD: '#6f9a8f', aguaL: '#d6e8dc',                            // el Arno: verde jade gris, con el limo
  tierra: '#e6d6ae', hierba: '#b9c98a', hierbaD: '#a2b674', hierbaL: '#cad8a0', camino: '#dcc896',
  cipres: '#3f6b46', olivo: '#9fae7e', vid: '#7f9a4f',
  lucco: '#a8322c', luccoD: '#7d2420', negro: '#2e2826', lana: '#e9dfc8', azul: '#3f5f8f', azulL: '#7f9cc4',
};

export const h3 = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
export const r2 = n => Math.round(n * 1000) / 1000;
export const O = (gr = 0.004) => ({ grosor: gr });

/* ---------- las texturas ---------- */
const MR = new WeakMap();
/* un material con textura repetida (para cajas y láminas, cuyas uv van de 0 a 1): la textura se clona por repetición
   redondeada y el material queda en caché */
export function matRep(K, clave, tex, ru = 1, rv = 1, extra = {}) {
  let m = MR.get(K); if (!m) MR.set(K, m = new Map());
  const ku = Math.max(1, Math.round(ru)), kv = Math.max(1, Math.round(rv)), k = `${clave}_${ku}_${kv}`;
  if (!m.has(k)) { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(ku, kv); m.set(k, K.matMapa(t, extra)); }
  return m.get(k);
}
/* un material con la textura tal cual (para geometrías con las uv en unidades del mundo, como el techo) */
export function matMundo(K, clave, tex) { let m = MR.get(K); if (!m) MR.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, K.matMapa(tex)); return m.get(clave); }

/* los coppi: las hileras de tejas curvas que bajan por la pendiente (el canal abajo, la cobija arriba, con su brillo), el
   traslape de cada hilada y tejas de otro tono sueltas, como en todo techo viejo. Las hileras corren a lo largo de v. */
export const texCoppi = () => textura('fl-coppi', 64, 64, (g, w, h) => {
  g.fillStyle = FL.coppo; g.fillRect(0, 0, w, h);
  const tonos = [FL.coppo, FL.coppoL, FL.coppoV, '#d27a4c', '#bf6440'];
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) {
    const x = c * 16, y = f * 16;
    g.fillStyle = tonos[Math.floor(h3(c, f, 1) * tonos.length)]; g.fillRect(x + 1, y, 9, 16);   // la cobija (convexa)
    g.fillStyle = 'rgba(255,225,190,.38)'; g.fillRect(x + 3, y, 2, 15);                         // su brillo
    g.fillStyle = FL.coppoD; g.fillRect(x + 11, y, 5, 16);                                       // el canal (cóncavo) en sombra
    g.fillStyle = 'rgba(70,25,10,.35)'; g.fillRect(x + 1, y + 14, 9, 2);                        // el traslape
    if (h3(c, f, 4) < 0.18) { g.fillStyle = 'rgba(190,180,140,.45)'; g.beginPath(); g.arc(x + 5 + h3(c, f, 5) * 4, y + 6 + h3(c, f, 6) * 6, 2, 0, 7); g.fill(); }   // el liquen
  }
}, { repetir: true });
export const TEJA = 0.2;   // lo que mide una repetición de los coppi en el mundo (cuatro hileras)
export const matCoppi = K => matMundo(K, 'fl-coppi', texCoppi());
/* para un techo hecho con una caja: largo a lo largo de la pendiente, ancho a lo largo del alero */
export const matCoppiCaja = (K, ancho, largo) => matRep(K, 'fl-coppi-c', texCoppi(), ancho / TEJA, largo / TEJA);

/* la pietra forte en sillares: hiladas de alto distinto, bloques largos, tres tonos de ocre pardo, la junta fina */
export const texForte = () => textura('fl-forte', 64, 64, (g, w, h) => {
  g.fillStyle = '#e0cfa6'; g.fillRect(0, 0, w, h);
  const tonos = [FL.forte, FL.forteL, FL.forteS, '#c39b62', '#d1b07a'], filas = [0, 14, 30, 42, 64];
  for (let f = 0; f < 4; f++) { let x = -h3(f, 2) * 24; while (x < w) { const L = 18 + h3(f, x, 3) * 22; g.fillStyle = tonos[Math.floor(h3(f, x, 4) * tonos.length)]; g.fillRect(x + 1, filas[f] + 1, L - 1, filas[f + 1] - filas[f] - 1); g.fillStyle = 'rgba(110,80,40,.12)'; for (let k = 0; k < 3; k++) g.fillRect(x + 3 + h3(f, x, k) * (L - 6), filas[f] + 3 + h3(x, f, k) * 8, 2, 1); x += L; } }
}, { repetir: true });
export const matForte = (K, w, h) => matRep(K, 'fl-forte', texForte(), w / 0.42, h / 0.42);
/* el almohadillado (el bugnato) de los palacios: cada sillar abombado, la luz arriba a la izquierda, la sombra abajo */
export const texBugnato = () => textura('fl-bugnato', 64, 64, (g, w, h) => {
  g.fillStyle = '#8f7550'; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 4; f++) for (let c = -1; c < 3; c++) {
    const x = c * 32 + (f % 2) * 16, y = f * 16, L = 30;
    g.fillStyle = [FL.forte, FL.forteS, '#c39b62'][Math.floor(h3(f, c, 7) * 3)]; g.fillRect(x + 1, y + 1, L, 14);
    g.fillStyle = 'rgba(255,236,196,.45)'; g.fillRect(x + 1, y + 1, L, 2); g.fillRect(x + 1, y + 1, 2, 14);
    g.fillStyle = 'rgba(70,48,22,.45)'; g.fillRect(x + 1, y + 13, L, 2); g.fillRect(x + L - 1, y + 1, 2, 14);
    g.fillStyle = 'rgba(90,64,30,.2)'; for (let k = 0; k < 6; k++) g.fillRect(x + 4 + h3(f, c, k) * 24, y + 4 + h3(c, f, k) * 8, 2, 2);
  }
}, { repetir: true });
export const matBugnato = (K, w, h) => matRep(K, 'fl-bugnato', texBugnato(), w / 0.42, h / 0.3);
/* el revoque (el intonaco) de un color: manchas suaves, el gastado de abajo y alguna grieta fina */
export const texIntonaco = tono => textura('fl-into-' + tono, 64, 64, (g, w, h) => {
  const base = FL[tono] || tono; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? 'rgba(255,250,235,.16)' : 'rgba(150,110,60,.08)'; g.beginPath(); g.ellipse(h3(i, 1) * 64, h3(i, 2) * 64, 6 + h3(i, 3) * 12, 4 + h3(i, 4) * 8, h3(i, 5) * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(120,90,50,.07)'; for (let i = 0; i < 40; i++) g.fillRect(h3(i, 7) * 64, h3(i, 8) * 64, 1, 1);
  g.strokeStyle = 'rgba(120,90,60,.14)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(h3(9, 1) * 64, 20); g.lineTo(h3(9, 2) * 64, 34); g.lineTo(h3(9, 3) * 64, 44); g.stroke();
}, { repetir: true });
export const matIntonaco = (K, tono, w, h) => matRep(K, 'fl-into-' + tono, texIntonaco(tono), w / 0.6, h / 0.6);
/* la pietra serena: gris azulada, de grano fino, con vetas */
export const texSerena = () => textura('fl-serena', 64, 64, (g, w, h) => {
  g.fillStyle = FL.serena; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? 'rgba(220,226,222,.18)' : 'rgba(70,80,78,.16)'; g.fillRect(h3(i, 1) * 64, h3(i, 2) * 64, 2 + h3(i, 3) * 6, 1); }
}, { repetir: true });
export const matSerena = (K, w, h) => matRep(K, 'fl-serena', texSerena(), w / 0.5, h / 0.5);
/* el enlosado de las calles y las plazas (Florencia fue de las primeras ciudades enlosadas, desde 1339): losas grandes
   de pietra forte, irregulares */
export const texLastrico = () => textura('fl-lastrico', 64, 64, (g, w, h) => {
  g.fillStyle = '#b8a27c'; g.fillRect(0, 0, w, h);
  const T = ['#d9c8a2', '#d1bd93', '#e0d1ae', '#cbb68b', '#d6c39b'];
  for (let f = 0; f < 4; f++) { let x = -h3(f, 1) * 20; while (x < w) { const L = 12 + h3(f, x) * 16; g.fillStyle = T[Math.floor(h3(f, x, 2) * T.length)]; g.fillRect(x + 1, f * 16 + 1, L - 2, 14); x += L; } }
}, { repetir: true });
export const matLastrico = (K, w, d) => matRep(K, 'fl-lastrico', texLastrico(), w / 0.6, d / 0.6);
/* el agua del Arno: verde gris con el limo y sus ondas */
export const texAgua = () => textura('fl-agua', 128, 128, (g, w, h) => {
  g.fillStyle = FL.agua; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(214,196,140,.16)'; g.beginPath(); g.ellipse((i * 47) % 128, (i * 29) % 128, 26, 9, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 18; i++) { const y = (i * 37) % 128, x = (i * 53) % 128; g.strokeStyle = i % 3 ? 'rgba(246,246,215,.6)' : 'rgba(70,100,80,.32)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 20, y); g.stroke(); }
}, { repetir: true });
export const matAgua = (K, w, d) => matRep(K, 'fl-agua', texAgua(), w / 1.6, d / 1.6);

/* ---------- las formas ---------- */
/* el arco: un rectángulo con remate de medio punto (o rebajado si el alto no alcanza); la base en y = 0 */
export function formaArco(w, h, { rebajado = false } = {}) {
  const s = new THREE.Shape(), r = w / 2, f = rebajado ? Math.min(r * 0.45, h * 0.4) : Math.min(r, h * 0.6), hr = h - f;
  s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hr);
  if (!rebajado && f >= r - 1e-6) s.absarc(0, hr, r, 0, Math.PI, false);
  else { const R = (r * r + f * f) / (2 * f), a = Math.asin(r / R); s.absarc(0, hr + f - R, R, Math.PI / 2 - a, Math.PI / 2 + a, false); }
  s.lineTo(-r, 0); return s;
}
const GEO = new WeakMap();
function memoGeo(K, clave, f) { let m = GEO.get(K); if (!m) GEO.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
/* una placa con forma de arco, de espesor e (sale hacia +z desde z = 0) */
export function placaArco(K, w, h, e, color, op = {}) {
  const { rebajado = false, gr = 0.002, ...mo } = op;
  const geo = memoGeo(K, `pa${r2(w)}_${r2(h)}_${r2(e)}_${rebajado}`, () => new THREE.ExtrudeGeometry(formaArco(w, h, { rebajado }), { depth: e, bevelEnabled: false, curveSegments: 7 }));
  return K.malla(geo, color, { grosor: gr, ...mo });
}
/* el arco con su marco: la piedra del marco (un poco mayor) y el hueco oscuro delante; la base en y = 0, la cara en z = 0 */
export function arco(K, w, h, { marco = FL.serena, hueco = FL.hueco, ancho = 0.022, sale = 0.008, rebajado = false, gr = 0.002 } = {}) {
  const g = new THREE.Group();
  if (marco) g.add(placaArco(K, w + ancho * 2, h + ancho, sale, marco, { rebajado, gr })).position.set(0, 0, 0);
  const hu = placaArco(K, w, h, 0.004, hueco, { rebajado, sinTinta: true }); hu.position.z = sale + 0.0005; g.add(hu);
  return g;
}
/* la ventana florentina: de arco con su marco de pietra serena; con `bifora`, partida en dos por una columnita (la de
   los palacios); con `impannata`, cerrada con la tela encerada clara que tenían las casas antes del vidrio */
export function ventana(K, w = 0.07, h = 0.12, { bifora = false, impannata = false, marco = FL.serena, cuadrada = false, repisa = true, gr = 0.002 } = {}) {
  const g = new THREE.Group(), hueco = impannata ? FL.impannata : FL.hueco;
  if (cuadrada) { pon(g, caja(K, r2(w + 0.03), r2(h + 0.03), 0.008, marco, O(gr)), 0, h / 2, 0.004); pon(g, caja(K, r2(w), r2(h), 0.004, hueco, { sinTinta: true }), 0, h / 2, 0.0085); }
  else if (bifora) {
    g.add(arco(K, w, h, { marco, hueco: FL.hueco, gr }));
    [-1, 1].forEach(l => { const a = arco(K, w * 0.42, h * 0.72, { marco: null, hueco: impannata ? FL.impannata : '#4a3c34' }); a.position.set(l * w * 0.24, h * 0.04, 0.0095); g.add(a); });
    pon(g, K.malla(K.cilindro(0.004, 0.004, r2(h * 0.62), 5), marco, { sinTinta: true }), 0, h * 0.35, 0.011);
  } else g.add(arco(K, w, h, { marco, hueco, gr }));
  if (repisa) pon(g, caja(K, r2(w + 0.04), 0.008, 0.018, marco, O(gr)), 0, -0.004, 0.009);
  return g;
}

/* ---------- el techo florentino ----------
   De pendiente baja (unos 20°), a cuatro aguas (padiglione) o a dos (capanna), con el ALERO ANCHO (la gronda) sobre
   canes de madera: el plano del techo baja más allá del muro y debajo se ve la madera oscura. W a lo largo de x, D de
   z; H el alto de la cumbrera sobre la línea del muro (y = 0); vuelo, cuánto sale el alero. Las uv de los faldones van
   en unidades del mundo (la teja se ve igual en cualquier techo). */
export function techo(K, W, D, H = null, { tipo = 'padiglione', vuelo = 0.07, canes = true, gr = 0.003, piñon = FL.crema } = {}) {
  const g = new THREE.Group(), m = Math.min(W, D) / 2;
  H = H ?? m * 0.38;
  const k = H / m, a = W / 2 + vuelo, b = D / 2 + vuelo, y0 = -vuelo * k, largoX = W >= D;
  const pos = [], uv = [];
  const tri = (p, q, r, eje) => {   // eje: el del alero de ese faldón ('x' o 'z'); v, la distancia por la pendiente desde el alero
    for (const P of [p, q, r]) { pos.push(...P); const u = eje === 'x' ? P[0] : P[2], d = eje === 'x' ? b - Math.abs(P[2]) : a - Math.abs(P[0]); uv.push(u / TEJA, d * Math.hypot(1, k) / TEJA); }
  };
  if (tipo === 'capanna') {
    if (largoX) { const yb = H; tri([-a, y0, b], [a, y0, b], [a, yb, 0], 'x'); tri([-a, y0, b], [a, yb, 0], [-a, yb, 0], 'x'); tri([a, y0, -b], [-a, y0, -b], [-a, yb, 0], 'x'); tri([a, y0, -b], [-a, yb, 0], [a, yb, 0], 'x'); }
    else { const yb = H; tri([a, y0, b], [a, y0, -b], [0, yb, -b], 'z'); tri([a, y0, b], [0, yb, -b], [0, yb, b], 'z'); tri([-a, y0, -b], [-a, y0, b], [0, yb, b], 'z'); tri([-a, y0, -b], [0, yb, b], [0, yb, -b], 'z'); }
  } else if (largoX) {
    const e = a - b;   // la cumbrera, de -e a e en x
    tri([-a, y0, b], [a, y0, b], [e, H, 0], 'x'); tri([-a, y0, b], [e, H, 0], [-e, H, 0], 'x');
    tri([a, y0, -b], [-a, y0, -b], [-e, H, 0], 'x'); tri([a, y0, -b], [-e, H, 0], [e, H, 0], 'x');
    tri([a, y0, b], [a, y0, -b], [e, H, 0], 'z'); tri([-a, y0, -b], [-a, y0, b], [-e, H, 0], 'z');
  } else {
    const e = b - a;   // la cumbrera, de -e a e en z
    tri([a, y0, b], [a, y0, -b], [0, H, -e], 'z'); tri([a, y0, b], [0, H, -e], [0, H, e], 'z');
    tri([-a, y0, -b], [-a, y0, b], [0, H, e], 'z'); tri([-a, y0, -b], [0, H, e], [0, H, -e], 'z');
    tri([-a, y0, b], [a, y0, b], [0, H, e], 'x'); tri([a, y0, -b], [-a, y0, -b], [0, H, -e], 'x');
  }
  // la cara de abajo del alero (cierra el sólido para la tinta)
  pos.push(-a, y0, -b, a, y0, -b, a, y0, b, -a, y0, -b, a, y0, b, -a, y0, b); for (let i = 0; i < 6; i++) uv.push(0, 0);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  g.add(K.malla(propia(geo), matCoppi(K), O(gr)));
  // el canto del alero y la madera de debajo (la gronda)
  pon(g, caja(K, r2(2 * a), 0.014, r2(2 * b), FL.grondaD, { grosor: gr, sombra: false }), 0, y0 - 0.008, 0);
  if (canes && vuelo > 0.03) {   // los canes: las cabezas de las vigas que sostienen el alero, a lo largo de los cuatro lados
    const paso = 0.075, cl = r2(vuelo * 0.85), geoCan = K.caja(0.016, 0.022, cl);
    const lado = (L, f) => { const n = Math.max(2, Math.round(L / paso)); for (let i = 0; i <= n; i++) f(-L / 2 + i * L / n); };
    lado(W, x => { [-1, 1].forEach(s => { const c = K.malla(geoCan, FL.gronda, O(0.0015)); c.position.set(x, y0 - 0.026, s * (D / 2 + cl / 2)); g.add(c); }); });
    lado(D, z => { [-1, 1].forEach(s => { const c = K.malla(geoCan, FL.gronda, O(0.0015)); c.rotation.y = Math.PI / 2; c.position.set(s * (W / 2 + cl / 2), y0 - 0.026, z); g.add(c); }); });
  }
  // la cumbrera (y en la capanna, los piñones del muro)
  const L = tipo === 'capanna' ? (largoX ? 2 * a : 2 * b) : Math.abs(largoX ? 2 * (a - b) : 2 * (b - a));
  if (L > 0.01) { const c = caja(K, r2(largoX ? L : 0.026), 0.022, r2(largoX ? 0.026 : L), FL.coppoD, O(gr)); c.position.y = H + 0.008; g.add(c); }
  if (tipo === 'capanna') {
    const s = new THREE.Shape(); const hw = largoX ? D / 2 : W / 2; s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(0, H - 0.004); s.closePath();
    const pg = memoGeo(K, `pi${r2(hw)}_${r2(H)}`, () => new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }));
    [-1, 1].forEach(l => { const p = K.malla(pg, piñon, O(gr)); if (largoX) { p.rotation.y = Math.PI / 2; p.position.set(l * (W / 2) - (l > 0 ? 0.01 : 0), 0, 0); } else p.position.set(0, 0, l * (D / 2) - (l > 0 ? 0.01 : 0)); g.add(p); });
  }
  g.userData.alto = H + 0.02; return g;
}

/* ---------- la casa florentina ----------
   W (frente, x) × D (fondo, z); la planta baja con la tienda (uno, dos o tres arcos de bottega con su banco de piedra,
   el muricciolo) y los pisos de arriba con sus ventanas de arco; revoque de un color (o la piedra entera, o el
   almohadillado en la planta baja); una cornisa de pietra serena entre los pisos; el techo con su alero. Con `sporto`,
   los pisos de arriba salen sobre canes inclinados (los sporti medievales que la ciudad iba prohibiendo); con `altana`,
   la loggia de madera en el techo, donde se tendía la ropa y se tomaba el fresco; con `torre`, la casa-torre de piedra
   (las que la Comuna recortó a 29 m en 1250). Las caras con ventanas: el frente (+z) y el costado derecho (+x), que son
   las que ve la cámara; con `todas`, también las de atrás. */
export function casa(K, op = {}) {
  const { W = 0.9, D = 0.7, pisos = 3, hB = 0.3, hP = 0.22, color = 'crema', piedra = false, bugnatoBajo = false, bottega = 1,
    ventanas = null, impannate = 0.35, sporto = false, altana = false, torre = false, techo: tipoT = 'padiglione', H = null, vuelo = 0.07,
    todas = false, semilla = 1, gr = 0.003 } = op;
  const g = new THREE.Group(), alto = hB + hP * (pisos - 1);
  const muroMat = (w, h) => piedra || torre ? matForte(K, w, h) : matIntonaco(K, color, w, h);
  // la planta baja
  pon(g, K.malla(K.caja(r2(W), r2(hB), r2(D)), bugnatoBajo ? matBugnato(K, W, hB) : (piedra || torre ? matForte(K, W, hB) : matIntonaco(K, color, W, hB)), O(gr)), 0, hB / 2, 0);
  // los pisos de arriba (con sporto salen hacia el frente)
  const sale = sporto ? 0.055 : 0, hA = alto - hB;
  if (pisos > 1) pon(g, K.malla(K.caja(r2(W), r2(hA), r2(D + sale)), muroMat(W, hA), O(gr)), 0, hB + hA / 2, sale / 2);
  if (sporto) for (let i = 0; i < Math.max(2, Math.round(W / 0.14)); i++) {   // los canes inclinados del sporto
    const x = -W / 2 + 0.05 + i * (W - 0.1) / Math.max(1, Math.round(W / 0.14) - 1), c = caja(K, 0.018, 0.075, 0.018, FL.gronda, O(0.0015));
    c.position.set(x, hB - 0.03, D / 2 + sale * 0.45); c.rotation.x = -0.65; g.add(c);
  }
  // las cornisas entre los pisos (el marcapiano de pietra serena)
  for (let p = 0; p < pisos - 1; p++) { const y = hB + p * hP; pon(g, caja(K, r2(W + 0.02), 0.014, r2(D + sale + 0.02), FL.serenaL, O(gr)), 0, y + (p === 0 ? 0 : 0.0), sale / 2); }
  // la tienda de la planta baja: los arcos con el banco de piedra delante
  const nB = Math.max(0, Math.min(3, bottega));
  if (nB) {
    const wa = Math.min(0.24, (W - 0.12) / nB - 0.05), ha = Math.min(hB - 0.03, 0.26);
    for (let i = 0; i < nB; i++) {
      const x = -W / 2 + W * (i + 0.5) / nB, a = arco(K, wa, ha, { marco: FL.forte, ancho: 0.026, sale: 0.01 }); a.position.set(x, 0, D / 2); g.add(a);
      pon(g, caja(K, r2(wa * 0.9), 0.035, 0.03, FL.forteL, O(0.0015)), x, 0.0175, D / 2 + 0.025);   // el muricciolo
      if (h3(semilla, i) < 0.5) pon(g, caja(K, r2(wa * 0.8), 0.012, 0.05, FL.madera, O(0.0015)), x, ha * 0.52, D / 2 + 0.03);   // el mostrador abatible de la tienda
    }
  } else { const p = arco(K, 0.11, 0.21, { marco: FL.serena }); p.position.set(W * 0.28, 0, D / 2); g.add(p); }   // la puerta de la casa
  // las ventanas de los pisos de arriba
  const nv = ventanas ?? Math.max(1, Math.round(W / 0.27)), nvz = Math.max(1, Math.round(D / 0.27)), vw = torre ? 0.05 : 0.065, vh = torre ? 0.09 : 0.11;
  for (let p = 1; p < pisos; p++) {
    const y = hB + (p - 1) * hP + (hP - vh) * 0.45;
    const cara = (n, L, f) => { for (let i = 0; i < n; i++) f(-L / 2 + L * (i + 0.5) / n, i); };
    cara(nv, W, (x, i) => { const v = ventana(K, vw, vh, { impannata: h3(semilla, p, i) < impannate }); v.position.set(x, y, D / 2 + sale); g.add(v); if (todas) { const v2 = ventana(K, vw, vh); v2.position.set(x, y, -D / 2); v2.rotation.y = Math.PI; g.add(v2); } });
    cara(nvz, D, (z, i) => { const v = ventana(K, vw, vh, { impannata: h3(semilla, p, i + 9) < impannate }); v.rotation.y = Math.PI / 2; v.position.set(W / 2, y, z + sale / 2); g.add(v); if (todas) { const v2 = ventana(K, vw, vh); v2.rotation.y = -Math.PI / 2; v2.position.set(-W / 2, y, z); g.add(v2); } });
  }
  if (torre) for (let k = 0; k < 10; k++) pon(g, caja(K, 0.012, 0.012, 0.006, FL.hueco, { sinTinta: true }), (h3(semilla, k) - 0.5) * W * 0.8, hB + h3(k, semilla) * hA * 0.9, D / 2 + 0.003);   // los mechinales de los andamios
  // el techo
  const t = techo(K, W, D + sale, H ?? (torre ? 0.06 : Math.min(W, D) * 0.19), { tipo: tipoT, vuelo: torre ? 0.03 : vuelo, piñon: FL[color] || color, gr }); t.position.set(0, alto, sale / 2); g.add(t);
  if (altana) {   // la altana: cuatro postes, la baranda y su propio techito, sobre la mitad de atrás
    const aw = Math.min(0.42, W * 0.5), ad = Math.min(0.3, D * 0.45), ah = 0.17, ay = alto + (H ?? Math.min(W, D) * 0.19) * 0.35, az = -D * 0.12;
    pon(g, caja(K, r2(aw), r2(ay - alto + 0.02), r2(ad), FL[color] || color, O(gr)), 0, alto + (ay - alto) / 2, az);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => pon(g, caja(K, 0.016, ah, 0.016, FL.madera, O(0.0015)), sx * (aw / 2 - 0.01), ay + ah / 2, az + sz * (ad / 2 - 0.01)));
    pon(g, caja(K, r2(aw), 0.012, 0.012, FL.madera, O(0.0015)), 0, ay + 0.05, az + ad / 2 - 0.01);
    const ta = techo(K, aw, ad, 0.05, { vuelo: 0.035, canes: false }); ta.position.set(0, ay + ah, az); g.add(ta);
  }
  g.userData.alto = alto + (H ?? Math.min(W, D) * 0.19) + (altana ? 0.25 : 0);
  return g;
}

/* ---------- la hoja de bocetos ---------- */
/* el suelo de la hoja: la tierra clara y cálida de la Toscana, con la losa del diorama */
export function piso(K, w, d, x = 0, z = 0, { tonos = ['#ece0bd', '#e7d9b2', '#efe4c4', '#e3d3aa', '#eadcb6'], enlosado = false } = {}) {
  const g = new THREE.Group();
  if (enlosado) { const t = K.malla(K.caja(r2(w), 0.01, r2(d)), matLastrico(K, w, d), { sinTinta: true, sombra: false }); t.position.set(x, -0.005, z); g.add(t); }
  else {
    const geo = new THREE.PlaneGeometry(w, d, Math.ceil(w), Math.ceil(d)).toNonIndexed(); geo.rotateX(-Math.PI / 2);
    const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i += 3) {
      const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
      c.set(tonos[Math.abs(Math.floor(px + 50) * 7 + Math.floor(pz + 50) * 13) % tonos.length]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, 0, z); g.add(top);
  }
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(w, y1 - y0, d), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(-0.07, -0.003, '#d6c49a'); capa(-0.22, -0.07, PAL.corte1); capa(-0.34, -0.22, PAL.corte2);
  return g;
}
/* el agua del Arno para las piezas de la orilla, con el corte de la losa debajo */
export function rio(K, w, d, x = 0, z = 0) {
  const g = new THREE.Group();
  const tex = texAgua().clone(); tex.needsUpdate = true; tex.repeat.set(w / 1.6, d / 1.6);
  const top = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d)), K.matMapa(tex)); top.rotation.x = -Math.PI / 2; top.position.set(x, -0.03, z); top.receiveShadow = true; g.add(top);
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(w, y1 - y0, d), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(-0.2, -0.035, FL.aguaD); capa(-0.34, -0.2, PAL.corte2);
  return g;
}
/* un florentino para medir: el lucco (la toga larga roja de los ciudadanos) y el cappuccio en la cabeza */
export const FLORENTINO = { piel: 0, pelo: 'corto', colorPelo: '#4a3426', ropa: 'tunica', colorRopa: FL.lucco, orla: FL.luccoD, bonete: FL.luccoD };
export const persona = (K, x, z, rot = 0.5, op = {}) => { const p = crearPersona(K, { ...FLORENTINO, ...op }); p.anim(0, { pose: 'quieto', instantaneo: true }); p.obj.position.set(x, 0, z); p.obj.rotation.y = rot; return p.obj; };
/* una pieza sobre su suelo (y, si se pide, con el río): lo que devuelve cada opción de la hoja, { g, pieza } */
export const conPiso = (K, pieza, w, d, extra = [], { px = 0, pz = 0, fundirla = true, enlosado = false } = {}) => {
  const g = new THREE.Group(); if (fundirla) fundir(K, pieza, 0.012); g.add(pieza, piso(K, w, d, px, pz, { enlosado })); extra.forEach(e => g.add(e)); return { g, pieza };
};
/* la tierra y el agua en franjas a lo largo de z: [z0, z1, agua] */
export const conOrillas = (K, pieza, w, franjas, extra = [], px = 0) => {
  const g = new THREE.Group(); fundir(K, pieza, 0.012); g.add(pieza); franjas.forEach(([z0, z1, a]) => g.add(a ? rio(K, w, z1 - z0, px, (z0 + z1) / 2) : piso(K, w, z1 - z0, px, (z0 + z1) / 2))); extra.forEach(e => g.add(e)); return { g, pieza };
};
