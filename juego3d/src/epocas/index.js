/* ============================================================
   epocas
   El registro de las épocas del mundo 3D. Una época nueva = un archivo en esta carpeta (con el molde de
   epoca1.js: construir(motor) → { quieto, nubes, sincronizar, superponer, rotulos }) y su línea aquí.
   Lo que la época no tenga en 3D todavía, simplemente no se registra: el motor lo avisa en vez de romperse.
   ============================================================ */
import epoca1 from './epoca1.js';
import epoca2 from './epoca2.js';
import epoca3 from './epoca3.js';
import epoca4 from './epoca4.js';
import epoca5 from './epoca5.js';
import epoca6 from './epoca6.js';
import epoca7 from './epoca7.js';
import epoca8 from './epoca8.js';
import epoca9 from './epoca9.js';
import epoca10 from './epoca10.js';
import epoca11 from './epoca11.js';
import epoca12 from './epoca12.js';
import epoca13 from './epoca13.js';
import epoca19 from './epoca19.js';
import epoca20 from './epoca20.js';
import epoca14 from './epoca14.js';
import epoca15 from './epoca15.js';
import epoca16 from './epoca16.js';
import epoca17 from './epoca17.js';
import epoca18 from './epoca18.js';
import epoca21 from './epoca21.js';

export const EPOCAS = { 1: epoca1, 2: epoca2, 3: epoca3, 4: epoca4, 5: epoca5, 14: epoca14, 6: epoca6, 15: epoca15, 7: epoca7, 8: epoca8, 16: epoca16, 9: epoca9, 17: epoca17, 18: epoca18, 10: epoca10, 13: epoca13, 19: epoca19, 20: epoca20, 11: epoca11, 12: epoca12, 21: epoca21 };   // Santiniketan (id 11, era11-santiniketan-plan) va entre París 1889 y el futuro   // New Lanark (id 18) va entre Yverdon y el futuro;   // Yverdon (id 17) va entre Ámsterdam y el futuro; Roma (id 14) va entre Alejandría y Bagdad, China (id 15) entre Bagdad y París, y el futuro (id 21) al final, después de Ámsterdam (ORDEN_EPOCAS)
/* LA EXPOSICIÓN DE PARÍS 1889 (id 10, era10-plan): desde el 2026-11-29 tiene su mundo 3D (epoca10.js, src/exposicion/) y va entre New
   Lanark y el futuro. Santiago (src/santiago/) salió del juego el 2026-10-05; sus archivos quedan solo como referencia.
   MONTEVIDEO (id 20, era20-plan): desde el 2026-11-30 tiene su mundo 3D (epoca20.js, src/montevideo/); va entre el MIT y el futuro. */
