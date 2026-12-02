/* ============================================================
   santiniketan/casas · fila 3 de la hoja: LAS CASAS Y EL TALLER (docs/era11-santiniketan-plan.md, «Los seis saberes»)
   Los edificios de los saberes, cada uno como función con `etapa` (1 obra o choza humilde, 2 en uso, 3 completo):
     santinikentanGriha  saber 1, la casa de 1863 de Debendranath: dos pisos con galería de arcos
     dormitorio          saber 2, la choza de barro de los alumnos (techo de paja o de teja)
     kalaBhavana         saber 3, el galpón de lata con telar, el horno y el batik, y el muro con relieve
     singhaSadan         saber 2, la escuela de niñas: la campana y, al final, el reloj
     biblioteca          saber 5, Visva-Bharati: del cuarto de libros a la sala con arcos y linternón
     sriniketan          saber 6, la granja: el cobertizo, el granero y la troje con su pozo
   Qué se verificó (búsqueda web: Banglapedia, Sinha en ACS Forum, la ficha UNESCO, Wikipedia): la Santiniketan Griha es una
   casa de ladrillo y cal de los años 1858-63, modelada en las casonas de Calcuta del siglo XIX; Dehali (1904-08) y Shyamali son
   casas de barro; Kala Bhavana (1919) tiene muros y pilares con relieves hechos por sus alumnos con Nandalal Bose.
   Lo ESTIMADO (dicho en cada tarjeta): las medidas, los arcos y el número de vanos, la galería de la Griha, la torre de Singha
   Sadan (la campana y el reloj NO se pudieron confirmar: la búsqueda solo la nombra), la biblioteca y la granja (no hay
   edificio real que el plan nombre) y los relieves. Shyamali (1934) cae fuera de la época: se usa solo su idea (muro de barro
   con relieves), en el muro del taller de la etapa 3.
   ESCALA: 1 = una baldosa; la persona mide ~1. Cada pieza va centrada en el origen, con la base en y = 0 y el frente a +z.
   Exporta las seis funciones (K, { etapa }) y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import { SN, pon, r2, O, h3, fundir, textura, laminaVanos, techoAguas, geoAguas, matTeja, matPaja, suelo, matas, arbol, gente, corro, mirar, animarTodo, estera, cesto } from './comun.js';

export const FILA = {
  titulo: '3 · Las casas y el taller', lista: true, clase: 'ancha', propio: true,
  sub: 'los edificios de los seis saberes, cada uno en tres etapas: A los tres primeros (la casa Santiniketan de 1863, los dormitorios de barro con la opción de paja o teja y el taller de Kala Bhavana), B los otros tres (la escuela de niñas con campana y reloj, la biblioteca y la granja de Sriniketan) y C una misma casa en sus tres etapas para juzgar el crecimiento',
};

/* ---------- colores propios ---------- */
const C = {
  cal: '#efe3c8', calD: '#d9c9a6', barro: '#c58459', barroL: '#d79a6e', barroD: '#a96a45', zocalo: '#f1e8d2',
  verde: '#4f7a52', verdeD: '#3d6040', madera: '#7a5638', maderaD: '#5a3f2a', maderaL: '#98724a', hueco: '#3b2f2a',
  lata: '#a9b5ba', lataD: '#8794a0', lataL: '#c9d3d6', humo: '#5a504a', verdeAz: '#5b9a98', ladrillo: SN.ladrillo, bambu: SN.bambu,
};
const bloque = (g, K, w, h, d, color, x, y, z, ry = 0, gr = 0.003) => pon(g, K.malla(K.caja(w, h, d), color, O(gr)), x, y + h / 2, z, ry);
const poste = (g, K, h, x, z, color = C.madera, r = 0.025) => pon(g, K.malla(K.cilindro(r, r * 1.1, h, 6), color, O(0.002)), x, h / 2, z);
const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
const salida = (g, solido, etapa, alto, base) => { fundir(solido.K, solido.g, 0.005); g.add(solido.g); g.userData = { alto, base, etapa }; return g; };
/* una puerta o ventana: un hueco oscuro con su marco */
const vano = (g, K, w, h, x, y, z, { marco = C.maderaD, arco = false, color = C.hueco } = {}) => {
  bloque(g, K, w + 0.05, h + 0.03, 0.02, marco, x, y - 0.01, z, 0, 0.002);
  bloque(g, K, w, h, 0.03, color, x, y, z + 0.004, 0, 0.001);
  if (arco) pon(g, K.malla(K.cilindro(w / 2, w / 2, 0.03, 8), color, O(0.001)), x, y + h, z + 0.004).rotation.x = Math.PI / 2;
};
const lata = () => textura('sn-lata', 32, 32, (g, w, h) => {
  g.fillStyle = C.lata; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? C.lataL : C.lataD; g.fillRect(0, i * 4, w, 2); }
  g.fillStyle = 'rgba(80,50,40,0.18)'; g.fillRect(8, 6, 6, 3); g.fillRect(20, 20, 7, 3);   // un parche de óxido
}, { repetir: true });
const matLata = K => { if (!K.__snLata) K.__snLata = K.matMapa(lata()); return K.__snLata; };
const techoLata = (K, W, D, H) => {
  const g = new THREE.Group();
  g.add(K.malla(geoAguas(W, D, H, 0.1), matLata(K), O(0.004)));
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(r2(W + 0.02), 0.03, 0.025), C.lataD, O(0.002)), 0, -0.01, s * D / 2);
  return g;
};
/* un techo con cualquier material: 'paja', 'teja' o 'lata' */
const techoColor = (K, W, D, H, color) => { const g = new THREE.Group(); g.add(K.malla(geoAguas(W, D, H, 0.1), color, O(0.004))); return g; };
const techo = (K, tipo, W, D, H) => tipo === 'lata' ? techoLata(K, W, D, H) : techoAguas(K, W, D, H, { material: tipo, canto: tipo === 'paja' ? SN.pajaD : SN.tejaS });
/* la maceta de barro con su plantita (tulsi) */
const maceta = (g, K, x, z, s = 1) => {
  pon(g, K.malla(K.cilindro(0.06 * s, 0.045 * s, 0.1 * s, 8), SN.ladrillo, O(0.002)), x, 0.05 * s, z);
  pon(g, K.malla(K.esfera(0.07 * s, 0.4), SN.chhatimL, { sinTinta: true }), x, 0.14 * s, z);
};
/* el cartel de mimbre o tela colgada: un plano de color que cuelga en vertical */
const tela = (g, K, w, h, color, x, y, z, ry = 0) => pon(g, K.malla(K.caja(w, h, 0.012), color, { sinTinta: true }), x, y, z, ry);

/* =========== 1. LA CASA SANTINIKETAN (1863) ===========
   Etapa 1: la obra: el piso bajo de ladrillo con su cubierta plana, andamio de bambú y pilas de ladrillo.
   Etapa 2: los dos pisos con la galería de arcos arriba y abajo y los postigos verdes.
   Etapa 3: completa: balaustrada, la torre de la escalera con su techo de teja, la chimenea, los toldos y el jardín. */
export function santinikentanGriha(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), s = new THREE.Group(), W = 3.5, D = 1.9, H = 0.56, y0 = 0.1;
  bloque(s, K, W + 0.2, y0, D + 0.2, SN.ladrilloD, 0, 0, 0);                                // el zócalo de ladrillo
  const piso = (y, n) => {
    bloque(s, K, W - 0.1, H, D - 0.7, C.cal, 0, y, -0.28);                                  // el cuerpo, retraído detrás de la galería
    const L = K.malla(laminaVanos(W, H, n, { abre: 0.58, base: 0.0, techo: 0.18, prof: 0.07 }), C.cal, O(0.003)); L.position.set(0, y + H / 2, D / 2 - 0.1); s.add(L);
    bloque(s, K, W + 0.06, 0.05, D, C.calD, 0, y - 0.02, 0.0);                              // la losa del piso
    for (let i = 0; i < n; i++) { const x = -W / 2 + W * (i + 0.5) / n; vano(s, K, 0.14, H * 0.62, x, y + 0.04, D / 2 - 0.62 + 0.04, { color: i % 2 ? C.hueco : C.verdeD, marco: C.verde }); }
  };
  piso(y0, 7);
  bloque(s, K, W + 0.1, 0.06, D + 0.1, C.calD, 0, y0 + H, 0, 0, 0.003);                     // la cubierta plana del piso bajo
  if (etapa === 1) {
    // la obra: andamio de bambú delante, ladrillos apilados y un par de vigas sin tapar
    for (let i = 0; i < 5; i++) poste(s, K, 0.78, -W / 2 + 0.2 + i * (W - 0.4) / 4, D / 2 + 0.18, C.bambu, 0.018);
    for (const y of [0.3, 0.58, 0.82]) bloque(s, K, W - 0.3, 0.025, 0.03, C.bambu, 0, y, D / 2 + 0.18);
    for (let i = 0; i < 6; i++) pon(s, K.malla(K.cilindro(0.016, 0.016, D - 0.4, 5), C.maderaL, O(0.002)), -W / 2 + 0.25 + i * (W - 0.5) / 5, y0 + H + 0.1, 0).rotation.x = Math.PI / 2;
    for (let k = 0; k < 3; k++) for (let j = 0; j < 4 - k; j++) bloque(s, K, 0.2, 0.07, 0.1, k % 2 ? SN.ladrilloD : SN.ladrillo, W / 2 + 0.55 + j * 0.2 + k * 0.1, k * 0.07, 0.5, 0.1);
  } else {
    const y1 = y0 + H + 0.06;
    piso(y1, 7);
    bloque(s, K, W + 0.14, 0.07, D + 0.14, C.cal, 0, y1 + H, 0, 0, 0.003);                  // la cornisa y la azotea
    if (etapa >= 3) {
      // la balaustrada de la azotea
      const n = 26;
      for (let i = 0; i <= n; i++) { const x = -W / 2 + W * i / n; pon(s, K.malla(K.cilindro(0.016, 0.02, 0.15, 5), SN.blanco, O(0.0015)), x, y1 + H + 0.145, D / 2 + 0.05); }
      bloque(s, K, W + 0.14, 0.035, 0.05, SN.blancoD, 0, y1 + H + 0.22, D / 2 + 0.05);
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { pon(s, K.malla(K.cilindro(0.016, 0.02, 0.15, 5), SN.blanco, O(0.0015)), sx * (W / 2 + 0.07), y1 + H + 0.145, -D / 2 + 0.12 + i * (D - 0.24) / 3); }
      // la torre de la escalera, con su techo de teja
      bloque(s, K, 0.9, 0.5, 0.7, C.cal, -0.4, y1 + H + 0.07, -0.35);
      vano(s, K, 0.16, 0.3, -0.4, y1 + H + 0.2, -0.35 + 0.36, { arco: true, marco: C.verde });
      const tt = techoAguas(K, 1.05, 0.85, 0.34, { material: 'teja' }); tt.position.set(-0.4, y1 + H + 0.57, -0.35); s.add(tt);
      // la chimenea de ladrillo
      bloque(s, K, 0.16, 0.4, 0.16, SN.ladrillo, 1.2, y1 + H + 0.07, -0.5); bloque(s, K, 0.21, 0.04, 0.21, SN.ladrilloD, 1.2, y1 + H + 0.47, -0.5);
      // los toldos de lona rayada sobre las ventanas del piso alto
      for (const x of [-1.2, 0.0, 1.2]) { const t = K.malla(K.caja(0.5, 0.025, 0.28), x === 0 ? SN.rubi : SN.indigo, O(0.002)); t.position.set(x, y1 + 0.52, D / 2 + 0.07); t.rotation.x = -0.35; s.add(t); }
      // la escalinata, el jardín y la verja
      for (let i = 0; i < 3; i++) bloque(s, K, 1.0 - i * 0.1, 0.05, 0.16, SN.marmolD, 0, i * 0.04, D / 2 + 0.28 - i * 0.09);
      for (const sx of [-1, 1]) { maceta(s, K, sx * 0.7, D / 2 + 0.35, 1.4); maceta(s, K, sx * 1.55, D / 2 + 0.4, 1.0); }
      bloque(s, K, W + 1.6, 0.012, 0.35, SN.arena, 0, 0, D / 2 + 0.55, 0, 0.001);
    } else {
      bloque(s, K, W + 0.14, 0.04, 0.05, SN.blancoD, 0, y1 + H + 0.1, D / 2 + 0.05);       // solo el pretil bajo
    }
  }
  return salida(g, { g: s, K }, etapa, etapa === 1 ? 0.8 : etapa === 2 ? 1.35 : 1.85, [W + 0.3, D + 0.5]);
}

/* =========== 2. EL DORMITORIO DE BARRO ===========
   techo: 'paja' (la choza de siempre) o 'teja' (la alternativa más duradera, que va con el templo).
   Etapa 1: la choza humilde de un cuarto con su techo de paja casi cónico.
   Etapa 2: la casa alargada con su galería de postes (el alero baja y vuela hacia delante).
   Etapa 3: dos alas en L alrededor de un patio, el zócalo blanqueado con su cenefa, la tinaja y el tulsi. */
function ala(g, K, w, d, h, techoTipo, { galeria = false, x = 0, z = 0, ry = 0, borde = false } = {}) {
  const a = new THREE.Group();
  bloque(a, K, w + 0.12, 0.07, d + 0.12 + (galeria ? 0.4 : 0), SN.lateritaD, 0, 0, galeria ? 0.2 : 0);           // la plataforma de barro
  bloque(a, K, w, h, d, C.barro, 0, 0.07, 0);                                                                       // el muro de barro
  bloque(a, K, w + 0.015, 0.1, d + 0.015, C.zocalo, 0, 0.07, 0, 0, 0.002);                                         // el zócalo encalado
  if (borde) { for (let i = 0; i < Math.round(w / 0.16); i++) bloque(a, K, 0.07, 0.04, 0.012, i % 2 ? SN.ocre : C.zocalo, -w / 2 + 0.1 + i * 0.16, 0.07 + h - 0.1, d / 2 + 0.008, 0, 0.001); }
  const n = Math.max(1, Math.round(w / 0.9));
  for (let i = 0; i < n; i++) { const px = -w / 2 + w * (i + 0.5) / n; vano(a, K, 0.17, 0.3, px, 0.07 + (i === 0 ? 0 : 0.08), d / 2 + 0.002, { marco: C.maderaD }); }
  const rh = techoTipo === 'paja' ? 0.78 : 0.58, RW = w + 0.26, RD = d + 0.24 + (galeria ? 0.4 : 0);
  const t = techo(K, techoTipo, RW, RD, rh); t.position.set(0, 0.07 + h, galeria ? 0.2 : 0); a.add(t);
  if (galeria) for (let i = 0; i <= Math.max(2, Math.round(w / 0.7)); i++) poste(a, K, h, -w / 2 + 0.05 + i * (w - 0.1) / Math.max(2, Math.round(w / 0.7)), d / 2 + 0.34, C.madera, 0.03);
  a.position.set(x, 0, z); a.rotation.y = ry; g.add(a);
}
export function dormitorio(K, { etapa = 2, techo: tt = 'paja' } = {}) {
  const g = new THREE.Group(), s = new THREE.Group();
  if (etapa === 1) { ala(s, K, 1.0, 0.85, 0.5, tt); }
  else if (etapa === 2) { ala(s, K, 2.2, 0.9, 0.52, tt, { galeria: true }); }
  else {
    ala(s, K, 2.4, 0.9, 0.55, tt, { galeria: true, x: -0.4, z: -0.5, borde: true });
    ala(s, K, 1.6, 0.9, 0.55, tt, { galeria: true, x: 2.0, z: 0.9, ry: 0, borde: true });
    // el patio de tierra con su tinaja, el tulsi y el pozo de barro
    pon(s, K.malla(K.esfera(0.13, 0.5), SN.ladrillo, O(0.003)), 0.8, 0.15, 0.55);
    pon(s, K.malla(K.cilindro(0.06, 0.09, 0.08, 8), SN.ladrilloD, O(0.002)), 0.8, 0.28, 0.55);
    pon(s, K.malla(K.cilindro(0.14, 0.16, 0.14, 10), C.zocalo, O(0.003)), 0.2, 0.07, 1.0);
    pon(s, K.malla(K.esfera(0.13, 0.4), SN.chhatimL, { sinTinta: true }), 0.2, 0.25, 1.0);
    for (let i = 0; i < 3; i++) bloque(s, K, 0.5, 0.07, 0.06, C.zocalo, 0.5 + i * 0.5, 0, 1.55 - i * 0.02);   // el borde blanqueado del patio
  }
  g.scale.setScalar(1.3);
  return salida(g, { g: s, K }, etapa, etapa === 1 ? 1.0 : etapa === 2 ? 1.1 : 1.2, etapa === 1 ? [1.4, 1.2] : etapa === 2 ? [2.5, 1.7] : [4.1, 2.3]);
}

/* =========== 3. KALA BHAVANA, EL TALLER ===========
   Etapa 1: el galpón de lata abierto, con el telar de pedal y una tela en la urdimbre.
   Etapa 2: el galpón más largo con el horno de alfarero (su chimenea) y el torno.
   Etapa 3: el muro encalado con el relieve de Nandalal, el batik de pincel colgado al sol y un segundo galpón. */
const texRelieve = () => textura('sn-relieve', 128, 64, (g, w, h) => {
  g.fillStyle = SN.blancoL; g.fillRect(0, 0, w, h);
  g.fillStyle = SN.laterita; g.fillRect(0, h - 10, w, 10);
  g.strokeStyle = SN.marron; g.fillStyle = SN.marron; g.lineWidth = 2.5; g.lineCap = 'round';
  // tres figuras santal que danzan, de la mano, y un árbol detrás
  for (let i = 0; i < 4; i++) {
    const x = 18 + i * 22, y = 34;
    g.beginPath(); g.arc(x, y - 12, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + (i % 2 ? -2 : 2), y + 8); g.stroke();
    g.beginPath(); g.moveTo(x - 9, y - 1 + (i % 2) * 4); g.lineTo(x, y - 5); g.lineTo(x + 9, y - 1 + ((i + 1) % 2) * 4); g.stroke();
    g.beginPath(); g.moveTo(x + (i % 2 ? -2 : 2), y + 8); g.lineTo(x - 5, y + 21); g.moveTo(x + (i % 2 ? -2 : 2), y + 8); g.lineTo(x + 6, y + 21); g.stroke();
  }
  g.fillStyle = SN.chhatimD; g.beginPath(); g.arc(112, 24, 12, 0, Math.PI * 2); g.fill(); g.fillStyle = SN.troncoMa; g.fillRect(110, 34, 4, 22);
});
const matRelieve = K => { if (!K.__snRel) K.__snRel = K.matMapa(texRelieve()); return K.__snRel; };
function telar(g, K, x, z, ry = 0, sc = 1) {
  const t = new THREE.Group();
  for (const sx of [-1, 1]) { bloque(t, K, 0.05, 0.5, 0.05, C.maderaD, sx * 0.23, 0, -0.1); bloque(t, K, 0.05, 0.3, 0.05, C.maderaD, sx * 0.23, 0, 0.18); }
  bloque(t, K, 0.5, 0.05, 0.05, C.madera, 0, 0.48, -0.1);
  bloque(t, K, 0.46, 0.17, 0.3, SN.rojoSari, 0, 0.18, 0.04, 0, 0.002);       // la tela que va tejiéndose
  bloque(t, K, 0.42, 0.04, 0.2, C.maderaL, 0, 0.13, 0.28);                    // el banquito
  t.position.set(x, 0, z); t.rotation.y = ry; t.scale.setScalar(sc); g.add(t);
}
function horno(g, K, x, z, alto = 0.55, sc = 1) {
  const h = new THREE.Group();
  pon(h, K.malla(K.cilindro(0.3, 0.34, 0.34, 10), SN.ladrillo, O(0.004)), 0, 0.17, 0);
  pon(h, K.malla(K.esfera(0.3, 0.6), SN.ladrilloD, O(0.004)), 0, 0.34, 0).scale.y = 0.7;
  pon(h, K.malla(K.cilindro(0.06, 0.08, alto, 8), SN.ladrillo, O(0.003)), 0.1, 0.34 + alto / 2, -0.1);
  vano(h, K, 0.14, 0.14, 0, 0.04, 0.3, { arco: false, color: '#2a1a14' }); h.rotation.x = 0;
  h.position.set(x, 0, z); h.scale.setScalar(sc); g.add(h);
}
function torno(g, K, x, z) {
  pon(g, K.malla(K.cilindro(0.17, 0.2, 0.16, 10), SN.laterita, O(0.003)), x, 0.08, z);
  pon(g, K.malla(K.cilindro(0.1, 0.1, 0.03, 10), C.maderaL, O(0.002)), x, 0.2, z);
  pon(g, K.malla(K.esfera(0.075, 0.5), SN.ladrillo, O(0.002)), x, 0.26, z);
}
export function kalaBhavana(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), s = new THREE.Group();
  const galpon = (W, D, H, x, z) => {
    bloque(s, K, W + 0.2, 0.06, D + 0.2, SN.lateritaD, x, 0, z);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) poste(s, K, 0.6, x + sx * (W / 2 - 0.04), z + sz * (D / 2 - 0.04), C.madera, 0.03);
    const t = techoLata(K, W + 0.2, D + 0.2, H); t.position.set(x, 0.66, z); s.add(t);
  };
  if (etapa === 1) {
    galpon(1.7, 1.1, 0.28, 0, 0);
    telar(s, K, -0.35, -0.1, 0.1);
    pon(s, K.malla(K.cilindro(0.05, 0.05, 0.28, 6), C.bambu, O(0.002)), 0.5, 0.2, -0.3).rotation.z = 0.2;   // el rollo de hilo
    bloque(s, K, 0.3, 0.12, 0.2, SN.indigo, 0.5, 0.06, 0.15);
  } else if (etapa === 2) {
    galpon(2.5, 1.2, 0.34, 0, -0.2);
    telar(s, K, -0.8, 0.95, 0.0, 1.6); telar(s, K, 0.1, 0.95, -0.1, 1.6);
    horno(s, K, 2.2, 0.0, 0.7, 1.6); torno(s, K, 1.3, 1.0);
    for (let i = 0; i < 4; i++) pon(s, K.malla(K.esfera(0.09 + i * 0.01, 0.5), i % 2 ? SN.ladrillo : SN.laterita, O(0.002)), 0.5 + i * 0.22, 0.09, 1.5 + (i % 2) * 0.12);   // las vasijas secándose
  } else {
    galpon(2.5, 1.2, 0.36, -0.7, 0.2);
    galpon(1.5, 1.0, 0.3, 1.5, 1.4);
    telar(s, K, -1.5, 1.45, 0.0, 1.7); telar(s, K, -0.4, 1.45, -0.1, 1.7);
    torno(s, K, 1.2, 1.4); torno(s, K, 1.7, 1.45);
    horno(s, K, 2.9, -0.2, 0.9, 1.7);
    // el muro encalado con el relieve (la idea de Shyamali: barro con figuras en los muros), al fondo
    bloque(s, K, 3.8, 0.9, 0.12, SN.blancoD, 0.3, 0, -1.2);
    const rel = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.62), matRelieve(K)); rel.position.set(-0.3, 0.46, -1.13); rel.userData.propia = true; s.add(rel);
    bloque(s, K, 3.9, 0.06, 0.18, SN.blancoD, 0.3, 0.9, -1.2);
    for (const px of [-1.55, 0.95]) bloque(s, K, 0.14, 0.9, 0.16, SN.blancoS, px, 0, -1.2);
    // el batik de pincel colgado al sol, en un tendedero entre dos postes
    poste(s, K, 1.0, -2.2, 0.9, C.madera, 0.03); poste(s, K, 1.0, -2.2, 1.9, C.madera, 0.03);
    bloque(s, K, 0.025, 0.02, 1.1, C.maderaD, -2.2, 0.98, 1.4);
    [[SN.basanti, 0.15], [SN.indigo, 0.4], [SN.rojoSari, 0.65], [SN.verdeSari, 0.9]].forEach(([c, d], i) => tela(s, K, 0.012, 0.5 - (i % 2) * 0.06, c, -2.2, 0.72 - (i % 2) * 0.03, 0.88 + d, 0));
    for (const [c, d] of [[SN.basanti, 0.15], [SN.indigo, 0.4], [SN.rojoSari, 0.65], [SN.verdeSari, 0.9]]) bloque(s, K, 0.012, 0.04, 0.2, SN.khadi, -2.2, 0.55, 0.88 + d);
    for (const [x, z] of [[-1.7, -0.6], [0.5, 2.2], [2.5, 0.3]]) maceta(s, K, x, z, 1.2);
  }
  return salida(g, { g: s, K }, etapa, etapa === 1 ? 0.95 : etapa === 2 ? 1.2 : 1.3, etapa === 1 ? [1.9, 1.3] : etapa === 2 ? [3.0, 2.0] : [5.0, 3.6]);
}

/* =========== 4. SINGHA SADAN, LA ESCUELA DE NIÑAS ===========
   Etapa 1: la sala sencilla de techo de teja con el poste de la campana al lado.
   Etapa 2: la sala alargada con su galería de pilares y la campana en un marco.
   Etapa 3: completa: la torre central con la campana al aire y la esfera del reloj. (Campana y reloj estimados.) */
const texReloj = () => textura('sn-reloj', 64, 64, (g, w, h) => {
  g.fillStyle = SN.blancoL; g.fillRect(0, 0, w, h);
  g.fillStyle = SN.plomo; g.beginPath(); g.arc(32, 32, 28, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f7f1df'; g.beginPath(); g.arc(32, 32, 25, 0, Math.PI * 2); g.fill();
  g.fillStyle = SN.plomo; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(32 + Math.sin(a) * 21 - 1.5, 32 - Math.cos(a) * 21 - 1.5, 3, 3); }
  g.strokeStyle = SN.plomo; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 32); g.lineTo(32, 14); g.stroke();
  g.lineWidth = 3.5; g.beginPath(); g.moveTo(32, 32); g.lineTo(45, 38); g.stroke();
});
const matReloj = K => { if (!K.__snRej) K.__snRej = K.matMapa(texReloj()); return K.__snRej; };
function campana(g, K, x, y, z, s = 1) {
  const c = new THREE.Group();
  pon(c, K.malla(K.cono(0.1 * s, 0.14 * s, 8), '#c79a3a', O(0.003)), 0, 0.05 * s, 0).rotation.x = Math.PI;
  pon(c, K.malla(K.esfera(0.025 * s, 0.4), SN.plomo, { sinTinta: true }), 0, -0.01 * s, 0);
  c.position.set(x, y, z); g.add(c);
}
export function singhaSadan(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), s = new THREE.Group();
  const cuerpo = (W, D, h, galeria) => {
    bloque(s, K, W + 0.14, 0.08, D + 0.14 + (galeria ? 0.45 : 0), SN.arenaD, 0, 0, galeria ? 0.22 : 0);
    bloque(s, K, W, h, D, C.cal, 0, 0.08, 0);
    bloque(s, K, W + 0.01, 0.1, D + 0.01, SN.ladrillo, 0, 0.08, 0, 0, 0.002);
    const n = Math.round(W / 0.55);
    for (let i = 0; i < n; i++) vano(s, K, 0.2, 0.34, -W / 2 + W * (i + 0.5) / n, 0.2, D / 2 + 0.003, { arco: true, marco: C.verde });
    const T = techoAguas(K, W + 0.34, D + 0.34 + (galeria ? 0.45 : 0), 0.4, { material: 'teja' }); T.position.set(0, 0.08 + h, galeria ? 0.22 : 0); s.add(T);
    if (galeria) { const k = Math.round(W / 0.5); for (let i = 0; i <= k; i++) poste(s, K, h, -W / 2 + 0.05 + i * (W - 0.1) / k, D / 2 + 0.4, SN.blanco, 0.03); }
  };
  if (etapa === 1) {
    cuerpo(1.6, 0.9, 0.5, false);
    // el poste de la campana: un palo con un travesaño y la campana colgada
    poste(s, K, 0.95, 1.25, 0.6, C.madera, 0.03); bloque(s, K, 0.36, 0.035, 0.035, C.maderaD, 1.25, 0.9, 0.6);
    campana(s, K, 1.25, 0.8, 0.6, 0.8);
    for (let i = 0; i < 3; i++) bloque(s, K, 0.16, 0.04, 0.08, SN.marmolD, 1.25 + (i - 1) * 0.0, i * 0.0, 0.85 + i * 0.12);
  } else if (etapa === 2) {
    cuerpo(2.8, 1.0, 0.55, true);
    poste(s, K, 0.9, 1.9, 0.9, C.madera, 0.03); poste(s, K, 0.9, 2.2, 0.9, C.madera, 0.03); bloque(s, K, 0.38, 0.035, 0.035, C.maderaD, 2.05, 0.88, 0.9);
    campana(s, K, 2.05, 0.78, 0.9, 0.85);
    for (let i = 0; i < 3; i++) bloque(s, K, 1.4, 0.04, 0.12, SN.marmolD, 0, i * 0.04, 1.5 - i * 0.07);
  } else {
    cuerpo(3.2, 1.1, 0.58, true);
    // la torre central: un cuerpo cuadrado con el reloj al frente y arriba la campana bajo su techo
    bloque(s, K, 0.8, 0.8, 0.8, C.cal, 0, 0.66, 0.1);
    bloque(s, K, 0.86, 0.05, 0.86, SN.blancoD, 0, 1.46, 0.1);
    const R = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), matReloj(K)); R.position.set(0, 1.08, 0.51); R.userData.propia = true; s.add(R);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) poste(s, K, 0.42, sx * 0.34, 0.1 + sz * 0.34, SN.blanco, 0.035) .position.y += 1.51;
    bloque(s, K, 0.8, 0.04, 0.8, SN.blancoD, 0, 1.93, 0.1);
    campana(s, K, 0, 1.68, 0.1, 1.5);
    const tt = techoAguas(K, 0.98, 0.98, 0.45, { material: 'teja' }); tt.position.set(0, 1.95, 0.1); s.add(tt);
    pon(s, K.malla(K.esfera(0.05, 0.4), '#c79a3a', O(0.002)), 0, 2.45, 0.1);
    for (let i = 0; i < 4; i++) bloque(s, K, 2.2, 0.04, 0.13, SN.marmolD, 0, i * 0.04, 1.62 - i * 0.07);
    // el banco de las niñas a la sombra de la galería
    for (const sx of [-1, 1]) bloque(s, K, 0.9, 0.12, 0.2, C.madera, sx * 1.1, 0.08, 0.72);
  }
  return salida(g, { g: s, K }, etapa, etapa === 1 ? 0.95 : etapa === 2 ? 1.05 : 2.5, etapa === 1 ? [2.1, 1.2] : etapa === 2 ? [3.1, 1.9] : [3.5, 2.2]);
}

/* =========== 5. LA BIBLIOTECA DE VISVA-BHARATI (1921) ===========
   Etapa 1: el cuarto de libros: una casa de barro y teja con su estante a la vista por la puerta.
   Etapa 2: la sala larga con la arcada al frente.
   Etapa 3: completa: dos pisos con la sala de lectura de ventanales de arco y un linternón de vidrio, escalinata y los baúles. */
export function biblioteca(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), s = new THREE.Group();
  if (etapa === 1) {
    bloque(s, K, 1.5, 0.07, 1.1, SN.arenaD, 0, 0, 0);
    bloque(s, K, 1.3, 0.46, 0.9, C.barroL, 0, 0.07, 0);
    bloque(s, K, 1.31, 0.09, 0.91, C.zocalo, 0, 0.07, 0, 0, 0.002);
    vano(s, K, 0.26, 0.34, -0.25, 0.07, 0.456, { marco: C.maderaD }); vano(s, K, 0.2, 0.2, 0.3, 0.2, 0.456);
    for (let i = 0; i < 3; i++) bloque(s, K, 0.18, 0.04, 0.02, [SN.rubi, SN.azul, SN.ambar][i], -0.25 + (i - 1) * 0.07, 0.3 + i * 0.03, 0.46);   // los lomos de los libros
    const t = techoColor(K, 1.6, 1.2, 0.34, C.verdeAz); t.position.set(0, 0.53, 0); s.add(t);
  } else {
    const W = etapa === 2 ? 2.6 : 3.0, D = 1.2, H = etapa === 2 ? 0.55 : 0.58;
    bloque(s, K, W + 0.2, 0.09, D + 0.4, SN.marmolD, 0, 0, 0.1);
    bloque(s, K, W - 0.1, H, D - 0.5, C.cal, 0, 0.09, -0.15);
    const n = etapa === 2 ? 5 : 7;
    const L = K.malla(laminaVanos(W, H, n, { abre: 0.62, base: 0.0, techo: 0.2, prof: 0.07 }), SN.blancoL, O(0.003)); L.position.set(0, 0.09 + H / 2, D / 2 - 0.12); s.add(L);
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + W * (i + 0.5) / n;
      vano(s, K, 0.2, 0.34, x, 0.1, D / 2 - 0.5, { color: C.maderaD, marco: C.maderaD });
      for (let b = 0; b < 3; b++) for (let k = 0; k < 4; k++) bloque(s, K, 0.035, 0.07, 0.02, [SN.rubi, SN.azul, SN.ambar, SN.verde][(i + b + k) % 4], x - 0.075 + k * 0.05, 0.14 + b * 0.1, D / 2 - 0.475, 0, 0.001);
    }
    bloque(s, K, W + 0.1, 0.05, D + 0.2, SN.blanco, 0, 0.09 + H, 0.0);
    if (etapa === 2) {
      const t = techoColor(K, W + 0.3, D + 0.4, 0.34, C.verdeAz); t.position.set(0, 0.09 + H + 0.03, 0.05); s.add(t);
    } else {
      // el piso alto: la sala de lectura con ventanales de arco, y encima el linternón de vidrio
      const y1 = 0.09 + H + 0.05, W2 = W - 0.7;
      bloque(s, K, W2 - 0.1, 0.5, D - 0.5, C.cal, 0, y1, -0.15);
      const L2 = K.malla(laminaVanos(W2, 0.5, 5, { abre: 0.6, base: 0.12, techo: 0.18, prof: 0.06 }), SN.blancoL, O(0.003)); L2.position.set(0, y1 + 0.25, D / 2 - 0.2); s.add(L2);
      for (let i = 0; i < 5; i++) vano(s, K, 0.14, 0.26, -W2 / 2 + W2 * (i + 0.5) / 5, y1 + 0.08, D / 2 - 0.5 - 0.0, { color: SN.azul, marco: SN.blancoD });
      bloque(s, K, W2 + 0.1, 0.05, D - 0.1, SN.blanco, 0, y1 + 0.5, -0.1);
      const t = techoColor(K, W2 + 0.3, D + 0.1, 0.32, C.verdeAz); t.position.set(0, y1 + 0.55, -0.1); s.add(t);
      // el linternón: una cajita de vidrio de colores sobre la cumbrera
      const lin = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.32), K.matMapa(textura('sn-lin', 32, 16, (q, w, h) => { const c = [SN.rubi, SN.ambar, SN.azul, SN.verde]; for (let i = 0; i < 4; i++) { q.fillStyle = c[i]; q.fillRect(i * 8, 0, 8, h); q.fillStyle = SN.plomo; q.fillRect(i * 8, 0, 1, h); } q.fillRect(0, 0, w, 2); })));
      lin.position.set(0, y1 + 0.55 + 0.32 + 0.1, -0.1); lin.userData.propia = true; s.add(lin);
      const tl = techoColor(K, 1.2, 0.5, 0.24, '#3f7373'); tl.position.set(0, y1 + 0.55 + 0.32 + 0.25, -0.1); s.add(tl);
      for (let i = 0; i < 4; i++) bloque(s, K, 1.2, 0.045, 0.1, SN.marmolD, 0, i * 0.045 - 0.0, D / 2 + 0.11 - i * 0.03);   // escalinata más corta: a 0,3 salía del tablero (z ≈ 18,35)
      // los baúles de libros que llegaron de lejos y unos bancos de lectura
      for (const [x, c] of [[-1.7, C.maderaD], [-1.45, SN.rubi]]) { bloque(s, K, 0.28, 0.16, 0.2, c, x, 0, 0.7); bloque(s, K, 0.3, 0.03, 0.22, SN.ocre, x, 0.16, 0.7); }
      bloque(s, K, 0.7, 0.1, 0.18, C.madera, 1.9, 0, 0.8); bloque(s, K, 0.7, 0.1, 0.18, C.madera, 1.9, 0, 1.1);
    }
  }
  return salida(g, { g: s, K }, etapa, etapa === 1 ? 0.95 : etapa === 2 ? 1.2 : 1.9, etapa === 1 ? [1.6, 1.2] : etapa === 2 ? [2.9, 1.7] : [3.4, 1.8]);
}

/* =========== 6. SRINIKETAN, LA GRANJA ===========
   Etapa 1: el cobertizo abierto de paja con el arado y el pozo.
   Etapa 2: el establo de lata con sus portones y el almiar.
   Etapa 3: el establo, el granero redondo de techo cónico, la cerca y las vasijas de grano. */
function arado(g, K, x, z, ry = 0) {
  const a = new THREE.Group();
  pon(a, K.malla(K.cilindro(0.02, 0.02, 0.6, 5), C.maderaD, O(0.002)), 0, 0.14, 0).rotation.z = Math.PI / 2 + 0.2;
  bloque(a, K, 0.04, 0.3, 0.04, C.madera, -0.22, 0, 0); bloque(a, K, 0.1, 0.03, 0.05, SN.plomo, 0.23, 0, 0);
  a.position.set(x, 0, z); a.rotation.y = ry; g.add(a);
}
function pozo(g, K, x, z) {
  pon(g, K.malla(K.cilindro(0.22, 0.25, 0.22, 10), SN.ladrillo, O(0.003)), x, 0.11, z);
  pon(g, K.malla(K.cilindro(0.16, 0.16, 0.02, 10), '#2e4a58', { sinTinta: true }), x, 0.2, z);
  poste(g, K, 0.6, x - 0.22, z, C.maderaD, 0.02); poste(g, K, 0.6, x + 0.22, z, C.maderaD, 0.02); bloque(g, K, 0.5, 0.03, 0.03, C.maderaD, x, 0.6, z);
}
function buey(g, K, x, z) {
  const b = new THREE.Group();
  bloque(b, K, 0.42, 0.22, 0.2, '#f1ebdb', 0, 0.16, 0); bloque(b, K, 0.14, 0.14, 0.14, '#e4dccb', 0.27, 0.26, 0);
  bloque(b, K, 0.1, 0.1, 0.1, '#d6b9a0', 0.36, 0.2, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) bloque(b, K, 0.04, 0.16, 0.04, '#d8cfbd', sx * 0.15, 0, sz * 0.07);
  for (const sz of [-1, 1]) bloque(b, K, 0.03, 0.08, 0.03, SN.plomo, 0.3, 0.34, sz * 0.07);
  bloque(b, K, 0.1, 0.07, 0.1, SN.rojoSari, 0.02, 0.27, 0);       // la manta de adorno
  b.position.set(x, 0, z); g.add(b);
}
function almiar(g, K, x, z, s = 1) {
  pon(g, K.malla(K.cilindro(0.1 * s, 0.24 * s, 0.3 * s, 8), SN.paja, O(0.003)), x, 0.15 * s, z);
  pon(g, K.malla(K.cono(0.2 * s, 0.26 * s, 8), SN.pajaL, O(0.003)), x, 0.3 * s + 0.13 * s, z);
}
export function sriniketan(K, { etapa = 3 } = {}) {
  const g = new THREE.Group(), s = new THREE.Group();
  if (etapa === 1) {
    bloque(s, K, 1.6, 0.06, 1.1, SN.lateritaD, 0, 0, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) poste(s, K, 0.5, sx * 0.7, sz * 0.4, C.madera, 0.03);
    const t = techoAguas(K, 1.7, 1.2, 0.3, { material: 'paja' }); t.position.set(0, 0.55, 0); s.add(t);
    arado(s, K, -0.2, 0.1, 0.3); pozo(s, K, 1.3, 0.7);
    pon(s, K.malla(K.cilindro(0.1, 0.12, 0.14, 8), C.bambu, O(0.002)), 0.4, 0.07, -0.1);
  } else {
    const W = etapa === 2 ? 2.4 : 2.6, D = 1.2;
    bloque(s, K, W + 0.2, 0.07, D + 0.2, SN.lateritaD, 0, 0, 0);
    bloque(s, K, W, 0.56, D, C.barro, 0, 0.07, 0); bloque(s, K, W + 0.01, 0.1, D + 0.01, C.zocalo, 0, 0.07, 0, 0, 0.002);
    vano(s, K, 0.42, 0.42, -0.5, 0.07, D / 2 + 0.003, { marco: C.maderaD }); vano(s, K, 0.42, 0.42, 0.5, 0.07, D / 2 + 0.003, { marco: C.maderaD });
    for (const x of [-W / 2 + 0.2, W / 2 - 0.2]) vano(s, K, 0.14, 0.14, x, 0.3, D / 2 + 0.003);
    const t = techoLata(K, W + 0.3, D + 0.34, 0.42); t.position.set(0, 0.63, 0); s.add(t);
    almiar(s, K, W / 2 + 0.45, 0.2, 1.2); arado(s, K, -0.4, D / 2 + 0.35, 0.2);
    if (etapa === 3) {
      // el granero redondo de techo cónico de paja y la escalerilla
      pon(s, K.malla(K.cilindro(0.5, 0.55, 0.9, 12), C.cal, O(0.004)), -W / 2 - 0.8, 0.45 + 0.07, -0.1);
      bloque(s, K, 0.14, 0.2, 0.03, C.hueco, -W / 2 - 0.8, 0.2, 0.46);
      pon(s, K.malla(K.cono(0.68, 0.6, 12), SN.paja, O(0.004)), -W / 2 - 0.8, 0.97 + 0.3, -0.1);
      pon(s, K.malla(K.esfera(0.05, 0.4), SN.pajaD, O(0.002)), -W / 2 - 0.8, 1.6, -0.1);
      // la cerca de bambú y el pozo
      for (let i = 0; i < 8; i++) poste(s, K, 0.28, -W / 2 - 1.1 + i * 0.5, D / 2 + 0.95, C.bambu, 0.018);
      bloque(s, K, 3.5, 0.025, 0.025, C.bambu, -W / 2 + 0.65, 0.22, D / 2 + 0.95);
      for (const [bx, bz] of [[0.1, D / 2 + 0.55], [0.6, D / 2 + 0.6]]) buey(s, K, bx, bz);
      pozo(s, K, 1.9, D / 2 + 0.8); almiar(s, K, W / 2 + 0.8, -0.35, 0.9);
      for (let i = 0; i < 3; i++) pon(s, K.malla(K.esfera(0.12, 0.5), i % 2 ? SN.ladrillo : SN.laterita, O(0.002)), -0.2 + i * 0.3, 0.12, D / 2 + 0.2 + (i % 2) * 0.12);
    }
  }
  return salida(g, { g: s, K }, etapa, etapa === 1 ? 0.9 : etapa === 2 ? 1.1 : 1.65, etapa === 1 ? [2.0, 1.5] : etapa === 2 ? [3.3, 1.6] : [5.4, 2.3]);
}

/* ---------- las tres tarjetas ---------- */
/* piezas puestas en [x, z] sobre un mismo suelo (w × d); la gente y los árboles van con su posición absoluta */
function tablero(K, piezas, pos, _w, _d, { semilla = 1, gente: gs = [], arboles = [], rotulos = [] } = {}) {
  const g = new THREE.Group(), e = new THREE.Group(), vs = new THREE.Group();
  piezas.forEach((p, i) => { p.position.set(pos[i][0], 0, pos[i][1]); vs.add(p); });
  vs.updateMatrixWorld(true);
  // el suelo, a lo justo: la caja de las piezas más un margen de media pieza
  const caja = new THREE.Box3().setFromObject(vs), m = 0.9;
  const w = caja.max.x - caja.min.x + m * 2, d = caja.max.z - caja.min.z + m * 2, cx = (caja.max.x + caja.min.x) / 2, cz = (caja.max.z + caja.min.z) / 2;
  e.add(suelo(K, w, d, cx, cz, { semilla, matas: 0.15 }));
  for (const [x, z, esp, sc] of arboles) { const a = arbol(K, esp, 'grande', { semilla: x * 3 + z, escala: sc }); a.position.set(x, 0, z); e.add(a); }
  for (const [x, z, letra] of rotulos) e.add(rotulo(K, letra, x, z));
  fundir(K, e, 0.005);
  gs.forEach(([t, x, z, r, pose], i) => vs.add(gente(K, x, z, r, { tipo: t, semilla: 7 + i + semilla, pose })));
  g.add(e, vs);
  return g;
}
/* un rótulo de madera con su letra (a, b), clavado en el suelo y de cara a la cámara */
function rotulo(K, letra, x, z) {
  const g = new THREE.Group();
  poste(g, K, 0.5, 0, 0, C.maderaD, 0.025);
  const t = textura('sn-rot-' + letra, 32, 32, (q, w, h) => { q.fillStyle = '#f4ecd6'; q.fillRect(0, 0, w, h); q.strokeStyle = '#5a3f2a'; q.lineWidth = 3; q.strokeRect(1.5, 1.5, w - 3, h - 3); q.fillStyle = '#5a3f2a'; q.font = 'bold 24px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(letra, w / 2, h / 2 + 1); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.36), K.matMapa(t)); m.position.set(0, 0.6, 0.03); m.userData.propia = true; g.add(m);
  g.position.set(x, 0, z); g.rotation.y = Math.PI / 4; return g;
}
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const med = p => ({ pieza: p });
  // A: los tres primeros saberes en su etapa final, con la opción a/b (paja o teja) de los dormitorios
  const pA = [santinikentanGriha(K, { etapa: 3 }), kalaBhavana(K, { etapa: 3 }), dormitorio(K, { etapa: 3, techo: 'paja' }), dormitorio(K, { etapa: 3, techo: 'teja' })];
  const gA = tablero(K, pA, [[-3.3, -2.8], [3.6, -2.4], [-4.6, 3.4], [4.2, 3.4]], 0, 0, { semilla: 3, rotulos: [[-4.2, 5.9, 'a'], [3.8, 5.9, 'b']],
    gente: [['maestro', -0.1, 0.3, 0.5, 'quieto'], ['nina', 0.5, 1.7, -0.6, 'andar'], ['aldeana', -6.4, -0.2, 1.2, 'quieto']] });
  // B: los otros tres saberes
  const pB = [singhaSadan(K, { etapa: 3 }), biblioteca(K, { etapa: 3 }), sriniketan(K, { etapa: 3 })];
  const gB = tablero(K, pB, [[-3.2, -2.6], [3.4, -2.0], [-0.3, 3.1]], 0, 0, { semilla: 5,
    gente: [['nina', -3.6, 0.3, -0.4, 'andar'], ['nina', -2.8, 0.6, 0.2, 'quieto'], ['maestro', 1.4, 0.4, 0.3, 'quieto'], ['aldeano', -3.9, 3.7, -0.5, 'andar']] });
  // C: la choza de los alumnos (el dormitorio) en sus tres etapas, a lo ancho de la pantalla
  const pC = [dormitorio(K, { etapa: 1, techo: 'paja' }), dormitorio(K, { etapa: 2, techo: 'paja' }), dormitorio(K, { etapa: 3, techo: 'paja' })];
  const gC = tablero(K, pC, [[-4.4, 2.6], [-0.8, 0.2], [3.0, -2.6]], 0, 0, { semilla: 9,
    gente: [['nino', -3.0, 4.6, 0.3, 'quieto'], ['nina', 1.0, 2.0, -0.2, 'quieto']] });
  const k = o => Math.round(tri(o) / 1000) + ' k';
  window.__santi = Object.assign(window.__santi || {}, { casas: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, ...med(gA), anim: vivo(gA),
      nombre: 'Saberes 1, 2 y 3: la casa, los dormitorios y el taller',
      texto: 'De izquierda a derecha, en su etapa final. La casa Santiniketan de 1863: dos pisos de ladrillo y cal con galería de arcos arriba y abajo, postigos verdes, balaustrada, la torre de la escalera con techo de teja y la chimenea. Después, el dormitorio de los alumnos como casa de barro con galería de postes y su patio, en dos versiones que ofrezco con a/b: (a) techo de PAJA, humilde y fiel a la escuela de 1901, y (b) techo de TEJA, más duradera y de la misma familia que el templo. Y el taller de Kala Bhavana: el galpón de lata con telares, el horno y los tornos, el muro encalado con su relieve de figuras que danzan y el batik de pincel colgado al sol.',
      nota: `Firme (búsqueda web: Banglapedia, Sinha en ACS Forum, UNESCO): la Griha es de ladrillo y cal, hacia 1858-63, al modo de las casonas de Calcuta; Dehali (1904-08) es de barro; Kala Bhavana (1919) lleva relieves hechos por sus alumnos con Nandalal Bose. Estimado: todas las medidas, la galería de la Griha (no pude confirmar su forma exacta), el horno, el relieve y el batik, y el muro de barro con figuras (inspirado en Shyamali, que es de 1934 y cae fuera de la época). Recomiendo (a) paja para el dormitorio: es lo que dice el plan. ${k(gA)} triángulos con todo.`,
      motor: 'En el juego: la Griha en la esquina del fondo; los dormitorios aparecen con el saber 2 (etapas 1-3); el taller a un costado, con el saber 3.' },
    { g: gB, ...med(gB), anim: vivo(gB), reco: true,
      nombre: 'Saberes 2, 5 y 6: Singha Sadan, la biblioteca y la granja',
      texto: 'Singha Sadan, la escuela de niñas: sala larga de teja con galería de pilares blancos, banco bajo la sombra y, al centro, la torre con el reloj y la campana al aire bajo su techo. La biblioteca de Visva-Bharati: dos pisos, arcada de entrada, sala de lectura con ventanales de arco y un linternón de vidrios de colores sobre la cumbrera, con los baúles de libros llegados de lejos. Y la granja de Sriniketan: el establo de muros de barro con techo de lata, el granero redondo de techo cónico de paja, el almiar, el pozo, el arado y la cerca de bambú.',
      nota: `Firme: Singha Sadan existe en Patha Bhavana, y el plan nombra su campana y su reloj. Estimado, y lo digo claro: no pude confirmar la forma de la torre, el reloj ni la campana (la búsqueda solo nombra el edificio), así que la torre central es mía; la biblioteca y la granja no tienen un edificio real que el plan nombre, son tipos de la región (techo de teja o paja, muro de barro). ${k(gB)} triángulos con todo.`,
      motor: 'En el juego: la biblioteca llega con Visva-Bharati (saber 5); la granja, con Sriniketan (saber 6); Singha Sadan sube con la escuela de niñas.' },
    { g: gC, ...med(gC), anim: vivo(gC),
      nombre: 'El dormitorio de barro en sus tres etapas',
      texto: 'Una misma pieza, la choza de los alumnos, para juzgar el crecimiento. Etapa 1: un cuarto de barro con el techo de paja casi cónico (la choza del primer día, de 1901). Etapa 2: la casa alargada con galería de postes y el alero que baja hacia delante. Etapa 3: dos alas en L con el zócalo encalado y su cenefa, la tinaja, el tulsi y el borde blanqueado del patio. Cada etapa cambia la silueta bastante más que la vara del 8 %.',
      nota: `Firme: el barro y la paja como material de las casas de Santiniketan (Dehali y Shyamali son de barro). Estimado: las medidas, el número de ventanas y el patio. Para ver cómo cambia con teja, está en la tarjeta A (b). ${k(gC)} triángulos con todo.`,
      motor: 'En el juego: el dormitorio crece con la etapa del saber 2; las otras piezas siguen la misma lógica (cada etapa cambia la silueta).' },
  ];
}
