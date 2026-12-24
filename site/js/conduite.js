// Conduire : une voiture rouge sur la place, un bateau à moteur au port. La caméra suit derrière.
import * as THREE from "three";
import { coque, modele } from "./kit.js";
import { CASE } from "./quartiers/index.js";

const bte = (w, h, d) => new THREE.BoxGeometry(w, h, d), roue = () => new THREE.CylinderGeometry(0.4, 0.4, 0.32, 12);
const VOITURE = () => modele([
  [bte(2, 0.55, 4.5), "#e0301e", 0, 0.72, 0], [bte(1.9, 0.2, 1.5), "#c02414", 0, 1.05, 1.35, 0.06], [bte(1.8, 0.5, 0.9), "#c02414", 0, 1.15, -1.75], [bte(1.7, 0.6, 0.08), "#9fd0de", 0, 1.35, 0.62, -0.5],
  [bte(1.96, 0.24, 4.2), "#20262a", 0, 0.38, 0], [bte(0.34, 0.08, 4.52), "#ffffff", 0, 0.98, 0],
  ...[-0.45, 0.45].flatMap((x) => [[bte(0.66, 0.16, 0.7), "#f3e2c4", x, 1.05, -0.35], [bte(0.66, 0.62, 0.16), "#f3e2c4", x, 1.35, -0.75, -0.15]]),
  [new THREE.TorusGeometry(0.2, 0.04, 6, 14), "#20262a", -0.45, 1.32, 0.25, -0.4],
  ...[-0.95, 0.95].flatMap((x) => [[roue(), "#15191c", x, 0.4, 1.42, 0, 0, Math.PI / 2], [roue(), "#15191c", x, 0.4, -1.42, 0, 0, Math.PI / 2]]),
  ...[-0.68, 0.68].flatMap((x) => [[bte(0.42, 0.18, 0.06), "#fff6d8", x, 0.82, 2.26], [bte(0.42, 0.14, 0.06), "#ff5b45", x, 0.86, -2.26]]),
]);
const BATEAU = () => modele([
  [coque(2.6, 7.6, 1.25), "#ffffff", 0, 0, 0], [coque(2.66, 7.66, 0.25), "#e0301e", 0, 0.75, 0], [bte(1.9, 0.1, 3.4), "#c79a63", 0, 1.18, -1.4], [bte(1.7, 0.6, 0.08), "#9fd0de", 0, 1.6, 0.5, -0.5],
  [bte(1.6, 0.35, 0.7), "#f3e2c4", 0, 1.3, -1.1], [bte(1.6, 0.5, 0.15), "#f3e2c4", 0, 1.6, -1.45], [bte(1.6, 0.35, 0.7), "#f3e2c4", 0, 1.3, -2.5], [bte(0.7, 1.1, 0.6), "#20262a", 0, 1.1, -3.9],
]);

export function creerConduite({ scene, matieres, camera, auBord, solides, ponts, circulation, temps }) {
  const dans = (r, x, z, m) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
  const surPont = (x, z) => ponts.some((p) => dans(p, x, z, 0));
  const terre = (x, z) => !solides.some((s) => dans(s, x, z, 0.4)) && (auBord(x, z) < -3 || ponts.some((p) => dans(p, x, z, -1)));
  const PAQUEBOT = [502, -141, 598, -121], eau = (x, z) => auBord(x, z) > 2 && !dans(PAQUEBOT, x, z, 1) && !ponts.some((p) => dans(p, x, z, 1.4)) && !solides.some((s) => dans(s, x, z, 1)) && Math.abs(x - 80) < 1150 && Math.abs(z - 250) < 900;
  // la hauteur du sol : rue, trottoir, sable ou planches
  const dansRue = (v) => Math.abs(Math.abs(v) - 60) < 6, local = (v) => v - Math.round(v / CASE) * CASE;
  const hauteur = (x, z) => (surPont(x, z) ? 0.36 : auBord(x, z) > -40 || z > 360 ? -0.18 : dansRue(local(x)) || dansRue(local(z)) ? 0.02 : 0.27);

  const engin = (geo, x, z, a, o) => { const mesh = new THREE.Mesh(geo, matieres.uni); mesh.castShadow = true; mesh.receiveShadow = false; scene.add(mesh); return { mesh, x, z, a, v: 0, y: 0, penche: 0, depart: [x, z, a], ...o }; };
  const auto = engin(VOITURE(), 26, 47.5, Math.PI / 2, { id: "voiture", nom: "🚗 Conduire la voiture", libre: terre, max: 24, turbo: 36, recul: 8, elan: 13, frein: 0.7, vire: 1.55, long: 2.2, recule: 9.5, haut: 4, rayon: [9, 70] });
  const bateau = engin(BATEAU(), 553, -16, Math.PI / 2, { id: "bateau", nom: "🚤 Piloter le bateau", libre: eau, max: 20, turbo: 30, recul: 5, elan: 7, frein: 0.45, vire: 0.95, long: 3.4, recule: 14, haut: 5.6, rayon: [14, 80] });
  const sillage = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: temps, f: { value: 0 } },
    vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 u; uniform float t, f; void main(){ float d = 1. - u.y, x = abs(u.x - .5) * 2., e = smoothstep(.22, 0., abs(x - .15 - d * .75)) + .35 * smoothstep(.3, 0., x) * (1. - d); gl_FragColor = vec4(vec3(.95, .99, 1.), e * (1. - d) * f * (.75 + .25 * sin(d * 60. - t * 14.))); }" }));
  scene.add(sillage); sillage.renderOrder = 1;
  const engins = [auto, bateau]; circulation.obstacles = [auto];

  const placer = (e, dt) => {
    const but = e === auto ? hauteur(e.x, e.z) : -1.75 + Math.sin(temps.value * 1.3) * 0.09; e.y += (but - e.y) * Math.min(1, dt * 12 + (e.neuf ? 0 : 1)); e.neuf = true;
    e.mesh.position.set(e.x, e.y, e.z); e.mesh.rotation.set(e === bateau ? -Math.min(0.16, Math.max(0, e.v) * 0.008) : 0, e.a, e.penche, "YXZ");
  };
  for (const e of engins) placer(e, 0);

  // le pilote : appelé à chaque image par la promenade (touches = ce qui est appuyé, regard = la souris)
  const oeil = new THREE.Vector3(), vise = new THREE.Vector3();
  function piloter(e) {
    let neuf = true;
    return (dt, touches, regard) => {
      const k = (...l) => (l.some((t) => touches.has(t)) ? 1 : 0), gaz = k("av") - k("ar"), tourne = k("tg", "g") - k("td", "d"), max = touches.has("vite") ? e.turbo : e.max;
      if (gaz > 0) e.v += (e.v < 0 ? 26 : e.elan) * dt; else if (gaz < 0) e.v -= (e.v > 0 ? 26 : e.elan * 0.7) * dt;
      e.v *= Math.exp(-(gaz ? 0.05 : e.frein) * dt); if (!gaz && Math.abs(e.v) < 0.15) e.v = 0;
      if (e.v > max) e.v += (max - e.v) * Math.min(1, dt * 2); e.v = Math.max(-e.recul, e.v);
      const vire = tourne * e.vire * THREE.MathUtils.clamp(e.v / 7, -1, 1) * dt; e.penche += (tourne * e.v * (e === bateau ? -0.012 : 0.0016) - e.penche) * Math.min(1, dt * 5);
      const essai = (a, d) => { const x = e.x + Math.sin(a) * d, z = e.z + Math.cos(a) * d; return e.libre(x + Math.sin(a) * e.long, z + Math.cos(a) * e.long) && e.libre(x - Math.sin(a) * e.long, z - Math.cos(a) * e.long) ? [x, z] : null; };
      const pas = e.v * dt, ok = essai(e.a + vire, pas) || (essai(e.a, pas) && [...essai(e.a, pas), 1]);
      if (ok) { [e.x, e.z] = ok; if (!ok[2]) e.a += vire; } else { if (Math.abs(vire) > 1e-5 && essai(e.a + vire, 0)) e.a += vire; e.v *= -0.3; }                  // un mur : on rebondit doucement
      if (e === auto) for (const o of circulation.autos) { const dx = e.x - o.x, dz = e.z - o.z, l = Math.hypot(dx, dz); if (l < 3.1 && l > 0) { const x = e.x + dx / l * (3.1 - l), z = e.z + dz / l * (3.1 - l); if (terre(x, z)) { e.x = x; e.z = z; } if ((dx * Math.sin(e.a) + dz * Math.cos(e.a)) * e.v < 0) e.v *= -0.25; } }
      placer(e, dt);
      if (!regard.tenu && Math.abs(e.v) > 2) { regard.angle *= Math.exp(-1.8 * dt); regard.pente *= Math.exp(-1.8 * dt); }                 // la vue revient derrière
      const a = e.a + regard.angle, serre = camera.aspect < 1 ? 1.25 : 1; let d = e.recule * serre; const h = e.haut * serre + regard.pente * -6;
      const mur = (r) => solides.some((s) => dans(s, e.x - Math.sin(a) * r, e.z - Math.cos(a) * r, 0.8)); while (d > 3.2 && (mur(d) || mur(d * 0.7))) d -= 0.8;
      oeil.set(e.x - Math.sin(a) * d, Math.max(e.y + 1, e.y + h), e.z - Math.cos(a) * d); if (neuf) camera.position.copy(oeil); else camera.position.lerp(oeil, Math.min(1, dt * 7)); neuf = false;
      camera.lookAt(vise.set(e.x + Math.sin(e.a) * 3, e.y + 1.5, e.z + Math.cos(e.a) * 3));
      return e;
    };
  }
  // où poser les pieds en descendant
  function descendre(e) {
    e.v = 0; const ok = (x, z) => !solides.some((s) => dans(s, x, z, 0.8)) && (auBord(x, z) < -3 || ponts.some((p) => dans(p, x, z, -0.6)));
    for (let r = 2.6; r < 16; r += 0.8) for (let i = 0; i < 12; i++) { const a = e.a + Math.PI / 2 + i * 0.5236, x = e.x + Math.sin(a) * r, z = e.z + Math.cos(a) * r; if (ok(x, z)) return [x, z]; }
    [e.x, e.z, e.a] = e.depart; placer(e, 1); return [543, -16];                          // en pleine mer : retour au ponton
  }
  return { engins, piloter, descendre, auto, bateau, eau, terre, avance(dt, actif) {
    if (actif !== bateau) placer(bateau, dt);
    const f = THREE.MathUtils.clamp(bateau.v / 14, 0, 1); sillage.visible = f > 0.03; sillage.material.uniforms.f.value = f * 0.85; sillage.position.set(bateau.x - Math.sin(bateau.a) * 2, -1.2, bateau.z - Math.cos(bateau.a) * 2); sillage.rotation.y = bateau.a; sillage.scale.set(6 + f * 9, 1, 10 + f * 26);
  } };
}
