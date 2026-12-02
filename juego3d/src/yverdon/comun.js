/* ============================================================
   yverdon/comun
   Lo que comparten las piezas de Yverdon (Época 17, docs/era17-plan.md: la Ilustración, el mundo hacia 1810): la
   paleta de Vaud, las texturas (las tejas planas de cola redonda, el revoque de cal, la molasa gris verdosa del
   Plateau, el empedrado de cantos rodados, las tablas y el agua del lago), el techo de Vaud de pendiente fuerte con su
   ALERO GRANDE y el quiebre del alero (el coyau), el techo cónico de las torres, la ventana con sus postigos y el marco
   de piedra amarilla de Hauterive, la casa de Vaud (dos a cuatro pisos, el piñón o el alero a la calle, a dos aguas,
   a cuatro o a media cadera, la cochera, la leña, el banco, la fuente) y lo de la hoja de bocetos (el suelo con su
   losa, el agua con su orilla, los árboles, los juncos y la gente de 1810 para medir).
   Escala: 1 = una baldosa; una persona mide ~1,0; las casas, 0,6-1,1 con el techo. El frente de cada pieza mira a +z.
   ============================================================ */
import * as THREE from 'three';
import { PAL, fundir } from '../kit.js';
import { pon, caja, propia, textura } from '../agora/monumentos.js';
import { crearPersona } from '../actores.js';

export { pon, caja, propia, textura, fundir, PAL };

export const YV = {
  cal: '#f1e9d6', calL: '#f8f3e7', calD: '#ddd0b3', calS: '#e7dcc3',          // el revoque de cal (el castillo hacia 1810 estaba revocado)
  molasa: '#aeb196', molasaL: '#c4c6ad', molasaD: '#8e937c',                  // la molasa gris verdosa del Plateau
  moliere: '#cdb98f', moliereD: '#b09a70',                                    // la arenisca de conchas de La Molière (el talud de las torres)
  jaune: '#e0bd6c', jauneL: '#ecd396', jauneD: '#c39c4c',                     // la piedra amarilla de Hauterive (marcos, esquinas)
  tuf: '#d9cfb2',                                                             // la toba de los marcos de las torres
  tuile: '#9e5b3d', tuileD: '#7a4330', tuileL: '#b8714f', tuileV: '#8d5a45',  // las tejas planas, pardo rojizas y viejas
  blanco: '#f2ecdd', crema: '#eedfbd', ocre: '#e8c88f', rosa: '#ecccb6', gris: '#dfdbcf', amarillo: '#efdc9f', salmon: '#e9bea0',   // los revoques de las casas
  madera: '#9a6c44', maderaD: '#6e4a2e', maderaL: '#c79c6c', alero: '#c8a77a', aleroD: '#a8875c',
  verde: '#5d8a63', verdeD: '#476e4d', gris2: '#8e9a96', grisD: '#6f7a77', rojo: '#a9473b', hueco: '#3a3030', vidrio: '#56677a', vidrioL: '#8fa2b4',
  hierro: '#4c4a48', laton: '#c9a54a',
  pre: '#b6d085', preL: '#c8de9c', preD: '#9cbd6e', flor: ['#f3eed8', '#f0d36a', '#d9a3c4'],   // los prados de Vaud
  tierra: '#e6d8b2', camino: '#e0cf9f', grava: '#ddd2b8', paves: '#c8bfa8',
  agua: '#86bfd4', aguaD: '#5f9fbd', aguaL: '#d3ebf1', fondo: '#5c8fa6',      // el lago de Neuchâtel: azul claro, más azul que el Arno
  jura: '#9db1cc', juraD: '#8197b6', juraL: '#c5d2e3', nieve: '#f2f4f6',     // el Jura azul del fondo
  junco: '#bdb46c', juncoD: '#9a9452', juncoL: '#d3c98a',
  tronco: '#6f5a44', troncoD: '#54412f', castano: '#4f7a3f', castanoL: '#6e9a52', castanoD: '#3d6332', tilo: '#6f9a4c', tiloL: '#8db663',
  nogal: '#7ea253', alamo: '#5e8c45', alamoD: '#4a733a', sauce: '#9ab36b', sauceD: '#7d9a55', fruta: '#d8553a',
  corte: '#a88d6c', corteD: '#8b7356',                                        // el corte de los muros en la maqueta abierta
  // la ropa de 1810
  azul: '#3c5478', azulD: '#2b3d58', pardo: '#7a5a3c', pardoD: '#5a4029', verdeR: '#4d6a4f', negro: '#2d2a2b', gris3: '#6c6a6a',
  nanquin: '#e3d4ae', blancoR: '#f4f0e6', lino: '#e9e1cc', rosaR: '#d9a0a0', celeste: '#a9c4dc', amarilloR: '#e8cf7a',
};

export const h3 = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };
export const r2 = n => Math.round(n * 1000) / 1000;
export const O = (gr = 0.004) => ({ grosor: gr });

/* ---------- las texturas ---------- */
const MR = new WeakMap();
/* un material con textura repetida (para cajas, cilindros y láminas, cuyas uv van de 0 a 1): la textura se clona por
   repetición redondeada y el material queda en caché */
export function matRep(K, clave, tex, ru = 1, rv = 1, extra = {}) {
  let m = MR.get(K); if (!m) MR.set(K, m = new Map());
  const ku = Math.max(1, Math.round(ru)), kv = Math.max(1, Math.round(rv)), k = `${clave}_${ku}_${kv}`;
  if (!m.has(k)) { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(ku, kv); m.set(k, K.matMapa(t, extra)); }
  return m.get(k);
}
/* un material con la textura tal cual (para geometrías con las uv en unidades del mundo, como los techos) */
export function matMundo(K, clave, tex) { let m = MR.get(K); if (!m) MR.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, K.matMapa(tex)); return m.get(clave); }

/* las tejas planas de Vaud (las «tuiles plates» de cola redonda): hiladas trabadas a media teja, cinco tonos de pardo
   rojizo, la sombra que deja cada hilada sobre la de abajo y algún liquen gris. Las hileras corren a lo largo de u; v
   sube por la pendiente (arriba del lienzo = arriba del techo). */
export const texTuiles = () => textura('yv-tuiles', 64, 64, (g, w, h) => {
  g.fillStyle = YV.tuileD; g.fillRect(0, 0, w, h);
  const T = [YV.tuile, YV.tuileL, YV.tuileV, '#a8654a', '#8f5239', '#9a6249', '#b06a48'];
  for (let f = 3; f >= 0; f--) {                       // de abajo hacia arriba: la hilada de arriba tapa la cabeza de la de abajo
    for (let c = -1; c < 5; c++) {
      const x = c * 16 + (f % 2) * 8, y = f * 16;
      g.fillStyle = T[Math.floor(h3(c + 7, f, 2) * T.length)];
      g.beginPath(); g.moveTo(x + 0.6, y); g.lineTo(x + 15.4, y); g.lineTo(x + 15.4, y + 10); g.quadraticCurveTo(x + 15.4, y + 15.6, x + 8, y + 15.6); g.quadraticCurveTo(x + 0.6, y + 15.6, x + 0.6, y + 10); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,222,196,.16)'; g.fillRect(x + 2.5, y + 1, 2.5, 11);
      if (h3(c, f, 9) < 0.16) { g.fillStyle = 'rgba(196,196,160,.5)'; g.beginPath(); g.arc(x + 5 + h3(c, f, 3) * 6, y + 7 + h3(c, f, 4) * 5, 1.8 + h3(c, f, 5) * 1.5, 0, 7); g.fill(); }
    }
    g.fillStyle = 'rgba(60,24,12,.32)'; g.fillRect(0, f * 16, w, 2);   // la sombra de la hilada de arriba
  }
}, { repetir: true });
export const TUILE = 0.16;   // lo que mide una repetición de las tejas en el mundo (cuatro hiladas)
export const matTuiles = K => matMundo(K, 'yv-tuiles', texTuiles());
/* el revoque de cal de un color: manchas suaves, el grano y algún canto de la mampostería que asoma */
export const texCrepi = tono => textura('yv-crepi-' + tono, 64, 64, (g, w, h) => {
  const base = YV[tono] || tono; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,252,240,.18)' : 'rgba(140,110,70,.07)'; g.beginPath(); g.ellipse(h3(i, 1) * 64, h3(i, 2) * 64, 6 + h3(i, 3) * 13, 4 + h3(i, 4) * 9, h3(i, 5) * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(120,96,64,.08)'; for (let i = 0; i < 46; i++) g.fillRect(h3(i, 7) * 64, h3(i, 8) * 64, 1, 1);
  g.fillStyle = 'rgba(150,140,110,.16)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(h3(i, 11) * 64, h3(i, 12) * 64, 3 + h3(i, 13) * 3, 2, 0, 0, 7); g.fill(); }
}, { repetir: true });
export const matCrepi = (K, tono, w, h) => matRep(K, 'yv-crepi-' + tono, texCrepi(tono), w / 0.5, h / 0.5);
/* la molasa en sillares: hiladas parejas, tres tonos de gris verdoso y la junta clara */
export const texMolasa = (tono = 'molasa') => textura('yv-molasa-' + tono, 64, 64, (g, w, h) => {
  g.fillStyle = '#d6d6c2'; g.fillRect(0, 0, w, h);
  const B = tono === 'moliere' ? [YV.moliere, YV.moliereD, '#d8c79f', '#c2ad82'] : [YV.molasa, YV.molasaL, YV.molasaD, '#a3a88c', '#b7b99f'];
  for (let f = 0; f < 4; f++) { let x = -h3(f, 2, tono.length) * 22; while (x < w) { const L = 16 + h3(f, x, 3) * 18; g.fillStyle = B[Math.floor(h3(f, x, 4) * B.length)]; g.fillRect(x + 1, f * 16 + 1, L - 1, 15); g.fillStyle = 'rgba(80,86,60,.12)'; for (let k = 0; k < 3; k++) g.fillRect(x + 3 + h3(f, x, k) * (L - 6), f * 16 + 3 + h3(x, f, k) * 9, 2, 1); x += L; } }
}, { repetir: true });
export const matMolasa = (K, w, h, tono = 'molasa') => matRep(K, 'yv-molasa-' + tono, texMolasa(tono), w / 0.4, h / 0.4);
/* el empedrado de cantos rodados del lago (los «pavés» de las calles de la villa) */
export const texPaves = () => textura('yv-paves', 64, 64, (g, w, h) => {
  g.fillStyle = '#a99f8a'; g.fillRect(0, 0, w, h);
  const T = ['#cfc7b2', '#c3baa3', '#d8d0bc', '#bdb39b', '#c9c2b0', '#b4ae9c'];
  for (let f = 0; f < 8; f++) for (let c = 0; c < 9; c++) {
    const x = c * 7.4 + (f % 2) * 3.7 + (h3(c, f) - 0.5) * 1.5, y = f * 8 + 4 + (h3(f, c) - 0.5) * 1.5;
    g.fillStyle = T[Math.floor(h3(c, f, 3) * T.length)]; g.beginPath(); g.ellipse(x, y, 3.1 + h3(c, f, 4) * 0.6, 3.3, h3(c, f, 5), 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,240,.25)'; g.beginPath(); g.ellipse(x - 0.8, y - 1, 1.2, 0.9, 0, 0, 7); g.fill();
  }
}, { repetir: true });
export const matPaves = (K, w, d) => matRep(K, 'yv-paves', texPaves(), w / 0.5, d / 0.5);
/* las tablas (pisos, puentes, postigos de granero) */
export const texTablas = (tono = 'madera') => textura('yv-tablas-' + tono, 64, 64, (g, w, h) => {
  const base = YV[tono] || tono; g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? 'rgba(255,240,210,.1)' : 'rgba(60,40,20,.1)'; g.fillRect(i * 8, 0, 8, h); g.fillStyle = 'rgba(50,32,18,.35)'; g.fillRect(i * 8, 0, 1, h); g.fillRect(i * 8, (h3(i, 1) * 64) | 0, 8, 1); }
}, { repetir: true });
export const matTablas = (K, w, d, tono = 'madera') => matRep(K, 'yv-tablas-' + tono, texTablas(tono), w / 0.3, d / 0.3);
/* el agua del lago y de la Thièle: azul claro, con sus ondas y el brillo */
export const texAgua = () => textura('yv-agua', 128, 128, (g, w, h) => {
  g.fillStyle = YV.agua; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(90,150,190,.16)'; g.beginPath(); g.ellipse((i * 47) % 128, (i * 29) % 128, 28, 9, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 22; i++) { const y = (i * 37) % 128, x = (i * 53) % 128; g.strokeStyle = i % 3 ? 'rgba(240,250,252,.62)' : 'rgba(60,110,150,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 20, y); g.stroke(); }
}, { repetir: true });
export const matAgua = (K, w, d) => matRep(K, 'yv-agua', texAgua(), w / 1.6, d / 1.6);
/* los postigos de tablas con sus barras (uno por color) */
const texVolet = col => textura('yv-volet-' + col, 16, 32, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(20,20,20,.22)'; for (let x = 4; x < w; x += 4) g.fillRect(x, 0, 0.8, h);
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 5, w, 2); g.fillRect(0, h - 7, w, 2);
});

/* ---------- las formas ---------- */
const GEO = new WeakMap();
export function memoGeo(K, clave, f) { let m = GEO.get(K); if (!m) GEO.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
/* el arco: un rectángulo con remate de medio punto (o apuntado, `ojival`); la base en y = 0 */
export function formaArco(w, h, { ojival = false } = {}) {
  const s = new THREE.Shape(), r = w / 2;
  if (ojival) { const f = Math.min(h * 0.45, w * 0.85), hr = h - f; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hr); s.quadraticCurveTo(r, hr + f * 0.62, 0, h); s.quadraticCurveTo(-r, hr + f * 0.62, -r, hr); s.closePath(); return s; }
  const hr = Math.max(0, h - r); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, hr); s.absarc(0, hr, r, 0, Math.PI, false); s.lineTo(-r, 0); return s;
}
/* una placa con forma de arco, de espesor e (sale hacia +z desde z = 0) */
export function placaArco(K, w, h, e, color, op = {}) {
  const { ojival = false, gr = 0.002, ...mo } = op;
  const geo = memoGeo(K, `pa${r2(w)}_${r2(h)}_${r2(e)}_${ojival}`, () => propia(new THREE.ExtrudeGeometry(formaArco(w, h, { ojival }), { depth: e, bevelEnabled: false, curveSegments: 6 })));
  return K.malla(geo, color, { grosor: gr, ...mo });
}
/* la ventana de Vaud: rectangular, con su marco de piedra amarilla de Hauterive (o de toba, o de molasa), los vidrios
   con su cruz de madera, la repisa y, si se pide, los postigos abiertos contra el muro. Con `arco`, de medio punto (las
   de las torres); con `ojival`, apuntada (la de la capilla). La base en y = 0; la cara en z = 0, mira a +z. */
export function ventana(K, w = 0.09, h = 0.13, { marco = YV.jaune, volets = null, arco = false, ojival = false, cruz = true, repisa = true, hueco = false, gr = 0.0015 } = {}) {
  const g = new THREE.Group(), m = 0.016;
  if (arco || ojival) {
    g.add(placaArco(K, w + m * 2, h + m, 0.006, marco, { ojival, gr }));
    const v = placaArco(K, w, h, 0.003, hueco ? YV.hueco : YV.vidrio, { ojival, sinTinta: true }); v.position.z = 0.0062; g.add(v);
  } else {
    pon(g, caja(K, r2(w + m * 2), r2(h + m * 2), 0.006, marco, O(gr)), 0, h / 2, 0.003);
    pon(g, caja(K, r2(w), r2(h), 0.003, hueco ? YV.hueco : YV.vidrio, { sinTinta: true }), 0, h / 2, 0.0068);
    if (cruz && !hueco) { pon(g, caja(K, 0.006, r2(h), 0.002, YV.calL, { sinTinta: true }), 0, h / 2, 0.0088); pon(g, caja(K, r2(w), 0.006, 0.002, YV.calL, { sinTinta: true }), 0, h * 0.62, 0.0088); }
    if (repisa) pon(g, caja(K, r2(w + m * 2 + 0.012), 0.008, 0.016, marco, O(gr)), 0, -0.004, 0.008);
    if (volets) { const mv = matRep(K, 'yv-volet-' + volets, texVolet(volets), 1, 1); [-1, 1].forEach(l => pon(g, K.malla(K.caja(r2(w / 2 + 0.004), r2(h + 0.006), 0.005), mv, O(gr)), l * (w / 2 + m + w / 4 + 0.004), h / 2, 0.0035)); }
  }
  return g;
}
/* la puerta: de tablas, con marco de piedra; `arco` la remata de medio punto (la de la cochera, la del castillo) */
export function puerta(K, w = 0.1, h = 0.17, { color = YV.madera, marco = YV.jaune, arco = false, gr = 0.0015 } = {}) {
  const g = new THREE.Group(), m = 0.018, mt = matTablas(K, w, h, color === YV.madera ? 'madera' : color);
  if (arco) { g.add(placaArco(K, w + m * 2, h + m, 0.007, marco, { gr })); const p = new THREE.Mesh(memoGeo(K, `pt${r2(w)}_${r2(h)}`, () => propia(new THREE.ExtrudeGeometry(formaArco(w, h), { depth: 0.004, bevelEnabled: false, curveSegments: 6 }))), mt); p.position.z = 0.0072; p.castShadow = true; g.add(p); }
  else { pon(g, caja(K, r2(w + m * 2), r2(h + m), 0.007, marco, O(gr)), 0, (h + m) / 2, 0.0035); pon(g, K.malla(K.caja(r2(w), r2(h), 0.004), mt, { sinTinta: true }), 0, h / 2, 0.0072); }
  pon(g, caja(K, 0.008, 0.008, 0.006, YV.hierro, { sinTinta: true }), w * 0.32, h * 0.48, 0.011);   // el tirador
  return g;
}

/* ---------- el techo de Vaud ----------
   De pendiente fuerte (unos 45-50°), con el ALERO GRANDE y el COYAU (el quiebre del alero: el último tramo baja más
   tendido, como una campana). forma: 'pignon' (a dos aguas, con su piñón de revoque), 'croupe' (a cuatro aguas) o
   'demicroupe' (a dos aguas con la punta del piñón recortada, la media cadera de las casas de campo). La cumbrera va a
   lo largo de x (W); D es el fondo (z). H, el alto de la cumbrera sobre la línea del muro (y = 0); vuelo, cuánto sale el
   alero de los costados; vueloP, cuánto sale el techo sobre el piñón; `berceau`, el arco de tablas bajo el alero del
   piñón de las casas de campo. Las uv de los faldones van en unidades del mundo (la teja se ve igual en cualquier techo). */
function geoAnillos(anillos, techoEnPuntas) {
  // anillos: [{ a, b, y }] del alero a la cumbrera (a: medio ancho en x, b: medio fondo en z); techoEnPuntas[i]: si el
  // tramo i tiene faldón en las puntas (±x) o es piñón (vertical, sin faldón)
  const pos = [], uv = [], k = 1 / TUILE;
  const quad = (P, U) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...P[i]); uv.push(...U[i]); } };
  let sL = 0, sP = 0;
  for (let i = 0; i < anillos.length - 1; i++) {
    const A = anillos[i], B = anillos[i + 1], dL = Math.hypot(A.b - B.b, B.y - A.y), dP = Math.hypot(A.a - B.a, B.y - A.y);
    quad([[-A.a, A.y, A.b], [A.a, A.y, A.b], [B.a, B.y, B.b], [-B.a, B.y, B.b]], [[-A.a * k, sL * k], [A.a * k, sL * k], [B.a * k, (sL + dL) * k], [-B.a * k, (sL + dL) * k]]);
    quad([[A.a, A.y, -A.b], [-A.a, A.y, -A.b], [-B.a, B.y, -B.b], [B.a, B.y, -B.b]], [[-A.a * k, sL * k], [A.a * k, sL * k], [B.a * k, (sL + dL) * k], [-B.a * k, (sL + dL) * k]]);
    if (techoEnPuntas[i]) {
      quad([[A.a, A.y, A.b], [A.a, A.y, -A.b], [B.a, B.y, -B.b], [B.a, B.y, B.b]], [[-A.b * k, sP * k], [A.b * k, sP * k], [B.b * k, (sP + dP) * k], [-B.b * k, (sP + dP) * k]]);
      quad([[-A.a, A.y, -A.b], [-A.a, A.y, A.b], [-B.a, B.y, B.b], [-B.a, B.y, -B.b]], [[-A.b * k, sP * k], [A.b * k, sP * k], [B.b * k, (sP + dP) * k], [-B.b * k, (sP + dP) * k]]);
      sP += dP;
    }
    sL += dL;
  }
  const A = anillos[0];   // la cara de abajo del alero (cierra el sólido para la tinta)
  for (const P of [[-A.a, A.y, -A.b], [A.a, A.y, -A.b], [A.a, A.y, A.b], [-A.a, A.y, -A.b], [A.a, A.y, A.b], [-A.a, A.y, A.b]]) { pos.push(...P); uv.push(0, 0); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  return propia(geo);
}
export function techo(K, W, D, { forma = 'pignon', H = null, vuelo = 0.08, vueloP = null, coyau = true, piñon = YV.cal, berceau = false, rive = YV.alero, gr = 0.003 } = {}) {
  if (D > W && forma === 'croupe') { const t = techo(K, D, W, { forma, H, vuelo, vueloP, coyau, piñon, berceau, rive, gr }); const g = new THREE.Group(); t.rotation.y = Math.PI / 2; g.add(t); g.userData.alto = t.userData.alto; return g; }
  const g = new THREE.Group(), w = W / 2, d = D / 2;
  H = H ?? d * 1.1;
  const vp = vueloP ?? (forma === 'croupe' ? vuelo : vuelo * 0.8), k = H / d;   // k: la pendiente principal
  const dy = 0.012, y0 = coyau ? dy - vuelo * k * 0.45 : -vuelo * k;          // el coyau: el alero baja con la mitad de la pendiente
  const an = [];
  if (forma === 'croupe') {
    an.push({ a: w + vuelo, b: d + vuelo, y: y0 });
    if (coyau) an.push({ a: w, b: d, y: dy });
    an.push({ a: Math.max(0.001, w - d), b: 0.001, y: H });
    const g1 = geoAnillos(an, an.map(() => true));
    g.add(K.malla(g1, matTuiles(K), O(gr)));
  } else {
    const hq = forma === 'demicroupe' ? H * 0.72 : H;               // donde empieza la media cadera
    an.push({ a: w + vp, b: d + vuelo, y: y0 });
    if (coyau) an.push({ a: w + vp, b: d, y: dy });
    const bq = d * (1 - (hq - dy) / (H - dy));
    if (forma === 'demicroupe') { an.push({ a: w + vp, b: bq, y: hq }); an.push({ a: w + vp - bq * 0.9, b: 0.001, y: H }); }
    else an.push({ a: w + vp, b: 0.001, y: H });
    const puntas = an.slice(0, -1).map((_, i) => forma === 'demicroupe' && i === an.length - 2);
    g.add(K.malla(geoAnillos(an, puntas), matTuiles(K), O(gr)));
    // el canto de las tablas de rive sobre el piñón y el piñón de revoque debajo
    const perfil = forma === 'demicroupe' ? an.slice(0, -1) : an;
    [-1, 1].forEach(l => {
      for (let i = 0; i < perfil.length - 1; i++) [-1, 1].forEach(s => {
        const A = perfil[i], B = perfil[i + 1], L = Math.hypot(A.b - B.b, B.y - A.y);
        const t = caja(K, 0.016, 0.03, r2(L + 0.01), rive, O(0.0015)); t.position.set(l * (w + vp - 0.006), (A.y + B.y) / 2 - 0.012, s * (A.b + B.b) / 2); t.rotation.x = s * Math.atan2(B.y - A.y, A.b - B.b); g.add(t);
      });
      // el piñón: el muro de revoque bajo el techo, en el plano del muro
      const sh = new THREE.Shape(), top = forma === 'demicroupe' ? hq : H, ytop = top - 0.02, bt = forma === 'demicroupe' ? bq : 0;
      const bAt = y => d * (1 - (y - dy) / (H - dy));
      sh.moveTo(-d, 0); sh.lineTo(d, 0); sh.lineTo(Math.max(bt, bAt(ytop)), ytop); if (bt > 0.01) sh.lineTo(-Math.max(bt, bAt(ytop)), ytop); sh.closePath();
      const pg = memoGeo(K, `yvpi${r2(d)}_${r2(H)}_${forma}`, () => propia(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false })));
      const p = K.malla(pg, piñon, O(gr)); p.rotation.y = Math.PI / 2; p.position.set(l * w - (l > 0 ? 0.012 : 0), 0, 0); g.add(p);
      if (berceau && vp > 0.05) {   // el berceau: el arco de tablas que cierra por debajo el alero del piñón; arriba sigue el techo
        const bb = d + vuelo * 0.85, yR = z => dy + (H - dy) * (1 - Math.abs(z) / d) - 0.012, ytop = Math.min(yR(0), top - 0.012), ya = ytop * 0.55;
        const s2 = new THREE.Shape(); s2.moveTo(-bb, yR(bb));
        if (forma === 'demicroupe') { s2.lineTo(-bq, ytop); s2.lineTo(bq, ytop); } else s2.lineTo(0, ytop);
        s2.lineTo(bb, yR(bb)); s2.quadraticCurveTo(bb * 0.55, ya, 0, ya); s2.quadraticCurveTo(-bb * 0.55, ya, -bb, yR(bb));
        const bgeo = memoGeo(K, `yvbe${r2(d)}_${r2(H)}_${r2(vuelo)}_${forma}`, () => propia(new THREE.ExtrudeGeometry(s2, { depth: 0.008, bevelEnabled: false, curveSegments: 10 })));
        const b = K.malla(bgeo, YV.alero, O(0.0015)); b.rotation.y = Math.PI / 2; b.position.set(l * (w + vp - 0.014) - (l > 0 ? 0.008 : 0), 0, 0); g.add(b);
      }
    });
  }
  // la cumbrera de tejas
  const Lc = 2 * an[an.length - 1].a;
  if (Lc > 0.02) pon(g, caja(K, r2(Lc), 0.02, 0.03, YV.tuileD, O(gr)), 0, H + 0.004, 0);
  // el canto del alero de los costados (la tabla que cierra el coyau)
  [-1, 1].forEach(s => pon(g, caja(K, r2(2 * (w + vp)), 0.016, 0.014, YV.aleroD, { grosor: 0.0015, sombra: false }), 0, y0 - 0.004, s * (d + vuelo - 0.006)));
  if (forma === 'croupe') [-1, 1].forEach(s => pon(g, caja(K, 0.014, 0.016, r2(2 * (d + vuelo)), YV.aleroD, { grosor: 0.0015, sombra: false }), s * (w + vuelo - 0.006), y0 - 0.004, 0));
  g.userData.alto = H + 0.02;
  return g;
}
/* el techo cónico de las torres: de teja plana, con su coyau, el alero corto y el remate de metal (la «poivrière») */
export function cono(K, r, H, { vuelo = 0.04, coyau = true, remate = true, gr = 0.003, radial = 26 } = {}) {
  const g = new THREE.Group(), k = H / r, dy = 0.01, y0 = coyau ? dy - vuelo * k * 0.45 : -vuelo * k;
  const pts = [new THREE.Vector2(r + vuelo, y0)]; if (coyau) pts.push(new THREE.Vector2(r, dy)); pts.push(new THREE.Vector2(r * 0.5, dy + (H - dy) * 0.5), new THREE.Vector2(0.002, H));
  const geo = new THREE.LatheGeometry(pts, radial);   // de abajo hacia arriba: así las caras miran hacia afuera
  const uv = geo.getAttribute('uv'), n = pts.length, largo = [0];   // v: lo andado por la pendiente desde el alero
  for (let j = 1; j < n; j++) largo.push(largo[j - 1] + pts[j].distanceTo(pts[j - 1]));
  const L = largo[n - 1], circ = 2 * Math.PI * r / TUILE;
  for (let i = 0; i < uv.count; i++) { const j = Math.round(uv.getY(i) * (n - 1)); uv.setXY(i, uv.getX(i) * Math.round(circ), largo[j] / TUILE); }
  geo.computeVertexNormals();
  g.add(K.malla(propia(geo), matTuiles(K), O(gr)));
  const tapa = K.malla(K.cilindro(r2(r + vuelo), r2(r + vuelo), 0.006, radial), YV.aleroD, { grosor: 0.0015, sombra: false }); tapa.position.y = y0 - 0.003; g.add(tapa);
  if (remate) { pon(g, K.malla(K.cilindro(0.006, 0.01, r2(H * 0.16), 6), YV.hierro, O(0.0015)), 0, H + H * 0.06, 0); pon(g, K.malla(K.esfera(0.018, 0.5), YV.laton, O(0.0015)), 0, H + 0.01, 0); pon(g, K.malla(K.esfera(0.011, 0.4), YV.laton, { sinTinta: true }), 0, H + H * 0.15, 0); }
  g.userData.alto = H * 1.16;
  return g;
}
/* la chimenea de revoque con su sombrerete de tejas */
export function chimenea(K, w = 0.07, h = 0.16, { color = 'cal' } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(w * 0.8)), matCrepi(K, color, w, h), O(0.0015)), 0, h / 2, 0);
  pon(g, caja(K, r2(w + 0.02), 0.01, r2(w * 0.8 + 0.02), YV.molasaD, O(0.0015)), 0, h + 0.005, 0);
  const t = caja(K, r2(w + 0.026), 0.008, r2(w * 0.5), YV.tuileD, O(0.0015)); [-1, 1].forEach(s => { const c = t.clone(); c.position.set(0, h + 0.03, s * w * 0.18); c.rotation.x = s * 0.6; g.add(c); });
  return g;
}

/* ---------- la casa de Vaud ----------
   W (frente, x) × D (fondo, z). El revoque claro de un color, el zócalo de molasa, las esquinas de piedra amarilla, las
   ventanas con marco de Hauterive y postigos, la puerta (o la cochera de arco, la de las casas de los vinateros y los
   carreteros), el techo de tejas con su alero grande: con `frente: 'alero'` el alero da a la calle (la cumbrera a lo
   largo de x); con `frente: 'piñon'`, el piñón (la cumbrera a lo largo de z). `afuera`: lo que la casa tiene delante,
   una lista de 'lena' (la leña apilada contra el muro, bajo el alero), 'banco', 'barril', 'fuente' (la fuente de piedra
   con su pilón), 'carro', 'ropa' (tendida), 'huerto' (la cerca con sus coles) y 'escalera' (la de piedra a la puerta
   del primer piso). Las caras con ventanas: el frente (+z) y el costado derecho (+x), las que ve la cámara. */
export function casa(K, op = {}) {
  const { W = 0.8, D = 0.66, pisos = 3, hB = 0.25, hP = 0.19, color = 'blanco', techo: forma = 'pignon', frente = 'alero', H = null, vuelo = 0.085,
    volets = YV.verde, cochera = false, tienda = false, lucarnas = 0, chimeneas = 1, afuera = [], esquinas = true, berceau = false, semilla = 1, gr = 0.003 } = op;
  const g = new THREE.Group(), alto = hB + hP * (pisos - 1);
  pon(g, K.malla(K.caja(r2(W), r2(alto), r2(D)), matCrepi(K, color, W, alto), O(gr)), 0, alto / 2, 0);
  pon(g, K.malla(K.caja(r2(W + 0.012), 0.05, r2(D + 0.012)), matMolasa(K, W, 0.05), O(0.0015)), 0, 0.025, 0);   // el zócalo de molasa
  if (esquinas) [[1, 1], [-1, 1], [1, -1]].forEach(([sx, sz]) => {   // las esquinas de piedra amarilla, trabadas: una larga y una corta en cada cara
    for (let i = 0, y = 0.08; y < alto - 0.03; y += 0.075, i++) {
      const a = i % 2 ? 0.055 : 0.034, b = i % 2 ? 0.034 : 0.055;
      pon(g, caja(K, a, 0.036, 0.008, YV.jaune, { sinTinta: true }), sx * (W / 2 - a / 2 + 0.002), y, sz * (D / 2 + 0.004));
      pon(g, caja(K, 0.008, 0.036, b, YV.jaune, { sinTinta: true }), sx * (W / 2 + 0.004), y, sz * (D / 2 - b / 2 + 0.002));
    }
  });
  // la planta baja: la puerta, la cochera o la tienda
  const xPuerta = W * (h3(semilla, 1) < 0.5 ? -0.25 : 0.25);
  if (cochera) { const c = puerta(K, Math.min(0.2, W * 0.32), Math.min(hB - 0.03, 0.2), { arco: true, color: 'maderaD' }); c.position.set(-xPuerta, 0, D / 2); g.add(c); }
  if (tienda) { const t = ventana(K, Math.min(0.2, W * 0.3), 0.12, { volets: null, cruz: true }); t.position.set(-xPuerta * (cochera ? 0 : 1), 0.07, D / 2); g.add(t); pon(g, caja(K, r2(Math.min(0.24, W * 0.36)), 0.01, 0.06, YV.madera, O(0.0015)), -xPuerta * (cochera ? 0 : 1), 0.065, D / 2 + 0.03); }
  const p = puerta(K, 0.085, Math.min(hB - 0.04, 0.16), { arco: h3(semilla, 2) < 0.4 }); p.position.set(xPuerta, 0, D / 2); g.add(p);
  if (!tienda) { const v = ventana(K, 0.075, 0.1, { volets }); v.position.set(cochera ? 0 : -xPuerta, hB * 0.36, D / 2); if (!cochera || W > 0.7) g.add(v); }
  // las ventanas de los pisos de arriba (al frente y al costado)
  const nv = Math.max(1, Math.round(W / 0.24)), nz = Math.max(1, Math.round(D / 0.26));
  for (let pz = 1; pz < pisos; pz++) {
    const y = hB + (pz - 1) * hP + hP * 0.24;
    for (let i = 0; i < nv; i++) { const v = ventana(K, 0.075, 0.11, { volets }); v.position.set(-W / 2 + W * (i + 0.5) / nv, y, D / 2); g.add(v); }
    for (let i = 0; i < nz; i++) { const v = ventana(K, 0.07, 0.11, { volets }); v.rotation.y = Math.PI / 2; v.position.set(W / 2, y, D / 2 - D * (i + 0.5) / nz); g.add(v); }
  }
  pon(g, caja(K, 0.03, 0.03, 0.012, YV.hierro, { sinTinta: true }), xPuerta + 0.08, hB * 0.75, D / 2 + 0.006);   // el farol de hierro junto a la puerta
  // el techo
  const ejeX = frente === 'alero', Wt = ejeX ? W : D, Dt = ejeX ? D : W, Ht = H ?? Dt * 0.62;
  const t = techo(K, Wt, Dt, { forma, H: Ht, vuelo, piñon: YV[color] || color, berceau, gr }); t.position.y = alto; if (!ejeX) t.rotation.y = Math.PI / 2; g.add(t);
  for (let i = 0; i < lucarnas; i++) {   // las lucarnas: la ventanita con su techito en el faldón del frente
    const lx = -W / 2 + W * (i + 0.5) / lucarnas, lg = new THREE.Group(), lw = 0.09, lh = 0.09;
    pon(lg, K.malla(K.caja(lw, lh, 0.08), matCrepi(K, color, lw, lh), O(0.0015)), 0, lh / 2, 0);
    const v = ventana(K, 0.05, 0.06, { volets: null, repisa: false, marco: YV.alero }); v.position.set(0, 0.015, 0.04); lg.add(v);
    const tt = techo(K, 0.08, lw + 0.02, { forma: 'pignon', H: 0.05, vuelo: 0.012, coyau: false, piñon: YV[color] || color }); tt.rotation.y = Math.PI / 2; tt.position.y = lh; lg.add(tt);
    lg.position.set(ejeX ? lx : 0, alto + Ht * 0.18, ejeX ? D / 2 - Dt * 0.12 : D / 2 - 0.05); if (ejeX) g.add(lg);
  }
  for (let i = 0; i < chimeneas; i++) {   // detrás de la cumbrera, para que asome sobre ella
    const rx = (h3(semilla, 5 + i) - 0.5) * Wt * 0.6, rz = -Dt * 0.16, c = chimenea(K, 0.07, r2(0.1 + Ht * 0.34));
    if (ejeX) c.position.set(rx, alto + Ht * 0.6, rz); else c.position.set(rz, alto + Ht * 0.6, -rx);
    g.add(c);
  }
  // lo de afuera
  const fx = -xPuerta;
  for (const a of afuera) {
    if (a === 'lena') { for (let f = 0; f < 4; f++) pon(g, K.malla(K.caja(r2(W * 0.45), 0.034, 0.06), f % 2 ? '#b98a5a' : '#a77b4e', O(0.0015)), fx * 0.6, 0.017 + f * 0.034, D / 2 + 0.034); pon(g, caja(K, r2(W * 0.45 + 0.02), 0.01, 0.07, YV.tuileD, O(0.0015)), fx * 0.6, 0.145, D / 2 + 0.036); }
    if (a === 'banco') { pon(g, caja(K, 0.16, 0.012, 0.04, YV.madera, O(0.0015)), xPuerta + (xPuerta > 0 ? -0.14 : 0.14), 0.05, D / 2 + 0.035); [-1, 1].forEach(s => pon(g, caja(K, 0.012, 0.044, 0.032, YV.maderaD, O(0.0015)), xPuerta + (xPuerta > 0 ? -0.14 : 0.14) + s * 0.065, 0.022, D / 2 + 0.035)); }
    if (a === 'barril') { pon(g, K.malla(K.cilindro(0.032, 0.03, 0.075, 10), YV.madera, O(0.0015)), W / 2 + 0.05, 0.0375, D / 2 - 0.05); pon(g, K.malla(K.cilindro(0.033, 0.033, 0.008, 10), YV.hierro, { sinTinta: true }), W / 2 + 0.05, 0.06, D / 2 - 0.05); }
    if (a === 'fuente') { const f = fuente(K); f.position.set(W * 0.05, 0, D / 2 + 0.2); g.add(f); }
    if (a === 'carro') { const c = carro(K); c.position.set(W / 2 + 0.16, 0, D / 2 - 0.05); c.rotation.y = 0.3; g.add(c); }
    if (a === 'ropa') { [-1, 1].forEach(s => pon(g, K.malla(K.cilindro(0.005, 0.006, 0.26, 5), YV.maderaD, O(0.001)), W / 2 + 0.12, 0.13, D / 2 - 0.05 + s * 0.2)); pon(g, K.malla(K.cilindro(0.0015, 0.0015, 0.4, 3), '#d9d2c2', { sinTinta: true }), W / 2 + 0.12, 0.25, D / 2 - 0.05).rotation.x = Math.PI / 2; ['#f3efe4', '#c9d9e6', '#e9c9b5', '#f3efe4'].forEach((c, i) => pon(g, caja(K, 0.008, 0.06 + (i % 2) * 0.02, 0.06, c, O(0.001)), W / 2 + 0.12, 0.215 - (i % 2) * 0.01, D / 2 - 0.2 + i * 0.1)); }
    if (a === 'huerto') { const hx = W / 2 + 0.2; for (let i = 0; i < 6; i++) pon(g, K.malla(K.cilindro(0.004, 0.004, 0.06, 4), YV.maderaD, { sinTinta: true }), hx + (i < 3 ? -0.12 : 0.12), 0.03, D / 2 - 0.25 + (i % 3) * 0.12); for (let i = 0; i < 6; i++) pon(g, K.malla(K.esfera(0.025, 0.45), i % 2 ? '#7ea85a' : '#9dbd6e', O(0.001)), hx + (i % 3 - 1) * 0.07, 0.02, D / 2 - 0.2 + Math.floor(i / 3) * 0.12); }
    if (a === 'escalera') { for (let i = 0; i < 4; i++) pon(g, caja(K, 0.12, r2(0.03 * (i + 1)), 0.04, YV.molasa, O(0.0015)), xPuerta, 0.015 * (i + 1), D / 2 + 0.14 - i * 0.04); }
  }
  g.userData.alto = alto + Ht;
  return g;
}
/* la fuente de piedra de los pueblos de Vaud: el pilón largo, la columna con su caño de hierro */
export function fuente(K, { L = 0.26 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(L), 0.07, 0.12), matMolasa(K, L, 0.07), O(0.002)), 0, 0.035, 0);
  pon(g, caja(K, r2(L - 0.02), 0.004, 0.1, YV.agua, { sinTinta: true }), 0, 0.068, 0);
  pon(g, K.malla(K.cilindro(0.022, 0.026, 0.2, 8), YV.molasaL, O(0.002)), -L / 2 + 0.03, 0.1, -0.07);
  pon(g, K.malla(K.esfera(0.026, 0.45), YV.molasaL, O(0.0015)), -L / 2 + 0.03, 0.21, -0.07);
  pon(g, K.malla(K.cilindro(0.004, 0.004, 0.05, 4), YV.hierro, { sinTinta: true }), -L / 2 + 0.03, 0.15, -0.045).rotation.x = Math.PI / 2;
  return g;
}
/* el carro de dos ruedas con sus varas */
export function carro(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.16, 0.02, 0.1), matTablas(K, 0.16, 0.1), O(0.0015)), 0, 0.06, 0);
  [-1, 1].forEach(s => { pon(g, caja(K, 0.16, 0.03, 0.006, YV.madera, O(0.001)), 0, 0.085, s * 0.05); const r = K.malla(K.cilindro(0.05, 0.05, 0.01, 12), YV.maderaD, O(0.0015)); r.rotation.x = Math.PI / 2; r.position.set(0, 0.05, s * 0.058); g.add(r); pon(g, caja(K, 0.18, 0.008, 0.008, YV.maderaD, O(0.001)), 0.15, 0.05, s * 0.04).rotation.z = 0.25; });
  return g;
}

/* ---------- la vegetación ---------- */
/* los árboles del lugar: 'castano' (el castaño de copa ancha y oscura), 'tilo' (el tilo de las plazas), 'nogal' (copa
   abierta y clara), 'alamo' (el álamo de Lombardía, alto y angosto: lo plantaron a lo largo de los caminos a fines del
   siglo XVIII), 'sauce' (el sauce de la orilla) y 'frutal' (el manzano de los vergeles); s ~1 mide como una persona */
export function arbol(K, tipo = 'castano', s = 1, semilla = 1) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 3);
  const tr = (h, rr) => pon(g, K.malla(K.cilindro(r2(rr * 0.7), r2(rr), r2(h), 6), YV.tronco, O(0.002)), 0, h / 2, 0);
  const copa = (lista, gr = 0.004) => lista.forEach(([x, y, z, rr, c, sy = 1], i) => { const m = K.malla(K.esfera(1, 0.5), c, O(gr)); const q = rr * s * (0.9 + r(i) * 0.2); m.scale.set(q, q * sy, q); m.position.set(x * s, y * s, z * s); g.add(m); });
  if (tipo === 'alamo') { tr(0.3 * s, 0.03 * s); copa([[0, 0.78, 0, 0.13, YV.alamo, 3.6], [0.04, 0.95, 0.03, 0.09, '#77a356', 2.6], [-0.03, 0.6, -0.02, 0.1, YV.alamoD, 2.2]], 0.004); }
  else if (tipo === 'sauce') { tr(0.24 * s, 0.04 * s); copa([[0, 0.38, 0, 0.19, YV.sauce, 1.1], [0.1, 0.32, 0.05, 0.13, '#b0c47f', 1.2], [-0.09, 0.31, -0.04, 0.13, YV.sauceD, 1.2], [0.02, 0.5, 0, 0.12, '#a9bf78']]); }
  else if (tipo === 'frutal') { tr(0.17 * s, 0.025 * s); copa([[0, 0.27, 0, 0.13, '#76a04e'], [0.06, 0.32, 0.04, 0.09, '#93bb62']], 0.003); for (let i = 0; i < 5; i++) pon(g, K.malla(K.esfera(0.013 * s, 0.3), i % 2 ? YV.fruta : '#e8c04a', { sinTinta: true }), Math.cos(i * 1.7) * 0.11 * s, 0.25 * s + (i % 2) * 0.05 * s, Math.sin(i * 1.7) * 0.11 * s); }
  else if (tipo === 'nogal') { tr(0.26 * s, 0.04 * s); copa([[0, 0.42, 0, 0.21, YV.nogal, 0.75], [0.13, 0.4, 0.06, 0.14, '#93b766', 0.8], [-0.12, 0.4, -0.05, 0.14, '#6d9147', 0.8], [0.02, 0.52, 0.02, 0.13, '#a2c374', 0.8]]); }
  else if (tipo === 'tilo') { tr(0.3 * s, 0.04 * s); copa([[0, 0.55, 0, 0.21, YV.tilo, 1.25], [0.09, 0.62, 0.05, 0.15, YV.tiloL, 1.2], [-0.08, 0.5, -0.04, 0.15, '#5d8640'], [0.02, 0.75, 0.01, 0.11, '#9cc170']]); }
  else { tr(0.28 * s, 0.05 * s); copa([[0, 0.5, 0, 0.25, YV.castano, 0.85], [0.14, 0.5, 0.07, 0.17, YV.castanoL, 0.85], [-0.13, 0.48, -0.06, 0.17, YV.castanoD, 0.85], [0.03, 0.66, 0.02, 0.15, '#7fab5e', 0.8]]); }
  g.rotation.y = r(9) * 6.28; return g;
}
/* los juncos de la orilla, en matas (dos mallas instanciadas: no cuestan llamadas) */
export function juncos(K, w, d, { n = null, semilla = 1, alto = 0.2 } = {}) {
  const g = new THREE.Group(), N = n ?? Math.max(6, Math.round(w * d * 40)), geo = K.cono(0.012, 1, 4), m = new THREE.Object3D();
  [[YV.junco, 0], [YV.juncoD, 1], [YV.juncoL, 2]].forEach(([c, t]) => {
    const im = K.instancias(geo, c, N, { grosor: 0.001 });
    for (let i = 0; i < N; i++) { const h = alto * (0.55 + h3(semilla, i, t) * 0.7); m.position.set((h3(i, semilla, t + 1) - 0.5) * w, h / 2, (h3(semilla, t + 2, i) - 0.5) * d); m.rotation.set((h3(i, t, 5) - 0.5) * 0.3, 0, (h3(t, i, 6) - 0.5) * 0.3); m.scale.set(1, h, 1); m.updateMatrix(); im.setMatrixAt(i, m.matrix); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}

/* ---------- la hoja de bocetos ---------- */
/* el suelo de la hoja con la losa del diorama: `tipo` 'pre' (el prado de Vaud), 'tierra', 'grava' (la playa de cantos),
   'paves' (el empedrado de la villa) o 'agua' (el lago, la Thièle: el agua un poco más baja que la orilla) */
const TONOS = {
  pre: ['#b9d289', '#bfd690', '#b3cd83', '#c3d994', '#b6cf86'], tierra: ['#ebdfbe', '#e6d8b2', '#efe5c8', '#e1d2a8', '#e9dcb8'],
  grava: ['#e3dac4', '#ddd3ba', '#e8e0cc', '#d6cbb0', '#e0d7c0'],
};
export function piso(K, w, d, x = 0, z = 0, { tipo = 'tierra', tonos = null, flores = 0, semilla = 1 } = {}) {
  const g = new THREE.Group();
  if (tipo === 'agua') return agua(K, w, d, x, z);
  if (tipo === 'paves') { const t = K.malla(K.caja(r2(w), 0.01, r2(d)), matPaves(K, w, d), { sinTinta: true, sombra: false }); t.position.set(x, -0.005, z); g.add(t); }
  else {
    const T = tonos || TONOS[tipo] || TONOS.tierra;
    const geo = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w * 2)), Math.max(1, Math.ceil(d * 2))).toNonIndexed(); geo.rotateX(-Math.PI / 2);
    const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
    for (let i = 0; i < pos.count; i += 3) {
      const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
      c.set(T[Math.abs(Math.floor(px * 2 + 50) * 7 + Math.floor(pz * 2 + 50) * 13) % T.length]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, 0, z); g.add(top);
    if (flores) { const n = Math.round(w * d * flores), geoF = K.esfera(0.012, 0.3); YV.flor.forEach((cf, t) => { const im = K.instancias(geoF, cf, n, { sinTinta: true, sombra: false }), m = new THREE.Object3D(); for (let i = 0; i < n; i++) { m.position.set(x + (h3(semilla, i, t) - 0.5) * w * 0.96, 0.008, z + (h3(t, i, semilla + 3) - 0.5) * d * 0.96); m.updateMatrix(); im.setMatrixAt(i, m.matrix); } im.instanceMatrix.needsUpdate = true; g.add(im); }); }
  }
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(w, y1 - y0, d), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(-0.07, -0.006, tipo === 'pre' ? '#9fbf6c' : '#d9c9a0'); capa(-0.22, -0.07, PAL.corte1); capa(-0.34, -0.22, PAL.corte2);
  return g;
}
/* el agua (el lago, la Thièle) con su corte de losa debajo */
export function agua(K, w, d, x = 0, z = 0) {
  const g = new THREE.Group();
  const tex = texAgua().clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(d / 1.6)));
  const top = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d)), K.matMapa(tex)); top.rotation.x = -Math.PI / 2; top.position.set(x, -0.035, z); top.receiveShadow = true; g.add(top);
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(w, y1 - y0, d), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(-0.2, -0.04, YV.aguaD); capa(-0.34, -0.2, PAL.corte2);
  return g;
}
/* el borde de la orilla: un murete de molasa (el muelle) o una ribera de cantos que baja al agua; a lo largo de x */
export function orilla(K, w, x = 0, z = 0, { muelle = false, lado = 1 } = {}) {
  const g = new THREE.Group();
  if (muelle) pon(g, K.malla(K.caja(r2(w), 0.07, 0.05), matMolasa(K, w, 0.07), O(0.002)), x, 0.0, z);
  else { const b = K.malla(K.caja(r2(w), 0.03, 0.1), '#d8ccb0', { grosor: 0.004 }); b.position.set(x, -0.02, z); b.rotation.x = lado * 0.32; g.add(b); }
  return g;
}

/* ---------- la gente de 1810 ----------
   Sobre `crearPersona` de actores.js (sin tocarlo): lo que le falta (el sombrero de copa, el bicornio, la capota, la
   cofia, la gorra, los faldones de la casaca, la corbata blanca y el cuello alto) se cuelga del hueso de la cabeza y del
   tronco, así que sigue a la pose. Los tipos: 'caballero' (casaca de faldones, chaleco, pantalón de nanquín y sombrero
   de copa), 'maestro' (la levita larga, sin sombrero: los maestros del instituto), 'visitante' (levita y copa), 'oficial'
   (con bicornio), 'dama' (el vestido de talle alto, el chal y la capota), 'nino' (el traje de una pieza, chaqueta
   abotonada al pantalón, con el cuello blanco de volantes), 'nina' (vestido claro y delantal) y 'campesino'. */
const TIPOS = {
  caballero: { ropa: 'corta', sinFlecos: true, colorRopa: YV.azul, pantalon: YV.nanquin, zapato: YV.negro, pelo: 'corto', colorPelo: '#5a3d25', _v: { sombrero: 'copa', faldones: YV.azul, corbata: true, cuello: YV.azulD } },
  visitante: { ropa: 'traje', colorRopa: YV.pardo, pantalon: YV.gris3, zapato: YV.negro, pelo: 'corto', colorPelo: '#3a2a1e', _v: { sombrero: 'copa', corbata: true, cuello: YV.pardoD } },
  maestro: { ropa: 'traje', colorRopa: YV.verdeR, pantalon: '#4a4644', zapato: YV.negro, pelo: 'revuelto', colorPelo: '#6a5a4a', _v: { corbata: true, cuello: '#3d5640' } },
  oficial: { ropa: 'corta', sinFlecos: true, colorRopa: YV.azulD, pantalon: YV.blancoR, zapato: YV.negro, pelo: 'corto', _v: { sombrero: 'bicornio', faldones: YV.azulD, corbata: true, cuello: YV.rojo } },
  dama: { ropa: 'falda', colorRopa: YV.blancoR, pelo: 'moño', colorPelo: '#6b4a2e', chal: YV.rojo, _v: { sombrero: 'capota', talle: YV.celeste } },
  nino: { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: YV.azul, pantalon: YV.azul, zapato: YV.pardoD, pelo: 'revuelto', _v: { volante: true } },
  nina: { edad: 'nino', ropa: 'falda', colorRopa: YV.rosaR, pelo: 'trenza', colorPelo: '#7a5434', delantal: YV.blancoR, _v: { cofia: false } },
  campesino: { ropa: 'corta', sinFlecos: true, colorRopa: YV.lino, pantalon: YV.pardo, zapato: YV.pardoD, pelo: 'corto', _v: { sombrero: 'ala', corbata: false } },
};
const ROPA_NINOS = [YV.azul, YV.verdeR, YV.pardo, '#5e6f8c', '#7b6a52', '#46607a'];
const ROPA_NINAS = [YV.rosaR, YV.celeste, YV.amarilloR, YV.blancoR, '#c9b3d0', '#e7b48f'];
function vestir(K, p, { sombrero = null, colorSombrero = YV.negro, faldones = null, corbata = false, cuello = null, volante = false, talle = null, cofia = false } = {}) {
  const ca = p.cabeza, tr = ca.parent, G = 0.006;
  const m = (padre, geo, col, x, y, z, rot = [0, 0, 0], esc = null, op = {}) => { const o = K.malla(geo, col, { grosor: G, ...op }); o.position.set(x, y, z); o.rotation.set(...rot); if (esc) o.scale.set(...esc); padre.add(o); return o; };
  if (sombrero === 'copa') {                           // el sombrero de copa de 1810: la copa alta que se abre arriba, el ala angosta curvada
    m(ca, K.cilindro(0.255, 0.255, 0.016, 16), colorSombrero, 0, 0.165, -0.02, [-0.06, 0, 0], [1, 1, 1.08]);
    m(ca, K.cilindro(0.192, 0.17, 0.28, 14), colorSombrero, 0, 0.305, -0.028, [-0.06, 0, 0]);
    m(ca, K.cilindro(0.174, 0.174, 0.045, 14), '#4a3f38', 0, 0.2, -0.024, [-0.06, 0, 0], null, { sinTinta: true });
  }
  if (sombrero === 'bicornio') {                       // el bicornio, de punta a punta sobre los hombros, con su escarapela
    const geo = memoGeo(K, 'yv-bicornio', () => { const s = new THREE.Shape(); s.moveTo(-0.34, 0); s.quadraticCurveTo(-0.2, 0.05, -0.12, 0.2); s.quadraticCurveTo(0, 0.26, 0.12, 0.2); s.quadraticCurveTo(0.2, 0.05, 0.34, 0); s.closePath(); const g2 = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 1, curveSegments: 6 }); g2.translate(0, 0, -0.07); return propia(g2); });
    m(ca, geo, colorSombrero, 0, 0.13, -0.02);
    m(ca, K.cilindro(0.04, 0.04, 0.01, 10), YV.rojo, 0.14, 0.2, 0.09, [Math.PI / 2, 0, 0], null, { sinTinta: true });
  }
  if (sombrero === 'ala') {                            // el sombrero de fieltro de ala ancha del campo
    m(ca, K.cilindro(0.3, 0.3, 0.014, 16), '#5a4a3a', 0, 0.16, -0.02);
    m(ca, K.cilindro(0.17, 0.18, 0.13, 14), '#5a4a3a', 0, 0.23, -0.02);
  }
  if (sombrero === 'armenio') {                        // el gorro de piel del traje armenio de Rousseau (Ramsay, 1766): banda de piel y fondo de tela que cae a un lado
    m(ca, K.cilindro(0.2, 0.215, 0.17, 14), '#4a3626', 0, 0.17, -0.02);
    m(ca, K.toro(0.205, 0.04, Math.PI * 2, 0.5), '#5a4330', 0, 0.1, -0.02, [Math.PI / 2, 0, 0], null, { sinTinta: true });
    m(ca, K.esfera(0.19, 0.6), colorSombrero, 0.03, 0.3, -0.02, [0, 0, -0.18], [1, 0.55, 1]);
  }
  if (sombrero === 'capota') {                         // la capota de 1810: la copa atrás y el ala que enmarca la cara, con su cinta
    m(ca, K.esfera(0.21, 0.7), '#efe3c4', 0, 0.07, -0.06, [0, 0, 0], [1.06, 1.0, 1.08]);
    m(ca, propia(new THREE.CylinderGeometry(0.25, 0.215, 0.15, 16, 1, true)), '#efe3c4', 0, 0.09, 0.07, [Math.PI / 2 - 0.35, 0, 0], null, { sinTinta: true, side: THREE.DoubleSide });
    m(ca, K.toro(0.2, 0.018, Math.PI * 2, 0.5), YV.celeste, 0, 0.0, 0.0, [Math.PI / 2 - 0.3, 0, 0], null, { sinTinta: true });
  }
  if (cofia) m(ca, K.esfera(0.214, 0.7), YV.blancoR, 0, 0.06, -0.04, [0, 0, 0], [1.05, 0.84, 1.05]);
  if (faldones) [-1, 1].forEach(l => m(tr, K.caja(0.15, 0.3, 0.03), faldones, l * 0.075, -0.15, -0.175, [0.16, 0, l * 0.04]));   // los faldones de la casaca, que caen atrás hasta la rodilla
  if (cuello) m(tr, K.toro(0.12, 0.04, Math.PI * 2, 0.5), cuello, 0, 0.37, -0.02, [Math.PI / 2 + 0.25, 0, 0]);   // el cuello alto de la casaca
  if (corbata) m(tr, K.esfera(0.085, 0.5), YV.blancoR, 0, 0.36, 0.1, [0, 0, 0], [1, 0.7, 0.62]);              // la corbata blanca anudada
  if (volante) m(tr, K.toro(0.14, 0.035, Math.PI * 2, 0.5), YV.blancoR, 0, 0.35, 0.02, [Math.PI / 2 + 0.2, 0, 0]);   // el cuello abierto de volantes de los niños
  if (talle) m(tr, K.toro(0.165, 0.022, Math.PI * 2, 0.5), talle, 0, 0.26, 0, [Math.PI / 2, 0, 0], null, { sinTinta: true });   // la cinta bajo el pecho del vestido de talle alto
}
/* una persona de 1810: persona(K, x, z, giro, { tipo, pose, ...lo de crearPersona y lo de vestir }) → su objeto, con la
   persona en userData.persona (para animarla con animarGente) */
export function persona(K, x, z, rot = 0.5, op = {}) {
  const { tipo = 'caballero', pose = 'quieto', semilla = 0, ...resto } = op;
  const base = TIPOS[tipo] || TIPOS.caballero, { _v, ...o } = base;
  if (tipo === 'nino' && !resto.colorRopa) { const c = ROPA_NINOS[semilla % ROPA_NINOS.length]; o.colorRopa = c; o.pantalon = h3(semilla, 1) < 0.5 ? c : YV.nanquin; o.piel = Math.floor(h3(semilla, 2) * 3); o.colorPelo = ['#5a3d25', '#8a6a3a', '#3a2a1e', '#b08850'][semilla % 4]; }
  if (tipo === 'nina' && !resto.colorRopa) { o.colorRopa = ROPA_NINAS[semilla % ROPA_NINAS.length]; o.piel = Math.floor(h3(semilla, 3) * 3); o.colorPelo = ['#7a5434', '#b08850', '#4a3426'][semilla % 3]; o.pelo = semilla % 2 ? 'trenza' : 'moño'; }
  const v = { ..._v, ...(resto.vestir || {}) }; delete resto.vestir;
  const p = crearPersona(K, { ...o, ...resto });
  vestir(K, p, v);
  p.anim(0, { pose, instantaneo: true, ...(op.e || {}) });
  p.obj.position.set(x, 0, z); p.obj.rotation.y = rot;
  p.obj.userData.persona = p; p.obj.userData.pose = pose; p.obj.userData.e = op.e || {};
  return p.obj;
}
/* LAS OPCIONES PARA EL JUEGO: lo mismo que arma persona() pero plano, para crearPersona de actores.js (que ya sabe vestir a
   la gente de 1810 con las mismas opciones: sombrero, colorSombrero, faldones, corbata, cuello, volante, talle, cofia). El
   juego no cuelga sombreros del hueso (cada uno costaba llamadas de dibujo): van horneados en la malla de la persona. */
export function opcionesJuego(op = {}) {
  const { tipo = 'caballero', pose, semilla = 0, vestir: vv, e, ...resto } = op;
  const base = TIPOS[tipo] || TIPOS.caballero, { _v, ...o } = base;
  if (tipo === 'nino' && !resto.colorRopa) { const c = ROPA_NINOS[semilla % ROPA_NINOS.length]; o.colorRopa = c; o.pantalon = h3(semilla, 1) < 0.5 ? c : YV.nanquin; o.piel = Math.floor(h3(semilla, 2) * 3); o.colorPelo = ['#5a3d25', '#8a6a3a', '#3a2a1e', '#b08850'][semilla % 4]; }
  if (tipo === 'nina' && !resto.colorRopa) { o.colorRopa = ROPA_NINAS[semilla % ROPA_NINAS.length]; o.piel = Math.floor(h3(semilla, 3) * 3); o.colorPelo = ['#7a5434', '#b08850', '#4a3426'][semilla % 3]; o.pelo = semilla % 2 ? 'trenza' : 'moño'; }
  const v = { ..._v, ...(vv || {}) };
  if (v.sombrero && v.colorSombrero === undefined && v.sombrero !== 'ala' && v.sombrero !== 'capota') v.colorSombrero = YV.negro;
  if (v.cuello === undefined) delete v.cuello;
  if (v.cofia === false) delete v.cofia;
  return { ...o, ...resto, ...v };
}
/* anima a la gente de un grupo (la hoja la llama cada cuadro); la lista se arma una vez */
export function animarGente(grupo, t, dt) {
  if (!grupo.userData.gente) { const l = []; grupo.traverse(o => { if (o.userData.persona) l.push(o); }); grupo.userData.gente = l; }
  for (const o of grupo.userData.gente) o.userData.persona.anim(t, { pose: o.userData.pose, dt, ...o.userData.e });
}
/* una pieza sobre su suelo: lo que devuelve cada opción de la hoja, { g, pieza } */
export const conPiso = (K, pieza, w, d, extra = [], { px = 0, pz = 0, fundirla = true, tipo = 'tierra', flores = 0 } = {}) => {
  const g = new THREE.Group(); if (fundirla) fundir(K, pieza, 0.012); g.add(pieza, piso(K, w, d, px, pz, { tipo, flores })); extra.forEach(e => g.add(e)); return { g, pieza };
};
/* el suelo en franjas a lo largo de z: [z0, z1, tipo] ('agua', 'pre', 'tierra', 'grava', 'paves') */
export const conFranjas = (K, pieza, w, franjas, extra = [], { px = 0, fundirla = true } = {}) => {
  const g = new THREE.Group(); if (fundirla) fundir(K, pieza, 0.012); g.add(pieza);
  franjas.forEach(([z0, z1, tipo, op = {}]) => g.add(piso(K, op.w ?? w, z1 - z0, op.x ?? px, (z0 + z1) / 2, { tipo, ...op })));
  extra.forEach(e => g.add(e)); return { g, pieza };
};
