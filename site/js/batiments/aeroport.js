// L'aéroport : le terminal vitré, la tour de contrôle, le hangar et les grands avions garés.
import * as THREE from "three";
import { modele } from "../kit.js";

const cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), bte = (w, h, d) => new THREE.BoxGeometry(w, h, d);
// une aile vue de dessus : [[x, z], ...] puis une épaisseur
const aile = (points, e) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: e, bevelEnabled: false }).rotateX(-Math.PI / 2);
const derive = (points, e) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y))), { depth: e, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(e / 2, 0, 0);

// un avion de ligne de 38 mètres, le nez vers +z. La queue a la couleur choisie.
export function avionLigne(couleur, { roues = true } = {}) {
  const B = "#f7f8f8", G = "#aeb6bb", N = "#1d2428", y = 4.4, m = [
    [cyl(2, 2, 25).rotateX(Math.PI / 2), B, 0, y, 1], [new THREE.SphereGeometry(2, 24, 16).scale(1, 1, 2.1), B, 0, y, 13.5], [cyl(2, 0.45, 9).rotateX(Math.PI / 2), B, 0, y + 0.55, -15.9, -0.07],
    [cyl(2.03, 2.03, 24.6, 24).scale(1, 0.12, 1).rotateX(Math.PI / 2), couleur, 0, y - 0.5, 1],
    [bte(2.5, 0.62, 0.9), N, 0, y + 1.02, 15.6, 0.62],
    [derive([[-20.6, 0], [-14.6, 0], [-18.4, 6.6], [-21.4, 6.6]], 0.4), couleur, 0, y + 1.3, 0]];
  for (const s of [-1, 1]) {
    const mir = (p) => p.map(([x, z]) => [x * s, z]);
    m.push([aile(s > 0 ? mir([[1.4, 6], [17, -4.4], [17, -6.2], [1.4, -1.8]]) : mir([[1.4, -1.8], [17, -6.2], [17, -4.4], [1.4, 6]]), 0.36), "#dfe4e6", 0, y - 1.3, 0, 0, 0, 0]);
    m.push([aile(s > 0 ? mir([[0.4, -16], [6.4, -19.6], [6.4, -21], [0.4, -20]]) : mir([[0.4, -20], [6.4, -21], [6.4, -19.6], [0.4, -16]]), 0.24), "#dfe4e6", 0, y + 1.1, 0], [bte(0.2, 1.5, 1.8), couleur, s * 17, y - 1, -5.3, 0, 0, -s * 0.2]);
    m.push([cyl(1.02, 0.82, 3.8, 20).rotateX(Math.PI / 2), "#e9edef", s * 6.2, y - 2.1, 3.6], [cyl(0.86, 0.86, 0.1, 20).rotateX(Math.PI / 2), N, s * 6.2, y - 2.1, 5.52], [new THREE.TorusGeometry(0.94, 0.12, 8, 24), "#ffffff", s * 6.2, y - 2.1, 5.5], [bte(0.3, 0.9, 2.4), G, s * 6.2, y - 1.4, 3]);
    for (let i = 0; i < 24; i++) if (i !== 11) m.push([bte(0.05, 0.42, 0.3), N, s * 1.985, y + 0.42, 11.6 - i * 0.98]);
    for (const z of [12.4, -10.6]) m.push([bte(0.06, 1.7, 0.95), "#dfe6e8", s * 1.97, y - 0.2, z]);
    if (roues) m.push([cyl(0.62, 0.62, 0.9, 16).rotateZ(Math.PI / 2), N, s * 2.4, 0.62, -0.6], [cyl(0.14, 0.14, 2.6, 8), G, s * 2.4, 1.9, -0.6]);
  }
  if (roues) m.push([cyl(0.45, 0.45, 0.7, 16).rotateZ(Math.PI / 2), N, 0, 0.45, 12.2], [cyl(0.12, 0.12, 2.4, 8), G, 0, 1.6, 12.2]);
  return modele(m);
}

export function terminal(ch) {
  const BLANC = "#fbfaf5", VERRE = "#5d93a8", BLEU = "#0f6a87"; ch.solide(0, 0, 142, 34);
  ch.boite("uni", 140, 1, 32, 0, 0.2, 0, "#e6dfd2"); ch.boite("uni", 138, 9.4, 28, 0, 1, 0, BLANC);
  // les vitres, devant et derrière, avec leurs montants
  for (const s of [-1, 1]) { ch.boite("vitre", 136, 7.4, 0.2, 0, 1.6, s * 14.35, VERRE); ch.boite("enseigne", 135, 6.8, 0.1, 0, 1.9, s * 14.08, "#c9b58c"); for (let i = 0; i <= 34; i++) ch.boite("uni", 0.22, 7.8, 0.5, -68 + i * 4, 1.4, s * 14.45, BLANC); ch.boite("uni", 137, 0.25, 0.55, 0, 5.2, s * 14.45, BLANC); }
  for (const s of [-1, 1]) ch.boite("vitre", 0.2, 6, 24, s * 69.2, 1.6, 0, VERRE);
  // le toit : sept vagues blanches
  const vague = new THREE.Shape(); vague.absellipse(0, 0, 10.4, 5, 0, Math.PI); vague.absellipse(0, 0, 9.7, 4.4, Math.PI, 0, true);
  const voute = new THREE.ExtrudeGeometry(vague, { depth: 40, bevelEnabled: false, curveSegments: 18 }), demi = new THREE.Shape(); demi.absellipse(0, 0, 9.8, 4.5, 0, Math.PI); const fond = new THREE.ShapeGeometry(demi, 18);
  for (let i = 0; i < 7; i++) { const x = -60 + i * 20; ch.forme("uni", voute, BLANC, x, 10.4, -20); for (const s of [-1, 1]) ch.forme("enseigne", fond, "#8fb4c0", x, 10.4, s * 14, 0, s > 0 ? 0 : Math.PI); }
  for (let i = 0; i <= 7; i++) for (const s of [-1, 1]) ch.cylindre("uni", 0.35, 0.5, 10.4, -70 + i * 20, 0.2, s * 18.4, BLANC, 12);
  // l'entrée
  ch.boite("uni", 14, 5, 1.4, 0, 1, 14.8, BLEU); ch.boite("enseigne", 11, 3.6, 0.1, 0, 1.1, 15.56, "#ffe9bf"); for (const x of [-3.6, 0, 3.6]) ch.boite("uni", 0.2, 3.6, 0.2, x, 1.1, 15.6, BLANC); ch.boite("uni", 18, 0.4, 7, 0, 6, 17.6, BLEU);
  ch.boite("uni", 60, 0.5, 1.6, 0, 16.4, 17, BLANC); ch.texte("AÉROPORT GIO CITY", 4, 0.8, 0, 16.9, 17, "#ea4f37", "#fff3dc");
  for (const x of [-62, -50, -38, 38, 50, 62]) ch.pose("palmier", x, 24, { y: 0.3, ry: x }); for (const x of [-24, -14, 14, 24]) ch.pose("banc", x, 21.5, { y: 0.3 });
  // les passerelles vers les avions
  for (const x of [-52, 0, 52]) { ch.boite("uni", 4, 3.2, 20, x + 7, 3.4, -23, "#dfe4e6"); ch.boite("enseigne", 4.1, 0.9, 19, x + 7, 4.8, -23, "#8fb4c0"); ch.boite("uni", 5, 3.8, 5, x + 6, 3.1, -34, BLEU); for (const z of [-20, -33]) ch.cylindre("uni", 0.4, 0.5, 3.4, x + 7, 0.1, z, "#8d979c", 10); }
  ch.cliquables.push({ ici: { id: "aeroport", nom: "L'aéroport", phrase: "Prends un billet et pilote un avion" }, boite: [[-70, 0, -15], [70, 21, 19]], etiquette: [0, 25, 6], porte: [0, 19.5], repere: ch.repere.clone() });
}

export function tour(ch, temps, nuit) {
  ch.solide(0, 0, 13, 13); ch.boite("uni", 12, 5, 12, 0, 0.2, 0, "#fbfaf5"); ch.boite("enseigne", 9, 1.6, 0.1, 0, 2.2, 6.03, "#ffdf9c");
  ch.cylindre("uni", 2.9, 3.7, 25, 0, 5, 0, "#fbfaf5", 24); for (let i = 0; i < 6; i++) ch.boite("enseigne", 0.7, 1.5, 0.2, 0, 8 + i * 3.4, 3.62 - i * 0.11, "#ffdf9c");
  ch.cylindre("uni", 6.2, 3, 2.6, 0, 29.6, 0, "#0f6a87", 24); ch.cylindre("uni", 5, 5, 3.2, 0, 32.2, 0, "#2a3a42", 16); ch.cylindre("vitre", 6.4, 5.5, 3.4, 0, 32.2, 0, "#7cc0d6", 16); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; ch.boite("uni", 0.16, 3.4, 0.16, Math.sin(a) * 6, 32.2, Math.cos(a) * 6, "#ffffff"); }
  ch.cylindre("uni", 7, 6.8, 0.8, 0, 35.6, 0, "#fbfaf5", 24); ch.cylindre("uni", 0.12, 0.2, 7, 0, 36.4, 0, "#8d979c", 8);
  const radar = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 0.35), new THREE.MeshLambertMaterial({ color: "#e8503a" })), feu = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff2a1a" }));
  ch.ajoute(radar, 0, 38.4, 0); ch.ajoute(feu, 0, 43.6, 0); ch.anime.push(() => { radar.rotation.y = temps.value * 1.6; feu.visible = Math.sin(temps.value * 4) > 0; });
}

export function hangar(ch) {
  ch.solide(0, 0, 38, 34); const s = new THREE.Shape(); s.absellipse(0, 0, 18, 12, 0, Math.PI); const t = new THREE.Path(); t.absellipse(0, 0, 17.2, 11.2, 0, Math.PI); s.holes.push(t);
  ch.forme("uni", new THREE.ExtrudeGeometry(s, { depth: 32, bevelEnabled: false, curveSegments: 22 }), "#c9d2d6", 0, 0.2, -16); const plein = new THREE.Shape(); plein.absellipse(0, 0, 17.4, 11.4, 0, Math.PI);
  ch.forme("uni", new THREE.ShapeGeometry(plein, 22), "#aeb9be", 0, 0.2, 15); ch.forme("uni", new THREE.ShapeGeometry(plein, 22), "#aeb9be", 0, 0.2, -15.4, 0, Math.PI);
  for (let i = 0; i < 6; i++) ch.boite("uni", 4.2, 8, 0.3, -11.5 + i * 4.6, 0.2, -15.7 - (i % 2) * 0.25, i % 2 ? "#0f6a87" : "#1a7d9c"); ch.texte("GIO AIR", 2.2, 0.3, 0, 8.7, -15.9, "#ffffff", "#ffffff", Math.PI);
}
