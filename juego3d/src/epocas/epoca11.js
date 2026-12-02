/* ============================================================
   epocas/epoca11
   La Época 11 (la Escuela Nueva, 1900-1930, vista desde la escuela de Tagore en Santiniketan, Bengala, hacia 1922-1925; en el
   viaje va entre París 1889 y el futuro) sobre el motor 3D. Como las otras: aquí vive lo de ESTA época (quién está dónde, su año,
   su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en src/santiniketan/ (valle, piezas, maquetas y los módulos
   de la hoja); la geometría que comparte con el motor (09o-santiniketan) está en santiniketan/lugares.js, la única fuente.
   LA COMPOSICIÓN: el tablero A de la hoja juego3d/bocetos/santiniketan.html: el templo de vidrio con la Chhatimtala en alto sobre
   la meseta, en la esquina del fondo, con la clase de la llegada sentada bajo el primer chhatim (el emblema: se reconoce desde la
   primera vista); la khoai del gesto al centro, roja y vacía al llegar; el camino de Bolpur al pie de la meseta, por donde vuelve
   Tagore; los edificios de los seis saberes alrededor; la fila de Surul junto a Sriniketan.
   EL GESTO SE VE: la khoai viva (khoaiViva de piezas.js) pinta cada hoyo según S.hoyosSn (el brote, el árbol joven y el grande,
   el bancal que crece, el pálido a la sombra, el que se cosecha); bajo cada árbol grande se sienta un corro con su maestro de
   frente (medio corro bajo el joven); fuera de las lluvias, los hoyos que piden riego tienen dos niños que van y vienen con
   cántaros desde el estanque; en el frío, con el taller, la Poush Mela abre sus puestos. EL SECRETO: las noches de la feria, al
   borde derecho y lejos de los puestos, el baul canta junto a un fuego chico; tocar su ektara lo halla.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../santiniketan/valle.js';
import * as PZ from '../santiniketan/piezas.js';
import * as L from '../santiniketan/lugares.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave } from '../motor3d.js';

const SABER_DE = { ashram: 111, escuela: 112, taller: 113, fiestas: 114, visva: 115, sriniketan: 116 };
const FICHA_DE = { escuela: 'bajoarboles', taller: 'tallerSn' };
const PIEZA = i => (PZ.PIEZAS || []).find(p => p.i === i);
/* la etapa que se arma de cada saber: 0 sin crear (la huella o el solar, si la pieza lo tiene); creado, su nivel (al menos 1) */
const etapa = i => tiene(i) ? Math.max(1, Math.min(3, niv(i))) : 0;
const NVIS = 4;
const smooth = k => k * k * (3 - 2 * k);
const clamp01 = v => Math.max(0, Math.min(1, v));
const tReal = () => performance.now() / 1000;
const alturaDe = (x, z) => (V.alturaDe || V.alturaPaso || (() => 0))(x, z);

export default {
  era: 11,
  nombre: 'Santiniketan',
  piezas: PZ.PIEZAS || [],
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, opacidad, tocP } = mo;
    /* la gente de 1922 (opcionesJuegoSn y decorar de piezas.js: la barba de Tagore, el cántaro de los que riegan) */
    const persona = (tipo, semilla, extra = {}, op = {}) => { const o = { tipo, semilla, ...op }, p = mo.persona(PZ.opcionesJuegoSn(o), { pose: 'quieto', ...extra }); PZ.decorar(K, p, o); return p; };
    mo.alturaLuces = (x, z) => alturaDe(x, z);
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    L.verificarEspejo();

    /* ---------- lo que va a ocupar cada pieza (su etapa 3) y lo fijo: el valle no pone árboles ahí ---------- */
    const R = V.RESERVAS || [];
    R.length = 0;
    const rect = (x, z, w, d, m = 0.15) => ({ x0: x - w / 2 - m, x1: x + w / 2 + m, z0: z - d / 2 - m, z1: z + d / 2 + m });
    for (const s of Object.values(L.SABERES)) { const rot = Math.abs(Math.sin(s.ry || 0)) > 0.5, w = (rot ? s.d : s.w) * s.esc, d = (rot ? s.w : s.d) * s.esc; R.push(rect(s.x, s.y, w, d)); }
    R.push(rect(L.TEMPLO.x, L.TEMPLO.y, L.TEMPLO.w, L.TEMPLO.d), rect(L.CHHATIMTALA.x, L.CHHATIMTALA.y, L.CHHATIMTALA.w + 0.4, L.CHHATIMTALA.d + 0.8));
    R.push(rect(L.KHOAI.centro.x, L.KHOAI.centro.y, L.KHOAI.w, L.KHOAI.d, 0), rect(L.SURUL.x0 + 1.5 * L.SURUL.paso, L.SURUL.y, 4 * L.SURUL.paso, L.SURUL.paso + 0.2, 0));
    R.push({ x: L.ESTANQUE.x, z: L.ESTANQUE.y, r: L.ESTANQUE.r + 0.3 }, rect(L.FERIA.x, L.FERIA.y, 2.8, 1.4, 0.05), { x: L.BAUL.x, z: L.BAUL.y, r: 0.5 }, { x: L.CLASE.x, z: L.CLASE.y, r: 1.0 });

    /* ---------- el valle: la tierra roja, la meseta, el Kopai y el telón; el año (seis estaciones) y la noche ---------- */
    const valle = V.crearValle(K, vivos, { libre: (x, z, m = 0) => !(V.reservado ? V.reservado(x, z, m) : false) });
    fundir(K, valle.quieto);
    raiz.add(valle.quieto);
    const fijos = PZ.fijos(K), feria = fijos.userData.feria;
    if (feria) { feria.userData.vivo = true; feria.visible = false; }
    fundir(K, fijos); raiz.add(fijos);
    const campana = PZ.campana(K); campana.position.set(PZ.FIJOS.campana.x, alturaDe(PZ.FIJOS.campana.x, PZ.FIJOS.campana.z), PZ.FIJOS.campana.z); fundir(K, campana); campana.visible = false; raiz.add(campana);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);
    const luciernagas = M.luciernagas(vivos); raiz.add(luciernagas);

    /* ---------- EL HÉROE: el templo de vidrio con la Chhatimtala, sobre la meseta (de noche, encendido por dentro) ---------- */
    /* etapa 1 a la llegada, 2 con el áshram creado (los canteros), 3 con las fiestas de las estaciones (la alpona y las guirnaldas) */
    let templo = null, temploE = -1;
    const etapaTemplo = () => S.era !== 11 ? 1 : fase(114) === 'meseta' ? 3 : tiene(111) ? 2 : 1;
    function temploVer(n01, t) {
      const e = etapaTemplo();
      if (e !== temploE) { if (templo) { raiz.remove(templo); mo.liberar(templo); } templo = PZ.temploJuego(K, { etapa: e }); templo.position.set(L.TEMPLO.x, L.MESETA.h, L.TEMPLO.y); fundir(K, templo); raiz.add(templo); temploE = e; }
      PZ.luzTemplo(templo, n01, t);
    }

    /* ---------- LA KHOAI VIVA: los 16 hoyos según S.hoyosSn ---------- */
    /* (pinta cada hoyo, crece los árboles, sienta los corros con su maestro bajo los jóvenes y los grandes, y los hace cantar en el kunja) */
    const khoai = PZ.khoaiViva(K); raiz.add(khoai);

    /* ---------- la gente que siempre está ---------- */
    /* LA CLASE DE LA LLEGADA: ocho niños sentados en corro bajo el primer chhatim, y el maestro de frente (desde el primer segundo) */
    const corro = (cx, cz, n, r, semilla, conMaestro = true) => {
      const ninos = [...Array(n)].map((_, k) => ({ p: persona(k % 2 ? 'nina' : 'nino', semilla + k, { pose: 'suelo' }), a: -Math.PI * 0.8 + k / Math.max(1, n - 1) * Math.PI * 1.6 }));
      const maestro = conMaestro ? persona(semilla % 3 ? 'maestro' : 'maestra', semilla + 40, { pose: 'narrar' }) : null;
      return { cx, cz, r, ninos, maestro, on: false, alfa: 0 };
    };
    const clase = corro(L.CLASE.x, L.CLASE.y + 0.15, 8, 0.62, 3);
    function verCorro(c, on, t, dt, cx, cz, nVis = c.ninos.length) {
      c.alfa = on ? Math.min(1, c.alfa + dt * 1.2) : Math.max(0, c.alfa - dt * 1.2);
      if (cx !== undefined) { c.cx = cx; c.cz = cz; }
      const y = alturaDe(c.cx, c.cz);
      c.ninos.forEach(({ p, a }, k) => {
        if (!ver(p, c.alfa > 0.01 && k < nVis)) return;
        const x = c.cx + Math.sin(a) * c.r, z = c.cz + Math.cos(a) * c.r * 0.85;
        opacidad(p.obj, c.alfa); // de vez en cuando uno levanta la mano (palmas): uno distinto cada ~9 s, durante ~2 s
        const ciclo = t / 9 + c.cx * 0.7, alza = Math.floor(ciclo) % c.ninos.length === k && ciclo % 1 < 0.22;
        ubicar(p, x, z, { x: c.cx, y: c.cz - 0.1 }, y); p.e.pose = alza ? 'palmasSentada' : 'suelo'; animar(p, t, dt);
      });
      if (c.maestro && ver(c.maestro, c.alfa > 0.01)) {   // de frente a los niños: en la boca del corro, del lado de la cámara
        const x = c.cx, z = c.cz - c.r * 0.95;
        opacidad(c.maestro.obj, c.alfa); ubicar(c.maestro, x, z, { x: c.cx, y: c.cz + 1 }, y); c.maestro.e.pose = Math.floor(t * 0.25 + c.cx) % 3 ? 'narrar' : 'senal'; animar(c.maestro, t, dt);
      }
    }
    /* los que riegan: dos niños con cántaros entre el estanque y el hoyo que pide riego */
    const regadores = [0, 1, 2, 3].map(k => ({ p: persona(k % 2 ? 'nina' : 'nino', 70 + k, { pose: 'cargar' }, { cantaro: true }), alfa: 0, fase: k * 0.37 }));
    const pratima = persona('pratima', 5, { pose: 'quieto' });
    const tagore = persona('tagore', 1, { pose: 'quieto' });
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoSn({ tipo: i % 2 ? 'aldeana' : 'aldeano', semilla: 30 + i }), inicio: i => ({ x: 7.2, z: 9 + i * 1.5 }), semilla: 1922 });
    const luces = [[L.CAMPANA.x, L.CAMPANA.y], [L.TALLER.x + 0.8, L.TALLER.y], [L.FERIA.x, L.FERIA.y]].map(([x, z]) => { const l = new THREE.PointLight('#ffb35c', 0, 3.2, 1.6); l.position.set(x, alturaDe(x, z) + 0.9, z); raiz.add(l); return l; });

    /* la gente de la feria: los tres vendedores y dos visitantes, en el frío */
    const feriantes = [...PZ.SITIOS.feria.vendedores.map((s, k) => ({ s, p: persona(k % 2 ? 'aldeana' : 'aldeano', 50 + k) })), ...PZ.SITIOS.feria.visitantes.slice(0, 2).map((s, k) => ({ s, p: persona(k % 2 ? 'nina' : 'maestro', 56 + k) }))];

    /* ---------- EL SECRETO: el baul junto a su fuego chico, al borde derecho (noches de invierno, con el taller) ---------- */
    const baul = PZ.baulSecreto(K); baul.position.set(PZ.FIJOS.baul.x, alturaDe(PZ.FIJOS.baul.x, PZ.FIJOS.baul.z), PZ.FIJOS.baul.z); baul.rotation.y = PZ.FIJOS.baul.ry || 0; dyn.add(baul);
    let hallAntes = null;
    function secreto(t) {
      const ve = typeof baulVisibleSn === 'function' && baulVisibleSn();
      const hallado = typeof secretoHallado === 'function' && secretoHallado('baul');
      if (hallAntes === false && hallado) baul.userData.destello(t);
      hallAntes = hallado;
      baul.userData.actualizar(t, ve, hallado);
      if (!ve) return;
      secretoALaVista('baul');
      const q = baul.userData.toque, w = new THREE.Vector3(q.x, q.y, q.z); baul.updateMatrixWorld(); baul.localToWorld(w);
      tocable(w.x, w.z, { k: 'secreto', id: 'baul', x: w.x, y: w.z }, { rx: 26, ry: 22, dy: w.y * 39 });
      tocable(L.BAUL.x, L.BAUL.y, { k: 'baulSn' }, { rx: 30, ry: 22, dy: 30 });
    }

    /* ---------- por dónde se camina ---------- */
    let claveObst = '';
    const CIRC = [{ x: L.ESTANQUE.x, z: L.ESTANQUE.y, r: L.ESTANQUE.r + 0.1 }, { x: L.CLASE.x, z: L.CLASE.y + 0.15, r: 0.9 }];
    const RECTS = [rect(L.TEMPLO.x, L.TEMPLO.y, L.TEMPLO.w, L.TEMPLO.d, 0.05), rect(L.CHHATIMTALA.x, L.CHHATIMTALA.y, L.CHHATIMTALA.w, L.CHHATIMTALA.d, 0.05)];
    const enRect = (x, z) => RECTS.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
    function rehacerPaso() {
      mo.rehacerCaminos({ circulos: [...CIRC, ...(valle.puestos || [])], bloquea: (x, z) => (V.pisable ? !V.pisable(x, z) : false) || enRect(x, z) || L.enKhoai(x, z, -0.4) });
      paseo.rehacer();
    }

    /* ---------- Pratima Devi: entre el taller y la khoai; cuando señala algo cerca, da unos pasos hacia allá ---------- */
    const pf = { x: L.PRATIMA.x, z: L.PRATIMA.y, clave: '' };
    function pratimaVer(t, dt, e11, deNoche) {
      if (!ver(pratima, e11 && !deNoche)) return;
      const g = typeof consejoG !== 'undefined' && consejoG && consejoG.x != null ? consejoG : null;
      let mx = L.PRATIMA.x, mz = L.PRATIMA.y;
      if (g) { const dx = g.x - mx, dz = g.y - mz, D = Math.hypot(dx, dz) || 1, k = Math.min(1.2, D * 0.4) / D; mx += dx * k; mz += dz * k; if (L.enKhoai(mx, mz, -0.6)) { mx = L.PRATIMA.x; mz = L.PRATIMA.y; } }
      const dx = mx - pf.x, dz = mz - pf.z, D = Math.hypot(dx, dz), anda = D > 0.04;
      if (anda) { const s = Math.min(D, 0.5 * dt); pf.x += dx / D * s; pf.z += dz / D * s; }
      ubicar(pratima, pf.x, pf.z, anda ? { x: mx, y: mz } : g ? { x: g.x, y: g.y } : { x: L.KHOAI.centro.x, y: L.KHOAI.centro.y }, alturaDe(pf.x, pf.z));
      pratima.e.pose = anda ? 'andar' : g ? 'senal' : 'quieto'; animar(pratima, t, dt);
    }

    /* ---------- Tagore: vuelve de un viaje por el camino de Bolpur, espera, y se queda junto a la khoai ---------- */
    let tAntes = -1, tCamino = null;
    function tagoreVer(t, dt, e11, deNoche) {
      const est = e11 ? (S.tagore || 0) : 0;
      if (est === 2 && tAntes === 1 && nacimientosVivos) tCamino = { cola: mo.caminos.ruta({ x: L.ESPERA_TAGORE.x, z: L.ESPERA_TAGORE.y }, { x: L.LUGAR_TAGORE.x, z: L.LUGAR_TAGORE.y }), x: L.ESPERA_TAGORE.x, z: L.ESPERA_TAGORE.y };
      tAntes = est;
      if (!ver(tagore, est >= 1 && (!deNoche || est === 1))) return;
      let px = est === 1 ? L.ESPERA_TAGORE.x : L.LUGAR_TAGORE.x, pz = est === 1 ? L.ESPERA_TAGORE.y : L.LUGAR_TAGORE.y, anda = false, mira = { x: L.KHOAI.centro.x, y: L.KHOAI.centro.y };
      if (est === 2 && tCamino) { const c = tCamino, d = c.cola[0]; if (!d) tCamino = null; else { const dx = d.x - c.x, dz = d.z - c.z, D = Math.hypot(dx, dz); if (D < 0.05) c.cola.shift(); else { const s = Math.min(D, 0.5 * dt); c.x += dx / D * s; c.z += dz / D * s; } px = c.x; pz = c.z; anda = true; mira = { x: px + dx, y: pz + dz }; } }
      ubicar(tagore, px, pz, mira, alturaDe(px, pz)); tagore.e.pose = anda ? 'andar' : est === 2 && !deNoche ? (Math.floor(t * 0.2) % 2 ? 'narrar' : 'quieto') : 'quieto'; animar(tagore, t, dt);
      tocP(px, pz, { k: 'pensador', id: 'tagore' }, tagore);
    }

    /* ---------- cada cuadro ---------- */
    const tocar = (x, z, k, o) => tocable(x, z, { k }, o);
    function sincronizar(t, dt) {
      const e11 = S.era === 11, luz = luzDia(), noche = nocheCasa(), deNoche = noche > 0.5, oscuro = luz < 0.5;
      const est = mo.estacionHoy();
      if (valle.año) valle.año(est);
      const n01 = clamp01((0.6 - luz) / 0.35);
      if (valle.noche) valle.noche(n01);
      const lk = clamp01((0.55 - luz) / 0.25);
      luciernagas.userData.k = est.i === 1 || est.i === 2 ? smooth(lk) * 0.3 : 0; luciernagas.visible = luciernagas.userData.k > 0.01;

      // --- el templo (los vidrios se encienden por dentro al atardecer y de noche) y la campana de la escuela ---
      temploVer(n01, t);
      campana.visible = e11 && tiene(112);

      // --- las ranuras de los saberes ---
      for (const [id, i] of Object.entries(SABER_DE)) { const pz = PIEZA(i); if (pz) ranura(id, (tiene(i) ? llave(i) : 's') + '|' + etapa(i), () => oficio(i, () => pz.crear(K, etapa(i)))); }
      const clave = mo.claveRanuras();
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);

      // --- la khoai viva ---
      const H = e11 ? hoyosSn() : [];
      khoai.actualizar(H, est, t, { corros: !deNoche });
      if (valle.verdor) valle.verdor(Math.min(1, H.filter(h => h).length / 12));

      // --- los corros: la clase de la llegada bajo el chhatim; uno bajo cada árbol joven o grande de la khoai ---
      verCorro(clase, e11 && !deNoche, t, dt);

      // --- el riego: dos niños con cántaros entre el estanque y cada hoyo que lo pide (de día) ---
      const riegan = H.map((h, i) => h && h.riego > 0 ? i : -1).filter(i => i >= 0);
      regadores.forEach((r, k) => {
        const i = riegan[Math.floor(k / 2)], on = e11 && !deNoche && i !== undefined;
        r.alfa = on ? Math.min(1, r.alfa + dt * 1.2) : Math.max(0, r.alfa - dt * 1.2);
        if (!ver(r.p, r.alfa > 0.01) || i === undefined) return;
        const q = L.hoyoXY(i), u = ((tReal() / 9 + r.fase) % 1), ida = u < 0.5, f = smooth(ida ? u * 2 : 2 - u * 2);
        const ax = L.ESTANQUE.x + 0.5, az = L.ESTANQUE.y + 0.75, x = ax + (q.x - ax) * f, z = az + (q.y + 0.35 - az) * f;
        opacidad(r.p.obj, r.alfa); ubicar(r.p, x, z, ida ? { x: q.x, y: q.y } : { x: ax, y: az }, alturaDe(x, z)); r.p.e.pose = 'cargar'; animar(r.p, t, dt);
      });

      // --- la gente: Pratima, Tagore, los aldeanos ---
      pratimaVer(t, dt, e11, deNoche);
      tagoreVer(t, dt, e11, deNoche);
      const vis = !e11 ? 0 : deNoche ? 1 : Math.min(NVIS, 2 + Math.floor((S.alumnos || 0) / 40));
      paseo.paso(t, dt, vis, null, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) a.p.obj.position.y += alturaDe(a.p.obj.position.x, a.p.obj.position.z);

      // --- la feria de Poush (el frío, con el taller) y el secreto del baul ---
      const conFeria = e11 && tallerSnListo() && est.i === RITU_FERIA_SN;
      if (feria) { feria.visible = conFeria; if (conFeria && feria.userData.noche) feria.userData.noche(n01 > 0.5); }
      feriantes.forEach(({ s, p }, k) => { if (!ver(p, conFeria && (!deNoche || k < 2))) return; ubicar(p, s.x, s.y, s.mira, alturaDe(s.x, s.y)); p.e.pose = k < 3 ? 'quieto' : 'andar'; animar(p, t, dt); });
      secreto(t);

      // --- los tocables: el mundo y las piezas ---
      tocar(L.TEMPLO.x, L.TEMPLO.y + 1.2, 'temploSn', { rx: 60, ry: 30, dy: 90 });
      tocar(L.CHHATIMTALA.x, L.CHHATIMTALA.y + 0.4, 'chhatimSn', { rx: 34, ry: 22, dy: 70 });
      tocar(L.CLASE.x, L.CLASE.y + 0.15, 'claseSn', { rx: 26, ry: 16, dy: 26 });
      tocar(L.KHOAI.centro.x, L.KHOAI.centro.y, 'khoaiSn', { rx: 130, ry: 60, dy: 0 });
      tocar(L.ESTANQUE.x, L.ESTANQUE.y, 'estanqueSn', { rx: 26, ry: 14, dy: 0 });
      tocar(L.BOLPUR.x, L.BOLPUR.y, 'bolpurSn', { rx: 24, ry: 14, dy: 0 });
      if (conFeria) tocar(L.FERIA.x, L.FERIA.y, 'feriaSn', { rx: 40, ry: 22, dy: 30 });
      for (const [id, i] of Object.entries(SABER_DE)) if (FICHA_DE[id] && tiene(i)) { const s = L.SABERES[id]; tocar(s.x, s.y + 0.6, FICHA_DE[id], { rx: 40, ry: 24, dy: 40 }); }
      for (const r of Object.values(ranuras)) if (r.P && r.P.toc) for (const q of r.P.toc) tocP(q.x, q.y, { k: q.k }, q.p);

      // --- la noche: los faroles y las luces recogibles ---
      const n1 = 1 - luz;
      luces.forEach((l, i) => { l.intensity = oscuro && e11 && (i !== 2 || conFeria) ? n1 * 1.6 * (0.92 + 0.08 * Math.sin(t * 6 + i)) : 0; });
      mo.luces(t);
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y el globo de Tagore: el pase 2D ---------- */
    function superponer(t) {
      for (const [id, i] of Object.entries(SABER_DE)) { if (!tiene(i)) continue; const s = L.SABERES[id], p = P(s.x, s.y, 70); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 11) return;
      if ((S.tagore || 0) === 1 && typeof VISITAS !== 'undefined' && VISITAS.tagore) drawGlobo(L.ESPERA_TAGORE.x, L.ESPERA_TAGORE.y, t);
    }

    /* ---------- los rótulos de acción: lo que se toca en Santiniketan (la khoai, Tagore) ---------- */
    function rotulos(ancla, t, tocarEn) {
      const e11 = S.era === 11, sem = e11 ? (S.mats.semillas || 0) : 0;
      ancla('siembra', e11 && siembraAbierta() && sem >= 1 && [...Array(hoyosDisponiblesSn()).keys()].some(libreSn),   // con la khoai llena no hay qué plantar: el rótulo abría una ventana vacía (y detenía el tiempo)
        L.KHOAI.centro.x - 1.0, L.KHOAI.centro.y - 2.6, 30, `la khoai · plantar (🫘 ${sem})`, 'accion', () => abrirSiembra());
      const est = e11 ? (S.tagore || 0) : 0;
      ancla('recibir', est === 1 && typeof VISITAS !== 'undefined' && S.apr >= (VISITAS.tagore?.costo || 0), L.ESPERA_TAGORE.x + 0.6, L.ESPERA_TAGORE.y, 60, 'recibir a Tagore', 'accion', () => tocarEn(L.ESPERA_TAGORE.x, L.ESPERA_TAGORE.y));
    }

    const caras = { 'Pratima Devi': { ...PZ.opcionesJuegoSn({ tipo: 'pratima' }) }, 'Rabindranath Tagore': { ...PZ.opcionesJuegoSn({ tipo: 'tagore' }) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__sn = {
      hoyos: () => hoyosSn().map((h, i) => h ? { i, p: h.p, etapa: etapaArbolSn(h), riego: h.riego > 0, sombra: sombraSn(i) } : null),
      clase: () => ({ x: clase.cx, z: clase.cz, alfa: +clase.alfa.toFixed(2) }),
      templo: () => ({ etapa: temploE }),
      baul: () => ({ visible: !!baulVisibleSn(), toque: baul.userData.toque }),
      feria: () => !!(feria && feria.visible),
      piezas: () => Object.entries(ranuras).map(([k, r]) => [k, r.clave]),
    };
    return { quieto: valle.quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo };
  },
};
