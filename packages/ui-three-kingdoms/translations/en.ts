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
  'Refugees.name': 'Refugees',
  'FireBoat.name': 'Fire Boat',
});

i18next.addResources('en', 'city', {
  'Improvement.BeaconTower.name': 'Beacon Tower',
  'Improvement.AncestralShrine.name': 'Ancestral Shrine',
});

i18next.addResources('en', 'default', {
  // The rule set, wherever a game or a save is named by its rules.
  'PluginSet.three-kingdoms': 'Three Kingdoms',

  'PluginSet.three-kingdoms-red-cliffs': '208: Red Cliffs',

  // The scenario itself, wherever scenarios are listed.
  'Scenario.three-kingdoms.name': 'Three Kingdoms',
  'Scenario.three-kingdoms.description':
    'China from 200 to 280: Cao Cao and Yuan Shao are at war for the north, while Sun Quan holds the lower Yangtze and Liu Bei the western basin. History is telescoped: the powers carry the names of the kingdoms their founders’ successors proclaimed between 220 and 229, and Liu Bei holds the west some years early.',

  'Scenario.three-kingdoms-red-cliffs.name': 'Red Cliffs',
  'Scenario.three-kingdoms-red-cliffs.description':
    'October 208 to September 209: Liu Bei’s flight down the Han, the alliance with Sun Quan, the fire on the river, and the four commanderies of the south.',

  // A game whose opening position couldn't be placed is ended before its first turn, for the reason
  //  `scenario-refused` (core-scenario's `endRefused`).
  'GameOver.scenario-refused.title': 'The scenario could not be set up',
  'GameOver.scenario-refused.body':
    'The opening position could not be placed, so this game cannot be played. Start the scenario again with every one of its powers in the game.',

  // The game's last year (core-scenario's `scenario-ended`), for the window that ends it and the Hall of Fame.
  'GameOver.scenario-ended.title': 'The age of the Three Kingdoms is over',
  'GameOver.scenario-ended.body':
    'In {{year}} Jin has reunified the realm, and the age of the Three Kingdoms is over. {{leader}} of {{nation}} held out to the end.',
  // The ends of a chapter, wherever they are said other than by the campaign.
  'GameOver.three-kingdoms-red-cliffs-won.title': 'The chapter is won',
  'GameOver.three-kingdoms-red-cliffs-won.body':
    '{{leader}} has somewhere to stand at last.',
  'GameOver.three-kingdoms-red-cliffs-lost.title': 'The chapter is lost',
  'GameOver.three-kingdoms-red-cliffs-lost.body':
    'What {{leader}} had to do cannot be done now.',
  'HallOfFame.reason.three-kingdoms-red-cliffs-won': 'Won at Red Cliffs',
  'HallOfFame.reason.three-kingdoms-red-cliffs-lost': 'Lost at Red Cliffs',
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
  'Civilopedia.text.Refugees':
    'People who followed Liu Bei south in 208 sooner than live under Cao Cao: farmers, townsfolk and their families, with what they could carry or put on a cart.\n\nThey cannot fight, and any soldiers who reach them take them. Brought to one of our towns they settle there, or pay 25 gold where it is full.',
  'Civilopedia.text.FireBoat':
    'A small boat loaded with dry reeds and firewood soaked in oil, under a cloth, with iron spikes on its bow to hold whatever it runs into. Huang Gai led ten or more of them against Cao Cao’s ships in the winter of 208.\n\nIt is lit where it is, and the wind takes it: so it has to lie beside the ships it is meant for, on the side the wind comes from. Fire goes from ship to ship, furthest where they are moored close together, and doesn’t ask whose they are.',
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
    'Wu has lost a city, as it never did to Cao Cao.\n\nIn the winter of 208 Sun Quan’s commanders and Liu Bei met his fleet at the Red Cliffs and burned it at its moorings, and he went back north with the river uncrossed.',
});

// Hebei's: the war Yuan Shao began in 200. He lost it, so what is said of each step done is how it went for him.
i18next.addResources('en', 'default', {
  'Objectives.three-kingdoms-hebei-take-chenliu.title': 'Cross the river',
  'Objectives.three-kingdoms-hebei-take-chenliu.story':
    'By 199 Yuan Shao had destroyed Gongsun Zan and held all four provinces north of the Yellow River, with a son or a nephew over each of the three he did not govern himself. In 200 he brought them south against Cao Cao, whose first army had been raised at Chenliu.\n\nTake Chenliu.',
  'Objectives.three-kingdoms-hebei-take-chenliu.completed':
    'Chenliu has fallen, and the way across the river is open.\n\nYuan Shao’s own crossing cost him his generals Yan Liang and Wen Chou, and he got no further than Guandu, where Cao Cao had dug in to the west of the city.',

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

  'Landmarks.three-kingdoms-wu-mountains.name': 'Wu Mountains',
  'Landmarks.three-kingdoms-luoxiao-mountains.name': 'Luoxiao Mountains',

  'Landmarks.three-kingdoms-yunmeng-marsh.name': 'Yunmeng Marsh',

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

// The officers, alliances, supply lines and Emperor (`showMechanics.ts`).
const nation = '$t({{civilization}}.nation, { "ns": "civilization" })',
  other = '$t({{other}}.nation, { "ns": "civilization" })',
  officer = '$t(ThreeKingdoms.officer.{{officer}}, { "ns": "default" })',
  share = 'number(style: percent; maximumFractionDigits: 0)';

i18next.addResources('en', 'default', {
  'ThreeKingdoms.officer.xiahou-dun': 'Xiahou Dun',
  'ThreeKingdoms.officer.cao-ren': 'Cao Ren',
  'ThreeKingdoms.officer.zhang-liao': 'Zhang Liao',
  'ThreeKingdoms.officer.xu-huang': 'Xu Huang',
  'ThreeKingdoms.officer.xun-yu': 'Xun Yu',
  'ThreeKingdoms.officer.guo-jia': 'Guo Jia',
  'ThreeKingdoms.officer.cheng-yu': 'Cheng Yu',
  'ThreeKingdoms.officer.yan-liang': 'Yan Liang',
  'ThreeKingdoms.officer.wen-chou': 'Wen Chou',
  'ThreeKingdoms.officer.zhang-he': 'Zhang He',
  'ThreeKingdoms.officer.gao-lan': 'Gao Lan',
  'ThreeKingdoms.officer.tian-feng': 'Tian Feng',
  'ThreeKingdoms.officer.ju-shou': 'Ju Shou',
  'ThreeKingdoms.officer.xu-you': 'Xu You',
  'ThreeKingdoms.officer.guan-yu': 'Guan Yu',
  'ThreeKingdoms.officer.zhang-fei': 'Zhang Fei',
  'ThreeKingdoms.officer.zhao-yun': 'Zhao Yun',
  'ThreeKingdoms.officer.mi-zhu': 'Mi Zhu',
  'ThreeKingdoms.officer.jian-yong': 'Jian Yong',
  'ThreeKingdoms.officer.sun-qian': 'Sun Qian',
  'ThreeKingdoms.officer.zhou-yu': 'Zhou Yu',
  'ThreeKingdoms.officer.cheng-pu': 'Cheng Pu',
  'ThreeKingdoms.officer.huang-gai': 'Huang Gai',
  'ThreeKingdoms.officer.taishi-ci': 'Taishi Ci',
  'ThreeKingdoms.officer.lu-su': 'Lu Su',
  'ThreeKingdoms.officer.zhang-zhao': 'Zhang Zhao',
  'ThreeKingdoms.officer.zhuge-liang': 'Zhuge Liang',
  'ThreeKingdoms.officer.cao-chun': 'Cao Chun',
  'ThreeKingdoms.officer.jia-xu': 'Jia Xu',
  'ThreeKingdoms.officer.huang-zhong': 'Huang Zhong',
  'ThreeKingdoms.officer.wei-yan': 'Wei Yan',
  'ThreeKingdoms.officer.gan-ning': 'Gan Ning',

  'ThreeKingdoms.token.emperor': 'The Emperor',

  'ThreeKingdoms.not-now': 'We can only give orders on our own turn.',

  'ThreeKingdoms.officers.title': 'Officers',
  'ThreeKingdoms.officers.intro':
    'An officer can lead an army or govern a city. Choose one to send them somewhere, or to ask them to join us.',
  'ThreeKingdoms.officers.none': 'Nobody serves us.',
  'ThreeKingdoms.officers.name': 'Name',
  'ThreeKingdoms.officers.command': 'Command',
  'ThreeKingdoms.officers.governance': 'Governance',
  'ThreeKingdoms.officers.guile': 'Guile',
  'ThreeKingdoms.officers.loyalty': 'Loyalty',
  'ThreeKingdoms.officers.post': 'Post',
  'ThreeKingdoms.officers.serves': 'Serves',
  'ThreeKingdoms.officers.price': 'Cost to ask',
  'ThreeKingdoms.officers.chance': 'Chance',
  'ThreeKingdoms.officers.captives': 'Our captives',
  'ThreeKingdoms.officers.others': 'Others who might join us',
  'ThreeKingdoms.officers.nobody': 'Nobody',
  'ThreeKingdoms.officers.no-post': 'None',
  'ThreeKingdoms.officers.held-by': 'Held by {{captor}}',
  'ThreeKingdoms.officers.governor-of': 'Governor of {{city}}',
  'ThreeKingdoms.officers.leads-in_one': '{{unit}} in {{city}}',
  'ThreeKingdoms.officers.leads-in_other':
    '{{unit}} in {{city}} ({{count, number}} units there)',
  'ThreeKingdoms.officers.leads-afield_one': '{{unit}} in the field',
  'ThreeKingdoms.officers.leads-afield_other':
    '{{unit}} in the field ({{count, number}} units there)',
  'ThreeKingdoms.officers.share': `{{share, ${share}}}`,
  'ThreeKingdoms.officers.command-does': `{{value, number}}: units with them or beside them fight {{share, ${share}}} stronger`,
  'ThreeKingdoms.officers.governance-does': `{{value, number}}: a city they govern makes {{share, ${share}}} more`,
  'ThreeKingdoms.officers.guile-does':
    '{{value, number}}: helps us win over others’ officers',
  'ThreeKingdoms.officers.idle':
    'With no post, an officer grows less loyal each turn.',
  'ThreeKingdoms.officers.held':
    'They can do nothing for us until their captor lets them go, or they join them.',
  'ThreeKingdoms.officers.nowhere':
    'There is no other post for them in this city.',
  'ThreeKingdoms.officers.nowhere-yet':
    'They can be sent to any of our cities next turn.',
  'ThreeKingdoms.officers.elsewhere':
    'To send them to another city, relieve them of their post now, and give them a new one from next turn.',
  'ThreeKingdoms.officers.nowhere-afield':
    'In the field, an officer can only move to another unit on the same tile. Bring the army into a city to send them elsewhere.',
  'ThreeKingdoms.officers.send-to': 'Send them to',
  'ThreeKingdoms.officers.in-charge': 'In charge now',
  'ThreeKingdoms.officers.call-back': 'Relieve them of their post',
  'ThreeKingdoms.officers.price-of':
    '{{price, number}} gold (we have {{gold, number}})',
  'ThreeKingdoms.officers.asking':
    'Our most cunning officer does the asking. The gold is spent whether or not they agree, and the units or city they lead may come with them.',
  'ThreeKingdoms.officers.asking-captive':
    'A captive’s loyalty wears away, which makes them easier to win over.',
  'ThreeKingdoms.officers.asked': 'They can’t be asked again this turn.',
  'ThreeKingdoms.officers.ask': 'Ask them to join us ({{price, number}} gold)',
  'ThreeKingdoms.officers.release': 'Let them go',
  'ThreeKingdoms.officers.release-title': 'Let {{officer}} go?',
  'ThreeKingdoms.officers.release-body':
    'They will go back to whoever they serve, more loyal than before.',
  'ThreeKingdoms.officers.release-body-lordless':
    'They serve nobody, and anyone may ask them to join.',
  'ThreeKingdoms.officers.commander': 'Commander',
  'ThreeKingdoms.officers.governor': 'Governor',
  'ThreeKingdoms.officers.no-governor': 'Nobody governs this city.',
  'ThreeKingdoms.officers.governs': `+{{share, ${share}}} production, gold and research`,

  'ThreeKingdoms.alliances.title': 'Alliances',
  'ThreeKingdoms.alliances.intro':
    'Allies call each other to war when they are attacked, and supply each other’s armies. Choose a power to ask for an alliance, or to answer one.',
  'ThreeKingdoms.alliances.none': 'We haven’t met any other powers.',
  'ThreeKingdoms.alliances.power': 'Power',
  'ThreeKingdoms.alliances.relation': 'With us',
  'ThreeKingdoms.alliances.allies': 'Allies',
  'ThreeKingdoms.alliances.news': 'News',
  'ThreeKingdoms.alliances.relation-ally': 'Allied',
  'ThreeKingdoms.alliances.relation-peace': 'Not at war',
  'ThreeKingdoms.alliances.relation-war': 'At war',
  'ThreeKingdoms.alliances.no-allies': 'None',
  'ThreeKingdoms.alliances.waits': 'Waits for our answer',
  'ThreeKingdoms.alliances.asked': 'We are waiting for their answer.',
  'ThreeKingdoms.alliances.betrayed': 'Has broken an alliance',
  'ThreeKingdoms.alliances.betrayed-them':
    'They have gone to war with an ally before.',
  'ThreeKingdoms.alliances.offer': '{{them}} offers us an alliance',
  'ThreeKingdoms.alliances.offer-body_one':
    'We have this turn to answer. If we don’t, they will take it as a no.',
  'ThreeKingdoms.alliances.offer-body_other':
    'We have {{count, number}} turns to answer. If we don’t, they will take it as a no.',
  'ThreeKingdoms.alliances.offer-accept': 'Accept',
  'ThreeKingdoms.alliances.offer-refuse': 'Refuse',
  'ThreeKingdoms.alliances.call': '{{them}} calls us to war with {{against}}',
  'ThreeKingdoms.alliances.call-body_one':
    '{{against}} has attacked our ally. We have this turn to answer. If we don’t join them, our alliance is over.',
  'ThreeKingdoms.alliances.call-body_other':
    '{{against}} has attacked our ally. We have {{count, number}} turns to answer. If we don’t join them, our alliance is over.',
  'ThreeKingdoms.alliances.call-accept': 'Go to war with {{against}}',
  'ThreeKingdoms.alliances.call-refuse': 'Refuse, and end our alliance',
  'ThreeKingdoms.alliances.willing': 'They would welcome an alliance.',
  'ThreeKingdoms.alliances.unwilling':
    'They see no reason to ally with us now.',
  'ThreeKingdoms.alliances.may-answer': 'They will give us their own answer.',
  'ThreeKingdoms.alliances.propose': 'Propose an alliance',
  'ThreeKingdoms.alliances.leave': 'End our alliance',
  'ThreeKingdoms.alliances.leave-title': 'End our alliance with {{them}}?',
  'ThreeKingdoms.alliances.leave-body':
    'We will be at peace with them. Ending it openly is no betrayal.',

  'ThreeKingdoms.emperor.title': 'The Emperor',
  'ThreeKingdoms.emperor.intro':
    'Whoever has the Emperor rules in his name. Their officers grow more loyal each turn, and the city he is in makes half as much gold and research again. He goes to whoever takes that city.',
  'ThreeKingdoms.emperor.nobody':
    'The Emperor is lost. Nobody rules in his name.',
  'ThreeKingdoms.emperor.none': 'The Emperor has no part in this game.',
  'ThreeKingdoms.emperor.holder': 'Held by',
  'ThreeKingdoms.emperor.city': 'City',
  'ThreeKingdoms.emperor.for': 'For',
  'ThreeKingdoms.emperor.turns_one': '{{count, number}} turn',
  'ThreeKingdoms.emperor.turns_other': '{{count, number}} turns',
  'ThreeKingdoms.emperor.move': 'Move him to',
  'ThreeKingdoms.emperor.stays_one':
    'Once moved, he can’t be moved again until next turn.',
  'ThreeKingdoms.emperor.stays_other':
    'Once moved, he can’t be moved again for {{count, number}} turns.',
  'ThreeKingdoms.emperor.moves-in_one': 'He can be moved again next turn.',
  'ThreeKingdoms.emperor.moves-in_other':
    'He can be moved again in {{count, number}} turns.',
  'ThreeKingdoms.emperor.badge': 'Court',

  'ThreeKingdoms.supply.title': 'Supply',
  'ThreeKingdoms.supply.reaches': 'In supply',
  'ThreeKingdoms.supply.beyond': 'Out of supply',
  'ThreeKingdoms.supply.cut-off_one': 'Cut off for {{count, number}} turn',
  'ThreeKingdoms.supply.cut-off_other': 'Cut off for {{count, number}} turns',
  'ThreeKingdoms.supply.weaker_one': `Cut off for {{count, number}} turn, −{{weaker, ${share}}}`,
  'ThreeKingdoms.supply.weaker_other': `Cut off for {{count, number}} turns, −{{weaker, ${share}}}`,

  'ThreeKingdoms.supply.why-label': 'Supply',
  'ThreeKingdoms.supply.why.army':
    '{{nation}}’s army is in the way, {{where}}.',
  'ThreeKingdoms.supply.why.city':
    '{{city}}, which {{nation}} holds, is in the way, {{where}}.',
  'ThreeKingdoms.supply.why.depot':
    '{{nation}}’s depot is in the way, {{where}}.',
  'ThreeKingdoms.supply.why.unseen-too': 'So is an enemy we can’t see.',
  'ThreeKingdoms.supply.why.unseen': 'An enemy we can’t see is in the way.',
  'ThreeKingdoms.supply.why.more_one': 'So is {{count, number}} more.',
  'ThreeKingdoms.supply.why.more_other': 'So are {{count, number}} more.',
  'ThreeKingdoms.supply.why.far': 'Too far from our cities and depots.',
  'ThreeKingdoms.supply.why.no-way':
    'There is no way here over land from our cities.',
  'ThreeKingdoms.supply.why.no-city': 'We have no city to supply it.',
  'ThreeKingdoms.supply.why.fed':
    'Supply comes here again. It recovers as our next turn starts.',
  'ThreeKingdoms.supply.why.sea': 'Nothing reaches it at sea.',
  'ThreeKingdoms.supply.fix-label': 'Advice',
  'ThreeKingdoms.supply.fix.army': 'Drive them off.',
  'ThreeKingdoms.supply.fix.city': 'Take it.',
  'ThreeKingdoms.supply.fix.depot': 'Take it, or burn it.',
  'ThreeKingdoms.supply.fix.unseen': 'Look for them behind us.',
  'ThreeKingdoms.supply.fix.no-way': 'Take a city here, or leave by ship.',
  'ThreeKingdoms.supply.fix.no-city': 'Take a city.',
  'ThreeKingdoms.supply.fix.build': 'Build a depot {{where}}.',
  'ThreeKingdoms.supply.fix.back': 'Go back to supply, {{where}}.',
  'ThreeKingdoms.supply.off_one': '{{count, number}} tile {{way}}',
  'ThreeKingdoms.supply.off_other': '{{count, number}} tiles {{way}}',
  'ThreeKingdoms.supply.away': 'away',
  'ThreeKingdoms.supply.way.n': 'north',
  'ThreeKingdoms.supply.way.ne': 'north-east',
  'ThreeKingdoms.supply.way.e': 'east',
  'ThreeKingdoms.supply.way.se': 'south-east',
  'ThreeKingdoms.supply.way.s': 'south',
  'ThreeKingdoms.supply.way.sw': 'south-west',
  'ThreeKingdoms.supply.way.w': 'west',
  'ThreeKingdoms.supply.way.nw': 'north-west',

  'ThreeKingdoms.wind.wind-label': 'Wind',
  'ThreeKingdoms.wind.calm': 'None',
  'ThreeKingdoms.wind.from': 'From the {{way}}',
  'ThreeKingdoms.wind.lasts_one': 'From the {{way}}, this turn only',
  'ThreeKingdoms.wind.lasts_other':
    'From the {{way}}, for {{count, number}} turns with this one',
  'ThreeKingdoms.wind.turns_one': 'From the {{way}}. It turns next turn',
  'ThreeKingdoms.wind.turns_other':
    'From the {{way}}. It turns in {{count, number}} turns',
  'ThreeKingdoms.wind.fire-label': 'Lit here',
  'ThreeKingdoms.wind.nothing': 'No enemy ships downwind',
  'ThreeKingdoms.wind.reaches_one':
    'It reaches ships on {{count, number}} tile',
  'ThreeKingdoms.wind.reaches_other':
    'It reaches ships on {{count, number}} tiles, and spreads from there',

  'ThreeKingdoms.notice.Officers': 'See our officers',
  'ThreeKingdoms.notice.Alliances': 'See our alliances',
  'ThreeKingdoms.notice.Emperor': 'See the Emperor',

  'Civilopedia.name.Officer': 'Officers',
  'Civilopedia.text.Officer': `An officer leads an army or governs a city. Their command makes the units with them and beside them stronger, by {{command, ${share}}} a point, and their governance makes a city’s production, gold and research greater, by {{governance, ${share}}} a point. An officer with no post grows less loyal. When an army is beaten or a city falls, its officer may be killed, captured or get away. A disloyal officer can be won over, and may bring their army or city with them.`,
  'Civilopedia.name.Depot': 'Depot',
  'Civilopedia.text.Depot': `A store of grain for an army in the field. Supply goes {{range, number}} tiles from a city, less far over hills and mountains and further by road and river, and as far again from each depot it reaches. An enemy army across the way cuts it off. An army that is cut off lives on what it carries for {{carried, number}} turns, and then grows {{weaker, ${share}}} weaker each turn, to {{weakest, ${share}}} at most. An army can build a depot where supply still comes, at least {{apart, number}} tiles from our cities and our other depots. An enemy who reaches one takes it.`,
});

i18next.addResources('en', 'unit', {
  'Action.BuildDepot.name': 'Build a Depot',
  'Action.BuildDepot.icon': 'G',
  'Action.LightFire.name': 'Light the Boat',
  'Action.LightFire.icon': 'L',
  'Busy.BuildingDepot.name': 'Building a depot',
  'Busy.BuildingDepot.icon': 'G',
  'Improvement.Depot.name': 'Depot',
});

i18next.addResources('en', 'world', {
  'Improvement.Depot.name': 'Depot',
});

i18next.addResources('en', 'notification', {
  'ThreeKingdoms.RedCliffs.people-safe.title': 'People in safety',
  'ThreeKingdoms.RedCliffs.people-safe.body':
    'Some of those who followed us have come to {{city}}, and settle there.',
  'ThreeKingdoms.RedCliffs.people-safe.body_full':
    'Some of those who followed us have come to {{city}}. It has no room for more, so they go on down the river, and leave 25 gold for our keeping them safe.',
  'ThreeKingdoms.RedCliffs.fleet.title': 'Ships at Jiangling',
  'ThreeKingdoms.RedCliffs.fleet.body':
    'Cao Cao has Jing’s war fleet: ten Tower Ships, on their way down the Yangtze to Wulin.',
  'ThreeKingdoms.RedCliffs.army.title': 'An army at Wulin',
  'ThreeKingdoms.RedCliffs.army.body':
    'Cao Cao’s army has made camp on the north bank at Wulin, beside its ships. It will cross in March if there are still ships to cross in.',
  'ThreeKingdoms.RedCliffs.fire-boats.title': 'Fire Boats at Fankou',
  'ThreeKingdoms.RedCliffs.fire-boats.body':
    'Huang Gai has made Fire Boats ready for us at Fankou, just down the river from Xiakou. Our own towns on the water can build more.',
  'ThreeKingdoms.RedCliffs.fire-boats.body_wind_one':
    'Huang Gai has made Fire Boats ready for us at Fankou, just down the river from Xiakou. The wind is in the south-east now, but for this turn only.',
  'ThreeKingdoms.RedCliffs.fire-boats.body_wind_other':
    'Huang Gai has made Fire Boats ready for us at Fankou, just down the river from Xiakou. The wind is in the south-east now, for {{count, number}} turns, and our own towns on the water can build more.',
  'ThreeKingdoms.RedCliffs.army-crossed.title': 'Cao Cao crosses the river',
  'ThreeKingdoms.RedCliffs.army-crossed.body':
    'Cao Cao’s army is on the south bank, and marches on Xiakou.',
  'ThreeKingdoms.RedCliffs.wind-soon.title': 'The wind is about to turn',
  'ThreeKingdoms.RedCliffs.wind-soon.body_one':
    'The old men of the river say that it will blow from the south-east next turn.',
  'ThreeKingdoms.RedCliffs.wind-soon.body_other':
    'The old men of the river say that it will blow from the south-east in {{count, number}} turns. Fire Boats should be on the south-east side of Cao Cao’s ships by then.',
  'ThreeKingdoms.RedCliffs.wind-south-east.title': 'A south-east wind',
  'ThreeKingdoms.RedCliffs.wind-south-east.body_one':
    'It blows towards the north bank, for this turn only.',
  'ThreeKingdoms.RedCliffs.wind-south-east.body_other':
    'It blows towards the north bank, for {{count, number}} turns. Now is the time for a fire.',
  'ThreeKingdoms.RedCliffs.wind-north-west.title': 'The wind has gone round',
  'ThreeKingdoms.RedCliffs.wind-north-west.body':
    'It blows from the north-west again. A fire lit now would come back at whoever lit it.',
  'ThreeKingdoms.RedCliffs.wind-north-west.body_for_one':
    'It blows from the north-west again, and a fire lit now would come back at whoever lit it. It will be in the south-east again next turn.',
  'ThreeKingdoms.RedCliffs.wind-north-west.body_for_other':
    'It blows from the north-west again, and a fire lit now would come back at whoever lit it. It will be in the south-east again in {{count, number}} turns.',
  'ThreeKingdoms.RedCliffs.fire-out.title': 'The fire went out',
  'ThreeKingdoms.RedCliffs.fire-out.body':
    'The boat burned down to the water, and nothing else caught.',
  'ThreeKingdoms.RedCliffs.fire-burnt.title_one':
    '{{count, number}} ship burned',
  'ThreeKingdoms.RedCliffs.fire-burnt.title_other':
    '{{count, number}} ships burned',
  'ThreeKingdoms.RedCliffs.fire-burnt.body_one':
    'The fire took a ship at its moorings.',
  'ThreeKingdoms.RedCliffs.fire-burnt.body_other':
    'The fire went from ship to ship, and took {{count, number}} of them.',
  'ThreeKingdoms.RedCliffs.fire-burnt.title_ours_one':
    '{{count, number}} ship burned',
  'ThreeKingdoms.RedCliffs.fire-burnt.title_ours_other':
    '{{count, number}} ships burned',
  'ThreeKingdoms.RedCliffs.fire-burnt.body_ours_one':
    'The fire took a ship, and it was ours.',
  'ThreeKingdoms.RedCliffs.fire-burnt.body_ours_other':
    'The fire took {{count, number}} ships, and ours were among them.',
  'ThreeKingdoms.Officers.captured.title': `${officer} captured`,
  'ThreeKingdoms.Officers.captured.body': `We have captured ${officer}. They may be won over in time.`,
  'ThreeKingdoms.Officers.captured.title_ours': `${officer} captured`,
  'ThreeKingdoms.Officers.captured.body_ours': `${nation} has captured ${officer}, who served us.`,
  'ThreeKingdoms.Officers.lordless.title': `${officer} captured`,
  'ThreeKingdoms.Officers.lordless.body': `We have captured ${officer}, whose lord is beaten. They may be won over.`,
  'ThreeKingdoms.Officers.killed.title': `${officer} killed`,
  'ThreeKingdoms.Officers.killed.body': `${officer}, who served us, has been killed.`,
  'ThreeKingdoms.Officers.escaped.title': `${officer} got away`,
  'ThreeKingdoms.Officers.escaped.body': `${officer} got away from the fighting, and needs a new post.`,
  'ThreeKingdoms.Officers.released.title': `${officer} released`,
  'ThreeKingdoms.Officers.released.body': `${nation} has let ${officer} go. They are back with us, and need a post.`,
  'ThreeKingdoms.Officers.turned.title': `${officer} joins us`,
  'ThreeKingdoms.Officers.turned.body': `${officer} now serves us.`,
  'ThreeKingdoms.Officers.turned.title_against': `${officer} has left us`,
  'ThreeKingdoms.Officers.turned.body_against': `${officer} has gone over to ${nation}.`,
  'ThreeKingdoms.Officers.refused.title': `${officer} refuses`,
  'ThreeKingdoms.Officers.refused.body': `${officer} won’t join us. We can ask again next turn.`,
  'ThreeKingdoms.Alliances.made.title': `Allied with ${nation}`,
  'ThreeKingdoms.Alliances.made.body': `We are now allied with ${nation}.`,
  'ThreeKingdoms.Alliances.made.title_others': `${nation} and ${other} are allied`,
  'ThreeKingdoms.Alliances.made.body_others': `${nation} and ${other} have made an alliance.`,
  'ThreeKingdoms.Alliances.ended.title': `No longer allied with ${nation}`,
  'ThreeKingdoms.Alliances.ended.body': `Our alliance with ${nation} is over.`,
  'ThreeKingdoms.Alliances.betrayed.title': `${nation} has betrayed us`,
  'ThreeKingdoms.Alliances.betrayed.body': `${nation} has broken our alliance and gone to war with us.`,
  'ThreeKingdoms.Alliances.betrayed.title_others': `${nation} has betrayed ${other}`,
  'ThreeKingdoms.Alliances.betrayed.body_others': `${nation} has broken its alliance with ${other} and gone to war.`,
  'ThreeKingdoms.Alliances.joined.title': `${nation} joins our war`,
  'ThreeKingdoms.Alliances.joined.body': `${nation} has gone to war with ${other} for us.`,
  'ThreeKingdoms.Alliances.joined.title_against': `${nation} goes to war with us`,
  'ThreeKingdoms.Alliances.joined.body_against': `${nation} has gone to war with us for its ally, ${other}.`,
  'ThreeKingdoms.Alliances.declined.title': `${nation} declines`,
  'ThreeKingdoms.Alliances.declined.body': `${nation} doesn’t want an alliance with us.`,
  'ThreeKingdoms.Alliances.asked.title': `An alliance proposed to ${nation}`,
  'ThreeKingdoms.Alliances.asked.body': `We have asked ${nation} for an alliance, and wait for an answer.`,
  'ThreeKingdoms.Emperor.taken.title': `${nation} has the Emperor`,
  'ThreeKingdoms.Emperor.taken.body': `${nation} holds the Emperor in {{city}}, and rules in his name.`,
  'ThreeKingdoms.Emperor.taken.title_ours': 'We have the Emperor',
  'ThreeKingdoms.Emperor.taken.body_ours':
    'The Emperor is ours, in {{city}}. We rule in his name.',
  'ThreeKingdoms.Emperor.taken.title_lost': 'We have lost the Emperor',
  'ThreeKingdoms.Emperor.taken.body_lost': `${nation} has taken the Emperor from us, and holds him in {{city}}.`,
  'ThreeKingdoms.Emperor.moved.title': 'The Emperor has been moved',
  'ThreeKingdoms.Emperor.moved.body': `${nation} has moved the Emperor to {{city}}.`,
  'ThreeKingdoms.Emperor.lost.title': 'The Emperor is lost',
  'ThreeKingdoms.Emperor.lost.body': 'Nobody rules in his name any longer.',
  'ThreeKingdoms.Supply.cut-off.title_one': '{{count, number}} unit cut off',
  'ThreeKingdoms.Supply.cut-off.title_other': '{{count, number}} units cut off',
  'ThreeKingdoms.Supply.cut-off.body_one':
    'One of our units is out of supply. It can live on what it carries for {{turns, number}} turns, and then it grows weaker. Its card says why, and what to do.',
  'ThreeKingdoms.Supply.cut-off.body_other':
    '{{count, number}} of our units are out of supply. They can live on what they carry for {{turns, number}} turns, and then they grow weaker. Each unit’s card says why, and what to do.',
  'ThreeKingdoms.Supply.cut-off.body_blocked_one':
    'An enemy has cut one of our units off from supply. It can live on what it carries for {{turns, number}} turns, and then it grows weaker. Its card says what to do.',
  'ThreeKingdoms.Supply.cut-off.body_blocked_other':
    'The enemy has cut {{count, number}} of our units off from supply. They can live on what they carry for {{turns, number}} turns, and then they grow weaker. Each unit’s card says what to do.',
  'ThreeKingdoms.Supply.cut-off.body_far_one':
    'One of our units has gone further than supply comes. It can live on what it carries for {{turns, number}} turns, and then it grows weaker. Its card says what to do.',
  'ThreeKingdoms.Supply.cut-off.body_far_other':
    '{{count, number}} of our units have gone further than supply comes. They can live on what they carry for {{turns, number}} turns, and then they grow weaker. Each unit’s card says what to do.',
  'ThreeKingdoms.Supply.depot-taken.title': 'Depot taken',
  'ThreeKingdoms.Supply.depot-taken.body': `We have taken a depot from ${nation}, and it now supplies us.`,
  'ThreeKingdoms.Supply.depot-taken.title_ours': 'Depot lost',
  'ThreeKingdoms.Supply.depot-taken.body_ours': `${nation} has taken one of our depots.`,
});

// The campaign, and its chapter for 208: from the Records of the Three Kingdoms and Pei Songzhi's notes to it, and from
//  the novel of the fourteenth century where it says more, which is then said.
i18next.addResources('en', 'default', {
  'Campaign.three-kingdoms.name': 'The Three Kingdoms',
  'Campaign.three-kingdoms.description':
    'The end of the Han and the three realms that came of it, told from the side of whoever had most to lose.',
  'Campaign.three-kingdoms.introduction':
    'The house of Han had ruled for four hundred years. In 184 a rising of farmers in yellow headcloths shook it, and the generals who put them down did not go home. By 196 the Emperor was in the hands of one of them, Cao Cao, who came to rule the north in his name.\n\nLiu Bei claimed descent from the house of Han. He had once sold sandals for a living, and had served and lost more lords than anyone could count, but people followed him wherever he went, and with him were Guan Yu and Zhang Fei.\n\nWhat they did is in the histories. It was told in teahouses and on the stage for a thousand years more, and became one of the great novels. Where the two differ, we say so.',

  'Campaign.three-kingdoms.chapters.red-cliffs.title': 'Red Cliffs',
  'Campaign.three-kingdoms.chapters.red-cliffs.when':
    'October 208 to September 209',
  'Campaign.three-kingdoms.chapters.red-cliffs.briefing':
    'Cao Cao has the north, and has turned south. Liu Biao, the governor of Jing, is dead, and his son has given up the province and its war fleet without a fight, and sent Liu Bei no word of it.\n\nLiu Bei is on the road to the Han with a great crowd of people, who would sooner follow him than stay. They go only a few miles in a day. Five thousand of Cao Cao’s best horsemen are a day behind them, and Zhang Fei has the rearguard, by the bridge on the Zhang river.\n\nGet the people away and find an ally, and Cao Cao may yet be stopped at the river.',
  'Campaign.three-kingdoms.chapters.red-cliffs.won':
    'The four commanderies of the south are Liu Bei’s. After twenty-five years of borrowed towns, he has a country of his own.\n\nCao Cao never came so near to having all of it again. From here Liu Bei went west into the basin of Shu, and by 222 there were three rulers in China, each calling himself emperor or soon to, and none able to bring down the other two.',
  'Campaign.three-kingdoms.chapters.red-cliffs.lost':
    'Too many of his people are lost, or Liu Bei has nowhere left to stand, or no time left to find it.\n\nIt was as near as that in 208. Get the people to the ships first, and never mind a fight with the horsemen; go to Sun Quan as soon as they are safe; and have the Fire Boats in place before the wind turns, for it will not wait for them.',

  'Objectives.three-kingdoms-red-cliffs-bring-the-people.title':
    'Bring the people to Xiakou',
  'Objectives.three-kingdoms-red-cliffs-bring-the-people.story':
    'A hundred thousand people and several thousand carts were on the road with Liu Bei, and when he was told to leave them and ride ahead he would not. Cao Cao’s horsemen covered nearly eighty miles in a day and a night, and caught up with them at the Long Slope.\n\nBring three of the eight groups of Refugees to Xiakou: east to the Han, where Guan Yu’s ships are waiting, and down the river aboard them.',
  'Objectives.three-kingdoms-red-cliffs-bring-the-people.completed':
    'They are safe in Xiakou.\n\nMost were not so lucky in 208: Zhang Fei held the bridge with twenty horsemen, and Zhao Yun rode back into the rout and came out of it with Liu Bei’s baby son in his arms.',

  'Objectives.three-kingdoms-red-cliffs-win-sun-quan.title':
    'Win over Sun Quan',
  'Objectives.three-kingdoms-red-cliffs-win-sun-quan.story':
    'Cao Cao wrote to Sun Quan that he had eight hundred thousand men and would like to go hunting with him, and most of Sun Quan’s advisers were for giving in. Zhuge Liang offered to go and speak to him.\n\nPost Zhuge Liang to a unit, from the Officers window in the Game menu, and take it down the river to Chaisang or beside it; if he is lost, any of our officers will do.',
  'Objectives.three-kingdoms-red-cliffs-win-sun-quan.completed':
    'Sun Quan is our ally, he is at war with Cao Cao, and Fire Boats are waiting for us at Fankou.\n\nThe story goes that he drew his sword and cut a corner off his desk, and said that the same would happen to the next man who talked of giving in.',

  'Objectives.three-kingdoms-red-cliffs-burn-the-fleet.title': 'Burn the fleet',
  'Objectives.three-kingdoms-red-cliffs-burn-the-fleet.story':
    'Cao Cao’s northerners were ill on the water, so his ships lay close against each other at Wulin, chained together as the novel has it. Huang Gai saw that they would burn, if a wind would blow from the south-east in winter.\n\nDestroy six of the ten Tower Ships before his army crosses in March: have a Fire Boat touching the middle of them from the south-east, and light it when the wind is behind it.',
  'Objectives.three-kingdoms-red-cliffs-burn-the-fleet.completed':
    'The fleet is burning, and what is left of it is going back up the river.\n\nThe fire went from the ships to the camp on the bank, and he went home by the Huarong road, which was so deep in mud that his sick men were sent ahead with straw to fill it.',

  'Objectives.three-kingdoms-red-cliffs-take-the-south.title': 'Take the south',
  'Objectives.three-kingdoms-red-cliffs-take-the-south.story':
    'Cao Cao left Cao Ren to hold Jiangling, and Zhou Yu was a year getting him out of it. Meanwhile nobody was looking at the four commanderies south of the Yangtze.\n\nTake Linyuan, Linxiang, Quanling and Chenxian, and hold all four at once before the end of September 209.',
  'Objectives.three-kingdoms-red-cliffs-take-the-south.completed':
    'The south is ours.\n\nThe governors of all four gave themselves up to Liu Bei in 209, and the old soldier Huang Zhong came over to him with Changsha.',
});
