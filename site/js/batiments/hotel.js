// Gio Hôtel : un palace en U, aux couleurs du site (sable, mer et corail). L'entrée regarde vers +z.
import * as THREE from "three";
import { balayage } from "../kit.js";

const SABLE = "#f8ead0", MER = "#0f6a87", CORAIL = "#e0785c", BLANC = "#fffaf0", OR = "#f2b544";

export function hotel(ch) {
  const corps = (w, d, etages, x, z) => {
    const h = etages * 3.3;
    ch.dans(x, z, 0, () => {
      ch.boite("uni", w + 0.8, 5, d + 0.8, 0, 0.2, 0, BLANC);
      ch.murs("boutique", w - 2, 4.2, d + 0.9, 0.3, "#fff6e4", 26, 4.2);
      ch.murs("facade", w, h, d, 5.2, SABLE, 13.2, 13.2);
      for (let e = 1; e < etages; e += 2) ch.boite("uni", w + 0.7, 0.28, d + 0.7, 0, 5 + e * 3.3, 0, BLANC);
      ch.boite("uni", w + 1.6, 0.9, d + 1.6, 0, 5.2 + h, 0, BLANC);
      ch.boite("uni", w + 0.4, 0.8, d + 0.4, 0, 6.1 + h, 0, MER);
    });
    return 6.9 + h;
  };
  for (const [x, z, w, d] of [[0, -8, 76, 22], [-29, 14, 19, 36], [29, 14, 19, 36], [0, -42, 41, 15]]) ch.solide(x, z, w, d);
  corps(74, 20, 7, 0, -8);
  corps(17, 34, 5, -29, 14); corps(17, 34, 5, 29, 14);
  const haut = corps(26, 24, 9, 0, -7);
  // les toits en pointe des ailes et le dôme
  for (const x of [-29, 29]) {
    const g = new THREE.ConeGeometry(12.6, 6, 4); g.rotateY(Math.PI / 4); g.scale(1, 1, 1.9);
    ch.forme("uni", g, CORAIL, x, 23.4 + 3, 14);
  }
  ch.cylindre("uni", 9, 9.6, 2.2, 0, haut, -9, BLANC, 28);
  ch.forme("uni", new THREE.SphereGeometry(8.6, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2), MER, 0, haut + 2.2, -9);
  ch.cylindre("enseigne", 0.15, 0.5, 4.5, 0, haut + 10.6, -9, OR, 8);

  // le nom
  ch.boite("uni", 44, 9, 0.9, 0, haut - 9.3, 5.9, MER); ch.boite("uni", 44.8, 0.6, 1.3, 0, haut - 0.4, 5.9, OR); ch.boite("uni", 44.8, 0.6, 1.3, 0, haut - 9.8, 5.9, OR);
  ch.texte("GIO HÔTEL", 5, 0.7, 0, haut - 8, 6.7, "#fff6df", OR);
  // l'entrée : colonnes, auvent, tapis
  ch.boite("uni", 20, 0.7, 9, 0, 6, 10, MER); ch.boite("enseigne", 20.2, 0.18, 9.2, 0, 5.8, 10, OR);
  for (const x of [-9, -3.5, 3.5, 9]) ch.cylindre("uni", 0.45, 0.5, 5.8, x, 0.2, 13.4, BLANC, 12);
  ch.plat("uni", 5, 30, 0, 0.42, 26, "#b8443a");

  // la cour : bassin rond, palmiers, massifs
  ch.forme("dalles", balayage(19, 21, 6, [[0, 0.3], [0, 0.38], [-0.1, 0.38]], { fond: true, echelle: 6 }), "#f1e2c4", 0, 0, 27);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) ch.pose("palmier", s * 7, 18 + i * 9, { ry: i * 1.3, taille: 1.05 });
    for (let i = 0; i < 7; i++) ch.pose("fleurs", s * 4.4, 16 + i * 4.6, { y: 0.35, ry: i, taille: 1.3, teinte: i % 2 ? CORAIL : OR });
    ch.pose("palmier", s * 45, 40, { taille: 1.2 }); ch.pose("palmier", s * 45, 12, { ry: 2, taille: 1.1 }); ch.pose("cypres", s * 43, -14);
  }
  // la piscine, derrière
  ch.forme("dalles", balayage(30, 15, 5, [[0, 0.3], [0, 0.4], [-0.1, 0.4]], { fond: true, echelle: 6 }), "#f6ebd6", 0, 0, -42);
  ch.forme("uni", balayage(20, 7, 6, [[0, 0.4], [0, 0.55], [-0.8, 0.55]], {}), BLANC, 0, 0, -42);
  ch.forme("uni", balayage(19.2, 6.2, 5.2, [[0, 0.44], [-0.1, 0.44]], { fond: true }), "#38c0d4", 0, 0, -42);
  for (let i = 0; i < 8; i++) ch.pose("parasol", -24.5 + i * 7, i % 2 ? -53 : -31.5, { y: 0.4, teinte: i % 2 ? "#ffd9c9" : "#cfeef4" });

  ch.cliquables.push({ site: "hotel", boite: [[-39, 0, -20], [39, 46, 32]], etiquette: [0, haut + 17, -4], porte: [0, 17], repere: ch.repere.clone() });
}
