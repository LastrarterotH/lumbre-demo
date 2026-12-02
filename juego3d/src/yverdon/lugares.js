/* ============================================================
   yverdon/lugares
   La geometría de Yverdon que el 3D necesita sin depender del motor cargado (el laboratorio de etapas, juego3d/qa.html,
   arma las piezas sin el motor). Es el ESPEJO de juego/src/09m-yverdon.js: si se mueve algo aquí, se mueve allá
   (epoca17.js avisa en la consola si no coinciden).
   La composición es el tablero B de la hoja (juego3d/bocetos/yverdon.html, «AAAAB», 2026-10-21; su línea `motor` en
   yverdon/tablero.js): el castillo cerrado de 1810 en la esquina del fondo, con su puerta del oeste a la plaza; a su lado
   la plaza con el ayuntamiento, el logis del instituto de niñas y el templo; al frente el lago de Neuchâtel con su muelle y
   sus juncos; a la derecha la colina de los castaños, por donde sale el paseo; detrás del borde de z = 2, el Jura.
   1 = una baldosa (8 m); x, y del motor = x, z del mundo. El norte es +z (adelante a la izquierda) y el oeste +x.
   ============================================================ */

export const CASTILLO = { x: 5.2, y: 6.3, x0: 2.5, x1: 7.4, y0: 3.2, y1: 8.95 };
export const PUERTA = { x: 7.55, y: 6.05 };
export const PUERTA_N = { x: 5.95, y: 8.9 };
export const CESTA = { x: 8.7, y: 6.4 };
export const PLAZA = [[7.3, 17.7, 5.45, 8.0], [7.3, 15.8, 8.0, 10.4], [3.3, 7.3, 9.4, 11.0]];
export const AYUNTAMIENTO = { x: 9.72, y: 5.35 };
export const LOGIS = { x: 12.76, y: 5.05 };
export const TEMPLO = { x: 15.8, y: 5.95 };
export const LAGO = [[1.0, 13.7], [5.5, 13.9], [9.5, 14.55], [13.2, 15.6], [16.0, 16.5], [19.0, 17.2], [19, 20], [1, 20]];
export const MUELLE = { x: 7.55, y: 14.75, largo: 1.7 };
export const COLINA = { x: 18.2, y: 13.6, rx: 3.8, ry: 4.8, H: 1.2 };
export const CAMINO_LAGO = [[7.6, 9.6], [6.6, 11.2], [6.9, 13.0], [7.2, 13.9]];
export const CAMINO_PASEO = [[14.4, 10.3], [15.4, 11.4], [16.2, 12.6], [16.6, 13.8]];
export const EMILIO = { x: 3.65, y: 10.6 };
export const ANCLA_CASTILLO = { x: 8.05, y: 6.35 };
export const PASEO = { x: 15.0, y: 10.8 };
export const ABC = { x: 6.0, y: 9.75 };
export const NINAS = { x: 12.76, y: 5.55 };
export const SEMINARIO = { x: 10.0, y: 13.55 };
export const COSAS_ORILLA = { x: 5.9, y: 13.2, r: 0.7 };
export const COSAS_COLINA = { x: 16.6, y: 12.2, r: 0.9 };
export const ESPERA_ROUSSEAU = { x: 14.6, y: 10.7 };
export const LUGAR_ROUSSEAU = { x: 16.2, y: 11.7 };
export const TORRE = { x: 3.6, y: 4.6 };
export const HOGARES = [[3.3, 10.55], [3.3, 12.0], [9.9, 13.25], [14.35, 13.5], [15.3, 15.4], [12.0, 12.3]];

export function distPoli(P, x, y) {
  let d = 1e9;
  for (let i = 0; i < P.length; i++) {
    const [ax, ay] = P[i], [bx, by] = P[(i + 1) % P.length], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t));
  }
  return d;
}
export function dentro(P, x, y) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
/* la distancia a la orilla del lago: positiva adentro del agua */
export function distLago(x, y) { const d = distPoli(LAGO, x, y); return dentro(LAGO, x, y) ? d : -d; }
export const enMuelle = (x, y) => Math.abs(x - MUELLE.x) < 0.25 && y > MUELLE.y - MUELLE.largo / 2 - 0.3 && y < MUELLE.y + MUELLE.largo / 2;
export const enAgua = (x, y, m = 0) => distLago(x, y) > -m && !enMuelle(x, y);
export const enCastillo = (x, y, m = 0) => x > CASTILLO.x0 - m && x < CASTILLO.x1 + m && y > CASTILLO.y0 - m && y < CASTILLO.y1 + m;
export const enPlaza = (x, y, m = 0) => PLAZA.some(([x0, x1, y0, y1]) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m);
export const enColina = (x, y, m = 0) => { const u = (x - COLINA.x) / (COLINA.rx + m), v = (y - COLINA.y) / (COLINA.ry + m); return u * u + v * v < 1; };
export const enEdificio = (x, y, m = 0) => [AYUNTAMIENTO, LOGIS, TEMPLO].some(E => Math.abs(x - E.x) < 0.95 + m && y > E.y - 1.7 - m && y < E.y + 0.1 + m);

/* el espejo: ¿coincide con el motor? (solo en el juego, donde el motor existe) */
export function verificarEspejo() {
  if (typeof CASTILLO_YV === 'undefined') return;
  const pares = [[CASTILLO, CASTILLO_YV], [PUERTA, PUERTA_YV], [PUERTA_N, PUERTA_N_YV], [CESTA, CESTA_YV], [AYUNTAMIENTO, AYUNTAMIENTO_YV], [LOGIS, LOGIS_YV], [TEMPLO, TEMPLO_YV],
    [MUELLE, MUELLE_YV], [COLINA, COLINA_YV], [EMILIO, EMILIO_YV], [ANCLA_CASTILLO, ANCLA_CASTILLO_YV], [PASEO, PASEO_YV], [ABC, ABC_YV], [NINAS, NINAS_YV], [SEMINARIO, SEMINARIO_YV],
    [COSAS_ORILLA, COSAS_ORILLA_YV], [COSAS_COLINA, COSAS_COLINA_YV], [ESPERA_ROUSSEAU, ESPERA_ROUSSEAU_YV], [LUGAR_ROUSSEAU, LUGAR_ROUSSEAU_YV], [TORRE, TORRE_YV]];
  const igual = (u, v) => JSON.stringify(u) === JSON.stringify(v);
  for (const [a, b] of pares) if (!igual(a, b)) console.warn('yverdon/lugares no coincide con 09m-yverdon', a, b);
  if (!igual(PLAZA, PLAZA_YV) || !igual(LAGO, LAGO_YV) || !igual(CAMINO_LAGO, CAMINO_LAGO_YV) || !igual(CAMINO_PASEO, CAMINO_PASEO_YV) || !igual(HOGARES, HOGARES_YV))
    console.warn('la plaza, el lago, los caminos o las casas de yverdon/lugares no coinciden con 09m-yverdon');
}
