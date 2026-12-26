// Les habitants : dix personnes à qui on peut parler. Elles donnent des idées de choses à faire.
import * as THREE from "three";
import { Chantier, toile } from "./kit.js";
import { PEAUX, personne } from "./interieurs.js";

// chez : le bâtiment à côté duquel il attend (à gauche ou à droite de la porte) · ou : une place dans la ville [x, z, angle]
const GENS = [
  { id: "rosa", nom: "Nonna Rosa", chez: "pizzeria", look: { haut: "#b8443a", bas: "#3a2a20", cheveux: "#d9d4cc" }, dit: ["Ciao ! Je suis Nonna Rosa. Ma pizzeria, c'est la meilleure de Gio City !", "Entre et mets-toi en cuisine. Regarde bien ce que le client demande : pas plus, pas moins !", "Ah, et n'oublie pas le four. Une pizza froide, mamma mia !"] },
  { id: "sofia", nom: "Sofia, pilote", ou: [-462, -506, Math.PI], look: { haut: "#1d3b6b", bas: "#1b2530", cheveux: "#17110e", peau: PEAUX[2] }, dit: ["Bonjour, moi c'est Sofia. Tu veux voler ?", "Monte dans l'avion rouge. Appuie sur ↑ : il accélère et il décolle tout seul. En l'air, ↑ monte et ↓ descend.", "Pour te poser, vise la piste et garde ↓. Passe aussi dans les 6 anneaux dorés !"] },
  { id: "marco", nom: "Capitaine Marco", ou: [471, 34, Math.PI / 2], look: { haut: "#f4f1ea", bas: "#1d3b6b", cheveux: "#8d8a84" }, dit: ["Ohé ! Je suis le capitaine Marco.", "Mon bateau est au bout du ponton. Fais le tour des 5 bouées rouges, si tu es courageux !", "Il y a trois pièces d'or en pleine mer. Chut, c'est un secret."] },
  { id: "lea", nom: "Léa, joueuse", chez: "stade", look: { haut: "#c0281a", bas: "#ffffff", cheveux: "#7a4a22" }, dit: ["Salut ! Je joue au FC Gio, numéro 10.", "Entre au stade et marque 3 buts. Le gardien plonge souvent du même côté…"] },
  { id: "bernard", nom: "Monsieur Bernard", chez: "banque", look: { haut: "#2a3038", bas: "#2a3038", cheveux: "#c9c4ba" }, dit: ["Bonjour. Je garde la porte de Gio Bank.", "Le coffre est tout au fond, derrière les guichets. Va voir : l'or brille beaucoup !"] },
  { id: "hugo", nom: "Hugo, portier", chez: "hotel", look: { haut: "#7a1f2b", bas: "#1d1f22", cheveux: "#2b1d15", peau: PEAUX[1] }, dit: ["Bienvenue à Gio Hôtel ! Je peux porter ta valise ?", "Demande la suite 707. De son balcon, on voit toute la baie."] },
  { id: "ines", nom: "Inès, actrice", chez: "cine", look: { haut: "#c86b8e", bas: "#2a1216", cheveux: "#17110e", peau: PEAUX[2] }, dit: ["Oh, un fan ! Tu veux une photo avec moi ?", "Mon film passe au Gio Ciné. Prends un pop-corn : il est offert !"] },
  { id: "karim", nom: "Karim, architecte", chez: "maison-1", look: { haut: "#c99a3c", bas: "#39506e", cheveux: "#17110e", peau: PEAUX[1] }, dit: ["J'ai dessiné cette villa pour toi. Elle te plaît ?", "Dedans, clique sur 🛋️ Décorer : tu choisis les meubles, les murs et les sols.", "Et tu sais quoi ? Toutes les maisons de la ville s'ouvrent."] },
  { id: "camille", nom: "Camille, peintre", ou: [24, 15, -2.1], look: { haut: "#3f6b4d", bas: "#8a7a63", cheveux: "#b5651d" }, dit: ["Regarde cette lumière… Clique sur 🌇 Soir : le soleil se couche sur la mer.", "Et avec 🌧️ Pluie, les rues brillent comme des miroirs. Prends une photo 7K, c'est magnifique !"] },
  { id: "tom", nom: "Tom", ou: [12, 356, Math.PI], look: { haut: "#1f8aa5", bas: "#e2a531", cheveux: "#d9b06a" }, dit: ["Coucou ! J'ai laissé tomber mes pièces d'or partout…", "Il y en a 33 ! Sur la petite carte, ce sont les points jaunes. Avec, tu changes la couleur de ta voiture au Gio Shop.", "Moi, après, je vais faire un tour de grande roue !"] },
];
export const NOMBRE = GENS.length;

export function creerHabitants({ scene, matieres, camera, temps, portes, solides, connus, parler }) {
  const $ = (s) => document.querySelector(s), bulle = $("#bulle"), suite = $("#bulle-suite");
  const signe = toile(64, 64, (g) => { g.fillStyle = "#ffffff"; g.strokeStyle = "#11303b"; g.lineWidth = 4; g.beginPath(); g.roundRect(5, 7, 54, 38, 13); g.fill(); g.stroke(); g.beginPath(); g.moveTo(24, 43); g.lineTo(32, 58); g.lineTo(40, 43); g.fill(); g.stroke(); g.fillRect(26, 38, 12, 7); g.fillStyle = "#c93a25"; for (const x of [20, 32, 44]) { g.beginPath(); g.arc(x, 26, 4.4, 0, 7); g.fill(); } }, false);
  const gens = GENS.map((h) => {
    let [x, z, a] = h.ou || [0, 0, 0];
    if (h.chez) { const p = portes.find((q) => q.site.id === h.chez), m = p.repere, d = new THREE.Vector3(p.entree.x, 0, p.entree.z), c = new THREE.Vector3().applyMatrix4(m), dehors = new THREE.Vector3(d.x - c.x, 0, d.z - c.z).normalize(), cote = new THREE.Vector3(dehors.z, 0, -dehors.x); d.addScaledVector(dehors, 1.5).addScaledVector(cote, 5.5); x = d.x; z = d.z; a = Math.atan2(dehors.x, dehors.z); }
    const ch = new Chantier(matieres), groupe = new THREE.Group(); personne(ch, 0, 0, 0, h.look); ch.finir(groupe); groupe.position.set(x, 0.22, z); groupe.rotation.y = a; groupe.scale.setScalar(1.06); scene.add(groupe);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: signe, transparent: true, depthWrite: false })); s.position.y = 2.55; s.scale.setScalar(0.75); groupe.add(s); solides.push([x - 0.35, z - 0.35, x + 0.35, z + 0.35]);
    return { ...h, x, z, a, tour: a, groupe, s };
  });
  let actuel = null, page = 0;
  function dire() { $("#bulle-nom").textContent = actuel.nom; $("#bulle-texte").textContent = actuel.dit[page]; suite.textContent = page < actuel.dit.length - 1 ? "Suite ▶" : "Au revoir 👋"; }
  function fermer() { if (!actuel) return; actuel = null; bulle.hidden = true; }
  suite.addEventListener("click", () => { if (!actuel) return; if (page < actuel.dit.length - 1) { page++; dire(); } else { suite.blur(); fermer(); } });
  return { gens, fermer, get parle() { return !!actuel; },
    commencer(h) { actuel = h; page = 0; bulle.hidden = false; dire(); suite.focus({ preventScroll: true }); parler(h.id); },
    avance(dt, aPied) {
      const p = camera.position; if (actuel && (!aPied || Math.hypot(p.x - actuel.x, p.z - actuel.z) > 9)) fermer();
      gens.forEach((h, i) => {
        const dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz); h.groupe.visible = d < 260 && p.y < 200; if (!h.groupe.visible) return;
        const but = aPied && d < 12 ? Math.atan2(dx, dz) : h.a, e = Math.atan2(Math.sin(but - h.tour), Math.cos(but - h.tour)); h.tour += e * Math.min(1, dt * 4); h.groupe.rotation.y = h.tour; h.groupe.position.y = 0.22 + (actuel === h ? Math.abs(Math.sin(temps.value * 7)) * 0.03 : Math.sin(temps.value * 1.6 + i) * 0.008);
        h.s.visible = d < 90 && actuel !== h; h.s.position.y = 2.55 + Math.sin(temps.value * 2.4 + i) * 0.07; h.s.material.opacity = connus().includes(h.id) ? 0.45 : 1;
      });
    } };
}
