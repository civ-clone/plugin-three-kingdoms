// Writes pnpm-workspace.yaml, which is gitignored: run it before `pnpm install`, as CI does.
//
// - pnpm won't install a release until it's a day old, except our own (@civ-clone), which are often only minutes old.
//   The wait is strict: when no version older than a day fits, the install fails rather than take a newer one.
// - Every @civ-clone package this repository's package.json takes from GitHub is pinned there to a commit, and
//   overridden to that same commit here. Those packages name each other with no commit, so without the override a
//   package pinned here and the tip its neighbours ask for are both installed, and a class from one isn't a class from
//   the other.
const { readFileSync, writeFileSync } = require('fs'),
  { join } = require('path'),
  root = join(__dirname, '..'),
  { devDependencies } = JSON.parse(
    readFileSync(join(root, 'package.json'), 'utf8')
  ),
  pins = Object.entries(devDependencies).filter(([, spec]) =>
    spec.startsWith('github:')
  ),
  unpinned = pins.filter(([, spec]) => !/#[0-9a-f]{40}$/.test(spec));

if (unpinned.length > 0) {
  throw new Error(
    `Not pinned to a full commit: ${unpinned.map(([name]) => name).join(', ')}`
  );
}

writeFileSync(
  join(root, 'pnpm-workspace.yaml'),
  [
    'minimumReleaseAge: 1440',
    'minimumReleaseAgeStrict: true',
    'minimumReleaseAgeExclude:',
    "  - '@civ-clone/*'",
    'overrides:',
    ...pins.map(([name, spec]) => `  '${name}': ${spec}`),
    '',
  ].join('\n')
);
