// The plugin loader imports this for its side effects, after Civilization's rules: everything goes into the default game.
const { defaultGame } = require('@civ-clone/core-game/defaultGame'),
  { register, settingOf } = require('@civ-clone/three-kingdoms');

register(defaultGame, settingOf('three-kingdoms-red-cliffs'));
