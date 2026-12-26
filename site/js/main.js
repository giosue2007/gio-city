// Gio City : la scène, la lumière, la caméra, et les clics qui ouvrent tes sites.
import * as THREE from "three";
import { OrbitControls } from "../vendor/jsm/OrbitControls.js";
import { brume, chargerPolice, Chantier, creerMatieres, detail, neige, nuit, pluie } from "./kit.js";
import { Circulation } from "./circulation.js";
import { creerTerrain } from "./terrain.js";
import { cielVivant } from "./ciel.js";
import { creerPromenade } from "./promenade.js";
import { creerInterieurs } from "./interieurs.js";
import { creerConduite } from "./conduite.js";
import { creerDeco } from "./deco.js";
import { creerAvion } from "./avion.js";
import { creerHabitants, NOMBRE } from "./habitants.js";
import { creerPluie } from "./pluie.js";
import { creerHiver } from "./hiver.js";
import { creerJeu } from "./jeu.js";
import { creerCiel, creerEffets, creerReflets, photo7K, SOLEIL, soir, voile } from "./realisme.js";
import { CASE, QUARTIERS } from "./quartiers/index.js";

const $ = (s) => document.querySelector(s);
const OPTIONS = new URLSearchParams(location.search);
const CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SUR_PC = ["127.0.0.1", "localhost"].includes(location.hostname);      // sinon : la ville est vue en ligne, sans tes sites
const temps = { value: 0 };
// la qualité : « fluide » (vieux PC), « belle » (normale) ou « ultra » (bonne carte graphique)
const QUALITES = { fluide: "🚀 Fluide", belle: "✨ Belle", ultra: "💎 Ultra" };
let QUALITE = "belle"; try { QUALITE = localStorage.getItem("giocity-qualite") || QUALITE; } catch { /* rien */ }
if (OPTIONS.has("qualite")) QUALITE = OPTIONS.get("qualite"); if (!QUALITES[QUALITE]) QUALITE = "belle";
const BELLE = QUALITE !== "fluide", ULTRA = QUALITE === "ultra";

async function demarrer() {
  const [sites] = await Promise.all([fetch("sites.json").then((r) => r.json()), chargerPolice()]);
  for (const s of sites) s.adresse = `http://127.0.0.1:${s.port}/`;

  // ---------------------------------------------------------------- le moteur
  const toileVille = $("#ville");
  const rendu = new THREE.WebGLRenderer({ canvas: toileVille, antialias: !ULTRA, powerPreference: "high-performance" });
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = BELLE ? 0.92 : 1.05;
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  rendu.shadowMap.autoUpdate = false;                    // la ville ne bouge pas : une seule fois suffit
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 2, 4000);

  // ---------------------------------------------------------------- construire les quartiers
  const matieres = creerMatieres(QUALITE), circulation = new Circulation(scene, matieres);
  const ville = { temps, circulation, origine: (q) => [q.case[0] * CASE, q.case[1] * CASE],
    voisin: (q, dx, dz) => QUARTIERS.some((v) => v.case[0] === q.case[0] + dx && v.case[1] === q.case[1] + dz) };
  const anime = [], cliquables = [], solides = [], ponts = [], montures = [], maisons = [], groupes = [];
  for (const q of QUARTIERS) {
    const [x, z] = ville.origine(q), ch = new Chantier(matieres);
    ch.dans(x, z, 0, () => q.construire(ch, ville));
    const g = ch.finir(scene);
    g.name = q.id; anime.push(...ch.anime); cliquables.push(...ch.cliquables); solides.push(...ch.solides); ponts.push(...ch.ponts); montures.push(...ch.montures); maisons.push(...ch.maisons);
    const petits = []; g.traverse((o) => { if (o.userData.petit) petits.push(o); }); groupes.push({ x, z, petits });
  }
  circulation.finir();

  // ---------------------------------------------------------------- la côte, la mer, le ciel
  const HAUT = [new THREE.Color(0.075, 0.24, 0.62), new THREE.Color(0.004, 0.009, 0.028)], BAS = [new THREE.Color(0.56, 0.74, 0.9), new THREE.Color(0.022, 0.042, 0.1)];
  const { ciel, u: cielU } = creerCiel(temps); scene.add(ciel);
  const { auBord, zone } = creerTerrain(scene, QUARTIERS, ville, temps, matieres.uni, cielU);
  anime.push(cielVivant(scene, matieres, temps));

  // ---------------------------------------------------------------- le soleil (et la lune)
  const dome = new THREE.HemisphereLight(), soleil = new THREE.DirectionalLight();
  soleil.castShadow = true; soleil.shadow.mapSize.setScalar(ULTRA ? 4096 : 2048); soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.3;
  // l'ombre suit la caméra : nette de près, large de loin. On la refait seulement quand il faut.
  const ombre = { x: 1e9, z: 0, e: 0 };
  function suivreOmbre() {
    const loin = camera.position.distanceTo(manettes.target), e = promenade.actif && !promenade.engin ? 120 : loin < 260 ? 260 : loin < 520 ? 460 : 860, c = manettes.target;
    if (e === ombre.e && Math.hypot(c.x - ombre.x, c.z - ombre.z) < e * 0.16) return;
    Object.assign(ombre, { x: c.x, z: c.z, e }); const k = e / 260;
    soleil.target.position.set(c.x, 0, c.z); const h = SOLEIL.value; soleil.position.set(c.x + h.x * 364 * k, h.y * 364 * k, c.z + h.z * 364 * k); soleil.target.updateMatrixWorld();
    Object.assign(soleil.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 20, far: 800 * k }); soleil.shadow.camera.updateProjectionMatrix();
    rendu.shadowMap.needsUpdate = true;
  }
  scene.add(dome, soleil, soleil.target);
  const melange = (o, a, b, k) => o.set(a).lerp(teinte.set(b), k), teinte = new THREE.Color();
  let refleter = null; const ambiance = { n: 0, s: 0, g: 0 };
  // n = la nuit, s = le coucher du soleil, g = les gros nuages de pluie (de 0 à 1)
  const GRIS = [new THREE.Color(0.2, 0.25, 0.31), new THREE.Color(0.4, 0.45, 0.5)], ORANGE = [new THREE.Color(0.075, 0.1, 0.34), new THREE.Color(0.78, 0.36, 0.2)];
  function eclairer(n, s = 0, g = 0) {
    nuit.value = n; soir.value = s; voile.value = 1 - g; matieres.regler(n);
    SOLEIL.value.set(-190, 260 - 205 * s, 170).normalize(); if (s !== eclairer.s) { eclairer.s = s; ombre.e = 0; }
    melange(soleil.color, "#fff1d8", "#8fa9ff", n); soleil.color.lerp(teinte.set("#ff8f45"), s); soleil.intensity = ((BELLE ? 4.4 : 3.1) * (1 - n) + (BELLE ? 1.7 : 1.1) * n) * (1 - 0.82 * g) * (1 + 0.25 * s);
    melange(dome.color, "#dcecff", "#7f97d6", n); dome.color.lerp(teinte.set("#c98fb0"), s * 0.8); melange(dome.groundColor, "#c9b08c", "#6a5a5c", n); dome.intensity = (BELLE ? 0.55 + 0.75 * n : 1.55 - 0.35 * n) * (1 + (BELLE ? 0.9 : 0.05) * g * (1 - n * 0.35));
    brume.value.copy(BAS[0]).lerp(BAS[1], n).lerp(ORANGE[1], s).lerp(teinte.copy(GRIS[1]).multiplyScalar(1 - 0.9 * n), g * 0.9); cielU.haut.value.copy(HAUT[0]).lerp(HAUT[1], n).lerp(ORANGE[0], s).lerp(teinte.copy(GRIS[0]).multiplyScalar(1 - 0.92 * n), g * 0.92); if (refleter) scene.environment = refleter(n, s, g);
  }

  // ---------------------------------------------------------------- la caméra
  const manettes = new OrbitControls(camera, toileVille);
  Object.assign(manettes, { enableDamping: true, dampingFactor: 0.08, screenSpacePanning: false, minDistance: 28, maxDistance: 900, maxPolarAngle: 1.5, minPolarAngle: 0.15, rotateSpeed: 0.55, keyPanSpeed: 22, zoomSpeed: 0.8 });
  manettes.listenToKeyEvents(window);
  // les boutons : une vue par endroit, donnée par chaque quartier, plus la vue de toute la ville
  const VUES = {}, barre = $("#vues");
  const vue = (cle, nom, oeil, cible) => {
    VUES[cle] = { oeil, cible }; const b = document.createElement("button"); b.type = "button"; b.textContent = nom; b.dataset.vue = cle; barre.append(b);
  };
  vue("ville", "Toute la ville", [300, 430, 800], [10, 0, 110]);
  for (const q of QUARTIERS) {
    const [x, z] = ville.origine(q), d = ([a, h, c]) => [a + x, h, c + z];
    q.vues.forEach((v, i) => vue(q.id + (i || ""), v.nom, d(v.oeil), d(v.cible)));
  }
  barre.firstChild.after(barre.querySelector('[data-vue="plage2"]'));             // « Ma maison » juste après « Toute la ville »
  barre.children[1].after(barre.querySelector('[data-vue="aeroport"]'), barre.querySelector('[data-vue="port1"]'));      // les nouveautés en premier
  let vol = null;
  const etroit = () => Math.max(1, 1.25 / camera.aspect);           // téléphone debout : on recule
  function pose(v) {
    const c = new THREE.Vector3(...v.cible), o = new THREE.Vector3(...v.oeil).sub(c).multiplyScalar(Math.min(1.9, etroit())).add(c);
    return { o, c };
  }
  function voler(nom, duree = 2.2) {
    const { o, c } = pose(VUES[nom]);
    if (CALME) { camera.position.copy(o); manettes.target.copy(c); return; }
    vol = { t: 0, duree, o0: camera.position.clone(), c0: manettes.target.clone(), o, c };
  }
  const arreterVol = () => { vol = null; };
  toileVille.addEventListener("pointerdown", arreterVol); toileVille.addEventListener("wheel", arreterVol, { passive: true });
  document.querySelectorAll("[data-vue]").forEach((b) => b.addEventListener("click", () => { quitterLieu(true); promenade.quitter(); voler(b.dataset.vue); }));

  // ---------------------------------------------------------------- les bâtiments qui s'ouvrent
  const etat = {};                                       // hotel: true (ouvert) / false (arrêté) / rien (on ne sait pas)
  async function demanderEtat() {
    if (!SUR_PC) return;
    try { Object.assign(etat, await (await fetch("api/sites", { cache: "no-store" })).json()); } catch { /* serveur arrêté */ }
    for (const p of portes) p.lien.classList.toggle("ferme", etat[p.site.id] === false);
  }
  const portes = cliquables.map((c) => {
    const site = c.ici || sites.find((s) => s.id === c.site), lien = document.createElement("a");
    lien.className = "porte"; if (SUR_PC && !c.ici) { lien.href = site.adresse; lien.target = "_blank"; lien.rel = "noopener"; } else { lien.href = "#"; lien.setAttribute("role", "button"); } lien.dataset.site = site.id;
    lien.innerHTML = "<b></b><span></span>"; lien.firstChild.textContent = site.nom; lien.lastChild.textContent = site.phrase;
    $("#portes").append(lien);
    const boite = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    const [a, b] = c.boite.map((v) => new THREE.Vector3(...v));
    boite.applyMatrix4(c.repere.clone().multiply(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion(), b.clone().sub(a).addScalar(1.5))));
    boite.updateMatrixWorld(); boite.matrixAutoUpdate = false;       // la zone à cliquer : jamais dessinée
    const p = { site, lien, boite, point: new THREE.Vector3(...c.etiquette).applyMatrix4(c.repere), milieu: new THREE.Vector3().applyMatrix4(c.repere), repere: c.repere, entree: new THREE.Vector3(c.porte[0], 0, c.porte[1]).applyMatrix4(c.repere) };
    lien.addEventListener("click", (ev) => { if (!SUR_PC || c.ici) { ev.preventDefault(); entrerDans(site.id); } else if (etat[site.id] === false) { ev.preventDefault(); expliquer(site); } });
    lien.addEventListener("pointerenter", () => survoler(p)); lien.addEventListener("pointerleave", () => survoler(null));
    lien.addEventListener("focus", () => survoler(p)); lien.addEventListener("blur", () => survoler(null));
    return p;
  });
  function expliquer(site) {
    $("#info-nom").textContent = `${site.nom} n'est pas lancé`; $("#info-commande").textContent = site.commande;
    $("#info").showModal();
  }
  const promenade = creerPromenade({ camera, manettes, toile: toileVille, auBord, solides, ponts, arreterVol: () => { vol = null; }, quitterLieu });

  // ---------------------------------------------------------------- entrer dans les bâtiments, monter dans les manèges
  const interieurs = creerInterieurs({ matieres, temps, ciel, soleil, dome, circulation, rendu, ville: scene, get reflets() { return scene.environment; }, neigeVille: () => (meteo === "neige" ? 1 : 0), pluieVille: () => (meteo === "pluie" ? 1 : 0), embarquer: () => { quitterLieu(true); conduire(avion.engin); }, renommer: (t) => { $("#lieu").textContent = t; },
    annoncer: (t) => jeu.annoncer(t), reussir: (c) => jeu.reussir(c), acheter: (n) => jeu.acheter(n), aPeinture: (n) => jeu.aPeinture(n) });
  let lieu = null, offre = null;
  // toutes les maisons de la ville s'ouvrent : la numéro 1 est « Ma maison », les autres suivent
  maisons.forEach((m, i) => { m.id = "maison-" + (i + 2); m.nom = `la maison n° ${i + 2}`; m.inverse = m.repere.clone().invert(); m.boite = new THREE.Box3(new THREE.Vector3(-m.w / 2, 0, -m.d / 2), new THREE.Vector3(m.w / 2, m.h, m.d / 2)); m.entree = new THREE.Vector3(0, 0, m.d / 2 + 1.5).applyMatrix4(m.repere); });
  const conduite = creerConduite({ scene, matieres, camera, auBord, solides, ponts, circulation, temps });
  const avion = creerAvion({ scene, matieres, camera, auBord, solides, temps }); conduite.engins.push(avion.engin); avion.engin.passes = avion.passes;
  const averse = creerPluie({ scene, temps, camera });
  const hiver = creerHiver({ scene, matieres, temps, camera, solides }), jeu = creerJeu({ scene, matieres, temps, auBord, ponts, zone, hiver, peinture: conduite.peinture, quandNeuf: () => avion.passes.clear() });
  const habitants = creerHabitants({ scene, matieres, camera, temps, portes, solides, connus: () => jeu.amis(), parler: (id) => jeu.rencontrer(id, NOMBRE) });
  function conduire(e) { fondu(() => { if (e.id === "avion") aVole = false; promenade.conduire(e.id === "avion" ? avion.piloter() : conduite.piloter(e), e); direLieu(); }); }
  let aVole = false;
  const deco = creerDeco({ camera, manettes, toile: toileVille, promenade, rendu, matieres: () => interieurs.dedans, annoncer: (t) => jeu.annoncer(t), reussir: (c) => jeu.reussir(c) });
  const agir = $("#agir"), rideau = $("#rideau");
  // un petit fondu au noir, le temps de changer de décor
  function fondu(travail) {
    if (CALME || OPTIONS.has("fixe")) { travail(); return; }
    rideau.classList.add("ferme"); setTimeout(() => { travail(); image(0); rideau.classList.remove("ferme"); }, 260);
  }
  function entrerDans(id) { fondu(() => { lieu?.sortie?.(); deco.finir(); lieu = interieurs.ouvrir(id); promenade.entrerLieu(lieu); deco.attacher(lieu); promenade.degager(); direLieu(); rendu.shadowMap.needsUpdate = true; }); }
  function quitterLieu(tout = false) {
    const f = () => { lieu?.sortie?.(); deco.attacher(null); lieu = null; const e = promenade.engin; promenade.sortir(e ? (e.id === "avion" ? avion : conduite).descendre(e) : null); if (e?.id === "avion" && e.rentre) jeu.annoncer("✈️ L'avion est rentré tout seul à l'aéroport"); ombre.e = 0; direLieu(); };
    if (tout === true) f(); else fondu(f);
  }
  function direLieu() { $("#lieu").textContent = lieu ? lieu.nom : ""; survoler(null); offre = null; agir.hidden = true; }
  function monterDans(m) {
    fondu(() => {
      const debut = temps.value, v = new THREE.Vector3(); let avant = null;
      promenade.monter(() => { const { p, a } = m.place(debut), t = a === undefined || avant === null ? 0 : a - avant; avant = a ?? null; v.set(...p).applyMatrix4(m.repere); return [v.x, v.y, v.z, t]; }, m.place(debut).a ?? 0.35);
    });
  }
  // ce qu'on peut faire ici : le bouton le plus proche
  function chercherOffre() {
    if (promenade.monture || deco.actif) return null;
    const p = camera.position; let mieux = null;
    const propose = (d, r, texte, cle, fait) => { if (d < r && (!mieux || d / r < mieux.d)) mieux = { d: d / r, texte, cle, fait }; };
    if (lieu) {
      for (const q of lieu.points) if ((!q.ouvre || SUR_PC) && (!q.si || q.si())) propose(Math.hypot(p.x - q.x, p.z - q.z), q.r, q.texte, q.texte, () => {
        if (q.sort) quitterLieu(); else if (q.va) entrerDans(q.va); else if (q.ouvre) portes.find((x) => x.site.id === q.ouvre).lien.click(); else q.fait(camera, promenade);
      });
      return mieux;
    }
    const c = promenade.actif ? p : manettes.target, loin = !promenade.actif && camera.position.distanceTo(manettes.target) > 260 * Math.min(1.9, etroit()); if (loin) return null;
    for (const q of portes) { const o = promenade.actif ? q.entree : q.milieu; propose(Math.hypot(c.x - o.x, c.z - o.z), promenade.actif ? 18 : 60, `🚪 Entrer dans ${q.site.nom.replace(/^L'/, "l'")}`, q.site.id, () => entrerDans(q.site.id)); }
    if (promenade.actif) for (const m of maisons) propose(Math.hypot(c.x - m.entree.x, c.z - m.entree.z), 5, `🚪 Entrer dans ${m.nom}`, m.id, () => entrerDans(m.id));
    if (promenade.actif) for (const h of habitants.gens) if (!habitants.parle && Math.hypot(c.x - h.x, c.z - h.z) < 4.2) propose(0.1, 9, `💬 Parler à ${h.nom}`, h.id, () => habitants.commencer(h));
    for (const m of montures) { const e = m.repere.elements; propose(Math.hypot(c.x - e[12], c.z - e[14]), promenade.actif ? m.rayon : 40, m.nom, m.nom, () => { monterDans(m); if (m.nom.includes("roue")) jeu.reussir("roue"); }); }
    for (const e of conduite.engins) propose(Math.hypot(c.x - e.x, c.z - e.z), e.rayon[promenade.actif ? 0 : 1], e.nom, e.id, () => conduire(e));
    return mieux;
  }
  function proposer() {
    const o = vol ? null : chercherOffre(); if (o?.cle !== offre?.cle || lieu) { agir.hidden = !o; if (o) agir.textContent = o.texte; } offre = o;
  }
  agir.addEventListener("click", () => { agir.blur(); offre?.fait(); });
  addEventListener("keydown", (e) => { if (e.code === "KeyE" && !e.repeat && !e.ctrlKey && !e.metaKey && !document.querySelector("dialog[open]")) offre?.fait(); });
  let dessus = null;
  function survoler(p) {
    if (p === dessus) return;
    if (dessus) dessus.lien.classList.remove("vise");
    dessus = p; toileVille.style.cursor = p ? "pointer" : "";
    if (p) p.lien.classList.add("vise");
  }
  const rayon = new THREE.Raycaster(), souris = new THREE.Vector2(), trait = new THREE.Ray(), touche = new THREE.Vector3();
  function viser(ev) {
    if (lieu || promenade.monture) return null;
    const r = toileVille.getBoundingClientRect();
    souris.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
    rayon.setFromCamera(souris, camera);
    const t = portes.map((p) => [p, rayon.ray.intersectBox(new THREE.Box3().setFromObject(p.boite), new THREE.Vector3())]).filter((x) => x[1]);
    t.sort((x, y) => x[1].distanceTo(camera.position) - y[1].distanceTo(camera.position));
    const devant = t.length ? t[0][1].distanceTo(camera.position) : 1e9; let mieux = null;                  // une maison devant ? c'est elle qu'on choisit
    for (const m of maisons) { trait.copy(rayon.ray).applyMatrix4(m.inverse); const p = trait.intersectBox(m.boite, touche); if (p) { const d = p.applyMatrix4(m.repere).distanceTo(camera.position); if (d < devant && d < 700 && (!mieux || d < mieux.d)) mieux = { d, m }; } }
    if (mieux) return { maison: mieux.m }; return t.length ? t[0][0] : null;
  }
  let appui = null;
  toileVille.addEventListener("pointermove", (ev) => { if (ev.pointerType !== "mouse" || ev.buttons || lieu) return; const p = viser(ev); survoler(p?.lien ? p : null); if (p?.maison) toileVille.style.cursor = "pointer"; else if (!p) toileVille.style.cursor = ""; });
  toileVille.addEventListener("pointerleave", () => survoler(null));
  toileVille.addEventListener("pointerdown", (ev) => { appui = { x: ev.clientX, y: ev.clientY, t: performance.now(), b: ev.button, seul: ev.isPrimary }; });
  toileVille.addEventListener("click", (ev) => {        // un vrai clic, pas un glissé
    if (!appui || appui.b !== 0 || !appui.seul || Math.hypot(ev.clientX - appui.x, ev.clientY - appui.y) > 6 || performance.now() - appui.t > 600) return;
    const p = viser(ev); if (p?.maison) entrerDans(p.maison.id); else if (p) p.lien.click();
  });

  // ---------------------------------------------------------------- le moment : jour, soir, nuit
  const lire = (c) => { try { return localStorage.getItem(c); } catch { return null; } }, ecrire = (c, v) => { try { localStorage.setItem(c, v); } catch { /* navigation privée */ } };
  const MOMENTS = { jour: ["☀️ Jour", 0, 0], soir: ["🌇 Soir", 0.3, 1], nuit: ["🌙 Nuit", 1, 0] }, METEOS = { ete: "🌞 Été", pluie: "🌧️ Pluie", neige: "❄️ Neige" }, apres = (o, k) => { const l = Object.keys(o); return l[(l.indexOf(k) + 1) % l.length]; };
  let moment = lire("giocity-moment") || (lire("giocity-nuit") === "1" ? "nuit" : "jour"); for (const k in MOMENTS) if (OPTIONS.has(k)) moment = k; if (!MOMENTS[moment]) moment = "jour";
  const bouton = $("#nuit"), direMoment = () => { bouton.textContent = MOMENTS[apres(MOMENTS, moment)][0]; bouton.setAttribute("aria-label", "Changer le moment : " + bouton.textContent.slice(2).trim()); document.body.classList.toggle("nuit", moment === "nuit"); };
  bouton.addEventListener("click", () => { moment = apres(MOMENTS, moment); direMoment(); ecrire("giocity-moment", moment); });
  // la météo : en décembre et en janvier, la neige est là toute seule
  let meteo = lire("giocity-meteo") || { 1: "neige", 0: "ete" }[lire("giocity-neige")] || ([11, 0].includes(new Date().getMonth()) ? "neige" : "ete");
  if (OPTIONS.has("neige")) meteo = OPTIONS.get("neige") !== "0" ? "neige" : "ete"; if (OPTIONS.has("pluie")) meteo = "pluie"; if (!METEOS[meteo]) meteo = "ete";
  const flocon = $("#neige"), direMeteo = (vite) => { flocon.textContent = METEOS[apres(METEOS, meteo)]; flocon.setAttribute("aria-label", "Changer la météo : " + flocon.textContent.slice(2).trim()); hiver.regler(meteo === "neige", vite); averse.regler(meteo === "pluie", vite); rendu.shadowMap.needsUpdate = true; };
  flocon.addEventListener("click", () => { meteo = apres(METEOS, meteo); direMeteo(CALME); ecrire("giocity-meteo", meteo); });
  const viser2 = () => ({ n: MOMENTS[moment][1], s: MOMENTS[moment][2], g: meteo === "pluie" ? 1 : 0 });
  direMoment(); direMeteo(true); Object.assign(ambiance, viser2()); eclairer(ambiance.n, ambiance.s, ambiance.g);
  if (BELLE) { refleter = creerReflets(rendu, ciel, cielU, (n, s, g) => { const f = refleter; refleter = null; eclairer(n, s, g); refleter = f; }); eclairer(ambiance.n, ambiance.s, ambiance.g); }
  function changerAmbiance(dt) {
    const but = viser2(); let bouge = false; for (const k in but) { const d = but[k] - ambiance[k]; if (!d) continue; bouge = true; ambiance[k] = CALME || Math.abs(d) < 0.01 ? but[k] : ambiance[k] + Math.sign(d) * Math.min(Math.abs(d), dt / 1.4); }
    if (bouge) eclairer(ambiance.n, ambiance.s, ambiance.g);
  }
  // ---------------------------------------------------------------- la qualité et la photo 7K
  $("#qualite").textContent = QUALITES[QUALITE];
  $("#choix").append(...[["fluide", "Pour un vieux PC : simple et rapide"], ["belle", "Conseillé : reflets, relief et vraie lumière"], ["ultra", "Pour un PC avec une bonne carte graphique"]].map(([q, texte]) => {
    const b = document.createElement("button"), s = document.createElement("span"); b.type = "button"; b.dataset.qualite = q; b.append(QUALITES[q], s); s.textContent = texte; b.setAttribute("aria-pressed", String(q === QUALITE));
    b.addEventListener("click", () => { try { localStorage.setItem("giocity-qualite", q); } catch { /* rien */ } location.reload(); }); return b;
  }));
  $("#qualite").addEventListener("click", () => $("#reglages").showModal());
  let cliche = null;
  $("#photo").addEventListener("click", async () => {
    const t = $("#cliche-texte"), im = $("#cliche-image"), a = $("#cliche-lien"); im.hidden = a.hidden = true; t.textContent = "La photo se dessine…"; $("#cliche").showModal(); await new Promise((r) => setTimeout(r, 60));
    try {
      if (cliche) URL.revokeObjectURL(cliche); const n = neige.value, m = pluie.value; if (lieu && lieu.id !== "stade") neige.value = pluie.value = 0; let photo; try { photo = photo7K(rendu, lieu ? lieu.scene : scene, camera); } finally { neige.value = n; pluie.value = m; }
      cliche = URL.createObjectURL(await photo); im.src = a.href = cliche; im.hidden = false; a.hidden = !SUR_PC; t.textContent = SUR_PC ? "7168 × 4032 points. Clique sur le bouton rouge pour la garder." : "7168 × 4032 points. Clic droit sur l'image, puis « Enregistrer l'image ».";
    } catch (e) { console.error(e); t.textContent = "La photo n'a pas marché : ton PC manque peut-être de mémoire. Ferme des onglets et essaie encore."; }
    taille();
  });
  // un clic sur la petite carte : on y va
  $("#carte").addEventListener("click", (ev) => { if (promenade.monture) return; const [x, z] = jeu.surCarte(ev); promenade.quitter(); VUES.carte = { oeil: [x + 10, 62, z + 95], cible: [x, 0, z] }; voler("carte", 1.4); });

  // ---------------------------------------------------------------- la netteté s'adapte à ton PC
  const effets = ULTRA ? await creerEffets(rendu, scene, camera) : null, dessiner = (s, c) => (effets ? effets.dessiner(s, c) : rendu.render(s, c));
  let nettete = Math.min(devicePixelRatio || 1, ULTRA ? 2 : 1.5);
  function taille() {
    const w = innerWidth, h = innerHeight; rendu.setPixelRatio(nettete); rendu.setSize(w, h, false); effets?.taille(w, h, nettete);
    camera.aspect = w / h; camera.fov = w < h ? 52 : 42; camera.updateProjectionMatrix();
    const c = $("#carte").getBoundingClientRect(); if (c.width) Object.assign(coins, { haut: $("#haut").getBoundingClientRect().right + 8, x: c.left - 8, y: c.bottom + 12 });
  }
  const coins = { haut: 0, x: 0, y: 0 };
  addEventListener("resize", taille); taille();
  const mesure = { images: 0, depuis: 0, fps: 0 };
  function surveiller(ms) {
    if (!mesure.depuis) { mesure.depuis = ms; mesure.images = 0; return; }
    mesure.images++;
    if (ms - mesure.depuis < 2000) return;
    mesure.fps = mesure.images * 1000 / (ms - mesure.depuis); mesure.depuis = 0;
    if (mesure.fps < 48 && nettete > 0.7) { nettete = Math.max(0.7, nettete * 0.82); taille(); }
    else if (mesure.fps < 34 && detail.value) detail.value = 0;                       // d'abord on enlève le grain, puis les ombres
    else if (mesure.fps < 26 && soleil.castShadow) { soleil.castShadow = false; if (BELLE) jeu.annoncer("Ça rame ? Clique sur « " + QUALITES[QUALITE] + " » et choisis « Fluide »"); }
    if (OPTIONS.has("mesure")) $("#mesure").textContent = `${Math.round(mesure.fps)} images/s · netteté ${nettete.toFixed(2)} · ${rendu.info.render.calls} dessins · ${Math.round(rendu.info.render.triangles / 1000)} k triangles`;
  }

  // ---------------------------------------------------------------- à chaque image
  const ecran = new THREE.Vector3(), regard = new THREE.Vector3(), lisse = (k) => k * k * (3 - 2 * k);
  const depart = pose(VUES.centre); camera.position.copy(depart.o); manettes.target.copy(depart.c);
  if (!CALME && !OPTIONS.has("fixe")) { const v = pose(VUES.ville); camera.position.copy(v.o); manettes.target.copy(v.c); voler("centre", 5); }
  if (VUES[OPTIONS.get("vue")]) { const v = pose(VUES[OPTIONS.get("vue")]); vol = null; camera.position.copy(v.o); manettes.target.copy(v.c); }

  function image(dt) {
    ciel.position.copy(camera.position);                   // le ciel nous suit : jamais de trou noir au loin
    if (!CALME) temps.value += dt;
    changerAmbiance(dt);
    if (lieu) {                                            // dedans : on ne dessine pas la ville
      const n = neige.value, mouille = pluie.value; if (lieu.id !== "stade") neige.value = 0; pluie.value = 0;
      const p = camera.position; if (lieu.id === "stade" && lieu.etat.buts >= 3) jeu.reussir("buts"); if (lieu.id === "banque" && p.z < -13.5) jeu.reussir("coffre"); if (lieu.id === "suite" && p.z < -6.2) jeu.reussir("suite");
      if (lieu.siege) camera.position.set(...lieu.siege); promenade.avance(dt); if (lieu.siege) camera.position.set(...lieu.siege); lieu.avance(dt, camera); proposer(); if (deco.maquette) manettes.update(); dessiner(lieu.scene, camera); neige.value = n; pluie.value = mouille; return;
    }
    circulation.avance(CALME ? 0 : dt, camera.position);
    if (vol) {
      vol.t = Math.min(1, vol.t + dt / vol.duree); const k = lisse(vol.t);
      camera.position.lerpVectors(vol.o0, vol.o, k); manettes.target.lerpVectors(vol.c0, vol.c, k); if (vol.t === 1) vol = null;
    }
    if (promenade.actif) promenade.avance(dt); else {
    manettes.target.x = THREE.MathUtils.clamp(manettes.target.x, zone.min.x, zone.max.x);
    manettes.target.z = THREE.MathUtils.clamp(manettes.target.z, zone.min.y, zone.max.y);
    manettes.update(); if (camera.position.y < 3) camera.position.y = 3;
    }
    suivreOmbre();
    for (const g of groupes) { const pres = Math.hypot(camera.position.x - g.x, camera.position.y, camera.position.z - g.z) < 430; for (const o of g.petits) o.visible = pres; }
    for (const f of anime) f();
    proposer();
    const engin = promenade.engin, pos = engin || (promenade.actif ? camera.position : manettes.target), vue2 = camera.getWorldDirection(regard);
    conduite.avance(dt, engin); hiver.avance(CALME ? 0 : dt, true, rendu.getPixelRatio()); averse.avance(CALME ? 9 : dt); if (CALME) neige.value = meteo === "neige" ? 1 : 0;
    habitants.avance(dt, promenade.actif && !promenade.monture);
    const anneau = avion.anneaux(engin?.id === "avion", jeu.garde().faites.includes("anneaux")); if (anneau >= 0) { if (avion.passes.size === 6) jeu.reussir("anneaux"); else jeu.annoncer(`✨ Anneau ${avion.passes.size} sur 6`); }
    if (engin?.id === "avion") { if (engin.vol && engin.y > 25) aVole = true; if (engin.atterri) { if (aVole) { jeu.reussir("atterrir"); jeu.annoncer("🛬 Bel atterrissage, pilote !"); } aVole = false; } }
    jeu.avance(dt, { x: pos.x, z: pos.z, a: engin ? engin.a : Math.atan2(vue2.x, vue2.z), r: engin ? (engin.id === "avion" ? 0 : engin.id === "bateau" ? 6 : 3.6) : promenade.actif && !promenade.monture ? 2.4 : 0 }, engin, conduite.engins.filter((e) => e !== engin));
    if (engin) $("#vitesse").textContent = `${engin.signe || (engin.id === "bateau" ? "🚤" : "🚗")} ${Math.round(Math.abs(engin.v) * 3.6)} km/h${engin.id === "avion" ? ` · ${Math.round(engin.y)} m` : ""}`;
    const posees = [];
    for (const p of [...portes].sort((a, b) => a.point.distanceTo(camera.position) - b.point.distanceTo(camera.position))) {
      p.lien.classList.toggle("loin", p.point.distanceTo(camera.position) > 330);
      ecran.copy(p.point).project(camera); const vu = ecran.z < 1 && Math.abs(ecran.x) < 1.35 && Math.abs(ecran.y) < 1.1;
      p.lien.style.visibility = vu ? "" : "hidden";
      if (vu) {
        const m = p.lien.offsetWidth / 2 + 8, hl = p.lien.offsetHeight;
        let x = THREE.MathUtils.clamp((ecran.x + 1) / 2 * innerWidth, m, innerWidth - m), y = Math.max((1 - ecran.y) / 2 * innerHeight, hl + 12);
        if (x - m < coins.haut && y - hl < 64) y = hl + 64; if (x + m > coins.x && y - hl < coins.y) { if (coins.x - m > innerWidth / 2) x = coins.x - m; else y = coins.y + hl; }          // jamais sous les boutons ou la petite carte
                                                     // deux étiquettes au même endroit : celle de derrière monte
        for (let k = 0; k < 4; k++) for (const q of posees) if (Math.abs(q.x - x) < q.m + m - 8 && y > q.y - q.hl - 10 && y - hl < q.y + 10) y = q.y - q.hl - 12;
        if (y < hl + 4) { p.lien.style.visibility = "hidden"; continue; }
        posees.push({ x, y, m, hl });
        p.lien.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    }
    dessiner(scene, camera);
  }
  image(0); document.body.classList.add("prete");
  demanderEtat(); setInterval(() => { if (!document.hidden) demanderEtat(); }, 5000);
  window.gioCity = { avion, habitants, promenade, libre: promenade.libre, regler: (a, b) => { moment = a || moment; meteo = b || meteo; direMoment(); direMeteo(true); Object.assign(ambiance, viser2()); eclairer(ambiance.n, ambiance.s, ambiance.g); }, deco, maisons, image, scene, dessiner, photo7K, QUALITE, conduite, hiver, jeu, conduire, neige, circulation, entrerDans, quitterLieu, montures, monterDans, agir: () => offre?.fait(), get offre() { return offre?.texte; }, get lieu() { return lieu; }, promenade, auBord, voler, camera, manettes, rendu, portes, etat, mesure };   // pour bricoler dans la console (F12)
  if (OPTIONS.has("fixe")) return;
  let avant = performance.now(), debut = avant;
  rendu.setAnimationLoop((ms) => {
    if (document.hidden) { mesure.depuis = 0; avant = ms; return; }
    const dt = Math.min(0.05, Math.max(0, (ms - avant) / 1000)); avant = ms; image(dt);
    if (ms - debut > 3000) surveiller(ms);
  });
  document.addEventListener("visibilitychange", () => { mesure.depuis = 0; });
}

demarrer().catch((err) => {
  console.error(err);
  if (BELLE) {                                           // trop dur pour ce PC : on essaiera plus simple la prochaine fois
    try { localStorage.setItem("giocity-qualite", ULTRA ? "belle" : "fluide"); } catch { /* rien */ }
    $("#chargement").innerHTML = "<b>Cette qualité est trop forte pour ce PC.</b><span>Recharge la page (F5) : la ville va s'ouvrir en plus simple.</span>"; return;
  }
  $("#chargement").innerHTML = "<b>La ville ne peut pas s'afficher.</b><span>Essaie avec Chrome, Edge ou Firefox, et vérifie que « l'accélération graphique » est activée dans ses paramètres.</span>";
});
