/* ============================================================
   montevideo/saberes · fila 3 de la hoja: LOS EDIFICIOS DE LOS SABERES (docs/era20-plan.md, «Los seis saberes»)
   Cada edificio es una función con { etapa: 1 | 2 | 3 } y CADA ETAPA CAMBIA LA SILUETA (lo que manda desde la cámara
   isométrica es la azotea). Un rasgo por edificio que se lee de lejos:
     cibercafe(K, { etapa })       1 · la web en el barrio (1995-2000): el toldo y las pantallas; después el cartel-monitor y el piso alto
     escuelaCeibal(K, { etapa })   2 · una laptop por niño (2007): la caja de las XO, la antena alta, la segunda antena con su panel solar
     plazaWifi(K, { etapa })       2 · la plaza con wifi abierto: los bancos con niños y laptops; el poste con su antena
     bibliotecaWiki(K, { etapa })  3 · Wikipedia (2001): la pantalla con el artículo, la mesa donde se corrige, el cartel pintado a mano
     estudioVideo(K, { etapa })    5 · la escuela en casa (2020): la luz de aro y el trípode, la parabólica, el cartel de la clase
     escuelaCerrada(K)             5 · marzo de 2020: ventanas oscuras de día y la mesa con cuadernillos y canastas en la puerta
     aula(K)                       maqueta ABIERTA del aula con las XO (la pared del frente quitada)
   ESCALA: la del kit (comun.js): 1 = una baldosa, casa de 0,66 de pared, escuela de 1,12, adulto ~0,9, niño ~0,65; las huellas
   (cibercafé 1,0 × 0,8; biblioteca 1,5 × 0,95; escuela 2,3 × 1,0; plaza 1,9 × 1,6) se mezclan con casa() y escuela() del tablero.
   Firme (plan y búsqueda 2026-11-29): Ceibal 2007, laptop XO verde y blanca con orejas; Wikipedia 15-I-2001; escuelas cerradas
   el 14-III-2020, comida y canastas en las escuelas. Estimado, dicho en las tarjetas: el aspecto del cibercafé de los 90 (la
   búsqueda web no halló una descripción de uno en Montevideo); la antena de la escuela (no hallé fotos descritas de las
   antenas de Ceibal: va como mástil con panel y arcos de wifi); el centro de Wikipedia (inventado, es un tipo de encuentro);
   el estudio de video (invención declarada); los carteles (sin logotipos, texto inventado).
   ============================================================ */
import * as THREE from 'three';
import {
  MV, pon, r2, O, h3, propia, textura, fundir, animarTodo, suelo, franja, vereda, arbol, banco, farol, casa, escuela, gente,
  xo, antenaWifi, cuadernillo, canasta, tele, mesa, silla, lamina, brillo, LUCES, poste,
} from './comun.js';

export const FILA = {
  titulo: '3 · Los edificios de los saberes', lista: true, clase: 'ancha', propio: true,
  sub: 'el cibercafé, la escuela con su antena de Ceibal, la plaza con wifi abierto, el centro donde se edita la enciclopedia, el estudio de las clases en video y la escuela cerrada de 2020; cada uno cambia de silueta en sus tres etapas. Cada tarjeta se encuadra sola',
};

/* ---------- pequeñas ayudas ---------- */
// caja con la base en y (no el centro)
function B(K, g, w, h, d, col, x, y, z, op) {
  return pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), col, op || O(0.0015)), x, y + h / 2, z);
}
const plano = (K, g, mat, w, h, x, y, z, ry = 0) => { const p = lamina(K, mat, w, h); p.position.set(x, y, z); p.rotation.y = ry; g.add(p); return p; };
const matTex = (K, clave, w, h, f) => K.matMapa(textura(clave, w, h, f));

/* el cartel pintado a mano: fondo crema, borde torcido, letras azules con su temblor */
const texCartel = (clave, l1, l2, { fondo = '#efe3c4', tinta = '#2a4f9a', borde = '#b8402a' } = {}) => textura(clave, 192, 112, (g, w, h) => {
  g.fillStyle = fondo; g.fillRect(0, 0, w, h);
  g.strokeStyle = borde; g.lineWidth = 5; g.beginPath(); g.moveTo(6, 8); g.lineTo(w - 5, 6); g.lineTo(w - 7, h - 6); g.lineTo(5, h - 8); g.closePath(); g.stroke();
  g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'bold 30px "Avenir Next", Arial, sans-serif'; g.save(); g.translate(w / 2, l2 ? h * 0.36 : h / 2); g.rotate(-0.025); g.fillText(l1, 0, 0); g.restore();
  if (l2) { g.font = 'bold 26px "Avenir Next", Arial, sans-serif'; g.save(); g.translate(w / 2, h * 0.7); g.rotate(0.02); g.fillText(l2, 0, 0); g.restore(); }
});
/* un cartel sobre dos postes (o colgado): la tabla, los postes, w × h */
function cartel(K, clave, l1, l2, { w = 0.62, h = 0.36, alto = 0.5, postes = true, op } = {}) {
  const g = new THREE.Group();
  if (postes) for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.025, alto, 0.025), '#7a5a3a', O(0.001)), s * (w / 2 - 0.05), alto / 2, 0);
  B(K, g, w + 0.04, h + 0.04, 0.03, '#7a5a3a', 0, alto, 0);
  plano(K, g, matTex(K, 'mat-' + clave, 192, 112, (c, W, H) => { const t = texCartel(clave + 'x', l1, l2, op); c.drawImage(t.image, 0, 0, W, H); }), w, h, 0, alto + 0.02 + h / 2 - 0.02 + 0.0, 0.017);
  return g;
}

/* una pantalla de computadora de tubo (los 90): la caja beige, el tubo, la pantalla que brilla, el teclado delante */
function monitor(K, { s = 1, color = '#9fd0ff', teclado = true } = {}) {
  const g = new THREE.Group();
  B(K, g, 0.09 * s, 0.075 * s, 0.08 * s, '#d8d0bc', 0, 0.018 * s, 0);
  B(K, g, 0.05 * s, 0.05 * s, 0.07 * s, '#c8c0aa', 0, 0.01 * s, -0.06 * s, { sinTinta: true });
  pon(g, K.malla(K.caja(0.07 * s, 0.054 * s, 0.004), brillo(K, color, 0.9), { sinTinta: true }), 0, 0.048 * s, 0.041 * s);
  B(K, g, 0.07 * s, 0.01 * s, 0.03 * s, '#e0d9c6', 0, 0, 0.1 * s, { sinTinta: true });
  if (teclado) B(K, g, 0.08 * s, 0.01 * s, 0.025 * s, '#ece6d6', 0, 0, 0.14 * s, { sinTinta: true });
  return g;
}
/* el toldo de rayas: sale del muro, inclinado, con su volado */
function toldo(K, g, w, x, y, z, sale = 0.2, c1 = '#2f62b8', c2 = '#f4f2ec') {
  const n = Math.max(4, Math.round(w / 0.1)), a = w / n;
  for (let i = 0; i < n; i++) {
    const t = K.malla(K.caja(r2(a), 0.012, r2(sale)), i % 2 ? c2 : c1, O(0.0008));
    t.position.set(x - w / 2 + a * (i + 0.5), y, z + sale / 2); t.rotation.x = 0.35; g.add(t);
  }
  for (let i = 0; i < n; i++) pon(g, K.malla(K.caja(r2(a), 0.03, 0.006), i % 2 ? c2 : c1, { sinTinta: true }), x - w / 2 + a * (i + 0.5), y - 0.045, z + sale + 0.012);
}
const antenaAlta = (K, { h = 1.0, panel = true } = {}) => {
  const g = new THREE.Group();
  for (const [x, z] of [[-1, -1], [1, -1], [0, 1]]) pon(g, K.malla(K.cilindro(0.008, 0.012, h, 4), '#b6bbc0', { sinTinta: true }), x * 0.03, h / 2, z * 0.03);
  for (let i = 1; i < 7; i++) pon(g, K.malla(K.caja(0.07, 0.005, 0.07), '#9aa0a4', { sinTinta: true }), 0, h * i / 7, 0.0).rotation.y = 0.4 * i;
  if (panel) {
    pon(g, K.malla(K.caja(0.2, 0.13, 0.025), '#f2f2ee', O(0.001)), 0, h + 0.03, 0.04).rotation.y = 0.5;
    pon(g, K.malla(K.cilindro(0.004, 0.004, 0.1, 4), '#b6bbc0', { sinTinta: true }), 0, h + 0.1, 0);
    pon(g, K.malla(K.esfera(0.018, 0.4), brillo(K, '#7fe0a0', 1), { sinTinta: true }), 0, h + 0.17, 0);
  }
  g.userData.punta = h + 0.17;
  return g;
};
/* los arcos del wifi (cuartos de toro sobre la antena), de cara a +z */
function arcos(K, g, y, { n = 3, r0 = 0.12, paso = 0.1, color = '#58c878' } = {}) {
  for (let i = 0; i < n; i++) {
    const t = K.malla(K.toro(r0 + i * paso, 0.011, Math.PI * 0.55, 0.5), brillo(K, color, 0.8), { sinTinta: true, sombra: false });
    t.rotation.set(0, 0, Math.PI * 0.225); t.position.set(0, y, 0.06); g.add(t);
  }
}

/* ---------- 1 · EL CIBERCAFÉ ----------
   etapa 1: el local bajo con su toldo y las pantallas en la vidriera; 2: el cartel-monitor sobre la azotea (silueta alta);
   3: el piso alto con la ventana y el panel de wifi. Huella 1,0 × 0,8. userData.alto */
export function cibercafe(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), w = 1.0, d = 0.8, h = 0.62, zf = d / 2;
  B(K, g, w, h, d, '#b9d3c6', 0, 0, 0, O(0.0025));
  B(K, g, w + 0.02, 0.07, 0.04, MV.pretil, 0, h, zf - 0.02, O(0.001));
  B(K, g, w - 0.04, 0.012, d - 0.04, MV.azotea, 0, h, 0, { sinTinta: true });
  B(K, g, w + 0.004, 0.07, 0.012, MV.zocalo, 0, 0, zf + 0.004, { sinTinta: true });
  // la vidriera con las pantallas (de adentro se ven los monitores y las luces)
  B(K, g, 0.62, 0.34, 0.03, '#2b3138', -0.12, 0.12, zf + 0.004, O(0.001));
  B(K, g, 0.58, 0.3, 0.02, '#6f8496', -0.12, 0.14, zf + 0.012, { sinTinta: true });
  for (const [i, c] of ['#9fd0ff', '#a8f0b0', '#9fd0ff'].entries()) { const m = monitor(K, { s: 1.5, color: c, teclado: false }); m.position.set(-0.3 + i * 0.18, 0.14, zf - 0.04); g.add(m); }
  // la puerta a la derecha y el cartelito de «INTERNET»
  B(K, g, 0.16, 0.42, 0.03, '#44506a', 0.34, 0, zf + 0.006, O(0.001));
  plano(K, g, matTex(K, 'mat-ciber-puerta', 64, 64, (c, W, H) => { c.fillStyle = '#1d2a44'; c.fillRect(0, 0, W, H); c.fillStyle = '#9fd0ff'; c.fillRect(8, 12, W - 16, 22); c.fillStyle = '#1d2a44'; c.fillRect(12, 16, 20, 4); c.fillRect(12, 24, 34, 4); c.fillStyle = '#f2b441'; c.fillRect(10, 42, W - 20, 6); }), 0.12, 0.12, 0.34, 0.26, zf + 0.025);
  toldo(K, g, w * 0.98, 0, 0.5, zf + 0.012, 0.2);
  // el cable que baja de un poste y el módem en el muro (el chillido)
  B(K, g, 0.07, 0.04, 0.04, '#3a3f46', -0.46, 0.46, zf + 0.012, { sinTinta: true });
  pon(g, K.malla(K.esfera(0.008, 0.3), brillo(K, '#7fe0a0', 1), { sinTinta: true }), -0.46, 0.5, zf + 0.04);
  let alto = h + 0.1;
  if (etapa >= 2) {   // el cartel-monitor sobre la azotea, torcido, que se ve de lejos
    for (const s of [-1, 1]) B(K, g, 0.025, 0.5, 0.025, '#5a5f66', s * 0.2, h, zf - 0.12, { sinTinta: true });
    B(K, g, 0.56, 0.36, 0.06, '#d8d0bc', 0, h + 0.5, zf - 0.12, O(0.0015));
    plano(K, g, matTex(K, 'mat-ciber-cartel', 160, 96, (c, W, H) => { c.fillStyle = '#12304f'; c.fillRect(0, 0, W, H); c.fillStyle = '#9fd0ff'; c.font = 'bold 34px Arial'; c.textAlign = 'center'; c.fillText('CIBER', W / 2, 42); c.fillStyle = '#f2b441'; c.font = 'bold 22px Arial'; c.fillText('INTERNET', W / 2, 74); }), 0.5, 0.3, 0, h + 0.68, zf - 0.088);
    alto = h + 0.9;
  }
  if (etapa >= 3) {   // el piso alto, más angosto, con su ventana y el panel de wifi
    B(K, g, 0.7, 0.42, 0.55, '#d8c8a8', -0.12, h, -0.08, O(0.002));
    B(K, g, 0.2, 0.2, 0.014, '#6f8496', -0.12, h + 0.12, 0.2, { sinTinta: true });
    const a = antenaWifi(K, { h: 0.4 }); a.position.set(-0.32, h + 0.42, -0.2); g.add(a);
    alto = h + 0.95;
  }
  g.userData = { alto, etapa, puerta: [0.34, zf + 0.2] };
  return g;
}

/* ---------- 2 · LA ESCUELA CON SU ANTENA (Plan Ceibal, 2007) ----------
   etapa 1: la escuela con la caja de las XO apilada en la vereda; 2: el mástil alto con su panel y los arcos de wifi;
   3: la segunda antena en el otro extremo con su panel solar. Huella 2,3 × 1,0 + vereda. */
export function escuelaCeibal(K, { etapa = 1, abierta = true } = {}) {
  const g = new THREE.Group(), w = 2.3, d = 1.0, zf = d / 2;
  g.add(escuela(K, { w, d, antena: false, abierta, bandera: true, semilla: 3 }));
  if (etapa === 1) {   // las cajas de cartón verde con la laptop dibujada y la maestra que las abre
    for (const [x, z, n] of [[0.55, zf + 0.42, 3], [0.74, zf + 0.46, 2], [0.62, zf + 0.5, 1]]) for (let i = 0; i < n; i++) {
      B(K, g, 0.2, 0.1, 0.14, i % 2 ? '#c49a62' : '#d2aa72', x + (i % 2) * 0.01, i * 0.1, z, O(0.001)).rotation.y = i * 0.1;
      B(K, g, 0.16, 0.004, 0.06, MV.xoVerde, x + (i % 2) * 0.01, i * 0.1 + 0.1, z, { sinTinta: true });
    }
    const p = xo(K, { s: 1.4, abierta: 1.95 }); p.position.set(0.32, 0, zf + 0.46); p.rotation.y = 0.5; g.add(p);
  }
  if (etapa >= 2) {   // el mástil alto en el techo, arriba del portal, con su panel y los arcos de wifi
    const a = antenaAlta(K, { h: etapa === 3 ? 1.15 : 0.95 }); a.position.set(w / 2 - 0.3, 1.14, -0.1); g.add(a);
    const gg = new THREE.Group(); gg.position.set(w / 2 - 0.3, 1.14 + a.userData.punta - 0.08, -0.06); arcos(K, gg, 0.05, { n: 3, r0: 0.14, paso: 0.1 }); g.add(gg);
  }
  if (etapa >= 3) {
    const a = antenaAlta(K, { h: 0.7, panel: true }); a.position.set(-w / 2 + 0.28, 1.14, -0.1); g.add(a);
    const sol = B(K, g, 0.4, 0.015, 0.28, '#27406e', 0.0, 1.14, -0.18, O(0.001)); sol.rotation.x = -0.4; sol.position.y += 0.06;
    for (let i = 1; i < 4; i++) pon(g, K.malla(K.caja(0.004, 0.017, 0.28), '#9fb5d8', { sinTinta: true }), -0.2 + i * 0.1, 1.2 + 0.054, -0.18).rotation.x = -0.4;
  }
  g.userData = { alto: 1.14 + (etapa === 1 ? 0.22 : etapa === 2 ? 1.1 : 1.3), etapa, puerta: [0, zf + 0.3] };
  return g;
}

/* ---------- 2b · LA PLAZA CON WIFI ABIERTO ----------
   etapa 1: un banco y el poste de la antena; 2: tres bancos con niños y laptops; 3: el círculo completo, cuatro bancos,
   un árbol y el cartel del wifi. Huella 1,9 × 1,6 (el piso de baldosas). */
export function plazaWifi(K, { etapa = 1 } = {}) {
  const g = new THREE.Group();
  g.add(suelo(K, 1.9, 1.6, 0, 0, { tipo: 'plaza', semilla: 4 }));
  const nino = (x, z, rot, s, t = 'nino') => {
    const p = gente(K, x, z, rot, { tipo: t, semilla: s, pose: 'sentado', e: { asiento: 0.2 } }); g.add(p);
    const l = xo(K, { s: 1.5, abierta: 1.95 }); l.position.set(x + Math.sin(rot) * 0.15, 0.25, z + Math.cos(rot) * 0.15); l.rotation.y = Math.PI + rot; g.add(l);
  };
  const ban = (x, z, rot) => { const b = banco(K, { L: 0.62 }); b.scale.setScalar(1.5); b.position.set(x, 0, z); b.rotation.y = rot; g.add(b); };
  // el poste de la antena (siempre): la señal sale de un poste con su panel, en el centro atrás
  const po = poste(K, { h: etapa >= 3 ? 1.5 : 1.1 }); po.position.set(0.55, 0, -0.5); g.add(po);
  B(K, g, 0.16, 0.1, 0.03, '#f2f2ee', 0.55, (etapa >= 3 ? 1.5 : 1.1) - 0.02, -0.46, O(0.001)).rotation.y = 0.5;
  const ar = new THREE.Group(); ar.position.set(0.55, (etapa >= 3 ? 1.5 : 1.1) + 0.02, -0.46); arcos(K, ar, 0.05, { n: 3, r0: 0.12, paso: 0.09 }); g.add(ar);
  ban(-0.5, -0.25, 0); nino(-0.62, -0.18, 0, 1); if (etapa >= 2) nino(-0.38, -0.18, 0, 2, 'nina');
  if (etapa >= 2) { ban(-0.35, 0.55, Math.PI / 2 * 0.0 + 0.4); nino(-0.4, 0.62, 0.4, 3, 'ninaCasa'); }
  if (etapa >= 3) {
    ban(0.45, 0.45, -0.5); nino(0.4, 0.5, -0.5, 4); ban(0.62, -0.1, Math.PI / 2); nino(0.55, -0.1, Math.PI / 2, 5, 'ninaCasa');
    const a = arbol(K, 1.0, 5, { especie: 'jacaranda' }); a.position.set(-0.75, 0, -0.55); g.add(a);
    const c = cartel(K, 'wifi', 'WIFI', 'LIBRE', { w: 0.34, h: 0.2, alto: 0.34 }); c.position.set(0.9, 0, 0.35); c.rotation.y = -0.7; g.add(c);
  }
  g.userData = { alto: (etapa >= 3 ? 1.5 : 1.1) + 0.3, etapa };
  return g;
}

/* ---------- 3 · EL CENTRO DONDE SE EDITA LA ENCICLOPEDIA LIBRE (inventado: un tipo de encuentro) ----------
   etapa 1: la sala con la gran pantalla del artículo sobre la puerta; 2: la mesa larga en el porche con los niños que corrigen;
   3: el cartel pintado a mano, «la fuente, siempre». Huella 1,5 × 0,95. */
export function bibliotecaWiki(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), w = 1.5, d = 0.95, h = 0.82, zf = d / 2, col = '#e4d6b4';
  B(K, g, w, h, d, col, 0, 0, 0, O(0.0025));
  B(K, g, w + 0.03, 0.04, 0.06, MV.pretil, 0, h - 0.01, zf, O(0.001));
  B(K, g, w - 0.04, 0.012, d - 0.04, MV.azotea, 0, h, 0, { sinTinta: true });
  B(K, g, w, 0.1, 0.012, MV.zocalo, 0, 0, zf + 0.004, { sinTinta: true });
  for (const s of [-1, 1]) for (const x of [0.38, 0.62]) {
    B(K, g, 0.14, 0.4, 0.016, MV.blanco, s * x, 0.22, zf + 0.004, O(0.0008));
    B(K, g, 0.1, 0.34, 0.012, s > 0 && x > 0.5 ? '#a8d4ff' : '#52677a', s * x, 0.25, zf + 0.012, { sinTinta: true });
  }
  // la puerta con su techito y la pantalla del artículo encima
  B(K, g, 0.26, 0.5, 0.04, '#5a4a3a', 0, 0, zf + 0.008, O(0.001));
  B(K, g, 0.34, 0.03, 0.14, MV.pretil, 0, 0.52, zf + 0.06, O(0.001));
  const pan = plano(K, g, matTex(K, 'mat-wiki-articulo', 192, 128, (c, W, H) => {
    c.fillStyle = '#f7f7f4'; c.fillRect(0, 0, W, H); c.fillStyle = '#dfe3ea'; c.fillRect(0, 0, W, 16);
    c.fillStyle = '#2a3a50'; c.font = 'bold 20px Georgia, serif'; c.fillText('Artículo', 10, 40);
    c.fillStyle = '#c4c8cf'; c.fillRect(10, 46, W - 20, 2);
    c.fillStyle = '#5a6a7e'; for (let i = 0; i < 7; i++) c.fillRect(10, 58 + i * 10, 76 + h3(i, 2) * 40, 4);
    c.fillStyle = '#9cc46c'; c.fillRect(W - 66, 56, 54, 40); c.fillStyle = '#e8b84a'; c.beginPath(); c.arc(W - 48, 70, 7, 0, 7); c.fill();
    c.fillStyle = '#d9583a'; c.fillRect(10, 58 + 3 * 10, 40, 4);   // la línea corregida
  }), 0.5, 0.33, 0, 0.74, zf + 0.012);
  B(K, g, 0.54, 0.37, 0.025, '#2b3138', 0, 0.565, zf + 0.0, O(0.001));
  pan.position.z = zf + 0.016;
  let alto = h + 0.12;
  if (etapa >= 2) {   // la mesa larga en el porche: tres laptops, tres niños, el que corrige se inclina
    const m = mesa(K, { w: 0.9, d: 0.22, h: 0.26 }); m.scale.setScalar(1.15); m.position.set(0.0, 0, zf + 0.42); g.add(m);
    for (const [i, x] of [-0.3, 0, 0.3].entries()) {
      const l = xo(K, { s: 1.3, abierta: 1.95 }); l.position.set(x, 0.3, zf + 0.44); l.rotation.y = Math.PI; g.add(l);
      const p = gente(K, x, zf + 0.66, Math.PI, { tipo: ['nino', 'nina', 'ninoCasa'][i], semilla: i + 3, pose: 'sentado', e: { asiento: 0.2 } }); g.add(p);
      const s = silla(K, { color: '#c8b48a' }); s.position.set(x, 0, zf + 0.7); s.rotation.y = Math.PI; g.add(s);
    }
  }
  if (etapa >= 3) {   // el cartel pintado a mano, alto, sobre su poste: «la fuente, siempre»
    const c = cartel(K, 'fuente', 'LA FUENTE,', 'SIEMPRE', { w: 0.74, h: 0.42, alto: 0.95 }); c.position.set(-0.98, 0, zf + 0.3); c.rotation.y = 0.35; g.add(c);
    alto = 1.45;
  }
  g.userData = { alto, etapa, puerta: [0, zf + 0.3] };
  return g;
}

/* ---------- 5 · EL ESTUDIO DE LAS CLASES EN VIDEO (2020; inventado, dicho en la tarjeta) ----------
   una casa de dos plantas, la ventana encendida; en la azotea: etapa 1 el trípode con la luz de aro; 2 la parabólica;
   3 el cartel de la clase y la segunda parabólica sobre su mástil. */
function parabolica(K, g, x, y, z, s = 1, ry = 0.4) {
  const gg = new THREE.Group(); gg.position.set(x, y, z); gg.rotation.y = ry; g.add(gg);
  pon(gg, K.malla(K.cilindro(0.01, 0.014, 0.2 * s, 5), '#8a8f94', { sinTinta: true }), 0, 0.1 * s, 0);
  const plato = K.malla(propia(new THREE.SphereGeometry(0.2 * s, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2.6)), '#f0eee6', O(0.0015), 0); plato.material = plato.material.clone(); plato.material.side = THREE.DoubleSide;
  plato.rotation.x = -2.214; plato.position.set(0, 0.28 * s, 0.02 * s); gg.add(plato);
  const br = K.malla(K.cilindro(0.004, 0.004, 0.2 * s, 4), '#8a8f94', { sinTinta: true }); br.position.set(0, 0.36 * s, 0.1 * s); br.rotation.x = 0.9; gg.add(br);
  pon(gg, K.malla(K.esfera(0.018 * s, 0.4), '#3a3f46', { sinTinta: true }), 0, 0.42 * s, 0.17 * s);
  return gg;
}
function luzDeAro(K, g, x, y, z, ry = 0) {
  const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.y = ry; g.add(t);
  for (const [dx, dz] of [[-1, 0.7], [1, 0.7], [0, -0.8]]) { const p = K.malla(K.cilindro(0.006, 0.006, 0.4, 4), '#2a2c30', { sinTinta: true }); p.position.set(dx * 0.06, 0.18, dz * 0.06); p.rotation.set(dz * 0.18, 0, -dx * 0.18); t.add(p); }
  pon(t, K.malla(K.toro(0.1, 0.018, Math.PI * 2, 0.7), brillo(K, '#fff4d8', 0.95), { sinTinta: true, sombra: false }), 0, 0.46, 0.01);
  B(K, t, 0.04, 0.07, 0.04, '#2a2c30', 0, 0.43, -0.015, { sinTinta: true });   // la cámara en el centro del aro
  pon(t, K.malla(K.esfera(0.012, 0.4), brillo(K, '#ff4a3a', 1), { sinTinta: true }), 0.0, 0.5, -0.02);   // la lucecita roja
  return t;
}
export function estudioVideo(K, { etapa = 1 } = {}) {
  const g = new THREE.Group();
  const c = casa(K, { w: 1.05, d: 0.85, pisos: 2, color: '#e2b5b8', conexion: 'laptop', ventana: 'encendida', semilla: 2, conTanque: false }); g.add(c);
  const h = 1.22;
  luzDeAro(K, g, 0.1, h + 0.012, 0.05, 0.3);
  let alto = h + 0.58;
  if (etapa >= 2) { parabolica(K, g, -0.34, h + 0.012, -0.12, 1.0, 0.5); }
  if (etapa >= 3) {
    const m = new THREE.Group(); m.position.set(0.36, h + 0.012, -0.18); g.add(m);
    pon(m, K.malla(K.cilindro(0.012, 0.016, 0.5, 5), '#8a8f94', { sinTinta: true }), 0, 0.25, 0);
    parabolica(K, m, 0, 0.45, 0, 1.25, -0.3);
    const ct = cartel(K, 'clase', 'CLASE', 'EN VIVO', { w: 0.46, h: 0.28, alto: 0.3 }); ct.position.set(-0.05, h + 0.012, 0.3); ct.rotation.y = 0.2; g.add(ct);
    alto = h + 1.0;
  }
  g.userData = { alto, etapa, puerta: [-0.3, 0.55] };
  return g;
}

/* ---------- 5 · LA ESCUELA CERRADA (14-III-2020) ----------
   la escuela con las ventanas oscuras de día, el portón cerrado, el cartel a mano y, en la puerta, LA MESA con los cuadernillos y
   las canastas; la fila con tapabocas. userData.alto */
export function escuelaCerrada(K, { fila = true } = {}) {
  const g = new THREE.Group(), w = 2.3, d = 1.0, zf = d / 2, h = 1.12;
  g.add(escuela(K, { w, d, antena: true, abierta: false, bandera: true, semilla: 4 }));
  // las ventanas oscuras: encima de los vidrios del kit (mismos lugares)
  const n = Math.max(2, Math.round((w / 2 - 0.4) / 0.3));
  for (let p = 0; p < 2; p++) for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const x = s * (0.48 + i * ((w / 2 - 0.6) / Math.max(1, n - 1))), y = p ? 0.84 : 0.31;
    pon(g, K.malla(K.caja(0.16, 0.29, 0.01), '#262c33', { sinTinta: true }), x, y, zf + 0.0205);
    if (i === 0 && p === 1 && s === -1) pon(g, K.malla(K.caja(0.1, 0.13, 0.006), '#e8dcbc', { sinTinta: true }), x, y + 0.02, zf + 0.028);   // un papel pegado
  }
  // el cartel pintado a mano en el portal
  const ct = cartel(K, 'cerrada', 'ESCUELA', 'CERRADA', { w: 0.34, h: 0.2, alto: 0, postes: false, op: { fondo: '#f1e2c0', tinta: '#b8402a' } }); ct.position.set(0, 0.5, zf + 0.12); g.add(ct);
  // la cinta que cruza el portón
  pon(g, K.malla(K.caja(0.5, 0.012, 0.004), '#e0b030', { sinTinta: true }), 0, 0.42, zf + 0.13).rotation.z = 0.35;
  // LA MESA en la puerta, con su toldo: los cuadernillos apilados y las canastas
  const mz = zf + 0.55, mx = 0.55;
  const m = mesa(K, { w: 0.95, d: 0.3, h: 0.3 }); m.scale.set(1, 1, 1.1); m.position.set(mx, 0, mz); g.add(m);
  B(K, g, 0.95, 0.004, 0.33, '#f4f0e4', mx, 0.3, mz, { sinTinta: true });
  for (const [x, n] of [[-0.35, 6], [-0.22, 4], [-0.09, 5]]) { const q = cuadernillo(K, { n, color: ['#e8b84a', '#7ab0d8', '#e07a8a'][n % 3] }); q.scale.setScalar(1.3); q.position.set(mx + x, 0.304, mz - 0.02); g.add(q); }
  for (const x of [0.12, 0.3]) { const q = canasta(K); q.scale.setScalar(1.2); q.position.set(mx + x, 0.304, mz); q.rotation.y = x * 2; g.add(q); }
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.01, 0.01, 0.62, 5), '#8a8f94', { sinTinta: true }), mx + s * 0.5, 0.31, mz + 0.18);
  toldo(K, g, 1.1, mx, 0.62, mz + 0.0, 0.34, '#d9583a', '#f4f2ec');
  const mesaTapa = new THREE.Group(); g.add(mesaTapa);
  if (fila) {   // la fila: la maestra detrás de la mesa y tres vecinos con tapabocas, cada uno con su metro
    const T = (t, x, z, rot, s, lleva, extra = {}) => g.add(gente(K, x, z, rot, { tipo: t, semilla: s, pose: 'quieto', lleva, tapabocas: true, ...extra }));
    T('maestra', mx + 0.05, mz - 0.28, 0, 1, null);
    T('madre', mx - 0.75, mz + 0.35, -1.2, 2, 'canasta'); T('abuelo', mx - 1.0, mz + 0.62, -1.0, 3, null); T('ninaCasa', mx - 0.5, mz + 0.2, -1.4, 4, 'cuadernillo');
  }
  g.userData = { alto: h + 0.7, mesa: [mx, mz], puerta: [0, zf + 0.3] };
  return g;
}

/* ---------- el aula abierta: maqueta con la pared del frente quitada ----------
   el piso, la pared del fondo con el pizarrón y la de la izquierda con su ventana; seis pupitres con sus XO, la maestra */
export function aula(K) {
  const g = new THREE.Group(), w = 1.9, d = 1.2, hw = 0.95;
  B(K, g, w + 0.1, 0.06, d + 0.1, '#b7a98f', 0, -0.06, 0, O(0.0015));
  B(K, g, w, 0.02, d, '#d8c6a0', 0, 0, 0, { sinTinta: true });
  for (let i = 1; i < 8; i++) franja(K, 0.006, d, -w / 2 + i * w / 8, 0, '#c4b08a', 0.021);
  B(K, g, w, hw, 0.06, MV.escuela, 0, 0, -d / 2 - 0.03, O(0.002));
  B(K, g, 0.06, hw, d + 0.06, MV.escuelaD, -w / 2 - 0.03, 0, 0, O(0.002));
  B(K, g, w, 0.07, 0.07, MV.escuelaT, 0, hw, -d / 2 - 0.03, O(0.001));
  B(K, g, 0.07, 0.07, d + 0.07, MV.escuelaT, -w / 2 - 0.03, hw, 0, O(0.001));
  const pz = plano(K, g, matTex(K, 'mat-pizarron', 192, 96, (c, W, H) => {
    c.fillStyle = '#2f4a3e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#6b4f34'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6);
    c.strokeStyle = '#f4f2ec'; c.lineWidth = 3; c.beginPath(); c.moveTo(16, 30); c.lineTo(100, 28); c.moveTo(16, 50); c.lineTo(120, 52); c.moveTo(16, 70); c.lineTo(80, 68); c.stroke();
    c.beginPath(); c.arc(150, 55, 20, 0, 7); c.stroke();
  }), 1.0, 0.5, 0.15, 0.5, -d / 2 + 0.005);
  // la ventana de la pared izquierda
  B(K, g, 0.012, 0.4, 0.5, MV.blanco, -w / 2 + 0.006, 0.4, 0.15, O(0.0008));
  B(K, g, 0.012, 0.34, 0.44, '#a8cfee', -w / 2 + 0.013, 0.43, 0.15, { sinTinta: true });
  // la maestra con su escritorio
  const m = mesa(K, { w: 0.5, d: 0.2, h: 0.3 }); m.position.set(-0.55, 0, -d / 2 + 0.3); g.add(m);
  g.add(gente(K, -0.6, -d / 2 + 0.18, 0.1, { tipo: 'maestra', semilla: 2, pose: 'narrar' }));
  // seis pupitres con sus niños y sus XO
  let k = 0;
  for (const z of [-0.12, 0.34]) for (const x of [-0.2, 0.28, 0.76]) {
    const mm = mesa(K, { w: 0.34, d: 0.22, h: 0.3 }); mm.position.set(x, 0, z); g.add(mm);
    const l = xo(K, { s: 1.2, abierta: 1.95 }); l.position.set(x, 0.3, z); l.rotation.y = Math.PI; g.add(l);
    const s = silla(K, { color: '#c8b48a' }); s.position.set(x, 0, z + 0.22); s.rotation.y = Math.PI; g.add(s);
    g.add(gente(K, x, z + 0.24, Math.PI, { tipo: k % 2 ? 'nina' : 'nino', semilla: k + 2, pose: 'sentado', e: { asiento: 0.205 } })); k++;
  }
  g.userData = { alto: hw + 0.08, abierta: true };
  return g;
}

/* ---------- las tarjetas ---------- */
/* un pedazo de suelo a lo justo bajo una pieza: w × d con el centro en (x, z) */
const pad = (K, g, w, d, x, z, tipo = 'vereda', semilla = 3) => g.add(suelo(K, w, d, x, z, { tipo, semilla }));
const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };

export function opciones(K) {
  const lugar = (g, o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; g.add(o); return o; };

  // A: la web en el barrio, la escuela con su antena, la plaza con wifi (etapa final de cada una)
  const gA = new THREE.Group();
  const ciber = cibercafe(K, { etapa: 3 }), esc = escuelaCeibal(K, { etapa: 3 }), pla = plazaWifi(K, { etapa: 3 });
  pad(K, gA, 1.4, 1.5, -1.6, 1.5, 'vereda', 3); pad(K, gA, 2.7, 1.9, 1.3, 0.3, 'vereda', 5); pad(K, gA, 2.0, 1.7, 3.4, -1.4, 'plaza', 6);
  lugar(gA, ciber, -1.6, 1.5); lugar(gA, esc, 1.3, 0.3); lugar(gA, pla, 3.4, -1.4);
  // B: Wikipedia, el estudio, la escuela cerrada
  const gB = new THREE.Group();
  const bib = bibliotecaWiki(K, { etapa: 3 }), est = estudioVideo(K, { etapa: 3 }), cer = escuelaCerrada(K);
  pad(K, gB, 1.9, 1.9, -1.9, 1.7, 'vereda', 7); pad(K, gB, 1.3, 1.3, -0.1, 0.6, 'vereda', 8); pad(K, gB, 2.9, 2.5, 1.7, -1.5, 'vereda', 9);
  lugar(gB, bib, -1.9, 1.7); lugar(gB, est, -0.1, 0.6); lugar(gB, cer, 1.7, -1.5);
  // C: la misma escuela en sus tres etapas, y aparte el aula abierta
  const gC = new THREE.Group();
  const e1 = escuelaCeibal(K, { etapa: 1 }), e2 = escuelaCeibal(K, { etapa: 2 }), e3 = escuelaCeibal(K, { etapa: 3 }), au = aula(K);
  pad(K, gC, 2.7, 1.9, -2.7, 2.7, 'vereda', 1); pad(K, gC, 2.7, 1.9, 0.0, 0.0, 'vereda', 2); pad(K, gC, 2.7, 1.9, 2.7, -2.7, 'vereda', 3);
  lugar(gC, e1, -2.7, 2.7); lugar(gC, e2, 0, 0); lugar(gC, e3, 2.7, -2.7);
  pad(K, gC, 2.3, 1.6, 4.7, 1.9, 'vereda', 4); lugar(gC, au, 4.7, 1.9);
  const nA = tri(esc), nB = tri(cer);
  const dato = () => `Triángulos: cibercafé ${Math.round(tri(ciber) / 100) / 10} k, escuela ${Math.round(nA / 100) / 10} k, plaza ${Math.round(tri(pla) / 100) / 10} k.`;
  window.__mvd = Object.assign(window.__mvd || {}, { saberes: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  const anim = g => (t, dt) => animarTodo(g, t, dt);
  return [
    { g: gA, pieza: esc, anim: anim(gA), luz: LUCES.dia,
      nombre: 'La web en el barrio, el Plan Ceibal y la plaza con wifi',
      texto: 'A la izquierda, el cibercafé de la esquina en su última etapa: el toldo de rayas y las pantallas en la vidriera, el cartel-monitor sobre la azotea y, arriba, el piso nuevo con su antena. Al medio, la escuela pública con su mástil alto, el panel y los arcos de wifi, y una segunda antena con su panel solar. A la derecha, la plaza con wifi abierto: los bancos con niños de túnica y de ropa de casa, cada uno con su laptop verde y blanca, y el poste con su señal.',
      nota: `Estimado: el aspecto del cibercafé de los 90 y de la antena de la escuela (la búsqueda web no halló una descripción de ninguno de los dos; van como mástil, panel y arcos, sin copiar logotipos); el piso alto y el panel solar son invención. Firme: Ceibal, 2007, la laptop con sus orejas. La Escuela 24 de Villa Cardal (10-V-2007) va en la ficha, no como edificio. ${dato()}`,
      motor: 'Escala del kit (1 = una baldosa; cibercafé 1,0 × 0,8, escuela 2,3 × 1,0, plaza 1,9 × 1,6): se mezclan con casa() y escuela() del tablero. Cada etapa cambia la silueta.' },
    { g: gB, pieza: cer, anim: anim(gB), luz: LUCES.dia,
      nombre: 'Wikipedia, el estudio de video y la escuela cerrada',
      texto: 'A la izquierda, el centro donde se edita la enciclopedia: la gran pantalla con el artículo sobre la puerta (con una línea corregida en rojo), la mesa del porche con tres niños y tres laptops, y el cartel pintado a mano «la fuente, siempre». Al centro, el estudio: una casa con la ventana encendida y, en la azotea, el trípode con su luz de aro, la parabólica y el cartel de la clase. A la derecha, la escuela de marzo de 2020: las ventanas oscuras de día, el portón cerrado con su cinta y su cartel, y en la puerta la mesa con los cuadernillos y las canastas, con la fila de vecinos con tapabocas.',
      nota: 'Estimado: el centro de Wikipedia y el estudio de video son invenciones (un tipo de encuentro, una casa cualquiera). Firme: Wikipedia, 15-I-2001; escuelas cerradas el 14-III-2020; comida y canastas en las escuelas. Licencia del plan: que los cuadernillos se dieran en la misma mesa que la comida. Carteles con texto inventado, sin logotipos.',
      motor: 'La escuela cerrada es la misma escuela del kit con las ventanas oscurecidas: en el juego se cambia por la de Ceibal al llegar el saber 5 y vuelve en el 6.' },
    { g: gC, pieza: e3, anim: anim(gC), luz: LUCES.dia, reco: true,
      nombre: 'La escuela, en sus tres etapas, y el aula abierta',
      texto: 'La misma escuela tres veces. Etapa 1: la caja de las XO en la vereda, con la maestra que abre una. Etapa 2: el mástil alto con su panel y los arcos de wifi. Etapa 3: el mástil más alto, la segunda antena y su panel solar. Abajo a la derecha, el aula como maqueta abierta (la pared del frente quitada): la pizarra, la maestra, seis pupitres con sus XO abiertas y su niño.',
      nota: 'Lo que crece es la antena (plan: «lo que crece por etapas»). Estimado: la forma del mástil y del panel solar; el aula típica (pizarra verde, pupitres sueltos).',
      motor: 'La silueta se lee desde la azotea: el mástil es lo más alto del tablero después del Salvo. La escuela cerrada de 2020 está en la tarjeta B.' },
  ];
}
