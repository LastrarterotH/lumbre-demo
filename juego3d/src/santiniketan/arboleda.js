/* ============================================================
   santiniketan/arboleda  (fila 2 de la hoja de bocetos: «Los árboles y los bancales del gesto»)
   LAS PIEZAS DE PLANTAR EL AULA (docs/era11-santiniketan-plan.md): en el juego, la khoai es una grilla de 4 × 3 hoyos en la tierra
   roja; en cada hoyo se planta un árbol (retoño → joven → grande, que acoge un corro) o un bancal (recién sembrado → creciendo
   → listo para cosechar). Tres grandes juntos son un «kunja» (bosquecillo). Un bancal bajo la copa rinde la mitad y se VE más pobre.
   ESCALA: 1 = una baldosa; una celda mide CELDA = 2,2; una persona ~1,0. El frente mira a +z.

   INTERFAZ PARA EL JUEGO (todas devuelven un Group centrado en el origen de su celda, con los pies en y = 0):
     hoyo(K, estado, { estilo, especie, semilla, escala, corro, jitter })
        estado: 'vacio' (el hoyo con su alcorque y su estaca) | 'reto' (el retoño con su cesto) | 'joven' | 'grande'
        (con corro: true, el grande lleva sentado a su sombra un corro, un aula). estilo: 'A' (alcorque de ladrillo, tablero),
        'B' (orgánico: sin borde, la tierra removida a montoncitos) o 'C' (como A). especie: 'chhatim' | 'mango' | 'sal'.
        jitter: cuánto se desalinea el árbol dentro de su celda (en B, ~0,35).
     bancal(K, estado, { sombra, estilo, semilla, acequia })
        estado: 'sembrado' | 'creciendo' | 'listo'. sombra: true, el bancal bajo la copa (la mitad de plantas, más bajas y
        pálidas, sin espigas). acequia: true, con su canal de riego al frente (la opción C).
     kunja(K, { estilo, semilla, asiento, lampara })  tres árboles grandes que se tocan: copa unida, la sombra verde continua
        en el suelo, un asiento de piedra al centro y una lámpara colgada.
     celda(K, estilo)  el suelo de una celda (la losa de tierra labrada de A y C).
     grilla(K, estilo, mapa, { C })  la grilla de 4 × 3 armada con un mapa de 12 descriptores (ver MAPA_DEMO; fila 0 al fondo).
   ============================================================ */
import * as THREE from 'three';
import { SN, pon, r2, O, h3, fundir, suelo, matas, arbol, corro, cesto, animarTodo, propia } from './comun.js';

export const FILA = {
  titulo: '2 · Los árboles y los bancales del gesto', lista: true, clase: 'ancha', propio: true,
  sub: 'plantar el aula: la grilla de 4 × 3 hoyos de la khoai a media partida (hoyos vacíos, retoños, un joven, un árbol grande con su corro, un kunja y los bancales al sol y a la sombra)',
};
export const CELDA = 2.2;

/* un mapa de la grilla a media partida: 3 filas (la 0 al fondo) de 4 celdas */
export const MAPA_DEMO = [
  [{ t: 'hoyo', e: 'grande', corro: true }, { t: 'hoyo', e: 'vacio' },  { t: 'bancal', e: 'creciendo' }, { t: 'kunja' }],
  [{ t: 'hoyo', e: 'joven' },               { t: 'hoyo', e: 'vacio' },  { t: 'bancal', e: 'listo' },     { t: 'bancal', e: 'creciendo', sombra: true }],
  [{ t: 'hoyo', e: 'reto' },                { t: 'hoyo', e: 'vacio' },  { t: 'bancal', e: 'sembrado' },  { t: 'hoyo', e: 'reto', especie: 'mango' }],
];

/* ---------- el suelo de una celda ---------- */
export function celda(K, estilo = 'A', { C = CELDA } = {}) {
  const g = new THREE.Group();
  if (estilo === 'B') return g;
  const t = K.malla(K.caja(r2(C - 0.2), 0.03, r2(C - 0.2)), SN.lateritaD, { grosor: 0.004, sombra: false });
  t.position.y = 0.012; g.add(t);
  return g;
}

/* ---------- el hoyo y sus árboles ---------- */
function alcorque(K, estilo, r) {
  const g = new THREE.Group();
  if (estilo === 'B') {   // la tierra removida: montoncitos sueltos alrededor
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * 6.28 + h3(i, 3, 1), d = r * (1.05 + h3(i, 5, 2) * 0.35), s = 0.06 + h3(i, 7, 3) * 0.05;
      const m = K.malla(K.esfera(1, 0.5), i % 2 ? SN.lateritaS : SN.lateritaL, O(0.002));
      m.scale.set(s * 1.4, s * 0.7, s * 1.2); m.position.set(Math.cos(a) * d, s * 0.5, Math.sin(a) * d); g.add(m);
    }
  } else {   // el alcorque de ladrillo: un anillo de ladrillos de canto
    const n = 12;
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283, b = K.malla(K.caja(0.2, 0.12, 0.11), i % 2 ? '#f0dcb8' : '#dcc096', O(0.004));
      b.position.set(Math.cos(a) * r * 1.25, 0.06, Math.sin(a) * r * 1.25); b.rotation.y = -a + Math.PI / 2; g.add(b);
    }
  }
  return g;
}
export function hoyo(K, estado = 'vacio', { estilo = 'A', especie = 'chhatim', semilla = 1, escala = 0.85, corro: conCorro = false, jitter } = {}) {
  const g = new THREE.Group(), j = jitter === undefined ? (estilo === 'B' ? 0.38 : 0) : jitter;
  const ox = (h3(semilla, 1, 4) - 0.5) * 2 * j, oz = (h3(semilla, 2, 4) - 0.5) * 2 * j;
  const r = estado === 'grande' ? 0.34 : estado === 'joven' ? 0.3 : 0.26;
  if (estado === 'vacio') {
    // la tierra removida, el pozo oscuro con su estaca de bambú y su trapito rojo
    const taza = K.malla(K.cilindro(0.36, 0.42, 0.05, 14), '#6e3a28', O(0.003)); taza.position.set(0, 0.025, 0); g.add(taza);   // tierra oscura y húmeda
    const pozo = K.malla(K.cilindro(0.22, 0.18, 0.03, 12), '#2a1410', { grosor: 0.003, sombra: false }); pozo.position.set(0, 0.062, 0); g.add(pozo);
    g.add(alcorque(K, estilo, 0.3));
    pon(g, K.malla(K.cilindro(0.02, 0.026, 0.95, 5), SN.bambu, O(0.002)), 0.34, 0.475, -0.16);
    pon(g, K.malla(K.caja(0.22, 0.12, 0.014), '#fbf8f1', { sinTinta: true }), 0.45, 0.88, -0.16);   // la cinta: blanca y azul
    pon(g, K.malla(K.caja(0.22, 0.05, 0.016), SN.azul, { sinTinta: true }), 0.45, 0.88, -0.16);
    return g;
  }
  g.add(alcorque(K, estilo, r + 0.02));
  const a = arbol(K, especie, estado, { semilla: semilla * 5 + 2, escala: estado === 'reto' ? 2.0 : estado === 'joven' ? 1.05 : escala, protector: false });
  if (estado === 'reto') { const c = cesto(K, { r: 0.2, h: 0.72 }); c.position.set(ox, 0, oz); g.add(c); }
  a.position.set(ox, 0, oz + (conCorro ? -0.5 : 0)); g.add(a);
  if (estado === 'grande' && conCorro) {
    const c = corro(K, ox, oz - 0.1, { n: 6, r: 0.52, semilla: semilla + 2, abre: 0.7 }); g.add(c);
  }
  return g;
}

/* ---------- el kunja: tres árboles grandes que forman bosquecillo ----------
   Lo que lo distingue de tres árboles sueltos: los tres troncos a la vista, unidos por una cuerda de banderines de tela; una
   copa común más alta y más ancha que la suma, con flores claras encima; el anillo de sombra verde continuo en el suelo; el
   asiento de piedra al centro y la lámpara colgada. */
export function kunja(K, { estilo = 'A', semilla = 4, asiento = true, lampara = true, escala = 0.68 } = {}) {
  const g = new THREE.Group(), R = 0.95;
  const pts = [[-R * 0.9, -R * 0.6, 'chhatim'], [R * 0.95, -R * 0.5, 'sal'], [0.05, R * 1.0, 'chhatim']];
  // el anillo de sombra: pasto oscuro continuo bajo las tres copas, con un borde más claro
  const anillo = K.malla(K.cilindro(1.95, 1.95, 0.02, 24), '#9fb25e', { sinTinta: true, sombra: false }); anillo.position.y = 0.014; g.add(anillo);
  const sombra = K.malla(K.cilindro(1.62, 1.62, 0.02, 24), '#6f8a4a', { sinTinta: true, sombra: false }); sombra.position.y = 0.026; g.add(sombra);
  g.add(matas(K, 3, 3, 0, 0, { n: 26, semilla: semilla + 1, libre: (x, z) => Math.hypot(x, z) < 1.7 && Math.hypot(x, z) > 0.55 }));
  pts.forEach(([x, z, esp], i) => { const a = arbol(K, esp, 'grande', { semilla: semilla + i * 3, escala }); a.position.set(x, 0, z); g.add(a); });
  const cy = 3.4 * escala;
  // la copa común: tres capas anchas que cubren las tres copas y suben por encima de ellas
  [[0, cy * 0.86, 1.75, 0.3, SN.chhatimD], [0, cy * 1.04, 1.45, 0.3, SN.chhatim], [0, cy * 1.2, 1.0, 0.24, SN.chhatimL]].forEach(([x, y, rr, sy, c]) => {
    const m = K.malla(K.esfera(1, 0.55), c, O(0.006)); m.scale.set(rr, sy, rr); m.position.set(x, y, 0.05); g.add(m);
  });
  // las flores claras sobre la copa común
  const flo = K.instancias(K.esfera(0.07, 0.35), SN.chhatimFlor, 26, { sinTinta: true }), o = new THREE.Object3D();
  for (let i = 0; i < 26; i++) { const a = i * 2.39, d = 0.25 + h3(i, 3, 6) * 1.2, y = cy * (d < 0.9 ? 1.33 : 1.14) + 0.02; o.position.set(Math.cos(a) * d, y, 0.05 + Math.sin(a) * d); o.scale.setScalar(0.8 + h3(i, 4, 6) * 0.6); o.updateMatrix(); flo.setMatrixAt(i, o.matrix); }
  flo.instanceMatrix.needsUpdate = true; g.add(flo);
  // la cuerda de banderines de tela entre los tres troncos, de ladera a ladera
  const col = [SN.basanti, SN.rojoSari, '#fbf8f1', SN.azul, SN.azafran];
  pts.forEach(([x0, z0], i) => {
    const [x1, z1] = pts[(i + 1) % 3], N = 7;
    for (let k = 1; k < N; k++) {
      const f = k / N, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, y = 0.8 - Math.sin(f * Math.PI) * 0.1;
      const b = K.malla(K.cono(0.09, 0.22, 3), col[(k + i) % col.length], { sinTinta: true }); b.position.set(x, y, z); b.rotation.x = Math.PI; g.add(b);
    }
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), c = K.malla(K.cilindro(0.006, 0.006, L, 3), SN.bambuD, { sinTinta: true });
    c.position.set((x0 + x1) / 2, 0.88 - 0.05, (z0 + z1) / 2); c.rotation.set(Math.PI / 2, 0, -Math.atan2(dx, dz) + Math.PI); c.rotation.order = 'YXZ'; c.rotation.set(Math.PI / 2, Math.atan2(dx, dz), 0); g.add(c);
  });
  if (asiento) {   // el asiento de piedra en anillo, al centro
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.283 + 0.2;
      const b = K.malla(K.caja(0.34, 0.16, 0.2), i % 2 ? SN.marmolD : SN.marmol, O(0.003));
      b.position.set(Math.cos(a) * 0.42, 0.08, 0.05 + Math.sin(a) * 0.42); b.rotation.y = -a + Math.PI / 2; g.add(b);
    }
  }
  if (lampara) {   // la lámpara de barro colgada de la copa, encendida
    pon(g, K.malla(K.cilindro(0.008, 0.008, 1.25, 4), SN.bambuD, { sinTinta: true }), 0, cy * 0.86 - 0.62, 0.05);
    const l = K.malla(K.cilindro(0.1, 0.07, 0.15, 8), SN.ladrillo, O(0.003)); l.position.set(0, cy * 0.86 - 1.12, 0.05); g.add(l);
    const f = K.malla(K.esfera(0.06, 0.4), SN.luz, { sinTinta: true, emissive: '#ffb040', emissiveIntensity: 1.5 }); f.position.set(0, cy * 0.86 - 1.04, 0.05); g.add(f);
  }
  if (estilo === 'B') g.rotation.y = 0.5;
  return g;
}

/* ---------- el bancal ---------- */
const FILAS = 5, POR = 8;
export function bancal(K, estado = 'creciendo', { sombra = false, estilo = 'A', semilla = 1, acequia = false } = {}) {
  const g = new THREE.Group(), W = 1.7, D = 1.35;
  const base = K.malla(K.caja(W, 0.07, D), sombra ? '#a86a4a' : SN.corte1, { grosor: 0.005, sombra: false }); base.position.y = 0.04; g.add(base);
  const paso = D / (FILAS + 0.5), z0 = -D / 2 + paso * 0.9;
  for (let f = 0; f < FILAS; f++) {   // los lomos labrados
    const lomo = K.malla(K.caja(r2(W - 0.1), 0.06, 0.13), estado === 'sembrado' ? SN.lateritaL : sombra ? '#bf7e58' : SN.lateritaD, { grosor: 0.003, sombra: false });
    lomo.position.set(0, 0.095, z0 + f * paso); g.add(lomo);
  }
  const talla = { sembrado: 0.0, creciendo: 0.15, listo: 0.4 }[estado] ?? 0.15, hh = sombra ? talla * 0.4 : talla;
  const o = new THREE.Object3D();
  if (estado === 'sembrado') {   // las semillas en el lomo y unos brotes
    const im = K.instancias(K.esfera(0.022, 0.3), '#efe2bd', FILAS * POR, { sinTinta: true, sombra: false });
    let m = 0;
    for (let f = 0; f < FILAS; f++) for (let i = 0; i < POR; i++) {
      if (h3(semilla, f * 9 + i, 5) < 0.18) continue;
      o.position.set(-W / 2 + 0.14 + i * (W - 0.28) / (POR - 1) + (h3(f, i, 1) - 0.5) * 0.05, 0.14, z0 + f * paso + (h3(i, f, 2) - 0.5) * 0.05); o.scale.setScalar(0.9 + h3(f, i, 7) * 0.4); o.rotation.set(0, 0, 0); o.updateMatrix(); im.setMatrixAt(m++, o.matrix);
    }
    im.count = m; im.instanceMatrix.needsUpdate = true; g.add(im);
    const br = K.instancias(K.cono(0.025, 0.07, 4), '#8fbf5a', 10, { sinTinta: true, sombra: false });
    for (let i = 0; i < 10; i++) { o.position.set(-W / 2 + 0.3 + h3(i, 1, 9) * (W - 0.6), 0.17, z0 + Math.floor(h3(i, 2, 9) * FILAS) * paso); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); br.setMatrixAt(i, o.matrix); }
    br.instanceMatrix.needsUpdate = true; g.add(br);
  } else {
    const verde = sombra ? '#b9c27a' : estado === 'listo' ? '#5e9a3e' : '#76ae46', verde2 = sombra ? '#c7c885' : estado === 'listo' ? '#7bb34a' : '#8cc255';
    const geo = K.cono(0.032, Math.max(0.05, hh), 4), n = FILAS * POR * 3;
    const ims = [verde, verde2].map(c => K.instancias(geo, c, n, { sinTinta: true, sombra: false })), cnt = [0, 0];
    const doradas = [];
    for (let f = 0; f < FILAS; f++) for (let i = 0; i < POR; i++) {
      if (sombra && (h3(semilla, f * 11 + i, 6) < 0.55)) continue;   // a la sombra, menos de la mitad de las matas: quedan huecos de tierra
      const px = -W / 2 + 0.14 + i * (W - 0.28) / (POR - 1), pz = z0 + f * paso;
      for (let b = 0; b < 3; b++) {
        const k = (f + b) % 2;
        o.position.set(px + (b - 1) * 0.04, 0.12 + hh / 2, pz + (b % 2 - 0.5) * 0.04);
        o.rotation.set((b - 1) * 0.28, 0, (b % 2 - 0.5) * 0.4); o.scale.set(1, (sombra ? 0.8 : 0.9) + h3(f, i, b) * 0.3, 1); o.updateMatrix();
        ims[k].setMatrixAt(cnt[k]++, o.matrix);
      }
      if (estado === 'listo' && !sombra) doradas.push([px, 0.12 + hh * 1.02, pz, f]);
    }
    ims.forEach((im, k) => { im.count = cnt[k]; im.instanceMatrix.needsUpdate = true; g.add(im); });
    if (doradas.length) {   // las espigas maduras de oro y los frutos rojos y naranjas: ya se puede cosechar
      const e = K.instancias(K.esfera(0.05, 0.35), '#e8be3e', doradas.length, { sinTinta: true, sombra: false });
      const fr = K.instancias(K.esfera(0.055, 0.35), '#d9532f', doradas.length, { sinTinta: true, sombra: false });
      let ne = 0, nf = 0;
      doradas.forEach(([x, y, z, f], i) => {
        o.rotation.set(0, 0, 0);
        if (f % 2 === 0) { o.position.set(x, y, z); o.scale.set(1, 1.5, 1); o.updateMatrix(); e.setMatrixAt(ne++, o.matrix); }
        else if (i % 2) { o.position.set(x + 0.04, 0.17, z + 0.05); o.scale.set(1, 1, 1); o.updateMatrix(); fr.setMatrixAt(nf++, o.matrix); }
      });
      e.count = ne; fr.count = nf; e.instanceMatrix.needsUpdate = fr.instanceMatrix.needsUpdate = true; g.add(e, fr);
      // el canasto de la cosecha al borde
      const cs = K.malla(K.cilindro(0.15, 0.11, 0.14, 9), SN.bambuD, O(0.004)); cs.position.set(W / 2 + 0.2, 0.07, D / 2 - 0.2); g.add(cs);
      [[-0.04, 0.17, 0], [0.05, 0.17, 0.03], [0, 0.2, -0.05]].forEach(([x, y, z], i) => pon(g, K.malla(K.esfera(0.06, 0.35), i === 1 ? '#e0a23a' : '#d9532f', { sinTinta: true }), W / 2 + 0.2 + x, y, D / 2 - 0.2 + z));
    }
    if (sombra) {   // el parche de sombra que viene del árbol vecino (del lado de -z): una mancha oscura sobre el bancal y el suelo
      const mat = new THREE.MeshBasicMaterial({ color: '#2a1a2e', transparent: true, opacity: 0.33, depthWrite: false });
      const geo = propia(new THREE.CircleGeometry(1, 28)); geo.rotateX(-Math.PI / 2);
      const p = new THREE.Mesh(geo, mat); p.scale.set(1.45, 1, 0.95); p.position.set(0.1, 0.3, -0.5); p.renderOrder = 3; g.add(p);
    }
    if (sombra) {   // unas hojas secas caídas en la tierra
      for (let i = 0; i < 6; i++) pon(g, K.malla(K.caja(0.08, 0.008, 0.04), '#c9ad5e', { sinTinta: true }), -W / 2 + 0.2 + h3(i, 4, 4) * (W - 0.4), 0.13, z0 + h3(i, 5, 4) * D * 0.8, h3(i, 6, 4) * 3);
    }
  }
  if (acequia) {   // el canal de riego al frente, con sus bordes de barro
    const c = K.malla(K.caja(W + 0.2, 0.03, 0.16), '#7fb5c9', { sinTinta: true, sombra: false }); c.position.set(0, 0.03, D / 2 + 0.2); g.add(c);
    for (const s of [-1, 1]) { const b = K.malla(K.caja(W + 0.2, 0.06, 0.06), SN.lateritaS, { grosor: 0.003, sombra: false }); b.position.set(0, 0.03, D / 2 + 0.2 + s * 0.11); g.add(b); }
  }
  if (estilo === 'B') g.rotation.y = (h3(semilla, 3, 8) - 0.5) * 0.3;
  return g;
}

/* ---------- la grilla de 4 × 3 ---------- */
export function grilla(K, estilo = 'A', mapa = MAPA_DEMO, { C = CELDA } = {}) {
  const g = new THREE.Group(), W = 4 * C + 0.8, D = 3 * C + 0.8;
  g.add(suelo(K, W, D, 0, 0, { tipo: 'laterita', semilla: estilo === 'B' ? 7 : 3, matas: estilo === 'B' ? 0.5 : 0.12 }));
  if (estilo === 'C') {   // el caminito de tierra apisonada entre celdas (tres cruces a lo largo, dos a lo ancho y el borde)
    const cam = (w, d, x, z) => { const s = K.malla(K.caja(w, 0.02, d), SN.arena, { grosor: 0.003, sombra: false }); s.position.set(x, 0.011, z); g.add(s); };
    for (let i = -1; i <= 2; i++) cam(0.3, 3 * C + 0.5, (i - 0.5) * C, 0);
    for (let j = 0; j <= 3; j++) cam(4 * C + 0.5, 0.3, 0, (j - 1.5) * C);
  }
  mapa.forEach((fila, iz) => fila.forEach((c, ix) => {
    const x = (ix - 1.5) * C, z = (iz - 1) * C, s = 1 + ix * 7 + iz * 13, cel = new THREE.Group();
    cel.position.set(x, 0, z); g.add(cel);
    cel.add(celda(K, estilo, { C }));
    if (c.t === 'kunja') cel.add(kunja(K, { estilo, semilla: s }));
    else if (c.t === 'bancal') cel.add(bancal(K, c.e, { sombra: !!c.sombra, estilo, semilla: s, acequia: estilo === 'C' }));
    else cel.add(hoyo(K, c.e, { estilo, especie: c.especie || (c.e === 'grande' ? 'chhatim' : (ix + iz) % 2 ? 'sal' : 'chhatim'), semilla: s, corro: c.corro }));
  }));
  return g;
}

/* ---------- las tres opciones de la fila ---------- */
/* el cotejo: tres árboles sueltos al lado de un kunja (para comprobar que se distinguen) */
export function cotejoKunja(K) {
  const g = new THREE.Group(), sueltos = new THREE.Group();
  g.add(suelo(K, 10, 4.4, 0, 0, { tipo: 'laterita', matas: 0.3 }));
  [[-1.8, -0.8, 'chhatim'], [-0.1, 0.9, 'sal'], [1.6, -0.6, 'chhatim']].forEach(([x, z, e], i) => { const a = arbol(K, e, 'grande', { semilla: 4 + i * 3, escala: 0.68 }); a.position.set(x, 0, z); sueltos.add(a); });
  sueltos.position.x = -2.9; g.add(sueltos);
  const k = kunja(K, {}); k.position.x = 2.7; g.add(k);
  return g;
}
export function opciones(K) {
  if (typeof location !== 'undefined' && /cotejo/.test(location.search)) { const g = cotejoKunja(K); return [{ g, pieza: g, nombre: 'Cotejo', texto: 'tres árboles sueltos (izquierda) y un kunja (derecha)' }]; }
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const _arm = estilo => { const g = grilla(K, estilo); fundir(K, g, 0.005); const w = new THREE.Group(); w.add(g); return w; };
  const mk = (estilo, d) => {
    const g = new THREE.Group(), gr = grilla(K, estilo); g.add(gr);
    return { g, pieza: g, anim: (t, dt) => animarTodo(g, t, dt), ...d };
  };
  const k = n => Math.round(n / 1000) + ' k';
  const A = mk('A', {
    nombre: 'Tablero ordenado con alcorques de ladrillo',
    texto: 'La khoai como un tablero: doce celdas de tierra labrada, cada hoyo con su alcorque de ladrillo y su estaca con una cinta blanca y azul. Se lee de un vistazo qué hay en cada casilla: hoyo vacío, retoño con su cesto de bambú, joven, grande con su corro sentado (el aula) y el kunja, tres árboles unidos por una copa común con flores claras, una cuerda de banderines, su sombra verde continua, un asiento de piedra y una lámpara. Los bancales muestran sus tres estados (recién sembrado, creciendo, listo con espigas, frutos y canasto) y, bajo el kunja, uno a la sombra: menos de la mitad de matas, bajitas y pálidas, con huecos de tierra, hojas secas y el parche de sombra de la copa vecina.',
    nota: 'Firme: los cestos de bambú protectores y los chhatim en pisos; el alcorque de ladrillo es estimado (se usa en el áshram, sin fecha precisa).',
    motor: 'En el juego: cada celda es un toque; el borde de ladrillo da el blanco para el dedo (≥ 80 px).',
  });
  const B = mk('B', {
    nombre: 'Orgánica: hoyos sin borde, árboles desalineados',
    texto: 'Lo mismo sin el tablero: los hoyos son tierra removida a montoncitos, sin borde ni losa; los árboles y los bancales se desalinean dentro de su celda y se giran un poco. Se lee como un bosque que va naciendo, no como una grilla. Cuesta más ver dónde cae cada casilla y cuál toca el dedo.',
    nota: 'Más bonita en la arboleda crecida, más floja como interfaz táctil (los hoyos vacíos casi no se distinguen de la tierra).',
    motor: 'En el juego: la celda sigue siendo el blanco, pero sin marca visible; haría falta un aro al tocar.',
  });
  const C = mk('C', {
    reco: true,
    nombre: 'Tablero con caminitos y acequias',
    texto: 'Como A, pero con un caminito de tierra apisonada entre celdas, por donde caminan los niños y los de los cántaros, y una acequia al frente de cada bancal. El tablero se lee igual de claro y la tierra roja cuenta el riego: lo que se planta en seco pide agua. Los caminitos separan las celdas, así que la sombra de un árbol cae en su celda y no sobre el bancal de al lado.',
    nota: 'La recomiendo: conserva la lectura de tablero de A y suma la regla de la lluvia y el riego sin un solo letrero. Las acequias y los caminos son estimados (la khoai real no los tiene).',
    motor: 'En el juego: los caminitos dan el paso a los niños del riego y a los corros; las acequias se llenan en la estación de lluvias.',
  });
  const nA = tri(A.g), nB = tri(B.g), nC = tri(C.g);
  window.__santi = Object.assign(window.__santi || {}, { arboleda: { A: nA, B: nB, C: nC } });
  A.nota += ` Triángulos: ${k(nA)}.`; B.nota += ` Triángulos: ${k(nB)}.`; C.nota += ` Triángulos: ${k(nC)}.`;
  return [A, B, C];
}
