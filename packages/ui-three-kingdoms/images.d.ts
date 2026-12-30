// The page's bundler inlines a `.png` as a data URL, which a sprite can be (`PluginSprite`).
declare module '*.png' {
  const url: string;

  export default url;
}

// A `.jpg` it writes as a file of its own, and gives the name of, from beside the page's scripts.
declare module '*.jpg' {
  const url: string;

  export default url;
}
