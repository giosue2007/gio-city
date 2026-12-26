// L'intérieur des bâtiments, en 3D : le hall et la suite de Gio Hôtel, la pelouse du stade, Gio Bank et son coffre.
//
// Un lieu = une scène à part, construite la première fois qu'on entre. On y marche comme dehors :
//   depart = [x, z, angle] · zones = là où on peut marcher · points = les boutons qui apparaissent quand on s'approche.
// Dans chaque lieu, on entre par +z et on regarde vers -z.
import * as THREE from "three";
import { Chantier, coque, enneiger, hasard, matiere, modele, nuit, toile } from "./kit.js";
import { stade } from "./batiments/stade.js";
import { cineHall, cineSalle, market, shop } from "./lieux.js";
import { maison } from "./maisons.js";
import { aeroportHall, pizzeria } from "./lieux2.js";

const boite = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const PEAUX = ["#f1c7a5", "#d9a47c", "#a9714b", "#7a4d33"];

export function creerInterieurs(o) {
  const L = (x) => matiere({ env: 0.45, ...x }), { matieres } = o;
  const dedans = { ...matieres, uni: enneiger(L(), "uni"), dalles: L({ map: matieres.dalles.map, brut: 0.3 }), laque: enneiger(L({ brut: 0.2, metal: 0.15, env: 1 }), "laque", null, { grain: false }),
    enseigne: new THREE.MeshBasicMaterial({ vertexColors: true }),              // toujours allumé
    marbre: L({ map: toile(1024, 1024, dessinMarbre), brut: 0.16 }), bois: L({ map: toile(1024, 1024, dessinBois), brut: 0.42 }),
    miroir: L({ brut: 0.08, metal: 0.3, env: 1.2 }), chene: L({ map: toile(512, 512, dessinChene), brut: 0.45 }), verre: L({ transparent: true, opacity: 0.2, depthWrite: false, brut: 0.04, env: 1 }),
  };
  const outils = { ...o, dedans }, faits = {};
  const plans = { hotel: hall, suite, banque: hallBanque, stade: pelouse, cine: cineHall, salle: cineSalle, market, shop, aeroport: aeroportHall, pizzeria };
  const ouvrir = (id) => (faits[id] ||= id.startsWith("maison-") ? maison(outils, +id.slice(7)) : plans[id](outils));
  return { dedans, ouvrir };
}

// ------------------------------------------------------------------ les dessins au sol
function dessinMarbre(g, w) {
  const r = hasard(21), p = w / 4;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    g.save(); g.beginPath(); g.rect(x * p, y * p, p, p); g.clip();
    g.fillStyle = (x + y) % 2 ? "#e9dfcc" : "#fffdf7"; g.fillRect(x * p, y * p, p, p);
    for (let k = 0; k < 5; k++) {
      g.strokeStyle = `rgba(120,100,80,${0.05 + r() * 0.12})`; g.lineWidth = 1 + r() * 2; g.beginPath();
      let a = x * p + r() * p, b = y * p; g.moveTo(a, b); while (b < (y + 1) * p) { a += r.entre(-22, 22); b += r.entre(10, 30); g.lineTo(a, b); } g.stroke();
    }
    g.restore();
  }
}
function dessinBois(g, w, h) {
  const r = hasard(4);
  for (let i = 0; i < 8; i++) for (let j = -1; j < 2; j++) {
    const l = 205 + r() * 50, y = (j + (i % 2) / 2) * h / 1.5; g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(i * w / 8, y, w / 8, h / 1.5);
    g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(i * w / 8, y, 2, h); g.fillRect(i * w / 8, y, w / 8, 2);
    for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(0,0,0,.06)"; g.fillRect(i * w / 8 + r() * w / 8, y, 2, h / 1.5); }
  }
}

// le bois des meubles : des veines fines
function dessinChene(g, w, h) {
  const r = hasard(12); g.fillStyle = "#ece6de"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const y = r() * h, a = 0.05 + r() * 0.13; g.strokeStyle = r() < 0.75 ? `rgba(70,40,20,${a})` : `rgba(255,255,255,${a * 1.6})`; g.lineWidth = 0.6 + r() * 3; for (const k of [-h, 0, h]) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + k + Math.sin(x / w * Math.PI * 2 + i) * 5 + Math.sin(x / w * Math.PI * 4 + i * 2) * 2); g.stroke(); } }
}

// ------------------------------------------------------------------ les outils communs
export function sol(ch, matiere, w, d, x, z, couleur, metres = 6, y = 0) {
  const g = new THREE.PlaneGeometry(w, d), u = g.attributes.uv; g.rotateX(-Math.PI / 2);
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / metres, u.getY(i) * d / metres);
  ch.forme(matiere, g, couleur, x, y, z);
}
// une baie vitrée le long de x (à tourner avec ch.dans) : montants, linteau, vitre
export function baie(ch, l, h, n, couleur, bas = 0.3) {
  ch.boite("uni", l, bas, 0.4, 0, 0, 0, couleur); ch.boite("uni", l, 0.9, 0.4, 0, h - 0.9, 0, couleur);
  for (let i = 0; i <= n; i++) ch.boite("uni", 0.28, h, 0.42, -l / 2 + i * l / n, 0, 0, couleur);
  ch.boite("uni", l, 0.12, 0.2, 0, h * 0.62, 0, couleur); ch.boite("verre", l, h - bas - 0.9, 0.04, 0, bas, 0, "#cfeaf2");
}
export function personne(ch, x, z, ry, { haut = "#0f6a87", bas = "#26343c", peau = PEAUX[0], cheveux = "#3a2a20", y = 0 } = {}) {
  ch.dans(x, z, ry, () => {
    const cap = (a, h) => new THREE.CapsuleGeometry(a, h, 3, 10);
    for (const s of [-1, 1]) { ch.forme("uni", cap(0.08, 0.68), bas, s * 0.095, y + 0.52, 0); ch.boite("uni", 0.1, 0.08, 0.27, s * 0.095, y, 0.05, "#2a2523"); ch.forme("uni", cap(0.055, 0.42), haut, s * 0.245, y + 1.2, 0.02, 0, 0, s * 0.1); ch.forme("uni", new THREE.SphereGeometry(0.055, 8, 6), peau, s * 0.27, y + 0.92, 0.03); }
    ch.forme("uni", cap(0.175, 0.34).scale(1.1, 1, 0.68), haut, 0, y + 1.21, 0); ch.forme("uni", cap(0.135, 0.06).scale(1.05, 1, 0.8), bas, 0, y + 0.92, 0); ch.cylindre("uni", 0.052, 0.06, 0.12, 0, y + 1.47, 0, peau, 10);
    ch.forme("uni", new THREE.SphereGeometry(0.11, 18, 14).scale(0.9, 1.2, 1), peau, 0, y + 1.68, 0.01); ch.forme("uni", new THREE.SphereGeometry(0.122, 18, 10, 0, 6.3, 0, 1.75).scale(0.95, 1.14, 1.02).rotateX(-0.35), cheveux, 0, y + 1.7, -0.014); ch.forme("uni", new THREE.ConeGeometry(0.016, 0.05, 6).rotateX(1.2), peau, 0, y + 1.665, 0.122);
    for (const s of [-1, 1]) ch.forme("uni", new THREE.SphereGeometry(0.013, 8, 6), "#17110e", s * 0.036, y + 1.695, 0.108); ch.boite("uni", 0.045, 0.008, 0.01, 0, y + 1.62, 0.112, "#9a5648");
  });
}
export function canape(ch, x, z, ry, couleur, l = 2.6) {
  ch.solide(x, z, Math.abs(Math.cos(ry)) > 0.5 ? l : 1.1, Math.abs(Math.cos(ry)) > 0.5 ? 1.1 : l);
  ch.dans(x, z, ry, () => {
    ch.boite("uni", l, 0.28, 1, 0, 0.14, 0, couleur); ch.boite("uni", l, 0.75, 0.24, 0, 0.3, -0.42, couleur);
    for (const s of [-1, 1]) ch.boite("uni", 0.22, 0.6, 1, s * (l / 2 - 0.11), 0.14, 0, couleur);
    const n = Math.round(l / 1.1); for (let i = 0; i < n; i++) ch.boite("uni", (l - 0.5) / n - 0.05, 0.16, 0.74, -l / 2 + 0.25 + (i + 0.5) * (l - 0.5) / n, 0.42, 0.08, "#fff3df");
  });
}
function tableau(ch, x, y, z, ry, w, h, dessin) {
  ch.dans(x, z, ry, () => {
    ch.boite("uni", w + 0.2, h + 0.2, 0.08, 0, y - 0.1, 0, "#e3b75a");
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: toile(512, Math.round(512 * h / w), dessin, false) }));
    ch.ajoute(m, 0, y + h / 2, 0.06);
  });
}
const dessinMer = (g, w, h) => {
  const d = g.createLinearGradient(0, 0, 0, h * 0.6); d.addColorStop(0, "#f4a261"); d.addColorStop(1, "#ffe3b8"); g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(w * 0.62, h * 0.5, h * 0.13, 0, 7); g.fill();
  ["#2f8fa8", "#1f7a94", "#0f6a87", "#0b5068"].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.56 + i * 0.11) + Math.sin(x * 0.02 + i * 2) * 7); g.lineTo(w, h); g.fill(); });
};

// une scène fermée : une lumière du plafond (avec ombres) et une lumière douce partout
export function scenePiece(o, fond, { force = 1.7, doux = 1.75, haut = [5, 16, 7], large = 22 } = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color(fond); scene.environment = o.reflets;
  const vraie = !!o.reflets; if (vraie) { force *= 1.5; doux *= 1.05; }
  const lampe = new THREE.DirectionalLight("#fff0d8", force); lampe.position.set(...haut); lampe.castShadow = o.soleil.castShadow;
  lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -0.0008; lampe.shadow.normalBias = 0.03;
  Object.assign(lampe.shadow.camera, { left: -large, right: large, top: large, bottom: -large, near: 1, far: 50 });
  scene.add(lampe, new THREE.HemisphereLight("#fff8ec", "#f3e9dc", doux));
  return scene;
}
// la mer et le ciel qu'on voit par les fenêtres
export function dehors(o, scene, ch, y, voiliers = []) {
  scene.add(o.ciel.clone());
  const eau = new THREE.MeshBasicMaterial({ color: "#2fa3bd" }), mer = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), eau), jour = new THREE.Color("#1f6f8c"), noir = new THREE.Color("#0c2140");
  mer.rotation.x = -Math.PI / 2; mer.position.y = y; scene.add(mer);
  const b = modele([[coque(2.6, 8.5, 1.3), "#ffffff", 0, 0, 0], [new THREE.CylinderGeometry(0.07, 0.1, 10.5, 5), "#e9edf0", 0, 6.4, 0.7], [new THREE.ConeGeometry(2.6, 8.4, 3).scale(0.06, 1, 1), "#fff6e6", 0, 6, -1.1]]);
  const flotte = voiliers.map(([x, z, t]) => { const m = new THREE.Mesh(b, o.dedans.uni); m.scale.setScalar(t); m.position.set(x, y, z); scene.add(m); return m; });
  ch.anime.push(() => {
    eau.color.lerpColors(jour, noir, nuit.value);
    flotte.forEach((m, i) => { m.position.x = voiliers[i][0] + Math.sin(o.temps.value * 0.02 + i * 2) * 60; m.rotation.set(0, Math.cos(o.temps.value * 0.02 + i * 2) > 0 ? 1.57 : -1.57, Math.sin(o.temps.value * 0.8 + i) * 0.05); });
  });
}
// murs et plafond ne font pas d'ombre : la lumière du plafond passe
export function finir(scene, murs, meubles) {
  murs.finir(scene).traverse((m) => { m.castShadow = false; });
  meubles.finir(scene).traverse((m) => { if (m.material?.transparent) m.castShadow = false; });
  const anime = [...murs.anime, ...meubles.anime];
  return { scene, solides: [...murs.solides, ...meubles.solides], avance: () => { for (const f of anime) f(); } };
}

// ------------------------------------------------------------------ Gio Hôtel : le hall
function hall(o) {
  const scene = scenePiece(o, "#cfeaf2"), m = new Chantier(o.dedans), c = new Chantier(o.dedans);
  const W = 34, D = 26, H = 9, SABLE = "#fbefd9", MER = "#0f6a87", OR = "#f2b544", CORAIL = "#e0785c";
  sol(m, "marbre", W, D, 0, 0, "#ffffff", 8); m.boite("uni", W, 0.3, D, 0, H, 0, "#fffaf0");
  for (let x = -12; x <= 12; x += 6) m.boite("uni", 0.5, 0.5, D, x, H - 0.5, 0, "#f3dfb8"); for (let z = -9; z <= 9; z += 6) m.boite("uni", W, 0.5, 0.5, 0, H - 0.5, z, "#f3dfb8");
  m.boite("uni", W, H, 0.4, 0, 0, -D / 2 - 0.2, SABLE); m.boite("uni", 0.4, H, D, W / 2 + 0.2, 0, 0, SABLE);
  m.dans(-W / 2, 0, Math.PI / 2, () => baie(m, D, H, 6, "#fffaf0"));
  for (const s of [-1, 1]) m.dans(s * 10.5, D / 2, 0, () => baie(m, 13, H, 3, "#fffaf0"));
  m.boite("uni", 8, 3.4, 0.5, 0, H - 3.4, D / 2, MER); m.boite("verre", 8, H - 3.4, 0.05, 0, 0, D / 2, "#cfeaf2"); for (const x of [-4, 0, 4]) m.boite("uni", 0.2, H - 3.4, 0.3, x, 0, D / 2, OR);
  dehors(o, scene, m, -4, [[-160, 40, 3], [-240, -60, 4], [-120, -110, 2.4]]);
  m.boite("uni", 26, 0.3, 60, -30.5, -0.6, 0, "#ecdcb8"); for (let i = 0; i < 7; i++) m.pose("palmier", -21 - (i % 2) * 5, -14 + i * 5, { y: -0.4, ry: i, taille: 0.8 });

  // la réception
  m.boite("uni", 16, 6.6, 0.3, 0, 1, -D / 2 + 0.2, MER); m.boite("enseigne", 16.4, 0.12, 0.36, 0, 7.6, -D / 2 + 0.2, OR); m.boite("enseigne", 16.4, 0.12, 0.36, 0, 0.95, -D / 2 + 0.2, OR);
  m.texte("GIO HÔTEL", 1.5, 0.25, 0, 4.6, -D / 2 + 0.55, "#fff3d6", OR);
  for (let i = 0; i < 24; i++) { c.boite("uni", 0.5, 0.42, 0.25, -5.2 + (i % 12) * 0.95, 2.3 + Math.floor(i / 12) * 0.62, -D / 2 + 0.48, "#8a5a3c"); if (i % 3) c.boite("enseigne", 0.07, 0.18, 0.05, -5.2 + (i % 12) * 0.95, 2.4 + Math.floor(i / 12) * 0.62, -D / 2 + 0.63, OR); }
  c.boite("bois", 12, 1.1, 1, 0, 0, -8.6, "#9a6239"); c.boite("marbre", 12.4, 0.1, 1.3, 0, 1.1, -8.6, "#ffffff"); c.boite("enseigne", 11.6, 0.08, 0.05, 0, 0.12, -8.06, "#ffd890"); c.solide(0, -10.3, 12.6, 5);
  for (const x of [-3.6, 0, 3.6]) { c.boite("uni", 0.62, 0.42, 0.04, x + 0.9, 1.3, -8.7, "#20303a"); c.cylindre("enseigne", 0.02, 0.09, 0.07, x - 0.5, 1.2, -8.3, OR, 12); }
  personne(c, -3.6, -9.9, 0, { peau: PEAUX[1] }); personne(c, 0, -9.9, 0, { haut: "#123f52", cheveux: "#7a4a22" }); personne(c, 3.6, -9.9, 0, { peau: PEAUX[3], cheveux: "#17110e" });
  c.boite("uni", 4, 0.03, 15, 0, 0.01, 3.4, "#b8443a"); for (const s of [-1, 1]) c.boite("uni", 0.12, 0.035, 15, s * 1.85, 0.01, 3.4, OR);

  // colonnes, lustre, salons
  for (const x of [-9, 9]) for (const z of [-5, 5]) { c.cylindre("uni", 0.5, 0.56, H - 1.4, x, 0.6, z, "#fffaf0", 20); c.boite("uni", 1.5, 0.6, 1.5, x, 0, z, "#f3dfb8"); c.boite("uni", 1.5, 0.8, 1.5, x, H - 1.3, z, "#f3dfb8"); c.solide(x, z, 1.4, 1.4); }
  m.cylindre("uni", 0.04, 0.04, 2, 0, H - 2.4, 0, OR, 6);
  for (const [r, y, n] of [[2.6, 5.7, 22], [1.7, 6.3, 14], [0.8, 6.9, 8]]) { m.forme("uni", new THREE.TorusGeometry(r, 0.05, 6, 40).rotateX(Math.PI / 2), OR, 0, y, 0); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; m.forme("enseigne", new THREE.SphereGeometry(0.13, 10, 8), "#fff0c4", Math.cos(a) * r, y + 0.16, Math.sin(a) * r); m.forme("verre", new THREE.OctahedronGeometry(0.12), "#ffffff", Math.cos(a) * r, y - 0.25, Math.sin(a) * r); } }
  for (const z of [-5.5, 5]) {
    c.boite("uni", 6.5, 0.03, 6, -13.2, 0.01, z, z > 0 ? "#cfe6ea" : "#f3d4c4"); canape(c, -13.2, z - 2.1, 0, z > 0 ? MER : CORAIL); canape(c, -13.2, z + 2.1, Math.PI, z > 0 ? MER : CORAIL);
    c.cylindre("marbre", 0.75, 0.75, 0.07, -13.2, 0.45, z, "#ffffff", 24); c.cylindre("uni", 0.08, 0.3, 0.45, -13.2, 0, z, OR, 12); c.pose("fleurs", -13.2, z, { y: 0.5, taille: 0.45, teinte: CORAIL }); c.solide(-13.2, z, 1.3, 1.3);
  }
  for (const [x, z] of [[-15.8, 11.6], [15.6, 11.6], [-7.6, -11.6], [7.6, -11.6], [15.6, -11.6]]) { c.cylindre("uni", 0.55, 0.42, 0.9, x, 0, z, "#fffaf0", 18); c.pose("palmier", x, z, { y: 0.6, taille: 0.42, ry: x }); c.solide(x, z, 1.1, 1.1); }
  // une cliente et sa valise, un bagagiste et son chariot
  personne(c, 1.2, -6.9, Math.PI, { haut: CORAIL, bas: "#f3dfb8", cheveux: "#c98a3c" }); c.boite("uni", 0.5, 0.75, 0.3, 2, 0.08, -6.8, OR); c.solide(1.5, -6.9, 1.7, 0.8);
  personne(c, 6.4, 7, -2.2, { haut: "#b8443a", bas: "#20262a", peau: PEAUX[2] }); c.boite("uni", 1.5, 0.12, 0.9, 7.6, 0.2, 7.8, OR); c.boite("uni", 0.9, 0.5, 0.6, 7.4, 0.32, 7.8, "#8a5a3c"); c.boite("uni", 0.7, 0.4, 0.5, 7.5, 0.82, 7.8, MER);
  for (const s of [-1, 1]) c.cylindre("uni", 0.03, 0.03, 1.9, 7.6 + s * 0.7, 0.3, 7.8, OR, 8); c.boite("uni", 1.46, 0.05, 0.05, 7.6, 2.2, 7.8, OR); c.solide(7.1, 7.5, 2.4, 1.6);

  // l'aquarium, dans le mur de droite
  const A = 16.2; m.boite("uni", 1.4, 0.9, 9.4, A, 0, 5.4, "#123f52"); m.boite("uni", 1.4, 0.5, 9.4, A, 4.4, 5.4, "#123f52"); m.boite("enseigne", 0.1, 3.5, 9, A + 0.6, 0.9, 5.4, "#1b86a8"); m.solide(A, 5.4, 1.6, 9.6);
  for (const s of [-1, 1]) m.boite("uni", 1.4, 3.5, 0.3, A, 0.9, 5.4 + s * 4.55, "#123f52"); m.boite("verre", 0.05, 3.5, 9, A - 0.66, 0.9, 5.4, "#9be3f2");
  const r = hasard(41); for (let i = 0; i < 16; i++) m.forme("enseigne", new THREE.ConeGeometry(0.1, r.entre(0.5, 1.5), 5), r.choix(["#2f9d74", "#e0785c", "#f2b544", "#c86b8e"]), A + r.entre(-0.4, 0.4), 1.3, 1.4 + i * 0.52);
  const poisson = modele([[new THREE.SphereGeometry(0.2, 10, 8).scale(0.4, 0.75, 1), "#ffffff", 0, 0, 0], [new THREE.ConeGeometry(0.15, 0.22, 4).scale(0.3, 1, 1).rotateX(Math.PI / 2), "#ffffff", 0, 0, -0.26]]);
  const N = 22, banc = new THREE.InstancedMesh(poisson, o.dedans.enseigne, N), k = new THREE.Color(), t = new THREE.Object3D(), F = Array.from({ length: N }, (_, i) => ({ y: r.entre(1.5, 4), x: r.entre(-0.35, 0.35), v: r.entre(0.25, 0.7), p: r() * 9, c: ["#ff9a4d", "#ffe066", "#ffffff", "#ff6b6b"][i % 4] }));
  F.forEach((f, i) => banc.setColorAt(i, k.set(f.c))); banc.frustumCulled = false; scene.add(banc);
  m.anime.push(() => { F.forEach((f, i) => { const a = o.temps.value * f.v + f.p; t.position.set(A + f.x, f.y + Math.sin(a * 2.3) * 0.12, 5.4 + Math.sin(a) * 4); t.rotation.set(0, Math.cos(a) > 0 ? 0 : Math.PI, 0); t.updateMatrix(); banc.setMatrixAt(i, t.matrix); }); banc.instanceMatrix.needsUpdate = true; });

  // l'ascenseur
  m.dans(W / 2, -6, -Math.PI / 2, () => { m.boite("uni", 4.4, 4, 0.3, 0, 0, 0.1, OR); for (const s of [-1, 1]) m.boite("uni", 1.75, 3.4, 0.3, s * 0.9, 0.1, 0.2, "#dfe6ea"); m.boite("enseigne", 1.2, 0.32, 0.32, 0, 3.58, 0.2, "#fff3d6"); m.texte("SUITE", 0.45, 0.08, 0, 4.4, 0.2, MER, OR); });
  tableau(m, 16.95, 2.2, -10.6, -Math.PI / 2, 2.6, 1.8, dessinMer);
  return { id: "hotel", site: "hotel", nom: "Gio Hôtel, le hall", ...finir(scene, m, c), depart: [0, 11.4, 0], zones: [[-W / 2, -D / 2, W / 2, D / 2]],
    points: [{ x: 15.5, z: -6, r: 4.5, texte: "🛗 Monter à la suite", va: "suite" }, { x: 0, z: -7.4, r: 4, texte: "🛎️ Réserver sur le site", ouvre: "hotel" }] };
}

// ------------------------------------------------------------------ Gio Hôtel : la suite, avec balcon sur la mer
function suite(o) {
  const scene = scenePiece(o, "#cfeaf2", { haut: [-4, 14, 6], large: 12, doux: 1.7 }), m = new Chantier(o.dedans), c = new Chantier(o.dedans);
  const W = 15, D = 11, H = 3.6, MER = "#0f6a87", OR = "#f2b544", CORAIL = "#e0785c", MUR = "#f9ecd6";
  sol(m, "bois", W, D, 0, 0, "#c99763", 4); m.boite("uni", W, 0.2, D, 0, H, 0, "#fffaf0"); m.boite("uni", W, H, 0.3, 0, 0, D / 2 + 0.15, MUR);
  for (const s of [-1, 1]) m.boite("uni", 0.3, H, D, s * (W / 2 + 0.15), 0, 0, s < 0 ? MER : MUR);
  // la baie ouverte, le balcon, la rambarde
  for (const s of [-1, 1]) { m.dans(s * 5, -D / 2, 0, () => baie(m, 5, H, 2, "#fffaf0", 0.1)); m.solide(s * 5, -D / 2, 5.3, 0.5); for (let i = 0; i < 5; i++) c.cylindre("uni", 0.09, 0.12, H - 0.25, s * (2.55 + i * 0.2), 0.05, -D / 2 + 0.4, "#fff6e6", 8); }
  m.boite("uni", 5, 0.9, 0.4, 0, H - 0.9, -D / 2, "#fffaf0"); m.boite("uni", W, 0.25, 4, 0, -0.26, -D / 2 - 2, "#efe2c6");
  for (let i = 0; i <= 30; i++) m.cylindre("uni", 0.05, 0.07, 0.95, -W / 2 + 0.1 + i * (W - 0.2) / 30, 0, -D / 2 - 3.8, "#fffaf0", 6); m.boite("uni", W, 0.12, 0.25, 0, 0.95, -D / 2 - 3.8, "#fffaf0");
  for (const s of [-1, 1]) m.boite("uni", 0.12, 1, 4, s * W / 2, 0, -D / 2 - 2, "#fffaf0");
  dehors(o, scene, m, -26, [[-60, -190, 3], [90, -260, 4], [10, -130, 2.2], [-170, -340, 5]]);
  m.boite("uni", 300, 1, 40, 0, -26.4, -30, "#f1e2bd"); for (let i = 0; i < 26; i++) { m.pose(i % 3 ? "parasolPlage" : "palmier", -90 + i * 7.2, -26 - (i * 7) % 19, { y: -25.4, ry: i, taille: i % 3 ? 1.1 : 1.3, teinte: i % 3 ? [CORAIL, "#fff3dc", MER][i % 3] : "#ffffff" }); }
  // le lit
  c.dans(-W / 2 + 1.75, 0, Math.PI / 2, () => {
    c.boite("bois", 4.4, 1.7, 0.18, 0, 0, -1.55, "#9a6239"); c.boite("uni", 2.5, 0.35, 2.9, 0, 0.1, 0, "#8a5a3c"); c.boite("uni", 2.4, 0.32, 2.8, 0, 0.45, 0, "#ffffff"); c.boite("uni", 2.5, 0.1, 1.7, 0, 0.74, 0.55, CORAIL); c.boite("uni", 2.5, 0.08, 0.5, 0, 0.78, -0.35, "#fff3df");
    for (const s of [-1, 1]) { c.forme("uni", new THREE.SphereGeometry(0.42, 14, 10).scale(1.2, 0.4, 0.75), "#fffaf0", s * 0.6, 0.88, -1); c.boite("bois", 0.7, 0.55, 0.6, s * 1.75, 0, -1.1, "#9a6239"); c.cylindre("uni", 0.04, 0.12, 0.35, s * 1.75, 0.55, -1.1, OR, 10); c.cylindre("enseigne", 0.16, 0.26, 0.3, s * 1.75, 0.88, -1.1, "#ffe2a6", 16); }
  });
  c.solide(-W / 2 + 1.6, 0, 3.2, 4.4); tableau(m, -W / 2 + 0.08, 1.95, 0, Math.PI / 2, 2.2, 1.2, dessinMer); c.boite("uni", 5, 0.03, 5.4, -2.9, 0.01, 0, "#f3e2c4");
  // le salon, la télé, le petit déjeuner sur le balcon
  canape(c, 3.4, 3.6, Math.PI, MER, 3); c.boite("uni", 4.4, 0.03, 3.2, 3.4, 0.01, 1.8, "#cfe6ea"); c.boite("bois", 1.5, 0.08, 0.8, 3.4, 0.4, 1.9, "#b87b4b"); for (const x of [-0.6, 0.6]) c.boite("uni", 0.06, 0.4, 0.6, 3.4 + x, 0, 1.9, OR); c.solide(3.4, 1.9, 1.5, 0.8);
  c.cylindre("uni", 0.16, 0.12, 0.34, 3.1, 0.48, 1.9, "#dfe6ea", 14); c.cylindre("uni", 0.045, 0.05, 0.38, 3.1, 0.6, 1.9, "#2f6b3f", 10); for (const x of [3.6, 3.85]) c.cylindre("verre", 0.05, 0.03, 0.2, x, 0.5, 1.9, "#ffffff", 10);
  c.boite("bois", 0.5, 0.5, 3.2, W / 2 - 0.3, 0, 0, "#9a6239"); c.solide(W / 2 - 0.3, 0, 0.7, 3.3); tableau(m, W / 2 - 0.08, 0.95, 0, -Math.PI / 2, 2.6, 1.46, dessinMer);
  c.cylindre("marbre", 0.5, 0.5, 0.05, -5, 0.72, -7.6, "#ffffff", 20); c.cylindre("uni", 0.05, 0.25, 0.72, -5, 0, -7.6, OR, 10); c.solide(-5, -7.6, 1, 1); c.forme("uni", new THREE.TorusGeometry(0.11, 0.05, 6, 10, 4.4).rotateX(Math.PI / 2), "#d99a4e", -5.1, 0.8, -7.5); c.cylindre("uni", 0.06, 0.05, 0.1, -4.8, 0.77, -7.7, "#ffffff", 12);
  for (const s of [-1, 1]) { c.boite("uni", 0.55, 0.08, 0.55, -5 + s * 1, 0.45, -7.6, "#fff3df"); c.boite("uni", 0.07, 0.95, 0.55, -5 + s * 1.27, 0, -7.6, "#b87b4b"); c.solide(-5 + s * 1.05, -7.6, 0.6, 0.6); }
  c.boite("uni", 0.7, 0.35, 2, 5, 0.1, -7.4, "#fff3df"); c.boite("uni", 0.7, 0.75, 0.12, 5, 0.3, -6.4, "#fff3df"); c.solide(5, -7.3, 0.9, 2.2);
  for (const [x, z] of [[-6.7, 4.7], [6.7, 4.7], [-6.8, -8.6], [6.8, -8.6]]) { c.cylindre("uni", 0.32, 0.24, 0.5, x, 0, z, CORAIL, 14); c.pose("palmier", x, z, { y: 0.3, taille: 0.22, ry: x }); c.solide(x, z, 0.7, 0.7); }
  m.dans(0, D / 2, Math.PI, () => { m.boite("bois", 1.5, 2.6, 0.12, 0, 0, 0.05, "#9a6239"); m.cylindre("uni", 0.05, 0.05, 0.12, 0.55, 1.1, 0.16, OR, 8); m.texte("707", 0.22, 0.03, 0, 2.05, 0.13, "#fff3d6", OR); });
  return { id: "suite", site: "hotel", nom: "Gio Hôtel, la suite 707", ...finir(scene, m, c), depart: [0, 4, 0.05], zones: [[-W / 2, -D / 2, W / 2, D / 2], [-2.5, -D / 2 - 1.6, 2.5, -D / 2 + 1.6], [-W / 2, -D / 2 - 3.7, W / 2, -D / 2 - 0.1]],
    points: [{ x: 0, z: 5.2, r: 2.6, texte: "🛗 Redescendre au hall", va: "hotel" }] };
}

// ------------------------------------------------------------------ Gio Bank : le hall et la salle du coffre
function hallBanque(o) {
  const scene = scenePiece(o, "#dfeee8", { haut: [6, 18, 9], large: 24 }), m = new Chantier(o.dedans), c = new Chantier(o.dedans);
  const W = 30, D = 24, H = 9, VERT = "#12a37f", NAVY = "#1c2a55", OR = "#f4c04d", PIERRE = "#f3f4ee", FOND = -D / 2;
  sol(m, "marbre", W, D, 0, 0, "#f4fff9", 8); m.boite("uni", W, 0.3, D, 0, H, 0, "#ffffff"); m.boite("enseigne", 12, 0.1, 9, 0, H - 0.1, 0, "#fff8e2"); for (let i = -2; i <= 2; i++) m.boite("uni", 0.2, 0.2, 9, i * 3, H - 0.25, 0, NAVY); for (const z of [-4.5, 0, 4.5]) m.boite("uni", 12.2, 0.2, 0.2, 0, H - 0.25, z, NAVY);
  for (const s of [-1, 1]) { m.boite("uni", 0.4, H, D, s * (W / 2 + 0.2), 0, 0, PIERRE); m.boite("uni", 12, H, 0.6, s * 9, 0, FOND - 0.3, PIERRE); m.dans(s * 9, D / 2, 0, () => baie(m, 12, H, 3, NAVY)); }
  m.boite("uni", 6, H - 5.6, 0.6, 0, 5.6, FOND - 0.3, PIERRE); m.boite("verre", 6, H, 0.05, 0, 0, D / 2, "#cfeaf2"); m.boite("uni", 6, 1, 0.5, 0, 4.4, D / 2, VERT);
  scene.add(o.ciel.clone()); m.boite("uni", 120, 0.2, 60, 0, -0.5, D / 2 + 30, "#8fbf6a"); for (let i = 0; i < 12; i++) m.pose(i % 2 ? "arbre" : "cypres", -30 + i * 5.4, 22 + (i % 3) * 5, { y: -0.4, ry: i });
  m.boite("uni", W, 0.5, 0.2, 0, 7.2, FOND + 0.1, VERT); m.texte("GIO BANK", 1.1, 0.2, 0, 7.75, FOND + 0.25, NAVY, VERT);
  for (const s of [-1, 1]) for (const z of [-6, 0, 6]) { c.cylindre("uni", 0.55, 0.65, H - 1.6, s * 8, 0.6, z, "#ffffff", 20); c.boite("uni", 1.6, 0.6, 1.6, s * 8, 0, z, NAVY); c.boite("uni", 1.6, 1, 1.6, s * 8, H - 1.3, z, OR); c.solide(s * 8, z, 1.5, 1.5); }
  // les guichets à gauche, les distributeurs à droite
  c.boite("uni", 1, 1.15, 16, -11, 0, 0, NAVY); c.boite("marbre", 1.3, 0.1, 16.4, -11, 1.15, 0, "#ffffff"); c.solide(-13, 0, 5.4, 16.6); c.boite("enseigne", 0.05, 0.1, 15.6, -10.46, 0.1, 0, VERT);
  for (let i = 0; i < 4; i++) { const z = -6 + i * 4; c.boite("verre", 0.05, 1.3, 3.2, -11, 1.25, z, "#bff0dc"); c.boite("uni", 0.12, 2.2, 0.12, -11, 1.2, z - 2, OR); c.boite("enseigne", 0.1, 0.5, 0.7, -10.95, 2.75, z, VERT); c.boite("uni", 0.05, 0.4, 0.6, -11.4, 1.3, z + 0.7, "#20262a"); personne(c, -12.3, z, Math.PI / 2, { haut: i % 2 ? NAVY : VERT, peau: PEAUX[i], cheveux: ["#3a2a20", "#17110e", "#8a5a2c", "#101010"][i] }); }
  personne(c, -9.4, -2, -Math.PI / 2, { haut: OR, bas: "#465a63", peau: PEAUX[2] }); c.solide(-9.4, -2, 0.7, 0.7);
  for (let i = 0; i < 3; i++) c.dans(W / 2 - 0.7, -5 + i * 3, -Math.PI / 2, () => { c.boite("uni", 1.6, 2.5, 1.2, 0, 0, 0, VERT); c.boite("enseigne", 1, 0.7, 0.06, 0, 1.35, 0.62, "#bff7e4"); c.boite("uni", 1, 0.08, 0.4, 0, 1.05, 0.75, "#20262a"); c.boite("enseigne", 0.6, 0.06, 0.05, 0, 0.8, 0.62, OR); c.texte("G", 0.36, 0.05, 0, 2.08, 0.62, "#ffffff", NAVY); }); c.solide(W / 2 - 0.7, -2, 1.6, 8);
  canape(c, 11.4, 6.4, 0, VERT); canape(c, 11.4, 9.6, Math.PI, VERT); c.boite("uni", 5, 0.03, 5, 11.4, 0.01, 8, "#d7efe6");
  c.boite("uni", 4.2, 0.03, 20, 0, 0.01, 1.5, VERT); c.pose("palmier", -13.6, 10.6, { y: 0.5, taille: 0.4 }); c.cylindre("uni", 0.5, 0.4, 0.8, -13.6, 0, 10.6, NAVY, 16); c.solide(-13.6, 10.6, 1, 1);
  // la grande pièce qui tourne, à gauche du tapis
  const piece = c.mobile((p) => { p.forme("uni", new THREE.CylinderGeometry(1.1, 1.1, 0.2, 40).rotateX(Math.PI / 2), OR, 0, 0, 0); p.forme("uni", new THREE.TorusGeometry(1.05, 0.09, 8, 40), "#ffd980", 0, 0, 0); p.texte("G", 1.1, 0.34, 0, -0.55, 0, NAVY, "#e2a52c"); });
  c.cylindre("marbre", 1, 1.2, 1, -4.6, 0, 1, "#ffffff", 28); c.cylindre("enseigne", 1.02, 1.02, 0.06, -4.6, 1, 1, "#ffe7a8", 28); c.solide(-4.6, 1, 2.4, 2.4); piece.position.set(-4.6, 2.4, 1); scene.add(piece); c.anime.push(() => { piece.rotation.y = o.temps.value * 0.7; });

  // le coffre : la porte ronde est ouverte, on peut entrer
  const Z = FOND - 0.6, ACIER = "#aebbc4", vz = Z - 5; m.forme("uni", new THREE.TorusGeometry(2.75, 0.4, 10, 48), ACIER, 0, 2.6, FOND + 0.05); m.forme("uni", new THREE.RingGeometry(2.6, 4.4, 40), PIERRE, 0, 2.6, FOND - 0.02);
  c.dans(3, FOND + 0.2, 1.25, () => { c.forme("uni", new THREE.CylinderGeometry(2.5, 2.3, 0.7, 44).rotateX(Math.PI / 2), ACIER, 2.5, 2.6, 0.2); c.forme("uni", new THREE.TorusGeometry(0.8, 0.08, 8, 28), OR, 2.5, 2.6, 0.75); for (let i = 0; i < 5; i++) { const a = i * 1.2566; c.forme("uni", new THREE.CylinderGeometry(0.05, 0.05, 1, 6), OR, 2.5 + Math.sin(a) * 0.5, 2.6 + Math.cos(a) * 0.5, 0.75, 0, 0, -a); } for (let i = 0; i < 12; i++) { const a = i * 0.5236; c.forme("uni", new THREE.CylinderGeometry(0.14, 0.14, 0.5, 10).rotateX(Math.PI / 2), "#dfe6ea", 2.5 + Math.cos(a) * 2, 2.6 + Math.sin(a) * 2, 0.4); } });
  c.solide(3.8, FOND + 2.6, 1.8, 5.2);
  sol(m, "dalles", 16, 10, 0, vz, "#8d9aa5", 5); m.boite("uni", 16, 0.3, 10, 0, 5.6, vz, "#56646f"); m.boite("uni", 16, 5.6, 0.3, 0, 0, vz - 5.1, "#7f8d98"); for (const s of [-1, 1]) { m.boite("uni", 0.3, 5.6, 10, s * 8.1, 0, vz, "#7f8d98"); m.boite("uni", 5.2, 5.6, 0.1, s * 5.4, 0, Z - 0.05, "#7f8d98"); m.boite("enseigne", 0.3, 0.1, 9, s * 4, 5.5, vz, "#fff3d0"); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) c.dans(s * 7.85, vz - 4.2 + i * 1.02, -s * Math.PI / 2, () => { c.boite("uni", 0.94, 0.62, 0.12, 0, 0.3 + j * 0.7, 0, (i + j) % 7 ? "#c3cdd4" : OR); c.cylindre("uni", 0.05, 0.05, 0.05, 0.25, 0.56 + j * 0.7, 0.08, NAVY, 8); });
  for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) { c.boite("uni", 0.98, 0.62, 0.12, -6.9 + i * 1.06, 0.3 + j * 0.7, vz - 4.9, (i * 3 + j) % 11 ? "#c3cdd4" : OR); c.cylindre("uni", 0.05, 0.05, 0.05, -6.65 + i * 1.06, 0.56 + j * 0.7, vz - 4.82, NAVY, 8); }
  const lingot = new THREE.CylinderGeometry(0.16, 0.24, 0.2, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 2.3);
  for (const x of [-4.4, 0, 4.4]) { const lz = vz - 3; c.boite("uni", 2.9, 0.5, 1.8, x, 0, lz, NAVY); c.solide(x, lz, 3, 1.9); for (let e = 0; e < 6; e++) for (let i = 0; i < 6 - e; i++) for (const s of e < 4 ? [-1, 1] : [0]) c.forme("enseigne", lingot, (i + e) % 2 ? "#f0b93a" : "#ffd35e", x + (i - (5 - e) / 2) * 0.42, 0.6 + e * 0.2, lz + s * 0.42); }
  personne(c, -5, Z - 1.4, 0.6, { haut: "#24324a", bas: "#1a222c", peau: PEAUX[2], cheveux: "#24324a" }); c.solide(-5, Z - 1.4, 0.8, 0.8);
  return { id: "banque", site: "banque", nom: "Gio Bank", ...finir(scene, m, c), depart: [0, 10, 0], zones: [[-W / 2, FOND, W / 2, D / 2], [-2.3, Z - 1.8, 2.3, FOND + 1.8], [-7.7, vz - 5, 7.7, Z - 0.1]],
    points: [{ x: -9.4, z: 0, r: 5, texte: "💳 Ouvrir mon compte sur le site", ouvre: "banque" }] };
}

// ------------------------------------------------------------------ FC Gio : sur la pelouse, avec un ballon
function pelouse(o) {
  const scene = new THREE.Scene(); scene.environment = o.reflets; const ch = new Chantier(o.matieres), SOL = 0.42; stade(ch);
  scene.add(o.ciel.clone()); const d = o.dome.clone(), s = o.soleil.clone(); s.castShadow = o.soleil.castShadow; s.position.set(-50, 95, 45); s.target = new THREE.Object3D();
  s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.2; Object.assign(s.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 5, far: 220 }); s.shadow.camera.updateProjectionMatrix(); scene.add(d, s, s.target);
  ch.boite("uni", 600, 0.1, 600, 0, -0.3, 0, "#8fbf6a");
  // filets, bancs de touche, drapeaux de coin, panneaux
  const filet = new THREE.MeshBasicMaterial({ map: toile(64, 64, (g) => { g.clearRect(0, 0, 64, 64); g.strokeStyle = "#fff"; g.lineWidth = 5; g.strokeRect(0, 0, 64, 64); }), transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
  for (const k of [-1, 1]) {
    const pan = (w, h, x, y, z, rx, ry) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * 4, u.getY(i) * h * 4); const m = new THREE.Mesh(g, filet); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); scene.add(m); };
    pan(6, 2.4, k * 35.8, SOL + 1.2, 0, 0, Math.PI / 2); for (const z of [-3, 3]) pan(1.8, 2.4, k * 34.9, SOL + 1.2, z, 0, 0); pan(1.8, 6, k * 34.9, SOL + 2.4, 0, Math.PI / 2, 0);
    for (const z of [-22, 22]) { ch.cylindre("uni", 0.03, 0.03, 1.5, k * 34, SOL, z, "#f7fff7", 6); ch.boite("uni", 0.45, 0.3, 0.03, k * 34 - k * 0.22, SOL + 1.2, z, "#e8503a"); }
    ch.boite("uni", 8, 0.1, 1.6, k * 9, 2.6, -25.4, "#2350a8"); ch.boite("uni", 8, 2, 0.1, k * 9, 0.5, -26.1, "#c9d6e6"); ch.boite("uni", 7.6, 0.5, 0.6, k * 9, 0.4, -25.7, "#f4b942");
    for (let i = 0; i < 3; i++) personne(ch, k * 9 - 2.4 + i * 2.4, -24.6, 0, { haut: k < 0 ? "#2350a8" : "#c0392b", bas: "#ffffff", peau: PEAUX[(i + 1) % 4], y: SOL });
  }
  // l'écran géant
  const c = document.createElement("canvas"); c.width = 512; c.height = 224; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const ecran = (titre, buts, fete) => { const g = c.getContext("2d"); g.fillStyle = fete ? "#f4b942" : "#0b1f44"; g.fillRect(0, 0, 512, 224); g.fillStyle = fete ? "#0b1f44" : "#ffffff"; g.textAlign = "center"; g.font = "800 46px Segoe UI, Arial"; g.fillText(titre, 256, 66); g.font = "800 112px Segoe UI, Arial"; g.fillText(String(buts), 256, 178); tex.needsUpdate = true; };
  const mur = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ map: tex })); mur.position.set(47, 23.6, 0); mur.rotation.y = -Math.PI / 2; scene.add(mur); ch.boite("uni", 0.6, 7.8, 17, 47.4, 19.7, 0, "#0b1f44");
  const mur2 = mur.clone(); mur2.position.x = -47; mur2.rotation.y = Math.PI / 2; scene.add(mur2); ch.boite("uni", 0.6, 7.8, 17, -47.4, 19.7, 0, "#0b1f44");
  ecran("TES BUTS", 0, false);

  // les joueurs : ils trottinent ; les deux gardiens suivent le ballon
  const r = hasard(63), J = Array.from({ length: 14 }, (_, i) => ({ x: r.entre(-27, 27), z: r.entre(-18, 18), a: r() * 6, v: r.entre(0.12, 0.24), d: r.entre(3, 7), eq: i % 2 }));
  J.push({ g: -1, x: -33, z: 0 }, { g: 1, x: 33, z: 0 });
  const corps = new THREE.InstancedMesh(modele([[boite(0.5, 0.66, 0.28), "#ffffff", 0, 1.17, 0], [boite(0.14, 0.5, 0.16), "#ffffff", 0.34, 1.2, 0], [boite(0.14, 0.5, 0.16), "#ffffff", -0.34, 1.2, 0]]), o.matieres.uni, J.length);
  const tete = new THREE.InstancedMesh(modele([[new THREE.SphereGeometry(0.16, 12, 9), "#ffffff", 0, 1.7, 0], [new THREE.SphereGeometry(0.175, 12, 7, 0, 6.3, 0, 1.4), "#4a3a30", 0, 1.72, -0.02]]), o.matieres.uni, J.length);
  const jambe = new THREE.InstancedMesh(modele([[boite(0.2, 0.36, 0.24), "#ffffff", 0, -0.18, 0], [boite(0.15, 0.3, 0.17), "#f1c7a5", 0, -0.48, 0], [boite(0.16, 0.2, 0.18), "#ffffff", 0, -0.72, 0], [boite(0.16, 0.1, 0.3), "#1c1c1c", 0, -0.82, 0.05]]), o.matieres.uni, J.length * 2), k = new THREE.Color(), q = new THREE.Object3D(), jb = new THREE.Object3D(); q.add(jb);
  J.forEach((j, i) => { corps.setColorAt(i, k.set(j.g ? "#f4b942" : j.eq ? "#2350a8" : "#c0392b")); tete.setColorAt(i, k.set(PEAUX[i % 4])); for (const n of [0, 1]) jambe.setColorAt(i * 2 + n, k.set(j.g ? "#20262a" : "#ffffff")); });
  for (const m of [corps, tete, jambe]) { m.frustumCulled = false; scene.add(m); }
  const placer = (i, x, z, ry, pas, elan) => { q.position.set(x, SOL + Math.abs(Math.sin(pas)) * 0.05 * elan, z); q.rotation.set(0, ry, 0); q.updateMatrixWorld(); jb.scale.setScalar(1); corps.setMatrixAt(i, q.matrix); tete.setMatrixAt(i, q.matrix); for (const n of [0, 1]) { jb.position.set(n ? 0.13 : -0.13, 0.87, 0); jb.rotation.x = Math.sin(pas + n * Math.PI) * 0.75 * elan; jb.updateMatrixWorld(); jambe.setMatrixAt(i * 2 + n, jb.matrixWorld); } };

  // le ballon : on le pousse en marchant, on tire avec le bouton
  const cuir = toile(256, 128, (g) => { g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 128); g.fillStyle = "#17202a"; for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) { g.beginPath(); for (let n = 0; n < 5; n++) g.lineTo((x + (y % 2) / 2 + 0.25) * 43 + Math.cos(n * 1.257) * 10, y * 34 + 14 + Math.sin(n * 1.257) * 9); g.fill(); } });
  const R = 0.2, ballon = new THREE.Mesh(new THREE.SphereGeometry(R, 20, 14), matiere({ map: cuir, vertexColors: false, brut: 0.5 })), taches = new THREE.Mesh(new THREE.CircleGeometry(R * 1.1, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000", transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); scene.add(ballon, taches);
  const b = { x: 20, y: SOL + R, z: 0, vx: 0, vy: 0, vz: 0 }, etat = { buts: 0, fete: 0, attente: 0 }, axe = new THREE.Vector3(), rot = new THREE.Quaternion(), poseBallon = () => Object.assign(b, { x: 20, y: SOL + R, z: 0, vx: 0, vy: 0, vz: 0 });
  const g = ch.finir(scene), foule = g.children.find((m) => m.isInstancedMesh && m.count === 1500), anime = ch.anime;
  const points = [{ get x() { return b.x; }, get z() { return b.z; }, r: 2.6, texte: "⚽ Tirer !", fait: (cam) => { const v = cam.getWorldDirection(axe), n = Math.hypot(v.x, v.z) || 1; b.vx = v.x / n * 21; b.vz = v.z / n * 21; b.vy = 2.2 + Math.max(0, v.y) * 14; } },
    { x: 0, z: 23.5, r: 3.5, texte: "🎟️ Acheter un billet sur le site", ouvre: "stade" }];
  return { id: "stade", site: "stade", nom: "FC Gio, sur la pelouse", scene, sol: SOL, solides: [], zones: [[-38, -24, 38, 25]], depart: [12, 0, -Math.PI / 2], points, ballon: b, etat,
    avance(dt, cam) {
      for (const f of anime) f(); const t = o.temps.value;
      d.color.copy(o.dome.color); d.groundColor.copy(o.dome.groundColor); d.intensity = o.dome.intensity + nuit.value * 1.1; s.color.copy(o.soleil.color).lerp(k.set("#ffffff"), nuit.value * 0.7); s.intensity = o.soleil.intensity + nuit.value * 1.3;
      if (cam) { const dx = b.x - cam.position.x, dz = b.z - cam.position.z, l = Math.hypot(dx, dz); if (l < 0.75 && b.y < 1.4 && Math.hypot(b.vx, b.vz) < 5) { b.vx = dx / (l || 1) * 7; b.vz = dz / (l || 1) * 7; } }
      b.vy -= 9.8 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (b.y < SOL + R) { b.y = SOL + R; b.vy = Math.abs(b.vy) > 0.9 ? -b.vy * 0.55 : 0; } const f = Math.exp(-(b.y < SOL + R + 0.02 ? 0.75 : 0.1) * dt); b.vx *= f; b.vz *= f;
      if (!etat.attente && Math.abs(b.x) > 34.1 && Math.abs(b.x) < 36 && Math.abs(b.z) < 2.9 && b.y < SOL + 2.4) { etat.buts++; etat.fete = 3.2; etat.attente = 2.6; ecran("BUT !", etat.buts, true); }
      if (etat.attente && Math.abs(b.x) > 35.5) { b.x = Math.sign(b.x) * 35.5; b.vx = 0; b.vz *= 0.3; }
      for (const j of J) if (j.g && Math.hypot(b.x - j.x, b.z - j.z) < 0.55 && b.y < SOL + 2 && b.vx * j.g > 0) { b.vx *= -0.45; b.vz += (b.z - j.z) * 6; }      // le gardien arrête
      if (etat.attente && (etat.attente = Math.max(0, etat.attente - dt)) === 0) poseBallon();
      if (!etat.attente && (Math.abs(b.x) > 37.5 || Math.abs(b.z) > 24.5)) poseBallon();
      const v = Math.hypot(b.vx, b.vz); if (v > 0.05) ballon.quaternion.premultiply(rot.setFromAxisAngle(axe.set(b.vz / v, 0, -b.vx / v), v * dt / R)); ballon.position.set(b.x, b.y, b.z); taches.position.set(b.x, SOL + 0.01, b.z);
      if (etat.fete) { etat.fete = Math.max(0, etat.fete - dt); if (!etat.fete) ecran("TES BUTS", etat.buts, false); } if (foule) foule.position.y = etat.fete ? Math.abs(Math.sin(t * 9)) * 0.45 : 0;
      J.forEach((j, i) => {
        if (j.g) { const but = THREE.MathUtils.clamp(b.z, -2.3, 2.3), e = but - j.z, p = THREE.MathUtils.clamp(e, -2.7 * dt, 2.7 * dt); j.z += p; placer(i, j.x, j.z, -j.g * Math.PI / 2, t * 7, Math.min(1, Math.abs(e))); return; }
        const a = j.a + t * j.v * 2, x = j.x + Math.cos(a) * j.d, z = j.z + Math.sin(a * 2) * j.d * 0.4, vx = -Math.sin(a) * j.d, vz = Math.cos(a * 2) * j.d * 0.8; placer(i, THREE.MathUtils.clamp(x, -33, 33), z, Math.atan2(vx, vz), t * 9 + i, 0.8);
      });
      for (const m of [corps, tete, jambe]) m.instanceMatrix.needsUpdate = true;
    } };
}
