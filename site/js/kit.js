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
  t.anisotropy = 4;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// 4 x 4 fenêtres. « nuit » = seulement les fenêtres allumées, sur fond noir.
function dessinFacade(nuit) {
  const r = hasard(11);
  return (g, w, h) => {
    const p = w / 4;
    g.fillStyle = nuit ? "#000" : "#fff"; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const X = x * p, Y = y * p, allume = r() < 0.55, ton = r();
      const fx = X + p * 0.33, fy = Y + p * 0.18, fw = p * 0.34, fh = p * 0.6;
      if (nuit) {
        if (allume) {
          g.fillStyle = ton < 0.7 ? "#ffc777" : "#ffe3b0"; g.fillRect(fx, fy, fw, fh);
          g.fillStyle = "rgba(60,25,0,.55)"; g.fillRect(fx + fw / 2 - 2, fy, 4, fh);
        }
        continue;
      }
      g.fillStyle = "#fbfaf6"; g.fillRect(fx - 7, fy - 7, fw + 14, fh + 14);
      const v = g.createLinearGradient(0, fy, 0, fy + fh);
      v.addColorStop(0, "#5f8fa8"); v.addColorStop(1, "#24465a");
      g.fillStyle = v; g.fillRect(fx, fy, fw, fh);
      g.fillStyle = "#fbfaf6"; g.fillRect(fx + fw / 2 - 2, fy, 4, fh); g.fillRect(fx, fy + fh * 0.35, fw, 4);
      g.fillStyle = "#6f8f86";                                  // volets
      g.fillRect(fx - p * 0.18, fy - 3, p * 0.14, fh + 6); g.fillRect(fx + fw + p * 0.04, fy - 3, p * 0.14, fh + 6);
      g.fillStyle = "rgba(0,0,0,.16)";
      for (let k = 0; k < 9; k++) { const yy = fy + 3 + k * fh / 9; g.fillRect(fx - p * 0.18, yy, p * 0.14, 2); g.fillRect(fx + fw + p * 0.04, yy, p * 0.14, 2); }
      g.fillRect(fx - 9, fy + fh + 7, fw + 18, 4);               // ombre du rebord
    }
  };
}

// 4 vitrines de magasin
function dessinBoutique(nuit) {
  return (g, w, h) => {
    const p = w / 4, fonds = ["#7b4b33", "#1f5f6b", "#8f3b34", "#37573f"];
    g.fillStyle = nuit ? "#000" : "#e9e2d3"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const X = i * p;
      if (!nuit) { g.fillStyle = fonds[i]; g.fillRect(X + 8, h * 0.1, p - 16, h * 0.9); }
      const v = g.createLinearGradient(0, 0, 0, h);
      if (nuit) { v.addColorStop(0, "#ffd08a"); v.addColorStop(1, "#c97f38"); }
      else { v.addColorStop(0, "#8fb6c4"); v.addColorStop(1, "#35525f"); }
      g.fillStyle = v;
      g.fillRect(X + 20, h * 0.3, p * 0.5, h * 0.55); g.fillRect(X + p * 0.68, h * 0.3, p * 0.2, h * 0.7);
      if (nuit) { g.fillStyle = "#ffe9c4"; g.fillRect(X + 30, h * 0.14, p * 0.6, h * 0.05); }
      else { g.fillStyle = "#f3e6c8"; g.fillRect(X + 30, h * 0.15, p * 0.6, h * 0.05); }
    }
  };
}

const dessinTuiles = (g, w, h) => {
  g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
  const r = hasard(5);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const X = (x + (y % 2) / 2) * w / 8, Y = y * h / 8, l = 200 + r() * 55;
    g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(X, Y, w / 8, h / 8); g.fillRect(X - w, Y, w / 8, h / 8);
    g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(X, Y + h / 8 - 4, w / 8, 4); g.fillRect(X, Y, 3, h / 8);
  }
};
const dessinDalles = (g, w, h) => {
  const r = hasard(9);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const l = 232 + r() * 23; g.fillStyle = `rgb(${l},${l},${l})`; g.fillRect(x * w / 8, y * h / 8, w / 8, h / 8);
    g.strokeStyle = "rgba(0,0,0,.14)"; g.lineWidth = 2; g.strokeRect(x * w / 8, y * h / 8, w / 8, h / 8);
  }
};

// ------------------------------------------------------------------ matières (les mêmes pour toute la ville)
export const nuit = { value: 0 };           // 0 = jour, 1 = nuit
export const neige = { value: 0 };          // 0 = rien, 1 = la ville est blanche

// la neige se pose sur tout ce qui regarde vers le haut (moins sur les rues, qui restent sombres)
export function enneiger(matiere, cle, avant = null) {
  matiere.onBeforeCompile = (s) => {
    s.uniforms.uNeige = neige; if (avant) avant(s);
    s.vertexShader = "varying float vHaut;\n" + s.vertexShader.replace("#include <defaultnormal_vertex>", `#include <defaultnormal_vertex>
      vec3 nHaut = objectNormal;
      #ifdef USE_INSTANCING
        nHaut = mat3(instanceMatrix) * nHaut;
      #endif
      vHaut = normalize(mat3(modelMatrix) * nHaut).y;`);
    s.fragmentShader = "uniform float uNeige; varying float vHaut;\n" + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      float clair = dot(diffuseColor.rgb, vec3(.3, .59, .11));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84, .89, .97), uNeige * smoothstep(.4, .85, vHaut) * mix(.2, .88, smoothstep(.13, .24, clair)));`);
  };
  matiere.customProgramCacheKey = () => "neige-" + cle; return matiere;
}

export function creerMatieres() {
  const L = (o) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  const m = {
    uni: L(),
    facade: L({ map: toile(512, 512, dessinFacade(false)), emissive: 0xffffff, emissiveMap: toile(512, 512, dessinFacade(true)) }),
    boutique: L({ map: toile(1024, 192, dessinBoutique(false)), emissive: 0xffffff, emissiveMap: toile(1024, 192, dessinBoutique(true)) }),
    tuiles: L({ map: toile(256, 256, dessinTuiles) }),
    dalles: L({ map: toile(256, 256, dessinDalles) }),
    enseigne: L(),                            // brille la nuit (lettres, lampes)
    eclaire: L(),                             // éclairé par des projecteurs la nuit (tribunes)
  };
  for (const nom of ["uni", "facade", "boutique", "tuiles", "dalles"]) enneiger(m[nom], nom);
  for (const [nom, force] of [["enseigne", "1.15"], ["eclaire", ".5"]]) enneiger(m[nom], nom, (s) => {
    s.uniforms.uNuit = nuit;
    s.fragmentShader = "uniform float uNuit;\n" + s.fragmentShader.replace("#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * uNuit * ${force};`);
  });
  m.regler = (n) => { m.facade.emissiveIntensity = n * 0.95; m.boutique.emissiveIntensity = n * 0.9; };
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

function palmes() {
  const out = [[cyl(0.16, 0.32, 8, 5), "#8a6a45", 0, 4, 0, 0, 0, 0.03]];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.PlaneGeometry(0.95, 4.2, 2, 3); g.rotateX(-Math.PI / 2); g.translate(0, 0, 2.1);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const z = p.getZ(k); p.setY(k, 0.55 * z - 0.23 * z * z - Math.abs(p.getX(k)) * 0.55); p.setX(k, p.getX(k) * (1 - z / 5)); }
    g.computeVertexNormals();
    const dos = g.clone(); const n = dos.index.array; for (let k = 0; k < n.length; k += 3) { const t = n[k]; n[k] = n[k + 1]; n[k + 1] = t; }
    dos.computeVertexNormals();
    out.push([g, i % 2 ? "#4f9a55" : "#3f8a4b", 0, 8, 0, 0, i * 0.698, 0], [dos, "#357a41", 0, 8, 0, 0, i * 0.698, 0]);
  }
  return modele(out);
}

export const MODELES = {
  arbre: () => modele([[new THREE.CylinderGeometry(0.25, 0.4, 3.2, 5, 1, true), "#7d5d3f", 0, 1.6, 0], [boule(2.3), "#5fa052", 0, 4.6, 0],
    [boule(1.95), "#6cae5a", 0.7, 5.7, 0.2]]),
  cypres: () => modele([[cyl(0.2, 0.25, 1), "#6d5137", 0, 0.5, 0], [new THREE.ConeGeometry(1.15, 8, 8), "#3f7a4c", 0, 4.8, 0]]),
  palmier: palmes,
  buisson: () => modele([[boule(0.9), "#5c9c50", 0, 0.5, 0], [boule(0.6), "#6cab58", 0.8, 0.4, 0.2]]),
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
const PETITS = new Set(["banc", "fleurs", "buisson", "serviette", "bollard"]);        // de très loin, on ne les dessine plus
const lampadaire = () => modele([[cyl(0.09, 0.16, 5, 6), "#2d4048", 0, 2.5, 0], [bte(0.7, 0.1, 0.7), "#2d4048", 0, 5.75, 0]]);
const lanterne = () => modele([[cyl(0.32, 0.22, 0.65, 6), "#ffe2a6", 0, 5.35, 0]]);

export const MODELE_VOITURE = () => modele([
  [bte(1.9, 0.62, 4.3), "#ffffff", 0, 0.72, 0], [bte(1.6, 0.6, 2.2), "#2b3f4a", 0, 1.3, -0.2], [bte(1.5, 0.08, 1.9), "#ffffff", 0, 1.64, -0.2],
  [bte(1.98, 0.3, 4.0), "#20262a", 0, 0.32, 0],
  ...[[-0.9, 1.35], [0.9, 1.35], [-0.9, -1.35], [0.9, -1.35]].map(([x, z]) => [cyl(0.36, 0.36, 0.28, 10), "#15191c", x, 0.36, z, 0, 0, Math.PI / 2]),
  [bte(1.5, 0.16, 0.06), "#fff6d8", 0, 0.8, 2.16], [bte(1.5, 0.14, 0.06), "#d5382e", 0, 0.82, -2.16],
]);

// ------------------------------------------------------------------ le Chantier
export class Chantier {
  constructor(matieres) {
    this.matieres = matieres; this.tas = {}; this.repetes = {}; this.repere = new THREE.Matrix4();
    this.anime = []; this.cliquables = []; this.objets = [];
    this.montures = []; this.solides = []; this.ponts = [];          // pour la promenade à pied : les murs, et les pontons au-dessus de l'eau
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
    const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); this.forme(matiere, g, couleur, x, y, z, 0, ry, 0);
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
      if (boutique) this.murs("boutique", w, RDC, d, y0, "#ffffff", 26, RDC, decale);
      else this.boite("uni", w + 0.2, RDC, d + 0.2, 0, y0, 0, "#cfc4b0");
      this.boite("uni", w + 0.5, 0.35, d + 0.5, 0, y0 + RDC - 0.2, 0, "#faf6ec");
      this.murs("facade", w, H, d, y0 + RDC, couleur, 13.2, 13.2, decale);
      this.boite("uni", w + 0.8, 0.45, d + 0.8, 0, haut, 0, "#faf6ec");
      if (boutique) {                                        // le store
        const g = new THREE.BoxGeometry(w - 1.6, 0.12, 1.9);
        this.forme("uni", g, store, 0, y0 + 3.15, d / 2 + 0.9, 0.38, 0, 0);
      }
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
      mesh.castShadow = ombre; mesh.receiveShadow = false; mesh.computeBoundingSphere(); groupe.add(mesh);
      return mesh;
    };
    for (const [nom, liste] of Object.entries(this.repetes)) {
      if (nom === "lampadaire") {
        repeter(lampadaire(), this.matieres.uni, liste); repeter(lanterne(), this.matieres.enseigne, liste, false);
        this.halos(groupe, liste);
      } else repeter(MODELES[nom](), this.matieres.uni, liste).userData.petit = PETITS.has(nom);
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
