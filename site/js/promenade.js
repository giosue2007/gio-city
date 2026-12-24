// Se promener à pied : la caméra à hauteur des yeux. Les murs et l'eau arrêtent.
export function creerPromenade({ camera, manettes, toile, auBord, solides, ponts, arreterVol }) {
  const $ = (s) => document.querySelector(s), bouton = $("#marcher"), pave = $("#pave");
  const etat = { actif: false, angle: 0, pente: 0, touches: new Set(), pas: 0 };
  const dans = (r, x, z, m) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
  const libre = (x, z) => !solides.some((s) => dans(s, x, z, 0.6)) && (auBord(x, z) < -2 || ponts.some((p) => dans(p, x, z, -0.5)));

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
  function dire() {
    bouton.textContent = etat.actif ? "🚁 Survoler" : "🚶 Marcher"; bouton.setAttribute("aria-pressed", String(etat.actif)); document.body.classList.toggle("a-pied", etat.actif);
    const aide = $(".aide"); aide.textContent = etat.actif ? "Flèches (ou Z Q S D) pour marcher · Maj pour courir · glisse pour regarder" : "Glisse pour tourner · molette pour zoomer · clic droit ou flèches pour avancer";
    aide.style.animation = "none"; void aide.offsetWidth; aide.style.animation = "";
  }
  bouton.addEventListener("click", () => { if (etat.actif) quitter(); else entrer(); bouton.blur(); });

  const TOUCHES = { ArrowUp: "av", ArrowDown: "ar", ArrowLeft: "tg", ArrowRight: "td", KeyW: "av", KeyS: "ar", KeyA: "g", KeyD: "d", ShiftLeft: "vite", ShiftRight: "vite" };   // KeyW = la touche Z d'un clavier français
  addEventListener("keydown", (e) => {
    if (!etat.actif || $("#info").open) return;
    if (e.key === "Escape") { quitter(); return; }
    if (TOUCHES[e.code] && !e.ctrlKey && !e.metaKey) { etat.touches.add(TOUCHES[e.code]); if (e.code.startsWith("Arrow")) e.preventDefault(); }
  });
  addEventListener("keyup", (e) => etat.touches.delete(TOUCHES[e.code])); addEventListener("blur", () => etat.touches.clear());
  for (const b of pave.querySelectorAll("button")) {
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); etat.touches.add(b.dataset.pas); });
    for (const f of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(f, () => etat.touches.delete(b.dataset.pas));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  let prise = null;
  toile.addEventListener("pointerdown", (e) => { if (etat.actif) prise = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  toile.addEventListener("pointermove", (e) => {
    if (!prise || e.pointerId !== prise.id || !etat.actif) return;
    etat.angle += (e.clientX - prise.x) * 0.0045; etat.pente = Math.max(-0.9, Math.min(1.1, etat.pente + (e.clientY - prise.y) * 0.0035)); prise.x = e.clientX; prise.y = e.clientY;
  });
  for (const f of ["pointerup", "pointercancel"]) addEventListener(f, () => { prise = null; });

  return {
    get actif() { return etat.actif; }, entrer, quitter, libre,
    avance(dt) {
      const t = etat.touches, k = (a) => (t.has(a) ? 1 : 0), v = (t.has("vite") ? 15 : 6) * dt;
      etat.angle += (k("tg") - k("td")) * 1.7 * dt;
      const s = Math.sin(etat.angle), c = Math.cos(etat.angle), f = (k("av") - k("ar")) * v, g = (k("d") - k("g")) * v, p = camera.position;
      const x = p.x - s * f + c * g, z = p.z - c * f - s * g;
      if (libre(x, p.z)) p.x = x; if (libre(p.x, z)) p.z = z;        // contre un mur, on glisse le long
      if (f || g) etat.pas += v * 1.6; p.y = 1.95 + (ponts.some((q) => dans(q, p.x, p.z, 0)) ? 0.4 : 0) + Math.sin(etat.pas) * 0.05;
      manettes.target.set(p.x - s * 30, 0, p.z - c * 30);
      camera.lookAt(p.x - s * Math.cos(etat.pente), p.y + Math.sin(etat.pente), p.z - c * Math.cos(etat.pente));
    },
  };
}
