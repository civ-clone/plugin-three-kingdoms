import {
  landmarkLooks as ownLandmarkLooks,
  unitLooks as ownUnitLooks,
} from './looks';
import borrowedSprites from './sprites';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import { landmarkLooks } from '@civ-clone/ui-map/lib/landmarkLooks';
import { spriteAliases } from '@civ-clone/ui-assets/lib/pluginArt';
import { unitLooks } from '@civ-clone/ui-map/lib/unitLooks';

// The scenario's page part, started with each game that has it. There is no art of its own yet: on the 2D maps its
//  units and buildings borrow Civilization's pictures (`borrowedSprites`), and on a pack with none of those a unit is
//  a disc in its player's colours with its initial. On the 3D map each is drawn from built-in parts.
export default (scope: GameScope): void => {
  Object.entries(ownUnitLooks).forEach(([unit, look]) =>
    scope.register(unitLooks, unit, look)
  );
  Object.entries(ownLandmarkLooks).forEach(([improvement, look]) =>
    scope.register(landmarkLooks, improvement, look)
  );
  scope.register(spriteAliases, 'three-kingdoms', borrowedSprites);
};
