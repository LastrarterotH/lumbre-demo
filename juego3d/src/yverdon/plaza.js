/* ============================================================
   yverdon/plaza · fila 3 de la hoja: LA PLAZA, la segunda pieza (docs/era17-plan.md)
   La plaza frente al castillo hacia 1810 (hoy la place Pestalozzi; el monumento de 1890 no va), a 8 m por baldosa como
   el castillo, para que se puedan poner juntos en el tablero. Tres vistas de la misma plaza:
   A · la plaza entera desde el noreste (desde el castillo): el templo de frente, el ayuntamiento y el logis a un lado;
   B · el templo desde el sureste, con las casas del lado norte de la plaza;
   C · el lado sur desde el noroeste: el rincón del castillo, el ayuntamiento y el logis del instituto de niñas.
   Lo verificado (2026-10-21):
   - el templo, de Jean-Michel Billon (Ginebra), 1753-1757 (DHS, hls-dhs-dss.ch/fr/articles/019377); la fachada de piedra
     de Hauterive, recta con las esquinas curvas, cinco vanos abajo, tres arriba con el reloj de 1755, aletas, jarrones y
     el frontón curvo de Nahl tallado por Lambelet (ficha PBC 6568 de la Confederación); el campanario medieval del
     siglo XIV, realzado en 1608-1609 por Daniel Heintz con el piso de óculos ovales y la flecha de toba
     (fr.wikipedia, «Temple d'Yverdon-les-Bains»); la planta, de OSM (way 79904729);
   - el ayuntamiento, de Abraham Burnand (proyecto de 1767, la fecha 1769 en el frontón, la primera sesión en 1773),
     siete ejes, la Grenette en los siete arcos, el frontón con el escudo, en el lado sur de la plaza (folleto de los
     250 años del Hôtel de Ville, yverdon-les-bains.ch; fr.wikipedia, «Yverdon-les-Bains»);
   - el instituto de niñas, desde 1806 en el logis de l'Aigle royal (de Béat de Hennezel, 1774-1776), contiguo al
     ayuntamiento; Rosette Kasthofer lo dirige desde 1808 (fr.wikipedia, «Logis de l'Aigle royal»; DHS 009035 y 009036).
   Lo NO confirmado (va como estimación): las alturas (la fachada del templo ~23 m y la torre ~35 m, de fotos; el
   ayuntamiento y el logis, por los pisos), los pisos y el techo del logis, las casas del lado norte de la plaza, y si
   en 1810 había fuente o árboles en la plaza (no se ponen).
   La gente de 1810 va a la escala del juego (~1,0), y las casas de la villa a la vara (algo menos que las reales).
   ============================================================ */
import * as THREE from 'three';
import { YV, pon, caja, propia, r2, O, h3, matRep, matCrepi, matMolasa, matTablas, matTuiles, TUILE, textura, techo, cono, chimenea, ventana, puerta,
  placaArco, memoGeo, casa, carro, piso, persona, animarGente, fundir } from './comun.js';

export const FILA = { titulo: '3 · La plaza', sub: 'la segunda pieza, frente al castillo: el templo (1757) y el ayuntamiento (1773), con el instituto de niñas al lado; las tres a 8 m por baldosa, como el castillo, con gente de 1810', clase: 'ancha' };
export const ESCALA = { plaza: 8, mercado: 8, ninas: 8 };   // metros por baldosa (la del castillo: se pueden poner juntos)
const ESC = 8, M = v => v / ESC, RM = v => r2(v / ESC);

/* ---------- el mercado ----------
   Los puestos van a la escala de la gente (una persona mide ~1,0), no a la de los edificios: a 8 m por baldosa un
   mostrador real mediría 0,1 y no se leería. */
const texToldo = (a, b) => textura('yv-toldo-' + a + b, 32, 32, (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 4, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, 0, w, 3); }, { repetir: true });
const BIENES = {
  manzanas: ['#d8553a', '#e8a03a', '#c9452e', '#b8c25a'], coles: ['#8fbf6a', '#a7cf7e', '#79a957'], huevos: ['#f3ead6', '#e9dcc0', '#efe2c8'],
  pescado: ['#b8c4c8', '#9eadb3', '#c9d2d4'], flores: ['#f0d36a', '#d9a3c4', '#f3eed8', '#e07a6a'], pan: ['#d9a35c', '#c88d48', '#e2b06e'],
  castanas: ['#7a4a2a', '#8e5a34', '#6a3e22'], nabos: ['#efe6d8', '#d9b8d0', '#e9dcc8'],
};
/* un cesto de mimbre lleno (r: el radio de la boca) */
export function cesto(K, que = 'manzanas', r = 0.06, semilla = 1) {
  const g = new THREE.Group(), C = BIENES[que] || BIENES.manzanas;
  pon(g, K.malla(K.cilindro(r2(r), r2(r * 0.78), r2(r * 0.9), 10), '#b9925c', O(0.0015)), 0, r * 0.45, 0);
  pon(g, K.malla(K.toro(r2(r), r2(r * 0.09), Math.PI * 2, 0.5), '#9a7444', { sinTinta: true }), 0, r * 0.9, 0).rotation.x = Math.PI / 2;
  const n = que === 'pescado' ? 3 : 5, rr = que === 'coles' ? r * 0.42 : que === 'pan' ? r * 0.38 : r * 0.3;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + semilla, d = i ? r * 0.48 : 0, o = K.malla(K.esfera(r2(rr), 0.4), C[(i + semilla) % C.length], { sinTinta: true });
    if (que === 'pescado') { o.scale.set(2.2, 0.5, 0.7); o.rotation.y = a; }
    if (que === 'pan') o.scale.set(1.4, 0.7, 1);
    pon(g, o, Math.cos(a) * d, r * 0.9 + rr * 0.35, Math.sin(a) * d);
  }
  return g;
}
/* el puesto de mercado: el mostrador de tablas sobre caballetes, el toldo de lona a rayas sobre cuatro varas (más bajo
   adelante), lo que se vende encima (cestos, quesos, panes) y debajo los cajones */
export function puesto(K, { w = 0.62, d = 0.3, toldo = ['#efe2c2', '#c9705a'], cosas = ['manzanas', 'coles', 'queso'], semilla = 1, sinToldo = false } = {}) {
  const g = new THREE.Group(), hm = 0.24;
  pon(g, K.malla(K.caja(r2(w), 0.022, r2(d)), matTablas(K, w, d, 'maderaL'), O(0.002)), 0, hm, 0);
  [-1, 1].forEach(s => { [-1, 1].forEach(t => { const p = caja(K, 0.018, hm, 0.018, YV.maderaD, O(0.001)); p.position.set(s * (w / 2 - 0.05), hm / 2, t * (d / 2 - 0.04)); p.rotation.x = t * 0.12; g.add(p); }); });
  // lo de encima
  const L = cosas.length;
  cosas.forEach((c, i) => {
    const x = -w / 2 + w * (i + 0.5) / L;
    if (c === 'queso') { [0, 1, 2].forEach(k => pon(g, K.malla(K.cilindro(0.055, 0.055, 0.03, 12), k === 1 ? '#e8c96a' : '#dcb556', O(0.0015)), x + (k - 1) * 0.02, hm + 0.026 + k * 0.03, 0)); pon(g, caja(K, 0.04, 0.03, 0.03, '#f0d98a', { sinTinta: true }), x + 0.06, hm + 0.026, 0.05); }
    else if (c === 'tela') { ['#3c5478', '#c9705a', '#e3d4ae', '#5d8a63'].forEach((cc, k) => pon(g, caja(K, 0.07, 0.022, 0.12, cc, O(0.0015)), x - 0.06 + (k % 2) * 0.09, hm + 0.022 + Math.floor(k / 2) * 0.022, 0)); }
    else { const b = cesto(K, c, 0.06, semilla + i); b.position.set(x, hm + 0.011, (i % 2 ? 0.03 : -0.03)); g.add(b); }
  });
  // debajo: los cajones y un cesto
  pon(g, K.malla(K.caja(0.12, 0.08, 0.1), matTablas(K, 0.12, 0.08), O(0.0015)), -w * 0.25, 0.04, -0.02);
  const b2 = cesto(K, cosas.find(c => BIENES[c]) || 'coles', 0.055, semilla + 7); b2.position.set(w * 0.3, 0, d * 0.65); g.add(b2);
  if (!sinToldo) {
    const ha = 0.66, hb = 0.52, dd = d + 0.12;
    [[-1, -1, ha], [1, -1, ha], [-1, 1, hb], [1, 1, hb]].forEach(([s, t, h]) => pon(g, K.malla(K.cilindro(0.008, 0.009, r2(h), 5), YV.maderaD, O(0.001)), s * (w / 2 + 0.02), h / 2, t * dd / 2));
    const [a, b] = toldo, mt = matRep(K, 'yv-toldo-' + a + b, texToldo(a, b), Math.max(1, Math.round(w / 0.16)), 1);
    const lona = K.malla(K.caja(r2(w + 0.1), 0.008, r2(Math.hypot(dd + 0.08, ha - hb))), mt, O(0.0015));
    lona.position.set(0, (ha + hb) / 2 + 0.006, 0); lona.rotation.x = Math.atan2(ha - hb, dd + 0.08); g.add(lona);
    // el faldón de la lona adelante, con su borde
    const fal = K.malla(K.caja(r2(w + 0.1), 0.05, 0.006), mt, O(0.001)); fal.position.set(0, hb - 0.02, dd / 2 + 0.04); g.add(fal);
  }
  return g;
}

/* ---------- la gente de la plaza ---------- */
const FALDAS = ['#7a5a4a', '#5e6f8c', '#8a6a3a', '#6d7f5a', '#9a5a4a'], CHALES = ['#c9a35a', '#d9a0a0', '#e3d4ae', '#a9c4dc', '#c98f52'];
/* la vendedora del mercado: falda de lana, delantal, chal cruzado y cofia blanca (sin la capota de las damas) */
const vendedora = (K, x, z, rot, s = 0, pose = 'quieto', e = {}) => persona(K, x, z, rot, { tipo: 'dama', pose, e, semilla: s, colorRopa: FALDAS[s % FALDAS.length], delantal: YV.blancoR, chal: CHALES[s % CHALES.length], colorPelo: ['#6b4a2e', '#4a3426', '#8a6a3a'][s % 3], piel: s % 3, vestir: { sombrero: null, cofia: s % 3 === 0, talle: null } });
/* Rosette Kasthofer (1779-1857), la directora del instituto de niñas: vestido oscuro de talle alto, chal claro y capota */
const kasthofer = (K, x, z, rot, pose = 'quieto') => persona(K, x, z, rot, { tipo: 'dama', pose, colorRopa: '#4f5f80', chal: YV.lino, colorPelo: '#5a3d25', vestir: { talle: YV.lino } });
/* una niña del instituto (vestido claro, delantal; algunas con cofia) */
const nina = (K, x, z, rot, s, pose = 'andar') => persona(K, x, z, rot, { tipo: 'nina', semilla: s, pose, vestir: { cofia: s % 3 === 0 } });

/* el mercado: una fila de puestos a lo largo de x desde (x0, z0), con su vendedora detrás de cada uno (de frente a la
   plaza, +z) y quien compra delante; `cuales`: lo que se vende en cada puesto */
const TOLDOS = [['#efe2c2', '#c9705a'], ['#f1e9d6', '#5e7fa6'], ['#efe2c2', '#7f9a5a'], ['#f3ead2', '#c9a35a']];
function mercado(K, g, gente, x0, z0, cuales, { paso = 0.95, sem = 0, rot = 0 } = {}) {
  const fila = new THREE.Group(); fila.position.set(x0, 0, z0); fila.rotation.y = rot; g.add(fila);
  const fg = new THREE.Group(); fg.position.copy(fila.position); fg.rotation.y = rot; gente.add(fg);
  cuales.forEach((cosas, i) => {
    const p = puesto(K, { cosas, toldo: TOLDOS[(i + sem) % TOLDOS.length], semilla: i + sem }); p.position.set(i * paso, 0, 0); fila.add(p);
    fg.add(vendedora(K, i * paso + (i % 2 ? 0.12 : -0.1), -0.34, 0.1 * (i % 2 ? 1 : -1), i + sem, i % 3 === 1 ? 'senal' : 'quieto'));
  });
  return fila;
}

/* ---------- las casas de la villa ----------
   Una hilera de casas pegadas (las de la ciudad vieja comparten muro), cada una distinta: ancho, pisos, revoque,
   techo, postigos, la tienda o la cochera de la planta baja y lo que tiene afuera. A lo largo de x, el frente a +z,
   desde x = 0. Devuelve el grupo y su largo. */
function hilera(K, lista) {
  const g = new THREE.Group(); let x = 0;
  lista.forEach((c, i) => {
    const { W = 0.7, dz = 0, ...op } = c, h = casa(K, { semilla: i + 3, hB: 0.3, hP: 0.23, ...op, W });
    h.position.set(x + W / 2, 0, dz); g.add(h); x += W;
  });
  g.userData.largo = x; return g;
}

/* ---------- las piezas de la arquitectura de piedra (en metros: se pasan por M) ---------- */
/* el techo de faldones en anillos (a: medio ancho en x, b: medio fondo en z, y: alto), del alero a la cumbrera, con
   faldón en las cuatro caras: el de cuatro aguas con su coyau, o la mansarda (el quiebre: abajo empinado, arriba tendido).
   Las uv en unidades del mundo, como los techos de comun.js */
function techoAnillos(K, an, gr = 0.003) {
  const pos = [], uv = [], k = 1 / TUILE;
  const quad = (P, U) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...P[i]); uv.push(...U[i]); } };
  let sL = 0, sP = 0;
  for (let i = 0; i < an.length - 1; i++) {
    const A = an[i], B = an[i + 1], dL = Math.hypot(A.b - B.b, B.y - A.y), dP = Math.hypot(A.a - B.a, B.y - A.y);
    quad([[-A.a, A.y, A.b], [A.a, A.y, A.b], [B.a, B.y, B.b], [-B.a, B.y, B.b]], [[-A.a * k, sL * k], [A.a * k, sL * k], [B.a * k, (sL + dL) * k], [-B.a * k, (sL + dL) * k]]);
    quad([[A.a, A.y, -A.b], [-A.a, A.y, -A.b], [-B.a, B.y, -B.b], [B.a, B.y, -B.b]], [[-A.a * k, sL * k], [A.a * k, sL * k], [B.a * k, (sL + dL) * k], [-B.a * k, (sL + dL) * k]]);
    quad([[A.a, A.y, A.b], [A.a, A.y, -A.b], [B.a, B.y, -B.b], [B.a, B.y, B.b]], [[-A.b * k, sP * k], [A.b * k, sP * k], [B.b * k, (sP + dP) * k], [-B.b * k, (sP + dP) * k]]);
    quad([[-A.a, A.y, -A.b], [-A.a, A.y, A.b], [-B.a, B.y, B.b], [-B.a, B.y, -B.b]], [[-A.b * k, sP * k], [A.b * k, sP * k], [B.b * k, (sP + dP) * k], [-B.b * k, (sP + dP) * k]]);
    sL += dL; sP += dP;
  }
  const A = an[0];
  for (const P of [[-A.a, A.y, -A.b], [A.a, A.y, -A.b], [A.a, A.y, A.b], [-A.a, A.y, -A.b], [A.a, A.y, A.b], [-A.a, A.y, A.b]]) { pos.push(...P); uv.push(0, 0); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals();
  const g = new THREE.Group(); g.add(K.malla(propia(geo), matTuiles(K), O(gr)));
  const T = an[an.length - 1]; if (T.a > 0.02) pon(g, caja(K, r2(2 * T.a), 0.018, 0.026, YV.tuileD, O(0.0015)), 0, T.y + 0.004, 0);   // la cumbrera
  [-1, 1].forEach(s => { pon(g, caja(K, r2(2 * A.a), 0.014, 0.012, YV.aleroD, { grosor: 0.0015, sombra: false }), 0, A.y - 0.004, s * (A.b - 0.005)); pon(g, caja(K, 0.012, 0.014, r2(2 * A.b), YV.aleroD, { grosor: 0.0015, sombra: false }), s * (A.a - 0.005), A.y - 0.004, 0); });
  return g;
}
/* una forma extruida (de z = 0 a z = e), en caché por clave */
const extr = (K, clave, forma, e, seg = 8) => memoGeo(K, 'yvpl-' + clave + '_' + r2(e), () => propia(new THREE.ExtrudeGeometry(forma(), { depth: e, bevelEnabled: false, curveSegments: seg })));
/* el frontón: triangular (w de base, h de alto) o curvo (el segmento de arco), con su cornisa; la base en y = 0 */
function fronton(K, w, h, e, color, { curvo = false, gr = 0.002 } = {}) {
  const forma = () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); if (curvo) s.quadraticCurveTo(0, h * 2, -w / 2, 0); else { s.lineTo(0, h); s.closePath(); } return s; };
  const g = new THREE.Group(); g.add(K.malla(extr(K, `fr${curvo}${r2(w)}_${r2(h)}`, forma, e), color, O(gr)));
  if (!curvo) [-1, 1].forEach(s => { const L = Math.hypot(w / 2, h) + 0.01, c = caja(K, r2(L), 0.012, r2(e + 0.012), YV.calL, O(0.0015)); c.position.set(s * w / 4, h / 2 + 0.004, e / 2); c.rotation.z = -s * Math.atan2(h, w / 2); g.add(c); });
  return g;
}
/* la esfera del reloj: el disco claro con su marco, las horas y las dos agujas */
function reloj(K, r) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(r2(r * 1.18), r2(r * 1.18), 0.006, 16), YV.jaune, O(0.0015)), 0, 0, 0.003).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.cilindro(r2(r), r2(r), 0.004, 16), YV.calL, { sinTinta: true }), 0, 0, 0.007).rotation.x = Math.PI / 2;
  pon(g, caja(K, r2(r * 0.12), r2(r * 0.75), 0.003, YV.negro, { sinTinta: true }), 0, r * 0.3, 0.011);
  const m = caja(K, r2(r * 0.1), r2(r * 0.55), 0.003, YV.negro, { sinTinta: true }); m.position.set(r * 0.2, -r * 0.1, 0.012); m.rotation.z = 2.2; g.add(m);
  return g;
}

/* la piedra amarilla de Hauterive en sillares (la de las fachadas del templo y del ayuntamiento) */
const texHauterive = () => textura('yv-hauterive', 64, 64, (g, w, h) => {
  g.fillStyle = '#c7a45a'; g.fillRect(0, 0, w, h);
  const B = ['#e3c47a', '#dcb96a', '#e9cd88', '#d6b264', '#e6c67f', '#e0be72'];
  for (let f = 0; f < 4; f++) { let x = -h3(f, 5) * 22; while (x < w) { const L = 18 + h3(f, x, 7) * 16; g.fillStyle = B[Math.floor(h3(f, x, 4) * B.length)]; g.fillRect(x + 1, f * 16 + 1, L - 1.5, 14.5); g.fillStyle = 'rgba(255,246,214,.22)'; g.fillRect(x + 1, f * 16 + 1, L - 1.5, 2); x += L; } }
}, { repetir: true });
const matHaut = (K, w, h) => matRep(K, 'yv-hauterive', texHauterive(), w / 0.25, h / 0.25);
/* un trozo de cilindro (las esquinas curvas de la fachada del templo): radio r, alto h, del ángulo a0 al a0 + da */
const cil = (K, r, h, a0, da, mat, gr = 0.002) => K.malla(memoGeo(K, `yvpl-cil${r2(r)}_${r2(h)}_${r2(a0)}_${r2(da)}`, () => propia(new THREE.CylinderGeometry(r, r, h, 8, 1, false, a0, da))), mat, O(gr));
/* el jarrón de piedra de las balaustradas barrocas */
function jarron(K, s) {
  const pts = [[0.001, 0], [0.32, 0], [0.32, 0.12], [0.16, 0.2], [0.14, 0.34], [0.36, 0.62], [0.4, 0.86], [0.26, 1.04], [0.2, 1.12], [0.24, 1.2], [0.001, 1.34]].map(([a, b]) => new THREE.Vector2(r2(a * s), r2(b * s)));
  return K.malla(memoGeo(K, 'yvpl-jarron' + r2(s), () => propia(new THREE.LatheGeometry(pts, 8))), YV.jauneL, O(0.0015));
}

/* ---------- EL TEMPLO (1753-1757) ----------
   De Jean-Michel Billon, de Ginebra (planos y obra, 1753-1757). La fachada a la plaza (al este, de frente al castillo) es
   de piedra amarilla de Hauterive, recta con las ESQUINAS CURVAS (convexas): abajo, cinco vanos de medio punto con el
   portal al centro bajo su frontoncito; arriba, un cuerpo de tres vanos (dos ventanas y, al medio, el reloj de 1755),
   con las aletas y los jarrones; y el remate, el FRONTÓN CURVO esculpido (diseño de Nahl, talla de Henri Lambelet). La
   nave, de unos 21 × 30 m, de revoque, con su techo de cuatro aguas. El campanario es la torre MEDIEVAL que se conservó
   (siglo XIV, de piedra gris), realzada en 1608-1609 por Daniel Heintz con un piso de óculos ovales, con cuatro piñones
   con reloj y la flecha octogonal de toba; está en el costado norte, unos 20 m detrás de la fachada (el plano de OSM).
   En metros; el frente (la fachada) a +z en z = 0, la nave hacia -z; el norte (la torre) a +x. */
export const TEMPLO = { W: 21, L: 30, muro: 12, techo: 8.8, abajo: 11.5, arriba: 18, remate: 22.6, torre: { x: 11, z: -20.25, lado: 8.5, fuste: 23, flecha: 11.5 } };
export function templo(K, { flancoSur = false } = {}) {
  const T = TEMPLO, g = new THREE.Group(), w = T.W / 2, L = T.L, R = 2.2, wf = w - R;
  // la nave
  pon(g, K.malla(K.caja(RM(T.W), RM(T.muro), RM(L)), matCrepi(K, 'cal', M(L), M(T.muro)), O(0.003)), 0, M(T.muro / 2), M(-L / 2 - 0.5));
  pon(g, caja(K, RM(T.W + 0.4), M(0.7), RM(L + 0.3), YV.molasaD, O(0.0015)), 0, M(0.35), M(-L / 2 - 0.5));
  pon(g, caja(K, RM(T.W + 0.6), M(0.5), RM(L), YV.jauneL, O(0.0015)), 0, M(T.muro - 0.25), M(-L / 2 - 0.5));
  const t = techoAnillos(K, [{ a: M(w + 0.7), b: M(L / 2 + 0.7), y: -M(0.35) }, { a: M(w), b: M(L / 2), y: 0.012 }, { a: 0.002, b: M(L / 2 - w * 0.95), y: M(T.techo) }]);
  t.position.set(0, M(T.muro), M(-L / 2 - 0.5)); g.add(t);
  // las ventanas altas de la nave: en el costado norte (+x) y, si se pide, en el sur
  [-5.2, -11, -27.5].forEach(z => [1, ...(flancoSur ? [-1] : [])].forEach(s => { const v = ventana(K, M(2.0), M(5.6), { arco: true, marco: YV.jaune }); v.rotation.y = s * Math.PI / 2; v.position.set(s * M(w), M(4.0), M(z)); g.add(v); }));
  // LA FACHADA. El cuerpo bajo: el frente recto y las dos esquinas curvas, con el zócalo y el entablamento
  const H1 = T.abajo, zf = 0.9;   // la fachada sale 0,9 m de la nave
  pon(g, K.malla(K.caja(RM(wf * 2), RM(H1), M(1.6)), matHaut(K, M(wf * 2), M(H1)), O(0.003)), 0, M(H1 / 2), M(zf - 0.8));
  [-1, 1].forEach(s => { const c = cil(K, M(R), M(H1), s > 0 ? 0 : -Math.PI / 2, Math.PI / 2, matHaut(K, M(R * 1.6), M(H1))); c.position.set(s * M(wf), M(H1 / 2), M(zf - R)); g.add(c); });
  pon(g, caja(K, RM(wf * 2 + 0.2), M(0.8), M(1.8), YV.molasaD, O(0.0015)), 0, M(0.4), M(zf - 0.8));
  pon(g, caja(K, RM(wf * 2), M(0.9), M(2.2), YV.jauneL, O(0.0015)), 0, M(H1 - 0.45), M(zf - 0.9));   // la cornisa
  [-1, 1].forEach(s => { const c = cil(K, M(R + 0.35), M(0.9), s > 0 ? 0 : -Math.PI / 2, Math.PI / 2, YV.jauneL, 0.0015); c.position.set(s * M(wf), M(H1 - 0.45), M(zf - R)); g.add(c); });
  // las pilastras (seis) y los cinco vanos de medio punto: el portal al centro con su frontoncito
  [-8.1, -5.6, -1.9, 1.9, 5.6, 8.1].forEach(x => pon(g, caja(K, M(0.85), M(H1 - 1.7), M(0.3), YV.jaune, O(0.0012)), M(x), M(0.8 + (H1 - 1.7) / 2), M(zf + 0.12)));
  [-3.75, 3.75].forEach(x => { const v = ventana(K, M(1.9), M(5.2), { arco: true, marco: YV.jauneL }); v.position.set(M(x), M(3.6), M(zf)); g.add(v); });
  [-1, 1].forEach(s => { const a = s > 0 ? Math.PI * 0.27 : -Math.PI * 0.27, v = ventana(K, M(1.6), M(4.6), { arco: true, marco: YV.jauneL }); v.position.set(s * M(wf + Math.sin(Math.abs(a)) * R), M(3.9), M(zf - R + Math.cos(a) * R)); v.rotation.y = a; g.add(v); });
  const po = puerta(K, M(2.6), M(5.0), { arco: true, marco: YV.jauneL, color: 'maderaD' }); po.position.set(0, M(0.8), M(zf)); g.add(po);
  const fp = fronton(K, M(4.2), M(1.1), M(0.5), YV.jaune); fp.position.set(0, M(6.55), M(zf)); g.add(fp);
  // el cuerpo alto: tres vanos (dos ventanas y el reloj de 1755), pilastras, las aletas y su cornisa
  const W2 = 11.4, H2 = T.arriba - H1;
  pon(g, K.malla(K.caja(M(W2), RM(H2), M(1.2)), matHaut(K, M(W2), M(H2)), O(0.003)), 0, M(H1 + H2 / 2), M(zf - 0.7));
  [-5.2, -1.9, 1.9, 5.2].forEach(x => pon(g, caja(K, M(0.8), RM(H2 - 1), M(0.3), YV.jaune, O(0.0012)), M(x), M(H1 + (H2 - 1) / 2), M(zf + 0.0)));
  [-3.55, 3.55].forEach(x => { const v = ventana(K, M(1.6), M(3.4), { arco: true, marco: YV.jauneL }); v.position.set(M(x), M(H1 + 1.4), M(zf - 0.1)); g.add(v); });
  const rj = reloj(K, M(1.15)); rj.position.set(0, M(H1 + 3.4), M(zf - 0.1)); g.add(rj);
  pon(g, caja(K, M(W2 + 0.9), M(0.75), M(1.7), YV.jauneL, O(0.0015)), 0, M(T.arriba - 0.37), M(zf - 0.7));
  const aleta = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(M(3.6), 0); s.bezierCurveTo(M(3.6), M(1.6), M(0.6), M(1.4), M(0.5), M(H2 - 0.9)); s.lineTo(0, M(H2 - 0.9)); s.closePath(); return s; };
  [-1, 1].forEach(s => {
    const a = K.malla(extr(K, 'aleta', aleta, M(0.8)), YV.jaune, O(0.0015)); a.scale.x = s; a.position.set(s * M(W2 / 2), M(H1), M(zf - 0.9)); g.add(a);
    const vo = K.malla(K.cilindro(M(0.55), M(0.55), M(0.9), 10), YV.jauneL, O(0.0015)); vo.rotation.x = Math.PI / 2; vo.position.set(s * M(W2 / 2 + 3.3), M(H1 + 0.6), M(zf - 0.5)); g.add(vo);
  });
  // los jarrones sobre la cornisa baja (en las esquinas curvas y junto a las aletas) y sobre el cuerpo alto
  [[-1, 9.4, -1.0], [1, 9.4, -1.0], [-1, 6.9, 0.2], [1, 6.9, 0.2]].forEach(([s, x, z]) => { const j = jarron(K, M(1.7)); j.position.set(s * M(x), M(H1), M(zf + z)); g.add(j); });
  [-1, 1].forEach(s => { const j = jarron(K, M(1.4)); j.position.set(s * M(W2 / 2), M(T.arriba), M(zf - 0.4)); g.add(j); });
  // el remate: el frontón curvo esculpido, con su relieve (la cartela al centro y las hojas)
  const fr = fronton(K, M(W2 + 0.6), M(T.remate - T.arriba), M(0.9), YV.jaune, { curvo: true }); fr.position.set(0, M(T.arriba), M(zf - 1.0)); g.add(fr);
  const borde = fronton(K, M(W2 + 1.3), M(T.remate - T.arriba + 0.4), M(0.5), YV.jauneL, { curvo: true }); borde.position.set(0, M(T.arriba - 0.05), M(zf - 1.3)); g.add(borde);
  const ov = K.malla(K.esfera(1, 0.5), YV.jauneL, O(0.0012)); ov.scale.set(M(1.3), M(1.6), M(0.3)); ov.position.set(0, M(T.arriba + 1.9), M(zf - 0.05)); g.add(ov);
  [-1, 1].forEach(s => { const h = K.malla(K.esfera(1, 0.4), YV.jauneD, { sinTinta: true }); h.scale.set(M(1.6), M(0.6), M(0.25)); h.position.set(s * M(2.3), M(T.arriba + 1.1), M(zf - 0.08)); h.rotation.z = s * 0.35; g.add(h); });
  // EL CAMPANARIO medieval: el fuste de piedra gris, el piso de 1608 con sus óculos ovales, los cuatro piñones con
  // reloj y la flecha octogonal de toba
  const C = T.torre, tg = new THREE.Group(), lt = C.lado, ht = C.fuste; tg.position.set(M(C.x), 0, M(C.z)); g.add(tg);
  pon(tg, K.malla(K.caja(RM(lt), RM(ht), RM(lt)), matMolasa(K, M(lt) * 1.8, M(ht) * 1.8), O(0.003)), 0, M(ht / 2), 0);
  pon(tg, caja(K, RM(lt + 0.5), M(0.5), RM(lt + 0.5), YV.molasaL, O(0.0015)), 0, M(18.6), 0);
  [[0, 1], [Math.PI / 2, 1]].forEach(([ry]) => {
    const en = (o, y, u = 0) => { o.rotation.y = ry; o.position.set(ry ? M(lt / 2) : M(u), M(y), ry ? M(-u) : M(lt / 2)); tg.add(o); return o; };
    [-1.9, 1.9].forEach(u => { const o = K.malla(K.cilindro(M(0.75), M(0.75), M(0.25), 12), YV.hueco, { sinTinta: true }); o.scale.set(1, 1, 1.45); const m = new THREE.Group(); m.add(o); o.rotation.x = Math.PI / 2; const mr = K.malla(K.toro(M(0.8), M(0.16), Math.PI * 2, 0.5), YV.molasaL, O(0.001)); mr.scale.set(1, 1.45, 1); m.add(mr); en(m, 20.9, u); });
    en(ventana(K, M(0.5), M(1.8), { marco: YV.molasaL, cruz: false, repisa: false, hueco: true }), 9);
    en(ventana(K, M(0.5), M(1.8), { marco: YV.molasaL, cruz: false, repisa: false, hueco: true }), 14.5);
  });
  const hp = 4.2, fl = new THREE.Group(); fl.position.y = M(ht); tg.add(fl);
  for (let k = 0; k < 4; k++) {   // los cuatro piñones, cada uno con su reloj
    const p = new THREE.Group(); p.rotation.y = k * Math.PI / 2; fl.add(p);
    const pi = fronton(K, M(lt), M(hp), M(0.6), YV.molasaL); pi.position.set(0, 0, M(lt / 2 - 0.6)); p.add(pi);
    const rj2 = reloj(K, M(1.05)); rj2.position.set(0, M(1.55), M(lt / 2)); p.add(rj2);
  }
  pon(fl, K.malla(K.cono(M(lt * 0.5), M(C.flecha), 8), YV.tuf, O(0.003)), 0, M(C.flecha / 2), 0).rotation.y = Math.PI / 8;
  pon(fl, K.malla(K.cilindro(0.003, 0.005, M(2.2), 5), YV.hierro, O(0.001)), 0, M(C.flecha + 0.9), 0);
  pon(fl, K.malla(K.esfera(M(0.35), 0.5), YV.laton, { sinTinta: true }), 0, M(C.flecha + 0.6), 0);
  g.userData.alto = M(ht + C.flecha + 2);
  return g;
}

/* ---------- EL AYUNTAMIENTO (1767-1773) ----------
   De Abraham Burnand, de Moudon (proyecto de 1767; la fecha 1769 en el frontón; la primera sesión, en noviembre de 1773).
   En el lado sur de la plaza, mirando al norte, a unos 13 m del castillo. De piedra amarilla: siete ejes; abajo, siete
   arcos que abren la GRENETTE, el mercado cubierto y abovedado; dos pisos; el cuerpo central de tres ejes con cuatro
   pilastras y el frontón triangular con el escudo; el techo alto de cuatro aguas con lucarnas. Unos 22 × 25 m (OSM).
   En metros; el frente a +z en z = 0, el cuerpo hacia -z; +x es el costado oeste (el del logis). `lados`: los costados
   que llevan ventanas (-1 el este, 1 el oeste). */
export const AYUNTAMIENTO = { W: 22, D: 25, hB: 5.6, hP: 4.3, pisos: 2, ejes: 7, techo: 8.5 };
export function ayuntamiento(K, { lados = [-1] } = {}) {
  const A = AYUNTAMIENTO, g = new THREE.Group(), alto = A.hB + A.hP * A.pisos, w = A.W / 2, D = A.D, paso = A.W / A.ejes, wc = paso * 3, sale = 0.5;
  pon(g, K.malla(K.caja(RM(A.W), RM(alto), RM(D)), matCrepi(K, 'calS', M(D), M(alto)), O(0.003)), 0, M(alto / 2), M(-D / 2));
  pon(g, K.malla(K.caja(RM(A.W), RM(alto), M(0.6)), matHaut(K, M(A.W), M(alto)), O(0.003)), 0, M(alto / 2), M(-0.3));
  pon(g, K.malla(K.caja(RM(wc), RM(alto), M(sale + 0.3)), matHaut(K, M(wc), M(alto)), O(0.003)), 0, M(alto / 2), M(sale / 2 - 0.15));
  pon(g, caja(K, RM(A.W + 0.4), M(0.5), RM(D + 0.3), YV.molasaD, O(0.0015)), 0, M(0.25), M(-D / 2 + 0.1));
  [[A.hB, 0.4], [alto, 0.7]].forEach(([y, e]) => { pon(g, caja(K, RM(A.W + 0.5), M(e), RM(D + 0.5), YV.jauneL, O(0.0015)), 0, M(y - e / 2), M(-D / 2)); pon(g, caja(K, RM(wc + 0.5), M(e), M(sale + 0.6), YV.jauneL, O(0.0015)), 0, M(y - e / 2), M(sale / 2 + 0.05)); });
  // las cadenas de las esquinas y las cuatro pilastras del cuerpo central
  [-1, 1].forEach(s => pon(g, caja(K, M(0.9), RM(alto - 0.5), M(0.2), YV.jaune, O(0.0012)), s * M(w - 0.45), M((alto - 0.5) / 2 + 0.5), M(0.1)));
  [-wc / 2 + 0.4, -paso / 2, paso / 2, wc / 2 - 0.4].forEach(x => pon(g, caja(K, M(0.7), RM(alto - A.hB - 0.7), M(0.2), YV.jaune, O(0.0012)), M(x), M(A.hB + (alto - A.hB - 0.7) / 2), M(sale + 0.1)));
  // abajo, los siete arcos de la Grenette (el hueco oscuro de la bóveda); arriba, las ventanas de los dos pisos
  for (let i = 0; i < A.ejes; i++) {
    const x = -w + paso * (i + 0.5), zc = Math.abs(x) < wc / 2 ? sale : 0;
    const a = placaArco(K, M(2.3), M(4.3), 0.004, YV.hueco, { sinTinta: true }); a.position.set(M(x), M(0.5), M(zc) + 0.001); g.add(a);
    const c = placaArco(K, M(2.9), M(4.6), 0.003, YV.jauneD, { gr: 0.0012 }); c.position.set(M(x), M(0.5), M(zc) - 0.001); g.add(c);
    pon(g, caja(K, M(0.7), M(0.9), M(0.25), YV.jauneL, O(0.001)), M(x), M(4.55), M(zc + 0.1));   // la clave del arco
    for (let p = 0; p < A.pisos; p++) {
      const y = A.hB + p * A.hP + 0.85, h = p ? 2.2 : 2.6, v = ventana(K, M(1.3), M(h), { marco: YV.jauneL, volets: null }); v.position.set(M(x), M(y), M(zc)); g.add(v);
      if (!p) pon(g, caja(K, M(1.9), M(0.3), M(0.3), YV.jauneL, O(0.0012)), M(x), M(y + h + 0.45), M(zc + 0.12));   // el dintel con su cornisa
    }
  }
  // los costados (de revoque, con sus ventanas)
  for (const s of lados) for (let p = 0; p < A.pisos; p++) for (let i = 0; i < 6; i++) { const v = ventana(K, M(1.2), M(2.2), { marco: YV.jaune, volets: YV.verde }); v.rotation.y = s * Math.PI / 2; v.position.set(s * M(w), M(A.hB + p * A.hP + 0.85), M(-D * (i + 0.5) / 6 - 0.4)); g.add(v); }
  // el frontón con el escudo (la cartela) y la fecha de 1769
  const fr = fronton(K, M(wc + 0.6), M(2.8), M(0.6), YV.jaune); fr.position.set(0, M(alto), M(sale - 0.1)); g.add(fr);
  const es = new THREE.Shape(); es.moveTo(-0.5, 0.55); es.lineTo(0.5, 0.55); es.lineTo(0.5, -0.1); es.quadraticCurveTo(0.5, -0.5, 0, -0.65); es.quadraticCurveTo(-0.5, -0.5, -0.5, -0.1); es.closePath();
  const esc = K.malla(extr(K, 'escudo', () => es, 0.2), YV.jauneL, O(0.0012)); esc.scale.set(M(1.4), M(1.4), M(1)); esc.position.set(0, M(alto + 1.25), M(sale + 0.45)); g.add(esc);
  // el techo alto de cuatro aguas (la cumbrera a lo largo del fondo) y sus lucarnas
  const t = techoAnillos(K, [{ a: M(w + 0.7), b: M(D / 2 + 0.7), y: -M(0.35) }, { a: M(w), b: M(D / 2), y: 0.012 }, { a: 0.002, b: M(D / 2 - w * 0.9), y: M(A.techo) }]);
  t.position.set(0, M(alto), M(-D / 2)); g.add(t);
  const luc = (x, z, ry) => { const lg = new THREE.Group(); pon(lg, K.malla(K.caja(M(1.6), M(2.0), M(1.6)), matCrepi(K, 'calL', M(1.6), M(2.0)), O(0.0015)), 0, M(1.0), 0); const v = ventana(K, M(0.9), M(1.2), { marco: YV.alero, volets: null, repisa: false }); v.position.set(0, M(0.35), M(0.8)); lg.add(v); const tt = techo(K, M(1.6), M(2.0), { forma: 'pignon', H: M(1.0), vuelo: M(0.18), coyau: false, piñon: YV.calL }); tt.rotation.y = Math.PI / 2; tt.position.y = M(2.0); lg.add(tt); lg.rotation.y = ry; lg.position.set(M(x), M(alto + 1.3), M(z)); g.add(lg); };
  [-2, 2].forEach(i => luc(i * paso, -1.6, 0));
  for (const s of lados) [-7, -13, -19].forEach(z => luc(s * (w - 1.7), z, s * Math.PI / 2));
  [-1, 1].forEach(s => { const c = chimenea(K, M(1.1), M(2.6)); c.position.set(s * M(w * 0.45), M(alto + A.techo * 0.62), M(-D * 0.4)); g.add(c); });
  // en la Grenette: los sacos de grano bajo los arcos
  for (let i = 0; i < A.ejes; i += 2) { const x = -w + paso * (i + 0.5); for (let k = 0; k < 3; k++) pon(g, K.malla(K.esfera(1, 0.4), '#e3d4ae', O(0.0012)), M(x - 0.6 + k * 0.6), M(0.45), M(-0.9)).scale.set(M(0.38), M(0.5), M(0.38)); }
  g.userData.alto = M(alto + A.techo);
  return g;
}

/* ---------- EL LOGIS DE L'AIGLE ROYAL: el instituto de niñas ----------
   Contiguo al ayuntamiento por el oeste y algo retranqueado: más sencillo, de nueve ejes y unos 25 m de frente (OSM),
   de Béat de Hennezel (1774-1776). Fue posada unas décadas, se alquiló desde 1799 y desde 1806 tuvo el instituto de
   niñas de Pestalozzi (Krüsi y Hopf; Rosette Kasthofer lo tomó en 1808). Los pisos y el techo no están confirmados: va
   como sus vecinos, planta baja y dos pisos de revoque claro con marcos de Hauterive y el techo de cuatro aguas.
   En metros; el frente a +z en z = 0; +x es el oeste. */
export const LOGIS = { W: 25, D: 14, hB: 4.6, hP: 3.8, pisos: 3, ejes: 9, techo: 7 };
export function logis(K, { ladoOeste = false } = {}) {
  const A = LOGIS, g = new THREE.Group(), alto = A.hB + A.hP * (A.pisos - 1), w = A.W / 2, D = A.D, paso = A.W / A.ejes;
  pon(g, K.malla(K.caja(RM(A.W), RM(alto), RM(D)), matCrepi(K, 'crema', M(A.W), M(alto)), O(0.003)), 0, M(alto / 2), M(-D / 2));
  pon(g, K.malla(K.caja(RM(A.W + 0.2), M(0.8), RM(D + 0.2)), matMolasa(K, M(A.W), M(0.8)), O(0.0015)), 0, M(0.4), M(-D / 2));
  pon(g, caja(K, RM(A.W + 0.5), M(0.55), RM(D + 0.5), YV.jauneL, O(0.0015)), 0, M(alto - 0.27), M(-D / 2));
  pon(g, caja(K, RM(A.W + 0.1), M(0.3), M(0.3), YV.jaune, O(0.0012)), 0, M(A.hB), M(0.1));   // la faja sobre la planta baja
  [-1, 1].forEach(s => { for (let y = 0.9, i = 0; y < alto - 0.6; y += 1.0, i++) pon(g, caja(K, M(i % 2 ? 1.1 : 0.7), M(0.5), M(0.25), YV.jaune, { sinTinta: true }), s * M(w - (i % 2 ? 0.55 : 0.35)), M(y), M(0.1)); });
  for (let i = 0; i < A.ejes; i++) {
    const x = -w + paso * (i + 0.5), mid = i === 4;
    for (let p = 0; p < A.pisos; p++) {
      if (!p && mid) continue;
      const y = p ? A.hB + (p - 1) * A.hP + 0.75 : 1.3, v = ventana(K, M(1.2), M(p ? 2.0 : 2.2), { marco: YV.jaune, volets: p ? YV.verde : null }); v.position.set(M(x), M(y), 0); g.add(v);
    }
  }
  if (ladoOeste) for (let p = 1; p < A.pisos; p++) for (let i = 0; i < 3; i++) { const v = ventana(K, M(1.2), M(2.0), { marco: YV.jaune, volets: YV.verde }); v.rotation.y = Math.PI / 2; v.position.set(M(w), M(A.hB + (p - 1) * A.hP + 0.75), M(-D * (i + 0.5) / 3)); g.add(v); }
  // el portal al medio, con su escalinata
  const po = puerta(K, M(1.8), M(3.2), { arco: true, marco: YV.jaune, color: 'verdeD' }); po.position.set(0, M(0.75), 0); g.add(po);
  for (let k = 0; k < 3; k++) pon(g, caja(K, M(3.6 - k * 0.45), M(0.25 * (k + 1)), M(0.5), YV.molasa, O(0.0012)), 0, M(0.125 * (k + 1)), M(1.3 - k * 0.45));
  // el techo de cuatro aguas con sus lucarnas
  const t = techoAnillos(K, [{ a: M(w + 0.7), b: M(D / 2 + 0.7), y: -M(0.35) }, { a: M(w), b: M(D / 2), y: 0.012 }, { a: M(w - D / 2 * 0.95), b: 0.002, y: M(A.techo) }]);
  t.position.set(0, M(alto), M(-D / 2)); g.add(t);
  [-2, 0, 2].forEach(i => { const lg = new THREE.Group(); pon(lg, K.malla(K.caja(M(1.4), M(1.8), M(1.4)), matCrepi(K, 'crema', M(1.4), M(1.8)), O(0.0015)), 0, M(0.9), 0); const v = ventana(K, M(0.8), M(1.0), { marco: YV.alero, volets: null, repisa: false }); v.position.set(0, M(0.35), M(0.7)); lg.add(v); const tt = techo(K, M(1.4), M(1.8), { forma: 'pignon', H: M(0.9), vuelo: M(0.15), coyau: false, piñon: YV.crema }); tt.rotation.y = Math.PI / 2; tt.position.y = M(1.8); lg.add(tt); lg.position.set(M(i * paso), M(alto + 1.1), M(-1.4)); g.add(lg); });
  [-1, 1].forEach(s => { const c = chimenea(K, M(1.0), M(2.2)); c.position.set(s * M(w * 0.5), M(alto + A.techo * 0.6), M(-D * 0.55)); g.add(c); });
  g.userData.alto = M(alto + A.techo);
  return g;
}

/* ---------- el rincón del castillo (para medir al lado): la tour des Juifs y un tramo del ala oeste ----------
   Con las medidas de castillo.js (CASTILLO.torres.D y CASTILLO.alas.O), sin el resto: el ala termina en un corte de
   maqueta. En metros, en el marco del castillo (el este a +x, el sur a +z), con el origen en la torre. */
function rinconCastillo(K, { largo = 14 } = {}) {
  const g = new THREE.Group(), r = 4.8, h = 18.5, tal = 3.5, circ = 2 * Math.PI * r;
  pon(g, K.malla(K.cilindro(RM(r), RM(r + 0.8), RM(tal), 26), matMolasa(K, M(circ), M(tal), 'moliere'), O(0.004)), 0, M(tal / 2), 0);
  pon(g, K.malla(K.cilindro(RM(r), RM(r), RM(h - tal), 26), matCrepi(K, 'cal', M(circ), M(h - tal)), O(0.004)), 0, M(tal + (h - tal) / 2), 0);
  const co = cono(K, RM(r), M(8.4), { vuelo: M(0.55), radial: 26 }); co.position.y = M(h); g.add(co);
  [[-0.5, 15.9, true], [0.4, 15.9, true], [-0.2, 10, false]].forEach(([a, y, arco]) => { const v = ventana(K, M(arco ? 0.9 : 1.2), M(arco ? 1.6 : 1.85), { arco, marco: arco ? YV.tuf : YV.jaune }); v.position.set(Math.sin(a - Math.PI / 2) * M(r), M(y), Math.cos(a - Math.PI / 2) * M(r)); v.rotation.y = a - Math.PI / 2; g.add(v); });
  // el ala oeste (7 m de fondo, 13,5 de alto), hacia el norte (-z) desde la torre, cortada al final
  const al = 13.5, zc = -largo / 2 - 1;
  pon(g, K.malla(K.caja(M(7), M(al), RM(largo)), matCrepi(K, 'cal', M(largo), M(al)), O(0.003)), M(3.5), M(al / 2), M(zc));
  pon(g, caja(K, M(7.02), M(al), 0.006, YV.corte, O(0.002)), M(3.5), M(al / 2), M(zc - largo / 2));
  const te = techo(K, RM(largo), M(7), { forma: 'pignon', H: M(5), vuelo: M(0.7), vueloP: 0.001, piñon: YV.corte, gr: 0.003 }); te.rotation.y = Math.PI / 2; te.position.set(M(3.5), M(al), M(zc)); g.add(te);
  [5.4, 9.4].forEach(y => [-4, -9].forEach(z => { const v = ventana(K, M(1.2), M(1.85), { marco: YV.jaune }); v.rotation.y = -Math.PI / 2; v.position.set(0, M(y), M(z)); g.add(v); }));
  return g;
}

/* ---------- LA PLAZA, en su marco: x = el este, z = el sur (en metros, por M) ----------
   Del plano de OSM y de las fotos: la fachada del templo en x = 0 (el templo mira al este, al castillo), la plaza de unos
   56 m de este a oeste y 45 de norte a sur; el ayuntamiento en el lado sur (de x = 21 a 43, el frente en z = 22,5),
   el logis del Aigle royal contiguo al oeste y algo retranqueado (de x = -4 a 21, el frente en z = 25); el castillo al
   este, con su muro oeste en x = 56 y la tour des Juifs, su torre del suroeste, en (56, 18,5). Cada opción gira este
   marco para su vista (la cámara de la hoja mira desde +x +z). */
const GIRO = { NE: -Math.PI / 2, SE: 0, NO: Math.PI };   // desde dónde se mira: el noreste, el sureste, el noroeste
function enMarco(rot, ...hijos) { const o = new THREE.Group(); o.rotation.y = rot; hijos.forEach(h => o.add(h)); return o; }
function colocar(obj, x, z, ry = 0) { obj.position.set(M(x), 0, M(z)); obj.rotation.y = ry; return obj; }
/* el suelo del recorte [x0, x1] × [z0, z1] (en metros, en el marco de la plaza), girado a la vista */
function suelo(K, rot, x0, x1, z0, z1, tipo = 'paves') {
  const c = new THREE.Vector3(M((x0 + x1) / 2), 0, M((z0 + z1) / 2)).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
  const giro90 = Math.abs(Math.sin(rot)) > 0.5, w = M(x1 - x0), d = M(z1 - z0);
  return piso(K, giro90 ? d : w, giro90 ? w : d, c.x, c.z, { tipo });
}
/* las casas de una calle o de un lado de la plaza: la hilera desde (x, z) del marco, el frente mirando a `mira` */
const MIRA = { S: 0, E: Math.PI / 2, N: Math.PI, O: -Math.PI / 2 };
function casas(K, x, z, mira, lista) { const h = hilera(K, lista); const o = new THREE.Group(); o.add(h); h.position.z = -(lista[0].D ?? 0.66) / 2; return colocar(o, x, z, MIRA[mira]); }
/* la gente: persona en el marco de la plaza (metros), mirando a un ángulo del marco */
const en = (o, x, z) => { o.position.set(M(x), o.position.y, M(z)); return o; };
const MAESTRO_PASEO = (K, gente, x, z, mira, n, sem = 40) => {   // el maestro adelante y los niños de dos en dos (el paseo que sale)
  const ry = MIRA[mira], dx = Math.sin(ry), dz = Math.cos(ry);
  gente.add(en(persona(K, 0, 0, ry, { tipo: 'maestro', pose: 'andar' }), x, z));
  for (let i = 0; i < n; i++) { const f = 1 + Math.floor(i / 2), l = i % 2 ? 0.9 : -0.9; gente.add(en(persona(K, 0, 0, ry, { tipo: i % 4 === 3 ? 'nina' : 'nino', semilla: sem + i, pose: 'andar' }), x - dx * f * 5.4 + dz * l * 5, z - dz * f * 5.4 - dx * l * 5)); }
};
const vivo = (...grupos) => (t, dt) => grupos.forEach(gr => animarGente(gr, t, dt));

/* las casas de la villa que se ven en cada opción (cada una distinta: ancho, pisos, revoque, techo y lo de afuera) */
const CASAS_NORTE = [
  { W: 1.0, D: 1.0, pisos: 3, color: 'crema', techo: 'pignon', frente: 'piñon', H: 0.55, tienda: true, afuera: ['banco'], volets: YV.verde },
  { W: 0.8, D: 1.0, pisos: 4, color: 'gris', H: 0.42, lucarnas: 1, afuera: ['barril'], volets: YV.gris2 },
  { W: 1.1, D: 1.0, pisos: 3, color: 'ocre', H: 0.45, cochera: true, afuera: ['lena'], volets: YV.verde, lucarnas: 2 },
  { W: 0.75, D: 1.0, pisos: 3, color: 'rosa', techo: 'croupe', H: 0.42, tienda: true, volets: YV.rojo },
  { W: 0.95, D: 1.0, pisos: 3, color: 'blanco', techo: 'demicroupe', frente: 'piñon', H: 0.6, berceau: true, afuera: ['ropa'], volets: YV.verde },
];
const CASAS_MILIEU = [
  { W: 0.85, D: 1.0, pisos: 3, color: 'amarillo', H: 0.45, tienda: true, afuera: ['banco'], volets: YV.verde },
  { W: 0.7, D: 1.0, pisos: 4, color: 'salmon', H: 0.42, volets: YV.gris2, afuera: ['barril'] },
  { W: 1.0, D: 1.0, pisos: 3, color: 'blanco', techo: 'demicroupe', frente: 'piñon', H: 0.58, cochera: true, afuera: ['lena', 'carro'], volets: YV.verde },
];

export function opciones(K) {
  const res = [];
  /* A · LA PLAZA ENTERA, vista desde el noreste (desde el castillo): el templo de frente, el ayuntamiento y el logis a la
     izquierda, el mercado y la gente en la plaza */
  {
    const rot = GIRO.NE, g = new THREE.Group();
    const piezas = enMarco(rot, colocar(templo(K), 0, 0, MIRA.E), colocar(ayuntamiento(K, { lados: [-1] }), 32, 22.5, MIRA.N), colocar(logis(K), 8.5, 25, MIRA.N));
    const gente = enMarco(rot), cosas = enMarco(rot);
    mercado(K, cosas, gente, M(36), M(15), [['manzanas', 'coles', 'queso'], ['pan', 'huevos'], ['pescado', 'flores', 'nabos']], { paso: 0.95, sem: 0, rot: Math.PI });
    const ca = carro(K); ca.scale.setScalar(3.6); colocar(ca, 40, 6, 0.4); cosas.add(ca);
    gente.add(en(persona(K, 0, 0, 0.6, { tipo: 'campesino', pose: 'andar' }), 37, 3.5));
    gente.add(en(kasthofer(K, 0, 0, Math.PI), 8.5, 23.4)); [[4.8, 20], [8, 19.2], [11.2, 20.3], [6.3, 16.6], [10, 16.2]].forEach(([x, z], i) => gente.add(en(nina(K, 0, 0, Math.PI + (i - 2) * 0.15, 60 + i), x, z)));
    MAESTRO_PASEO(K, gente, 26, -4, 'E', 4);
    gente.add(en(persona(K, 0, 0, -Math.PI / 2 - 0.5, { tipo: 'visitante' }), 9, 9.5), en(persona(K, 0, 0, -Math.PI / 2 - 0.2, { tipo: 'dama' }), 9.5, 13));
    [[28, 9.5, Math.PI * 0.95, 'quieto', 7], [33, 9.2, -0.2 + Math.PI, 'senal', 8]].forEach(([x, z, r, pose, s]) => gente.add(en(vendedora(K, 0, 0, r, s, pose), x, z)));
    fundir(K, piezas, 0.012); fundir(K, cosas, 0.012);
    g.add(piezas, cosas, gente, suelo(K, rot, -31.5, 46, -16.5, 48.5));
    res.push({ g, pieza: piezas, anim: vivo(gente), reco: true,
      nombre: 'La plaza entera, con el templo de frente',
      texto: 'Como la ve quien sale del castillo: el templo de frente con su torre vieja; a la izquierda, el ayuntamiento y la casa de las niñas. En medio, el mercado y un maestro que sale de paseo.',
      nota: 'A 8 m por baldosa, como el castillo, con la planta de OSM. No pude confirmar las alturas (la fachada del templo, ~23 m, y la torre, ~35 m, salen de fotos), ni si en 1810 había fuente o árboles en la plaza: no los puse.' });
  }
  /* B · EL TEMPLO Y LAS CASAS, vista desde el sureste: la fachada y el costado sur del templo, la torre detrás, y el lado
     norte de la plaza con sus casas; el mercado delante del templo */
  {
    const rot = GIRO.SE, g = new THREE.Group();
    const piezas = enMarco(rot, colocar(templo(K, { flancoSur: true }), 0, 0, MIRA.E));
    const lasCasas = enMarco(rot, casas(K, -7, -22.5, 'S', CASAS_NORTE));
    const gente = enMarco(rot), cosas = enMarco(rot);
    mercado(K, cosas, gente, M(9), M(-3), [['coles', 'manzanas'], ['queso', 'pan'], ['flores', 'huevos', 'castanas']], { paso: 0.95, sem: 1 });
    MAESTRO_PASEO(K, gente, 12, -14, 'E', 6, 50);
    gente.add(en(persona(K, 0, 0, -Math.PI / 2 + 0.2, { tipo: 'visitante' }), 6, 6.5), en(persona(K, 0, 0, -Math.PI / 2 - 0.5, { tipo: 'caballero' }), 3.5, 15.5));
    gente.add(en(persona(K, 0, 0, Math.PI, { tipo: 'dama', colorRopa: YV.amarilloR, chal: YV.verdeR }), 14, 6.5), en(vendedora(K, 0, 0, Math.PI - 0.3, 4, 'andar'), 20, 8), en(persona(K, 0, 0, -2.4, { tipo: 'nina', semilla: 5 }), 24.5, 5));
    gente.add(en(persona(K, 0, 0, 0.3, { tipo: 'nino', semilla: 9, pose: 'senal' }), 30, -12), en(persona(K, 0, 0, 2.6, { tipo: 'campesino' }), 33, -10));
    fundir(K, piezas, 0.012); fundir(K, lasCasas, 0.012); fundir(K, cosas, 0.012);
    g.add(piezas, lasCasas, cosas, gente, suelo(K, rot, -31.5, 40, -31.5, 16));
    res.push({ g, pieza: piezas, anim: vivo(gente),
      nombre: 'El templo y las casas de la plaza',
      texto: 'El templo de cerca: la fachada amarilla con esquinas curvas y reloj, y atrás la torre medieval. Enfrente, las casas de la villa con su tienda o su leña, y el mercado al medio.',
      nota: 'No sé qué casas había en el lado norte de la plaza en 1810: estas son casas típicas de Vaud, más bajas que las reales (3 a 5 pisos) para cumplir la escala del juego. El frontón esculpido va simplificado.' });
  }
  /* C · EL INSTITUTO DE NIÑAS, vista desde el noroeste: el logis del Aigle royal con las niñas que salen, el ayuntamiento
     con su mercado al lado, el rincón del castillo a 13 m y las casas de la calle que sigue al oeste */
  {
    const rot = GIRO.NO, g = new THREE.Group();
    const piezas = enMarco(rot, colocar(ayuntamiento(K, { lados: [] }), 32, 22.5, MIRA.N), colocar(logis(K, { ladoOeste: true }), 8.5, 25, MIRA.N));
    const lasCasas = enMarco(rot, casas(K, -4, 23.5, 'N', CASAS_MILIEU.slice(0, 2)), colocar(rinconCastillo(K, { largo: 10 }), 56, 18.5, 0));
    const gente = enMarco(rot), cosas = enMarco(rot);
    mercado(K, cosas, gente, M(38), M(15), [['manzanas', 'coles'], ['queso', 'pan', 'huevos']], { paso: 1.0, sem: 2, rot: Math.PI });
    gente.add(en(kasthofer(K, 0, 0, Math.PI), 8.5, 23.6));
    gente.add(en(persona(K, 0, 0, Math.PI - 0.6, { tipo: 'maestro', pose: 'narrar' }), 17.5, 21));
    [[6, 20.6, 'andar'], [11.5, 19.6, 'andar'], [19, 16.5, 'quieto'], [0, 15.5, 'andar'], [7, 13.6, 'andar'], [15, 11.8, 'senal'], [-4, 11, 'andar']].forEach(([x, z, pose], i) => gente.add(en(nina(K, 0, 0, Math.PI + (i % 3 - 1) * 0.25, 70 + i, pose), x, z)));
    gente.add(en(persona(K, 0, 0, Math.PI * 0.4, { tipo: 'dama' }), 28, 9), en(vendedora(K, 0, 0, -2.2, 6, 'andar'), 22, 10));
    const ca = carro(K); ca.scale.setScalar(3.6); colocar(ca, -10, 16, Math.PI / 2 + 0.2); cosas.add(ca); gente.add(en(persona(K, 0, 0, -Math.PI / 2, { tipo: 'campesino', pose: 'andar' }), -14.5, 15.5));
    fundir(K, piezas, 0.012); fundir(K, lasCasas, 0.012); fundir(K, cosas, 0.012);
    g.add(piezas, lasCasas, cosas, gente, suelo(K, rot, -19, 63, 7, 48.5));
    res.push({ g, pieza: piezas, anim: vivo(gente),
      nombre: 'La puerta del instituto de niñas',
      texto: 'El ayuntamiento con los siete arcos de su mercado y, al lado, la casa del instituto de niñas: las niñas bajan la escalera con Rosette Kasthofer. A la izquierda, la torre del castillo.',
      nota: 'El instituto funcionó desde 1806 en el logis del Aigle royal, junto al ayuntamiento (confirmado). No encontré cuántos pisos tenía en 1810 ni su techo: los copié de sus vecinos.' });
  }
  return res;
}
