// Le quartier des boutiques : Lunéa, Gio Bank, le marché et son manège.
import { hasard } from "../kit.js";
import { boucle } from "../circulation.js";
import { GRILLE, jardin, pate, rues, vie } from "../urbanisme.js";
import { banque, lunea } from "../batiments/boutiques.js";
import { manege } from "../batiments/fete.js";

export const commerces = {
  id: "commerces", nom: "Les boutiques", case: [-1, 0],
  vues: [
    { nom: "Lunéa", oeil: [26, 26, -12], cible: [0, 10, -118] },
    { nom: "Gio Bank", oeil: [-98, 24, -52], cible: [-131, 12, -128] },
    { nom: "Le marché", oeil: [48, 38, 92], cible: [0, 4, 0] },
  ],
  construire(ch, ville) {
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz), GRILLE, GRILLE);
    ch.ilot(0, -131, 108, 130, { bord: 4 }); ch.dans(0, -120, 0, () => lunea(ch));
    ch.ilot(-131, -131, 130, 130, { bord: 4 }); ch.dans(-131, -122, 0, () => banque(ch));
    for (const [cx, cz, w] of [[0, -131, 50], [-131, -131, 60]]) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) ch.pose(i % 3 ? "arbre" : "palmier", cx + s * (w - 6), cz - 52 + i * 13, { y: 0.3, ry: i });
    pate(ch, 131, -131, 130, 130, 3, 5, 31); pate(ch, 131, 0, 130, 108, 3, 5, 33); pate(ch, -131, 0, 130, 108, 3, 5, 36);
    pate(ch, 131, 131, 130, 130, 2, 4, 39); pate(ch, 0, 131, 108, 130, 2, 3, 41); jardin(ch, -131, 131);
    marche(ch, ville.temps);
    vie(ville, this, { pates: [[0, -131, 108, 130], [-131, -131, 130, 130], [131, -131, 130, 130], [131, 0, 130, 108], [-131, 0, 130, 108], [131, 131, 130, 130], [0, 131, 108, 130], [-131, 131, 130, 130]], gens: 12 });
    const [ox, oz] = ville.origine(this);
    ville.circulation.passants(boucle(ox, oz, 50, 50, 8), 30); ville.circulation.passants(boucle(ox, oz, 17, 17, 15), 18); ville.circulation.passants(boucle(ox, oz, 34, 27, 6), 34);
  },
};

function marche(ch, temps) {
  const r = hasard(88); ch.ilot(0, 0, 108, 108, { herbe: false, sol: "#ecdfc6" });
  ch.dans(0, 0, 0, () => manege(ch, temps));
  const toiles = ["#e8503a", "#1f8aa5", "#f4b942", "#3f8f5a", "#c86b8e"], fruits = ["#e8503a", "#f7c548", "#6fb05c", "#f08a3c", "#8c5fa8", "#ffffff"];
  for (const z of [-42, -20.5, 20.5, 42]) for (let i = 0; i < 9; i++) {
    const x = -40 + i * 10; if (Math.abs(z) < 30 && Math.abs(x) < 15) continue;
    ch.dans(x, z, z < 0 ? 0 : Math.PI, () => {                              // un étal
      const t = toiles[Math.floor(r() * 5)]; ch.solide(0, 0, 7, 3.4);
      ch.boite("uni", 6.4, 1.1, 2.2, 0, 0.2, 0, "#a8733f");
      for (const a of [-3, 3]) for (const b of [-1.4, 1.4]) ch.boite("uni", 0.14, 3.1, 0.14, a, 0.2, b, "#f4efe4");
      for (let k = 0; k < 7; k++) ch.boite("uni", 0.98, 0.12, 4, -2.94 + k * 0.98, 3.25, 0, k % 2 ? "#fff8ea" : t);
      for (let k = 0; k < 6; k++) ch.boite("uni", 0.85, 0.3, 1.6, -2.6 + k * 1.04, 1.3, 0.1, r.choix(fruits));
    });
  }
  for (const x of [-52, 52]) for (let i = 0; i < 7; i++) ch.pose("arbre", x, -42 + i * 14, { taille: 0.85, ry: i });
  for (const x of [-22, 22]) for (const z of [-10, 0, 10]) ch.pose("banc", x, z, { ry: x > 0 ? -Math.PI / 2 : Math.PI / 2 });
  for (const x of [-26, 26]) for (const z of [-31, 31]) ch.pose("lampadaire", x, z);
}
