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
export const whyText = ({ reason, enemy, more }: ToldWhyCutOff): string => {
  if (reason !== 'blocked') {
    return say(`supply.why.${reason}`);
  }

  const first =
    enemy === null
      ? say('supply.why.unseen')
      : say(enemy.city === null ? 'supply.why.army' : 'supply.why.city', {
          city: enemy.city ?? '',
          nation: nationName(enemy.civilization),
          where: whereText(enemy),
        });

  return more > 0
    ? `${first} ${say('supply.why.more', { count: more })}`
    : first;
};

/** What would bring it back, the surest first, or null where there is nothing to do. */
export const fixText = ({
  reason,
  enemy,
  nearest,
  depot,
}: ToldWhyCutOff): string | null => {
  const ways = [
    reason === 'blocked'
      ? say(
          enemy === null
            ? 'supply.fix.unseen'
            : enemy.city === null
            ? 'supply.fix.army'
            : 'supply.fix.city'
        )
      : reason === 'no-way' || reason === 'no-city'
      ? say(`supply.fix.${reason}`)
      : null,
    depot === null
      ? null
      : say('supply.fix.depot', { where: whereText(depot) }),
    nearest === null ||
    (depot !== null &&
      depot.tiles === nearest.tiles &&
      depot.way === nearest.way)
      ? null
      : say('supply.fix.back', { where: whereText(nearest) }),
  ].filter((way): way is string => way !== null);

  return ways.length === 0 ? null : ways.join(' ');
};
