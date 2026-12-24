// Le quartier du centre : la Grande Place, sa fontaine, Gio Hôtel et le stade du FC Gio.
import * as THREE from "three";
import { hasard, toile } from "../kit.js";
import { boucle } from "../circulation.js";
import { fontaine } from "../batiments/fontaine.js";
import { hotel } from "../batiments/hotel.js";
import { stade } from "../batiments/stade.js";

// les rues passent à x = ±60 et z = ±60, jusqu'au bord de la case (±200)
export const RUE = 60, LARGE = 12, BORD = 200;
const MURS = ["#f6e3bd", "#f2c9a0", "#eeb79a", "#f7efdd", "#cfe0d8", "#f1d38e", "#e9c4b4", "#d8e4ea"];
const STORES = ["#d5553f", "#1f7f95", "#e2a531", "#3f8f5a", "#8c4a5e"];
const TUILES = ["#c8683f", "#bd5c3a", "#d27a4c"];

export const centre = {
  id: "centre", nom: "La Grande Place", case: [0, 0],

  construire(ch, ville) {
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz));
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
    v.voitures(boucle(ox, oz, RUE + 3, RUE + 3, 11, -1), 13, 9);
    v.voitures(boucle(ox, oz, RUE - 3, RUE - 3, 7, 1), 11, 8);
    v.passants(boucle(ox, oz, 51.5, 51.5, 8), 34);
    v.passants(boucle(ox, oz, 24, 24, 23.9), 26);
    for (const [x, z, w, d] of [[-131, -131, 65, 65], [131, -131, 65, 65], [131, 131, 65, 65], [-131, 131, 65, 65], [-131, 0, 65, 54], [0, 131, 54, 65]])
      v.passants(boucle(ox + x, oz + z, w - 2.2, d - 2.2, 5), 14);
  },
};

function rues(ch, voisin) {
  ch.plat("uni", BORD * 2, BORD * 2, 0, 0, 0, "#5d666e");
  for (const a of [-RUE, RUE]) {
    for (let s = -BORD + 4; s < BORD; s += 8) {
      if (Math.abs(Math.abs(s) - RUE) < 14) continue;           // pas de lignes dans les carrefours
      ch.plat("uni", 0.25, 3.6, a, 0.05, s, "#f3efe4"); ch.plat("uni", 3.6, 0.25, s, 0.05, a, "#f3efe4");
    }
    for (const b of [-RUE, RUE]) for (const s of [-1, 1]) for (let k = -4; k <= 4; k++) {   // passages piétons
      ch.plat("uni", 0.62, 3.4, a + k * 1.25, 0.05, b + s * 10, "#f7f4ec"); ch.plat("uni", 3.4, 0.62, a + s * 10, 0.05, b + k * 1.25, "#f7f4ec");
    }
    // une barrière au bout de la rue, sauf s'il y a déjà un quartier de l'autre côté
    for (const s of [-1, 1]) for (const [x, z, ry, suite] of [[a, s * (BORD - 4), s > 0 ? Math.PI : 0, voisin(0, s)], [s * (BORD - 4), a, -s * Math.PI / 2, voisin(s, 0)]]) if (!suite) ch.dans(x, z, ry, () => {
      for (const k of [-3.6, 3.6]) ch.boite("uni", 0.3, 2.4, 0.3, k, 0, 0, "#33424a");
      for (let k = 0; k < 8; k++) ch.boite("uni", 1.25, 0.8, 0.2, -4.375 + k * 1.25, 1.1, 0, k % 2 ? "#ffffff" : "#e8503a");
      ch.boite("uni", 9.4, 1.9, 0.18, 0, 2.3, -0.06, "#0f6a87"); ch.texte("BIENTÔT", 0.95, 0.12, 0, 2.7, 0.1, "#ffffff", "#ffffff");
    });
  }
  // lampadaires le long des trottoirs
  for (let s = -188; s <= 188; s += 25) {
    if (Math.abs(Math.abs(s) - RUE) < 9) continue;
    for (const a of [-RUE, RUE]) for (const c of [-1, 1]) {
      ch.pose("lampadaire", a + c * 7.4, s); ch.pose("lampadaire", s, a + c * 7.4);
    }
  }
}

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
  const sol = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: solPlace() })); sol.receiveShadow = true;
  ch.ajoute(sol, 0, 0.26, 0);
  fontaine(ch, temps);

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

// une rangée de maisons tout autour, une cour d'arbres au milieu
function pate(ch, x, z, w, d, mini, maxi, graine) {
  const r = hasard(graine * 101 + 7), P = 13, RECUL = 4.6;
  ch.ilot(x, z, w, d, { bord: RECUL + 1 });
  ch.dans(x, z, 0, () => {
    for (let c = 0; c < 4; c++) {
      const long = (c % 2 ? d : w) / 2 - RECUL, prof = (c % 2 ? w : d) / 2 - RECUL;
      ch.dans(0, 0, c * Math.PI / 2, () => {
        let a = -long; const fin = long - P - 0.2;            // le coin de droite est au côté suivant
        while (fin - a > 1) {
          let l = r.entre(11, 19); if (fin - a - l < 10) l = fin - a;
          if (l > 23) l /= 2;
          ch.immeuble(a + l / 2, prof - P / 2, l - 0.25, P, Math.round(r.entre(mini - 0.4, maxi + 0.4)), {
            couleur: r.choix(MURS), toit: r() < 0.72 ? "pente" : "plat", tuile: r.choix(TUILES), store: r.choix(STORES), decale: Math.floor(r() * 4) });
          a += l;
        }
        for (let s = -long + 10; s < long - 8; s += 18) ch.pose("arbre", s, prof + 2.4, { taille: 0.62, ry: s });
      });
    }
    for (let i = 0; i < 16; i++) ch.pose(r() < 0.75 ? "arbre" : "cypres", r.entre(-w / 2 + 25, w / 2 - 25), r.entre(-d / 2 + 25, d / 2 - 25), { y: 0.3, taille: r.entre(0.9, 1.4), ry: r() * 6, teinte: r.choix(["#ffffff", "#eaffd6", "#dff2d0"]) });
  });
}

// le jardin du sud-ouest : un bassin, un kiosque
function jardin(ch, x, z) {
  const r = hasard(515); ch.ilot(x, z, 130, 130, { bord: 6 });
  ch.dans(x, z, 0, () => {
    for (const ry of [Math.PI / 4, -Math.PI / 4]) ch.plat("uni", 5, 150, 0, ry > 0 ? 0.36 : 0.37, 0, "#ecdcb8", ry);
    const disque = (rayon, y, c, px = 0, pz = 0) => ch.cylindre("uni", rayon, rayon, y, px, 0.3, pz, c, 32);
    disque(17, 0.1, "#ecdcb8");
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; ch.cylindre("uni", 0.25, 0.25, 5, Math.cos(a) * 7, 1, Math.sin(a) * 7, "#ffffff", 8); }
    ch.cylindre("uni", 8.4, 8.8, 0.7, 0, 0.3, 0, "#f7efdd", 24); ch.forme("uni", new THREE.ConeGeometry(9.4, 4.4, 8), "#0f6a87", 0, 8.1, 0); ch.cylindre("enseigne", 0.1, 0.4, 1.6, 0, 10.2, 0, "#f4b942", 8);
    disque(13, 0.2, "#e6d8bb", 35, 0); disque(12, 0.26, "#3fb2c6", 35, 0);
    for (let i = 0; i < 64; i++) {
      const px = r.entre(-55, 55), pz = r.entre(-55, 55);
      if (Math.hypot(px, pz) < 21 || Math.hypot(px - 35, pz) < 17 || Math.abs(Math.abs(px) - Math.abs(pz)) < 6.5) continue;
      ch.pose(r.choix(["arbre", "arbre", "arbre", "cypres", "buisson", "fleurs"]), px, pz, { y: 0.3, ry: r() * 6, taille: r.entre(0.9, 1.5), teinte: "#f4ffe6" });
    }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + 0.3; ch.pose("banc", Math.cos(a) * 15, Math.sin(a) * 15, { y: 0.35, ry: -a - Math.PI / 2 }); }
  });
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
