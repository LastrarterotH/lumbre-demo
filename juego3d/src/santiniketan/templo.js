/* ============================================================
   santiniketan/templo · fila 1 de la hoja: EL HÉROE (docs/era11-santiniketan-plan.md, «El lugar» y «La hoja de bocetos»)
   El templo de vidrio, el Upasana Griha (1891), y a su lado la Chhatimtala: los dos chhatim (Alstonia scholaris) bajo los que
   Debendranath Tagore se sentaba a meditar, con su asiento de piedra, su baranda y su portón.
   Lo firme (fuentes: la ficha del templo en bolpur-santiniketan.com, el estudio de oaklores.com sobre su arquitectura y el
   expediente de la UNESCO citado en ellos): un pabellón prefabricado de hierro fundido, a la manera del Palacio de Cristal
   de 1851, con el armazón hecho en Calcuta y los vidrios de colores traídos de Bélgica; puertas y ventanas de vidrio en los
   cuatro lados; el techo de teja de barro sobre una celosía; escalinatas de mármol blanco en los cuatro lados; la cruz griega
   de brazos iguales en los vidrios y en las barandas; adentro, nada: ni imágenes ni altares.
   Lo estimado: las medidas, el número de tramos (7 al frente y 4 al costado), los arcos de medio punto de cada vano, el
   techo en dos pisos con un linternón de vidrios, la cenefa calada del alero, el portón de la Chhatimtala y su lugar.
   A escala de juego: el plinto mide 4,7 × 3,3 baldosas y el templo llega a 3,3 de alto con sus remates; con la Chhatimtala,
   la huella es de unas 7,5 × 3,5. La gente mide 1. El héroe no crece (ya estaba terminado en 1891): la etapa solo suma lo
   que lo rodea (2: los canteros y el sendero; 3: la alpona, las guirnaldas y las lamparitas de la fiesta del 7 de Poush).
   Exporta templo(K, { etapa, encendido }) para el juego y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import { SN, pon, r2, O, h3, fundir, celosia, textura, laminaVanos, cenefa, techoAguas, matVidrio, matMarmol, suelo, matas, arbol, gente, corro, mirar, lamparita, animarTodo } from './comun.js';

export const FILA = {
  titulo: '1 · El templo de vidrio', lista: true, clase: 'ancha', propio: true,
  sub: 'el héroe: el Upasana Griha de 1891, de hierro blanco y vidrios de colores sobre su plinto de mármol, con la Chhatimtala al lado (los dos chhatim, su asiento de piedra y su portón). Cada tarjeta se encuadra sola',
};

/* ---------- las medidas, en baldosas ---------- */
export const M = {
  plinto: { w: 4.7, d: 3.3, h: 0.32 },
  sala: { w: 3.9, d: 2.5, h: 1.5, frente: 7, costado: 4 },
  alero: 1.92,                                  // donde apoya el techo bajo
  bajo: { w: 4.5, d: 3.1, h: 0.62 },
  linterna: { w: 2.5, d: 0.95, y0: 2.2, y1: 2.8 },
  alto: { w: 2.8, d: 1.18, h: 0.45 },
  chhatimtala: { x: 4.15, z: 0.05, w: 2.0, d: 1.7 },
};

/* ---------- el templo ---------- */
/* una fachada: la lámina blanca con sus vanos de arco, el vidrio de colores detrás, las pilastras y la base. L: el largo;
   n: los tramos. Se arma mirando a +z con su cara en z = 0; quien la llama la gira y la pone. */
function fachada(K, L, n, { encendido }) {
  const g = new THREE.Group(), H = M.sala.h;
  const lam = K.malla(laminaVanos(L, H, n, { abre: 0.74, base: 0.11, techo: 0.07, prof: 0.03 }), SN.blanco, O(0.003));
  lam.position.set(0, H / 2, 0); g.add(lam);
  // el vidrio: un plano detrás de la lámina, con un tramo de la textura por vano
  const geo = new THREE.PlaneGeometry(L, H), uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n);
  const vid = new THREE.Mesh(geo, matVidrio(K, { encendido })); vid.position.set(0, H / 2, -0.03); vid.receiveShadow = true; g.add(vid);
  vid.userData.propia = true;
  // las pilastras de hierro entre los tramos, con su capitel y su basa
  for (let i = 1; i < n; i++) {
    const x = -L / 2 + L * i / n;
    pon(g, K.malla(K.caja(0.045, H, 0.035), SN.blancoL, O(0.002)), x, H / 2, 0.025);
    pon(g, K.malla(K.caja(0.075, 0.045, 0.055), SN.blancoD, O(0.0015)), x, H - 0.03, 0.03);
    pon(g, K.malla(K.caja(0.07, 0.06, 0.05), SN.blancoD, O(0.0015)), x, 0.03, 0.03);
  }
  pon(g, K.malla(K.caja(L, 0.05, 0.05), SN.blancoD, O(0.002)), 0, 0.025, 0.02);              // el zócalo
  pon(g, K.malla(K.caja(L + 0.06, 0.09, 0.07), SN.blanco, O(0.0025)), 0, H - 0.045, 0.025);  // el arquitrabe
  return g;
}
/* el templo solo, centrado en el origen: plinto, escalinatas, baranda, sala, techos y remates */
function upasana(K, { encendido = false } = {}) {
  const g = new THREE.Group(), P = M.plinto, S = M.sala;
  // EL PLINTO de mármol blanco: la basa, el cuerpo con sus losas y la cornisa que es el piso de la terraza
  pon(g, K.malla(K.caja(P.w + 0.12, 0.06, P.d + 0.12), SN.marmolS, O(0.003)), 0, 0.03, 0);
  pon(g, K.malla(K.caja(P.w, 0.22, P.d), matMarmol(K, P.w, 0.22), O(0.004)), 0, 0.17, 0);
  pon(g, K.malla(K.caja(P.w + 0.08, 0.04, P.d + 0.08), SN.marmolL, O(0.003)), 0, P.h - 0.02, 0);
  // las escalinatas de mármol en los cuatro lados: tres peldaños al centro de cada uno
  const escalera = (ancho, giro, dist) => {
    const e = new THREE.Group();
    for (let k = 0; k < 3; k++) { const y = 0.08 * (k + 1), prof = (3 - k) * 0.11; pon(e, K.malla(K.caja(ancho, y, prof), k % 2 ? SN.marmolL : SN.marmol, O(0.0025)), 0, y / 2, prof / 2); }
    for (const s of [-1, 1]) pon(e, K.malla(K.caja(0.07, 0.3, 0.36), SN.marmolD, O(0.0025)), s * (ancho / 2 + 0.035), 0.15, 0.18);   // los machones
    e.rotation.y = giro; e.position.set(Math.sin(giro) * dist, 0, Math.cos(giro) * dist); g.add(e);
  };
  escalera(1.2, 0, P.d / 2); escalera(1.2, Math.PI, P.d / 2); escalera(0.9, Math.PI / 2, P.w / 2); escalera(0.9, -Math.PI / 2, P.w / 2);
  // LA BARANDA de la terraza, baja, de hierro blanco, con la cruz griega en cada paño (abierta frente a las escalinatas)
  const C = celosia(), ax = P.w / 2 - 0.02, az = P.d / 2 - 0.02, y0 = P.h, hb = 0.2;
  const tramo = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.2));
    C.barra([a[0], y0 + hb, a[1]], [b[0], y0 + hb, b[1]], 0.022, SN.blanco).barra([a[0], y0 + 0.03, a[1]], [b[0], y0 + 0.03, b[1]], 0.016, SN.blancoD);
    for (let i = 0; i <= n; i++) {
      const f = i / n, x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
      C.barra([x, y0, z], [x, y0 + hb, z], 0.02, SN.blanco);
      if (i < n) { const f2 = (i + 0.5) / n, xm = a[0] + (b[0] - a[0]) * f2, zm = a[1] + (b[1] - a[1]) * f2, dx = (b[0] - a[0]) / L * 0.05, dz = (b[1] - a[1]) / L * 0.05; C.barra([xm, y0 + 0.06, zm], [xm, y0 + 0.17, zm], 0.012, SN.blanco).barra([xm - dx, y0 + 0.115, zm - dz], [xm + dx, y0 + 0.115, zm + dz], 0.012, SN.blanco); }
    }
  };
  for (const s of [-1, 1]) { tramo([-ax, s * az], [-0.62, s * az]); tramo([0.62, s * az], [ax, s * az]); tramo([s * ax, -az], [s * ax, -0.48]); tramo([s * ax, 0.48], [s * ax, az]); }
  g.add(C.malla(K, { grosor: 0.0015 }));
  // LA SALA: cuatro fachadas de hierro y vidrio sobre la terraza, y las columnas de las esquinas
  const sala = new THREE.Group(); sala.position.y = P.h; g.add(sala);
  const pone = (f, x, z, giro) => { f.position.set(x, 0, z); f.rotation.y = giro; sala.add(f); };
  pone(fachada(K, S.w, S.frente, { encendido }), 0, S.d / 2, 0);
  pone(fachada(K, S.w, S.frente, { encendido }), 0, -S.d / 2, Math.PI);
  pone(fachada(K, S.d, S.costado, { encendido }), S.w / 2, 0, Math.PI / 2);
  pone(fachada(K, S.d, S.costado, { encendido }), -S.w / 2, 0, -Math.PI / 2);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    pon(sala, K.malla(K.caja(0.11, S.h + 0.02, 0.11), SN.blancoL, O(0.0025)), sx * S.w / 2, (S.h + 0.02) / 2, sz * S.d / 2);
    pon(sala, K.malla(K.caja(0.15, 0.07, 0.15), SN.blancoD, O(0.002)), sx * S.w / 2, 0.035, sz * S.d / 2);
    pon(sala, K.malla(K.caja(0.15, 0.06, 0.15), SN.blancoD, O(0.002)), sx * S.w / 2, S.h - 0.02, sz * S.d / 2);
  }
  // el friso de arriba (donde apoya el techo) y su moldura
  pon(g, K.malla(K.caja(S.w + 0.08, 0.1, S.d + 0.08), SN.blanco, O(0.003)), 0, P.h + S.h + 0.05, 0);
  pon(g, K.malla(K.caja(S.w + 0.16, 0.025, S.d + 0.16), SN.blancoD, O(0.002)), 0, M.alero - 0.012, 0);
  // EL TECHO BAJO a cuatro aguas, de teja, con la cenefa calada colgando del alero
  const B = M.bajo, tb = techoAguas(K, B.w, B.d, B.h); tb.position.y = M.alero; g.add(tb);
  const colgar = (L, n, h, y, x, z, giro) => { const c = K.malla(cenefa(L, h, n), SN.blancoL, O(0.0015)); c.position.set(x, y - h / 2, z); c.rotation.y = giro; g.add(c); };
  colgar(B.w, 26, 0.15, M.alero, 0, B.d / 2, 0); colgar(B.w, 26, 0.15, M.alero, 0, -B.d / 2, Math.PI);
  colgar(B.d, 18, 0.15, M.alero, B.w / 2, 0, Math.PI / 2); colgar(B.d, 18, 0.15, M.alero, -B.w / 2, 0, -Math.PI / 2);
  // los canecillos de hierro que sostienen el vuelo del alero, sobre cada pilastra del frente y del costado
  const can = celosia();
  for (let i = 0; i <= S.frente; i++) for (const s of [-1, 1]) { const x = -S.w / 2 + S.w * i / S.frente; can.barra([x, M.alero - 0.22, s * (S.d / 2 + 0.03)], [x, M.alero - 0.02, s * (B.d / 2 - 0.04)], 0.018, SN.blancoD); }
  for (let i = 1; i < S.costado; i++) for (const s of [-1, 1]) { const z = -S.d / 2 + S.d * i / S.costado; can.barra([s * (S.w / 2 + 0.03), M.alero - 0.22, z], [s * (B.w / 2 - 0.04), M.alero - 0.02, z], 0.018, SN.blancoD); }
  g.add(can.malla(K, { grosor: 0.0012 }));
  // EL LINTERNÓN: el cuerpo alto con su tira de vidrios de colores, que asoma sobre el techo bajo
  const Ln = M.linterna, hl = Ln.y1 - Ln.y0;
  pon(g, K.malla(K.caja(Ln.w, hl, Ln.d), SN.blanco, O(0.003)), 0, Ln.y0 + hl / 2, 0);
  const tira = (L, n) => { const geo = new THREE.PlaneGeometry(L, 0.15), uv = geo.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n); return geo; };
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(tira(Ln.w - 0.12, 8), matVidrio(K, { encendido, tira: true })); a.position.set(0, Ln.y1 - 0.2, s * (Ln.d / 2 + 0.003)); a.rotation.y = s > 0 ? 0 : Math.PI; a.userData.propia = true; g.add(a);
    const b = new THREE.Mesh(tira(Ln.d - 0.12, 3), matVidrio(K, { encendido, tira: true })); b.position.set(s * (Ln.w / 2 + 0.003), Ln.y1 - 0.2, 0); b.rotation.y = s * Math.PI / 2; b.userData.propia = true; g.add(b);
  }
  pon(g, K.malla(K.caja(Ln.w + 0.08, 0.035, Ln.d + 0.08), SN.blancoD, O(0.002)), 0, Ln.y1 - 0.017, 0);
  // EL TECHO ALTO, su cenefa chica y los remates de la cumbrera
  const A = M.alto, ta = techoAguas(K, A.w, A.d, A.h); ta.position.y = Ln.y1; g.add(ta);
  colgar(A.w, 16, 0.085, Ln.y1, 0, A.d / 2, 0); colgar(A.w, 16, 0.085, Ln.y1, 0, -A.d / 2, Math.PI);
  colgar(A.d, 8, 0.085, Ln.y1, A.w / 2, 0, Math.PI / 2); colgar(A.d, 8, 0.085, Ln.y1, -A.w / 2, 0, -Math.PI / 2);
  const yc = Ln.y1 + A.h, xr = (A.w - A.d) / 2;
  pon(g, K.malla(K.caja(r2(2 * xr + 0.04), 0.035, 0.05), SN.tejaS, O(0.0015)), 0, yc + 0.005, 0);   // la cumbrera
  for (const s of [-1, 1]) {
    pon(g, K.malla(K.cilindro(0.035, 0.05, 0.05, 8), SN.blancoD, O(0.0015)), s * xr, yc + 0.03, 0);
    pon(g, K.malla(K.esfera(0.05, 0.5), SN.blancoL, O(0.0015)), s * xr, yc + 0.09, 0);
    pon(g, K.malla(K.cono(0.018, 0.16, 6), SN.blancoL, O(0.0012)), s * xr, yc + 0.2, 0);
  }
  return g;
}

/* ---------- la Chhatimtala ---------- */
/* los dos chhatim sobre su plataforma blanca, el asiento de mármol entre ellos (el lugar de la meditación de Debendranath),
   la baranda baja y el portón de arco con su lápida, que mira a +x (hacia la cámara). Centrada en el origen. */
function chhatimtala(K, { semilla = 4, flor = false } = {}) {
  const g = new THREE.Group(), T = M.chhatimtala, w = T.w, d = T.d;
  pon(g, K.malla(K.caja(w + 0.1, 0.05, d + 0.1), SN.blancoS, O(0.003)), 0, 0.025, 0);
  pon(g, K.malla(K.caja(w, 0.07, d), SN.blancoD, O(0.003)), 0, 0.085, 0);
  // el asiento de piedra: la grada de mármol y la losa encima
  pon(g, K.malla(K.caja(0.82, 0.06, 0.52), SN.marmolS, O(0.002)), 0.05, 0.15, -0.05);
  pon(g, K.malla(K.caja(0.7, 0.1, 0.42), matMarmol(K, 0.7, 0.1), O(0.0025)), 0.05, 0.23, -0.05);
  // la baranda: postes y dos pasamanos, abierta en el portón del costado
  const C = celosia(), y0 = 0.12, hb = 0.3, ax = w / 2 - 0.04, az = d / 2 - 0.04;
  const tramo = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 0.22));
    C.barra([a[0], y0 + hb, a[1]], [b[0], y0 + hb, b[1]], 0.02, SN.blanco).barra([a[0], y0 + hb * 0.45, a[1]], [b[0], y0 + hb * 0.45, b[1]], 0.014, SN.blancoD);
    for (let i = 0; i <= n; i++) { const f = i / n; C.barra([a[0] + (b[0] - a[0]) * f, y0, a[1] + (b[1] - a[1]) * f], [a[0] + (b[0] - a[0]) * f, y0 + hb + 0.03, a[1] + (b[1] - a[1]) * f], 0.022, SN.blanco); }
  };
  tramo([-ax, -az], [ax, -az]); tramo([-ax, az], [ax, az]); tramo([-ax, -az], [-ax, az]); tramo([ax, -az], [ax, -0.28]); tramo([ax, 0.28], [ax, az]);
  g.add(C.malla(K, { grosor: 0.0015 }));
  // el portón: dos pilares con su capitel, el arco y la lápida con la frase de Debendranath
  const px = w / 2 + 0.02;
  for (const s of [-1, 1]) {
    pon(g, K.malla(K.caja(0.12, 0.72, 0.12), SN.blancoL, O(0.0025)), px, 0.12 + 0.36, s * 0.3);
    pon(g, K.malla(K.caja(0.16, 0.05, 0.16), SN.blancoD, O(0.002)), px, 0.12 + 0.745, s * 0.3);
    pon(g, K.malla(K.esfera(0.045, 0.5), SN.blancoL, O(0.0015)), px, 0.12 + 0.81, s * 0.3);
  }
  const arco = K.malla(K.toro(0.3, 0.035, Math.PI, 0.6), SN.blanco, O(0.002)); arco.position.set(px, 0.12 + 0.72, 0); arco.rotation.y = Math.PI / 2; g.add(arco);
  const lapida = K.malla(K.caja(0.025, 0.11, 0.3), '#5a463a', O(0.0012)); lapida.position.set(px + 0.01, 0.12 + 0.86, 0); g.add(lapida);
  pon(g, K.malla(K.caja(0.03, 0.02, 0.32), SN.ambar, { sinTinta: true }), px + 0.012, 0.12 + 0.925, 0);
  // los dos chhatim
  const a1 = arbol(K, 'chhatim', 'grande', { semilla, flor }); a1.position.set(-0.52, 0.12, 0.28); g.add(a1);
  const a2 = arbol(K, 'chhatim', 'grande', { semilla: semilla + 5, escala: 0.88, flor }); a2.position.set(0.58, 0.12, -0.48); g.add(a2);
  return g;
}

/* ---------- lo de las etapas: lo que rodea al templo ---------- */
/* la alpona: el dibujo blanco de pasta de arroz en el suelo, delante de la escalinata, para la fiesta */
const texAlpona = () => textura('sn-alpona', 128, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#fbf7ec'; g.fillStyle = '#fbf7ec'; g.lineWidth = 3; g.lineCap = 'round';
  const c = w / 2;
  g.beginPath(); g.arc(c, c, 56, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(c, c, 14, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 8; i++) {   // los pétalos del loto y los zarcillos
    const a = i / 8 * Math.PI * 2;
    g.save(); g.translate(c, c); g.rotate(a);
    g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(14, -34, 0, -48); g.quadraticCurveTo(-14, -34, 0, -18); g.stroke();
    g.beginPath(); g.arc(0, -52, 3, 0, Math.PI * 2); g.fill();
    g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(8, -40, 3, -46); g.stroke();
    g.restore();
  }
});
function alpona(K, r = 0.55) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), K.matMapa(texAlpona(), { transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.006; m.userData.propia = true; return m;
}
/* un cantero de flores con su borde de ladrillo (caléndulas y canas) */
function cantero(K, w, d, semilla = 1) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(w, 0.06, d), SN.ladrillo, O(0.002)), 0, 0.03, 0);
  pon(g, K.malla(K.caja(w - 0.06, 0.065, d - 0.06), SN.pastoD, { sinTinta: true }), 0, 0.033, 0);
  const o = new THREE.Object3D(), n = Math.round(w * d * 90);
  [SN.azafran, '#f0c43a', SN.rubi].forEach((c, t) => {
    const im = K.instancias(K.esfera(0.03, 0.35), c, n, { sinTinta: true });
    for (let i = 0; i < n; i++) { o.position.set((h3(semilla, i, t) - 0.5) * (w - 0.1), 0.09 + h3(i, t, semilla) * 0.05, (h3(semilla + 2, i, t) - 0.5) * (d - 0.1)); o.scale.setScalar(0.8 + h3(t, i) * 0.5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  return g;
}
/* la guirnalda de caléndulas que cuelga en comba entre dos puntos */
function guirnalda(K, a, b, { comba = 0.12, n = 18, color = SN.azafran } = {}) {
  const im = K.instancias(K.esfera(0.022, 0.35), color, n + 1, { sinTinta: true }), o = new THREE.Object3D();
  for (let i = 0; i <= n; i++) { const f = i / n; o.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * comba, a[2] + (b[2] - a[2]) * f); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.instanceMatrix.needsUpdate = true; return im;
}

/* ---------- EL HÉROE ----------
   templo(K, { etapa: 1 | 2 | 3, encendido }) → Group (la base en y = 0; el templo centrado en el origen, la Chhatimtala en
   +x; el frente mira a +z). encendido: los vidrios brillan desde dentro (el atardecer y la noche), con su luz que cae
   alrededor y las lamparitas del plinto. userData: { alto, base, etapa, encendido } */
export function templo(K, { etapa = 1, encendido = false, flor = false } = {}) {
  const g = new THREE.Group(), solido = new THREE.Group(), vivos = new THREE.Group(), P = M.plinto, T = M.chhatimtala;
  solido.add(upasana(K, { encendido }));
  const ch = chhatimtala(K, { flor }); ch.position.set(T.x, 0, T.z); solido.add(ch);
  if (etapa >= 2) {
    // los canteros a los lados de la escalinata del frente y el sendero de arena
    for (const s of [-1, 1]) { const c = cantero(K, 1.25, 0.3, 3 + s); c.position.set(s * 1.45, 0, P.d / 2 + 0.3); solido.add(c); }
    pon(solido, K.malla(K.caja(1.2, 0.012, 1.4), SN.arena, { sinTinta: true, sombra: false }), 0, 0.006, P.d / 2 + 1.03);
    pon(solido, K.malla(K.caja(1.1, 0.012, 0.6), SN.arena, { sinTinta: true, sombra: false }), P.w / 2 + 0.7, 0.006, 0);
  }
  if (etapa >= 3) {
    const a = alpona(K); a.position.set(0, 0.014, P.d / 2 + 0.95); vivos.add(a);
    // las guirnaldas del alero del frente y del costado, de pilastra en pilastra
    const S = M.sala, B = M.bajo, y = M.alero - 0.17;
    for (let i = 0; i < S.frente; i++) { const x0 = -B.w / 2 + B.w * i / S.frente, x1 = -B.w / 2 + B.w * (i + 1) / S.frente; solido.add(guirnalda(K, [x0, y, B.d / 2 + 0.01], [x1, y, B.d / 2 + 0.01], { color: i % 2 ? '#f0c43a' : SN.azafran })); }
    for (let i = 0; i < S.costado; i++) { const z0 = -B.d / 2 + B.d * i / S.costado, z1 = -B.d / 2 + B.d * (i + 1) / S.costado; solido.add(guirnalda(K, [B.w / 2 + 0.01, y, z0], [B.w / 2 + 0.01, y, z1], { color: i % 2 ? '#f0c43a' : SN.azafran })); }
  }
  if (etapa >= 3 || encendido) {
    // las lamparitas de barro en el borde del plinto y en los peldaños del frente
    let k = 0;
    for (let i = 0; i < 13; i++) { const x = -P.w / 2 + 0.15 + i * (P.w - 0.3) / 12; if (Math.abs(x) < 0.66) continue; const l = lamparita(K, { semilla: k++ }); l.position.set(x, P.h, P.d / 2 + 0.01); vivos.add(l); }
    for (let i = 0; i < 9; i++) { const z = -P.d / 2 + 0.15 + i * (P.d - 0.3) / 8; if (Math.abs(z) < 0.5) continue; const l = lamparita(K, { semilla: k++ }); l.position.set(P.w / 2 + 0.01, P.h, z); vivos.add(l); }
    for (let s = 0; s < 3; s++) for (const sx of [-1, 1]) { const l = lamparita(K, { semilla: k++ }); l.position.set(sx * 0.5, 0.08 * (s + 1), P.d / 2 + (3 - s) * 0.11 - 0.05); vivos.add(l); }
  }
  if (encendido) {
    // la luz que sale por los vidrios: una lámpara cálida adentro y el charco de colores sobre el suelo
    const luz = new THREE.PointLight('#ffcf8a', 5, 6.5, 1.4); luz.position.set(0, 1.2, 0); vivos.add(luz);
    const tex = textura('sn-charco', 128, 128, (q, w, h) => {
      const gr = q.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,214,140,0.55)'); gr.addColorStop(0.45, 'rgba(255,170,90,0.28)'); gr.addColorStop(1, 'rgba(255,150,80,0)');
      q.fillStyle = gr; q.fillRect(0, 0, w, h);
    });
    const charco = new THREE.Mesh(new THREE.PlaneGeometry(8, 6.2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    charco.rotation.x = -Math.PI / 2; charco.position.y = 0.012; charco.userData.propia = true; vivos.add(charco);
  }
  vivos.userData.vivo = true;
  fundir(K, solido, 0.005);
  g.add(solido, vivos);
  g.userData = { alto: M.linterna.y1 + M.alto.h + 0.28, base: [T.x + T.w / 2 + 0.2 + P.w / 2, P.d], etapa, encendido };
  return g;
}

/* ---------- lo de la hoja: la tierra roja alrededor ---------- */
function terreno(K, { semilla = 3, matasN = 0.5, senderos = true } = {}) {
  const g = new THREE.Group(), P = M.plinto, T = M.chhatimtala;
  g.add(suelo(K, 10.4, 6.8, 1.6, 0.25, { semilla, matas: 0 }));
  // el pasto seco en matas, lejos del templo y de los senderos
  const libre = (x, z) => !(Math.abs(x) < P.w / 2 + 0.5 && Math.abs(z) < P.d / 2 + 0.5) && !(Math.abs(x - T.x) < T.w / 2 + 0.3 && Math.abs(z - T.z) < T.d / 2 + 0.3) && !(Math.abs(x) < 0.8 && z > 0);
  g.add(matas(K, 10, 6.4, 1.6, 0.25, { n: Math.round(80 * matasN), semilla, libre }));
  if (senderos) {
    pon(g, K.malla(K.caja(1.0, 0.01, 1.85), SN.arena, { sinTinta: true, sombra: false }), 0, 0.005, P.d / 2 + 1.25);
    pon(g, K.malla(K.caja(1.2, 0.01, 0.7), SN.arenaD, { sinTinta: true, sombra: false }), P.w / 2 + 0.75, 0.005, 0.05);
  }
  return g;
}
/* los árboles del fondo: los sal en fila detrás, un mango, la palmera tal sola de Birbhum */
function fondo(K, semilla = 1, { flor = false } = {}) {
  const g = new THREE.Group();
  [[-3.2, -2.55, 'sal', 1.0], [-1.6, -2.75, 'sal', 0.95], [0.3, -2.7, 'sal', 1.05], [2.1, -2.6, 'mango', 0.9], [6.0, -2.3, 'mango', 0.85], [-3.25, 1.3, 'tal', 0.95], [6.3, -0.9, 'tal', 0.85]]
    .forEach(([x, z, esp, s], i) => { const a = arbol(K, esp, 'grande', { semilla: semilla + i * 3, escala: s, flor }); a.position.set(x, 0, z); g.add(a); });
  return g;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const P = M.plinto, T = M.chhatimtala;

  // A: el templo de día, sobrio, con la Chhatimtala; un maestro y dos niños llegan por el sendero
  const tA = templo(K, { etapa: 1 });
  const gA = new THREE.Group(), eA = new THREE.Group();
  eA.add(terreno(K, { semilla: 3 }), fondo(K, 2)); fundir(K, eA, 0.005);
  gA.add(tA, eA);
  [['maestro', 0.15, 2.7, Math.PI, 'andar'], ['nino', -0.25, 3.05, Math.PI, 'andar'], ['nina', 0.3, 3.25, Math.PI, 'andar'], ['aldeano', T.x + 1.6, 1.4, -2.2, 'quieto']]
    .forEach(([t, x, z, r, pose], i) => gA.add(gente(K, x, z, r, { tipo: t, semilla: 5 + i, pose })));

  // B: el templo encendido, al atardecer de un miércoles (el día de la oración): los vidrios brillan desde dentro
  const tB = templo(K, { etapa: 3, encendido: true });
  const gB = new THREE.Group(), eB = new THREE.Group();
  eB.add(terreno(K, { semilla: 5 }), fondo(K, 6)); fundir(K, eB, 0.005);
  gB.add(tB, eB);
  [['maestro', -0.9, P.d / 2 + 0.35, 0, 'sentado', { asiento: 0.32 }], ['maestra', 0.95, P.d / 2 + 0.4, -0.2, 'quieto'], ['nina', 0.3, 2.5, Math.PI, 'andar'], ['nino', -0.3, 2.9, Math.PI, 'andar'],
   ['tagore', 0.0, 2.05, Math.PI, 'andar'], ['aldeana', P.w / 2 + 0.5, 1.2, -2.4, 'quieto']]
    .forEach(([t, x, z, r, pose, e], i) => gB.add(gente(K, x, z, r, { tipo: t, semilla: 21 + i, pose, e: e || {} })));

  // C: la llegada: tierra roja casi pelada, el templo, la Chhatimtala y una clase sentada bajo el chhatim
  const tC = templo(K, { etapa: 1 });
  const gC = new THREE.Group(), eC = new THREE.Group();
  eC.add(terreno(K, { semilla: 9, matasN: 0.25, senderos: false }));
  for (const [x, z, esp, s, ed] of [[-3.25, 1.3, 'tal', 0.95, 'grande'], [6.2, -2.3, 'tal', 0.9, 'grande'], [-2.6, -2.7, 'sal', 1.0, 'grande'], [2.3, 2.6, 'mango', 1, 'reto'], [-2.4, 2.4, 'sal', 1, 'reto']]) { const a = arbol(K, esp, ed, { semilla: x * 3 + z, escala: s }); a.position.set(x, 0, z); eC.add(a); }
  fundir(K, eC, 0.005); gC.add(tC, eC);
  const clase = corro(K, T.x - 0.25, T.z + T.d / 2 + 0.22, { n: 9, r: 0.82, semilla: 3, abre: 0.7 }); gC.add(clase);
  [['tagore', T.x + 1.75, T.z + 1.1, mirar(T.x + 1.75, T.z + 1.1, T.x - 0.25, T.z + 1.4), 'quieto'], ['aldeano', -1.6, 2.9, 2.6, 'andar']]
    .forEach(([t, x, z, r, pose], i) => gC.add(gente(K, x, z, r, { tipo: t, semilla: 41 + i, pose })));

  const nA = tri(tA), nB = tri(tB);
  window.__santi = Object.assign(window.__santi || {}, { templo: { A: nA, B: nB } });
  const k = n => Math.round(n / 1000) + ' k';
  return [
    { g: gA, pieza: tA, anim: vivo(gA),
      nombre: 'El templo de vidrio, sobrio, de día',
      texto: 'El Upasana Griha de 1891: un pabellón de hierro fundido pintado de blanco, prefabricado a la manera del Palacio de Cristal, con siete tramos al frente y cuatro al costado. Cada tramo es un vano de arco con sus vidrios de colores (la orla de cuadritos rubí, ámbar, azul y verde, el campo de rombos claros y, arriba, la cruz griega de brazos iguales). Va sobre su plinto de mármol blanco con escalinatas en los cuatro lados y la baranda baja con cruces; arriba, el techo de teja a cuatro aguas con la cenefa calada colgando del alero, el linternón con su tira de vidrios y el techo alto con sus remates. Al lado, la Chhatimtala: los dos chhatim en pisos, el asiento de mármol de Debendranath, la baranda y el portón.',
      nota: `Firme: el hierro y los vidrios de colores (que sean belgas, por confirmar), el techo de teja, el mármol blanco y las escalinatas en los cuatro lados, la cruz griega de los vidrios y las barandas, los dos chhatim. Estimado: las medidas, el número de tramos, el techo en dos pisos con linternón y el portón de la Chhatimtala. El héroe solo: ${k(nA)} triángulos.`,
      motor: 'En el juego: el héroe en la esquina del fondo, a la izquierda; la Chhatimtala a su lado, hacia la khoai. No crece: lo que crece es la arboleda.' },
    { g: gB, pieza: tB, anim: vivo(gB), reco: true,
      luz: { cielo: ['#7f86b8', '#5a3f3a', 0.62], sol: ['#ff9c62', 1.25], fondo: 'linear-gradient(180deg, #353c69 0%, #8a6b8a 55%, #e0a27a 100%)' },
      nombre: 'Encendido al atardecer',
      texto: 'Lo de A, al caer la tarde de un miércoles, el día de la oración: los vidrios de colores brillan desde dentro y tiñen la terraza, el linternón se enciende arriba y una luz cálida cae sobre la tierra roja. En el borde del plinto y en los peldaños, las lamparitas de barro; en el alero, las guirnaldas de caléndulas, y delante de la escalinata, la alpona blanca de la fiesta del 7 de Poush. La gente llega por el sendero (Tagore entre ellos) y un maestro se sienta en los peldaños.',
      nota: `Recomiendo esta para la noche del juego: el templo encendido es lo que más se reconoce de Santiniketan en la oscuridad, y de día es A con los vidrios apagados. Firme: el miércoles de la oración y la fiesta de Poush (el 7 de Poush, aniversario de la iniciación de Debendranath). Estimado: la luz y la alpona. El héroe solo: ${k(nB)} triángulos.`,
      motor: 'En el juego: de noche (y en la Poush Mela) los vidrios se encienden; las guirnaldas y la alpona llegan con la etapa 3, que solo suma lo que lo rodea.' },
    { g: gC, pieza: tC, anim: vivo(gC),
      nombre: 'La llegada: la clase bajo el chhatim',
      texto: 'La composición de la llegada que eligió el autor: la tierra roja casi pelada, con poco pasto y las palmeras tal altas y solas; el templo al fondo, la Chhatimtala a su lado y, bajo el primer chhatim, una clase sentada en el suelo en medio círculo, cada niño en su estera, con el maestro de frente en su asiento bajo. Tagore mira desde un costado. Delante, dos retoños con su cesto de bambú: lo primero que el jugador plantará.',
      nota: 'Firme: las clases al aire libre bajo los árboles, los niños en el suelo y el maestro de frente (la imagen que todos conocen de Patha Bhavana). Estimado: el lugar de la clase junto a la Chhatimtala, que en el juego es solo la primera; los demás corros llegan con los árboles que se plantan.',
      motor: 'En el juego: así abre la época en el celular: el templo, los chhatim y la clase en la primera vista; todo lo demás se planta.' },
  ];
}
