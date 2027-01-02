/// <reference path="./images.d.ts" />
import {
  landmarkLooks as ownLandmarkLooks,
  unitLooks as ownUnitLooks,
} from './looks';
import { GameScope } from '@civ-clone/ui-platform/lib/registry';
import ancestralShrine from './art/buildings/ancestralshrine.png';
import beaconTower from './art/buildings/beacontower.png';
import civ1AncestralShrine from './art/civ1/ancestralshrine.png';
import civ1BeaconTower from './art/civ1/beacontower.png';
import civ1Crossbowman from './art/civ1/crossbowman.png';
import civ1Halberdier from './art/civ1/halberdier.png';
import civ1Lancer from './art/civ1/lancer.png';
import civ1Migrants from './art/civ1/migrants.png';
import civ1TowerShip from './art/civ1/towership.png';
import civ1Refugees from './art/civ1/refugees.png';
import civ1FireBoat from './art/civ1/fireboat.png';
import civ2AncestralShrine from './art/civ2/ancestralshrine.png';
import civ2BeaconTower from './art/civ2/beacontower.png';
import civ2Crossbowman from './art/civ2/crossbowman.png';
import civ2Halberdier from './art/civ2/halberdier.png';
import civ2Lancer from './art/civ2/lancer.png';
import civ2Migrants from './art/civ2/migrants.png';
import civ2TowerShip from './art/civ2/towership.png';
import civ2Refugees from './art/civ2/refugees.png';
import civ2FireBoat from './art/civ2/fireboat.png';
import crossbowman from './art/crossbowman.png';
import depot from './art/depot.png';
import hexDepot from './art/hex/depot.png';
import isoDepot from './art/iso/depot.png';
import civ1Depot from './art/civ1/depot.png';
import civ2Depot from './art/civ2/depot.png';
import halberdier from './art/halberdier.png';
import hexCrossbowman from './art/hex/crossbowman.png';
import hexHalberdier from './art/hex/halberdier.png';
import hexLancer from './art/hex/lancer.png';
import hexMigrants from './art/hex/migrants.png';
import hexTowerShip from './art/hex/towership.png';
import hexRefugees from './art/hex/refugees.png';
import hexFireBoat from './art/hex/fireboat.png';
import isoCrossbowman from './art/iso/crossbowman.png';
import isoHalberdier from './art/iso/halberdier.png';
import isoLancer from './art/iso/lancer.png';
import isoMigrants from './art/iso/migrants.png';
import isoTowerShip from './art/iso/towership.png';
import isoRefugees from './art/iso/refugees.png';
import isoFireBoat from './art/iso/fireboat.png';
import lancer from './art/lancer.png';
import { landmarkLooks } from '@civ-clone/ui-map/lib/landmarkLooks';
import migrants from './art/migrants.png';
import { storyStyles as ownStoryStyles } from './stories';
import { showMechanics } from './showMechanics';
import { pluginArt } from '@civ-clone/ui-assets/lib/pluginArt';
import { storyStyles } from '@civ-clone/ui-client/lib/stories';
import towerShip from './art/towership.png';
import refugees from './art/refugees.png';
import fireBoat from './art/fireboat.png';
import { unitLooks } from '@civ-clone/ui-map/lib/unitLooks';

// Each pixel-art pack's unit sprites, by the pack's id and the sprite's name in the pack (the unit's class in lower
//  case), drawn by the scripts in `tools`, each in the pack's own tile (`tools/frames.js`): the square pack's 32 by 32,
//  the hexagonal pack's 32 by 36 and the isometric pack's 64 by 48. Each stands on the pack's badge in the two
//  owner-colour keys, which the pack swaps for the player's colours.
const art: { [pack: string]: { [sprite: string]: string } } = {
  'civ1-pixelart': {
    'units/migrants': migrants,
    'units/halberdier': halberdier,
    'units/crossbowman': crossbowman,
    'units/lancer': lancer,
    'units/towership': towerShip,
    'units/refugees': refugees,
    'units/fireboat': fireBoat,
  },
  'hex-pixelart': {
    'units/migrants': hexMigrants,
    'units/halberdier': hexHalberdier,
    'units/crossbowman': hexCrossbowman,
    'units/lancer': hexLancer,
    'units/towership': hexTowerShip,
    'units/refugees': hexRefugees,
    'units/fireboat': hexFireBoat,
  },
  'iso-pixelart': {
    'units/migrants': isoMigrants,
    'units/halberdier': isoHalberdier,
    'units/crossbowman': isoCrossbowman,
    'units/lancer': isoLancer,
    'units/towership': isoTowerShip,
    'units/refugees': isoRefugees,
    'units/fireboat': isoFireBoat,
  },
};

// The same for Civilization's and Civilization II's imported sets, drawn to stand among the player's own
//  (`tools/drawCiv1.js`, `tools/drawCiv2.js`). Civilization's units are on the box that set swaps for the owner's
//  colours, in the same two keys. Civilization II's have none of the owner's colours in them: the set draws its shield
//  over each (`civ2Anchors`). Each set has its own pictures of the two buildings, too: Civilization's 18 by 10 and
//  Civilization II's 36 by 20, each a whole picture, as that set's own are.
const importedArt: { [pack: string]: { [sprite: string]: string } } = {
  civ1: {
    'units/migrants': civ1Migrants,
    'units/halberdier': civ1Halberdier,
    'units/crossbowman': civ1Crossbowman,
    'units/lancer': civ1Lancer,
    'units/towership': civ1TowerShip,
    'units/refugees': civ1Refugees,
    'units/fireboat': civ1FireBoat,
    'city-improvements/beacontower': civ1BeaconTower,
    'city-improvements/ancestralshrine': civ1AncestralShrine,
  },
  civ2: {
    'units/migrants': civ2Migrants,
    'units/halberdier': civ2Halberdier,
    'units/crossbowman': civ2Crossbowman,
    'units/lancer': civ2Lancer,
    'units/towership': civ2TowerShip,
    'units/refugees': civ2Refugees,
    'units/fireboat': civ2FireBoat,
    'city-improvements/beacontower': civ2BeaconTower,
    'city-improvements/ancestralshrine': civ2AncestralShrine,
  },
};

// A depot's picture on its tile, a tile's size in each pack (`tools/drawDepot.js`).
const depotArt: { [pack: string]: string } = {
  'civ1-pixelart': depot,
  'hex-pixelart': hexDepot,
  'iso-pixelart': isoDepot,
  civ1: civ1Depot,
  civ2: civ2Depot,
};

// Where Civilization II's shield, in the owner's colour, goes on each of its units: beside the figure, where the
//  picture is clear (behind the soldiers, the horse and the ship, and in front of the Migrants, whose cart is behind
//  them), and far enough in for the second shield of a stack behind it.
const civ2Anchors = {
  'units/migrants': { shield: { x: 52, y: 10 } },
  'units/halberdier': { shield: { x: 12, y: 12 } },
  'units/crossbowman': { shield: { x: 8, y: 11 } },
  'units/lancer': { shield: { x: 6, y: 4 } },
  'units/towership': { shield: { x: 4, y: 4 } },
  'units/refugees': { shield: { x: 4, y: 12 } },
  'units/fireboat': { shield: { x: 4, y: 4 } },
};

// The scenario's page part, started with each game that has it. Its units have pictures of their own on the 2D maps, in
//  each pixel-art pack and in Civilization's and Civilization II's imported sets, and its two buildings have theirs in
//  the city screen. On a pack that has none of them, a unit is a disc in its player's colours with its initial. On the
//  3D map each is drawn from built-in parts (`looks.ts`) wherever the model set has no model of its own for it. Its
//  officers, alliances, supply lines and Emperor have windows and marks of their own (`showMechanics.ts`).
export default (scope: GameScope): void => {
  showMechanics(scope);
  Object.entries(ownUnitLooks).forEach(([unit, look]) =>
    scope.register(unitLooks, unit, look)
  );
  Object.entries(ownLandmarkLooks).forEach(([improvement, look]) =>
    scope.register(landmarkLooks, improvement, look)
  );
  Object.entries(ownStoryStyles).forEach(([group, style]) =>
    scope.register(storyStyles, group, style)
  );
  // The buildings' pictures in the city screen, the same in each pixel-art pack, 18 by 12 as those packs' own are
  //  (`tools/drawBuildings.js`). The imported sets have their own, each the size and kind that set's are.
  scope.register(pluginArt, 'three-kingdoms-buildings', {
    packs: ['civ1-pixelart', 'hex-pixelart', 'iso-pixelart'],
    sprites: {
      'city-improvements/beacontower': beaconTower,
      'city-improvements/ancestralshrine': ancestralShrine,
    },
  });
  Object.entries(art).forEach(([pack, sprites]) =>
    scope.register(pluginArt, `three-kingdoms-${pack}`, {
      packs: [pack],
      sprites,
    })
  );
  Object.entries(depotArt).forEach(([pack, picture]) =>
    scope.register(pluginArt, `three-kingdoms-depot-${pack}`, {
      packs: [pack],
      sprites: { 'improvements/depot': picture },
    })
  );
  scope.register(pluginArt, 'three-kingdoms-civ1', {
    packs: ['civ1'],
    sprites: importedArt.civ1,
  });
  scope.register(pluginArt, 'three-kingdoms-civ2', {
    packs: ['civ2'],
    sprites: importedArt.civ2,
    anchors: civ2Anchors,
  });
};
