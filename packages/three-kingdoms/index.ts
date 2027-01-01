import register, { mechanicsOf } from './register';

// The plugin loader imports this for its side effects, after Civilization's rules: everything goes into the default
//  game.
register();

export { mechanicsOf, register };
export default register;
