// La plage : le sable, les parasols, la jetée et la grande roue.
import * as THREE from "three";
import { hasard } from "../kit.js";
import { BORD, jardin, pate, RUE, rues, vie } from "../urbanisme.js";
import { boucle } from "../circulation.js";
import { grandeRoue } from "../batiments/fete.js";
import { villa } from "../batiments/villa.js";

const GAIS = ["#e8503a", "#f4b942", "#1f8aa5", "#79b791", "#e58a9b", "#ffffff"];

export const plage = {
  id: "plage", nom: "La plage", case: [0, 1],
  terre: [[-200, -200, 200, 60]],                       // la terre s'arrête plus tôt : la mer entre dans la case
  sable: [[-262, -42, 262, 200]],
  vues: [
    { nom: "La plage", oeil: [86, 46, 214], cible: [-14, 2, 6] },
    { nom: "La grande roue", oeil: [40, 30, -20], cible: [0, 25, -131] },
    { nom: "Ma maison", oeil: [150, 24, -44], cible: [131, 5, -94] },
  ],
  construire(ch, ville) {
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz), [[-RUE, -BORD, -54], [RUE, -BORD, -54]], [[-RUE, -BORD, BORD]]);
    pate(ch, -131, -131, 130, 130, 2, 3, 71); jardin(ch, 131, -131, 130, [-19, 24, 19, 64]); ch.dans(131, -94, 0, () => villa(ch));
    ch.ilot(0, -131, 108, 130, { bord: 5 });
    ch.plat("dalles", 34, 128, 0, 0.37, -131, "#efdfbf"); ch.dans(0, -131, 0, () => grandeRoue(ch, ville.temps));
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { ch.pose("palmier", s * 20, -187 + i * 14, { y: 0.3, ry: i }); ch.pose(i % 3 ? "arbre" : "buisson", s * (30 + (i % 3) * 7), -186 + i * 13.5, { y: 0.3, ry: i, taille: 1.2 }); }

    // la promenade
    ch.boite("dalles", 400, 1.2, 13, 0, -1, -47.5, "#e9dcc2"); ch.boite("uni", 400, 0.5, 0.6, 0, 0.2, -41.2, "#fff6e4");
    for (let i = 0; i < 29; i++) { const x = -196 + i * 14; if (Math.abs(x) > 9) { ch.pose("palmier", x, -43.4, { ry: i * 1.9 }); if (i % 2) ch.pose("banc", x + 7, -43.6, { ry: 0 }); } }
    ch.dans(-112, -28, 0, () => { ch.boite("uni", 40, 0.8, 3.6, 0, -0.1, 0, "#1f8aa5"); ch.texte("LA PLAGE", 5, 1.1, 0, 0.7, 0, "#ea4f37", "#fff3dc"); ch.solide(0, 0, 41, 4); });

    // le sable : serviettes et parasols
    const r = hasard(72);
    for (let i = 0; i < 27; i++) for (let j = 0; j < 7; j++) {
      const x = -190 + i * 14.5 + r.entre(-2, 2), z = 2 + j * 14.5 + r.entre(-2, 2);
      if (Math.abs(x) < 11 || (x > 58 && x < 108 && z > 20 && z < 70) || (x < -88 && z < 6) || r() < 0.16) continue;
      const t = r.choix(GAIS); ch.pose("parasolPlage", x, z, { y: -0.2, ry: r() * 6, teinte: t });
      for (const k of [-1.1, 1.1]) if (r() < 0.8) ch.pose("serviette", x + k, z + 0.4, { y: -0.14, ry: r.entre(-0.2, 0.2), teinte: r.choix(GAIS) });
    }
    // le terrain de volley
    ch.dans(83, 45, 0, () => {
      for (const s of [-1, 1]) { ch.cylindre("uni", 0.14, 0.14, 3, 0, -0.2, s * 6, "#1f8aa5", 8); ch.plat("uni", 24, 0.25, 0, -0.1, s * 6, "#1f8aa5"); ch.plat("uni", 0.25, 12, s * 12, -0.1, 0, "#1f8aa5"); }
      for (let k = 0; k < 4; k++) ch.boite("uni", 0.05, 0.06, 12, 0, 1.7 + k * 0.32, 0, "#ffffff");
      ch.forme("uni", new THREE.SphereGeometry(0.3, 10, 8), "#f4b942", 3, 4, 1);
    });
    // les cabanes des sauveteurs et les cabines rayées
    for (const x of [-60, 150]) ch.dans(x, 104, 0, () => {
      for (const a of [-1.8, 1.8]) for (const b of [-1.8, 1.8]) ch.boite("uni", 0.3, 4, 0.3, a, -0.4, b, "#ffffff");
      ch.boite("uni", 5, 0.3, 5, 0, 3.4, 0, "#ffffff"); ch.boite("uni", 3.6, 2.6, 3.2, 0, 3.7, -0.4, "#e8503a"); ch.boite("uni", 2.6, 1.2, 0.2, 0, 4.7, 1.25, "#24465a"); ch.boite("uni", 5, 0.3, 4.8, 0, 6.3, -0.2, "#f4b942"); ch.solide(0, 0, 5, 5);
    });
    for (let i = 0; i < 12; i++) ch.dans(20 + i * 4.2, -33, 0, () => {
      ch.solide(0, 0, 3.4, 3.4); for (let k = 0; k < 5; k++) ch.boite("uni", 0.66, 3, 3.2, -1.32 + k * 0.66, -0.2, 0, k % 2 ? "#ffffff" : GAIS[i % 5]);
      ch.forme("uni", new THREE.ConeGeometry(2.6, 1.5, 4).rotateY(Math.PI / 4), GAIS[(i + 2) % 5], 0, 3.5, 0);
    });
    ch.immeuble(120, -30, 26, 11, 1, { couleur: "#cfeef4", store: "#e2a531" });
    for (let i = 0; i < 8; i++) ch.pose("parasol", 108 + (i % 4) * 8, -19 + (i > 3 ? 7 : 0), { y: -0.15, ry: i, teinte: i % 2 ? "#ffd9a0" : "#bfe6ee" });

    // la jetée et son pavillon au-dessus de l'eau
    ch.boite("uni", 9, 0.5, 232, 0, 0.1, 75, "#c79a63"); ch.solide(0, 75, 9, 232, ch.ponts); ch.solide(0, 200, 27, 27, ch.ponts);
    for (const s of [-1, 1]) {
      ch.boite("uni", 0.15, 0.12, 232, s * 4.3, 1.5, 75, "#ffffff");
      for (let i = 0; i < 38; i++) ch.boite("uni", 0.14, 1, 0.14, s * 4.3, 0.6, -40 + i * 6.2, "#ffffff");
      for (let i = 0; i < 11; i++) { ch.cylindre("uni", 0.4, 0.4, 9, s * 3.8, -8.7, 82 + i * 10.5, "#6d5137", 7); ch.pose("lampadaire", s * 3.6, -28 + i * 20, { y: 0.6 }); }
    }
    ch.boite("uni", 27, 0.5, 27, 0, 0.1, 200, "#c79a63"); for (const a of [-11, 11]) for (const b of [-11, 0, 11]) ch.cylindre("uni", 0.5, 0.5, 9, a, -8.7, 200 + b, "#6d5137", 7);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + 0.39; ch.cylindre("uni", 0.3, 0.3, 5, Math.sin(a) * 8.6, 0.6, 200 + Math.cos(a) * 8.6, "#ffffff", 8); }
    ch.forme("uni", new THREE.ConeGeometry(11, 5, 8), "#1f8aa5", 0, 8.1, 200, 0, 0.39); ch.cylindre("enseigne", 0.15, 0.5, 2, 0, 10.4, 200, "#f4b942", 8);

    const v = ville.circulation, [ox, oz] = ville.origine(this);
    vie(ville, this, { autos: false, pates: [[-131, -131, 130, 130], [0, -131, 108, 130], [131, -131, 130, 130]], gens: 14 });
    v.voitures(boucle(ox, oz - RUE, 190, 3, 3, -1), 14, 9);
    v.passants(boucle(ox, oz - 48.5, 192, 3.4, 3), 60); v.passants(boucle(ox, oz + 60, 2.6, 118, 2.5), 26, 0.6);
    v.passants(boucle(ox - 95, oz + 118, 78, 5, 4.9), 14, -0.35); v.passants(boucle(ox + 95, oz + 118, 78, 5, 4.9), 14, -0.35);
    v.bateaux(boucle(ox, oz + 330, 230, 60, 58), 4, 4);
  },
};
