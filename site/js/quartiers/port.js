// Le port : un bassin ouvert sur la mer, des voiliers, un grand bateau et un phare.
import * as THREE from "three";
import { coque, hasard, nuit } from "../kit.js";
import { BORD, jardin, pate, RUE, rues, vie } from "../urbanisme.js";
import { boucle } from "../circulation.js";
import { pizzeria } from "../batiments/pizzeria.js";

const VOILES = ["#ffffff", "#ffffff", "#1f7f95", "#e8503a", "#f4b942", "#2f4858"];

export const port = {
  id: "port", nom: "Le port", case: [1, 0],
  eau: [[78, -146, 340, 146]],                          // le bassin, creusé jusqu'à la mer
  vues: [{ nom: "Le port", oeil: [262, 62, 96], cible: [84, 0, -34] }, { nom: "Pizza Gio", oeil: [-22, 20, 46], cible: [0, 4, 84] }],
  construire(ch, ville) {
    const G = [[-RUE, -BORD, BORD], [RUE, -BORD, BORD]];
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz), G, [[-RUE, -BORD, 66], [RUE, -BORD, 66]]);
    pate(ch, -131, -131, 130, 130, 3, 5, 51); pate(ch, -131, 0, 130, 108, 3, 5, 53); pate(ch, -131, 131, 130, 130, 2, 4, 55);
    pate(ch, 0, -131, 108, 130, 3, 4, 57); pate(ch, 0, 0, 108, 108, 3, 4, 59); jardin(ch, 0, 131, 108, [-18, -65, 18, -22]); ch.dans(0, 88, Math.PI, () => pizzeria(ch, ville.temps));

    // les quais
    const quai = (x, z, w, d) => { ch.boite("dalles", w, 5, d, x, -4.8, z, "#dccfb6"); };
    quai(73, 0, 14, 320); quai(143, -154, 154, 16); quai(163, 154, 194, 16);
    for (const [x, z, w, d] of [[80.2, 0, 0.8, 292], [143, -146.3, 126, 0.8], [163, 146.3, 166, 0.8]]) ch.boite("uni", w, 0.35, d, x, 0.1, z, "#fff6e4");
    for (let i = 0; i < 24; i++) { ch.pose("bollard", 78.6, -138 + i * 12); if (i < 10) { ch.pose("bollard", 92 + i * 12, -148.4); ch.pose("bollard", 92 + i * 12, 148.4); } }
    for (let i = 0; i < 11; i++) { ch.pose("lampadaire", 76, -130 + i * 26); ch.pose("palmier", 70, -117 + i * 26, { ry: i }); ch.pose("banc", 74.5, -112 + i * 22, { ry: Math.PI / 2 }); }
    for (let i = 0; i < 6; i++) { ch.pose("lampadaire", 95 + i * 22, -157); ch.pose("lampadaire", 95 + i * 22, 157); }
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) ch.pose(i % 3 ? "arbre" : "cypres", 92 + i * 13, s * (174 + (i % 2) * 9), { y: -0.1, ry: i, taille: 1.2 });
    ch.dans(74.5, 0, Math.PI / 2, () => { ch.boite("uni", 38, 0.8, 3, 0, 0.2, 0, "#1f8aa5"); ch.texte("LE PORT", 5, 1.1, 0, 1, 0, "#ea4f37", "#fff3dc"); }); ch.solide(74.5, 0, 4, 39);

    // les pontons et les bateaux amarrés
    const r = hasard(64);
    for (const z of [-88, -52, -16, 20, 56, 92, 128]) {
      ch.boite("uni", 66, 0.4, 3, 112, -0.8, z, "#b98a55"); ch.solide(112, z, 68, 3, ch.ponts);
      for (let x = 84; x < 145; x += 12) ch.cylindre("uni", 0.25, 0.25, 6, x, -5, z + 1.6, "#6d5137", 6);
      for (let i = 0; i < 10; i++) for (const s of [-1, 1]) if (r() < 0.82) ch.pose(r() < 0.62 ? "voilier" : "barque", 88 + i * 6, z + s * 6.6, { y: -1.45, ry: s > 0 ? Math.PI : 0, taille: r.entre(0.85, 1.12), teinte: r.choix(VOILES) });
    }
    paquebot(ch, 150, -131); phare(ch, 254, 154, ville.temps);

    const v = ville.circulation, [ox, oz] = ville.origine(this);
    vie(ville, this, { pates: [[-131, -131, 130, 130], [-131, 0, 130, 108], [-131, 131, 130, 130], [0, -131, 108, 130], [0, 0, 108, 108], [0, 131, 108, 130]], gens: 12 });
    v.passants(boucle(ox + 72.5, oz, 3.6, 135, 3.5), 40);
    // les bateaux qui naviguent au large
    v.bateaux(boucle(ox + 560, oz, 130, 330, 120), 5, 5); v.bateaux(boucle(ox + 470, oz + 40, 60, 120, 58, -1), 3, 4);
  },
};

function paquebot(ch, x, z) {
  ch.dans(x, z, Math.PI / 2, () => {
    ch.forme("uni", coque(17, 92, 9), "#1d3b6b", 0, -2.4, 0); ch.forme("uni", coque(17.4, 92.6, 1.2), "#ffffff", 0, 6.2, 0);
    ch.boite("uni", 15, 1, 62, 0, 7, -10, "#ffffff");
    for (const [w, l, y, dz] of [[14, 58, 8, -10], [12.5, 48, 11.3, -11], [11, 34, 14.6, -9]]) ch.dans(0, dz, 0, () => { ch.murs("facade", w, 3.3, l, y, "#ffffff", 13.2, 13.2); ch.boite("uni", w + 1.2, 0.4, l + 1.2, 0, y + 3.1, 0, "#ffffff"); });
    ch.boite("uni", 12, 2.4, 6, 0, 18.2, 4, "#ffffff"); ch.boite("uni", 12.2, 1.2, 0.3, 0, 19, 7, "#24465a");
    for (const k of [-8, -18]) { ch.cylindre("uni", 2.1, 2.5, 6, 0, 18, k, "#e8503a", 18); ch.cylindre("uni", 2.15, 2.15, 1.4, 0, 23, k, "#1d2b3a", 18); }
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) ch.boite("uni", 1.4, 1.3, 5, s * 7.6, 9, -32 + i * 8, "#f08a3c"); ch.texte("GIO MARITIME", 2, 0.2, s * 7.9, 3, -8, "#ffffff", "#ffffff", s * Math.PI / 2); }
  });
}

function phare(ch, x, z, temps) {
  ch.solide(x, z, 12, 12); ch.cylindre("dalles", 8, 9, 5.6, x, -4.8, z, "#dccfb6", 24);
  for (let i = 0; i < 6; i++) ch.cylindre("uni", 3.6 - (i + 1) * 0.24, 3.6 - i * 0.24, 4.4, x, 0.8 + i * 4.4, z, i % 2 ? "#ffffff" : "#e8503a", 20);
  ch.cylindre("uni", 3.4, 3.2, 0.6, x, 27.2, z, "#24343d", 20); ch.cylindre("enseigne", 1.5, 1.5, 3, x, 27.8, z, "#ffe9a8", 14); ch.forme("uni", new THREE.ConeGeometry(2.4, 2.2, 14), "#e8503a", x, 31.9, z);
  // le faisceau, la nuit
  const g = new THREE.ConeGeometry(9, 120, 16, 1, true); g.rotateZ(Math.PI / 2); g.translate(60, 0, 0);
  const m = new THREE.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const f = new THREE.Mesh(g, m); ch.ajoute(f, x, 29.3, z); f.renderOrder = 4;
  ch.anime.push(() => { f.visible = nuit.value > 0.05; m.opacity = nuit.value * 0.1; f.rotation.y = temps.value * 0.55; });
}
