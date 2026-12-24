import {
  landmarkLooks as ownLandmarkLooks,
  unitLooks as ownUnitLooks,
} from './looks';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import { landmarkLooks } from '@civ-clone/ui-map/lib/landmarkLooks';
import { unitLooks } from '@civ-clone/ui-map/lib/unitLooks';

// The scenario's page part, started with each game that has it. There is no art of its own yet: on the 2D maps its
//  units are drawn as a disc in their player's colours with the unit's initial, and its buildings are named without a
//  picture. On the 3D map each is drawn from built-in parts.
export default (scope: GameScope): void => {
  Object.entries(ownUnitLooks).forEach(([unit, look]) =>
    scope.register(unitLooks, unit, look)
  );
  Object.entries(ownLandmarkLooks).forEach(([improvement, look]) =>
    scope.register(landmarkLooks, improvement, look)
  );
};
