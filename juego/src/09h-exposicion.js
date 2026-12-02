/* ============================================================
   09h-exposicion
   Época 10 (la escuela pública y obligatoria, 1850-1900, vista desde la Exposición Universal de París de 1889;
   docs/era10-plan.md; en el viaje va entre New Lanark y el futuro: ORDEN_TODAS en 01-balance): la geometría del mundo que
   comparten el motor y Lumbre 3D, y los datos del gesto, EL MAPA DEL MUNDO.
   EL TABLERO: el tablero C de la hoja juego3d/bocetos/exposicion.html (elegido por el trío, docs/decisiones-trio-2026-11-29.md,
   consulta 2), 16 × 16 baldosas, x e y de 2 a 18 (la y del motor es la z del 3D); la cámara mira desde +x +y, así que el
   fondo es la esquina de x + y chicas. La torre al centro; el Palacio de las Artes Liberales y la escuela de Prusia a la
   derecha, al fondo; la Escuela Normal, el kindergarten y Kergomard a la izquierda; la escuela de la ley al frente; el libro
   de lectura, el pabellón de Chile y el café al fondo; el pabellón argentino a la derecha; el Sena en diagonal por la esquina
   del frente, con el puente de Iéna en el eje de la alameda y el muelle bajo de los cuadernos. Es el ESPEJO de las anclas
   de juego3d/src/exposicion/piezas.js (la verdad del tablero) y lo copia juego3d/src/exposicion/lugares.js, que avisa en la
   consola si no coinciden. Solo geometría. 1 = una baldosa.
   ============================================================ */
/* EL HÉROE: la torre de Eiffel, a escala de juego (base de 6,3 × 6,3 baldosas y ~15 de alto: la proporción real, 125 m por
   300), al centro del tablero. Su huella no se camina; los arcos entre los pies dejan pasar a la gente */
const TORRE_EX = { x: 10, y: 10, lado: 6.3, alto: 15 };
const SENA_EX = { a0: 29.44, a1: 32.56 };                         // el Sena corta la esquina del frente: el agua entre x + y = 29,44 y 32,56 (corre hacia +x −y)
const IENA_EX = { x: 15.5, y: 15.5, ancho: 0.8 };                 // el puente de Iéna, en el eje de la alameda (x = y): el Trocadéro, del otro lado
const MUELLE_EX = { x: 15.45, y: 13.0 };                           // el muelle bajo del Sena: los vapores descargan las cajas de cuadernos de los países
const CAMPO_EX = { x0: 6.83, y0: 6.83, x1: 13.17, y1: 13.17 };     // la explanada de la torre, con la alameda del puente a los parterres del fondo
const PALACIO_EX = { x: 14.93, y: 4.58, w: 5.45, d: 3.55 };        // el Palacio de las Artes Liberales (Formigé): la instrucción pública, clases 6, 7 y 8
const PUERTA_PALACIO_EX = { x: 14.6, y: 6.2 };                     // su escalinata: la otra querencia de los cuadernos
const NORMAL_EX = { x: 4.9, y: 16.0 };                             // 70 · la Escuela Normal, a la izquierda del frente, con su patio (y su estación en la etapa 3)
const PATIO_NORMAL_EX = { x: 4.9, y: 16.4 };                       // donde espera el normalista que egresó (y la pareja): junto al portón
const ANDEN_EX = { x: 4.84, y: 17.07 };                            // el andén del trencito Decauville (etapa 3): los que van en tren suben aquí
/* las anclas de los seis saberes: el centro de su cuerpo en la etapa 3 y su huella */
const PRUSIA_EX = { x: 15.3, y: 7.63, w: 1.85, d: 2.36 };          // 69 · la escuela de Prusia: el aula que suma pupitres en fila y el seminario detrás
const KINDER_EX = { x: 4.39, y: 9.99, w: 3.01, d: 3.33 };          // 71 · el kindergarten: los canteros, la ronda y la mesa de los dones
const LEY_EX = { x: 10.07, y: 15.02, w: 3.4, d: 1.96 };            // 72 · la ley: el cartel de la gratuita, la campana y la lista, el maestro en lugar del cura
const LECTURA_EX = { x: 8.69, y: 3.25, w: 2.08, d: 2.01 };         // 73 · el libro de lectura (Le Tour de la France par deux enfants), al fondo
const CONGRESO_EX = { x: 14.6, y: 4.0 };                           // 74 · el Congreso de 1889: dentro del Palacio (vitrinas y sala del congreso)
/* los pabellones de los países (el de Japón salió: expuso en secciones, decisiones del trío, consulta 2) */
const PABELLONES_EX = [
  { k: 'argentina', n: 'el pabellón argentino', x: 16.25, y: 10.4 },   // de hierro y vidrio (se inauguró el 25 de mayo de 1889): a su puerta espera el baúl de Sarmiento
  { k: 'chile', n: 'el pabellón de Chile', x: 6.0, y: 2.95 }
];
const ESPERA_SARMIENTO_EX = { x: 15.55, y: 11.72 };                 // el baúl de Sarmiento, a la puerta del pabellón argentino
const LUGAR_SARMIENTO_EX = { x: 15.55, y: 11.72 };                  // recibido, el baúl se queda ahí, abierto a quien pase
const KERGOMARD_EX = { x: 2.45, y: 8.6 };                           // el banco de la consejera, junto al kindergarten
/* EL SECRETO: la lucarna del café del Campo de Marte, encendida una noche de verano; al tocarla, la mesa de la terraza bajo el farol */
const CAFE_EX = { x: 10.85, y: 3.6 };
const VENTANA_CAFE_EX = { x: 11.05, y: 4.012, alto: 0.97 };
const FICHA_CAFE_EX = { emoji: '🏮', titulo: 'Una mesa bajo el farol', rol: 'un café junto al Campo de Marte', linea: 'Es tarde y el café ya cierra. En la mesa del rincón alguien olvidó tres cosas: un librito, un mandil doblado y un cartel.' };
/* los cuadernos: las cajas que la grúa baja al muelle (dos manchas del muelle bajo, libres de las pilas) y las que llegan a la
   escalinata del Palacio (la querencia de las luces) */
const CAJAS_EX = [{ x: 16.45, y: 12.0, r: 0.3 }, { x: 15.75, y: 13.15, r: 0.15 }, { x: 13.5, y: 6.75, r: 0.3 }];
/* adonde se va de noche: las salidas del tablero por las cruzadas, la puerta del café y la del pabellón argentino */
const HOGARES_EX = [[17.6, 9.2], [12.3, 2.3], [2.3, 12.5], [10.6, 4.4], [16.25, 11.6]];
function enTorreEx(x, y, m = 0) { const h = TORRE_EX.lado / 2 + m; return Math.abs(x - TORRE_EX.x) < h && Math.abs(y - TORRE_EX.y) < h; }
function enSenaEx(x, y) { const a = x + y; return a > SENA_EX.a0 && a < SENA_EX.a1 && !(Math.abs(x - y) < IENA_EX.ancho / 2); }
function enPalacioEx(x, y, m = 0) { const P = PALACIO_EX; return Math.abs(x - P.x) < P.w / 2 + m && Math.abs(y - P.y) < P.d / 2 + m; }
function enAguaEx(x, y) { return enSenaEx(x, y); }

/* ============================================================
   EL MAPA DEL MUNDO (el gesto). LOS OCHO y su ley (era10-plan): el estado de la ley de cada uno (0 sin ley · 1 a medias:
   solo gratuita u obligatoria · 2 las dos) al llegar, y lo que cambia con el reloj de las leyes (que corre de 1870 a 1889,
   no el año de las estaciones). `ninos`: cuántos maestros piden sus niños (la barra); `m0`/`ma0`: los maestros y las
   maestras que ya tiene; `tope`: cuántos acepta ANTES de su última ley (después, sus niños más tres: cada uno de más rinde
   menos); `ob0`: si al llegar la ley ya obliga (las leyes a medias dicen en su cuarto dato si obligan o solo son gratuitas); `via`: tren o vapor y `viaje`, los segundos del juego que tarda desde París (los días de cada viaje están por
   verificar en el plan: son del juego, no del calendario). `lon`/`lat`: dónde va en el mapa chico.
   ============================================================ */
const PAISES_EX = [
  { k: 'prusia', n: 'Prusia', ic: '🦅', via: 'tren', viaje: 22, ninos: 3, m0: 2, ma0: 0, tope: 4, ley0: 1, ob0: true, lon: 13.4, lat: 52.5,
    leyes: [[1888, 2, 'gratuita: la ley del 14 de junio de 1888 termina con el Schulgeld, lo que pagaban las familias']],
    dice: 'obligatoria desde hace más de un siglo (el reglamento de 1763); todavía se paga la escuela', nota: 'Horace Mann la visitó en 1843 y la contó en su Séptimo informe: el país que ya tiene casi todos sus maestros.' },
  { k: 'massachusetts', n: 'Massachusetts', ic: '⚓', via: 'vapor', viaje: 48, ninos: 3, m0: 2, ma0: 1, tope: 5, ley0: 2, lon: -71.1, lat: 42.4, leyes: [],
    dice: 'un estado de Estados Unidos, no un país: gratuita, y obligatoria desde 1852', nota: 'La escuela común de Horace Mann: ya tiene casi todos sus maestros, y muchas son maestras.' },
  { k: 'japon', n: 'Japón', ic: '🌸', via: 'vapor', viaje: 92, ninos: 3, m0: 0, ma0: 0, tope: 2, ley0: 0, lon: 139.7, lat: 35.7,
    leyes: [[1872, 1, 'obligatoria con el Gakusei, que ordena la escuela del país entero; todavía pagada', true]],
    dice: 'el viaje más largo, en vapor', nota: 'En 1873 llega David Murray, de Rutgers, a aconsejar al ministerio: los maestros también viajan hacia allá.' },
  { k: 'uruguay', n: 'Uruguay', ic: '☀️', via: 'vapor', viaje: 68, ninos: 3, m0: 0, ma0: 0, tope: 1, ley0: 0, lon: -56.2, lat: -34.9,
    leyes: [[1877, 2, 'gratuita y obligatoria: el decreto-ley de Educación Común de José Pedro Varela, del 24 de agosto de 1877']],
    dice: 'al otro lado del Río de la Plata', nota: 'La ley lleva el nombre de quien la empujó: la reforma de Varela.' },
  { k: 'inglaterra', n: 'Inglaterra', ic: '🏰', via: 'tren', viaje: 24, ninos: 3, m0: 1, ma0: 0, tope: 2, ley0: 0, lon: -0.1, lat: 51.5,
    leyes: [[1880, 1, 'obligatoria de los 5 a los 10 años (la ley Mundella); gratuita recién en 1891, después de esta época', true]],
    dice: 'en tren y en vapor, por el canal de la Mancha', nota: 'La ley Forster de 1870 crea escuelas donde faltan, pero no obliga a ir.' },
  { k: 'francia', n: 'Francia', ic: '🐓', via: 'tren', viaje: 12, ninos: 12, m0: 1, ma0: 0, tope: 2, ley0: 0, lon: 0.6, lat: 45.6,
    leyes: [[1881, 1, 'gratuita: la primera de las leyes Ferry, 1881'], [1882, 2, 'obligatoria y laica: la segunda ley Ferry, 1882']],
    dice: 'las escuelas de los departamentos, a un día de tren', nota: 'Las leyes Ferry: la escuela de la República, gratuita, obligatoria y laica.' },
  { k: 'argentina', n: 'Argentina', ic: '🌾', via: 'vapor', viaje: 72, ninos: 10, m0: 0, ma0: 0, tope: 2, ley0: 0, lon: -61.5, lat: -32.5,
    leyes: [[1884, 2, 'gratuita y obligatoria: la ley 1420, de 1884']],
    dice: 'el puerto de Buenos Aires, y la escuela que «argentiniza» al hijo del inmigrante', nota: 'Sarmiento trajo de Estados Unidos a 65 docentes: 61 maestras y 4 maestros.' },
  { k: 'chile', n: 'Chile', ic: '🏔️', via: 'vapor', viaje: 88, ninos: 3, m0: 1, ma0: 0, tope: 6, ley0: 1, lon: -70.6, lat: -33.4, leyes: [],
    dice: 'por el estrecho de Magallanes', nota: 'Gratuita desde 1860; la obligatoria llega en 1920, después de esta época. Rinde por ser gratuita.' }
];
const VIA_EX = { tren: '🚂', vapor: '🚢' };
const LEY_TXT_EX = ['sin ley', 'a medias', 'gratuita y obligatoria'];
/* LAS ZONAS GRISES (era10-plan): marcadas en el mapa y tocables, sin fila jugable, cada una con su frase, su lugar, su año y su
   fuente académica (Argelia y Hokkaido, del plan; la Patagonia, Indochina y Nueva Caledonia, buscadas en la tercera ronda:
   docs/balance-epoca10.md) */
const GRISES_EX = [
  { k: 'argelia', n: 'Argelia', lon: 3.0, lat: 36.5, dice: 'Colonia francesa: la escuela francesa llegó a pocos niños musulmanes, y la formación de maestros argelinos empieza en 1883.', fuente: 'Colonna, Instituteurs algériens, 1883-1939 (Presses de la FNSP, 1975).' },
  { k: 'hokkaido', n: 'Hokkaido', lon: 142.8, lat: 43.3, dice: 'La ley de «protección» de los antiguos aborígenes de Hokkaido (1899) da a los niños ainu escuelas aparte, en japonés.', fuente: 'la ley de 1899, art. 9; Frey, Ainu Schools and Education Policy in Nineteenth-Century Hokkaido, Japan (tesis doctoral, Universidad de Wisconsin-Madison, 2007).' },
  { k: 'patagonia', n: 'La Patagonia', lon: -68.5, lat: -45.5, dice: 'Tras la conquista militar de 1879, la ley 1420 (1884) lleva sus escuelas a los territorios de la Patagonia: tenían que hacer argentinos a los hijos de los pueblos sometidos.', fuente: 'Lusetti y Mecozzi, «Las escuelas de frontera: ¿construyeron argentinos?», Desde la Patagonia. Difundiendo saberes 7 (10), Universidad Nacional del Comahue, 2010.' },
  { k: 'indochina', n: 'Indochina', lon: 106.0, lat: 13.0, dice: 'Colonia francesa: la escuela francesa llegó a una minoría, y en los años treinta la mayoría de los niños seguía sin escuela.', fuente: 'Bezançon, Une colonisation éducatrice ? L\'expérience indochinoise (1860-1945) (L\'Harmattan, 2002).' },
  { k: 'caledonia', n: 'Nueva Caledonia', lon: 165.5, lat: -21.3, dice: 'Colonia francesa: desde 1885 los niños kanak van a una «escuela indígena», aparte de la de los colonos, que enseña en francés.', fuente: 'Salaün, L\'école indigène. Nouvelle-Calédonie, 1885-1945 (Presses universitaires de Rennes, 2005).' }
];
const PARIS_EX = { lon: 2.35, lat: 48.85 };
/* EL MAPA CHICO (solo orienta): equirrectangular de 75° N a 60° S, en un viewBox de 360 × 135. Los continentes, a mano y
   gruesos: no es un mapa para medir, es para saber dónde queda cada país */
function mapaXY(lon, lat) { return [lon + 180, 75 - lat]; }
const CONTINENTES_EX = [
  [[-165,65],[-140,70],[-100,72],[-80,73],[-62,60],[-55,50],[-66,45],[-75,38],[-81,31],[-80,25],[-90,29],[-97,26],[-97,18],[-88,15],[-83,9],[-78,8],[-85,12],[-92,15],[-105,20],[-112,30],[-118,34],[-124,40],[-124,48],[-135,58],[-150,60],[-165,62]],
  [[-45,60],[-20,70],[-22,75],[-60,75],[-55,65]],
  [[-78,8],[-60,10],[-50,0],[-35,-7],[-40,-22],[-48,-28],[-58,-35],[-65,-42],[-68,-53],[-73,-50],[-74,-40],[-71,-30],[-70,-18],[-77,-10],[-81,-3],[-78,2]],
  [[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[5,53],[9,55],[12,54],[20,55],[22,60],[18,63],[22,66],[28,71],[50,68],[70,73],[100,75],[140,72],[180,68],[180,62],[160,60],[142,52],[135,43],[127,39],[122,30],[120,22],[108,21],[106,10],[100,13],[103,1],[98,8],[92,21],[80,15],[77,8],[72,20],[66,25],[57,25],[56,24],[59,22],[52,16],[44,12],[43,17],[35,28],[34,31],[30,37],[26,40],[22,37],[19,41],[16,38],[12,44],[8,44],[3,43],[-1,37]],
  [[-17,21],[-16,12],[-8,4],[5,5],[9,4],[9,-1],[13,-8],[12,-17],[18,-34],[26,-34],[33,-26],[40,-15],[40,-3],[51,12],[44,11],[38,18],[33,30],[20,32],[10,37],[-5,36],[-10,30]],
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-28],[150,-37],[140,-38],[132,-32],[115,-34]],
  [[-5,50],[1,51],[2,53],[-2,57],[-5,58],[-6,55],[-3,54],[-5,52]],
  [[130,31],[135,34],[140,35],[141,40],[140,42],[142,45],[145,43],[141,41]]
];
