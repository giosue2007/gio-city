// Les voitures et les gens : ils suivent des boucles (rectangles arrondis).
// Un quartier ajoute ses boucles, rien d'autre à écrire.
import * as THREE from "three";
import { hasard, modele, MODELE_VOITURE, coque } from "./kit.js";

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

const COULEURS = ["#e8503a", "#f4b942", "#1f8aa5", "#ffffff", "#2f4858", "#79b791", "#f0e6d2", "#8c5fa8"];
const HABITS = ["#d9534a", "#2f7f95", "#f0b440", "#ffffff", "#3f8f5a", "#5a4b81", "#e58a9b", "#38424f"];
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
    for (let i = 0; i < nombre; i++) this.gens.push({ y, chemin, s: r() * chemin.total, v: r.entre(0.9, 1.6) * (r() < 0.5 ? 1 : -1), pas: r() * 6, teinte: r.choix(HABITS), peau: r.choix(PEAUX), h: r.entre(0.88, 1.1) });
  }
  finir() {
    const m = (geo, liste, cle) => {
      const mesh = new THREE.InstancedMesh(geo, this.matieres.uni, Math.max(1, liste.length)), c = new THREE.Color();
      mesh.count = liste.length; mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      liste.forEach((e, i) => mesh.setColorAt(i, c.set(e[cle]))); this.scene.add(mesh); return mesh;
    };
    this.mAutos = m(MODELE_VOITURE(), this.autos, "teinte");
    this.mCorps = m(modele([[new THREE.CapsuleGeometry(0.25, 0.6, 1, 6), "#ffffff", 0, 1.1, 0], [new THREE.CylinderGeometry(0.2, 0.15, 0.75, 5, 1, true), "#59616b", 0, 0.4, 0]]), this.gens, "teinte");
    this.mTetes = m(modele([[new THREE.SphereGeometry(0.2, 7, 5), "#ffffff", 0, 1.86, 0]]), this.gens, "peau");
    const voile = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-5, 0), new THREE.Vector2(0, 11)]), foc = new THREE.Shape([new THREE.Vector2(0.3, 0), new THREE.Vector2(4.2, 0), new THREE.Vector2(0.3, 9.5)]);
    const toile2 = (f) => new THREE.ExtrudeGeometry(f, { depth: 0.08, bevelEnabled: false }).rotateY(-Math.PI / 2);
    this.mNavires = m(modele([[coque(3, 10, 1.5), "#ffffff", 0, 0, 0], [new THREE.CylinderGeometry(0.09, 0.13, 13, 6), "#8a6a45", 0, 7.8, 0.6], [toile2(voile), "#ffffff", 0, 2.4, 0.5, 0, 0.25], [toile2(foc), "#ffffff", 0, 2.2, 0.7, 0, 0.15]]), this.navires, "teinte");
    this.avance(0);
  }
  // on ne dessine que les gens assez proches pour être vus (moins de 380 m)
  trier(oeil) {
    if (!oeil || (this.dernier && this.dernier.distanceTo(oeil) < 25 && this.horloge < 40)) { this.horloge = (this.horloge || 0) + 1; return; }
    this.dernier = oeil.clone(); this.horloge = 0; const c = new THREE.Color(), p = { x: 0, z: 0 };
    this.proches = this.gens.filter((e) => { e.chemin.a(e.s, p); return Math.hypot(p.x - oeil.x, oeil.y, p.z - oeil.z) < 380; });
    this.proches.forEach((e, i) => { this.mCorps.setColorAt(i, c.set(e.teinte)); this.mTetes.setColorAt(i, c.set(e.peau)); });
    for (const m of [this.mCorps, this.mTetes]) { m.count = this.proches.length; m.visible = m.count > 0; m.instanceColor.needsUpdate = true; }
  }
  avance(dt, oeil) {
    for (const e of this.gens) { e.s += e.v * dt; e.pas += Math.abs(e.v) * dt * 5; }
    this.trier(oeil);
    const p = { x: 0, z: 0, angle: 0 }, o = this.o ||= new THREE.Object3D();
    this.autos.forEach((e, i) => {
      // on s'arrête derrière la voiture de devant, et derrière la tienne
      e.chemin.a(e.s, p); const ecart = ((e.devant.s - e.s) % e.chemin.total + e.chemin.total) % e.chemin.total, sx = Math.sin(p.angle), cz = Math.cos(p.angle);
      const bloque = ecart < 6.5 || this.obstacles.some((b) => { const dx = b.x - p.x, dz = b.z - p.z, av = dx * sx + dz * cz; return av > 0 && av < 9 && Math.abs(dx * cz - dz * sx) < 2.6; });
      e.allure = (e.allure ?? 1) + ((bloque ? 0 : 1) - (e.allure ?? 1)) * Math.min(1, dt * (bloque ? 9 : 2)); if (bloque && e.allure < 0.08) e.allure = 0;
      e.s += e.v * e.allure * dt; e.chemin.a(e.s, p); e.x = p.x; e.z = p.z; o.position.set(p.x, 0.05, p.z); o.rotation.set(0, p.angle, 0); o.scale.setScalar(1);
      o.updateMatrix(); this.mAutos.setMatrixAt(i, o.matrix);
    });
    (this.proches || this.gens).forEach((e, i) => {
      e.chemin.a(e.s, p);
      for (const b of this.obstacles) { const dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz); if (l < 4 && l > 0) { p.x += dx / l * (4 - l); p.z += dz / l * (4 - l); } }      // les gens s'écartent
      o.position.set(p.x, e.y + Math.abs(Math.sin(e.pas)) * 0.07, p.z); o.rotation.set(0, p.angle + (e.v < 0 ? Math.PI : 0), Math.sin(e.pas) * 0.05); o.scale.setScalar(e.h);
      o.updateMatrix(); this.mCorps.setMatrixAt(i, o.matrix); this.mTetes.setMatrixAt(i, o.matrix);
    });
    this.temps = (this.temps || 0) + dt;
    this.navires.forEach((e, i) => {
      e.s += e.v * dt; e.chemin.a(e.s, p); o.position.set(p.x, -1.5 + Math.sin(this.temps + i) * 0.15, p.z); o.rotation.set(Math.sin(this.temps * 0.8 + i) * 0.03, p.angle, 0.08 + Math.sin(this.temps * 0.6 + i * 2) * 0.04); o.scale.setScalar(1.25);
      o.updateMatrix(); this.mNavires.setMatrixAt(i, o.matrix);
    });
    for (const m of [this.mAutos, this.mCorps, this.mTetes, this.mNavires]) m.instanceMatrix.needsUpdate = true;
  }
}
