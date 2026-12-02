/* ============================================================
   epocas/epoca12
   La Época 12 (la radio y la Segunda Guerra Mundial, 1930-1948, vista desde Conwy, en la costa norte de Gales, desde septiembre
   de 1939; en el viaje va entre Santiniketan y el futuro) sobre el motor 3D. Como las otras: aquí vive lo de ESTA época (quién
   está dónde, su año, su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en src/conwy/ (valle, piezas, maquetas
   y los módulos de la hoja); la geometría que comparte con el motor (09p-conwy) está en conwy/lugares.js, la única fuente.
   LA COMPOSICIÓN: el tablero A de la hoja juego3d/bocetos/conwy.html: el castillo de Eduardo I sobre su roca a lo largo del borde
   izquierdo del fondo, el estuario detrás con los dos puentes, la vía que baja del puente tubular a la estación y el pueblo
   bajando hacia la cámara, con la sala y las nueve casas que reciben.
   EL GESTO SE VE, SIN LETREROS (lo hacen los vivos de piezas.js): cada tren es una ronda (trenVivo: llega del tubular, se detiene
   en el andén, sale; el que vuelve a su ciudad se sienta en el banco con su maleta y sube); los niños bajan, cruzan la vía y
   esperan en el patio de la sala (salaViva); cada casa en su estado (casasVivas: vacía, bien recibido, hermanos juntos, el que
   extraña sentado en el escalón, la casa de la que alguien volvió); el grupo de Gwrych por el camino de la costa (gwrychVivo).
   LA NOCHE ES EL OSCURECIMIENTO: ninguna ventana encendida ni farol; solo la rendija ámbar de la radio del secreto. Sobria: nada
   de violencia. El cierre (la época ganada): el tren de vuelta.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../conwy/valle.js';
import * as PZ from '../conwy/piezas.js';
import * as L from '../conwy/lugares.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';

const SABER_DE = { radio: 117, estacion: 118, escuela: 119, correos: 120, granja: 121, horsa: 122 };
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
/* la etapa que se arma de cada saber: 0 sin crear (los edificios que ya estaban en 1939 muestran su etapa 1 con sus avisos; la
   barraca, su solar); creado, su nivel (al menos 1) */
const etapa = i => tiene(i) ? Math.max(1, Math.min(3, niv(i))) : 0;
const NVIS = 4;
const clamp01 = v => Math.max(0, Math.min(1, v));
const tReal = () => performance.now() / 1000;
const alturaDe = (x, z) => V.alturaDe(x, z);

export default {
  era: 12,
  nombre: 'Conwy',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, tocP } = mo;
    const persona = (op, extra = {}) => { const p = mo.persona(PZ.opcionesJuegoCw(op), { pose: 'quieto', ...extra }); PZ.decorar(K, p, op); return p; };
    mo.alturaLuces = (x, z) => alturaDe(x, z);
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    L.verificarEspejo();

    /* ---------- lo que va a ocupar cada pieza (su etapa 3) y lo fijo: el valle no pone árboles ahí ---------- */
    const R = V.RESERVAS; R.length = 0;
    const rect = (x0, z0, x1, z1, m = 0.15) => ({ x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m });
    for (const c of Object.values(PZ.CUERPOS)) R.push(rect(...c.caja));
    for (const c of L.CASAS) R.push(rect(c.x - 0.8, c.y - 0.6, c.x + 0.8, c.py + 0.35, 0.05));
    R.push(rect(L.CASTILLO.x0, L.CASTILLO.y0, L.CASTILLO.x1, L.CASTILLO.y1, 0), rect(L.SALA.x - 1.1, L.SALA.y - 0.9, L.SALA.x + 1.1, L.SALA.y + 1.2, 0));
    R.push({ x: L.BUZON.x, z: L.BUZON.y, r: 0.5 }, { x: L.HERENCIA.x, z: L.HERENCIA.y, r: 0.5 }, { x: L.SECRETO.x, z: L.SECRETO.y, r: 0.55 }, { x: 11.3, z: 6.4, r: 0.6 });

    /* ---------- el valle: el pasto, el estuario con su marea, la vía, la muralla, el muelle y el telón; el año y el oscurecimiento ---------- */
    const valle = V.crearValle(K, vivos, { libre: (x, z, m = 0) => !V.reservado(x, z, m) });
    fundir(K, valle.quieto);
    raiz.add(valle.quieto);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);

    /* ---------- lo fijo: la sala, la capilla, el buzón, la herencia (la sala y la capilla cambian con sus etapas) ---------- */
    let fijos = null, claveFijos = '';
    function fijosVer() {
      const es = Math.max(1, etapa(118)), ec = fase(119) === 'meseta' ? 2 : 1, c = es + '|' + ec;
      if (c === claveFijos) return; claveFijos = c;
      if (fijos) { raiz.remove(fijos); mo.liberar(fijos); }
      fijos = PZ.fijos(K, { etapaSala: es, etapaCapilla: ec }); fundir(K, fijos); raiz.add(fijos);
    }

    /* ---------- EL HÉROE: el castillo (1 la llegada, 2 el muelle con las barcas, 3 los banderines del regreso de 1945) ---------- */
    let castillo = null, castilloE = -1;
    const etapaCastillo = () => S.era !== 12 ? 1 : S.ganadoCw ? 3 : tiene(121) || tiene(120) ? 2 : 1;
    function castilloVer() {
      const e = etapaCastillo(); if (e === castilloE) return;
      if (castillo) { raiz.remove(castillo); mo.liberar(castillo); }
      castillo = PZ.castilloJuego(K, { etapa: e }); fundir(K, castillo); raiz.add(castillo); castilloE = e;
    }

    /* ---------- LOS VIVOS: las casas, el tren, la sala, los de Gwrych; el secreto ---------- */
    const casas = PZ.casasVivas(K); raiz.add(casas);
    const tren = PZ.trenVivo(K); raiz.add(tren);
    const sala = PZ.salaViva(K); raiz.add(sala);
    const gwrych = PZ.gwrychVivo(K); raiz.add(gwrych);
    const radio = PZ.radioSecreto(K); radio.position.set(PZ.MAQUETAS.secreto.x, alturaDe(PZ.MAQUETAS.secreto.x, PZ.MAQUETAS.secreto.z), PZ.MAQUETAS.secreto.z); radio.rotation.y = PZ.MAQUETAS.secreto.ry; dyn.add(radio);

    /* ---------- la gente: Lady Reading ante la sala, Susan Isaacs, el jefe de estación, la maestra, los vecinos ---------- */
    const reading = persona(PZ.READING);
    const isaacs = persona(PZ.ISAACS);
    const jefe = persona(PZ.JEFE);
    const maestra = persona(PZ.MAESTRA_GALESA);
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoCw(i % 2 ? PZ.vecina(30 + i) : PZ.vecino(30 + i)), inicio: i => ({ x: 7.75, z: 10.5 + i * 1.2 }), semilla: 1939 });

    /* ---------- por dónde se camina ---------- */
    let claveObst = '';
    const enRect = (x, z) => R.some(r => r.x0 !== undefined && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
    function rehacerPaso() {
      mo.rehacerCaminos({ circulos: valle.puestos || [], bloquea: (x, z) => !V.pisable(x, z) || L.enCastillo(x, z) || L.enCasa(x, z, 0.05) || (enRect(x, z) && !V.enCalle(x, z)) });
      paseo.rehacer();
    }

    /* ---------- Susan Isaacs: llega por la calle mayor desde el borde derecho, espera, y se queda junto a la sala ---------- */
    let iAntes = -1, iCamino = null;
    function isaacsVer(t, dt, e12, deNoche) {
      const est = e12 ? (S.isaacs || 0) : 0;
      if (est === 2 && iAntes === 1 && nacimientosVivos) iCamino = { cola: mo.caminos.ruta({ x: L.ESPERA_ISAACS.x, z: L.ESPERA_ISAACS.y }, { x: L.LUGAR_ISAACS.x, z: L.LUGAR_ISAACS.y }), x: L.ESPERA_ISAACS.x, z: L.ESPERA_ISAACS.y };
      iAntes = est;
      if (!ver(isaacs, est >= 1 && (!deNoche || est === 1))) return;
      let px = est === 1 ? L.ESPERA_ISAACS.x : L.LUGAR_ISAACS.x, pz = est === 1 ? L.ESPERA_ISAACS.y : L.LUGAR_ISAACS.y, anda = false, mira = { x: L.SALA.x, y: L.SALA.y + 1.2 };
      if (est === 2 && iCamino) { const c = iCamino, d = c.cola[0]; if (!d) iCamino = null; else { const dx = d.x - c.x, dz = d.z - c.z, D = Math.hypot(dx, dz); if (D < 0.05) c.cola.shift(); else { const s = Math.min(D, 0.5 * dt); c.x += dx / D * s; c.z += dz / D * s; } px = c.x; pz = c.z; anda = true; mira = { x: px + dx, y: pz + dz }; } }
      ubicar(isaacs, px, pz, mira, alturaDe(px, pz)); isaacs.e.pose = anda ? 'andar' : est === 2 ? (Math.floor(t * 0.2) % 2 ? 'leer' : 'quieto') : 'quieto'; animar(isaacs, t, dt);
      tocP(px, pz, { k: 'pensador', id: 'isaacs' }, isaacs);
    }

    /* ---------- EL SECRETO: la radio sola, de noche en invierno (la rendija ámbar); sin campanas ni destello ---------- */
    function secreto(t) {
      const ve = typeof radioSecretoCw === 'function' && radioSecretoCw();
      const hallado = typeof secretoHallado === 'function' && secretoHallado('ton');
      radio.userData.actualizar(t, ve, hallado);
      if (!ve) return;
      secretoALaVista('ton');
      const q = radio.userData.toque, w = new THREE.Vector3(q.x, q.y, q.z); radio.updateMatrixWorld(); radio.localToWorld(w);
      tocable(w.x, w.z, { k: 'secreto', id: 'ton', x: w.x, y: w.z }, { rx: 26, ry: 22, dy: w.y * 39 });
      tocable(L.SECRETO.x, L.SECRETO.y, { k: 'radioSecretoCw' }, { rx: 30, ry: 22, dy: 26 });
    }

    /* ---------- el cierre: el tren de vuelta (una vez, en segundos reales) ---------- */
    let cierre = { t0: null, antes: null }, huertosV = -1;

    /* ---------- cada cuadro ---------- */
    const tocar = (x, z, k, o) => tocable(x, z, { k }, o);
    function sincronizar(t, dt) {
      const e12 = S.era === 12, luz = luzDia(), noche = nocheCasa(), deNoche = noche > 0.5;
      const est = mo.estacionHoy();
      valle.año(est);
      const n01 = clamp01((0.6 - luz) / 0.35);
      valle.noche(n01);   // el oscurecimiento: ni farolas ni ventanas, solo la luna en el agua
      castilloVer(); fijosVer();

      // --- las ranuras de los saberes ---
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, (tiene(i) ? llave(i) : 's') + '|' + etapa(i), () => oficio(i, () => PIEZA(i).crear(K, etapa(i))));
      const vh = e12 && tiene(121) ? Math.min(1, 0.34 * etapa(121)) : 0;
      if (vh !== huertosV) { huertosV = vh; valle.huertos(vh); }   // los huertos «Dig for Victory» cambian lo que se camina: se rehacen los caminos
      const clave = mo.claveRanuras() + '|' + claveFijos + '|' + huertosV;
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- los vivos: las casas, el tren, la sala, los de Gwrych ---
      const ganado = e12 && !!S.ganadoCw;
      if (cierre.antes === false && ganado && nacimientosVivos) cierre.t0 = tReal();
      cierre.antes = ganado;
      const uC = cierre.t0 === null ? (ganado ? 1 : 0) : clamp01((tReal() - cierre.t0) / 24);
      casas.actualizar(e12 ? (S.alojadosCw || []) : [], t, { noche: deNoche, etapa: Math.max(1, etapa(121)) });
      tren.actualizar(e12 ? (S.trenT ?? 999) : 999, t, { trenes: S.trenesCw || 0, volvieron: S.volvieronCw || 0, noche: deNoche, cierre: ganado ? uC : null });
      sala.actualizar(e12 ? (S.esperanCw || []) : [], t, { noche: deNoche && (S.trenT ?? 999) > 40 });   // los que acaban de bajar del tren se ven caminar a la sala también de noche (la llegada se reconoce: el tren y los niños en el andén)
      gwrych.actualizar(e12 && typeof gwrychVisibleCw === 'function' && gwrychVisibleCw(), t);

      // --- la gente ---
      const RS = PZ.SITIOS.reading;
      if (ver(reading, e12 && !deNoche)) { ubicar(reading, RS.x, RS.y, RS.mira, alturaDe(RS.x, RS.y)); reading.e.pose = (S.esperanCw || []).length ? 'senal' : 'quieto'; animar(reading, t, dt); tocP(RS.x, RS.y, { k: 'readingCw' }, reading); }
      const J = PZ.SITIOS.anden.jefe, trenEn = (S.trenT ?? 999) < 24;
      if (ver(jefe, e12 && !deNoche && !!J)) { ubicar(jefe, J.x, J.y, J.mira, J.alto || 0.12); jefe.e.pose = trenEn ? 'senal' : 'quieto'; animar(jefe, t, dt); }
      const MS = PZ.SITIOS.escuela.maestra;
      if (ver(maestra, e12 && !deNoche && !!MS)) { ubicar(maestra, MS.x, MS.y, MS.mira, 0); maestra.e.pose = fase(119) === 'meseta' ? 'narrar' : 'quieto'; animar(maestra, t, dt); }
      isaacsVer(t, dt, e12, deNoche);
      const vis = !e12 || deNoche ? 0 : Math.min(NVIS, 2 + Math.floor((S.alumnos || 0) / 40));
      paseo.paso(t, dt, vis, null, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) a.p.obj.position.y += alturaDe(a.p.obj.position.x, a.p.obj.position.z);

      // --- el secreto ---
      secreto(t);

      // --- los tocables: el mundo y las piezas ---
      tocar(L.ROTULO_CASTILLO.x, L.ROTULO_CASTILLO.y, 'castilloCw', { rx: 70, ry: 40, dy: 110 });
      tocar(L.TUBULAR.x, L.TUBULAR.y + 0.3, 'puentesCw', { rx: 30, ry: 18, dy: 30 });
      tocar(L.ANDEN.x, L.ANDEN.y, 'andenCw', { rx: 26, ry: 30, dy: 30 });
      tocar(L.SALA.rx, L.SALA.ry - 0.4, 'salaCw', { rx: 46, ry: 28, dy: 50 });
      tocar(L.BUZON.x, L.BUZON.y, 'buzonCw', { rx: 18, ry: 14, dy: 30 });
      tocar(L.ESCUELA.rx - 0.8, L.ESCUELA.ry, 'korczakCw', { rx: 20, ry: 16, dy: 30 });   // la historia de Korczak, sin costo, en la escuela
      if (tiene(120)) tocar(L.CORREOS.rx + 0.6, L.CORREOS.ry, 'cabinaCw', { rx: 16, ry: 14, dy: 34 });
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);

      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y el globo de Isaacs: el pase 2D ---------- */
    function superponer(t) {
      for (const [id, i] of Object.entries(SABER_DE)) { if (!tiene(i)) continue; const a = PZ.ANCLAS[id], p = P(a.x, a.y, a.alto * 46); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 12) return;
      if ((S.isaacs || 0) === 1 && typeof VISITAS !== 'undefined' && VISITAS.isaacs) drawGlobo(L.ESPERA_ISAACS.x, L.ESPERA_ISAACS.y, t);
    }

    /* ---------- los rótulos de acción: la sala (¿dónde vivirá?) y recibir a Isaacs ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e12 = S.era === 12, N = e12 ? (S.esperanCw || []).reduce((a, e) => a + (e.par ? 2 : 1), 0) : 0;
      /* CON EL PUEBLO LLENO, EL RÓTULO INFORMA (control del 2026-12-01): si ninguno de los que esperan cabe en ninguna casa, no hay nada que
         elegir; el rótulo deja de llamar al toque (clase `progreso`, como los de avance de otras épocas) y dice qué esperan. Tocarlo abre igual. Con la época ya cerrada se calla, como se callaba el de acción */
      const cabe = e12 && (S.esperanCw || []).some(cabeCw);
      ancla('alojar', e12 && alojarAbierto() && N > 0 && cabe, L.SALA.rx, L.SALA.ry, 95, `la sala · ${N === 1 ? 'un niño espera' : N + ' niños esperan'}`, 'accion', () => abrirAlojar());
      ancla('alojar-espera', e12 && alojarAbierto() && N > 0 && !cabe && !S.ganadoCw, L.SALA.rx, L.SALA.ry, 95, `<span>la sala · ${N === 1 ? 'un niño espera una cama' : N + ' niños esperan una cama'}</span>`, 'progreso', () => abrirAlojar());
      const est = e12 ? (S.isaacs || 0) : 0;
      ancla('recibir', est === 1 && typeof VISITAS !== 'undefined' && S.apr >= (VISITAS.isaacs?.costo || 0), L.ESPERA_ISAACS.x - 0.4, L.ESPERA_ISAACS.y, 60, 'recibir a Susan Isaacs', 'accion', () => tocarEn(L.ESPERA_ISAACS.x, L.ESPERA_ISAACS.y));
    }

    const caras = { 'Lady Reading': { ...PZ.opcionesJuegoCw(PZ.READING) }, 'Susan Isaacs': { ...PZ.opcionesJuegoCw(PZ.ISAACS) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__cw = {
      casas: () => casas.userData.estados ? casas.userData.estados() : null,
      tren: () => ({ trenT: S.trenT, trenes: S.trenesCw, cierre: cierre.t0 !== null }),
      sala: () => (S.esperanCw || []).length,
      castillo: () => castilloE,
      radio: () => ({ visible: typeof radioSecretoCw === 'function' && radioSecretoCw(), toque: radio.userData.toque }),
      piezas: () => Object.entries(ranuras).map(([k, r]) => [k, r.clave]),
    };
    return { quieto: valle.quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo };
  },
};
