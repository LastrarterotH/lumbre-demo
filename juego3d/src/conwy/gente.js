/* ============================================================
   conwy/gente · fila 4 de la hoja: LA GENTE CON NOMBRE, LA RADIO Y EL SECRETO (docs/era12-plan.md)
   Susan Isaacs, Lady Reading, la maestra que vino de Liverpool, la maestra galesa, los vecinos, el jefe de estación y el
   grupo de jóvenes de Gwrych con su madrij; las cartas, el saco del correo, la radio de válvulas de la escuela, la pizarra,
   la caja de la máscara y el estante de la herencia; y las dos escenas: el SECRETO (la radio que habla sola en polaco,
   de noche, en el oscurecimiento) y el CIERRE (el andén de 1945, el tren de vuelta). La época es SOBRIA: nada de violencia
   a la vista; las personas reales se muestran con respeto, sin caricatura, y cada una lleva su ficha.
   Lo firme: Susan Isaacs (1885-1948), la encuesta de Cambridge de 1941; Lady Reading (Stella Isaacs, 1894-1971), fundadora
   del WVS en 1938 (la licencia declarada: dirigía desde Londres y no estuvo en Conwy); los jóvenes de Gwrych llegaron solos
   de la Europa nazi (el castillo de Gwrych está en Abergele, a unos 20 km); la radio de la BBC para las escuelas (desde 1924).
   Lo estimado: la ropa de cada una (de época, no de una foto en particular); el modelo de la radio (una «catedral» de madera
   de los años treinta; su marca no se nombra); lo de los países de origen de los jóvenes de Gwrych está por verificar.
   Lo que NO va: Korczak (se lee en texto, sin figura ni escena), nada de guerra a la vista, ninguna ventana encendida: de
   noche la única luz del pueblo es el dial de la radio, ámbar y tenue, sin destellos ni campanas.

   INTERFAZ PARA EL JUEGO (todas devuelven un THREE.Group, de pie en y = 0 y mirando a +z con giro 0; x, z, giro opcionales;
   op: { semilla, pose, e } y lo que diga cada una; las personas llevan userData.persona y se animan con animarTodo):
     isaacs(K, x, z, giro, op)          Susan Isaacs con su cuaderno de encuesta. Ficha propia.
     ladyReading(K, x, z, giro, op)     Lady Reading: uniforme verde del WVS, sombrero de fieltro, bolso. Ficha con su licencia.
     evacuado(K, x, z, giro, op)        el niño de Liverpool (op.etiqueta, op.mascara, op.maleta: true | false).
     evacuada(K, x, z, giro, op)        la niña de Liverpool.
     maestraLiverpool(K, x, z, giro, op)  la maestra que vino con ellos: caja de la máscara y maleta.
     maestraGalesa(K, x, z, giro, op)   la maestra del pueblo, con su campanilla.
     vecina(K, …) · vecino(K, …)        gente del pueblo.
     jefeEstacion(K, x, z, giro, op)    el jefe de estación con su banderín verde.
     madrij(K, x, z, giro, op)          el joven guía del grupo de Gwrych (op.azada: 'baston' | 'hombro' | false).
     joven(K, x, z, giro, op)           un joven de Gwrych (op.chica: true; op.azada).
     grupoGwrych(K, x, z, giro, { n = 4, azada = 'hombro', semilla })  el madrij y n jóvenes en fila india, de ropa de
                                        trabajo y con azadas; la fila avanza hacia +z local (el camino de la costa).
     carta(K, { escala, sellada })      el sobre con su sello.
     sacoCorreo(K, { atado })           el saco del correo, de lona, con su etiqueta.
     radio(K, { encendida })            la radio de válvulas de la escuela: con encendida, el dial ámbar y su luz tenue.
                                        → Group con userData.dial(on) para encender o apagar el dial (al tocarla, se apaga).
     pizarra(K, { texto })              la pizarra de caballete con su tiza («Bore da» / «Good morning»).
     cajaMascara(K, { colgada })        la caja de cartón de la máscara antigás con su correa.
     estante(K)                         el estante con los libros de la herencia (la ficha dice lo de Freinet).
     azada(K)                           la azada (el borde en y = 0, el mango hacia +y).
     escenaSecreto(K, { semilla })      la noche del dial: el aula vacía, el pueblo a oscuras → Group con userData.radio.
                                        Su luz propia: LUZ_NOCHE (para el modo de la hoja o para el juego).
     escenaCierre(K, { semilla })       el andén de 1945 con el tren de vuelta; los niños suben y algunos se quedan.
   También reexporta gente, opcionesGente, buzon, maleta de comun.js.
   ============================================================ */
import * as THREE from 'three';
import {
  CW, pon, r2, O, h3, fundir, animarTodo, textura, propia, cajaM, matM, cinta, suelo, matas, arbol, casaGalesa, ventana,
  buzon, via, tren, gente, opcionesGente, maleta, sacos,
} from './comun.js';

export { gente, opcionesGente, buzon, maleta };

export const FILA = {
  titulo: '4 · La gente con nombre, la radio y el secreto', lista: true, clase: 'ancha', propio: true,
  sub: 'el elenco con nombre y los tipos del pueblo, la radio de la escuela que habla sola en polaco de noche (el dial es la única luz del pueblo), y el andén del regreso en 1945. Cada tarjeta se encuadra sola',
};

/* ---------- colores propios ---------- */
const MA = { madera: '#7a4e2e', maderaL: '#9a6a3e', maderaD: '#573620', bakelita: '#34261c', tela: '#a8996f', telaD: '#7d6f4d', marfil: '#e9dfc2' };
const DIAL = { apagado: '#4b3a26', encendido: '#ffb347', brasa: '#ffa23a' };
const TINTAS = { cuaderno: '#4f6a52', papel: '#efe8d4', lana: '#6b6558' };

/* ---------- utilidades chicas ---------- */
const bloque = (K, g, w, h, d, color, x, y, z, gr = 0.002) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, gr ? O(gr) : { sinTinta: true }), x, y, z);
/* una persona con nombre o de un tipo: gente() con sus opciones de más */
function persona(K, x, z, giro, op, tipo, extra) {
  const { semilla = 0, pose = 'quieto', e = {}, ...resto } = op;
  return gente(K, x, z, giro, { tipo, semilla, pose, e, ...extra, ...resto });
}
/* la caja de la máscara en bandolera de un adulto (la de los niños la pone gente()) */
function mascaraAdulta(K, p) {
  const tronco = p.cabeza.parent;
  const c = K.malla(K.caja(0.15, 0.15, 0.11), CW.cajaMasc, O(0.003)); c.position.set(0.215, -0.03, 0.06); c.rotation.y = 0.35; tronco.add(c);
  const t = K.malla(K.caja(0.152, 0.02, 0.112), CW.cajaMascD, { sinTinta: true }); t.position.set(0.215, 0.035, 0.06); t.rotation.y = 0.35; tronco.add(t);
  tronco.add(cinta(K, [-0.11, 0.35, 0.09], [0.2, 0.05, 0.15], 0.026, '#c9b892', { e: 0.012 }));
  tronco.add(cinta(K, [-0.11, 0.35, -0.09], [0.2, 0.05, -0.04], 0.026, '#c9b892', { e: 0.012 }));
}

/* el sombrero de paja de los jóvenes de Gwrych (ala ancha, banda oscura) y la gorra plana del madrij, pegados a la cabeza */
function sombreroTrabajo(K, p, tipo, color, banda = null) {
  const cab = p.cabeza, add = (geo, c, pos, esc = [1, 1, 1], rot = [0, 0, 0]) => { const m = K.malla(geo, c, O(0.004)); m.position.fromArray(pos); m.scale.fromArray(esc); m.rotation.set(...rot); cab.add(m); return m; };
  if (tipo === 'paja') {
    add(K.cilindro(0.29, 0.29, 0.014, 16), color, [0, 0.15, -0.01]);
    add(K.cilindro(0.15, 0.18, 0.12, 14), color, [0, 0.21, -0.01]);
    if (banda) add(K.cilindro(0.183, 0.183, 0.03, 14), banda, [0, 0.17, -0.01]);
  } else {
    add(K.esfera(0.23, 0.6), color, [0, 0.1, 0.02], [1.02, 0.42, 1.12], [0.12, 0, 0]);
    add(K.caja(0.22, 0.018, 0.1), color, [0, 0.07, 0.22], [1, 1, 1], [0.25, 0, 0]);
  }
}

/* ---------- las cosas que se llevan en la mano ---------- */
/* EL CUADERNO de encuesta de Isaacs: tapa verde, hojas, el lápiz */
function cuaderno(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.15, 0.2, 0.03), TINTAS.cuaderno, O(0.002)), 0, 0, 0);
  pon(g, K.malla(K.caja(0.135, 0.185, 0.034), TINTAS.papel, { sinTinta: true }), 0.008, 0, 0);
  for (let i = 0; i < 4; i++) pon(g, K.malla(K.caja(0.1, 0.008, 0.036), '#8a8a82', { sinTinta: true }), 0.012, 0.055 - i * 0.04, 0);
  pon(g, K.malla(K.cilindro(0.008, 0.008, 0.2, 5), '#b9863a', { sinTinta: true }), 0.09, 0.02, 0.025).rotation.z = 0.15;
  return g;
}
function bolso(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.18, 0.12, 0.07), '#4e3226', O(0.002)), 0, -0.07, 0);
  const asa = K.malla(K.toro(0.06, 0.008, Math.PI, 0.5), '#2e1d16', { sinTinta: true }); asa.position.set(0, -0.01, 0); g.add(asa);
  return g;
}
function campanilla(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.025, 0.07, 0.12, 10), '#c9a54a', O(0.0015)), 0, -0.08, 0);
  pon(g, K.malla(K.cilindro(0.02, 0.02, 0.1, 6), '#5a3a22', O(0.001)), 0, 0.04, 0);
  return g;
}
function banderin(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.01, 0.01, 0.62, 5), '#5a4a38', O(0.001)), 0, 0.12, 0);
  pon(g, K.malla(K.caja(0.2, 0.14, 0.008), '#3f8a4f', O(0.0012)), 0.1, 0.34, 0);
  return g;
}
/* LA AZADA: el filo en y = 0, hasta unos 0,7 de mango hacia +y; la chapa mira hacia +z */
export function azada(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(0.022, 0.025, 0.72, 6), '#9a7248', O(0.0015)), 0, 0.36, 0);
  pon(g, K.malla(K.caja(0.06, 0.05, 0.06), '#55575c', O(0.0012)), 0, 0.03, 0.03);
  pon(g, K.malla(K.caja(0.2, 0.19, 0.018), '#7d8087', O(0.0015)), 0, 0.01, 0.12).rotation.x = 1.15;
  return g;
}
/* se le da una azada a una persona: 'baston' (clavada al lado, el mango en la mano) o 'hombro' (al hombro, el filo atrás) */
function conAzada(K, g, modo) {
  if (!modo) return g;
  const a = azada(K), p = g.userData.persona;
  if (modo === 'hombro') { a.rotation.x = 2.35; a.position.set(0, 0.4, -0.38); } else { a.position.set(0.07, -0.285, 0.05); a.rotation.z = -0.1; }
  p.sostener(a, 'D');
  return g;
}

/* ---------- las personas con nombre ---------- */
const FICHA = {
  isaacs: { titulo: 'Susan Isaacs (1885-1948)', texto: 'Psicóloga y maestra. Dirigió la escuela experimental Malting House en Cambridge (1924-1927) y en 1941 publicó The Cambridge Evacuation Survey, donde los niños evacuados escriben lo que sienten. Su regla: preguntarle al niño. Janusz Korczak, antes que ella, ya había escrito que el niño tiene derecho al respeto.' },
  reading: { titulo: 'Lady Reading (1894-1971)', texto: 'Stella Isaacs, marquesa de Reading, fundó en 1938 el Servicio Voluntario de Mujeres (WVS), cuyas voluntarias recibieron a los evacuados en las estaciones. No es pariente de Susan Isaacs. Licencia del juego: dirigía el WVS desde Londres y no estuvo en Conwy; aquí habla como la voz de sus voluntarias.' },
  gwrych: { titulo: 'Los jóvenes de Gwrych', texto: 'Desde agosto de 1939 unos doscientos jóvenes judíos de entre 12 y 17 años vivieron en el castillo de Gwrych, en Abergele, a unos 20 km de Conwy. Llegaron solos, sin sus padres, desde la Europa de los nazis, y allí se preparaban para una vida de granjeros. Salían a trabajar en las granjas de la zona con su guía, el madrij.' },
  madrij: { titulo: 'El madrij', texto: 'El joven guía del movimiento: acompañaba al grupo de Gwrych en el trabajo de la granja y en el camino de ida y vuelta. Los jóvenes llegaron solos, sin sus padres, desde la Europa de los nazis.' },
};

/* Susan Isaacs: el traje de lana gris pardo, el pelo canoso recogido, el cuaderno de la encuesta en las manos */
export function isaacs(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { pose: 'leer', semilla: 2, ...op }, 'vecina', { colorRopa: TINTAS.lana, pelo: 'moño', colorPelo: '#9a9488', piel: 0, ...FICHA.isaacs });
  const c = cuaderno(K); c.position.set(0, 0.2, 0.2); c.rotation.set(-0.55, 0, 0); g.userData.persona.cabeza.parent.add(c);
  return g;
}
/* Lady Reading: el uniforme verde gris del WVS con el vivo burdeo, el sombrero de fieltro y el bolso */
export function ladyReading(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 1, ...op }, 'wvs', { piel: 0, colorPelo: '#4a3a30', ...FICHA.reading });
  g.userData.persona.sostener(bolso(K), 'D');
  return g;
}
export const evacuado = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 3, ...op }, 'evacuado', { titulo: 'Un niño evacuado', texto: 'Un niño de Liverpool con su etiqueta de cartón, la caja de la máscara y su maleta chica. Fueron cerca de 827 000 escolares los que salieron de las ciudades en los primeros días de septiembre de 1939.' });
export const evacuada = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 4, ...op }, 'evacuada', { titulo: 'Una niña evacuada', texto: 'Una niña de Liverpool con su abrigo de lana, su etiqueta y la caja de la máscara. Se la llamaba por su nombre: la etiqueta lo decía, y el pueblo tenía que aprender a hacer lo mismo.' });
/* la maestra que vino con los niños: el abrigo de tweed, el sombrero cloche, la caja de la máscara y su maleta */
export function maestraLiverpool(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 1, ...op }, 'maestra', { colorRopa: CW.camel, titulo: 'La maestra de Liverpool', texto: 'Vino con sus alumnos en el tren, con la lista de los niños y su propia maleta. Los maestros de las ciudades viajaron con sus escuelas: la escuela se movía.' });
  mascaraAdulta(K, g.userData.persona);
  const m = maleta(K, { color: CW.maleta }); m.rotation.y = Math.PI / 2; m.position.set(0, -0.14, 0.02); g.userData.persona.sostener(m, 'I');
  return g;
}
/* la maestra del pueblo: el cárdigan azul y la campanilla de la escuela */
export function maestraGalesa(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 2, ...op }, 'maestra', { colorRopa: '#4a5f78', titulo: 'La maestra del pueblo', texto: 'Enseñaba en la escuela de Conwy y, con el turno doble, de mañana a los suyos y de tarde a los evacuados. En 1939 se abrió en Aberystwyth la primera escuela primaria en galés.' });
  g.userData.persona.sostener(campanilla(K), 'D');
  return g;
}
export const vecina = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 3, ...op }, 'vecina', { titulo: 'Una vecina de Conwy', texto: 'Gente del pueblo que recibió a los niños en su casa. Lo que más pesó en cada niño fue la casa que le tocó.' });
export const vecino = (K, x = 0, z = 0, giro = 0, op = {}) => persona(K, x, z, giro, { semilla: 2, ...op }, 'vecino', { titulo: 'Un vecino de Conwy', texto: 'Gente del pueblo. Casi todo Gales era zona de recepción: los niños de Liverpool llegaron a la costa norte.' });
export function jefeEstacion(K, x = 0, z = 0, giro = 0, op = {}) {
  const g = persona(K, x, z, giro, { semilla: 1, ...op }, 'jefe', { titulo: 'El jefe de estación', texto: 'Con su gorra de plato y su banderín verde: el que dice cuándo sale el tren. Trenes especiales llevaron a los niños en septiembre de 1939 y, años después, de vuelta.' });
  g.userData.persona.sostener(banderin(K), 'D');
  return g;
}

/* ---------- los jóvenes de Gwrych ---------- */
const TRABAJO = ['#53647a', '#6a6e4a', '#7a6a4c', '#4f5f5a', '#6d5a50'];
/* el madrij: unos años mayor, la chaqueta de trabajo parda, el sombrero de ala */
export function madrij(K, x = 0, z = 0, giro = 0, op = {}) {
  const { azada: az = 'hombro', ...resto } = op;
  const g = persona(K, x, z, giro, { semilla: 1, ...resto }, 'joven', { ropa: 'corta', sinFlecos: true, colorRopa: '#7a6446', pantalon: '#3d4a5c', zapato: '#3a2e26', piel: 0, pelo: 'corto', colorPelo: '#3a2c22', ...FICHA.madrij });
  sombreroTrabajo(K, g.userData.persona, 'plana', '#5a5246');
  return conAzada(K, g, az);
}
/* un joven (o una joven) de Gwrych: más chico que el madrij, ropa de trabajo, sombrero de paja */
export function joven(K, x = 0, z = 0, giro = 0, op = {}) {
  const { azada: az = 'baston', chica = false, ...resto } = op, s = resto.semilla ?? 0;
  const g = persona(K, x, z, giro, resto, 'joven', {
    ropa: 'corta', sinFlecos: true, colorRopa: TRABAJO[s % TRABAJO.length], pantalon: chica ? '#4a4f5e' : '#43505f', zapato: '#3a2e26', piel: Math.floor(h3(s, 2) * 1.99),
    pelo: chica ? 'trenza' : (s % 2 ? 'revuelto' : 'corto'), colorPelo: ['#3a2c22', '#6e4a2c', '#2a2420'][s % 3], ...FICHA.gwrych,
  });
  sombreroTrabajo(K, g.userData.persona, 'paja', '#d8c58c', '#6a5a3a');
  g.scale.setScalar(0.88);
  return conAzada(K, g, az);
}
/* EL GRUPO: el madrij a la cabeza y n jóvenes detrás, en fila india hacia +z; los ritmos de paso se desfasan solos */
export function grupoGwrych(K, x = 0, z = 0, giro = 0, { n = 4, azada: az = 'hombro', semilla = 1, pose = 'andar' } = {}) {
  const g = new THREE.Group();
  g.add(madrij(K, 0, 0.0, 0, { azada: az, pose, semilla }));
  for (let i = 0; i < n; i++) g.add(joven(K, (i % 2 ? 0.28 : -0.2), -0.62 - i * 0.6, 0, { semilla: semilla + 3 + i, chica: i % 2 === 1, azada: az, pose }));
  g.position.set(x, 0, z); g.rotation.y = giro;
  return g;
}

/* ---------- el material y los objetos ---------- */
/* LA CARTA: el sobre crema con su sello y las líneas de la dirección; en el suelo o en la mano (mide ~0,17 × 0,11) */
export function carta(K, { escala = 1, sellada = true } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.17, 0.012, 0.11), '#efe4c4', O(0.0015)), 0, 0.006, 0);
  for (const s of [-1, 1]) { const c = K.malla(K.caja(0.1, 0.005, 0.006), '#cdbf9c', { sinTinta: true }); c.position.set(s * 0.04, 0.0135, -0.018); c.rotation.y = s * 0.55; g.add(c); }
  pon(g, K.malla(K.caja(0.035, 0.006, 0.03), '#a8453a', { sinTinta: true }), 0.058, 0.015, -0.03);
  for (let i = 0; i < 3; i++) pon(g, K.malla(K.caja(0.07 - i * 0.012, 0.004, 0.006), '#6e6558', { sinTinta: true }), -0.02, 0.0135, 0.0 + i * 0.016);
  if (sellada) pon(g, K.malla(K.cilindro(0.01, 0.01, 0.006, 8), '#8a2f2a', { sinTinta: true }), 0, 0.014, -0.012);
  g.scale.setScalar(escala);
  return g;
}
/* EL SACO DEL CORREO: lona grisácea, la boca atada con su cuerda y la etiqueta */
export function sacoCorreo(K, { atado = true } = {}) {
  const g = new THREE.Group();
  const cuerpo = K.malla(K.capsula(0.13, 0.12, 0.7), '#b9ae96', O(0.003)); cuerpo.scale.set(1.12, 1, 0.9); cuerpo.position.y = 0.19; g.add(cuerpo);
  pon(g, K.malla(K.cono(0.08, 0.1, 8), '#b9ae96', O(0.002)), 0, 0.5, 0);
  if (atado) pon(g, K.malla(K.cilindro(0.03, 0.04, 0.03, 8), '#6a5a42', O(0.001)), 0, 0.445, 0);
  pon(g, K.malla(K.caja(0.1, 0.07, 0.008), '#a8302c', { sinTinta: true }), 0.03, 0.3, 0.098);
  pon(g, K.malla(K.caja(0.07, 0.008, 0.009), '#efe6c8', { sinTinta: true }), 0.03, 0.305, 0.1);
  return g;
}
/* LA CAJA DE LA MÁSCARA antigás: cartón pardo con su tapa y la correa (colgada: con la correa en lazo, para un gancho) */
export function cajaMascara(K, { colgada = false } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.15, 0.15, 0.11), CW.cajaMasc, O(0.003)), 0, 0.075, 0);
  pon(g, K.malla(K.caja(0.152, 0.025, 0.112), CW.cajaMascD, { sinTinta: true }), 0, 0.14, 0);
  pon(g, K.malla(K.caja(0.05, 0.03, 0.008), '#d8cfb4', { sinTinta: true }), 0, 0.07, 0.058);
  if (colgada) { const l = K.malla(K.toro(0.1, 0.01, Math.PI, 0.5), '#c9b892', { sinTinta: true }); l.position.set(0, 0.15, 0); g.add(l); }
  else { const l = K.malla(K.toro(0.08, 0.008, Math.PI, 0.5), '#c9b892', { sinTinta: true }); l.position.set(0, 0.15, 0); l.rotation.set(0, 0.5, 0.9); g.add(l); }
  return g;
}
/* LA PIZARRA de caballete: la tabla verde oscura en su marco, la bandeja de la tiza y lo escrito en dos lenguas */
export const texPizarra = (texto = ['Bore da', 'Good morning']) => textura('cw-pizarra-aula-' + texto.join('|'), 128, 96, (g, w, h) => {
  g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 12; i++) g.fillRect(h3(i, 1) * w, h3(i, 2) * h, 18, 3);
  g.fillStyle = '#ecebe2'; g.font = 'bold 17px sans-serif'; g.textAlign = 'left';
  texto.forEach((t, i) => g.fillText(t, 10, 36 + i * 30));
  g.fillRect(10, 80, 50, 2);
});
export function pizarra(K, { texto = ['Bore da', 'Good morning'] } = {}) {
  const g = new THREE.Group(), W = 0.78, H = 0.56, y0 = 0.4;
  for (const s of [-1, 1]) { const pata = K.malla(K.caja(0.04, 0.5, 0.04), '#8a6a44', O(0.0015)); pata.position.set(s * W * 0.4, 0.25, -0.05); pata.rotation.z = -s * 0.1; g.add(pata); }
  pon(g, K.malla(K.caja(0.04, 0.45, 0.04), '#8a6a44', O(0.0015)), 0, 0.22, -0.18).rotation.x = 0.25;
  pon(g, K.malla(K.caja(W, H, 0.04), '#8a6a44', O(0.002)), 0, y0 + H / 2, 0);
  const t = K.malla(propia(new THREE.PlaneGeometry(W - 0.07, H - 0.07)), K.matMapa(texPizarra(texto)), { sinTinta: true }); t.position.set(0, y0 + H / 2, 0.022); g.add(t);
  pon(g, K.malla(K.caja(W * 0.8, 0.025, 0.07), '#7a5a3a', O(0.001)), 0, y0 - 0.005, 0.045);
  pon(g, K.malla(K.caja(0.05, 0.012, 0.014), '#f4f1e8', { sinTinta: true }), -0.1, y0 + 0.012, 0.05);
  return g;
}
/* EL ESTANTE de la herencia: tres tablas con libros de pie de muchos lomos (la herencia es de otros maestros: Freinet y
   la correspondencia entre escuelas) */
export function estante(K) {
  const g = new THREE.Group(), W = 0.95, H = 0.86, D = 0.26;
  for (const x of [-W / 2, W / 2]) pon(g, K.malla(K.caja(0.04, H, D), MA.maderaD, O(0.002)), x, H / 2, 0);
  for (const y of [0.02, 0.3, 0.58, H - 0.02]) pon(g, K.malla(K.caja(W + 0.04, 0.04, D), MA.madera, O(0.002)), 0, y, 0);
  pon(g, K.malla(K.caja(W, H, 0.02), '#6e4e34', { sinTinta: true }), 0, H / 2, -D / 2 + 0.01);
  const lomos = ['#7a2e3a', '#2f5f8a', '#c9913e', '#3f6a4a', '#7a5a8a', '#b8663a', '#51626e', '#a3563a'];
  [0.04, 0.32, 0.6].forEach((y0, f) => {
    let x = -W / 2 + 0.06;
    for (let i = 0; i < 9 && x < W / 2 - 0.08; i++) {
      const w = 0.05 + ((i * 7 + f) % 3) * 0.015, h = 0.17 + ((i + f * 2) % 4) * 0.025;
      pon(g, K.malla(K.caja(r2(w), r2(h), 0.17), lomos[(i * 3 + f) % lomos.length], O(0.0012)), x + w / 2, y0 + h / 2 + 0.02, 0.01);
      x += w + 0.01;
    }
  });
  g.userData.ficha = { titulo: 'La herencia: libros de otros maestros', texto: 'La correspondencia entre escuelas es idea del francés Célestin Freinet, que no estuvo en Gales (en 1940 lo internaron en Francia). Licencia del juego: aquí los evacuados escriben a su escuela de Liverpool.' };
  return g;
}

/* LA RADIO DE VÁLVULAS de la escuela: una «catedral» de madera de los años treinta, grande para una mesa: el cuerpo con su
   arco, el paño del altavoz con sus listones, la ventana del dial con su escala y su aguja, las dos perillas de baquelita
   y las cuatro patas. Mira a +z; la base en y = 0; mide ~0,56 de ancho, ~0,78 de alto. encendida: el dial ámbar, tenue,
   y una luz chica delante (sin destellos). userData.dial(on) lo enciende o lo apaga (al tocarla en el secreto, se apaga). */
function arco(W, H, D, r) {
  const s = new THREE.Shape(); s.moveTo(W / 2, 0); s.lineTo(W / 2, H - r); s.absarc(0, H - r, W / 2, 0, Math.PI, false); s.lineTo(-W / 2, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false }); geo.translate(0, 0, -D / 2); geo.computeVertexNormals(); return propia(geo);
}
export function radio(K, { encendida = false } = {}) {
  const g = new THREE.Group(), W = 0.56, D = 0.3, yc = 0.14;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(g, K.malla(K.caja(0.05, yc, 0.05), MA.maderaD, O(0.0015)), sx * (W / 2 - 0.05), yc / 2, sz * (D / 2 - 0.05));
  const cuerpo = K.malla(arco(W, 0.64, D, W / 2), MA.madera, O(0.003)); cuerpo.position.y = yc; g.add(cuerpo);
  const marco = K.malla(arco(W - 0.06, 0.34, 0.02, (W - 0.06) / 2), MA.maderaL, O(0.002)); marco.position.set(0, yc + 0.28, D / 2 - 0.004); g.add(marco);
  const pano = K.malla(arco(W - 0.12, 0.3, 0.02, (W - 0.12) / 2), MA.tela, { sinTinta: true }); pano.position.set(0, yc + 0.3, D / 2 + 0.008); g.add(pano);
  for (let i = -3; i <= 3; i++) pon(g, K.malla(K.caja(0.012, 0.2, 0.012), MA.telaD, { sinTinta: true }), i * 0.056, yc + 0.46, D / 2 + 0.03);
  pon(g, K.malla(K.caja(0.4, 0.016, 0.02), MA.maderaD, { sinTinta: true }), 0, yc + 0.33, D / 2 + 0.03);
  // el panel de abajo con la ventana del dial
  pon(g, K.malla(K.caja(0.48, 0.2, 0.02), MA.maderaD, O(0.002)), 0, yc + 0.13, D / 2 + 0.005);
  const vid = (on) => K.mat(on ? DIAL.encendido : DIAL.apagado, on ? { emissive: DIAL.brasa, emissiveIntensity: 0.95 } : {});
  const ventanaDial = K.malla(K.caja(0.34, 0.075, 0.012), vid(encendida), { sinTinta: true, sombra: false }); ventanaDial.position.set(0, yc + 0.17, D / 2 + 0.02); g.add(ventanaDial);
  for (let i = 0; i < 15; i++) pon(g, K.malla(K.caja(0.004, i % 5 ? 0.03 : 0.05, 0.004), '#3a2a1a', { sinTinta: true, sombra: false }), -0.15 + i * 0.0214, yc + 0.17 - (i % 5 ? 0.012 : 0.0), D / 2 + 0.027);
  const aguja = K.malla(K.caja(0.006, 0.07, 0.006), '#b8302c', { sinTinta: true, sombra: false }); aguja.position.set(0.04, yc + 0.17, D / 2 + 0.03); g.add(aguja);
  pon(g, K.malla(K.caja(0.36, 0.012, 0.02), MA.marfil, { sinTinta: true }), 0, yc + 0.12, D / 2 + 0.02);
  for (const s of [-1, 1]) {
    const p = K.malla(K.cilindro(0.032, 0.036, 0.04, 10), MA.bakelita, O(0.0015)); p.rotation.x = Math.PI / 2; p.position.set(s * 0.19, yc + 0.075, D / 2 + 0.03); g.add(p);
    pon(g, K.malla(K.caja(0.006, 0.026, 0.006), MA.marfil, { sinTinta: true }), s * 0.19, yc + 0.082, D / 2 + 0.053);
  }
  // la luz tenue del dial sobre la madera y el piso de delante (sin destellos); apagada, no existe
  const luz = new THREE.PointLight('#ffb060', 0.9, 2.2, 1.6); luz.position.set(0, yc + 0.17, D / 2 + 0.3); luz.visible = encendida; g.add(luz);
  g.userData.vivo = true;
  g.userData.dial = on => { ventanaDial.material = vid(on); luz.visible = on; g.userData.encendida = on; };
  g.userData.encendida = encendida;
  g.userData.ficha = { titulo: 'La radio de la escuela', texto: 'La BBC emite para las escuelas desde 1924: la misma lección llega por el aire a muchas aulas a la vez, también a las que nunca vio. En 1940 la princesa Isabel habló desde aparatos como este a los niños evacuados.' };
  return g;
}

/* ---------- la escena del SECRETO ---------- */
/* la luz de esta tarjeta (noche con luna): cielo y sol azulados y bajos; el color de fondo va en `fondo` */
export const LUZ_NOCHE = {
  cielo: ['#6d7cb8', '#222030', 0.62], sol: ['#8aa0e0', 0.62],
  fondo: 'radial-gradient(1.5px 1.5px at 14% 12%, #fff 60%, transparent), radial-gradient(1px 1px at 30% 20%, #fff 60%, transparent), radial-gradient(1.5px 1.5px at 58% 9%, #fff 60%, transparent), radial-gradient(1px 1px at 76% 16%, #fff 60%, transparent), radial-gradient(1px 1px at 90% 28%, #fff 60%, transparent), radial-gradient(1px 1px at 6% 32%, #fff 60%, transparent), radial-gradient(1px 1px at 46% 24%, #fff 60%, transparent), linear-gradient(180deg, #121733 0%, #232a52 60%, #3a3f66 100%)',
};
const PISO = '#a07a52', PISOD = '#8a6644';
const AULA = { W: 3.0, D: 2.5, H: 1.1, T: 0.12 };
/* un pupitre doble de escuela (la tabla con su tintero, los pies de hierro) y su banco detrás: los niños miran a −z */
function pupitre(K) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(0.6, 0.03, 0.3), MA.maderaL, O(0.0015)), 0, 0.31, 0).rotation.x = 0.08;
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.025, 0.31, 0.26), '#3a3b41', O(0.001)), s * 0.27, 0.155, 0);
  pon(g, K.malla(K.caja(0.5, 0.03, 0.14), MA.madera, O(0.0015)), 0, 0.2, 0.28);
  for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.025, 0.2, 0.025), '#3a3b41', O(0.001)), s * 0.22, 0.1, 0.28);
  pon(g, K.malla(K.cilindro(0.012, 0.012, 0.015, 6), '#1d1d22', { sinTinta: true }), -0.12, 0.335, -0.02);
  return g;
}
/* una mesa de madera de patas cuadradas (w × d, alto h) */
function mesa(K, w, d, h = 0.38) {
  const g = new THREE.Group();
  pon(g, K.malla(K.caja(r2(w), 0.04, r2(d)), MA.maderaL, O(0.002)), 0, h - 0.02, 0);
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) pon(g, K.malla(K.caja(0.04, h - 0.04, 0.04), MA.maderaD, O(0.0015)), sx * (w / 2 - 0.04), (h - 0.04) / 2, sz * (d / 2 - 0.04));
  return g;
}
/* el aula en corte: las paredes de atrás (−z) y de la izquierda (−x) altas, las de adelante bajas; vacía y a oscuras.
   → Group con userData { mesaRadio: [x, y, z] }, donde va la radio */
function aula(K) {
  const g = new THREE.Group(), { W, D, H, T } = AULA, zb = -D / 2;
  pon(g, K.malla(K.caja(W, 0.06, D), PISO, O(0.002)), 0, 0.03, 0);
  for (let i = 0; i < 8; i++) pon(g, K.malla(K.caja(W, 0.004, 0.012), PISOD, { sinTinta: true }), 0, 0.062, zb + (i + 0.5) * D / 8);
  pon(g, K.malla(cajaM(W + T, H, T, 'mamp'), matM(K, 'mamp'), O(0.003)), -T / 2, H / 2, zb - T / 2);
  pon(g, K.malla(cajaM(T, H, D, 'mamp'), matM(K, 'mamp'), O(0.003)), -W / 2 - T / 2, H / 2, 0);
  pon(g, K.malla(cajaM(W + T, 0.2, T, 'mamp'), matM(K, 'mamp'), O(0.003)), -T / 2, 0.1, D / 2 + T / 2);
  pon(g, K.malla(cajaM(T, 0.2, D + T, 'mamp'), matM(K, 'mamp'), O(0.003)), W / 2 + T / 2, 0.1, T / 2);
  // las ventanas, con la cortina negra del oscurecimiento corrida y la cinta en cruz
  for (const x of [0.2, 0.95]) { const v = ventana(K, { w: 0.3, h: 0.4, modo: 'cortina', cinta: true }); v.position.set(x, 0.72, zb + 0.01); g.add(v); }
  // la pizarra, el estante de la herencia y las cajas de las máscaras colgadas de sus ganchos
  const pz = pizarra(K); pz.scale.setScalar(0.9); pz.position.set(-0.6, 0.06, zb + 0.35); g.add(pz);
  const es = estante(K); es.position.set(-W / 2 + 0.17, 0.06, -0.45); es.rotation.y = Math.PI / 2; g.add(es);
  for (let i = 0; i < 3; i++) { const c = cajaMascara(K, { colgada: true }); c.position.set(-W / 2 + 0.07, 0.55, 0.35 + i * 0.3); c.rotation.y = Math.PI / 2; c.scale.setScalar(0.85); g.add(c); }
  // los pupitres de los niños, dos filas de dos, vacíos
  [[-0.65, 0.05], [0.2, 0.05], [-0.65, 0.8], [0.2, 0.8]].forEach(([x, z]) => { const p = pupitre(K); p.position.set(x, 0.06, z); g.add(p); });
  g.userData.mesaRadio = [0.58, 0.06, zb + 0.4];
  return g;
}
/* LA ESCENA: el aula vacía en corte, el pueblo a oscuras detrás (cortinas corridas, cinta en cruz), la radio con su dial
   ámbar como única luz tenue, en una noche de invierno de 1939 o 1940. Sin destellos. → Group con userData.radio */
export function escenaSecreto(K, { semilla = 1, encendida = true } = {}) {
  const g = new THREE.Group(), env = new THREE.Group(), { W, D } = AULA;
  env.add(suelo(K, 5.8, 4.3, 0, -0.3, { tipo: 'pasto', semilla: semilla + 3, matas: 0.4 }));
  pon(env, K.malla(K.caja(5.6, 0.006, 0.5), CW.grava, { sombra: false, recibe: false, sinTinta: true }), 0, 0.006, D / 2 + 0.55);
  const A = aula(K); env.add(A);
  // el pueblo a oscuras: las casas con cortinas y cinta, el buzón y los árboles
  [[-1.95, -2.0, 1.0, 2, 'cal'], [-0.75, -2.0, 0.85, 1, 'piedra'], [0.4, -2.0, 1.0, 2, 'crema'], [1.65, -2.0, 0.9, 1, 'piedra'], [2.5, -1.6, 0.8, 2, 'cal']].forEach(([x, z, w, pisos, muro], i) => {
    const c = casaGalesa(K, { w, d: 0.56, pisos, muro, noche: true, cinta: true, semilla: 20 + i, puerta: [CW.puertaNegra, CW.puertaVerde, CW.puertaRoja][i % 3], sacos: i === 2 }); c.position.set(x, 0, z); env.add(c);
  });
  const b = buzon(K); b.position.set(2.35, 0, D / 2 + 0.55); env.add(b);
  [['roble', -2.5, 0.3, 1.1, 4], ['pino', 2.45, 0.1, 0.95, 6]].forEach(([t, x, z, s, k]) => { const a = arbol(K, t, s, k); a.position.set(x, 0, z); env.add(a); });
  fundir(K, env, 0.005); g.add(env);
  // la mesa del maestro, delante de las ventanas, y encima la radio (ella es la única luz)
  const [mx, my, mz] = A.userData.mesaRadio, m = mesa(K, 0.8, 0.42); m.position.set(mx, my, mz); g.add(m);
  const R = radio(K, { encendida }); R.position.set(mx, my + 0.38, mz); R.rotation.y = 0.3; R.scale.setScalar(1.15); g.add(R);
  g.userData.radio = R; g.userData.vivo = true;
  return g;
}

/* ---------- la escena del CIERRE ---------- */
/* una hilera de banderines (triángulos de tela) tendida a lo largo de x, a la altura y; discretos, en tonos apagados */
function banderines(K, largo, n, y, colores = ['#c9b892', '#8a9a7e', '#b8863a', '#7d8aa6']) {
  const g = new THREE.Group();
  g.add(pon(new THREE.Group(), K.malla(K.caja(r2(largo), 0.006, 0.006), '#5a4a38', { sinTinta: true }), 0, y, 0));
  for (let i = 0; i < n; i++) { const t = K.malla(K.cono(0.04, 0.1, 3), colores[i % colores.length], { sinTinta: true }); t.rotation.x = Math.PI; t.position.set(-largo / 2 + (i + 0.5) * largo / n, y - 0.06, 0); g.add(t); }
  return g;
}
/* EL ANDÉN DE 1945: de día, el tren de vuelta con la puerta abierta, los niños que suben con su maleta (sin la etiqueta: ya
   no hace falta), los que se quedan con su familia del pueblo, el jefe de estación con su banderín, una voluntaria del WVS,
   el buzón con las cartas y el saco del correo; los banderines discretos en las casas. Sobria: nadie llora en escena. */
export function escenaCierre(K, { semilla = 1 } = {}) {
  const g = new THREE.Group(), env = new THREE.Group(), AH = 0.18, z0 = 0.36, z1 = 1.75;
  env.add(suelo(K, 5.8, 4.2, 0, -0.05, { tipo: 'pasto', semilla: semilla + 5, matas: 0.45 }));
  pon(env, K.malla(cajaM(5.2, AH, z1 - z0, 'piedra'), matM(K, 'piedra'), O(0.003)), 0, AH / 2, (z0 + z1) / 2);
  pon(env, K.malla(K.caja(5.2, 0.012, r2(z1 - z0 - 0.06)), CW.grava, { sinTinta: true }), 0, AH + 0.006, (z0 + z1) / 2 + 0.03);
  pon(env, K.malla(K.caja(5.2, 0.014, 0.05), '#f4f1e8', { sinTinta: true }), 0, AH + 0.007, z0 + 0.03);
  const v = via(K, 5.8); env.add(v);
  // las casas del pueblo con sus banderines discretos, los faroles apagados de día
  const casa = casaGalesa(K, { w: 1.3, d: 0.6, pisos: 2, muro: 'cal', puerta: CW.puertaAzul, semilla: 14 }); casa.position.set(-0.5, 0, -1.5); env.add(casa);
  const ban = banderines(K, 1.0, 6, 0.9); ban.position.set(-0.5, 0, -1.17); env.add(ban);
  const casa2 = casaGalesa(K, { w: 1.0, d: 0.58, pisos: 1, muro: 'piedra', puerta: CW.puertaRoja, semilla: 15 }); casa2.position.set(1.2, 0, -1.5); env.add(casa2);
  const ban2 = banderines(K, 0.8, 5, 0.66); ban2.position.set(1.2, 0, -1.19); env.add(ban2);
  for (const x of [-1.9, 2.2]) {
    pon(env, K.malla(K.cilindro(0.02, 0.025, 0.85, 6), '#2f4a3a', O(0.001)), x, AH + 0.42, z1 - 0.1);
    pon(env, K.malla(K.cilindro(0.05, 0.04, 0.1, 6), '#2f4a3a', O(0.001)), x, AH + 0.9, z1 - 0.1);
  }
  const bz = buzon(K); bz.position.set(2.35, AH, z0 + 0.35); env.add(bz);
  const sc = sacoCorreo(K); sc.position.set(1.95, AH, z0 + 0.4); sc.scale.setScalar(0.85); env.add(sc);
  const sc2 = sacoCorreo(K, { atado: false }); sc2.position.set(1.72, AH + 0.04, z0 + 0.5); sc2.scale.setScalar(0.7); sc2.rotation.z = 1.2; env.add(sc2);
  const ca = carta(K, { escala: 1.3 }); ca.position.set(-2.2, AH, z0 + 0.4); ca.rotation.y = 0.5; env.add(ca);
  [[-1.5, 1.45], [0.0, 1.55]].forEach(([x, z], i) => { const m = maleta(K, { color: i ? CW.maletaL : CW.maleta }); m.scale.setScalar(0.64); m.position.set(x, AH + 0.07, z); m.rotation.y = 0.4 + i; env.add(m); });
  [['roble', -2.6, -0.5, 1.05, 3]].forEach(([t, x, zz, s, k]) => { const a = arbol(K, t, s, k); a.position.set(x, 0, zz); env.add(a); });
  fundir(K, env, 0.005); g.add(env);
  // el tren de vuelta: la locomotora a la izquierda y el coche con su puerta abierta
  const tr = tren(K, { coches: 1 }); tr.position.set(-2.5, 0, 0); g.add(tr);
  const pu = new THREE.Group(); pu.position.set(0.6, 0.3, 0.31); pu.rotation.y = -1.2; g.add(pu);
  pon(pu, K.malla(K.caja(0.17, 0.52, 0.025), CW.lms, O(0.0015)), 0.085, 0.29, 0); pon(pu, K.malla(K.caja(0.1, 0.13, 0.027), '#a9bcc4', { sinTinta: true }), 0.085, 0.42, 0);
  const sube = p => { p.position.y = AH; return p; };
  const PI4 = Math.PI / 4, AL = Math.PI;      // PI4: de frente a la cámara; AL: de espaldas, hacia el tren
  const sin = { etiqueta: false, mascara: false };
  // los que suben: de espaldas, hacia la puerta, con su maleta
  [[0.5, 0.75, 'quieto', 5, true], [0.1, 0.78, 'andar', 6, true], [-0.3, 0.8, 'andar', 7, true], [-0.7, 0.82, 'quieto', 8, false]].forEach(([x, z, pose, s, m], i) => {
    g.add(sube((i % 2 ? evacuada : evacuado)(K, x, z, AL + 0.1, { ...sin, maleta: m, pose, semilla: s })));
  });
  g.add(sube(maestraLiverpool(K, 1.15, 0.8, -Math.PI / 2 + 0.3)));
  g.add(sube(jefeEstacion(K, -1.3, 0.8, PI4 + 0.3)));
  // la niña que lee la carta de casa
  const lectora = evacuada(K, -2.25, 1.3, PI4 + 0.2, { ...sin, maleta: false, pose: 'leer', semilla: 9 });
  const cl = carta(K, { escala: 1.0 }); cl.rotation.x = -0.5; cl.position.set(0, 0.0, 0.03); lectora.userData.persona.sostener(cl, 'D'); g.add(sube(lectora));
  // los que se quedan: el vecino con una niña a la izquierda; la vecina con una niña y un niño a la derecha
  g.add(sube(vecino(K, -1.65, 1.4, PI4 + 0.2, { semilla: 4 })));
  g.add(sube(evacuada(K, -1.25, 1.35, PI4 + 0.1, { ...sin, maleta: false, semilla: 12 })));
  g.add(sube(vecina(K, 1.95, 1.25, PI4 + 0.1, { semilla: 5 })));
  g.add(sube(evacuada(K, 2.3, 1.05, PI4 + 0.3, { ...sin, maleta: false, semilla: 11 })));
  g.add(sube(evacuado(K, 1.6, 1.3, PI4 - 0.1, { ...sin, maleta: false, semilla: 10 })));
  g.add(sube(persona(K, 0.7, 1.5, PI4, { semilla: 0 }, 'wvs', { titulo: 'Una voluntaria del WVS', texto: 'Las voluntarias del Servicio Voluntario de Mujeres recibieron a los niños en las estaciones y los despidieron de vuelta.' })));
  g.userData.vivo = true;
  return g;
}

/* ---------- la fila ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n / 1000); };

  // A: el elenco en tres hileras de cuatro: delante los de nombre y las maestras; en medio los niños y la gente del pueblo;
  // detrás el jefe de estación y los jóvenes de Gwrych con su madrij
  const gA = new THREE.Group(), envA = new THREE.Group();
  envA.add(suelo(K, 5.4, 4.0, 0, 0, { tipo: 'grava', semilla: 4, matas: 0.05 })); fundir(K, envA, 0.005); gA.add(envA);
  const P4 = Math.PI / 4, X = i => -1.9 + i * 1.27;
  [isaacs, ladyReading, maestraLiverpool, maestraGalesa].forEach((f, i) => gA.add(f(K, X(i), 1.25, P4)));
  [() => evacuado(K, X(0), 0.0, P4), () => evacuada(K, X(1), 0.0, P4), () => vecina(K, X(2), 0.0, P4), () => vecino(K, X(3), 0.0, P4)].forEach(f => gA.add(f()));
  [() => jefeEstacion(K, X(0), -1.25, P4), () => madrij(K, X(1), -1.25, P4, { azada: 'hombro' }), () => joven(K, X(2), -1.25, P4, { azada: 'baston', semilla: 2, chica: true }), () => joven(K, X(3), -1.25, P4, { azada: 'baston', semilla: 4 })].forEach(f => gA.add(f()));

  // B: el secreto
  const gB = escenaSecreto(K);
  // C: el cierre
  const gC = escenaCierre(K);
  window.__conwy = Object.assign(window.__conwy || {}, { gente: { A: tri(gA), B: tri(gB), C: tri(gC) } });
  return [
    { g: gA, anim: vivo(gA), nombre: 'El elenco con nombre y los tipos, en fila',
      texto: 'Delante, de izquierda a derecha: Susan Isaacs (traje de lana gris pardo, el pelo canoso recogido y su cuaderno de la encuesta), Lady Reading (uniforme verde del WVS, sombrero de fieltro y bolso), la maestra que vino de Liverpool (abrigo de tweed, la caja de la máscara y su maleta) y la maestra galesa (cárdigan azul y la campanilla de la escuela). En medio: un niño y una niña evacuados con su etiqueta, una vecina y un vecino. Detrás: el jefe de estación (gorra de plato y banderín verde), el madrij de Gwrych con su azada al hombro y dos jóvenes de ropa de trabajo y sombrero de paja.',
      nota: 'Firme: Isaacs y su encuesta de 1941, Lady Reading y el WVS de 1938, los jóvenes de Gwrych llegados solos. Licencia declarada: Lady Reading no estuvo en Conwy. Estimado: la ropa de cada uno, de época pero no de una foto en particular; los países de origen de los jóvenes de Gwrych están por verificar. Korczak no tiene figura: se lee en texto.',
      motor: 'En el juego: Isaacs llega con el saber 4; Lady Reading es la voz de la sala del pueblo; los de Gwrych cruzan por el camino de la costa en la cosecha, con su ficha.' },
    { g: gB, anim: vivo(gB), luz: LUZ_NOCHE,
      nombre: 'El secreto: el aula vacía y el dial de la radio',
      texto: 'Una noche de invierno, en el oscurecimiento: el pueblo a oscuras (cortinas negras corridas y cinta en cruz en todas las ventanas), el aula vacía con su pizarra, los pupitres, el estante de la herencia y las cajas de las máscaras colgadas, y sobre la mesa del maestro la radio de válvulas de la escuela, sola, con el dial como única luz, ámbar y tenue. Habla en polaco. Al tocarla, el dial se apaga y se abre la tarjeta. Sin campanas ni destellos.',
      nota: 'Es luz interior, no una ventana encendida: apenas el resplandor del dial sobre la madera. El pueblo, a oscuras, sin farolas ni ventanas. Hecho: la sección polaca de la BBC emitía desde el 7 de septiembre de 1939.',
      motor: 'En el juego: el hallazgo del secreto (no toca el balance); la pista la da una vez la consejera.' },
    { g: gC, anim: vivo(gC), reco: true,
      nombre: 'El cierre: el andén del regreso',
      texto: 'Año 1945, de día. El tren de vuelta espera en el andén con la puerta abierta: los niños suben con su maleta (ya sin etiqueta), la maestra de Liverpool los cuenta, y una niña lee una carta de casa. Dos niños y una niña se quedan con su familia del pueblo, junto a la vecina y el vecino; el jefe de estación con su banderín verde y una voluntaria del WVS miran. En el andén, el buzón rojo, los sacos del correo y una carta; en las casas, banderines discretos.',
      nota: 'Hecho: tras el regreso oficial, muchos evacuados volvieron a su ciudad y algunos se quedaron en el pueblo para siempre. Sobria: nadie llora en escena, ninguna despedida dramática. Los banderines son discretos (el plan los pide).',
      motor: 'En el juego: la escena de cierre de la época; los que se quedan son los «bien recibidos» del todo.' },
  ];
}
