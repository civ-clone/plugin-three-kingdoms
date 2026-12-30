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

// The storylines (`@civ-clone/three-kingdoms/objectives`), by each step's id: a title, the story shown while it is
//  the step in hand, and what is said once it is done. A step's city counts as taken when it is the player's or has
//  been destroyed, and one to be held is held when no other power has it, so nothing here says
//  that a city is still standing, or that anyone in the game has died. A blank line parts a text's paragraphs, which
//  the page sets one under another: what happened, then what is asked.
//
// Wei's, from the history of 200 to 208.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-wei-hold-the-river.title':
    'Hold the line at the Yellow River',
  'Objectives.three-kingdoms-wei-hold-the-river.story':
    'In 200 Yuan Shao brought the armies of four provinces south across the Yellow River, several times the number Cao Cao could put in the field. Cao Cao gave ground as far as Guandu and held there from the autumn into the winter, with his grain running out.\n\nLet no rival hold Xuchang, Luoyang or Chenliu when 202 comes.',
  'Objectives.three-kingdoms-wei-hold-the-river.completed':
    'The line held.\n\nAt Guandu, in the tenth month of 200, Cao Cao burned the northern army’s grain at Wuchao and it broke up, and the north never again came south in such strength.',

  'Objectives.three-kingdoms-wei-take-ye.title': 'Take Ye',
  'Objectives.three-kingdoms-wei-take-ye.story':
    'Yuan Shao had named no heir, and by 203 his sons Yuan Tan and Yuan Shang were at war with each other. While Yuan Shang was away fighting his brother, Cao Cao crossed the river and laid siege to Ye, the family’s capital, ringing it with a ditch filled from the Zhang.\n\nTake Ye.',
  'Objectives.three-kingdoms-wei-take-ye.completed':
    'Ye has fallen.\n\nCao Cao took it in the autumn of 204 after half a year of siege, when the relieving army had been beaten off and a gate was opened from inside, and he made it his own seat in the north.',

  'Objectives.three-kingdoms-wei-take-nanpi.title': 'Take Nanpi',
  'Objectives.three-kingdoms-wei-take-nanpi.story':
    'Yuan Tan, the eldest son, had asked for Cao Cao’s help against his brother, and took cities for himself while Ye was under siege. Cao Cao broke with him and followed him east to Nanpi, on the plain towards the sea.\n\nTake Nanpi.',
  'Objectives.three-kingdoms-wei-take-nanpi.completed':
    'Nanpi has fallen.\n\nCao Cao stormed it in the first month of 205 and Yuan Tan was killed as he fled, which left the whole of the plain north of the river in Cao Cao’s hands.',

  'Objectives.three-kingdoms-wei-unite-the-north.title': 'Unite the north',
  'Objectives.three-kingdoms-wei-unite-the-north.story':
    'The Yuan family still had followers: Gao Gan, a nephew, held the hill country of Bing behind its passes, and Yuan Shang and Yuan Xi had taken refuge with the Wuhuan beyond the frontier.\n\nLeave the north no city of its own: take Ye, Nanpi, Jinyang, Ji and Linzi.',
  'Objectives.three-kingdoms-wei-unite-the-north.completed':
    'The north is one realm.\n\nCao Cao took the passes of Bing in 206, and in 207 marched beyond the frontier and beat the Wuhuan at White Wolf Mountain; the last Yuan brothers fled to Liaodong, whose governor sent back their heads.',

  'Objectives.three-kingdoms-wei-march-south.title': 'March south',
  'Objectives.three-kingdoms-wei-march-south.story':
    'In 208 Cao Cao, now chancellor, turned on the south. Jing surrendered to him without a battle and gave him a fleet on the Yangtze, with Sun Quan’s country downstream of it.\n\nTake any one of the cities Wu opened with.',
  'Objectives.three-kingdoms-wei-march-south.completed':
    'You have taken a city of Wu’s, which Cao Cao never did.\n\nIn the winter of 208 Sun Quan’s commanders and Liu Bei met his fleet at the Red Cliffs and burned it at its moorings, and he went back north with the river uncrossed.',
});

// Hebei's: the war Yuan Shao began in 200. He lost it, so what is said of each step done is how it went for him.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-hebei-take-chenliu.title': 'Cross the river',
  'Objectives.three-kingdoms-hebei-take-chenliu.story':
    'By 199 Yuan Shao had destroyed Gongsun Zan and held all four provinces north of the Yellow River, with a son or a nephew over each of the three he did not govern himself. In 200 he brought them south against Cao Cao, whose first army had been raised at Chenliu.\n\nTake Chenliu.',
  'Objectives.three-kingdoms-hebei-take-chenliu.completed':
    'Chenliu has fallen, and the army is across the river.\n\nYuan Shao’s own crossing cost him his generals Yan Liang and Wen Chou, and he got no further than Guandu, where Cao Cao had dug in to the west of the city.',

  'Objectives.three-kingdoms-hebei-take-xuchang.title': 'Free the Emperor',
  'Objectives.three-kingdoms-hebei-take-xuchang.story':
    'The Emperor Xian had been at Xuchang since 196, and Cao Cao ruled in his name. With Cao Cao’s army pinned at Guandu, Yuan Shao’s adviser Xu You urged a dash for the city, to bring the Emperor away.\n\nTake Xuchang.',
  'Objectives.three-kingdoms-hebei-take-xuchang.completed':
    'Xuchang has fallen.\n\nYuan Shao would not hear of a dash for the city, and his adviser Xu You went over to Cao Cao and told him where the northern army kept its grain, which was burned at Wuchao.',

  'Objectives.three-kingdoms-hebei-take-luoyang.title':
    'Return to the old capital',
  'Objectives.three-kingdoms-hebei-take-luoyang.story':
    'In 190 the lords of the east chose Yuan Shao to lead their league against Dong Zhuo, who had seized the court. Dong Zhuo burned Luoyang, drove its people west to Chang’an, and left the capital of the Later Han in ashes.\n\nTake Luoyang.',
  'Objectives.three-kingdoms-hebei-take-luoyang.completed':
    'Luoyang has fallen.\n\nYuan Shao’s league broke up with its lords fighting each other, and it was Cao Cao’s son, Cao Pi, who made the city a capital again in 220.',

  'Objectives.three-kingdoms-hebei-win-the-central-plains.title':
    'Win the Central Plains',
  'Objectives.three-kingdoms-hebei-win-the-central-plains.story':
    'When the league was formed Yuan Shao told Cao Cao what he would do if it failed: hold the north with the river before him, gather the horsemen of the frontier, and turn south to contend for the realm.\n\nLeave Wei no city it opened with: take Xuchang, Luoyang, Chenliu, Xiapi and Wancheng.',
  'Objectives.three-kingdoms-hebei-win-the-central-plains.completed':
    'The Central Plains are won.\n\nYuan Shao died in the summer of 202 with nothing south of the river to show for the war, and his sons fought each other for what he left until Cao Cao had all of it.',

  'Objectives.three-kingdoms-hebei-take-jianye.title': 'Cross the Yangtze',
  'Objectives.three-kingdoms-hebei-take-jianye.story':
    'The lower Yangtze belonged to the Sun family. Sun Ce had won it in a few years’ fighting and was killed in 200, the year of Guandu, and his brother Sun Quan was eighteen when he took his place.\n\nTake Jianye.',
  'Objectives.three-kingdoms-hebei-take-jianye.completed':
    'Jianye has fallen, and the south lies open.\n\nNo army of the north took the city until 280, when Jin’s fleet came down the Yangtze and the last ruler of Wu surrendered.',
});

// Shu's: the plan Zhuge Liang gave Liu Bei in 207, and what came of it.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-shu-settle-the-west.title': 'Settle the west',
  'Objectives.three-kingdoms-shu-settle-the-west.story':
    'Zhuge Liang’s advice to Liu Bei was to make the west his base: the basin of Yi, walled in by mountains, with a thousand li of rich fields. He was to govern it well, win over the peoples of its hills, and wait.\n\nHave seven cities.',
  'Objectives.three-kingdoms-shu-settle-the-west.completed':
    'The west is settled.\n\nLiu Bei took Chengdu in 214, and after his death Zhuge Liang marched into the far south in 225 and brought it to obedience.',

  'Objectives.three-kingdoms-shu-hold-hanzhong.title': 'Hold Hanzhong',
  'Objectives.three-kingdoms-shu-hold-hanzhong.story':
    'Hanzhong, the valley of the upper Han, is the gate between the west and the north, and one of Liu Bei’s officers warned Zhuge Liang that without it there would be no west to hold. Nanzheng is its chief city.\n\nLet no rival hold Nanzheng when 210 comes.',
  'Objectives.three-kingdoms-shu-hold-hanzhong.completed':
    'The gate is shut.\n\nLiu Bei fought two years for Hanzhong until his general Huang Zhong killed Cao Cao’s commander at Mount Dingjun in 219, and that autumn he took the title of King of Hanzhong.',

  'Objectives.three-kingdoms-shu-raise-the-crossbows.title':
    'Raise the crossbows',
  'Objectives.three-kingdoms-shu-raise-the-crossbows.story':
    'Shu was the smallest of the three kingdoms, and had to make its soldiers count. Zhuge Liang drilled them himself, and improved the crossbow so that it shot a sheaf of iron bolts at once.\n\nHave four units of Crossbowmen, which need Iron Working.',
  'Objectives.three-kingdoms-shu-raise-the-crossbows.completed':
    'The crossbows are ready.\n\nIn 231, as Zhuge Liang fell back from Mount Qi, the Wei general Zhang He came after him and was shot dead in an ambush of archers and crossbowmen.',

  'Objectives.three-kingdoms-shu-take-wancheng.title': 'Take Wancheng',
  'Objectives.three-kingdoms-shu-take-wancheng.story':
    'The second half of Zhuge Liang’s plan was to strike north by two roads when the realm was in turmoil. One army was to march on Wancheng and Luoyang, and Liu Bei himself was to come out through the Qinling passes.\n\nTake Wancheng.',
  'Objectives.three-kingdoms-shu-take-wancheng.completed':
    'Wancheng has fallen, and the road to Luoyang is open.\n\nGuan Yu came near it in 219, when he drowned an army of Cao Cao’s in the floods at Fancheng, but Sun Quan’s men took Jing behind him, and he was caught and killed.',

  'Objectives.three-kingdoms-shu-take-luoyang.title': 'Restore the Han',
  'Objectives.three-kingdoms-shu-take-luoyang.story':
    'Liu Bei claimed descent from the Han emperors. When Cao Pi put an end to their dynasty in 220 he took up its name, and in 227 Zhuge Liang wrote to his heir that the north must be won and the Han brought back to its old capital.\n\nTake Luoyang.',
  'Objectives.three-kingdoms-shu-take-luoyang.completed':
    'Luoyang has fallen, and the usurpers have lost the old capital of the Han.\n\nZhuge Liang marched north five times and never came within sight of it, and died in camp on the Wuzhang Plains in 234.',
});

// Wu's: Sun Quan from 200 to 230.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-wu-settle-the-south.title': 'Settle the south',
  'Objectives.three-kingdoms-wu-settle-the-south.story':
    'In 200 Sun Ce was dying of an assassin’s wound, and gave his seal to his brother Sun Quan, who was eighteen. Only part of the country south of the Yangtze obeyed him: the hills belonged to the Shanyue, and some of his own officers were ready to leave.\n\nHave seven cities.',
  'Objectives.three-kingdoms-wu-settle-the-south.completed':
    'The south is settled.\n\nSun Quan sent his generals into the hills year after year, and settled the people they brought down on the plains, as farmers and as soldiers.',

  'Objectives.three-kingdoms-wu-hold-the-yangtze.title': 'Hold the Yangtze',
  'Objectives.three-kingdoms-wu-hold-the-yangtze.story':
    'In 208 Cao Cao took Jing and its fleet, and wrote to Sun Quan that he would come hunting with him in Wu. Most of the court was for surrender, but at Chaisang Lu Su and Zhou Yu persuaded Sun Quan to fight.\n\nLet no rival hold Jianye or Chaisang when 208 comes.',
  'Objectives.three-kingdoms-wu-hold-the-yangtze.completed':
    'The river is held.\n\nIn the winter of 208 Zhou Yu and Liu Bei met Cao Cao’s fleet at the Red Cliffs, where Huang Gai sailed in as if to desert, with ships full of oiled reeds, and set it alight at its moorings.',

  'Objectives.three-kingdoms-wu-build-the-fleet.title': 'Build the fleet',
  'Objectives.three-kingdoms-wu-build-the-fleet.story':
    'Wu’s wall was the Yangtze, and its strength was its ships. In 213 Cao Cao came down to the river again at Ruxu, saw how well Sun Quan’s fleet and camps were ordered, and went home.\n\nHave three Tower Ships: Shanyin can build them for the sea, while those of Wuxian and Chaisang can sail only their lakes.',
  'Objectives.three-kingdoms-wu-build-the-fleet.completed':
    'The fleet is built.\n\nIn 230 Sun Quan sent ten thousand men to sea to look for the islands of Yizhou and Danzhou, and they reached Yizhou, which was probably Taiwan.',

  'Objectives.three-kingdoms-wu-take-baidi.title': 'Close the gorges',
  'Objectives.three-kingdoms-wu-take-baidi.story':
    'Whoever holds the west can come down the Yangtze on the current, through the gorges that Baidi guards. Sun Quan took Jing from Guan Yu in 219, and in 221 Liu Bei came that way with an army to take it back.\n\nTake Baidi.',
  'Objectives.three-kingdoms-wu-take-baidi.completed':
    'Baidi has fallen, and the gorges are closed.\n\nIn 222 Lu Xun burned Liu Bei’s camps at Yiling and drove him back to Baidi, but went no further, with Wei’s armies gathering behind him.',

  'Objectives.three-kingdoms-wu-take-xiapi.title': 'Strike north',
  'Objectives.three-kingdoms-wu-take-xiapi.story':
    'Sun Quan once asked his general Lü Meng whether to take Xu, the province north of the Huai, whose chief city was Xiapi. Lü Meng told him that it would fall easily, but that it was open country, made for the northern cavalry, and could not be held.\n\nTake Xiapi.',
  'Objectives.three-kingdoms-wu-take-xiapi.completed':
    'Xiapi has fallen, which Sun Quan never attempted.\n\nHe took Lü Meng’s advice and turned on Jing instead, and though he led armies against Hefei, on the way to the Huai, again and again, he never took it.',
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
