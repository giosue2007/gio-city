// Le quartier du centre : la Grande Place, sa fontaine, Gio Hôtel et le stade du FC Gio.
import * as THREE from "three";
import { enneiger, hasard, matiere, toile } from "../kit.js";
import { boucle } from "../circulation.js";
import { GRILLE, jardin, pate, rues, vie } from "../urbanisme.js";
import { fontaine } from "../batiments/fontaine.js";
import { hotel } from "../batiments/hotel.js";
import { stade } from "../batiments/stade.js";


export const centre = {
  id: "centre", nom: "La Grande Place", case: [0, 0],
  vues: [
    { nom: "La place", oeil: [0, 47, 178], cible: [0, 8, -8] },
    { nom: "L'hôtel", oeil: [44, 32, 8], cible: [0, 17, -125] },
    { nom: "Le stade", oeil: [22, 58, 118], cible: [128, 6, 0] },
  ],

  construire(ch, ville) {
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz), GRILLE, GRILLE);
    place(ch, ville.temps);

    ch.ilot(0, -131, 108, 130, { bord: 4 });
    ch.dans(0, -128, 0, () => hotel(ch));

    ch.ilot(131, 0, 130, 108, { herbe: false, sol: "#dfe3ea" });
    ch.dans(131, 0, 0, () => stade(ch));

    // les pâtés de maisons : [x, z, largeur, profondeur, étages mini, étages maxi]
    pate(ch, -131, -131, 130, 130, 4, 6, 3);
    pate(ch, 131, -131, 130, 130, 4, 6, 8);
    pate(ch, 131, 131, 130, 130, 2, 4, 14);
    pate(ch, -131, 0, 130, 108, 3, 5, 21);
    jardin(ch, -131, 131);
    jardinAllee(ch, 0, 131);

    // la vie : deux files de voitures autour de la place, et des gens sur les trottoirs
    const v = ville.circulation, [ox, oz] = ville.origine(this);
    vie(ville, this, { pates: [[-131, -131, 130, 130], [131, -131, 130, 130], [131, 131, 130, 130], [-131, 131, 130, 130], [-131, 0, 130, 108], [0, 131, 108, 130]] });
    v.passants(boucle(ox, oz, 51.5, 51.5, 8), 34);
    v.passants(boucle(ox, oz, 24, 24, 23.9), 26);
  },
};

// le sol de la place : une rose des vents en pavés
function solPlace() {
  return toile(2048, 2048, (g, w) => {
    const r = hasard(3), c = w / 2, m = w / 100;
    g.fillStyle = "#efe2c6"; g.fillRect(0, 0, w, w);
    for (let y = 0; y < 100; y++) for (let x = 0; x < 100; x++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,90,50" : "255,255,255"},${r() * 0.12})`; g.fillRect(x * m, y * m, m - 1, m - 1); }
    g.translate(c, c);
    const anneau = (a, b, n, c1, c2) => { for (let i = 0; i < n; i++) { g.beginPath(); g.arc(0, 0, b * m, i / n * 6.2832, (i + 1) / n * 6.2832); g.arc(0, 0, a * m, (i + 1) / n * 6.2832, i / n * 6.2832, true); g.closePath(); g.fillStyle = i % 2 ? c1 : c2; g.fill(); } };
    anneau(45, 46.5, 96, "#c98b5a", "#e7cfa2"); anneau(27, 28.2, 72, "#1f8aa5", "#f4ead2"); anneau(19.5, 20.5, 48, "#c98b5a", "#f4ead2");
    for (let i = 0; i < 16; i++) {                                 // les branches de l'étoile
      const L = i % 2 ? 36 : 44, a = i / 16 * 6.2832; g.save(); g.rotate(a);
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -L * m); g.lineTo(s * 3.2 * m, -20.5 * m); g.lineTo(0, -20.5 * m); g.closePath(); g.fillStyle = i % 2 ? (s > 0 ? "#dcb988" : "#e9cfa6") : (s > 0 ? "#cf7f56" : "#e3a37c"); g.fill(); }
      g.restore();
    }
  }, false);
}

function place(ch, temps) {
  ch.ilot(0, 0, 108, 108, { herbe: false });
  const g = new THREE.PlaneGeometry(100, 100); g.rotateX(-Math.PI / 2);
  const sol = new THREE.Mesh(g, enneiger(matiere({ map: solPlace(), vertexColors: false, brut: 0.7 }), "place")); sol.receiveShadow = true;
  ch.ajoute(sol, 0, 0.26, 0);
  fontaine(ch, temps); ch.solide(0, 0, 31, 31); ch.solide(0, 38, 51, 6);

  // GIO CITY
  ch.dans(0, 0, 0, () => {
    ch.boite("uni", 50, 1.3, 4.6, 0, 0.2, 38, "#f7efdd"); ch.boite("uni", 50.6, 0.3, 5.2, 0, 1.5, 38, "#1f8aa5");
    ch.texte("GIO CITY", 7.6, 1.7, 0, 1.95, 38, "#ea4f37", "#fff3dc");
    for (let i = 0; i < 22; i++) ch.pose("fleurs", -24 + i * 2.3, 41.4, { ry: i, taille: 1.15, teinte: ["#f0705a", "#f7c548", "#ffffff"][i % 3] });
  });

  // quatre jardins en arc, des bancs et des arbres autour de la fontaine
  for (let q = 0; q < 4; q++) ch.dans(0, 0, q * Math.PI / 2 + Math.PI / 4, () => {
    for (const [x, z] of [[-7, 45], [0, 47], [7, 45]]) {
      ch.cylindre("uni", 2, 2.1, 0.7, x, 0.2, z, "#f7efdd", 14); ch.cylindre("uni", 1.75, 1.75, 0.12, x, 0.85, z, "#6f5237", 14);
      ch.pose("arbre", x, z, { y: 0.8, ry: x + q, taille: 0.95, teinte: x ? "#ffffff" : "#ecffd8" });
    }
    for (const x of [-9, 0, 9]) ch.pose("banc", x, 33 - Math.abs(x) * 0.3, { ry: Math.PI - x * 0.03 });
    for (const x of [-15, 15]) ch.pose("lampadaire", x, 30);
  });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ch.pose("palmier", s * 47.5, -28 + i * 14, { ry: i * 2.1 + s, taille: 0.95 });
}

// l'allée du sud : l'entrée de la place, avec les terrasses de café
function jardinAllee(ch, x, z) {
  ch.ilot(x, z, 108, 130, { bord: 5 });
  ch.dans(x, z, 0, () => {
    ch.plat("dalles", 22, 128, 0, 0.36, 0, "#efdfbf");
    for (const s of [-1, 1]) {
      for (let i = 0; i < 9; i++) { ch.pose("palmier", s * 13.5, -56 + i * 14, { y: 0.3, ry: i * 1.7 }); ch.pose("fleurs", s * 12, -49 + i * 14, { y: 0.3, taille: 1.6, teinte: i % 2 ? "#f0705a" : "#f7c548" }); }
      for (let i = 0; i < 4; i++) ch.pose("lampadaire", s * 10, -48 + i * 32, { y: 0.3 });
      ch.immeuble(s * 34, -47, 28, 13, 1, { ry: 0, couleur: "#f7efdd", store: s > 0 ? "#1f7f95" : "#d5553f", toit: "pente" });
      ch.plat("dalles", 34, 15, s * 34, 0.36, -31, "#efdfbf");
      for (let i = 0; i < 8; i++) ch.pose("parasol", s * 34 - 12 + (i % 4) * 8, -34 + (i > 3 ? 6 : 0), { y: 0.35, ry: i, teinte: s > 0 ? "#bfe6ee" : "#ffc9ba" });
      for (let i = 0; i < 12; i++) ch.pose(i % 3 ? "arbre" : "cypres", s * (22 + (i % 4) * 8.5), -14 + Math.floor(i / 4) * 22 + (i % 2) * 7, { y: 0.3, taille: 1.15 + (i % 3) * 0.15, ry: i });
    }
  });
}
