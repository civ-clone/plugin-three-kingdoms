/**
 * The map's landmarks (`map.ts`), as the generator found them on it: each one's id, its kind, and its tiles as
 *  text, each tile its column and its row from nought (`x,y`). `landmarks.ts` reads them. A river's tiles run
 *  from its source to its mouth, and everything else's row by row from the north-west.
 *
 * tools/china.js says what each is made of, and why these and by these names.
 */
export declare const LANDMARK_DATA: {
    id: string;
    kind: string;
    tiles: string;
}[];
export default LANDMARK_DATA;
