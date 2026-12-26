// Se promener à pied : la caméra à hauteur des yeux. Les murs et l'eau arrêtent.
export function creerPromenade({ camera, manettes, toile, auBord, solides, ponts, arreterVol, quitterLieu }) {
  const $ = (s) => document.querySelector(s), bouton = $("#marcher"), pave = $("#pave");
  const etat = { actif: false, angle: 0, pente: 0, touches: new Set(), pas: 0, lieu: null, monture: null, avant: null, engin: null, regard: { angle: 0, pente: 0, tenu: false } };
  const dans = (r, x, z, m) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
  const libre = (x, z) => (etat.lieu ? etat.lieu.zones.some((s) => dans(s, x, z, -0.45)) && !etat.lieu.solides.some((s) => dans(s, x, z, 0.35)) : libreDehors(x, z));
  const libreDehors = (x, z) => !solides.some((s) => dans(s, x, z, 0.6)) && (auBord(x, z) < -2 || ponts.some((p) => dans(p, x, z, -0.5)));

  function entrer() {
    arreterVol();
    // on se pose à l'endroit regardé, ou au plus près si c'est dans un mur
    let { x, z } = manettes.target; const cx = x, cz = z;
    for (let k = 0; k < 900 && !libre(x, z); k++) { const a = k * 2.4, d = 2 * Math.sqrt(k); x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; }
    etat.angle = Math.atan2(camera.position.x - cx, camera.position.z - cz); etat.pente = 0.04; etat.actif = true; manettes.enabled = false;
    camera.position.set(x, 1.9, z); dire();
  }
  function quitter() {
    if (!etat.actif) return;
    etat.actif = false; manettes.enabled = true; etat.touches.clear();
    const { x, z } = camera.position, s = Math.sin(etat.angle), c = Math.cos(etat.angle);
    manettes.target.set(x - s * 20, 0, z - c * 20); camera.position.set(x + s * 60, 55, z + c * 60); dire();
  }
  // retenir où on était, pour y revenir en sortant
  const retenir = () => { etat.avant ||= { p: camera.position.clone(), c: manettes.target.clone(), actif: etat.actif, angle: etat.angle }; };
  function entrerLieu(lieu) {
    arreterVol(); retenir(); etat.monture = null; etat.lieu = lieu; etat.actif = true; manettes.enabled = false; etat.touches.clear();
    const [x, z, a] = lieu.depart; etat.angle = a; etat.pente = 0.03; camera.position.set(x, 1.7 + (lieu.sol || 0), z); dire();
  }
  function monter(place, angle) { arreterVol(); retenir(); etat.monture = place; etat.actif = true; manettes.enabled = false; etat.touches.clear(); etat.angle = angle; etat.pente = -0.05; dire(); }
  // au volant : pilote(dt, touches, regard) bouge l'engin et la caméra
  function conduire(pilote, engin) { arreterVol(); retenir(); etat.lieu = null; etat.monture = pilote; etat.engin = engin; etat.actif = true; manettes.enabled = false; etat.touches.clear(); Object.assign(etat.regard, { angle: 0, pente: 0 }); dire(); }
  function sortir(pieds = null) {
    const v = etat.avant; if (!v) return;
    if (pieds) { const e = etat.engin; v.angle = e.a + Math.PI; v.c.set(e.x, 0, e.z); if (v.actif) v.p.set(pieds[0], 1.95, pieds[1]); else v.p.set(e.x - Math.sin(e.a) * 70, 48, e.z - Math.cos(e.a) * 70); }
    etat.engin = null; etat.lieu = etat.monture = etat.avant = null; etat.touches.clear();
    etat.actif = v.actif; manettes.enabled = !v.actif; camera.position.copy(v.p); manettes.target.copy(v.c); etat.angle = v.angle; etat.pente = 0.04; dire();
  }
  // si un meuble est posé là où on est : on se met juste à côté
  function degager() { const p = camera.position, cx = p.x, cz = p.z; let x = cx, z = cz; for (let k = 0; k < 900 && !libre(x, z); k++) { const a = k * 2.4, d = 0.2 * Math.sqrt(k); x = cx + Math.cos(a) * d; z = cz + Math.sin(a) * d; } if (libre(x, z)) { p.x = x; p.z = z; } }
  function dire() {
    camera.near = etat.actif ? (etat.lieu ? 0.08 : 0.4) : 2; camera.updateProjectionMatrix(); const special = etat.lieu || etat.monture;
    bouton.textContent = etat.lieu ? "🚪 Sortir" : etat.monture ? "⬇️ Descendre" : etat.actif ? "🚁 Survoler" : "🚶 Marcher"; bouton.setAttribute("aria-pressed", String(etat.actif)); document.body.classList.toggle("a-pied", etat.actif && (!etat.monture || !!etat.engin)); document.body.classList.toggle("conduit", !!etat.engin); document.body.classList.toggle("dedans", !!special);
    const aide = $(".aide"); aide.textContent = etat.engin?.aide ? etat.engin.aide : etat.engin ? "↑ avancer · ↓ freiner et reculer · ← → tourner · Maj pour aller vite" : etat.monture ? "Glisse pour regarder autour de toi" : etat.actif ? "Flèches (ou Z Q S D) pour marcher · Maj pour courir · glisse pour regarder" : "Glisse pour tourner · molette pour zoomer · clic droit ou flèches pour avancer";
    aide.style.animation = "none"; void aide.offsetWidth; aide.style.animation = "";
  }
  bouton.addEventListener("click", () => { if (etat.avant) quitterLieu(); else if (etat.actif) quitter(); else entrer(); bouton.blur(); });

  const TOUCHES = { ArrowUp: "av", ArrowDown: "ar", ArrowLeft: "tg", ArrowRight: "td", KeyW: "av", KeyS: "ar", KeyA: "g", KeyD: "d", ShiftLeft: "vite", ShiftRight: "vite" };   // KeyW = la touche Z d'un clavier français
  addEventListener("keydown", (e) => {
    if (!etat.actif || etat.maquette || document.querySelector("dialog[open]")) return;
    if (e.key === "Escape") { if (etat.avant) quitterLieu(); else quitter(); return; }
    if (TOUCHES[e.code] && !e.ctrlKey && !e.metaKey) { etat.touches.add(TOUCHES[e.code]); if (e.code.startsWith("Arrow")) e.preventDefault(); }
  });
  addEventListener("keyup", (e) => etat.touches.delete(TOUCHES[e.code])); addEventListener("blur", () => etat.touches.clear());
  for (const b of pave.querySelectorAll("button")) {
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); etat.touches.add(b.dataset.pas); });
    for (const f of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(f, () => etat.touches.delete(b.dataset.pas));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  let prise = null;
  toile.addEventListener("pointerdown", (e) => { if (etat.actif && !etat.maquette) prise = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  toile.addEventListener("pointermove", (e) => {
    if (!prise || e.pointerId !== prise.id || !etat.actif) return;
    if (etat.engin) { etat.regard.tenu = true; etat.regard.angle += (e.clientX - prise.x) * -0.006; etat.regard.pente = Math.max(-0.9, Math.min(0.45, etat.regard.pente - (e.clientY - prise.y) * 0.004)); prise.x = e.clientX; prise.y = e.clientY; return; }
    etat.angle += (e.clientX - prise.x) * 0.0045; etat.pente = Math.max(-0.9, Math.min(1.1, etat.pente + (e.clientY - prise.y) * 0.0035)); prise.x = e.clientX; prise.y = e.clientY;
  });
  for (const f of ["pointerup", "pointercancel"]) addEventListener(f, () => { prise = null; etat.regard.tenu = false; });

  return {
    get actif() { return etat.actif; }, entrer, quitter, libre, entrerLieu, degager, monter, conduire, sortir, etat, camera, get engin() { return etat.engin; }, get monture() { return etat.monture; },
    avance(dt) {
      if (etat.maquette) return;
      const t = etat.touches, k = (a) => (t.has(a) ? 1 : 0), v = (etat.lieu ? (t.has("vite") ? 8 : 3.8) : t.has("vite") ? 15 : 6) * dt;
      if (etat.engin) { etat.monture(dt, t, etat.regard); manettes.target.set(etat.engin.x, 0, etat.engin.z); return; }
      etat.angle += (k("tg") - k("td")) * 1.7 * dt;
      if (etat.monture) {                                    // assis dans la grande roue ou sur le manège
        const [x, y, z, tourne = 0] = etat.monture(dt); etat.angle += tourne; const s = Math.sin(etat.angle), c = Math.cos(etat.angle), m = Math.cos(etat.pente);
        camera.position.set(x, y, z); manettes.target.set(x - s * 30, 0, z - c * 30); camera.lookAt(x - s * m, y + Math.sin(etat.pente), z - c * m); return;
      }
      const s = Math.sin(etat.angle), c = Math.cos(etat.angle), f = (k("av") - k("ar")) * v, g = (k("d") - k("g")) * v, p = camera.position;
      const x = p.x - s * f + c * g, z = p.z - c * f - s * g;
      if (libre(x, p.z)) p.x = x; if (libre(p.x, z)) p.z = z;        // contre un mur, on glisse le long
      if (f || g) etat.pas += v * 1.6; p.y = (etat.lieu ? 1.7 + (etat.lieu.sol || 0) : 1.95 + (ponts.some((q) => dans(q, p.x, p.z, 0)) ? 0.4 : 0)) + Math.sin(etat.pas) * (etat.lieu ? 0.025 : 0.05);
      manettes.target.set(p.x - s * 30, 0, p.z - c * 30);
      camera.lookAt(p.x - s * Math.cos(etat.pente), p.y + Math.sin(etat.pente), p.z - c * Math.cos(etat.pente));
    },
  };
}
