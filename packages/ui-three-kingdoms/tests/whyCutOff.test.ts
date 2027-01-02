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
          [10, 13],
          [7, 13],
          [7, 10],
          [7, 7],
          [13, 9],
        ] as const
      ).map(([x, y]) => offFrom(tile(10, 10), tile(x, y)))
    ).to.deep.equal(
      ['n', 'ne', 'e', 's', 'sw', 'w', 'nw', 'e'].map((way) => ({
        tiles: 3,
        way,
      }))
    );
  });

  describe('what the worker sends', (): void => {
    const near = tile(6, 4),
      far = tile(3, 4),
      wei = {
        civilization: () => ({ sourceClass: () => class Wei {} }),
      },
      send = (
        why: object | null,
        { seen = [near, far], city = null as any, land = true } = {}
      ): ToldWhyCutOff =>
        whyCutOff(
          {
            playerWorlds: {
              getByPlayer: () => ({
                getByTile: (at: unknown) =>
                  seen.includes(at) ? { tile: at } : null,
              }),
            },
            cities: { getByTile: () => city },
            units: { getByTile: () => [{ player: () => wei }] },
          } as any,
          { why: () => why, depotAt: () => null } as any,
          { tile: () => tile(9, 4, land), player: () => ({}) } as any
        ),
      blocked = {
        reason: 'blocked',
        blockers: [near, far],
        nearest: null,
        depot: null,
      };

    it('should name the nearest enemy in the way, and count the others', (): void => {
      expect(send(blocked)).to.deep.equal({
        reason: 'blocked',
        enemy: { tiles: 3, way: 'w', civilization: 'Wei', city: null },
        more: 1,
        nearest: null,
        depot: null,
      });
      expect(
        send(blocked, { city: { name: () => 'Ye', player: () => wei } }).enemy
          ?.city
      ).to.equal('Ye');
    });

    it('should say nothing of who or where an enemy is that hasn’t been seen', (): void => {
      expect(send(blocked, { seen: [] })).to.deep.equal({
        reason: 'blocked',
        enemy: null,
        more: 1,
        nearest: null,
        depot: null,
      });
      expect(send(blocked, { seen: [far] }).enemy?.tiles).to.equal(6);
    });

    it('should say where supply comes again, or that it’s at sea', (): void => {
      expect(send(null).reason).to.equal('fed');
      expect(send(null, { land: false }).reason).to.equal('sea');
    });
  });
});
