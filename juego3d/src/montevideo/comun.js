/* ============================================================
   montevideo/comun
   Lo que comparten las piezas de Montevideo (época id 20, la red y la pandemia, 1995-2020: el Plan Ceibal y la casa
   que se vuelve aula; docs/era20-plan.md). Aquí viven: la paleta (el gris claro y el ocre del Palacio Salvo, las fachadas
   bajas de colores gastados del barrio, el Río de la Plata color de león, el granito rosado del muro de la rambla, los
   plátanos, los paraísos, el ceibo y las palmeras de la plaza, el cielo amplio), sus texturas (el muro gastado, la fachada
   del Salvo con su grilla de ventanas y balcones, encendidas o no, el agua del río de día y al atardecer, el granito, la
   baldosa de la vereda, la pantalla de la laptop con la lección, la bandera y el escudo de la escuela), LA CASA DEL BARRIO
   paramétrica (la fachada continua de una o dos plantas con su zócalo, la puerta alta, la ventana con reja, el pretil, la
   azotea con el tanque, el jardincito del frente; LA VENTANA en tres estados, encendida, apagándose o apagada, y el
   RASGO DE CONEXIÓN que se ve sin letrero: la antena de wifi y la laptop en la ventana, la lucecita de un celular, la
   antena de varillas con el parpadeo azul de la tele, o nada), LA ESCUELA PÚBLICA (el escudo, la bandera, el portón, la
   antena), la rambla con su muro, el río, los árboles, LA GENTE de 2007-2020 (niñas y niños con túnica blanca y moña azul,
   la maestra de túnica, madres, padres, abuelos, el repartidor en bicicleta) y LOS OBJETOS: la laptop XO verde y blanca con
   sus dos antenas tipo orejas (genérica, sin logotipos), el celular, la tele, la radio, el termo y el mate, el cuadernillo,
   la canasta de alimentos y el tapabocas colgado.
   ESCALA: 1 = una baldosa; un adulto mide ~0,9 y un niño ~0,65 (un metro real ≈ 0,52). El frente mira a +z.
   Reutiliza de conwy/comun.js: pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, animarTodo, conSuelo, mirar
   y cinta; de mit/comun.js: lamina, brillo, cable, segmento, silla y mesa. La gente sale de crearPersona (actores.js).
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, animarTodo, conSuelo, mirar, cinta } from '../conwy/comun.js';
import { lamina, brillo, cable, segmento, silla, mesa } from '../mit/comun.js';
import { crearPersona } from '../actores.js';
import { mergeGeometries } from '../../vendor/addons/BufferGeometryUtils.js';

export { pon, caja, propia, textura, fundir, h3, r2, O, matRep, memoGeo, animarTodo, conSuelo, mirar, cinta, lamina, brillo, cable, segmento, silla, mesa };

/* FUNDIR CON COLORES POR VÉRTICE (como en el MIT, Conwy y Angicos; lo usan piezas.js, valle.js y playa.js): todo lo opaco sin textura, en una sola malla */
export function fundirVC(K, obj, grosor = 0.004) {
  obj.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), m = new THREE.Matrix4(), geos = [], quitar = [];
  const andar = o => { for (const h of o.children) {
    if (h.userData.vivo || h.userData.animar || h.userData.persona || h.isLight) continue;
    const mt = h.material, ok = h.isMesh && !h.isInstancedMesh && !h.isSkinnedMesh && !h.userData.tinta && h.visible && mt && !Array.isArray(mt) && !mt.map && !mt.transparent && !mt.vertexColors && !(mt.emissive && mt.emissive.getHex() && mt.emissiveIntensity > 0) && h.children.every(c => c.userData.tinta);
    if (ok) {
      const g = h.geometry.index ? h.geometry.toNonIndexed() : h.geometry.clone();
      for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
      g.applyMatrix4(m.multiplyMatrices(inv, h.matrixWorld));
      const n = g.getAttribute('position').count, cs = new Float32Array(n * 3), c = mt.color; for (let i = 0; i < n; i++) { cs[i * 3] = c.r; cs[i * 3 + 1] = c.g; cs[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); geos.push(g); quitar.push(h);
    } else andar(h);
  } };
  andar(obj); quitar.forEach(h => h.parent.remove(h));
  if (geos.length) { const geo = mergeGeometries(geos, false); geos.forEach(g => g.dispose()); if (geo) { geo.userData.propia = true; obj.add(K.malla(geo, K.mat('#ffffff', { vertexColors: true }), { grosor })); } }
  fundir(K, obj, grosor);
  return obj;
}

/* LA PALETA. El Salvo es un gris claro cálido con molduras ocre; el barrio, fachadas de colores pastel lavados por el sol
   y la sal (ocre, rosa viejo, verde agua, celeste, crema, terracota); el río, marrón claro, «color de león»; el muro de la
   rambla, granito rosado; el pasto de la plaza, verde claro; los plátanos, verde amarillento; el ceibo, rojo. La laptop:
   blanca con el verde lima de sus orejas y su borde. Las túnicas, blancas, con la moña azul. */
export const MV = {
  // el Palacio Salvo
  salvo: '#e2d6bf', salvoL: '#eee5d2', salvoD: '#cdbfa3', salvoS: '#ad9d80', ocre: '#c9a468', ocreL: '#dcbd86', ocreD: '#a4824c',
  cupula: '#c2b59b', cupulaD: '#a39579', vidrio: '#4c5a66', vidrioL: '#6c7e8c', bajos: '#8a7a62',
  // el barrio
  fachadas: ['#e6c49a', '#dba79a', '#a8c7bf', '#c3d4de', '#e8dcbc', '#cf9573', '#dccb85', '#e2b5b8'],
  zocalo: '#8f8478', pretil: '#efe9dd', azotea: '#b5ada0', azoteaD: '#9c9488', puerta: '#6a4a32', puertaV: '#3f5e4a', reja: '#2e2c2a',
  tanque: '#8e9396', tanqueN: '#2f3438', antena: '#9aa0a4',
  // calle, vereda, plaza
  vereda: '#cfc8ba', veredaD: '#b8b0a2', cordon: '#a9a296', asfalto: '#8b8987', asfaltoD: '#767472', linea: '#f0ebd8',
  pasto: '#9cc46c', pastoD: '#87b05c', tierra: '#a8916e', tierraD: '#8a7558', losa: '#9e968a', losaD: '#7d766c',
  // el río y la rambla
  rio: '#b28c5c', rioL: '#caa676', rioD: '#8d6c44', espuma: '#efe4cc', granito: '#c49b8f', granitoL: '#d8b4a8', granitoD: '#9e776d',
  // los árboles
  hoja: '#7da452', hojaL: '#97bd64', hojaD: '#5f8a40', paraiso: '#5d8c48', paraisoL: '#73a35a', palma: '#6c9848', palmaD: '#557c38',
  tronco: '#7a6650', troncoD: '#5a4a3a', troncoPl: '#b9ad94', ceibo: '#c8322a', ceiboL: '#e0503a', jacaranda: '#9584cf', jacarandaL: '#ab9de0',
  // la escuela
  escuela: '#efe7d4', escuelaD: '#d8cdb4', escuelaT: '#7fa6cc', azul: '#2f62b8', oro: '#e5b53a',
  // la laptop y las pantallas
  xoVerde: '#62bb3c', xoVerdeD: '#469b2a', xoBlanco: '#f3f3ef', xoGris: '#d4d6d2', pantalla: '#9fd0ff', pantallaD: '#2c3a48',
  // la gente
  tunica: '#f8f8f5', tunicaD: '#dfe2e4', mona: '#2a5bc4', monaD: '#1d4596', jean: '#3e5a86', jeanL: '#5b78a6', gris: '#5d6068',
  blanco: '#f4f2ec', marino: '#2f3a55', canas: '#d8d4cc',
};
export const TONOS = {
  pasto: ['#9cc46c', '#a3c873', '#94bd66', '#a9cc7a', '#98c06a'],
  vereda: ['#cfc8ba', '#c9c2b3', '#d4cdc0', '#c6bfb0'],
  asfalto: ['#8b8987', '#858381', '#908e8c', '#878583'],
  plaza: ['#d9cfbd', '#d3c9b6', '#ddd4c3', '#cfc5b1'],
  arena: ['#e1cfa6', '#dac79d', '#e5d5b0', '#d5c296'],
};

/* ---------- las texturas ---------- */
/* EL MURO GASTADO: el color de la fachada con manchas más claras y más oscuras (la sal y el sol) y alguna grieta */
export const texMuro = color => textura('mv-muro-' + color, 64, 64, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = h3(i, 1, color.length) * w, y = h3(i, 2) * h, r = 4 + h3(i, 3) * 12; g.fillStyle = h3(i, 4) > 0.5 ? 'rgba(255,250,240,0.16)' : 'rgba(90,70,50,0.09)'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(80,60,40,0.12)'; g.fillRect(0, h - 10, w, 10);           // la humedad del pie
  g.strokeStyle = 'rgba(70,55,40,0.22)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(w * 0.7, 6); g.lineTo(w * 0.74, 18); g.lineTo(w * 0.71, 27); g.stroke();
});
const matMuro = (K, color) => cache(K, 'muro' + color, () => K.matMapa(texMuro(color)));

/* LA FACHADA DEL SALVO: el paño gris claro con sus juntas, la grilla de ventanas (cols × pisos) con el marco claro, la losa
   de cada balcón y su sombra, y las pilastras ocre cada `pil` columnas. Con emis: el mapa de las ventanas encendidas (las
   cálidas y, una de cada tres, el azul de las pantallas), luz = la fracción encendida. */
export function texSalvo(cols, pisos, { emis = false, luz = 0, semilla = 1, pil = 3, balcon = true } = {}) {
  const cw = 20, ph = 26, W = cols * cw, H = pisos * ph;
  return textura(`mv-salvo-${cols}-${pisos}-${pil}-${balcon ? 1 : 0}` + (emis ? `-e${luz}-${semilla}` : ''), W, H, g => {
    if (emis) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    else {
      g.fillStyle = MV.salvo; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(120,100,70,0.1)'; for (let y = 0; y < H; y += 5) g.fillRect(0, y, W, 1);
      for (let c = 0; c <= cols; c += pil) { g.fillStyle = 'rgba(200,164,104,0.55)'; g.fillRect(c * cw - 2, 0, 4, H); g.fillStyle = 'rgba(90,70,40,0.25)'; g.fillRect(c * cw + 2, 0, 1, H); }
    }
    for (let f = 0; f < pisos; f++) for (let c = 0; c < cols; c++) {
      const x = c * cw + 5, y = f * ph + 4, w = cw - 10, h = ph - 10;
      if (emis) {
        if (h3(semilla, f * 31 + c, 7) < luz) { g.fillStyle = h3(c, f, semilla) < 0.38 ? '#8ec8ff' : '#ffd88a'; g.fillRect(x, y, w, h); }
        continue;
      }
      g.fillStyle = 'rgba(255,252,244,0.75)'; g.fillRect(x - 2, y - 2, w + 4, h + 3);
      g.fillStyle = MV.vidrio; g.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(190,210,225,0.35)'; g.fillRect(x + 1, y + 1, w - 2, 3);
      g.fillStyle = 'rgba(240,236,226,0.8)'; g.fillRect(x + w / 2 - 0.5, y, 1, h);
      if (balcon) { g.fillStyle = 'rgba(250,246,236,0.95)'; g.fillRect(x - 3, y + h + 1, w + 6, 2); g.fillStyle = 'rgba(70,55,35,0.35)'; g.fillRect(x - 3, y + h + 3, w + 6, 2); }
    }
  });
}
export const matSalvo = (K, cols, pisos, { luz = 0, semilla = 1, pil = 3, balcon = true } = {}) => cache(K, `salvo${cols}_${pisos}_${luz}_${semilla}_${pil}_${balcon}`, () => {
  const t = texSalvo(cols, pisos, { pil, balcon });
  return luz > 0 ? K.matMapa(t, { emissive: '#ffffff', emissiveMap: texSalvo(cols, pisos, { pil, balcon, emis: true, luz, semilla }), emissiveIntensity: 1 }) : K.matMapa(t);
});
/* un paño de fachada del Salvo (mira a +z, la base en y = 0): w × h con cols × pisos ventanas */
export function panoSalvo(K, w, h, { cols = null, pisos = 6, luz = 0, semilla = 1, pil = 3, balcon = true } = {}) {
  const c = cols ?? Math.max(1, Math.round(w / 0.17)), geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const m = new THREE.Mesh(propia(geo), matSalvo(K, c, pisos, { luz, semilla, pil, balcon })); m.receiveShadow = true;
  return m;
}

/* EL AGUA DEL RÍO DE LA PLATA: el marrón claro «color de león» con las ondas claras; atardecer: el reflejo dorado */
export const texRio = (atardecer = false) => textura('mv-rio' + (atardecer ? '-a' : ''), 128, 128, (g, w, h) => {
  g.fillStyle = atardecer ? '#b48a86' : '#bb986c'; g.fillRect(0, 0, w, h);
  // las manchas lentas del agua (el cielo que se refleja y la turbiedad), y encima las ondas: cortas, en arco
  for (let i = 0; i < 16; i++) { g.fillStyle = h3(i, 6) > 0.45 ? (atardecer ? 'rgba(150,120,190,0.32)' : 'rgba(205,215,220,0.3)') : (atardecer ? 'rgba(240,160,100,0.25)' : 'rgba(150,115,75,0.16)'); g.beginPath(); g.ellipse(h3(i, 7) * w, h3(i, 8) * h, 16 + h3(i, 9) * 24, 5 + h3(i, 5) * 6, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 110; i++) {
    const x = h3(i, 1) * w, y = h3(i, 2) * h, L = 3 + h3(i, 3) * 8;
    g.strokeStyle = atardecer ? (h3(i, 4) > 0.5 ? 'rgba(255,214,150,0.9)' : 'rgba(200,170,230,0.55)') : (h3(i, 4) > 0.3 ? 'rgba(250,244,228,0.75)' : 'rgba(150,118,80,0.35)');
    g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 2.2, x + L, y); g.stroke();
  }
}, { repetir: true });
/* el reflejo encendido (lo que brilla solo, al atardecer) */
const texRioBrillo = () => textura('mv-rio-b', 128, 128, (g, w, h) => {
  g.fillStyle = '#2a1408'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { const x = h3(i, 1) * w, y = h3(i, 2) * h, L = 3 + h3(i, 3) * 9; if (h3(i, 4) <= 0.5) continue; g.strokeStyle = '#ffc070'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + L / 2, y - 2.2, x + L, y); g.stroke(); }
}, { repetir: true });
/* EL GRANITO ROSADO del muro de la rambla: sillares en hiladas con su junta y el grano */
export const texGranito = () => textura('mv-granito', 64, 32, (g, w, h) => {
  g.fillStyle = MV.granitoD; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 2; f++) for (let k = 0; k < 3; k++) { const x = ((f % 2) * 10 + k * 22) % w; g.fillStyle = [MV.granito, MV.granitoL, '#c9a396'][(k + f) % 3]; g.fillRect(x + 1, f * 16 + 1, 20, 14); }
  for (let i = 0; i < 160; i++) { g.fillStyle = h3(i, 7) > 0.5 ? 'rgba(60,40,40,0.35)' : 'rgba(255,240,235,0.4)'; g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 1, 1); }
}, { repetir: true });
/* LA BALDOSA DE LA VEREDA: la grilla gris clara con su junta */
export const texBaldosa = () => textura('mv-baldosa', 32, 32, (g, w, h) => {
  g.fillStyle = MV.veredaD; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? MV.vereda : '#d3ccbf'; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); }
}, { repetir: true });
/* LA PANTALLA DE LA LAPTOP: la lección (la barra azul de arriba, una imagen, renglones) o la barra de búsqueda con el
   cursor (el cierre de la época) */
export const texPantallaXO = (modo = 'leccion') => textura('mv-pant-' + modo, 96, 72, (g, w, h) => {
  g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, w, h);
  if (modo === 'busqueda') {
    g.fillStyle = '#dfe6ee'; g.fillRect(0, 0, w, 10);
    g.strokeStyle = '#6a86a8'; g.lineWidth = 2; g.strokeRect(12, 30, w - 24, 12);
    g.fillStyle = '#2a3a50'; g.fillRect(16, 33, 22, 6); g.fillRect(40, 33, 2, 6);
    return;
  }
  g.fillStyle = '#3d7ad0'; g.fillRect(0, 0, w, 12);
  g.fillStyle = '#ffffff'; g.fillRect(4, 4, 20, 4);
  g.fillStyle = '#9cc46c'; g.fillRect(6, 18, 30, 22); g.fillStyle = '#e8b84a'; g.beginPath(); g.arc(14, 26, 5, 0, 7); g.fill();
  g.fillStyle = '#5a6a7e'; for (let i = 0; i < 6; i++) g.fillRect(42, 18 + i * 7, 22 + h3(i, 3) * 26, 3);
  for (let i = 0; i < 3; i++) g.fillRect(6, 48 + i * 7, 50 + h3(i, 5) * 30, 3);
});
/* LA BANDERA DE URUGUAY: nueve franjas (cinco blancas, cuatro azules) y el cantón blanco con el Sol de Mayo */
export const texBandera = () => textura('mv-bandera', 96, 64, (g, w, h) => {
  const fh = h / 9;
  for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#2f5fb5' : '#ffffff'; g.fillRect(0, i * fh, w, fh + 0.5); }
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w * 0.36, fh * 5);
  const cx = w * 0.18, cy = fh * 2.5; g.strokeStyle = '#e5b53a'; g.lineWidth = 1.6;
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, r0 = 6.5, r1 = k % 2 ? 11 : 13; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
  g.fillStyle = '#e5b53a'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
});
/* EL ESCUDO de la escuela (simplificado: el óvalo en cuatro cuarteles azul y blanco con sus figuras apenas sugeridas, el
   sol arriba y los laureles) */
export const texEscudo = () => textura('mv-escudo', 64, 72, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = '#5f8a40'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2, 42, 25, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.save(); g.beginPath(); g.ellipse(w / 2, 40, 17, 21, 0, 0, 7); g.clip();
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f5fb5'; g.fillRect(w / 2, 19, 17, 21); g.fillRect(w / 2 - 17, 40, 17, 21);
  g.fillStyle = '#8a6a3a'; g.fillRect(w / 2 - 12, 26, 9, 2); g.fillRect(w / 2 - 8, 26, 1, 8);                     // la balanza
  g.fillStyle = '#e8e2d0'; g.beginPath(); g.moveTo(w / 2 + 3, 37); g.lineTo(w / 2 + 9, 26); g.lineTo(w / 2 + 15, 37); g.fill();   // el cerro
  g.fillStyle = '#e8e2d0'; g.fillRect(w / 2 - 14, 46, 10, 5);                                                 // el caballo
  g.fillStyle = '#8a6a3a'; g.fillRect(w / 2 + 3, 48, 10, 5);                                                  // el buey
  g.restore();
  g.strokeStyle = '#c9a03a'; g.lineWidth = 2; g.beginPath(); g.ellipse(w / 2, 40, 17, 21, 0, 0, 7); g.stroke();
  g.fillStyle = '#e5b53a'; g.beginPath(); g.arc(w / 2, 13, 7, 0, 7); g.fill();
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; g.fillRect(w / 2 + Math.cos(a) * 9 - 1, 13 + Math.sin(a) * 9 - 1, 2, 2); }
});

const MATS = new WeakMap();
function cache(K, clave, f) { let m = MATS.get(K); if (!m) MATS.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); }
export const matGranito = (K, ru = 1, rv = 1) => matRep(K, 'mv-granito', texGranito(), ru, rv);
export const matPantallaXO = (K, modo = 'leccion', encendida = true) => cache(K, 'pxo' + modo + encendida, () => {
  if (!encendida) return K.mat(MV.pantallaD);
  const t = texPantallaXO(modo); return K.matMapa(t, { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.85 });
});

/* ---------- el suelo, la vereda, el río y la rambla ---------- */
/* el suelo con su losa: 'pasto', 'vereda', 'asfalto', 'plaza' o 'arena'; en baldosas */
export function suelo(K, w, d, x = 0, z = 0, { tipo = 'pasto', semilla = 1, losa = true, y = 0 } = {}) {
  const g = new THREE.Group(), T = TONOS[tipo] || TONOS.pasto;
  const geo = new THREE.PlaneGeometry(w, d, Math.max(1, Math.ceil(w * 2)), Math.max(1, Math.ceil(d * 2))).toNonIndexed(); geo.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 3) {
    const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
    c.set(T[Math.floor(h3(Math.floor(px * 2), Math.floor(pz * 2), semilla) * T.length)]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, y, z); g.add(top);
  if (losa) {
    const capa = (y0, y1, color) => { const b = K.malla(K.caja(r2(w), r2(y1 - y0), r2(d)), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, y + (y0 + y1) / 2, z); g.add(b); };
    capa(-0.08, -0.006, tipo === 'pasto' || tipo === 'arena' ? MV.tierra : MV.losa); capa(-0.26, -0.08, MV.tierraD); capa(-0.4, -0.26, MV.losaD);
  }
  return g;
}
/* una franja plana encima del suelo (la línea de la calle, un cantero) */
export const franja = (K, w, d, x, z, color = MV.vereda, y = 0.006) => pon(new THREE.Group(), K.malla(K.caja(r2(w), 0.012, r2(d)), color, { sinTinta: true, sombra: false }), x, y, z).parent;
/* LA VEREDA: la losa de baldosas levantada `alto` sobre la calle, con el cordón de piedra del lado de +z */
export function vereda(K, w, d, x, z, { alto = 0.06, cordon = true } = {}) {
  const g = new THREE.Group();
  const top = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), matRep(K, 'mv-baldosa', texBaldosa(), w / 0.28, d / 0.28)); top.position.set(x, alto + 0.001, z); top.receiveShadow = true; g.add(top);
  pon(g, K.malla(K.caja(r2(w), alto, r2(d)), MV.veredaD, { grosor: 0.002, sombra: false }), x, alto / 2, z);
  if (cordon) pon(g, K.malla(K.caja(r2(w), r2(alto + 0.004), 0.05), MV.cordon, O(0.0012)), x, (alto + 0.004) / 2, z + d / 2 - 0.025);
  return g;
}
/* LA CALLE: el asfalto con la línea discontinua del centro (a lo largo de x) */
export function calle(K, w, d, x, z, { semilla = 2, linea = true } = {}) {
  const g = suelo(K, w, d, x, z, { tipo: 'asfalto', semilla });
  if (linea) for (let i = 0; i < Math.floor(w / 0.5); i++) g.add(franja(K, 0.24, 0.025, x - w / 2 + 0.25 + i * 0.5, z, MV.linea, 0.008));
  return g;
}
/* EL RÍO: el agua color de león (w a lo largo de x, d de ancho), el lecho que se ve en el corte de la losa. atardecer: el
   reflejo dorado que brilla solo. → Group (el agua en y = nivel) */
export function rio(K, w, d, x = 0, z = 0, { atardecer = false, nivel = -0.22 } = {}) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
  const extra = atardecer ? { emissive: '#ffffff', emissiveMap: texRioBrillo(), emissiveIntensity: 0.85 } : {};
  const ag = new THREE.Mesh(propia(geo), matRep(K, 'mv-rio' + (atardecer ? '-a' : ''), texRio(atardecer), w / 1.1, d / 1.1, extra)); ag.position.set(x, nivel, z); ag.receiveShadow = true; g.add(ag);
  pon(g, K.malla(K.caja(r2(w), r2(0.4 + nivel), r2(d)), MV.rioD, { grosor: 0.025, sombra: false, recibe: false }), x, (nivel - 0.4) / 2 - 0.003, z);
  return g;
}
/* EL CAMINO DEL SOL en el agua (el atardecer): la estela de destellos dorados que va hacia el sol, a lo largo de x, de
   largo L y ancho w; brilla sola. Se pone justo sobre el agua. */
export function caminoSol(K, L = 3, w = 0.5) {
  const t = textura('mv-camino-sol', 128, 32, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const x = h3(i, 1) * W, y = H / 2 + (h3(i, 2) - 0.5) * H * (0.3 + 0.7 * x / W), l = 2 + h3(i, 3) * 7; g.fillStyle = h3(i, 4) > 0.4 ? 'rgba(255,226,150,0.95)' : 'rgba(255,170,90,0.85)'; g.fillRect(x, y, l, 1.6); }
  });
  const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(L, w).rotateX(-Math.PI / 2)), cache(K, 'camino-sol', () => K.mat('#ffd890', { map: t, transparent: true, emissive: '#ffc070', emissiveMap: t, emissiveIntensity: 1, depthWrite: false })));
  m.renderOrder = 2;
  return m;
}
/* LA RAMBLA: la vereda ancha de baldosas que sigue la costa, el MURO de granito rosado con su coronamiento (el pretil
   donde se sienta la gente) y, del otro lado, la caída al agua. La costa se curva: el muro va por z = z0 + curva · u²
   (u de -1 a 1 a lo largo de x). lado: +1 el río queda hacia +z (la rambla vista desde la ciudad, de frente al río), -1
   el río queda hacia -z (el río al fondo). → Group con userData.zMuro(x) */
/* huecos: las x (locales) donde el muro se abre a la altura de la vereda para una escalera que baja al agua (la playa): el tramo que
   la contiene queda sin pretil, con un pilar a cada lado */
export function rambla(K, { L = 6, ancho = 0.7, curva = 0.4, z0 = 0, x0 = 0, lado = 1, alto = 0.2, faroles = 4, bancos = 0, huecos = [] } = {}) {
  const g = new THREE.Group(), n = 24, zM = x => z0 + curva * Math.pow((x - x0) / (L / 2), 2);
  // la vereda: una cinta entre el muro y la línea de adentro
  const pos = [], uv = [];
  for (let i = 0; i < n; i++) {
    const xa = x0 - L / 2 + L * i / n, xb = x0 - L / 2 + L * (i + 1) / n, za = zM(xa), zb = zM(xb), ia = za - lado * ancho, ib = zb - lado * ancho, y = 0.045;
    const q = lado > 0 ? [[xa, ia], [xa, za], [xb, zb], [xb, ib]] : [[xa, za], [xa, ia], [xb, ib], [xb, zb]];
    [[0, 1, 2], [0, 2, 3]].forEach(t => t.forEach(k => { pos.push(q[k][0], y, q[k][1]); uv.push(q[k][0] / 0.3, q[k][1] / 0.3); }));
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const tb = texBaldosa().clone(); tb.needsUpdate = true;
  const cin = new THREE.Mesh(propia(geo), cache(K, 'rambla-bald', () => K.matMapa(tb))); cin.receiveShadow = true; g.add(cin);
  // el muro, en tramos: el granito con su coronamiento claro, de alto `alto` sobre la vereda y bajando hasta el agua
  for (let i = 0; i < n; i++) {
    const xa = x0 - L / 2 + L * i / n, xb = x0 - L / 2 + L * (i + 1) / n, za = zM(xa), zb = zM(xb), Lt = Math.hypot(xb - xa, zb - za), ry = -Math.atan2(zb - za, xb - xa);
    const abierto = huecos.some(h => h >= xa && h < xb), sobre = abierto ? 0 : alto;
    const hT = sobre + 0.045 + 0.24;
    const m = K.malla(K.caja(r2(Lt + 0.01), r2(hT), 0.09), matGranito(K, Lt / 0.3, 1), O(0.0012)); m.position.set((xa + xb) / 2, sobre + 0.045 - hT / 2, (za + zb) / 2 + lado * 0.045); m.rotation.y = ry; g.add(m);
    if (abierto) for (const [xp, zp] of [[xa, za], [xb, zb]]) {   // el hueco de la escalera: un pilar con su remate a cada lado
      pon(g, K.malla(K.caja(0.1, r2(alto + 0.05), 0.11), matGranito(K, 0.4, 1), O(0.0012)), xp, 0.045 + (alto + 0.05) / 2 - 0.02, zp + lado * 0.045);
      pon(g, K.malla(K.caja(0.13, 0.03, 0.14), MV.granitoL, { grosor: 0.001 }), xp, alto + 0.09, zp + lado * 0.045);
    } else { const c = K.malla(K.caja(r2(Lt + 0.012), 0.03, 0.12), MV.granitoL, { grosor: 0.001 }); c.position.set((xa + xb) / 2, alto + 0.06, (za + zb) / 2 + lado * 0.045); c.rotation.y = ry; g.add(c); }
    // el relleno bajo la vereda (la costa sigue la curva: el suelo de la escena llega solo hasta la línea de adentro)
    const r = K.malla(K.caja(r2(Lt + 0.01), 0.44, r2(ancho)), MV.losa, { grosor: 0.001, sombra: false }); r.position.set((xa + xb) / 2, 0.04 - 0.22, (za + zb) / 2 - lado * ancho / 2); r.rotation.y = ry; g.add(r);
  }
  // los faroles de la rambla y los bancos, del lado de adentro
  for (let i = 0; i < faroles; i++) { const x = x0 - L / 2 + L * (i + 0.5) / faroles, f = farol(K); f.position.set(x, 0.045, zM(x) - lado * (ancho - 0.1)); g.add(f); }
  for (let i = 0; i < bancos; i++) { const x = x0 - L / 2 + L * (i + 1) / (bancos + 1), b = banco(K); b.position.set(x, 0.045, zM(x) - lado * (ancho - 0.22)); b.rotation.y = lado > 0 ? 0 : Math.PI; g.add(b); }
  g.userData.zMuro = zM;
  return g;
}
/* EL FAROL de la rambla: la columna gris oscura con su brazo y el farol; encendido, brilla */
export function farol(K, { h = 0.85, encendido = false } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.016, 0.024, h, 6), '#4a4e52', O(0.0012)), 0, h / 2, 0);
  pon(g, K.malla(K.caja(0.12, 0.012, 0.012), '#4a4e52', { sinTinta: true }), 0.05, h, 0);
  pon(g, K.malla(K.esfera(0.04, 0.5), encendido ? brillo(K, '#ffe0a0', 1) : K.mat('#f0eadc'), { sinTinta: true }), 0.1, h - 0.03, 0);
  return g;
}
/* EL BANCO de plaza: las tablas verdes sobre el hierro (mira a +z) */
export function banco(K, { L = 0.42, color = '#5e7f52' } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.02, 0.12, 0.12), '#3a3a3a', { sinTinta: true }), s * (L / 2 - 0.03), 0.06, 0);
  pon(g, K.malla(K.caja(L, 0.018, 0.12), color, O(0.001)), 0, 0.125, 0);
  pon(g, K.malla(K.caja(L, 0.07, 0.014), color, O(0.001)), 0, 0.19, -0.06).rotation.x = -0.15;
  return g;
}
/* EL POSTE de luz y de cables (hormigón, con su travesaño): userData.punta, donde se cuelgan los cables */
export function poste(K, { h = 1.15 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.02, 0.03, h, 6), '#a8a298', O(0.0012)), 0, h / 2, 0);
  pon(g, K.malla(K.caja(0.22, 0.02, 0.02), '#8a847a', { sinTinta: true }), 0, h - 0.06, 0);
  g.userData.punta = [0, h - 0.06, 0];
  return g;
}
/* UN CABLE COLGADO entre dos puntos (con su flecha): la fibra, la luz, el teléfono */
export function colgar(K, a, b, { flecha = 0.08, r = 0.005, color = '#26262a' } = {}) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - flecha, (a[2] + b[2]) / 2];
  return cable(K, [a, [(a[0] + m[0]) / 2, (a[1] + m[1]) / 2 - flecha * 0.35, (a[2] + m[2]) / 2], m, [(b[0] + m[0]) / 2, (b[1] + m[1]) / 2 - flecha * 0.35, (b[2] + m[2]) / 2], b], { r, color });
}

/* ---------- los árboles ---------- */
function copa(K, g, s, semilla, cols, { y0 = 0.7, ancho = 0.4, chata = 0.8, n = 6 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + h3(semilla, i) * 0.6, d = i ? ancho * (0.45 + h3(i, semilla) * 0.25) : 0, rr = ancho * (i ? 0.62 : 0.8) * (0.9 + h3(semilla, i, 2) * 0.2);
    const m = K.malla(K.esfera(1, 0.55), cols[i % cols.length], O(0.004)); m.scale.set(rr * s, rr * chata * s, rr * s);
    m.position.set(Math.sin(a) * d * s, (y0 + (i ? 0.04 + h3(i, 4) * 0.12 : 0.12)) * s, Math.cos(a) * d * s); g.add(m);
  }
}
/* EL ÁRBOL: 'platano' (el de las veredas de Montevideo: el tronco claro manchado y la copa ancha verde amarillenta),
   'paraiso' (la copa redonda y oscura), 'palmera' (la de la plaza: el tronco alto y el penacho), 'ceibo' (el árbol de la
   flor nacional, bajo y torcido, con sus flores rojas; el nombre del Plan) y 'jacaranda' (la flor violeta de la primavera) */
export function arbol(K, s = 1, semilla = 1, { especie = 'platano' } = {}) {
  const g = new THREE.Group();
  if (especie === 'palmera') {
    const h = 1.35 * s;
    for (let i = 0; i < 6; i++) pon(g, K.malla(K.cilindro(0.045 * s * (1 - i * 0.04), 0.05 * s * (1 - i * 0.04), h / 6 + 0.01, 7), i % 2 ? MV.tronco : MV.troncoD, O(0.0015)), Math.sin(i * 0.4) * 0.02 * s, h / 12 + i * h / 6, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + semilla, f = K.malla(K.cono(0.07 * s, 0.5 * s, 4), i % 2 ? MV.palma : MV.palmaD, O(0.0015)); f.scale.set(1, 1, 0.3); f.position.set(Math.sin(a) * 0.2 * s, h + 0.02 * s, Math.cos(a) * 0.2 * s); f.rotation.set(Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9, 'XZY'); g.add(f); }
    pon(g, K.malla(K.esfera(0.08 * s, 0.5), MV.palmaD, O(0.0015)), 0, h + 0.03 * s, 0);
  } else if (especie === 'ceibo') {
    g.add(cinta(K, [0, 0, 0], [0.08 * s, 0.32 * s, 0.03 * s], 0.05 * s, MV.troncoD, { gr: 0.0015 }));
    g.add(cinta(K, [0.06 * s, 0.25 * s, 0], [-0.1 * s, 0.45 * s, 0.05 * s], 0.035 * s, MV.troncoD, { gr: 0.0012 }));
    copa(K, g, s, semilla, [MV.hojaD, MV.hoja, MV.paraiso], { y0: 0.45, ancho: 0.34, chata: 0.75, n: 5 });
    for (let i = 0; i < 16; i++) { const a = i * 2.39 + semilla, rr = 0.18 + h3(i, semilla) * 0.16; pon(g, K.malla(K.esfera(0.035 * s, 0.4), i % 3 ? MV.ceibo : MV.ceiboL, { sinTinta: true }), Math.sin(a) * rr * s, (0.5 + h3(i, 3) * 0.28) * s, Math.cos(a) * rr * s); }
  } else if (especie === 'paraiso') {
    pon(g, K.malla(K.cilindro(0.04 * s, 0.06 * s, 0.5 * s, 7), MV.tronco, O(0.002)), 0, 0.25 * s, 0);
    copa(K, g, s, semilla, [MV.paraiso, MV.paraisoL, MV.hojaD], { y0: 0.68, ancho: 0.38, chata: 0.92, n: 6 });
  } else if (especie === 'jacaranda') {
    g.add(cinta(K, [0, 0, 0], [0, 0.5 * s, 0], 0.045 * s, MV.troncoD, { gr: 0.0015 }));
    copa(K, g, s, semilla, [MV.jacaranda, MV.jacarandaL, '#8676c0'], { y0: 0.78, ancho: 0.44, chata: 0.7, n: 7 });
  } else {
    // el plátano: el tronco claro con manchas, que se abre en dos, y la copa ancha
    g.add(cinta(K, [0, 0, 0], [0, 0.55 * s, 0], 0.055 * s, MV.troncoPl, { gr: 0.002 }));
    for (const sx of [-1, 1]) g.add(cinta(K, [0, 0.5 * s, 0], [sx * 0.16 * s, 0.85 * s, sx * 0.04 * s], 0.035 * s, MV.troncoPl, { gr: 0.0015 }));
    for (let i = 0; i < 3; i++) pon(g, K.malla(K.caja(0.03 * s, 0.05 * s, 0.01), '#8a8270', { sinTinta: true }), 0.012 * s, (0.15 + i * 0.13) * s, 0.052 * s);
    copa(K, g, s, semilla, [MV.hoja, MV.hojaL, MV.hojaD], { y0: 0.98, ancho: 0.5, chata: 0.66, n: 7 });
  }
  g.rotation.y = h3(semilla, 9) * 6.28;
  return g;
}

/* ---------- la bandera ---------- */
/* LA BANDERA DE URUGUAY en su mástil, flameando (el paño se anima) */
export function bandera(K, { h = 1.3, ancho = 0.42, vel = 1, semilla = 0 } = {}) {
  const g = new THREE.Group(), alto = ancho * 2 / 3;
  pon(g, K.malla(K.cilindro(0.01, 0.016, h, 6), '#e8e6e0', O(0.0015)), 0, h / 2, 0);
  pon(g, K.malla(K.esfera(0.022, 0.4), MV.oro, { sinTinta: true }), 0, h + 0.015, 0);
  const geo = propia(new THREE.PlaneGeometry(ancho, alto, 8, 2)); geo.translate(ancho / 2, 0, 0);
  const base = Float32Array.from(geo.getAttribute('position').array);
  const pano = new THREE.Mesh(geo, cache(K, 'bandera', () => K.matMapa(texBandera(), { side: THREE.DoubleSide }))); pano.position.set(0.01, h - alto / 2 - 0.02, 0); pano.rotation.y = -0.35; pano.castShadow = true;
  pano.userData.vivo = true;
  pano.userData.animar = t => {
    const p = geo.getAttribute('position');
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], u = x / ancho; p.setZ(i, Math.sin(x * 9 - (t + semilla) * 4.2 * vel) * 0.06 * ancho * u * 2 + u * u * 0.05 * ancho); p.setY(i, base[i * 3 + 1] - u * u * 0.04 * alto); }
    p.needsUpdate = true;
  };
  pano.userData.animar(0); g.add(pano);
  return g;
}

/* ---------- LOS OBJETOS ---------- */
/* LA LAPTOP XO (genérica, sin logotipos): la base blanca con el borde verde, el teclado de membrana, el panel táctil ancho,
   la manija verde del frente; la tapa blanca con su marco verde, la pantalla con la lección y las DOS ANTENAS VERDES TIPO
   OREJAS a los lados de la bisagra (levantadas: abre la red; plegadas: cierran la tapa). s = 1: ~0,17 de ancho (exagerada
   un tercio para que se lea a escala de juego). abierta: el ángulo de la tapa. → Group (apoya en y = 0, la pantalla mira
   a +z, el usuario se sienta en +z) */
export function xo(K, { s = 1, abierta = true, encendida = true, orejas = true, modo = 'leccion' } = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.scale.setScalar(s);
  const W = 0.17, D = 0.155, H = 0.02;
  pon(b, K.malla(K.caja(W, H, D), MV.xoBlanco, O(0.0008)), 0, H / 2, 0);
  pon(b, K.malla(K.caja(r2(W + 0.008), 0.008, r2(D + 0.008)), MV.xoVerde, { sinTinta: true }), 0, 0.006, 0);                     // el borde verde
  pon(b, K.malla(K.caja(0.07, 0.01, 0.018), MV.xoVerde, O(0.0006)), 0, 0.008, D / 2 + 0.008);                                   // la manija
  if (abierta) {
    pon(b, K.malla(K.caja(0.15, 0.003, 0.07), '#e6e8e2', { sinTinta: true }), 0, H + 0.0015, -0.02);                           // el teclado de membrana
    for (let f = 0; f < 4; f++) pon(b, K.malla(K.caja(0.14, 0.001, 0.004), '#9aa09a', { sinTinta: true }), 0, H + 0.0035, -0.048 + f * 0.017);
    pon(b, K.malla(K.caja(0.15, 0.002, 0.035), MV.xoVerde, { sinTinta: true }), 0, H + 0.001, 0.045);                          // el panel táctil
  }
  const tapa = new THREE.Group(); tapa.position.set(0, H, -D / 2 + 0.005); b.add(tapa);
  pon(tapa, K.malla(K.caja(W, 0.13, 0.012), MV.xoBlanco, O(0.0008)), 0, 0.065, -0.006);
  pon(tapa, K.malla(K.caja(r2(W + 0.006), 0.136, 0.006), MV.xoVerde, { sinTinta: true }), 0, 0.065, -0.011);                  // el marco verde de atrás
  const p = lamina(K, matPantallaXO(K, modo, encendida), 0.12, 0.09); p.position.set(0, 0.068, 0.0005); tapa.add(p);
  tapa.rotation.x = abierta ? -(typeof abierta === 'number' ? abierta : 1.85) + Math.PI / 2 : Math.PI / 2;
  if (orejas) for (const sx of [-1, 1]) {
    const o = new THREE.Group(); o.position.set(sx * (W / 2 - 0.004), H + 0.004, -D / 2 + 0.004); b.add(o);
    const m = K.malla(K.caja(0.012, 0.055, 0.03), MV.xoVerde, O(0.0006)); m.position.y = 0.027; o.add(m);
    pon(o, K.malla(K.cilindro(0.015, 0.015, 0.012, 10), MV.xoVerde, { sinTinta: true }), 0, 0.055, 0).rotation.z = Math.PI / 2;
    o.rotation.z = abierta ? -sx * 0.12 : -sx * Math.PI / 2;
  }
  g.userData = { pantalla: p, tapa };
  return g;
}
/* EL CELULAR: el cuerpo oscuro con la pantalla que brilla (de pie, la pantalla a +z) */
export function celular(K, { encendido = true, s = 1 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.04 * s, 0.075 * s, 0.008 * s), '#2a2c30', O(0.0005)), 0, 0.0375 * s, 0);
  pon(g, K.malla(K.caja(0.032 * s, 0.062 * s, 0.002), encendido ? brillo(K, '#a8d8ff', 0.9) : K.mat('#1a1c20'), { sinTinta: true }), 0, 0.0375 * s, 0.005 * s);
  return g;
}
/* LA TELE (la de tubo que había en casi todas las casas en 2007-2020): la caja gris oscura, la pantalla azul y su mueble */
export function tele(K, { encendida = true } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.26, 0.14, 0.16), '#6a5440', O(0.0012)), 0, 0.07, 0);
  pon(g, K.malla(K.caja(0.22, 0.17, 0.17), '#3a3c40', O(0.0012)), 0, 0.225, 0);
  pon(g, K.malla(K.caja(0.16, 0.13, 0.1), '#33353a', O(0.001)), 0, 0.225, -0.12);
  pon(g, K.malla(K.caja(0.17, 0.125, 0.004), encendida ? brillo(K, '#7ab0ff', 0.95) : K.mat('#2a3038'), { sinTinta: true }), -0.015, 0.225, 0.087);
  return g;
}
/* LA RADIO: la caja con el parlante, el dial y la antena telescópica */
export function radio(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.16, 0.09, 0.06), '#8a3a2a', O(0.001)), 0, 0.045, 0);
  pon(g, K.malla(K.cilindro(0.028, 0.028, 0.004, 12), '#3a3430', { sinTinta: true }), -0.035, 0.045, 0.031).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.caja(0.05, 0.02, 0.004), '#e8dcb0', { sinTinta: true }), 0.04, 0.055, 0.031);
  const an = K.malla(K.cilindro(0.003, 0.003, 0.2, 4), '#c8ccd0', { sinTinta: true }); an.position.set(0.06, 0.18, 0); an.rotation.z = -0.4; g.add(an);
  return g;
}
/* EL TERMO Y EL MATE: el termo (el cuerpo de metal, la tapa) y el mate de calabaza con la yerba y la bombilla */
export function termoMate(K, { termo = true, mate = true } = {}) {
  const g = new THREE.Group();
  if (termo) { pon(g, K.malla(K.cilindro(0.028, 0.028, 0.17, 10), '#3d6a5a', O(0.0008)), 0, 0.085, 0); pon(g, K.malla(K.cilindro(0.022, 0.026, 0.035, 10), '#2a2c2e', O(0.0006)), 0, 0.188, 0); }
  if (mate) {
    const m = new THREE.Group(); m.position.set(termo ? 0.07 : 0, 0, 0); g.add(m);
    pon(m, K.malla(K.esfera(0.032, 0.6), '#7a5232', O(0.0008)), 0, 0.03, 0).scale.set(1, 1.1, 1);
    pon(m, K.malla(K.cilindro(0.022, 0.022, 0.008, 10), '#c8ccd0', { sinTinta: true }), 0, 0.062, 0);
    pon(m, K.malla(K.cilindro(0.02, 0.02, 0.004, 10), '#7a9a3a', { sinTinta: true }), 0, 0.063, 0);
    const bo = K.malla(K.cilindro(0.003, 0.003, 0.09, 4), '#d8dce0', { sinTinta: true }); bo.position.set(0.01, 0.09, 0); bo.rotation.z = -0.25; m.add(bo);
  }
  return g;
}
/* EL CUADERNILLO de papel (la pila de cuadernillos impresos que la escuela repartía en 2020): n en pila */
export function cuadernillo(K, { n = 1, color = '#e8b84a' } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const c = K.malla(K.caja(0.1, 0.008, 0.14), i % 2 ? '#f4f0e4' : color, O(0.0005)); c.position.set(h3(i, 1) * 0.01, 0.004 + i * 0.009, h3(i, 2) * 0.01); c.rotation.y = (h3(i, 3) - 0.5) * 0.2; g.add(c); }
  pon(g, K.malla(K.caja(0.06, 0.001, 0.02), '#3a5aa8', { sinTinta: true }), 0, n * 0.009 + 0.001, -0.04);
  return g;
}
/* LA CANASTA DE ALIMENTOS: la caja de cartón abierta con el paquete de arroz, la botella de aceite, los fideos y la leche */
export function canasta(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.2, 0.12, 0.14), '#c49a62', O(0.001)), 0, 0.06, 0);
  for (const s of [-1, 1]) { const t = K.malla(K.caja(0.2, 0.004, 0.06), '#b88c56', { sinTinta: true }); t.position.set(0, 0.13, s * 0.085); t.rotation.x = s * 0.9; g.add(t); }
  pon(g, K.malla(K.caja(0.06, 0.05, 0.04), '#f2efe6', O(0.0005)), -0.05, 0.135, 0);
  pon(g, K.malla(K.cilindro(0.016, 0.018, 0.1, 8), '#e8c43a', O(0.0005)), 0.03, 0.16, -0.02);
  pon(g, K.malla(K.caja(0.05, 0.03, 0.03), '#3a62b8', O(0.0005)), 0.06, 0.125, 0.03);
  return g;
}
/* EL TAPABOCAS colgado de un clavito (en la puerta, en la ventana): el paño celeste con sus elásticos */
export function tapabocas(K, { color = '#cfe4f0' } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.003, 0.003, 0.02, 4), '#5a5a5a', { sinTinta: true }), 0, 0, 0).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.caja(0.07, 0.04, 0.006), color, O(0.0005)), 0, -0.05, 0.006);
  for (const s of [-1, 1]) { const e = K.malla(K.cilindro(0.0015, 0.0015, 0.04, 3), '#f4f4f0', { sinTinta: true }); e.position.set(s * 0.02, -0.022, 0.006); e.rotation.z = s * 0.7; g.add(e); }
  return g;
}
/* LA BICICLETA: dos ruedas, el cuadro, el manubrio y el asiento (a lo largo de x, el frente a +x) */
export function bicicleta(K, { color = '#3a6a9a' } = {}) {
  const g = new THREE.Group(), R = 0.11;
  for (const x of [-0.17, 0.17]) { pon(g, K.malla(K.toro(R, 0.008, Math.PI * 2, 0.6), '#232325', { sinTinta: true }), x, R, 0); pon(g, K.malla(K.cilindro(0.01, 0.01, 0.02, 6), '#aaa', { sinTinta: true }), x, R, 0).rotation.x = Math.PI / 2; }
  const tubo = (a, b2, r = 0.008) => g.add(cinta(K, a, b2, r * 2, color, { sinTinta: true }));
  tubo([-0.17, R, 0], [-0.04, R, 0]); tubo([-0.04, R, 0], [-0.07, 0.3, 0]); tubo([-0.04, R, 0], [0.12, 0.29, 0]); tubo([-0.07, 0.29, 0], [0.12, 0.29, 0]); tubo([0.12, 0.3, 0], [0.17, R, 0]); tubo([-0.17, R, 0], [-0.07, 0.29, 0]);
  pon(g, K.malla(K.caja(0.07, 0.015, 0.035), '#222', { sinTinta: true }), -0.075, 0.31, 0);
  pon(g, K.malla(K.cilindro(0.006, 0.006, 0.14, 5), '#333', { sinTinta: true }), 0.125, 0.33, 0).rotation.x = Math.PI / 2;
  g.userData.asiento = [-0.075, 0.32, 0];
  return g;
}
/* EL TANQUE DE AGUA de la azotea: el cilindro sobre su base de caños */
export function tanque(K, { color = MV.tanque } = {}) {
  const g = new THREE.Group();
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(g, K.malla(K.cilindro(0.006, 0.006, 0.08, 4), '#6a6a6a', { sinTinta: true }), x * 0.05, 0.04, z * 0.05);
  pon(g, K.malla(K.cilindro(0.085, 0.085, 0.15, 12), color, O(0.0012)), 0, 0.155, 0);
  pon(g, K.malla(K.cilindro(0.06, 0.088, 0.03, 12), color, O(0.001)), 0, 0.245, 0);
  return g;
}
/* LA ANTENA DE VARILLAS de la tele (la de techo: el mástil y los travesaños) */
export function antenaVarillas(K, { h = 0.45 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.005, 0.006, h, 4), MV.antena, { sinTinta: true }), 0, h / 2, 0);
  pon(g, K.malla(K.cilindro(0.003, 0.003, 0.3, 4), MV.antena, { sinTinta: true }), 0, h - 0.02, 0).rotation.z = Math.PI / 2;
  for (let i = 0; i < 5; i++) pon(g, K.malla(K.cilindro(0.0025, 0.0025, 0.14 - i * 0.015, 3), MV.antena, { sinTinta: true }), -0.12 + i * 0.06, h - 0.02, 0).rotation.x = Math.PI / 2;
  return g;
}
/* LA ANTENA DE WIFI (el mástil corto con el panel blanco y el cajita del módem) */
export function antenaWifi(K, { h = 0.28 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.006, 0.006, h, 5), MV.antena, { sinTinta: true }), 0, h / 2, 0);
  pon(g, K.malla(K.caja(0.06, 0.09, 0.02), '#f2f2ee', O(0.0008)), 0, h - 0.02, 0.015);
  return g;
}

/* ---------- LA CASA DEL BARRIO ----------
   casa(K, { w, d, pisos: 1 | 2, color, conexion, ventana, jardin, semilla, tanque, puerta: 'izq' | 'der' })
   La fachada continua de Montevideo: el muro de color gastado con su zócalo, la puerta alta de madera con su banderola, la
   VENTANA con su reja, la cornisa y el pretil con balaustres; en dos plantas, el balcón con baranda. Arriba, la azotea
   con el tanque. conexion: 'laptop' (la antena de wifi en la azotea, el cable que baja a la fachada y la XO en el alféizar),
   'celular' (una lucecita chica en la ventana), 'tele' (la antena de varillas y el parpadeo azul), 'radio' (la radio en
   el alféizar y su antena), 'nada'. ventana: 'encendida' (el azul de la pantalla), 'apagandose' (se apaga despacio) o
   'apagada'. → Group (la base en y = 0, el frente a +z) con userData { alto, ventana(estado), cable: [x, y, z] (donde
   llega el cable de la calle), puerta: [x, z] } */
const VENTANA = {
  encendida: { color: '#a8d4ff', emissive: '#6aa8f0', k: 1.05 },
  apagandose: { color: '#6a7c90', emissive: '#4a78b8', k: 0.4 },
  apagada: { color: '#3a434c', emissive: '#000000', k: 0 },
};
export function casa(K, { w = 0.9, d = 0.8, pisos = 1, color = null, conexion = 'nada', ventana = 'apagada', jardin = false, semilla = 1, conTanque = true, puerta = 'izq' } = {}) {
  const g = new THREE.Group(), col = color || MV.fachadas[semilla % MV.fachadas.length];
  const h1 = 0.66, h = pisos === 2 ? h1 + 0.56 : h1, zf = d / 2, sp = puerta === 'izq' ? -1 : 1;
  const cuerpo = K.malla(K.caja(r2(w), r2(h), r2(d)), matMuro(K, col), O(0.0025)); cuerpo.position.set(0, h / 2, 0); g.add(cuerpo);
  pon(g, K.malla(K.caja(r2(w + 0.004), 0.08, 0.012), MV.zocalo, { sinTinta: true }), 0, 0.04, zf + 0.004);              // el zócalo
  // la cornisa y el pretil con sus balaustres
  pon(g, K.malla(K.caja(r2(w + 0.02), 0.03, 0.05), MV.pretil, O(0.001)), 0, h + 0.005, zf + 0.005);
  pon(g, K.malla(K.caja(r2(w), 0.03, 0.04), MV.pretil, O(0.001)), 0, h + 0.13, zf - 0.005);
  const nb = Math.max(3, Math.round(w / 0.07));
  for (let i = 0; i < nb; i++) pon(g, K.malla(K.cilindro(0.008, 0.01, 0.1, 5), MV.pretil, { sinTinta: true }), -w / 2 + 0.05 + i * (w - 0.1) / (nb - 1), h + 0.068, zf - 0.005);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.05, 0.13, 0.05), MV.pretil, O(0.001)), s * (w / 2 - 0.025), h + 0.07, zf - 0.005);
  // la azotea
  pon(g, K.malla(K.caja(r2(w - 0.04), 0.012, r2(d - 0.04)), MV.azotea, { sinTinta: true }), 0, h + 0.006, 0);
  if (conTanque) { const t = tanque(K, { color: h3(semilla, 5) > 0.5 ? MV.tanque : MV.tanqueN }); t.position.set(-sp * w * 0.22, h, -d * 0.18); g.add(t); }
  // la puerta alta con su marco y su banderola
  const xp = sp * (w / 2 - 0.17), hp = 0.46;
  pon(g, K.malla(K.caja(0.22, hp + 0.04, 0.02), MV.pretil, O(0.0008)), xp, (hp + 0.04) / 2, zf + 0.006);
  pon(g, K.malla(K.caja(0.18, hp - 0.08, 0.02), h3(semilla, 2) > 0.5 ? MV.puerta : MV.puertaV, O(0.0008)), xp, (hp - 0.08) / 2 + 0.005, zf + 0.012);
  pon(g, K.malla(K.caja(0.16, 0.06, 0.01), '#4a5a68', { sinTinta: true }), xp, hp - 0.03, zf + 0.018);
  pon(g, K.malla(K.caja(0.004, 0.06, 0.012), MV.reja, { sinTinta: true }), xp, hp - 0.03, zf + 0.022);
  pon(g, K.malla(K.esfera(0.008, 0.3), '#c8a040', { sinTinta: true }), xp - sp * 0.06, 0.22, zf + 0.025);
  // LA VENTANA con su reja (vive aparte: cambia de estado)
  const xv = -sp * (w * 0.2), yv = 0.36, wv = 0.22, hv = 0.3;
  pon(g, K.malla(K.caja(r2(wv + 0.05), r2(hv + 0.05), 0.016), MV.pretil, O(0.0008)), xv, yv, zf + 0.005);
  pon(g, K.malla(K.caja(r2(wv + 0.07), 0.02, 0.05), MV.pretil, O(0.0008)), xv, yv - hv / 2 - 0.03, zf + 0.02);   // el alféizar
  const vid = new THREE.Mesh(propia(new THREE.PlaneGeometry(wv, hv)), K.mat(VENTANA.apagada.color).clone()); vid.position.set(xv, yv, zf + 0.0145); vid.userData.vivo = true; g.add(vid);
  for (let i = 0; i < 6; i++) pon(g, K.malla(K.cilindro(0.004, 0.004, hv + 0.02, 4), MV.reja, { sinTinta: true }), xv - wv / 2 + 0.02 + i * (wv - 0.04) / 5, yv, zf + 0.035);
  for (const y of [yv - hv / 2, yv + hv / 2, yv]) pon(g, K.malla(K.caja(wv + 0.01, 0.008, 0.008), MV.reja, { sinTinta: true }), xv, y, zf + 0.035);
  const fijar = (estado, k = 1) => { const E = VENTANA[estado] || VENTANA.apagada; vid.material.color.set(E.color); vid.material.emissive.set(E.emissive); vid.material.emissiveIntensity = E.k * k; g.userData.estado = estado; };
  // la planta alta: el balcón con su baranda y la puerta ventana
  if (pisos === 2) {
    pon(g, K.malla(K.caja(r2(w * 0.7), 0.025, 0.12), MV.pretil, O(0.001)), 0, h1 + 0.02, zf + 0.06);
    for (let i = 0; i < 9; i++) pon(g, K.malla(K.cilindro(0.003, 0.003, 0.13, 3), MV.reja, { sinTinta: true }), -w * 0.33 + i * w * 0.66 / 8, h1 + 0.1, zf + 0.115);
    pon(g, K.malla(K.caja(r2(w * 0.68), 0.008, 0.008), MV.reja, { sinTinta: true }), 0, h1 + 0.165, zf + 0.115);
    for (const s of [-1, 1]) { pon(g, K.malla(K.caja(0.17, 0.38, 0.016), MV.pretil, O(0.0008)), s * w * 0.2, h1 + 0.25, zf + 0.005); pon(g, K.malla(K.caja(0.13, 0.34, 0.01), '#4a5866', { sinTinta: true }), s * w * 0.2, h1 + 0.24, zf + 0.014); }
  }
  // el rasgo de la conexión
  const ali = [xv, yv - hv / 2 - 0.005, zf + 0.03];
  if (conexion === 'laptop') {
    const a = antenaWifi(K); a.position.set(sp * w * 0.3, h, zf - 0.12); g.add(a);
    const l = xo(K, { s: 0.75 }); l.position.set(ali[0], ali[1], ali[2] - 0.005); l.rotation.y = Math.PI; g.add(l);
    g.add(cable(K, [[sp * (w / 2 - 0.03), h + 0.02, zf + 0.012], [sp * (w / 2 - 0.03), h * 0.5, zf + 0.012], [sp * (w / 2 - 0.08), h * 0.42, zf + 0.012]], { r: 0.005 }));
    pon(g, K.malla(K.caja(0.05, 0.035, 0.015), '#f0f0ec', O(0.0005)), sp * (w / 2 - 0.08), h * 0.42, zf + 0.01);
  } else if (conexion === 'celular') {
    const c = celular(K, { s: 0.8 }); c.position.set(ali[0] + wv * 0.25, ali[1] + 0.006, ali[2] - 0.004); c.rotation.x = -0.3; g.add(c);
  } else if (conexion === 'tele') {
    const a = antenaVarillas(K); a.position.set(sp * w * 0.25, h, -d * 0.05); g.add(a);
  } else if (conexion === 'radio') {
    const r = radio(K); r.scale.setScalar(0.7); r.position.set(ali[0], ali[1], ali[2] - 0.01); g.add(r);
  }
  // el parpadeo azul de la tele: la ventana respira con la luz de la pantalla; la que se apaga, se apaga despacio
  vid.userData.animar = t => {
    const e = g.userData.estado;
    if (conexion === 'tele' && e !== 'apagada') fijar(e, 0.7 + 0.3 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + semilla));
    else if (e === 'apagandose') fijar(e, 0.55 + 0.45 * Math.cos(t * 0.6 + semilla));
  };
  fijar(ventana);
  // el jardincito del frente: el muro bajo con su reja y unas plantas
  if (jardin) {
    const zj = zf + 0.18;
    pon(g, K.malla(K.caja(r2(w), 0.08, 0.04), col, O(0.001)), 0, 0.04, zj + 0.16);
    for (let i = 0; i < 7; i++) pon(g, K.malla(K.cilindro(0.003, 0.003, 0.1, 3), MV.reja, { sinTinta: true }), -w / 2 + 0.06 + i * (w * 0.55 - 0.06) / 6, 0.13, zj + 0.16);
    for (let i = 0; i < 2; i++) pon(g, K.malla(K.esfera(0.06, 0.5), MV.hojaD, O(0.001)), -sp * (w * 0.15 + i * 0.16), 0.05, zj);
    pon(g, K.malla(K.cilindro(0.035, 0.03, 0.06, 8), '#b8643a', O(0.0008)), -sp * w * 0.38, 0.03, zj + 0.06);
  }
  g.userData = Object.assign(g.userData, { alto: h + 0.15, ventana: fijar, cable: [sp * (w / 2 - 0.03), h + 0.02, zf + 0.012], puerta: [xp, zf + 0.12], alfeizar: ali });
  return g;
}
/* el estado de la ventana de una casa (para los guiones de la hoja y del juego) */
export const ventanaEstado = (c, estado) => c.userData.ventana && c.userData.ventana(estado);

/* ---------- LA ESCUELA PÚBLICA ----------
   escuela(K, { w, d, antena, abierta, semilla }): el edificio claro de dos plantas altas con sus ventanales, el portal del
   centro con su escalinata y el portón, el ESCUDO sobre la puerta, la placa con el número, las molduras celestes, el
   pretil; en la vereda, el mástil con LA BANDERA. antena: la antena de la escuela que da internet a la vereda (el Plan
   Ceibal). abierta: el portón abierto (false: cerrado, la escuela de 2020). → Group (la base en y = 0, el frente a +z)
   con userData { puerta: [x, z], alto } */
export function escuela(K, { w = 2.3, d = 1.0, antena = true, abierta = true, bandera: conBandera = true, semilla = 1 } = {}) {
  const g = new THREE.Group(), h = 1.12, zf = d / 2;
  pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), matMuro(K, MV.escuela), O(0.003)), 0, h / 2, 0);
  pon(g, K.malla(K.caja(r2(w + 0.006), 0.1, 0.014), MV.escuelaD, { sinTinta: true }), 0, 0.05, zf + 0.005);
  for (const y of [0.56, h]) pon(g, K.malla(K.caja(r2(w + 0.03), 0.035, 0.05), MV.escuelaT, O(0.0012)), 0, y, zf + 0.01);
  pon(g, K.malla(K.caja(r2(w), 0.12, 0.05), MV.escuela, O(0.0012)), 0, h + 0.075, zf - 0.005);
  pon(g, K.malla(K.caja(r2(w - 0.04), 0.012, r2(d - 0.04)), MV.azotea, { sinTinta: true }), 0, h + 0.006, 0);
  // el cuerpo central del portal, un poco adelantado y más alto, con su frontón
  pon(g, K.malla(K.caja(0.62, h + 0.22, 0.1), MV.escuela, O(0.0025)), 0, (h + 0.22) / 2, zf + 0.05);
  pon(g, K.malla(K.caja(0.66, 0.04, 0.12), MV.escuelaT, O(0.001)), 0, h + 0.22, zf + 0.05);
  // los ventanales de las dos plantas, a los lados del portal
  const n = Math.max(2, Math.round((w / 2 - 0.4) / 0.3));
  for (let p = 0; p < 2; p++) for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const x = s * (0.48 + i * ((w / 2 - 0.6) / Math.max(1, n - 1))), y = p ? 0.84 : 0.31;
    pon(g, K.malla(K.caja(0.2, 0.33, 0.014), MV.blanco, O(0.0008)), x, y, zf + 0.004);
    pon(g, K.malla(K.caja(0.16, 0.29, 0.01), '#52677a', { sinTinta: true }), x, y, zf + 0.01);
    pon(g, K.malla(K.caja(0.16, 0.006, 0.012), MV.blanco, { sinTinta: true }), x, y + 0.04, zf + 0.016);
    pon(g, K.malla(K.caja(0.006, 0.29, 0.012), MV.blanco, { sinTinta: true }), x, y, zf + 0.016);
  }
  // la escalinata y el portón (de dos hojas, verde oscuro)
  for (let k = 0; k < 2; k++) pon(g, K.malla(K.caja(0.56 - k * 0.08, 0.035, 0.12), MV.escuelaD, O(0.001)), 0, 0.0175 + k * 0.035, zf + 0.16 - k * 0.04);
  pon(g, K.malla(K.caja(0.36, 0.52, 0.02), MV.blanco, O(0.0008)), 0, 0.33, zf + 0.104);
  if (abierta) { pon(g, K.malla(K.caja(0.3, 0.46, 0.01), '#2a2e2c', { sinTinta: true }), 0, 0.3, zf + 0.112); for (const s of [-1, 1]) { const hj = K.malla(K.caja(0.15, 0.46, 0.015), MV.puertaV, O(0.0008)); hj.position.set(s * 0.21, 0.3, zf + 0.17); hj.rotation.y = s * 1.2; g.add(hj); } }
  else for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.145, 0.46, 0.015), MV.puertaV, O(0.0008)), s * 0.075, 0.3, zf + 0.115);
  // el escudo sobre la puerta y la placa
  const esc = lamina(K, cache(K, 'escudo', () => K.matMapa(texEscudo(), { transparent: true, alphaTest: 0.3 })), 0.22, 0.25); esc.position.set(0, 0.86, zf + 0.102); g.add(esc);
  pon(g, K.malla(K.caja(0.3, 0.07, 0.01), MV.azul, { sinTinta: true }), 0, 0.64, zf + 0.104);
  pon(g, K.malla(K.caja(0.2, 0.012, 0.004), MV.blanco, { sinTinta: true }), 0, 0.64, zf + 0.11);
  if (antena) { const a = antenaWifi(K, { h: 0.5 }); a.position.set(w / 2 - 0.25, h + 0.01, -0.1); g.add(a); pon(g, K.malla(K.caja(0.06, 0.09, 0.02), '#f2f2ee', O(0.0008)), w / 2 - 0.25, h + 0.42, -0.07).rotation.y = 0.8; }
  if (conBandera) { const b = bandera(K, { semilla }); b.position.set(-w / 2 + 0.25, 0, zf + 0.45); g.add(b); }
  g.userData = { puerta: [0, zf + 0.3], alto: h + 0.22 };
  return g;
}

/* ---------- LA GENTE de 2007-2020 ----------
   gente(K, x, z, giro, { tipo, semilla, pose, e, lleva, tapabocas }) → el objeto de la persona. Giro 0 mira a +z. Tipos:
   'nino' y 'nina' (la escuela pública: LA TÚNICA BLANCA y LA MOÑA AZUL), 'ninoCasa' y 'ninaCasa' (la ropa de casa: el buzo,
   el jean), 'maestra' (la túnica blanca de la maestra), 'madre', 'padre', 'abuelo', 'abuela', 'vecino' y 'repartidor' (la
   campera naranja y la caja en la espalda). lleva: 'xo' (cerrada, de la manija), 'celular', 'mate', 'termo', 'cuadernillo',
   'canasta', 'carpeta'. tapabocas: el tapabocas puesto (2020). */
const BUZOS = ['#d9583a', '#3a7ac0', '#e8b83a', '#5a9a5a', '#8a5ab0', '#e07aa0', '#3a3a48'];
export function opcionesGente(tipo, s = 0) {
  const piel = Math.floor(h3(s, 2) * 3.99), pelos = ['#3a2c22', '#6a4a2e', '#1f1a17', '#a8743a', '#4a3426', '#c99a5a'], colorPelo = pelos[s % pelos.length];
  if (tipo === 'nino') return { edad: 'nino', ropa: 'tunica', colorRopa: MV.tunica, orla: MV.tunicaD, pantalon: s % 2 ? MV.jean : '#4a4e58', zapato: s % 3 ? '#2a2a30' : '#e8e6e0', piel, pelo: s % 2 ? 'corto' : 'revuelto', colorPelo };
  if (tipo === 'nina') return { edad: 'nino', ropa: 'tunica', colorRopa: MV.tunica, orla: MV.tunicaD, pantalon: s % 2 ? '#2c3550' : null, zapato: '#2a2a30', piel, pelo: ['melena', 'trenza', 'moño'][s % 3], colorPelo };
  if (tipo === 'ninoCasa') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: BUZOS[s % BUZOS.length], pantalon: MV.jean, zapato: '#e8e6e0', piel, pelo: 'corto', colorPelo };
  if (tipo === 'ninaCasa') return { edad: 'nino', ropa: 'corta', sinFlecos: true, colorRopa: BUZOS[(s + 3) % BUZOS.length], pantalon: s % 2 ? MV.jeanL : '#3a3a48', zapato: '#e8e6e0', piel, pelo: s % 2 ? 'melena' : 'rizos', colorPelo };
  if (tipo === 'maestra') return { ropa: 'tunica', colorRopa: MV.tunica, orla: MV.tunicaD, pantalon: s % 2 ? MV.marino : '#3a3a40', zapato: '#3a2a20', piel, pelo: s % 2 ? 'melena' : 'moño', colorPelo };
  if (tipo === 'madre') return { ropa: 'corta', sinFlecos: true, colorRopa: ['#b84a5a', '#4a7a8a', '#d8a04a', '#6a5a8a', '#e8e0d0'][s % 5], pantalon: s % 2 ? MV.jean : '#2a2a30', zapato: '#3a2a20', piel, pelo: s % 2 ? 'melena' : 'rizos', colorPelo };
  if (tipo === 'padre' || tipo === 'vecino') return { ropa: 'corta', sinFlecos: true, colorRopa: ['#4a5a7a', '#7a4a3a', '#5a6a4a', '#c8c0b0', '#2a3a4a'][s % 5], pantalon: s % 2 ? MV.jean : '#4a4a50', zapato: '#2a2420', piel, pelo: s % 2 ? 'corto' : 'despeinado', colorPelo, barba: s % 3 === 1 ? colorPelo : false };
  if (tipo === 'abuelo') return { ropa: 'corta', sinFlecos: true, colorRopa: ['#8a7a5a', '#5a6a7a', '#7a5a4a'][s % 3], pantalon: '#5a5a58', zapato: '#2a2420', piel, pelo: 'corto', colorPelo: MV.canas, barba: s % 2 ? MV.canas : false };
  if (tipo === 'abuela') return { edad: 'anciana', ropa: 'falda', colorRopa: ['#6a5a7a', '#8a5a5a', '#5a6a6a'][s % 3], zapato: '#2a2420', piel, pelo: 'moño', colorPelo: MV.canas, chal: '#c8b8a0' };
  if (tipo === 'repartidor') return { ropa: 'corta', sinFlecos: true, colorRopa: '#e0782e', pantalon: '#2a2a30', zapato: '#e8e6e0', piel, pelo: 'corto', colorPelo };
  return {};
}
/* LA MOÑA AZUL de la túnica: los dos lazos, el nudo y las dos puntas que cuelgan (en el pecho, bajo el cuello) */
function mona(K, tronco) {
  const g = new THREE.Group(); g.position.set(0, 0.4, 0.16); tronco.add(g);
  for (const s of [-1, 1]) { const l = K.malla(K.cono(0.07, 0.14, 4), MV.mona, O(0.0006)); l.rotation.z = s * Math.PI / 2; l.scale.set(1, 1, 0.45); l.position.set(s * 0.07, 0, 0); g.add(l); }
  pon(g, K.malla(K.esfera(0.035, 0.4), MV.monaD, { sinTinta: true }), 0, 0, 0.005);
  for (const s of [-1, 1]) { const p = K.malla(K.caja(0.04, 0.11, 0.012), MV.mona, { sinTinta: true }); p.position.set(s * 0.025, -0.06, 0); p.rotation.z = s * 0.25; g.add(p); }
}
export function gente(K, x, z, rot = 0, op = {}) {
  const { tipo = 'madre', semilla = 0, pose = 'quieto', e = {}, lleva = null, tapabocas: tb = false, ...resto } = op;
  const p = crearPersona(K, { ...opcionesGente(tipo, semilla), ...resto });
  const cab = p.cabeza, tronco = cab.parent;
  if (tipo === 'nino' || tipo === 'nina') mona(K, tronco);
  if (tb) { pon(cab, K.malla(K.caja(0.2, 0.11, 0.06), '#cfe4f0', O(0.0006)), 0, -0.07, 0.17); for (const s of [-1, 1]) pon(cab, K.malla(K.caja(0.01, 0.012, 0.14), '#f4f4f0', { sinTinta: true }), s * 0.17, 0.0, 0.07); }
  if (tipo === 'repartidor') pon(tronco, K.malla(K.caja(0.34, 0.34, 0.24), '#e0782e', O(0.0012)), 0, 0.22, -0.27);
  if (lleva === 'xo') { const l = xo(K, { abierta: false, s: 1.4 }); l.rotation.set(Math.PI / 2, 0, 0); l.position.set(0, -0.2, 0.02); p.sostener(l, 'D'); }
  if (lleva === 'celular') { const c = celular(K, { s: 1.5 }); c.position.set(0, -0.08, 0.06); c.rotation.x = -0.6; p.sostener(c, 'D'); }
  if (lleva === 'mate') { const m = termoMate(K, { termo: false }); m.scale.setScalar(1.5); m.position.set(0, -0.06, 0.05); p.sostener(m, 'D'); }
  if (lleva === 'termo') { const m = termoMate(K, { mate: false }); m.scale.setScalar(1.5); m.rotation.x = 0.3; m.position.set(0, -0.15, 0.05); p.sostener(m, 'I'); }
  if (lleva === 'cuadernillo') { const c = cuadernillo(K, { n: 2 }); c.scale.setScalar(1.5); c.rotation.x = Math.PI / 2; c.position.set(0, -0.12, 0.06); p.sostener(c, 'I'); }
  if (lleva === 'canasta') { const c = canasta(K); c.scale.setScalar(1.4); c.position.set(0, -0.28, 0.08); p.sostener(c, 'I'); }
  if (lleva === 'carpeta') { const l = K.malla(K.caja(0.18, 0.24, 0.02), '#3a6ab0', O(0.0015)); l.position.set(0, -0.12, 0.06); p.sostener(l, 'I'); }
  p.anim(0, { pose, instantaneo: true, ...e });
  p.obj.position.set(x, 0, z); p.obj.rotation.y = rot;
  p.obj.userData.persona = p; p.obj.userData.pose = pose; p.obj.userData.e = e;
  return p.obj;
}
/* EL REPARTIDOR EN BICICLETA: la bici y el repartidor sentado con la caja a la espalda. vel: rueda a lo largo de x entre
   x0 - L/2 y x0 + L/2 (userData.animar). */
export function repartidor(K, x, z, rot = 0, { semilla = 3, vel = 0, L = 4 } = {}) {
  const g = new THREE.Group(), b = bicicleta(K); g.add(b);
  const p = gente(K, -0.06, 0, Math.PI / 2, { tipo: 'repartidor', semilla, pose: 'sentado', e: { asiento: 0.33 } });
  g.add(p);
  g.position.set(x, 0, z); g.rotation.y = rot;
  if (vel) { const x0 = x, off = h3(semilla, 3) * L; g.userData.animar = t => { g.position.x = x0 + ((t * vel + off) % L) - L / 2; }; }
  return g;
}

/* ---------- las luces de la hoja ---------- */
export const LUCES = {
  dia: { cielo: ['#eef6ff', '#b8b090', 1.12], sol: ['#fff4e0', 3.1], dir: [-0.55, 1, 0.8],
    fondo: 'linear-gradient(180deg, #8fbfe6 0%, #c4dcef 55%, #eef0e6 100%)' },
  atardecer: { cielo: ['#d9cbec', '#6a5a72', 1.05], sol: ['#ffa060', 1.9], dir: [0.9, 0.38, 0.45],
    fondo: 'linear-gradient(180deg, #4a5a9a 0%, #a07aa8 30%, #f0946a 62%, #f8cd8e 100%)' },
  noche: { cielo: ['#48557f', '#201c22', 0.42], sol: ['#7080b8', 0.16], dir: [-0.4, 1, 0.6],
    fondo: 'radial-gradient(1.5px 1.5px at 14% 14%, #fff 60%, transparent), radial-gradient(1px 1px at 30% 26%, #fff 60%, transparent), radial-gradient(1.5px 1.5px at 58% 10%, #fff 60%, transparent), radial-gradient(1px 1px at 86% 12%, #fff 60%, transparent), linear-gradient(180deg, #121833 0%, #26305a 55%, #4a4a6e 100%)' },
};
