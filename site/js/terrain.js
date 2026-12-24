// La côte : l'herbe, le sable et la mer se dessinent tout seuls autour des quartiers.
// Pour chaque point, on calcule sa distance au bord de l'eau (moins que 0 = terre).
import * as THREE from "three";
import { nuit } from "./kit.js";

const HERBE = 18, RIVAGE = 58, NIVEAU = -1.4;         // en mètres après le bord des quartiers

const boite = ([x0, z0, x1, z1], x, z) => {
  const dx = Math.max(x0 - x, x - x1), dz = Math.max(z0 - z, z - z1);
  return Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dz), 0);
};
const plie = (h, a, b, u, v) => u + (v - u) * Math.min(1, Math.max(0, (h - a) / (b - a)));

export function creerTerrain(scene, quartiers, ville, temps, matiere) {
  const rect = (cle, defaut) => quartiers.flatMap((q) => { const [ox, oz] = ville.origine(q); return (q[cle] || defaut).map(([a, b, c, d]) => [a + ox, b + oz, c + ox, d + oz]); });
  const terres = rect("terre", [[-200, -200, 200, 200]]), eaux = rect("eau", []), sables = rect("sable", []);
  const dTerre = (x, z) => { let m = 1e9; for (const t of terres) { const d = boite(t, x, z), h = Math.max(24 - Math.abs(m - d), 0) / 24; m = Math.min(m, d) - h * h * 6; } return m; };
  const dEau = (x, z) => { let m = 1e9; for (const t of eaux) m = Math.min(m, boite(t, x, z)); return m; };
  const auBord = (x, z) => Math.max(dTerre(x, z) - RIVAGE, -dEau(x, z));

  const b = terres.reduce((a, t) => [Math.min(a[0], t[0]), Math.min(a[1], t[1]), Math.max(a[2], t[2]), Math.max(a[3], t[3])], [1e9, 1e9, -1e9, -1e9]);
  const pas = 6, M = 90, nx = Math.ceil((b[2] - b[0] + 2 * M) / pas), nz = Math.ceil((b[3] - b[1] + 2 * M) / pas);
  const pos = [], col = [], idx = [], num = new Int32Array((nx + 1) * (nz + 1)), c = new THREE.Color(), H = new THREE.Color("#8fbf6a"), S = new THREE.Color("#f3dfac"), W = new THREE.Color("#c9ad74");
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = b[0] - M + i * pas, z = b[1] - M + j * pas, d = dTerre(x, z), e = dEau(x, z);
    let y = d < HERBE ? -0.15 : d < RIVAGE - 14 ? plie(d, HERBE, RIVAGE - 14, -0.15, -0.4) : d < RIVAGE ? plie(d, RIVAGE - 14, RIVAGE, -0.4, NIVEAU) : plie(d, RIVAGE, RIVAGE + 30, NIVEAU, -6);
    if (e < 4) y = Math.min(y, e > 0 ? plie(e, 0, 4, NIVEAU, -0.15) : plie(e, -8, 0, -6, NIVEAU));
    const sable = d > HERBE + Math.sin(x * 0.05) * 2 + Math.sin(z * 0.06) * 2 || sables.some((r) => boite(r, x, z) < 0);
    c.copy(sable ? S : H); if (y < -0.9) c.lerp(W, 0.6);
    num[j * (nx + 1) + i] = pos.length / 3; pos.push(x, y, z); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = num[j * (nx + 1) + i], f = a + 1, g = a + nx + 1, h = g + 1;
    if (pos[a * 3 + 1] < -5.9 && pos[h * 3 + 1] < -5.9) continue;        // au fond de l'eau : rien à dessiner
    idx.push(a, g, f, f, g, h);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const sol = new THREE.Mesh(geo, matiere); sol.receiveShadow = true; scene.add(sol);

  // la même distance dans une petite image, pour l'écume de la mer
  const N = 256, D = 460, w = b[2] - b[0] + 2 * D, h = b[3] - b[1] + 2 * D, data = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) data[j * N + i] = THREE.DataUtils.toHalfFloat(auBord(b[0] - D + (i + 0.5) / N * w, b[1] - D + (j + 0.5) / N * h));
  const carte = new THREE.DataTexture(data, N, N, THREE.RedFormat, THREE.HalfFloatType); carte.minFilter = carte.magFilter = THREE.LinearFilter; carte.needsUpdate = true;

  const mer = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { t: temps, n: nuit, carte: { value: carte }, zone: { value: new THREE.Vector4(b[0] - D, b[1] - D, w, h) }, brume: { value: scene.fog.color } },
    vertexShader: "varying vec3 p; void main(){ vec4 m = modelMatrix * vec4(position, 1.); p = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }",
    fragmentShader: `varying vec3 p; uniform float t, n; uniform sampler2D carte; uniform vec4 zone; uniform vec3 brume;
      void main(){ float d = texture2D(carte, (p.xz - zone.xy) / zone.zw).r;
        float loin = length(p - cameraPosition), f = 1. - smoothstep(300., 1100., loin);
        float v = sin(p.x * .09 + t * .9 + sin(p.z * .05)) + sin(p.z * .13 - t * 1.1 + sin(p.x * .07));
        vec3 c = mix(vec3(.12, .62, .66), vec3(.02, .25, .42), smoothstep(0., 170., d));
        c += v * .018 * f;
        float ecume = smoothstep(.55, 1., sin(d * .33 - t * .8 + sin(p.x * .11 + p.z * .09) * .9)) * (1. - smoothstep(2., 26., d));
        c = mix(c, vec3(.93, .98, .97), ecume * .7);
        c = mix(c, c * vec3(.1, .17, .3), n);
        c = mix(c, brume, smoothstep(600., 2600., loin));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  mer.position.y = NIVEAU; scene.add(mer);
  return { auBord, zone: new THREE.Box2(new THREE.Vector2(b[0], b[1]), new THREE.Vector2(b[2], b[3])) };
}
