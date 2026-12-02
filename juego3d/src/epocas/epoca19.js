/* ============================================================
   epocas/epoca19
   La Época 19 (la computadora en el aula, 1967-1993, vista desde el MIT, en Cambridge, a orillas del Charles; en el viaje va entre
   Angicos y el futuro) sobre el motor 3D. Como las otras: aquí vive lo de ESTA época (quién está dónde, su año, su noche y sus
   rótulos); el cómo lo pone motor3d.js. El mundo vive en src/mit/ (valle, piezas, maquetas y los módulos de la hoja); la geometría
   que comparte con el motor (09r-mit) está en mit/lugares.js, la única fuente.
   LA COMPOSICIÓN: el tablero B de la hoja juego3d/bocetos/mit.html: el Charles por el borde del frente con Memorial Drive y sus
   veleros, el Gran Domo mirándolo sobre el patio Killian, la avenida Massachusetts detrás y el campus que sube; a la derecha del
   domo, la sala de computación, la escuela Hennigan y, en el césped, el gesto.
   EL GESTO SE VE, SIN LETREROS (lo hacen los vivos de piezas.js): cada puesto en su estado (el niño con su cartón, la tortuga que
   dibuja de verdad, el tramo naranja del error con el niño agachado mirándolo, el dibujo colgado, verde si usó un procedimiento);
   la fila de los tres que vienen con sus fichas; la paleta, donde la ficha nueva entra grande; la pared de los dibujos. Desde la
   llegada, en el patio Killian, la tortuga de piso dibuja en la gran hoja con su cable al teletipo y dos niños mirándola (la
   imagen de Logo que todos conocen); al cerrar la época, en ese mismo patio, la tortuga sale de la sala (cierreVivo).
   LA NOCHE ES LA DE UN LABORATORIO: el domo y el edificio 20 con las ventanas encendidas, y la sala sigue trabajando. El secreto:
   el Golem de Wiener en una ventana del edificio 20, una noche de invierno: la figurita de barro con אמת en la frente y el libro;
   lo delata un brillo ámbar y lento.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../mit/valle.js';
import * as PZ from '../mit/piezas.js';
import * as L from '../mit/lugares.js';
import { papelDibujo, tortugaPiso, teletipo, cable, segmento } from '../mit/comun.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';

const SABER_DE = { bbn: 129, sala: 130, logo: 131, parejas: 132, hennigan: 133, medialab: 134 };
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
/* la etapa que se arma de cada saber: 0 sin crear (el edificio de antes, sin el saber); creado, su nivel (al menos 1) */
const etapa = i => tiene(i) ? Math.max(1, Math.min(3, niv(i))) : 0;
const NVIS = 4;
const clamp01 = v => Math.max(0, Math.min(1, v));
const tReal = () => performance.now() / 1000;
const alturaDe = (x, z) => V.alturaDe(x, z);

/* LA TORTUGA DEL PATIO (la de la llegada, la de tablero.js): la gran hoja en el patio Killian con la casa que dibuja, la tortuga de
   piso con su cable al teletipo y su lápiz; con la tortuga inalámbrica (BBN en su etapa 2), sin cable. Va en el marco del domo
   (como en la hoja): el papel en (0,55; 2,05) del pie del pórtico */
function tortugaPatio(K) {
  const s = new THREE.Group(); s.position.set(L.DOMO.x, 0, L.DOMO.y); s.userData.vivo = true; s.name = 'tortuga-patio';
  const P = [L.PATIO_TORTUGA.x - L.DOMO.x, L.PATIO_TORTUGA.y - L.DOMO.y], w = 2.1, d = 1.55;
  const papel = papelDibujo(K, 'casa', { w, d, avance: 0.6, grueso: 0.045 }); papel.position.set(P[0], 0.004, P[1]); papel.traverse(o => { o.userData.vivo = true; }); s.add(papel);
  const piso = tortugaPiso(K, { r: 0.21, variante: 'amarilla' }), inal = tortugaPiso(K, { r: 0.21, variante: 'transparente' }); s.add(piso, inal); inal.visible = false;
  const tt = teletipo(K); tt.position.set(-1.7, 0, 1.55); tt.rotation.y = 0.5; s.add(tt);
  const c0 = [-1.62, 0.36, 1.6], A0 = [P[0] - w / 2 - 0.1, 0.012, P[1] - 0.2];
  const cab = new THREE.Group(); cab.add(cable(K, [c0, [-1.5, 0.15, 1.75], [-1.2, 0.012, 1.9], [(c0[0] + A0[0]) / 2, 0.012, 1.95], A0], { r: 0.012 }));
  const s1 = segmento(K, { r: 0.012 }), s2 = segmento(K, { r: 0.012 }); cab.add(s1, s2); s.add(cab);
  const punta = f => { papel.userData.avance(f); const [px, pz, r] = papel.userData.punto(f); return [P[0] + px - Math.sin(r) * 0.02, P[1] + pz - Math.cos(r) * 0.02, r]; };
  s.userData.papel = { x: L.PATIO_TORTUGA.x, z: L.PATIO_TORTUGA.y, w, d };
  s.userData.actualizar = (t, { inalambrica = false } = {}) => {
    const [x, z, r] = punta(0.55 + 0.4 * ((t / 24 + 0.4) % 1)), tort = inalambrica ? inal : piso;
    piso.visible = !inalambrica; inal.visible = inalambrica; cab.visible = tt.visible = !inalambrica;
    tort.position.set(x, 0.008, z); tort.rotation.y = r;
    if (cab.visible) { const cn = [x, tort.userData.conector[1] + 0.008, z], B = [(A0[0] + x) / 2, 0.26, (A0[2] + z) / 2]; s1.set(A0, B); s2.set(B, cn); }
    s.userData.punta = { x: L.DOMO.x + x, z: L.DOMO.y + z };
  };
  s.userData.actualizar(0);
  return s;
}

export default {
  era: 19,
  nombre: 'El MIT',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, tocP } = mo;
    const persona = (op, extra = {}) => { const p = mo.persona(PZ.opcionesJuegoMit(op), { pose: 'quieto', ...extra }); PZ.decorar(K, p, op); return p; };
    mo.alturaLuces = (x, z) => Math.max(0, alturaDe(x, z));
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    L.verificarEspejo();

    /* ---------- lo que va a ocupar cada pieza (su etapa 3) y lo fijo: el valle no pone árboles ahí ---------- */
    const R = V.RESERVAS; R.length = 0;
    const rect = (x0, z0, x1, z1, m = 0.15) => ({ x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m });
    for (const c of Object.values(PZ.CUERPOS)) R.push(rect(...c.caja));
    const C = L.DOMO_CONJUNTO; R.push(rect(C.x0, C.y0, C.x1, C.y1, 0.1));
    for (const p of L.PUESTOS) R.push({ x: p.x, z: p.y + 0.2, r: 1.25 });
    R.push(rect(L.FILA.x - 0.4, L.FILA.y - 0.3, L.FILA.x + 2.6, L.FILA.y + 0.8), { x: L.PALETA.x, z: L.PALETA.y, r: 1.1 }, { x: PZ.LUGAR.pared.x, z: PZ.LUGAR.pared.y, r: 1.1 },
      { x: L.SECRETO.x, z: L.SECRETO.y, r: 1.6 }, { x: L.MATERIAL.x, z: L.MATERIAL.y, r: 0.5 }, { x: L.HERENCIA.x, z: L.HERENCIA.y, r: 0.5 }, { x: L.BUS.x, z: L.BUS.y, r: 0.7 }, { x: PZ.LUGAR.serTortuga.x, z: PZ.LUGAR.serTortuga.y, r: 1.0 });

    /* ---------- el valle: el césped, el Charles con sus veleros, las calles, Boston en la otra orilla; el año de Nueva Inglaterra ---------- */
    const valle = V.crearValle(K, vivos, { libre: (x, z, m = 0) => !V.reservado(x, z, m) });
    fundir(K, valle.quieto);
    raiz.add(valle.quieto);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);

    /* ---------- EL HÉROE y lo fijo: el Gran Domo con el patio Killian, el edificio 20, el autobús, los disquetes y el libro de
       Vygotsky. No se funde: el domo y el edificio 20 guardan su versión de noche (las ventanas encendidas) ---------- */
    const fijos = PZ.fijos(K); raiz.add(fijos);

    /* ---------- LOS VIVOS: los puestos, la fila, la paleta, la pared; Papert, ser la tortuga, la maestra de Costa Rica, el cierre;
       la tortuga del patio; el secreto ---------- */
    const puestos = PZ.puestosVivos(K); raiz.add(puestos);
    const fila = PZ.filaViva(K); raiz.add(fila);
    const paleta = PZ.paletaViva(K); raiz.add(paleta);
    const pared = PZ.paredDibujos(K); raiz.add(pared);
    const papert = PZ.papertVivo(K); raiz.add(papert); const papertP = papert.children[0];
    const serT = PZ.serTortugaVivo(K); raiz.add(serT);
    const maestraCR = PZ.maestraCRVivo(K); raiz.add(maestraCR); const maestraP = maestraCR.children[0];
    const cierreV = PZ.cierreVivo(K); raiz.add(cierreV);
    const patio = tortugaPatio(K); raiz.add(patio);
    const golem = PZ.golemSecreto(K); const MQ = PZ.MAQUETAS.secreto;
    golem.position.set(MQ.x, 0, MQ.z); golem.rotation.y = MQ.ry; dyn.add(golem);

    /* ---------- la gente: Cynthia Solomon, los dos niños de la tortuga del patio, los estudiantes que pasan ---------- */
    const solomon = persona(PZ.SOLOMON);
    const ninosPatio = [persona(PZ.nina70(4)), persona(PZ.nino70(7))];
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoMit(i % 2 ? PZ.estudianta(40 + i) : PZ.estudiante(40 + i)), inicio: i => ({ x: 11.35, z: 6.4 + i * 1.8 }), semilla: 1967 });

    /* ---------- por dónde se camina ---------- */
    let claveObst = '';
    const enRect = (x, z) => R.some(r => r.x0 !== undefined && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
    function rehacerPaso() {
      mo.rehacerCaminos({ circulos: valle.puestos || [], bloquea: (x, z) => !V.pisable(x, z) || L.enDomoConjunto(x, z, 0.05) || (enRect(x, z) && !V.enCalle(x, z) && !V.enVereda(x, z)) });
      paseo.rehacer();
    }

    /* ---------- EL SECRETO: el Golem en una ventana del edificio 20, una noche de invierno. Lo delata un brillo ámbar; hallado, sigue
       a la vista esas noches (sin el brillo de las letras) para releer la tarjeta ---------- */
    let hallAntes = null;
    function secreto(t) {
      const ve = typeof secretoGolemMit === 'function' && secretoGolemMit();
      const hallado = typeof secretoHallado === 'function' && secretoHallado('golem');
      if (hallAntes === false && hallado) golem.userData.destello(t);
      hallAntes = hallado;
      golem.userData.actualizar(t, ve, hallado);
      if (!ve) return;
      if (typeof secretoALaVista === 'function') secretoALaVista('golem');
      const q = golem.userData.toque, w = new THREE.Vector3(q.x, q.y, q.z); golem.updateMatrixWorld(); golem.localToWorld(w);
      tocable(w.x, w.z, { k: 'secreto', id: 'golem', x: w.x, y: w.z }, { rx: 26, ry: 22, dy: w.y * 39 });
    }

    /* ---------- el cierre: la tortuga sale de la sala (una vez, en segundos reales) ---------- */
    let cierre = { t0: null, antes: null }, filaRota = false, nieveV = -1;

    /* ---------- cada cuadro ---------- */
    const tocar = (x, z, k, o) => tocable(x, z, { k }, o);
    const pon = (p, x, z, mira, pose, t, dt) => { ubicar(p, x, z, mira, Math.max(0, alturaDe(x, z))); p.e.pose = pose; animar(p, t, dt); };
    function sincronizar(t, dt) {
      const e19 = S.era === 19, luz = luzDia(), deNoche = luz < 0.42;
      const est = mo.estacionHoy();
      valle.año(est);
      valle.noche(clamp01((0.6 - luz) / 0.35));
      fijos.userData.noche(deNoche);   // el laboratorio trabaja de noche: las ventanas encendidas
      const k = clamp01(est.k || 0), nv = est.i === 3 ? 1 - k : est.i === 2 ? k : 0;   // la nieve en los techos: cae al final del otoño y se derrite al final del invierno
      const nvR = Math.round(nv * 20) / 20; if (nvR !== nieveV) { nieveV = nvR; PZ.nieve(nvR); }

      // --- las ranuras de los saberes ---
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, (tiene(i) ? llave(i) : 's') + '|' + etapa(i), () => oficio(i, () => PIEZA(i).crear(K, etapa(i))));
      const clave = mo.claveRanuras();
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- el gesto: los puestos, la fila, la paleta, la pared ---
      const abierta = e19 && typeof tortugaMitAbierta === 'function' && tortugaMitAbierta();
      const etapaT = !e19 ? 'piso' : etapa(130) >= 2 ? 'pantalla' : etapa(129) >= 2 ? 'inalambrica' : 'piso';
      puestos.actualizar(abierta ? (S.puestosMit || []) : [], t, { etapa: etapaT });
      fila.visible = abierta;
      if (abierta) { try { fila.actualizar(S.filaMit || [], t); } catch (e) { fila.visible = false; if (!filaRota) { filaRota = true; console.warn('mit: la fila no se pudo dibujar', e); } } }
      paleta.visible = e19 && tiene(130); paleta.actualizar(e19 ? (S.procsMit || []) : [], t);
      pared.visible = e19 && (S.hechosMit || []).length > 0; if (pared.visible) pared.actualizar(S.hechosMit || []);

      // --- el cierre y la tortuga del patio (desde la llegada hasta que la tortuga sale de la sala) ---
      const ganado = e19 && !!S.ganadoMit;
      if (cierre.antes === false && ganado && nacimientosVivos) cierre.t0 = tReal();
      cierre.antes = ganado;
      cierreV.actualizar(ganado ? 1 : 0, t);
      patio.visible = e19 && !abierta;   // la tortuga de la llegada: desde el primer segundo hasta que existen los puestos
      if (patio.visible) patio.userData.actualizar(t, { inalambrica: etapaT !== 'piso' });
      const PP = patio.userData.punta || { x: L.PATIO_TORTUGA.x, z: L.PATIO_TORTUGA.y };
      [[1.3, -0.1, 'agachado'], [-0.95, 1.0, 'senal']].forEach(([dx, dz, pose], j) => {
        const p = ninosPatio[j], x = L.PATIO_TORTUGA.x + dx, z = L.PATIO_TORTUGA.y + dz;
        if (ver(p, patio.visible && !deNoche)) pon(p, x, z, { x: PP.x, y: PP.z }, pose, t, dt);
      });

      // --- Papert: espera al final del puente de Harvard y camina a los puestos; ser la tortuga; la maestra de Costa Rica ---
      const pe = e19 ? (S.papert || 0) : 0;
      papert.actualizar(pe, t);
      if (pe >= 1 && papertP.visible) tocP(papertP.position.x, papertP.position.z, { k: 'pensador', id: 'papert' }, { op: PZ.opcionesJuegoMit(PZ.PAPERT) });
      serT.actualizar(e19 && typeof papertMitActivo === 'function' && papertMitActivo() && !ganado, t);
      maestraCR.actualizar(e19 && tiene(133) && !deNoche && est.i !== 3, t);
      // la maestra pasa una sola vez y camina: un blanco propio, del alto de su cuerpo, que gana mientras pasa (la partida a mano
      // 2: el toque abría a Solomon, que estaba al lado, o nada mientras ella caminaba)
      // el aviso de su llegada, una sola vez (trío 2026-12-01, pregunta 8): un toast común, que espera en la cola si hay un hito
      if (maestraP.visible && !S.vioMaestraCRMit && typeof toast === 'function') { S.vioMaestraCRMit = true; toast('🇨🇷 <b>Una maestra de Costa Rica</b> vino a mirar la sala: tócala antes de que se vaya.'); }
      if (maestraP.visible) { const mx = maestraP.position.x, mz = maestraP.position.z; tocP(mx, mz, { k: 'costaRicaMit' }, { op: PZ.opcionesJuegoMit(PZ.MAESTRA_CR) }); tocable(mx, mz, { k: 'costaRicaMit' }, { rx: 13, ry: 21, dy: 18, gana: true }); }

      // --- Cynthia Solomon: junto a la tortuga del patio hasta que abre la sala; después, entre los puestos ---
      const SS = PZ.SITIOS.solomon, mae = maestraP.visible && Math.hypot(maestraP.position.x - SS.x, maestraP.position.z - SS.y) < 1.3;   // le hace lugar a la maestra: se corre a un lado EN PANTALLA (x - z), no por delante
      const so = !abierta ? { x: L.PATIO_TORTUGA.x - 1.45 + 0.55, y: L.PATIO_TORTUGA.y + 0.15, mira: { x: PP.x, y: PP.z }, pose: 'narrar' }
        : { x: SS.x - (mae ? 0.55 : 0), y: SS.y + (mae ? 0.55 : 0), mira: SS.mira, pose: (S.puestosMit || []).some(u => u.errorPend) ? 'agachado' : 'narrar' };
      if (ver(solomon, e19 && !ganado)) { pon(solomon, so.x, so.y, so.mira, so.pose, t, dt); tocP(so.x, so.y, { k: 'solomonMit' }, solomon); }

      const vis = !e19 ? 0 : Math.min(NVIS, (deNoche ? 1 : 2) + Math.floor((S.alumnos || 0) / 50));
      paseo.paso(t, dt, vis, null, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) a.p.obj.position.y += Math.max(0, alturaDe(a.p.obj.position.x, a.p.obj.position.z));

      // --- el secreto ---
      secreto(t);

      // --- los tocables: el mundo y las piezas ---
      tocar(L.DOMO.x, L.DOMO.y - 0.6, 'domoMit', { rx: 70, ry: 40, dy: 110 });
      tocar(9.0, 16.4, 'rioMit', { rx: 70, ry: 18, dy: 6 });
      tocar(L.SECRETO.x + 0.6, L.SECRETO.y, 'edificio20Mit', { rx: 40, ry: 24, dy: 30 });
      tocar(L.BUS.x, L.BUS.y, 'busMit', { rx: 22, ry: 14, dy: 14 });
      tocar(L.SALA.x, L.SALA.y, 'salaMit2', { rx: 46, ry: 28, dy: 40 });
      if (abierta) tocar(L.FILA.x + 1.0, L.FILA.y, 'filaMit', { rx: 50, ry: 16, dy: 26 });
      if (tiene(130)) tocar(L.PALETA.x, L.PALETA.y, 'paletaMit', { rx: 30, ry: 20, dy: 50 });
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);

      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y el globo de Papert: el pase 2D ---------- */
    function superponer(t) {
      for (const [id, i] of Object.entries(SABER_DE)) { if (!tiene(i)) continue; const a = PZ.ANCLAS[id], p = P(a.x, a.y, a.alto * 46); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 19) return;
      if ((S.papert || 0) === 1 && typeof VISITAS !== 'undefined' && VISITAS.papert) drawGlobo(L.ESPERA_PAPERT.x, L.ESPERA_PAPERT.y, t);
    }

    /* ---------- los rótulos de acción: la sala (¿qué hace cada puesto?) y recibir a Papert ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e19 = S.era === 19, abierta = e19 && typeof tortugaMitAbierta === 'function' && tortugaMitAbierta();
      const N = abierta && typeof decisionesMit === 'function' ? decisionesMit().length : 0;
      ancla('tortuga', abierta && N > 0, L.SALA.x, L.SALA.y, 70, `la sala · ${N === 1 ? 'un proyecto espera' : N + ' proyectos esperan'}`, 'accion', () => abrirTortuga());
      const est = e19 ? (S.papert || 0) : 0;   // el rótulo va alto: a 60 tapaba la ventana del secreto en el edificio 20 (QA a mano, 2026-11-30)
      ancla('recibir', est === 1 && typeof VISITAS !== 'undefined' && S.apr >= (VISITAS.papert?.costo || 0), L.ESPERA_PAPERT.x + 0.3, L.ESPERA_PAPERT.y, 96, 'recibir a Seymour Papert', 'accion', () => tocarEn(L.ESPERA_PAPERT.x, L.ESPERA_PAPERT.y));
    }

    const caras = { 'Cynthia Solomon': { ...PZ.opcionesJuegoMit(PZ.SOLOMON) }, 'Seymour Papert': { ...PZ.opcionesJuegoMit(PZ.PAPERT) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__mit = {
      puestos: () => (S.puestosMit || []).map(u => !u.p ? 'vacio' : u.espera ? 'espera' : u.errorPend ? 'error' : u.t > 0 ? (u.usoProc ? 'dibuja+proc' : 'dibuja') : 'listo'),
      papert: () => ({ estado: S.papert, x: papertP.position.x, z: papertP.position.z, visible: papertP.visible }),
      golem: () => { const q = golem.userData.toque, w = new THREE.Vector3(q.x, q.y, q.z); golem.updateMatrixWorld(); golem.localToWorld(w); const p = P(w.x, w.z, w.y * 39); return { visible: typeof secretoGolemMit === 'function' && secretoGolemMit(), x: w.x, z: w.z, y: w.y, pantalla: [Math.round(p.x), Math.round(p.y)] }; },
      maestra: () => ({ visible: maestraP.visible, x: maestraP.position.x, z: maestraP.position.z }),
      patio: () => patio.visible,
      piezas: () => Object.entries(ranuras).map(([k, r]) => [k, r.clave]),
    };
    return { quieto: valle.quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo };
  },
};
