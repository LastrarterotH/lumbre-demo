/* ============================================================
   angicos/saberes · fila 3 de la hoja: LOS EDIFICIOS DE LOS SEIS SABERES (docs/era13-plan.md, «Los seis saberes» y «El lugar»)
   Cada saber de la época tiene su lugar en el pueblo, y cada lugar crece en tres etapas CAMBIANDO LA SILUETA (no el brillo):
   1. La campaña y la cartilla (1947) · escuela(): la escuela aislada de una sala, el banco largo y la cartilla abierta;
      después la escuela con platibanda y su nombre; al final el grupo escolar con frontón, el ala de la clase nocturna y el
      farol. RASGO: la platibanda con el nombre «ESCOLA» y la fachada amarilla.
   2. Escuchar al pueblo (diciembre de 1962) · casaPalabras(): la casa celeste donde los estudiantes anotan las palabras: el
      estudiante con su libreta en la puerta; la ramada con la mesa donde se copian las palabras en tiras; la pared de las
      ~400 palabras. RASGO: el tablero de tiras de papel de colores, que sube por encima del tejado.
   3. Las fichas de cultura (18-24 de enero de 1963) · casaFichas(): la casa rosa con el lienzo de la serie de diapositivas;
      la mesa con el barro y la vasija; el círculo que conversa de pie frente al lienzo largo. RASGO: el bastidor con el lienzo
      y el dibujo de la ficha.
   4. El círculo de la palabra (28-I-1963) · salaCirculo(): una casa verde-agua con el farol y la sábana; los bancos, el
      proyector y la pizarra; varias casas con las ventanas encendidas de noche (la cárcel es carcel()). RASGO: las ventanas
      encendidas y el poste del farol.
   5. Pasos chicos (Skinner 1954; Telesecundaria 1968) · teleaula(): la casa con el cuaderno de pasos y la máquina de enseñar
      sobre la mesa; la antena corta y los cubículos; el mástil alto de la antena y el receptor de televisión frente a los
      bancos. RASGO: la antena de televisión (licencia: Angicos no la tuvo en 1963; es la herencia).
   6. La hora 40 (2-IV-1963) · plazaHora40(): el estrado de tablas con la mesa; el coreto de hierro con los banderines de papel;
      la mesa donde cada uno firma y los alumnos de pie. RASGO: el coreto de hierro con su techo cónico verde.
   Y dos lugares que el plan nombra: carcel() (el círculo de la cárcel pública, coordinado por Marcos Guerra: RASGO, las rejas)
   y feria() (la feria del sábado y el mercado: RASGO, el toldo rayado).
   Lo firme: el círculo funcionó en la cárcel pública (Guerra, 2013); las palabras nacen en la feria y la cárcel (el plan);
   en Angicos hubo grupo escolar, correo, estación del ferrocarril Sampaio Correia y una planta algodonera (libro de la
   ALRN sobre los municipios del RN: fotos históricas; no describe las formas). Lo estimado (dicho en cada tarjeta): la forma de
   TODOS los edificios (no se hallaron fotos de 1963), los nombres de los letreros, el coreto (no se confirmó que la plaza lo
   tuviera ni dónde se hizo la hora 40), el mercado y la feria, y la antena (la tele llegó a México en 1968, no a Angicos).
   ESCALA: la misma del kit de comun.js (1 = una baldosa; la casa mide 0,6 de muro y ~1 con el techo; la gente, ~0,9), para
   mezclarlas en el tablero con las de casa(). Cada pieza mira a +z con la base en y = 0. Todas admiten { etapa: 1 | 2 | 3 }.
   Exporta escuela, casaPalabras, casaFichas, salaCirculo, teleaula, plazaHora40, carcel, feria (K, { etapa, noche }) para el
   juego, y FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  AN, TONOS_PLAZA, pon, r2, O, h3, fundir, animarTodo, mirar, propia, cinta, textura, lamina, brillo, techoTeja, casa, FACHADAS,
  suelo, mandacaru, xiquexique, juazeiro, algaroba, carnauba, matorral, lajedo, banco, silla, tamborete, mesa, proyector, farol, pizarra, pote,
  gente, LUCES,
} from './comun.js';

export const FILA = {
  titulo: '3 · Los edificios de los saberes', lista: true, clase: 'ancha', propio: true,
  sub: 'lo que crece por etapas, en la escala del kit (se mezclan con las casas del tablero): la escuela aislada de 1947, las casas de las palabras y de las fichas, la sala del círculo, la teleaula y la máquina de Skinner, el coreto de la hora 40, la cárcel con sus rejas y la feria. A y B los muestran en su etapa final; C, una misma pieza en sus tres etapas',
};

/* ---------- lo que se repite ---------- */
const MT = new WeakMap();
const mt = (K, clave, f) => { let m = MT.get(K); if (!m) MT.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); };
/* una caja pintada: B(g, K, ancho, alto, fondo, color, x, y, z[, grosor de tinta | {opciones}][, giro]) */
const B = (g, K, w, h, d, color, x, y, z, o = 0.0015, ry = 0) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, typeof o === 'object' ? o : O(o)), x, y, z, ry);
const SIN = { sinTinta: true };
const PAPELES = ['#c95f4f', '#5f86b8', '#d9a441', '#7aa06a', '#b0679a', '#e08a5a', '#6aa0a8', '#f0e6c8'];

/* el letrero pintado sobre la platibanda: texto en mayúsculas, fondo y tinta de color */
function letrero(K, texto, w, h, { fondo = AN.cal, tinta = AN.anilD } = {}) {
  const m = mt(K, 'let' + texto + fondo + tinta, () => K.matMapa(textura('an-sab-letrero-' + texto + fondo + tinta, 320, 80, (g, W, H) => {
    g.fillStyle = fondo; g.fillRect(0, 0, W, H);
    g.strokeStyle = tinta; g.lineWidth = 5; g.strokeRect(5, 5, W - 10, H - 10);
    g.fillStyle = tinta; g.font = '800 ' + Math.min(52, 270 / texto.length * 1.45) + 'px "Avenir Next", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texto, W / 2, H / 2 + 3);
  })));
  return lamina(K, m, w, h);
}
/* los banderines de papel entre dos puntos: el cordel con su comba y los triángulos de colores colgados */
function banderines(K, g, a, b, { n = 9, comba = 0.12, semilla = 1 } = {}) {
  const pt = k => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * comba, a[2] + (b[2] - a[2]) * k];
  for (let i = 0; i < 8; i++) g.add(cinta(K, pt(i / 8), pt((i + 1) / 8), 0.008, '#4a3a2c', { sinTinta: true }));
  for (let i = 1; i <= n; i++) {
    const p = pt(i / (n + 1)), m = K.malla(K.cono(0.045, 0.1, 3), PAPELES[Math.floor(h3(semilla, i) * PAPELES.length)], SIN);
    m.rotation.x = Math.PI; m.rotation.y = Math.PI / 2; m.scale.z = 0.35; m.position.set(p[0], p[1] - 0.05, p[2]); g.add(m);
  }
}
/* el poste del farol de queroseno (encendido de noche) */
function posteFarol(K, vivos, x, z, { alto = 0.85, encendido = true } = {}) {
  const g = new THREE.Group();
  g.add(cinta(K, [x, 0, z], [x, alto, z], 0.035, AN.maderaD, { gr: 0.0012 }));
  B(g, K, 0.14, 0.025, 0.025, AN.maderaD, x + 0.06, alto - 0.03, z);
  const f = farol(K, { encendido }); f.position.set(x + 0.12, alto - 0.14, z); f.scale.setScalar(0.9); g.add(f);
  return g;
}
/* una reja: barrotes verticales entre dos rieles (w × h) */
function reja(K, w, h, { paso = 0.05, grueso = 0.012, color = '#2a2a2e' } = {}) {
  const g = new THREE.Group(), n = Math.max(2, Math.round(w / paso));
  for (let i = 0; i <= n; i++) B(g, K, grueso, h, grueso, color, -w / 2 + w * i / n, h / 2, 0, SIN);
  for (const y of [0.03, h - 0.03]) B(g, K, w, grueso * 1.2, grueso * 1.6, color, 0, y, 0, SIN);
  return g;
}
/* la máquina de enseñar (modelo estimado a partir de las fotos de la de Skinner, 1954, y de las de los años sesenta: la caja de
   chapa con la ventanilla del papel y la perilla de avanzar la respuesta). Sobre una mesa; mira a +z. */
function maquinaSkinner(K) {
  const g = new THREE.Group();
  B(g, K, 0.2, 0.09, 0.16, AN.metalL, 0, 0.045, 0, 0.0012);
  B(g, K, 0.2, 0.02, 0.17, AN.metalD, 0, 0.1, 0.002, 0.001);
  B(g, K, 0.11, 0.045, 0.01, '#1c1f1d', 0, 0.062, 0.081, SIN);                    // la ventanilla del paso
  B(g, K, 0.09, 0.03, 0.005, '#efe9dc', 0, 0.062, 0.087, SIN);                    // la tira de papel con la pregunta
  const per = K.malla(K.cilindro(0.016, 0.016, 0.03, 8), AN.oxido, O(0.0008)); per.rotation.z = Math.PI / 2; per.position.set(0.11, 0.06, 0.02); g.add(per);
  return g;
}
const texPanel = (g, W, H, i) => {   // los cuatro dibujos de la serie de fichas: el pozo, la casa, la vasija y el cazador, «a la manera de» (no son los de Brennand)
  g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#3a2f26'; g.fillStyle = '#d9a441'; g.lineWidth = 5; g.lineJoin = 'round';
  const cx = W / 2, cy = H / 2;
  if (i === 0) { g.beginPath(); g.ellipse(cx, cy + 22, 46, 18, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 46, cy + 22); g.lineTo(cx - 46, cy - 6); g.ellipse(cx, cy - 6, 46, 18, 0, Math.PI, 0, true); g.lineTo(cx + 46, cy + 22); g.stroke(); g.beginPath(); g.moveTo(cx - 40, cy - 8); g.lineTo(cx - 40, cy - 56); g.lineTo(cx + 40, cy - 56); g.lineTo(cx + 40, cy - 8); g.stroke(); g.fillStyle = '#5f86b8'; g.fillRect(cx + 4, cy - 40, 22, 26); g.strokeRect(cx + 4, cy - 40, 22, 26); }
  if (i === 1) { g.fillStyle = '#efc9b8'; g.fillRect(cx - 50, cy - 8, 100, 56); g.strokeRect(cx - 50, cy - 8, 100, 56); g.fillStyle = '#c46a40'; g.beginPath(); g.moveTo(cx - 62, cy - 8); g.lineTo(cx, cy - 56); g.lineTo(cx + 62, cy - 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3f63a3'; g.fillRect(cx - 12, cy + 12, 24, 36); g.strokeRect(cx - 12, cy + 12, 24, 36); }
  if (i === 2) { g.fillStyle = '#c46a40'; g.beginPath(); g.moveTo(cx - 20, cy - 52); g.bezierCurveTo(cx - 70, cy - 16, cx - 64, cy + 44, cx - 24, cy + 52); g.lineTo(cx + 24, cy + 52); g.bezierCurveTo(cx + 64, cy + 44, cx + 70, cy - 16, cx + 20, cy - 52); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - 26, cy - 52); g.lineTo(cx + 26, cy - 52); g.stroke(); g.fillStyle = '#a3532f'; g.fillRect(cx - 50, cy + 56, 100, 12); }
  if (i === 3) { g.beginPath(); g.arc(cx - 10, cy - 38, 11, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx - 10, cy - 27); g.lineTo(cx - 10, cy + 14); g.lineTo(cx - 28, cy + 52); g.moveTo(cx - 10, cy + 14); g.lineTo(cx + 8, cy + 52); g.moveTo(cx - 10, cy - 16); g.lineTo(cx + 26, cy - 24); g.stroke(); g.beginPath(); g.arc(cx + 30, cy - 24, 34, -1.25, 1.25); g.stroke(); g.beginPath(); g.moveTo(cx + 44, cy - 52); g.lineTo(cx + 44, cy + 4); g.stroke(); }
};
const matFichaSerie = (K, n) => mt(K, 'serie' + n, () => K.matMapa(textura('an-sab-fichas' + n, 256 * n, 256, (g, W, H) => { for (let i = 0; i < n; i++) { g.save(); g.translate(i * 256, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); texPanel(g, 256, 256, n === 1 ? 0 : i); g.restore(); g.strokeStyle = '#3a2f26'; g.lineWidth = 8; g.strokeRect(0, 0, W, H); } })));
const matTiras = K => mt(K, 'tiras', () => K.matMapa(textura('an-sab-tiras', 256, 192, (g, W, H) => {   // la pared de las palabras: tiras de papel de colores, sin letras legibles
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, W, H);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) {
    const w = 30 + h3(r, c, 1) * 28, x = c * 62 + 6 + h3(r, c, 2) * (56 - w), y = 6 + r * 15.5;
    g.fillStyle = PAPELES[Math.floor(h3(r, c, 3) * 7)]; g.globalAlpha = 0.55; g.fillRect(x, y, w, 11); g.globalAlpha = 1;
    g.fillStyle = '#3a2f26'; for (let k = 0; k < 3; k++) g.fillRect(x + 3 + k * (w - 6) / 3.2, y + 3, (w - 6) / 4.6, 2.2);
  }
})));
const matToldo = (K, a, b) => mt(K, 'toldo' + a + b, () => K.matMapa(textura('an-sab-toldo' + a + b, 128, 64, (g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * W / 8, 0, W / 8 + 1, H); } })));
const matPantalla = K => mt(K, 'pantalla', () => K.mat('#cfe2ea', { emissive: '#cfe2ea', emissiveIntensity: 0.55 }));

/* el conjunto que cada pieza devuelve: lo sólido (se funde) y lo vivo (la gente, que se anima) */
function pieza(etapa, alto) {
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group();
  vivos.userData.vivo = true; g.add(solido, vivos);
  return { g, solido, vivos, fin(K, base) { fundir(K, solido, 0.005); g.userData = { alto, etapa, base }; return g; } };
}
const P = (K, vivos, tipo, x, z, rot, op = {}) => { const p = gente(K, x, z, rot, { tipo, ...op }); vivos.add(p); return p; };

/* =============== 1 · LA ESCUELA ===============
   escuela(K, { etapa: 1 | 2 | 3, noche }) → Group. Etapa 1: la escuela aislada de una sala (muro amarillo, teja a dos aguas, un banco
   largo bajo el alero con la cartilla abierta); 2: la escuela ampliada, con platibanda y su letrero «ESCOLA» y el mástil; 3: el grupo
   escolar, con el frontón central con el nombre, el ala de la clase nocturna con sus ventanas encendidas y el farol en el poste. */
export function escuela(K, { etapa = 3, noche = false } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 1.3), A = [AN.amarillo, AN.anilD, AN.anil];
  const banca = (x, z, ry = 0) => { const b = banco(K, { L: 0.62, color: AN.maderaL }); b.scale.setScalar(1.15); b.position.set(x, 0, z); b.rotation.y = ry; s.add(b); return b; };
  if (etapa === 1) {
    const c = casa(K, { w: 1.1, d: 0.8, h: 0.6, muro: A[0], barra: A[1], puerta: A[2], ventanas: 1, lado: 1, abierta: true, semilla: 3 }); s.add(c);
    banca(-0.25, 0.62);
    const ca = new THREE.Group(); B(ca, K, 0.09, 0.012, 0.12, '#e9e2cf', -0.02, 0, 0, SIN, 0.12); B(ca, K, 0.09, 0.012, 0.12, '#efe9dc', 0.045, 0.004, 0, SIN, -0.12); B(ca, K, 0.007, 0.03, 0.125, AN.oxido, 0.012, 0.004, 0, SIN); ca.position.set(-0.25, 0.232, 0.62); s.add(ca);   // la cartilla abierta sobre el banco
    const pt = pote(K); pt.position.set(0.8, 0, 0.05); pt.scale.setScalar(0.9); s.add(pt);
    P(K, vivos, 'nino', 0.62, 0.7, -0.5, { semilla: 5, pose: 'quieto' });
    return fin(K, [1.4, 1.1]);
  }
  const W = etapa === 2 ? 1.7 : 2.1, c = casa(K, { w: W, d: etapa === 2 ? 0.85 : 0.9, h: etapa === 2 ? 0.66 : 0.7, muro: A[0], barra: A[1], puerta: A[2], ventanas: etapa === 2 ? 3 : 4, lado: etapa === 2 ? 1 : 0, platibanda: true, semilla: 4 }); s.add(c);
  const hP = etapa === 2 ? 0.66 : 0.7, dd = etapa === 2 ? 0.85 : 0.9;
  if (etapa === 2) {
    const l = letrero(K, 'ESCOLA', 0.7, 0.15, { fondo: AN.cal, tinta: AN.anilD }); l.position.set(-0.3, hP + 0.095, dd / 2 + 0.02); s.add(l);
    // el mástil de la bandera, a la derecha, y los dos bancos bajo el alero
    s.add(cinta(K, [1.05, 0, 0.55], [1.05, 1.5, 0.55], 0.03, AN.maderaD, { gr: 0.0012 })); B(s, K, 0.34, 0.2, 0.012, AN.verde, 1.22, 1.38, 0.55, SIN); B(s, K, 0.17, 0.2, 0.014, AN.ocre, 1.14, 1.38, 0.555, SIN);
    banca(-0.45, 0.66); banca(0.15, 0.66);
    P(K, vivos, 'coordinadora', -1.45, 0.75, 0.5, { semilla: 6, pose: 'narrar' }); P(K, vivos, 'nina', -1.2, 0.95, 0.2, { semilla: 7, pose: 'quieto' });
    return fin(K, [2.3, 1.3]);
  }
  // etapa 3: el frontón central con el nombre y el pináculo, la cornisa, el ala de la clase nocturna y el poste del farol
  B(s, K, 0.96, 0.4, 0.08, A[0], 0, hP + 0.2 + 0.2, dd / 2 - 0.02, 0.002);
  B(s, K, 1.04, 0.045, 0.11, A[1], 0, hP + 0.2 + 0.4 + 0.02, dd / 2 - 0.015, 0.0015);
  B(s, K, 1.0, 0.025, 0.1, AN.calD, 0, hP + 0.2 + 0.4 + 0.058, dd / 2 - 0.02, 0.001);
  const pi = K.malla(K.cono(0.06, 0.16, 4), AN.cal, O(0.0015)); pi.position.set(0, hP + 0.2 + 0.4 + 0.15, dd / 2 - 0.02); pi.rotation.y = Math.PI / 4; s.add(pi);
  const l = letrero(K, 'ESCOLA', 0.86, 0.22, { fondo: AN.cal, tinta: AN.anilD }); l.position.set(0, hP + 0.2 + 0.2, dd / 2 + 0.028); s.add(l);
  const ala = casa(K, { w: 1.0, d: 0.9, h: 0.58, muro: A[0], barra: A[1], puerta: AN.verde, ventanas: 2, lado: 1, luz: true, semilla: 9 }); ala.position.set(W / 2 + 0.5, 0, 0.0); ala.rotation.y = 0; s.add(ala);
  const fa = posteFarol(K, vivos, W / 2 + 0.05, dd / 2 + 0.3, { alto: 0.8, encendido: true }); s.add(fa);
  s.add(cinta(K, [-W / 2 - 0.25, 0, 0.65], [-W / 2 - 0.25, 1.55, 0.65], 0.03, AN.maderaD, { gr: 0.0012 })); B(s, K, 0.34, 0.2, 0.012, AN.verde, -W / 2 - 0.08, 1.43, 0.65, SIN); B(s, K, 0.17, 0.2, 0.014, AN.ocre, -W / 2 - 0.16, 1.43, 0.655, SIN);
  banca(-0.55, 0.7); banca(0.1, 0.7);
  P(K, vivos, 'coordinador', -1.85, 0.9, 0.5, { semilla: 8, pose: 'narrar' }); P(K, vivos, 'campesina', -1.55, 1.1, 0.3, { semilla: 9, pose: 'quieto' }); P(K, vivos, 'nino', 1.45, 0.85, -0.6, { semilla: 10, pose: 'quieto' });
  return fin(K, [W + 1.5, 1.6]);
}

/* =============== 2 · ESCUCHAR AL PUEBLO ===============
   casaPalabras(K, { etapa }) → Group. 1: la casa celeste con el estudiante y su libreta en la puerta, oyendo; 2: la ramada con la mesa
   donde se copian las palabras en tiras de papel; 3: el tablero de las ~400 palabras clasificadas, que sube sobre el tejado. */
export function casaPalabras(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, etapa >= 3 ? 1.5 : 1.0), M = [AN.celeste, AN.anilD, AN.oxido];
  const c = casa(K, { w: 1.0, d: 0.8, h: 0.62, muro: M[0], barra: M[1], puerta: M[2], ventanas: 1, lado: -1, abierta: true, semilla: 12 }); s.add(c);
  P(K, vivos, 'coordinador', -0.85, 0.62, 1.2, { semilla: 3, pose: 'quieto', lleva: 'cuaderno' }); P(K, vivos, 'campesina', -0.62, 0.9, 2.9, { semilla: 4, pose: 'quieto' });
  if (etapa >= 2) {
    // la ramada del costado: cuatro postes, el techo inclinado de teja y la mesa con las tiras
    const x0 = 1.0, ra = new THREE.Group(); ra.position.set(x0 + 0.5, 0, 0.05); s.add(ra);
    for (const [px, pz] of [[-0.42, -0.34], [0.42, -0.34], [-0.42, 0.34], [0.42, 0.34]]) ra.add(cinta(K, [px, 0, pz], [px, pz > 0 ? 0.5 : 0.62, pz], 0.034, AN.maderaD, { gr: 0.0012 }));
    const te = K.malla(K.caja(1.0, 0.04, 0.84), AN.teja, O(0.002)); te.position.set(0, 0.6, 0); te.rotation.x = 0.14; ra.add(te);
    B(ra, K, 1.0, 0.025, 0.04, AN.tejaD, 0, 0.55, 0.43, 0.001);
    const m = mesa(K, { w: 0.6, d: 0.3, h: 0.34 }); m.position.set(0, 0, 0.0); ra.add(m);
    for (let i = 0; i < 7; i++) B(ra, K, 0.07 + h3(i, 1) * 0.05, 0.006, 0.02, PAPELES[i % 8], -0.2 + i * 0.065, 0.348, -0.06 + (i % 2) * 0.09, SIN, (h3(i, 2) - 0.5) * 0.5);
    for (const sx of [-1, 1]) { const t = tamborete(K); t.position.set(sx * 0.3, 0, 0.3); ra.add(t); }
    P(K, vivos, 'coordinadora', 1.35, 0.34, mirar(1.35, 0.34, 1.5, 0.05), { semilla: 5, pose: 'escribir', e: { asiento: 0.19 } });
  }
  if (etapa >= 3) {
    // EL TABLERO DE LAS PALABRAS: ~400 tiras clasificadas (aquí, tiras de colores sin letras legibles) en un bastidor de madera sobre dos postes
    const tb = new THREE.Group(); tb.position.set(1.95, 0, 0.25); s.add(tb);
    for (const sx of [-1, 1]) tb.add(cinta(K, [sx * 0.62, 0, 0], [sx * 0.62, 1.12, 0], 0.045, AN.maderaD, { gr: 0.0012 }));
    B(tb, K, 1.42, 0.86, 0.045, AN.maderaL, 0, 0.88, 0.0, 0.002);
    const tira = lamina(K, matTiras(K), 1.3, 0.74); tira.position.set(0, 0.88, 0.027); tb.add(tira);
    B(tb, K, 1.5, 0.04, 0.07, AN.maderaD, 0, 1.33, 0, 0.0015);
    P(K, vivos, 'albanil', 1.7, 0.88, 0.0, { semilla: 7, pose: 'senal' });
  }
  return fin(K, [etapa >= 3 ? 3.0 : etapa === 2 ? 2.1 : 1.3, 1.2]);
}

/* =============== 3 · LAS FICHAS DE CULTURA ===============
   casaFichas(K, { etapa }) → Group. 1: la casa rosa con el lienzo (la serie de diapositivas: el proyector en su mesa); 2: la mesa del
   barro y la vasija; 3: el lienzo largo con la serie y el círculo que conversa de pie. */
export function casaFichas(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 1.3), M = FACHADAS[1];
  const c = casa(K, { w: 1.0, d: 0.8, h: 0.62, muro: M[0], barra: M[1], puerta: M[2], ventanas: 1, lado: 1, abierta: true, semilla: 14 }); s.add(c);
  // el bastidor del lienzo, delante a la izquierda; la serie crece de un dibujo a cuatro
  const n = etapa >= 3 ? 4 : 1, W = etapa >= 3 ? 1.5 : 0.62, H = etapa >= 3 ? 0.62 : 0.62, bx = etapa >= 3 ? -1.7 : -1.05, bz = 0.15;
  const bs = new THREE.Group(); bs.position.set(bx, 0, bz); bs.rotation.y = etapa >= 3 ? 0.35 : 0.4; s.add(bs);
  for (const sx of [-1, 1]) bs.add(cinta(K, [sx * (W / 2 + 0.03), 0, 0], [sx * (W / 2 + 0.03), 0.4 + H + 0.1, 0], 0.04, AN.maderaD, { gr: 0.0012 }));
  B(bs, K, W + 0.12, H + 0.1, 0.04, AN.maderaL, 0, 0.4 + H / 2, 0, 0.002);
  const l = lamina(K, matFichaSerie(K, n), W, H); l.position.set(0, 0.4 + H / 2, 0.024); bs.add(l);
  // el proyector de diapositivas en su mesa, mirando al lienzo (la serie de dibujos de la cultura)
  const mz = mesa(K, { w: 0.34, d: 0.26, h: 0.36 }), mx = etapa >= 3 ? -0.55 : -0.3, mzz = 1.15; mz.position.set(mx, 0, mzz); s.add(mz);
  const pr = proyector(K, { encendido: true }); pr.position.set(mx, 0.36, mzz); pr.rotation.y = mirar(mx, mzz, bx, bz) + 0.0; s.add(pr);
  if (etapa >= 2) {
    // la mesa del barro: la mesa baja con la bola de barro, la vasija a medio hacer y los potes, bajo un alero de palma
    const bm = new THREE.Group(); bm.position.set(1.0, 0, 0.95); s.add(bm);
    const m = mesa(K, { w: 0.55, d: 0.32, h: 0.34 }); bm.add(m);
    const ba = K.malla(K.esfera(0.075, 0.6), AN.teja, O(0.0015)); ba.scale.set(1.2, 0.8, 1); ba.position.set(-0.12, 0.395, 0); bm.add(ba);
    const va = K.malla(K.esfera(0.075, 0.6), AN.tejaL, O(0.0015)); va.scale.set(1, 1.15, 1); va.position.set(0.1, 0.43, 0); bm.add(va);
    B(bm, K, 0.05, 0.03, 0.05, AN.tejaD, 0.1, 0.52, 0, 0.001);
    const pt = pote(K); pt.position.set(0.5, 0, 0.1); pt.scale.setScalar(0.85); bm.add(pt);
    P(K, vivos, 'mayor', 1.32, 1.12, -2.2, { semilla: 15, pose: 'moldear', e: { asiento: 0.19 } });
  }
  if (etapa >= 3) {
    // el círculo conversa de pie frente al lienzo (cinco personas y el coordinador que señala)
    const gx = bx + 0.42, gz = bz + 1.35;
    [['campesina', -0.55, 0.06], ['albanil', -0.2, 0.26], ['campesino', 0.2, 0.3], ['lavandera', 0.52, 0.08]].forEach(([t, dx, dz], i) => P(K, vivos, t, gx + dx, gz + dz, mirar(gx + dx, gz + dz, bx, bz), { semilla: 16 + i, pose: 'quieto' }));
    P(K, vivos, 'coordinador', bx + 1.0, bz + 0.55, mirar(bx + 1.0, bz + 0.55, bx, bz), { semilla: 21, pose: 'narrar' });
  }
  return fin(K, [etapa >= 3 ? 4.0 : 2.8, 2.4]);
}

/* =============== 4 · LA SALA DEL CÍRCULO ===============
   salaCirculo(K, { etapa }) → Group. 1: una casa verde-agua con la puerta encendida, la sábana de pantalla y el banco; 2: los bancos en
   hileras, el proyector y la pizarra de las familias, y la segunda casa; 3: tres casas con las ventanas encendidas alrededor del patio
   y el poste del farol (un círculo en cada una: el de la cárcel es carcel()). */
export function salaCirculo(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 1.3), M = [AN.verdeAgua, AN.verdeD, AN.oxido];
  const cs = (w, d, x, z, ry, sem, opt = {}) => { const c = casa(K, { w, d, h: 0.62, muro: M[0], barra: M[1], puerta: M[2], ventanas: 1, lado: 1, abierta: true, luz: true, semilla: sem, ...opt }); c.position.set(x, 0, z); c.rotation.y = ry; s.add(c); return c; };
  cs(1.1, 0.85, 0, 0, 0, 20);
  const sabana = (x, z, ry, W = 0.7, H = 0.5) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; s.add(b);
    for (const sx of [-1, 1]) b.add(cinta(K, [sx * (W / 2 + 0.03), 0, 0], [sx * (W / 2 + 0.03), 0.35 + H + 0.1, 0], 0.035, AN.maderaD, { gr: 0.0012 }));
    const l = lamina(K, mt(K, 'sab', () => K.mat('#fff1cf', { emissive: '#fff1cf', emissiveIntensity: 0.6 })), W, H); l.position.set(0, 0.35 + H / 2, 0.01); b.add(l);
    pon(b, K.malla(K.esfera(0.06, 0.5), '#8a5a2a', SIN), 0, 0.35 + H * 0.45, 0.02).scale.set(1.6, 0.8, 0.3);   // la belota que cuelga de la hamaca, apenas dibujada
    return b;
  };
  if (etapa === 1) {
    sabana(1.15, 0.55, 0.35, 0.62, 0.46);
    const b = banco(K, { L: 0.62 }); b.scale.setScalar(1.15); b.position.set(0.55, 0, 0.95); b.rotation.y = 0.1; s.add(b);
    P(K, vivos, 'campesino', 0.5, 0.95, 0.5, { semilla: 22, pose: 'sentado', e: { asiento: 0.23 } }); P(K, vivos, 'coordinador', 1.35, 0.95, -0.7, { semilla: 23, pose: 'narrar' });
    s.add(posteFarol(K, vivos, -0.75, 0.5, { alto: 0.75 }));
    return fin(K, [2.2, 1.6]);
  }
  cs(1.0, 0.8, 1.55, -0.18, 0, 21, { lado: -1 });
  // los bancos en dos hileras frente a la pizarra y el proyector
  const filas = etapa >= 3 ? 2 : 2;
  for (let f = 0; f < filas; f++) for (let k = 0; k < 2; k++) { const b = banco(K, { L: 0.6 }); b.scale.setScalar(1.1); b.position.set(0.15 + k * 0.7, 0, 1.2 + f * 0.5); s.add(b); }
  const pz = pizarra(K, { palabra: 'BELOTA' }); pz.position.set(-0.7, 0, 1.15); pz.rotation.y = 0.55; pz.scale.setScalar(1.15); s.add(pz);
  const mz = mesa(K, { w: 0.34, d: 0.26, h: 0.34 }); mz.position.set(1.55, 0, 1.55); s.add(mz);
  const pr = proyector(K, { encendido: true }); pr.position.set(1.55, 0.34, 1.55); pr.rotation.y = Math.PI + 0.55; s.add(pr);
  s.add(posteFarol(K, vivos, -1.2, 0.4, { alto: 0.8 }));
  ['campesina', 'campesino', 'albanil', 'lavandera'].forEach((t, i) => P(K, vivos, t, 0.15 + (i % 2) * 0.7, 1.2 + Math.floor(i / 2) * 0.5, Math.PI + 0.3 - (i % 2) * 0.1, { semilla: 24 + i, pose: 'sentado', e: { asiento: 0.23 } }));
  P(K, vivos, 'coordinador', -0.3, 1.55, 0.5, { semilla: 29, pose: 'narrar' });
  if (etapa >= 3) {
    // la tercera casa, de lado: el patio queda en U, y el farol alto con su luz
    cs(0.95, 0.8, -1.75, 0.95, Math.PI / 2, 25, { lado: 1 });
    sabana(1.05, 2.15, -0.35, 0.62, 0.46);
    P(K, vivos, 'nina', -1.2, 1.5, -1.2, { semilla: 30, pose: 'suelo' }); P(K, vivos, 'mayor', 2.2, 0.85, -1.2, { semilla: 31, pose: 'quieto' });
    s.add(posteFarol(K, vivos, 0.9, 2.4, { alto: 1.0 }));
  }
  return fin(K, [etapa >= 3 ? 4.6 : 3.8, etapa >= 3 ? 3.3 : 2.5]);
}

/* =============== 5 · LA TELEAULA Y LA MÁQUINA DE ENSEÑAR ===============
   teleaula(K, { etapa }) → Group. 1: la casa con el cuaderno de pasos (la respuesta tapada) y la máquina de enseñar sobre la mesa;
   2: la antena corta en el techo y los cubículos donde cada uno practica a su ritmo; 3: el mástil alto de la antena y el receptor de
   televisión frente a los bancos (la Telesecundaria), con la caja de fichas por familia. */
export function teleaula(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 2.4), M = [AN.cal, AN.verdeD, AN.verde];
  const c = casa(K, { w: 1.1, d: 0.85, h: 0.62, muro: M[0], barra: M[1], puerta: M[2], ventanas: 1, lado: 1, abierta: true, semilla: 33 }); s.add(c);
  // la mesa del frente, bajo el alero: la máquina de enseñar y el cuaderno de pasos con la tira de papel sobre la respuesta
  const mz = mesa(K, { w: 0.5, d: 0.3, h: 0.36 }); mz.position.set(-0.3, 0, 0.72); s.add(mz);
  const mq = maquinaSkinner(K); mq.position.set(-0.4, 0.36, 0.72); s.add(mq);
  const cu = new THREE.Group(); B(cu, K, 0.14, 0.01, 0.18, '#f1ecdf', 0, 0, 0, SIN); B(cu, K, 0.14, 0.012, 0.05, AN.oxido, 0, 0.008, 0.03, SIN); cu.position.set(-0.17, 0.365, 0.72); cu.rotation.y = 0.3; s.add(cu);
  const ta = tamborete(K); ta.position.set(-0.3, 0, 1.0); s.add(ta);
  P(K, vivos, 'nina', -0.3, 1.0, Math.PI, { semilla: 34, pose: 'sentado', e: { asiento: 0.19 } });
  // la antena: sobre el tejado, una de a una (corta en la etapa 2, el mástil con sus riostras en la 3)
  const antena = (x, z, alto, brazos) => {
    s.add(cinta(K, [x, 0.9, z], [x, 0.9 + alto, z], 0.02, AN.metalD, { gr: 0.001 }));
    for (let i = 0; i < brazos; i++) { const y = 0.9 + alto * (0.45 + i * 0.5 / brazos), L = 0.5 - i * 0.07; B(s, K, L, 0.014, 0.014, AN.metalL, x, y, z, 0.0008); B(s, K, 0.014, 0.014, L, AN.metalL, x, y + 0.025, z, 0.0008); }
    B(s, K, 0.9, 0.012, 0.012, AN.metalL, x, 0.9 + alto, z, 0.0008);
  };
  if (etapa === 1) { return fin(K, [1.4, 1.2]); }
  if (etapa === 2) {
    antena(0.2, 0, 0.8, 3);
    // los cubículos de práctica: tres cajones de tablas con su asiento y la tira de papel (cada uno a su paso)
    for (let i = 0; i < 3; i++) {
      const cx = 0.85 + i * 0.5, cb = new THREE.Group(); cb.position.set(cx, 0, 0.8); s.add(cb);
      B(cb, K, 0.44, 0.34, 0.03, AN.maderaL, 0, 0.17, -0.2, 0.0012); B(cb, K, 0.03, 0.34, 0.4, AN.maderaL, -0.22, 0.17, 0, 0.0012); B(cb, K, 0.03, 0.34, 0.4, AN.maderaL, 0.22, 0.17, 0, 0.0012);
      B(cb, K, 0.4, 0.03, 0.36, AN.madera, 0, 0.36, 0, 0.0012); B(cb, K, 0.1, 0.008, 0.14, '#f1ecdf', 0, 0.38, 0.04, SIN);
    }
    P(K, vivos, 'albanil', 0.85, 1.12, Math.PI, { semilla: 35, pose: 'sentado', e: { asiento: 0.2 } }); P(K, vivos, 'campesino', 1.85, 1.12, Math.PI, { semilla: 36, pose: 'sentado', e: { asiento: 0.2 } });
    return fin(K, [2.9, 1.8]);
  }
  antena(0.2, 0, 1.45, 4);
  // las riostras del mástil
  for (const [dx, dz] of [[0.5, 0.0], [-0.4, 0.3], [-0.2, -0.4]]) s.add(cinta(K, [0.2, 0.9 + 1.0, 0], [0.2 + dx, 0.62, dz], 0.007, '#3a3a3e', { sinTinta: true }));
  // la caja de fichas por familia (una repisa de cajoncitos) y el receptor de televisión frente a los bancos
  const rp = new THREE.Group(); rp.position.set(1.2, 0, -0.1); s.add(rp);
  B(rp, K, 0.5, 0.7, 0.2, AN.maderaL, 0, 0.35, 0, 0.0015);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { B(rp, K, 0.13, 0.17, 0.02, PAPELES[(i * 3 + j) % 8], -0.15 + j * 0.15, 0.13 + i * 0.2, 0.105, SIN); B(rp, K, 0.05, 0.02, 0.02, AN.maderaD, -0.15 + j * 0.15, 0.2 + i * 0.2, 0.12, SIN); }
  const tv = new THREE.Group(); tv.position.set(1.2, 0, 1.0); tv.rotation.y = 0.3; s.add(tv);
  for (const [px, pz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) B(tv, K, 0.04, 0.45, 0.04, AN.maderaD, px * 0.2, 0.225, pz * 0.15, 0.001);
  B(tv, K, 0.52, 0.04, 0.4, AN.madera, 0, 0.45, 0, 0.0012);
  B(tv, K, 0.46, 0.4, 0.34, AN.maderaD, 0, 0.67, 0, 0.002);
  pon(tv, K.malla(K.caja(0.34, 0.28, 0.01), matPantalla(K), SIN), -0.03, 0.68, 0.175);
  for (let i = 0; i < 2; i++) pon(tv, K.malla(K.cilindro(0.016, 0.016, 0.02, 8), AN.metalL, SIN), 0.17, 0.74 - i * 0.1, 0.175).rotation.x = Math.PI / 2;
  // los bancos frente al televisor y los que miran (la lección que llega a un pueblo sin profesor)
  for (let i = 0; i < 2; i++) { const b = banco(K, { L: 0.62 }); b.scale.setScalar(1.15); b.position.set(1.0 + i * 0.1, 0, 1.55 + i * 0.5); b.rotation.y = Math.PI + 0.3; s.add(b); }
  P(K, vivos, 'campesina', 0.85, 1.55, Math.PI + 0.3, { semilla: 37, pose: 'sentado', e: { asiento: 0.23 } }); P(K, vivos, 'nino', 1.2, 1.55, Math.PI + 0.3, { semilla: 38, pose: 'sentado', e: { asiento: 0.2 } });
  P(K, vivos, 'nina', 1.0, 2.05, Math.PI + 0.3, { semilla: 39, pose: 'sentado', e: { asiento: 0.2 } });
  return fin(K, [3.2, 2.4]);
}

/* =============== 6 · LA PLAZA DE LA HORA 40 ===============
   plazaHora40(K, { etapa }) → Group. 1: el estrado de tablas con la mesa y las sillas; 2: el coreto de hierro con su techo cónico y los
   banderines de papel que cruzan la plaza; 3: la mesa donde cada uno firma, los alumnos de pie y los bancos de la plaza. */
export function plazaHora40(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 1.5), VERDE = '#3f5a52';
  // el piso claro de la plaza, con su canto
  B(s, K, 3.0, 0.03, 2.6, '#e8dcc6', 0, 0.015, 0, { grosor: 0.002, sombra: false });
  B(s, K, 3.04, 0.016, 2.64, AN.calS, 0, 0.008, 0, SIN);
  const polos = [[-1.35, -1.1], [1.35, -1.1], [-1.35, 1.1], [1.35, 1.1]];
  if (etapa === 1) {
    // el estrado de tablas: la plataforma con tres escalones al frente, la mesa con el mantel y las sillas, dos mástiles con banderines
    B(s, K, 1.5, 0.2, 0.8, AN.maderaL, 0, 0.13, -0.1, 0.002);
    for (let k = 0; k < 3; k++) B(s, K, 0.8, 0.055, 0.12, AN.madera, 0, 0.045 + k * 0.055, 0.42 - k * 0.1 + 0.1 - 0.12, 0.0012);
    const m = mesa(K, { w: 0.7, d: 0.3, h: 0.34 }); m.position.set(0, 0.23, -0.2); s.add(m); B(s, K, 0.74, 0.012, 0.34, AN.cal, 0, 0.58, -0.2, SIN);
    for (const sx of [-1, 1]) { const si = silla(K); si.position.set(sx * 0.38, 0.23, -0.2); s.add(si); }
    for (const sx of [-1, 1]) s.add(cinta(K, [sx * 0.95, 0, -0.3], [sx * 0.95, 1.1, -0.3], 0.03, AN.maderaD, { gr: 0.0012 }));
    banderines(K, s, [-0.95, 1.08, -0.3], [0.95, 1.08, -0.3], { n: 8, comba: 0.1, semilla: 2 });
    P(K, vivos, 'coordinador', -0.5, 0.4, 0.2, { semilla: 40, pose: 'quieto' }); P(K, vivos, 'campesina', 0.55, 0.9, Math.PI, { semilla: 41, pose: 'quieto' });
    return fin(K, [3.0, 2.6]);
  }
  // el coreto de hierro: la base octogonal con su escalera, los ocho postes, la baranda, el techo cónico verde con su lambrequín y la veleta
  const co = new THREE.Group(); co.position.set(0, 0, -0.35); s.add(co);
  const bs = K.malla(K.cilindro(0.66, 0.7, 0.22, 8), AN.calD, O(0.002)); bs.position.y = 0.11; bs.rotation.y = Math.PI / 8; co.add(bs);
  const bs2 = K.malla(K.cilindro(0.7, 0.7, 0.03, 8), AN.calS, O(0.0012)); bs2.position.y = 0.235; bs2.rotation.y = Math.PI / 8; co.add(bs2);
  for (let k = 0; k < 3; k++) B(co, K, 0.5, 0.07, 0.1, AN.calS, 0, 0.035 + k * 0.07, 0.72 + (2 - k) * 0.08 - 0.08 + 0.08, 0.001);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, x = Math.sin(a) * 0.58, z = Math.cos(a) * 0.58;
    co.add(cinta(K, [x, 0.25, z], [x, 0.95, z], 0.034, VERDE, { gr: 0.001 }));
    if (i !== 0 && i !== 1 && i !== 7) { const a2 = (i + 1) / 8 * Math.PI * 2; co.add(cinta(K, [x, 0.42, z], [Math.sin(a2) * 0.58, 0.42, Math.cos(a2) * 0.58], 0.016, VERDE, { sinTinta: true })); }
  }
  const ro = K.malla(K.cilindro(0.78, 0.74, 0.07, 8), '#a6463a', O(0.0015)); ro.position.y = 0.97; ro.rotation.y = Math.PI / 8; co.add(ro);
  const te = K.malla(K.cono(0.8, 0.46, 8), VERDE, O(0.002)); te.position.y = 1.23; te.rotation.y = Math.PI / 8; co.add(te);
  co.add(cinta(K, [0, 1.44, 0], [0, 1.62, 0], 0.018, '#2a2a2e', { sinTinta: true }));
  pon(co, K.malla(K.esfera(0.035, 0.4), AN.ocre, O(0.001)), 0, 1.64, 0);
  banderines(K, s, [-1.35, 1.0, -1.1], [0, 1.35, -0.35], { n: 6, comba: 0.1, semilla: 3 });
  banderines(K, s, [1.35, 1.0, -1.1], [0, 1.35, -0.35], { n: 6, comba: 0.1, semilla: 4 });
  banderines(K, s, [-1.35, 1.0, 1.1], [1.35, 1.0, 1.1], { n: 12, comba: 0.14, semilla: 5 });
  for (const [px, pz] of polos) s.add(cinta(K, [px, 0.03, pz], [px, 1.05, pz], 0.03, AN.maderaD, { gr: 0.0012 }));
  const orador = P(K, vivos, 'coordinador', 0.0, -0.35, 0.0, { semilla: 42, pose: 'narrar' }); orador.position.y = 0.25;
  if (etapa === 2) { P(K, vivos, 'campesino', -1.2, 0.35, mirar(-1.2, 0.35, 0, -0.35), { semilla: 43, pose: 'quieto' }); P(K, vivos, 'lavandera', 1.15, 0.3, mirar(1.15, 0.3, 0, -0.35), { semilla: 44, pose: 'quieto' }); return fin(K, [3.0, 2.6]); }
  // etapa 3: la mesa de las firmas, con sus papeles, el tintero y los cuatro que firman; el pueblo de pie; los bancos y el farol de la plaza
  const mf = new THREE.Group(); mf.position.set(0.15, 0, 0.95); s.add(mf);
  const m = mesa(K, { w: 1.0, d: 0.3, h: 0.34 }); mf.add(m); B(mf, K, 1.04, 0.012, 0.34, AN.cal, 0, 0.346, 0, SIN);
  for (let i = 0; i < 5; i++) B(mf, K, 0.09, 0.006, 0.12, PAPELES[7], -0.36 + i * 0.18, 0.358, 0.0, SIN, (h3(i, 5) - 0.5) * 0.4);
  const tt = K.malla(K.cilindro(0.016, 0.02, 0.04, 8), '#2a2a2e', SIN); tt.position.set(0.44, 0.37, -0.05); mf.add(tt);
  [['campesino', -0.72, Math.PI / 2], ['campesina', 1.02, -Math.PI / 2]].forEach(([t, x, r], i) => { const tm = tamborete(K); tm.position.set(x, 0, 0.95); s.add(tm); P(K, vivos, t, x, 0.95, r, { semilla: 45 + i, pose: 'escribir', e: { asiento: 0.19 } }); });
  [[-1.3, -0.1, 'albanil'], [1.2, -0.15, 'campesino'], [1.3, 0.55, 'mayor']].forEach(([x, z, t], i) => P(K, vivos, t, x, z, mirar(x, z, 0, -0.35), { semilla: 50 + i, pose: 'quieto' }));
  for (const sx of [-1, 1]) { const b = banco(K, { L: 0.62 }); b.scale.setScalar(1.15); b.position.set(sx * 1.2, 0, -0.6); b.rotation.y = -sx * 1.2; s.add(b); }
  return fin(K, [3.0, 2.6]);
}

/* =============== LA CÁRCEL PÚBLICA ===============
   carcel(K, { etapa }) → Group. 1: la casa baja de muro gris con las ventanas y la puerta enrejadas; 2: la platibanda con el letrero
   «CADEIA» y la luz encendida (empezó el círculo); 3: el patio cercado con reja, donde el círculo se sienta detrás de la reja con
   su coordinador y la pizarra (con respeto: son alumnos; no hay soldados ni escenas de castigo). */
export function carcel(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 1.1), GR = '#d6d0c2', NEG = '#2a2a2e';
  const w = 1.3, d = 0.85, h = 0.64;
  const c = casa(K, { w, d, h, muro: GR, barra: '#4a4540', puerta: '#5a4a3a', ventanas: 2, lado: 0, platibanda: etapa >= 2, luz: etapa >= 2, abierta: etapa >= 2, semilla: 60 }); s.add(c);
  // las rejas sobre los dos vanos de las ventanas (en x = ±0,325) y sobre la puerta
  const n = 3, paso = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + paso * (i + 0.5);
    if (i === 1) { const r = reja(K, 0.23, 0.38, { paso: 0.045 }); r.position.set(x, 0, d / 2 + 0.03); s.add(r); }
    else { const r = reja(K, 0.19, 0.22, { paso: 0.04 }); r.position.set(x, 0.23, d / 2 + 0.035); s.add(r); }
  }
  if (etapa >= 2) { const l = letrero(K, 'CADEIA', 0.62, 0.14, { fondo: '#e6dac0', tinta: '#4a4540' }); l.position.set(0, h + 0.1, d / 2 + 0.02); s.add(l); }
  if (etapa === 1) { const b = banco(K, { L: 0.62, color: AN.maderaD }); b.scale.setScalar(1.1); b.position.set(-0.7, 0, 0.62); s.add(b); return fin(K, [1.6, 1.2]); }
  if (etapa === 2) { const b = banco(K, { L: 0.62, color: AN.maderaD }); b.scale.setScalar(1.1); b.position.set(-0.7, 0, 0.62); s.add(b); s.add(posteFarol(K, vivos, 0.9, 0.55, { alto: 0.75 })); P(K, vivos, 'campesino', -0.7, 0.62, 0.4, { semilla: 61, pose: 'sentado', e: { asiento: 0.22 } }); return fin(K, [1.9, 1.3]); }
  // etapa 3: el patio cercado a la derecha de la fachada: la reja al frente y al costado, el muro de atrás, los bancos y la pizarra
  const x0 = 0.75, x1 = 2.35, z0 = -0.3, z1 = 1.05;
  for (let i = 0; i <= 14; i++) B(s, K, 0.016, 0.62, 0.016, NEG, x0 + (x1 - x0) * i / 14, 0.31, z1, SIN);
  for (let i = 0; i <= 12; i++) B(s, K, 0.016, 0.62, 0.016, NEG, x1, 0.31, z0 + (z1 - z0) * i / 12, SIN);
  for (const y of [0.06, 0.34, 0.62]) { B(s, K, x1 - x0, 0.016, 0.02, NEG, (x0 + x1) / 2, y, z1, SIN); B(s, K, 0.02, 0.016, z1 - z0, NEG, x1, y, (z0 + z1) / 2, SIN); }
  B(s, K, x1 - x0, 0.7, 0.08, GR, (x0 + x1) / 2, 0.35, z0, 0.002);
  for (const [px, pz] of [[x0, z1], [x1, z1], [x1, z0]]) B(s, K, 0.06, 0.72, 0.06, '#4a4540', px, 0.36, pz, 0.0012);
  s.add(posteFarol(K, vivos, x0 - 0.12, 0.9, { alto: 0.8 }));
  for (let k = 0; k < 2; k++) { const b = banco(K, { L: 0.6 }); b.scale.setScalar(1.05); b.position.set(1.15 + k * 0.6, 0, 0.4 + k * 0.0); b.rotation.y = 0; s.add(b); }
  const pz = pizarra(K, { palabra: 'BELOTA' }); pz.position.set(1.9, 0, 0.2); pz.rotation.y = -0.5; s.add(pz);
  [['campesino', 1.15], ['albanil', 1.75]].forEach(([t, x], i) => P(K, vivos, t, x, 0.4, 0.5 + Math.PI * 0 + 3.14 - 0.3 + 0.0, { semilla: 62 + i, pose: 'sentado', e: { asiento: 0.23 } }));
  P(K, vivos, 'coordinador', 1.45, 0.82, 3.14, { semilla: 67, pose: 'narrar' });
  return fin(K, [3.6, 1.5]);
}

/* =============== LA FERIA Y EL MERCADO ===============
   feria(K, { etapa }) → Group. 1: dos puestos de feria con su toldo rayado; 2: cuatro puestos, los cajones y las bolsas, el pregonero;
   3: el galpón del mercado público (techo de teja sobre pilares, con su platibanda y el letrero «MERCADO») con los puestos delante. */
export function feria(K, { etapa = 3 } = {}) {
  const { g, solido: s, vivos, fin } = pieza(etapa, 1.3);
  const puesto = (x, z, ry, [a, b], { w = 0.7, mercancia = 0 } = {}) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; s.add(p);
    B(p, K, w, 0.04, 0.34, AN.maderaL, 0, 0.36, 0, 0.0012);
    for (const sx of [-1, 1]) B(p, K, 0.04, 0.34, 0.3, AN.maderaD, sx * (w / 2 - 0.05), 0.17, 0, 0.001);
    for (const sx of [-1, 1]) { p.add(cinta(K, [sx * (w / 2 + 0.02), 0, -0.2], [sx * (w / 2 + 0.02), 0.74, -0.2], 0.03, AN.maderaD, { gr: 0.001 })); p.add(cinta(K, [sx * (w / 2 + 0.02), 0, 0.26], [sx * (w / 2 + 0.02), 0.58, 0.26], 0.03, AN.maderaD, { gr: 0.001 })); }
    const to = K.malla(K.caja(r2(w + 0.12), 0.025, 0.62), matToldo(K, a, b), O(0.0015)); to.position.set(0, 0.66, 0.03); to.rotation.x = 0.26; p.add(to);
    B(p, K, w + 0.12, 0.05, 0.02, a, 0, 0.55, 0.325, SIN);
    // la mercancía: frutas, sacos, panelas o los folletos del cordel
    if (mercancia === 0) for (let i = 0; i < 6; i++) pon(p, K.malla(K.esfera(0.04, 0.5), ['#d9a441', '#c95f4f', '#7aa06a'][i % 3], SIN), -0.24 + (i % 3) * 0.17, 0.43 + Math.floor(i / 3) * 0.05, -0.04 + (i % 2) * 0.1);
    if (mercancia === 1) for (let i = 0; i < 3; i++) { const sk = K.malla(K.esfera(0.075, 0.55), ['#e9e2cf', '#d8c9a0', '#e2d6b4'][i], O(0.001)); sk.scale.set(1.2, 0.6, 0.9); sk.position.set(-0.2 + i * 0.2, 0.44, 0); p.add(sk); }
    if (mercancia === 2) for (let i = 0; i < 8; i++) B(p, K, 0.07, 0.04, 0.07, i % 2 ? AN.tejaD : AN.tierraS, -0.24 + (i % 4) * 0.15, 0.4 + Math.floor(i / 4) * 0.04, -0.04, SIN);
    if (mercancia === 3) { p.add(cinta(K, [-w / 2, 0.6, 0.18], [w / 2, 0.6, 0.18], 0.006, '#4a3a2c', { sinTinta: true })); for (let i = 0; i < 6; i++) B(p, K, 0.05, 0.075, 0.006, PAPELES[i], -0.26 + i * 0.1, 0.55, 0.19, SIN); }
    return p;
  };
  const T = [['#c95f4f', '#f0e6c8'], ['#5f86b8', '#f0e6c8'], ['#d9a441', '#f0e6c8'], ['#7aa06a', '#f0e6c8']];
  if (etapa === 1) {
    puesto(-0.5, 0, 0.1, T[0]); puesto(0.6, 0.1, -0.15, T[1], { mercancia: 1 });
    P(K, vivos, 'campesina', -0.5, 0.55, 0.2, { semilla: 70, pose: 'quieto' }); P(K, vivos, 'vaquero', 0.3, 0.9, Math.PI - 0.5, { semilla: 71, pose: 'quieto' });
    return fin(K, [2.1, 1.2]);
  }
  if (etapa === 2) {
    puesto(-1.0, 0, 0.1, T[0]); puesto(0.0, 0.0, 0.0, T[1], { mercancia: 1 }); puesto(1.0, 0.05, -0.1, T[2], { mercancia: 2 }); puesto(0.0, 1.1, Math.PI, T[3], { mercancia: 3 });
    const cj = pote(K); cj.position.set(-1.45, 0, 0.4); s.add(cj);
    P(K, vivos, 'campesina', -1.0, 0.55, 0.2, { semilla: 72, pose: 'quieto', lleva: 'trouxa' }); P(K, vivos, 'senor', 0.1, 0.6, 0.0, { semilla: 73, pose: 'narrar' }); P(K, vivos, 'vaquero', 0.95, 0.62, 0.2, { semilla: 74, pose: 'quieto' });
    return fin(K, [3.2, 2.0]);
  }
  // etapa 3: el galpón del mercado público al fondo (pilares encalados, techo de teja, platibanda con el nombre) y los puestos delante
  const W = 3.0, D = 1.0, gx = 0, gz = -0.9, hP = 0.6;
  B(s, K, W + 0.1, 0.05, D + 0.1, AN.calS, gx, 0.025, gz, 0.0012);
  for (let i = 0; i <= 5; i++) for (const sz of [-1, 1]) B(s, K, 0.08, hP, 0.08, AN.cal, gx - W / 2 + 0.1 + i * (W - 0.2) / 5, 0.05 + hP / 2, gz + sz * (D / 2 - 0.08), 0.0015);
  B(s, K, W + 0.12, 0.05, D + 0.12, AN.calD, gx, hP + 0.075, gz, 0.0015);
  const t = techoTeja(K, W + 0.1, D + 0.2, 0.42); t.position.set(gx, hP + 0.1, gz); s.add(t);
  B(s, K, W + 0.12, 0.24, 0.07, AN.cal, gx, hP + 0.22, gz + D / 2 + 0.06, 0.002); B(s, K, W + 0.16, 0.04, 0.1, AN.ocre, gx, hP + 0.09, gz + D / 2 + 0.06, 0.0012);
  const l = letrero(K, 'MERCADO', 1.1, 0.21, { fondo: AN.cal, tinta: AN.oxidoD }); l.position.set(gx, hP + 0.22, gz + D / 2 + 0.105); s.add(l);
  for (let i = 0; i < 4; i++) { const sk = K.malla(K.esfera(0.075, 0.55), ['#e9e2cf', '#d8c9a0'][i % 2], O(0.001)); sk.scale.set(1.2, 0.6, 0.9); sk.position.set(-1.0 + i * 0.28, 0.12, gz); s.add(sk); }
  puesto(-1.0, 0.4, 0.05, T[0]); puesto(0.05, 0.45, 0.0, T[1], { mercancia: 1 }); puesto(1.1, 0.4, -0.05, T[2], { mercancia: 2 }); puesto(-0.45, 1.5, Math.PI, T[3], { mercancia: 3 }); puesto(0.65, 1.5, Math.PI, T[0]);
  P(K, vivos, 'campesina', -1.0, 0.95, 0.1, { semilla: 75, pose: 'quieto' }); P(K, vivos, 'senor', 0.05, 0.95, 0.0, { semilla: 76, pose: 'narrar' }); P(K, vivos, 'lavandera', 0.9, 0.95, 0.3, { semilla: 77, pose: 'quieto', lleva: 'trouxa' }); P(K, vivos, 'vaquero', -1.45, 1.05, 0.8, { semilla: 78, pose: 'quieto' });
  return fin(K, [W + 0.3, 3.1]);
}

/* ---------- la caatinga suelta de la hoja ---------- */
function caatinga(K, sitios, { semilla = 1 } = {}) {
  const g = new THREE.Group(), mat = [];
  sitios.forEach(([t, x, z, s = 1], i) => {
    const f = { m: mandacaru, x: xiquexique, j: juazeiro, a: algaroba, c: carnauba }[t];
    if (f) { const p = f(K, s, semilla + i); p.position.set(x, 0, z); g.add(p); } else if (t === 'l') g.add(lajedo(K, x, z, { s, semilla: semilla + i })); else mat.push([x, z, s]);
  });
  if (mat.length) g.add(matorral(K, mat, { semilla }));
  return g;
}

/* ---------- las tres tarjetas ---------- */
const fmt = n => n.toFixed(1).replace('.', ',');
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const tam = o => { const v = new THREE.Vector3(); new THREE.Box3().setFromObject(o.children[0]).getSize(v); return `${fmt(v.x)} × ${fmt(v.z)} × ${fmt(v.y)}`; };
  const grupo = (piezas, W, D, { cx = 0, cz = 0, semilla = 1, plantas = [], tipo = 'tierra' } = {}) => {
    const g = new THREE.Group(), ed = new THREE.Group(), ex = new THREE.Group();
    piezas.forEach(([p, x, z, ry = 0]) => { p.position.set(x, 0, z); p.rotation.y = ry; ed.add(p); });
    ex.add(suelo(K, W, D, cx, cz, { semilla, matas: 0.45, tipo, libre: (x, z) => !piezas.some(([p, px, pz]) => Math.abs(x - px) < p.userData.base[0] / 2 + 0.1 && z > pz - 0.6 && z < pz + p.userData.base[1]) }));
    ex.add(caatinga(K, plantas, { semilla: semilla + 3 }));
    fundir(K, ex, 0.005); g.add(ed, ex);
    return { g, ed };
  };
  const E3 = { etapa: 3 };
  // A: los saberes 1, 2 y 3 en su etapa final, más la feria
  const a = [escuela(K, E3), casaPalabras(K, E3), casaFichas(K, E3), feria(K, E3)];
  const A = grupo([[a[0], -2.4, -1.8], [a[1], 2.1, -1.8], [a[2], -2.3, 1.4], [a[3], 2.7, 1.4]], 9.8, 6.4, { cx: 0.1, cz: -0.1, semilla: 2,
    plantas: [['m', -5.0, 2.9, 0.9], ['x', 5.0, 0.1, 0.8], ['c', -5.0, -2.4, 1.0], ['m', 5.0, -2.9, 0.9], ['l', 0.2, 3.1, 0.7], ['j', 4.8, 3.0, 0.85]] });
  // B: los saberes 4, 5 y 6 en su etapa final, más la cárcel
  const b = [salaCirculo(K, E3), teleaula(K, E3), plazaHora40(K, E3), carcel(K, E3)];
  const Bb = grupo([[b[0], -2.3, -2.0], [b[1], 2.6, -2.0], [b[2], -2.2, 1.8], [b[3], 1.9, 1.5]], 9.8, 6.8, { cx: 0.1, cz: -0.1, semilla: 4,
    plantas: [['m', -5.0, 3.2, 0.9], ['x', 5.2, 0.0, 0.8], ['c', -5.1, -0.3, 1.0], ['m', 4.9, -3.1, 0.9], ['j', 0.3, -3.2, 0.85], ['l', -5.0, 2.2, 0.7]] });
  // C: la escuela en sus tres etapas
  const c = [escuela(K, { etapa: 1 }), escuela(K, { etapa: 2 }), escuela(K, { etapa: 3 })];
  const C = grupo([[c[0], -3.6, 0.0], [c[1], -0.4, 0.0], [c[2], 3.3, 0.0]], 10.4, 3.0, { cx: -0.1, cz: 0.3, semilla: 6,
    plantas: [['m', -5.0, 1.3, 0.9], ['x', 5.3, 1.2, 0.8], ['c', 5.5, -1.0, 0.9]] });

  const nA = a.map(tri), nB = b.map(tri), nC = c.map(tri);
  window.__angicos = Object.assign(window.__angicos || {}, { saberes: { A: nA, B: nB, C: nC } });
  const k = ns => Math.round(ns.reduce((x, y) => x + y, 0) / 1000) + ' k';
  return [
    { g: A.g, pieza: A.ed, anim: vivo(A.g), luz: LUCES.atardecer,
      nombre: 'La escuela, las palabras, las fichas y la feria',
      texto: `Los saberes 1, 2 y 3 en su etapa final, en la escala del kit (se mezclan con las casas de comun.js: el muro mide 0,6 y la gente 0,9). Atrás a la izquierda, la ESCUELA (saber 1, la campaña de 1947): el grupo escolar de fachada amarilla con el frontón y el letrero «ESCOLA», el ala de la clase nocturna con la luz encendida y el mástil (${tam(a[0])}). Atrás a la derecha, la CASA DE LAS PALABRAS (saber 2): la casa celeste, la ramada con la mesa de las tiras y el tablero de las ~400 palabras que sube sobre el tejado (${tam(a[1])}). Adelante, la CASA DE LAS FICHAS (saber 3): la casa rosa, el lienzo largo con la serie de cuatro dibujos (el pozo, la casa, la vasija, el cazador), el proyector, la mesa del barro y el círculo de pie (${tam(a[2])}). Y la FERIA del sábado, donde nacen las palabras que hablan del precio: el galpón del mercado con su letrero y los puestos de toldo rayado (${tam(a[3])}).`,
      nota: 'Firme: en Angicos hubo grupo escolar, correo y estación (fotos históricas en el libro de la ALRN; no se hallaron las formas); el levantamiento de diciembre de 1962 y las fichas de enero de 1963 (docs/era13-plan.md). Estimado: la forma de todos los edificios, los letreros («ESCOLA», «MERCADO»), la feria y el mercado (no se confirmó que Angicos los tuviera en 1963), el color de las fachadas. Licencia: los dibujos de Francisco Brennand eran del Programa Nacional (1963-64), no de Angicos; el juego dibuja fichas «a la manera de». ' + `Triángulos: ${k(nA)}.`,
      motor: 'En el juego: cada pieza es un saber y crece por etapas cambiando la silueta (la platibanda, el tablero que sube, el lienzo que se alarga). Rasgo que se lee desde la cámara: el letrero, el tablero de tiras, el lienzo, el toldo rayado.' },
    { g: Bb.g, pieza: Bb.ed, anim: vivo(Bb.g), luz: LUCES.atardecer,
      nombre: 'El círculo, la teleaula, la plaza y la cárcel',
      texto: `Los saberes 4, 5 y 6 en su etapa final. Atrás a la izquierda, la SALA DEL CÍRCULO (saber 4): tres casas verde-agua con las ventanas encendidas alrededor del patio, los bancos, la pizarra de las familias, el proyector y la sábana, con el farol en su poste (${tam(b[0])}). Atrás a la derecha, la TELEAULA (saber 5, la herencia del otro camino): la casa con la máquina de enseñar y el cuaderno de pasos sobre la mesa, los cubículos... y, en lo alto, la ANTENA de televisión, con el receptor frente a los bancos y la caja de fichas por familia (${tam(b[1])}). Adelante, la PLAZA de la hora 40 (saber 6): el coreto de hierro de techo cónico verde, los banderines de papel, la mesa donde cada uno firma y el pueblo de pie (${tam(b[2])}). Y la CÁRCEL PÚBLICA con sus rejas, donde el círculo se sienta detrás de la reja con su coordinador (${tam(b[3])}).`,
      nota: `Firme: un círculo funcionó en la cárcel pública, coordinado por Marcos Guerra (Guerra, 2013); el cierre fue el 2-IV-1963. Estimado: la forma de todo; el coreto (no se confirmó que la plaza lo tuviera ni dónde se hizo la hora 40); el modelo de la máquina (la de Skinner, 1954; imagen de museo, no de Brasil). Licencia: la antena y el receptor son la herencia de la Telesecundaria (México, 1968; Angicos no tuvo tele en 1963) y la máquina de Skinner nunca estuvo en Angicos; el plan las trae como «herencias». La luz es la del atardecer (para que se distingan las siluetas): los círculos se encienden de noche y las ventanas ya están encendidas. Triángulos: ${k(nB)}.`,
      motor: 'En el juego: la sala del círculo se enciende ventana por ventana con cada círculo; la teleaula abre «ejercitar»; la plaza es el estrado de la hora 40 y se arma al cerrar la época. El rasgo de lejos: las ventanas encendidas, la antena, el coreto, las rejas.' },
    { g: C.g, pieza: C.ed, anim: vivo(C.g), luz: LUCES.atardecer, reco: true,
      nombre: 'Una misma pieza en sus tres etapas: la escuela',
      texto: `La escuela del saber 1 (la campaña y la cartilla, 1947) en sus tres etapas, de izquierda a derecha. 1: la escuela aislada de una sola sala, de muro amarillo y teja a dos aguas, con el banco largo bajo el alero y la cartilla abierta (${tam(c[0])}). 2: ampliada, con platibanda, el letrero «ESCOLA» y el mástil con su bandera (${tam(c[1])}). 3: el grupo escolar, con el frontón central y el pináculo, el ala de la clase nocturna con las ventanas encendidas y el farol en su poste (${tam(c[2])}). Cada etapa cambia la silueta: la casa de teja, la casa con platibanda y la fachada con frontón y ala.`,
      nota: `Estimado: la forma (un grupo escolar del sertón hacia 1963: fachada plana, platibanda y frontón; no se hallaron fotos del de Angicos, que el libro de la ALRN lista como «Grupo Escolar Cadete») y el letrero. Firme: la campaña de 1947 y su cartilla (Paiva, 1973; por verificar edición). Triángulos por etapa: ${nC.map(n => Math.round(n / 1000) + ' k').join(' · ')}.`,
      motor: 'En el juego: la escuela cambia de silueta en cada etapa del saber 1; la misma mecánica vale para las otras siete piezas (el tablero que sube, el lienzo que se alarga, la antena que crece).' },
  ];
}
