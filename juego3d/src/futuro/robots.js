/* LOS ROBOTS de la escena después de los créditos.
   En el valle del final el cielo se pone rojo y de la niebla salen tres robots enormes de ojos rojos (la parodia del
   miedo a las máquinas). El más grande se sienta entre los niños, levanta la mano y le pide un cuento a la Abuela; sus
   ojos pasan del rojo al azul de la chispa de la IA (FT.chispa). Después bailan mal.
   Tres diseños propios para elegir en juego3d/bocetos/robots.html:
   - A «de lata»: juguete de hojalata a cuerda, cuerpo de caja, antena, dial en el pecho, pinzas y la llave atrás.
   - B «el largo»: alto y flaco, de cobre con verdín, brazos que casi tocan el suelo, cabeza chica de ojos redondos.
   - C «del valle»: hecho como las casas redondas: cuerpo de tierra apisonada, cabeza con techo de pasto, ventanas
     redondas por ojos y la chispa azul en el pecho.
   Todos comparten el mismo esqueleto (cadera, torso, cuello, brazos y piernas de dos tramos) y las mismas poses; cada
   variante pone sus medidas (P) y se viste encima. Las poses son ángulos objetivo por articulación y animar() los
   persigue con suavidad (salvo el baile, que salta a propósito). Todo sale de la caché del kit: no hay geometrías
   propias; los dos materiales de los ojos sí son de cada robot (no dependen de la luz). */
import * as THREE from 'three';
import { PAL } from '../kit.js';
import { FT } from './monumentos.js';

export const VARIANTES = { robot: 'A' };   // la elegida: el dueño la cambia con una letra

const PI = Math.PI, MEDIO = PI / 2;
const ROJO = new THREE.Color('#ff3424'), AZUL = new THREE.Color(FT.chispa);
const PULSO = 0.46;   // el compás de las palmas de la fiesta
const pon = (padre, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); padre.add(m); return m; };
const grupo = (padre, x = 0, y = 0, z = 0) => pon(padre, new THREE.Group(), x, y, z);
const acotar = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- las paletas (tres tonos por material) ---------- */
const LATA = { L: '#e6ebed', M: '#bcc6ca', D: '#8b979c' };
const PINTA = { L: '#73b4cc', M: '#4189a6', D: '#2c627a' };
const LATON = { L: '#f2cd70', M: '#d9a441', D: '#a77a27' };
const COBRE = { L: '#eba878', M: '#c97b4b', D: '#94532f' };
const VERDIN = { L: '#a3d4c0', M: '#71b09b', D: '#4b8775' };
const TIERRA = { L: FT.tierraL, M: FT.tierra, D: FT.tierraD };
const PASTO = { L: FT.pastoL, M: FT.pasto, D: FT.pastoD };
const MADERA = { L: FT.maderaL, M: FT.madera, D: FT.maderaD };
const PIEDRA = { L: PAL.piedraL, M: PAL.roca, D: PAL.rocaD };

/* ---------- las tres variantes: medidas del esqueleto y su ropa ----------
   P: pie (alto del tobillo), canilla, muslo, piernaX (separación), cintura (de la cadera al pivote del torso),
   hombroX / hombroY (en el torso), brazo, ante (antebrazo), mano, cuelloY, asiento (alto de la cadera sentado),
   encorva (el torso adelante), cabezaX (la cabeza adelante), abre (los brazos separados del cuerpo), sentA (el muslo
   hacia arriba al sentarse), sentAbre (las piernas en V), lean (el torso sentado), rodillaR (el alto de la rodilla). */
const DISENOS = {
  A: {
    nombre: 'de lata',
    P: { pie: 0.13, canilla: 0.52, muslo: 0.48, piernaX: 0.22, cintura: 0.10, hombroX: 0.64, hombroY: 0.60, brazo: 0.36, ante: 0.34, mano: 0.17,
      cuelloY: 0.74, asiento: 0.14, encorva: 0.03, cabezaX: 0, abre: 0.1, sentA: 0.28, sentAbre: 0.22, lean: 0.24, rodillaR: 0.13, cabeceo: 1 },
    vestir(K, R, M) {
      const o = (gr = 0.012) => ({ grosor: gr });
      // la cadera y el cuerpo de caja, con la tapa clara de hojalata
      pon(R.raiz, K.malla(K.caja(0.6, 0.24, 0.46), LATA.D, o()), 0, 0.02, 0);
      pon(R.torso, K.malla(K.caja(1.0, 0.70, 0.66), PINTA.M, o()), 0, 0.37, 0);
      pon(R.torso, K.malla(K.caja(1.06, 0.07, 0.72), LATA.L, o(0.01)), 0, 0.73, 0);
      // el dial del pecho: aro de latón, cara crema y una aguja que tiembla
      pon(R.torso, K.malla(K.cilindro(0.17, 0.17, 0.05, 20), LATON.M, o(0.008)), 0, 0.38, 0.33).rotation.x = MEDIO;
      pon(R.torso, K.malla(K.cilindro(0.135, 0.135, 0.02, 20), '#f3ead2', { sinTinta: true }), 0, 0.38, 0.355).rotation.x = MEDIO;
      const aguja = grupo(R.torso, 0, 0.38, 0.37);
      pon(aguja, K.malla(K.caja(0.026, 0.12, 0.012), LATON.D, { sinTinta: true }), 0, 0.05, 0);
      // la llave de la cuerda en la espalda (gira sobre su eje)
      const llave = grupo(R.torso, 0, 0.42, -0.33);
      pon(llave, K.malla(K.cilindro(0.035, 0.035, 0.2, 8), LATON.D, o(0.006)), 0, 0, -0.1).rotation.x = MEDIO;
      [-1, 1].forEach(s => pon(llave, K.malla(K.cilindro(0.1, 0.1, 0.04, 14), LATON.M, o(0.008)), 0, s * 0.1, -0.21).rotation.z = MEDIO);
      // el cuello y la cabeza cuadrada: ojos redondos grandes, la boquita en «o» y la antena con su bola
      pon(R.cuello, K.malla(K.cilindro(0.1, 0.12, 0.12, 12), LATA.D, o(0.008)), 0, 0.05, 0);
      pon(R.cabeza, K.malla(K.caja(0.6, 0.5, 0.52), LATA.M, o()), 0, 0.36, 0);
      const ojos = [-1, 1].map(s => { const e = pon(R.cabeza, K.malla(K.esfera(0.092, 0.7), M.ojo, o(0.006)), s * 0.145, 0.4, 0.26); e.scale.z = 0.5; return e; });
      [-1, 1].forEach(s => pon(R.cabeza, K.malla(K.esfera(0.15, 0.6), M.halo, { sinTinta: true, sombra: false }), s * 0.145, 0.4, 0.25).scale.z = 0.35);
      pon(R.cabeza, K.malla(K.cilindro(0.045, 0.045, 0.03, 12), '#3b2f2a', { sinTinta: true }), 0, 0.22, 0.265).rotation.x = MEDIO;
      const antena = grupo(R.cabeza, 0.12, 0.61, 0);
      pon(antena, K.malla(K.cilindro(0.016, 0.016, 0.24, 6), LATA.D, o(0.005)), 0, 0.12, 0);
      pon(antena, K.malla(K.esfera(0.055, 0.6), LATON.L, o(0.006)), 0, 0.26, 0);
      // los brazos: hombro de bola, dos tubos y la pinza de dos dedos
      const brazo = (b, l) => {
        pon(b.h, K.malla(K.esfera(0.17, 0.7), LATA.M, o()), 0, 0, 0);
        pon(b.h, K.malla(K.cilindro(0.075, 0.07, 0.36, 10), LATA.D, o(0.009)), 0, -0.18, 0);
        pon(b.c, K.malla(K.cilindro(0.085, 0.07, 0.34, 10), PINTA.D, o(0.009)), 0, -0.17, 0);
        [-1, 1].forEach(s => { const d = pon(b.m, K.malla(K.caja(0.05, 0.19, 0.12), LATON.M, o(0.006)), s * 0.055, -0.07, 0); d.rotation.z = s * 0.28; });
      };
      brazo(R.bI, 1); brazo(R.bD, -1);
      // las piernas de caja y los pies grandes de juguete
      const pierna = p => {
        pon(p.c, K.malla(K.caja(0.2, 0.48, 0.22), LATA.D, o(0.01)), 0, -0.24, 0);
        pon(p.r, K.malla(K.caja(0.25, 0.52, 0.27), PINTA.M, o(0.01)), 0, -0.26, 0);
        pon(p.p, K.malla(K.caja(0.34, 0.13, 0.5), LATA.M, o(0.01)), 0, -0.065, 0.07);
      };
      pierna(R.pI); pierna(R.pD);
      return {
        ojos,
        anim(t, dt, e, S) {   // la aguja marca el ánimo (rojo a la derecha, azul a la izquierda) y la cuerda gira
          aguja.rotation.z = -1.1 + 2.2 * S.ojos + Math.sin(t * 23) * 0.05 * (1 - S.ojos);
          llave.rotation.z += dt * (e.pose === 'andar' ? 2.6 : e.pose === 'bailar' ? 4 : 0.7);
          antena.rotation.z = Math.sin(t * 3.1) * 0.06 + (e.pose === 'andar' ? Math.sin(S.fase * 2) * 0.12 : 0);
        },
      };
    },
  },

  B: {
    nombre: 'el largo',
    P: { pie: 0.08, canilla: 0.66, muslo: 0.62, piernaX: 0.15, cintura: 0.06, hombroX: 0.34, hombroY: 0.84, brazo: 0.84, ante: 0.82, mano: 0.22,
      cuelloY: 0.88, asiento: 0.1, encorva: 0.1, cabezaX: 0.06, abre: 0.07, sentA: 0.42, sentAbre: 0.3, lean: 0.2, rodillaR: 0.08, cabeceo: 2.2 },
    vestir(K, R, M) {
      const o = (gr = 0.01) => ({ grosor: gr });
      pon(R.raiz, K.malla(K.cilindro(0.17, 0.15, 0.16, 12), COBRE.D, o()), 0, 0, 0);
      pon(R.torso, K.malla(K.cilindro(0.27, 0.17, 0.88, 14), COBRE.M, o()), 0, 0.44, 0);
      pon(R.torso, K.malla(K.cilindro(0.275, 0.25, 0.09, 14), VERDIN.M, o(0.008)), 0, 0.62, 0);
      // el cuello largo y la cabeza chica de ojos redondos con su aro
      pon(R.cuello, K.malla(K.cilindro(0.035, 0.045, 0.34, 8), COBRE.D, o(0.006)), 0, 0.17, 0);
      pon(R.cabeza, K.malla(K.esfera(0.2, 0.8), COBRE.L, o()), 0, 0.15, 0).scale.set(1.18, 0.85, 1);
      [-1, 1].forEach(s => pon(R.cabeza, K.malla(K.cilindro(0.088, 0.088, 0.05, 14), COBRE.D, o(0.006)), s * 0.095, 0.16, 0.15).rotation.x = MEDIO);
      const ojos = [-1, 1].map(s => { const e = pon(R.cabeza, K.malla(K.esfera(0.074, 0.6), M.ojo, o(0.005)), s * 0.095, 0.16, 0.18); e.scale.z = 0.6; return e; });
      [-1, 1].forEach(s => pon(R.cabeza, K.malla(K.esfera(0.11, 0.6), M.halo, { sinTinta: true, sombra: false }), s * 0.095, 0.16, 0.18).scale.z = 0.35);
      pon(R.cabeza, K.malla(K.esfera(0.05, 0.6), VERDIN.L, o(0.005)), 0, 0.33, -0.02);
      const brazo = b => {
        pon(b.h, K.malla(K.esfera(0.095, 0.7), COBRE.D, o(0.008)), 0, 0, 0);
        pon(b.h, K.malla(K.cilindro(0.045, 0.04, 0.84, 8), COBRE.M, o(0.007)), 0, -0.42, 0);
        pon(b.c, K.malla(K.esfera(0.068, 0.6), VERDIN.M, o(0.006)), 0, 0, 0);
        pon(b.c, K.malla(K.cilindro(0.04, 0.034, 0.82, 8), COBRE.M, o(0.007)), 0, -0.41, 0);
        pon(b.m, K.malla(K.esfera(0.11, 0.7), COBRE.L, o(0.008)), 0, -0.1, 0).scale.set(0.8, 1.15, 0.6);
      };
      brazo(R.bI); brazo(R.bD);
      const pierna = p => {
        pon(p.c, K.malla(K.cilindro(0.06, 0.05, 0.62, 8), COBRE.D, o(0.007)), 0, -0.31, 0);
        pon(p.r, K.malla(K.esfera(0.078, 0.6), VERDIN.M, o(0.006)), 0, 0, 0);
        pon(p.r, K.malla(K.cilindro(0.055, 0.045, 0.66, 8), COBRE.M, o(0.007)), 0, -0.33, 0);
        pon(p.p, K.malla(K.cilindro(0.1, 0.13, 0.08, 12), COBRE.D, o(0.008)), 0, -0.04, 0.04).scale.z = 1.45;
      };
      pierna(R.pI); pierna(R.pD);
      return { ojos, anim() {} };
    },
  },

  C: {
    nombre: 'del valle',
    P: { pie: 0.12, canilla: 0.52, muslo: 0.52, piernaX: 0.3, cintura: 0.04, hombroX: 0.8, hombroY: 0.6, brazo: 0.44, ante: 0.42, mano: 0.16,
      cuelloY: 0.86, asiento: 0.14, encorva: 0, cabezaX: 0, abre: 0.13, sentA: -0.02, sentAbre: 0.62, lean: 0.06, rodillaR: 0.12, cabeceo: 1 },
    vestir(K, R, M) {
      const o = (gr = 0.012) => ({ grosor: gr });
      pon(R.raiz, K.malla(K.cilindro(0.4, 0.36, 0.16, 16), PIEDRA.D, o()), 0, -0.02, 0);
      // el cuerpo redondo de tierra apisonada, con el zócalo de piedra y la viga de borde, como las casas
      pon(R.torso, K.malla(K.cilindro(0.68, 0.7, 0.8, 24), TIERRA.M, o()), 0, 0.44, 0);
      pon(R.torso, K.malla(K.cilindro(0.72, 0.73, 0.15, 24), PIEDRA.M, o(0.01)), 0, 0.1, 0);
      pon(R.torso, K.malla(K.cilindro(0.72, 0.72, 0.06, 24), MADERA.D, o(0.008)), 0, 0.83, 0);
      // la chispa azul en el pecho, en una ventana redonda de marco blanco
      pon(R.torso, K.malla(K.cilindro(0.17, 0.17, 0.05, 16), FT.marco, o(0.008)), 0, 0.5, 0.68).rotation.x = MEDIO;
      const chispa = pon(R.torso, K.malla(K.esfera(0.1, 0.7), new THREE.MeshBasicMaterial({ color: FT.chispa }), { sinTinta: true }), 0, 0.5, 0.7);
      const brillo = pon(R.torso, K.malla(K.esfera(0.16, 0.6), new THREE.MeshBasicMaterial({ color: FT.chispa, transparent: true, opacity: 0.4, depthWrite: false }), { sinTinta: true, sombra: false }), 0, 0.5, 0.71);
      brillo.scale.z = 0.4;
      // la cabeza: una casita redonda con techo de pasto, su borde de madera y la claraboya; los ojos son dos ventanas
      pon(R.cuello, K.malla(K.cilindro(0.15, 0.17, 0.1, 12), MADERA.D, o(0.008)), 0, 0.04, 0);
      pon(R.cabeza, K.malla(K.cilindro(0.4, 0.42, 0.42, 20), TIERRA.L, o()), 0, 0.29, 0);
      pon(R.cabeza, K.malla(K.esfera(0.54, 0.8), PASTO.M, o()), 0, 0.5, 0).scale.y = 0.44;
      pon(R.cabeza, K.malla(K.cilindro(0.5, 0.5, 0.05, 20), MADERA.D, o(0.008)), 0, 0.5, 0);
      pon(R.cabeza, K.malla(K.cilindro(0.1, 0.11, 0.06, 12), PASTO.D, o(0.006)), 0, 0.73, 0);
      pon(R.cabeza, K.malla(K.esfera(0.09, 0.6), FT.vidrio, o(0.005)), 0, 0.76, 0).scale.y = 0.6;
      [-1, 1].forEach(s => pon(R.cabeza, K.malla(K.cilindro(0.115, 0.115, 0.05, 16), FT.marco, o(0.007)), s * 0.165, 0.25, 0.405).rotation.x = MEDIO);
      const ojos = [-1, 1].map(s => { const e = pon(R.cabeza, K.malla(K.esfera(0.082, 0.6), M.ojo, o(0.005)), s * 0.165, 0.25, 0.425); e.scale.z = 0.5; return e; });
      [-1, 1].forEach(s => pon(R.cabeza, K.malla(K.esfera(0.13, 0.6), M.halo, { sinTinta: true, sombra: false }), s * 0.165, 0.25, 0.43).scale.z = 0.35);
      // brazos de poste de madera, manos de piedra; piernas de tronco y pies de piedra
      const brazo = b => {
        pon(b.h, K.malla(K.esfera(0.17, 0.7), TIERRA.D, o()), 0, 0, 0);
        pon(b.h, K.malla(K.caja(0.13, 0.44, 0.13), MADERA.M, o(0.009)), 0, -0.22, 0);
        pon(b.c, K.malla(K.caja(0.12, 0.42, 0.12), MADERA.L, o(0.009)), 0, -0.21, 0);
        pon(b.m, K.malla(K.esfera(0.14, 0.7), PIEDRA.L, o(0.009)), 0, -0.07, 0).scale.set(1, 0.9, 0.9);
      };
      brazo(R.bI); brazo(R.bD);
      const pierna = p => {
        pon(p.c, K.malla(K.cilindro(0.12, 0.11, 0.52, 10), MADERA.D, o(0.009)), 0, -0.26, 0);
        pon(p.r, K.malla(K.cilindro(0.13, 0.12, 0.52, 10), MADERA.M, o(0.009)), 0, -0.26, 0);
        pon(p.p, K.malla(K.esfera(0.18, 0.7), PIEDRA.D, o(0.009)), 0, -0.06, 0.05).scale.set(1, 0.6, 1.3);
      };
      pierna(R.pI); pierna(R.pD);
      return {
        ojos,
        anim(t) { const k = 1 + 0.12 * Math.sin(t * 2.4); chispa.scale.setScalar(k); brillo.scale.set(k * 1.1, k * 1.1, 0.4); },
      };
    },
  },
};

/* ---------- el esqueleto ---------- */
function armazon(P) {
  const obj = new THREE.Group(), cuerpo = grupo(obj);
  const raiz = grupo(cuerpo, 0, P.pie + P.canilla + P.muslo, 0);
  const torso = grupo(raiz, 0, P.cintura, 0);
  const cuello = grupo(torso, 0, P.cuelloY, 0), cabeza = grupo(cuello, 0, 0.08, 0);
  const brazo = l => { const h = grupo(torso, l * P.hombroX, P.hombroY, 0), c = grupo(h, 0, -P.brazo, 0), m = grupo(c, 0, -P.ante, 0); return { h, c, m }; };
  const pierna = l => { const c = grupo(raiz, l * P.piernaX, 0, 0), r = grupo(c, 0, -P.muslo, 0), p = grupo(r, 0, -P.canilla, 0); return { c, r, p }; };
  return { obj, cuerpo, raiz, torso, cuello, cabeza, bI: brazo(1), bD: brazo(-1), pI: pierna(1), pD: pierna(-1) };
}
/* las articulaciones (i = izquierda, a +x; d = derecha, a -x): H hombro, C codo, P cadera, R rodilla, F pie */
const CLAVES = ['y', 'tx', 'ty', 'tz', 'kx', 'ky', 'kz', 'iHx', 'iHz', 'iCx', 'iCz', 'dHx', 'dHz', 'dCx', 'dCz', 'iPx', 'iPz', 'iRx', 'iF', 'dPx', 'dPz', 'dRx', 'dF'];

/* Sentado en el suelo como un niño: piernas adelante en V, talones en el suelo y las manos en las rodillas.
   Se calcula una vez por variante: el ángulo de la rodilla que deja el tobillo en el suelo y el de los brazos que
   llevan la mano a la rodilla (dos tramos, en el plano del brazo). */
function prepararSentado(P) {
  const th = -(MEDIO + P.sentA), z = P.sentAbre, hA = P.pie * 0.75;
  const qMuslo = new THREE.Quaternion().setFromEuler(new THREE.Euler(th, 0, z));
  const rodilla = new THREE.Vector3(0, -P.muslo, 0).applyQuaternion(qMuslo);
  const tobilloY = r => rodilla.y + new THREE.Vector3(0, -P.canilla, 0).applyQuaternion(qMuslo.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(r, 0, 0)))).y + P.asiento;
  let lo = 0, hi = 2.6, r = 0;
  if (tobilloY(0) > hA) { for (let i = 0; i < 18; i++) { r = (lo + hi) / 2; if (tobilloY(r) > hA) lo = r; else hi = r; } }
  // la mano izquierda sobre la rodilla izquierda, en el marco del torso inclinado
  const hombro = new THREE.Vector3(P.hombroX, P.hombroY, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), P.lean).add(new THREE.Vector3(0, P.cintura, 0));
  const meta = new THREE.Vector3(P.piernaX, 0, 0).add(rodilla).add(new THREE.Vector3(0, P.rodillaR + P.mano * 0.35, 0.02));
  const v = meta.sub(hombro).applyAxisAngle(new THREE.Vector3(1, 0, 0), -P.lean);
  const a = P.brazo, b = P.ante + P.mano * 0.5;
  const hz = Math.asin(acotar(v.x / v.length(), -0.8, 0.8));
  const d = acotar(Math.hypot(v.y, v.z), Math.abs(a - b) + 0.02, (a + b) * 0.995);
  const tt = Math.atan2(-v.z, -v.y), al = Math.acos(acotar((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const cx = -(PI - Math.acos(acotar((a * a + b * b - d * d) / (2 * a * b), -1, 1)));
  return { th, z, r, hx: tt + al, hz, cx };
}

/* los brazos del baile, en términos del brazo izquierdo: [hombro x, hombro z, codo x, codo z]; el derecho se refleja */
const BR = {
  abajo: [0, 0.1, 0, 0], arco: [0, MEDIO, 0, MEDIO], arcoBajo: [0, MEDIO, 0, -MEDIO], frente: [-MEDIO, 0.06, -MEDIO, 0],
  recto: [-MEDIO, 0.06, 0, 0], codo: [0, 0.14, -MEDIO, 0], lado: [0, MEDIO, 0, 0], arriba: [-3.0, 0.15, 0, 0], pecho: [-MEDIO, 0, 0, -1.4],
};
/* tres secuencias de ocho pulsos: [brazo izq., brazo der., giro de cabeza, rodillas dobladas, giro del torso] */
const BAILES = [
  [['arco', 'abajo', 0.45, 0, 0.12], ['arco', 'arco', 0, 1, 0], ['abajo', 'arco', -0.45, 0, -0.12], ['codo', 'codo', 0, 1, 0],
   ['frente', 'abajo', 0.4, 0, 0.2], ['abajo', 'frente', -0.4, 1, -0.2], ['lado', 'lado', 0, 0, 0], ['arcoBajo', 'arcoBajo', 0.3, 1, 0]],
  [['codo', 'arco', -0.4, 1, 0], ['arco', 'codo', 0.4, 0, 0], ['recto', 'recto', 0, 1, 0], ['arriba', 'abajo', 0.5, 0, 0.15],
   ['abajo', 'arriba', -0.5, 1, -0.15], ['pecho', 'abajo', 0, 0, 0.25], ['abajo', 'pecho', 0, 1, -0.25], ['arco', 'arco', 0, 0, 0]],
  [['lado', 'codo', 0.3, 0, 0], ['frente', 'frente', 0, 1, 0], ['arcoBajo', 'arco', -0.3, 0, 0.1], ['arco', 'arcoBajo', 0.3, 1, -0.1],
   ['codo', 'abajo', 0.5, 0, 0], ['abajo', 'codo', -0.5, 1, 0], ['recto', 'arriba', 0, 0, 0.2], ['arriba', 'recto', 0, 1, -0.2]],
];

/* ---------- el robot ---------- */
export function crearRobot(K, op = {}) {
  const variante = DISENOS[op.variante] ? op.variante : (DISENOS[VARIANTES.robot] ? VARIANTES.robot : 'A');
  const alto = op.alto ?? 2.0, D = DISENOS[variante], P = { ...D.P, asientoAjuste: 0 };   // copia: cada robot mide lo suyo
  P.cadera = P.pie + P.canilla + P.muslo;
  const R = armazon(P), obj = R.obj;
  obj.userData.vivo = true; obj.userData.robot = variante;
  const M = {
    ojo: new THREE.MeshBasicMaterial({ color: ROJO.clone() }),
    halo: new THREE.MeshBasicMaterial({ color: ROJO.clone(), transparent: true, opacity: 0.4, depthWrite: false }),
  };
  const ropa = D.vestir(K, R, M);
  R.cabeza.rotation.x = P.cabezaX;
  // la escala: el alto pedido es el de pie, de la suela a lo más alto (antena, techo o perilla incluidos)
  obj.updateMatrixWorld(true);
  const caja = new THREE.Box3().setFromObject(R.cuerpo);
  const s = alto / (caja.max.y - Math.min(0, caja.min.y));
  R.cuerpo.scale.setScalar(s);

  const e = { pose: 'quieto', ojos: 0, cadencia: 1.4, estilo: 0, pisadas: 0 };
  const S = { fase: 0, paso: 0, ojos: 0, parpadeo: 2 + (variante.charCodeAt(0) % 3) * 0.9, cierra: 0 };
  const SIT = prepararSentado(P);
  const J = {}, T = {};
  CLAVES.forEach(k => { J[k] = 0; T[k] = 0; });
  let primera = true;

  /* la pose de base: de pie, derecho, los brazos un poco abiertos */
  const base = () => {
    CLAVES.forEach(k => { T[k] = 0; });
    T.y = P.cadera; T.tx = P.encorva; T.kx = 0; T.iHz = P.abre; T.dHz = -P.abre; T.iCx = -0.12; T.dCx = -0.12;
  };
  const sentado = t => {
    const resp = Math.sin(t * 1.5);
    T.y = P.asiento + (P.asientoAjuste || 0); T.tx = P.lean + resp * 0.012; T.kz = 0.2; T.kx = -0.1 - P.cabezaX * 0.6; T.ky = 0.06 * Math.sin(t * 0.5);
    T.iPx = T.dPx = SIT.th; T.iPz = SIT.z; T.dPz = -SIT.z; T.iRx = T.dRx = SIT.r; T.iF = T.dF = -1.15;
    T.iHx = T.dHx = SIT.hx; T.iHz = SIT.hz; T.dHz = -SIT.hz; T.iCx = T.dCx = SIT.cx;
  };
  /* las rodillas dobladas sin despegar los pies (el baile y el paso) */
  const doblar = b => { T.iPx = T.dPx = -b; T.iRx = T.dRx = 2 * b; T.y = P.pie + (P.muslo + P.canilla) * Math.cos(b); };

  function animar(t, dt) {
    dt = Math.min(Math.max(dt || 0.016, 0), 0.1);
    const pose = e.pose;
    base();
    if (pose === 'andar') {
      S.fase += dt * PI * (e.cadencia || 1.4);
      const n = Math.floor((S.fase - MEDIO) / PI); if (n > S.paso) e.pisadas++; S.paso = n;   // un pie llega al suelo
    } else S.paso = Math.floor((S.fase - MEDIO) / PI);
    if (pose === 'quieto') {
      const resp = Math.sin(t * 1.6);
      T.tx += resp * 0.018; T.iHz += resp * 0.025; T.dHz -= resp * 0.025; T.ky = 0.18 * Math.sin(t * 0.37); T.kx = -0.02 * resp;
    } else if (pose === 'andar') {
      const sn = Math.sin(S.fase), cs = Math.cos(S.fase), A = 0.3, Kr = 0.75;
      T.iPx = -A * sn; T.dPx = A * sn;
      T.iRx = Kr * Math.max(0, cs); T.dRx = Kr * Math.max(0, -cs);
      T.y = P.pie + (P.muslo + P.canilla) * Math.cos(A * sn) - 0.012 * Math.abs(sn);   // la pierna de apoyo, recta: baja al pisar
      T.tz = 0.07 * sn; T.ty = 0.1 * sn; T.tx = P.encorva + 0.05;
      T.iHx = 0.38 * sn; T.dHx = -0.38 * sn; T.iCx = T.dCx = -0.3;
      T.kx = 0.05 * P.cabeceo * Math.cos(2 * S.fase); T.kz = -0.03 * sn;
    } else if (pose === 'sentado' || pose === 'mano') {
      sentado(t);
      if (pose === 'mano') {   // la mano derecha arriba, como quien pide la palabra, con el entusiasmo de un niño
        T.dHx = -PI - 0.22; T.dHz = -0.04 - 0.07 * Math.sin(t * 5); T.dCx = 0.15; T.dCz = 0;   // compensa la inclinación del torso: el brazo queda vertical
        T.tz = 0.07; T.kz = -0.16; T.kx = -0.2; T.y += 0.012 * Math.abs(Math.sin(t * 5));
      }
    } else if (pose === 'bailar') {
      const tb = Math.max(0, t), k = Math.floor(tb / PULSO), u = tb - k * PULSO;
      const sec = BAILES[((e.estilo | 0) % 3 + 3) % 3], [bi, bd, ky, dip, ty] = sec[k % sec.length];
      const a = BR[bi], b = BR[bd];
      T.iHx = a[0]; T.iHz = a[1]; T.iCx = a[2]; T.iCz = a[3];
      T.dHx = b[0]; T.dHz = -b[1]; T.dCx = b[2]; T.dCz = -b[3];
      T.ky = ky; T.kz = k % 2 ? 0.1 : -0.1; T.ty = ty + Math.exp(-u * 16) * Math.sin(u * 45) * 0.06;   // el «boing» al frenar
      if (dip) doblar(0.24);
    }
    // la mezcla: 0,4 s hasta la pose; en el baile, casi de golpe (el chiste)
    const tau = pose === 'bailar' ? 0.03 : 0.13, f = primera ? 1 : 1 - Math.exp(-dt / tau);
    for (const k of CLAVES) J[k] += (T[k] - J[k]) * f;
    primera = false;
    aplicar();
    // los ojos: del rojo al azul de la chispa, y el parpadeo de vez en cuando
    S.ojos += (acotar(e.ojos, 0, 1) - S.ojos) * (1 - Math.exp(-dt / 0.2));
    M.ojo.color.lerpColors(ROJO, AZUL, S.ojos); M.halo.color.copy(M.ojo.color); M.halo.opacity = 0.45 - 0.12 * S.ojos;
    S.parpadeo -= dt;
    if (S.parpadeo < 0) { S.cierra = 0.14; S.parpadeo = 2.6 + ((t * 7.31) % 1) * 3.2; }
    S.cierra = Math.max(0, S.cierra - dt);
    const ey = S.cierra > 0 ? 0.12 : 1;
    ropa.ojos.forEach(o => { o.scale.y = ey; });
    ropa.anim(t, dt, e, S);
  }
  function aplicar() {
    R.raiz.position.y = J.y;
    R.torso.rotation.set(J.tx, J.ty, J.tz);
    R.cabeza.rotation.set(P.cabezaX + J.kx, J.ky, J.kz);
    R.bI.h.rotation.set(J.iHx, 0, J.iHz); R.bI.c.rotation.set(J.iCx, 0, J.iCz);
    R.bD.h.rotation.set(J.dHx, 0, J.dHz); R.bD.c.rotation.set(J.dCx, 0, J.dCz);
    R.pI.c.rotation.set(J.iPx, 0, J.iPz); R.pI.r.rotation.x = J.iRx; R.pI.p.rotation.x = -(J.iPx + J.iRx) + J.iF;   // el pie, plano salvo que la pose diga otra cosa
    R.pD.c.rotation.set(J.dPx, 0, J.dPz); R.pD.r.rotation.x = J.dRx; R.pD.p.rotation.x = -(J.dPx + J.dRx) + J.dF;
  }
  // sentado, que nada se hunda en el suelo: se mide una vez la pose (malla por malla) y se corrige el alto del asiento
  e.pose = 'sentado'; animar(0, 0.016); obj.updateMatrixWorld(true);
  const bajo = new THREE.Box3().setFromObject(R.cuerpo, true).min.y;
  P.asientoAjuste = -bajo / s;
  e.pose = 'quieto'; primera = true;
  animar(0, 0.016);
  return { obj, e, animar, alto };
}

/* para la hoja de bocetos: el nombre de cada variante */
export const NOMBRES = Object.fromEntries(Object.entries(DISENOS).map(([k, d]) => [k, d.nombre]));
