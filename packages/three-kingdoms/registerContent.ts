import {
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  Currency,
  FutureTechnology,
  HorsebackRiding,
  IronWorking,
  MapMaking,
  Masonry,
  Mathematics,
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
import { keepOnlyContent, removeContent } from '@civ-clone/core-scenario';
import Advance from '@civ-clone/core-science/Advance';
import Build from '@civ-clone/core-city-build/Rules/Build';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import { COST_RULE } from '@civ-clone/civ1-science/RuleIds';
import { Capacity } from '@civ-clone/core-unit-transport/Yields';
import Carries from '@civ-clone/base-unit-trait-carries/Carries';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { CityImprovementMaintenanceGold } from '@civ-clone/civ1-city-improvement/Yields';
import Cost from '@civ-clone/core-city/Rules/Cost';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Fortifies from '@civ-clone/base-unit-trait-fortifies/Fortifies';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import Game from '@civ-clone/core-game/Game';
import Land from '@civ-clone/base-unit-type-land/Land';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Part from '@civ-clone/core-spaceship/Part';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-rule/Priority';
import ResearchCost from '@civ-clone/core-science/Rules/Cost';
import Strategy from '@civ-clone/core-strategy/Strategy';
import StrategyPriority from '@civ-clone/core-strategy/Rules/Priority';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { buildCost } from '@civ-clone/core-city-build/Rules/BuildCost';
import civ1Improvements from '@civ-clone/civ1-city-improvement/buildOrder';
import civ1Units from '@civ-clone/civ1-unit/buildOrder';
import { foodSupport } from '@civ-clone/base-government-unit-support/lib/unitSupport';
import paysUpkeep from '@civ-clone/civ1-city-improvement/lib/paysUpkeep';
import { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';

/** Begins the id of every rule here, as it does the rules core-scenario makes for the scenario. */
const ID = 'three-kingdoms';

/**
 * The advances left to research: ten of Civilization's that matter in the period, and Future Technology, so that
 *  research has somewhere to go once they are known. The rest are taken out. Civilization's classes are kept as they
 *  are: an advance can't be given another name for one game.
 */
export const ADVANCES: (typeof Advance)[] = [
  Alphabet,
  BronzeWorking,
  CeremonialBurial,
  Currency,
  HorsebackRiding,
  IronWorking,
  MapMaking,
  Masonry,
  Mathematics,
  Pottery,
  FutureTechnology,
];

/** With so few advances, each costs this many times what Civilization asks. */
export const RESEARCH_COST_MULTIPLIER = 3;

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
 * Civilization's content replaced by the scenario's: the advances cut to `ADVANCES` and made dearer, the scenario's
 *  units and buildings with their rules, a strategy that has computer players build Migrants, and everything of
 *  Civilization's but `CIV1_IMPROVEMENTS_KEPT` taken off what a city can build. What is taken out stays known to a
 *  save (core-scenario's `keepOnlyContent` and `removeContent`).
 *
 * It needs Civilization's rules loaded first: it replaces one of them and reads what they registered.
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

  keepOnlyContent(game, game.advances, ADVANCES);

  const civ1Cost = rules.getById(COST_RULE) as ResearchCost | null;

  if (civ1Cost === null) {
    throw new Error(
      `Three Kingdoms needs Civilization's rules loaded first: no rule is registered as ${COST_RULE}.`
    );
  }

  rules.replace(
    COST_RULE,
    new ResearchCost(
      COST_RULE,
      new Effect(
        (...args: Parameters<ResearchCost['process']>): number =>
          RESEARCH_COST_MULTIPLIER * (civ1Cost.process(...args) as number)
      )
    )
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

  // What makes a computer player build Migrants: a strategy of its own, ahead of its own choice of production.
  //  A `BuildPriority` rule does nothing for a unit (civ-clone/web-renderer#2365).
  class FoundWithMigrants extends Strategy {
    handles(action: PlayerAction): boolean {
      return action.value() instanceof CityBuild;
    }

    attempt(action: PlayerAction): boolean {
      const cityBuild = action.value() as CityBuild,
        city = cityBuild.city(),
        player = city.player(),
        cities = game.cities.getByPlayer(player),
        have =
          game.units
            .getByPlayer(player)
            .filter((unit: Unit): boolean => unit instanceof Migrants).length +
          cities.filter(
            (other: City): boolean =>
              game.cityBuilds.getByCity(other).building()?.item() ===
              (Migrants as any)
          ).length;

      if (
        game.cityGrowth.getByCity(city).size() < 2 ||
        have >= 2 + Math.floor(cities.length / 2) ||
        game.units
          .getByCity(city)
          .some((unit: Unit): boolean => unit instanceof Migrants) ||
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
  removeContent(
    game,
    buildItems,
    (buildItems.entries() as unknown[]).filter(
      (Item) =>
        (civ1Units as unknown[]).includes(Item) ||
        ((civ1Improvements as unknown[]).includes(Item) &&
          !(CIV1_IMPROVEMENTS_KEPT as unknown[]).includes(Item)) ||
        Object.prototype.isPrototypeOf.call(Wonder, Item as object) ||
        Object.prototype.isPrototypeOf.call(Part, Item as object)
    ) as any[]
  );
};

export default registerContent;
