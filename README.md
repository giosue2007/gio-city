# Gio City

Une ville en 3D dans le navigateur, faite avec Three.js. Au milieu, la Grande Place, sa fontaine
et les lettres GIO CITY. Autour, des rues, des maisons, **Gio Hôtel** et le **stade du FC Gio** :
un clic sur le bâtiment ouvre son site. Projet de démonstration de Giosue.

## Lancer

```bash
giocity
```

La ville s'ouvre sur http://127.0.0.1:8004. La commande allume aussi Gio Hôtel (8002) et
FC Gio (8003) s'ils sont installés. `Ctrl + C` arrête la ville et les sites qu'elle a allumés.

## Se déplacer

Glisser pour tourner, molette pour zoomer, clic droit ou flèches pour avancer. Au téléphone :
un doigt pour tourner, deux doigts pour zoomer et avancer. Le bouton Nuit allume la ville.

## Où est quoi

| Fichier | Rôle |
|---|---|
| `serveur.py` | donne les pages au navigateur et allume les autres sites |
| `site/sites.json` | la liste des sites : nom, port, commande |
| `site/js/main.js` | la scène, la lumière, la caméra, les clics |
| `site/js/kit.js` | la boîte à outils : maisons, arbres, lettres, trottoirs |
| `site/js/circulation.js` | les voitures et les passants |
| `site/js/quartiers/` | un fichier par quartier |
| `site/js/batiments/` | la fontaine, l'hôtel, le stade |

## Agrandir la ville

La ville est un quadrillage de cases de 400 mètres. Le centre est la case `[0, 0]`.

1. Crée un fichier dans `site/js/quartiers/`, par exemple `port.js`, avec un `id`, un `nom`,
   une `case` (par exemple `[1, 0]` : à l'est du centre) et une fonction `construire(ch, ville)`.
2. Ajoute-le dans la liste de `site/js/quartiers/index.js`.

L'île, les ombres et les limites de la caméra s'agrandissent toutes seules.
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
