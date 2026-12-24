import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  CodeOfLaws,
  Currency,
  FutureTechnology,
  HorsebackRiding,
  IronWorking,
  MapMaking,
  Masonry,
  Monarchy,
  Pottery,
} from '@civ-clone/civ1-science/Advances';
import { AncestralShrine, BeaconTower } from './CityImprovements';
import {
  CityImprovementContent,
  Unhappiness,
} from '@civ-clone/civ1-city-happiness/Yields';
import {
  CityWalls,
  Granary,
  Marketplace,
  Palace,
} from '@civ-clone/civ1-city-improvement/CityImprovements';
import { Crossbowman, Halberdier, Lancer, Migrants, TowerShip } from './Units';
import {
  Yield as UnitYield,
  unitYield,
} from '@civ-clone/core-unit/Rules/Yield';
import {
  Anarchy,
  Despotism,
  Monarchy as MonarchyGovernment,
} from '@civ-clone/civ1-government/Governments';
import { keepOnlyContent, removeContent } from '@civ-clone/core-scenario';
import Advance from '@civ-clone/core-science/Advance';
import Build from '@civ-clone/core-city-build/Rules/Build';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import {
  CATCH_UP_RULE,
  RATE_MULTIPLIER_RULE,
} from '@civ-clone/civ1-science/RuleIds';
import CatchUp from '@civ-clone/civ1-science/Rules/Research/CatchUp';
import { Capacity } from '@civ-clone/core-unit-transport/Yields';
import Carries from '@civ-clone/base-unit-trait-carries/Carries';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementMaintenanceGold } from '@civ-clone/civ1-city-improvement/Yields';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Fortifies from '@civ-clone/base-unit-trait-fortifies/Fortifies';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import Game from '@civ-clone/core-game/Game';
import Land from '@civ-clone/base-unit-type-land/Land';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Part from '@civ-clone/core-spaceship/Part';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import PlayerTurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Priority from '@civ-clone/core-rule/Priority';
import RateMultiplier from '@civ-clone/civ1-science/Rules/Research/RateMultiplier';
import { Requirement } from '@civ-clone/core-requirement/Requirement';
import River from '@civ-clone/base-terrain-river/River';
import { Road } from '@civ-clone/civ1-world/TileImprovements';
import Strategy from '@civ-clone/core-strategy/Strategy';
import StrategyPriority from '@civ-clone/core-strategy/Rules/Priority';
import Tile from '@civ-clone/core-world/Tile';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { buildCost } from '@civ-clone/core-city-build/Rules/BuildCost';
import civ1Improvements from '@civ-clone/civ1-city-improvement/buildOrder';
import civ1Units from '@civ-clone/civ1-unit/buildOrder';
import { foodSupport } from '@civ-clone/base-government-unit-support/lib/unitSupport';
import isHuman from '@civ-clone/civ1-difficulty/isHuman';
import { instance as memoryRegistry } from '@civ-clone/base-strategy-ai/lib/MemoryRegistry';
import paysUpkeep from '@civ-clone/civ1-city-improvement/lib/paysUpkeep';
import { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';

/** Begins the id of every rule here, as it does the rules core-scenario makes for the scenario. */
const ID = 'three-kingdoms';

/**
 * The advances left to research: eleven of Civilization's that matter in the period, each of which leads to something
 *  here, and Future Technology, so that research has somewhere to go once they are known. The rest are taken out.
 *  Civilization's classes are kept as they are: an advance can't be given another name for one game.
 *
 * Alphabet leads to Map Making and the Code of Laws; Bronze Working to Halberdiers, Currency and Iron Working;
 *  Ceremonial Burial to the Ancestral Shrine; the Code of Laws, with Ceremonial Burial, to Monarchy, the one
 *  government to change to; Currency to the Marketplace; Horseback Riding to Lancers; Iron Working to Crossbowmen; Map
 *  Making to the Tower Ship; Masonry to City Walls and the Beacon Tower; and Pottery to the Granary.
 */
export const ADVANCES: (typeof Advance)[] = [
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  CodeOfLaws,
  Currency,
  HorsebackRiding,
  IronWorking,
  MapMaking,
  Masonry,
  Monarchy,
  Pottery,
  FutureTechnology,
];

/**
 * Takes `ids` out of every rule set that names them. A rule set that names a rule which isn't there is a problem a
 *  host warns of when it loads a save, and Civilization's set of units going obsolete names a rule for every unit.
 *  A set may be declared more than once, and what the registry gives for it then is a sealed sum of them, so each
 *  declaration is changed, and a set left with nothing is taken out.
 */
export const dropFromRuleSets = (
  ruleSets: Pick<
    Game['ruleSets'],
    'entries' | 'declarations' | 'unregister' | 'get'
  >,
  ids: string[]
): void =>
  ruleSets
    .entries()
    .map((ruleSet): string => ruleSet.id())
    .forEach((setId: string): void => {
      const declarations = ruleSets.declarations(setId);

      declarations.forEach((declaration): void =>
        ids
          .filter((id: string): boolean => declaration.has(id))
          .forEach((id: string): void => void declaration.remove(id))
      );

      if (
        declarations.length > 0 &&
        declarations.every(
          (declaration): boolean => declaration.members().length === 0
        )
      ) {
        ruleSets.unregister(...declarations);
      }
    });

/** What Civilization's rule that stops a city at size 10 without an Aqueduct describes itself as. */
export const SIZE_LIMIT_DESCRIPTION = 'size_limit';

/** The governments kept: the two Civilization opens with, and the one to change to. */
export const GOVERNMENTS: unknown[] = [Anarchy, Despotism, MonarchyGovernment];

/**
 * What the rate of research costs is multiplied by. Civilization doubles it from AD and raises it again when the
 *  leader is ahead of schedule: both rules are replaced, as a game that opens in 200 would pay both from its first
 *  turn. An advance costs the advances gained in play, plus one, times the rate, times this.
 */
export const RESEARCH_RATE_MULTIPLIER = 1.5;

/** Civilization's way to build a road on a River, which needs Bridge Building, and the scenario's, which needs nothing. */
export const CIV1_ROAD_ON_RIVER =
    'civ1-world:tile-improvement/available/bridge/Road',
  ROAD_ON_RIVER = `${ID}:tile-improvement/available/Road/River`;

/** The buildings of Civilization's that a city can still build: they need only advances that are kept. */
export const CIV1_IMPROVEMENTS_KEPT: (typeof CityImprovement)[] = [
  Palace,
  Granary,
  CityWalls,
  Marketplace,
];

/** Each unit of the scenario's own: attack, defence, moves, what it costs and the advance a city needs to build it. */
export const UNITS: [
  typeof Unit,
  number,
  number,
  number,
  number,
  typeof Advance | null
][] = [
  [Halberdier, 1, 2, 1, 15, BronzeWorking],
  [Crossbowman, 3, 1, 1, 20, IronWorking],
  [Lancer, 4, 1, 2, 40, HorsebackRiding],
  [TowerShip, 1, 1, 3, 40, MapMaking],
  [Migrants as unknown as typeof Unit, 0, 1, 1, 40, null],
];

/** How many land units a Tower Ship carries. */
export const TOWER_SHIP_CAPACITY = 3;

/**
 * Each building of the scenario's own: what it costs, the gold it costs a turn, how many unhappy citizens it makes
 *  content, the advance a city needs to build it, and how much a computer player wants it.
 */
export const IMPROVEMENTS: [
  typeof CityImprovement,
  number,
  number,
  number,
  typeof Advance,
  number
][] = [
  [BeaconTower, 30, 1, 1, Masonry, 1],
  [AncestralShrine, 40, 1, 2, CeremonialBurial, 2],
];

/**
 * Civilization's content replaced by the scenario's: the advances cut to `ADVANCES` and their cost set, the scenario's
 *  units and buildings with their rules, a strategy that has computer players build Migrants, and everything of
 *  Civilization's but `CIV1_IMPROVEMENTS_KEPT` taken off what a city can build. What is taken out stays known to a
 *  save (core-scenario's `keepOnlyContent` and `removeContent`).
 *
 * It needs Civilization's rules loaded first: it replaces two of them and reads what they registered.
 */
export const registerContent = (game: Game): void => {
  const rules = game.rules,
    buildItems = game.availableCityBuildItems,
    needsAdvance = (Item: Function, Needed: typeof Advance): Build =>
      new Build(
        `${ID}:city/build/requires-advance/${Item.name}`,
        Item,
        new Criterion(
          (city: unknown, BuildItem: unknown): boolean => BuildItem === Item
        ),
        new Effect(
          (city: City): Criterion =>
            new Criterion((): boolean =>
              game.playerResearch.getByPlayer(city.player()).completed(Needed)
            )
        )
      ),
    has = (
      city: City,
      Type: typeof CityImprovement
    ): CityImprovement | undefined =>
      game.cityImprovements
        .getByCity(city)
        .find((improvement) => improvement instanceof Type),
    unhappy = (yields: unknown[]): number =>
      (yields ?? [])
        .filter(
          (cityYield): cityYield is Unhappiness =>
            cityYield instanceof Unhappiness
        )
        .reduce((sum, cityYield) => sum + cityYield.value(), 0);

  // --- Advances ------------------------------------------------------------------------------------------------------

  // Everything of Civilization's that this takes out of the game, for what else names it (below).
  const cut = new Set<unknown>(
    game.advances.entries().filter((Known) => !ADVANCES.includes(Known))
  );

  keepOnlyContent(game, game.advances, ADVANCES);

  // Named, so that a change of id in Civilization fails here and not in play.
  [RATE_MULTIPLIER_RULE, CATCH_UP_RULE].forEach((id): void => {
    if (rules.getById(id) === null) {
      throw new Error(
        `Three Kingdoms needs Civilization's rules loaded first: no rule is registered as ${id}.`
      );
    }
  });

  rules.replace(
    RATE_MULTIPLIER_RULE,
    new RateMultiplier(
      RATE_MULTIPLIER_RULE,
      new Effect((): number => RESEARCH_RATE_MULTIPLIER)
    )
  );
  rules.replace(
    CATCH_UP_RULE,
    new CatchUp(CATCH_UP_RULE, new Effect((): boolean => false))
  );

  // --- Units ---------------------------------------------------------------------------------------------------------

  UNITS.forEach(([UnitType, attack, defence, moves, cost, Needed]): void => {
    rules.register(
      ...unitYield(UnitType, attack, defence, moves),
      ...buildCost(UnitType as any, cost, `${ID}:city/build-cost`),
      ...(Needed === null ? [] : [needsAdvance(UnitType, Needed)])
    );

    buildItems.register(UnitType as any);
  });

  rules.register(
    ...unitTraits(`${ID}:unit/trait`, Halberdier, Fortifies),
    ...unitTraits(`${ID}:unit/trait`, Crossbowman, Fortifies),
    ...unitTraits(`${ID}:unit/trait`, Lancer, Fortifies),
    ...unitTraits(`${ID}:unit/trait`, TowerShip, new Carries(Land)),
    ...unitTraits(
      `${ID}:unit/trait`,
      Migrants as unknown as typeof Unit,
      Terraforms,
      FoundsCities
    ),
    new UnitYield(
      `${ID}:unit/yield/capacity/TowerShip`,
      new Criterion(
        (unit: Unit, unitYield: unknown): boolean =>
          unitYield instanceof Capacity
      ),
      new Criterion((unit: Unit): boolean => unit instanceof TowerShip),
      new Effect((unit: Unit, unitYield: Capacity): void =>
        unitYield.set(TOWER_SHIP_CAPACITY)
      )
    ),
    // Civilization feeds Settlers by class, so Migrants would eat nothing without a rule of their own: one food each.
    new Cost(
      `${ID}:city/cost/unit-support-food/Migrants`,
      new Criterion((city: City): boolean =>
        game.units
          .getByCity(city)
          .some((unit: Unit): boolean => unit instanceof Migrants)
      ),
      new Effect((city: City): any =>
        foodSupport(
          game.units.getByCity(city),
          (unit: Unit): boolean => unit instanceof Migrants,
          1
        )
      )
    )
  );

  // Whether a computer player has a city site for Migrants from `city` to go to: the sites its survey found this
  //  turn that no unit has claimed (a claimed one is taken off the board) and that are its to take, less its Migrants
  //  with no site yet and those its other cities are building. Migrants with nowhere to go join a city, which gives
  //  back the citizen and loses the shields, or stay as workers, eating.
  const hasSiteFor = (city: City): boolean => {
    const player = city.player(),
      memory = memoryRegistry.memoryFor(player),
      own = game.cities.getByPlayer(player),
      nearest = (cities: City[], tile: Tile): number =>
        Math.min(
          ...cities.map((other: City): number =>
            other.tile().distanceFrom(tile)
          )
        ),
      others = game.cities
        .entries()
        .filter((other: City): boolean => other.player() !== player),
      // Its to take: nearer to a city of its own than to anyone else's. Everyone sees the same land, and Migrants
      //  sent after a site a neighbour is nearer to arrive second.
      sites = memory.targets.goodSitesForCities.filter(
        (tile: Tile): boolean => nearest(own, tile) < nearest(others, tile)
      ).length,
      waiting = game.units
        .getByPlayer(player)
        .filter(
          (unit: Unit): boolean =>
            unit instanceof Migrants && !memory.unitTargetData.has(unit)
        ).length,
      building = own.filter(
        (other: City): boolean =>
          other !== city &&
          game.cityBuilds.getByCity(other).building()?.item() ===
            (Migrants as any)
      ).length;

    return sites > waiting + building;
  };

  rules.register(
    // A computer player's city can build Migrants only while there is a site for them, and one that is building them
    //  when the last site goes stops: they take many turns to build, and the land fills up meanwhile. A person
    //  builds them whenever they like.
    new Build(
      `${ID}:city/build/migrants-need-a-site`,
      new Criterion(
        (city: unknown, BuildItem: unknown): boolean => BuildItem === Migrants
      ),
      new Effect(
        (city: City): Criterion =>
          new Criterion(
            (): boolean =>
              isHuman(city.player(), game.clients) || hasSiteFor(city)
          )
      )
    )
  );

  rules.register(
    // Nothing looks again at what a city is building, so as each computer player's turn starts its cities that are
    //  building Migrants are asked whether they still can.
    new PlayerTurnStart(
      `${ID}:player/turn-start/migrants-still-wanted`,
      new Criterion(
        (player: Player): boolean => !isHuman(player, game.clients)
      ),
      new Effect((player: Player): void =>
        game.cities.getByPlayer(player).forEach((city: City): void => {
          const cityBuild = game.cityBuilds.getByCity(city);

          if (cityBuild?.building()?.item() === (Migrants as any)) {
            cityBuild.revalidate();
          }
        })
      )
    )
  );

  // What makes a computer player build Migrants: a strategy of its own, ahead of its own choice of production.
  //  A `BuildPriority` rule does nothing for a unit (civ-clone/web-renderer#2365).
  class FoundWithMigrants extends Strategy {
    handles(action: PlayerAction): boolean {
      return action.value() instanceof CityBuild;
    }

    attempt(action: PlayerAction): boolean {
      const cityBuild = action.value() as CityBuild,
        city = cityBuild.city();

      if (
        game.cityGrowth.getByCity(city).size() < 2 ||
        !cityBuild
          .available()
          .some((item: any): boolean => item.item() === Migrants)
      ) {
        return false;
      }

      cityBuild.build(Migrants as any);

      return true;
    }
  }

  rules.register(
    new StrategyPriority(
      `${ID}:strategy/priority/found-with-migrants`,
      new Criterion(
        (action: PlayerAction, strategy: Strategy): boolean =>
          strategy instanceof FoundWithMigrants
      ),
      new Effect((): Priority => new Priority(0))
    )
  );
  game.strategies.register(new FoundWithMigrants(rules));

  rules.register(
    // A person's new city starts on Halberdiers, if it can build them and nothing has chosen for it: Civilization's
    //  own rule looks for its own three defenders and finds none.
    new Created(
      `${ID}:city/created/first-build-defender`,
      new Low(),
      new Criterion((city: City): boolean =>
        isHuman(city.player(), game.clients)
      ),
      new Effect((city: City): void => {
        const cityBuild = game.cityBuilds.getByCity(city);

        if (
          !cityBuild ||
          cityBuild.building() !== null ||
          !cityBuild
            .available()
            .some((item: any): boolean => item.item() === Halberdier)
        ) {
          return;
        }

        cityBuild.build(Halberdier as any);
      })
    )
  );

  // --- The land --------------------------------------------------------------------------------------------------------

  // A road can be built on a River with nothing more known: Civilization asks for Bridge Building, which is gone, and
  //  both great rivers run across the middle of the map. Its entry is replaced, and the rule made from it with it.
  game.requirements.replace(
    CIV1_ROAD_ON_RIVER,
    new Requirement({
      id: ROAD_ON_RIVER,
      subject: Road,
      relation: 'requires',
      targets: [],
      range: 'tile',
      where: [River],
    })
  );

  // A city grows past size 10 with no Aqueduct, which can't be built. Civilization's rule that holds a city back
  //  has no id, so it is found by what it says it does, and taken out of this game alone: the table it reads
  //  (`growthLimits`) is one for every game in the process, and is left as it is.
  const sizeCaps = game.rules
    .entries()
    .filter((rule): boolean =>
      rule
        .descriptions()
        .some(({ type }): boolean => type === SIZE_LIMIT_DESCRIPTION)
    );

  if (sizeCaps.length === 0) {
    throw new Error(
      'three-kingdoms: Civilization’s rule that caps a city’s size wasn’t found.'
    );
  }

  game.rules.unregister(...sizeCaps);

  // --- Buildings -----------------------------------------------------------------------------------------------------

  IMPROVEMENTS.forEach(
    ([Improvement, cost, upkeep, , Needed, wanted]): void => {
      rules.register(
        ...buildCost(Improvement as any, cost, `${ID}:city/build-cost`),
        needsAdvance(Improvement, Needed),
        new Cost(
          `${ID}:city/cost/maintenance/${Improvement.name}`,
          new Criterion(
            (city: City): boolean => has(city, Improvement) !== undefined
          ),
          // Computer players pay no upkeep for buildings in Civilization, and none for these.
          new Criterion((city: City): boolean =>
            paysUpkeep(city.player(), rules)
          ),
          new Effect(
            (city: City): any =>
              new CityImprovementMaintenanceGold(upkeep, has(city, Improvement))
          )
        ),
        // Without one of these no computer player ever builds it. One that keeps people content is wanted more the
        //  more of a city's people are unhappy.
        new BuildPriority(
          `${ID}:city/build-priority/${Improvement.name}`,
          new Criterion(
            (cityBuild: unknown, BuildItem: unknown): boolean =>
              BuildItem === Improvement
          ),
          new Effect(
            (
              cityBuild: CityBuild,
              BuildItem: unknown,
              yields: unknown[]
            ): number => {
              const count = unhappy(yields);

              return count > 0 ? wanted + count * 2 : wanted / 2;
            }
          )
        )
      );

      buildItems.register(Improvement as any);
    }
  );

  // One rule for both, so that together they never make more citizens content than are unhappy. Civilization's own
  //  table of such buildings can't be added to, so this runs after it.
  rules.register(
    new Cost(
      `${ID}:city/cost/content`,
      new Low(),
      new Criterion((city: City): boolean =>
        IMPROVEMENTS.some(
          ([Improvement]) => has(city, Improvement) !== undefined
        )
      ),
      new Criterion(
        (city: City, yields: unknown[]): boolean => unhappy(yields) > 0
      ),
      new Effect((city: City, yields: unknown[]): any => {
        const standing = IMPROVEMENTS.filter(
          ([Improvement]) => has(city, Improvement) !== undefined
        );

        return new CityImprovementContent(
          Math.min(
            standing.reduce((sum, [, , , content]) => sum + content, 0),
            unhappy(yields)
          ),
          has(city, standing[standing.length - 1]![0])!
        );
      })
    )
  );

  // --- Civilization's own, off the list --------------------------------------------------------------------------------

  // Its units, its Wonders, its spaceship and every building but those kept. They need advances that are gone, or
  //  belong to another age.
  const gone = (buildItems.entries() as unknown[]).filter(
    (Item) =>
      (civ1Units as unknown[]).includes(Item) ||
      ((civ1Improvements as unknown[]).includes(Item) &&
        !(CIV1_IMPROVEMENTS_KEPT as unknown[]).includes(Item)) ||
      Object.prototype.isPrototypeOf.call(Wonder, Item as object) ||
      Object.prototype.isPrototypeOf.call(Part, Item as object)
  );

  removeContent(game, buildItems, gone as any[]);

  // What Civilization says each thing needs and leads to, less every entry about something that is gone: the page
  //  reads these for the Civilopedia and for choosing research, and would say Currency leads to Trade. The rule made
  //  from an entry goes with it, and each was a rule about something nobody can have: a road on a River is given its
  //  own way above.
  gone.forEach((Item) => cut.add(Item));

  // The governments nothing here leads to. Anarchy, Despotism and Monarchy stay, so a revolution has one end.
  const governments = game.availableGovernments
    .entries()
    .filter((Government) => !GOVERNMENTS.includes(Government));

  removeContent(game, game.availableGovernments, governments);

  if (game.availableGovernments.entries().length < GOVERNMENTS.length) {
    throw new Error(
      'three-kingdoms: Anarchy, Despotism and Monarchy aren’t all among Civilization’s governments.'
    );
  }
  governments.forEach((Government) => cut.add(Government));

  const removed = game.requirements
      .entries()
      .filter(
        (entry: Requirement): boolean =>
          cut.has(entry.subject) ||
          entry.targets.some((target: unknown): boolean => cut.has(target))
      )
      .map((entry: Requirement): string => entry.id),
    // The rules made from those entries, by their own ids, asked for while the entries are still there.
    removedRules = removed.flatMap((id: string): string[] => [
      id,
      ...game.requirements
        .rulesFor(id)
        .map((rule): string | null => rule.id())
        .filter((ruleId): ruleId is string => ruleId !== null),
    ]);

  removed.forEach((id: string): void => game.requirements.remove(id));

  dropFromRuleSets(game.ruleSets, removedRules);
};

export default registerContent;
