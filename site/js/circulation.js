// Les voitures et les gens : ils suivent des boucles (rectangles arrondis).
// Un quartier ajoute ses boucles, rien d'autre à écrire.
import * as THREE from "three";
import { hasard, modele, MODELE_VOITURE, PASSANT, coque, toile } from "./kit.js";

// un chemin fermé : donne la position et la direction à la distance s
export function boucle(cx, cz, demiX, demiZ, rayon, sens = 1) {
  const a = demiX - rayon, b = demiZ - rayon, q = rayon * Math.PI / 2;
  const L = [2 * b, q, 2 * a, q, 2 * b, q, 2 * a, q], total = L.reduce((x, y) => x + y, 0);
  const coins = [[a, b, 0], [-a, b, Math.PI / 2], [-a, -b, Math.PI], [a, -b, 1.5 * Math.PI]];
  const droites = [[demiX, -b, 0, 1], [a, demiZ, -1, 0], [-demiX, b, 0, -1], [-a, -demiZ, 1, 0]];
  return {
    total,
    a(s, p) {
      s = ((sens * s) % total + total) % total;
      let i = 0; while (s > L[i] && i < 7) { s -= L[i]; i++; }
      let dx, dz;
      if (i % 2 === 0) { const d = droites[i / 2]; p.x = d[0] + d[2] * s; p.z = d[1] + d[3] * s; dx = d[2]; dz = d[3]; }
      else { const c = coins[(i - 1) / 2], t = c[2] + s / rayon; p.x = c[0] + Math.cos(t) * rayon; p.z = c[1] + Math.sin(t) * rayon; dx = -Math.sin(t); dz = Math.cos(t); }
      p.x += cx; p.z += cz; p.angle = Math.atan2(dx * sens, dz * sens);
    },
  };
}

const COULEURS = ["#a8231c", "#e9eaea", "#1b2b45", "#8d959c", "#15181b", "#c9ccce", "#5b6b5a", "#7a1f2b", "#d8cdb6", "#2f5f86"];
const HABITS = ["#a33b34", "#2b5f78", "#c99a3c", "#e6e2da", "#3f6b4d", "#453c66", "#c07f8c", "#2a3038", "#7d8890", "#1f2a3a"];
const PANTALONS = ["#26303f", "#39506e", "#1d1f22", "#8a7a63", "#4a4d50", "#b9ac94"];
const PEAUX = ["#f1c7a5", "#d9a77f", "#a8714b", "#7a4b2c"];

export class Circulation {
  constructor(scene, matieres) { this.scene = scene; this.matieres = matieres; this.autos = []; this.gens = []; this.navires = []; this.obstacles = []; }
  voitures(chemin, nombre, vitesse) {
    const r = hasard(Math.round(chemin.total) * 7 + nombre);       // une file : personne ne double, donc aucun accident
    const file = Array.from({ length: nombre }, (_, i) => ({ chemin, s: (i + r.entre(0, 0.45)) / nombre * chemin.total, v: vitesse, teinte: r.choix(COULEURS), x: 0, z: 0 }));
    file.forEach((e, i) => { e.devant = file[(i + 1) % nombre]; }); this.autos.push(...file);
  }
  bateaux(chemin, nombre, vitesse) { for (let i = 0; i < nombre; i++) this.navires.push({ chemin, s: i / nombre * chemin.total, v: vitesse, teinte: ["#ffffff", "#ffd9b0", "#cfeef4", "#ffb8a8"][i % 4] }); }
  passants(chemin, nombre, y = 0.2) {
    const r = hasard(Math.round(chemin.total * 13) + nombre);
    for (let i = 0; i < nombre; i++) this.gens.push({ y, chemin, s: r() * chemin.total, v: r.entre(0.9, 1.6) * (r() < 0.5 ? 1 : -1), pas: r() * 6, teinte: r.choix(HABITS), pantalon: r.choix(PANTALONS), peau: r.choix(PEAUX), h: r.entre(0.88, 1.1) });
  }
  finir() {
    const m = (geo, liste, cle, mat = this.matieres.uni) => {
      const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, liste.length)), c = new THREE.Color();
      mesh.count = liste.length; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      liste.forEach((e, i) => mesh.setColorAt(i, c.set(e[cle]))); this.scene.add(mesh); return mesh;
    };
    this.mAutos = m(MODELE_VOITURE(), this.autos, "teinte", this.matieres.laque);
    const g = PASSANT(); this.pas = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, this.gens.length)), 1); this.pas.setUsage(THREE.DynamicDrawUsage); for (const k of Object.keys(g)) g[k].setAttribute("pas", this.pas);
    this.corps = [["haut", "teinte"], ["bas", "pantalon"], ["peau", "peau"]].map(([k, cle]) => Object.assign(m(g[k], this.gens, cle, this.matieres.gens), { cle }));
    // une ombre douce sous chaque voiture et chaque passant
    const flou = toile(64, 64, (d) => { const o = d.createRadialGradient(32, 32, 2, 32, 32, 31); o.addColorStop(0, "rgba(0,0,0,.75)"); o.addColorStop(0.55, "rgba(0,0,0,.42)"); o.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = o; d.fillRect(0, 0, 64, 64); }, false);
    this.mOmbres = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: flou, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), this.autos.length + this.gens.length + 1); this.mOmbres.frustumCulled = false; this.mOmbres.renderOrder = 1; this.scene.add(this.mOmbres);
    const voile = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-5, 0), new THREE.Vector2(0, 11)]), foc = new THREE.Shape([new THREE.Vector2(0.3, 0), new THREE.Vector2(4.2, 0), new THREE.Vector2(0.3, 9.5)]);
    const toile2 = (f) => new THREE.ExtrudeGeometry(f, { depth: 0.08, bevelEnabled: false }).rotateY(-Math.PI / 2);
    this.mNavires = m(modele([[coque(3, 10, 1.5), "#ffffff", 0, 0, 0], [new THREE.CylinderGeometry(0.09, 0.13, 13, 6), "#8a6a45", 0, 7.8, 0.6], [toile2(voile), "#ffffff", 0, 2.4, 0.5, 0, 0.25], [toile2(foc), "#ffffff", 0, 2.2, 0.7, 0, 0.15]]), this.navires, "teinte");
    this.avance(0);
  }
  // on ne dessine que les gens assez proches pour être vus (moins de 260 m)
  trier(oeil) {
    if (!oeil || (this.dernier && this.dernier.distanceTo(oeil) < 25 && this.horloge < 40)) { this.horloge = (this.horloge || 0) + 1; return; }
    this.dernier = oeil.clone(); this.horloge = 0; const c = new THREE.Color(), p = { x: 0, z: 0 };
    this.proches = this.gens.filter((e) => { e.chemin.a(e.s, p); return Math.hypot(p.x - oeil.x, oeil.y, p.z - oeil.z) < 260; });
    this.corps.forEach((m) => this.proches.forEach((e, i) => m.setColorAt(i, c.set(e[m.cle]))));
    for (const m of this.corps) { m.count = this.proches.length; m.visible = m.count > 0; m.instanceColor.needsUpdate = true; }
  }
  avance(dt, oeil) {
    for (const e of this.gens) { e.s += e.v * dt; e.pas += Math.abs(e.v) * dt * 4.4; }
    this.trier(oeil);
    const p = { x: 0, z: 0, angle: 0 }, o = this.o ||= new THREE.Object3D();
    this.autos.forEach((e, i) => {
      // on s'arrête derrière la voiture de devant, et derrière la tienne
      e.chemin.a(e.s, p); const ecart = ((e.devant.s - e.s) % e.chemin.total + e.chemin.total) % e.chemin.total, sx = Math.sin(p.angle), cz = Math.cos(p.angle);
      const bloque = ecart < 6.5 || this.obstacles.some((b) => { const dx = b.x - p.x, dz = b.z - p.z, av = dx * sx + dz * cz; return av > 0 && av < 9 && Math.abs(dx * cz - dz * sx) < 2.6; });
      e.allure = (e.allure ?? 1) + ((bloque ? 0 : 1) - (e.allure ?? 1)) * Math.min(1, dt * (bloque ? 9 : 2)); if (bloque && e.allure < 0.08) e.allure = 0;
      e.s += e.v * e.allure * dt; e.chemin.a(e.s, p); e.x = p.x; e.z = p.z; o.position.set(p.x, 0.05, p.z); o.rotation.set(0, p.angle, 0); o.scale.setScalar(1);
      o.updateMatrix(); this.mAutos.setMatrixAt(i, o.matrix); o.position.y = 0.075; o.scale.set(2.5, 1, 5.1); o.updateMatrix(); this.mOmbres.setMatrixAt(i, o.matrix);
    });
    (this.proches || this.gens).forEach((e, i) => {
      e.chemin.a(e.s, p);
      for (const b of this.obstacles) { const dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz); if (l < 4 && l > 0) { p.x += dx / l * (4 - l); p.z += dz / l * (4 - l); } }      // les gens s'écartent
      o.position.set(p.x, e.y + Math.abs(Math.cos(e.pas)) * 0.035, p.z); o.rotation.set(0, p.angle + (e.v < 0 ? Math.PI : 0), 0); o.scale.setScalar(e.h * 1.08); this.pas.setX(i, e.pas);
      o.updateMatrix(); for (const m of this.corps) m.setMatrixAt(i, o.matrix); o.position.y = e.y + 0.15; o.scale.set(1, 1, 1); o.updateMatrix(); this.mOmbres.setMatrixAt(this.autos.length + i, o.matrix);
    });
    this.mOmbres.count = this.autos.length + (this.proches || this.gens).length; this.pas.needsUpdate = true;
    this.temps = (this.temps || 0) + dt;
    this.navires.forEach((e, i) => {
      e.s += e.v * dt; e.chemin.a(e.s, p); o.position.set(p.x, -1.5 + Math.sin(this.temps + i) * 0.15, p.z); o.rotation.set(Math.sin(this.temps * 0.8 + i) * 0.03, p.angle, 0.08 + Math.sin(this.temps * 0.6 + i * 2) * 0.04); o.scale.setScalar(1.25);
      o.updateMatrix(); this.mNavires.setMatrixAt(i, o.matrix);
    });
    for (const m of [this.mAutos, ...this.corps, this.mOmbres, this.mNavires]) m.instanceMatrix.needsUpdate = true;
  }
}
