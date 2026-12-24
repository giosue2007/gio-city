// Ce qui tourne : le manège et la grande roue.
import * as THREE from "three";
import { modele } from "../kit.js";

export function manege(ch, temps) {
  const c1 = ["#e8503a", "#fff3dc"], N = 12;
  ch.solide(0, 0, 21, 21); ch.cylindre("uni", 10.6, 11, 0.7, 0, 0.2, 0, "#f4b942", 32);
  const g = ch.mobile((m) => {
    m.cylindre("uni", 10, 10, 0.3, 0, 0, 0, "#fff3dc", 32); m.cylindre("uni", 2.2, 2.2, 6, 0, 0.3, 0, "#1f8aa5", 16);
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2, t = Math.PI * 2 / N;
      m.forme("uni", new THREE.ConeGeometry(11, 3.6, 3, 1, true, a, t), c1[i % 2], 0, 8.2, 0);
      m.forme("enseigne", new THREE.CylinderGeometry(11, 11, 0.9, 3, 1, true, a, t), c1[(i + 1) % 2], 0, 6.1, 0);
      const x = Math.sin(a) * 7.6, z = Math.cos(a) * 7.6, y = 1.5 + (i % 3) * 0.5;
      m.forme("uni", new THREE.CylinderGeometry(0.07, 0.07, 6, 5), "#f4b942", x, 3.3, z);
      const bois = ["#ffffff", "#8a5a3c", "#2f3b45", "#e9c48f"][i % 4];                 // un cheval
      m.dans(x, z, a + Math.PI / 2, () => {
        m.boite("uni", 0.6, 0.75, 1.7, 0, y, 0, bois); m.boite("uni", 0.35, 1.1, 0.45, 0, y + 0.5, 0.85, bois); m.boite("uni", 0.35, 0.4, 0.8, 0, y + 1.4, 1.1, bois);
        m.boite("uni", 0.7, 0.2, 0.7, 0, y + 0.72, 0, c1[i % 2]); for (const k of [-0.6, 0.6]) m.boite("uni", 0.4, 0.8, 0.18, 0, y - 0.7, k, bois);
      });
    }
    m.cylindre("enseigne", 0.1, 0.6, 2, 0, 9.8, 0, "#f4b942", 10);
  });
  ch.montures.push({ nom: "🎠 Monter sur le manège", repere: ch.repere.clone(), rayon: 17, place: () => { const a = temps.value * 0.5, y = 4.4 + Math.sin(temps.value * 2.2) * 0.1; return { p: [Math.sin(a) * 7.6, y, Math.cos(a) * 7.6], a: a - Math.PI / 2 }; } });
  ch.ajoute(g, 0, 0.9, 0); const base = g.rotation.y; ch.anime.push(() => { g.rotation.y = base + temps.value * 0.5; });
}

export function grandeRoue(ch, temps) {
  const R = 25, N = 16, H = R + 6; ch.solide(0, 0, 26, 16);
  for (const z of [-4, 4]) for (const s of [-1, 1]) ch.forme("uni", new THREE.CylinderGeometry(0.5, 0.8, H * 1.09, 8), "#ffffff", s * 6.6, H / 2, z, 0, 0, s * 0.42);
  ch.forme("uni", new THREE.CylinderGeometry(1.3, 1.3, 10, 14).rotateX(Math.PI / 2), "#f4b942", 0, H, 0);
  ch.boite("uni", 26, 1, 16, 0, 0.2, 0, "#e6dcc8"); ch.boite("uni", 8, 3.4, 5, 0, 1.2, 9, "#1f8aa5"); ch.boite("enseigne", 7, 1.6, 0.3, 0, 2.2, 11.5, "#ffe2a6");
  const roue = ch.mobile((m) => {
    for (const z of [-2.6, 2.6]) {
      m.forme("uni", new THREE.TorusGeometry(R, 0.35, 5, 56), "#ffffff", 0, 0, z); m.forme("uni", new THREE.TorusGeometry(R * 0.62, 0.2, 4, 40), "#ffffff", 0, 0, z);
      for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; m.forme("uni", new THREE.CylinderGeometry(0.13, 0.13, R, 5), "#dfe8ee", Math.sin(a) * R / 2, Math.cos(a) * R / 2, z, 0, 0, -a); }
      for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; m.forme("enseigne", new THREE.BoxGeometry(0.4, 0.4, 0.3), i % 2 ? "#ffd67a" : "#ff8a70", Math.sin(a) * (R + 0.5), Math.cos(a) * (R + 0.5), z); }
    }
  });
  // monter dedans : on prend la cabine qui passe en bas
  ch.montures.push({ nom: "🎡 Monter dans la grande roue", repere: ch.repere.clone(), rayon: 24, place: (depuis) => {
    const pas = Math.PI * 2 / N, n = Math.round((Math.PI - depuis * 0.09) / pas), a = n * pas + temps.value * 0.09; return { p: [Math.sin(a) * R, H + Math.cos(a) * R - 1, 0] }; } });
  ch.ajoute(roue, 0, H, 0);
  const cabine = modele([[new THREE.CylinderGeometry(1.35, 1.1, 1.5, 10), "#ffffff", 0, -2.2, 0], [new THREE.CylinderGeometry(1.2, 1.2, 0.9, 10), "#39505e", 0, -1.2, 0], [new THREE.ConeGeometry(1.6, 0.8, 10), "#ffffff", 0, -0.4, 0]]);
  const cab = new THREE.InstancedMesh(cabine, ch.matieres.uni, N), c = new THREE.Color(), o = new THREE.Object3D();
  for (let i = 0; i < N; i++) cab.setColorAt(i, c.set(["#e8503a", "#f4b942", "#1f8aa5", "#79b791"][i % 4]));
  cab.boundingSphere = new THREE.Sphere(new THREE.Vector3(), R + 4); ch.ajoute(cab, 0, H, 0);
  ch.anime.push(() => {
    const t = temps.value * 0.09; roue.rotation.z = -t;
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2 + t; o.position.set(Math.sin(a) * R, Math.cos(a) * R, 0); o.updateMatrix(); cab.setMatrixAt(i, o.matrix); }
    cab.instanceMatrix.needsUpdate = true;
  });
}
