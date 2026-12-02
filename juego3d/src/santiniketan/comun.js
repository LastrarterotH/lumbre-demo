/* ============================================================
   santiniketan/comun
   Lo que comparten las piezas de Santiniketan (época id 11, la Escuela Nueva, 1901-1930: la escuela de Tagore,
   docs/era11-santiniketan-plan.md): la paleta de Birbhum (la tierra roja de laterita de la khoai, el pasto seco, los verdes
   del sal, el mango y el chhatim, el hierro pintado de blanco y el mármol del templo, los vidrios de colores belgas, la teja
   de barro y la paja de los techos, la ropa de algodón blanco y amarillo «basanti»), sus texturas, las piezas de la
   arquitectura del templo (la lámina con vanos de arco, la cenefa calada y el techo a cuatro aguas), el suelo de tierra roja
   con su losa, EL ÁRBOL PARAMÉTRICO (por especie y por edad: en el juego los árboles se plantan y CRECEN), la gente
   (niños de kurta y sari, el maestro de blanco con su chal, Tagore, los aldeanos, el baul) y el corro de la clase sentada.
   ESCALA: 1 = una baldosa; una persona mide ~1,0. El frente de cada pieza mira a +z y el costado visible a +x.
   Reutiliza de exposicion/comun.js (que reexporta yverdon/comun.js): pon, caja, propia, textura, fundir, h3, r2, O, matRep,
   memoGeo, celosia, animarTodo y conSuelo; la gente sale de crearPersona (actores.js), como en las otras épocas.
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, celosia, animarTodo, conSuelo } from '../exposicion/comun.js';
import { crearPersona } from '../actores.js';

export { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, celosia, animarTodo, conSuelo };

/* LA PALETA DE SANTINIKETAN. La laterita de Birbhum es roja anaranjada y se aclara al sol (va clara y cálida, como pide la
   vara: nunca café de fondo); el templo es de hierro fundido pintado de blanco sobre mármol blanco, con vidrios belgas de
   colores; los techos del áshram son de teja de barro o de paja. */
export const SN = {
  // la tierra roja de laterita (la khoai) y su corte
  laterita: '#d88d60', lateritaL: '#e4a276', lateritaD: '#c4774d', lateritaS: '#a85f3e', corte1: '#93503a', corte2: '#7a412f',
  arena: '#ead2a8', arenaD: '#dcbf92', ladrillo: '#b4583a', ladrilloD: '#93452e',
  // el pasto seco de Birbhum
  pasto: '#aebb6a', pastoL: '#c3cd7f', pastoD: '#8fa257',
  // los árboles
  chhatim: '#3f6f3b', chhatimL: '#5b8c49', chhatimD: '#2e5530', chhatimFlor: '#eef0cf', troncoCh: '#8a7d70', troncoChD: '#6b6057',
  mango: '#345f31', mangoL: '#4d7b3f', mangoD: '#264a27', mangoNuevo: '#a8653f', troncoMa: '#5a4434', troncoMaD: '#433226',
  sal: '#6e9a45', salL: '#8cb45a', salD: '#557d37', salFlor: '#efe6b2', troncoSa: '#66564a', troncoSaD: '#4d4038',
  tal: '#5a7a40', talL: '#7a9a55', talD: '#425d30', talSeca: '#b8a06a', troncoTa: '#55504b', troncoTaD: '#3f3b37',
  bambu: '#c9b27a', bambuD: '#a58e58',
  // el hierro pintado de blanco del templo y el mármol de su plinto
  blanco: '#f3efe6', blancoL: '#fbf8f1', blancoD: '#ddd6c6', blancoS: '#c6bdaa',
  marmol: '#ece8df', marmolL: '#f8f6f0', marmolD: '#d8d1c4', marmolS: '#c2baab',
  // los vidrios belgas de colores
  rubi: '#b8323a', azul: '#2f5fa8', ambar: '#e0a23a', verde: '#3f8f5c', violeta: '#6b4a9a', claro: '#eee6c2', plomo: '#3a3540',
  // la teja de barro y la paja
  teja: '#b8613e', tejaL: '#cd7a52', tejaD: '#94492f', tejaS: '#7a3c28',
  paja: '#d8b56a', pajaL: '#e6c886', pajaD: '#b8944e',
  // la ropa (algodón blanco, el amarillo basanti de la primavera, el azafrán del baul, el rojo del borde del sari)
  khadi: '#f1ebdb', basanti: '#e9b844', azafran: '#e08a2e', rojoSari: '#b8343a', indigo: '#3d4f7a', ocre: '#c9913e',
  marron: '#6e4630', verdeSari: '#4f7a4f', rosaSari: '#d9768a', pelo: '#1f1a17', canas: '#ecebe6',
  // la luz de las lámparas y del templo encendido
  luz: '#ffd98a', luzC: '#ffb45a', estera: '#d6b878', esteraD: '#b89a5a',
};
export const TONOS_LATERITA = ['#d88d60', '#d2865a', '#de976b', '#cc8057', '#d98f63', '#e19c70'];
export const TONOS_PASTO = ['#aebb6a', '#b6c172', '#a5b363', '#bcc67a', '#a9b866'];
export const TONOS_ARENA = ['#ead2a8', '#e4caa0', '#efd9b2', '#e1c599'];

/* ---------- las texturas ---------- */
/* UN VIDRIO DEL TEMPLO: un tramo con su vano de arco. La lámina blanca de delante tapa las esquinas, así que se pinta el
   tramo entero: la orla de cuadritos de colores, el campo de rombos claros y, en la cabeza del arco, la cruz griega de brazos
   iguales que las fuentes ven en los vidrios y en las barandas. El plomo, oscuro, entre cada pieza. */
export const texVidrio = () => textura('sn-vidrio', 64, 128, (g, w, h) => {
  g.fillStyle = SN.plomo; g.fillRect(0, 0, w, h);
  const col = [SN.rubi, SN.ambar, SN.azul, SN.verde, SN.violeta, SN.ambar];
  // el campo: vidrio ámbar claro cruzado por rombos de colores pálidos, con su plomo
  g.fillStyle = '#f2d98e'; g.fillRect(14, 46, 36, 66);
  const claros = ['#bfe0ec', '#d9ecb4', '#f6e6c4', '#f2c0b4', '#c9d8f2'];
  g.strokeStyle = SN.plomo; g.lineWidth = 1.2;
  for (let j = 0; j < 7; j++) for (let i = 0; i < 3; i++) {
    const cx = 20 + i * 12 + (j % 2) * 6, cy = 52 + j * 9;
    if (cx > 46) continue;
    g.fillStyle = claros[(i * 3 + j * 2) % claros.length];
    g.beginPath(); g.moveTo(cx, cy - 4.5); g.lineTo(cx + 6, cy); g.lineTo(cx, cy + 4.5); g.lineTo(cx - 6, cy); g.closePath(); g.fill(); g.stroke();
  }
  // la orla: cuadritos de colores alrededor del vano (x 8..56, y 8..118)
  let k = 0;
  for (let y = 8; y < 116; y += 8) { g.fillStyle = col[k++ % col.length]; g.fillRect(8, y + 1, 6, 7); g.fillStyle = col[(k + 2) % col.length]; g.fillRect(50, y + 1, 6, 7); }
  for (let x = 8; x < 56; x += 8) { g.fillStyle = col[k++ % col.length]; g.fillRect(x + 1, 112, 7, 6); }
  // la cabeza del arco: un medallón con la cruz griega azul y el centro rubí, sobre vidrio verde
  g.fillStyle = '#7cc08e'; g.fillRect(14, 8, 36, 37);
  g.fillStyle = SN.ambar; g.beginPath(); g.arc(32, 28, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = SN.plomo; g.beginPath(); g.arc(32, 28, 12, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#e8f0f4'; g.beginPath(); g.arc(32, 28, 11, 0, Math.PI * 2); g.fill();
  g.fillStyle = SN.azul; g.fillRect(28.5, 19, 7, 18); g.fillRect(23, 24.5, 18, 7);
  g.fillStyle = SN.rubi; g.fillRect(30, 26, 4, 5);
  g.fillStyle = SN.rubi; for (const [x, y] of [[18, 12], [46, 12], [18, 42], [46, 42]]) g.fillRect(x - 2.5, y - 2.5, 5, 5);
  g.fillStyle = SN.plomo; g.fillRect(14, 44, 36, 2);
}, { repetir: true });   // se repite a lo largo de cada fachada: un tramo por repetición
/* la tira de vidrios del cuerpo alto (el linternón): ventanitas cuadradas de colores */
export const texVidrioTira = () => textura('sn-vidrio-tira', 64, 16, (g, w, h) => {
  g.fillStyle = SN.blanco; g.fillRect(0, 0, w, h);
  const col = [SN.ambar, SN.rubi, SN.azul, SN.verde];
  for (let i = 0; i < 4; i++) { g.fillStyle = SN.plomo; g.fillRect(i * 16 + 3, 2, 10, 12); g.fillStyle = col[i]; g.fillRect(i * 16 + 4, 3, 8, 10); g.fillStyle = SN.claro; g.fillRect(i * 16 + 7, 6, 2, 4); }
}, { repetir: true });
/* el mármol blanco del plinto: losas con una veta gris tenue */
export const texMarmol = () => textura('sn-marmol', 64, 64, (g, w, h) => {
  g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, w, h);
  const T = ['#f1eee6', '#ebe7de', '#f5f3ed', '#e7e2d8'];
  for (let f = 0; f < 2; f++) for (let i = -1; i < 2; i++) { const x = i * 32 + (f % 2) * 16, y = f * 32; g.fillStyle = T[(f * 3 + i + 4) % 4]; g.fillRect(x + 1, y + 1, 30, 30); }
  g.strokeStyle = 'rgba(150,140,128,0.35)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(4, 12); g.bezierCurveTo(20, 6, 30, 22, 44, 16); g.moveTo(36, 44); g.bezierCurveTo(46, 52, 54, 40, 62, 50); g.stroke();
}, { repetir: true });
export const matMarmol = (K, w, h) => matRep(K, 'sn-marmol', texMarmol(), w / 0.5, h / 0.5);
/* la teja de barro: hiladas de tejas con su luz arriba y su sombra abajo (se repite en coordenadas del mundo: TEJA) */
export const TEJA = 0.16;
export const texTeja = () => textura('sn-teja', 32, 32, (g, w, h) => {
  g.fillStyle = SN.tejaS; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 2; f++) for (let i = 0; i < 4; i++) {
    const x = i * 8 + (f % 2) * 4, y = f * 16;
    g.fillStyle = [SN.teja, SN.tejaL, '#c06a45', SN.tejaD][(i + f * 2) % 4]; g.fillRect(x, y + 1, 7, 14);
    g.fillStyle = 'rgba(255,230,200,0.22)'; g.fillRect(x, y + 1, 7, 3);
    g.fillStyle = 'rgba(60,20,10,0.25)'; g.fillRect(x, y + 13, 7, 2);
  }
}, { repetir: true });
/* la paja de los techos de las chozas: hebras en franjas */
export const texPaja = () => textura('sn-paja', 32, 32, (g, w, h) => {
  g.fillStyle = SN.pajaD; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { const x = (i * 7.3) % w, y = (i * 11.7) % h; g.fillStyle = [SN.paja, SN.pajaL, '#cfa95e'][i % 3]; g.fillRect(x, y, 1.5, 9); }
  g.fillStyle = 'rgba(80,60,30,0.25)'; g.fillRect(0, 15, w, 2); g.fillRect(0, 31, w, 1);
}, { repetir: true });

/* los materiales de mapa, en caché por kit (encendido: el vidrio que brilla desde dentro, de noche) */
const MATS = new WeakMap();
function cache(K, clave, f) { let m = MATS.get(K); if (!m) MATS.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
export const matVidrio = (K, { encendido = false, tira = false } = {}) => cache(K, 'vidrio' + encendido + tira, () => {
  const t = tira ? texVidrioTira() : texVidrio();
  return encendido ? K.matMapa(t, { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.72 }) : K.matMapa(t);
});
export const matTeja = K => cache(K, 'teja', () => K.matMapa(texTeja()));
export const matPaja = K => cache(K, 'paja', () => K.matMapa(texPaja()));

/* ---------- las piezas de la arquitectura ---------- */
/* UNA LÁMINA CON VANOS: el cerramiento de hierro del templo, un tramo tras otro con su vano de arco de medio punto (o
   rectangular). L, h: el largo y el alto; n: los tramos; abre: el ancho del vano sobre el tramo; base y techo: lo macizo
   abajo y arriba (fracción del alto). Centrada en el origen, en el plano xy, con su espesor prof en z. */
export function laminaVanos(L, h, n, { arco = true, prof = 0.03, abre = 0.72, base = 0.1, techo = 0.08 } = {}) {
  const s = new THREE.Shape(); s.moveTo(-L / 2, -h / 2); s.lineTo(L / 2, -h / 2); s.lineTo(L / 2, h / 2); s.lineTo(-L / 2, h / 2); s.closePath();
  const paso = L / n, aw = paso * abre, y0 = -h / 2 + h * base, y1 = h / 2 - h * techo;
  for (let i = 0; i < n; i++) {
    const cx = -L / 2 + paso * (i + 0.5), hp = new THREE.Path();
    if (arco) { const ys = y1 - aw / 2; hp.moveTo(cx - aw / 2, y0); hp.lineTo(cx + aw / 2, y0); hp.lineTo(cx + aw / 2, ys); hp.absarc(cx, ys, aw / 2, 0, Math.PI, false); hp.lineTo(cx - aw / 2, y0); }
    else { hp.moveTo(cx - aw / 2, y0); hp.lineTo(cx + aw / 2, y0); hp.lineTo(cx + aw / 2, y1); hp.lineTo(cx - aw / 2, y1); hp.closePath(); }
    s.holes.push(hp);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -prof / 2); return propia(g);
}
/* LA CENEFA CALADA que cuelga del alero: una banda con el borde de abajo en festones y una fila de ojos redondos y rombos.
   L, h: largo y alto; n: los festones. Centrada en el origen; su borde de arriba queda en y = h/2. */
export function cenefa(L, h, n, { prof = 0.014 } = {}) {
  const s = new THREE.Shape(), paso = L / n, rf = paso / 2, yb = -h / 2 + rf * 0.9;
  s.moveTo(-L / 2, h / 2); s.lineTo(-L / 2, yb);
  for (let i = 0; i < n; i++) { const xc = -L / 2 + paso * (i + 0.5); s.absarc(xc, yb, rf, Math.PI, 0, false); }
  s.lineTo(L / 2, h / 2); s.closePath();
  const ro = Math.min(paso * 0.22, h * 0.16);
  for (let i = 0; i < n; i++) {
    const xc = -L / 2 + paso * (i + 0.5), ojo = new THREE.Path(); ojo.absarc(xc, yb + rf * 0.1, ro, 0, Math.PI * 2, true); s.holes.push(ojo);
    if (i < n - 1) { const xr = xc + paso / 2, yr = h / 2 - h * 0.28, r = Math.min(paso * 0.16, h * 0.13), q = new THREE.Path(); q.moveTo(xr, yr - r); q.lineTo(xr + r, yr); q.lineTo(xr, yr + r); q.lineTo(xr - r, yr); q.closePath(); s.holes.push(q); }
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -prof / 2); return propia(g);
}
/* EL TECHO A CUATRO AGUAS: base W × D en y = 0, cumbrera a lo largo del lado largo a la altura H. Con uv en coordenadas del
   mundo (las hiladas de la teja corren paralelas a cada alero) y su cara de abajo. → BufferGeometry propia */
export function geoAguas(W, D, H, tam = TEJA) {
  const largoX = W >= D, A = largoX ? W : D, B = largoX ? D : W;
  const ha = A / 2, hb = B / 2, rr = Math.max(0, A - B) / 2, L = Math.hypot(hb, H), Lh = Math.hypot(ha - rr, H);
  const pos = [], uv = [];
  const tri = (p, q) => { for (const v of p) pos.push(...v); for (const v of q) uv.push(...v); };
  // los faldones largos (+b y −b) y los copetes (+a y −a), en el marco (a, y, b)
  tri([[-ha, 0, hb], [ha, 0, hb], [rr, H, 0]], [[-ha / tam, 0], [ha / tam, 0], [rr / tam, L / tam]]);
  tri([[-ha, 0, hb], [rr, H, 0], [-rr, H, 0]], [[-ha / tam, 0], [rr / tam, L / tam], [-rr / tam, L / tam]]);
  tri([[ha, 0, -hb], [-ha, 0, -hb], [-rr, H, 0]], [[ha / tam, 0], [-ha / tam, 0], [-rr / tam, L / tam]]);
  tri([[ha, 0, -hb], [-rr, H, 0], [rr, H, 0]], [[ha / tam, 0], [-rr / tam, L / tam], [rr / tam, L / tam]]);
  tri([[ha, 0, hb], [ha, 0, -hb], [rr, H, 0]], [[hb / tam, 0], [-hb / tam, 0], [0, Lh / tam]]);
  tri([[-ha, 0, -hb], [-ha, 0, hb], [-rr, H, 0]], [[hb / tam, 0], [-hb / tam, 0], [0, Lh / tam]]);
  tri([[-ha, 0, -hb], [ha, 0, -hb], [ha, 0, hb]], [[0, 0], [0, 0], [0, 0]]);
  tri([[-ha, 0, -hb], [ha, 0, hb], [-ha, 0, hb]], [[0, 0], [0, 0], [0, 0]]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (!largoX) g.rotateY(Math.PI / 2);
  g.computeVertexNormals(); return propia(g);
}
/* el techo entero: los faldones de teja (o de paja) y el canto del alero alrededor */
export function techoAguas(K, W, D, H, { material = 'teja', canto = SN.tejaS, gr = 0.004 } = {}) {
  const g = new THREE.Group();
  g.add(K.malla(geoAguas(W, D, H), material === 'paja' ? matPaja(K) : matTeja(K), O(gr)));
  for (const s of [-1, 1]) {
    pon(g, K.malla(K.caja(r2(W + 0.02), 0.035, 0.03), canto, O(0.002)), 0, -0.012, s * D / 2);
    pon(g, K.malla(K.caja(0.03, 0.035, r2(D + 0.02)), canto, O(0.002)), s * W / 2, -0.012, 0);
  }
  return g;
}

/* ---------- el suelo ---------- */
/* el suelo de la hoja con su losa: 'laterita' (la tierra roja casi pelada), 'pasto' (seco) o 'arena' (los senderos); en
   baldosas. matas: pasto en matas sueltas por baldosa cuadrada (la tierra roja casi pelada lleva pocas). */
export function suelo(K, w, d, x = 0, z = 0, { tipo = 'laterita', semilla = 1, matas: nm = 0.6 } = {}) {
  const g = new THREE.Group(), T = tipo === 'pasto' ? TONOS_PASTO : tipo === 'arena' ? TONOS_ARENA : TONOS_LATERITA;
  const geo = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w * 2)), Math.max(1, Math.ceil(d * 2))).toNonIndexed(); geo.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 3) {
    const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
    c.set(T[Math.floor(h3(Math.floor(px * 2), Math.floor(pz * 2), semilla) * T.length)]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, 0, z); g.add(top);
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(w, y1 - y0, d), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(-0.07, -0.006, tipo === 'pasto' ? '#98a85c' : SN.lateritaD); capa(-0.22, -0.07, SN.corte1); capa(-0.34, -0.22, SN.corte2);
  if (nm > 0) g.add(matas(K, w, d, x, z, { n: Math.round(w * d * nm), semilla }));
  return g;
}
/* el pasto seco en matas: conitos verdes amarillentos, instanciados (no cuestan llamadas) */
export function matas(K, w, d, x = 0, z = 0, { n = 20, semilla = 1, libre = null } = {}) {
  const g = new THREE.Group(), o = new THREE.Object3D(), geo = K.cono(0.045, 0.11, 5);
  [SN.pasto, SN.pastoD, SN.pastoL].forEach((cc, t) => {
    const k = Math.ceil(n / 3), im = K.instancias(geo, cc, k * 3, { sinTinta: true, sombra: false });
    let m = 0;
    for (let i = 0; i < k; i++) {
      const px = x + (h3(semilla, i, t) - 0.5) * w * 0.96, pz = z + (h3(semilla + 3, i, t) - 0.5) * d * 0.96;
      if (libre && !libre(px, pz)) continue;
      for (let j = 0; j < 3; j++) { o.position.set(px + (j - 1) * 0.035, 0.05, pz + (j % 2) * 0.03); o.rotation.set((j - 1) * 0.35, 0, (j % 2 - 0.5) * 0.4); o.scale.setScalar(0.7 + h3(i, j, t) * 0.6); o.updateMatrix(); im.setMatrixAt(m++, o.matrix); }
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}

/* ---------- EL ÁRBOL ----------
   arbol(K, especie, edad, { semilla, escala, flor, protector }) → Group con userData { especie, edad, alto, copa }.
   especie: 'chhatim' (Alstonia scholaris: la copa en pisos, como una pagoda, por sus ramas en verticilo; el árbol del
   asiento de Debendranath), 'mango' (la cúpula densa y oscura; los brotes nuevos salen cobrizos), 'sal' (Shorea robusta:
   tronco recto y alto, copa ovalada más clara) o 'tal' (la palmera palmira de Birbhum, alta y sola).
   edad: 'reto' (el retoño recién plantado, con su cesto protector de bambú), 'joven' o 'grande'. En el juego se plantan
   retoños y crecen: las tres edades cambian la silueta (la vara del 8 % por etapa). flor: las flores de su estación (el
   chhatim en otoño, el sal y el mango en primavera). */
export const EDADES = ['reto', 'joven', 'grande'];
const ALTO = { chhatim: [0.42, 1.5, 3.4], mango: [0.36, 1.1, 2.4], sal: [0.44, 1.6, 3.3], tal: [0.34, 1.2, 3.7] };
export function arbol(K, especie = 'chhatim', edad = 'grande', { semilla = 1, escala = 1, flor = false, protector = edad === 'reto' } = {}) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 7), e = EDADES.indexOf(edad) < 0 ? 2 : EDADES.indexOf(edad);
  const s = escala, gr = [0.0025, 0.004, 0.006][e];
  const bola = (x, y, z, rx, ry, rz, c) => { const m = K.malla(K.esfera(1, 0.55), c, O(gr)); m.scale.set(rx * s, ry * s, rz * s); m.position.set(x * s, y * s, z * s); g.add(m); return m; };
  const palo = (h, r0, r1, c, y0 = 0, lados = 7) => pon(g, K.malla(K.cilindro(r2(r1 * s), r2(r0 * s), r2(h * s), lados), c, O(gr * 0.7)), 0, (y0 + h / 2) * s, 0);
  const rama = (y, a, largo, grueso, c, sube = 0.25) => { const m = K.malla(K.cilindro(r2(grueso * 0.6 * s), r2(grueso * s), r2(largo * s), 5), c, O(gr * 0.6)); m.position.set(Math.cos(a) * largo * 0.5 * s, (y + Math.sin(sube) * largo * 0.5) * s, Math.sin(a) * largo * 0.5 * s); m.rotation.set(0, -a, Math.PI / 2 - sube); g.add(m); };
  const flores = [];
  if (especie === 'chhatim') {
    // la copa en pisos: cada piso, un verticilo de ramas y su plato de hojas (un disco aplastado y tres lóbulos alrededor)
    const P = [
      [[0.18, 0.07], [[0.24, 0.13], [0.36, 0.08]]],
      [[1.05, 0.06], [[0.55, 0.42], [0.85, 0.36], [1.12, 0.27], [1.36, 0.15]]],
      [[2.6, 0.12], [[1.2, 1.0], [1.78, 0.9], [2.34, 0.74], [2.86, 0.54], [3.28, 0.3]]],
    ][e];
    const [[htr, rtr], pisos] = P;
    palo(htr + 0.12, rtr, rtr * 0.55, SN.troncoCh, 0, 7);
    if (e === 2) palo(0.1, rtr * 1.5, rtr, SN.troncoChD, 0, 7);   // el pie ancho
    const tonos = [SN.chhatimD, SN.chhatim, SN.chhatimL, '#6a9a54', '#79a85e'];
    pisos.forEach(([y, rr], k) => {
      const c = tonos[Math.min(tonos.length - 1, k + (e === 2 ? 0 : 1))], a0 = r(k) * 6.28;
      if (e > 0) for (let i = 0; i < 5; i++) rama(y - 0.06 * (e + 1), a0 + i * 1.257, rr * 0.75, 0.025 + e * 0.012, SN.troncoChD, 0.18);
      bola(0, y, 0, rr, rr * 0.13 + 0.03, rr, c);
      const nl = e === 2 ? 5 : 3;
      for (let i = 0; i < nl; i++) { const a = a0 + i * 6.283 / nl + 0.4, d = rr * 0.62; bola(Math.cos(a) * d, y + 0.02 * (e + 1), Math.sin(a) * d, rr * 0.46, rr * 0.11 + 0.025, rr * 0.46, k % 2 ? tonos[Math.max(0, k - 1 + (e === 2 ? 0 : 1))] : c); }
      if (flor) for (let i = 0; i < 6; i++) { const a = a0 + i * 1.05; flores.push([Math.cos(a) * rr * 0.6, y + rr * 0.2 + 0.03, Math.sin(a) * rr * 0.6]); }
    });
  } else if (especie === 'mango') {
    const T = [[0.16, 0.025], [0.55, 0.06], [0.75, 0.12]][e];
    palo(T[0] + 0.1, T[1], T[1] * 0.7, SN.troncoMa, 0, 7);
    if (e === 2) { rama(0.7, r(1) * 6.28, 0.6, 0.06, SN.troncoMaD, 0.8); rama(0.72, r(1) * 6.28 + 2.4, 0.55, 0.055, SN.troncoMaD, 0.8); rama(0.7, r(1) * 6.28 + 4.3, 0.5, 0.05, SN.troncoMaD, 0.8); }
    if (e === 0) { [[0, 0.3, 0, 0.11, SN.mango], [0.05, 0.36, 0.03, 0.07, SN.mangoNuevo], [-0.05, 0.34, -0.02, 0.07, SN.mangoL]].forEach(([x, y, z, rr, c]) => bola(x, y, z, rr, rr * 0.75, rr, c)); }
    else {
      const k = e === 1 ? 0.45 : 1, y0 = e === 1 ? 0.78 : 1.55;
      [[0, 0, 0, 1.05, 0.72, SN.mango], [0.52, -0.12, 0.3, 0.6, 0.55, SN.mangoD], [-0.5, -0.1, -0.32, 0.62, 0.55, SN.mangoD], [0.3, -0.05, -0.55, 0.55, 0.5, SN.mango], [-0.32, 0, 0.55, 0.58, 0.5, SN.mangoL], [0.1, 0.42, 0.06, 0.6, 0.45, SN.mangoL], [0.25, 0.55, 0.3, 0.3, 0.25, SN.mangoNuevo]]
        .forEach(([x, y, z, rr, sy, c], i) => bola(x * k, y0 + y * k, z * k, rr * k * (0.92 + r(i) * 0.16), rr * sy * k * 1.15, rr * k * (0.92 + r(i + 5) * 0.16), c));
      if (flor) for (let i = 0; i < 10; i++) { const a = i * 2.39 + r(i), d = 0.75 * k; flores.push([Math.cos(a) * d, y0 + (0.25 + r(i + 9) * 0.4) * k, Math.sin(a) * d]); }
    }
  } else if (especie === 'sal') {
    const T = [[0.3, 0.02], [0.95, 0.045], [2.0, 0.09]][e];
    palo(T[0] + 0.15, T[1], T[1] * 0.6, SN.troncoSa, 0, 7);
    if (e === 0) { bola(0, 0.36, 0, 0.09, 0.12, 0.09, SN.sal); bola(0.04, 0.3, 0.02, 0.06, 0.07, 0.06, SN.salL); }
    else {
      const k = e === 1 ? 0.48 : 1, y0 = e === 1 ? 0.75 : 1.7;
      [[0, 0, 0, 0.55, 0.42, SN.salD], [0.05, 0.5, 0.02, 0.52, 0.45, SN.sal], [-0.04, 0.98, -0.03, 0.42, 0.4, SN.salL], [0.02, 1.38, 0.02, 0.26, 0.3, '#9cc068'], [0.32, 0.3, 0.12, 0.3, 0.3, SN.sal], [-0.28, 0.6, -0.15, 0.3, 0.32, SN.salL]]
        .forEach(([x, y, z, rr, sy, c], i) => bola(x * k * 1.4, y0 + y * k * 0.85, z * k * 1.4, rr * k * (1.2 + r(i) * 0.2), rr * k * sy * 1.7, rr * k * (1.2 + r(i + 3) * 0.2), c));
      if (flor) for (let i = 0; i < 9; i++) { const a = i * 2.39, d = 0.45 * k; flores.push([Math.cos(a) * d, y0 + (0.2 + r(i + 4) * 1.1) * k, Math.sin(a) * d]); }
    }
  } else {   // la palmera tal
    const H = [0.05, 0.75, 3.05][e];
    if (e > 0) { palo(H, [0, 0.06, 0.1][e], [0, 0.045, 0.07][e], SN.troncoTa, 0, 7); if (e === 2) bola(0, H * 0.35, 0, 0.1, 0.35, 0.1, SN.troncoTaD); }
    const k = [0.35, 0.6, 1][e], n = [5, 9, 14][e];
    bola(0, H + 0.04, 0, 0.12 * k + 0.03, 0.12 * k + 0.03, 0.12 * k + 0.03, SN.talD);
    for (let i = 0; i < n; i++) {   // los abanicos: discos finos inclinados hacia afuera
      const a = i * 2.399 + r(i), inc = 0.35 + r(i + 20) * 0.6, d = 0.3 * k;
      const ab = K.malla(K.cilindro(0.3 * k * s, 0.3 * k * s, 0.012, 9, 1), i % 3 ? SN.tal : SN.talL, O(gr * 0.7));
      ab.position.set(Math.cos(a) * d * s, (H + 0.08 + Math.cos(inc) * 0.12 * k) * s, Math.sin(a) * d * s);
      ab.rotation.set(0, -a, 0); ab.rotateZ(-(Math.PI / 2 - inc)); g.add(ab);
    }
    if (e === 2) for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.3, m = K.malla(K.cono(0.12, 0.42, 5), SN.talSeca, O(0.003)); m.position.set(Math.cos(a) * 0.14, H - 0.15, Math.sin(a) * 0.14); m.rotation.set(Math.PI + Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); g.add(m); }
  }
  if (flores.length) {
    const fc = especie === 'chhatim' ? SN.chhatimFlor : especie === 'sal' ? SN.salFlor : '#f0d77a';
    const im = K.instancias(K.esfera(0.05, 0.35), fc, flores.length, { sinTinta: true }), o = new THREE.Object3D();
    flores.forEach(([x, y, z], i) => { o.position.set(x * s, y * s, z * s); o.scale.setScalar(0.8 + r(i + 30) * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.instanceMatrix.needsUpdate = true; g.add(im);
  }
  if (protector) g.add(cesto(K));
  g.rotation.y = r(9) * 6.28;
  g.userData = { especie, edad, alto: ALTO[especie][e] * s, copa: [0.15, 0.5, 1.05][e] * s };
  return g;
}
/* el cesto protector del retoño: estacas de bambú partido y dos aros, como los que se ponen a los árboles recién plantados
   (las cabras se los comen), sobre su taza de tierra removida */
export function cesto(K, { r = 0.13, h = 0.42 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(r * 1.5, r * 1.75, 0.03, 12), SN.lateritaS, O(0.002)), 0, 0.015, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pon(g, K.malla(K.cilindro(0.008, 0.01, h, 4), i % 2 ? SN.bambu : SN.bambuD, { sinTinta: true }), Math.cos(a) * r, h / 2, Math.sin(a) * r); }
  for (const y of [h * 0.35, h * 0.9]) { const t = K.malla(K.toro(r, 0.008, Math.PI * 2, 0.4), SN.bambuD, { sinTinta: true }); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); }
  return g;
}

/* ---------- la gente de Santiniketan ----------
   gente(K, x, z, giro, { tipo, semilla, pose, e }) → el objeto de la persona (con userData.persona, para animarla). El giro
   0 mira a +z. Los tipos:
   'nino' (kurta de algodón blanco o amarillo basanti y dhoti), 'nina' (sari con el extremo sobre el hombro, trenza),
   'maestro' (dhoti y kurta blancos con el chal ocre), 'maestra' (sari blanco de borde rojo), 'tagore' (la túnica larga
   oscura, la barba y la melena blancas), 'aldeano' (el santal: el paño corto y el turbante bajo), 'aldeana' (el sari de
   color, el pelo recogido) y 'baul' (el cantor errante: la túnica azafrán y el moño). */
const KURTAS = [SN.khadi, SN.basanti, SN.khadi, '#efe2bc', SN.basanti, '#e8eef0'];
const SARIS = [SN.basanti, SN.rojoSari, SN.khadi, SN.verdeSari, SN.azafran, SN.rosaSari];
export function opcionesGente(tipo, s = 0) {
  const piel = 1 + Math.floor(h3(s, 2) * 2.99);
  if (tipo === 'nino') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: KURTAS[s % KURTAS.length], pantalon: SN.khadi, zapato: '#8a6a52', piel, pelo: s % 3 ? 'corto' : 'revuelto', colorPelo: SN.pelo };
  if (tipo === 'nina') { const c = SARIS[s % SARIS.length]; return { edad: 'nino', ropa: 'falda', colorRopa: c, chal: c === SN.khadi ? SN.rojoSari : SARIS[(s + 2) % SARIS.length], piel, pelo: 'trenza', colorPelo: SN.pelo }; }
  if (tipo === 'maestro') return { ropa: 'tunica', colorRopa: SN.khadi, orla: '#d8cfb8', chal: SN.ocre, zapato: '#6e5137', piel: Math.max(1, piel - 1), pelo: 'corto', colorPelo: s % 2 ? '#2a2420' : '#5a5650', barba: s % 2 ? false : '#3a3430' };
  if (tipo === 'maestra') return { ropa: 'falda', colorRopa: SN.khadi, chal: SN.rojoSari, piel, pelo: 'moño', colorPelo: SN.pelo };
  if (tipo === 'tagore') return { ropa: 'tunica', colorRopa: '#5a3a2c', orla: '#3e2a20', chal: '#7a5440', zapato: '#3a2a20', piel: 1, pelo: 'melena', colorPelo: SN.canas, barba: SN.canas };
  if (tipo === 'aldeano') return { ropa: 'corta', sinFlecos: true, torsoDesnudo: s % 2 === 0, colorRopa: SN.khadi, pantalon: s % 2 ? SN.khadi : '#d9cdb0', piel: 3, pelo: 'corto', colorPelo: SN.pelo, turbante: s % 3 === 0 ? '#e8e0cc' : null };
  if (tipo === 'aldeana') return { ropa: 'falda', colorRopa: SARIS[(s + 1) % SARIS.length], chal: SARIS[(s + 3) % SARIS.length], piel: 3, pelo: 'moño', colorPelo: SN.pelo };
  if (tipo === 'baul') return { ropa: 'tunica', colorRopa: SN.azafran, orla: '#b8661e', chal: '#c4561e', piel: 2, pelo: 'moño', colorPelo: SN.pelo, barba: SN.pelo };
  return {};
}
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'nino', semilla = 0, pose = 'quieto', e = {}, ...resto } = op;
  const p = crearPersona(K, { ...opcionesGente(tipo, semilla), ...resto });
  p.anim(0, { pose, instantaneo: true, ...e });
  p.obj.position.set(x, 0, z); p.obj.rotation.y = rot;
  p.obj.userData.persona = p; p.obj.userData.pose = pose; p.obj.userData.e = e;
  return p.obj;
}
/* el giro para que alguien en (x, z) mire hacia (hx, hz) */
export const mirar = (x, z, hx, hz) => Math.atan2(hx - x, hz - z);

/* la estera (el asana de cada niño en el corro): una esterilla de palma tejida, w × d */
export function estera(K, { w = 0.3, d = 0.24, color = SN.estera } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, 0.012, d), color, O(0.0015)), 0, 0.006, 0);
  for (let i = 1; i < 4; i++) pon(g, K.malla(K.caja(w * 0.98, 0.013, 0.008), SN.esteraD, { sinTinta: true }), 0, 0.007, -d / 2 + i * d / 4);
  return g;
}
/* LA CLASE SENTADA: el maestro sentado en su asiento bajo, de frente, y los niños en el suelo en medio círculo, mirándolo,
   cada uno en su estera. El maestro queda en (x, z) y mira hacia giro (0: a +z); n niños; r, el radio del corro.
   → Group (la gente se anima con animarTodo) */
export function corro(K, x, z, { n = 8, r = 0.62, giro = 0, semilla = 1, maestro = 'maestro', esteras = true, abre = 0.62 } = {}) {
  const g = new THREE.Group(), cz = r * 0.95;
  if (maestro) {
    pon(g, K.malla(K.caja(0.34, 0.1, 0.28), SN.marmolD, O(0.002)), 0, 0.05, -0.02);
    g.add(gente(K, 0, -0.02, 0, { tipo: maestro, semilla: semilla + 3, pose: 'narrarSentada', e: { asiento: 0.1 } }));
  }
  for (let i = 0; i < n; i++) {
    // de un costado al otro del corro, sin pasar por el maestro (abre: el hueco que queda a su lado, en medias vueltas)
    const f = n > 1 ? i / (n - 1) : 0.5, ang = Math.PI * (abre * 0.5) + f * Math.PI * (2 - abre);
    const px = Math.sin(ang) * r * (1 + (h3(semilla, i) - 0.5) * 0.12), pz = cz - Math.cos(ang) * r * (1 + (h3(i, semilla) - 0.5) * 0.12);
    if (esteras) pon(g, estera(K, { color: i % 3 ? SN.estera : '#cdb06e' }), px, 0, pz, mirar(px, pz, 0, 0));
    const tipo = (i + semilla) % 3 === 1 ? 'nina' : 'nino', pose = (i * 5 + semilla) % 7 === 3 ? 'palmasSentada' : 'suelo';
    g.add(gente(K, px, pz, mirar(px, pz, 0, cz * 0.35), { tipo, semilla: semilla * 11 + i, pose }));
  }
  g.position.set(x, 0, z); g.rotation.y = giro;
  return g;
}
/* la lamparita de barro (el pradip) con su llama, que tiembla (userData.vivo); encendida: brilla */
export function lamparita(K, { semilla = 0 } = {}) {
  const g = new THREE.Group();
  const p = K.malla(K.cilindro(0.032, 0.022, 0.02, 8), SN.ladrillo, { grosor: 0.0012 }); p.position.y = 0.01; g.add(p);
  const llama = K.malla(K.cono(0.012, 0.04, 5), SN.luz, { sinTinta: true, emissive: '#ffb040', emissiveIntensity: 1.4 }); llama.position.y = 0.04; g.add(llama);
  llama.userData.vivo = true; g.userData.vivo = true;
  llama.userData.animar = t => { const f = 0.85 + Math.sin(t * 11 + semilla * 3) * 0.1 + Math.sin(t * 17 + semilla) * 0.06; llama.scale.set(1, f, 1); };
  return g;
}
