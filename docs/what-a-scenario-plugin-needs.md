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
- **An advance whose prerequisites are gone is still researched.** Iron Working needs an advance this scenario takes
  out, and computer players learn it all the same.
- **Computer players build what they know.** In 91 turns they built Migrants (by the strategy the scenario gives
  them), Halberdiers and both buildings (by `BuildPriority`), and a Lancer once. A new military unit needs more than a
  `Build` rule before they want it, as a founder does (civ-clone/web-renderer#2365).
- **A game that reaches its last year ends for the reason `date`**, which the page already words as the end of "six
  thousand glorious years". A plugin can add words and can't change them, so a scenario's own ending needs a reason
  of its own from core-scenario, or the page's text to say less.

## Testing without the renderer

A scenario can be played in its own repository, which is worth having before it is ever installed in web-renderer.
`packages/three-kingdoms/tests/lib/play.ts` is the whole of it:

1. **Install the rule set.** Every plugin the set `civ1` names goes in `devDependencies`: the `civ1-*` and `simple-*`
   packages from GitHub, the rest from npm.
2. **Don't pin the GitHub ones to a commit** where there is no lock file. They name each other without one, so a
   pinned copy and the `master` copy are both installed, and a class from one isn't a class from the other.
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

A whole game of 91 turns takes a few seconds this way.

## The page

- **Translations**: `PluginSet.<id>` names the rule set, in the `default` namespace beside
  `GameOver.<reason>.title` and `.body`.
- **Art.** Nothing lets a plugin say "draw this unit as that one" on the 2D maps: `pluginArt` takes an image for each
  pack, and can't name a sprite the pack already has. A unit with no picture is a disc in its player's colours with
  its initial, and a building is named with no picture, so nothing is blank. The 3D map does take a look built from
  its own parts (`unitLooks`) or from a built-in landmark (`landmarkLooks`).

## Small things

- A file name that differs from another only in case (`Civilizations.ts`, `civilizations.ts`) is one file on macOS.
