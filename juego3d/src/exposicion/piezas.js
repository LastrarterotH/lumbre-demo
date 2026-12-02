/* ============================================================
   exposicion/piezas · LAS PIEZAS, LA GENTE Y EL TABLERO FIJO de la Exposición Universal de París de 1889 en el juego
   (época id 10, la escuela pública: docs/era10-plan.md, docs/balance-epoca10.md; el tablero C de la hoja de bocetos,
   elegido por el trío en docs/decisiones-trio-2026-11-29.md, Consulta 2). La hoja de etapas: juego3d/bocetos/exposicion-etapas.html.

   EL CONTRATO (para lugares.js, valle.js y epocas/epoca10.js). Todo en baldosas del tablero (x, y del juego = x, z de three):
   - ANCLAS[id] = { x, y, alto }: el punto que se toca y donde va el rótulo de cada cosa (alto: la altura del rótulo). Las de
     los seis saberes son el origen de su pieza: crear(K, n) devuelve P = pieza(ANCLAS[id]) y la época pone
     P.obj.position.set(ancla.x, 0, ancla.y). El cuerpo de cada pieza queda DETRÁS de su ancla (−z) y le deja libre el frente.
   - PIEZAS: [{ id, i, crear(K, n) }] con i = 69 Prusia, 70 la Escuela Normal, 71 el kindergarten, 72 la ley, 73 el libro de
     lectura, 74 el Congreso de 1889 (el Palacio). n = 0 (sin crear: el solar con su cartel), 1, 2, 3. Sin gente (la pone el
     motor). Ya escaladas para el tablero. Lo que se mueve lleva userData.vivo (banderas, humo, el tren). La Normal en su
     etapa 3 trae P.tren (el trencito Decauville) y moverTren(P, u) lo saca del andén (u = 0 detenido, 1 ido).
   - CUERPOS[id] = { x, y, esc, caja: [x0, y0, x1, y1] }: dónde queda el cuerpo de cada saber y su huella en la etapa 3.
   - torreJuego(K, etapa): la torre en CUATRO estados atados al reloj de las leyes (etapaTorreEx de 09h): 0 el Campo de Marte
     vacío con las estacas, los cimientos y la barraca; 1 los pies con andamios (1887); 2 hasta la segunda plataforma (1888);
     3 terminada y de fiesta (1889). Va en ANCLAS.torre (su centro; base de 6,3 × 6,3). faro(torre, noche01, t): los haces del
     faro tricolor, apagados de día; con noche01 (0 de día, 1 de noche) se encienden suaves, anchos y lentos.
   - LO FIJO: fijos(K) arma todo lo que no es saber, ya puesto en el tablero (el muelle con sus cajas y la grúa, la gabarra, el
     puente de Iéna, los pabellones de Argentina y de Chile, el baúl de Sarmiento a la puerta, el café con su terraza y el
     banco de Kergomard) y devuelve el grupo con userData { cafe, ventana, baul, gruas }. Las piezas sueltas también se
     exportan: muelle(K), gruaJuego(K), puenteJuego(K), cafeTerraza(K), baulSarmiento(K), cajaCuadernos(K) (la caja que será
     la luz recogible de los cuadernos 📓), bancoKergomard(K). FIJOS dice dónde va cada una ({ x, z, ry, esc }).
   - Los vapores: vaporJuego(K, i) y moverVapor(v, t, { periodo, fase }) → { atracado, visible }: llegan río abajo hasta el
     atracadero del muelle (RIO.atraque), se quedan, giran y se van. El agua y los muros del Sena son de valle.js (RIO).
   - SITIOS: asientos y puestos con su mirada para sentar o parar gente (los pupitres de Prusia por etapa con asientosPrusia(n),
     el patio de la Normal y el andén, el corro del kindergarten, los bancos del libro, la cola del muelle, las mesas del café,
     la escalinata del Palacio, el banco de Kergomard, la ventana del secreto). Cada uno { x, y, alto, mira: { x, y } };
     alto es la altura del piso donde se para (o del asiento, con sentado: true).
   - MAQUETAS: dónde se abren el Palacio (palacioAbierto, en su sitio, a la escala del Palacio) y la mesa del secreto.
   - LA GENTE: aPersona(op), gente(K, x, z, giro, op) (para la hoja), opcionesJuegoEx(op) (para crearPersona del juego), las
     constantes KERGOMARD, MOZO, ESTIBADOR, MAESTRA y las funciones normalista(k), normalistaMujer(k), maestra(k), nino(k),
     nina(k), parvulo(k), delegado(k), estibador(k), visitante(k), dama(k), mozo(k); conMaleta(K, p) cuelga la maleta de la
     mano de una persona del juego (pose 'exMaleta' al caminar, 'exMaletaQuieto' parada). Sarmiento NO es persona (murió en
     1888): es el baúl.
   - Las maquetas (palacioAbierto, ventanaSecreto, mesaSecreto) viven en maquetas.js y se reexportan aquí.
   CAMBIOS AL TABLERO C DE LA HOJA (tablero.js no se tocó; estas anclas mandan): el libro de lectura se mudó del rincón de
   la izquierda al fondo, entre el pabellón de Chile y el café (sus rótulos se pisaban con los de Kergomard y el kindergarten);
   Chile entra al fondo, a la derecha de la alameda; Kergomard tiene su banco junto al kindergarten, al borde izquierdo; el
   kindergarten queda un poco más atrás y la Normal un poco más adelante (con la cruzada de z ≈ 12,5 libre entre los dos);
   Argentina baja un poco y el muelle se corre hacia el puente. Valle.js debe sacar los árboles y parterres que caían donde
   ahora están Chile y el libro (el castaño de (7,6, 3,0), el de (6,77, 3,23) y el parterre de (5,32, 3,48)).
   ============================================================ */
import * as THREE from 'three';
import { pieza } from '../piezas.js';
import { POSES } from '../actores.js';
import { opcionesJuego } from '../yverdon/comun.js';
import { EX, pon, propia, r2, O, h3, fundir, textura, farola, banco, persona, matCaliza, matZinc, celosia, grua } from './comun.js';
import { torre, ALTURAS, S as MT, W as WT, G as GT } from './torre.js';
import { palacio } from './palacio.js';
import { escuelaNormal, escuelaPrusia, kindergarten, laLey, libroLectura, pabellonArgentina, pabellonChile } from './escuela.js';
import { vapor, gabarra, gruaMuelle, cajaPais, puenteIena } from './rio.js';
import { banderaMastil, SITIOS_PALACIO } from './maquetas.js';

export { palacioAbierto, ventanaSecreto, mesaSecreto, banderaMastil, texBandera8, PAISES8 } from './maquetas.js';

const PI = Math.PI;
const bx = (g, K, w, h, d, c, x, y, z, o = O(0.002)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), c, o), x, y, z);
const f3 = v => +v.toFixed(3);

/* ============================================================
   EL TABLERO: dónde va cada cosa
   ============================================================ */
/* los cuerpos de los seis saberes: el centro de la pieza de la hoja (escuela.js, palacio.js) y su escala en el tablero */
const C = {
  prusia: { c: [15.25, 8.05], s: 0.85 },
  normal: { c: [4.9, 14.6], s: 0.8 },
  kinder: { c: [4.4, 9.9], s: 0.75 },
  ley: { c: [9.55, 15.2], s: 0.8 },
  libro: { c: [8.75, 2.75], s: 0.85 },
  palacio: { c: [14.6, 4.0], s: 0.85 },
};
export const ANCLAS = {
  // los seis saberes (el frente de cada uno: donde se para su gente y se lee su rótulo)
  prusia: { x: 15.1, y: 9.13, alto: 0.9 },
  normal: { x: 4.9, y: 16.6, alto: 1.7 },
  kinder: { x: 4.35, y: 12.05, alto: 1.3 },
  ley: { x: 10.0, y: 16.4, alto: 1.9 },
  libro: { x: 8.65, y: 4.35, alto: 1.45 },
  palacio: { x: 14.6, y: 6.2, alto: 1.2 },
  // lo demás que se toca
  torre: { x: 10, y: 10, alto: 3.0, rotulo: { x: 12.6, y: 12.0 } },
  muelle: { x: 14.55, y: 13.7, alto: 0.5 },
  cafe: { x: 10.85, y: 4.95, alto: 0.8 },
  argentina: { x: 17.75, y: 10.3, alto: 0.8 },
  chile: { x: 6.0, y: 4.55, alto: 2.2 },
  kergomard: { x: 2.45, y: 8.6, alto: 1.2 },
};
const A = ANCLAS;
/* lo fijo: { x, z, ry, esc } (ry: el giro; el frente de cada pieza mira a +z antes de girar) */
export const FIJOS = {
  torre: { x: 10, z: 10 },
  muelle: { x: 15.81, z: 12.55, ry: PI / 4, L: 1.5 },   // las pilas, sobre la plataforma del muelle bajo (no en la rampa, que queda libre y se camina)
  grua: { x: 16.15, z: 12.95, ry: PI / 4 },
  gabarra: { x: 13.5, z: 16.6, ry: PI / 4 },
  puente: { x: 15.5, z: 15.5, ry: PI / 4 },
  argentina: { x: 16.25, z: 10.4, esc: 0.85 },
  chile: { x: 6.0, z: 2.95, esc: 0.85 },
  cafe: { x: 10.85, z: 3.6 },
  baul: { x: 15.55, z: 11.72, ry: 0.35 },
  bancoKergomard: { x: 2.45, z: 8.6, ry: PI / 4 },
};
/* el Sena (lo dibuja valle.js): corta la esquina del frente entre x + z = 29,44 y 32,56 (el agua a NIVEL), corre hacia +x −z.
   El atracadero de los vapores, junto al muelle; la ruta, por el medio del río del lado de +x del puente (no pasan bajo él) */
export const RIO = { nivel: -0.55, borde: 29.44, ancho: 3.12, flujo: [Math.SQRT1_2, -Math.SQRT1_2], atraque: { x: 16.65, z: 13.45 }, entra: { x: 19.9, z: 11.1 } };
/* las maquetas que se abren en su sitio: el Palacio abierto (en el centro del Palacio, a su escala) y la mesa del secreto
   (en el sitio del café, al doble de la escala de la gente) */
export const MAQUETAS = { palacio: { x: C.palacio.c[0], z: C.palacio.c[1], esc: C.palacio.s }, secreto: { x: 11.1, z: 3.75, esc: 1 } };   // la mesa del secreto, en el sitio del café (que se esconde mientras): a la derecha de la torre en la cámara, sin un pie delante

const enC = (id, lx, lz, ly = 0) => { const { c, s } = C[id]; return { x: f3(c[0] + lx * s), y: f3(c[1] + lz * s), alto: f3(ly * s) }; };
const mira = (p, x, y) => ({ ...p, mira: { x: f3(x), y: f3(y) } });
const miraL = (id, p, lx, lz) => { const q = enC(id, lx, lz); return mira(p, q.x, q.y); };

/* ============================================================
   LOS AYUDANTES
   ============================================================ */
/* quita la gente que traen las piezas de la hoja (la pone el motor) */
function sinGente(obj) { const q = []; obj.traverse(o => { if (o !== obj && o.userData.persona) q.push(o); }); q.forEach(o => o.parent && o.parent.remove(o)); return obj; }
/* quita los hijos directos de g que estén en (x, z) (el castaño y el banco del kindergarten: Kergomard tiene el suyo) */
function quitarEn(g, puntos) { g.children.filter(o => puntos.some(([x, z]) => Math.abs(o.position.x - x) < 0.02 && Math.abs(o.position.z - z) < 0.02)).forEach(o => g.remove(o)); return g; }
/* lo que se anima de un grupo (la lista se arma la primera vez) */
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }
/* el cuerpo de un saber, en su sitio y a su escala, dentro de su pieza */
function cuerpo(P, id, obj) { const { c, s } = C[id]; obj.scale.setScalar(s); obj.position.copy(P.en(c[0], c[1])); P.obj.add(obj); P.vivos.push(animador(obj)); return obj; }
/* un cartel de texto: lineas en una tabla clara con borde */
const MT_ = new WeakMap();
function matTexto(K, clave, tex) { let m = MT_.get(K); if (!m) MT_.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, K.matMapa(tex)); return m.get(clave); }
function texCartel(clave, lineas, { w = 192, h = 112, fondo = '#f3ecd8', tinta = '#3a2f26', borde = '#3a2f26', fuente = 'Georgia, serif' } = {}) {
  return textura('pz-c-' + clave, w, h, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    if (borde) { g.strokeStyle = borde; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); }
    const L = [].concat(lineas), lh = (h - 18) / L.length;
    g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
    L.forEach((t, i) => { let f = Math.floor(lh * (i ? 0.62 : 0.78)); g.font = `bold ${f}px ${fuente}`; while (g.measureText(t).width > w - 20 && f > 8) { f--; g.font = `bold ${f}px ${fuente}`; } g.fillText(t, w / 2, 9 + lh * (i + 0.5)); });
  });
}
function lamina(K, mat, w, h) { return new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), mat); }
/* el cartel de obra en dos postes (frente a +z) */
function cartelObra(K, clave, lineas, { w = 0.46, h = 0.27, alto = 0.62 } = {}) {
  const g = new THREE.Group();
  [-1, 1].forEach(s => bx(g, K, 0.03, alto, 0.03, EX.maderaD, s * (w / 2 - 0.03), alto / 2, 0, O(0.0012)));
  bx(g, K, w + 0.03, h + 0.03, 0.02, EX.madera, 0, alto - h / 2 + 0.02, 0, O(0.0015));
  const l = lamina(K, matTexto(K, clave, texCartel(clave, lineas)), w, h); l.position.set(0, alto - h / 2 + 0.02, 0.012); g.add(l);
  return g;
}
/* EL SOLAR (la etapa 0 de cada saber): el contorno marcado con estacas y cordel, el cartel y una pila de lo que vendrá */
function solar(K, w, d, clave, lineas, { pila = 'tablas', cartel = {} } = {}) {
  const g = new THREE.Group();
  bx(g, K, w, 0.008, d, '#d8c9a6', 0, 0.004, 0, { sinTinta: true, sombra: false });
  const est = [];
  const nX = Math.max(2, Math.round(w / 0.6)), nZ = Math.max(2, Math.round(d / 0.6));
  for (let i = 0; i <= nX; i++) { est.push([-w / 2 + i * w / nX, -d / 2], [-w / 2 + i * w / nX, d / 2]); }
  for (let i = 1; i < nZ; i++) { est.push([-w / 2, -d / 2 + i * d / nZ], [w / 2, -d / 2 + i * d / nZ]); }
  est.forEach(([x, z]) => bx(g, K, 0.025, 0.2, 0.025, EX.madera, x, 0.1, z, O(0.001)));
  const cordel = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = bx(g, K, L, 0.008, 0.008, '#e9dfc6', (a[0] + b[0]) / 2, 0.16, (a[1] + b[1]) / 2, { sinTinta: true }); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const E = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]; for (let i = 0; i < 4; i++) cordel(E[i], E[(i + 1) % 4]);
  const ca = cartelObra(K, clave, lineas, cartel); ca.position.set(-w / 2 + 0.35, 0, d / 2 + 0.12); g.add(ca);
  const p = new THREE.Group(); p.position.set(w * 0.18, 0, -d * 0.1); g.add(p);
  if (pila === 'tablas') for (let i = 0; i < 5; i++) { const t = bx(p, K, 0.56, 0.035, 0.09, i % 2 ? EX.maderaL : EX.madera, 0, 0.018 + i * 0.036, (i % 3 - 1) * 0.1, O(0.001)); t.rotation.y = (h3(i, 3) - 0.5) * 0.2; }
  if (pila === 'ladrillos') for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) bx(p, K, 0.16, 0.08, 0.3, EX.ladrillo, (j - (2 - i) / 2) * 0.17, 0.04 + i * 0.08, 0, O(0.0012));
  if (pila === 'vigas') for (let i = 0; i < 6; i++) bx(p, K, 0.95, 0.05, 0.07, i % 2 ? '#365c8a' : '#4f7fb5', (i % 2) * 0.06, 0.025 + Math.floor(i / 2) * 0.055, (i % 2) * 0.09, O(0.0012));
  if (pila === 'cajas') for (let i = 0; i < 3; i++) { const c = cajaPais(K, ['LIVRES', 'CAHIERS', 'LIVRES'][i], 1.25); c.position.set((i - 1) * 0.32, 0, (i % 2) * 0.1); c.rotation.y = (h3(i, 7) - 0.5) * 0.3; p.add(c); }
  if (pila === 'canteros') { bx(p, K, 0.4, 0.06, 0.3, '#6b4f37', 0, 0.03, 0, O(0.0012)); bx(p, K, 0.3, 0.06, 0.24, '#6b4f37', 0.45, 0.03, 0.05, O(0.0012)); const r = K.malla(K.cilindro(0.045, 0.05, 0.08, 10), '#6f8c99', O(0.0012)); r.position.set(0.2, 0.04, 0.25); p.add(r); }
  return g;
}

/* ============================================================
   LOS SEIS SABERES
   ============================================================ */
/* 69 · LA ESCUELA DE PRUSIA (el reglamento de 1763; Mann la cuenta en 1844): 0 el solar; 1 el aula de entramado abierta como
   maqueta con los pupitres en fila; 2 el aula crece con la campana y el mapa; 3 el seminario de maestros detrás */
export function prusia(K, n) {
  const P = pieza(A.prusia), e = Math.max(0, Math.min(3, Math.round(n)));
  if (!e) { const s = solar(K, 1.8, 1.2, 'prusia', ['ÉCOLE DE PRUSSE', 'règlement de 1763'], { pila: 'tablas' }); s.position.copy(P.en(C.prusia.c[0] - 0.05, C.prusia.c[1] + 0.05)); P.obj.add(s); return P; }
  cuerpo(P, 'prusia', sinGente(escuelaPrusia(K, { etapa: e })));
  return P;
}
/* 70 · LA ESCUELA NORMAL (el gesto: el mapa): 0 el solar; 1 la casa con su patio; 2 el ala de las maestras (ley Paul Bert,
   1879); 3 la estación con el trencito Decauville de la Exposición (vía de 60 cm) */
export function normal(K, n) {
  const P = pieza(A.normal), e = Math.max(0, Math.min(3, Math.round(n)));
  if (!e) { const s = solar(K, 3.0, 1.6, 'normal', ['ÉCOLE NORMALE', "d'instituteurs"], { pila: 'ladrillos' }); s.position.copy(P.en(C.normal.c[0], C.normal.c[1] + 0.3)); P.obj.add(s); return P; }
  const g = cuerpo(P, 'normal', sinGente(escuelaNormal(K, { etapa: e, decauville: true })));
  if (g.userData.tren) P.tren = g.userData.tren;
  return P;
}
/* el trencito sale del andén: u = 0 detenido (como lo arma la pieza), 1 ido por el oeste (se achica al final) */
export function moverTren(P, u = 0) {
  if (!P || !P.tren) return;
  const f = Math.max(0, Math.min(1, u)), e = f * f * (3 - 2 * f);
  P.tren.position.x = 0.55 - e * 3.9;
  const s = f < 0.85 ? 1 : Math.max(0.001, (1 - f) / 0.15); P.tren.scale.setScalar(s); P.tren.visible = f < 0.999;
}
/* 71 · EL KINDERGARTEN (Fröbel, 1840; la escuela maternal, 1881): 0 el solar; 1 el cantero; 2 un cantero por niño y la mesa
   de los dones; 3 el pabellón de la escuela maternal y la ronda (sin el castaño ni el banco de la hoja: Kergomard tiene el suyo) */
export function kinder(K, n) {
  const P = pieza(A.kinder), e = Math.max(0, Math.min(3, Math.round(n)));
  if (!e) { const s = solar(K, 2.2, 1.6, 'kinder', ["JARDIN D'ENFANTS", 'F. Fröbel · 1840'], { pila: 'canteros' }); s.position.copy(P.en(C.kinder.c[0], C.kinder.c[1] + 0.2)); P.obj.add(s); return P; }
  cuerpo(P, 'kinder', quitarEn(sinGente(kindergarten(K, { etapa: e })), [[-2.55, 1.0], [-2.55, 1.7]]));
  return P;
}
/* 72 · LA LEY: GRATUITA, OBLIGATORIA Y LAICA (1881-1886): 0 el solar; 1 el cartel de la gratuita en el muro; 2 la mairie-école
   con la campana y la lista; 3 la reja de la ÉCOLE LAÏQUE, el busto de Marianne y el préau */
export function ley(K, n) {
  const P = pieza(A.ley), e = Math.max(0, Math.min(3, Math.round(n)));
  if (!e) { const s = solar(K, 2.4, 1.3, 'ley', ['MAIRIE-ÉCOLE', 'projet de loi'], { pila: 'ladrillos' }); s.position.copy(P.en(C.ley.c[0] + 0.3, C.ley.c[1] - 0.1)); P.obj.add(s); return P; }
  cuerpo(P, 'ley', sinGente(laLey(K, { etapa: e })));
  return P;
}
/* 73 · EL LIBRO DE LECTURA (Le Tour de la France par deux enfants, 1877): 0 el solar con las cajas; 1 el atril; 2 la librería;
   3 los bancos de los lectores bajo su pérgola de hierro (la pieza nueva: los niños los pone el motor) */
export function libro(K, n) {
  const P = pieza(A.libro), e = Math.max(0, Math.min(3, Math.round(n)));
  if (!e) { const s = solar(K, 1.9, 1.3, 'libro', ['LIBRAIRIE CLASSIQUE', 'Belin · 1877'], { pila: 'cajas' }); s.position.copy(P.en(C.libro.c[0], C.libro.c[1] + 0.1)); P.obj.add(s); return P; }
  const g = sinGente(libroLectura(K, { etapa: e }));
  if (e >= 3) g.add(pergola(K));
  cuerpo(P, 'libro', g);
  return P;
}
/* la pérgola de los lectores: cuatro columnitas de hierro fundido sobre los dos bancos, el enrejado arqueado con la
   enredadera y el letrero LECTURE (en coordenadas de la pieza del libro, sin escalar) */
function pergola(K) {
  const g = new THREE.Group(), C2 = celosia(), y = 0.95;
  const xs = [-1.05, 0, 1.05], z0 = 0.92, z1 = 1.5;
  for (const x of xs) for (const z of [z0, z1]) { C2.barra([x, 0, z], [x, y, z], 0.035, 'fundicion'); }
  for (const z of [z0, z1]) C2.barra([-1.05, y, z], [1.05, y, z], 0.03, 'fundicion');
  for (let i = 0; i <= 8; i++) { const x = -1.05 + i * 2.1 / 8; const pts = []; for (let k = 0; k <= 6; k++) { const a = k / 6 * PI; pts.push([x, y + Math.sin(a) * 0.14, (z0 + z1) / 2 - Math.cos(a) * (z1 - z0) / 2]); } C2.linea(pts, 0.02, 'fundicionL'); }
  g.add(C2.malla(K, { grosor: 0.002 }));
  // la enredadera: matas sobre el enrejado
  const im = K.instancias(K.esfera(0.09, 0.5), EX.castanoL, 22, { sinTinta: true }), o = new THREE.Object3D();
  for (let i = 0; i < 22; i++) { const x = -1.0 + h3(i, 1) * 2.0, a = h3(i, 2) * PI; o.position.set(x, y + Math.sin(a) * 0.15 + 0.02, (z0 + z1) / 2 - Math.cos(a) * 0.3); o.scale.setScalar(0.7 + h3(i, 3) * 0.6); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true; g.add(im);
  const l = lamina(K, matTexto(K, 'lecture', texCartel('lecture', ['LECTURE'], { w: 160, h: 40, fondo: EX.fundicion, tinta: EX.oroL, borde: EX.oroD })), 0.5, 0.12);
  l.position.set(0, y + 0.22, z1 + 0.02); g.add(l);
  bx(g, K, 0.54, 0.15, 0.02, EX.fundicionD, 0, y + 0.22, z1 + 0.005, O(0.001));
  return g;
}
/* 74 · EL CONGRESO DE 1889 (cierra): el Palacio de las Artes Liberales. 0 el solar con la empalizada y las vigas; 1 en obra;
   2 terminado, con las banderas en la cornisa y las vitrinas por el gran arco; 3 la sala del congreso: la marquesina de hierro
   y vidrio delante del gran arco y las ocho banderas grandes de los países del mapa en mástiles altos (la pieza nueva) */
export function congreso(K, n) {
  const P = pieza(A.palacio), e = Math.max(0, Math.min(3, Math.round(n)));
  if (!e) { const s = solar(K, 4.4, 2.2, 'palacio', ['PALAIS DES ARTS LIBÉRAUX', 'J.-C. Formigé, architecte'], { pila: 'vigas', cartel: { w: 0.62, h: 0.3, alto: 0.7 } }); s.position.copy(P.en(C.palacio.c[0], C.palacio.c[1])); P.obj.add(s); return P; }
  const g = palacio(K, { etapa: e });
  if (e >= 3) g.add(salaCongreso(K));
  cuerpo(P, 'palacio', g);
  return P;
}
export const PAISES_MASTILES = ['francia', 'argentina', 'chile', 'uruguay', 'japon', 'prusia', 'eeuu', 'inglaterra'];
/* la marquesina del congreso y los mástiles (en coordenadas del Palacio de la hoja, sin escalar: TZ1 = 1,65 es el frente del
   pórtico; el gran arco, en x = ±0,4) */
function salaCongreso(K) {
  const g = new THREE.Group(), TZ1 = 1.65, Y0 = 0.06;
  // la marquesina: seis columnas de fundición, el techo de vidrio en pendiente con sus costillas azules y el lambrequín
  const C2 = celosia(), z0 = TZ1 + 0.08, z1 = TZ1 + 0.85, hz = 1.05, hz1 = 0.95;
  for (const x of [-0.72, 0, 0.72]) C2.barra([x, Y0, z1], [x, Y0 + hz1, z1], 0.04, '#365c8a');
  for (const x of [-0.72, 0.72]) C2.barra([x, Y0 + hz, z0], [x, Y0 + hz1, z1], 0.03, '#365c8a');
  for (let i = 0; i <= 8; i++) { const x = -0.78 + i * 1.56 / 8; C2.barra([x, Y0 + hz, z0], [x, Y0 + hz1, z1], 0.016, '#4f7fb5'); }
  C2.barra([-0.8, Y0 + hz1, z1], [0.8, Y0 + hz1, z1], 0.035, '#365c8a'); C2.barra([-0.8, Y0 + hz, z0], [0.8, Y0 + hz, z0], 0.03, '#365c8a');
  g.add(C2.malla(K, { grosor: 0.002 }));
  const vid = K.malla(K.caja(1.62, 0.012, z1 - z0 + 0.04), K.mat('#bfdbe6', { transparent: true, opacity: 0.55 }), { sinTinta: true, sombra: false });
  vid.position.set(0, Y0 + (hz + hz1) / 2 + 0.01, (z0 + z1) / 2); vid.rotation.x = Math.atan2(hz - hz1, z1 - z0); g.add(vid);
  for (let i = 0; i < 18; i++) { const q = bx(g, K, 0.07, 0.07, 0.012, i % 2 ? EX.oroD : '#365c8a', -0.78 + i * 0.092, Y0 + hz1 - 0.07, z1 + 0.012, { sinTinta: true }); q.rotation.z = PI / 4; }
  const l = lamina(K, matTexto(K, 'salle', texCartel('salle', ['SALLE DU CONGRÈS'], { w: 256, h: 40, fondo: '#7a2e35', tinta: '#f6efe0', borde: EX.oro })), 0.9, 0.14);
  l.position.set(0, Y0 + hz1 + 0.12, z1 + 0.02); g.add(l); bx(g, K, 0.94, 0.17, 0.02, '#5a2228', 0, Y0 + hz1 + 0.12, z1 + 0.005, O(0.001));
  // la alfombra roja de la escalinata a la marquesina
  bx(g, K, 0.42, 0.006, z1 - TZ1 + 0.2, '#a8323a', 0, 0.093, (TZ1 + z1 + 0.2) / 2, { sinTinta: true, sombra: false });
  // los ocho mástiles altos con las banderas grandes de los países del mapa, en fila delante del Palacio
  const xs = [-2.45, -1.95, -1.45, -0.95, 0.95, 1.45, 1.95, 2.45], zM = TZ1 + 0.62;
  const ms = new THREE.Group(); ms.name = 'mastiles'; ms.userData.vivo = true; g.add(ms);   // aparte (sin fundir): la época los baja mientras la mesa del secreto está abierta
  xs.forEach((x, i) => { const b = banderaMastil(K, PAISES_MASTILES[i], { h: 2.05, ancho: 0.52, semilla: i * 1.3 }); b.position.set(x, 0, zM); ms.add(b); bx(ms, K, 0.12, 0.06, 0.12, EX.calizaL, x, 0.03, zM, O(0.0012)); });
  return g;
}

/* LAS PIEZAS: con su índice de saber (juego/src/09h-exposicion.js: 69-74) */
export const PIEZAS = [
  { id: 'prusia', i: 69, crear: prusia },
  { id: 'normal', i: 70, crear: normal },
  { id: 'kinder', i: 71, crear: kinder },
  { id: 'ley', i: 72, crear: ley },
  { id: 'libro', i: 73, crear: libro },
  { id: 'palacio', i: 74, crear: congreso },
];
/* los cuerpos: centro, escala y huella en la etapa 3 (x0, y0, x1, y1), medidos sobre las piezas de la hoja */
export const CUERPOS = {
  prusia: { x: 15.25, y: 8.05, esc: 0.85, caja: [14.37, 6.45, 16.22, 8.81] },
  normal: { x: 4.9, y: 14.6, esc: 0.8, caja: [2.02, 14.12, 7.46, 17.6] },
  kinder: { x: 4.4, y: 9.9, esc: 0.75, caja: [2.88, 8.32, 5.89, 11.65] },
  ley: { x: 9.55, y: 15.2, esc: 0.8, caja: [8.37, 14.04, 11.77, 16.0] },
  libro: { x: 8.75, y: 2.75, esc: 0.85, caja: [7.65, 2.24, 9.73, 4.25] },
  palacio: { x: 14.6, y: 4.0, esc: 0.85, caja: [12.2, 2.8, 17.65, 6.35] },
};

/* ============================================================
   LA TORRE EN EL JUEGO: cuatro estados y el faro
   ============================================================ */
export function torreJuego(K, etapa = 3) {
  const e = Math.max(0, Math.min(3, Math.round(etapa)));
  const g = e ? torre(K, { etapa: e, fiesta: e === 3, faro: false }) : campoVacio(K);
  if (e === 3) { const f = faroTorre(K); g.add(f); g.userData.faro = f; }
  g.userData.etapaJuego = e; g.name = 'torre-' + e;
  g.userData.ficha = { titulo: 'La torre de 300 metros', texto: ['El Campo de Marte, antes de la obra (1886)', 'Los cuatro pies con sus andamios (1887)', 'Hasta la segunda plataforma (1888)', 'Terminada para la Exposición (1889)'][e] };
  return g;
}
/* el Campo de Marte vacío (1886-87): los cuatro pozos de los cimientos con sus macizos de caliza a medio subir, las estacas y
   el cordel que marcan el cuadrado de 125 m, la barraca de la obra con su cartel y las pilas de hierro que esperan */
function campoVacio(K) {
  const g = new THREE.Group(), m = v => v * MT, solido = new THREE.Group();
  const W0 = WT(0), G0 = GT(0), lado = m(W0) * 2;
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const cx = sx * m((W0 + G0) / 2), cz = sz * m((W0 + G0) / 2), w = m(W0 - G0) + 0.35;
    bx(solido, K, w, 0.01, w, '#9a7656', cx, 0.005, cz, { sinTinta: true, sombra: false });
    bx(solido, K, w + 0.12, 0.05, w + 0.12, '#c4ad86', cx, 0.025, cz, O(0.002));
    for (const [px, pz] of [[W0, W0], [G0, W0], [G0, G0], [W0, G0]]) {
      const x = sx * m(px * 0.985), z = sz * m(pz * 0.985), hh = 0.08 + h3(px, pz, sx + 3) * 0.1;
      pon(solido, K.malla(K.caja(m(7.5), hh, m(7.5)), matCaliza(K, m(7.5), hh), O(0.003)), x, hh / 2, z);
    }
    // la tierra sacada, en montículos
    const mo = K.malla(K.esfera(0.32, 0.5), '#b08a62', O(0.003)); mo.scale.set(1.2, 0.35, 0.9); mo.position.set(cx + sx * 0.95, 0.02, cz - sz * 0.15); solido.add(mo);
  }
  // las estacas y el cordel del cuadrado
  const L = lado / 2, n = 10;
  for (let i = 0; i < n; i++) for (const [ax, az, bx2, bz] of [[-L, -L, L, -L], [L, -L, L, L], [L, L, -L, L], [-L, L, -L, -L]]) {
    const f = i / n, x = ax + (bx2 - ax) * f, z = az + (bz - az) * f; bx(solido, K, 0.03, 0.24, 0.03, EX.madera, x, 0.12, z, O(0.001));
  }
  for (const [a, b] of [[[-L, -L], [L, -L]], [[L, -L], [L, L]], [[L, L], [-L, L]], [[-L, L], [-L, -L]]]) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), c = bx(solido, K, len, 0.008, 0.008, '#efe6cf', (a[0] + b[0]) / 2, 0.19, (a[1] + b[1]) / 2, { sinTinta: true }); c.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); }
  // la barraca de la obra: tablas, techo de cartón alquitranado, la puerta y el cartel de Eiffel
  const br = new THREE.Group(); br.position.set(1.1, 0, 1.6); br.rotation.y = -0.2; solido.add(br);
  bx(br, K, 1.1, 0.62, 0.62, matTablas2(K), 0, 0.31, 0, O(0.003));
  const te = K.malla(K.caja(1.22, 0.04, 0.78), '#4a4644', O(0.002)); te.position.set(0, 0.66, 0); te.rotation.x = 0.12; br.add(te);
  bx(br, K, 0.2, 0.42, 0.02, EX.maderaD, -0.3, 0.21, 0.32, O(0.001));
  [0.05, 0.35].forEach(x => bx(br, K, 0.18, 0.14, 0.02, EX.vidrio, x, 0.42, 0.32, { sinTinta: true }));
  const cl = lamina(K, matTexto(K, 'eiffel', texCartel('eiffel', ['G. EIFFEL & Cie', 'Tour de 300 mètres'], { w: 224, h: 72 })), 0.62, 0.2); cl.position.set(0.15, 0.78, 0.4); br.add(cl);
  bx(br, K, 0.66, 0.24, 0.02, EX.maderaD, 0.15, 0.78, 0.385, O(0.001));
  // las pilas de piezas de hierro (pardo rojizo: llegan pintadas de los talleres de Levallois) y un carro
  for (let i = 0; i < 8; i++) bx(solido, K, 0.9, 0.05, 0.08, i % 2 ? EX.hierro : EX.hierroD, -1.2 + (i % 2) * 0.07, 0.025 + Math.floor(i / 2) * 0.052, -1.9 + (i % 2) * 0.1, O(0.0012));
  for (let i = 0; i < 5; i++) bx(solido, K, 0.12, 0.12, 0.6, EX.hierroL, 1.9 + i * 0.15, 0.06, -1.2, O(0.0012));
  const ca = new THREE.Group(); ca.position.set(-1.8, 0, 1.2); ca.rotation.y = 0.6; solido.add(ca);
  bx(ca, K, 0.6, 0.06, 0.32, EX.madera, 0, 0.18, 0, O(0.0015)); [-1, 1].forEach(s => { const r = K.malla(K.cilindro(0.13, 0.13, 0.03, 12), EX.maderaD, O(0.0012)); r.rotation.x = PI / 2; r.position.set(0, 0.13, s * 0.18); ca.add(r); });
  bx(ca, K, 0.5, 0.04, 0.04, EX.maderaD, 0.5, 0.16, 0, O(0.001)); for (let i = 0; i < 3; i++) bx(ca, K, 0.55, 0.04, 0.06, EX.hierro, 0, 0.23 + i * 0.045, -0.06 + (i % 2) * 0.1, O(0.001));
  fundir(K, solido, 0.004); g.add(solido);
  // la grúa chica de la obra
  const gr = grua(K, { alto: 0.8, pluma: 0.9, semilla: 2 }); gr.position.set(-1.0, 0, -1.0); g.add(gr);
  g.userData.alto = 1; g.userData.base = lado;
  return g;
}
const matTablas2 = K => matTexto(K, 'barraca', textura('pz-barraca', 64, 32, (q, w, h) => { q.fillStyle = '#a07a52'; q.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#94704a' : '#ad875c'; q.fillRect(i * 8, 0, 7, h); } }, { repetir: true }));
/* EL FARO TRICOLOR de la linterna (1889: azul, blanco y rojo): tres haces anchos y suaves que barren despacio. Apagado al
   armarse: faro(torre, noche01, t) lo enciende al atardecer y de noche */
/* el haz: la v = 1 es el vértice (la linterna), donde brilla; se apaga hacia la punta ancha */
const texHaz = () => textura('pz-haz', 8, 64, (q, w, h) => { const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.08)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
const texBrillo = () => textura('pz-brillo', 64, 64, (q, w, h) => { const gr = q.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, w, h); });
function faroTorre(K) {
  const f = new THREE.Group(), haces = [];
  f.position.y = MT * (ALTURAS.linterna + 2.6);
  ['#7d96ff', '#fff4d8', '#ff7a66'].forEach((c, i) => {
    const geo = propia(new THREE.ConeGeometry(1.5, 8.5, 18, 1, true)); geo.translate(0, -4.25, 0); geo.rotateZ(PI / 2);   // el vértice en la linterna, abre hacia +x
    const mat = new THREE.MeshBasicMaterial({ color: c, map: texHaz(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const h = new THREE.Mesh(geo, mat); h.rotation.z = -0.12; const brazo = new THREE.Group(); brazo.rotation.y = i * PI * 2 / 3; brazo.add(h); f.add(brazo); haces.push(h);
    h.castShadow = false; h.receiveShadow = false; h.renderOrder = 3;
  });
  const br = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrillo(), color: '#fff0c8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); br.scale.set(1.3, 1.3, 1); f.add(br);
  f.traverse(o => { o.userData.vivo = true; });
  f.visible = false; f.name = 'faro';
  f.userData.haces = haces; f.userData.brillo = br;
  return f;
}
/* noche01: 0 de día (apagado), 1 de noche; al atardecer, lo que va entre medio. Gira despacio: una vuelta cada ~50 s */
export function faro(torreG, noche01 = 0, t = 0) {
  const f = torreG && (torreG.userData.faro || (torreG.userData.haces ? torreG : null)); if (!f) return;
  const k = Math.max(0, Math.min(1, (noche01 - 0.08) / 0.92));
  f.visible = k > 0.001; if (!f.visible) return;
  f.rotation.y = t * 0.125;
  const pulso = 0.92 + 0.08 * Math.sin(t * 0.7);
  for (const h of f.userData.haces) h.material.opacity = 0.17 * k * pulso;
  f.userData.brillo.material.opacity = 0.75 * k;
}

/* ============================================================
   LO FIJO DEL TABLERO
   ============================================================ */
/* el muelle de los cuadernos: las pilas de cajas con el nombre de cada país, los toneles y los sacos (centro de las pilas en el
   origen, a lo largo de x; el agua hacia +z) */
export function muelle(K, { L = FIJOS.muelle.L } = {}) {
  const m = new THREE.Group(), NB = ['ARGENTINE', 'CHILI', 'URUGUAY', 'JAPON', 'PRUSSE', 'U.S.A.', 'ANGLETERRE', 'CAHIERS'];
  let q = 0; const n = Math.max(3, Math.round(L / 0.75));
  for (let k = 0; k < n; k++) { const px = -L / 2 + (k + 0.5) * L / n, alto = 1 + (h3(k, 4) > 0.4) + (h3(k, 5) > 0.7); for (let f = 0; f < 2; f++) for (let a = 0; a < alto - f; a++) { const cj = cajaPais(K, NB[q++ % NB.length], 1.55); cj.position.set(px + f * 0.18 + h3(q, 1) * 0.03 - 0.12, a * 0.295, -0.15 + f * 0.33); cj.rotation.y = (h3(q, 2) - 0.5) * 0.2; m.add(cj); } }
  for (let i = 0; i < 3; i++) { const t = K.malla(K.cilindro(0.075, 0.085, 0.22, 10), '#8a6040', O(0.0015)); t.position.set(L / 2 + 0.2 + (i % 2) * 0.18, 0.11, -0.1 + Math.floor(i / 2) * 0.2); m.add(t); }
  for (let i = 0; i < 3; i++) { const s = K.malla(K.esfera(0.1, 0.5), '#cdb88f', O(0.0015)); s.scale.set(1.2, 0.6, 0.9); s.position.set(-L / 2 - 0.3 + i * 0.2, 0.06, 0.1); m.add(s); }
  m.userData.ficha = { titulo: 'El muelle del Sena', texto: 'Aquí llegan en vapor las cajas de cuadernos de las escuelas de cada país.' };
  return m;
}
export const gruaJuego = K => gruaMuelle(K, { carga: 'CAHIERS', semilla: 3, alto: 1.1, pluma: 1.05 });
export const puenteJuego = K => puenteIena(K, { ancho: 0.8, vano: 0.34, pila: 0.1, estribo: 0.45 });
/* LA CAJA DE LOS CUADERNOS (la luz recogible del material 📓): la caja de pino con CAHIERS estarcido, la tapa corrida y los
   cuadernos de colores que asoman. ~0,3 de ancho; base en y = 0 */
const texCajaCuad = () => textura('pz-caja-cuad', 64, 48, (g, w, h) => {
  g.fillStyle = '#c9a26a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#bd955d' : '#d1ab74'; g.fillRect(0, i * 12, w, 11); g.fillStyle = '#9a764a'; g.fillRect(0, i * 12 + 11, w, 1); }
  g.fillStyle = '#8e6a42'; g.fillRect(0, 0, 4, h); g.fillRect(w - 4, 0, 4, h);
  g.fillStyle = '#2b2829'; g.font = 'bold 14px Georgia, serif'; g.textAlign = 'center'; g.fillText('CAHIERS', w / 2, 22);
  g.font = 'bold 8px Georgia, serif'; g.fillText("D'ÉCOLIERS", w / 2, 34);
  [EX.azul, EX.blanco, EX.rojo].forEach((c, i) => { g.fillStyle = c; g.fillRect(w / 2 - 12 + i * 8, 38, 8, 5); });
});
export function cajaCuadernos(K) {
  const g = new THREE.Group(), w = 0.3, h = 0.21, d = 0.24;
  pon(g, K.malla(K.caja(w, h, d), matTexto(K, 'caja-cuad', texCajaCuad()), O(0.0015)), 0, h / 2, 0);
  for (const y of [0.02, h - 0.02]) bx(g, K, w + 0.008, 0.018, d + 0.008, '#8e6a42', 0, y, 0, { sinTinta: true });
  const ta = bx(g, K, w + 0.02, 0.018, d * 0.7, '#b8905e', -0.03, h + 0.012, -d * 0.2, O(0.0012)); ta.rotation.z = 0.08;
  ['#3b68a6', '#f0e3c4', '#b5583e', '#4b6650', '#d9c47a'].forEach((c, i) => { const q = bx(g, K, 0.07, 0.11, 0.012, c, -0.09 + i * 0.045, h + 0.02, d * 0.22 - (i % 2) * 0.02, { sinTinta: true }); q.rotation.x = -0.15; q.rotation.z = (h3(i, 9) - 0.5) * 0.25; });
  g.userData.ficha = { titulo: 'Una caja de cuadernos', texto: 'Los cuadernos de los alumnos de una escuela del mapa, para las vitrinas del Palacio.' };
  return g;
}
/* EL BAÚL DE SARMIENTO (murió en Asunción el 11 de septiembre de 1888: llega como herencia): el baúl de cuero de tapa curva con
   sus cantoneras de latón, las correas, la etiqueta y, encima, De la educación popular (1849). Frente a +z; ~0,45 de largo */
const texBaul = () => textura('pz-baul', 128, 40, (g, w, h) => { g.fillStyle = '#efe3c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3a22'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); g.fillStyle = '#3a2416'; g.textAlign = 'center'; g.font = 'bold 15px Georgia, serif'; g.fillText('D. F. SARMIENTO', w / 2, 18); g.font = 'italic 10px Georgia, serif'; g.fillText('Buenos Aires', w / 2, 32); });
const texLibroS = () => textura('pz-libro-sarm', 64, 80, (g, w, h) => { g.fillStyle = '#6a2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#e9cf8a'; g.textAlign = 'center'; g.font = 'bold 9px Georgia, serif'; ['DE LA', 'EDUCACIÓN', 'POPULAR'].forEach((t, i) => g.fillText(t, w / 2, 26 + i * 12)); g.font = '8px Georgia, serif'; g.fillText('1849', w / 2, 68); });
export function baulSarmiento(K) {
  const g = new THREE.Group(), w = 0.46, h = 0.22, d = 0.27, cu = '#6b3f24', cuD = '#4a2a18', la = '#c9a24a';
  bx(g, K, w, h, d, cu, 0, h / 2, 0, O(0.002));
  const tapa = K.malla(propia(new THREE.CylinderGeometry(d / 2, d / 2, w, 14, 1, false, 0, PI)), cuD, O(0.002)); tapa.rotation.z = PI / 2; tapa.scale.set(0.55, 1, 1);   // la media caña de arriba, achatada tapa.position.set(0, h, 0); g.add(tapa);
  [-0.15, 0.15].forEach(x => { bx(g, K, 0.035, h + 0.005, d + 0.008, '#3a2216', x, h / 2, 0, { sinTinta: true }); const a = K.malla(propia(new THREE.CylinderGeometry(d / 2 + 0.004, d / 2 + 0.004, 0.035, 14, 1, false, 0, PI)), '#3a2216', { sinTinta: true }); a.rotation.z = PI / 2; a.scale.set(0.57, 1, 1); a.position.set(x, h, 0); g.add(a); });
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) bx(g, K, 0.045, 0.045, 0.045, la, sx * (w / 2 - 0.018), 0.022, sz * (d / 2 - 0.018), { sinTinta: true });
  bx(g, K, 0.05, 0.05, 0.012, la, 0, h - 0.02, d / 2 + 0.004, { sinTinta: true });
  const et = lamina(K, matTexto(K, 'baul', texBaul()), 0.2, 0.063); et.position.set(0.0, h * 0.5, d / 2 + 0.006); g.add(et);
  const lb = new THREE.Group(); lb.position.set(0.05, h + d * 0.28, 0.02); lb.rotation.set(-0.12, 0.25, 0); g.add(lb);
  bx(lb, K, 0.13, 0.032, 0.17, '#e8dcbc', 0, 0.016, 0, { sinTinta: true });
  bx(lb, K, 0.135, 0.008, 0.175, '#6a2a22', 0, 0.034, 0, O(0.0008)); bx(lb, K, 0.135, 0.008, 0.175, '#6a2a22', 0, -0.002, 0, O(0.0008));
  const tl = lamina(K, matTexto(K, 'libro-sarm', texLibroS()), 0.12, 0.155); tl.rotation.x = -PI / 2; tl.position.y = 0.039; lb.add(tl);
  g.userData.ficha = { titulo: 'El baúl de Sarmiento', texto: 'Domingo Faustino Sarmiento murió en Asunción en 1888; su baúl llega con De la educación popular (1849).' };
  return g;
}
export const bancoKergomard = K => banco(K, { L: 0.7 });
/* EL CAFÉ DEL CAMPO DE MARTE con su terraza (el de tablero.js, con claves propias): la vidriera, el letrero, el toldo, la
   mansarda de zinc con su lucarna (userData.ventana: la ventana del secreto, en coordenadas de la pieza) y las tres mesas */
const texToldoC = () => textura('pz-toldo', 32, 16, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#f3ecdc' : '#b8332d'; g.fillRect(i * 4, 0, 4, h); } });
const texCafe = () => textura('pz-cafe', 96, 24, (g, w, h) => { g.fillStyle = '#2f3b35'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9c97a'; g.font = 'bold 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAFÉ DU CHAMP-DE-MARS', w / 2, h / 2 + 1, w - 6); });
export const MESAS_CAFE = [[-0.4, 0.75], [0.12, 0.92], [0.52, 0.62]];
export function cafeTerraza(K) {
  const g = new THREE.Group(), W = 1.25, D = 0.8, H = 0.78;
  pon(g, K.malla(K.caja(W, H, D), matCaliza(K, W, H), O(0.003)), 0, H / 2, 0);
  bx(g, K, W + 0.04, 0.05, D + 0.04, EX.calizaL, 0, H + 0.02, 0, O(0.002));
  for (let i = 0; i < 3; i++) { const x = -0.38 + i * 0.38; bx(g, K, 0.3, 0.44, 0.02, EX.vidrio, x, 0.3, D / 2 + 0.006, { sinTinta: true }); bx(g, K, 0.025, 0.46, 0.03, EX.fundicion, x - 0.16, 0.3, D / 2 + 0.01, O(0.001)); }
  bx(g, K, 0.025, 0.46, 0.03, EX.fundicion, 0.54, 0.3, D / 2 + 0.01, O(0.001));
  const ls = K.malla(K.caja(0.02, 0.4, 0.5), EX.vidrio, { sinTinta: true }); ls.position.set(W / 2 + 0.006, 0.3, 0); g.add(ls);
  const le = lamina(K, matTexto(K, 'cafe', texCafe()), 1.1, 0.12); le.position.set(0, 0.62, D / 2 + 0.012); g.add(le);
  const to = K.malla(K.caja(W + 0.06, 0.02, 0.42), matTexto(K, 'toldo', texToldoC()), { grosor: 0.002 }); to.position.set(0, 0.5, D / 2 + 0.2); to.rotation.x = 0.42; g.add(to);
  const ms = new THREE.Shape(); ms.moveTo(-D / 2, 0); ms.lineTo(D / 2, 0); ms.lineTo(D / 2 - 0.14, 0.34); ms.lineTo(-D / 2 + 0.14, 0.34); ms.closePath();
  const mg = propia(new THREE.ExtrudeGeometry(ms, { depth: W, bevelEnabled: false })); mg.translate(0, 0, -W / 2); mg.rotateY(PI / 2);
  const man = K.malla(mg, EX.zinc, O(0.002)); man.position.y = H + 0.045; g.add(man);
  bx(g, K, 0.22, 0.24, 0.16, EX.zincL, 0.2, H + 0.2, D / 2 - 0.1, O(0.0015));
  pon(g, K.malla(K.cono(0.16, 0.1, 4), EX.zincD, { sinTinta: true }), 0.2, H + 0.37, D / 2 - 0.1).rotation.y = PI / 4;
  const ven = K.malla(K.caja(0.13, 0.15, 0.02), '#3f4c5a', { sinTinta: true }); ven.position.set(0.2, H + 0.19, D / 2 - 0.015); g.add(ven);
  ven.userData.ventanaSecreto = true; g.userData.ventana = [0.2, H + 0.19, D / 2];
  bx(g, K, 0.1, 0.24, 0.12, '#c99a7a', -0.45, H + 0.3, -0.1, O(0.0012));
  MESAS_CAFE.forEach(([x, z], i) => {
    pon(g, K.malla(K.cilindro(0.11, 0.11, 0.015, 12), EX.calizaL, O(0.0012)), x, 0.3, z);
    pon(g, K.malla(K.cilindro(0.012, 0.03, 0.3, 6), EX.fundicionD, { sinTinta: true }), x, 0.15, z);
    [0, PI].forEach(a => { const sx = x + Math.cos(a + i) * 0.19, sz = z + Math.sin(a + i) * 0.19; bx(g, K, 0.08, 0.02, 0.08, EX.madera, sx, 0.18, sz, O(0.001)); bx(g, K, 0.08, 0.16, 0.015, EX.maderaD, sx + Math.cos(a + i) * 0.04, 0.26, sz + Math.sin(a + i) * 0.04, O(0.001)).rotation.y = -(a + i) + PI / 2; });
  });
  const fa = farola(K); fa.position.set(-0.66, 0, 0.95); g.add(fa); g.userData.farol = fa.userData.farol;
  g.userData.ficha = { titulo: 'El café del Campo de Marte', texto: 'Una terraza junto a los jardines de la Exposición.' };
  return g;
}
/* el vapor de pasajeros del Sena para el juego (mira a +x antes de girar; el agua en y = 0 del grupo: la época lo pone a RIO.nivel) */
export const vaporJuego = (K, i = 0) => { const v = vapor(K, { L: 1.8, nombre: ['HIRONDELLE', 'MOUCHE 12', 'PARISIENNE'][i % 3], semilla: i * 2.3 }); v.userData.vivo = true; v.name = 'vapor-' + i; return v; };
/* llega río arriba desde el borde, atraca junto al muelle, gira despacio y se va. Mueve v (posición, giro, escala al entrar y
   salir del tablero) y devuelve { atracado, visible, u } (u: la fase del ciclo, 0 a 1) */
export function moverVapor(v, t, { periodo = 70, fase = 0 } = {}) {
  const u = (((t / periodo + fase) % 1) + 1) % 1, a = RIO.atraque, b = RIO.entra, ease = f => f * f * (3 - 2 * f);
  let x, z, ry, s = 1, atracado = false;
  const ARRIBA = PI / 4 + PI, ABAJO = PI / 4;
  if (u < 0.3) { const f = ease(u / 0.3); x = b.x + (a.x - b.x) * f; z = b.z + (a.z - b.z) * f; ry = ARRIBA; s = Math.min(1, u / 0.06); }
  else if (u < 0.62) { x = a.x; z = a.z; ry = ARRIBA; atracado = true; }
  else if (u < 0.72) { x = a.x; z = a.z; ry = ARRIBA + ease((u - 0.62) / 0.1) * PI; }
  else { const f = ease((u - 0.72) / 0.28); x = a.x + (b.x - a.x) * f; z = a.z + (b.z - a.z) * f; ry = ABAJO; s = Math.min(1, (1 - u) / 0.06); }
  v.position.set(x, RIO.nivel, z); v.rotation.y = ry; v.scale.setScalar(Math.max(0.001, s)); v.visible = s > 0.01;
  return { atracado, visible: v.visible, u };
}
/* todo lo fijo, ya puesto en el tablero */
export function fijos(K) {
  const g = new THREE.Group(), F = FIJOS, put = (o, f) => { o.position.set(f.x, 0, f.z); o.rotation.y = f.ry || 0; if (f.esc) o.scale.setScalar(f.esc); g.add(o); return o; };
  put(muelle(K), F.muelle);
  const gr = put(gruaJuego(K), F.grua);
  const ga = put(gabarra(K, { semilla: 2, L: 2.0, cajas: ['ARGENTINE', 'CHILI', 'URUGUAY', 'JAPON', 'PRUSSE', 'U.S.A.', 'ANGLETERRE'] }), F.gabarra); ga.position.y = RIO.nivel;
  put(puenteJuego(K), F.puente);
  put(pabellonArgentina(K), F.argentina);
  put(pabellonChile(K), F.chile);
  const ba = put(baulSarmiento(K), F.baul);
  const ca = put(cafeTerraza(K), F.cafe);
  put(bancoKergomard(K), F.bancoKergomard);
  sinGente(g);
  g.userData = { cafe: ca, ventana: SITIOS.ventana, baul: ba, gruas: [gr], farol: ca.userData.farol };
  g.name = 'fijos-exposicion';
  return g;
}

/* ============================================================
   LOS SITIOS: dónde se sienta o se para cada uno
   ============================================================ */
/* los pupitres de la escuela de Prusia en la etapa n (cambian de sitio cuando el aula crece): { x, y, alto, mira, sentado } */
export function asientosPrusia(n) {
  const e = Math.max(1, Math.min(3, Math.round(n || 1))), F = 0.11, o2 = e >= 2 ? 0.25 : 0;
  const cols = e >= 2 ? [-0.55, 0.0, 0.55] : [-0.55, 0.0], filas = e >= 2 ? [0.02, 0.3, 0.58] : [0.02, 0.32], out = [];
  for (const z of filas) for (const x0 of cols) { const x = x0 + o2 - 0.15; for (const o of [-0.11, 0.11]) out.push({ ...miraL('prusia', enC('prusia', x + o, z + 0.14, F), x + o, z - 1), sentado: true, asiento: f3(0.18 * C.prusia.s) }); }
  return out;
}
const PAL_TZ1 = 1.65;
export const SITIOS = {
  prusia: { maestro: miraL('prusia', enC('prusia', -0.35, -0.25, 0.16), -0.2, 0.6), asientos: asientosPrusia(3), puerta: mira(A.prusia, A.prusia.x + 1, A.prusia.y + 1) },
  normal: {
    patio: [[0.2, 1.15], [0.55, 1.0], [0.62, 1.42], [0.28, 1.6], [-0.5, 1.3], [-0.9, 1.7]].map(([x, z], i) => miraL('normal', enC('normal', x, z), i ? 0.2 : 0.5, i ? 1.15 : 1.5)),
    espera: miraL('normal', enC('normal', 0, 2.25), 0, 3.5),          // el que egresó espera junto al portón (PATIO_NORMAL_EX)
    anden: [[-0.08, 3.09], [0.2, 3.15], [0.42, 3.08], [-0.32, 3.12], [-0.6, 3.05]].map(([x, z]) => miraL('normal', enC('normal', x, z, 0.112), x + 0.3, 4.5)),
    bancoAnden: { ...miraL('normal', enC('normal', -2.37, 2.98, 0.1), -2.37, 4), sentado: true, asiento: f3(0.3 * 0.8) },
    via: { x0: enC('normal', -3.5, 3.68).x, x1: enC('normal', 2.8, 3.68).x, y: enC('normal', 0, 3.68).y },
  },
  kinder: {
    corro: { ...enC('kinder', 1.2, 1.55), r: f3(0.52 * C.kinder.s) },
    maestra: miraL('kinder', enC('kinder', 0.45, 1.55), 1.2, 1.55),
    dones: [[0.8, -0.5, 0], [1.23, -0.5, 0], [0.43, -0.1, PI / 2]].map(([x, z]) => ({ ...miraL('kinder', enC('kinder', x, z), 1.05, -0.1), sentado: true, asiento: f3(0.13 * C.kinder.s) })),
    cantero: [[-1.68, 0.35], [-1.05, 0.74], [-0.42, 0.62]].map(([x, z]) => miraL('kinder', enC('kinder', x, z), -1.0, 0.3)),
  },
  ley: {
    maestro: miraL('ley', enC('ley', 0.22, -0.4), 0.22, 1.0),
    lista: [[-0.98, -0.15], [-0.98, 0.15], [-0.98, 0.45], [-0.75, 0.7]].map(([x, z]) => miraL('ley', enC('ley', x, z), -0.98, -0.8)),
    cartel: miraL('ley', enC('ley', -0.75, 1.3), -0.78, 0.9),
  },
  libro: {
    bancos: [[-0.55, 1.15], [0.55, 1.15]].flatMap(([x, z]) => [-0.17, 0.17].map(o => ({ ...miraL('libro', enC('libro', x + o, z - 0.03), x + o, z + 1), sentado: true, asiento: f3(0.2 * C.libro.s) }))),
    atril: miraL('libro', enC('libro', -1.02, 0.67), -1.0, 0.35),
    librero: miraL('libro', enC('libro', 0.7, -0.05), 0.7, 1.0),
  },
  palacio: {
    escalinata: [[-0.3, 1.85], [0.3, 1.85], [-0.55, 2.1], [0.55, 2.1]].map(([x, z]) => miraL('palacio', enC('palacio', x, z, 0.03), x * 0.3, 1.0)),
    marquesina: [[-0.45, 2.25], [0.45, 2.25], [0, 2.3]].map(([x, z]) => miraL('palacio', enC('palacio', x, z), 0, 3.2)),
    puerta: mira(enC('palacio', 0, PAL_TZ1 + 0.15), C.palacio.c[0], C.palacio.c[1]),
  },
  // la cola del muelle: detrás de las cajas, hacia la grúa (el primero, junto a ella)
  muelle: { cola: [0, 1, 2, 3, 4].map(i => { const u = 0.95 - i * 0.42, f = FIJOS.muelle, c = Math.cos(f.ry), s = Math.sin(f.ry), lx = u, lz = -0.62; return mira({ x: f3(f.x + lx * c + lz * s), y: f3(f.z - lx * s + lz * c), alto: 0 }, FIJOS.grua.x, FIJOS.grua.z); }),
    grua: mira({ x: f3(FIJOS.grua.x - 0.25), y: f3(FIJOS.grua.z - 0.05), alto: 0 }, RIO.atraque.x, RIO.atraque.z) },
  cafe: {
    mesas: MESAS_CAFE.flatMap(([x, z], i) => [0, PI].map(a => ({ x: f3(FIJOS.cafe.x + x + Math.cos(a + i) * 0.19), y: f3(FIJOS.cafe.z + z + Math.sin(a + i) * 0.19), alto: 0, sentado: true, asiento: 0.18, mira: { x: f3(FIJOS.cafe.x + x), y: f3(FIJOS.cafe.z + z) } }))),
    mozo: { x: f3(FIJOS.cafe.x + 0.35), y: f3(FIJOS.cafe.z + 0.55), alto: 0, mira: { x: FIJOS.cafe.x, y: FIJOS.cafe.z + 1.5 } },
    mesaSecreto: { x: f3(FIJOS.cafe.x + MESAS_CAFE[0][0]), y: f3(FIJOS.cafe.z + MESAS_CAFE[0][1]), alto: 0.3 },
  },
  kergomard: { x: FIJOS.bancoKergomard.x, y: FIJOS.bancoKergomard.z, alto: 0, sentado: true, asiento: 0.2, mira: { x: C.kinder.c[0], y: C.kinder.c[1] + 0.8 } },
  baul: { x: FIJOS.baul.x, y: FIJOS.baul.z, alto: 0, mira: { x: FIJOS.baul.x + 0.5, y: FIJOS.baul.z + 1 } },
  argentina: { puerta: { x: 16.25, y: 11.62, alto: 0, mira: { x: 16.25, y: 12.6 } } },
  chile: { puerta: { x: 6.0, y: 4.2, alto: 0, mira: { x: 6.3, y: 5.2 } } },
  torre: { bajo: [[9.6, 9.8], [10.4, 10.2], [10.0, 10.6], [9.4, 10.5]].map(([x, y]) => ({ x, y, alto: 0, mira: { x: x + 0.6, y: y + 0.6 } })) },
  // la lucarna del café (la ventana del secreto): x, y del tablero y su altura; mira a +z
  ventana: { x: f3(FIJOS.cafe.x + 0.2), y: f3(FIJOS.cafe.z + 0.4 + 0.012), alto: 0.97 },
};
/* los sitios de los visitantes dentro del Palacio abierto (maquetas.js), en baldosas del tablero */
SITIOS.palacioAbierto = SITIOS_PALACIO.map(p => ({ x: f3(MAQUETAS.palacio.x + p.x * MAQUETAS.palacio.esc), y: f3(MAQUETAS.palacio.z + p.z * MAQUETAS.palacio.esc), alto: f3((p.alto || 0) * MAQUETAS.palacio.esc), mira: { x: f3(MAQUETAS.palacio.x + p.mira[0] * MAQUETAS.palacio.esc), y: f3(MAQUETAS.palacio.z + p.mira[1] * MAQUETAS.palacio.esc) }, pais: p.pais }));

/* ============================================================
   LA GENTE DE 1889
   Cada uno es un objeto para gente(K, x, z, giro, op) de aquí o para opcionesJuegoEx(op) (crearPersona del juego): `tipo`
   elige quién es; lo demás pasa tal cual a persona() de yverdon/comun.js (sombrero, colorSombrero, faldones, corbata, cuello,
   talle, delantal, barba…). op.escala va aparte (los párvulos, 0,8); op.maleta: la maleta en la mano (conMaleta).
   ============================================================ */
const PELOS = ['#5a3d25', '#8a5a2e', '#3a2a1e', '#b07a3e', '#2e241c'];
const DAMAS = [EX.borgona, EX.azulR, EX.verdeR, EX.malva, '#b5785c', EX.arena, '#3e4f6e'];
const LEVITAS = [EX.negro, '#33343a', '#3c3530', '#2f3a52', '#3a3d33'];
export function aPersona(op = {}) {
  const { tipo = 'visitante', semilla = 0, escala, maleta, ...resto } = op, s = semilla;
  const piel = Math.floor(h3(s, 2) * 3), pelo = PELOS[s % 5];
  let o;
  if (tipo === 'kergomard') o = { tipo: 'dama', colorRopa: '#2c2a33', pelo: 'moño', colorPelo: '#6e625a', piel: 0, chal: null, vestir: { sombrero: null, talle: null, cuello: '#1d1b22' } };
  else if (tipo === 'normalista') o = { tipo: 'maestro', colorRopa: LEVITAS[s % 5], pantalon: [EX.grisR, '#4a4644', EX.pardo][s % 3], zapato: EX.negro, pelo: 'corto', colorPelo: pelo, piel, vestir: { sombrero: s % 2 ? 'ala' : 'copa', colorSombrero: s % 2 ? '#3a3230' : EX.negro, corbata: true, cuello: EX.negro } };
  else if (tipo === 'normalistaMujer') o = { tipo: 'dama', colorRopa: ['#3e4f6e', '#4b3a3a', '#3a4a3e', '#5a4a3a'][s % 4], pelo: 'moño', colorPelo: pelo, piel, chal: null, vestir: { sombrero: 'capota', talle: null } };
  else if (tipo === 'maestra') o = { tipo: 'dama', colorRopa: ['#3a3a44', '#46403a', '#3a4450'][s % 3], pelo: 'moño', colorPelo: pelo, piel, chal: null, vestir: { sombrero: null, talle: null, cuello: '#2a2a30' } };
  else if (tipo === 'maestro') o = { tipo: 'maestro', colorRopa: EX.negro, pantalon: EX.grisR, pelo: 'corto', colorPelo: pelo, piel, barba: s % 3 === 0, vestir: { corbata: true, cuello: EX.negro } };
  else if (tipo === 'nino') o = { tipo: 'nino', colorRopa: EX.negro, pantalon: [EX.grisR, EX.pardo][s % 2], zapato: EX.negro, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'nina') o = { tipo: 'nina', colorRopa: [EX.azulR, EX.borgona, EX.verdeR][s % 3], delantal: EX.negro, piel, colorPelo: pelo, vestir: { cofia: false } };
  else if (tipo === 'parvulo') o = s % 2 ? { tipo: 'nina', colorRopa: ['#d7a1a0', EX.celeste, '#e9dcc4'][s % 3], delantal: '#f4f1e8', piel, colorPelo: pelo, vestir: { cofia: false } } : { tipo: 'nino', colorRopa: ['#a8c4dc', '#cdb88f', '#9a958d'][s % 3], pantalon: '#6e5137', zapato: EX.negro, piel, colorPelo: pelo, vestir: { volante: true } };
  else if (tipo === 'delegado') o = { tipo: 'caballero', colorRopa: LEVITAS[s % 5], pantalon: [EX.grisR, EX.grisC, '#4a4644'][s % 3], zapato: EX.negro, pelo: 'corto', colorPelo: s % 4 === 3 ? '#9a948c' : s % 5 === 4 ? '#1c1a1a' : pelo, piel: [0, 1, 2, 0, 1][s % 5], barba: s % 3 !== 1, vestir: { sombrero: 'copa', colorSombrero: EX.negro, faldones: LEVITAS[s % 5], corbata: true, cuello: EX.negro } };
  else if (tipo === 'estibador') o = { tipo: 'campesino', colorRopa: EX.azulObrero, pantalon: [EX.pardo, EX.grisR, '#4a4644'][s % 3], piel, colorPelo: pelo, vestir: { sombrero: s % 2 ? 'ala' : null, colorSombrero: '#4a3f38' } };
  else if (tipo === 'visitante') o = s % 2 ? { tipo: 'visitante', colorRopa: [EX.arena, '#c9c3b4', EX.pardo][s % 3], pantalon: EX.grisC, piel, colorPelo: pelo, vestir: { sombrero: 'copa', colorSombrero: s % 4 === 1 ? '#d8d0bd' : EX.negro, corbata: true } } : { tipo: 'caballero', colorRopa: LEVITAS[s % 5], pantalon: EX.grisR, piel, colorPelo: pelo, vestir: { sombrero: 'copa', colorSombrero: EX.negro, faldones: LEVITAS[s % 5], corbata: true, cuello: EX.negro } };
  else if (tipo === 'dama') o = { tipo: 'dama', colorRopa: DAMAS[s % DAMAS.length], pelo: 'moño', colorPelo: pelo, piel, chal: s % 3 === 0 ? EX.negro : null, vestir: { sombrero: 'capota', talle: null } };
  else if (tipo === 'mozo') o = { tipo: 'maestro', colorRopa: '#2b2829', pantalon: '#2b2829', zapato: EX.negro, delantal: '#f4f1e8', pelo: 'corto', colorPelo: pelo, piel, vestir: { corbata: true, cuello: '#f4f1e8' } };
  else o = { tipo };
  return { ...o, ...resto, vestir: { ...(o.vestir || {}), ...(resto.vestir || {}) }, semilla: s };
}
/* las poses de la maleta: caminando con el brazo derecho estirado y algo afuera (la maleta cuelga) y de pie con ella */
if (!POSES.exMaleta) POSES.exMaleta = (o, t, e, sc) => { const y = POSES.andar(o, t, e, sc); o['bD.x'] = 0.06 * Math.sin(t * 9); o['bD.z'] = -0.24; o['cD.x'] = -0.05; return y; };
if (!POSES.exMaletaQuieto) POSES.exMaletaQuieto = (o, t, e, sc) => { const y = POSES.quieto(o, t, e, sc); o['bD.x'] = 0; o['bD.z'] = -0.22; o['cD.x'] = -0.05; return y; };
/* la maleta de cuero en la mano derecha de una persona (p: la de crearPersona o la de persona(), con sostener) */
export function conMaleta(K, p, color = '#5a3a22') {
  if (!p || !p.sostener) return null;
  const m = new THREE.Group();
  pon(m, K.malla(K.caja(0.2, 0.14, 0.065), color, { grosor: 0.004 }), 0, -0.1, 0);
  pon(m, K.malla(K.caja(0.205, 0.012, 0.07), '#3a2416', { sinTinta: true }), 0, -0.05, 0);
  pon(m, K.malla(K.caja(0.07, 0.025, 0.015), '#3a2416', { sinTinta: true }), 0, -0.02, 0);
  [-0.07, 0.07].forEach(x => pon(m, K.malla(K.caja(0.02, 0.02, 0.07), '#c9a24a', { sinTinta: true }), x, -0.16, 0));
  m.rotation.y = PI / 2;
  return p.sostener(m, 'D');
}
/* la persona para la hoja y las maquetas: persona() con la escala (los párvulos, 0,8), la pose y la maleta */
export function gente(K, x, z, rot = 0.5, op = {}) {
  const o = persona(K, x, z, rot, { ...aPersona(op), pose: op.pose || (op.maleta ? 'exMaletaQuieto' : 'quieto') });
  const esc = op.escala ?? (op.tipo === 'parvulo' ? 0.8 : 1); if (esc !== 1) o.scale.setScalar(esc);
  if (op.maleta) conMaleta(K, o.userData.persona);
  return o;
}
/* para crearPersona del juego (actores.js): las mismas opciones, aplanadas (op.escala y op.maleta quedan para la época) */
export const opcionesJuegoEx = op => opcionesJuego(aPersona(op));

/* los personajes y los tipos, listos para gente() y opcionesJuegoEx() */
export const KERGOMARD = { tipo: 'kergomard' };          // Pauline Kergomard (1838-1925), 51 años en 1889: vestido oscuro de cuello alto, moño gris
export const MOZO = { tipo: 'mozo', semilla: 2 };         // el mozo del café: chaleco negro y el delantal largo blanco
export const ESTIBADOR = { tipo: 'estibador', semilla: 1, pose: 'cargar' };
export const MAESTRA = { tipo: 'maestra', semilla: 0 };
export const normalista = (k, extra = {}) => ({ tipo: 'normalista', semilla: k, maleta: true, ...extra });          // el normalista que egresa, con su maleta
export const normalistaMujer = (k, extra = {}) => ({ tipo: 'normalistaMujer', semilla: k, maleta: true, ...extra }); // la normalista (desde la etapa 2)
export const maestra = (k, extra = {}) => ({ tipo: 'maestra', semilla: k, ...extra });
export const maestro = (k, extra = {}) => ({ tipo: 'maestro', semilla: k, ...extra });
export const nino = (k, extra = {}) => ({ tipo: 'nino', semilla: k, ...extra });        // el escolar de blusa negra
export const nina = (k, extra = {}) => ({ tipo: 'nina', semilla: k, ...extra });        // la escolar de delantal negro
export const parvulo = (k, extra = {}) => ({ tipo: 'parvulo', semilla: k, ...extra });  // de 2 a 6 años, a 0,8
export const delegado = (k, extra = {}) => ({ tipo: 'delegado', semilla: k, ...extra }); // los del congreso, de levita y copa, de varios países
export const estibador = (k, extra = {}) => ({ tipo: 'estibador', semilla: k, ...extra });
export const visitante = (k, extra = {}) => ({ tipo: 'visitante', semilla: k, ...extra });
export const dama = (k, extra = {}) => ({ tipo: 'dama', semilla: k, ...extra });
export const mozo = (k = 2, extra = {}) => ({ tipo: 'mozo', semilla: k, ...extra });
