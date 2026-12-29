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
//  that a city is still standing, or that anyone in the game has died. A blank line parts a text's paragraphs, which
//  the page sets one under another: what happened, then what is asked.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-wei-hold-the-river.title':
    'Hold the line at the Yellow River',
  'Objectives.three-kingdoms-wei-hold-the-river.story':
    'In 200 Yuan Shao brought the armies of four provinces south across the Yellow River, several times the number Cao Cao could put in the field.\n\nCao Cao gave ground as far as Guandu and held there from the autumn into the winter, with his grain running out.\n\nLet no rival hold Xuchang, Luoyang or Chenliu when 202 comes.',
  'Objectives.three-kingdoms-wei-hold-the-river.completed':
    'The line held.\n\nAt Guandu, in the tenth month of 200, Cao Cao burned the northern army’s grain at Wuchao and it broke up, and the north never again came south in such strength.',

  'Objectives.three-kingdoms-wei-take-ye.title': 'Take Ye',
  'Objectives.three-kingdoms-wei-take-ye.story':
    'Yuan Shao had named no heir, and by 203 his sons Yuan Tan and Yuan Shang were at war with each other.\n\nWhile Yuan Shang was away fighting his brother, Cao Cao crossed the river and laid siege to Ye, the family’s capital, ringing it with a ditch filled from the Zhang.\n\nTake Ye.',
  'Objectives.three-kingdoms-wei-take-ye.completed':
    'Ye has fallen.\n\nCao Cao took it in the autumn of 204 after half a year of siege, when the relieving army had been beaten off and a gate was opened from inside, and he made it his own seat in the north.',

  'Objectives.three-kingdoms-wei-take-nanpi.title': 'Take Nanpi',
  'Objectives.three-kingdoms-wei-take-nanpi.story':
    'Yuan Tan, the eldest son, had asked for Cao Cao’s help against his brother, and took cities for himself while Ye was under siege.\n\nCao Cao broke with him and followed him east to Nanpi, on the plain towards the sea.\n\nTake Nanpi.',
  'Objectives.three-kingdoms-wei-take-nanpi.completed':
    'Nanpi has fallen.\n\nCao Cao stormed it in the first month of 205 and Yuan Tan was killed as he fled, which left the whole of the plain north of the river in Cao Cao’s hands.',

  'Objectives.three-kingdoms-wei-unite-the-north.title': 'Unite the north',
  'Objectives.three-kingdoms-wei-unite-the-north.story':
    'The Yuan family still had followers: Gao Gan, a nephew, held the hill country of Bing behind its passes, and Yuan Shang and Yuan Xi had taken refuge with the Wuhuan beyond the frontier.\n\nLeave the north no city of its own: take Ye, Nanpi, Jinyang, Ji and Linzi.',
  'Objectives.three-kingdoms-wei-unite-the-north.completed':
    'The north is one realm.\n\nCao Cao took the passes of Bing in 206, and in 207 marched beyond the frontier and beat the Wuhuan at White Wolf Mountain; the last Yuan brothers fled to Liaodong, whose governor sent back their heads.',

  'Objectives.three-kingdoms-wei-march-south.title': 'March south',
  'Objectives.three-kingdoms-wei-march-south.story':
    'In 208 Cao Cao, now chancellor, turned on the south.\n\nJing surrendered to him without a battle and gave him a fleet on the Yangtze, with Sun Quan’s country downstream of it.\n\nTake any one of the cities Wu opened with.',
  'Objectives.three-kingdoms-wei-march-south.completed':
    'You have taken a city of Wu’s, which Cao Cao never did.\n\nIn the winter of 208 Sun Quan’s commanders and Liu Bei met his fleet at the Red Cliffs and burned it at its moorings, and he went back north with the river uncrossed.',
});

// The map's landmarks (`@civ-clone/three-kingdoms/landmarks`), by each one's id: its name, and nothing else.
//
// Each is written as a map letters it, with capitals and without "the", and is a name that takes "the" in a
//  sentence, so the page can write "the Yellow River" or "the Qinling Mountains" from any of them. That is why every
//  one ends in what it is (a river is "Han River" and not "the Han", a lake "Tai Lake" and not "Lake Tai"), bar
//  the Gulf of Tonkin, which begins with it.
//
// They are the names an English reader knows the places by. Several are later than the year 200: tools/china.js,
//  in the plugin's repository, says which, and what each was called then.
i18next.addResources('en', 'default', {
  'Landmarks.three-kingdoms-yellow-river.name': 'Yellow River',
  'Landmarks.three-kingdoms-wei-river.name': 'Wei River',
  'Landmarks.three-kingdoms-jing-river.name': 'Jing River',
  'Landmarks.three-kingdoms-luo-river.name': 'Luo River',
  'Landmarks.three-kingdoms-fen-river.name': 'Fen River',
  'Landmarks.three-kingdoms-zhang-river.name': 'Zhang River',
  'Landmarks.three-kingdoms-hutuo-river.name': 'Hutuo River',
  'Landmarks.three-kingdoms-huai-river.name': 'Huai River',
  'Landmarks.three-kingdoms-ying-river.name': 'Ying River',
  'Landmarks.three-kingdoms-si-river.name': 'Si River',
  'Landmarks.three-kingdoms-yangtze-river.name': 'Yangtze River',
  'Landmarks.three-kingdoms-min-river.name': 'Min River',
  'Landmarks.three-kingdoms-jialing-river.name': 'Jialing River',
  'Landmarks.three-kingdoms-han-river.name': 'Han River',
  'Landmarks.three-kingdoms-xiang-river.name': 'Xiang River',
  'Landmarks.three-kingdoms-gan-river.name': 'Gan River',
  'Landmarks.three-kingdoms-pearl-river.name': 'Pearl River',

  'Landmarks.three-kingdoms-qilian-mountains.name': 'Qilian Mountains',
  'Landmarks.three-kingdoms-qinling-mountains.name': 'Qinling Mountains',
  'Landmarks.three-kingdoms-daba-mountains.name': 'Daba Mountains',
  'Landmarks.three-kingdoms-taihang-mountains.name': 'Taihang Mountains',
  'Landmarks.three-kingdoms-yan-mountains.name': 'Yan Mountains',
  'Landmarks.three-kingdoms-dabie-mountains.name': 'Dabie Mountains',
  'Landmarks.three-kingdoms-wuyi-mountains.name': 'Wuyi Mountains',
  'Landmarks.three-kingdoms-nanling-mountains.name': 'Nanling Mountains',

  'Landmarks.three-kingdoms-tibetan-plateau.name': 'Tibetan Plateau',
  'Landmarks.three-kingdoms-loess-plateau.name': 'Loess Plateau',
  'Landmarks.three-kingdoms-ordos-plateau.name': 'Ordos Plateau',

  'Landmarks.three-kingdoms-hexi-corridor.name': 'Hexi Corridor',
  'Landmarks.three-kingdoms-guanzhong-plain.name': 'Guanzhong Plain',
  'Landmarks.three-kingdoms-north-china-plain.name': 'North China Plain',
  'Landmarks.three-kingdoms-hanzhong-basin.name': 'Hanzhong Basin',
  'Landmarks.three-kingdoms-sichuan-basin.name': 'Sichuan Basin',
  'Landmarks.three-kingdoms-nanyang-basin.name': 'Nanyang Basin',
  'Landmarks.three-kingdoms-jianghan-plain.name': 'Jianghan Plain',

  'Landmarks.three-kingdoms-qinghai-lake.name': 'Qinghai Lake',
  'Landmarks.three-kingdoms-dongting-lake.name': 'Dongting Lake',
  'Landmarks.three-kingdoms-poyang-lake.name': 'Poyang Lake',
  'Landmarks.three-kingdoms-chao-lake.name': 'Chao Lake',
  'Landmarks.three-kingdoms-tai-lake.name': 'Tai Lake',

  'Landmarks.three-kingdoms-bohai-sea.name': 'Bohai Sea',
  'Landmarks.three-kingdoms-yellow-sea.name': 'Yellow Sea',
  'Landmarks.three-kingdoms-east-china-sea.name': 'East China Sea',
  'Landmarks.three-kingdoms-south-china-sea.name': 'South China Sea',
  'Landmarks.three-kingdoms-gulf-of-tonkin.name': 'Gulf of Tonkin',
});
