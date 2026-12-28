import * as Civilizations from '../Civilizations';
import { Seat, fixedMap, scenarioRules } from '@civ-clone/core-scenario';
import {
  OBJECTIVE_RULES,
  STORYLINES,
  WEI_GROUP,
  WEI_STEPS,
  defineStory,
  registerStory,
  weiObjectives,
} from '../objectives';
import {
  ObjectiveCompleted,
  PlayerObjective,
  PlayerObjectiveData,
  checkDefinitions,
  cityById,
  cityIdAt,
  objectiveDefinition,
  objectiveDefinitions,
  playerObjectives,
  playerObjectivesOf,
} from '@civ-clone/core-objective';
import scenario, { TURNS_PER_YEAR } from '../scenario';
import AIClient from '@civ-clone/core-ai-client/AIClient';
import City from '@civ-clone/core-city/City';
import CityCreated from '@civ-clone/core-city/Rules/Created';
import Client from '@civ-clone/core-client/Client';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { Gold } from '@civ-clone/civ1-treasury/Yields';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Seated from '@civ-clone/civ1-player/Rules/Seated';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { gameForLoad } from '@civ-clone/core-save-game/gameForLoad';
import { hydrate } from '@civ-clone/core-save-game/hydrate';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { save } from '@civ-clone/core-save-game/save';
import { sites } from '../map';

const { Hebei, Shu, Wei, Wu } = Civilizations,
  [HOLD, YE, NANPI, NORTH, SOUTH] = WEI_STEPS.map(({ id }) => id),
  rewardOf = (id: string): number =>
    WEI_STEPS.find((step) => step.id === id)!.gold,
  seatFor = (civilization: Seat['civilization']): Seat =>
    scenario.seats.find((seat) => seat.civilization === civilization)!,
  // The turn a year opens on: 202 is turn 5 at two turns a year.
  turnOf = (year: number): number =>
    1 + (year - scenario.calendar!.firstYear) * TURNS_PER_YEAR;

/**
 * A game with the least of a rule set the storyline needs (a city is put in the game's registry as it is made, and
 *  the scenario's calendar), and the storyline itself, as the plugin's `register` adds it. A save can be made of it
 *  and loaded into another.
 */
const newGame = (): Game => {
  const game = new Game();

  game.rules.register(
    new CityCreated(
      new Effect((city: City): void => game.cities.register(city))
    ),
    // core-scenario's rules for the scenario, for the calendar.
    ...scenarioRules(scenario, game)
  );

  registerStory(game);

  game.engine.registerPlugins({ '@civ-clone/three-kingdoms': 'test' });
  registerClasses(game);
  game.classes.register(
    ...([
      ...Object.values(Civilizations),
      ...Object.values(scenario.map.legend),
      Gold,
    ] as any[])
  );

  return game;
};

/** What a game in play gives its tests: its four players, what was completed in it, and ways to move it on. */
const handles = (game: Game) => {
  const completed: string[] = [],
    playerOf = (civilization: Seat['civilization']): Player =>
      game.players
        .entries()
        .find(
          (player: Player) =>
            player.civilization().sourceClass() === civilization
        )!;

  game.rules.register(
    new ObjectiveCompleted(
      new Effect((playerObjective: PlayerObjective): void => {
        completed.push(playerObjective.objective());
      })
    )
  );

  return {
    game,
    completed,
    wei: playerOf(Wei),
    hebei: playerOf(Hebei),
    shu: playerOf(Shu),
    wu: playerOf(Wu),
    gold: (player: Player): number =>
      game.playerTreasuries.getByPlayerAndType(player, Gold).value(),
    statuses: (player: Player): string[] =>
      playerObjectivesOf(player, game).map(
        ({ status }: PlayerObjectiveData) => status
      ),
    /** Every turn up to `turn`, each with the start of everyone's. */
    playTo: (turn: number): void => {
      while (game.turn.value() < turn) {
        game.turn.increment();
        game.players
          .entries()
          .forEach((player: Player) => game.rules.process(TurnStart, player));
      }
    },
    /** The city on the tile where `civilization` opens with `name`. */
    cityAt: (civilization: Seat['civilization'], name: string): City => {
      const { at } = seatFor(civilization).cities!.find(
        (city) => city.name === name
      )!;

      return game.cities
        .entries()
        .find(
          (city: City) =>
            !city.destroyed() &&
            city.tile().x() === at.x &&
            city.tile().y() === at.y
        )!;
    },
  };
};

/**
 * A game on the scenario's map, the four powers seated with their opening cities and 150 gold each, in turn 1. A
 *  person plays Wei, unless another power or nobody is named.
 */
const setUp = async (
  // Who a person plays: everyone else is the computer's.
  person: Seat['civilization'] | null = Wei
) => {
  const game = newGame(),
    MapGenerator = fixedMap(scenario.map),
    world = await new World(
      new (MapGenerator as any)(),
      game.rules,
      game.landMasses
    ).build(),
    players = scenario.seats.map(({ civilization, cities }): Player => {
      const player = new Player(game.rules);

      player.setCivilization(new civilization(game.attributes, game.cityNames));
      // The client first, as a host registers it, for the rules that ask whether a person plays.
      game.clients.register(
        new (civilization === person ? Client : AIClient)(player)
      );
      game.players.register(player);

      const treasury = new PlayerTreasury(
        player,
        Gold,
        game.cityBuilds,
        game.rules
      );

      treasury.set(150);
      game.playerTreasuries.register(treasury);

      cities!.forEach(
        ({ name, at }) =>
          new City(
            player,
            world.get(at.x, at.y),
            name,
            game.rules,
            game.workedTiles
          )
      );

      return player;
    });

  game.turn.increment();
  game.rules.process(Seated, world, players);

  return { ...handles(game), world };
};

/**
 * `game` saved, and the save loaded into a new game the plugin's storyline was added to, as a host loads one: it
 *  hydrates, and then says so on the game's engine (`game:loaded`).
 */
const reload = (game: Game, told: boolean = true) => {
  const loaded = newGame();

  hydrate(
    JSON.parse(JSON.stringify(save(game, { name: 'test', createdAt: 0 }))),
    loaded
  );

  if (told) {
    loaded.engine.emit('game:loaded', {});
  }

  return handles(loaded);
};

describe('three-kingdoms: Wei’s storyline', (): void => {
  it('is five steps in a chain, each named for Wei, with nothing wrong in any', async (): Promise<void> => {
    const { game } = await setUp(),
      definitions = weiObjectives(game)!;

    expect(checkDefinitions(definitions)).to.eql([]);
    expect(definitions).to.have.lengthOf(5);
    expect(objectiveDefinitions(game)).to.eql(definitions);
    expect(STORYLINES).to.eql([[Wei, WEI_GROUP]]);

    definitions.forEach(({ id, group, requires, reward }, index): void => {
      // Lower-case words joined by hyphens: no dots or colons, as the page keys its text by the id.
      expect(id).to.match(/^three-kingdoms-wei-[a-z]+(-[a-z]+)*$/);
      expect(id).to.equal(WEI_STEPS[index]!.id);
      expect(group).to.equal(WEI_GROUP);
      expect(requires ?? []).to.eql(
        index === 0 ? [] : [definitions[index - 1]!.id]
      );
      expect(reward).to.eql({ gold: WEI_STEPS[index]!.gold });
      expect(reward!.gold).to.be.within(25, 150);
    });

    expect(WEI_STEPS.reduce((total, { gold }) => total + gold, 0)).to.equal(
      500
    );
  });

  it('names each city by its id, read from the game on the tile the scenario opens it on, and counts it taken once destroyed', async (): Promise<void> => {
    const { game, cityAt } = await setUp(),
      held = (name: string) => {
        const city = cityIdAt(game, { x: sites[name].x, y: sites[name].y })!;

        // The city the scenario placed there, by that name.
        expect(cityById(game, city)!.name()).to.equal(name);

        return { type: 'city-held', city, orDestroyed: true };
      },
      [hold, ye, nanpi, north, south] = weiObjectives(game)!.map(
        ({ condition }) => condition
      );

    expect(hold).to.eql({
      type: 'all-of',
      conditions: [
        held('Xuchang'),
        held('Luoyang'),
        held('Chenliu'),
        { type: 'year-reached', year: 202 },
      ],
    });
    expect(ye).to.eql(held('Ye'));
    expect(ye!.city).to.equal(cityAt(Hebei, 'Ye').id());
    expect(nanpi).to.eql(held('Nanpi'));
    // Every city Hebei opens with, its capital among them, and any one of Wu's.
    expect(north).to.eql({
      type: 'all-of',
      conditions: ['Ye', 'Nanpi', 'Jinyang', 'Ji', 'Linzi'].map(held),
    });
    expect(south).to.eql({
      type: 'any-of',
      conditions: ['Jianye', 'Wuxian', 'Shanyin', 'Chaisang', 'Nanchang'].map(
        held
      ),
    });
    expect(seatFor(Hebei).cities).to.have.lengthOf(5);
    expect(seatFor(Wu).cities).to.have.lengthOf(5);

    // What the page is sent says what each city is called.
    const [, sent] = playerObjectivesOf(
      game.players
        .entries()
        .find((player: Player) => player.civilization() instanceof Wei)!,
      game
    );

    expect(sent!.condition).to.deep.include({ type: 'city-held', name: 'Ye' });
  });

  it('is not defined, and nobody is set it, before the cities are in the game', (): void => {
    const game = newGame();

    expect(weiObjectives(game)).to.equal(null);
    expect(defineStory(game)).to.equal(false);
    expect(objectiveDefinitions(game)).to.eql([]);

    // Everyone seated with no opening placed, as when the scenario is refused.
    const player = new Player(game.rules);

    player.setCivilization(new Wei(game.attributes, game.cityNames));
    game.clients.register(new Client(player));
    game.players.register(player);
    game.rules.process(Seated, null as unknown as World, [player]);

    expect(objectiveDefinitions(game)).to.eql([]);
    expect(playerObjectivesOf(player, game)).to.eql([]);
  });

  it('is set to a person who plays Wei as the game opens, and to nobody else', async (): Promise<void> => {
    const { game, hebei, shu, statuses, wei, wu } = await setUp();

    expect(playerObjectivesOf(wei, game).map(({ id }) => id)).to.eql([
      HOLD,
      YE,
      NANPI,
      NORTH,
      SOUTH,
    ]);
    expect(statuses(wei)).to.eql([
      'active',
      'locked',
      'locked',
      'locked',
      'locked',
    ]);

    // What a person playing Shu is sent: their own data, with no objectives in it.
    [hebei, shu, wu].forEach((player: Player): void => {
      expect(playerObjectivesOf(player, game)).to.eql([]);
      expect(
        player.toPlainObject(undefined, game.additionalData).objects[
          player.id()
        ].objectives
      ).to.eql([]);
    });
    expect(
      wei.toPlainObject(undefined, game.additionalData).objects[wei.id()]
        .objectives
    ).to.have.lengthOf(5);
  });

  it('completes each step once, in order, with its reward, on the turn its city is taken', async (): Promise<void> => {
    const { cityAt, completed, game, gold, hebei, playTo, statuses, wei } =
      await setUp();

    let held = gold(wei);

    const paid = (...ids: string[]): void => {
      held += ids.reduce((total, id) => total + rewardOf(id), 0);

      expect(gold(wei), ids.join(', ')).to.equal(held);
    };

    // The line is held from the start, and the step waits for 202.
    playTo(turnOf(202) - 1);
    expect(completed).to.eql([]);
    paid();

    playTo(turnOf(202));
    expect(game.year.value()).to.equal(202);
    expect(completed).to.eql([HOLD]);
    paid(HOLD);

    // Nanpi before Ye: its step isn't open yet, so nothing is completed and nothing paid.
    cityAt(Hebei, 'Nanpi').capture(wei);
    expect(completed).to.eql([HOLD]);
    paid();

    // Ye, and with it the step after, whose city is held already: both at once, in order, with no turn between.
    cityAt(Hebei, 'Ye').capture(wei);
    expect(completed).to.eql([HOLD, YE, NANPI]);
    paid(YE, NANPI);
    expect(statuses(wei)).to.eql([
      'complete',
      'complete',
      'complete',
      'active',
      'locked',
    ]);
    expect(
      playerObjectivesOf(wei, game).map(({ completedTurn }) => completedTurn)
    ).to.eql([turnOf(202), turnOf(202), turnOf(202), null, null]);

    // The north is every one of Hebei's five: four aren't enough.
    cityAt(Hebei, 'Jinyang').capture(wei);
    cityAt(Hebei, 'Ji').capture(wei);
    expect(completed).to.have.lengthOf(3);
    expect(playerObjectivesOf(wei, game)[3].progress).to.eql({
      current: 4,
      target: 5,
    });

    cityAt(Hebei, 'Linzi').capture(wei);
    expect(completed).to.eql([HOLD, YE, NANPI, NORTH]);
    paid(NORTH);

    // Any one of Wu's cities.
    cityAt(Wu, 'Chaisang').capture(wei);
    expect(completed).to.eql([HOLD, YE, NANPI, NORTH, SOUTH]);
    paid(SOUTH);
    expect(statuses(wei)).to.eql(Array(5).fill('complete'));

    // Done is done: a city lost, taken again, and the turns after pay nothing more.
    cityAt(Hebei, 'Ye').capture(hebei);
    cityAt(Hebei, 'Ye').capture(wei);
    cityAt(Wu, 'Jianye').capture(wei);
    playTo(turnOf(205));
    expect(completed).to.have.lengthOf(5);
    expect(statuses(wei)).to.eql(Array(5).fill('complete'));
    paid();
    // Nobody else was paid, or set anything, along the way.
    expect(gold(hebei)).to.equal(150);
    expect(playerObjectivesOf(hebei, game)).to.eql([]);
  });

  it('does not open while a border city is lost, and opens once it is held again', async (): Promise<void> => {
    const { cityAt, completed, hebei, playTo, wei } = await setUp();

    cityAt(Wei, 'Chenliu').capture(hebei);
    playTo(turnOf(203));
    expect(completed).to.eql([]);

    cityAt(Wei, 'Chenliu').capture(wei);
    expect(completed).to.eql([HOLD]);
  });

  it('is not set to the computer playing Wei, nor to a person playing another power', async (): Promise<void> => {
    for (const person of [null, Shu]) {
      const { completed, game, gold, playTo, wei } = await setUp(person);

      game.players
        .entries()
        .forEach((player: Player) =>
          expect(playerObjectivesOf(player, game)).to.eql([])
        );
      expect(game.extension(playerObjectives).entries()).to.eql([]);

      // And so is paid nothing for holding its own cities.
      playTo(turnOf(203));
      expect(completed).to.eql([]);
      expect(gold(wei)).to.equal(150);
    }
  });

  it('counts a city as taken when it is Wei’s or is no more, and never another city founded where it stood', async (): Promise<void> => {
    const { cityAt, completed, game, playTo, shu, statuses, wei, world } =
        await setUp(),
      ye = cityAt(Hebei, 'Ye'),
      nanpi = cityAt(Hebei, 'Nanpi'),
      at = (city: City) => ({ x: city.tile().x(), y: city.tile().y() }),
      raise = (where: City, name: string, player: Player): City =>
        new City(
          player,
          world.get(where.tile().x(), where.tile().y()),
          name,
          game.rules,
          game.workedTiles
        );

    playTo(turnOf(202));
    expect(completed).to.eql([HOLD]);

    // In a third power's hands it is nobody's prize but theirs.
    ye.capture(shu);
    expect(completed).to.eql([HOLD]);

    // Destroyed, it stays in the game's registry, marked: the step is done at once.
    ye.destroy(shu);
    expect(game.cities.entries()).to.include(ye);
    expect(ye.destroyed()).to.equal(true);
    expect(completed).to.eql([HOLD, YE]);

    // Nanpi destroyed in its turn, and a city raised where it stood under its very name: that city is not Nanpi.
    //  The step is done, for the Nanpi that is gone, and what becomes of the new one changes nothing.
    nanpi.destroy(shu);
    expect(completed).to.eql([HOLD, YE, NANPI]);

    const raised = raise(nanpi, 'Nanpi', shu);

    expect(raised.id()).to.not.equal(nanpi.id());
    expect(cityIdAt(game, at(nanpi))).to.equal(nanpi.id());
    expect(objectiveDefinition(game, NANPI)!.condition.city).to.equal(
      nanpi.id()
    );
    expect(statuses(wei).slice(0, 4)).to.eql([
      'complete',
      'complete',
      'complete',
      'active',
    ]);
    raised.capture(wei);
    expect(completed).to.eql([HOLD, YE, NANPI]);
  });

  it('does not count another power’s city standing where one of Wei’s was destroyed as that city lost', async (): Promise<void> => {
    const { cityAt, completed, game, hebei, playTo, world } = await setUp(),
      chenliu = cityAt(Wei, 'Chenliu'),
      tile = chenliu.tile();

    // Chenliu taken and destroyed before 202, and Hebei's own city built on the tile, called Chenliu.
    chenliu.capture(hebei);
    chenliu.destroy(hebei);
    new City(
      hebei,
      world.get(tile.x(), tile.y()),
      'Chenliu',
      game.rules,
      game.workedTiles
    );

    // The line is what is left of it: Xuchang and Luoyang, held. By its tile, Chenliu would be in Hebei's hands.
    playTo(turnOf(202));
    expect(completed).to.eql([HOLD]);
  });

  it('has the line held when a border city of Wei’s own is destroyed, as no rival holds it', async (): Promise<void> => {
    const { cityAt, completed, hebei, playTo } = await setUp();

    cityAt(Wei, 'Chenliu').capture(hebei);
    playTo(turnOf(203));
    expect(completed).to.eql([]);

    cityAt(Wei, 'Chenliu').destroy();
    expect(completed).to.eql([HOLD]);
  });

  it('survives a save and a reload in the middle, in a game of its own', async (): Promise<void> => {
    const first = await setUp();

    first.playTo(turnOf(202));
    first.cityAt(Hebei, 'Ye').capture(first.wei);
    expect(first.completed).to.eql([HOLD, YE]);

    const loaded = reload(first.game),
      held = first.gold(first.wei);

    // As it was saved: two steps done, the third open, and the gold that was paid.
    expect(loaded.game).to.not.equal(first.game);
    expect(loaded.wei).to.not.equal(first.wei);
    expect(playerObjectivesOf(loaded.wei, loaded.game)).to.eql(
      playerObjectivesOf(first.wei, first.game)
    );
    expect(loaded.statuses(loaded.wei)).to.eql([
      'complete',
      'complete',
      'active',
      'locked',
      'locked',
    ]);
    expect(loaded.gold(loaded.wei)).to.equal(held);
    expect(playerObjectivesOf(loaded.shu, loaded.game)).to.eql([]);
    // Defined again from the loaded game's own cities, which have the ids they were saved with.
    expect(objectiveDefinitions(loaded.game)).to.eql(
      objectiveDefinitions(first.game)
    );
    expect(objectiveDefinition(loaded.game, NANPI)!.condition.city).to.equal(
      loaded.cityAt(Hebei, 'Nanpi').id()
    );
    expect(loaded.cityAt(Hebei, 'Nanpi')).to.not.equal(
      first.cityAt(Hebei, 'Nanpi')
    );

    // Loading completed nothing again, and the turns after don't either.
    loaded.playTo(turnOf(203));
    expect(loaded.completed).to.eql([]);
    expect(loaded.gold(loaded.wei)).to.equal(held);

    // The chain goes on in the loaded game, from where it was, and the game it was saved from knows nothing of it.
    loaded.cityAt(Hebei, 'Nanpi').capture(loaded.wei);
    expect(loaded.completed).to.eql([NANPI]);
    expect(loaded.gold(loaded.wei)).to.equal(held + rewardOf(NANPI));
    expect(first.completed).to.eql([HOLD, YE]);
    expect(first.statuses(first.wei)[2]).to.equal('active');
    expect(first.gold(first.wei)).to.equal(held);

    // And the other way about.
    first.cityAt(Hebei, 'Nanpi').capture(first.wei);
    first.cityAt(Hebei, 'Jinyang').capture(first.wei);
    expect(first.completed).to.eql([HOLD, YE, NANPI]);
    expect(loaded.completed).to.eql([NANPI]);
  });

  it('leaves a loaded game’s records as they are until the storyline is defined in it', async (): Promise<void> => {
    const first = await setUp();

    first.playTo(turnOf(202));

    // Hydrated, and nothing said yet: no definitions, so nothing is checked or sent, and nothing is lost.
    const loaded = reload(first.game, false);

    expect(objectiveDefinitions(loaded.game)).to.eql([]);
    expect(loaded.game.extension(playerObjectives).entries()).to.have.lengthOf(
      5
    );
    loaded.cityAt(Hebei, 'Ye').capture(loaded.wei);
    expect(loaded.completed).to.eql([]);

    // Told, as a host tells it: the step whose city is already held is done at the next check.
    loaded.game.engine.emit('game:loaded', {});
    expect(objectiveDefinitions(loaded.game)).to.have.lengthOf(5);
    loaded.playTo(turnOf(202) + 1);
    expect(loaded.completed).to.eql([YE]);
  });

  it('keeps two games in one process apart, each with its own cities’ ids', async (): Promise<void> => {
    const one = await setUp(),
      other = await setUp();

    // One after the other in the same process: each storyline names the cities of its own game.
    [one, other].forEach(({ game, cityAt }) =>
      expect(objectiveDefinition(game, YE)!.condition.city).to.equal(
        cityAt(Hebei, 'Ye').id()
      )
    );
    expect(one.cityAt(Hebei, 'Ye').id()).to.not.equal(
      other.cityAt(Hebei, 'Ye').id()
    );
    expect(objectiveDefinition(one.game, YE)!.condition.city).to.not.equal(
      objectiveDefinition(other.game, YE)!.condition.city
    );
    expect(cityById(one.game, other.cityAt(Hebei, 'Ye').id())).to.equal(null);

    expect(one.game.extension(playerObjectives).entries()).to.have.lengthOf(5);
    expect(other.game.extension(playerObjectives).entries()).to.have.lengthOf(
      5
    );
    expect(playerObjectivesOf(one.wei, other.game)).to.eql([]);

    one.playTo(turnOf(202));
    one.cityAt(Hebei, 'Ye').capture(one.wei);

    expect(one.completed).to.eql([HOLD, YE]);
    expect(other.completed).to.eql([]);
    expect(other.statuses(other.wei)[0]).to.equal('active');
    expect(other.gold(other.wei)).to.equal(150);

    other.playTo(turnOf(202));
    expect(other.completed).to.eql([HOLD]);
    expect(one.completed).to.eql([HOLD, YE]);
  });

  it('adds its rules once to a game made to load into, which shares them, and checks that game for its own players', async (): Promise<void> => {
    const first = await setUp(),
      file = save(first.game, { name: 'test', createdAt: 0 }),
      loaded = gameForLoad(first.game),
      rules = first.game.rules.entries().length;

    registerStory(loaded);
    hydrate(JSON.parse(JSON.stringify(file)), loaded);
    // The host's to do for a game that isn't the one the plugin loaded into.
    expect(defineStory(loaded)).to.equal(true);

    expect(loaded.rules).to.equal(first.game.rules);
    expect(loaded.rules.entries()).to.have.lengthOf(rules);
    Object.values(OBJECTIVE_RULES).forEach((id) =>
      expect(loaded.rules.getById(id), id).to.not.equal(null)
    );

    const loadedWei = loaded.players
        .entries()
        .find((player: Player) => player.civilization() instanceof Wei)!,
      status = (player: Player, game: Game): string =>
        playerObjectivesOf(player, game)[0].status;

    // Each game moved on by itself: the rules they share read the game the player is in.
    while (loaded.turn.value() < turnOf(202)) {
      loaded.turn.increment();
    }

    loaded.rules.process(TurnStart, loadedWei);

    expect(status(loadedWei, loaded)).to.equal('complete');
    expect(status(first.wei, first.game)).to.equal('active');
    expect(first.gold(first.wei)).to.equal(150);
  });
});
