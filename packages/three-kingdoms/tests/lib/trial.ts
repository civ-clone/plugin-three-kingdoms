// mulberry32, as play.ts has it: before any engine module is loaded, as the engine's own seed is taken then.
let seed = Number(process.env.THREE_KINGDOMS_SEED ?? 1) >>> 0;
Math.random = (): number => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// The harness's game, with what happened to the officers counted.
const { instance: engine } = require('@civ-clone/core-engine/Engine');
const counts: Record<string, number> = {}, log: string[] = [];
let turn = 0;
engine.on('turn:start', () => void turn++);
['posted','captured','escaped','killed','released','turned','relieved','lordless'].forEach((what) => engine.on(`officer:${what}`, (o: any, p: any) => {
  counts[what] = (counts[what] ?? 0) + 1;
  if (!['posted','relieved','escaped'].includes(what)) log.push(`${turn} ${o.officer()} ${what} ${p?.civilization?.().constructor.name ?? ''}${what==='turned' ? ' with '+(o.unit() ? 'army' : o.city() ? 'city '+o.city().name() : 'nobody') : ''}`);
}));
const supplyCounts: Record<string, number> = {}, longest: Record<number, number> = {};
['short','restored','depot-taken'].forEach((w) => engine.on(`supply:${w}`, (u: any, n: any) => { supplyCounts[w] = (supplyCounts[w] ?? 0) + 1; if (w === 'short') longest[n] = (longest[n] ?? 0) + 1; }));
const named = (p: any) => p?.civilization?.().constructor.name;
['made','ended','betrayed','joined-war'].forEach((w) => engine.on(`alliance:${w}`, (a: any, b: any, c: any) => log.push(`${turn} ALLY ${w} ${[a, b, c].filter(Boolean).map(named).join(' ')}`)));
['taken','moved','lost'].forEach((w) => engine.on(`held-token:${w}`, (t: any, b: any) => log.push(`${turn} EMPEROR ${w} ${named(t.player())} at ${t.city()?.name()}${b ? ' from ' + named(b) : ''}`)));
process.on('exit', () => {
  const { defaultGame: g } = require('@civ-clone/core-game/defaultGame'), { officers } = require('@civ-clone/base-officer');
  const all = g.extension(officers).entries();
  const depots = g.tileImprovements.entries().filter((i: any) => i.constructor.name === 'Depot').map((d: any) => `${d.player().civilization().constructor.name}@${d.tile().x()},${d.tile().y()}`);
  process.stderr.write(JSON.stringify({ supplyCounts, longest, depots, counts, left: all.map((o: any) => [o.officer(), o.player()?.civilization().constructor.name, o.captor() ? 'captive' : o.unit() ? 'army' : o.city() ? 'city' : 'idle', o.loyalty()].join(':')) }) + '\n' + log.join('\n') + '\n');
});
require('./play');
