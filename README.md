# plugin-three-kingdoms

A historical scenario for [civ-clone](https://github.com/civ-clone): China as the Han dynasty falls apart, from 200 to
280 (civ-clone/web-renderer#2124). Four powers open the game already standing, each with five cities where they
stood, on a map of the country, with units, buildings and a short list of advances of the period in place of
Civilization's.

It is my own work, drawn from history: its names, its numbers and its art. It recreates no
existing game.

**This is an early version.** The map is the real country, [drawn from geography](#the-map). The balance is a placeholder,
and so are the things listed [below](#whats-placeholder).

| Package              | What it is                                                                                                                                                                                                                                                                                   |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `three-kingdoms`     | What every game of it is made of: the civilizations, units and buildings, the scenario's and each chapter's description for [`@civ-clone/core-scenario`](https://github.com/civ-clone/core-scenario), and the glue to Civilization. Loading it registers nothing. It also lists the campaign |
| `setting-china`      | `@civ-clone/three-kingdoms-china`, the scenario: a rule set of its own, which opens the whole country from 200                                                                                                                                                                               |
| `setting-red-cliffs` | `@civ-clone/three-kingdoms-red-cliffs`, the campaign's chapter for 208: another                                                                                                                                                                                                              |
| `ui-three-kingdoms`  | The renderer's part, for both: the names, the Civilopedia's pages, the units' and buildings' pictures on the 2D maps, what they are drawn as on the 3D map, the stories, and the tradition its cities are built in there                                                                     |

## The campaign

Civilization's rules, played as chapters of the history, each its own rule set that no menu lists but the campaign's
(civ-clone/web-renderer#2545). Nothing carries over from one to the next. One is made so far.

**Red Cliffs, 208** (`packages/three-kingdoms/redCliffs/`) is Liu Bei's: four steps, each once the one before is done.

1. **The people.** Eight groups of Refugees are on the road, and Cao Cao's horsemen are on their heels. Three must reach
   Xiakou, in the ships waiting on the Han.
2. **The envoy.** Zhuge Liang goes to Chaisang, and Sun Quan is won over: an alliance, a war, and four Fire Boats.
3. **The fire.** Ten ships lie moored at Wulin. Six must go before the army crosses, on turn 32. Fire goes downwind
   ([`base-fire-attack`](https://github.com/civ-clone/base-fire-attack)), and the wind is from the south-east for four
   turns in January, in February and in March (`wind.ts`): it is told of four turns before.
4. **The south.** The four commanderies, by the end of September 209.

It is lost with no town left, too few people, or the time gone. A turn is five days. What the computer's armies do is
worked out afresh every turn (`orders.ts`, on [`base-battle`](https://github.com/civ-clone/base-battle)'s orders), so a
save carries on. The map is Jing, 60 by 66 tiles, made by `npm run map` as the country's is. What is bent of history is
said in `scenario.ts`.

`tests/redCliffs.play.test.ts` plays it through: `tests/lib/redCliffsPilot.ts` wins it as a person might, and one who does
nothing loses.

## The rule set

A scenario isn't ticked in New Game as an add-on is. It is a rule set of its own, which `setting-china` declares in its
`package.json`, and which the renderer finds as it finds any plugin:

```json
"civ-clone": {
  "set": {
    "id": "three-kingdoms",
    "extends": "civ1",
    "plugins": ["@civ-clone/three-kingdoms-china"],
    "offered": false,
    "scenario": {
      "seats": [{ "civilization": "Wei", "leader": "CaoCao", "choosable": true }, "…"],
      "topologyId": "square"
    }
  },
  "conflicts": ["@civ-clone/city-states", "@civ-clone/civilizations", "…"]
}
```

- **`extends: "civ1"`** gives it everything the set `civ1` names and its page-side rules (`@civ-clone/ui-rules-civ1`).
  `civ1` and not `civ1-enhanced`, which has the Civilizations add-on ticked by default.
- **`plugins`** names only this package. A set loads what its plugins depend on, which is how
  `@civ-clone/core-scenario` is loaded.
- **`scenario`**, in the same block, is what the host's Scenarios menu reads before the package is loaded: the seats
  in order, each with its civilization's and leader's class names and whether a person may take it, and the map's
  grid. A test keeps it the same as the description in `scenario.ts`.
- **`offered: false`** keeps it out of New Game: it is started by its id, from wherever scenarios are listed
  (civ-clone/web-renderer#2353). A save records the id.
- **`conflicts`** names every add-on's package, so that none is offered with it for now. A set has no way to say "no
  add-ons", so the list needs a line for each new add-on until it does.
- It names no `tileset`, so it is drawn with whatever art the player has.

`ui-three-kingdoms` waits for it (`civ-clone.when`) and is part of any game that has it.

## What's in it

**Four powers**, each a civilization of its own that a person may play:

| Power | Leader    | Capital | Its other cities                      | Colours (fill, edge) | Also knows        |
| ----- | --------- | ------- | ------------------------------------- | -------------------- | ----------------- |
| Wei   | Cao Cao   | Xuchang | Luoyang, Chenliu, Xiapi, Wancheng     | `#2B4C9B`, `#F2F2F2` | Ceremonial Burial |
| Hebei | Yuan Shao | Ye      | Nanpi, Jinyang, Ji, Linzi             | `#E0A800`, `#202020` | Horseback Riding  |
| Shu   | Liu Bei   | Chengdu | Nanzheng, Jiangzhou, Langzhong, Baidi | `#2E8B3D`, `#F2F2F2` | Masonry           |
| Wu    | Sun Quan  | Jianye  | Wuxian, Shanyin, Chaisang, Nanchang   | `#B3261E`, `#F2C200` | Map Making        |

- **The opening.** Each has its capital at size 4 with a Palace, four more cities at size 3, three Halberdiers in
  the capital and one in every other city, Migrants to found a sixth city, 150 gold, and the Alphabet, Bronze Working
  and one advance more. Every city is on the tile its longitude and latitude fall in, or the next where a river
  runs through that one. Every opening city has roads on up to three of the Grassland or Plains tiles beside it
  (Jiangzhou, Baidi and Chaisang have one such tile, Luoyang and Nanzheng two), and each power's cities are joined to
  its capital by road, some 35 tiles of it a power, laid the cheapest way over the land. Everyone has met. Wei and
  Hebei start at war across the Yellow River, and every other pair starts at peace: what they make of it is up to
  them.
- **The map is unseen**, but for each power's own country: the land round its opening cities and along the roads
  that join them, some 480 to 580 tiles of the map's 8,400 (`HOME_SEEN` and `homeRegion` in `scenario.ts`). It is
  one piece with no dark land closed in by it, measured as the crow flies and not in squares, and its edge wavers
  over three tiles by a pattern fixed for each tile, so it is the same in every game. A neighbour's city is seen
  where it stands near enough, as Chenliu and Ye do. `WHOLE_MAP_SEEN`, beside it, shows everyone everything. A
  computer player looks for city sites only on land it has seen: with its own country seen it founds its sixth
  city on turn 5 to 15 and has eleven to fifteen by turn 40, much as it does with the whole map seen, and with
  nothing seen its sixth comes on turn 11 to 31 and it has eight to eleven.
- **The calendar.** Two turns a year from 200, the year Cao Cao and Yuan Shao fought at Guandu and Sun Quan
  succeeded his brother. The game ends with the turn in 280, the year Wu fell, with no winner: 161 turns.
- **The map's rivers, ranges, plains and seas are named**: forty-five [landmarks](#landmarks), which every player
  has, each for the tiles they have seen.
- **Each power has a storyline**, five steps from its own history, each open once the one before is done and each
  worth a little gold: see [The storylines](#the-storylines).
- **History is telescoped.** The powers carry the names of the states their founders' successors proclaimed between
  220 and 229. Cao Cao's cities and Yuan Shao's are what each held in 200: the middle of the plain for one, and the
  four provinces north of the Yellow River for the other, whose power was gone by 207. Sun Quan has what he
  inherited in 200, with his capital at Jianye, where he moved it in 211. Liu Bei has the west as he held it from
  214 to 219: in 200 he was a guest in Yuan Shao's camp, and the west was Liu Zhang's and Zhang Lu's. The lands
  between the four were other warlords' (Liu Biao's on the middle Yangtze, Ma Teng's and Han Sui's in the
  north-west, Gongsun Du's in Liaodong, Shi Xie's in the far south) and stand empty for now.
- **Colours.** The renderer puts a player in other colours when its fill is nearer than 20 (CIEDE2000) to one already
  playing. These fills are at least 38 apart from each other and 26 from the barbarians' grey, and the tests measure
  them.
- **City names.** Sixty or more each, enough for a whole game: cities and county seats of the power's own part of
  the country, the capital first. None is a battlefield, and
  none a commandery where its seat has a name (Nanzheng, not Hanzhong). A name better known from a few years later
  is kept (Xuchang, Jianye).

**Advances.** Eleven of Civilization's, each of which leads to something here, and Future Technology so that research
has somewhere to go:

| Advance           | Needs                           | Leads to                            |
| ----------------- | ------------------------------- | ----------------------------------- |
| Alphabet          |                                 | Map Making, Code of Laws            |
| Bronze Working    |                                 | Halberdiers, Currency, Iron Working |
| Ceremonial Burial |                                 | Ancestral Shrine, Monarchy          |
| Code of Laws      | Alphabet                        | Monarchy                            |
| Currency          | Bronze Working                  | Marketplace                         |
| Horseback Riding  |                                 | Lancers                             |
| Iron Working      | Bronze Working                  | Crossbowmen                         |
| Map Making        | Alphabet                        | Tower Ship                          |
| Masonry           |                                 | City Walls, Beacon Tower            |
| Monarchy          | Ceremonial Burial, Code of Laws | the government                      |
| Pottery           |                                 | Granary                             |

They are Civilization's own classes under their own names: an advance can't be given another name for one game.
Monarchy is the one government to change to from Despotism: Civilization's Republic, Communism and Democracy are
taken out.

An advance costs the advances gained in play, plus one, times the player's rate, times 6
(`RESEARCH_RATE_MULTIPLIER`). Civilization doubles the rate from AD and raises it again when the leader is ahead of
schedule. Both of those rules are replaced, as a game that opens in 200 would pay both from its first turn. The
multiplier is set by the computer players' pace, so that the eleven last most of the 161 turns: in my test games
each made seven to eleven research a turn at turn 20, ten to sixteen at turn 40 and twelve to thirty-seven at turn
80, the first of them knew all eleven between turns 80 and 100, and all four did by the last turn in most games.
Much of what they know they have from each other. I haven't measured a person's pace.

**Units**, all the scenario's own. None of Civilization's can be built.

| Unit        | Attack | Defence | Moves | Cost | Needs            |                                                 |
| ----------- | ------ | ------- | ----- | ---- | ---------------- | ----------------------------------------------- |
| Migrants    | 0      | 1       | 1     | 40   |                  | Found cities and work the land. One food a turn |
| Halberdiers | 1      | 2       | 1     | 15   | Bronze Working   |                                                 |
| Crossbowmen | 3      | 1       | 1     | 20   | Iron Working     |                                                 |
| Lancers     | 4      | 1       | 2     | 40   | Horseback Riding |                                                 |
| Tower Ship  | 1      | 1       | 3     | 40   | Map Making       | Carries three land units                        |

**Buildings.** Two of its own, and four of Civilization's kept: the Palace, the Granary, City Walls and the
Marketplace. No Wonders and no spaceship. With no Aqueduct to build, a city grows past size 10 without one.

| Building         | Cost | Upkeep | Needs             |                                    |
| ---------------- | ---- | ------ | ----------------- | ---------------------------------- |
| Beacon Tower     | 30   | 1      | Masonry           | Makes one unhappy citizen content  |
| Ancestral Shrine | 40   | 1      | Ceremonial Burial | Makes two unhappy citizens content |

**Switched off in Civilization**, by rule id (`SWITCHED_OFF` in `three-kingdoms/registerGlue.ts`):

| Rule                                                                                                 | Why                                                                                |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `civ1-player:players/seated/start-handicap`                                                          | It gives poorer starts a second Settlers and advances at random                    |
| `civ1-player:player/spawn/settlers`                                                                  | The description lists every unit a seat opens with                                 |
| `civ1-goody-hut:world/built/patterned-huts`                                                          | A hut gives Civilization's own units, by a rule with no id: so, no huts            |
| `civ1-barbarians:turn/start/sea-landing`, `…turn/start/land-uprising`, `…goody-hut/barbarians/horde` | The barbarians arrive as Civilization's own units                                  |
| `civ1-city-disaster:city/disaster/plague`, `…/fire`, `…/volcano`, `…/pirates`                        | Each is averted by a building that can't be built: an Aqueduct, a Temple, Barracks |
| `civ1-city-disaster:city/disaster/discontent`                                                        | It tells the player the citizens demand a Temple                                   |
| `civ1-game-end:player/defeated/respawn`                                                              | A destroyed computer player comes back with Civilization's Settlers                |
| `civ1-wonder:turn/start/computer-wonder`                                                             | It gives a computer player's city a Wonder it didn't build                         |

Flood, famine and earthquake stay: City Walls and a Granary still avert the first two.

**Changed in Civilization**, besides:

- **Research** costs as above (`civ1-science:research/rate-multiplier/doubled-from-ad` and
  `civ1-science:research/catch-up/from-ad` are replaced).
- **A road can be built on a River** with nothing more known: the entry
  `civ1-world:tile-improvement/available/bridge/Road`, which asks for Bridge Building, is replaced.
- **What each thing needs and leads to** keeps only the entries about what is still in the game, so the Civilopedia
  and the research chooser don't say Currency leads to Trade.
- **A person's new city starts on Halberdiers**, as Civilization's own rule looks for its own three defenders.
- **Computer players build Migrants** only while a city site is theirs to take, and a city building them stops when
  the last site goes. A person builds them whenever they like.

Civilization's civilizations, its other advances and everything else a city could build are taken out with
core-scenario's `keepOnlyContent` and `removeContent`, so a save still knows them.

## How it's laid out

In `packages/three-kingdoms`:

| File                                          | What it holds                                                                                                                                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scenario.ts`                                 | The description, as data: the seats, the opening position, its roads, the calendar, and what is seen                                                                 |
| `map.ts`                                      | The map, and the tile each opening city is on. Made by `tools/make-map.js`: not edited by hand                                                                       |
| `landmarkData.ts`                             | The tiles of each of the map's landmarks. Made by `tools/make-map.js` with the map: not edited by hand                                                               |
| `landmarks.ts`                                | The landmarks as core-landmark takes them, and the rule and the listener that define them in a new game and a loaded one                                             |
| `Civilizations.ts`, `Leaders.ts`, `roster.ts` | The four powers: their classes, and their colours, city names and leaders' traits                                                                                    |
| `Units.ts`, `CityImprovements.ts`             | The classes of the scenario's own                                                                                                                                    |
| `registerCivilizations.ts`                    | Its civilizations in, Civilization's out                                                                                                                             |
| `registerContent.ts`                          | The advances kept, the units and buildings with their rules and numbers, and a strategy that has computer players build Migrants                                     |
| `registerGlue.ts`                             | core-scenario's rules, what is switched off, and the opening placed once everyone is seated                                                                          |
| `objectives.ts`                               | The four storylines, as data, and the rules that define them from a game's own cities, set each to a person playing its power and check it when a city changes hands |
| `register.ts`, `index.ts`                     | All of it, into the default game, as the plugin is loaded                                                                                                            |

If the opening can't be placed (a seat nobody was given, say), the game is ended before its first turn for the reason
`scenario-refused`, which `ui-three-kingdoms` words. The engine doesn't stop a game that is over: its host does.

## The storylines

Each of the four powers has one. They are built on
[core-objective](https://github.com/civ-clone/core-objective): each step is plain data in `objectives.ts` (an id, a condition the engine reads from the game, what must be done first, and a reward in gold),
and core-objective keeps each player's record of it, checks it, saves it and sends it to the player's client.

### Wei

| Id                                   | Done when Wei…                                                                    | Gold |
| ------------------------------------ | --------------------------------------------------------------------------------- | ---- |
| `three-kingdoms-wei-hold-the-river`  | it is 202 (turn 5) or later, and no other power holds Xuchang, Luoyang or Chenliu | 50   |
| `three-kingdoms-wei-take-ye`         | has taken Ye, Hebei's capital                                                     | 75   |
| `three-kingdoms-wei-take-nanpi`      | has taken Nanpi                                                                   | 75   |
| `three-kingdoms-wei-unite-the-north` | has taken all five cities Hebei opens with: Ye, Nanpi, Jinyang, Ji and Linzi      | 150  |
| `three-kingdoms-wei-march-south`     | has taken any one of the five cities Wu opens with                                | 150  |

Cao Cao held Yuan Shao at Guandu in 200, and Yuan Shao died in 202. Cao Cao took Ye from Yuan
Shang in 204 and Nanpi from Yuan Tan in 205, had the whole north by 207, and marched south in 208, where his fleet
was burned at the Red Cliffs. The last step asks for what he never managed.

### Hebei

| Id                                            | Done when Hebei…                                                                        | Gold |
| --------------------------------------------- | --------------------------------------------------------------------------------------- | ---- |
| `three-kingdoms-hebei-take-chenliu`           | has taken Chenliu                                                                       | 50   |
| `three-kingdoms-hebei-take-xuchang`           | has taken Xuchang, Wei's capital                                                        | 75   |
| `three-kingdoms-hebei-take-luoyang`           | has taken Luoyang                                                                       | 75   |
| `three-kingdoms-hebei-win-the-central-plains` | has taken all five cities Wei opens with: Xuchang, Luoyang, Chenliu, Xiapi and Wancheng | 150  |
| `three-kingdoms-hebei-take-jianye`            | has taken Jianye, Wu's capital                                                          | 150  |

The war Yuan Shao began in 200, as he meant it to go. He lost it at Guandu and died in 202, so what is said once a
step is done tells how it went for him.

### Shu

| Id                                       | Done when Shu…                                                  | Gold |
| ---------------------------------------- | --------------------------------------------------------------- | ---- |
| `three-kingdoms-shu-settle-the-west`     | has seven cities, two more than it opens with                   | 40   |
| `three-kingdoms-shu-hold-hanzhong`       | it is 210 (turn 21) or later, and no other power holds Nanzheng | 50   |
| `three-kingdoms-shu-raise-the-crossbows` | has four units of Crossbowmen at once                           | 60   |
| `three-kingdoms-shu-take-wancheng`       | has taken Wancheng, of Wei's                                    | 100  |
| `three-kingdoms-shu-take-luoyang`        | has taken Luoyang, of Wei's                                     | 100  |

The plan Zhuge Liang gave Liu Bei in 207: hold the west, then strike north at Wan and Luoyang. Liu Bei opens with the
west in his hands some years early, so the dates are brought forward too: Hanzhong was fought over from 217 to 219.

### Wu

| Id                                   | Done when Wu…                                                             | Gold |
| ------------------------------------ | ------------------------------------------------------------------------- | ---- |
| `three-kingdoms-wu-settle-the-south` | has seven cities, two more than it opens with                             | 40   |
| `three-kingdoms-wu-hold-the-yangtze` | it is 208 (turn 17) or later, and no other power holds Jianye or Chaisang | 50   |
| `three-kingdoms-wu-build-the-fleet`  | has three Tower Ships at once                                             | 60   |
| `three-kingdoms-wu-take-baidi`       | has taken Baidi, of Shu's                                                 | 100  |
| `three-kingdoms-wu-take-xiapi`       | has taken Xiapi, of Wei's                                                 | 100  |

Sun Quan's first thirty years: the hills settled, the Red Cliffs in 208, the fleet that kept the river and went to sea
in 230, and Liu Bei beaten back to Baidi in 222. He thought of taking Xiapi in 219, and never tried. The step with a
date comes before the fleet, as few would have the ships by 208, and it would be done before they had read it.

### How they work

Everyone opens at peace but Wei and Hebei, who are at war with each other. So the last two steps of Shu's and of Wu's
need a war declared, as the last of Wei's and of Hebei's does.

- **A city is taken when it is the player's, or is no more.** Under Civilization's rules a captured city loses a citizen,
  and one with a single citizen is destroyed, so a step that waited for a city to be held could wait for ever. Every
  city in a storyline is core-objective's `city-held` with `orDestroyed: true`: met when the player holds the city, or
  when it has been destroyed, by anyone. The opening cities are also larger than they were (four citizens in a
  capital, three elsewhere), so a city can change hands twice and still stand.
- **A city is named by its id**, which is the city itself: not its name, which whoever holds it can change, and not
  its tile, where another city can be founded once it is destroyed. A city raised where Ye stood, even one called
  Ye, is not Ye. The id is read from the game (`cityIdAt`, on the tile the scenario's own description puts the city
  on), so the storylines are defined in each game once its opening is placed, and again once a save is loaded
  (`defineStory`, on the engine's `game:loaded`): a city's id differs from one new game to the next, and is the
  same after a save and a load. The page is sent each city's name with the condition.
- **A step is done on the turn its city is taken.** core-objective checks a player's objectives at the start of
  each of their turns. The plugin also checks at once when a city is founded, captured, handed over or destroyed. A step whose city is already held is done the moment the step before it is. One that asks for units is done at the start of the turn the last of them is built.
- **The rewards are small.** In the computer's hands Wei's cities make about 10 gold a turn in taxes as the game
  opens, 23 by turn 60 and 45 to 58 by the end, and a power keeps 100 to 350 gold in hand. Each reward is a few
  turns' taxes at the time it is likely to be earned, and Wei's five together are 500, as Hebei's are. Shu's cities and
  Wu's make about half as much (4 to 12 gold a turn up to 225), and their five are 350 together.
- **A person has the storyline of the power they play**, and a computer player has none: it would do nothing about
  its objectives, and be paid for those that complete themselves. The rule that runs once everyone is seated asks whether
  the player's client is a computer player's, as Civilization's own rules do (`isHuman`). A loaded game assigns
  nothing: the records are in the save and stay with the player, whoever plays it afterwards. So a save loaded with a
  computer in a person's place goes on with that person's storyline and pays for its steps, and a person who takes over
  a computer's power has none.
- **The text is the page's.** `ui-three-kingdoms/translations/en.ts` has, for each id, `Objectives.<id>.title`,
  `Objectives.<id>.story` (shown while it is the step in hand) and `Objectives.<id>.completed`.
- **A save holds the records** and nothing of what a step asks. Until the storylines are defined again in a loaded
  game its records are kept as they are and not checked, and web-renderer says a save is loaded before any turn is
  taken. A host that loads into a game other than the one the plugin loaded into calls `defineStory` with it. No
  rule here keeps hold of a game: the rules ask core-objective which game a player is in, so two games in one
  process each have their own.
- **A save made before a power had its storyline** loads with none for it.

## Officers, supply, alliances and the Emperor

Four packages bring the rules (`base-officer`, `base-supply`, `base-alliance` and `base-held-token`), and their READMEs say
how each works. `registerOfficers.ts`, `registerSupply.ts`, `registerAlliances.ts` and `registerEmperor.ts` say what the scenario
makes of them, and `mechanicsOf(game)` is what `ui-three-kingdoms` reads them from.

- **Officers** are in `officerRoster.ts`, with who each serves as the game opens. Everyone starts in the post they'd do best
  in, a person's too. A governor raises a city's production, gold and research, and asking a rival's officer to join costs gold.
- **Supply** costs half as much by road or river and twice as much over hills and mountains, doesn't go by sea, and comes
  from an ally's cities and depots as from a player's own. It is cut by whoever they are at war with, whether or not they can
  see them: an army with no supply for no reason in sight has somebody in its way.
- **Alliances** are for the four powers, not the barbarians. Going to war with an ally costs 15 loyalty of everyone who
  serves whoever did it.
- **The Emperor** opens in Xuchang. His city makes half as much gold and research again, the officers of whoever holds him
  grow a little more loyal each turn, and he can be moved every 5 turns.
- **A person** has Officers, Alliances and Emperor windows, a governor in the city screen, a banner on a commander's unit and a
  mark on one that is cut off (its card says why, and what to do about it, from `whyCutOff.ts` and `supplyHints.ts`), and the supply lines with the tile icons (V). An army builds a depot with Shift+G, drawn by
  `drawDepot.js`.
- **A save made before these** loads with no officers and no Emperor, and plays on without them.

## The map

100 by 84 square tiles with an edge on every side, four tiles to a degree: from 98°E to 123°E and from 21°N to
42°N, so a tile is some 25 km across. Its id is `three-kingdoms-china-2`.

- **It is made, not typed.** `tools/china.js` describes the country in longitudes and latitudes: the coast as
  polygons, each region and mountain range with the mix of terrain it has, the lakes, thirty-one rivers as lines from
  source to mouth, and the twenty opening cities. It also lists the [landmarks](#landmarks), which change nothing
  of the map. `tools/make-map.js` turns that into `map.ts`, which is committed:
  the game never runs the generator, and a test makes the map again and compares. `npm run map` writes it, and
  `node tools/make-map.js --print 2` shows it as text.
- **It is drawn from geography, by hand and from memory, and it is approximate.** I traced no map, and no game's.
  The coast is the modern one, simplified, though the Han coast lay further inland round the Bohai and north of
  the Yangtze. The Yellow River follows its Eastern Han course to the sea north of the Shandong hills. Nothing is
  truer than a tile or two, and the smaller rivers and ranges are where I remember them. Expect mistakes, and
  tell me of them.
- **Rivers are Civilization's River terrain**, which is land, one tile wide: a ship can't sail up one, and an army
  walks across. Each runs to the sea, by way of another river or a lake if not its own, in one unbroken run of its
  own tiles, each sharing a side with another, as that is how River is drawn joined: the generator refuses one
  that doesn't. Where two rivers come together side by side, one moves onto the other's tile, so that no four
  River tiles make a block and neither is cut, and a river that joins another ends on the first tile of it that
  it comes to. The Yangtze runs past Dongting Lake, beside it, and not through it. The great lakes (Dongting, Poyang, Tai, Chao, Qinghai) are Ocean.
- **A city's trade, and so its research, comes from river and sea**: every opening city works at least two such
  tiles, and every capital at least four. The generator refuses a city that ends up out of reach of the river it
  stood on.
- **A changed map takes a new id.** A world records its map's id and a save keeps it, so a map that differs in any
  tile takes another. This is the second, `three-kingdoms-china-2`: the first cut the Yellow River east of Luoyang, where the Luo joins it,
  and left the Han a tile short of the Yangtze. A save made on the first map isn't catered for.
- **Taiwan is on it**, and nobody's: Sun Quan sent a fleet in 230.

## Landmarks

The map's great rivers, ranges, plateaus, plains, basins, lakes and seas have names, through
[core-landmark](https://github.com/civ-clone/core-landmark): a landmark is an id, a kind and the tiles it covers,
and a player's client is sent those the player has seen a tile of, with only the tiles they have seen.

| Kind             |     | Which                                                                                                              |
| ---------------- | --- | ------------------------------------------------------------------------------------------------------------------ |
| `river`          | 17  | Yellow, Wei, Jing, Luo, Fen, Zhang, Hutuo, Huai, Ying, Si, Yangtze, Min, Jialing, Han, Xiang, Gan and Pearl Rivers |
| `mountain-range` | 8   | Qilian, Qinling, Daba, Taihang, Yan, Dabie, Wuyi and Nanling Mountains                                             |
| `plateau`        | 3   | Tibetan, Loess and Ordos Plateaus                                                                                  |
| `plain`          | 4   | Hexi Corridor, and Guanzhong, North China and Jianghan Plains                                                      |
| `basin`          | 3   | Hanzhong, Sichuan and Nanyang Basins                                                                               |
| `lake`           | 5   | Qinghai, Dongting, Poyang, Chao and Tai Lakes                                                                      |
| `sea`            | 4   | Bohai, Yellow, East China and South China Seas                                                                     |
| `gulf`           | 1   | Gulf of Tonkin                                                                                                     |

- **An id** is `three-kingdoms-` and the name in lower case with hyphens: `three-kingdoms-yellow-river`,
  `three-kingdoms-qinling-mountains`, `three-kingdoms-gulf-of-tonkin`.
- **They are made with the map.** `tools/china.js` lists them (`landmarks`), each by what it is made of there: a
  river, one or more regions, a lake, or a sea, which is an area of water drawn for the purpose (`seas`).
  `tools/make-map.js` works out each one's tiles from the map it has just made and writes them to
  `landmarkData.ts`, which is committed. A test makes it again and compares, as one does the map. `npm run map`
  writes both, and `node tools/make-map.js --landmarks` lists each with how many tiles it has.
- **What a landmark's tiles are.** A river's are the River tiles it is drawn on, in order from source to mouth. A range's
  are the Hills and Mountains its regions painted last, a plateau's, plain's or basin's every land tile theirs
  did, a lake's its own, and a sea's the open sea inside its area. A tile can be in several: the Yellow River
  crosses the North China Plain, and those tiles are in both. No tile of water is in two seas.
- **A river is one piece**, on the map and so as a landmark: an unbroken run of River tiles from its source to its
  mouth, each beside the one before, and its mouth is beside the sea or a lake, or is the tile where it joins
  another river, which is in both. The generator refuses a river that
  isn't, so a name can be written along any of them.
- **The names are the ones an English reader knows**, and several are later than 200: the Yellow River was "the
  River", the Nanling the Five Ranges, Poyang Lake a smaller marsh, and "Sichuan", "Ordos" and "Tonkin" came
  centuries afterwards. `tools/china.js` says which, beside the list. What is a power's country and not a place
  (Hebei, Jiangdong, Lingnan) isn't a landmark.
- **They are everyone's**, a person's and the computer's alike. They are defined once everyone is seated, after the
  opening is placed, and again once a save is loaded (`defineMapLandmarks`, on the engine's `game:loaded`):
  core-landmark saves nothing, as they are the same every time. A host that loads a save into a game other than
  the one the plugin loaded into calls `defineMapLandmarks` with it.
- **What each power knows as the game opens** is what lies in its own country:

  | Power | Knows, in part                                                                                                                                                    |
  | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Wei   | the Yellow, Luo, Fen, Zhang, Huai, Ying, Si and Han Rivers, the Qinling, Taihang and Dabie Mountains, the North China Plain, the Nanyang Basin and the Yellow Sea |
  | Hebei | the Yellow, Fen, Zhang, Hutuo and Si Rivers, the Taihang and Yan Mountains, the Loess Plateau, the North China Plain and the Bohai Sea                            |
  | Shu   | the Wei, Yangtze, Min, Jialing and Han Rivers, the Qinling and Daba Mountains, the Tibetan Plateau, the Guanzhong Plain, and the Hanzhong and Sichuan Basins      |
  | Wu    | the Huai, Yangtze and Gan Rivers, the Dabie Mountains, the North China and Jianghan Plains, Poyang, Chao and Tai Lakes, and the Yellow and East China Seas        |

  Only the Si (Wei), the Zhang (Hebei), the Jialing and the Hanzhong Basin (Shu), the Nanyang Basin (Wei) and the
  three lakes (Wu) are known whole. core-landmark's `LandmarkDiscovered` is processed for none of these: it is for
  what a power comes upon as it explores.

- **The names are the page's.** `ui-three-kingdoms/translations/en.ts` has `Landmarks.<id>.name` for each, written
  as a map letters it and so that it reads after "the": "Yellow River", "Qinling Mountains", "Tai Lake".
- **Drawing them is the host's.** The engine holds them and sends them, and nothing here says where a name goes.
- **To add one**, add it to `landmarks` in `tools/china.js`, with an `id` and a `kind`, made of `rivers`,
  `regions`, `lakes` or `seas` named there (and `within` an area, to keep part of a region), then run `npm run map`
  and `npm run build`, and add its name to `en.ts`. The generator refuses one made of nothing on the map, and the
  tests one with no name. The map itself doesn't change, so it keeps its id. A new kind also goes in
  `LANDMARK_KINDS`, in the generator and in `landmarks.ts`.

## The art

The scenario is played on the square grid with Civilization's rules, so today a player sees its pictures in the square
pixel-art pack or, with their own copy of the game imported, in Civilization's set. Each of its five units has a picture
of its own there, and the two buildings have theirs in the city screen. The same are drawn for the hexagonal and
isometric pixel-art packs and for Civilization II's imported set, ready for when the scenario can be played on those.
The imported sets' are drawn the way each set draws its own, so they stand among the player's without looking out of
place. All of it is original, drawn by the scripts in `ui-three-kingdoms/tools` (`npm run art` draws it again), and
registered as `pluginArt` in `ui-three-kingdoms/page.ts`. On a pack with none of it a unit is a disc in its player's
colours with its initial.

Each of the twenty steps of the storylines is told with a picture, in the manner of a Chinese ink and colour landscape,
on a window in the scenario's own colours with a seal for the power: `ui-three-kingdoms/stories.ts` registers them as
`storyStyles`. They are painted by `ui-three-kingdoms/tools/stories/paint.js`, which needs Chrome and macOS, and are
original too. Each is a file of its own that the page fetches when its story is opened.

On the 3D map the hosted model set has Han models for the five units. Where a model set has none, each is drawn from
built-in parts (`ui-three-kingdoms/looks.ts`). The cities are built in the `eastern` tradition.

## What's placeholder

- **Navies.** A Tower Ship is built on the coast, or on a lake it can't leave. Wu opens on the sea at Shanyin, and on
  lakes at Wuxian and Chaisang; Hebei has the Bohai and Wei the coast north of the
  Huai to settle. Shu has no coast and no navy, which is as it was.
- **Half years.** The engine counts them without complaint: the year of the second turn is 200.5, and a save made
  then loads as it was. The page writes the year as it is given, so every other turn reads "200.5 CE" until it
  learns to say something better (a season, or the year alone).
- **A tile once seen shows the units on it as they are now**, not as they were when it was seen: the engine keeps
  no last-seen copy of a tile. With `WHOLE_MAP_SEEN` on, every power's units can be seen wherever the page draws
  the tile again.
- **Late turns are slow when the powers are at war.** With four computer players, in Node, a turn takes a tenth of
  a second at the start and a quarter to a half in the middle of the game. Over the last twenty turns, with 470 to
  570 units on the map, it averaged half a second to a second and three quarters in my test games, and the slowest
  took 2.9 seconds. A whole game of 161 turns takes a minute or two. Most of that is computer players' units looking for a way to an enemy city: the path search has no
  sense of direction, and covers much of the country each time. A map of 75 by 63 was no quicker.
- **Computer players' plans are kept in base-strategy-ai's one `memoryRegistry`**, which is the process's and not
  the game's. The rule that asks whether a site is left for Migrants reads it, so it is right for one game in a
  process at a time.
- **The last year** ends the game for core-scenario's reason `scenario-ended`, which `ui-three-kingdoms` words.
- **Balance.** Every number is a first guess. Computer players build Migrants, Halberdiers and both buildings, a few
  Crossbowmen, and hardly ever Lancers or Tower Ships: they know Civilization's units by class, and not these.
- **What a Beacon Tower does.** It should give warning, not contentment.
- **Edges.** Not everything copes with a world that has them yet (civ-clone/web-renderer#2354): a computer player's
  unit beside an edge logs an error and carries on, and the 2D map still scrolls round.
- **Add-ons.** None is offered with it.

## Building and testing

```bash
npm run workspace
pnpm install --no-frozen-lockfile --ignore-scripts --config.block-exotic-subdeps=false --config.strict-dep-builds=false
npm run build
npm test
```

- **The compiled `.js`, `.d.ts` and `.js.map` files are committed** beside each `.ts`, as web-renderer installs these
  packages from GitHub. `npm run build` compiles and formats them.
- **`npm test` plays the scenario**, with no renderer: Civilization's whole rule set is installed for the tests, and
  `packages/three-kingdoms/tests/lib/play.ts` loads the set's plugins in the order a host does, seats four computer
  players, plays 41 turns, saves, loads the save in a fresh process and plays on to 280. It plays a game with a person's Wei, one with a person's Shu and one with a person's Wu, in which cities are captured through the engine at set turns, saves Wei's in the middle of the storyline and plays it on, and another in which Wei is destroyed. It also checks the description, the map (and that the generator
  still makes it), the landmarks (what is on each one's tiles, what each power knows as the game opens, and that
  they are defined again after a load), the storylines (in small games made in the test's own process, where each power is handed the cities),
  the colours, the names and the translations. The games take three or four minutes.
- **`pnpm-workspace.yaml` isn't committed**: `npm run workspace` writes it, as CI does, before the first install. It
  holds pnpm's one-day wait for new releases, and the pins below.
- **Civilization's packages come from GitHub, each pinned to a commit** in `package.json`. They name each other with
  no commit, so the same pins are written as pnpm `overrides`: without them a pinned package and the tip its
  neighbours ask for are both installed, and a class from one isn't a class from the other. To move a pin, change it
  in `package.json` and run `npm run workspace` again.

[docs/what-a-scenario-plugin-needs.md](docs/what-a-scenario-plugin-needs.md) has what I learned writing it.
