/* ============================================================
   09l-florencia
   Época 16 (Florencia hacia 1470, docs/era16-plan.md; en el viaje va entre París y Tenochtitlan: ORDEN_EPOCAS en
   01-balance): la geometría del mundo que comparten el motor y Lumbre 3D. El 3D la ESPEJARÁ en
   juego3d/src/florencia/lugares.js (cuando exista epoca16.js, avisará si no coinciden).
   EL TABLERO ELEGIDO (la hoja de bocetos, «ABABB», 2026-10-20): B, «el Arno en diagonal, la bottega en el Oltrarno»
   (juego3d/src/florencia/maqueta.js, TABLEROS.diagonal). El Arno cruza el tablero en diagonal y el Ponte Vecchio lo salta a
   la derecha. Atrás, la ciudad: el Duomo con su campanile y el Baptisterio por el borde izquierdo, con la cúpula al fondo, y
   Orsanmichele en el centro. Adelante, el Oltrarno de los artesanos, con la bottega en su patio y las colinas del borde
   derecho, con sus olivos y la villa de Careggi (licencia del diorama: Careggi queda al norte de la ciudad; aquí, en las
   colinas del tablero). Orientación (para la cámara, que mira desde +x +z): el fondo es la esquina de x + y chicas.
   1 = una baldosa.
   ============================================================ */
/* EL ARNO: los puntos de control de su eje y el ancho en cada uno; el cauce es el mismo Catmull-Rom uniforme del Tíber
   (suaveRo, en 09i-roma: 8 tramos entre cada par), y el agua es lo que queda a menos de medio ancho del eje */
const ARNO_FL = { pts: [[19.5, 2.5], [16.5, 5.5], [14.0, 8.0], [11.5, 10.5], [9.0, 13.0], [6.0, 16.0], [2.5, 19.5]], anchos: [2.7, 2.7, 3.0, 2.8, 2.7, 2.7, 2.7] };
const ARNO_SUAVE_FL = suaveRo(ARNO_FL.pts, ARNO_FL.anchos);
/* la distancia a la orilla del Arno: negativa adentro del cauce (el puente no cuenta aquí) */
function distArnoFl(x, y) {
  const P = ARNO_SUAVE_FL.pts, A = ARNO_SUAVE_FL.anchos; let d = 1e9;
  for (let i = 0; i < P.length - 1; i++) {
    const ax = P[i][0], ay = P[i][1], vx = P[i + 1][0] - ax, vy = P[i + 1][1] - ay, L = vx * vx + vy * vy;
    const t = L ? Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)) : 0;
    d = Math.min(d, Math.hypot(x - ax - vx * t, y - ay - vy * t) - (A[i] + (A[i + 1] - A[i]) * t) / 2);
  }
  return d;
}
function orillaFl(x, y) { return x + y < 22 ? 'ciudad' : 'oltrarno'; }   // de qué lado del Arno: atrás la ciudad, adelante el Oltrarno
/* EL HÉROE: el Duomo (la cúpula de Brunelleschi, 1436, con la linterna de 1461), el campanile de Giotto y el Baptisterio,
   en fila por el borde izquierdo: la cúpula al fondo y el Baptisterio adelante, frente a la fachada (que mira a +y) */
const HEROE_FL = { x: 4.6, y: 6.4 };
const DUOMO_FL = { x0: 2.8, x1: 6.4, y0: 1.95, y1: 10.85 };       // la huella del Duomo con su plaza: no se pisa
const CUPULA_FL = { x: 4.6, y: 3.85 };                            // el centro de la cúpula (adonde sube la bola de Verrocchio)
/* el Ponte Vecchio: perpendicular al río (n: su dirección, de la orilla de la ciudad a la del Oltrarno), con sus tiendas de
   carniceros a los lados y la calle por el medio; caminable de punta a punta, con sus rampas (PASO.vecchio en el 3D) */
const PUENTE_FL = { x: 14.0, y: 8.0, nx: 0.7071, ny: 0.7071, largo: 5.6, ancho: 0.79 };
const PLAZA_FL = { x: 9.0, y: 4.4, x0: 7.2, x1: 10.8, y0: 2.2, y1: 6.6 };   // Orsanmichele: el granero de los gremios, con sus estatuas en los nichos
const BOTTEGA_FL = { x: 12.0, y: 16.0, x0: 9.8, x1: 14.2, y0: 13.7, y1: 17.8 };   // la bottega en el Oltrarno: las dos alas con su loggia (al fondo y a la izquierda) y el patio abierto hacia la cámara, con el retablo
const COLINA_FL = { x: 18.8, y: 13.0, rx: 2.6, ry: 3.6, H: 1.0 };   // las colinas del borde derecho, con sus terrazas de olivos
/* las anclas de los seis saberes (de la hoja de bocetos, maqueta B, ajustadas al armar el mundo): el libro del arte en la
   ciudad, junto al puente; la bottega en su patio; la escuela de ábaco entre las casas de la ciudad, a la izquierda; la
   perspectiva a la derecha del Baptisterio, mirándolo (donde Brunelleschi hizo su tabla con el espejo); los studia humanitatis
   en el Oltrarno, a un lado del camino del puente, y la Academia del Dibujo al pie de las colinas */
const LIBRO_FL = { x: 9.6, y: 8.8 };                              // 93 · el libro del arte (Cennini)
const ANCLA_BOTTEGA_FL = { x: 12.2, y: 16.2 };                    // 94 · la bottega: el centro de su patio, donde se pinta el retablo
const ABACO_FL = { x: 5.4, y: 12.2 };                             // 95 · la escuela de ábaco
const PERSPECTIVA_FL = { x: 7.4, y: 9.7 };                        // 96 · la perspectiva: a la derecha del Baptisterio, mirándolo (la tabla y el espejo de Brunelleschi)
const STUDIA_FL = { x: 15.8, y: 13.2 };                           // 97 · los studia humanitatis
const ACADEMIA_FL = { x: 17.0, y: 17.2 };                         // 98 · la Academia del Dibujo (1563), en la esquina de adelante, al pie de las colinas (deja abierto el patio de la bottega)
const BOTICA_FL = { x: 7.6, y: 11.9 };                            // la botica del speziale, en la planta baja de una casa de la ciudad: donde se compran los colores (la querencia del pigmento)
const ESPERA_VITTORINO_FL = { x: 11.6, y: 5.8 };                  // Vittorino llega de Mantua y espera en la cabeza del puente, del lado de la ciudad
const LUGAR_VITTORINO_FL = { x: 15.9, y: 14.4 };                  // donde enseña, recibido: delante de los studia humanitatis
const VILLA_FL = { x: 17.3, y: 12.2 };                            // la villa de Careggi, en las colinas: el secreto (Ficino lee a Hermes, de noche)
/* las puertas de las casas: adonde se va de noche (las casas las pone el 3D) */
const HOGARES_FL = [[2.9, 13.6], [3.8, 15.6], [8.0, 17.55], [7.6, 11.75]];
function enPuenteFl(x, y) {
  const dx = x - PUENTE_FL.x, dy = y - PUENTE_FL.y, a = dx * PUENTE_FL.nx + dy * PUENTE_FL.ny, b = -dx * PUENTE_FL.ny + dy * PUENTE_FL.nx;
  return Math.abs(a) < PUENTE_FL.largo / 2 && Math.abs(b) < PUENTE_FL.ancho / 2;
}
function enArnoFl(x, y) { return distArnoFl(x, y) < 0 && !enPuenteFl(x, y); }
function enAguaFl(x, y, m = 0) { return distArnoFl(x, y) < m && !enPuenteFl(x, y); }
function enDuomoFl(x, y, m = 0) { return x > DUOMO_FL.x0 - m && x < DUOMO_FL.x1 + m && y > DUOMO_FL.y0 - m && y < DUOMO_FL.y1 + m; }
function enPlazaFl(x, y, m = 0) { return x > PLAZA_FL.x0 - m && x < PLAZA_FL.x1 + m && y > PLAZA_FL.y0 - m && y < PLAZA_FL.y1 + m; }
function enColinaFl(x, y, m = 0) { const u = (x - COLINA_FL.x) / (COLINA_FL.rx + m), v = (y - COLINA_FL.y) / (COLINA_FL.ry + m); return u * u + v * v < 1; }

/* EL GESTO (era16-plan): EL RETABLO. Las reglas viven en 14-reglas (el bloque de Florencia, al final); aquí, sus datos,
   como MODOS_CH y CANDIDATOS_CH en 09j-kaifeng.
   LOS PELDAÑOS DEL OFICIO: el aprendiz entra hacia los doce años y sube de a uno, como lo escribe Cennini (moler y preparar
   primero, dibujar después, pintar al final). El que llega a pintar figuras ya es maestro: termina el encargo que tiene y
   abre su propio taller en la ciudad. */
const PELDANOS_FL = [
  { k: 'moler', n: 'Muele los colores', ic: '🥣' },
  { k: 'preparar', n: 'Prepara las tablas', ic: '🪵' },
  { k: 'dibujar', n: 'Dibuja', ic: '✏️' },
  { k: 'ropaje', n: 'Pinta los ropajes', ic: '🧵' },
  { k: 'figura', n: 'Pinta figuras', ic: '🖼️' }
];
/* LAS PARTES DE UN RETABLO. `dif`: el peldaño que pide (a su nivel sale bien; un peldaño arriba es «al borde»; dos, se
   rehace); `dur`: segundos de juego que tarda a su nivel; `contrato`: la que el contrato pide «de mano del maestro»
   (Baxandall: así lo escribían los contratos, cada vez más) */
const PARTES_FL = {
  tabla: { k: 'tabla', n: 'La tabla', ic: '🪵', que: 'el yeso y la cola, en capas, raspado hasta quedar liso como el marfil', dif: 1, dur: 10 },   // 10 (antes 16): ahora va primero y las demás la esperan
  dorado: { k: 'dorado', n: 'El fondo de oro', ic: '✨', que: 'el bol rojo debajo, la hoja de oro encima, bruñida con un diente', dif: 1, dur: 18 },
  paisaje: { k: 'paisaje', n: 'El paisaje', ic: '⛰️', que: 'las colinas, el río y los árboles del fondo', dif: 2, dur: 24 },
  ropaje: { k: 'ropaje', n: 'Los ropajes', ic: '🧵', que: 'los pliegues del manto, del claro al oscuro', dif: 3, dur: 30 },
  angel: { k: 'angel', n: 'El ángel', ic: '👼', que: 'el ángel del costado, el que sostiene la túnica', dif: 4, dur: 34 },
  figura: { k: 'figura', n: 'La figura principal', ic: '🖼️', que: 'la cara y las manos del santo o de la Virgen', dif: 4, dur: 36, contrato: true }
};
const ORDEN_PARTES_FL = ['tabla', 'dorado', 'paisaje', 'ropaje', 'angel', 'figura'];
/* LOS ENCARGOS, por turno (el número de encargo elige cuál; el bot y el jugador ven los mismos). `paga`: en veces del pago
   base. Los clientes son de la ciudad de 1470: los gremios, los conventos, la Mercanzía y los Médici. El de San Salvi es el
   Bautismo de Cristo de Verrocchio, el del ángel de Leonardo (hacia 1475) */
const ENCARGOS_FL = [
  { k: 'lana', n: 'El gremio de la lana', ic: '🐑', que: 'una tabla con su santo, para el altar del gremio', partes: ['tabla', 'dorado', 'figura'], paga: 1, pl: false },   // el primero, para aprender: la tabla y el oro los pueden pintar al borde los que recién muelen (QA con jugadores, 2026-10-20: con los ropajes, nadie podía y se trababa)
  { k: 'monjas', n: 'Las monjas de Sant\'Ambrogio', ic: '⛪', que: 'una Virgen con el Niño para su iglesia', partes: ['tabla', 'dorado', 'paisaje', 'ropaje', 'figura'], paga: 1.2, pl: true },
  { k: 'mercanzia', n: 'La Mercanzía', ic: '⚖️', que: 'una Virtud para la sala del tribunal de los mercaderes', partes: ['tabla', 'dorado', 'ropaje', 'figura'], paga: 1.1, pl: false },
  { k: 'medici', n: 'Los Médici', ic: '⚜️', que: 'una Adoración para el altar de su capilla', partes: ['tabla', 'paisaje', 'ropaje', 'angel', 'figura'], paga: 1.5, pl: true },
  { k: 'cambio', n: 'El gremio del cambio', ic: '🪙', que: 'un santo para la sala de los banqueros', partes: ['tabla', 'dorado', 'paisaje', 'figura'], paga: 1.1, pl: false },
  { k: 'sansalvi', n: 'Los monjes de San Salvi', ic: '🕊️', que: 'un Bautismo de Cristo, con un ángel al costado', partes: ['tabla', 'paisaje', 'ropaje', 'angel', 'figura'], paga: 1.4, pl: true }
];
/* los aprendices que llegan a la bottega (nombres florentinos del siglo XV; ninguno es un personaje real). Las niñas no
   entraban a ninguna bottega: ⚖️ Plautilla Nelli lo dice la primera vez */
const APRENDICES_FL = ['Bastiano', 'Cristofano', 'Agnolo', 'Matteo', 'Iacopo', 'Giuliano', 'Niccolò', 'Tommaso', 'Benedetto', 'Zanobi',
  'Mariotto', 'Neri', 'Bernardo', 'Lapo', 'Simone', 'Ridolfo', 'Antonio', 'Domenico', 'Francesco', 'Filippo', 'Battista', 'Guido'];
