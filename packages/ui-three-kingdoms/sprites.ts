/**
 * The pictures borrowed until the scenario has art of its own: each of its units and buildings, by its class's name in
 *  lower case, with the one of Civilization's that whichever pack is drawing has, first choice first.
 */
export const borrowedSprites: { [name: string]: string | string[] } = {
  'units/migrants': 'units/settlers',
  'units/halberdier': ['units/pikeman', 'units/spearman'],
  'units/crossbowman': ['units/archer', 'units/swordman'],
  'units/lancer': ['units/knight', 'units/horseman'],
  'units/towership': 'units/trireme',
  'city-improvements/beacontower': 'city-improvements/barracks',
  'city-improvements/ancestralshrine': 'city-improvements/temple',
};

export default borrowedSprites;
