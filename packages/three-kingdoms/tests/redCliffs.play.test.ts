import {
  LOST_REASON,
  PEOPLE_TO_SAVE,
  SHIPS,
  WON_REASON,
  scenario,
} from '../redCliffs/scenario';
import { execFile } from 'child_process';
import { expect } from 'chai';
import { join } from 'path';
import { mkdtempSync } from 'fs';
import { tmpdir } from 'os';

// The chapter played on Civilization's real rules, each game in a process of its own (`lib/playChapter.ts`): by a plain
//  player who does what is asked (`lib/redCliffsPilot.ts`), by one who does nothing, and saved part of the way and
//  played on.

type Seen = any;

const SAVE_AFTER = 13,
  file = join(mkdtempSync(join(tmpdir(), 'red-cliffs-')), 'save.json'),
  play = (
    args: string[],
    person: string,
    seed: number,
    scene: string = ''
  ): Promise<Seen> =>
    new Promise((resolve, reject) =>
      execFile(
        process.execPath,
        [
          '-r',
          'ts-node/register/transpile-only',
          join(__dirname, 'lib', 'playChapter.ts'),
          ...args,
        ],
        {
          env: {
            ...process.env,
            RED_CLIFFS_PERSON: person,
            RED_CLIFFS_SEED: String(seed),
            RED_CLIFFS_SCENE: scene,
          },
          maxBuffer: 1 << 28,
        },
        (error, out) =>
          error
            ? reject(error)
            : resolve(JSON.parse(out.trim().split('\n').pop()!))
      )
    ),
  reason = (seen: Seen): string | undefined => seen.last.result?.reason,
  told = (seen: Seen, event: string): any[] =>
    seen.told.filter(([, name]: any[]) => name === event);

describe('red-cliffs: the chapter played', function (): void {
  this.timeout(600000);

  const won: Seen[] = [];
  let idle: Seen, saved: Seen, loaded: Seen;

  before(async (): Promise<void> => {
    // Two at once: each takes a few hundred megabytes.
    await Promise.all([
      (async (): Promise<void> => {
        // Which way a fight or a fire goes turns on its rolls: whoever plays well wins most of them, and not every one.
        for (let seed = 1; seed <= 5; seed++) {
          const seen = await play(['play', `${file}.won`], 'autopilot', seed);

          won.push(seen);

          if (reason(seen) === WON_REASON) {
            return;
          }
        }
      })(),
      (async (): Promise<void> => {
        idle = await play(['play', `${file}.idle`], 'idle', 1);
        saved = await play(['play', file, String(SAVE_AFTER)], 'autopilot', 1);
        loaded = await play(['load', file, '12'], 'autopilot', 2);
      })(),
    ]);
  });

  it('loads, and plays with nothing going wrong', (): void => {
    [...won, idle, saved, loaded].forEach((seen): void => {
      expect(seen.loadFailures).to.deep.equal([]);
      expect(seen.problems).to.deep.equal([]);
      expect(seen.timedOut).to.equal(undefined);
    });
  });

  it('opens as it is described, all of the map in sight, and the first thing to do in hand', (): void => {
    const { opening } = saved;

    expect(opening.turn).to.equal(1);
    expect(Math.floor(opening.year)).to.equal(208);
    expect(opening.ruleSetProblems).to.deep.equal([]);
    expect(
      opening.players.map(({ civilization }: Seen) => civilization)
    ).to.deep.equal(
      scenario.seats.map(({ civilization }) => civilization.name)
    );
    scenario.seats.forEach(({ cities = [], units = [] }, index): void => {
      const seat = opening.players[index];

      expect(seat.cities).to.deep.equal(cities.map(({ name }) => name).sort());
      expect(seat.units).to.have.lengthOf(
        units.reduce((sum, { count = 1 }) => sum + count, 0)
      );
      expect(seat.seen).to.equal(scenario.map.width * scenario.map.height);
    });
    expect(
      opening.players[0].objectives.map(({ status }: Seen) => status)
    ).to.deep.equal(['active', 'locked', 'locked', 'locked']);
    expect(opening.players[1].objectives).to.deep.equal([]);
  });

  it('can be won, each thing in its turn', (): void => {
    const seen = won[won.length - 1];

    expect(
      reason(seen),
      JSON.stringify(won.map((one) => one.last.result))
    ).to.equal(WON_REASON);
    expect(seen.last.result.winner).to.equal('Shu');
    expect(told(seen, 'red-cliffs:people-safe').length).to.be.at.least(
      PEOPLE_TO_SAVE
    );
    expect(told(seen, 'alliance:made')).to.have.lengthOf(1);
    expect(told(seen, 'alliance:joined-war')).to.have.lengthOf(1);
    expect(
      told(seen, 'scenario:arrived').map(([, , , , count]) => count)
    ).to.include(SHIPS);
    expect(told(seen, 'fire:out')).to.not.be.empty;

    const turns = seen.last.players[0].objectives.map(
      ({ completedTurn }: Seen) => completedTurn
    );

    expect([...turns].sort((a, b) => a - b)).to.deep.equal(turns);
    expect(
      seen.last.players[0].objectives.every(
        ({ status }: Seen) => status === 'complete'
      )
    ).to.equal(true);
  });

  it('is lost by somebody who leaves the people to the horsemen', (): void => {
    expect(reason(idle)).to.equal(LOST_REASON);
    expect(idle.last.turn).to.be.below(15);
  });

  it('goes on from a save as it was, with the alliance made before it', (): void => {
    expect(told(saved, 'alliance:made')).to.have.lengthOf(1);
    expect(
      loaded.sameAsSaved,
      JSON.stringify(loaded.savedWas ?? null)
    ).to.equal(true);
    // It isn't made over again, and the boats that came with it aren't either.
    expect(told(loaded, 'alliance:made')).to.have.lengthOf(0);
    expect(
      told(loaded, 'fire:out').length,
      'the boats are lit after the save'
    ).to.be.at.least(1);
  });
});

describe('red-cliffs: what a game played well never comes to', function (): void {
  this.timeout(180000);

  const scene = async (name: string, seed: number = 1): Promise<any> => {
    const seen = await play(['play', `${file}.scene`], 'idle', seed, name);

    expect(seen.problems).to.deep.equal([]);

    return seen;
  };

  it('counts the last three groups of the people, when only three are left', async (): Promise<void> => {
    const seen = await scene('the-last-of-the-people');

    expect(seen.scene).to.deep.equal([
      ['active', 1, true],
      ['active', 2, true],
      ['complete', 3, true],
    ]);
    expect(seen.last.result).to.equal(null);
  });

  it('has Cao Cao’s ships leave Fire Boats beside them alone, whatever the dice', async (): Promise<void> => {
    for (const seed of [1, 2]) {
      expect(
        (await scene('boats-beside-the-ships', seed)).scene,
        `seed ${seed}`
      ).to.deep.equal([SHIPS, 3]);
    }
  });

  it('has ships with no mooring left to go to fight as any would', async (): Promise<void> => {
    expect((await scene('no-room-at-the-moorings')).scene).to.include({
      type: 'hold',
      odds: 0.5,
    });
  });

  it('has the army break camp once the fleet has burnt', async (): Promise<void> => {
    expect((await scene('the-fleet-burnt')).scene).to.deep.equal({
      before: 4,
      after: 0,
    });
  });

  it('has the army leave what it dug on the north bank', async (): Promise<void> => {
    const { before, after } = (await scene('dug-in-and-crossed')).scene;

    expect(before).to.include('Fortified');
    expect(after).to.deep.equal([]);
  });
});
