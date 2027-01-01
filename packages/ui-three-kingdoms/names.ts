import plainText from '@civ-clone/ui-platform/lib/plainText';

/** An officer's name, by their id. */
export const officerName = (officer: string): string =>
  plainText(`ThreeKingdoms.officer.${officer}`, { defaultValue: officer });

/** A power's name, by its civilization's. */
export const nationName = (civilization: string): string =>
  plainText(`${civilization}.nation`, {
    ns: 'civilization',
    defaultValue: civilization,
  });

/** What is held, by its id. */
export const tokenName = (token: string): string =>
  plainText(`ThreeKingdoms.token.${token}`, { defaultValue: token });

export const unitName = (unit: string): string =>
  plainText(`${unit}.name`, { ns: 'unit', defaultValue: unit });

/** The scenario's own words. */
export const say = (
  key: string,
  values: { [value: string]: unknown } = {}
): string => plainText(`ThreeKingdoms.${key}`, values);
