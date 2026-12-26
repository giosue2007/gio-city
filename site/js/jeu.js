// Le jeu : 33 pièces d'or cachées, 17 missions, et la petite carte. Tout est gardé dans ton navigateur.
import * as THREE from "three";
import { PEINTURES } from "./lieux.js";
import { ANNEAUX } from "./avion.js";

const PIECES = [
  [20, 24], [-40, -40], [40, -44], [-60, -20], [60, -100], [-60, 130], [0, 112], [0, 168], [-131, 104], [60, 172], [130, -60], [-170, 60],              // le centre
  [-400, 20], [-436, -31], [-460, 62], [-340, -60], [-420, -160], [-531, -92], [-531, 104],                                                          // les boutiques
  [340, 60], [475, 104], [530, 20], [620, 154],                                                                                                       // le port
  [0, 480], [0, 600], [-150, 446], [160, 476], [640, -60], [820, 150], [300, 660], [-400, 330], [-531, 316], [-300, 352],                                                                   // la plage et la mer
];
const BOUEES = [[600, -40], [700, -100], [800, 0], [720, 110], [612, 84]], LIVRAISON = [150, 340];
const MISSIONS = [
  ["pieces10", "Trouve 10 pièces d'or", "🪙"], ["pieces", "Trouve les 33 pièces", "👑"], ["livraison", "Prends la voiture rouge et gare-la dans le rond vert, à la plage", "🚗"], ["bouees", "Pilote le bateau autour des 5 bouées rouges", "🚤"],
  ["buts", "Marque 3 buts au stade", "⚽"], ["coffre", "Entre dans le coffre de Gio Bank", "🏦"], ["suite", "Va sur le balcon de la suite 707", "🏨"], ["roue", "Monte dans la grande roue", "🎡"],
  ["film", "Regarde un film au Gio Ciné", "🎬"], ["courses", "Fais les courses au Gio Market et paie à la caisse", "🛒"], ["maison", "Décore une pièce : entre dans « Ma maison », puis 🛋️ Décorer", "🏠"], ["deco", "Ajoute 5 meubles dans la même maison", "🛋️"], ["pizza", "Prépare la pizza que le client demande, chez Pizza Gio", "🍕"], ["anneaux", "Pilote l'avion dans les 6 anneaux dorés", "✈️"], ["atterrir", "Décolle, puis pose l'avion sur la piste", "🛬"], ["amis", "Parle aux 10 habitants de la ville", "💬"], ["achat", "Achète une couleur de voiture au Gio Shop", "🎨"],
];

export function creerJeu({ scene, matieres, temps, auBord, ponts, zone, hiver, peinture, quandNeuf }) {
  const $ = (s) => document.querySelector(s), CLE = "giocity-jeu"; let garde = { pieces: [], faites: [], peintures: [], couleur: "rouge", amis: [] };
  try { const lu = JSON.parse(localStorage.getItem(CLE)); if (Array.isArray(lu?.pieces) && Array.isArray(lu?.faites)) garde = { amis: Array.isArray(lu.amis) ? [...new Set(lu.amis.filter((a) => typeof a === "string"))].slice(0, 20) : [], peintures: PEINTURES.map((p) => p[0]).filter((n) => lu.peintures?.includes(n)), couleur: PEINTURES.some((p) => p[0] === lu.couleur) ? lu.couleur : "rouge", pieces: lu.pieces.filter((i) => PIECES[i]), faites: lu.faites.filter((c) => MISSIONS.some((m) => m[0] === c)) }; } catch { /* navigation privée */ }
  const enMer = (x, z) => auBord(x, z) > 2 && !ponts.some((p) => x > p[0] && x < p[2] && z > p[1] && z < p[3]);

  // ---- les pièces et leur rayon de lumière
  const N = PIECES.length, piece = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.85, 0.85, 0.18, 22).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#ffc832", emissive: "#a86a00", emissiveIntensity: 0.8 }), N);
  const lueur = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.28, 16, 8, 1, true).translate(0, 8, 0), new THREE.MeshBasicMaterial({ color: "#ffd75e", transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }), N);
  const o = new THREE.Object3D(); for (const m of [piece, lueur]) { m.frustumCulled = false; scene.add(m); }
  // ---- les bouées et le rond de livraison
  const bouee = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 1.5, 3.4, 12), new THREE.MeshLambertMaterial({ color: "#e8301e", emissive: "#5a0c04" }), BOUEES.length), passees = new Set(); bouee.frustumCulled = false; scene.add(bouee);
  const rond = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 5, 32, 1, true).translate(0, 2.5, 0), new THREE.MeshBasicMaterial({ color: "#35d07f", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); rond.position.set(LIVRAISON[0], 0.1, LIVRAISON[1]); scene.add(rond);

  // ---- l'affichage
  const compteur = $("#compteur"), liste = $("#liste"), toast = $("#toast"), panneau = $("#missions"); let effacer = 0;
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(garde)); } catch { /* rien */ } };
  function dire() {
    compteur.textContent = `🪙 ${garde.pieces.length}/${N} · ⭐ ${garde.faites.length}/${MISSIONS.length}`;
    liste.replaceChildren(...MISSIONS.map(([c, nom, signe]) => { const li = document.createElement("li"), ok = garde.faites.includes(c); li.className = ok ? "ok" : ""; li.textContent = `${ok ? "✅" : signe} ${nom}`; if (ok) li.setAttribute("aria-label", `${nom} : réussi`); return li; }));
  }
  function annoncer(texte) { toast.textContent = texte; toast.classList.add("vu"); clearTimeout(effacer); effacer = setTimeout(() => toast.classList.remove("vu"), 3400); }
  function reussir(cle) {
    if (garde.faites.includes(cle)) return; garde.faites.push(cle); sauver(); dire(); const tout = garde.faites.length === MISSIONS.length;
    annoncer(tout ? "🏆 Bravo ! Toutes les missions sont réussies !" : `✅ Mission réussie ! ${garde.faites.length} sur ${MISSIONS.length}`); hiver.feux(tout ? 30 : 5);
  }
  compteur.addEventListener("click", () => { panneau.showModal(); });
  $("#feux").addEventListener("click", () => { panneau.close(); hiver.feux(16); });
  $("#recommencer").addEventListener("click", () => { garde = { pieces: [], faites: [], peintures: [], couleur: "rouge", amis: [] }; peindre(); passees.clear(); quandNeuf?.(); sauver(); dire(); annoncer("C'est reparti : 33 pièces à trouver"); panneau.close(); });
  // ---- le magasin : on paie avec les pièces trouvées (le compteur des missions ne baisse pas)
  const prix = (n) => PEINTURES.find((p) => p[0] === n)[2], bourse = () => garde.pieces.length - garde.peintures.reduce((s, n) => s + prix(n), 0), aPeinture = (n) => n === "rouge" || garde.peintures.includes(n);
  function peindre() { peinture.color.set(PEINTURES.find((p) => p[0] === garde.couleur)[1]); }
  function acheter(n) {
    if (!aPeinture(n)) { if (bourse() < prix(n)) { annoncer(`Il te manque ${prix(n) - bourse()} 🪙. Cherche des pièces dans la ville !`); return; } garde.peintures.push(n); reussir("achat"); }
    garde.couleur = n; sauver(); peindre(); annoncer(`🎨 Ta voiture est ${n} ! Il te reste ${bourse()} 🪙`);
  }
  peindre(); dire();

  // ---- la petite carte
  const carte = $("#carte"), W = 190, Z0 = -640, Z1 = 720, X0 = -860, X1 = 880, H = Math.round(W * (Z1 - Z0) / (X1 - X0)), E = 2, fond = document.createElement("canvas"); carte.width = fond.width = W * E; carte.height = fond.height = H * E;
  const px = (x) => (x - X0) / (X1 - X0) * W * E, pz = (z) => (z - Z0) / (Z1 - Z0) * H * E;
  { const g = fond.getContext("2d"), im = g.createImageData(W * E, H * E);
    for (let j = 0; j < H * E; j++) for (let i = 0; i < W * E; i++) { const d = auBord(X0 + (i + 0.5) / (W * E) * (X1 - X0), Z0 + (j + 0.5) / (H * E) * (Z1 - Z0)), c = d > 0 ? [87, 178, 200] : d > -40 ? [240, 222, 175] : [168, 205, 137]; im.data.set([...c, 255], (j * W * E + i) * 4); }
    g.putImageData(im, 0, 0); g.strokeStyle = "#fffaf0"; g.lineWidth = 3.4; const ligne = (a, b, c, d) => { g.beginPath(); g.moveTo(px(a), pz(b)); g.lineTo(px(c), pz(d)); g.stroke(); };
    for (const x of [-460, -340, -60, 60, 340, 460]) ligne(x, -200, x, Math.abs(x) === 60 ? 346 : 200); for (const z of [-60, 60]) ligne(-600, z, 466, z); ligne(-600, 340, 200, 340); for (const x of [-460, -340]) ligne(x, 200, x, 346);
    for (const x of [-460, -340]) ligne(x, -340, x, -200); ligne(-460, -340, -340, -340); g.strokeStyle = "#565d62"; g.lineWidth = 7; ligne(-830, -525, -210, -525); g.strokeStyle = "#a9713f"; g.lineWidth = 2.4; ligne(0, 360, 0, 610);
    g.font = "17px 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; for (const [s, x, z] of [["🏨", 0, -128], ["⚽", 131, 0], ["🏦", -531, -128], ["🎠", -400, 0], ["🎡", 0, 269], ["🎬", -531, 268], ["🛒", -400, 268], ["🛍️", -269, 268], ["⛲", 0, 0], ["⚓", 545, -60], ["🏠", 131, 306], ["✈️", -400, -440], ["🍕", 400, 92]]) g.fillText(s, px(x), pz(z)); }
  function dessinerCarte(x, z, a, engins, engin) {
    const g = carte.getContext("2d"); g.drawImage(fond, 0, 0); const point = (X, Z, r, c) => { g.beginPath(); g.arc(px(X), pz(Z), r, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 1; g.strokeStyle = "rgba(20,40,50,.7)"; g.stroke(); };
    PIECES.forEach(([X, Z], i) => { if (!garde.pieces.includes(i)) point(X, Z, 3.6, "#ffc21f"); });
    if (!garde.faites.includes("livraison")) point(...LIVRAISON, 5, "#35d07f"); if (!garde.faites.includes("bouees")) BOUEES.forEach((b, i) => { if (!passees.has(i)) point(...b, 3.8, "#e8301e"); });
    if (engin?.id === "avion" && !garde.faites.includes("anneaux")) ANNEAUX.forEach(([X, , Z], i) => { if (!engin.passes?.has(i)) point(X, Z, 5, "#ff9d1f"); });
    for (const e of engins) point(e.x, e.z, 5, "#ffffff");
    g.save(); g.translate(Math.min(W * E - 8, Math.max(8, px(x))), Math.min(H * E - 8, Math.max(8, pz(z)))); g.rotate(-a); g.beginPath(); g.moveTo(0, 11); g.lineTo(8, -8); g.lineTo(0, -4); g.lineTo(-8, -8); g.closePath(); g.fillStyle = "#c93a25"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); g.restore();
  }
  const surCarte = (ev) => { const r = carte.getBoundingClientRect(); return [THREE.MathUtils.clamp(X0 + (ev.clientX - r.left) / r.width * (X1 - X0), zone.min.x, zone.max.x), THREE.MathUtils.clamp(Z0 + (ev.clientY - r.top) / r.height * (Z1 - Z0), zone.min.y, zone.max.y)]; };

  let attente = 0, gare = 0;
  function rencontrer(id, total) { if (!garde.amis.includes(id)) { garde.amis.push(id); sauver(); if (garde.amis.length >= total) reussir("amis"); else annoncer(`💬 Habitant ${garde.amis.length} sur ${total}`); } }
  return { rencontrer, amis: () => garde.amis, PIECES, BOUEES, LIVRAISON, garde: () => garde, reussir, annoncer, acheter, aPeinture, surCarte, enMer,
    // moi = { x, z, a, r } : où je suis, et à quelle distance je ramasse (0 = je survole)
    avance(dt, moi, engin, engins) {
      const t = temps.value;
      PIECES.forEach(([x, z], i) => {
        const pris = garde.pieces.includes(i); if (!pris && moi.r && Math.hypot(moi.x - x, moi.z - z) < moi.r) { garde.pieces.push(i); sauver(); dire(); annoncer(`🪙 Pièce trouvée ! ${garde.pieces.length} sur ${N}`); if (garde.pieces.length >= 10) reussir("pieces10"); if (garde.pieces.length === N) reussir("pieces"); }
        const mer = enMer(x, z); o.position.set(x, (mer ? 0.6 : 1.7) + Math.sin(t * 2 + i) * 0.18, z); o.rotation.set(0, t * 2 + i, 0); o.scale.setScalar(pris ? 0 : 1); o.updateMatrix(); piece.setMatrixAt(i, o.matrix); o.position.y = mer ? -1.4 : 0; o.updateMatrix(); lueur.setMatrixAt(i, o.matrix);
      });
      piece.instanceMatrix.needsUpdate = lueur.instanceMatrix.needsUpdate = true;
      const finiB = garde.faites.includes("bouees"); bouee.visible = !finiB; if (!finiB) { BOUEES.forEach(([x, z], i) => { if (engin?.id === "bateau" && !passees.has(i) && Math.hypot(engin.x - x, engin.z - z) < 13) { passees.add(i); if (passees.size === BOUEES.length) reussir("bouees"); else annoncer(`🚤 Bouée ${passees.size} sur ${BOUEES.length}`); } o.position.set(x, -0.2 + Math.sin(t * 1.4 + i) * 0.2, z); o.rotation.set(Math.sin(t + i) * 0.12, 0, Math.cos(t * 0.8 + i) * 0.12); o.scale.setScalar(passees.has(i) ? 0 : 1); o.updateMatrix(); bouee.setMatrixAt(i, o.matrix); }); bouee.instanceMatrix.needsUpdate = true; }
      rond.visible = !garde.faites.includes("livraison"); rond.material.opacity = 0.28 + Math.sin(t * 3) * 0.1;
      if (rond.visible && engin?.id === "voiture" && Math.hypot(engin.x - LIVRAISON[0], engin.z - LIVRAISON[1]) < 4.6 && Math.abs(engin.v) < 1) { if ((gare += dt) > 0.5) reussir("livraison"); } else gare = 0;
      attente -= dt; if (attente <= 0) { attente = 0.12; dessinerCarte(moi.x, moi.z, moi.a, engins, engin); }
    } };
}
