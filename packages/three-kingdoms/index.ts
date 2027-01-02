import register, { CHINA, Setting, mechanicsOf } from './register';
import RED_CLIFFS from './redCliffs/setting';

// What a set's own package opens in a game: the whole of China, or a chapter of the campaign. Loading this package
//  registers nothing, as every set has it.
export const settings: readonly Setting[] = [CHINA, RED_CLIFFS];

/** The setting of this id. */
export const settingOf = (id: string): Setting => {
  const found = settings.find((setting) => setting.id === id);

  if (found === undefined) {
    throw new TypeError(`The Three Kingdoms has no setting '${id}'.`);
  }

  return found;
};

export { mechanicsOf, register };
export type { Setting };
export default register;
