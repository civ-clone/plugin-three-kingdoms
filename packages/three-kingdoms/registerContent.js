"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerContent = exports.IMPROVEMENTS = exports.TOWER_SHIP_CAPACITY = exports.UNITS = exports.CIV1_IMPROVEMENTS_KEPT = exports.ROAD_ON_RIVER = exports.CIV1_ROAD_ON_RIVER = exports.RESEARCH_RATE_MULTIPLIER = exports.GOVERNMENTS = exports.SIZE_LIMIT_DESCRIPTION = exports.dropFromRuleSets = exports.ADVANCES = void 0;
const Advances_1 = require("@civ-clone/civ1-science/Advances");
const CityImprovements_1 = require("./CityImprovements");
const Yields_1 = require("@civ-clone/civ1-city-happiness/Yields");
const CityImprovements_2 = require("@civ-clone/civ1-city-improvement/CityImprovements");
const Units_1 = require("./Units");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
const Governments_1 = require("@civ-clone/civ1-government/Governments");
const core_scenario_1 = require("@civ-clone/core-scenario");
const Build_1 = __importDefault(require("@civ-clone/core-city-build/Rules/Build"));
const BuildPriority_1 = __importDefault(require("@civ-clone/core-city-build/Rules/BuildPriority"));
const RuleIds_1 = require("@civ-clone/civ1-science/RuleIds");
const CatchUp_1 = __importDefault(require("@civ-clone/civ1-science/Rules/Research/CatchUp"));
const Yields_2 = require("@civ-clone/core-unit-transport/Yields");
const Carries_1 = __importDefault(require("@civ-clone/base-unit-trait-carries/Carries"));
const CityBuild_1 = __importDefault(require("@civ-clone/core-city-build/CityBuild"));
const Yields_3 = require("@civ-clone/civ1-city-improvement/Yields");
const Cost_1 = __importDefault(require("@civ-clone/core-city/Rules/Cost"));
const Created_1 = __importDefault(require("@civ-clone/core-city/Rules/Created"));
const Criterion_1 = __importDefault(require("@civ-clone/core-rule/Criterion"));
const Effect_1 = __importDefault(require("@civ-clone/core-rule/Effect"));
const Fortifies_1 = __importDefault(require("@civ-clone/base-unit-trait-fortifies/Fortifies"));
const FoundsCities_1 = __importDefault(require("@civ-clone/base-unit-trait-founds-cities/FoundsCities"));
const Land_1 = __importDefault(require("@civ-clone/base-unit-type-land/Land"));
const Low_1 = __importDefault(require("@civ-clone/core-rule/Priorities/Low"));
const Part_1 = __importDefault(require("@civ-clone/core-spaceship/Part"));
const TurnStart_1 = __importDefault(require("@civ-clone/core-player/Rules/TurnStart"));
const Priority_1 = __importDefault(require("@civ-clone/core-rule/Priority"));
const RateMultiplier_1 = __importDefault(require("@civ-clone/civ1-science/Rules/Research/RateMultiplier"));
const Requirement_1 = require("@civ-clone/core-requirement/Requirement");
const River_1 = __importDefault(require("@civ-clone/base-terrain-river/River"));
const TileImprovements_1 = require("@civ-clone/civ1-world/TileImprovements");
const Strategy_1 = __importDefault(require("@civ-clone/core-strategy/Strategy"));
const Priority_2 = __importDefault(require("@civ-clone/core-strategy/Rules/Priority"));
const Terraforms_1 = __importDefault(require("@civ-clone/base-unit-trait-terraforms/Terraforms"));
const Wonder_1 = __importDefault(require("@civ-clone/core-wonder/Wonder"));
const BuildCost_1 = require("@civ-clone/core-city-build/Rules/BuildCost");
const buildOrder_1 = __importDefault(require("@civ-clone/civ1-city-improvement/buildOrder"));
const buildOrder_2 = __importDefault(require("@civ-clone/civ1-unit/buildOrder"));
const unitSupport_1 = require("@civ-clone/base-government-unit-support/lib/unitSupport");
const isHuman_1 = __importDefault(require("@civ-clone/civ1-difficulty/isHuman"));
const MemoryRegistry_1 = require("@civ-clone/base-strategy-ai/lib/MemoryRegistry");
const paysUpkeep_1 = __importDefault(require("@civ-clone/civ1-city-improvement/lib/paysUpkeep"));
const UnitTraits_1 = require("@civ-clone/core-unit/Rules/UnitTraits");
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
exports.ADVANCES = [
    Advances_1.Alphabet,
    Advances_1.BronzeWorking,
    Advances_1.CeremonialBurial,
    Advances_1.CodeOfLaws,
    Advances_1.Currency,
    Advances_1.HorsebackRiding,
    Advances_1.IronWorking,
    Advances_1.MapMaking,
    Advances_1.Masonry,
    Advances_1.Monarchy,
    Advances_1.Pottery,
    Advances_1.FutureTechnology,
];
/**
 * Takes `ids` out of every rule set that names them. A rule set that names a rule which isn't there is a problem a
 *  host warns of when it loads a save, and Civilization's set of units going obsolete names a rule for every unit.
 *  A set may be declared more than once, and what the registry gives for it then is a sealed sum of them, so each
 *  declaration is changed, and a set left with nothing is taken out.
 */
const dropFromRuleSets = (ruleSets, ids) => ruleSets
    .entries()
    .map((ruleSet) => ruleSet.id())
    .forEach((setId) => {
    const declarations = ruleSets.declarations(setId);
    declarations.forEach((declaration) => ids
        .filter((id) => declaration.has(id))
        .forEach((id) => void declaration.remove(id)));
    if (declarations.length > 0 &&
        declarations.every((declaration) => declaration.members().length === 0)) {
        ruleSets.unregister(...declarations);
    }
});
exports.dropFromRuleSets = dropFromRuleSets;
/** What Civilization's rule that stops a city at size 10 without an Aqueduct describes itself as. */
exports.SIZE_LIMIT_DESCRIPTION = 'size_limit';
/** The governments kept: the two Civilization opens with, and the one to change to. */
exports.GOVERNMENTS = [Governments_1.Anarchy, Governments_1.Despotism, Governments_1.Monarchy];
/**
 * What the rate of research costs is multiplied by. Civilization doubles it from AD and raises it again when the
 *  leader is ahead of schedule: both rules are replaced, as a game that opens in 200 would pay both from its first
 *  turn. An advance costs the advances gained in play, plus one, times the rate, times this.
 */
exports.RESEARCH_RATE_MULTIPLIER = 1.5;
/** Civilization's way to build a road on a River, which needs Bridge Building, and the scenario's, which needs nothing. */
exports.CIV1_ROAD_ON_RIVER = 'civ1-world:tile-improvement/available/bridge/Road', exports.ROAD_ON_RIVER = `${ID}:tile-improvement/available/Road/River`;
/** The buildings of Civilization's that a city can still build: they need only advances that are kept. */
exports.CIV1_IMPROVEMENTS_KEPT = [
    CityImprovements_2.Palace,
    CityImprovements_2.Granary,
    CityImprovements_2.CityWalls,
    CityImprovements_2.Marketplace,
];
/** Each unit of the scenario's own: attack, defence, moves, what it costs and the advance a city needs to build it. */
exports.UNITS = [
    [Units_1.Halberdier, 1, 2, 1, 15, Advances_1.BronzeWorking],
    [Units_1.Crossbowman, 3, 1, 1, 20, Advances_1.IronWorking],
    [Units_1.Lancer, 4, 1, 2, 40, Advances_1.HorsebackRiding],
    [Units_1.TowerShip, 1, 1, 3, 40, Advances_1.MapMaking],
    [Units_1.Migrants, 0, 1, 1, 40, null],
];
/** How many land units a Tower Ship carries. */
exports.TOWER_SHIP_CAPACITY = 3;
/**
 * Each building of the scenario's own: what it costs, the gold it costs a turn, how many unhappy citizens it makes
 *  content, the advance a city needs to build it, and how much a computer player wants it.
 */
exports.IMPROVEMENTS = [
    [CityImprovements_1.BeaconTower, 30, 1, 1, Advances_1.Masonry, 1],
    [CityImprovements_1.AncestralShrine, 40, 1, 2, Advances_1.CeremonialBurial, 2],
];
/**
 * Civilization's content replaced by the scenario's: the advances cut to `ADVANCES` and their cost set, the scenario's
 *  units and buildings with their rules, a strategy that has computer players build Migrants, and everything of
 *  Civilization's but `CIV1_IMPROVEMENTS_KEPT` taken off what a city can build. What is taken out stays known to a
 *  save (core-scenario's `keepOnlyContent` and `removeContent`).
 *
 * It needs Civilization's rules loaded first: it replaces two of them and reads what they registered.
 */
const registerContent = (game) => {
    const rules = game.rules, buildItems = game.availableCityBuildItems, needsAdvance = (Item, Needed) => new Build_1.default(`${ID}:city/build/requires-advance/${Item.name}`, Item, new Criterion_1.default((city, BuildItem) => BuildItem === Item), new Effect_1.default((city) => new Criterion_1.default(() => game.playerResearch.getByPlayer(city.player()).completed(Needed)))), has = (city, Type) => game.cityImprovements
        .getByCity(city)
        .find((improvement) => improvement instanceof Type), unhappy = (yields) => (yields !== null && yields !== void 0 ? yields : [])
        .filter((cityYield) => cityYield instanceof Yields_1.Unhappiness)
        .reduce((sum, cityYield) => sum + cityYield.value(), 0);
    // --- Advances ------------------------------------------------------------------------------------------------------
    // Everything of Civilization's that this takes out of the game, for what else names it (below).
    const cut = new Set(game.advances.entries().filter((Known) => !exports.ADVANCES.includes(Known)));
    (0, core_scenario_1.keepOnlyContent)(game, game.advances, exports.ADVANCES);
    // Named, so that a change of id in Civilization fails here and not in play.
    [RuleIds_1.RATE_MULTIPLIER_RULE, RuleIds_1.CATCH_UP_RULE].forEach((id) => {
        if (rules.getById(id) === null) {
            throw new Error(`Three Kingdoms needs Civilization's rules loaded first: no rule is registered as ${id}.`);
        }
    });
    rules.replace(RuleIds_1.RATE_MULTIPLIER_RULE, new RateMultiplier_1.default(RuleIds_1.RATE_MULTIPLIER_RULE, new Effect_1.default(() => exports.RESEARCH_RATE_MULTIPLIER)));
    rules.replace(RuleIds_1.CATCH_UP_RULE, new CatchUp_1.default(RuleIds_1.CATCH_UP_RULE, new Effect_1.default(() => false)));
    // --- Units ---------------------------------------------------------------------------------------------------------
    exports.UNITS.forEach(([UnitType, attack, defence, moves, cost, Needed]) => {
        rules.register(...(0, Yield_1.unitYield)(UnitType, attack, defence, moves), ...(0, BuildCost_1.buildCost)(UnitType, cost, `${ID}:city/build-cost`), ...(Needed === null ? [] : [needsAdvance(UnitType, Needed)]));
        buildItems.register(UnitType);
    });
    rules.register(...(0, UnitTraits_1.unitTraits)(`${ID}:unit/trait`, Units_1.Halberdier, Fortifies_1.default), ...(0, UnitTraits_1.unitTraits)(`${ID}:unit/trait`, Units_1.Crossbowman, Fortifies_1.default), ...(0, UnitTraits_1.unitTraits)(`${ID}:unit/trait`, Units_1.Lancer, Fortifies_1.default), ...(0, UnitTraits_1.unitTraits)(`${ID}:unit/trait`, Units_1.TowerShip, new Carries_1.default(Land_1.default)), ...(0, UnitTraits_1.unitTraits)(`${ID}:unit/trait`, Units_1.Migrants, Terraforms_1.default, FoundsCities_1.default), new Yield_1.Yield(`${ID}:unit/yield/capacity/TowerShip`, new Criterion_1.default((unit, unitYield) => unitYield instanceof Yields_2.Capacity), new Criterion_1.default((unit) => unit instanceof Units_1.TowerShip), new Effect_1.default((unit, unitYield) => unitYield.set(exports.TOWER_SHIP_CAPACITY))), 
    // Civilization feeds Settlers by class, so Migrants would eat nothing without a rule of their own: one food each.
    new Cost_1.default(`${ID}:city/cost/unit-support-food/Migrants`, new Criterion_1.default((city) => game.units
        .getByCity(city)
        .some((unit) => unit instanceof Units_1.Migrants)), new Effect_1.default((city) => (0, unitSupport_1.foodSupport)(game.units.getByCity(city), (unit) => unit instanceof Units_1.Migrants, 1))));
    // Whether a computer player has a city site for Migrants from `city` to go to: the sites its survey found this
    //  turn that no unit has claimed (a claimed one is taken off the board) and that are its to take, less its Migrants
    //  with no site yet and those its other cities are building. Migrants with nowhere to go join a city, which gives
    //  back the citizen and loses the shields, or stay as workers, eating.
    const hasSiteFor = (city) => {
        const player = city.player(), memory = MemoryRegistry_1.instance.memoryFor(player), own = game.cities.getByPlayer(player), nearest = (cities, tile) => Math.min(...cities.map((other) => other.tile().distanceFrom(tile))), others = game.cities
            .entries()
            .filter((other) => other.player() !== player), 
        // Its to take: nearer to a city of its own than to anyone else's. Everyone sees the same land, and Migrants
        //  sent after a site a neighbour is nearer to arrive second.
        sites = memory.targets.goodSitesForCities.filter((tile) => nearest(own, tile) < nearest(others, tile)).length, waiting = game.units
            .getByPlayer(player)
            .filter((unit) => unit instanceof Units_1.Migrants && !memory.unitTargetData.has(unit)).length, building = own.filter((other) => {
            var _a;
            return other !== city &&
                ((_a = game.cityBuilds.getByCity(other).building()) === null || _a === void 0 ? void 0 : _a.item()) ===
                    Units_1.Migrants;
        }).length;
        return sites > waiting + building;
    };
    rules.register(
    // A computer player's city can build Migrants only while there is a site for them, and one that is building them
    //  when the last site goes stops: they take many turns to build, and the land fills up meanwhile. A person
    //  builds them whenever they like.
    new Build_1.default(`${ID}:city/build/migrants-need-a-site`, new Criterion_1.default((city, BuildItem) => BuildItem === Units_1.Migrants), new Effect_1.default((city) => new Criterion_1.default(() => (0, isHuman_1.default)(city.player(), game.clients) || hasSiteFor(city)))));
    rules.register(
    // Nothing looks again at what a city is building, so as each computer player's turn starts its cities that are
    //  building Migrants are asked whether they still can.
    new TurnStart_1.default(`${ID}:player/turn-start/migrants-still-wanted`, new Criterion_1.default((player) => !(0, isHuman_1.default)(player, game.clients)), new Effect_1.default((player) => game.cities.getByPlayer(player).forEach((city) => {
        var _a;
        const cityBuild = game.cityBuilds.getByCity(city);
        if (((_a = cityBuild === null || cityBuild === void 0 ? void 0 : cityBuild.building()) === null || _a === void 0 ? void 0 : _a.item()) === Units_1.Migrants) {
            cityBuild.revalidate();
        }
    }))));
    // What makes a computer player build Migrants: a strategy of its own, ahead of its own choice of production.
    //  A `BuildPriority` rule does nothing for a unit (civ-clone/web-renderer#2365).
    class FoundWithMigrants extends Strategy_1.default {
        handles(action) {
            return action.value() instanceof CityBuild_1.default;
        }
        attempt(action) {
            const cityBuild = action.value(), city = cityBuild.city();
            if (game.cityGrowth.getByCity(city).size() < 2 ||
                !cityBuild
                    .available()
                    .some((item) => item.item() === Units_1.Migrants)) {
                return false;
            }
            cityBuild.build(Units_1.Migrants);
            return true;
        }
    }
    rules.register(new Priority_2.default(`${ID}:strategy/priority/found-with-migrants`, new Criterion_1.default((action, strategy) => strategy instanceof FoundWithMigrants), new Effect_1.default(() => new Priority_1.default(0))));
    game.strategies.register(new FoundWithMigrants(rules));
    rules.register(
    // A person's new city starts on Halberdiers, if it can build them and nothing has chosen for it: Civilization's
    //  own rule looks for its own three defenders and finds none.
    new Created_1.default(`${ID}:city/created/first-build-defender`, new Low_1.default(), new Criterion_1.default((city) => (0, isHuman_1.default)(city.player(), game.clients)), new Effect_1.default((city) => {
        const cityBuild = game.cityBuilds.getByCity(city);
        if (!cityBuild ||
            cityBuild.building() !== null ||
            !cityBuild
                .available()
                .some((item) => item.item() === Units_1.Halberdier)) {
            return;
        }
        cityBuild.build(Units_1.Halberdier);
    })));
    // --- The land --------------------------------------------------------------------------------------------------------
    // A road can be built on a River with nothing more known: Civilization asks for Bridge Building, which is gone, and
    //  both great rivers run across the middle of the map. Its entry is replaced, and the rule made from it with it.
    game.requirements.replace(exports.CIV1_ROAD_ON_RIVER, new Requirement_1.Requirement({
        id: exports.ROAD_ON_RIVER,
        subject: TileImprovements_1.Road,
        relation: 'requires',
        targets: [],
        range: 'tile',
        where: [River_1.default],
    }));
    // A city grows past size 10 with no Aqueduct, which can't be built. Civilization's rule that holds a city back
    //  has no id, so it is found by what it says it does, and taken out of this game alone: the table it reads
    //  (`growthLimits`) is one for every game in the process, and is left as it is.
    const sizeCaps = game.rules
        .entries()
        .filter((rule) => rule
        .descriptions()
        .some(({ type }) => type === exports.SIZE_LIMIT_DESCRIPTION));
    if (sizeCaps.length === 0) {
        throw new Error('three-kingdoms: Civilization’s rule that caps a city’s size wasn’t found.');
    }
    game.rules.unregister(...sizeCaps);
    // --- Buildings -----------------------------------------------------------------------------------------------------
    exports.IMPROVEMENTS.forEach(([Improvement, cost, upkeep, , Needed, wanted]) => {
        rules.register(...(0, BuildCost_1.buildCost)(Improvement, cost, `${ID}:city/build-cost`), needsAdvance(Improvement, Needed), new Cost_1.default(`${ID}:city/cost/maintenance/${Improvement.name}`, new Criterion_1.default((city) => has(city, Improvement) !== undefined), 
        // Computer players pay no upkeep for buildings in Civilization, and none for these.
        new Criterion_1.default((city) => (0, paysUpkeep_1.default)(city.player(), rules)), new Effect_1.default((city) => new Yields_3.CityImprovementMaintenanceGold(upkeep, has(city, Improvement)))), 
        // Without one of these no computer player ever builds it. One that keeps people content is wanted more the
        //  more of a city's people are unhappy.
        new BuildPriority_1.default(`${ID}:city/build-priority/${Improvement.name}`, new Criterion_1.default((cityBuild, BuildItem) => BuildItem === Improvement), new Effect_1.default((cityBuild, BuildItem, yields) => {
            const count = unhappy(yields);
            return count > 0 ? wanted + count * 2 : wanted / 2;
        })));
        buildItems.register(Improvement);
    });
    // One rule for both, so that together they never make more citizens content than are unhappy. Civilization's own
    //  table of such buildings can't be added to, so this runs after it.
    rules.register(new Cost_1.default(`${ID}:city/cost/content`, new Low_1.default(), new Criterion_1.default((city) => exports.IMPROVEMENTS.some(([Improvement]) => has(city, Improvement) !== undefined)), new Criterion_1.default((city, yields) => unhappy(yields) > 0), new Effect_1.default((city, yields) => {
        const standing = exports.IMPROVEMENTS.filter(([Improvement]) => has(city, Improvement) !== undefined);
        return new Yields_1.CityImprovementContent(Math.min(standing.reduce((sum, [, , , content]) => sum + content, 0), unhappy(yields)), has(city, standing[standing.length - 1][0]));
    })));
    // --- Civilization's own, off the list --------------------------------------------------------------------------------
    // Its units, its Wonders, its spaceship and every building but those kept. They need advances that are gone, or
    //  belong to another age.
    const gone = buildItems.entries().filter((Item) => buildOrder_2.default.includes(Item) ||
        (buildOrder_1.default.includes(Item) &&
            !exports.CIV1_IMPROVEMENTS_KEPT.includes(Item)) ||
        Object.prototype.isPrototypeOf.call(Wonder_1.default, Item) ||
        Object.prototype.isPrototypeOf.call(Part_1.default, Item));
    (0, core_scenario_1.removeContent)(game, buildItems, gone);
    // What Civilization says each thing needs and leads to, less every entry about something that is gone: the page
    //  reads these for the Civilopedia and for choosing research, and would say Currency leads to Trade. The rule made
    //  from an entry goes with it, and each was a rule about something nobody can have: a road on a River is given its
    //  own way above.
    gone.forEach((Item) => cut.add(Item));
    // The governments nothing here leads to. Anarchy, Despotism and Monarchy stay, so a revolution has one end.
    const governments = game.availableGovernments
        .entries()
        .filter((Government) => !exports.GOVERNMENTS.includes(Government));
    (0, core_scenario_1.removeContent)(game, game.availableGovernments, governments);
    if (game.availableGovernments.entries().length < exports.GOVERNMENTS.length) {
        throw new Error('three-kingdoms: Anarchy, Despotism and Monarchy aren’t all among Civilization’s governments.');
    }
    governments.forEach((Government) => cut.add(Government));
    const removed = game.requirements
        .entries()
        .filter((entry) => cut.has(entry.subject) ||
        entry.targets.some((target) => cut.has(target)))
        .map((entry) => entry.id), 
    // The rules made from those entries, by their own ids, asked for while the entries are still there.
    removedRules = removed.flatMap((id) => [
        id,
        ...game.requirements
            .rulesFor(id)
            .map((rule) => rule.id())
            .filter((ruleId) => ruleId !== null),
    ]);
    removed.forEach((id) => game.requirements.remove(id));
    (0, exports.dropFromRuleSets)(game.ruleSets, removedRules);
};
exports.registerContent = registerContent;
exports.default = exports.registerContent;
//# sourceMappingURL=registerContent.js.map