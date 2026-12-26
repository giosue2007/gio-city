// Le réalisme : le ciel et les nuages, les reflets, les effets d'image (qualité « Ultra ») et la photo 7K.
import * as THREE from "three";
import { brume, nuit } from "./kit.js";

export const SOLEIL = { value: new THREE.Vector3(-190, 260, 170).normalize() };       // il descend le soir
export const voile = { value: 1 };                                                    // 1 = grand soleil, 0 = caché par les nuages
export const soir = { value: 0 };                                                     // 1 = le soleil se couche
const SOLEIL_GLSL = "sol";

// la même couleur de ciel sert au ciel et aux reflets dans la mer
export const CIEL_GLSL = `
  uniform vec3 haut, bas, sol; uniform float n, voile, soir;
  vec3 couleurCiel(vec3 v){
    float y = max(v.y, 0.); vec3 c = mix(bas, haut, 1. - exp(-y * 3.4)); float s = max(dot(v, ${SOLEIL_GLSL}), 0.);
    c += vec3(1., .34, .1) * soir * voile * pow(s, 3.) * exp(-y * 5.) * .75;
    return c + (vec3(1., .82, .55) * (pow(s, 6.) * .16 + pow(s, 60.) * .35) * (1. - n) * voile) + vec3(.5, .62, 1.) * pow(s, 90.) * .12 * n;
  }`;
const BRUIT_GLSL = `
  float hh(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float br(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * br(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }`;

export function creerCiel(temps) {
  const u = { haut: { value: new THREE.Color() }, bas: { value: brume.value }, n: nuit, sol: SOLEIL, voile, soir, t: temps, disque: { value: 1 } };
  const ciel = new THREE.Mesh(new THREE.SphereGeometry(3200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u,
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 d; uniform float t, disque; ${CIEL_GLSL} ${BRUIT_GLSL}
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.71))) * 43758.5); }
      void main(){ vec3 v = normalize(d), c = couleurCiel(v); float s = max(dot(v, ${SOLEIL_GLSL}), 0.);
        vec3 k = v * 160., g = floor(k); c += step(.996, h3(g)) * smoothstep(.45, .1, length(fract(k) - .5)) * n * voile * smoothstep(.02, .2, v.y);
        c += disque * voile * (smoothstep(.99985, .99993, s) * 24. * vec3(1., .93, .8) * (1. - n) + smoothstep(.9996, .99972, s) * vec3(1.1, 1.15, 1.3) * n);
        if (v.y > .015) {                                                     // les nuages : un bruit étalé sur un plafond très haut
          vec2 p = v.xz / (v.y + .16) * 1.25 + vec2(t * .006, t * .002); float f = fbm(p), a = smoothstep(.47 - .42 * (1. - voile), .72 - .4 * (1. - voile), f) * smoothstep(.015, .16, v.y);
          float ombre = smoothstep(.35, .9, fbm(p + ${SOLEIL_GLSL}.xz * .14)); vec3 nuage = mix(vec3(1.25, 1.22, 1.16), vec3(.55, .62, .72), ombre) + pow(s, 12.) * .5 * voile;
          nuage = mix(nuage, mix(vec3(1.25, .55, .38), vec3(.42, .3, .46), ombre) + vec3(1., .5, .2) * pow(s, 6.) * .5, soir * voile); nuage = mix(nuage * vec3(.52, .56, .62), nuage, voile);
          c = mix(c, mix(nuage, vec3(.03, .045, .08), n), a * .9);
        }
        if (v.y < 0.) c = mix(c, mix(vec3(.24, .24, .2), vec3(.01, .015, .03), n), smoothstep(0., -.12, v.y));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  ciel.renderOrder = -1; return { ciel, u };
}

// la mer : de petites vagues, le ciel qui se reflète, le soleil qui brille dessus
export function matiereMer(temps, carte, zone, cielU) {
  return new THREE.ShaderMaterial({ uniforms: { t: temps, carte: { value: carte }, zone: { value: zone }, haut: cielU.haut, bas: cielU.bas, n: nuit, sol: SOLEIL, voile, soir },
    vertexShader: "varying vec3 p; void main(){ vec4 m = modelMatrix * vec4(position, 1.); p = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }",
    fragmentShader: `varying vec3 p; uniform float t; uniform sampler2D carte; uniform vec4 zone; ${CIEL_GLSL} ${BRUIT_GLSL}
      float vagues(vec2 q){ return br(q * .11 + t * vec2(.16, .1)) * 1.5 + br(q * .31 - t * vec2(.2, .28)) * .62 + br(q * .95 + t * vec2(.5, -.35)) * .2 + br(q * 2.6 - t * vec2(.7, .5)) * .06; }
      void main(){ float d = texture2D(carte, (p.xz - zone.xy) / zone.zw).r; vec3 o = cameraPosition - p; float loin = length(o), calme = 1. / (1. + loin * .006); vec3 v = o / loin;
        float e = .12 + loin * .002, a = vagues(p.xz), dx = (vagues(p.xz + vec2(e, 0.)) - a) / e, dz = (vagues(p.xz + vec2(0., e)) - a) / e;
        vec3 N = normalize(vec3(-dx * .42 * calme, 1., -dz * .42 * calme)), r = reflect(-v, N); r.y = abs(r.y);
        float f = .02 + .98 * pow(1. - max(dot(N, v), 0.), 5.); f = min(f, .82);
        vec3 fond = mix(vec3(.10, .52, .50), vec3(.008, .085, .15), smoothstep(-6., 120., d)); fond *= .85 + .3 * a * calme; fond = mix(fond, fond * vec3(.05, .08, .16), n);
        vec3 c = mix(fond, couleurCiel(r), f); float s = max(dot(r, ${SOLEIL_GLSL}), 0.);
        c += voile * (mix(vec3(1., .9, .7), vec3(1., .5, .22), soir) * (1. - n) * 5. + vec3(.5, .6, .9) * n) * pow(s, 420.) + mix(vec3(1., .85, .6), vec3(1., .42, .16), soir) * pow(s, 40.) * (.22 + .4 * soir) * (1. - n) * voile;
        float bord = d + (br(p.xz * .22 + t * .1) - .5) * 9., ecume = smoothstep(.45, 1., sin(bord * .36 - t * .75)) * (1. - smoothstep(1., 22., d)) + (1. - smoothstep(-1.5, 2.5, d + sin(t * .6 + p.x * .05) * 1.4)) * .8;
        ecume *= .35 + .9 * br(p.xz * 1.7 + t * .3); c = mix(c, vec3(.86, .92, .93) * (1. - .85 * n), clamp(ecume, 0., .85));
        c = mix(c, bas, 1. - exp(-pow(loin * .00031, 1.6)));
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
}

// ce que les vitres et les carrosseries reflètent : le ciel de jour, et le ciel de nuit
export function creerReflets(rendu, ciel, u, regler) {
  const usine = new THREE.PMREMGenerator(rendu), images = {};
  return (n, s, g) => {                                    // une image du ciel par ambiance : jour, soir, nuit, avec ou sans nuages
    const a = [n > 0.6 ? 1 : 0, s > 0.5 && n < 0.6 ? 1 : 0, g > 0.5 ? 1 : 0], cle = a.join("");
    if (!images[cle]) { const scene = new THREE.Scene(); regler(a[1] ? 0.3 : a[0], a[1], a[2]); u.disque.value = 0; const c = ciel.clone(); c.position.set(0, 0, 0); c.updateMatrixWorld(); scene.add(c); images[cle] = usine.fromScene(scene, 0, 1, 5000).texture; u.disque.value = 1; regler(n, s, g); }
    return images[cle];
  };
}

// la qualité « Ultra » : ombres douces dans les coins, lumières qui débordent, bords lissés
export async function creerEffets(rendu, scene, camera) {
  const [{ EffectComposer }, { RenderPass }, { GTAOPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all(["EffectComposer", "RenderPass", "GTAOPass", "UnrealBloomPass", "OutputPass"].map((f) => import(`../vendor/jsm/post/${f}.js`)));
  const cible = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4 }), c = new EffectComposer(rendu, cible);
  const base = new RenderPass(scene, camera), coins = new GTAOPass(scene, camera, 16, 16), halo = new UnrealBloomPass(new THREE.Vector2(16, 16), 0.22, 0.5, 1.05);
  coins.updateGtaoMaterial({ radius: 2.4, distanceExponent: 1.4, thickness: 1.5, scale: 1.15 }); coins.blendIntensity = 0.9;
  const cacher = coins.overrideVisibility.bind(coins);                       // les feuilles et les halos ne comptent pas pour les ombres des coins
  coins.overrideVisibility = function () { cacher(); this.scene.traverse((o) => { if ((o.userData.sansAO || o.material?.transparent) && this._visibilityCache.has(o) === false) { this._visibilityCache.set(o, o.visible); o.visible = false; } }); };
  for (const p of [base, coins, halo, new OutputPass()]) c.addPass(p);
  return { taille(w, h, r) { c.setPixelRatio(r); c.setSize(w, h); },
    dessiner(s, cam) {
      base.scene = coins.scene = s; base.camera = coins.camera = cam;
      for (const m of [coins.gtaoMaterial, coins.depthRenderMaterial]) { m.uniforms.cameraNear.value = cam.near; m.uniforms.cameraFar.value = cam.far; }
      for (const m of [coins.gtaoMaterial, coins.pdMaterial]) { m.uniforms.cameraProjectionMatrix?.value.copy(cam.projectionMatrix); m.uniforms.cameraProjectionMatrixInverse?.value.copy(cam.projectionMatrixInverse); }
      c.render();
    } };
}

// la photo 7K : 7168 x 4032 points, dessinée en 16 morceaux puis recollée
export async function photo7K(rendu, scene, camera) {
  const W = 7168, H = 4032, N = 4, w = W / N, h = H / N, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d"), cam = camera.clone(), taille = rendu.getSize(new THREE.Vector2()), ratio = rendu.getPixelRatio();
  cam.aspect = W / H; rendu.setPixelRatio(1); rendu.setSize(w, h, false);
  try {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { cam.setViewOffset(W, H, i * w, j * h, w, h); rendu.render(scene, cam); g.drawImage(rendu.domElement, i * w, j * h); }
  } finally { rendu.setPixelRatio(ratio); rendu.setSize(taille.x, taille.y, false); }
  return new Promise((ok, non) => c.toBlob((b) => (b ? ok(b) : non(new Error("photo vide"))), "image/jpeg", 0.93));
}
