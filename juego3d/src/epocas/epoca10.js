/* ============================================================
   epocas/epoca10
   La Época 10 (la escuela pública y obligatoria, 1850-1900, vista desde la Exposición Universal de París de 1889; en el viaje
   va entre New Lanark y el futuro) sobre el motor 3D. Como las otras: aquí vive lo de ESTA época (quién está dónde, su año,
   su noche y sus rótulos); el cómo lo pone motor3d.js. El mundo vive en src/exposicion/ (valle, piezas, maquetas); la
   geometría que comparte con el motor (09h-exposicion) está espejada en exposicion/lugares.js.
   LA COMPOSICIÓN: el tablero C de la hoja juego3d/bocetos/exposicion.html (elegido por el trío, docs/decisiones-trio-2026-11-29.md):
   la torre al centro, que CRECE CON EL RELOJ DE LAS LEYES (etapaTorreEx: el Campo de Marte vacío, los pies con andamios en
   1887, hasta la segunda plataforma en 1888, terminada y de fiesta con el Congreso de 1889; licencia declarada); el Palacio
   de las Artes Liberales y la escuela de Prusia a la derecha; la Escuela Normal, el kindergarten y el banco de Kergomard a
   la izquierda; la escuela de la ley al frente; el libro de lectura, el pabellón de Chile y el café al fondo; el pabellón
   argentino con el baúl de Sarmiento a la puerta; el Sena por la esquina del frente con el puente de Iéna y el muelle bajo.
   EL GESTO SE VE: cada normalista que egresa (S.esperanEx) es una persona con su maleta que espera en el patio de la Normal
   (de a dos con el ala de las maestras); el rótulo «la Escuela Normal · N esperan» abre #mapa; al mandarlo, camina al andén y
   se va en el trencito Decauville (etapa 3) o por el borde del oeste si su país va en tren, o baja al muelle y sube al vapor
   si va por mar. Los que manda la red de Sarmiento LLEGAN por el muelle y siguen. Los vapores van y vienen, la grúa baja las
   cajas de cuadernos y las luces 📓 nacen en el muelle. LO QUE SE VE SIN AVISO: los pupitres de las niñas vacíos en el aula
   de Prusia y en la escuela de la ley hasta que hay maestras; cuando la ley encuentra maestros en un país, una fiesta chica
   junto al puente con las banderas de ese país. El Palacio se abre como maqueta al tocarlo. EL SECRETO: una noche de verano,
   la lucarna del café encendida; al tocarla, la mesa bajo el farol con el librito de Macé, el mandil y el cartel de 1889.
   ============================================================ */
import * as THREE from 'three';
import { fundir } from '../kit.js';
import * as M from '../mundo.js';
import * as V from '../exposicion/valle.js';
import * as PZ from '../exposicion/piezas.js';
import * as L from '../exposicion/lugares.js';
import { S as MT, W as WT, G as GT } from '../exposicion/torre.js';
import { conActores } from '../piezas.js';
import { fase, tiene, niv, llave, Z2D } from '../motor3d.js';

/* ---------- dónde está cada cosa ---------- */
const SI = PZ.SITIOS, A = PZ.ANCLAS, F = PZ.FIJOS;
const PIEZA = i => PZ.PIEZAS.find(p => p.i === i);
const SABER_DE = { prusia: 69, normal: 70, kinder: 71, ley: 72, libro: 73, palacio: 74 };
const FICHA_DE = { prusia: 'prusiaEx', normal: 'normalEx', kinder: 'kinderEx', ley: 'leyEx', libro: 'lecturaEx', palacio: 'palacioEx' };
/* la etapa que se arma de cada saber: 0 el solar con su cartel mientras no se crea; creado, su nivel (al menos 1) */
const etapa = i => tiene(i) ? Math.max(1, Math.min(3, niv(i))) : 0;
/* el país del motor → su bandera de 1889 (maquetas.js) */
const BANDERA = { prusia: 'prusia', massachusetts: 'eeuu', japon: 'japon', uruguay: 'uruguay', inglaterra: 'inglaterra', francia: 'francia', argentina: 'argentina', chile: 'chile' };
const NVIS = 6;                                                   // los paseantes de día (cada persona con su tinta pesa ~4 mil triángulos)
const PIE = { c: MT * (WT(0) + GT(0)) / 2, r: MT * (WT(0) - GT(0)) / 2 + 0.12 };   // los cuatro pies de la torre: lo único que no se camina de su base
const ANDEN_X0 = 2.25;                                            // por donde se va a pie el que viaja en tren sin estación: el borde del oeste
const FIESTA = [{ x: 12.95, z: 13.95 }, { x: 13.95, z: 12.95 }];  // los dos mástiles de la fiesta, a los lados de la alameda, entre la torre y el puente
/* el muelle bajo: se baja por la rampa junto al puente (las pilas de cajas ocupan su medio: se pasa por el lado del agua) y se sube al
   vapor atracado; el A* llega solo a la cabeza de la rampa, lo demás es un tramo fijo */
const PORTON = { x: 4.9, z: 16.55 }, SALIDA_NORMAL = [{ x: 6.6, z: 16.8 }, { x: 7.7, z: 16.4 }];   // el portón del patio de la Normal y la salida al este
const RAMPA = { x: 14.55, z: 14.05 }, RAMPA_MEDIO = { x: 15.2, z: 13.79 }, ATRAQUE = { x: 15.77, z: 13.29 };
const SALIDA_RED = { x: 17.55, z: 9.22 };                         // los de la red siguen viaje por la cruzada del este
const smooth = k => k * k * (3 - 2 * k);
const lerp = (a, b, k) => a + (b - a) * k;
const tReal = () => performance.now() / 1000;
const clamp01 = v => Math.max(0, Math.min(1, v));

/* ---------- los rótulos que flotan sobre la gente (el país de los de la red, la fiesta) ---------- */
const TEX = new Map();
function texPalabra(txt, borde) {
  const k = txt + '|' + borde;
  if (!TEX.has(k)) {
    const fuente = '700 34px "Avenir Next","Nunito",sans-serif', med = document.createElement('canvas').getContext('2d'); med.font = fuente;
    const w = Math.ceil(med.measureText(txt).width + 50), h = 64, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    g.fillStyle = 'rgba(255,250,238,.96)'; g.strokeStyle = borde; g.lineWidth = 6;
    const r = 26; g.beginPath(); g.moveTo(r, 3); g.lineTo(w - r, 3); g.arcTo(w - 3, 3, w - 3, r, r); g.arcTo(w - 3, h - 3, w - r, h - 3, r); g.lineTo(r, h - 3); g.arcTo(3, h - 3, 3, r, r); g.arcTo(3, 3, r, 3, r); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3a2a16'; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 2);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.userData.a = w / h; TEX.set(k, t);
  }
  return TEX.get(k);
}
const sprite = (tex, esc, y) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); s.scale.set(esc * (tex.userData.a || 1), esc, 1); s.position.y = y; s.renderOrder = 10; s.visible = false; return s; };
const ponTexto = (s, tex, esc) => { s.material.map = tex; s.material.needsUpdate = true; s.scale.set(esc * (tex.userData.a || 1), esc, 1); };
/* el brillo del baúl que espera (la luz de una herencia) */
let TEX_HALO = null;
function texHalo() {
  if (TEX_HALO) return TEX_HALO;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(0.45, 'rgba(255,214,140,.45)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  TEX_HALO = new THREE.CanvasTexture(c); TEX_HALO.colorSpace = THREE.SRGBColorSpace; return TEX_HALO;
}
/* lo que se anima de un grupo (las banderas, el humo, la grúa), la lista armada la primera vez */
function animador(obj) { let l = null; return t => { if (!l) { l = []; obj.traverse(o => { if (o.userData.animar) l.push(o); }); } for (const o of l) o.userData.animar(t); }; }

export default {
  era: 10,
  nombre: 'París 1889',
  piezas: PZ.PIEZAS,
  construir(mo) {
    const { K, raiz, dyn, vivos, ranura, ranuras, ubicar, ver, animar, opacidad, tocP } = mo;
    /* la gente de 1889 (los párvulos a 0,8; los escolares a 0,85) */
    const persona = (op, extra, esc = op.tipo === 'parvulo' ? 0.72 : op.tipo === 'nino' || op.tipo === 'nina' ? 0.84 : 1) => {
      const p = mo.persona(PZ.opcionesJuegoEx(op), extra); p.base = p.obj.scale.x * esc; p.obj.scale.setScalar(p.base);
      if (op.maleta) PZ.conMaleta(K, p);
      return p;
    };
    mo.alturaLuces = (x, z) => V.alturaDe(x, z);
    if (typeof FICHAS_FIJAS !== 'undefined' && !FICHAS_FIJAS.palacioObraEx) FICHAS_FIJAS.palacioObraEx = { emoji: '🏗️', titulo: 'El Palacio de las Artes Liberales', rol: 'en obra', linea: 'Formigé lo levanta para la Exposición. Cuando se cree el Congreso de 1889, se abre: adentro, las secciones escolares de los países con sus vitrinas.' };
    if (typeof FICHAS_FIJAS !== 'undefined' && !FICHAS_FIJAS.chileEx) FICHAS_FIJAS.chileEx = { emoji: '🇨🇱', titulo: 'El pabellón de Chile', rol: 'en la Exposición de 1889', linea: 'Chile tuvo su pabellón propio en el Campo de Marte; después de la Exposición lo desarmaron y viajó a Santiago, donde sigue en pie.' };
    const oficio = (i, f) => conActores(fase(i) === 'meseta', f);
    L.verificarEspejo(PZ);

    /* ---------- lo que va a ocupar cada pieza (su etapa 3) y lo fijo: el valle no pone árboles ni parterres ahí ---------- */
    const R = V.RESERVAS; R.length = 0;
    for (const c of Object.values(PZ.CUERPOS)) { const [x0, z0, x1, z1] = c.caja; R.push({ x0: x0 - 0.15, x1: x1 + 0.15, z0: z0 - 0.15, z1: z1 + 0.15 }); }
    for (const [k, a] of Object.entries(A)) if (k !== 'torre') R.push({ x: a.x, z: a.y, r: 0.45 });
    /* lo fijo, ya puesto en el tablero: el muelle con sus cajas y la grúa (sobre el muelle bajo), la gabarra, el puente, los
       pabellones, el baúl, el café y el banco de Kergomard */
    const fijos = PZ.fijos(K), FU = fijos.userData;
    const hijo = f => fijos.children.find(o => Math.abs(o.position.x - f.x) < 0.01 && Math.abs(o.position.z - f.z) < 0.01);
    for (const f of [F.muelle, F.grua]) { const o = hijo(f); if (o) o.position.y = V.MUELLE_Y; }
    const caja3 = new THREE.Box3(), RECTS = [];
    for (const f of [F.argentina, F.chile, F.cafe]) { const o = hijo(f); if (!o) continue; o.updateMatrixWorld(true); caja3.setFromObject(o); const r = { x0: caja3.min.x, x1: caja3.max.x, z0: caja3.min.z, z1: caja3.max.z }; R.push({ ...r }); RECTS.push(r); }
    /* las pilas de cajas del muelle (a lo largo de la diagonal) y el pie de la grúa, en círculos: su caja recta tapaba el muelle entero */
    const CIRC = [{ x: F.grua.x, z: F.grua.z, r: 0.24 }, { x: F.bancoKergomard.x, z: F.bancoKergomard.z, r: 0.3 }];
    { const c = Math.cos(F.muelle.ry), s = Math.sin(F.muelle.ry); for (let u = -F.muelle.L / 2; u <= F.muelle.L / 2 + 0.01; u += 0.25) CIRC.push({ x: F.muelle.x + u * c, z: F.muelle.z - u * s, r: 0.27 }); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) CIRC.push({ x: L.TORRE.x + sx * PIE.c, z: L.TORRE.y + sz * PIE.c, r: PIE.r });
    for (let i = V.PARTERRES.length - 1; i >= 0; i--) { const p = V.PARTERRES[i]; if (V.reservado(p.x, p.z, 0.3)) V.PARTERRES.splice(i, 1); }   // el de (5,4, 3,4) caía en el pabellón de Chile

    /* ---------- el valle: el suelo, el Sena, el telón con Notre-Dame, los castaños, las farolas; el año y la noche ---------- */
    const valle = V.crearValle(K, vivos, { libre: () => true });
    fundir(K, valle.quieto);
    for (const o of [hijo(F.baul), hijo(F.grua), hijo(F.cafe)]) if (o) o.userData.vivo = true;   // el baúl aparece con la ley; la grúa se mueve; el café se esconde mientras la mesa del secreto ocupa su sitio
    const animFijos = animador(fijos);
    fundir(K, fijos);
    raiz.add(valle.quieto, fijos);
    const nubes = M.nubes(K, vivos); raiz.add(nubes.g);
    const luciernagas = M.luciernagas(vivos); raiz.add(luciernagas);
    const LUCES = [[F.cafe.x - 0.66, F.cafe.z + 0.95], [L.PATIO_NORMAL.x, L.PATIO_NORMAL.y - 0.3], [A.palacio.x, A.palacio.y], [F.muelle.x + 0.4, F.muelle.z - 0.4]];
    const luces = LUCES.map(([x, z]) => { const l = new THREE.PointLight('#ffc070', 0, 3.4, 1.6); l.position.set(x, 1.0, z); raiz.add(l); return l; });

    /* ---------- LA TORRE: entera desde la llegada ----------
       Luis abrió la llegada y preguntó «¿esto es París?» (2026-11-29): con el Campo de Marte vacío no se reconocía. La torre va
       terminada desde el primer minuto (como en 1889: lo que pedía el historiador); lo que crece con la época son el Palacio y los
       pabellones. Las etapas siguen en piezas.js: con TORRE_ENTERA = false vuelve a crecer con el reloj de las leyes */
    const TORRE_ENTERA = true;
    let torre = null, torreE = -1, torreNace = 0, animTorre = null;
    function torreVer(t) {
      const e = TORRE_ENTERA || S.era !== 10 ? 3 : etapaTorreEx();
      if (e !== torreE) {
        if (torre) { raiz.remove(torre); mo.liberar(torre); }
        torre = PZ.torreJuego(K, e); torre.position.set(L.TORRE.x, 0, L.TORRE.y); fundir(K, torre); raiz.add(torre); animTorre = animador(torre);
        torreNace = torreE >= 0 && nacimientosVivos ? performance.now() : 0; torreE = e;
      }
      if (torreNace) { const k = Math.min(1, (performance.now() - torreNace) / 1400), s = 1 + 1.7 * Math.pow(k - 1, 3) + 0.7 * Math.pow(k - 1, 2); torre.scale.set(1, Math.max(0.02, s), 1); if (k >= 1) { torre.scale.set(1, 1, 1); torreNace = 0; } }
      animTorre(t);
    }

    /* ---------- los vapores del Sena y la grúa que baja las cajas ---------- */
    const vapores = [0, 1].map(i => { const v = PZ.vaporJuego(K, i); dyn.add(v); return { v, anim: animador(v), fase: i * 0.5, periodo: 74 + i * 9 }; });
    const grua = (() => {
      const g = hijo(F.grua), giro = g && g.children.find(o => o.userData.animar);
      if (!giro) return { paso() {} };
      const carga = giro.children.find(o => o.isGroup && o.position.z > 0.8), cable = giro.children.find(o => o.isMesh && o.geometry.type === 'CylinderGeometry' && o.position.z > 0.8 && Math.abs(o.position.y - 0.85) < 0.2);
      const y0 = carga ? carga.position.y : 0, cy0 = cable ? cable.position.y : 0;
      let u = 0;
      giro.userData.animar = () => {};
      return {
        /* atracado: un vapor espera en el muelle → la grúa va y viene entre el agua y las pilas, y baja la caja en cada lado */
        paso(t, dt, atracado) {
          u = atracado ? u + dt / 9 : Math.max(0, u - dt / 9);
          const c = (t / 9) % 1, ida = atracado ? c : 0;
          giro.rotation.y = atracado ? -0.9 + 1.5 * smooth(ida < 0.5 ? ida * 2 : 2 - ida * 2) : Math.sin(t * 0.25) * 0.15;
          const baja = atracado ? Math.max(0, Math.sin(ida * Math.PI * 2 - Math.PI / 2)) : 0;
          if (carga) carga.position.y = y0 - 0.35 * baja;
          if (cable) { cable.scale.y = 1 + 1.4 * baja; cable.position.y = cy0 - 0.175 * baja; }
        },
      };
    })();

    /* ---------- los que siempre están ---------- */
    const MAESTROS = {
      prusia: { p: persona(PZ.maestro(3), { pose: 'narrar' }), s: SI.prusia.maestro, pose: 'narrar' },
      kinder: { p: persona(PZ.maestra(4), { pose: 'senal' }), s: SI.kinder.maestra, pose: 'senal' },
      ley: { p: persona(PZ.maestro(6, { barba: false }), { pose: 'senal' }), s: SI.ley.maestro, pose: 'senal' },
      libro: { p: persona(PZ.maestro(8), { pose: 'leer' }), s: SI.libro.librero, pose: 'leer' },
      normal: { p: persona(PZ.maestro(9, { barba: true }), { pose: 'quieto' }), s: SI.normal.patio[5], pose: 'quieto' },
    };
    const kerg = persona({ ...PZ.KERGOMARD }, { pose: 'sentado', asiento: SI.kergomard.asiento });
    const mozo = persona(PZ.mozo(2), { pose: 'quieto' });
    const clientes = [persona(PZ.dama(3), { pose: 'sentado', asiento: 0.18 }), persona(PZ.visitante(5), { pose: 'sentado', asiento: 0.18 })];
    const estibadores = [persona(PZ.estibador(1), { pose: 'cargar' }), persona(PZ.estibador(2), { pose: 'cargar' })];
    const paseo = mo.paseantes(NVIS, { opciones: i => PZ.opcionesJuegoEx(i % 3 === 0 ? PZ.dama(10 + i) : i % 3 === 1 ? PZ.visitante(20 + i) : PZ.visitante(31 + i * 2)), inicio: i => ({ x: 8.2 + (i % 4) * 0.9, z: 13.6 + Math.floor(i / 4) * 0.4 }), semilla: 1889 });
    const libroEn = p => { if (!p.sostener) return; const b = new THREE.Group(), q = K.malla(K.caja(0.09, 0.014, 0.12), '#3b68a6', { grosor: 0.002 }); b.add(q); b.rotation.x = -0.6; p.sostener(b, 'D'); };

    /* ---------- los escolares: los pupitres de Prusia (de a dos: el niño a la izquierda, la niña a la derecha), la fila de la
       escuela de la ley, la ronda del kindergarten, los lectores de los bancos ---------- */
    const ALUMNOS = [];
    const alumno = (op, extra) => { const p = persona(op, extra); ver(p, false); const a = { p, alfa: 0 }; ALUMNOS.push(a); return a; };
    const prusiaN = [0, 1, 2, 3].map(i => alumno(PZ.nino(40 + i), { pose: 'sentado' })), prusiaA = [0, 1, 2, 3].map(i => alumno(PZ.nina(50 + i), { pose: 'sentado' }));
    const leyN = [0, 1].map(i => alumno(PZ.nino(60 + i), { pose: 'quieto' })), leyA = [0, 1].map(i => alumno(PZ.nina(62 + i), { pose: 'quieto' }));
    const ronda = [0, 1, 2, 3, 4, 5].map(i => alumno(PZ.parvulo(70 + i), { pose: 'bailar' }));
    const lectores = [0, 1, 2, 3].map(i => { const a = alumno(i % 2 ? PZ.nina(80 + i) : PZ.nino(80 + i), { pose: 'sentado' }); libroEn(a.p); return a; });
    /* pone (o esconde, desvaneciéndolo) un escolar en su sitio */
    function sentar(a, s, on, t, dt, pose, mira) {
      a.alfa = on ? Math.min(1, a.alfa + dt * 1.5) : Math.max(0, a.alfa - dt * 1.5);
      if (!ver(a.p, a.alfa > 0.01) || !s) return;
      opacidad(a.p.obj, a.alfa);
      const m = mira || s.mira; ubicar(a.p, s.x, s.y, m, s.alto || 0);
      a.p.e.pose = pose; if (s.asiento !== undefined) a.p.e.asiento = s.asiento;
      animar(a.p, t, dt);
    }

    /* LAS NIÑAS (lo que se ve sin aviso): sin maestras esperan afuera, mirando el aula, y sus pupitres llevan una cinta roja; cuando
       hay maestras, caminan a su sitio y se sientan. La cinta se va con ellas */
    const ESPERA_NINAS = { prusia: [[13.75, 8.95], [14.0, 9.12], [14.25, 9.0], [13.9, 8.7]].map(([x, y]) => ({ x, y, alto: 0, mira: { x: PZ.CUERPOS.prusia.x, y: PZ.CUERPOS.prusia.y } })),
      ley: [[8.62, 16.62], [8.92, 16.74]].map(([x, y]) => ({ x, y, alto: 0, mira: { x: L.LEY.x - 0.8, y: L.LEY.y } })) };
    /* el cartel discreto de los que esperan («falta la maestra») y el rótulo corto de cuando entran, unos segundos */
    const cartelEspera = (x, z, alto) => { const s = sprite(texPalabra('·', '#b0895a'), 0.26, alto); s.position.set(x, alto, z); dyn.add(s); return { s, txt: '' }; };
    const decir = (c, txt, on) => { if (on && c.txt !== txt) { c.txt = txt; ponTexto(c.s, texPalabra(txt, '#b0895a'), 0.26); } c.s.visible = on; if (bajoIdeas(c.s)) c.s.visible = false; };
    /* ¿cae este rótulo del mundo bajo la columna de «Las ideas»? (escritorio; los sprites van debajo del HUD y se cortaban) */
    const bajoIdeas = s => { if (!s.visible || W < 700) return false; const id = document.getElementById('ideas'); if (!id || !id.offsetParent) return false; const r = id.getBoundingClientRect(), w = new THREE.Vector3(); s.getWorldPosition(w); const q = P(w.x, w.z, w.y * Z2D), mw = s.scale.x * 26 * zoom; return q.x - mw < r.right + 4 && q.y > r.top - 20 && q.y < r.bottom + 20; };
    const CARTEL = { prusia: cartelEspera(13.95, 9.0, 1.25), ley: cartelEspera(8.77, 16.68, 1.25), normal: cartelEspera(4.3, 16.8, 1.4) };
    const ENTRAN = { t: -99, antes: null };
    /* las que van a ser maestras, en la puerta de la Normal mientras no hay ala de las maestras */
    const ASPIRANTES = [[4.15, 16.78], [4.45, 16.86]].map(([x, z], i) => ({ p: persona(PZ.normalistaMujer(70 + i, { maleta: false }), { pose: 'quieto' }), espera: { x, y: z, alto: 0, mira: { x: L.NORMAL.x - 0.4, y: L.NORMAL.y - 1 } }, alfa: 0, pos: null }));
    ASPIRANTES.forEach(a => ver(a.p, false));
    function alumna(a, sitio, espera, on, dentro, t, dt, pose, k = 0) {
      if (dentro && tReal() - ENTRAN.t < k * 0.9) dentro = false;   // entran en fila, una detrás de otra
      a.alfa = on ? Math.min(1, a.alfa + dt * 1.5) : Math.max(0, a.alfa - dt * 1.5);
      if (!on && a.alfa <= 0.01) { a.pos = null; ver(a.p, false); return; }
      if (!sitio || !espera) { ver(a.p, false); return; }
      const meta = dentro ? sitio : espera;
      if (!a.pos) a.pos = { x: meta.x, z: meta.y };
      const dx = meta.x - a.pos.x, dz = meta.y - a.pos.z, D = Math.hypot(dx, dz);
      ver(a.p, true); opacidad(a.p.obj, a.alfa);
      if (D > 0.03) {
        const k = Math.min(1, 0.5 * dtR / D); a.pos.x += dx * k; a.pos.z += dz * k;
        ubicar(a.p, a.pos.x, a.pos.z, { x: a.pos.x + dx, y: a.pos.z + dz }, V.alturaDe(a.pos.x, a.pos.z)); a.p.e.pose = 'andar';
      } else {
        ubicar(a.p, meta.x, meta.y, meta.mira, meta.alto || 0); a.p.e.pose = dentro ? pose : 'quieto';
        if (meta.asiento !== undefined) a.p.e.asiento = meta.asiento;
      }
      animar(a.p, t, dt);
    }
    const cintas = [0, 1, 2, 3].map(() => { const g = new THREE.Group(); g.add(K.malla(K.caja(0.2, 0.016, 0.05), '#c8324a', { sinTinta: true })); const n = K.malla(K.esfera(0.025, 0.4), '#e0485e', { sinTinta: true }); n.scale.set(1.4, 0.6, 1); n.position.y = 0.01; g.add(n); g.visible = false; g.userData.vivo = true; dyn.add(g); return g; });

    /* ---------- por dónde se camina: el Campo de Marte, la alameda, el muelle bajo; las piezas, los pies de la torre y el agua no ---------- */
    let claveObst = '';
    const enRect = (x, z) => RECTS.some(r => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
    function rehacerPaso() {
      mo.rehacerCaminos({ circulos: [...CIRC, ...valle.puestos], bloquea: (x, z) => !V.pisable(x, z) || enRect(x, z) });
      paseo.rehacer();
    }

    /* ---------- LOS NORMALISTAS: los que esperan destino, los que se van y los que llega la red de Sarmiento ---------- */
    const ESPERAN = [], VIAJAN = [], vistos = new WeakSet();
    let semNorm = 0, cargado = false;
    const rutaA = (o, s) => { if (Math.hypot(o.x - s.x, o.z - s.z) < 1.6) return [{ x: s.x, z: s.z }];   // de cerca, derecho (el patio de la Normal queda dentro de su huella)
      const r = mo.caminos.ruta(o, s), u = r[r.length - 1]; if (!u || Math.hypot(u.x - s.x, u.z - s.z) > 0.05) r.push({ x: s.x, z: s.z }); return r; };
    function figura(mujer, x, z, alfa = 0) {
      const p = persona(mujer ? PZ.normalistaMujer(semNorm++) : PZ.normalista(semNorm++), { pose: 'exMaletaQuieto' });
      const f = { p, x, z, cola: [], alfa, vel: 0.62 + (semNorm % 4) * 0.04, rot: 0, sale: false, rotulo: null };
      p.obj.position.set(x, V.alturaDe(x, z), z); opacidad(p.obj, alfa);
      return f;
    }
    function soltar(f) { if (f.rotulo) f.rotulo.material.dispose(); dyn.remove(f.p.obj); mo.liberar(f.p.obj); }
    function andar(f, dt) {
      if (!f.cola.length) return false;
      const d = f.cola[0], dx = d.x - f.x, dz = d.z - f.z, D = Math.hypot(dx, dz);
      if (D < 0.04) { f.cola.shift(); return f.cola.length > 0; }
      const s = Math.min(D, f.vel * dt); f.x += dx / D * s; f.z += dz / D * s;
      let da = Math.atan2(dx, dz) - f.p.obj.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); f.p.obj.rotation.y += da * Math.min(1, dt * 8);
      f.p.obj.position.set(f.x, V.alturaDe(f.x, f.z), f.z);
      return true;
    }
    /* el lugar de la espera k (las parejas, juntas: la maestra un paso a la derecha) */
    const PATIO = SI.normal.patio;
    const lugarEspera = (k, j) => { const s = PATIO[k % (PATIO.length - 1)]; return { x: s.x + j * 0.26, z: s.y + j * 0.08, mira: s.mira }; };
    const PUERTA_NORMAL = { x: L.PATIO_NORMAL.x - 0.35, z: L.PATIO_NORMAL.y - 0.55 };
    function grupoNuevo(par, enPuerta) {
      const o = enPuerta ? PUERTA_NORMAL : lugarEspera(ESPERAN.length, 0);
      const G = { par, figs: [figura(false, o.x, o.z, enPuerta ? 0 : 1)] };
      if (par) G.figs.push(figura(true, o.x + 0.2, o.z, enPuerta ? 0 : 1));
      return G;
    }
    /* sale uno (o la pareja) para su país: al andén y al tren, por el borde del oeste o al muelle y al vapor */
    function salir(v) {
      const P = paisEx(v.p), G = ESPERAN.length ? ESPERAN.shift() : grupoNuevo(!!v.par, false);
      const estacion = etapa(70) >= 3 && ranuras.normal && ranuras.normal.P && ranuras.normal.P.tren;
      const modo = P.via === 'vapor' ? 'vapor' : estacion ? 'tren' : 'pie';
      if (modo === 'pie' && !tren.vistoPie) { tren.vistoPie = true; window.__focoEx = { t: tReal(), x: L.PATIO_NORMAL.x - 1.2, y: L.PATIO_NORMAL.y + 0.2, quieto: 6, forzar: true }; }   // sin estación todavía: la primera pareja que sale a pie hacia el tren, de cerca
      G.figs.forEach((f, j) => {
        /* la Normal entera es una huella para el A*: del patio se sale por el portón a mano, y al este por delante del edificio */
        const porton = { x: PORTON.x + j * 0.2, z: PORTON.z };
        if (modo === 'tren') f.cola = [porton, { x: SI.normal.anden[j].x, z: SI.normal.anden[j].y }];
        else if (modo === 'pie') f.cola = [porton, { x: ANDEN_X0, z: 16.75 + j * 0.2 }];
        else f.cola = [porton, ...SALIDA_NORMAL.map(q => ({ ...q })), ...rutaA(SALIDA_NORMAL[1], RAMPA), { ...RAMPA_MEDIO }, { x: ATRAQUE.x - j * 0.12, z: ATRAQUE.z + j * 0.12 }];
        f.modo = modo; f.sale = true; f.t0 = tReal();
        VIAJAN.push(f);
      });
    }
    /* llega uno de la red de Sarmiento: baja del vapor en el muelle y sigue viaje (con el nombre de su país encima un rato) */
    function llegaRed(v) {
      const f = figura(false, ATRAQUE.x, ATRAQUE.z, 0);
      f.cola = [{ ...RAMPA_MEDIO }, { ...RAMPA }, ...rutaA(RAMPA, SALIDA_RED)]; f.modo = 'red'; f.sale = true; f.t0 = tReal();
      const de = paisEx(v.de), a = paisEx(v.p);
      f.rotulo = sprite(texPalabra(`🌐 de ${de ? de.n : '?'} a ${a ? a.n : '?'}`, '#2f5aa0'), 0.42, 1.45); f.p.obj.add(f.rotulo);
      VIAJAN.push(f);
    }
    let tren = { u: 0, fase: 'anden', t0: 0 };
    /* el humo de la locomotora: bocanadas que suben y se abren mientras el tren espera, sale o vuelve */
    const BOCANADAS = [...Array(14)].map(() => { const m = new THREE.Mesh(K.esfera(0.1, 0.5), new THREE.MeshLambertMaterial({ color: '#efe9de', transparent: true, opacity: 0, depthWrite: false })); m.material.userData.propia = true; m.visible = false; m.userData.vivo = true; m.userData.t0 = -99; dyn.add(m); return m; });
    let humoSig = 0; const v3 = new THREE.Vector3();
    function humoTren(t, dt, P, echa) {
      if (echa && P && P.tren && P.tren.visible && (humoSig -= dt) <= 0) {
        humoSig = tren.fase === 'espera' ? 0.4 : 0.15;
        const b = BOCANADAS.find(q => tReal() - q.userData.t0 > 2.2);
        if (b) { P.tren.getWorldPosition(v3); b.userData.t0 = tReal(); b.userData.o = { x: v3.x + 0.35 * P.tren.scale.x, y: v3.y + 0.45, z: v3.z }; }
      }
      for (const b of BOCANADAS) {
        const u = (tReal() - b.userData.t0) / 2.2; b.visible = u >= 0 && u < 1; if (!b.visible) continue;
        b.position.set(b.userData.o.x - u * 0.3, b.userData.o.y + u * 0.7, b.userData.o.z - u * 0.15); b.scale.setScalar(0.7 + u * 2.2); b.material.opacity = 0.85 * (1 - u * u);
      }
    }
    function normalistas(t, dt, e10) {
      const lista = e10 && tiene(70) ? (S.esperanEx || []) : [];
      for (const v of (e10 ? S.viajesEx || [] : [])) if (!vistos.has(v)) { vistos.add(v); if (cargado && nacimientosVivos) { if (v.de) llegaRed(v); else salir(v); } }
      cargado = true;
      // los que egresan: salen por la puerta de la Normal y caminan a su lugar; si sobran (una partida cargada), se van
      while (ESPERAN.length < lista.length) ESPERAN.push(grupoNuevo(!!lista[ESPERAN.length].par, nacimientosVivos));
      while (ESPERAN.length > lista.length) { const G = ESPERAN.pop(); G.figs.forEach(soltar); }
      ESPERAN.forEach((G, k) => {
        if (G.par !== !!lista[k].par) { G.figs.forEach(soltar); ESPERAN[k] = G = grupoNuevo(!!lista[k].par, false); }
        G.figs.forEach((f, j) => {
          const s = lugarEspera(k, j), clave = s.x.toFixed(2) + s.z.toFixed(2);
          if (f.clave !== clave) { f.clave = clave; f.cola = rutaA({ x: f.x, z: f.z }, s); }
          f.alfa = Math.min(1, f.alfa + dt * 1.2); opacidad(f.p.obj, f.alfa);
          const anda = andar(f, dt);
          if (!anda) { f.p.obj.rotation.y = Math.atan2(s.mira.x - f.x, s.mira.y - f.z) + (j ? -0.5 : 0.25); f.p.obj.position.set(f.x, V.alturaDe(f.x, f.z), f.z); }
          f.p.e.pose = anda ? 'exMaleta' : 'exMaletaQuieto'; animar(f.p, t, dt);
          if (f.alfa > 0.5) tocable(f.x, f.z, { k: 'normalEx' }, { rx: 9, ry: 20, dy: 20 });   // un toque claro sobre ellos; las luces de los cuadernos (y lo accionable) les ganan
        });
      });
      // los que viajan: llegan a su punto, suben (al tren, al vapor) o se van del tablero
      for (let i = VIAJAN.length - 1; i >= 0; i--) {
        const f = VIAJAN[i], anda = andar(f, dt);
        if (!anda && !f.cola.length) {
          if (f.modo === 'tren' && tren.fase === 'anden') { tren.fase = 'espera'; tren.t0 = tReal(); if (!tren.visto) { tren.visto = true; window.__focoEx = { t: tReal(), x: L.ANDEN.x - 1.4, y: L.ANDEN.y - 0.4, quieto: 11, forzar: true }; } }   // la primera partida, entera (2 s en el andén y 7 de salida, en segundos reales)
          if (f.modo !== 'tren' || tren.fase === 'sale') f.alfa -= dt * 1.4;
          f.p.e.pose = 'exMaletaQuieto';
        } else { f.alfa = Math.min(1, f.alfa + dt * 1.2); f.p.e.pose = 'exMaleta'; }
        if (f.rotulo) { f.rotulo.visible = f.alfa > 0.3 && tReal() - f.t0 < 12; if (bajoIdeas(f.rotulo)) f.rotulo.visible = false; }
        if (f.alfa <= 0 || tReal() - f.t0 > 90 || !e10) { soltar(f); VIAJAN.splice(i, 1); continue; }
        opacidad(f.p.obj, Math.max(0, f.alfa)); animar(f.p, t, dt);
      }
      // el trencito: espera a que suban (2 s), sale, se pierde por el oeste y vuelve al andén
      const P = ranuras.normal && ranuras.normal.P;
      if (P && P.tren) {
        const d = tReal() - tren.t0;
        if (tren.fase === 'espera' && d > (tren.primera === undefined ? (tren.primera = true, 4.5) : tren.primera ? 4.5 : 2)) {
          tren.primera = false;
          tren.fase = 'sale'; tren.t0 = tReal();
          if (typeof sfx !== 'undefined' && sfx.silbato) sfx.silbato('tren');

        }
        else if (tren.fase === 'sale') { tren.u = clamp01(d / 7); if (d > 7) { tren.fase = 'fuera'; tren.t0 = tReal(); } }
        else if (tren.fase === 'fuera' && d > 12) { tren.fase = 'vuelve'; tren.t0 = tReal(); }
        else if (tren.fase === 'vuelve') { tren.u = 1 - clamp01(d / 7); if (d > 7) { tren.fase = 'anden'; tren.u = 0; } }
        PZ.moverTren(P, tren.u);
        humoTren(t, dt, P, tren.fase === 'sale' || tren.fase === 'vuelve' || tren.fase === 'espera');
      } else { tren = { u: 0, fase: 'anden', t0: 0, visto: tren.visto, vistoPie: tren.vistoPie }; humoTren(t, dt, null, false); }
    }

    /* ---------- LA FIESTA: cuando la ley encuentra maestros en un país, sus banderas a la cabeza del puente y gente que celebra ---------- */
    const fiesta = { hasta: -1, pais: null, banderas: [], gente: [persona(PZ.dama(14), { pose: 'bailar' }), persona(PZ.visitante(15), { pose: 'bailar' }), persona(PZ.nino(16), { pose: 'bailar' }), persona(PZ.nina(17), { pose: 'bailar' })], rotulo: null };
    fiesta.gente.forEach(p => ver(p, false));
    fiesta.rotulo = sprite(texPalabra('·', '#d69a2a'), 0.5, 2.0); fiesta.rotulo.position.set((FIESTA[0].x + FIESTA[1].x) / 2, 2.1, (FIESTA[0].z + FIESTA[1].z) / 2); dyn.add(fiesta.rotulo);
    let encAntes = null, leyAntes = null;
    function empezarFiesta(k) {
      fiesta.banderas.forEach(b => { dyn.remove(b); mo.liberar(b); }); fiesta.banderas = [];
      fiesta.banderas = FIESTA.map((q, i) => { const b = PZ.banderaMastil(K, BANDERA[k] || 'francia', { h: 1.7, ancho: 0.5, semilla: i * 1.7 }); b.position.set(q.x, 0, q.z); b.traverse(o => { o.userData.vivo = true; }); dyn.add(b); b.userData.anim = animador(b); return b; });
      const P = paisEx(k); ponTexto(fiesta.rotulo, texPalabra(`📜 ${P ? P.n : k}: la ley encuentra maestros`, '#2f7a3a'), 0.42);
      fiesta.hasta = tReal() + 22; fiesta.t0 = tReal(); fiesta.pais = k;   // en segundos reales: a ×5 también se alcanza a mirar
      window.__focoEx = { t: tReal(), x: (FIESTA[0].x + FIESTA[1].x) / 2, y: (FIESTA[0].z + FIESTA[1].z) / 2, quieto: 12 };   // un momento clave: la cámara se acerca (ui3d, marcas)
    }
    function fiestaVer(t, dt, e10) {
      if (e10) {
        const enc = S.encuentraEx || 0, ley = { ...(S.leyVistaEx || {}) };
        if (encAntes !== null && enc > encAntes && nacimientosVivos) { const k = Object.keys(ley).find(q => (ley[q] || 0) > ((leyAntes && leyAntes[q]) || 0)); if (k) empezarFiesta(k); }
        encAntes = enc; leyAntes = ley;
      }
      const on = e10 && tReal() < fiesta.hasta, k = on ? Math.min(1, (tReal() - fiesta.t0) / 0.8, (fiesta.hasta - tReal()) / 1.5) : 0;
      fiesta.banderas.forEach(b => { b.visible = on; if (on) { b.scale.setScalar(Math.max(0.02, smooth(clamp01(k)))); b.userData.anim(t); } });
      if (!on && fiesta.banderas.length && tReal() > fiesta.hasta + 2) { fiesta.banderas.forEach(b => { dyn.remove(b); mo.liberar(b); }); fiesta.banderas = []; }
      fiesta.rotulo.visible = on && k > 0.3; if (bajoIdeas(fiesta.rotulo)) fiesta.rotulo.visible = false;
      const cx = (FIESTA[0].x + FIESTA[1].x) / 2 + 0.1, cz = (FIESTA[0].z + FIESTA[1].z) / 2 + 0.1;
      fiesta.gente.forEach((p, i) => {
        if (!ver(p, on)) return;
        const a = tReal() * 0.6 + i * Math.PI / 2, x = cx + Math.sin(a) * 0.42, z = cz + Math.cos(a) * 0.42;
        opacidad(p.obj, clamp01(k)); ubicar(p, x, z, { x: cx, y: cz }, 0); p.e.pose = 'bailar'; animar(p, tReal(), dtR);
      });
    }

    /* ---------- EL PALACIO ABIERTO: se arma la primera vez que se toca el Palacio (con el Congreso creado) ---------- */
    const VIS0 = new WeakMap();
    function ocultar(g, v) {
      if (!g || (g.visible === v && VIS0.has(g))) return;
      g.visible = v; g.traverse(o => { if (!o.isMesh) return; if (!VIS0.has(o)) VIS0.set(o, o.visible); o.visible = v && VIS0.get(o); });
      VIS0.set(g, true);
    }
    const MQ = PZ.MAQUETAS.palacio;
    let palacio = null, palHasta = -1, palAbierto = false, visitantes = [];
    function palacioVer(t, dt, abre) {
      if (abre && !palacio) {
        palacio = PZ.palacioAbierto(K); palacio.scale.setScalar(MQ.esc); palacio.position.set(MQ.x, 0, MQ.z); raiz.add(palacio); ocultar(palacio, false);
        visitantes = SI.palacioAbierto.slice(0, 6).map((s, i) => ({ s, p: persona(i % 2 ? PZ.dama(90 + i) : i === 2 ? PZ.delegado(91) : PZ.visitante(92 + i), { pose: 'quieto' }) }));
      }
      if (abre && !palAbierto) { window.__focoEx = { t: tReal(), x: MQ.x - 0.6, y: MQ.z + 1.4 }; palHasta = Math.max(palHasta, tReal() + 12); }
      palAbierto = abre;
      const P = ranuras.palacio && ranuras.palacio.P; if (P) ocultar(P.obj, !abre);
      if (palacio) ocultar(palacio, abre);
      visitantes.forEach(({ s, p }, i) => { if (!ver(p, abre)) return; ubicar(p, s.x, s.y, s.mira, s.alto); p.e.pose = i % 3 === 1 ? 'senal' : 'quieto'; animar(p, t, dt); });
      if (abre) palacio.userData.anim(t, dt);
    }

    /* ---------- EL SECRETO: la lucarna del café, encendida tenue una noche de verano; al tocarla, la mesa bajo el farol ---------- */
    const ventana = PZ.ventanaSecreto(K); ventana.position.set(SI.ventana.x, SI.ventana.alto, SI.ventana.y); dyn.add(ventana);
    const MS = PZ.MAQUETAS.secreto;
    let mesa = null, mesaAbierta = false, mesaHallada = -1, hallAntes = null;
    const cafe = hijo(F.cafe);
    const enMesa = v => v && new THREE.Vector3(MS.x + v.x * MS.esc, v.y * MS.esc, MS.z + v.z * MS.esc);
    /* LA NOCHE DE VERANO: el año cambia de estación a medianoche (estacionCruda), así que el verano se lleva media noche al empezar y
       media al terminar: cuentan las dos noches enteras (la última de la primavera y la primera del otoño) */
    const nocheDeVerano = luz => { if (luz >= 0.45) return false; const e = estacion(); return e.i === 1 || (e.i === 0 && e.f > 0.6) || (e.i === 2 && e.f < 0.4); };
    function secreto(t, luz, e10) {
      const hallado = typeof secretoHallado === 'function' && secretoHallado('liga');
      if (hallAntes === false && hallado) { ventana.userData.destello(t); if (mesa) mesa.userData.destello(t); if (mesaAbierta) mesaHallada = tReal(); }
      hallAntes = hallado;
      if (mesaAbierta && !mesa) { mesa = PZ.mesaSecreto(K); mesa.scale.setScalar(MS.esc); mesa.position.set(MS.x, 0.004, MS.z); raiz.add(mesa); ocultar(mesa, false); }
      if (mesa) ocultar(mesa, mesaAbierta);
      if (cafe) cafe.visible = !mesaAbierta;
      { const P = ranuras.palacio && ranuras.palacio.P, m = P && P.obj.getObjectByName('mastiles'); if (m) m.visible = !mesaAbierta; }
      if (mesaAbierta) {
        mesa.userData.actualizar(t, true, hallado);
        for (const v of Object.values(mesa.userData.toques)) { const w = enMesa(v); tocable(w.x, w.z, { k: 'secreto', id: 'liga', x: w.x, y: w.z }, { rx: Math.max(26, 20 / zoom), ry: Math.max(22, 18 / zoom), dy: w.y * Z2D }); }
      }
      const ve = e10 && nocheDeVerano(luz) && !mesaAbierta;
      ventana.userData.actualizar(t, ve, hallado);
      if (!ve) return;
      secretoALaVista('liga');
      tocable(SI.ventana.x, SI.ventana.y, { k: 'cafeEx' }, { rx: Math.max(24, 20 / zoom), ry: Math.max(22, 20 / zoom), dy: SI.ventana.alto * Z2D });   // un blanco de 36 px o más en cualquier zoom, a la altura real de la lucarna
    }

    /* ---------- los delegados del Congreso de 1889: llegan por la cruzada del este al Palacio y conversan en la escalinata (o bajo la
       marquesina de la sala del congreso, etapa 3) ---------- */
    const delegados = [0, 1, 2].map(i => ({ p: persona(PZ.delegado(i * 2 + 1), { pose: 'quieto' }), x: 0, z: 0, cola: [], vel: 0.55, alfa: 0, clave: null }));
    delegados.forEach(d => ver(d.p, false));
    let congresoAntes = null;
    function delegadosVer(t, dt, e10, deNoche) {
      const hay = e10 && tiene(74), llegan = congresoAntes === false && hay && nacimientosVivos;
      congresoAntes = hay;
      const spots = etapa(74) >= 3 ? SI.palacio.marquesina : SI.palacio.escalinata;
      delegados.forEach((d, i) => {
        const s = spots[i % spots.length], clave = hay && !deNoche ? s.x + ',' + s.y : null;
        if (clave !== d.clave) {
          if (clave && llegan) { d.x = 17.5; d.z = 9.22 + i * 0.25; d.alfa = 0; d.cola = [...rutaA({ x: d.x, z: d.z }, { x: 13.65, z: 6.75 }), { x: s.x, z: s.y }]; }
          else if (clave) { d.x = s.x; d.z = s.y; d.cola = []; }
          d.clave = clave;
        }
        d.alfa = clave ? Math.min(1, d.alfa + dt * 1.2) : Math.max(0, d.alfa - dt * 1.2);
        if (!ver(d.p, d.alfa > 0.01)) return;
        opacidad(d.p.obj, d.alfa);
        const anda = andar(d, dt);
        if (!anda) { ubicar(d.p, d.x, d.z, i === 1 ? { x: spots[0].x, y: spots[0].y } : s.mira, s.alto || 0); d.p.e.pose = i === 1 ? 'senal' : (Math.floor(t * 0.3 + i) % 2 ? 'narrar' : 'quieto'); }
        else d.p.e.pose = 'andar';
        animar(d.p, t, dt);
      });
    }

    /* ---------- Kergomard: en su banco junto al kindergarten; cuando señala algo, se levanta y da unos pasos hacia allá ---------- */
    const KB = { x: SI.kergomard.x, z: SI.kergomard.y };
    const kf = { p: kerg, x: KB.x, z: KB.z, cola: [], vel: 0.5, clave: 'banco' };
    function kergomardVer(t, dt, e10, deNoche) {
      if (!ver(kerg, e10 && !deNoche)) return;
      const g = typeof consejoG !== 'undefined' && consejoG && consejoG.x !== undefined ? consejoG : null;
      let meta = null;
      if (g) { const dx = g.x - KB.x, dz = g.y - KB.z, D = Math.hypot(dx, dz) || 1, k = Math.min(1.3, D * 0.5) / D; meta = { x: KB.x + 0.35 + dx * k, z: KB.z + 0.25 + dz * k }; }
      const clave = meta ? meta.x.toFixed(1) + meta.z.toFixed(1) : 'banco';
      if (clave !== kf.clave) { kf.clave = clave; kf.cola = rutaA({ x: kf.x, z: kf.z }, meta || KB); }
      const anda = andar(kf, dt);
      if (anda) kerg.e.pose = 'andar';
      else if (meta) { kerg.e.pose = 'senal'; kerg.obj.rotation.y = Math.atan2(g.x - kf.x, g.y - kf.z); kerg.obj.position.set(kf.x, V.alturaDe(kf.x, kf.z), kf.z); }
      else { ubicar(kerg, KB.x, KB.z, SI.kergomard.mira, 0); kf.x = KB.x; kf.z = KB.z; kerg.e.pose = 'sentado'; kerg.e.asiento = SI.kergomard.asiento; }
      animar(kerg, t, dt);
    }

    /* ---------- el baúl de Sarmiento: aparece con la ley, a la puerta del pabellón argentino; brilla mientras espera ---------- */
    const baul = hijo(F.baul);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    halo.position.set(F.baul.x, 0.3, F.baul.z); halo.scale.setScalar(0.9); halo.renderOrder = 9; dyn.add(halo);
    let baulAbierto = false;
    function abrirBaul() {
      if (!baul || baulAbierto) return; baulAbierto = true;
      const media = o => o.isMesh && o.geometry && o.geometry.parameters && Math.abs((o.geometry.parameters.thetaLength || 0) - Math.PI) < 1e-3;
      const lb = baul.children.find(o => o.isGroup);
      baul.children.filter(media).forEach(o => { o.visible = false; });
      const tapa = K.malla(K.caja(0.46, 0.2, 0.02), '#4a2a18', { grosor: 0.0015 }); tapa.position.set(0, 0.3, -0.15); tapa.rotation.x = -0.35; baul.add(tapa);
      const forro = K.malla(K.caja(0.42, 0.012, 0.23), '#7a2e35', { sinTinta: true }); forro.position.set(0, 0.2, 0); baul.add(forro);
      if (lb) { lb.position.set(0.02, 0.215, 0.02); lb.rotation.set(-0.08, 0.2, 0); }
    }
    function baulVer(t, e10) {
      const est = e10 ? (S.sarmiento || 0) : 0;
      if (est >= 2) abrirBaul();
      if (baul) baul.visible = est >= 1;
      halo.visible = est === 1; if (halo.visible) halo.material.opacity = 0.45 + 0.2 * Math.sin(t * 2.2);
      if (est >= 1) tocable(F.baul.x, F.baul.z, { k: 'pensador', id: 'sarmiento' }, { rx: 24, ry: 18, dy: 16 });
    }

    /* ---------- cada cuadro ---------- */
    const tocar = (x, z, k, o) => tocable(x, z, { k }, o);
    let tR0 = tReal(), dtR = 0;
    function sincronizar(t, dt) {
      dtR = Math.min(0.1, tReal() - tR0); tR0 = tReal();
      const e10 = S.era === 10, luz = luzDia(), noche = nocheCasa(), deNoche = noche > 0.5, oscuro = luz < 0.5;
      valle.año(mo.estacionHoy());
      const n01 = clamp01((0.6 - luz) / 0.35);
      valle.noche(n01);
      const lk = clamp01((0.55 - luz) / 0.25);
      luciernagas.userData.k = estacion().i === 1 ? smooth(lk) * 0.2 : 0; luciernagas.visible = luciernagas.userData.k > 0.01;

      // --- la torre y las ranuras de los saberes (con su solar mientras no se crean) ---
      torreVer(t);
      PZ.faro(torre, n01, t);
      for (const [id, i] of Object.entries(SABER_DE)) ranura(id, (tiene(i) ? llave(i) : 's') + '|' + etapa(i), () => oficio(i, () => PIEZA(i).crear(K, etapa(i))));
      const clave = mo.claveRanuras() + '|' + torreE;
      if (clave !== claveObst) { claveObst = clave; rehacerPaso(); }
      mo.animarRanuras(t, dt);
      animFijos(t);

      // --- los vapores y la grúa ---
      let atracado = false;
      for (const q of vapores) { const r = PZ.moverVapor(q.v, t, { periodo: q.periodo, fase: q.fase }); if (r.atracado) atracado = true; const fuera = Math.max(q.v.position.x, q.v.position.z) - 17.2; if (fuera > 0) { const k = clamp01(1 - fuera / 0.9); q.v.scale.multiplyScalar(Math.max(0.001, k)); q.v.visible = r.visible && k > 0.02; } if (q.v.visible) q.anim(t); }   // fuera del tablero no se navega: se desvanece en el borde
      grua.paso(t, dt, atracado);

      // --- los tocables: las piezas y el mundo ---
      for (const [id, i] of Object.entries(SABER_DE)) { const a = A[id]; tocar(a.x, a.y - 0.25, id === 'palacio' && !tiene(74) ? 'palacioObraEx' : FICHA_DE[id], { rx: id === 'palacio' ? 70 : 44, ry: 26, dy: a.alto * 40 }); }
      tocar(A.torre.rotulo.x, A.torre.rotulo.y, 'torreEx', { rx: 40, ry: 30, dy: 120 });
      tocar(A.muelle.x, A.muelle.y, 'muelleEx', { rx: 34, ry: 20, dy: 20 });
      tocar(A.argentina.x, A.argentina.y, 'pabellonEx', { rx: 40, ry: 26, dy: 40 });
      tocar(A.chile.x, A.chile.y, 'chileEx', { rx: 34, ry: 24, dy: 50 });
      tocar(16.9, 14.2, 'senaEx', { rx: 30, ry: 14, dy: -10 });
      tocar(F.puente.x, F.puente.z, 'ienaEx', { rx: 26, ry: 14, dy: 6 });
      tocar(7.4, 11.6, 'campoEx', { rx: 26, ry: 18, dy: 0 });
      { const nd = V.ZONAS.telon.notreDame; tocar(nd.x, nd.z, 'notredameEx', { rx: 26, ry: 22, dy: 40 }); }

      // --- el gesto: los normalistas, la fiesta, el baúl ---
      normalistas(t, dt, e10);
      fiestaVer(t, dt, e10);
      baulVer(t, e10);

      // --- los escolares: Prusia y la ley (las niñas, con maestras), la ronda, los lectores (de día) ---
      const conNinas = e10 && typeof maestrasEx === 'function' && maestrasEx(), dia = e10 && !deNoche;
      const asP = tiene(69) ? PZ.asientosPrusia(etapa(69)) : [];
      prusiaN.forEach((a, k) => sentar(a, asP[k * 2], dia && tiene(69) && k * 2 < asP.length, t, dt, 'sentado'));
      if (ENTRAN.antes === false && conNinas && nacimientosVivos) ENTRAN.t = tReal();
      ENTRAN.antes = e10 ? conNinas : null;
      const entran = tReal() - ENTRAN.t < 7;
      prusiaA.forEach((a, k) => alumna(a, asP[k * 2 + 1], ESPERA_NINAS.prusia[k], dia && tiene(69) && k * 2 + 1 < asP.length, conNinas, t, dt, 'sentado', k));
      decir(CARTEL.prusia, entran ? 'entran las niñas' : 'falta la maestra', dia && tiene(69) && (!conNinas || entran));
      ASPIRANTES.forEach((a, k) => alumna(a, { x: PUERTA_NORMAL.x, y: PUERTA_NORMAL.z, alto: 0, mira: { x: L.NORMAL.x, y: L.NORMAL.y - 1 } }, a.espera, dia && tiene(70) && (!conNinas || entran), conNinas, t, dt, 'quieto', k));
      decir(CARTEL.normal, entran ? 'entran las maestras' : 'falta el ala de las maestras', dia && tiene(70) && (!conNinas || entran));
      cintas.forEach((c, k) => { const s = asP[k * 2 + 1]; c.visible = !!s && tiene(69) && !conNinas && e10; if (c.visible) { c.position.set(s.x, (s.alto || 0) + (s.asiento || 0.15) + 0.012, s.y); c.rotation.y = Math.PI / 4; } });
      const LI = SI.ley.lista;
      leyN.forEach((a, k) => sentar(a, LI[k * 2], dia && tiene(72), t, dt, 'quieto'));
      leyA.forEach((a, k) => alumna(a, LI[k * 2 + 1], ESPERA_NINAS.ley[k], dia && tiene(72), conNinas, t, dt, 'quieto', k));
      decir(CARTEL.ley, entran ? 'entran las niñas' : 'falta la maestra', dia && tiene(72) && (!conNinas || entran));
      const CO = SI.kinder.corro, e71 = etapa(71);
      ronda.forEach((a, k) => {
        let s = null, pose = 'quieto';
        if (e71 >= 3) { const an = t * 0.35 + k / ronda.length * Math.PI * 2; s = { x: CO.x + Math.sin(an) * CO.r, y: CO.y + Math.cos(an) * CO.r * 0.85, alto: 0 }; s.mira = { x: s.x + Math.cos(an), y: s.y - Math.sin(an) }; pose = 'bailar'; }
        else if (e71 === 2) { s = SI.kinder.dones[k]; pose = 'sentado'; }
        else if (e71 === 1) { s = SI.kinder.cantero[k]; pose = 'agachado'; }
        sentar(a, s, dia && tiene(71) && !!s, t, dt, pose);
      });
      lectores.forEach((a, k) => sentar(a, SI.libro.bancos[k], dia && etapa(73) >= 3, t, dt, 'sentado'));

      // --- los maestros, cada uno con su saber dominado; Kergomard ---
      for (const [id, m] of Object.entries(MAESTROS)) {
        const i = SABER_DE[id], on = e10 && tiene(i) && fase(i) === 'meseta' && !deNoche;
        if (!ver(m.p, on)) continue;
        ubicar(m.p, m.s.x, m.s.y, m.s.mira, m.s.alto || 0); m.p.e.pose = m.pose; animar(m.p, t, dt); tocP(m.s.x, m.s.y, { k: 'docente', i: Object.keys(MAESTROS).indexOf(id) }, m.p);
      }
      kergomardVer(t, dt, e10, deNoche);
      delegadosVer(t, dt, e10, deNoche);

      // --- el muelle: los estibadores (de día); el café: el mozo y dos en la terraza (hasta tarde) ---
      const MU = SI.muelle;
      estibadores.forEach((p, i) => { const s = i ? MU.grua : { x: 16.83, y: 12.16, mira: { x: F.muelle.x, y: F.muelle.z } }; if (!ver(p, e10 && !deNoche)) return; ubicar(p, s.x, s.y, s.mira, V.alturaDe(s.x, s.y)); p.e.pose = i ? (atracado ? 'cargar' : 'quieto') : 'cargar'; animar(p, t, dt); });
      const tarde = noche < 0.9;
      if (ver(mozo, e10 && tarde && !mesaAbierta)) { const s = SI.cafe.mozo; ubicar(mozo, s.x, s.y, s.mira, 0); mozo.e.pose = 'quieto'; animar(mozo, t, dt); }
      clientes.forEach((p, i) => { const s = SI.cafe.mesas[i * 2 + 2]; if (!ver(p, e10 && tarde && !mesaAbierta)) return; ubicar(p, s.x, s.y, s.mira, 0); p.e.pose = 'sentado'; p.e.asiento = s.asiento; animar(p, t, dt); });

      // --- las maquetas: el Palacio abierto (mientras su ficha está abierta, y 8 s después) y la mesa del secreto ---
      const fa = typeof fichaActiva !== 'undefined' && fichaActiva ? String(fichaActiva) : '';
      if (e10 && tiene(74) && fa.startsWith('palacioEx')) palHasta = Math.max(palHasta, tReal() + 8);
      palacioVer(t, dt, e10 && tiene(74) && tReal() < palHasta);
      if (e10 && fa.startsWith('cafeEx') && !mesaAbierta) { mesaAbierta = true; window.__focoEx = { t: tReal(), x: MS.x, y: MS.z + 0.2, zoom: 3.2, mientras: () => mesaAbierta }; }
      const tarjeta = fa.startsWith('cafeEx') || fa.startsWith('secreto') || (() => { const m = document.getElementById('secreto'); return !!(m && getComputedStyle(m).display !== 'none'); })();
      if (mesaAbierta && (!e10 || (fa && !tarjeta) || (mesaHallada > 0 && tReal() - mesaHallada > 6) || (!tarjeta && !nocheDeVerano(luz)))) { mesaAbierta = false; mesaHallada = -1; }
      secreto(t, luz, e10);

      // --- los paseantes: damas y caballeros por la alameda y bajo la torre (de noche, pocos, bajo los faroles) ---
      const vis = !e10 ? 0 : deNoche ? 2 : Math.min(NVIS, 3 + Math.floor((S.alumnos || 0) / 30));
      paseo.paso(t, dt, vis, null, a => ({ k: 'alumno', i: a.i + 3 }));
      for (const a of paseo.lista) if (a.p.obj.visible) {
        const o = a.p.obj.position; o.y += V.alturaDe(o.x, o.z);
        if (mesaAbierta && Math.abs(o.x - MS.x) < 2.6 && o.z > MS.z - 2.6 && o.z < MS.z + 1.6) a.p.obj.visible = false;   // la mesa va al doble de la escala: nadie de tamaño de tablero detrás de ella
      }

      // --- la noche: los faroles de la Normal, el café, el Palacio y el muelle; las luces (las del muelle bajo, a su altura) ---
      const n1 = 1 - luz;
      luces.forEach((l, i) => { l.intensity = oscuro ? n1 * 1.8 * (0.92 + 0.08 * Math.sin(t * 6 + i)) : 0; });
      mo.luces(t);
      for (const g of dyn.children) if (g.userData.halo) { const h = V.alturaDe(g.position.x, g.position.z); if (h < 0) g.position.y = h; }
      for (const n of colectibles) { const h = V.alturaDe(n.x, n.y); if (h < 0) { const b = -h * Z2D / (2 * T2Y); tocable(n.x + b, n.y + b, { k: 'colectible', node: n }); } }
      vivos.forEach(f => f(t, dt));
      return { luz, brasa: 0 };
    }

    /* ---------- el estado de cada saber y el globo del baúl: el pase 2D ---------- */
    function superponer(t) {
      for (const [id, i] of Object.entries(SABER_DE)) { if (!tiene(i)) continue; const a = A[id], p = P(a.x, a.y, a.alto * 46); estadoTec(i, { x: p.x, y: p.y }, t); }
      if (S.era !== 10) return;
      if ((S.sarmiento || 0) === 1 && typeof VISITAS !== 'undefined' && VISITAS.sarmiento) drawGlobo(L.ESPERA_SARMIENTO.x, L.ESPERA_SARMIENTO.y, t);
    }

    /* ---------- los rótulos de acción: lo que se toca en la Exposición ---------- */
    const RN = { x: 7.1, y: 16.6 };                               // el rótulo de la Normal: su ala del este, hacia el centro del tablero
    function rotulos(ancla, t, tocarEn) {
      const e10 = S.era === 10, N = e10 && tiene(70) ? esperanEx() : 0, abierta = e10 && typeof normalExAbierta === 'function' && normalExAbierta();
      const pares = N ? (S.esperanEx || []).filter(q => q.par).length : 0;
      ancla('mapa', abierta && N > 0, RN.x, RN.y, A.normal.alto * 46 + (tReal() - ENTRAN.t < 7 ? 80 : 0), `la Escuela Normal · ${N === 1 ? (pares ? 'una pareja espera' : 'uno espera') : N + ' esperan'}`, 'accion', () => abrirMapa());
      { // el punto del suelo que cae arriba a la derecha de la pantalla, bajo el HUD (la inversa de P): el botón no pisa la mesa
        const sx = W - 90, sy = (W < 700 ? 262 : 172), a = (sx - ox) / (T2X * zoom), b = (sy - oy) / (T2Y * zoom);
        ancla('cerrarMesa', e10 && mesaAbierta && mesaHallada < 0, (a + b) / 2, (b - a) / 2, 0, '✕ cerrar la mesa', 'progreso', () => { mesaAbierta = false; });
      }
      const est = e10 ? (S.sarmiento || 0) : 0;
      ancla('recibir', est === 1 && typeof VISITAS !== 'undefined' && S.apr >= (VISITAS.sarmiento?.costo || 0), L.ESPERA_SARMIENTO.x, L.ESPERA_SARMIENTO.y, 40, 'recibir el baúl de Sarmiento', 'accion', () => tocarEn(L.ESPERA_SARMIENTO.x, L.ESPERA_SARMIENTO.y));
    }

    /* las caras de quienes firman la consejera en esta época */
    const caras = { 'Pauline Kergomard': { ...PZ.opcionesJuegoEx(PZ.KERGOMARD) } };
    if (typeof MODO_LAB !== 'undefined' && MODO_LAB) window.__ex = {
      esperan: () => ESPERAN.map(G => ({ par: G.par, figs: G.figs.map(f => ({ x: +f.x.toFixed(2), z: +f.z.toFixed(2), alfa: +f.alfa.toFixed(2), cola: f.cola.length, a: f.cola[0] && [+f.cola[0].x.toFixed(2), +f.cola[0].z.toFixed(2)] })) })),
      viajan: () => VIAJAN.map(f => ({ modo: f.modo, x: +f.x.toFixed(2), z: +f.z.toFixed(2), alfa: +f.alfa.toFixed(2), cola: f.cola.length })),
      tren: () => ({ ...tren }),
      torre: () => ({ etapa: torreE, faro: !!(torre && torre.userData.faro && torre.userData.faro.visible) }),
      palacio: () => ({ abierto: palAbierto, hasta: +(palHasta - tReal()).toFixed(1) }),
      mesa: () => ({ abierta: mesaAbierta, ventana: ventana.visible, toques: mesa ? Object.fromEntries(Object.entries(mesa.userData.toques).map(([k, v]) => [k, enMesa(v).toArray().map(n => +n.toFixed(2))])) : null }),
      fiesta: () => ({ on: tReal() < fiesta.hasta, pais: fiesta.pais }),
      alumnos: () => ALUMNOS.filter(a => a.p.obj.visible).length,
      kergomard: () => ({ x: +kf.x.toFixed(2), z: +kf.z.toFixed(2), pose: kerg.e.pose }),
      abrirPalacio: () => { palHasta = tReal() + 12; },
      fiestaDe: k => empezarFiesta(k),
      gente: () => { let n = 0; dyn.traverse(o => { if (o.isSkinnedMesh && o.visible && !o.userData.tinta) { let v = true, q = o; while (q) { if (!q.visible) { v = false; break; } q = q.parent; } if (v) n++; } }); return n; },
    };
    return { quieto: valle.quieto, nubes, sincronizar, superponer, rotulos, caras, aprendices: paseo };
  },
};
