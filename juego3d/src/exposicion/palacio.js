/* ============================================================
   exposicion/palacio · fila 2 de la hoja: EL PALACIO DE LAS ARTES LIBERALES (docs/era10-plan.md, la hoja de bocetos)
   El palacio de Jean-Camille Formigé en el Campo de Marte (1889), donde la instrucción pública mostraba aulas, cuadernos y
   mapas (clases 6, 7 y 8 del catálogo). A escala de juego: ~5,4 × 2,8 baldosas de huella, la galería a 1,45 de alto, los
   pabellones de esquina a 1,9 y la cúpula hasta ~3,9 con la linterna. El frente mira a +z y el costado visible a +x.
   - El palacio cerrado: la galería de arcadas de hierro pintado de azul con sus vidrieras, el friso de terracota y
     mayólica, la cornisa con sus remates dorados, la bóveda de vidrio de la nave con sus costillas azules (se ve entera
     en el costado, con el abanico de vidrio), los cuatro pabellones de esquina con su cúpula cuadrada de cerámica y el
     pórtico central con el gran arco, el letrero y la cúpula de cerámica esmaltada turquesa, azul y oro.
   - Por etapas (el saber «el Congreso de 1889»): 1 en obra (el esqueleto de hierro, las costillas de la cúpula sin
     cerámica, los pabellones a medio subir con su andamio, la grúa); 2 terminado, con las banderas de los países en la
     cornisa y las vitrinas a la vista por el gran arco; 3 con la sala del congreso (el hemiciclo de vidrio del costado),
     los delegados, la pancarta del congreso y la gran bandera sobre la cúpula.
   - El palacio abierto como maqueta: sin techo ni fachada del frente, las vitrinas por país (Japón con su pared de
     trabajos de alumnos, Francia, Estados Unidos, Argentina, Chile y Bélgica), pupitres, mapas murales, globos,
     cuadernos apilados y visitantes.
   - El aula modelo de 1889 como pabellón propio, abierta por el frente.
   Exporta palacio(K, { etapa }), palacioAbierto(K), aulaModelo(K) y las piezas sueltas (pabellon, pupitre2, vitrina, globo,
   pilaCuadernos, cartelPais, banderaPais, abaco, estufa) para el juego; FILA y opciones(K) para la hoja.
   ============================================================ */
import * as THREE from 'three';
import { EX, pon, caja, propia, r2, O, h3, fundir, textura, matRep, celosia, suelo, parterre, farola, banco, castano, bandera, grua, gente, persona, animarTodo, matCaliza, matZinc } from './comun.js';

export const FILA = {
  titulo: '2 · El Palacio de las Artes Liberales', lista: true, propio: true,
  sub: 'el palacio de Formigé (1889), donde la instrucción pública mostraba aulas, cuadernos y mapas: cerrado y por etapas, abierto como maqueta, y el aula modelo como pabellón propio. La gente mide 1',
};

/* ---------- la paleta propia: el hierro azul de la armadura, el estuco, la madera de las aulas ---------- */
export const PZ = {
  azul: '#4f7fb5', azulL: '#78a3cf', azulD: '#365c8a', azulS: '#28466c',
  estuco: '#efe5cc', estucoL: '#f7f0de', estucoD: '#ddd0b1', corte: '#f4ecd8',
  hueco: '#3b3430', huecoL: '#544a42', parquet: '#c49a68', pizarron: '#2c3530',
  roble: '#a77a4c', robleD: '#7a5532', robleL: '#c89a68', tinta: '#1d1c22', laton: '#c9a24a',
};

/* ---------- las texturas ---------- */
const AR = (g, x0, x1, y0, yArr, yBase) => { const r = (x1 - x0) / 2; g.beginPath(); g.moveTo(x0, yBase); g.lineTo(x0, yArr); g.arc(x0 + r, yArr, r, Math.PI, 0); g.lineTo(x1, yBase); g.closePath(); };
/* la vidriera de una arcada: el arco de vidrio con su montante azul, las enjutas de estuco con el medallón de cerámica */
const texVano = () => textura('pal-vano', 64, 128, (g, w, h) => {
  g.fillStyle = PZ.estuco; g.fillRect(0, 0, w, h);
  g.fillStyle = PZ.estucoD; g.fillRect(0, h - 10, w, 10);
  AR(g, 6, w - 6, 0, 34, h - 10); g.fillStyle = PZ.azul; g.fill();
  AR(g, 10, w - 10, 0, 34, h - 12); g.fillStyle = '#3f5568'; g.fill();
  g.fillStyle = 'rgba(190,215,230,0.35)'; g.beginPath(); g.moveTo(14, 110); g.lineTo(26, 40); g.lineTo(32, 40); g.lineTo(20, 110); g.fill();
  g.strokeStyle = PZ.azulL; g.lineWidth = 2;
  g.beginPath(); g.moveTo(w / 2, 12); g.lineTo(w / 2, h - 12); for (const y of [56, 82]) { g.moveTo(10, y); g.lineTo(w - 10, y); } g.stroke();
  g.beginPath(); for (const a of [0.25, 0.5, 0.75]) { g.moveTo(w / 2, 34); g.lineTo(w / 2 + Math.cos(Math.PI + a * Math.PI) * 22, 34 + Math.sin(Math.PI + a * Math.PI) * 22); } g.stroke();
  g.fillStyle = '#2b3b4a'; g.fillRect(12, h - 32, w - 24, 20);   // el zócalo de la vidriera (la puerta, abajo)
  g.strokeStyle = PZ.azul; g.strokeRect(12, h - 32, w - 24, 20);
  for (const x of [5, w - 5]) { g.fillStyle = EX.oro; g.beginPath(); g.arc(x, 12, 6, 0, 7); g.fill(); g.fillStyle = EX.turquesa; g.beginPath(); g.arc(x, 12, 4, 0, 7); g.fill(); }
}, { repetir: true });
/* el friso de terracota con las placas de mayólica (turquesa, azul y oro) */
const texFriso = () => textura('pal-friso', 128, 32, (g, w, h) => {
  g.fillStyle = EX.terracota; g.fillRect(0, 0, w, h);
  g.fillStyle = EX.oro; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3);
  g.fillStyle = '#a95f3b'; g.fillRect(0, 3, w, 2); g.fillRect(0, h - 5, w, 2);
  for (let i = 0; i < 2; i++) {
    const x = i * 64;
    g.fillStyle = EX.oroD; g.fillRect(x + 6, 7, 34, 18); g.fillStyle = EX.turquesa; g.fillRect(x + 8, 9, 30, 14);
    g.fillStyle = EX.turquesaL; g.fillRect(x + 8, 9, 30, 3);
    g.fillStyle = '#f2e2a8'; for (const dx of [14, 23, 32]) { g.beginPath(); g.arc(x + dx, 16, 3, 0, 7); g.fill(); }
    g.fillStyle = EX.azulCer; g.beginPath(); g.arc(x + 52, 16, 8, 0, 7); g.fill();
    g.fillStyle = EX.oroL; g.beginPath(); g.arc(x + 52, 16, 3.5, 0, 7); g.fill();
  }
}, { repetir: true });
/* la cerámica esmaltada de las cúpulas: escamas turquesa y azules en hiladas, bandas de oro y los nervios */
const texCeram = () => textura('pal-ceram', 64, 64, (g, w, h) => {
  g.fillStyle = EX.azulCerD; g.fillRect(0, 0, w, h);
  for (let f = 0; f < 8; f++) for (let i = -1; i < 9; i++) {
    const x = i * 8 + (f % 2) * 4, y = f * 8;
    g.fillStyle = [EX.turquesa, EX.turquesaL, EX.azulCer, EX.turquesa, EX.turquesaD, EX.azulCer, EX.turquesaL, EX.turquesa][f];
    g.beginPath(); g.arc(x + 4, y + 2, 4, 0, Math.PI); g.fill();
  }
  g.fillStyle = EX.oro; g.fillRect(0, 22, w, 3); g.fillRect(0, 50, w, 4);
  g.fillStyle = EX.oroD; g.fillRect(0, 25, w, 1); g.fillRect(0, 0, 3, h);
  g.fillStyle = EX.oroL; g.fillRect(1, 0, 1, h);
}, { repetir: true });
/* el vidrio de la bóveda, en paños con su reflejo, entre las barras */
const texVidrio = () => textura('pal-vidrio', 64, 64, (g, w, h) => {
  g.fillStyle = PZ.azulD; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ['#9fb8c8', '#a9c2d0', '#93adbf', '#b4cad6'][(i + j * 3) % 4]; g.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(3, 3, 3, 10); g.fillRect(35, 19, 3, 10);
}, { repetir: true });
/* el abanico de vidrio del tímpano (el medio disco del extremo de la bóveda) */
const texAbanico = () => textura('pal-abanico', 128, 64, (g, w, h) => {
  g.fillStyle = '#93adbf'; g.fillRect(0, 0, w, h);
  g.strokeStyle = PZ.azul; g.lineWidth = 3;
  for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2 + Math.cos(a) * w, h - Math.sin(a) * w); g.stroke(); }
  for (const r of [20, 40]) { g.beginPath(); g.arc(w / 2, h, r, Math.PI, 0); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(30, 30, 4, 18);
});
/* el tambor de la cúpula: estuco claro con sus ojos de buey y pilastras azules */
const texTambor = () => textura('pal-tambor', 64, 32, (g, w, h) => {
  g.fillStyle = PZ.estucoL; g.fillRect(0, 0, w, h);
  g.fillStyle = EX.turquesaD; g.fillRect(0, 0, w, 4); g.fillStyle = EX.oro; g.fillRect(0, h - 4, w, 4);
  for (const x of [16, 48]) { g.fillStyle = PZ.azul; g.beginPath(); g.arc(x, 17, 8, 0, 7); g.fill(); g.fillStyle = '#3f5568'; g.beginPath(); g.arc(x, 17, 6, 0, 7); g.fill(); }
  g.fillStyle = PZ.azulD; g.fillRect(0, 4, 3, h - 8); g.fillRect(31, 4, 3, h - 8);
}, { repetir: true });
/* un letrero de texto (el nombre del palacio, la pancarta, los carteles de los países) */
function texTexto(clave, texto, { w = 256, h = 32, fondo = EX.azulCer, color = EX.oroL, borde = EX.oro, fuente = 'bold 19px Georgia, serif' } = {}) {
  return textura('pal-t-' + clave, w, h, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, w, h);
    if (borde) { g.strokeStyle = borde; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4); }
    g.fillStyle = color; g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'middle';
    let f = parseInt(fuente.match(/(\d+)px/)[1], 10); while (g.measureText(texto).width > w - 14 && f > 7) { f--; g.font = fuente.replace(/\d+px/, f + 'px'); }
    g.fillText(texto, w / 2, h / 2 + 1);
  });
}
/* las banderas de los países de la Exposición (las que tenían sección escolar) */
const PAISES = {
  francia: (g, w, h) => { [EX.azul, EX.blanco, EX.rojo].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 3, 0, w / 3 + 1, h); }); },
  japon: (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202f'; g.beginPath(); g.arc(w / 2, h / 2, h * 0.3, 0, 7); g.fill(); },
  argentina: (g, w, h) => { ['#74acdf', '#f6f3ea', '#74acdf'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 3, w, h / 3 + 1); }); g.fillStyle = '#e8b33a'; g.beginPath(); g.arc(w / 2, h / 2, 3.5, 0, 7); g.fill(); },
  eeuu: (g, w, h) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#f6f3ea' : '#b8323a'; g.fillRect(0, i * h / 13, w, h / 13 + 1); } g.fillStyle = '#2f3f7a'; g.fillRect(0, 0, w * 0.42, h * 7 / 13); g.fillStyle = '#f6f3ea'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) g.fillRect(2 + i * 5, 2 + j * 5, 2, 2); },
  chile: (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h / 2); g.fillStyle = '#d52b1e'; g.fillRect(0, h / 2, w, h / 2); g.fillStyle = '#1c3f94'; g.fillRect(0, 0, h / 2, h / 2); g.fillStyle = '#f6f3ea'; g.beginPath(); g.arc(h / 4, h / 4, 2.5, 0, 7); g.fill(); },
  belgica: (g, w, h) => { ['#26231f', '#f2cd2e', '#d33a2f'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 3, 0, w / 3 + 1, h); }); },
  suiza: (g, w, h) => { g.fillStyle = '#d52b1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f3ea'; g.fillRect(w / 2 - 3, h / 2 - 9, 6, 18); g.fillRect(w / 2 - 9, h / 2 - 3, 18, 6); },
  mexico: (g, w, h) => { ['#2f7a43', '#f6f3ea', '#c8303a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 3, 0, w / 3 + 1, h); }); g.fillStyle = '#8a6a3a'; g.beginPath(); g.arc(w / 2, h / 2, 3, 0, 7); g.fill(); },
  brasil: (g, w, h) => { g.fillStyle = '#2f8a4a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2cd2e'; g.beginPath(); g.moveTo(w / 2, 3); g.lineTo(w - 4, h / 2); g.lineTo(w / 2, h - 3); g.lineTo(4, h / 2); g.fill(); g.fillStyle = '#2f4f9a'; g.beginPath(); g.arc(w / 2, h / 2, 6, 0, 7); g.fill(); },
  ru: (g, w, h) => { g.fillStyle = '#2b3f7e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f6f3ea'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke(); g.strokeStyle = '#c8303a'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#f6f3ea'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h / 2 - 5, w, 10); g.fillStyle = '#c8303a'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillRect(0, h / 2 - 3, w, 6); },
};
export const texBandera = pais => textura('pal-bandera-' + pais, 48, 32, PAISES[pais] || PAISES.francia);
/* la pared de trabajos de alumnos de Japón: hojas con caligrafía y dibujos, en filas */
const texTrabajos = () => textura('pal-trabajos', 128, 96, (g, w, h) => {
  g.fillStyle = '#7a5532'; g.fillRect(0, 0, w, h); g.fillStyle = '#a77a4c'; g.fillRect(3, 3, w - 6, h - 6);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
    const x = 6 + i * 17, y = 6 + j * 22, s = h3(i, j, 3);
    g.fillStyle = s < 0.3 ? '#f4ecd6' : s < 0.6 ? '#efe2c2' : '#f8f2e4'; g.fillRect(x, y, 14, 19);
    if (s < 0.55) { g.fillStyle = '#1d1c22'; for (let k = 0; k < 3; k++) g.fillRect(x + 4 + k * 3, y + 3, 1.5, 12 - k * 2); }
    else { g.fillStyle = ['#c8202f', '#3b68a6', '#4b8a4a', '#d6a93e'][(i + j) % 4]; g.beginPath(); g.arc(x + 7, y + 9, 4, 0, 7); g.fill(); g.fillStyle = '#4b8a4a'; g.fillRect(x + 3, y + 14, 8, 2); }
  }
});
/* el mapa mural del mundo (el planisferio de las escuelas: los dos hemisferios) */
const texMundo = () => textura('pal-mundo', 128, 80, (g, w, h) => {
  g.fillStyle = '#efe4c6'; g.fillRect(0, 0, w, h);
  for (const cx of [34, 94]) {
    g.fillStyle = '#a9cbd8'; g.beginPath(); g.arc(cx, 42, 28, 0, 7); g.fill(); g.strokeStyle = '#6b5643'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#d9c47a';
    const B = cx < 64 ? [[-12, -18, 10, 9], [-6, 4, 7, 14]] : [[-14, -16, 14, 8], [-4, -2, 8, 13], [12, 10, 7, 5]];
    for (const [x, y, rx, ry] of B) { g.beginPath(); g.ellipse(cx + x, 42 + y, rx, ry, 0.3, 0, 7); g.fill(); }
    g.fillStyle = '#b5c98a'; g.beginPath(); g.ellipse(cx + (cx < 64 ? -10 : 8), 30, 5, 3, 0, 0, 7); g.fill();
  }
  g.fillStyle = '#3a2a1e'; g.font = 'bold 8px Georgia'; g.textAlign = 'center'; g.fillText('MAPPEMONDE', w / 2, 9);
});
/* el mapa mural de Francia (el de Vidal-Lablache, 1885): la costa, los ríos, los departamentos, París en rojo */
const FR = [[0.42, 0.04], [0.55, 0.08], [0.6, 0.16], [0.8, 0.22], [0.84, 0.3], [0.78, 0.42], [0.8, 0.52], [0.86, 0.66], [0.82, 0.78], [0.66, 0.86], [0.56, 0.84], [0.46, 0.96], [0.3, 0.92], [0.22, 0.86], [0.26, 0.72], [0.2, 0.52], [0.06, 0.4], [0.04, 0.32], [0.2, 0.3], [0.3, 0.22], [0.34, 0.12]];
const texFrancia = () => textura('pal-francia', 96, 96, (g, w, h) => {
  g.fillStyle = '#efe4c6'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9d4dc'; g.fillRect(4, 12, w - 8, h - 16);
  g.beginPath(); FR.forEach(([x, y], i) => { const X = 8 + x * (w - 16), Y = 14 + y * (h - 20); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath();
  g.fillStyle = '#e9d9a0'; g.fill(); g.strokeStyle = '#6b5643'; g.lineWidth = 1.5; g.stroke();
  g.save(); g.clip(); g.strokeStyle = 'rgba(160,110,80,0.5)'; g.lineWidth = 0.7;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(8 + i * 10, 14); g.lineTo(14 + i * 9, h); g.stroke(); g.beginPath(); g.moveTo(0, 20 + i * 9); g.lineTo(w, 26 + i * 8); g.stroke(); }
  g.fillStyle = '#c7b07a'; g.beginPath(); g.ellipse(68, 74, 9, 6, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(40, 86, 12, 3, 0, 0, 7); g.fill();
  g.restore();
  g.strokeStyle = '#3b68a6'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(46, 32); g.quadraticCurveTo(54, 40, 52, 30); g.moveTo(52, 34); g.quadraticCurveTo(36, 50, 22, 50); g.moveTo(66, 50); g.lineTo(62, 82); g.stroke();
  g.fillStyle = '#c8202f'; g.beginPath(); g.arc(52, 32, 2.6, 0, 7); g.fill();
  g.fillStyle = '#3a2a1e'; g.font = 'bold 9px Georgia'; g.textAlign = 'center'; g.fillText('FRANCE', w / 2, 10);
});
/* el cuadro del sistema métrico (la ley de 1837 hizo obligatorio el sistema métrico; las láminas murales lo enseñaban en el aula) */
const texMetrico = () => textura('pal-metrico', 96, 128, (g, w, h) => {
  g.fillStyle = '#f2ead2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b5643'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4);
  g.fillStyle = '#3a2a1e'; g.font = 'bold 9px Georgia'; g.textAlign = 'center'; g.fillText('SYSTÈME', w / 2, 13); g.fillText('MÉTRIQUE', w / 2, 23);
  g.fillStyle = '#c8202f'; g.fillRect(10, 32, w - 20, 6); g.fillStyle = '#f2ead2'; for (let i = 0; i < 10; i++) g.fillRect(10 + i * 7.6, 32, 1, 3);
  g.fillStyle = '#3a2a1e'; g.font = '7px Georgia'; g.fillText('MÈTRE', w / 2, 47);
  g.fillStyle = '#c9a24a'; g.fillRect(16, 56, 20, 22); g.fillStyle = '#a67c27'; g.fillRect(16, 56, 20, 4); g.fillStyle = '#3a2a1e'; g.fillText('LITRE', 26, 88);
  g.fillStyle = '#5f5d5c'; g.beginPath(); g.moveTo(58, 78); g.lineTo(62, 60); g.lineTo(78, 60); g.lineTo(82, 78); g.fill(); g.fillStyle = '#3a2a1e'; g.fillText('KILO', 70, 88);
  g.strokeStyle = '#4b8a4a'; g.lineWidth = 2; g.strokeRect(14, 96, 26, 22); g.fillStyle = '#3a2a1e'; g.fillText('ARE', 27, 125);
  g.fillStyle = '#3b68a6'; g.beginPath(); g.arc(70, 106, 9, 0, 7); g.fill(); g.fillStyle = '#3a2a1e'; g.fillText('FRANC', 70, 125);
});
/* el pizarrón con la lección escrita en tiza */
const texPizarron = () => textura('pal-pizarron', 128, 64, (g, w, h) => {
  g.fillStyle = PZ.pizarron; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(10, 8, 50, 30);
  g.fillStyle = '#ecebe2'; g.font = 'italic 10px Georgia'; g.fillText('Leçon de choses', 8, 14);
  g.font = '9px Georgia'; g.fillText('1 m = 10 dm = 100 cm', 8, 30); g.fillText('25 + 17 = 42', 8, 44); g.fillText('La France est notre patrie.', 8, 58);
  g.strokeStyle = '#ecebe2'; g.lineWidth = 1; g.strokeRect(96, 12, 22, 22); g.beginPath(); g.moveTo(96, 34); g.lineTo(107, 12); g.lineTo(118, 34); g.stroke();
});
/* el globo terráqueo */
const texGlobo = () => textura('pal-globo', 64, 32, (g, w, h) => {
  g.fillStyle = '#9ec3d4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d9c47a'; for (const [x, y, rx, ry] of [[12, 10, 7, 5], [16, 21, 4, 7], [36, 10, 9, 5], [38, 20, 5, 6], [52, 22, 4, 3]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(80,60,40,0.35)'; g.lineWidth = 0.6; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 8, 0); g.lineTo(i * 8, h); g.stroke(); } for (const y of [8, 16, 24]) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
});
const texParquet = () => textura('pal-parquet', 64, 64, (g, w, h) => {
  for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) { g.fillStyle = ['#c49a68', '#b98f5e', '#cfa673', '#bf9463'][(i + j * 3) % 4]; g.fillRect(i * 32 + (j % 2) * 16 - 16, j * 8, 32, 8); g.fillRect(i * 32 + (j % 2) * 16 + 16, j * 8, 32, 8); }
  g.fillStyle = 'rgba(90,60,30,0.3)'; for (let j = 0; j < 8; j++) g.fillRect(0, j * 8, w, 1);
}, { repetir: true });

/* ---------- utilidades ---------- */
const lamina = (K, mat, w, h) => new THREE.Mesh(propia(new THREE.PlaneGeometry(w, h)), mat);
const bx = (g, K, w, h, d, color, x, y, z, o = O(0.003)) => pon(g, K.malla(K.caja(r2(w), r2(h), r2(d)), color, o), x, y, z);
/* una lámina con textura sobre una cara: eje 'z' (mira a +z o -z según s) o 'x' */
function cara(g, K, mat, w, h, x, y, z, eje = 'z', s = 1) {
  const m = lamina(K, mat, w, h); m.position.set(x, y, z);
  if (eje === 'x') m.rotation.y = s * Math.PI / 2; else if (s < 0) m.rotation.y = Math.PI;
  g.add(m); return m;
}
/* el semi-elipse de una costilla (para la bóveda y las cúpulas): puntos de un arco en el plano dado */
const arcoPts = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/* ---------- las piezas sueltas ---------- */
/* la bandera de un país en su mástil (el paño ondea, como bandera() del kit) */
export function banderaPais(K, pais, { h = 0.5, ancho = 0.24, vel = 1, semilla = 0, mastil = true, color = EX.blanco } = {}) {
  const g = new THREE.Group(), alto = ancho * 2 / 3;
  if (mastil) { pon(g, K.malla(K.cilindro(0.008, 0.012, h, 5), color, O(0.0015)), 0, h / 2, 0); pon(g, K.malla(K.esfera(0.018, 0.3), EX.oro, { sinTinta: true }), 0, h + 0.012, 0); }
  const geo = propia(new THREE.PlaneGeometry(ancho, alto, 6, 1)); geo.translate(ancho / 2, 0, 0);
  const base = Float32Array.from(geo.getAttribute('position').array);
  const pano = new THREE.Mesh(geo, K.matMapa(texBandera(pais), { side: THREE.DoubleSide })); pano.position.set(0.01, h - alto / 2 - 0.01, 0); pano.rotation.y = -0.5;
  pano.userData.vivo = true;
  pano.userData.animar = t => { const p = geo.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = base[i * 3], u = x / ancho; p.setZ(i, Math.sin(x * 14 / ancho * 0.6 - (t + semilla) * 4 * vel) * 0.07 * ancho * u * 2); } p.needsUpdate = true; };
  pano.userData.animar(semilla); g.add(pano); return g;
}
/* un pabellón de esquina: el cuerpo de estuco con pilastras, la vidriera alta en las caras que se ven, el friso, la cornisa,
   la cúpula cuadrada de cerámica y la linterna dorada. obra: solo la mitad de abajo, sin cúpula */
export function pabellon(K, { lado = 0.8, alto = 2.45, obra = false } = {}) {
  const g = new THREE.Group(), a = obra ? alto * 0.48 : alto;
  pon(g, K.malla(K.caja(lado, r2(a), lado), matCaliza(K, lado, a), O(0.004)), 0, a / 2, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(g, K, 0.08, a, 0.08, EX.calizaL, sx * (lado / 2 - 0.02), a / 2, sz * (lado / 2 - 0.02));
  bx(g, K, lado + 0.04, 0.06, lado + 0.04, EX.calizaD, 0, 0.03, 0);
  const vano = matRep(K, 'pal-vano', texVano(), 1, 1);
  for (const [eje, s] of [['z', 1], ['x', 1], ['z', -1], ['x', -1]]) {
    const hv = Math.min(1.3, a - 0.5);
    if (hv > 0.2) cara(g, K, vano, 0.34, hv, eje === 'x' ? s * (lado / 2 + 0.003) : 0, 0.12 + hv / 2, eje === 'z' ? s * (lado / 2 + 0.003) : 0, eje, s);
  }
  if (obra) return g;
  pon(g, K.malla(K.caja(lado + 0.02, 0.16, lado + 0.02), matRep(K, 'pal-friso', texFriso(), 2, 1), O(0.003)), 0, alto - 0.3, 0);
  bx(g, K, lado + 0.1, 0.06, lado + 0.1, EX.calizaL, 0, alto - 0.19, 0);
  bx(g, K, lado + 0.02, 0.1, lado + 0.02, EX.calizaD, 0, alto - 0.11, 0);
  bx(g, K, lado + 0.08, 0.04, lado + 0.08, EX.oroD, 0, alto - 0.04, 0, { sinTinta: true });
  const dg = propia(new THREE.SphereGeometry(lado * 0.5, 4, 5, Math.PI / 4, Math.PI * 2, 0, Math.PI / 2));
  const d = new THREE.Mesh(dg, matRep(K, 'pal-ceram', texCeram(), 4, 1)); d.scale.set(1, 1.15, 1); d.position.y = alto - 0.02; d.castShadow = true; g.add(d);
  pon(g, K.malla(K.cilindro(0.06, 0.07, 0.12, 8), EX.oro, O(0.002)), 0, alto + lado * 0.55, 0);
  pon(g, K.malla(K.cono(0.07, 0.1, 8), EX.turquesaD, O(0.002)), 0, alto + lado * 0.55 + 0.11, 0);
  pon(g, K.malla(K.esfera(0.025, 0.4), EX.oroL, { sinTinta: true }), 0, alto + lado * 0.55 + 0.19, 0);
  return g;
}
/* el pupitre de a dos (el de las escuelas de Ferry): la tabla inclinada con su ranura y dos tinteros, el banco unido, de
   roble. Mira a -z (el alumno se sienta en +z mirando al pizarrón). w ~0,56 */
export function pupitre2(K, { w = 0.56 } = {}) {
  const g = new THREE.Group();
  const t = bx(g, K, w, 0.022, 0.2, PZ.roble, 0, 0.31, 0, O(0.0015)); t.rotation.x = 0.16;
  bx(g, K, w, 0.022, 0.05, PZ.robleL, 0, 0.33, -0.11, O(0.0012));
  bx(g, K, w - 0.02, 0.2, 0.012, PZ.robleD, 0, 0.2, -0.09, O(0.0012));
  bx(g, K, w - 0.04, 0.012, 0.16, PZ.robleD, 0, 0.18, 0, O(0.001));
  for (const s of [-1, 1]) { bx(g, K, 0.03, 0.31, 0.03, PZ.robleD, s * (w / 2 - 0.02), 0.155, -0.08, O(0.001)); bx(g, K, 0.03, 0.03, 0.42, PZ.robleD, s * (w / 2 - 0.02), 0.03, 0.08, O(0.001)); bx(g, K, 0.03, 0.18, 0.03, PZ.robleD, s * (w / 2 - 0.02), 0.09, 0.24, O(0.001)); }
  bx(g, K, w, 0.022, 0.1, PZ.roble, 0, 0.185, 0.24, O(0.0012));
  bx(g, K, w, 0.07, 0.016, PZ.roble, 0, 0.27, 0.3, O(0.0012));
  for (const s of [-1, 1]) pon(g, K.malla(K.cilindro(0.012, 0.012, 0.016, 6), PZ.tinta, { sinTinta: true }), s * w * 0.22, 0.345, -0.11);
  return g;
}
/* una vitrina: el mueble de roble, la caja de vidrio con su marco de latón y lo que guarda (libros, cuadernos, objetos) */
export function vitrina(K, { w = 0.6, d = 0.3, h = 0.36, semilla = 1, cosas = 'libros' } = {}) {
  const g = new THREE.Group();
  bx(g, K, w, h, d, PZ.robleD, 0, h / 2, 0, O(0.002));
  bx(g, K, w + 0.03, 0.025, d + 0.03, PZ.roble, 0, h + 0.012, 0, O(0.0015));
  const hv = 0.2, vid = K.malla(K.caja(r2(w - 0.02), hv, r2(d - 0.02)), K.mat('#cfe3ea', { transparent: true, opacity: 0.32 }), { sinTinta: true, sombra: false }); vid.position.y = h + 0.025 + hv / 2; g.add(vid);
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(g, K, 0.012, hv, 0.012, PZ.laton, sx * (w / 2 - 0.01), h + 0.025 + hv / 2, sz * (d / 2 - 0.01), { sinTinta: true });
  bx(g, K, w - 0.01, 0.012, d - 0.01, PZ.laton, 0, h + 0.03 + hv, 0, { sinTinta: true });
  const C = ['#b5583e', '#3b68a6', '#4b6650', '#d6a93e', '#7a2e35', '#f0e3c4'];
  const n = Math.max(3, Math.round(w / 0.1));
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.06 + i * (w - 0.12) / (n - 1), c = C[Math.floor(h3(semilla, i) * C.length)];
    if (cosas === 'libros') { const b = bx(g, K, 0.06, 0.012, 0.08, c, x, h + 0.035, (h3(i, semilla) - 0.5) * d * 0.3, { sinTinta: true }); b.rotation.y = h3(semilla, i, 2) - 0.5; }
    else if (cosas === 'cuadernos') { for (let k = 0; k < 3; k++) bx(g, K, 0.07, 0.01, 0.09, C[(i + k) % C.length], x, h + 0.032 + k * 0.011, 0, { sinTinta: true }); }
    else { pon(g, K.malla(K.cilindro(0.018, 0.022, 0.06, 7), c, { sinTinta: true }), x, h + 0.055, 0); }
  }
  return g;
}
/* el globo terráqueo en su pie, con el meridiano de latón (r ~0,07 el de mesa; 0,2 el de pie) */
export function globo(K, { r = 0.07, pie = 0.08 } = {}) {
  const g = new THREE.Group();
  pon(g, K.malla(K.cilindro(r * 0.5, r * 0.7, 0.02, 10), PZ.robleD, O(0.0012)), 0, 0.01, 0);
  pon(g, K.malla(K.cilindro(0.008, 0.012, pie, 6), PZ.robleD, O(0.001)), 0, pie / 2, 0);
  const e = new THREE.Mesh(propia(new THREE.SphereGeometry(r, 14, 10)), matRep(K, 'pal-globo', texGlobo(), 1, 1)); e.position.y = pie + r; e.rotation.z = 0.4; e.castShadow = true; g.add(e);
  const m = new THREE.Mesh(propia(new THREE.TorusGeometry(r * 1.08, Math.max(0.004, r * 0.05), 4, 18, Math.PI * 1.4)), K.mat(PZ.laton)); m.position.y = pie + r; m.rotation.z = 0.4 - 0.7; g.add(m);
  return g;
}
/* una pila de cuadernos (los cuadernos de los alumnos que mandó cada escuela) */
export function pilaCuadernos(K, n = 6, semilla = 1) {
  const g = new THREE.Group(), C = ['#3b68a6', '#f0e3c4', '#b5583e', '#4b6650', '#d9c47a', '#7a2e35', '#a8c4dc'];
  for (let i = 0; i < n; i++) { const b = bx(g, K, 0.1, 0.014, 0.13, C[Math.floor(h3(semilla, i) * C.length)], (h3(i, semilla) - 0.5) * 0.015, 0.007 + i * 0.0145, 0, { sinTinta: true }); b.rotation.y = (h3(semilla, i, 4) - 0.5) * 0.3; }
  return g;
}
/* el cartel de una sección: dos postes dorados, el frontón con el nombre y la bandera pintada. Mira a +z */
export function cartelPais(K, texto, pais, { ancho = 0.9, alto = 1.15 } = {}) {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { bx(g, K, 0.035, alto, 0.035, PZ.robleD, s * ancho / 2, alto / 2, 0, O(0.0015)); pon(g, K.malla(K.esfera(0.025, 0.4), EX.oro, { sinTinta: true }), s * ancho / 2, alto + 0.02, 0); }
  bx(g, K, ancho + 0.06, 0.16, 0.03, EX.oroD, 0, alto - 0.08, 0, O(0.0015));
  cara(g, K, matRep(K, 'pal-t-' + texto, texTexto(texto, texto, { w: 256, h: 40, fondo: '#2e3b5e', color: '#f2e2a8', borde: EX.oro }), 1, 1), ancho - 0.3, 0.13, 0.07, alto - 0.08, 0.017);
  cara(g, K, matRep(K, 'pal-bandera-' + pais, texBandera(pais), 1, 1), 0.13, 0.087, -ancho / 2 + 0.1, alto - 0.08, 0.018);
  return g;
}
/* el ábaco de pie del aula: el bastidor de roble y diez varillas con diez bolas cada una (instanciadas) */
export function abaco(K) {
  const g = new THREE.Group(), w = 0.36, h = 0.36, y0 = 0.32;
  for (const s of [-1, 1]) { bx(g, K, 0.025, y0 + h, 0.025, PZ.robleD, s * w / 2, (y0 + h) / 2, 0, O(0.0012)); bx(g, K, 0.025, 0.02, 0.18, PZ.robleD, s * w / 2, 0.01, 0, O(0.001)); }
  bx(g, K, w + 0.03, 0.025, 0.03, PZ.roble, 0, y0, 0, O(0.0012)); bx(g, K, w + 0.03, 0.025, 0.03, PZ.roble, 0, y0 + h, 0, O(0.0012));
  const geo = K.esfera(0.014, 0.4), o = new THREE.Object3D();
  ['#c8303a', '#f0e3c4'].forEach((c, t) => {
    const im = K.instancias(geo, c, 50, { sinTinta: true });
    let k = 0; for (let f = 0; f < 10; f++) { if (f % 2 !== t) continue; const corridas = Math.floor(h3(f, 5) * 6); for (let i = 0; i < 10; i++) { o.position.set(-w / 2 + 0.03 + i * 0.024 + (i >= 10 - corridas ? 0.05 : 0), y0 + 0.03 + f * 0.033, 0); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } }
    im.instanceMatrix.needsUpdate = true; g.add(im);
  });
  for (let f = 0; f < 10; f++) bx(g, K, w, 0.004, 0.004, PZ.laton, 0, y0 + 0.03 + f * 0.033, 0, { sinTinta: true });
  return g;
}
/* la estufa de hierro fundido (el poêle de la escuela) con su caño que sube y va al muro; caño: largo del tramo horizontal hacia -z */
export function estufa(K, { cano = 0.9, alto = 1.1 } = {}) {
  const g = new THREE.Group();
  for (const a of [0.8, 2.4, 4.0]) pon(g, K.malla(K.caja(0.02, 0.06, 0.02), PZ.tinta, { sinTinta: true }), Math.cos(a) * 0.07, 0.03, Math.sin(a) * 0.07);
  pon(g, K.malla(K.cilindro(0.1, 0.1, 0.03, 12), EX.fundicionD, O(0.0015)), 0, 0.07, 0);
  pon(g, K.malla(K.cilindro(0.085, 0.09, 0.3, 12), '#2f302f', O(0.002)), 0, 0.23, 0);
  pon(g, K.malla(K.cilindro(0.095, 0.095, 0.025, 12), '#4a4a48', O(0.0015)), 0, 0.15, 0);
  pon(g, K.malla(K.caja(0.07, 0.06, 0.01), '#e0773a', { sinTinta: true, emissive: '#6a2a08' }), 0, 0.2, 0.088);
  const tapa = K.malla(K.esfera(0.09, 0.5), '#3d3e3c', O(0.002)); tapa.scale.y = 0.5; tapa.position.y = 0.38; g.add(tapa);
  pon(g, K.malla(K.cilindro(0.022, 0.022, alto - 0.4, 8), '#3a3a38', O(0.0015)), 0, 0.4 + (alto - 0.4) / 2, 0);
  const hz = K.malla(K.cilindro(0.022, 0.022, cano, 8), '#3a3a38', O(0.0015)); hz.rotation.x = Math.PI / 2; hz.position.set(0, alto, -cano / 2); g.add(hz);
  pon(g, K.malla(K.esfera(0.026, 0.4), '#3a3a38', { sinTinta: true }), 0, alto, 0);
  pon(g, K.malla(K.cilindro(0.05, 0.04, 0.08, 8), '#5a4a3a', O(0.001)), 0.17, 0.04, 0.05);   // el balde del carbón
  return g;
}

/* ============================================================
   A · EL PALACIO, por etapas
   ============================================================ */
const L = 5.4, D = 2.6, HG = 1.9, Y0 = 0.06, PV = 0.8;   // largo, fondo, alto de la galería, zócalo, lado del pabellón
const XP = L / 2 - PV / 2 + 0.05, ZP = D / 2 - PV / 2 + 0.05;
const RB = 0.85, SB = 0.8;                                 // la bóveda: radio en z y achatado
const TX = 0.65, TZ0 = 0.35, TZ1 = D / 2 + 0.35, HT = 2.85; // la torre del pórtico: medio ancho, del fondo al frente, alto
const ZC = 1.0, RC = 0.6;                                  // la cúpula: centro en z y radio
/* el contorno del gran arco del pórtico (con la abertura recortada desde abajo) */
function geoPortico(w, H, a, ha, prof) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-a / 2, 0); s.lineTo(-a / 2, ha); s.absarc(0, ha, a / 2, Math.PI, 0, true); s.lineTo(a / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, H); s.lineTo(-w / 2, H); s.closePath();
  return propia(new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 12 }));
}
export function palacio(K, { etapa = 3 } = {}) {
  const raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g);
  const e = Math.max(1, Math.min(3, Math.round(etapa))), obra = e === 1;
  const vano = n => matRep(K, 'pal-vano', texVano(), n, 1), friso = n => matRep(K, 'pal-friso', texFriso(), n, 1);
  const C = celosia(), az = PZ.azul, azD = PZ.azulD;
  // el zócalo de caliza y las gradas del frente
  pon(g, K.malla(K.caja(L + 0.2, Y0, D + 0.2), matCaliza(K, L, 0.2), O(0.004)), 0, Y0 / 2, 0);
  for (let i = 0; i < 3; i++) bx(g, K, 1.0 + 0.16 * (2 - i), 0.03, 0.14 + 0.1 * (2 - i), i % 2 ? EX.calizaL : EX.caliza, 0, 0.015 + i * 0.03, TZ1 + 0.12 + 0.05 * (2 - i) - 0.05, O(0.002));

  // los pabellones de esquina
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pon(g, pabellon(K, { lado: PV, obra }), sx * XP, Y0, sz * ZP);

  // las galerías: [desde, hasta, eje, lado] de cada tramo de fachada entre pabellones
  const tramos = [[-(XP - PV / 2), -TX, 'z', 1], [TX, XP - PV / 2, 'z', 1], [-(XP - PV / 2), XP - PV / 2, 'z', -1], [-(ZP - PV / 2), ZP - PV / 2, 'x', 1], [-(ZP - PV / 2), ZP - PV / 2, 'x', -1]];
  const HA = 1.5, HF = 0.23;
  if (obra) {
    // el esqueleto: las columnas de hierro, las vigas y las costillas de la bóveda, sin vidrio
    for (const [a, b, eje, s] of tramos) {
      const n = Math.round((b - a) / 0.325);
      for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n, P = (y) => eje === 'z' ? [u, y, s * D / 2] : [s * L / 2, y, u]; C.barra(P(Y0), P(HG), 0.05, azD); }
      const P0 = eje === 'z' ? [a, HG, s * D / 2] : [s * L / 2, HG, a], P1 = eje === 'z' ? [b, HG, s * D / 2] : [s * L / 2, HG, b];
      C.barra(P0, P1, 0.06, az); C.barra([P0[0], Y0 + HA, P0[2]], [P1[0], Y0 + HA, P1[2]], 0.04, az);
    }
    pon(g, K.malla(K.caja(L - 1.4, 0.03, D - 0.2), EX.calizaD, O(0.003)), 0, Y0 + 0.015, 0);
  } else {
    // el cuerpo de la galería (hueco al centro: el vestíbulo del pórtico) con su techo de zinc
    for (const [x0, x1] of [[-L / 2 + 0.02, -TX + 0.08], [TX - 0.08, L / 2 - 0.02]]) pon(g, K.malla(K.caja(r2(x1 - x0), HG - Y0, D - 0.04), EX.calizaD, O(0.004)), (x0 + x1) / 2, Y0 + (HG - Y0) / 2, 0);
    pon(g, K.malla(K.caja(2 * TX, HG - Y0, TZ0 + D / 2), EX.calizaD, O(0.004)), 0, Y0 + (HG - Y0) / 2, (TZ0 - D / 2) / 2 + 0.02);
    for (const s of [-1, 1]) pon(g, K.malla(K.caja(L - 0.1, 0.025, D / 2 - RB + 0.02), matZinc(K, L, 0.4), O(0.002)), 0, HG + 0.012, s * (RB + (D / 2 - RB) / 2 - 0.01));
    // las fachadas: las arcadas de vidrio, las columnas azules entre los vanos, el friso, la cornisa, el antepecho con sus remates
    const remates = [];
    for (const [a, b, eje, s] of tramos) {
      const len = b - a, mid = (a + b) / 2, n = Math.max(1, Math.round(len / 0.325)), off = (eje === 'z' ? D / 2 : L / 2) + 0.004;
      const pos = (u, y, d = 0) => eje === 'z' ? [u, y, s * (off + d)] : [s * (off + d), y, u];
      const at = (u, y, d) => { const [x, yy, z] = pos(u, y, d); return [x, yy, z]; };
      cara(g, K, vano(n), len, HA, ...at(mid, Y0 + HA / 2, 0), eje, s);
      cara(g, K, friso(Math.max(1, Math.round(len / 0.5))), len, HF, ...at(mid, Y0 + HA + HF / 2, 0), eje, s);
      for (let i = 0; i <= n; i++) { const u = a + len * i / n; bx(g, K, 0.05, HA, 0.05, az, ...at(u, Y0 + HA / 2, 0.02), O(0.0015)); bx(g, K, 0.08, 0.04, 0.07, EX.oroD, ...at(u, Y0 + HA - 0.02, 0.025), { sinTinta: true }); }
      const cw = eje === 'z' ? [len + 0.04, 0.07, 0.12] : [0.12, 0.07, len + 0.04];
      bx(g, K, ...cw, EX.calizaL, ...at(mid, HG - 0.075, 0.03), O(0.002));
      const pw = eje === 'z' ? [len, 0.1, 0.06] : [0.06, 0.1, len];
      bx(g, K, ...pw, EX.caliza, ...at(mid, HG + 0.02, -0.02), O(0.002));
      for (let i = 0; i <= n * 2; i++) remates.push(at(a + len * i / (n * 2), HG + 0.12, -0.02));
    }
    const im = K.instancias(K.cono(0.022, 0.08, 6), EX.oro, remates.length, { sinTinta: true }), o = new THREE.Object3D();
    remates.forEach((p, i) => { o.position.set(...p); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.instanceMatrix.needsUpdate = true; g.add(im);
  }

  // LA BÓVEDA de la nave: el medio cilindro de vidrio a lo largo de x, achatado, con las costillas azules y los tímpanos de abanico
  if (!obra) {
    const bg = propia(new THREE.CylinderGeometry(RB, RB, L, 18, 1, true, 0, Math.PI)); bg.rotateZ(Math.PI / 2);
    const bv = new THREE.Mesh(bg, matRep(K, 'pal-vidrio', texVidrio(), 6, 12)); bv.scale.set(1, SB, 1); bv.position.y = HG; bv.castShadow = true; g.add(bv);
    for (const s of [-1, 1]) {
      const t = new THREE.Mesh(propia(new THREE.CircleGeometry(RB, 18, 0, Math.PI)), matRep(K, 'pal-abanico', texAbanico(), 1, 1, { side: THREE.DoubleSide }));
      t.scale.set(1, SB, 1); t.rotation.y = s * Math.PI / 2; t.position.set(s * (L / 2 + 0.005), HG, 0); g.add(t);
    }
  }
  for (let i = 0; i <= 18; i++) {
    const x = -L / 2 + L * i / 18;
    C.linea(arcoPts(10, u => { const a = Math.PI * u; return [x, HG + Math.sin(a) * RB * SB + 0.012, Math.cos(a) * RB]; }), i % 6 === 0 ? 0.045 : 0.026, i % 6 === 0 ? azD : az);
  }
  C.barra([-L / 2, HG + RB * SB + 0.015, 0], [L / 2, HG + RB * SB + 0.015, 0], 0.035, azD);
  for (const z of [-RB * 0.7, RB * 0.7]) C.barra([-L / 2, HG + RB * SB * 0.72, z], [L / 2, HG + RB * SB * 0.72, z], 0.02, az);

  // EL PÓRTICO: el gran arco, el letrero, el ático y la cúpula de cerámica
  const ha = 1.45, aa = 0.8, YS = Y0 + ha + aa / 2 + 0.14;
  if (obra) {
    for (const [x, z] of [[-TX, TZ0], [TX, TZ0], [TX, TZ1], [-TX, TZ1]]) C.barra([x, Y0, z], [x, HT, z], 0.07, azD);
    for (const y of [Y0 + ha, HT]) for (const [a, b] of [[[-TX, TZ0], [TX, TZ0]], [[TX, TZ0], [TX, TZ1]], [[TX, TZ1], [-TX, TZ1]], [[-TX, TZ1], [-TX, TZ0]]]) C.barra([a[0], y, a[1]], [b[0], y, b[1]], 0.05, az);
    C.linea(arcoPts(10, u => [Math.cos(Math.PI * u) * aa / 2, Y0 + ha + Math.sin(Math.PI * u) * aa / 2, TZ1]), 0.04, az);
    // el anillo del tambor y las costillas de la cúpula, sin la cerámica
    const yb = HT + 0.3;
    for (const y of [HT, yb]) C.linea(arcoPts(16, u => [Math.cos(u * 6.283) * RC, y, ZC + Math.sin(u * 6.283) * RC]), 0.04, azD);
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; C.barra([Math.cos(a) * RC, HT, ZC + Math.sin(a) * RC], [Math.cos(a) * RC, yb, ZC + Math.sin(a) * RC], 0.03, az); C.linea(arcoPts(8, u => { const p = u * Math.PI / 2; return [Math.cos(a) * RC * Math.cos(p), yb + Math.sin(p) * RC * 1.25, ZC + Math.sin(a) * RC * Math.cos(p)]; }), 0.028, az); }
  } else {
    // las paredes del vestíbulo y la losa sobre él; el frente con el arco tallado
    const fr = new THREE.Mesh(geoPortico(2 * TX, HT - Y0, aa, ha, 0.36), K.mat(EX.caliza)); fr.position.set(0, Y0, TZ1 - 0.36); fr.castShadow = true; g.add(fr);
    for (const s of [-1, 1]) pon(g, K.malla(K.caja(0.12, HT - Y0, TZ1 - TZ0), EX.caliza, O(0.004)), s * (TX - 0.06), Y0 + (HT - Y0) / 2, (TZ0 + TZ1) / 2);
    pon(g, K.malla(K.caja(2 * TX, HT - YS, TZ1 - TZ0), EX.calizaD, O(0.004)), 0, YS + (HT - YS) / 2, (TZ0 + TZ1) / 2);
    // el vestíbulo por dentro: el piso, el fondo oscuro y, en el fondo, la puerta de la nave
    pon(g, K.malla(K.caja(2 * TX - 0.24, 0.012, TZ1 - TZ0 - 0.36), matRep(K, 'pal-parquet', texParquet(), 2, 1), { sinTinta: true }), 0, Y0 + 0.006, (TZ0 + TZ1 - 0.36) / 2);
    cara(g, K, K.mat(PZ.huecoL), 2 * TX - 0.24, YS - Y0, 0, (YS + Y0) / 2, TZ0 + 0.005);
    cara(g, K, K.mat(PZ.hueco), 0.44, 0.8, 0, Y0 + 0.4, TZ0 + 0.01);
    // la arquivolta de cerámica, las columnas pareadas de mayólica, el letrero, la cornisa y el ático
    const av = new THREE.Mesh(propia(new THREE.TorusGeometry(aa / 2 + 0.035, 0.04, 6, 16, Math.PI)), matRep(K, 'pal-ceram', texCeram(), 3, 1)); av.position.set(0, Y0 + ha, TZ1 + 0.005); g.add(av);
    for (const s of [-1, 1]) for (const dx of [0.07, 0.19]) {
      const x = s * (aa / 2 + dx);
      pon(g, K.malla(K.cilindro(0.035, 0.04, 1.65, 10), matRep(K, 'pal-ceram', texCeram(), 1, 4), O(0.002)), x, Y0 + 0.08 + 0.825, TZ1 + 0.05);
      bx(g, K, 0.1, 0.08, 0.1, EX.calizaL, x, Y0 + 0.04, TZ1 + 0.05, O(0.0015)); bx(g, K, 0.1, 0.06, 0.1, EX.oro, x, Y0 + 1.76, TZ1 + 0.05, O(0.0015));
    }
    cara(g, K, matRep(K, 'pal-t-palais', texTexto('palais', 'PALAIS DES ARTS LIBÉRAUX'), 1, 1), 2 * TX - 0.12, 0.13, 0, 2.25, TZ1 + 0.006);
    cara(g, K, friso(3), 2 * TX, 0.2, 0, HT - 0.32, TZ1 + 0.006);
    for (const s of [-1, 1]) cara(g, K, friso(3), TZ1 - TZ0, 0.2, s * (TX + 0.004), HT - 0.32, (TZ0 + TZ1) / 2, 'x', s);
    bx(g, K, 2 * TX + 0.12, 0.07, TZ1 - TZ0 + 0.12, EX.calizaL, 0, HT - 0.18, (TZ0 + TZ1) / 2, O(0.003));
    bx(g, K, 2 * TX + 0.04, 0.12, TZ1 - TZ0 + 0.04, EX.caliza, 0, HT - 0.08, (TZ0 + TZ1) / 2, O(0.003));
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const x = sx * TX, z = sz > 0 ? TZ1 : TZ0; bx(g, K, 0.1, 0.16, 0.1, EX.caliza, x, HT + 0.06, z, O(0.002)); pon(g, K.malla(K.cono(0.04, 0.16, 8), EX.oro, O(0.0015)), x, HT + 0.22, z); }
    // el tambor con sus ojos de buey, la cúpula esmaltada, los nervios dorados y la linterna
    pon(g, K.malla(K.cilindro(RC + 0.05, RC + 0.08, 0.06, 20), EX.calizaL, O(0.003)), 0, HT + 0.03, ZC);
    pon(g, K.malla(K.cilindro(RC, RC, 0.3, 20), matRep(K, 'pal-tambor', texTambor(), 8, 1), O(0.003)), 0, HT + 0.21, ZC);
    pon(g, K.malla(K.cilindro(RC + 0.04, RC + 0.02, 0.05, 20), EX.oroD, O(0.002)), 0, HT + 0.385, ZC);
    const cg = propia(new THREE.SphereGeometry(RC, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2));
    const cu = new THREE.Mesh(cg, matRep(K, 'pal-ceram', texCeram(), 12, 2)); cu.scale.set(1, 1.3, 1); cu.position.set(0, HT + 0.41, ZC); cu.castShadow = true; g.add(cu);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; C.linea(arcoPts(8, u => { const p = u * Math.PI / 2 * 0.93; return [Math.cos(a) * (RC + 0.012) * Math.cos(p), HT + 0.41 + Math.sin(p) * (RC + 0.012) * 1.3, ZC + Math.sin(a) * (RC + 0.012) * Math.cos(p)]; }), 0.022, EX.oro); }
    const yl = HT + 0.41 + RC * 1.3 - 0.04;
    pon(g, K.malla(K.cilindro(0.13, 0.14, 0.05, 10), EX.oroD, O(0.0015)), 0, yl, ZC);
    pon(g, K.malla(K.cilindro(0.1, 0.1, 0.18, 8), EX.turquesaL, O(0.0018)), 0, yl + 0.11, ZC);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; bx(g, K, 0.018, 0.18, 0.018, EX.oro, Math.cos(a) * 0.105, yl + 0.11, ZC + Math.sin(a) * 0.105, { sinTinta: true }); }
    const cl = K.malla(K.esfera(0.12, 0.6), EX.oro, O(0.0018)); cl.scale.y = 0.8; cl.position.set(0, yl + 0.2, ZC); g.add(cl);
    pon(g, K.malla(K.cono(0.03, 0.22, 8), EX.oroL, O(0.0012)), 0, yl + 0.39, ZC);
    raiz.userData.punta = new THREE.Vector3(0, yl + 0.5, ZC);
  }

  if (e >= 2) {
    // las banderas de los países sobre el antepecho del frente, y las vitrinas a la vista por el gran arco
    const P = ['japon', 'argentina', 'eeuu', 'chile', 'belgica', 'suiza', 'mexico', 'brasil', 'ru', 'francia'];
    const xs = [-2.0, -1.55, -1.1, -0.75, 0.75, 1.1, 1.55, 2.0];
    xs.forEach((x, i) => pon(raiz, banderaPais(K, P[i], { h: 0.5, ancho: 0.24, semilla: i * 1.7 }), x, HG + 0.06, D / 2 + 0.02));
    [-0.4, 0.4].forEach((z, i) => pon(raiz, banderaPais(K, P[8 + i], { h: 0.5, ancho: 0.24, semilla: 9 + i }), L / 2 + 0.02, HG + 0.06, z));
    for (const s of [-1, 1]) { const v = vitrina(K, { w: 0.32, d: 0.2, h: 0.3, semilla: 3 + s, cosas: s < 0 ? 'cuadernos' : 'libros' }); v.rotation.y = s * Math.PI / 2; pon(g, v, -s * 0.42, Y0, TZ0 + 0.5); }
    const gl = globo(K, { r: 0.08, pie: 0.36 }); pon(g, gl, 0.15, Y0, TZ0 + 0.22);
    cara(g, K, matRep(K, 'pal-mundo', texMundo(), 1, 1), 0.5, 0.32, 0, Y0 + 1.3, TZ0 + 0.012);
  }
  if (e >= 3) {
    // LA SALA DEL CONGRESO: el hemiciclo de vidrio pegado al costado, con su friso, la media cúpula de vidrio y su puerta
    const RH = 0.8, XH = L / 2 + 0.05, HH = 1.5;
    const mh = new THREE.Mesh(propia(new THREE.CylinderGeometry(RH, RH, HH - Y0, 16, 1, true, 0, Math.PI)), vano(7)); mh.position.set(XH, Y0 + (HH - Y0) / 2, 0); g.add(mh);
    const fh = new THREE.Mesh(propia(new THREE.CylinderGeometry(RH + 0.02, RH + 0.02, 0.18, 16, 1, true, 0, Math.PI)), friso(5)); fh.position.set(XH, HH + 0.09, 0); g.add(fh);
    const ch = new THREE.Mesh(propia(new THREE.CylinderGeometry(RH + 0.07, RH + 0.07, 0.06, 16, 1, false, 0, Math.PI)), K.mat(EX.calizaL)); ch.position.set(XH, HH + 0.21, 0); g.add(ch);
    pon(g, K.malla(propia(new THREE.CylinderGeometry(RH + 0.1, RH + 0.1, Y0, 16, 1, false, 0, Math.PI)), EX.calizaD, O(0.002)), XH, Y0 / 2, 0);
    const dh = new THREE.Mesh(propia(new THREE.SphereGeometry(RH, 14, 6, Math.PI / 2, Math.PI, 0, Math.PI / 2)), matRep(K, 'pal-vidrio', texVidrio(), 6, 3)); dh.scale.set(1, 0.55, 1); dh.position.set(XH, HH + 0.24, 0); g.add(dh);
    for (let k = 0; k <= 6; k++) { const a = -Math.PI / 2 + Math.PI * k / 6; C.linea(arcoPts(6, u => { const p = u * Math.PI / 2; return [XH + Math.cos(a) * RH * Math.cos(p), HH + 0.24 + Math.sin(p) * RH * 0.55, Math.sin(a) * RH * Math.cos(p)]; }), 0.022, az); }
    pon(g, K.malla(K.esfera(0.05, 0.5), EX.oro, O(0.0015)), XH, HH + 0.24 + RH * 0.55 + 0.02, 0);
    // la puerta de la sala (de frente al costado) con su letrero
    const pt = new THREE.Group(); pon(g, pt, XH + RH + 0.005, 0, 0); pt.rotation.y = Math.PI / 2;
    bx(pt, K, 0.56, 1.05, 0.06, EX.caliza, 0, Y0 + 0.525, 0, O(0.002)); cara(pt, K, K.mat(PZ.hueco), 0.34, 0.8, 0, Y0 + 0.4, 0.032);
    cara(pt, K, matRep(K, 'pal-t-congres', texTexto('congres', 'CONGRÈS', { w: 128, h: 28, fondo: '#7a2e35', color: '#f6efe0' }), 1, 1), 0.46, 0.11, 0, Y0 + 0.92, 0.033);
    for (let i = 0; i < 2; i++) bx(g, K, 0.18 + 0.1 * (1 - i), 0.03, 0.62, EX.calizaL, XH + RH + 0.08 + 0.05 * (1 - i), 0.015 + i * 0.03, 0, O(0.0015));
    // la pancarta del congreso sobre el gran arco y la gran bandera de la cúpula
    cara(g, K, matRep(K, 'pal-t-pancarta', texTexto('pancarta', "CONGRÈS INTERNATIONAL DE L'ENSEIGNEMENT · 1889", { w: 384, h: 36, fondo: EX.blanco, color: '#2a4c7d', borde: '#c8303a', fuente: 'bold 17px Georgia, serif' }), 1, 1), 2 * TX - 0.04, 0.16, 0, HT - 0.32, TZ1 + 0.014);
    const bg = bandera(K, { h: 0.95, ancho: 0.62, semilla: 3, vel: 0.8 }); bg.position.copy(raiz.userData.punta || new THREE.Vector3(0, 3.9, ZC)); bg.position.y -= 0.12; raiz.add(bg);
    for (const z of [-0.55, 0.55]) pon(raiz, banderaPais(K, 'francia', { h: 0.55, ancho: 0.26, semilla: z * 4 }), XH + 0.2, HH + 0.24, z);
  }
  if (obra) {
    // el andamio de los pabellones, la grúa, las vigas apiladas y la caseta
    const A = celosia();
    for (const [sx, sz] of [[-1, 1], [1, 1], [1, -1]]) {
      const cx = sx * XP, cz = sz * ZP, r = PV / 2 + 0.1;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) A.barra([cx + a * r, 0, cz + b * r], [cx + a * r, 1.9, cz + b * r], 0.025, EX.obraD);
      for (const y of [0.45, 0.9, 1.35, 1.8]) for (const [a, b] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) A.barra([cx + a[0] * r, y, cz + a[1] * r], [cx + b[0] * r, y, cz + b[1] * r], 0.02, EX.obra);
      A.barra([cx - r, 0.05, cz + r], [cx + r, 0.9, cz + r], 0.016, EX.obra); A.barra([cx + r, 0.05, cz - r], [cx + r, 0.9, cz + r], 0.016, EX.obra);
    }
    g.add(A.malla(K, { grosor: 0.002 }));
    const gr = grua(K, { alto: 2.1, pluma: 1.4 }); gr.position.set(-0.3, Y0, 0.2); raiz.add(gr);
    for (let i = 0; i < 6; i++) bx(g, K, 0.9, 0.05, 0.06, azD, 1.2 + (i % 2) * 0.08, 0.03 + Math.floor(i / 2) * 0.055, D / 2 + 0.6 + (i % 2) * 0.1, O(0.0015));
    for (let i = 0; i < 5; i++) bx(g, K, 0.22, 0.12, 0.16, EX.caliza, -1.6 + i * 0.26, 0.06, D / 2 + 0.55, O(0.0015));
    for (let i = 0; i < 4; i++) bx(g, K, 0.42, 0.012, 0.3, '#b9d0dc', 2.0, 0.006 + i * 0.013, D / 2 + 0.75, { sinTinta: true });   // las hojas de vidrio esperando
  }
  g.add(C.malla(K, { grosor: 0.003 }));
  raiz.userData.ficha = { titulo: 'El Palacio de las Artes Liberales', texto: 'de Jean-Camille Formigé, 1889: hierro, vidrio y cerámica; aquí la instrucción pública de cada país mostraba sus aulas, cuadernos y mapas' };
  raiz.userData.etapa = e;
  return raiz;
}

/* ============================================================
   B · EL PALACIO ABIERTO, como maqueta: sin techo ni fachada del frente
   ============================================================ */
export function palacioAbierto(K) {
  const raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g);
  const vano = n => matRep(K, 'pal-vano', texVano(), n, 1), friso = n => matRep(K, 'pal-friso', texFriso(), n, 1);
  pon(g, K.malla(K.caja(L + 0.2, Y0, D + 0.2), matCaliza(K, L, 0.2), O(0.004)), 0, Y0 / 2, 0);
  pon(g, K.malla(K.caja(L - 0.1, 0.014, D - 0.1), matRep(K, 'pal-parquet', texParquet(), 9, 4), { sinTinta: true }), 0, Y0 + 0.007, 0);
  // el muro del fondo y el de la izquierda, vistos desde adentro, con la cornisa
  pon(g, K.malla(K.caja(L, HG - Y0, 0.1), EX.calizaD, O(0.004)), 0, Y0 + (HG - Y0) / 2, -D / 2 + 0.05);
  pon(g, K.malla(K.caja(0.1, HG - Y0, D), EX.calizaD, O(0.004)), -L / 2 + 0.05, Y0 + (HG - Y0) / 2, 0);
  cara(g, K, vano(16), L - 0.2, 1.5, 0, Y0 + 0.75, -D / 2 + 0.104);
  cara(g, K, vano(8), D - 0.2, 1.5, -L / 2 + 0.104, Y0 + 0.75, 0, 'x', 1);
  cara(g, K, friso(10), L - 0.2, 0.23, 0, Y0 + 1.62, -D / 2 + 0.104);
  cara(g, K, friso(5), D - 0.2, 0.23, -L / 2 + 0.104, Y0 + 1.62, 0, 'x', 1);
  bx(g, K, L, 0.07, 0.18, EX.calizaL, 0, HG - 0.03, -D / 2 + 0.07); bx(g, K, 0.18, 0.07, D, EX.calizaL, -L / 2 + 0.07, HG - 0.03, 0);
  // los pabellones: los dos del fondo enteros; los del frente, cortados como en una maqueta (el corte, claro)
  pon(g, pabellon(K, { lado: PV }), -XP, Y0, -ZP); pon(g, pabellon(K, { lado: PV }), XP, Y0, -ZP);
  for (const s of [-1, 1]) { pon(g, K.malla(K.caja(PV, 0.34, PV), matCaliza(K, PV, 0.34), O(0.004)), s * XP, Y0 + 0.17, ZP); bx(g, K, PV - 0.12, 0.012, PV - 0.12, PZ.corte, s * XP, Y0 + 0.346, ZP, { sinTinta: true }); }
  // el muro del frente y el del costado, cortados a la altura del zócalo; la base de la torre del pórtico
  bx(g, K, L - 2 * PV, 0.16, 0.1, EX.caliza, 0, Y0 + 0.08, D / 2 - 0.05); bx(g, K, 0.1, 0.16, D - 2 * PV, EX.caliza, L / 2 - 0.05, Y0 + 0.08, 0);
  for (const s of [-1, 1]) { bx(g, K, 0.14, 0.4, 0.4, EX.caliza, s * (TX - 0.07), Y0 + 0.2, D / 2 + 0.1); bx(g, K, 0.1, 0.012, 0.32, PZ.corte, s * (TX - 0.07), Y0 + 0.406, D / 2 + 0.1, { sinTinta: true }); }
  // las columnas de hierro de la nave y su viga, con los arranques de las costillas
  const C = celosia();
  for (const x of [-2.45, -1.05, 1.0, 2.45]) {
    C.barra([x, Y0, -0.62], [x, HG, -0.62], 0.05, PZ.azulD);
    C.linea(arcoPts(5, u => { const a = Math.PI - u * Math.PI * 0.3; return [x, HG + Math.sin(a) * 0.62 * SB, Math.cos(a) * 0.62]; }), 0.03, PZ.azul);
    bx(g, K, 0.09, 0.05, 0.09, EX.oro, x, HG - 0.12, -0.62, { sinTinta: true });
  }
  C.barra([-2.45, HG, -0.62], [2.45, HG, -0.62], 0.06, PZ.azul);
  for (let i = 0; i < 14; i++) { const x = -2.45 + i * 0.35; C.barra([x, HG, -0.62], [x + 0.35, HG - 0.12, -0.62], 0.015, PZ.azulD); C.barra([x, HG - 0.12, -0.62], [x + 0.35, HG - 0.12, -0.62], 0.025, PZ.azul); }
  g.add(C.malla(K, { grosor: 0.003 }));

  // LAS SECCIONES DE LOS PAÍSES
  const zF = -D / 2 + 0.16;
  // Japón: la pared de trabajos de alumnos, las mesas bajas con su tintero y el pincel
  pon(g, cartelPais(K, 'JAPON', 'japon', { ancho: 1.0 }), -1.85, Y0, zF + 0.32);
  const tj = cara(g, K, matRep(K, 'pal-trabajos', texTrabajos(), 1, 1), 1.05, 0.72, -1.85, Y0 + 0.62, zF + 0.012); tj.position.z = -D / 2 + 0.11;
  for (const x of [-2.15, -1.6]) { bx(g, K, 0.36, 0.03, 0.2, '#6e3a26', x, Y0 + 0.13, zF + 0.55, O(0.0015)); for (const s of [-1, 1]) bx(g, K, 0.03, 0.12, 0.18, '#4f2a1c', x + s * 0.15, Y0 + 0.06, zF + 0.55, O(0.001)); bx(g, K, 0.14, 0.004, 0.1, '#f4ecd6', x - 0.05, Y0 + 0.147, zF + 0.55, { sinTinta: true }); bx(g, K, 0.03, 0.01, 0.05, PZ.tinta, x + 0.1, Y0 + 0.15, zF + 0.55, { sinTinta: true }); }
  // Francia: la sección grande, con el mapa de Francia, el cuadro métrico, dos pupitres, la mesa de cuadernos y el globo
  pon(g, cartelPais(K, 'FRANCE · INSTRUCTION PUBLIQUE', 'francia', { ancho: 1.5, alto: 1.2 }), 0, Y0, zF + 0.3);
  for (const [x, w, h, key, tex] of [[-0.42, 0.56, 0.5, 'pal-francia', texFrancia()], [0.32, 0.36, 0.48, 'pal-metrico', texMetrico()], [0.72, 0.32, 0.22, 'pal-mundo', texMundo()]]) {
    bx(g, K, w + 0.04, h + 0.04, 0.02, PZ.robleD, x, Y0 + 0.62, -D / 2 + 0.11, O(0.0012)); cara(g, K, matRep(K, key, tex, 1, 1), w, h, x, Y0 + 0.62, -D / 2 + 0.122);
  }
  for (const x of [-0.35, 0.3]) pon(g, pupitre2(K), x, Y0, zF + 0.72);
  bx(g, K, 0.6, 0.025, 0.3, PZ.roble, -0.05, Y0 + 0.34, zF + 0.28, O(0.0015)); for (const s of [-1, 1]) bx(g, K, 0.03, 0.33, 0.26, PZ.robleD, -0.05 + s * 0.27, Y0 + 0.165, zF + 0.28, O(0.001));
  for (let i = 0; i < 4; i++) pon(g, pilaCuadernos(K, 4 + i % 3, i + 2), -0.28 + i * 0.15, Y0 + 0.353, zF + 0.28);
  pon(g, globo(K, { r: 0.07, pie: 0.06 }), 0.68, Y0 + 0.36, zF + 0.32); bx(g, K, 0.22, 0.36, 0.2, PZ.robleD, 0.68, Y0 + 0.18, zF + 0.32, O(0.0015));
  // Estados Unidos: dos vitrinas, el pupitre de hierro de una plaza y el globo de pie
  pon(g, cartelPais(K, 'ÉTATS-UNIS', 'eeuu', { ancho: 1.0 }), 1.75, Y0, zF + 0.3);
  for (const x of [1.5, 2.05]) pon(g, vitrina(K, { w: 0.48, d: 0.28, semilla: x * 3, cosas: x < 2 ? 'cuadernos' : 'libros' }), x, Y0, zF + 0.14);
  const us = new THREE.Group(); bx(us, K, 0.3, 0.02, 0.22, PZ.robleL, 0, 0.32, 0, O(0.0012)); for (const s of [-1, 1]) bx(us, K, 0.02, 0.32, 0.18, EX.fundicionD, s * 0.13, 0.16, 0, O(0.001)); bx(us, K, 0.26, 0.02, 0.14, PZ.robleL, 0, 0.19, 0.24, O(0.0012)); bx(us, K, 0.26, 0.16, 0.015, PZ.robleL, 0, 0.29, 0.31, O(0.0012));
  pon(g, us, 1.55, Y0, zF + 0.62); pon(g, globo(K, { r: 0.16, pie: 0.42 }), 2.15, Y0, zF + 0.7);
  // Argentina: contra el muro de la izquierda, el planisferio, el estante de los cuadernos y una vitrina
  const ar = new THREE.Group(); pon(g, ar, -L / 2 + 0.16, Y0, 0.35); ar.rotation.y = Math.PI / 2;
  pon(ar, cartelPais(K, 'RÉPUBLIQUE ARGENTINE', 'argentina', { ancho: 1.1 }), 0, 0, 0.16);
  bx(ar, K, 0.62, 0.42, 0.02, PZ.robleD, 0.12, 0.66, -0.05, O(0.0012)); cara(ar, K, matRep(K, 'pal-mundo', texMundo(), 1, 1), 0.58, 0.38, 0.12, 0.66, -0.038);
  bx(ar, K, 0.36, 0.5, 0.16, PZ.robleD, -0.34, 0.25, 0.03, O(0.0015)); for (const y of [0.17, 0.33, 0.49]) { bx(ar, K, 0.34, 0.012, 0.15, PZ.roble, -0.34, y, 0.04, { sinTinta: true }); for (let i = 0; i < 3; i++) pon(ar, pilaCuadernos(K, 3, y * 10 + i), -0.45 + i * 0.11, y + 0.006, 0.05); }
  pon(ar, vitrina(K, { w: 0.5, d: 0.26, semilla: 7, cosas: 'objetos' }), 0.25, 0, 0.4);
  // la isla del centro: Chile y Bélgica, espalda con espalda, y el gran globo de pie
  pon(g, cartelPais(K, 'CHILI', 'chile', { ancho: 0.6, alto: 1.0 }), 0.9, Y0, 0.5);
  pon(g, vitrina(K, { w: 0.55, d: 0.3, semilla: 11, cosas: 'cuadernos' }), 0.9, Y0, 0.72);
  const be = cartelPais(K, 'BELGIQUE', 'belgica', { ancho: 0.6, alto: 1.0 }); be.rotation.y = Math.PI / 2; pon(g, be, 1.85, Y0, 0.62);
  const vb = vitrina(K, { w: 0.5, d: 0.28, semilla: 13, cosas: 'libros' }); vb.rotation.y = Math.PI / 2; pon(g, vb, 2.05, Y0, 0.62);
  pon(g, globo(K, { r: 0.2, pie: 0.5 }), -0.85, Y0, 0.62);
  for (let i = 0; i < 3; i++) pon(g, pilaCuadernos(K, 5 + i, 30 + i), -0.25 + i * 0.13, Y0 + 0.36, 0.78);
  bx(g, K, 0.5, 0.025, 0.24, PZ.roble, -0.12, Y0 + 0.34, 0.78, O(0.0015)); for (const s of [-1, 1]) bx(g, K, 0.025, 0.33, 0.2, PZ.robleD, -0.12 + s * 0.22, Y0 + 0.165, 0.78, O(0.001));
  // las banderas de la nave, colgadas de la viga
  ['japon', 'francia', 'eeuu', 'argentina', 'chile', 'belgica'].forEach((p, i) => { const b = banderaPais(K, p, { h: 0.01, ancho: 0.26, semilla: i * 2, mastil: false, vel: 0.4 }); b.position.set(-1.62 + i * 0.65, HG - 0.12, -0.62); b.rotation.y = Math.PI / 2 + 0.5; raiz.add(b); });

  raiz.userData.ficha = { titulo: 'Las secciones escolares', texto: 'cada país traía sus pupitres, mapas, cuadernos y trabajos de alumnos: la escuela de todo el mundo en una sola nave' };
  return raiz;
}

/* ============================================================
   C · EL AULA MODELO de 1889, abierta por el frente
   ============================================================ */
const AW = 3.0, AD = 2.2, AH = 1.25, AY = 0.1;
export function aulaModelo(K) {
  const raiz = new THREE.Group(), g = new THREE.Group(); raiz.add(g);
  pon(g, K.malla(K.caja(AW + 0.24, AY - 0.01, AD + 0.24), matCaliza(K, AW, 0.2), O(0.004)), 0, (AY - 0.01) / 2, 0);
  pon(g, K.malla(K.caja(AW, 0.012, AD), matRep(K, 'pal-parquet', texParquet(), 5, 4), { sinTinta: true }), 0, AY - 0.004, 0);
  for (let i = 0; i < 2; i++) bx(g, K, 1.2 + 0.2 * (1 - i), 0.04, 0.16, EX.calizaL, 0, 0.02 + i * 0.04 - 0.02, AD / 2 + 0.22 - 0.06 * i, O(0.0015));
  // los muros: el del fondo y el de la izquierda enteros (estuco con zócalo de roble), el de la derecha cortado
  const muro = (w, d, x, z, h = AH) => { pon(g, K.malla(K.caja(w, h, d), PZ.estuco, O(0.004)), x, AY + h / 2, z); };
  muro(AW, 0.1, 0, -AD / 2 + 0.05); muro(0.1, AD, -AW / 2 + 0.05, 0);
  pon(g, K.malla(K.caja(0.1, 0.42, AD), PZ.estuco, O(0.004)), AW / 2 - 0.05, AY + 0.21, 0); bx(g, K, 0.06, 0.012, AD - 0.12, PZ.corte, AW / 2 - 0.05, AY + 0.426, 0, { sinTinta: true });
  bx(g, K, AW - 0.2, 0.3, 0.012, PZ.robleD, 0, AY + 0.15, -AD / 2 + 0.106, O(0.0012)); bx(g, K, 0.012, 0.3, AD - 0.2, PZ.robleD, -AW / 2 + 0.106, AY + 0.15, 0, O(0.0012));
  bx(g, K, AW - 0.2, 0.025, 0.02, PZ.roble, 0, AY + 0.31, -AD / 2 + 0.11, { sinTinta: true }); bx(g, K, 0.02, 0.025, AD - 0.2, PZ.roble, -AW / 2 + 0.11, AY + 0.31, 0, { sinTinta: true });
  // afuera: los pilares de ladrillo con sus bandas de piedra, el dintel con el letrero y la cornisa
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { bx(g, K, 0.16, AH + 0.12, 0.16, EX.ladrillo, sx * AW / 2, AY + (AH + 0.12) / 2, sz * AD / 2, O(0.003)); for (const y of [0.35, 0.8]) bx(g, K, 0.18, 0.05, 0.18, EX.calizaL, sx * AW / 2, AY + y, sz * AD / 2, O(0.0015)); bx(g, K, 0.2, 0.06, 0.2, EX.caliza, sx * AW / 2, AY + AH + 0.15, sz * AD / 2, O(0.0015)); }
  bx(g, K, AW + 0.1, 0.06, 0.16, EX.calizaL, 0, AY + AH + 0.03, -AD / 2, O(0.002)); bx(g, K, 0.16, 0.06, AD + 0.1, EX.calizaL, -AW / 2, AY + AH + 0.03, 0, O(0.002));
  bx(g, K, AW, 0.14, 0.08, EX.caliza, 0, AY + AH + 0.07, AD / 2, O(0.002));
  cara(g, K, matRep(K, 'pal-t-ecole', texTexto('ecole', 'ÉCOLE PRIMAIRE PUBLIQUE · CLASSE MODÈLE', { w: 384, h: 32, fondo: '#2e3b5e', color: '#f2e2a8', fuente: 'bold 16px Georgia, serif' }), 1, 1), AW - 0.4, 0.1, 0, AY + AH + 0.07, AD / 2 + 0.042);
  for (const s of [-1, 1]) pon(raiz, bandera(K, { h: 0.45, ancho: 0.26, semilla: s }), s * AW / 2, AY + AH + 0.18, AD / 2);
  // las ventanas altas de la izquierda (vistas desde adentro)
  for (const z of [-0.6, 0.0]) { bx(g, K, 0.014, 0.66, 0.38, PZ.robleD, -AW / 2 + 0.104, AY + 0.75, z, O(0.0012)); cara(g, K, matRep(K, 'pal-vano', texVano(), 1, 1), 0.32, 0.62, -AW / 2 + 0.113, AY + 0.75, z, 'x', 1); }
  // la tarima, el escritorio de la maestra con su silla y el globo
  pon(g, K.malla(K.caja(1.5, 0.07, 0.52), PZ.roble, O(0.002)), 0, AY + 0.035, -AD / 2 + 0.36);
  bx(g, K, 0.5, 0.025, 0.24, PZ.robleL, -0.1, AY + 0.07 + 0.31, -AD / 2 + 0.42, O(0.0015)); bx(g, K, 0.46, 0.3, 0.2, PZ.robleD, -0.1, AY + 0.07 + 0.15, -AD / 2 + 0.41, O(0.0015));
  pon(g, globo(K, { r: 0.05, pie: 0.05 }), 0.06, AY + 0.07 + 0.32, -AD / 2 + 0.42);
  pon(g, pilaCuadernos(K, 5, 3), -0.25, AY + 0.07 + 0.32, -AD / 2 + 0.42);
  const silla = new THREE.Group(); bx(silla, K, 0.14, 0.02, 0.14, PZ.roble, 0, 0.2, 0, O(0.001)); bx(silla, K, 0.14, 0.2, 0.02, PZ.roble, 0, 0.3, -0.07, O(0.001)); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bx(silla, K, 0.016, 0.2, 0.016, PZ.robleD, a * 0.06, 0.1, b * 0.06, { sinTinta: true });
  pon(g, silla, -0.1, AY + 0.07, -AD / 2 + 0.22);
  // el pizarrón, el mapa de Francia y el cuadro del sistema métrico en el muro del fondo
  const zm = -AD / 2 + 0.106;
  bx(g, K, 1.0, 0.56, 0.02, PZ.robleD, 0.3, AY + 0.74, zm, O(0.0015)); cara(g, K, matRep(K, 'pal-pizarron', texPizarron(), 1, 1), 0.94, 0.5, 0.3, AY + 0.74, zm + 0.012);
  bx(g, K, 0.96, 0.02, 0.05, PZ.roble, 0.3, AY + 0.45, zm + 0.025, O(0.001)); bx(g, K, 0.04, 0.012, 0.012, '#f4f2ea', 0.5, AY + 0.465, zm + 0.03, { sinTinta: true });
  bx(g, K, 0.6, 0.56, 0.02, PZ.robleD, -0.95, AY + 0.78, zm, O(0.0015)); cara(g, K, matRep(K, 'pal-francia', texFrancia(), 1, 1), 0.56, 0.52, -0.95, AY + 0.78, zm + 0.012);
  bx(g, K, 0.42, 0.54, 0.02, PZ.robleD, 1.15, AY + 0.78, zm, O(0.0015)); cara(g, K, matRep(K, 'pal-metrico', texMetrico(), 1, 1), 0.38, 0.5, 1.15, AY + 0.78, zm + 0.012);
  // el crucifijo ya no: la escuela laica de 1882 colgaba el retrato de la República; aquí, el reloj de pared
  const rl = K.malla(K.cilindro(0.06, 0.06, 0.02, 14), PZ.robleD, O(0.0012)); rl.rotation.x = Math.PI / 2; rl.position.set(-0.3, AY + 1.12, zm + 0.01); g.add(rl);
  const rc = K.malla(K.cilindro(0.048, 0.048, 0.006, 14), '#f4efe0', { sinTinta: true }); rc.rotation.x = Math.PI / 2; rc.position.set(-0.3, AY + 1.12, zm + 0.022); g.add(rc);
  // el ábaco junto a la tarima, la estufa con su caño, el armario-museo escolar y las perchas con las capas
  pon(g, abaco(K), 0.98, AY, -AD / 2 + 0.72);
  const es = estufa(K, { cano: 0.95, alto: 1.12 }); pon(g, es, 1.15, AY, 0.0);
  pon(g, vitrina(K, { w: 0.5, d: 0.22, h: 0.5, semilla: 21, cosas: 'objetos' }), -1.15, AY, 0.85);
  bx(g, K, 0.02, 0.03, 0.42, PZ.robleD, -AW / 2 + 0.12, AY + 0.6, 0.5, O(0.001));
  for (let i = 0; i < 3; i++) { const c = K.malla(K.cono(0.045, 0.2, 6), [EX.azulR, EX.negro, EX.borgona][i], O(0.0012)); c.position.set(-AW / 2 + 0.15, AY + 0.48, 0.36 + i * 0.14); g.add(c); }
  // los pupitres de a dos, tres filas por dos columnas, mirando al pizarrón
  const filas = [-0.3, 0.2, 0.7], cols = [-0.6, 0.35];
  for (const z of filas) for (const x of cols) pon(g, pupitre2(K), x, AY, z);
  // afuera: el suelo, un castaño, la farola, los macizos
  raiz.userData.asientos = []; for (const z of filas) for (const x of cols) for (const s of [-1, 1]) raiz.userData.asientos.push([x + s * 0.14, z + 0.22]);
  raiz.userData.ficha = { titulo: 'El aula modelo de 1889', texto: 'la escuela gratuita, obligatoria y laica de las leyes de Ferry (1881-1882): pupitres de a dos, pizarrón, el sistema métrico y el mapa de Francia' };
  return raiz;
}

/* ---------- las tres opciones ---------- */
export function opciones(K) {
  const vivo = grupo => (t, dt) => animarTodo(grupo, t, dt);
  const tri = o => { let n = 0; o.traverseVisible(h => { if (h.isMesh && h.geometry) { const q = h.geometry.index ? h.geometry.index.count : h.geometry.getAttribute('position').count; n += q / 3 * (h.isInstancedMesh ? h.count : 1); } }); return Math.round(n); };
  const Q = new URLSearchParams(location.search), etA = Math.max(1, Math.min(3, +Q.get('etapa') || 3));
  const P = (g, list, s0, y = 0) => list.forEach(([t, x, z, r, pose], i) => { const p = gente(K, x, z, r, { tipo: t, semilla: s0 + i, pose: pose || (i % 3 === 2 ? 'quieto' : 'andar') }); p.position.y = y; g.add(p); });

  // A: el palacio cerrado, con su jardín
  const pA = palacio(K, { etapa: etA });
  const gA = new THREE.Group(), bA = new THREE.Group();
  bA.add(suelo(K, 8.6, 5.6, 0.4, 0.75, { tipo: 'grava', semilla: 4 }));
  pon(bA, parterre(K, 2.0, 1.0, -1.8, 2.75, { semilla: 2 }), 0, 0, 0); pon(bA, parterre(K, 2.0, 1.0, 1.8, 2.75, { semilla: 5 }), 0, 0, 0);
  for (const [x, z] of [[-0.75, 2.3], [0.75, 2.3], [-2.9, 2.3], [2.9, 2.3], [3.9, 1.0], [3.9, -1.0]]) pon(bA, farola(K), x, 0, z);
  for (const [x, z, s] of [[-3.75, -2.0, 1.0], [-3.75, 3.1, 0.95], [4.35, 3.1, 1.05], [4.35, -1.9, 0.9]]) pon(bA, castano(K, s, x * 3 + z), x, 0, z);
  pon(bA, banco(K), -2.9, 0, 3.35, Math.PI); pon(bA, banco(K), 2.9, 0, 3.35, Math.PI);
  fundir(K, pA, 0.004); fundir(K, bA, 0.005); gA.add(pA, bA);
  const genteA = etA === 1
    ? [['obrero', -0.9, 1.75, 0.4, 'cargar'], ['obrero', 1.4, 1.95, 2.5, 'cargar'], ['obrero', -1.8, 1.9, 0.2, 'quieto'], ['caballero', 0.2, 2.6, 3.4, 'quieto'], ['obrero', 2.0, 2.2, -0.6, 'cargar'], ['obrero', 3.0, 0.3, 1.2, 'quieto']]
    : [['caballero', -0.3, 2.25, 3.1], ['dama', 0.3, 2.4, 3.3], ['nina', 0.55, 2.55, 3.2], ['visitante', -0.2, 3.35, 0.2], ['dama', 0.1, 3.45, 0.5], ['institutriz', 2.4, 1.9, 2.2, 'quieto'], ['nino', 2.15, 2.0, 2.4], ['nina', 2.6, 2.05, 2.6], ['nino', 2.85, 1.95, 2.1],
       ['soldado', 3.6, 1.6, 4.0, 'quieto'], ['dama', -2.6, 1.8, 0.6], ['caballero', -3.0, 1.95, 0.8, 'quieto'], ['obrero', 3.3, -1.8, 1.5]];
  if (etA === 3) genteA.push(['caballero', 3.75, 0.25, -1.6], ['caballero', 3.95, -0.15, -1.4, 'quieto'], ['visitante', 4.05, 0.45, -1.7], ['caballero', 4.25, 0.1, -1.5], ['caballero', 3.55, -0.45, -1.2, 'quieto']);
  P(gA, genteA, 61);

  // B: el palacio abierto
  const pB = palacioAbierto(K), gB = new THREE.Group(), bB = new THREE.Group();
  bB.add(suelo(K, 7.0, 4.2, 0.2, 0.35, { tipo: 'grava', semilla: 6 }));
  pon(bB, castano(K, 1.0, 5), -3.2, 0, -1.6); pon(bB, castano(K, 0.9, 8), 3.35, 0, -1.5); pon(bB, farola(K), 3.1, 0, 0.6); pon(bB, farola(K), -3.2, 0, 1.4);
  fundir(K, pB, 0.004); fundir(K, bB, 0.005); gB.add(pB, bB);
  P(gB, [['dama', -1.95, -0.2, 3.3, 'quieto'], ['nina', -1.65, -0.15, 3.0, 'quieto'], ['caballero', 0.05, 0.05, 3.2, 'quieto'], ['visitante', 1.75, 0.05, 3.0, 'quieto'], ['institutriz', -1.1, 1.0, 4.0], ['nino', -0.8, 1.08, 3.9], ['dama', 1.45, 1.05, 2.6, 'quieto']], 81, Y0);

  // C: el aula modelo, con la clase en marcha y dos visitantes mirando desde afuera
  const pC = aulaModelo(K), gC = new THREE.Group(), bC = new THREE.Group();
  bC.add(suelo(K, 4.8, 3.8, 0.2, 0.45, { tipo: 'grava', semilla: 8 }));
  pon(bC, parterre(K, 1.0, 0.6, 1.9, 1.9, { semilla: 3, macizo: false }), 0, 0, 0); pon(bC, castano(K, 0.95, 4), -2.1, 0, -1.4); pon(bC, farola(K), -1.85, 0, 1.6);
  fundir(K, pC, 0.004); fundir(K, bC, 0.005); gC.add(pC, bC);
  pC.userData.asientos.forEach(([x, z], i) => { if (i === 3 || i === 10) return; const p = gente(K, x, z, Math.PI, { tipo: i % 3 === 1 ? 'nina' : 'nino', semilla: 101 + i, pose: 'sentado', e: { asiento: 0.19 } }); p.position.y = AY; gC.add(p); });
  const ma = persona(K, -0.55, -AD / 2 + 0.35, 0.35, { tipo: 'dama', colorRopa: '#3a3a44', semilla: 4, pose: 'senal', vestir: { sombrero: null } }); ma.position.y = AY + 0.07; gC.add(ma);
  P(gC, [['caballero', 0.9, 1.85, 3.5, 'quieto'], ['dama', 1.25, 1.95, 3.3, 'quieto'], ['nino', -0.6, 1.8, 3.0, 'quieto']], 121);

  const nA = tri(pA), nB = tri(pB), nC = tri(pC), cA = tri(gA), cB = tri(gB), cC = tri(gC);
  window.__expo = Object.assign(window.__expo || {}, { palacio: { A: nA, B: nB, C: nC, tarjetas: [cA, cB, cC], etapa: etA } });
  const k = n => Math.round(n / 1000) + ' k';
  return [
    { g: gA, pieza: pA, anim: vivo(gA), reco: true,
      nombre: 'El palacio de Formigé, cerrado' + (etA !== 3 ? ` (etapa ${etA})` : ''),
      texto: 'La galería larga de arcadas de hierro pintado de azul con sus vidrieras, el friso de terracota con las placas de mayólica turquesa y oro, la cornisa con su fila de remates dorados y, encima, la bóveda de vidrio de la nave con sus costillas azules, que se ve entera en el costado con su abanico. En las esquinas, cuatro pabellones de estuco con su cúpula cuadrada de cerámica. Al centro, el pórtico: el gran arco con la arquivolta de cerámica, las columnas pareadas de mayólica, el letrero, el ático y la gran cúpula esmaltada turquesa, azul y oro con su linterna. Esta es la etapa 3, la del congreso: el hemiciclo de vidrio de la sala pegado al costado, los delegados que entran, la pancarta del arco, las banderas de los países en la cornisa y la gran bandera sobre la cúpula.',
      nota: `Recomiendo esta: el palacio es la pieza del saber y cambia de silueta en cada etapa (1: el esqueleto de hierro, la cúpula en costillas y los pabellones con andamio; 2: terminado, con las banderas y las vitrinas a la vista por el arco; 3: lo de esta tarjeta). Se ven las otras con &etapa=1 o &etapa=2 en la dirección. Firme: Formigé y la estructura de hierro y vidrio. Por confirmar: la cerámica turquesa, azul y oro de la cúpula y los pabellones de esquina (de memoria, sin fuente a mano). Estimado: el número de vanos, el dibujo del friso y el hemiciclo del congreso (licencia: no está verificado dónde sesionó el congreso de enseñanza de 1889). El palacio solo: ${k(nA)} triángulos.`,
      motor: 'En el juego: palacio(K, { etapa: 1 | 2 | 3 }) es la pieza del saber «el Congreso de 1889»; al tocarlo se abre la maqueta B. Las banderas y la gran bandera de la cúpula se mueven.' },
    { g: gB, pieza: pB, anim: vivo(gB),
      nombre: 'El palacio abierto: las secciones de los países',
      texto: 'La misma nave sin techo ni fachada del frente, como una maqueta: el muro del fondo y el de la izquierda con sus arcadas vistas desde adentro, los pabellones del frente cortados, las columnas de hierro azul con su viga y los arranques de la bóveda. Adentro, las secciones con su cartel y su bandera: Japón con la pared de trabajos de alumnos (caligrafía y dibujos) y sus mesas bajas; Francia con el mapa mural, el cuadro del sistema métrico, el planisferio, dos pupitres de a dos y la mesa de los cuadernos; Estados Unidos con sus vitrinas, el pupitre de hierro de una plaza y el globo de pie; Argentina contra el muro, con el planisferio y el estante de cuadernos; Chile y Bélgica en la isla del centro. Las banderas cuelgan de la viga y los visitantes miran.',
      nota: `Firme: las secciones escolares por país en el palacio (Japón, Argentina, Estados Unidos, Chile y Bélgica expusieron), los pupitres, mapas murales, globos y cuadernos de alumnos. Estimado: la disposición de las secciones y lo que hay en cada vitrina. La maqueta sola: ${k(nB)} triángulos.`,
      motor: 'En el juego: palacioAbierto(K) reemplaza al palacio cerrado mientras su ficha está abierta (como el castillo de Yverdon); las luces de los cuadernos se pueden posar sobre las mesas.' },
    { g: gC, pieza: pC, anim: vivo(gC),
      nombre: 'El aula modelo de 1889, abierta por el frente',
      texto: 'Un pabellón propio de ladrillo y piedra con el letrero «École primaire publique · Classe modèle» y dos banderas, abierto por el frente y con el muro de la derecha cortado para mirar adentro. Seis pupitres de a dos de roble, con su tintero, en tres filas; los niños de delantal sentados mirando al pizarrón. Al fondo, sobre la tarima, la maestra señala la lección escrita en tiza; a los lados del pizarrón, el mapa mural de Francia y el cuadro del sistema métrico; el reloj encima. El escritorio con el globo y los cuadernos, el ábaco de pie, la estufa de hierro con su caño, el armario-museo de las lecciones de cosas, las perchas con las capas y, afuera, unos visitantes que miran la clase.',
      nota: `Firme: el aula de las leyes de Ferry (gratuita en 1881, obligatoria y laica en 1882), el pupitre de a dos con tintero, la tarima, el pizarrón, el cuadro métrico, el mapa mural de Francia (los de Vidal-Lablache son de 1885), el museo escolar y la estufa. Estimado: las proporciones del pabellón. El aula sola: ${k(nC)} triángulos.`,
      motor: 'En el juego: aulaModelo(K) es una pieza aparte que puede ser una etapa del saber del aula; userData.asientos da los lugares de los niños para que los paseantes se sienten.' },
  ];
}
