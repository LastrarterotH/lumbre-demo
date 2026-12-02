/* ============================================================
   09q-angicos
   Época 13 (la posguerra: televisión y alfabetización, 1950-1975, vista desde Angicos, en el sertón del Rio Grande do Norte,
   en el verano de 1963: las 40 horas de Freire; docs/era13-plan.md; en el viaje va entre Conwy y el futuro: ORDEN_TODAS en
   01-balance): la geometría que comparten el motor y Lumbre 3D, y los datos del gesto, ELEGIR LA PALABRA.
   EL TABLERO: el A de la hoja `juego3d/bocetos/angicos.html` (`juego3d/src/angicos/tablero.js`, `TABLEROS.A`), elegido: 16 × 16
   baldosas, x e y de 2 a 18 (la y del motor es la z del 3D); la cámara mira desde +x +y. La calle de tierra sube en diagonal
   desde la esquina del frente hasta la plaza de la Matriz, al fondo, con el Pico do Cabugi detrás; a media calle, la sala del
   círculo; los cuatro círculos del gesto (la casa, el árbol, la cárcel, el patio) y el MURAL de las familias, el marcador de
   progreso. Las anclas son las de la hoja (sus «Aquí: … en (x, z)»). 1 = una baldosa.
   ============================================================ */
const MATRIZ_AN = { x: 6.9, y: 6.9, w: 3.6, d: 3.0, alto: 3.4 };   // la Matriz de São José en su plaza: el héroe (no se camina)
const MURAL_AN = { x: 9.7, y: 4.1 };                              // el mural de las familias silábicas: el marcador de progreso
const SALA_AN = { x: 8.6, y: 8.3 };                               // 126 · la sala del círculo (elegir la palabra: el modal #palabra)
const HORA40_AN = { x: 12.8, y: 6.7 };                            // 128 · la plaza de la hora 40, con su estrado
const ESCUCHAR_AN = { x: 4.5, y: 8.7 };                           // 124 · escuchar al pueblo (el levantamiento del universo vocabular)
const CAMPANA_AN = { x: 4.0, y: 11.9 };                           // 123 · la campaña y la cartilla (la escuela aislada de 1947)
const FICHAS_AN = { x: 4.0, y: 16.2 };                            // 125 · las fichas de cultura
const PASOS_AN = { x: 15.5, y: 5.0 };                             // 127 · pasos chicos (la herencia de Skinner)
const FERIA_AN = { x: 14.0, y: 3.8 };                             // la feria del sábado
const GUERRA_AN = { x: 16.3, y: 7.8 };                            // Marcos Guerra, el consejero
const ESPERA_FREIRE_AN = { x: 16.0, y: 6.3 };                     // Paulo Freire llega por el camino de Natal, de visita desde Recife
const LUGAR_FREIRE_AN = { x: 9.6, y: 9.6 };                       // donde se queda, recibido: junto a la sala del círculo
const MATERIAL_AN = { x: 12.4, y: 16.9 };                         // las palabras (el material), a mano del pulgar
const SECRETO_AN = { x: 8.5, y: 17.0 };                           // el secreto: la última casa, la que da a la caatinga (al caer la tarde, en la seca)
const FICHA_BENZEDEIRA_AN = { emoji: '🌿', titulo: 'El corredor de la última casa', rol: 'al caer la tarde, en la seca', linea: 'El corredor da a la caatinga. Dicen que al caer la tarde, en la seca, una anciana se sienta aquí con un ramo verde y habla tan bajo que no se oye qué dice.' };
const HOGARES_AN = [[6.2, 15.4], [10.6, 18.2], [15.2, 13.0], [12.0, 11.4], [17.0, 15.2]];
/* LOS CUATRO CÍRCULOS DEL GESTO (la hoja: rótulo y puerta) */
const CIRCULOS_AN = [
  { k: 'casa', n: 'el círculo de la casa', x: 5.5, y: 11.9, px: 7.5, py: 14.1 },
  { k: 'arbol', n: 'el círculo del árbol', x: 9.8, y: 13.9, px: 11.8, py: 16.1 },
  { k: 'carcel', n: 'el círculo de la cárcel', x: 14.1, y: 9.7, px: 16.1, py: 11.8 },
  { k: 'patio', n: 'el círculo del patio', x: 14.2, y: 14.2, px: 16.3, py: 16.3 }
];
/* LAS FAMILIAS SILÁBICAS: las simples (consonante y vocal) y las trabadas (difíciles) */
const FAMILIAS_AN = ['b', 'p', 't', 'd', 'f', 'v', 'm', 'n', 'l', 's', 'c', 'g', 'j', 'r', 'ch', 'lh', 'nh', 'ão', 'tr'];
const DIFICILES_AN = ['ch', 'lh', 'nh', 'ão', 'tr'];
const NOMBRE_FAMILIA_AN = f => f === 'ão' ? 'ão' : f + 'a ' + f + 'e ' + f + 'i ' + f + 'o ' + f + 'u';
/* LAS PALABRAS (portugués, su traducción, sus familias, lo que pesa en la vida del pueblo y de dónde salió). Solo «belota» y
   «voto» están confirmadas en Angicos; las de la lista del levantamiento que cita la prensa (chuva, inverno, esmola, promessa,
   medo, coragem) van con su peso; las demás son ejemplos del método (docs/era13-plan.md, «Datos por verificar») */
const PALABRAS_AN = [
  { w: 'belota', es: 'la borla de la hamaca', f: ['b', 'l', 't'], peso: 2, de: 'el levantamiento' },
  { w: 'tijolo', es: 'ladrillo', f: ['t', 'j', 'l'], peso: 2, de: 'la obra' },
  { w: 'chuva', es: 'lluvia', f: ['ch', 'v'], peso: 2, de: 'el açude' },
  { w: 'voto', es: 'voto', f: ['v', 't'], peso: 2, de: 'los coordinadores' },
  { w: 'povo', es: 'pueblo', f: ['p', 'v'], peso: 2, de: 'la plaza' },
  { w: 'inverno', es: 'invierno (las lluvias)', f: ['n', 'v', 'r'], peso: 2, de: 'el levantamiento' },
  { w: 'medo', es: 'miedo', f: ['m', 'd'], peso: 2, de: 'la cárcel' },
  { w: 'coragem', es: 'coraje', f: ['c', 'r', 'g'], peso: 1, de: 'el levantamiento' },
  { w: 'esmola', es: 'limosna', f: ['s', 'm', 'l'], peso: 1, de: 'el levantamiento' },
  { w: 'promessa', es: 'promesa', f: ['p', 'r', 'm', 's'], peso: 1, de: 'el levantamiento', trab: 'pr' },   // `trab`: una sílaba trabada que no es familia del mural (pro-mes-sa): la tarjeta es difícil igual
  { w: 'feira', es: 'feria', f: ['f', 'r'], peso: 1, de: 'la feria' },
  { w: 'panela', es: 'olla', f: ['p', 'n', 'l'], peso: 1, de: 'las casas' },
  { w: 'cana', es: 'caña', f: ['c', 'n'], peso: 1, de: 'el campo' },
  { w: 'vaca', es: 'vaca', f: ['v', 'c'], peso: 1, de: 'el campo' },
  { w: 'milho', es: 'maíz', f: ['m', 'lh'], peso: 1, de: 'el campo' },
  { w: 'farinha', es: 'harina', f: ['f', 'r', 'nh'], peso: 1, de: 'la feria' },
  { w: 'trabalho', es: 'trabajo', f: ['tr', 'b', 'lh'], peso: 2, de: 'la obra' },
  { w: 'sertão', es: 'el sertón', f: ['s', 'r', 't', 'ão'], peso: 2, de: 'la feria' },
  { w: 'salário', es: 'salario', f: ['s', 'l', 'r'], peso: 2, de: 'la obra' },
  { w: 'sapato', es: 'zapato', f: ['s', 'p', 't'], peso: 0, de: 'afuera' },
  { w: 'bola', es: 'pelota', f: ['b', 'l'], peso: 0, de: 'afuera' },
  { w: 'dedo', es: 'dedo', f: ['d'], peso: 0, de: 'afuera' },
  { w: 'gato', es: 'gato', f: ['g', 't'], peso: 0, de: 'afuera' },
  { w: 'mala', es: 'maleta', f: ['m', 'l'], peso: 0, de: 'afuera' },
  { w: 'janela', es: 'ventana', f: ['j', 'n', 'l'], peso: 0, de: 'afuera' },
  { w: 'fogo', es: 'fuego', f: ['f', 'g'], peso: 1, de: 'las fogatas de San Juan' }
];
/* la cartilla: abre las familias en un orden perfecto, una por noche, sin peso (la cartilla de la campaña de 1947) */
const ORDEN_CARTILLA_AN = ['b', 'p', 't', 'd', 'f', 'v', 'm', 'n', 'l', 's', 'c', 'g', 'j', 'r', 'ch', 'lh', 'nh', 'ão', 'tr'];
function enMatrizAn(x, y, m = 0) { const M = MATRIZ_AN; return Math.abs(x - M.x) < M.w / 2 + m && Math.abs(y - M.y) < M.d / 2 + m; }
