/* ============================================================
   florencia/lugares
   La geometría de Florencia que el 3D necesita sin depender del motor cargado (el laboratorio de etapas, juego3d/qa.html,
   arma las piezas sin el motor). Es el ESPEJO de juego/src/09l-florencia.js: si se mueve algo aquí, se mueve allá
   (epoca16.js avisa en la consola si no coinciden).
   La composición es la maqueta B de la hoja (juego3d/bocetos/florencia.html, ABABB, 2026-10-20): el Arno cruza el tablero
   en diagonal y el Ponte Vecchio lo salta a la derecha; atrás, la ciudad, con el Duomo, el campanile y el Baptisterio por el
   borde izquierdo y Orsanmichele en el centro; adelante, el Oltrarno de los artesanos, con la bottega en su patio y las
   colinas del borde derecho. 1 = una baldosa; x, y del motor = x, z del mundo. El norte queda atrás (−z): la ciudad al norte
   del río, el Oltrarno al sur, como en Florencia.
   ============================================================ */
import { suave } from '../roma/lugares.js';

/* el Arno: los puntos de control del eje y el ancho en cada uno; el cauce, el mismo Catmull-Rom uniforme del Tíber */
export const ARNO = { pts: [[19.5, 2.5], [16.5, 5.5], [14.0, 8.0], [11.5, 10.5], [9.0, 13.0], [6.0, 16.0], [2.5, 19.5]], anchos: [2.7, 2.7, 3.0, 2.8, 2.7, 2.7, 2.7] };
export const CAUCE = suave(ARNO.pts, ARNO.anchos);
/* la distancia a la orilla: negativa adentro del cauce (el puente no cuenta aquí) */
export function distArno(x, y) {
  const P = CAUCE.pts, A = CAUCE.anchos; let d = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], ay = P[i][1], vx = P[i + 1][0] - ax, vy = P[i + 1][1] - ay, L = vx * vx + vy * vy;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t) - (A[i] + (A[i + 1] - A[i]) * t) / 2);
  }
  return d;
}
export const orilla = (x, y) => x + y < 22 ? 'ciudad' : 'oltrarno';
export const HEROE = { x: 4.6, y: 6.4 };
export const DUOMO = { x0: 2.8, x1: 6.4, y0: 1.95, y1: 10.85 };
export const CUPULA = { x: 4.6, y: 3.85 };
export const PUENTE = { x: 14.0, y: 8.0, nx: 0.7071, ny: 0.7071, largo: 5.6, ancho: 0.79 };
export const PLAZA = { x: 9.0, y: 4.4, x0: 7.2, x1: 10.8, y0: 2.2, y1: 6.6 };
export const BOTTEGA = { x: 12.0, y: 16.0, x0: 9.8, x1: 14.2, y0: 13.7, y1: 17.8 };
export const COLINA = { x: 18.8, y: 13.0, rx: 2.6, ry: 3.6, H: 1.0 };
export const LIBRO = { x: 9.6, y: 8.8 };
export const ANCLA_BOTTEGA = { x: 12.2, y: 16.2 };
export const ABACO = { x: 5.4, y: 12.2 };
export const PERSPECTIVA = { x: 7.4, y: 9.7 };
export const STUDIA = { x: 15.8, y: 13.2 };
export const ACADEMIA = { x: 17.0, y: 17.2 };
export const BOTICA = { x: 7.6, y: 11.9 };
export const ESPERA_VITTORINO = { x: 11.6, y: 5.8 };
export const LUGAR_VITTORINO = { x: 15.9, y: 14.4 };
export const VILLA = { x: 17.3, y: 12.2 };
export const HOGARES = [[2.9, 13.6], [3.8, 15.6], [8.0, 17.55], [7.6, 11.75]];
export const enPuente = (x, y) => {
  const dx = x - PUENTE.x, dy = y - PUENTE.y, a = dx * PUENTE.nx + dy * PUENTE.ny, b = -dx * PUENTE.ny + dy * PUENTE.nx;
  return Math.abs(a) < PUENTE.largo / 2 && Math.abs(b) < PUENTE.ancho / 2;
};
/* lo que el puente lleva recorrido en (x, y): de −largo/2 (la cabeza de la ciudad) a +largo/2 (la del Oltrarno) */
export const aLoLargo = (x, y) => (x - PUENTE.x) * PUENTE.nx + (y - PUENTE.y) * PUENTE.ny;
export const enArno = (x, y) => distArno(x, y) < 0 && !enPuente(x, y);
export const enAgua = (x, y, m = 0) => distArno(x, y) < m && !enPuente(x, y);
export const enDuomo = (x, y, m = 0) => x > DUOMO.x0 - m && x < DUOMO.x1 + m && y > DUOMO.y0 - m && y < DUOMO.y1 + m;
export const enPlaza = (x, y, m = 0) => x > PLAZA.x0 - m && x < PLAZA.x1 + m && y > PLAZA.y0 - m && y < PLAZA.y1 + m;
export const enColina = (x, y, m = 0) => { const u = (x - COLINA.x) / (COLINA.rx + m), v = (y - COLINA.y) / (COLINA.ry + m); return u * u + v * v < 1; };
/* el eje del Arno, recorrido de punta a punta (río abajo, del borde de atrás a la derecha al del frente a la izquierda) */
const LARGOS = CAUCE.pts.reduce((a, p, i) => { a.push(i ? a[i - 1] + Math.hypot(p[0] - CAUCE.pts[i - 1][0], p[1] - CAUCE.pts[i - 1][1]) : 0); return a; }, []);
export const LARGO_ARNO = LARGOS[LARGOS.length - 1];
export function enEje(u) {
  const P = CAUCE.pts, A = CAUCE.anchos; let i = 1;
  while (i < LARGOS.length - 1 && LARGOS[i] < u) i++;
  const k = (u - LARGOS[i - 1]) / (LARGOS[i] - LARGOS[i - 1] || 1), dx = P[i][0] - P[i - 1][0], dz = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dz) || 1;
  return { x: P[i - 1][0] + dx * k, z: P[i - 1][1] + dz * k, ancho: A[i - 1] + (A[i] - A[i - 1]) * k, tx: dx / l, tz: dz / l };
}
export function uDe(x, z) {
  const P = CAUCE.pts; let best = 1e9, u = 0;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], az = P[i][1], vx = P[i + 1][0] - ax, vz = P[i + 1][1] - az, L = vx * vx + vz * vz;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L)) : 0, d = Math.hypot(x - ax - vx * t, z - az - vz * t);
    if (d < best) { best = d; u = LARGOS[i] + t * (LARGOS[i + 1] - LARGOS[i]); }
  }
  return u;
}

/* el espejo: ¿coincide con el motor? (solo en el juego, donde el motor existe) */
export function verificarEspejo() {
  if (typeof ARNO_FL === 'undefined') return;
  const pares = [[HEROE, HEROE_FL], [CUPULA, CUPULA_FL], [LIBRO, LIBRO_FL], [ANCLA_BOTTEGA, ANCLA_BOTTEGA_FL], [ABACO, ABACO_FL], [PERSPECTIVA, PERSPECTIVA_FL], [STUDIA, STUDIA_FL],
    [ACADEMIA, ACADEMIA_FL], [BOTICA, BOTICA_FL], [ESPERA_VITTORINO, ESPERA_VITTORINO_FL], [LUGAR_VITTORINO, LUGAR_VITTORINO_FL], [VILLA, VILLA_FL]];
  for (const [a, b] of pares) if (Math.abs(a.x - b.x) > 1e-6 || Math.abs(a.y - b.y) > 1e-6) console.warn('florencia/lugares no coincide con 09l-florencia', a, b);
  const igual = (u, v) => JSON.stringify(u) === JSON.stringify(v);
  if (!igual(ARNO, ARNO_FL) || !igual(DUOMO, DUOMO_FL) || !igual(PUENTE, PUENTE_FL) || !igual(PLAZA, PLAZA_FL) || !igual(BOTTEGA, BOTTEGA_FL) || !igual(COLINA, COLINA_FL) || !igual(HOGARES, HOGARES_FL))
    console.warn('el Arno, el Duomo, el puente, Orsanmichele, la bottega, la colina o las casas de florencia/lugares no coinciden con 09l-florencia');
}
