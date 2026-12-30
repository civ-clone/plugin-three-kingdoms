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
- **Make a map of a real place from a description, not by typing rows.** A hundred columns can't be typed straight,
  and can't be reviewed. `tools/china.js` holds the coast, the regions, the rivers and the cities as longitudes and
  latitudes, and `tools/make-map.js` makes the rows from it and refuses what a test would otherwise have to catch: a
  river that doesn't reach the sea, a city on water or out of reach of its river. Commit the output, and have a test
  make it again.
- **The page shows what `game.requirements` says**, cut content included. Remove the entries whose subject or
  targets are gone, or Currency "leads to" Trade.
- **A destroyed computer player comes back** (`civ1-game-end:player/defeated/respawn`) and a computer player's city
  can be given a Wonder (`civ1-wonder:turn/start/computer-wonder`). Switch both off.
- **Cut an advance and look for what it allowed.** A road on a River needs Bridge Building, by an entry in the game's
  `requirements`. `game.requirements.replace(id, entry)` changes the entry and the rule made from it together.
- **A person's new city has nothing to build first**: `civ1-unit:city/created/first-build-defender` looks for Militia,
  Musketeers and Riflemen. Give it the scenario's own.
- **A computer player finds city sites only on land it has seen**, and a scenario's powers open with a garrison and no
  explorers. With nothing seen but what its cities and units see, it does expand, slowly: on this map a power's sixth
  city came on turn 11 to 31, and it had eight to eleven cities by turn 40. Show each power its own country as the
  game opens (here the land round its cities and along the roads between them, some 480 to 580 of the map's 8,400)
  and the sixth comes on turn 5 to 15 and it has eleven to fifteen by turn 40, which is what it does with the whole
  map seen.
  The rest of the map stays dark.
- **Draw what is seen round the cities and the roads between them, not in squares.** Every tile within so many of
  a city is a square with dark land between one city's and the next. Measure as the crow flies, take in the roads
  that join the cities, fill any dark land the seen land closes in, and let the edge waver by a number worked out
  from the tile's own coordinates (never `Math.random`: every game, save and test must see the same shape).
- **A calendar can count in half years.** core-scenario takes `yearsPerTurn: 0.5`, `game.year.value(2)` is 200.5,
  and nothing in Civilization's rules minds: they only compare a year with another. The page prints the number.
- **A computer player's turn costs what its units' path searches cost**, and those grow with the land a unit can
  reach and with how far off its enemy is. Twenty cities and four powers on 8,400 tiles are quick until two powers
  far apart go to war late in the game.
- **Lay the roads by a path search, not a straight line.** On real terrain a straight line between two cities
  crosses mountains and sea. The cheapest way over the land, with mountains dear, finds the passes.
- **Nothing looks again at what a city is building.** A `Build` rule that stops allowing something doesn't stop a
  city already building it: `CityBuild#revalidate()` does, and only a finished Wonder calls it.
- **Computer players build what they know.** They build Halberdiers and both buildings (by `BuildPriority`), and
  Migrants by a strategy the scenario gives them: Civilization's own looks for Settlers by class. A new military unit
  needs more than a `Build` rule before they want it (civ-clone/web-renderer#2365).
- **A game that reaches its last year ends for the reason `scenario-ended`** (core-scenario 0.1.1). The scenario's
  UI package words it: `GameOver.scenario-ended.title` and `.body`, and `HallOfFame.reason.scenario-ended`.

## Objectives

A storyline is a chain of [core-objective](https://github.com/civ-clone/core-objective)'s objectives. What I found
putting the four together:

- **Register as the plugin loads; define once the cities are there.** `registerObjectives(game, { gold })` runs
  as the plugin loads. A step that names a city names it by its id (`{ type: 'city-held', city }`), which exists
  only once the city does, differs from one new game to the next and is the same after a save and a load. So
  `defineObjectives` runs in a `Seated` rule that comes after the one placing the opening (give it `Low`), just
  before `assignObjectives`, and again when a save has been loaded: a save holds each player's records and none of
  the definitions. The engine's `game:loaded` event is the place, which web-renderer emits after hydrating and
  before any turn.
- **Find the seat with core-scenario's `seatOf(scenario, player)`**, and ask whether a person plays it
  (`isHuman(player, game.clients)` from civ1-difficulty: a host registers the client before the player). A computer
  player's objectives complete like anyone's and it does nothing about them, so one that completes by itself is
  gold the other computer players don't get.
- **Name a city by its id, found by its tile.** `cityIdAt(game, at)` gives the id of the first city ever founded
  on a tile, which is the one the scenario placed. Read `at` from the seat's own `cities` and nothing is typed
  twice. A name can be changed by whoever holds the city, and a tile can have another city founded on it once the
  first is destroyed: neither is the city.
- **A city can go for good.** Civilization takes a citizen from a captured city and destroys one that has only
  one, and a destroyed city stays in `game.cities`, marked (`City#destroyed()`). A step that waits for a city to be
  held then never completes. Count a destroyed city as taken (`orDestroyed: true`), check again when a city is destroyed, and open
  with cities large enough to change hands.
- **Test on the real rules as well.** A bare `Game` has none of that: no citizen is lost, nothing is destroyed and
  nobody is defeated. The play harness takes a script of captures (`THREE_KINGDOMS_SCRIPT`) that it makes with
  `City#capture` and `City#destroy` at set turns in a real game, and a person's seat (`THREE_KINGDOMS_PERSON`).
- **Check when the thing happens.** Objectives are otherwise checked at the start of a player's turn, so a city
  taken this turn would complete its step next turn. `evaluateObjectives(player)` in a `Created`, `Captured`,
  `Transferred` and `Destroyed` rule of core-city's does it at once. By the time `Captured` is processed the city is the captor's.
- **Keep no game in a rule.** `assignObjectives` and `evaluateObjectives` find the game a player is in themselves.
  A rule that kept the game the plugin loaded into would read the wrong one where two games share their rules
  (core-save-game's `gameForLoad`). For that case too, register your rules only if their ids aren't there already.
- **Ids are what the page words a step by**, and what a save names it by, so they can't change afterwards. Keep
  them to lower-case words joined by hyphens if they are to be translation keys: i18next splits a key at each dot.
- **A step that needs only time is done whatever the player does.** "Still hold these cities in 202" is `all-of`
  the cities and a `year-reached`: it waits for the year, and for the cities if one was lost.
- **Size the rewards against what a power makes.** Measure it in a played game: gold in hand each turn, and what
  the cities make in taxes, each power by itself. Here Wei made 10 gold a turn at the opening and 45 to 58 by the
  end, and its rewards are 50 to 150; Shu and Wu made half as much, and theirs are 40 to 100.
- **Check that a step can be done where the power is.** Wu is asked for ships, and of its cities on water only one
  is on the sea: the other two are on lakes, which a ship can't leave. The step's text says which.
- **Say what became of the city, not who did it,** where a destroyed city counts as taken (`orDestroyed`): anyone may
  have destroyed it. "Ye has fallen" is true either way; "you have taken Ye" isn't.
- **Test it in the test's own process.** A bare `Game` with a rule that registers each new city, the scenario's own
  rules (core-scenario's `scenarioRules`) and the storyline is enough: seat the players, make the opening cities, `city.capture(player)`, and read
  `playerObjectivesOf(player, game)`. Two such games side by side show that neither reads the other, and `save`
  and `hydrate` into a third show the chain picking up where it was.

## Landmarks

The map's rivers, ranges, plains and seas are named with
[core-landmark](https://github.com/civ-clone/core-landmark): each is an id, a kind and its tiles. What I found adding
them:

- **Make them with the map, from the same description.** The generator already knows where each river runs and
  which region painted each tile, so it writes the landmarks' tiles as it writes the map
  (`packages/three-kingdoms/landmarkData.ts`), and a test makes both again and compares. No tile is typed.
- **Read them from the finished map, not from the description.** A region is painted over by the next, a lake and a
  river replace what was there, and a city's tile is cleared. Note which region painted each tile last, and keep of
  it only what suits the kind: Hills and Mountains for a range, everything but water for a plain.
- **A description's own names aren't landmark names.** "The Daba mountains, and on to the Gorges and the Wuling" is
  one line to the generator and three ranges to a reader. Say what each landmark is made of in a list of its own,
  with an area to keep it to where one region is more than one thing.
- **A sea needs drawing.** The map knew land and water, and not which water: each sea is an area, and its tiles are
  the open sea inside it. Have the generator refuse a tile in two, and look at where they meet: an edge drawn a
  little off leaves a bay with no name.
- **A river is what was drawn, so draw it whole.** Where River tiles made a block of four, the generator made one
  of them land again whenever every river still reached the sea some way, and that way was sometimes another
  river's source: the first map had the Yellow River cut east of Luoyang and the Han a tile short of the Yangtze,
  and nothing noticed until each river had a name. Hold each river to its own course (one run of its own tiles,
  ending at the sea, a lake or a tile of the river it joins), and where two rivers come together side by side,
  move one onto the other's tile rather than cut either. Then walk each river from its source to its mouth and keep
  only the tiles on the way, so that its tiles are in the order it runs and none is left off to one side.
- **Keep the tiles as text.** Forty-five landmarks are some 4,400 tiles, which a formatter writes one to a line. A
  string of `x,y` pairs is a few lines a landmark, and a line of code to read.
- **Define them after the opening is placed, and again on `game:loaded`**, as the storyline is: core-landmark saves
  nothing. A power's data then has the landmarks of the country it opens having seen, and core-landmark's
  `LandmarkDiscovered` is processed only for what it comes upon afterwards. Defined before the opening, every power
  would "discover" a dozen at once.
- **Give the size of the map** to `defineLandmarks`, so that a tile outside it is refused as the plugin's tests run
  and not left unseen for ever.
- **Names are the page's**, by id: `Landmarks.<id>.name`. Write each so that it reads after "the" ("Yellow River",
  "Qinling Mountains"), and have a test hold the ids and the names to each other.
- **Use the names a reader knows, and say which are later than the period.** The Yellow River was "the River" to
  the people in the scenario.
- **What the harness prints grew past 64 KB**, and a process that exits straight after writing to a pipe loses the
  rest on macOS. Write it with `writeSync`, a piece at a time, and then exit.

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

A game of 81 turns on a map of 40 by 30 took a few seconds this way, and one of 161 turns on 100 by 84, with twenty
opening cities, takes a minute or two.

## The page

- **Translations**: `PluginSet.<id>` names the rule set, in the `default` namespace beside
  `GameOver.<reason>.title` and `.body`. An objective's words are there too, by its id: `Objectives.<id>.title`,
  `.story` and `.completed`, and a landmark's name, `Landmarks.<id>.name`.
- **Art.** A plugin gives a unit or a building a picture of its own on the 2D maps by registering `pluginArt`
  (`@civ-clone/ui-assets/lib/pluginArt`): the packs it is for, and each sprite's name (`units/` or
  `city-improvements/` and the class in lower case) with its picture. To borrow one instead, "draw this unit as
  that one", it registers `spriteAliases` from the same place: its sprite's name with Civilization's to draw in its
  place. Where a pack has neither, a unit is a disc in its player's colours with its initial. The 3D map takes a
  model from the model set where it has one, and otherwise a look built from
  its own parts (`unitLooks`) or from a built-in landmark (`landmarkLooks`).

## Small things

- A file name that differs from another only in case (`Civilizations.ts`, `civilizations.ts`) is one file on macOS.
