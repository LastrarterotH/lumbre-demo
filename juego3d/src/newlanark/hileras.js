/* ============================================================
   newlanark/hileras · fila 4 de la hoja: LAS HILERAS Y LA LADERA (docs/era18-plan.md, docs/era18-referencias.md)
   Las viviendas de los obreros hacia 1816-1820: hileras de arenisca parda en sillares, de tres pisos (EST), con techo a
   dos aguas de pizarra, los hastiales de piedra, las chimeneas de hogar en la cumbrera (una por medianera) y una puerta
   por casa que sube a los cuartos de las familias; delante, la calle de tierra, los huertos de coles y papas y el
   tendedero; detrás, la ladera arbolada.
   - A, Long Row (c. 1792, 42 vanos, firme): un tramo de 15 vanos, la calle, los huertos y el prado del tendedero;
   - B, dos hileras escalonadas en la ladera, con el muro de contención, la escalera, la calle entre ellas y la tienda
     de la aldea en el extremo de la de abajo (EST);
   - C, Caithness Row (c. 1792) en curva con la Counting House en su extremo (1810-16, firme) y, enfrente, la casa de
     Owen con su jardín (EST); el día de pago, la fila ante la ventanilla.
   Todas a 3 m por baldosa o cerca, con la gente a su tamaño real (1,9 m) junto a las puertas (2,1 m) y los árboles.
   Nada de vapor, gas ni ferrocarril: el humo es el de los hogares.
   Los ayudantes propios (la hilera, el techo a dos aguas con su hastial, la chimenea con sus cañones, el humo, el huerto,
   el tendedero, las gallinas) viven aquí abajo.
   ============================================================ */
import * as THREE from 'three';
import { NL, PAL, metros, pon, caja, propia, r2, O, h3, fundir, matTablas, matMundo, piedra, poligonos, texSillares, SILL_M, matPizarra, PIZ_M,
  ventanaGuillotina, puertaNL, enCara, techoPizarra, ladera, arbolNL, suelo, gente, animarTodo, matas } from './comun.js';

export const FILA = {
  titulo: '4 · Las hileras', lista: true, propio: true,
  sub: 'las viviendas de los obreros: hileras de arenisca parda de tres pisos con techo de pizarra, las chimeneas de hogar, la calle, los huertos, la tienda y la ladera arbolada. Cada tarjeta se encuadra sola; la gente, las puertas y los árboles, a su tamaño real',
};
export const ESCALA = { long: 3, escalonadas: 3.5, caithness: 3 };   // metros por baldosa

/* ---------- ayudantes ---------- */
const ALTO_ADULTO = 1.9;
function gentio(K, esc, par) {
  const M = metros(esc), k = ALTO_ADULTO / (0.8976 * esc);
  return (x, z, rot, op, y = 0) => { const o = gente(K, M(x), M(z), rot, op); o.scale.setScalar(k); o.position.y = M(y); o.userData.k = k; par.add(o); return o; };
}
/* el humo del hogar: bocanadas grises que suben de la chimenea y se abren con la brisa; en m */
function humo(K, esc, { sube = 6, ancho = 0.8, n = 6, vel = 0.16, deriva = [1.4, -0.5], semilla = 1 } = {}) {
  const M = metros(esc), g = new THREE.Group(), bolas = [];
  const mats = ['#e6e2da', '#d4cfc6', '#efece6'].map(c => K.mat(c, { transparent: true, opacity: 0.6, depthWrite: false }));
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(K.esfera(1, 0.5), mats[(i + semilla) % 3]); b.userData.f = i / n + h3(semilla, i) * 0.06; g.add(b); bolas.push(b); }
  const fase = h3(semilla, 9);
  const ver = t => bolas.forEach(b => {
    const f = ((b.userData.f + t * vel + fase) % 1 + 1) % 1, r = M(ancho * (0.35 + f * 1.25)) * (f < 0.8 ? Math.min(1, f * 6 + 0.25) : (1 - f) / 0.2);
    b.scale.setScalar(Math.max(0.0005, r)); b.position.set(M(deriva[0] * f * f * sube * 0.45), M(f * sube), M(deriva[1] * f * f * sube * 0.45));
  });
  ver(0); g.userData.vivo = true; g.userData.animar = t => ver(t);
  return g;
}
const matSillares = (K, tono) => matMundo(K, 'nl-sill-' + tono, texSillares(tono));   // el mismo material que piedra() de comun

/* una losa inclinada (el faldón de pizarra con su espesor): los cuatro vértices de arriba (en baldosas) y el espesor */
function losa(arriba, t, s) {
  const ab = arriba.map(([x, y, z]) => [x, y - t, z]), [a, b, c, d] = arriba, [e, f, g, h] = ab;
  return poligonos([[a, b, c, d], [h, g, f, e], [e, f, b, a], [f, g, c, b], [g, h, d, c], [h, e, a, d]], s);
}
/* el techo a dos aguas de pizarra (la cumbrera a lo largo de x): W × D, H el alto de la cumbrera sobre el alero (m);
   dos faldones con espesor, la cumbrera de plomo y los hastiales de sillares en los dos extremos. Base en y = 0 */
function techoDosAguas(K, esc, W, D, H, { vuelo = 0.3, vueloH = 0.2, tono = 'parda', hastiales = [true, true] } = {}) {
  const M = metros(esc), g = new THREE.Group(), k = H / (D / 2), a = M(W / 2 + vueloH), b = M(D / 2 + vuelo), y0 = -M(vuelo) * k, Hh = M(H), t = M(0.28), s = PIZ_M / esc;
  g.add(K.malla(losa([[-a, y0, b], [a, y0, b], [a, Hh, 0], [-a, Hh, 0]], t, s), matPizarra(K), O(0.002)));
  g.add(K.malla(losa([[a, y0, -b], [-a, y0, -b], [-a, Hh, 0], [a, Hh, 0]], t, s), matPizarra(K), O(0.002)));
  pon(g, caja(K, r2(2 * a + M(0.05)), r2(M(0.22)), r2(M(0.36)), NL.plomo, O(0.0012)), 0, Hh + M(0.02), 0);
  // los hastiales: el triángulo de piedra, metido 0,45 m (con sus sillares a la escala del mundo)
  const sh = new THREE.Shape(); sh.moveTo(-M(D / 2), 0); sh.lineTo(M(D / 2), 0); sh.lineTo(0, Hh - t * 0.6); sh.closePath();
  [-1, 1].forEach((sg, i) => {
    if (!hastiales[i]) return;
    const geo = new THREE.ExtrudeGeometry(sh, { depth: M(0.45), bevelEnabled: false }), uv = geo.getAttribute('uv');
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * esc / SILL_M, uv.getY(j) * esc / SILL_M);
    geo.rotateY(Math.PI / 2); const m = K.malla(propia(geo), matSillares(K, tono), O(0.0015)); m.position.x = sg > 0 ? M(W / 2) - M(0.45) : -M(W / 2); g.add(m);
  });
  g.userData.alto = H;
  return g;
}
/* la chimenea de hogar en la cumbrera: el macizo de sillares, su albardilla y los cañones de barro (n); en m, base en y = 0 */
function chimenea(K, esc, { largo = 1.8, fondo = 0.9, alto = 1.6, canones = 3, semilla = 1 } = {}) {
  const M = metros(esc), g = new THREE.Group();
  g.add(piedra(K, largo, alto, fondo, 0, alto / 2, 0, { tono: 'parda', esc, gr: 0.0015 }));
  g.add(piedra(K, largo + 0.2, 0.18, fondo + 0.2, 0, alto + 0.09, 0, { tono: 'crema', esc, gr: 0.0012 }));
  for (let i = 0; i < canones; i++) { const x = (i - (canones - 1) / 2) * (largo / canones), hc = 0.35 + h3(semilla, i) * 0.25; pon(g, K.malla(K.cilindro(r2(M(0.13)), r2(M(0.16)), r2(M(hc)), 7), ['#a9603f', '#b8714c', '#9a5638'][i % 3], O(0.0008)), M(x), M(alto + 0.18 + hc / 2), 0); }
  g.userData.boca = alto + 0.6;
  return g;
}

/* LA HILERA: `casas` casas de `vanos` vanos (de `paso` m) en fila a lo largo de x, de `pisos` pisos; la fachada (+z) con
   las ventanas de guillotina y una puerta por casa (en el vano `puerta`), el peldaño de piedra; el hastial del extremo +x
   con sus ventanitas; el techo a dos aguas y una chimenea en cada medianera y en cada hastial. `tienda`: la última casa
   es la tienda (la puerta ancha, dos vidrieras grandes y el letrero). Centrada en x; base en y = 0; el fondo, centrado
   en z. Devuelve el grupo con userData.bocas: [[x, y, z], ...] (m), donde sale el humo */
function hilera(K, op = {}) {
  const { esc = 3, casas = 4, vanos = 3, paso = 2.8, fondo = 8, pisos = 3, hB = 3.0, hP = 2.7, tono = 'parda', puerta = 1, tienda = false,
    hastiales = [true, true], semilla = 1, ventanasHastial = true } = op;
  const M = metros(esc), g = new THREE.Group(), L = casas * vanos * paso, alto = hB + hP * (pisos - 1), zf = fondo / 2, xf = L / 2;
  const marco = NL.areniscaL, yv = p => p === 0 ? 0.9 : hB + (p - 1) * hP + 0.7, hv = p => p === pisos - 1 ? 1.2 : 1.35;
  g.add(piedra(K, L, alto, fondo, 0, alto / 2, 0, { tono, esc, gr: 0.003 }));
  g.add(piedra(K, L + 0.16, 0.6, fondo + 0.16, 0, 0.3, 0, { tono: 'parda', esc, gr: 0.0015 }));                      // el zócalo
  g.add(piedra(K, L + 0.24, 0.26, fondo + 0.3, 0, alto - 0.13, 0, { tono: 'crema', esc, gr: 0.0012 }));              // la cornisa del alero
  // las esquinas de sillares claros en el extremo que se ve
  if (hastiales[1]) for (let y = 0.6, i = 0; y < alto - 0.4; y += 0.55, i++) pon(g, piedra(K, i % 2 ? 0.5 : 0.8, 0.5, i % 2 ? 0.8 : 0.5, 0, 0, 0, { tono: 'crema', esc, gr: 0.0008 }), M(xf - (i % 2 ? 0.25 : 0.4) + 0.04), M(y + 0.25), M(zf - (i % 2 ? 0.4 : 0.25) + 0.04));
  const colPuerta = ['maderaD', '#5b4634', NL.verdeR, 'madera', NL.azulD];
  for (let c = 0; c < casas; c++) {
    const esTienda = tienda && c === casas - 1;
    for (let j = 0; j < vanos; j++) {
      const x = -xf + (c * vanos + j + 0.5) * paso;
      for (let p = 0; p < pisos; p++) {
        if (p === 0 && esTienda) continue;
        if (p === 0 && j === puerta) {
          enCara(g, puertaNL(K, 1.05, 2.15, { esc, marco, color: colPuerta[(c + semilla) % colPuerta.length] }), 'z', 1, zf, x, 0.05, esc);
          g.add(piedra(K, 1.6, 0.18, 0.6, x, 0.09, zf + 0.3, { tono: 'crema', esc, gr: 0.0008 }));                  // el peldaño
          continue;
        }
        enCara(g, ventanaGuillotina(K, 0.95, hv(p), { esc, marco }), 'z', 1, zf, x, yv(p), esc);
      }
    }
    if (esTienda) {   // la tienda: la puerta ancha de dos hojas, las dos vidrieras de muchos vidrios y el letrero
      const x0 = -xf + c * vanos * paso, w = vanos * paso;
      enCara(g, puertaNL(K, 1.5, 2.3, { esc, marco, color: NL.verdeR }), 'z', 1, zf, x0 + w / 2, 0.05, esc);
      [-1, 1].forEach(s => enCara(g, ventanaGuillotina(K, 1.6, 1.7, { esc, marco }), 'z', 1, zf, x0 + w / 2 + s * 2.6, 0.75, esc));
      pon(g, caja(K, r2(M(w - 0.6)), r2(M(0.55)), r2(M(0.08)), '#3f5a3e', O(0.001)), M(x0 + w / 2), M(2.75), M(zf + 0.06));
      for (let i = 0; i < 7; i++) pon(g, caja(K, r2(M(0.32 + h3(i, 4) * 0.25)), r2(M(0.16)), r2(M(0.02)), '#e9d9a6', { sinTinta: true }), M(x0 + w / 2 - 2.2 + i * 0.72), M(2.75), M(zf + 0.11));   // las letras pintadas
      g.add(piedra(K, 2.2, 0.18, 0.7, x0 + w / 2, 0.09, zf + 0.35, { tono: 'crema', esc, gr: 0.0008 }));
    }
  }
  if (hastiales[1] && ventanasHastial) for (let p = 0; p < Math.min(2, pisos); p++) enCara(g, ventanaGuillotina(K, 0.8, 1.1, { esc, marco }), 'x', 1, xf, -fondo / 4, yv(p) + 0.1, esc);
  // el techo y las chimeneas (una por medianera y una en cada hastial)
  const H = fondo / 2 * 0.84, te = techoDosAguas(K, esc, L, fondo, H, { tono, hastiales }); te.position.y = M(alto); g.add(te);
  const bocas = [], xs = [];
  if (hastiales[0]) xs.push(-xf + 0.7); for (let c = 1; c < casas; c++) xs.push(-xf + c * vanos * paso); if (hastiales[1]) xs.push(xf - 0.7);
  xs.forEach((x, i) => { const ch = chimenea(K, esc, { semilla: semilla + i, canones: 2 + ((i + semilla) % 2) }); ch.position.set(M(x), M(alto + H - 0.7), 0); g.add(ch); bocas.push([x, alto + H - 0.7 + ch.userData.boca, 0]); });
  g.userData.bocas = bocas; g.userData.largo = L; g.userData.alto = alto + H;
  return g;
}

/* el huerto: el murete de piedra seca, las hileras de coles (la col rizada, el kail) y los caballones de papas; w × d m */
function huerto(K, esc, w, d, { semilla = 1, puerta = true } = {}) {
  const M = metros(esc), g = new THREE.Group();
  g.add(suelo(K, w, d, 0, 0, { esc, tipo: 'calle', semilla }));
  pon(g, K.malla(K.caja(r2(M(w - 0.4)), 0.004, r2(M(d - 0.4))), '#8a6c4a', { sinTinta: true, sombra: false }), 0, 0.004, 0);
  // los muretes (en el del frente, el hueco de la entrada)
  const dique = (lw, ld, x, z) => g.add(piedra(K, lw, 0.85, ld, x, 0.42, z, { tono: 'parda', esc, gr: 0.0012 }));
  dique(w, 0.45, 0, -d / 2); dique(0.45, d, -w / 2, 0); dique(0.45, d, w / 2, 0);
  if (puerta) { dique(w / 2 - 0.7, 0.45, -w / 4 - 0.35, d / 2); dique(w / 2 - 0.7, 0.45, w / 4 + 0.35, d / 2); } else dique(w, 0.45, 0, d / 2);
  // la mitad de coles y la mitad de papas, con el sendero entre las dos
  const geo = K.esfera(1, 0.5), o = new THREE.Object3D(), filas = Math.floor((d - 1.2) / 0.7), porFila = Math.floor((w / 2 - 1) / 0.55);
  [['#4f7a5c', 0], ['#6a9469', 1], ['#3f6a4d', 2]].forEach(([c, t]) => {
    const im = K.instancias(geo, c, filas * porFila, { grosor: 0.001 }); let n = 0;
    for (let f = 0; f < filas; f++) for (let k = 0; k < porFila; k++) { const r = M(0.26 + h3(semilla, f * 9 + k, t) * 0.12); o.position.set(M(-w / 2 + 0.8 + k * 0.55 + (t - 1) * 0.12), r * 0.6, M(-d / 2 + 0.9 + f * 0.7 + (t - 1) * 0.1)); o.scale.set(r, r * 0.8, r); o.updateMatrix(); im.setMatrixAt(n++, o.matrix); }
    im.count = n; im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  for (let f = 0; f < filas; f++) {
    pon(g, K.malla(K.caja(r2(M(w / 2 - 1.2)), r2(M(0.25)), r2(M(0.4))), '#7a5a3a', { grosor: 0.001 }), M(w / 4 + 0.2), M(0.12), M(-d / 2 + 0.9 + f * 0.7));
    pon(g, K.malla(K.caja(r2(M(w / 2 - 1.4)), r2(M(0.18)), r2(M(0.3))), f % 2 ? '#6f9a4f' : '#7fa85c', { sinTinta: true }), M(w / 4 + 0.2), M(0.32), M(-d / 2 + 0.9 + f * 0.7));
  }
  return g;
}
/* el tendedero entre postes con la ropa que la brisa mueve (camisas, enaguas, medias, una sábana); a lo largo de x, en m */
function tendedero(K, esc, L = 8, { alto = 1.9, semilla = 1 } = {}) {
  const M = metros(esc), g = new THREE.Group(), prendas = [];
  [-L / 2, 0, L / 2].forEach(x => pon(g, caja(K, r2(M(0.1)), r2(M(alto + 0.2)), r2(M(0.1)), NL.maderaD, O(0.001)), M(x), M((alto + 0.2) / 2), 0));
  pon(g, K.malla(K.cilindro(r2(M(0.012)), r2(M(0.012)), r2(M(L)), 3), '#d9cfb8', { sinTinta: true }), 0, M(alto), 0).rotation.z = Math.PI / 2;
  const tipos = [[0.55, 0.75, NL.algodon, true], [0.5, 0.65, NL.lino, true], [0.24, 0.5, NL.gris, false], [1.4, 1.0, '#f3eee2', false], [0.6, 0.8, NL.azul, false], [0.55, 0.9, NL.rojoR, false], [0.5, 0.65, NL.linoD, true], [0.24, 0.5, NL.pardo, false]];
  for (let x = -L / 2 + 0.6, i = 0; x < L / 2 - 0.4; i++) {
    const [w, h, c, mangas] = tipos[(i + semilla) % tipos.length]; if (x + w > L / 2 - 0.3) break;
    const pv = new THREE.Group(); pv.position.set(M(x + w / 2), M(alto), 0);
    pon(pv, K.malla(K.caja(r2(M(w)), r2(M(h)), r2(M(0.02))), c, O(0.0006)), 0, -M(h / 2), 0);
    if (mangas) [-1, 1].forEach(s => pon(pv, K.malla(K.caja(r2(M(0.18)), r2(M(0.35)), r2(M(0.02))), c, { sinTinta: true }), s * M(w / 2 + 0.07), -M(0.18), 0));
    g.add(pv); prendas.push(pv); x += w + 0.25;
  }
  g.userData.vivo = true; g.userData.animar = t => prendas.forEach((p, i) => { p.rotation.x = -0.12 - 0.13 * Math.sin(t * 1.7 + i * 0.9 + semilla); p.rotation.z = 0.04 * Math.sin(t * 1.3 + i); });
  return g;
}
/* la gallina (blanca, parda o negra) que picotea; en m */
function gallina(K, esc, color = '#efe8da', semilla = 1) {
  const M = metros(esc), g = new THREE.Group(), cu = new THREE.Group(); g.add(cu);
  const b = K.malla(K.esfera(1, 0.5), color, O(0.0006)); b.scale.set(M(0.17), M(0.15), M(0.22)); b.position.y = M(0.22); cu.add(b);
  pon(cu, K.malla(K.esfera(1, 0.4), color, { sinTinta: true }), 0, M(0.3), -M(0.2)).scale.set(M(0.1), M(0.14), M(0.08));   // la cola
  const ca = new THREE.Group(); ca.position.set(0, M(0.3), M(0.17)); cu.add(ca);
  pon(ca, K.malla(K.esfera(r2(M(0.08)), 0.5), color, O(0.0005)), 0, M(0.06), M(0.03));
  pon(ca, caja(K, r2(M(0.03)), r2(M(0.06)), r2(M(0.08)), '#c4352a', { sinTinta: true }), 0, M(0.15), M(0.03));
  pon(ca, K.malla(K.cono(r2(M(0.025)), r2(M(0.07)), 4), '#d9a93a', { sinTinta: true }), 0, M(0.05), M(0.12)).rotation.x = Math.PI / 2;
  [-0.05, 0.05].forEach(x => pon(g, K.malla(K.cilindro(r2(M(0.012)), r2(M(0.012)), r2(M(0.12)), 3), '#d9a93a', { sinTinta: true }), M(x), M(0.06), 0));
  g.userData.vivo = true; g.userData.animar = t => { const c = (t * 0.5 + h3(semilla, 1)) % 1; ca.rotation.x = c < 0.3 ? Math.sin(c / 0.3 * Math.PI) * 1.1 : 0; };
  return g;
}
/* la pila de turba (los panes oscuros apilados contra un muro, con su techito de tepes); w en m, a lo largo de x */
function pilaTurba(K, esc, w = 2.4, { alto = 1.3 } = {}) {
  const M = metros(esc), g = new THREE.Group(), cols = ['#4a3626', '#5a4330', '#3d2d20'];
  for (let f = 0; f < 4; f++) for (let i = 0; i < Math.floor(w / 0.4) - f; i++) pon(g, caja(K, r2(M(0.36)), r2(M(alto / 4 - 0.02)), r2(M(0.9 - f * 0.12)), cols[(i + f) % 3], O(0.0006)), M(-w / 2 + 0.2 + i * 0.4 + f * 0.2), M(f * alto / 4 + alto / 8), 0);
  return g;
}
/* el barril y el balde de madera */
function barril(K, esc, { r = 0.32, h = 0.8 } = {}) {
  const M = metros(esc), g = new THREE.Group();
  pon(g, K.malla(K.cilindro(r2(M(r * 0.92)), r2(M(r * 0.92)), r2(M(h)), 10), NL.madera, O(0.0008)), 0, M(h / 2), 0);
  [0.15, 0.85].forEach(f => { const a = K.malla(K.toro(r2(M(r * 0.93)), r2(M(0.025)), Math.PI * 2, 0.5), NL.hierro, { sinTinta: true }); a.rotation.x = Math.PI / 2; a.position.y = M(h * f); g.add(a); });
  return g;
}
/* el banco de tablas junto a la puerta */
function banco(K, esc, L = 1.6) {
  const M = metros(esc), g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(M(L)), r2(M(0.08)), r2(M(0.4))), matTablas(K, M(L), M(0.4), 'madera'), O(0.0008)), 0, M(0.45), 0);
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(0.08)), r2(M(0.42)), r2(M(0.36)), NL.maderaD, O(0.0006)), s * M(L / 2 - 0.15), M(0.21), 0));
  return g;
}
/* la carretilla de mano con sus sacos */
function carretilla(K, esc) {
  const M = metros(esc), g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(M(1.2)), r2(M(0.45)), r2(M(0.8))), matTablas(K, M(1.2), M(0.8), 'madera'), O(0.001)), 0, M(0.6), 0);
  const ru = K.malla(K.cilindro(r2(M(0.36)), r2(M(0.36)), r2(M(0.08)), 12), NL.maderaD, O(0.0008)); ru.rotation.x = Math.PI / 2; ru.position.set(M(0.7), M(0.36), 0); g.add(ru);
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(1.7)), r2(M(0.07)), r2(M(0.07)), NL.madera, O(0.0008)), -M(0.4), M(0.68), s * M(0.32)));
  [0, 1].forEach(i => pon(g, K.malla(K.esfera(1, 0.5), NL.arpillera, O(0.0008)), M(-0.2 + i * 0.4), M(0.95), 0).scale.set(M(0.28), M(0.3), M(0.3)));
  return g;
}
/* el pozo de piedra con su torno y el balde */
function pozo(K, esc) {
  const M = metros(esc), g = new THREE.Group();
  g.add(piedra(K, 1.6, 0.8, 1.6, 0, 0.4, 0, { tono: 'parda', esc, gr: 0.0012 }));
  pon(g, K.malla(K.caja(r2(M(1.1)), 0.004, r2(M(1.1))), NL.hueco, { sinTinta: true }), 0, M(0.81), 0);
  [-1, 1].forEach(s => pon(g, caja(K, r2(M(0.12)), r2(M(1.5)), r2(M(0.12)), NL.maderaD, O(0.0008)), s * M(0.75), M(1.35), 0));
  const ej = K.malla(K.cilindro(r2(M(0.08)), r2(M(0.08)), r2(M(1.6)), 6), NL.madera, O(0.0008)); ej.rotation.z = Math.PI / 2; ej.position.y = M(1.85); g.add(ej);
  pon(g, K.malla(K.cilindro(r2(M(0.012)), r2(M(0.012)), r2(M(0.7)), 3), '#cbbf9f', { sinTinta: true }), 0, M(1.5), 0);
  pon(g, K.malla(K.cilindro(r2(M(0.15)), r2(M(0.12)), r2(M(0.25)), 8), NL.madera, O(0.0006)), 0, M(1.1), 0);
  const tch = techoPizarra(K, 2.0, 0.9, 0.5, { esc, vuelo: 0.05 }); tch.position.y = M(2.0); g.add(tch);
  return g;
}
/* el aro de un niño que rueda (lo empuja un palito) */
function aro(K, esc) {
  const M = metros(esc), g = new THREE.Group();
  const a = K.malla(K.toro(r2(M(0.36)), r2(M(0.025)), Math.PI * 2, 0.6), NL.maderaL, { sinTinta: true }); a.position.y = M(0.37); g.add(a); g.userData.aro = a;
  return g;
}
/* los árboles a su alto real (H en m) */
const arbol = (K, esc, tipo, H, semilla) => arbolNL(K, tipo, H / esc / 0.85, semilla);
/* el humo de las chimeneas de una hilera puesta en (px, pz) con giro ry; no todas humean (unas casas no han encendido) */
function humos(K, esc, hil, px, pz, ry, vivos, { y = 0, cuantas = 0.7, semilla = 1 } = {}) {
  const M = metros(esc), c = Math.cos(ry), s = Math.sin(ry);
  hil.userData.bocas.forEach(([x, yb, z], i) => {
    if (h3(semilla, i, 5) > cuantas) return;
    const hu = humo(K, esc, { semilla: semilla * 7 + i, sube: 6 + h3(i, semilla) * 3, ancho: 0.75 }); hu.position.set(M(px + c * x + s * z), M(y + yb), M(pz - s * x + c * z)); vivos.add(hu);
  });
}

/* ============================================================
   A · LONG ROW: UNA HILERA LARGA DE TRES PISOS (a 3 m por baldosa)
   Un tramo de 15 de sus 42 vanos (cinco casas de tres vanos; la hilera sigue más allá del borde izquierdo), con su
   hastial a la derecha. Delante, la calle de tierra; al otro lado, los huertos de coles y papas con sus muretes y el
   prado del tendedero con el pozo; detrás, la ladera de robles.
   ============================================================ */
const EA = 3;
function longRow(K) {
  const esc = EA, M = metros(esc), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group(), P = gentio(K, esc, gente_);
  const X0 = -23, X1 = 25, FONDO = 8.4, ZF = -4, ZB = ZF - FONDO, CALLE = { z0: -4, z1: 1.5 }, Z1 = 14, ZL = -21;
  const hil = hilera(K, { esc, casas: 5, fondo: FONDO, pisos: 3, hastiales: [false, true], semilla: 2 }), L = hil.userData.largo, cx = X0 + L / 2;
  hil.position.set(M(cx), 0, M(ZF - FONDO / 2)); pieza.add(hil);
  humos(K, esc, hil, cx, ZF - FONDO / 2, 0, vivos, { semilla: 3, cuantas: 0.75 });
  // el suelo: el patio de atrás, la calle, el prado de delante; la ladera detrás
  g.add(suelo(K, X1 - X0, ZF - ZB + 2.5, (X0 + X1) / 2, (ZF + ZB - 2.5) / 2, { esc, tipo: 'calle', semilla: 1 }));
  g.add(suelo(K, X1 - X0, CALLE.z1 - CALLE.z0, (X0 + X1) / 2, (CALLE.z0 + CALLE.z1) / 2, { esc, tipo: 'calle', semilla: 2 }));
  pon(g, K.malla(K.caja(r2(M(X1 - X0)), 0.004, r2(M(1.6))), NL.camino, { sinTinta: true, sombra: false }), M((X0 + X1) / 2), 0.004, M(CALLE.z0 + 0.8));   // la vereda pisada junto a las puertas
  for (let i = 0; i < 16; i++) pon(g, K.malla(K.caja(r2(M(1.2 + h3(i, 2) * 2.5)), 0.003, r2(M(0.12))), '#b4a280', { sinTinta: true, sombra: false }), M(X0 + 1 + h3(i, 1) * (X1 - X0 - 2)), 0.005, M(CALLE.z0 + 2.3 + h3(i, 3) * 2.6));   // las huellas de las ruedas
  g.add(suelo(K, X1 - X0, Z1 - CALLE.z1, (X0 + X1) / 2, (CALLE.z1 + Z1) / 2, { esc, tipo: 'prado', flores: 3, semilla: 4 }));
  const zl = ZB - 2.5;
  g.add(ladera(K, X1 - X0, [[zl, 0], [zl - 1.5, 0.8], [zl - 4, 3.2], [zl - 6.5, 5.6], [ZL, 7.5]], (X0 + X1) / 2, { esc }));
  const yL = z => { const d = zl - z; return d < 1.5 ? d * 0.53 : d < 4 ? 0.8 + (d - 1.5) * 0.96 : 3.2 + (d - 4) * 0.96; };
  for (let i = 0; i < 15; i++) { const x = X0 + 1 + h3(i, 11) * (X1 - X0 - 2), z = zl - 1 - h3(i, 12) * (zl - ZL - 1.6), a = arbol(K, esc, ['roble', 'fresno', 'haya', 'abedul', 'roble'][i % 5], 9 + h3(i, 13) * 5, i + 1); a.position.set(M(x), M(yL(z)) - 0.02, M(z)); g.add(a); }
  g.add(matas(K, X1 - X0 - 2, 5, (X0 + X1) / 2, zl - 3, { esc, semilla: 3, n: 40, yDe: yL }));
  // los huertos de delante, al otro lado de la calle, y el prado del tendedero con el pozo
  [[-18.5, 6, 1], [-10.2, 7.4, 2], [-2.6, 6.6, 3]].forEach(([x, w, s]) => { const h = huerto(K, esc, w, 9, { semilla: s }); h.position.set(M(x), 0, M(CALLE.z1 + 0.4 + 4.5)); g.add(h); });
  const t1 = tendedero(K, esc, 9, { semilla: 1 }); t1.position.set(M(10), 0, M(5)); vivos.add(t1);
  const t2 = tendedero(K, esc, 7, { semilla: 4 }); t2.position.set(M(11), 0, M(9.5)); vivos.add(t2);
  const pz = pozo(K, esc); pz.position.set(M(18.5), 0, M(4.2)); g.add(pz);
  [[5.4, 11.6, 0.1], [7.8, 12.2, -0.1]].forEach(([x, z, r], i) => { const s = K.malla(K.caja(r2(M(2.0)), 0.004, r2(M(1.4))), i ? NL.algodon : '#f1ece0', O(0.0006)); s.position.set(M(x), 0.006, M(z)); s.rotation.y = r; g.add(s); });
  // lo de la calle: la turba contra el hastial, el barril del agua de lluvia, los bancos, la carretilla
  const tb = pilaTurba(K, esc, 2.8); tb.position.set(M(cx + L / 2 + 0.6), 0, M(ZF - 3)); tb.rotation.y = Math.PI / 2; g.add(tb);
  const br = barril(K, esc); br.position.set(M(cx + L / 2 + 0.5), 0, M(ZF - 0.6)); g.add(br);
  [[X0 + 5.2], [X0 + 22]].forEach(([x]) => { const b = banco(K, esc); b.position.set(M(x), 0, M(ZF + 0.5)); g.add(b); });
  const ca = carretilla(K, esc); ca.position.set(M(X0 + 30), 0, M(CALLE.z0 + 3.2)); ca.rotation.y = 0.4; g.add(ca);
  [[23.6, 3.0], [-23 + 1.2, 12.5]].forEach(([x, z], i) => { const a = arbol(K, esc, i % 2 ? 'abedul' : 'fresno', 7 + i, 50 + i); a.position.set(M(x), 0, M(z)); g.add(a); });
  // las gallinas
  [[6.2, 3.0, '#efe8da'], [7.0, 3.6, '#a8774a'], [5.4, 4.1, '#efe8da'], [8.2, 2.7, '#3a332e']].forEach(([x, z, c], i) => { const ga = gallina(K, esc, c, i + 1); ga.position.set(M(x), 0, M(z)); ga.rotation.y = h3(i, 7) * 6; vivos.add(ga); });
  // la gente: el viejo en el banco, la vecina que conversa, la que trae agua del pozo, la que tiende, el que carga
  // turba, la que cava el huerto, y los niños con el aro y la pelota en la calle
  P(X0 + 5.0, ZF + 0.55, 0, { tipo: 'obrero', semilla: 4, pose: 'sentado' }, 0);
  P(X0 + 6.6, ZF + 1.4, -2.4, { tipo: 'obrera', semilla: 5, pose: 'narrar' });
  P(X0 + 21.6, ZF + 0.55, 0.2, { tipo: 'obrera', semilla: 6, pose: 'sentado' }); P(X0 + 23.2, ZF + 0.8, -0.6, { tipo: 'obrera', semilla: 7, pose: 'quieto' });
  P(16.6, 4.6, -1.6, { tipo: 'obrera', semilla: 8, pose: 'cargar' });
  P(12.2, 5.8, Math.PI, { tipo: 'obrera', semilla: 9, pose: 'ofrendar' });
  P(cx + L / 2 + 1.6, ZF - 1.4, -Math.PI / 2, { tipo: 'obrero', semilla: 10, pose: 'cargar' });
  P(-10.4, 7.2, 0.5, { tipo: 'obrero', semilla: 11, pose: 'labrar' });
  P(-3.2, 7.6, -0.4, { tipo: 'nina', semilla: 12, pose: 'agachado' });
  // los niños: una con el aro que corre por la calle; dos que juegan a la pelota
  const ninaAro = P(0, 0, Math.PI / 2, { tipo: 'nina', semilla: 13, pose: 'andar' }), ar = aro(K, esc); vivos.add(ar);
  const XA = X0 + 2, span = X1 - 2 - XA;
  const correr = t => { const s = ((t * 2.2) % span + span) % span, x = XA + s, k = ninaAro.userData.k * Math.max(0.001, Math.min(1, s / 2, (span - s) / 2)); ninaAro.position.set(M(x), 0, M(CALLE.z0 + 3.6)); ninaAro.scale.setScalar(k); ar.position.set(M(x + 1.1), 0, M(CALLE.z0 + 3.7)); ar.scale.setScalar(k / ninaAro.userData.k); ar.userData.aro.rotation.z = -t * 6; };
  correr(3); gente_.userData.animar = t => correr(3 + t);
  P(4.0, CALLE.z0 + 2.4, 2.6, { tipo: 'nino', semilla: 14, pose: 'bailar' }); P(1.4, CALLE.z0 + 1.6, -0.6, { tipo: 'nino', semilla: 15, pose: 'quieto' });
  const pel = K.malla(K.esfera(r2(M(0.12)), 0.5), '#8a5a34', O(0.0006)); pel.position.set(M(2.7), M(0.12), M(CALLE.z0 + 2.0)); g.add(pel);
  return { g, vivos, gente: gente_, pieza };
}

/* ============================================================
   B · DOS HILERAS ESCALONADAS EN LA LADERA Y LA TIENDA (a 3,5 m por baldosa)
   La de abajo da al frente, partida por un pasaje, con la tienda de la aldea en su extremo derecho; detrás corre la
   calle, al pie del muro de contención, y una escalera de piedra sube a la terraza de la hilera de arriba, 4 m más
   alta. Más arriba, la ladera con su bosque.
   ============================================================ */
const EB = 3.5;
function escalonadas(K) {
  const esc = EB, M = metros(esc), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group(), P = gentio(K, esc, gente_);
  const X0 = -25, X1 = 26, Z1 = 15, ALTA = 4.2, MURO_Z = -10, ARR = { zf: -13.2, fondo: 8.4 }, ABJ = { zf: 4.6, fondo: 8.4 }, ZL = -34;
  // la terraza alta (un bloque de tierra con su muro de contención de sillares) y la calle de abajo
  const zt0 = -26;
  g.add(suelo(K, X1 - X0, Z1 - MURO_Z, (X0 + X1) / 2, (MURO_Z + Z1) / 2, { esc, tipo: 'calle', semilla: 2 }));
  const terr = new THREE.Group();
  terr.add(ladera(K, X1 - X0, [[MURO_Z - 0.6, ALTA], [zt0, ALTA], [zt0 - 0.01, ALTA], [zt0 - 2, ALTA + 1.4], [zt0 - 5, ALTA + 4.2], [ZL, ALTA + 6.4]], (X0 + X1) / 2, { esc }));
  g.add(terr);
  g.add(piedra(K, X1 - X0, ALTA + 1.5, 0.9, (X0 + X1) / 2, (ALTA + 1.5) / 2 - 1.5 + 0.0, MURO_Z - 0.45, { tono: 'parda', esc, gr: 0.0025 }));
  g.add(piedra(K, X1 - X0, 0.85, 0.6, (X0 + X1) / 2, ALTA + 0.42, MURO_Z - 0.3, { tono: 'crema', esc, gr: 0.0015 }));   // el pretil
  pon(g, K.malla(K.caja(r2(M(X1 - X0)), 0.004, r2(M(MURO_Z - 0.9 - ARR.zf))), NL.camino, { sinTinta: true, sombra: false }), M((X0 + X1) / 2), M(ALTA) + 0.004, M((MURO_Z - 0.9 + ARR.zf) / 2));   // la vereda de arriba
  // la escalera de piedra: del pasaje de abajo sube contra el muro hasta la terraza
  const EX = 20.6, nE = 12, PX = -3.8;
  for (let i = 0; i < nE; i++) g.add(piedra(K, 1.8, (i + 1) * ALTA / nE, 0.42, EX + 0.0, (i + 1) * ALTA / nE / 2, MURO_Z + 0.42 * (nE - i) - 0.2 + 0.1, { tono: i % 2 ? 'crema' : 'arenisca', esc, gr: 0.0008 }));
  for (let i = 0; i < nE; i += 2) { const y = (i + 1) * ALTA / nE; pon(g, caja(K, r2(M(0.08)), r2(M(1.0)), r2(M(0.08)), NL.hierro, O(0.0006)), M(EX + 0.85), M(y + 0.5), M(MURO_Z + 0.42 * (nE - i) - 0.1)); }   // la baranda de hierro
  { const L = Math.hypot(ALTA, 0.42 * nE), r = caja(K, r2(M(0.07)), r2(M(0.07)), r2(M(L)), NL.hierroL, O(0.0006)); r.position.set(M(EX + 0.85), M(ALTA / 2 + 1.0), M(MURO_Z + 0.42 * nE / 2 + 0.1)); r.rotation.x = Math.atan2(ALTA, 0.42 * nE); g.add(r); }
  // la hilera de arriba (cinco casas, tres pisos) sobre la terraza
  const hA = hilera(K, { esc, casas: 5, fondo: ARR.fondo, pisos: 3, semilla: 5 }), LA = hA.userData.largo, xA = -2;
  hA.position.set(M(xA), M(ALTA), M(ARR.zf - ARR.fondo / 2)); pieza.add(hA);
  humos(K, esc, hA, xA, ARR.zf - ARR.fondo / 2, 0, vivos, { y: ALTA, semilla: 5, cuantas: 0.7 });
  // la hilera de abajo: dos casas a la izquierda, el pasaje, y una casa con la tienda a la derecha
  const hI = hilera(K, { esc, casas: 2, fondo: ABJ.fondo, pisos: 3, semilla: 1, ventanasHastial: false }), LI = hI.userData.largo, xI = X0 + LI / 2;
  hI.position.set(M(xI), 0, M(ABJ.zf - ABJ.fondo / 2)); pieza.add(hI);
  const hD = hilera(K, { esc, casas: 2, fondo: ABJ.fondo, pisos: 3, semilla: 3, tienda: true }), LD = hD.userData.largo, xD = PX + 2.6 + LD / 2;
  hD.position.set(M(xD), 0, M(ABJ.zf - ABJ.fondo / 2)); pieza.add(hD);
  humos(K, esc, hI, xI, ABJ.zf - ABJ.fondo / 2, 0, vivos, { semilla: 7, cuantas: 0.8 }); humos(K, esc, hD, xD, ABJ.zf - ABJ.fondo / 2, 0, vivos, { semilla: 9, cuantas: 0.8 });
  // los árboles de la ladera de arriba y los de delante
  const yT = z => { const d = zt0 - z; return d < 0 ? ALTA : d < 2 ? ALTA + d * 0.7 : d < 5 ? ALTA + 1.4 + (d - 2) * 0.93 : ALTA + 4.2 + (d - 5) * 0.73; };
  for (let i = 0; i < 16; i++) { const x = X0 + 1 + h3(i, 21) * (X1 - X0 - 2), z = zt0 + 1 - h3(i, 22) * (zt0 - ZL - 0.4), a = arbol(K, esc, ['roble', 'haya', 'fresno', 'abedul'][i % 4], 10 + h3(i, 23) * 5, i + 1); a.position.set(M(x), M(yT(z)) - 0.02, M(z)); g.add(a); }
  g.add(matas(K, X1 - X0 - 2, 6, (X0 + X1) / 2, zt0 - 4, { esc, semilla: 4, n: 40, yDe: yT }));
  [[X1 - 1.6, ABJ.zf + 0.6, 'fresno', 8], [X0 + 2, Z1 - 1.5, 'abedul', 7]].forEach(([x, z, t, H], i) => { const a = arbol(K, esc, t, H, 60 + i); a.position.set(M(x), 0, M(z)); g.add(a); });
  // delante de la hilera de abajo: la vereda, los huertitos con su cerca, y la tienda con sus barriles, sacos y la carretilla
  pon(g, K.malla(K.caja(r2(M(X1 - X0)), 0.004, r2(M(1.8))), NL.camino, { sinTinta: true, sombra: false }), M((X0 + X1) / 2), 0.004, M(ABJ.zf + 0.9));
  [[X0 + 4.4, 6.8, 1], [X0 + 12.6, 6.8, 2]].forEach(([x, w, s]) => { const h = huerto(K, esc, w, 7.2, { semilla: s + 4 }); h.position.set(M(x), 0, M(ABJ.zf + 2.2 + 3.6)); g.add(h); });
  const xT = xD + LD / 2 - 4.2;
  [[xT - 3.2, ABJ.zf + 1.0], [xT - 2.5, ABJ.zf + 1.6], [xT + 3.4, ABJ.zf + 0.9]].forEach(([x, z]) => { const b = barril(K, esc); b.position.set(M(x), 0, M(z)); g.add(b); });
  for (let i = 0; i < 3; i++) pon(g, K.malla(K.esfera(1, 0.5), i % 2 ? NL.arpillera : NL.arpilleraD, O(0.0008)), M(xT + 2.4 + i * 0.6), M(0.3), M(ABJ.zf + 1.4)).scale.set(M(0.32), M(0.38), M(0.3));
  const ca = carretilla(K, esc); ca.position.set(M(xT + 6.5), 0, M(ABJ.zf + 3.4)); ca.rotation.y = -0.6; g.add(ca);
  const tb = pilaTurba(K, esc, 2.4); tb.position.set(M(xD + LD / 2 + 0.6), 0, M(ABJ.zf - 2.6)); tb.rotation.y = Math.PI / 2; g.add(tb);
  const t1 = tendedero(K, esc, 7, { semilla: 2 }); t1.position.set(M(X0 + 9), M(ALTA), M(ARR.zf + 1.6)); vivos.add(t1);
  // la gente: la fila de la tienda, la tendera en la puerta, los que suben y bajan la escalera, los de la calle de
  // arriba, el que lleva la carretilla, niños en el pasaje
  [[xT - 1.0, ABJ.zf + 1.6, 'obrera', 1], [xT - 1.4, ABJ.zf + 2.6, 'obrera', 2], [xT - 0.8, ABJ.zf + 3.6, 'nina', 3], [xT - 1.6, ABJ.zf + 4.6, 'obrero', 4], [xT - 0.9, ABJ.zf + 5.6, 'obrera', 5]].forEach(([x, z, tipo, s]) => P(x, z, Math.PI + 0.1, { tipo, semilla: s, pose: 'quieto' }));
  P(xT + 0.4, ABJ.zf + 0.7, 0.2, { tipo: 'obrera', semilla: 11, pose: 'narrar' });
  P(xT + 5.6, ABJ.zf + 3.8, -2.0, { tipo: 'obrero', semilla: 6, pose: 'cargar' });
  P(EX, MURO_Z + 0.42 * 7, Math.PI, { tipo: 'obrera', semilla: 8, pose: 'andar' }, ALTA * 5 / nE + 0.05);
  P(EX - 0.1, MURO_Z + 0.42 * 2.5, Math.PI, { tipo: 'nino', semilla: 9, pose: 'andar' }, ALTA * 9.5 / nE);
  P(EX - 2.6, MURO_Z + 6.2, 0.6, { tipo: 'nino', semilla: 12, pose: 'bailar' }); P(EX - 1.0, MURO_Z + 7.4, -2.2, { tipo: 'nina', semilla: 13, pose: 'narrar' }); P(EX + 2.2, MURO_Z + 8.6, -2.6, { tipo: 'nino', semilla: 18, pose: 'agachado' });
  P(4.0, ARR.zf + 1.4, 0.4, { tipo: 'obrera', semilla: 14, pose: 'quieto' }, ALTA); P(5.3, ARR.zf + 1.9, -2.4, { tipo: 'obrera', semilla: 15, pose: 'narrar' }, ALTA);
  P(X0 + 8.4, ARR.zf + 1.2, Math.PI, { tipo: 'obrera', semilla: 16, pose: 'ofrendar' }, ALTA);
  P(-10.6, ABJ.zf + 6.0, 0.4, { tipo: 'obrero', semilla: 17, pose: 'labrar' });
  [[X0 + 17.4, ABJ.zf + 1.2, '#efe8da'], [X0 + 18.2, ABJ.zf + 1.8, '#a8774a'], [X0 + 16.6, ABJ.zf + 2.3, '#efe8da']].forEach(([x, z, c], i) => { const ga = gallina(K, esc, c, i + 4); ga.position.set(M(x), 0, M(z)); ga.rotation.y = h3(i, 3) * 6; vivos.add(ga); });
  return { g, vivos, gente: gente_, pieza };
}

/* ============================================================
   C · CAITHNESS ROW EN CURVA, LA COUNTING HOUSE Y LA CASA DE OWEN (a 3 m por baldosa)
   La hilera sigue la curva del camino; en su extremo, la Counting House, la oficina de la fábrica, donde se paga; frente
   a ella, la casa de Owen con su jardín cercado. Es día de pago y los obreros hacen fila ante la puerta.
   ============================================================ */
const EC = 3;
function caithness(K) {
  const esc = EC, M = metros(esc), g = new THREE.Group(), vivos = new THREE.Group(), gente_ = new THREE.Group(), pieza = new THREE.Group(), P = gentio(K, esc, gente_);
  const X0 = -27, X1 = 27, Z0 = -24, Z1 = 22, C = { x: -6, z: 36 }, R = 46, FONDO = 8.4, W = 8.4, DT = W / R;
  const enArco = (th, r = R) => [C.x + r * Math.sin(th), C.z - r * Math.cos(th)];
  // el suelo, el camino en curva (un anillo) y la ladera de atrás
  g.add(suelo(K, X1 - X0, Z1 - Z0 + 0, (X0 + X1) / 2, (Z0 + Z1) / 2, { esc, tipo: 'prado', flores: 2, semilla: 5 }));
  const th0 = -0.62, th1 = 0.62, anillo = (r0, r1, color, y) => { const geo = new THREE.RingGeometry(M(r0), M(r1), 48, 1, Math.PI / 2 - th1, th1 + 0.5); geo.rotateX(-Math.PI / 2); const m = K.malla(propia(geo), color, { sinTinta: true, sombra: false }); m.position.set(M(C.x), y, M(C.z)); return m; };
  g.add(anillo(R - FONDO / 2 - 6.8, R - FONDO / 2, '#cbbd9d', 0.004)); g.add(anillo(R - FONDO / 2 - 1.6, R - FONDO / 2, NL.camino, 0.006));
  // la ladera de atrás con su bosque (recta: queda detrás de la curva)
  const zl = -17.5; g.add(ladera(K, X1 - X0, [[zl, 0], [zl - 1.5, 0.9], [zl - 4, 3.6], [Z0, 5.4]], (X0 + X1) / 2, { esc }));
  const yL = z => { const d = zl - z; return d < 0 ? 0 : d < 1.5 ? d * 0.6 : d < 4 ? 0.9 + (d - 1.5) * 1.08 : 3.6 + (d - 4) * 0.9; };
  for (let i = 0; i < 12; i++) { const x = X0 + 1 + h3(i, 31) * (X1 - X0 - 2), z = zl - 0.8 - h3(i, 32) * (zl - Z0 - 1.2), a = arbol(K, esc, ['roble', 'fresno', 'haya', 'abedul'][i % 4], 9 + h3(i, 33) * 5, i + 1); a.position.set(M(x), M(yL(z)) - 0.02, M(z)); g.add(a); }
  // Caithness Row: cinco casas de tres vanos, cada una girada sobre la curva (las chimeneas tapan las juntas)
  const nC = 5, ths = [...Array(nC)].map((_, i) => th0 + 0.1 + (i + 0.5) * DT);
  ths.forEach((th, i) => {
    const h = hilera(K, { esc, casas: 1, paso: (W + 0.5) / 3, fondo: FONDO, pisos: 3, semilla: i + 1, hastiales: [true, false], ventanasHastial: false }), [x, z] = enArco(th);
    h.position.set(M(x), 0, M(z)); h.rotation.y = -th; pieza.add(h);
    humos(K, esc, h, x, z, -th, vivos, { semilla: 11 + i, cuantas: 0.6 });
  });
  // la Counting House en el extremo de la curva: dos pisos, tres vanos, la puerta con su abanico de vidrio y el techo a
  // cuatro aguas de pizarra; la ventanilla del pago
  const thC = ths[nC - 1] + DT / 2 + 5.4 / R, [cx, cz] = enArco(thC), ch = new THREE.Group(), CW = 10.8, CD = FONDO + 0.6, CA = 3.2 + 3.0;
  ch.add(piedra(K, CW, CA, CD, 0, CA / 2, 0, { tono: 'arenisca', esc, gr: 0.003 }));
  ch.add(piedra(K, CW + 0.16, 0.6, CD + 0.16, 0, 0.3, 0, { tono: 'parda', esc, gr: 0.0015 }));
  ch.add(piedra(K, CW + 0.3, 0.3, CD + 0.3, 0, CA - 0.15, 0, { tono: 'crema', esc, gr: 0.0012 }));
  pon(ch, caja(K, r2(M(CW + 0.1)), r2(M(0.16)), r2(M(0.12)), NL.areniscaL, O(0.001)), 0, M(3.15), M(CD / 2 + 0.06));
  enCara(ch, puertaNL(K, 1.2, 2.3, { esc, color: NL.verdeR }), 'z', 1, CD / 2, 0, 0.05, esc);
  { const ab = K.malla(propia(new THREE.CylinderGeometry(M(0.75), M(0.75), M(0.08), 14, 1, false, -Math.PI / 2, Math.PI)), NL.vidrio, O(0.0008)); ab.rotation.x = Math.PI / 2; ab.position.set(0, M(2.55), M(CD / 2 + 0.06)); ch.add(ab);
    for (let i = 0; i < 5; i++) { const a = Math.PI * (i + 0.5) / 5, r = caja(K, r2(M(0.04)), r2(M(0.7)), r2(M(0.04)), NL.marco, { sinTinta: true }); r.position.set(M(Math.cos(a) * 0.35), M(2.55 + Math.sin(a) * 0.35), M(CD / 2 + 0.11)); r.rotation.z = a - Math.PI / 2; ch.add(r); } }
  ch.add(piedra(K, 2.0, 0.36, 1.0, 0, 0.18, CD / 2 + 0.5, { tono: 'crema', esc, gr: 0.0008 })); ch.add(piedra(K, 1.6, 0.18, 0.6, 0, 0.45, CD / 2 + 0.3, { tono: 'crema', esc, gr: 0.0008 }));
  [-3.4, 3.4].forEach(x => { enCara(ch, ventanaGuillotina(K, 1.1, 1.6, { esc }), 'z', 1, CD / 2, x, 0.85, esc); });
  [-3.4, 0, 3.4].forEach(x => enCara(ch, ventanaGuillotina(K, 1.1, 1.6, { esc }), 'z', 1, CD / 2, x, 3.85, esc));
  [-2.2, 2.2].forEach(z => [0.85, 3.85].forEach(y => enCara(ch, ventanaGuillotina(K, 1.1, 1.6, { esc }), 'x', 1, CW / 2, z, y, esc)));
  const tc = techoPizarra(K, CW, CD, 3.6, { esc, vuelo: 0.35 }); tc.position.y = M(CA); ch.add(tc);
  [-1, 1].forEach(s => { const c2 = chimenea(K, esc, { largo: 1.2, canones: 2, semilla: 30 + s }); c2.position.set(s * M(CW / 2 - 1.6), M(CA + 1.6), 0); ch.add(c2); });
  ch.position.set(M(cx), 0, M(cz)); ch.rotation.y = -thC; pieza.add(ch);
  [-1, 1].forEach((s, i) => { const hu = humo(K, esc, { semilla: 40 + i, sube: 7 }), c = Math.cos(-thC), sn = Math.sin(-thC), lx = s * (CW / 2 - 1.6); hu.position.set(M(cx + c * lx), M(CA + 1.6 + 2.4), M(cz - sn * lx)); if (i) vivos.add(hu); });
  // la casa de Owen, frente a la Counting House: dos pisos, cinco vanos, la puerta al centro con escalinata, el techo a
  // cuatro aguas; el jardín cercado con su portón, sus árboles y el sendero
  const ow = new THREE.Group(), OW = 14, OD = 9, OA = 3.4 + 3.1, ox = -8, oz = 17;
  ow.add(piedra(K, OW, OA, OD, 0, OA / 2, 0, { tono: 'crema', esc, gr: 0.003 }));
  ow.add(piedra(K, OW + 0.16, 0.7, OD + 0.16, 0, 0.35, 0, { tono: 'arenisca', esc, gr: 0.0015 }));
  ow.add(piedra(K, OW + 0.3, 0.3, OD + 0.3, 0, OA - 0.15, 0, { tono: 'arenisca', esc, gr: 0.0012 }));
  enCara(ow, puertaNL(K, 1.2, 2.4, { esc, color: '#3b3a3a' }), 'z', 1, OD / 2, 0, 0.75, esc);
  for (let i = 0; i < 3; i++) ow.add(piedra(K, 2.6 - i * 0.4, 0.25, 0.5, 0, 0.125 + i * 0.25, OD / 2 + 1.3 - i * 0.45, { tono: 'arenisca', esc, gr: 0.0008 }));
  [-4.8, -2.4, 2.4, 4.8].forEach(x => enCara(ow, ventanaGuillotina(K, 1.15, 1.75, { esc }), 'z', 1, OD / 2, x, 1.05, esc));
  [-4.8, -2.4, 0, 2.4, 4.8].forEach(x => enCara(ow, ventanaGuillotina(K, 1.15, 1.65, { esc }), 'z', 1, OD / 2, x, 4.2, esc));
  [-2.2, 2.2].forEach(z => [1.05, 4.2].forEach(y => enCara(ow, ventanaGuillotina(K, 1.15, 1.65, { esc }), 'x', 1, OW / 2, z, y, esc)));
  const to = techoPizarra(K, OW, OD, 3.8, { esc, vuelo: 0.4 }); to.position.y = M(OA); ow.add(to);
  [-1, 1].forEach(s => { const c2 = chimenea(K, esc, { largo: 1.4, canones: 2, semilla: 50 + s }); c2.position.set(s * M(OW / 2 - 2.4), M(OA + 1.4), 0); ow.add(c2); });
  ow.position.set(M(ox), 0, M(oz - OD / 2)); ow.rotation.y = 0; pieza.add(ow);
  { const hu = humo(K, esc, { semilla: 61, sube: 6 }); hu.position.set(M(ox + OW / 2 - 2.4), M(OA + 1.4 + 2.2), M(oz - OD / 2)); vivos.add(hu); }
  // el jardín de Owen: el muro bajo con sus pilares y el portón, el césped, los rosales, el sendero de grava y un banco
  const jz0 = oz + 0.2, jz1 = Z1 - 0.6, jx0 = ox - OW / 2 - 1.8, jx1 = ox + OW / 2 + 1.8;
  pon(g, K.malla(K.caja(r2(M(jx1 - jx0)), 0.004, r2(M(jz1 - jz0))), '#a9c97f', { sinTinta: true, sombra: false }), M((jx0 + jx1) / 2), 0.005, M((jz0 + jz1) / 2));
  pon(g, K.malla(K.caja(r2(M(1.8)), 0.004, r2(M(jz1 - jz0))), NL.grava, { sinTinta: true, sombra: false }), M(ox), 0.007, M((jz0 + jz1) / 2));
  g.add(piedra(K, jx1 - jx0, 1.0, 0.45, (jx0 + jx1) / 2, 0.5, jz1, { tono: 'parda', esc, gr: 0.0012 }));
  g.add(piedra(K, 0.45, 1.0, jz1 - jz0, jx0, 0.5, (jz0 + jz1) / 2, { tono: 'parda', esc, gr: 0.0012 }));
  [-1, 1].forEach(s => { g.add(piedra(K, 0.7, 1.7, 0.7, ox + s * 1.4, 0.85, jz1, { tono: 'arenisca', esc, gr: 0.0012 })); pon(g, K.malla(K.esfera(r2(M(0.25)), 0.6), NL.areniscaL, O(0.0008)), M(ox + s * 1.4), M(1.95), M(jz1)); });
  for (let i = 0; i < 8; i++) { const x = jx0 + 1.4 + (i % 4) * 2.4 + (i > 3 ? 0 : 0), z = jz0 + 1.6 + Math.floor(i / 4) * 3.2; const ro = K.malla(K.esfera(1, 0.5), '#4f7a44', O(0.0008)); ro.scale.set(M(0.5), M(0.45), M(0.5)); ro.position.set(M(x < ox - 1.5 ? x : x + 3.6), M(0.4), M(z)); g.add(ro); for (let k = 0; k < 3; k++) pon(g, K.malla(K.esfera(r2(M(0.09)), 0.4), ['#c24a5a', '#e3b2b8', '#f2efe6'][(i + k) % 3], { sinTinta: true }), ro.position.x + M((h3(i, k) - 0.5) * 0.6), M(0.75), ro.position.z + M((h3(k, i) - 0.5) * 0.6)); }
  [[jx1 + 3.4, oz - 1.0, 'haya', 10], [jx0 + 1.6, jz1 - 2.0, 'roble', 9]].forEach(([x, z, t, H], i) => { const a = arbol(K, esc, t, H, 70 + i); a.position.set(M(x), 0, M(z)); g.add(a); });
  { const b = banco(K, esc, 1.8); b.position.set(M(ox + 4.6), 0, M(jz0 + 4.2)); g.add(b); }
  // a la derecha, delante de la Counting House: el prado comunal con su tendedero, el huerto y la turba
  const t1 = tendedero(K, esc, 8, { semilla: 3 }); t1.position.set(M(15), 0, M(12.5)); t1.rotation.y = -0.2; vivos.add(t1);
  { const h = huerto(K, esc, 9, 6.5, { semilla: 7 }); h.position.set(M(13), 0, M(18)); g.add(h); }
  { const tb = pilaTurba(K, esc, 2.6); const [x, z] = enArco(th0 + 0.1, R - FONDO / 2 - 0.8); tb.position.set(M(x), 0, M(z)); tb.rotation.y = -(th0 + 0.1); g.add(tb); }
  [[-25, 5.5, 'fresno', 9], [24.5, 20, 'abedul', 7]].forEach(([x, z, t, H], i) => { const a = arbol(K, esc, t, H, 80 + i); a.position.set(M(x), 0, M(z)); g.add(a); });
  // la gente: el día de pago, la fila ante la puerta de la Counting House y el empleado con su libro; Owen en la
  // escalinata de su casa con Anne Caroline; vecinos en la curva; niños que corren por el camino
  const frente = (d, lado) => { const c = Math.cos(-thC), s = Math.sin(-thC), lx = lado, lz = CD / 2 + d; return [cx + c * lx + s * lz, cz - s * lx + c * lz]; };
  { const [x, z] = frente(0.9, 0.6); P(x, z, -thC + 0.3, { tipo: 'encargado', semilla: 3, pose: 'leer' }); }
  [['obrero', 1], ['obrera', 2], ['obrero', 3], ['obrera', 4], ['nino', 5], ['obrera', 6], ['obrero', 7]].forEach(([tipo, s], i) => { const th = thC - 0.03 - i * 0.026, [x, z] = enArco(th, R - CD / 2 - 2.2 - (i % 2) * 0.4); P(x, z, Math.PI / 2 - th, { tipo, semilla: s, pose: 'quieto' }); });
  P(ox - 0.5, oz + 0.9, 0.3, { tipo: 'owen', pose: 'narrar' }, 0.75); P(ox + 0.7, oz + 1.0, -0.3, { tipo: 'obrera', semilla: 20, pose: 'quieto', vestir: { cofia: false, sombrero: 'capota' }, colorRopa: '#6d4f6a' }, 0.75);
  { const [x, z] = enArco(ths[1], R - FONDO / 2 - 1.2); P(x, z, -ths[1] + 0.4, { tipo: 'obrera', semilla: 21, pose: 'narrar' }); const [x2, z2] = enArco(ths[1] + 0.025, R - FONDO / 2 - 2.0); P(x2, z2, -ths[1] + Math.PI - 0.6, { tipo: 'obrera', semilla: 22, pose: 'quieto' }); }
  { const [x, z] = enArco(ths[0], R - FONDO / 2 - 0.9); P(x, z, -ths[0] + 0.2, { tipo: 'obrero', semilla: 23, pose: 'sentado' }); const b = banco(K, esc); b.position.set(M(x), 0, M(z - 0.25)); b.rotation.y = -ths[0]; g.add(b); }
  const ninos = [{ tipo: 'nino', semilla: 24 }, { tipo: 'nina', semilla: 25 }, { tipo: 'nino', semilla: 26 }].map((op, i) => { const o = P(0, 0, 0, { ...op, pose: 'andar' }); o.userData.paso = i * 0.035; return o; });
  const correr = t => ninos.forEach((o, i) => { const u = (((t * 0.045 - o.userData.paso) % 1) + 1) % 1, th = th0 + 0.05 + u * (thC - th0 - 0.3), [x, z] = enArco(th, R - FONDO / 2 - 3.6 - (i % 2) * 0.8), k = o.userData.k * Math.max(0.001, Math.min(1, u / 0.08, (1 - u) / 0.08)); o.position.set(M(x), 0, M(z)); o.rotation.y = Math.PI / 2 - th; o.scale.setScalar(k); });
  correr(2); gente_.userData.animar = t => correr(2 + t);
  [[8, 8.2, '#efe8da'], [8.8, 8.9, '#a8774a'], [7.1, 9.4, '#3a332e']].forEach(([x, z, c], i) => { const ga = gallina(K, esc, c, i + 7); ga.position.set(M(x), 0, M(z)); ga.rotation.y = h3(i, 5) * 6; vivos.add(ga); });
  return { g, vivos, gente: gente_, pieza };
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const A = longRow(K), B = escalonadas(K), C = caithness(K);
  const arma = ({ g, vivos, gente: gg, pieza }) => { fundir(K, g, 0.008); fundir(K, pieza, 0.008); const r = new THREE.Group(); r.add(pieza, g, vivos, gg); return r; };
  const gA = arma(A), gB = arma(B), gC = arma(C);
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  return [
    { g: gA, pieza: A.pieza, anim: vivo(gA),
      nombre: 'Long Row: la hilera larga de tres pisos',
      texto: 'A 3 m por baldosa: un tramo de Long Row, cinco casas de tres vanos (15 de sus 42), de arenisca parda en sillares, tres pisos de ventanas de guillotina, una puerta por casa con su peldaño, el techo a dos aguas de pizarra con el hastial de piedra y una chimenea de hogar en cada medianera, que humean. Delante, la calle de tierra con las huellas de las ruedas; al otro lado, tres huertos de coles y papas entre muretes de piedra seca, el prado del tendedero con la ropa al viento, las sábanas al sol y el pozo. Un viejo en el banco de su puerta, vecinas que conversan, una mujer que trae agua, otra que tiende, un hombre que carga turba, otro que cava, gallinas, y una niña que corre por la calle detrás de su aro.',
      nota: 'Firme: Long Row es de hacia 1792 y tiene 42 vanos (HES); las hileras eran de arenisca y pizarra. Estimado: los tres pisos, una puerta por casa, los cañones de barro de las chimeneas, los huertos delante y el pozo. Es la vivienda tal cual: la que mejor dice cuánta gente vivía junto a la fábrica (unas 2000 personas).',
      motor: 'En el juego: la hilera corre a lo largo del tercio del medio, de borde a borde, y cada puerta es una familia: de ahí salen por la mañana los niños que la campana reparte (a la hilandería o a la escuela) y ahí vuelven de noche; el humo de las chimeneas sube con el ánimo de la aldea.' },
    { g: gB, pieza: B.pieza, anim: vivo(gB), reco: true,
      nombre: 'Dos hileras escalonadas en la ladera, con la tienda',
      texto: 'A 3,5 m por baldosa: la aldea se acomoda a la ladera del desfiladero. Arriba, sobre una terraza de 4 m con su muro de contención y su pretil, la hilera alta de cinco casas, con su vereda y su tendedero; abajo, la otra hilera, partida por un pasaje donde la escalera de piedra sube contra el muro y juegan los niños, con la calle detrás. En su extremo derecho, la tienda de la aldea: la puerta ancha verde, dos vidrieras de muchos vidrios, el letrero pintado, los barriles y los sacos, la carretilla, y la fila de mujeres con su canasto. Humean las chimeneas de hogar de las dos hileras; atrás, la ladera de robles y hayas.',
      nota: 'Firme: las hileras se escalonan en la terraza estrecha entre el río y la ladera, y Owen abrió una tienda propia en la aldea que vendía barato y de calidad (se la cita hacia 1813). Estimado: el año exacto de la tienda, su aspecto, que estuviera en el extremo de una hilera, el muro y la escalera. Recomiendo esta: da al tablero dos alturas, una calle que se camina y un lugar, la tienda, donde se ve llegar el algodón vuelto pan.',
      motor: 'En el juego: el tercio del medio con dos niveles; la escalera es el camino de la gente entre la calle y la terraza, y la tienda se toca: abre la ficha del algodón, que se cambia ahí por lo que la aldea come (si el ánimo baja, la fila se alarga).' },
    { g: gC, pieza: C.pieza, anim: vivo(gC),
      nombre: 'Caithness Row en curva, la Counting House y la casa de Owen',
      texto: 'A 3 m por baldosa: Caithness Row sigue la curva del camino, cinco casas de tres pisos con sus chimeneas, y termina en la Counting House, la oficina de la fábrica, más baja y más fina, de arenisca dorada, con su puerta verde bajo un abanico de vidrio y el techo a cuatro aguas. Es día de pago: los obreros esperan en fila mientras el empleado lee su libro en la puerta. Enfrente, la casa de Owen, de dos pisos y cinco vanos, con su escalinata, su jardín cercado de muro bajo, el portón con sus pilares de bola, los rosales, la haya y el banco; Owen y Anne Caroline en la puerta. A la derecha, el prado comunal con el tendedero, el huerto y las gallinas; niños que corren por la curva.',
      nota: 'Firme: Caithness Row es de hacia 1792 y la Counting House, de 1810-16, está en su extremo (HES); Owen vivió en la aldea con su familia. Estimado: la curva exacta, la cantidad de casas, el aspecto de la Counting House y de la casa de Owen, que se pagara en la Counting House y el día de pago como escena. Es la propuesta del poder: el patrón y la paga a la vista de las viviendas.',
      motor: 'En el juego: la esquina del tablero donde la calle de las hileras llega a la fábrica; la Counting House es donde se ve el algodón que entra (la fila crece con lo que se hila) y la casa de Owen es su lugar: ahí espera hasta que se lo adopta y de ahí sale a recorrer la aldea.' },
  ];
}
