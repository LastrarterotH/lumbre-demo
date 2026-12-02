/* ============================================================
   exposicion/comun
   Lo que comparten las piezas de la Exposición Universal de París de 1889 (época id 10, la escuela pública y obligatoria,
   docs/era10-plan.md): la paleta de París en 1889 (el hierro pintado de la torre, la caliza clara de París, el zinc gris
   azulado de los techos, la cerámica turquesa y el oro del Palacio de Formigé, la grava clara del Campo de Marte, el
   césped y los castaños, el Sena verde gris, el hierro fundido verde oscuro del mobiliario de Davioud), las texturas, la
   CELOSÍA (barras fundidas en una sola malla por tono: largueros, anillos y cruces de San Andrés), el suelo de grava y el
   de césped con parterres, la farola de gas, el banco, el castaño, la bandera tricolor en su mástil (se mueve), el
   quiosco, la grúa de obra y la gente de 1889 (levita y sombrero de copa, el vestido de polisón con su sombrerito, la
   blusa del obrero, los escolares de delantal negro).
   ESCALA: 1 = una baldosa; una persona mide ~1,0. Las piezas de la hoja se dan en baldosas. El frente mira a +z y el costado
   visible a +x (las caras que ve la cámara).
   Reutiliza de yverdon/comun.js (sin copiarlo): pon, caja, propia, textura, fundir, h3, r2, O, matRep, matMundo, memoGeo,
   piso, persona, animarGente; y de newlanark/comun.js, el patrón de gente(), animarTodo() y conSuelo().
   ============================================================ */
import * as THREE from 'three';
import { pon, caja, propia, textura, fundir, PAL, h3, r2, O, matRep, matMundo, memoGeo, matTablas, piso, persona, animarGente, YV } from '../yverdon/comun.js';

export { pon, caja, propia, textura, fundir, PAL, h3, r2, O, matRep, matMundo, memoGeo, matTablas, piso, persona, animarGente, YV };

/* EL COLOR DE LA TORRE EN 1889. La torre se pintó primero de «rouge Venise» en los talleres de Levallois-Perret, antes de
   armarse (1887-88); en mayo de 1889, dos meses después de terminada y al abrir la Exposición, recibió su primera mano de
   un pardo rojizo («brun rouge») sobre las dos anteriores. Después: ocre pardo (1892), amarillo pardo (1907) y el «bronce
   Eiffel» de hoy. Fuentes: toureiffel.paris («Painting the Eiffel Tower», «What colors has the Tower sported over the
   years?») y paris.fr («Les sept couleurs de la tour Eiffel»). Aquí va el pardo rojizo de la Exposición, en cuatro tonos. */
export const EX = {
  // el hierro de la torre: brun rouge de 1889 (sobre el rouge Venise)
  hierro: '#8e4832', hierroL: '#b56a4a', hierroD: '#74392a', hierroS: '#5a2b1e', venecia: '#a8432f',
  oro: '#d6a93e', oroL: '#ebcb6a', oroD: '#a67c27',
  // la caliza clara de París (los zócalos de la torre, el Trocadéro, los muelles)
  caliza: '#e8dfc8', calizaL: '#f3ecdc', calizaD: '#d2c5a5', calizaS: '#b9aa87',
  // el zinc de los techos de París, gris azulado
  zinc: '#8d99a6', zincL: '#a9b4c0', zincD: '#6c7784', pizarra: '#5d6672',
  // la cerámica de Formigé: turquesa, azul y el oro de las cúpulas
  turquesa: '#3d9ea6', turquesaL: '#6dc0c3', turquesaD: '#2a7880', azulCer: '#3b68a6', azulCerD: '#2a4c7d', terracota: '#c4744b', ladrillo: '#b5583e',
  // el Campo de Marte: grava clara, césped, flores, castaños
  grava: '#e4dac2', gravaL: '#ece4d0', gravaD: '#d3c7ab', tierra: '#dccca6',
  cesped: '#9cc26c', cespedL: '#b0d07f', cespedD: '#82aa56', borde: '#6f9446',
  flor: ['#d9473c', '#f0d25c', '#f4efe2', '#c06aa8'],
  castano: '#4d7a3c', castanoL: '#6c9a50', castanoD: '#3a6130', tronco: '#6b5643', troncoD: '#4f3f30',
  // el Sena verde gris
  sena: '#7f9b8e', senaD: '#61796e', senaL: '#a9bdb2',
  agua: '#8fc0c4', aguaD: '#6aa3aa', aguaL: '#cfe6e4',
  // la bandera
  azul: '#26489a', blanco: '#f4f1e8', rojo: '#d0372d',
  // el hierro fundido verde oscuro de las farolas, los bancos y los quioscos de París (Davioud)
  fundicion: '#3c4a42', fundicionL: '#56685d', fundicionD: '#2b352f',
  madera: '#9a6c44', maderaD: '#6e4a2e', maderaL: '#c79c6c', obra: '#b8905e', obraD: '#8e6a42',
  vidrio: '#4c5f70', vidrioL: '#8ea6b8', luz: '#ffe3a0', crema: '#f0e3c4', verdeKiosco: '#3f6b55',
  // la ropa de 1889
  negro: '#2b2829', grisR: '#5f5d5c', grisC: '#9a958d', pardo: '#6e5137', azulR: '#3d5a8a', azulObrero: '#4c6fa3',
  borgona: '#7a2e35', verdeR: '#4b6650', malva: '#8a6a8f', arena: '#cdb88f', rosaR: '#d7a1a0', celeste: '#a8c4dc',
};
export const TONOS_GRAVA = ['#e6dcc5', '#e0d5bb', '#eae2cd', '#dbcfb3', '#e3d9c0'];
export const TONOS_CESPED = ['#9ec46e', '#a5c977', '#96bc66', '#abcd7d', '#99bf69'];

/* ---------- las texturas ---------- */
/* la bandera tricolor (azul al asta, blanco, rojo: tres bandas iguales) */
export const texTricolor = () => textura('ex-tricolor', 48, 32, (g, w, h) => {
  [EX.azul, EX.blanco, EX.rojo].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 3, 0, w / 3 + 1, h); });
});
/* la caliza de París en sillares claros: hiladas parejas, junta fina, algo de pátina */
export const texCaliza = () => textura('ex-caliza', 64, 64, (g, w, h) => {
  g.fillStyle = '#cbbd9c'; g.fillRect(0, 0, w, h);
  const T = ['#ece4d0', '#e6dcc4', '#f0e9d8', '#e1d6bb', '#e9e0ca'];
  for (let f = 0; f < 4; f++) for (let i = -1; i < 3; i++) {
    const x = i * 24 + (f % 2) * 12, y = f * 16;
    g.fillStyle = T[(f * 5 + i * 3 + 9) % T.length]; g.fillRect(x + 1, y + 1, 22, 14);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 1, y + 1, 22, 2);
  }
}, { repetir: true });   // matCaliza pide repeat > 1: sin RepeatWrapping la textura se estiraba (el borde se arrastraba)
export const matCaliza = (K, w, h) => matRep(K, 'ex-caliza', texCaliza(), w / 0.3, h / 0.3);
/* el zinc de los techos: tiras verticales con sus engatillados */
export const texZinc = () => textura('ex-zinc', 32, 32, (g, w, h) => {
  g.fillStyle = EX.zinc; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#95a1ad' : '#8794a1'; g.fillRect(i * 8 + 1, 0, 6, h); g.fillStyle = '#6c7784'; g.fillRect(i * 8, 0, 1, h); }
}, { repetir: true });   // ídem matZinc
export const matZinc = (K, w, h) => matRep(K, 'ex-zinc', texZinc(), w / 0.12, h / 0.5);

/* ---------- LA CELOSÍA ----------
   Un constructor de barras: cada barra es un prisma de sección cuadrada entre dos puntos (con su ancho en cada punta, para
   que los largueros afinen), sin tapas (8 triángulos). Al final, malla() devuelve una sola malla por tono, con su tinta
   fina: miles de barras cuestan unas pocas llamadas de dibujo. corte: lo que pase de esa altura no se agrega (las etapas). */
const _d = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _UP = new THREE.Vector3(0, 1, 0), _X = new THREE.Vector3(1, 0, 0);
export function celosia({ corte = Infinity } = {}) {
  const tonos = new Map();
  const C = {
    n: 0,
    barra(p0, p1, w0, tono = 'hierro', w1 = w0) {
      if (Math.max(p0[1], p1[1]) > corte + 1e-6) return C;
      const P0 = new THREE.Vector3(...p0), P1 = new THREE.Vector3(...p1);
      _d.subVectors(P1, P0); if (_d.lengthSq() < 1e-10) return C; _d.normalize();
      _a.crossVectors(_d, Math.abs(_d.y) > 0.95 ? _X : _UP).normalize(); _b.crossVectors(_a, _d).normalize();
      const esq = (P, w) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([u, v]) => P.clone().addScaledVector(_a, u * w / 2).addScaledVector(_b, v * w / 2));
      const A = esq(P0, w0), B = esq(P1, w1);
      if (!tonos.has(tono)) tonos.set(tono, []);
      const L = tonos.get(tono);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const v of [A[i], B[i], B[j], A[i], B[j], A[j]]) L.push(v.x, v.y, v.z); }
      C.n++; return C;
    },
    /* una polilínea de barras */
    linea(pts, w, tono) { for (let i = 0; i < pts.length - 1; i++) C.barra(pts[i], pts[i + 1], w, tono); return C; },
    /* un panel (cuatro esquinas en orden a, b, c, d: abajo izq, abajo der, arriba der, arriba izq) cruzado en X */
    cruz(a, b, c, d, w, tono) { C.barra(a, c, w, tono); C.barra(b, d, w, tono); return C; },
    malla(K, { grosor = 0.0045, colores = {} } = {}) {
      const g = new THREE.Group();
      for (const [tono, L] of tonos) {
        if (!L.length) continue;
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); geo.computeVertexNormals();
        const col = colores[tono] || EX[tono] || tono;
        g.add(K.malla(propia(geo), col, grosor ? { grosor } : { sinTinta: true }));
      }
      return g;
    },
  };
  return C;
}

/* ---------- el suelo ---------- */
/* el suelo de la hoja con su losa: 'grava' (el Campo de Marte) o 'cesped'; en baldosas */
export function suelo(K, w, d, x = 0, z = 0, { tipo = 'grava', flores = 0, semilla = 1 } = {}) {
  return piso(K, w, d, x, z, { tipo: tipo === 'cesped' ? 'pre' : 'tierra', tonos: tipo === 'cesped' ? TONOS_CESPED : TONOS_GRAVA, flores, semilla });
}
/* un parterre de césped sobre la grava: la placa de pasto un poco alzada, el bordillo de hierro bajo, la cinta de flores
   y, si se pide, un macizo redondo en el medio (w, d en baldosas; centro en x, z) */
export function parterre(K, w, d, x = 0, z = 0, { semilla = 1, macizo = true, flores = 1 } = {}) {
  const g = new THREE.Group();
  const pasto = K.malla(K.caja(r2(w), 0.03, r2(d)), EX.cesped, { grosor: 0.004 }); pasto.position.set(x, 0.015, z); g.add(pasto);
  const b = 0.05, bd = K.malla(K.caja(r2(w - 0.16), 0.033, r2(d - 0.16)), EX.cespedL, { sinTinta: true }); bd.position.set(x, 0.018, z); g.add(bd);
  // la cinta de flores: instanciada, a lo largo del borde
  const n = Math.max(8, Math.round((w + d) * 2 * 7 * flores)), geo = K.esfera(0.028, 0.3), o = new THREE.Object3D();
  EX.flor.forEach((c, t) => {
    const k = Math.ceil(n / EX.flor.length), im = K.instancias(geo, c, k, { sinTinta: true });
    for (let i = 0; i < k; i++) {
      const u = (i * EX.flor.length + t) / n, per = 2 * (w + d) - 0.32, s = u * per, ww = w - 0.16, dd = d - 0.16;
      let px, pz; if (s < ww) { px = -ww / 2 + s; pz = -dd / 2; } else if (s < ww + dd) { px = ww / 2; pz = -dd / 2 + (s - ww); } else if (s < 2 * ww + dd) { px = ww / 2 - (s - ww - dd); pz = dd / 2; } else { px = -ww / 2; pz = dd / 2 - (s - 2 * ww - dd); }
      o.position.set(x + px * (1 - b), 0.05, z + pz * (1 - b)); o.scale.setScalar(0.8 + h3(semilla, i, t) * 0.6); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  if (macizo) {
    const r = Math.min(w, d) * 0.22, m = K.malla(K.cilindro(r2(r), r2(r * 1.05), 0.05, 18), EX.cespedD, { grosor: 0.004 }); m.position.set(x, 0.045, z); g.add(m);
    const im = K.instancias(K.esfera(0.035, 0.3), EX.flor[(semilla) % 4], 14, { sinTinta: true });
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; o.position.set(x + Math.cos(a) * r * 0.75, 0.085, z + Math.sin(a) * r * 0.75); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  }
  return g;
}

/* ---------- el mobiliario de París ---------- */
/* la farola de gas de hierro fundido (h ~1,25 con el farol: un poco más alta que una persona), verde oscuro, con su farol de
   vidrio que se enciende al anochecer (userData.farol) */
export function farola(K, { h = 1.25 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.055, 0.075, 0.12, 8), EX.fundicion, O(0.003)), 0, 0.06, 0);
  pon(g, K.malla(K.cilindro(0.022, 0.034, h * 0.72, 8), EX.fundicion, O(0.0025)), 0, 0.12 + h * 0.36, 0);
  pon(g, K.malla(K.cilindro(0.045, 0.03, 0.05, 8), EX.fundicionL, O(0.002)), 0, h * 0.84, 0);
  const farol = pon(g, K.malla(K.cilindro(0.075, 0.05, 0.17, 6), EX.luz, { grosor: 0.002, emissive: '#5a4a20' }), 0, h * 0.84 + 0.11, 0);
  pon(g, K.malla(K.cono(0.095, 0.08, 6), EX.fundicion, O(0.0025)), 0, h * 0.84 + 0.23, 0);
  pon(g, K.malla(K.esfera(0.018, 0.4), EX.fundicionL, { sinTinta: true }), 0, h * 0.84 + 0.29, 0);
  g.userData.farol = farol; return g;
}
/* el banco de tablas con sus patas de hierro fundido (largo ~0,7) */
export function banco(K, { L = 0.7 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) pon(g, K.malla(K.caja(L, 0.018, 0.045), EX.verdeKiosco, O(0.0015)), 0, 0.2, -0.06 + i * 0.055);
  for (let i = 0; i < 2; i++) { const t = pon(g, K.malla(K.caja(L, 0.045, 0.016), EX.verdeKiosco, O(0.0015)), 0, 0.28 + i * 0.07, -0.1); t.rotation.x = -0.18; }
  [-1, 1].forEach(s => { pon(g, K.malla(K.caja(0.025, 0.2, 0.16), EX.fundicionD, O(0.0015)), s * L * 0.42, 0.1, -0.01); pon(g, K.malla(K.caja(0.022, 0.2, 0.025), EX.fundicionD, O(0.0015)), s * L * 0.42, 0.3, -0.11); });
  return g;
}
/* el castaño de Indias del Campo de Marte (s ~1 mide ~1,6: dos personas): tronco gris pardo y la copa redonda y densa */
export function castano(K, s = 1, semilla = 1, { flor = false } = {}) {
  const g = new THREE.Group(), r = n => h3(semilla, n, 11);
  pon(g, K.malla(K.cilindro(r2(0.045 * s), r2(0.07 * s), r2(0.62 * s), 7), EX.tronco, O(0.003)), 0, 0.31 * s, 0);
  [[0, 1.0, 0, 0.5, EX.castano, 0.85], [0.26, 0.92, 0.14, 0.33, EX.castanoL, 0.85], [-0.25, 0.9, -0.1, 0.33, EX.castanoD, 0.85], [0.05, 1.25, 0.04, 0.3, '#7aa75b', 0.8], [-0.08, 1.08, 0.27, 0.27, '#5d8a45', 0.85]]
    .forEach(([x, y, z, rr, c, sy], i) => { const m = K.malla(K.esfera(1, 0.6), c, O(0.005)); const q = rr * s * (0.9 + r(i) * 0.2); m.scale.set(q, q * sy, q); m.position.set(x * s, y * s, z * s); g.add(m); });
  if (flor) { const im = K.instancias(K.cono(0.03 * s, 0.08 * s, 5), '#f6f0e4', 16, { sinTinta: true }), o = new THREE.Object3D(); for (let i = 0; i < 16; i++) { const a = i * 2.4, e = 0.3 + r(i + 20) * 0.9; o.position.set(Math.cos(a) * 0.45 * s, (0.95 + Math.sin(e) * 0.3) * s, Math.sin(a) * 0.45 * s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.instanceMatrix.needsUpdate = true; g.add(im); }
  g.rotation.y = r(9) * 6.28; return g;
}
/* la bandera tricolor en su mástil: el paño ondea (userData.vivo, userData.animar). h: el alto del mástil; ancho: el del
   paño (el alto es 2/3). La onda crece hacia la punta libre. */
export function bandera(K, { h = 1.6, ancho = 0.5, color = EX.blanco, vel = 1, semilla = 0, mastil = true } = {}) {
  const g = new THREE.Group(), alto = ancho * 2 / 3;
  if (mastil) {
    pon(g, K.malla(K.cilindro(0.012, 0.02, h, 6), color, O(0.002)), 0, h / 2, 0);
    pon(g, K.malla(K.esfera(0.028, 0.4), EX.oro, { sinTinta: true }), 0, h + 0.02, 0);
  }
  const geo = propia(new THREE.PlaneGeometry(ancho, alto, 8, 2)); geo.translate(ancho / 2, 0, 0);
  const base = Float32Array.from(geo.getAttribute('position').array);
  const mat = K.matMapa(texTricolor(), { side: THREE.DoubleSide });
  const pano = new THREE.Mesh(geo, mat); pano.position.set(0.012, h - alto / 2 - 0.02, 0); pano.rotation.y = -0.5; pano.castShadow = true;
  pano.userData.vivo = true;
  pano.userData.animar = t => {
    const p = geo.getAttribute('position');
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], u = x / ancho; p.setZ(i, Math.sin(x * 9 - (t + semilla) * 4.2 * vel) * 0.06 * ancho * u * 2 + u * u * 0.05 * ancho); p.setY(i, base[i * 3 + 1] - u * u * 0.04 * alto); }
    p.needsUpdate = true;
  };
  pano.userData.animar(0); g.add(pano); g.userData.pano = pano; return g;
}
/* el quiosco de París (de diarios o de entradas): planta octogonal, paneles verdes con su cornisa, la cúpula de zinc con
   escamas y el remate; r ~0,28 */
export function quiosco(K, { r = 0.28, tipo = 'diarios', color = EX.verdeKiosco } = {}) {
  const g = new THREE.Group(), lados = 8;
  pon(g, K.malla(K.cilindro(r * 1.05, r * 1.1, 0.05, lados), EX.calizaD, O(0.003)), 0, 0.025, 0);
  pon(g, K.malla(K.cilindro(r, r, 0.62, lados), color, O(0.004)), 0, 0.36, 0);
  // los carteles (o la ventanilla de las entradas) en las caras que se ven
  for (let i = 0; i < lados; i++) {
    const a = (i + 0.5) / lados * Math.PI * 2, ap = r * Math.cos(Math.PI / lados);
    const c = tipo === 'taquilla' && i % 2 ? EX.vidrio : [EX.crema, '#e9c97a', '#e7b8a2', '#d9e2e6'][i % 4];
    const p = K.malla(K.caja(r * 0.62, tipo === 'taquilla' && i % 2 ? 0.2 : 0.3, 0.012), c, { sinTinta: true });
    p.position.set(Math.sin(a) * (ap + 0.004), tipo === 'taquilla' && i % 2 ? 0.47 : 0.38, Math.cos(a) * (ap + 0.004)); p.rotation.y = a; g.add(p);
  }
  pon(g, K.malla(K.cilindro(r * 1.18, r * 1.0, 0.06, lados), EX.fundicion, O(0.003)), 0, 0.7, 0);
  pon(g, K.malla(K.cilindro(r * 1.12, r * 1.18, 0.03, lados), EX.oroD, { sinTinta: true }), 0, 0.745, 0);
  const cup = pon(g, K.malla(K.esfera(r * 1.02, 0.7), EX.zinc, O(0.004)), 0, 0.76, 0); cup.scale.set(1, 0.7, 1);
  pon(g, K.malla(K.cilindro(0.02, 0.04, 0.1, 6), EX.oro, O(0.002)), 0, 0.76 + r * 0.72, 0);
  pon(g, K.malla(K.esfera(0.035, 0.4), EX.oro, { sinTinta: true }), 0, 0.82 + r * 0.72, 0);
  return g;
}
/* la grúa de obra que trepa por la torre (las «grues» de Eiffel sobre los largueros de cada pie): el mástil de celosía, la
   pluma que gira (userData.vivo), el contrapeso, el cable y la viga que sube. alto, pluma en baldosas */
export function grua(K, { alto = 0.7, pluma = 0.9, vel = 0.25, semilla = 0 } = {}) {
  const g = new THREE.Group(), C = celosia(), w = 0.16, b = 0.016;
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) C.barra([x * w / 2, 0, z * w / 2], [x * w / 2, alto, z * w / 2], 0.03, 'hierroS');
  for (let y = 0; y < alto; y += 0.12) { const y1 = Math.min(alto, y + 0.12); for (const [a, c] of [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]]) { C.barra([a[0] * w / 2, y, a[1] * w / 2], [c[0] * w / 2, y1, c[1] * w / 2], b, 'hierroD'); C.barra([a[0] * w / 2, y1, a[1] * w / 2], [c[0] * w / 2, y1, c[1] * w / 2], b, 'hierroD'); } }
  g.add(C.malla(K, { grosor: 0.003 }));
  const giro = new THREE.Group(); giro.position.y = alto; g.add(giro);
  const P = celosia();
  P.barra([-pluma * 0.3, 0.02, 0], [pluma, 0.02, 0], 0.045, 'obraD').barra([0, 0.02, 0], [0, 0.22, 0], 0.03, 'obraD');
  P.barra([0, 0.22, 0], [pluma, 0.04, 0], 0.012, 'hierroS').barra([0, 0.22, 0], [-pluma * 0.3, 0.04, 0], 0.012, 'hierroS');
  for (let i = 1; i < 6; i++) P.barra([pluma * i / 6, 0.02, 0], [pluma * i / 6, 0.22 * (1 - i / 6) + 0.02, 0], 0.01, 'obra');
  giro.add(P.malla(K, { grosor: 0.003 }));
  pon(giro, K.malla(K.caja(0.14, 0.1, 0.1), EX.calizaS, O(0.003)), -pluma * 0.28, -0.03, 0);
  const cab = K.malla(K.cilindro(0.004, 0.004, 0.5, 4), EX.negro, { sinTinta: true }); cab.position.set(pluma * 0.85, -0.23, 0); giro.add(cab);
  const viga = K.malla(K.caja(0.34, 0.035, 0.035), EX.hierroD, O(0.002)); viga.position.set(pluma * 0.85, -0.49, 0); giro.add(viga);
  giro.userData.vivo = true; giro.userData.animar = t => { giro.rotation.y = Math.sin(t * vel + semilla) * 1.1 + semilla; };
  giro.userData.animar(0);
  return g;
}

/* ---------- la gente de 1889 ----------
   Sobre persona() de yverdon/comun.js. Los tipos:
   'caballero' (levita negra larga, pantalón gris y sombrero de copa), 'dama' (el vestido largo de polisón y el sombrerito,
   en colores de la temporada), 'obrero' (la blusa azul de trabajo y el sombrero de fieltro), 'nino' y 'nina' (los escolares
   de la escuela de Ferry: blusa o delantal negro), 'maestro' (levita, sin sombrero), 'institutriz' (de oscuro, con
   capota), 'soldado' (la casaca azul y el pantalón rojo garance, con quepis aproximado por la copa baja) y 'visitante'
   (un forastero de traje claro y copa: los de los pabellones). */
const DAMAS = [EX.borgona, EX.azulR, EX.verdeR, EX.malva, '#b5785c', EX.arena, '#3e4f6e'];
export function gente(K, x, z, rot = 0.5, op = {}) {
  const { tipo = 'caballero', semilla = 0, pose = 'quieto', ...resto } = op, s = semilla;
  const piel = Math.floor(h3(s, 2) * 3), pelo = ['#5a3d25', '#8a5a2e', '#3a2a1e', '#b07a3e', '#2e241c'][s % 5];
  let o;
  if (tipo === 'caballero') o = { tipo: 'visitante', colorRopa: [EX.negro, '#33343a', '#3c3530'][s % 3], pantalon: [EX.grisR, EX.grisC, '#4a4644'][s % 3], piel, colorPelo: pelo, vestir: { sombrero: 'copa', corbata: true, cuello: EX.negro } };
  else if (tipo === 'visitante') o = { tipo: 'visitante', colorRopa: [EX.arena, '#c9c3b4', EX.pardo][s % 3], pantalon: EX.grisC, piel, colorPelo: pelo, vestir: { sombrero: 'copa', colorSombrero: s % 2 ? '#d8d0bd' : EX.negro, corbata: true } };
  else if (tipo === 'dama') o = { tipo: 'dama', colorRopa: DAMAS[s % DAMAS.length], piel, colorPelo: pelo, chal: s % 3 === 0 ? EX.negro : null, vestir: { sombrero: 'capota', talle: null } };
  else if (tipo === 'institutriz') o = { tipo: 'dama', colorRopa: '#3a3a44', piel, colorPelo: pelo, chal: null, vestir: { sombrero: 'capota', talle: null } };
  else if (tipo === 'obrero') o = { tipo: 'campesino', colorRopa: EX.azulObrero, pantalon: [EX.pardo, EX.grisR, '#4a4644'][s % 3], piel, colorPelo: pelo, vestir: { sombrero: s % 2 ? 'ala' : null } };
  else if (tipo === 'nino') o = { tipo: 'nino', colorRopa: EX.negro, pantalon: [EX.grisR, EX.pardo][s % 2], zapato: EX.negro, piel, colorPelo: pelo, vestir: { volante: false } };
  else if (tipo === 'nina') o = { tipo: 'nina', colorRopa: [EX.azulR, EX.borgona, EX.verdeR][s % 3], delantal: EX.negro, piel, colorPelo: pelo, vestir: { cofia: false } };
  else if (tipo === 'maestro') o = { tipo: 'maestro', colorRopa: EX.negro, pantalon: EX.grisR, colorPelo: pelo, vestir: { corbata: true, cuello: EX.negro } };
  else if (tipo === 'soldado') o = { tipo: 'oficial', colorRopa: EX.azulR, pantalon: '#b8332d', colorPelo: pelo, vestir: { sombrero: 'copa', colorSombrero: '#b8332d', faldones: null, corbata: false, cuello: EX.azulR } };
  else o = { tipo };
  return persona(K, x, z, rot, { ...o, semilla: s, pose, ...resto });
}
/* un corro de gente variada alrededor de (x, z), radio r: para dar escala en la hoja */
export function grupoGente(K, x, z, n = 4, { r = 0.35, semilla = 1, tipos = ['caballero', 'dama', 'dama', 'nino', 'caballero', 'nina', 'visitante'], pose = 'quieto' } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + h3(semilla, i) * 0.6, rr = n > 1 ? r : 0; g.add(gente(K, x + Math.cos(a) * rr, z + Math.sin(a) * rr, a + Math.PI + (h3(i, semilla) - 0.5), { tipo: tipos[(i + semilla) % tipos.length], semilla: semilla * 7 + i, pose: typeof pose === 'function' ? pose(i) : pose })); }
  return g;
}

/* anima todo lo vivo de un grupo: lo que traiga userData.animar y la gente (la lista se arma una vez) */
export function animarTodo(grupo, t, dt) {
  if (!grupo.userData.vivos) { const l = []; grupo.traverse(o => { if (o.userData.animar) l.push(o); }); grupo.userData.vivos = l; }
  for (const o of grupo.userData.vivos) o.userData.animar(t, dt);
  animarGente(grupo, t, dt);
}
/* una pieza con su suelo, para la hoja: funde lo que no se mueve y devuelve { g, pieza } */
export function conSuelo(K, pieza, extra = [], { fundirla = true, grosor = 0.008 } = {}) {
  const g = new THREE.Group(); if (fundirla) fundir(K, pieza, grosor); g.add(pieza); extra.forEach(e => g.add(e)); return { g, pieza };
}
