/* ============================================================
   conwy/pueblo · fila 3 de la hoja: LOS EDIFICIOS DE LOS SEIS SABERES (docs/era12-plan.md, «Los seis saberes»)
   Seis piezas, cada una una función con { etapa } (1 humilde o recién adaptada, 2 en uso, 3 completa; cada etapa cambia la
   SILUETA, que es lo que se ve desde la cámara isométrica) y UN rasgo que la identifica desde arriba:
     escuela(K, {etapa})   el turno doble (saber 3) y la radio escolar (1): el campanil sin campana, el patio con rayuela, la
                           antena; 1 la compartida · 2 con el ala nueva y la antena · 3 con la barraca HORSA (1945)
     estacion(K, {etapa})  la evacuación (saber 2): el andén con su rótulo CONWAY y su marquesina; 1 el andén pelado ·
                           2 la mesa de las etiquetas y media marquesina · 3 marquesina entera, reloj, carretilla
     capilla(K, {etapa})   la capilla galesa («capel»): frontón alto con su lápida y ventanas de arco, sin torre ni adornos;
                           1 sola · 2 con la sacristía hecha aula · 3 con la sala de la escuela dominical y el pórtico
     granja(K, {etapa})    la granja de la ladera (saber 5, el Ejército Femenino de la Tierra): el huerto «Dig for Victory»;
                           1 la casa y los corderos · 2 granero y huerto · 3 tractor, trigal y parva
     correos(K, {etapa})   la oficina de correos con su buzón (las cartas) y, después, la del alojamiento con su mapa de casas;
                           1 el buzón · 2 el toldo del WVS · 3 el tablón del mapa y la cabina K6
     radio(K, {etapa})     la casa de la radio, el aula con el receptor (saber 1): el mástil alto con sus hilos y el aparato
                           grande bajo el alero; 1 un hilo entre dos postes · 2 el mástil · 3 el receptor y los bancos
   Más: FILA y opciones(K) para la hoja, y `barraca`, `receptor`, `mastil`, `cartel` por si otra fila los quiere.
   Todas miran a +z (el costado visible, +x), con la base en y = 0 y sin suelo (el suelo lo pone quien las compone).
   ESTIMADO (no verificado): las medidas; que la capilla se llame «Bethel» y no tenga fecha; el color del tractor (los Fordson
   de la guerra eran grises con ruedas naranjas); el mapa y el tablón del alojamiento; que el turno doble de Conwy ocupara una
   escuela con ala nueva; la barraca HORSA (la ley es de 1944 y las barracas son de 1945: lo firme es su forma, un salón largo
   y bajo de paneles prefabricados con ventanas corridas y una estufa con chimenea de hierro). Lo firme de lo real: la estación
   de Conwy (1848, de Francis Thompson, como el puente tubular) era de estilo Tudor decorado en dos lados del andén y se demolió
   tras su cierre (Coflein; Wikipedia, Conwy railway station); el rótulo en 1939 decía «Conway»; Plas Mawr (1576-85) es la casa
   isabelina encalada de los hastiales escalonados: es de la fila de las casas, aquí solo se cita. La estación aquí es una
   versión de piedra y pizarra con hastiales y chimeneas altas, no una copia.
   ============================================================ */
import * as THREE from 'three';
import {
  CW, pon, r2, O, h3, fundir, animarTodo, textura, propia, matM, cajaM, geoHastial, techoPizarra, chimenea, ventana, puerta, sacos,
  buzon, cabina, via, cinta, suelo, arbol, gente, maleta,
} from './comun.js';

export const FILA = {
  titulo: '3 · La escuela, la estación, la capilla y la granja', clase: 'ancha', propio: true,
  sub: 'los edificios de los seis saberes, cada uno con una silueta que cambia por etapas: la escuela compartida, la estación con su andén, la capilla galesa, la granja de la ladera, la oficina de correos y la casa de la radio',
};

/* ---------- piezas sueltas ---------- */
const mur = (K, w, h, d, tipo) => tipo === 'piedra' ? K.malla(cajaM(w, h, d, 'mamp'), matM(K, 'mamp'), O(0.003))
  : K.malla(K.caja(w, h, d), tipo === 'cal' ? CW.cal : tipo === 'crema' ? CW.crema : tipo, O(0.003));
const rot = (o, y) => { o.rotation.y = y; return o; };
const en = (g, o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; };

/* el bloque con techo de pizarra a dos aguas: cumbrera a lo largo de x, frente a +z, hastiales a ±x. ch: de qué lados lleva chimenea */
function bloque(K, { w, d, hm, H, muro = 'piedra', ch = [-1, 1], chAlto = 0.22 }) {
  const g = new THREE.Group(), enl = muro !== 'piedra', col = muro === 'cal' ? CW.cal : muro === 'crema' ? CW.crema : muro;
  pon(g, mur(K, w, hm, d, muro), 0, hm / 2, 0);
  const h = K.malla(geoHastial(w, d, H), enl ? col : matM(K, 'mamp'), O(0.003)); h.position.y = hm; g.add(h);
  pon(g, K.malla(K.caja(r2(w + 0.02), 0.05, r2(d + 0.02)), enl ? CW.calD : CW.piedraD, O(0.0015)), 0, 0.025, 0);
  const t = techoPizarra(K, w + 0.08, d + 0.1, H + 0.04); t.position.y = hm - 0.02; g.add(t);
  for (const s of ch) { const c = chimenea(K, { enlucida: enl, h: chAlto }); c.position.set(s * (w / 2 - 0.06), hm + H - 0.06, 0); g.add(c); }
  g.userData = { hm, H, w, d };
  return g;
}
/* una fila de ventanas en la fachada +z (n ventanas repartidas en el ancho w, sin las de `salta`) */
function ventanas(K, g, { w, n, y, z, h = 0.17, ancho = 0.13, salta = [], modo = 'dia', cinta: c = false, x0 = 0 }) {
  for (let i = 0; i < n; i++) {
    if (salta.includes(i)) continue;
    const v = ventana(K, { w: ancho, h, modo, cinta: c }); v.position.set(x0 - w / 2 + (i + 0.5) * w / n, y, z); g.add(v);
  }
}
/* la ventana de arco de la capilla (mira a +z) */
function arco(K, { w = 0.12, h = 0.3 } = {}) {
  const g = new THREE.Group(), r = w / 2;
  pon(g, K.malla(K.caja(w, h, 0.012), CW.vidrio, { sinTinta: true }), 0, 0, 0);
  const cab = K.malla(K.cilindro(r, r, 0.012, 14), CW.vidrio, { sinTinta: true }); cab.rotation.x = Math.PI / 2; cab.position.set(0, h / 2, 0); g.add(cab);
  const ar = K.malla(K.toro(r, 0.011, Math.PI, 0.5), CW.marco, O(0.001)); ar.position.set(0, h / 2, 0.006); g.add(ar);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.016, h, 0.02), CW.marco, O(0.001)), s * r, 0, 0.004);
  pon(g, K.malla(K.caja(0.012, h + r, 0.016), CW.marco, { sinTinta: true }), 0, r / 2, 0.006);
  pon(g, K.malla(K.caja(r2(w + 0.04), 0.02, 0.05), CW.piedraL, O(0.001)), 0, -h / 2 - 0.012, 0.016);
  return g;
}
/* un cartel con texto (mira a +z), en el estilo del rótulo de la estación del castillo */
export function cartel(K, texto, w = 0.5, h = 0.14, { bg = '#f2efe6', fg = '#2a2a2e', borde = '#7a2c2a', tam = 0.58 } = {}) {
  const tx = textura('pw-' + texto + bg + fg + borde + w + h, 256, Math.max(24, Math.round(256 * h / w)), (q, W, H) => {
    q.fillStyle = bg; q.fillRect(0, 0, W, H); q.strokeStyle = borde; q.lineWidth = Math.max(3, H * 0.07); q.strokeRect(2, 2, W - 4, H - 4);
    let f = Math.round(H * tam); q.font = `bold ${f}px Gill Sans, Futura, Avenir Next, sans-serif`;
    while (q.measureText(texto).width > W * 0.88 && f > 6) { f -= 1; q.font = `bold ${f}px Gill Sans, Futura, Avenir Next, sans-serif`; }
    q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(texto, W / 2, H / 2 + 1);
  });
  const lado = K.mat(bg), cara = K.matMapa(tx);
  const b = new THREE.Mesh(propia(new THREE.BoxGeometry(w, h, 0.03)), [lado, lado, lado, lado, cara, cara]); b.castShadow = true;
  return b;
}
/* un poste fino de hierro o de madera */
const poste = (K, g, x, z, h, color = CW.hierro, r = 0.018, y0 = 0) => pon(g, K.malla(K.cilindro(r, r * 1.2, h, 6), color, O(0.001)), x, y0 + h / 2, z);
/* el MÁSTIL de la antena: poste, travesaños con sus aisladores blancos (n) y los hilos que cuelgan de las puntas */
export function mastil(K, { h = 1.0, cruces = 1, ancho = 0.34 } = {}) {
  const g = new THREE.Group();
  poste(K, g, 0, 0, h, '#4b4136', 0.017);
  for (let i = 0; i < cruces; i++) {
    const y = h - 0.05 - i * 0.2, a = ancho * (1 - i * 0.25);
    pon(g, K.malla(K.caja(0.025, 0.025, r2(a)), '#4b4136', O(0.001)), 0, y, 0);
    for (const s of [-1, 1]) pon(g, K.malla(K.esfera(0.02, 0.4), '#f1eee4', { sinTinta: true }), 0, y - 0.03, s * a / 2);
  }
  pon(g, K.malla(K.esfera(0.03, 0.4), '#2f2f33', O(0.001)), 0, h + 0.02, 0);
  return g;
}
/* el RECEPTOR de madera con su dial en arco, la tela del altavoz y las perillas (mira a +z; s = escala) */
export function receptor(K, { s = 1 } = {}) {
  const g = new THREE.Group(), M = '#7a4f30', M2 = '#5d3b24';
  pon(g, K.malla(K.caja(0.24, 0.28, 0.12), M, O(0.003)), 0, 0.14, 0);
  const cuerpo = K.malla(K.cilindro(0.12, 0.12, 0.12, 14), M, O(0.003)); cuerpo.rotation.x = Math.PI / 2; cuerpo.position.set(0, 0.28, 0); g.add(cuerpo);
  const dial = K.malla(K.cilindro(0.07, 0.07, 0.01, 16), '#efe3bd', { sinTinta: true }); dial.rotation.x = Math.PI / 2; dial.position.set(0, 0.2, 0.062); g.add(dial);
  pon(g, K.malla(K.caja(0.1, 0.012, 0.012), '#a8402f', { sinTinta: true }), 0, 0.2, 0.069);
  pon(g, K.malla(K.caja(0.17, 0.09, 0.008), '#c9b892', { sinTinta: true }), 0, 0.07, 0.062);
  for (const x of [-0.07, 0.07]) { const p = K.malla(K.cilindro(0.017, 0.017, 0.02, 8), M2, O(0.001)); p.rotation.x = Math.PI / 2; p.position.set(x, 0.135, 0.068); g.add(p); }
  g.scale.setScalar(s);
  return g;
}
const banco = (K, L = 0.5, h = 0.16) => {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(L, 0.025, 0.1), '#8a6a48', O(0.001)), 0, h, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.025, h, 0.09), '#6e5238', { sinTinta: true }), s * (L / 2 - 0.04), h / 2, 0);
  return g;
};
const oveja = (K, semilla = 1) => {
  const g = new THREE.Group(), c = ['#f1eee4', '#e6e2d6', '#d9d5c8'][semilla % 3];
  const cu = K.malla(K.esfera(1, 0.5), c, O(0.002)); cu.scale.set(0.15, 0.1, 0.1); cu.position.y = 0.12; g.add(cu);
  pon(g, K.malla(K.esfera(0.05, 0.4), '#3a342e', O(0.001)), 0.15, 0.15, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) pon(g, K.malla(K.cilindro(0.01, 0.01, 0.07, 5), '#3a342e', { sinTinta: true }), sx * 0.08, 0.035, sz * 0.045);
  g.rotation.y = h3(semilla, 3) * 6.28; g.userData.vivo = true;
  return g;
};
/* un muro de piedra seca bajo (el que parte los campos de Gales) de a a b (en x, z) */
function muroSeco(K, g, [x0, z0], [x1, z1], h = 0.13, gr = 0.2) {
  const L = Math.hypot(x1 - x0, z1 - z0), m = K.malla(cajaM(r2(L), h, gr, 'mamp'), matM(K, 'mamp'), O(0.002));
  m.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.add(m);
}
const clamp = e => Math.max(1, Math.min(3, Math.round(e || 1)));

/* =========================================================
   LA ESCUELA DEL PUEBLO · turno doble y radio escolar
   ========================================================= */
/* la barraca HORSA (1945): salón largo y bajo de paneles prefabricados, ventanas corridas, techo casi plano y estufa de hierro */
export function barraca(K, { L = 1.7, d = 0.52 } = {}) {
  const g = new THREE.Group(), hm = 0.3;
  pon(g, K.malla(K.caja(L, hm, d), '#d9d3bd', O(0.003)), 0, hm / 2 + 0.04, 0);
  pon(g, K.malla(K.caja(r2(L + 0.02), 0.04, r2(d + 0.02)), '#9a9486', O(0.0015)), 0, 0.02, 0);
  const t = K.malla(K.caja(r2(L + 0.1), 0.035, r2(d + 0.1)), '#8a8f94', O(0.002)); t.rotation.z = 0.0; pon(g, t, 0, hm + 0.07, 0);
  pon(g, K.malla(K.caja(r2(L + 0.1), 0.035, 0.1), '#8a8f94', O(0.002)), 0, hm + 0.1, -d * 0.2).rotation.x = 0.0;
  const n = Math.round(L / 0.32);
  for (const sg of [1, -1]) for (let i = 0; i < n; i++) {
    const v = ventana(K, { w: 0.2, h: 0.12, alfeizar: false, marco: '#efe9d6' }); v.position.set(-L / 2 + (i + 0.5) * L / n, 0.2, sg * (d / 2 + 0.005)); v.rotation.y = sg > 0 ? 0 : Math.PI; g.add(v);
  }
  for (const s of [-1, 1]) { const v = ventana(K, { w: 0.14, h: 0.12, alfeizar: false, marco: '#efe9d6' }); v.position.set(s * (L / 2 + 0.005), 0.2, 0); v.rotation.y = s * Math.PI / 2; g.add(v); }
  const pu = puerta(K, { w: 0.12, h: 0.22, color: '#5d6c57', dintel: '#9a9486' }); pu.position.set(-L / 2 + 0.25, 0.04, d / 2 + 0.005); g.add(pu);
  pon(g, K.malla(K.cilindro(0.022, 0.022, 0.22, 7), CW.hierroD, O(0.001)), L / 2 - 0.3, hm + 0.26, 0.05);   // la chimenea de la estufa
  g.userData = { alto: 0.55 };
  return g;
}

function escuela0(K, { etapa = 2 } = {}) {
  etapa = clamp(etapa);
  const g = new THREE.Group(), W = etapa === 1 ? 1.5 : 2.0, hm = 0.55, H = 0.42;
  const b = bloque(K, { w: W, d: 0.8, hm, H, ch: etapa === 1 ? [1] : [-1, 1] }); g.add(b);
  ventanas(K, g, { w: W, n: Math.round(W / 0.4), y: 0.34, z: 0.4 + 0.006, h: 0.24, ancho: 0.15, salta: [Math.floor(Math.round(W / 0.4) / 2)], cinta: true });
  const pu = puerta(K, { color: CW.puertaRoja, w: 0.17, h: 0.3 }); pu.position.set(W / 2 - Math.floor(Math.round(W / 0.4) / 2 - 0.5) * W / Math.round(W / 0.4) - W / 2 + 0 * 0, 0, 0.4 + 0.005);
  pu.position.x = -W / 2 + (Math.floor(Math.round(W / 0.4) / 2) + 0.5) * W / Math.round(W / 0.4); g.add(pu);
  // el pórtico de la puerta y las dos entradas de antes (NIÑOS y NIÑAS), de piedra
  const pr = bloque(K, { w: 0.34, d: 0.2, hm: 0.36, H: 0.14, ch: [] }); en(g, pr, pu.position.x, 0, 0.5); pr.scale.set(1, 1, 1);
  // el campanil sin campana en el hastial de poniente: la columna de piedra y su caperuza de pizarra
  const cx = -W / 2 + 0.16;
  pon(g, K.malla(cajaM(0.16, 0.28, 0.16, 'mamp'), matM(K, 'mamp'), O(0.002)), cx, hm + H + 0.1, 0);
  pon(g, K.malla(K.caja(0.1, 0.1, 0.002), '#2b2b30', { sinTinta: true }), cx, hm + H + 0.2, 0.082);   // el arco vacío
  pon(g, K.malla(K.cono(0.14, 0.2, 4), CW.pizarra, O(0.002)), cx, hm + H + 0.34, 0).rotation.y = Math.PI / 4;
  pon(g, K.malla(K.esfera(0.02, 0.4), '#c9a54a', { sinTinta: true }), cx, hm + H + 0.46, 0);
  // el patio con su rayuela, delante, cercado con un murito
  const xp = etapa === 1 ? -0.1 : 0.0;
  pon(g, K.malla(K.caja(r2(W - 0.2), 0.012, 0.8), CW.grava, { sinTinta: true, sombra: false }), xp, 0.006, 1.0);
  const ray = [[0, 0], [0, 1], [-0.5, 2], [0.5, 2], [0, 3], [0, 4], [-0.5, 5], [0.5, 5]];     // la rayuela
  ray.forEach(([dx, dz], i) => pon(g, K.malla(K.caja(0.1, 0.004, 0.1), '#f4f1e8', { sinTinta: true, sombra: false }), xp + 0.0 + dx * 0.12 + (etapa === 1 ? 0.2 : 0.4), 0.014, 0.65 + dz * 0.11));
  muroSeco(K, g, [xp - (W - 0.2) / 2, 1.4], [xp + (W - 0.2) / 2, 1.4], 0.12, 0.1);
  if (etapa >= 2) {
    // el ala nueva del turno doble, a levante, hacia el frente; la antena de la radio sobre la cumbrera
    const ala = bloque(K, { w: 1.1, d: 0.7, hm: 0.5, H: 0.34, ch: [-1] }); en(g, ala, W / 2 + 0.05 - 0.35 + 0.0, 0, 0.4 + 0.5 - 0.0 + 0.0, -Math.PI / 2);
    ala.position.set(W / 2 - 0.35, 0, 0.9);
    for (const z of [0.55, 0.9, 1.25]) { const v = ventana(K, { w: 0.14, h: 0.22, cinta: true }); v.position.set(W / 2 - 0.35 + 0.35 + 0.006, 0.34, z); v.rotation.y = Math.PI / 2; g.add(v); }
    const m = mastil(K, { h: 0.95, cruces: 1, ancho: 0.4 }); en(g, m, W / 2 - 0.55, hm + H * 0.92, 0, Math.PI / 2);
    const top = hm + H * 0.92 + 0.9;
    for (const s of [-1, 1]) g.add(cinta(K, [W / 2 - 0.55 + 0.0, top, 0], [W / 2 - 0.55 + 0.0, top, 0], 0.006, '#2f2f33', { sinTinta: true }));
    g.add(cinta(K, [W / 2 - 0.55, top - 0.03, -0.2], [cx, hm + H + 0.3, 0], 0.006, '#2f2f33', { sinTinta: true }));
    g.add(cinta(K, [W / 2 - 0.55, top - 0.03, 0.2], [W / 2 - 0.15, hm + 0.2, 0.7], 0.006, '#2f2f33', { sinTinta: true }));
  }
  if (etapa >= 3) {
    const bz = barraca(K, { L: 1.6, d: 0.5 }); en(g, bz, -W / 2 - 0.55, 0, 0.8, Math.PI / 2);
  }
  g.userData = { alto: hm + H + 0.5, w: W, d: 0.8 };
  return g;
}

/* =========================================================
   LA ESTACIÓN · la evacuación
   ========================================================= */
function estacion0(K, { etapa = 2 } = {}) {
  etapa = clamp(etapa);
  const g = new THREE.Group(), L = 3.6, hP = 0.12;
  // el andén de piedra con su borde blanco (el oscurecimiento) y la vía delante
  pon(g, K.malla(cajaM(L, hP, 0.85, 'piedra'), matM(K, 'piedra'), O(0.003)), 0, hP / 2, 0.42);
  pon(g, K.malla(K.caja(r2(L), 0.012, 0.8), CW.grava, { sinTinta: true }), 0, hP + 0.006, 0.42);
  pon(g, K.malla(K.caja(r2(L), 0.014, 0.06), '#f4f1e8', { sinTinta: true }), 0, hP + 0.007, 0.82);
  en(g, via(K, L, { ancho: 0.62 }), 0, 0, 1.4);
  // el edificio: dos cuerpos con hastiales de piedra y chimeneas altas (el aire Tudor decorado de la estación de 1848, sin copiarla)
  const E = new THREE.Group(); E.position.set(-0.5, hP, -0.35); g.add(E);
  const cuerpo = bloque(K, { w: 2.0, d: 0.7, hm: 0.5, H: 0.3, ch: [-1], chAlto: 0.34 }); E.add(cuerpo);
  const cruz = bloque(K, { w: 0.8, d: 0.6, hm: 0.5, H: 0.42, ch: [], muro: 'piedra' }); en(E, cruz, 0.45, 0, 0.12, -Math.PI / 2);
  for (const x of [-0.7, -0.3]) { const v = ventana(K, { h: 0.2 }); v.position.set(x, 0.3, 0.356); E.add(v); }
  const pu = puerta(K, { color: CW.puertaRoja, w: 0.17, h: 0.3 }); pu.position.set(0.45, 0, 0.425 + 0.0); E.add(pu);
  pon(E, K.malla(K.caja(0.5, 0.012, 0.05), '#2a2a2e', { sinTinta: true }), 0.45, 0.4, 0.43);
  const v2 = ventana(K, { w: 0.16, h: 0.18 }); v2.position.set(0.45, 0.58, 0.425); E.add(v2);
  for (const x of [0.12, 0.78]) { const v = ventana(K, { w: 0.12, h: 0.2 }); v.position.set(x, 0.3, 0.42); E.add(v); }
  if (etapa >= 2) { const s = sacos(K, { w: 0.4 }); s.position.set(0.95, 0, 0.5); E.add(s); }
  // el rótulo CONWAY sobre dos postes, en el borde del andén
  const R = new THREE.Group(); R.position.set(etapa === 3 ? 1.5 : 1.15, hP, 0.62); g.add(R);
  for (const s of [-1, 1]) poste(K, R, s * 0.46, 0, 0.62, '#3a3a3e', 0.02);
  en(R, cartel(K, 'CONWAY', 1.0, 0.26), 0, 0.68, 0);
  // los faroles apagados
  for (const x of [-1.5, 0.4, 1.7]) { const f = new THREE.Group(); f.position.set(x, hP, 0.76); g.add(f); poste(K, f, 0, 0, 0.8, '#2f4a3a', 0.02); pon(f, K.malla(K.cilindro(0.05, 0.04, 0.1, 6), '#2f4a3a', O(0.001)), 0, 0.85, 0); }
  // el banco y los bultos del andén
  en(g, banco(K, 0.6), -1.55, hP, 0.5);
  if (etapa >= 2) {
    // la mesa de las etiquetas: el mantel, los cartones con su cordel y el cartel
    const M = new THREE.Group(); M.position.set(0.1, hP, 0.5); g.add(M);
    pon(M, K.malla(K.caja(0.6, 0.03, 0.28), '#efeadf', O(0.0015)), 0, 0.3, 0);
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(M, K.malla(K.caja(0.025, 0.3, 0.025), '#6e5a44', { sinTinta: true }), sx * 0.27, 0.15, sz * 0.11);
    for (let i = 0; i < 6; i++) pon(M, K.malla(K.caja(0.08, 0.008, 0.06), CW.carton, { sinTinta: true }), -0.22 + i * 0.08, 0.322, (i % 2) * 0.07 - 0.04);
    en(M, cartel(K, 'EVACUEES', 0.46, 0.1, { bg: '#e8dcb8', borde: '#3d3f48' }), 0, 0.46, -0.16).rotation.x = -0.2;
  }
  // la marquesina: media (2) o casi entera (3); techo bajo sobre postes de hierro, en la franja del frente del andén (no tapa el edificio)
  if (etapa >= 2) {
    const Lm = etapa === 2 ? 1.5 : 2.9, xm = etapa === 2 ? -0.9 : -0.3;
    const Mq = new THREE.Group(); Mq.position.set(xm, hP, 0); g.add(Mq);
    const cub = K.malla(K.caja(r2(Lm), 0.035, 0.6), CW.pizarraD, O(0.002)); cub.position.set(0, 0.76, 0.58); cub.rotation.x = 0.1; Mq.add(cub);
    pon(Mq, K.malla(K.caja(r2(Lm), 0.08, 0.025), CW.crema, O(0.0015)), 0, 0.72, 0.88);        // el faldón
    const n = Math.round(Lm / 0.55) + 1;
    for (let i = 0; i < n; i++) { const x = -Lm / 2 + 0.05 + i * (Lm - 0.1) / (n - 1); poste(K, Mq, x, 0.82, 0.74, '#2f4a3a', 0.022); poste(K, Mq, x, 0.32, 0.8, '#2f4a3a', 0.018); }
  }
  if (etapa >= 3) {
    // el reloj del hastial y la carretilla con maletas
    const rel = new THREE.Group(); rel.position.set(-0.5 + 0.45, hP + 0.5 + 0.3, -0.35 + 0.12 + 0.3 + 0.04); g.add(rel);
    const cara = K.malla(K.cilindro(0.075, 0.075, 0.012, 16), '#f4f1e8', O(0.0012)); cara.rotation.x = Math.PI / 2; rel.add(cara);
    pon(rel, K.malla(K.caja(0.008, 0.055, 0.004), '#222', { sinTinta: true }), 0, 0.02, 0.009);
    const mn = K.malla(K.caja(0.008, 0.04, 0.004), '#222', { sinTinta: true }); mn.position.set(0.016, 0, 0.011); mn.rotation.z = -1.1; rel.add(mn);
    const C = new THREE.Group(); C.position.set(-0.9, hP, 0.5); g.add(C);
    pon(C, K.malla(K.caja(0.4, 0.025, 0.2), '#7a5a3c', O(0.001)), 0, 0.12, 0);
    for (const s of [-1, 1]) { const r = K.malla(K.cilindro(0.06, 0.06, 0.02, 10), CW.hierroD, O(0.001)); r.rotation.x = Math.PI / 2; r.position.set(s * 0.12, 0.06, 0.11); C.add(r); }
    pon(C, K.malla(K.caja(0.03, 0.2, 0.2), '#7a5a3c', O(0.001)), -0.2, 0.2, 0);
    [[-0.08, 0], [0.08, 0.02]].forEach(([x, z], i) => { const m = maleta(K, { color: i ? CW.maletaL : CW.maleta }); m.scale.setScalar(0.7); m.position.set(x, 0.25, z); C.add(m); });
    // el segundo letrero: la flecha hacia la sala del pueblo
    en(g, cartel(K, 'HALL  >', 0.4, 0.1, { bg: '#ece8dc', borde: '#3f5e4a' }), -1.55 + 0.9, hP + 0.3, 0.2, 0);
  }
  g.userData = { alto: 1.0, w: L, d: 1.6 };
  return g;
}

/* =========================================================
   LA CAPILLA GALESA · la sacristía como aula, la escuela dominical
   ========================================================= */
function capilla0(K, { etapa = 2 } = {}) {
  etapa = clamp(etapa);
  const g = new THREE.Group(), prof = 1.5, ancho = 0.95, hm = 0.62, H = 0.58;
  // el cuerpo: el frontón mira a +z, sobrio, alto y de piedra, sin torre
  const C = bloque(K, { w: prof, d: ancho, hm, H, ch: [-1] }); en(g, C, 0, 0, 0, -Math.PI / 2);
  const zf = prof / 2;
  // el frontón: la puerta de arco entre dos ventanas altas de arco, y la lápida
  const pu = puerta(K, { color: CW.puertaNegra, w: 0.2, h: 0.34 }); pu.position.set(0, 0, zf + 0.005); g.add(pu);
  for (const s of [-1, 1]) en(g, arco(K, { w: 0.14, h: 0.34 }), s * 0.28, 0.44, zf + 0.006);
  en(g, cartel(K, 'BETHEL', 0.34, 0.1, { bg: '#d9d3c4', fg: '#3a3a3e', borde: '#6c6860' }), 0, hm + 0.1, zf + 0.012);
  const ox = new THREE.Group(); g.add(ox);
  const arcoV = pon(g, K.malla(K.caja(0.08, 0.08, 0.012), CW.piedraD, O(0.001)), 0, hm + 0.3, zf + 0.008);
  // las ventanas de arco de los costados (+x y -x)
  for (const s of [-1, 1]) for (const z of [-0.45, 0, 0.45]) { const a = arco(K, { w: 0.13, h: 0.34 }); a.position.set(s * (ancho / 2 + 0.006), 0.4, z - 0.1); a.rotation.y = s * Math.PI / 2; g.add(a); }
  // el murito del patio con sus portones de hierro y los pilares
  const zp = zf + 0.38;
  muroSeco(K, g, [-ancho / 2 - 0.15, zp], [-0.22, zp], 0.1, 0.08); muroSeco(K, g, [0.22, zp], [ancho / 2 + 0.15, zp], 0.1, 0.08);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.08, 0.2, 0.08), CW.piedraL, O(0.0015)), s * 0.22, 0.1, zp);
  for (let i = 0; i < 5; i++) pon(g, K.malla(K.caja(0.012, 0.14, 0.012), CW.hierroD, { sinTinta: true }), -0.12 + i * 0.06, 0.1, zp);
  // el sendero
  pon(g, K.malla(K.caja(0.22, 0.01, 0.4), CW.grava, { sinTinta: true, sombra: false }), 0, 0.005, zf + 0.18);
  if (etapa === 2) {
    // la sacristía, un cuarto bajo a un costado, con su chimenea: el aula del turno doble
    const S = bloque(K, { w: 0.8, d: 0.55, hm: 0.4, H: 0.2, ch: [] });
    en(g, S, ancho / 2 + 0.27, 0, -0.38, -Math.PI / 2);
    const c = chimenea(K, { h: 0.3 }); c.position.set(ancho / 2 + 0.27, 0.4 + 0.2 - 0.04, -0.05 - 0.38 + 0.1); g.add(c);
    const v = ventana(K, { w: 0.13, h: 0.18 }); v.position.set(ancho / 2 + 0.27 + 0.0, 0.26, -0.38 + 0.4 + 0.006); g.add(v);
    en(g, (() => { const q = ventana(K, { w: 0.13, h: 0.18 }); return q; })(), ancho / 2 + 0.27 + 0.275 + 0.006, 0.26, -0.38 + 0.05, Math.PI / 2);
  }
  if (etapa >= 3) {
    // la sala de la escuela dominical: un salón largo y bajo a un costado, con su puerta y sus ventanas; y un pórtico en el frontón
    const S = bloque(K, { w: 1.3, d: 0.62, hm: 0.42, H: 0.24, ch: [] });
    en(g, S, ancho / 2 + 0.31, 0, -0.1, -Math.PI / 2);
    for (const z of [-0.45, -0.1, 0.25]) { const v = ventana(K, { w: 0.14, h: 0.2 }); v.position.set(ancho / 2 + 0.31 + 0.31 + 0.006, 0.26, z); v.rotation.y = Math.PI / 2; g.add(v); }
    const v0 = ventana(K, { w: 0.14, h: 0.2 }); v0.position.set(ancho / 2 + 0.31, 0.26, -0.1 + 0.65 + 0.006); g.add(v0);
    const c = chimenea(K, { h: 0.3 }); c.position.set(ancho / 2 + 0.31, 0.42 + 0.24 - 0.04, -0.1 - 0.5); g.add(c);
    const po = bloque(K, { w: 0.34, d: 0.34, hm: 0.3, H: 0.18, ch: [] }); en(g, po, 0, 0, zf + 0.15, -Math.PI / 2);
    pon(g, K.malla(K.caja(0.15, 0.24, 0.02), CW.puertaNegra, O(0.001)), 0, 0.12, zf + 0.33);
    pon(g, K.malla(K.caja(0.2, 0.012, 0.35), CW.piedraD, { sinTinta: true, sombra: false }), 0, 0.006, zf + 0.4);
  }
  g.userData = { alto: hm + H + 0.15, w: ancho, d: prof };
  return g;
}

/* =========================================================
   LA GRANJA DE LA LADERA · el huerto «Dig for Victory» y el tractor
   ========================================================= */
function tractor(K) {
  const g = new THREE.Group(), GR = '#7d8790', NA = '#c9742e';
  pon(g, K.malla(K.caja(0.34, 0.12, 0.16), GR, O(0.002)), 0.0, 0.2, 0);
  pon(g, K.malla(K.caja(0.2, 0.12, 0.17), GR, O(0.002)), 0.2, 0.22, 0);
  pon(g, K.malla(K.caja(0.2, 0.02, 0.17), CW.hierroD, O(0.001)), 0.2, 0.29, 0);
  pon(g, K.malla(K.cilindro(0.012, 0.012, 0.14, 6), CW.hierroD, O(0.001)), 0.26, 0.37, 0);
  pon(g, K.malla(K.caja(0.1, 0.02, 0.1), CW.hierroD, O(0.001)), -0.1, 0.34, 0);
  pon(g, K.malla(K.caja(0.02, 0.1, 0.02), CW.hierroD, O(0.001)), -0.12, 0.28, 0);
  for (const s of [-1, 1]) {
    const R = K.malla(K.cilindro(0.12, 0.12, 0.05, 14), NA, O(0.002)); R.rotation.x = Math.PI / 2; R.position.set(-0.08, 0.12, s * 0.12); g.add(R);
    const r = K.malla(K.cilindro(0.06, 0.06, 0.04, 10), NA, O(0.002)); r.rotation.x = Math.PI / 2; r.position.set(0.26, 0.06, s * 0.1); g.add(r);
  }
  g.userData.vivo = false;
  return g;
}
const texMapa = () => textura('pw-mapa', 128, 96, (q, w, h) => {
  q.fillStyle = '#efe6cc'; q.fillRect(0, 0, w, h); q.strokeStyle = '#8a7a5a'; q.lineWidth = 2; q.strokeRect(2, 2, w - 4, h - 4);
  q.strokeStyle = '#a9b8a0'; q.lineWidth = 3; q.beginPath(); q.moveTo(0, h * 0.3); q.bezierCurveTo(w * 0.3, h * 0.1, w * 0.6, h * 0.6, w, h * 0.5); q.stroke();
  q.strokeStyle = '#8a7a5a'; q.lineWidth = 1.5; for (const y of [0.55, 0.78]) { q.beginPath(); q.moveTo(8, h * y); q.lineTo(w - 8, h * (y - 0.1)); q.stroke(); }
  [[20, 36], [38, 62], [58, 28], [74, 58], [92, 40], [104, 70], [48, 80], [86, 22]].forEach(([x, y], i) => { q.fillStyle = i % 3 ? '#c22a2e' : '#3f7a4a'; q.beginPath(); q.arc(x, y, 4, 0, 6.3); q.fill(); });
});

function granja0(K, { etapa = 2 } = {}) {
  etapa = clamp(etapa);
  const g = new THREE.Group();
  // la casa encalada
  const casa = bloque(K, { w: 1.15, d: 0.58, hm: 0.46, H: 0.3, muro: 'cal', ch: [-1, 1] }); en(g, casa, -0.5, 0, 0);
  ventanas(K, g, { w: 1.15, n: 3, y: 0.28, z: 0.29 + 0.006, salta: [1], x0: -0.5 });
  const pu = puerta(K, { color: CW.puertaAzul }); pu.position.set(-0.5, 0, 0.29 + 0.005); g.add(pu);
  for (const x of [-0.82, -0.18]) { const v = ventana(K, { w: 0.1, h: 0.13 }); v.position.set(x, 0.56 - 0.04, 0.29 + 0.006); g.add(v); }
  // la era con sus murillos y los corderos
  muroSeco(K, g, [-1.3, 0.95], [1.3, 0.95], 0.12, 0.2); muroSeco(K, g, [-1.3, 0.95], [-1.3, -0.4], 0.12, 0.2);
  [[-0.7, 0.55], [-0.35, 0.7], [-1.0, 0.7]].forEach(([x, z], i) => { const o = oveja(K, i + 1); o.position.set(x, 0, z); g.add(o); });
  if (etapa >= 2) {
    // el granero de piedra con su puerta grande y sus ventilaciones
    const gr = bloque(K, { w: 1.2, d: 0.74, hm: 0.5, H: 0.4, ch: [] }); en(g, gr, 0.95, 0, -0.35, 0);
    pon(g, K.malla(K.caja(0.34, 0.4, 0.02), '#6e5238', O(0.002)), 0.95, 0.2, -0.35 + 0.37 + 0.005);
    pon(g, K.malla(K.caja(0.02, 0.4, 0.024), '#4f3a28', { sinTinta: true }), 0.95, 0.2, -0.35 + 0.37 + 0.015);
    for (const x of [-0.35, 0.35]) for (let k = 0; k < 3; k++) pon(g, K.malla(K.caja(0.012, 0.08, 0.01), '#2b2b30', { sinTinta: true }), 0.95 + x + (k - 1) * 0.04, 0.36, -0.35 + 0.37 + 0.005);
    // el huerto «Dig for Victory»: los surcos de tierra, las matas y el letrero
    const HU = new THREE.Group(); HU.position.set(0.55, 0, 0.75); g.add(HU);
    pon(HU, K.malla(K.caja(1.3, 0.025, 0.55), CW.tierraD, { sinTinta: true, sombra: false }), 0, 0.012, 0);
    const surcos = etapa === 2 ? 4 : 6;
    for (let i = 0; i < surcos; i++) {
      const z = -0.22 + i * (0.44 / (surcos - 1));
      pon(HU, K.malla(K.caja(1.2, 0.04, 0.045), CW.tierra, O(0.0012)), 0, 0.045, z);
      for (let j = 0; j < 10; j++) pon(HU, K.malla(K.esfera(0.028 + h3(i, j) * 0.012, 0.4), i % 2 ? CW.robleL : '#6f9f47', O(0.001)), -0.52 + j * 0.115, 0.085, z);
    }
    for (const s of [-1, 1]) poste(K, HU, s * 0.4, 0.33, 0.28, '#6e5a44', 0.016);
    en(HU, cartel(K, 'DIG FOR VICTORY', 0.9, 0.15, { bg: '#f2efe6', borde: '#3f6a3a', fg: '#3f6a3a', tam: 0.62 }), 0, 0.3, 0.33);
  }
  if (etapa >= 3) {
    // el trigal, la parva y el tractor del Ejército Femenino de la Tierra
    const T = new THREE.Group(); T.position.set(-0.9, 0, -0.85); g.add(T);
    pon(T, K.malla(K.caja(1.1, 0.02, 0.6), '#d8bc62', { sinTinta: true, sombra: false }), 0, 0.01, 0);
    for (let i = 0; i < 7; i++) pon(T, K.malla(K.caja(1.05, 0.14, 0.05), i % 2 ? '#d9b84d' : '#c9a63e', O(0.001)), 0, 0.09, -0.27 + i * 0.09);
    const P = new THREE.Group(); P.position.set(1.5, 0, 0.5); g.add(P);
    pon(P, K.malla(K.cilindro(0.2, 0.22, 0.24, 10), '#d3b45a', O(0.002)), 0, 0.12, 0);
    pon(P, K.malla(K.cono(0.23, 0.22, 10), '#c9a53e', O(0.002)), 0, 0.35, 0);
    en(g, tractor(K), 0.2, 0.0, 1.3, 0.0);
    
  }
  g.userData = { alto: 0.9, w: 2.6, d: 1.9 };
  return g;
}

/* =========================================================
   LA OFICINA DE CORREOS · las cartas y el alojamiento
   ========================================================= */
function correos0(K, { etapa = 2 } = {}) {
  etapa = clamp(etapa);
  const g = new THREE.Group();
  const c = bloque(K, { w: 1.2, d: 0.6, hm: 0.52, H: 0.32, muro: 'crema', ch: [-1, 1] }); g.add(c);
  // el escaparate, la puerta y el rótulo sobre ella
  const v = ventana(K, { w: 0.34, h: 0.2, modo: 'dia', cinta: true }); v.position.set(-0.28, 0.27, 0.306); g.add(v);
  const pu = puerta(K, { color: CW.puertaRoja }); pu.position.set(0.12, 0, 0.305); g.add(pu);
  en(g, cartel(K, 'POST OFFICE', 0.62, 0.11, { bg: '#c22a2e', fg: '#f4f1e8', borde: '#99201f', tam: 0.6 }), -0.02, 0.47, 0.32);
  for (const x of [-0.4, 0.4]) { const w = ventana(K, { w: 0.12, h: 0.14 }); w.position.set(x + (x > 0 ? 0.1 : 0), 0.7, 0.306); }
  { const w = ventana(K, { w: 0.13, h: 0.15, cinta: true }); w.position.set(0.4, 0.27, 0.306); g.add(w); }
  const bz = buzon(K); en(g, bz, 0.78, 0, 0.52); bz.scale.setScalar(1.2);
  if (etapa >= 2) {
    // el toldo a rayas del WVS junto al correo: la oficina del alojamiento
    const A = new THREE.Group(); A.position.set(-1.0, 0, 0.0); g.add(A);
    const casita = bloque(K, { w: 0.8, d: 0.5, hm: 0.4, H: 0.22, muro: 'cal', ch: [1] }); A.add(casita);
    for (let i = 0; i < 8; i++) { const r = K.malla(K.caja(0.1, 0.014, 0.4), i % 2 ? CW.verdeWvs : '#efeadf', O(0.001)); r.position.set(-0.38 + i * 0.108, 0.42, 0.45); r.rotation.x = 0.35; A.add(r); }
    for (const s of [-1, 1]) poste(K, A, s * 0.38, 0.62, 0.38, CW.hierroL, 0.014);
    const w = ventana(K, { w: 0.2, h: 0.16 }); w.position.set(-0.15, 0.26, 0.256); A.add(w);
    en(A, cartel(K, 'W.V.S.', 0.3, 0.09, { bg: CW.verdeWvs, fg: '#f4f1e8', borde: CW.burdeo }), 0.2, 0.34, 0.265);
  }
  if (etapa >= 3) {
    // el tablón con el mapa de casas y sus alfileres, la cabina K6 y la bicicleta
    const T = new THREE.Group(); T.position.set(-0.55, 0, 1.0); g.add(T);
    for (const s of [-1, 1]) poste(K, T, s * 0.28, 0, 0.5, '#6e5a44', 0.016);
    const m = new THREE.Mesh(propia(new THREE.BoxGeometry(0.62, 0.42, 0.025)), [K.mat('#6e5a44'), K.mat('#6e5a44'), K.mat('#6e5a44'), K.mat('#6e5a44'), K.matMapa(texMapa()), K.mat('#6e5a44')]); m.position.set(0, 0.5, 0.0); m.castShadow = true; T.add(m);
    en(g, cabina(K), 1.18, 0, 0.3, 0.2);
    const B = new THREE.Group(); B.position.set(0.95, 0, 1.0); g.add(B);
    for (const s of [-1, 1]) { const r = K.malla(K.toro(0.1, 0.012, Math.PI * 2, 0.6), CW.hierroD, O(0.001)); r.position.set(s * 0.17, 0.11, 0); B.add(r); }
    pon(B, K.malla(K.caja(0.34, 0.015, 0.012), '#3a4a5a', O(0.001)), 0, 0.17, 0);
    pon(B, K.malla(K.caja(0.1, 0.06, 0.1), '#6e5238', O(0.001)), 0.15, 0.27, 0);
  }
  g.userData = { alto: 0.9, w: 1.2, d: 0.6 };
  return g;
}

/* =========================================================
   LA CASA DE LA RADIO · el aula con el receptor
   ========================================================= */
function radio0(K, { etapa = 2 } = {}) {
  etapa = clamp(etapa);
  const g = new THREE.Group(), hm = 0.48, H = 0.3, W = 1.1;
  const b = bloque(K, { w: W, d: 0.6, hm, H, ch: [1], muro: 'piedra' }); g.add(b);
  ventanas(K, g, { w: W, n: 3, y: 0.28, z: 0.306, salta: [1], h: 0.2, ancho: 0.16, cinta: true });
  const pu = puerta(K, { color: CW.puertaVerde }); pu.position.set(0, 0, 0.305); g.add(pu);
  const alto = etapa === 1 ? 0.6 : etapa === 2 ? 1.1 : 1.5;
  // el mástil: sobre el hastial de poniente y otro poste en el huerto; entre los dos, el hilo de la antena
  const m = mastil(K, { h: alto, cruces: etapa, ancho: 0.34 }); en(g, m, -W / 2 + 0.1, hm + H * 0.55, 0, Math.PI / 2);
  const cima = hm + H * 0.55 + alto - 0.05, px = 0.95, pz = 0.7, ph = 0.55;
  const p2 = new THREE.Group(); p2.position.set(px, 0, pz); g.add(p2); poste(K, p2, 0, 0, ph, '#4b4136', 0.016);
  g.add(cinta(K, [-W / 2 + 0.1, cima, 0.0], [px, ph, pz], 0.006, '#2f2f33', { sinTinta: true }));
  g.add(cinta(K, [-W / 2 + 0.1, cima, 0.0], [-W / 2 + 0.1, hm + H * 0.55, 0.3], 0.006, '#2f2f33', { sinTinta: true }));
  if (etapa >= 2) {
    g.add(cinta(K, [-W / 2 + 0.1, cima, 0.17], [-W / 2 - 0.2, 0.05, 0.9], 0.006, '#2f2f33', { sinTinta: true }));
    g.add(cinta(K, [-W / 2 + 0.1, cima, -0.17], [-W / 2 - 0.2, 0.05, -0.5], 0.006, '#2f2f33', { sinTinta: true }));
  }
  if (etapa >= 3) {
    // el aparato grande a la sombra del alero, sobre su mesa, y los bancos de los niños que escuchan
    const T = new THREE.Group(); T.position.set(0.55, 0, 0.62); g.add(T);
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(T, K.malla(K.caja(0.03, 0.2, 0.03), '#6e5a44', { sinTinta: true }), sx * 0.2, 0.1, sz * 0.12);
    pon(T, K.malla(K.caja(0.5, 0.03, 0.3), '#efeadf', O(0.0015)), 0, 0.215, 0);
    en(T, receptor(K, { s: 1.7 }), 0, 0.23, 0);
    for (const dz of [0.5, 0.75]) en(g, banco(K, 0.7), 0.4, 0, 0.62 + dz);
    en(g, banco(K, 0.7), -0.4, 0, 1.0);
    en(g, cartel(K, 'LISTEN', 0.34, 0.09, { bg: '#f2efe6', borde: '#8a3a32' }), -0.35, 0.55, 0.32).rotation.x = 0;
  }
  g.userData = { alto: hm + H + alto, w: W, d: 0.6 };
  return g;
}

/* LA ESCALA: las piezas se modelaron a 1 baldosa ≈ un metro grueso y junto a una persona (1,0) quedaban enanas; todas salen ×1,4 */
export const ESCALA = 1.4;
const grande = f => (K, o) => { const g = f(K, o), u = g.userData, s = new THREE.Group(); s.add(g); g.scale.setScalar(ESCALA); s.userData = { ...u, alto: (u.alto || 1) * ESCALA, w: (u.w || 1) * ESCALA, d: (u.d || 1) * ESCALA }; return s; };
export const escuela = grande(escuela0), estacion = grande(estacion0), capilla = grande(capilla0), granja = grande(granja0), correos = grande(correos0), radio = grande(radio0);

/* ---------- las tres tarjetas ---------- */
const PIEZAS = { escuela, estacion, capilla, granja, correos, radio };
/* la loseta justa de cada pieza (w, d y el desplazamiento del centro respecto del origen de la pieza) */
const LOSA = { escuela: [4.4, 3.4, -0.4, 0.6], estacion: [4.2, 3.1, 0, 0.45], capilla: [3.0, 3.2, 0.3, 0.35], granja: [3.5, 3.3, 0.1, 0.2], correos: [3.4, 2.6, 0, 0.5], radio: [3.0, 2.9, 0.1, 0.6] };
/* una composición en escalera sobre la diagonal que la cámara ve horizontal: cada pieza con su loseta, rozando la anterior por la esquina.
   items: [nombre, etapa, gente: [[tipo, dx, dz, giro, pose, y, semilla]], árboles: [[tipo, dx, dz, escala]]] */
function compone(K, items, { semilla = 1, rejilla = false } = {}) {
  const g = new THREE.Group(), est = new THREE.Group(), vivos = new THREE.Group(), S = ESCALA;
  let cx = 0, cz = 0, prev = null, ini = null;
  items.forEach(([f, etapa, gentes = [], arboles = []], n) => {
    const [w0, d0, ox, oz] = LOSA[f], w = w0 * S, d = d0 * S;
    if (rejilla) { if (n === 0) { cx = 0; cz = 0; ini = [w, d]; } else if (n === 1) { cx = (ini[0] + w) / 2; cz = 0; } else { cx = 0; cz = (ini[1] + d) / 2; } }
    else if (prev) { cx += (prev[0] + w) / 2; cz -= (prev[1] + d) / 2; }
    prev = [w, d];
    const px = cx - ox * S, pz = cz - oz * S;
    est.add(suelo(K, r2(w), r2(d), cx, cz, { semilla: semilla + n, matas: 0.3, libre: (x, z) => Math.abs(x - px) > 1.8 || Math.abs(z - pz) > 1.3 }));
    en(est, PIEZAS[f](K, { etapa }), px, 0, pz);
    for (const [t, x, z, e] of arboles) en(est, arbol(K, t, e, x * 7 + z * 3 + n), px + x * S, 0, pz + z * S);
    for (const [t, x, z, r, pose, y = 0, semi = 0] of gentes) { const p = gente(K, px + x * S, pz + z * S, r, { tipo: t, semilla: semi, pose }); p.position.y = y * S; vivos.add(p); }
  });
  fundir(K, est, 0.005); g.add(est, vivos);
  return g;
}
const tri = o => { let n = 0; o.traverse(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
const kt = n => Math.round(n / 1000) + ' k';

export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const E = 'evacuado', EA = 'evacuada';
  // A: escuela, estación y capilla en su etapa final
  const gA = compone(K, [
    ['escuela', 3, [[E, 1.0, 1.6, 0.5, 'quieto', 0, 11], [EA, 0.6, 1.7, 2.5, 'quieto', 0, 12], ['maestra', -1.4, 1.4, 0.6, 'quieto', 0, 14]], [['roble', -2.1, -0.4, 0.8]]],
    ['estacion', 3, [[E, -1.3, 0.55, 0.6, 'quieto', 0.12, 21], [EA, -1.0, 0.6, 2.7, 'quieto', 0.12, 22], ['wvs', -1.65, 0.62, 3.2, 'quieto', 0.12, 24], ['jefe', 1.2, 0.45, 0.8, 'quieto', 0.12, 25]], [['pino', 1.9, -0.5, 0.9]]],
    ['capilla', 3, [['maestro', -0.9, 1.8, 0.2, 'quieto', 0, 31], [EA, -0.65, 1.8, 0.4, 'quieto', 0, 32]], [['roble', -1.0, -0.6, 0.8]]],
  ], { semilla: 4, rejilla: true });
  // B: la granja, la oficina de correos y la casa de la radio
  const gB = compone(K, [
    ['granja', 3, [['granjera', -0.9, 1.35, 0.4, 'quieto', 0, 41], ['granjero', -1.3, 1.25, 0.9, 'quieto', 0, 42]], [['roble', -1.5, 0.3, 0.8]]],
    ['correos', 3, [['wvs', -1.2, 1.25, 0.3, 'quieto', 0, 43], [EA, 1.0, 1.35, 2.9, 'quieto', 0, 45]], []],
    ['radio', 3, [[E, 1.1, 1.5, 3.4, 'quieto', 0, 47], [EA, 0.8, 1.6, 3.0, 'quieto', 0, 48], ['maestra', -1.0, 1.3, 0.6, 'narrar', 0, 49]], [['pino', -0.9, -0.2, 1.0]]],
  ], { semilla: 8, rejilla: true });
  // C: la escuela del turno doble en sus tres etapas (la primera al fondo, la segunda a la derecha, la tercera al frente)
  const gC = compone(K, [
    ['escuela', 1, [[E, 0.9, 1.6, 0.5, 'quieto', 0, 51], ['maestra', -1.1, 1.4, 0.2, 'quieto', 0, 52]], []],
    ['escuela', 2, [[E, 0.9, 1.7, 0.5, 'andar', 0, 53], [EA, 0.5, 1.6, 0.4, 'quieto', 0, 54], ['maestra', -1.3, 1.4, 0.3, 'quieto', 0, 55]], []],
    ['escuela', 3, [[EA, 0.9, 1.7, 0.5, 'quieto', 0, 56], [E, 0.5, 1.6, 0.6, 'quieto', 0, 57], ['maestro', -1.5, 1.4, 0.8, 'quieto', 0, 59]], []],
  ], { semilla: 6, rejilla: true });
  const nA = tri(gA), nB = tri(gB), nC = tri(gC);
  window.__conwy = Object.assign(window.__conwy || {}, { pueblo: { A: nA, B: nB, C: nC } });
  return [
    { g: gA, anim: vivo(gA), reco: true,
      nombre: 'La escuela, la estación y la capilla, ya completas',
      texto: 'Tres de los edificios del pueblo en su etapa final. La escuela de piedra tiene su campanil sin campana (las campanas callaron el 13 de junio de 1940), el patio con su rayuela, el ala nueva del turno doble, la antena de la radio escolar sobre la cumbrera y, a un costado, la barraca HORSA de 1945. La estación de Conwy es el andén con su rótulo CONWAY, la marquesina entera de hierro verde, el reloj en el hastial, la mesa de las etiquetas y los niños con su maleta; delante, la vía. La capilla galesa es de frontón alto con su lápida y sus ventanas de arco, sin torre ni adornos, con la sacristía y, a un lado, la sala de la escuela dominical.',
      nota: 'Firme: la estación de 1848 (de Francis Thompson, el del puente tubular) era de estilo Tudor decorado y se demolió después de cerrar; aquí es una versión de piedra y pizarra con hastiales y chimeneas altas, no una copia. El rótulo decía «Conway» en 1939. Las capillas no conformistas eran sobrias, de frontón y ventanas de arco. Estimado: las medidas, el nombre «Bethel», el reloj y la barraca (1945: lo firme es su forma de salón largo y bajo). ' + kt(nA) + ' triángulos.',
      motor: 'En el juego: la estación abre la evacuación (#alojar); la escuela crece en tres etapas (la compartida, el ala con la antena, la barraca) y la capilla presta su sacristía para el turno doble.' },
    { g: gB, anim: vivo(gB),
      nombre: 'La granja, la oficina de correos y la casa de la radio',
      texto: 'Los otros tres. La granja de la ladera, con la casa encalada y el granero de piedra, los murillos de piedra seca, el huerto con su letrero «Dig for Victory», el trigal, la parva y el tractor gris de ruedas naranjas del Ejército Femenino de la Tierra. La oficina de correos, con su rótulo rojo, el buzón de columna y la cabina K6; a un lado, el toldo verde del WVS y, en la acera, el tablón con el mapa de casas y sus alfileres: ahí se reparte el alojamiento. Y la casa de la radio, el aula con el receptor: el mástil alto con sus hilos a un poste del huerto, el aparato de madera bajo el alero y los bancos de los niños que escuchan.',
      nota: 'Firme: el buzón de columna, la cabina K6 (1936), el WVS repartiendo alojamiento, el Ejército Femenino de la Tierra (1939) y el «Dig for Victory». Estimado: el tablón del mapa de casas, el color del tractor, que la radio se oiga fuera del aula y la forma de la casa de la radio. ' + kt(nB) + ' triángulos.',
      motor: 'En el juego: el correo es donde se recogen las cartas (✉️), la granja es el saber 5 (la filmina y el tractor) y la casa de la radio es el saber 1; sus siluetas cambian con las etapas.' },
    { g: gC, anim: vivo(gC),
      nombre: 'La escuela del turno doble, en sus tres etapas',
      texto: 'Una misma escuela en tres momentos: la primera al fondo, la segunda a la derecha y la tercera al frente, a la izquierda. 1: la escuela compartida de 1939, un aula de piedra con su campanil sin campana y su patio con rayuela: de mañana, los de aquí; de tarde, los evacuados. 2: se le suma el ala nueva a levante y, sobre la cumbrera, el mástil de la radio escolar con sus hilos. 3: ya en 1945, la barraca HORSA al costado, para la secundaria de todos.',
      nota: 'Lo que cambia es la silueta: el aula sola, el aula con ala y mástil, el aula con ala, mástil y barraca. Firme: el turno doble de la guerra anterior repetido en 1939 (Archivos Nacionales del Reino Unido, 2019); las barracas HORSA desde 1945. Estimado: que la escuela de Conwy ampliara con un ala. ' + kt(nC) + ' triángulos.',
      motor: 'En el juego: es la escuela del turno doble (saber 3); sus etapas se leen por el ala, el mástil y la barraca, y de noche solo brilla el dial de la radio.' },
  ];
}
