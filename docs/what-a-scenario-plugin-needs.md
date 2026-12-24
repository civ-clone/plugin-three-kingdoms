# What a scenario plugin needs

What I learned writing this one that I hadn't found written down. core-scenario's
[writing-a-scenario.md](https://github.com/civ-clone/core-scenario/blob/master/docs/writing-a-scenario.md) has the
rest, and this assumes it.

## The rule set

- **What `extends` gives a set**: the plugins the other set names, its page-side `rules` package, and its core and
  default add-ons (`addOns`, `defaultAddOns`). Nothing else: `tileset`, `hidden`, `offered` and `original` are each
  set's own. A set built on one that names a `tileset` must name one itself.
- **Extend `civ1`, not `civ1-enhanced`**, for a scenario on Civilization's rules: `civ1-enhanced` has the Civilizations
  add-on ticked by default, and its rule sets change rules a scenario switches off by id.
- **A set can't say "no add-ons".** Every add-on is offered for every set it doesn't conflict with. Until there is a
  switch, the only way is `civ-clone.conflicts` in the set's own package, naming each add-on's package. A name that
  isn't installed does no harm there, and a new add-on is offered until it is added.
- **The package that declares a set is a plugin**, with a `main`, and can't be the UI package.
- **Use peer dependencies**, core-scenario included, as the other plugins do, so the host has one copy of each. The
  host then lists `@civ-clone/core-scenario` among its own dependencies: its build reads every package a set reaches
  from its root `node_modules/@civ-clone`.

## Civilization's rules

- **`civ1-goody-hut:world/built/random-huts` isn't registered in `civ1`.** It is civ1-enhanced's. `disableById` throws
  for an id that isn't registered, so only `…/patterned-huts` is switched off here. With no huts placed, nothing a hut
  gives is reached, and its rule with no id (civ-clone/web-renderer#2356) needn't be touched.
- **Research is priced for a game that starts in 4000 BC.** From AD Civilization doubles the rate and adds to it
  when the leader is ahead of schedule, by turns played. A scenario that opens in AD pays both from its first turn, so
  replace `civ1-science:research/rate-multiplier/doubled-from-ad` and `civ1-science:research/catch-up/from-ad` with
  its own, rather than multiplying the cost.
- **Cut a building and look for what it averted.** Plague and fire are averted by an Aqueduct, a volcano by a Temple
  and pirates by Barracks, and the unrest disaster tells the player the citizens demand a Temple. Each has an id in
  `civ1-city-disaster/RuleIds`. Without an Aqueduct a city also stops at size 10: that cap is a table,
  `civ1-city-improvement/lib/growthLimit`'s `growthLimits`, and not a rule with an id.
- **Trade comes from rivers, sea and roads, and research from trade.** A capital on open plain makes one trade and
  no research, whatever an advance costs. Put the opening cities beside River or Ocean, and lay roads on their Grassland and Plains with the description's
  `tileImprovements` (core-scenario 0.1.1).
- **The page shows what `game.requirements` says**, cut content included. Remove the entries whose subject or
  targets are gone, or Currency "leads to" Trade.
- **A destroyed computer player comes back** (`civ1-game-end:player/defeated/respawn`) and a computer player's city
  can be given a Wonder (`civ1-wonder:turn/start/computer-wonder`). Switch both off.
- **Cut an advance and look for what it allowed.** A road on a River needs Bridge Building, by an entry in the game's
  `requirements`. `game.requirements.replace(id, entry)` changes the entry and the rule made from it together.
- **A person's new city has nothing to build first**: `civ1-unit:city/created/first-build-defender` looks for Militia,
  Musketeers and Riflemen. Give it the scenario's own.
- **A computer player finds city sites only on land it has seen**, and a scenario's powers open with a garrison and no
  explorers. Until everyone had seen the map, their Migrants wandered for twenty turns. Here the opening shows
  everyone the whole map.
- **Nothing looks again at what a city is building.** A `Build` rule that stops allowing something doesn't stop a
  city already building it: `CityBuild#revalidate()` does, and only a finished Wonder calls it.
- **Computer players build what they know.** They build Halberdiers and both buildings (by `BuildPriority`), and
  Migrants by a strategy the scenario gives them: Civilization's own looks for Settlers by class. A new military unit
  needs more than a `Build` rule before they want it (civ-clone/web-renderer#2365).
- **A game that reaches its last year ends for the reason `scenario-ended`** (core-scenario 0.1.1). The scenario's
  UI package words it: `GameOver.scenario-ended.title` and `.body`, and `HallOfFame.reason.scenario-ended`.

## Testing without the renderer

A scenario can be played in its own repository, which is worth having before it is ever installed in web-renderer.
`packages/three-kingdoms/tests/lib/play.ts` is the whole of it:

1. **Install the rule set.** Every plugin the set `civ1` names goes in `devDependencies`: the `civ1-*` and `simple-*`
   packages from GitHub, the rest from npm.
2. **Pin the GitHub ones to a commit, and override them to it.** They name each other with no commit, so a package
   pinned in `package.json` and the tip its neighbours ask for are both installed, and a class from one isn't a class
   from the other. pnpm 11 reads `overrides` from `pnpm-workspace.yaml` and not from `package.json`, so
   `tools/write-workspace.js` writes the pins there.
3. **Find the set's plugins as the host does**: those named, and every `@civ-clone` package any of them depends on
   that has an entry point, less the host's `excludes` (an asset extractor is reached through a dependency, and wants
   a native module). Import them in the order of their names without the scope.
4. **Start the engine as a host does**: on `engine:start`, register the plugins' manifest, call core-save-game's
   `registerClasses`, set a difficulty, and for each seat make a `Player` with its civilization and leader and register
   its client before the player. Then `engine.start()` and `plugins:load:end`.
5. **A save names classes no registry holds**: diplomacy's records, treaties and proposals, and the barbarians.
   web-renderer registers them itself, and so must any other host, before saving or loading.
6. **Load in a fresh process**: the plugins, the same classes, `hydrate`, a client for each player, then the turn
   handed back to whoever was taking it.

A whole game of 81 turns takes a few seconds this way.

## The page

- **Translations**: `PluginSet.<id>` names the rule set, in the `default` namespace beside
  `GameOver.<reason>.title` and `.body`.
- **Art.** A plugin says "draw this unit as that one" on the 2D maps by registering `spriteAliases`
  (`@civ-clone/ui-assets/lib/pluginArt`): its sprite's name, the class in lower case, with Civilization's to draw
  in its place. Where a pack has none of them, a unit is a disc in its player's colours with its initial. The 3D
  map takes a look built from
  its own parts (`unitLooks`) or from a built-in landmark (`landmarkLooks`).

## Small things

- A file name that differs from another only in case (`Civilizations.ts`, `civilizations.ts`) is one file on macOS.
