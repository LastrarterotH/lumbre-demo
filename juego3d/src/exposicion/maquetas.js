/* ============================================================
   exposicion/maquetas · lo que se abre al tocar y el secreto (la Exposición de 1889, época id 10)
   - palacioAbierto(K): el Palacio de las Artes Liberales abierto como maqueta (la opción A de la fila 2, elegida por el trío),
     listo para abrirse EN SU SITIO: en el marco del Palacio de la hoja (5,4 × 2,6, el frente a +z), sin escalar; la época lo
     pone en MAQUETAS.palacio de piezas.js (centro y escala 0,85) y oculta el Palacio cerrado. Sin techo ni fachada del frente:
     las secciones de los OCHO países del mapa del juego (Francia, Argentina, Chile, Uruguay, Japón, Prusia, Estados Unidos e
     Inglaterra), cada una con su vitrina, su letrero en un tablero y su bandera en un mástil chico; pupitres, mapas murales,
     globos y cuadernos. userData.sitios: dónde se paran los visitantes (SITIOS_PALACIO, en coordenadas de la maqueta; piezas.js
     los da también en baldosas del tablero: SITIOS.palacioAbierto). Licencia declarada: que hubiera vitrinas por país dentro
     del Palacio está sin verificar (docs/decisiones-trio-2026-11-29.md).
   - ventanaSecreto(K): la lucarna encendida del café del Campo de Marte: el vidrio tenue con su halo, sus chispitas y su luz,
     y el destello del hallazgo. Centro en el origen, la cara a +z; la época la pone en SITIOS.ventana (x, alto, y).
     userData.actualizar(t, ve, hallado), userData.destello(t), userData.toque.
   - mesaSecreto(K): lo que se ve al tocar la lucarna: la mesa de la terraza bajo el farol, de noche, al doble de la escala de
     la gente (se pone en MAQUETAS.secreto): el librito de Jean Macé (Histoire d'une bouchée de pain), el mandil del Gran
     Oriente doblado y, en el muro del café, el cartel del Congreso Masónico Internacional del 16 y 17 de julio de 1889. Sin
     piso de damero ni columnas: nada que repita la logia de Santiago. userData.toques { libro, mandil, cartel } (los puntos
     que se tocan), actualizar(t, ve, hallado), destello(t), anim(t).
   - banderaMastil(K, pais, op) y texBandera8(pais): las banderas de los ocho países (piezas.js las usa en los mástiles del
     congreso). Las de 1889: Estados Unidos con 38 estrellas (aquí, un campo azul con puntos), Prusia negra y blanca,
     Uruguay con sus nueve franjas y el sol, la Union Jack por Inglaterra.
   Cada maqueta devuelve un THREE.Group con userData.anim(t, dt); lo que no se mueve ya va fundido.
   ============================================================ */
import * as THREE from 'three';
import * as SE from '../secretos.js';
import { EX, pon, propia, r2, O, h3, fundir, textura, matRep, celosia, farola } from './comun.js';
import { pabellon, vitrina, pupitre2, globo, pilaCuadernos, abaco, PZ } from './palacio.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const MT_ = new WeakMap();
function matTex(K, clave, tex, extra) { let m = MT_.get(K); if (!m) MT_.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, K.matMapa(tex, extra)); return m.get(clave); }
function lamina(K, mat, w, h) { return new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), mat); }
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }

/* ============================================================
   LAS BANDERAS DE LOS OCHO PAÍSES
   ============================================================ */
export const PAISES8 = {
  francia: { nombre: 'FRANCE', es: 'Francia' }, argentina: { nombre: 'ARGENTINE', es: 'Argentina' }, chile: { nombre: 'CHILI', es: 'Chile' },
  uruguay: { nombre: 'URUGUAY', es: 'Uruguay' }, japon: { nombre: 'JAPON', es: 'Japón' }, prusia: { nombre: 'PRUSSE', es: 'Prusia' },
  eeuu: { nombre: 'ÉTATS-UNIS', es: 'Estados Unidos' }, inglaterra: { nombre: 'ANGLETERRE', es: 'Inglaterra' },
};
function sol(g, x, y, r, c = '#e8b33a') { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, rr = i % 2 ? r * 0.62 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); g.beginPath(); g.arc(x, y, r * 0.5, 0, 7); g.fill(); }
const PINTA = {
  francia: (g, w, h) => { ['#26489a', '#f4f1e8', '#d0372d'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 3, 0, w / 3 + 1, h); }); },
  argentina: (g, w, h) => { ['#74acdf', '#f6f3ea', '#74acdf'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 3, w, h / 3 + 1); }); sol(g, w / 2, h / 2, h * 0.13); },
  chile: (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#d52b1e'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#1c3f94'; g.fillRect(0, 0, h / 2, h / 2); g.fillStyle = '#f6f3ea'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, r = i % 2 ? 2.2 : 5.5; g.lineTo(h / 4 + Math.cos(a) * r, h / 4 + Math.sin(a) * r); } g.fill(); },
  uruguay: (g, w, h) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#2a5aa8' : '#f6f3ea'; g.fillRect(0, i * h / 9, w, h / 9 + 1); } g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w * 0.4, h * 5 / 9); sol(g, w * 0.2, h * 5 / 18, h * 0.16); },
  japon: (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202f'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, 7); g.fill(); },
  prusia: (g, w, h) => { g.fillStyle = '#1e1c1c'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#f6f3ea'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#f6f3ea'; g.beginPath(); g.ellipse(w / 2, h * 0.27, 5, 4, 0, 0, 7); g.fill(); g.fillStyle = '#1e1c1c'; g.beginPath(); g.ellipse(w / 2, h * 0.27, 3, 2.4, 0, 0, 7); g.fill(); },
  eeuu: (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f6f3ea' : '#b8323a'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#2f3f7a'; g.fillRect(0, 0, w * 0.42, h * 7 / 13); g.fillStyle = '#f6f3ea'; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) g.fillRect(2 + i * 3.2, 2 + j * 4, 1.5, 1.5); },
  inglaterra: (g, w, h) => { g.fillStyle = '#2b3f7e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f6f3ea'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); g.strokeStyle = '#c8303a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#f6f3ea'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h / 2 - 5, w, 10); g.fillStyle = '#c8303a'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillRect(0, h / 2 - 3, w, 6); },
};
export const texBandera8 = pais => textura('mq-bandera-' + pais, 48, 32, PINTA[pais] || PINTA.francia);
/* la bandera de un país en su mástil (h: alto del mástil; ancho: el del paño, alto 2/3); el paño ondea (userData.vivo) */
export function banderaMastil(K, pais, { h = 1.2, ancho = 0.34, vel = 0.9, semilla = 0, mastil = true, color = EX.blanco } = {}) {
  const g = new THREE.Group(), alto = ancho * 2 / 3;
  if (mastil) { pon(g, K.malla(K.cilindro(0.011, 0.016, h, 6), color, O(0.0015)), 0, h / 2, 0); pon(g, K.malla(K.esfera(0.024, 0.4), EX.oro, { sinTinta: true }), 0, h + 0.015, 0); }
  const geo = propia(new THREE.PlaneGeometry(ancho, alto, 6, 1)); geo.translate(ancho / 2, 0, 0);
  const base = Float32Array.from(geo.getAttribute('position').array);
  const pano = new THREE.Mesh(geo, matTex(K, 'bandera-' + pais, texBandera8(pais), { side: THREE.DoubleSide })); pano.position.set(0.012, h - alto / 2 - 0.012, 0); pano.rotation.y = -0.5; pano.castShadow = true;
  pano.userData.vivo = true;
  pano.userData.animar = t => { const p = geo.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = base[i * 3], u = x / ancho; p.setZ(i, Math.sin(x * 8.4 / ancho - (t + semilla) * 3.6 * vel) * 0.07 * ancho * u * 2); p.setY(i, base[i * 3 + 1] - u * u * 0.04 * alto); } p.needsUpdate = true; };
  pano.userData.animar(semilla); g.add(pano); g.userData.pano = pano; return g;
}

/* ============================================================
   EL PALACIO ABIERTO
   ============================================================ */
const L = 5.4, D = 2.6, HG = 1.9, Y0 = 0.06, PV = 0.8, XP = L / 2 - PV / 2 + 0.05, ZP = D / 2 - PV / 2 + 0.05;
const texVanoM = () => textura('mq-vano', 64, 96, (g, w, h) => {
  g.fillStyle = PZ.estuco; g.fillRect(0, 0, w, h); g.fillStyle = PZ.estucoD; g.fillRect(0, h - 8, w, 8);
  g.fillStyle = PZ.azul; g.beginPath(); g.moveTo(8, h - 8); g.lineTo(8, 30); g.arc(w / 2, 30, w / 2 - 8, PI, 0); g.lineTo(w - 8, h - 8); g.fill();
  g.fillStyle = '#9fc0d2'; g.beginPath(); g.moveTo(12, h - 10); g.lineTo(12, 30); g.arc(w / 2, 30, w / 2 - 12, PI, 0); g.lineTo(w - 12, h - 10); g.fill();
  g.strokeStyle = PZ.azulD; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, 10); g.lineTo(w / 2, h - 10); for (const y of [44, 66]) { g.moveTo(12, y); g.lineTo(w - 12, y); } g.stroke();
}, { repetir: true });
const texFrisoM = () => textura('mq-friso', 64, 16, (g, w, h) => { g.fillStyle = EX.terracota; g.fillRect(0, 0, w, h); g.fillStyle = EX.oro; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2); for (let i = 0; i < 2; i++) { g.fillStyle = EX.turquesa; g.fillRect(i * 32 + 6, 4, 20, 8); } }, { repetir: true });
const texParq = () => textura('mq-parquet', 64, 64, (g, w, h) => { g.fillStyle = '#c49a68'; g.fillRect(0, 0, w, h); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? '#b98f5e' : '#cfa572'; g.fillRect(i * 16 + (j % 2) * 8, j * 8, 15, 7); } }, { repetir: true });
const texMapaFr = () => textura('mq-mapa-fr', 64, 64, (g, w, h) => { g.fillStyle = '#efe6cc'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9d0dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9dcb4'; g.beginPath(); [[30, 6], [44, 12], [56, 22], [52, 36], [56, 50], [40, 58], [28, 56], [16, 48], [12, 34], [6, 26], [18, 18]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); g.strokeStyle = '#7a5a3a'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#c8303a'; g.beginPath(); g.arc(34, 20, 2, 0, 7); g.fill(); g.fillStyle = '#3a2f26'; g.font = 'bold 7px Georgia'; g.textAlign = 'center'; g.fillText('FRANCE', 32, 62); });
const texMundoM = () => textura('mq-mundo', 96, 56, (g, w, h) => { g.fillStyle = '#a9c6d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#e3d6a8'; [[18, 18, 12, 9], [24, 38, 6, 12], [48, 16, 9, 8], [52, 32, 8, 12], [72, 18, 16, 9], [80, 40, 7, 5]].forEach(([x, y, a, b]) => { g.beginPath(); g.ellipse(x, y, a, b, 0.3, 0, 7); g.fill(); }); g.strokeStyle = 'rgba(60,80,100,.35)'; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo(i * w / 6, h); g.stroke(); } });
const texTablaM = () => textura('mq-tabla', 48, 64, (g, w, h) => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2f26'; g.font = 'bold 6px Georgia'; g.textAlign = 'center'; g.fillText('SYSTÈME', w / 2, 9); g.fillText('MÉTRIQUE', w / 2, 16); for (let i = 0; i < 6; i++) { g.fillStyle = ['#3b68a6', '#b5583e', '#4b6650'][i % 3]; g.fillRect(8, 22 + i * 6.5, 6 + i * 5, 4); } });
const texTrabajosM = () => textura('mq-trabajos', 96, 64, (g, w, h) => { g.fillStyle = '#7a5532'; g.fillRect(0, 0, w, h); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const x = 4 + i * 15.3, y = 4 + j * 20; g.fillStyle = h3(i, j) < 0.5 ? '#f4ecd6' : '#f8f2e4'; g.fillRect(x, y, 13, 17); g.fillStyle = '#1d1c22'; for (let k = 0; k < 3; k++) g.fillRect(x + 3 + k * 3.5, y + 3, 1.5, 11 - k * 2); } });
/* el letrero de una sección: el nombre en francés (como en el catálogo de 1889) en una tabla azul con filete de oro */
function texLetrero(pais) { const n = PAISES8[pais].nombre; return textura('mq-let-' + pais, 192, 48, (g, w, h) => { g.fillStyle = '#2e3b5e'; g.fillRect(0, 0, w, h); g.strokeStyle = EX.oro; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); const bw = 34; g.save(); g.translate(8, 9); PINTA[pais](g, bw, h - 18); g.restore(); g.strokeStyle = '#f2e2a8'; g.lineWidth = 1; g.strokeRect(8, 9, bw, h - 18); g.fillStyle = '#f2e2a8'; let f = 22; g.font = `bold ${f}px Georgia, serif`; while (g.measureText(n).width > w - bw - 26 && f > 9) { f--; g.font = `bold ${f}px Georgia, serif`; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, (w + bw + 8) / 2, h / 2 + 1); }); }
/* una sección: el letrero en dos postes, la bandera en su mástil chico, la vitrina adelante con sus cuadernos (frente a +z) */
function seccion(K, pais, { ancho = 0.72, cosas = 'cuadernos', semilla = 1, vit = true } = {}) {
  const g = new THREE.Group(), hp = 0.95;
  [-1, 1].forEach(s => { bx(g, K, 0.03, hp, 0.03, PZ.robleD, s * ancho / 2, hp / 2, -0.12, O(0.0012)); pon(g, K.malla(K.esfera(0.022, 0.4), EX.oro, { sinTinta: true }), s * ancho / 2, hp + 0.02, -0.12); });
  bx(g, K, ancho + 0.04, 0.2, 0.025, EX.oroD, 0, hp - 0.12, -0.12, O(0.0012));
  const l = lamina(K, matTex(K, 'let-' + pais, texLetrero(pais)), ancho - 0.02, 0.175); l.position.set(0, hp - 0.12, -0.105); g.add(l);
  const b = banderaMastil(K, pais, { h: 1.3, ancho: 0.32, semilla, vel: 0.6 }); b.position.set(-ancho / 2 - 0.02, 0, -0.12); g.add(b);
  if (vit) { const v = vitrina(K, { w: Math.min(0.62, ancho - 0.06), d: 0.28, semilla: semilla * 3 + 1, cosas }); v.position.set(0, 0, 0.12); g.add(v); }
  return g;
}
/* un mapa o lámina mural con su marco de roble (frente a +z) */
function mural(K, clave, tex, w, h) { const g = new THREE.Group(); bx(g, K, w + 0.04, h + 0.04, 0.02, PZ.robleD, 0, 0, 0, O(0.0012)); const l = lamina(K, matTex(K, clave, tex), w, h); l.position.z = 0.012; g.add(l); return g; }
/* dónde se paran los visitantes: delante de cada sección, mirándola (coordenadas de la maqueta, sin escalar) */
export const SITIOS_PALACIO = [
  { x: -1.45, z: -0.25, mira: [-1.45, -0.9], pais: 'japon' }, { x: -0.3, z: -0.1, mira: [-0.15, -0.9], pais: 'francia' }, { x: 0.2, z: -0.12, mira: [0.05, -0.9], pais: 'francia' },
  { x: 1.2, z: -0.25, mira: [1.12, -0.9], pais: 'prusia' }, { x: -1.9, z: 0.1, mira: [-2.55, 0.05], pais: 'argentina' },
  { x: -1.05, z: 0.98, mira: [-1.35, 0.5], pais: 'chile' }, { x: -0.15, z: 1.0, mira: [-0.45, 0.5], pais: 'uruguay' },
  { x: 0.8, z: 0.98, mira: [0.5, 0.5], pais: 'eeuu' }, { x: 1.75, z: 1.0, mira: [1.45, 0.5], pais: 'inglaterra' },
  { x: 2.0, z: 0.0, mira: [1.0, -0.6], pais: null },
];
export function palacioAbierto(K) {
  const raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g);
  pon(g, K.malla(K.caja(L + 0.2, Y0, D + 0.2), EX.caliza, O(0.004)), 0, Y0 / 2, 0);
  pon(g, K.malla(K.caja(L - 0.1, 0.012, D - 0.1), matRep(K, 'mq-parq', texParq(), 9, 4), { sinTinta: true }), 0, Y0 + 0.006, 0);
  // el muro del fondo y el de la izquierda, por dentro, con sus vidrieras y el friso; la cornisa
  pon(g, K.malla(K.caja(L, HG - Y0, 0.1), PZ.estucoD, O(0.004)), 0, Y0 + (HG - Y0) / 2, -D / 2 + 0.05);
  pon(g, K.malla(K.caja(0.1, HG - Y0, D), PZ.estucoD, O(0.004)), -L / 2 + 0.05, Y0 + (HG - Y0) / 2, 0);
  const vF = lamina(K, matRep(K, 'mq-vano', texVanoM(), 14, 1), L - 0.2, 1.45); vF.position.set(0, Y0 + 0.78, -D / 2 + 0.104); g.add(vF);
  const vI = lamina(K, matRep(K, 'mq-vano', texVanoM(), 7, 1), D - 0.2, 1.45); vI.rotation.y = PI / 2; vI.position.set(-L / 2 + 0.104, Y0 + 0.78, 0); g.add(vI);
  const fF = lamina(K, matRep(K, 'mq-friso', texFrisoM(), 12, 1), L - 0.2, 0.2); fF.position.set(0, HG - 0.17, -D / 2 + 0.105); g.add(fF);
  const fI = lamina(K, matRep(K, 'mq-friso', texFrisoM(), 6, 1), D - 0.2, 0.2); fI.rotation.y = PI / 2; fI.position.set(-L / 2 + 0.105, HG - 0.17, 0); g.add(fI);
  bx(g, K, L, 0.07, 0.18, EX.calizaL, 0, HG - 0.03, -D / 2 + 0.07); bx(g, K, 0.18, 0.07, D, EX.calizaL, -L / 2 + 0.07, HG - 0.03, 0);
  // los pabellones: los dos del fondo enteros; los del frente, cortados (el corte, claro)
  pon(g, pabellon(K, { lado: PV }), -XP, Y0, -ZP); pon(g, pabellon(K, { lado: PV }), XP, Y0, -ZP);
  for (const s of [-1, 1]) { bx(g, K, PV, 0.34, PV, EX.caliza, s * XP, Y0 + 0.17, ZP, O(0.004)); bx(g, K, PV - 0.12, 0.012, PV - 0.12, PZ.corte, s * XP, Y0 + 0.346, ZP, { sinTinta: true }); }
  // el muro del frente y el de la derecha, cortados al zócalo
  bx(g, K, L - 2 * PV, 0.16, 0.1, EX.caliza, 0, Y0 + 0.08, D / 2 - 0.05); bx(g, K, 0.1, 0.16, D - 2 * PV, EX.caliza, L / 2 - 0.05, Y0 + 0.08, 0);
  bx(g, K, L - 2 * PV, 0.012, 0.08, PZ.corte, 0, Y0 + 0.166, D / 2 - 0.05, { sinTinta: true }); bx(g, K, 0.08, 0.012, D - 2 * PV, PZ.corte, L / 2 - 0.05, Y0 + 0.166, 0, { sinTinta: true });
  // las columnas de hierro azul de la nave y su viga
  const C = celosia();
  for (const x of [-1.95, -0.65, 0.65, 1.95]) { C.barra([x, Y0, -0.5], [x, HG, -0.5], 0.05, PZ.azulD); bx(g, K, 0.09, 0.05, 0.09, EX.oro, x, HG - 0.12, -0.5, { sinTinta: true }); }
  C.barra([-1.95, HG, -0.5], [1.95, HG, -0.5], 0.06, PZ.azul);
  for (let i = 0; i < 12; i++) { const x = -1.95 + i * 0.325; C.barra([x, HG, -0.5], [x + 0.325, HG - 0.12, -0.5], 0.014, PZ.azulD); }
  g.add(C.malla(K, { grosor: 0.003 }));
  const vivos = new THREE.Group(); raiz.add(vivos);
  const zF = -D / 2 + 0.42;
  const sec = (pais, x, z, op = {}, ry = 0) => { const s = seccion(K, pais, op); s.position.set(x, Y0, z); s.rotation.y = ry; g.add(s); return s; };
  // el fondo: Japón (la pared de trabajos de alumnos), Francia (el mapa, el sistema métrico, dos pupitres y la mesa de cuadernos), Prusia (el ábaco y el mapa)
  sec('japon', -1.45, zF, { cosas: 'libros', semilla: 1 });
  const tj = mural(K, 'trabajos', texTrabajosM(), 0.78, 0.52); tj.position.set(-1.45, Y0 + 1.05, -D / 2 + 0.115); g.add(tj);
  sec('francia', -0.1, zF, { ancho: 0.9, cosas: 'cuadernos', semilla: 2 });
  const mf = mural(K, 'mapa-fr', texMapaFr(), 0.5, 0.5); mf.position.set(-0.35, Y0 + 1.08, -D / 2 + 0.115); g.add(mf);
  const tm = mural(K, 'tabla', texTablaM(), 0.3, 0.4); tm.position.set(0.23, Y0 + 1.05, -D / 2 + 0.115); g.add(tm);
  for (const x of [-0.4, 0.25]) pon(g, pupitre2(K, { w: 0.5 }), x, Y0, zF + 0.55);
  sec('prusia', 1.12, zF, { cosas: 'libros', semilla: 3 });
  pon(g, abaco(K), 0.72, Y0, zF + 0.32);
  const mp = mural(K, 'mundo', texMundoM(), 0.62, 0.36); mp.position.set(1.15, Y0 + 1.08, -D / 2 + 0.115); g.add(mp);
  // la izquierda: Argentina, contra el muro, con el planisferio
  sec('argentina', -L / 2 + 0.3, 0.02, { ancho: 0.7, cosas: 'objetos', semilla: 4 }, PI / 2);
  const ma = mural(K, 'mundo', texMundoM(), 0.5, 0.3); ma.rotation.y = PI / 2; ma.position.set(-L / 2 + 0.115, Y0 + 1.1, 0.02); g.add(ma);
  // la isla del frente: Chile, Uruguay, Estados Unidos e Inglaterra en fila, de cara a la cámara, y los globos
  [['chile', -1.35], ['uruguay', -0.45], ['eeuu', 0.5], ['inglaterra', 1.45]].forEach(([p, x], i) => sec(p, x, 0.5, { ancho: 0.7, cosas: i % 2 ? 'libros' : 'cuadernos', semilla: 5 + i }));
  pon(g, globo(K, { r: 0.17, pie: 0.42 }), 2.05, Y0, 0.45);
  pon(g, globo(K, { r: 0.07, pie: 0.06 }), 0.47, Y0 + 0.4, zF + 0.12);
  for (let i = 0; i < 4; i++) pon(g, pilaCuadernos(K, 4 + i % 3, i + 7), -1.95 + i * 0.13, Y0, 1.1);
  // las cajas de cuadernos recién llegadas, junto a la puerta de la derecha
  for (let i = 0; i < 3; i++) { const c = bx(g, K, 0.24, 0.17, 0.2, '#c9a26a', 2.05 + (i % 2) * 0.1, Y0 + 0.085 + Math.floor(i / 2) * 0.17, 0.95 - (i % 2) * 0.05, O(0.0015)); c.rotation.y = h3(i, 5) * 0.3; }
  // lo quieto, fundido (los paños de las banderas llevan userData.vivo y quedan aparte, animados)
  fundir(K, g, 0.008);
  raiz.name = 'palacio-abierto';
  raiz.userData.sitios = SITIOS_PALACIO; raiz.userData.pieza = g;
  raiz.userData.anim = animador(raiz);
  raiz.userData.ficha = { titulo: 'Las secciones escolares', texto: 'Cada país traía sus pupitres, sus mapas y los cuadernos de sus alumnos: la escuela de todo el mundo en una sola nave.' };
  return raiz;
}

/* ============================================================
   EL SECRETO: la lucarna del café y la mesa bajo el farol
   ============================================================ */
const texHalo = () => textura('mq-halo', 64, 64, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
const oro = (c, op, add = true) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, opacity: op, ...(add ? { blending: THREE.AdditiveBlending } : {}) });
/* la lucarna encendida (0,13 × 0,15 en el tablero: la del café), cara a +z */
export function ventanaSecreto(K) {
  const g = new THREE.Group(), w = 0.12, h = 0.14;
  const vid = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), oro('#ffcf7a', 0.9, false)); vid.position.z = 0.006; g.add(vid);
  const barras = new THREE.Group(); barras.position.z = 0.008; g.add(barras);
  [[w, 0.006, 0, 0], [0.005, h, 0, 0]].forEach(([bw, bh, x, y]) => { const b = new THREE.Mesh(propia(new THREE.PlaneGeometry(bw, bh)), new THREE.MeshBasicMaterial({ color: '#3a2a20' })); b.position.set(x, y, 0); barras.add(b); });
  const halo = new THREE.Mesh(propia(new THREE.PlaneGeometry(w * 5, h * 4)), new THREE.MeshBasicMaterial({ color: '#ffd98a', map: texHalo(), transparent: true, depthWrite: false, opacity: 0.5, blending: THREE.AdditiveBlending })); halo.position.z = 0.012; g.add(halo);
  const ch = SE.chispitas(6, 0.18, 0.3); ch.position.set(0, -0.08, 0.05); g.add(ch);
  const anillo = new THREE.Mesh(propia(new THREE.RingGeometry(0.9, 1, 40)), oro('#fff0c0', 0)); anillo.position.z = 0.015; g.add(anillo);
  const luz = new THREE.PointLight('#ffb35c', 0, 2.2, 1.6); luz.position.set(0, 0, 0.25); g.add(luz);
  g.traverse(o => { o.userData.vivo = true; if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2; } });
  g.visible = false; let t0 = -99;
  g.name = 'ventana-secreto-cafe';
  g.userData.toque = new THREE.Vector3(0, 0, 0.05);
  g.userData.destello = t => { t0 = t; };
  g.userData.actualizar = (t, ve, hallado = false) => {
    const d = t - t0, fl = d >= 0 && d < 1.4;
    g.visible = ve || fl; if (!g.visible) { luz.intensity = 0; return; }
    const pulso = 0.82 + 0.12 * Math.sin(t * 1.1) + 0.06 * Math.sin(t * 3.7 + 1);
    vid.material.opacity = 0.62 + 0.3 * pulso; halo.material.opacity = 0.32 * pulso + (fl ? 0.6 * (1 - d / 1.4) : 0);
    luz.intensity = 0.9 * pulso + (fl ? 3 * (1 - d / 1.4) : 0);
    ch.visible = ve && !hallado; if (ch.visible) ch.userData.titilar(t);
    if (fl) { const u = d / 1.4; anillo.scale.setScalar(0.04 + 0.5 * u); anillo.material.opacity = 0.8 * (1 - u); } else anillo.material.opacity = 0;
  };
  g.userData.anim = t => g.userData.actualizar(t, true, false);
  return g;
}
/* el cartel del Congreso Masónico Internacional (16 y 17 de julio de 1889, convocado por el Gran Oriente de Francia) */
const texCartelMas = () => textura('mq-cartel-mas', 128, 176, (g, w, h) => {
  g.fillStyle = '#efe4c6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a4c7d'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10);
  g.fillStyle = '#2a4c7d'; g.textAlign = 'center';
  const L = [['GRAND ORIENT DE FRANCE', 9, 22], ['CONGRÈS', 20, 52], ['MAÇONNIQUE', 15, 72], ['INTERNATIONAL', 13, 90], ['PARIS', 16, 118], ['16 et 17 juillet 1889', 10, 140], ['rue Cadet, 16', 9, 158]];
  L.forEach(([t, f, y], i) => { let q = f; g.font = `bold ${q}px Georgia, serif`; while (g.measureText(t).width > w - 18 && q > 6) { q--; g.font = `bold ${q}px Georgia, serif`; } g.fillStyle = i === 1 ? '#8a2a2a' : '#2a4c7d'; g.fillText(t, w / 2, y); });
  g.fillStyle = '#8a2a2a'; g.fillRect(24, 98, w - 48, 2);
});
const texLibroMace = () => textura('mq-libro-mace', 64, 88, (g, w, h) => { g.fillStyle = '#3d5a3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d6b45a'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#efd78e'; g.textAlign = 'center'; g.font = 'bold 8px Georgia'; ['HISTOIRE', "D'UNE", 'BOUCHÉE', 'DE PAIN'].forEach((t, i) => g.fillText(t, w / 2, 22 + i * 10)); g.font = 'italic 7px Georgia'; g.fillText('Jean Macé', w / 2, 72); });
const texMandil = () => textura('mq-mandil', 64, 64, (g, w, h) => { g.fillStyle = '#f4efe2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f5aa0'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6); g.strokeStyle = '#c03a30'; g.lineWidth = 1.5; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#2f5aa0'; g.beginPath(); g.arc(w / 2, h / 2 + 4, 6, 0, 7); g.fill(); });
const texMuroCafe = () => textura('mq-muro-cafe', 64, 64, (g, w, h) => { g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, w, h); for (let f = 0; f < 4; f++) for (let i = -1; i < 3; i++) { g.fillStyle = ['#e2d7bd', '#ddd1b5', '#e6dcc4'][(f + i + 3) % 3]; g.fillRect(i * 24 + (f % 2) * 12 + 1, f * 16 + 1, 22, 14); } }, { repetir: true });
export function mesaSecreto(K) {
  const raiz = new THREE.Group(), g = new THREE.Group(), vivos = new THREE.Group(); raiz.add(g, vivos);
  // el suelo de la terraza y el muro del café detrás, con su vidriera apagada y el cartel pegado
  bx(g, K, 2.3, 0.04, 1.5, '#cfc3a6', 0, 0.02, 0.15, O(0.002));
  pon(g, K.malla(K.caja(2.3, 1.7, 0.14), matRep(K, 'mq-muro-cafe', texMuroCafe(), 6, 4), O(0.003)), 0, 0.85, -0.62);
  bx(g, K, 2.36, 0.08, 0.2, EX.calizaL, 0, 1.72, -0.62, O(0.002));
  for (const x of [0.25, 0.85]) { bx(g, K, 0.46, 0.9, 0.02, '#26323c', x, 0.65, -0.545, { sinTinta: true }); bx(g, K, 0.5, 0.94, 0.03, EX.fundicion, x, 0.65, -0.56, O(0.0012)); }
  const ca = lamina(K, matTex(K, 'cartel-mas', texCartelMas()), 0.44, 0.6); ca.position.set(-0.55, 0.92, -0.545); g.add(ca);
  bx(g, K, 0.46, 0.62, 0.006, '#e3d8bb', -0.55, 0.92, -0.551, { sinTinta: true });
  // la mesa redonda de mármol con su pie de fundición y dos sillas de bistró
  const mx = -0.15, mz = 0.25;
  pon(g, K.malla(K.cilindro(0.34, 0.34, 0.035, 20), '#efe9dc', O(0.002)), mx, 0.72, mz);
  pon(g, K.malla(K.cilindro(0.025, 0.05, 0.7, 8), EX.fundicionD, O(0.0015)), mx, 0.36, mz);
  pon(g, K.malla(K.cilindro(0.16, 0.18, 0.03, 12), EX.fundicionD, O(0.0015)), mx, 0.015, mz);
  for (const [a, x, z] of [[0.6, mx + 0.48, mz + 0.18], [-2.3, mx - 0.5, mz + 0.1]]) {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = a; g.add(s);
    pon(s, K.malla(K.cilindro(0.15, 0.15, 0.03, 14), EX.madera, O(0.0015)), 0, 0.42, 0);
    for (let i = 0; i < 4; i++) { const q = i / 4 * 2 * PI + 0.4, p = K.malla(K.cilindro(0.012, 0.014, 0.42, 5), EX.maderaD, { sinTinta: true }); p.position.set(Math.cos(q) * 0.1, 0.21, Math.sin(q) * 0.1); g.add(p); p.position.applyMatrix4(new THREE.Matrix4().makeRotationY(a)); p.position.add(s.position); }
    const re = K.malla(K.toro(0.13, 0.014, PI), EX.maderaD, O(0.001)); re.position.set(0, 0.62, -0.1); s.add(re);
  }
  // el farol de gas, alto, junto a la mesa (encendido)
  const fa = farola(K, { h: 2.5 }); fa.position.set(mx - 0.55, 0, mz - 0.25); g.add(fa);
  const fl = fa.userData.farol; if (fl && fl.material) { fl.material = fl.material.clone(); fl.material.emissive = new THREE.Color('#ffcf7a'); fl.material.emissiveIntensity = 1.2; }
  // sobre la mesa: el librito de Macé, el mandil doblado del Gran Oriente y una taza
  const yT = 0.74, toques = {};
  const lib = new THREE.Group(); lib.position.set(mx - 0.12, yT, mz + 0.06); lib.rotation.y = 0.35; vivos.add(lib);
  bx(lib, K, 0.17, 0.035, 0.23, '#efe4c6', 0, 0.018, 0, { sinTinta: true }); bx(lib, K, 0.175, 0.008, 0.235, '#3d5a3a', 0, 0.039, 0, O(0.001)); bx(lib, K, 0.175, 0.008, 0.235, '#3d5a3a', 0, -0.002, 0, O(0.001));
  const tl = lamina(K, matTex(K, 'libro-mace', texLibroMace()), 0.16, 0.22); tl.rotation.x = -PI / 2; tl.position.y = 0.044; lib.add(tl);
  toques.libro = lib.position.clone();
  const man = new THREE.Group(); man.position.set(mx + 0.13, yT, mz - 0.06); man.rotation.y = -0.25; vivos.add(man);
  bx(man, K, 0.24, 0.022, 0.2, '#f4efe2', 0, 0.011, 0, O(0.001));
  const tm = lamina(K, matTex(K, 'mandil', texMandil()), 0.235, 0.195); tm.rotation.x = -PI / 2; tm.position.y = 0.023; man.add(tm);
  const so = K.malla(propia(new THREE.CircleGeometry(0.1, 3, PI / 2)), matTex(K, 'mandil', texMandil()), { sinTinta: true }); so.rotation.x = -PI / 2; so.scale.set(1.2, 0.7, 1); so.position.set(0, 0.026, -0.04); man.add(so);
  toques.mandil = man.position.clone();
  pon(g, K.malla(K.cilindro(0.035, 0.028, 0.05, 10), '#f4f1e8', O(0.001)), mx + 0.05, yT + 0.03, mz + 0.2); pon(g, K.malla(K.cilindro(0.06, 0.06, 0.006, 12), '#f4f1e8', { sinTinta: true }), mx + 0.05, yT + 0.004, mz + 0.2);
  toques.cartel = new THREE.Vector3(-0.55, 0.92, -0.53);
  // el brillo del hallazgo: chispitas sobre cada cosa (mientras no se halla) y el anillo del destello
  const chs = [toques.libro, toques.mandil, toques.cartel].map(p => { const c = SE.chispitas(5, 0.18, 0.28); c.position.copy(p).add(new THREE.Vector3(0, 0.05, 0.05)); vivos.add(c); return c; });
  const luz = new THREE.PointLight('#ffcf8a', 1.4, 3.2, 1.6); luz.position.set(mx - 0.5, 2.3, mz - 0.1); raiz.add(luz);
  const charco = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.6, 1.6)), new THREE.MeshBasicMaterial({ color: '#ffd98a', map: texHalo(), transparent: true, depthWrite: false, opacity: 0.35, blending: THREE.AdditiveBlending })); charco.rotation.x = -PI / 2; charco.position.set(mx, 0.045, mz); vivos.add(charco);
  const anillo = new THREE.Mesh(propia(new THREE.RingGeometry(0.9, 1, 40)), oro('#fff0c0', 0)); anillo.rotation.x = -PI / 2; anillo.position.set(mx, yT + 0.05, mz); vivos.add(anillo);
  vivos.traverse(o => { o.userData.vivo = true; });
  fundir(K, g, 0.006);
  let t0 = -99;
  raiz.name = 'mesa-secreto';
  raiz.userData.toques = toques; raiz.userData.pieza = g; raiz.userData.escala = 2;
  raiz.userData.destello = t => { t0 = t; };
  raiz.userData.actualizar = (t, ve = true, hallado = false) => {
    const d = t - t0, fl2 = d >= 0 && d < 1.6;
    chs.forEach(c => { c.visible = ve && !hallado; if (c.visible) c.userData.titilar(t); });
    charco.material.opacity = 0.3 + 0.05 * Math.sin(t * 1.3);
    luz.intensity = 1.3 + 0.1 * Math.sin(t * 2.1) + (fl2 ? 3 * (1 - d / 1.6) : 0);
    if (fl2) { const u = d / 1.6; anillo.scale.setScalar(0.05 + 0.7 * u); anillo.material.opacity = 0.8 * (1 - u); } else anillo.material.opacity = 0;
  };
  raiz.userData.anim = t => raiz.userData.actualizar(t, true, false);
  raiz.userData.ficha = { titulo: 'La mesa bajo el farol', texto: 'Un librito de Jean Macé, un mandil doblado y el cartel del Congreso Masónico de julio de 1889.' };
  return raiz;
}
