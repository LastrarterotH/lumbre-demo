/* ============================================================
   exposicion/torre · fila 1 de la hoja: EL HÉROE (docs/era10-plan.md, la hoja de bocetos)
   La torre de Eiffel en 1889, ENTERA a escala de juego: la proporción real (125 m de lado en la base, 300 m hasta la
   linterna y 312 con el asta) a 0,048 baldosas por metro: la base mide 6 × 6 baldosas y la torre, unas 15 de alto. Las
   personas miden 1: la escala es la del juego, no la real (como la Acrópolis y Notre-Dame).
   - Los cuatro pies de celosía (largueros que afinan con la curva real, anillos y cruces de San Andrés en cada tramo,
     paneles más finos en las caras de afuera) sobre sus pilas de caliza; se juntan hacia los 175 m en el fuste.
   - Los cuatro arcos decorativos entre los pies (vigas curvas de celosía), por donde la gente pasa holgada.
   - La primera plataforma (57,6 m) con su friso de arcadas, la segunda (115,7 m), el fuste, la tercera (276 m) con su
     galería de vidrio, el campanil de cuatro nervios y la linterna con su cúpula.
   - Fiesta: la bandera grande de la punta, los gallardetes de las barandas, los cuatro restaurantes de la primera
     plataforma (el ruso, el bar angloamericano, el flamenco y el francés), las taquillas y los ascensores en los pies, la
     fuente de Saint-Vidal debajo y el faro tricolor de la linterna.
   - Por etapas: 1 (1887-88) los pies hasta los 50 m con sus andamios de madera y las grúas trepadoras; 2 (1888) hasta la
     segunda plataforma, con los arcos y el friso; 3 (1889) terminada.
   El color: el pardo rojizo con que se repintó en mayo de 1889 (ver EX en comun.js).
   Exporta torre(K, { etapa, fiesta }) para el juego y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import { EX, pon, caja, propia, r2, O, h3, fundir, celosia, suelo, parterre, farola, banco, castano, bandera, quiosco, grua, gente, grupoGente, animarTodo, matCaliza } from './comun.js';

export const FILA = {
  titulo: '1 · La torre', lista: true, clase: 'ancha', propio: true,
  sub: 'el héroe: la torre de 1889 entera, a escala de juego (6 × 6 baldosas de base y unas 15 de alto: la proporción real de 125 m por 300). La gente mide 1 y pasa holgada bajo los arcos. Cada tarjeta se encuadra sola',
};

/* ---------- la geometría de la torre, en METROS ---------- */
export const S = 0.048;                        // baldosas por metro (125 m → 6 baldosas)
const m = v => v * S;
const P = (x, y, z) => [m(x), m(y), m(z)];
/* el medio ancho de la cara exterior a cada altura (la curva de los pies: 62,5 m en el suelo, 35 en la primera plataforma,
   20,5 en la segunda, 8,3 en la tercera) */
const PERFIL = [[0, 62.5], [15, 54.2], [30, 46.8], [45, 40.6], [57.6, 35.6], [80, 28.8], [100, 23.8], [115.7, 20.6], [140, 16.9], [175, 13.3], [220, 10.6], [276, 8.3]];
/* el medio hueco entre los pies (la cara interior de cada pie): se cierra hacia los 175 m, donde los pies se juntan */
const HUECO = [[0, 36.5], [15, 30.4], [30, 25.4], [45, 21.2], [57.6, 18.2], [80, 12.6], [100, 9.2], [115.7, 7], [145, 3], [175, 0]];
const interp = (T, y) => { if (y <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const [y0, v0] = T[i - 1], [y1, v1] = T[i], f = (y - y0) / (y1 - y0), s = f * f * (3 - 2 * f) * 0.25 + f * 0.75; return v0 + (v1 - v0) * s; } return T[T.length - 1][1]; };
export const W = y => interp(PERFIL, y), G = y => interp(HUECO, y);
const lerp = (a, b, f) => a + (b - a) * Math.max(0, Math.min(1, f));
const anchoLarguero = y => y < 57.6 ? lerp(3.5, 2.1, y / 57.6) : y < 175 ? lerp(2.1, 1.3, (y - 57.6) / 117.4) : lerp(1.3, 0.85, (y - 175) / 101);
const anchoCruz = y => lerp(0.72, 0.48, y / 276);

export const ALTURAS = { piso1: 57.6, piso2: 115.7, junta: 175, piso3: 276, linterna: 295, cupula: 300, asta: 312 };
const NIV_PIES = [0, 7.5, 15, 23, 31, 39, 46, 52, 57.6, 66, 75, 84, 93, 102, 109, 115.7, 125, 135, 145, 155, 165, 175];
const NIV_FUSTE = [175, 186, 197, 208, 219, 230, 241, 252, 264, 276];
const CORTE = { 1: 50, 2: 118, 3: Infinity };
const PIES = [[1, 1], [-1, 1], [-1, -1], [1, -1]];

/* los niveles de una lista hasta el corte (si el corte cae en medio, se agrega ahí) */
function niveles(lista, corte) { const l = lista.filter(y => y <= corte); if (corte < lista[lista.length - 1] && corte > l[l.length - 1]) l.push(corte); return l; }

/* ---------- los pies ---------- */
/* las cuatro esquinas de la sección de un pie a la altura y: afuera, la de la cara z, adentro, la de la cara x */
const esquinas = (sx, sz, y) => { const w = W(y), g = G(y); return [[sx * w, y, sz * w], [sx * g, y, sz * w], [sx * g, y, sz * g], [sx * w, y, sz * g]]; };
function pies(C, corte) {
  const L = niveles(NIV_PIES, corte);
  for (const [sx, sz] of PIES) {
    for (let k = 0; k < L.length - 1; k++) {
      const y0 = L[k], y1 = L[k + 1], A = esquinas(sx, sz, y0), B = esquinas(sx, sz, y1), wl0 = anchoLarguero(y0), wl1 = anchoLarguero(y1), wb = anchoCruz(y0);
      for (let i = 0; i < 4; i++) C.barra(P(...A[i]), P(...B[i]), m(wl0), i === 0 ? 'hierro' : 'hierroD', m(wl1));
      // las cuatro caras: las de afuera (i = 0, 3: las que miran a z y a x) en paneles finos; las de adentro, una cruz
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4, a0 = A[i], a1 = A[j], b0 = B[i], b1 = B[j];
        const ancho = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]), alto = y1 - y0, afuera = i === 0 || i === 3;
        const n = Math.max(1, Math.round(ancho / (alto * (afuera ? 1.05 : 1.6))));
        const ab = (f, a, b) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        for (let s = 0; s < n; s++) {
          const p00 = ab(s / n, a0, a1), p01 = ab((s + 1) / n, a0, a1), p10 = ab(s / n, b0, b1), p11 = ab((s + 1) / n, b0, b1);
          C.cruz(P(...p00), P(...p01), P(...p11), P(...p10), m(wb), afuera ? 'hierroL' : 'hierroD');
          if (s > 0) C.barra(P(...p00), P(...p10), m(wb * 1.2), afuera ? 'hierro' : 'hierroD');
        }
        C.barra(P(...b0), P(...b1), m(wb * 1.5), afuera ? 'hierro' : 'hierroS');   // el anillo de este nivel
      }
    }
  }
}
/* el fuste: de la junta de los pies a la tercera plataforma, una sola pirámide de celosía con cuatro largueros */
function fuste(C, corte) {
  const L = niveles(NIV_FUSTE, corte); if (L.length < 2) return;
  for (let k = 0; k < L.length - 1; k++) {
    const y0 = L[k], y1 = L[k + 1], w0 = W(y0), w1 = W(y1), wb = anchoCruz(y0);
    const A = PIES.map(([sx, sz]) => [sx * w0, y0, sz * w0]), B = PIES.map(([sx, sz]) => [sx * w1, y1, sz * w1]);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4; C.barra(P(...A[i]), P(...B[i]), m(anchoLarguero(y0)), 'hierro', m(anchoLarguero(y1)));
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], ma = mid(A[i], A[j]), mb = mid(B[i], B[j]);
      C.cruz(P(...A[i]), P(...ma), P(...mb), P(...B[i]), m(wb), 'hierroL').cruz(P(...ma), P(...A[j]), P(...B[j]), P(...mb), m(wb), 'hierroL');
      C.barra(P(...ma), P(...mb), m(wb * 1.1), 'hierroD').barra(P(...B[i]), P(...B[j]), m(wb * 1.5), 'hierro');
    }
  }
}
/* los cuatro arcos decorativos: una viga curva de celosía (intradós, extradós y su alma en zigzag) en cada cara, con un
   segundo plano un poco adentro para que tenga canto, y los montantes del tímpano hasta el friso */
const ARCO = { arranque: 12, flecha: 35, canto: 3.4, friso: 50.4 };
function arcos(C) {
  const N = 26, rx = G(ARCO.arranque) + 1.5, ry = ARCO.flecha;
  for (let cara = 0; cara < 4; cara++) {
    const ang = cara * Math.PI / 2, cs = Math.cos(ang), sn = Math.sin(ang);
    // un punto del arco (u a lo largo de la cara, y alto) en el plano de la cara, metido d m hacia adentro
    const en = (u, y, d) => { const z = W(y) + 0.5 - d; return P(u * cs + z * sn, y, -u * sn + z * cs); };
    for (const d of [0, 2.2]) {
      const ton = d ? 'hierroD' : 'hierro', wb = d ? 0.7 : 1.0;
      const ii = [], ee = [];
      for (let i = 0; i <= N; i++) { const t = i / N * Math.PI; ii.push([rx * Math.cos(t), ARCO.arranque + ry * Math.sin(t)]); ee.push([(rx + ARCO.canto) * Math.cos(t), ARCO.arranque + (ry + ARCO.canto * 0.92) * Math.sin(t)]); }
      for (let i = 0; i < N; i++) {
        C.barra(en(ii[i][0], ii[i][1], d), en(ii[i + 1][0], ii[i + 1][1], d), m(d ? 1.5 : 2.4), d ? 'hierroD' : 'hierroL');
        C.barra(en(ee[i][0], ee[i][1], d), en(ee[i + 1][0], ee[i + 1][1], d), m(d ? 1.2 : 1.9), d ? 'hierroD' : 'hierroL');
        C.barra(en(ii[i][0], ii[i][1], d), en(ee[i + 1][0], ee[i + 1][1], d), m(wb), ton);
        C.barra(en(ee[i][0], ee[i][1], d), en(ii[i + 1][0], ii[i + 1][1], d), m(wb), ton);
      }
      if (d) for (let i = 0; i <= N; i += 2) C.barra(en(ee[i][0], ee[i][1], 0), en(ee[i][0], ee[i][1], d), m(0.6), 'hierroS');
    }
    // los montantes del tímpano, del extradós al friso
    for (let k = -5; k <= 5; k++) {
      const u = k * 5.6, t = Math.acos(Math.max(-1, Math.min(1, u / (rx + ARCO.canto)))), y = ARCO.arranque + (ry + ARCO.canto * 0.92) * Math.sin(t);
      if (y < ARCO.friso - 0.8 && Math.abs(u) < G(y) + 1) C.barra(en(u, y, 0), en(u, ARCO.friso, 0), m(0.8), 'hierroL');
    }
  }
}

/* ---------- las plataformas ---------- */
/* un friso: una lámina con una fila de vanos (arcos de medio punto o rectangulares), centrada en el origen, en el plano xy */
function friso(L, h, n, { arco = true, prof = 0.024, abre = 0.62, base = 0.18 } = {}) {
  const s = new THREE.Shape(); s.moveTo(-L / 2, -h / 2); s.lineTo(L / 2, -h / 2); s.lineTo(L / 2, h / 2); s.lineTo(-L / 2, h / 2); s.closePath();
  const paso = L / n, aw = paso * abre, y0 = -h / 2 + h * base, y1 = h / 2 - h * 0.16;
  for (let i = 0; i < n; i++) {
    const cx = -L / 2 + paso * (i + 0.5), hp = new THREE.Path();
    if (arco) { const ys = y1 - aw / 2; hp.moveTo(cx - aw / 2, y0); hp.lineTo(cx + aw / 2, y0); hp.lineTo(cx + aw / 2, ys); hp.absarc(cx, ys, aw / 2, 0, Math.PI, false); hp.lineTo(cx - aw / 2, y0); }
    else { hp.moveTo(cx - aw / 2, y0); hp.lineTo(cx + aw / 2, y0); hp.lineTo(cx + aw / 2, y1); hp.lineTo(cx - aw / 2, y1); hp.closePath(); }
    s.holes.push(hp);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -prof / 2); return propia(g);
}
/* el friso en las cuatro caras de una plataforma, a la altura yc (m) y medio ancho w (m) */
function frisoCuatro(K, g, yc, hM, w, n, color, op) {
  const geo = friso(m(2 * w + 0.6), m(hM), n, op);
  for (let c = 0; c < 4; c++) { const a = c * Math.PI / 2, f = K.malla(geo, color, O(0.004)); f.position.set(Math.sin(a) * m(w), m(yc), Math.cos(a) * m(w)); f.rotation.y = a; g.add(f); }
}
/* el piso de una plataforma: un anillo (cuatro losas) o una losa llena; medio ancho afuera wo y adentro wi (m) */
function piso(K, g, y, wo, wi, color = '#cbb99a', esp = 1.2) {
  if (!wi) { pon(g, K.malla(K.caja(r2(m(2 * wo)), m(esp), r2(m(2 * wo))), color, O(0.004)), 0, m(y - esp / 2), 0); return; }
  const b = wo - wi;
  for (let c = 0; c < 4; c++) { const a = c * Math.PI / 2, l = K.malla(K.caja(r2(m(2 * wo - b)), m(esp), r2(m(b))), color, O(0.004)); l.position.set(Math.sin(a) * m(wo - b / 2) + Math.cos(a) * m(b / 2), m(y - esp / 2), Math.cos(a) * m(wo - b / 2) - Math.sin(a) * m(b / 2)); l.rotation.y = a; g.add(l); }
}
/* la baranda (postes y pasamanos) alrededor de un cuadrado de medio ancho w (m), a la altura y (m) */
function baranda(C, y, w, h = 2.2, paso = 3.2) {
  const n = Math.max(2, Math.round(2 * w / paso));
  for (const [sx, sz] of PIES) {
    const a = [sx * w, sz * w], b = [-sz * w, sx * w];   // un lado del cuadrado, de esquina a esquina
    C.barra(P(a[0], y + h, a[1]), P(b[0], y + h, b[1]), m(0.55), 'hierroD');
    C.barra(P(a[0], y + h * 0.5, a[1]), P(b[0], y + h * 0.5, b[1]), m(0.3), 'hierroD');
    for (let i = 0; i < n; i++) { const f = i / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f; C.barra(P(x, y, z), P(x, y + h, z), m(0.32), 'hierroS'); }
  }
}
/* las vigas maestras bajo un piso: el cuadrado de adentro y las diagonales hacia los pies (celosía) */
function vigasPiso(C, y, wo, wi, alto) {
  for (const w of [wi, wo - 1]) for (const [sx, sz] of PIES) {
    const a = [sx * w, sz * w], b = [-sz * w, sx * w], n = Math.max(2, Math.round(2 * w / alto));
    C.barra(P(a[0], y, a[1]), P(b[0], y, b[1]), m(1.1), 'hierroD').barra(P(a[0], y - alto, a[1]), P(b[0], y - alto, b[1]), m(1.1), 'hierroD');
    for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n, x0 = a[0] + (b[0] - a[0]) * f0, z0 = a[1] + (b[1] - a[1]) * f0, x1 = a[0] + (b[0] - a[0]) * f1, z1 = a[1] + (b[1] - a[1]) * f1; C.barra(P(x0, y - alto, z0), P(x1, y, z1), m(0.6), 'hierroS').barra(P(x0, y, z0), P(x1, y - alto, z1), m(0.6), 'hierroS'); }
  }
}

/* ---------- la punta: la galería de la tercera plataforma, el campanil y la linterna ---------- */
function punta(K, g, C, { fiesta = false } = {}) {
  const y3 = ALTURAS.piso3;
  piso(K, g, y3, 10, 0, EX.hierroD, 1.4);
  baranda(C, y3, 10, 1.8, 2.4);
  // la galería cerrada de vidrio
  pon(g, K.malla(K.caja(m(15), m(4.6), m(15)), EX.vidrio, O(0.003)), 0, m(y3 + 2.3), 0);
  frisoCuatro(K, g, y3 + 2.3, 4.6, 7.6, 6, EX.hierroL, { arco: false, abre: 0.7, base: 0.12 });
  pon(g, K.malla(K.caja(m(17.5), m(1.1), m(17.5)), EX.hierro, O(0.003)), 0, m(y3 + 5.1), 0);
  // el campanil: cuatro nervios curvos de celosía que suben desde las esquinas hasta el anillo de la linterna
  const y0 = y3 + 5.6, y1 = ALTURAS.linterna, N = 9;
  for (const [sx, sz] of PIES) {
    const curva = (d) => Array.from({ length: N + 1 }, (_, i) => { const t = i / N, a = 7.6 - d, b = 2.6, c = 7.2 - d * 0.6, u = (1 - t) * (1 - t) * a + 2 * t * (1 - t) * c + t * t * b, y = y0 + (y1 - y0) * (t * (2 - t) * 0.35 + t * 0.65); return [sx * u, y, sz * u]; });
    const fu = curva(0), de = curva(1.6);
    for (let i = 0; i < N; i++) { C.barra(P(...fu[i]), P(...fu[i + 1]), m(0.9), 'hierro').barra(P(...de[i]), P(...de[i + 1]), m(0.7), 'hierroD').barra(P(...fu[i]), P(...de[i + 1]), m(0.45), 'hierroL'); }
  }
  for (const y of [y0 + 5, y0 + 10]) { const f = (y - y0) / (y1 - y0), w = 7.6 + (2.6 - 7.6) * f * 0.85; for (const [sx, sz] of PIES) C.barra(P(sx * w, y, sz * w), P(-sz * w, y, sx * w), m(0.5), 'hierroD'); }
  // la linterna: el anillo, el farol de vidrio (en la fiesta, el faro tricolor), la cúpula dorada y el asta
  pon(g, K.malla(K.cilindro(m(3.6), m(3.4), m(0.9), 12), EX.hierro, O(0.003)), 0, m(y1), 0);
  const farol = K.malla(K.cilindro(m(2.3), m(2.3), m(4.4), 10), fiesta ? EX.luz : EX.vidrioL, fiesta ? { grosor: 0.003, emissive: '#6a5020' } : O(0.003));
  pon(g, farol, 0, m(y1 + 2.6), 0);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; C.barra(P(Math.cos(a) * 2.35, y1 + 0.4, Math.sin(a) * 2.35), P(Math.cos(a) * 2.35, y1 + 4.8, Math.sin(a) * 2.35), m(0.35), 'hierroS'); }
  const cup = pon(g, K.malla(K.esfera(m(2.8), 0.7), EX.oro, O(0.003)), 0, m(ALTURAS.cupula), 0); cup.scale.set(1, 0.75, 1);
  pon(g, K.malla(K.cilindro(m(0.25), m(0.45), m(ALTURAS.asta - ALTURAS.cupula), 6), EX.hierroD, O(0.002)), 0, m((ALTURAS.asta + ALTURAS.cupula) / 2 + 1), 0);
}

/* ---------- lo de la fiesta ---------- */
/* un restaurante de la primera plataforma: el cuerpo con sus ventanas de arco, la cornisa, el techo de zinc a la mansarda
   con sus cupulines y la bandera. L, D, H en metros */
function restaurante(K, { L = 30, D = 9, H = 7.5, muro = EX.crema, techo = EX.zinc, cupula = EX.oro, ventanas = 6, cebolla = false }) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(m(L), m(H), m(D)), muro, O(0.004)), 0, m(H / 2), 0);
  const geo = friso(m(L * 0.92), m(H * 0.72), ventanas, { prof: 0.012, abre: 0.5, base: 0.12 });
  for (const s of [1, -1]) { const f = K.malla(geo, EX.vidrio, { sinTinta: true }); f.position.set(0, m(H * 0.46), s * m(D / 2 + 0.05)); g.add(f); }
  pon(g, K.malla(K.caja(m(L + 1), m(0.8), m(D + 1)), EX.calizaL, O(0.003)), 0, m(H + 0.4), 0);
  const t = pon(g, K.malla(K.caja(m(L - 1), m(2.8), m(D - 1)), techo, O(0.004)), 0, m(H + 2.2), 0);
  t.scale.set(1, 1, 1);
  pon(g, K.malla(K.caja(m(L - 4), m(0.6), m(D - 4)), EX.zincD, O(0.003)), 0, m(H + 3.9), 0);
  for (const sx of [-1, 1]) {
    const c = pon(g, K.malla(cebolla ? K.esfera(m(2.2), 0.6) : K.esfera(m(2), 0.6), cupula, O(0.003)), sx * m(L / 2 - 2), m(H + 4.4), 0); c.scale.set(1, cebolla ? 1.5 : 0.9, 1);
    if (cebolla) pon(g, K.malla(K.cono(m(0.7), m(2.5), 6), cupula, O(0.002)), sx * m(L / 2 - 2), m(H + 7.6), 0);
  }
  return g;
}
/* la fuente de Saint-Vidal bajo la torre: la taza grande de caliza, el agua, la roca central con el grupo de figuras de
   yeso y los chorros (userData.vivo). r en baldosas */
export function fuenteSaintVidal(K, { r = 0.85 } = {}) {
  const g = new THREE.Group(), solido = new THREE.Group();
  pon(solido, K.malla(K.cilindro(r, r * 1.03, 0.11, 28), EX.caliza, O(0.004)), 0, 0.055, 0);
  pon(solido, K.malla(K.cilindro(r * 1.06, r * 1.06, 0.03, 28), EX.calizaL, O(0.003)), 0, 0.12, 0);
  const agua = K.malla(K.cilindro(r * 0.94, r * 0.94, 0.02, 28), EX.agua, { sinTinta: true }); agua.position.y = 0.11; solido.add(agua);
  pon(solido, K.malla(K.cilindro(r * 0.34, r * 0.42, 0.18, 12), EX.calizaD, O(0.004)), 0, 0.2, 0);
  pon(solido, K.malla(K.cilindro(r * 0.24, r * 0.28, 0.07, 12), EX.calizaL, O(0.003)), 0, 0.32, 0);
  // el grupo: las figuras sentadas alrededor del globo y la figura de pie que alza la antorcha
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4, f = K.malla(K.capsula(0.045, 0.1, 0.6), EX.calizaL, O(0.003)); f.position.set(Math.cos(a) * r * 0.27, 0.42, Math.sin(a) * r * 0.27); f.rotation.z = Math.cos(a) * 0.4; f.rotation.x = -Math.sin(a) * 0.4; solido.add(f); }
  pon(solido, K.malla(K.esfera(0.11, 0.6), EX.oroL, O(0.003)), 0, 0.5, 0);
  pon(solido, K.malla(K.capsula(0.04, 0.16, 0.6), EX.blanco, O(0.003)), 0, 0.72, 0);
  pon(solido, K.malla(K.esfera(0.03, 0.4), EX.blanco, { sinTinta: true }), 0, 0.88, 0);
  pon(solido, K.malla(K.cilindro(0.008, 0.008, 0.16, 4), EX.oroD, { sinTinta: true }), 0.04, 0.92, 0).rotation.z = -0.3;
  pon(solido, K.malla(K.esfera(0.022, 0.4), EX.luz, { sinTinta: true, emissive: '#7a5a10' }), 0.065, 1.0, 0);
  fundir(K, solido, 0.006); g.add(solido);
  // los chorros: arcos de agua desde la taza central hacia afuera, que respiran
  const chorros = new THREE.Group(); chorros.userData.vivo = true;
  const mat = K.mat(EX.aguaL, { transparent: true, opacity: 0.75 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, c = new THREE.Mesh(K.toro(r * 0.3, 0.012, Math.PI, 0.5), mat); c.position.set(Math.cos(a) * r * 0.62, 0.12, Math.sin(a) * r * 0.62); c.rotation.y = -a; chorros.add(c); }
  chorros.userData.animar = t => chorros.children.forEach((c, i) => { c.scale.y = 0.85 + Math.sin(t * 2.2 + i) * 0.15; });
  g.add(chorros); return g;
}

/* ---------- LA TORRE ----------
   torre(K, { etapa: 1 | 2 | 3, fiesta }) → Group (la base en y = 0, centrada en el origen; el frente mira a +z). La
   celosía va en mallas fundidas por tono; lo macizo, fundido; lo que se mueve (banderas, ascensores, grúas, el faro),
   aparte, con userData.vivo. userData: { alto, base, etapa, triangulos } */
export function torre(K, { etapa = 3, fiesta = false, faro: conFaro = true } = {}) {   // faro: false sin los haces que giran (el juego pone los suyos: exposicion/piezas.js)
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group(), corte = CORTE[etapa] ?? Infinity;
  const C = celosia({ corte: corte + 0.5 });
  pies(C, corte);
  if (etapa >= 3) fuste(C, corte);
  // las pilas de caliza bajo las cuatro esquinas de cada pie
  for (const [sx, sz] of PIES) for (const [x, , z] of esquinas(sx, sz, 0)) {
    const b = K.malla(K.caja(m(7.5), m(3.2), m(7.5)), matCaliza(K, m(7.5), m(3.2)), O(0.004)); b.position.set(m(x * 0.985), m(1.6), m(z * 0.985)); solido.add(b);
    pon(solido, K.malla(K.caja(m(8.6), m(0.9), m(8.6)), EX.calizaL, O(0.003)), m(x * 0.985), m(3.4), m(z * 0.985));
    pon(solido, K.malla(K.caja(m(9), m(0.8), m(9)), EX.calizaS, O(0.003)), m(x * 0.985), m(0.4), m(z * 0.985));
  }
  if (etapa >= 2) {
    arcos(C);
    // la primera plataforma: las vigas, el piso en anillo, el friso de arcadas y la baranda
    const y1 = ALTURAS.piso1;
    vigasPiso(C, y1 - 1.2, W(y1) + 1, 21, 5.5);
    piso(K, solido, y1, W(y1) + 1.6, 21);
    frisoCuatro(K, solido, y1 - 4.1, 6.4, W(54) + 0.5, 15, EX.hierroL, { arco: true, abre: 0.66 });
    pon(solido, K.malla(K.caja(m(2 * W(y1) + 4.4), m(0.9), m(2 * W(y1) + 4.4)), EX.hierro, O(0.003)), 0, m(y1 - 0.75), 0);
    // la segunda
    const y2 = ALTURAS.piso2;
    if (corte >= y2) {
      vigasPiso(C, y2 - 1, W(y2) + 0.5, 9, 3.6);
      piso(K, solido, y2, W(y2) + 1.4, 6.5);
      frisoCuatro(K, solido, y2 - 2.6, 3.6, W(y2 - 2) + 0.4, 9, EX.hierroL, { arco: false, abre: 0.55 });
    }
    if (etapa >= 3) { baranda(C, y1, W(y1) + 1.4, 2.4); baranda(C, y2, W(y2) + 1.3, 2.2); }
  }
  if (etapa >= 3) punta(K, solido, C, { fiesta });

  // las etapas de la obra: los andamios de madera bajo los pies y las grúas trepadoras en lo alto
  if (etapa === 1) {
    const A = celosia();
    for (const [sx, sz] of PIES) {
      const d = 24, h = 38, s = 4;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) A.barra(P(sx * d + u * s, 0, sz * d + v * s), P(sx * d + u * s, h, sz * d + v * s), m(1.1), 'obra');
      for (let y = 0; y < h; y += 6.3) for (const [a, b] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) {
        const y1 = Math.min(h, y + 6.3);
        A.barra(P(sx * d + a[0] * s, y1, sz * d + a[1] * s), P(sx * d + b[0] * s, y1, sz * d + b[1] * s), m(0.8), 'obraD').barra(P(sx * d + a[0] * s, y, sz * d + a[1] * s), P(sx * d + b[0] * s, y1, sz * d + b[1] * s), m(0.55), 'obraD');
      }
    }
    g.add(A.malla(K, { grosor: 0.003 }));
  }
  if (etapa < 3) {
    const yg = Math.min(corte, etapa === 1 ? 50 : 116);
    PIES.forEach(([sx, sz], i) => { const w = (W(yg) + G(yg)) / 2, gr = grua(K, { alto: 0.95, pluma: etapa === 1 ? 1.35 : 1.15, semilla: i * 1.7 }); gr.position.set(m(sx * w), m(yg), m(sz * w)); vivos.add(gr); });
  }

  // la fiesta
  if (fiesta && etapa >= 3) {
    const y1 = ALTURAS.piso1, y2 = ALTURAS.piso2, wo = W(y1) + 1.6;
    // los cuatro restaurantes de la primera plataforma, uno por lado, entre los pies
    [{ muro: '#efe3c4', techo: EX.zinc, cupula: EX.oro, cebolla: true },            // el restaurante ruso
     { muro: '#c99a6a', techo: EX.zincD, cupula: EX.zincL },                       // el bar angloamericano
     { muro: '#b86a4c', techo: EX.pizarra, cupula: EX.oroD },                      // el restaurante flamenco
     { muro: '#f1e6cc', techo: EX.zinc, cupula: EX.turquesa }]                     // el restaurante francés
      .forEach((op, c) => { const r = restaurante(K, op), a = c * Math.PI / 2; r.position.set(Math.sin(a) * m(wo - 6.2), m(y1), Math.cos(a) * m(wo - 6.2)); r.rotation.y = a; solido.add(r); });
    // los gallardetes en las esquinas de las barandas y la bandera grande de la punta
    for (const [y, w, n] of [[y1, W(y1) + 1.4, 3], [y2, W(y2) + 1.3, 1]]) for (const [sx, sz] of PIES) for (let i = 0; i <= n; i++) {
      const f = n ? i / n : 0, x = sx * w + (-sz * w - sx * w) * f, z = sz * w + (sx * w - sz * w) * f;
      if (i === n) continue;
      const b = bandera(K, { h: 0.42, ancho: 0.2, semilla: x * 3 + z, vel: 1.2, color: EX.hierroD }); b.position.set(m(x), m(y), m(z)); vivos.add(b);
    }
    const bg = bandera(K, { h: 0.01, ancho: 0.62, mastil: false, vel: 0.8 }); bg.position.set(0, m(ALTURAS.asta) - 0.05, 0); vivos.add(bg);
    // el faro tricolor: tres haces que giran desde la linterna
    if (conFaro) {
    const faro = new THREE.Group(); faro.position.y = m(ALTURAS.linterna + 2.6); faro.userData.vivo = true;
    [EX.azul, '#fff7e0', EX.rojo].forEach((c, i) => {
      const h = K.mat(c, { transparent: true, opacity: 0.13, depthWrite: false }), cono = new THREE.Mesh(K.cono(0.1, 2.4, 8), h);
      cono.rotation.z = Math.PI / 2 + 0.06; cono.position.x = 1.25; const brazo = new THREE.Group(); brazo.rotation.y = i * Math.PI * 2 / 3; brazo.add(cono); faro.add(brazo);
    });
    faro.userData.animar = t => { faro.rotation.y = t * 0.6; }; vivos.add(faro);
    }
    // los ascensores: en los cuatro pies, las cabinas suben y bajan por el eje inclinado de cada pie (Roux-Combaluzier en
    // los del este y el oeste, hasta la primera; Otis en los del norte y el sur, hasta la segunda)
    PIES.forEach(([sx, sz], i) => {
      const cab = new THREE.Group(), alto = i % 2 ? 112 : 55;
      pon(cab, K.malla(K.caja(m(6), m(5), m(7)), i % 2 ? EX.crema : EX.verdeKiosco, O(0.003)), 0, 0, 0);
      pon(cab, K.malla(K.caja(m(6.4), m(0.8), m(7.4)), EX.hierroS, O(0.002)), 0, m(2.8), 0);
      pon(cab, K.malla(K.caja(m(6.1), m(1.6), m(7.1)), EX.vidrio, { sinTinta: true }), 0, m(0.8), 0);
      cab.userData.vivo = true;
      cab.userData.animar = t => { const c = ((t * 0.05 + i * 0.27) % 2), f = c < 1 ? c : 2 - c, y = 6 + (alto - 8) * (f * f * (3 - 2 * f)), w = (W(y) + G(y)) / 2; cab.position.set(m(sx * w), m(y), m(sz * w)); };
      cab.userData.animar(0); vivos.add(cab);
      // la taquilla al pie
      const q = quiosco(K, { r: 0.24, tipo: 'taquilla', color: EX.hierroD }); q.position.set(m(sx * 49.5), 0, m(sz * 49.5)); solido.add(q);
    });
    g.add(fuenteSaintVidal(K));
  }

  fundir(K, solido, 0.005);
  g.add(solido, C.malla(K, { grosor: 0.003 }), vivos);
  g.userData = { alto: m(etapa >= 3 ? ALTURAS.asta : corte), base: m(2 * W(0)), etapa, barras: C.n };
  return g;
}

/* ---------- lo de la hoja: el Campo de Marte alrededor ---------- */
function campo(K, w, d, x = 0, z = 0, { parterres = true, semilla = 1 } = {}) {
  const g = new THREE.Group(), extra = new THREE.Group();
  g.add(suelo(K, w, d, x, z, { tipo: 'grava', semilla }));
  if (parterres) {
    for (const [px, pz, pw, pd] of [[-3.3, 4.3, 2.4, 1.3], [3.3, 4.3, 2.4, 1.3], [4.3, -3.3, 1.3, 2.4], [4.3, 3.3, 1.3, 2.0]]) extra.add(parterre(K, pw, pd, x + px, z + pz, { semilla: semilla + px }));
  }
  return { g, extra };
}
/* los castaños, las farolas y los bancos del borde */
function bordes(K, x = 0, z = 0, { semilla = 1, arboles = true } = {}) {
  const g = new THREE.Group();
  if (arboles) for (const [px, pz, s] of [[-4.6, -4.4, 1.1], [-4.7, -2.4, 1], [-2.6, -4.7, 0.95], [-4.7, 1.2, 0.9], [1.0, -4.8, 0.9]]) pon(g, castano(K, s, semilla + px * 7 + pz), x + px, 0, z + pz);
  for (const [px, pz] of [[-1.9, 3.3], [1.9, 3.3], [3.3, 1.9], [3.3, -1.9]]) pon(g, farola(K), x + px, 0, z + pz);
  pon(g, banco(K), x - 1.3, 0, z + 4.75, Math.PI);
  pon(g, banco(K), x + 4.75, 0, z - 1.0, -Math.PI / 2);
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };

  // A: la torre de 1889 terminada, sobria
  const tA = torre(K, { etapa: 3 });
  const gA = new THREE.Group(), cA = campo(K, 10.5, 10.5, 0, 0, { semilla: 3 });
  fundir(K, cA.extra, 0.005); const bA = bordes(K, 0, 0, { semilla: 3 }); fundir(K, bA, 0.005);
  gA.add(tA, cA.g, cA.extra, bA);
  // la gente pasa bajo el arco del frente (tres de ancho, holgada) y bajo el del costado
  [['caballero', -0.7, 1.4, 3.3], ['dama', 0, 1.0, 3.2], ['nino', 0.55, 1.3, 3.0], ['dama', -0.2, -0.6, 0.2], ['caballero', 0.5, -0.9, 0.1],
   ['maestro', 2.6, -0.4, 1.6], ['nina', 2.3, 0.3, 1.7], ['nino', 2.0, 0.0, 1.5], ['visitante', 3.8, 2.6, -2.2], ['dama', 3.6, 3.0, -2.4]]
    .forEach(([t, x, z, r], i) => gA.add(gente(K, x, z, r, { tipo: t, semilla: 11 + i, pose: i % 3 === 2 ? 'quieto' : 'andar' })));

  // B: la de la fiesta
  const tB = torre(K, { etapa: 3, fiesta: true });
  const gB = new THREE.Group(), cB = campo(K, 10.5, 10.5, 0, 0, { semilla: 5 });
  fundir(K, cB.extra, 0.005); const bB = bordes(K, 0, 0, { semilla: 5 });
  for (const [px, pz] of [[-3.9, 4.6], [4.6, -3.9]]) pon(bB, quiosco(K), px, 0, pz);
  fundir(K, bB, 0.005);
  for (const [px, pz, s] of [[-2.6, 3.6, 7], [2.6, 3.6, 8], [3.6, 2.6, 9], [3.6, -2.6, 10]]) { const b = bandera(K, { h: 1.7, ancho: 0.46, semilla: s }); b.position.set(px * 1.25, 0, pz * 1.25); gB.add(b); }
  gB.add(tB, cB.g, cB.extra, bB);
  [['caballero', -1.2, 1.5, 3.0], ['dama', -0.85, 1.75, 3.4], ['nina', -0.5, 1.6, 3.1], ['caballero', 1.25, 1.2, 2.6], ['dama', 1.4, 0.8, 3.6], ['soldado', 1.0, -1.3, 0.7],
   ['dama', -1.3, -1.0, 0.9], ['nino', -0.9, -1.3, 1.1], ['visitante', 2.4, 2.9, 0.6], ['dama', 2.1, 3.3, 0.9], ['obrero', 3.2, 0.5, -1.7], ['caballero', 3.0, -0.5, -1.4],
   ['institutriz', 2.9, 3.9, -0.5], ['nino', 3.25, 3.75, -0.7], ['nina', 2.95, 4.2, -0.4], ['caballero', -2.5, 2.9, 2.4], ['dama', -2.2, 2.5, 2.7], ['visitante', 4.1, 1.3, -1.5]]
    .forEach(([t, x, z, r], i) => gB.add(gente(K, x, z, r, { tipo: t, semilla: 31 + i, pose: i % 4 === 3 ? 'quieto' : 'andar' })));

  // C: las tres etapas lado a lado
  const gC = new THREE.Group(), DX = 7.6, t1 = torre(K, { etapa: 1 }), t2 = torre(K, { etapa: 2 }), t3 = torre(K, { etapa: 3 });
  t1.position.x = -DX; t3.position.x = DX;
  gC.add(t1, t2, t3, suelo(K, 3 * DX + 3.4, 8.6, 0, 0.3, { tipo: 'grava', semilla: 7 }));
  const sC = new THREE.Group();
  // la obra: el cerco de tablas, las vigas apiladas y la caseta
  for (let i = 0; i < 6; i++) pon(sC, K.malla(K.caja(0.9, 0.06, 0.08), EX.hierroD, O(0.002)), -DX - 1.2 + (i % 2) * 0.1, 0.03 + Math.floor(i / 2) * 0.065, 3.6 + (i % 2) * 0.12);
  pon(sC, K.malla(K.caja(0.8, 0.45, 0.5), EX.obra, O(0.003)), -DX + 3.5, 0.22, 3.4);
  pon(sC, K.malla(K.caja(0.9, 0.06, 0.6), EX.zincD, O(0.003)), -DX + 3.5, 0.48, 3.4);
  for (let i = 0; i < 14; i++) pon(sC, K.malla(K.caja(0.06, 0.32, 0.03), EX.obraD, O(0.0015)), -DX - 3.5 + i * 0.5, 0.16, 4.2);
  gC.add(sC); fundir(K, sC, 0.005);
  const bC = new THREE.Group();
  for (const [px, s] of [[DX - 3.4, 1], [DX + 3.6, 0.95]]) pon(bC, castano(K, s, px), px, 0, -3.3);
  pon(bC, farola(K), DX + 1.9, 0, 3.3); pon(bC, farola(K), DX - 1.9, 0, 3.3); pon(bC, parterre(K, 2.2, 1.1, DX + 3.2, 3.8, { semilla: 4 }), 0, 0, 0);
  fundir(K, bC, 0.005); gC.add(bC);
  [['obrero', -DX - 0.9, 3.3, 0.4], ['obrero', -DX - 0.4, 3.55, -0.6], ['obrero', -DX + 0.6, 1.4, 2.2], ['obrero', -DX + 2.9, 3.6, 1.1], ['caballero', -DX + 1.3, 3.9, 3.6],
   ['obrero', -0.6, 1.6, 0.4], ['obrero', 0.7, 2.5, -0.5], ['caballero', 1.5, 3.4, 3.4], ['dama', 1.9, 3.6, 3.7],
   ['dama', DX - 0.5, 1.2, 3.2], ['caballero', DX + 0.1, 1.5, 3.1], ['nino', DX + 0.5, 1.25, 3.0], ['visitante', DX + 1.0, -0.8, 0.5], ['nina', DX - 0.9, -0.6, 0.8]]
    .forEach(([t, x, z, r], i) => gC.add(gente(K, x, z, r, { tipo: t, semilla: 51 + i, pose: t === 'obrero' ? (i % 2 ? 'cargar' : 'quieto') : 'andar' })));

  const nA = tri(tA), nB = tri(tB), n1 = tri(t1), n2 = tri(t2), n3 = tri(t3);
  window.__expo = Object.assign(window.__expo || {}, { torre: { A: nA, B: nB, C: [n1, n2, n3], barras: tA.userData.barras } });
  const k = n => Math.round(n / 1000) + ' k';
  return [
    { g: gA, pieza: tA, anim: vivo(gA),
      nombre: 'La torre de 1889, terminada y sobria',
      texto: 'Entera, a escala de juego: 6 × 6 baldosas de base y unas 15 de alto, con la curva real de los pies. Los cuatro pies de celosía (largueros que afinan, anillos y cruces de San Andrés en cada tramo, paneles más finos en las caras de afuera) se apoyan en sus pilas de caliza y se juntan hacia los 175 m en el fuste. Entre los pies, los cuatro arcos decorativos, vigas curvas de celosía por donde la gente pasa de a tres sin agacharse. Arriba, la primera plataforma con su friso de arcadas, la segunda, el fuste, la galería de vidrio de la tercera, el campanil de cuatro nervios y la linterna con su cúpula dorada. Se ve el cielo a través de todo.',
      nota: `Firme: las medidas (125 m de base, 57,6 m la primera plataforma, 115,7 la segunda, 276 la tercera, 300 la linterna) y el color de la Exposición, el pardo rojizo de mayo de 1889 sobre el rouge Venise de la obra. Estimado: el número de tramos de la celosía (la real tiene muchos más) y la forma exacta del campanil. La torre sola: ${k(nA)} triángulos.`,
      motor: 'En el juego: el héroe en la esquina del fondo; la luz que se recoge nace bajo los arcos y la gente cruza entre los pies.' },
    { g: gB, pieza: tB, anim: vivo(gB), reco: true,
      nombre: 'La torre de la fiesta',
      texto: 'Lo de A más la Exposición abierta: los cuatro restaurantes de la primera plataforma (el ruso con su cúpula de cebolla, el bar angloamericano, el flamenco y el francés), los gallardetes en las barandas y la gran bandera tricolor de la punta, el faro de la linterna que gira con sus haces azul, blanco y rojo, los ascensores que suben y bajan por dentro de los pies (Roux-Combaluzier hasta la primera, Otis hasta la segunda), las taquillas al pie de cada pie y, debajo, la fuente de Saint-Vidal con su grupo de yeso y sus chorros. Alrededor, el Campo de Marte con sus parterres, castaños, farolas de gas, bancos y quioscos, y la gente de 1889 paseando.',
      nota: `Recomiendo esta: es la torre de 1889 como la vio el visitante, y todo lo que suma se puede encender por partes en el juego. Firme: los cuatro restaurantes, los ascensores de esas casas, el faro tricolor y la fuente monumental de Saint-Vidal bajo la torre. Estimado: la forma de cada restaurante y de la fuente. La torre sola: ${k(nB)} triángulos.`,
      motor: 'En el juego: la torre de la última etapa; las banderas, los ascensores y el faro llegan con los saberes, y de noche la linterna y las farolas se encienden.' },
    { g: gC, pieza: t2, anim: vivo(gC),
      nombre: 'Las tres etapas, como crecerá en el juego',
      texto: 'Las tres torres a la misma escala, lado a lado. A la izquierda, 1887-88: los cuatro pies hasta los 50 m, apoyados en sus andamios de madera, con una grúa trepadora girando en lo alto de cada pie; al pie, las vigas apiladas, la caseta y los obreros. Al centro, 1888: los pies se juntan en la primera plataforma, los arcos y el friso de arcadas ya están, y la obra llega a la segunda plataforma con las grúas arriba. A la derecha, 1889: terminada, con la gente que ya pasea.',
      nota: `Firme: el orden de la obra (los pies sobre andamios y cajas de arena, la unión en la primera plataforma en marzo de 1888, la segunda en agosto, la punta el 31 de marzo de 1889) y las grúas trepadoras de Eiffel sobre los largueros. Estimado: los andamios y las grúas, simplificados. Triángulos por etapa: ${k(n1)}, ${k(n2)} y ${k(n3)}.`,
      motor: 'En el juego: la torre es una pieza POR ETAPAS, como Notre-Dame en la época de París: torre(K, { etapa: 1 | 2 | 3, fiesta }) arma cada una; cada etapa cambia la silueta, y la fiesta se enciende al cerrar la época.' },
  ];
}
