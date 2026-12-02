/* ============================================================
   newlanark/lugares
   La geometría de New Lanark que el 3D necesita sin depender del motor cargado (el laboratorio de etapas, juego3d/qa.html,
   arma las piezas sin el motor). Es el ESPEJO de juego/src/09n-newlanark.js: si se mueve algo aquí, se mueve allá
   (epoca18.js avisa en la consola si no coinciden).
   La composición es el tablero A de la hoja (juego3d/bocetos/newlanark.html, «la escuela al frente», elegido por el trío el
   2026-11-16; su línea `motor` en newlanark/tablero.js): al fondo, contra el Clyde, los cuatro molinos apretados en línea
   con el canal delante; en la esquina del fondo, el azud sobre Dundaff Linn y la compuerta; al medio y adelante, el
   Institute con su explanada; a la izquierda, Caithness Row en curva con la Counting House y sus huertos; a la derecha, la
   casa de Owen con su jardín. 1 = una baldosa (8 m); x, y del motor = x, z del mundo.
   ============================================================ */

export const MOLINOS = [{ x: 5.5, y: 3.2 }, { x: 9.0, y: 3.2 }, { x: 12.6, y: 3.2 }, { x: 16.0, y: 3.2 }];
export const FILA_MOLINOS = { x0: 3.8, x1: 17.3, y0: 2.45, y1: 3.95 };
export const CANAL = { x0: 3.8, x1: 17.3, y0: 4.9, y1: 5.7 };
export const PUERTA_HIL = { x: 10.7, y: 5.8 };
export const COMPUERTA = { x: 3.2, y: 4.6 };
export const INSTITUTE = { x: 10.2, y: 9.9 };
export const ESCUELA = { x: 10.4, y: 11.1 };
export const EXPLANADA = { x: 10.2, y: 12.3 };
export const COUNTING = { x: 5.2, y: 8.3 };
export const CASA_OWEN = { x: 15.6, y: 9.4 };
export const MONITOR_TABLERO = { x: 11.3, y: 6.1 };
export const CAMPANA = { x: 8.9, y: 6.4 };
export const ALGODON = [{ x: 7.0, y: 4.45, r: 0.35 }, { x: 14.3, y: 4.45, r: 0.35 }];
export const ESPERA_OWEN = { x: 14.9, y: 10.0 };
export const LUGAR_OWEN = { x: 13.4, y: 11.6 };
export const SALA_PARVULOS = { x: 12.3, y: 10.5, alto: 1.3 };
export const HOGARES = [[4.4, 9.4], [4.0, 10.8], [3.9, 12.2], [4.1, 13.6], [4.6, 14.9], [5.4, 7.6]];

export const enMolinos = (x, y, m = 0) => x > FILA_MOLINOS.x0 - m && x < FILA_MOLINOS.x1 + m && y > FILA_MOLINOS.y0 - m && y < FILA_MOLINOS.y1 + m;
export const enCanal = (x, y, m = 0) => x > CANAL.x0 - m && x < CANAL.x1 + m && y > CANAL.y0 - m && y < CANAL.y1 + m;

/* EL CAMINO MARCADO (encargo del trío): de la campana, en la calle del canal, salen los dos rumbos de cada mañana. Hacia la
   hilandería: la calle y la pasarela hasta la puerta, entre los molinos 2 y 3. Hacia la escuela: baja por el costado oeste
   del Institute hasta el portillo de la explanada. Polilíneas [x, y] del tablero */
export const RUMBO_HIL = [[8.9, 6.4], [9.9, 6.3], [10.7, 6.15], [10.7, 5.5], [10.7, 4.95], [10.7, 4.35]];
export const RUMBO_ESC = [[8.9, 6.4], [8.15, 6.75], [7.5, 7.6], [7.4, 9.2], [7.4, 10.9], [7.65, 11.55], [8.2, 11.6]];
export const PORTILLO = { x: 7.75, y: 11.6 };              // el portillo del muro oeste de la explanada (etapa 3 del Institute)

export function verificarEspejo() {
  if (typeof MOLINOS_NL === 'undefined') return;
  const pares = [[MOLINOS, MOLINOS_NL], [FILA_MOLINOS, FILA_MOLINOS_NL], [CANAL, CANAL_NL], [PUERTA_HIL, PUERTA_HIL_NL], [COMPUERTA, COMPUERTA_NL], [INSTITUTE, INSTITUTE_NL],
    [ESCUELA, ESCUELA_NL], [EXPLANADA, EXPLANADA_NL], [COUNTING, COUNTING_NL], [CASA_OWEN, CASA_OWEN_NL], [MONITOR_TABLERO, MONITOR_TABLERO_NL], [CAMPANA, CAMPANA_NL],
    [ALGODON, ALGODON_NL], [ESPERA_OWEN, ESPERA_OWEN_NL], [LUGAR_OWEN, LUGAR_OWEN_NL], [SALA_PARVULOS, SALA_PARVULOS_NL], [HOGARES, HOGARES_NL]];
  for (const [a, b] of pares) if (JSON.stringify(a) !== JSON.stringify(b)) console.warn('newlanark/lugares no coincide con 09n-newlanark', a, b);
}
