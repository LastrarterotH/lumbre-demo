/* ============================================================
   mit/gente · fila 4 de la hoja: LA GENTE CON NOMBRE, LAS HERENCIAS Y EL SECRETO (docs/era19-plan.md)
   Las personas con nombre del MIT (cada una con su ficha) y las de la sala, el juego de «ser la tortuga», los objetos de las
   herencias y del material, el secreto del Golem (una noche de invierno, en una ventana del edificio 20) y el cierre de la época.
   Lo firme (plan, 2026-11-29): Seymour Papert (1928-2016, de Piaget en Ginebra al MIT; *Mindstorms*, 1980; «depurar, no
   borrar»); Cynthia Solomon (del equipo que creó Logo en 1967); Wally Feurzeig (BBN, vecino real); Alan Kay (conoció Logo en
   1968, el Dynabook es de 1972: LICENCIA declarada en su ficha); la maestra costarricense de 1988 (Programa de Informática
   Educativa y Fundación Omar Dengo, con IBM; símbolo, no un retrato); Vygotsky como libro traducido en 1978 (un objeto, nunca
   una visita); los disquetes como material; el Club de Modelos de Trenes del edificio 20 y la palabra «hack» (Levy, 1984).
   Lo estimado (dicho en las fichas): la ropa y el aspecto de cada persona (no se hallaron imágenes que describan con
   certeza sus rasgos en un año preciso: se siguen sus fotos de los setenta y los ochenta), la maqueta de trenes, el
   Dynabook de cartón, el edificio 20 de la escena del secreto (el definitivo lo modela otro archivo).
   ESCALA: 1 = una baldosa; una persona mide ~0,9. El frente de cada pieza mira a +z.
   Exporta, para el juego (todas devuelven un Group; las personas se animan con animarTodo y llevan userData.ficha):
     papert(K, x, z, giro, op) · solomon(K, …) · feurzeig(K, …) · kay(K, …) · maestraCR(K, …)    las personas con nombre
     ninoSala(K, x, z, giro, { era: 70|80, semilla }) · ninaSala(K, …) · estudianteClub(K, x, z, giro, { semilla })  los tipos
     serTortuga(K, x, z, giro, { figura, semilla })     el niño que camina el dibujo con los brazos abiertos y quien le dicta
     libroVygotsky(K) · cajaMaterial(K) · dynabook(K) · maquetaTrenes(K) · figuraGolem(K) · libroGolem(K)    los objetos
     escenaSecreto(K, { semilla })    el edificio 20 de noche con nieve (userData.golem, .libro, .ventana). Luz: LUCES.noche.
     escenaCierre(K, { semilla })     la sala con la tortuga, «ser la tortuga» y la maestra de Costa Rica (userData.ficha).
   También reexporta gente, opcionesGente y LUCES de comun.js.
   ============================================================ */
import * as THREE from 'three';
import { POSES } from '../actores.js';
import {
  MI, pon, r2, O, h3, propia, textura, fundir, animarTodo, mirar, matRep, gente, opcionesGente, mesa, silla, terminal, micro,
  disquete, cajaDisquetes, tortugaPiso, papelDibujo, suelo, franja, cable, trazo, FIGURAS, LUCES,
} from './comun.js';

export { gente, opcionesGente, LUCES };

export const FILA = {
  titulo: '4 · La gente con nombre, las herencias y el secreto', lista: true, clase: 'ancha', propio: true,
  sub: 'Papert, Cynthia Solomon, Feurzeig, Kay con su Dynabook de cartón, la maestra de Costa Rica; los niños de la sala y los muchachos del club de trenes; el libro de Vygotsky, la caja de disquetes y la maqueta del club; el secreto del Golem en el edificio 20, una noche de nieve; y el cierre con «ser la tortuga». Cada tarjeta se encuadra sola',
};

/* ---------- dos poses nuevas, para el juego de «ser la tortuga» (se suman al repertorio de actores.js) ---------- */
/* el niño-tortuga: camina con los brazos abiertos (cada brazo, un costado) */
POSES['mit-tortuga'] = (o, t, e, sc) => {
  const y = POSES.andar(o, t * 0.55);
  o['bI.x'] = 0; o['bD.x'] = 0; o['cI.x'] = 0; o['cD.x'] = 0; o['bI.z'] = -1.45; o['bD.z'] = 1.45;
  return y;
};
/* el que dicta: de pie, con un brazo señalando hacia donde debe girar la tortuga y el otro con el papel */
POSES['mit-dicta'] = (o, t) => {
  const a = Math.sin(t * 1.3);
  o['bD.x'] = -1.35 - 0.12 * a; o['bD.z'] = 0.25; o['cD.x'] = -0.15;
  o['bI.x'] = -0.45; o['cI.x'] = -0.9; o['bI.z'] = 0.1;
  o['ca.y'] = -0.35 + 0.1 * a; o['tr.x'] = 0.03;
  return 0;
};

/* ---------- las fichas ---------- */
const FICHA = {
  papert: { titulo: 'Seymour Papert (1928-2016)', texto: 'Matemático nacido en Sudáfrica; trabajó con Piaget en Ginebra (1958-1963) antes de llegar al MIT. Su libro Mindstorms (1980) cuenta lo que vio: el niño que instruye a la tortuga y se vuelve más listo al hacerlo. Su regla, para siempre: depurar, no borrar. Tocar el error, conservar el resto, y cada error encontrado vale el doble. Y con él se juega a ser la tortuga: el niño camina la figura en el piso y el primer error se ve antes de correr. ⚖️ Sus promesas fueron grandes y los estudios de la época hallaron poca transferencia a otras materias (Pea y Kurland, 1984); el piloto de Dakar (1982-1983) se recuerda como un fracaso de la puesta en marcha. Estimado: el suéter, la barba y el pelo canoso siguen sus fotos de los ochenta, no un retrato en particular.' },
  solomon: { titulo: 'Cynthia Solomon', texto: 'Del equipo que creó Logo en 1967; desde 1969 en el grupo Logo del MIT; después dirigió la primera oficina de desarrollo de LCSI en Boston y el Centro de Investigación de Atari en Cambridge (Logo Foundation). Es quien enseñó Logo a los niños con sus propias manos: la voz natural de la sala. Una mujer que programó desde el principio. Estimado: la ropa y el aspecto (no se halló una descripción segura).' },
  feurzeig: { titulo: 'Wally Feurzeig', texto: 'Del laboratorio BBN, en Cambridge, donde nació Logo en 1967 junto con Papert y Cynthia Solomon. Vecino real del MIT: aquí pasa de visita por el laboratorio con un listado en la mano. Estimado: la ropa y el aspecto.' },
  kay: { titulo: 'Alan Kay', texto: 'Conoció a Papert y a Logo hacia 1968 o 1969 y vio clases de Logo en Lexington con Papert, Feurzeig y Solomon (Kay, comentario a «A Personal Computer for Children of All Ages», 2013). Después, en Xerox PARC, dibujó el Dynabook (1972): una computadora del tamaño de un cuaderno para niños de todas las edades. Licencia declarada: aquí llega de visita con el Dynabook de cartón, y esa visita mezcla fechas (Logo es de 1968-69; el Dynabook, de 1972). Estimado: la ropa y el aspecto.' },
  maestra: { titulo: 'La maestra de Costa Rica (1988)', texto: 'En 1988 el Programa de Informática Educativa del Ministerio de Educación y la Fundación Omar Dengo (creada en 1987), con IBM y guiados por Papert, llevaron la tortuga a escuelas de Costa Rica. Aquí una maestra llega de visita a la sala, mira la tortuga y se lleva una caja de disquetes. Es una figura simbólica, no el retrato de una persona. A qué escuelas dio prioridad al empezar queda por verificar: el juego no lo afirma.' },
  nino70: { titulo: 'Un niño de la escuela pública', texto: 'Los niños de Cambridge, de los setenta, fueron los primeros en instruir a la tortuga. La camisa mostaza y el pelo largo son de la época; no representa a un niño en particular.' },
  nina70: { titulo: 'Una niña de la escuela pública', texto: 'Una alumna de los setenta frente a la tortuga de piso. ⚖️ En Estados Unidos las mujeres llegaron al 37,1 % de los títulos de computación en 1984 y después bajaron (NPR, 2014): muchas niñas dejaron la sala.' },
  nino80: { titulo: 'Un niño de los ochenta', texto: 'Con las microcomputadoras de 8 bits la sala se llenó de pantallas verdes. No representa a un niño en particular.' },
  nina80: { titulo: 'Una niña de los ochenta', texto: 'La polera de color y el jean son de los ochenta. No representa a una niña en particular. ⚖️ Las computadoras de casa se compraron más para los hijos que para las hijas (Margolis y Fisher, 2002).' },
  estudiante: { titulo: 'Un muchacho del club de trenes', texto: 'Estudiantes del Club de Modelos de Trenes del MIT (desde 1946), en el edificio 20. Aprendían mirándose unos a otros, y de ellos salió el núcleo del laboratorio de inteligencia artificial (Levy, 1984).' },
  estudianta: { titulo: 'Una estudiante del MIT', texto: 'Las estudiantes del MIT de los ochenta, con jean y camiseta, entre los muchachos del club y las salas del laboratorio. ⚖️ Eran pocas: en esos años el porcentaje de mujeres en computación bajó.' },
};
const persona = (K, x, z, giro, op, tipo, extra) => {
  const { semilla = 0, pose = 'quieto', e = {}, ...resto } = op || {};
  return gente(K, x, z, giro, { tipo, semilla, pose, e, ...extra, ...resto });
};

/* ---------- los detalles de la ropa de las personas con nombre ---------- */
/* las mangas largas (los brazos de la persona son piel) */
function mangas(K, p, color) {
  for (const codo of [p.manoD.parent, p.manoI.parent]) {
    const hom = codo.parent;
    pon(hom, K.malla(K.capsula(0.056, 0.06, 0.6), color, O(0.0015)), 0, -0.07, 0);
    pon(codo, K.malla(K.capsula(0.052, 0.05, 0.6), color, O(0.0015)), 0, -0.065, 0);
  }
}
/* el cuello del suéter (en V o redondo) y el borde del bajo */
function cuello(K, p, color, { v = false } = {}) {
  const tr = p.cabeza.parent;
  pon(tr, K.malla(K.toro(0.1, 0.034, Math.PI * 2, 0.5), color, { sinTinta: true }), 0, 0.345, 0).rotation.x = Math.PI / 2;
  if (v) pon(tr, K.malla(K.caja(0.075, 0.12, 0.014), '#efe9da', { sinTinta: true }), 0, 0.3, 0.18).rotation.x = -0.1;
  pon(tr, K.malla(K.cilindro(0.19, 0.19, 0.05, 12), color, { sinTinta: true }), 0, -0.04, 0);
}
/* el pelo rizado (bolitas sobre la cabeza) */
function rizado(K, p, color, n = 11) {
  const cab = p.cabeza;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, yy = 0.1 + 0.14 * Math.abs(Math.sin(i * 1.7)), r = 0.14 + 0.05 * h3(i, 4);
    pon(cab, K.malla(K.esfera(0.062 + 0.012 * h3(i, 2), 0.5), color, { sinTinta: true }), Math.sin(a) * r, yy, Math.cos(a) * r * 0.9 - 0.06);
  }
}

/* ---------- las personas con nombre ---------- */
/* SEYMOUR PAPERT: el pelo canoso y rizado, la barba entrecana, los anteojos y un suéter de lana; trae su libro azul */
export function papert(K, x = 0, z = 0, giro = 0, op = {}) {
  const lana = '#8d6a52';
  const g = persona(K, x, z, giro, { semilla: 2, anteojos: true, ...op }, 'investigador', { ropa: 'corta', sinFlecos: true, colorRopa: lana, pantalon: MI.grisPan, zapato: '#3a2a20', piel: 0, pelo: 'despeinado', colorPelo: '#c4c0b6', barba: '#d2cec4', ...FICHA.papert });
  const p = g.userData.persona;
  mangas(K, p, lana); cuello(K, p, '#7a5a44', { v: true }); rizado(K, p, '#c9c5bb');
  if (op.libro !== false) { const l = K.malla(K.caja(0.15, 0.21, 0.035), '#2f4f86', O(0.0015)); l.position.set(0, -0.12, 0.07); pon(l, K.malla(K.caja(0.1, 0.05, 0.004), '#efe9da', { sinTinta: true }), 0, 0.03, 0.02); p.sostener(l, 'I'); }
  return g;
}
/* CYNTHIA SOLOMON: la melena castaña, el suéter de cuello redondo y los anteojos; enseña con una mano al frente */
export function solomon(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 3, anteojos: true, ...op }, 'investigadora', { ropa: 'corta', sinFlecos: true, colorRopa: '#4f7a8c', pantalon: MI.marino, zapato: '#3a2a20', piel: 0, pelo: 'melena', colorPelo: '#5a3e2a', ...FICHA.solomon });
  const p = g.userData.persona;
  mangas(K, p, '#4f7a8c'); cuello(K, p, '#3f6678');
  return g;
}
/* WALLY FEURZEIG: de BBN, camisa clara, corbata fina y el listado de la impresora en la mano */
export function feurzeig(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 4, anteojos: true, lleva: 'listado', ...op }, 'investigador', { ropa: 'corta', sinFlecos: true, colorRopa: '#e8e1cf', pantalon: '#4a4a52', zapato: '#2a211b', piel: 0, pelo: 'corto', colorPelo: '#4a3a2c', ...FICHA.feurzeig });
  const p = g.userData.persona, tr = p.cabeza.parent;
  mangas(K, p, '#e8e1cf');
  pon(tr, K.malla(K.caja(0.026, 0.2, 0.014), '#4a5a78', { sinTinta: true }), 0, 0.19, 0.187).rotation.x = -0.1;
  return g;
}
/* ALAN KAY: la chaqueta de pana, los anteojos, el bigote y el Dynabook de cartón bajo el brazo */
export function kay(K, x = 0, z = 0, giro = 0, op = {}) {
  const chaqueta = '#7a6448';
  const g = persona(K, x, z, giro, { semilla: 5, anteojos: true, ...op }, 'investigador', { ropa: 'corta', sinFlecos: true, colorRopa: chaqueta, pantalon: '#5a5648', zapato: '#2f241c', piel: 0, pelo: 'corto', colorPelo: '#5a4430', ...FICHA.kay });
  const p = g.userData.persona;
  mangas(K, p, chaqueta);
  pon(p.cabeza, K.malla(K.caja(0.11, 0.022, 0.03), '#4a3624', { sinTinta: true }), 0, -0.105, 0.2);
  pon(p.cabeza.parent, K.malla(K.caja(0.1, 0.17, 0.016), '#d8d0b8', { sinTinta: true }), 0, 0.22, 0.177).rotation.x = -0.1;
  if (op.dynabook !== false) { const d = dynabook(K); d.scale.setScalar(0.8); d.rotation.set(0.15, 0, Math.PI / 2 - 0.3); d.position.set(0.0, -0.13, 0.05); p.sostener(d, 'I'); d.userData.ficha = undefined; }
  return g;
}
/* LA MAESTRA DE COSTA RICA (1988): la blusa turquesa, la melena recogida y la caja de disquetes que se lleva */
export function maestraCR(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 1, ...op }, 'maestra', { ropa: 'falda', colorRopa: '#2f8a8c', zapato: '#3a2a20', piel: 2, pelo: 'moño', colorPelo: '#2a1f1a', anteojos: false, ...FICHA.maestra });
  const p = g.userData.persona, tr = p.cabeza.parent;
  pon(tr, K.malla(K.cilindro(0.2, 0.2, 0.03, 12), '#efe6cf', { sinTinta: true }), 0, 0.33, 0.0).scale.set(1, 1, 0.9);
  if (op.caja !== false) { const c = cajaDisquetes(K, { n: 7 }); c.scale.setScalar(0.95); c.position.set(0, -0.12, 0.12); c.rotation.set(-0.15, 0, 0); p.sostener(c, 'D'); c.userData.ficha = undefined; }
  return g;
}
/* los tipos de la sala y del club */
export const ninoSala = (K, x = 0, z = 0, giro = 0, op = {}) => { const { era = 70, ...r } = op; return persona(K, x, z, giro, { semilla: 3, ...r }, 'nino' + era, era === 80 ? FICHA.nino80 : FICHA.nino70); };
export const ninaSala = (K, x = 0, z = 0, giro = 0, op = {}) => { const { era = 70, ...r } = op; return persona(K, x, z, giro, { semilla: 2, ...r }, 'nina' + era, era === 80 ? FICHA.nina80 : FICHA.nina70); };
export const estudianteClub = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 1, ...op }, op.chica ? 'estudianta' : 'estudiante', op.chica ? FICHA.estudianta : FICHA.estudiante);

/* ---------- EL JUEGO DE «SER LA TORTUGA» ----------
   Un niño camina la figura sobre el papel con los brazos abiertos, mirando adonde va, y otro, de pie al borde del papel, le
   dicta con el brazo estirado. El niño-tortuga recorre el dibujo una y otra vez (userData.animar). */
export function serTortuga(K, x = 0, z = 0, giro = 0, { figura = 'cuadrado', semilla = 6, w = 1.5, d = 1.15, avance = 0.55, anima = true } = {}) {
  const g = new THREE.Group(), papel = papelDibujo(K, figura, { w, d, avance: 1, margen: 0.2 });
  g.add(papel);
  const pt = papel.userData.punto(avance);
  const t = ninoSala(K, pt[0], pt[1], pt[2], { era: 80, semilla, pose: 'mit-tortuga' });
  t.userData.ficha = { titulo: 'Ser la tortuga', texto: 'Antes de programar, el niño camina la figura en el piso: avanza, gira, avanza. Si se equivoca, el error se ve antes de correr. Es el juego que Papert propuso para que el cuerpo entienda lo que después se escribe: depurar, no borrar. Otro niño le dicta, y los dos descubren juntos dónde se torció el dibujo.' };
  g.add(t);
  const dictador = ninaSala(K, -w / 2 - 0.28, d / 2 - 0.1, mirar(-w / 2 - 0.28, d / 2 - 0.1, 0, 0), { era: 70, semilla: 5, pose: 'mit-dicta', lleva: 'listado' });
  dictador.userData.ficha = t.userData.ficha;
  g.add(dictador);
  if (anima) {
    const f0 = avance;
    g.userData.vivo = true;
    t.userData.animar = (tt) => {
      const f = 0.05 + 0.9 * ((tt * 0.045 + f0) % 1), q = papel.userData.punto(f);
      t.position.set(q[0], 0, q[1]); t.rotation.y = q[2];
      papel.userData.avance(f);
    };
  }
  g.position.set(x, 0, z); g.rotation.y = giro;
  return g;
}

/* ---------- LOS OBJETOS ---------- */
/* EL LIBRO DE VYGOTSKY (la herencia, saber 4): Mind in Society, 1978, cerrado y apoyado sobre una cuña; en la tapa, uno grande
   y uno chico (el compañero que sabe). Un objeto, no una persona. */
export function libroVygotsky(K) {
  const g = new THREE.Group();
  const tex = textura('mit-vygotsky', 128, 176, (c, w, h) => {
    c.fillStyle = '#8f3a30'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d9c8a0'; c.fillRect(10, 12, w - 20, 34);
    c.fillStyle = '#8f3a30'; for (const y of [22, 32]) c.fillRect(20, y, w - 40, 3);
    c.strokeStyle = '#d9c8a0'; c.lineWidth = 5; c.lineCap = 'round';
    const fig = (cx, ch) => { c.beginPath(); c.arc(cx, 92 - ch * 0.5, ch * 0.16, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(cx, 92 - ch * 0.34); c.lineTo(cx, 128); c.moveTo(cx - ch * 0.3, 106); c.lineTo(cx, 98); c.lineTo(cx + ch * 0.3, 106); c.moveTo(cx, 128); c.lineTo(cx - ch * 0.24, 152); c.moveTo(cx, 128); c.lineTo(cx + ch * 0.24, 152); c.stroke(); };
    fig(46, 60); fig(86, 40);
    c.beginPath(); c.moveTo(56, 108); c.lineTo(76, 112); c.stroke();
  });
  const cuna = K.malla(K.caja(0.26, 0.05, 0.12), '#7a5a3c', O(0.0012)); cuna.position.set(0, 0.025, 0.02); g.add(cuna);
  const cuerpo = new THREE.Group(); cuerpo.rotation.x = -0.35; cuerpo.position.set(0, 0.17, -0.0); g.add(cuerpo);
  pon(cuerpo, K.malla(K.caja(0.19, 0.27, 0.045), '#f1ead6', O(0.0015)), 0, 0, 0);
  pon(cuerpo, K.malla(K.caja(0.2, 0.28, 0.008), '#8f3a30', O(0.0012)), 0, 0, 0.0265);
  pon(cuerpo, K.malla(K.caja(0.016, 0.28, 0.054), '#7a2e26', { sinTinta: true }), -0.093, 0, 0);
  const portada = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.18, 0.248)), K.matMapa(tex)); portada.position.set(0.004, 0, 0.0312); cuerpo.add(portada);
  g.userData.ficha = { titulo: 'El compañero que sabe (Vygotsky, 1978)', texto: 'Herencia: Vygotsky murió en 1934 y nunca estuvo en el MIT; entra como libro, Mind in Society (Harvard University Press, 1978), la edición inglesa armada por Cole, John-Steiner, Scribner y Souberman. Allí aparece la zona de desarrollo próximo: la distancia entre lo que el niño resuelve solo y lo que resuelve con ayuda de un adulto o de un compañero más capaz. En la sala, el niño que ya definió un procedimiento ayuda a otro a encontrar su error. ⚖️ La edición de 1978 reordenó y editó los textos; las traducciones posteriores son más fieles.' };
  return g;
}
/* LA CAJA DE DISQUETES (el material): la cajita de plástico con los disquetes de pie y la tapa transparente */
export function cajaMaterial(K, { n = 8 } = {}) {
  const g = cajaDisquetes(K, { n });
  const d3 = disquete(K, { tipo: '3', color: '#3a5a9a' }); d3.position.set(0.17, 0.0, 0.02); d3.rotation.y = 0.3; g.add(d3);
  g.userData.ficha = { titulo: 'Los disquetes', texto: 'Nacen junto a las máquinas, en la repisa de la sala y en la mesa de la impresora. Cada uno guarda lo que la clase definió: un procedimiento, un dibujo, un proyecto. Se pasaban de mano en mano; se copiaban en los recreos. Los de 5¼ eran flexibles y los de 3½, de plástico duro con su persiana de metal.' };
  return g;
}
/* EL DYNABOOK DE CARTÓN (Alan Kay, 1972): un cuaderno del tamaño de una tableta, hecho de cartón, con la pantalla dibujada y
   las teclas pegadas debajo. Era un modelo para pensar, no una máquina. */
export function dynabook(K) {
  const g = new THREE.Group(), L = 0.34, A = 0.24;
  const tex = textura('mit-dynabook', 96, 64, (c, w, h) => {
    c.fillStyle = '#f2ecd6'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#4a4034'; c.lineWidth = 2; c.strokeRect(2, 2, w - 4, h - 4);
    c.strokeStyle = '#26338a'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); c.moveTo(24, 46); c.lineTo(24, 26); c.lineTo(36, 14); c.lineTo(48, 26); c.lineTo(48, 46); c.closePath(); c.stroke();
    c.strokeStyle = '#c8392b'; c.beginPath(); c.moveTo(58, 44); c.lineTo(76, 20); c.stroke();
    c.strokeStyle = '#6a6254'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(60, 10 + i * 5); c.lineTo(86, 10 + i * 5); c.stroke(); }
  });
  pon(g, K.malla(K.caja(L, 0.022, A), '#b9996a', O(0.0014)), 0, 0.011, 0);
  const pant = new THREE.Mesh(propia(new THREE.PlaneGeometry(L * 0.8, A * 0.5)), K.matMapa(tex)); pant.rotation.x = -Math.PI / 2; pant.position.set(0, 0.0235, -A * 0.18); g.add(pant);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) pon(g, K.malla(K.caja(0.026, 0.008, 0.026), '#e6dcc0', { sinTinta: true }), -0.12 + j * 0.03, 0.026, A * 0.2 + i * 0.03 - 0.008).castShadow = false;
  g.userData.ficha = { titulo: 'El Dynabook (Alan Kay, 1972)', texto: 'En Xerox PARC, Kay imaginó una computadora del tamaño de un cuaderno, con pantalla plana y teclado, para niños de todas las edades; la había pensado viendo cómo los niños usaban Logo. No existía todavía: se mostraba con modelos de cartón. Licencia declarada: aquí lo trae a una sala de 1967-1993 en una sola escena. Estimado: el modelo, hecho a escala de juego.' };
  return g;
}
/* LA MAQUETA DEL CLUB DE TRENES (TMRC, edificio 20): la mesa con su óvalo de vías, la locomotora y dos vagones, la estación,
   los cerros y los arbolitos; y, detrás, el tablero de interruptores y cables de colores desde donde se manejaba todo. */
export function maquetaTrenes(K) {
  const g = new THREE.Group(), W = 1.5, D = 0.92, h = 0.34;
  pon(g, K.malla(K.caja(W, 0.04, D), '#8a6a48', O(0.0014)), 0, h - 0.02, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(g, K.malla(K.caja(0.05, h - 0.04, 0.05), '#5a4634', { sinTinta: true }), sx * (W / 2 - 0.05), (h - 0.04) / 2, sz * (D / 2 - 0.05));
  pon(g, K.malla(K.caja(W - 0.08, 0.025, D - 0.08), '#79a65e', O(0.001)), 0, h + 0.0125, 0);
  const rx = 0.52, rz = 0.3, yv = h + 0.03;
  const aro = (rr, c) => { const w = new THREE.Group(); w.scale.set(1, 1, rz / rx); const t = K.malla(K.toro(rr, 0.006, Math.PI * 2, 0.5), c, { sinTinta: true }); t.rotation.x = Math.PI / 2; w.add(t); w.position.y = yv; return w; };
  g.add(aro(rx - 0.026, '#8a8d92'), aro(rx + 0.026, '#8a8d92'));
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; pon(g, K.malla(K.caja(0.1, 0.008, 0.026), '#5a4634', { sinTinta: true }), Math.cos(a) * rx, yv - 0.006, Math.sin(a) * rz, -Math.atan2(rx * Math.sin(a), rz * Math.cos(a))); }
  // el tren: locomotora y dos vagones sobre el óvalo
  const tren = [[0.3, '#c8392b'], [0.15, '#3a5a8a'], [0.0, '#e9c23a']];
  for (const [a0, c] of tren) {
    const a = Math.PI * 0.12 - a0 * 2.4, tx = Math.cos(a) * rx, tz = Math.sin(a) * rz, yaw = -Math.atan2(rz * Math.cos(a), -rx * Math.sin(a));
    const v = new THREE.Group(); v.position.set(tx, yv, tz); v.rotation.y = yaw;
    pon(v, K.malla(K.caja(0.1, 0.045, 0.05), c, O(0.001)), 0, 0.03, 0);
    if (a0 === 0.3) { pon(v, K.malla(K.cilindro(0.016, 0.016, 0.03, 6), '#2a2a2e', { sinTinta: true }), 0.03, 0.065, 0); pon(v, K.malla(K.caja(0.04, 0.03, 0.05), '#2a2a2e', { sinTinta: true }), -0.03, 0.06, 0); }
    g.add(v);
  }
  // la estación, los cerros y los arbolitos
  const est = new THREE.Group(); est.position.set(-0.2, h + 0.025, 0.06);
  pon(est, K.malla(K.caja(0.16, 0.06, 0.08), '#e6dcc0', O(0.001)), 0, 0.03, 0); pon(est, K.malla(K.cono(0.1, 0.05, 4), '#b3412e', O(0.001)), 0, 0.085, 0).rotation.y = Math.PI / 4;
  g.add(est);
  for (const [x, z, r, hh, c] of [[0.42, -0.02, 0.17, 0.17, '#9aa58a'], [-0.45, -0.05, 0.13, 0.13, '#8da07e']]) pon(g, K.malla(K.cono(r, hh, 7), c, O(0.0012)), x, h + 0.025 + hh / 2, z);
  for (const [x, z] of [[0.05, -0.04], [0.14, 0.04], [-0.05, 0.1], [0.2, -0.09], [-0.32, -0.12]]) { pon(g, K.malla(K.cilindro(0.006, 0.006, 0.03, 4), '#5a4634', { sinTinta: true }), x, h + 0.04, z); pon(g, K.malla(K.cono(0.035, 0.07, 6), '#3f7a45', { sinTinta: true }), x, h + 0.085, z); }
  // el tablero de interruptores (detrás, de pie) con sus lámparas y sus cables
  const tab = new THREE.Group(); tab.position.set(0.05, 0.0, -D / 2 - 0.18);
  for (const s of [-1, 1]) pon(tab, K.malla(K.caja(0.04, 0.5, 0.05), '#5a4634', { sinTinta: true }), s * 0.34, 0.25, -0.02);
  pon(tab, K.malla(K.caja(0.76, 0.36, 0.035), '#4d3d30', O(0.0014)), 0, 0.5, 0);
  for (let f = 0; f < 3; f++) for (let c = 0; c < 10; c++) {
    const x = -0.32 + c * 0.071, y = 0.4 + f * 0.085;
    pon(tab, K.malla(K.caja(0.05, 0.025, 0.006), '#e8dfc4', { sinTinta: true }), x, y - 0.026, 0.022);
    const sw = K.malla(K.cilindro(0.006, 0.009, 0.045, 5), MI.metalL, { sinTinta: true }); sw.position.set(x, y + 0.01, 0.034); sw.rotation.x = (h3(f, c, 3) > 0.5 ? -0.5 : 0.5); tab.add(sw);
  }
  [['#d23a3a', -0.3], ['#4fb55a', -0.2], ['#efc63a', -0.1], ['#f4f2ec', 0.0]].forEach(([c, x]) => pon(tab, K.malla(K.cilindro(0.015, 0.015, 0.012, 8), c, { sinTinta: true }), x, 0.64, 0.026).rotation.x = Math.PI / 2);
  g.add(tab);
  [['#d23a3a', -0.12, -0.1], ['#efc63a', 0.0, 0.05], ['#2a2a2e', 0.1, -0.04]].forEach(([c, x, dx]) => {
    const m = cable(K, [[0.05 + x, 0.4, -D / 2 - 0.15], [0.05 + x + dx, 0.2, -D / 2 - 0.05], [0.05 + x + dx * 2, h + 0.03, -D / 2 + 0.2]], { r: 0.006, color: c });
    g.add(m);
  });
  g.userData.ficha = { titulo: 'El club de trenes y el origen de «hack»', texto: 'El Club de Modelos de Trenes del MIT (Tech Model Railroad Club, desde 1946) tenía su cuarto en el edificio 20: una maqueta enorme y, debajo, un tablero de interruptores y cables desde el que se manejaba todo. En su jerga, un hack era el buen truco, la travesura ingeniosa; de ahí la palabra pasó a la computación, y de ese club salió el núcleo del laboratorio de inteligencia artificial (tmrc.mit.edu; Levy, Hackers, 1984). Estimado: la maqueta y el tablero son de fantasía, a escala de juego.' };
  return g;
}
const FICHA_SECRETO = { titulo: 'Una ventana del edificio 20', texto: 'En el alféizar, una figurita de barro con tres letras en la frente y, al lado, un libro delgado: «God & Golem, Inc.».' };
/* EL GOLEM: la figurita de barro, un hombrecito tosco de arcilla rojiza, amasado a mano (las caras se notan), con אמת («emet»,
   verdad) en la frente. Mide ~0,17 de alto a escala 1; los pies en el origen y el frente a +z. userData.letras: la malla de las
   letras (su material.color lo anima quien la usa: el brillo que delata); userData.frente: dónde están, en su marco. */
const texEmet = () => textura('mit-emet', 128, 48, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.fillStyle = '#ffffff';
  c.font = '700 40px "Arial Hebrew", "Noto Sans Hebrew", "Times New Roman", "David", serif';
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.fillText('אמת', w / 2, h / 2 + 2);
});
export function figuraGolem(K) {
  const g = new THREE.Group(), o = O(0.0008), barro = ['#a9583a', '#9c4e33', '#b2603f'];
  const pieza = (geo, c, x, y, z, s, r) => { const m = K.malla(geo, c, o); m.position.set(x, y, z); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); g.add(m); return m; };
  pieza(K.caja(0.034, 0.064, 0.036), barro[1], -0.022, 0.032, 0, null, [0, 0.12, 0.04]);            // las piernas, cortas y gruesas
  pieza(K.caja(0.034, 0.06, 0.036), barro[1], 0.023, 0.03, 0.002, null, [0, -0.1, -0.05]);
  pieza(K.esfera(0.05, 0.45), barro[0], 0, 0.1, 0, [1, 0.85, 0.66], [0, 0.3, 0.05]);                 // el tronco, como apretado entre las palmas
  pieza(K.capsula(0.014, 0.052, 0.6), barro[1], -0.058, 0.09, 0.004, null, [0, 0, -0.22]);          // los brazos, colgando
  pieza(K.capsula(0.014, 0.05, 0.6), barro[1], 0.058, 0.092, 0.002, null, [0.1, 0, 0.2]);
  pieza(K.esfera(0.017, 0.4), barro[1], 0, 0.137, 0);                                                // el cuello
  pieza(K.esfera(0.031, 0.45), barro[2], 0, 0.163, 0, [1, 1.06, 0.82], [0.05, 0.2, 0]);             // la cabeza
  for (const x of [-0.011, 0.011]) pieza(K.esfera(0.0045, 0.3), '#4a2418', x, 0.154, 0.024);       // los ojos, dos hoyitos
  const letras = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.046, 0.017)), new THREE.MeshBasicMaterial({ map: texEmet(), color: '#5a2616', transparent: true, depthWrite: false }));
  letras.position.set(0, 0.171, 0.0262); letras.renderOrder = 3; g.add(letras);
  g.userData.letras = letras; g.userData.frente = { x: 0, y: 0.171, z: 0.03 };
  g.userData.ficha = FICHA_SECRETO;
  return g;
}
/* EL LIBRO DELGADO: «God & Golem, Inc.» de Norbert Wiener (MIT Press, 1964), de pie. Tapa de fantasía (no copia la edición real),
   con el título y el autor. ~0,105 de alto a escala 1; la base en el origen y la tapa a +z. */
const texTapaGolem = () => textura('mit-tapa-golem', 96, 128, (c, w, h) => {
  c.fillStyle = '#2e3e5c'; c.fillRect(0, 0, w, h);
  c.strokeStyle = '#d9c48c'; c.lineWidth = 2; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = '#efe4c4'; c.textAlign = 'center'; c.font = '700 17px Georgia, "Times New Roman", serif';
  ['GOD &', 'GOLEM,', 'INC.'].forEach((l, i) => c.fillText(l, w / 2, 36 + i * 20));
  c.font = '11px Georgia, "Times New Roman", serif'; c.fillText('Norbert Wiener', w / 2, h - 18);
});
export function libroGolem(K) {
  const g = new THREE.Group(), W = 0.074, H = 0.105, D = 0.011;
  pon(g, K.malla(K.caja(W, H, D), '#2e3e5c', O(0.0008)), 0, H / 2, 0);
  pon(g, K.malla(K.caja(0.002, H - 0.008, D - 0.003), '#efe8d4', { sinTinta: true }), W / 2 + 0.0006, H / 2, 0);   // el canto de las hojas
  const tapa = new THREE.Mesh(propia(new THREE.PlaneGeometry(W, H)), K.matMapa(texTapaGolem())); tapa.position.set(0, H / 2, D / 2 + 0.0012); g.add(tapa);
  g.userData.ficha = FICHA_SECRETO;
  return g;
}

/* ---------- el suelo de nieve ---------- */
const TONOS_NIEVE = ['#e9eff6', '#e2eaf3', '#eef3f9', '#dfe8f2', '#e6edf5'];
function sueloNieve(K, w, d, x = 0, z = 0, semilla = 1) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(w, d, Math.ceil(w * 2), Math.ceil(d * 2)).toNonIndexed(); geo.rotateX(-Math.PI / 2);
  const col = [], c = new THREE.Color(), pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i += 3) {
    const px = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3 + x, pz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3 + z;
    c.set(TONOS_NIEVE[Math.floor(h3(Math.floor(px * 2), Math.floor(pz * 2), semilla) * TONOS_NIEVE.length)]); for (let j = 0; j < 3; j++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const top = K.malla(propia(geo), '#ffffff', { vertexColors: true, sinTinta: true, sombra: false }); top.position.set(x, 0, z); g.add(top);
  const capa = (y0, y1, color) => { const b = K.malla(K.caja(r2(w), r2(y1 - y0), r2(d)), color, { grosor: 0.025, sombra: false, recibe: false }); b.position.set(x, (y0 + y1) / 2, z); g.add(b); };
  capa(-0.08, -0.006, '#cfd9e6'); capa(-0.26, -0.08, '#a79c8c'); capa(-0.4, -0.26, MI.granitoD);
  return g;
}
const texTablas = () => textura('mit-tablas', 64, 128, (c, w, h) => {
  c.fillStyle = '#b9ae98'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { const y = i * 8; c.fillStyle = ['#b9ae98', '#b2a690', '#bfb59f', '#aea28c'][i % 4]; c.fillRect(0, y, w, 7); c.fillStyle = '#8f846f'; c.fillRect(0, y + 7, w, 1); }
}, { repetir: true });

/* ---------- LA ESCENA DEL SECRETO: el edificio 20, una noche de invierno ----------
   El barracón de madera (simple: el definitivo lo modela otro archivo), una sola ventana encendida y, en su alféizar, la figurita
   de barro con אמת en la frente y el libro delgado de Wiener. Nieve, huellas que llegan a la ventana y un árbol pelado. Lo único
   que se mueve, además de los copos, es el brillo ámbar y lento de las letras. */
const texHaloGolem = () => textura('mit-halo-golem', 64, 64, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
export function escenaSecreto(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), e = new THREE.Group();
  const W = 3.3, Dp = 1.1, H = 1.55, z0 = -0.9;
  e.add(sueloNieve(K, 4.8, 3.6, 0, 0.55, semilla));
  // el cuerpo de tablas, con su zócalo, el techo con nieve y la chimenea
  const cuerpo = K.malla(K.caja(W, H, Dp), matRep(K, 'mit-tablas-m', texTablas(), 1, 11), O(0.004)); cuerpo.position.set(0, H / 2, z0); e.add(cuerpo);
  pon(e, K.malla(K.caja(W + 0.04, 0.12, Dp + 0.04), '#7e7466', O(0.0012)), 0, 0.06, z0);
  pon(e, K.malla(K.caja(W + 0.16, 0.05, Dp + 0.16), '#6f6a64', O(0.0015)), 0, H + 0.02, z0);
  pon(e, K.malla(K.caja(W + 0.1, 0.11, Dp + 0.1), '#f1f5fa', O(0.002)), 0, H + 0.1, z0);
  for (const [x, s] of [[-0.9, 0.34], [0.3, 0.42], [1.0, 0.3]]) pon(e, K.malla(K.esfera(0.2, 0.5), '#eef3f9', { sinTinta: true }), x, H + 0.15, z0 + 0.05).scale.set(s * 3, s * 0.7, s * 2);
  pon(e, K.malla(K.caja(0.2, 0.34, 0.2), '#8a5a48', O(0.0012)), -1.0, H + 0.3, z0 - 0.2); pon(e, K.malla(K.caja(0.24, 0.05, 0.24), '#f1f5fa', O(0.0012)), -1.0, H + 0.49, z0 - 0.2);
  // las ventanas: dos pisos de seis; una sola encendida (en el piso de abajo)
  const zf = z0 + Dp / 2, cols = 5, paso = 0.64, LIT = { c: 2, p: 0 };
  const lit = new THREE.Group(); lit.userData.vivo = false;
  for (let p = 0; p < 2; p++) for (let c = 0; c < cols; c++) {
    if (p === 0 && c === cols - 1) continue;
    const x = (c - (cols - 1) / 2) * paso, y = 0.38 + p * 0.68, esLit = c === LIT.c && p === LIT.p;
    if (esLit) continue;
    pon(e, K.malla(K.caja(0.36, 0.44, 0.03), '#e6dfcc', O(0.0012)), x, y, zf + 0.004);
    const vid = esLit ? K.malla(K.caja(0.28, 0.36, 0.01), K.mat('#ffcf7a', { emissive: '#ffb552', emissiveIntensity: 0.9 }), { sinTinta: true, sombra: false }) : K.malla(K.caja(0.28, 0.36, 0.01), '#27324d', { sinTinta: true, sombra: false });
    vid.position.set(x, y, zf + 0.022); e.add(vid);
    if (esLit) { pon(e, K.malla(K.caja(0.02, 0.36, 0.014), '#e6dfcc', { sinTinta: true }), x, y, zf + 0.03); pon(e, K.malla(K.caja(0.28, 0.02, 0.014), '#e6dfcc', { sinTinta: true }), x, y + 0.04, zf + 0.03); }
    else { pon(e, K.malla(K.caja(0.02, 0.36, 0.012), '#e6dfcc', { sinTinta: true }), x, y, zf + 0.03); pon(e, K.malla(K.caja(0.28, 0.02, 0.012), '#e6dfcc', { sinTinta: true }), x, y + 0.03, zf + 0.03); }
    pon(e, K.malla(K.caja(0.46, 0.035, 0.14), '#d9d1bd', O(0.0012)), x, y - 0.23, zf + 0.07);
    pon(e, K.malla(K.caja(0.4, 0.03, 0.08), '#eef3f9', { sinTinta: true, sombra: false }), x, y + 0.255, zf + 0.04);   // la nieve sobre el dintel
  }
  const xl = (LIT.c - (cols - 1) / 2) * paso, yv0 = 0.6, ySill = 0.235, zSill = zf + 0.1;
  // LA VENTANA ENCENDIDA: más grande que las otras y el punto más claro de la escena
  pon(e, K.malla(K.caja(0.6, 0.72, 0.03), '#f1ead6', O(0.0012)), xl, yv0, zf + 0.004);
  pon(e, K.malla(K.caja(0.5, 0.62, 0.01), K.mat('#ffe3a0', { emissive: '#ffc766', emissiveIntensity: 1.35 }), { sinTinta: true, sombra: false }), xl, yv0, zf + 0.022);
  pon(e, K.malla(K.caja(0.8, 0.04, 0.22), '#e2dac5', O(0.0012)), xl, ySill - 0.02, zf + 0.11);
  pon(e, K.malla(K.caja(0.66, 0.03, 0.08), '#eef3f9', { sinTinta: true, sombra: false }), xl, yv0 + 0.375, zf + 0.04);
  const halo = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.25, 1.35)), K.mat('#ffd890', { transparent: true, opacity: 0.2, depthWrite: false })); halo.position.set(xl, yv0, zf + 0.005); halo.renderOrder = 1; e.add(halo);
  // el pórtico: la puerta de tablas, con su nieve
  pon(e, K.malla(K.caja(0.42, 0.78, 0.04), '#6f5a44', O(0.0012)), ((cols - 1) / 2) * paso, 0.39, zf + 0.012);
  pon(e, K.malla(K.caja(0.5, 0.05, 0.16), '#f1f5fa', O(0.0012)), ((cols - 1) / 2) * paso, 0.8, zf + 0.06);
  // la nieve de pie contra el muro, el árbol pelado y las huellas
  for (const [x, s] of [[-1.3, 1], [-0.4, 0.8], [1.35, 1.1], [0.4, 0.6]]) pon(e, K.malla(K.esfera(0.25, 0.5), '#eef3f9', { sinTinta: true }), x, 0.02, zf + 0.22).scale.set(s * 1.8, s * 0.55, s * 0.8);
  const arbolPelado = (x, z, s) => {
    const a = new THREE.Group(); a.position.set(x, 0, z); a.scale.setScalar(s);
    pon(a, K.malla(K.cilindro(0.04, 0.07, 0.8, 6), '#4a3b30', O(0.0015)), 0, 0.4, 0);
    [[0.12, 0.65, 0.5, 0], [-0.12, 0.7, -0.5, 1], [0.0, 0.85, 0.15, 2], [0.1, 0.5, 0.9, 3], [-0.1, 0.55, -0.9, 4]].forEach(([dx, y, rz, i]) => { const r = K.malla(K.cilindro(0.012, 0.025, 0.42, 5), '#4a3b30', { sinTinta: true }); r.position.set(dx, y + 0.12, (i - 2) * 0.05); r.rotation.set(0.2 * (i - 2), i, rz); a.add(r); });
    pon(a, K.malla(K.esfera(0.1, 0.4), '#eef3f9', { sinTinta: true }), 0, 0.02, 0).scale.set(1.8, 0.4, 1.8);
    return a;
  };
  e.add(arbolPelado(-2.0, zf + 0.7, 1.1), arbolPelado(2.0, zf + 1.1, 0.95));
  for (let i = 0; i < 11; i++) {
    const t = i / 10, px = xl + 0.9 - t * 0.9 + (i % 2 ? 0.045 : -0.045), pz = zf + 1.75 - t * 1.55;
    const hue = K.malla(K.cilindro(0.05, 0.05, 0.008, 6), '#8798b8', { sinTinta: true, sombra: false }); hue.position.set(px, 0.006, pz); hue.scale.set(0.8, 1, 1.5); hue.rotation.y = 0.4; e.add(hue);
  }
  // el charco de luz tibia sobre la nieve, debajo de la ventana (suave, sin destello)
  const luzP = new THREE.Mesh(propia(new THREE.CircleGeometry(0.62, 20)), K.mat('#ffd9a0', { transparent: true, opacity: 0.3, depthWrite: false })); luzP.rotation.x = -Math.PI / 2; luzP.position.set(xl, 0.012, zf + 0.62); luzP.scale.set(1, 0.9, 1); luzP.renderOrder = 2; e.add(luzP);
  fundir(K, e, 0.006); g.add(e);
  // lo que se toca: en el alféizar, contra el vidrio encendido, la figurita de barro (con אמת en la frente) y el libro delgado
  const golem = figuraGolem(K); golem.scale.setScalar(2.6); golem.position.set(xl - 0.09, ySill, zf + 0.1); golem.rotation.y = 0.25; g.add(golem);
  const libro = libroGolem(K); libro.scale.setScalar(2.6); libro.position.set(xl + 0.17, ySill, zf + 0.06); libro.rotation.set(-0.16, -0.2, 0); g.add(libro);
  // el brillo que delata: las letras, ámbar, se encienden y se apagan despacio; un halo chico alrededor (se suma, no tapa)
  const halo2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHaloGolem(), color: '#ffb347', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5 }));
  const fr = golem.userData.frente; halo2.position.set(golem.position.x, ySill + fr.y * 2.6, zf + 0.3); halo2.scale.set(0.42, 0.42, 1); g.add(halo2);
  const letras = golem.userData.letras.material, brasa = new THREE.Color('#5a2616'), ambar = new THREE.Color('#ffcf6a');
  halo2.userData.vivo = true; halo2.userData.animar = t => { const p = 0.5 + 0.5 * Math.sin(t * 0.9); letras.color.copy(brasa).lerp(ambar, 0.55 + 0.45 * p); halo2.material.opacity = 0.2 + 0.4 * p; };
  // la nieve que cae despacio (sin brillo: copos chicos y quietos casi todos)
  const nv = new THREE.Group(); nv.userData.vivo = true;
  const copos = [];
  for (let i = 0; i < 46; i++) { const m = K.malla(K.esfera(0.016, 0.3), '#f6f9fc', { sinTinta: true, sombra: false }); m.userData.p = [(h3(i, 1) - 0.5) * 4.2, h3(i, 2) * 2.4, (h3(i, 3) - 0.3) * 3.4 + zf + 0.4, 0.05 + h3(i, 4) * 0.07]; copos.push(m); nv.add(m); }
  nv.userData.animar = (t) => { copos.forEach(m => { const [x, y0, z, v] = m.userData.p; m.position.set(x + Math.sin(t * 0.4 + y0 * 3) * 0.05, (y0 - t * v * 2 + 240) % 2.4 + 0.02, z); }); };
  g.add(nv);
  g.userData.golem = golem; g.userData.libro = libro; g.userData.ventana = [xl, yv0, zf]; g.userData.ficha = FICHA_SECRETO;
  return g;
}

/* ---------- LA ESCENA DEL CIERRE: la tortuga sale de la sala ----------
   Dentro de la sala del laboratorio, de día: sobre el papel, la tortuga de piso termina la casa; a un lado, los niños juegan a ser la
   tortuga; la consejera se agacha a mirar el dibujo; Papert los observa; y la maestra de Costa Rica, con la caja de disquetes en los
   brazos, mira a la tortuga y se la lleva (1988). */
export function escenaCierre(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), e = new THREE.Group();
  const W = 5.6, D = 4.4, cx = 0, cz = 0.1;
  e.add(suelo(K, W, D, cx, cz, { tipo: 'pav', semilla }));
  // las paredes del fondo (la sala de computación, de bloques pintados), el pizarrón y la pared de dibujos
  const pared = (w, h, x, z, ry, c) => { const m = K.malla(K.caja(r2(w), r2(h), 0.1), c, O(0.003)); m.position.set(x, h / 2, z); m.rotation.y = ry; e.add(m); };
  pared(W, 1.2, cx, cz - D / 2 - 0.05, 0, '#e5dcc4'); pared(D, 1.2, cx - W / 2 - 0.05, cz, Math.PI / 2, '#ddd3b8');
  pon(e, K.malla(K.caja(W + 0.1, 0.07, 0.16), '#9a8f78', { sinTinta: true }), cx, 0.035, cz - D / 2 - 0.05);
  const texPiz = textura('mit-pizarron', 128, 64, (c, w, h) => {
    c.fillStyle = '#2f4a3c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#f0ecdc'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2);
    c.fillStyle = '#f0ecdc'; c.font = 'bold 13px monospace'; c.fillText('PARA CUADRADO', 10, 18); c.fillText('REPITE 4 [AV 50', 10, 33); c.fillText('       GD 90]', 10, 46); c.fillText('FIN', 10, 59);
  });
  const piz = new THREE.Mesh(propia(new THREE.PlaneGeometry(1.5, 0.75)), K.matMapa(texPiz)); piz.position.set(-0.9, 0.72, cz - D / 2 + 0.006); e.add(piz);
  pon(e, K.malla(K.caja(1.58, 0.04, 0.03), '#8a6a48', { sinTinta: true }), -0.9, 0.34, cz - D / 2 + 0.02);
  FIGURAS.forEach((f, i) => {
    const tx = textura('mit-dib-' + f, 64, 64, (c, w, h) => { c.fillStyle = ['#f7f1dc', '#f3e6c0', '#e4eef4', '#f6dfd6', '#e8f0d8'][i % 5]; c.fillRect(0, 0, w, h); c.strokeStyle = '#26338a'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); trazo(f).forEach(([x, y], k) => { const px = 8 + (x + 0.5) * 48, py = 56 - (y + 0.5) * 48; k ? c.lineTo(px, py) : c.moveTo(px, py); }); c.stroke(); });
    const d = new THREE.Mesh(propia(new THREE.PlaneGeometry(0.34, 0.34)), K.matMapa(tx)); d.position.set(0.55 + i * 0.4, 0.78 - (i % 2) * 0.05, cz - D / 2 + 0.006); d.rotation.z = (i - 2) * 0.04; e.add(d);
  });
  // la fila de pantallas verdes sobre la mesa del fondo, a la derecha, y la repisa de disquetes
  const mf = mesa(K, { w: 1.9, d: 0.34, h: 0.4 }); mf.position.set(1.5, 0, cz - D / 2 + 0.3); e.add(mf);
  [0.7, 1.35, 2.0].forEach((x, i) => { const m = micro(K, { figura: ['casa', 'estrella', 'flor'][i], avance: 0.8 }); m.position.set(x, 0.4, cz - D / 2 + 0.3); m.scale.setScalar(0.95); e.add(m); });
  // el papel de la casa con la tortuga de piso (el centro de la sala)
  const papel = papelDibujo(K, 'casa', { w: 1.7, d: 1.3, avance: 1 }); papel.position.set(0.6, 0, 0.6); papel.rotation.y = -0.15; e.add(papel);
  const tp = tortugaPiso(K, { r: 0.15 }); const q = papel.userData.punto(1); tp.position.set(0.6 + q[0] * Math.cos(-0.15) + q[1] * Math.sin(-0.15), 0.008, 0.6 - q[0] * Math.sin(-0.15) + q[1] * Math.cos(-0.15)); tp.rotation.y = q[2] - 0.15; e.add(tp);
  // la mesa del material: la caja de disquetes (la otra) y los disquetes sueltos
  const mm = mesa(K, { w: 0.8, d: 0.4, h: 0.36 }); mm.position.set(2.3, 0, 1.2); e.add(mm);
  const cj = cajaMaterial(K); cj.position.set(2.15, 0.36, 1.2); cj.userData.ficha = undefined; e.add(cj);
  [[2.5, 1.14, 0.3], [2.48, 1.3, -0.5]].forEach(([x, z, r], i) => { const d = disquete(K, { tipo: i ? '3' : '5', color: i ? '#a0382c' : null }); d.position.set(x, 0.37, z); d.rotation.y = r; e.add(d); });
  fundir(K, e, 0.006); g.add(e);
  // el juego de ser la tortuga, a un lado
  const st = serTortuga(K, -1.9, 1.35, 0.25, { figura: 'cuadrado', semilla: 6, w: 1.45, d: 1.15 }); g.add(st);
  // la gente: la consejera agachada junto al dibujo, Papert, los niños sentados, la maestra de Costa Rica con su caja
  const vivos = new THREE.Group(); vivos.userData.vivo = true;
  vivos.add(solomon(K, -0.45, 0.95, mirar(-0.45, 0.95, 0.6, 0.6), { pose: 'agachado' }));
  vivos.add(papert(K, -0.4, -1.1, mirar(-0.4, -1.1, -1.8, 1.1)));
  vivos.add(ninaSala(K, 1.55, 0.35, mirar(1.55, 0.35, 0.6, 0.6), { era: 80, semilla: 4, pose: 'suelo' }));
  vivos.add(ninoSala(K, 1.45, 1.4, mirar(1.45, 1.4, 0.6, 0.6), { era: 80, semilla: 5, pose: 'agachado' }));
  vivos.add(maestraCR(K, 1.75, 2.25, mirar(1.75, 2.25, 0.6, 0.6)));
  vivos.add(estudianteClub(K, 3.0, 0.2, mirar(3.0, 0.2, 2.3, 1.2), { semilla: 3, lleva: 'disquete' }));
  g.add(vivos);
  g.userData.vivo = true; g.userData.serTortuga = st; g.userData.maestra = vivos.children[4]; g.userData.papel = papel;
  g.userData.ficha = { titulo: 'La tortuga sale de la sala', texto: 'En 1988 una maestra de Costa Rica miró dibujar a la tortuga y se llevó una caja de disquetes: el Programa de Informática Educativa y la Fundación Omar Dengo, guiados por Papert, la llevaron a las escuelas de su país. Cynthia Solomon programó desde el principio; en cambio, muchas niñas dejaron la sala (las mujeres llegaron al 37,1 % de los títulos de computación en 1984 y después bajaron). ⚖️ Las promesas fueron grandes y la transferencia medida, poca; muchas salas terminaron en clases de computación aparte. Lo que quedó fue una regla: depurar, no borrar. Tocar el error y conservar el resto.' };
  return g;
}

/* ---------- la fila ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n / 1000); };

  // A: el elenco en tres hileras (delante los de nombre; atrás los tipos) y, al frente, los objetos
  const gA = new THREE.Group(), eA = new THREE.Group(), P4 = Math.PI / 4, X = i => -2.375 + i * 0.95;
  eA.add(suelo(K, 6.2, 7.6, 0, 2.5, { tipo: 'pav', semilla: 5 })); fundir(K, eA, 0.005); gA.add(eA);
  gA.add(papert(K, X(0), 1.5, P4), solomon(K, X(1), 1.5, P4), feurzeig(K, X(2), 1.5, P4), kay(K, X(3), 1.5, P4), maestraCR(K, X(4), 1.5, P4));
  gA.add(ninaSala(K, X(0), 0.5, P4, { era: 70, semilla: 2 }), ninoSala(K, X(1), 0.5, P4, { era: 70, semilla: 3 }), ninaSala(K, X(2), 0.5, P4, { era: 80, semilla: 4 }), ninoSala(K, X(3), 0.5, P4, { era: 80, semilla: 5 }),
    estudianteClub(K, X(4), 0.5, P4, { semilla: 1, lleva: 'listado' }), estudianteClub(K, X(5), 0.5, P4, { semilla: 2, chica: true }));
  gA.add(estudianteClub(K, X(5), 1.5, P4, { semilla: 3, lleva: 'disquete' }));
  const objs = [[libroVygotsky(K), 1.7], [cajaMaterial(K), 2.4], [dynabook(K), 2.2], [figuraGolem(K), 3.2], [libroGolem(K), 3.2]];
  objs.forEach(([o, s], i) => { o.scale.setScalar(s); o.position.set(X(i) - 0.15, 0, 2.7); o.rotation.y = P4; gA.add(o); });
  const mq = maquetaTrenes(K); mq.scale.setScalar(1.15); mq.position.set(X(1) - 0.2, 0, 5.2); mq.rotation.y = P4; gA.add(mq);
  const st = serTortuga(K, X(4) - 0.3, 5.0, P4, { figura: 'estrella', semilla: 8, w: 1.3, d: 1.1 }); gA.add(st);

  const gB = escenaSecreto(K), gC = escenaCierre(K);
  window.__mit = Object.assign(window.__mit || {}, { gente: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, anim: vivo(gA), nombre: 'El elenco con nombre, los tipos y los objetos en fila',
      texto: 'Delante, de izquierda a derecha: Seymour Papert (el pelo rizado y canoso, la barba, el suéter y su libro azul), Cynthia Solomon, Wally Feurzeig (con el listado), Alan Kay (con el Dynabook de cartón bajo el brazo), la maestra de Costa Rica (con su caja de disquetes) y un muchacho del club. En medio, los tipos: niñas y niños de la sala de los setenta y de los ochenta y estudiantes del club de trenes. Al frente, los objetos: el libro de Vygotsky, la caja de disquetes, el Dynabook, la figurita de barro del Golem y el libro de Wiener; y la maqueta del club con su tablero de interruptores. A un lado, dos niños juegan a ser la tortuga.',
      nota: 'Firme: Papert (1928-2016, Ginebra y luego el MIT), Solomon (Logo, 1967), Feurzeig (BBN), Kay (Logo 1968, Dynabook 1972: licencia declarada), la maestra costarricense (1988, símbolo), Vygotsky solo como libro (1978). Estimado: la ropa y el aspecto de cada persona, el Dynabook de cartón y la maqueta. Se tocan: cada persona y cada objeto abren su ficha. ' + tri(gA) + ' k triángulos.',
      motor: 'En el juego: Papert llega con el saber 3 (hacia el minuto 8); Cynthia Solomon es la consejera; Feurzeig pasa por el laboratorio; Kay y la maestra de Costa Rica son visitas; el libro de Vygotsky es la herencia del saber 4; la caja de disquetes es el material; los niños y los estudiantes son la gente de la sala.' },
    { g: gB, anim: vivo(gB), luz: { ...LUCES.noche, cielo: ['#6c7cb0', '#3a3646', 0.85], sol: ['#a9b8ea', 0.55] }, nombre: 'El secreto: el Golem en una ventana del edificio 20, una noche de invierno',
      texto: 'De noche, con nieve, el barracón de madera del edificio 20 con ventanas en dos pisos y una sola encendida, la del medio del piso de abajo. En su alféizar, contra el vidrio encendido, una figurita de barro rojizo, un hombrecito tosco con tres letras hebreas en la frente (אמת, «emet», verdad), y a su lado un libro delgado de pie: «God & Golem, Inc.». Huellas en la nieve llegan hasta la ventana; un árbol pelado a cada lado; un charco de luz tibia sobre la nieve. Lo único que se mueve, además de los copos, es el brillo ámbar de las letras, que se enciende y se apaga despacio.',
      nota: 'Hecho: Norbert Wiener, profesor del MIT desde 1919, publicó «God & Golem, Inc.» (MIT Press, 1964), el año en que murió; el Golem que se anima combinando letras viene de textos judíos medievales. ⚖️ La palabra «emet» en la frente es parte de la leyenda, y nadie documentó nunca un golem: la tarjeta lo dice. Licencia: la ventana del edificio 20 es del juego (no se afirma que Wiener trabajara ahí); la figurita y la tapa del libro son de fantasía; el edificio, aquí simple (el definitivo es de otro archivo). ' + tri(gB) + ' k triángulos.',
      motor: 'En el juego: el hallazgo del secreto (no toca el balance): de noche, en invierno, al tocar la figurita o el libro; va al gabinete. La pista la da una vez la consejera: «Dicen que en el edificio de madera, las noches de invierno, alguien deja en una ventana un hombrecito de barro junto a un libro.»' },
    { g: gC, anim: vivo(gC), reco: true, nombre: 'El cierre: la tortuga sale de la sala',
      texto: 'De día, en la sala de computación: sobre el papel, la tortuga de piso acaba de dibujar la casa; Cynthia Solomon se agacha a mirarla y Papert observa desde el fondo. A un lado, un niño camina un cuadrado con los brazos abiertos mientras una niña le dicta; otros dos niños miran el dibujo. En el frente, la maestra de Costa Rica, con la caja de disquetes en los brazos, mira a la tortuga y se la lleva. Al fondo, el pizarrón con «PARA CUADRADO», la pared de dibujos y la fila de pantallas verdes.',
      nota: 'Hecho: el Programa de Informática Educativa de Costa Rica y la Fundación Omar Dengo (1987), con IBM y guiados por Papert, llevaron la tortuga a las escuelas costarricenses; a cuáles dio prioridad al empezar queda por verificar. ⚖️ Las zonas incómodas van en la tarjeta: las niñas que dejaron la sala y las promesas incumplidas. ' + tri(gC) + ' k triángulos.',
      motor: 'En el juego: la escena de cierre de la época (saber 6): la tortuga termina el dibujo, los niños juegan a ser la tortuga y la maestra se lleva los disquetes. La tarjeta de cierre cuenta Costa Rica, las niñas, las promesas y la regla de depurar.' },
  ];
}
