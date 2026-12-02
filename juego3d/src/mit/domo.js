/* ============================================================
   mit/domo · fila 1 de la hoja: EL EMBLEMA (docs/era19-plan.md, «El lugar» y «La hoja de bocetos»)
   EL GRAN DOMO del MIT (el edificio 10, terminado en 1916, de William Welles Bosworth) sobre el patio Killian: el pórtico
   de diez columnas jónicas sobre su escalinata, la cúpula rebajada a la manera del Panteón con sus anillos escalonados y
   su óculo, y las alas de caliza que abrazan el patio abierto hacia Memorial Drive y el río Charles, con sus veleros.
   Lo firme (búsqueda web, 2026-11-29): Bosworth, 1913-1916, estilo Beaux-Arts sobrio, revestido de caliza; la cúpula
   «tipo Panteón» sobre un pórtico jónico colosal de diez columnas estriadas (SAH Archipedia, «Maclaurin buildings»); la
   cúpula, de 115 pies (unos 35 m; MIT, recorrido del campus); el patio se llamó Great Court y desde 1974 Killian Court
   (Wikipedia, ASLA); el patio abre al sur, hacia el río.
   Lo estimado (dicho en las tarjetas): las proporciones (apretadas a escala de juego), el número de ventanas, el remate
   de las alas sobre Memorial Drive con columnas adosadas, los árboles del patio, el color de la cúpula (en las fotos es
   gris claro; aquí apenas verdosa para que se despegue de la caliza).
   A escala de juego: el conjunto mide 7,8 × 5,8 baldosas, el edificio 10, 4,4 × 1,9 con el pórtico; la cúpula sube a 3,05.
   EL DOMO NO CRECE (plan): `etapa` solo enciende más ventanas de noche (el laboratorio trabaja hasta más tarde).
   Exporta domo(K, { etapa, luz, otono, alcance }) y patio(K, …) para el juego, FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  MI, pon, r2, O, h3, propia, fundir, animarTodo, mirar, bloque, columnaJonica, arbol, suelo, franja, rio, velero, gente,
  terminal, carro, tortugaPiso, papelDibujo, cable, segmento, cintaPapel, disquete, LUCES,
} from './comun.js';

export const FILA = {
  titulo: '1 · El Gran Domo', lista: true, clase: 'ancha', propio: true,
  sub: 'el emblema: el edificio 10 (Bosworth, 1916) con su pórtico de diez columnas jónicas y la cúpula del Panteón, las alas que abrazan el patio Killian abierto hacia el Charles y sus veleros, y la tortuga de piso dibujando con dos niños. Cada tarjeta se encuadra sola',
};

/* ---------- las medidas, en baldosas (el origen: el pie del pórtico, al centro) ---------- */
export const M = {
  b10: { w: 4.4, z0: -2.1, z1: -0.2, h: 1.8 },
  portico: { n: 10, x0: -1.71, paso: 0.38, z: 0.25, podio: 0.22, hCol: 1.22, r: 0.068 },
  cupula: { z: -1.15, r: 0.97, y0: 2.36 },
  norte: { z0: -1.65, z1: -0.55, h: 1.55 },
  alas: { x0: 2.9, x1: 3.9, z0: -0.55, z1: 3.0, h: 1.55 },
  pabellon: { z0: 3.0, z1: 3.7, w: 1.2, h: 1.7 },
  patio: { x: 2.9, z0: -0.2, z1: 3.7 },
};

/* ---------- el edificio 10 ---------- */
/* el cuerpo de caliza, el podio y la escalinata, las diez columnas, el entablamento y el ático; encima, el basamento
   cuadrado, el tambor, los anillos escalonados, la cúpula rebajada y el óculo */
function edificio10(K, { luz = 0 } = {}) {
  const g = new THREE.Group(), B = M.b10, P = M.portico, C = M.cupula, dz = B.z1 - B.z0;
  const cuerpo = bloque(K, { tipo: 'caliza', w: B.w, d: dz, h: B.h, pisos: 4, luz, semilla: 10, caras: ['z', 'x'] }); cuerpo.position.z = (B.z0 + B.z1) / 2; g.add(cuerpo);
  // el podio y la escalinata
  const zP0 = B.z1, zP1 = 0.44;
  pon(g, K.malla(K.caja(4.0, P.podio, r2(zP1 - zP0)), MI.calizaD, O(0.002)), 0, P.podio / 2, (zP0 + zP1) / 2);
  for (let k = 0; k < 3; k++) { const hh = P.podio * (3 - k) / 3; pon(g, K.malla(K.caja(r2(3.6 + k * 0.1), r2(hh), 0.1), k % 2 ? MI.calizaL : MI.caliza, O(0.0015)), 0, hh / 2, zP1 + 0.05 + k * 0.1); }
  // las diez columnas jónicas
  for (let i = 0; i < P.n; i++) { const c = columnaJonica(K, P.hCol, P.r); c.position.set(P.x0 + i * P.paso, P.podio, P.z); g.add(c); }
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.16, P.hCol, 0.16), MI.caliza, O(0.0015)), s * 1.98, P.podio + P.hCol / 2, P.z);   // las antas de las esquinas
  // el entablamento (arquitrabe, friso, cornisa) y el ático sobre el pórtico
  const yE = P.podio + P.hCol, zc = (B.z1 + P.z + 0.12) / 2, dE = r2(P.z + 0.12 - B.z1);
  pon(g, K.malla(K.caja(4.12, 0.08, dE), MI.calizaL, O(0.0015)), 0, yE + 0.04, zc);
  pon(g, K.malla(K.caja(4.12, 0.07, dE), MI.caliza, O(0.0015)), 0, yE + 0.115, zc);
  pon(g, K.malla(K.caja(4.24, 0.05, r2(dE + 0.08)), MI.calizaL, O(0.0015)), 0, yE + 0.175, zc + 0.02);
  pon(g, K.malla(K.caja(4.0, r2(B.h + 0.06 - yE - 0.2), r2(dE - 0.04)), MI.caliza, O(0.0015)), 0, (yE + 0.2 + B.h + 0.06) / 2, zc - 0.02);
  pon(g, K.malla(K.caja(4.08, 0.04, dE), MI.calizaD, O(0.0012)), 0, B.h + 0.08, zc - 0.02);
  for (let i = 0; i < 9; i++) pon(g, K.malla(K.caja(0.16, 0.08, 0.01), MI.calizaD, { sinTinta: true }), -1.52 + i * 0.38, yE + 0.38, zc - 0.02 + dE / 2 - 0.015);   // las ventanitas del ático
  // la cúpula: el basamento, el tambor con su cornisa, los anillos escalonados, la cúpula y el óculo
  pon(g, K.malla(K.caja(2.5, 0.24, 2.1), MI.caliza, O(0.003)), 0, B.h + 0.12, C.z);
  pon(g, K.malla(K.caja(2.58, 0.04, 2.18), MI.calizaL, O(0.0015)), 0, B.h + 0.23, C.z);
  pon(g, K.malla(K.cilindro(1.02, 1.03, 0.3, 32), MI.caliza, O(0.003)), 0, B.h + 0.24 + 0.15, C.z);
  pon(g, K.malla(K.cilindro(1.07, 1.07, 0.04, 32), MI.calizaL, O(0.0015)), 0, B.h + 0.56, C.z);
  for (let k = 0; k < 3; k++) pon(g, K.malla(K.cilindro(0.99 - k * 0.075, 1.0 - k * 0.075, 0.055, 30), k % 2 ? MI.cupula : MI.cupulaD, O(0.0015)), 0, C.y0 + 0.03 + k * 0.055, C.z);
  const dg = new THREE.SphereGeometry(C.r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const dm = K.malla(propia(dg), MI.cupula, O(0.004)); dm.scale.y = 0.62; dm.position.set(0, C.y0, C.z); g.add(dm);
  pon(g, K.malla(K.cilindro(0.15, 0.17, 0.07, 16), MI.cupulaL, O(0.0015)), 0, C.y0 + C.r * 0.62 + 0.02, C.z);
  pon(g, K.malla(K.cilindro(0.11, 0.11, 0.03, 14), MI.calizaL, O(0.001)), 0, C.y0 + C.r * 0.62 + 0.07, C.z);
  return g;
}
/* las alas de caliza: los tramos del norte a los dos lados del edificio 10, las alas que bajan hacia el río y los
   pabellones del remate sobre Memorial Drive, con sus columnas adosadas. alcance 'centro': solo los tramos del norte, cortos,
   y el arranque de las alas (para la llegada) */
function alas(K, { luz = 0, alcance = 'entero' } = {}) {
  const g = new THREE.Group(), N = M.norte, A = M.alas, Pb = M.pabellon, xE = alcance === 'centro' ? 3.3 : A.x1;
  for (const s of [-1, 1]) {
    const w = xE - M.b10.w / 2, b = bloque(K, { tipo: 'caliza', w, d: N.z1 - N.z0, h: N.h, pisos: 4, luz, semilla: 20 + s, caras: s > 0 ? ['z', 'x'] : ['z'] });
    b.position.set(s * (M.b10.w / 2 + w / 2), 0, (N.z0 + N.z1) / 2); g.add(b);
  }
  if (alcance === 'centro') {
    for (const s of [-1, 1]) { const b = bloque(K, { tipo: 'caliza', w: 0.7, d: 1.0, h: N.h, pisos: 4, luz, semilla: 40 + s, caras: ['z', 'x'] }); b.position.set(s * 2.95, 0, N.z1 + 0.5); g.add(b); }
    return g;
  }
  for (const s of [-1, 1]) {
    const b = bloque(K, { tipo: 'caliza', w: A.x1 - A.x0, d: A.z1 - A.z0, h: A.h, pisos: 4, luz, semilla: 30 + s, caras: ['x', 'z'] });
    b.position.set(s * (A.x0 + A.x1) / 2, 0, (A.z0 + A.z1) / 2); g.add(b);
    const xc = s * (A.x0 + A.x1) / 2, p = bloque(K, { tipo: 'caliza', w: Pb.w, d: Pb.z1 - Pb.z0, h: Pb.h, pisos: 4, luz, semilla: 50 + s, caras: ['z', 'x'] });
    p.position.set(xc, 0, (Pb.z0 + Pb.z1) / 2); g.add(p);
    pon(g, K.malla(K.caja(r2(Pb.w + 0.04), 0.18, 0.12), MI.calizaD, O(0.0015)), xc, 0.09, Pb.z1 + 0.06);
    for (let i = 0; i < 4; i++) { const c = columnaJonica(K, 1.18, 0.05); c.position.set(xc - 0.42 + i * 0.28, 0.18, Pb.z1 + 0.06); g.add(c); }
  }
  return g;
}
/* ---------- EL EMBLEMA ----------
   domo(K, { etapa: 1 | 2 | 3, luz: 0..1 (las ventanas encendidas), alcance: 'entero' | 'centro' }) → Group (la base en
   y = 0; el pórtico mira a +z, hacia el patio y el río). userData: { alto, base, etapa, portico: [x, z] (el pie de la
   escalinata), patio: { x, z0, z1 } } */
export function domo(K, { etapa = 1, luz = 0, alcance = 'entero' } = {}) {
  const g = new THREE.Group(), k = luz > 0 ? Math.min(0.9, luz * (0.8 + etapa * 0.1)) : 0;
  g.add(edificio10(K, { luz: k }), alas(K, { luz: k, alcance }));
  fundir(K, g, 0.005);
  g.userData = { alto: M.cupula.y0 + M.cupula.r * 0.62 + 0.09, base: alcance === 'centro' ? [6.6, 3.0] : [7.8, 5.8], etapa, portico: [0, 0.75], patio: M.patio };
  return g;
}
/* EL PATIO KILLIAN: la vereda al pie de la escalinata, las veredas junto a las alas, las hileras de árboles a los lados del
   césped (el césped es el suelo de la escena). otono: los árboles de octubre. hasta: dónde termina el patio (z) */
export function patio(K, { otono = false, hasta = M.patio.z1, ancho = M.patio.x, arboles = true, semilla = 1 } = {}) {
  const g = new THREE.Group();
  g.add(franja(K, ancho * 2, 0.32, 0, 0.9));
  for (const s of [-1, 1]) g.add(franja(K, 0.26, r2(hasta - 1.06), s * (ancho - 0.18), (1.06 + hasta) / 2));
  if (arboles) for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = 1.45 + i * 0.68; if (z > hasta - 0.25) continue; const a = arbol(K, 0.95, semilla + i * 2 + (s > 0 ? 1 : 0), { especie: i % 2 ? 'arce' : 'olmo', otono }); a.position.set(s * (ancho - 0.62), 0, z); g.add(a); }
  return g;
}

/* ---------- la escena de la tortuga (para la llegada y el día) ---------- */
/* el papel en el césped con la tortuga a medio dibujar, los dos niños que la siguen y la investigadora con la terminal en
   su carro, unidas por el cable. Devuelve { g, anim } (anim mueve la tortuga por el trazo y el cable con ella).
   P: el centro del papel; T: el carro; esc: el tamaño del papel. */
function escenaTortuga(K, { P = [0.3, 1.6], T = [-1.7, 1.25], figura = 'casa', w = 1.8, d = 1.25, f0 = 0.66, f1 = 0.96, periodo = 22, semilla = 1, tipos = ['nina80', 'nino70'], rT0 = 0.13, grueso = 0.022 } = {}) {
  const g = new THREE.Group(), vivos = new THREE.Group(); vivos.userData.vivo = true;
  const papel = papelDibujo(K, figura, { w, d, avance: f0, grueso }); papel.position.set(P[0], 0, P[1]); vivos.add(papel);
  const tort = tortugaPiso(K, { r: rT0 }); vivos.add(tort);
  // el carro con la terminal (la pantalla muestra la misma casa a medio hacer) y la investigadora
  const rT = mirar(T[0], T[1], P[0], P[1]), ca = carro(K); ca.position.set(T[0], 0, T[1]); ca.rotation.y = rT; g.add(ca);
  const te = terminal(K, { modo: 'tortuga', figura, avance: 0.78 }); te.position.set(0, ca.userData.alto, -0.04); ca.add(te);
  const c0 = new THREE.Vector3(...te.userData.conector).add(te.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), rT).add(ca.position);
  // el cable: de la terminal al pasto, por el pasto hasta el borde del papel; de ahí sube a la tortuga y la sigue
  const A = [P[0] - w / 2 - 0.12, 0.012, P[1] - d * 0.15];
  g.add(cable(K, [[c0.x, c0.y, c0.z], [c0.x - 0.05, 0.2, c0.z - 0.05], [c0.x + 0.05, 0.012, c0.z + 0.05], [(c0.x + A[0]) / 2, 0.012, (c0.z + A[2]) / 2 + 0.15], A]));
  const s1 = segmento(K), s2 = segmento(K); vivos.add(s1, s2);
  const inv = gente(K, T[0] - 0.36, T[1] + 0.22, rT, { tipo: 'investigadora', semilla: semilla + 3, pose: 'narrar' });
  vivos.add(inv);
  const tiras = cintaPapel(K, { L: 0.42 }); tiras.position.set(T[0] + 0.15, 0, T[1] + 0.32); tiras.rotation.y = 0.5; g.add(tiras);
  // los dos niños: una agachada en el borde del papel, mirando la tortuga; el otro que la sigue de pie
  const n1 = gente(K, P[0] + w / 2 + 0.16, P[1] - 0.05, 0, { tipo: tipos[0], semilla: semilla + 5, pose: 'agachado' });
  const n2 = gente(K, P[0] - w / 2 - 0.05, P[1] + d * 0.42, 0, { tipo: tipos[1], semilla: semilla + 8, pose: 'senal' });
  vivos.add(n1, n2);
  const fijar = f => {
    papel.userData.avance(f); const [px, pz, r] = papel.userData.punto(f);
    const x = P[0] + px - Math.sin(r) * 0.02, z = P[1] + pz - Math.cos(r) * 0.02; tort.position.set(x, 0.007, z); tort.rotation.y = r;
    const cn = [x, tort.userData.conector[1] + 0.007, z], B = [(A[0] + x) / 2, 0.22, (A[2] + z) / 2];
    s1.set(A, B); s2.set(B, cn);
    n1.rotation.y = mirar(n1.position.x, n1.position.z, x, z); n2.rotation.y = mirar(n2.position.x, n2.position.z, x, z);
  };
  fijar(f0 + (f1 - f0) * 0.4);
  g.add(vivos);
  return { g, anim: t => fijar(f0 + (f1 - f0) * ((t / periodo + 0.4) % 1)), personas: [inv, n1, n2] };
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const kt = n => Math.round(n / 1000) + ' k';
  const W = 8.1, X = 0;
  /* el borde del frente: el asfalto de Memorial Drive con su vereda y el Charles con su malecón y sus veleros */
  const frente = (e, { z0, otono = false, w = W, veleros = [[-1.6, 0.0, '#f6f3ea', 0.12], [2.0, 0.45, '#f2e6c8', 0.09]] } = {}) => {
    e.add(suelo(K, w, 0.42, X, z0 + 0.21, { tipo: 'asfalto', semilla: 4 }));
    e.add(franja(K, w, 0.08, X, z0 + 0.04, MI.pav, 0.008));
    for (let i = 0; i < 8; i++) e.add(franja(K, 0.22, 0.025, -w / 2 + 0.5 + i * (w - 1) / 7, z0 + 0.24, '#efe9d2', 0.008));
    e.add(rio(K, w, 1.05, X, z0 + 0.42 + 0.525));
    const v = new THREE.Group(); v.userData.vivo = true;
    veleros.forEach(([x, dz, vela, vel], i) => { const b = velero(K, { s: 1.05, vela, semilla: i + 1, vel, L: w - 1.2 }); b.position.set(x, -0.1, z0 + 0.82 + dz * 0.6); b.userData.x0 = 0; v.add(b); });
    return v;
  };

  // A: DE DÍA. El domo entero con el patio, Memorial Drive, el río y los veleros; en el césped, la tortuga chica
  const dA = domo(K, { etapa: 1 });
  const gA = new THREE.Group(), eA = new THREE.Group();
  eA.add(suelo(K, W, 5.95, X, 0.725, { tipo: 'cesped', semilla: 3 }));
  eA.add(patio(K, { semilla: 2 }));
  const vA = frente(eA, { z0: 3.7 });
  const tA = escenaTortuga(K, { P: [-0.4, 2.35], T: [-1.75, 1.95], w: 1.25, d: 0.9, semilla: 10, tipos: ['nino80', 'nina70'] });
  fundir(K, eA, 0.005); gA.add(dA, eA, vA, tA.g);
  [['estudiante', 1.3, 1.25, 2.6, 'andar', 'listado'], ['estudianta', 1.6, 1.32, 2.7, 'andar', 'libro'], ['estudiante', 1.6, 2.9, 0.3, 'suelo', null], ['investigador', -1.1, 0.95, 0.9, 'andar', 'disquete']]
    .forEach(([t, x, z, r, pose, lleva], i) => gA.add(gente(K, x, z, r, { tipo: t, semilla: 30 + i, pose, lleva })));

  // B: EN OTOÑO AL ATARDECER. Los árboles rojos y amarillos, las ventanas encendidas (las del laboratorio, verdes de
  // pantalla) y los que salen con su listado; un velero que vuelve
  const dB = domo(K, { etapa: 3, luz: 0.75 });
  const gB = new THREE.Group(), eB = new THREE.Group();
  eB.add(suelo(K, W, 5.95, X, 0.725, { tipo: 'cesped', semilla: 5 }));
  eB.add(patio(K, { otono: true, semilla: 6 }));
  // las hojas caídas en el césped
  for (let i = 0; i < 60; i++) eB.add(franja(K, 0.05, 0.035, (h3(i, 1) - 0.5) * 5.4, 1.2 + h3(i, 2) * 2.4, [MI.otA, MI.otB, MI.otD][i % 3], 0.008));
  const vB = frente(eB, { z0: 3.7, otono: true, veleros: [[0.6, 0.3, '#f2e6c8', 0.07]] });
  // los faroles de la vereda, encendidos
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = s * 2.55, z = 1.2 + i * 0.95; pon(eB, K.malla(K.cilindro(0.015, 0.02, 0.6, 6), '#3a3a38', { sinTinta: true }), x, 0.3, z); pon(eB, K.malla(K.esfera(0.05, 0.5), K.mat('#ffd890', { emissive: '#ffd890', emissiveIntensity: 1 }), { sinTinta: true }), x, 0.63, z); }
  fundir(K, eB, 0.005); gB.add(dB, eB, vB);
  [['investigador', 0.9, 1.15, 2.4, 'andar', 'listado'], ['investigadora', 0.55, 1.05, 2.5, 'andar', 'carpeta'], ['estudiante', -1.4, 1.6, 0.5, 'andar', 'disquete'], ['estudianta', -1.15, 1.8, 0.4, 'andar', null], ['estudiante', 1.9, 2.6, 3.6, 'andar', 'libro']]
    .forEach(([t, x, z, r, pose, lleva], i) => gB.add(gente(K, x, z, r, { tipo: t, semilla: 50 + i, pose, lleva })));

  // C: LA LLEGADA. El centro del domo detrás, el patio con la gran hoja de papel, la tortuga dibujando la casa, los dos
  // niños que la siguen, la investigadora con la terminal en su carro; la maestra con otra niña mira desde la vereda;
  // el río por el borde del frente
  const dC = domo(K, { etapa: 1, alcance: 'centro' });
  const gC = new THREE.Group(), eC = new THREE.Group(), WC = 6.7;
  eC.add(suelo(K, WC, 5.25, X, 0.425, { tipo: 'cesped', semilla: 7 }));
  eC.add(patio(K, { hasta: 3.0, ancho: 3.3, arboles: false }));
  [[-2.85, 1.15, 'olmo'], [-2.9, 2.3, 'arce'], [2.85, 0.75, 'arce']].forEach(([x, z, especie], i) => { const a = arbol(K, 1.0, 70 + i, { especie }); a.position.set(x, 0, z); eC.add(a); });
  const vC = frente(eC, { z0: 3.05, w: WC, veleros: [[-1.2, 0.05, '#f6f3ea', 0.1], [1.7, 0.4, '#f2e6c8', 0.08]] });
  const tC = escenaTortuga(K, { P: [0.45, 1.95], T: [-1.75, 1.2], w: 1.55, d: 1.85, semilla: 1, rT0: 0.19, grueso: 0.04 });
  const dsq = disquete(K, { tipo: '5' }); dsq.position.set(-1.25, 0.01, 1.85); dsq.rotation.y = 0.4; eC.add(dsq);
  fundir(K, eC, 0.005); gC.add(dC, eC, vC, tC.g);
  gC.add(gente(K, 2.2, 1.55, mirar(2.2, 1.55, 0.6, 1.8), { tipo: 'maestra', semilla: 1, pose: 'quieto' }));
  gC.add(gente(K, 2.35, 1.95, mirar(2.35, 1.95, 0.6, 1.8), { tipo: 'nina70', semilla: 4, pose: 'quieto' }));
  gC.add(gente(K, 1.75, 2.75, mirar(1.75, 2.75, 0.45, 1.9), { tipo: 'nino80', semilla: 3, pose: 'suelo' }));

  const nA = tri(dA);
  window.__mit = Object.assign(window.__mit || {}, { domo: { A: nA, B: tri(dB), C: tri(dC) } });
  return [
    { g: gA, pieza: dA, anim: (t, dt) => { animarTodo(gA, t, dt); tA.anim(t); }, luz: LUCES.dia,
      nombre: 'De día, el domo y el patio Killian',
      texto: 'El edificio 10 al fondo: la escalinata, el pórtico de diez columnas jónicas con su entablamento y su ático, y detrás la cúpula rebajada del Panteón, con los anillos escalonados y el óculo. A los lados, las alas de caliza con su grilla de ventanas entre pilastras abrazan el patio y bajan hasta los pabellones con columnas que dan a Memorial Drive; por el frente corre el Charles, con dos veleros del club de vela. En el césped, una tortuga chica dibuja una casa con dos niños y la investigadora en su terminal; estudiantes que cruzan con su listado.',
      nota: `Firme (búsqueda web): Bosworth, 1913-1916, caliza; pórtico jónico de diez columnas y cúpula tipo Panteón de unos 35 m; el patio abierto al río (Great Court; Killian Court desde 1974). Estimado: las proporciones, apretadas a escala de juego; el número de ventanas; los pabellones del remate; los árboles; el color de la cúpula (gris claro en las fotos; aquí, apenas verdosa). Boston queda del otro lado del río, a la espalda de la cámara: no entra en esta vista. El domo: ${kt(nA)} triángulos.`,
      motor: 'En el juego: el héroe en la esquina del fondo, con el patio al centro y el río por el borde del frente (el plan). El domo no crece: de noche se encienden más ventanas a medida que el laboratorio trabaja.' },
    { g: gB, pieza: dB, anim: (t, dt) => animarTodo(gB, t, dt), luz: LUCES.otono,
      nombre: 'En otoño, al atardecer, con las ventanas encendidas',
      texto: 'Lo mismo en octubre: los arces rojos y naranjas y los olmos amarillos del patio, las hojas caídas en el césped, el cielo violeta y naranja sobre el Charles. Las ventanas se encienden de a poco: las cálidas de las oficinas y, una de cada tres, el verde de las pantallas (el laboratorio trabaja de noche). Por la vereda vuelven investigadores con su listado de papel continuo y estudiantes con disquetes; se encienden los faroles; un velero vuelve al muelle.',
      nota: 'Firme: el otoño de Nueva Inglaterra (arces y olmos), el trabajo de noche de los laboratorios (la cultura del laboratorio de IA). Estimado: qué ventanas son del laboratorio (el grupo Logo estaba en Technology Square, no en este edificio: licencia declarada del plan), los faroles y los árboles.',
      motor: 'En el juego: la noche de la época (plan): las ventanas encendidas hasta tarde y el brillo verde de las pantallas; el otoño es la estación de la llegada.' },
    { g: gC, pieza: dC, anim: (t, dt) => { animarTodo(gC, t, dt); tC.anim(t); }, reco: true, luz: LUCES.dia,
      nombre: 'La llegada: la tortuga dibuja en el patio',
      texto: 'La primera vista de la época: el domo con su pórtico detrás, el arranque de las alas, y en el césped del patio una gran hoja de papel pegada con cinta. La tortuga de piso (la cúpula transparente con su placa a la vista, las dos ruedas y el lápiz rojo) avanza dibujando una casa: las paredes y el piso ya están, el techo va a medias. Una niña agachada la mira de cerca; un niño la sigue señalando. Al lado, la investigadora junto a la terminal de pantalla verde en su carro, que muestra la misma casa con el triángulo de la tortuga; el cable va por el pasto hasta la tortuga. Desde la vereda mira la maestra con otra niña de su escuela; un niño espera sentado. Por el frente, el Charles con sus veleros.',
      nota: 'Recomiendo esta para la llegada: se reconoce el lugar (el pórtico y la cúpula) y se entiende qué pasa (la tortuga dibuja lo que se le ordena) sin leer nada. Licencias: la tortuga dibujaba en el piso del laboratorio, no en el patio (el plan acerca el laboratorio, que estaba en Technology Square); la tortuga se ve un poco más grande que la real para que se lea. El río queda por el frente y no al fondo: el pórtico mira al río, así que con la cámara del juego (que mira el frente de las piezas) el agua siempre queda de este lado. Firme: la tortuga de piso con su lápiz y su cable (Callahan, MIT, 1969-70; las de cúpula transparente son posteriores).',
      motor: 'En el juego: así abre la época en el celular. La tortuga dibuja de a poco (la animación recorre el trazo); el dibujo terminado se pega en la pared de la sala.' },
  ];
}
