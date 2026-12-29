// Draws the scenario's two buildings for the city screen, 18 by 12, `art/buildings/<building>.png`, as the pictures
//  the interface has of a city's buildings are drawn: original art, made by this script, MIT licensed with the
//  package; nothing is taken from a game's or an artist's.
//  - Beacon Tower: a Han signal tower of rammed earth, narrowing as it rises, a fire basket alight on its platform
//    and smoke drifting off it;
//  - Ancestral Shrine: a small family hall on a stone platform, red timber columns under a sweeping tiled roof with
//    upturned eaves.
//
//   node tools/drawBuildings.js
const { Figure } = require('./figure');

new Figure(18, 12)
  // the smoke, the fire and its basket
  .put(10, 0, ['..WW.W', '.WW...', 'W.....'])
  .put(7, 1, ['.yO.', 'OyyO', 'TttT'])
  // the platform, over the tower's shaft, a window in it and a door at its foot
  .put(5, 4, [
    '.eeeeeE.',
    '..eeeE..',
    '..eheE..',
    '..eeeE..',
    '.eeeeEE.',
    '.eeeeEE.',
    'eeehheEE',
    'eeehheEE',
  ])
  .outline()
  // the ground it stands on
  .put(2, 11, ['uuu', ''])
  .put(13, 11, ['uuu'])
  .save('buildings/beacontower');

new Figure(18, 12)
  // the roof: its ridge, its tiles, and eaves that turn up at the ends
  .put(1, 1, [
    '.....llllll.....',
    'm..mmmmmmmmmm..m',
    '.mMmMmMmMmMmMmM.',
    '..MMMMMMMMMMMM..',
  ])
  // the hall: red columns, pale walls and an open door
  .put(4, 5, ['rccrhhrccR', 'rccrhhrccR', 'rcCrhhrcCR'])
  // the platform and its steps
  .put(2, 8, ['.WWWWWWWWWWWd.', 'WWWWWWWWWWWWdd', '....WWWWWd....'])
  .outline()
  .save('buildings/ancestralshrine');
