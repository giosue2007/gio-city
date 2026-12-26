// L'aéroport, au nord-ouest : une piste de 620 mètres qui avance sur la mer, un terminal et des avions.
import * as THREE from "three";
import { nuit } from "../kit.js";
import { BORD, jardin, pate, RUE, rues, vie } from "../urbanisme.js";
import { avionLigne, hangar, terminal, tour } from "../batiments/aeroport.js";

export const PISTE = [-430, -145, 190, -105];             // x, z, x, z dans le quartier

export const aeroport = {
  id: "aeroport", nom: "L'aéroport", case: [-1, -1], terre: [[-200, -200, 200, 200], [-440, -172, 60, -78]],
  vues: [{ nom: "L'aéroport", oeil: [120, 62, 150], cible: [-10, 4, -20] }],
  construire(ch, ville) {
    rues(ch, (dx, dz) => ville.voisin(this, dx, dz), [[-RUE, RUE - 6, BORD], [RUE, RUE - 6, BORD]], [[RUE, -RUE - 6, RUE + 6]]);
    jardin(ch, -131, 131); pate(ch, 131, 131, 130, 130, 2, 4, 71);
    // le parking, entre les deux rues
    ch.ilot(0, 131, 108, 130, { herbe: false, sol: "#6b747b" }); const teintes = ["#a8231c", "#e9eaea", "#1b2b45", "#8d959c", "#c9ccce", "#5b6b5a"];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { const x = -45 + i * 7.5, z = 86 + r * 29; ch.plat("uni", 0.18, 5.4, x - 3.75, 0.34, z, "#ffffff"); if ((i * 7 + r * 5) % 10 < 7 && Math.abs(x) > 4) { ch.pose("auto", x, z, { y: 0.32, ry: r % 2 ? 0 : Math.PI, teinte: teintes[(i * 5 + r) % 6] }); ch.solide(x, z, 2.2, 4.8); } }
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) ch.pose("arbre", s * 50.5, 76 + i * 22, { y: 0.3, ry: i, taille: 0.8 });

    // le tarmac et la piste
    const plat = (x0, z0, x1, z1, y, c) => ch.plat("uni", x1 - x0, z1 - z0, (x0 + x1) / 2, y, (z0 + z1) / 2, c);
    plat(-196, 10, 196, 53, 0.02, "#d8cfbd"); plat(-150, -76, 150, 12, 0.04, "#8e969a"); const [x0, z0, x1, z1] = PISTE; plat(x0, z0, x1, z1, 0.05, "#565d62"); plat(-120, -106, -98, -75, 0.045, "#6d757a"); plat(98, -106, 120, -75, 0.045, "#6d757a");
    for (let x = x0 + 50; x < x1 - 40; x += 24) plat(x, -125.5, x + 13, -124.5, 0.09, "#ffffff"); for (const z of [z0 + 1.6, z1 - 2.2]) plat(x0 + 4, z, x1 - 4, z + 0.6, 0.09, "#ffffff");
    for (const b of [x0 + 8, x1 - 24]) for (let i = 0; i < 10; i++) plat(b, z0 + 4.5 + i * 3.3, b + 16, z0 + 6.3 + i * 3.3, 0.09, "#ffffff");
    for (const x of [-52, 0, 52]) { plat(x - 0.2, -72, x + 0.2, -20, 0.08, "#f4c53a"); plat(x - 9, -31.2, x + 9, -30.8, 0.08, "#f4c53a"); } plat(-109.3, -106, -108.7, -48, 0.08, "#f4c53a"); plat(108.7, -106, 109.3, -48, 0.08, "#f4c53a"); plat(-109, -48.3, 109, -47.7, 0.08, "#f4c53a");
    const lampe = new THREE.SphereGeometry(0.24, 8, 6); for (let x = x0; x <= x1; x += 20) for (const z of [z0 - 1, z1 + 1]) ch.forme("enseigne", lampe, x < x0 + 60 || x > x1 - 60 ? "#ff6a4a" : "#fff0b8", x, 0.25, z);

    ch.dans(0, 30, 0, () => terminal(ch)); ch.dans(104, 26, 0, () => tour(ch, ville.temps, nuit)); ch.dans(-116, 20, 0, () => hangar(ch));
    [["#e8503a", -52], ["#0f6a87", 0], ["#e2a531", 52]].forEach(([c, x], i) => { ch.forme("laque", avionLigne(c), "#ffffff", x, 0.05, -38); ch.solide(x, -38, 5, 40); ch.solide(x, -38, 34, 10); for (let k = 0; k < 3; k++) { ch.boite("uni", 2, 0.5, 3, x - 12, 0.35, -26 + k * 3.4, "#7d878d"); for (let j = 0; j < 4; j++) ch.boite("uni", 0.8, 0.55, 0.9, x - 12.4 + (j % 2) * 0.85, 0.85, -26.8 + k * 3.4 + (j >> 1) * 1.1, ["#a8231c", "#1b2b45", "#c99a3c", "#3f6b4d"][(j + k + i) % 4]); } ch.boite("uni", 1.6, 1.1, 2.2, x - 12, 0.3, -30, "#f4c53a"); });
    // la manche à air
    ch.cylindre("uni", 0.1, 0.14, 8, -140, 0, -88, "#ffffff", 8); for (let i = 0; i < 4; i++) ch.forme("uni", new THREE.CylinderGeometry(0.75 - i * 0.12, 0.63 - i * 0.12, 1.2, 14).rotateZ(Math.PI / 2 + 0.12), i % 2 ? "#ffffff" : "#e8503a", -139.2 + i * 1.18, 7.6 - i * 0.14, -88);

    // un avion de ligne fait de grands tours au-dessus de la ville
    const vol = new THREE.Mesh(avionLigne("#e8503a", { roues: false }), ch.matieres.laque), [ox, oz] = ville.origine(this); vol.scale.setScalar(1.25); vol.frustumCulled = false; ch.ajoute(vol, 0, 0, 0); vol.matrixAutoUpdate = true;
    ch.anime.push(() => { const t = ville.temps.value * 0.045 + 2; vol.position.set(150 + Math.cos(t) * 900, 265 + Math.sin(t * 2) * 25, 60 + Math.sin(t) * 760); vol.rotation.set(0, Math.atan2(-Math.sin(t) * 900, Math.cos(t) * 760), 0.3, "YXZ"); });
    vie(ville, this, { autos: false, pates: [[-131, 131, 130, 130], [131, 131, 130, 130], [0, 131, 108, 130]], gens: 12 });
  },
};
