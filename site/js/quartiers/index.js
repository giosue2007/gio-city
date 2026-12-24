// La liste des quartiers de Gio City.
//
// Pour agrandir la ville :
//   1. copie centre.js, par exemple en « port.js » ;
//   2. change son nom, sa case, et ce qu'il construit ;
//   3. ajoute-le dans la liste en bas.
//
// La ville est un quadrillage de cases de 400 mètres. Le centre est la case [0, 0],
// [1, 0] est à l'est (à droite), [0, 1] est au sud (vers toi). Les rues se rejoignent toutes
// seules, et l'île grandit toute seule autour des quartiers.
import { centre } from "./centre.js";

export const CASE = 400;
export const QUARTIERS = [centre];
