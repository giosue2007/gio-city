// Dans le ciel : des nuages, des montgolfières et des mouettes.
import * as THREE from "three";
import { hasard, modele, nuit } from "./kit.js";

export function cielVivant(scene, matieres, temps) {
  const r = hasard(202), o = new THREE.Object3D(), c = new THREE.Color();
  const repete = (geo, n, mat = matieres.uni) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = false; scene.add(m); return m; };

  const boule = (s, y) => new THREE.SphereGeometry(s, 9, 7).scale(1.5, 0.62, 1).translate(0, y, 0);
  const nuages = repete(modele([[boule(16, 0), "#ffffff", 0, 0, 0], [boule(12, 2), "#ffffff", 19, 0, 4], [boule(11, 1), "#ffffff", -18, 0, -3], [boule(10, 7), "#ffffff", 5, 0, 0]]), 16, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.35, fog: false }));
  const N = Array.from({ length: 16 }, () => ({ x: r.entre(-1700, 1700), y: r.entre(250, 420), z: r.entre(-1700, -250), t: r.entre(1, 2.6) }));

  const quartier = (i, n) => new THREE.SphereGeometry(8, 3, 14, i / n * Math.PI * 2, Math.PI * 2 / n, 0, 2.55);
  const ballon = repete(modele([...Array.from({ length: 12 }, (_, i) => [quartier(i, 12), i % 2 ? "#ffffff" : "#ffd89a", 0, 9, 0]), [new THREE.BoxGeometry(2.4, 1.8, 2.4), "#8a5f38", 0, -2.2, 0],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => [new THREE.CylinderGeometry(0.06, 0.06, 4.4, 4), "#5b4630", x * 1.6, 0.6, z * 1.6])]), 5);
  const B = [[-330, 120, -90, "#ff8068"], [110, 150, -330, "#6cc4d8"], [330, 135, 60, "#ffcf5c"], [-90, 165, 230, "#9ad0a4"], [200, 175, 420, "#d9a0c8"]];
  B.forEach((b, i) => ballon.setColorAt(i, c.set(b[3])));

  const aile = (s) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(s > 0 ? [0, 0, .5, 1.9, .45, -.1, 0, 0, -.35, 0, 0, .5, 0, 0, -.35, 1.9, .45, -.1] : [0, 0, .5, 0, 0, -.35, -1.9, .45, -.1, 0, 0, .5, -1.9, .45, -.1, 0, 0, -.35], 3)); g.computeVertexNormals(); return g; };
  const mouettes = repete(modele([[aile(1), "#ffffff", 0, 0, 0], [aile(-1), "#ffffff", 0, 0, 0]]), 26);
  const V = Array.from({ length: 26 }, (_, i) => ({ x: i < 14 ? r.entre(470, 640) : r.entre(-150, 160), z: i < 14 ? r.entre(-130, 130) : r.entre(480, 620), y: r.entre(22, 48), d: r.entre(14, 46), v: r.entre(0.12, 0.3), a: r() * 6 }));

  nuages.visible = false;                              // les vrais nuages sont dessinés dans le ciel (realisme.js)
  return () => {
    const t = temps.value; nuages.material.color.setScalar(1 - 0.85 * nuit.value); nuages.material.emissiveIntensity = 0.35 * (1 - nuit.value) + 0.01;
    o.rotation.set(0, 0, 0);
    N.forEach((n, i) => { o.position.set((n.x + t * 3 + 1800) % 3600 - 1800, n.y, n.z); o.scale.setScalar(n.t); o.updateMatrix(); nuages.setMatrixAt(i, o.matrix); });
    B.forEach((b, i) => { o.position.set(b[0] + Math.sin(t * 0.04 + i) * 40, b[1] + Math.sin(t * 0.21 + i * 2) * 7, b[2] + Math.cos(t * 0.035 + i) * 40); o.rotation.set(0, t * 0.05 + i, 0); o.scale.setScalar(1.35); o.updateMatrix(); ballon.setMatrixAt(i, o.matrix); });
    V.forEach((v, i) => { const a = v.a + t * v.v; o.position.set(v.x + Math.cos(a) * v.d, v.y + Math.sin(t * 0.7 + i) * 2, v.z + Math.sin(a) * v.d); o.rotation.set(0, -a, 0.35); o.scale.set(1, 0.6 + Math.sin(t * 5 + i * 1.7) * 1.1, 1); o.updateMatrix(); mouettes.setMatrixAt(i, o.matrix); });
    for (const m of [nuages, ballon, mouettes]) m.instanceMatrix.needsUpdate = true;
  };
}
