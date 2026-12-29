// Draws the scenario's two buildings for the city screen, 18 by 12, `art/buildings/<building>.png`, as the pixel-art
//  packs' own pictures of a city's buildings are drawn, filling the frame: original art, made by this script, MIT licensed with the
//  package; nothing is taken from a game's or an artist's.
//  - Beacon Tower: a Han signal tower of rammed earth, broad and narrowing as it rises, in a low wall, a fire basket
//    alight on its platform and smoke drifting off it;
//  - Ancestral Shrine: a small family hall on a stone platform, red timber columns under a sweeping roof of green glazed
//    tiles with upturned eaves.
//
//   node tools/drawBuildings.js
const { Figure } = require('./figure');

new Figure(18, 12)
  // the smoke, the fire and its basket
  .put(10, 0, ['..WW.W', '.WW...', 'W.....'])
  .put(7, 1, ['.yO.', 'OyyO', 'TttT'])
  // the platform and its parapet, over the tower's battered walls, a window in them and a door at their foot
  .put(4, 4, [
    'eeeeeeeeeE',
    'eEeEeEeEEE',
    '.eeeeeeeE.',
    '.eeeheeeE.',
    '.eeeeeeEE.',
    'eeeeeeeEEE',
    'eeeehheEEE',
    'eeeehheEEE',
  ])
  // the wall it stands in
  .put(1, 9, ['e.e', 'eeE', 'eeE'])
  .put(14, 9, ['e.e', 'eEE', 'eEE'])
  .outline()
  .save('buildings/beacontower');

new Figure(18, 12)
  // the roof: a bronze finial on its ridge, green glazed tiles, and eaves that turn up at the ends
  .put(1, 1, [
    '.......yY.......',
    '....gggggggG....',
    'g..ggggggggggG.G',
    '.gGgGgGgGgGgGGG.',
    '..GGGGGGGGGGGG..',
  ])
  // the hall: red columns, pale walls and an open door
  .put(4, 6, ['rccrhhrccR', 'rccrhhrccR', 'rcCrhhrcCR'])
  // the platform and its steps
  .put(2, 9, ['.WWWWWWWWWWWd.', 'WWWWWWWWWWWWdd'])
  .outline()
  .put(6, 11, ['WWWWWd'])
  .save('buildings/ancestralshrine');
