// La boîte à outils de Gio City : tout ce qui sert à construire un quartier.
//
// Pour rester fluide, un quartier ne crée pas mille objets : le « Chantier »
// ramasse toutes les formes, puis les colle en un seul gros objet par matière.
// Les choses répétées (arbres, lampadaires...) sont dessinées en une seule fois.
import * as THREE from "three";
import { FontLoader } from "../vendor/jsm/FontLoader.js";
import { TextGeometry } from "../vendor/jsm/TextGeometry.js";

// ------------------------------------------------------------------ hasard (toujours le même)
export function hasard(graine) {
  let s = graine;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  r.entre = (a, b) => a + (b - a) * r();
  r.choix = (liste) => liste[Math.floor(r() * liste.length)];
  return r;
}

// ------------------------------------------------------------------ textures dessinées
export function toile(w, h, dessin, repete = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  dessin(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// 4 x 4 fenêtres. mode : "jour", "nuit" (seulement les lumières), "relief" (blanc = devant, noir = en retrait)
function dessinFacade(mode) {
  const r = hasard(11);
  return (g, w, h) => {
    const p = w / 4, e = w / 1024, jour = mode === "jour", nuitee = mode === "nuit", relief = mode === "relief";
    g.fillStyle = nuitee ? "#000" : relief ? "#b0b0b0" : "#f4f1ea"; g.fillRect(0, 0, w, h);
    if (jour) for (let i = 0; i < 5200; i++) { g.fillStyle = r() < 0.5 ? "rgba(120,100,80,.05)" : "rgba(255,255,255,.12)"; g.fillRect(r() * w, r() * h, (1 + r() * 9) * e, (1 + r() * 4) * e); }
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const X = x * p, Y = y * p, allume = r() < 0.5, ton = r(), ferme = r() < 0.12, rideau = r(), fx = X + p * 0.34, fy = Y + p * 0.17, fw = p * 0.32, fh = p * 0.6;
      const volet = (vx, vw) => {
        if (nuitee) { if (ferme) { g.fillStyle = "#000"; g.fillRect(vx, fy, vw, fh); } return; }
        g.fillStyle = relief ? "#d8d8d8" : "#5f8077"; g.fillRect(vx, fy - 4 * e, vw, fh + 8 * e);
        for (let k = 0; k < 17; k++) { const yy = fy + (k + 0.4) * fh / 17; g.fillStyle = relief ? "#909090" : "rgba(10,30,28,.42)"; g.fillRect(vx + 7 * e, yy, vw - 14 * e, 5 * e); if (jour) { g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(vx + 7 * e, yy + 6 * e, vw - 14 * e, 2 * e); } }
        if (jour) { g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(vx - 2 * e, fy + fh + 4 * e, vw + 5 * e, 5 * e); }
      };
      if (nuitee) { if (allume && !ferme) { const d = g.createLinearGradient(0, fy, 0, fy + fh); d.addColorStop(0, ton < 0.7 ? "#ffd08a" : "#ffe9c4"); d.addColorStop(1, ton < 0.7 ? "#c9803a" : "#d9b27a"); g.fillStyle = d; g.fillRect(fx, fy, fw, fh); g.fillStyle = "rgba(90,40,10,.5)"; g.fillRect(fx, fy, fw * 0.2 * (1 + rideau), fh); g.fillStyle = "#1a0d04"; g.fillRect(fx + fw / 2 - 4 * e, fy, 8 * e, fh); g.fillRect(fx, fy + fh * 0.33, fw, 7 * e); } if (ferme) { volet(fx, fw / 2); volet(fx + fw / 2, fw / 2); } continue; }
      g.fillStyle = relief ? "#e4e4e4" : "#fffdf8"; g.fillRect(fx - 13 * e, fy - 15 * e, fw + 26 * e, fh + 26 * e);                 // l'encadrement
      if (jour) { g.strokeStyle = "rgba(90,75,60,.35)"; g.lineWidth = 2 * e; g.strokeRect(fx - 13 * e, fy - 15 * e, fw + 26 * e, fh + 26 * e); }
      if (relief) { g.fillStyle = "#202020"; g.fillRect(fx, fy, fw, fh); } else {
        const v = g.createLinearGradient(0, fy, 0, fy + fh); v.addColorStop(0, "#1d333f"); v.addColorStop(0.5, "#35586a"); v.addColorStop(1, "#1a2c36"); g.fillStyle = v; g.fillRect(fx, fy, fw, fh);
        g.fillStyle = "rgba(236,232,220,.55)"; const l = fw * (0.12 + rideau * 0.16); g.fillRect(fx, fy, l, fh); g.fillRect(fx + fw - l, fy, l, fh);
        g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(fx, fy, fw, 11 * e); g.fillRect(fx, fy, 6 * e, fh);                              // l'ombre du mur sur la vitre
      }
      g.fillStyle = relief ? "#787878" : "#fbfaf5"; g.fillRect(fx + fw / 2 - 4 * e, fy, 8 * e, fh); g.fillRect(fx, fy + fh * 0.33, fw, 7 * e); g.strokeStyle = g.fillStyle; g.lineWidth = 7 * e; g.strokeRect(fx + 3 * e, fy + 3 * e, fw - 6 * e, fh - 6 * e);
      g.fillStyle = relief ? "#ffffff" : "#efe8da"; g.fillRect(fx - 20 * e, fy + fh + 9 * e, fw + 40 * e, 13 * e); if (jour) { const o = g.createLinearGradient(0, fy + fh + 22 * e, 0, fy + fh + 52 * e); o.addColorStop(0, "rgba(40,30,20,.42)"); o.addColorStop(1, "rgba(40,30,20,0)"); g.fillStyle = o; g.fillRect(fx - 18 * e, fy + fh + 22 * e, fw + 36 * e, 30 * e); }
      if (ferme) { volet(fx, fw / 2 - e); volet(fx + fw / 2 + e, fw / 2 - e); } else { volet(fx - 16 * e - p * 0.15, p * 0.15); volet(fx + fw + 16 * e, p * 0.15); }
    }
  };
}

// 4 vitrines de magasin
function dessinBoutique(mode) {
  return (g, w, h) => {
    const r = hasard(17), p = w / 4, e = w / 2048, fonds = ["#5b3626", "#174a54", "#742d28", "#2c4632"], nuitee = mode === "nuit", relief = mode === "relief";
    g.fillStyle = nuitee ? "#000" : relief ? "#a8a8a8" : "#ddd3c0"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const X = i * p, cadre = (x, y, l, H) => { if (nuitee) return; g.fillStyle = relief ? "#f0f0f0" : fonds[i]; g.fillRect(x, y, l, H); };
      cadre(X + 14 * e, h * 0.08, p - 28 * e, h * 0.92); if (!nuitee && !relief) { g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 3 * e; g.strokeRect(X + 22 * e, h * 0.11, p - 44 * e, h * 0.15); g.strokeRect(X + 38 * e, h * 0.88, p * 0.5, h * 0.09); }
      const vitre = (x, y, l, H, porte) => {
        if (relief) { g.fillStyle = "#282828"; g.fillRect(x, y, l, H); return; }
        const v = g.createLinearGradient(0, y, 0, y + H); if (nuitee) { v.addColorStop(0, "#ffd89a"); v.addColorStop(1, "#b8742f"); } else { v.addColorStop(0, "#20343d"); v.addColorStop(0.6, "#3a5a68"); v.addColorStop(1, "#22363f"); } g.fillStyle = v; g.fillRect(x, y, l, H);
        if (!porte) for (let k = 0; k < 9; k++) { const bx = x + 12 * e + k * (l - 30 * e) / 9, bh = H * (0.14 + r() * 0.3); g.fillStyle = nuitee ? `rgba(70,30,10,${0.35 + r() * 0.4})` : ["#a8493c", "#c9a24c", "#e8e0d0", "#4c7f72", "#8c5a7a"][Math.floor(r() * 5)]; g.globalAlpha = nuitee ? 1 : 0.62; g.fillRect(bx, y + H - bh, (l - 60 * e) / 10, bh); g.beginPath(); g.arc(bx + (l - 60 * e) / 20, y + H - bh, (l - 60 * e) / 24, 0, 7); g.fill(); g.globalAlpha = 1; }
        if (!nuitee) { g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(x, y, l, 12 * e); g.fillRect(x, y, 7 * e, H); }
        g.strokeStyle = nuitee ? "#2a1608" : "#efe6d2"; g.lineWidth = 7 * e; g.strokeRect(x, y, l, H); if (!porte) { g.fillStyle = g.strokeStyle; g.fillRect(x + l / 2 - 3 * e, y, 6 * e, H); } else { g.fillStyle = "#d9b15a"; g.fillRect(x + l * 0.8, y + H * 0.45, 8 * e, H * 0.14); }
      };
      vitre(X + 38 * e, h * 0.3, p * 0.52, h * 0.55, false); vitre(X + p * 0.69, h * 0.3, p * 0.21, h * 0.69, true);
      if (nuitee) { g.fillStyle = "#ffe9c4"; g.fillRect(X + 60 * e, h * 0.16, p * 0.62, h * 0.04); } else { g.fillStyle = relief ? "#ffffff" : "#f0dfb6"; for (let k = 0; k < 8; k++) g.fillRect(X + (62 + k * 40) * e, h * 0.155, (18 + (k * 7) % 14) * e, h * 0.055); }
    }
  };
}

const dessinTuiles = (relief) => (g, w, h) => {                          // des tuiles rondes, en rangées
  g.fillStyle = relief ? "#000" : "#6a5a52"; g.fillRect(0, 0, w, h);
  const r = hasard(5), n = 12, L = w / n, H = h / 8;
  for (let y = 0; y < 8; y++) for (let x = 0; x < n; x++) {
    const X = x * L, Y = y * H, l = 176 + r() * 79, d = g.createLinearGradient(X, 0, X + L, 0), c = (k) => (relief ? `rgb(${k * 255},${k * 255},${k * 255})` : `rgb(${l * (0.45 + 0.55 * k)},${l * (0.45 + 0.52 * k)},${l * (0.45 + 0.5 * k)})`);
    d.addColorStop(0, c(0.05)); d.addColorStop(0.28, c(0.8)); d.addColorStop(0.5, c(1)); d.addColorStop(0.75, c(0.7)); d.addColorStop(1, c(0)); g.fillStyle = d; g.fillRect(X, Y, L, H);
    const o = g.createLinearGradient(0, Y, 0, Y + H * 0.3); o.addColorStop(0, "rgba(0,0,0,.6)"); o.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = o; g.fillRect(X, Y, L, H * 0.3);
  }
};
const dessinDalles = (relief) => (g, w, h) => {
  const r = hasard(9), p = w / 8;
  g.fillStyle = relief ? "#000" : "#a89f90"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const l = 214 + r() * 41, X = x * p + 1.5, Y = y * p + 1.5; g.fillStyle = relief ? `rgb(${200 + r() * 40},${200},${200})` : `rgb(${l},${l * 0.99},${l * 0.97})`; g.fillRect(X, Y, p - 3, p - 3);
    if (!relief) for (let k = 0; k < 46; k++) { g.fillStyle = r() < 0.5 ? `rgba(90,75,60,${r() * 0.16})` : `rgba(255,255,255,${r() * 0.2})`; g.fillRect(X + r() * (p - 6), Y + r() * (p - 6), 1 + r() * 3, 1 + r() * 2); }
  }
};
// les feuilles : à gauche une touffe, à droite une palme (le vide est transparent)
function dessinFeuilles(g, w, h) {
  const r = hasard(77), c = w / 4;
  for (let i = 0; i < 620; i++) {
    const a = r() * 6.2832, d = Math.sqrt(r()) * c * 0.86, x = c + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * (h / (w / 2)), l = 120 + r() * 135; g.save(); g.translate(x, y); g.rotate(r() * 6.2832);
    g.fillStyle = `rgb(${l * 0.93},${l},${l * 0.72})`; g.beginPath(); g.ellipse(0, 0, 21 + r() * 11, 8 + r() * 4, 0, 0, 6.3); g.fill(); g.strokeStyle = "rgba(0,0,0,.2)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.stroke(); g.restore();
  }
  const X = w * 0.75; g.lineCap = "round";
  for (let i = 0; i < 46; i++) { const y = h - 12 - i * (h - 24) / 46, L = w * 0.2 * Math.sin(Math.PI * Math.min(1, 0.16 + i / 46 * 0.9)); for (const s of [-1, 1]) { const l = 130 + r() * 110; g.strokeStyle = `rgb(${l * 0.9},${l},${l * 0.7})`; g.lineWidth = 8.5; g.beginPath(); g.moveTo(X, y); g.quadraticCurveTo(X + s * L * 0.6, y - 16, X + s * L, y - 4 + 20 * r()); g.stroke(); } }
  g.strokeStyle = "#cfc88a"; g.lineWidth = 8; g.beginPath(); g.moveTo(X, h); g.lineTo(X, 14); g.stroke();
}

// ------------------------------------------------------------------ matières (les mêmes pour toute la ville)
export const nuit = { value: 0 };           // 0 = jour, 1 = nuit
export const neige = { value: 0 };          // 0 = rien, 1 = la ville est blanche
export const pluie = { value: 0 };          // 0 = sec, 1 = il pleut : le sol est mouillé
export const brume = { value: new THREE.Color("#bfe0ec") };        // la couleur de l'horizon
export const detail = { value: 1 };         // 1 = le grain des matières de près
const lointain = { value: 1 };

// Ajoute à une matière : la neige, le grain (herbe, goudron, crépi), les vitres qui brillent et la brume au loin.
export function enneiger(matiere, cle, avant = null, { grain = true, vitres = false } = {}) {
  const vraie = matiere.isMeshStandardMaterial === true;
  matiere.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uNeige: neige, uPluie: pluie, uBrume: brume, uDetail: detail, uLoin: lointain }); if (avant) avant(s);
    s.vertexShader = "varying float vHaut; varying vec3 vMonde, vNorMonde;\n" + s.vertexShader.replace("#include <defaultnormal_vertex>", `#include <defaultnormal_vertex>
      vec3 nHaut = objectNormal;
      #ifdef USE_INSTANCING
        nHaut = mat3(instanceMatrix) * nHaut;
      #endif
      vNorMonde = normalize(mat3(modelMatrix) * nHaut); vHaut = vNorMonde.y;`).replace("#include <project_vertex>", `#include <project_vertex>
      vec4 pMonde = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        pMonde = instanceMatrix * pMonde;
      #endif
      vMonde = (modelMatrix * pMonde).xyz;`);
    s.fragmentShader = `uniform float uNeige, uPluie, uDetail, uLoin; uniform vec3 uBrume; varying float vHaut; varying vec3 vMonde, vNorMonde; float vitre = 0., relief = 0., mouille = 0., flaque = 0.;
      float hG(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float bG(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hG(i), hG(i + vec2(1, 0)), f.x), mix(hG(i + vec2(0, 1)), hG(i + vec2(1, 1)), f.x), f.y); }\n` + s.fragmentShader.replace("#include <color_fragment>", `
      ${vitres ? "vitre = smoothstep(1.7, 2.4, sampledDiffuseColor.b / max(sampledDiffuseColor.r, .004)) * step(sampledDiffuseColor.g, sampledDiffuseColor.b);" : ""}
      #include <color_fragment>
      ${vraie && grain ? `if (uDetail > .5) {
        vec3 an = abs(vNorMonde); vec2 q = an.y > .6 ? vMonde.xz : an.x > an.z ? vMonde.zy : vMonde.xy; float fl = fwidth(q.x) + fwidth(q.y);
        float gros = bG(q * .23), moyen = mix(.5, bG(q * 1.9), 1. - smoothstep(.2, .7, fl)), fin = mix(.5, bG(q * 9.), 1. - smoothstep(.04, .16, fl));
        vec3 c0 = diffuseColor.rgb; float mx = max(c0.r, max(c0.g, c0.b)), mn = min(c0.r, min(c0.g, c0.b));
        float herbe = smoothstep(1.12, 1.35, c0.g / max(c0.r, .004)) * smoothstep(1.7, 2.4, c0.g / max(c0.b, .004)) * smoothstep(.5, .8, vHaut), goudron = (1. - smoothstep(.02, .05, mx - mn)) * (1. - smoothstep(.16, .22, mx)) * step(.03, mn);
        diffuseColor.rgb *= mix(.9 + .13 * gros + .07 * moyen, (.36 + .5 * gros + .34 * moyen + .5 * fin) * .5, herbe); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1., .62), herbe * gros * .7);
        diffuseColor.rgb *= 1. + goudron * (fin - .5) * .7 - goudron * smoothstep(.62, .75, gros) * .16;
        if (an.y < .5) diffuseColor.rgb *= 1. - .2 * smoothstep(1.6, 0., vMonde.y) * (.5 + gros);                       // le bas des murs est un peu sale
        relief = (moyen * .5 + fin * .5) * mix(.012, .11, herbe) * (1. - vitre);
      }` : ""}
      float clair = dot(diffuseColor.rgb, vec3(.3, .59, .11)), blanc = uNeige * smoothstep(.4, .85, vHaut) * mix(.2, .9, smoothstep(.1, .2, clair));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .85, .93), blanc);
      if (uPluie > .01) {                                                        // le sol mouillé : plus sombre, et des flaques qui brillent
        float vert = smoothstep(1.12, 1.35, diffuseColor.g / max(diffuseColor.r, .004)); mouille = uPluie * smoothstep(.5, .92, vHaut) * (1. - blanc);
        flaque = smoothstep(.56, .7, bG(vMonde.xz * .13) * .7 + bG(vMonde.xz * .5) * .3) * (1. - vert) * step(.97, vHaut); diffuseColor.rgb *= 1. - mouille * (.3 + .25 * flaque); mouille *= 1. - .85 * vert; relief *= 1. - mouille * flaque;
      }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .05, vitre); roughnessFactor = mix(roughnessFactor, mix(.34, .05, flaque), mouille);")
      .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor, .5, vitre); if (vitre > .5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .56, .6), .55);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      ${vraie && grain ? `if (uDetail > .5 && relief > 0.) { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), R1 = cross(sy, normal), R2 = cross(normal, sx); float dt = dot(sx, R1); vec3 gr = sign(dt) * (dFdx(relief) * R1 + dFdy(relief) * R2); normal = normalize(abs(dt) * normal - gr); }` : ""}`)
      .replace("#include <tonemapping_fragment>", "gl_FragColor.rgb = mix(gl_FragColor.rgb, uBrume, uLoin * (1. - exp(-pow(length(vViewPosition) * .00031, 1.6))));\n#include <tonemapping_fragment>");
  };
  matiere.customProgramCacheKey = () => "gio-" + cle + (vraie ? "-v" : ""); return matiere;
}

// « fluide » = des matières simples ; « belle » et « ultra » = des matières qui réagissent à la lumière comme en vrai
let belle = true;
export const matiere = ({ brut = 0.86, metal = 0, env = 1, bumpMap = null, bumpScale = 1, ...o } = {}) => (belle
  ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: brut, metalness: metal, envMapIntensity: env, bumpMap, bumpScale, ...o }) : new THREE.MeshLambertMaterial({ vertexColors: true, ...o }));

export function creerMatieres(qualite = "belle") {
  belle = qualite !== "fluide"; const g = belle ? 1024 : 512, gris = (t) => { t.colorSpace = THREE.NoColorSpace; return t; }, L = matiere;
  const feuilles = toile(1024, 512, dessinFeuilles, false);
  const m = {
    uni: L(),
    facade: L({ map: toile(g, g, dessinFacade("jour")), emissive: 0xffffff, emissiveMap: toile(512, 512, dessinFacade("nuit")), bumpMap: belle ? gris(toile(g, g, dessinFacade("relief"))) : null, bumpScale: 2.2 }),
    boutique: L({ map: toile(g * 2, g * 0.375, dessinBoutique("jour")), emissive: 0xffffff, emissiveMap: toile(1024, 192, dessinBoutique("nuit")), bumpMap: belle ? gris(toile(1024, 192, dessinBoutique("relief"))) : null, bumpScale: 2 }),
    tuiles: L({ map: toile(512, 512, dessinTuiles(false)), bumpMap: belle ? gris(toile(256, 256, dessinTuiles(true))) : null, bumpScale: 4, brut: 0.8 }),
    dalles: L({ map: toile(512, 512, dessinDalles(false)), bumpMap: belle ? gris(toile(256, 256, dessinDalles(true))) : null, bumpScale: 1.2, brut: 0.78 }),
    enseigne: L({ brut: 0.45 }),              // brille la nuit (lettres, lampes)
    eclaire: L(),                             // éclairé par des projecteurs la nuit (tribunes)
    laque: L({ brut: 0.22, metal: 0.15, env: 1.25 }),      // la carrosserie des voitures
    gens: L({ brut: 0.9 }),
    vitre: L({ brut: 0.04, metal: 0.35, env: 1.3, transparent: true, opacity: 0.42, depthWrite: false }),
    feuilles: L({ map: feuilles, alphaTest: 0.42, side: THREE.DoubleSide, brut: 0.75, env: 0.7 }),
  };
  for (const nom of ["uni", "tuiles", "dalles"]) enneiger(m[nom], nom);
  for (const nom of ["facade", "boutique"]) enneiger(m[nom], nom, null, { vitres: true });
  enneiger(m.laque, "laque", null, { grain: false }); enneiger(m.vitre, "vitre", null, { grain: false });
  // les feuilles : éclairées comme une boule, des deux côtés, avec un peu de lumière qui passe au travers
  enneiger(m.feuilles, "feuilles", (s) => { s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n normal = normalize(vNormal);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * .05;"); }, { grain: false });
  // les gens : chaque bras et chaque jambe se balance (uv = force du geste, hauteur de l'épaule ou de la hanche)
  enneiger(m.gens, "gens", (s) => { s.vertexShader = "attribute float pas;\n" + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      if (uv.x != 0.) { float an = sin(pas) * uv.x, h = transformed.y - uv.y; transformed.y = uv.y + h * cos(an) - transformed.z * sin(an); transformed.z = h * sin(an) + transformed.z * cos(an); }`); }, { grain: false });
  for (const [nom, force] of [["enseigne", "1.5"], ["eclaire", ".5"]]) enneiger(m[nom], nom, (s) => {
    s.uniforms.uNuit = nuit;
    s.fragmentShader = "uniform float uNuit;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * uNuit * ${force};`);
  }, { grain: nom === "eclaire" });
  m.regler = (n) => { m.facade.emissiveIntensity = n * 1.05; m.boutique.emissiveIntensity = n * 1.1; };
  return m;
}

// ------------------------------------------------------------------ police des lettres 3D
let police = null;
export async function chargerPolice() {
  police = new FontLoader().parse(await (await fetch("polices/helvetiker_bold.typeface.json")).json());
}

// ------------------------------------------------------------------ rectangle arrondi « balayé »
// profil = [[écart, hauteur, couleur?], ...] depuis le bas dehors, par le haut, vers le dedans.
// Sert pour les îlots, la plage, le stade, les bassins.
export function balayage(demiX, demiZ, rayon, profil, { coin = 6, fond = false, echelle = 4, couleur = null } = {}) {
  const contour = [];
  for (let c = 0; c < 4; c++) for (let i = 0; i <= coin; i++) {
    const a = (c + i / coin) * Math.PI / 2, nx = Math.cos(a), nz = Math.sin(a);
    const sx = c === 0 || c === 3 ? 1 : -1, sz = c < 2 ? 1 : -1;
    contour.push([sx * (demiX - rayon), sz * (demiZ - rayon), nx, nz]);
  }
  contour.push(contour[0]);
  const pos = [], nor = [], uv = [], col = [], idx = [], C = new THREE.Color();
  const point = (p, [e, y]) => [p[0] + p[2] * (rayon + e), y, p[1] + p[3] * (rayon + e)];
  let v0 = 0;
  for (let k = 0; k < profil.length - 1; k++) {
    const A = profil[k], B = profil[k + 1], de = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(de, dy) || 1;
    const base = pos.length / 3; let u = 0;
    contour.forEach((p, i) => {
      const a = point(p, A), b = point(p, B);
      if (i) { const q = point(contour[i - 1], A); u += Math.hypot(a[0] - q[0], a[2] - q[2]) / echelle; }
      pos.push(...a, ...b);
      const n = [p[2] * dy / l, -de / l, p[3] * dy / l];
      nor.push(...n, ...n); uv.push(u, v0 / echelle, u, (v0 + l) / echelle);
      C.set((couleur && couleur(k, p[2], p[3])) || A[2] || "#ffffff");
      col.push(C.r, C.g, C.b, C.r, C.g, C.b);
      if (i) { const a1 = base + (i - 1) * 2; idx.push(a1, a1 + 1, a1 + 2, a1 + 1, a1 + 3, a1 + 2); }
    });
    v0 += l;
  }
  if (fond) {                                   // ferme le milieu à plat
    const F = profil[profil.length - 1], base = pos.length / 3;
    C.set(F[2] || "#ffffff");
    const ajoute = (x, z) => { pos.push(x, F[1], z); nor.push(0, 1, 0); uv.push(x / echelle, z / echelle); col.push(C.r, C.g, C.b); };
    ajoute(0, 0);
    contour.forEach((p) => { const a = point(p, F); ajoute(a[0], a[2]); });
    for (let i = 1; i < contour.length; i++) idx.push(base, base + i + 1, base + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}

// colle des formes ensemble : [{ geo, matrice, couleur, couleur2 }]
function coller(liste) {
  let nv = 0, ni = 0;
  for (const { geo } of liste) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const V = new THREE.Vector3(), N3 = new THREE.Matrix3(), c1 = new THREE.Color(), c2 = new THREE.Color();
  let v = 0, i0 = 0;
  for (const { geo, matrice, couleur, couleur2 } of liste) {
    const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, C = geo.attributes.color;
    N3.getNormalMatrix(matrice); c1.set(couleur || "#ffffff"); c2.set(couleur2 || couleur || "#ffffff");
    const cotes = couleur2 ? geo.groups.filter((g) => g.materialIndex === 1) : [];      // les côtés des lettres
    for (let i = 0; i < P.count; i++) {
      V.fromBufferAttribute(P, i).applyMatrix4(matrice).toArray(pos, (v + i) * 3);
      V.fromBufferAttribute(N, i).applyMatrix3(N3).normalize().toArray(nor, (v + i) * 3);
      if (U) { uv[(v + i) * 2] = U.getX(i); uv[(v + i) * 2 + 1] = U.getY(i); }
      const c = cotes.some((g) => i >= g.start && i < g.start + g.count) ? c2 : c1, o = (v + i) * 3;
      col[o] = c.r * (C ? C.getX(i) : 1); col[o + 1] = c.g * (C ? C.getY(i) : 1); col[o + 2] = c.b * (C ? C.getZ(i) : 1);
    }
    const n = geo.index ? geo.index.count : P.count;
    for (let i = 0; i < n; i++) idx[i0 + i] = v + (geo.index ? geo.index.getX(i) : i);
    v += P.count; i0 += n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(
  new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(sx, sy, sz));

// fabrique un petit objet (arbre, voiture...) à partir de morceaux
export const modele = (morceaux) => coller(morceaux.map(([geo, couleur, ...m]) => ({ geo, couleur, matrice: M(...m) })));

// ------------------------------------------------------------------ objets répétés
const boule = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
const cyl = (a, b, h, n = 7) => new THREE.CylinderGeometry(a, b, h, n);
const bte = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// une coque de bateau : pointue devant (+z), un peu plus étroite en bas
export function coque(l, L, h) {
  const g = bte(l, h, L, 1, 1, 1), n = new THREE.BoxGeometry(l, h, L, 1, 1, 6), p = n.attributes.position; g.dispose();
  for (let i = 0; i < p.count; i++) {
    const t = Math.max(0, p.getZ(i) / (L / 2)), bas = p.getY(i) < 0;
    p.setX(i, p.getX(i) * (1 - t * t * 0.97) * (bas ? 0.72 : 1)); if (!bas) p.setY(i, p.getY(i) + t * t * h * 0.3);
  }
  n.translate(0, h / 2 - 0.1, 0); n.computeVertexNormals(); return n;
}

// une touffe de feuilles : des cartes tournées dans tous les sens, éclairées comme une boule
function touffe(boules, graine, n = 11) {
  const r = hasard(graine), out = [], e = new THREE.Euler(), q = new THREE.Quaternion();
  for (const [x, y, z, rayon, couleur] of boules) for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, a = r() * 6.2832, k = Math.sqrt(1 - u * u), d = [Math.cos(a) * k, u * 0.82, Math.sin(a) * k], g = new THREE.PlaneGeometry(rayon * 1.75, rayon * 1.75);
    q.setFromEuler(e.set(r() * 6.28, r() * 6.28, r() * 6.28)); g.applyQuaternion(q); g.translate(d[0] * rayon * 0.6, d[1] * rayon * 0.6, d[2] * rayon * 0.6);
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let v = 0; v < P.count; v++) { const l = Math.hypot(P.getX(v), P.getY(v), P.getZ(v)) || 1; N.setXYZ(v, P.getX(v) / l, P.getY(v) / l * 0.8 + 0.35, P.getZ(v) / l); U.setX(v, U.getX(v) * 0.5); }
    out.push([g, new THREE.Color(couleur).multiplyScalar(0.72 + 0.5 * (d[1] * 0.5 + 0.5)), x, y, z]);
  }
  return modele(out);
}
function palmes() {
  const tronc = [], feuilles = []; let x = 0;
  for (let i = 0; i < 9; i++) { tronc.push([cyl(0.2 - i * 0.006, 0.25 - i * 0.006, 0.95, 8), i % 2 ? "#8b7355" : "#7a6348", x, 0.45 + i * 0.89, 0, 0, i, 0.03]); x -= 0.028; }
  for (let i = 0; i < 15; i++) {
    const L = 4.1 + (i % 3) * 0.35, g = new THREE.PlaneGeometry(2.1, L, 2, 5); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); g.translate(0, 0, L / 2);
    const p = g.attributes.position, U = g.attributes.uv, leve = i < 6 ? 1.05 : 0.45; for (let k = 0; k < p.count; k++) { const z = p.getZ(k); p.setY(k, leve * z - (0.2 + leve * 0.08) * z * z - Math.abs(p.getX(k)) * 0.35); U.setX(k, 0.5 + U.getX(k) * 0.5); }
    g.computeVertexNormals(); const N = g.attributes.normal; for (let k = 0; k < N.count; k++) if (N.getY(k) < 0) N.setXYZ(k, -N.getX(k), -N.getY(k), -N.getZ(k));
    feuilles.push([g, i % 2 ? "#5b9a4c" : "#4a8741", -0.2, 8.1, 0, 0, i * 2.4, 0]);
  }
  return { uni: modele(tronc), feuilles: modele(feuilles) };
}
const branche = (x, z, a) => [cyl(0.07, 0.16, 2.3, 5), "#6a5340", x, 3.7, z, 0.5 * Math.cos(a), 0, -0.5 * Math.sin(a)];

export const MODELES = {
  arbre: () => ({ uni: modele([[cyl(0.2, 0.36, 3.6, 8), "#6d5744", 0, 1.8, 0], branche(0.4, 0, 1.57), branche(-0.35, 0.2, -1.2), branche(0, -0.4, 3.1)]),
    feuilles: touffe([[0, 4.7, 0, 2, "#5f9444"], [1.05, 5.3, 0.4, 1.5, "#6ba34c"], [-0.95, 5.2, -0.5, 1.55, "#588c40"], [0.1, 6.2, 0, 1.35, "#76ad55"]], 31, 8) }),
  cypres: () => ({ uni: modele([[cyl(0.14, 0.2, 1.4, 6), "#5b4635", 0, 0.7, 0], [new THREE.ConeGeometry(0.62, 7.4, 8), "#24452c", 0, 4.6, 0]]),
    feuilles: touffe([[0, 1.8, 0, 1.05, "#3f6b3c"], [0, 3.2, 0, 1.1, "#3f6b3c"], [0, 4.7, 0, 1, "#467343"], [0, 6.2, 0, 0.82, "#4b7a47"], [0, 7.6, 0, 0.55, "#53834e"]], 47, 6) }),
  palmier: palmes,
  buisson: () => ({ feuilles: touffe([[0, 0.55, 0, 0.8, "#5b8f45"], [0.75, 0.42, 0.2, 0.6, "#699f4e"]], 53, 8) }),
  auto: () => ({ laque: MODELE_VOITURE() }),
  balcon: () => modele([[bte(2.3, 0.14, 0.95), "#d9cfbd", 0, 0, 0.45], [bte(2.3, 0.05, 0.05), "#2b3338", 0, 1.02, 0.88], [bte(2.3, 0.04, 0.04), "#2b3338", 0, 0.2, 0.88], ...[-1.13, 1.13].map((x) => [bte(0.05, 0.05, 0.9), "#2b3338", x, 1.02, 0.45]), ...Array.from({ length: 7 }, (_, i) => [bte(0.035, 0.95, 0.02), "#2b3338", -1.13 + i * 0.377, 0.55, 0.88]), [bte(0.7, 0.24, 0.24), "#a4553a", 0.5, 0.2, 0.72], [boule(0.2, 0), "#c8506a", 0.32, 0.42, 0.72], [boule(0.2, 0), "#5b8f45", 0.6, 0.42, 0.72]]),
  fleurs: () => modele([[boule(0.5, 0), "#ffffff", 0, 0.35, 0], [boule(0.4, 0), "#ffffff", 0.6, 0.3, 0.3], [boule(0.42, 0), "#ffffff", -0.5, 0.3, 0.35]]),
  banc: () => modele([[bte(2.2, 0.12, 0.6), "#a8733f", 0, 0.5, 0], [bte(2.2, 0.55, 0.1), "#a8733f", 0, 0.95, -0.28],
    [bte(0.12, 0.5, 0.55), "#33424a", -0.9, 0.25, 0], [bte(0.12, 0.5, 0.55), "#33424a", 0.9, 0.25, 0]]),
  parasolPlage: () => modele([[cyl(0.05, 0.05, 2.4, 5), "#f4efe4", 0, 1.2, 0], [new THREE.ConeGeometry(1.6, 0.75, 8), "#ffffff", 0, 2.5, 0, 0.12]]),
  serviette: () => modele([[bte(0.9, 0.05, 1.9), "#ffffff", 0, 0.03, 0]]),
  bollard: () => modele([[cyl(0.28, 0.2, 0.7, 8), "#33424a", 0, 0.35, 0]]),
  voilier: () => modele([[coque(2.6, 8.5, 1.3), "#ffffff", 0, 0, 0], [bte(1.5, 0.6, 2.8), "#f1e3c6", 0, 1.55, -0.6], [cyl(0.07, 0.1, 10.5, 5), "#e9edf0", 0, 6.4, 0.7], [cyl(0.1, 0.1, 3.8, 5), "#2f7f95", 0, 2.7, -1.3, Math.PI / 2]]),
  barque: () => modele([[coque(2.1, 5.6, 1.1), "#ffffff", 0, 0, 0], [bte(1.2, 1.3, 1.4), "#fbf4e4", 0, 1.6, -1.1], [bte(1.4, 0.12, 1.6), "#d5553f", 0, 2.32, -1.1]]),
  parasol: () => modele([[cyl(0.05, 0.05, 2.6, 5), "#f4efe4", 0, 1.3, 0], [new THREE.ConeGeometry(1.7, 0.7, 8), "#ffffff", 0, 2.8, 0],
    [cyl(0.55, 0.55, 0.08, 10), "#f8f5ee", 0, 0.8, 0], [bte(0.4, 0.45, 0.4), "#b98a55", 1, 0.23, 0], [bte(0.4, 0.45, 0.4), "#b98a55", -1, 0.23, 0]]),
};
const PETITS = new Set(["balcon", "banc", "fleurs", "buisson", "serviette", "bollard"]);        // de très loin, on ne les dessine plus
const lampadaire = () => modele([[cyl(0.09, 0.16, 5, 6), "#2d4048", 0, 2.5, 0], [bte(0.7, 0.1, 0.7), "#2d4048", 0, 5.75, 0]]);
const lanterne = () => modele([[cyl(0.32, 0.22, 0.65, 6), "#ffe2a6", 0, 5.35, 0]]);

// une carrosserie découpée de profil (z = longueur, y = hauteur), avec les passages de roues
function profil(points, largeur, arrondi = 0.07) {
  const f = new THREE.Shape(); points.forEach((p, i) => { if (!i) f.moveTo(...p); else if (p.length === 2) f.lineTo(...p); else if (p[0] === "arc") f.absarc(p[1], p[2], p[3], Math.PI, 0, true); else f.quadraticCurveTo(...p); });
  const g = new THREE.ExtrudeGeometry(f, { depth: largeur - arrondi * 2, bevelEnabled: true, bevelThickness: arrondi, bevelSize: arrondi, bevelSegments: 2, curveSegments: 7 }); g.translate(0, 0, -(largeur - arrondi * 2) / 2); g.rotateY(-Math.PI / 2); return g;
}
const roueAuto = (x, z) => [[cyl(0.35, 0.35, 0.24, 18), "#17191b", x, 0.35, z, 0, 0, Math.PI / 2], [cyl(0.22, 0.22, 0.26, 12), "#b9c0c6", x, 0.35, z, 0, 0, Math.PI / 2], [cyl(0.07, 0.07, 0.28, 8), "#5a6066", x, 0.35, z, 0, 0, Math.PI / 2]];
const ROUES = [[-0.8, 1.36], [0.8, 1.36], [-0.8, -1.33], [0.8, -1.33]].flatMap(([x, z]) => roueAuto(x, z));
const BAS = [[-2.12, 0.34], [-1.75, 0.3], ["arc", -1.33, 0.34, 0.42], [-0.91, 0.26], [0.94, 0.26], ["arc", 1.36, 0.34, 0.42], [1.78, 0.3], [2.1, 0.34], [2.2, 0.42, 2.18, 0.62], [2.12, 0.78, 1.8, 0.84], [1.2, 0.96, 0.85, 0.97]];
const PHARES = [...[-0.62, 0.62].flatMap((x) => [[bte(0.4, 0.13, 0.1), "#fffbe8", x, 0.66, 2.12], [bte(0.42, 0.12, 0.08), "#c81d1d", x, 0.78, -2.13], [bte(0.16, 0.1, 0.1), "#111417", x * 1.55, 0.98, 0.72]]), [bte(0.9, 0.14, 0.08), "#15181a", 0, 0.48, 2.15], [bte(0.46, 0.12, 0.05), "#f2f2ee", 0, 0.52, -2.17], [bte(1.5, 0.12, 4), "#15181a", 0, 0.26, 0]];
export const MODELE_VOITURE = () => modele([
  [profil([...BAS, [-1.6, 1], [-2.1, 0.97, -2.17, 0.8], [-2.2, 0.5, -2.12, 0.34]], 1.72), "#ffffff"],
  [profil([[-1.62, 0.96], [-1.2, 1.38, -0.75, 1.4], [0, 1.42], [0.3, 1.4, 0.95, 0.95]], 1.46, 0.1), "#141d22"], [profil([[-0.98, 1.38], [-0.7, 1.45, -0.3, 1.46], [0.02, 1.45], [0.15, 1.43, 0.2, 1.38]], 1.34, 0.05), "#ffffff"],
  ...PHARES, ...ROUES]);
// la même, sans toit : la voiture que tu conduis (la carrosserie à part, pour changer de couleur)
export const CABRIOLET = () => ({ caisse: modele([[profil([...BAS, [0.7, 0.9], [0.55, 0.62], [-1.0, 0.62], [-1.12, 0.98], [-1.7, 1], [-2.1, 0.97, -2.17, 0.8], [-2.2, 0.5, -2.12, 0.34]], 1.76), "#ffffff"], ...[-0.8, 0.8].map((x) => [bte(0.12, 0.34, 1.75), "#ffffff", x, 0.78, -0.2])]),
  reste: modele([...PHARES, ...ROUES, ...[-0.38, 0.38].flatMap((x) => [[bte(0.56, 0.16, 0.6), "#d9b48a", x, 0.72, -0.3], [bte(0.56, 0.62, 0.15), "#d9b48a", x, 1, -0.68, -0.16], [bte(0.3, 0.18, 0.12), "#d9b48a", x, 1.36, -0.74, -0.16]]),
    [bte(1.5, 0.12, 0.3), "#1b1f22", 0, 0.92, 0.5], [new THREE.TorusGeometry(0.18, 0.025, 6, 18), "#15181a", -0.38, 1, 0.28, -0.4], [bte(1.48, 0.04, 0.05), "#c9ced2", 0, 1.38, 0.46]]),
  vitre: modele([[bte(1.46, 0.5, 0.03), "#cfe3ea", 0, 1.14, 0.6, -0.55]]) });

// un passant : habits, pantalon, peau. uv.x = force du balancement, uv.y = hauteur de la hanche ou de l'épaule
const membre = (g, force = 0, y = 0) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, force, y); return g; };
export const PASSANT = () => {
  const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 2, 7), pose = (g, x, y, z) => g.translate(x, y, z);
  return { haut: modele([[membre(pose(cap(0.17, 0.32).scale(1.08, 1, 0.68), 0, 1.2, 0)), "#ffffff"], [membre(pose(cap(0.15, 0.1).scale(1.05, 1, 0.75), 0, 1.0, 0)), "#e8e8e8"], ...[-1, 1].map((s) => [membre(pose(cap(0.052, 0.4), s * 0.235, 1.2, 0), s * 0.55, 1.42), "#f2f2f2"])]),
    bas: modele([...[-1, 1].flatMap((s) => [[membre(pose(cap(0.078, 0.66), s * 0.09, 0.52, 0), -s * 0.5, 0.92), "#ffffff"], [membre(pose(bte(0.095, 0.08, 0.26), s * 0.09, 0.04, 0.05), -s * 0.5, 0.92), "#3a3330"]]), [membre(pose(cap(0.13, 0.06).scale(1.05, 1, 0.8), 0, 0.9, 0)), "#ffffff"]]),
    peau: modele([[membre(pose(new THREE.SphereGeometry(0.105, 12, 9).scale(0.9, 1.18, 1), 0, 1.66, 0.01)), "#ffffff"], [membre(pose(cyl(0.05, 0.06, 0.12, 7), 0, 1.52, 0)), "#ffffff"], [membre(pose(new THREE.SphereGeometry(0.115, 12, 7, 0, 6.3, 0, 1.75).scale(0.95, 1.12, 1.02).rotateX(-0.35), 0, 1.68, -0.012)), "#33241b"], ...[-1, 1].map((s) => [membre(pose(new THREE.SphereGeometry(0.05, 7, 5), s * 0.235, 0.93, 0), s * 0.55, 1.42), "#ffffff"])]) };
};

// ------------------------------------------------------------------ le Chantier
export class Chantier {
  constructor(matieres) {
    this.matieres = matieres; this.tas = {}; this.repetes = {}; this.repere = new THREE.Matrix4();
    this.anime = []; this.cliquables = []; this.objets = [];
    this.maisons = []; this.montures = []; this.solides = []; this.ponts = [];          // pour la promenade à pied : les murs, et les pontons au-dessus de l'eau
  }

  // construit « dans » un repère décalé et tourné : pratique pour un bâtiment ou un quartier
  dans(x, z, ry, travail) {
    const avant = this.repere.clone();
    this.repere.multiply(M(x, 0, z, 0, ry, 0)); travail(this); this.repere = avant;
  }
  forme(matiere, geo, couleur, ...m) {
    (this.tas[matiere] ||= []).push({ geo, couleur, matrice: this.repere.clone().multiply(M(...(m.length ? m : [0, 0, 0]))) });
  }
  // boîte posée : y = le bas
  boite(matiere, w, h, d, x, y, z, couleur, ry = 0) { this.forme(matiere, bte(w, h, d), couleur, x, y + h / 2, z, 0, ry, 0); }
  cylindre(matiere, haut, bas, h, x, y, z, couleur, n = 12) { this.forme(matiere, cyl(haut, bas, h, n), couleur, x, y + h / 2, z); }
  plat(matiere, w, d, x, y, z, couleur, ry = 0) {
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
    if (matiere === "dalles") { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 6, u.getY(i) * d / 6); }
    this.forme(matiere, g, couleur, x, y, z, 0, ry, 0);
  }

  // un mur invisible pour les piétons : milieu, largeur, profondeur (dans le repère du moment)
  solide(x, z, w, d, liste = this.solides) {
    const b = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(x, 0, z), new THREE.Vector3(w, 1, d)).applyMatrix4(this.repere);
    liste.push([b.min.x, b.min.z, b.max.x, b.max.z]);
  }
  // quelque chose qui bouge (manège, grande roue) : construit à part, il peut tourner
  mobile(travail) {
    const c = new Chantier(this.matieres), g = new THREE.Group(); travail(c); c.finir(g);
    g.traverse((o) => { o.castShadow = false; }); this.anime.push(...c.anime); return g;
  }

  // un objet à part (de l'eau, une pelouse...), posé dans le repère du moment
  ajoute(objet, x = 0, y = 0, z = 0) { objet.applyMatrix4(this.repere.clone().multiply(M(x, y, z))); this.objets.push(objet); }

  // lettres 3D posées : le bas des lettres est à y
  texte(mot, taille, epaisseur, x, y, z, face, cote, ry = 0) {
    const simple = mot.normalize("NFD").replace(/[\u0300-\u036f]/g, "");           // la police n'a pas les accents
    const g = new TextGeometry(simple, { font: police, size: taille, height: epaisseur, curveSegments: 5,
      bevelEnabled: true, bevelThickness: taille * 0.03, bevelSize: taille * 0.02, bevelSegments: 1 });
    g.computeBoundingBox(); const b = g.boundingBox, dx = -(b.min.x + b.max.x) / 2;
    g.translate(dx, 0, -epaisseur / 2);
    const matrice = this.repere.clone().multiply(M(x, y, z, 0, ry, 0));
    (this.tas.enseigne ||= []).push({ geo: g, couleur: face, couleur2: cote, matrice });
    const largeur = (t) => [...t].reduce((s, l) => s + police.data.glyphs[l].ha, 0) * taille / police.data.resolution;
    [...mot].forEach((lettre, i) => {                          // on ajoute les accents nous-mêmes : Ô et É
      if (lettre !== "Ô" && lettre !== "É") return;
      const cx = dx + largeur(simple.slice(0, i)) + largeur(simple[i]) / 2, e = taille * 0.16, l = taille * 0.36;
      for (const s of lettre === "Ô" ? [-1, 1] : [-1]) this.tas.enseigne.push({ geo: bte(l, e, epaisseur), couleur: face,
        matrice: matrice.clone().multiply(M(cx + (lettre === "Ô" ? s * l * 0.36 : 0), taille * 1.24, 0, 0, 0, -s * 0.6)) });
    });
    return b.max.x - b.min.x;
  }

  // un arbre, un banc... (voir MODELES)
  pose(nom, x, z, { y = 0.2, ry = 0, taille = 1, teinte = "#ffffff" } = {}) {
    (this.repetes[nom] ||= []).push({ m: this.repere.clone().multiply(M(x, y, z, 0, ry, 0, taille)), teinte });
  }

  // un pâté de maisons surélevé (trottoir), avec le milieu en herbe si on veut
  ilot(x, z, w, d, { herbe = true, bord = 5, sol = "#e6dcc8" } = {}) {
    const g = balayage(w / 2, d / 2, 5, [[0, 0, "#bdb4a3"], [0, 0.2, "#d4cab6"], [-0.5, 0.2, sol]], { fond: true, echelle: 6 });
    this.forme("dalles", g, null, x, 0, z);
    if (herbe) this.forme("uni", balayage(w / 2 - bord, d / 2 - bord, 4, [[0, 0.2], [0, 0.3], [-0.1, 0.3]], { fond: true }), "#8fbf6a", x, 0, z);
  }

  // une maison ou un immeuble. La façade regarde vers +z.
  immeuble(x, z, w, d, etages, { couleur = "#f3e3c3", ry = 0, toit = "pente", tuile = "#c8683f", boutique = true, store = "#d5553f", decale = 0 } = {}) {
    this.dans(x, z, ry, () => {
      this.solide(0, 0, w + 0.6, d + 0.6);
      const RDC = boutique ? 4.2 : 0.6, H = etages * 3.3, haut = RDC + H + 0.2, y0 = 0.2;
      this.maisons.push({ repere: this.repere.clone(), w, d, h: haut + 1.5 });          // on peut entrer dedans (maisons.js)
      if (boutique) this.murs("boutique", w, RDC, d, y0, "#ffffff", 26, RDC, decale);
      else this.boite("uni", w + 0.2, RDC, d + 0.2, 0, y0, 0, "#cfc4b0");
      this.boite("uni", w + 0.5, 0.35, d + 0.5, 0, y0 + RDC - 0.2, 0, "#faf6ec");
      this.murs("facade", w, H, d, y0 + RDC, couleur, 13.2, 13.2, decale);
      this.boite("uni", w + 0.8, 0.45, d + 0.8, 0, haut, 0, "#faf6ec");
      if (boutique) {                                        // le store
        const g = new THREE.BoxGeometry(w - 1.6, 0.12, 1.9);
        this.forme("uni", g, store, 0, y0 + 3.15, d / 2 + 0.9, 0.38, 0, 0);
      }
      if (H > 6) { const n = Math.max(1, Math.round(w / 3.3)), r = hasard(Math.round(Math.abs(x * 31 + z * 17 + w * 7)) + 3); for (let e = 0; e < etages; e++) for (let i = 0; i < n; i++) if (r() < 0.34) this.pose("balcon", -w / 2 + (i + 0.5) * w / n, d / 2, { y: y0 + RDC + e * 3.3 + 0.56 }); }
      if (toit === "pente") {
        const f = Math.min(5, d * 0.34), o = 0.7, W = w / 2 + 0.4, D = d / 2 + o, y = haut + 0.4;
        const pan = Math.hypot(D, f), a = Math.atan2(f, D);
        for (const s of [1, -1]) {
          const g = new THREE.PlaneGeometry(W * 2, pan); g.rotateX(-Math.PI / 2);
          const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 4, u.getY(i) * pan / 4);
          this.forme("tuiles", g, tuile, 0, y + f / 2, s * D / 2, a, s > 0 ? 0 : Math.PI, 0);
        }
        const pignon = new THREE.Shape([new THREE.Vector2(-D, 0), new THREE.Vector2(D, 0), new THREE.Vector2(0, f)]);
        for (const s of [1, -1]) this.forme("uni", new THREE.ShapeGeometry(pignon), couleur, s * (W - 0.4), y, 0, 0, s * Math.PI / 2, 0);
        this.boite("uni", 0.9, 2.2, 0.9, w * 0.28, y + f * 0.45, -d * 0.12, "#e9dcc6");
      } else {
        this.boite("uni", w - 0.8, 0.5, d - 0.8, 0, haut + 0.4, 0, "#d9cdb8");
        this.boite("uni", w * 0.3, 1.8, d * 0.35, -w * 0.18, haut + 0.8, -d * 0.1, "#f1e8d6");
      }
    });
  }

  // 4 murs avec une texture qui garde des fenêtres entières (tu, tv = mètres pour toute l'image)
  murs(matiere, w, h, d, y, couleur, tu, tv, decale = 0) {
    for (const [l, x, z, ry] of [[w, 0, d / 2, 0], [w, 0, -d / 2, Math.PI], [d, w / 2, 0, Math.PI / 2], [d, -w / 2, 0, -Math.PI / 2]]) {
      const g = new THREE.PlaneGeometry(l, h), u = g.attributes.uv, n = Math.max(1, Math.round(l / (tu / 4))) / 4;
      for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n + decale / 4, u.getY(i) * h / tv);
      this.forme(matiere, g, couleur, x, y + h / 2, z, 0, ry, 0);
    }
  }

  // ------------------------------------------------ tout coller et mettre dans la scène
  finir(scene) {
    const groupe = new THREE.Group(); scene.add(groupe);
    for (const [nom, liste] of Object.entries(this.tas)) {
      const mesh = new THREE.Mesh(coller(liste), this.matieres[nom]);
      mesh.castShadow = mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; groupe.add(mesh);
      for (const p of liste) p.geo.dispose();
    }
    const repeter = (geo, matiere, liste, ombre = true) => {
      const mesh = new THREE.InstancedMesh(geo, matiere, liste.length), c = new THREE.Color();
      liste.forEach((e, i) => { mesh.setMatrixAt(i, e.m); mesh.setColorAt(i, c.set(e.teinte || "#ffffff")); });
      mesh.castShadow = ombre; mesh.receiveShadow = ombre; mesh.computeBoundingSphere(); groupe.add(mesh);
      return mesh;
    };
    for (const [nom, liste] of Object.entries(this.repetes)) {
      if (nom === "lampadaire") {
        repeter(lampadaire(), this.matieres.uni, liste); repeter(lanterne(), this.matieres.enseigne, liste, false);
        this.halos(groupe, liste);
      } else { const g = MODELES[nom](); for (const [mat, geo] of Object.entries(g.isBufferGeometry ? { uni: g } : g)) { const mesh = repeter(geo, this.matieres[mat], liste); mesh.userData.petit = PETITS.has(nom); if (mat === "feuilles") { mesh.userData.sansAO = true; mesh.receiveShadow = true; } } }
    }
    for (const o of this.objets) groupe.add(o);
    this.tas = {}; this.repetes = {};
    return groupe;
  }

  // la lumière des lampadaires sur le sol : un dessin, pas une vraie lampe (bien plus rapide)
  halos(groupe, liste) {
    const tex = toile(64, 64, (g) => {
      const d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      d.addColorStop(0, "rgba(255,196,110,.75)"); d.addColorStop(0.5, "rgba(255,170,80,.25)"); d.addColorStop(1, "rgba(255,150,60,0)");
      g.fillStyle = d; g.fillRect(0, 0, 64, 64);
    }, false);
    const geo = new THREE.PlaneGeometry(17, 17); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.12, 0);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.InstancedMesh(geo, mat, liste.length);
    liste.forEach((e, i) => mesh.setMatrixAt(i, e.m));
    mesh.computeBoundingSphere(); mesh.renderOrder = 2; groupe.add(mesh);
    this.anime.push(() => { mesh.visible = nuit.value > 0.02; mat.opacity = nuit.value; });
  }
}
