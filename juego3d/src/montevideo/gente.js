/* ============================================================
   montevideo/gente · fila 4 de la hoja: LA GENTE CON NOMBRE, LA HERENCIA, EL SECRETO Y EL CIERRE (docs/era20-plan.md,
   «La consejería», «El pensador», «Los visitantes y las herencias», «El material», «El secreto» y «El cierre»)
   Las personas con ficha: MIGUEL BRECHNER (el ingeniero que presidió el Plan Ceibal: traje sin corbata y una laptop verde
   bajo el brazo; persona real, sin rasgos exagerados), LA MAESTRA DEL BARRIO (nombre inventado y declarado en su ficha:
   túnica blanca, bolso, el celular en la mano; en 2020, con tapabocas) y los tipos del kit en situaciones de la época: tres
   hermanos con un solo celular, una abuela con la radio y un niño que le enseña a su abuelo a usar la laptop.
   Los objetos: LA PANTALLA DEL REMIX (bloques de colores encajados, genérica y sin logotipos: la herencia de Mitchel
   Resnick), las láminas de las fichas (Mitra, Khan, los cursos masivos, Negroponte: son láminas, no figuras), los datos
   (el material de la época) y el cuadernillo y la canasta con su ficha.
   EL SECRETO (desde el 2026-12-01; antes «lo que enseña un desconocido»): las ofrendas a Iemanjá, una noche de verano en la
   playa de la rambla (las piezas viven en playa.js): gente de blanco, altares chicos con sandías y flores, velas en pocitos,
   tambores y los barquitos con su vela que se van por el agua.
   EL CIERRE: un cuarto en silencio, una mesa, la laptop encendida con la barra de búsqueda y una pregunta escrita (un
   porqué de niño), el cursor parpadeando y ninguna respuesta; la silla vacía, el termo, el tapabocas en la pared.
   Lo firme: Brechner presidió el Plan Ceibal desde su inicio y lo dejó en 2020 (el plan; la fecha exacta y su sucesor, por
   confirmar); Resnick y Scratch (2007); Mitra, Kalkaji, 1999; Khan Academy, 2008; los MOOC, 2012; Negroponte y la XO,
   2005. Lo estimado (dicho en las fichas): la ropa y el aspecto de Brechner (no se hallaron imágenes que describan cómo
   vestía), las escenas de la casa, la pregunta del cierre (el plan no la fija: van dos, a y b).
   Exporta para el juego (todas devuelven un Group; las personas se animan con animarTodo y llevan userData.ficha):
     brechner(K, x, z, giro, op)                        maestraBarrio(K, x, z, giro, { tapabocas, ...op })
     hermanosCelular(K, x, z, giro)                     abuelaRadio(K, x, z, giro)       ninoAbuelo(K, x, z, giro)
     pantallaRemix(K, { s })                            placa{Mitra, Khan, Mooc, Negroponte}(K)     datos(K)
     cuadernilloFicha(K)   canastaFicha(K)
     escenaSecreto(K)                                   (userData.ofrendas, .playa; luz LUCES_NOCHE)
     escenaCierre(K, { pregunta })                      (userData.pantalla, .cursor, .pregunta; luz LUCES_NOCHE)
     PREGUNTAS = { a, b }, FICHA_SECRETO, FILA, opciones(K)
   ============================================================ */
import * as THREE from 'three';
import {
  MV, pon, r2, O, h3, propia, textura, fundir, animarTodo, brillo, lamina, silla, mesa, suelo, franja, vereda, xo, celular,
  radio, termoMate, cuadernillo, canasta, tapabocas as tapabocasColgado, gente, texMuro, matRep, matGranito, LUCES,
} from './comun.js';
import { playaRambla, ofrendasIemanja, marcoRecto, NIVEL as NIVEL_RIO } from './playa.js';

export { gente, LUCES };

export const FILA = {
  titulo: '4 · La gente con nombre, la herencia, el secreto y el cierre', lista: true, clase: 'ancha', propio: true,
  sub: 'Brechner y la maestra del barrio (la consejería que cambia de mano), las situaciones de la época, la herencia de Resnick con su pantalla de bloques, los visitantes en sus láminas (Mitra, Khan, los cursos masivos, Negroponte), el secreto de las ofrendas a Iemanjá en la playa y la última imagen: una pregunta sin respuesta',
};

/* la luz de la noche de las dos escenas (la de la hoja, un poco levantada para que se lean los cuartos) */
export const LUCES_NOCHE = { ...LUCES.noche, cielo: ['#8c9bd0', '#5a5270', 1.25], sol: ['#c0cdf6', 0.85] };

/* las dos preguntas del cierre (el plan no fija la suya: a es un porqué de niño, de la rambla; b, la de quien aprende pidiendo ayuda) */
export const PREGUNTAS = { a: '¿Por qué se mueve el mar?', b: '¿Quién me explica cómo se hace?' };

/* ---------- las fichas ---------- */
const FICHAS = {
  brechner: { titulo: 'Miguel Brechner, el consejero hasta el cierre de las escuelas', texto: 'Ingeniero, presidió el Plan Ceibal y lo dejó en 2020 (la fecha exacta y quién lo sucedió, por confirmar). Es la voz de "una laptop por niño": aconseja hasta que las escuelas cierran, se despide con una línea y la voz pasa a una maestra del barrio. Es una persona real y se lo muestra con respeto. Estimado: su ropa y su aspecto, y la laptop bajo el brazo; no se hallaron imágenes que describan cómo vestía.' },
  maestra: { titulo: 'La maestra Inés (nombre inventado)', texto: 'Inés no existe: es un nombre inventado para las maestras de 2020 que sostuvieron la escuela con su celular, por WhatsApp, por la radio o casa por casa. Desde el cierre de las escuelas aconseja ella. En 2020 camina con tapabocas. La túnica blanca y el bolso son lo que se recuerda de una maestra de escuela pública.' },
  hermanos: { titulo: 'Tres hermanos y un solo celular', texto: 'En muchas casas había un celular para todos: llegaba la tarea y se turnaban para leerla. En el juego, esa casa lleva el icono del celular con la marca "compartido": dice qué llega a esa casa, nunca qué le falta a la familia. La escena es estimada, no un dato medido.' },
  abuela: { titulo: 'La radio donde la red no llega', texto: 'Donde no llegaba internet, la lección también salió por la radio y por la tele. En el juego, un envío solo llega a esas casas si sale también por ese medio (desde el saber 5). La abuela con su radio es una escena imaginada.' },
  abuelo: { titulo: 'El niño que enseña a su abuelo', texto: 'Con las laptops de Ceibal, muchos niños llegaron a su casa sabiendo algo que sus mayores no: enseñaron a abrirla, a buscar, a escribir. Es una escena cotidiana imaginada, no un dato medido.' },
  remix: { titulo: 'El remix (herencia de Mitchel Resnick)', texto: 'Resnick, del MIT, creó con su grupo el lenguaje Scratch (2007): el niño arma su programa con bloques de colores que encajan y lo comparte en una comunidad donde otros lo toman y lo rehacen (el remix). Llega como herencia con el saber 4: no se encontró una visita suya a Uruguay. La pantalla es genérica, sin logotipos. ⚖️ En el juego el remix multiplica lo que pasa entre los conectados, y tienta a olvidar la orilla.' },
  mitra: { titulo: 'El agujero en la pared (Sugata Mitra, 1999)', texto: 'En Kalkaji, Nueva Delhi, se empotró una computadora en un muro y los niños de la calle aprendieron a usarla solos. Herencia de la ficha de Wikipedia. ⚖️ Sus tesis están discutidas: se criticó que sobrevaloraba lo que los niños aprenden sin guía (Arora, 2010; datos de la publicación, por verificar).' },
  khan: { titulo: 'La clase grabada (Sal Khan, 2008)', texto: 'Sal Khan grabó lecciones de matemática en video para que cualquiera las viera cuando quisiera, y de ahí nació Khan Academy (2008). ⚖️ La clase grabada llega a todos los que están conectados, y solo a ellos.' },
  mooc: { titulo: 'Los cursos masivos en línea (2012)', texto: 'Se llamó "el año de los MOOC": universidades abrían cursos para miles de personas a la vez. ⚖️ La promesa era la mejor clase para todo el mundo; las tasas de terminación fueron bajas (la cifra, por verificar).' },
  negroponte: { titulo: 'Una laptop por niño (Nicholas Negroponte, 2005)', texto: 'Negroponte, del MIT Media Lab, presentó en 2005 la laptop XO de One Laptop per Child: verde y blanca, con sus dos antenas como orejas. Ceibal la llevó a las escuelas de Uruguay desde 2007. Si él estuvo en Villa Cardal, por verificar.' },
  datos: { titulo: 'Los datos, el material de la época', texto: 'Nacen donde hay señal (la antena de la escuela, la vereda de la escuela y el cibercafé) y se recogen como luces. Pagan los saberes y las visitas: el saldo del celular de la maestra. Al llegar a Montevideo hay pocos: el barrio de 1995 tiene un solo cibercafé.' },
  cuadernillo: { titulo: 'El cuadernillo de papel', texto: 'En 2020 la escuela llegó también en papel, para las casas donde la red no llegaba. Que se entregara en la misma fila que la comida es una licencia de este juego.' },
  canasta: { titulo: 'La canasta de alimentos', texto: 'Las escuelas siguieron dando de comer como centros de distribución (UNICEF Uruguay), con viandas, vales o canastas según el momento.' },
};
export const FICHA_SECRETO = { titulo: 'Las ofrendas a Iemanjá', texto: 'Cada 2 de febrero, al caer la tarde, la playa Ramírez se llena de gente vestida de blanco: pequeños altares en la arena con sandías, flores, pop y frutas, velas encendidas en pocitos y tambores; ya de noche, las ofrendas se entregan al agua en barquitos con velas. Es una religión viva, el afroumbandismo, que se aprende por etapas, de quien inicia a quien es iniciado. Frente a la playa, en la rambla, el monumento a Iemanjá (1994, por iniciativa del movimiento afroumbandista).' };
export const FICHA_CIERRE = { titulo: 'La pregunta abierta', texto: 'La escuela volvió, algunas ventanas no se encendieron más y la red quedó. La última imagen es un porqué escrito en la barra de búsqueda, con el cursor parpadeando y ninguna respuesta. Esta época termina en 2020 y no la responde: la deja abierta.' };
const fichar = (o, f) => { o.userData.ficha = f; return o; };

/* ---------- las personas ---------- */
const persona = (K, x, z, giro, op, tipo, extra, ficha) => {
  const { semilla = 0, pose = 'quieto', e = {}, ...resto } = op || {};
  const g = gente(K, x, z, giro, { tipo, semilla, pose, e, ...extra, ...resto });
  g.userData.ficha = ficha; return g;
};
const tronco = g => g.userData.persona.cabeza.parent;

/* MIGUEL BRECHNER: traje gris sin corbata (el cuello de la camisa abierto), el pelo corto entrecano, sin rasgos exagerados;
   la laptop verde cerrada bajo el brazo. */
export function brechner(K, x = 0, z = 0, giro = 0, op = {}) {
  const traje = '#4d5563';
  const g = persona(K, x, z, giro, { semilla: 4, ...op }, 'padre', { ropa: 'corta', sinFlecos: true, colorRopa: traje, pantalon: '#3b414d', zapato: '#2a2420', piel: 0, pelo: 'corto', colorPelo: '#a09c94', barba: false }, FICHAS.brechner);
  const t = tronco(g);
  pon(t, K.malla(K.caja(0.1, 0.17, 0.012), '#f4f2ec', O(0.0006)), 0, 0.34, 0.172);                              // la camisa abierta en V
  for (const s of [-1, 1]) { const s1 = K.malla(K.caja(0.06, 0.2, 0.014), '#3c4350', O(0.0006)); s1.position.set(s * 0.075, 0.32, 0.176); s1.rotation.z = s * 0.28; t.add(s1); }   // las solapas
  if (op.laptop !== false) { const l = xo(K, { abierta: false, s: 1.7 }); l.rotation.set(0, 0, Math.PI / 2); l.position.set(0.01, -0.1, 0.1); g.userData.persona.sostener(l, 'I'); }
  return g;
}
/* LA MAESTRA DEL BARRIO: la túnica blanca, el bolso al hombro (en la mano que cuelga) y el celular en la otra; en 2020, con tapabocas */
export function maestraBarrio(K, x = 0, z = 0, giro = 0, op = {}) {
  const { tapabocas = false, ...resto } = op;
  const g = persona(K, x, z, giro, { semilla: 3, lleva: 'celular', tapabocas, ...resto }, 'maestra', {}, FICHAS.maestra);
  const bolso = new THREE.Group(); bolso.position.set(0.02, -0.12, 0.0);
  pon(bolso, K.malla(K.caja(0.2, 0.15, 0.075), '#8a5a3a', O(0.0012)), 0, 0, 0);
  pon(bolso, K.malla(K.caja(0.2, 0.03, 0.08), '#6e4630', { sinTinta: true }), 0, 0.075, 0);
  g.userData.persona.sostener(bolso, 'I');
  return g;
}
/* TRES HERMANOS CON UN SOLO CELULAR: se juntan alrededor de la mayor, que lo sostiene, y miran la pantalla */
export function hermanosCelular(K, x = 0, z = 0, giro = 0) {
  const g = new THREE.Group(), R = 0.2;
  [['ninaCasa', 2, 90, true], ['ninoCasa', 4, 215, false], ['ninaCasa', 6, 330, false]].forEach(([t, s, grados, lleva]) => {
    const a = grados * Math.PI / 180, px = Math.sin(a) * R, pz = Math.cos(a) * R;
    g.add(persona(K, px, pz, Math.atan2(-px, -pz), { semilla: s, lleva: lleva ? 'celular' : null }, t, {}, FICHAS.hermanos));
  });
  g.position.set(x, 0, z); g.rotation.y = giro; g.userData.ficha = FICHAS.hermanos; return g;
}
/* LA ABUELA CON LA RADIO: sentada en su silla, con el mate, y la radio sobre una mesita a su lado */
export function abuelaRadio(K, x = 0, z = 0, giro = 0) {
  const g = new THREE.Group(), s = silla(K, { color: '#c8b48a' }); g.add(s);
  g.add(persona(K, 0, 0, 0, { semilla: 4, pose: 'sentado', lleva: 'mate', e: { asiento: 0.205 } }, 'abuela', {}, FICHAS.abuela));
  const m = mesa(K, { w: 0.2, d: 0.2, h: 0.22 }); m.position.set(0.34, 0, 0.04); g.add(m);
  const r = radio(K); r.scale.setScalar(1.6); r.position.set(0.34, 0.225, 0.04); r.rotation.y = -1.2; g.add(r);
  g.position.set(x, 0, z); g.rotation.y = giro; g.userData.ficha = FICHAS.abuela; return g;
}
/* EL NIÑO QUE LE ENSEÑA A SU ABUELO: la mesa con la laptop abierta; el abuelo sentado de un lado, el niño de pie del otro, señalando */
export function ninoAbuelo(K, x = 0, z = 0, giro = 0) {
  const g = new THREE.Group(), m = mesa(K, { w: 0.6, d: 0.36, h: 0.38 }); g.add(m);
  const l = xo(K, { s: 1.5 }); l.position.set(0, 0.384, 0); g.add(l);
  const s = silla(K, { color: '#c8b48a' }); s.position.set(-0.4, 0, 0.14); s.rotation.y = 1.86; g.add(s);
  g.add(persona(K, -0.4, 0.14, 1.86, { semilla: 5, pose: 'sentado', e: { asiento: 0.205 } }, 'abuelo', {}, FICHAS.abuelo));
  g.add(persona(K, 0.4, 0.12, -1.88, { semilla: 2, pose: 'senal' }, 'nino', {}, FICHAS.abuelo));
  g.position.set(x, 0, z); g.rotation.y = giro; g.userData.ficha = FICHAS.abuelo; return g;
}

/* ---------- las pantallas (lienzos) ---------- */
const MATS = new WeakMap();
const cache = (K, clave, f) => { let m = MATS.get(K); if (!m) MATS.set(K, m = new Map()); if (!m.has(clave)) m.set(clave, f()); return m.get(clave); };
const matPantalla = (K, clave, tex, k = 0.85) => cache(K, 'p' + clave, () => K.matMapa(tex, { emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: k }));
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const FUENTE = '"Avenir Next","Segoe UI",Helvetica,Arial,sans-serif';

/* LOS BLOQUES: la pila de bloques de colores encajados (con su pestaña arriba y su muesca abajo), genéricos */
function bloque(g, x, y, w, h, color, { sombra = '#0003' } = {}) {
  g.fillStyle = color; rr(g, x, y, w, h, 3); g.fill();
  g.fillRect(x + 6, y - 3, 12, 4); g.fillStyle = sombra; g.fillRect(x, y + h - 3, w, 3);
}
const texRemix = () => textura('mv-remix', 192, 144, (g, w, h) => {
  g.fillStyle = '#f2f5fa'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#e1e7f0'; g.fillRect(0, 0, w, 14); g.fillStyle = '#5b8ad8'; g.fillRect(4, 4, 28, 6);
  g.fillStyle = '#e8edf5'; g.fillRect(0, 14, 22, h - 14);
  ['#ffab19', '#4c97ff', '#9966ff', '#59c059', '#ff6680'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(11, 28 + i * 16, 5, 0, 7); g.fill(); });
  // la pila de la izquierda y su remix (la misma pila con dos bloques cambiados), unidas por una flecha
  const pila = (x, y, cs) => cs.forEach((c, i) => bloque(g, x, y + i * 17, 58, 14, c));
  pila(32, 26, ['#ffab19', '#4c97ff', '#4c97ff', '#9966ff', '#59c059']);
  pila(120, 26, ['#ffab19', '#4c97ff', '#ff6680', '#9966ff', '#ff6680']);
  g.strokeStyle = '#7a8aa0'; g.lineWidth = 2; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(94, 52); g.lineTo(114, 52); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#7a8aa0'; g.beginPath(); g.moveTo(118, 52); g.lineTo(110, 47); g.lineTo(110, 57); g.fill();
  g.strokeStyle = '#ff6680'; g.lineWidth = 2; for (const y of [60, 94]) { g.beginPath(); g.arc(150, y + 7, 40, 0, 0); g.stroke(); rr(g, 118, y - 2, 62, 18, 4); g.stroke(); }
  // el escenario con la figura que se mueve (un círculo y un triángulo, sin personajes con marca)
  g.fillStyle = '#ffffff'; g.fillRect(32, 118, 148, 22); g.strokeStyle = '#c8d2e0'; g.strokeRect(32.5, 118.5, 147, 21);
  g.fillStyle = '#59c059'; g.beginPath(); g.arc(70, 129, 7, 0, 7); g.fill(); g.fillStyle = '#ff6680'; g.beginPath(); g.moveTo(140, 136); g.lineTo(148, 122); g.lineTo(156, 136); g.fill();
});
/* LA PANTALLA DEL REMIX: una laptop abierta con la pantalla de bloques (la herencia de Resnick); s: la escala de la laptop */
export function pantallaRemix(K, { s = 2.2 } = {}) {
  const g = new THREE.Group(), l = xo(K, { s }); l.userData.pantalla.material = matPantalla(K, 'remix', texRemix());
  g.add(l); l.userData.pantalla.userData.ficha = FICHAS.remix; g.userData.pantalla = l.userData.pantalla;
  return fichar(g, FICHAS.remix);
}

/* LAS LÁMINAS: un tablero con su dibujo sobre dos patas (son láminas, no figuras) */
function placa(K, clave, tex, ficha, { w = 0.58, h = 0.42 } = {}) {
  const g = new THREE.Group(), y0 = 0.34;
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.012, 0.014, y0 + 0.06, 5), '#6a5a48', { sinTinta: true }), s * (w / 2 - 0.05), (y0 + 0.06) / 2, 0);
  pon(g, K.malla(K.caja(r2(w + 0.04), r2(h + 0.04), 0.025), '#7a6650', O(0.0012)), 0, y0 + h / 2, 0);
  const l = lamina(K, cache(K, 'placa' + clave, () => K.matMapa(tex)), w, h); l.position.set(0, y0 + h / 2, 0.0135); g.add(l);
  g.userData.placa = clave + 'Mvd';   // en el juego, la lámina se toca y abre su ficha (FICHAS_FIJAS mitraMvd, khanMvd, moocMvd, negroponteMvd)
  return fichar(g, ficha);
}
const subtitulo = (g, w, h, txt) => { g.fillStyle = 'rgba(30,30,38,0.72)'; g.fillRect(0, h - 22, w, 22); g.fillStyle = '#fff'; g.font = `bold 15px ${FUENTE}`; g.textAlign = 'center'; g.fillText(txt, w / 2, h - 7); g.textAlign = 'left'; };
const texMitra = () => textura('mv-lamina-mitra', 192, 136, (g, w, h) => {
  g.fillStyle = '#c9a279'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) { g.fillStyle = h3(r, c, 4) > 0.5 ? '#b98a60' : '#d2ad84'; g.fillRect(c * 22 + (r % 2) * 11 - 11, r * 11, 20, 9); }
  g.fillStyle = '#2d2a28'; rr(g, 62, 18, 70, 52, 4); g.fill(); g.fillStyle = '#7ab0ff'; rr(g, 67, 23, 60, 42, 3); g.fill();
  g.fillStyle = '#e8f2ff'; g.fillRect(74, 32, 24, 4); g.fillRect(74, 40, 40, 3); g.fillRect(74, 47, 32, 3);
  [[34, '#d9583a'], [96, '#3a7ac0'], [160, '#e8b83a']].forEach(([x, c], i) => { const y = 112 - (i % 2) * 4; g.fillStyle = '#4a342a'; g.beginPath(); g.arc(x, y - 22, 9, 0, 7); g.fill(); g.fillStyle = c; rr(g, x - 11, y - 12, 22, 28, 5); g.fill(); });
  subtitulo(g, w, h, 'Kalkaji, 1999');
});
const texKhan = () => textura('mv-lamina-khan', 192, 136, (g, w, h) => {
  g.fillStyle = '#2d4a3e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a44'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  g.lineWidth = 3; g.lineCap = 'round';
  g.strokeStyle = '#ffe27a'; g.beginPath(); g.moveTo(18, 100); g.lineTo(18, 30); g.lineTo(100, 30); g.stroke();
  g.strokeStyle = '#8fe0ff'; g.beginPath(); g.moveTo(24, 92); g.bezierCurveTo(44, 90, 56, 30, 96, 36); g.stroke();
  g.strokeStyle = '#ff9ec4'; g.beginPath(); g.moveTo(118, 30); g.lineTo(168, 30); g.moveTo(118, 46); g.lineTo(158, 46); g.moveTo(118, 62); g.lineTo(172, 62); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(142, 96, 15, 0, 7); g.fill(); g.fillStyle = '#2d4a3e'; g.beginPath(); g.moveTo(137, 88); g.lineTo(137, 104); g.lineTo(151, 96); g.fill();
  subtitulo(g, w, h, '2008');
});
const texMooc = () => textura('mv-lamina-mooc', 192, 136, (g, w, h) => {
  g.fillStyle = '#e8edf5'; g.fillRect(0, 0, w, h);
  const col = ['#d9583a', '#3a7ac0', '#e8b83a', '#5a9a5a', '#8a5ab0', '#e07aa0'];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = 8 + c * 46, y = 8 + r * 34, k = (r * 4 + c);
    g.fillStyle = col[k % col.length]; rr(g, x, y, 42, 26, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.moveTo(x + 17, y + 8); g.lineTo(x + 17, y + 18); g.lineTo(x + 26, y + 13); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y + 23, 42, 3); g.fillStyle = '#fff'; g.fillRect(x, y + 23, 42 * (k % 3 === 0 ? 0.5 : 0.12), 3);   // la barra de avance: casi vacía
  }
  subtitulo(g, w, h, '2012');
});
const texNegroponte = () => textura('mv-lamina-negroponte', 192, 136, (g, w, h) => {
  g.fillStyle = '#d9ecf5'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9dfd0'; g.fillRect(0, 96, w, 40);
  g.fillStyle = '#62bb3c'; rr(g, 28, 14, 20, 40, 5); g.fill(); rr(g, 144, 14, 20, 40, 5); g.fill();                   // las dos orejas
  g.fillStyle = '#f3f3ef'; rr(g, 40, 22, 112, 70, 8); g.fill(); g.fillStyle = '#62bb3c'; rr(g, 40, 22, 112, 70, 8); g.lineWidth = 4; g.strokeStyle = '#62bb3c'; g.stroke();
  g.fillStyle = '#9fd0ff'; rr(g, 52, 32, 88, 52, 4); g.fill(); g.fillStyle = '#fff'; g.fillRect(58, 40, 36, 5); g.fillRect(58, 49, 60, 3); g.fillRect(58, 56, 50, 3);
  g.fillStyle = '#f3f3ef'; rr(g, 30, 94, 132, 16, 4); g.fill(); g.strokeStyle = '#62bb3c'; g.stroke();
  subtitulo(g, w, h, '2005');
});
export const placaMitra = K => placa(K, 'mitra', texMitra(), FICHAS.mitra);
export const placaKhan = K => placa(K, 'khan', texKhan(), FICHAS.khan);
export const placaMooc = K => placa(K, 'mooc', texMooc(), FICHAS.mooc);
export const placaNegroponte = K => placa(K, 'negroponte', texNegroponte(), FICHAS.negroponte);

/* LOS DATOS (el material): el símbolo de la señal hecho luz, flotando sobre una baldosita; se mece despacio */
export function datos(K) {
  const g = new THREE.Group(), s = new THREE.Group(); s.userData.vivo = true; g.add(s);
  const azul = brillo(K, '#6ab4ff', 0.9);
  pon(g, K.malla(K.cilindro(0.1, 0.12, 0.03, 12), '#cfd6de', O(0.001)), 0, 0.015, 0);
  [0.07, 0.115, 0.16].forEach(R => { const a = K.malla(K.toro(R, 0.012, Math.PI / 2, 0.6), azul, { sinTinta: true }); a.position.y = 0.2; a.rotation.z = Math.PI / 4; s.add(a); });
  const p = K.malla(K.esfera(0.02, 0.5), azul, { sinTinta: true }); p.position.y = 0.2; s.add(p);
  s.userData.animar = t => { s.position.y = 0.01 * Math.sin(t * 1.4); };
  return fichar(g, FICHAS.datos);
}
export const cuadernilloFicha = K => { const g = new THREE.Group(), c = cuadernillo(K, { n: 4 }); c.scale.setScalar(2); g.add(c); return fichar(g, FICHAS.cuadernillo); };
export const canastaFicha = K => { const g = new THREE.Group(), c = canasta(K); c.scale.setScalar(1.7); g.add(c); return fichar(g, FICHAS.canasta); };

/* ---------- EL CUARTO (el diorama de las dos escenas nocturnas) ---------- */
const texTablones = () => textura('mv-tablones', 64, 64, (g, w, h) => {
  g.fillStyle = '#b08a5e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { g.fillStyle = h3(i, 7) > 0.5 ? 'rgba(255,240,210,0.12)' : 'rgba(60,40,20,0.1)'; g.fillRect(0, i * 16, w, 16); g.fillStyle = 'rgba(50,34,20,0.4)'; g.fillRect(0, i * 16, w, 1); g.fillRect(h3(i, 3) * w, i * 16, 1, 16); }
});
/* la noche que se ve por la ventana: el cielo, los techos del barrio y sus ventanas (azules las de las pantallas) */
const texNocheBarrio = (clave, { azules = 8, escuela = false, semilla = 1 } = {}) => textura('mv-noche-' + clave, 128, 96, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#10173a'); gr.addColorStop(0.7, '#2a3566'); gr.addColorStop(1, '#4a4a78'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) g.fillRect(h3(i, 1, semilla) * w, h3(i, 2, semilla) * 34, 1, 1);
  g.fillStyle = '#e8e4d0'; g.beginPath(); g.arc(100, 20, 6, 0, 7); g.fill(); g.fillStyle = '#10173a'; g.beginPath(); g.arc(103, 18, 5.5, 0, 7); g.fill();
  let n = 0;
  for (let i = 0; i < 9; i++) {
    const x = i * 15 - 4, top = 44 + h3(i, 5, semilla) * 22, ww = 17; g.fillStyle = i % 2 ? '#171c36' : '#1d2240'; g.fillRect(x, top, ww, h - top);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
      const on = h3(i, r * 2 + c, semilla + 9) < (azules / 14); if (on) n++;
      g.fillStyle = on ? (h3(i, c, 11) > 0.25 ? '#7ab0ff' : '#ffcf7a') : '#232a4a'; g.fillRect(x + 3 + c * 7, top + 5 + r * 9, 4, 5);
    }
  }
  if (escuela) { g.fillStyle = '#12172e'; g.fillRect(40, 38, 46, 58); g.fillRect(60, 28, 6, 12); g.fillStyle = '#232a4a'; for (let c = 0; c < 5; c++) { g.fillRect(44 + c * 8, 46, 5, 7); g.fillRect(44 + c * 8, 62, 5, 7); } }
});
const texReloj = (hh, mm) => textura(`mv-reloj-${hh}-${mm}`, 48, 48, (g, w, h) => {
  g.fillStyle = '#7a5a3c'; g.beginPath(); g.arc(24, 24, 23, 0, 7); g.fill(); g.fillStyle = '#f3efe2'; g.beginPath(); g.arc(24, 24, 19, 0, 7); g.fill();
  g.strokeStyle = '#3a3430'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = 1.5; g.beginPath(); g.moveTo(24 + Math.sin(a) * 15, 24 - Math.cos(a) * 15); g.lineTo(24 + Math.sin(a) * 17.5, 24 - Math.cos(a) * 17.5); g.stroke(); }
  const aguja = (a, L, lw) => { g.lineWidth = lw; g.beginPath(); g.moveTo(24, 24); g.lineTo(24 + Math.sin(a) * L, 24 - Math.cos(a) * L); g.stroke(); };
  aguja(((hh % 12) + mm / 60) / 12 * 6.283, 10, 3); aguja(mm / 60 * 6.283, 15, 2);
});
const matMuroN = (K, color) => cache(K, 'muroN' + color, () => K.matMapa(texMuro(color)));

/* el cuarto abierto al frente: el piso de tablones, el muro de atrás con su ventana y el de la izquierda; el origen es el
   centro del piso. → { g, W, D, H, hueco } */
function cuarto(K, { W, D, H, muro, ventana, tex, esp = 0.07, hx = -0.2, hy = 0.74, hw = 0.7, hh = 0.56 }) {
  const g = new THREE.Group(), m = matMuroN(K, muro);
  pon(g, K.malla(K.caja(r2(W + 2 * esp), 0.12, r2(D + esp)), '#5f5246', O(0.004)), 0, -0.06, -esp / 2);
  pon(g, K.malla(K.caja(r2(W), 0.016, r2(D)), matRep(K, 'mv-tablones', texTablones(), W / 0.4, D / 0.4), { sinTinta: true }), 0, 0.008, 0);
  const zb = -D / 2 - esp / 2, pieza = (w, h, x, y) => pon(g, K.malla(K.caja(r2(w), r2(h), esp), m, O(0.003)), x, y, zb);
  pieza(W + 2 * esp, hy - hh / 2, 0, (hy - hh / 2) / 2);
  pieza(W + 2 * esp, H - (hy + hh / 2), 0, (hy + hh / 2 + H) / 2);
  const xl = -W / 2 - esp, xr = W / 2 + esp, al = hx - hw / 2, ar = hx + hw / 2;
  pieza(al - xl, hh, (xl + al) / 2, hy); pieza(xr - ar, hh, (ar + xr) / 2, hy);
  pon(g, K.malla(K.caja(esp, H, r2(D)), m, O(0.003)), -W / 2 - esp / 2, H / 2, 0);                                // el muro de la izquierda
  pon(g, K.malla(K.caja(r2(W + esp), 0.04, esp + 0.02), '#efe9dd', O(0.001)), -esp / 2, H + 0.02, zb);              // los remates
  pon(g, K.malla(K.caja(esp + 0.02, 0.04, r2(D)), '#efe9dd', O(0.001)), -W / 2 - esp / 2, H + 0.02, 0);
  pon(g, K.malla(K.caja(r2(W), 0.07, 0.02), '#efe9dd', { sinTinta: true }), 0, 0.045, -D / 2 + 0.01);              // el zócalo
  pon(g, K.malla(K.caja(0.02, 0.07, r2(D)), '#efe9dd', { sinTinta: true }), -W / 2 + 0.01, 0.045, 0);
  // la ventana: el vidrio con la noche, el marco, el travesaño y el alféizar
  const t = tex, p = new THREE.Mesh(propia(new THREE.PlaneGeometry(hw, hh)), K.matMapa(t, { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.9 })); p.position.set(hx, hy, zb + 0.005); g.add(p);
  const marco = '#f1ece0';
  for (const [w, h, x, y] of [[hw + 0.06, 0.03, hx, hy + hh / 2], [hw + 0.06, 0.03, hx, hy - hh / 2], [0.03, hh, hx - hw / 2, hy], [0.03, hh, hx + hw / 2, hy], [0.02, hh, hx, hy], [hw, 0.02, hx, hy + 0.06]]) pon(g, K.malla(K.caja(r2(w), r2(h), 0.03), marco, O(0.0008)), x, y, -D / 2 + 0.005);
  pon(g, K.malla(K.caja(r2(hw + 0.12), 0.025, 0.07), marco, O(0.001)), hx, hy - hh / 2 - 0.025, -D / 2 + 0.03);
  g.userData.hueco = [hx, hy, -D / 2];
  return { g, W, D, H };
}
/* la túnica colgada de un gancho en el muro de la izquierda (la de la escuela, con su moña) */
function tunicaColgada(K, y = 0.72, z = 0.12) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.025, 0.012, 0.012), '#8a6a3a', { sinTinta: true }), 0.02, 0.17, 0);
  pon(g, K.malla(K.caja(0.022, 0.3, 0.2), MV.tunica, O(0.0008)), 0.035, 0, 0);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.022, 0.12, 0.05), MV.tunica, O(0.0008)), 0.035, 0.08, s * 0.12).rotation.x = -s * 0.3;
  pon(g, K.malla(K.caja(0.03, 0.04, 0.07), MV.mona, { sinTinta: true }), 0.05, 0.1, 0);
  g.position.set(0, y, z); return g;
}
const relojPared = (K, hh, mm) => { const l = new THREE.Mesh(propia(new THREE.CircleGeometry(0.09, 20)), K.matMapa(texReloj(hh, mm))); return l; };

/* ---------- EL SECRETO: las ofrendas a Iemanjá (las piezas de playa.js, en un muro recto) ---------- */
export function escenaSecreto(K) {
  const g = new THREE.Group(), M = marcoRecto();
  // el muro de la rambla (la cara del lado del agua en x = 0), la vereda con su baldosa, y el río color de león
  pon(g, K.malla(K.caja(0.09, 0.465, 5.8), matGranito(K, 18, 1), O(0.0012)), 0.045, -0.0075, 0);
  pon(g, K.malla(K.caja(0.12, 0.03, 5.82), MV.granitoL, O(0.001)), 0.045, 0.24, 0);
  g.add(suelo(K, 0.9, 5.8, 0.54, 0, { tipo: 'vereda' }));
  const agua = new THREE.Mesh(propia(new THREE.PlaneGeometry(4.2, 6.4)), K.mat(MV.rio)); agua.rotation.x = -Math.PI / 2; agua.position.set(-2.1, NIVEL_RIO, 0); g.add(agua);
  const playa = playaRambla(K, { marco: M, escalera: false }); g.add(playa);
  const ofrendas = ofrendasIemanja(K, { marco: M }); g.add(ofrendas);
  for (let i = 0; i < 120; i++) ofrendas.userData.actualizar(i * 0.1, true, false, 1);
  ofrendas.userData.animar = t => ofrendas.userData.actualizar(12 + t, true, false, 1);
  g.userData = { ficha: FICHA_SECRETO, ofrendas, playa, luz: LUCES_NOCHE, alto: 1.0 };
  return g;
}

/* ---------- EL CIERRE: la pregunta sin respuesta ---------- */
/* la pantalla: la barra de búsqueda (un cuadro grande, la pregunta en letra gruesa y el cursor aparte para que parpadee).
   → { tex, cursor: [x, y, alto] en píxeles del lienzo } */
const LIENZO = { w: 384, h: 288 };
const cierres = new Map();
function texCierre(pregunta) {
  if (cierres.has(pregunta)) return cierres.get(pregunta);
  const info = { cursor: [0, 0, 0] };
  info.tex = textura('mv-cierre-' + pregunta, LIENZO.w, LIENZO.h, (g, w, h) => {
    g.fillStyle = '#f4f8fc'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#dfe6ee'; g.fillRect(0, 0, w, 30); [['#e07a6a', 14], ['#e8c46a', 30], ['#7ac08a', 46]].forEach(([c, x]) => { g.fillStyle = c; g.beginPath(); g.arc(x, 15, 5, 0, 7); g.fill(); });
    g.fillStyle = '#fff'; rr(g, 68, 7, w - 90, 16, 8); g.fill();
    // el cuadro de búsqueda
    g.fillStyle = '#ffffff'; rr(g, 16, 52, w - 32, 190, 18); g.fill(); g.strokeStyle = '#5d7fb0'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#5d7fb0'; g.lineWidth = 5; g.beginPath(); g.arc(334, 82, 11, 0, 7); g.stroke(); g.beginPath(); g.moveTo(342, 90); g.lineTo(352, 100); g.stroke();   // la lupa
    // la pregunta, partida en dos renglones del mayor tamaño que quepa
    const pal = pregunta.split(' '), ancho = w - 70;
    let tam = 54, lineas = [];
    for (; tam >= 30; tam -= 2) {
      g.font = `800 ${tam}px ${FUENTE}`; lineas = [];
      let mejor = null;
      for (let k = 1; k <= pal.length; k++) { const a = pal.slice(0, k).join(' '), b = pal.slice(k).join(' '); if (!b && k < pal.length) continue; const wa = g.measureText(a).width, wb = b ? g.measureText(b).width : 0, mx = Math.max(wa, wb + 18); if (mx <= ancho && (!mejor || mx < mejor.mx)) mejor = { a, b, mx }; }
      if (mejor) { lineas = mejor.b ? [mejor.a, mejor.b] : [mejor.a]; break; }
    }
    g.fillStyle = '#1b2a40'; g.textBaseline = 'alphabetic';
    const y0 = lineas.length === 1 ? 160 : 132, paso = tam * 1.15;
    lineas.forEach((l, i) => g.fillText(l, 34, y0 + i * paso));
    const ult = lineas[lineas.length - 1], xf = 34 + g.measureText(ult).width + 6, yf = y0 + (lineas.length - 1) * paso;
    info.cursor = [xf + 3, yf - tam * 0.36, tam * 0.95];
    g.fillStyle = '#9aa8bb'; g.fillRect(16, 258, 140, 6); g.fillRect(16, 270, 90, 6);                                     // los renglones de abajo, vacíos y grises
  });
  cierres.set(pregunta, info); return info;
}
export function escenaCierre(K, { pregunta = PREGUNTAS.a } = {}) {
  const g = new THREE.Group(), W = 1.5, D = 1.4, H = 1.15, GIRO = 0.5;
  const c = cuarto(K, { W, D, H, muro: '#e3c39a', tex: texNocheBarrio('cierre', { azules: 3, escuela: true, semilla: 5 }), hx: -0.4, hw: 0.46, hh: 0.5, hy: 0.7 });
  g.add(c.g);
  const mg = new THREE.Group(); mg.position.set(0.14, 0, -D / 2 + 0.6); mg.rotation.y = GIRO; g.add(mg);
  const m = mesa(K, { w: 1.0, d: 0.64, h: 0.36 }); mg.add(m);
  const info = texCierre(pregunta), lap = xo(K, { s: 4.6 });
  lap.userData.pantalla.material = matPantalla(K, 'cierre' + pregunta, info.tex, 0.95);
  lap.position.set(0.12, 0.36, -0.01); mg.add(lap);
  const pantalla = lap.userData.pantalla; fichar(pantalla, FICHA_CIERRE);
  // el cursor que parpadea: una barrita sobre la pantalla, en el lugar donde termina el texto
  const cw = 8 / LIENZO.w * 0.12, ch = info.cursor[2] / LIENZO.h * 0.09;
  const cursor = new THREE.Mesh(propia(new THREE.PlaneGeometry(cw, ch)), new THREE.MeshBasicMaterial({ color: '#1b2a40' }));
  cursor.position.set((info.cursor[0] / LIENZO.w - 0.5) * 0.12, (0.5 - info.cursor[1] / LIENZO.h) * 0.09, 0.0008); pantalla.add(cursor);
  cursor.userData.animar = t => { cursor.visible = (t % 1.1) < 0.62; };
  // la casa en silencio: la silla vacía, corrida de la mesa; el termo y el mate; el cuadernillo; la túnica, el reloj y el tapabocas
  const sl = silla(K, { color: '#c8b48a' }); sl.position.set(-0.15, 0, 0.5); sl.rotation.y = -0.6; g.add(sl);
  const tm = termoMate(K); tm.scale.setScalar(1.6); tm.position.set(-0.36, 0.37, -0.12); mg.add(tm);
  const cu = cuadernillo(K, { n: 2 }); cu.scale.setScalar(1.6); cu.position.set(-0.34, 0.372, 0.14); cu.rotation.y = 0.3; mg.add(cu);
  const tn = tunicaColgada(K, 0.74, 0.3); tn.position.x = -W / 2; g.add(tn);
  const rl = relojPared(K, 3, 10); rl.position.set(-W / 2 + 0.012, 0.98, -0.12); rl.rotation.y = Math.PI / 2; g.add(rl);
  const tb = tapabocasColgado(K); tb.position.set(-W / 2 + 0.02, 0.86, 0.1); tb.rotation.y = Math.PI / 2; g.add(tb);
  pon(g, K.malla(K.caja(0.55, 0.012, 0.4), '#c98a7a', { sinTinta: true }), 0.15, 0.022, 0.42).rotation.y = 0.1;     // la alfombrita
  g.userData = { ficha: FICHA_CIERRE, pantalla, cursor, pregunta, luz: LUCES_NOCHE, alto: H };
  return g;
}

/* ---------- para el juego: las dos pantallas sueltas (sin el cuarto), a escala del tablero ---------- */
/* la XO del cierre con la pregunta en la barra de búsqueda y el cursor que parpadea (userData.animar); s: la escala */
export function xoPregunta(K, { s = 3, pregunta = PREGUNTAS.a } = {}) {
  const info = texCierre(pregunta), lap = xo(K, { s });
  lap.userData.pantalla.material = matPantalla(K, 'cierre' + pregunta, info.tex, 0.95);
  const cw = 8 / LIENZO.w * 0.12, ch = info.cursor[2] / LIENZO.h * 0.09;
  const cursor = new THREE.Mesh(propia(new THREE.PlaneGeometry(cw, ch)), new THREE.MeshBasicMaterial({ color: '#1b2a40' }));
  cursor.position.set((info.cursor[0] / LIENZO.w - 0.5) * 0.12, (0.5 - info.cursor[1] / LIENZO.h) * 0.09, 0.0008); lap.userData.pantalla.add(cursor);
  cursor.userData.animar = t => { cursor.visible = (t % 1.1) < 0.62; };
  lap.userData.cursor = cursor; fichar(lap.userData.pantalla, FICHA_CIERRE);
  return lap;
}
/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const kt = n => Math.round(n / 1000) + ' k';

  // A: el elenco, las situaciones y los objetos, en tres hileras; todos de cara a la cámara
  const gA = new THREE.Group(), eA = new THREE.Group(), P4 = Math.PI / 4;
  eA.add(suelo(K, 4.5, 4.2, 0.1, 1.5, { tipo: 'plaza', semilla: 5 })); fundir(K, eA, 0.005); gA.add(eA);
  gA.add(brechner(K, -1.5, 0.0, P4), maestraBarrio(K, -0.7, 0.0, P4), maestraBarrio(K, 0.1, 0.0, P4, { tapabocas: true, semilla: 5 }), hermanosCelular(K, 1.0, 0.0, P4));
  gA.add(abuelaRadio(K, -1.55, 1.05, P4), ninoAbuelo(K, 0.2, 1.15, P4));
  [[pantallaRemix(K), 1.35, 1.0, 1], [datos(K), 2.0, 1.7, 1.5]].forEach(([o, x, z, k]) => { o.scale.setScalar(k); o.position.set(x, 0, z); o.rotation.y = P4; gA.add(o); });
  [[placaMitra(K), -1.5], [placaKhan(K), -0.6], [placaMooc(K), 0.3], [placaNegroponte(K), 1.2]].forEach(([o, x]) => { o.position.set(x, 0, 2.25); o.rotation.y = P4; gA.add(o); });
  [[cuadernilloFicha(K), -1.5, 3.2, 1], [canastaFicha(K), -0.75, 3.2, 1]].forEach(([o, x, z, k]) => { o.scale.setScalar(k); o.position.set(x, 0, z); o.rotation.y = P4; gA.add(o); });
  const xoSolo = xo(K, { s: 1.6 }); xoSolo.position.set(0.0, 0, 3.2); xoSolo.rotation.y = P4; xoSolo.userData.pantalla.userData.ficha = FICHAS.negroponte; gA.add(xoSolo);
  const cel = celular(K, { s: 2.4 }); cel.position.set(0.7, 0, 3.2); cel.rotation.set(-0.2, P4, 0); gA.add(cel);
  const rad = radio(K); rad.scale.setScalar(2); rad.position.set(1.4, 0, 3.2); rad.rotation.y = P4 - 0.3; gA.add(rad);

  const gB = escenaSecreto(K), gC = escenaCierre(K);
  const nA = tri(gA), nB = tri(gB), nC = tri(gC);
  window.__mvd = Object.assign(window.__mvd || {}, { gente: { A: nA, B: nB, C: nC } });
  return [
    { g: gA, anim: vivo(gA), nombre: 'El elenco con nombre, las situaciones y los objetos',
      texto: 'Delante, de izquierda a derecha: Miguel Brechner (el traje gris sin corbata, la camisa abierta y la laptop verde bajo el brazo), la maestra del barrio con su túnica blanca, su bolso y su celular, la misma maestra en 2020 con tapabocas, tres hermanos con un solo celular, una abuela con su radio y su mate, y un niño que le enseña a su abuelo a usar la laptop. En la segunda hilera, la pantalla de bloques del remix (la herencia de Resnick) y las cuatro láminas: el agujero en la pared de Mitra, la clase grabada de Khan, los cursos masivos y la laptop de Negroponte. Delante, los datos (la señal hecha luz), el cuadernillo, la canasta, la laptop sola, un celular y una radio.',
      nota: `Firme: Brechner presidió Ceibal desde su inicio y lo dejó en 2020 (fecha y sucesor, por confirmar); la maestra lleva un nombre inventado, declarado en su ficha; Scratch es de 2007; Mitra, 1999; Khan, 2008; los MOOC, 2012; la XO, 2005. Estimado: la ropa y el aspecto de Brechner (no hay imágenes que lo describan), las escenas de casa. Los visitantes son láminas, no figuras; la pantalla del remix no lleva logotipos ni personajes. ${kt(nA)} triángulos.`,
      motor: 'En el juego: Brechner aconseja hasta el cierre de las escuelas y la maestra desde ahí (con tapabocas en 2020); los hermanos, la abuela y el niño con su abuelo son personas del barrio; las láminas van en las fichas de los saberes.' },
    { g: gB, anim: vivo(gB), luz: LUCES_NOCHE, nombre: 'El secreto: las ofrendas a Iemanjá',
      texto: 'Una noche de verano, la playa de la rambla: gente común vestida de blanco en la arena y en la orilla, tres altares chicos con sandías, flores, pop y frutas, muchas velas encendidas en pocitos cavados en la arena, tres tambores en una punta y, en el agua, los barquitos con su vela que se alejan despacio con su reflejo.',
      nota: 'Solo lo que confirma la prensa uruguaya (la gente de blanco, los altares, las sandías, las flores, el pop, las frutas, las velas en pocitos, los tambores, la gente que entra al agua, los barquitos con velas) y el monumento de la rambla (1994, Intendencia de Montevideo). Con respeto: es una religión viva, el afroumbandismo; nada de caricatura ni de exotismo. Licencia: la playa chica junto al muro hace de playa Ramírez. ' + kt(nB) + ' triángulos.',
      motor: 'En el juego: el hallazgo del secreto (no toca el balance; va al gabinete): en verano, desde que cae la tarde, en la playa de la rambla de la izquierda; ya de noche salen los barquitos. Se toca el altar de atrás, junto a los tambores. De día, la playa está vacía y el monumento de la rambla es la pista.' },
    { g: gC, anim: vivo(gC), luz: LUCES_NOCHE, reco: true, nombre: 'El cierre: la pregunta sin respuesta',
      texto: `Un cuarto en silencio, de noche. Sobre la mesa, la laptop encendida muestra una barra de búsqueda y una pregunta escrita en letra grande: "${PREGUNTAS.a}". El cursor parpadea detrás de la última palabra y no hay ninguna respuesta debajo. La silla quedó corrida, el termo y el mate al lado, un cuadernillo de papel; en la pared, la túnica en su gancho, el reloj y el tapabocas. Por la ventana, las casas del barrio: pocas pantallas azules y la escuela, oscura, al fondo.`,
      nota: `El plan fija la imagen (un niño escribe una pregunta en la barra de búsqueda y el cursor queda parpadeando) pero no la pregunta: propongo dos. a) "${PREGUNTAS.a}" (un porqué de niño, de la rambla; es la opción que se ve aquí) y b) "${PREGUNTAS.b}" (la de quien aprende pidiendo ayuda). Se cambia con escenaCierre(K, { pregunta }). El niño no está a la vista: la silla vacía deja la pregunta sola. ${kt(nC)} triángulos.`,
      motor: 'En el juego: la última imagen de la época, tras la tarjeta de cierre (la escuela volvió, algunas ventanas no se encendieron más, la red quedó). Entrega la pregunta a la época 21, que decide si la máquina la responde o la devuelve.' },
  ];
}
