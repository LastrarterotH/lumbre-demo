/* ============================================================
   yverdon/tablero · fila 5 de la hoja: EL TABLERO (docs/era17-plan.md, «El mundo»)
   Las tres composiciones del tablero de Yverdon hacia 1810 para la hoja de bocetos (juego3d/bocetos/yverdon.html): el
   tablero entero de 16 × 16 (x, z de 2 a 18; la cámara mira desde +x +z, así que el fondo es la esquina de x + z chicas)
   con las piezas REALES de las otras filas, todas a 8 m por baldosa y sin deformar: el castillo CERRADO de 1810
   (castillo.js: el patio abierto queda como recurso de cámara), el templo, el ayuntamiento y el logis del instituto de
   niñas (plaza.js), la barca de carga, la barquita, el muelle, las redes, la casilla y el juncal (lago.js), y las casas
   de Vaud, los árboles y la gente de 1810 (comun.js). El relieve del paseo (el valle del Buron o la colina de los
   castaños) y el Jura se hacen aquí, con el terreno de lago.js: el Jura es un telón en el borde del fondo, fuera de las
   16 × 16, con sus cumbres en su orden y no a escala (como en la fila 2).
   Cada composición tiene su brújula verdadera (TABLEROS[v].brujula): hacia dónde queda el norte. La plaza de verdad mide
   56 × 45 m y no cabe junto al castillo: aquí se aprieta y sus piezas miran a la cámara (cada nota dice qué se movió).
   Las anclas de los seis saberes (99-104) llevan el anillo ámbar; donde nacen las luces del material (las cosas del
   paseo 🌰: la orilla y el camino) va el rótulo verde. No entra al juego: dice dónde va cada cosa. Yverdon no tiene motor
   todavía: TABLEROS[v].motor dice qué constantes tendría que declarar su 09m (y su espejo yverdon/lugares.js).
   Las filas se cargan aparte: si una no carga, su pieza la ocupa un bloque provisorio con su huella.
   ============================================================ */
import * as THREE from 'three';
import { PAL, fundir } from '../kit.js';
import { YV, h3, pon, caja, casa, arbol, juncos as juncosC, persona, animarGente, matTablas, matMolasa, matPaves, texAgua, propia } from './comun.js';

const E0 = 2, E1 = 18, NIVEL = -0.035;
const PI = Math.PI;
const ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const G = (v, c, s) => Math.exp(-(((v - c) / s) ** 2));
const lerp = (a, b, t) => a + (b - a) * t;
const C = new THREE.Color(), C2 = new THREE.Color();
const veteado = (lista, x, z, f = 2.5) => lista[Math.abs(Math.floor(x * f + 50) * 7 + Math.floor(z * f + 50) * 13) % lista.length];
function distPoli(pts, x, z) {
  let d = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], vx = bx - ax, vz = bz - az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t));
  }
  return d;
}
function enPoligono(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
/* el río: la distancia al borde (negativa adentro), el punto del eje más cercano y la dirección */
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
function suave(pts, anchos, n = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = (pts.length - 1) * n;
  const P = c.getPoints(N).map(v => [v.x, v.z]), A = P.map((_, i) => { const f = i / N * (anchos.length - 1), k = Math.min(anchos.length - 2, Math.floor(f)); return anchos[k] + (anchos[k + 1] - anchos[k]) * (f - k); });
  return { pts: P, anchos: A };
}
const curva = (pts, n = 8) => suave(pts, pts.map(() => 0), n).pts;
/* la distancia con signo a la orilla del lago (positiva adentro) */
const cerrar = P => [...P, P[0]];
function dLago(T, x, z) { if (!T.lago) return -9; const d = distPoli(T.lagoC, x, z); return enPoligono(T.lago, x, z) ? d : -d; }
const fueraDe = (x, z, [x0, x1, z0, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

/* ---------- LAS TRES BRÚJULAS Y LO COMÚN ---------- */
const MOTOR_COMUN = 'Yverdon no tiene motor todavía: su 09m declararía CASTILLO (la huella del héroe, que no se camina, y su PUERTA: donde llegan los niños con su cosa y se arma la lección), PLAZA (el suelo libre de la gente), LOGIS (la puerta del instituto de niñas), LAGO (la orilla, con enAgua por el lado, como el mar de Alejandría), las ANCLAS de los seis saberes, los HOGARES (las casas) y las LUCES de las cosas del paseo (la orilla y el camino del paseo, en la función libre(x, y) de LUMBRE).';
/* las casas: [x, z, ry, opciones de casa()]; las arboledas: [x, z, especie, n, radio, semilla]; la gente: [x, z, giro, tipo, pose, semilla] */
export const TABLEROS = {
  /* A · COMO EN EL MAPA, DESDE EL NORESTE: el castillo como en la opción B de la fila 1; la Thièle al pie de su fachada
     este corre hacia el lago (el norte, adelante a la derecha) y cruza el tablero en diagonal; el Jura al oeste (el borde
     del fondo a la derecha); del otro lado del puente, el valle del Buron */
  mapa: {
    nombre: 'Como en el mapa: la Thièle en diagonal',
    brujula: 'el norte es +x (adelante a la derecha) y el este +z',
    castillo: { x: 5.45, z: 7.4, ry: -PI / 2, puerta: [8.25, 6.65], vista: 'la opción B de la fila 1' },
    edificios: [
      { pieza: 'templo', x: 10.1, z: 5.95, ry: 0 },
      { pieza: 'ayuntamiento', x: 12.92, z: 7.22, ry: 0, op: { lados: [] } },
      { pieza: 'logis', x: 16.02, z: 6.9, ry: 0, op: { ladoOeste: true } },
    ],
    plaza: [[8.15, 17.7, 7.25, 9.0], [8.15, 16.4, 9.0, 10.25], [8.15, 11.5, 6.15, 7.25]],
    villa: [[2, 18, 2, 10.6]],
    rio: suave([[0.5, 11.05], [5.0, 11.1], [8.5, 11.25], [11.5, 11.75], [14.0, 12.7], [16.2, 14.2], [18.5, 15.8]], [1.0, 1.0, 1.05, 1.1, 1.25, 1.6, 2.0]),
    puente: { x: 9.6, z: 11.35, largo: 2.0, ry: 0 },
    lago: [[18.6, 9.6], [16.2, 11.9], [14.6, 14.2], [13.6, 16.4], [13.2, 18.8], [20, 20], [20, 9]],
    jura: { lados: 'z', prof: 2.6, o: 0.15, perfil: x => 1.45 + 0.5 * G(x, 4.2, 1.4) + 0.42 * G(x, 9.2, 0.75) + 0.3 * G(x, 10.2, 0.5) + 0.62 * G(x, 15.6, 1.9) - 0.25 * G(x, 12.3, 0.9) },
    colinas: [{ x: 6.4, z: 14.7, rx: 6.2, rz: 1.9, H: 1.45, ang: 0.2 }, { x: 5.0, z: 18.6, rx: 7.0, rz: 1.6, H: 0.5, ang: 0.2 }],
    arroyo: { pts: curva([[0.5, 17.4], [4.0, 16.75], [8.0, 15.8], [11.4, 14.8], [13.4, 13.75]]), valle: 0.95, ancho: 0.26 },
    caminos: [curva([[8.3, 6.7], [9.2, 8.3], [9.6, 10.4]]), curva([[9.6, 12.3], [9.2, 13.3], [8.3, 14.7], [6.9, 15.9], [5.0, 16.6], [3.0, 16.9]]), curva([[11.6, 8.8], [14.6, 9.8], [16.2, 11.0]])],
    muelle: { x: 16.0, z: 11.4, ry: -0.72, largo: 1.6 },
    barcas: [{ tipo: 'carga', x: 17.0, z: 13.0, ry: -0.72, vela: 'arriada' }, { tipo: 'chica', x: 15.9, z: 16.4, ry: 2.4 }],
    redes: [[14.6, 11.95, -0.7]], casillas: [],
    casas: [
      [15.0, 10.95, 0, { W: 0.9, D: 0.7, pisos: 3, color: 'ocre', frente: 'piñon', techo: 'demicroupe', H: 0.5, afuera: ['barril'], semilla: 3 }],
      [13.15, 10.85, 0, { W: 0.78, D: 0.66, pisos: 2, color: 'blanco', cochera: true, afuera: ['lena'], semilla: 4 }],
      [12.4, 16.9, PI / 2, { W: 0.95, D: 0.72, pisos: 2, color: 'crema', cochera: true, afuera: ['carro', 'huerto'], semilla: 5 }],
      [8.4, 17.3, 0.1, { W: 0.85, D: 0.7, pisos: 2, color: 'gris', techo: 'croupe', afuera: ['lena', 'banco'], semilla: 6 }],
      [10.4, 17.4, 0.12, { W: 0.8, D: 0.64, pisos: 2, color: 'rosa', afuera: ['ropa'], volets: YV.rojo, semilla: 7 }],
      [16.95, 10.35, 0, { W: 0.7, D: 0.6, pisos: 2, color: 'amarillo', techo: 'demicroupe', frente: 'piñon', afuera: ['barril'], semilla: 8 }],
    ],
    arboledas: [[4.6, 14.1, 'castanoO', 7, 1.4, 1], [10.6, 13.6, 'castanoO', 4, 0.9, 2], [2.8, 15.0, 'haya', 3, 0.8, 3], [7.0, 17.1, 'frutal', 3, 0.8, 4]],
    arboles: [[3.8, 11.95, 'sauce', 1.15], [7.2, 11.95, 'alamo', 1.7], [11.4, 12.7, 'sauce', 1.1], [13.4, 12.95, 'alamo', 1.75], [16.0, 15.6, 'sauce', 1.15], [12.5, 16.2, 'frutal', 1.2], [2.6, 17.4, 'aliso', 1.3], [6.0, 16.6, 'aliso', 1.25], [9.6, 15.6, 'aliso', 1.3], [12.0, 14.6, 'aliso', 1.2]],
    juncal: { n: 300, x0: 12.4, x1: 18, z0: 10.2, z1: 18 },
    anclas: { castillo: [8.75, 6.75], abc: [10.4, 9.3], ninas: [16.02, 7.3], seminario: [13.25, 10.35], emilio: [14.95, 10.1], paseo: [9.0, 13.6] },
    cosas: [[4.8, 14.0, 1.0, 'castana'], [15.1, 12.25, 0.7, 'piedra']],
    gente: [
      [8.62, 6.4, PI / 2 + 0.3, 'maestro', 'ofrendar'], [9.05, 6.95, -2.3, 'nino', 'quieto', 1], [9.45, 6.6, -1.7, 'nina', 'quieto', 2], [9.3, 6.3, -1.2, 'nino', 'agachado', 3],
      [9.35, 13.15, 0.35, 'maestro', 'andar'], [9.62, 12.45, 0.1, 'nino', 'andar', 4], [9.42, 11.9, 0.1, 'nina', 'andar', 5], [9.7, 11.35, 0.05, 'nino', 'andar', 6],
      [15.55, 7.5, 0.4, 'dama', 'quieto'], [16.1, 7.85, -0.3, 'nina', 'quieto', 7], [15.75, 8.25, 0.2, 'nina', 'andar', 8],
      [12.0, 9.2, -2.2, 'visitante', 'quieto'], [5.6, 14.1, 1.2, 'nino', 'agachado', 9],
    ],
    cesta: [9.45, 7.0],
    pescador: true,
    texto: 'El castillo al fondo, con la Thièle al pie: el río cruza en diagonal hasta el lago. Frente a su puerta, la plaza con el templo, el ayuntamiento y la casa de las niñas. Del otro lado del puente, la loma de los castaños y el valle del Buron.',
    motor: ' Aquí: CASTILLO en (5,45, 7,4) girado como su opción B, la PUERTA en (8,25, 6,65), mirando a +x; THIELE por z ≈ 11-14 (ancho 1-1,6, enAgua por distancia, como el Nilo) con su PUENTE en (9,6, 11,35); LAGO adelante a la derecha (x + z > 28); PLAZA de (8,2, 6,2) a (17,7, 10,3); LOGIS en (16,0, 6,9); la LOMA y el VALLE del Buron por z > 12,5 (alturaPaso, como el puente de Kaifeng); el JURA, telón detrás del borde de z = 2.'
  },
  /* B · EL LAGO AL FRENTE, DESDE EL NOROESTE: el castillo como lo ve quien sale de la plaza (la opción A de la fila 1,
     cerrada); la Grande Tour atrás; la plaza a su derecha (el oeste) con el ayuntamiento y la casa de las niñas como en la
     villa; el lago al frente (el norte); la colina de los castaños a la derecha */
  lago: {
    nombre: 'El lago al frente, el castillo en la esquina',
    brujula: 'el norte es +z (adelante a la izquierda) y el oeste +x',
    castillo: { x: 5.2, z: 6.3, ry: PI, puerta: [7.55, 6.05], vista: 'la opción A de la fila 1, cerrada' },
    edificios: [
      { pieza: 'ayuntamiento', x: 9.72, z: 5.35, ry: 0, op: { lados: [] } },
      { pieza: 'logis', x: 12.76, z: 5.05, ry: 0, op: {} },
      { pieza: 'templo', x: 15.8, z: 5.95, ry: 0, op: {} },
    ],
    plaza: [[7.3, 17.7, 5.45, 8.0], [7.3, 15.8, 8.0, 10.4], [3.3, 7.3, 9.4, 11.0]],
    llano: [[7.3, 17.7, 5.45, 8.0]],
    villa: [[2, 18, 2, 13.4]],
    lago: [[1.0, 13.7], [5.5, 13.9], [9.5, 14.55], [13.2, 15.6], [16.0, 16.5], [19.0, 17.2], [19, 20], [1, 20]],
    jura: { lados: 'z', prof: 2.6, o: 0.15, perfil: x => 0.7 + 1.25 * ss((x - 3) / 11) + 0.5 * G(x, 15.8, 1.6) + 0.3 * G(x, 11.6, 0.8) - 0.15 * G(x, 13.6, 0.7) },
    colinas: [{ x: 18.2, z: 13.6, rx: 3.8, rz: 4.8, H: 1.2 }],
    caminos: [curva([[7.6, 9.6], [6.6, 11.2], [6.9, 13.0], [7.2, 13.9]]), curva([[14.4, 10.3], [15.4, 11.4], [16.2, 12.6], [16.6, 13.8]])],
    muelle: { x: 7.55, z: 14.75, ry: PI / 2, largo: 1.7 },
    barcas: [{ tipo: 'carga', x: 8.15, z: 15.55, ry: PI / 2 + 0.05, vela: 'izada' }, { tipo: 'chica', x: 12.0, z: 16.8, ry: 0.5 }],
    redes: [[11.1, 14.35, 0.25]], casillas: [[3.9, 13.25, 0.2]],
    casas: [
      [2.85, 10.55, PI / 2, { W: 0.86, D: 0.7, pisos: 3, color: 'crema', frente: 'piñon', techo: 'demicroupe', H: 0.5, tienda: true, afuera: ['banco'], semilla: 11 }],
      [2.85, 12.0, PI / 2, { W: 0.72, D: 0.66, pisos: 2, color: 'gris', afuera: ['barril'], volets: YV.gris2, semilla: 12 }],
      [9.9, 12.85, 0, { W: 0.95, D: 0.7, pisos: 2, color: 'blanco', cochera: true, afuera: ['lena'], semilla: 13 }],
      [13.95, 13.5, PI / 2, { W: 0.9, D: 0.7, pisos: 2, color: 'ocre', techo: 'croupe', afuera: ['huerto', 'carro'], semilla: 14 }],
      [15.3, 15.0, 0, { W: 0.8, D: 0.64, pisos: 2, color: 'rosa', afuera: ['ropa'], volets: YV.rojo, semilla: 15 }],
      [12.0, 11.9, 0.05, { W: 0.7, D: 0.62, pisos: 3, color: 'amarillo', H: 0.42, lucarnas: 1, afuera: ['barril'], semilla: 16 }],
    ],
    arboledas: [[17.3, 13.4, 'castanoO', 8, 1.6, 21], [16.9, 9.6, 'nogal', 2, 0.6, 22], [17.6, 15.6, 'frutal', 4, 0.9, 23]],
    arboles: [[5.0, 13.35, 'sauce', 1.15], [9.0, 13.95, 'alamo', 1.75], [2.6, 13.4, 'alamo', 1.7], [14.0, 15.0, 'sauce', 1.1], [13.0, 12.6, 'tilo', 1.25]],
    juncal: { n: 300, x0: 2, x1: 18, z0: 12.8, z1: 18 },
    anclas: { castillo: [8.05, 6.35], abc: [6.0, 9.75], ninas: [12.76, 5.55], seminario: [10.0, 13.55], emilio: [3.65, 10.6], paseo: [15.0, 10.8] },
    cosas: [[16.9, 12.4, 1.0, 'castana'], [5.9, 13.65, 0.75, 'piedra']],
    gente: [
      [7.95, 5.85, PI / 2 + 0.2, 'maestro', 'ofrendar'], [8.45, 6.45, -2.2, 'nino', 'quieto', 1], [8.65, 6.0, -1.6, 'nina', 'quieto', 2], [8.45, 5.6, -0.9, 'nino', 'agachado', 3],
      [15.6, 11.6, 0.65, 'maestro', 'andar'], [15.25, 11.15, 0.65, 'nino', 'andar', 4], [14.85, 10.75, 0.7, 'nina', 'andar', 5], [14.6, 10.35, 0.6, 'nino', 'andar', 6],
      [12.4, 5.85, 0.3, 'dama', 'quieto'], [12.95, 6.25, -0.4, 'nina', 'quieto', 7], [12.55, 6.6, 0.1, 'nina', 'andar', 8],
      [10.8, 8.9, -2.4, 'visitante', 'quieto'], [6.1, 13.7, 2.8, 'nino', 'agachado', 9],
    ],
    cesta: [8.7, 6.4],
    pescador: true,
    texto: 'El castillo en la esquina del fondo, entero y con sus dos puertas a la vista. A su lado, la plaza con el ayuntamiento, la casa de las niñas y el templo. Al frente, el lago con su muelle y los juncos; a la derecha, la colina de los castaños.',
    motor: ' Aquí: CASTILLO en (5,2, 6,3) girado como su opción A, con la PUERTA del oeste en (7,55, 6,05) mirando a +x (y la del norte en (5,95, 8,9), mirando a +z); PLAZA de (7,3, 5,5) a (17,7, 10,4); LOGIS en (12,75, 5,05); LAGO por z > 14 (enAgua por el lado, como el mar de Alejandría) con el MUELLE en (7,55, 14,75); la COLINA en (18,2, 13,6), de 1,2 (alturaPaso); el JURA, telón detrás del borde de z = 2.'
  },
  /* C · LA COLINA HACIA EL JURA, DESDE EL SURESTE: el castillo como en la opción C de la fila 1 (la Grande Tour a la
     derecha), con el lago y el Jura detrás, como se ven desde el sur; la plaza delante de la puerta sur, con el templo
     mirando al este, como en la villa; detrás del templo, la colina de los castaños sube hacia el Jura; la Thièle por el
     borde derecho */
  colina: {
    nombre: 'La colina hacia el Jura, el lago detrás',
    brujula: 'el norte es -z (al fondo a la derecha) y el este +x',
    castillo: { x: 9.0, z: 5.25, ry: 0, puerta: [8.62, 7.9], vista: 'la opción C de la fila 1' },
    edificios: [
      { pieza: 'templo', x: 6.15, z: 10.35, ry: PI / 2, op: { flancoSur: true } },
      { pieza: 'ayuntamiento', x: 6.3, z: 13.25, ry: PI / 2, op: { lados: [] } },
      { pieza: 'logis', x: 6.1, z: 16.3, ry: PI / 2, op: {} },
    ],
    plaza: [[6.5, 15.3, 9.0, 14.2], [7.9, 10.2, 7.85, 9.0]],
    llano: [[6.3, 12.1, 2.1, 8.8], [6.3, 15.3, 7.8, 14.4]],
    villa: [[5.6, 16, 2.0, 18]],
    rio: suave([[16.6, 18.8], [16.5, 14.0], [16.3, 10.0], [16.3, 7.4], [16.7, 5.2]], [1.0, 1.0, 1.05, 1.15, 1.5]),
    puente: { x: 16.45, z: 14.9, largo: 1.9, ry: PI / 2 },
    lago: [[5.0, 0.4], [6.0, 1.85], [9.0, 1.8], [12.5, 2.15], [15.0, 3.0], [16.4, 4.2], [17.2, 5.4], [19, 6.6], [19, 0.6], [10, 0.45]],
    jura: { lados: 'xz', prof: 3.0, o: 1.5, perfil: (x, z) => {
      const ox = 1.45 + 0.6 * G(z, 14.2, 2.2) + 0.4 * G(z, 8.6, 0.9) + 0.25 * G(z, 7.6, 0.5) + 0.55 * G(z, 2.6, 1.8) - 0.2 * G(z, 11.2, 1.1);   // detrás del borde izquierdo: el Suchet, las Aiguilles de Baulmes y el Chasseron
      const oz = (1.85 - 1.0 * ss((x - 2) / 14)) + 0.25 * G(x, 5.0, 1.5);                                                                   // detrás del lago: el Jura de la orilla norte, que baja hacia el noreste
      return { ox, oz };
    } },
    colinas: [{ x: 2.4, z: 4.6, rx: 4.0, rz: 4.8, H: 1.4 }],
    caminos: [curva([[7.1, 9.5], [6.35, 8.4], [5.6, 7.35], [4.6, 6.3], [3.6, 5.0], [2.7, 3.6]]), curva([[13.6, 14.2], [14.6, 14.9], [15.6, 14.95]])],
    muelle: { x: 14.4, z: 2.55, ry: PI / 2, largo: 1.6 },
    barcas: [{ tipo: 'carga', x: 15.05, z: 1.75, ry: PI / 2 + 0.06, vela: 'izada' }, { tipo: 'chica', x: 12.6, z: 0.9, ry: -0.4 }],
    redes: [[13.0, 3.35, 0.2]], casillas: [[17.5, 7.9, -0.2]],
    casas: [
      [10.6, 15.6, 0, { W: 0.9, D: 0.7, pisos: 3, color: 'crema', frente: 'piñon', techo: 'demicroupe', H: 0.5, tienda: true, afuera: ['banco'], semilla: 31 }],
      [12.3, 15.2, 0, { W: 0.78, D: 0.66, pisos: 2, color: 'gris', afuera: ['barril'], volets: YV.gris2, semilla: 32 }],
      [14.2, 16.8, PI / 2, { W: 0.95, D: 0.7, pisos: 2, color: 'ocre', cochera: true, afuera: ['lena', 'carro'], semilla: 33 }],
      [9.0, 17.0, 0, { W: 0.85, D: 0.68, pisos: 2, color: 'rosa', afuera: ['ropa'], volets: YV.rojo, semilla: 34 }],
      [15.25, 17.45, 0, { W: 0.66, D: 0.58, pisos: 2, color: 'blanco', techo: 'croupe', afuera: ['huerto'], semilla: 35 }],
      [17.6, 10.7, 0, { W: 0.62, D: 0.6, pisos: 2, color: 'salmon', afuera: ['lena'], semilla: 37 }],
    ],
    arboledas: [[3.1, 4.4, 'castanoO', 10, 1.8, 31], [4.6, 2.7, 'nogal', 2, 0.6, 32], [2.5, 2.4, 'haya', 3, 0.8, 33]],
    arboles: [[15.6, 12.4, 'alamo', 1.75], [15.6, 10.4, 'sauce', 1.1], [17.6, 12.6, 'aliso', 1.25], [13.2, 17.3, 'frutal', 1.2], [11.4, 17.4, 'frutal', 1.15], [12.6, 3.9, 'sauce', 1.15], [17.5, 15.9, 'alamo', 1.7], [5.2, 8.4, 'alamo', 1.7]],
    juncal: { n: 300, x0: 11, x1: 18, z0: 2, z1: 7.2 },
    anclas: { castillo: [8.62, 8.5], abc: [10.2, 11.6], ninas: [6.55, 16.3], seminario: [10.6, 16.25], emilio: [12.3, 15.85], paseo: [5.55, 7.3] },
    cosas: [[3.7, 5.4, 1.0, 'castana'], [13.4, 2.95, 0.5, 'piedra']],
    gente: [
      [8.4, 8.3, 0.2, 'maestro', 'ofrendar'], [8.95, 8.85, -2.6, 'nino', 'quieto', 1], [8.35, 9.05, 3.0, 'nina', 'quieto', 2], [9.2, 8.35, -2.0, 'nino', 'agachado', 3],
      [4.65, 6.4, -2.36, 'maestro', 'andar'], [5.05, 6.85, -2.36, 'nino', 'andar', 4], [5.45, 7.25, -2.4, 'nina', 'andar', 5], [5.85, 7.7, -2.3, 'nino', 'andar', 6],
      [6.95, 16.0, 1.8, 'dama', 'quieto'], [7.4, 16.5, 2.2, 'nina', 'quieto', 7], [7.6, 15.75, 1.6, 'nina', 'andar', 8],
      [11.0, 12.6, 2.6, 'visitante', 'quieto'], [13.55, 3.3, 2.4, 'nino', 'agachado', 9],
    ],
    cesta: [9.1, 8.8],
    pescador: true,
    texto: 'El castillo al fondo, con el lago y el Jura detrás, como se ven desde el sur. Delante de su puerta, la plaza; a la izquierda, el templo, el ayuntamiento y la casa de las niñas. Detrás del templo, la colina de los castaños sube hacia el Jura: por ahí sale el paseo.',
    motor: ' Aquí: CASTILLO en (9,0, 5,25) girado como su opción C, la PUERTA del sur en (8,6, 7,9), mirando a +z; PLAZA de (6,5, 7,9) a (15,3, 14,2); LOGIS en (6,1, 16,3), mirando a +x; la COLINA en la esquina del fondo a la izquierda, de 1,4 (alturaPaso), con el camino del paseo; LAGO detrás del castillo y en la esquina derecha, con el MUELLE en (14,4, 2,55); THIELE por x ≈ 16,4 con su PUENTE en (16,45, 14,9), que lleva afuera del tablero; el JURA, telón detrás de los dos bordes del fondo.'
  },
};
export const VARIANTE = 'lago';

/* ---------- el terreno ---------- */
function colinaEn(T, x, z) {
  let h = 0;
  for (const c of T.colinas || []) {
    const a = c.ang || 0, dx = x - c.x, dz = z - c.z, u = dx * Math.cos(a) - dz * Math.sin(a), v = dx * Math.sin(a) + dz * Math.cos(a);   // girada en `ang`
    const d = Math.hypot(u / c.rx, v / c.rz); h = Math.max(h, c.H * ss(1 - d) * (0.92 + 0.08 * Math.sin(x * 2.1 + z * 1.3)));
  }
  if (T.arroyo) { const d = distPoli(T.arroyo.pts, x, z); h *= 0.12 + 0.88 * ss(d / T.arroyo.valle); }
  return h;
}
/* el Jura, detrás de los bordes del fondo: sube desde el borde del tablero y se azula */
export function juraEn(T, x, z) {
  const J = T.jura; if (!J || (x >= E0 && z >= E0)) return { h: 0, v: 0 };
  let h = 0, v = 0;
  const per = typeof J.perfil === 'function' && J.perfil.length === 2 ? J.perfil(x, z) : null;
  if (J.lados.includes('z') && z < E0) { const vz = E0 - z, P = per ? per.oz : J.perfil(x), o = J.o ?? 0.15; const hz = P * ss((vz - o) / 1.5); if (hz > h) { h = hz; v = vz; } }
  if (J.lados.includes('x') && x < E0) { const vx = E0 - x, P = per ? per.ox : J.perfil(z); const hx = P * ss((vx - 0.15) / 1.5); if (hx > h) { h = hx; v = vx; } }
  h *= 1 + 0.05 * Math.sin(x * 3.1 + z * 2.3);
  return { h, v };
}
export function alturaDe(T) {
  if (T.lago && !T.lagoC) T.lagoC = cerrar(T.lago);
  return (x, z) => {
    let h = colinaEn(T, x, z);
    const J = juraEn(T, x, z); h = Math.max(h, J.h);
    for (const r of T.llano || []) h *= ss(fueraDe(x, z, r) / 0.9);
    if (T.arroyo) { const d = distPoli(T.arroyo.pts, x, z); if (d < T.arroyo.ancho) h = Math.min(h, NIVEL - 0.03 - 0.03 * ss(1 - d / T.arroyo.ancho)); }
    if (T.rio) {
      const d = rioEn(T.rio, x, z).d;
      if (d < 0) h = Math.min(h, NIVEL - 0.03 - 0.18 * ss(-d / 0.45));
      else if (d < 0.3) h = Math.min(h, lerp(NIVEL + 0.012, h, ss(d / 0.3)));
    }
    if (T.lago) {
      const d = dLago(T, x, z);
      if (d > 0) h = Math.min(h, NIVEL - 0.02 - 0.2 * ss(d / 1.4));
      else if (d > -0.42) h = Math.min(h, lerp(NIVEL + 0.01, h, ss(-d / 0.42)));
    }
    return h;
  };
}
const PRADO = ['#b9d289', '#bfd690', '#b3cd83', '#c3d994', '#b6cf86'], TIERRA = ['#ebdfbe', '#e6d8b2', '#efe5c8', '#e1d2a8', '#e9dcb8'];
const PLAYA = ['#e6dfcc', '#ddd4bd', '#e9e2d0', '#d6cdb5'], CAMINO = ['#e3d3a6', '#dccb9b', '#e6d8b0'];
function tonoDe(T, L) {
  return (x, z, h, pend) => {
    const J = juraEn(T, x, z);
    if (J.h > 0.06 && J.h >= h - 0.005 && h > NIVEL) return L.tonoJura(h, pend, ss(J.v / 2.4), x, z, { hBosque: 0.32, hPasto: 1.35 });
    if (h < NIVEL - 0.004) return L.tonoFondo(h);
    if (T.lago && dLago(T, x, z) > -0.42) return C.set(veteado(PLAYA, x, z, 5));
    if (T.rio && rioEn(T.rio, x, z).d < 0.22) return C.set(veteado(['#d9d3b8', '#d2ccae', '#ddd8c0'], x, z, 5));
    if (T.arroyo && distPoli(T.arroyo.pts, x, z) < T.arroyo.ancho + 0.12) return C.set(veteado(['#cfd0a8', '#c6c99c'], x, z, 5));
    if (T.arroyo && pend > 0.3 && distPoli(T.arroyo.pts, x, z) < T.arroyo.valle) { const b = Math.floor(h * 11 + Math.sin(x * 2) * 0.5) % 3; return C.set(['#b8bb9c', '#9fa489', '#c9c9ab'][(b + 3) % 3]); }   // el barranco de molasa en capas
    for (const p of T.caminos || []) if (distPoli(p, x, z) < 0.16) return C.set(veteado(CAMINO, x, z, 5));
    const hc = colinaEn(T, x, z);
    for (const [ax, az, , n, r] of T.arboledas || []) if (Math.hypot(x - ax, z - az) < r * 1.05 && hc > 0.05) return C.set(veteado(['#9dbb72', '#a6c27b', '#93b46a'], x, z, 3));
    if (hc > 0.04) return C.set(veteado(['#a9c47c', '#b2cb85', '#a1bf74', '#b8cf8c'], x, z, 2.5)).lerp(C2.set('#9cbd6e'), Math.min(1, hc / 1.2) * 0.4);
    if ((T.villa || []).some(r => fueraDe(x, z, r) === 0)) return C.set(veteado(TIERRA, x, z, 2));
    return C.set(veteado(PRADO, x, z, 2));
  };
}
/* el suelo: una malla de alturas en todo el dominio (el tablero y la franja del Jura), pintada cara por cara */
function suelo(K, D, alt, tono) {
  const RES = 4, s = 1 / RES, nx = Math.round((E1 - D.x0) * RES), nz = Math.round((E1 - D.z0) * RES);
  const H = new Float32Array((nx + 1) * (nz + 1));
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) H[i * (nz + 1) + j] = alt(D.x0 + i * s, D.z0 + j * s);
  const pos = [], col = [], c = new THREE.Color();
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const x0 = D.x0 + i * s, z0 = D.z0 + j * s, x1 = x0 + s, z1 = z0 + s;
    const a = H[i * (nz + 1) + j], b = H[i * (nz + 1) + j + 1], e = H[(i + 1) * (nz + 1) + j], f = H[(i + 1) * (nz + 1) + j + 1];
    const gx = ((e + f) - (a + b)) / (2 * s), gz = ((b + f) - (a + e)) / (2 * s), pend = 1 - 1 / Math.sqrt(1 + gx * gx + gz * gz);
    c.copy(tono(x0 + s / 2, z0 + s / 2, (a + b + e + f) / 4, pend));
    const q = [[x0, a, z0], [x0, b, z1], [x1, e, z0], [x1, e, z0], [x0, b, z1], [x1, f, z1]];
    for (const p of q) { pos.push(...p); col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  return K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false });
}
function aguaPlano(K, D) {
  const w = E1 - D.x0, d = E1 - D.z0, t = texAgua().clone(); t.needsUpdate = true; t.repeat.set(Math.round(w / 1.6), Math.round(d / 1.6));
  const m = new THREE.Mesh(propia(new THREE.PlaneGeometry(w, d)), K.matMapa(t, { transparent: true, opacity: 0.74, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set(D.x0 + w / 2, NIVEL, D.z0 + d / 2); m.receiveShadow = true; m.renderOrder = 2; return m;
}
/* la losa del diorama: el corte en los dos bordes que ve la cámara (con el agua azul donde la corta) y la base */
function losa(K, D, alt) {
  const g = new THREE.Group();
  const pared = (fijo, eje, u0) => {
    const pos = [], col = [], c = new THREE.Color(), paso = 0.125;
    const quad = (p0, p1, p2, p3, color) => { c.set(color); for (const p of [p0, p1, p2, p0, p2, p3]) { pos.push(...p); col.push(c.r, c.g, c.b); } };
    for (let u = u0; u < E1 - 1e-6; u += paso) {
      const u1 = u + paso, P = (uu, y) => eje === 'x' ? [fijo, y, uu] : [uu, y, fijo];
      const xa = eje === 'x' ? fijo : u, za = eje === 'x' ? u : fijo, xb = eje === 'x' ? fijo : u1, zb = eje === 'x' ? u1 : fijo;
      const h0 = alt(xa, za), h1 = alt(xb, zb);
      if (h0 < NIVEL || h1 < NIVEL) quad(P(u, NIVEL), P(u1, NIVEL), P(u1, Math.min(NIVEL, h1)), P(u, Math.min(NIVEL, h0)), YV.aguaD);
      quad(P(u, h0), P(u1, h1), P(u1, Math.min(h1, -0.12)), P(u, Math.min(h0, -0.12)), h0 < NIVEL ? '#8f8a66' : h0 > 0.05 ? '#a9b578' : '#d9c296');
      quad(P(u, Math.min(h0, -0.12)), P(u1, Math.min(h1, -0.12)), P(u1, -0.52), P(u, -0.52), PAL.corte1);
      quad(P(u, -0.52), P(u1, -0.52), P(u1, -1.0), P(u, -1.0), PAL.corte2);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    return new THREE.Mesh(propia(geo), K.mat('#ffffff', { vertexColors: true, side: THREE.DoubleSide }));
  };
  g.add(pared(E1, 'x', D.z0), pared(E1, 'z', D.x0));
  const w = E1 - D.x0, d = E1 - D.z0, b = K.malla(K.caja(w, 0.5, d), PAL.corte2, { grosor: 0.03, sombra: false, recibe: false }); b.position.set(D.x0 + w / 2, -0.76, D.z0 + d / 2); g.add(b);
  return g;
}

/* ---------- los rótulos: las anclas (ámbar) y las cosas del paseo (verde) ---------- */
const NOMBRES = { emilio: 'el Emilio', castillo: 'el castillo: la lección', paseo: 'el paseo', abc: 'el ABC de la intuición', ninas: 'el instituto de niñas', seminario: 'el seminario de maestros' };
const TEX = {};
function rotulo(texto, { borde = '#d69a2a', fondo = 'rgba(255,250,238,.94)', tinta = '#4a3216' } = {}) {
  const k = texto + borde;
  if (!TEX[k]) {
    const fuente = '700 30px "Avenir Next", "Nunito", sans-serif', med = document.createElement('canvas').getContext('2d'); med.font = fuente;
    const w = Math.ceil(med.measureText(texto).width + 44), h = 60, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    g.fillStyle = fondo; g.strokeStyle = borde; g.lineWidth = 5;
    const r = 24; g.beginPath(); g.moveTo(r, 3); g.lineTo(w - r, 3); g.arcTo(w - 3, 3, w - 3, r, r); g.arcTo(w - 3, h - 3, w - r, h - 3, r); g.lineTo(r, h - 3); g.arcTo(3, h - 3, 3, r, r); g.arcTo(3, 3, r, 3, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = tinta; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; TEX[k] = { t, a: w / h };
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX[k].t, depthTest: false, transparent: true })); s.scale.set(0.42 * TEX[k].a, 0.42, 1); s.renderOrder = 10; return s;
}
function ancla(K, clave, x, z, y) {
  const g = new THREE.Group();
  const r = new THREE.Mesh(propia(new THREE.RingGeometry(0.36, 0.46, 40)), K.mat('#f2b441', { side: THREE.DoubleSide })); r.rotation.x = -PI / 2; r.position.set(x, y + 0.03, z); g.add(r);
  const p = K.malla(K.cilindro(0.025, 0.025, 0.55, 6), '#d69a2a', { grosor: 0.003 }); p.position.set(x, y + 0.275, z); g.add(p);
  const l = rotulo(NOMBRES[clave]); l.position.set(x, y + 1.1, z); g.add(l);
  return g;
}
/* las cosas del paseo tiradas en el suelo (castañas con su erizo y hojas, o piedras, plumas y caracoles de la orilla) y
   su rótulo: ahí nacen las luces del material */
function cosasDelPaseo(K, x, z, r, tipo, alt, sem) {
  const g = new THREE.Group(), m = new THREE.Object3D();
  const T = tipo === 'castana' ? [[K.esfera(0.03, 0.4), '#7d9a3c'], [K.esfera(0.028, 0.4), '#6d5230'], [K.cilindro(0.045, 0.045, 0.006, 6), '#d9a441']]
    : [[K.esfera(0.04, 0.4), '#c9c4b6'], [K.esfera(0.035, 0.4), '#b3ad9f'], [K.toro(0.02, 0.011, PI * 2, 0.5), '#c99b5a'], [K.caja(0.1, 0.004, 0.02), '#f1ede2']];
  T.forEach(([geo, c], t) => {
    const n = 9, im = K.instancias(geo, c, n, { sinTinta: true, sombra: false });
    for (let i = 0; i < n; i++) { const a = h3(sem, i, t) * PI * 2, rr = r * Math.sqrt(h3(i, sem, t + 3)); let px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; if (alt(px, pz) < NIVEL + 0.004) { px = x + (px - x) * 0.3; pz = z + (pz - z) * 0.3; } m.position.set(px, Math.max(alt(px, pz), NIVEL) + 0.015, pz); m.rotation.set(0, h3(i, t) * 6, 0); m.scale.set(1, geo.type === 'SphereGeometry' && tipo !== 'castana' ? 0.6 : 1, 1); m.updateMatrix(); im.setMatrixAt(i, m.matrix); }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  const l = rotulo(tipo === 'castana' ? 'las cosas del paseo: castañas' : 'las cosas del paseo: la orilla', { borde: '#5f9a4e', tinta: '#2f4a26' }); l.position.set(x, alt(x, z) + 0.75, z); g.add(l);
  return g;
}

/* ---------- las piezas que no son de otra fila ---------- */
/* el puente de madera sobre pilas de molasa, a lo largo de z (sobre la Thièle) */
function puente(K, largo, ancho = 0.62) {
  const g = new THREE.Group(), y = 0.09;
  pon(g, K.malla(K.caja(ancho, 0.035, largo), matTablas(K, ancho, largo), { grosor: 0.003 }), 0, y, 0);
  [-1, 1].forEach(s => { pon(g, caja(K, 0.024, 0.024, largo, YV.maderaD, { grosor: 0.0015 }), s * (ancho / 2 - 0.012), y + 0.15, 0); for (let i = 0; i <= 6; i++) pon(g, caja(K, 0.022, 0.15, 0.022, YV.maderaD, { grosor: 0.001 }), s * (ancho / 2 - 0.012), y + 0.075, -largo / 2 + largo * i / 6); });
  [-0.22, 0.22].forEach(f => pon(g, K.malla(K.caja(ancho + 0.1, 0.3, 0.2), matMolasa(K, ancho, 0.3), { grosor: 0.003 }), 0, -0.08, f * largo));
  [-1, 1].forEach(s => pon(g, K.malla(K.caja(ancho + 0.12, 0.08, 0.3), matMolasa(K, ancho, 0.08), { grosor: 0.002 }), 0, 0.02, s * (largo / 2 - 0.1)));   // los estribos
  return g;
}
/* el bloque provisorio de una fila que no cargó: su huella y su alto, con un cartel */
function provisorio(K, w, d, h, nombre) {
  const g = new THREE.Group(), m = K.malla(K.caja(w, h, d), '#e9dcc4', { grosor: 0.01 }); m.position.set(0, h / 2, -d / 2); g.add(m);
  const l = rotulo(nombre + ' (provisorio)'); l.position.set(0, h + 0.4, -d / 2); g.add(l); return g;
}
const HUELLA = { templo: [2.7, 3.9, 2.8], ayuntamiento: [2.8, 3.2, 2.1], logis: [3.2, 1.8, 2.0] };
/* una arboleda de una especie: [x, z, especie, n, radio, semilla] */
function arboleda(L, K, x, z, especie, n, radio, sem) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + h3(sem, i) * 0.8, rr = radio * Math.sqrt((i + 0.5) / n) * (0.75 + h3(i, sem) * 0.3), s = 1.25 + h3(i, sem, 4) * 0.4;
    const t = L ? L.arbolL(K, especie, s, sem * 13 + i, { otono: especie === 'castanoO' ? 0.35 : 0 }) : arbol(K, especie === 'castanoO' ? 'castano' : especie, s, sem * 13 + i);
    t.position.set(x + Math.cos(a) * rr, 0, z + Math.sin(a) * rr); out.push(t);
  }
  return out;
}

/* ---------- LA MAQUETA ---------- */
/* M: los módulos de las filas que cargaron ({ castillo, plaza, lago }); lo que falte se reemplaza por su bloque */
export function maqueta(K, variante = VARIANTE, { M = {} } = {}) {
  const T = TABLEROS[variante] || TABLEROS.lago, L = M.lago || null, raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g); g.position.set(-10, 0, -10);
  if (T.lago && !T.lagoC) T.lagoC = cerrar(T.lago);
  const J = T.jura, D = { x0: J && J.lados.includes('x') ? E0 - J.prof : E0, z0: J && J.lados.includes('z') ? E0 - J.prof : E0 };
  const alt = alturaDe(T);
  const tono = L ? tonoDe(T, L) : tonoDe(T, { tonoJura: () => C.set(YV.jura), tonoFondo: () => C.set(YV.aguaD) });
  g.add(suelo(K, D, alt, tono), aguaPlano(K, D), losa(K, D, alt));
  const quieto = new THREE.Group(), vivo = new THREE.Group(), gente = new THREE.Group(); g.add(quieto, vivo, gente);
  const pieza = (f, prov) => { try { return f() || prov(); } catch (e) { console.warn('tablero: pieza provisoria', e); return prov(); } };
  const poner = (obj, x, z, ry = 0, y = 0) => { fundir(K, obj, 0.012); obj.position.set(x, y, z); obj.rotation.y = ry; g.add(obj); return obj; };
  /* el héroe: el castillo cerrado de 1810, girado como dice el tablero */
  const Ca = T.castillo;
  const heroe = poner(pieza(() => M.castillo?.castillo(K), () => provisorio(K, 5.5, 6.4, 5.0, 'el castillo')), Ca.x, Ca.z, Ca.ry);
  heroe.userData.nombre = 'castillo';
  /* la plaza: el templo, el ayuntamiento y el logis, cada uno entero y a su escala */
  for (const E of T.edificios) {
    const f = { templo: () => M.plaza?.templo(K, E.op || {}), ayuntamiento: () => M.plaza?.ayuntamiento(K, E.op || {}), logis: () => M.plaza?.logis(K, E.op || {}) }[E.pieza];
    const o = poner(pieza(f, () => provisorio(K, ...HUELLA[E.pieza], E.pieza)), E.x, E.z, E.ry); o.userData.nombre = E.pieza;
  }
  /* el empedrado de la plaza (una losa fina sobre el suelo) */
  for (const [x0, x1, z0, z1] of T.plaza) { const w = x1 - x0, d = z1 - z0, p = K.malla(K.caja(w, 0.008, d), matPaves(K, w, d), { sinTinta: true, sombra: false }); p.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); quieto.add(p); }
  /* el puente sobre la Thièle */
  if (T.puente) { const P = T.puente, p = puente(K, P.largo); p.position.set(P.x, 0, P.z); p.rotation.y = P.ry; quieto.add(p); }
  /* el lago: el juncal, el muelle, las barcas, las redes y la casilla */
  const lejosDe = (x, z) => [T.muelle && Math.hypot(x - T.muelle.x, z - T.muelle.z) < 1.2, ...(T.caminos || []).map(p => distPoli(p, x, z) < 0.35), T.puente && Math.hypot(x - T.puente.x, z - T.puente.z) < 1.4].some(Boolean);
  if (L) {
    const Jn = T.juncal; quieto.add(L.juncal(K, alt, { n: Jn.n, hmin: -0.13, hmax: 0.02, x0: Jn.x0, x1: Jn.x1, z0: Jn.z0, z1: Jn.z1, altura: 0.26, semilla: variante.length + 3, mata: 6, dentro: (x, z) => x > E0 && z > E0 && x < E1 && z < E1 && !lejosDe(x, z) }));
    if (T.rio) quieto.add(L.juncal(K, alt, { n: 90, hmin: -0.1, hmax: 0.02, x0: E0, x1: E1, z0: E0, z1: E1, altura: 0.22, semilla: 7, mata: 4, dentro: (x, z) => rioEn(T.rio, x, z).d > -0.2 && !lejosDe(x, z) && dLago(T, x, z) < -0.5 && fueraDe(x, z, [Ca.x - 3.6, Ca.x + 3.6, Ca.z - 3.6, Ca.z + 3.6]) > 0 }));
    if (T.muelle) { const m = L.embarcadero(K, T.muelle.largo, 0.42); m.position.set(T.muelle.x, 0, T.muelle.z); m.rotation.y = T.muelle.ry; quieto.add(m); }
    for (const [x, z, ry] of T.redes || []) { const r = L.redes(K, 1.0); r.position.set(x, alt(x, z), z); r.rotation.y = ry; quieto.add(r); }
    for (const [x, z, ry] of T.casillas || []) { const c = L.casilla(K); c.position.set(x, alt(x, z), z); c.rotation.y = ry; quieto.add(c); }
    for (const B of T.barcas || []) {
      const b = B.tipo === 'carga' ? L.barcaCarga(K, { vela: B.vela, toneles: 6, L: 2.3, B: 0.55 }) : L.barquita(K, { redes: true });
      b.position.set(B.x, NIVEL + 0.02, B.z); b.rotation.y = B.ry; vivo.add(b); b.updateMatrix();
      const abordo = (op, x, y, z, r) => { const p = persona(K, 0, 0, 0, op); p.position.set(x, y, z).applyMatrix4(b.matrix); p.rotation.y = B.ry + r; gente.add(p); };   // en el marco del tablero (vivo y gente no se mueven)
      if (B.tipo === 'carga') abordo({ tipo: 'campesino', pose: 'quieto' }, -0.55, 0.05, 0.05, 1.2);
      else if (T.pescador) abordo({ tipo: 'campesino', pose: 'pescarSentado', e: { asiento: 0.06 } }, 0.05, 0.03, 0, -PI / 2);
    }
  } else quieto.add(juncosC(K, 3, 0.4));
  /* las casas de Vaud, pocas y distintas, con algo afuera */
  T.casas.forEach(([x, z, ry, op], i) => {
    const c = casa(K, { semilla: i + 1, ...op }), r = Math.max(op.W ?? 0.8, op.D ?? 0.66) / 2;
    const y = Math.min(...[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(([a, b]) => alt(x + a * r, z + b * r)));   // en una loma, se asienta en su esquina más baja
    c.position.set(x, Math.max(0, y), z); c.rotation.y = ry; quieto.add(c);
  });
  /* los árboles: las arboledas del paseo y los sueltos de la orilla */
  const sembrarArbol = (t, x, z) => { if (alt(x, z) < NIVEL + 0.02 || (T.rio && rioEn(T.rio, x, z).d < 0.15)) return; t.position.set(x, alt(x, z) - 0.02, z); quieto.add(t); };
  (T.arboledas || []).forEach(([x, z, esp, n, r, sem]) => arboleda(L, K, x, z, esp, n, r, sem).forEach(t => sembrarArbol(t, t.position.x, t.position.z)));
  (T.arboles || []).forEach(([x, z, esp, s], i) => sembrarArbol(L ? L.arbolL(K, esp, s, 40 + i) : arbol(K, esp, s, 40 + i), x, z));
  fundir(K, quieto, 0.012);
  /* el Jura: los bosques de sus laderas, azulados */
  if (L && J) {
    const pts = []; for (let k = 0; pts.length < 260 && k < 9000; k++) {
      const x = D.x0 + (E1 - D.x0) * h3(k, 3, 7), z = D.z0 + (E1 - D.z0) * h3(7, k, 3); if (x >= E0 && z >= E0) continue;
      const j = juraEn(T, x, z), h = alt(x, z); if (j.h > 0.4 && j.h < 1.55 && h > 0.3) pts.push([x, h, z, 0.8 + h3(k, 5) * 0.5]);
    }
    quieto.add(L.bosqueLejano(K, pts));
  }
  /* las anclas de los seis saberes y las cosas del paseo */
  for (const [k, [x, z]] of Object.entries(T.anclas)) g.add(ancla(K, k, x, z, Math.max(0, alt(x, z))));
  (T.cosas || []).forEach(([x, z, r, tipo], i) => g.add(cosasDelPaseo(K, x, z, r, tipo, alt, i + 5)));
  /* la gente de 1810: la lección en la puerta, el paseo que sale, las niñas con Rosette Kasthofer, un visitante */
  const sobrePuente = (x, z) => { const P = T.puente; if (!P) return false; const [u, v] = P.ry ? [z - P.z, x - P.x] : [x - P.x, z - P.z]; return Math.abs(u) < 0.3 && Math.abs(v) < P.largo / 2; };
  T.gente.forEach(([x, z, rot, tipo, pose, sem = 0]) => { const p = persona(K, x, z, rot, { tipo, pose, semilla: sem }); p.position.y = sobrePuente(x, z) ? 0.125 : Math.max(0, alt(x, z)); gente.add(p); });
  if (L && T.cesta) { const c = L.cesta(K, { carga: ['#7a4a2a', '#8a5a32', '#9aa3a6', '#d9a441'] }); c.position.set(T.cesta[0], 0, T.cesta[1]); gente.add(c); }
  raiz.userData.tablero = T; raiz.userData.gente = gente;
  return raiz;
}

/* ---------- la fila de la hoja ---------- */
export const FILA = { titulo: '5 · El tablero', sub: 'el tablero entero de 16 × 16 con las piezas reales a 8 m por baldosa (el castillo cerrado de 1810; el fondo es la esquina de arriba). Los anillos ámbar son las anclas de los seis saberes; los rótulos verdes, donde nacen las cosas del paseo', clase: 'tablero' };
export async function opciones(K) {
  const M = {};
  for (const n of ['castillo', 'plaza', 'lago']) { try { M[n] = await import(`./${n}.js?v=${Date.now()}`); } catch (e) { /* no cargó: va el provisorio */ } }
  const NOTAS = {
    mapa: 'La más fiel al mapa: el norte, la Thièle, el lago, el Jura y el Buron están donde están, y el templo mira al este. Lo movido: la plaza (al oeste del castillo, que desde aquí queda detrás) pasa frente a la puerta norte, y el ayuntamiento y la casa de las niñas miran al este y no al norte. Los niños cruzan el puente para salir de paseo.',
    lago: 'La que mejor sirve al juego: el castillo domina desde la esquina, con la Grande Tour atrás; su puerta del oeste da a la plaza más grande, y el ayuntamiento y la casa de las niñas miran al norte, como en la villa. La orilla y la colina, donde nacen las cosas del paseo, quedan adelante y a la vista. Lo movido: el templo mira al norte y no al este, y el Jura va al fondo (en el mapa queda a la derecha). El castillo va cerrado, como en las tres: desde la cámara el patio no se ve, y abrirlo (la opción A de la fila 1) serviría solo al tocarlo.',
    colina: 'La que más muestra el paisaje: el lago y el Jura detrás del castillo, como se ven desde el sur, y el templo mira al este, como en la villa; el paseo sube hacia el Jura, como las excursiones que cuenta De Guimps. Lo movido: la plaza (al oeste del castillo) pasa delante de la puerta sur, y el ayuntamiento y la casa de las niñas miran al este y no al norte.',
  };
  return Object.keys(TABLEROS).map(v => {
    const gr = maqueta(K, v, { M });
    const T = TABLEROS[v], gente = gr.userData.gente;
    return { g: gr, pieza: gr, nombre: T.nombre, texto: T.texto, motor: MOTOR_COMUN + ' Brújula: ' + T.brujula + '.' + T.motor, nota: NOTAS[v], reco: v === VARIANTE, anim: (t, dt) => animarGente(gente, t, dt) };
  });
}
