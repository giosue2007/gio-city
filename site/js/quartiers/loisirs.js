// Le quartier des loisirs : Gio Ciné, le supermarché Gio Market et le magasin Gio Shop.
import { BORD, pate, RUE, rues, vie } from "../urbanisme.js";
import { boucle } from "../circulation.js";
import { cinema, magasin, supermarche } from "../batiments/loisirs.js";

export const loisirs = {
  id: "loisirs", nom: "Les loisirs", case: [-1, 1],
  terre: [[-200, -200, 200, 60]],
  sable: [[-262, -42, 262, 200]],
  vues: [
    { nom: "Le cinéma", oeil: [-104, 20, -22], cible: [-131, 9, -120] },
    { nom: "Le supermarché", oeil: [30, 24, -26], cible: [0, 5, -128] },
    { nom: "Le magasin", oeil: [104, 18, -26], cible: [131, 7, -120] },
  ],
  construire(ch, ville) {
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz), [[-RUE, -BORD, -54], [RUE, -BORD, -54]], [[-RUE, -BORD, BORD]]);
    for (const [x, w, f] of [[-131, 130, cinema], [0, 108, supermarche], [131, 130, magasin]]) {
      ch.ilot(x, -131, w, 130, { bord: 5 }); ch.plat("dalles", w - 14, 46, x, 0.36, -92, "#e2dbce"); ch.dans(x, -132, 0, () => f(ch));
    }
    for (const x of [-190, -72, -50, 50, 72, 190]) for (let i = 0; i < 6; i++) ch.pose(i % 3 ? "arbre" : "cypres", x, -186 + i * 17, { y: 0.3, ry: i + x, taille: 1.1 });
    // la promenade, dans la suite de celle de la plage
    ch.boite("dalles", 400, 1.2, 13, 0, -1, -47.5, "#e9dcc2"); ch.boite("uni", 400, 0.5, 0.6, 0, 0.2, -41.2, "#fff6e4");
    for (let i = 0; i < 29; i++) { const x = -196 + i * 14; ch.pose("palmier", x, -43.4, { ry: i * 1.9 }); if (i % 2) ch.pose("banc", x + 7, -43.6); }
    pate(ch, -131, 8, 120, 84, 2, 3, 83);
    const v = ville.circulation, [ox, oz] = ville.origine(this);
    vie(ville, this, { autos: false, pates: [[-131, -131, 130, 130], [0, -131, 108, 130], [131, -131, 130, 130]], gens: 14 });
    v.voitures(boucle(ox, oz - RUE, 190, 3, 3, -1), 13, 9); v.passants(boucle(ox, oz - 48.5, 192, 3.4, 3), 44);
    for (const x of [-131, 0, 131]) v.passants(boucle(ox + x, oz - 88, 30, 9, 8), 14, 0.36);
  },
};
