// « Ma maison » : une villa blanche au bord de la plage. L'entrée regarde vers +z (la mer).
import * as THREE from "three";

export function villa(ch) {
  const MUR = "#fffaf0", BOIS = "#a8713f", TOIT = "#c8683f", BLEU = "#0f6a87"; ch.solide(0, 0, 20.6, 12.6);
  ch.boite("dalles", 26, 0.35, 21, 0, 0.3, 3, "#efe2c6");
  ch.boite("uni", 20, 4, 12, 0, 0.6, 0, MUR); ch.boite("uni", 20.8, 0.35, 12.8, 0, 4.6, 0, "#f3dfb8"); ch.boite("uni", 11, 3.6, 9, -4, 4.95, -1, MUR);
  const D = 5.4, F = 2.6, pan = Math.hypot(D, F), a = Math.atan2(F, D);          // le toit de tuiles
  for (const s of [1, -1]) { const g = new THREE.PlaneGeometry(12.4, pan).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4, u.getY(i) * 2); ch.forme("tuiles", g, TOIT, -4, 8.55 + F / 2, -1 + s * D / 2, a, s > 0 ? 0 : Math.PI, 0); }
  const pignon = new THREE.Shape([new THREE.Vector2(-D, 0), new THREE.Vector2(D, 0), new THREE.Vector2(0, F)]); for (const s of [1, -1]) ch.forme("uni", new THREE.ShapeGeometry(pignon), MUR, -4 + s * 5.5, 8.55, -1, 0, s * Math.PI / 2, 0);
  const vitre = (x, y, z, w, h, ry = 0) => ch.dans(x, z, ry, () => { ch.boite("uni", w + 0.3, h + 0.3, 0.14, 0, y - 0.15, 0, "#ffffff"); ch.boite("enseigne", w, h, 0.16, 0, y, 0.02, "#ffdf9c"); ch.boite("uni", 0.1, h, 0.2, 0, y, 0.03, "#ffffff"); ch.boite("uni", w, 0.1, 0.2, 0, y + h * 0.6, 0.03, "#ffffff"); });
  vitre(-7, 1.4, 6, 3.4, 2.2); vitre(5.6, 1, 6, 5.2, 2.8); for (const x of [-7, -4, -1]) vitre(x, 5.8, 3.5, 1.7, 1.9); for (const s of [-1, 1]) for (const z of [-3, 2]) vitre(s * 10, 1.6, z, 2, 1.9, s * Math.PI / 2);
  ch.boite("uni", 1.9, 2.9, 0.2, -2.4, 0.6, 6, BLEU); ch.boite("enseigne", 0.12, 0.12, 0.1, -1.8, 1.9, 6.15, "#f4b942"); ch.boite("uni", 3.4, 0.2, 2.2, -2.4, 3.7, 7, BOIS); for (const x of [-3.9, -0.9]) ch.boite("uni", 0.16, 3.1, 0.16, x, 0.6, 7.9, BOIS);
  // la terrasse du premier étage et sa pergola
  for (let i = 0; i <= 16; i++) ch.boite("uni", 0.08, 0.9, 0.08, 1.8 + i * 0.52, 4.95, 6, "#ffffff"); ch.boite("uni", 8.6, 0.1, 0.16, 6, 5.85, 6, "#ffffff"); for (const x of [2.2, 9.6]) for (const z of [-4.5, 4.5]) ch.boite("uni", 0.22, 2.8, 0.22, x, 4.95, z, BOIS); for (let i = 0; i < 9; i++) ch.boite("uni", 8.4, 0.12, 0.16, 5.9, 7.75, -4.6 + i * 1.15, BOIS);
  // la piscine, les chaises longues, les plantes
  ch.boite("uni", 9, 0.2, 5, 5.4, 0.6, 10.2, "#ffffff"); ch.boite("vitre", 8.2, 0.08, 4.2, 5.4, 0.78, 10.2, "#37b9d1"); ch.boite("enseigne", 8.2, 0.04, 4.2, 5.4, 0.77, 10.2, "#3fb6cd"); ch.solide(5.4, 10.2, 9, 5);
  for (const x of [-9.4, -7.2]) { ch.boite("uni", 0.8, 0.3, 2, x, 0.65, 10, "#fff3df"); ch.boite("uni", 0.8, 0.7, 0.12, x, 0.8, 9.1, "#fff3df"); } ch.pose("parasol", -8.3, 9.4, { y: 0.6, teinte: "#ffc9ba" });
  for (const [x, z] of [[-12.4, 12], [12.6, 12], [12.6, -3], [-12.4, -3]]) ch.pose("palmier", x, z, { y: 0.4, ry: x, taille: 0.85 }); for (let i = 0; i < 7; i++) ch.pose("fleurs", -10 + i * 0.95, 6.9, { y: 0.6, ry: i, teinte: ["#f0705a", "#f7c548", "#ffffff"][i % 3] });
  ch.dans(-2.4, 14.2, 0, () => { ch.boite("uni", 6.6, 1.1, 0.3, 0, 0.7, 0, BLEU); ch.texte("MA MAISON", 0.62, 0.1, 0, 0.95, 0.2, "#ffffff", "#f4b942"); });
  ch.cliquables.push({ ici: { id: "maison-1", nom: "Ma maison", phrase: "Entre et choisis tes meubles" }, boite: [[-13, 0, -7], [13, 11.5, 14]], etiquette: [0, 13.5, 0], porte: [-2.4, 9.4], repere: ch.repere.clone() });
}
