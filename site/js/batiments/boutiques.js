// Gio Bank (la banque aux colonnes). L'entrée regarde vers +z.
import * as THREE from "three";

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
  ch.cliquables.push({ site: "banque", boite: [[-28, 0, -26], [28, 29, 15]], etiquette: [0, 32, -4], porte: [0, 18], repere: ch.repere.clone() });
}
