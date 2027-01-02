import { Hebei, Shu, Wei, Wu } from '@civ-clone/three-kingdoms/Civilizations';
import Attribute from '@civ-clone/core-civilization/Attribute';
import type { BuildingStyle } from '@civ-clone/ui-worker-client/workerRules';
import { instance as attributeRegistryInstance } from '@civ-clone/core-civilization/AttributeRegistry';
import { contribute } from '@civ-clone/ui-worker-client/contributions';
import { mechanicsContribution } from './mechanics';
import { redCliffsNotifications } from './redCliffs';

/** The tradition the four powers' cities are built in on the 3D map. */
export const buildingStyle: BuildingStyle = 'eastern';

// The scenario's worker part, after the game's worker rules: each power gets its `buildingStyle` attribute, which the
//  3D map reads with its other attributes.
[Wei, Shu, Wu, Hebei].forEach((CivilizationType) =>
  attributeRegistryInstance.register(
    new Attribute(CivilizationType, 'buildingStyle', buildingStyle)
  )
);

// A player's own objectives (core-objective's `objectives` key of their data) are sent to them again whenever they
//  change: a step of Wei's storyline is done when a city changes hands, which can be in anyone's turn.
contribute('@civ-clone/ui-three-kingdoms', {
  ...mechanicsContribution,
  notifications: [
    ...(mechanicsContribution.notifications ?? []),
    ...redCliffsNotifications,
  ],
  playerKeys: ['objectives'],
});
