// La liste des quartiers de Gio City.
//
// Pour agrandir la ville :
//   1. copie un quartier, par exemple commerces.js, sous un nouveau nom ;
//   2. change son id, son nom, sa case, ses vues (les boutons) et ce qu'il construit ;
//   3. ajoute-le dans la liste en bas.
//
// La ville est un quadrillage de cases de 400 mètres. Le centre est la case [0, 0],
// [1, 0] est à l'est (à droite), [0, 1] est au sud (vers toi). Les rues se rejoignent toutes
// seules, et la côte se dessine toute seule autour des quartiers.
import { centre } from "./centre.js";
import { commerces } from "./commerces.js";
import { port } from "./port.js";
import { plage } from "./plage.js";
import { loisirs } from "./loisirs.js";
import { aeroport } from "./aeroport.js";

export const CASE = 400;
export const QUARTIERS = [centre, loisirs, commerces, port, plage, aeroport];        // un nouveau quartier va à la fin : les maisons gardent leur numéro
