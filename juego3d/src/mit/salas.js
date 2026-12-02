/* ============================================================
   mit/salas · fila 3 de la hoja: LOS EDIFICIOS Y LAS SALAS DE LOS SEIS SABERES (docs/era19-plan.md)
   Seis piezas, cada una con `etapa` 1, 2 o 3 (cada etapa cambia la SILUETA) y UN rasgo que se lee desde la cámara isométrica:
     bbn(K, { etapa })            el bloque de ladrillo de BBN con el mástil de antena (donde nació Logo, 1967)
     laboratorioLogo(K, { etapa })la torre de hormigón de Technology Square con su zócalo y la antena parabólica
     edificio20(K, { etapa })     el barracón largo de madera gris, de tres pisos, con sus alas en peine (el lugar del secreto)
     hennigan(K, { etapa })       la escuela pública de Boston con su patio, su bandera y el ala de las computadoras (Headlight)
     salaComputacion(K, { etapa, abierta })  la sala de los ochenta: maqueta que se abre al tocarla (abierta: true)
     mediaLab(K, { etapa })       el edificio Wiesner de paneles blancos con la franja de color
   Lo firme (búsqueda web, 2026-11-29): el edificio 20 fue un edificio temporal de madera de tres pisos, terminado en 1943
   para una extensión del Laboratorio de Radiación, derribado en 1998 (Wikipedia; MIT News 1998); el 545 de Technology
   Square abrió en 1963 y albergó a Project MAC y luego al laboratorio de IA, en el piso 9 (MIT News 2004); el Wiesner
   Building es de I. M. Pei & Partners, 1985, revestido de paneles blancos de aluminio con franjas de color de Kenneth Noland
   (SAH Archipedia; MIT List); la escuela Hennigan es una escuela pública primaria de Jamaica Plain, con más de 80
   computadoras en un ala (Headlight).
   Lo estimado (dicho en las tarjetas): todas las proporciones y el número de pisos y ventanas (apretados a escala de juego);
   el color del hormigón y del revestimiento del edificio 20; el techo (casi plano, con un leve faldón); las alas del edificio 20;
   el aspecto exterior de BBN (un bloque de oficinas de ladrillo: no hallé foto fiable) y el de la escuela Hennigan (ladrillo, dos
   pisos); las etapas (el plan las pide; los edificios reales no crecieron así). Costa Rica 1988: el plan no nombra ningún
   edificio (solo la visita de una maestra), así que no hay pieza.
   ESCALA: la del kit (1 = una baldosa, una persona ~0,9, un niño ~0,6); el domo mide 4,4 × 1,9 y sube a 3,05: la torre
   de Technology Square llega a 2,3 y el barracón a 0,95, para que se mezclen en el tablero.
   ============================================================ */
import * as THREE from 'three';
import {
  MI, pon, r2, O, h3, propia, textura, fundir, animarTodo, mirar, bloque, arbol, suelo, franja, gente,
  terminal, micro, teletipo, mesa, silla, cajaDisquetes, tortugaPiso, papelDibujo, brillo, lamina, LUCES,
} from './comun.js';

export const FILA = {
  titulo: '3 · Los edificios y las salas de los saberes', lista: true, clase: 'ancha', propio: true,
  sub: 'los lugares de la época por etapas: BBN, el laboratorio Logo de Technology Square, el edificio 20 de madera, la escuela Hennigan, la sala de computación y el Media Lab. Cada tarjeta se encuadra sola',
};

/* ---------- ayudas propias ---------- */
const cj = (g, w, h, d, color, x, y, z, K, gr = 0.003) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, O(gr)), x, y, z);
/* techo a dos aguas muy bajo: la sección (ancho d, cumbre hc) extruida a lo largo de x */
function dosAguas(K, w, d, hc, color, vuelo = 0.03) {
  const s = new THREE.Shape(); s.moveTo(-d / 2 - vuelo, 0); s.lineTo(d / 2 + vuelo, 0); s.lineTo(0, hc); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: w + vuelo * 2, bevelEnabled: false }); geo.translate(0, 0, -(w + vuelo * 2) / 2); geo.rotateY(Math.PI / 2);
  return K.malla(propia(geo), color, O(0.0015));
}
const cache = new Map();
const matTx = (K, clave, w, h, dib) => { if (!cache.has(clave)) cache.set(clave, K.matMapa(textura(clave, w, h, dib))); return cache.get(clave); };
/* el muro de tablas (el barracón de 1943: tablas de madera traslapadas, curtidas, color de madera vieja) con sus ventanas de marco
   claro (cols × pisos), o un muro ciego. A doble resolución, con la sombra de cada tabla bien marcada: que se lea madera también de lejos */
function matMadera(K, cols, pisos, ciego = false) {
  return matTx(K, `sa-mad4-${cols}-${pisos}-${ciego}`, cols * 40, pisos * 60 + 20, (g, W, H) => {
    g.fillStyle = '#b39a74'; g.fillRect(0, 0, W, H);
    const tonos = ['#b9a07a', '#ae9570', '#c0a882', '#b29972', '#c4ad88'];
    for (let y = 0, k = 0; y < H; y += 12, k++) {                                  // cada tabla: su tono, la luz arriba y la sombra del traslape abajo
      g.fillStyle = tonos[Math.floor(h3(k, 3) * tonos.length)]; g.fillRect(0, y, W, 12);
      g.fillStyle = 'rgba(255,240,215,0.22)'; g.fillRect(0, y, W, 1);
      g.fillStyle = 'rgba(60,44,26,0.6)'; g.fillRect(0, y + 9, W, 3);
      for (let x = h3(k, 9) * 90; x < W; x += 70 + h3(k, x, 2) * 60) { g.fillStyle = 'rgba(60,44,26,0.45)'; g.fillRect(x, y, 1.5, 9); }   // las juntas
    }
    for (let i = 0; i < W * H / 260; i++) { g.fillStyle = h3(i, 5) > 0.5 ? 'rgba(80,60,40,0.16)' : 'rgba(240,225,200,0.10)'; g.fillRect(h3(i, 6) * W, h3(i, 7) * H, 14 + h3(i, 8) * 22, 1.5); }   // la veta
    g.fillStyle = '#5f5242'; g.fillRect(0, H - 16, W, 16);
    g.fillStyle = '#c9b79a'; g.fillRect(0, 0, 5, H - 16); g.fillRect(W - 5, 0, 5, H - 16);   // las tablas de esquina, más claras
    if (ciego) return;
    for (let f = 0; f < pisos; f++) for (let c = 0; c < cols; c++) {
      const x = c * 40 + 11, y = 12 + f * 60 + 14;                               // ventanas chicas: entre ellas se ven las tablas
      g.fillStyle = '#e6dcc4'; g.fillRect(x - 2, y - 2, 22, 32); g.fillStyle = '#3f4b55'; g.fillRect(x + 1, y + 1, 16, 26);
      g.fillStyle = '#e6dcc4'; g.fillRect(x + 8, y + 1, 2, 26); g.fillRect(x + 1, y + 12, 16, 2);
      g.fillStyle = 'rgba(52,38,24,0.5)'; g.fillRect(x - 3, y + 30, 24, 3);       // el alféizar de tabla
    }
  });
}
/* los paneles blancos del Media Lab: la cuadrícula de losas, ventanas angostas y la franja de color (la de Noland) */
function matPaneles(K, cols, pisos, franjas = true) {
  return matTx(K, `sa-pan-${cols}-${pisos}-${franjas}`, cols * 24, pisos * 30, (g, W, H) => {
    g.fillStyle = '#f3f2ee'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(110,110,120,0.30)';
    for (let x = 0; x <= W; x += 24) g.fillRect(x - 1, 0, 2, H);
    for (let y = 0; y <= H; y += 30) g.fillRect(0, y - 1, W, 2);
    for (let f = 0; f < pisos; f++) for (let c = 0; c < cols; c++) if (h3(c, f, 3) > 0.35) { g.fillStyle = '#3f5568'; g.fillRect(c * 24 + 7, f * 30 + 7, 10, 16); g.fillStyle = 'rgba(210,225,240,0.4)'; g.fillRect(c * 24 + 8, f * 30 + 8, 3, 14); }
    if (franjas) { const cs = ['#d8402e', '#f08a2a', '#f2c63a', '#3aa86a', '#2f6fc0', '#7a4ab0']; const y0 = Math.floor(pisos / 2) * 30 - 18; cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, y0 + i * 6, W, 6); }); }
  });
}
const lam = (K, mat, w, h, x, y, z, ry = 0) => { const m = lamina(K, mat, w, h); m.position.set(x, y, z); m.rotation.y = ry; return m; };
/* las cuatro paredes de un volumen con un mismo material (caras visibles z y x; las otras, ciegas por si se gira) */
function muros(K, g, w, h, d, mat, x = 0, z = 0) {
  g.add(lam(K, mat, w, h, x, h / 2, z + d / 2 + 0.004), lam(K, mat, d, h, x + w / 2 + 0.004, h / 2, z, Math.PI / 2));
}
const vitrina = (K, g, w, h, x, y, z, ry = 0, color = '#5d7c90') => { const m = K.malla(K.caja(r2(w), r2(h), 0.012), color, { sinTinta: true, sombra: false }); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
const fin = (K, g, escala = 0.004) => { fundir(K, g, escala); return g; };
function cerco(K, g, x0, z0, x1, z1, h = 0.1, color = '#6a7078') {
  const L = Math.hypot(x1 - x0, z1 - z0), m = K.malla(K.caja(r2(L), 0.012, 0.012), color, { sinTinta: true }); m.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(m);
  const n = Math.max(2, Math.round(L / 0.3));
  for (let i = 0; i <= n; i++) pon(g, K.malla(K.cilindro(0.006, 0.006, r2(h), 4), color, { sinTinta: true }), x0 + (x1 - x0) * i / n, h / 2, z0 + (z1 - z0) * i / n);
}
function antena(K, g, x, y, z, { alto = 0.5, plato = false } = {}) {
  pon(g, K.malla(K.cilindro(0.012, 0.016, r2(alto), 5), MI.metalD, { sinTinta: true }), x, y + alto / 2, z);
  if (plato) { const p = K.malla(K.cono(0.2, 0.09, 12), MI.blanco, O(0.0012)); p.rotation.x = Math.PI / 2 - 0.5; p.rotation.z = 0.3; p.position.set(x, y + alto * 0.55, z + 0.04); g.add(p); pon(g, K.malla(K.cilindro(0.01, 0.01, 0.12, 4), MI.metalD, { sinTinta: true }), x, y + alto * 0.55, z + 0.1).rotation.x = Math.PI / 2; }
  else for (const [dy, l] of [[0.95, 0.14], [0.75, 0.2], [0.55, 0.26]]) pon(g, K.malla(K.caja(r2(l), 0.01, 0.01), MI.metalL, { sinTinta: true }), x, y + alto * dy, z);
  pon(g, K.malla(K.esfera(0.018, 0.4), brillo(K, '#ff4a3a', 1), { sinTinta: true }), x, y + alto + 0.01, z);
}

/* ============ 1. BBN: el bloque de ladrillo con el mástil (Logo nace aquí, 1967) ============ */
export function bbn(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), w = etapa >= 2 ? 2.2 : 1.8, h = etapa >= 3 ? 1.05 : 0.8, pisos = etapa >= 3 ? 3 : 2;
  const b = bloque(K, { tipo: 'ladrillo', w, d: 1.0, h, pisos, caras: ['z', 'x'], semilla: 11 }); b.position.set(0, 0, 0); g.add(b);
  cj(g, 0.5, 0.025, 0.12, MI.calizaD, -w / 2 + 0.45, 0.4, 0.55, K);                                  // el alero de la entrada
  cj(g, 0.26, 0.38, 0.02, '#4a3a2e', -w / 2 + 0.45, 0.2, 0.505, K);                                    // la puerta
  if (etapa >= 2) { const a = bloque(K, { tipo: 'ladrillo', w: 0.9, d: 1.5, h: 0.62, pisos: 2, caras: ['z', 'x'], semilla: 17 }); a.position.set(w / 2 - 0.2, 0, -0.9); g.add(a); }   // el ala del fondo (el cuarto de la tortuga)
  cj(g, 0.46, 0.2, 0.4, MI.beigeD, 0.1, h + 0.12, 0, K);                                              // el cuarto de máquinas del techo
  antena(K, g, w / 2 - 0.3, h + 0.02, 0.15, { alto: etapa >= 3 ? 0.95 : 0.6 });
  if (etapa >= 3) antena(K, g, -0.5, h + 0.02, -0.2, { alto: 0.45 });
  g.add(suelo(K, w + 0.7, 2.7, 0.1, -0.25, { tipo: 'pav', semilla: 2 }).clone());
  const a1 = arbol(K, 0.8, 4, { especie: 'arce' }); a1.position.set(-w / 2 - 0.2, 0, 0.95); g.add(a1);
  g.userData = { alto: h + 1.0, etapa };
  return g;
}

/* ============ 2. EL LABORATORIO LOGO: la torre de hormigón de Technology Square ============ */
export function laboratorioLogo(K, { etapa = 1, luz = 0 } = {}) {
  const g = new THREE.Group(), H = [1.3, 1.85, 2.4][etapa - 1];
  const zo = bloque(K, { tipo: 'hormigon', w: 2.0, d: 1.2, h: 0.5, pisos: 2, caras: ['z', 'x'], semilla: 3, luz }); g.add(zo);                  // el zócalo
  const to = bloque(K, { tipo: 'hormigon', w: 1.0, d: 0.8, h: H, pisos: Math.round(H / 0.3), caras: ['z', 'x'], semilla: 5, luz, alta: false }); to.position.set(-0.3, 0.5, 0); g.add(to);   // la torre
  cj(g, 1.04, 0.035, 0.84, MI.hormigonD, -0.3, 0.5 + H * 0.5 + 0.02, 0, K, 0.001);                // la banda de remate a mitad (los pisos de las máquinas)
  const py = 0.5 + H;
  cj(g, 0.42, 0.14, 0.36, MI.hormigonD, -0.5, py + 0.1, 0, K);                                      // el penthouse de máquinas
  if (etapa >= 2) antena(K, g, -0.1, py + 0.03, 0.15, { alto: 0.4, plato: true });
  if (etapa >= 3) { antena(K, g, -0.6, py + 0.17, 0.1, { alto: 0.5 }); cj(g, 0.5, 0.012, 0.012, MI.metalD, -0.35, py + 0.45, 0.1, K); }
  cj(g, 0.7, 0.03, 0.34, MI.metalD, 0.55, 0.36, 0.7, K);                                           // la marquesina de la entrada
  for (const x of [0.28, 0.82]) pon(g, K.malla(K.cilindro(0.012, 0.012, 0.34, 5), MI.metalD, { sinTinta: true }), x, 0.17, 0.85);
  const a = arbol(K, 0.7, 8, { especie: 'roble' }); a.position.set(1.25, 0, 0.5); g.add(a);
  g.userData = { alto: py + 0.4, etapa };
  return g;
}

/* ============ 3. EL EDIFICIO 20: el barracón de madera, largo, con sus alas (el lugar del secreto) ============ */
export function edificio20(K, { etapa = 1, luz = 0 } = {}) {
  const g = new THREE.Group(), L = [2.6, 3.4, 3.4][etapa - 1], D = 0.62, H = 0.95;
  const cols = Math.round(L / 0.2), mat = matMadera(K, cols, 3), matC = matMadera(K, Math.round(D / 0.2), 3), ciego = matMadera(K, 4, 3, true);
  const cuerpo = (w, d, h, x, z, mF, mL) => {                                                                                  // un volumen de tablas con su techo
    cj(g, w, h, d, '#ad9470', x, h / 2, z, K, 0.003);
    g.add(lam(K, mF, w, h, x, h / 2, z + d / 2 + 0.003)); g.add(lam(K, mL, d, h, x + w / 2 + 0.003, h / 2, z, Math.PI / 2));
    const t = dosAguas(K, w, d, 0.07, '#4e4c48'); t.position.set(x, h, z); g.add(t);
    cj(g, w + 0.04, 0.025, d + 0.04, '#6e6a5e', x, 0.012, z, K, 0.001);
  };
  cuerpo(L, D, H, 0, 0, mat, matC);
  const ala = (x, largo) => { const d = largo, w = 0.5, h = 0.64; cuerpo(w, d, h, x, -D / 2 - d / 2 + 0.02, matMadera(K, 3, 2), matMadera(K, Math.round(d / 0.2), 2)); };
  if (etapa >= 2) ala(-L / 2 + 0.45, 0.9);
  if (etapa >= 3) { ala(L / 2 - 0.45, 0.9); ala(0, 0.55); }
  // la caja de la escalera exterior y la chimenea de ladrillo (las dos humildes y reconocibles)
  cj(g, 0.22, 0.2, 0.2, '#8a867a', L / 2 - 0.65, H + 0.1, -0.1, K);
  cj(g, 0.1, 0.26, 0.1, MI.ladrilloD, -L / 2 + 0.7, H + 0.13, -0.05, K);
  const porche = cj(g, 0.34, 0.025, 0.22, '#6e6a5e', 0.2, 0.34, D / 2 + 0.1, K); void porche;
  for (const x of [0.06, 0.34]) pon(g, K.malla(K.cilindro(0.01, 0.01, 0.34, 5), '#6e6a5e', { sinTinta: true }), x, 0.17, D / 2 + 0.19);
  cj(g, 0.16, 0.26, 0.012, '#5a463a', 0.2, 0.15, D / 2 + 0.006, K);                              // la puerta
  if (luz > 0) pon(g, K.malla(K.caja(0.1, 0.12, 0.012), brillo(K, '#ffd88a', 1), { sinTinta: true }), -0.8, 0.78, D / 2 + 0.01);   // una ventana encendida (el club)
  g.add(suelo(K, L + 0.5, 1.1, 0, 0.2, { tipo: 'asfalto', semilla: 4 }).clone());
  g.userData = { alto: H + 0.35, etapa };
  return g;
}

/* ============ 4. LA ESCUELA HENNIGAN: el patio con su bandera y el ala de las computadoras (Headlight) ============ */
export function hennigan(K, { etapa = 1 } = {}) {
  const g = new THREE.Group(), h = 0.85;
  const prin = bloque(K, { tipo: 'ladrillo', w: 1.9, d: 0.8, h, pisos: 2, caras: ['z', 'x'], semilla: 21 }); prin.position.set(-0.3, 0, -0.2); g.add(prin);
  cj(g, 0.5, 0.2, 0.32, MI.calizaD, -0.3, h + 0.15, -0.2, K);                                       // el cuerpo de la escalera
  cj(g, 0.34, 0.04, 0.24, MI.calizaS, -0.3, 0.32, 0.3, K);                                           // el alero de la entrada
  cj(g, 0.22, 0.32, 0.02, '#4a3a2e', -0.3, 0.16, 0.205, K);
  if (etapa >= 2) { const a = bloque(K, { tipo: 'ladrillo', w: 0.8, d: 1.5, h: 0.52, pisos: 1, caras: ['z', 'x'], semilla: 25, luz: 0.7 }); a.position.set(1.05, 0, 0.4); g.add(a); }   // el ala de las computadoras
  if (etapa >= 3) { const t = bloque(K, { tipo: 'ladrillo', w: 0.7, d: 0.9, h: 0.5, pisos: 1, caras: ['z', 'x'], semilla: 29, luz: 0.5 }); t.position.set(1.05, 0, 1.45); g.add(t);   // el taller de LEGO
    for (let i = 0; i < 2; i++) { const d = K.malla(K.cono(0.1, 0.08, 4), '#9fc2d8', { sinTinta: true }); d.rotation.y = Math.PI / 4; d.position.set(0.85 + i * 0.3, 0.54, 1.45); g.add(d); } }
  // el patio: el asfalto, la rayuela, el cerco, el mástil con la bandera y el árbol
  g.add(suelo(K, 2.6, 1.2, 0.2, 0.95, { tipo: 'asfalto', semilla: 6, losa: false }).clone());
  for (let i = 0; i < 5; i++) cj(g, 0.1, 0.004, 0.1, ['#f2e6c8', '#f2c63a'][i % 2], -0.9 + (i % 2) * 0.1, 0.012, 0.75 + i * 0.12, K, 0.0005);
  cerco(K, g, -1.45, 1.55, 0.6, 1.55, 0.12);
  const mx = -0.95, mz = 0.55;
  pon(g, K.malla(K.cilindro(0.012, 0.016, 1.55, 5), MI.metalL, { sinTinta: true }), mx, 0.775, mz);
  const banderaMat = matTx(K, 'sa-bandera', 120, 64, (c, w, hh) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#f4f2ec' : '#c8382f'; c.fillRect(0, i * hh / 7, w, hh / 7 + 1); } c.fillStyle = '#2c3d7a'; c.fillRect(0, 0, w * 0.45, hh * 4 / 7); c.fillStyle = '#f4f2ec'; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) c.fillRect(8 + x * 12 + (y % 2) * 6, 7 + y * 12, 3, 3); });
  const bd = lam(K, banderaMat, 0.4, 0.22, mx + 0.21, 1.4, mz); bd.material.side = THREE.DoubleSide; g.add(bd);
  pon(g, K.malla(K.esfera(0.022, 0.4), MI.amarilloD, { sinTinta: true }), mx, 1.57, mz);
  const a1 = arbol(K, 0.85, 13, { especie: 'olmo' }); a1.position.set(-1.25, 0, 0.05); g.add(a1);
  g.userData = { alto: 1.6, etapa };
  return g;
}

/* ============ 5. LA SALA DE COMPUTACIÓN: la maqueta de los ochenta (abierta al tocarla) ============ */
export function salaComputacion(K, { etapa = 1, abierta = false } = {}) {
  const g = new THREE.Group(), W = [1.3, 2.2, 2.7][etapa - 1], D = [1.2, 1.5, 1.7][etapa - 1], h = 0.9, e = 0.05;
  const x0 = -W / 2, z0 = -D / 2;
  // el piso de linóleo y la franja de baldosas
  cj(g, W, 0.04, D, '#cfc9b6', 0, 0.02, 0, K, 0.0015);
  for (let i = 0; i < Math.floor(W / 0.3); i++) cj(g, 0.012, 0.002, D, '#b8b29c', x0 + 0.3 + i * 0.3, 0.042, 0, K, 0.0003);
  // las paredes: la del fondo (-z) y la izquierda (-x) enteras; abierta: las del frente bajas; cerrada: todo y el techo
  const mp = '#e9e2cf', matV = matTx(K, `sa-ven-${etapa}`, 120, 60, (c, w, hh) => { c.fillStyle = mp; c.fillRect(0, 0, w, hh); for (let i = 0; i < 3; i++) { c.fillStyle = '#8fb0c4'; c.fillRect(8 + i * 38, 14, 28, 30); c.fillStyle = '#f4f2ec'; c.fillRect(8 + i * 38 + 13, 14, 2, 30); } c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, hh - 6, w, 6); });
  cj(g, W, h, e, mp, 0, h / 2, z0 + e / 2, K, 0.002); g.add(lam(K, matV, W - 0.02, h - 0.1, 0, h / 2 + 0.03, z0 + e + 0.003));
  cj(g, e, h, D, mp, x0 + e / 2, h / 2, 0, K, 0.002);
  cj(g, W, 0.025, e, MI.marron, 0, 0.012, z0 + e + 0.01, K, 0.0005);
  if (abierta) { cj(g, W, 0.12, e, mp, 0, 0.1, D / 2 - e / 2, K, 0.002); cj(g, e, 0.12, D, mp, W / 2 - e / 2, 0.1, 0, K, 0.002); }
  else {
    cj(g, W, h, e, mp, 0, h / 2, D / 2 - e / 2, K, 0.002); cj(g, e, h, D, mp, W / 2 - e / 2, h / 2, 0, K, 0.002);
    g.add(lam(K, matV, W - 0.04, h - 0.1, 0, h / 2 + 0.03, D / 2 + 0.003)); g.add(lam(K, matV, D - 0.04, h - 0.1, W / 2 + 0.003, h / 2 + 0.03, 0, Math.PI / 2));
    cj(g, 0.2, 0.62, 0.012, '#4a3a2e', x0 + 0.5, 0.33, D / 2 + 0.01, K, 0.0005);
    cj(g, W + 0.08, 0.04, D + 0.08, MI.techo, 0, h + 0.02, 0, K, 0.002);
    if (etapa >= 2) { cj(g, W * 0.45, 0.14, 0.4, MI.beigeD, -W * 0.15, h + 0.11, -D / 2 + 0.3, K); }   // el cuarto del clima
  }
  // la silueta de cada etapa: la repisa alta con letrero de la sala
  cj(g, W * 0.6, 0.012, 0.08, '#c9a028', 0, h + 0.2 * 0, 0, K, 0.0005).visible = false;
  // el mobiliario
  const maquina = (x, z, i, ry = 0) => { const m = micro(K, { figura: ['casa', 'cuadrado', 'casa', 'cuadrado'][i % 4], avance: 0.4 + (i % 3) * 0.25 }); m.scale.setScalar(0.85); m.position.set(x, 0.38, z); m.rotation.y = ry; g.add(m); };
  const puesto = (x, z, i, ninos) => {
    const t = mesa(K, { w: 0.62, d: 0.32 }); t.position.set(x, 0.04, z); g.add(t);
    maquina(x - 0.04, z - 0.02, i);
    const s = silla(K, { color: [MI.naranja, MI.turquesa, MI.amarillo80][i % 3] }); s.position.set(x, 0.04, z + 0.36); s.rotation.y = Math.PI; g.add(s);
    if (ninos) g.add(gente(K, x, z + 0.38, mirar(x, z + 0.38, x, z - 1), { tipo: ['nino80', 'nina80', 'nina70', 'nino70'][i % 4], semilla: 40 + i, pose: 'sentado', e: { asiento: 0.2 } }));
  };
  if (etapa === 1) {
    const tm = teletipo(K); tm.position.set(x0 + 0.35, 0.04, z0 + 0.35); tm.scale.setScalar(0.9); g.add(tm);
    const t = mesa(K, { w: 0.5, d: 0.3 }); t.position.set(0.2, 0.04, -0.25); g.add(t);
    const te = terminal(K, { figura: 'cuadrado', avance: 0.6 }); te.scale.setScalar(0.9); te.position.set(0.2, 0.42, -0.28); g.add(te);
    const s = silla(K); s.position.set(0.2, 0.04, 0.05); s.rotation.y = Math.PI; g.add(s);
    g.add(gente(K, 0.2, 0.06, mirar(0.2, 0.06, 0.2, -1), { tipo: 'nina70', semilla: 2, pose: 'sentado', e: { asiento: 0.2 } }));
  } else {
    const n = etapa === 2 ? 4 : 6, cols = etapa === 2 ? 2 : 3;
    for (let i = 0; i < n; i++) { const c = i % cols, f = Math.floor(i / cols); puesto(x0 + 0.55 + c * 0.7, z0 + 0.28 + f * 0.62, i, i % 2 === 0 || etapa === 3); }
  }
  if (etapa === 3) {
    const p = mesa(K, { w: 0.34, d: 0.28 }); p.position.set(W / 2 - 0.4, 0.04, z0 + 0.3); g.add(p);
    cj(g, 0.26, 0.1, 0.2, MI.beigeD, W / 2 - 0.4, 0.47, z0 + 0.3, K);                                               // la impresora de agujas
    const papel = K.malla(K.caja(0.16, 0.12, 0.01), MI.papel, O(0.001)); papel.position.set(W / 2 - 0.4, 0.57, z0 + 0.22); papel.rotation.x = -0.25; g.add(papel);
    const r = K.malla(K.caja(0.5, 0.04, 0.1), MI.marron, O(0.001)); r.position.set(x0 + 0.3, 0.55, z0 + 0.1); r.visible = false; g.add(r);
    for (let i = 0; i < 2; i++) { const c = cajaDisquetes(K, { n: 6 }); c.position.set(W / 2 - 0.9 + i * 0.2, 0.62 + 0.0, z0 + 0.1); c.scale.setScalar(0.9); g.add(c); }
    cj(g, 0.62, 0.02, 0.14, MI.marron, W / 2 - 0.8, 0.6, z0 + 0.1, K);                                               // la repisa de disquetes
  }
  g.userData = { alto: abierta ? h : h + 0.2, etapa, abierta };
  return g;
}

/* ============ 6. EL MEDIA LAB: el edificio Wiesner de paneles blancos con la franja de color ============ */
export function mediaLab(K, { etapa = 1 } = {}) {
  const g = new THREE.Group();
  const caja = (w, h, d, x, y0, z, franjas, cols, pisos, sc = 0) => {
    const mat = matPaneles(K, cols, pisos, franjas);
    cj(g, w, h, d, '#f1f0ec', x, y0 + h / 2, z, K, 0.003); g.add(lam(K, mat, w, h, x, y0 + h / 2, z + d / 2 + 0.003)); g.add(lam(K, mat, d, h, x + w / 2 + 0.003, y0 + h / 2, z, Math.PI / 2));
    cj(g, w + 0.03, 0.03, d + 0.03, '#d6d6d4', x, y0 + h + 0.01, z, K, 0.001); void sc;
  };
  caja(1.7, 1.35, 1.1, -0.2, 0.0, 0, true, 7, 4);                                                // el volumen principal, con su franja
  if (etapa >= 2) caja(1.1, 0.8, 0.8, 1.15, 0.0, 0.5, true, 5, 2);                               // el cuerpo bajo que baja hacia la calle
  if (etapa >= 3) {                                                                                // el atrio de vidrio y la escalera exterior
    const v = K.malla(K.caja(0.8, 1.1, 0.7), '#7fa4b8', { transparent: true, opacity: 0.55, sinTinta: true }); v.position.set(-1.05, 0.55, 0.85); g.add(v);
    for (let i = 0; i <= 3; i++) cj(g, 0.012, 1.1, 0.012, '#cfd2d4', -1.45 + i * 0.267, 0.55, 1.2, K, 0.0005);
    for (let i = 0; i < 4; i++) cj(g, 0.8, 0.012, 0.012, '#cfd2d4', -1.05, 0.15 + i * 0.3, 1.2, K, 0.0005);
    cj(g, 0.84, 0.03, 0.74, '#d6d6d4', -1.05, 1.12, 0.85, K, 0.001);
  }
  // el escalón que sube al borde del techo (el sello de Pei: el volumen que retrocede) y los ventanales de la esquina
  cj(g, 0.9, 0.4, 0.7, '#f4f3ef', -0.7, 1.35 + 0.2, -0.1, K, 0.003);
  vitrina(K, g, 0.8, 0.28, -0.7, 1.55, 0.255, 0, '#4a6a80');
  cj(g, 0.9, 0.03, 0.7, '#d6d6d4', -0.7, 1.77, -0.1, K, 0.001);
  cj(g, 0.5, 0.1, 0.012, '#1c2230', 0.35, 0.3, 0.557, K, 0.0005).visible = false;
  cj(g, 0.34, 0.5, 0.012, '#4a6a80', 0.3, 0.27, 0.558, K, 0.0005);                                     // la puerta de vidrio
  const a = arbol(K, 0.7, 21, { especie: 'arce' }); a.position.set(2.0, 0, 1.1); g.add(a);
  g.add(suelo(K, 3.0, 1.9, 0.0, 0.0, { tipo: 'pav', semilla: 9, losa: false }).clone());
  g.userData = { alto: 1.8, etapa };
  return g;
}

/* ---------- las tres tarjetas ---------- */
export function opciones(K) {
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const kt = n => Math.round(n / 1000) + ' k';
  const fila = (piezas, ancho, fondo, cx, cz, tipo = 'cesped', semilla = 1) => {
    const e = new THREE.Group(), gr = new THREE.Group();
    e.add(suelo(K, ancho, fondo, cx, cz, { tipo, semilla }));
    piezas.forEach(([p, x, z, ry = 0]) => { p.position.set(x, 0, z); p.rotation.y = ry; gr.add(p); });
    gr.userData.vivo = false;
    return { e, gr };
  };
  const quitar = g => { g.traverse(o => { if (o.isMesh && o.parent && o.parent.isGroup && o.geometry && o.geometry.type === 'PlaneGeometry' && o.material && o.material.color && o.material.color.getHex() === 0xffffff && false) o.visible = false; }); };
  void quitar;

  // A: LOS TRES PRIMEROS LUGARES (en su etapa final): BBN, el laboratorio Logo y el edificio 20, con sus calles
  const A = new THREE.Group(), pA = [laboratorioLogo(K, { etapa: 3, luz: 0.5 }), edificio20(K, { etapa: 3, luz: 1 }), bbn(K, { etapa: 3 })];
  const conjA = new THREE.Group();
  conjA.add(suelo(K, 8.6, 3.3, -0.1, 0.9, { tipo: 'cesped', semilla: 3 }));
  [[pA[2], -3.4, 0.2], [pA[0], -0.6, 0.5], [pA[1], 3.0, 0.6]].forEach(([p, x, z]) => { p.position.set(x, 0, z); conjA.add(p); });
  [['investigadora', -1.9, 1.55, 0.8, 'andar', 'listado'], ['estudiante', 1.2, 1.5, -2.2, 'andar', 'disquete'], ['investigador', 4.2, 1.9, 2.4, 'andar', null], ['estudianta', -4.0, 1.4, 0.5, 'andar', 'carpeta']]
    .forEach(([t, x, z, r, pose, lleva], i) => conjA.add(gente(K, x, z, r, { tipo: t, semilla: 60 + i, pose, lleva })));
  fundir(K, conjA, 0.005); A.add(conjA);

  // B: LOS OTROS TRES (en su etapa final): la escuela Hennigan, la sala de computación y el Media Lab
  const B = new THREE.Group(), conjB = new THREE.Group();
  conjB.add(suelo(K, 10.8, 4.0, 0.2, 0.9, { tipo: 'cesped', semilla: 5 }));
  [[hennigan(K, { etapa: 3 }), -3.9, 0.0], [salaComputacion(K, { etapa: 3, abierta: true }), 0.1, 0.1], [mediaLab(K, { etapa: 3 }), 4.3, 0.1]].forEach(([p, x, z]) => { p.position.set(x, 0, z); conjB.add(p); });
  [['maestra', -2.1, 2.1, 0.6, 'quieto', null], ['nino80', -2.4, 2.25, 0.3, 'quieto', null], ['investigadora', 2.1, 1.6, 0.9, 'andar', 'listado'], ['estudiante', 6.0, 1.9, 3.6, 'andar', 'libro']]
    .forEach(([t, x, z, r, pose, lleva], i) => conjB.add(gente(K, x, z, r, { tipo: t, semilla: 70 + i, pose, lleva })));
  fundir(K, conjB, 0.005); B.add(conjB);

  // C: LA SALA DE COMPUTACIÓN en sus tres etapas, abierta
  const C = new THREE.Group(), conjC = new THREE.Group();
  conjC.add(suelo(K, 8.6, 2.4, -0.1, 0.1, { tipo: 'pav', semilla: 7 }));
  [[1, -3.3], [2, -0.3], [3, 3.2]].forEach(([et, x]) => { const s = salaComputacion(K, { etapa: et, abierta: true }); s.position.set(x, 0, 0); conjC.add(s); });
  fundir(K, conjC, 0.005); C.add(conjC);
  const tA = tri(A), tB = tri(B);
  return [
    { g: A, pieza: A, anim: (t, dt) => animarTodo(A, t, dt), luz: LUCES.dia,
      nombre: 'Los primeros lugares: BBN, el laboratorio Logo y el edificio 20',
      texto: 'A la izquierda, BBN, donde nació Logo en 1967: el bloque de ladrillo con su ala del fondo y el mástil con antenas en el techo. Al centro, el laboratorio Logo de Technology Square: la torre de hormigón con la banda de pisos, el penthouse y la antena parabólica sobre su zócalo, la más alta del grupo. A la derecha, el edificio 20: el barracón largo de tablas grises, de tres pisos, con tres alas en peine, chimenea, techo bajo y una ventana encendida (el club de trenes). Todo en su etapa final.',
      nota: 'Firme (búsqueda web): el edificio 20 fue de madera, de tres pisos, de 1943 y se derribó en 1998; el 545 de Technology Square abrió en 1963. Estimado: las proporciones y el número de pisos y ventanas; el color de la madera y del hormigón; el techo y las alas del edificio 20; el aspecto de BBN (no hallé foto fiable: va como bloque de oficinas de ladrillo); las etapas. Licencia del plan: el laboratorio Logo estaba en Technology Square, y el tablero acerca los tres lugares. Escala del kit (torre 2,3; barracón 0,95; el domo sube a 3,05). ' + kt(tA) + ' triángulos.',
      motor: 'En el juego: el laboratorio es la sala que crece; el edificio 20 va al otro costado del patio, largo y humilde, para el secreto.' },
    { g: B, pieza: B, anim: (t, dt) => animarTodo(B, t, dt), luz: LUCES.dia,
      nombre: 'Los otros tres: la escuela Hennigan, la sala de computación y el Media Lab',
      texto: 'A la izquierda, la escuela pública Hennigan, de Boston: ladrillo de dos pisos, el patio de asfalto con su rayuela, el cerco y el mástil con la bandera, y las alas de Headlight (las computadoras, con las ventanas verdes; y el taller de LEGO con sus claraboyas). Al centro, la sala de computación de los ochenta, abierta como maqueta: las mesas en fila con microcomputadoras, los niños sentados, la impresora y la repisa de disquetes. A la derecha, el Media Lab (el edificio Wiesner, 1985): los paneles blancos con su franja de color, el volumen que retrocede arriba y el atrio de vidrio.',
      nota: 'Firme: el Wiesner es de I. M. Pei & Partners, 1985, de paneles blancos de aluminio con franjas de Kenneth Noland (SAH Archipedia; MIT List); Hennigan es una escuela pública de Jamaica Plain con más de 80 computadoras en un ala. Estimado: la forma exacta y el ladrillo de Hennigan, los pisos y las ventanas, los colores de la franja, el atrio y el escalón del Wiesner. Costa Rica 1988: el plan no nombra un edificio, así que no hay pieza. ' + kt(tB) + ' triángulos.',
      motor: 'En el juego: la escuela entra por el borde del tablero con su bandera; la sala se abre al tocarla (abierta: true).' },
    { g: C, pieza: C, anim: (t, dt) => animarTodo(C, t, dt), luz: LUCES.dia, reco: true,
      nombre: 'La sala de computación por etapas',
      texto: 'La misma maqueta, abierta, en sus tres etapas: 1) un cuarto chico con el teletipo y una terminal de pantalla verde; 2) la sala más ancha con dos filas de microcomputadoras sobre mesas y los niños sentados, y el techo con su cuarto de clima; 3) la sala grande con seis puestos, la impresora de agujas y la repisa de cajas de disquetes. El tamaño de la planta y la altura del conjunto cambian en cada etapa.',
      nota: 'Firme: la Apple II es de 1977 y Logo llegó a las microcomputadoras hacia 1981-1982 (Papert, Mindstorms). Estimado: las medidas del cuarto, el mobiliario y los colores; las máquinas son genéricas, sin marcas. El plan pide terminal, fila de máquinas y la impresora con la repisa: se siguió tal cual.',
      motor: 'En el juego: abre #tortuga; cada etapa agranda la planta de la sala y suma máquinas.' },
  ];
}
