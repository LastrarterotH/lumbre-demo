/* ============================================================
   angicos/gente · fila 4 de la hoja: LA GENTE CON NOMBRE, LOS OBJETOS DE LA ÉPOCA, EL SECRETO Y EL CIERRE (docs/era13-plan.md)
   Paulo Freire (41 años en 1963, todavía sin la barba blanca), Marcos Guerra y los coordinadores universitarios, Valquíria
   Félix, los visitantes del 2 de abril (Goulart, Aluízio Alves, un acompañante, la prensa), la benzedeira y la niña que escucha;
   las fichas de cultura, la máquina de enseñar de Skinner (herencia: un objeto, no una persona), la cartilla, la tele de los
   años sesenta, el cuaderno donde se firma, las tiras de palabras y la libreta del levantamiento; y las dos escenas: el
   SECRETO (la reza al oído, en la última casa que da a la caatinga, al anochecer) y el CIERRE (la hora 40, la plaza de día,
   la mesa donde cada uno firma con su nombre). Las personas reales se muestran con respeto, sin caricatura, y cada una lleva
   su ficha.
   Lo firme: Freire (1921-1997) dirigía el Servicio de Extensión Cultural de la Universidad de Recife y llegaba de visita;
   Marcos Guerra armó el equipo de coordinadores en diciembre de 1962 y coordinó el círculo de la cárcel; Goulart y Aluízio
   Alves estuvieron en el cierre del 2-IV-1963; la prensa del mundo vino a mirar; la máquina de Skinner es de 1954; la
   «Eva viu a uva» es la frase de cartilla que Freire criticaba. Lo estimado (dicho en cada ficha): la ropa y el aspecto de
   cada persona (de época, no de una fotografía en particular; una búsqueda no confirmó imágenes de 1963 que describan sus
   rasgos), el modelo de la tele, de la cámara y de la máquina, los dibujos de las fichas (los de Brennand eran del Programa
   Nacional, 1963-64, no de Angicos: son «a la manera de»), y la última casa. Licencias declaradas: la regla de transmisión de
   las benzedeiras viene de un trabajo de campo de 2017 y se lleva a 1963; Valquíria Félix casi no tiene datos biográficos.
   Lo que NO va: Skinner en persona, Castelo Branco (se dice en la ficha del cierre, sin escena), soldados, la cárcel de
   Freire, ninguna oración escrita, destellos ni música.

   INTERFAZ PARA EL JUEGO (todas devuelven un THREE.Group, de pie en y = 0 y mirando a +z con giro 0; x, z, giro opcionales;
   op: { semilla, pose, e } y lo que diga cada una; las personas llevan userData.persona y se animan con animarTodo):
     freire(K, x, z, giro, op)          Paulo Freire: traje gris, anteojos de marco grueso, pelo oscuro peinado atrás, la carpeta
                                        de las fichas en la mano. Ficha propia.
     guerra(K, x, z, giro, op)          Marcos Guerra: camisa clara, pantalón oscuro, la carpeta con su lista.
     coordinador(K, …) · coordinadora(K, …) · valquiria(K, …)   los coordinadores universitarios (op.lleva: 'cuaderno').
     goulart(K, …) · aluizio(K, …) · acompanante(K, …) · periodista(K, …)   los visitantes del cierre (sobrios).
     benzedeira(K, x, z, giro, op)      la rezadora, mayor, de pañuelo, con su ramo (op.ramo: false sin ramo).
     ninaEscucha(K, x, z, giro, op)     la niña sentada que mira y escucha.
     ramo(K)                            el ramo de hojas verdes; al tocarlo, la tarjeta del secreto (userData.ficha).
     maquinaEnsenar(K)                  la caja con ventanilla, rollo, palanca y bandeja (la herencia de Skinner).
     cartilla(K, { abierta })           la cartilla de la campaña de 1947 («Eva viu a uva»).
     fichaCultura(K, n)                 la lámina n (1 a 6) sobre su caballete: naturaleza y cultura, el cazador, el pozo, la casa,
                                        el barro, el círculo.
     tele(K, { encendida })             el receptor de televisión de los sesenta (encendida: la pantalla con la lección).
     cuadernoFirmas(K)                  el cuaderno abierto con su pluma y su tintero, donde cada uno firma.
     tiraPalabra(K, palabra) · libreta(K) · carpetaFichas(K) · camara(K)
     escenaSecreto(K, { semilla })      la última casa, al anochecer → Group (userData.ramo, userData.benzedeira). Su luz: LUCES.anochecer.
     escenaCierre(K, { semilla })       la hora 40 en la plaza → Group (userData.mesa, userData.cuaderno).
   También reexporta gente, opcionesGente y LUCES de comun.js.
   ============================================================ */
import * as THREE from 'three';
import { POSES } from '../actores.js';
import {
  AN, pon, r2, O, h3, fundir, animarTodo, mirar, textura, lamina, brillo, cinta, casa, matriz, cruzeiro, suelo, mandacaru, xiquexique,
  juazeiro, carnauba, matorral, lajedo, banco, tamborete, mesa, farol, pizarra, pote, trouxa, gente, opcionesGente, LUCES, techoTeja,
  puertaMadera, ventanaMadera,
} from './comun.js';

export { gente, opcionesGente, LUCES };

export const FILA = {
  titulo: '4 · La gente con nombre, las herencias y el secreto', lista: true, clase: 'ancha', propio: true,
  sub: 'Paulo Freire, Marcos Guerra, los coordinadores y los visitantes; las fichas de cultura, la máquina de Skinner, la cartilla, la tele y el cuaderno de las firmas; la reza al oído en la última casa; y la hora 40 en la plaza. Cada tarjeta se encuadra sola',
};

/* ---------- colores propios ---------- */
const TN = {
  tinta: '#2a2019', papel: '#f4ecd6', papelD: '#e6d9b8', carton: '#a98558', cartonD: '#7d5f3b', cartonL: '#c4a174',
  sacoClaro: '#d9cfb4', sacoFreire: '#8e9198', sacoOscuro: '#2f3340', sacoGris: '#b8b3a6', corbata: '#2c3350', camisa: '#f4f1e8',
  chapa: '#8f9a8c', chapaD: '#6b7568', chapaL: '#b4bdae', baquelita: '#3a2d24', rollo: '#efe6cc',
  hoja: '#6f9050', hojaL: '#8fae67', hojaD: '#4f7d48',
};

/* ---------- utilidades chicas ---------- */
const bloque = (K, g, w, h, d, color, x, y, z, gr = 0.0015) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, gr ? O(gr) : { sinTinta: true }), x, y, z);
/* una persona con nombre o de un tipo: gente() con sus opciones de más */
function persona(K, x, z, giro, op, tipo, extra) {
  const { semilla = 0, pose = 'quieto', e = {}, ...resto } = op;
  return gente(K, x, z, giro, { tipo, semilla, pose, e, ...extra, ...resto });
}
const sobre = (p, y) => { p.position.y = y; return p; };

/* EL TRAJE: el saco con sus solapas, la camisa y la corbata, y las mangas largas (los brazos de la persona son piel) */
function traje(K, p, { saco = TN.sacoClaro, corbata = TN.corbata, camisa = TN.camisa, pantalon = null } = {}) {
  const tr = p.cabeza.parent, codoD = p.manoD.parent, codoI = p.manoI.parent;
  const oscuro = '#' + new THREE.Color(saco).multiplyScalar(0.86).getHexString();
  pon(tr, K.malla(K.cilindro(0.158, 0.2, 0.36, 12), saco, O(0.002)), 0, 0.16, 0);
  pon(tr, K.malla(K.cilindro(0.204, 0.214, 0.15, 12), saco, O(0.002)), 0, -0.045, 0);
  pon(tr, K.malla(K.caja(0.085, 0.24, 0.02), camisa, { sinTinta: true }), 0, 0.2, 0.176).rotation.x = -0.1;
  pon(tr, K.malla(K.caja(0.028, 0.19, 0.016), corbata, { sinTinta: true }), 0, 0.17, 0.188).rotation.x = -0.1;
  for (const s of [-1, 1]) {
    const so = pon(tr, K.malla(K.caja(0.05, 0.24, 0.02), oscuro, O(0.001)), s * 0.07, 0.2, 0.176); so.rotation.set(-0.1, 0, -s * 0.28);
  }
  for (const [codo, hom] of [[codoD, codoD.parent], [codoI, codoI.parent]]) {
    pon(hom, K.malla(K.capsula(0.056, 0.06, 0.6), saco, O(0.0015)), 0, -0.07, 0);
    pon(codo, K.malla(K.capsula(0.052, 0.05, 0.6), saco, O(0.0015)), 0, -0.065, 0);
  }
}
/* el pelo peinado atrás: el volumen sobre la nuca y la frente despejada */
function peinadoAtras(K, p, color) {
  const cab = p.cabeza;
  pon(cab, K.malla(K.esfera(0.125, 0.6), color, O(0.003)), 0, 0.12, -0.115).scale.set(1.15, 0.85, 1);
}
/* los anteojos de marco grueso (el vidrio, apenas un tinte) */
function anteojosGruesos(K, p) {
  const cab = p.cabeza;
  for (const s of [-1, 1]) {
    const aro = K.malla(K.toro(0.05, 0.015, Math.PI * 2, 0.5), '#1a1410', { sinTinta: true }); aro.position.set(s * 0.083, 0.0, 0.188); cab.add(aro);
    const pat = K.malla(K.caja(0.014, 0.014, 0.17), '#1a1410', { sinTinta: true }); pat.position.set(s * 0.19, 0.01, 0.1); pat.rotation.y = -s * 0.1; cab.add(pat);
  }
  const pu = K.malla(K.caja(0.045, 0.014, 0.014), '#1a1410', { sinTinta: true }); pu.position.set(0, 0.012, 0.2); cab.add(pu);
}

/* ---------- las cosas que se llevan en la mano ---------- */
/* LA CARPETA DE LAS FICHAS de cultura: tapa de cartón con su pila de láminas que asoma */
export function carpetaFichas(K) {
  const g = new THREE.Group();
  bloque(K, g, 0.2, 0.27, 0.04, TN.carton, 0, 0, 0);
  bloque(K, g, 0.186, 0.255, 0.034, TN.papel, 0.006, 0.004, 0.003, 0);
  bloque(K, g, 0.2, 0.27, 0.012, TN.cartonD, 0, 0, 0.022);
  bloque(K, g, 0.06, 0.03, 0.014, TN.papelD, 0, -0.04, 0.03, 0);
  return g;
}
/* LA CARPETA con la lista de los coordinadores */
function carpetaLista(K) {
  const g = new THREE.Group();
  bloque(K, g, 0.17, 0.23, 0.03, '#3f5a45', 0, 0, 0);
  bloque(K, g, 0.155, 0.215, 0.034, TN.papel, 0.006, 0.003, 0, 0);
  for (let i = 0; i < 4; i++) bloque(K, g, 0.1, 0.007, 0.036, '#8a8a82', 0.01, 0.07 - i * 0.04, 0, 0);
  return g;
}
/* LA LIBRETA del levantamiento del universo vocabular: tapa de cartón, las palabras anotadas, el lápiz */
export function libreta(K) {
  const g = new THREE.Group();
  bloque(K, g, 0.13, 0.19, 0.025, '#5a6a8a', 0, 0.095, 0);
  bloque(K, g, 0.118, 0.178, 0.028, TN.papel, 0.006, 0.095, 0, 0);
  for (let i = 0; i < 5; i++) bloque(K, g, 0.085, 0.006, 0.03, '#8a8a82', 0.008, 0.15 - i * 0.03, 0, 0);
  pon(g, K.malla(K.cilindro(0.007, 0.007, 0.17, 5), '#b9863a', { sinTinta: true }), 0.08, 0.1, 0.03).rotation.z = 0.12;
  g.userData.ficha = { titulo: 'La libreta del levantamiento', texto: 'En diciembre de 1962 los estudiantes recorrieron el pueblo con una libreta, anotando cómo hablaba la gente: cerca de 400 palabras, entre ellas «belota», «chuva», «inverno», «esmola», «promessa», «medo» y «coragem» (Guerra, 2013; Tribuna do Norte, 2013). De ahí salieron las palabras de los círculos.' };
  return g;
}
/* UNA TIRA DE PALABRA: el papel de embalar con la palabra anotada, para pegar en la pared de las palabras */
export function tiraPalabra(K, palabra = 'CHUVA') {
  const g = new THREE.Group();
  const t = lamina(K, K.matMapa(textura('an-tira-' + palabra, 192, 64, (c, w, h) => {
    c.fillStyle = '#efe2c2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b89c6a'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
    c.fillStyle = '#2d1f16'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 38px "Avenir Next", Arial, sans-serif'; c.fillText(palabra.toUpperCase(), w / 2, h / 2 + 2);
  })), 0.3, 0.1);
  t.position.y = 0.05; g.add(t);
  g.userData.ficha = { titulo: 'Una palabra de la gente', texto: 'Las palabras nacen donde la gente trabaja y conversa: las lavanderas en el açude, los albañiles en la obra, la feria del sábado, la puerta de la cárcel. Cada lugar da palabras de su peso: las del pozo hablan de la lluvia, las de la feria del precio, las de la cárcel del miedo.' };
  return g;
}
/* LA CÁMARA del fotógrafo de la prensa: una reflex de dos lentes de los años sesenta (modelo estimado) */
export function camara(K) {
  const g = new THREE.Group();
  bloque(K, g, 0.1, 0.11, 0.09, '#1c1a19', 0, 0, 0);
  bloque(K, g, 0.104, 0.02, 0.094, '#8a8c8c', 0, 0.062, 0, 0);
  for (const y of [0.025, -0.03]) pon(g, K.malla(K.cilindro(0.028, 0.03, 0.05, 10), '#2a2a2c', O(0.001)), 0, y, 0.065).rotation.x = Math.PI / 2;
  bloque(K, g, 0.07, 0.02, 0.07, '#2a2a2c', 0, 0.082, -0.005, 0.001);
  return g;
}
/* EL RAMO de la benzedeira: tallos y hojas verdes en un manojo (al tocarlo, la tarjeta del secreto) */
export function ramo(K) {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, r = 0.012 + (i % 2) * 0.014;
    pon(g, K.malla(K.cilindro(0.004, 0.005, 0.17, 4), '#5a4a30', { sinTinta: true }), Math.sin(a) * r, 0.085, Math.cos(a) * r).rotation.set(Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12);
  }
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, h = 0.13 + (i % 4) * 0.045, r = 0.02 + (i % 3) * 0.022;
    const l = K.malla(K.esfera(0.028, 0.45), [TN.hoja, TN.hojaL, TN.hojaD][i % 3], O(0.0015));
    l.scale.set(0.55, 1.5, 0.3); l.position.set(Math.sin(a) * r, h, Math.cos(a) * r); l.rotation.set(Math.cos(a) * 0.5, a, -Math.sin(a) * 0.5); g.add(l);
  }
  pon(g, K.malla(K.cilindro(0.016, 0.016, 0.03, 6), '#c9b892', { sinTinta: true }), 0, 0.03, 0);    // el hilo con que se ata
  g.userData.ficha = { titulo: 'El ramo: la reza al oído', texto: 'Las benzedeiras del sertón aprenden de niñas, al oído, de alguien que ya tiene el don: un hombre se lo enseña a una mujer, una mujer a un hombre. Una reza que anda en boca de todos pierde su fuerza. En el año en que Angicos aprendió a escribir, este saber siguió sin escribirse. ⚖️ La regla del sexo opuesto la cuentan las propias benzedeiras; no todas la siguen, y las oraciones no se publican. Licencia declarada: la regla viene de un trabajo de campo de 2017 (Cunha y Assunção) y el juego la lleva a 1963.' };
  return g;
}

/* ---------- las personas con nombre ---------- */
const FICHA = {
  freire: { titulo: 'Paulo Freire (1921-1997)', texto: 'Dirigía el Servicio de Extensión Cultural de la Universidad de Recife. Los círculos los llevaban los estudiantes y él llegaba de visita desde Recife, con las fichas de cultura. En 1963 tenía 41 años. Su regla, para siempre: leer el mundo antes que la palabra. Después del golpe de 1964 estuvo preso entre 70 y 75 días, se asiló en Bolivia y pasó a Chile, donde se escribió Pedagogía del oprimido. ⚖️ Su método tuvo críticas: una democracia de los textos que casi se reducía al voto y una conciencia que llevaba una élite ilustrada (Germano, 1997). Estimado: el traje, los anteojos y el pelo oscuro peinado atrás son de época, no de una fotografía en particular.' },
  guerra: { titulo: 'Marcos Guerra', texto: 'Estudiante de Derecho y presidente de la Unión Estatal de Estudiantes: armó en diciembre de 1962 el equipo de coordinadores (21 estudiantes, la mayoría universitarios) y coordinó el círculo de la cárcel pública (Guerra, 2013; Lyra, 1996). Después del golpe fue preso y exiliado. Es la voz del pueblo de noche y de los coordinadores. Estimado: su aspecto.' },
  coord: { titulo: 'Los coordinadores', texto: 'Unos veinte estudiantes, la mayoría universitarios de Natal, recorrieron el pueblo en diciembre de 1962 anotando cómo hablaba la gente y después coordinaron los círculos de noche. Camisa clara y pantalón oscuro; blusa blanca y falda: la ropa de estudiante de la época (estimado).' },
  valquiria: { titulo: 'Valquíria Félix', texto: 'Estudiante de Derecho, coordinó uno de los círculos del pueblo. Casi no hay datos biográficos suyos: la figura es un homenaje, no un retrato.' },
  goulart: { titulo: 'João Goulart (1918-1976)', texto: 'Presidente de Brasil. Estuvo en Angicos el 2 de abril de 1963, para la hora 40, con ministros y gobernadores del Nordeste (Tribuna do Norte, 2013; Germano, 1997). Un año después lo derrocó el golpe. Se lo muestra de lejos y sobrio.' },
  aluizio: { titulo: 'Aluízio Alves (1921-2006)', texto: 'Gobernador de Rio Grande do Norte. Abrió la clase inaugural el 18 de enero de 1963 y estuvo en el cierre del 2 de abril. El convenio del proyecto lo firmaron el Ministerio de Educación, la SUDENE, el gobierno del estado y la USAID, dentro de la Alianza para el Progreso.' },
  ministro: { titulo: 'Los que acompañaron', texto: 'Con el presidente llegaron ministros y gobernadores del Nordeste y el secretario de Educación, Calazans Fernandes. Asistió también el general Castelo Branco, de uniforme: un año después encabezó el régimen. Aquí no se lo pone en escena.' },
  prensa: { titulo: 'La prensa de afuera', texto: 'Vinieron a mirar periodistas del mundo: The New York Times lo contó el 2 de julio de 1963; también Time, Le Monde y la Associated Press (Germano, 1997). Estimado: la cámara y la ropa.' },
  benz: { titulo: 'La benzedeira', texto: 'Rezadora del sertón que cura con un ramo verde y una oración en voz baja. Aprendió de niña, al oído, de alguien que ya tenía el don. El juego no dice ninguna oración ni describe la cura: dice que existe y cómo pasa. Licencia declarada: la regla viene de un trabajo de campo de 2017 y se lleva a 1963.' },
  nina: { titulo: 'La niña que escucha', texto: 'Una niña del pueblo sentada cerca de la benzedeira: mira y escucha. Lo que se enseña al oído no se escribe.' },
};

/* PAULO FREIRE en 1963: 41 años, el pelo oscuro peinado atrás, anteojos de marco grueso, traje gris y la carpeta de las fichas.
   Todavía sin la barba blanca (la barba es de años después, del exilio). */
export function freire(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 2, ...op }, 'freire', { ropa: 'corta', sinFlecos: true, colorRopa: TN.sacoFreire, pantalon: '#7d8087', zapato: '#3a2c22', piel: 1, pelo: 'corto', colorPelo: '#241c18', ...FICHA.freire });
  const p = g.userData.persona;
  traje(K, p, { saco: TN.sacoFreire });
  peinadoAtras(K, p, '#241c18'); anteojosGruesos(K, p);
  if (op.carpeta !== false) { const c = carpetaFichas(K); c.position.set(0, -0.1, 0.07); c.rotation.set(0, 0, 0.08); p.sostener(c, 'I'); }
  return g;
}
/* MARCOS GUERRA: el estudiante que coordinó al equipo, de camisa clara y pantalón oscuro, con su carpeta de la lista */
export function guerra(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 1, ...op }, 'coordinador', { ropa: 'corta', sinFlecos: true, colorRopa: '#f4f1e8', pantalon: '#454a58', zapato: '#1d1c1b', piel: 1, pelo: 'corto', colorPelo: '#1f1a17', ...FICHA.guerra });
  if (op.carpeta !== false) { const c = carpetaLista(K); c.position.set(0, -0.11, 0.06); g.userData.persona.sostener(c, 'I'); }
  return g;
}
/* los coordinadores universitarios y Valquíria Félix */
export const coordinador = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 3, ...op }, 'coordinador', FICHA.coord);
export const coordinadora = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 4, lleva: 'cuaderno', ...op }, 'coordinadora', FICHA.coord);
export const valquiria = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 7, lleva: 'cuaderno', ...op }, 'coordinadora', FICHA.valquiria);

/* LOS VISITANTES del 2 de abril, sobrios: el presidente (traje oscuro), el gobernador (traje gris claro), un acompañante */
export function goulart(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 5, ...op }, 'goulart', { ropa: 'corta', sinFlecos: true, colorRopa: TN.sacoOscuro, pantalon: TN.sacoOscuro, zapato: '#16130f', piel: 0, pelo: 'corto', colorPelo: '#241d1a', ...FICHA.goulart });
  traje(K, g.userData.persona, { saco: TN.sacoOscuro, corbata: '#7b2f2f' }); peinadoAtras(K, g.userData.persona, '#241d1a');
  return g;
}
export function aluizio(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 6, ...op }, 'aluizio', { ropa: 'corta', sinFlecos: true, colorRopa: TN.sacoGris, pantalon: '#a8a398', zapato: '#2a2420', piel: 0, pelo: 'corto', colorPelo: '#2e2823', ...FICHA.aluizio });
  traje(K, g.userData.persona, { saco: TN.sacoGris, corbata: '#3c4a66' }); peinadoAtras(K, g.userData.persona, '#2e2823');
  return g;
}
export function acompanante(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 8, ...op }, 'ministro', { ropa: 'corta', sinFlecos: true, colorRopa: '#4a4c52', pantalon: '#4a4c52', zapato: '#16130f', piel: 1, pelo: 'corto', colorPelo: '#cfcac0', ...FICHA.ministro });
  traje(K, g.userData.persona, { saco: '#4a4c52', corbata: '#c9c3b4' });
  return g;
}
/* EL FOTÓGRAFO de la prensa: mira por el visor de la cámara a la altura del pecho */
export function periodista(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 9, pose: 'leer', ...op }, 'periodista', { ropa: 'corta', sinFlecos: true, colorRopa: '#e4dfd0', pantalon: '#4a4a52', zapato: '#241f1a', piel: 0, pelo: 'corto', colorPelo: '#2a2420', ...FICHA.prensa });
  const c = camara(K); c.position.set(-0.08, -0.03, 0.04); c.rotation.set(0.3, 0, 0); g.userData.persona.sostener(c, 'D');
  return g;
}

/* la pose de la rezadora: sentada, la mano izquierda en la rodilla y la derecha en alto con el ramo, que apenas se mece
   (se registra aquí: la persona de actores.js la lee por su nombre) */
POSES.rezar = (o, t, e, sc) => {
  const y = POSES.sentado(o, t, e, sc), a = Math.sin(t * 0.9);
  o['bI.x'] = -0.55; o['cI.x'] = -0.75; o['bI.z'] = 0.2;
  o['bD.x'] = -1.25 + 0.05 * a; o['cD.x'] = -1.0 + 0.1 * a; o['bD.z'] = -0.25;
  o['ca.x'] = 0.12; o['ca.y'] = 0.25 + 0.1 * Math.sin(t * 0.35); o['tr.x'] = 0.04;
  return y;
};
/* LA BENZEDEIRA: una mujer mayor de vestido oscuro y pañuelo claro, sentada, con su ramo de hojas en alto. La niña, a su lado. */
export function benzedeira(K, x = 0, z = 0, giro = 0, op = {}) {
  const { ramo: conRamo = true, ...resto } = op;
  const g = persona(K, x, z, giro, { semilla: 4, pose: 'rezar', e: { asiento: 0.19 }, ...resto }, 'mayor', { colorRopa: '#6a6078', ...FICHA.benz });
  if (conRamo) { const r = ramo(K); r.position.set(0, -0.02, 0.0); r.rotation.set(Math.PI / 2, 0, 0); r.scale.setScalar(1.5); g.userData.persona.sostener(r, 'D'); g.userData.ramo = r; }
  return g;
}
export const ninaEscucha = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 3, pose: 'suelo', ...op }, 'nina', { colorRopa: '#5f86b8', ...FICHA.nina });

/* ---------- las herencias y los objetos ---------- */
/* LA MÁQUINA DE ENSEÑAR de Skinner (1954; modelo estimado): una caja de chapa con la ventanilla donde asoma la pregunta, el rollo
   de papel al costado, la palanca y la bandeja donde se escribe la respuesta. Un objeto: Skinner nunca estuvo en Angicos. */
export function maquinaEnsenar(K) {
  const g = new THREE.Group();
  bloque(K, g, 0.4, 0.13, 0.3, TN.chapa, 0, 0.065, 0);                         // la caja
  bloque(K, g, 0.42, 0.02, 0.32, TN.chapaD, 0, 0.01, 0, 0.001);                 // el zócalo
  const tapa = bloque(K, g, 0.4, 0.03, 0.2, TN.chapaL, 0, 0.165, -0.04); tapa.rotation.x = -0.32;        // la tapa inclinada, con su ventanilla
  const ven = new THREE.Group(); ven.position.set(0, 0.175, 0.0); ven.rotation.x = -0.32; g.add(ven);
  pon(ven, K.malla(K.caja(0.25, 0.012, 0.11), '#26221e', O(0.001)), 0, 0.0, 0.0);
  const t = lamina(K, K.matMapa(textura('an-paso', 192, 96, (c, w, h) => {
    c.fillStyle = TN.papel; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2019'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 24px "Avenir Next", Arial, sans-serif'; c.fillText('PASO 7', w / 2, h * 0.24);
    c.font = '800 34px "Avenir Next", Arial, sans-serif'; c.fillText('3 + 4 = __', w / 2, h * 0.62);
  })), 0.2, 0.09); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.0065, 0); ven.add(t);
  const ro = K.malla(K.cilindro(0.045, 0.045, 0.1, 12), TN.rollo, O(0.0015)); ro.rotation.x = Math.PI / 2; ro.position.set(-0.24, 0.12, -0.02); g.add(ro);      // el rollo de papel
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.052, 0.052, 0.01, 12), TN.chapaD, O(0.001)), -0.24, 0.12, -0.02 + s * 0.056).rotation.x = Math.PI / 2;
  pon(g, K.malla(K.caja(0.07, 0.006, 0.2), TN.rollo, { sinTinta: true }), -0.2, 0.162, 0.06).rotation.x = -0.3;
  pon(g, K.malla(K.cilindro(0.012, 0.012, 0.1, 6), TN.baquelita, O(0.001)), 0.23, 0.14, 0.05).rotation.z = -0.5;       // la palanca
  pon(g, K.malla(K.esfera(0.026, 0.5), TN.baquelita, O(0.001)), 0.265, 0.185, 0.05);
  bloque(K, g, 0.3, 0.02, 0.1, TN.chapaD, 0, 0.04, 0.2);                           // la bandeja de la respuesta
  bloque(K, g, 0.24, 0.006, 0.07, TN.papel, 0, 0.054, 0.2, 0);
  pon(g, K.malla(K.cilindro(0.006, 0.006, 0.11, 5), '#b9863a', { sinTinta: true }), 0.08, 0.06, 0.2).rotation.set(0, 0.6, Math.PI / 2);
  g.userData.ficha = { titulo: 'La máquina de enseñar (B. F. Skinner, 1954)', texto: 'Herencia: Skinner nunca estuvo en Angicos. Vio a veinte niños esperando la corrección del mismo ejercicio y armó una caja que muestra una pregunta chica y da la respuesta al momento, para que cada uno avance a su paso. Su regla: pasos chicos y respuesta al momento; lo ejercitado se fija. ⚖️ Quería sacar el castigo de la escuela. La crítica también cuenta: Chomsky (1959) y el desinflarse de la moda de las máquinas a fines de los sesenta. El modelo es estimado.' };
  return g;
}
/* LA CARTILLA de la campaña de 1947: tapa de cartón, y abierta, la página de las vocales, las sílabas y la frase «Eva viu a uva» */
export function cartilla(K, { abierta = true } = {}) {
  const g = new THREE.Group();
  const pag = lado => lamina(K, K.matMapa(textura('an-cartilla-' + lado, 128, 176, (c, w, h) => {
    c.fillStyle = '#f1e8d0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2d1f16'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lineas = lado ? [['A E I O U', 22], ['BA BE BI BO BU', 17], ['Eva viu a uva', 20], ['Ivo viu o ovo', 17]] : [['CARTILHA', 26], ['do adulto', 17], ['1947', 22]];
    lineas.forEach(([t, s], i) => { c.font = `800 ${s}px "Avenir Next", Arial, sans-serif`; c.fillText(t, w / 2, h * (0.2 + i * 0.2)); });
  })), 0.16, 0.22);
  if (!abierta) { bloque(K, g, 0.17, 0.02, 0.23, '#4f6a8f', 0, 0.01, 0); const t = pag(0); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.0215, 0); g.add(t); }
  else for (const s of [-1, 1]) {
    const m = new THREE.Group(); m.position.set(s * 0.078, 0.01, 0); m.rotation.z = -s * 0.06; g.add(m);
    bloque(K, m, 0.17, 0.014, 0.23, s < 0 ? '#4f6a8f' : '#e9dfc4', 0, 0.007, 0);
    const t = pag(s < 0 ? 0 : 1); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.0148, 0); m.add(t);
  }
  g.userData.ficha = { titulo: 'La cartilla (la campaña de 1947)', texto: 'La Campanha de Educação de Adolescentes e Adultos llevó la misma cartilla a todo el país: la lección partida en sílabas y frases como «Eva viu a uva», que Freire criticaba porque no decían nada a un adulto trabajador. Es el camino de antes: la misma lección para todos. Rinde ya y no cuesta palabras, pero el círculo se vacía.' };
  return g;
}
/* LA FICHA DE CULTURA n (1 a 6) sobre su caballete: la serie de dibujos que se discute antes de la primera palabra. Dibujada «a la
   manera de»: los dibujos de Francisco Brennand eran del Programa Nacional (1963-64), no de Angicos. */
const FICHAS_CULTURA = [
  { t: 'Ficha 1 · El hombre en la naturaleza y en la cultura', x: 'La serie abre la discusión: lo que hizo la naturaleza (el cerro, el árbol, el pájaro) y lo que hizo la gente (el pozo, la casa). El que nunca leyó descubre que ya hace cultura.' },
  { t: 'Ficha 2 · El cazador', x: 'El cazador que fabrica su arco: el que no sabe leer también crea cultura con su trabajo.' },
  { t: 'Ficha 3 · El pozo', x: 'El pozo y la mujer con su lata: la gente transforma la naturaleza con el trabajo y le pone nombre.' },
  { t: 'Ficha 4 · La casa', x: 'La casa de barro con su puerta y su ventana: obra de las manos del pueblo.' },
  { t: 'Ficha 5 · El barro', x: 'El barro y la vasija: de la materia a la forma, de la necesidad a la cultura.' },
  { t: 'Ficha 6 · El círculo de cultura', x: 'La gente conversa alrededor de la luz: así se discute, de pie o sentados, sin que nadie enseñe a nadie de arriba.' },
];
const texFichaCultura = i => textura('an-fcultura-' + i, 416, 300, (g, w, h) => {
  const tinta = '#2a2019';
  g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, w, h);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = tinta; g.lineWidth = 3.5;
  const rect = (x, y, ww, hh, c) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); g.strokeRect(x, y, ww, hh); };
  const circ = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = c; g.fill(); g.stroke(); };
  const poly = (pts, c) => { g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
  const line = (...pts) => { g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const gente = (x, y, s, c) => { circ(x, y - 66 * s, 10 * s, '#d9a97c'); poly([[x - 10 * s, y - 54 * s], [x + 10 * s, y - 54 * s], [x + 13 * s, y - 24 * s], [x - 13 * s, y - 24 * s]], c); line([x - 6 * s, y - 24 * s], [x - 7 * s, y]); line([x + 6 * s, y - 24 * s], [x + 7 * s, y]); };
  const arbol = (x, y, s) => { rect(x - 5 * s, y - 40 * s, 10 * s, 40 * s, '#8a6446'); circ(x, y - 58 * s, 26 * s, '#8fae67'); circ(x - 16 * s, y - 46 * s, 16 * s, '#6f9050'); };
  const sol = (x, y) => { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; line([x + Math.cos(a) * 24, y + Math.sin(a) * 24], [x + Math.cos(a) * 34, y + Math.sin(a) * 34]); } circ(x, y, 18, '#f0d58a'); };
  const pozo = (x, y, s) => { rect(x - 24 * s, y - 30 * s, 48 * s, 30 * s, '#b9b0a2'); for (let k = 0; k < 3; k++) line([x - 24 * s, y - (8 + k * 9) * s], [x + 24 * s, y - (8 + k * 9) * s]); line([x - 22 * s, y - 30 * s], [x - 22 * s, y - 70 * s]); line([x + 22 * s, y - 30 * s], [x + 22 * s, y - 70 * s]); poly([[x - 30 * s, y - 70 * s], [x + 30 * s, y - 70 * s], [x, y - 90 * s]], '#c46a40'); };
  const casa = (x, y, s) => { rect(x - 34 * s, y - 38 * s, 68 * s, 38 * s, '#efc9b8'); poly([[x - 42 * s, y - 38 * s], [x + 42 * s, y - 38 * s], [x, y - 70 * s]], '#c46a40'); rect(x - 7 * s, y - 24 * s, 14 * s, 24 * s, '#3f63a3'); rect(x + 14 * s, y - 30 * s, 12 * s, 12 * s, '#bcd6e2'); };
  const cerro = () => poly([[0, h * 0.72], [w * 0.2, h * 0.5], [w * 0.38, h * 0.62], [w * 0.52, h * 0.72]], '#d8c08f');
  const suelo = () => { g.fillStyle = '#e2c9a0'; g.fillRect(0, h * 0.72, w, h * 0.28); line([0, h * 0.72], [w, h * 0.72]); };
  g.strokeRect(10, 10, w - 20, h - 20);
  if (i === 0) {
    g.fillStyle = '#cfe3ea'; g.fillRect(12, 12, w / 2 - 12, h * 0.72 - 12); g.fillStyle = '#e8dcc0'; g.fillRect(w / 2, 12, w / 2 - 12, h * 0.72 - 12);
    suelo(); cerro(); sol(70, 62); arbol(150, h * 0.8, 1.0); line([w / 2, 12], [w / 2, h - 12]);
    pozo(w * 0.7, h * 0.8, 0.9); casa(w * 0.88, h * 0.8, 0.8); gente(w * 0.54, h * 0.9, 0.65, '#a6463a');
  } else if (i === 1) {
    sol(340, 60); suelo(); arbol(330, h * 0.82, 1.1); circ(300, 110, 8, '#5d6068'); poly([[290, 112], [312, 100], [306, 116]], '#5d6068');
    gente(120, h * 0.9, 1.3, '#a89468'); line([150, 150], [210, 112]); g.beginPath(); g.arc(150, 150, 38, -1.1, 1.1); g.stroke(); line([160, 113], [160, 187]);
  } else if (i === 2) {
    suelo(); pozo(150, h * 0.82, 1.5);
    for (const [cx, cy] of [[310, 58], [360, 80]]) { circ(cx, cy, 18, '#e8e4dc'); circ(cx + 20, cy + 4, 16, '#e8e4dc'); }
    line([280, 112], [286, 128]); line([300, 118], [306, 134]); line([330, 122], [336, 138]);
    gente(290, h * 0.9, 1.15, '#41507a'); rect(280, 126, 20, 16, '#9a6a3c');
  } else if (i === 3) {
    sol(60, 56); suelo(); casa(200, h * 0.85, 2.1); arbol(340, h * 0.86, 1.1); rect(370, h * 0.55, 10, h * 0.31, '#5e8f7c'); rect(352, h * 0.62, 18, 8, '#5e8f7c');
  } else if (i === 4) {
    suelo(); rect(70, h * 0.62, 280, 14, '#8a6446'); line([90, h * 0.62 + 14], [86, h * 0.9]); line([330, h * 0.62 + 14], [334, h * 0.9]);
    poly([[160, h * 0.62], [150, h * 0.46], [176, h * 0.32], [214, h * 0.32], [240, h * 0.46], [230, h * 0.62]], '#c46a40'); line([156, h * 0.5], [234, h * 0.5]); line([160, h * 0.57], [230, h * 0.57]);
    g.beginPath(); g.ellipse(270, h * 0.58, 26, 12, 0, 0, Math.PI * 2); g.fillStyle = '#a3532f'; g.fill(); g.stroke(); circ(100, h * 0.5, 14, '#d9a97c'); circ(122, h * 0.52, 12, '#d9a97c');
  } else {
    const cx = w / 2, cy = h * 0.62; rect(cx - 55, 40, 110, 70, '#2f3b33'); line([cx - 40, 62], [cx + 40, 62]); line([cx - 40, 82], [cx + 20, 82]);
    for (let k = 0; k < 7; k++) { const a = Math.PI * 0.12 + k / 6 * Math.PI * 0.76 + Math.PI; const px = cx + Math.cos(a) * 130, py = cy + 40 + Math.sin(a) * -40 + 60; gente(px, py, 0.7, ['#41507a', '#a6463a', '#8fae67', '#d9a441', '#3f63a3', '#efe9dc', '#7a4a4a'][k]); }
    circ(cx, cy + 20, 9, '#f0d58a');
  }
});
export function fichaCultura(K, n = 1) {
  const i = (((Math.round(n) - 1) % 6) + 6) % 6, g = new THREE.Group(), W = 0.5, H = 0.36;
  for (const s of [-1, 1]) g.add(cinta(K, [s * (W / 2 - 0.04), 0, 0.1], [s * (W / 2 - 0.06), 0.62, 0], 0.022, AN.maderaD));
  g.add(cinta(K, [0, 0, -0.17], [0, 0.6, -0.01], 0.02, AN.maderaD));
  pon(g, K.malla(K.caja(r2(W + 0.04), r2(H + 0.04), 0.018), TN.papelD, O(0.0012)), 0, 0.5, 0.012);
  const p = lamina(K, K.matMapa(texFichaCultura(i)), W, H); p.position.set(0, 0.5, 0.024); g.add(p);
  pon(g, K.malla(K.caja(r2(W + 0.04), 0.02, 0.05), AN.madera, O(0.001)), 0, 0.3, 0.035);
  g.userData.ficha = { titulo: FICHAS_CULTURA[i].t, texto: FICHAS_CULTURA[i].x + ' Licencia declarada: los dibujos de Brennand eran del Programa Nacional (1963-64), no de Angicos; estas son fichas «a la manera de».' };
  return g;
}
/* EL RECEPTOR DE TELEVISIÓN de los sesenta (modelo estimado): el mueble de madera con su pantalla redondeada, el panel de perillas
   y el parlante, las patas finas y las orejas de conejo. Encendida: la pantalla muestra la lección. */
export function tele(K, { encendida = false } = {}) {
  const g = new THREE.Group();
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const p = K.malla(K.cilindro(0.012, 0.018, 0.16, 6), AN.maderaD, O(0.001)); p.position.set(x * 0.17, 0.08, z * 0.1); p.rotation.set(z * 0.1, 0, -x * 0.1); g.add(p); }
  bloque(K, g, 0.46, 0.34, 0.3, AN.maderaL, 0, 0.33, 0);
  bloque(K, g, 0.47, 0.02, 0.31, AN.maderaD, 0, 0.5, 0, 0.001);
  bloque(K, g, 0.3, 0.255, 0.012, '#26231f', -0.06, 0.34, 0.152, 0.001);                      // el marco de la pantalla
  const t = textura('an-tele-' + (encendida ? 'on' : 'off'), 160, 128, (c, w, h) => {
    if (!encendida) { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#59605f'); gr.addColorStop(1, '#2f3433'); c.fillStyle = gr; c.fillRect(0, 0, w, h); return; }
    c.fillStyle = '#c8ccc4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f3b33'; c.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.48);
    c.strokeStyle = '#eeeadc'; c.lineWidth = 4; c.lineCap = 'round'; for (const y of [0.24, 0.38]) { c.beginPath(); c.moveTo(w * 0.22, h * y); c.lineTo(w * (y < 0.3 ? 0.7 : 0.55), h * y); c.stroke(); }
    c.fillStyle = '#4a4a4c'; c.beginPath(); c.arc(w * 0.5, h * 0.7, 9, 0, 7); c.fill(); c.fillRect(w * 0.44, h * 0.76, 12, 34);
    c.fillStyle = 'rgba(0,0,0,0.07)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
  });
  const pan = lamina(K, K.matMapa(t, encendida ? { emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55 } : {}), 0.27, 0.225); pan.position.set(-0.06, 0.34, 0.16); g.add(pan);
  bloque(K, g, 0.1, 0.25, 0.012, '#4a3524', 0.17, 0.34, 0.152, 0.001);                          // el panel de la derecha
  for (let k = 0; k < 6; k++) pon(g, K.malla(K.caja(0.07, 0.006, 0.01), '#2a2018', { sinTinta: true }), 0.17, 0.4 + k * 0.014, 0.16);   // la rejilla del parlante
  for (const y of [0.3, 0.24]) { const p = K.malla(K.cilindro(0.017, 0.017, 0.016, 8), '#d8cdb0', O(0.001)); p.rotation.x = Math.PI / 2; p.position.set(0.17, y, 0.162); g.add(p); }
  pon(g, K.malla(K.cilindro(0.025, 0.03, 0.025, 8), AN.negro, O(0.001)), 0, 0.522, -0.02);
  for (const s of [-1, 1]) g.add(cinta(K, [0, 0.53, -0.02], [s * 0.2, 0.74, -0.04], 0.007, '#9aa097', { sinTinta: true }));
  g.userData.ficha = { titulo: 'La televisión', texto: 'Un receptor de los años sesenta. La televisión prometía llevar la misma lección a mil aulas a la vez: la Telesecundaria mexicana (1968) la llevó por tele a pueblos sin profesor. Es la herencia del camino de la eficiencia. No se sabe si en Angicos había una en 1963 (por verificar); el modelo es estimado.' };
  return g;
}
/* EL CUADERNO DONDE SE FIRMA: grande, abierto, con la lista de nombres escritos de puño y letra, la pluma y el tintero */
export function cuadernoFirmas(K) {
  const g = new THREE.Group();
  const pag = lado => lamina(K, K.matMapa(textura('an-firmas-' + lado, 160, 220, (c, w, h) => {
    c.fillStyle = '#f1e8d0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b8a888'; c.lineWidth = 1.5;
    for (let i = 0; i < 11; i++) {
      const y = 30 + i * 16; c.beginPath(); c.moveTo(12, y + 4); c.lineTo(w - 12, y + 4); c.stroke();
      c.strokeStyle = '#2b2f4a'; c.lineWidth = 2.2; c.beginPath(); const largo = 40 + h3(i, lado, 3) * 80; c.moveTo(16, y);
      for (let k = 1; k <= 7; k++) c.lineTo(16 + largo * k / 7, y - 3 - h3(i, k, lado + 5) * 9);
      c.stroke(); c.strokeStyle = '#b8a888'; c.lineWidth = 1.5;
    }
  })), 0.16, 0.22);
  for (const s of [-1, 1]) {
    const m = new THREE.Group(); m.position.set(s * 0.082, 0.012, 0); m.rotation.z = -s * 0.04; g.add(m);
    bloque(K, m, 0.17, 0.016, 0.23, s < 0 ? '#e9dfc4' : '#f1e8d0', 0, 0.008, 0);
    const t = pag(s < 0 ? 0 : 1); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.0168, 0); m.add(t);
  }
  bloque(K, g, 0.4, 0.014, 0.28, '#2f3b33', 0, 0.002, 0.0, 0.001);
  pon(g, K.malla(K.cilindro(0.022, 0.026, 0.04, 8), '#26262a', O(0.001)), 0.23, 0.02, -0.08);                        // el tintero
  pon(g, K.malla(K.cilindro(0.006, 0.005, 0.2, 5), '#b9863a', { sinTinta: true }), 0.2, 0.03, 0.02).rotation.set(0.1, -0.5, Math.PI / 2 - 0.12);   // la pluma
  g.userData.ficha = { titulo: 'El cuaderno de las firmas', texto: 'En la hora 40, el 2 de abril de 1963, los alumnos escribieron su nombre delante del pueblo y uno habló por todos. Antes de aprender, muchos firmaban con el dedo. La frase que la prensa local atribuye al alumno Antônio Silva, «Temos muita necessidade das coisas que nós não sabia», puede ir aquí si se confirma en Lyra. Aquí las firmas son rayas sin letras: no se inventan nombres.' };
  return g;
}

/* ---------- la escena del SECRETO ---------- */
/* una hilera de estacas de cerca (los palos de la caatinga), a lo largo de una recta */
function cerca(K, a, b, n = 7) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const t = i / (n - 1), x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; pon(g, K.malla(K.cilindro(0.014, 0.018, 0.36 + h3(i, 3) * 0.08, 5), AN.troncoD, O(0.001)), x, 0.18, z); }
  g.add(cinta(K, [a[0], 0.28, a[1]], [b[0], 0.28, b[1]], 0.01, AN.tronco, { sinTinta: true }), cinta(K, [a[0], 0.17, a[1]], [b[0], 0.17, b[1]], 0.01, AN.tronco, { sinTinta: true }));
  return g;
}
/* LA ÚLTIMA CASA, al anochecer: la que da a la caatinga. Una casa de cal con su corredor bajo el alero, el farol apenas encendido
   en el poste, y sentadas en la tarima la benzedeira con su ramo y la niña que mira y escucha. Sobria: sin destellos, sin
   ventanas que brillen; la luz del farol y del vano, tenue. userData: { ramo, benzedeira, nina }. */
export function escenaSecreto(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), env = new THREE.Group(), vivos = new THREE.Group();
  const libre = (x, z) => !(x > -2.2 && x < 1.1 && z > -1.75 && z < 0.55) && !(x > 0.5 && x < 2.0 && z > 0.3 && z < 1.6 && Math.abs((z - 0.5) - (x - 0.9) * 0.9) < 0.3);
  env.add(suelo(K, 6.0, 4.4, 0.2, 0.15, { tipo: 'tierra', semilla: semilla + 12, matas: 0.5, libre }));
  const H = 1.3, zf = -0.55, cx = -0.6;
  // la casa: el cuerpo de cal con su zócalo, el techo de dos aguas, la puerta y las ventanas a escala de las personas
  pon(env, K.malla(K.caja(2.6, H, 1.0), AN.cal, O(0.003)), cx, H / 2, zf - 0.5);
  pon(env, K.malla(K.caja(2.62, 0.2, 1.02), AN.ocre, O(0.0015)), cx, 0.1, zf - 0.5);
  const t = techoTeja(K, 2.9, 1.5, 0.5); t.position.set(cx, H - 0.03, zf - 0.45); t.traverse(h => { if (h.isMesh) h.castShadow = false; }); env.add(t);   // el techo no echa sombra sobre el corredor: las dos figuras se ven
  const pu = puertaMadera(K, { color: AN.verde, abierta: false }); pu.scale.setScalar(2.9); pu.position.set(cx - 0.7, 0.06, zf + 0.012); env.add(pu);
  for (const x of [cx + 0.45, cx + 0.95]) { const v = ventanaMadera(K, { color: AN.verde, abierta: false }); v.scale.setScalar(2.5); v.position.set(x, 0.55, zf + 0.014); env.add(v); }
  // el corredor: la tarima, el alero que baja hacia los postes y los postes
  pon(env, K.malla(K.caja(2.9, 0.06, 1.0), AN.calS, O(0.002)), cx + 0.1, 0.03, zf + 0.5);
  const al = K.malla(K.caja(2.9, 0.045, 0.7), AN.teja, { ...O(0.0015), sombra: false }); al.position.set(cx + 0.1, 1.17, zf + 0.35); al.rotation.x = 0.17; env.add(al);
  pon(env, K.malla(K.caja(2.92, 0.05, 0.05), AN.tejaD, { ...O(0.001), sombra: false }), cx + 0.1, 1.08, zf + 0.7);
  for (const x of [-1.75, -0.6, 0.55]) pon(env, K.malla(K.cilindro(0.032, 0.036, 1.05, 7), AN.maderaD, O(0.0015)), x, 0.58, zf + 0.82);
  // la hamaca no: el corredor es sobrio. El pote del agua, el banco con la trouxa y el farol colgado del poste
  const po = pote(K); po.scale.setScalar(1.6); po.position.set(cx - 1.15, 0.06, zf + 0.35); env.add(po);
  const bc = banco(K, { L: 0.62 }); bc.scale.setScalar(1.35); bc.position.set(-1.45, 0.06, zf + 0.5); env.add(bc);
  const tr = trouxa(K); tr.scale.setScalar(1.4); tr.position.set(-1.4, 0.45, zf + 0.5); env.add(tr);
  const cm = cinta(K, [-1.75, 1.04, zf + 0.82], [-1.75, 0.86, zf + 0.82], 0.008, '#4a4030', { sinTinta: true }); env.add(cm);
  const fa = farol(K, { encendido: true }); fa.scale.setScalar(1.4); fa.position.set(-1.75, 0.6, zf + 0.82); fa.rotation.y = 0.4; env.add(fa);
  // la caatinga que se abre al lado de la casa: el sendero que sale hacia ella, la cerca, mandacarus, xique-xiques, el juazeiro, las lajas
  const sen = K.malla(K.caja(2.4, 0.012, 0.42), AN.polvo, { sinTinta: true, sombra: false }); sen.position.set(1.7, 0.006, 0.78); sen.rotation.y = -0.45; env.add(sen);
  env.add(cerca(K, [1.1, 0.0], [2.7, -0.05], 6), cerca(K, [1.4, 1.55], [2.7, 1.5], 5));
  [[mandacaru, 1.7, -1.25, 1.15], [mandacaru, 2.5, -0.7, 1.0], [mandacaru, 2.65, 1.1, 0.9], [xiquexique, 1.3, 1.15, 0.9], [xiquexique, 2.2, -1.5, 0.9], [juazeiro, 2.7, -1.3, 1.0], [carnauba, -2.35, -1.3, 1.0]]
    .forEach(([f, x, z, s], i) => {
      const p = f(K, s, semilla + i); p.position.set(x, 0, z);
      // con el sol bajo del anochecer, la columna del mandacaru echaba una sombra larga en forma de astilla que llegaba
      // hasta la benzedeira: los cactos y la palma no echan sombra en esta escena
      if (f === mandacaru || f === carnauba) p.traverse(h => { if (h.isMesh) h.castShadow = false; });
      env.add(p);
    });
  env.add(lajedo(K, 2.0, 1.95, { s: 0.8, semilla: semilla + 3 }), lajedo(K, -2.35, 1.2, { s: 0.6, semilla: semilla + 5 }));
  env.add(matorral(K, [[1.2, -0.7, 1], [2.1, 0.3, 1.1], [1.5, 1.9, 0.9], [2.9, 0.4, 1], [-2.6, 0.3, 0.9], [-0.2, 1.7, 1], [0.3, 2.0, 0.9]], { semilla }));
  fundir(K, env, 0.005); g.add(env);
  // las dos: la benzedeira en su tamborete bajo el alero, con el ramo, y la niña en la tarima, a sus pies, de frente a ella
  const tb = tamborete(K); tb.scale.setScalar(1.1); tb.position.set(-0.2, 0.06, zf + 0.78); vivos.add(tb);
  const bz = sobre(benzedeira(K, -0.2, zf + 0.78, 0.95, { e: { asiento: 0.205 } }), 0.06); vivos.add(bz);
  const ni = sobre(ninaEscucha(K, 0.5, zf + 0.92, mirar(0.5, zf + 0.92, -0.2, zf + 0.78), { semilla: 3 }), 0.06); vivos.add(ni);
  vivos.userData.vivo = true; g.add(vivos);
  g.userData.vivo = true; g.userData.ramo = bz.userData.ramo; g.userData.benzedeira = bz; g.userData.nina = ni;
  return g;
}

/* ---------- la escena del CIERRE ---------- */
/* una cuerda de banderines de papel (triángulos de colores apagados) entre dos postes */
function banderines(K, a, b, y, n) {
  const g = new THREE.Group(), cols = [AN.oxido, AN.anil, AN.ocre, AN.verde, AN.rosa, AN.celeste];
  for (const p of [a, b]) pon(g, K.malla(K.cilindro(0.02, 0.026, y + 0.1, 6), AN.maderaD, O(0.001)), p[0], (y + 0.1) / 2, p[1]);
  g.add(cinta(K, [a[0], y, a[1]], [b[0], y - 0.05, b[1]], 0.006, '#5a4a38', { sinTinta: true }));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, tri = K.malla(K.cono(0.045, 0.11, 3), cols[i % cols.length], { sinTinta: true });
    tri.rotation.x = Math.PI; tri.position.set(a[0] + (b[0] - a[0]) * t, y - 0.05 * t - 0.07, a[1] + (b[1] - a[1]) * t); g.add(tri);
  }
  return g;
}
/* LA HORA 40 (2 de abril de 1963): la plaza de la Matriz de día, el estrado con los visitantes al fondo y a un lado, la mesa donde
   cada uno firma con su nombre y la fila de vecinos que espera; Freire y Marcos Guerra junto a la mesa. Sobria: se firma, no se
   aclama. userData: { mesa, cuaderno, fila }. */
export function escenaCierre(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), env = new THREE.Group(), vivos = new THREE.Group();
  env.add(suelo(K, 7.2, 4.5, -0.1, -0.25, { tipo: 'plaza', semilla: semilla + 7, matas: 0.06, libre: (x, z) => !(x < -2.3 && z < -0.3) }));
  const m = matriz(K); m.rotation.y = Math.PI / 2; m.position.set(-3.0, 0, -1.55); env.add(m);
  const cz = cruzeiro(K); cz.position.set(-1.45, 0, -1.9); env.add(cz);
  [[mandacaru, 3.35, -1.9, 0.9], [carnauba, 3.45, -1.95, 0.95], [mandacaru, -3.5, 1.9, 0.8]].forEach(([f, x, z, s], i) => { const p = f(K, s, semilla + i); p.position.set(x, 0, z); env.add(p); });
  // el estrado de tablas al fondo, con los banderines de papel atrás
  const E = { x: 1.35, z: -1.0, w: 3.0, d: 1.2, h: 0.12 };
  pon(env, K.malla(K.caja(E.w, E.h, E.d), AN.maderaL, O(0.002)), E.x, E.h / 2, E.z);
  pon(env, K.malla(K.caja(E.w + 0.04, 0.02, E.d + 0.04), AN.maderaD, O(0.001)), E.x, E.h + 0.008, E.z);
  for (const x of [-0.05, 1.35, 2.75]) pon(env, K.malla(K.caja(0.12, E.h, 0.02), AN.maderaD, { sinTinta: true }), x, E.h / 2, E.z + E.d / 2 + 0.012);
  env.add(banderines(K, [-0.1, -1.55], [2.8, -1.55], 1.55, 11));
  env.add(banderines(K, [-2.1, 0.1], [-2.1, 1.5], 1.2, 5));
  // las sillas del estrado
  [[0.95, -1.35], [1.55, -1.35], [2.15, -1.35]].forEach(([x, z]) => { const s = tamborete(K); s.scale.setScalar(1.0); s.position.set(x, E.h, z); env.add(s); });
  const pz = pizarra(K, { palabra: 'BELOTA' }); pz.scale.setScalar(1.5); pz.position.set(-1.0, 0, -0.75); pz.rotation.y = 0.6; env.add(pz);
  fundir(K, env, 0.005); g.add(env);
  // LA MESA DE LAS FIRMAS: el cuaderno abierto y, a un costado, el tintero
  const MX = 0.75, MZ = 0.55, me = mesa(K, { w: 0.46, d: 0.95, h: 0.5 }); me.position.set(MX, 0, MZ); vivos.add(me);
  const cf = cuadernoFirmas(K); cf.scale.setScalar(1.45); cf.position.set(MX, 0.5, MZ); cf.rotation.y = Math.PI / 2; vivos.add(cf);
  // el que firma (de pie, inclinado sobre el cuaderno), Marcos Guerra y Paulo Freire junto a la mesa
  const firma = gente(K, MX - 0.43, MZ, mirar(MX - 0.43, MZ, MX, MZ), { tipo: 'campesino', semilla: 1, pose: 'leer', sombrero: false });
  vivos.add(firma);
  vivos.add(guerra(K, MX + 0.15, MZ - 0.78, 0.8, { semilla: 1, e: {} }));
  vivos.add(freire(K, MX + 0.95, MZ - 0.55, 0.55));
  // LA FILA de vecinos, hacia la mesa: oficios de los alumnos
  const FIL = [
    ['lavandera', -0.15, 0.85, 'trouxa', 4], ['albanil', -0.7, 0.55, null, 2], ['mayor', -1.2, 0.85, null, 6], ['campesina', -1.75, 0.55, null, 5],
    ['vaquero', -2.25, 0.85, null, 2], ['campesino', -2.8, 0.55, null, 3],
  ];
  FIL.forEach(([t, x, z, lleva, s], i) => vivos.add(gente(K, x, z, mirar(x, z, MX, MZ), { tipo: t, semilla: s, pose: i % 2 ? 'quieto' : 'quieto', lleva })));
  vivos.add(gente(K, -1.55, 0.95, mirar(-1.55, 0.95, MX, MZ), { tipo: 'nina', semilla: 2, pose: 'quieto' }));
  // la coordinadora que ordena la fila y lleva la cuenta
  vivos.add(coordinadora(K, 0.2, 1.3, mirar(0.2, 1.3, -0.7, 0.7), { semilla: 4 }));
  // LOS VISITANTES: a un lado, sobre el estrado, de lejos; el fotógrafo junto a la mesa
  vivos.add(sobre(goulart(K, 1.6, -0.95, 0.75), E.h + 0.01));
  vivos.add(sobre(aluizio(K, 2.15, -0.85, 0.7), E.h + 0.01));
  vivos.add(sobre(acompanante(K, 2.7, -0.95, 0.55), E.h + 0.01));
  vivos.add(periodista(K, 1.85, 0.75, mirar(1.85, 0.75, MX, MZ), { semilla: 9 }));
  vivos.userData.vivo = true; g.add(vivos);
  g.userData.vivo = true; g.userData.mesa = me; g.userData.cuaderno = cf; g.userData.fila = FIL.length + 1;
  return g;
}

/* ---------- la fila ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n / 1000); };

  // A: el elenco en cuatro hileras de seis (delante los de nombre; atrás los tipos del pueblo) y, al frente, los objetos en dos filas
  const gA = new THREE.Group(), eA = new THREE.Group(), P4 = Math.PI / 4, X = i => -2.375 + i * 0.95;
  eA.add(suelo(K, 6.3, 6.2, 0, 0.75, { tipo: 'tierra', semilla: 4, matas: 0.05 })); fundir(K, eA, 0.005); gA.add(eA);
  gA.add(freire(K, X(0), 1.5, P4), guerra(K, X(1), 1.5, P4), valquiria(K, X(2), 1.5, P4), coordinador(K, X(3), 1.5, P4), coordinadora(K, X(4), 1.5, P4, { semilla: 6 }));
  const tb = tamborete(K); tb.position.set(X(5), 0, 1.5); gA.add(tb); gA.add(benzedeira(K, X(5), 1.5, P4));
  gA.add(ninaEscucha(K, X(0), 0.5, P4), goulart(K, X(1), 0.5, P4), aluizio(K, X(2), 0.5, P4), acompanante(K, X(3), 0.5, P4), periodista(K, X(4), 0.5, P4), gente(K, X(5), 0.5, P4, { tipo: 'mayor', semilla: 5, pose: 'quieto' }));
  gA.add(gente(K, X(0), -0.5, P4, { tipo: 'nino', semilla: 3, pose: 'quieto' }), gente(K, X(1), -0.5, P4, { tipo: 'nina', semilla: 2, pose: 'quieto' }));
  [['campesino', 3], ['campesina', 5], ['lavandera', 4, 'trouxa'], ['albanil', 2], ['vaquero', 2], ['senor', 1], ['coordinador', 6]].forEach(([t, s, ll], i) => { const j = i + 2, f = j > 5 ? 1 : 0; gA.add(gente(K, X(j % 6), -0.5 - f, P4, { tipo: t, semilla: s, pose: 'quieto', lleva: ll })); });
  [1, 2, 3, 4, 5, 6].forEach((n, i) => { const o = fichaCultura(K, n); o.scale.setScalar(1.2); o.position.set(X(i) - 0.2, 0, 2.7); o.rotation.y = P4; gA.add(o); });
  [maquinaEnsenar(K), cartilla(K), tele(K, { encendida: true }), cuadernoFirmas(K)].forEach((o, i) => { o.scale.setScalar(1.5); o.position.set(X(i) - 0.15, 0, 3.55); o.rotation.y = P4; gA.add(o); });
  const pie = new THREE.Group(); pie.userData.vivo = true;
  for (const [o, x, z] of [[tiraPalabra(K, 'BELOTA'), X(4) - 0.1, 3.4], [tiraPalabra(K, 'CHUVA'), X(4) - 0.1, 3.85], [libreta(K), X(5) - 0.1, 3.6]]) { o.scale.setScalar(1.5); o.position.set(x, 0.0, z); o.rotation.y = P4; pie.add(o); }
  gA.add(pie);

  const gB = escenaSecreto(K), gC = escenaCierre(K);
  window.__angicos = Object.assign(window.__angicos || {}, { gente: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, anim: vivo(gA), nombre: 'El elenco con nombre, los tipos y los objetos en fila',
      texto: 'Delante, de izquierda a derecha: Paulo Freire (41 años: el pelo oscuro peinado atrás, anteojos de marco grueso, traje gris y la carpeta de las fichas; todavía sin la barba blanca), Marcos Guerra (camisa clara y su carpeta con la lista), Valquíria Félix, un coordinador y una coordinadora universitarios, la benzedeira con su ramo en el tamborete y la niña que escucha. En medio, los visitantes del 2 de abril (el presidente Goulart, el gobernador Aluízio Alves, un acompañante y el fotógrafo de la prensa) y tres del pueblo (un niño, una niña, la señora mayor). Detrás, los tipos del pueblo (campesino y campesina, lavandera con su trouxa, albañil, vaquero, señor y un coordinador). Al frente, los objetos: las seis fichas de cultura, la máquina de enseñar de Skinner, la cartilla de 1947, el receptor de televisión, el cuaderno de las firmas, las tiras de palabras y la libreta del levantamiento.',
      nota: 'Firme: Freire de visita desde Recife; Guerra y los coordinadores; Goulart y Aluízio Alves en el cierre; la máquina de Skinner (1954, un objeto: no vino). Estimado: la ropa y el aspecto de cada persona (una búsqueda no halló imágenes de 1963 que describan sus rasgos; Freire va sin barba por el plan), la cámara, la tele y la máquina. Licencia: las fichas «a la manera de» (las de Brennand son de 1963-64, del Programa Nacional). Valquíria Félix casi no tiene datos: es un homenaje. Los objetos van ×1,5 para verse a esta distancia. Se tocan: cada persona y cada objeto abren su ficha. ' + tri(gA) + ' k triángulos.',
      motor: 'En el juego: Freire llega de visita con las fichas de cultura (saber 3, hacia el minuto 6-8); Guerra es el consejero; los coordinadores y los tipos son la gente de los círculos; la máquina, la cartilla y la tele son las herencias (saber 5 y saber 1); los visitantes llegan solo para la hora 40.' },
    { g: gB, anim: vivo(gB), luz: LUCES.anochecer, nombre: 'El secreto: la última casa, al anochecer',
      texto: 'Al caer la tarde, en el corredor de la última casa, la que da a la caatinga: una anciana de pañuelo sentada en su tamborete con un ramo de hojas verdes en la mano y, a sus pies, en la tarima, una niña que la mira y escucha. La casa de cal con su puerta verde cerrada y apenas la luz de un farol colgado del poste; afuera, el sendero que se pierde entre los mandacarus, los xique-xiques, el juazeiro y las lajas. No hay destellos ni ventanas que brillen: se toca el ramo.',
      nota: 'Hecho: la transmisión oral y la reserva de las oraciones (Cunha y Assunção, 2017). La escena no dice ninguna oración ni muestra la cura. Licencia declarada: la regla de transmisión viene de un trabajo de campo de 2017 y se lleva a 1963; la tarjeta lo dice. Estimado: la casa. ' + tri(gB) + ' k triángulos.',
      motor: 'En el juego: el hallazgo del secreto (no toca el balance): en la seca, al caer la tarde, al tocar el ramo; va al gabinete. La pista la da una vez el consejero: «Dicen que en la última casa, la que da a la caatinga, alguien sabe palabras que no están en ninguna ficha».' },
    { g: gC, anim: vivo(gC), reco: true, nombre: 'El cierre: la hora 40 en la plaza',
      texto: 'El 2 de abril de 1963, de día, en la plaza de la Matriz: la mesa con el cuaderno abierto donde cada uno firma con su nombre (un campesino, de pie, inclinado sobre la página), Marcos Guerra y Paulo Freire junto a la mesa, y la fila de vecinos que espera su turno (la lavandera con su trouxa, el albañil, la señora mayor, el vaquero, una niña). Sobre el estrado, de lejos y sobrios, los visitantes: el presidente Goulart, el gobernador Aluízio Alves y un acompañante, con los banderines de papel detrás; el fotógrafo de la prensa junto a la mesa.',
      nota: 'Hecho: la hora 40, con Goulart y Aluízio Alves, ministros y gobernadores del Nordeste (Tribuna do Norte, 2013; Germano, 1997). El general Castelo Branco asistió de uniforme: se dice en la ficha, sin escena. Lo que vino después (el golpe, el exilio en Chile donde se escribió Pedagogía del oprimido, Teherán) va en texto, sin soldados ni cárcel. Estimado: la disposición de la plaza y el estrado; las firmas son rayas, no nombres. ' + tri(gC) + ' k triángulos.',
      motor: 'En el juego: la escena de cierre de la época (saber 6, la hora 40): al terminar, los alumnos firman uno a uno y el cuaderno se llena. La tarjeta de cierre dice lo que vino después.' },
  ];
}
