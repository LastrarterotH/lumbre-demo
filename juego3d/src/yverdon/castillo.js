/* ============================================================
   yverdon/castillo · fila 1 de la hoja: EL HÉROE (docs/era17-plan.md)
   El castillo de Yverdon hacia 1810, a 8 m por baldosa y con las medidas reales:
   - el «carré savoyard» de Pedro II de Saboya (desde 1259, de Jean y Jacques de Saint-Georges): cuatro alas alrededor
     de un patio de 370 m² (16 × 23 m), las fachadas norte y sur de unos 30 m y las este y oeste de unos 37, de 12 a 15 m
     de alto, con sus techos de teja plana de pendiente fuerte;
   - las cuatro torres redondas de las esquinas, de unos 10 m de diámetro y 27 a 30 de alto con el techo cónico: la tour
     de la Place (noroeste, sobre la plaza), la tour des Gardes (noreste, entre el camino y la Thièle), la tour des Juifs
     (suroeste) y, al sureste, la GRANDE TOUR (el donjon), de unos 13 m de diámetro y más de 37 de alto, apartada del
     resto con su patio propio (la cour du Donjon) y su puente;
   - el talud de las torres (la zona baja en bisel, de arenisca de La Molière), los muros de molasa REVOCADOS (el revoque
     se quitó hacia 1918: en 1810 el castillo era claro), los marcos de toba y de piedra amarilla de Hauterive, las
     ventanas rectangulares de los bailíos de Berna (1536-1798), la ventana apuntada de la capilla en la fachada este;
   - las tres entradas (norte, oeste y sur), el patio más alto que la plaza y la escalera de entrada de comienzos de
     1800, junto a la tour de la Place; al este, el brazo de la Thièle al pie de la fachada.
   Las piezas, en el marco del castillo: el este a +x, el sur a +z; cada opción lo gira para su vista.
   ============================================================ */
import * as THREE from 'three';
import { YV, pon, caja, propia, r2, O, h3, matRep, matCrepi, matMolasa, matTablas, matPaves, techo, cono, chimenea, ventana, puerta,
  arbol, juncos, piso, agua, persona, animarGente, fundir } from './comun.js';

export const FILA = { titulo: '1 · El castillo', sub: 'el héroe que domina el tablero, en el tercio del fondo: el castillo de los Saboya donde Pestalozzi tuvo su instituto; las tres a la misma escala, con proporciones reales y gente de 1810 al lado', clase: 'ancha' };
export const ESCALA = { abierto: 8, agua: 8, torre: 8 };   // metros por baldosa
const ESC = 8, M = v => v / ESC, RM = v => r2(v / ESC);

/* las medidas (m): del sitio del castillo (chateau.yverdon.ch, «Le monument») y de los informes de restauración de la
   ciudad (2022-2023, graf + rouault); la cota de cada ala y de cada torre dentro de los rangos que dan */
export const CASTILLO = {
  patio: 1.0, ext: 2.2, int: 1.2, pendiente: 5,
  alas: {
    N: { x0: -15, x1: 15, z0: -18.5, z1: -11.5, alto: 14, eje: 'x', fuera: -1 },
    E: { x0: 8, x1: 15, z0: -11.5, z1: 11.5, alto: 14, eje: 'z', fuera: 1 },
    S: { x0: -15, x1: 8, z0: 11.5, z1: 18.5, alto: 13.5, eje: 'x', fuera: 1 },
    O: { x0: -15, x1: -8, z0: -11.5, z1: 11.5, alto: 13.5, eje: 'z', fuera: -1 },
  },
  torres: {
    A: { nombre: 'la tour de la Place', x: -15, z: -18.5, r: 5, h: 19.5, cono: 8.5 },
    B: { nombre: 'la tour des Gardes', x: 15, z: -18.5, r: 5, h: 20, cono: 8.8 },
    C: { nombre: 'la Grande Tour', x: 16.2, z: 19.7, r: 6.5, h: 27, cono: 11 },
    D: { nombre: 'la tour des Juifs', x: -15, z: 18.5, r: 4.8, h: 18.5, cono: 8.4 },
  },
};
const PATIO = { x0: -8, x1: 8, z0: -11.5, z1: 11.5 };

/* pone un objeto (que mira a +z) sobre una cara: eje 'z' (la cara en z = c) o 'x' (en x = c), s el lado al que mira */
function enCara(g, o, eje, s, c, u, y) {
  if (eje === 'z') { o.position.set(M(u), M(y), M(c)); o.rotation.y = s > 0 ? 0 : Math.PI; }
  else { o.position.set(M(c), M(y), M(u)); o.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2; }
  g.add(o); return o;
}
const repartir = (u0, u1, paso) => { const n = Math.max(1, Math.floor((u1 - u0) / paso)), L = []; for (let i = 0; i < n; i++) L.push(u0 + (u1 - u0) * (i + 0.5) / n); return L; };
const VB = [M(1.2), M(1.85)];   // la ventana de los bailíos de Berna: 1,2 × 1,85 m

/* ---------- un ala entera, con su techo ---------- */
function ala(K, g, nombre, A, { cortadas, cortes = {} }) {
  const { x0, x1, z0, z1, alto, eje, fuera } = A, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  pon(g, K.malla(K.caja(RM(w), RM(alto), RM(d)), matCrepi(K, 'cal', M(eje === 'x' ? w : d), M(alto)), O(0.004)), M(cx), M(alto / 2), M(cz));
  // el zócalo de molasa y la cornisa bajo el alero, en las dos caras largas
  [-1, 1].forEach(l => { const c = (eje === 'x' ? cz : cx) + l * (eje === 'x' ? d : w) / 2, L = eje === 'x' ? w : d;
    const zo = K.malla(K.caja(RM(eje === 'x' ? L : 0.3), M(0.9), RM(eje === 'x' ? 0.3 : L)), matMolasa(K, M(L), M(0.9)), O(0.002));
    const co = caja(K, RM(eje === 'x' ? L : 0.45), M(0.4), RM(eje === 'x' ? 0.45 : L), YV.calD, O(0.002));
    if (eje === 'x') { pon(g, zo, M(cx), M(0.45), M(c)); pon(g, co, M(cx), M(alto - 0.2), M(c)); } else { pon(g, zo, M(c), M(0.45), M(cz)); pon(g, co, M(c), M(alto - 0.2), M(cz)); } });
  // el techo: a lo largo del ala; entra en el ala vecina hasta su cumbrera si esa ala está entera
  let t0 = eje === 'x' ? x0 : z0, t1 = eje === 'x' ? x1 : z1;
  if (nombre === 'E' && !cortadas.includes('N')) t0 = -15;
  if (nombre === 'O' && !cortadas.includes('N')) t0 = -15;
  if (nombre === 'O' && !cortadas.includes('S')) t1 = 15;
  const L = t1 - t0, prof = eje === 'x' ? d : w, tc = (t0 + t1) / 2;
  const te = techo(K, RM(L), RM(prof), { forma: 'pignon', H: M(CASTILLO.pendiente), vuelo: M(0.7), vueloP: M(0.35), piñon: YV.cal, gr: 0.004 });
  if (eje === 'x') te.position.set(M(tc), M(alto), M(cz)); else { te.rotation.y = Math.PI / 2; te.position.set(M(cx), M(alto), M(tc)); }
  g.add(te);
  // las ventanas de afuera: dos pisos de ventanas de Berna y, abajo, las troneras
  const cExt = eje === 'x' ? (fuera > 0 ? z1 : z0) : (fuera > 0 ? x1 : x0), cInt = eje === 'x' ? (fuera > 0 ? z0 : z1) : (fuera > 0 ? x0 : x1);
  const ejeCara = eje === 'x' ? 'z' : 'x';
  const [e0, e1] = { N: [-9.5, 9.5], S: [-9.5, 6.5], E: [-10.5, 10.5], O: [-10.5, 10.5] }[nombre];
  const puertas = cortes.puertas || [];
  for (const u of repartir(e0, e1, 4.6)) {
    if (nombre === 'E' && Math.abs(u + 4.6) < 2.5) continue;   // ahí va la capilla
    [5.4, 9.4].forEach(y => { if (y + 2 < alto) enCara(g, ventana(K, VB[0], VB[1], { marco: YV.jaune }), ejeCara, fuera, cExt, u, y); });
    if (!puertas.some(p => Math.abs(p - u) < 3)) enCara(g, ventana(K, M(0.45), M(1.1), { marco: YV.tuf, cruz: false, repisa: false, hueco: true }), ejeCara, fuera, cExt, u, 2.2);
  }
  if (nombre === 'E') enCara(g, ventana(K, M(1.7), M(3.6), { ojival: true, marco: YV.tuf }), ejeCara, fuera, cExt, -4.6, 5.6);   // la capilla
  // las del patio: tres pisos, con las puertas abajo
  const [p0, p1] = eje === 'x' ? [PATIO.x0, PATIO.x1] : [PATIO.z0, PATIO.z1];
  repartir(p0 + 1, p1 - 1, 4.2).forEach((u, i) => {
    [5.6, 9.4].forEach(y => { if (y + 2 < alto) enCara(g, ventana(K, VB[0], VB[1], { marco: YV.tuf }), ejeCara, -fuera, cInt, u, y); });
    if (i % 2) enCara(g, puerta(K, M(1.4), M(2.5), { arco: true, marco: YV.tuf, color: 'maderaD' }), ejeCara, -fuera, cInt, u, CASTILLO.patio);
    else enCara(g, ventana(K, M(1.0), M(1.4), { marco: YV.tuf }), ejeCara, -fuera, cInt, u, 2.1);
  });
  // las chimeneas
  ({ N: [-3, 6], E: [-2], S: [-8], O: [5] })[nombre].forEach((u, i) => { const c = chimenea(K, M(1.1), M(3.2 + i)); if (eje === 'x') c.position.set(M(u), M(alto + 2.6), M(cz + (fuera > 0 ? -1.4 : 1.4))); else c.position.set(M(cx + (fuera > 0 ? -1.4 : 1.4)), M(alto + 2.6), M(u)); g.add(c); });
}

/* ---------- un ala cortada (la maqueta abierta): los muros a la altura de la planta baja, con el corte a la vista y
   lo de adentro (las aulas con sus bancos y pizarras, el dormitorio, el gabinete de las cosas) ---------- */
function alaCortada(K, g, nombre, A, { hc = 2.6, puertas = [] } = {}) {
  const { x0, x1, z0, z1, eje, fuera } = A, P = CASTILLO.patio, e = CASTILLO.ext, it = CASTILLO.int;
  // un muro de u0 a u1 (a lo largo del ala), de grosor gr, con su cara en la línea c (hacia adentro del ala con signo sg)
  const muro = (u0, u1, c, gr, sg, huecos = []) => {
    const tramos = []; let a = u0; [...huecos].sort((p, q) => p[0] - q[0]).forEach(([h0, h1]) => { if (h0 > a) tramos.push([a, h0]); a = Math.max(a, h1); }); if (a < u1) tramos.push([a, u1]);
    for (const [a0, a1] of tramos) {
      const L = a1 - a0, uc = (a0 + a1) / 2, cc = c + sg * gr / 2;
      const m = K.malla(K.caja(RM(eje === 'x' ? L : gr), RM(hc), RM(eje === 'x' ? gr : L)), matCrepi(K, 'cal', M(L), M(hc)), O(0.003));
      const tapa = caja(K, RM(eje === 'x' ? L : gr) + 0.002, 0.008, RM(eje === 'x' ? gr : L) + 0.002, YV.corte, O(0.002));
      if (eje === 'x') { pon(g, m, M(uc), M(hc / 2), M(cc)); pon(g, tapa, M(uc), M(hc) + 0.004, M(cc)); }
      else { pon(g, m, M(cc), M(hc / 2), M(uc)); pon(g, tapa, M(cc), M(hc) + 0.004, M(uc)); }
    }
  };
  const [u0, u1] = eje === 'x' ? [x0, x1] : [z0, z1], cExt = eje === 'x' ? (fuera > 0 ? z1 : z0) : (fuera > 0 ? x1 : x0), cInt = eje === 'x' ? (fuera > 0 ? z0 : z1) : (fuera > 0 ? x0 : x1);
  const muros = { N: [[-8, 1, 8]], O: [[0]] }[nombre][0];
  const desde = nombre === 'N' ? -10.3 : u0;   // la punta del ala norte entra en la tour de la Place, cortada
  // el piso de tablas de las salas (a la altura del patio)
  const pz0 = cExt - fuera * e, pz1 = cInt + fuera * it;
  const fw = u1 - desde, fd = Math.abs(pz1 - pz0), fc = (pz0 + pz1) / 2;
  const piso_ = K.malla(K.caja(RM(eje === 'x' ? fw : fd), RM(P), RM(eje === 'x' ? fd : fw)), matTablas(K, M(eje === 'x' ? fw : fd), M(eje === 'x' ? fd : fw), 'maderaL'), O(0.002));
  if (eje === 'x') pon(g, piso_, M((desde + u1) / 2), M(P / 2) - 0.002, M(fc)); else pon(g, piso_, M(fc), M(P / 2) - 0.002, M((desde + u1) / 2));
  muro(desde, u1, cExt, e, -fuera, puertas.map(p => [p - 1.6, p + 1.6]));                     // el muro de afuera, con el paso de la entrada
  const huecosInt = { N: [[-6.6, -5.0], [4.2, 5.8]], O: [[-8.6, -7.0], [0.2, 1.8], [7.0, 8.6]] }[nombre];
  muro(Math.max(u0, eje === 'x' ? PATIO.x0 - it : PATIO.z0), Math.min(u1, eje === 'x' ? PATIO.x1 + it : PATIO.z1), cInt, it, fuera, huecosInt);   // el del patio, con sus puertas
  if (nombre === 'N') { const za = -13.4, xc = -15 + e / 2; pon(g, K.malla(K.caja(RM(e), RM(hc), RM(z1 - za)), matCrepi(K, 'cal', M(z1 - za), M(hc)), O(0.003)), M(xc), M(hc / 2), M((za + z1) / 2)); pon(g, caja(K, RM(e) + 0.002, 0.008, RM(z1 - za) + 0.002, YV.corte, O(0.002)), M(xc), M(hc) + 0.004, M((za + z1) / 2)); }   // la punta oeste, entre la torre y el ala oeste
  muros.forEach(u => { const w = 0.8; const m = K.malla(K.caja(RM(eje === 'x' ? w : fd), RM(hc), RM(eje === 'x' ? fd : w)), matCrepi(K, 'cal', M(fd), M(hc)), O(0.003)); const tapa = caja(K, RM(eje === 'x' ? w : fd), 0.008, RM(eje === 'x' ? fd : w), YV.corte, O(0.002)); if (eje === 'x') { pon(g, m, M(u), M(hc / 2), M(fc)); pon(g, tapa, M(u), M(hc) + 0.004, M(fc)); } else { pon(g, m, M(fc), M(hc / 2), M(u)); pon(g, tapa, M(fc), M(hc) + 0.004, M(u)); } });
  // las troneras de afuera, bajo el corte
  repartir(nombre === 'N' ? -9.5 : -10.5, nombre === 'N' ? 9.5 : 10.5, 4.6).forEach(u => { if (!puertas.some(p => Math.abs(p - u) < 3)) enCara(g, ventana(K, M(0.45), M(0.9), { marco: YV.tuf, cruz: false, repisa: false, hueco: true }), eje === 'x' ? 'z' : 'x', fuera, cExt, u, 1.2); });
  // adentro, solo el piso de tablas: a esta escala los muebles no se leen (una persona mide lo que una sala)
}

/* ---------- una torre ---------- */
function torre(K, g, T, { cortada = false, hc = 4.4, puertaDonjon = null } = {}) {
  const t = new THREE.Group(), r = T.r, tal = 3.5, sale = 0.8, rad = 30, circ = 2 * Math.PI * r;
  t.position.set(M(T.x), 0, M(T.z)); g.add(t);
  if (!cortada) pon(t, K.malla(K.cilindro(RM(r), RM(r + sale), RM(tal), rad), matMolasa(K, M(circ), M(tal), 'moliere'), O(0.004)), 0, M(tal / 2), 0);   // el talud de arenisca
  const a0 = Math.atan2(T.x, T.z);   // hacia afuera del castillo
  const en = (o, a, y, rr = r) => { o.position.set(Math.sin(a) * M(rr), M(y), Math.cos(a) * M(rr)); o.rotation.y = a; t.add(o); return o; };
  if (cortada) {
    // abierta arriba: el talud y el muro por fuera, el muro por dentro, y el corte en anillo
    const ri = r - 2.4, P = CASTILLO.patio, lat = pts => propia(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(RM(a), M(b))), rad));
    t.add(K.malla(lat([[r + sale, 0], [r, tal]]), matMolasa(K, M(circ), M(tal), 'moliere'), O(0.004)));
    t.add(K.malla(lat([[r, tal], [r, hc]]), matCrepi(K, 'cal', M(circ), M(hc - tal)), O(0.003)));
    t.add(K.malla(lat([[ri, hc], [ri, P]]), matCrepi(K, 'cal', M(2 * Math.PI * ri), M(hc - P)), { sinTinta: true }));
    const anillo = K.malla(propia(new THREE.RingGeometry(RM(ri), RM(r), rad, 1)), YV.corte, O(0.002)); anillo.rotation.x = -Math.PI / 2; anillo.position.y = M(hc) + 0.001; t.add(anillo);
    const suelo = K.malla(propia(new THREE.CircleGeometry(RM(ri), rad)), matTablas(K, M(ri * 2), M(ri * 2), 'maderaL'), { sinTinta: true }); suelo.rotation.x = -Math.PI / 2; suelo.position.y = M(CASTILLO.patio) + 0.002; t.add(suelo);
    return t;
  }
  pon(t, K.malla(K.cilindro(RM(r), RM(r), RM(T.h - tal), rad), matCrepi(K, 'cal', M(circ), M(T.h - tal)), O(0.004)), 0, M(tal + (T.h - tal) / 2), 0);
  const co = cono(K, RM(r), RM(T.cono), { vuelo: M(0.55), radial: rad }); co.position.y = M(T.h); t.add(co);
  // las ventanas de medio punto del remate (con marco de toba), las de Berna del medio y las troneras de abajo
  [-0.7, 0.7, -2.0, 2.0].forEach(da => en(ventana(K, M(0.9), M(1.6), { arco: true, marco: YV.tuf }), a0 + da, T.h - 2.6));
  [-0.35, 0.9].forEach((da, i) => en(ventana(K, VB[0], VB[1], { marco: YV.jaune }), a0 + da, T.h * (0.5 + i * 0.08)));
  [[-1.2, 6], [0.4, 8.5], [1.5, 6.5], [-0.2, 11.5]].forEach(([da, y]) => { if (y < T.h - 4) en(ventana(K, M(0.35), M(1.3), { marco: YV.tuf, cruz: false, repisa: false, hueco: true }), a0 + da, y); });
  if (puertaDonjon) en(puerta(K, M(1.3), M(2.4), { arco: true, marco: YV.jaune, color: 'maderaD' }), puertaDonjon.a, puertaDonjon.y);
  return t;
}

/* ---------- el castillo entero ----------
   corte: las alas que se abren (la maqueta abierta) y la torre que se corta con ellas */
export function castillo(K, { cortadas = [], torreCortada = null } = {}) {
  const g = new THREE.Group(), P = CASTILLO.patio;
  for (const [n, A] of Object.entries(CASTILLO.alas)) {
    if (cortadas.includes(n)) alaCortada(K, g, n, A, { puertas: n === 'N' ? [-6] : n === 'O' ? [2] : [] });
    else ala(K, g, n, A, { cortadas, cortes: { puertas: n === 'N' ? [-6] : n === 'S' ? [-3] : n === 'O' ? [2] : [] } });
  }
  // el patio (más alto que la plaza) y el de la Grande Tour
  pon(g, K.malla(K.caja(RM(PATIO.x1 - PATIO.x0), RM(P), RM(PATIO.z1 - PATIO.z0)), '#e2d8bf', O(0.003)), 0, M(P / 2), 0);
  pon(g, K.malla(K.caja(M(7), RM(P), M(7)), '#e2d8bf', O(0.003)), M(11.5), M(P / 2), M(15));
  // los muros de la cour du Donjon, sobre las líneas de las fachadas, hasta la Grande Tour
  pon(g, K.malla(K.caja(M(2), M(9), M(3.2)), matCrepi(K, 'cal', M(3.2), M(9)), O(0.004)), M(14), M(4.5), M(13.1));
  pon(g, K.malla(K.caja(M(3.4), M(9), M(2)), matCrepi(K, 'cal', M(3.4), M(9)), O(0.004)), M(9.7), M(4.5), M(17.5));
  [[M(14), M(13.1), M(2.2), M(3.4)], [M(9.7), M(17.5), M(3.6), M(2.2)]].forEach(([x, z, w, d]) => pon(g, caja(K, w, M(0.5), d, YV.molasaL, O(0.002)), x, M(9.25), z));
  // las falsas bragas (fausses braies): el muro bajo delante de la fachada este, junto a la Thièle
  pon(g, K.malla(K.caja(M(1.0), M(2.6), M(27.7)), matCrepi(K, 'cal', M(27.7), M(2.6)), O(0.003)), M(19.5), M(1.3), M(-0.65));
  pon(g, caja(K, M(1.3), M(0.3), M(27.7), YV.molasaL, O(0.002)), M(19.5), M(2.75), M(-0.65));
  // las torres
  const C = CASTILLO.torres.C, aP = Math.atan2(11.5 - C.x, 11.5 - C.z);
  torre(K, g, CASTILLO.torres.A, { cortada: torreCortada === 'A' });
  torre(K, g, CASTILLO.torres.B); torre(K, g, CASTILLO.torres.D);
  torre(K, g, C, { puertaDonjon: { a: aP, y: 7 } });
  // la pasarela de la Grande Tour (donde estuvo el puente levadizo): del ala este a la puerta de la torre, a 7 m
  const pA = new THREE.Vector3(M(11.5), M(7), M(11.5)), pB = new THREE.Vector3(M(C.x + Math.sin(aP) * C.r), M(7), M(C.z + Math.cos(aP) * C.r));
  const pasa = new THREE.Group(), largo = pA.distanceTo(pB); pasa.position.copy(pA).lerp(pB, 0.5); pasa.rotation.y = Math.atan2(pB.x - pA.x, pB.z - pA.z); g.add(pasa);
  pon(pasa, K.malla(K.caja(M(1.5), M(0.25), r2(largo)), matTablas(K, M(1.5), largo), O(0.002)), 0, 0, 0);
  [-1, 1].forEach(s => { pon(pasa, caja(K, M(0.12), M(0.12), r2(largo), YV.maderaD, O(0.0015)), s * M(0.7), M(1.0), 0); for (let i = 0; i < 4; i++) pon(pasa, caja(K, M(0.12), M(1.0), M(0.12), YV.maderaD, O(0.001)), s * M(0.7), M(0.5), -largo / 2 + largo * (i + 0.5) / 4); });
  enCara(g, puerta(K, M(1.3), M(2.3), { arco: true, marco: YV.jaune, color: 'maderaD' }), 'z', 1, 11.5, 11.5, 7);
  // la escalera de entrada de comienzos de 1800, junto a la tour de la Place: cinco peldaños hasta el patio
  const N = CASTILLO.alas.N;
  if (!cortadas.includes('N')) enCara(g, puerta(K, M(3), M(4.2), { arco: true, marco: YV.jaune, color: 'maderaD' }), 'z', -1, N.z0, -6, P);
  for (let i = 0; i < 5; i++) pon(g, K.malla(K.caja(M(4.4 - i * 0.2), M(0.2 * (i + 1)), M(0.5)), matMolasa(K, M(4.4), M(0.2)), O(0.0015)), M(-6), M(0.1 * (i + 1)), M(N.z0 - 2.5 + i * 0.5));
  // las otras dos entradas: al sur (al prado) y al oeste
  const S = CASTILLO.alas.S, Oe = CASTILLO.alas.O;
  if (!cortadas.includes('S')) { enCara(g, puerta(K, M(2.4), M(3.6), { arco: true, marco: YV.jaune, color: 'maderaD' }), 'z', 1, S.z1, -3, P); for (let i = 0; i < 3; i++) pon(g, caja(K, M(3.4 - i * 0.3), M(0.33 * (i + 1)), M(0.5), YV.molasa, O(0.0015)), M(-3), M(0.165 * (i + 1)), M(S.z1 + 1.5 - i * 0.5)); }
  if (!cortadas.includes('O')) { enCara(g, puerta(K, M(2.2), M(3.4), { arco: true, marco: YV.jaune, color: 'maderaD' }), 'x', -1, Oe.x0, 2, P); for (let i = 0; i < 3; i++) pon(g, caja(K, M(0.5), M(0.33 * (i + 1)), M(3.2 - i * 0.3), YV.molasa, O(0.0015)), M(Oe.x0 - 1.5 + i * 0.5), M(0.165 * (i + 1)), M(2)); }
  else for (let i = 0; i < 3; i++) pon(g, caja(K, M(0.5), M(0.33 * (i + 1)), M(3.2 - i * 0.3), YV.molasa, O(0.0015)), M(Oe.x0 - 1.5 + i * 0.5), M(0.165 * (i + 1)), M(2));
  return g;
}

/* ---------- la gente de cada escena (en el marco del mundo, en baldosas) ---------- */
const P0 = M(CASTILLO.patio);
const sube = (o, y) => { o.position.y = y; return o; };
/* la lección de cosas en el patio: el maestro levanta una piedra; los niños, en rueda, miran y la pasan de mano en mano */
function leccionPatio(K, g, cx, cz, giro) {
  const M2 = (x, z) => [cx + x * Math.cos(giro) + z * Math.sin(giro), cz - x * Math.sin(giro) + z * Math.cos(giro)];
  const pon2 = (x, z, rot, op) => { const [X, Z] = M2(x, z); g.add(sube(persona(K, X, Z, rot + giro, op), P0)); };
  pon2(0, -0.6, 0, { tipo: 'maestro', pose: 'ofrendar' });
  g.children[g.children.length - 1].userData.persona.sostener(K.malla(K.esfera(0.05, 0.5), '#9aa6b0', O(0.003)), 'D');   // la piedra que muestra
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (-0.05 + i * 0.275), rr = 0.56, x = Math.cos(a) * rr, z = -0.12 + Math.sin(a) * rr * 0.85;
    pon2(x, z, Math.atan2(-x, -0.62 - z), { tipo: i % 3 === 1 ? 'nina' : 'nino', semilla: i + 2, pose: i % 2 ? 'suelo' : 'quieto' });
  }
  const cesta = new THREE.Group(); pon(cesta, K.malla(K.cilindro(0.06, 0.045, 0.06, 10), '#b9925c', O(0.0015)), 0, 0.03, 0); for (let i = 0; i < 5; i++) pon(cesta, K.malla(K.esfera(0.022, 0.35), ['#bfb6a2', '#9aa38d', '#d6c9a8', '#6f9a4c', '#c98f52'][i], { sinTinta: true }), (h3(i, 1) - 0.5) * 0.06, 0.065, (h3(i, 2) - 0.5) * 0.06);
  const [X, Z] = M2(0.3, -0.48); cesta.position.set(X, P0, Z); g.add(cesta);
}

/* ---------- las tres opciones ---------- */
export function heroe(K, variante = 'abierto') {
  const g = new THREE.Group();
  if (variante === 'abierto') {
    // A: la maqueta abierta, vista desde la plaza (el noroeste): el norte a +z, el oeste a +x; las alas de la plaza y la
    // tour de la Place, cortadas a la altura de la planta baja; la Grande Tour, al fondo
    const c = castillo(K, { cortadas: ['N', 'O'], torreCortada: 'A' }); c.rotation.y = Math.PI; g.add(c);
    g.userData.ficha = { titulo: 'El instituto de Pestalozzi', texto: 'El castillo que la ciudad le prestó en 1804: adentro, niños de Suiza, Alemania, Francia, Italia y España.' };
  } else if (variante === 'agua') {
    // B: desde la otra orilla de la Thièle (el noreste): el este a +z, el norte a +x
    const c = castillo(K); c.rotation.y = -Math.PI / 2; g.add(c);
    g.userData.ficha = { titulo: 'El castillo junto a la Thièle', texto: 'El río defendía el castillo por el este; al lado, el puente de la entrada a la villa.' };
  } else {
    // C: desde el prado del sur (el sureste): el este a +x, el sur a +z; la Grande Tour al frente
    g.add(castillo(K));
    g.userData.ficha = { titulo: 'La Grande Tour', texto: 'La torre mayor de los Saboya, de más de 37 m, con su patio y su puente.' };
  }
  return g;
}

/* el empedrado de la plaza en la hoja (una losa fina sobre el suelo) */
const empedrado = (K, w, d, x, z) => { const p = K.malla(K.caja(r2(w), 0.008, r2(d)), matPaves(K, w, d), { sinTinta: true, sombra: false }); p.position.set(x, 0.004, z); return p; };
/* un puente de madera sobre pilas de molasa, a lo largo de z */
function puenteMadera(K, largo, ancho = 0.5) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(ancho), 0.03, r2(largo)), matTablas(K, ancho, largo), O(0.003)), 0, 0.075, 0);
  [-1, 1].forEach(s => { pon(g, caja(K, 0.02, 0.02, r2(largo), YV.maderaD, O(0.0015)), s * (ancho / 2 - 0.01), 0.2, 0); for (let i = 0; i <= 6; i++) pon(g, caja(K, 0.02, 0.12, 0.02, YV.maderaD, O(0.001)), s * (ancho / 2 - 0.01), 0.14, -largo / 2 + largo * i / 6); });
  [-0.28, 0.28].forEach(f => { pon(g, K.malla(K.caja(r2(ancho + 0.08), 0.24, 0.16), matMolasa(K, ancho, 0.24), O(0.003)), 0, -0.06, f * largo); [-1, 1].forEach(s => pon(g, caja(K, 0.03, 0.12, 0.03, YV.maderaD, O(0.001)), s * 0.12, 0.02, f * largo)); });
  return g;
}
/* una cinta de camino a lo largo de una ruta cerrada ruta(s) → [x, z], s de 0 a 1 */
function cinta(K, ruta, ancho, color, n = 64) {
  const pos = [];
  const P = i => { const [x, z] = ruta(i / n), [x2, z2] = ruta((i + 0.5) / n), [x0, z0] = ruta((i - 0.5) / n), tx = x2 - x0, tz = z2 - z0, L = Math.hypot(tx, tz) || 1; return [[x - tz / L * ancho / 2, z + tx / L * ancho / 2], [x + tz / L * ancho / 2, z - tx / L * ancho / 2]]; };
  for (let i = 0; i < n; i++) { const [a, b] = P(i), [c, d] = P(i + 1); for (const [x, z] of [a, b, d, a, d, c]) pos.push(x, 0.004, z); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), color, { sinTinta: true, sombra: false, side: THREE.DoubleSide });
}
/* la barca de la Thièle y del lago: plana, de tablas, con la proa levantada, su remo y el pescador (L: el largo) */
function barca(K, L = 1.25) {
  const g = new THREE.Group(), a = L / 2, b = L * 0.16, h = 0.09;
  const s = new THREE.Shape(); s.moveTo(-a, 0); s.quadraticCurveTo(-a * 0.7, b, -a * 0.2, b); s.lineTo(a * 0.6, b); s.quadraticCurveTo(a, b * 0.6, a, 0); s.quadraticCurveTo(a, -b * 0.6, a * 0.6, -b); s.lineTo(-a * 0.2, -b); s.quadraticCurveTo(-a * 0.7, -b, -a, 0);
  const geo = propia(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 6 })); geo.rotateX(-Math.PI / 2);
  pon(g, K.malla(geo, YV.maderaD, O(0.003)), 0, -0.04, 0);
  pon(g, K.malla(K.caja(r2(L * 0.78), 0.008, r2(b * 1.6)), matTablas(K, L, b * 2, 'madera'), O(0.0015)), 0.02, h - 0.035, 0);   // el fondo de tablas
  [-0.18, 0.22].forEach(f => pon(g, caja(K, 0.05, 0.012, r2(b * 1.9), YV.madera, O(0.001)), f * L, h - 0.02, 0));                     // los bancos
  const remo = caja(K, 0.016, 0.016, r2(L * 0.7), YV.maderaL, O(0.001)); remo.position.set(-L * 0.22, 0.1, b * 1.4); remo.rotation.set(0.35, 0.35, 0); g.add(remo);
  const cana = K.malla(K.cilindro(0.004, 0.006, 0.8, 4), YV.maderaD, { sinTinta: true }); cana.position.set(0.32 * L, 0.32, -0.3); cana.rotation.set(0.9, 0, -0.5); g.add(cana);   // la caña de pescar
  g.add(sube(persona(K, 0.18 * L, 0, -1.45, { tipo: 'campesino', pose: 'pescarSentado', e: { asiento: 0.12 } }), h - 0.04));
  return g;
}

export function opciones(K) {
  const A = heroe(K, 'abierto'), B = heroe(K, 'agua'), C = heroe(K, 'torre');
  // A: la lección en el patio; los maestros que aprenden y un visitante miran desde la puerta del ala este
  const gA = new THREE.Group();
  leccionPatio(K, gA, -0.05, 0.25, 0);
  [[0.62, -0.9, 0.4, 'nino', 'senal', 11], [0.78, -0.62, -2.2, 'nina', 'quieto', 12]].forEach(([x, z, r, tipo, pose, s]) => gA.add(sube(persona(K, x, z, r, { tipo, pose, semilla: s }), P0)));
  gA.add(sube(persona(K, -0.72, -0.95, 0.6, { tipo: 'visitante', pose: 'quieto' }), P0), sube(persona(K, -0.42, -1.18, 0.35, { tipo: 'maestro', pose: 'leer', colorRopa: YV.pardo }), P0));
  gA.add(persona(K, 1.05, 3.05, 0.55, { tipo: 'caballero' }), persona(K, 1.45, 3.2, 0.4, { tipo: 'nino', semilla: 5 }));
  // B: los niños en la orilla con su maestro; en el puente llega un visitante; la barca del pescador
  const gB = new THREE.Group();
  gB.add(piso(K, 8.6, 6.7, 0.4, -0.35, { tipo: 'grava' }));
  gB.add(empedrado(K, 1.95, 6.0, 3.55, -0.0));
  gB.add(agua(K, 8.6, 1.55, 0.4, 3.78), piso(K, 8.6, 0.8, 0.4, 4.95, { tipo: 'pre', flores: 30 }));
  const pu = puenteMadera(K, 2.2, 0.74); pu.position.set(3.45, 0, 3.78); gB.add(pu);
  const cam = K.malla(K.caja(0.7, 0.006, 0.8), YV.camino, { sinTinta: true, sombra: false }); cam.position.set(3.45, 0.004, 4.95); gB.add(cam);
  gB.add(juncos(K, 2.2, 0.22, { semilla: 3 }).translateX(-1.6).translateZ(4.62), juncos(K, 1.6, 0.2, { semilla: 5 }).translateX(1.6).translateZ(4.64), juncos(K, 1.4, 0.16, { semilla: 7 }).translateX(-3.2).translateZ(3.1));
  [[-3.5, 5.0, 'sauce', 1.2], [-2.3, 5.12, 'alamo', 1.6], [0.6, 5.08, 'sauce', 1.05], [1.75, 5.12, 'alamo', 1.5], [4.3, -2.6, 'tilo', 1.3]].forEach(([x, z, t, s], i) => { const a = arbol(K, t, s, i + 3); a.position.set(x, 0, z); gB.add(a); });
  const ba = barca(K, 1.3); ba.position.set(-1.25, 0, 3.8); ba.rotation.y = 0.12; gB.add(ba);
  [[-1.0, 2.78, 2.6, 'nino', 'agachado', 21], [-0.7, 2.84, 3.2, 'nina', 'quieto', 22], [-0.4, 2.74, 2.9, 'nino', 'quieto', 23], [-0.1, 2.82, 3.4, 'nino', 'senal', 24], [0.2, 2.76, 2.7, 'nina', 'agachado', 25]].forEach(([x, z, r, tipo, pose, s]) => gB.add(persona(K, x, z, r, { tipo, pose, semilla: s })));
  gB.add(persona(K, -1.38, 2.7, 0.9, { tipo: 'maestro', pose: 'narrar' }));
  gB.add(sube(persona(K, 3.3, 3.45, Math.PI + 0.1, { tipo: 'caballero', pose: 'andar' }), 0.09), sube(persona(K, 3.6, 3.95, Math.PI, { tipo: 'dama', pose: 'andar' }), 0.09));
  gB.add(persona(K, 3.0, 2.62, 0.6, { tipo: 'nino', semilla: 4 }));
  // C: el paseo sale por el prado del sur: el maestro adelante y los niños de dos en dos
  const gC = new THREE.Group(), fila = [];
  gC.add(piso(K, 6.5, 6.1, -0.35, -0.45, { tipo: 'tierra' }), piso(K, 6.5, 2.4, -0.35, 3.8, { tipo: 'pre', flores: 50 }));
  gC.add(agua(K, 1.2, 8.5, 3.5, 0.35), piso(K, 0.5, 8.5, 4.35, 0.35, { tipo: 'pre' }));
  gC.add(juncos(K, 0.2, 3.4, { semilla: 9 }).translateX(2.97).translateZ(-1.0), juncos(K, 0.18, 2.4, { semilla: 4 }).translateX(4.05).translateZ(1.5));
  [[-2.95, 4.45, 'castano', 1.35], [-1.25, 4.6, 'tilo', 1.2], [-3.3, 3.05, 'alamo', 1.6], [4.35, -2.2, 'alamo', 1.6], [4.35, 2.6, 'sauce', 1.1], [-3.2, 1.6, 'nogal', 1.15]].forEach(([x, z, t, s], i) => { const a = arbol(K, t, s, i + 9); a.position.set(x, 0, z); gC.add(a); });
  const RUTA = s => { const a = s * Math.PI * 2; return [-0.4 + Math.cos(a) * 2.0, 3.35 + Math.sin(a) * 0.42, a]; };
  gC.add(cinta(K, RUTA, 0.26, YV.camino));   // el camino pisado del paseo
  const caminantes = [{ tipo: 'maestro' }, ...[...Array(8)].map((_, i) => ({ tipo: i % 3 === 2 ? 'nina' : 'nino', semilla: 30 + i })), { tipo: 'maestro', colorRopa: YV.pardo }];
  caminantes.forEach((op, i) => { const o = persona(K, 0, 0, 0, { ...op, pose: 'andar' }); o.userData.paso = i < 1 ? 0 : 0.05 + Math.floor((i - 1) / 2) * 0.05 + (i === caminantes.length - 1 ? 0.01 : 0); o.userData.lado = i > 0 && i < caminantes.length - 1 ? ((i - 1) % 2 ? 0.09 : -0.09) : 0; gC.add(o); fila.push(o); });
  const mover = t => fila.forEach(o => { const s = (0.42 + t * 0.03 - o.userData.paso + 10) % 1, [x, z, a] = RUTA(s), tx = -Math.sin(a) * 2.0, tz = Math.cos(a) * 0.42, L = Math.hypot(tx, tz); o.position.set(x + (-tz / L) * o.userData.lado, 0, z + (tx / L) * o.userData.lado); o.rotation.y = Math.atan2(tx, tz); });
  mover(0);
  gC.add(persona(K, 0.6, 2.6, 0.5, { tipo: 'caballero' }), persona(K, 0.88, 2.64, 0.3, { tipo: 'nina', semilla: 3 }));
  const vivo = (grupo, extra) => (t, dt) => { if (extra) extra(t); animarGente(grupo, t, dt); };
  const res = [
    { g: (() => { const g = new THREE.Group(); fundir(K, A, 0.012); g.add(A, empedrado(K, 6.6, 7.0, -0.1, -0.2), piso(K, 7.4, 7.6, -0.1, -0.2, { tipo: 'grava' }), gA); return g; })(), pieza: A, reco: true, anim: vivo(gA),
      nombre: 'La escuela abierta: el patio lleno de niños',
      texto: 'A 8 m por baldosa, con las medidas reales: el cuadrado de 30 × 37 m (40 × 48 con las torres), las alas de 13,5 a 14 m hasta el alero, las torres de 10 m de diámetro y 27 a 29 de alto, y la Grande Tour de 13 m y 38 de alto (5,5 × 6,4 × 5,0 baldosas con los taludes y los remates). Visto desde la plaza (el noroeste), como una maqueta abierta: las dos alas de la plaza y la tour de la Place están cortadas a la altura de la planta baja, con el corte a la vista. En el patio (16 × 23 m, más alto que la plaza), la lección de cosas: el maestro muestra una piedra y los niños, en rueda, la miran; a su lado, la cesta con lo que trajeron del paseo; dos niños más se señalan algo; un visitante de sombrero de copa y un maestro que vino a aprender miran desde un costado. Al fondo, la Grande Tour; a la izquierda, la tour des Gardes; a la derecha, la tour des Juifs.',
      nota: 'Es la única forma de ver el patio desde la cámara del juego: a 30° de altura, un muro de 14 m tapa unos 24 m de suelo detrás, más que el patio entero. En el juego, las alas cortadas podrían cerrarse de noche o al tocar el castillo. Ojo: el corte es un recurso de maqueta (adentro solo se ve el piso: a esta escala una persona mide lo que una sala); no sé dónde estaban las aulas, solo que el gabinete de ciencias naturales de Pestalozzi estaba en la tour des Gardes (1809). El revoque claro y los techos son los de 1810: la piedra a la vista y las vigas de los cadalsos de hoy son de las restauraciones de 1918-1920.' },
    { g: (() => { const g = new THREE.Group(); fundir(K, B, 0.012); g.add(B, gB); return g; })(), pieza: B, anim: vivo(gB),
      nombre: 'El castillo junto a la Thièle, con su puente',
      texto: 'El mismo castillo a la misma escala (8 m por baldosa), entero y visto desde la otra orilla, al noreste: al frente, la fachada este con la ventana apuntada de la capilla, al pie el brazo de la Thièle (hoy el canal oriental) que lo defendía, el muro bajo de las falsas bragas (las fausses braies) y la tour des Gardes en la esquina, entre el camino y el agua. A la derecha, la plaza empedrada y el puente de la Plaine, por donde se entraba a la villa: llega un visitante de sombrero de copa con una dama de capota. En la orilla, un maestro con sus alumnos mira lo que trae el río; un pescador en su barca, los juncos, los sauces y los álamos de la ribera.',
      nota: 'La postal: el castillo con el agua, como lo veía quien llegaba por la Plaine. Ojo: no encontré cómo era el puente en 1810 (antes hubo un puente levadizo sobre la Thièle en la puerta del este de la villa); este es de madera sobre pilas de piedra, y la puerta de la villa con su torre del reloj, demolida en el siglo XIX, no se dibuja. El río está angostado y la orilla de enfrente, simplificada.' },
    { g: (() => { const g = new THREE.Group(); fundir(K, C, 0.012); g.add(C, gC); return g; })(), pieza: C, anim: vivo(gC, mover),
      nombre: 'La Grande Tour al frente, y el paseo que sale',
      texto: 'A 8 m por baldosa, vista desde el prado del sur (el sureste). Al frente, la Grande Tour, la torre mayor de los Saboya (13 m de diámetro y más de 37 de alto), con su talud de arenisca y su techo cónico; detrás, su patio propio (la cour du Donjon) entre dos muros, y la pasarela que llega a su puerta a 7 m del suelo, donde estuvo el puente levadizo: la torre era el último refugio y estaba aparte del resto. A la izquierda, la fachada sur con su puerta y su escalera; a la derecha, la fachada este con la ventana apuntada de la capilla, el muro bajo de las falsas bragas y la Thièle. En el prado, el paseo: el maestro adelante y los niños de dos en dos, dando la vuelta entre los castaños, el tilo, el nogal y los álamos.',
      nota: 'La torre mayor domina como un faro y el prado deja lugar para el paseo, que es por donde empieza la lección. Ojo: no encontré cómo era el prado del sur en 1810 (hoy es la esplanade del castillo, y en 1903 los niños de la escuela salían ahí); los árboles son del lugar, no de un plano.' },
  ];
  return res;
}
