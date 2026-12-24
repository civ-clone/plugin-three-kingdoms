import * as Improvements from '@civ-clone/three-kingdoms/CityImprovements';
import * as Units from '@civ-clone/three-kingdoms/Units';
import { landmarkLooks, unitLooks } from '../looks';
import borrowedSprites from '../sprites';
import { expect } from 'chai';

// What the 3D map takes (`checkUnitLook` and `checkLandmarkLook` in web-renderer's models-builtin), which isn't
//  installed here: the values are copied from it.
const SHAPES = [
    'foot',
    'mounted',
    'elephant',
    'siege',
    'vehicle',
    'cart',
    'ship',
    'aircraft',
    'helicopter',
    'missile',
  ],
  ERAS = ['ancient', 'medieval', 'renaissance', 'industrial', 'modern'],
  LANDMARKS = [
    'Palace',
    'Temple',
    'Marketplace',
    'Factory',
    'Library',
    'Colosseum',
    'Cathedral',
    'Granary',
    'University',
    'Barracks',
    'Courthouse',
    'Bank',
  ];

describe('ui-three-kingdoms: looks on the 3D map', (): void => {
  it('gives every unit of the scenario a shape and an era the map draws, and a squad', (): void => {
    expect(Object.keys(unitLooks)).to.have.members(Object.keys(Units));

    Object.entries(unitLooks).forEach(([unit, { shape, era, squad }]) => {
      expect(SHAPES, unit).to.include(shape);
      expect(ERAS, unit).to.include(era);
      expect(Number.isInteger(squad) && squad >= 1, unit).to.equal(true);
    });
  });

  it('draws every building of the scenario like a built-in landmark, at a size the map takes', (): void => {
    expect(Object.keys(landmarkLooks)).to.have.members(
      Object.keys(Improvements)
    );

    Object.entries(landmarkLooks).forEach(([improvement, { like, scale }]) => {
      expect(LANDMARKS, improvement).to.include(like);
      expect(scale, improvement).to.be.within(0.5, 1.5);
      // A building the map draws already can't be given another look.
      expect(LANDMARKS, improvement).to.not.include(improvement);
    });
  });

  it('borrow a picture of Civilization’s for every unit and building, by its class’s name in lower case', (): void => {
    expect(Object.keys(borrowedSprites)).to.have.members([
      ...Object.keys(Units).map((unit) => `units/${unit.toLowerCase()}`),
      ...Object.keys(landmarkLooks).map(
        (improvement) => `city-improvements/${improvement.toLowerCase()}`
      ),
    ]);
    Object.values(borrowedSprites).forEach((targets) =>
      [targets]
        .flat()
        .forEach((target) =>
          expect(target).to.match(/^(units|city-improvements)\/[a-z]+$/)
        )
    );
  });
});
