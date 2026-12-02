/* ============================================================
   angicos/comun
   Lo que comparten las piezas de Angicos (época id 13, la posguerra: la alfabetización, la tele y la máquina de enseñar,
   vista desde el sertón del Rio Grande do Norte en el verano de 1963, las 40 horas de Paulo Freire; docs/era13-plan.md).
   Aquí viven: la paleta del sertón (la tierra clara y el polvo, la cal blanca, la teja de barro, las puertas y los zócalos
   de colores, el verde gris de la caatinga, el cielo del atardecer), sus texturas (la teja colonial, el piso de ladrillo,
   LA FICHA proyectada con su dibujo y su palabra, la pizarra de las familias silábicas), LA CASA DEL PUEBLO NORDESTINO
   paramétrica (fachada plana encalada o pintada, puerta y ventanas de madera de color, zócalo, techo de teja con su alero
   o con platibanda, y de noche la ventana abierta con luz), la Matriz de São José y el Pico do Cabugi de telón, las plantas
   de la caatinga (mandacaru, xique-xique, juazeiro, algaroba, carnaúba y el matorral), los muebles del círculo (el banco,
   la silla, el tamborete, la mesa, el proyector de diapositivas con su batería, el farol de queroseno, la pizarra, el pote
   de barro) y LA GENTE de 1963: campesinos y campesinas, lavanderas, albañiles, vaqueros con su sombrero de cuero, los
   jóvenes universitarios que coordinaban los círculos, la gente mayor y los niños.
   ESCALA: 1 = una baldosa; una persona mide ~1,0. El frente de cada pieza mira a +z y el costado visible a +x.
   Reutiliza de conwy/comun.js (que reexporta santiniketan y exposicion): pon, caja, propia, textura, fundir, h3, r2, O,
   matRep, memoGeo, celosia, animarTodo, conSuelo, mirar, cinta, geoDosAguas y geoHastial; la gente sale de crearPersona.
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, celosia, animarTodo, conSuelo, mirar, cinta, geoDosAguas, geoHastial } from '../conwy/comun.js';
import { crearPersona } from '../actores.js';

export { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, celosia, animarTodo, conSuelo, mirar, cinta, geoDosAguas, geoHastial };

/* LA PALETA DEL SERTÓN. La tierra es clara y cálida (arena rosada y polvo, nunca café de fondo); la cal es blanca con su
   sombra apenas azulada; la teja es de barro anaranjado; las puertas, las ventanas y los zócalos van de colores (azul añil,
   verde, rojo óxido, amarillo); la caatinga de la seca es gris plateada y la del invierno, verde; el mandacaru es verde
   azulado. La ropa de 1963 es de algodón claro: blancos, cremas, celestes, el caqui del brim y los estampados de las
   mujeres; el cuero del vaquero es leonado. */
export const AN = {
  // la tierra y el polvo
  tierra: '#e2c9a0', tierraL: '#ead6b2', tierraD: '#cdb084', tierraS: '#b39268', polvo: '#efe0c4', calle: '#d9bf94',
  roca: '#b9b0a2', rocaL: '#cfc7ba', rocaD: '#9c9385', rocaS: '#80776b',
  // la cal y los colores de las casas
  cal: '#f3efe6', calD: '#e2dccf', calS: '#cfc8b9', rosa: '#efc9b8', celeste: '#bcd6e2', amarillo: '#f0d58a', verdeAgua: '#bfdcc8', lila: '#d8c6dc',
  anil: '#3f63a3', anilD: '#2f4c80', verde: '#3f7a5a', verdeD: '#2f5e45', oxido: '#a6463a', oxidoD: '#7f342b', ocre: '#d9a441', ocreD: '#b08030',
  madera: '#8a6446', maderaL: '#a67c58', maderaD: '#654832', maderaS: '#4a3524',
  // la teja de barro y el ladrillo
  teja: '#c46a40', tejaL: '#d8865a', tejaD: '#a3532f', tejaS: '#7e3f24', ladrillo: '#c0714e', ladrilloD: '#9c5638',
  // la caatinga
  caat: '#a8a48c', caatL: '#bdb9a2', caatD: '#8c8873', caatV: '#8fae67', caatVL: '#a6c27a', caatVD: '#6f9050',
  manda: '#5e8f7c', mandaL: '#77a592', mandaD: '#467262', xique: '#7f9f8a', juaz: '#4f7d48', juazL: '#679758', juazD: '#3b6136',
  alga: '#93b56f', algaL: '#a9c784', tronco: '#7a6650', troncoD: '#5c4a38', carna: '#93ab8c', carnaD: '#6f8a6c',
  // el cielo y la luz
  cieloDia: '#f4d6a6', luzCalida: '#ffcf86', luzFicha: '#fff1cf', noche: '#2a3150',
  // los metales y el proyector
  metal: '#6c7468', metalL: '#8a9285', metalD: '#4c5249', negro: '#26262a', vidrio: '#9bb6c2',
  // la ropa de 1963
  algodon: '#efe9dc', crema: '#e6dac0', brim: '#b9a37a', brimD: '#8e7a56', caqui: '#a89468', azulClaro: '#a9c3d8', grisPan: '#5d6068',
  palha: '#d8bf86', palhaD: '#b89c62', cuero: '#9a6a3c', cueroL: '#b7834f', cueroD: '#6e4a29', marino: '#2f3a55',
};
export const TONOS_TIERRA = ['#e2c9a0', '#dcc297', '#e7d0aa', '#d8bd91', '#e4cca4', '#ddc59b'];
export const TONOS_CALLE = ['#d9bf94', '#d3b88c', '#dec59c', '#cfb386'];
export const TONOS_PLAZA = ['#e8dcc6', '#e2d5bd', '#ece2ce', '#dccfb5'];
const ESTAMPADOS = ['#c95f4f', '#5f86b8', '#d9a441', '#7aa06a', '#b0679a', '#e08a5a', '#6aa0a8'];

/* ---------- las texturas ---------- */
/* LA TEJA COLONIAL (capa y canal): columnas de tejas que bajan por el faldón, una cóncava y otra convexa, con el solape de
   cada hilada. En geoDosAguas la u corre a lo largo de la cumbrera y la v baja por el faldón: un tramo de textura mide
   TEJA_TAM en el mundo (dos tejas de ancho). */
export const TEJA_TAM = 0.15;
export const texTeja = () => textura('an-teja', 32, 32, (g, w, h) => {
  g.fillStyle = AN.tejaS; g.fillRect(0, 0, w, h);
  for (let c = 0; c < 2; c++) for (let f = 0; f < 2; f++) {
    const x = c * 16, y = f * 16, capa = c === 0;
    const gr = g.createLinearGradient(x, 0, x + 16, 0);
    gr.addColorStop(0, capa ? AN.tejaD : AN.tejaS); gr.addColorStop(0.5, capa ? AN.tejaL : AN.teja); gr.addColorStop(1, capa ? AN.tejaD : AN.tejaS);
    g.fillStyle = gr; g.fillRect(x + 0.5, y + 1, 15, 15);
    g.fillStyle = 'rgba(70,25,10,0.35)'; g.fillRect(x + 0.5, y + 14, 15, 2);
    g.fillStyle = 'rgba(255,225,190,0.18)'; g.fillRect(x + 4, y + 2, 4, 9);
  }
}, { repetir: true });
/* el piso de ladrillo de la sala: ladrillos cuadrados de barro, trabados, de tres tonos */
export const texLadrillo = () => textura('an-ladrillo', 64, 64, (g, w, h) => {
  g.fillStyle = '#8f5a40'; g.fillRect(0, 0, w, h);
  const T = [AN.ladrillo, '#b8684a', '#c97c58', AN.ladrilloD, '#bb7454'];
  for (let f = 0; f < 4; f++) for (let i = -1; i < 4; i++) {
    const x = i * 16 + (f % 2) * 8, y = f * 16;
    g.fillStyle = T[Math.floor(h3(i + 3, f, 7) * T.length)]; g.fillRect(x + 1, y + 1, 14, 14);
    g.fillStyle = 'rgba(255,230,200,0.12)'; g.fillRect(x + 1, y + 1, 14, 2);
  }
}, { repetir: true });

/* LA SÍLABA y LAS FAMILIAS. silabas('BELOTA') → ['BE', 'LO', 'TA'] (consonantes + vocales; una consonante suelta antes de
   otra consonante cierra la sílaba: «VOTO», «TIJOLO», «SAPATO»; alcanza para las palabras generadoras). familias: las
   series de cada sílaba con las cinco vocales (BA BE BI BO BU…), como en la ficha de descubrimiento de Freire. */
export function silabas(palabra) {
  const p = palabra.toUpperCase();
  return p.match(/[^AEIOUÁÉÍÓÚÂÊÔÃÕ]*[AEIOUÁÉÍÓÚÂÊÔÃÕ]+(?:[^AEIOUÁÉÍÓÚÂÊÔÃÕ](?![AEIOUÁÉÍÓÚÂÊÔÃÕ]))?/g) || [p];
}
export const familias = palabra => silabas(palabra).map(s => { const c = s.match(/^[^AEIOUÁÉÍÓÚÂÊÔÃÕ]*/)[0]; return ['A', 'E', 'I', 'O', 'U'].map(v => c + v); });

/* el dibujo de la belota (el adorno colgante de la orilla de la hamaca, como se repite que es en el habla del sertón):
   la hamaca tendida entre dos ganchos, su franja, la varanda de flecos y tres belotas colgando, la del medio grande */
function dibujoBelota(g, x0, y0, w, h) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const tinta = '#3a2414', rojo = '#a8341e', ocre = '#d9922e', cx = x0 + w / 2;
  const y1 = y0 + h * 0.22, flecha = h * 0.3, punto = f => [cx - w * 0.36 + w * 0.72 * f, y1 + flecha * (1 - Math.pow(2 * f - 1, 2))];
  // los dos ganchos y los cordeles
  g.strokeStyle = tinta; g.lineWidth = 6;
  for (const s of [-1, 1]) { const gx = cx + s * w * 0.48; g.beginPath(); g.arc(gx, y0 + 9, 7, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(gx, y0 + 16); g.lineTo(cx + s * w * 0.36, y1); g.stroke(); }
  // la tela de la hamaca: una banda gruesa con sus listas
  const curva = (dy, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(cx - w * 0.36, y1 + dy); g.quadraticCurveTo(cx, y1 + flecha * 2 + dy, cx + w * 0.36, y1 + dy); g.stroke(); };
  curva(0, 40, tinta); curva(0, 32, ocre); curva(-8, 6, rojo); curva(8, 6, rojo);
  // la varanda de flecos y las belotas
  for (let i = 0; i <= 18; i++) { const [x, y] = punto(i / 18); g.strokeStyle = tinta; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 18); g.lineTo(x, y + 36); g.stroke(); }
  for (const [f, r] of [[0.2, 11], [0.5, 19], [0.8, 11]]) {
    const [x, y] = punto(f), L = r * 1.6, yb = y + 30 + L + r;
    g.strokeStyle = tinta; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 18); g.lineTo(x, yb - r); g.stroke();
    g.fillStyle = rojo; g.beginPath(); g.arc(x, yb, r, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.stroke();
    g.strokeStyle = rojo; g.lineWidth = 4; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * r * 0.3, yb + r * 0.8); g.lineTo(x + k * r * 0.5, yb + r * 2.4); g.stroke(); }
  }
  g.restore();
}
/* LA FICHA PROYECTADA: el cuadro de luz cálida con su borde que se apaga, el dibujo arriba, la palabra grande y, debajo,
   la palabra partida en sílabas (BE-LO-TA). Para «belota» el dibujo es la hamaca con sus belotas; para otra palabra, solo
   el texto. Proporción 1,6 : 1. */
export const texFicha = (palabra = 'BELOTA') => textura('an-ficha-' + palabra, 800, 500, (g, w, h) => {
  const P = palabra.toUpperCase();
  const rg = g.createRadialGradient(w / 2, h * 0.48, 40, w / 2, h / 2, w * 0.62);
  rg.addColorStop(0, '#fff8e6'); rg.addColorStop(0.72, '#fbe6ba'); rg.addColorStop(1, '#e2b878');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(110,70,30,0.4)'; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
  const conDibujo = P === 'BELOTA', fuente = t => `900 ${t}px "Avenir Next", "Arial Black", Arial, sans-serif`;
  if (conDibujo) dibujoBelota(g, w * 0.14, 26, w * 0.72, h * 0.4);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#24170f';
  const yP = conDibujo ? h * 0.63 : h * 0.42; let tam = conDibujo ? 150 : 180;
  g.font = fuente(tam); const ancho = g.measureText(P).width; if (ancho > w * 0.9) { tam = Math.floor(tam * w * 0.9 / ancho); g.font = fuente(tam); }
  g.fillText(P, w / 2, yP);
  g.fillStyle = '#8e2c18'; g.font = fuente(conDibujo ? 92 : 110);
  g.fillText(silabas(P).join('-'), w / 2, conDibujo ? h * 0.865 : h * 0.76);
}, {});
/* LA PIZARRA DE LAS FAMILIAS: el negro de la pizarra con las series escritas en tiza (BA BE BI BO BU…) */
export const texFamilias = (palabra = 'BELOTA') => textura('an-familias-' + palabra, 256, 192, (g, w, h) => {
  g.fillStyle = '#2f3b33'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 30; i++) g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 30, 3);
  const F = familias(palabra); g.fillStyle = '#eeeadc'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${Math.floor(h / (F.length + 1.2))}px "Avenir Next", Arial, sans-serif`;
  F.forEach((fila, i) => g.fillText(fila.join(' '), w / 2, h * (i + 0.8) / (F.length + 0.6)));
});
/* la tira de palabras ya aprendidas que se clava en la pared (papel de embalar con la palabra en grande) */
export const texPalabra = p => textura('an-palabra-' + p, 128, 48, (g, w, h) => {
  g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b89c6a'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
  g.fillStyle = '#2d1f16'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 30px "Avenir Next", Arial, sans-serif'; g.fillText(p.toUpperCase(), w / 2, h / 2 + 1);
});

const MATS = new WeakMap();
function cache(K, clave, f) { let m = MATS.get(K); if (!m) MATS.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
export const matTeja = K => cache(K, 'teja', () => K.matMapa(texTeja()));
export const matLadrillo = K => cache(K, 'ladrillo', () => K.matMapa(texLadrillo()));
/* la ficha: encendida brilla sola (la luz es suya); apagada, es la cal de la pared con el dibujo apenas */
export const matFicha = (K, palabra = 'BELOTA', encendido = true) => cache(K, 'ficha' + palabra + encendido, () => {
  const t = texFicha(palabra);
  return encendido ? K.matMapa(t, { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.95 }) : K.matMapa(t, { color: '#cfc8b8' });
});
/* un rectángulo con textura (la ficha, la pizarra, una palabra), mirando a +z */
export function lamina(K, mat, w, h) { const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), mat); m.receiveShadow = true; return m; }
/* lo que brilla de noche (la ventana abierta, el globo del farol): un color emisivo sin sombra */
export const brillo = (K, color = AN.luzCalida, k = 0.9) => K.mat(color, { emissive: color, emissiveIntensity: k });

/* ---------- el techo de teja ---------- */
/* el techo a dos aguas de teja colonial: los faldones, la cumbrera de tejas y el canto del alero. Cumbrera a lo largo de x */
export function techoTeja(K, W, D, H, { gr = 0.003 } = {}) {
  const g = new THREE.Group();
  g.add(K.malla(geoDosAguas(W, D, H, TEJA_TAM), matTeja(K), O(gr)));
  const cum = K.malla(K.cilindro(0.035, 0.035, r2(W + 0.02), 8), AN.tejaD, O(0.0015)); cum.rotation.z = Math.PI / 2; cum.position.y = H + 0.005; g.add(cum);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(W + 0.01), 0.025, 0.03), AN.tejaS, O(0.0012)), 0, -0.006, s * D / 2);
  return g;
}

/* ---------- las puertas y las ventanas de madera ---------- */
/* LA PUERTA DE DOS HOJAS (mira a +z): el marco, las hojas de tablas de color; abierta: las hojas giradas hacia adentro y el
   vano oscuro (o encendido, con luz). */
export function puertaMadera(K, { w = 0.2, h = 0.36, color = AN.anil, abierta = false, luz = false } = {}) {
  const g = new THREE.Group(), oscuro = new THREE.Color(color).multiplyScalar(0.78).getHexString();
  pon(g, K.malla(K.caja(r2(w + 0.05), r2(h + 0.03), 0.02), AN.calD, O(0.001)), 0, (h + 0.03) / 2, -0.004);      // el marco
  if (abierta) {
    pon(g, K.malla(K.caja(w, h, 0.012), luz ? brillo(K, AN.luzCalida, 0.85) : K.mat('#3a2e26'), { sinTinta: true }), 0, h / 2, 0.004);
    for (const s of [-1, 1]) { const hoja = new THREE.Group(); hoja.position.set(s * w / 2, 0, 0.01); hoja.rotation.y = s * 1.25; g.add(hoja); pon(hoja, K.malla(K.caja(r2(w / 2), h, 0.018), color, O(0.001)), -s * w / 4, h / 2, 0); }
  } else {
    for (const s of [-1, 1]) {
      pon(g, K.malla(K.caja(r2(w / 2 - 0.004), h, 0.018), color, O(0.001)), s * w / 4, h / 2, 0.006);
      for (const y of [0.28, 0.7]) pon(g, K.malla(K.caja(r2(w / 2 - 0.04), r2(h * 0.28), 0.008), '#' + oscuro, { sinTinta: true }), s * w / 4, h * y, 0.016);
    }
  }
  pon(g, K.malla(K.caja(r2(w + 0.08), 0.03, 0.08), AN.calS, O(0.001)), 0, 0.012, 0.03);                         // la soleira
  return g;
}
/* LA VENTANA DE MADERA (mira a +z): dos postigos de tablas sin vidrio; abierta: los postigos abiertos hacia afuera y el vano
   oscuro o encendido (de noche, la luz del farol de adentro). */
export function ventanaMadera(K, { w = 0.17, h = 0.2, color = AN.anil, abierta = false, luz = false } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w + 0.04), r2(h + 0.04), 0.02), AN.calD, O(0.001)), 0, 0, -0.004);
  if (abierta) {
    pon(g, K.malla(K.caja(w, h, 0.012), luz ? brillo(K, AN.luzCalida, 0.9) : K.mat('#3a2e26'), { sinTinta: true }), 0, 0, 0.004);
    for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * w / 2, 0, 0.012); p.rotation.y = -s * 1.35; g.add(p); pon(p, K.malla(K.caja(r2(w / 2), h, 0.016), color, O(0.001)), s * w / 4, 0, 0); }
  } else for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(w / 2 - 0.004), h, 0.016), color, O(0.001)), s * w / 4, 0, 0.006);
  pon(g, K.malla(K.caja(r2(w + 0.06), 0.022, 0.05), AN.calS, O(0.001)), 0, -h / 2 - 0.02, 0.02);                  // el peitoril
  return g;
}

/* ---------- LA CASA DEL PUEBLO NORDESTINO ----------
   casa(K, op) → Group (el frente a +z, la base en y = 0). La casa baja de fachada plana, pegada a la calle: muros encalados o
   pintados, el zócalo (la barra) de otro color, la puerta de dos hojas y una o dos ventanas de madera, el techo de teja a
   dos aguas con la cumbrera paralela a la calle y el alero sobre la fachada (o la platibanda que esconde el techo, con su
   cornisa). op: w, d, h (el muro), muro (color), barra (color del zócalo), puerta (color de puerta y ventanas), ventanas
   (cuántas), lado (la puerta: −1, 0, 1), abierta (la puerta abierta), luz (de noche: los vanos abiertos con luz),
   platibanda, semilla. userData { alto, w, d, puerta: [x, z] (el umbral, en coordenadas de la casa) } */
export function casa(K, op = {}) {
  const { w = 1.0, d = 0.8, h = 0.62, muro = AN.cal, barra = AN.ocre, puerta: colP = AN.anil, ventanas = 2, lado = -1, abierta = false, luz = false, platibanda = false, semilla = 1, techoH = null } = op;
  const g = new THREE.Group(), H = techoH ?? d * 0.36;
  pon(g, K.malla(K.caja(w, h, d), muro, O(0.003)), 0, h / 2, 0);
  const hast = K.malla(geoHastial(w, d, H), muro, O(0.003)); hast.position.y = h; g.add(hast);
  pon(g, K.malla(K.caja(r2(w + 0.012), 0.1, r2(d + 0.012)), barra, O(0.0015)), 0, 0.05, 0);                         // la barra
  if (platibanda) {
    pon(g, K.malla(K.caja(r2(w + 0.02), 0.2, 0.06), muro, O(0.002)), 0, h + 0.1, d / 2 - 0.02);
    pon(g, K.malla(K.caja(r2(w + 0.05), 0.035, 0.09), barra, O(0.0015)), 0, h + 0.02, d / 2 - 0.01);                   // la cornisa
    pon(g, K.malla(K.caja(r2(w + 0.05), 0.03, 0.08), AN.calD, O(0.0012)), 0, h + 0.21, d / 2 - 0.02);
    const t = techoTeja(K, w - 0.02, d - 0.04, H * 0.9); t.position.y = h; g.add(t);
  } else {
    const t = techoTeja(K, w + 0.1, d + 0.16, H + 0.05); t.position.y = h - 0.03; g.add(t);
    pon(g, K.malla(K.caja(r2(w), 0.03, 0.04), AN.calD, O(0.001)), 0, h - 0.035, d / 2 + 0.02);                       // la cimalha bajo el alero
  }
  // la fachada: la puerta y las ventanas
  const n = ventanas + 1, paso = w / n, ip = lado < 0 ? 0 : lado > 0 ? n - 1 : Math.floor(n / 2);
  let px = 0;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + paso * (i + 0.5);
    if (i === ip) { const p = puertaMadera(K, { color: colP, abierta, luz }); p.position.set(x, 0, d / 2 + 0.004); g.add(p); px = x; }
    else { const v = ventanaMadera(K, { color: colP, abierta: luz || h3(semilla, i) > 0.55, luz }); v.position.set(x, 0.34, d / 2 + 0.006); g.add(v); }
  }
  // el costado visible (+x): una ventanita
  const v = ventanaMadera(K, { color: colP, w: 0.14, h: 0.17, abierta: luz, luz }); v.position.set(w / 2 + 0.006, 0.36, -d * 0.1); v.rotation.y = Math.PI / 2; g.add(v);
  g.userData = { alto: h + H + (platibanda ? 0.22 : 0.05), w, d, puerta: [px, d / 2 + 0.12] };
  return g;
}
/* colores de fachada para una hilera (muro, barra, puerta) */
export const FACHADAS = [
  [AN.cal, AN.anil, AN.anil], [AN.rosa, AN.oxido, AN.verde], [AN.celeste, AN.anilD, AN.oxido], [AN.amarillo, AN.oxidoD, AN.verdeD],
  [AN.cal, AN.ocre, AN.verde], [AN.verdeAgua, AN.verdeD, AN.oxido], [AN.lila, AN.anilD, AN.anil], [AN.cal, AN.oxido, AN.oxido],
];

/* ---------- LA MATRIZ DE SÃO JOSÉ (forma estimada) ----------
   La parroquia es de 1836 (Macêdo, UFRN, 2015) y está en la plaza José da Penha; su forma en 1963 no se pudo confirmar con
   fotos (por verificar). Se modela como una matriz del sertón: la nave encalada con techo de teja, la fachada con pilastras
   y cornisa de color, el frontón de volutas, la puerta mayor de arco con dos laterales, las ventanas del coro, UNA TORRE
   al centro con el campanario de arcos y el chapitel, la cruz; la sacristía baja al costado. El frente a +z.
   → Group con userData { alto } */
export function matriz(K, { trim = AN.ocre, luz = false } = {}) {
  const g = new THREE.Group(), W = 1.5, L = 2.5, hN = 1.15, zF = L / 2;
  pon(g, K.malla(K.caja(1.3, hN, L), AN.cal, O(0.004)), 0, hN / 2, 0);                                                  // la nave
  const t = techoTeja(K, L + 0.1, 1.46, 0.48); t.rotation.y = Math.PI / 2; t.position.y = hN - 0.02; g.add(t);
  const hs = K.malla(geoHastial(L, 1.3, 0.46), AN.cal, O(0.003)); hs.rotation.y = Math.PI / 2; hs.position.y = hN; g.add(hs);
  pon(g, K.malla(K.caja(1.32, 0.09, r2(L + 0.02)), trim, O(0.002)), 0, 0.045, 0);
  // la sacristía al costado visible
  pon(g, K.malla(K.caja(0.6, 0.62, 1.0), AN.cal, O(0.003)), 0.95, 0.31, -0.55);
  const ts = techoTeja(K, 1.08, 0.7, 0.2); ts.rotation.y = Math.PI / 2; ts.position.set(0.95, 0.6, -0.55); g.add(ts);
  for (const z of [-0.85, -0.25]) { const v = ventanaMadera(K, { w: 0.13, h: 0.18, color: AN.verdeD }); v.position.set(1.256, 0.36, z); v.rotation.y = Math.PI / 2; g.add(v); }
  for (const z of [0.25, 0.8]) { const v = ventanaMadera(K, { w: 0.14, h: 0.28, color: AN.verdeD }); v.position.set(0.656, 0.78, z); v.rotation.y = Math.PI / 2; g.add(v); }
  // LA FACHADA: el paño, las pilastras de las esquinas, la cornisa y el frontón de volutas
  const hF = 1.42, f = new THREE.Group(); f.position.z = zF; g.add(f);
  pon(f, K.malla(K.caja(W, hF, 0.16), AN.cal, O(0.004)), 0, hF / 2, 0);
  for (const s of [-1, 1]) pon(f, K.malla(K.caja(0.13, hF, 0.2), trim, O(0.002)), s * (W / 2 - 0.05), hF / 2, 0.01);
  pon(f, K.malla(K.caja(r2(W + 0.1), 0.07, 0.24), trim, O(0.002)), 0, hF + 0.02, 0.01);
  pon(f, K.malla(K.caja(r2(W + 0.04), 0.06, 0.2), trim, O(0.002)), 0, 0.03, 0.01);
  const fr = new THREE.Shape(); fr.moveTo(-W / 2, 0); fr.lineTo(-W / 2 + 0.12, 0.08); fr.bezierCurveTo(-W / 2 + 0.25, 0.08, -0.45, 0.22, -0.32, 0.3); fr.lineTo(-0.26, 0.42); fr.lineTo(0.26, 0.42); fr.lineTo(0.32, 0.3); fr.bezierCurveTo(0.45, 0.22, W / 2 - 0.25, 0.08, W / 2 - 0.12, 0.08); fr.lineTo(W / 2, 0); fr.closePath();
  const geoF = new THREE.ExtrudeGeometry(fr, { depth: 0.12, bevelEnabled: false, curveSegments: 6 }); geoF.translate(0, 0, -0.06);
  pon(f, K.malla(propia(geoF), AN.cal, O(0.003)), 0, hF + 0.05, 0);
  for (const s of [-1, 1]) { pon(f, K.malla(K.esfera(0.05, 0.5), trim, O(0.0015)), s * (W / 2 - 0.05), hF + 0.12, 0.02); pon(f, K.malla(K.cono(0.035, 0.12, 6), trim, O(0.0015)), s * (W / 2 - 0.05), hF + 0.22, 0.02); }   // los pináculos
  // la puerta mayor de arco y las dos laterales, las ventanas del coro
  const arco = (w, h, col, x, y, z = 0.082) => {
    const s = new THREE.Shape(), r = w / 2; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h - r); s.absarc(0, h - r, r, 0, Math.PI, false); s.closePath();
    const ge = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false, curveSegments: 8 });
    pon(f, K.malla(propia(ge), col, O(0.0012)), x, y, z);
    const s2 = new THREE.Shape(), r2_ = r + 0.035; s2.moveTo(-r2_, 0); s2.lineTo(r2_, 0); s2.lineTo(r2_, h - r + 0.0); s2.absarc(0, h - r, r2_, 0, Math.PI, false); s2.closePath();
    const ge2 = new THREE.ExtrudeGeometry(s2, { depth: 0.012, bevelEnabled: false, curveSegments: 8 });
    pon(f, K.malla(propia(ge2), trim, { sinTinta: true }), x, y, z - 0.006);
  };
  arco(0.3, 0.56, luz ? AN.luzCalida : AN.maderaD, 0, 0.0, 0.082);
  for (const s of [-1, 1]) arco(0.18, 0.4, AN.maderaD, s * 0.48, 0.0, 0.082);
  for (const s of [-1, 1]) arco(0.13, 0.26, AN.verdeD, s * 0.42, 0.82, 0.082);
  pon(f, K.malla(K.caja(0.2, 0.02, 0.08), AN.calS, O(0.001)), 0, 0.57, 0.11);
  // LA TORRE al centro: el cuerpo que sale de la fachada, el campanario de arcos, la cornisa y el chapitel con la cruz
  const tw = 0.44, hT = 2.18, tz = zF - 0.02, tor = new THREE.Group(); tor.position.set(0, 0, tz); g.add(tor);
  pon(tor, K.malla(K.caja(tw, hT, tw), AN.cal, O(0.004)), 0, hT / 2 + 0.6, -0.1);
  for (const sx of [-1, 1]) pon(tor, K.malla(K.caja(0.06, hT, 0.06), trim, O(0.0015)), sx * (tw / 2 - 0.01), hT / 2 + 0.6, -0.1 + tw / 2 - 0.01);
  pon(tor, K.malla(K.caja(r2(tw + 0.06), 0.05, r2(tw + 0.06)), trim, O(0.0015)), 0, 2.15, -0.1);
  // el campanario: un arco en cada cara, con la campana
  for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0]]) {
    const s = new THREE.Shape(), r = 0.08; s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, 0.16); s.absarc(0, 0.16, r, 0, Math.PI, false); s.closePath();
    const ge = new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 6 });
    const m = K.malla(propia(ge), '#3a3430', { sinTinta: true }); m.position.set(dx * (tw / 2 + 0.002), 2.28, -0.1 + dz * (tw / 2 + 0.002)); m.rotation.y = ry; tor.add(m);
  }
  pon(tor, K.malla(K.cilindro(0.04, 0.06, 0.08, 8), '#a88a4a', O(0.001)), 0, 2.4, -0.1 + tw / 2 - 0.04);
  pon(tor, K.malla(K.caja(r2(tw + 0.08), 0.06, r2(tw + 0.08)), trim, O(0.0015)), 0, 2.6, -0.1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pon(tor, K.malla(K.cono(0.03, 0.1, 6), trim, O(0.001)), sx * (tw / 2), 2.68, -0.1 + sz * (tw / 2));
  const ch = K.malla(K.cono(0.28, 0.5, 4), AN.cal, O(0.003)); ch.rotation.y = Math.PI / 4; ch.position.set(0, 2.88, -0.1); tor.add(ch);
  pon(tor, K.malla(K.caja(0.025, 0.24, 0.025), '#3a3430', O(0.001)), 0, 3.24, -0.1);
  pon(tor, K.malla(K.caja(0.12, 0.022, 0.022), '#3a3430', O(0.001)), 0, 3.29, -0.1);
  // el reloj de la torre (un disco claro)
  pon(tor, K.malla(K.cilindro(0.08, 0.08, 0.015, 14), AN.cal, O(0.001)), 0, 1.86, -0.1 + tw / 2 + 0.008).rotation.x = Math.PI / 2;
  pon(tor, K.malla(K.cilindro(0.065, 0.065, 0.016, 14), '#3a3430', { sinTinta: true }), 0, 1.86, -0.1 + tw / 2 + 0.01).rotation.x = Math.PI / 2;
  // la escalinata del atrio
  for (let k = 0; k < 3; k++) pon(g, K.malla(K.caja(r2(W + 0.3 - k * 0.1), 0.045, r2(0.42 - k * 0.1)), k % 2 ? AN.calD : AN.calS, O(0.0015)), 0, 0.022 + k * 0.045, zF + 0.3 - k * 0.05);
  g.userData = { alto: 3.32 };
  return g;
}
/* EL CRUZEIRO de la plaza: la cruz de madera sobre su pedestal encalado */
export function cruzeiro(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.3, 0.12, 0.3), AN.calD, O(0.0015)), 0, 0.06, 0);
  pon(g, K.malla(K.caja(0.2, 0.2, 0.2), AN.cal, O(0.0015)), 0, 0.22, 0);
  pon(g, K.malla(K.caja(0.05, 0.9, 0.05), AN.maderaD, O(0.0015)), 0, 0.77, 0);
  pon(g, K.malla(K.caja(0.36, 0.05, 0.05), AN.maderaD, O(0.0015)), 0, 0.98, 0);
  return g;
}

/* ---------- EL PICO DO CABUGI ----------
   El cono de 590 m que el pueblo llama volcán (geológicamente un cuello subvolcánico, SciELO/REM): se levanta solo sobre el
   llano del sertón, con los flancos cóncavos, la cima estrecha y rocosa y la caatinga que sube por la falda. De telón; el
   perfil, por las fotos (Wikipedia, «Pico do Cabugi»). Con lejos: azulado por la distancia. → Group (la base en y = 0) */
export function cabugi(K, { alto = 3.0, r = 2.6, lejos = 0.25 } = {}) {
  const g = new THREE.Group(), perfil = [];
  const P = [[1.0, 0], [0.86, 0.05], [0.66, 0.15], [0.48, 0.32], [0.34, 0.55], [0.24, 0.78], [0.17, 0.92], [0.11, 0.985], [0, 1.0]];
  for (const [a, b] of P) perfil.push(new THREE.Vector2(a * r, b * alto));
  const geo = new THREE.LatheGeometry(perfil, 16).toNonIndexed();
  const pos = geo.getAttribute('position'), col = [], c = new THREE.Color(), bajo = new THREE.Color(AN.caat), alto_ = new THREE.Color('#8f8579'), cielo = new THREE.Color('#b8b6c8');
  for (let i = 0; i < pos.count; i += 3) {
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3 / alto, ang = Math.atan2(pos.getX(i), pos.getZ(i));
    c.copy(bajo).lerp(alto_, Math.min(1, Math.max(0, (y - 0.3) / 0.5))).lerp(cielo, lejos);
    c.multiplyScalar(0.94 + h3(Math.floor(ang * 5), Math.floor(y * 9), 3) * 0.12);
    for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  g.add(K.malla(propia(geo), '#ffffff', { vertexColors: true, grosor: 0.006 }));
  // la cima de roca y unos peñascos en los flancos
  for (let i = 0; i < 5; i++) { const m = K.malla(K.roca(1, 2 + i), i % 2 ? '#857b70' : '#978d80', O(0.003)); const a = i * 1.3; m.scale.set(0.13 * r, 0.06 * alto, 0.12 * r); m.position.set(Math.sin(a) * 0.06 * r, alto * 0.97, Math.cos(a) * 0.06 * r); g.add(m); }
  g.userData = { alto };
  return g;
}
/* LAS SERRAS bajas del horizonte: lomas largas y azuladas a los lados del Cabugi */
export function serras(K, w, { alto = 0.7, semilla = 1, n = 4 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5) * w / n + (h3(semilla, i) - 0.5) * 0.5, hh = alto * (0.6 + h3(i, semilla) * 0.6);
    const m = K.malla(K.roca(1, 2 + (i % 5)), i % 2 ? '#b9b3a6' : '#aaa598', O(0.004)); m.scale.set(w / n * 0.8, hh, 0.5); m.position.set(x, -hh * 0.1, 0); g.add(m);
  }
  return g;
}

/* ---------- el suelo ---------- */
/* el suelo de la hoja con su losa: 'tierra' (el sertón claro), 'calle' (la tierra pisada de la calle) o 'plaza'; en
   baldosas. matas: matitas secas por baldosa cuadrada; libre(x, z): dónde pueden ir. */
export function suelo(K, w, d, x = 0, z = 0, { tipo = 'tierra', semilla = 1, matas: nm = 0.4, libre = null, losa = true, verde = false } = {}) {
  const g = new THREE.Group(), T = tipo === 'calle' ? TONOS_CALLE : tipo === 'plaza' ? TONOS_PLAZA : TONOS_TIERRA;
  const geo = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w * 2)), Math.max(1, Math.ceil(d * 2))).toNonIndexed(); geo.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 3) {
    const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
    c.set(T[Math.floor(h3(Math.floor(px * 2), Math.floor(pz * 2), semilla) * T.length)]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, 0, z); g.add(top);
  if (losa) {
    const capa = (y0, y1, color) => { const b = K.malla(K.caja(r2(w), r2(y1 - y0), r2(d)), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
    capa(-0.08, -0.006, AN.tierraD); capa(-0.26, -0.08, AN.tierraS); capa(-0.4, -0.26, AN.rocaS);
  }
  if (nm > 0) g.add(matas(K, w, d, x, z, { n: Math.round(w * d * nm), semilla, libre, verde }));
  return g;
}
/* las matitas del suelo: conitos secos (o verdes con las lluvias), instanciados */
export function matas(K, w, d, x = 0, z = 0, { n = 20, semilla = 1, libre = null, verde = false } = {}) {
  const g = new THREE.Group(), o = new THREE.Object3D(), geo = K.cono(0.035, 0.08, 5);
  (verde ? [AN.caatV, AN.caatVD, AN.caatVL] : [AN.caat, AN.caatD, '#c2b48e']).forEach((cc, t) => {
    const k = Math.ceil(n / 3), im = K.instancias(geo, cc, k * 3, { sinTinta: true, sombra: false });
    let m = 0;
    for (let i = 0; i < k; i++) {
      const px = x + (h3(semilla, i, t) - 0.5) * w * 0.96, pz = z + (h3(semilla + 3, i, t) - 0.5) * d * 0.96;
      if (libre && !libre(px, pz)) continue;
      for (let j = 0; j < 3; j++) { o.position.set(px + (j - 1) * 0.03, 0.035, pz + (j % 2) * 0.03); o.rotation.set((j - 1) * 0.4, 0, (j % 2 - 0.5) * 0.5); o.scale.setScalar(0.7 + h3(i, j, t) * 0.6); o.updateMatrix(); im.setMatrixAt(m++, o.matrix); }
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* el piso de una sala: ladrillo (o tierra batida), con su canto */
export function pisoSala(K, w, d, { tipo = 'ladrillo' } = {}) {
  const geo = new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
  const uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 0.5, uv.getY(i) * d / 0.5);
  const m = new THREE.Mesh(propia(geo), tipo === 'ladrillo' ? matLadrillo(K) : K.mat(AN.tierraD)); m.receiveShadow = true;
  return m;
}

/* ---------- las plantas de la caatinga ---------- */
/* EL MANDACARU: el cacto columnar del sertón, con el tronco leñoso abajo y los brazos que suben como un candelabro */
export function mandacaru(K, s = 1, semilla = 1) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 11), hT = 0.18 * s, hC = (0.9 + r(1) * 0.4) * s, rc = 0.06 * s;
  pon(g, K.malla(K.cilindro(rc * 0.9, rc * 1.2, hT, 7), AN.troncoD, O(0.002)), 0, hT / 2, 0);
  pon(g, K.malla(K.cilindro(rc, rc, hC, 8), AN.manda, O(0.0025)), 0, hT + hC / 2, 0);
  pon(g, K.malla(K.esfera(rc, 0.5), AN.mandaL, O(0.002)), 0, hT + hC, 0).scale.set(1, 0.7, 1);
  const nb = 2 + Math.floor(r(2) * 3);
  for (let i = 0; i < nb; i++) {
    const a = i / nb * Math.PI * 2 + r(i + 3) * 0.8, y0 = hT + hC * (0.3 + r(i + 7) * 0.3), sal = (0.13 + r(i + 9) * 0.07) * s, sube = hC * (0.35 + r(i + 5) * 0.35), rb = rc * 0.8;
    const ca = Math.sin(a), sa = Math.cos(a);
    const b = K.malla(K.cilindro(rb, rb, sal, 7), AN.mandaD, O(0.002)); b.rotation.z = Math.PI / 2; b.rotation.y = -a + Math.PI / 2; b.position.set(ca * sal / 2, y0, sa * sal / 2); g.add(b);
    pon(g, K.malla(K.esfera(rb, 0.45), AN.mandaD, O(0.0015)), ca * sal, y0, sa * sal);
    pon(g, K.malla(K.cilindro(rb, rb, sube, 7), i % 2 ? AN.manda : AN.mandaL, O(0.002)), ca * sal, y0 + sube / 2, sa * sal);
    pon(g, K.malla(K.esfera(rb, 0.45), AN.mandaL, O(0.0015)), ca * sal, y0 + sube, sa * sal).scale.set(1, 0.7, 1);
  }
  return g;
}
/* EL XIQUE-XIQUE: el cacto rastrero, brazos que se tienden por el suelo y se levantan en la punta */
export function xiquexique(K, s = 1, semilla = 1) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 13);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + r(i) * 0.7, L = (0.2 + r(i + 5) * 0.15) * s, rb = 0.035 * s, ca = Math.sin(a), sa = Math.cos(a);
    const b = K.malla(K.cilindro(rb, rb, L, 6), AN.xique, O(0.0015)); b.rotation.z = Math.PI / 2 - 0.25; b.rotation.y = -a + Math.PI / 2; b.position.set(ca * L / 2, 0.05 * s, sa * L / 2); g.add(b);
    const up = (0.1 + r(i + 9) * 0.1) * s; pon(g, K.malla(K.cilindro(rb, rb, up, 6), AN.mandaL, O(0.0015)), ca * L, 0.08 * s + up / 2, sa * L);
  }
  return g;
}
/* una copa de bolas (los árboles de la caatinga) */
function copa(K, g, s, semilla, cols, { y0 = 0.6, ancho = 0.38, chata = 0.7, n = 5 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + h3(semilla, i) * 0.6, d = i ? ancho * (0.45 + h3(i, semilla) * 0.25) : 0, rr = ancho * (i ? 0.62 : 0.8) * (0.9 + h3(semilla, i, 2) * 0.2);
    const m = K.malla(K.esfera(1, 0.55), cols[i % cols.length], O(0.004)); m.scale.set(rr * s, rr * chata * s, rr * s); m.position.set(Math.sin(a) * d * s, (y0 + (i ? 0.04 + h3(i, 4) * 0.08 : 0.1)) * s, Math.cos(a) * d * s); g.add(m);
  }
}
/* EL JUAZEIRO: el árbol que no pierde la hoja en la seca, de tronco torcido y copa redonda y oscura (la sombra del sertón) */
export function juazeiro(K, s = 1, semilla = 1) {
  const g = new THREE.Group();
  g.add(cinta(K, [0, 0, 0], [0.04 * s, 0.3 * s, 0.02 * s], 0.07 * s, AN.tronco, { gr: 0.002 }));
  g.add(cinta(K, [0.04 * s, 0.3 * s, 0.02 * s], [-0.03 * s, 0.55 * s, 0], 0.06 * s, AN.tronco, { gr: 0.002 }));
  copa(K, g, s, semilla, [AN.juaz, AN.juazD, AN.juazL], { y0: 0.72, ancho: 0.44, chata: 0.72, n: 6 });
  g.rotation.y = h3(semilla, 9) * 6.28; return g;
}
/* LA ALGAROBA: el algarrobo traído al sertón en los años cuarenta; tronco que se abre en horqueta y copa ancha y rala, clara */
export function algaroba(K, s = 1, semilla = 1) {
  const g = new THREE.Group();
  g.add(cinta(K, [0, 0, 0], [0, 0.32 * s, 0], 0.05 * s, AN.troncoD, { gr: 0.002 }));
  for (const sx of [-1, 1]) g.add(cinta(K, [0, 0.3 * s, 0], [sx * 0.2 * s, 0.6 * s, sx * 0.05 * s], 0.035 * s, AN.troncoD, { gr: 0.0015 }));
  copa(K, g, s, semilla, [AN.alga, AN.algaL, AN.caatV], { y0: 0.68, ancho: 0.5, chata: 0.42, n: 6 });
  g.rotation.y = h3(semilla, 8) * 6.28; return g;
}
/* LA CARNAÚBA: la palma de abanico de los valles del sertón, tronco gris y alto y la copa de hojas en abanico */
export function carnauba(K, s = 1, semilla = 1) {
  const g = new THREE.Group(), hT = (1.25 + h3(semilla, 1) * 0.35) * s;
  pon(g, K.malla(K.cilindro(0.04 * s, 0.055 * s, hT, 7), '#9c9284', O(0.002)), 0, hT / 2, 0);
  for (let i = 0; i < 4; i++) pon(g, K.malla(K.cilindro(0.047 * s, 0.047 * s, 0.02 * s, 7), '#857b6e', { sinTinta: true }), 0, hT * (0.2 + i * 0.2), 0);
  for (let i = 0; i < 11; i++) {
    const a = i / 11 * Math.PI * 2, inc = 0.35 + (i % 3) * 0.25, L = 0.32 * s;
    const h = new THREE.Group(); h.position.y = hT; h.rotation.y = a; g.add(h);
    const f = K.malla(K.cono(0.13 * s, L, 5), i % 2 ? AN.carna : AN.carnaD, O(0.0015)); f.scale.set(1, 1, 0.18); f.rotation.x = Math.PI / 2 - inc; f.position.set(0, Math.cos(Math.PI / 2 - inc) * L / 2 * 0 + Math.sin(inc) * 0.02, L / 2 * Math.cos(inc)); h.add(f);
  }
  pon(g, K.malla(K.esfera(0.06 * s, 0.5), AN.carnaD, O(0.0015)), 0, hT, 0);
  return g;
}
/* EL MATORRAL de la caatinga: arbustos ralos, grises en la seca, verdes con las lluvias (instanciados). puntos: [[x, z, s]] */
export function matorral(K, puntos, { verde = false, semilla = 1 } = {}) {
  const g = new THREE.Group(), o = new THREE.Object3D(), cols = verde ? [AN.caatV, AN.caatVD, AN.caatVL] : [AN.caat, AN.caatD, AN.caatL];
  cols.forEach((c, t) => {
    const im = K.instancias(K.esfera(1, 0.5), c, puntos.length * 2, { grosor: 0.003 }); let m = 0;
    puntos.forEach(([x, z, s = 1], i) => { for (let j = 0; j < 2; j++) { if ((i + j) % 3 !== t) continue; const dx = (h3(i, j, semilla) - 0.5) * 0.2 * s, dz = (h3(j, i, semilla) - 0.5) * 0.2 * s, rr = (0.11 + h3(i, j + 2) * 0.06) * s; o.position.set(x + dx, rr * 0.7, z + dz); o.scale.set(rr, rr * 0.8, rr); o.rotation.y = i; o.updateMatrix(); im.setMatrixAt(m++, o.matrix); } });
    // el casco de tinta comparte las matrices pero no la cuenta: sin esto, las instancias sin usar (matriz identidad) dibujaban
    // una esfera negra de radio 1 en el origen cuando había pocos puntos
    im.count = m; if (im.userData.casco) im.userData.casco.count = m; im.instanceMatrix.needsUpdate = true;
    if (m) g.add(im);
  });
  return g;
}
/* el lajedo: las lajas de granito que asoman en la tierra del sertón */
export function lajedo(K, x, z, { s = 1, semilla = 1 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const m = K.malla(K.roca(1, 1 + ((semilla + i) % 5)), i % 2 ? AN.roca : AN.rocaL, O(0.002)); const r = (0.14 + h3(semilla, i) * 0.12) * s; m.scale.set(r * 1.5, r * 0.45, r); m.position.set(x + (i - 1) * 0.16 * s, r * 0.12, z + h3(i, semilla) * 0.12); m.rotation.y = i * 1.7; g.add(m); }
  return g;
}

/* ---------- los muebles del círculo ---------- */
/* EL BANCO de tablas: el asiento a la altura 0,22 a lo largo de x, las patas en tijera */
export function banco(K, { L = 0.62, color = AN.madera } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(L, 0.035, 0.12), color, O(0.0015)), 0, 0.205, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.035, 0.19, 0.1), AN.maderaD, O(0.001)), s * (L / 2 - 0.06), 0.095, 0);
  pon(g, K.malla(K.caja(r2(L - 0.14), 0.025, 0.02), AN.maderaD, { sinTinta: true }), 0, 0.08, 0);
  return g;
}
/* LA SILLA de madera con asiento de cuero (o de palha), el respaldo de dos travesaños; mira a +z */
export function silla(K, { color = AN.maderaL, asiento = AN.cuero } = {}) {
  const g = new THREE.Group(), a = 0.2;
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) pon(g, K.malla(K.caja(0.022, z < 0 ? 0.5 : 0.21, 0.022), color, O(0.0008)), x * (a / 2 - 0.012), (z < 0 ? 0.5 : 0.21) / 2, z * (a / 2 - 0.012));
  pon(g, K.malla(K.caja(a, 0.025, a), asiento, O(0.001)), 0, 0.215, 0);
  for (const y of [0.36, 0.46]) pon(g, K.malla(K.caja(a, 0.04, 0.016), color, O(0.0008)), 0, y, -a / 2 + 0.012);
  return g;
}
/* EL TAMBORETE: el banquito de cuero de tres patas */
export function tamborete(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.085, 0.085, 0.03, 10), AN.cuero, O(0.001)), 0, 0.17, 0);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; pon(g, K.malla(K.caja(0.02, 0.17, 0.02), AN.maderaD, { sinTinta: true }), Math.sin(a) * 0.055, 0.085, Math.cos(a) * 0.055); }
  return g;
}
/* LA MESA de tablas (w × d, alto h) */
export function mesa(K, { w = 0.46, d = 0.3, h = 0.42, color = AN.madera } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, 0.03, d), color, O(0.0015)), 0, h - 0.015, 0);
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) pon(g, K.malla(K.caja(0.03, h - 0.03, 0.03), AN.maderaD, O(0.0008)), x * (w / 2 - 0.03), (h - 0.03) / 2, z * (d / 2 - 0.03));
  return g;
}
/* EL PROYECTOR DE DIAPOSITIVAS (modelo estimado: el cuerpo de chapa con la chimenea de la lámpara, el objetivo, el carro de
   las diapositivas al costado y el cable). Mira a +z: el objetivo sale por el frente. userData.lente: el centro del vidrio
   del objetivo, en coordenadas del proyector. Encendido: el vidrio brilla. */
export function proyector(K, { encendido = true } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.14, 0.11, 0.2), AN.metal, O(0.0015)), 0, 0.075, 0);
  pon(g, K.malla(K.caja(0.15, 0.02, 0.21), AN.metalD, O(0.001)), 0, 0.02, 0);
  for (let i = 0; i < 4; i++) pon(g, K.malla(K.caja(0.1, 0.008, 0.012), AN.metalD, { sinTinta: true }), 0, 0.132, -0.06 + i * 0.03);   // las rejillas
  pon(g, K.malla(K.cilindro(0.03, 0.035, 0.06, 10), AN.metalL, O(0.001)), 0, 0.16, -0.03);                                // la chimenea de la lámpara
  pon(g, K.malla(K.cilindro(0.04, 0.03, 0.02, 10), AN.metalD, O(0.001)), 0, 0.195, -0.03);
  const ob = K.malla(K.cilindro(0.032, 0.032, 0.09, 12), AN.negro, O(0.0012)); ob.rotation.x = Math.PI / 2; ob.position.set(0, 0.075, 0.14); g.add(ob);
  const vi = K.malla(K.cilindro(0.026, 0.026, 0.005, 12), encendido ? brillo(K, '#fff4d8', 1.2) : K.mat(AN.vidrio), { sinTinta: true }); vi.rotation.x = Math.PI / 2; vi.position.set(0, 0.075, 0.187); g.add(vi);
  pon(g, K.malla(K.caja(0.2, 0.09, 0.015), AN.metalD, O(0.001)), 0.04, 0.085, 0.07);                                       // el carro de las diapositivas
  pon(g, K.malla(K.caja(0.05, 0.05, 0.012), '#e9e2cf', { sinTinta: true }), 0.14, 0.09, 0.07);
  g.userData.lente = [0, 0.075, 0.19];
  return g;
}
/* LA BATERÍA (la de un auto, para cuando no había corriente: por verificar), con sus bornes */
export function bateria(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.16, 0.11, 0.1), AN.negro, O(0.0015)), 0, 0.055, 0);
  pon(g, K.malla(K.cilindro(0.012, 0.012, 0.03, 6), '#b8402e', { sinTinta: true }), -0.05, 0.12, 0);
  pon(g, K.malla(K.cilindro(0.012, 0.012, 0.03, 6), '#3a3a3e', { sinTinta: true }), 0.05, 0.12, 0);
  return g;
}
/* EL FAROL DE QUEROSENO (el lampião): la base, el globo de vidrio y la tapa con su asa. Encendido: el globo brilla y, con
   luz, lleva una luz puntual cálida (para la hoja; el juego decide si la usa). */
export function farol(K, { encendido = false, luz = false, k = 0.6 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.05, 0.055, 0.05, 10), '#6a5a3a', O(0.001)), 0, 0.025, 0);
  pon(g, K.malla(K.esfera(0.045, 0.6), encendido ? brillo(K, '#ffd890', 1.1) : K.mat('#d8e2e4', { transparent: false }), { sinTinta: !encendido ? false : true }), 0, 0.1, 0).scale.set(1, 1.25, 1);
  pon(g, K.malla(K.cilindro(0.035, 0.05, 0.03, 10), '#6a5a3a', O(0.001)), 0, 0.165, 0);
  pon(g, K.malla(K.toro(0.04, 0.006, Math.PI, 0.5), '#4a4030', { sinTinta: true }), 0, 0.185, 0);
  if (encendido && luz) { const l = new THREE.PointLight('#ffb35c', k, 2.4, 1.6); l.position.y = 0.12; g.add(l); }
  g.userData.vivo = !!(encendido && luz);
  return g;
}
/* LA PIZARRA en su caballete, con las familias silábicas escritas en tiza; mira a +z */
export function pizarra(K, { palabra = 'BELOTA', w = 0.5, h = 0.36 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(cinta(K, [s * (w / 2 - 0.04), 0, 0.08], [s * (w / 2 - 0.06), 0.78, 0], 0.025, AN.maderaD));
  g.add(cinta(K, [0, 0, -0.18], [0, 0.72, -0.01], 0.022, AN.maderaD));
  pon(g, K.malla(K.caja(r2(w + 0.04), r2(h + 0.04), 0.02), AN.madera, O(0.0012)), 0, 0.52, 0.015);
  const p = lamina(K, K.matMapa(texFamilias(palabra)), w, h); p.position.set(0, 0.52, 0.027); g.add(p);
  pon(g, K.malla(K.caja(r2(w + 0.04), 0.02, 0.05), AN.madera, O(0.001)), 0, 0.32, 0.035);
  return g;
}
/* EL POTE de barro del agua sobre su banquito, con la taza de lata */
export function pote(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.18, 0.16, 0.18), AN.maderaD, O(0.001)), 0, 0.08, 0);
  pon(g, K.malla(K.esfera(0.085, 0.6), AN.teja, O(0.0015)), 0, 0.24, 0).scale.set(1, 1.1, 1);
  pon(g, K.malla(K.cilindro(0.04, 0.05, 0.04, 10), AN.tejaD, O(0.001)), 0, 0.34, 0);
  pon(g, K.malla(K.cilindro(0.022, 0.02, 0.03, 8), '#b8bcc0', O(0.0008)), 0.07, 0.175, 0.04);
  return g;
}
/* LA TROUXA: el atado de ropa de las lavanderas (para llevar en la cabeza) */
export function trouxa(K, { color = AN.algodon } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.esfera(0.15, 0.55), color, O(0.002)), 0, 0, 0).scale.set(1.2, 0.6, 1);
  pon(g, K.malla(K.esfera(0.05, 0.45), '#d8cdb6', O(0.0012)), 0.02, 0.08, 0);
  return g;
}

/* ---------- LA GENTE de 1963 ----------
   gente(K, x, z, giro, { tipo, semilla, pose, e, lleva, sombrero }) → el objeto de la persona (con userData.persona). El giro
   0 mira a +z. Los tipos (representados con respeto: la ropa de trabajo de todos los días, limpia, la de ir a la clase):
   'campesino' (la camisa de algodón, el pantalón de brim, el sombrero de palha), 'campesina' (el vestido estampado, el pelo
   recogido o el pañuelo), 'lavandera' (el vestido, el pañuelo en la cabeza y la trouxa), 'albanil' (la camisa abierta y el
   pantalón arremangado), 'vaquero' (el gibão y el sombrero de cuero de media luna), 'coordinador' y 'coordinadora' (los
   jóvenes universitarios de Natal: la camisa blanca de manga corta y el pantalón oscuro; la blusa blanca y la falda),
   'mayor' (la señora de vestido oscuro y pañuelo), 'senor' (el señor mayor con su sombrero), 'nino' y 'nina'.
   lleva: 'silla' (al hombro), 'banco' (al hombro), 'tamborete' (en la mano), 'trouxa' (en la cabeza), 'cuaderno', 'farol'. */
export function opcionesGente(tipo, s = 0) {
  const piel = 1 + Math.floor(h3(s, 2) * 2.99), pelos = ['#2a2420', '#3a2c22', '#1f1a17', '#4a3426'], colorPelo = pelos[s % pelos.length];
  const est = ESTAMPADOS[s % ESTAMPADOS.length], camisas = [AN.algodon, AN.crema, AN.azulClaro, '#e8d9b8', '#d9e2d0'];
  if (tipo === 'campesino') return { ropa: 'corta', sinFlecos: true, colorRopa: camisas[s % camisas.length], pantalon: s % 2 ? AN.brim : AN.caqui, zapato: AN.cueroD, piel, pelo: 'corto', colorPelo, barba: s % 4 === 1 ? colorPelo : false };
  if (tipo === 'campesina' || tipo === 'lavandera') return { ropa: 'falda', colorRopa: est, zapato: AN.cueroD, piel, pelo: tipo === 'lavandera' ? 'moño' : (s % 3 ? 'moño' : 'trenza'), colorPelo, delantal: tipo === 'lavandera' && s % 2 ? AN.algodon : undefined };
  if (tipo === 'albanil') return { ropa: 'corta', sinFlecos: true, colorRopa: s % 2 ? '#e9e4d8' : '#c9b48a', pantalon: AN.grisPan, zapato: AN.cueroD, piel, pelo: 'corto', colorPelo };
  if (tipo === 'vaquero') return { ropa: 'corta', sinFlecos: true, colorRopa: AN.cueroL, pantalon: AN.cuero, zapato: AN.cueroD, piel, pelo: 'corto', colorPelo, barba: s % 2 ? colorPelo : false, cuello: AN.cuero };
  if (tipo === 'coordinador') return { ropa: 'corta', sinFlecos: true, colorRopa: '#f6f4ee', pantalon: s % 2 ? '#3a3f4c' : '#5a5448', zapato: '#1d1c1b', piel: Math.floor(h3(s, 5) * 3.99), pelo: 'corto', colorPelo };
  if (tipo === 'coordinadora') return { ropa: 'falda', colorRopa: s % 2 ? '#41507a' : '#7a4a4a', zapato: '#2a2522', piel: Math.floor(h3(s, 5) * 3.99), pelo: s % 2 ? 'melena' : 'moño', colorPelo };
  if (tipo === 'mayor') return { edad: 'anciana', ropa: 'falda', colorRopa: s % 2 ? '#4a4652' : '#5a4a3e', zapato: AN.cueroD, piel, pelo: 'moño', colorPelo: '#d8d4cc' };
  if (tipo === 'senor') return { ropa: 'corta', sinFlecos: true, colorRopa: AN.crema, pantalon: '#6a6458', zapato: AN.cueroD, piel, pelo: 'corto', colorPelo: '#cfcac0', barba: s % 2 ? '#cfcac0' : false };
  if (tipo === 'nino') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: camisas[(s + 2) % camisas.length], pantalon: s % 2 ? AN.caqui : '#4a5a70', zapato: '#c08a60', piel, pelo: s % 3 ? 'corto' : 'revuelto', colorPelo };
  if (tipo === 'nina') return { edad: 'nino', ropa: 'falda', colorRopa: est, zapato: '#c08a60', piel, pelo: s % 2 ? 'trenza' : 'melena', colorPelo };
  return {};
}
/* los sombreros y los pañuelos de 1963, pegados al hueso de la cabeza (en sus unidades: la cabeza es una esfera de radio 0,2) */
function sombrero(K, cabeza, tipo, color) {
  const add = (geo, c, p, esc = [1, 1, 1], rot = [0, 0, 0], o = O(0.004)) => { const m = K.malla(geo, c, o); m.position.fromArray(p); m.scale.fromArray(esc); m.rotation.set(...rot); cabeza.add(m); return m; };
  if (tipo === 'palha') {            // el sombrero de palha: el ala ancha y la copa baja con su cinta
    add(K.cilindro(0.34, 0.34, 0.016, 16), color, [0, 0.13, -0.01], [1, 1, 1], [0.08, 0, 0]);
    add(K.cilindro(0.16, 0.19, 0.12, 14), color, [0, 0.2, -0.015]);
    add(K.cilindro(0.192, 0.192, 0.03, 14), '#5a4030', [0, 0.155, -0.015], [1, 1, 1], [0, 0, 0], { sinTinta: true });
  } else if (tipo === 'cuero') {     // el sombrero de cuero del vaquero: la copa redonda y el ala de media luna, levantada adelante
    add(K.esfera(0.2, 0.6), color, [0, 0.13, -0.01], [1, 0.75, 1.05]);
    add(K.cilindro(0.29, 0.29, 0.016, 16), color, [0, 0.1, -0.02], [1, 1, 0.82], [-0.05, 0, 0]);
    add(K.toro(0.22, 0.03, Math.PI, 0.5), AN.cueroD, [0, 0.17, 0.05], [1, 1, 1], [-0.35, 0, 0]);
    add(K.cilindro(0.06, 0.06, 0.01, 10), '#c9a54a', [0, 0.22, 0.18], [1, 1, 1], [1.2, 0, 0], { sinTinta: true });   // la estrella
  } else if (tipo === 'panuelo') {   // el pañuelo atado a la cabeza
    add(K.esfera(0.218, 0.7), color, [0, 0.05, -0.03], [1.04, 0.86, 1.06]);
    add(K.esfera(0.06, 0.45), color, [0, -0.02, -0.22]);
  } else if (tipo === 'boina') {     // la gorra de tela del albañil
    add(K.esfera(0.215, 0.6), color, [0, 0.1, -0.01], [1, 0.48, 1.04]);
    add(K.caja(0.2, 0.018, 0.12), color, [0, 0.09, 0.2], [1, 1, 1], [0.2, 0, 0]);
  }
}
/* los anteojos de algunos coordinadores */
function anteojos(K, cabeza) { for (const s of [-1, 1]) { const m = K.malla(K.toro(0.045, 0.009, Math.PI * 2, 0.5), '#2a2522', { sinTinta: true }); m.position.set(s * 0.075, 0.0, 0.19); cabeza.add(m); } }
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'campesino', semilla = 0, pose = 'quieto', e = {}, lleva = null, sombrero: conSombrero, ...resto } = op;
  const p = crearPersona(K, { ...opcionesGente(tipo, semilla), ...resto });
  const cab = p.cabeza, tronco = cab.parent;
  const ponSombrero = conSombrero ?? (pose !== 'sentado' || semilla % 3 === 0);
  if ((tipo === 'campesino' || tipo === 'senor') && ponSombrero) sombrero(K, cab, 'palha', semilla % 2 ? AN.palha : AN.palhaD);
  if (tipo === 'vaquero') sombrero(K, cab, 'cuero', AN.cuero);
  if (tipo === 'albanil' && ponSombrero) sombrero(K, cab, semilla % 2 ? 'boina' : 'palha', semilla % 2 ? '#d8d0c0' : AN.palha);
  if (tipo === 'lavandera' || tipo === 'mayor' || (tipo === 'campesina' && semilla % 3 === 1)) sombrero(K, cab, 'panuelo', ['#e9e2d0', '#c95f4f', '#5f86b8', '#d9a441'][semilla % 4]);
  if (tipo === 'coordinador' && semilla % 3 === 0) anteojos(K, cab);
  if (tipo === 'vaquero') tronco.add(pon(new THREE.Group(), K.malla(K.caja(0.32, 0.3, 0.3), AN.cueroL, O(0.003)), 0, 0.16, 0));   // el gibão sobre la camisa
  if (lleva === 'silla') { const s = silla(K, { color: '#c99a62', asiento: AN.cueroL }); s.scale.setScalar(1.45); s.rotation.set(Math.PI + 0.35, 0, 0.3); s.position.set(0.12, 0.98, -0.12); tronco.add(s); p.op.brazoSilla = true; }
  if (lleva === 'banco') { const b = banco(K, { L: 0.62, color: '#b88a58' }); b.scale.setScalar(1.3); b.rotation.set(Math.PI, Math.PI / 2, 0); b.position.set(0.2, 0.82, 0); tronco.add(b); }
  if (lleva === 'tamborete') { const t = tamborete(K); t.position.set(0, -0.18, 0.04); p.sostener(t, 'D'); }
  if (lleva === 'trouxa') { const t = trouxa(K, { color: ['#efe9dc', '#dfe6ee', '#efe2d0'][semilla % 3] }); t.position.set(0, 0.29, 0); cab.add(t); }
  if (lleva === 'cuaderno') { const c = K.malla(K.caja(0.16, 0.2, 0.025), '#3f63a3', O(0.0015)); c.position.set(0, -0.12, 0.06); p.sostener(c, 'I'); }
  if (lleva === 'farol') { const f = farol(K, { encendido: true }); f.scale.setScalar(1.3); f.position.set(0, -0.32, 0.03); p.sostener(f, 'D'); }
  p.anim(0, { pose, instantaneo: true, ...e });
  p.obj.position.set(x, 0, z); p.obj.rotation.y = rot;
  p.obj.userData.persona = p; p.obj.userData.pose = pose; p.obj.userData.e = e;
  return p.obj;
}

/* ---------- las luces de la hoja ----------
   Lo que cada tarjeta le pide a la página (ponerLuz): el cielo (hemisferio: arriba, abajo, intensidad), el sol (color,
   intensidad y dirección) y el fondo (el cielo pintado por CSS detrás de la tarjeta). */
export const LUCES = {
  noche: { cielo: ['#48557f', '#201c22', 0.42], sol: ['#7080b8', 0.16], dir: [-0.4, 1, 0.6],
    fondo: 'radial-gradient(1.5px 1.5px at 14% 14%, #fff 60%, transparent), radial-gradient(1px 1px at 30% 26%, #fff 60%, transparent), radial-gradient(1.5px 1.5px at 58% 10%, #fff 60%, transparent), radial-gradient(1px 1px at 72% 22%, #fff 60%, transparent), radial-gradient(1px 1px at 86% 12%, #fff 60%, transparent), radial-gradient(1px 1px at 44% 18%, #fff 60%, transparent), radial-gradient(1px 1px at 92% 34%, #fff 60%, transparent), radial-gradient(1px 1px at 6% 36%, #fff 60%, transparent), linear-gradient(180deg, #121833 0%, #26305a 55%, #4a4a6e 100%)' },
  atardecer: { cielo: ['#ffd9b0', '#9a7458', 1.05], sol: ['#ffa564', 2.6], dir: [0.85, 0.42, 0.3],
    fondo: 'linear-gradient(180deg, #6c74a8 0%, #c98a8a 34%, #f2a564 62%, #f9cf86 84%, #f6dfae 100%)' },
  anochecer: { cielo: ['#c9b2d2', '#6a5450', 1.0], sol: ['#ff9a68', 1.75], dir: [0.8, 0.38, 0.45],
    fondo: 'radial-gradient(1px 1px at 22% 10%, #fff 60%, transparent), radial-gradient(1px 1px at 64% 7%, #fff 60%, transparent), linear-gradient(180deg, #3a3f72 0%, #7a6a96 38%, #d98a72 70%, #f4b47a 90%, #f7cf96 100%)' },
};
