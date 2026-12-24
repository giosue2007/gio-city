// Gio Ciné, Gio Market et Gio Shop, vus de l'extérieur. Les entrées regardent vers +z.
import * as THREE from "three";
import { hasard, toile } from "../kit.js";

// les films : des affiches et des histoires inventées pour Gio City
export const FILMS = [
  { titre: "GIO CITY, LE FILM", haut: "#123b63", bas: "#f08a4b", signe: "ville" },
  { titre: "TURBO ROUGE", haut: "#2b0f1e", bas: "#d8321f", signe: "auto" },
  { titre: "LE GRAND LARGE", haut: "#0b5068", bas: "#8fd6d2", signe: "mer" },
];
export const affiche = (f) => (g, w, h) => {
  const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, f.haut); d.addColorStop(1, f.bas); g.fillStyle = d; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,240,205,.92)"; g.beginPath(); g.arc(w * 0.5, h * 0.42, w * 0.24, 0, 7); g.fill(); g.fillStyle = "rgba(8,14,24,.92)"; const r = hasard(9);
  if (f.signe === "ville") for (let i = 0; i < 13; i++) { const H = h * (0.14 + r() * 0.3); g.fillRect(i * w / 13, h * 0.74 - H, w / 13 - 2, H); }
  if (f.signe === "auto") { g.beginPath(); g.moveTo(w * 0.12, h * 0.66); g.quadraticCurveTo(w * 0.2, h * 0.57, w * 0.36, h * 0.56); g.quadraticCurveTo(w * 0.46, h * 0.47, w * 0.64, h * 0.48); g.quadraticCurveTo(w * 0.74, h * 0.56, w * 0.88, h * 0.59); g.lineTo(w * 0.88, h * 0.67); g.fill(); for (const x of [0.29, 0.72]) { g.beginPath(); g.arc(w * x, h * 0.67, w * 0.075, 0, 7); g.fill(); } }
  if (f.signe === "mer") { g.beginPath(); g.moveTo(w * 0.52, h * 0.24); g.lineTo(w * 0.52, h * 0.6); g.lineTo(w * 0.8, h * 0.6); g.fill(); g.beginPath(); g.moveTo(w * 0.48, h * 0.3); g.lineTo(w * 0.48, h * 0.6); g.lineTo(w * 0.27, h * 0.6); g.fill(); g.fillRect(w * 0.26, h * 0.62, w * 0.5, h * 0.035); for (let k = 0; k < 4; k++) g.fillRect(0, h * (0.69 + k * 0.025), w, 3); }
  g.fillStyle = "#fff6e0"; g.textAlign = "center"; g.font = `800 ${w * 0.098}px 'Segoe UI', Arial, sans-serif`; const mots = f.titre.split(" "), l = mots.length > 2 ? [mots.slice(0, 2).join(" "), mots.slice(2).join(" ")] : [f.titre]; l.forEach((t, i) => g.fillText(t, w / 2, h * (0.85 + i * 0.075)));
};
export function cadreAffiche(ch, x, y, z, w, f, ry = 0) {
  ch.dans(x, z, ry, () => { ch.boite("uni", w + 0.3, w * 1.45 + 0.3, 0.16, 0, y - 0.15, 0, "#15181b"); ch.ajoute(new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.45), new THREE.MeshBasicMaterial({ map: toile(384, 556, affiche(f), false), color: 0xbbbbbb })), 0, y + w * 0.725, 0.1); });
}
const porte = (ch, x, w, h, z, cadre) => { ch.boite("vitre", w, h, 0.12, x, 0.4, z, "#9fb8c2"); for (const k of [-0.5, 0, 0.5]) ch.boite("uni", 0.16, h, 0.24, x + k * w, 0.4, z, cadre); ch.boite("uni", w, 0.2, 0.24, x, 0.4 + h, z, cadre); };
const vitrine = (ch, l, h, y, z, n, cadre) => { ch.boite("uni", l, h, 0.2, 0, y, z - 0.9, "#2b3033"); ch.boite("vitre", l, h, 0.1, 0, y, z, "#a9c4cf"); for (let i = 0; i <= n; i++) ch.boite("uni", 0.18, h, 0.3, -l / 2 + i * l / n, y, z, cadre); ch.boite("uni", l, 0.18, 0.3, 0, y + h * 0.7, z, cadre); };

export function cinema(ch) {
  const ROUGE = "#8e1b22", OR = "#f0bd55", NOIR = "#1a1c20", IVOIRE = "#efe5d2"; ch.solide(0, -4, 72, 48);
  ch.boite("uni", 70, 17, 44, 0, 0.3, -6, IVOIRE); ch.boite("uni", 71, 1, 45, 0, 17.3, -6, ROUGE); ch.boite("uni", 40, 7, 22, 0, 17.6, -10, "#ddd0b8"); ch.boite("uni", 41, 0.7, 23, 0, 24.6, -10, ROUGE);
  for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) ch.boite("uni", 1.3, 16.4, 1.2, -32 + i * 8, 0.3, 16.3, "#fbf4e6");
  // l'entrée : le hall vitré, la marquise et ses ampoules
  ch.boite("uni", 26, 15, 2.4, 0, 0.3, 16.6, ROUGE); porte(ch, -5, 7, 4.2, 17.9, OR); porte(ch, 5, 7, 4.2, 17.9, OR); ch.boite("enseigne", 18, 3.6, 0.1, 0, 0.7, 17.82, "#ffdca0");
  ch.boite("uni", 32, 2.6, 7, 0, 5.4, 20.6, NOIR); ch.boite("enseigne", 30.6, 1.8, 0.1, 0, 5.8, 24.12, "#fff6e4"); ch.texte("GIO CITY, LE FILM", 1.15, 0.1, 0, 6.1, 24.24, "#1a1c20", "#1a1c20");
  const ampoule = new THREE.SphereGeometry(0.16, 8, 6); for (let i = 0; i < 40; i++) for (const y of [5.5, 7.9]) ch.forme("enseigne", ampoule, "#ffe6ae", -15.6 + i * 0.8, y, 24.2); for (let i = 0; i < 9; i++) for (let k = 0; k < 4; k++) ch.forme("enseigne", ampoule, "#ffe6ae", -14 + i * 3.5, 5.36, 18.6 + k * 1.6);
  ch.texte("GIO CINÉ", 4.2, 0.9, 0, 9.4, 18.3, OR, "#5b0f15");
  // la tour et son enseigne verticale
  ch.boite("uni", 5, 32, 5, -19, 0.3, 17.2, ROUGE); for (const s of [-1, 1]) ch.boite("enseigne", 0.25, 30, 0.25, -19 + s * 2.6, 1, 19.8, "#ff7d5a"); [..."CINÉ"].forEach((l, i) => ch.texte(l, 3, 0.5, -19, 25.5 - i * 5.6, 20, "#ffe9bd", OR)); ch.forme("enseigne", new THREE.SphereGeometry(1.7, 18, 12), "#ffe2a0", -19, 34, 17.2);
  FILMS.forEach((f, i) => { cadreAffiche(ch, 17.5 + i * 5.4, 1.4, 17.1, 3.7, f); }); cadreAffiche(ch, -27.5, 1.4, 17.1, 3.7, FILMS[1]);
  for (const x of [-9, -3, 3, 9]) { ch.cylindre("uni", 0.05, 0.05, 1, x, 0.36, 27, OR, 8); ch.cylindre("uni", 0.22, 0.24, 0.05, x, 0.36, 27, OR, 14); } ch.boite("uni", 6, 0.04, 17, 0, 0.36, 26.6, "#a01d26"); for (const s of [-1, 1]) ch.boite("uni", 6, 0.05, 0.05, s * 6, 1.2, 27, "#8e1b22");
  for (const x of [-24, 24]) ch.pose("lampadaire", x, 34, { y: 0.3 });
  ch.cliquables.push({ site: "cine", boite: [[-35, 0, -28], [35, 34, 24]], etiquette: [0, 28, 0], porte: [0, 21], repere: ch.repere.clone(), ici: { id: "cine", nom: "Gio Ciné", phrase: "Trois films à voir en 3D" } });
}

export function supermarche(ch) {
  const VERT = "#1f8a4c", BLANC = "#f1f0ea", JAUNE = "#f7c93e"; ch.solide(0, -14, 78, 40);
  ch.boite("uni", 76, 9.6, 38, 0, 0.3, -15, BLANC); ch.boite("uni", 77, 1.1, 39, 0, 9.3, -15, "#d9d8d0"); ch.boite("uni", 77.2, 2.2, 1.6, 0, 7.6, 4.6, VERT); ch.boite("uni", 77.3, 0.35, 1.7, 0, 7.25, 4.6, JAUNE);
  for (const [x, z] of [[-24, -10], [-6, -22], [16, -12], [27, -24]]) { ch.boite("uni", 4.4, 1.8, 3.2, x, 10.3, z, "#b9bec0"); ch.cylindre("uni", 1.1, 1.1, 0.3, x, 12.1, z, "#5a6066", 18); }
  ch.dans(0, 0, 0, () => vitrine(ch, 62, 5.6, 0.7, 4.5, 14, "#e6e8e6")); ch.boite("enseigne", 60, 4.6, 0.1, 0, 1.2, 3.72, "#cfd9cd");
  // les produits qu'on devine derrière la vitre
  const r = hasard(23); for (let i = 0; i < 44; i++) { const h = r.entre(0.7, 1.9); if (Math.abs(-29 + i * 1.35) > 6) ch.boite("uni", 1.05, h, 0.5, -29 + i * 1.35, 0.75, 4.05, r.choix(["#d2452f", "#f0b429", "#2f7fb0", "#3f9a5b", "#e8e2d2", "#8c4f9a"])); }
  ch.boite("uni", 13, 7.4, 3.4, 0, 0.3, 5.6, VERT); porte(ch, 0, 9, 4.4, 7.4, "#f1f0ea"); ch.boite("enseigne", 9, 4.2, 0.1, 0, 0.5, 7.3, "#dff2df");
  ch.boite("uni", 24, 4.8, 1.2, 0, 8.4, 6.2, VERT); ch.texte("GIO MARKET", 2.5, 0.5, 0, 9.6, 6.9, "#ffffff", JAUNE); ch.forme("enseigne", new THREE.CylinderGeometry(2.1, 2.1, 0.4, 28).rotateX(Math.PI / 2), JAUNE, -15.4, 10.8, 6.4); ch.texte("G", 2.2, 0.2, -15.4, 9.75, 6.7, VERT, VERT);
  // le parking, les voitures garées, l'abri à chariots
  ch.plat("uni", 92, 30, 0, 0.375, 40, "#565d63"); for (let i = 0; i < 15; i++) for (const z of [32, 48]) ch.plat("uni", 0.14, 6, -38 + i * 5.4 + (i > 7 ? 1.2 : 0), 0.39, z, "#f3f1e8");
  for (let i = 0; i < 14; i++) for (const s of [0, 1]) if (r() < 0.62 && Math.abs(i - 6.5) > 0.6) ch.pose("auto", -35.3 + i * 5.4 + (i > 7 ? 1.2 : 0), s ? 48 : 32, { y: 0.33, ry: s ? 0 : Math.PI, teinte: r.choix(["#a8231c", "#e9eaea", "#1b2b45", "#8d959c", "#15181b", "#c9ccce", "#2f5f86"]) });
  ch.dans(18, 13, 0, () => { for (const a of [-3, 3]) for (const b of [-1.4, 1.4]) ch.cylindre("uni", 0.06, 0.06, 2.4, a, 0.36, b, "#7d868c", 8); ch.boite("vitre", 6.6, 0.08, 3.4, 0, 2.76, 0, "#b7d6df"); for (let i = 0; i < 7; i++) chariot(ch, -2.3 + i * 0.62, 0, Math.PI / 2, 0.36); });
  for (const x of [-42, 42]) for (const z of [24, 54]) ch.pose("lampadaire", x, z, { y: 0.3 });
  ch.cliquables.push({ site: "market", boite: [[-38, 0, -34], [38, 14, 8]], etiquette: [0, 17, 2], porte: [0, 10], repere: ch.repere.clone(), ici: { id: "market", nom: "Gio Market", phrase: "Fais tes courses dans les rayons" } });
}
export function chariot(ch, x, z, ry, y = 0) {
  ch.dans(x, z, ry, () => { const G = "#aeb7bd"; for (const s of [-1, 1]) { ch.boite("uni", 0.03, 0.42, 0.9, s * 0.26, y + 0.5, 0, G); for (const k of [-0.36, 0.36]) ch.cylindre("uni", 0.05, 0.05, 0.1, s * 0.24, y, k, "#22272a", 8); ch.boite("uni", 0.03, 0.5, 0.03, s * 0.24, y + 0.06, -0.36, G); ch.boite("uni", 0.03, 0.5, 0.03, s * 0.24, y + 0.06, 0.36, G); } for (const k of [-0.45, 0.45]) ch.boite("uni", 0.52, 0.42, 0.03, 0, y + 0.5, k, G); ch.boite("uni", 0.52, 0.03, 0.9, 0, y + 0.5, 0, G); ch.boite("uni", 0.6, 0.05, 0.05, 0, y + 1.02, -0.52, "#1f8a4c"); });
}

export function magasin(ch) {
  const BLEU = "#22314f", ROSE = "#e4607a", PIERRE = "#ece7dd"; ch.solide(0, -8, 62, 40);
  ch.boite("uni", 60, 14.6, 38, 0, 0.3, -9, PIERRE); ch.boite("uni", 61.4, 0.9, 39.4, 0, 14.8, -9, BLEU); ch.boite("uni", 26, 4, 18, 0, 15.6, -12, "#dcd6ca"); ch.boite("uni", 27, 0.6, 19, 0, 19.6, -12, BLEU);
  ch.dans(0, 0, 0, () => { vitrine(ch, 52, 5.4, 0.7, 10.8, 13, BLEU); vitrine(ch, 52, 5.6, 7.6, 10.8, 13, BLEU); }); ch.boite("enseigne", 50, 4.8, 0.1, 0, 1, 10, "#f3dcc0"); ch.boite("enseigne", 50, 5, 0.1, 0, 7.9, 10, "#f3dcc0"); ch.boite("uni", 54, 1.1, 1.8, 0, 6.3, 10.9, BLEU);
  const r = hasard(51); for (let i = 0; i < 22; i++) { const x = -24.4 + i * 2.32; if (Math.abs(x) > 5) mannequin(ch, x, 10.35, 0.75, r.choix(["#e4607a", "#2f6f8f", "#e2a33a", "#f2ede2", "#2c3a5c", "#4f8a66"]), r() - 0.5); mannequin(ch, x, 10.35, 7.65, r.choix(["#e4607a", "#2f6f8f", "#e2a33a", "#2c3a5c"]), r() - 0.5); }
  ch.boite("uni", 11, 7, 2.6, 0, 0.3, 11, BLEU); porte(ch, 0, 7.6, 4.3, 12.4, "#e9c98a"); ch.boite("enseigne", 7.4, 4, 0.1, 0, 0.6, 12.3, "#ffeccd"); ch.texte("GIO SHOP", 2.7, 0.5, 0, 15.9, 11.2, ROSE, "#ffffff"); for (let i = 0; i < 12; i++) ch.boite("uni", 1.9, 0.1, 2.6, -24.2 + i * 4.4, 5.9, 12.3, i % 2 ? ROSE : "#fbf4e8");
  for (const s of [-1, 1]) { ch.boite("uni", 5, 0.8, 1.6, s * 14, 0.36, 22, "#d8cfc0"); for (let i = 0; i < 4; i++) ch.pose("buisson", s * 14 - 1.8 + i * 1.2, 22, { y: 1, taille: 0.7, ry: i }); ch.pose("banc", s * 14, 25, { y: 0.36 }); ch.pose("lampadaire", s * 24, 30, { y: 0.3 }); }
  ch.cliquables.push({ site: "shop", boite: [[-30, 0, -28], [30, 20, 13]], etiquette: [0, 23, 0], porte: [0, 16], repere: ch.repere.clone(), ici: { id: "shop", nom: "Gio Shop", phrase: "Dépense tes pièces d'or" } });
}
export function mannequin(ch, x, z, y, habit, ry = 0, bas = "#2a3038") {
  ch.dans(x, z, ry, () => { const B = "#efe9df", cap = (a, h) => new THREE.CapsuleGeometry(a, h, 3, 8); ch.cylindre("uni", 0.24, 0.24, 0.04, 0, y, 0, "#c9c2b5", 14); ch.forme("uni", cap(0.17, 0.34).scale(1.08, 1, 0.68), habit, 0, y + 1.2, 0); for (const s of [-1, 1]) { ch.forme("uni", cap(0.075, 0.68), bas, s * 0.09, y + 0.5, 0); ch.forme("uni", cap(0.05, 0.4), habit, s * 0.24, y + 1.18, 0, 0, 0, s * 0.12); } ch.forme("uni", new THREE.SphereGeometry(0.11, 12, 9).scale(0.9, 1.2, 1), B, 0, y + 1.68, 0); ch.cylindre("uni", 0.05, 0.05, 0.14, 0, y + 1.46, 0, B, 8); });
}
