/* ============================================================
   09r-mit
   Época 19 (la computadora en el aula, 1975-1995, vista desde el MIT, en Cambridge, a orillas del Charles; docs/era19-plan.md;
   en el viaje va entre Angicos y el futuro: ORDEN_TODAS en 01-balance): la geometría que comparten el motor y Lumbre 3D, y los
   datos del gesto, INSTRUIR A LA TORTUGA (que no es un puzle de programación: cada proyecto trae su secuencia propuesta).
   EL TABLERO: el B de la hoja `juego3d/bocetos/mit.html` (`juego3d/src/mit/tablero.js`, `TABLEROS.B`), elegido: el Charles por el
   borde del frente con Memorial Drive y sus veleros, el Gran Domo mirándolo sobre el patio Killian, la avenida Massachusetts
   detrás y el campus que sube: el edificio 20, el Media Lab, BBN y el laboratorio Logo; la sala, la escuela Hennigan con su
   autobús, los cuatro puestos de los proyectos, la fila, la paleta y la mesa de las parejas. Las anclas son las de la hoja (sus
   `X.saber`, `X.puestos`, `X.fila`…: x y z del 3D; la y del motor es la z). 1 = una baldosa.
   ============================================================ */
const DOMO_MIT = { x: 7.2, y: 10.0, w: 4.4, d: 3.2, alto: 3.4 };   // el Gran Domo (el edificio 10, 1916) sobre el patio Killian: el héroe (no se camina)
const SECRETO_MIT = { x: 4.0, y: 3.2 };                           // el edificio 20, de madera: la ventana del secreto (noche de invierno)
const MEDIALAB_MIT = { x: 8.3, y: 3.4 };                          // 134 · el Media Lab (el CD-ROM)
const BBN_MIT = { x: 12.5, y: 3.75 };                             // 129 · BBN (la tortuga de piso)
const LOGO_MIT = { x: 16.3, y: 3.3 };                             // 131 · el laboratorio Logo (los procedimientos y la depuración)
const SALA_MIT = { x: 10.3, y: 7.0 };                             // 130 · la sala de computación (el modal #tortuga)
const HENNIGAN_MIT = { x: 16.35, y: 6.95 };                       // 133 · la escuela Hennigan (la tortuga que se construye)
const BUS_MIT = { x: 14.3, y: 5.5 };                              // el autobús amarillo de la escuela
const PUESTOS_MIT = [{ x: 12.35, y: 9.65 }, { x: 15.1, y: 9.65 }, { x: 12.35, y: 12.05 }, { x: 14.85, y: 12.05 }];   // los cuatro puestos de los proyectos (un niño y su tortuga)
const FILA_MIT = { x: 12.3, y: 13.45 };                           // la fila de los proyectos que vienen
const PALETA_MIT = { x: 13.6, y: 7.4 };                           // la paleta de procedimientos (crece con cada uno que se define)
const SOLOMON_MIT = { x: 13.65, y: 10.95 };                       // Cynthia Solomon, la consejera
const MATERIAL_MIT = { x: 11.75, y: 13.9 };                       // los disquetes (el material)
const PAREJAS_MIT = { x: 17.15, y: 12.7 };                        // 132 · la mesa de las parejas (el compañero que sabe)
const HERENCIA_MIT = { x: 17.35, y: 13.85 };                      // el libro de Vygotsky (1978) sobre la mesa
const ESPERA_PAPERT_MIT = { x: 2.9, y: 5.5 };                     // Papert llega por el puente de Harvard y la avenida
const LUGAR_PAPERT_MIT = { x: 11.0, y: 10.6 };                    // donde se queda, recibido: junto a los puestos
const CIERRE_MIT = { x: 7.2, y: 11.75 };                          // el cierre: la tortuga sale al patio
const FICHA_GOLEM_MIT = { emoji: '📕', titulo: 'Una ventana del edificio 20', rol: 'una noche de invierno', linea: 'En el alféizar, una figurita de barro con tres letras en la frente y, al lado, un libro delgado: «God & Golem, Inc.».' };
function enDomoMit(x, y, m = 0) { const D = DOMO_MIT; return Math.abs(x - D.x) < D.w / 2 + m && Math.abs(y - D.y) < D.d / 2 + m; }
function enRioMit(x, y) { return y > 15.3 || x < 1.3; }

/* EL GESTO: los procedimientos que se pueden definir (PARA CUADRADO…), cuántas fichas reemplaza cada uso y desde qué saber */
const PROCS_MIT = {
  cuadrado: { n: 'CUADRADO', ic: '◻️', fichas: 8, saber: 130 },   // REPITE 4 [AVANZA GIRA]: ocho fichas
  triangulo: { n: 'TRIÁNGULO', ic: '🔺', fichas: 6, saber: 130 },
  circulo: { n: 'CÍRCULO', ic: '⭕', fichas: 10, saber: 130 },
  petalo: { n: 'PÉTALO', ic: '🌸', fichas: 8, saber: 131 },
  escalon: { n: 'ESCALÓN', ic: '📶', fichas: 4, saber: 131 },
  motor: { n: 'MOTOR', ic: '⚙️', fichas: 10, saber: 133 },          // LEGO TC Logo: lo que se construye y se programa
  sensor: { n: 'SENSOR', ic: '👁️', fichas: 8, saber: 133 },
  punta: { n: 'PUNTA', ic: '✴️', fichas: 4, saber: 130, solo: true },           // los de un solo proyecto: definirlos no se recupera
  rayo: { n: 'RAYO', ic: '〰️', fichas: 3, saber: 130, solo: true },
  zigzag: { n: 'ZIGZAG', ic: '⚡', fichas: 4, saber: 131, solo: true }
};
/* LOS PROYECTOS que traen los niños: su dibujo, sus fichas sueltas y cuántas veces usa cada procedimiento (la secuencia viene
   propuesta: no hay números que escribir) */
const PROYECTOS_MIT = [
  { k: 'casa', n: 'una casa', ic: '🏠', sueltas: 6, usa: { cuadrado: 1, triangulo: 1 } },
  { k: 'estrella', n: 'una estrella', ic: '⭐', sueltas: 2, usa: { punta: 5 } },
  { k: 'flor', n: 'una flor de cuadrados', ic: '🌼', sueltas: 4, usa: { cuadrado: 4 } },
  { k: 'calle', n: 'una calle de casas', ic: '🏘️', sueltas: 8, usa: { cuadrado: 3, triangulo: 3 } },
  { k: 'sol', n: 'un sol', ic: '☀️', sueltas: 2, usa: { circulo: 1, rayo: 4 } },
  { k: 'escalera', n: 'una escalera', ic: '🪜', sueltas: 4, usa: { escalon: 5 } },
  { k: 'margarita', n: 'una margarita', ic: '🌸', sueltas: 4, usa: { petalo: 6, circulo: 1 } },
  { k: 'camino', n: 'el camino hasta la puerta', ic: '🚪', sueltas: 4, usa: { zigzag: 3 } },
  { k: 'tren', n: 'un tren', ic: '🚂', sueltas: 6, usa: { cuadrado: 4, circulo: 4 } },
  { k: 'piramide', n: 'una pirámide', ic: '🔺', sueltas: 4, usa: { triangulo: 4, escalon: 2 } },
  { k: 'ramo', n: 'un ramo', ic: '💐', sueltas: 6, usa: { petalo: 8 } },
  { k: 'auto', n: 'un auto de ladrillos', ic: '🚗', sueltas: 6, usa: { motor: 2 }, lego: true },
  { k: 'grua', n: 'una grúa', ic: '🏗️', sueltas: 8, usa: { motor: 1, sensor: 2 }, lego: true },
  { k: 'semaforo', n: 'un semáforo', ic: '🚦', sueltas: 6, usa: { sensor: 2, circulo: 3 }, lego: true }
];
/* el orden en que llegan los proyectos (se repite): lo que viene en la fila decide cuándo conviene definir */
const ORDEN_PROYECTOS_MIT = ['casa', 'estrella', 'flor', 'calle', 'sol', 'escalera', 'tren', 'margarita', 'camino', 'piramide', 'ramo', 'casa', 'auto', 'flor', 'grua', 'sol', 'semaforo', 'tren', 'escalera', 'ramo', 'auto', 'calle', 'margarita', 'grua'];
