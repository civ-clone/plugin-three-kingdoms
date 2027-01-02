import { BETRAYAL, registerAlliances } from '../registerAlliances';
import { Hills, Plains, River } from '@civ-clone/civ1-world/Terrains';
import { Betrayed } from '@civ-clone/base-alliance';
import Game from '@civ-clone/core-game/Game';
import { LoyaltyChange } from '@civ-clone/base-officer';
import { OFFICERS } from '../officerRoster';
import Player from '@civ-clone/core-player/Player';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import { expect } from 'chai';
import { registerEmperor } from '../registerEmperor';
import { registerOfficers } from '../registerOfficers';
import { registerSupply, stepCost } from '../registerSupply';

// What the scenario adds of its own to the mechanics' packages, which test the rest.
describe('three-kingdoms: what the scenario asks of its officers, armies and allies', (): void => {
  const setUp = () => {
    const game = new Game(),
      officers = registerOfficers(game),
      tokens = registerEmperor(game),
      alliances = registerAlliances(game, officers),
      [cao, yuan] = OFFICERS.slice(0, 2).map(([CivilizationType, people]) => {
        const player = new Player(game.rules);

        player.setCivilization(new (CivilizationType as any)());
        game.players.register(player);
        people.forEach((definition) => officers.add(definition, player));

        return player;
      });

    return { alliances, cao, game, officers, tokens, yuan };
  };

  it('thinks less of a lord who turns on an ally, and no less of the ally', (): void => {
    const { cao, game, officers, yuan } = setUp(),
      loyalties = (player: Player): number[] =>
        officers
          .registry()
          .getByPlayer(player)
          .map((officer) => officer.loyalty()),
      [before, theirs] = [loyalties(cao), loyalties(yuan)];

    game.rules.process(Betrayed, cao, yuan);
    expect(loyalties(cao)).to.eql(
      before.map((loyalty) => Math.max(0, loyalty + BETRAYAL))
    );
    expect(loyalties(yuan)).to.eql(theirs);
  });

  it('has officers grow more loyal to whoever has the Emperor, and nobody else’s', (): void => {
    const { cao, game, officers, tokens, yuan } = setUp(),
      change = (player: Player): number =>
        game.rules
          .process(LoyaltyChange, officers.registry().getByPlayer(player)[0])
          .reduce((total: number, one: number) => total + one, 0),
      before = [change(cao), change(yuan)];

    tokens.holderOf = (): Player => cao;
    expect([change(cao), change(yuan)]).to.eql([before[0] + 1, before[1]]);
  });

  it('isn’t cut by one who has quietly dropped a peace, which would give it away', (): void => {
    const { alliances, cao, game, yuan } = setUp(),
      supply = registerSupply(game, alliances),
      enemies = (): boolean[] => [
        supply.isEnemy(cao, yuan),
        supply.isEnemy(yuan, cao),
      ];
    let hidden: Player | null = null;

    alliances.atWar = (): boolean => true;
    alliances.hidesWar = (player: Player): boolean => player === hidden;
    expect(enemies()).to.eql([true, true]);
    hidden = yuan;
    expect(enemies()).to.eql([false, false]);
  });

  it('carries grain half as dearly by road and river, twice as dearly over hills, and never by sea', (): void => {
    const game = new Game(),
      tile = (terrain: unknown, land = true): any => ({
        isLand: () => land,
        terrain: () => terrain,
      }),
      road = tile(new Hills()),
      cost = stepCost(game);

    game.tileImprovements.getByTile = ((one: unknown) =>
      one === road ? [Object.create(Road.prototype)] : []) as any;

    expect(
      [
        tile(new Plains()),
        tile(new Hills()),
        tile(new River()),
        road,
        tile(null, false),
      ].map(cost)
    ).to.eql([1, 2, 0.5, 0.5, null]);
  });
});
