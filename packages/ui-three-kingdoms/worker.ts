import { Hebei, Shu, Wei, Wu } from '@civ-clone/three-kingdoms/Civilizations';
import Attribute from '@civ-clone/core-civilization/Attribute';
import type { BuildingStyle } from '@civ-clone/ui-worker-client/workerRules';
import { instance as attributeRegistryInstance } from '@civ-clone/core-civilization/AttributeRegistry';

/** The tradition the four powers' cities are built in on the 3D map. */
export const buildingStyle: BuildingStyle = 'eastern';

// The scenario's worker part, after the game's worker rules: each power gets its `buildingStyle` attribute, which the
//  3D map reads with its other attributes.
[Wei, Shu, Wu, Hebei].forEach((CivilizationType) =>
  attributeRegistryInstance.register(
    new Attribute(CivilizationType, 'buildingStyle', buildingStyle)
  )
);
