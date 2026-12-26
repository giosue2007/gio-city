# Gio City

Une ville en 3D dans le navigateur, faite avec Three.js. Projet de démonstration de Giosue.

- **La Grande Place** : la fontaine, les lettres GIO CITY, **Gio Hôtel** et le **stade du FC Gio**
- **Les boutiques** : **Gio Bank**, le marché et son manège
- **Le port** : les voiliers, le grand bateau et le phare
- **La plage** : les parasols, la jetée et la grande roue

Un clic sur l'hôtel, le stade ou la banque ouvre son site.
Le bouton rouge « Entrer » ouvre l'intérieur en 3D (`site/js/interieurs.js`) : le hall et la suite de l'hôtel,
la banque et son coffre, la pelouse du stade. On peut aussi monter dans la grande roue et sur le manège.

Et aussi : une voiture et un bateau à conduire (`conduite.js`), 33 pièces, 17 missions et une petite carte (`jeu.js`),
la neige, le sapin et les feux d'artifice (`hiver.js`).

Le quartier des loisirs (`quartiers/loisirs.js`, `lieux.js`) : Gio Ciné et ses films tournés en direct dans la ville,
Gio Market et sa liste de courses, Gio Shop et ses couleurs de voiture.

**Voler** : à l'aéroport (`quartiers/aeroport.js`), on pilote un petit avion (`avion.js`). Au sol, ↑ accélère et il
décolle tout seul ; en l'air, ↑ monte et ↓ descend. On se pose sur la piste. 6 anneaux dorés sont dans le ciel.

**Pizza Gio** (`lieux2.js`) : on prépare la pizza demandée par le client, puis on la met au four.

**Les habitants** (`habitants.js`) : 10 personnes à qui on peut parler.

**Le temps** : jour, soir ou nuit, et été, pluie ou neige (`pluie.js`, `hiver.js`).

**Décorer** : « Ma maison » (près de la plage) et toutes les maisons de la ville s'ouvrent. Le bouton « Décorer »
montre la maison d'en haut, comme une maquette : on ajoute des meubles, on les déplace, on les tourne, on change
leur couleur, les murs et les sols (`deco.js`, `meubles.js`, `maisons.js`). Il marche aussi dans l'hôtel, la banque,
le hall du cinéma et les magasins. Tout est gardé dans le navigateur (`localStorage`, clé `giocity-deco`).

Trois qualités d'image : Fluide, Belle et Ultra (`realisme.js`), et un bouton qui fait une photo de 7168 × 4032 points.

## Lancer

```bash
giocity
```

La ville s'ouvre sur http://127.0.0.1:8004. La commande allume aussi Gio Bank (8001),
Gio Hôtel (8002), FC Gio (8003) et Gio Bank (8001) s'ils sont installés. `Ctrl + C` arrête la ville et les sites qu'elle a allumés.

## Se déplacer

Glisser pour tourner, molette pour zoomer, clic droit ou flèches pour avancer. Au téléphone :
un doigt pour tourner, deux doigts pour zoomer et avancer. Le bouton Nuit allume la ville.
Le bouton Marcher te pose dans la rue : flèches ou Z Q S D pour marcher, Maj pour courir, Échap pour sortir.

## Où est quoi

| Fichier | Rôle |
|---|---|
| `serveur.py` | donne les pages au navigateur et allume les autres sites |
| `site/sites.json` | la liste des sites : nom, port, commande |
| `site/js/main.js` | la scène, la lumière, la caméra, les clics |
| `site/js/kit.js` | la boîte à outils : maisons, arbres, lettres, trottoirs |
| `site/js/urbanisme.js` | les rues, les pâtés de maisons, les jardins |
| `site/js/terrain.js` | la côte, le sable et la mer |
| `site/js/ciel.js` | les nuages, les montgolfières, les mouettes |
| `site/js/promenade.js` | la marche à pied |
| `site/js/circulation.js` | les voitures, les bateaux et les passants |
| `site/js/quartiers/` | un fichier par quartier |
| `site/js/batiments/` | la fontaine, l'hôtel, le stade |

## Agrandir la ville

La ville est un quadrillage de cases de 400 mètres. Le centre est la case `[0, 0]`.

1. Crée un fichier dans `site/js/quartiers/`, par exemple `port.js`, avec un `id`, un `nom`,
   une `case` libre (par exemple `[1, 1]`), des `vues` (les boutons) et une fonction `construire(ch, ville)`.
2. Ajoute-le dans la liste de `site/js/quartiers/index.js`.

La côte, les ombres et les limites de la caméra s'agrandissent toutes seules.
Pour un nouveau site : une entrée dans `site/sites.json`, et un bâtiment avec
`ch.cliquables.push({ site: "son-id", ... })`.

## Pourquoi c'est fluide

Tout ce qui ne bouge pas est collé en quelques gros objets, les arbres et les lampadaires sont
dessinés en une fois, les ombres sont calculées une seule fois. Si le PC est lent, l'image devient
un peu moins nette au lieu de saccader. `http://127.0.0.1:8004/?mesure` affiche les images/s.

## Vérifier

```bash
cd ~/giocity && python3 -m unittest discover -s tests
```

Three.js r160 (licence MIT) et la police Helvetiker sont dans le dossier : rien ne vient d'Internet.
