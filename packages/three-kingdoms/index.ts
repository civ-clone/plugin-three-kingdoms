import register from './register';

// The plugin loader imports this for its side effects, after Civilization's rules: everything goes into the default
//  game.
register();

export { register };
export default register;
