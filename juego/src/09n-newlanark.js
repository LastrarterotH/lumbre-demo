/* ============================================================
   09n-newlanark
   Época 18 (New Lanark hacia 1816-1818, docs/era18-plan.md; en el viaje va entre Yverdon y el futuro: ORDEN_TODAS en
   01-balance): la geometría del mundo que comparten el motor y Lumbre 3D, y los datos del gesto. El 3D la ESPEJARÁ en
   juego3d/src/newlanark/lugares.js (cuando exista epoca18.js; mientras tanto el 3D salta la época, `saltar: [18]`).
   EL TABLERO ELEGIDO (el trío, 2026-11-16): A, «la escuela al frente» (juego3d/src/newlanark/tablero.js, su línea `motor`).
   El tablero es el de Yverdon: 16 × 16 baldosas, x e y de 2 a 18 (la y del motor es la z del 3D); la cámara mira desde
   +x +y, así que el fondo es la esquina de x + y chicas. Al fondo, contra el Clyde, los cuatro molinos apretados en línea
   (girados 0°, con las ruedas hacia la cámara) y el canal delante, del lado de la aldea; en la esquina del fondo, el azud
   sobre Dundaff Linn y la compuerta; al medio y adelante, el Institute con su explanada; a la izquierda, Caithness Row en
   curva con la Counting House y sus huertos; a la derecha, la casa de Owen con su jardín. 1 = una baldosa (8 m).
   ============================================================ */
/* EL HÉROE: los cuatro molinos (las huellas no se caminan; tocar cualquiera abre el molino como maqueta). Fila de x 3,8 a
   17,3; los centros, en y 3,2; la huella va de y 2,45 (el lado del río) a 3,95 (el frente de las ruedas) */
const MOLINOS_NL = [{ x: 5.5, y: 3.2 }, { x: 9.0, y: 3.2 }, { x: 12.6, y: 3.2 }, { x: 16.0, y: 3.2 }];
const FILA_MOLINOS_NL = { x0: 3.8, x1: 17.3, y0: 2.45, y1: 3.95 };
const CANAL_NL = { x0: 3.8, x1: 17.3, y0: 4.9, y1: 5.7 };          // el canal de las ruedas (lade), delante de los molinos, con su pasarela
const PUERTA_HIL_NL = { x: 10.7, y: 5.8 };                         // la puerta de la hilandería: adonde caminan los que la campana manda a hilar
const COMPUERTA_NL = { x: 3.2, y: 4.6 };                           // la compuerta del canal, en la esquina del azud
const INSTITUTE_NL = { x: 10.2, y: 9.9 };                          // el Institute for the Formation of Character (1816)
const ESCUELA_NL = { x: 10.4, y: 11.1 };                           // su puerta: aquí la escuela es el Institute (la escuela al frente)
const EXPLANADA_NL = { x: 10.2, y: 12.3 };                         // el suelo de la marcha detrás de la flauta
const COUNTING_NL = { x: 5.2, y: 8.3 };                            // la Counting House, en el extremo de Caithness Row
const CASA_OWEN_NL = { x: 15.6, y: 9.4 };                          // la casa de Owen, con su jardín
const MONITOR_TABLERO_NL = { x: 11.3, y: 6.1 };                    // el tablero del monitor silencioso, a la entrada de la hilandería (recurso del juego)
/* EL GESTO: LA CAMPANA DE LA FÁBRICA. El tablero no la pone (dónde colgaba no está confirmado: docs/era18-referencias.md);
   va en la calle del canal, entre el camino de Caithness Row y la pasarela de la hilandería, donde se juntan los niños cada
   mañana: de ahí cruzan al molino o vuelven a la explanada */
const CAMPANA_NL = { x: 8.9, y: 6.4 };
/* las anclas de los seis saberes (las del tablero A): la hilandería entre los molinos 2 y 3, delante de su frente; el monitor
   en su tablero; la escuela de párvulos, los monitores de Lancaster y la Ley de Fábricas en las parcelas libres que el
   tablero deja para sus piezas por etapas; el Institute en su puerta */
const HILANDERIA_NL = { x: 10.8, y: 4.4 };                         // 105 · la hilandería de Dale
const MONITOR_NL = { x: 11.3, y: 6.12 };                           // 106 · el monitor silencioso
const PARVULOS_NL = { x: 5.7, y: 16.2, w: 1.4, d: 1.2 };           // 107 · la escuela de párvulos (parcela)
const ANCLA_INSTITUTE_NL = { x: 10.4, y: 11.1 };                   // 108 · el Institute
const LANCASTER_NL = { x: 15.1, y: 13.2, w: 1.5, d: 1.1 };         // 109 · los monitores de Lancaster (parcela)
const LEY_NL = { x: 15.6, y: 16.5, w: 1.5, d: 1.2 };               // 110 · la Ley de Fábricas (parcela)
/* el algodón: las luces del patio de los molinos, entre el frente de las ruedas y el canal */
const ALGODON_NL = [{ x: 7.0, y: 4.45, r: 0.35 }, { x: 14.3, y: 4.45, r: 0.35 }];
const ESPERA_OWEN_NL = { x: 14.9, y: 10.0 };                       // Owen espera delante de su casa, del lado de la explanada
const LUGAR_OWEN_NL = { x: 13.4, y: 11.6 };                        // donde se queda, recibido: al borde de la explanada, mirando la marcha
/* EL SECRETO: la ventana alta del segundo piso del Institute, en su costado este, la de adelante (a 1,3 de alto): la sala de
   párvulos de noche, en invierno */
const SALA_PARVULOS_NL = { x: 12.3, y: 10.5, alto: 1.3 };
/* la ficha de la ventana encendida (el 3D la registra en FICHAS_FIJAS al armar la época: tocarla abre la sala de noche, y en la
   sala, la flauta o el libro hallan el secreto) */
const FICHA_VENTANA_NL = { emoji: '🕯️', titulo: 'Una luz en la ventana alta', rol: 'la sala de párvulos, de noche', linea: 'A esta hora ya no queda nadie en la sala. Sobre el banco, bajo la luz, alguien dejó algo.' };
/* las puertas de Caithness Row, adonde se va de noche (PROVISIONALES: el tablero no las da en su línea `motor`; siguen el
   camino de la hilera, x ≈ 5,5, hacia el fondo de la Counting House) */
const HOGARES_NL = [[4.4, 9.4], [4.0, 10.8], [3.9, 12.2], [4.1, 13.6], [4.6, 14.9], [5.4, 7.6]];
function enMolinosNl(x, y, m = 0) { const F = FILA_MOLINOS_NL; return x > F.x0 - m && x < F.x1 + m && y > F.y0 - m && y < F.y1 + m; }
function enCanalNl(x, y, m = 0) { const C = CANAL_NL; return x > C.x0 - m && x < C.x1 + m && y > C.y0 - m && y < C.y1 + m; }
function enRioNl(x, y) { return y < FILA_MOLINOS_NL.y0 - 0.1 || (x < 4.2 && y < 4.0); }   // el Clyde, detrás de los molinos y en la esquina del azud

/* LOS NIÑOS DE LA ALDEA. Nombres escoceses de la época; ninguno es un personaje real. `e`: la edad (la regla de Owen y la
   Ley miran la edad); `nina`. Llegan en este orden: los cuatro primeros con la hilandería, uno más por cada etapa suya y
   los dos últimos con el Institute */
const NINOS_NL = [
  { n: 'James', e: 11 }, { n: 'Peggy', e: 9, nina: true }, { n: 'Archie', e: 12 }, { n: 'Jean', e: 6, nina: true },
  { n: 'Duncan', e: 8 }, { n: 'Agnes', e: 10, nina: true }, { n: 'Hugh', e: 13 }, { n: 'Isabel', e: 5, nina: true }, { n: 'Tam', e: 7 }
];
/* LOS DOS DESTINOS (el gesto): la hilandería (algodón y recursos hoy) o la escuela (saber mañana; los menores de siete, con
   la escuela de párvulos, a su sala) */
const DESTINOS_NL = {
  hil: { k: 'hil', ic: '🏭', n: 'Hilandería', hoy: 'algodón hoy' },
  esc: { k: 'esc', ic: '📖', n: 'Escuela', hoy: 'saber mañana' },
  par: { k: 'par', ic: '🎵', n: 'Párvulos', hoy: 'canto y juego' }
};
/* EL MONITOR SILENCIOSO (el saber 106): el taco de cuatro caras que cuelga junto a cada puesto (docs/era18-referencias.md:
   negro, malo; azul, indiferente; amarillo, bueno; blanco, excelente: así nombraba Owen las caras, por la conducta). Aquí
   el color dice lo cansado que viene cada niño del molino (con Owen, la jornada corta cansa la mitad: dos días seguidos
   pueden seguir en blanco): sobre el niño se nombra
   el color y lo que mide, no la calificación. Sin castigo: solo se ve */
const TACOS_NL = {   // `n`: como llamaba Owen a cada cara (va en la ficha, con ⚖️); sobre cada niño solo se dice el color y lo que mide (`mide`)
  blanco: { k: 'blanco', ic: '⬜', color: 'blanco', mide: 'sin cansancio', n: 'excelente' },
  amarillo: { k: 'amarillo', ic: '🟨', color: 'amarillo', mide: 'algo cansado', n: 'bueno' },
  azul: { k: 'azul', ic: '🟦', color: 'azul', mide: 'cansado', n: 'indiferente' },
  negro: { k: 'negro', ic: '⬛', color: 'negro', mide: 'muy cansado', n: 'malo' }
};
