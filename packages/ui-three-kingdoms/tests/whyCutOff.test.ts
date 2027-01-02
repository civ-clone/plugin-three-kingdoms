import { offFrom, whyCutOff } from '../whyCutOff';
import type { ToldWhyCutOff } from '../told';
import SquareTopology from '@civ-clone/core-world/SquareTopology';
import { expect } from 'chai';

const topology = new SquareTopology(40, 40, false, false),
  tile = (x: number, y: number, land = true): any => ({
    x: () => x,
    y: () => y,
    isLand: () => land,
    map: () => ({ topology: () => topology }),
  });

describe('ui-three-kingdoms: why an army is cut off, and what to do about it', (): void => {
  it('should say how far off a tile is, and which way', (): void => {
    expect(
      (
        [
          [10, 7],
          [13, 7],
          [13, 10],
          [13, 13],
          [10, 13],
          [7, 13],
          [7, 10],
          [7, 7],
          [13, 9],
        ] as const
      ).map(([x, y]) => offFrom(tile(10, 10), tile(x, y)))
    ).to.deep.equal(
      ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw', 'e'].map((way) => ({
        tiles: 3,
        way,
      }))
    );
  });

  it('should give no way on a grid whose own ways aren’t the compass’s', (): void => {
    const staggered = {
        id: () => 'staggered-iso',
        logicalDelta: () => [1, 1],
        steps: () => 2,
      },
      on = (x: number): any => ({
        ...tile(x, 0),
        map: () => ({ topology: () => staggered }),
      });

    expect(offFrom(on(0), on(2))).to.deep.equal({ tiles: 2, way: null });
  });

  describe('what the worker sends', (): void => {
    const near = tile(6, 4),
      far = tile(3, 4),
      wei: any = { civilization: () => ({ sourceClass: () => class Wei {} }) },
      shu: any = { civilization: () => ({ sourceClass: () => class Shu {} }) },
      unit = (player: unknown, attack = 1): any => ({
        player: () => player,
        attack: () => ({ value: () => attack }),
      }),
      send = (
        why: object | null,
        {
          seen = [near, far],
          city = null as any,
          units = [unit(wei)],
          depot = null as any,
          land = true,
        } = {}
      ): ToldWhyCutOff =>
        whyCutOff(
          {
            playerWorlds: {
              getByPlayer: () => ({
                getByTile: (at: any) => (seen.includes(at) ? {} : null),
              }),
            },
            cities: { getByTile: () => city },
            units: { getByTile: () => units },
          } as any,
          {
            why: () => why,
            depotAt: () => depot,
            isEnemy: (_: unknown, other: unknown) => other === wei,
          } as any,
          { tile: () => tile(9, 4, land), player: () => ({}) } as any
        ),
      blocked = {
        reason: 'blocked',
        blockers: [near, far],
        nearest: tile(9, 6),
        depot: tile(8, 5),
      },
      goTo = {
        nearest: { tiles: 2, way: 's' },
        depot: { tiles: 1, way: 'sw' },
      };

    it('should name the nearest enemy in the way, count the others, and say where to go', (): void => {
      expect(send(blocked)).to.deep.equal({
        ...goTo,
        reason: 'blocked',
        enemy: {
          tiles: 3,
          way: 'w',
          kind: 'army',
          civilization: 'Wei',
          city: '',
        },
        more: 1,
        unseen: false,
      });
    });

    it('should say whose is in the way of all that is there', (): void => {
      const who = (there: Parameters<typeof send>[1]): unknown[] => {
        const { kind, civilization, city } = send(blocked, there).enemy!;

        return [kind, civilization, city];
      };

      expect(
        who({ city: { name: () => 'Ye', player: () => wei } })
      ).to.deep.equal(['city', 'Wei', 'Ye']);
      expect(who({ depot: { player: () => wei }, units: [] })).to.deep.equal([
        'depot',
        'Wei',
        '',
      ]);
      // At the depot of one who isn't an enemy, with someone else there who isn't either, nor can fight.
      expect(
        who({
          depot: { player: () => shu },
          units: [unit(shu), unit(wei, 0), unit(wei)],
        })
      ).to.deep.equal(['army', 'Wei', '']);
    });

    it('should say nothing of who, where or how many they are that haven’t been seen', (): void => {
      expect(send(blocked, { seen: [] })).to.deep.equal({
        ...goTo,
        reason: 'blocked',
        enemy: null,
        more: 0,
        unseen: true,
      });

      const some = send(blocked, { seen: [far] });

      expect([some.enemy?.tiles, some.more, some.unseen]).to.deep.equal([
        6,
        0,
        true,
      ]);
    });

    it('should say when supply comes again, or that it’s at sea', (): void => {
      expect(send(null).reason).to.equal('fed');
      expect(send(null, { land: false }).reason).to.equal('sea');
    });
  });
});
