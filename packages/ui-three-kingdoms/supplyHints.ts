import { nationName, say } from './names';
import type { Off, ToldWhyCutOff } from './told';

// What a person is told of an army that is cut off: why, and what to do about it, from what the worker sends of it.

// `3 tiles north-west`, or `3 tiles away` on a grid with no compass.
const whereText = ({ tiles, way }: Off): string =>
  say('supply.off', {
    count: tiles,
    way: say(way === null ? 'supply.away' : `supply.way.${way}`),
  });

/** Why it is cut off: `Wei’s army is in the way, 3 tiles east.` */
export const whyText = ({
  reason,
  enemy,
  more,
  unseen,
}: ToldWhyCutOff): string =>
  reason !== 'blocked'
    ? say(`supply.why.${reason}`)
    : enemy === null
    ? say('supply.why.unseen')
    : [
        say(`supply.why.${enemy.kind}`, {
          city: enemy.city,
          nation: nationName(enemy.civilization),
          where: whereText(enemy),
        }),
        ...(more > 0 ? [say('supply.why.more', { count: more })] : []),
        ...(unseen ? [say('supply.why.unseen-too')] : []),
      ].join(' ');

/** What would bring it back, the surest first, or null where there is nothing to do. */
export const fixText = ({
  reason,
  enemy,
  nearest,
  depot,
}: ToldWhyCutOff): string | null => {
  const ways = [
    reason === 'blocked'
      ? say(`supply.fix.${enemy?.kind ?? 'unseen'}`)
      : reason === 'no-way' || reason === 'no-city'
      ? say(`supply.fix.${reason}`)
      : null,
    depot === null
      ? null
      : say('supply.fix.build', { where: whereText(depot) }),
    nearest === null ||
    (depot !== null &&
      depot.tiles === nearest.tiles &&
      depot.way === nearest.way)
      ? null
      : say('supply.fix.back', { where: whereText(nearest) }),
  ].filter((way): way is string => way !== null);

  return ways.length === 0 ? null : ways.join(' ');
};
