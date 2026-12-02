/* ============================================================
   florencia/maqueta
   Las tres composiciones del tablero de Florencia para la hoja de bocetos (juego3d/bocetos/florencia.html): el tablero
   entero de 16 × 16 (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la esquina de x + z chicas) con
   las piezas REALES de las otras cuatro filas, cada una en la opción recomendada (VARIANTES de su módulo): la cúpula
   (el héroe), la bottega, el Arno con lo suyo, la plaza; las colinas con terrazas de olivos y cipreses, pocas casas
   florentinas y las anclas de los seis saberes. No entra al juego: dice dónde va cada cosa. Florencia no tiene motor
   todavía: TABLEROS[v].motor dice qué constantes tendría que declarar su 09l (y su espejo florencia/lugares.js).
   Las filas se cargan aparte: si una todavía no existe, su lugar lo ocupa un bloque provisorio con su huella.
   ============================================================ */
import * as THREE from 'three';
import { PAL, fundir } from '../kit.js';
import { FL, casa, texAgua, cipres, olivo, pino, persona as personaFL, h3 } from './comun.js';

const E0 = 2, E1 = 18, NIVEL = -0.06;
const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const propia = geo => { geo.userData.propia = true; return geo; };
function rioEn(R, x, z) {
  let best = { d: 1e9 };
  for (let i = 0; i < R.pts.length - 1; i++) {
    const [ax, az] = R.pts[i], [bx, bz] = R.pts[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)) : 0;
    const w = R.anchos[i] + (R.anchos[i + 1] - R.anchos[i]) * t, px = ax + vx * t, pz = az + vz * t, d = Math.hypot(x - px, z - pz) - w / 2;
    if (d < best.d) { const l = Math.sqrt(L) || 1; best = { d, px, pz, tx: vx / l, tz: vz / l, w }; }
  }
  return best;
}
function distPoli(pts, x, z) {
  let d = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return d;
}
function suave(pts, anchos, n = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = (pts.length - 1) * n;
  const P = c.getPoints(N).map(v => [v.x, v.z]), A = P.map((_, i) => { const f = i / N * (anchos.length - 1), k = Math.min(anchos.length - 2, Math.floor(f)); return anchos[k] + (anchos[k + 1] - anchos[k]) * (f - k); });
  return { pts: P, anchos: A };
}
function enPoligono(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }

/* ---------- LOS TRES TABLEROS ---------- */
const MOTOR_COMUN = 'Florencia no tiene motor todavía: su 09l declararía DUOMO (la huella del héroe), ARNO (el eje y el ancho del río, con enAgua por distancia, como el Nilo), PUENTE (caminable para el A*, con su rampa), BOTTEGA (donde vive el gesto del retablo y salen los que abren taller), PLAZA, COLINAS (alturaPaso, como el puente de Kaifeng), las ANCLAS de los seis saberes y los HOGARES.';
/* las casas: [x, z, ry, opciones de casa()] */
export const TABLEROS = {
  /* A · como en el mapa: el Duomo por el borde izquierdo con la cúpula al fondo, Fiesole detrás a la derecha, el Arno por el frente */
  mapa: {
    nombre: 'Como en el mapa: la cúpula al fondo, el Arno al frente',
    heroe: { x: 5.0, z: 6.6, ry: 0 },
    colinas: [{ x: 16.2, z: 2.2, rx: 4.4, rz: 3.0, H: 1.1, terrazas: 0.16 }],
    rio: suave([[0.5, 14.4], [5.0, 14.5], [11.0, 14.6], [15.0, 14.8], [19.5, 15.2]], [2.9, 2.9, 3.1, 3.0, 3.0]),
    puente: [11.0, 14.6], bottega: { x: 10.0, z: 5.2, ry: 0 }, plaza: { x: 14.8, z: 9.4, ry: 0 },
    caminos: [[[11.0, 12.6], [10.6, 10.6], [9.2, 9.0], [7.4, 8.6]], [[10.6, 10.6], [12.8, 9.6]], [[10.0, 7.6], [9.6, 8.6]]],
    enlosado: [[7.0, 7.2], [12.8, 7.2], [12.8, 12.9], [7.0, 12.9]],
    casas: [[7.7, 12.4, 0, { W: 0.95, D: 0.7, pisos: 3, color: 'crema', bottega: 2 }], [3.6, 12.4, 0, { W: 0.85, D: 0.7, pisos: 4, color: 'ocre', sporto: true }], [13.4, 12.4, -Math.PI / 2, { W: 0.85, D: 0.7, pisos: 3, color: 'rosa', altana: true }], [17.0, 12.4, 0, { W: 0.9, D: 0.7, pisos: 3, color: 'amarillo', bottega: 2 }],
      [7.3, 2.6, 0, { W: 0.45, D: 0.45, pisos: 6, torre: true, bottega: 0 }], [17.3, 6.8, -Math.PI / 2, { W: 0.9, D: 0.7, pisos: 3, color: 'siena', altana: true }], [16.4, 17.2, 0, { W: 0.8, D: 0.6, pisos: 3, color: 'blanco', bottega: 1 }], [4.0, 17.2, 0, { W: 0.9, D: 0.6, pisos: 2, color: 'ocre', techo: 'capanna' }]],
    arboledas: [[16.2, 2.8, 'olivo', 9, 2.0, 1], [13.4, 3.4, 'cipres', 3, 0.5, 2], [17.4, 4.8, 'cipres', 4, 0.6, 3], [2.6, 12.9, 'cipres', 2, 0.3, 5], [8.8, 17.2, 'pino', 2, 0.4, 6], [13.6, 17.3, 'olivo', 3, 0.6, 7]],
    anclas: { libro: [8.4, 8.6], bottega: [10.0, 7.7], abaco: [11.8, 9.0], perspectiva: [8.6, 11.4], studia: [11.6, 11.8], academia: [16.4, 5.0] },
    persona: [9.8, 12.8],
    texto: 'La ciudad como está en el mapa: el Duomo por el borde izquierdo, con la cúpula al fondo y la fachada y el Baptisterio mirando al centro; detrás a la derecha, Fiesole con sus terrazas de olivos y sus cipreses. La bottega, en la esquina de atrás de la catedral (Verrocchio terminó alquilando cuartos ahí), y Orsanmichele a la derecha, entre la cúpula y el río, como en la ciudad. El Arno corre por el frente con el Ponte Vecchio hacia el Oltrarno, del que se ve una orilla con dos casas. El centro, enlosado como lo estaba Florencia desde el siglo XIV, queda para los saberes.',
    motor: MOTOR_COMUN + ' Aquí: DUOMO en (5,0, 6,6), la fachada hacia +z; ARNO por z ≈ 14,5 (ancho 2,9-3,1); PUENTE en (11,0, 14,6); BOTTEGA en (10,0, 5,2); PLAZA en (14,8, 9,4); FIESOLE en la esquina del fondo derecha.'
  },
  /* B · el Arno en diagonal; la ciudad atrás, el Oltrarno de los artesanos adelante con la bottega y San Miniato */
  diagonal: {
    nombre: 'El Arno en diagonal, la bottega en el Oltrarno',
    heroe: { x: 4.6, z: 6.4, ry: 0 },
    colinas: [{ x: 18.8, z: 13.0, rx: 2.6, rz: 3.6, H: 1.0, terrazas: 0.15 }],
    rio: suave([[19.5, 2.5], [16.5, 5.5], [14.0, 8.0], [11.5, 10.5], [9.0, 13.0], [6.0, 16.0], [2.5, 19.5]], [2.7, 2.7, 3.0, 2.8, 2.7, 2.7, 2.7]),
    puente: [14.0, 8.0], bottega: { x: 12.0, z: 16.0, ry: 0 }, plaza: { x: 9.0, z: 4.4, ry: 0 },
    caminos: [[[12.0, 6.0], [10.6, 7.4], [8.4, 8.6], [6.8, 9.6]], [[16.0, 10.0], [15.2, 12.4], [13.4, 14.0]]],
    enlosado: [[6.8, 7.0], [11.0, 7.0], [12.6, 6.8], [9.8, 10.2], [7.2, 12.6], [6.8, 12.6]],
    casas: [[13.8, 3.0, 0, { W: 0.45, D: 0.45, pisos: 6, torre: true, bottega: 0 }], [15.6, 3.0, -Math.PI / 2, { W: 0.9, D: 0.7, pisos: 3, color: 'siena', altana: true }], [2.9, 13.2, 0, { W: 0.85, D: 0.7, pisos: 4, color: 'ocre', sporto: true }],
      [3.8, 15.2, 0, { W: 0.9, D: 0.7, pisos: 3, color: 'rosa', bottega: 2 }], [7.6, 11.4, 0, { W: 0.95, D: 0.7, pisos: 3, color: 'crema', bottega: 2 }], [8.0, 17.2, 0, { W: 0.8, D: 0.6, pisos: 2, color: 'blanco', techo: 'capanna' }], [16.6, 16.8, 0, { W: 0.85, D: 0.65, pisos: 3, color: 'amarillo', bottega: 1 }]],
    arboledas: [[18.0, 12.4, 'olivo', 7, 1.4, 11], [17.4, 9.8, 'cipres', 4, 0.6, 12], [2.6, 11.8, 'cipres', 2, 0.3, 13], [5.4, 17.6, 'pino', 2, 0.4, 14], [17.2, 4.4, 'cipres', 3, 0.5, 15]],
    anclas: { libro: [9.6, 8.8], bottega: [12.0, 13.6], abaco: [5.4, 12.2], perspectiva: [7.6, 7.4], studia: [15.0, 13.6], academia: [17.0, 15.0] },
    persona: [15.0, 15.6],
    texto: 'El Arno cruza el tablero en diagonal y el Ponte Vecchio lo salta a la derecha. Atrás, la ciudad: el Duomo por el borde izquierdo con la cúpula al fondo y Orsanmichele detrás, en el centro. Adelante, el Oltrarno, el barrio de los artesanos (Santo Spirito, San Frediano), con la bottega en su patio y la colina de San Miniato en el borde derecho. Cruzar el puente es ir a aprender el oficio.',
    motor: MOTOR_COMUN + ' Aquí: DUOMO en (4,6, 6,4); ARNO de (19,5, 2,5) a (2,5, 19,5), de 2,7 a 3,0 de ancho; PUENTE en (14,0, 8,0), perpendicular al río; PLAZA en (9,0, 4,4); BOTTEGA en (12,0, 16,0), en la otra orilla; SAN MINIATO en el borde derecho.'
  },
  /* C · las colinas de Careggi y Fiesole por el borde izquierdo, el Arno por el derecho, la bottega al frente */
  colina: {
    nombre: 'La colina a la izquierda, el Arno por el borde derecho',
    heroe: { x: 7.6, z: 6.6, ry: 0 },
    colinas: [{ x: 1.2, z: 9.0, rx: 4.0, rz: 9.0, H: 1.3, terrazas: 0.16 }],
    rio: suave([[15.6, 0.5], [15.5, 5.0], [15.4, 10.0], [15.6, 14.0], [15.9, 19.5]], [2.8, 2.8, 3.0, 2.8, 2.8]),
    puente: [15.4, 10.0], bottega: { x: 9.4, z: 14.6, ry: 0 }, plaza: { x: 11.6, z: 4.3, ry: 0 },
    caminos: [[[12.8, 10.0], [10.8, 10.2], [8.6, 11.6]], [[10.8, 10.2], [11.0, 12.6]]],
    enlosado: [[5.4, 11.4], [9.8, 11.4], [9.8, 7.0], [13.6, 7.0], [13.6, 17.6], [5.4, 17.6]],
    casas: [[5.6, 13.4, 0, { W: 0.95, D: 0.7, pisos: 3, color: 'crema', bottega: 2 }], [12.8, 12.6, -Math.PI / 2, { W: 0.85, D: 0.7, pisos: 4, color: 'ocre', sporto: true }], [12.6, 17.0, 0, { W: 0.8, D: 0.7, pisos: 3, color: 'rosa', altana: true }], [6.4, 16.8, 0, { W: 0.45, D: 0.45, pisos: 6, torre: true, bottega: 0 }],
      [17.4, 6.0, -Math.PI / 2, { W: 0.9, D: 0.7, pisos: 3, color: 'siena', altana: true }], [17.4, 14.6, -Math.PI / 2, { W: 0.9, D: 0.7, pisos: 3, color: 'amarillo', bottega: 2 }]],
    arboledas: [[3.2, 4.6, 'olivo', 9, 1.6, 21], [3.0, 12.4, 'olivo', 8, 1.6, 22], [4.6, 8.6, 'cipres', 6, 0.8, 23], [3.4, 16.4, 'cipres', 4, 0.6, 24], [17.4, 17.4, 'pino', 2, 0.4, 26], [17.3, 3.0, 'cipres', 3, 0.4, 27]],
    anclas: { libro: [12.6, 9.0], bottega: [9.4, 12.3], abaco: [11.2, 11.6], perspectiva: [11.0, 7.6], studia: [12.2, 14.8], academia: [6.6, 12.0] },
    persona: [11.6, 13.4],
    texto: 'Las colinas de Careggi y Fiesole cierran el borde izquierdo con sus terrazas de olivos y sus filas de cipreses; el Arno corre por el borde derecho y el Ponte Vecchio lo cruza hacia la otra orilla. El Duomo al fondo, en el centro, con Orsanmichele a su derecha; la bottega adelante, en el corazón de la ciudad enlosada. Todo el frente queda abierto para los saberes.',
    motor: MOTOR_COMUN + ' Aquí: DUOMO en (7,6, 6,6); ARNO por x ≈ 15,4-15,9 (ancho 2,8-3,0); PUENTE en (15,4, 10,0), hacia el borde derecho; PLAZA en (11,6, 4,3); BOTTEGA en (9,4, 14,6); la COLINA por x ≈ 2-5.'
  }
};
export const VARIANTE = 'diagonal';
/* la opción de cada fila que va en los tableros (la recomendada de cada una, hasta que el usuario elija) */
export const RECO = { heroe: 'duomo', bottega: 'patio', rio: 'vecchio', plaza: 'orsanmichele' };

/* ---------- el terreno: llano, el lecho del río y las colinas con sus terrazas (los ciglioni de la Toscana) ---------- */
function colinaEn(T, x, z) {
  let h = 0;
  for (const c of T.colinas) {
    const d = Math.hypot((x - c.x) / c.rx, (z - c.z) / c.rz);
    let v = c.H * ss(1 - d);
    if (c.terrazas && v > 0.01) { const st = c.terrazas, f = v / st, k = Math.floor(f), r = f - k; v = (k + ss((r - 0.78) / 0.22)) * st; }
    h = Math.max(h, v);
  }
  return h;
}
function alturaDe(T) {
  return (x, z) => {
    const d = rioEn(T.rio, x, z).d;
    if (d < 0) return NIVEL - 0.02 - 0.28 * ss(-d / 0.8);
    const orilla = d < 0.32 ? NIVEL + 0.015 + (-NIVEL - 0.015) * ss(d / 0.32) : 0;
    return d < 0.32 ? orilla : colinaEn(T, x, z) * ss((d - 0.32) / 1.2);
  };
}
function suelo(K, T, alt) {
  const RES = 4, N = 16 * RES, s = 1 / RES, pos = [], col = [], c = new THREE.Color(), c2 = new THREE.Color();
  const BASE = ['#ece0bd', '#e7d9b2', '#efe4c4', '#e3d3aa', '#eadcb6'];
  const tono = (x, z, h) => {
    const d = rioEn(T.rio, x, z).d;
    c.set(BASE[Math.abs(Math.floor(x) * 7 + Math.floor(z) * 13) % 5]);
    if (enPoligono(T.enlosado, x, z)) c.set(((Math.floor(x * 1.6) + Math.floor(z * 1.6 + (Math.floor(x * 1.6) % 2) * 0.5)) % 2) ? '#ddd0b0' : '#d6c7a3');   // el enlosado de pietra forte
    for (const p of T.caminos) if (distPoli(p, x, z) < 0.22) { c.set(((Math.floor(x * 3) + Math.floor(z * 3)) % 2) ? '#d3c39c' : '#cbb994'); break; }
    if (h > 0.03) { const v = Math.min(1, h / 0.5); c.lerp(c2.set(((Math.floor(x * 2) + Math.floor(z * 2)) % 2) ? FL.hierba : FL.hierbaL), 0.55 + 0.3 * v); }   // las laderas, verdes
    if (d > 0 && d < 1.4) c.lerp(c2.set(d < 0.34 ? '#e9dcb4' : FL.hierbaL), d < 0.34 ? 0.75 : 0.35 * (1 - (d - 0.34) / 1.06));   // la playa y la hierba de la orilla
    if (h < NIVEL + 0.005) c.set('#7fa59a');
    return c;
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = E0 + i * s, z0 = E0 + j * s, x1 = x0 + s, z1 = z0 + s, v = (x, z) => [x, alt(x, z), z];
    const q = [v(x0, z0), v(x0, z1), v(x1, z0), v(x1, z0), v(x0, z1), v(x1, z1)];
    const k = tono(x0 + s / 2, z0 + s / 2, (q[0][1] + q[5][1]) / 2);
    for (const p of q) { pos.push(...p); col.push(k.r, k.g, k.b); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
}
function agua(K) {
  const t = texAgua().clone(); t.needsUpdate = true; t.repeat.set(10, 10);
  const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(16, 16)), K.matMapa(t)); m.rotation.x = -Math.PI / 2; m.position.set(10, NIVEL, 10); m.receiveShadow = true; return m;
}
function losa(K, alt) {
  const g = new THREE.Group();
  const pared = (fijo, eje) => {
    const pos = [], col = [], c = new THREE.Color(), paso = 0.125;
    const quad = (p0, p1, p2, p3, color) => { c.set(color); for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
    for (let u = E0; u < E1 - 1e-6; u += paso) {
      const u1 = u + paso, P = (uu, y) => eje === 'x' ? [fijo, y, uu] : [uu, y, fijo];
      const xa = eje === 'x' ? fijo : u, za = eje === 'x' ? u : fijo, xb = eje === 'x' ? fijo : u1, zb = eje === 'x' ? u1 : fijo;
      const h0 = alt(xa, za), h1 = alt(xb, zb);
      if (h0 < NIVEL || h1 < NIVEL) quad(P(u, NIVEL), P(u1, NIVEL), P(u1, Math.min(NIVEL, h1)), P(u, Math.min(NIVEL, h0)), FL.aguaD);
      quad(P(u, h0), P(u1, h1), P(u1, Math.min(h1, -0.12)), P(u, Math.min(h0, -0.12)), h0 < NIVEL ? '#8f8a66' : h0 > 0.03 ? '#a9b578' : '#d9c296');
      quad(P(u, Math.min(h0, -0.12)), P(u1, Math.min(h1, -0.12)), P(u1, -0.52), P(u, -0.52), PAL.corte1);
      quad(P(u, -0.52), P(u1, -0.52), P(u1, -1.0), P(u, -1.0), PAL.corte2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    return new THREE.Mesh(propia(geo), K.mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  };
  g.add(pared(E1, 'x'), pared(E1, 'z'));
  const b = K.malla(K.caja(16, 0.5, 16), PAL.corte2, { grosor: 0.03, sombra: false, recibe: false }); b.position.set(10, -0.76, 10); g.add(b);
  return g;
}
function juncos(K, T, alt) {
  const g = new THREE.Group(), geo = K.cono(0.035, 0.22, 4), pts = [];
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  for (let i = 0; i < 900 && pts.length < 200; i++) { const x = E0 + h3(i, 1) * 16, z = E0 + h3(i, 2) * 16, d = rioEn(T.rio, x, z).d; if (d > -0.05 && d < 0.28 && distPoli(T.puenteEje, x, z) > 0.9) pts.push([x, z]); }
  const im = K.instancias(geo, '#8fae6a', pts.length, { grosor: 0.002 });
  pts.forEach(([x, z], i) => { e.set((h3(i, 4) - 0.5) * 0.4, 0, (h3(i, 5) - 0.5) * 0.4); q.setFromEuler(e); const s = 0.7 + h3(i, 6) * 0.8; sc.set(s, s, s); v.set(x, Math.max(alt(x, z), NIVEL) + 0.08 * s, z); M.compose(v, q, sc); im.setMatrixAt(i, M); });
  im.count = pts.length; im.frustumCulled = false; g.add(im); return g;
}
const NOMBRES = { libro: 'el libro del arte', bottega: 'la bottega', abaco: 'la escuela de ábaco', perspectiva: 'la perspectiva', studia: 'los studia humanitatis', academia: 'la Academia del Dibujo' };
const TEX = {};
function rotulo(texto) {
  if (!TEX[texto]) {
    const fuente = '700 30px "Avenir Next", "Nunito", sans-serif', med = document.createElement('canvas').getContext('2d'); med.font = fuente;
    const w = Math.ceil(med.measureText(texto).width + 44), h = 60, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.fillStyle = 'rgba(255,250,238,.94)'; g.strokeStyle = '#d69a2a'; g.lineWidth = 5;
    const r = 24; g.beginPath(); g.moveTo(r, 3); g.lineTo(w - r, 3); g.arcTo(w - 3, 3, w - 3, r, r); g.arcTo(w - 3, h - 3, w - r, h - 3, r); g.lineTo(r, h - 3); g.arcTo(3, h - 3, 3, r, r); g.arcTo(3, 3, r, 3, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#4a3216'; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; TEX[texto] = { t, a: w / h };
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[texto].t, depthTest: false, transparent: true })); s.scale.set(0.42 * TEX[texto].a, 0.42, 1); s.renderOrder = 10; return s;
}
function ancla(K, clave, x, z, y) {
  const g = new THREE.Group();
  const r = new THREE.Mesh(propia(new THREE.RingGeometry(0.36, 0.46, 40)), K.mat('#f2b441', { side: THREE.DoubleSide })); r.rotation.x = -Math.PI / 2; r.position.set(x, y + 0.025, z); g.add(r);
  const p = K.malla(K.cilindro(0.025, 0.025, 0.55, 6), '#d69a2a', { grosor: 0.003 }); p.position.set(x, y + 0.275, z); g.add(p);
  const l = rotulo(NOMBRES[clave]); l.position.set(x, y + 1.1, z); g.add(l);
  return g;
}
/* el bloque provisorio de una fila que todavía no existe: su huella y su alto, con un cartel */
function provisorio(K, w, d, h, nombre) {
  const g = new THREE.Group(), m = K.malla(K.caja(w, h, d), '#e9dcc4', { grosor: 0.01 }); m.position.y = h / 2; g.add(m);
  const l = rotulo(nombre + ' (provisorio)'); l.position.set(0, h + 0.4, 0); g.add(l); return g;
}
/* una arboleda de una especie: [x, z, especie, n, radio, semilla] */
function arboleda(K, x, z, especie, n, radio, sem) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + h3(sem, i) * 0.8, rr = radio * Math.sqrt((i + 0.5) / n) * (0.75 + h3(i, sem) * 0.3), s = 0.85 + h3(i, sem, 4) * 0.3;
    const t = especie === 'cipres' ? cipres(K, 1.25 * s, sem * 13 + i) : especie === 'pino' ? pino(K, 1.3 * s, sem * 7 + i) : olivo(K, 0.95 * s, sem * 5 + i);
    t.position.set(x + Math.cos(a) * rr, 0, z + Math.sin(a) * rr); out.push(t);
  }
  return out;
}

/* ---------- LA MAQUETA ---------- */
/* M: los módulos de las filas que existan ({ cupula, bottega, rio, plaza }); lo que falte se reemplaza por su bloque */
export function maqueta(K, variante = VARIANTE, { persona = null, M = {} } = {}) {
  const T = TABLEROS[variante] || TABLEROS.mapa, raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  const [bx, bz] = T.puente, rb = rioEn(T.rio, bx, bz), nx = -rb.tz, nz = rb.tx, pry = Math.atan2(nx, nz);
  T.puenteEje = [[bx - nx * 2.2, bz - nz * 2.2], [bx + nx * 2.2, bz + nz * 2.2]];
  const alt = alturaDe(T);
  g.add(suelo(K, T, alt), agua(K), losa(K, alt), juncos(K, T, alt));
  const quieto = new THREE.Group(); g.add(quieto);
  const poner = (obj, x, z, ry = 0, fundirlo = true) => { if (fundirlo) fundir(K, obj, 0.01); obj.position.set(x, 0, z); obj.rotation.y = ry; g.add(obj); return obj; };
  /* el héroe: la cúpula */
  const pieza = (f, prov) => { try { return f() || prov(); } catch (e) { console.warn('maqueta: pieza provisoria', e); return prov(); } };
  poner(pieza(() => M.cupula?.heroe(K, RECO.heroe), () => provisorio(K, 8.4, 3.8, 4.6, 'la cúpula')), T.heroe.x, T.heroe.z, T.heroe.ry);
  /* el puente (o lo del río), cruzando el Arno donde dice el tablero */
  poner(pieza(() => M.rio?.rioPieza(K, RECO.rio), () => provisorio(K, 1.6, 4.4, 0.7, 'el puente')), bx, bz, pry);
  poner(pieza(() => M.bottega?.bottega(K, RECO.bottega), () => provisorio(K, 2.2, 1.6, 2.2, 'la bottega')), T.bottega.x, T.bottega.z, T.bottega.ry);
  poner(pieza(() => M.plaza?.plaza(K, RECO.plaza), () => provisorio(K, 3.0, 2.6, 2.8, 'la plaza')), T.plaza.x, T.plaza.z, T.plaza.ry);
  /* las casas, pocas y distintas */
  T.casas.forEach(([x, z, ry, op], i) => { const c = casa(K, { semilla: i + 1, ...op }); c.position.set(x, alt(x, z), z); c.rotation.y = ry; quieto.add(c); });
  /* los olivos y los cipreses, en arboledas sobre las colinas */
  T.arboledas.forEach(([x, z, esp, n, r, sem]) => arboleda(K, x, z, esp, n, r, sem).forEach(t => { if (rioEn(T.rio, t.position.x, t.position.z).d < 0.2) return; t.position.y = alt(t.position.x, t.position.z) - 0.02; quieto.add(t); }));
  fundir(K, quieto);
  for (const [k, [x, z]] of Object.entries(T.anclas)) g.add(ancla(K, k, x, z, alt(x, z)));
  if (persona) { persona.position.set(T.persona[0], alt(...T.persona), T.persona[1]); g.add(persona); }
  raiz.userData.tablero = T;
  return raiz;
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · La composición del tablero', sub: 'el tablero entero de 16 × 16 con las piezas reales a escala, cada una en la opción recomendada (el fondo es la esquina de arriba). Los anillos ámbar son las anclas de los seis saberes: el libro del arte, la bottega, la escuela de ábaco, la perspectiva, los studia humanitatis y la Academia del Dibujo', clase: 'tablero' };
export async function opciones(K) {
  const M = {};
  for (const n of ['cupula', 'bottega', 'rio', 'plaza']) { try { M[n] = await import(`./${n}.js?v=${Date.now()}`); } catch (e) { /* todavía no existe: va el provisorio */ } }
  const NOTAS = {
    mapa: 'La más fiel a la ciudad: la cúpula, la plaza y el puente en el orden en que se recorren de norte a sur. El río al frente deja el centro entero para los saberes.',
    diagonal: 'La que mejor sirve al juego: la bottega, donde vive el gesto del retablo, queda adelante y entera a la vista, y la gente cruza el puente para ir a aprender el oficio; la cúpula y la ciudad, atrás. Ojo: el taller de Verrocchio estaba al norte del río; el Oltrarno era el barrio de muchos otros artesanos.',
    colina: 'La que más muestra el campo toscano (las terrazas y los cipreses del secreto de Careggi); el río a un costado deja el frente libre.',
  };
  return Object.keys(TABLEROS).map(v => {
    const gr = maqueta(K, v, { persona: personaFL(K, 0, 0, 0.6), M });
    const T = TABLEROS[v];
    return { g: gr, pieza: gr, nombre: T.nombre, texto: T.texto, motor: T.motor, nota: NOTAS[v], reco: v === VARIANTE };
  });
}
