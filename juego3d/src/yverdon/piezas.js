/* ============================================================
   yverdon/piezas
   Los seis saberes de Yverdon hacia 1810 en 3D (Época 17, docs/era17-plan.md), cada uno con sus etapas (la máxima del
   proyecto: subir de nivel se VE, con piezas nuevas y no con brillos; cada etapa cambia al menos el 8 % de la silueta, lo
   mide la hoja juego3d/bocetos/yverdon-etapas.html): el Emilio de Rousseau (99, la herencia), la lección delante de la
   puerta del castillo (100, el gesto), el paseo por el camino de la colina (101), el ABC de la intuición (102), el
   instituto de niñas (103, lo de afuera: la puerta y el jardín, el edificio es del valle) y el seminario de maestros (104).
   Se arman a la escala del juego (una persona mide 0,9): lo de adentro, a la medida de su gente (una mesa 0,4, un
   caballete 1,0), con los colores y los materiales de la hoja de bocetos (comun.js: la molasa, la cal, la madera, el
   mimbre) y las cosas que de verdad había: las tablas de las unidades y de las líneas del ABC (Krüsi y Pestalozzi, 1803),
   el relieve de arcilla del valle (el Leitfaden de geografía, 1812), el águila de la posada del Aigle royal, la carreta
   con que los maestros salían a fundar sus escuelas.
   EL ACUERDO CON LA ÉPOCA (epoca17.js): cada pieza va DETRÁS de su gente y le deja libre el arco de adelante (+x +z); lo de
   cada pieza se reparte a lo largo de la diagonal de la pantalla (x − z) para no tapar a nadie. La lección del castillo y
   el instituto de niñas se pegan a una pared (la puerta del castillo, el frente del logis), así que se reparten a lo
   largo de ella y no van más allá de la pared. SITIOS dice dónde se para cada maestro y dónde van los personajes.
   Más la gente de la época: los maestros, los niños y las niñas, los vecinos, y Pestalozzi, Kasthofer, Rousseau,
   Fröbel, Owen y los maestros de Prusia. Cada uno es un objeto que se pasa a persona(K, x, z, giro, op) de comun.js: su
   `tipo` (caballero, visitante, maestro, oficial, dama, nino, nina, campesino) y su `vestir` (sombrero, corbata, cuello…).
   ============================================================ */
import * as THREE from 'three';
import { pieza } from '../piezas.js';
import { YV, pon, caja as cajaC, textura, r2, O, h3, carro, arbol, matTablas, matMolasa } from './comun.js';
import { matTex, lamina } from '../agora/monumentos.js';

const ST = { sinTinta: true };
const cj = (K, w, h, d, color, o = O(0.002)) => cajaC(K, r2(w), r2(h), r2(d), color, o);
const cil = (K, rt, rb, h, n, color, o = O(0.002)) => K.malla(K.cilindro(r2(rt), r2(rb), r2(h), n), color, o);
const esf = (K, r, color, o = O(0.002), q = 0.5) => K.malla(K.esfera(r2(r), q), color, o);
const cono = (K, r, h, n, color, o = O(0.002)) => K.malla(K.cono(r2(r), r2(h), n), color, o);
const ub = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); if (rx || ry || rz) m.rotation.set(rx, ry, rz); return m; };
const R = Math.PI / 4;   // mira a +x +z, hacia la cámara
/* (s, d): s = x + z (la profundidad: negativo es DETRÁS), d = x − z (a lo largo de la pantalla) → x, z */
const sd = (s, d) => ({ x: (s + d) / 2, z: (s - d) / 2 });
const en = (P, obj, x, z, ry = R, h = 0) => { obj.position.set(x, h, z); obj.rotation.y = ry; P.obj.add(obj); return obj; };
const ensd = (P, obj, s, d, ry = R, h = 0) => { const q = sd(s, d); return en(P, obj, q.x, q.z, ry, h); };
const grupo = () => new THREE.Group();
const cartel = (K, clave, w, h, pinta, ancho, alto) => lamina(K, matTex(K, clave, textura(clave, w, h, pinta)), ancho, alto);

/* LAS ANCLAS: de juego/src/09m-yverdon.js (líneas 43-48): el Emilio en una casa de la villa (EMILIO_YV), el castillo
   delante de su puerta (ANCLA_CASTILLO_YV), el paseo al pie del camino de la colina (PASEO_YV), el ABC al pie del
   castillo del lado del lago (ABC_YV), el instituto de niñas delante del logis (NINAS_YV) y el seminario junto a la orilla
   (SEMINARIO_YV) */
export const ANCLAS = {
  emilio: { x: 3.65, y: 10.6 }, castillo: { x: 8.05, y: 6.35 }, paseo: { x: 15.0, y: 10.8 },
  abc: { x: 6.0, y: 9.75 }, ninas: { x: 12.76, y: 5.55 }, seminario: { x: 10.0, y: 13.55 },
};
const A = ANCLAS;
/* de 09m-yverdon.js: la cesta junto a la puerta (CESTA_YV), la puerta del oeste (PUERTA_YV), Rousseau (ESPERA/LUGAR_ROUSSEAU_YV), la torre (TORRE_YV) */
const CESTA = { x: 8.7, y: 6.4 }, PUERTA = { x: 7.55, y: 6.05 }, ESPERA_ROUSSEAU = { x: 14.6, y: 10.7 }, LUGAR_ROUSSEAU = { x: 16.2, y: 11.7 }, TORRE = { x: 3.6, y: 4.6 };

/* ---------- las texturas pintadas (una vez, compartidas) ---------- */
const PAPEL = '#efe5c9', TINTA = '#3a2a20', PIZARRA = '#2f3a36', TIZA = '#ece8da';
/* la tabla de las líneas del ABC de la intuición: horizontales, verticales, oblicuas, ángulos y cuadrados (Krüsi, 1803) */
const pLineas = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.strokeStyle = TINTA; g.lineWidth = 2.4; g.lineCap = 'round';
  const L = (a, b, c, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  for (let i = 0; i < 4; i++) L(14, 18 + i * 12, 14 + 22 + i * 7, 18 + i * 12);                 // horizontales, cada vez más largas
  for (let i = 0; i < 4; i++) L(84 + i * 10, 14, 84 + i * 10, 14 + 22 + i * 7);                // verticales
  for (let i = 0; i < 3; i++) { L(14 + i * 14, 84, 14 + i * 14 + 18, 84 + 18 + i * 4); L(88 + i * 14, 104, 88 + i * 14 + 18, 84 - i * 4); }   // oblicuas
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = 14 + c * 36, y = 130 + r * 44; g.strokeRect(x, y, 26, 30); if (r) { L(x, y, x + 26, y + 30); } else { L(x, y + 15, x + 26, y + 15); } }   // cuadrados y sus partes
  g.beginPath(); g.arc(70, 238, 18, 0, 7); g.stroke(); L(52, 238, 88, 238);                     // el círculo
  g.strokeRect(2, 2, w - 4, h - 4);
};
/* la tabla de las unidades: la primera fila una raya, la segunda dos, y así hasta diez, en grupos */
const pUnidades = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.strokeStyle = TINTA; g.lineWidth = 2.6; g.lineCap = 'round';
  for (let k = 1; k <= 10; k++) { const y = 10 + (k - 1) * (h - 20) / 10; for (let i = 0; i < k; i++) { const x = 12 + i * 11 + Math.floor(i / 5) * 6; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x, y + 14); g.stroke(); } g.lineWidth = 1; g.beginPath(); g.moveTo(8, y + 19); g.lineTo(w - 8, y + 19); g.stroke(); g.lineWidth = 2.6; }
  g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
};
/* la tabla de las fracciones: una fila de rectángulos iguales divididos en 1, 2, 3 … partes, con las partes sombreadas */
const pFracciones = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.strokeStyle = TINTA; g.lineWidth = 2;
  for (let k = 1; k <= 8; k++) { const y = 8 + (k - 1) * (h - 16) / 8, ph = (h - 16) / 8 - 6; g.strokeRect(10, y, w - 20, ph); for (let i = 1; i < k; i++) { g.beginPath(); g.moveTo(10 + i * (w - 20) / k, y); g.lineTo(10 + i * (w - 20) / k, y + ph); g.stroke(); } g.fillStyle = 'rgba(168,71,59,.38)'; g.fillRect(10, y, (w - 20) / k * Math.max(1, Math.ceil(k / 2)), ph); }
  g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
};
/* la pizarra con tiza: rayitas, un círculo, una hoja con sus nervios y la suma de la lección */
const pPizarra = (g, w, h) => {
  g.fillStyle = PIZARRA; g.fillRect(0, 0, w, h); g.strokeStyle = TIZA; g.fillStyle = TIZA; g.lineWidth = 2.4; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(14 + i * 8, 14); g.lineTo(14 + i * 8, 34); g.stroke(); }
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(54 + i * 8, 14); g.lineTo(54 + i * 8, 34); g.stroke(); }
  g.fillRect(100, 22, 14, 3); g.fillRect(106, 16, 3, 14); g.fillRect(124, 18, 14, 3); g.fillRect(124, 27, 14, 3);
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(150 + i * 8, 14); g.lineTo(150 + i * 8, 34); g.stroke(); }
  g.beginPath(); g.arc(40, 80, 22, 0, 7); g.stroke();                                                  // un círculo
  g.beginPath(); g.moveTo(96, 100); g.quadraticCurveTo(120, 50, 150, 100); g.quadraticCurveTo(120, 90, 96, 100); g.stroke();   // la hoja
  g.beginPath(); g.moveTo(98, 99); g.lineTo(148, 99); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(112 + i * 9, 97); g.lineTo(118 + i * 9, 80 - i * 3); g.stroke(); }
  g.strokeRect(24, 120, 36, 36); g.beginPath(); g.moveTo(24, 138); g.lineTo(60, 138); g.stroke(); g.beginPath(); g.moveTo(42, 120); g.lineTo(42, 156); g.stroke();
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(110 + i * 14, 140, 4, 0, 7); g.fill(); }
};
/* el águila real de la posada (le Logis de l'Aigle royal): el escudo de madera con su águila oscura y las alas abiertas */
const pAguila = (g, w, h) => {
  g.fillStyle = '#d9b865'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3a1e'; g.lineWidth = 5; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#2d2420'; g.beginPath();
  g.moveTo(w / 2, h * 0.2); g.lineTo(w / 2 + 6, h * 0.3); g.lineTo(w / 2 + 12, h * 0.26); g.lineTo(w / 2 + 9, h * 0.34);            // la cabeza y el pico
  g.quadraticCurveTo(w * 0.86, h * 0.26, w * 0.92, h * 0.5); g.quadraticCurveTo(w * 0.7, h * 0.46, w * 0.62, h * 0.6);             // el ala derecha
  g.lineTo(w * 0.6, h * 0.82); g.lineTo(w * 0.5, h * 0.74); g.lineTo(w * 0.4, h * 0.82); g.lineTo(w * 0.38, h * 0.6);                // la cola y las patas
  g.quadraticCurveTo(w * 0.3, h * 0.46, w * 0.08, h * 0.5); g.quadraticCurveTo(w * 0.14, h * 0.26, w / 2 - 9, h * 0.34); g.closePath(); g.fill();
  g.fillStyle = '#d9b865'; g.beginPath(); g.arc(w / 2 + 3, h * 0.27, 2.2, 0, 7); g.fill();
};
/* el mapa del valle (el paseo): el lago, el río, la colina con su camino y los castaños */
const pMapa = (g, w, h) => {
  g.fillStyle = '#e9dfbf'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#9cc4d6'; g.beginPath(); g.moveTo(0, h * 0.72); g.quadraticCurveTo(w * 0.4, h * 0.6, w * 0.7, h * 0.7); g.quadraticCurveTo(w * 0.85, h * 0.78, w, h * 0.74); g.lineTo(w, h); g.lineTo(0, h); g.fill();   // el lago
  g.strokeStyle = '#7fb0c8'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.2, h * 0.64); g.quadraticCurveTo(w * 0.3, h * 0.4, w * 0.22, h * 0.1); g.stroke();   // el río
  g.fillStyle = '#c3d08f'; g.beginPath(); g.ellipse(w * 0.7, h * 0.36, w * 0.2, h * 0.22, 0, 0, 7); g.fill(); g.fillStyle = '#a9ba78'; g.beginPath(); g.ellipse(w * 0.72, h * 0.32, w * 0.1, h * 0.12, 0, 0, 7); g.fill();   // la colina
  g.strokeStyle = '#8a6a4a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(w * 0.34, h * 0.66); g.quadraticCurveTo(w * 0.5, h * 0.5, w * 0.68, h * 0.4); g.stroke(); g.setLineDash([]);   // el camino
  g.fillStyle = '#4f7a3f'; [[0.62, 0.3], [0.7, 0.26], [0.76, 0.34], [0.66, 0.42]].forEach(([x, y]) => { g.beginPath(); g.arc(w * x, h * y, 5, 0, 7); g.fill(); });
  g.fillStyle = '#9e5b3d'; g.fillRect(w * 0.3, h * 0.68, 9, 7);                                          // el castillo, un punto
  g.strokeStyle = TINTA; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
};

/* ---------- los muebles y las cosas, a la medida de la gente ---------- */
function mesa(K, W, D, alto = 0.4, { tapa = YV.maderaL, pata = YV.madera, mantel = null } = {}) {
  const g = grupo();
  pon(g, cj(K, W, 0.03, D, tapa), 0, alto - 0.015, 0);
  if (mantel) pon(g, cj(K, W + 0.03, 0.012, D + 0.03, mantel, O(0.0015)), 0, alto + 0.005, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, cj(K, 0.032, alto - 0.03, 0.032, pata, O(0.0015)), a * (W / 2 - 0.04), (alto - 0.03) / 2, b * (D / 2 - 0.04)));
  return g;
}
function banco(K, Lb = 0.6, alto = 0.2, D = 0.13, { tapa = YV.maderaL, pata = YV.madera } = {}) {
  const g = grupo();
  pon(g, cj(K, Lb, 0.03, D, tapa), 0, alto - 0.015, 0);
  [-1, 1].forEach(l => pon(g, cj(K, 0.03, alto - 0.03, D - 0.02, pata, O(0.0015)), l * (Lb / 2 - 0.06), (alto - 0.03) / 2, 0));
  return g;
}
function bancoPiedra(K, Lb = 0.7, alto = 0.2) {
  const g = grupo();
  pon(g, K.malla(K.caja(r2(Lb), 0.04, 0.14), matMolasa(K, Lb, 0.04), O(0.002)), 0, alto - 0.02, 0);
  [-1, 1].forEach(l => pon(g, K.malla(K.caja(0.07, r2(alto - 0.04), 0.12), matMolasa(K, 0.07, alto), O(0.002)), l * (Lb / 2 - 0.07), (alto - 0.04) / 2, 0));
  return g;
}
function taburete(K, alto = 0.22) {
  const g = grupo();
  pon(g, cil(K, 0.075, 0.075, 0.025, 10, YV.maderaL), 0, alto - 0.012, 0);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, p = cj(K, 0.022, alto, 0.022, YV.madera, O(0.0015)); p.position.set(Math.sin(a) * 0.05, alto / 2 - 0.01, Math.cos(a) * 0.05); p.rotation.set(Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15); g.add(p); }
  return g;
}
/* el tomo: tapas de cuero, el canto de las hojas */
function tomo(K, w = 0.07, d = 0.1, e = 0.026, tapa = '#7a4a2e') {
  const g = grupo();
  pon(g, cj(K, w, e, d, PAPEL, O(0.0012)), 0, e / 2, 0);
  pon(g, cj(K, w + 0.006, 0.006, d + 0.006, tapa, O(0.0012)), 0, 0.003, 0); pon(g, cj(K, w + 0.006, 0.006, d + 0.006, tapa, O(0.0012)), 0, e - 0.003, 0);
  pon(g, cj(K, 0.007, e, d + 0.006, tapa, O(0.0012)), -w / 2, e / 2, 0);
  return g;
}
const TAPAS = ['#7a4a2e', '#8a3a2e', '#5a4a3a', '#46607a', '#6a5a2e'];
function librosPila(K, n, sem = 1) {
  const g = grupo(); let y = 0;
  for (let i = 0; i < n; i++) { const e = 0.024 + h3(sem, i) * 0.012, t = tomo(K, 0.07 + h3(i, sem) * 0.015, 0.1, e, TAPAS[(i + sem) % 5]); t.position.y = y; t.rotation.y = (h3(i, sem, 3) - 0.5) * 0.35; g.add(t); y += e + 0.004; }
  return g;
}
/* el libro abierto, con sus dos páginas */
function libroAbierto(K, esc = 1) {
  const g = grupo();
  pon(g, cj(K, 0.2 * esc, 0.012, 0.14 * esc, '#7a4a2e', O(0.0012)), 0, 0.006, 0);
  [-1, 1].forEach(l => { const p = pon(g, cj(K, 0.092 * esc, 0.014, 0.13 * esc, PAPEL, O(0.001)), l * 0.048 * esc, 0.017, 0); p.rotation.z = -l * 0.07; });
  return g;
}
/* los lomos de una hilera de libros de pie en un estante */
function lomos(K, w, alto, n, sem = 1) {
  const g = grupo(); let x = -w / 2; const e = w / n;
  for (let i = 0; i < n; i++) { const a = alto * (0.7 + h3(sem, i) * 0.3), ee = e * (0.7 + h3(i, sem, 5) * 0.3); pon(g, cj(K, ee, a, 0.11, TAPAS[(i + sem) % 5], O(0.0012)), x + ee / 2, a / 2, 0); x += e; }
  return g;
}
/* la cesta de mimbre con sus asas */
function cesta(K, r = 0.11, h = 0.1) {
  const g = grupo();
  pon(g, cil(K, r, r * 0.76, h, 12, '#b8894e'), 0, h / 2, 0);
  pon(g, K.malla(K.toro(r2(r), 0.012, Math.PI * 2, 0.6), '#9a6f3a', O(0.0012)), 0, h, 0).rotation.x = Math.PI / 2;
  const asa = pon(g, K.malla(K.toro(r2(r * 0.95), 0.011, Math.PI, 0.6), '#9a6f3a', O(0.0012)), 0, h, 0); asa.rotation.set(0, Math.PI / 2, 0);
  return g;
}
/* las cosas del paseo, las que van en la cesta (las COSAS_YV del motor): castañas con erizo, hoja de plátano, piedras, caracol, pluma */
function cosasDelPaseo(K) {
  const g = grupo();
  [[-0.04, 0.02], [0.0, -0.03], [0.04, 0.03], [0.02, 0.06], [-0.05, -0.04]].forEach(([x, z], i) => pon(g, esf(K, 0.021, i % 2 ? '#7a4a24' : '#5f3a1c', O(0.0012), 0.45), x, 0.092 + (i === 4 ? 0.01 : 0), z));   // las castañas
  pon(g, esf(K, 0.03, '#b6c47a', O(0.0012), 0.4), 0.0, 0.1, 0.0).scale.set(1, 0.7, 1);                 // el erizo
  const hoja = pon(g, cj(K, 0.11, 0.004, 0.09, '#6e9a3f', O(0.001)), 0.02, 0.118, 0.01, 0.5); hoja.rotation.set(0.15, 0.5, 0.1);   // la hoja de plátano
  const hoja2 = pon(g, cj(K, 0.05, 0.004, 0.09, '#7fae48', O(0.001)), -0.05, 0.123, 0.0); hoja2.rotation.set(0.1, -0.3, -0.15);
  return g;
}
/* una piedra lisa de la orilla, un caracol, una pluma: sueltos sobre una mesa */
function piedras(K) {
  const g = grupo();
  [[0.0, 0.0, 0.03], [0.06, 0.02, 0.022], [-0.05, 0.03, 0.018]].forEach(([x, z, r], i) => { const p = pon(g, K.malla(K.roca(r2(r), i + 3), i % 2 ? '#cfcdc2' : '#aeb196', O(0.0015)), x, r * 0.55, z); p.scale.set(1.3, 0.7, 1); });
  return g;
}
function caracol(K) {
  const g = grupo();
  pon(g, esf(K, 0.024, '#c9a06a', O(0.0012), 0.5), 0, 0.022, 0).scale.set(1, 0.9, 1);
  const e = pon(g, K.malla(K.toro(0.014, 0.006, Math.PI * 1.5, 0.5), '#8a6238', ST), 0.0, 0.03, 0.024); e.rotation.x = 0;
  return g;
}
function pluma(K) {
  const g = grupo();
  const e = pon(g, cj(K, 0.002, 0.002, 0.15, '#efe9da', ST), 0, 0.005, 0);
  const b = pon(g, esf(K, 0.04, '#efe9da', ST, 0.4), 0, 0.006, -0.01); b.scale.set(0.5, 0.06, 1.7);
  return g;
}
/* el caballete de pie con una cara dibujada (la lámina: un cartel); alto de la tabla h, ancho w; y0 donde empieza */
function caballete(K, mat, w, h, y0 = 0.3, { e = 0.022, marco = YV.madera } = {}) {
  const g = grupo(), H = y0 + h + 0.08;
  [-1, 1].forEach(l => { const p = cj(K, 0.028, H, 0.028, marco, O(0.0015)); p.position.set(l * w * 0.4, H / 2, 0.02); p.rotation.z = -l * 0.06; g.add(p); });
  const p3 = cj(K, 0.026, H * 0.95, 0.026, YV.maderaD, O(0.0015)); p3.position.set(0, H * 0.46, -0.16); p3.rotation.x = -0.34; g.add(p3);
  pon(g, cj(K, w * 1.06, 0.03, 0.06, YV.maderaL, O(0.0015)), 0, y0 - 0.015, 0.04);
  const t = grupo(); t.position.set(0, y0, 0.03); t.rotation.x = -0.08; g.add(t);
  pon(t, cj(K, w, h, e, YV.maderaD, O(0.0015)), 0, h / 2, 0);
  const cara = lamina(K, mat, w - 0.014, h - 0.014); cara.position.set(0, h / 2, e / 2 + 0.002); t.add(cara);
  pon(t, cj(K, 0.03, 0.03, 0.05, YV.maderaD, O(0.001)), 0, h + 0.015, 0.01);
  return g;
}
/* el tablero de pared: la cara sobre dos postes bajos (para las tablas grandes) */
function tablero(K, mat, w, h, y0 = 0.1) {
  const g = grupo();
  [-1, 1].forEach(l => pon(g, cj(K, 0.04, y0 + h + 0.04, 0.04, YV.maderaD, O(0.0015)), l * (w / 2 + 0.01), (y0 + h + 0.04) / 2, 0));
  pon(g, cj(K, w + 0.04, h + 0.04, 0.025, YV.madera, O(0.0015)), 0, y0 + h / 2, 0);
  const cara = lamina(K, mat, w, h); cara.position.set(0, y0 + h / 2, 0.0135); g.add(cara);
  return g;
}
/* una maceta de boj o de flores */
function maceta(K, s = 1, flores = false) {
  const g = grupo();
  pon(g, cil(K, 0.07 * s, 0.05 * s, 0.1 * s, 9, '#b8613f'), 0, 0.05 * s, 0);
  if (!flores) { pon(g, esf(K, 0.1 * s, YV.verdeD, O(0.0025), 0.6), 0, 0.17 * s, 0); pon(g, esf(K, 0.07 * s, YV.verde, O(0.002), 0.6), 0.03 * s, 0.24 * s, 0.02 * s); }
  else [[-0.03, 0.14, 0], [0.04, 0.16, 0.02], [0, 0.18, -0.04], [0.02, 0.12, 0.04]].forEach(([x, y, z], i) => { pon(g, esf(K, 0.032 * s, ['#e8c04a', '#d9a3c4', '#f3eed8', '#d96a5a'][i], O(0.0012), 0.4), x * s, y * s + 0.04 * s, z * s); pon(g, cj(K, 0.006, 0.07, 0.006, YV.verdeD, ST), x * s, y * s * 0.7, z * s); });
  return g;
}
/* una llama quieta de cono (la hoguera de los libros, la vela) */
function llama(K, s = 1) {
  const g = grupo();
  [[0.1, 0.3, '#e86a2e', 0, 0], [0.075, 0.24, '#f6a23c', 0.04, 0.02], [0.06, 0.18, '#f6a23c', -0.04, -0.02], [0.04, 0.12, '#f8dc8c', 0, 0.01]].forEach(([r, h, c, x, z]) => {
    const m = K.malla(K.cono(r2(r * s), r2(h * s), 7), c, { emissive: c, emissiveIntensity: 0.8, sombra: false, sinTinta: true }); m.position.set(x * s, h * s / 2, z * s); g.add(m); });
  return g;
}
const escala = (obj, s) => { const g = grupo(); g.add(obj); g.scale.setScalar(s); return g; };

/* ============================================================
   99 · EL EMILIO (1762): la herencia. Un rincón de la villa con un banco bajo un tilo y un tomo abierto; la mesa con los
   cuatro tomos del Émile (Amsterdam, 1762); el diario en que Pestalozzi anotó cómo crió a su hijo con el Émile en la mano (1774), con la sillita del niño y su peonza; y, al
   final, la biblioteca de todos los maestros que llegaron a Yverdon con el libro en la mano, con el banco de carpintero
   de Émile (el único oficio que Rousseau le deja aprender).
   ============================================================ */
export function emilio(K, n) {
  const P = pieza(A.emilio);
  ensd(P, arbol(K, 'tilo', 1.5, 7), -0.95, 0.05, 0);   // el tilo de la villa
  const b = grupo(); b.add(bancoPiedra(K, 0.62, 0.2)); b.add(ub(libroAbierto(K, 1.0), 0.0, 0.2, 0.0, 0, 0.1)); b.add(ub(tomo(K, 0.07, 0.1, 0.028), 0.2, 0.2, 0.0));
  ensd(P, b, -0.5, 0.15);
  if (n >= 1) {   // la mesa con los cuatro tomos y el tintero
    const m = grupo(); m.add(mesa(K, 0.5, 0.26, 0.38));
    pon(m, librosPila(K, 4, 2), -0.12, 0.38, 0); pon(m, cil(K, 0.026, 0.03, 0.05, 8, '#2f3a4a'), 0.1, 0.405, 0.05);
    const pl = pon(m, cj(K, 0.004, 0.004, 0.14, '#efe9da', ST), 0.1, 0.46, 0.05); pl.rotation.set(0.5, 0.4, 0);
    pon(m, libroAbierto(K, 0.8), 0.1, 0.38, -0.05);
    ensd(P, m, -0.65, -0.75);
    const muro = grupo(); const mu = K.malla(K.caja(1.0, 0.24, 0.1), matMolasa(K, 1.0, 0.24), O(0.003)); pon(muro, mu, 0, 0.12, 0); pon(muro, cj(K, 1.06, 0.03, 0.14, YV.molasaL), 0, 0.255, 0);   // el muro bajo del huerto
    ensd(P, muro, -1.3, -0.1);
  }
  if (n >= 2) {   // el diario de Pestalozzi sobre la crianza de su hijo Jean-Jacques con el Émile en la mano (1774): el escritorio con el cuaderno abierto, la sillita del niño y su juguete
    const h = grupo(); const es = mesa(K, 0.46, 0.26, 0.34, { tapa: YV.alero, pata: YV.maderaD }); h.add(es);
    pon(es, libroAbierto(K, 0.62), -0.05, 0.34, 0.0); pon(es, tomo(K, 0.07, 0.1, 0.028), 0.14, 0.34, 0.07);   // el cuaderno del diario abierto y el Émile al lado
    pon(es, cil(K, 0.022, 0.026, 0.045, 8, '#2f3a4a'), 0.16, 0.365, -0.06); const pl = pon(es, pluma(K), 0.05, 0.352, -0.07); pl.rotation.y = 0.9;   // el tintero y la pluma
    const si = grupo(); pon(si, cj(K, 0.17, 0.02, 0.17, YV.madera), 0, 0.17, 0);   // la sillita del niño, baja, con respaldo
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(si, cj(K, 0.02, 0.17, 0.02, YV.maderaD, ST), a * 0.07, 0.085, b * 0.07));
    pon(si, cj(K, 0.17, 0.2, 0.018, YV.maderaD), 0, 0.28, -0.08); pon(si, cj(K, 0.15, 0.03, 0.02, YV.madera), 0, 0.4, -0.08);
    pon(h, si, 0.52, 0.02, 0).rotation.y = -2.5;
    const pe = pon(h, K.malla(K.cono(0.045, 0.09, 10), '#b8613f', O(0.0015)), 0.34, 0.09, 0.3); pe.rotation.x = Math.PI;   // la peonza del niño en el suelo, con su cinta y su espiga
    pon(h, cil(K, 0.012, 0.012, 0.05, 6, YV.maderaD), 0.34, 0.16, 0.3);
    pon(h, esf(K, 0.04, '#d9a441', O(0.0015), 0.6), 0.62, 0.04, 0.34);                                   // la pelota
    ensd(P, h, -0.75, 0.85);
  }
  if (n >= 3) {   // la biblioteca de los maestros y el banco de carpintero de Émile
    const e = grupo(); pon(e, cj(K, 0.8, 0.04, 0.2, YV.madera), 0, 0.02, 0);
    [-1, 1].forEach(l => pon(e, cj(K, 0.03, 1.1, 0.2, YV.maderaD), l * 0.4, 0.55, 0)); pon(e, cj(K, 0.84, 0.04, 0.22, YV.maderaD), 0, 1.12, 0); pon(e, cj(K, 0.78, 1.08, 0.015, YV.maderaD, O(0.001)), 0, 0.56, -0.1);
    [0.04, 0.32, 0.6, 0.88].forEach((y, i) => { pon(e, cj(K, 0.76, 0.025, 0.2, YV.maderaL, O(0.0015)), 0, y + 0.01, 0); pon(e, lomos(K, 0.7, 0.2, 11 + (i % 2), i + 5), 0, y + 0.02, 0); });
    ensd(P, e, -1.1, 1.25, R);
    const c = grupo(); c.add(mesa(K, 0.5, 0.2, 0.34, { tapa: YV.alero, pata: YV.maderaD }));   // el banco de carpintero con el cepillo y la tabla
    pon(c, cj(K, 0.4, 0.014, 0.1, YV.alero, O(0.0012)), -0.04, 0.347, 0.0); pon(c, cj(K, 0.1, 0.045, 0.04, '#7a4a2e', O(0.0012)), 0.12, 0.37, 0.02); pon(c, cj(K, 0.05, 0.05, 0.05, YV.maderaD, O(0.001)), 0.2, 0.4, -0.05);
    ensd(P, c, -0.2, 0.62);
    const ca = grupo(); pon(ca, cj(K, 0.2, 0.03, 0.14, YV.madera), 0, 0.1, 0); pon(ca, cj(K, 0.2, 0.08, 0.01, YV.maderaD, O(0.001)), 0, 0.14, -0.07); pon(ca, cj(K, 0.01, 0.08, 0.14, YV.maderaD, O(0.001)), -0.1, 0.14, 0); pon(ca, cj(K, 0.01, 0.08, 0.14, YV.maderaD, O(0.001)), 0.1, 0.14, 0);
    const ru = pon(ca, cil(K, 0.045, 0.045, 0.02, 12, YV.maderaD), 0.0, 0.045, 0.1); ru.rotation.z = Math.PI / 2; ensd(P, ca, -0.45, 1.0);   // la carretilla
  }
  return P;
}

/* ============================================================
   100 · LA LECCIÓN DELANTE DE LA PUERTA DEL CASTILLO (1804): la cesta con las cosas del paseo (en CESTA_YV), el banco de
   piedra contra el muro, la mesa larga con las cosas puestas en fila, la pizarra con el número y la forma, y al final el
   toldo de lona con el estante de las cosas guardadas. Todo pegado al muro de la puerta (x < 0), repartido a lo largo
   de él (z); ninguna pieza pasa de la línea de la puerta hacia +x más de lo de la cesta.
   ============================================================ */
export function castillo(K, n) {
  const P = pieza(A.castillo);
  const cx = CESTA.x - A.castillo.x, cz = CESTA.y - A.castillo.y;
  const cs = grupo(); cs.add(cesta(K, 0.13, 0.11)); pon(cs, cosasDelPaseo(K), 0, 0.0, 0); en(P, cs, cx, cz, 0.4);
  P.toc = [{ x: CESTA.x, y: CESTA.y, k: 'cestaYv' }];
  const bp = bancoPiedra(K, 0.7, 0.2); en(P, bp, -0.36, -0.62, Math.PI / 2);
  en(P, taburete(K, 0.2), -0.2, -1.05, 0.3);
  if (n >= 1) {   // la mesa larga contra el muro, con las cosas puestas en fila y los taburetes
    const m = mesa(K, 0.2, 0.9, 0.36, { mantel: YV.blancoR });
    const sobre = grupo(); pon(sobre, piedras(K), 0, 0, 0.3); pon(sobre, caracol(K), 0.0, 0, 0.0); pon(sobre, pluma(K), 0.0, 0.006, -0.25).rotation.y = 1.4; pon(sobre, cesta(K, 0.06, 0.05), 0, 0, 0.2);
    pon(sobre, cil(K, 0.04, 0.035, 0.03, 8, YV.rojo), 0.0, 0.0, -0.4);
    sobre.position.set(0, 0.372, 0); m.add(sobre);
    en(P, m, -0.28, 0.55, 0);
    en(P, taburete(K, 0.2), -0.05, 0.38, 0.5); en(P, taburete(K, 0.2), -0.05, 0.78, 0.2);
  }
  if (n >= 2) {   // la pizarra: lo que la cosa enseña, el número y la forma
    const mp = matTex(K, 'yv-pizarra', textura('yv-pizarra', 192, 168, pPizarra));
    const c = caballete(K, mp, 0.66, 0.58, 0.36, { marco: YV.maderaD }); en(P, c, -0.3, 1.2, 1.15);
    const t = grupo(); pon(t, cj(K, 0.05, 0.016, 0.014, TIZA, ST), 0, 0.0, 0); en(P, t, -0.2, 1.2, 0.3, 0.18);
  }
  if (n >= 3) {   // el toldo de lona sobre la mesa y el estante de las cosas guardadas en el muro
    const to = grupo();
    [[0.07, -0.58], [0.07, 0.58]].forEach(([x, z]) => pon(to, cj(K, 0.03, 1.1, 0.03, YV.maderaD, O(0.0015)), x, 0.55, z));
    const lona = pon(to, cj(K, 0.58, 0.02, 1.3, '#eadfc2', O(0.002)), -0.2, 1.17, 0); lona.rotation.z = -0.13;
    [-0.65, -0.43, -0.21, 0.01, 0.23, 0.45].forEach((z, i) => { if (i % 2 === 0) pon(to, cj(K, 0.58, 0.024, 0.11, '#46607a', O(0.0012)), -0.2, 1.18, z + 0.06).rotation.z = -0.13; });
    pon(to, cj(K, 0.03, 0.12, 1.3, '#eadfc2', O(0.0015)), 0.09, 1.1, 0);
    en(P, to, -0.3, 0.55, 0);
    const es = grupo(); pon(es, cj(K, 0.1, 0.9, 0.86, YV.maderaD, O(0.0015)), 0, 0.85, 0);
    for (let i = 0; i < 3; i++) { pon(es, cj(K, 0.12, 0.02, 0.84, YV.maderaL, O(0.0015)), 0.01, 0.55 + i * 0.28, 0);
      for (let j = 0; j < 5; j++) { const k = i * 5 + j; const o = j % 3 === 0 ? esf(K, 0.032, '#6a4a2e', O(0.0012), 0.4) : j % 3 === 1 ? cj(K, 0.07, 0.07, 0.08, '#c79c6c', O(0.0012)) : cil(K, 0.03, 0.03, 0.07, 8, '#a9bf78', O(0.0012)); pon(es, o, 0.045, 0.6 + i * 0.28, -0.34 + j * 0.17); } }
    en(P, es, -0.42, -0.55, 0);
  }
  return P;
}

/* ============================================================
   101 · EL PASEO (el Leitfaden de geografía, impreso en Yverdon en 1812): al pie del camino de la colina. El mojón con el
   morral y el bastón de los caminantes; la cerca con su portillo; la mesa del relieve de arcilla del valle (la geografía
   se aprendía del terreno antes que del mapa, y se modelaba); el poste indicador y el mapa.
   ============================================================ */
export function paseo(K, n) {
  const P = pieza(A.paseo);
  const mo = grupo(); pon(mo, K.malla(K.caja(0.14, 0.34, 0.14), matMolasa(K, 0.14, 0.34), O(0.002)), 0, 0.17, 0); pon(mo, cj(K, 0.17, 0.03, 0.17, YV.molasaL), 0, 0.355, 0);
  ensd(P, mo, -0.55, 0.25);
  const mp = grupo(); pon(mp, cil(K, 0.014, 0.018, 0.8, 6, YV.maderaD), 0, 0.4, 0); pon(mp, cj(K, 0.2, 0.014, 0.014, YV.maderaD, O(0.001)), 0.07, 0.76, 0);
  pon(mp, cj(K, 0.12, 0.15, 0.05, '#8a6238', O(0.0015)), 0.12, 0.64, 0); pon(mp, cj(K, 0.13, 0.04, 0.055, '#6a4a2e', O(0.0012)), 0.12, 0.7, 0);   // el morral colgado
  const ba = pon(mp, cil(K, 0.012, 0.012, 0.85, 6, YV.alero), -0.07, 0.4, 0.03); ba.rotation.z = -0.22;    // el bastón apoyado
  ensd(P, mp, -0.7, -0.4);
  if (n >= 1) {   // la cerca de rodrigones con su portillo (los prados de Vaud estaban cercados)
    const ce = grupo();
    for (let i = 0; i < 7; i++) pon(ce, cj(K, 0.035, 0.34, 0.035, YV.maderaD, O(0.0015)), -0.6 + i * 0.2, 0.17, 0);
    [0.12, 0.26].forEach(y => pon(ce, cj(K, 1.3, 0.03, 0.025, YV.madera, O(0.0015)), 0, y, 0.025));
    const po = grupo(); po.position.set(0.0, 0, 0.04); ce.add(po); [0.1, 0.22, 0.32].forEach(y => pon(po, cj(K, 0.3, 0.025, 0.02, YV.maderaL, O(0.0012)), 0.0, y, 0)); pon(po, cj(K, 0.025, 0.34, 0.02, YV.maderaL, O(0.0012)), -0.14, 0.17, 0); pon(po, cj(K, 0.025, 0.34, 0.02, YV.maderaL, O(0.0012)), 0.14, 0.17, 0);
    ensd(P, ce, -1.0, 0.1, R);
  }
  if (n >= 2) {   // el relieve de arcilla del valle sobre su mesa: la colina, el río, el lago
    const m = grupo(); m.add(mesa(K, 0.64, 0.4, 0.36));
    pon(m, cj(K, 0.6, 0.024, 0.38, '#7a6a52', O(0.0015)), 0, 0.385, 0);
    const cuenca = pon(m, cj(K, 0.2, 0.01, 0.38, '#8fc0d4', ST), -0.2, 0.4, 0);   // el lago, en el borde
    [[0.12, 0.0, 0.17, 0.12, '#b8a074'], [0.17, 0.02, 0.1, 0.12, '#a38d62'], [0.04, -0.12, 0.09, 0.06, '#c3b184'], [-0.02, 0.12, 0.08, 0.05, '#c3b184']].forEach(([x, z, r, h, c]) => { const co = pon(m, K.malla(K.cono(r2(r), r2(h), 8), c, O(0.0015)), x, 0.4 + h / 2, z); });
    const rio = pon(m, cj(K, 0.04, 0.008, 0.3, '#8fc0d4', ST), -0.06, 0.402, 0.04); rio.rotation.y = 0.35;
    [[0.1, 0.08], [0.2, -0.05], [0.13, -0.08]].forEach(([x, z]) => { pon(m, cj(K, 0.004, 0.035, 0.004, YV.maderaD, ST), x, 0.5, z); pon(m, esf(K, 0.014, YV.castano, ST, 0.4), x, 0.53, z); });   // los castaños, palillos
    ensd(P, m, -0.55, 0.85);
    ensd(P, taburete(K, 0.2), -0.25, 0.75, R);
  }
  if (n >= 3) {   // el poste indicador de tres brazos y el mapa del valle en su bastidor
    const po = grupo(); pon(po, cj(K, 0.06, 1.15, 0.06, YV.maderaD), 0, 0.575, 0);
    [[0.0, 0.95, 0.3], [0.2, 0.78, -0.4], [-0.1, 0.62, 1.1]].forEach(([_, y, r], i) => { const br = pon(po, cj(K, 0.28, 0.07, 0.02, YV.maderaL, O(0.0015)), 0.12, y, 0.04); br.rotation.y = r; br.position.x = Math.cos(r) * 0.13; br.position.z = -Math.sin(r) * 0.13 + 0.03; pon(po, cono(K, 0.04, 0.06, 3, YV.rojo, O(0.0012)), Math.cos(r) * 0.29, y, -Math.sin(r) * 0.29 + 0.03).rotation.set(0, r + Math.PI / 2 - 0.0, -Math.PI / 2); });
    ensd(P, po, -0.45, -1.05);
    const mapa = tablero(K, matTex(K, 'yv-mapa', textura('yv-mapa', 160, 120, pMapa)), 0.7, 0.52, 0.3); ensd(P, mapa, -1.2, -0.25);
  }
  return P;
}

/* ============================================================
   102 · EL ABC DE LA INTUICIÓN (1803, de Krüsi y Pestalozzi): las tablas de las líneas, las unidades y las fracciones,
   en sus caballetes, y la caja de guijarros para contar. La lección del medio (contar, dibujar) sale más rápido porque
   el número y la forma están a la vista.
   ============================================================ */
export function abc(K, n) {
  const P = pieza(A.abc);
  const c = caballete(K, matTex(K, 'yv-lineas', textura('yv-lineas', 128, 256, pLineas)), 0.44, 0.7, 0.28); ensd(P, c, -0.6, -0.1);
  if (n >= 1) {
    const c2 = caballete(K, matTex(K, 'yv-unidades', textura('yv-unidades', 128, 256, pUnidades)), 0.44, 0.7, 0.28); ensd(P, c2, -0.7, 0.62);
    const m = grupo(); m.add(mesa(K, 0.4, 0.22, 0.34)); const cj1 = pon(m, cj(K, 0.26, 0.04, 0.14, YV.maderaL, O(0.0015)), 0, 0.36, 0);
    for (let i = 0; i < 22; i++) pon(m, esf(K, 0.014, i % 3 ? '#cfcdc2' : '#aeb196', ST, 0.4), -0.1 + (i % 11) * 0.02, 0.395, -0.04 + Math.floor(i / 11) * 0.06);
    ensd(P, m, -0.15, 0.3);
  }
  if (n >= 2) {
    const c3 = caballete(K, matTex(K, 'yv-fracciones', textura('yv-fracciones', 160, 256, pFracciones)), 0.52, 0.7, 0.28); ensd(P, c3, -0.8, 1.38);
    const m = grupo(); m.add(mesa(K, 0.44, 0.24, 0.34, { mantel: YV.blancoR }));
    for (let i = 0; i < 4; i++) { const pi = pon(m, cj(K, 0.11, 0.012, 0.09, PIZARRA, O(0.0012)), -0.14 + i * 0.09, 0.365 + i * 0.012, -0.03 + (i % 2) * 0.05); pi.rotation.y = (i - 1.5) * 0.12; pon(m, cj(K, 0.114, 0.006, 0.094, YV.maderaL, O(0.001)), -0.14 + i * 0.09, 0.357 + i * 0.012, -0.03 + (i % 2) * 0.05).rotation.y = (i - 1.5) * 0.12; }
    pon(m, cj(K, 0.2, 0.008, 0.02, YV.alero, ST), 0.1, 0.4, 0.08);   // la regla
    ensd(P, m, 0.1, -0.55);
  }
  if (n >= 3) {   // la pared de las tablas: el bastidor corredizo con las tres a la vez, detrás de todo
    const g = grupo(); pon(g, cj(K, 1.9, 0.95, 0.04, YV.maderaD), 0, 0.8, 0); [-0.95, -0.32, 0.32, 0.95].forEach(x => pon(g, cj(K, 0.05, 1.28, 0.06, YV.madera), x, 0.64, 0));
    pon(g, cj(K, 2.0, 0.05, 0.1, YV.maderaL), 0, 1.3, 0.02);
    [['yv-lineas', 128, 256, pLineas, 0.44], ['yv-unidades', 128, 256, pUnidades, 0.44], ['yv-fracciones', 160, 256, pFracciones, 0.52]].forEach(([k, w, h, f, ww], i) => { const l = cartel(K, k, w, h, f, ww, 0.82); l.position.set(-0.62 + i * 0.62, 0.8, 0.025); g.add(l); pon(g, cj(K, ww + 0.03, 0.85, 0.01, YV.maderaL, O(0.001)), -0.62 + i * 0.62, 0.8, 0.018); });
    ensd(P, g, -1.55, 0.35, R);
  }
  return P;
}

/* ============================================================
   103 · EL INSTITUTO DE NIÑAS (desde 1806, Rosette Kasthofer lo dirige desde 1808): lo de afuera, la puerta y las niñas.
   El logis de la posada del Aigle royal es el edificio del valle, a espaldas de esta pieza: aquí, la grada de la puerta
   con sus macetas de boj y el águila de la posada colgada de su brazo de hierro; la mesa de costura (las niñas
   aprendían los trabajos de la aguja); la jardinera con sus flores (la botánica del paseo) y el emparrado con su banco.
   Se reparte a lo largo del frente del logis (x), a un paso de él (z ≈ −0,4 es el muro).
   ============================================================ */
export function ninas(K, n) {
  const P = pieza(A.ninas);
  const gr = grupo(); pon(gr, K.malla(K.caja(0.7, 0.05, 0.16), matMolasa(K, 0.7, 0.05), O(0.002)), 0, 0.025, 0.0); pon(gr, K.malla(K.caja(0.58, 0.05, 0.12), matMolasa(K, 0.58, 0.05), O(0.002)), 0, 0.075, -0.03); en(P, gr, 0.0, -0.3, 0);
  en(P, maceta(K, 1.2), -0.5, -0.3, 0); en(P, maceta(K, 1.2), 0.5, -0.3, 0);
  const br = grupo(); pon(br, cil(K, 0.014, 0.016, 1.0, 6, YV.hierro), 0, 0.5, 0); pon(br, cj(K, 0.3, 0.014, 0.014, YV.hierro, O(0.001)), 0.14, 0.95, 0); pon(br, cj(K, 0.22, 0.22, 0.02, '#d9b865'), 0.2, 0.8, 0);
  const ag = cartel(K, 'yv-aguila', 128, 128, pAguila, 0.2, 0.2); ag.position.set(0.2, 0.8, 0.014); br.add(ag); const ag2 = ag.clone(); ag2.position.z = -0.014; ag2.rotation.y = Math.PI; br.add(ag2);
  en(P, br, -0.95, -0.22, 0);
  if (n >= 1) {   // la mesa de costura con la tela, el bastidor de bordar, los ovillos y la cesta de labores
    const m = mesa(K, 0.5, 0.26, 0.36, { mantel: YV.blancoR });
    pon(m, cj(K, 0.2, 0.012, 0.16, YV.celeste, O(0.0012)), -0.06, 0.382, 0.0);
    const bo = pon(m, K.malla(K.toro(0.065, 0.007, Math.PI * 2, 0.6), YV.maderaL, O(0.0012)), 0.1, 0.42, 0.04); bo.rotation.x = -0.9;
    [[-0.18, 0.1, '#a9473b'], [-0.12, -0.08, '#e8cf7a'], [0.18, -0.08, '#5e6f8c']].forEach(([x, z, c]) => pon(m, esf(K, 0.025, c, O(0.0012), 0.4), x, 0.395, z));
    en(P, m, -0.88, 0.45, 0.3);
    en(P, cesta(K, 0.1, 0.09), -0.62, 0.48, 0); en(P, taburete(K, 0.2), -0.55, 0.15, 0.2); en(P, taburete(K, 0.2), -1.15, 0.2, 0.8);
  }
  if (n >= 2) {   // las jardineras con sus flores, de cada lado de la puerta, y la regadera
    [[0.95, -0.22], [0.65, -0.22], [0.35, -0.22]].forEach(([x, z], i) => {
      const j = grupo(); pon(j, cj(K, 0.26, 0.11, 0.14, YV.maderaL), 0, 0.055, 0); pon(j, cj(K, 0.24, 0.015, 0.12, '#5a4a3a', ST), 0, 0.11, 0);
      for (let k = 0; k < 6; k++) { pon(j, cj(K, 0.006, 0.08 + h3(i, k) * 0.05, 0.006, YV.verdeD, ST), -0.1 + k * 0.04, 0.15, ((k % 2) - 0.5) * 0.05); pon(j, esf(K, 0.024, ['#e8c04a', '#d9a3c4', '#f3eed8', '#d96a5a', '#8fb0dc'][(i + k) % 5], O(0.0012), 0.4), -0.1 + k * 0.04, 0.2 + h3(i, k) * 0.04, ((k % 2) - 0.5) * 0.05); }
      en(P, j, x, z, 0);
    });
    const re = grupo(); pon(re, cil(K, 0.04, 0.045, 0.09, 8, '#4a6a80'), 0, 0.045, 0); pon(re, cil(K, 0.008, 0.008, 0.12, 5, '#4a6a80'), 0.07, 0.09, 0).rotation.z = -0.8; en(P, re, 1.2, 0.0, 0.5);
  }
  if (n >= 3) {   // el emparrado con su banco: la pérgola de madera con la parra, a la derecha
    const em = grupo();
    [[-0.34, -0.2], [0.34, -0.2], [-0.34, 0.2], [0.34, 0.2]].forEach(([x, z]) => pon(em, cj(K, 0.04, 1.0, 0.04, YV.maderaD, O(0.0015)), x, 0.5, z));
    [-0.2, 0.0, 0.2].forEach(z => pon(em, cj(K, 0.8, 0.03, 0.03, YV.madera, O(0.0015)), 0, 1.02, z)); [-0.3, -0.1, 0.1, 0.3].forEach(x => pon(em, cj(K, 0.03, 0.025, 0.5, YV.madera, O(0.0012)), x, 1.05, 0));
    [[-0.3, 1.1, -0.15], [-0.1, 1.12, 0.12], [0.15, 1.1, -0.1], [0.3, 1.12, 0.14], [0.0, 1.14, 0.0], [-0.34, 0.8, 0.2], [0.34, 0.76, -0.2]].forEach(([x, y, z], i) => pon(em, esf(K, 0.1 + (i % 3) * 0.02, i % 2 ? YV.verde : YV.verdeD, O(0.003), 0.6), x, y, z));
    pon(em, banco(K, 0.55, 0.22, 0.14), 0, 0, -0.08); en(P, em, 1.35, 0.2, 0);
  }
  return P;
}

/* ============================================================
   104 · EL SEMINARIO DE MAESTROS (los jóvenes que manda Prusia en 1809): junto a la orilla. La mesa de los cuadernos
   donde copian, la cátedra con la pizarra de la demostración, la biblioteca portátil del método y, al final, la carreta
   cargada con los baúles y las tablas: el método sale del castillo, a fundar escuelas normales.
   ============================================================ */
export function seminario(K, n) {
  const P = pieza(A.seminario);
  const m = grupo(); m.add(mesa(K, 0.8, 0.26, 0.36, { mantel: '#d9d0b8' }));
  for (let i = 0; i < 3; i++) { pon(m, tomo(K, 0.08, 0.11, 0.012, '#46607a'), -0.24 + i * 0.22, 0.372, 0.0).rotation.y = (i - 1) * 0.2; pon(m, cil(K, 0.016, 0.018, 0.04, 8, '#2f3a4a'), -0.18 + i * 0.22, 0.395, 0.07); const pl = pon(m, cj(K, 0.003, 0.003, 0.12, '#efe9da', ST), -0.15 + i * 0.22, 0.43, 0.07); pl.rotation.set(0.5, 0.4, 0); }
  ensd(P, m, -0.65, -0.35);
  [-0.45, -0.1, 0.25].forEach((d, i) => ensd(P, taburete(K, 0.2), -0.3, d - 0.45 + i * 0.0 - 0.02, 0.4 + i * 0.3));
  if (n >= 1) {   // la cátedra con la tabla de la demostración: lo que el maestro mostraba
    const at = grupo(); pon(at, cj(K, 0.2, 0.03, 0.18, YV.maderaD), 0, 0.015, 0); pon(at, cil(K, 0.026, 0.03, 0.62, 7, YV.madera), 0, 0.31, 0);
    const t = grupo(); t.position.set(0, 0.62, 0); t.rotation.x = -0.55; at.add(t); pon(t, cj(K, 0.3, 0.02, 0.22, YV.maderaL), 0, 0, 0); pon(t, libroAbierto(K, 1.1), 0, 0.018, 0);
    ensd(P, at, -0.5, 0.55);
    const pz = caballete(K, matTex(K, 'yv-pizarra', textura('yv-pizarra', 192, 168, pPizarra)), 0.66, 0.58, 0.36, { marco: YV.maderaD }); ensd(P, pz, -0.9, 0.95);
  }
  if (n >= 2) {   // la biblioteca portátil: un baúl abierto con la tapa alzada y los libros del método en pie
    const b = grupo(); pon(b, cj(K, 0.6, 0.18, 0.28, '#7a4a2e'), 0, 0.09, 0); pon(b, cj(K, 0.62, 0.03, 0.3, '#5a3420', O(0.0015)), 0, 0.195, 0);
    pon(b, lomos(K, 0.52, 0.2, 10, 3), 0, 0.18, 0); const ta = pon(b, cj(K, 0.6, 0.02, 0.28, '#6a4a2e'), 0, 0.3, -0.19); ta.rotation.x = -1.2; [-1, 1].forEach(l => pon(b, cj(K, 0.03, 0.2, 0.3, '#c9a54a', O(0.001)), l * 0.2, 0.1, 0));
    ensd(P, b, -1.0, -1.05);
    const es = grupo(); pon(es, cj(K, 0.62, 0.03, 0.2, YV.maderaL), 0, 0.36, 0); [-1, 1].forEach(l => pon(es, cj(K, 0.03, 0.36, 0.2, YV.maderaD), l * 0.3, 0.18, 0)); pon(es, lomos(K, 0.54, 0.22, 9, 6), 0, 0.375, 0);
    ensd(P, es, -1.25, 0.1);
  }
  if (n >= 3) {   // la carreta cargada para salir a fundar escuelas: baúles, el rollo de tablas y el fardo de libros
    const ba = (w, h, d, c, x, y, z, ry = 0) => { const g = grupo(); pon(g, cj(K, w, h, d, c), 0, h / 2, 0); [-1, 1].forEach(l => pon(g, cj(K, 0.018, h + 0.01, d + 0.01, YV.laton, O(0.001)), l * w * 0.28, h / 2, 0)); const t = pon(g, cil(K, d / 2, d / 2, w, 10, c, O(0.0015)), 0, h, 0); t.rotation.z = Math.PI / 2; g.position.set(x, y, z); g.rotation.y = ry; return g; };
    const veh = grupo(), ca = escala(carro(K), 2.8); veh.add(ca);
    veh.add(ba(0.3, 0.14, 0.2, '#7a4a2e', -0.04, 0.2, 0.0), ba(0.24, 0.12, 0.18, '#46607a', 0.04, 0.4, 0.0, 0.3));
    [[0.0, 0.3], [0.02, -0.3]].forEach(([x, z], i) => { const ro = pon(veh, cil(K, 0.045, 0.045, 0.3, 10, i ? '#e4d8b6' : '#efe5c9'), x, 0.3, z); ro.rotation.x = Math.PI / 2; });
    pon(veh, cj(K, 0.18, 0.12, 0.14, '#8a6238'), 0.14, 0.26, 0.05);
    ensd(P, veh, -0.65, 1.55, R + 0.5);
    ensd(P, ba(0.26, 0.2, 0.18, '#7a4a2e', 0, 0, 0), -1.1, 0.7, R);
  }
  return P;
}

/* LAS PIEZAS: con su índice de saber (la auditoría de etapas de juego3d/qa.html) */
export const PIEZAS = [
  { id: 'emilio', i: 99, crear: emilio },
  { id: 'castillo', i: 100, crear: castillo },
  { id: 'paseo', i: 101, crear: paseo },
  { id: 'abc', i: 102, crear: abc },
  { id: 'ninas', i: 103, crear: ninas },
  { id: 'seminario', i: 104, crear: seminario },
];

/* dónde se para cada uno (epoca17 los usa): el maestro de cada pieza, delante de ella; el del castillo, junto a la
   puerta, de cara a la cesta; Rousseau llega por el camino del paseo (ESPERA_ROUSSEAU_YV) y se queda en LUGAR_ROUSSEAU_YV;
   la torre del secreto (TORRE_YV); Kasthofer, delante del instituto; Pestalozzi, en la puerta; la cesta es CESTA_YV */
export const SITIOS = {
  emilio: { x: A.emilio.x + 0.18, y: A.emilio.y + 0.12 },
  castillo: { x: A.castillo.x + 0.25, y: A.castillo.y - 0.35, mira: { x: CESTA.x, y: CESTA.y } },
  paseo: { x: A.paseo.x + 0.18, y: A.paseo.y + 0.12 },
  abc: { x: A.abc.x + 0.18, y: A.abc.y + 0.12 },
  ninas: { x: A.ninas.x + 0.18, y: A.ninas.y + 0.14 },
  seminario: { x: A.seminario.x + 0.18, y: A.seminario.y + 0.12 },
  cesta: { x: CESTA.x, y: CESTA.y },
  pestalozzi: { x: PUERTA.x + 0.45, y: PUERTA.y - 0.55 },
  kasthofer: { x: A.ninas.x - 0.3, y: A.ninas.y + 0.15 },
  rousseauEspera: { x: ESPERA_ROUSSEAU.x, y: ESPERA_ROUSSEAU.y },
  rousseau: { x: LUGAR_ROUSSEAU.x, y: LUGAR_ROUSSEAU.y },
  torre: { x: TORRE.x, y: TORRE.y },
  visitantes: { x: A.castillo.x + 1.0, y: A.castillo.y + 0.9, mira: { x: CESTA.x, y: CESTA.y } },
};

/* ---------- LA GENTE DE YVERDON HACIA 1810 ----------
   Cada uno es un objeto para persona(K, x, z, giro, op) de comun.js: `tipo` elige el cuerpo (caballero, visitante, maestro,
   oficial, dama, nino, nina, campesino) y `vestir` lo que se le cuelga (sombrero 'copa' | 'bicornio' | 'ala' | 'capota',
   colorSombrero, faldones, corbata, cuello, volante, talle, cofia); lo demás es de crearPersona (colorRopa, pantalon,
   pelo, colorPelo, piel, edad, chal, delantal, orla…). */
const ROPAS_V = ['#46607a', '#6a5a46', '#5a6a52', '#3c4a5e', '#7b6a52', '#4a4a56'];
/* los niños: del castillo, de Suiza, de los Estados alemanes, de Francia y de España; el traje de una pieza, de colores de lana */
export function nino(k, extra = {}) { return { tipo: 'nino', semilla: k, ...extra }; }
/* las niñas del instituto: el vestido claro y el delantal blanco, la trenza o el moño */
export function nina(k, extra = {}) { return { tipo: 'nina', semilla: k, ...extra }; }
export const aprendiz = nino;   // el nombre de Florencia
/* la gente de la villa: burgueses de casaca y sombrero de copa, damas de talle alto y capota, campesinos de ala ancha */
export function vecino(i, extra = {}) {
  const k = i % 6;
  if (k === 0 || k === 3) return { tipo: 'caballero', colorRopa: ROPAS_V[i % 6], pelo: ['corto', 'revuelto'][i % 2], colorPelo: ['#5a3d25', '#3a2a1e', '#8a7a6a'][i % 3], piel: i % 2 ? 0 : 1, vestir: { faldones: ROPAS_V[i % 6], cuello: ROPAS_V[(i + 2) % 6], colorSombrero: i % 4 === 0 ? '#2d2a2b' : '#3a3434' }, ...extra };
  if (k === 1 || k === 4) return { tipo: 'dama', colorRopa: ['#f4f0e6', '#e9e1cc', '#d9c9a0', '#cbd6e4'][i % 4], chal: ['#a9473b', '#5e6f8c', '#7a5a8a', '#4d6a4f'][i % 4], colorPelo: ['#6b4a2e', '#3a2a1e', '#a67c3d'][i % 3], piel: i % 3 === 2 ? 1 : 0, vestir: { talle: ['#a9c4dc', '#e8cf7a', '#d9a0a0'][i % 3] }, ...extra };
  return { tipo: 'campesino', colorRopa: ['#e9e1cc', '#d6cba8', '#cdbf9a'][i % 3], pantalon: ['#7a5a3c', '#5a4029', '#6c6a6a'][i % 3], pelo: ['corto', 'revuelto'][i % 2], colorPelo: '#3a2a1e', piel: 1, ...extra };
}
/* los maestros del instituto (14-reglas, `nombres`, en el mismo orden): Hermann Krüsi (el que vino de Burgdorf, levita verde),
   Johannes Niederer (pastor, de negro), Joseph Schmid (tirolés, joven, el de las matemáticas), Johannes von Muralt (de
   buena familia de Zúrich: casaca y copa), Johannes Ramsauer (llegó de niño, el secretario) y un maestro joven del seminario */
export const MAESTROS = [
  { tipo: 'maestro', colorRopa: '#5a6a52', pelo: 'corto', colorPelo: '#6a5a4a', piel: 0 },
  { tipo: 'maestro', colorRopa: '#2b2a2e', pantalon: '#2b2a2e', pelo: 'corto', colorPelo: '#8a7a6a', piel: 0, vestir: { cuello: '#2b2a2e' } },
  { tipo: 'maestro', colorRopa: '#6a5a46', pelo: 'revuelto', colorPelo: '#3a2a1e', piel: 1, vestir: { cuello: '#4a3a2c' } },
  { tipo: 'caballero', colorRopa: '#3c4a5e', pantalon: '#e3d4ae', pelo: 'corto', colorPelo: '#4a3426', vestir: { faldones: '#3c4a5e', cuello: '#2b3d58' } },
  { tipo: 'maestro', colorRopa: '#7b6a52', pelo: 'revuelto', colorPelo: '#5a3d25', piel: 1, vestir: { cuello: '#5a4a38' } },
  { tipo: 'maestro', colorRopa: '#2d2a2b', pantalon: '#4a4644', pelo: 'corto', colorPelo: '#3a2a1e', piel: 0, vestir: { cuello: '#2d2a2b', sombrero: 'copa', colorSombrero: '#2d2a2b' } },
];
/* Johann Heinrich Pestalozzi (1746-1827), de 64 años en 1810: el pelo gris y revuelto, la levita parda arrugada y sin sombrero, sin corbata: se dice que casi nunca se vestía bien */
export const PESTALOZZI = { tipo: 'maestro', edad: 'anciana', piel: 0, pelo: 'despeinado', nariz: true, colorPelo: '#cfc9bd', colorRopa: '#6b5a46', pantalon: '#5a4a3a', vestir: { corbata: true, cuello: '#5a4a38' } };
/* Rosette Kasthofer (1779-1857), directora del instituto de niñas desde 1808: el vestido gris azulado de talle alto, el chal claro, el pelo en moño y sin capota (adentro) */
export const KASTHOFER = { tipo: 'dama', piel: 0, pelo: 'moño', colorPelo: '#4a3426', colorRopa: '#7f8fa2', chal: '#efe6d0', vestir: { sombrero: null, talle: '#d9c9a0' } };
/* Jean-Jacques Rousseau (1712-1778): como herencia, con la bata larga de pieles que usaba en su retrato de Ramsay (1766): el pelo cano, sin sombrero */
export const ROUSSEAU = { tipo: 'visitante', edad: 'anciana', ropa: 'tunica', colorRopa: '#6a3a2e', orla: '#d8c9a8', pelo: 'corto', colorPelo: '#b4ab9c', piel: 0, sinFlecos: true, vestir: { sombrero: 'armenio', colorSombrero: '#7d2f36', corbata: false, cuello: null } };
/* Friedrich Fröbel (1782-1852), de 26 años en 1808: joven, de levita oscura, sin sombrero */
export const FROEBEL = { tipo: 'maestro', colorRopa: '#3b3f4c', pantalon: '#4a4644', pelo: 'revuelto', colorPelo: '#5a3d25', piel: 0, vestir: { cuello: '#2f3340' } };
/* Robert Owen (1771-1858), el industrial galés que visita en 1818: levita parda y sombrero de copa */
export const OWEN = { tipo: 'visitante', colorRopa: '#54483c', pantalon: '#6c6a6a', pelo: 'corto', colorPelo: '#8a7a6a', piel: 0, vestir: { colorSombrero: '#2d2a2b', cuello: '#3a3028' } };
/* los maestros que manda Prusia en 1809: jóvenes de levita oscura, con sombrero de copa (los tres, para distinguirlos de la gente de la villa) */
export const PRUSIANOS = [
  { tipo: 'visitante', colorRopa: '#2f3340', pantalon: '#4a4644', pelo: 'corto', colorPelo: '#4a3426', piel: 0, vestir: { cuello: '#262a34', colorSombrero: '#262a34' } },
  { tipo: 'visitante', colorRopa: '#3a3a3e', pantalon: '#55504c', pelo: 'revuelto', colorPelo: '#8a6a3a', piel: 0, vestir: { cuello: '#2d2d30', colorSombrero: '#2d2a2b' } },
  { tipo: 'visitante', colorRopa: '#2d3a3a', pantalon: '#4a4644', pelo: 'corto', colorPelo: '#2a2018', piel: 1, vestir: { cuello: '#26302f', colorSombrero: '#2a2a2c' } },
];
export const prusiano = (i, extra = {}) => ({ ...PRUSIANOS[i % PRUSIANOS.length], ...extra });
