/* ============================================================
   conwy/comun
   Lo que comparten las piezas de Conwy (época id 12, la radio y la Segunda Guerra Mundial, 1939-1945: un pueblo de la
   costa norte de Gales que recibe a los niños evacuados de Liverpool; docs/era12-plan.md). La época es SOBRIA: nada de
   violencia a la vista; la guerra se siente en el tren, en el oscurecimiento (ninguna ventana encendida) y en la radio.
   Aquí viven: la paleta de Gales (la piedra gris del castillo y de las casas, la pizarra azul morada de los techos, los
   verdes húmedos, el estuario con sus bancos de arena y los montes de Snowdonia), sus texturas en coordenadas del mundo
   (la piedra no se estira de una cara a otra), las piezas del castillo (la torre redonda con su parapeto almenado, el
   lienzo de muralla, la roca), LA CASA GALESA paramétrica (de piedra o encalada, de uno o dos pisos, con su techo de
   pizarra, sus chimeneas en los hastiales y sus ventanas de guillotina, que de noche llevan la cortina negra del
   oscurecimiento y de día la cinta en cruz), lo de 1939 (el buzón rojo, la cabina K6, los sacos de arena, la vía y el
   tren de la LMS con su humo), el suelo con su losa, el agua, la barca, los árboles, los montes y LA GENTE de 1939: los
   niños evacuados con la etiqueta de cartón al cuello, la cajita de la máscara antigás en bandolera y su maleta chica;
   las señoras del Servicio Voluntario de Mujeres (WVS), las maestras, los granjeros, el jefe de estación.
   ESCALA: 1 = una baldosa; una persona mide ~1,0. El frente de cada pieza mira a +z y el costado visible a +x.
   Reutiliza de santiniketan/comun.js (que reexporta exposicion/comun.js): pon, caja, propia, textura, fundir, h3, r2, O,
   matRep, memoGeo, celosia, animarTodo, conSuelo y mirar; la gente sale de crearPersona (actores.js).
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, celosia, animarTodo, conSuelo, mirar } from '../santiniketan/comun.js';
import { crearPersona } from '../actores.js';

export { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, celosia, animarTodo, conSuelo, mirar };

/* LA PALETA DE CONWY. La piedra del castillo es una arenisca gris con vetas pardas y verdosas (va clara, para que el
   héroe no se apague); la pizarra galesa es azul morada; el pasto, húmedo pero claro (nunca oliva); el estuario, gris
   verdoso con bancos de arena en la bajamar; la ropa de 1939, de lana: grises, azul marino, pardos y el verde gris del
   uniforme del WVS con su vivo burdeo. */
export const CW = {
  // la piedra del castillo, la muralla y las casas
  piedra: '#a39f95', piedraL: '#b9b5aa', piedraD: '#87837a', piedraS: '#6c6860', piedraC: '#aaa190',
  roca: '#918b7e', rocaL: '#a69f90', rocaD: '#787267', rocaS: '#5f5a52',
  // la pizarra de los techos
  pizarra: '#5f6374', pizarraL: '#747a8b', pizarraD: '#4b4e5d', pizarraS: '#383a47',
  // los muros encalados y los marcos
  cal: '#ece8dc', calD: '#d9d3c4', crema: '#e4d9bf', marco: '#f2efe6', vidrio: '#8fa3ad', vidrioD: '#6d828d',
  cortina: '#1d1f26', cinta: '#efe6c8',
  puertaVerde: '#3f5e4a', puertaRoja: '#8a3a32', puertaAzul: '#36506e', puertaNegra: '#2c2c30',
  // el campo de Gales
  pasto: '#93b76c', pastoL: '#a7c77f', pastoD: '#789c53', helecho: '#b48d52', grava: '#c9c1ae', gravaD: '#b3aa95',
  tierra: '#8a7a62', tierraD: '#6e604c',
  // el estuario
  agua: '#6f9cab', aguaL: '#90b6c2', aguaD: '#557f8d', arena: '#dccba5', arenaD: '#c6b38c', barro: '#b9a684',
  // los montes de Snowdonia
  monte: '#7f9b78', monteL: '#99b18f', monteD: '#647e62', lejos: '#9fb0b9', lejosD: '#8798a3', nieve: '#eef0ee',
  // los árboles
  roble: '#5f8a49', robleL: '#78a05a', robleD: '#4a7038', pino: '#3f6448', pinoD: '#2f4f39', tronco: '#6a5848', troncoD: '#4f4136',
  // el hierro, la vía y el tren de la LMS
  hierro: '#4a4b50', hierroL: '#63656b', hierroD: '#36373b', riel: '#9a9ca1', durmiente: '#5a4a3c', balasto: '#9c9485',
  loco: '#26272b', locoL: '#3a3b41', lms: '#7a2c2a', lmsL: '#953c36', lmsD: '#5e2120', filete: '#d6b35c', techoCoche: '#5d5c5a',
  humo: '#ecebe6', humoD: '#cfcdc6',
  // lo rojo de 1939: el buzón y la cabina
  rojo: '#c22a2e', rojoD: '#99201f', saco: '#cdb98d', sacoD: '#b39f73',
  // la ropa de 1939
  lana: '#7d8088', marino: '#2f3a55', pardo: '#6e5640', tweed: '#8a7458', camel: '#b08d5e', verdeWvs: '#5d6c57', burdeo: '#7a2e3a',
  grisPan: '#6d6f74', carton: '#efe4c8', cajaMasc: '#a8865a', cajaMascD: '#8a6c45', maleta: '#7a5236', maletaL: '#94704a', pelo: '#3a2c22',
};
export const TONOS_PASTO = ['#93b76c', '#9abd73', '#8bb066', '#a2c27b', '#8fb469', '#97ba70'];
export const TONOS_GRAVA = ['#cbc3b0', '#c4bca8', '#d1c9b6', '#bfb7a2', '#c8c0ab'];
export const TONOS_ARENA = ['#dccba5', '#d5c39c', '#e1d1ad', '#cfbc94'];

/* ---------- las texturas (en coordenadas del mundo) ----------
   Cada textura dice cuánto mide un tramo en el mundo (TAM). Las geometrías se hacen con uv del mundo (cajaM, cilM,
   uvMundo): un bloque de piedra mide lo mismo en una torre que en un lienzo o en una casa. */
export const TAM = { piedra: [0.72, 0.42], mamp: [0.5, 0.5], pizarra: [0.16, 0.16], agua: [1.6, 1.6], tubo: [0.8, 0.8], roca: [0.9, 0.9] };
const pintaBloques = (g, w, h, filas, T, junta, semilla) => {
  g.fillStyle = junta; g.fillRect(0, 0, w, h);
  let k = 0;
  for (let f = 0; f < filas; f++) {
    const y = Math.round(f * h / filas), hh = Math.round((f + 1) * h / filas) - y;
    let x = -Math.round(h3(f, semilla) * 12);
    while (x < w) {
      const bw = Math.round(w * (0.13 + h3(f, k, semilla) * 0.16));
      const c = T[Math.floor(h3(k, f, semilla + 1) * T.length)];
      for (const dx of [-w, 0, w]) {
        g.fillStyle = c; g.fillRect(x + dx + 1, y + 1, bw - 1, hh - 1);
        g.fillStyle = 'rgba(255,255,255,0.11)'; g.fillRect(x + dx + 1, y + 1, bw - 1, 2);
        g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(x + dx + 1, y + hh - 2, bw - 1, 1);
      }
      x += bw; k++;
    }
  }
};
/* la piedra del castillo: hiladas de sillarejo gris, unas pardas y otras verdosas */
export const texPiedra = () => textura('cw-piedra', 64, 64, (g, w, h) =>
  pintaBloques(g, w, h, 5, ['#a39f95', '#9a968b', '#aba79c', '#948f84', '#a8a090', '#9c9a90', '#b2aea3', '#9b9a8a'], '#7a766d', 3), { repetir: true });
/* la mampostería de las casas: piedras irregulares más chicas y más cálidas */
export const texMamp = () => textura('cw-mamp', 64, 64, (g, w, h) => {
  g.fillStyle = '#8c857a'; g.fillRect(0, 0, w, h);
  const T = ['#a9a294', '#9e978a', '#b3ab9b', '#a49a88', '#978f82', '#aea596', '#a6a091'];
  for (let i = 0; i < 70; i++) {
    const x = h3(i, 1, 9) * w, y = h3(i, 2, 9) * h, rw = 5 + h3(i, 3, 9) * 7, rh = 3.5 + h3(i, 4, 9) * 4;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
      g.fillStyle = T[i % T.length]; g.beginPath(); g.ellipse(x + dx, y + dy, rw, rh, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.1)'; g.beginPath(); g.ellipse(x + dx - 1, y + dy - 1, rw * 0.7, rh * 0.5, 0, 0, Math.PI * 2); g.fill();
    }
  }
}, { repetir: true });
/* la pizarra: hiladas de lajas trabadas a media laja, azul morado con su luz y su sombra */
export const texPizarra = () => textura('cw-pizarra', 32, 32, (g, w, h) => {
  g.fillStyle = CW.pizarraS; g.fillRect(0, 0, w, h);
  const T = [CW.pizarra, CW.pizarraL, '#686c7e', CW.pizarraD, '#5a5d70'];
  for (let f = 0; f < 4; f++) for (let i = -1; i < 4; i++) {
    const x = i * 8 + (f % 2) * 4, y = f * 8;
    g.fillStyle = T[(i + f * 3 + 5) % T.length]; g.fillRect(x + 0.5, y + 0.5, 7, 7);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(x + 0.5, y + 0.5, 7, 1.5);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 0.5, y + 6.5, 7, 1);
  }
}, { repetir: true });
/* la roca del promontorio: grietas y vetas */
export const texRoca = () => textura('cw-roca', 64, 64, (g, w, h) => {
  g.fillStyle = CW.roca; g.fillRect(0, 0, w, h);
  const T = [CW.rocaL, CW.rocaD, '#9a9385', '#8a8476', '#a39a88'];
  for (let i = 0; i < 26; i++) { g.fillStyle = T[i % T.length]; const x = h3(i, 5, 2) * w, y = h3(i, 6, 2) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12 + h3(i, 7) * 10, y + 3); g.lineTo(x + 8, y + 9 + h3(i, 8) * 6); g.lineTo(x - 4, y + 6); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(50,45,40,0.35)'; g.lineWidth = 1;
  for (let i = 0; i < 7; i++) { g.beginPath(); const y = h3(i, 9, 2) * h; g.moveTo(0, y); g.lineTo(w * 0.4, y + 4); g.lineTo(w, y - 2); g.stroke(); }
}, { repetir: true });
/* el estuario: gris verdoso con ondas claras */
export const texAgua = () => textura('cw-agua', 128, 128, (g, w, h) => {
  g.fillStyle = CW.agua; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const x = h3(i, 1, 4) * w, y = h3(i, 2, 4) * h, l = 8 + h3(i, 3, 4) * 16;
    g.strokeStyle = i % 3 ? 'rgba(200,225,230,0.45)' : 'rgba(70,110,120,0.35)'; g.lineWidth = 1.5;
    for (const dx of [-w, 0, w]) { g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx + l / 2, y - 2, x + dx + l, y); g.stroke(); }
  }
}, { repetir: true });
/* el tubo de hierro forjado de Stephenson: planchas remachadas y montantes verticales */
export const texTubo = () => textura('cw-tubo', 64, 64, (g, w, h) => {
  g.fillStyle = '#55575c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#5b5d62' : '#515358'; g.fillRect(i * 16, 0, 16, h); }
  g.fillStyle = '#6a6c72'; for (let i = 0; i < 4; i++) g.fillRect(i * 16, 0, 3, h);
  g.fillStyle = '#3e4044'; for (let i = 0; i < 4; i++) g.fillRect(i * 16 + 3, 0, 1, h);
  g.fillStyle = '#76787e'; for (let y = 4; y < h; y += 8) for (let i = 0; i < 4; i++) g.fillRect(i * 16 + 8, y, 1.5, 1.5);
  g.fillStyle = '#45474b'; g.fillRect(0, 31, w, 2); g.fillRect(0, 63, w, 1);
}, { repetir: true });

const MATS = new WeakMap();
function cache(K, clave, f) { let m = MATS.get(K); if (!m) MATS.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
const TEX = { piedra: texPiedra, mamp: texMamp, pizarra: texPizarra, agua: texAgua, tubo: texTubo, roca: texRoca };
/* el material de una textura del mundo; extra: emissive y demás (el agua que refleja el cielo) */
export const matM = (K, tipo, extra = null) => cache(K, tipo + (extra ? JSON.stringify(extra) : ''), () => K.matMapa(TEX[tipo](), extra || {}));

/* uv del mundo para cualquier geometría: cada cara se proyecta en el plano de su eje dominante (sirve para cajas,
   prismas y rocas). tipo: la textura (su TAM). */
export function uvMundo(geo, tipo = 'piedra') {
  const [tu, tv] = TAM[tipo], p = geo.getAttribute('position'); if (!geo.getAttribute('normal')) geo.computeVertexNormals();
  const n = geo.getAttribute('normal'), uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v;
    if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / tu; uv[i * 2 + 1] = v / tv;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
/* una caja con uv del mundo (los bloques no se estiran): w × h × d */
export function cajaM(w, h, d, tipo = 'piedra') {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.getAttribute('uv'), [tu, tv] = TAM[tipo];
  const dim = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];   // las caras de BoxGeometry: +x, −x, +y, −y, +z, −z
  for (let f = 0; f < 6; f++) for (let j = 0; j < 4; j++) { const i = f * 4 + j; uv.setXY(i, uv.getX(i) * dim[f][0] / tu, uv.getY(i) * dim[f][1] / tv); }
  return propia(g);
}
/* un cilindro (o tronco de cono) con uv del mundo: la vuelta mide 2πr */
export function cilM(rt, rb, h, lados = 20, tipo = 'piedra', abierto = false) {
  const g = new THREE.CylinderGeometry(rt, rb, h, lados, 1, abierto), uv = g.getAttribute('uv'), [tu, tv] = TAM[tipo], r = (rt + rb) / 2;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r / tu, uv.getY(i) * h / tv);
  return propia(g);
}
/* la malla de piedra de una caja o un cilindro: atajos */
export const piedraCaja = (K, w, h, d, tipo = 'piedra', gr = 0.003) => K.malla(cajaM(w, h, d, tipo), matM(K, tipo), O(gr));
export const piedraCil = (K, rt, rb, h, lados = 20, tipo = 'piedra', gr = 0.003) => K.malla(cilM(rt, rb, h, lados, tipo), matM(K, tipo), O(gr));

/* una cinta recta entre dos puntos (una correa, un cable, una barra): caja de sección w × e */
export function cinta(K, a, b, w, color, { e = w, gr = 0.0012, sinTinta = false } = {}) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const m = K.malla(K.caja(r2(w), r2(L), r2(e)), color, sinTinta ? { sinTinta: true } : O(gr));
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

/* ---------- el castillo: almenas, torres y lienzos ---------- */
/* EL PARAPETO ALMENADO a lo largo de x, centrado en el origen, apoyado en y = 0: el antepecho corrido y los merlones.
   L: el largo; paso: de merlón a merlón; hueco: la fracción del paso que es tronera. */
export function almenas(K, L, { alto = 0.14, grueso = 0.07, paso = 0.16, hueco = 0.42, antepecho = 0.06, gr = 0.002 } = {}) {
  const g = new THREE.Group(), n = Math.max(1, Math.round(L / paso)), p = L / n, mw = r2(p * (1 - hueco));
  g.add(pon(new THREE.Group(), K.malla(cajaM(L, antepecho, grueso), matM(K, 'piedra'), O(gr)), 0, antepecho / 2, 0));
  for (let i = 0; i < n; i++) pon(g, K.malla(cajaM(mw, alto, grueso), matM(K, 'piedra'), O(gr)), -L / 2 + p * (i + 0.5), antepecho + alto / 2, 0);
  return g;
}
/* el parapeto almenado de una torre redonda: el antepecho anular y los merlones en círculo, de radio r */
export function anilloAlmenas(K, r, { alto = 0.15, grueso = 0.07, paso = 0.2, hueco = 0.4, antepecho = 0.07, gr = 0.002 } = {}) {
  const g = new THREE.Group(), n = Math.max(6, Math.round(2 * Math.PI * r / paso)), p = 2 * Math.PI * r / n, mw = r2(p * (1 - hueco));
  g.add(pon(new THREE.Group(), K.malla(cilM(r, r, antepecho, n * 2), matM(K, 'piedra'), O(gr)), 0, antepecho / 2, 0));
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5) / n * Math.PI * 2, m = K.malla(cajaM(mw, alto, grueso), matM(K, 'piedra'), O(gr));
    m.position.set(Math.sin(a) * (r - grueso / 2), antepecho + alto / 2, Math.cos(a) * (r - grueso / 2)); m.rotation.y = a; g.add(m);
  }
  return g;
}
/* una saetera: la rendija oscura con su derrame claro, en la cara de un muro (mira a +z) */
export function saetera(K, { h = 0.2, w = 0.025 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w * 2.6, h + 0.04, 0.012), CW.piedraL, { sinTinta: true }), 0, 0, 0);
  pon(g, K.malla(K.caja(w, h, 0.016), '#2a2724', { sinTinta: true }), 0, 0, 0.002);
  return g;
}
/* LA TORRE REDONDA del castillo de Conwy: el talud de la base, el cuerpo con sus saeteras, la imposta, el canecillo corrido
   que sostiene el parapeto, el adarve con su piso y las almenas; con torreta: la torrecilla de vigía que asoma a un lado
   (las cuatro torres del recinto interior la tienen). La base en y = 0. → Group con userData { alto } */
export function torre(K, { r = 0.5, h = 2.2, torreta = false, aTorreta = Math.PI, saeteras = 3, semilla = 1, ruina = false } = {}) {
  const g = new THREE.Group(), tal = Math.min(0.35, h * 0.15);
  g.add(pon(new THREE.Group(), piedraCil(K, r, r * 1.14, tal, 24), 0, tal / 2, 0));
  g.add(pon(new THREE.Group(), piedraCil(K, r, r, h - tal, 24), 0, tal + (h - tal) / 2, 0));
  pon(g, K.malla(K.cilindro(r + 0.025, r + 0.025, 0.035, 24), CW.piedraD, O(0.0015)), 0, h * 0.62, 0);          // la imposta
  pon(g, K.malla(cilM(r + 0.05, r, 0.08, 24), matM(K, 'piedra'), O(0.002)), 0, h + 0.04, 0);                       // el canecillo corrido
  pon(g, K.malla(K.cilindro(r - 0.02, r - 0.02, 0.03, 20), CW.piedraD, { sinTinta: true }), 0, h + 0.075, 0);       // el piso del adarve
  if (!ruina) { const a = anilloAlmenas(K, r + 0.05); a.position.y = h + 0.08; g.add(a); }
  // las saeteras, en dos alturas, repartidas por la cara que da afuera
  for (let i = 0; i < saeteras * 2; i++) {
    const a = (i / (saeteras * 2)) * Math.PI * 2 + h3(semilla, i) * 0.4, y = i % 2 ? h * 0.42 : h * 0.78;
    const s = saetera(K, { h: 0.16 + (i % 2) * 0.05 }); s.position.set(Math.sin(a) * (r + 0.004), y, Math.cos(a) * (r + 0.004)); s.rotation.y = a; g.add(s);
  }
  let alto = h + 0.08 + 0.22;
  if (torreta) {
    const rt = r * 0.34, ht = 0.5, d = r - rt - 0.02, tx = Math.sin(aTorreta) * d, tz = Math.cos(aTorreta) * d;
    pon(g, piedraCil(K, rt, rt, ht, 14), tx, h + 0.08 + ht / 2, tz);
    pon(g, K.malla(cilM(rt + 0.03, rt, 0.05, 14), matM(K, 'piedra'), O(0.0015)), tx, h + 0.08 + ht + 0.025, tz);
    const at = anilloAlmenas(K, rt + 0.03, { alto: 0.1, paso: 0.13, grueso: 0.05, antepecho: 0.04 }); at.position.set(tx, h + 0.08 + ht + 0.05, tz); g.add(at);
    const s = saetera(K, { h: 0.12 }); s.position.set(tx + Math.sin(aTorreta) * (rt + 0.004), h + 0.08 + ht * 0.55, tz + Math.cos(aTorreta) * (rt + 0.004)); s.rotation.y = aTorreta; g.add(s);
    alto = h + 0.08 + ht + 0.2;
  }
  g.userData.alto = alto;
  return g;
}
/* EL LIENZO de muralla entre dos puntos del plano (a y b, en [x, z]), apoyado en y = 0: el muro con su talud, el adarve y
   el parapeto almenado del lado de afuera (afuera: +1 o −1, el lado a la izquierda o a la derecha de a→b). → Group */
export function lienzo(K, a, b, { h = 1.5, grueso = 0.24, afuera = 1, almenado = true, saeteras = 0, interior = true } = {}) {
  const g = new THREE.Group(), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
  pon(g, K.malla(cajaM(L, h, grueso), matM(K, 'piedra'), O(0.003)), 0, h / 2, 0);
  pon(g, K.malla(cajaM(L, 0.18, grueso + 0.08), matM(K, 'piedra'), O(0.002)), 0, 0.09, 0);                  // el talud de la base
  pon(g, K.malla(K.caja(r2(L), 0.03, r2(grueso - 0.02)), CW.piedraD, { sinTinta: true }), 0, h + 0.012, 0);     // el adarve
  if (almenado) { const p = almenas(K, L, { grueso: 0.07 }); p.position.set(0, h, afuera * (grueso / 2 - 0.035)); g.add(p); }
  if (interior) pon(g, K.malla(cajaM(L, 0.07, 0.05), matM(K, 'piedra'), O(0.0015)), 0, h + 0.035, -afuera * (grueso / 2 - 0.025));
  for (let i = 0; i < saeteras; i++) { const s = saetera(K); s.position.set(-L / 2 + L * (i + 0.5) / saeteras, h * 0.55, afuera * (grueso / 2 + 0.002)); s.rotation.y = afuera > 0 ? 0 : Math.PI; g.add(s); }
  g.position.set((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2); g.rotation.y = -Math.atan2(dz, dx);
  return g;
}
/* LA ROCA: un promontorio de bordes irregulares (un polígono con ruido extruido hacia arriba), con peñascos al pie.
   puntos: el contorno [x, z]; h: el alto. La cara de arriba queda en y = h. */
export function roca(K, puntos, h, { semilla = 1, ruido = 0.12, penascos = 10 } = {}) {
  const g = new THREE.Group(), s = new THREE.Shape(), pts = [];
  for (let i = 0; i < puntos.length; i++) {
    const p0 = puntos[i], p1 = puntos[(i + 1) % puntos.length], n = Math.max(1, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 0.35));
    for (let k = 0; k < n; k++) { const f = k / n; pts.push([p0[0] + (p1[0] - p0[0]) * f + (h3(semilla, i, k) - 0.5) * ruido, p0[1] + (p1[1] - p0[1]) * f + (h3(i, k, semilla) - 0.5) * ruido]); }
  }
  pts.forEach(([x, z], i) => i ? s.lineTo(x, -z) : s.moveTo(x, -z));
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.07, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, 0.06 - 0.06, 0); geo.computeVertexNormals(); uvMundo(geo, 'roca');
  g.add(K.malla(propia(geo), matM(K, 'roca'), O(0.004)));
  for (let i = 0; i < penascos; i++) {
    const [x, z] = pts[Math.floor(h3(semilla + 7, i) * pts.length)], r = 0.12 + h3(i, semilla + 2) * 0.16;
    const m = K.malla(K.roca(1, 1 + (i % 5)), i % 3 ? CW.rocaD : CW.roca, O(0.002)); m.scale.set(r * 1.3, r * 0.8, r); m.position.set(x, r * 0.25, z); m.rotation.y = h3(i, 3) * 6; g.add(m);
  }
  return g;
}

/* ---------- los techos de pizarra ---------- */
/* EL TECHO A DOS AGUAS: cumbrera a lo largo de x (W), faldones hacia ±z (D), alto H. uv del mundo (las hiladas corren
   paralelas al alero). → BufferGeometry propia */
export function geoDosAguas(W, D, H, tam = TAM.pizarra[0]) {
  const L = Math.hypot(D / 2, H), pos = [], uv = [];
  const quad = (a, b, c, d, ua, ub, uc, ud) => { for (const v of [a, b, c, a, c, d]) pos.push(...v); for (const v of [ua, ub, uc, ua, uc, ud]) uv.push(...v); };
  quad([-W / 2, 0, D / 2], [W / 2, 0, D / 2], [W / 2, H, 0], [-W / 2, H, 0], [-W / 2 / tam, 0], [W / 2 / tam, 0], [W / 2 / tam, L / tam], [-W / 2 / tam, L / tam]);
  quad([W / 2, 0, -D / 2], [-W / 2, 0, -D / 2], [-W / 2, H, 0], [W / 2, H, 0], [W / 2 / tam, 0], [-W / 2 / tam, 0], [-W / 2 / tam, L / tam], [W / 2 / tam, L / tam]);
  quad([-W / 2, 0, -D / 2], [W / 2, 0, -D / 2], [W / 2, 0, D / 2], [-W / 2, 0, D / 2], [0, 0], [0, 0], [0, 0], [0, 0]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return propia(g);
}
/* el hastial: el triángulo de muro bajo el techo (un prisma de largo W a lo largo de x), con uv del mundo */
export function geoHastial(W, D, H, tipo = 'mamp') {
  const s = new THREE.Shape(); s.moveTo(-D / 2, 0); s.lineTo(D / 2, 0); s.lineTo(0, H); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: W, bevelEnabled: false }); g.translate(0, 0, -W / 2); g.rotateY(Math.PI / 2);
  g.computeVertexNormals(); uvMundo(g, tipo); return propia(g);
}
/* el techo de pizarra entero: los faldones, la cumbrera de barro y el canto del alero */
export function techoPizarra(K, W, D, H, { gr = 0.003, cumbrera = '#7b5d4e' } = {}) {
  const g = new THREE.Group();
  g.add(K.malla(geoDosAguas(W, D, H), matM(K, 'pizarra'), O(gr)));
  pon(g, K.malla(K.caja(r2(W + 0.01), 0.03, 0.045), cumbrera, O(0.0015)), 0, H + 0.006, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(W + 0.01), 0.022, 0.025), CW.pizarraS, O(0.0012)), 0, -0.008, s * D / 2);
  return g;
}
/* la chimenea galesa del hastial: el cañón de piedra, la cornisa y dos cañones de barro */
export function chimenea(K, { w = 0.16, d = 0.12, h = 0.22, enlucida = false } = {}) {
  const g = new THREE.Group();
  pon(g, enlucida ? K.malla(K.caja(w, h, d), CW.cal, O(0.0015)) : K.malla(cajaM(w, h, d, 'mamp'), matM(K, 'mamp'), O(0.0015)), 0, h / 2, 0);
  pon(g, K.malla(K.caja(r2(w + 0.03), 0.025, r2(d + 0.03)), CW.piedraD, O(0.0012)), 0, h + 0.012, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.022, 0.026, 0.06, 7), '#a8624a', O(0.001)), s * w * 0.24, h + 0.055, 0);
  return g;
}

/* ---------- las ventanas, las puertas y la casa galesa ---------- */
/* LA VENTANA DE GUILLOTINA (mira a +z): el marco blanco, las dos hojas con sus vidrios y, según el modo:
   'dia' (el vidrio claro), 'cortina' (la cortina negra del oscurecimiento corrida detrás del vidrio: así se ven de noche
   todas las ventanas del pueblo, ninguna encendida) o 'abierta' (cortinas de tela a los lados). cinta: la cinta de papel
   en cruz que se pegaba al vidrio contra las astillas. */
export function ventana(K, { w = 0.13, h = 0.17, modo = 'dia', cinta: conCinta = false, marco = CW.marco, alfeizar = true } = {}) {
  const g = new THREE.Group();
  const fondo = modo === 'cortina' ? CW.cortina : CW.vidrio;
  pon(g, K.malla(K.caja(w, h, 0.012), fondo, { sinTinta: true }), 0, 0, 0);
  if (modo === 'dia') pon(g, K.malla(K.caja(r2(w * 0.4), r2(h * 0.9), 0.013), '#a9bcc4', { sinTinta: true }), -w * 0.18, 0, 0.001);   // el reflejo
  if (modo === 'abierta') for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(w * 0.22), r2(h * 0.92), 0.014), '#d9c9a4', { sinTinta: true }), s * w * 0.36, 0, 0.002);
  const f = 0.016;
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(f, h + f, 0.02), marco, O(0.001)), s * w / 2, 0, 0.004);
  for (const s of [-1, 0, 1]) pon(g, K.malla(K.caja(w, f * (s ? 1 : 0.8), 0.02), marco, O(0.001)), 0, s * h / 2, 0.004);
  pon(g, K.malla(K.caja(f * 0.55, h, 0.016), marco, { sinTinta: true }), 0, 0, 0.006);                                    // el montante de los vidrios
  if (conCinta) for (const s of [-1, 1]) { const c = K.malla(K.caja(r2(Math.hypot(w, h) * 0.92), 0.012, 0.008), CW.cinta, { sinTinta: true }); c.position.z = 0.012; c.rotation.z = s * Math.atan2(h, w); g.add(c); }
  if (alfeizar) pon(g, K.malla(K.caja(r2(w + 0.04), 0.022, 0.05), CW.piedraL, O(0.001)), 0, -h / 2 - 0.016, 0.018);
  return g;
}
/* la puerta (mira a +z): la hoja de color con sus tableros, el dintel y el umbral */
export function puerta(K, { w = 0.15, h = 0.27, color = CW.puertaVerde, dintel = CW.piedraL } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, h, 0.02), color, O(0.0012)), 0, h / 2, 0);
  for (const y of [0.3, 0.72]) pon(g, K.malla(K.caja(r2(w * 0.62), r2(h * 0.26), 0.01), '#' + new THREE.Color(color).multiplyScalar(0.8).getHexString(), { sinTinta: true }), 0, h * y, 0.012);
  pon(g, K.malla(K.caja(r2(w + 0.05), 0.035, 0.04), dintel, O(0.001)), 0, h + 0.017, 0.012);
  pon(g, K.malla(K.caja(r2(w + 0.04), 0.02, 0.06), CW.piedraD, O(0.001)), 0, 0.01, 0.02);
  pon(g, K.malla(K.esfera(0.012, 0.4), '#c9a54a', { sinTinta: true }), w * 0.32, h * 0.5, 0.016);
  return g;
}
/* LOS SACOS DE ARENA apilados junto a una puerta: tres hiladas trabadas (ancho w); mira a +z */
export function sacos(K, { w = 0.5, hiladas = 3 } = {}) {
  const g = new THREE.Group();
  for (let f = 0; f < hiladas; f++) {
    const n = Math.max(1, Math.round(w / 0.13) - f), x0 = -(n - 1) * 0.065;
    for (let i = 0; i < n; i++) { const m = K.malla(K.capsula(0.04, 0.07, 0.6), (i + f) % 3 ? CW.saco : CW.sacoD, O(0.001)); m.rotation.z = Math.PI / 2; m.scale.set(1, 1, 0.82); m.position.set(x0 + i * 0.13, 0.035 + f * 0.062, 0); g.add(m); }
  }
  return g;
}
/* LA CASA GALESA (el frente a +z, la base en y = 0): muros de mampostería gris o encalados, uno o dos pisos, el techo de
   pizarra a dos aguas con la chimenea en cada hastial, la puerta y las ventanas de guillotina. op:
   w, d (la planta), pisos (1 | 2), muro ('piedra' | 'cal' | 'crema'), puerta (su color), lado (dónde va la puerta: −1, 0, 1),
   noche (true: las cortinas del oscurecimiento corridas), cinta (la cinta en cruz), sacos (los sacos de arena en la puerta),
   letrero (un rótulo sobre la puerta: la tienda, el correo), semilla. → Group con userData { alto, w, d } */
export function casaGalesa(K, op = {}) {
  const { w = 1.0, d = 0.62, pisos = 2, muro = 'piedra', puerta: colPuerta = CW.puertaVerde, lado = 0, noche = false, cinta: conCinta = false, sacos: conSacos = false, semilla = 1, chimeneas = 2, techoH = null } = op;
  const g = new THREE.Group(), hm = pisos === 2 ? 0.78 : 0.5, H = techoH ?? d * 0.55, modo = noche ? 'cortina' : 'dia';
  const enlucida = muro !== 'piedra', colMuro = muro === 'cal' ? CW.cal : CW.crema;
  const muroMalla = (ww, hh, dd) => enlucida ? K.malla(K.caja(ww, hh, dd), colMuro, O(0.003)) : K.malla(cajaM(ww, hh, dd, 'mamp'), matM(K, 'mamp'), O(0.003));
  pon(g, muroMalla(w, hm, d), 0, hm / 2, 0);
  const hast = enlucida ? K.malla(geoHastial(w, d, H), colMuro, O(0.003)) : K.malla(geoHastial(w, d, H), matM(K, 'mamp'), O(0.003));
  hast.position.y = hm; g.add(hast);
  pon(g, K.malla(K.caja(r2(w + 0.02), 0.05, r2(d + 0.02)), enlucida ? CW.calD : CW.piedraD, O(0.0015)), 0, 0.025, 0);   // el zócalo
  const t = techoPizarra(K, w + 0.08, d + 0.1, H + 0.04); t.position.y = hm - 0.02; g.add(t);
  // las chimeneas en los hastiales, sobre la cumbrera
  for (let i = 0; i < chimeneas; i++) { const s = chimeneas === 1 ? 1 : (i ? 1 : -1), c = chimenea(K, { enlucida }); c.position.set(s * (w / 2 - 0.06), hm + H - 0.06, 0); g.add(c); }
  // la fachada: la puerta y las ventanas por piso
  const n = Math.max(2, Math.round(w / 0.32)), paso = w / n, ip = lado === 0 ? Math.floor(n / 2) : lado < 0 ? 0 : n - 1;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + paso * (i + 0.5);
    if (i === ip) { const p = puerta(K, { color: colPuerta }); p.position.set(x, 0, d / 2 + 0.005); g.add(p); }
    else { const v = ventana(K, { modo, cinta: conCinta && h3(semilla, i) < 0.7 }); v.position.set(x, pisos === 2 ? 0.22 : 0.24, d / 2 + 0.006); g.add(v); }
    if (pisos === 2) { const v = ventana(K, { modo, cinta: conCinta && h3(i, semilla) < 0.6, h: 0.15 }); v.position.set(x, 0.58, d / 2 + 0.006); g.add(v); }
  }
  // el costado visible (+x): una ventanita en el hastial
  if (pisos === 2) { const v = ventana(K, { modo, w: 0.1, h: 0.13 }); v.position.set(w / 2 + 0.006, 0.58, 0); v.rotation.y = Math.PI / 2; g.add(v); }
  if (conSacos) { const s = sacos(K, { w: 0.32 }); s.position.set(-w / 2 + paso * (ip + 0.5) + 0.25, 0, d / 2 + 0.08); g.add(s); }
  g.userData = { alto: hm + H + 0.3, w, d };
  return g;
}

/* ---------- lo rojo de 1939 ---------- */
/* EL BUZÓN DE COLUMNA rojo (el «pillar box»): el cuerpo, el capitel, la boca y la base negra; mira a +z */
export function buzon(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.07, 0.075, 0.05, 12), CW.puertaNegra, O(0.001)), 0, 0.025, 0);
  pon(g, K.malla(K.cilindro(0.065, 0.065, 0.3, 14), CW.rojo, O(0.0015)), 0, 0.2, 0);
  pon(g, K.malla(K.cilindro(0.075, 0.075, 0.03, 14), CW.rojoD, O(0.001)), 0, 0.36, 0);
  pon(g, K.malla(K.esfera(0.07, 0.6), CW.rojo, O(0.0012)), 0, 0.375, 0).scale.set(1, 0.55, 1);
  pon(g, K.malla(K.caja(0.06, 0.012, 0.01), '#1d1d1f', { sinTinta: true }), 0, 0.3, 0.064);
  pon(g, K.malla(K.caja(0.05, 0.04, 0.008), '#efe6c8', { sinTinta: true }), 0, 0.23, 0.064);
  return g;
}
/* LA CABINA DE TELÉFONO K6 (Giles Gilbert Scott, 1936): roja, con la cúpula y las tres filas de vidrios por ocho de alto;
   la franja de arriba dice TELEPHONE; mira a +z */
export const texK6 = () => textura('cw-k6', 32, 96, (g, w, h) => {
  g.fillStyle = CW.rojo; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e9eef0'; g.fillRect(4, 2, 24, 8); g.fillStyle = '#22252a'; g.font = 'bold 6px sans-serif'; g.textAlign = 'center'; g.fillText('TELEPHONE', 16, 8.5);
  for (let f = 0; f < 8; f++) for (let c = 0; c < 3; c++) { g.fillStyle = (f + c) % 3 ? '#a7bcc6' : '#c6d6dc'; g.fillRect(5 + c * 8, 14 + f * 9.5, 6, 7.5); }
});
export function cabina(K) {
  const g = new THREE.Group(), w = 0.22, h = 0.72, m = K.matMapa(texK6());
  pon(g, K.malla(K.caja(0.25, 0.04, 0.25), CW.rojoD, O(0.0012)), 0, 0.02, 0);
  const cuerpo = new THREE.Mesh(propia(new THREE.BoxGeometry(w, h, w)), [m, m, K.mat(CW.rojo), K.mat(CW.rojo), m, m]);
  cuerpo.position.y = 0.04 + h / 2; cuerpo.castShadow = true; g.add(cuerpo);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(g, K.malla(K.caja(0.03, h, 0.03), CW.rojoD, O(0.001)), sx * w / 2, 0.04 + h / 2, sz * w / 2);
  pon(g, K.malla(K.caja(0.25, 0.04, 0.25), CW.rojo, O(0.0012)), 0, 0.06 + h, 0);
  pon(g, K.malla(K.esfera(0.13, 0.6), CW.rojo, O(0.0012)), 0, 0.08 + h, 0).scale.set(1, 0.4, 1);
  pon(g, K.malla(K.caja(0.04, 0.03, 0.04), CW.rojoD, O(0.001)), 0, 0.14 + h, 0);
  return g;
}

/* ---------- la vía y el tren ---------- */
/* LA VÍA recta a lo largo de x, centrada en el origen: el balasto, los durmientes (instanciados) y los dos rieles */
export function via(K, L, { ancho = 0.62, trocha = 0.34 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(L), 0.05, ancho), CW.balasto, O(0.002)), 0, 0.025, 0);
  const n = Math.round(L / 0.16), o = new THREE.Object3D(), im = K.instancias(K.caja(0.06, 0.025, trocha + 0.16), CW.durmiente, n, { sinTinta: true });
  for (let i = 0; i < n; i++) { o.position.set(-L / 2 + (i + 0.5) * L / n, 0.06, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true; g.add(im);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(L), 0.03, 0.025), CW.riel, O(0.001)), 0, 0.085, s * trocha / 2);
  return g;
}
/* el costado de un coche de la LMS: el granate «crimson lake» con sus filetes amarillos, las puertas de compartimento con
   su ventanilla y la manija, y las ventanas fijas entre ellas */
export const texCoche = (noche = false) => textura('cw-coche' + (noche ? '-n' : ''), 128, 32, (g, w, h) => {
  g.fillStyle = CW.lms; g.fillRect(0, 0, w, h);
  g.fillStyle = CW.filete; g.fillRect(0, 4, w, 1); g.fillRect(0, 27, w, 1);
  for (let i = 0; i < 7; i++) {
    const x = 4 + i * 17.5;
    g.fillStyle = CW.lmsD; g.fillRect(x, 6, 1, 20); g.fillRect(x + 9, 6, 1, 20);                       // la puerta
    g.fillStyle = noche ? '#1b1d22' : '#a9bcc4'; g.fillRect(x + 2, 8, 6, 8);                               // su ventanilla
    g.fillStyle = noche ? '#1b1d22' : '#b8c8cf'; g.fillRect(x + 11, 8, 5, 7);                              // la ventana fija
    g.fillStyle = CW.filete; g.fillRect(x + 7, 18, 1.5, 1);                                                // la manija
  }
});
/* un coche de pasajeros de la LMS a lo largo de x (L de largo), con los bogies y el techo redondeado */
export function coche(K, { L = 2.0, noche = false } = {}) {
  const g = new THREE.Group(), w = 0.6, y0 = 0.28, hc = 0.62, m = K.matMapa(texCoche(noche));
  const lado = new THREE.Mesh(propia(new THREE.BoxGeometry(L, hc, w)), [K.mat(CW.lmsD), K.mat(CW.lmsD), K.mat(CW.lms), K.mat(CW.lms), m, m]);
  lado.position.y = y0 + hc / 2; lado.castShadow = lado.receiveShadow = true; g.add(lado);
  const tinta = K.malla(K.caja(r2(L), hc, w), CW.lms, O(0.003)); tinta.position.y = y0 + hc / 2; tinta.material = new THREE.MeshBasicMaterial({ visible: false }); g.add(tinta);
  const techo = K.malla(K.cilindro(0.34, 0.34, r2(L + 0.02), 14), CW.techoCoche, O(0.002)); techo.rotation.z = Math.PI / 2; techo.scale.set(1, 1, 0.9); techo.position.y = y0 + hc - 0.22; g.add(techo);
  pon(g, K.malla(K.caja(r2(L - 0.1), 0.08, 0.5), CW.hierroD, O(0.0015)), 0, y0 - 0.02, 0);                               // el bastidor
  for (const s of [-1, 1]) {
    pon(g, K.malla(K.caja(0.42, 0.1, 0.5), CW.hierro, O(0.0015)), s * (L / 2 - 0.36), 0.16, 0);                          // el bogie
    for (const k of [-1, 1]) for (const z of [-1, 1]) { const r = K.malla(K.cilindro(0.075, 0.075, 0.03, 10), CW.hierroD, O(0.001)); r.rotation.x = Math.PI / 2; r.position.set(s * (L / 2 - 0.36) + k * 0.13, 0.09, z * 0.18); g.add(r); }
    pon(g, K.malla(K.caja(0.05, 0.4, 0.42), CW.hierroD, O(0.0012)), s * (L / 2 + 0.02), y0 + 0.26, 0);                    // el fuelle
    for (const z of [-1, 1]) pon(g, K.malla(K.cilindro(0.03, 0.03, 0.06, 8), CW.hierroL, O(0.001)), s * (L / 2 + 0.04), y0 + 0.02, z * 0.2).rotation.z = Math.PI / 2;
  }
  g.userData = { L };
  return g;
}
/* EL HUMO del tren: bocanadas que suben, crecen y se van (userData.animar); dir: hacia dónde las lleva el viento */
export function humo(K, { n = 7, alto = 1.4, dir = [0.5, 0, -0.25], escala = 1 } = {}) {
  const g = new THREE.Group(), bolas = [];
  for (let i = 0; i < n; i++) { const b = K.malla(K.esfera(0.12 * escala, 0.5), i % 2 ? CW.humo : CW.humoD, { sinTinta: true, sombra: false }); g.add(b); bolas.push(b); }
  const pon1 = t => bolas.forEach((b, i) => {
    const f = ((t * 0.32 + i / n) % 1);
    b.position.set(dir[0] * f * alto, f * alto, dir[2] * f * alto + Math.sin(i * 2.1) * 0.05);
    b.scale.setScalar(0.5 + f * 1.6);
  });
  pon1(0); g.userData.vivo = true; g.userData.animar = t => pon1(t);
  return g;
}
/* LA LOCOMOTORA a vapor de la LMS con su ténder, de frente hacia −x (la caja de humos en x = 0): negra, con la viga roja
   de los topes, seis ruedas motrices, la cúpula, la chimenea y la cabina. Con humo: la columna que sale de la chimenea. */
export function locomotora(K, { humo: conHumo = true } = {}) {
  const g = new THREE.Group(), yC = 0.6;
  pon(g, K.malla(K.caja(0.06, 0.12, 0.66), '#a8302c', O(0.0015)), 0, 0.3, 0);                                            // la viga de los topes
  for (const z of [-1, 1]) pon(g, K.malla(K.cilindro(0.035, 0.035, 0.1, 8), CW.hierroL, O(0.001)), -0.05, 0.3, z * 0.22).rotation.z = Math.PI / 2;
  pon(g, K.malla(K.caja(1.55, 0.06, 0.66), CW.loco, O(0.002)), 0.78, 0.38, 0);                                           // la plataforma
  const caldera = K.malla(K.cilindro(0.23, 0.23, 1.1, 16), CW.loco, O(0.003)); caldera.rotation.z = Math.PI / 2; caldera.position.set(0.68, yC, 0); g.add(caldera);
  const cajaH = K.malla(K.cilindro(0.245, 0.245, 0.24, 16), CW.locoL, O(0.002)); cajaH.rotation.z = Math.PI / 2; cajaH.position.set(0.16, yC, 0); g.add(cajaH);
  pon(g, K.malla(K.cilindro(0.2, 0.2, 0.02, 14), CW.loco, O(0.0015)), 0.035, yC, 0).rotation.z = Math.PI / 2;            // la puerta de la caja de humos
  for (const x of [0.5, 0.85, 1.12]) pon(g, K.malla(K.cilindro(0.236, 0.236, 0.02, 16), CW.filete, { sinTinta: true }), x, yC, 0).rotation.z = Math.PI / 2;   // los zunchos
  pon(g, K.malla(K.cilindro(0.06, 0.07, 0.18, 10), CW.loco, O(0.0015)), 0.16, yC + 0.3, 0);                              // la chimenea
  pon(g, K.malla(K.cilindro(0.08, 0.06, 0.04, 10), CW.loco, O(0.0012)), 0.16, yC + 0.4, 0);
  pon(g, K.malla(K.esfera(0.09, 0.6), CW.locoL, O(0.0015)), 0.62, yC + 0.22, 0).scale.set(1, 0.9, 1);                    // la cúpula
  pon(g, K.malla(K.cilindro(0.04, 0.05, 0.1, 8), '#c9a54a', O(0.001)), 0.98, yC + 0.25, 0);                              // la válvula de seguridad
  // la cabina con sus ventanitas y su techo
  pon(g, K.malla(K.caja(0.42, 0.62, 0.68), CW.loco, O(0.003)), 1.42, 0.72, 0);
  pon(g, K.malla(K.caja(0.5, 0.04, 0.74), CW.locoL, O(0.002)), 1.44, 1.05, 0);
  for (const z of [-1, 1]) { pon(g, K.malla(K.caja(0.14, 0.14, 0.01), '#9aaab2', { sinTinta: true }), 1.38, 0.86, z * 0.345); pon(g, K.malla(K.caja(0.38, 0.02, 0.012), CW.filete, { sinTinta: true }), 1.42, 0.55, z * 0.345); }
  // los cilindros, las seis ruedas motrices (con su biela) y el bogie de adelante
  for (const z of [-1, 1]) {
    pon(g, K.malla(K.cilindro(0.08, 0.08, 0.3, 10), CW.locoL, O(0.0015)), 0.3, 0.3, z * 0.3).rotation.z = Math.PI / 2;
    for (const x of [0.75, 1.05, 1.35]) { const r = K.malla(K.cilindro(0.15, 0.15, 0.04, 14), CW.loco, O(0.0015)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.17, z * 0.3); g.add(r); pon(g, K.malla(K.cilindro(0.04, 0.04, 0.045, 8), '#a8302c', { sinTinta: true }), x, 0.17, z * 0.31).rotation.x = Math.PI / 2; }
    g.add(cinta(K, [0.75, 0.15, z * 0.33], [1.35, 0.15, z * 0.33], 0.025, CW.riel, { e: 0.02 }));
    for (const x of [0.22, 0.42]) { const r = K.malla(K.cilindro(0.08, 0.08, 0.035, 10), CW.loco, O(0.001)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.09, z * 0.26); g.add(r); }
  }
  // el ténder con su carbón
  pon(g, K.malla(K.caja(0.7, 0.5, 0.64), CW.loco, O(0.003)), 1.98, 0.6, 0);
  pon(g, K.malla(K.caja(0.6, 0.08, 0.54), '#1a1a1c', O(0.0015)), 1.95, 0.87, 0);
  for (const z of [-1, 1]) { pon(g, K.malla(K.caja(0.62, 0.02, 0.01), CW.filete, { sinTinta: true }), 1.98, 0.6, z * 0.325); for (const x of [1.78, 2.18]) { const r = K.malla(K.cilindro(0.1, 0.1, 0.035, 10), CW.loco, O(0.001)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.12, z * 0.28); g.add(r); } }
  pon(g, K.malla(K.caja(0.7, 0.1, 0.5), CW.hierroD, O(0.0015)), 1.98, 0.3, 0);
  if (conHumo) { const h = humo(K); h.position.set(0.16, yC + 0.45, 0); g.add(h); }
  g.userData = { L: 2.35 };
  return g;
}
/* EL TREN entero a lo largo de +x: la locomotora adelante (en x = 0, mirando a −x) y los coches detrás */
export function tren(K, { coches = 3, humo: conHumo = true, noche = false } = {}) {
  const g = new THREE.Group(), loco = locomotora(K, { humo: conHumo }); g.add(loco);
  let x = loco.userData.L + 0.08;
  for (let i = 0; i < coches; i++) { const c = coche(K, { noche }); c.position.x = x + c.userData.L / 2; g.add(c); x += c.userData.L + 0.08; }
  g.userData = { L: x };
  return g;
}

/* ---------- el suelo, el agua y lo que crece ---------- */
/* el suelo de la hoja con su losa: 'pasto' (el campo húmedo de Gales), 'grava' (los caminos y el andén) o 'arena'; en
   baldosas. matas: matas de pasto por baldosa cuadrada; libre(x, z): dónde pueden ir. */
export function suelo(K, w, d, x = 0, z = 0, { tipo = 'pasto', semilla = 1, matas: nm = 0.5, libre = null, losa = true } = {}) {
  const g = new THREE.Group(), T = tipo === 'grava' ? TONOS_GRAVA : tipo === 'arena' ? TONOS_ARENA : TONOS_PASTO;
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
    capa(-0.08, -0.006, tipo === 'pasto' ? '#7f9f58' : CW.gravaD); capa(-0.26, -0.08, CW.tierra); capa(-0.4, -0.26, CW.rocaS);
  }
  if (nm > 0 && tipo !== 'arena') g.add(matas(K, w, d, x, z, { n: Math.round(w * d * nm), semilla, libre }));
  return g;
}
/* el pasto en matas: conitos verdes, instanciados */
export function matas(K, w, d, x = 0, z = 0, { n = 20, semilla = 1, libre = null, y = 0 } = {}) {
  const g = new THREE.Group(), o = new THREE.Object3D(), geo = K.cono(0.04, 0.1, 5);
  [CW.pasto, CW.pastoD, CW.pastoL].forEach((cc, t) => {
    const k = Math.ceil(n / 3), im = K.instancias(geo, cc, k * 3, { sinTinta: true, sombra: false });
    let m = 0;
    for (let i = 0; i < k; i++) {
      const px = x + (h3(semilla, i, t) - 0.5) * w * 0.96, pz = z + (h3(semilla + 3, i, t) - 0.5) * d * 0.96;
      if (libre && !libre(px, pz)) continue;
      for (let j = 0; j < 3; j++) { o.position.set(px + (j - 1) * 0.03, y + 0.045, pz + (j % 2) * 0.03); o.rotation.set((j - 1) * 0.35, 0, (j % 2 - 0.5) * 0.4); o.scale.setScalar(0.7 + h3(i, j, t) * 0.6); o.updateMatrix(); im.setMatrixAt(m++, o.matrix); }
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* EL AGUA del estuario: el plano con sus ondas a la altura y, la losa por debajo y, si se pide, el brillo del cielo que se
   refleja (el anochecer: «solo el cielo y el agua»). */
export function agua(K, w, d, x = 0, z = 0, { y = -0.22, cielo = null, losa = true } = {}) {
  const g = new THREE.Group(), geo = uvMundo(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), 'agua');
  const m = cielo ? matM(K, 'agua', { emissive: cielo, emissiveIntensity: 0.32 }) : matM(K, 'agua');
  const p = new THREE.Mesh(propia(geo), m); p.position.set(x, y, z); p.receiveShadow = true; g.add(p);
  if (losa) { const b = K.malla(K.caja(r2(w), r2(0.4 + y), r2(d)), CW.aguaD, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (-0.4 + y) / 2, z); g.add(b); }
  return g;
}
/* el banco de arena o de fango del estuario en la bajamar: una laja baja de bordes blandos */
export function banco(K, w, d, { y = -0.2, semilla = 1, color = CW.arena } = {}) {
  const s = new THREE.Shape(), n = 14;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = 0.82 + h3(semilla, i) * 0.3; const px = Math.cos(a) * w / 2 * rr, pz = Math.sin(a) * d / 2 * rr; i ? s.lineTo(px, pz) : s.moveTo(px, pz); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.06, bevelSegments: 1 }); geo.rotateX(Math.PI / 2); geo.translate(0, y + 0.06, 0);
  return K.malla(propia(geo), color, O(0.002));
}
/* LA BARCA DE PESCA del estuario (mira a +x, la proa en +x): el casco de tablas con su borda de color, el banco, el mástil
   corto y, si se pide, la red tendida. */
export function barca(K, { L = 0.62, color = '#3f5e6e', borda = '#e8e2d2', mastil = true, semilla = 1 } = {}) {
  const g = new THREE.Group(), s = new THREE.Shape(), b = L * 0.32;
  s.moveTo(-L / 2, -b / 2); s.lineTo(L * 0.2, -b / 2); s.quadraticCurveTo(L * 0.45, -b * 0.3, L / 2, 0); s.quadraticCurveTo(L * 0.45, b * 0.3, L * 0.2, b / 2); s.lineTo(-L / 2, b / 2); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, 0.12, 0);
  g.add(K.malla(propia(geo), color, O(0.002)));
  const ge2 = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }); ge2.rotateX(Math.PI / 2); ge2.translate(0, 0.145, 0); ge2.scale(1.02, 1, 1.06);
  g.add(K.malla(propia(ge2), borda, O(0.0015)));
  pon(g, K.malla(K.caja(r2(L * 0.84), 0.02, r2(b * 0.8)), '#9a7a58', { sinTinta: true }), -L * 0.04, 0.1, 0);
  pon(g, K.malla(K.caja(0.04, 0.03, r2(b * 0.84)), '#b08c62', O(0.001)), 0, 0.12, 0);
  if (mastil) pon(g, K.malla(K.cilindro(0.012, 0.016, 0.5, 6), '#8a6e50', O(0.001)), L * 0.12, 0.35, 0);
  if (h3(semilla, 3) > 0.5) pon(g, K.malla(K.caja(0.14, 0.04, 0.1), '#7f8a6a', O(0.001)), -L * 0.28, 0.13, 0);   // la red
  return g;
}
/* EL ÁRBOL de Gales: 'roble' (la copa ancha y desigual), 'fresno' (más alto y claro) o 'pino' (la conífera de las laderas) */
export function arbol(K, tipo = 'roble', s = 1, semilla = 1) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 5);
  const bola = (x, y, z, rr, c, sy = 0.82) => { const m = K.malla(K.esfera(1, 0.55), c, O(0.004)); m.scale.set(rr * s, rr * sy * s, rr * s); m.position.set(x * s, y * s, z * s); g.add(m); };
  if (tipo === 'pino') {
    pon(g, K.malla(K.cilindro(0.04 * s, 0.06 * s, 0.4 * s, 6), CW.tronco, O(0.002)), 0, 0.2 * s, 0);
    [[0.3, 0.42, 0.6], [0.62, 0.34, 0.5], [0.9, 0.24, 0.4]].forEach(([y, rr, h], i) => pon(g, K.malla(K.cono(r2(rr * s), r2(h * s), 8), i % 2 ? CW.pinoD : CW.pino, O(0.003)), 0, (y + h / 2) * s, 0));
  } else {
    const fr = tipo === 'fresno', ht = fr ? 0.7 : 0.5;
    pon(g, K.malla(K.cilindro(0.05 * s, 0.08 * s, ht * s, 7), CW.tronco, O(0.002)), 0, ht / 2 * s, 0);
    const c = fr ? [CW.robleL, '#8ab06a', CW.roble] : [CW.roble, CW.robleD, CW.robleL];
    const y0 = ht + 0.32;
    [[0, 0, 0, 0.42, 0], [0.26, -0.05, 0.12, 0.3, 1], [-0.24, -0.02, -0.14, 0.32, 1], [0.08, 0.2, -0.05, 0.3, 2], [-0.1, 0.06, 0.24, 0.26, 2]]
      .forEach(([x, y, z, rr, k], i) => bola(x * (0.9 + r(i) * 0.2), y0 + y, z, rr * (0.92 + r(i + 4) * 0.16) * (fr ? 0.85 : 1), c[k], fr ? 1.05 : 0.82));
  }
  g.rotation.y = r(9) * 6.28;
  return g;
}
/* LOS MONTES de Snowdonia de telón: lomas redondeadas en capas, las de atrás azuladas por la distancia */
export function montes(K, w, { semilla = 1, n = 5, alto = 1.6, prof = 0.5, nieve = false } = {}) {
  const g = new THREE.Group(), T = [[CW.lejos, CW.lejosD], [CW.monte, CW.monteD, CW.monteL]];
  for (let capa = 0; capa < 2; capa++) for (let i = 0; i < n + (capa ? 0 : 1); i++) {
    // capa 0: la fila de atrás, más alta y azulada; capa 1: las lomas verdes de adelante, más bajas y corridas
    const x = -w / 2 + (i + (capa ? 0.5 : 0.1)) * w / n + (h3(semilla, i, capa) - 0.5) * 0.4, hh = alto * (0.7 + h3(i, capa, semilla) * 0.45) * (capa ? 0.62 : 1);
    const r = w / n * (capa ? 0.62 : 0.7) * (0.85 + h3(capa, i) * 0.3), col = T[capa][i % T[capa].length];
    const m = K.malla(K.roca(1, 2 + ((i + capa * 2) % 5)), col, O(0.004)); m.scale.set(r, hh, prof * (capa ? 1 : 0.8)); m.position.set(x, -hh * 0.05, capa * prof * 0.95); g.add(m);
    if (nieve && !capa) { const c = K.malla(K.roca(1, 2 + (i % 5)), CW.nieve, { sinTinta: true }); c.scale.set(r * 0.32, hh * 0.2, prof * 0.3); c.position.set(x, hh * 0.84, 0); g.add(c); }
  }
  return g;
}

/* ---------- la gente de 1939 ----------
   gente(K, x, z, giro, { tipo, semilla, pose, e, etiqueta, mascara, maleta }) → el objeto de la persona (con
   userData.persona, para animarla). El giro 0 mira a +z. Los tipos:
   'evacuado' (el niño de Liverpool: el jersey o la chaqueta de lana, los pantalones cortos grises, la gorra del colegio),
   'evacuada' (la niña: el abrigo de lana, la boina o el sombrerito, la trenza); los dos llevan por defecto la ETIQUETA de
   cartón con su nombre colgada al cuello, la CAJA DE LA MÁSCARA antigás en bandolera y, uno de cada dos, la MALETA chica
   en la mano;
   'wvs' (la señora del Servicio Voluntario de Mujeres: el uniforme verde gris de tweed y el sombrero de fieltro con su
   cinta burdeo), 'maestra' (el abrigo de tweed y el sombrero cloche), 'maestro' (el traje oscuro y el sombrero de ala),
   'granjero' (la chaqueta de tweed, los pantalones de pana y la gorra plana), 'granjera' (el vestido y el delantal),
   'jefe' (el jefe de estación: el uniforme azul marino y la gorra de visera con galón) y 'vecina'/'vecino'. */
const JERSEYS = [CW.lana, CW.marino, '#6e5a48', '#4f6070', '#7a4a3c', '#5d6b52'];
const ABRIGOS = [CW.marino, CW.camel, '#7a4a3c', '#55705a', '#8a3a3a', '#6a6f86'];
export function opcionesGente(tipo, s = 0) {
  const piel = Math.floor(h3(s, 2) * 1.99), pelos = ['#3a2c22', '#6e4a2c', '#9a6a3a', '#2a2420', '#b4844a'], colorPelo = pelos[s % pelos.length];
  if (tipo === 'evacuado') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: JERSEYS[s % JERSEYS.length], pantalon: CW.grisPan, zapato: '#2a2522', piel, pelo: s % 3 ? 'corto' : 'revuelto', colorPelo };
  if (tipo === 'evacuada') return { edad: 'nino', ropa: 'falda', colorRopa: ABRIGOS[s % ABRIGOS.length], zapato: '#2a2522', piel, pelo: s % 2 ? 'trenza' : 'corto', colorPelo };
  if (tipo === 'wvs') return { ropa: 'falda', colorRopa: CW.verdeWvs, zapato: '#3a2e26', piel, pelo: 'moño', colorPelo: s % 2 ? '#5a4a3a' : '#8a8580' };
  if (tipo === 'maestra') return { ropa: 'falda', colorRopa: s % 2 ? CW.tweed : '#4a5068', zapato: '#3a2e26', piel, pelo: 'moño', colorPelo };
  if (tipo === 'maestro') return { ropa: 'corta', sinFlecos: true, colorRopa: '#3d3f48', pantalon: '#3d3f48', zapato: '#22201e', piel, pelo: 'corto', colorPelo, cuello: '#3d3f48' };
  if (tipo === 'granjero') return { ropa: 'corta', sinFlecos: true, colorRopa: CW.tweed, pantalon: '#6b5a40', zapato: '#3a2e26', piel: 1, pelo: 'corto', colorPelo, barba: s % 3 === 0 ? '#6a5a4a' : false };
  if (tipo === 'granjera') return { ropa: 'falda', colorRopa: s % 2 ? '#8a5a48' : '#5f6d84', delantal: '#ece6d6', zapato: '#3a2e26', piel: 1, pelo: 'moño', colorPelo };
  if (tipo === 'jefe') return { ropa: 'corta', sinFlecos: true, colorRopa: '#26304a', pantalon: '#26304a', zapato: '#1d1c1b', piel, pelo: 'corto', colorPelo: '#5a5650' };
  if (tipo === 'vecino') return { ropa: 'corta', sinFlecos: true, colorRopa: s % 2 ? '#5a5048' : '#4a5260', pantalon: '#4a4744', zapato: '#22201e', piel, pelo: 'corto', colorPelo };
  if (tipo === 'vecina') return { ropa: 'falda', colorRopa: ABRIGOS[(s + 2) % ABRIGOS.length], zapato: '#3a2e26', piel, pelo: 'moño', colorPelo };
  return {};
}
/* los sombreros y las gorras de 1939, pegados al hueso de la cabeza (en sus unidades: la cabeza es una esfera de radio 0,2) */
function sombrero(K, cabeza, tipo, color, banda = null) {
  const add = (geo, c, p, esc = [1, 1, 1], rot = [0, 0, 0]) => { const m = K.malla(geo, c, O(0.004)); m.position.fromArray(p); m.scale.fromArray(esc); m.rotation.set(...rot); cabeza.add(m); return m; };
  if (tipo === 'gorra') {          // la gorra del colegio (o la plana del granjero): la copa baja y la visera
    add(K.esfera(0.218, 0.6), color, [0, 0.09, -0.01], [1, 0.5, 1.04]);
    add(K.caja(0.22, 0.02, 0.14), color, [0, 0.1, 0.2], [1, 1, 1], [0.18, 0, 0]);
    if (banda) add(K.toro(0.2, 0.014, Math.PI * 2, 0.5), banda, [0, 0.085, -0.01], [1, 1, 1], [Math.PI / 2, 0, 0]);
  } else if (tipo === 'plana') {
    add(K.esfera(0.23, 0.6), color, [0, 0.1, 0.02], [1.02, 0.42, 1.12], [0.12, 0, 0]);
    add(K.caja(0.22, 0.018, 0.1), color, [0, 0.07, 0.22], [1, 1, 1], [0.25, 0, 0]);
  } else if (tipo === 'boina') {
    add(K.esfera(0.235, 0.6), color, [0.02, 0.13, -0.02], [1.05, 0.38, 1.05], [0, 0, -0.15]);
  } else if (tipo === 'cloche') {  // el sombrero campana de las maestras
    add(K.esfera(0.225, 0.7), color, [0, 0.07, -0.01], [1, 0.82, 1.02]);
    add(K.cilindro(0.26, 0.26, 0.016, 16), color, [0, 0.02, 0.01], [1, 1, 1], [0.12, 0, 0]);
    if (banda) add(K.toro(0.218, 0.014, Math.PI * 2, 0.5), banda, [0, 0.08, -0.01], [1, 1, 1], [Math.PI / 2, 0, 0]);
  } else if (tipo === 'fieltro') { // el de fieltro con cinta del WVS y el de ala de los señores
    add(K.cilindro(0.29, 0.29, 0.016, 16), color, [0, 0.15, -0.01]);
    add(K.cilindro(0.16, 0.19, 0.15, 14), color, [0, 0.22, -0.01]);
    if (banda) add(K.cilindro(0.192, 0.192, 0.04, 14), banda, [0, 0.175, -0.01]);
  } else if (tipo === 'visera') {  // la gorra de plato del jefe de estación, con su galón
    add(K.cilindro(0.22, 0.2, 0.12, 14), color, [0, 0.16, -0.01]);
    add(K.cilindro(0.2, 0.2, 0.03, 14), banda || CW.filete, [0, 0.12, -0.01]);
    add(K.caja(0.2, 0.018, 0.12), '#141414', [0, 0.1, 0.19], [1, 1, 1], [0.2, 0, 0]);
  }
}
/* lo del evacuado, pegado al tronco: la etiqueta de cartón con su cordel, la caja de la máscara con su correa en bandolera */
function etiquetaYMascara(K, tronco, { etiqueta = true, mascara = true } = {}) {
  if (etiqueta) {
    const e = K.malla(K.caja(0.13, 0.085, 0.012), CW.carton, O(0.0025)); e.position.set(0, 0.235, 0.165); e.rotation.x = -0.14; tronco.add(e);
    const l = K.malla(K.caja(0.09, 0.008, 0.013), '#7a7060', { sinTinta: true }); l.position.set(0, 0.245, 0.172); l.rotation.x = -0.14; tronco.add(l);   // el nombre escrito
    for (const s of [-1, 1]) tronco.add(cinta(K, [s * 0.05, 0.27, 0.165], [s * 0.1, 0.37, 0.05], 0.012, '#d8cfb4', { sinTinta: true }));
  }
  if (mascara) {
    const c = K.malla(K.caja(0.15, 0.15, 0.11), CW.cajaMasc, O(0.003)); c.position.set(0.215, -0.03, 0.06); c.rotation.y = 0.35; tronco.add(c);
    const t = K.malla(K.caja(0.152, 0.02, 0.112), CW.cajaMascD, { sinTinta: true }); t.position.set(0.215, 0.035, 0.06); t.rotation.y = 0.35; tronco.add(t);
    tronco.add(cinta(K, [-0.11, 0.35, 0.09], [0.2, 0.05, 0.15], 0.026, '#c9b892', { e: 0.012 }));
    tronco.add(cinta(K, [-0.11, 0.35, -0.09], [0.2, 0.05, -0.04], 0.026, '#c9b892', { e: 0.012 }));
  }
}
/* LA MALETA chica de cartón prensado, con su asa y sus cantoneras: en la mano (en unidades del cuerpo) o en el suelo */
export function maleta(K, { color = CW.maleta } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.32, 0.22, 0.1), color, O(0.003)), 0, 0, 0);
  pon(g, K.malla(K.caja(0.33, 0.025, 0.105), '#' + new THREE.Color(color).multiplyScalar(0.75).getHexString(), { sinTinta: true }), 0, 0.03, 0);
  pon(g, K.malla(K.toro(0.04, 0.01, Math.PI, 0.5), '#3a2a20', { sinTinta: true }), 0, 0.11, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.03, 0.03, 0.106), '#c9a54a', { sinTinta: true }), s * 0.1, 0.095, 0);
  return g;
}
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'evacuado', semilla = 0, pose = 'quieto', e = {}, etiqueta, mascara, maleta: conMaleta, ...resto } = op;
  const p = crearPersona(K, { ...opcionesGente(tipo, semilla), ...resto });
  const nino = tipo === 'evacuado' || tipo === 'evacuada', cab = p.cabeza, tronco = cab.parent;
  if (tipo === 'evacuado') sombrero(K, cab, 'gorra', [CW.marino, '#6a2a34', '#2f4a3a', '#3a3a44'][semilla % 4], semilla % 2 ? CW.filete : null);
  if (tipo === 'evacuada' && semilla % 3 !== 2) sombrero(K, cab, semilla % 3 ? 'boina' : 'cloche', ['#7a2e3a', CW.marino, '#3f5e4a'][semilla % 3]);
  if (tipo === 'wvs') sombrero(K, cab, 'fieltro', CW.verdeWvs, CW.burdeo);
  if (tipo === 'maestra') sombrero(K, cab, 'cloche', semilla % 2 ? '#5a4a3a' : '#3d3f52', '#8a3a3a');
  if (tipo === 'maestro' || tipo === 'vecino') sombrero(K, cab, 'fieltro', '#45423e', '#2a2826');
  if (tipo === 'granjero') sombrero(K, cab, 'plana', '#6a5e4c');
  if (tipo === 'jefe') sombrero(K, cab, 'visera', '#26304a', CW.filete);
  if (tipo === 'vecina' && semilla % 2) sombrero(K, cab, 'cloche', '#6a5a50');
  if (nino) etiquetaYMascara(K, tronco, { etiqueta: etiqueta ?? true, mascara: mascara ?? true });
  if (tipo === 'wvs') tronco.add(pon(new THREE.Group(), K.malla(K.caja(0.06, 0.04, 0.01), CW.burdeo, { sinTinta: true }), -0.08, 0.27, 0.15));   // la insignia
  if (nino && (conMaleta ?? semilla % 2 === 0)) { const m = maleta(K, { color: semilla % 3 ? CW.maleta : CW.maletaL }); m.rotation.y = Math.PI / 2; m.position.set(0, -0.14, 0.02); p.sostener(m, 'I'); }
  p.anim(0, { pose, instantaneo: true, ...e });
  p.obj.position.set(x, 0, z); p.obj.rotation.y = rot;
  p.obj.userData.persona = p; p.obj.userData.pose = pose; p.obj.userData.e = e;
  return p.obj;
}
