// La grande fontaine : trois bassins de pierre et des jets d'eau calculés par la carte graphique.
import * as THREE from "three";
import { hasard, nuit } from "../kit.js";

const PIERRE = "#f0e4cc", PIERRE2 = "#d9c8a8", BLEU = "#2aa3b8";

export function fontaine(ch, temps) {
  const tour = (profil, couleur) => ch.forme("uni", new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(r, y)), 40), couleur);
  tour([[17.5, 0.2], [17.5, 0.5], [16.6, 0.5], [16.6, 0.8], [15.8, 0.8]], PIERRE2);                 // marches
  tour([[15.2, 0.8], [15.4, 1.9], [15.2, 2.1], [14.2, 2.1], [14.1, 0.9], [0.1, 0.9]], PIERRE);      // grand bassin
  tour([[14.12, 1.0], [14.12, 1.75]].reverse(), BLEU);                                              // carreaux
  tour([[2.6, 0.9], [1.7, 2.2], [1.5, 3.8], [2.2, 4.4], [6.4, 5.1], [6.6, 5.5], [6.1, 5.5], [0.1, 5.0]], PIERRE);
  tour([[1.1, 5.0], [0.8, 6.2], [0.8, 7.4], [1.2, 7.8], [3.2, 8.3], [3.3, 8.6], [3.0, 8.6], [0.1, 8.2]], PIERRE);
  tour([[0.5, 8.2], [0.35, 9.2], [0.7, 9.7], [0.35, 10.3], [0.05, 10.4]], "#f4b942");

  // les surfaces d'eau
  const eau = new THREE.ShaderMaterial({
    uniforms: { t: temps, n: nuit },
    vertexShader: "varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 p; uniform float t, n;
      void main(){ float r = length(p), a = atan(p.y, p.x);
        float v = sin(r * 3.2 - t * 5.) * .5 + sin(p.x * 2.1 + t * 1.7) * sin(p.y * 2.4 - t * 1.3) * .5;
        vec3 c = mix(vec3(.05, .42, .52), vec3(.35, .78, .82), .5 + .5 * v);
        c += smoothstep(.72, 1., v) * .35;
        c = mix(c, c * vec3(.35, .62, .85) + vec3(.02, .1, .16), n);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  for (const [r, y] of [[14.1, 1.7], [6.1, 5.42], [3.0, 8.5]]) {
    const g = new THREE.CircleGeometry(r, 40); g.rotateX(-Math.PI / 2);
    ch.ajoute(new THREE.Mesh(g, eau), 0, y, 0);
  }

  // les gouttes : départ, vitesse et moment de chacune ; la carte graphique fait le reste
  const r = hasard(31), dep = [], vit = [], vie = [];
  const jet = (n, x, y, z, vx, vy, vz, sol, flou) => {
    const T = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (y - sol))) / 9.8;
    for (let i = 0; i < n; i++) {
      dep.push(x, y, z); vit.push(vx + r.entre(-flou, flou), vy * r.entre(0.95, 1.03), vz + r.entre(-flou, flou)); vie.push(T, r());
    }
  };
  jet(260, 0, 10.4, 0, 0, 10.5, 0, 8.5, 0.75);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); jet(46, c * 12.9, 1.8, s * 12.9, -c * 4.1, 10.2, -s * 4.1, 3.2, 0.16); }
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); jet(16, c * 6.5, 5.45, s * 6.5, c * 0.8, 0.3, s * 0.8, 1.7, 0.1); jet(9, c * 3.2, 8.55, s * 3.2, c * 0.7, 0.3, s * 0.7, 5.4, 0.08); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(dep, 3));
  g.setAttribute("vit", new THREE.Float32BufferAttribute(vit, 3));
  g.setAttribute("vie", new THREE.Float32BufferAttribute(vie, 2));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 8, 0), 20);
  const taille = { value: 900 };
  const gouttes = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: { t: temps, n: nuit, taille }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 vit; attribute vec2 vie; uniform float t, taille; varying float o;
      void main(){ float k = fract(t / vie.x + vie.y) * vie.x; vec3 q = position + vit * k; q.y -= 4.9 * k * k;
        vec4 m = modelViewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * m;
        o = .85 - .35 * k / vie.x; gl_PointSize = clamp(taille * .3 / -m.z, 1.5, 14.); }`,
    fragmentShader: `varying float o; uniform float n;
      void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard;
        gl_FragColor = vec4(mix(vec3(.93, .98, 1.), vec3(.55, .85, 1.), n), o * smoothstep(.5, .2, d)); }`,
  }));
  gouttes.renderOrder = 3;
  gouttes.onBeforeRender = (rendu) => { taille.value = rendu.domElement.height * 1.1; };
  ch.ajoute(gouttes);
}
