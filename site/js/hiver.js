// L'hiver : la neige qui tombe, le sapin de la Grande Place, le traîneau du Père Noël. Et les feux d'artifice.
import * as THREE from "three";
import { Chantier, hasard, modele, neige } from "./kit.js";

export function creerHiver({ scene, matieres, temps, camera, solides }) {
  // ---- les flocons : ils tournent en boucle dans une boîte autour de la caméra
  const N = 4200, r = hasard(88), p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = r();
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: temps, c: { value: camera.position }, k: neige, l: { value: 60 }, px: { value: 1 } },
    vertexShader: `uniform float t, l, px; uniform vec3 c; varying float a;
      void main(){ vec3 q = position * l + vec3(sin(t * .7 + position.z * 40.) * 1.4 + t * 1.2, -t * (3. + position.x * 2.4), cos(t * .5 + position.x * 40.) * 1.4);
        q = mod(q - c, l) - l * .5; vec4 v = viewMatrix * vec4(q + c, 1.); gl_Position = projectionMatrix * v; float d = length(v.xyz);
        a = smoothstep(l * .5, l * .3, d) * smoothstep(.6, 2.5, d); gl_PointSize = clamp((95. + position.y * 90.) * (l / 60.) * px / max(d, .1), 2.2, 13.); }`,
    fragmentShader: "uniform float k; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(1., 1., 1., smoothstep(.5, .2, d) * a * k * .9); }" });
  const flocons = new THREE.Points(g, m); flocons.frustumCulled = false; flocons.renderOrder = 5; scene.add(flocons);

  // ---- le grand sapin, devant l'hôtel
  const ch = new Chantier(matieres), X = 0, Z = -36;
  ch.dans(X, Z, 0, () => {
    ch.cylindre("uni", 4.4, 4.8, 0.9, 0, 0.2, 0, "#b8443a", 24); ch.cylindre("uni", 0.8, 1, 3, 0, 1, 0, "#6d5137", 10);
    for (let i = 0; i < 6; i++) ch.forme("uni", new THREE.ConeGeometry(5.6 - i * 0.85, 4.6, 14), i % 2 ? "#2f7a4a" : "#276b40", 0, 4.6 + i * 2.5, 0, 0, i * 0.4);
    const boule = new THREE.SphereGeometry(0.34, 10, 8), couleurs = ["#ff4f3a", "#ffd34d", "#5fc6ff", "#ffffff", "#ff8ac0"];
    for (let i = 0; i < 74; i++) { const h = i / 74, a = i * 2.4, rr = 5.5 * (1 - h) + 0.35; ch.forme("enseigne", boule, couleurs[i % 5], Math.cos(a) * rr, 3.2 + h * 15, Math.sin(a) * rr); }
    const etoile = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? 0.7 : 1.6; etoile[i ? "lineTo" : "moveTo"](Math.sin(a) * q, Math.cos(a) * q); }
    ch.forme("enseigne", new THREE.ExtrudeGeometry(etoile, { depth: 0.4, bevelEnabled: false }).translate(0, 0, -0.2), "#ffd34d", 0, 20.4, 0);
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.2832, q = 6 + (i % 3) * 0.7, t = 0.9 + (i % 4) * 0.25, c = ["#e8503a", "#1f8aa5", "#f4b942", "#3f8f5a"][i % 4]; ch.boite("uni", t, t, t, Math.cos(a) * q, 0.2, Math.sin(a) * q, c, a); ch.boite("uni", t + 0.04, t + 0.04, 0.2, Math.cos(a) * q, 0.2, Math.sin(a) * q, "#fff8ea", a); }
  });
  const sapin = ch.finir(scene), mur = [X - 5.4, Z - 5.4, X + 5.4, Z + 5.4];

  // ---- le traîneau et ses rennes font le tour de la ville
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), renne = (z) => [[B(0.7, 0.8, 1.9), "#8a5a3c", 0, 1.5, z], [B(0.4, 1, 0.4), "#8a5a3c", 0, 2.2, z + 0.9], [B(0.45, 0.45, 0.8), "#9c6a48", 0, 2.75, z + 1.2], ...[-0.22, 0.22].flatMap((x) => [[B(0.16, 1.1, 0.16), "#6d452c", x, 0.7, z + 0.7, 0.4], [B(0.16, 1.1, 0.16), "#6d452c", x, 0.7, z - 0.7, -0.4], [B(0.08, 0.8, 0.08), "#e6d3b0", x * 1.3, 3.3, z + 1, 0, 0, x]])];
  const traineau = new THREE.Mesh(modele([[B(2.2, 1, 3.4), "#c0281a", 0, 1.3, -2], [B(2.3, 1.2, 0.3), "#a01f13", 0, 2.1, -3.6], ...[-0.9, 0.9].map((x) => [B(0.15, 0.15, 4.6), "#f4b942", x, 0.5, -1.7]), [new THREE.SphereGeometry(1, 10, 8), "#8a5a3c", 0, 2.4, -2.9],
    [new THREE.CylinderGeometry(0.5, 0.75, 1.4, 10), "#d8301f", 0, 2.4, -1.4], [new THREE.SphereGeometry(0.42, 10, 8), "#f1c7a5", 0, 3.4, -1.4], [new THREE.SphereGeometry(0.4, 10, 8), "#ffffff", 0, 3.18, -1.2], [new THREE.ConeGeometry(0.42, 0.9, 10), "#d8301f", 0, 4, -1.45], [new THREE.SphereGeometry(0.15, 8, 6), "#ffffff", 0, 4.5, -1.45],
    ...[2.5, 5.5, 8.5, 11.5].flatMap((z) => renne(z)), [new THREE.SphereGeometry(0.18, 8, 6), "#ff2a1a", 0, 2.8, 13.2], [B(0.06, 0.06, 12), "#5b4630", 0, 1.8, 5]]), matieres.uni);
  traineau.scale.setScalar(2); traineau.frustumCulled = false; scene.add(traineau);

  // ---- les feux d'artifice : 10 fusées de 130 étincelles, un seul dessin
  const F = 10, E = 130, dir = new Float32Array(F * E * 3), num = new Float32Array(F * E * 3), col = new Float32Array(F * E * 3), k = new THREE.Color(), tirs = Array.from({ length: F }, () => new THREE.Vector4(0, 0, 0, -99));
  for (let i = 0; i < F * E; i++) { const f = Math.floor(i / E), u = r() * 2 - 1, a = r() * 6.2832, s = Math.sqrt(1 - u * u), v = r.entre(0.75, 1); dir.set([Math.cos(a) * s * v, u * v, Math.sin(a) * s * v], i * 3); num[i * 3] = f; k.set(["#ff5a45", "#ffd34d", "#63d0ff", "#ff8ad0", "#8cf08a"][(f + (i % 7 ? 0 : 2)) % 5]).toArray(col, i * 3); }
  const gf = new THREE.BufferGeometry(); gf.setAttribute("position", new THREE.BufferAttribute(dir, 3)); gf.setAttribute("num", new THREE.BufferAttribute(num, 3)); gf.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const feu = new THREE.Points(gf, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, tirs: { value: tirs } },
    vertexShader: `attribute vec3 num, color; uniform float t; uniform vec4 tirs[${F}]; varying vec4 c; void main(){ vec4 f = tirs[int(num.x)]; float a = t - f.w, e = 1. - exp(-a * 1.9);
      vec3 q = f.xyz + position * 46. * e - vec3(0., a * a * 3.4, 0.); c = vec4(color, (a > 0. && a < 3.2) ? pow(1. - a / 3.2, 1.3) : 0.); vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; gl_PointSize = c.a > 0. ? clamp(1500. / -v.z, 2., 13.) : 0.; }`,
    fragmentShader: "varying vec4 c; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(c.rgb * 1.6, c.a * smoothstep(.5, .1, d)); }" }));
  feu.frustumCulled = false; feu.visible = false; feu.renderOrder = 6; scene.add(feu);
  let horloge = 0, fin = -1, prochain = 0, suivant = 0;

  let voulu = 0;
  function regler(actif, vite = false) {
    voulu = actif ? 1 : 0; if (vite) neige.value = voulu; const i = solides.indexOf(mur); if (actif && i < 0) solides.push(mur); if (!actif && i >= 0) solides.splice(i, 1);
  }
  return { regler, get actif() { return !!voulu; },
    feux(duree = 14) { fin = horloge + duree; prochain = horloge; feu.visible = true; },
    avance(dt, dehors, ratio) {
      // dedans, il ne neige pas ; sur la pelouse du stade, si
      if (dehors) neige.value += (voulu - neige.value) * Math.min(1, dt * 2.2); if (Math.abs(voulu - neige.value) < 0.004) neige.value = voulu;
      const on = neige.value > 0.01; flocons.visible = on; sapin.visible = traineau.visible = !!voulu; m.uniforms.l.value = THREE.MathUtils.clamp(camera.position.y * 1.6, 42, 420); m.uniforms.px.value = ratio;
      const t = temps.value * 0.07 + 1; traineau.position.set(Math.cos(t) * 330, 118 + Math.sin(t * 5) * 6, 90 + Math.sin(t) * 230); traineau.rotation.set(0, Math.atan2(-Math.sin(t) * 330, Math.cos(t) * 230), 0.12);
      horloge += dt; if (!feu.visible) return; feu.material.uniforms.t.value = horloge;
      if (horloge < fin && horloge >= prochain) { const v = camera.getWorldDirection(new THREE.Vector3()), a = Math.atan2(v.x, v.z) + r.entre(-0.42, 0.42), d = r.entre(230, 320); tirs[suivant].set(camera.position.x + Math.sin(a) * d, Math.max(85, camera.position.y * 0.6) + r.entre(0, 55), camera.position.z + Math.cos(a) * d, horloge); suivant = (suivant + 1) % F; prochain = horloge + r.entre(0.3, 0.6); }
      if (horloge > fin + 3.4) feu.visible = false;
    } };
}
