/* ============================================================
   epocas/epoca20
   La Época 20 (la red y la pandemia, 1995-2020, vista desde Montevideo; en el viaje va entre el MIT y el futuro: la última época
   histórica) sobre el motor 3D. Como las otras: aquí vive lo de ESTA época (quién está dónde, su año, su noche y sus rótulos); el
   cómo lo pone motor3d.js. El mundo vive en src/montevideo/ (valle, piezas y los módulos de la hoja); la geometría que comparte con
   el motor (09s-montevideo) está en montevideo/lugares.js, la única fuente.
   LA COMPOSICIÓN: el tablero A de la hoja juego3d/bocetos/montevideo.html. EL EMBLEMA ESTÁ ENTERO DESDE LA LLEGADA (la regla de
   Luis: el lugar se reconoce en la primera vista): el Palacio Salvo sobre la plaza Independencia en la esquina del fondo, la
   rambla con su muro y su gente, el Río de la Plata con el Cerro y el puerto. El niño con su XO se sienta en el cordón de la escuela
   cuando llega el Plan Ceibal. Lo que crece por etapas son las casas (de nada a celular o a laptop), la antena de la escuela, los saberes y el árbol de los
   remixes.
   EL GESTO SE VE, SIN LETREROS: cada casa con lo que tiene (la antena de wifi y la XO, la lucecita del celular con su ropa tendida,
   la antena de varillas de la tele, el mástil de la radio, nada); su ventana se enciende en azul cuando le llega la lección y se
   apaga despacio cuando no le llega nada (desde el cierre, del todo); al mandar, una lucecita sale de la antena de la escuela hacia
   las casas elegidas y corre por las líneas, casa por casa; la maestra camina con su carpeta hasta la puerta de la que visita, más
   lento si ya visitó muchas; desde el cierre, la escuela a oscuras con la fila de la comida, la emisora con sus ondas hacia la tele
   y la radio, y el repartidor de los cuadernillos.
   LA NOCHE ES LA DE LAS PANTALLAS: las ventanas azules del barrio, el Salvo encendido, los faroles de la rambla, y dos niños en la
   vereda de la escuela buscando la señal. El secreto: las ofrendas a Iemanjá en la playa de la rambla, en verano, desde que cae la
   tarde (la gente de blanco, las velas en la arena, los tambores y, de noche, los barquitos que se van por el agua); de día, el
   monumento de la rambla es la pista. El cierre: de noche, el niño
   del cordón con la pregunta en la barra de búsqueda y el cursor que parpadea, sin respuesta.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../montevideo/valle.js';
import * as PZ from '../montevideo/piezas.js';
import * as L from '../montevideo/lugares.js';
import * as PL from '../montevideo/playa.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';

const SABER_DE = { ciber: 135, escuela: 136, biblio: 137, wifi: 138, estudio: 139, vuelta: 140 };
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
const etapa = i => tiene(i) ? Math.max(1, Math.min(3, niv(i))) : 0;
const NVIS = 4;
const clamp01 = v => Math.max(0, Math.min(1, v));
const tReal = () => performance.now() / 1000;
const meseta = i => fase(i) === 'meseta';
/* lo que pregunta el motor, con tolerancia (el motor de la época puede no tener todavía alguna función) */
const f = (nombre, defecto, ...args) => { const g = globalThis[nombre]; if (typeof g !== 'function') return defecto; try { return g(...args); } catch (e) { return defecto; } };
/* el rambla: el centro de su vereda, a lo largo de x (fondo) y de z (izquierda); en la de la izquierda se rodea el monumento */
const fR = t => 2.55 + 0.3 * Math.pow((t - 10) / 8, 2) + 0.36;
const fRz = t => fR(t) + 0.13 * Math.exp(-(((t - L.MONUMENTO.y) / 0.4) ** 2));

export default {
  era: 20,
  nombre: 'Montevideo',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, tocP } = mo;
    const persona = (op, extra = {}) => { const p = mo.persona(PZ.opcionesJuegoMvd(op), { pose: 'quieto', ...extra }); PZ.decorar(K, p, op); return p; };
    const oficio = (i, fn) => conActores(meseta(i), fn);
    L.verificarEspejo();

    /* ---------- lo que va a ocupar cada pieza y lo fijo: el valle no pone árboles ahí ---------- */
    const R = V.RESERVAS; R.length = 0;
    const rect = (x0, z0, x1, z1, m = 0.15) => ({ x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m });
    for (const c of Object.values(PZ.CUERPOS)) R.push(rect(...c.caja));
    R.push(rect(L.SALVO_CAJA.x0, L.SALVO_CAJA.z0, L.SALVO_CAJA.x1, L.SALVO_CAJA.z1, 0.1), rect(L.PLAZA_CAJA.x0, L.PLAZA_CAJA.z0, L.PLAZA_CAJA.x1, L.PLAZA_CAJA.z1, 0));
    for (const c of L.BARRIO.casas) { const p = L.casaXY(c.id); R.push(rect(p.x - 0.5, p.y - 0.45, p.x + 0.5, p.y + 0.75, 0.05)); }
    R.push({ x: L.CASA_ORILLA.x, z: L.CASA_ORILLA.y, r: 0.8 }, { x: L.MONUMENTO.x, z: L.MONUMENTO.y, r: 0.3 }, { x: L.EMISORA.x, z: L.EMISORA.y, r: 0.5 }, { x: L.HERENCIA.x, z: L.HERENCIA.y, r: 0.4 }, { x: L.ESPERA_RESNICK.x, z: L.ESPERA_RESNICK.y, r: 0.4 },
      { x: L.MAESTRA.x, z: L.MAESTRA.y, r: 0.45 }, { x: L.BRECHNER.x, z: L.BRECHNER.y, r: 0.35 }, { x: L.NINO.x, z: L.NINO.y, r: 0.35 });

    /* ---------- el valle: el pasto y las veredas, la rambla con el río, el Cerro y el puerto; la ciudad; el año del sur ---------- */
    const valle = V.crearValle(K, vivos, { libre: (x, z, m = 0) => !V.reservado(x, z, m) });
    fundir(K, valle.quieto);
    raiz.add(valle.quieto);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);

    /* ---------- EL HÉROE, entero desde la llegada: el Palacio Salvo con la plaza Independencia ---------- */
    const heroe = PZ.salvoJuego(K); raiz.add(heroe);

    /* ---------- EL BARRIO VIVO (las doce casas, las líneas, el envío) y lo demás vivo ---------- */
    const barrio = PZ.barrioVivo(K); raiz.add(barrio);
    const casaOrilla = PZ.casaOrilla(K); raiz.add(casaOrilla);
    const ofrendas = PL.ofrendasIemanja(K); dyn.add(ofrendas);
    const herencia = PZ.herenciaRemix(K); herencia.visible = false; dyn.add(herencia);
    const xoNino = PZ.xoSuelta(K, 1.5), xoCierre = PZ.cierreXO(K); dyn.add(xoNino, xoCierre); xoCierre.visible = false;
    const xosNoche = [PZ.xoSuelta(K, 1.3), PZ.xoSuelta(K, 1.3)]; xosNoche.forEach(x => dyn.add(x));

    /* ---------- la gente con nombre, el niño del cordón, los niños de la noche, la rambla, los paseantes ---------- */
    const brechner = persona(PZ.BRECHNER);
    const ines = persona({ ...PZ.INES, tapabocas: true });
    const maestra = persona({ tipo: 'maestra', semilla: 5, lleva: 'carpeta' });
    const resnick = persona(PZ.RESNICK);
    const nino = persona({ tipo: 'nino', semilla: 1 });
    const ninosNoche = [persona({ tipo: 'ninaCasa', semilla: 7 }), persona({ tipo: 'nina', semilla: 2 })];
    const caminantes = [persona({ tipo: 'madre', semilla: 21, lleva: 'mate' }), persona({ tipo: 'abuelo', semilla: 22 }), persona({ tipo: 'padre', semilla: 23 }), persona({ tipo: 'ninaCasa', semilla: 24 }), persona({ tipo: 'vecino', semilla: 25, tapabocas: true })];
    const TIPOS = ['madre', 'nino', 'vecino', 'nina', 'abuela', 'ninoCasa'];
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoMvd({ tipo: TIPOS[i % TIPOS.length], semilla: 40 + i }), inicio: i => ({ x: 9.5 + i * 1.3, z: 9.25 }), semilla: 2007 });

    /* ---------- por dónde se camina ---------- */
    let claveObst = '';
    const enCasaB = (x, z) => L.BARRIO.casas.some(c => { const p = L.casaXY(c.id); return Math.abs(x - p.x) < 0.5 && z > p.y - 0.45 && z < p.y + 0.45; }) || (Math.abs(x - L.BARRIO.x) < 1.2 && Math.abs(z - L.BARRIO.y) < 0.55);
    function rehacerPaso() {
      mo.rehacerCaminos({ circulos: valle.puestos || [], bloquea: (x, z) => !V.pisable(x, z) || enCasaB(x, z) || Math.hypot(x - L.CASA_ORILLA.x, z - L.CASA_ORILLA.y) < 0.5 || Math.hypot(x - L.MONUMENTO.x, z - L.MONUMENTO.y) < 0.22 });
      paseo.rehacer();
    }

    /* ---------- el envío: cuándo llegó (en segundos reales) y las visitas del día (el cansancio de la maestra) ---------- */
    let envioT = null, envioK = null, visitas = [];
    function edadEnvio(Rc) {
      if (!Rc) { envioK = null; return 99; }
      const k = Rc.t + '|' + (Rc.op && (Rc.op.id || (Rc.op.ids || []).join('')));
      if (k !== envioK) { envioK = k; envioT = tReal(); if (Rc.op && Rc.op.tipo === 'visita') visitas.push(envioT); }
      return tReal() - envioT;
    }

    /* ---------- LA MAESTRA QUE VISITA: de la puerta de la escuela a la puerta de la casa, espera y vuelve; más lenta si ya visitó
       muchas hoy (sin aviso ni barra: es su paso) ---------- */
    const largo = pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };
    const enRuta = (pts, s) => { for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (s <= d || i === pts.length - 1) { const u = d ? Math.min(1, s / d) : 1; return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, z: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u, dir: { x: pts[i][0], y: pts[i][1] } }; } s -= d; } const q = pts[pts.length - 1]; return { x: q[0], z: q[1], dir: null }; };
    function visitaEn(id, edad, cans) {
      const ida = L.rutaMaestra(id), vel = 0.55 * (1 - 0.45 * cans), L1 = largo(ida), ESPERA = 5;
      const vuelta = [...ida].reverse().concat([[L.MAESTRA.x, L.MAESTRA.y]]), L2 = largo(vuelta);
      const s = edad * vel;
      if (s < L1) { const q = enRuta(ida, s); return { ...q, pose: cans > 0.35 ? 'andarCansada' : 'andar' }; }
      if (edad < L1 / vel + ESPERA) { const q = ida[ida.length - 1], pu = barrio.userData.puerta(id); return { x: q[0], z: q[1], dir: { x: pu[0], y: pu[2] }, pose: cans > 0.5 ? 'cansada' : 'quieto' }; }
      const s2 = s - L1 - ESPERA * vel; if (s2 < L2) { const q = enRuta(vuelta, s2); return { ...q, pose: cans > 0.35 ? 'andarCansada' : 'andar' }; }
      return null;
    }

    /* ---------- EL SECRETO: las ofrendas a Iemanjá en la playa de la rambla; en verano, desde que cae la tarde (y de noche, los
       barquitos); después de hallado sigue apareciendo, para volver a leer la tarjeta ---------- */
    let hallAntes = null;
    function secreto(t, luz) {
      const ve = S.era === 20 && f('secretoIemanjaMvd', false);
      const hallado = f('secretoHallado', false, 'iemanja');
      if (hallAntes === false && hallado) ofrendas.userData.destello(t);
      hallAntes = hallado;
      ofrendas.userData.actualizar(t, ve, hallado, clamp01((0.34 - luz) / 0.12));
      if (!ve) return;
      f('secretoALaVista', null, 'iemanja');
      const q = ofrendas.userData.toque;
      tocable(q.x, q.z, { k: 'secreto', id: 'iemanja', x: q.x, y: q.z }, { rx: 70, ry: 40, dy: 6, gana: true });   // gana: la escena de la playa es grande y el toque no puede irse a la ficha de al lado
      tocar(L.muroIzq(L.PLAYA.zc) - 1.1, L.PLAYA.zc, 'iemanjaMvd', { rx: 80, ry: 44, dy: 10 });   // la playa entera: la ficha de la escena (el altar, que es la acción, gana)
    }

    /* ---------- cada cuadro ---------- */
    const tocar = (x, z, k, o) => tocable(x, z, { k }, o);
    const pon = (p, x, z, mira, pose, t, dt, e = null) => { ubicar(p, x, z, mira, 0); p.e.pose = pose; if (e) Object.assign(p.e, e); animar(p, t, dt); };
    const LB = (lx, lz) => [L.BARRIO.x + lx, L.BARRIO.y + lz];
    function sincronizar(t, dt) {
      const e20 = S.era === 20, luz = luzDia(), deNoche = luz < 0.42;
      const est = mo.estacionHoy();
      valle.año(est);
      valle.noche(clamp01((0.6 - luz) / 0.35));
      heroe.userData.noche(deNoche);
      const red = e20 && f('redMvdAbierta', meseta(136));
      const cierre = e20 && f('cierreMvd', meseta(139));
      const vueltaS = e20 && f('reabiertaMvd', meseta(140));   // la escuela se reabre al aprender la vuelta, no al crearla
      const cerrada = cierre && !vueltaS;
      const ganado = e20 && !!S.ganadoMvd;

      // --- las ranuras de los saberes (la escuela cerrada es otra pieza) ---
      for (const [id, i] of Object.entries(SABER_DE)) {
        const extra = id === 'escuela' && cerrada ? '|cerrada' : '';
        ranura(id, (tiene(i) ? llave(i) : 's') + '|' + etapa(i) + extra, () => oficio(i, () => PIEZA(i).crear(K, etapa(i), { cerrada: id === 'escuela' && cerrada })));
      }
      const clave = mo.claveRanuras();
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- EL GESTO: las casas, sus ventanas, las líneas y el envío ---
      const C = e20 ? S.casasMvd : null, Rc = e20 ? S.recorridoMvd : null, edad = edadEnvio(Rc);
      const conexion = id => e20 ? f('conexionMvd', L.BARRIO.conexion.llegada[id], id) || L.BARRIO.conexion.llegada[id] : L.BARRIO.conexion.llegada[id];
      const lineas = e20 ? f('lineasMvd', null) || L.BARRIO.lineas.filter(l => !l.desde || meseta(l.desde)) : L.BARRIO.lineas.filter(l => !l.desde);
      const ventana = id => {
        const k = C && C[id], con = conexion(id);
        let p;
        if (!red || !k) p = con === 'tele' || con === 'radio' ? 0.55 : con === 'nada' ? 0.92 : 0.6;   // antes de la red: la tele encendida, nada más
        else if (k.apagada) p = 1;
        else p = 0.86 - 0.82 * clamp01((k.luz || 0) / 0.7);
        return deNoche && p < 0.97 ? Math.max(0, p - 0.12) : p;
      };
      barrio.userData.actualizar({ conexion, ventana, lineas, recorrido: red ? Rc : null, edad, cierre, papel: cerrada && (S.papelesMvd || 0) > 0 && !deNoche, etapa: Math.max(1, etapa(136)), dia: clamp01((luz - 0.4) / 0.25) }, t, dt);

      // --- la herencia, Resnick y la gente con nombre ---
      const rs = e20 ? (S.resnick || 0) : 0;
      herencia.visible = rs >= 2;
      if (herencia.visible) herencia.traverse(o => o.userData.animar && o.userData.animar(t));
      if (ver(resnick, rs >= 1 && !deNoche)) {
        const sitio = rs >= 2 ? L.LUGAR_RESNICK : L.ESPERA_RESNICK;
        pon(resnick, sitio.x, sitio.y, rs >= 2 ? { x: L.HERENCIA.x, y: L.HERENCIA.y } : { x: sitio.x - 1, y: sitio.y }, rs >= 2 ? 'narrar' : 'quieto', t, dt);
        tocP(sitio.x, sitio.y, { k: 'pensador', id: 'resnick' }, resnick);
      }
      // Brechner: hasta el cierre de las escuelas, en la vereda de la escuela (de noche, a su casa)
      if (ver(brechner, e20 && !cierre && !deNoche)) { pon(brechner, L.BRECHNER.x, L.BRECHNER.y, { x: L.BARRIO.x, y: L.BARRIO.y }, 'quieto', t, dt); tocP(L.BRECHNER.x, L.BRECHNER.y, { k: 'brechnerMvd' }, brechner); }
      // la maestra: la que visita (antes del cierre, solo mientras visita) e Inés (desde el cierre, siempre; con tapabocas)
      const ahora = tReal(); visitas = visitas.filter(v => ahora - v < 150);
      const cans = clamp01(visitas.length / 4 + (luz < 0.5 ? 0.2 : 0));
      const vis = red && Rc && Rc.op && Rc.op.tipo === 'visita' ? visitaEn(Rc.op.id, edad, cans) : null;
      const quien = cierre ? ines : maestra, otra = cierre ? maestra : ines;
      ver(otra, false);
      if (vis) { if (ver(quien, true)) pon(quien, vis.x, vis.z, vis.dir, vis.pose, t, dt); }
      else if (ver(quien, cierre && !ganado)) pon(quien, L.MAESTRA.x, L.MAESTRA.y, { x: L.MAESTRA.x + 1, y: L.MAESTRA.y - 1.5 }, cans > 0.5 ? 'cansada' : 'quieto', t, dt);
      if (cierre && ines.obj.visible) tocP(ines.obj.position.x, ines.obj.position.z, { k: 'inesMvd' }, ines);

      // --- el niño del cordón con su XO: llega con el Plan Ceibal (trío del 2026-12-01; antes, desde 1995 como licencia); el cierre: de
      //     noche, la pregunta ---
      const r0 = 0.3, nx = L.NINO.x, nz = L.NINO.y, conXO = e20 && (tiene(136) || ganado);
      ver(nino, conXO); xoNino.visible = false; xoCierre.visible = false;
      if (conXO) {
        // el cierre se ve por encima del hombro: el niño de espaldas a la cámara, la pantalla de cara (la pregunta se lee)
        const fin = ganado && deNoche, lp = fin ? xoCierre : xoNino, r = fin ? Math.atan2(-1, -1) : r0;
        ubicar(nino, nx, nz, { x: nx + Math.sin(r), y: nz + Math.cos(r) }, 0); nino.e.pose = 'sentado'; nino.e.asiento = 0.06; animar(nino, t, dt);
        lp.visible = true; lp.position.set(nx + Math.sin(r) * (fin ? 0.2 : 0.12), 0.15, nz + Math.cos(r) * (fin ? 0.2 : 0.12)); lp.rotation.y = r + Math.PI;
        if (fin) xoCierre.userData.cursor.userData.animar(t);
        tocar(L.CIERRE.x, L.CIERRE.y, 'ninoMvd', { rx: 18, ry: 16, dy: 14 });
      }
      // los niños de la noche, en la vereda de la escuela, buscando la señal (con la antena de Ceibal)
      const conSenal = e20 && deNoche && etapa(136) >= 2;
      [[1.2, 0.98, 0.2], [1.5, 1.02, -0.25]].forEach(([lx, lz, r], j) => {
        const p = ninosNoche[j], x2 = xosNoche[j], [x, z] = LB(lx, lz);
        if (ver(p, conSenal && !(j === 1 && ganado))) { ubicar(p, x, z, { x: x + Math.sin(r), y: z + Math.cos(r) }, 0); p.e.pose = 'sentado'; p.e.asiento = 0.06; animar(p, t, dt); x2.visible = true; x2.position.set(x + Math.sin(r) * 0.12, 0.15, z + Math.cos(r) * 0.12); x2.rotation.y = r + Math.PI; }
        else x2.visible = false;
      });
      // la rambla con su gente (en 2020, casi vacía: uno solo, con tapabocas)
      const nRambla = !e20 ? 0 : cerrada ? 1 : deNoche ? 2 : 4;
      caminantes.forEach((p, j) => {
        const activo = cerrada ? j === 4 : j < nRambla;
        if (!ver(p, activo)) return;
        const largoR = 13, vel = 0.32 + j * 0.03, u = ((t * vel + j * 4.1) % (2 * largoR)), ida = u < largoR, s = 4.2 + (ida ? u : 2 * largoR - u);
        const enX = j % 2 === 0, x = enX ? s : fRz(s), z = enX ? fR(s) : s, x2 = enX ? s + (ida ? 1 : -1) : fRz(s + (ida ? 0.3 : -0.3)), z2 = enX ? fR(s) : s + (ida ? 0.3 : -0.3);
        pon(p, x, z, { x: x2, y: z2 }, 'andar', t, dt);
      });

      const vis2 = !e20 ? 0 : cerrada ? 1 : Math.min(NVIS, (deNoche ? 1 : 2) + Math.floor((S.alumnos || 0) / 50));
      paseo.paso(t, dt, vis2, null, a => ({ k: 'alumno', i: a.i + 3 }));

      // --- el secreto ---
      secreto(t, luz);

      // --- los tocables: el mundo ---
      tocar(L.SALVO.x, L.SALVO.y + 0.6, 'salvoMvd', { rx: 70, ry: 40, dy: 110 });
      tocar(13.0, 2.95, 'ramblaMvd', { rx: 60, ry: 14, dy: 8 });
      tocar(L.MONUMENTO.x, L.MONUMENTO.y, 'monumentoIemanjaMvd', { rx: 14, ry: 12, dy: 30 });   // el monumento de la rambla: la pista de día
      tocar(L.ESCUELA.x, L.ESCUELA.y, 'escuelaMvd', { rx: 52, ry: 26, dy: 40 });
      tocar(L.CASAS.x, L.CASAS.y, 'casasMvd2', { rx: 30, ry: 16, dy: 20 });
      if (cierre) tocar(L.BARRIO.x + 0.85, L.BARRIO.y - 0.1, 'plataformaMvd', { rx: 14, ry: 14, dy: 100 });
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);
      for (const r of Object.values(ranuras)) if (r.P && r.P.placas) for (const q of r.P.placas) tocar(q.x, q.y, q.k, { rx: 14, ry: 12, dy: 18 });   // las láminas de los visitantes

      mo.luces(t);
      vivos.forEach(fn => fn(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y el globo de Resnick: el pase 2D ---------- */
    function superponer(t) {
      for (const [id, i] of Object.entries(SABER_DE)) { if (!tiene(i)) continue; const a = PZ.ANCLAS[id], p = P(a.x, a.y, a.alto * 46); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 20) return;
      if ((S.resnick || 0) === 1 && typeof VISITAS !== 'undefined' && VISITAS.resnick) drawGlobo(L.ESPERA_RESNICK.x, L.ESPERA_RESNICK.y, t);
    }

    /* ---------- los rótulos de acción: la escuela (hay algo para mandar) y recibir a Resnick ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e20 = S.era === 20, red = e20 && f('redMvdAbierta', false), envio = red && S.envioMvd;
      const sola = red && !envio && !!S.autoModoMvd && !S.ganadoMvd;   // la red corre sola: la escuela también se toca para volver a elegir
      ancla('red', !!envio || sola, L.ESCUELA.x, L.ESCUELA.y, 80, envio ? `la escuela · mandar ${envio.n || 'algo'}` : sola ? 'la escuela · volver a elegir' : '', 'accion', () => f('abrirRedMvd', null));
      const est = e20 ? (S.resnick || 0) : 0;
      ancla('recibir', est === 1 && typeof VISITAS !== 'undefined' && VISITAS.resnick && S.apr >= (VISITAS.resnick.costo || 0), L.ESPERA_RESNICK.x + 0.3, L.ESPERA_RESNICK.y, 60, 'recibir a Mitchel Resnick', 'accion', () => tocarEn(L.ESPERA_RESNICK.x, L.ESPERA_RESNICK.y));
    }

    /* las caras de la consejería (la firma llega en minúsculas): Brechner hasta el cierre, Inés desde el cierre, y Resnick */
    const caras = { 'brechner': { ...PZ.opcionesJuegoMvd(PZ.BRECHNER) }, 'inés': { ...PZ.opcionesJuegoMvd(PZ.INES) }, 'resnick': { ...PZ.opcionesJuegoMvd(PZ.RESNICK) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__mvd = {
      casas: () => barrio.userData.casas.map(h => ({ id: h.userData.id, con: h.userData.con, p: +h.userData.pv.toFixed(2) })),
      brillos: () => barrio.userData.brillos.map((b, k) => ({ id: barrio.userData.casas[k].userData.id, op: +b.material.opacity.toFixed(2) })).filter((b, k) => barrio.userData.brillos[k].visible),   // el brillo de día de la ventana que recibe
      maestra: () => { const m = (S.era === 20 && f('cierreMvd', false)) ? ines : maestra; return { visible: m.obj.visible, x: m.obj.position.x, z: m.obj.position.z, pose: m.e.pose }; },
      resnick: () => ({ estado: S.resnick, visible: resnick.obj.visible, x: resnick.obj.position.x, z: resnick.obj.position.z }),
      secreto: () => { const q = ofrendas.userData.toque, p = P(q.x, q.z, 6); return { visible: f('secretoIemanjaMvd', false), x: q.x, z: q.z, pantalla: [Math.round(p.x), Math.round(p.y)] }; },
      piezas: () => Object.entries(ranuras).map(([k, r]) => [k, r.clave]),
    };
    return { quieto: valle.quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo };
  },
};
