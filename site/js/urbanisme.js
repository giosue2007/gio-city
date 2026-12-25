// Ce que tous les quartiers partagent : les rues, les pâtés de maisons, les jardins, la vie.
import * as THREE from "three";
import { hasard } from "./kit.js";
import { boucle } from "./circulation.js";

// les rues passent à x = ±60 et z = ±60, jusqu'au bord de la case (±200)
export const RUE = 60, LARGE = 12, BORD = 200;
export const GRILLE = [[-RUE, -BORD, BORD], [RUE, -BORD, BORD]];
const MURS = ["#f6e3bd", "#f2c9a0", "#eeb79a", "#f7efdd", "#cfe0d8", "#f1d38e", "#e9c4b4", "#d8e4ea"];
const STORES = ["#d5553f", "#1f7f95", "#e2a531", "#3f8f5a", "#8c4a5e"];
const TUILES = ["#c8683f", "#bd5c3a", "#d27a4c"];

// Des rues droites. « nordSud » = [[x, z début, z fin], ...], « estOuest » = [[z, x début, x fin], ...]
// Au bord de la case, une barrière « BIENTÔT », sauf s'il y a déjà un quartier de l'autre côté.
export function rues(ch, voisin, nordSud, estOuest) {
  const coupe = (liste, a, s) => liste.some(([b, d, f]) => Math.abs(s - b) < 14 && a >= d - 7 && a <= f + 7);
  const trace = (liste, autres, vertical) => {
    for (const [a, d, f] of liste) {
      const pose = (w, l, x, s, y, c) => (vertical ? ch.plat("uni", w, l, x, y, s, c) : ch.plat("uni", l, w, s, y, x, c));
      pose(LARGE, f - d, a, (d + f) / 2, vertical ? 0 : 0.012, "#5d666e");
      for (let s = d + 4; s < f; s += 8) if (!coupe(autres, a, s)) pose(0.25, 3.6, a, s, 0.05, "#f3efe4");
      for (const [b, d2, f2] of autres) if (a >= d2 - 7 && a <= f2 + 7) for (const c of [-1, 1]) {            // passages piétons
        const s = b + c * 10; if (s < d || s > f) continue;
        for (let k = -4; k <= 4; k++) pose(0.62, 3.4, a + k * 1.25, s, 0.05, "#f7f4ec");
      }
      for (const [bout, c] of [[d, -1], [f, 1]]) {
        if (Math.abs(bout) !== BORD || (vertical ? voisin(0, c) : voisin(c, 0))) continue;
        const e = c * (BORD - 4);
        if (vertical) barriere(ch, a, e, c > 0 ? Math.PI : 0); else barriere(ch, e, a, -c * Math.PI / 2);
      }
      for (let s = Math.ceil((d + 12) / 25) * 25 - 13; s <= f - 8; s += 25) {
        if (autres.some(([b, d2, f2]) => Math.abs(s - b) < 9 && a >= d2 - 7 && a <= f2 + 7)) continue;
        for (const c of [-1, 1]) if (vertical) ch.pose("lampadaire", a + c * 7.4, s); else ch.pose("lampadaire", s, a + c * 7.4);
      }
    }
  };
  trace(nordSud, estOuest, true); trace(estOuest, nordSud, false);
}

function barriere(ch, x, z, ry) {
  ch.dans(x, z, ry, () => {
    for (const k of [-3.6, 3.6]) ch.boite("uni", 0.3, 2.4, 0.3, k, 0, 0, "#33424a");
    for (let k = 0; k < 8; k++) ch.boite("uni", 1.25, 0.8, 0.2, -4.375 + k * 1.25, 1.1, 0, k % 2 ? "#ffffff" : "#e8503a");
    ch.boite("uni", 9.4, 1.9, 0.18, 0, 2.3, -0.06, "#0f6a87"); ch.texte("BIENTÔT", 0.95, 0.12, 0, 2.7, 0.1, "#ffffff", "#ffffff");
  });
}

// les deux files de voitures autour du pâté du milieu, et les promeneurs autour de chaque pâté
export function vie(ville, quartier, { autos = true, pates = [], gens = 14 } = {}) {
  const v = ville.circulation, [ox, oz] = ville.origine(quartier);
  if (autos) { v.voitures(boucle(ox, oz, RUE + 3, RUE + 3, 11, -1), 13, 9); v.voitures(boucle(ox, oz, RUE - 3, RUE - 3, 7, 1), 11, 8); }
  for (const [x, z, w, d] of pates) v.passants(boucle(ox + x, oz + z, w / 2 - 2.2, d / 2 - 2.2, 5), gens);
}

// une rangée de maisons tout autour, une cour d'arbres au milieu
export function pate(ch, x, z, w, d, mini, maxi, graine) {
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
export function jardin(ch, x, z, large = 130, vide = null) {
  const r = hasard(515); ch.ilot(x, z, large, 130, { bord: 6 });
  const L = large / 130;
  ch.dans(x, z, 0, () => {
    for (const ry of [Math.PI / 4, -Math.PI / 4]) ch.plat("uni", 5, 150 * L, 0, ry > 0 ? 0.36 : 0.37, 0, "#ecdcb8", ry);
    const disque = (rayon, y, c, px = 0, pz = 0) => ch.cylindre("uni", rayon, rayon, y, px, 0.3, pz, c, 32);
    disque(17, 0.1, "#ecdcb8");
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; ch.cylindre("uni", 0.25, 0.25, 5, Math.cos(a) * 7, 1, Math.sin(a) * 7, "#ffffff", 8); }
    ch.cylindre("uni", 8.4, 8.8, 0.7, 0, 0.3, 0, "#f7efdd", 24); ch.forme("uni", new THREE.ConeGeometry(9.4, 4.4, 8), "#0f6a87", 0, 8.1, 0); ch.cylindre("enseigne", 0.1, 0.4, 1.6, 0, 10.2, 0, "#f4b942", 8);
    disque(13, 0.2, "#e6d8bb", 35, 0); disque(12, 0.26, "#3fb2c6", 35, 0);
    for (let i = 0; i < 64; i++) {
      const px = r.entre(-55, 55) * L, pz = r.entre(-55, 55);
      if (Math.hypot(px, pz) < 21 || Math.hypot(px - 35, pz) < 17 || Math.abs(Math.abs(px) - Math.abs(pz)) < 6.5) continue;
      if (vide && px > vide[0] && px < vide[2] && pz > vide[1] && pz < vide[3]) continue;
      ch.pose(r.choix(["arbre", "arbre", "arbre", "cypres", "buisson", "fleurs"]), px, pz, { y: 0.3, ry: r() * 6, taille: r.entre(0.9, 1.5), teinte: "#f4ffe6" });
    }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + 0.3; ch.pose("banc", Math.cos(a) * 15, Math.sin(a) * 15, { y: 0.35, ry: -a - Math.PI / 2 }); }
  });
}
