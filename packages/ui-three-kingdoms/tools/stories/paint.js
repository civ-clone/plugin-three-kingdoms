// Paints the storylines' pictures, `art/stories/<scene>.jpg`: original art, made by these scripts, MIT licensed with the
//  package. They are painted by a browser, as that has the canvas: Chrome, found where `CHROME` says or where macOS
//  keeps it, run headless on a page of its own. The writing is in the system's Kaiti or Songti, so on a machine
//  without them it is drawn in another face. macOS's `sips` makes the `.jpg`s.
//
//   node tools/stories/paint.js              every scene
//   node tools/stories/paint.js red-cliffs   those named
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const vm = require('vm');

const chrome =
    process.env.CHROME ??
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  scripts = ['ink.js', 'scenes.js'].map((file) =>
    fs.readFileSync(path.join(__dirname, file), 'utf8')
  ),
  scenes = vm.runInNewContext(`${scripts.join('\n')}\nObject.keys(SCENES)`),
  asked = process.argv.slice(2),
  unknown = asked.filter((scene) => !scenes.includes(scene)),
  out = path.join(__dirname, '../../art/stories'),
  work = fs.mkdtempSync(path.join(os.tmpdir(), 'paint-stories-'));

if (unknown.length > 0) {
  throw new Error(`There is no scene called ${unknown.join(' or ')}.`);
}

for (const scene of asked.length > 0 ? asked : scenes) {
  const page = path.join(work, `${scene}.html`),
    shot = path.join(work, `${scene}.png`);

  fs.writeFileSync(
    page,
    `<!doctype html><meta charset="utf-8"><style>*{margin:0}canvas{display:block;width:1280px;height:512px}</style><canvas></canvas><script>${scripts.join(
      '\n'
    )}\nSCENES['${scene}'](document.querySelector('canvas'));</script>`
  );
  execFileSync(
    chrome,
    [
      '--headless',
      '--hide-scrollbars',
      '--window-size=1280,512',
      '--virtual-time-budget=8000',
      `--user-data-dir=${path.join(work, 'profile')}`,
      `--screenshot=${shot}`,
      `file://${page}`,
    ],
    { stdio: 'ignore' }
  );
  execFileSync(
    'sips',
    [
      '-s',
      'format',
      'jpeg',
      '-s',
      'formatOptions',
      '72',
      shot,
      '--out',
      path.join(out, `${scene}.jpg`),
    ],
    { stdio: 'ignore' }
  );
  console.log(scene);
}

fs.rmSync(work, { recursive: true });
