// Le Stade des Coquillages (FC Gio) : tribunes aux 4 couleurs du site, toit blanc, projecteurs.
// L'entrée regarde vers -x (la grande place).
import * as THREE from "three";
import { balayage, hasard, modele, nuit, toile } from "../kit.js";

const NUIT = "#2350a8", OR = "#f4b942", BLANC = "#f4f7fb";
const TRIBUNES = { nord: "#c0392b", sud: "#3f8f5a", ouest: "#d3aa2c", est: "#1f7a8c" };
const cote = (nx, nz) => (Math.abs(nx) > Math.abs(nz) ? (nx > 0 ? "est" : "ouest") : (nz > 0 ? "sud" : "nord"));

function pelouse() {
  const S = 14, L = 78, W = 52;
  return toile(L * S, W * S, (g, w, h) => {
    for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? "#3f9b4f" : "#4bab5b"; g.fillRect(i * w / 12, 0, w / 12 + 1, h); }
    g.strokeStyle = g.fillStyle = "#f7fff7"; g.lineWidth = 0.3 * S;
    const mx = 5 * S, mz = 4 * S, gw = w - 2 * mx, gh = h - 2 * mz, c = [w / 2, h / 2];
    g.strokeRect(mx, mz, gw, gh); g.beginPath(); g.moveTo(c[0], mz); g.lineTo(c[0], h - mz); g.stroke();
    g.beginPath(); g.arc(...c, 6 * S, 0, 7); g.stroke(); g.beginPath(); g.arc(...c, 0.5 * S, 0, 7); g.fill();
    for (const s of [0, 1]) {
      const x = s ? w - mx : mx, k = s ? -1 : 1;
      g.strokeRect(Math.min(x, x + k * 11 * S), c[1] - 13 * S, 11 * S, 26 * S); g.strokeRect(Math.min(x, x + k * 4 * S), c[1] - 6 * S, 4 * S, 12 * S);
    }
  }, false);
}

export function stade(ch) {
  const HX = 61, HZ = 49, R = 27;
  ch.solide(0, 0, 128, 101);
  // la façade : socle, lames blanches, bandeau doré
  ch.forme("uni", balayage(HX, HZ, R, [[0, 0.2, "#163a80"], [0, 5, "#163a80"], [1.2, 5.6, OR], [1.2, 6.3, OR], [0.2, 6.6, NUIT], [1.6, 17, NUIT], [1.6, 17.8, OR], [0.4, 18, OR]], { coin: 10 }));
  // le toit blanc, puis son dessous
  ch.forme("uni", balayage(HX, HZ, R, [[1.6, 18], [0, 21.5], [-15, 20], [-15, 19.4]], { coin: 10, couleur: (k) => (k === 2 ? OR : BLANC) }));
  ch.forme("uni", balayage(HX, HZ, R, [[-15, 19.4], [0.2, 17.6]], { coin: 10, couleur: () => "#aab6cc" }));
  // les tribunes en escalier : une bande de sièges, une contremarche
  const marches = []; for (let i = 0; i <= 13; i++) { const e = -1.5 - i * 1.4, y = 15.5 - i * 1.06; marches.push([e, y], [e - 1.4, y]); }
  const fonce = new THREE.Color();
  ch.forme("eclaire", balayage(HX, HZ, R, marches, { coin: 10, couleur: (k, nx, nz) => "#" + fonce.set(TRIBUNES[cote(nx, nz)]).multiplyScalar(k % 2 ? 0.7 : 1).getHexString() }));
  ch.forme("uni", balayage(HX - 21, HZ - 21, 7, [[0, 0.3], [-0.1, 0.3]], { fond: true }), "#6d9a5f");
  const herbe = new THREE.PlaneGeometry(78, 52); herbe.rotateX(-Math.PI / 2);
  const dessin = pelouse(), gazon = new THREE.MeshLambertMaterial({ map: dessin, emissive: 0xffffff, emissiveMap: dessin });
  ch.anime.push(() => { gazon.emissiveIntensity = nuit.value * 0.75; });         // les projecteurs
  const m = new THREE.Mesh(herbe, gazon);
  m.receiveShadow = true; ch.ajoute(m, 0, 0.42, 0);
  // les buts
  for (const s of [-1, 1]) {
    for (const z of [-3, 3]) ch.boite("uni", 0.25, 2.4, 0.25, s * 34, 0.42, z, "#ffffff");
    ch.boite("uni", 0.25, 0.25, 6.2, s * 34, 2.7, 0, "#ffffff");
  }
  // les lames blanches de la façade
  const lame = [];
  for (let i = -8; i <= 8; i++) for (const s of [-1, 1]) lame.push([i * 4, s * (HZ + 1.1), 0]);
  for (let i = -5; i <= 5; i++) for (const s of [-1, 1]) if (s > 0 || Math.abs(i) > 2) lame.push([s * (HX + 1.1), i * 4, Math.PI / 2]);
  for (const [x, z, ry] of lame) ch.boite("uni", 0.35, 11.2, 1.5, x, 6.4, z, BLANC, ry);

  // le public : des petits points de couleur, un seul dessin
  const r = hasard(77), gens = [], teintes = ["#ffffff", OR, NUIT, "#e86b50", "#9fd3e0", "#f1c7a5"];
  for (let i = 0; i < 1500; i++) {
    const k = Math.floor(r() * 13), e = -2.2 - k * 1.4, y = 15.5 - k * 1.06, long = r() < 0.58, s = r() < 0.5 ? -1 : 1;
    const x = long ? r.entre(-33, 33) : s * (HX + e), z = long ? s * (HZ + e) : r.entre(-21, 21);
    gens.push({ m: ch.repere.clone().multiply(new THREE.Matrix4().makeTranslation(x, y + 0.45, z)), t: r.choix(teintes) });
  }
  const pub = new THREE.InstancedMesh(modele([[new THREE.BoxGeometry(0.55, 0.9, 0.5), "#ffffff", 0, 0, 0]]), ch.matieres.eclaire, gens.length), c = new THREE.Color();
  gens.forEach((p, i) => { pub.setMatrixAt(i, p.m); pub.setColorAt(i, c.set(p.t)); }); pub.computeBoundingSphere(); ch.objets.push(pub);

  // les projecteurs
  for (const x of [-1, 1]) for (const z of [-1, 1]) ch.dans(x * 53, z * 43, Math.atan2(-x, -z), () => {
    ch.cylindre("uni", 0.35, 0.8, 34, 0, 0.2, 0, "#e8edf5", 8);
    ch.boite("uni", 8, 4.6, 0.6, 0, 32.5, 0, "#0b1f44");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) ch.boite("enseigne", 1.5, 1.6, 0.2, -2.85 + i * 1.9, 33 + j * 2, 0.4, "#fff2cf");
  });

  // l'entrée et les lettres, côté place, puis le nom sur le toit côté sud
  ch.dans(-HX - 1.4, 0, -Math.PI / 2, () => {
    ch.boite("uni", 22, 12.5, 3.2, 0, 0.2, 0, NUIT); ch.boite("uni", 22.6, 0.7, 3.8, 0, 12.7, 0, OR);
    for (const x of [-7, 0, 7]) { ch.boite("uni", 4.6, 5.4, 0.4, x, 0.2, 1.6, "#ffffff"); ch.boite("enseigne", 3.8, 4.8, 0.4, x, 0.2, 1.75, "#ffd890"); }
    ch.texte("FC GIO", 3.9, 0.7, 0, 7.6, 1.9, OR, "#a8691c");
  });
  ch.texte("FC GIO", 6, 0.9, 0, 21.4, HZ - 1.5, OR, "#a8691c");
  ch.boite("uni", 27, 0.6, 1.4, 0, 20.9, HZ - 1.5, NUIT);

  ch.cliquables.push({ site: "stade", boite: [[-65, 0, -51], [62, 24, 51]], etiquette: [0, 41, 0], porte: [-66, 0], repere: ch.repere.clone() });
}
