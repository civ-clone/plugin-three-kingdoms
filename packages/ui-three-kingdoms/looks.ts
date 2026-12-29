import type { LandmarkLook } from '@civ-clone/ui-models-builtin/landmarks';
import type { UnitLook } from '@civ-clone/ui-models-builtin/units';

/**
 * What each of the scenario's units is drawn as on the 3D map from the built-in figures' parts, where no model set
 *  has a model of its own for it: Migrants as people on foot with their packs, the soldiers as squads with their
 *  weapons, and the Tower Ship as an oared ship. A set's model is drawn in the look's squad too (a unit on foot's), so
 *  Migrants are three people and not one.
 */
export const unitLooks: { [unit: string]: UnitLook } = {
  Migrants: { shape: 'foot', era: 'ancient', gear: 'pack', squad: 3 },
  Halberdier: { shape: 'foot', era: 'ancient', gear: 'pike', squad: 3 },
  Crossbowman: { shape: 'foot', era: 'ancient', gear: 'bow', squad: 3 },
  Lancer: { shape: 'mounted', era: 'ancient', gear: 'lance', squad: 2 },
  TowerShip: { shape: 'ship', era: 'ancient', hull: 'oars', squad: 1 },
};

/** What each of the scenario's buildings is drawn as among a city's houses on the 3D map. */
export const landmarkLooks: { [improvement: string]: LandmarkLook } = {
  BeaconTower: { like: 'Barracks', scale: 0.6 },
  AncestralShrine: { like: 'Temple', scale: 0.6 },
};
