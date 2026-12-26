// L'avion : un petit avion à hélice qu'on pilote depuis la piste de l'aéroport, et les anneaux dans le ciel.
//   Au sol : ↑ on accélère, il décolle tout seul. En l'air : ↑ monter, ↓ descendre, ← → tourner, Maj pour aller vite.
import * as THREE from "three";
import { modele } from "./kit.js";
import { CASE } from "./quartiers/index.js";
import { PISTE } from "./quartiers/aeroport.js";

const borner = THREE.MathUtils.clamp, dans = (r, x, z, m) => x > r[0] - m && x < r[2] + m && z > r[1] - m && z < r[3] + m;
export const ANNEAUX = [[-130, 75, -480], [230, 105, -300], [420, 120, 60], [250, 100, 420], [-120, 105, 480], [-640, 95, 120]];
const RAYON = 24;

function MODELE_AVION() {
  const R = "#d8402f", B = "#fbfaf5", N = "#1d2428", cyl = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), bte = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const plan = (p, e) => new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: e, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }).rotateX(-Math.PI / 2);
  const m = [[cyl(0.62, 0.72, 2.6).rotateX(Math.PI / 2), R, 0, 1.55, 1.9], [cyl(0.72, 0.62, 1.8).rotateX(Math.PI / 2), B, 0, 1.55, -0.2], [cyl(0.62, 0.2, 3.6).rotateX(Math.PI / 2), R, 0, 1.68, -2.85, -0.07], [new THREE.SphereGeometry(0.62, 18, 12).scale(1, 1, 0.55), "#e9edef", 0, 1.55, 3.18],
    [plan([[-5.6, 1.1], [-5.6, -0.2], [0, -0.5], [5.6, -0.2], [5.6, 1.1], [0, 1.4]], 0.14), B, 0, 1.2, 0], [plan([[-1.9, -3.9], [-1.9, -4.6], [1.9, -4.6], [1.9, -3.9], [0, -3.4]], 0.08), B, 0, 1.8, 0], ...[-1, 1].map((s) => [bte(1.2, 0.17, 1.42), R, s * 5.15, 1.28, 0.42]),
    [new THREE.ExtrudeGeometry(new THREE.Shape([[-4.7, 0], [-3.3, 0], [-4.2, 1.5], [-4.8, 1.5]].map((v) => new THREE.Vector2(...v))), { depth: 0.1, bevelEnabled: false }).rotateY(-Math.PI / 2), R, 0.05, 1.8, 0],
    [new THREE.SphereGeometry(0.6, 20, 12, 0, 6.3, 0, 1.6).scale(0.86, 0.95, 1.7), "#22343d", 0, 2, 0.25], [bte(0.05, 0.62, 0.05), B, 0, 2.2, 0.9, -0.5], [new THREE.SphereGeometry(0.2, 14, 10), "#f1c7a5", 0, 2.36, 0.1], [new THREE.SphereGeometry(0.215, 14, 8, 0, 6.3, 0, 1.6), "#6d4526", 0, 2.4, 0.08]];
  for (const s of [-1, 1]) m.push([bte(0.1, 0.9, 0.16), N, s * 0.9, 0.75, 1.1, 0, 0, -s * 0.45], [cyl(0.34, 0.34, 0.2, 16).rotateZ(Math.PI / 2), N, s * 1.12, 0.34, 1.1], [cyl(0.15, 0.15, 0.22, 12).rotateZ(Math.PI / 2), "#d5dade", s * 1.12, 0.34, 1.1]);
  m.push([cyl(0.18, 0.18, 0.12, 12).rotateZ(Math.PI / 2), N, 0, 0.3, -4.4], [bte(0.06, 1.1, 0.1), N, 0, 0.9, -4.3, 0.2], [new THREE.ConeGeometry(0.24, 0.6, 16).rotateX(Math.PI / 2), "#f4b942", 0, 1.55, 3.7]); return modele(m);
}

export function creerAvion({ scene, matieres, camera, auBord, solides, temps }) {
  const O = [-CASE, -CASE], piste = [PISTE[0] + O[0], PISTE[1] + O[1], PISTE[2] + O[0], PISTE[3] + O[1]], sol = [[piste[0], piste[1] - 6, piste[2], piste[3] + 6], [O[0] - 150, piste[3], O[0] + 150, O[1] + 10]];      // la piste et le tarmac
  const corps = new THREE.Mesh(MODELE_AVION(), matieres.laque), helice = new THREE.Group(), mesh = new THREE.Group(); corps.castShadow = false;
  const pale = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.5, 0.05), new THREE.MeshLambertMaterial({ color: "#22262a" })), disque = new THREE.Mesh(new THREE.CircleGeometry(1.28, 32), new THREE.MeshBasicMaterial({ color: "#dfe6ea", transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  helice.add(pale, disque); helice.position.set(0, 1.55, 3.62); mesh.add(corps, helice); mesh.scale.setScalar(1.25); scene.add(mesh);
  const flou = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.26, depthWrite: false })); flou.renderOrder = 1; scene.add(flou);
  const depart = [O[0] - 70, O[1] - 125, Math.PI / 2];
  const e = { id: "avion", nom: "✈️ Piloter l'avion", signe: "✈️", mesh, x: depart[0], z: depart[1], a: depart[2], y: 0, v: 0, tangage: 0, roulis: 0, vol: false, atterri: false, depart, rayon: [16, 80], ramasse: 9, aide: "Au sol : ↑ accélérer, il décolle tout seul · En l'air : ↑ monter, ↓ descendre · ← → tourner · Maj aller vite" };

  // jusqu'où on peut descendre : au sol sur la piste, plus haut que les toits en ville, au ras de l'eau en mer
  function plancher(x, z) {
    const loin = Math.min(...sol.slice(0, 1).map((r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3])))), d = auBord(x, z);
    return Math.min(loin * 0.42, d > 0 ? Math.max(9, 66 - d * 0.6) : 66);
  }
  const roule = (x, z) => sol.some((r) => dans(r, x, z, -3)) && !solides.some((s) => dans(s, x, z, 5));
  function placer() {
    mesh.position.set(e.x, e.y, e.z); mesh.rotation.set(-e.tangage, e.a, -e.roulis, "YXZ");
    const h = e.y; flou.visible = h < 60; flou.position.set(e.x, sol.some((r) => dans(r, e.x, e.z, 0)) ? 0.12 : auBord(e.x, e.z) > 0 ? -1.2 : 0.5, e.z); flou.scale.setScalar(1 + h * 0.03); flou.material.opacity = 0.26 * Math.max(0, 1 - h / 60);
  }
  placer();

  const oeil = new THREE.Vector3(), vise = new THREE.Vector3();
  function piloter() {
    let neuf = true;
    return (dt, touches, regard) => {
      const k = (...l) => (l.some((t) => touches.has(t)) ? 1 : 0), av = k("av"), ar = k("ar"), tourne = k("tg", "g") - k("td", "d"), vite = touches.has("vite"); e.atterri = false;
      if (!e.vol) {                                            // on roule
        if (av) e.v += (e.v < 0 ? 20 : 12) * dt; else if (ar) e.v -= (e.v > 0 ? 17 : 4) * dt; else e.v *= Math.exp(-0.35 * dt); if (!av && !ar && Math.abs(e.v) < 0.2) e.v = 0; e.v = borner(e.v, -5, 40);
        e.a += tourne * 0.95 * borner(e.v / 6, -1, 1) * (e.v > 18 ? 0.35 : 1) * dt; const x = e.x + Math.sin(e.a) * e.v * dt, z = e.z + Math.cos(e.a) * e.v * dt;
        if (roule(x, z)) { e.x = x; e.z = z; } else if (e.v > 24 && dans(sol[0], x, z, 30)) e.vol = true; else e.v *= -0.25;
        if (e.v > 32 && av) { e.vol = true; e.tangage = 0.02; e.monte = 1.6; } e.tangage += (0 - e.tangage) * Math.min(1, dt * 4); e.roulis += (0 - e.roulis) * Math.min(1, dt * 6);
      } else {                                                 // on vole
        e.monte = Math.max(0, (e.monte || 0) - dt); e.v += ((vite ? 78 : 46) - e.v) * Math.min(1, dt * 0.7);
        const veut = e.monte ? 0.22 : (av - ar) * 0.42; e.tangage += (veut - e.tangage) * Math.min(1, dt * 1.9); e.roulis += (-tourne * 0.8 - e.roulis) * Math.min(1, dt * 2.4); e.a += -Math.sin(e.roulis) * 0.95 * dt;
        const f = Math.cos(e.tangage) * e.v * dt; let x = e.x + Math.sin(e.a) * f, z = e.z + Math.cos(e.a) * f; x = borner(x, -1500, 1500); z = borner(z, -1300, 1300);
        const bas = plancher(x, z); let dy = Math.sin(e.tangage) * e.v * dt; if (dy < 0 && bas < 3) dy = Math.max(dy, -(e.y * 1.1 + 1.6) * dt); e.y = Math.min(420, e.y + dy);      // tout près du sol, on se pose en douceur
        if (e.y < bas) { if (bas > 0) { e.y += (bas - e.y) * Math.min(1, dt * 3.5); if (e.tangage < 0) e.tangage *= Math.exp(-5 * dt); } else if (!e.monte) { e.y = 0; e.vol = false; e.atterri = true; } }
        e.x = x; e.z = z; if (!e.vol) e.y = 0;
      }
      placer(); const vitesse = e.vol ? 40 : 6 + Math.abs(e.v); helice.rotation.z += vitesse * dt * 1.3; disque.material.opacity = borner(vitesse / 90, 0.05, 0.32); pale.visible = vitesse < 30;
      if (!regard.tenu) { regard.angle *= Math.exp(-1.6 * dt); regard.pente *= Math.exp(-1.6 * dt); }
      const serre = camera.aspect < 1 ? 1.3 : 1, d = (e.vol ? 21 : 17) * serre, a = e.a + regard.angle, h = 5.6 * serre - Math.sin(e.tangage) * d * 0.55 + regard.pente * -9;
      oeil.set(e.x - Math.sin(a) * d, Math.max(1.6, e.y + h), e.z - Math.cos(a) * d); if (neuf) camera.position.copy(oeil); else camera.position.lerp(oeil, Math.min(1, dt * 6)); neuf = false;
      camera.lookAt(vise.set(e.x + Math.sin(e.a) * 9, e.y + 2 + Math.sin(e.tangage) * 7, e.z + Math.cos(e.a) * 9)); return e;
    };
  }
  // on descend : s'il est en l'air, il rentre tout seul à l'aéroport
  function descendre() {
    const enLair = e.vol; if (enLair) { [e.x, e.z, e.a] = depart; e.y = 0; } Object.assign(e, { v: 0, vol: false, tangage: 0, roulis: 0, monte: 0, rentre: enLair }); disque.material.opacity = 0; pale.visible = true; placer();
    for (let r = 5; r < 30; r += 1.5) for (let i = 0; i < 12; i++) { const a = e.a + Math.PI / 2 + i * 0.5236, x = e.x + Math.sin(a) * r, z = e.z + Math.cos(a) * r; if (auBord(x, z) < -3 && !solides.some((s) => dans(s, x, z, 0.8))) return [x, z]; }
    return [depart[0], depart[1] + 8];
  }

  // les anneaux dorés dans le ciel
  const anneaux = new THREE.InstancedMesh(new THREE.TorusGeometry(RAYON * 0.8, 1.1, 10, 48), new THREE.MeshLambertMaterial({ color: "#ffc832", emissive: "#b87400", emissiveIntensity: 0.9 }), ANNEAUX.length), o = new THREE.Object3D(); anneaux.frustumCulled = false; anneaux.visible = false; scene.add(anneaux);
  const passes = new Set();
  return { engin: e, piloter, descendre, plancher, piste, passes,
    // rend le numéro de l'anneau qu'on vient de passer, ou -1
    anneaux(actif, fini) {
      anneaux.visible = actif && !fini; if (!anneaux.visible) return -1; let neuf = -1;
      ANNEAUX.forEach(([x, y, z], i) => { if (!passes.has(i) && e.vol && Math.hypot(e.x - x, e.y + 2 - y, e.z - z) < RAYON) { passes.add(i); neuf = i; } const n = ANNEAUX[(i + 1) % ANNEAUX.length], p = ANNEAUX[(i + 5) % 6]; o.position.set(x, y + Math.sin(temps.value + i) * 1.5, z); o.rotation.set(0, Math.atan2(n[0] - p[0], n[2] - p[2]), temps.value * 0.4); o.scale.setScalar(passes.has(i) ? 0 : 1); o.updateMatrix(); anneaux.setMatrixAt(i, o.matrix); });
      anneaux.instanceMatrix.needsUpdate = true; return neuf;
    } };
}
