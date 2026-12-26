// La pluie : des gouttes qui tombent autour de la caméra. Le sol mouillé, lui, est dans kit.js (uPluie).
import * as THREE from "three";
import { hasard, pluie } from "./kit.js";

export function creerPluie({ scene, temps, camera }) {
  const N = 5200, r = hasard(61), p = new Float32Array(N * 6), b = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const q = [r(), r(), r()]; p.set(q, i * 6); p.set(q, i * 6 + 3); b[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("bout", new THREE.BufferAttribute(b, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: temps, c: { value: camera.position }, k: pluie, l: { value: 46 } },
    vertexShader: `attribute float bout; uniform float t, l; uniform vec3 c; varying float a;
      void main(){ float v = 26. + position.y * 9.; vec3 q = position * l + vec3(t * 3.2, -t * v, 0.); q = mod(q - c, l) - l * .5;
        vec4 w = viewMatrix * vec4(q + c + vec3(-.085, 1., 0.) * bout * (.55 + l * .009), 1.); gl_Position = projectionMatrix * w; float d = length(w.xyz); a = smoothstep(l * .5, l * .25, d) * smoothstep(.5, 3., d) * (1. - bout * .8); }`,
    fragmentShader: "uniform float k; varying float a; void main(){ gl_FragColor = vec4(.78, .86, .95, a * k * .5); }" });
  const gouttes = new THREE.LineSegments(g, m); gouttes.frustumCulled = false; gouttes.renderOrder = 5; scene.add(gouttes); let voulu = 0;
  return { regler(actif, vite) { voulu = actif ? 1 : 0; if (vite) pluie.value = voulu; },
    avance(dt) { pluie.value += (voulu - pluie.value) * Math.min(1, dt * 1.6); if (Math.abs(voulu - pluie.value) < 0.004) pluie.value = voulu; gouttes.visible = pluie.value > 0.01; m.uniforms.l.value = THREE.MathUtils.clamp(camera.position.y * 1.3, 40, 300); } };
}
