/* ============================================================
   epocas/epoca13
   La Época 13 (la posguerra: televisión y alfabetización, vista desde Angicos, en el sertón de Rio Grande do Norte, en el verano de
   1963: las 40 horas de Paulo Freire; en el viaje va entre Conwy y el futuro) sobre el motor 3D. Como las otras: aquí vive lo de
   ESTA época (quién está dónde, su año, su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en src/angicos/ (valle,
   piezas, maquetas y los módulos de la hoja); la geometría que comparte con el motor (09q-angicos) está en angicos/lugares.js.
   LA COMPOSICIÓN: el tablero A de la hoja juego3d/bocetos/angicos.html: la Matriz de São José en su plaza, el Pico do Cabugi detrás a
   la derecha, la calle de tierra en diagonal, la sala del círculo con su ficha encendida y los cuatro círculos bajando hacia la
   cámara; el camino de Natal entra por la derecha.
   EL GESTO SE VE, SIN LETREROS (lo hacen los vivos de piezas.js): cada noche es una ronda; cada círculo en su estado (la pared en
   blanco esperando su palabra, la ficha con su palabra y la traducción chica, la pizarra de los ejercicios, la hoja de las
   firmas); el mural de las familias se llena y la familia que nadie usa se apaga de a poco; al atardecer la gente llega con su
   silla al hombro; Freire llega por el camino de Natal. De día el pueblo trabaja: la feria, el lavadero, las palabras que se
   recogen. La sesión de un círculo va con la ronda del motor (60 s), no con el cielo: si un círculo espera su palabra a pleno sol,
   las salas se encienden igual, y quedan encendidas un rato después de la última palabra para que se vea lo elegido.
   El secreto: la benzedeira en el corredor de la última casa, al caer la tarde, en la seca. Sobria: sin destellos.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../angicos/valle.js';
import * as PZ from '../angicos/piezas.js';
import * as L from '../angicos/lugares.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';

const SABER_DE = { campana: 123, escuchar: 124, fichas: 125, sala: 126, pasos: 127, hora40: 128 };
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
/* la etapa que se arma de cada saber: 0 sin crear (la casa de siempre de la calle; la sala ya muestra su clase de la llegada) */
const etapa = i => tiene(i) ? Math.max(1, Math.min(3, niv(i))) : 0;
const NVIS = 4;
const clamp01 = v => Math.max(0, Math.min(1, v));
const tReal = () => performance.now() / 1000;
const alturaDe = (x, z) => V.alturaDe(x, z);
const SOSTEN = 25;   // segundos reales que la sala sigue encendida después de la última palabra de la ronda

export default {
  era: 13,
  nombre: 'Angicos',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, tocP } = mo;
    const persona = (op, extra = {}) => { const p = mo.persona(PZ.opcionesJuegoAn(op), { pose: 'quieto', ...extra }); PZ.decorar(K, p, op); return p; };
    mo.alturaLuces = (x, z) => alturaDe(x, z);
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    L.verificarEspejo();

    /* ---------- lo que va a ocupar cada pieza (su etapa 3) y lo fijo: el valle no pone plantas ahí ---------- */
    const R = V.RESERVAS; R.length = 0;
    const rect = (x0, z0, x1, z1, m = 0.15) => ({ x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m });
    for (const c of Object.values(PZ.CUERPOS)) R.push(rect(...c.caja));
    /* la mesa de las firmas va al costado derecho del estrado, en la tierra abierta: delante (SITIOS.hora40.mesa) la tapa el techo del
       círculo de la cárcel en la vista entera */
    const H40 = PZ.CENTROS.hora40, MS = { x: +(H40[0] + 3.1 / Math.SQRT2).toFixed(3), y: +(H40[1] + 0.7 / Math.SQRT2).toFixed(3) };
    R.push({ x: MS.x, z: MS.y, r: 0.9 }, { x: PZ.FIJOS.secreto.x, z: PZ.FIJOS.secreto.z, r: 1.0 }, { x: PZ.FIJOS.mural.x, z: PZ.FIJOS.mural.z, r: 1.6 }, { x: L.MATERIAL.x, z: L.MATERIAL.y, r: 0.8 });

    /* ---------- el valle: la tierra del sertón, el riacho, la caatinga y el telón con el Cabugi; el año (la seca y las lluvias) ---------- */
    const valle = V.crearValle(K, vivos, { libre: (x, z, m = 0) => !V.reservado(x, z, m) });
    fundir(K, valle.quieto);
    raiz.add(valle.quieto);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);

    /* ---------- EL HÉROE y lo fijo: la Matriz (sus vanos se encienden de noche) y la feria del sábado. No se funde: la Matriz
       guarda dos versiones (día y noche) y fundir juntaría la que está oculta ---------- */
    const fijos = PZ.fijos(K); raiz.add(fijos);
    const matriz = fijos.userData.matriz;

    /* ---------- LOS VIVOS: los cuatro círculos, el mural, los vecinos que llegan con su silla, Freire; el secreto; la mesa de la hora 40 ---------- */
    const circulos = PZ.circulosVivos(K); raiz.add(circulos);
    const mural = PZ.muralVivo(K); raiz.add(mural);
    const llegada = PZ.llegadaVecinos(K); raiz.add(llegada);
    const freire = PZ.freireVivo(K); raiz.add(freire);
    const freireP = freire.children[0];
    const benz = PZ.benzedeiraSecreto(K); const FS = PZ.FIJOS.secreto;
    benz.position.set(FS.x, alturaDe(FS.x, FS.z), FS.z); benz.rotation.y = FS.ry; dyn.add(benz);
    const mesa = PZ.mesaFirmas(K); mesa.position.set(MS.x, 0, MS.y); mesa.rotation.y = Math.PI / 4; mesa.visible = false; raiz.add(mesa);
    mesa.updateMatrixWorld(true);
    const enMesa = q => { const w = new THREE.Vector3(q.x, 0, q.z); mesa.localToWorld(w); return { x: w.x, y: w.z }; };
    const MSm = { x: MS.x, y: MS.y };

    /* ---------- la gente: Marcos Guerra ante la sala, la feria, el lavadero, la que recoge palabras, la fila de las firmas ---------- */
    const guerra = persona(PZ.GUERRA);
    const vendedora = persona(PZ.campesina(21)), comprador = persona(PZ.vaquero(22));
    const lavandera = persona(PZ.lavandera(23, { lleva: 'trouxa' }));
    const recoge = persona(PZ.coordinadora(24, { lleva: 'cuaderno' })), cuenta = persona(PZ.campesino(25));
    const firma = persona(PZ.campesina(26)), fila = [PZ.campesino(27), PZ.mayor(28), PZ.campesina(29), PZ.vaquero(30)].map(op => persona(op));
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoAn(i % 2 ? PZ.campesina(40 + i) : PZ.campesino(40 + i)), inicio: i => ({ x: 11.5 + i * 0.6, z: 11.0 + i * 0.9 }), semilla: 1963 });

    /* ---------- por dónde se camina ---------- */
    let claveObst = '';
    const enRect = (x, z) => R.some(r => r.x0 !== undefined && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
    function rehacerPaso() {
      mo.rehacerCaminos({ circulos: valle.puestos || [], bloquea: (x, z) => !V.pisable(x, z) || L.enMatriz(x, z, 0.1) || (enRect(x, z) && !V.enCalle(x, z)) });
      paseo.rehacer();
    }

    /* ---------- EL SECRETO: la benzedeira en el corredor de la última casa (la seca, al caer la tarde); sin destello ---------- */
    function secreto(t) {
      const ve = typeof secretoBenzedeiraAn === 'function' && secretoBenzedeiraAn();
      const hallado = typeof secretoHallado === 'function' && secretoHallado('benzedeira');
      benz.userData.actualizar(t, ve, hallado);
      if (!ve) return;
      if (typeof secretoALaVista === 'function') secretoALaVista('benzedeira');
      const q = benz.userData.toque, w = new THREE.Vector3(q.x, q.y, q.z); benz.updateMatrixWorld(); benz.localToWorld(w);
      tocable(w.x, w.z, { k: 'secreto', id: 'benzedeira', x: w.x, y: w.z }, { rx: 26, ry: 22, dy: w.y * 39 });
    }

    /* ---------- el cielo del sertón: limpio en la seca; con las lluvias pasan nubes, pero nunca junto al Cabugi (una nube pegada a
       su cumbre se lee como humo de volcán, y no lo es) ---------- */
    const cumbre = new THREE.Vector3(V.CABUGI.x, V.CABUGI.alto, V.CABUGI.z);
    function cielo(est) {
      const lluvias = est.i === 1 || est.i === 2, c = P(cumbre.x, cumbre.z, cumbre.y * 46);
      for (const n of nubes.g.children) {
        if (!lluvias) { n.visible = false; continue; }
        const q = P(n.position.x, n.position.z, n.position.y * 46);
        n.visible = Math.abs(q.x - c.x) > 170 * zoom || Math.abs(q.y - c.y) > 120 * zoom;
      }
    }

    /* ---------- la sesión de los círculos: va con la ronda del motor ---------- */
    let esperanAntes = 0, tUltima = -1e9;

    /* ---------- cada cuadro ---------- */
    const tocar = (x, z, k, o) => tocable(x, z, { k }, o);
    const pon = (p, x, z, mira, pose, t, dt) => { ubicar(p, x, z, mira, alturaDe(x, z)); p.e.pose = pose; animar(p, t, dt); };
    function sincronizar(t, dt) {
      const e13 = S.era === 13, luz = luzDia(), deNoche = luz < 0.42, atardecer = luz < 0.62 && luz > 0.18;
      const est = mo.estacionHoy();
      valle.año(est);
      valle.noche(clamp01((0.6 - luz) / 0.35));
      matriz.userData.noche(deNoche);

      // --- las ranuras de los saberes (la sala existe siempre: es la primera vista de la época) ---
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, (tiene(i) ? llave(i) : 's') + '|' + etapa(i), () => oficio(i, () => PIEZA(i).crear(K, etapa(i))));
      const clave = mo.claveRanuras();
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- los círculos y el mural ---
      const abiertos = e13 && typeof palabraAnAbierta === 'function' && palabraAnAbierta();
      const C = abiertos ? (S.circulosAn || []) : [];
      const esperan = C.filter(c => c.espera).length;
      if (esperan < esperanAntes) tUltima = tReal();
      esperanAntes = esperan;
      const sesion = abiertos && (luz < 0.55 || esperan > 0 || tReal() - tUltima < SOSTEN);
      const ganado = e13 && !!S.ganadoAn;
      circulos.actualizar(C, t, { noche: sesion || (ganado && luz < 0.55), firma: ganado });
      const muralEstado = e13 && typeof muralAn === 'function' && S.circulosAn ? muralAn() : {};
      mural.actualizar(muralEstado, f => (typeof brilloAn === 'function' && S.circulosAn ? brilloAn(f) : 0), t, { noche: deNoche });
      llegada.actualizar(abiertos && (atardecer || esperan > 0) && !ganado, t);

      // --- Freire: espera al final del camino de Natal y camina a la sala ---
      const fe = e13 ? (S.freireAn || 0) : 0;
      freire.actualizar(fe, t);
      if (fe >= 1) tocP(freireP.position.x, freireP.position.z, { k: 'pensador', id: 'freireAn' }, { op: PZ.opcionesJuegoAn(PZ.FREIRE) });

      // --- la gente del día ---
      const G = PZ.SITIOS.guerra;
      if (ver(guerra, e13 && !(abiertos && deNoche))) { pon(guerra, G.x, G.y, G.mira, esperan ? 'senal' : 'quieto', t, dt); tocP(G.x, G.y, { k: 'guerraAn' }, guerra); }
      const dia = e13 && !deNoche;
      const Fe = PZ.ANCLAS.feria;
      if (ver(vendedora, dia)) pon(vendedora, Fe.x - 0.3, Fe.y + 0.75, { x: Fe.x + 0.4, y: Fe.y + 0.9 }, 'narrar', t, dt);
      if (ver(comprador, dia)) pon(comprador, Fe.x + 0.4, Fe.y + 0.95, { x: Fe.x - 0.3, y: Fe.y + 0.75 }, 'quieto', t, dt);
      const La = V.LAVADERO;
      if (ver(lavandera, dia)) pon(lavandera, La.x + 0.62, La.z - 0.15, { x: La.x, y: La.z }, 'agachado', t, dt);
      const Ma = PZ.SITIOS.material, recogen = dia && tiene(124);
      if (ver(recoge, recogen)) pon(recoge, Ma.x, Ma.y, { x: Ma.x - 0.5, y: Ma.y - 0.35 }, 'escribir', t, dt);
      if (ver(cuenta, recogen)) pon(cuenta, Ma.x - 0.5, Ma.y - 0.35, { x: Ma.x, y: Ma.y }, 'narrar', t, dt);

      // --- la hora 40: la mesa de las firmas en la plaza, con su fila (de día) ---
      const h40 = e13 && typeof hora40Lista === 'function' && hora40Lista();
      mesa.visible = h40;
      const conFila = h40 && !deNoche;
      if (ver(firma, conFila)) { const f = enMesa(mesa.userData.sitios.firma); pon(firma, f.x, f.y, MSm, 'escribir', t, dt); }
      fila.forEach((p, j) => { if (ver(p, conFila)) { const s = enMesa(mesa.userData.sitios.fila[j]); pon(p, s.x, s.y, MSm, 'quieto', t, dt); } });

      const vis = !e13 || deNoche ? 0 : Math.min(NVIS, 2 + Math.floor((S.alumnos || 0) / 40));
      paseo.paso(t, dt, vis, null, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) a.p.obj.position.y += alturaDe(a.p.obj.position.x, a.p.obj.position.z);

      // --- el secreto ---
      secreto(t);

      // --- los tocables: el mundo y las piezas ---
      const Am = PZ.ANCLAS.matriz;
      tocar(Am.x, Am.y, 'matrizAn', { rx: 60, ry: 40, dy: 90 });
      tocar(V.CABUGI.x, V.CABUGI.z, 'cabugiAn', { rx: 70, ry: 30, dy: V.CABUGI.alto * 30 });
      tocar(L.MURAL.x, L.MURAL.y, 'muralAn', { rx: 50, ry: 30, dy: 60 });
      tocar(L.SALA.x, L.SALA.y, 'salaAn', { rx: 50, ry: 30, dy: 60 });
      const Cc = L.CIRCULOS.find(c => c.k === 'carcel'); tocar(Cc.x, Cc.y, 'carcelAn', { rx: 40, ry: 26, dy: 40 });
      tocar(Fe.x, Fe.y, 'feriaAn', { rx: 34, ry: 20, dy: 30 });
      // la ficha del corredor solo fuera de la hora del secreto: a la hora, el toque es de la benzedeira (la primera partida a mano
      // tocó la ficha en vez del secreto)
      if (!(typeof secretoBenzedeiraAn === 'function' && secretoBenzedeiraAn())) tocar(L.SECRETO.x, L.SECRETO.y, 'benzedeiraAn', { rx: 26, ry: 20, dy: 30 });
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);

      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      cielo(est);
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y el globo de Freire: el pase 2D ---------- */
    function superponer(t) {
      for (const [id, i] of Object.entries(SABER_DE)) { if (!tiene(i)) continue; const a = PZ.ANCLAS[id], p = P(a.x, a.y, a.alto * 46); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 13) return;
      if ((S.freireAn || 0) === 1 && typeof VISITAS !== 'undefined' && VISITAS.freireAn) drawGlobo(L.ESPERA_FREIRE.x, L.ESPERA_FREIRE.y, t);
    }

    /* ---------- los rótulos de acción: la sala (¿qué palabra esta noche?) y recibir a Freire ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e13 = S.era === 13, abiertos = e13 && typeof palabraAnAbierta === 'function' && palabraAnAbierta();
      const N = abiertos ? (S.circulosAn || []).filter(c => c.espera).length : 0;
      ancla('palabra', abiertos && N > 0, L.SALA.x, L.SALA.y, 100, `la sala · ${N === 1 ? 'un círculo espera su palabra' : N + ' círculos esperan su palabra'}`, 'accion', () => abrirPalabra());
      const est = e13 ? (S.freireAn || 0) : 0;
      ancla('recibir', est === 1 && typeof VISITAS !== 'undefined' && S.apr >= (VISITAS.freireAn?.costo || 0), L.ESPERA_FREIRE.x - 0.4, L.ESPERA_FREIRE.y, 60, 'recibir a Paulo Freire', 'accion', () => tocarEn(L.ESPERA_FREIRE.x, L.ESPERA_FREIRE.y));
    }

    const caras = { 'Marcos Guerra': { ...PZ.opcionesJuegoAn(PZ.GUERRA) }, 'Paulo Freire': { ...PZ.opcionesJuegoAn(PZ.FREIRE) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__an = {
      circulos: () => circulos.userData.estados ? circulos.userData.estados() : null,
      sesion: () => ({ esperan: esperanAntes, desde: tReal() - tUltima }),
      freire: () => ({ estado: S.freireAn, x: freireP.position.x, z: freireP.position.z, visible: freireP.visible }),
      benzedeira: () => ({ visible: typeof secretoBenzedeiraAn === 'function' && secretoBenzedeiraAn(), toque: benz.userData.toque }),
      mesa: () => mesa.visible,
      piezas: () => Object.entries(ranuras).map(([k, r]) => [k, r.clave]),
    };
    return { quieto: valle.quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo };
  },
};
