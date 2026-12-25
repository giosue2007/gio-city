// Le mode « Décorer » : ajouter des meubles, les déplacer, les tourner, changer leur couleur, peindre les murs.
// Il marche dans les maisons et dans les autres lieux. Tout est gardé dans ton navigateur.
import * as THREE from "three";
import { COULEURS, fabriquer, MEUBLES, RAYONS } from "./meubles.js";
import { MURS, SOLS } from "./maisons.js";

const CLE = "giocity-deco", MAX = 150, TOUR = Math.PI / 4;
const borner = THREE.MathUtils.clamp;

export function creerDeco({ camera, manettes, toile, promenade, rendu, matieres, annoncer, reussir }) {
  const $ = (s) => document.querySelector(s), panneau = $("#deco"), bouton = $("#decorer"), grille = $("#deco-meubles"), onglets = $("#deco-rayons"), outils = $("#deco-outils"), vueB = $("#deco-vue");
  let lieu = null, actif = false, dessus = true, choisi = null, rayonnage = "salon", piece = 0, tire = null, avant = [], reglages = null;
  let garde = {}; try { garde = JSON.parse(localStorage.getItem(CLE)) || {}; } catch { /* navigation privée */ }

  // ---------------------------------------------------------------- poser, enlever, retenir
  const large = (m) => { const c = Math.abs(Math.cos(m.q * TOUR)), s = Math.abs(Math.sin(m.q * TOUR)), f = MEUBLES[m.code]; return [(c * f.l + s * f.p) / 2, (s * f.l + c * f.p) / 2]; };
  const boite = (m) => { const [a, b] = large(m); return [m.x - a, m.z - b, m.x + a, m.z + b]; };
  const cherche = (m) => lieu.poses.filter((s) => s !== m && MEUBLES[s.code].dessus).map((s) => [s, boite(s)]).filter(([, b]) => m.x > b[0] && m.x < b[2] && m.z > b[1] && m.z < b[3]).sort((a, b) => MEUBLES[b[0].code].dessus - MEUBLES[a[0].code].dessus)[0]?.[0];
  function placer(m) {
    const f = MEUBLES[m.code]; m.sur = f.genre === "objet" ? cherche(m) : null;
    m.g.position.set(m.x, (lieu.sol || 0) + (f.genre === "mur" ? 1.95 - f.h : m.sur ? MEUBLES[m.sur.code].dessus : f.genre === "tapis" ? 0.012 + lieu.poses.indexOf(m) % 7 * 0.002 : 0.004), m.z); m.g.rotation.y = m.q * TOUR;
  }
  function creer(code, x, z, q, c) {
    const m = { code, x, z, q: ((q % 8) + 8) % 8, c: COULEURS[c] ? c : MEUBLES[code].couleur }; m.g = fabriquer(code, m.c, matieres()); lieu.scene.add(m.g); lieu.poses.push(m); return m;
  }
  function vider() { for (const m of lieu.poses) lieu.scene.remove(m.g); lieu.poses = []; }
  function remplir({ p, m, s }) {
    vider(); for (const e of p) if (Array.isArray(e) && MEUBLES[e[0]] && e.slice(1, 4).every(Number.isFinite) && lieu.poses.length < MAX) creer(...e); lieu.poses.forEach(placer);
    lieu.pieces?.forEach((x, i) => { if (MURS[m?.[i]]) x.peindre(m[i]); if (SOLS[s?.[i]]) x.poserSol(s[i]); }); murer();
  }
  const photo = () => ({ p: lieu.poses.map((m) => [m.code, +m.x.toFixed(2), +m.z.toFixed(2), m.q, m.c]), ...(lieu.pieces ? { m: lieu.pieces.map((x) => x.mur), s: lieu.pieces.map((x) => x.sol) } : {}) });
  const memoriser = () => { avant.push(JSON.stringify(photo())); if (avant.length > 40) avant.shift(); };
  function retenir() { garde[lieu.id] = photo(); try { localStorage.setItem(CLE, JSON.stringify(garde)); } catch { /* rien */ } murer(); dire(); }
  // les meubles arrêtent le promeneur (pas les tapis, ni les petits objets)
  function murer() { lieu.solides = [...lieu.murs, ...lieu.poses.filter((m) => !["tapis", "mur", "objet"].includes(MEUBLES[m.code].genre)).map(boite)]; rendu.shadowMap.needsUpdate = true; }
  const ouvrable = (l) => !!l && !["stade", "salle"].includes(l.id);

  // chaque fois qu'on entre quelque part : on remet les meubles gardés
  function attacher(l) {
    finir(); lieu = ouvrable(l) ? l : null; avant = []; bouton.hidden = !lieu; if (!lieu || lieu.poses) return;
    lieu.murs = lieu.solides; lieu.poses = []; const g = garde[lieu.id]; remplir(Array.isArray(g?.p) ? g : { p: lieu.meubles || [] });
  }

  // ---------------------------------------------------------------- rester dans la pièce, contre les murs
  const zoneDe = (x, z) => lieu.zones.map((r) => [Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3])), r]).sort((a, b) => a[0] - b[0])[0][1];
  function ranger(m) {
    const f = MEUBLES[m.code]; if (f.genre === "mur") { accrocher(m); return; }
    const [a, b] = large(m), r = zoneDe(m.x, m.z), mettre = () => { m.x = r[2] - r[0] > 2 * a ? borner(m.x, r[0] + a + 0.09, r[2] - a - 0.09) : (r[0] + r[2]) / 2; m.z = r[3] - r[1] > 2 * b ? borner(m.z, r[1] + b + 0.09, r[3] - b - 0.09) : (r[1] + r[3]) / 2; };
    mettre(); if (f.genre) return;
    for (let k = 0; k < 4; k++) { let bouge = false;                       // on le pousse hors des murs, par le chemin le plus court
      for (const s of lieu.murs) { const e = [m.x + a - s[0], s[2] - m.x + a, m.z + b - s[1], s[3] - m.z + b], n = Math.min(...e); if (n <= 0.001) continue; const i = e.indexOf(n); if (i === 0) m.x -= n; else if (i === 1) m.x += n; else if (i === 2) m.z -= n; else m.z += n; bouge = true; }
      mettre(); if (!bouge) break; }
  }
  // un tableau ou une horloge : on l'accroche au mur le plus proche
  function accrocher(m) {
    const l = MEUBLES[m.code].l / 2, faces = [], e = 0.025; const r = zoneDe(m.x, m.z), k = lieu.pieces ? 0.09 : 0.02;
    faces.push([r[0] + k, r[1], r[3], 2], [r[2] - k, r[1], r[3], 6], [r[1] + k, r[0], r[2], 0], [r[3] - k, r[0], r[2], 4]);
    if (lieu.pieces) for (const s of lieu.murs) { const v = s[3] - s[1] > s[2] - s[0]; if (Math.min(s[2] - s[0], s[3] - s[1]) > 0.3 || Math.max(s[2] - s[0], s[3] - s[1]) < 2 * l) continue; if (v) faces.push([s[2] + 0.013, s[1], s[3], 2], [s[0] - 0.013, s[1], s[3], 6]); else faces.push([s[3] + 0.013, s[0], s[2], 0], [s[1] - 0.013, s[0], s[2], 4]); }
    let mieux = null; for (const [p, u0, u1, q] of faces) { const debout = q === 2 || q === 6, u = borner(debout ? m.z : m.x, u0 + l, u1 - l), d = Math.hypot((debout ? m.x : m.z) - p, u - (debout ? m.z : m.x)), sens = q === 2 || q === 0 ? 1 : -1; if (((debout ? m.x : m.z) - p) * sens < -0.12) continue; if (!mieux || d < mieux.d) mieux = { d, q, x: debout ? p + e * sens : u, z: debout ? u : p + e * sens }; }
    if (mieux) { m.x = mieux.x; m.z = mieux.z; m.q = mieux.q; }
  }
  const touche = (a, b) => a[0] < b[2] - 0.02 && a[2] > b[0] + 0.02 && a[1] < b[3] - 0.02 && a[3] > b[1] + 0.02;
  function ajouter(code, modele = null) {
    if (lieu.poses.length >= MAX) { annoncer(`C'est plein : ${MAX} meubles au maximum`); return; }
    memoriser(); const f = MEUBLES[code]; let cx, cz;
    if (dessus) { cx = manettes.target.x; cz = manettes.target.z; } else { const a = promenade.etat.angle; cx = camera.position.x - Math.sin(a) * 2.4; cz = camera.position.z - Math.cos(a) * 2.4; }
    if (modele) { cx = modele.x; cz = modele.z; } else if (lieu.pieces) { const r = lieu.pieces[piece].rect; if (dessus) { cx = (r[0] + r[2]) / 2; cz = (r[1] + r[3]) / 2; } }
    const m = creer(code, cx, cz, modele ? modele.q : 0, modele ? modele.c : f.couleur), autres = lieu.poses.filter((s) => s !== m && !["tapis", "mur", "objet"].includes(MEUBLES[s.code].genre)).map(boite); m.x = cx; m.z = cz; ranger(m);
    if (!f.genre) for (let k = 0, d = [m.x, m.z]; k < 420; k++) { const b = boite(m); if (!autres.some((s) => touche(b, s))) break; const a = k * 2.4, l = 0.22 * Math.sqrt(k); m.x = d[0] + Math.cos(a) * l; m.z = d[1] + Math.sin(a) * l; ranger(m); if (k === 419) { [m.x, m.z] = d; ranger(m); } }
    if (f.genre === "objet") { const s = lieu.poses.filter((s) => MEUBLES[s.code].dessus && !lieu.poses.some((o) => o.sur === s)).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz))[0]; if (s && Math.hypot(s.x - cx, s.z - cz) < 4) { m.x = s.x; m.z = s.z; } }
    lieu.poses.forEach(placer); choisir(m); retenir(); if (!modele && lieu.poses.filter((x) => x.neuf).length < 5) { m.neuf = true; if (lieu.poses.filter((x) => x.neuf).length === 5) reussir("deco"); }
  }
  function enlever() { if (!choisi) return; memoriser(); lieu.scene.remove(choisi.g); lieu.poses.splice(lieu.poses.indexOf(choisi), 1); choisir(null); lieu.poses.forEach(placer); retenir(); }
  // ce qui est posé dessus suit le meuble
  const charge = (m) => lieu.poses.filter((s) => s.sur === m).map((s) => ({ s, dx: s.x - m.x, dz: s.z - m.z }));
  function tourner(k) {
    const m = choisi; if (!m || MEUBLES[m.code].genre === "mur") return; memoriser(); const c = charge(m); m.q = (m.q + k + 8) % 8; ranger(m); placer(m); const a = k * TOUR, co = Math.cos(a), si = Math.sin(a);
    for (const { s, dx, dz } of c) { s.x = m.x + dx * co + dz * si; s.z = m.z - dx * si + dz * co; s.q = (s.q + k + 8) % 8; placer(s); } entourer(); retenir();
  }
  function teinter(c) { const m = choisi; if (!m) return; memoriser(); lieu.scene.remove(m.g); m.c = c; m.g = fabriquer(m.code, c, matieres()); lieu.scene.add(m.g); placer(m); retenir(); }
  function bouger(m, x, z, c = charge(m)) { m.x = x; m.z = z; ranger(m); placer(m); for (const { s, dx, dz } of c) { s.x = m.x + dx; s.z = m.z + dz; placer(s); } entourer(); rendu.shadowMap.needsUpdate = true; }
  function defaire() { const d = avant.pop(); if (!d) return; choisir(null); remplir(JSON.parse(d)); retenir(); }

  // ---------------------------------------------------------------- le cadre jaune autour du meuble choisi
  const cadre = new THREE.Group(), traits = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), new THREE.LineBasicMaterial({ color: "#ffb300", depthTest: false, transparent: true })), socle = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffb300", transparent: true, opacity: 0.4, depthWrite: false }));
  traits.renderOrder = 9; socle.position.y = 0.03; cadre.add(traits, socle);
  function entourer() {
    if (!choisi) { cadre.removeFromParent(); return; } const f = MEUBLES[choisi.code]; if (cadre.parent !== lieu.scene) lieu.scene.add(cadre);
    cadre.position.copy(choisi.g.position); cadre.rotation.y = choisi.q * TOUR; traits.scale.set(f.l + 0.06, Math.max(0.05, f.h + 0.03), f.p + 0.06); socle.scale.set(f.l + 0.22, 1, f.p + 0.22); socle.visible = f.genre !== "mur";
  }
  function choisir(m) { choisi = m; entourer(); dire(); }

  // ---------------------------------------------------------------- la souris et le doigt
  const rayon = new THREE.Raycaster(), souris = new THREE.Vector2(), plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), P = new THREE.Vector3(), B = new THREE.Box3();
  const viserRayon = (ev) => { const r = toile.getBoundingClientRect(); souris.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); rayon.setFromCamera(souris, camera); };
  const auSol = (h) => { plan.constant = -h; return rayon.ray.intersectPlane(plan, P); };
  function dessous(ev) {
    viserRayon(ev); let mieux = null; for (const m of lieu.poses) { const b = boite(m), f = MEUBLES[m.code], y = m.g.position.y, g = f.genre === "objet" ? 0.06 : 0; B.min.set(b[0] - g, y, b[1] - g); B.max.set(b[2] + g, y + Math.max(0.03, f.h), b[3] + g); const p = rayon.ray.intersectBox(B, P); if (!p) continue; const d = p.distanceTo(camera.position) + (f.genre === "tapis" ? 4 : f.genre === "objet" ? -0.8 : 0); if (!mieux || d < mieux.d) mieux = { d, m, p: p.clone() }; } return mieux;
  }
  addEventListener("pointerdown", (ev) => {
    if (!actif || ev.target !== toile || ev.button || !ev.isPrimary) return; const v = dessous(ev);
    if (!v) { tire = { vide: true, x: ev.clientX, y: ev.clientY }; return; }                          // dans le vide : on tourne la vue
    ev.stopPropagation(); ev.preventDefault(); toile.setPointerCapture?.(ev.pointerId); choisir(v.m); const h = Math.min(v.p.y, 1.2), s = auSol(h); tire = { m: v.m, h, dx: s ? v.m.x - s.x : 0, dz: s ? v.m.z - s.z : 0, c: charge(v.m), bouge: false, x: ev.clientX, y: ev.clientY };
  }, true);
  addEventListener("pointermove", (ev) => {
    if (!actif) return; if (!tire) { if (ev.target === toile && ev.pointerType === "mouse" && !ev.buttons) toile.style.cursor = dessous(ev) ? "grab" : ""; return; } if (tire.vide) return; ev.stopPropagation();
    if (!tire.bouge) { if (Math.hypot(ev.clientX - tire.x, ev.clientY - tire.y) < 4) return; memoriser(); tire.bouge = true; toile.style.cursor = "grabbing"; }
    viserRayon(ev); const s = auSol(tire.h); if (!s || s.distanceTo(camera.position) > 90) return; bouger(tire.m, Math.round((s.x + tire.dx) * 20) / 20, Math.round((s.z + tire.dz) * 20) / 20, tire.c);
  }, true);
  for (const e of ["pointerup", "pointercancel"]) addEventListener(e, (ev) => {
    if (!tire) return; const t = tire; tire = null; toile.style.cursor = ""; if (t.vide) { if (e === "pointerup" && Math.hypot(ev.clientX - t.x, ev.clientY - t.y) < 5) { viserRayon(ev); const s = auSol(0), i = s && lieu?.pieces ? lieu.pieces.findIndex(({ rect: r }) => s.x > r[0] && s.x < r[2] && s.z > r[1] && s.z < r[3]) : -1; if (i >= 0) piece = i; choisir(null); if (rayonnage === "murs") montrer(); } return; }
    if (t.bouge) { lieu.poses.forEach(placer); entourer(); retenir(); }
  }, true);
  addEventListener("keydown", (ev) => {
    if (!actif || document.querySelector("dialog[open]")) return; const fleche = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key], stop = () => { ev.preventDefault(); ev.stopPropagation(); };
    if (ev.key === "Escape") { stop(); if (choisi) choisir(null); else finir(); } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { stop(); defaire(); } else if (!choisi || ev.ctrlKey || ev.metaKey) return;
    else if (fleche) { stop(); if (!ev.repeat) memoriser(); bouger(choisi, choisi.x + fleche[0] * 0.1, choisi.z + fleche[1] * 0.1); retenir(); } else if (ev.key.toLowerCase() === "r") { stop(); tourner(ev.shiftKey ? -1 : 1); } else if (ev.key === "Delete" || ev.key === "Backspace") { stop(); enlever(); }
  }, true);

  // ---------------------------------------------------------------- le panneau
  const b = (texte, fait, classe = "", titre = "") => { const e = document.createElement("button"); e.type = "button"; e.textContent = texte; if (classe) e.className = classe; if (titre) { e.title = titre; e.setAttribute("aria-label", titre); } e.addEventListener("click", fait); return e; };
  const pastille = (coul, nom, pris, fait) => { const e = b("", fait, "pastille", nom); e.style.background = coul; e.setAttribute("aria-pressed", String(pris)); return e; };
  function montrer() {
    const liste = [...RAYONS, ...(lieu.pieces ? [["murs", "🎨 Murs et sols"]] : [])]; if (!liste.some((r) => r[0] === rayonnage)) rayonnage = "salon";
    onglets.replaceChildren(...liste.map(([c, nom]) => { const e = b(nom, () => { rayonnage = c; montrer(); }); e.setAttribute("aria-pressed", String(c === rayonnage)); return e; }));
    if (rayonnage !== "murs") { grille.className = ""; grille.replaceChildren(...Object.values(MEUBLES).filter((m) => m.piece === rayonnage).map((m) => { const e = b("", () => ajouter(m.code), "", "Ajouter : " + m.nom), s = document.createElement("span"), t = document.createElement("b"); s.textContent = m.emoji; s.setAttribute("aria-hidden", "true"); t.textContent = m.nom; e.append(s, t); return e; })); return; }
    const p = lieu.pieces[piece], titre = (t) => { const e = document.createElement("h3"); e.textContent = t; return e; }, rang = (...x) => { const e = document.createElement("div"); e.className = "rang"; e.append(...x); return e; }; grille.className = "peinture";
    const change = (f) => { memoriser(); f(); retenir(); montrer(); };
    grille.replaceChildren(titre("Quelle pièce ?"), rang(...lieu.pieces.map((x, i) => { const e = b(x.nom, () => { piece = i; montrer(); }, "choix"); e.setAttribute("aria-pressed", String(i === piece)); return e; })), titre("Les murs"), rang(...MURS.map((c, i) => pastille(c, "Couleur des murs " + (i + 1), i === p.mur, () => change(() => p.peindre(i))))), titre("Le sol"), rang(...SOLS.map(([nom], i) => { const e = b(nom, () => change(() => p.poserSol(i)), "choix"); e.setAttribute("aria-pressed", String(i === p.sol)); return e; })));
  }
  function dire() {
    if (!actif) return; $("#deco-defaire").disabled = !avant.length; outils.hidden = !choisi; if (!choisi) return; const f = MEUBLES[choisi.code]; $("#deco-choisi").textContent = `${f.emoji} ${f.nom}`;
    for (const e of ["#deco-gauche", "#deco-droite"]) $(e).hidden = f.genre === "mur"; $("#deco-couleurs").replaceChildren(...COULEURS.map(([nom, c], i) => pastille(c, "Couleur : " + nom, i === choisi.c, () => teinter(i))));
  }
  bouton.addEventListener("click", () => { bouton.blur(); commencer(); }); $("#deco-fini").addEventListener("click", () => finir()); vueB.addEventListener("click", () => regarder(!dessus));
  $("#deco-gauche").addEventListener("click", () => tourner(1)); $("#deco-droite").addEventListener("click", () => tourner(-1)); $("#deco-copie").addEventListener("click", () => { if (choisi) ajouter(choisi.code, choisi); }); $("#deco-enlever").addEventListener("click", enlever); $("#deco-defaire").addEventListener("click", defaire);
  $("#deco-remettre").addEventListener("click", () => { memoriser(); choisir(null); lieu.styler?.(); vider(); remplir({ p: lieu.meubles || [] }); retenir(); if (rayonnage === "murs") montrer(); annoncer("C'est remis comme au début. ↩️ pour annuler"); });
  $("#deco-vider").addEventListener("click", () => { memoriser(); choisir(null); vider(); retenir(); annoncer("Tout est vide : à toi de jouer ! ↩️ pour annuler"); });

  // ---------------------------------------------------------------- la vue d'en haut, comme une maquette
  const coupe = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  function cadrer() {                                    // le panneau prend de la place : la maquette se met à côté
    const large = innerWidth > 760, r = panneau.getBoundingClientRect(); if (large) camera.setViewOffset(innerWidth, innerHeight, -(r.right) / 2, 0, innerWidth, innerHeight); else camera.setViewOffset(innerWidth, innerHeight, 0, (innerHeight - r.top) / 2, innerWidth, innerHeight);
  }
  function regarder(haut) {
    dessus = haut; vueB.textContent = haut ? "👀 À hauteur des yeux" : "🏠 Vue d'en haut"; promenade.etat.maquette = haut; if (lieu.toit) lieu.toit.visible = !haut; else rendu.clippingPlanes = haut ? [coupe] : []; coupe.constant = 3 + (lieu.sol || 0); manettes.enabled = haut; rendu.shadowMap.needsUpdate = true;
    if (!haut) { camera.clearViewOffset(); if (reglages) camera.position.copy(reglages.oeil); promenade.degager(); return; }
    const z = lieu.zones.reduce((a, r) => [Math.min(a[0], r[0]), Math.min(a[1], r[1]), Math.max(a[2], r[2]), Math.max(a[3], r[3])]), l = z[2] - z[0], p = z[3] - z[1], cote = innerWidth > 760 ? (innerWidth - 330) / innerHeight : innerWidth / (innerHeight * 0.56), t = Math.tan(camera.fov * Math.PI / 360) * (innerWidth > 760 ? 1 : 0.56), d = Math.max(p * 0.62, l * 0.6 / cote) / t * 1.1;
    manettes.target.set((z[0] + z[2]) / 2, 0, (z[1] + z[3]) / 2); camera.position.set(manettes.target.x, d * 0.86, manettes.target.z + d * 0.52); cadrer(); manettes.update();
  }
  function commencer() {
    if (!lieu || actif) return; actif = true; reglages = { oeil: camera.position.clone(), min: manettes.minDistance, max: manettes.maxDistance, polaire: manettes.maxPolarAngle };
    Object.assign(manettes, { minDistance: 3, maxDistance: 70, maxPolarAngle: 1.25 }); document.body.classList.add("decore"); panneau.hidden = false; montrer(); choisir(null); regarder(true); if (lieu.pieces) reussir("maison"); $("#deco-fini").focus({ preventScroll: true });
  }
  function finir() {
    if (!actif) return; choisir(null); if (dessus) regarder(false); actif = false; Object.assign(manettes, { minDistance: reglages.min, maxDistance: reglages.max, maxPolarAngle: reglages.polaire, enabled: false }); reglages = null; tire = null; panneau.hidden = true; outils.hidden = true; document.body.classList.remove("decore"); toile.style.cursor = "";
  }
  addEventListener("resize", () => { if (actif && dessus) cadrer(); });
  return { attacher, commencer, finir, get actif() { return actif; }, get maquette() { return actif && dessus; }, get choisi() { return choisi; }, ajouter, choisir, tourner, teinter, enlever, defaire, regarder, bouger, MEUBLES, get lieu() { return lieu; } };
}
