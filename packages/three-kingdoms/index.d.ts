import register, { Setting, mechanicsOf } from './register';
export declare const settings: readonly Setting[];
/** The setting of this id. */
export declare const settingOf: (id: string) => Setting;
export { mechanicsOf, register };
export type { Setting };
export default register;
