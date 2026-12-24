import i18next from 'i18next';

// The Three Kingdoms scenario (civ-clone/web-renderer#2124): everything it adds that the page names.

// The four powers and their leaders. `name` is the adjective ("the Wei capital"), `nation` the power itself, and
//  `plural` its people.
i18next.addResources('en', 'civilization', {
  'Wei.name': 'Wei',
  'Wei.nation': 'Wei',
  'Wei.plural': 'Wei',
  'Shu.name': 'Shu',
  'Shu.nation': 'Shu',
  'Shu.plural': 'Shu',
  'Wu.name': 'Wu',
  'Wu.nation': 'Wu',
  'Wu.plural': 'Wu',
  'Hebei.name': 'Hebei',
  'Hebei.nation': 'Hebei',
  'Hebei.plural': 'Hebei',

  'Leader.CaoCao.name': 'Cao Cao',
  'Leader.LiuBei.name': 'Liu Bei',
  'Leader.SunQuan.name': 'Sun Quan',
  'Leader.YuanShao.name': 'Yuan Shao',
});

i18next.addResources('en', 'unit', {
  'Migrants.name': 'Migrants',
  'Halberdier.name': 'Halberdiers',
  'Crossbowman.name': 'Crossbowmen',
  'Lancer.name': 'Lancers',
  'TowerShip.name': 'Tower Ship',
});

i18next.addResources('en', 'city', {
  'Improvement.BeaconTower.name': 'Beacon Tower',
  'Improvement.AncestralShrine.name': 'Ancestral Shrine',
});

i18next.addResources('en', 'default', {
  // The rule set, wherever a game or a save is named by its rules.
  'PluginSet.three-kingdoms': 'Three Kingdoms',

  // The scenario itself, wherever scenarios are listed.
  'Scenario.three-kingdoms.name': 'Three Kingdoms',
  'Scenario.three-kingdoms.description':
    'China from 200 to 280: Cao Cao and Yuan Shao are at war for the north, while Sun Quan holds the lower Yangtze and Liu Bei the western basin. History is telescoped: the powers carry the names of the kingdoms their founders’ successors proclaimed between 220 and 229, and Liu Bei holds the west some years early.',

  // A game whose opening position couldn't be placed is ended before its first turn, for the reason
  //  `scenario-refused` (core-scenario's `endRefused`). A game that reaches its last year ends for the reason `date`,
  //  which the page words already.
  'GameOver.scenario-refused.title': 'The scenario could not be set up',
  'GameOver.scenario-refused.body':
    'The opening position could not be placed, so this game cannot be played. Start the scenario again with every one of its powers in the game.',

  // The game's last year (core-scenario's `scenario-ended`), for the window that ends it and the Hall of Fame.
  'GameOver.scenario-ended.title': 'The age of the Three Kingdoms is over',
  'GameOver.scenario-ended.body':
    'In {{year}} Jin has reunified the realm, and the age of the Three Kingdoms is over. {{leader}} of {{nation}} held out to the end.',
  'HallOfFame.reason.scenario-ended': 'Held out to 280',

  'Civilopedia.text.Migrants':
    'Households moved to new land, as the warlords of the period settled the displaced on farming colonies. Migrants found cities, and build roads, irrigation and mines. They eat one food a turn from their home city.',
  'Civilopedia.text.Halberdier':
    'Foot soldiers with the dagger-axe halberd, the common infantry of the age. Cheap, and at their best holding a city.',
  'Civilopedia.text.Crossbowman':
    'Foot soldiers with the crossbow, whose bronze trigger let ranks of conscripts shoot in volleys. They strike hard and stand badly when attacked.',
  'Civilopedia.text.Lancer':
    'Horsemen of the northern plains, who move two tiles a turn and strike hardest of all.',
  'Civilopedia.text.TowerShip':
    'A decked warship with fighting platforms above its hull, built for the great rivers and the coast. It carries three land units.',
  'Civilopedia.text.BeaconTower':
    'A tower whose fire by night and smoke by day pass word of an attack from city to city. It makes one unhappy citizen content.',
  'Civilopedia.text.AncestralShrine':
    'A hall where a family honours its forebears. It makes two unhappy citizens content.',
});
