// L'intérieur de Gio Ciné (le hall, la salle), de Gio Market et de Gio Shop.
import * as THREE from "three";
import { CABRIOLET, Chantier, hasard, modele, neige, pluie } from "./kit.js";
import { cadreAffiche, chariot, FILMS, mannequin } from "./batiments/loisirs.js";
import { baie, canape, dehors, finir, PEAUX, personne, scenePiece, sol } from "./interieurs.js";

const NOIR = "#1a1c20", OR = "#f0bd55", ROUGE = "#8e1b22";
const deux = (o) => [new Chantier(o.dedans), new Chantier(o.dedans)];
// une rue simple derrière les vitres
function rue(m, d, w) { m.boite("uni", 160, 0.2, 60, 0, -0.35, d + 30, "#cfc6b6"); m.boite("uni", 160, 0.05, 9, 0, -0.12, d + 26, "#565d63"); for (let i = 0; i < 9; i++) { m.pose("arbre", -w + i * 9, d + 14 + (i % 2) * 24, { y: -0.2, ry: i }); if (i % 2) m.pose("auto", -w + i * 9, d + 28, { y: -0.1, ry: Math.PI / 2, teinte: ["#a8231c", "#e9eaea", "#1b2b45", "#8d959c"][(i >> 1) % 4] }); } }
const spots = (m, w, d, h, nx, nz) => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) m.cylindre("enseigne", 0.16, 0.16, 0.04, -w / 2 + (i + 0.5) * w / nx, h - 0.05, -d / 2 + (j + 0.5) * d / nz, "#fff3d8", 12); };

// ------------------------------------------------------------------ Gio Ciné : le hall
export function cineHall(o) {
  const scene = scenePiece(o, "#cfeaf2", { force: 2, doux: 2.1, large: 18 }), [m, c] = deux(o), W = 26, D = 18, H = 6;
  sol(m, "marbre", W, D, 0, 0, "#8f7d78", 5); m.boite("uni", W, 0.3, D, 0, H, 0, "#2a1216"); spots(m, W, D, H, 8, 5);
  m.boite("uni", W, H, 0.4, 0, 0, -D / 2 - 0.2, ROUGE); for (const s of [-1, 1]) m.boite("uni", 0.4, H, D, s * (W / 2 + 0.2), 0, 0, "#6f141b"); m.dans(0, D / 2, 0, () => baie(m, W, H, 8, OR)); rue(m, D / 2, 36); scene.add(o.ciel.clone());
  for (const z of [-D / 2 + 0.05]) for (let i = 0; i < 9; i++) m.boite("enseigne", 0.08, H - 1, 0.06, -12 + i * 3, 0.5, z, i % 2 ? "#ff8a4d" : "#ffc77a");
  m.boite("uni", W, 0.03, 4, 0, 0.01, 0, "#7a1820"); m.texte("GIO CINÉ", 1.1, 0.2, -5.5, 4.4, -D / 2 + 0.4, "#ffe2a0", OR);
  // la porte de la salle
  m.dans(8, -D / 2, 0, () => { m.boite("uni", 5, 4, 0.5, 0, 0, 0.1, NOIR); for (const s of [-1, 1]) { m.boite("uni", 2, 3.3, 0.2, s * 1.05, 0, 0.35, "#4a0d12"); m.cylindre("uni", 0.04, 0.04, 0.9, s * 0.25, 1.1, 0.52, OR, 8); } m.boite("enseigne", 3, 0.5, 0.1, 0, 3.4, 0.42, "#ffefcf"); m.texte("SALLE 1", 0.34, 0.03, 0, 3.5, 0.5, NOIR, NOIR); });
  // le comptoir : pop-corn, boissons
  c.solide(-5.5, -6.4, 11.4, 4.4); c.boite("bois", 11, 1.05, 0.9, -5.5, 0, -4.8, "#5b2c22"); c.boite("marbre", 11.3, 0.08, 1.1, -5.5, 1.05, -4.8, "#ffffff"); c.boite("enseigne", 10.8, 0.06, 0.04, -5.5, 0.15, -4.33, "#ffb867");
  c.dans(-8.6, -4.9, 0, () => { c.boite("uni", 1.3, 0.3, 0.8, 0, 1.13, 0, "#b3202a"); c.boite("verre", 1.2, 0.9, 0.72, 0, 1.43, 0, "#ffffff"); c.boite("uni", 1.3, 0.28, 0.8, 0, 2.33, 0, "#b3202a"); const r = hasard(3), g = new THREE.IcosahedronGeometry(0.055, 0); for (let i = 0; i < 240; i++) c.forme("enseigne", g, r() < 0.5 ? "#fff0bf" : "#f7d978", r.entre(-0.52, 0.52), 1.48 + r() * 0.42, r.entre(-0.3, 0.3), r() * 6, r() * 6); });
  for (let i = 0; i < 6; i++) { c.cylindre("uni", 0.13, 0.09, 0.26, -6.8 + i * 0.34, 1.13, -4.7, i % 2 ? "#ffffff" : "#c9242f", 14); } for (let i = 0; i < 4; i++) { c.boite("uni", 0.42, 0.6, 0.36, -3.6 + i * 0.6, 1.13, -5, ["#c9242f", "#e98a2b", "#3f9a5b", "#2f6fb0"][i]); c.cylindre("uni", 0.02, 0.02, 0.12, -3.6 + i * 0.6, 1.32, -4.78, "#dfe6ea", 6); }
  FILMS.forEach((f, i) => { m.boite("enseigne", 2.6, 0.9, 0.08, -9 + i * 3.4, 2.9, -D / 2 + 0.45, ["#ffd9a0", "#ffc2b0", "#bfe6ee"][i]); m.texte(["POP-CORN", "BOISSONS", "GLACES"][i], 0.3, 0.03, -9 + i * 3.4, 3.2, -D / 2 + 0.52, NOIR, NOIR); });
  personne(c, -7.4, -6.1, 0, { haut: ROUGE, peau: PEAUX[2], cheveux: "#17110e" }); personne(c, -3.4, -6.1, 0, { haut: ROUGE, peau: PEAUX[0] }); personne(c, -6.4, -3.7, Math.PI, { haut: "#3f6b4d", bas: "#39506e", cheveux: "#7a4a22" }); c.solide(-6.4, -3.7, 0.6, 0.6);
  FILMS.forEach((f, i) => { cadreAffiche(m, W / 2 - 0.1, 1.1, -5 + i * 5, 2.3, f, -Math.PI / 2); cadreAffiche(m, -W / 2 + 0.1, 1.1, -2 + i * 4, 2, f, Math.PI / 2); });
  canape(c, 7.5, 5.6, Math.PI, ROUGE, 3); canape(c, -8, 5.6, Math.PI, ROUGE, 3); for (const x of [-12, 12]) { c.cylindre("uni", 0.5, 0.4, 0.8, x, 0, 7.9, NOIR, 16); c.pose("palmier", x, 7.9, { y: 0.5, taille: 0.33, ry: x }); c.solide(x, 7.9, 0.9, 0.9); }
  for (const x of [5.2, 10.8]) for (const z of [-7, -5]) { c.cylindre("uni", 0.03, 0.03, 0.95, x, 0, z, OR, 8); c.cylindre("uni", 0.18, 0.2, 0.04, x, 0, z, OR, 14); }
  return { id: "cine", site: "cine", nom: "Gio Ciné, le hall", ...finir(scene, m, c), depart: [2.5, 7.6, 0.12], zones: [[-W / 2, -D / 2, W / 2, D / 2]], points: [{ x: 8, z: -8, r: 5, texte: "🎬 Entrer dans la salle", va: "salle" }, { x: -7, z: -3.6, r: 3.2, texte: "🍿 Prendre du pop-corn", fait: () => o.annoncer("🍿 Un grand pop-corn, offert !") }] };
}

// ------------------------------------------------------------------ la salle : les films sont tournés en direct dans la ville
export function cineSalle(o) {
  const scene = scenePiece(o, "#08080a", { force: 0.25, doux: 0.5, large: 16 }), [m, c] = deux(o), W = 24, D = 26, H = 10;
  sol(m, "uni", W, D, 0, 0, "#33181b"); m.boite("uni", W, 0.3, D, 0, H, 0, "#141214"); for (const s of [-1, 1]) { m.boite("uni", 0.4, H, D, s * (W / 2 + 0.2), 0, 0, "#3a1115"); m.boite("uni", W, H, 0.4, 0, 0, s * (D / 2 + 0.2), s < 0 ? "#101012" : "#3a1115"); for (let i = 0; i < 6; i++) { m.boite("uni", 0.25, H - 1, 2.2, s * (W / 2 - 0.05), 0.4, -8 + i * 4, "#4c161b"); m.boite("enseigne", 0.12, 0.5, 0.25, s * (W / 2 - 0.25), 3, -6 + i * 4, "#c9793a"); } }
  const image = new THREE.WebGLRenderTarget(1024, 440, { type: THREE.HalfFloatType, samples: 2 }), toileBlanche = new THREE.MeshBasicMaterial({ map: image.texture });
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(18.6, 8), toileBlanche); ecran.position.set(0, 5.2, -D / 2 + 0.3); scene.add(ecran); m.boite("uni", 19.6, 0.5, 0.3, 0, 0.7, -D / 2 + 0.2, "#050506"); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) m.cylindre("uni", 0.16, 0.2, H - 0.4, s * (9.7 + i * 0.3), 0.2, -D / 2 + 0.45, "#7a1820", 8);
  const reflet = new THREE.PointLight("#9fc4e0", 60, 30, 1.7); reflet.position.set(0, 5, -D / 2 + 3); scene.add(reflet);
  // les fauteuils, en gradins
  const fauteuil = modele([[new THREE.BoxGeometry(0.62, 0.16, 0.56), "#9a1f2a", 0, 0.46, 0], [new THREE.BoxGeometry(0.62, 0.82, 0.15), "#a82430", 0, 0.9, 0.32, 0.12], ...[-1, 1].map((s) => [new THREE.BoxGeometry(0.1, 0.5, 0.6), "#1c1c20", s * 0.37, 0.4, 0.04])]);
  const R = 9, N = 16, places = []; for (let i = 0; i < R; i++) { const y = i * 0.34, z = -3.4 + i * 1.6; if (i) m.boite("uni", 16, y, 1.6, 0, 0, z, "#2a1417"); for (let k = 0; k < N; k++) places.push([(k - (N - 1) / 2) * 0.88, y, z]); for (const s of [-1, 1]) m.boite("enseigne", 0.06, 0.04, 0.4, s * 8.05, y + 0.02, z, "#ffb04d"); }
  const im = new THREE.InstancedMesh(fauteuil, o.dedans.uni, places.length), t = new THREE.Object3D(); places.forEach((p, i) => { t.position.set(...p); t.updateMatrix(); im.setMatrixAt(i, t.matrix); }); scene.add(im);
  const r = hasard(12); places.forEach(([x, y, z]) => { if (z > 0 && Math.abs(x) > 1.5 && r() < 0.2) { const h = r.choix(["#3f6b4d", "#2b5f78", "#c99a3c", "#453c66", "#a33b34"]); c.forme("uni", new THREE.CapsuleGeometry(0.18, 0.34, 3, 8), h, x, y + 0.86, z + 0.05); c.forme("uni", new THREE.SphereGeometry(0.12, 12, 9), r.choix(PEAUX), x, y + 1.36, z); c.forme("uni", new THREE.SphereGeometry(0.135, 12, 8, 0, 6.3, 0, 1.8), "#2b1d15", x, y + 1.39, z + 0.03); } });
  m.solide(0, 3.4, 16.2, 14.6);
  let film = 0, assis = false, horloge = 0, attente = 0; const cam = new THREE.PerspectiveCamera(40, 1024 / 440, 1, 4000), a = new THREE.Vector3(), b = new THREE.Vector3();
  // trois films = trois façons de faire voler la caméra dans la vraie ville
  const plans = [
    (s) => { const k = Math.floor(s / 8) % 4, u = (s % 8) / 8; [() => { a.set(-150 + 300 * u, 60, 190); b.set(0, 10, -60); }, () => { a.set(30 - 20 * u, 10 + 30 * u, -20); b.set(0, 18, -128); }, () => { a.set(-330 + 40 * u, 26, 90 - 60 * u); b.set(-400, 8, 0); }, () => { a.set(620 - 90 * u, 24, 130 - 60 * u); b.set(500, 6, -40); }][k](); },
    (s) => { const v = o.circulation.autos[Math.floor(s / 9) % 20], w = v.devant, dx = w.x - v.x, dz = w.z - v.z, l = Math.hypot(dx, dz) || 1, n = Math.floor(s / 4.5) % 2; if (n) { a.set(v.x - dx / l * 9, 3, v.z - dz / l * 9); b.set(v.x + dx / l * 14, 1, v.z + dz / l * 14); } else { a.set(v.x + dx / l * 11 + dz / l * 3, 1.4, v.z + dz / l * 11 - dx / l * 3); b.set(v.x, 1, v.z); } },
    (s) => { const k = Math.floor(s / 10) % 3, u = (s % 10) / 10; [() => { a.set(660 + 60 * u, 5, 190 - 80 * u); b.set(560, 14, 60); }, () => { a.set(-60 + 120 * u, 4, 690); b.set(0, 14, 520); }, () => { a.set(700, 40 - 20 * u, -230 + 60 * u); b.set(560, 8, -110); }][k](); },
  ];
  const lieu = { id: "salle", site: "cine", nom: "", scene: null, solides: null, depart: [10, 9.5, 0.55], zones: [[-W / 2, -D / 2, W / 2, D / 2]], get film() { return film; }, points: [
    { x: 10, z: 9.5, r: 60, texte: "💺 S'asseoir", si: () => !assis, fait: (cam2, p) => { assis = true; p.etat.angle = 0; p.etat.pente = 0.12; cam2.position.set(0, 0, 3.4); lieu.siege = [0, 3.1, 3.2]; o.reussir("film"); } },
    { x: 10, z: 9.5, r: 90, texte: "🎞️ Film suivant", si: () => assis, fait: () => { film = (film + 1) % 3; horloge = 0; dire(); } }] };
  const dire = () => { lieu.nom = `🎬 ${FILMS[film].titre}`; o.renommer?.(lieu.nom); }; lieu.nom = `🎬 ${FILMS[0].titre}`;
  const f = finir(scene, m, c); Object.assign(lieu, f, { sortie() { assis = false; lieu.siege = null; }, avance(dt) {
    f.avance(); horloge += dt; attente -= dt; if (attente > 0) return; attente = 1 / 24;                         // le film tourne à 24 images par seconde, comme au cinéma
    o.circulation.avance(1 / 24, cam.position); plans[film](horloge); cam.position.copy(a); cam.lookAt(b); o.ciel.position.set(0, 0, 0);
    const rd = o.rendu, ombres = rd.shadowMap.needsUpdate, n = neige.value; rd.shadowMap.needsUpdate = false; neige.value = o.neigeVille(); pluie.value = o.pluieVille(); rd.setRenderTarget(image); rd.render(o.ville, cam); rd.setRenderTarget(null); neige.value = n; pluie.value = 0; rd.shadowMap.needsUpdate = ombres;
    reflet.intensity = 45 + Math.sin(horloge * 1.7) * 12 + Math.sin(horloge * 5.3) * 5;
  } });
  return lieu;
}

// ------------------------------------------------------------------ Gio Market : les rayons, la liste de courses, la caisse
const COURSES = [["🥖 du pain", -13.6, -3], ["🍎 des pommes", -5, 6.2], ["🥛 du lait", 9, -9.6], ["🍝 des pâtes", -4.8, -2], ["🍫 du chocolat", 4.8, -2]];
export function market(o) {
  const scene = scenePiece(o, "#e8f1ea", { force: 1.5, doux: 2.2, haut: [3, 18, 6], large: 22 }), [m, c] = deux(o), W = 34, D = 26, H = 5.4, VERT = "#1f8a4c", r = hasard(204);
  sol(m, "dalles", W, D, 0, 0, "#f2f1ec", 8); m.boite("uni", W, 0.3, D, 0, H, 0, "#f3f4f0"); for (let i = 0; i < 5; i++) for (const x of [-10, 0, 10]) m.boite("enseigne", 7, 0.08, 0.35, x, H - 0.15, -10 + i * 5, "#ffffff");
  m.boite("uni", W, H, 0.4, 0, 0, -D / 2 - 0.2, "#eef2ea"); for (const s of [-1, 1]) m.boite("uni", 0.4, H, D, s * (W / 2 + 0.2), 0, 0, "#eef2ea"); m.boite("uni", W, 0.7, 0.1, 0, H - 1.1, -D / 2 + 0.06, VERT); m.dans(0, D / 2, 0, () => baie(m, W, H, 10, "#e6e8e6")); rue(m, D / 2, 36); scene.add(o.ciel.clone());
  // 5 allées de rayons remplis : boîtes, bouteilles et conserves
  const formes = { boite: modele([[new THREE.BoxGeometry(1, 1, 1), "#ffffff", 0, 0.5, 0], [new THREE.BoxGeometry(0.7, 0.34, 1.01), "#f4efe2", 0, 0.62, 0]]), bouteille: modele([[new THREE.CylinderGeometry(0.5, 0.5, 0.62, 10), "#ffffff", 0, 0.31, 0], [new THREE.CylinderGeometry(0.18, 0.46, 0.2, 10), "#ffffff", 0, 0.72, 0], [new THREE.CylinderGeometry(0.18, 0.18, 0.16, 8), "#d8d8d8", 0, 0.9, 0]]), conserve: modele([[new THREE.CylinderGeometry(0.5, 0.5, 0.94, 14), "#ffffff", 0, 0.5, 0], [new THREE.CylinderGeometry(0.47, 0.47, 1, 14), "#b9bec0", 0, 0.5, 0]]) }, tas = { boite: [], bouteille: [], conserve: [] };
  const TONS = ["#d2452f", "#f0b429", "#2f7fb0", "#3f9a5b", "#e8e2d2", "#8c4f9a", "#e47f3a", "#f2d9c0", "#1f5f6b", "#c43a5e"];
  const etagere = (x, z, ry, l, etages = 5) => c.dans(x, z, ry, () => {
    c.boite("uni", l, 2.15, 0.08, 0, 0, -0.02, "#dfe3e0"); for (let e = 0; e < etages; e++) { const y = 0.14 + e * 0.42; c.boite("uni", l, 0.04, 0.5, 0, y, 0.26, "#cdd3d0"); c.boite("enseigne", l, 0.05, 0.02, 0, y - 0.02, 0.52, e % 2 ? "#ffe9a0" : "#ffffff");
      let a = -l / 2 + 0.06; while (a < l / 2 - 0.5) { const k = r.choix(["boite", "boite", "bouteille", "conserve"]), t = r.choix(TONS), w = k === "boite" ? r.entre(0.16, 0.3) : k === "bouteille" ? 0.1 : 0.12, h = k === "boite" ? r.entre(0.2, 0.33) : k === "bouteille" ? 0.33 : 0.15, n = 2 + Math.floor(r() * 4);
        for (let i = 0; i < n && a < l / 2 - w; i++) { for (const p of k === "boite" ? [0.34] : [0.2, 0.38]) tas[k].push([c.repere.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(a + w / 2, y + 0.04, p), new THREE.Quaternion(), new THREE.Vector3(w * 0.94, h, k === "boite" ? 0.24 : w * 0.94))), t]); if (k === "conserve") tas[k].push([c.repere.clone().multiply(new THREE.Matrix4().compose(new THREE.Vector3(a + w / 2, y + 0.19, 0.38), new THREE.Quaternion(), new THREE.Vector3(w * 0.94, h, w * 0.94))), t]); a += w; } a += 0.03; } }
  });
  const PANNEAUX = ["PÂTES", "CONSERVES", "CHOCOLAT", "MAISON"].map((t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  [-7.2, -2.4, 2.4, 7.2].forEach((x, i) => { etagere(x + 0.03, -2.6, Math.PI / 2, 9.6); etagere(x - 0.03, -2.6, -Math.PI / 2, 9.6); c.solide(x, -2.6, 1.3, 9.9); c.boite("uni", 1.15, 2.2, 0.08, x, 0, 2.3, VERT); m.boite("uni", 2.5, 0.6, 0.08, x, 3.3, 2.3, VERT); m.texte(PANNEAUX[i], 0.26, 0.03, x, 3.48, 2.36, "#ffffff", "#ffffff"); for (const s of [-1, 1]) m.boite("uni", 0.02, H - 3.9, 0.02, x + s, 3.9, 2.3, "#8a9296"); });
  // le mur des frigos
  for (let i = 0; i < 10; i++) c.dans(-0.5 + i * 1.7, -D / 2 + 0.1, 0, () => { etagere(0, 0.1, 0, 1.6, 5); c.boite("uni", 0.06, 2.4, 0.8, 0.84, 0, 0.45, "#8a9296"); c.boite("uni", 1.7, 0.22, 0.85, 0, 2.35, 0.45, "#f7f8f7"); c.boite("enseigne", 1.5, 0.05, 0.05, 0, 2.3, 0.8, "#dff4ff"); c.boite("verre", 1.6, 2.2, 0.03, 0, 0.12, 0.86, "#dff4ff"); }); c.solide(7.2, -D / 2 + 0.5, 17.4, 1.3);
  m.boite("uni", 6, 0.7, 0.08, 7.2, 3.1, -D / 2 + 0.6, "#2f7fb0"); m.texte("LAIT ET FRAIS", 0.32, 0.03, 7.2, 3.3, -D / 2 + 0.66, "#ffffff", "#ffffff");
  // les fruits et légumes, en tas
  const FRUITS = [["#c8281e", 0.075], ["#f08a24", 0.08], ["#7fae2f", 0.075], ["#f2cf3a", 0.07], ["#6b2a4d", 0.06], ["#3f7f35", 0.09], ["#d9552a", 0.065], ["#e9e2b5", 0.08]], tasF = [];
  for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const x = -11 + i * 2.6 + (i > 1 ? 1 : 0), z = 5.2 + s * 1.5; c.boite("bois", 2.3, 0.8, 1.2, x, 0, z, "#a9713f"); c.boite("bois", 2.3, 0.14, 0.06, x, 0.8, z + 0.6 * (s ? 1 : -1), "#8a5a33"); for (let k = 0; k < 2; k++) { const [t, q] = FRUITS[(i * 2 + s * 3 + k) % 8]; for (let n = 0; n < 62; n++) { const e = Math.floor(n / 26), u = r.entre(-0.5, 0.5) * (1 - e * 0.25), v = r.entre(-0.48, 0.48) * (1 - e * 0.25); tasF.push([new THREE.Matrix4().compose(new THREE.Vector3(x - 0.56 + k * 1.12 + u, 0.86 + e * q * 1.4, z + v), new THREE.Quaternion(), new THREE.Vector3(q, q * r.entre(0.88, 1.05), q)), new THREE.Color(t).multiplyScalar(r.entre(0.8, 1.15))]); } } }
  c.solide(-10, 5.95, 5.4, 2.9); c.solide(-4, 5.95, 5.2, 2.9); m.boite("uni", 6, 0.6, 0.08, -7, 3.3, 5.9, "#6a9f3a"); m.texte("FRUITS", 0.32, 0.03, -7, 3.46, 5.96, "#ffffff", "#ffffff");
  // la boulangerie, à gauche
  c.boite("bois", 1.1, 1.1, 8, -15.4, 0, -4, "#b98350"); c.boite("verre", 1, 0.7, 8, -15.4, 1.1, -4, "#ffffff"); c.solide(-15.8, -4, 2.6, 8.3); const pain = new THREE.CapsuleGeometry(0.055, 0.5, 4, 8).rotateZ(Math.PI / 2), miche = new THREE.SphereGeometry(0.17, 12, 8).scale(1, 0.6, 1); for (let i = 0; i < 34; i++) c.forme("uni", i % 3 ? pain : miche, r.choix(["#c98a45", "#b8742f", "#d9a35c"]), -15.4 + r.entre(-0.1, 0.1), 1.2 + (i % 2) * 0.1, -7.7 + i * 0.23, 0, r.entre(-0.1, 0.1)); personne(c, -16.4, -4, Math.PI / 2, { haut: "#f7f5ee", bas: "#5a6066", peau: PEAUX[1] }); m.dans(-W / 2 + 0.1, -4, Math.PI / 2, () => { m.boite("uni", 5, 0.8, 0.08, 0, 3, 0, "#a4622f"); m.texte("BOULANGERIE", 0.4, 0.03, 0, 3.2, 0.06, "#fff3dc", "#fff3dc"); });
  // les caisses
  for (let i = 0; i < 3; i++) { const x = 4 + i * 4; c.boite("uni", 0.9, 0.9, 3.4, x, 0, 7.6, "#e6e8e6"); c.boite("uni", 0.6, 0.03, 2, x, 0.9, 7, "#22272a"); c.boite("uni", 0.5, 0.4, 0.4, x, 0.9, 8.6, "#3a4246"); c.boite("enseigne", 0.36, 0.26, 0.03, x + 0.1, 1.34, 8.4, "#9fe0ff"); c.solide(x, 7.6, 1.1, 3.6); m.cylindre("uni", 0.03, 0.03, 2.6, x + 0.3, 0.9, 9, "#8a9296", 6); m.boite("enseigne", 0.5, 0.5, 0.12, x + 0.3, 3.2, 9, i === 1 ? "#ff9a80" : "#7fe3a0"); m.texte(String(i + 1), 0.32, 0.03, x + 0.3, 3.29, 9.08, NOIR, NOIR); if (i !== 1) { personne(c, x + 0.95, 8.5, -Math.PI / 2, { haut: VERT, peau: PEAUX[i], cheveux: i ? "#17110e" : "#8a5a2c" }); c.solide(x + 0.95, 8.5, 0.6, 0.6); } }
  for (let i = 0; i < 5; i++) chariot(c, 14.6, 7 + i * 0.55, 0); c.solide(14.6, 8.1, 0.9, 3.4); personne(c, 0, -8.4, 2.2, { haut: "#c99a3c", bas: "#39506e", cheveux: "#7a4a22" }); chariot(c, 0.7, -8.9, 2.2); c.solide(0.3, -8.6, 1.4, 1.4); personne(c, -0.1, 1, 0.4, { haut: "#453c66", peau: PEAUX[2] }); c.solide(-0.1, 1, 0.6, 0.6);
  const f = finir(scene, m, c), pose = (geo, liste) => { const im = new THREE.InstancedMesh(geo, o.dedans.uni, liste.length), k = new THREE.Color(); liste.forEach(([x, t], i) => { im.setMatrixAt(i, x); im.setColorAt(i, k.set(t)); }); im.receiveShadow = true; scene.add(im); };
  for (const k of Object.keys(tas)) pose(formes[k], tas[k]); pose(modele([[new THREE.SphereGeometry(1, 10, 7), "#ffffff", 0, 0, 0]]), tasF);
  const panier = new Set(), lieu = { id: "market", site: "market", nom: "🛒 Gio Market", panier, ...f, depart: [0, 11, 0], zones: [[-W / 2, -D / 2, W / 2, D / 2]] };
  const dire = () => { const reste = COURSES.filter((_, i) => !panier.has(i)); lieu.nom = reste.length ? `🛒 Il te faut : ${reste.map((q) => q[0].slice(0, 2)).join(" ")}` : "🛒 Panier plein : va à la caisse"; o.renommer(lieu.nom); };
  lieu.points = [...COURSES.map(([nom, x, z], i) => ({ x, z, r: 3, texte: `Prendre ${nom}`, si: () => !panier.has(i), fait: () => { panier.add(i); dire(); o.annoncer(`Dans ton panier : ${nom}`); } })), { x: 7, z: 6, r: 6.5, texte: "💳 Payer (argent fictif)", si: () => panier.size === COURSES.length, fait: () => { panier.clear(); dire(); o.annoncer("Merci, à bientôt chez Gio Market !"); o.reussir("courses"); } }];
  lieu.nom = `🛒 Il te faut : ${COURSES.map((q) => q[0].slice(0, 2)).join(" ")}`; return lieu;
}

// ------------------------------------------------------------------ Gio Shop : les habits, et les couleurs pour ta voiture
export const PEINTURES = [["rouge", "#c4160f", 0], ["bleue", "#0f4fae", 3], ["verte", "#0d6b3f", 5], ["noire", "#0c0d10", 8], ["dorée", "#d99a1c", 12]];
export function shop(o) {
  const scene = scenePiece(o, "#cfeaf2", { force: 1.7, doux: 2, haut: [4, 16, 8], large: 20 }), [m, c] = deux(o), W = 30, D = 24, H = 6.4, BLEU = "#22314f", ROSE = "#e4607a", r = hasard(77);
  sol(m, "bois", W, D, 0, 0, "#cfae86", 4); m.boite("uni", W, 0.3, D, 0, H, 0, "#fbf8f2"); spots(m, W, D, H, 9, 7); m.boite("uni", W, H, 0.4, 0, 0, -D / 2 - 0.2, "#f3ece0"); for (const s of [-1, 1]) m.boite("uni", 0.4, H, D, s * (W / 2 + 0.2), 0, 0, "#f3ece0"); m.dans(0, D / 2, 0, () => baie(m, W, H, 8, BLEU)); rue(m, D / 2, 36); scene.add(o.ciel.clone());
  m.texte("GIO SHOP", 1.1, 0.2, 0, 4.6, -D / 2 + 0.3, ROSE, BLEU);
  // les portants de vêtements
  const HAB = ["#e4607a", "#2f6f8f", "#e2a33a", "#f2ede2", "#2c3a5c", "#4f8a66", "#8d6a9f", "#b8493a"], habit = modele([[new THREE.BoxGeometry(0.06, 0.62, 0.46), "#ffffff", 0, -0.42, 0], [new THREE.BoxGeometry(0.055, 0.34, 0.14), "#f0f0f0", 0, -0.32, 0.29, 0.22], [new THREE.BoxGeometry(0.055, 0.34, 0.14), "#f0f0f0", 0, -0.32, -0.29, -0.22], [new THREE.TorusGeometry(0.05, 0.008, 4, 10, 4.2).rotateY(Math.PI / 2), "#7a8288", 0, 0, 0]]), L = [];
  for (const [x, z] of [[-10.5, -6], [-10.5, -1.5], [-10.5, 3], [10.5, -6], [10.5, -1.5], [10.5, 3]]) { for (const s of [-1, 1]) { c.cylindre("uni", 0.03, 0.03, 1.6, x + s * 1.7, 0, z, "#3a4246", 8); c.boite("uni", 0.05, 0.05, 0.7, x + s * 1.7, 0, z, "#3a4246"); } c.boite("uni", 3.5, 0.04, 0.04, x, 1.58, z, "#3a4246"); const t = Math.floor(r() * 8); for (let i = 0; i < 27; i++) L.push([x - 1.56 + i * 0.12, 1.55, z, HAB[(t + Math.floor(i / 7)) % 8], r.entre(-0.12, 0.12)]); c.solide(x, z, 3.8, 1); }
  // les étagères du fond : pulls pliés et chaussures
  for (const x of [-9, 9]) { c.boite("bois", 7, 3, 0.5, x, 0, -D / 2 + 0.3, "#c79a63"); for (let e = 0; e < 5; e++) { c.boite("bois", 7, 0.06, 0.8, x, 0.4 + e * 0.6, -D / 2 + 0.7, "#e2c193"); for (let i = 0; i < 9; i++) { const X = x - 3.1 + i * 0.77, Y = 0.46 + e * 0.6; if (e < 3) for (let k = 0; k < 4; k++) c.boite("uni", 0.5, 0.075, 0.42, X, Y + k * 0.08, -D / 2 + 0.78, HAB[(i + e * 3) % 8]); else for (const s of [-0.1, 0.1]) { c.boite("uni", 0.11, 0.05, 0.32, X + s, Y, -D / 2 + 0.8, "#f5f3ec"); c.boite("uni", 0.11, 0.1, 0.18, X + s, Y + 0.05, -D / 2 + 0.74, HAB[(i * 3 + e) % 8]); } } } c.solide(x, -D / 2 + 0.7, 7.2, 1.2); }
  [[-6, 7.6], [-4.4, 8.4], [4.4, 8.4], [6, 7.6], [-5, -8], [5, -8]].forEach(([x, z], i) => { mannequin(c, x, z, 0.02, HAB[i], z > 0 ? Math.PI : 0, HAB[(i + 4) % 8]); c.solide(x, z, 0.7, 0.7); });
  // les cabines d'essayage et leurs miroirs, la caisse
  for (let i = 0; i < 3; i++) m.dans(-W / 2 + 0.1, 6 + i * 1.9, Math.PI / 2, () => { m.boite("uni", 1.7, 2.5, 0.06, 0, 0, 0.1, BLEU); for (let k = 0; k < 9; k++) m.cylindre("uni", 0.09, 0.1, 2.2, -0.68 + k * 0.17, 0.1, 0.2, ROSE, 8); });
  c.boite("bois", 4, 1.05, 0.9, 0, 0, -8.6, "#8a5a3c"); c.boite("marbre", 4.2, 0.07, 1.05, 0, 1.05, -8.6, "#ffffff"); c.boite("uni", 0.5, 0.36, 0.05, 0.9, 1.2, -8.6, NOIR); c.solide(0, -9.6, 4.4, 3); personne(c, -0.4, -9.8, 0, { haut: ROSE, bas: BLEU, peau: PEAUX[1], cheveux: "#1c1410" });
  personne(c, -7.6, -3.7, 1, { haut: "#7d8890", bas: "#26303f", peau: PEAUX[3], cheveux: "#17110e" }); c.solide(-7.6, -3.7, 0.7, 0.7);
  // le plateau tournant et sa voiture : elle prend la couleur que tu regardes
  c.cylindre("uni", 3.3, 3.4, 0.3, 0, 0, 0, "#f7f5f0", 48); c.cylindre("enseigne", 3.42, 3.42, 0.05, 0, 0.1, 0, "#ffd9a0", 48); c.solide(0, 0, 6, 6); const peinture = o.dedans.laque.clone(), g = CABRIOLET(), auto = new THREE.Group(); peinture.onBeforeCompile = o.dedans.laque.onBeforeCompile; peinture.customProgramCacheKey = o.dedans.laque.customProgramCacheKey;
  for (const [geo, mat] of [[g.caisse, peinture], [g.reste, o.dedans.laque], [g.vitre, o.dedans.vitre]]) { const x = new THREE.Mesh(geo, mat); x.castShadow = mat !== o.dedans.vitre; auto.add(x); } auto.position.y = 0.3; scene.add(auto); peinture.color.set("#d99a1c");
  PEINTURES.slice(1).forEach(([, t], i) => { const a = -0.95 + i * 0.633, x = Math.sin(a) * 5, z = Math.cos(a) * 5; c.dans(x, z, a, () => { c.cylindre("uni", 0.05, 0.05, 1, 0, 0, 0, "#3a4246", 8); c.cylindre("uni", 0.24, 0.26, 0.04, 0, 0, 0, "#3a4246", 14); c.boite("uni", 0.6, 0.42, 0.05, 0, 1, 0, "#fbf8f2"); c.boite("laque", 0.5, 0.32, 0.03, 0, 1.05, 0.03, t); }); c.solide(x, z, 0.5, 0.5); });
  const f = finir(scene, m, c), im = new THREE.InstancedMesh(habit, o.dedans.uni, L.length), t = new THREE.Object3D(), k = new THREE.Color(); L.forEach((h, i) => { t.position.set(h[0], h[1], h[2]); t.rotation.set(0, h[4], 0); t.updateMatrix(); im.setMatrixAt(i, t.matrix); im.setColorAt(i, k.set(h[3])); }); im.castShadow = im.receiveShadow = true; scene.add(im);
  return { id: "shop", site: "shop", nom: "🛍️ Gio Shop", ...f, avance() { f.avance(); auto.rotation.y = o.temps.value * 0.25; }, depart: [0, 10.4, 0], zones: [[-W / 2, -D / 2, W / 2, D / 2]],
    points: PEINTURES.slice(1).map(([nom, teinte, prix], i) => { const a = -0.95 + i * 0.633; return { x: Math.sin(a) * 5.7, z: Math.cos(a) * 5.7, r: 2.4, get texte() { peinture.color.set(teinte); return o.aPeinture(nom) ? `🎨 Mettre la voiture ${nom}` : `🎨 Voiture ${nom} : ${prix} 🪙`; }, fait: () => o.acheter(nom) }; }).concat([{ x: 0, z: -7.4, r: 2.6, texte: "🎨 Remettre la voiture rouge", fait: () => o.acheter("rouge") }]) };
}
