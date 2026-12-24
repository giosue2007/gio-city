// Lunéa (le pavillon de beauté) et Gio Bank (la banque aux colonnes). Les entrées regardent vers +z.
import * as THREE from "three";
import { balayage } from "../kit.js";

export function lunea(ch) {
  const IVOIRE = "#fbf5ea", SAUGE = "#4d7a64", ARGILE = "#c9865f";
  ch.solide(0, -6, 64, 36);
  // trois corps ivoire, une verrière au milieu
  for (const x of [-22, 22]) ch.dans(x, -8, 0, () => {
    ch.murs("boutique", 20, 5, 24, 0.3, "#fff4e2", 26, 5); ch.murs("facade", 20, 6.6, 24, 5.3, IVOIRE, 13.2, 13.2);
    ch.boite("uni", 21, 0.6, 25, 0, 5.1, 0, SAUGE); ch.boite("uni", 21.4, 1, 25.4, 0, 11.9, 0, IVOIRE); ch.boite("uni", 19, 0.5, 23, 0, 12.9, 0, SAUGE);
    ch.boite("uni", 18, 0.2, 2.6, 0, 4.2, 13, ARGILE);
  });
  ch.boite("uni", 26, 15, 22, 0, 0.3, -9, IVOIRE);
  for (const x of [-7.8, 0, 7.8]) {                                   // trois grandes arches vitrées
    ch.boite("enseigne", 5.6, 7.4, 0.5, x, 0.4, 2.1, "#b9dccb"); ch.boite("uni", 0.25, 10, 0.7, x, 0.4, 2.1, SAUGE); ch.boite("uni", 5.6, 0.25, 0.7, x, 5, 2.1, SAUGE);
    ch.forme("enseigne", new THREE.CylinderGeometry(2.8, 2.8, 0.5, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), "#b9dccb", x, 7.8, 2.1);
  }
  ch.boite("uni", 27, 1, 23, 0, 15.3, -9, SAUGE);
  ch.boite("uni", 26, 6.6, 1, 0, 16.3, 1.6, SAUGE); ch.texte("LUNÉA", 4, 0.7, 0, 17.2, 2.4, "#fff6e6", ARGILE);
  // le flacon géant et sa fleur
  ch.cylindre("uni", 3.4, 3.4, 8, 0, 16.3, -11, "#e8b596", 28); ch.cylindre("uni", 1.5, 3.2, 1.6, 0, 24.3, -11, "#e8b596", 28);
  ch.cylindre("uni", 1.6, 1.6, 2.6, 0, 25.9, -11, SAUGE, 20); ch.cylindre("enseigne", 3.45, 3.45, 2.8, 0, 19, -11, "#fff3df", 28);
  // le parvis : dalles, bassins de lavande, bancs
  ch.forme("dalles", balayage(32, 17, 4, [[0, 0.3], [0, 0.4], [-0.1, 0.4]], { fond: true, echelle: 6 }), "#f3e7d3", 0, 0, 31);
  for (const s of [-1, 1]) {
    ch.boite("uni", 18, 0.8, 4, s * 19, 0.3, 24, IVOIRE);
    for (let i = 0; i < 14; i++) ch.pose("fleurs", s * 19 - 7.8 + i * 1.2, 24 + (i % 2) - 0.5, { y: 1, taille: 1.2, ry: i, teinte: i % 3 ? "#a48bd0" : "#d9a3c2" });
    for (let i = 0; i < 3; i++) { ch.pose("cypres", s * (10 + i * 10), 36, { y: 0.4, taille: 0.8 }); ch.pose("banc", s * (15 + i * 9), 41, { y: 0.4 }); }
  }
  ch.cliquables.push({ site: "lunea", boite: [[-33, 0, -21], [33, 29, 5]], etiquette: [0, 32, -8], repere: ch.repere.clone() });
}

export function banque(ch) {
  const PIERRE = "#eef0ea", VERT = "#12a37f", NAVY = "#1c2a55", OR = "#f4c04d";
  ch.solide(0, -8, 58, 40);
  for (let i = 0; i < 5; i++) ch.boite("uni", 58 - i * 1.6, 0.45, 42 - i * 1.6, 0, 0.2 + i * 0.45, -6, PIERRE);      // les marches
  ch.dans(0, -8, 0, () => ch.murs("facade", 46, 13.2, 24, 2.4, PIERRE, 13.2, 13.2));
  for (let i = 0; i < 8; i++) {                                         // les colonnes
    const x = -21 + i * 6; ch.boite("uni", 2.6, 0.5, 2.6, x, 2.4, 11, PIERRE); ch.cylindre("uni", 0.85, 1.05, 11.4, x, 2.9, 11, "#ffffff", 16); ch.boite("uni", 2.6, 0.8, 2.6, x, 14.3, 11, PIERRE);
  }
  ch.boite("uni", 8, 9.5, 0.8, 0, 2.4, 4.2, "#ffffff"); ch.boite("enseigne", 6, 8.4, 0.9, 0, 2.4, 4.3, "#bff0dc"); ch.boite("uni", 0.3, 8.4, 1.1, 0, 2.4, 4.3, NAVY);
  ch.boite("uni", 50, 4.6, 34, 0, 15.1, -4, NAVY); ch.boite("uni", 51, 0.6, 35, 0, 19.7, -4, OR);
  ch.texte("GIO BANK", 3.1, 0.6, 0, 15.9, 13.4, "#ffffff", VERT);
  const f = new THREE.Shape([new THREE.Vector2(-25.4, 0), new THREE.Vector2(25.4, 0), new THREE.Vector2(0, 8)]);
  ch.forme("uni", new THREE.ExtrudeGeometry(f, { depth: 34, bevelEnabled: false }), VERT, 0, 20.3, -21);
  // la grande pièce d'or
  ch.forme("enseigne", new THREE.CylinderGeometry(2.6, 2.6, 0.6, 28).rotateX(Math.PI / 2), OR, 0, 23.4, 13.4); ch.texte("G", 2.6, 0.3, 0, 22.1, 13.9, NAVY, NAVY);
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) ch.pose("cypres", s * (33 + i * 8), 22 - i * 3, { y: 0.3 }); ch.pose("lampadaire", s * 12, 24, { y: 0.3 }); }
  ch.plat("dalles", 16, 34, 0, 0.36, 32, "#ece6d8");
  ch.cliquables.push({ site: "banque", boite: [[-28, 0, -26], [28, 29, 15]], etiquette: [0, 32, -4], repere: ch.repere.clone() });
}
