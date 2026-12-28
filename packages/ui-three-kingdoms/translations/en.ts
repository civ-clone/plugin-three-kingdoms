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
  //  `scenario-refused` (core-scenario's `endRefused`).
  'GameOver.scenario-refused.title': 'The scenario could not be set up',
  'GameOver.scenario-refused.body':
    'The opening position could not be placed, so this game cannot be played. Start the scenario again with every one of its powers in the game.',

  // The game's last year (core-scenario's `scenario-ended`), for the window that ends it and the Hall of Fame.
  'GameOver.scenario-ended.title': 'The age of the Three Kingdoms is over',
  'GameOver.scenario-ended.body':
    'In {{year}} Jin has reunified the realm, and the age of the Three Kingdoms is over. {{leader}} of {{nation}} held out to the end.',
  // The page gives this one nothing to put in, so the year is written out.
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

// Wei's storyline (`@civ-clone/three-kingdoms/objectives`), by each step's id: a title, the story shown while it is
//  the step in hand, and what is said once it is done. From the history of 200 to 208. A step's city counts as taken
//  when it is Wei's or has been destroyed, and the first step's when no other power holds it, so nothing here says
//  that a city is still standing, or that anyone in the game has died.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-wei-hold-the-river.title':
    'Hold the line at the Yellow River',
  'Objectives.three-kingdoms-wei-hold-the-river.story':
    'In 200 Yuan Shao brought the armies of four provinces south across the Yellow River, several times the number Cao Cao could put in the field. Cao Cao gave ground as far as Guandu and held there from the autumn into the winter, with his grain running out. Let no rival hold Xuchang, Luoyang or Chenliu when 202 comes.',
  'Objectives.three-kingdoms-wei-hold-the-river.completed':
    'The line held. At Guandu, in the tenth month of 200, Cao Cao burned the northern army’s grain at Wuchao and it broke up, and the north never again came south in such strength.',

  'Objectives.three-kingdoms-wei-take-ye.title': 'Take Ye',
  'Objectives.three-kingdoms-wei-take-ye.story':
    'Yuan Shao had named no heir, and by 203 his sons Yuan Tan and Yuan Shang were at war with each other. While Yuan Shang was away fighting his brother, Cao Cao crossed the river and laid siege to Ye, the family’s capital, ringing it with a ditch filled from the Zhang. Take Ye.',
  'Objectives.three-kingdoms-wei-take-ye.completed':
    'Ye has fallen. Cao Cao took it in the autumn of 204 after half a year of siege, when the relieving army had been beaten off and a gate was opened from inside, and he made it his own seat in the north.',

  'Objectives.three-kingdoms-wei-take-nanpi.title': 'Take Nanpi',
  'Objectives.three-kingdoms-wei-take-nanpi.story':
    'Yuan Tan, the eldest son, had asked for Cao Cao’s help against his brother, and took cities for himself while Ye was under siege. Cao Cao broke with him and followed him east to Nanpi, on the plain towards the sea. Take Nanpi.',
  'Objectives.three-kingdoms-wei-take-nanpi.completed':
    'Nanpi has fallen. Cao Cao stormed it in the first month of 205 and Yuan Tan was killed as he fled, which left the whole of the plain north of the river in Cao Cao’s hands.',

  'Objectives.three-kingdoms-wei-unite-the-north.title': 'Unite the north',
  'Objectives.three-kingdoms-wei-unite-the-north.story':
    'The Yuan family still had followers: Gao Gan, a nephew, held the hill country of Bing behind its passes, and Yuan Shang and Yuan Xi had taken refuge with the Wuhuan beyond the frontier. Leave the north no city of its own: take Ye, Nanpi, Jinyang, Ji and Linzi.',
  'Objectives.three-kingdoms-wei-unite-the-north.completed':
    'The north is one realm. Cao Cao took the passes of Bing in 206, and in 207 marched beyond the frontier and beat the Wuhuan at White Wolf Mountain; the last Yuan brothers fled to Liaodong, whose governor sent back their heads.',

  'Objectives.three-kingdoms-wei-march-south.title': 'March south',
  'Objectives.three-kingdoms-wei-march-south.story':
    'In 208 Cao Cao, now chancellor, turned on the south. Jing surrendered to him without a battle and gave him a fleet on the Yangtze, with Sun Quan’s country downstream of it. Take any one of the cities Wu opened with.',
  'Objectives.three-kingdoms-wei-march-south.completed':
    'You have taken a city of Wu’s, which Cao Cao never did. In the winter of 208 Sun Quan’s commanders and Liu Bei met his fleet at the Red Cliffs and burned it at its moorings, and he went back north with the river uncrossed.',
});
