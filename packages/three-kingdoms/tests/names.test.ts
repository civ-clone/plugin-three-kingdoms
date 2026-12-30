import * as Civilizations from '../Civilizations';
import * as Improvements from '../CityImprovements';
import * as Leaders from '../Leaders';
import * as Units from '../Units';
import { dirname, join } from 'path';
import { readFileSync, readdirSync, realpathSync } from 'fs';
import { expect } from 'chai';

// Saves, seats, sprites and translations all go by a class's name, so the scenario's classes need names nothing else
//  in a game has. Nothing can check that against packages that aren't here: this reads the declarations of every
//  `@civ-clone` package installed for the tests, which is Civilization's whole rule set and what it depends on.

const own = [Civilizations, Leaders, Units, Improvements].flatMap((classes) =>
    Object.keys(classes)
  ),
  // pnpm keeps every package it installed here, whichever package asked for it.
  store = join(
    dirname(require.resolve('@civ-clone/core-game/package.json')),
    '..',
    '..',
    '..',
    '..'
  ),
  packages = readdirSync(store)
    .filter((entry) => entry.startsWith('@civ-clone+'))
    .map((entry) => join(store, entry, 'node_modules', '@civ-clone'))
    .flatMap((scope) =>
      readdirSync(scope).map((name) => realpathSync(join(scope, name)))
    )
    .filter((directory, index, all) => all.indexOf(directory) === index)
    .filter((directory) => !directory.endsWith('/packages/three-kingdoms')),
  declared = (directory: string, found: Map<string, string>): void =>
    readdirSync(directory, { withFileTypes: true }).forEach((entry) => {
      if (entry.isDirectory()) {
        if (!['node_modules', 'tests'].includes(entry.name)) {
          declared(join(directory, entry.name), found);
        }

        return;
      }

      if (!entry.name.endsWith('.d.ts')) {
        return;
      }

      for (const [, name] of readFileSync(
        join(directory, entry.name),
        'utf8'
      ).matchAll(/^export (?:default |declare |abstract )*class (\w+)/gm)) {
        found.set(name!, join(directory, entry.name));
      }
    });

describe('three-kingdoms: class names', function (): void {
  // It reads every installed package's declarations: a second or so alone, and more than mocha's two on a busy machine.
  this.timeout(30000);

  it('are 15 classes, each named once here', (): void => {
    expect(own).to.have.lengthOf(15);
    expect(new Set(own).size).to.equal(own.length);
  });

  it('are names no installed package declares a class by', (): void => {
    const found = new Map<string, string>();

    packages.forEach((directory) => declared(directory, found));

    // It did read them: Civilization's own classes are there.
    expect(packages.length).to.be.greaterThan(150);
    ['Settlers', 'Knight', 'Spearman', 'Granary', 'Chinese', 'Palace'].forEach(
      (name) => expect(found.has(name), name).to.equal(true)
    );

    expect(
      own
        .filter((name) => found.has(name))
        .map((name) => [name, found.get(name)])
    ).to.eql([]);
  });
});
