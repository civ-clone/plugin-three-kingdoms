import {
  ScenarioError,
  Position,
  Scenario,
  ScenarioGlue,
  Seat,
  Treaty,
  endRefused,
  placeOpening,
  scenarioRules,
  seatOf,
} from '@civ-clone/core-scenario';
import {
  declareWar,
  makeAlliance,
  makeCeasefire,
  makePeace,
} from '@civ-clone/base-diplomacy/lib/declareWar';
import Dependencies from '@civ-clone/base-diplomacy/lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import {
  DISCONTENT_RULE,
  FIRE_RULE,
  PIRATES_RULE,
  PLAGUE_RULE,
  VOLCANO_RULE,
} from '@civ-clone/civ1-city-disaster/RuleIds';
import { COMPUTER_WONDER_RULE } from '@civ-clone/civ1-wonder/RuleIds';
import { LAND_UPRISING_RULE } from '@civ-clone/civ1-barbarians/RuleIds';
import { PATTERNED_HUTS_RULE } from '@civ-clone/civ1-goody-hut/RuleIds';
import Player from '@civ-clone/core-player/Player';
import { START_HANDICAP_RULE } from '@civ-clone/civ1-player/RuleIds';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import makeContact from '@civ-clone/base-diplomacy-interaction-contact/makeContact';
import chinaScenario, { HOME_REGIONS, WHOLE_MAP_SEEN } from './scenario';

/**
 * The rules of Civilization's that the scenario switches off, by id. `disableById` throws for an id that isn't
 *  registered, so a rule renamed in Civilization's packages stops the plugin loading, and isn't left running.
 */
export const SWITCHED_OFF: string[] = [
  // Help for the poorer starts: a second Settlers and advances at random.
  START_HANDICAP_RULE,
  // Every player's first Settlers. The description lists every unit a seat opens with.
  'civ1-player:player/spawn/settlers',
  // Goody huts: the rule that gives the world its huts. A hut gives Civilization's own units, an advance or a city,
  //  by a rule with no id (civ-clone/web-renderer#2356): with no huts, none of that happens. Huts at random are a
  //  rule of civ1-enhanced's, which this set isn't built on.
  PATTERNED_HUTS_RULE,
  // The barbarians, who arrive as Civilization's own units: from the sea, near a city, and out of a hut.
  'civ1-barbarians:turn/start/sea-landing',
  LAND_UPRISING_RULE,
  'civ1-barbarians:goody-hut/barbarians/horde',
  // Disasters a city is spared by a building it can no longer build: plague and fire by an Aqueduct, a volcano by a
  //  Temple, pirates by Barracks. Flood (City Walls), famine (a Granary) and earthquake stay.
  PLAGUE_RULE,
  VOLCANO_RULE,
  FIRE_RULE,
  PIRATES_RULE,
  // Unrest that plunders a city with more unhappy citizens than happy ones, and tells its player the citizens demand
  //  a Temple. Unhappiness still costs what it costs: a city in disorder makes nothing.
  DISCONTENT_RULE,
  // A computer player that is destroyed coming back with Civilization's Settlers, as a power with no seat.
  'civ1-game-end:player/defeated/respawn',
  // A computer player's city being given a Wonder it didn't build: there are no Wonders here.
  COMPUTER_WONDER_RULE,
];

/** What base-diplomacy's functions are given: the game's own registries. */
export const diplomacyDependencies = (game: Game): Dependencies => ({
  cityRegistry: game.cities,
  clientRegistry: game.clients,
  interactionRegistry: game.interactions,
  landMassRegistry: game.landMasses,
  playerGovernmentRegistry: game.playerGovernments,
  playerRegistry: game.players,
  playerWorldRegistry: game.playerWorlds,
  playerResearchRegistry: game.playerResearch,
  playerTreasuryRegistry: game.playerTreasuries,
  ruleRegistry: game.rules,
  traitRegistry: game.traits,
  turn: game.turn,
  unitRegistry: game.units,
});

/** The id of the rule that places the opening position. */
export const OPENING_RULE = 'three-kingdoms:players/seated/opening';

/** Where and when a game is played, and what its rules leave out of Civilization's. */
export type Opening = {
  scenario: Scenario;
  /** What each power has seen as the game opens, by its civilization, or `null` when everyone has seen it all. */
  seen: Map<Seat['civilization'], Position[]> | null;
  /** The rules of Civilization's that are switched off, by id. */
  switchedOff: readonly string[];
};

/** China in 200: the whole country, from `scenario`. */
export const CHINA_OPENING: Opening = {
  scenario: chinaScenario,
  seen: WHOLE_MAP_SEEN ? null : HOME_REGIONS,
  switchedOff: SWITCHED_OFF,
};

/**
 * The scenario tied to Civilization's rules: its map, start tiles and calendar (core-scenario's rules), Civilization's
 *  random start switched off, and the opening position placed once everyone is seated.
 *
 * A bad description throws here, as the plugin loads.
 */
export const registerGlue = (
  game: Game,
  { scenario, seen, switchedOff }: Opening = CHINA_OPENING
): void => {
  const rules = game.rules;

  rules.register(...scenarioRules(scenario, game));

  switchedOff.forEach((id) => rules.disableById(id));

  const diplomacy = (): Dependencies => diplomacyDependencies(game),
    glue: ScenarioGlue = {
      makeContact: (player: Player, other: Player): void => {
        makeContact(game.interactions, player, other, rules, game.turn);
      },
      makeTreaty: (treaty: Treaty, player: Player, other: Player): void =>
        ({
          war: declareWar,
          peace: makePeace,
          ceasefire: makeCeasefire,
          alliance: makeAlliance,
        }[treaty](diplomacy(), player, other)),
      setGold: (player: Player, gold: number): void => {
        game.playerTreasuries.getByPlayerAndType(player, Gold).set(gold);
      },
    };

  rules.register(
    new Seated(
      OPENING_RULE,
      new Effect((world: World, players: Player[]): void => {
        try {
          placeOpening(scenario, game, world, players, glue);

          // What everyone opens having seen, as a unit's sight would show it: the whole map, or each power's own
          //  country, a neighbour's city included where it stands near enough.
          players.forEach((player: Player): void => {
            const [playerWorld] = game.playerWorlds.getBy('player', player),
              seat = seatOf(scenario, player);

            if (playerWorld === undefined || seat === undefined) {
              return;
            }

            const unseen = (
              seen === null
                ? world.entries()
                : (seen.get(seat.civilization) ?? []).map(
                    ({ x, y }): Tile => world.get(x, y)
                  )
            ).filter((tile: Tile): boolean => !playerWorld.includes(tile));

            unseen.forEach((tile: Tile): void => tile.clearYieldCache(player));
            playerWorld.register(...unseen);
          });
        } catch (error) {
          // Whatever was thrown, and whether or not anything was placed: nobody has Civilization's first Settlers, so
          //  the game can't be played. It is ended first, for the reason `scenario-refused`, as Civilization's hook
          //  has no catch and would start the game all the same (civ-clone/web-renderer#2357).
          endRefused(game);

          if (!(error instanceof ScenarioError)) {
            throw error;
          }

          console.error(error);
        }
      })
    )
  );
};

export default registerGlue;
