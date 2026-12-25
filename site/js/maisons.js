// L'intérieur des maisons : un salon, une cuisine, deux chambres et une salle de bain.
// Chaque maison de la ville a son numéro, ses couleurs et ses meubles. On peut tout changer (deco.js).
import * as THREE from "three";
import { Chantier, hasard, matiere } from "./kit.js";
import { dehors, scenePiece } from "./interieurs.js";

const L = 15, P = 11, H = 2.9, COUPE = 2.05, E = 0.16;          // largeur, profondeur, hauteur, hauteur des murs dans la vue d'en haut
const SALON = 0, CUISINE = 1, CHAMBRE = 2, BAIN = 3, PETITE = 4, DEHORS = -1;
const PIECES = [["Salon", [-7.5, -0.5, 1.5, 5.5]], ["Cuisine", [1.5, -0.5, 7.5, 5.5]], ["Chambre", [-7.5, -5.5, -2, -0.5]], ["Salle de bain", [-2, -5.5, 1.5, -0.5]], ["Petite chambre", [1.5, -5.5, 7.5, -0.5]]];
export const MURS = ["#fbf4e6", "#f0dcc0", "#cfe0d2", "#cfe0ea", "#f1cfc4", "#f3dd9c", "#d9cfe6", "#8fa9a0", "#33586b"];
export const SOLS = [["Parquet clair", "bois", "#dcb483", 0.42, 4], ["Parquet foncé", "bois", "#8d5a38", 0.42, 4], ["Carrelage", "dalles", "#f4f1ea", 0.3, 3], ["Marbre", "marbre", "#ffffff", 0.16, 5], ["Moquette grise", null, "#b9bcc0", 0.98, 1], ["Moquette rose", null, "#dcaeb2", 0.98, 1]];
const STYLES = [[[0, 0], [1, 2], [3, 0], [2, 2], [5, 4]], [[2, 1], [0, 2], [6, 1], [0, 3], [3, 0]], [[1, 0], [5, 2], [2, 1], [3, 2], [4, 5]], [[3, 1], [0, 3], [4, 0], [2, 3], [2, 0]], [[4, 0], [2, 2], [0, 1], [3, 2], [6, 4]]];
const porte = (c) => ({ c, l: 1.3, bas: 0, haut: 2.15 }), fenetre = (c, l = 1.6, bas = 0.95) => ({ c, l, bas, haut: 2.2, vitre: true });

// les meubles du début : [code, x, z, tour (en huitièmes), couleur ou rien]
const DEPART = [
  ["tapis", -4.7, 2.5, 2, 0], ["meubletele", -7.2, 2.5, 2], ["tele", -7.2, 2.5, 2], ["basse", -4.95, 2.5, 2], ["canape", -3, 2.5, 6, 0], ["fauteuil", -5.2, 4.55, 4, 1], ["biblio", -2.3, -0.23, 0], ["lampadaire", -6.95, 4.95, 0], ["plante", 1.02, 5.02, 0], ["tableau", -6.35, -0.39, 0], ["fleurs", -4.95, 2.6, 0], ["bougies", -4.95, 2.2, 2],
  ["frigo", 7.04, 0, 6], ["cuisiniere", 7.08, 0.82, 6], ["evier", 7.08, 1.98, 6], ["plan", 7.08, 3.42, 6], ["cafe", 7.1, 3.25, 6], ["table", 4.1, 2.6, 0], ["chaise", 3.7, 1.95, 0], ["chaise", 4.5, 1.95, 0], ["chaise", 3.7, 3.25, 4], ["chaise", 4.5, 3.25, 4], ["fruits", 4.1, 2.6, 0], ["horloge", 1.61, 0.3, 2], ["cactus", 7.1, 5.05, 0],
  ["rond", -4.75, -2.6, 0], ["lit", -4.75, -4.35, 0, 1], ["chevet", -5.95, -5.2, 0], ["chevet", -3.55, -5.2, 0], ["lampe", -5.95, -5.2, 0], ["lampe", -3.55, -5.2, 0], ["armoire", -2.4, -2.5, 6], ["commode", -7.2, -1.5, 2], ["miroir", -7.38, -1.5, 2], ["fleurs", -7.2, -1.2, 2, 7],
  ["baignoire", -1.05, -5, 0], ["wc", 0.85, -5.05, 0], ["lavabo", 1.15, -2.9, 6], ["miroir", 1.38, -2.9, 6], ["lavelinge", -1.6, -2.4, 2], ["plante", 1.1, -1, 0, 3],
  ["rond", 4.6, -2.7, 0, 5], ["litsimple", 6.85, -4.3, 0], ["bureau", 2.95, -5.08, 0], ["ordi", 2.8, -5.08, 0], ["lampe", 3.42, -5.1, 0, 5], ["chaisebureau", 2.8, -4.4, 4], ["coffre", 7.15, -1.9, 6], ["ours", 7.15, -1.9, 6], ["biblio", 1.8, -2.4, 2, 9], ["ballon", 5.2, -1.4, 0], ["affiche", 7.4, -3, 6],
];

export function maison(o, numero) {
  const r = hasard(numero * 37 + 5), villa = numero === 1, scene = scenePiece(o, "#cfe6ee", { force: 1.6, doux: 2.5, haut: [-5, 15, 7], large: 13 });
  const style = STYLES[(numero - 1) % STYLES.length], peinture = PIECES.map(() => matiere({ env: 0.45, vertexColors: false }));
  const dedans = { ...o.dedans }; peinture.forEach((m, i) => { dedans["mur" + i] = m; });
  const bas = new Chantier(dedans), haut = new Chantier(dedans), autour = new Chantier(dedans), solides = [];

  // une boîte coupée en deux : le bas reste toujours, le haut disparaît dans la vue d'en haut
  const bloc = (mat, w, h, d, x, y, z, c) => { const y1 = y + h; if (y < COUPE) bas.boite(mat, w, Math.min(y1, COUPE) - y, d, x, y, z, c); if (y1 > COUPE) { const b = Math.max(y, COUPE); haut.boite(mat, w, y1 - b, d, x, b, z, c); } };
  // un mur de a à b, posé sur la ligne « fixe » ; plus = la pièce du côté +, moins = la pièce du côté -
  const mur = (vertical, fixe, a, b, trous, plus, moins) => {
    const pan = (u0, u1, y0, y1) => {
      if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return; const w = u1 - u0, c = (u0 + u1) / 2, h = y1 - y0, pose = (mat, e, k, coul) => (vertical ? bloc(mat, e, h, w, fixe + k, y0, c, coul) : bloc(mat, w, h, e, c, y0, fixe + k, coul));
      pose("uni", E, 0, "#fbf7ee"); if (plus >= 0) pose("mur" + plus, 0.012, E / 2, "#ffffff"); else pose("uni", 0.03, E / 2, villa ? "#fffaf0" : "#efdcb8"); if (moins >= 0) pose("mur" + moins, 0.012, -E / 2, "#ffffff"); else pose("uni", 0.03, -E / 2, villa ? "#fffaf0" : "#efdcb8");
      if (y0 === 0) { const plinthe = (k) => (vertical ? bas.boite("uni", 0.02, 0.09, w, fixe + k, 0, c, "#ffffff") : bas.boite("uni", w, 0.09, 0.02, c, 0, fixe + k, "#ffffff")); if (plus >= 0) plinthe(E / 2 + 0.012); if (moins >= 0) plinthe(-E / 2 - 0.012); }
    };
    let u = a; const plein = (v0, v1) => { if (v1 - v0 > 0.01) solides.push(vertical ? [fixe - E / 2, v0, fixe + E / 2, v1] : [v0, fixe - E / 2, v1, fixe + E / 2]); };
    for (const t of [...trous].sort((x, y) => x.c - y.c)) {
      const t0 = t.c - t.l / 2, t1 = t.c + t.l / 2; pan(u, t0, 0, H); pan(t0, t1, 0, t.bas); pan(t0, t1, t.haut, H); plein(u, t0); if (t.bas > 0) plein(t0, t1); u = t1;
      const cadre = (w, h, v, y, e = E + 0.06, coul = "#ffffff") => (vertical ? bloc("uni", e, h, w, fixe, y, v, coul) : bloc("uni", w, h, e, v, y, fixe, coul));
      for (const s of [-1, 1]) cadre(0.06, t.haut - t.bas, t.c + s * (t.l / 2 - 0.03), t.bas); cadre(t.l, 0.06, t.c, t.haut - 0.03);
      if (t.vitre) { cadre(t.l + 0.1, 0.05, t.c, t.bas - 0.02, E + 0.16); cadre(0.04, t.haut - t.bas, t.c, t.bas, 0.05); if (vertical) bloc("verre", 0.02, t.haut - t.bas, t.l, fixe, t.bas, t.c, "#cfeaf2"); else bloc("verre", t.l, t.haut - t.bas, 0.02, t.c, t.bas, fixe, "#cfeaf2"); }
    }
    pan(u, b, 0, H); plein(u, b);
  };
  const X = L / 2, Z = P / 2;
  mur(false, Z, -X - E / 2, 1.5, [fenetre(-5.6, 2), { ...porte(-2.6), ferme: true }, fenetre(-0.3, 1.4)], DEHORS, SALON); mur(false, Z, 1.5, X + E / 2, [fenetre(4.5, 2.4)], DEHORS, CUISINE);
  mur(false, -Z, -X - E / 2, -2, [fenetre(-4.75, 1.6, 1.25)], CHAMBRE, DEHORS); mur(false, -Z, -2, 1.5, [fenetre(-0.2, 0.8, 1.35)], BAIN, DEHORS); mur(false, -Z, 1.5, X + E / 2, [fenetre(4.9, 1.6)], PETITE, DEHORS);
  mur(true, -X, -Z, -0.5, [fenetre(-3.4)], CHAMBRE, DEHORS); mur(true, -X, -0.5, Z, [], SALON, DEHORS); mur(true, X, -Z, -0.5, [], DEHORS, PETITE); mur(true, X, -0.5, Z, [fenetre(1.98, 1.4, 1.15)], DEHORS, CUISINE);
  mur(false, -0.5, -X, -2, [porte(-4.6)], SALON, CHAMBRE); mur(false, -0.5, -2, 1.5, [porte(0)], SALON, BAIN); mur(false, -0.5, 1.5, X, [porte(3.6)], CUISINE, PETITE);
  mur(true, 1.5, -0.5, Z, [{ c: 2.6, l: 3, bas: 0, haut: 2.3 }], CUISINE, SALON); mur(true, -2, -Z, -0.5, [], BAIN, CHAMBRE); mur(true, 1.5, -Z, -0.5, [], PETITE, BAIN);
  // la porte d'entrée, fermée ; le plafond et ses lampes
  bloc("chene", 1.18, 2.1, 0.07, -2.6, 0, Z, ["#0f6a87", "#a2452f", "#3f6f52", "#8a5a3c"][numero % 4]); for (const s of [-1, 1]) bas.forme("laque", new THREE.SphereGeometry(0.035, 12, 8), "#e3b75a", -2.15, 1.02, Z + s * 0.08); solides.push([-3.25, Z - E / 2, -1.95, Z + E / 2]);
  haut.boite("uni", L + 0.3, 0.12, P + 0.3, 0, H, 0, "#fffdf8"); for (const [, [x0, z0, x1, z1]] of PIECES) { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; haut.cylindre("uni", 0.012, 0.012, 0.3, x, H - 0.3, z, "#d9a944", 6); haut.cylindre("enseigne", 0.1, 0.24, 0.16, x, H - 0.45, z, "#fff0c8", 24); }

  // les sols : une matière par pièce
  const sols = PIECES.map(([, [x0, z0, x1, z1]]) => { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), m = new THREE.Mesh(g); m.position.set((x0 + x1) / 2, 0.001, (z0 + z1) / 2); m.receiveShadow = true; m.userData.uv = g.attributes.uv.array.slice(); m.userData.taille = [w, d]; scene.add(m); return m; });
  const pieces = PIECES.map(([nom, rect], i) => ({ nom, rect, mur: 0, sol: 0,
    peindre(k) { this.mur = k; peinture[i].color.set(MURS[k]); },
    poserSol(k) { this.sol = k; const [, mat, coul, brut, metres] = SOLS[k], m = sols[i], u = m.geometry.attributes.uv, [w, d] = m.userData.taille; for (let n = 0; n < u.count; n++) u.setXY(n, m.userData.uv[n * 2] * w / metres, m.userData.uv[n * 2 + 1] * d / metres); u.needsUpdate = true; m.material.dispose?.(); m.material = matiere({ env: 0.45, vertexColors: false, color: coul, brut, map: mat ? o.dedans[mat].map : null }); } }));
  const styler = () => pieces.forEach((p, i) => { p.peindre(style[i][0]); p.poserSol(style[i][1]); }); styler();

  // dehors : le jardin, et la mer ou les voisins
  autour.boite("uni", villa ? 60 : 90, 0.4, villa ? 40 : 70, 0, -0.45, villa ? -6 : 0, "#8fbf6a"); autour.boite("dalles", 2, 0.1, 9, -2.6, -0.06, Z + 4.6, "#e6d8bb"); autour.boite("dalles", 7, 0.1, 3.4, 4.2, -0.06, Z + 2, "#e6d8bb");
  if (villa) { dehors(o, scene, autour, -2.5, [[-60, 170, 2.6], [70, 230, 3.4], [10, 120, 2]]); autour.boite("uni", 80, 0.5, 14, 0, -0.75, 21, "#f1e2bd"); for (let i = 0; i < 9; i++) if (i !== 4) autour.pose(i % 2 ? "parasolPlage" : "palmier", -24 + i * 6, 19 + (i % 3) * 2, { y: -0.3, ry: i, taille: i % 2 ? 0.9 : 0.8, teinte: i % 2 ? ["#e0785c", "#fff3dc", "#0f6a87"][i % 3] : "#ffffff" }); }
  else { scene.add(o.ciel.clone()); autour.boite("uni", 90, 0.1, 7, 0, -0.08, 21, "#5d666e"); for (let i = -9; i < 9; i++) autour.boite("uni", 2.2, 0.02, 0.18, i * 5, 0.03, 21, "#f3efe4"); [[-26, 34], [-8, 34], [10, 34], [28, 34], [-30, -26], [-10, -26], [12, -26], [30, -26]].forEach(([x, z], i) => autour.immeuble(x, z, 17, 12, 2 + i % 3, { couleur: r.choix(["#f6e3bd", "#f2c9a0", "#cfe0d8", "#f1d38e", "#d8e4ea"]), ry: z > 0 ? Math.PI : 0, store: r.choix(["#d5553f", "#1f7f95", "#e2a531"]), decale: i })); }
  for (const [x, z] of [[-12, -9], [12.5, -8.5], [-12.5, 3], [13, 6], [-11, 11], [11, 12]]) autour.pose("arbre", x + r() * 1.5, z + r(), { y: -0.05, taille: 0.75 + r() * 0.25, ry: r() * 6 });
  for (let i = 0; i < 22; i++) { const x = -10.4 + i * 0.99; autour.pose("buisson", x, -Z - 3.6, { y: -0.05, taille: 0.7, ry: i }); if (Math.abs(x + 2.6) > 1.5 && (x < 0.4 || x > 8)) autour.pose("fleurs", x, Z + 0.5, { y: -0.05, taille: 0.3, ry: i, teinte: ["#f0705a", "#f7c548", "#ffffff"][i % 3] }); }

  bas.finir(scene).traverse((m) => { m.castShadow = false; }); const toit = haut.finir(scene); toit.traverse((m) => { m.castShadow = false; }); autour.finir(scene).traverse((m) => { m.castShadow = false; });
  const decale = (c) => (c < 8 ? (c + numero - 1) % 8 : c);
  return { id: "maison-" + numero, nom: villa ? "Ma maison" : `Maison n° ${numero}`, scene, solides, toit, pieces, styler, zones: [[-X, -Z, X, Z]], depart: [0.4, 4.5, 0.95], centre: [0, 0], points: [{ x: -2.6, z: 5.1, r: 1.3, texte: "🚪 Sortir de la maison", sort: true }],
    meubles: DEPART.map(([c, x, z, q, k]) => [c, x, z, q, k === undefined ? null : decale(k)]), avance: () => { for (const f of autour.anime) f(); } };
}
