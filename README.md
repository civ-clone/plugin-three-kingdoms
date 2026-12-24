# plugin-three-kingdoms

A historical scenario for [civ-clone](https://github.com/civ-clone): China as the Han dynasty falls apart, from 190 to
280 (civ-clone/web-renderer#2124). Four powers open the game already standing, on a fixed map, with units, buildings
and a short list of advances of the period in place of Civilization's.

It is my own work, drawn from history: its names, its numbers and, when there is some, its art. It recreates no
existing game.

**This is a first, thin version.** It exists to get a person into the scenario in the browser on a small test map and
find out what breaks. The map, the art and the balance are placeholders, listed [below](#whats-placeholder).

| Package             | What it is                                                                                                                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `three-kingdoms`    | The rule set and everything played: the scenario's description for [`@civ-clone/core-scenario`](https://github.com/civ-clone/core-scenario), its civilizations, units and buildings, and the glue to Civilization |
| `ui-three-kingdoms` | The renderer's part: the names, the Civilopedia's pages, what the units and buildings are drawn as on the 3D map, and the tradition its cities are built in there                                                 |

## The rule set

A scenario isn't ticked in New Game as an add-on is. It is a rule set of its own, which `three-kingdoms` declares in its
`package.json`, and which the renderer finds as it finds any plugin:

```json
"civ-clone": {
  "set": {
    "id": "three-kingdoms",
    "extends": "civ1",
    "plugins": ["@civ-clone/three-kingdoms"],
    "offered": false
  },
  "conflicts": ["@civ-clone/city-states", "@civ-clone/civilizations", "…"]
}
```

- **`extends: "civ1"`** gives it everything the set `civ1` names and its page-side rules (`@civ-clone/ui-rules-civ1`).
  `civ1` and not `civ1-enhanced`, which has the Civilizations add-on ticked by default.
- **`plugins`** names only this package. A set loads what its plugins depend on, which is how
  `@civ-clone/core-scenario` is loaded.
- **`offered: false`** keeps it out of New Game: it is started by its id, from wherever scenarios are listed
  (civ-clone/web-renderer#2353). A save records the id.
- **`conflicts`** names every add-on's package, so that none is offered with it for now. A set has no way to say "no
  add-ons", so the list needs a line for each new add-on until it does.
- It names no `tileset`, so it is drawn with whatever art the player has.

`ui-three-kingdoms` waits for it (`civ-clone.when`) and is part of any game that has it.

## What's in it

**Four powers**, each a civilization of its own that a person may play:

| Power | Leader    | Capital | Second city | Colours (fill, edge) | Also knows        |
| ----- | --------- | ------- | ----------- | -------------------- | ----------------- |
| Wei   | Cao Cao   | Xuchang | Luoyang     | `#2B4C9B`, `#F2F2F2` | Ceremonial Burial |
| Hebei | Yuan Shao | Ye      | Nanpi       | `#E0A800`, `#202020` | Horseback Riding  |
| Shu   | Liu Bei   | Chengdu | Hanzhong    | `#2E8B3D`, `#F2F2F2` | Masonry           |
| Wu    | Sun Quan  | Jianye  | Chaisang    | `#B3261E`, `#F2C200` | Map Making        |

- **The opening.** Each has its capital at size 3 with a Palace, a second city, three Halberdiers, Crossbowmen,
  Migrants to found a third city, 150 gold, and the Alphabet, Bronze Working and one advance more. Everyone has met.
  Wei and Hebei are at war across the Yellow River, and every other pair is at peace.
- **The calendar.** A year a turn from 190. The game ends with the turn in 280, with no winner.
- **History is telescoped.** The four never stood like this in one year: Yuan Shao's power was gone by 207, Liu Bei
  took Chengdu in 214, and Sun Quan made Jianye his capital later still.
- **Colours.** The renderer puts a player in other colours when its fill is nearer than 20 (CIEDE2000) to one already
  playing. These fills are at least 38 apart from each other and 26 from the barbarians' grey, and the tests measure
  them.
- **City names.** Sixteen each, cities the power held, the capital first.

**Advances.** Ten of Civilization's, and Future Technology so that research has somewhere to go: Alphabet, Bronze
Working, Ceremonial Burial, Currency, Horseback Riding, Iron Working, Map Making, Masonry, Mathematics and Pottery.
They are Civilization's own classes under their own names: an advance can't be given another name for one game. With
so few, each costs three times what Civilization asks. With the advances for them gone, the only government is
Despotism.

**Units**, all the scenario's own. None of Civilization's can be built.

| Unit        | Attack | Defence | Moves | Cost | Needs            |                                                 |
| ----------- | ------ | ------- | ----- | ---- | ---------------- | ----------------------------------------------- |
| Migrants    | 0      | 1       | 1     | 40   |                  | Found cities and work the land. One food a turn |
| Halberdiers | 1      | 2       | 1     | 15   | Bronze Working   |                                                 |
| Crossbowmen | 3      | 1       | 1     | 20   | Iron Working     |                                                 |
| Lancers     | 4      | 1       | 2     | 40   | Horseback Riding |                                                 |
| Tower Ship  | 1      | 1       | 3     | 40   | Map Making       | Carries three land units                        |

**Buildings.** Two of its own, and four of Civilization's kept: the Palace, the Granary, City Walls and the
Marketplace. No Wonders and no spaceship.

| Building         | Cost | Upkeep | Needs             |                                    |
| ---------------- | ---- | ------ | ----------------- | ---------------------------------- |
| Beacon Tower     | 30   | 1      | Masonry           | Makes one unhappy citizen content  |
| Ancestral Shrine | 40   | 1      | Ceremonial Burial | Makes two unhappy citizens content |

**Switched off in Civilization**, by rule id (`SWITCHED_OFF` in `three-kingdoms/registerGlue.ts`):

| Rule                                                                                                 | Why                                                                     |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `civ1-player:players/seated/start-handicap`                                                          | It gives poorer starts a second Settlers and advances at random         |
| `civ1-player:player/spawn/settlers`                                                                  | The description lists every unit a seat opens with                      |
| `civ1-goody-hut:world/built/patterned-huts`                                                          | A hut gives Civilization's own units, by a rule with no id: so, no huts |
| `civ1-barbarians:turn/start/sea-landing`, `…turn/start/land-uprising`, `…goody-hut/barbarians/horde` | The barbarians arrive as Civilization's own units                       |

Civilization's civilizations, its other advances and everything else a city could build are taken out with
core-scenario's `keepOnlyContent` and `removeContent`, so a save still knows them.

## How it's laid out

In `packages/three-kingdoms`:

| File                                          | What it holds                                                                                                                    |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `scenario.ts`, `map.ts`                       | The description, as data: the map, the seats, the opening position, the calendar                                                 |
| `Civilizations.ts`, `Leaders.ts`, `roster.ts` | The four powers: their classes, and their colours, city names and leaders' traits                                                |
| `Units.ts`, `CityImprovements.ts`             | The classes of the scenario's own                                                                                                |
| `registerCivilizations.ts`                    | Its civilizations in, Civilization's out                                                                                         |
| `registerContent.ts`                          | The advances kept, the units and buildings with their rules and numbers, and a strategy that has computer players build Migrants |
| `registerGlue.ts`                             | core-scenario's rules, what is switched off, and the opening placed once everyone is seated                                      |
| `register.ts`, `index.ts`                     | All of it, into the default game, as the plugin is loaded                                                                        |

If the opening can't be placed (a seat nobody was given, say), the game is ended before its first turn for the reason
`scenario-refused`, which `ui-three-kingdoms` words. The engine doesn't stop a game that is over: its host does.

## What's placeholder

- **The map.** 40 by 30 square tiles with an edge on every side, made up and only loosely China-shaped: sea to the
  east and south-east, mountains and hills in the west, open plain in the north, and two rivers running west to east.
  Rivers are Civilization's River terrain. Its id is `three-kingdoms-test-map`, and the proper map takes another.
- **Art.** None yet. On the 2D maps a unit is a disc in its player's colours with its initial, and a building is named
  without a picture. On the 3D map each is drawn from built-in parts (`ui-three-kingdoms/looks.ts`), and the cities
  are built in the `eastern` tradition.
- **Balance.** Every number is a first guess. Computer players build Migrants, Halberdiers and both buildings, and
  hardly ever the other units: they know Civilization's units by class, and not these.
- **What a Beacon Tower does.** It should give warning, not contentment.
- **Edges.** Not everything copes with a world that has them yet (civ-clone/web-renderer#2354): a computer player's
  unit beside an edge logs an error and carries on, and the 2D map still scrolls round.
- **Add-ons.** None is offered with it.

## Building and testing

```bash
pnpm install --ignore-scripts
npm run build
npm test
```

- **The compiled `.js`, `.d.ts` and `.js.map` files are committed** beside each `.ts`, as web-renderer installs these
  packages from GitHub. `npm run build` compiles and formats them.
- **`npm test` plays the scenario**, with no renderer: Civilization's whole rule set is installed for the tests, and
  `packages/three-kingdoms/tests/lib/play.ts` loads the set's plugins in the order a host does, seats four computer
  players, plays 45 turns, saves, loads the save in a fresh process and plays on to 280. It also checks the
  description, the map, the colours, the names and the translations.
- **Civilization's packages come from GitHub**, each from its `master`, as they name each other that way: pinning them
  here would install two copies of each.

[docs/what-a-scenario-plugin-needs.md](docs/what-a-scenario-plugin-needs.md) has what I learned writing it.
