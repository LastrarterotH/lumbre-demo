/* ============================================================
   juego3d
   El puente: el juego 2D sigue siendo el juego (economía, reglas, HUD, dock, consejera, fichas,
   guardado, sonido), y este módulo reemplaza SOLO el dibujo del mundo. La cámara 3D copia la del 2D
   (ox, oy, zoom): con la misma proyección 2:1, cada `P(x, y, z)` del 2D cae en el mismo píxel que el
   punto 3D equivalente, así que el paneo, la pinza, los viajes de la consejera, los toques y todo el
   pase de overlay del 2D (anillos, rótulos, globos, chispas) funcionan sin tocarlos.
   ============================================================ */
import * as THREE from 'three';
import { crearKit } from './kit.js';
import { crearMundo3D } from './mundo3d.js';
import { luzDelDia, tenirRojo } from './cielo.js';
import { crearUI3D } from './ui3d.js';
import { crearFrontera } from './frontera.js';
import { cargarJeroglificos } from './egipto/monumentos.js';

// Los scripts del motor (../juego/src) ya corrieron: los módulos se ejecutan después de los scripts clásicos.

/* LIVIANO: en celulares y tabletas (dedo, o pantalla chica) el fuego no proyecta sombras, el mapa de sombras
   del sol es menor, la densidad de píxeles se topa en 1,5 y las curvas llevan un tercio menos de caras (medido
   con ?perf=1: la aldea bajaba de ~530 k triángulos). Se puede forzar con ?liviano=1 o ?pesado=1. */
const qs = new URLSearchParams(location.search);
const LIVIANO = qs.has('liviano') || (!qs.has('pesado') && (matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600));
const K = crearKit('tinta', { detalle: LIVIANO ? 0.65 : 1 });
const lienzo3d = document.getElementById('mundo3d');
const renderer = new THREE.WebGLRenderer({ canvas: lienzo3d, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LIVIANO ? 1.5 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0x000000, 0);

const escena = new THREE.Scene();
const fuenteEgipto = cargarJeroglificos('');          // los jeroglíficos de Egipto se pintan con su fuente (270 KB): se pide al arrancar y
if (S.era === 3 || /momento=(egipto|casa)/.test(location.search)) await fuenteEgipto;   // solo se espera si Egipto se arma ya (al cruzar desde Sumer, hace rato que llegó)
const vivo = crearMundo3D(K, { liviano: LIVIANO }); escena.add(vivo.raiz);   // el motor + la época en curso (epocas/)
/* dónde puede nacer una luz (2026-10-01, con Atenas): el motor sortea su sitio y el 3D le dice si ahí hay suelo libre,
   el mismo mapa por donde camina la gente (sin casas, muros ni monumentos encima) */
LUMBRE.libre = (x, y) => { const m = vivo.motor; return !m || !m.caminos || m.caminos.libre(x, y); };
const hemi = new THREE.HemisphereLight(), sol = new THREE.DirectionalLight(); sol.castShadow = true;
sol.shadow.mapSize.set(LIVIANO ? 1024 : 2048, LIVIANO ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 80 });
sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; sol.target.position.set(10, 0, 10);
escena.add(hemi, sol, sol.target);

/* ---------- la cámara: la del 2D, traducida ---------- */
const DIR = new THREE.Vector3(Math.cos(Math.PI / 6) * Math.SQRT1_2, 0.5, Math.cos(Math.PI / 6) * Math.SQRT1_2);
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 200);
function sincronizarCamara() {
  const s = 32 * Math.SQRT2 * zoom;                  // px por unidad: 32·zoom en x por cada paso de (x − y), como P()
  const a = (W / 2 - ox) / (32 * zoom), b = (H / 2 - oy) / (16 * zoom);   // el punto del suelo en el centro de la pantalla
  const cx = (a + b) / 2, cz = (b - a) / 2;
  Object.assign(cam, { left: -W / 2 / s, right: W / 2 / s, top: H / 2 / s, bottom: -H / 2 / s });
  cam.position.set(cx, 0, cz).addScaledVector(DIR, 60); cam.lookAt(cx, 0, cz);
  cam.updateProjectionMatrix();
}
function ajustarLienzo() { renderer.setSize(window.innerWidth, window.innerHeight, false); pintarEstrellas(); }
addEventListener('resize', ajustarLienzo);

/* ---------- la luz: el ciclo continuo de cielo.js (ocho momentos, el sol en su arco, la luna que entra) ---------- */
const luna = new THREE.DirectionalLight('#a8bbff', 0); luna.position.set(10 - 10, 24, 10 + 20); luna.target.position.set(10, 0, 10);
escena.add(luna, luna.target);
let cieloPuesto = '';
function iluminar(fase, penumbra) {
  const L = tenirRojo(luzDelDia(fase, penumbra), window.__cieloRojo || 0);   // el cielo rojo de la escena de después del final (escenafinal.js)
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2] * 0.75;
  sol.color.set(L.sol.color); sol.intensity = L.sol.int * 1.2; sol.visible = sol.intensity > 0.01;
  sol.position.set(10, 0, 10).addScaledVector(L.sol.dir, 30);
  luna.intensity = 0.55 * 1.2 * L.luna;
  if (vivo.nubes) vivo.nubes.mat.color.set(L.nube);
  const cielo = L.cielo.join();
  if (cielo !== cieloPuesto) {                       // el cielo es CSS: solo se toca cuando cambia
    cieloPuesto = cielo;
    document.documentElement.style.setProperty('--cielo-a', L.cielo[0]);
    document.documentElement.style.setProperty('--cielo-b', L.cielo[1]);
  }
  document.getElementById('estrellas').style.opacity = L.estrellas.toFixed(3);
  return L;
}
/* LOS MILENIOS QUE PASAN (frontera.js): el cielo da n vueltas de día completas en ms y vuelve a la hora de la
   partida, sin salto (las vueltas son enteras y la curva arranca y frena suave). Solo se ve: el reloj no se toca. */
let vueltas = null;
function pasarDias(n, ms, alTerminar, alAvanzar) { vueltas = { n, ms, t0: performance.now(), alTerminar, alAvanzar }; }
function faseExtra() {
  if (!vueltas) return 0;
  const k = (performance.now() - vueltas.t0) / vueltas.ms;
  if (vueltas.alAvanzar) vueltas.alAvanzar(Math.min(1, k));
  if (k >= 1) { const f = vueltas.alTerminar; vueltas = null; if (f) f(); return 0; }
  return MOV_REDUCIDO ? 0 : vueltas.n * k * k * (3 - 2 * k);   // con movimiento reducido el cielo no gira: pasan los años, no las vueltas
}
function pintarEstrellas() {
  const c = document.getElementById('estrellas'), d = Math.min(window.devicePixelRatio || 1, 2);
  c.width = innerWidth * d; c.height = innerHeight * d;
  const gg = c.getContext('2d'); let sem = 7; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 160; i++) { gg.fillStyle = `rgba(255,250,235,${0.3 + r() * 0.6})`; gg.beginPath(); gg.arc(r() * c.width, r() * c.height * 0.75, (0.5 + r() * 1.2) * d, 0, 7); gg.fill(); }
  gg.fillStyle = '#f2ecd0'; gg.beginPath(); gg.arc(c.width * 0.2, c.height * 0.22, 15 * d, 0, 7); gg.fill();   // la luna, lejos del HUD
}
ajustarLienzo();

/* LA INTERFAZ: la del motor con cuatro cambios (ui3d.js). ?ui=2d la deja idéntica a la del 2D, para comparar. */
const ui = crearUI3D({ K, escena, cam, vivo, activa: qs.get('ui') !== '2d' });
/* LA FRONTERA: hasta dónde llega el 3D (el cruce a una época sin mundo 3D se ve pasar y llega su tarjeta) */
const frontera = crearFrontera({ pasarDias });

/* ---------- el cuadro: el paso del motor (avanzarCuadro, igual que el 2D) y el mundo 3D ---------- */
LUMBRE.dibujar = function (now) {
  const { t, dtAnim } = avanzarCuadro(now);   // relojes, cámara y las luces que nacen, para cualquier época
  spawnFx(t, tasa());
  ambientes(t);

  GENTE_CLIC.length = 0;
  g.clearRect(0, 0, W, H);
  const { luz } = vivo.sincronizar(t, dtAnim * Math.min(warp, 6));
  const extra = faseExtra();   // siempre: es lo que termina el viaje de un cruce (reiniciar a mitad de uno dejaba el velo pegado)
  iluminar(S.fuegoDescubierto ? tJuegoVis / 150 + extra : 0, !S.fuegoDescubierto);   // la misma vuelta de 150 s que luzDia() del 2D
  sincronizarCamara();
  if (ui) ui.cuadro(t);
  renderer.render(escena, cam);
  if (fichaActiva) { // la tarjeta sigue a su personaje
    const pf = GENTE_CLIC.find(q => claveFicha(q.ficha) === fichaActiva);
    if (pf) posicionarFicha(pf.x, pf.y); else ocultarFicha();
  }
  // el pase de overlay del 2D, tal cual: brilla sobre el mundo 3D (los rótulos de acción y la barra de la
  // caza, si la interfaz 3D está activa, son chips de vidrio que se tocan: ui3d.js)
  drawLibros(t);
  vivo.superponer(t);
  drawSenalNodos(t);
  drawChispasFuego();
  drawAnillos();
  drawSenalConsejo(t);
  if (!ui) { drawCazaOverlay(t); drawConvites(t); }
  drawTaps();
  drawHoverHalo(t);
  drawPops();
};
/* LOS MOMENTOS DEL LABORATORIO (?lab=1&momento=…&hora=…): mirar un estado de la época sin jugarla entera.
   Como todo el modo laboratorio, jamás tocan la partida real. */
if (MODO_LAB && qs.get('momento')) {
  const paleo = () => { const S2 = estadoInicial(); S2.fuegoDescubierto = true; S2.fuego = 90; S2.alumnos = 10; S2.docentes = 2; S2.abuela = 1;
    for (const i of [10, 11, 12, 13, 15, 28]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
    S2.vioMats = S2.vioConteo = S2.vioOrilla = S2.vioChispa = true; return S2; };
  const MOMENTOS = {
    fuego: () => { const S2 = estadoInicial(); S2.fuegoDescubierto = true; S2.fuego = 80; return S2; },
    paleo,
    aldea: () => { const S2 = arranqueSumer(); S2.era = 1; return S2; },
    sumer: () => { const S2 = arranqueSumer(); S2.era = 2; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Sumer
    edubba: () => { const S2 = arranqueEgipto(); S2.era = 2; return S2; },                                                // Sumer completa
    egipto: () => { const S2 = arranqueEgipto(); S2.era = 3; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Egipto
    casa: () => { const S2 = arranqueAgora(); S2.era = 3; S2.hitosEra = 5; S2.lindes = [0, 2]; S2.ejerPend = 3; S2.ptahhotep = 2; S2.vioGracias = true; return S2; },   // el final ya se vio: si no, sale solo (E5)   // Egipto completa
    agora: () => { const S2 = arranqueAgora(); S2.era = 4; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },     // la llegada a Atenas
    academia: () => { const S2 = arranqueAgora(); S2.era = 4; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;           // Atenas completa: los seis saberes, Sócrates, el sofista contratado, dos dudas y una aporía en camino
      for (const i of [33, 34, 35, 36, 37, 38]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.socrates = 2; S2.sofista = 1; S2.sofistaEst = 0; S2.dudaPend = 2; S2.mats.cera = 6; S2.respuestas = 14; S2.dichas = 9; S2.docentes = 5; S2.alumnos = 34;
      S2.aporias = [{ i: 3, t0: S2.tiempoJuego - 4 }]; S2.ganadoAg = true; S2.vioGracias = true; S2.vioDuda = S2.vioPregunta = S2.vioSofista = true; return S2; },
    alejandria: () => { const S2 = arranqueAlejandria(); S2.era = 5; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Alejandría
    biblioteca: () => { const S2 = arranqueAlejandria(); S2.era = 5; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;           // Alejandría completa: los seis saberes, Hipatia, rollos en el muelle, un barco amarrado y uno perdido
      for (const i of [39, 40, 41, 42, 43, 44]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.hipatia = 2; S2.originales = 'devolver'; S2.muelle = [{ a: 0, o: false }, { a: 8, o: true }]; S2.perdidos = [{ a: 12, o: false, t0: S2.tiempoJuego }]; S2.barco = { t0: S2.tiempoJuego, n: 1 };
      S2.fondo = 18; S2.fondoValor = 24; S2.sombras = 1; S2.mats.papiro = 6; S2.docentes = 4; S2.alumnos = 46; S2.ganadoAl = true; S2.vioGracias = true;
      S2.vioBarco = S2.vioCatalogo = S2.vioPerdido = S2.vioOriginales = S2.vioSombra = true; return S2; },
    roma: () => { const S2 = arranqueRoma(); S2.era = 14; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Roma (era14-plan; el mundo 3D todavía no existe: solo el estado)
    foro: () => { const S2 = arranqueRoma(); S2.era = 14; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // Roma completa: los seis saberes, Quintiliano, las tres escuelas con alumnos (listos, a medias, atrasados y uno que se aburre) y la férula en el ludus
      for (const i of [75, 76, 77, 78, 79, 80]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.quintiliano = 2; S2.metodoRo = ['ferula', 'juego', 'juego'];
      S2.alumnosRo = [
        { n: 'Marco', g: 'o', k: 1, e: 0, p: 0.96, q: 1 }, { n: 'Julia', g: 'a', k: 2, e: 0, p: 0.74, q: 1 }, { n: 'Lucio', g: 'o', k: 3, e: 0, p: 0.41, q: 1 },
        { n: 'Cayo', g: 'o', k: 4, e: 0, p: 0.18, q: 1 }, { n: 'Tulia', g: 'a', k: 5, e: 0, p: 1.05, q: 0.95 }, { n: 'Tito', g: 'o', k: 6, e: 0, p: 0.05, q: 1 },
        { n: 'Cornelia', g: 'a', k: 7, e: 1, p: 0.92, q: 0.9 }, { n: 'Publio', g: 'o', k: 8, e: 1, p: 0.5, q: 1 }, { n: 'Quinto', g: 'o', k: 9, e: 1, p: -0.12, q: 0.84 },
        { n: 'Sexto', g: 'o', k: 10, e: 1, p: 0.66, q: 0.9 }, { n: 'Aulo', g: 'o', k: 11, e: 2, p: 1.0, q: 0.9 }, { n: 'Décimo', g: 'o', k: 12, e: 2, p: 1.3, q: 0.7 },
        { n: 'Gneo', g: 'o', k: 13, e: 2, p: 0.35, q: 1 }
      ];
      S2.ninoSigRo = 13; S2.oradores = 12; S2.letrados = 30; S2.mats.calculi = 8; S2.alumnos = 58; S2.docentes = 4; S2.ganadoRo = true; S2.vioGracias = true;
      S2.vioLudus = S2.vioPasar = S2.vioMedias = S2.vioAburre = S2.vioOrador = S2.vioFerula = S2.vioNinas = S2.vioMinerval = S2.vioSaturnales = S2.vioVacaciones = S2.vioListoRo = S2.vioRhetor = true; return S2; },
    tenochtitlan: () => { const S2 = arranqueTenochtitlan(); S2.era = 7; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Tenochtitlan (desde París: el orden de la cronología, ORDEN_EPOCAS; la fama de París espera en `famaParis`)
    escuelas: () => { const S2 = arranqueTenochtitlan(); S2.era = 7; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // Tenochtitlan completa: los seis saberes, Nezahualcóyotl, dos recién nacidos, las escuelas con estudiantes, un canto y la palabra pendientes
      for (const i of [51, 52, 53, 54, 55, 56]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.neza = 2; S2.nacidos = [{ n: 'Citlalin', g: 'a', k: 3, s: 12, h: 0, t0: S2.tiempoJuego }, { n: 'Cuauhtli', g: 'o', k: 4, s: 14, h: 1, t0: S2.tiempoJuego }];
      S2.telpo = [{ n: 'Tochtli', t: 40, dur: 70 }, { n: 'Mázatl', t: 20, dur: 70 }, { n: 'Coyotl', t: 60, dur: 70 }]; S2.calme = [{ n: 'Xóchitl', t: 50, dur: 90 }, { n: 'Itzcóatl', t: 30, dur: 90 }, { n: 'Atotoztli', t: 70, dur: 90 }];
      S2.egresTelpo = 8; S2.egresCalme = 6; S2.codices = 8; S2.promesas = 20; S2.palabraPend = true; S2.palabraEst = 99; S2.cantoDia = -1; S2.mats.amate = 5; S2.alumnos = 100; S2.ganadoTe = true; S2.vioGracias = true;
      S2.vioNace = S2.vioPromesa = S2.vioCalme = S2.vioEgreso = S2.vioCanto = S2.vioPalabra = S2.vioCodice = S2.vioSigno = true; return S2; },
    expo: () => { const S2 = arranqueExpo(); S2.era = 10; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesEx = S2.rep; return S2; },   // la llegada a la Exposición de París (era10-plan): el Campo de Marte vacío, los seis solares
    congreso: () => { const S2 = arranqueExpo(); S2.era = 10; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 3; S2.eraT0 = S2.tiempoJuego - 720; S2.repAntesEx = S2.rep;   // la Exposición a media partida del mapa: cinco saberes (el Congreso todavía no: el reloj de las leyes va por 1887 y la torre tiene sus pies con andamios), la Normal con el ala de las maestras, Sarmiento recibido, una pareja esperando, dos viajes (uno de la red) y los países con sus maestros
      for (const i of [69, 70, 71, 72, 73]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 70 ? 2 : 3; }
      S2.sarmiento = 2; S2.relojEx = (1887.4 - RELOJ_DESDE_EX) * RELOJ_SEG_EX; S2.normalT = 10;
      S2.paisesEx = { prusia: { m: 3, ma: 0 }, massachusetts: { m: 3, ma: 1 }, japon: { m: 3, ma: 1 }, uruguay: { m: 3, ma: 1 }, inglaterra: { m: 3, ma: 0 }, francia: { m: 7, ma: 2 }, argentina: { m: 5, ma: 1 }, chile: { m: 2, ma: 0 } };
      S2.leyVistaEx = { prusia: 1, massachusetts: 2, japon: 1, uruguay: 2, inglaterra: 1, francia: 2, argentina: 2, chile: 1 };
      S2.esperanEx = [{ t: 12, par: true }]; S2.viajesEx = [{ p: 'japon', t: 30, dur: 92, par: true, de: null }, { p: 'chile', t: 20, dur: 60, par: false, de: 'massachusetts' }];
      S2.enviadosEx = 22; S2.mandadosEx = { japon: 5, uruguay: 3, inglaterra: 2, francia: 5, argentina: 4, prusia: 1, massachusetts: 1, chile: 1 }; S2.encuentraEx = 4; S2.papelEx = 1; S2.redEx = 2; S2.lectoresEx = 900;
      S2.mats.cuadernos = 5; S2.vioCuadernos = S2.vioNormalistaEx = S2.vioViajeEx = S2.vioEscuelaEx = S2.vioLeyEx = S2.vioPapelEx = S2.vioParejaEx = S2.vioRedEx = true; return S2; },
    mit: () => { const S2 = arranqueMit(); S2.era = 19; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesMit = S2.rep; return S2; },   // la llegada al MIT (era19-plan): el domo, el Charles con sus veleros y la tortuga de piso dibujando en la hoja del patio
    tortuga: () => { const S2 = MOMENTOS.mit(); S2.hitosEra = 2; S2.eraT0 = S2.tiempoJuego - 540;   // el MIT a media época: la tortuga de piso, la sala y los procedimientos; un puesto espera, dos dibujan (uno con un procedimiento) y uno salió torcido; Papert espera en la avenida
      for (const i of [129, 130, 131]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 130 ? 2 : 1; }
      S2.tecs[132].fase = 'novedad'; S2.tecs[132].nivel = 0;
      S2.procsMit = ['cuadrado', 'triangulo']; S2.usosMit = { cuadrado: 3, triangulo: 1 }; S2.definidosMit = 2; S2.corridasMit = 9;
      S2.filaMit = ['sol', 'escalera', 'tren']; S2.ordenMit = 6;
      S2.puestosMit = [
        { p: 'calle', t: 0, total: 0, espera: true, error: false, errorPend: false, maestro: false, usoProc: false },
        { p: 'flor', t: 45, total: 70, prog: 70, espera: false, error: false, errorPend: false, maestro: false, usoProc: true },
        { p: 'estrella', t: 0, total: 26, prog: 26, espera: false, error: false, errorPend: true, maestro: false, usoProc: false },
        { p: 'casa', t: 60, total: 80, prog: 80, espera: false, error: false, errorPend: false, maestro: false, usoProc: true },
      ];
      S2.hechosMit = ['casa', 'estrella', 'flor', 'casa', 'calle'].map((k, j) => ({ t: S2.tiempoJuego - 200 + j * 30, v: j > 1 ? 1.6 : 1, k })); S2.terminadosMit = 5; S2.muescasMit = 0;
      S2.mats.disquetes = 5; S2.papert = 1; S2.alumnos = 90; S2.decideMitT = 0; return S2; },
    disquete: () => { const S2 = MOMENTOS.tortuga(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 1080;   // el MIT completo: los seis saberes (la tortuga que se construye, el CD-ROM), Papert recibido, la paleta llena y la pared de los dibujos
      for (const i of [129, 130, 131, 132, 133, 134]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.tecs[131].nivel = 2;   // un pulido del final: la época sigue abierta y sus rótulos de acción llaman
      S2.papert = 2; S2.procsMit = ['cuadrado', 'triangulo', 'circulo', 'petalo', 'escalon', 'motor', 'sensor']; S2.muescasMit = 14; S2.corridasMit = 40;
      S2.filaMit = ['grua', 'sol', 'semaforo'];
      S2.puestosMit[0].p = 'auto'; S2.puestosMit[1].p = 'margarita'; S2.puestosMit[3].p = 'tren';
      S2.hechosMit = ORDEN_PROYECTOS_MIT.slice(0, 22).map((k, j) => ({ t: S2.tiempoJuego - 600 + j * 25, v: 1.6, k })); S2.terminadosMit = 34;
      S2.mats.disquetes = 9; S2.alumnos = 130; return S2; },
    montevideo: () => { const S2 = arranqueMvd(); S2.era = 20; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesMvd = S2.rep; return S2; },   // la llegada a Montevideo (era20-plan): el Salvo, la rambla con su gente y el niño con su XO en el cordón de la escuela
    ceibal: () => { const S2 = MOMENTOS.montevideo(); S2.hitosEra = 2; S2.eraT0 = S2.tiempoJuego - 540;   // Montevideo a media época (hacia 2012): el cibercafé, Ceibal con su antena, Wikipedia y Scratch; las casas con su luz, un envío que acaba de entrar por C2 y A4, otro esperando; Resnick espera en la avenida
      for (const i of [135, 136, 137, 138]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 136 || i === 135 ? 2 : 1; }
      S2.tecs[139].fase = 'novedad'; S2.tecs[139].nivel = 0;
      const luz = { A1: 0.1, A2: 0.8, A3: 0.9, A4: 0.4, B1: 0, B2: 0.3, B3: 0.85, B4: 0.7, C1: 0.95, C2: 1, C3: 0.45, C4: 0.05 };
      S2.casasMvd = Object.fromEntries(Object.entries(luz).map(([id, l]) => [id, { luz: l, sin: l < 0.2 ? 4 : 0, apagada: false, ult: 0 }]));
      S2.recorridoMvd = { op: { tipo: 'semillas', ids: ['C2', 'A4'] }, v: { C2: 1, A4: 0.5, C1: 1, C3: 0.5, A3: 1, B4: 1 }, orden: { C2: 0, A4: 0, C1: 1, C3: 1, A3: 1, B4: 2 }, envio: { k: 'leccion', n: 'una lección', ic: '📘' }, t: S2.tiempoJuego };
      S2.envioMvd = { k: 'cuento', n: 'un cuento para leer', ic: '📖' }; S2.decideMvdT = 0; S2.enviosMvd = 14; S2.ordenEnvioMvd = 3;
      S2.mats.datos = 4; S2.resnick = 1; S2.alumnos = 90; S2.vioRedMvd = true; S2.vioDatosMvd = true; return S2; },
    escuelaencasa: () => { const S2 = MOMENTOS.ceibal(); S2.hitosEra = 4; S2.eraT0 = S2.tiempoJuego - 840;   // 2020: la escuela cerrada con la fila de la comida, la emisora, los cuadernillos; Inés camina a visitar la casa C4 y la ventana de B1 se apagó
      for (const i of [135, 136, 137, 138, 139]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 139 ? 1 : i === 138 ? 2 : 3; }
      S2.resnick = 2; S2.envioMvd = null; S2.envioMvdT = 14;
      const luz = { A1: 0.55, A2: 1.2, A3: 1.3, A4: 0.9, B1: 0.1, B2: 0.35, B3: 1.1, B4: 1.25, C1: 1.4, C2: 1.5, C3: 0.5, C4: 1 };
      S2.casasMvd = Object.fromEntries(Object.entries(luz).map(([id, l]) => [id, { luz: l, sin: id === 'B1' ? 6 : 0, apagada: id === 'B1', ult: 0 }]));
      S2.recorridoMvd = { op: { tipo: 'visita', id: 'C4' }, v: { C4: 1 }, orden: { C4: 0 }, envio: { k: 'tarea', n: 'una tarea', ic: '✏️', papel: true }, t: S2.tiempoJuego };
      S2.visitasMvd = 3; S2.papelesMvd = 2; S2.apagadasMvd = 1; S2.nombradaMvd = ['B1']; S2.vioRelevoMvd = true; S2.vioVisitaMvd = true; S2.mats.datos = 5; S2.alumnos = 110; return S2; },
    vuelta: () => { const S2 = MOMENTOS.escuelaencasa(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 1080;   // Montevideo completa: los seis saberes (la vuelta con su arco y los niños con tapabocas), Resnick recibido con el remix, casi todas las ventanas encendidas
      for (const i of [135, 136, 137, 138, 139, 140]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.tecs[137].nivel = 2;   // un pulido del final: la época sigue abierta y sus rótulos de acción llaman
      S2.casasMvd.B1 = { luz: 0.6, sin: 0, apagada: false, ult: 0 }; S2.casasMvd.C3.luz = 0.9; S2.casasMvd.A1.luz = 0.8;
      S2.recorridoMvd = { op: { tipo: 'semillas', ids: ['C2', 'B1'] }, v: { C2: 1.35, B1: 0.5, C1: 1.35, C3: 0.5, A3: 1.35 }, orden: { C2: 0, B1: 1, C1: 1, C3: 1, A3: 1 }, envio: { k: 'proyecto', n: 'un proyecto de Scratch', ic: '🐱' }, t: S2.tiempoJuego };
      S2.envioMvd = { k: 'leccion', n: 'una lección', ic: '📘' }; S2.remixMvd = 12; S2.mats.datos = 8; S2.alumnos = 130; return S2; },
    pregunta: () => { const S2 = MOMENTOS.vuelta(); S2.ganadoMvd = true; S2.envioMvd = null; return S2; },   // el cierre de Montevideo (con &hora de noche): el niño del cordón con la pregunta en la barra de búsqueda
    angicos: () => { const S2 = arranqueAngicos(); S2.era = 13; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesAn = S2.rep; return S2; },   // la llegada a Angicos (era13-plan): la Matriz, el Cabugi y la sala del círculo con la ficha encendida
    circulos: () => { const S2 = MOMENTOS.angicos(); S2.hitosEra = 2; S2.eraT0 = S2.tiempoJuego - 540;   // Angicos a media época: la cartilla, escuchar, las fichas y la palabra; los cuatro círculos con familias encendidas (una que se apaga), Freire todavía de visita; un círculo espera su palabra, dos con la suya y uno con la cartilla
      for (const i of [123, 124, 125, 126]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 126 ? 2 : 1; }
      S2.tecs[127].fase = 'novedad'; S2.tecs[127].nivel = 0;
      const fam = (lista, fr = 1) => { const m = famVaciasAn(); for (const f of lista) m[f] = { v: 1, fr, fija: false }; return m; };
      S2.circulosAn = CIRCULOS_AN.map((c, i) => ({ k: c.k, a: 0.95 - i * 0.04, espera: i === 0, ult: [null, 'tijolo', 'cartilla', 'chuva'][i], mazo: i === 0 ? [1, 6, 12] : null, m: fam(['b', 'l', 't', 'v', 'p', 'j'].slice(0, 3 + i), i === 2 ? 0.2 : 1) }));
      S2.nochesAn = 5; S2.nocheT = 10; S2.mats.palabras = 4; S2.alumnos = 70; return S2; },
    hora40: () => { const S2 = MOMENTOS.circulos(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 1080;   // Angicos completa: los seis saberes, Freire recibido, el mural casi lleno y la hora 40 con su mesa de firmas
      for (const i of [123, 124, 125, 126, 127, 128]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.tecs[124].nivel = 2;   // un pulido del final: la época sigue abierta y sus rótulos de acción llaman
      S2.freireAn = 2; S2.circulosAn.forEach(c => { for (const f of FAMILIAS_AN.slice(0, 16)) c.m[f] = { v: 1, fr: 1, fija: FAMILIAS_AN.indexOf(f) < 10 }; });
      S2.circulosAn[2].ult = 'ejercicio'; S2.circulosAn[3].ult = 'povo'; S2.nochesAn = 20; S2.alumnos = 120; return S2; },
    conwy: () => { const S2 = arranqueConwy(); S2.era = 12; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesCw = S2.rep; return S2; },   // la llegada a Conwy (era12-plan): el castillo, el tren que llega y los niños en el andén
    evacuados: () => { const S2 = MOMENTOS.conwy(); S2.hitosEra = 2; S2.eraT0 = S2.tiempoJuego - 540;   // Conwy a media época: la radio, la evacuación y el turno doble; dos trenes, niños en la sala y en las casas (bien recibidos, hermanos juntos, uno que extraña en el escalón, hermanos separados), cartas en el buzón
      for (const i of [117, 118, 119]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 118 ? 2 : 1; }
      S2.tecs[120].fase = 'novedad'; S2.tecs[120].nivel = 0;
      const N = (id, nom, g, nec, extra = {}) => ({ id, nom, g, nec, par: nec.includes('hermanos'), deseo: id % 5, t: 0, n: 0, ...extra });   // cada niño con su género; los hermanos con el nombre y el género del otro (09p-conwy: nombres únicos)
      S2.esperanCw = [N(11, 'Joan', 'f', ['campo']), N(12, 'Billy', 'm', ['hermanos', 'ingles'], { nom2: 'Jean', g2: 'f' }), N(13, 'Doreen', 'f', ['lee'])];
      S2.alojadosCw = [N(1, 'Margaret', 'f', ['lee'], { casa: 'libros1', n: 0.1 }), N(2, 'Tommy', 'm', ['campo'], { casa: 'granja1', n: 0.05 }), N(3, 'Ronnie', 'm', ['hermanos'], { nom2: 'Audrey', g2: 'f', casa: 'hermanos1', n: 0.1 }),
        N(4, 'Patricia', 'f', ['ingles'], { casa: 'galesa1', n: 0.62 }), N(5, 'Kenneth', 'm', ['hermanos'], { casa: 'tienda', n: 0.3, par: false, separado: true, id2: 1, hermano: 'Sheila', gh: 'f' }), N(5, 'Sheila', 'f', ['hermanos'], { casa: 'libros2', n: 0.35, par: false, separado: true, id2: 2, hermano: 'Kenneth', gh: 'm' }),
        N(6, 'Albert', 'm', ['campo'], { casa: 'granja2', n: 0.1 })];
      S2.nomCw = 14;
      S2.trenesCw = 2; S2.trenT = 20; S2.ninosCw = 13; S2.volvieronCw = 1; S2.mats.cartas = 3; S2.bienCw = 5; S2.vioTren = true; S2.vioExtrana = true; S2.alumnos = 70; return S2; },
    regreso: () => { const S2 = MOMENTOS.evacuados(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 1080;   // Conwy completa (1945): los seis saberes, Isaacs recibida, los cinco trenes, las casas llenas y bien recibidas, la barraca HORSA
      for (const i of [117, 118, 119, 120, 121, 122]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.tecs[121].nivel = 2;   // un pulido del final: la época sigue abierta y sus rótulos de acción llaman
      S2.isaacs = 2; S2.trenesCw = 5; S2.esperanCw = [];
      S2.alojadosCw.forEach(a => { a.n = 0.05; if (a.separado) { a.separado = false; a.junto = true; a.casa = 'galesa2'; } });   // Kenneth y Sheila, juntos otra vez en la casa galesa
      S2.alojadosCw.push({ id: 20, nom: 'Eric', g: 'm', nom2: 'Brenda', g2: 'f', nec: ['hermanos'], par: true, deseo: 2, t: 0, n: 0.05, casa: 'hermanos2' }, { id: 21, nom: 'Mavis', g: 'f', nec: ['ingles'], par: false, deseo: 3, t: 0, n: 0.1, casa: 'tienda' });
      S2.mats.cartas = 6; S2.volvieronCw = 2; S2.alumnos = 120; return S2; },
    santiniketan: () => { const S2 = arranqueSanti(); S2.era = 11; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesSn = S2.rep; return S2; },   // la llegada a Santiniketan (era11-santiniketan-plan): la tierra roja casi pelada, el templo, los dos chhatim y la clase bajo un árbol
    arboleda: () => { const S2 = MOMENTOS.santiniketan(); S2.hitosEra = 2; S2.eraT0 = S2.tiempoJuego - 540;   // Santiniketan a media época: el áshram, la escuela y el taller; la khoai a medio plantar (el bosquecillo joven del lado del templo, bancales al sol, uno pidiendo riego); Tagore todavía de viaje
      for (const i of [111, 112, 113]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = i === 111 ? 2 : 1; }
      S2.tecs[114].fase = 'novedad'; S2.tecs[114].nivel = 0;
      const A = (e, lluvia = true) => ({ p: 'arbol', e, lluvia, riego: 0, ritu: 1 }), B = (e, riego = 0) => ({ p: 'bancal', e, lluvia: true, riego, ritu: 1 });
      S2.hoyosSn = [A(230), A(120), null, B(60), A(140), A(90), null, B(10, 30), A(60), null, null, B(50), null, null, null, null];
      S2.mats.semillas = 4; S2.semillasIniSn = true; S2.vioSemillas = true; S2.plantadosSn = 9; S2.alumnos = 70; return S2; },
    poush: () => { const S2 = MOMENTOS.santiniketan(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 1080;   // Santiniketan completa: los seis saberes, Tagore recibido, el bosquecillo grande que canta (kunja) y los bancales al sol, la fila de Surul plantada
      for (const i of [111, 112, 113, 114, 115, 116]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.tecs[115].nivel = 2;   // un pulido del final: la época sigue abierta y sus rótulos de acción llaman
      S2.tagore = 2;
      S2.hoyosSn = Array.from({ length: 16 }, (_, i) => BOSQUE_SN.includes(i) ? { p: 'arbol', e: 420, lluvia: true, riego: 0, ritu: 1 } : { p: 'bancal', e: 120, lluvia: true, riego: 0, ritu: 1 });
      S2.hoyosSn[10] = null; S2.mats.semillas = 6; S2.semillasIniSn = true; S2.vioSemillas = true; S2.plantadosSn = 15; S2.cosechasSn = 30; S2.ferias = 2; S2.alumnos = 120; return S2; },
    feria: () => { const S2 = MOMENTOS.congreso(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 1080;   // la Exposición completa (1889): los seis saberes, la torre terminada, el Congreso con sus delegados, dos esperando (una pareja), un vapor a Japón y uno de la red, el turno del mapa en marcha
      for (const i of [69, 70, 71, 72, 73, 74]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.relojEx = (RELOJ_HASTA_EX - RELOJ_DESDE_EX) * RELOJ_SEG_EX; S2.vioGracias = true; S2.mats.cuadernos = 8;
      S2.tecs[72].nivel = 2; S2.ganadoEx = false;   // la ley a un pulido del final: la época sigue abierta y sus rótulos de acción llaman
      S2.paisesEx = { prusia: { m: 4, ma: 1 }, massachusetts: { m: 4, ma: 2 }, japon: { m: 4, ma: 1 }, uruguay: { m: 3, ma: 1 }, inglaterra: { m: 3, ma: 1 }, francia: { m: 12, ma: 4 }, argentina: { m: 10, ma: 3 }, chile: { m: 4, ma: 1 } };
      S2.leyVistaEx = { prusia: 2, massachusetts: 2, japon: 1, uruguay: 2, inglaterra: 1, francia: 2, argentina: 2, chile: 1 };
      S2.esperanEx = [{ t: 8, par: true }, { t: 2, par: true }]; S2.viajesEx = [{ p: 'japon', t: 30, dur: 74, par: true, de: null }, { p: 'chile', t: 20, dur: 60, par: false, de: 'massachusetts' }];
      S2.enviadosEx = 44; S2.encuentraEx = 7; S2.redEx = 5; S2.lectoresEx = 4200; S2.alumnos = 120; return S2; },
    amsterdam: () => { const S2 = arranqueAmsterdam(); S2.era = 9; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Ámsterdam
    imprenta: () => { const S2 = arranqueAmsterdam(); S2.era = 9; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // Ámsterdam completa: los seis saberes, Comenio, una cartilla en la prensa, lectores, mapas
      for (const i of [63, 64, 65, 66, 67, 68]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.comenio = 2; S2.forma = { o: 'cartilla', fase: 'tirar', t: 2, tiradas: 6 }; S2.demanda = { almanaque: 0.4, cartilla: 0.8, mapa: 0.6, orbis: 1 }; S2.tiradas = 60; S2.tiradasDe = { almanaque: 20, cartilla: 30, mapa: 10 };
      S2.lectores = 130; S2.mapas = 10; S2.mats.pliego = 8; S2.alumnos = 110; S2.docentes = 4; S2.ganadoAm = true; S2.vioGracias = true;
      S2.vioForma = S2.vioTirada = S2.vioLlena = S2.vioPapel = S2.vioLectores = S2.vioClase = S2.vioOrbis = true; return S2; },
    paris: () => { const S2 = arranqueParis(); S2.era = 8; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a París (desde Bagdad: el orden de la cronología, ORDEN_EPOCAS)
    sorbona: () => { const S2 = arranqueParis(); S2.era = 8; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // París completa: los seis saberes, Abelardo, el horario, libros, dos cuestiones, una licencia pendiente y cuatro licenciados
      for (const i of [57, 58, 59, 60, 61, 62]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.abelardo = 2; S2.horario = ['leer', 'copiar', 'disputar', 'descansar']; S2.libros = 24; S2.cuestiones = [3, 4]; S2.cuestionSig = 4; S2.resueltas = 9; S2.licenciaPend = true; S2.licenciados = 4;
      S2.sorbonaAlumnos = 8; S2.alumnos = 92; S2.mats.pergamino = 5; S2.docentes = 4; S2.ganadoPa = true; S2.vioGracias = true;
      S2.vioCampana = S2.vioHorario = S2.vioCopia = S2.vioCuestion = S2.vioLicencia = S2.vioCansancio = S2.vioSorbona = true; return S2; },
    bagdad: () => { const S2 = arranqueBagdad(); S2.era = 6; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Bagdad
    casasab: () => { const S2 = arranqueBagdad(); S2.era = 6; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // Bagdad completa: los seis saberes, Hunayn con su taller, la caravana en la puerta, manuscritos (uno para revisar), la mesa llena, una ijaza y una herencia
      for (const i of [45, 46, 47, 48, 49, 50]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.hunayn = 2; S2.taller = 2; S2.caravana = { t0: S2.tiempoJuego + 1.5 };   // la caravana llega mientras carga la página: detenida en las fotos (8 s después)
      S2.manuscritos = [{ o: 1 }, { o: 6, rev: true }, { o: 3 }];
      S2.mesa = [{ o: 0, metodo: 'sentido', t: 30, dur: 54 }, { o: 4, metodo: 'literal', t: 8, dur: 20 }, { o: 9, metodo: 'sentido', t: 12, dur: 54 }, { o: 11, metodo: 'sentido', t: 40, dur: 54 }];
      S2.bibValor = 40; S2.traducidas = 18; S2.sentidos = 14; S2.literales = 4; S2.muidin = 4; S2.halqaAlumnos = 16; S2.alumnos = 66; S2.ijazaPend = true; S2.herenciaPend = true; S2.herenciaEst = 99;
      S2.mats.papel = 6; S2.docentes = 4; S2.ganadoBa = true; S2.vioGracias = true;
      S2.vioCaravana = S2.vioTraducir = S2.vioRevision = S2.vioIjaza = S2.vioHerencia = S2.vioVienen = true; return S2; },
    futuro: () => { const S2 = arranqueFuturo(); S2.era = 21; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada al valle de hoy, la última época (era21-plan)
    valle: () => { const S2 = arranqueFuturo(); S2.era = 21; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // el valle completo: los seis saberes, Bloom recibido, atención juntada, dos que esperan con su pregunta, dos que caminan pensando y una respuesta inventada por revisar
      for (const i of [87, 88, 89, 90, 91, 92]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.bloom = 2; S2.mats.atencion = 5; S2.alumnos = 80; S2.docentes = 4; S2.ganadoFu = true; S2.vioGracias = true;
      S2.entendidosFu = 28; S2.entDefendidosFu = 26; S2.respondidosFu = 41; S2.erroresFu = 1; S2.inventadasFu = 7; S2.revisadosFu = 6; S2.lejosFu = 9; S2.defensasFu = 5; S2.dudaSigFu = 70;
      S2.dudasFu = [{ n: 'Lucía', k: 66, q: 1, l: 0, w: 4 }, { n: 'Amadou', k: 69, q: 4, l: 1, w: 1 }];
      S2.pensandoFu = [{ n: 'Kenji', k: 64, q: 3, l: 0, p: 0.35 }, { n: 'Martina', k: 67, q: 7, l: 0, p: 0.7 }];
      S2.vioDuda = S2.vioResponde = S2.vioPregunta = S2.vioEntiende = S2.vioInventa = S2.vioRevisa = S2.vioDefensa = S2.vioLejos = S2.vioDefectoFu = S2.vioAtencion = true; return S2; },
    fiesta: () => { const S2 = MOMENTOS.valle(); S2.fiesta = true; S2.dudasFu = []; S2.pensandoFu = []; S2.erroresFu = 0; return S2; },   // el final del viaje, con la fiesta ya empezada (la carta, el agradecimiento y la escena de después se abren desde ahí)
    yverdon: () => { const S2 = arranqueYverdon(); S2.era = 17; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Yverdon (era17-plan; el mundo 3D todavía no existe y el viaje del 3D la salta: solo el estado)
    castillo: () => { const S2 = arranqueYverdon(); S2.era = 17; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;                // Yverdon completa: los seis saberes, Rousseau recibido, cosas en la cesta, dos niños que esperan (uno con su castaña y los pasos a medio elegir, otra con las manos vacías), tres en su lección (una entera, una a medias, una del niño de Rousseau) y Fröbel mirando
      for (const i of [99, 100, 101, 102, 103, 104]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.rousseau = 2; S2.mats.cosas = 3; S2.ganadoYv = true; S2.vioGracias = true; S2.vioCosas = true;
      S2.ninosYv = [
        { n: 'Hans', l: 'de', k: 31, nina: false, c: 'castana', p: ['tocar', 'contar'], w: 6, en: false, t: 0, dur: 0, r: null, solo: false },
        { n: 'Marie', l: 'fr', k: 32, nina: true, c: null, p: [], w: 2, en: false, t: 0, dur: 0, r: null, solo: false },
        { n: 'José', l: 'es', k: 29, nina: false, c: 'hoja', p: ['mirar', 'dibujar', 'nombrar'], w: 0, en: true, t: 0.45, dur: 16.8, r: 'entiende', solo: false },
        { n: 'Louise', l: 'fr', k: 30, nina: true, c: 'piedra', p: ['tocar', 'dibujar', 'nombrar'], w: 0, en: true, t: 0.2, dur: 24, r: 'medias', solo: false },
        { n: 'Jakob', l: 'de', k: 27, nina: false, c: 'caracol', p: ['mirar', 'dibujar', 'nombrar'], w: 0, en: true, t: 0.7, dur: 21.8, r: 'entiende', solo: true }];
      S2.ninoSigYv = 32; S2.cosaSigYv = 20; S2.leccionesYv = 26; S2.entiendenYv = 19; S2.enterasYv = 15; S2.mediasYv = 4; S2.repitenYv = 3; S2.solosYv = 4;
      S2.visitaYv = { k: 'froebel', t: 14 }; S2.visitasYv = 0; S2.vioLenguas = true; S2.lenguasYv = { t: S2.tiempoJuego - 120, c: 'castana', ls: ['de', 'fr', 'es'], ns: ['Hans', 'Louis', 'José'] }; S2.palabrasYv = { castana: { de: 'Hans', fr: 'Louis', es: 'José' } };
      S2.vioNinoYv = S2.vioLeccionYv = S2.vioEntiendeYv = S2.vioMediasYv = S2.vioRepiteYv = S2.vioNinasYv = S2.vioSoloYv = S2.vioAtajoYv = true; return S2; },
    newlanark: () => { const S2 = arranqueNewLanark(); S2.era = 18; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; S2.eraT0 = S2.tiempoJuego; S2.repAntesNl = S2.rep; return S2; },   // la llegada a New Lanark (era18-plan; el mundo 3D todavía no existe y el viaje del 3D la salta: solo el estado)
    jornada: () => { const S2 = arranqueNewLanark(); S2.era = 18; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 2; S2.eraT0 = S2.tiempoJuego - 600; S2.repAntesNl = S2.rep;   // New Lanark a media época, con la campana sonando (se llamaba `aldea` y pisaba el momento de la Época 1: ahora `jornada`): cuatro saberes (la hilandería, el monitor, la de párvulos y el Institute), Owen esperando, siete niños con su ayer y sus tacos, algodón justo
      for (const i of [105, 106, 107, 108]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 2; }
      S2.owen = 1; S2.mats.algodon = 4; S2.almacenNl = true; S2.vioAlgodon = true;
      S2.ninosNl = [
        { n: 'James', e: 11, nina: false, k: 0, d: 'hil', ayer: 'hil', racha: 4, dEsc: 1, taco: 'negro' },
        { n: 'Peggy', e: 9, nina: true, k: 1, d: 'esc', ayer: 'esc', racha: 0, dEsc: 3, taco: null },
        { n: 'Archie', e: 12, nina: false, k: 2, d: 'hil', ayer: 'hil', racha: 2, dEsc: 2, taco: 'amarillo' },
        { n: 'Jean', e: 6, nina: true, k: 3, d: 'esc', ayer: 'esc', racha: 0, dEsc: 4, taco: null },
        { n: 'Duncan', e: 8, nina: false, k: 4, d: 'hil', ayer: 'hil', racha: 3, dEsc: 0, taco: 'azul' },
        { n: 'Agnes', e: 10, nina: true, k: 5, d: 'hil', ayer: 'hil', racha: 1, dEsc: 1, taco: 'blanco' },
        { n: 'Hugh', e: 13, nina: false, k: 6, d: 'hil', ayer: null, racha: 0, dEsc: 0, taco: null }];
      S2.jornadaNl = { fase: 'campana', t: 4 }; S2.jornadasNl = 12; S2.formadosNl = 18; S2.diasHilNl = 40; S2.diasEscNl = 22; S2.diasParNl = 3; S2.mananasNl = 9; S2.atajoNl = 1; S2.porDefectoNl = 2;
      S2.ultimaNl = { hil: 5, esc: 2, par: 0, alg: 4, pre: 2600, negros: 1 };
      S2.vioCampanaNl = S2.vioJornadaNl = S2.vioTacoNl = S2.vioSinAlgodonNl = S2.vioCansancioNl = S2.vioAtajoNl = S2.vioDefectoNl = S2.vioParvulosNl = true; return S2; },
    institute: () => { const S2 = MOMENTOS.jornada(); S2.hitosEra = 5; S2.eraT0 = S2.tiempoJuego - 960;   // New Lanark completa: los seis saberes, Owen recibido, el turno en marcha (cinco al molino, la marcha en la explanada, una en la sala de párvulos)
      for (const i of [105, 106, 107, 108, 109, 110]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.owen = 2; S2.ganadoNl = true; S2.vioGracias = true; S2.mats.algodon = 6;
      S2.ninosNl.push({ n: 'Isabel', e: 5, nina: true, k: 7, d: 'esc', ayer: 'esc', racha: 0, dEsc: 5, taco: null }, { n: 'Tam', e: 7, nina: false, k: 8, d: 'esc', ayer: 'esc', racha: 0, dEsc: 2, taco: null });
      const hoy = ['hil', 'esc', 'hil', 'par', 'esc', 'hil', 'hil', 'par', 'esc']; S2.ninosNl.forEach((n, i) => { n.d = hoy[i] === 'par' ? 'esc' : hoy[i]; n.hoy = hoy[i]; });
      S2.jornadaNl = { fase: 'turno', t: 3 }; return S2; },
    florencia: () => { const S2 = arranqueFlorencia(); S2.era = 16; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Florencia (era16-plan; el mundo 3D todavía no existe: solo el estado)
    bottega: () => { const S2 = arranqueFlorencia(); S2.era = 16; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // Florencia completa: los seis saberes, Vittorino recibido, pigmento en la botica y el retablo de San Salvi en el caballete: dos partes que esperan, tres que se pintan (una al borde, una a su nivel, la figura del maestro) y cuatro aprendices en distintos peldaños
      for (const i of [93, 94, 95, 96, 97, 98]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.vittorino = 2; S2.mats.pigmento = 6; S2.alumnos = 92; S2.docentes = 4; S2.ganadoFl = true; S2.vioGracias = true; S2.vioPigmento = true;
      S2.aprendicesFl = [{ n: 'Iacopo', k: 21, p: 3, xp: 0.25 }, { n: 'Zanobi', k: 22, p: 2, xp: 0.5 }, { n: 'Lapo', k: 23, p: 1, xp: 0 }, { n: 'Guido', k: 24, p: 0, xp: 0 }];
      S2.aprSigFl = 24; S2.encSigFl = 12; S2.talleresFl = 7; S2.encargosFl = 11; S2.rotosFl = 1;
      S2.encargoFl = { k: 'sansalvi', n: 12, partes: [
        { k: 'tabla', quien: null, modo: null, t: 0, w: 0, lista: true, por: 23 },
        { k: 'paisaje', quien: 23, modo: 'borde', t: 0.4, dur: 36, w: 0, lista: false, por: null },
        { k: 'ropaje', quien: 22, modo: 'borde', t: 0.2, dur: 45, w: 0, lista: false, por: null },
        { k: 'angel', quien: null, modo: null, t: 0, w: 0, lista: false, por: null },
        { k: 'figura', quien: 'm', modo: 'maestro', t: 0.55, dur: 28.8, w: 0, lista: false, por: null }] };
      S2.vioAprendiz = S2.vioEncargo = S2.vioBorde = S2.vioContrato = S2.vioTaller = true; return S2; },
    kaifeng: () => { const S2 = arranqueChina(); S2.era = 15; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 0; return S2; },   // la llegada a Kaifeng (era15-plan; el mundo 3D todavía no existe: solo el estado)
    examen: () => { const S2 = arranqueChina(); S2.era = 15; S2.eraAprBase = S2.aprTotal; S2.hitosEra = 5;               // China completa: los seis saberes, Zhu Xi recibido, tinta en el horno y la escuela de la prefectura llena: dos candidatos que esperan (uno de aldea), tres que se preparan (de memoria, los asuntos y para entender) y dos listos; el examen, en 40 s
      for (const i of [81, 82, 83, 84, 85, 86]) { S2.tecs[i].fase = 'meseta'; S2.tecs[i].nivel = 3; }
      S2.zhuxi = 2; S2.mats.tinta = 6; S2.alumnos = 74; S2.docentes = 4; S2.ganadoCh = true; S2.vioGracias = true; S2.vioTinta = true;
      S2.candidatosCh = [
        { n: 'Lin Chu', k: 31, o: 'c', t: 0.3, m: null, p: 0 }, { n: 'Gao Ming', k: 32, o: 'a', t: 0.15, m: null, p: 0 },
        { n: 'Wang Shu', k: 28, o: 'c', t: 0.15, m: 'memoria', p: 0.62 }, { n: 'Xu Guang', k: 29, o: 'a', t: 0, m: 'asuntos', p: 0.35 },
        { n: 'Liu Gong', k: 30, o: 'c', t: 0.15, m: 'entender', p: 0.18 }, { n: 'Zhou Bo', k: 26, o: 'c', t: 0.3, m: 'entender', p: 1 },
        { n: 'Chen Mu', k: 27, o: 'a', t: 0, m: 'memoria', p: 1 }
      ];
      S2.candSigCh = 32; S2.examenT = EXAMEN_CADA - 40; S2.examenesCh = 6; S2.preparadosCh = 40; S2.funcionarios = 26; S2.funcCh = { memoria: 10, asuntos: 1, entender: 15 };   // las cifras de una partida al cerrar (balance-epoca15.md)
      S2.maestrosAldea = 5; S2.aldeaCh = { memoria: 2, asuntos: 2, entender: 1 }; S2.aldeaAtiende = 4; S2.gobiernoCh = 0.5;
      S2.vioCandidato = S2.vioMemoria = S2.vioAsuntos = S2.vioEntender = S2.vioExamenCh = S2.vioAldea = S2.vioPalacioCh = S2.vioModelos = true; return S2; },
    /* para juzgar la interfaz: leña baja, un saber formándose, otro juntando polvo, otro nuevo, la Abuela esperando */
    demoui: () => { const S2 = paleo(); S2.fuego = 52; S2.abuela = 1; S2.pre = 180;
      S2.tecs[11].fase = 'formando'; S2.tecs[11].t = BALANCE.tecnologias[11].formDur * 0.45; S2.tecs[12].fase = 'valle'; S2.tecs[13].fase = 'novedad'; S2.tecs[13].nivel = 0; return S2; },
  };
  if (MOMENTOS[qs.get('momento')]) { S = MOMENTOS[qs.get('momento')](); resize(); renderHUD(); }
}
if (MODO_LAB && qs.has('hora')) {
  const dt = +qs.get('hora') - S.tiempoJuego; S.tiempoJuego = +qs.get('hora'); tJuegoVis = +qs.get('hora');
  for (const k of ['caravana', 'barco']) if (S[k] && S[k].t0 != null) S[k].t0 += dt;   // lo que tiene reloj propio se corre con la hora (la caravana sigue detenida, el barco amarrado)
  for (const r of S.revisiones || []) r.t0 += dt;
  if (S.eraT0 != null) S.eraT0 += dt;   // la pista de la consejera cuenta desde la llegada a la época
}
if (MODO_LAB && qs.get('momento') === 'demoui') {       // cada tanto nace una luz, alguien la recoge y sube un «+N»
  const mats = MATERIALES.filter(m => (m.era || 1) === 1 && m.k !== 'grano');
  let i = 0;
  setInterval(() => {
    const m = mats[i++ % mats.length], n = { x: 9 + Math.random() * 3, y: 11 + Math.random() * 2, born: tFrame, mat: m };
    colectibles.push(n);
    setTimeout(() => { if (colectibles.includes(n)) window.recogerColectible(n); }, 2600);
  }, 3200);
}
/* EL MEDIDOR (?perf=1): para probar en un celular o una tableta de verdad (servir.py). Cuadros por segundo del
   último segundo y el peor desde que se abrió (sin los primeros 5 s, que son de carga), el tiempo del cuadro, las
   llamadas de dibujo, los triángulos y lo vivo en la GPU. Se toca para reiniciar el peor. */
if (qs.has('perf')) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:6px;top:42%;z-index:200;font:600 10.5px/1.35 ui-monospace,Menlo,monospace;color:#fff;background:rgba(20,30,40,.72);padding:5px 8px;border-radius:8px;white-space:pre;pointer-events:auto';
  document.body.appendChild(el);
  let n = 0, t0 = performance.now(), peor = Infinity, ms = 0, ult = performance.now();
  const abierto = performance.now();
  el.addEventListener('click', () => { peor = Infinity; });
  const medir = () => {
    const ahora = performance.now(); ms = ms * 0.9 + (ahora - ult) * 0.1; ult = ahora; n++;
    if (ahora - t0 >= 1000) {
      const fps = n * 1000 / (ahora - t0); n = 0; t0 = ahora;
      if (ahora - abierto > 5000) peor = Math.min(peor, fps);
      const i = renderer.info;
      el.textContent = `${fps.toFixed(0)} fps · peor ${peor === Infinity ? '…' : peor.toFixed(0)} · ${ms.toFixed(1)} ms\n` +
        `${i.render.calls} dibujos · ${(i.render.triangles / 1000).toFixed(0)} k triáng.\n` +
        `${i.memory.geometries} geom · ${i.memory.textures} text · ${LIVIANO ? 'liviano' : 'pesado'} · dpr ${renderer.getPixelRatio()}`;
    }
    requestAnimationFrame(medir);
  };
  requestAnimationFrame(medir);
}
window.__juego3d = { renderer, escena, cam, vivo, frontera };
window.__err = null;
const cargando = document.getElementById('cargando'); if (cargando) { cargando.style.opacity = 0; setTimeout(() => cargando.remove(), 500); }
