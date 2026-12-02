/* ============================================================
   montevideo/salvo · fila 1 de la hoja: EL EMBLEMA (docs/era20-plan.md, «El lugar» y «La hoja de bocetos»)
   EL PALACIO SALVO (Mario Palanti, 1928) sobre la Plaza Independencia, y la rambla con su muro de granito frente al Río de
   la Plata. El Salvo: el cuerpo bajo que ocupa la esquina (los bajos de comercios, diez pisos de ventanas con balcones, las
   cuatro torretas de las esquinas con su cúpula) y, sobre el eje de la fachada que da a la plaza, LA TORRE de catorce
   pisos con las esquinas achaflanadas, que remata en un cuerpo octogonal con cuatro bulbos en las esquinas de la terraza,
   la linterna de columnas, la cúpula y la aguja del faro.
   Lo firme (búsqueda web, 2026-11-29): de Mario Palanti, terminado en 1928, en la esquina de la Plaza Independencia y la
   avenida 18 de Julio; ecléctico (neogótico y neorrenacentista); unos 95-100 m con la antena (las fuentes no coinciden);
   un subsuelo, planta baja, entrepiso, diez pisos llenos y catorce de torre (Wikipedia); se lo describió como «un faro
   sobre un edificio» (Atlas Obscura); el remate llevó un faro o antena que se quitó y elementos ornamentales de las
   esquinas se retiraron en 1979 porque se desprendían (Wikipedia). Monumento Nacional desde 1996.
   Lo estimado (dicho en las tarjetas): las proporciones, apretadas a escala de juego (la torre se acorta para que el
   conjunto quepa); el número de ventanas; la forma exacta de las torretas de las esquinas y de los bulbos del remate (las
   fuentes consultadas no los describen pieza por pieza: van como se recuerdan en las fotos); el color (gris claro cálido
   con molduras ocre). La rambla y el Salvo están a unas cuadras: las composiciones los juntan.
   A escala de juego: la base mide 4,0 × 3,0 baldosas y 1,5 de alto; la torre sube a ~4,9 con la aguja.
   EL EMBLEMA NO CRECE (plan): `etapa` solo enciende más ventanas de noche (más pantallas azules con los años).
   Exporta salvo(K, { etapa, luz, escala }) y plaza(K, …) para el juego, FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import {
  MV, pon, r2, O, h3, propia, textura, fundir, animarTodo, mirar, cinta, panoSalvo, suelo, franja, vereda, calle, rio, rambla,
  arbol, banco, farol, poste, colgar, matSalvo, silla, caminoSol, casa, escuela, gente, repartidor, xo, termoMate, LUCES,
} from './comun.js';

export const FILA = {
  titulo: '1 · El Palacio Salvo y la rambla', lista: true, clase: 'ancha', propio: true,
  sub: 'el emblema: el Palacio Salvo (Palanti, 1928) con su torre, sus torretas y su remate de bulbos sobre la Plaza Independencia; la rambla con su muro de granito frente al río color de león; y el niño con su laptop verde y blanca en la vereda de la escuela. Cada tarjeta se encuadra sola',
};

/* ---------- las medidas, en baldosas (el origen: el centro de la base, al pie) ---------- */
export const M = {
  base: { w: 4.0, d: 3.0, h: 1.5, bajos: 0.24 },
  bahia: { w: 1.62, sale: 0.08 },
  torre: { a: 1.46, c: 0.24, y0: 1.5, y1: 3.28 },
  torreta: { r: 0.27, sobre: 0.36 },
};
M.torre.z = M.base.d / 2 + M.bahia.sale - M.torre.a / 2;

/* los bajos: las vidrieras de los comercios y la galería, oscuras, entre pilastras claras */
const texBajos = () => textura('mv-bajos', 128, 24, (g, w, h) => {
  g.fillStyle = MV.salvoD; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { g.fillStyle = '#3e4650'; g.fillRect(i * 16 + 3, 6, 10, h - 6); g.fillStyle = '#c9a468'; g.fillRect(i * 16 + 3, 3, 10, 2); g.fillStyle = 'rgba(200,220,235,0.3)'; g.fillRect(i * 16 + 4, 8, 3, h - 10); }
  g.fillStyle = 'rgba(80,60,40,0.35)'; g.fillRect(0, 0, w, 2);
});

/* EL PRISMA ACHAFLANADO (la torre): el cuadrado de lado a con las esquinas cortadas c, de alto h, la base en y = 0 */
function prisma(a, c, h) {
  const s = new THREE.Shape(), m = a / 2;
  [[-m + c, -m], [m - c, -m], [m, -m + c], [m, m - c], [m - c, m], [-m + c, m], [-m, m - c], [-m, -m + c]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); geo.rotateX(-Math.PI / 2);
  return propia(geo);
}
/* los paños de la torre: las cuatro caras y los cuatro chaflanes, con sus ventanas */
function panosTorre(K, g, a, c, h, y0, { pisos, luz, semilla, caras = ['z', 'x', '-x', '-z'] }) {
  const L = a - 2 * c, d = a / 2 + 0.004, k = c * Math.SQRT2, dc = (a / 2 - c / 2) + 0.003;
  const ry = { z: 0, x: Math.PI / 2, '-x': -Math.PI / 2, '-z': Math.PI }, pos = { z: [0, d], x: [d, 0], '-x': [-d, 0], '-z': [0, -d] };
  caras.forEach((f, i) => { const p = panoSalvo(K, L, h, { pisos, luz, semilla: semilla + i, pil: 2, cols: Math.round(L / 0.17) }); p.position.set(pos[f][0], y0, pos[f][1]); p.rotation.y = ry[f]; g.add(p); });
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const p = panoSalvo(K, k, h, { pisos, luz, semilla: semilla + 9, cols: 1, pil: 9 }); p.position.set(sx * dc, y0, sz * dc); p.rotation.y = Math.atan2(sx, sz); g.add(p); }
}

/* ---------- el cuerpo bajo ---------- */
function base(K, { luz = 0 } = {}) {
  const g = new THREE.Group(), B = M.base, zf = B.d / 2, xf = B.w / 2, hP = B.h - B.bajos;
  pon(g, K.malla(K.caja(B.w, B.h, B.d), MV.salvo, O(0.004)), 0, B.h / 2, 0);
  // las fachadas: la de la plaza (+z) y la de la avenida (+x), y la de atrás a la izquierda
  [['z', [0, zf + 0.004], 0, B.w], ['x', [xf + 0.004, 0], Math.PI / 2, B.d], ['-x', [-xf - 0.004, 0], -Math.PI / 2, B.d]].forEach(([k, [x, z], ry, L], i) => {
    const p = panoSalvo(K, L, hP, { pisos: 10, luz, semilla: 3 + i, pil: 3 }); p.position.set(x, B.bajos, z); p.rotation.y = ry; g.add(p);
    const b = new THREE.Mesh(propia(new THREE.PlaneGeometry(L, B.bajos).translate(0, B.bajos / 2, 0)), K.matMapa(texBajos())); b.position.set(x, 0, z); b.rotation.y = ry; b.position.x += Math.sin(ry) * 0.002; b.position.z += Math.cos(ry) * 0.002; g.add(b);
  });
  // las molduras: la línea sobre los bajos, la del entrepiso y la gran cornisa con su pretil
  for (const [y, hh, sale, col] of [[B.bajos, 0.03, 0.05, MV.ocre], [B.bajos + 0.17, 0.02, 0.03, MV.salvoL], [B.h - 0.02, 0.05, 0.08, MV.salvoL], [B.h + 0.05, 0.08, 0.02, MV.salvo], [B.h + 0.07, 0.02, 0.04, MV.ocre]])
    pon(g, K.malla(K.caja(r2(B.w + sale), hh, r2(B.d + sale)), col, O(0.0015)), 0, y, 0);
  pon(g, K.malla(K.caja(r2(B.w - 0.1), 0.012, r2(B.d - 0.1)), MV.azotea, { sinTinta: true }), 0, B.h + 0.096, 0);
  // la bahía central que sube hasta la torre: adelantada, con sus pilastras ocre y la puerta grande
  const W = M.bahia.w, s = M.bahia.sale;
  pon(g, K.malla(K.caja(W, B.h + 0.06, s), MV.salvo, O(0.002)), 0, (B.h + 0.06) / 2, zf + s / 2);
  const pb = panoSalvo(K, W - 0.16, hP, { pisos: 10, luz, semilla: 7, pil: 2, cols: 8 }); pb.position.set(0, B.bajos, zf + s + 0.003); g.add(pb);
  for (const sx of [-1, 1]) pon(g, K.malla(K.caja(0.09, B.h + 0.06, 0.04), MV.ocreL, O(0.0012)), sx * (W / 2 - 0.045), (B.h + 0.06) / 2, zf + s + 0.015);
  pon(g, K.malla(K.caja(0.36, 0.3, 0.02), MV.ocreD, O(0.001)), 0, 0.15, zf + s + 0.008);
  pon(g, K.malla(K.cilindro(0.18, 0.18, 0.02, 14, 1, false, -Math.PI / 2, Math.PI), MV.ocreD, { sinTinta: true }), 0, 0.3, zf + s + 0.008).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.caja(0.28, 0.27, 0.01), '#2e3238', { sinTinta: true }), 0, 0.135, zf + s + 0.02);
  // LAS CUATRO TORRETAS de las esquinas: el cilindro de ocho caras con sus ventanas, la cornisa y la cúpula con su pináculo
  const T = M.torreta, ht = B.h + T.sobre;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = sx * (xf - T.r * 0.55), z = sz * (zf - T.r * 0.55), tg = new THREE.Group(); tg.position.set(x, 0, z); g.add(tg);
    const cu = new THREE.Mesh(propia(new THREE.CylinderGeometry(T.r, T.r, ht - B.bajos, 8).translate(0, (ht - B.bajos) / 2, 0)), matSalvo(K, 8, 12, { luz, semilla: 20 + sx + sz * 3, pil: 1 }));
    cu.position.y = B.bajos; cu.castShadow = true; cu.receiveShadow = true; tg.add(cu);
    pon(tg, K.malla(K.cilindro(T.r + 0.01, T.r + 0.01, B.bajos, 8), MV.salvoD, O(0.0015)), 0, B.bajos / 2, 0);
    for (const [y, rr, hh, col] of [[B.h - 0.02, T.r + 0.05, 0.05, MV.salvoL], [ht, T.r + 0.04, 0.05, MV.ocre], [ht + 0.05, T.r - 0.02, 0.06, MV.salvo]]) pon(tg, K.malla(K.cilindro(rr, rr, hh, 8), col, O(0.0012)), 0, y, 0);
    const dm = K.malla(propia(new THREE.SphereGeometry(T.r - 0.03, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)), MV.cupula, O(0.002)); dm.scale.y = 1.25; dm.position.y = ht + 0.08; tg.add(dm);
    pon(tg, K.malla(K.cono(0.035, 0.16, 6), MV.cupulaD, O(0.0008)), 0, ht + 0.08 + (T.r - 0.03) * 1.25 + 0.06, 0);
  }
  return g;
}

/* ---------- la torre y su remate ---------- */
function torre(K, { luz = 0 } = {}) {
  const g = new THREE.Group(), T = M.torre, h = T.y1 - T.y0; g.position.set(0, 0, T.z);
  // el arranque escalonado sobre la azotea
  pon(g, K.malla(prisma(T.a + 0.14, T.c + 0.05, 0.12), MV.salvoD, O(0.002)), 0, T.y0 + 0.05, 0);
  pon(g, K.malla(prisma(T.a, T.c, h), MV.salvo, O(0.004)), 0, T.y0, 0);
  panosTorre(K, g, T.a, T.c, h - 0.04, T.y0 + 0.17, { pisos: 13, luz, semilla: 40 });
  // las losas de los balcones corridos, cada tres pisos, y la gran cornisa
  for (let i = 1; i <= 4; i++) pon(g, K.malla(prisma(T.a + 0.05, T.c + 0.02, 0.022), i % 2 ? MV.salvoL : MV.ocreL, O(0.0012)), 0, T.y0 + 0.17 + i * (h - 0.1) / 4.6, 0);
  // las pilastras ocre de los chaflanes que suben enteras
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const p = K.malla(K.caja(0.05, h, 0.05), MV.ocreL, O(0.001)); p.position.set(sx * (T.a / 2 - T.c / 2 + 0.012), T.y0 + h / 2, sz * (T.a / 2 - T.c / 2 + 0.012)); p.rotation.y = Math.atan2(sx, sz); g.add(p); }
  const y1 = T.y1;
  pon(g, K.malla(prisma(T.a + 0.12, T.c + 0.05, 0.06), MV.salvoL, O(0.0015)), 0, y1, 0);
  pon(g, K.malla(prisma(T.a + 0.06, T.c + 0.03, 0.05), MV.ocre, O(0.0012)), 0, y1 + 0.06, 0);
  // la terraza con su balaustrada y LOS CUATRO BULBOS de las esquinas
  const yT = y1 + 0.11, m = T.a / 2 - 0.13;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const b = new THREE.Group(); b.position.set(sx * m, yT, sz * m); g.add(b);
    pon(b, K.malla(K.cilindro(0.085, 0.095, 0.26, 8), MV.salvo, O(0.0015)), 0, 0.13, 0);
    pon(b, K.malla(K.cilindro(0.11, 0.11, 0.03, 8), MV.ocre, O(0.001)), 0, 0.27, 0);
    const bu = K.malla(K.esfera(0.1, 0.7), MV.cupula, O(0.0015)); bu.scale.set(1, 1.15, 1); bu.position.y = 0.37; b.add(bu);
    pon(b, K.malla(K.cono(0.05, 0.16, 8), MV.cupula, O(0.001)), 0, 0.53, 0);
    pon(b, K.malla(K.cilindro(0.006, 0.006, 0.08, 4), MV.ocreD, { sinTinta: true }), 0, 0.64, 0);
  }
  const nb = 9;
  for (const [ry, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0]]) for (const s of [-1, 1]) for (let i = 0; i < nb; i++) {
    const t = -m + 0.12 + i * (2 * m - 0.24) / (nb - 1);
    pon(g, K.malla(K.cilindro(0.01, 0.012, 0.09, 5), MV.salvoL, { sinTinta: true }), dz ? t : s * (T.a / 2 - 0.05), yT + 0.045, dz ? s * (T.a / 2 - 0.05) : t);
  }
  // el cuerpo octogonal con sus ventanas altas
  const yO = yT, hO = 0.42, rO = 0.52;
  const oc = new THREE.Mesh(propia(new THREE.CylinderGeometry(rO, rO + 0.02, hO, 8).translate(0, hO / 2, 0)), matSalvo(K, 16, 3, { luz, semilla: 60, pil: 2 }));
  oc.position.y = yO; oc.rotation.y = Math.PI / 8; oc.castShadow = true; oc.receiveShadow = true; g.add(oc);
  pon(g, K.malla(K.cilindro(rO + 0.06, rO + 0.06, 0.05, 8), MV.salvoL, O(0.0015)), 0, yO + hO + 0.02, 0).rotation.y = Math.PI / 8;
  pon(g, K.malla(K.cilindro(rO + 0.02, rO + 0.02, 0.04, 8), MV.ocre, O(0.0012)), 0, yO + hO + 0.065, 0).rotation.y = Math.PI / 8;
  // la linterna de columnas
  const yL = yO + hO + 0.085, hL = 0.36, rL = 0.33;
  pon(g, K.malla(K.cilindro(rL * 0.8, rL * 0.8, hL, 12), MV.vidrio, O(0.0012)), 0, yL + hL / 2, 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; pon(g, K.malla(K.cilindro(0.026, 0.03, hL, 6), MV.salvoL, O(0.0008)), Math.sin(a) * rL, yL + hL / 2, Math.cos(a) * rL); }
  pon(g, K.malla(K.cilindro(rL + 0.06, rL + 0.06, 0.05, 12), MV.salvoL, O(0.0012)), 0, yL + hL + 0.02, 0);
  // la cúpula con sus nervios, la linterna chica y la aguja del faro
  const yC = yL + hL + 0.045, rC = rL + 0.03;
  const dm = K.malla(propia(new THREE.SphereGeometry(rC, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), MV.cupula, O(0.003)); dm.scale.y = 1.15; dm.position.y = yC; g.add(dm);
  for (let i = 0; i < 8; i++) {   // los nervios: un cuarto de toro vertical (de la base a la clave), girado alrededor del eje
    const w = new THREE.Group(); w.position.y = yC; w.rotation.y = i / 8 * Math.PI * 2; w.scale.y = 1.15; g.add(w);
    w.add(K.malla(K.toro(rC + 0.004, 0.012, Math.PI / 2, 0.5), MV.ocreL, { sinTinta: true }));
  }
  const yA = yC + rC * 1.15;
  pon(g, K.malla(K.cilindro(0.08, 0.09, 0.16, 8), MV.salvoL, O(0.001)), 0, yA + 0.06, 0);
  pon(g, K.malla(K.esfera(0.08, 0.5), MV.cupula, O(0.001)), 0, yA + 0.15, 0).scale.y = 1.2;
  pon(g, K.malla(K.cono(0.03, 0.42, 6), MV.cupulaD, O(0.0008)), 0, yA + 0.42, 0);
  const faro = K.malla(K.esfera(0.028, 0.4), luz > 0 ? K.mat('#fff0c0', { emissive: '#ffe0a0', emissiveIntensity: 1 }) : K.mat(MV.ocreL), { sinTinta: true }); faro.position.y = yA + 0.64; g.add(faro);
  g.userData.tope = yA + 0.66;
  return g;
}

/* ---------- EL EMBLEMA ----------
   salvo(K, { etapa: 1 | 2 | 3, luz: 0..1 (las ventanas encendidas de noche), escala }) → Group (la base en y = 0; la fachada
   de la torre mira a +z, hacia la plaza). userData: { alto, base, etapa, puerta: [x, z] } */
export function salvo(K, { etapa = 1, luz = 0, escala = 1 } = {}) {
  const g = new THREE.Group(), k = luz > 0 ? Math.min(0.9, luz * (0.75 + etapa * 0.1)) : 0;
  const t = torre(K, { luz: k });
  g.add(base(K, { luz: k }), t);
  fundir(K, g, 0.005);
  g.scale.setScalar(escala);
  g.userData = { alto: t.userData.tope * escala, base: [M.base.w * escala, M.base.d * escala], etapa, puerta: [0, (M.base.d / 2 + M.bahia.sale + 0.2) * escala] };
  return g;
}

/* EL MONUMENTO A ARTIGAS (el jinete de bronce sobre su pedestal de granito, al centro de la plaza; simplificado) */
function monumento(K) {
  const g = new THREE.Group(), br = '#4d5a4c', brL = '#66756a';
  pon(g, K.malla(K.caja(0.7, 0.06, 0.7), '#b0aaa0', O(0.0015)), 0, 0.03, 0);
  pon(g, K.malla(K.caja(0.56, 0.05, 0.56), '#a39d92', O(0.0015)), 0, 0.085, 0);
  pon(g, K.malla(K.caja(0.36, 0.5, 0.48), '#8f8a82', O(0.002)), 0, 0.36, 0);
  pon(g, K.malla(K.caja(0.42, 0.05, 0.54), '#a39d92', O(0.0015)), 0, 0.63, 0);
  const c = new THREE.Group(); c.position.y = 0.655; g.add(c);
  pon(c, K.malla(K.capsula(0.06, 0.16, 0.6), br, O(0.0012)), 0, 0.2, 0).rotation.x = Math.PI / 2;
  for (const [x, z, rx] of [[-0.04, 0.09, -0.15], [0.04, 0.09, 0.1], [-0.04, -0.09, 0.12], [0.04, -0.09, -0.1]]) { const p = K.malla(K.cilindro(0.016, 0.014, 0.16, 5), br, { sinTinta: true }); p.position.set(x, 0.08, z); p.rotation.x = rx; c.add(p); }
  const cu = K.malla(K.cilindro(0.035, 0.045, 0.16, 6), br, O(0.001)); cu.position.set(0, 0.3, 0.14); cu.rotation.x = 0.6; c.add(cu);
  const ca = K.malla(K.caja(0.05, 0.05, 0.11), br, O(0.001)); ca.position.set(0, 0.36, 0.22); ca.rotation.x = 0.5; c.add(ca);
  pon(c, K.malla(K.cono(0.03, 0.14, 5), br, { sinTinta: true }), 0, 0.22, -0.2).rotation.x = -2.4;
  pon(c, K.malla(K.cilindro(0.04, 0.05, 0.16, 6), brL, O(0.001)), 0, 0.37, -0.01);
  pon(c, K.malla(K.esfera(0.035, 0.5), brL, O(0.001)), 0, 0.48, 0);
  return g;
}
/* LA PLAZA INDEPENDENCIA: el piso de baldosas claras con su grilla, el monumento al centro, las palmeras, los canteros y
   los bancos. w × d, el centro en (x, z). */
export function plaza(K, { w = 4.4, d = 2.3, x = 0, z = 0, semilla = 1 } = {}) {
  const g = new THREE.Group();
  g.add(suelo(K, w, d, x, z, { tipo: 'plaza', semilla }));
  for (let i = 1; i < 8; i++) g.add(franja(K, 0.012, d, x - w / 2 + i * w / 8, z, '#c4b9a4', 0.007));
  for (let i = 1; i < 4; i++) g.add(franja(K, w, 0.012, x, z - d / 2 + i * d / 4, '#c4b9a4', 0.007));
  for (const sx of [-1, 1]) { g.add(franja(K, 0.9, 0.5, x + sx * (w / 2 - 0.65), z + 0.1, MV.pasto, 0.01)); for (let i = 0; i < 2; i++) { const p = arbol(K, 0.95 + i * 0.12, semilla + i + (sx > 0 ? 4 : 0), { especie: 'palmera' }); p.position.set(x + sx * (w / 2 - 0.45 - i * 0.42), 0, z + 0.1 + (i ? 0.12 : -0.1)); g.add(p); } }
  const mo = monumento(K); mo.position.set(x, 0, z); g.add(mo);
  for (const [bx, bz, r] of [[-0.85, 0.75, 0], [0.85, 0.75, 0], [-0.85, -0.75, Math.PI], [0.85, -0.75, Math.PI]]) { const b = banco(K); b.position.set(x + bx, 0, z + bz); b.rotation.y = r; g.add(b); }
  for (const sx of [-1, 1]) { const f = farol(K, { h: 0.7 }); f.position.set(x + sx * 0.5, 0, z + d / 2 - 0.15); g.add(f); }
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const kt = n => Math.round(n / 1000) + ' k';

  // A: DE DÍA, EL SALVO Y LA PLAZA. La calle que rodea la plaza, la plaza con el monumento y las palmeras, la gente
  const sA = salvo(K, { etapa: 1 });
  const gA = new THREE.Group(), eA = new THREE.Group(), zv = M.base.d / 2 + 0.1;
  eA.add(vereda(K, 4.6, 0.32, 0, zv + 0.16));
  eA.add(calle(K, 4.6, 0.5, 0, zv + 0.57));
  eA.add(plaza(K, { w: 4.6, d: 2.0, x: 0, z: zv + 1.82, semilla: 2 }));
  eA.add(suelo(K, 4.6, 3.3, 0, 0.05, { tipo: 'vereda', semilla: 6 }));
  fundir(K, eA, 0.005); gA.add(sA, eA);
  const vA = new THREE.Group(); vA.userData.vivo = true; gA.add(vA);
  vA.add(repartidor(K, 0.4, zv + 0.45, 0, { vel: 0.25, L: 4.2 }));
  [['madre', -1.5, zv + 1.3, 0.4, 'andar', null, 1], ['nina', -1.38, zv + 1.42, 0.4, 'andar', 'xo', 2], ['abuelo', 1.25, zv + 2.55, 3.4, 'quieto', 'mate', 3], ['abuela', 1.42, zv + 2.62, 3.6, 'quieto', null, 4], ['padre', 0.6, zv + 1.3, 2.2, 'andar', 'celular', 5], ['nino', -0.7, zv + 2.5, 0.2, 'quieto', 'xo', 6], ['vecino', 1.9, zv + 0.17, -1.2, 'andar', null, 7], ['maestra', -0.35, zv + 1.15, 2.6, 'andar', 'carpeta', 8]]
    .forEach(([t, x, z, r, pose, lleva, s]) => gA.add(gente(K, x, z, r, { tipo: t, semilla: s, pose, lleva })));

  // B: EL SALVO Y LA RAMBLA AL ATARDECER. Detrás, el Salvo con sus ventanas que se encienden y dos edificios bajos; la
  // avenida; la rambla con su muro de granito y la gente con el mate; el río encendido por el frente
  const sB = salvo(K, { etapa: 2, luz: 0.3, escala: 0.82 });
  const gB = new THREE.Group(), eB = new THREE.Group(), WB = 5.6;
  sB.position.set(-0.6, 0, -0.25);
  eB.add(suelo(K, WB, 2.85, 0, -0.225, { tipo: 'vereda', semilla: 7 }));
  for (const [x, w, col, s] of [[1.75, 0.95, '#d8c8a8', 3], [2.48, 0.6, '#c9b6a0', 5]]) { const c = casa(K, { w, d: 0.9, pisos: 2, color: col, semilla: s, ventana: 'encendida', conexion: s === 3 ? 'tele' : 'laptop', conTanque: true }); c.scale.set(1, 1.35, 1); c.position.set(x, 0, 0.45); gB.add(c); }
  { const c = casa(K, { w: 1.55, d: 1.0, pisos: 2, color: '#e0d2b4', semilla: 8, ventana: 'apagandose', conexion: 'celular' }); c.scale.set(1, 1.75, 1); c.position.set(2.0, 0, -0.75); gB.add(c); }
  // la avenida (llega hasta debajo de la rambla, que se curva) con su línea
  eB.add(suelo(K, WB, 0.8, 0, 1.6, { tipo: 'asfalto', semilla: 4 }));
  for (let i = 0; i < 10; i++) eB.add(franja(K, 0.24, 0.025, -WB / 2 + 0.3 + i * 0.56, 1.46, MV.linea, 0.008));
  const rB = rambla(K, { L: WB, ancho: 0.85, curva: 0.28, z0: 2.58, lado: 1, faroles: 4, bancos: 2 });
  eB.add(rB);
  eB.add(rio(K, WB, 1.75, 0, 3.425, { atardecer: true }));
  const cs = caminoSol(K, 2.2, 0.5); cs.position.set(0.9, -0.217, 3.45); cs.rotation.y = -0.46; gB.add(cs);
  fundir(K, eB, 0.005); gB.add(sB, eB);
  // los faroles encendidos de la rambla (aparte: brillan)
  for (let i = 0; i < 4; i++) { const x = -WB / 2 + WB * (i + 0.5) / 4; pon(gB, K.malla(K.esfera(0.042, 0.5), K.mat('#ffe0a0', { emissive: '#ffd890', emissiveIntensity: 1 }), { sinTinta: true }), x + 0.1, 0.865, rB.userData.zMuro(x) - 0.75); }
  const zm = rB.userData.zMuro;
  [['padre', -1.6, zm(-1.6) - 0.05, 0, 'sentado', 'mate', 1, { asiento: 0.25 }], ['madre', -1.35, zm(-1.35) - 0.05, 0, 'sentado', null, 2, { asiento: 0.25 }],
   ['abuelo', 0.7, zm(0.7) - 0.4, 1.4, 'andar', 'termo', 3, null], ['abuela', 0.9, zm(0.9) - 0.5, 1.5, 'andar', null, 4, null],
   ['ninoCasa', 1.9, zm(1.9) - 0.06, -0.3, 'sentado', null, 5, { asiento: 0.25 }], ['vecino', -0.4, zm(-0.4) - 0.55, -1.6, 'andar', null, 6, null], ['ninaCasa', 2.3, zm(2.3) - 0.35, 3.2, 'quieto', 'celular', 7, null]]
    .forEach(([t, x, z, r, pose, lleva, s, e]) => gB.add(gente(K, x, z, r, { tipo: t, semilla: s, pose, lleva, e: e || {} })));
  const tm = termoMate(K); tm.position.set(-1.48, 0.255, zm(-1.48) + 0.04); gB.add(tm);

  // C: LA LLEGADA. Una calle de barrio con la escuela pública, el niño en el cordón con su laptop abierta, las túnicas
  // blancas; al fondo, sobre los techos, la torre del Salvo y la franja de la rambla y el río
  const gC = new THREE.Group(), eC = new THREE.Group(), WC = 4.6;
  const zr = -3.35, zFila = -0.6, zVer = 0.075, zCal = 0.65, zVer2 = 1.1, yv = 0.06;
  eC.add(rio(K, WC, 0.95, 0, zr - 0.475));
  eC.add(suelo(K, WC, 2.1, 0, -2.3, { tipo: 'vereda', semilla: 9 }));
  eC.add(suelo(K, WC, 2.5, 0, 0, { tipo: 'asfalto', semilla: 3 }));
  eC.add(rambla(K, { L: WC, ancho: 0.4, curva: 0.1, z0: zr, lado: -1, faroles: 3, alto: 0.16 }));
  const sC = salvo(K, { etapa: 1, escala: 0.56 }); sC.position.set(-1.1, 0, -2.12);
  for (const [x, z, esp, s, k] of [[0.7, -1.6, 'jacaranda', 7, 0.8], [1.95, -1.75, 'platano', 9, 0.9], [1.35, -2.3, 'paraiso', 5, 0.75]]) { const a = arbol(K, k, s, { especie: esp }); a.position.set(x, 0, z); eC.add(a); }
  eC.add(vereda(K, WC, 0.55, 0, zVer, { alto: yv }));
  for (let i = 0; i < 9; i++) eC.add(franja(K, 0.24, 0.025, -WC / 2 + 0.3 + i * 0.5, zCal, MV.linea, 0.008));
  eC.add(vereda(K, WC, 0.3, 0, zVer2, { alto: yv }));
  // la fila del barrio con la escuela al medio
  const esc = escuela(K, { w: 1.8, d: 1.0, antena: true }); esc.position.set(0.25, yv, zFila - 0.1); gC.add(esc);
  const casas = [];
  [[-1.975, 0.65, 1, 'nada', 'apagada', 6], [-1.25, 0.8, 2, 'laptop', 'encendida', 2], [1.45, 0.55, 1, 'celular', 'apagandose', 4], [2.0, 0.55, 2, 'tele', 'encendida', 1]]
    .forEach(([x, w, pisos, con, ven, s]) => { const c = casa(K, { w, d: 0.8, pisos, conexion: con, ventana: ven, semilla: s, puerta: s % 2 ? 'izq' : 'der' }); c.position.set(x, yv, zFila); gC.add(c); casas.push(c); });
  // el poste y los cables que llegan a las casas
  const po = poste(K); po.position.set(-1.6, yv, zVer + 0.22); eC.add(po);
  const pt = [-1.6, yv + po.userData.punta[1], zVer + 0.22];
  for (const c of [casas[1], casas[0]]) { const a = c.userData.cable; eC.add(colgar(K, pt, [c.position.x + a[0], c.position.y + a[1], c.position.z + a[2]], { flecha: 0.06 })); }
  { const a = arbol(K, 1.0, 11, { especie: 'platano' }); a.position.set(-1.95, yv, zVer2); eC.add(a); const c = arbol(K, 0.75, 13, { especie: 'ceibo' }); c.position.set(2.05, yv, zVer2); eC.add(c); }
  fundir(K, eC, 0.005); gC.add(sC, eC);
  // EL NIÑO EN EL CORDÓN con su laptop abierta, de frente a la calle: las antenas levantadas, la pantalla encendida
  const xn = -0.55, zc = zVer + 0.33;
  const nino = gente(K, xn, zc, 0.3, { tipo: 'nino', semilla: 1, pose: 'sentado', e: { asiento: yv } }); gC.add(nino);
  const lap = xo(K, { s: 1.5, abierta: 1.95 }); lap.position.set(xn + Math.sin(0.3) * 0.12, 0.15, zc + Math.cos(0.3) * 0.12); lap.rotation.y = Math.PI + 0.3; gC.add(lap);
  // las túnicas en la puerta de la escuela, la maestra, la madre con su hija, el abuelo con el mate en su silla
  [['maestra', 0.15, zVer - 0.12, 0.25, 'narrar', null, 1], ['nino', 0.55, zVer - 0.05, -0.6, 'quieto', 'xo', 3], ['nina', 0.8, zVer + 0.08, -0.9, 'senal', null, 4], ['nina', -0.3, zVer + 0.0, 0.2, 'quieto', null, 2],
   ['madre', 1.4, zVer + 0.12, -1.5, 'andar', null, 5], ['nina', 1.2, zVer + 0.1, -1.5, 'andar', 'xo', 6], ['nino', -1.0, zVer2, 1.7, 'andar', null, 8]]
    .forEach(([t, x, z, r, pose, lleva, s]) => { const p = gente(K, x, z, r, { tipo: t, semilla: s, pose, lleva }); p.position.y = yv; gC.add(p); });
  const sil = silla(K, { color: '#c8b48a' }); sil.position.set(-2.0, yv, zVer - 0.08); sil.rotation.y = 0.5; gC.add(sil);
  const ab = gente(K, -2.0, zVer - 0.08, 0.5, { tipo: 'abuelo', semilla: 7, pose: 'sentado', lleva: 'mate', e: { asiento: 0.205 } }); ab.position.y = yv; gC.add(ab);

  const nA = tri(sA);
  window.__mvd = Object.assign(window.__mvd || {}, { salvo: { A: nA, B: tri(sB), C: tri(sC) } });
  return [
    { g: gA, pieza: sA, anim: (t, dt) => animarTodo(gA, t, dt), luz: LUCES.dia,
      nombre: 'De día, el Salvo sobre la Plaza Independencia',
      texto: 'El cuerpo bajo del palacio ocupa la esquina: los bajos de comercios, diez pisos de ventanas con sus balcones entre pilastras ocre y, en cada esquina, una torreta redonda con su cúpula. Sobre el eje que da a la plaza sube la torre de esquinas achaflanadas, con sus balcones corridos, y remata en la terraza de los cuatro bulbos, el cuerpo octogonal, la linterna de columnas, la cúpula y la aguja del faro. Delante, la plaza con el monumento a Artigas, las palmeras y los bancos; cruzan una madre con su hija de túnica, una maestra con su carpeta, un repartidor en bicicleta; dos abuelos toman mate.',
      nota: `Firme (búsqueda web): Palanti, 1928, en la esquina de la plaza y 18 de Julio; ecléctico; diez pisos llenos y catorce de torre; «un faro sobre un edificio»; ornamentos de las esquinas retirados en 1979. Estimado: las proporciones (la torre, acortada para que quepa), el número de ventanas, la forma de las torretas y de los bulbos (ninguna fuente los describe pieza por pieza), el monumento simplificado. El Salvo: ${kt(nA)} triángulos.`,
      motor: 'En el juego: el héroe en la esquina del fondo, con la plaza delante (el plan). El Salvo no crece: de noche se encienden más ventanas, y más azules, a medida que pasan los años.' },
    { g: gB, pieza: sB, anim: (t, dt) => animarTodo(gB, t, dt), luz: LUCES.atardecer,
      nombre: 'La rambla al atardecer, la hora del mate',
      texto: 'El Salvo detrás, con las primeras ventanas encendidas (las cálidas y las azules de las pantallas), dos casas altas a su lado y la avenida. Por delante, la rambla: la vereda ancha que sigue la curva de la costa, los faroles encendidos, los bancos y el muro de granito rosado, donde una pareja se sienta con el termo y el mate mirando el río. Pasan dos abuelos con el termo bajo el brazo; un chico se sienta en el muro, una chica mira el celular. El río, color de león, se enciende con el sol bajo.',
      nota: 'Firme: la rambla de Montevideo con su muro de granito, el Río de la Plata de agua marrón clara, el mate en la rambla al atardecer. Estimado: la curva de la costa y la distancia: el Salvo queda a unas cuadras de la rambla y aquí se acerca; el color del granito; los faroles genéricos.',
      motor: 'En el juego: la rambla corre por el borde del frente del tablero (el plan); el atardecer del verano. Sirve también para la fila 4 de la rambla (la gente caminando; vacía en 2020).' },
    { g: gC, pieza: sC, anim: (t, dt) => animarTodo(gC, t, dt), reco: true, luz: LUCES.dia,
      nombre: 'La llegada: el niño y su laptop en el cordón',
      texto: 'La primera vista de la época. Una calle de barrio con sus casas bajas de colores gastados, la reja en la ventana y el tanque en la azotea; al medio, la escuela pública con su escudo sobre la puerta, la bandera en el mástil y la antena en la azotea. En el cordón de la vereda, un niño de túnica blanca y moña azul con su laptop verde y blanca abierta sobre las rodillas, las dos antenas levantadas; una compañera se asoma a mirar. En la puerta, la maestra de túnica y otros niños; una madre trae a su hija con la laptop en la mano; en la puerta de la casa de la esquina, un abuelo con el mate en su silla. Las ventanas dicen qué llega a cada casa: dos azules con la antena de wifi y el cable, una que se apaga con la lucecita de un celular, una con la antena de la tele, una a oscuras. Al fondo, sobre los techos, la torre del Salvo y la franja de la rambla con el río.',
      nota: 'Recomiendo esta para la llegada: se reconoce el lugar (la torre del Salvo, la rambla, la bandera) y se entiende qué pasa (un niño con su laptop en la vereda de la escuela) sin leer nada. En el juego el niño con su laptop llega con el Plan Ceibal (2007), no en 1995. Licencias: el barrio es inventado; el Salvo y la rambla se acercan al barrio (están en el centro y la costa). La laptop se exagera un tercio para que se lea. Sin logotipos: la tapa es lisa.',
      motor: 'En el juego: así abre la época en el celular. Las ventanas son las del gesto (encendida, apagándose, apagada) y los rasgos de conexión son los iconos del modal hechos casa.' },
  ];
}
