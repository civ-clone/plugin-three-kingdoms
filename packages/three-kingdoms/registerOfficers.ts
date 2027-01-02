import { Officer, Officers, officerRules } from '@civ-clone/base-officer';
import { Production } from '@civ-clone/library-city/Yields';
import { Research } from '@civ-clone/civ1-science/Yields';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import Low from '@civ-clone/core-rule/Priorities/Low';
import { OFFICERS, OfficerRoster, PlacedOfficer } from './officerRoster';
import { Palace } from '@civ-clone/civ1-city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import Unit from '@civ-clone/core-unit/Unit';
import World from '@civ-clone/core-world/World';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';

/** The id of the rule that brings everyone's officers in, once the opening position is placed. */
export const OFFICERS_RULE = 'three-kingdoms:players/seated/officers';

/** The scenario's officers: base-officer's rules with the scenario's people, its money and its capitals. */
export const registerOfficers = (
  game: Game,
  roster: OfficerRoster = OFFICERS
): Officers => {
  const officers = new Officers(game, {
    governs: [Production, Gold, Research],
    isCapital: (city: City): boolean =>
      game.cityImprovements
        .getByCity(city)
        .some((improvement) => improvement instanceof Palace),
    pay: (player: Player, gold: number): boolean => {
      const treasury = game.playerTreasuries.getByPlayerAndType(player, Gold);

      if (treasury.value() < gold) {
        return false;
      }

      treasury.subtract(gold);

      return true;
    },
    // Half of what they have, and never a person's.
    spare: (player: Player): number =>
      isHuman(player, game.clients)
        ? 0
        : game.playerTreasuries.getByPlayerAndType(player, Gold).value() / 2,
    automatic: (player: Player): boolean => !isHuman(player, game.clients),
  });

  game.classes.register(Officer as any);
  game.rules.register(
    ...officerRules(game, officers, 'three-kingdoms'),
    new Seated(
      OFFICERS_RULE,
      new Low(),
      new Effect((world: World, players: Player[]): void =>
        players.forEach((player: Player): void => {
          const [, people = []] =
            roster.find(
              ([CivilizationType]) =>
                player.civilization() instanceof CivilizationType
            ) ?? [];

          people.forEach(({ at, ...definition }: PlacedOfficer): void => {
            const officer = officers.add(definition, player),
              city =
                at === undefined
                  ? null
                  : game.cities.getByTile(world.get(at.x, at.y)),
              [unit] =
                at === undefined || city !== null
                  ? []
                  : game.units
                      .getByTile(world.get(at.x, at.y))
                      .filter(
                        (other: Unit): boolean =>
                          other.player() === player &&
                          officers.inCharge(other) === null
                      ),
              post = city ?? unit;

            // Straight to their post, as the story has them there: nobody is sent to the field from nowhere in play.
            if (post !== undefined && post.player() === player) {
              officer.setPost(post);
            }
          });

          // Each where they'd do best, for a person as for a computer player: a person moves them from there.
          officers.manage(player);
        })
      )
    )
  );

  return officers;
};

export default registerOfficers;
