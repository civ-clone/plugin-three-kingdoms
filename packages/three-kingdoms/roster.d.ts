import Civilization from '@civ-clone/core-civilization/Civilization';
import Leader from '@civ-clone/core-civilization/Leader';
import Trait from '@civ-clone/core-civilization/Trait';
/** What a civilization of the scenario is registered with. */
export interface OwnCivilization {
    civilization: typeof Civilization;
    /** Each leader, with the traits a computer player plays it by. */
    leaders: [typeof Leader, (new (leader: typeof Leader) => Trait)[]][];
    /**
     * `colors` are its fill and its edge. The renderer puts a player in other colours when its fill is nearer than 20
     *  (CIEDE2000) to one already playing, so the four fills are kept well apart from each other and from the
     *  barbarians' grey: the tests measure them.
     */
    attributes: {
        people: string;
        nation: string;
        colors: [string, string];
    };
    /**
     * The first is its capital. Each is a city or a county seat of the period in the power's own part of the country,
     *  not a commandery and not a battlefield; a name better known from a few years later (Xuchang, Jianye) is kept.
     *  No name is in two lists, so where two counties are spelt alike in pinyin only one of them is here. There are
     *  enough for a whole game: a power that runs out has its cities numbered.
     */
    cityNames: string[];
}
export declare const roster: OwnCivilization[];
export default roster;
