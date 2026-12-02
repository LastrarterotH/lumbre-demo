/* ============================================================
   newlanark/piezas
   Los seis saberes de New Lanark hacia 1816-1820 en 3D (Época 18, docs/era18-plan.md), cada uno con sus cuatro etapas (la
   máxima del proyecto: subir de nivel se VE, con piezas nuevas y no con brillos; cada etapa cambia al menos el 8 % de la
   silueta, lo mide la hoja juego3d/bocetos/newlanark-etapas.html):
   105 la hilandería de Dale (los cuatro molinos del tablero A, que llegan de a uno), 106 el monitor silencioso (el tablero
   de los tacos a la entrada de la hilandería: un recurso del juego, sobrio), 107 la escuela de párvulos (del corro en el
   prado a la sala con su ventana alta), 108 el Institute (el edificio de 1816, de la obra al frontón y la explanada), 109
   los monitores de Lancaster (lo que Owen miró y no siguió: los semicírculos ante el cartel de lectura) y 110 la Ley de
   Fábricas de 1833 (el bando, el reloj, la mesa del inspector y la puerta del molino).
   ESCALAS: los molinos y el Institute van a 8 m por baldosa, como en el tablero A (juego3d/src/newlanark/tablero.js, «la
   escuela al frente»: sus anclas y sus parcelas libres son las de su línea `motor`); lo demás, a la vara de la gente (una
   persona mide 0,85 baldosas): los muebles en baldosas directas (una mesa 0,4) y las obras de piedra a EP = 3,4 m por
   baldosa, para que la puerta deje pasar a una persona y los sillares no se vean gigantes.
   EL ACUERDO CON LA ÉPOCA (epoca18.js), el mismo de Yverdon: cada pieza va DETRÁS de su gente y le deja libre el arco de
   adelante (+x +z); SITIOS dice dónde se para cada uno. La gente de 1816 va al final (gente, opcionesJuegoNL, escalaGente),
   y las dos maquetas que se abren al tocar y la ventana del secreto, en maquetas.js (se reexportan aquí).
   ============================================================ */
import * as THREE from 'three';
import { pieza } from '../piezas.js';
import { opcionesJuego } from '../yverdon/comun.js';
import { matTex, lamina } from '../agora/monumentos.js';
import { NL, metros, pon, caja, propia, textura, h3, r2, O, matTablas, piedra, poligonos, matPizarra, ventanaGuillotina, enCara, puertaNL,
  techoPizarra, molino, aguaTurba, caida, rueda, monitorSilencioso, suelo, andamio, persona, PIZ_M } from './comun.js';
import { compuertaNL, conFlauta } from './tablero.js';
import { texLamina, sostenerFlauta } from './institute.js';   // (además registra las poses nlFlauta, nlPalmas, nlViolin)

export { molinoAbierto, salaParvulos, ventanaSecreto } from './maquetas.js';

const ST = { sinTinta: true };
const PI = Math.PI;
const cj = (K, w, h, d, color, o = O(0.002)) => caja(K, r2(w), r2(h), r2(d), color, o);
const cil = (K, rt, rb, h, n, color, o = O(0.002)) => K.malla(K.cilindro(r2(rt), r2(rb), r2(h), n), color, o);
const esf = (K, r, color, o = O(0.002), q = 0.5) => K.malla(K.esfera(r2(r), q), color, o);
const grupo = () => new THREE.Group();
const en = (P, obj, x, z, ry = 0, h = 0) => { obj.position.set(x, h, z); obj.rotation.y = ry; P.obj.add(obj); return obj; };
const cartel = (K, clave, w, h, pinta, ancho, alto) => lamina(K, matTex(K, clave, textura(clave, w, h, pinta)), ancho, alto);
const M8 = metros(8), EP = 3.4, MP = metros(EP);   // los molinos y el Institute; las obras a la vara de la gente

/* ---------- LA FILA DEL TABLERO A (tablero.js, TABLEROS.escuela): los mismos números, para que la pieza calce ---------- */
const VANO = 46 / 15, FILA_A = { vanos: [9, 8, 9, 7], hueco: 2.4 };
const MOL = [{ n: 1, pisos: 5, tono: 'crema' }, { n: 2, pisos: 5, tono: 'arenisca' }, { n: 3, pisos: 6, tono: 'parda' }, { n: 4, pisos: 5, tono: 'arenisca' }];
const LARGOS = FILA_A.vanos.map(v => v * VANO), TOTAL = LARGOS.reduce((a, b) => a + b, 0) + FILA_A.hueco * 3;
const OX = 3.75 + TOTAL / 16, OZ = 3.9;                               // el marco de la fila: tab(lx, lz) = (OX + lx/8, OZ + lz/8)
export const MOLINOS = (() => { let x = -TOTAL / 2; return MOL.map((m, i) => { const cx = x + LARGOS[i] / 2; x += LARGOS[i] + FILA_A.hueco; return { ...m, vanos: FILA_A.vanos[i], largo: LARGOS[i], cx, x0: cx - LARGOS[i] / 2, x1: cx + LARGOS[i] / 2, ruedas: [-1 / 3, 0, 1 / 3].map(f => cx + f * LARGOS[i]) }; }); })();
const PUERTA_LX = (MOLINOS[1].x1 + MOLINOS[2].x0) / 2;                // la pasarela de la hilandería, entre el 2 y el 3
const tab = (lx, lz) => ({ x: +(OX + lx / 8).toFixed(3), y: +(OZ + lz / 8).toFixed(3) });
const FOSO = { z1: 7.7, ancho: 4.4, muro: 0.6 }, LADE = { z0: 7.7, z1: 14.1 }, RUEDA = { r: 3.15, y: 0.4, ancho: 3.0 }, N_LADE = -0.1, N_FOSO = -2.2, HM = 0.15 + 0.34 * 8;

/* LAS ANCLAS (en baldosas del tablero A; la línea `motor` de tablero.js): la hilandería en el patio, entre los molinos 2 y 3;
   el monitor junto a la pasarela; las parcelas libres de los saberes 3, 5 y 6; el Institute en su puerta */
export const ANCLAS = {
  hilanderia: tab(PUERTA_LX, 3.5),
  monitor: { x: +(OX + PUERTA_LX / 8 + 0.62).toFixed(3), y: 6.08 },
  parvulos: { x: 5.7, y: 16.15 },
  institute: { x: 10.4125, y: 11.075 },
  lancaster: { x: 15.1, y: 13.2 },
  ley: { x: 15.6, y: 16.5 },
};
const A = ANCLAS;
/* los molinos (los centros, que se tocan para abrir el molino) y lo que la valle debe dejar hueco en el patio: los doce fosos */
export const CENTROS_MOLINOS = MOLINOS.map(m => tab(m.cx, -6));
export const FOSOS = MOLINOS.flatMap(m => m.ruedas.map(xw => { const a = tab(xw - FOSO.ancho / 2 - FOSO.muro, 0), b = tab(xw + FOSO.ancho / 2 + FOSO.muro, FOSO.z1); return { x0: a.x, x1: b.x, y0: a.y, y1: b.y, molino: m.n }; }));
export const PUERTA_HILANDERIA = tab(PUERTA_LX, LADE.z1 + 1.2);
/* el Institute: el centro del edificio (la puerta está 1,175 baldosas adelante) y la explanada de la marcha */
const INS = { L: 34, D: 13, hB: 4.2, h1: 4.6, h2: 3.6, vanos: 10 };
const INS_C = { x: A.institute.x - 0.2125, y: A.institute.y - 1.175 };
export const EXPLANADA = { x0: 7.75, x1: 12.65, y0: 10.95, y1: 13.7, c: { x: 10.2, y: 12.325 } };
const PORTILLO_Z = 11.6;                                               // el portillo del muro oeste (newlanark/lugares.js, PORTILLO)

/* ---------- las texturas pintadas ---------- */
const PAPEL = '#efe5c9', TINTA = '#3a2a20';
/* el bando de 1833: el pliego impreso con el escudo, el título en mayúsculas y las columnas de texto */
const pBando = (g, w, h) => {
  g.fillStyle = '#f1e7cc'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(150,120,70,.18)'; for (let i = 0; i < 60; i++) g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 2, 1);
  g.strokeStyle = TINTA; g.lineWidth = 2; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = TINTA; g.beginPath(); g.arc(w / 2, 22, 11, 0, 7); g.fill(); g.fillStyle = '#f1e7cc'; g.fillRect(w / 2 - 6, 15, 12, 12); g.fillStyle = TINTA; g.fillRect(w / 2 - 1, 15, 2, 12); g.fillRect(w / 2 - 6, 20, 12, 2);   // el escudo, cuartelado
  g.textAlign = 'center'; g.font = 'bold 9px Georgia, serif'; g.fillText('AN ACT', w / 2, 46);
  g.font = 'bold 7px Georgia, serif'; ['TO REGULATE THE LABOUR', 'OF CHILDREN AND YOUNG', 'PERSONS IN THE MILLS', 'AND FACTORIES'].forEach((t, i) => g.fillText(t, w / 2, 58 + i * 9));
  g.font = 'bold 8px Georgia, serif'; g.fillText('1833', w / 2, 102);
  g.fillStyle = 'rgba(58,42,32,.75)'; for (let c = 0; c < 2; c++) for (let i = 0; i < 9; i++) g.fillRect(12 + c * (w / 2 - 6), 112 + i * 7, w / 2 - 22 - (i % 3) * 4, 2.2);
  g.fillStyle = '#a8261e'; g.beginPath(); g.arc(w - 18, h - 16, 6, 0, 7); g.fill();   // el sello
};
/* el cartel de lectura de Lancaster: las sílabas y las palabras en letras grandes, pegado a una tabla */
const pLectura = (g, w, h) => {
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3d25'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
  g.fillStyle = '#2a1e16'; g.textAlign = 'center'; g.font = 'bold 22px Georgia, serif'; g.fillText('ba be bi', w / 2, 30);
  g.font = 'bold 20px Georgia, serif'; g.fillText('bo bu by', w / 2, 56);
  g.font = 'bold 15px Georgia, serif'; g.fillText('THE DOG', w / 2, 80); g.fillText('A CAT', w / 2, 98);
};
/* la caja de arena de Lancaster: la arena alisada con las letras trazadas con el dedo */
const pArena = (g, w, h) => {
  g.fillStyle = '#e2cf9c'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) { g.fillStyle = i % 2 ? 'rgba(160,130,80,.25)' : 'rgba(255,245,215,.35)'; g.fillRect(h3(i, 3) * w, h3(i, 4) * h, 1.5, 1.5); }
  g.strokeStyle = '#a88a52'; g.lineWidth = 3; g.lineCap = 'round'; g.font = 'bold 22px Georgia, serif'; g.textAlign = 'center';
  g.strokeText('A', w * 0.2, h * 0.62); g.strokeText('B', w * 0.42, h * 0.62); g.strokeText('C', w * 0.64, h * 0.62); g.strokeText('D', w * 0.84, h * 0.62);
};
/* la esfera del reloj: blanca, los números romanos en marcas, las agujas en las ocho */
const pReloj = (g, w, h) => {
  g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4efe2'; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 3, 0, 7); g.fill();
  g.strokeStyle = '#2a2420'; g.lineWidth = 1.2; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 9, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.lineWidth = i % 3 ? 2 : 4; g.beginPath(); g.moveTo(w / 2 + Math.sin(a) * (w / 2 - 10), h / 2 - Math.cos(a) * (w / 2 - 10)); g.lineTo(w / 2 + Math.sin(a) * (w / 2 - 17), h / 2 - Math.cos(a) * (w / 2 - 17)); g.stroke(); }
  g.lineWidth = 3.5; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(-PI * 2 / 3) * 14, h / 2 - Math.cos(-PI * 2 / 3) * 14); g.stroke();
  g.lineWidth = 2.2; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 - 22); g.stroke();
  g.fillStyle = '#2a2420'; g.beginPath(); g.arc(w / 2, h / 2, 3, 0, 7); g.fill();
};
/* el libro del carácter abierto: los nombres a la izquierda y, por día, el color del taco */
const pRegistro = (g, w, h) => {
  g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(58,42,32,.6)'; g.fillRect(w / 2 - 1, 0, 2, h);
  const C = ['#2b2827', '#3d6aa8', '#e5c13d', '#c9c4b4'];
  for (let i = 0; i < 9; i++) { const y = 8 + i * 6.6; g.fillStyle = 'rgba(58,42,32,.7)'; g.fillRect(4, y, 18 + (i % 3) * 3, 1.6); g.fillRect(w / 2 + 4, y, 16 + (i % 2) * 5, 1.6);
    for (let d = 0; d < 4; d++) { g.fillStyle = C[Math.floor(h3(i, d, 2) * 4)]; g.fillRect(28 + d * 4, y - 1, 3, 3); g.fillStyle = C[Math.floor(h3(d, i, 5) * 4)]; g.fillRect(w / 2 + 26 + d * 4, y - 1, 3, 3); } }
};

/* ---------- los muebles, a la medida de la gente ---------- */
function mesa(K, W, D, alto = 0.4, { tapa = NL.maderaL, pata = NL.madera, mantel = null } = {}) {
  const g = grupo();
  pon(g, cj(K, W, 0.03, D, tapa), 0, alto - 0.015, 0);
  if (mantel) pon(g, cj(K, W + 0.03, 0.012, D + 0.03, mantel, O(0.0015)), 0, alto + 0.005, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, cj(K, 0.032, alto - 0.03, 0.032, pata, O(0.0015)), a * (W / 2 - 0.04), (alto - 0.03) / 2, b * (D / 2 - 0.04)));
  return g;
}
function banco(K, Lb = 0.6, alto = 0.2, D = 0.13, { tapa = NL.maderaL, pata = NL.madera } = {}) {
  const g = grupo();
  pon(g, cj(K, Lb, 0.03, D, tapa), 0, alto - 0.015, 0);
  [-1, 1].forEach(l => pon(g, cj(K, 0.03, alto - 0.03, D - 0.02, pata, O(0.0015)), l * (Lb / 2 - 0.06), (alto - 0.03) / 2, 0));
  pon(g, cj(K, Lb - 0.16, 0.02, 0.02, pata, ST), 0, alto * 0.35, 0);
  return g;
}
function silla(K, alto = 0.22) {
  const g = grupo();
  pon(g, cj(K, 0.16, 0.025, 0.16, NL.madera), 0, alto, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(g, cj(K, 0.022, alto, 0.022, NL.maderaD, ST), a * 0.065, alto / 2, b * 0.065));
  pon(g, cj(K, 0.16, 0.22, 0.02, NL.maderaD), 0, alto + 0.12, -0.07); pon(g, cj(K, 0.14, 0.03, 0.025, NL.madera), 0, alto + 0.22, -0.07);
  return g;
}
function tomo(K, w = 0.07, d = 0.1, e = 0.026, tapa = '#6a3a24') {
  const g = grupo();
  pon(g, cj(K, w, e, d, PAPEL, O(0.0012)), 0, e / 2, 0);
  pon(g, cj(K, w + 0.006, 0.006, d + 0.006, tapa, O(0.0012)), 0, 0.003, 0); pon(g, cj(K, w + 0.006, 0.006, d + 0.006, tapa, O(0.0012)), 0, e - 0.003, 0);
  pon(g, cj(K, 0.007, e, d + 0.006, tapa, O(0.0012)), -w / 2, e / 2, 0);
  return g;
}
function libroAbierto(K, w = 0.2, d = 0.14, mat = null) {
  const g = grupo();
  pon(g, cj(K, w, 0.012, d, '#5a3420', O(0.0012)), 0, 0.006, 0);
  if (mat) { const p = lamina(K, mat, w * 0.94, d * 0.9); p.rotation.x = -PI / 2; p.position.y = 0.02; g.add(p); }
  else [-1, 1].forEach(l => { const p = pon(g, cj(K, w * 0.46, 0.014, d * 0.92, PAPEL, O(0.001)), l * w * 0.24, 0.017, 0); p.rotation.z = -l * 0.07; });
  return g;
}
function cesta(K, r = 0.11, h = 0.1) {
  const g = grupo();
  pon(g, cil(K, r, r * 0.76, h, 12, '#b8894e'), 0, h / 2, 0);
  pon(g, K.malla(K.toro(r2(r), 0.012, PI * 2, 0.6), '#9a6f3a', O(0.0012)), 0, h, 0).rotation.x = PI / 2;
  const asa = pon(g, K.malla(K.toro(r2(r * 0.95), 0.011, PI, 0.6), '#9a6f3a', O(0.0012)), 0, h, 0); asa.rotation.set(0, PI / 2, 0);
  return g;
}
/* el caballete de pie con una lámina (mat): w × h la tabla, y0 donde empieza */
function caballete(K, mat, w, h, y0 = 0.3, { marco = NL.madera } = {}) {
  const g = grupo(), H = y0 + h + 0.08;
  [-1, 1].forEach(l => { const p = cj(K, 0.028, H, 0.028, marco, O(0.0015)); p.position.set(l * w * 0.4, H / 2, 0.02); p.rotation.z = -l * 0.06; g.add(p); });
  const p3 = cj(K, 0.026, H * 0.95, 0.026, NL.maderaD, O(0.0015)); p3.position.set(0, H * 0.46, -0.16); p3.rotation.x = -0.34; g.add(p3);
  pon(g, cj(K, w * 1.06, 0.03, 0.06, NL.maderaL, O(0.0015)), 0, y0 - 0.015, 0.04);
  const t = grupo(); t.position.set(0, y0, 0.03); t.rotation.x = -0.08; g.add(t);
  pon(t, cj(K, w, h, 0.022, NL.maderaD, O(0.0015)), 0, h / 2, 0);
  const cara = lamina(K, mat, w - 0.014, h - 0.014); cara.position.set(0, h / 2, 0.013); t.add(cara);
  return g;
}
/* el tablón sobre dos postes, con su cara (para el bando y el cartel de lectura) */
function tablon(K, mat, w, h, y0 = 0.35, { techito = true } = {}) {
  const g = grupo();
  [-1, 1].forEach(l => pon(g, cj(K, 0.04, y0 + h + 0.06, 0.04, NL.maderaD, O(0.0015)), l * (w / 2 + 0.01), (y0 + h + 0.06) / 2, 0));
  pon(g, cj(K, w + 0.04, h + 0.04, 0.025, NL.madera, O(0.0015)), 0, y0 + h / 2, 0);
  const cara = lamina(K, mat, w, h); cara.position.set(0, y0 + h / 2, 0.0135); g.add(cara);
  if (techito) { [-1, 1].forEach(l => { const t = cj(K, w * 0.58 + 0.04, 0.02, 0.12, NL.maderaD, O(0.0012)); t.position.set(l * w * 0.25, y0 + h + 0.1, 0.02); t.rotation.z = -l * 0.42; g.add(t); }); }
  return g;
}
/* el pizarrín de Lancaster: la pizarra chica con su marco de madera */
function pizarrin(K) { const g = grupo(); pon(g, cj(K, 0.1, 0.006, 0.075, '#3a4246', ST), 0, 0.005, 0); pon(g, cj(K, 0.11, 0.004, 0.085, NL.maderaL, ST), 0, 0.002, 0); return g; }

/* ---------- las obras de piedra a la vara de la gente (EP) ---------- */
/* el techo a dos aguas de pizarra (cumbrera a lo largo de x) con sus hastiales de piedra; W, D, H en metros de EP */
function techoDosAguas(K, W, D, H, { esc = EP, vuelo = 0.25, hastial = NL.parda } = {}) {
  const M = metros(esc), g = grupo(), a = M(W / 2 + 0.2), w = M(W / 2), b = M(D / 2 + vuelo), d = M(D / 2), Hh = M(H), y0 = -M(vuelo) * (H / (D / 2)), s = PIZ_M / esc;
  g.add(K.malla(poligonos([[[-a, y0, b], [a, y0, b], [a, Hh, 0], [-a, Hh, 0]], [[a, y0, -b], [-a, y0, -b], [-a, Hh, 0], [a, Hh, 0]], [[-a, y0, -b], [a, y0, -b], [a, y0, b], [-a, y0, b]]], s), matPizarra(K), O(0.0015)));
  g.add(K.malla(poligonos([[[w, 0, d], [w, 0, -d], [w, Hh * 0.97, 0]], [[-w, 0, -d], [-w, 0, d], [-w, Hh * 0.97, 0]]], s), hastial, O(0.0012)));
  pon(g, caja(K, r2(2 * a), r2(M(0.2)), r2(M(0.3)), NL.plomo, O(0.001)), 0, Hh + M(0.03), 0);
  return g;
}

/* ============================================================
   105 · LA HILANDERÍA DE DALE (1785): los molinos del tablero A, que llegan de a uno con sus tres ruedas en sus fosos.
   0: el Mill 1, el de David Dale (1785), con la obra del 2 marcada; 1: el Mill 2; 2: el Mill 3, el de seis pisos; 3: el
   Mill 4, la fila entera. Cada molino lleva sus tres fosos con el agua que cae del canal y su compuertita; donde todavía no
   hay molino, el patio tapa sus fosos (la valle deja los doce huecos de FOSOS) y la obra que sigue tiene sus estacas, su
   cordel, la piedra y la madera. La valle pone el canal, la toma, el patio y la pasarela (tablero.js, filaMolinos).
   ============================================================ */
export function hilanderia(K, n) {
  const P = pieza(A.hilanderia), M = M8;
  const fila = grupo(); fila.position.set(OX - A.hilanderia.x, 0, OZ - A.hilanderia.y); P.obj.add(fila);
  MOLINOS.forEach((m, i) => {
    if (i <= n) {
      const mo = molino(K, { esc: 8, largo: m.largo, ancho: 12, pisos: m.pisos, vanos: m.vanos, tono: m.tono, buhardillas: Math.max(2, Math.round(m.vanos / 3)), puerta: m.n === 4, semilla: m.n });
      mo.position.set(M(m.cx), 0, M(-6)); fila.add(mo);
      m.ruedas.forEach(xw => {
        const f = grupo(); f.position.set(M(xw), 0, 0); fila.add(f);
        const zc = (FOSO.muro + FOSO.z1) / 2, zr = zc - 0.4;
        [-1, 1].forEach(s => { f.add(piedra(K, FOSO.muro, HM, FOSO.z1, s * (FOSO.ancho / 2 + FOSO.muro / 2), 0.15 - HM / 2, FOSO.z1 / 2, { tono: 'parda', esc: 8, gr: 0.002 })); f.add(piedra(K, FOSO.muro + 0.14, 0.22, FOSO.z1, s * (FOSO.ancho / 2 + FOSO.muro / 2), 0.11, FOSO.z1 / 2, { tono: 'crema', esc: 8, gr: 0.0015 })); });
        f.add(piedra(K, FOSO.ancho, HM, FOSO.muro, 0, 0.15 - HM / 2, FOSO.muro / 2, { tono: 'parda', esc: 8, gr: 0.002 }));
        f.add(aguaTurba(K, FOSO.ancho, FOSO.z1 - FOSO.muro, 0, zc, { esc: 8, nivel: N_FOSO, flujo: [0, -1], vel: 0.25, losa: false }));
        const r = rueda(K, { esc: 8, r: RUEDA.r, ancho: RUEDA.ancho, vel: -0.06 - h3(xw, 1) * 0.02 }); r.position.set(0, M(RUEDA.y), M(zr)); f.add(r);
        const ca = caida(K, { esc: 8, ancho: 2.8, alto: 1.9, avance: 0.45 }); ca.rotation.y = PI; ca.position.set(0, M(N_LADE), M(FOSO.z1 - 0.02)); f.add(ca);
        const co = compuertaNL(K, 3.0); co.scale.setScalar(0.7); co.position.set(0, M(0.15), M(LADE.z0 + 0.4)); f.add(co);
      });
    } else {
      // el patio tapa los fosos de los molinos que faltan
      m.ruedas.forEach(xw => fila.add(suelo(K, FOSO.ancho + FOSO.muro * 2 + 0.02, FOSO.z1 + 0.02, xw, FOSO.z1 / 2, { esc: 8, tipo: 'patio', semilla: i + 3 })));
      if (i === n + 1) {   // la obra que sigue: las estacas y el cordel de su planta, la piedra apilada y la madera
        const o = grupo(); fila.add(o);
        [[m.x0, -12], [m.x1, -12], [m.x1, 0], [m.x0, 0]].forEach(([x, z]) => pon(o, K.malla(K.cilindro(r2(M(0.25)), r2(M(0.3)), r2(M(2.4)), 5), NL.maderaL, O(0.001)), M(x), M(1.2), M(z)));
        [[[m.x0, -12], [m.x1, -12]], [[m.x1, -12], [m.x1, 0]], [[m.x0, 0], [m.x1, 0]], [[m.x0, -12], [m.x0, 0]]].forEach(([[xa, za], [xb, zb]]) => { const c = caja(K, r2(Math.max(M(0.12), M(Math.abs(xb - xa)))), r2(M(0.1)), r2(Math.max(M(0.12), M(Math.abs(zb - za)))), '#efe6d2', ST); c.position.set(M((xa + xb) / 2), M(1.9), M((za + zb) / 2)); o.add(c); });
        for (let k = 0; k < 12; k++) o.add(piedra(K, 2.2, 1.1, 1.5, m.cx - 7 + (k % 4) * 2.3, 0.55 + Math.floor(k / 4) * 1.1, -6 + (k % 2) * 0.3, { tono: m.tono, esc: 8, gr: 0.0015 }));
        for (let k = 0; k < 6; k++) pon(o, K.malla(K.caja(r2(M(9)), r2(M(0.6)), r2(M(0.6))), NL.maderaL, O(0.0012)), M(m.cx + 5), M(0.3 + Math.floor(k / 3) * 0.6), M(-8 + (k % 3) * 0.8));
        const pl = K.malla(K.cilindro(r2(M(0.22)), r2(M(0.28)), r2(M(13)), 6), NL.maderaL, O(0.0012)); pl.position.set(M(m.cx + 1), M(6.5), M(-6)); o.add(pl);   // la cabria de la obra
        const br = K.malla(K.cilindro(r2(M(0.16)), r2(M(0.2)), r2(M(7)), 5), NL.madera, O(0.001)); br.position.set(M(m.cx - 1.6), M(11.2), M(-6)); br.rotation.z = 0.75; o.add(br);
      }
    }
  });
  vivir(P);
  return P;
}
/* lo que se mueve de una pieza (las ruedas, el agua que corre y cae): a P.vivos, que el mundo anima con P.anim(t, dt) */
function vivir(P) { const l = []; P.obj.traverse(o => { if (o.userData.animar) l.push(o); }); if (l.length) P.vivos.push((t, dt) => l.forEach(o => o.userData.animar(t, dt))); }

/* ============================================================
   106 · EL MONITOR SILENCIOSO: el taco de madera de cuatro caras de Owen (negro, malo; azul, indiferente; amarillo, bueno;
   blanco, excelente). A la entrada de la hilandería, junto a la pasarela, como recurso del juego (el real colgaba junto a
   cada puesto y medía unos 5 × 2,5 cm): 0, un taco colgado de un poste; 1, el tablero con los cuatro colores; 2, el
   tablero de los puestos con su alerito (dos hileras de tacos, cada uno con su tarjeta); 3, junto al tablero, el pupitre
   alto del encargado con el libro del carácter, donde se anotaba cada día el color de cada uno. Mira a +z.
   ============================================================ */
const COLORES = ['negro', 'azul', 'amarillo', 'blanco'];
export function monitor(K, n) {
  const P = pieza(A.monitor);
  if (n === 0) {   // el poste con su brazo y un taco colgado, y la piedra al pie
    const g = grupo();
    pon(g, cj(K, 0.05, 0.92, 0.05, NL.maderaD, O(0.0015)), 0, 0.46, 0);
    pon(g, cj(K, 0.26, 0.04, 0.04, NL.madera, O(0.0012)), 0.1, 0.86, 0);
    const t = monitorSilencioso(K, 'amarillo', { esc: 8, tam: 1.5 }); t.position.set(0.18, 0.84, 0.0); g.add(t);
    pon(g, cj(K, 0.03, 0.03, 0.03, NL.hierro, ST), 0.05, 0.84, 0.02);
    pon(g, K.malla(K.roca(0.07, 3), NL.roca, O(0.0015)), -0.04, 0.03, 0.05).scale.set(1.3, 0.6, 1);
    en(P, g, -0.05, -0.02, 0.15);
    return P;
  }
  const W = n >= 2 ? 1.0 : 0.62, H = n >= 2 ? 0.52 : 0.36, filas = n >= 2 ? 2 : 1, por = n >= 2 ? 5 : 4;
  const g = grupo();
  [-1, 1].forEach(s => pon(g, cj(K, 0.055, 0.42 + H + 0.08, 0.055, NL.maderaD, O(0.0015)), s * (W / 2 + 0.03), (0.42 + H + 0.08) / 2, 0));
  pon(g, K.malla(K.caja(r2(W), r2(H), 0.035), matTablas(K, W, H, 'madera'), O(0.0015)), 0, 0.42 + H / 2, 0.01);
  pon(g, cj(K, W + 0.04, 0.03, 0.05, NL.maderaD, O(0.001)), 0, 0.42 - 0.015, 0.02);                       // el listón de abajo
  // la franja de los cuatro colores arriba (la cara de cada uno, en orden: negro, azul, amarillo, blanco)
  COLORES.forEach((c, i) => pon(g, cj(K, W * 0.2, 0.05, 0.008, { negro: '#2b2827', azul: '#3d6aa8', amarillo: '#e5c13d', blanco: '#f6f3ea' }[c], ST), (i - 1.5) * W * 0.22, 0.42 + H - 0.05, 0.032));
  for (let f = 0; f < filas; f++) for (let k = 0; k < por; k++) {
    const x = (k - (por - 1) / 2) * (W / (por + 0.4)), y = 0.42 + H - 0.13 - f * 0.22;
    const c = n === 1 ? COLORES[k] : COLORES[Math.floor(h3(f, k, 4) * 4)];
    const t = monitorSilencioso(K, c, { esc: 8, tam: n === 1 ? 1.55 : 1.3 }); t.position.set(x, y, 0.035); g.add(t);
    pon(g, cj(K, 0.09, 0.03, 0.006, '#f1ead8', ST), x, y - 0.12, 0.03);                                     // la tarjetita del puesto
  }
  if (n >= 2) {   // el alerito de tablas y las ménsulas
    const al = cj(K, W + 0.18, 0.025, 0.22, NL.maderaD, O(0.0012)); al.position.set(0, 0.42 + H + 0.1, 0.04); al.rotation.x = 0.35; g.add(al);
    [-1, 1].forEach(s => { const me = cj(K, 0.03, 0.03, 0.16, NL.madera, ST); me.position.set(s * (W / 2 + 0.03), 0.42 + H + 0.04, 0.06); me.rotation.x = 0.6; g.add(me); });
    pon(g, cj(K, W + 0.1, 0.05, 0.08, NL.madera, O(0.001)), 0, 0.36, 0.06);                                // el estante de los tacos de repuesto
    for (let k = 0; k < 4; k++) { const t = monitorSilencioso(K, COLORES[(k + 1) % 4], { esc: 8, tam: 1.0 }); t.rotation.x = PI / 2; t.position.set(-0.3 + k * 0.2, 0.4, 0.06); g.add(t); }
  }
  en(P, g, 0, 0, 0);
  if (n >= 3) {   // el pupitre alto del encargado con el libro del carácter abierto, el tintero, la pluma y el taburete
    const p = grupo(), Hd = 0.5;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => pon(p, cj(K, 0.035, Hd, 0.035, NL.maderaD, O(0.0012)), a * 0.15, Hd / 2, b * 0.1));
    const tapa = grupo(); tapa.position.set(0, Hd + 0.03, 0); tapa.rotation.x = 0.3; p.add(tapa);
    pon(tapa, cj(K, 0.38, 0.05, 0.28, NL.madera), 0, 0, 0);
    const lib = libroAbierto(K, 0.26, 0.18, matTex(K, 'nl-registro', textura('nl-registro', 96, 64, pRegistro))); lib.position.y = 0.03; tapa.add(lib);
    pon(p, cj(K, 0.4, 0.03, 0.06, NL.maderaD, O(0.001)), 0, Hd + 0.09, -0.15);
    pon(p, cil(K, 0.018, 0.022, 0.04, 8, '#2f3a4a'), 0.15, Hd + 0.13, -0.15);
    const pl = pon(p, cj(K, 0.003, 0.003, 0.12, '#efe9da', ST), 0.15, Hd + 0.18, -0.15); pl.rotation.set(0.5, 0.4, 0);
    pon(p, cj(K, 0.36, 0.025, 0.2, NL.maderaD, ST), 0, 0.14, 0);                                          // la tabla de abajo, con más libros
    pon(p, tomo(K, 0.12, 0.16, 0.04, '#6a3a24'), -0.06, 0.155, 0); pon(p, tomo(K, 0.11, 0.15, 0.035, '#46607a'), 0.08, 0.155, 0.01);
    en(P, p, -0.82, -0.12, 0.35);
    const ta = grupo(); pon(ta, cil(K, 0.07, 0.07, 0.025, 10, NL.maderaL), 0, 0.34, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094, q = cj(K, 0.022, 0.34, 0.022, NL.madera, ST); q.position.set(Math.sin(a) * 0.05, 0.17, Math.cos(a) * 0.05); q.rotation.set(Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12); ta.add(q); }
    en(P, ta, -0.66, 0.16, 0);
    const fa = grupo(); pon(fa, cj(K, 0.02, 0.2, 0.02, NL.hierro, ST), 0, 0.1, 0); pon(fa, cj(K, 0.08, 0.1, 0.08, '#e9c56a', { sinTinta: true, emissive: '#c98a2a', emissiveIntensity: 0.35 }), 0, 0.25, 0); pon(fa, cono(K, 0.06, 0.05, 4, NL.hierro), 0, 0.325, 0);   // el farol colgado del poste
    fa.position.set(0.56, 0.62, 0.06); P.obj.add(fa);
  }
  return P;
}
const cono = (K, r, h, n, color, o = O(0.0012)) => K.malla(K.cono(r2(r), r2(h), n), color, o);

/* ============================================================
   107 · LA ESCUELA DE PÁRVULOS (1816-1817): los de 2 a 6 años, con canto, baile, marcha, relatos y conversación con láminas
   y objetos. 0, el corro en el prado: el círculo pisado en el pasto, la lámina del león en su caballete, la cesta de las
   cosas y el tocón donde el maestro dejó la flauta; 1, el patio de juego con su cerca y su portillo, el banco con la flauta y
   el sombrero, y el arbolito; 2, la sala de piedra con su techo de pizarra, su puerta y sus ventanas; 3, la ventana alta en
   el hastial, la espadaña con su campanita, la chimenea y el porche con la lámina de la vaca. La sala va atrás (−z); el
   corro, adelante.
   ============================================================ */
export function parvulos(K, n) {
  const P = pieza(A.parvulos);
  // el círculo pisado en el pasto
  const ci = grupo(); [['#c9b98f', 0.36, 0.003], ['#d6c79f', 0.29, 0.006], ['#a9bf7c', 0.21, 0.009]].forEach(([c, r, y]) => pon(ci, K.malla(K.cilindro(r, r, 0.006, 20), c, { sinTinta: true, sombra: false }), 0, y, 0));
  en(P, ci, 0.05, 0.34);
  const leon = matTex(K, 'nl-lamina-leon-v', texLamina('lion'));
  en(P, caballete(K, leon, 0.34, 0.27, 0.32), -0.48, 0.02, 0.55);
  const ce = grupo(); ce.add(cesta(K, 0.09, 0.08)); [['#f1e4d4', -0.02, 0.02], ['#8a6a3e', 0.03, -0.02], ['#c9c2b4', 0.0, 0.04]].forEach(([c, x, z]) => pon(ce, esf(K, 0.026, c, O(0.0008), 0.4), x, 0.085, z));
  en(P, ce, 0.5, 0.42);
  if (n === 0) { const to = grupo(); pon(to, cil(K, 0.07, 0.085, 0.14, 9, NL.tronco), 0, 0.07, 0); pon(to, cil(K, 0.06, 0.06, 0.01, 9, NL.maderaL, ST), 0, 0.142, 0); const f = flautita(K); f.position.set(0, 0.155, 0); f.rotation.y = 0.5; to.add(f); en(P, to, 0.42, -0.12); }
  if (n >= 1) {
    // la cerca de rodrigones con su portillo (adelante y a los lados), el banco con la flauta y el sombrero, el arbolito
    const ce2 = grupo(), lado = (x0, z0, x1, z1, hueco = null) => { const L = Math.hypot(x1 - x0, z1 - z0), nP = Math.max(2, Math.round(L / 0.18)); for (let i = 0; i <= nP; i++) { const f = i / nP, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if (hueco && Math.abs(x - hueco) < 0.13) continue; pon(ce2, cj(K, 0.03, 0.26, 0.03, NL.maderaD, O(0.0012)), x, 0.13, z); } [0.09, 0.2].forEach(y => { const r = cj(K, L, 0.022, 0.02, NL.madera, O(0.0012)); r.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); ce2.add(r); }); };
    lado(-0.68, 0.72, 0.68, 0.72, 0.05); lado(0.68, -0.12, 0.68, 0.72); lado(-0.68, -0.12, -0.68, 0.72);
    en(P, ce2, 0, 0);
    const b = banco(K, 0.5, 0.2, 0.13); const f = flautita(K); f.position.set(-0.08, 0.215, 0.0); f.rotation.y = 0.1; b.add(f);
    const so = grupo(); pon(so, cil(K, 0.07, 0.07, 0.008, 12, NL.pardoD, O(0.0008)), 0, 0.004, 0); pon(so, cil(K, 0.04, 0.045, 0.05, 10, NL.pardoD, O(0.0008)), 0, 0.03, 0); so.position.set(0.14, 0.2, 0); b.add(so);
    en(P, b, 0.18, -0.06, 0);
    const ar = grupo(); pon(ar, cil(K, 0.022, 0.03, 0.42, 6, NL.tronco), 0, 0.21, 0); [[0, 0.52, 0, 0.2, NL.fresno], [0.1, 0.48, 0.05, 0.13, '#82a95b'], [-0.09, 0.46, -0.04, 0.13, '#5b8040'], [0.02, 0.64, 0.02, 0.12, '#93b86a']].forEach(([x, y, z, r, c]) => { const m = esf(K, r, c, O(0.003), 0.6); m.position.set(x, y, z); m.scale.y = 0.85; ar.add(m); });
    en(P, ar, -0.56, -0.02);
  }
  if (n >= 2) {   // la sala: piedra parda, techo de pizarra a dos aguas, la puerta al frente y dos ventanas (EP: la puerta deja pasar a una persona)
    const S = salaPiedra(K, n >= 3); S.position.set(0.0, 0, -0.56); P.obj.add(S);
  }
  return P;
}
/* la flauta sobre el banco o el tocón, a la vara de la gente (más larga que la real, para que se lea) */
function flautita(K) {
  const g = grupo(), t = cil(K, 0.011, 0.01, 0.2, 7, '#d9ab66', O(0.001)); t.rotation.z = PI / 2; t.position.y = 0.011; g.add(t);
  [-0.09, -0.04, 0.09].forEach(x => { const a = cil(K, 0.014, 0.014, 0.012, 7, '#5a3d25', ST); a.rotation.z = PI / 2; a.position.set(x, 0.011, 0); g.add(a); });
  return g;
}
/* la sala de párvulos a la vara de la gente: W × D × H en metros de EP; con `alta`, la ventana alta en el hastial del este,
   la espadaña con su campanita, la chimenea del oeste y el porche */
function salaPiedra(K, alta) {
  const M = MP, g = grupo(), W = 4.6, D = 2.3, H = 3.5;
  g.add(piedra(K, W, H, D, 0, H / 2, 0, { tono: 'parda', esc: EP, gr: 0.002 }));
  g.add(piedra(K, W + 0.14, 0.45, D + 0.14, 0, 0.22, 0, { tono: 'arenisca', esc: EP, gr: 0.0015 }));
  g.add(piedra(K, W + 0.2, 0.2, D + 0.2, 0, H - 0.1, 0, { tono: 'crema', esc: EP, gr: 0.0012 }));
  enCara(g, puertaNL(K, 1.15, 2.75, { esc: EP, color: NL.verdeR }), 'z', 1, D / 2, -0.4, 0.05, EP);
  g.add(piedra(K, 1.7, 0.18, 0.5, -0.4, 0.09, D / 2 + 0.25, { tono: 'crema', esc: EP, gr: 0.001 }));
  [-1.75, 1.25].forEach(x => enCara(g, ventanaGuillotina(K, 0.9, 1.35, { esc: EP }), 'z', 1, D / 2, x, 1.05, EP));
  enCara(g, ventanaGuillotina(K, 0.9, 1.35, { esc: EP }), 'x', 1, W / 2, 0, 1.05, EP);
  const te = techoDosAguas(K, W, D, 1.7, { esc: EP, vuelo: 0.25 }); te.position.y = M(H); g.add(te);
  if (alta) {
    // la ventana alta: en el hastial del este, sobre la ventana de abajo, con su repisa de piedra
    enCara(g, ventanaGuillotina(K, 0.62, 0.8, { esc: EP, marco: NL.areniscaL }), 'x', 1, W / 2, 0, H + 0.12, EP);
    // la espadaña sobre el hastial del este, con su campanita y su remate
    const es = grupo(); es.add(piedra(K, 0.25, 1.15, 0.9, 0, 0.58, 0, { tono: 'crema', esc: EP, gr: 0.0012 }));
    pon(es, caja(K, r2(M(0.27)), r2(M(0.45)), r2(M(0.5)), NL.hueco, ST), 0, M(0.68), 0);
    const ca = K.malla(K.cono(r2(M(0.17)), r2(M(0.32)), 8), NL.laton, O(0.0008)); ca.position.set(0, M(0.66), 0); es.add(ca);
    pon(es, caja(K, r2(M(0.35)), r2(M(0.14)), r2(M(1.05)), NL.areniscaL, O(0.001)), 0, M(1.2), 0);
    es.position.set(M(W / 2 - 0.15), M(H + 1.6), 0); g.add(es);
    // la chimenea del oeste
    g.add(piedra(K, 0.6, 1.4, 0.75, -W / 2 + 0.45, H + 1.5, 0, { tono: 'parda', esc: EP, gr: 0.0012 }));
    [-0.12, 0.14].forEach(z => pon(g, K.malla(K.cilindro(r2(M(0.11)), r2(M(0.13)), r2(M(0.35)), 6), '#a9603f', ST), M(-W / 2 + 0.45), M(H + 2.35), M(z)));
    // el porche de tablas sobre dos postes, delante de la puerta, con la lámina de la vaca al lado
    const po = grupo(); [-0.75, 0.75].forEach(x => pon(po, caja(K, r2(M(0.14)), r2(M(2.6)), r2(M(0.14)), NL.maderaD, O(0.0012)), M(x), M(1.3), M(0.85)));
    const tp = K.malla(K.caja(r2(M(1.9)), r2(M(0.1)), r2(M(1.1))), matTablas(K, M(1.9), M(1.1), 'madera'), O(0.0012)); tp.position.set(0, M(2.75), M(0.45)); tp.rotation.x = 0.22; po.add(tp);
    po.position.set(M(-0.4), 0, M(D / 2)); g.add(po);
    const vaca = lamina(K, matTex(K, 'nl-lamina-vaca-v', texLamina('cow')), M(0.95), M(0.78)); vaca.position.set(M(0.55), M(1.85), M(D / 2 + 0.03)); g.add(vaca);
    pon(g, caja(K, r2(M(1.02)), r2(M(0.85)), r2(M(0.04)), NL.maderaD, O(0.0008)), M(0.55), M(1.85), M(D / 2 + 0.01));
    // las jardineras bajo las ventanas
    [-1.75, 1.25].forEach(x => { pon(g, caja(K, r2(M(1.0)), r2(M(0.3)), r2(M(0.3)), NL.madera, O(0.0008)), M(x), M(0.9), M(D / 2 + 0.17)); [-0.3, -0.1, 0.1, 0.3].forEach((dx, i) => pon(g, esf(K, M(0.13), ['#e3b2b8', '#e8c04a', '#f2efe6', '#c24a5a'][i], ST, 0.4), M(x + dx), M(1.12), M(D / 2 + 0.17))); });
  }
  return g;
}

/* ============================================================
   108 · EL INSTITUTE FOR THE FORMATION OF CHARACTER (abrió el 1 de enero de 1816; HES LB37049): el edificio del tablero A
   (34 × 13 m, 3 pisos, 10 vanos) a 8 m por baldosa. 0, la planta baja en obra con su andamio y la piedra apilada; 1, los
   tres pisos con sus ventanas y las cerchas del techo, la cabria arriba; 2, el techo a cuatro aguas de pizarra con sus
   chimeneas (el cuerpo de la casa entero, la puerta todavía sin escalinata); 3, el cuerpo central de tres vanos adelantado
   con su frontón y su óculo, la puerta con su escalinata y la explanada de la marcha con su muro bajo y su portón. La
   VENTANA ALTA del secreto (la del segundo piso, costado este, la de adelante) lleva su propio vidrio desde la etapa 1
   (userData.ventanaSecreto), como en tablero.js. El ancla es la puerta; el edificio queda 1,175 baldosas atrás.
   ============================================================ */
export function institute(K, n) {
  const P = pieza(A.institute), M = M8, esc = 8;
  const g = grupo(); g.position.set(INS_C.x - A.institute.x, 0, INS_C.y - A.institute.y); P.obj.add(g);
  const { L, D, hB, h1, h2, vanos } = INS, alto = hB + h1 + h2, paso = L / vanos, zf = D / 2, xf = L / 2;
  const xs = [...Array(vanos)].map((_, i) => -L / 2 + paso * (i + 0.5)), C0 = 4, C1 = 6, xc0 = xs[C0] - paso / 2, xc1 = xs[C1] + paso / 2, xc = (xc0 + xc1) / 2, wc = xc1 - xc0, sale = 0.7, zs = [-4.5, -1.5, 1.5, 4.5];
  const centro = n >= 3, zfr = i => (centro && i >= C0 && i <= C1 ? zf + sale : zf);
  const altoHoy = n === 0 ? hB + 1.4 : alto;
  g.add(piedra(K, L, altoHoy, D, 0, altoHoy / 2, 0, { tono: 'arenisca', esc }));
  g.add(piedra(K, L + 0.24, 0.8, D + 0.24, 0, 0.4, 0, { tono: 'parda', esc, gr: 0.002 }));
  const pisos = [{ y: 1.05, h: 2.0 }, { y: hB + 0.55, h: 2.7 }, { y: hB + h1 + 0.5, h: 1.75 }];
  const xP = xs[5];
  if (n === 0) {
    // la planta baja con sus ventanas, el primer piso empezado (sin ventanas aún), el andamio del frente y del costado
    xs.forEach((x, i) => { if (i !== 5) enCara(g, ventanaGuillotina(K, 1.2, 2.0, { esc }), 'z', 1, zf, x, 1.05, esc); });
    zs.forEach(z => enCara(g, ventanaGuillotina(K, 1.2, 2.0, { esc }), 'x', 1, xf, z, 1.05, esc));
    const an = andamio(K, 13, hB + 2.6, { esc, sale: 1.6, pisos: 2 }); an.position.set(M(-8.5), 0, M(zf)); g.add(an);
    const an2 = andamio(K, 6.5, hB + 2.6, { esc, sale: 1.6, pisos: 2, escalera: false }); an2.rotation.y = PI / 2; an2.position.set(M(xf), 0, M(-2.6)); g.add(an2);
    for (let k = 0; k < 12; k++) g.add(piedra(K, 1.5, 0.8, 1.1, xf + 4 + (k % 3) * 1.6, 0.4 + Math.floor(k / 6) * 0.8, 3.5 + Math.floor((k % 6) / 3) * 1.3, { tono: 'arenisca', esc, gr: 0.0015 }));
    for (let k = 0; k < 6; k++) pon(g, K.malla(K.caja(r2(M(6)), r2(M(0.45)), r2(M(0.45))), NL.maderaL, O(0.0012)), M(-xf - 4.2), M(0.25 + Math.floor(k / 3) * 0.45), M(1 + (k % 3) * 0.6));
  } else {
    pisos.forEach(({ y, h }, p) => {
      xs.forEach((x, i) => { if (p === 0 && i === 5) return; enCara(g, ventanaGuillotina(K, 1.2, h, { esc }), 'z', 1, zfr(i), x, y, esc); });
      zs.forEach(z => enCara(g, ventanaGuillotina(K, 1.2, h, { esc }), 'x', 1, xf, z, y, esc));
    });
    [hB, hB + h1].forEach(y => { pon(g, caja(K, r2(M(L + 0.12)), r2(M(0.22)), r2(M(0.16)), NL.areniscaL, O(0.0012)), 0, M(y - 0.05), M(zf + 0.08)); pon(g, caja(K, r2(M(0.16)), r2(M(0.22)), r2(M(D + 0.12)), NL.areniscaL, O(0.0012)), M(xf + 0.08), M(y - 0.05), 0); });
    // el vidrio de la ventana alta del secreto (se enciende de noche: maquetas.js, ventanaSecreto)
    const s = { x: M(xf + 0.1), y: M(pisos[2].y + pisos[2].h / 2), z: M(4.5), w: M(1.2), h: M(pisos[2].h) };
    const vs = K.malla(K.caja(0.004, r2(s.h * 0.92), r2(s.w * 0.85)), NL.vidrio, ST); vs.position.set(s.x, s.y, s.z); vs.userData.vivo = true; vs.userData.ventanaSecreto = true; vs.name = 'ventana-secreto'; g.add(vs);
  }
  if (n === 1) {
    // las cerchas de madera sobre los muros, la viga de cumbrera, la cabria y el andamio arriba
    const k = 4.4 / (D / 2);
    for (let i = 0; i <= 8; i++) {
      const x = -L / 2 + 1 + i * (L - 2) / 8, ch = grupo(); ch.position.set(M(x), M(alto), 0); g.add(ch);
      [-1, 1].forEach(sd => { const pa = K.malla(K.caja(r2(M(0.3)), r2(M(Math.hypot(D / 2, 4.4))), r2(M(0.3))), NL.maderaL, O(0.0012)); pa.position.set(0, M(2.2), sd * M(D / 4)); pa.rotation.x = sd * Math.atan2(D / 2, 4.4); ch.add(pa); });
      pon(ch, caja(K, r2(M(0.3)), r2(M(0.3)), r2(M(D)), NL.madera, O(0.0012)), 0, M(0.2), 0);
    }
    pon(g, caja(K, r2(M(L - 1.6)), r2(M(0.35)), r2(M(0.35)), NL.madera, O(0.0012)), 0, M(alto + 4.4), 0);
    const an = andamio(K, 14, alto - 1, { esc, sale: 1.6, pisos: 3 }); an.position.set(M(6), 0, M(zf)); g.add(an);
    const ca = grupo(); ca.position.set(M(xf - 4), M(alto), M(2)); g.add(ca);
    pon(ca, K.malla(K.cilindro(r2(M(0.18)), r2(M(0.22)), r2(M(9)), 6), NL.maderaL, O(0.0012)), 0, M(4.5), 0);
    const pl = K.malla(K.cilindro(r2(M(0.12)), r2(M(0.15)), r2(M(6)), 5), NL.madera, O(0.001)); pl.position.set(M(2.2), M(7.5), 0); pl.rotation.z = -0.9; ca.add(pl);
    ca.add(piedra(K, 1.0, 0.7, 1.2, 4.3, 5.4, 0, { tono: 'arenisca', esc, gr: 0.0012 }));
    pon(ca, K.malla(K.cilindro(r2(M(0.04)), r2(M(0.04)), r2(M(3.4)), 3), '#d9cfb8', ST), M(4.3), M(7.6), 0);
  }
  if (n >= 2) {
    g.add(piedra(K, L + 0.6, 0.5, D + 0.6, 0, alto - 0.22, 0, { tono: 'crema', esc, gr: 0.002 }));
    const t = techoPizarra(K, L, D, 4.4, { esc, vuelo: 0.4 }); t.position.y = M(alto); g.add(t);
    [[-11, -1.4], [-4.5, 1.6], [6.5, 1.6], [12, -1.4]].forEach(([x, z]) => { const y0 = alto + 4.4 * (1 - Math.abs(z) / (D / 2)) - 0.6; g.add(piedra(K, 0.9, 2.6, 1.8, x, y0 + 1.3, z, { tono: 'parda', esc, gr: 0.0015 }));
      [-0.45, 0.45].forEach(dz => pon(g, K.malla(K.cilindro(r2(M(0.18)), r2(M(0.22)), r2(M(0.7)), 6), '#a9603f', ST), M(x), M(y0 + 2.9), M(z + dz))); });
  }
  if (n === 2) enCara(g, puertaNL(K, 1.8, 3.0, { esc, color: '#4c5a52' }), 'z', 1, zf, xP, 0.1, esc);
  if (n >= 3) {
    // el cuerpo central adelantado, con su cornisa, el frontón con su óculo, la puerta con su luneto y la escalinata
    g.add(piedra(K, wc, alto, sale, xc, alto / 2, zf + sale / 2, { tono: 'crema', esc }));
    g.add(piedra(K, wc + 0.6, 0.5, sale + 0.3, xc, alto - 0.22, zf + sale / 2 + 0.15, { tono: 'crema', esc, gr: 0.002 }));
    [hB, hB + h1].forEach(y => pon(g, caja(K, r2(M(wc + 0.12)), r2(M(0.22)), r2(M(0.16)), NL.areniscaL, O(0.0012)), M(xc), M(y - 0.05), M(zf + sale + 0.08)));
    const hfr = 3.0, sh = new THREE.Shape(); sh.moveTo(-M(wc / 2 + 0.3), 0); sh.lineTo(M(wc / 2 + 0.3), 0); sh.lineTo(0, M(hfr)); sh.closePath();
    const fr = K.malla(propia(new THREE.ExtrudeGeometry(sh, { depth: M(0.9), bevelEnabled: false })), NL.areniscaL, O(0.002)); fr.position.set(M(xc), M(alto), M(zf + sale - 0.75)); g.add(fr);
    const ocu = K.malla(K.cilindro(r2(M(0.55)), r2(M(0.55)), r2(M(0.1)), 14), NL.vidrio, O(0.0012)); ocu.rotation.x = PI / 2; ocu.position.set(M(xc), M(alto + 1.05), M(zf + sale + 0.17)); g.add(ocu);
    const zP = zf + sale;
    enCara(g, puertaNL(K, 1.8, 3.0, { esc, color: '#4c5a52' }), 'z', 1, zP, xP, 0.75, esc);
    const lu = K.malla(propia(new THREE.CylinderGeometry(M(0.95), M(0.95), M(0.1), 12, 1, false, -PI / 2, PI)), NL.vidrio, O(0.0008)); lu.rotation.x = PI / 2; lu.position.set(M(xP), M(3.85), M(zP + 0.06)); g.add(lu);
    for (let k = 0; k < 3; k++) g.add(piedra(K, 3.6 - k * 0.3, 0.25, 1.6 - k * 0.45, xP, 0.125 + k * 0.25, zP + 0.8 - k * 0.22, { tono: 'crema', esc, gr: 0.0012 }));
    // la explanada de grava (en baldosas del tablero, relativa al ancla), con el muro bajo de adelante y los pilares del portón
    const E = EXPLANADA, ex = grupo(), w = E.x1 - E.x0, d = E.y1 - E.y0; ex.position.set(E.c.x - A.institute.x, 0, E.c.y - A.institute.y); P.obj.add(ex);
    pon(ex, K.malla(K.caja(r2(w), 0.012, r2(d)), '#ddd2b8', { sinTinta: true, sombra: false }), 0, 0.006, 0);
    for (let i = 0; i < 26; i++) pon(ex, K.malla(K.caja(0.05, 0.004, 0.05), i % 2 ? '#c9bea5' : '#e6dcc4', { sinTinta: true, sombra: false }), (h3(i, 2) - 0.5) * w * 0.9, 0.014, (h3(i, 3) - 0.5) * d * 0.9);
    const px = 0;   // el portón al medio, como en tablero.js
    [[-w / 2, px - 0.28], [px + 0.28, w / 2]].forEach(([a, b]) => ex.add(piedra(K, (b - a) * 8, 0.9, 0.5, (a + b) * 4, 0.45, d * 4, { tono: 'parda', esc: 8, gr: 0.0012 })));
    ex.add(piedra(K, 0.5, 0.9, d * 8, w / 2 * 8, 0.45, 0, { tono: 'parda', esc: 8, gr: 0.0012 }));
    /* el muro del oeste, con el portillo por donde entran los que la campana manda a la escuela (el camino marcado, epoca18) */
    const pz = PORTILLO_Z - E.c.y, a0 = -d / 2, a1 = pz - 0.19, b0 = pz + 0.19, b1 = d / 2;
    [[a0, a1], [b0, b1]].forEach(([u, v]) => ex.add(piedra(K, 0.5, 0.9, (v - u) * 8, -w / 2 * 8, 0.45, (u + v) * 4, { tono: 'parda', esc: 8, gr: 0.0012 })));
    [a1, b0].forEach(z => ex.add(piedra(K, 0.7, 1.4, 0.7, -w / 2 * 8, 0.7, z * 8, { tono: 'crema', esc: 8, gr: 0.0012 })));
    [-1, 1].forEach(s => { ex.add(piedra(K, 0.8, 1.9, 0.8, (px + s * 0.28) * 8, 0.95, d * 4, { tono: 'crema', esc: 8, gr: 0.0012 })); pon(ex, K.malla(K.esfera(r2(M(0.45)), 0.5), NL.areniscaL, O(0.0008)), (px + s * 0.28), M(2.2), d / 2); });
    // el óvalo de la marcha, pisado en la grava
    const ov = K.malla(K.toro(1, 0.035, PI * 2, 1.4), '#cbbd9e', { sinTinta: true, sombra: false }); ov.rotation.x = PI / 2; ov.scale.set(1.75, 0.8, 1); ov.position.set(0, 0.016, 0); ex.add(ov);
    /* 4 (el segundo pulido, en el juego: epoca18 arma el Institute aprendido desde la etapa 2): los bancos contra el muro del este,
       donde se sientan los mayores a mirar la marcha, y los faroles de aceite del portón (en 1816 no hay gas en la aldea) */
    if (n >= 4) {
      [-0.75, 0, 0.75].forEach(z => { const b = banco(K, 0.6, 0.2, 0.13); b.position.set(w / 2 - 0.16, 0, z); b.rotation.y = -PI / 2; ex.add(b); });
      [-1, 1].forEach(sd => { const f = grupo(); pon(f, cj(K, 0.035, 0.62, 0.035, NL.hierro, O(0.001)), 0, 0.31, 0); pon(f, cj(K, 0.09, 0.11, 0.09, '#e9c56a', { sinTinta: true, emissive: '#c98a2a', emissiveIntensity: 0.35 }), 0, 0.67, 0); pon(f, cono(K, 0.07, 0.06, 4, NL.hierro), 0, 0.75, 0); f.position.set(sd * 0.5, 0, d / 2 - 0.14); ex.add(f); });
    }
    /* 5 (el tercer pulido): los tilos jóvenes en las esquinas de adelante y, junto a la puerta, el caballete con la lámina grande */
    if (n >= 5) {
      [-1, 1].forEach(sd => { const a = grupo(); pon(a, cil(K, 0.025, 0.035, 0.46, 6, NL.tronco), 0, 0.23, 0); [[0, 0.58, 0, 0.21, '#7da452'], [0.1, 0.52, 0.05, 0.14, '#6a9447'], [-0.09, 0.5, -0.04, 0.14, '#8db561']].forEach(([x, y, z, r, c]) => { const m = esf(K, r, c, O(0.003), 0.6); m.position.set(x, y, z); a.add(m); }); a.position.set(sd * (w / 2 - 0.32), 0, d / 2 - 0.3); ex.add(a); });
      en(P, caballete(K, matTex(K, 'nl-lamina-caballo-i', texLamina('horse')), 0.4, 0.32, 0.34), -0.62, 0.3, 0.35);
    }
  }
  return P;
}

/* ============================================================
   109 · LOS MONITORES DE LANCASTER: lo que Owen miró y no siguió (lo apoyó y lo recibió en Glasgow en 1812). Un maestro y
   cientos de alumnos: los mayores, los monitores, enseñan a los menores de pie en semicírculo ante un cartel de lectura
   colgado. 0, el cartel en su tablón, el semicírculo marcado en el suelo y el puntero; 1, el banco largo y la caja de arena
   donde los más chicos trazan las letras, con los pizarrines; 2, otra estación con su cartel y su semicírculo, y el
   taburete alto del monitor y la tabla de los premios; 3, al fondo, el cobertizo de tablas a un agua que cubre los bancos
   (las estaciones quedan al aire, a la vista) y el estrado del maestro con su campana. En la calle: sin pupitres modernos.
   ============================================================ */
export function lancaster(K, n) {
  const P = pieza(A.lancaster);
  const mLec = matTex(K, 'nl-lectura', textura('nl-lectura', 128, 108, pLectura));
  const estacion = (x, z, ry) => {
    const g = grupo(); g.position.set(x, 0, z); g.rotation.y = ry; P.obj.add(g);
    g.add(tablon(K, mLec, 0.46, 0.4, 0.6, { techito: false }));
    const arc = K.malla(K.toro(0.36, 0.016, PI, 1.2), '#efe8d6', { sinTinta: true, sombra: false }); arc.rotation.x = PI / 2; arc.rotation.z = PI; arc.position.set(0, 0.008, 0.18); arc.scale.set(1, 1, 1); g.add(arc);   // el semicírculo marcado
    for (let i = 0; i <= 8; i++) { const a = PI * i / 8; pon(g, K.malla(K.cilindro(0.018, 0.018, 0.006, 8), '#8a7a62', ST), Math.cos(a) * 0.36, 0.01, 0.18 + Math.sin(a) * 0.36); }   // los clavos de los puestos
    const pu = cj(K, 0.012, 0.5, 0.012, NL.maderaD, ST); pu.position.set(0.25, 0.25, 0.02); pu.rotation.z = -0.25; g.add(pu);   // el puntero apoyado
    return g;
  };
  estacion(-0.3, 0.0, 0.25);
  if (n >= 1) {
    const b = banco(K, 0.9, 0.2, 0.13); en(P, b, 0.28, -0.42, 0);
    const ar = grupo(); ar.add(mesa(K, 0.5, 0.26, 0.3));
    pon(ar, cj(K, 0.46, 0.04, 0.22, NL.maderaD), 0, 0.31, 0);
    const sa = lamina(K, matTex(K, 'nl-arena', textura('nl-arena', 128, 64, pArena)), 0.42, 0.18); sa.rotation.x = -PI / 2; sa.position.set(0, 0.332, 0); ar.add(sa);
    en(P, ar, -0.78, 0.36, 0.5);
    for (let i = 0; i < 4; i++) { const p = pizarrin(K); p.position.set(0.05 + i * 0.14, 0.2 + i * 0.006, -0.42); p.rotation.y = -0.25 + i * 0.12; P.obj.add(p); }
  }
  if (n >= 2) {
    estacion(0.52, 0.14, -0.3);
    const ta = grupo(); pon(ta, cil(K, 0.07, 0.07, 0.025, 10, NL.maderaL), 0, 0.42, 0); for (let i = 0; i < 3; i++) { const a = i * 2.094, q = cj(K, 0.022, 0.42, 0.022, NL.madera, ST); q.position.set(Math.sin(a) * 0.06, 0.21, Math.cos(a) * 0.06); q.rotation.set(Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12); ta.add(q); }
    pon(ta, cj(K, 0.13, 0.03, 0.02, NL.madera, ST), 0, 0.15, 0.06);
    en(P, ta, 0.12, -0.12);
    // la tabla de los premios y las órdenes, colgada del poste
    const po = grupo(); pon(po, cj(K, 0.04, 0.9, 0.04, NL.maderaD, O(0.0012)), 0, 0.45, 0); pon(po, cj(K, 0.2, 0.14, 0.02, '#f1ead8', O(0.001)), 0, 0.78, 0.03); pon(po, cj(K, 0.14, 0.02, 0.022, '#a8261e', ST), 0, 0.81, 0.04); pon(po, cj(K, 0.14, 0.012, 0.022, TINTA, ST), 0, 0.77, 0.04); pon(po, cj(K, 0.1, 0.012, 0.022, TINTA, ST), 0, 0.74, 0.04);
    en(P, po, 0.78, -0.4);
  }
  if (n >= 3) {
    // el cobertizo a un agua contra una pared de tablas, al fondo: cubre los bancos y deja las estaciones al aire, adelante
    const c = grupo(), W = 1.6, z0 = -0.62, z1 = -0.16, Ht = 1.15, Hd = 0.92;
    const pa = K.malla(K.caja(r2(W), r2(Ht), 0.04), matTablas(K, W, Ht, 'madera'), O(0.0015)); pa.position.set(0, Ht / 2, z0); c.add(pa);
    [-W / 2, 0, W / 2].forEach(x => { pon(c, cj(K, 0.05, Ht, 0.05, NL.maderaD, O(0.0015)), x, Ht / 2, z0 + 0.03); pon(c, cj(K, 0.05, Hd, 0.05, NL.maderaD, O(0.0015)), x, Hd / 2, z1); });
    const L = Math.hypot(z1 - z0, Ht - Hd) + 0.16, ang = Math.atan2(Ht - Hd, z1 - z0);
    const te = K.malla(K.caja(r2(W + 0.2), 0.03, r2(L)), matTablas(K, W + 0.2, L, 'maderaL'), O(0.0015)); te.position.set(0, (Ht + Hd) / 2 + 0.03, (z0 + z1) / 2 + 0.04); te.rotation.x = ang; c.add(te);
    for (let i = 0; i < 7; i++) { const l = cj(K, 0.022, 0.035, L, NL.maderaD, ST); l.position.set(-W / 2 - 0.05 + i * (W + 0.1) / 6, (Ht + Hd) / 2 + 0.06, (z0 + z1) / 2 + 0.04); l.rotation.x = ang; c.add(l); }
    [-1, 1].forEach(s => { const r = cj(K, 0.03, 0.03, 0.3, NL.madera, ST); r.position.set(s * W / 2, Hd - 0.12, z1 - 0.1); r.rotation.x = -0.8; c.add(r); });
    // las perchas con los sombreros y los morrales de los que llegan
    for (let i = 0; i < 5; i++) { pon(c, cj(K, 0.012, 0.012, 0.05, NL.maderaD, ST), -0.6 + i * 0.12, 0.8, z0 + 0.04); pon(c, cil(K, 0.045, 0.05, 0.05, 8, ['#5a4a3a', '#3a3434', '#6a5a46'][i % 3], O(0.0008)), -0.6 + i * 0.12, 0.79, z0 + 0.07); }
    en(P, c, 0.0, 0.0, 0);
    // el estrado del maestro al costado: la tarima, el pupitre alto y la campana
    const es = grupo(); pon(es, K.malla(K.caja(0.36, 0.1, 0.3), matTablas(K, 0.36, 0.3, 'madera'), O(0.0012)), 0, 0.05, 0);
    pon(es, cj(K, 0.26, 0.38, 0.16, NL.maderaD), 0, 0.29, -0.04); const tp = pon(es, cj(K, 0.3, 0.025, 0.2, NL.madera), 0, 0.5, -0.02); tp.rotation.x = 0.25;
    pon(es, cono(K, 0.03, 0.05, 8, NL.laton), 0.1, 0.54, -0.06); pon(es, cj(K, 0.008, 0.04, 0.008, NL.maderaD, ST), 0.1, 0.585, -0.06);
    en(P, es, -1.0, -0.2, 0.5);
  }
  return P;
}

/* ============================================================
   110 · LA LEY DE FÁBRICAS (1833): prohíbe el trabajo de los menores de 9 y obliga a dos horas diarias de escuela a los
   menores de 13; la hacen cumplir los inspectores. Lo que era la decisión de un patrón pasa a ser ley. 0, el bando clavado
   en su tablón; 1, el reloj de la fábrica en su pilar de piedra, con la campana arriba; 2, la mesa del inspector con el
   registro, el tintero y los certificados de edad, su silla y el banco donde esperan los niños; 3, la puerta del molino:
   el muro con su portada de piedra y el portón, donde el inspector se para con su cartera.
   ============================================================ */
export function ley(K, n) {
  const P = pieza(A.ley);
  const mB = matTex(K, 'nl-bando', textura('nl-bando', 96, 192, pBando));
  en(P, tablon(K, mB, 0.3, 0.5, 0.3), 0.45, -0.36, -0.15);
  if (n >= 1) {   // el pilar del reloj (a la vara de la gente): sillares, la esfera en sus dos caras, la espadaña y la campana
    const M = MP, g = grupo();
    g.add(piedra(K, 1.3, 0.5, 1.3, 0, 0.25, 0, { tono: 'arenisca', esc: EP, gr: 0.0015 }));
    g.add(piedra(K, 1.0, 4.4, 1.0, 0, 2.7, 0, { tono: 'crema', esc: EP, gr: 0.002 }));
    g.add(piedra(K, 1.2, 0.22, 1.2, 0, 4.95, 0, { tono: 'arenisca', esc: EP, gr: 0.0012 }));
    const mR = matTex(K, 'nl-reloj', textura('nl-reloj', 96, 96, pReloj));
    [['z', 0], ['x', PI / 2]].forEach(([eje, ry]) => { const f = lamina(K, mR, M(0.82), M(0.82)); if (eje === 'z') f.position.set(0, M(4.2), M(0.51)); else { f.position.set(M(0.51), M(4.2), 0); f.rotation.y = ry; } g.add(f); });
    g.add(piedra(K, 0.24, 1.2, 0.9, -0.0, 5.65, 0, { tono: 'crema', esc: EP, gr: 0.0012 }));
    const ca = K.malla(K.cono(r2(M(0.22)), r2(M(0.4)), 8), NL.laton, O(0.0008)); ca.position.set(M(0.2), M(5.55), 0); g.add(ca);
    pon(g, caja(K, r2(M(0.5)), r2(M(0.14)), r2(M(1.0)), NL.areniscaL, O(0.001)), 0, M(6.3), 0);
    en(P, g, -0.62, -0.36, 0.2);
  }
  if (n >= 2) {   // la mesa del inspector, la silla, el registro abierto, el tintero, los certificados y el banco de los que esperan
    const m = mesa(K, 0.46, 0.26, 0.36, { mantel: '#5a6a52' });
    pon(m, libroAbierto(K, 0.2, 0.13), -0.08, 0.37, 0.0);
    pon(m, cil(K, 0.02, 0.024, 0.04, 8, '#2f3a4a'), 0.12, 0.39, -0.06);
    const pl = pon(m, cj(K, 0.003, 0.003, 0.12, '#efe9da', ST), 0.13, 0.43, -0.06); pl.rotation.set(0.5, 0.4, 0);
    for (let i = 0; i < 4; i++) pon(m, cj(K, 0.08, 0.004, 0.1, i % 2 ? '#f1e7cc' : '#e7dcc0', ST), 0.12 + (i % 2) * 0.02, 0.372 + i * 0.004, 0.05).rotation.y = (i - 1.5) * 0.15;
    en(P, m, -0.4, 0.2, 0.3);
    en(P, silla(K, 0.22), -0.58, 0.0, 0.3);
    en(P, banco(K, 0.6, 0.2, 0.13), 0.5, 0.26, -0.6);
  }
  if (n >= 3) {   // el muro del patio del molino con su portada de piedra (el dintel con la fecha) y el portón de tablas abierto
    const M = MP, g = grupo(), Hm = 2.4;
    [[-2.4, 1.6], [2.5, 1.8]].forEach(([x, l]) => { g.add(piedra(K, l, Hm, 0.6, x, Hm / 2, 0, { tono: 'parda', esc: EP, gr: 0.0015 })); g.add(piedra(K, l + 0.1, 0.22, 0.75, x, Hm + 0.11, 0, { tono: 'crema', esc: EP, gr: 0.001 })); });
    [-1.25, 1.25].forEach(x => g.add(piedra(K, 0.7, 3.4, 0.8, x, 1.7, 0, { tono: 'crema', esc: EP, gr: 0.0015 })));
    g.add(piedra(K, 3.2, 0.6, 0.85, 0, 3.7, 0, { tono: 'crema', esc: EP, gr: 0.0015 }));
    const fe = textura('nl-fecha', 64, 16, (c, w, h) => { c.fillStyle = '#e8d8b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a4630'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center'; c.fillText('1785', w / 2, 12); });
    const pf = lamina(K, matTex(K, 'nl-fecha', fe), M(1.4), M(0.36)); pf.position.set(0, M(3.7), M(0.43)); g.add(pf);
    const pt = K.malla(K.caja(r2(M(0.85)), r2(M(3.0)), r2(M(0.1))), matTablas(K, M(0.85), M(3.0), 'maderaD'), O(0.0012)); pt.position.set(M(-0.5), M(1.5), M(0.65)); pt.rotation.y = -1.2; g.add(pt);
    const pt2 = pt.clone(); pt2.position.set(M(0.5), M(1.5), M(0.65)); pt2.rotation.y = 1.2; g.add(pt2);
    en(P, g, -0.1, -0.62, 0);
  }
  return P;
}

/* LAS PIEZAS: con su índice de saber (los de juego/src/09n-newlanark.js: 105-110) */
export const PIEZAS = [
  { id: 'hilanderia', i: 105, crear: hilanderia },
  { id: 'monitor', i: 106, crear: monitor },
  { id: 'parvulos', i: 107, crear: parvulos },
  { id: 'institute', i: 108, crear: institute },
  { id: 'lancaster', i: 109, crear: lancaster },
  { id: 'ley', i: 110, crear: ley },
];

/* dónde se para cada uno (epoca18 los usa), en baldosas del tablero A: el encargado a la puerta de la hilandería; el del
   monitor junto al tablero; el maestro de la flauta en el corro; Owen en la escalinata del Institute y la marcha en la
   explanada; el niño mayor ante el cartel de Lancaster; el inspector a la puerta del molino; la VENTANA ALTA del secreto
   (x, y del tablero y su altura `alto`: la de tablero.js, del segundo piso, costado este, la de adelante) */
export const SITIOS = {
  hilanderia: { x: PUERTA_HILANDERIA.x + 0.35, y: PUERTA_HILANDERIA.y + 0.25, mira: { x: PUERTA_HILANDERIA.x, y: PUERTA_HILANDERIA.y - 1 } },
  monitor: { x: A.monitor.x + 0.74, y: A.monitor.y + 0.06, mira: { x: A.monitor.x, y: A.monitor.y + 0.3 } },
  parvulos: { x: A.parvulos.x + 0.05, y: A.parvulos.y + 0.34 },
  corro: { x: A.parvulos.x + 0.05, y: A.parvulos.y + 0.34, r: 0.28 },
  institute: { x: A.institute.x + 0.25, y: A.institute.y + 0.3, mira: { x: EXPLANADA.c.x, y: EXPLANADA.c.y } },
  marcha: { x: EXPLANADA.c.x, y: EXPLANADA.c.y, ax: 1.75, ay: 0.8 },
  lancaster: { x: A.lancaster.x + 0.0, y: A.lancaster.y + 0.12, mira: { x: A.lancaster.x - 0.3, y: A.lancaster.y } },
  ley: { x: A.ley.x - 0.08, y: A.ley.y - 0.3, mira: { x: A.ley.x + 1, y: A.ley.y + 1 } },
  ventana: { x: +(INS_C.x + (INS.L / 2 + 0.1) / 8).toFixed(3), y: +(INS_C.y + 4.5 / 8).toFixed(3), alto: +((INS.hB + INS.h1 + 0.5 + 1.75 / 2) / 8).toFixed(3) },
  owen: { x: A.institute.x + 0.55, y: A.institute.y + 0.35 },
  anne: { x: A.institute.x + 0.85, y: A.institute.y + 0.3 },
};

/* ---------- LA GENTE DE NEW LANARK HACIA 1816 ----------
   Cada uno es un objeto para gente(K, x, z, giro, op) de aquí (que amplía la de comun.js): `tipo` elige quién es (obrero,
   obrera, nino y nina de la hilandería, ninoEscuela y ninaEscuela con la túnica blanca de algodón, parvulo, encargado,
   visitante, inspector, owen, anne, maestroFlauta) y lo demás pasa a persona() de yverdon/comun.js (sombrero, cofia,
   corbata, cuello, faldones, talle…). Para el juego, opcionesJuegoNL(op) lo aplana para crearPersona. Junto a los molinos
   la gente va algo más chica (escalaGente). */
const ROPA_OBRERO = [NL.lino, NL.linoD, '#d8cfbb', NL.gris], CHALECO = [NL.pardo, NL.azulD, NL.tartan, NL.pardoD, NL.rojoR];
const ROPA_OBRERA = [NL.azul, NL.pardo, NL.rojoR, NL.verdeR, '#7d6b8a', NL.mostaza], ROPA_NINO = [NL.pardo, NL.gris, NL.azul, NL.tartan, '#8a7458', NL.linoD];
const PELOS = ['#5a3d25', '#8a5a2e', '#3a2a1e', '#b07a3e', '#2e241c'];
/* de un tipo de New Lanark a las opciones de persona() de yverdon/comun.js */
export function aPersona(op = {}) {
  const { tipo = 'obrero', semilla = 0, escala, cartera, flauta, ...resto } = op, s = semilla;
  const piel = Math.floor(h3(s, 2) * 2), pelo = PELOS[s % 5];
  let o;
  if (tipo === 'obrero') o = { tipo: 'campesino', colorRopa: ROPA_OBRERO[s % 4], pantalon: [NL.pardo, NL.gris, NL.pardoD][s % 3], piel, colorPelo: pelo, chal: CHALECO[s % 5], vestir: { sombrero: s % 3 === 0 ? 'ala' : null } };
  else if (tipo === 'obrera') o = { tipo: 'dama', colorRopa: ROPA_OBRERA[s % 6], delantal: NL.lino, piel, colorPelo: pelo, chal: s % 2 ? NL.rojoR : null, vestir: { sombrero: null, talle: null, cofia: true } };
  else if (tipo === 'nino') o = { tipo: 'nino', colorRopa: ROPA_NINO[s % 6], pantalon: [NL.pardo, NL.gris][s % 2], zapato: NL.pardoD, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'nina') o = { tipo: 'nina', colorRopa: ROPA_OBRERA[(s + 2) % 6], delantal: NL.lino, piel, colorPelo: pelo, vestir: { cofia: s % 2 === 0 } };
  else if (tipo === 'ninoEscuela') o = { tipo: 'nino', ropa: 'tunica', colorRopa: NL.algodon, orla: NL.algodonD, pantalon: null, zapato: NL.pardoD, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'ninaEscuela') o = { tipo: 'nina', colorRopa: NL.algodon, delantal: null, piel, colorPelo: pelo, vestir: { cofia: false } };
  else if (tipo === 'parvulo') o = s % 2 ? { tipo: 'nina', colorRopa: [NL.algodon, '#e9dcc4', '#d9c9a0'][s % 3], delantal: null, piel, colorPelo: pelo, vestir: { cofia: false } } : { tipo: 'nino', ropa: 'tunica', colorRopa: [NL.algodon, '#e9dcc4', '#cfd6dc'][s % 3], orla: NL.algodonD, pantalon: null, zapato: NL.pardoD, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'encargado') o = { tipo: 'maestro', colorRopa: NL.gris, pantalon: '#55524c', pelo: 'corto', colorPelo: '#4a3a2c', vestir: { corbata: true, cuello: '#55524c' } };
  else if (tipo === 'owen') o = { tipo: 'caballero', colorRopa: '#2f3a52', pantalon: NL.lino, pelo: 'corto', colorPelo: '#6a4a2e', piel: 0, vestir: { faldones: '#2f3a52', cuello: '#232c3f', corbata: true, sombrero: 'copa', colorSombrero: '#2d2a2b' } };
  else if (tipo === 'anne') o = { tipo: 'dama', colorRopa: '#5e6f8c', pelo: 'moño', colorPelo: '#5a3d25', piel: 0, chal: '#efe6d0', vestir: { sombrero: 'capota', talle: '#d9c9a0' } };
  else if (tipo === 'maestroFlauta') o = { tipo: 'maestro', colorRopa: NL.pardo, pantalon: NL.pardoD, pelo: 'revuelto', colorPelo: '#5a3d25', piel: 1, vestir: { cuello: NL.pardoD } };
  else if (tipo === 'visitante') o = { tipo: 'visitante', colorRopa: '#3a3a3e', pantalon: '#6c6a6a', pelo: 'corto', colorPelo: '#8a6a3a', piel: 0, vestir: { cuello: '#2d2d30', sombrero: 'copa', colorSombrero: '#2d2a2b', corbata: true } };
  else if (tipo === 'inspector') o = { tipo: 'caballero', colorRopa: '#2b2a2e', pantalon: '#3a3a3e', pelo: 'corto', colorPelo: '#8a7a6a', piel: 0, vestir: { faldones: '#2b2a2e', cuello: '#2b2a2e', corbata: true, sombrero: 'copa', colorSombrero: '#232224' } };
  else o = { tipo };
  return { ...o, ...resto, vestir: { ...(o.vestir || {}), ...(resto.vestir || {}) }, semilla: s };
}
/* la persona para la hoja y las maquetas: persona() con la escala (los párvulos, 0,8) y lo que lleva en la mano */
export function gente(K, x, z, rot = 0.5, op = {}) {
  const o = persona(K, x, z, rot, { pose: 'quieto', ...aPersona(op), pose: op.pose || 'quieto' });
  const esc = op.escala ?? (op.tipo === 'parvulo' ? 0.8 : 1); if (esc !== 1) o.scale.setScalar(esc);
  const p = o.userData.persona;
  if (op.cartera && p) {   // la cartera de cuero del inspector, bajo el brazo
    const c = new THREE.Group(); pon(c, K.malla(K.caja(0.16, 0.12, 0.035), '#5a3420', { grosor: 0.004 }), 0, 0, 0); pon(c, K.malla(K.caja(0.04, 0.02, 0.04), NL.laton, ST), 0, 0.05, 0.02);
    p.sostener ? p.sostener(c, 'D').position.set(0, -0.04, 0.02) : o.add(c);
  }
  if (op.flauta) (op.pose === 'nlFlautaAndar' || op.pose === 'nlFlauta' ? conFlauta : sostenerFlauta)(K, o);
  return o;
}
/* para crearPersona del juego (actores.js): las mismas opciones, aplanadas, con la escala aparte (op.escala) */
export const opcionesJuegoNL = op => opcionesJuego(aPersona(op));
/* la gente algo más chica junto a los molinos (encargo del historiador): 0,82 en el patio, el canal y la calle de los
   molinos (y < 6,9 del tablero A), 1 desde la explanada; entre medio, de a poco */
export const ESCALA_MOLINOS = 0.82;
export function escalaGente(x, y) { const f = Math.min(1, Math.max(0, (y - 6.9) / 1.1)); return ESCALA_MOLINOS + (1 - ESCALA_MOLINOS) * f; }

/* los personajes y los tipos, listos para gente(): */
export const OWEN = { tipo: 'owen' };                       // Robert Owen (1771-1858), de 45 años en 1816: casaca azul oscuro, calzón claro, corbata blanca y copa
export const ANNE = { tipo: 'anne' };                       // Anne Caroline Dale (1779-1831), la hija de David Dale y esposa de Owen: talle alto, chal claro y capota
export const MAESTRO_FLAUTA = { tipo: 'maestroFlauta', flauta: true, pose: 'nlFlauta' };   // el maestro de párvulos, un tejedor: levita parda y su flauta
export const ENCARGADO = { tipo: 'encargado', semilla: 3 };
export const VISITANTE = { tipo: 'visitante' };
export const INSPECTOR = { tipo: 'inspector', cartera: true };   // el inspector de fábricas de 1833, de negro, con su cartera
export const obrero = (k, extra = {}) => ({ tipo: 'obrero', semilla: k, ...extra });
export const obrera = (k, extra = {}) => ({ tipo: 'obrera', semilla: k, ...extra });
export const nino = (k, extra = {}) => ({ tipo: 'nino', semilla: k, ...extra });              // los niños de la hilandería
export const nina = (k, extra = {}) => ({ tipo: 'nina', semilla: k, ...extra });
export const ninoEscuela = (k, extra = {}) => ({ tipo: 'ninoEscuela', semilla: k, ...extra }); // la túnica blanca de la escuela de Owen
export const ninaEscuela = (k, extra = {}) => ({ tipo: 'ninaEscuela', semilla: k, ...extra });
export const parvulo = (k, extra = {}) => ({ tipo: 'parvulo', semilla: k, ...extra });        // de 2 a 6 años, a 0,8
