/* ============================================================
   yverdon/paseo · fila 4 de la hoja: EL PASEO (docs/era17-plan.md)
   Por donde salían los niños del instituto con su maestro, y lo que traían («las cosas del paseo»). Lo que cuentan dos
   alumnos (R. de Guimps, «Pestalozzi: his life and work», trad. J. Russell, Nueva York, Appleton, 1890; orig. «Histoire
   de Pestalozzi», Lausana, 1874):
   - Louis Vulliemin (en el instituto de 1805 a 1807, pp. 255-256): «los primeros elementos de la geografía nos los
     enseñaba la tierra misma»: los llevaban a un valle angosto cerca de Yverdon por donde corre el Buron; lo miraban
     entero y por partes, llenaban las cestas con la greda que había en capas a un lado del valle y, en el castillo,
     sobre mesas largas, rehacían el valle en relieve; el mapa se lo mostraban al final.
   - De Guimps (desde 1808, pp. 390-391): las excursiones al Jura según la edad; arriba, en los pastos bajo los pinos,
     jugaban, juntaban hierbas y minerales y cantaban; al volver las contaban de palabra o por escrito. Y (p. 415): en la
     lección se prefería lo que los niños traían de sus paseos.
   - El Buron corre por un valle hondo de molasa, boscoso y con meandros (WWF Suiza, ficha del Buron, 2018).
   El primer día de la primavera se celebraba con una caminata a las alturas vecinas (p. 272).
   Usa las herramientas de paisaje de lago.js (el terreno con relieve y agua, el juncal, los árboles del lugar, la cesta).
   ============================================================ */
import * as THREE from 'three';
import { YV, pon, caja, propia, r2, O, h3, matCrepi, persona, animarGente, fundir } from './comun.js';
import { W, D, NIVEL, G, suave, col, veteado, distLinea, tonoFondo, tonoJura, pie, terreno, juncal, arbolL, bosqueLejano, sembrar, cesta, gente, hacia } from './lago.js';

export const FILA = { titulo: '4 · El paseo', sub: 'por donde salían los niños con su maestro y lo que traían: el valle del Buron, los prados y los castaños, los pastos del Jura', clase: 'ancha' };

const tonoPrado = (x, z, otono = 0) => col(veteado(['#b9d289', '#bfd690', '#b3cd83', '#c3d994', '#b6cf86'], x, z), '#d6c784', otono);
const tonoCamino = (x, z) => col(veteado(['#e3d3a6', '#dccb9b', '#e6d8b0'], x, z, 5));
/* lo que se junta en el paseo, tirado en el suelo: castañas con su erizo, hojas, piedras (instanciado, sin tinta) */
function sueloDe(K, pts, { tipo = 'castana' } = {}) {
  const g = new THREE.Group(), m = new THREE.Object3D();
  const P = { castana: [K.esfera(0.03, 0.4), ['#7d9a3c', '#6d5230', '#8a6a3a']], hoja: [K.cilindro(0.045, 0.045, 0.006, 6), ['#d9a441', '#c9772f', '#e0b85a']], piedra: [K.esfera(0.04, 0.4), ['#c9c4b6', '#b3ad9f', '#d8d3c6']] }[tipo];
  P[1].forEach((c, t) => {
    const mios = pts.filter((_, i) => i % 3 === t); if (!mios.length) return;
    const im = K.instancias(P[0], c, mios.length, { sinTinta: true, sombra: false });
    mios.forEach(([x, y, z], i) => { m.position.set(x, y + 0.012, z); m.rotation.set(0, h3(i, t) * 6, 0); m.scale.set(1, tipo === 'piedra' ? 0.6 : 1, 1); m.updateMatrix(); im.setMatrixAt(i, m.matrix); });
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* las cosas del paseo, juntas junto al maestro: la cesta con castañas, la hoja, la piedra, el caracol y la pluma */
function cosas(K) {
  const g = new THREE.Group();
  g.add(cesta(K, { r: 0.075, carga: ['#6d4a2a', '#7d5632', '#6a4528', '#d9a441'] }));
  pon(g, K.malla(K.cilindro(0.06, 0.06, 0.006, 7), '#d38a35', O(0.001)), 0.13, 0.004, 0.05).scale.set(1, 1, 0.6);          // la hoja
  pon(g, K.malla(K.esfera(0.035, 0.4), '#c7c2b4', O(0.001)), -0.1, 0.02, 0.08).scale.set(1.3, 0.7, 1);                      // la piedra del lago
  const car = pon(g, K.malla(K.toro(0.022, 0.012, Math.PI * 2, 0.5), '#c99b5a', O(0.001)), 0.05, 0.025, 0.14); car.rotation.y = 0.6;   // el caracol
  pon(g, K.malla(K.esfera(0.012, 0.3), '#a07a4a', { sinTinta: true }), 0.06, 0.04, 0.145);
  pon(g, caja(K, 0.11, 0.004, 0.022, '#f1ede2', O(0.001)), -0.05, 0.004, -0.11).rotation.y = 0.5;                            // la pluma
  return g;
}
/* el muro de piedra seca de los pastos del Jura, a lo largo de una polilínea (piedras instanciadas) */
function muroSeco(K, pts, alto) {
  const g = new THREE.Group(), m = new THREE.Object3D(), lista = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.09), ang = Math.atan2(bx - ax, bz - az);
    for (let k = 0; k < n; k++) for (let f = 0; f < 2; f++) { const t = (k + 0.5 + f * 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; lista.push([x, alto(x, z) + 0.03 + f * 0.055, z, ang]); }
  }
  ['#d5d3c8', '#c4c2b6', '#e0ded4'].forEach((c, t) => {
    const mios = lista.filter((_, i) => i % 3 === t), im = K.instancias(K.caja(0.1, 0.06, 0.09), c, mios.length, { grosor: 0.0015 });
    mios.forEach(([x, y, z, a], i) => { m.position.set(x, y, z); m.rotation.set(0, a + (h3(i, t) - 0.5) * 0.4, (h3(t, i) - 0.5) * 0.15); m.scale.set(0.8 + h3(i, 7) * 0.4, 1, 1); m.updateMatrix(); im.setMatrixAt(i, m.matrix); });
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* el techo de tablillas de las casas del pasto del Jura: bajo, muy ancho, la cumbrera a lo largo de x, el piñón de tablas */
function techoTablillas(K, padre, w, d, H, vuelo, y0) {
  const L = Math.hypot(d / 2 + vuelo, H + vuelo * H / (d / 2)), a = Math.atan2(H, d / 2);
  [-1, 1].forEach(l => { const f = caja(K, r2(w + vuelo * 2), 0.035, r2(L), '#8e7f69', O(0.003)); f.position.set(0, y0 + (H - vuelo * H / (d / 2)) / 2 + 0.012, l * (d / 2 + vuelo) / 2); f.rotation.x = l * a; padre.add(f);
    for (let k = 1; k < 4; k++) { const b = caja(K, r2(w + vuelo * 2 + 0.004), 0.006, 0.01, '#7a6c58', { sinTinta: true }); b.position.set(0, y0 + H * (1 - k / 4) + 0.006, l * (d / 2) * k / 4); b.rotation.x = l * a; padre.add(b); } });   // las hiladas
  const sh = new THREE.Shape(); sh.moveTo(-d / 2, 0); sh.lineTo(d / 2, 0); sh.lineTo(0, H - 0.02); sh.closePath();
  const pg = propia(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: false }));
  [-1, 1].forEach(l => { const p = K.malla(pg, '#a08c6c', O(0.002)); p.rotation.y = Math.PI / 2; p.position.set(l * (w / 2) - (l > 0 ? 0.012 : 0), y0, 0); padre.add(p); });
}
/* la caminata: la fila de gente que avanza por una polilínea, a la altura del terreno */
function caminata(K, pts, alto, lista, { vel = 0.05, sep = 0.32, inicio = 0.1 } = {}) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = L[L.length - 1];
  const en = s => { s = Math.max(0, Math.min(total - 0.001, s)); let i = 1; while (L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]), [ax, az] = pts[i - 1], [bx, bz] = pts[i]; return [ax + (bx - ax) * t, az + (bz - az) * t, Math.atan2(bx - ax, bz - az)]; };
  const g = new THREE.Group(), gente_ = lista.map(op => { const o = persona(K, 0, 0, 0, { ...op, pose: 'andar' }); g.add(o); return o; });
  const mover = t => gente_.forEach((o, i) => { const s = ((inicio * total + t * vel - i * sep) % total + total) % total, [x, z, a] = en(s), lado = i % 2 ? 0.08 : -0.08; o.position.set(x + Math.cos(a) * lado, alto(x, z), z - Math.sin(a) * lado); o.rotation.y = a; });
  mover(0);
  return { g, mover };
}
const ponArboles = (K, pieza, alto, lista, sem = 1) => lista.forEach(([x, z, t, s, op = {}], i) => { const a = arbolL(K, t, s, i + sem, op); a.position.set(x, alto(x, z) - 0.01, z); pieza.add(a); });

/* A · EL VALLE DEL BURON. El valle angosto y hondo de molasa: de este lado, la ladera suave con el camino que baja; del
   otro, el barranco en capas con la veta de greda a media altura. Abajo corre el Buron entre alisos. El maestro señala
   el valle desde el borde y los niños llenan las cestas con greda para rehacerlo en relieve en el castillo. */
function opcionA(K) {
  const zc = x => 0.15 + 0.2 * x + 0.28 * Math.sin(x * 0.8);
  const camino = [[3.0, 3.3], [2.4, 2.4], [1.2, 1.95], [0.55, 1.15], [-0.25, 0.75]];
  const alto = (x, z) => {
    const d = z - zc(x), ond = 0.03 * Math.sin(x * 1.3 + z * 0.9);
    let h;
    if (d < 0) h = 0.06 + 0.62 * suave(-0.3, -0.68, d) + 0.66 * suave(-0.98, -1.36, d) + ond * suave(-1.0, -2.0, d);   // el barranco de molasa, con su repisa de greda
    else h = 0.06 + 0.5 * suave(0.35, 1.7, d) + ond * suave(1.0, 2.0, d);                                               // la ladera suave
    const dm = d - 0.1 * Math.sin(x * 2.3);
    if (Math.abs(dm) < 0.16) h = Math.min(h, -0.12 + suave(0.1, 0.16, Math.abs(dm)) * 0.16);                          // el Buron
    return h;
  };
  const tono = (x, z, h, pend) => {
    const d = z - zc(x);
    if (h < NIVEL - 0.005) return tonoFondo(h + 0.06);
    if (d < -0.64 && d > -1.02 && h > 0.56 && h < 0.8 && pend < 0.5) return col(veteado(['#a3a9ab', '#98a0a3', '#adb2b0'], x, z, 5));   // la greda
    if (pend > 0.42) { const b = Math.floor(h * 11 + Math.sin(x * 2) * 0.5) % 3; return col(['#b8bb9c', '#9fa489', '#c9c9ab'][(b + 3) % 3]); }   // la molasa en capas
    if (d < -1.2 || (d > 0.45 && d < 1.5)) return col(veteado(['#94b468', '#9dbb72', '#8aac61'], x, z, 3));   // el bosque de las laderas
    if (distLinea(camino, x, z) < 0.14) return tonoCamino(x, z);
    if (Math.abs(d) < 0.32) return col(veteado(['#d9d1b8', '#cfd4a6', '#c9cf9c'], x, z, 4));   // el fondo del valle: grava y pasto
    if (d < -1.3 && d > -2.0) return col(veteado(['#9dbb72', '#a6c27b', '#93b46a'], x, z, 3));  // el borde del bosque
    return tonoPrado(x, z);
  };
  const T = terreno(K, W, D, { alto, tono, paso: 0.16 });
  const pieza = new THREE.Group(); pieza.add(T);
  pieza.add(juncal(K, alto, { n: 60, hmin: -0.1, hmax: 0.07, semilla: 21, altura: 0.18, mata: 4 }));
  const borde = x => zc(x) - 1.62;
  ponArboles(K, pieza, alto, [
    [-3.6, borde(-3.6), 'haya', 1.55], [-2.75, borde(-2.75) - 0.15, 'haya', 1.7], [-1.85, borde(-1.85) + 0.05, 'abeto', 1.6], [-1.1, borde(-1.1) - 0.2, 'haya', 1.6],
    [0.6, borde(0.6) - 0.1, 'haya', 1.65], [1.5, borde(1.5) - 0.25, 'abeto', 1.7], [2.4, borde(2.4), 'haya', 1.5], [3.5, borde(3.5) - 0.2, 'haya', 1.6], [-0.3, borde(-0.3) - 0.6, 'abeto', 1.5],
    [-2.3, zc(-2.3) + 0.3, 'aliso', 1.3], [0.05, zc(0.05) + 0.32, 'aliso', 1.25], [3.0, zc(3.0) - 0.3, 'aliso', 1.3], [-3.6, zc(-3.6) + 0.35, 'sauce', 1.1],
    [-1.7, 2.75, 'frutal', 1.3], [-3.2, 2.2, 'nogal', 1.3], [1.9, 3.0, 'frutal', 1.25],
    [-3.1, zc(-3.1) + 0.85, 'haya', 1.45], [-2.5, zc(-2.5) + 1.1, 'abeto', 1.4], [2.6, zc(2.6) + 0.9, 'haya', 1.5], [3.4, zc(3.4) + 1.15, 'abeto', 1.45], [1.75, zc(1.75) + 1.2, 'abeto', 1.35],
    [-2.2, borde(-2.2) - 0.6, 'abeto', 1.6], [0.1, borde(0.1) - 0.3, 'haya', 1.55], [2.95, borde(2.95) - 0.55, 'abeto', 1.65],
  ], 3);
  [[-1.5, 0.05], [1.0, 0.0], [2.2, 0.0]].forEach(([dx, dd], i) => { const x = dx, z = zc(x) + dd; const r = K.malla(K.roca(0.09 + i * 0.02, i + 3), YV.molasaL, O(0.002)); r.position.set(x, alto(x, z) + 0.03, z); pieza.add(r); });
  fundir(K, pieza, 0.012);
  const xg = 0.95, zg = zc(xg) - 0.86;   // la repisa de greda
  const gg = gente(K, alto, [
    [xg - 0.35, zg + 0.02, 0.4, 'nino', 'agachado', 51], [xg + 0.25, zg - 0.03, -0.3, 'nina', 'agachado', 52], [xg + 0.75, zg + 0.08, 0.2, 'nino', 'quieto', 53],
    [xg - 0.95, zc(xg - 0.95) + 0.05, 2.5, 'maestro', 'senal'], [xg - 1.35, zc(xg - 1.35) + 0.25, 2.8, 'nino', 'quieto', 54],
    [-1.2, 1.55, 3.6, 'maestro', 'narrar', 0, { colorRopa: YV.pardo }], [-1.55, 1.35, 3.0, 'nina', 'quieto', 55], [-0.85, 1.25, 3.3, 'nino', 'senal', 56], [-1.0, 1.85, 3.9, 'nino', 'quieto', 57],
    [0.6, 1.25, 3.7, 'nino', 'cargar', 58],
  ]);
  const cg = ['#a3a8a8', '#9aa0a1', '#b0b3ae'];
  [[xg - 0.15, zg + 0.12], [xg + 0.5, zg + 0.1]].forEach(([x, z]) => { const c = cesta(K, { carga: cg }); c.position.set(x, alto(x, z), z); gg.add(c); });
  const portador = gg.children[gg.children.length - 3];   // el niño que sube con la cesta en la cabeza
  const cc = cesta(K, { r: 0.08, carga: cg, asa: false }); cc.position.set(0, 0.04, 0); cc.rotation.x = Math.PI; portador.userData.persona.sostener(cc, 'I');
  const g = new THREE.Group(); g.add(pieza, gg);
  return { g, pieza, anim: (t, dt) => animarGente(gg, t, dt) };
}

/* B · EL PRADO DE LOS CASTAÑOS, EN OTOÑO. El camino sale de la villa entre álamos; a un lado, el bosquecillo de
   castaños y el nogal, el vergel con sus manzanas y el seto; atrás, el cerro de Chamblon y, lejos, el Jura. Los niños
   se desparraman: castañas, una hoja, el caracol del seto, una pluma; el maestro espera con la cesta. */
function opcionB(K) {
  const camino = [[1.5, 3.4], [1.1, 2.2], [0.1, 1.2], [-0.6, 0.0], [-1.0, -1.4], [-1.9, -3.4]];
  const jura = (x, z) => { const u = x + W / 2; return (1.25 + 0.35 * G(z, -1.2, 1.0) + 0.25 * G(z, 1.4, 0.8)) * (1 - 0.6 * suave(1.6, 3.3, z)) * (u < 0.35 ? 1 : Math.exp(-(((u - 0.35) / 0.75) ** 2) * 1.4)); };
  const cerro = (x, z) => 1.0 * Math.exp(-(((x + 2.1) / 1.25) ** 2 + ((z + 1.2) / 1.0) ** 2));
  const alto = (x, z) => {
    let h = 0.06 + 0.05 * Math.sin(x * 0.9 + 0.5) * Math.cos(z * 0.8) + cerro(x, z);
    return pie(h, jura(x, z));
  };
  const tono = (x, z, h, pend) => {
    const jj = jura(x, z);
    if (jj > 0.12 && jj >= h - 0.02) return tonoJura(h, pend, 0.9, x, z, { hBosque: 0.3, hPasto: 1.2 });
    if (distLinea(camino, x, z) < 0.17) return tonoCamino(x, z);
    if (cerro(x, z) > 0.25) return col(veteado(['#a3c070', '#afc77a', '#98b867'], x, z, 3));   // el cerro
    return tonoPrado(x, z, 0.12);
  };
  const T = terreno(K, W, D, { alto, tono, agua: false });
  const pieza = new THREE.Group(); pieza.add(T);
  const lejos = sembrar(alto, 90, (x, z, h) => jura(x, z) >= h - 0.02 && h > 0.35 && h < 1.2, { semilla: 31, x1: -2.6 });
  pieza.add(bosqueLejano(K, lejos, { tonos: ['#6f8a85', '#7b958e', '#66817d'] }));
  ponArboles(K, pieza, alto, [
    [-0.15, 0.95, 'castanoO', 1.6, { otono: 0.5 }], [0.85, -0.25, 'castanoO', 1.75, { otono: 0.6 }], [-1.25, 1.55, 'castanoO', 1.5, { otono: 0.4 }], [0.45, 1.95, 'nogal', 1.3],
    [2.0, -0.6, 'frutal', 1.25], [2.75, 0.05, 'frutal', 1.2], [2.55, 1.85, 'frutal', 1.3], [3.35, 1.25, 'frutal', 1.25], [3.2, 2.55, 'frutal', 1.2],
    [1.65, 2.9, 'alamo', 1.8], [1.1, 1.55, 'alamo', 1.85], [0.05, 0.3, 'alamo', 1.8], [-0.45, -1.15, 'alamo', 1.75], [-1.05, -2.5, 'alamo', 1.7],
    [-2.6, -1.5, 'haya', 1.45, { otono: 0.6 }], [-1.8, -1.0, 'haya', 1.35, { otono: 0.4 }], [-2.2, -0.3, 'abeto', 1.3],
  ], 11);
  // el seto entre el camino y el vergel, y las castañas, las hojas y alguna piedra en el suelo
  const seto = []; for (let i = 0; i < 16; i++) { const t = i / 15, x = 1.55 + t * 1.6, z = 1.05 - t * 2.4; seto.push([x, alto(x, z), z]); }
  const im = K.instancias(K.esfera(1, 0.5), '#6f9a4c', seto.length, { grosor: 0.004 }), m = new THREE.Object3D();
  seto.forEach(([x, y, z], i) => { const q = 0.12 + h3(i, 3) * 0.05; m.position.set(x, y + q * 0.6, z); m.scale.set(q, q * 0.9, q); m.updateMatrix(); im.setMatrixAt(i, m.matrix); }); im.instanceMatrix.needsUpdate = true; pieza.add(im);
  const bajo = (cx, cz, r, n, s) => sembrar(alto, n, (x, z) => Math.hypot(x - cx, z - cz) < r, { semilla: s, x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r });
  pieza.add(sueloDe(K, [...bajo(-0.15, 0.95, 0.55, 18, 1), ...bajo(0.85, -0.25, 0.6, 20, 2), ...bajo(-1.25, 1.55, 0.5, 14, 3)], { tipo: 'castana' }));
  pieza.add(sueloDe(K, [...bajo(0.3, 0.6, 1.4, 40, 4), ...bajo(-2.2, -1.0, 1.0, 20, 5)], { tipo: 'hoja' }));
  fundir(K, pieza, 0.012);
  const gg = gente(K, alto, [
    [0.75, 0.95, 0.9, 'maestro', 'narrar'], [-0.1, 0.55, 2.2, 'nino', 'agachado', 61], [0.55, -0.55, 0.4, 'nina', 'agachado', 62], [1.15, 0.05, -2.4, 'nino', 'senal', 63],
    [1.7, 0.75, -1.2, 'nina', 'agachado', 64], [0.3, 1.45, 2.5, 'nino', 'andar', 65], [-0.95, 1.15, 1.2, 'nino', 'agachado', 66], [1.35, 1.35, -0.6, 'nina', 'quieto', 67],
    [-0.75, -0.6, 2.6, 'maestro', 'quieto', 0, { colorRopa: YV.pardo }], [2.95, 1.55, -0.9, 'campesino', 'raspar'], [3.25, 2.05, 0.5, 'nina', 'quieto', 68],
  ]);
  const cs = cosas(K); cs.position.set(0.95, alto(0.95, 1.2), 1.2); gg.add(cs);
  const cm = cesta(K, { r: 0.09, carga: ['#d8553a', '#e8c04a', '#d8553a', '#c94a32'] }); cm.position.set(3.05, alto(3.05, 1.85), 1.85); gg.add(cm);   // las manzanas del vergel
  const esc = new THREE.Group(); [-1, 1].forEach(l => pon(esc, caja(K, 0.018, 0.62, 0.018, YV.madera, O(0.001)), l * 0.06, 0.31, 0)); for (let k = 0; k < 5; k++) pon(esc, caja(K, 0.12, 0.012, 0.014, YV.maderaL, O(0.001)), 0, 0.08 + k * 0.12, 0);
  esc.position.set(2.62, alto(2.62, 1.6), 1.6); esc.rotation.set(0.32, -0.6, 0); gg.add(esc);   // la escalera apoyada en el manzano
  const g = new THREE.Group(); g.add(pieza, gg);
  return { g, pieza, anim: (t, dt) => animarGente(gg, t, dt) };
}

/* C · AL JURA: LOS PASTOS BAJO LOS ABETOS. La subida desde el llano: abajo, en la esquina, el lago; la fila sube por el
   camino en zigzag entre los abetos y la caliza; arriba, el pasto boscoso del Jura con su muro de piedra seca y la casa
   del pasto; los que llegaron cantan mirando el lago, uno junta hierbas y otro descansa. */
function opcionC(K) {
  const sube = (x, z) => -x - z;                       // hacia la esquina del fondo, que es lo alto
  const camino = [[3.3, 2.9], [0.6, 2.45], [2.0, 1.0], [-0.4, 0.7], [0.4, -0.6], [-1.3, -0.7], [-1.6, -1.6]];
  const alto = (x, z) => {
    const s = sube(x, z), ond = 0.06 * Math.sin(x * 1.6) * Math.cos(z * 1.3);
    const rampa = 1 - suave(0.25, 0.7, distLinea(camino, x, z));   // donde pasa el camino, la peña baja en rampa
    let h = 0.06 + 1.4 * suave(-3.6, 2.2, s) + 0.55 * (suave(0.25, 0.5, s) * (1 - rampa) + suave(-0.4, 1.2, s) * rampa) + ond * suave(-2, 2, s);
    h -= suave(-4.3, -5.4, s) * 0.3;                   // el lago, abajo en la esquina
    return h;
  };
  const tono = (x, z, h, pend) => {
    if (h < NIVEL - 0.005) return tonoFondo(h);
    const s = sube(x, z);
    if (s < -4.2) return col(veteado(['#e3dcc8', '#d8cfb6'], x, z, 5));   // la orilla
    if (distLinea(camino, x, z) < 0.13) return tonoCamino(x, z);
    if (pend > 0.5) return col(veteado(['#dcdbd2', '#cfcfc4', '#e4e3da'], x, z, 4));   // la caliza
    if (s > 1.0) return col(veteado(['#a9c785', '#b4cf8f', '#a0bf7d', '#bad392'], x, z));   // el pasto del Jura
    return tonoPrado(x, z);
  };
  const T = terreno(K, W, D, { alto, tono });
  const pieza = new THREE.Group(); pieza.add(T);
  pieza.add(juncal(K, alto, { n: 50, hmin: -0.1, hmax: 0.04, x0: 1.5, z0: 1.5, semilla: 41 }));
  const ab = []; for (let k = 0; ab.length < 26 && k < 400; k++) {   // los abetos: en bosquecillos, no en filas
    const x = -W / 2 + W * h3(k, 1, 41), z = -D / 2 + D * h3(1, k, 42), s = sube(x, z);
    if (s < -2.6 || distLinea(camino, x, z) < 0.35 || Math.hypot(x + 2.75, z + 2.05) < 0.9 || Math.hypot(x + 1.6, z + 1.7) < 0.75) continue;
    if (s > 1.2 && h3(k, 9) > 0.35) continue;          // arriba, pocos y sueltos: el pasto boscoso
    ab.push([x, z, 'abeto', 1.45 + h3(k, 3) * 0.6]);
  }
  ponArboles(K, pieza, alto, [...ab, [2.6, 0.2, 'haya', 1.35], [3.3, -0.6, 'haya', 1.45], [1.5, -1.1, 'haya', 1.3], [3.6, 1.6, 'sauce', 1.1], [2.9, 1.9, 'aliso', 1.2]], 21);
  [[-0.15, -0.45, 0.2], [1.0, -0.35, 0.16], [-2.1, 0.55, 0.22], [-3.3, -0.45, 0.17], [1.45, 0.3, 0.14], [2.3, 1.1, 0.13]].forEach(([x, z, r], i) => { const ro = K.malla(K.roca(r, i + 7), i % 2 ? '#cfcdc2' : '#d9d7cc', O(0.003)); ro.position.set(x, alto(x, z) + r * 0.3, z); ro.scale.set(1.2, 0.75, 1); pieza.add(ro); });
  pieza.add(muroSeco(K, [[-4.1, 0.2], [-2.9, -0.35], [-2.2, -0.7], [-1.9, -1.1]], alto), muroSeco(K, [[-1.35, -1.25], [-0.9, -2.2], [-0.6, -3.25]], alto));
  // la casa del pasto (la métairie): muros de piedra encalada, el techo bajo y muy ancho que baja casi hasta el suelo
  const casa = new THREE.Group(), cw = 0.95, cd = 0.8, chh = 0.36;
  pon(casa, K.malla(K.caja(cw, chh, cd), matCrepi(K, 'gris', cw, chh), O(0.003)), 0, chh / 2, 0);
  pon(casa, caja(K, 0.01, 0.22, 0.26, YV.maderaD, O(0.0015)), cw / 2 + 0.004, 0.11, 0.05);   // el portón del piñón (el establo)
  pon(casa, caja(K, 0.01, 0.07, 0.08, YV.hueco, { sinTinta: true }), cw / 2 + 0.004, 0.24, -0.24); pon(casa, caja(K, 0.08, 0.07, 0.01, YV.hueco, { sinTinta: true }), -0.2, 0.2, cd / 2 + 0.004);
  techoTablillas(K, casa, cw, cd, 0.32, 0.09, chh);
  casa.position.set(-2.75, alto(-2.75, -2.05) - 0.02, -2.05); casa.rotation.y = -Math.PI / 4 + 0.15; pieza.add(casa);
  fundir(K, pieza, 0.012);
  const fila = caminata(K, camino, alto, [{ tipo: 'maestro' }, ...[...Array(6)].map((_, i) => ({ tipo: i % 3 === 1 ? 'nina' : 'nino', semilla: 70 + i })), { tipo: 'maestro', colorRopa: YV.pardo }], { vel: 0.045, sep: 0.34, inicio: 0.62 });
  const xa = -0.5, za = -1.55, mira = hacia(xa, za, 3.5, 3.0);
  const gg = gente(K, alto, [
    [xa, za, mira, 'maestro', 'cantar', 0, { colorRopa: '#5b5f78' }], [xa + 0.35, za - 0.15, mira, 'nino', 'cantar', 81], [xa - 0.2, za + 0.32, mira, 'nina', 'cantar', 82], [xa + 0.18, za + 0.4, mira, 'nino', 'cantar', 83],
    [-0.15, -2.55, 1.0, 'nina', 'agachado', 84], [-2.15, -1.05, 0.9, 'nino', 'sentado', 85, { e: { asiento: 0.06 } }],
  ]);
  gg.add(fila.g);
  const cs = cesta(K, { carga: ['#7fae5a', '#d7d6cc', '#a9c785'] }); cs.position.set(0.05, alto(0.05, -2.4), -2.4); gg.add(cs);
  const g = new THREE.Group(); g.add(pieza, gg);
  return { g, pieza, anim: (t, dt) => { fila.mover(t); animarGente(gg, t, dt); } };
}

export function opciones(K) {
  const A = opcionA(K), B = opcionB(K), C = opcionC(K);
  return [
    { ...A, reco: true,
      nombre: 'El valle del Buron: la greda para el relieve',
      texto: 'El valle angosto del Buron. Desde el borde, el maestro muestra el valle entero; abajo, los niños llenan las cestas con greda. En el castillo lo harán en relieve; el mapa viene al final.',
      nota: 'Lo cuenta Louis Vulliemin, alumno de 1805 a 1807 (en De Guimps). No sé en qué tramo del Buron era ni cómo era la veta de greda: el barranco de molasa es como es el valle hoy.' },
    { ...B,
      nombre: 'El prado de los castaños, en otoño',
      texto: 'El camino sale de la villa entre álamos. Bajo los castaños, los niños juntan castañas, hojas, un caracol y una pluma; el maestro espera con la cesta. Atrás, el cerro de Chamblon y el Jura.',
      nota: 'De Guimps dice que la lección prefería lo que los niños traían del paseo. No sé qué castaños o vergeles había alrededor de la villa en 1810: los árboles son del lugar, no de un plano.' },
    { ...C,
      nombre: 'Al Jura: los pastos bajo los abetos',
      texto: 'La subida al Jura. La fila sube en zigzag entre abetos y rocas; abajo queda el lago. Arriba, junto al muro de piedra seca, los que llegaron cantan mirando el lago, uno junta hierbas y otro descansa.',
      nota: 'Las excursiones al Jura, los cantos y las hierbas los cuenta De Guimps, alumno desde 1808. No sé a qué cumbre iban: el pasto y la casa con techo de tablillas son genéricos.' },
  ];
}
