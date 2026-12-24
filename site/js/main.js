// Gio City : la scène, la lumière, la caméra, et les clics qui ouvrent tes sites.
import * as THREE from "three";
import { OrbitControls } from "../vendor/jsm/OrbitControls.js";
import { balayage, chargerPolice, Chantier, creerMatieres, nuit } from "./kit.js";
import { Circulation } from "./circulation.js";
import { CASE, QUARTIERS } from "./quartiers/index.js";

const $ = (s) => document.querySelector(s);
const OPTIONS = new URLSearchParams(location.search);
const CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
const temps = { value: 0 };

async function demarrer() {
  const [sites] = await Promise.all([fetch("sites.json").then((r) => r.json()), chargerPolice()]);
  for (const s of sites) s.adresse = `http://127.0.0.1:${s.port}/`;

  // ---------------------------------------------------------------- le moteur
  const toileVille = $("#ville");
  const rendu = new THREE.WebGLRenderer({ canvas: toileVille, antialias: true, powerPreference: "high-performance" });
  rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12;
  rendu.shadowMap.enabled = true; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
  rendu.shadowMap.autoUpdate = false;                    // la ville ne bouge pas : une seule fois suffit
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 2, 4000);
  scene.fog = new THREE.Fog(0xbfe0ec, 500, 1900);

  // ---------------------------------------------------------------- construire les quartiers
  const matieres = creerMatieres(), circulation = new Circulation(scene, matieres);
  const ville = { temps, circulation, origine: (q) => [q.case[0] * CASE, q.case[1] * CASE],
    voisin: (q, dx, dz) => QUARTIERS.some((v) => v.case[0] === q.case[0] + dx && v.case[1] === q.case[1] + dz) };
  const anime = [], cliquables = [], zone = new THREE.Box2();
  for (const q of QUARTIERS) {
    const [x, z] = ville.origine(q), ch = new Chantier(matieres);
    ch.dans(x, z, 0, () => q.construire(ch, ville));
    const g = ch.finir(scene);
    g.name = q.id; anime.push(...ch.anime); cliquables.push(...ch.cliquables);
    zone.expandByPoint(new THREE.Vector2(x - CASE / 2, z - CASE / 2)); zone.expandByPoint(new THREE.Vector2(x + CASE / 2, z + CASE / 2));
  }
  circulation.finir();

  // ---------------------------------------------------------------- l'île, la mer, le ciel
  const milieu = zone.getCenter(new THREE.Vector2()), moitie = zone.getSize(new THREE.Vector2()).multiplyScalar(0.5);
  const ile = new THREE.Mesh(balayage(moitie.x + 95, moitie.y + 95, 90, [[0, -5, "#cdb57e"], [-45, -0.6, "#f1dca8"], [-62, -0.25, "#f4e2b4"], [-64, -0.15, "#8fbf6a"]], { fond: true, coin: 12 }), matieres.uni);
  ile.position.set(milieu.x, 0, milieu.y); ile.receiveShadow = true; scene.add(ile);

  const mer = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { t: temps, n: nuit, ile: { value: new THREE.Vector4(milieu.x, milieu.y, moitie.x + 66, moitie.y + 66) }, brume: { value: scene.fog.color } },
    vertexShader: "varying vec3 p; void main(){ vec4 m = modelMatrix * vec4(position, 1.); p = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }",
    fragmentShader: `varying vec3 p; uniform float t, n; uniform vec4 ile; uniform vec3 brume;
      void main(){ vec2 d2 = abs(p.xz - ile.xy) - ile.zw + 62.; float d = length(max(d2, 0.)) + min(max(d2.x, d2.y), 0.) - 62.;
        float loin = length(p - cameraPosition), f = 1. - smoothstep(300., 1100., loin);
        float v = sin(p.x * .09 + t * .9 + sin(p.z * .05)) + sin(p.z * .13 - t * 1.1 + sin(p.x * .07)) ;
        vec3 c = mix(vec3(.12, .62, .66), vec3(.02, .25, .42), smoothstep(0., 170., d));
        c += v * .018 * f;
        float ecume = smoothstep(.55, 1., sin(d * .33 - t * .8 + sin(p.x * .11 + p.z * .09) * .9)) * (1. - smoothstep(2., 26., d));
        c = mix(c, vec3(.93, .98, .97), ecume * .7);
        c = mix(c, c * vec3(.1, .17, .3), n);
        c = mix(c, brume, smoothstep(500., 1900., loin));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  mer.position.y = -1.4; scene.add(mer);

  const HAUT = [new THREE.Color("#3f9fd8"), new THREE.Color("#040b1e")], BAS = [new THREE.Color("#cfeaf2"), new THREE.Color("#1b2f55")];
  const cielU = { haut: { value: new THREE.Color() }, bas: { value: scene.fog.color }, n: nuit };
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(3200, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: cielU,
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 d; uniform vec3 haut, bas; uniform float n;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.71))) * 43758.5); }
      void main(){ vec3 v = normalize(d); vec3 c = mix(bas, haut, smoothstep(0., .55, v.y));
        vec3 k = v * 160., g = floor(k); float e = step(.996, h(g)) * smoothstep(.45, .1, length(fract(k) - .5));
        c += e * n * smoothstep(.02, .2, v.y);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  ciel.renderOrder = -1; scene.add(ciel);

  // ---------------------------------------------------------------- le soleil (et la lune)
  const dome = new THREE.HemisphereLight(), soleil = new THREE.DirectionalLight();
  const e = Math.max(moitie.x, moitie.y) * 1.32, loin = e / 264;       // plus la ville est grande, plus le soleil est loin
  soleil.position.set(milieu.x - 190 * loin, 260 * loin, milieu.y + 170 * loin); soleil.target.position.set(milieu.x, 0, milieu.y);
  soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048);
  Object.assign(soleil.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: 20, far: 900 * loin });
  soleil.shadow.bias = -0.0006; soleil.shadow.normalBias = 0.5;
  scene.add(dome, soleil, soleil.target);
  const melange = (o, a, b, k) => o.set(a).lerp(teinte.set(b), k), teinte = new THREE.Color();
  function eclairer(n) {
    nuit.value = n; matieres.regler(n);
    melange(soleil.color, "#fff0d2", "#8fa9ff", n); soleil.intensity = 3.1 - 2.5 * n;
    melange(dome.color, "#e6f5ff", "#5a74b8", n); melange(dome.groundColor, "#d9b98c", "#20304f", n); dome.intensity = 1.55 - 0.75 * n;
    scene.fog.color.copy(BAS[0]).lerp(BAS[1], n); cielU.haut.value.copy(HAUT[0]).lerp(HAUT[1], n);
  }

  // ---------------------------------------------------------------- la caméra
  const manettes = new OrbitControls(camera, toileVille);
  Object.assign(manettes, { enableDamping: true, dampingFactor: 0.08, screenSpacePanning: false, minDistance: 28, maxDistance: 620, maxPolarAngle: 1.5, minPolarAngle: 0.15, rotateSpeed: 0.55, keyPanSpeed: 22, zoomSpeed: 0.8 });
  manettes.listenToKeyEvents(window);
  const VUES = {
    place: { oeil: [0, 47, 178], cible: [0, 8, -8] },
    hotel: { oeil: [44, 32, 8], cible: [0, 17, -125] },
    stade: { oeil: [22, 58, 118], cible: [128, 6, 0] },
    ville: { oeil: [210, 215, 345], cible: [0, 0, 0] },
  };
  let vol = null;
  const etroit = () => Math.max(1, 1.25 / camera.aspect);           // téléphone debout : on recule
  function pose(v) {
    const c = new THREE.Vector3(...v.cible), o = new THREE.Vector3(...v.oeil).sub(c).multiplyScalar(Math.min(1.9, etroit())).add(c);
    return { o, c };
  }
  function voler(nom, duree = 1.8) {
    const { o, c } = pose(VUES[nom]);
    if (CALME) { camera.position.copy(o); manettes.target.copy(c); return; }
    vol = { t: 0, duree, o0: camera.position.clone(), c0: manettes.target.clone(), o, c };
  }
  const arreterVol = () => { vol = null; };
  toileVille.addEventListener("pointerdown", arreterVol); toileVille.addEventListener("wheel", arreterVol, { passive: true });
  document.querySelectorAll("[data-vue]").forEach((b) => b.addEventListener("click", () => voler(b.dataset.vue)));

  // ---------------------------------------------------------------- les bâtiments qui s'ouvrent
  const etat = {};                                       // hotel: true (ouvert) / false (arrêté) / rien (on ne sait pas)
  async function demanderEtat() {
    try { Object.assign(etat, await (await fetch("api/sites", { cache: "no-store" })).json()); } catch { /* serveur arrêté */ }
    for (const p of portes) p.lien.classList.toggle("ferme", etat[p.site.id] === false);
  }
  const portes = cliquables.map((c) => {
    const site = sites.find((s) => s.id === c.site), lien = document.createElement("a");
    lien.className = "porte"; lien.href = site.adresse; lien.target = "_blank"; lien.rel = "noopener"; lien.dataset.site = site.id;
    lien.innerHTML = "<b></b><span></span>"; lien.firstChild.textContent = site.nom; lien.lastChild.textContent = site.phrase;
    $("#portes").append(lien);
    const boite = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
    const [a, b] = c.boite.map((v) => new THREE.Vector3(...v));
    boite.applyMatrix4(c.repere.clone().multiply(new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion(), b.clone().sub(a).addScalar(1.5))));
    boite.updateMatrixWorld(); boite.matrixAutoUpdate = false;       // la zone à cliquer : jamais dessinée
    const p = { site, lien, boite, point: new THREE.Vector3(...c.etiquette).applyMatrix4(c.repere) };
    lien.addEventListener("click", (ev) => { if (etat[site.id] === false) { ev.preventDefault(); expliquer(site); } });
    lien.addEventListener("pointerenter", () => survoler(p)); lien.addEventListener("pointerleave", () => survoler(null));
    lien.addEventListener("focus", () => survoler(p)); lien.addEventListener("blur", () => survoler(null));
    return p;
  });
  function expliquer(site) {
    $("#info-nom").textContent = `${site.nom} n'est pas lancé`; $("#info-commande").textContent = site.commande;
    $("#info").showModal();
  }
  let dessus = null;
  function survoler(p) {
    if (p === dessus) return;
    if (dessus) dessus.lien.classList.remove("vise");
    dessus = p; toileVille.style.cursor = p ? "pointer" : "";
    if (p) p.lien.classList.add("vise");
  }
  const rayon = new THREE.Raycaster(), souris = new THREE.Vector2();
  function viser(ev) {
    const r = toileVille.getBoundingClientRect();
    souris.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2);
    rayon.setFromCamera(souris, camera);
    const t = portes.map((p) => [p, rayon.ray.intersectBox(new THREE.Box3().setFromObject(p.boite), new THREE.Vector3())]).filter((x) => x[1]);
    t.sort((x, y) => x[1].distanceTo(camera.position) - y[1].distanceTo(camera.position));
    return t.length ? t[0][0] : null;
  }
  let appui = null;
  toileVille.addEventListener("pointermove", (ev) => { if (ev.pointerType === "mouse" && !ev.buttons) survoler(viser(ev)); });
  toileVille.addEventListener("pointerleave", () => survoler(null));
  toileVille.addEventListener("pointerdown", (ev) => { appui = { x: ev.clientX, y: ev.clientY, t: performance.now(), b: ev.button, seul: ev.isPrimary }; });
  toileVille.addEventListener("click", (ev) => {        // un vrai clic, pas un glissé
    if (!appui || appui.b !== 0 || !appui.seul || Math.hypot(ev.clientX - appui.x, ev.clientY - appui.y) > 6 || performance.now() - appui.t > 600) return;
    const p = viser(ev); if (p) p.lien.click();
  });

  // ---------------------------------------------------------------- jour / nuit
  let versNuit = OPTIONS.has("nuit") ? 1 : 0;
  try { if (!OPTIONS.has("nuit") && localStorage.getItem("giocity-nuit") === "1") versNuit = 1; } catch { /* navigation privée */ }
  const bouton = $("#nuit");
  const direNuit = () => { bouton.setAttribute("aria-pressed", String(!!versNuit)); bouton.textContent = versNuit ? "☀️ Jour" : "🌙 Nuit"; document.body.classList.toggle("nuit", !!versNuit); };
  bouton.addEventListener("click", () => { versNuit = versNuit ? 0 : 1; direNuit(); try { localStorage.setItem("giocity-nuit", String(versNuit)); } catch { /* rien */ } });
  direNuit(); eclairer(versNuit);

  // ---------------------------------------------------------------- la netteté s'adapte à ton PC
  let nettete = Math.min(devicePixelRatio || 1, 1.5);
  function taille() {
    const w = innerWidth, h = innerHeight; rendu.setPixelRatio(nettete); rendu.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w < h ? 52 : 42; camera.updateProjectionMatrix();
  }
  addEventListener("resize", taille); taille();
  const mesure = { images: 0, depuis: 0, fps: 0 };
  function surveiller(ms) {
    if (!mesure.depuis) { mesure.depuis = ms; mesure.images = 0; return; }
    mesure.images++;
    if (ms - mesure.depuis < 2000) return;
    mesure.fps = mesure.images * 1000 / (ms - mesure.depuis); mesure.depuis = 0;
    if (mesure.fps < 48 && nettete > 0.7) { nettete = Math.max(0.7, nettete * 0.82); taille(); }
    else if (mesure.fps < 26 && soleil.castShadow) soleil.castShadow = false;
    if (OPTIONS.has("mesure")) $("#mesure").textContent = `${Math.round(mesure.fps)} images/s · netteté ${nettete.toFixed(2)} · ${rendu.info.render.calls} dessins · ${Math.round(rendu.info.render.triangles / 1000)} k triangles`;
  }

  // ---------------------------------------------------------------- à chaque image
  const ecran = new THREE.Vector3(), lisse = (k) => k * k * (3 - 2 * k);
  const depart = pose(VUES.place); camera.position.copy(depart.o); manettes.target.copy(depart.c);
  if (!CALME && !OPTIONS.has("fixe")) { const v = pose(VUES.ville); camera.position.copy(v.o); manettes.target.copy(v.c); voler("place", 4.5); }
  if (VUES[OPTIONS.get("vue")]) { const v = pose(VUES[OPTIONS.get("vue")]); vol = null; camera.position.copy(v.o); manettes.target.copy(v.c); }

  function image(dt) {
    if (!CALME) { temps.value += dt; circulation.avance(dt); }
    if (vol) {
      vol.t = Math.min(1, vol.t + dt / vol.duree); const k = lisse(vol.t);
      camera.position.lerpVectors(vol.o0, vol.o, k); manettes.target.lerpVectors(vol.c0, vol.c, k); if (vol.t === 1) vol = null;
    }
    manettes.target.x = THREE.MathUtils.clamp(manettes.target.x, zone.min.x, zone.max.x);
    manettes.target.z = THREE.MathUtils.clamp(manettes.target.z, zone.min.y, zone.max.y);
    manettes.update(); if (camera.position.y < 3) camera.position.y = 3;
    if (nuit.value !== versNuit) { const d = versNuit - nuit.value; eclairer(CALME || Math.abs(d) < 0.01 ? versNuit : nuit.value + Math.sign(d) * Math.min(Math.abs(d), dt / 1.4)); }
    for (const f of anime) f();
    for (const p of portes) {
      ecran.copy(p.point).project(camera); const vu = ecran.z < 1 && Math.abs(ecran.x) < 1.35 && Math.abs(ecran.y) < 1.1;
      p.lien.style.visibility = vu ? "" : "hidden";
      if (vu) {
        const m = p.lien.offsetWidth / 2 + 8, x = THREE.MathUtils.clamp((ecran.x + 1) / 2 * innerWidth, m, innerWidth - m), y = Math.max((1 - ecran.y) / 2 * innerHeight, p.lien.offsetHeight + 62);
        p.lien.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    }
    rendu.render(scene, camera);
  }
  rendu.shadowMap.needsUpdate = true;
  image(0); document.body.classList.add("prete");
  demanderEtat(); setInterval(() => { if (!document.hidden) demanderEtat(); }, 5000);
  window.gioCity = { image, voler, camera, manettes, rendu, portes, etat, mesure };          // pour bricoler dans la console (F12)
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
  $("#chargement").innerHTML = "<b>La ville ne peut pas s'afficher.</b><span>Essaie avec Chrome, Edge ou Firefox, et vérifie que « l'accélération graphique » est activée dans ses paramètres.</span>";
});
