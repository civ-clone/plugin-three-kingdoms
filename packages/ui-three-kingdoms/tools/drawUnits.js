// Draws the seven units for the square pixel-art pack (32 by 32), `art/<unit>.png`: original art, made by
//  this script, MIT licensed with the package; nothing is taken from a game's or an artist's. Late Han, about 200 CE:
//  - Migrants: a man in a robe and a conical hat pulling a two-wheeled hand cart, the household's sacks and chest on
//    it and a child on top;
//  - Halberdier: a soldier in iron lamellar over a red tunic, an iron cap with a red tuft, and the ji, a spear with a
//    dagger-axe blade out of its side;
//  - Crossbowman: a soldier in a headcloth over a topknot and a green tunic, a quiver on his back, a spanned crossbow
//    held level;
//  - Lancer: an armoured rider on a small steppe horse, a long lance with a red tassel;
//  - Tower Ship: a louchuan, a deckhouse of two storeys with battlements over the hull, a row of oars and a battened
//    sail, on a band of water with foam.
//  - Refugees: an old man on a staff, and a woman with a child by the hand and all they have in a bundle on her back;
//  - Fire Boat: a small boat heaped with reeds, alight, a flag at its stern.
//  The soldiers stand facing right, and the horse, the cart and the ship head right, as the pack's own do. Each is
//  drawn in parts, a letter a pixel, and given the pack's 1px outline (`figure.js`). The figure only: `drawPacks.js`, run after
//  this, stands it on each pack's badge in the owner-colour keys, the square pack's in this same file.
//
//   node tools/drawUnits.js && node tools/drawPacks.js
const { Figure } = require('./figure');

// The Halberdier.
new Figure()
  // the ji: its shaft, its point, the blade out of its side and a red tassel under it
  .line(23, 5, 23, 28, 't')
  .line(24, 5, 24, 28, 'T')
  .put(22, 1, [
    '.l....',
    '.lm...',
    '.lm...',
    '.lmlll',
    'mlmmmm',
    '.lmM..',
    'rtTr..',
    'r.....',
  ])
  // legs and boots
  .put(12, 22, [
    'bbB..bbB',
    'bbB..bbB',
    'bbB..bbB',
    'bbB..bbB',
    'hhh..hhh',
    'hhhH.hhhH',
    'hhhH.hhhH',
  ])
  // the lamellar coat, its skirt over the tunic's hem, and the tunic's sleeves
  .put(10, 10, [
    '.rmlmlmlmMr.',
    'rrMMMMMMMMrr',
    'rRlmlmlmlMrrr',
    'rRMMMMMMMMRrs',
    'rRlmlmlmlM..',
    'sSMMMMMMMM..',
    '..TTTyyTTT..',
    '.lmlmlmlmlM.',
    '.MMMMMMMMMM.',
    '.lmlmlmlmlM.',
    '.MMMMMMMMMM.',
    '.rrrrrRrrrR.',
  ])
  .set(23, 13, 's')
  // the head, in an iron cap with cheek pieces and a red tuft
  .put(13, 2, [
    '..rr..',
    '.mllm.',
    'mlllmM',
    'mmmmMM',
    'MssssM',
    'MsskSM',
    'MssssM',
    '.SssS.',
  ])
  .outline()
  .save('halberdier');

// The Crossbowman.
new Figure()
  // the quiver on his back, its bolts' fletchings out of the top
  .put(5, 8, ['.w.w', 'wcwc', '.tTT', '.tTT', '.tTT', '..tT', '..tT'])
  // legs, bound below the knee, and shoes
  .put(10, 21, [
    'ccC..ccC',
    'ccC..ccC',
    'ccC..ccC',
    'TTT..TTT',
    'ccC..ccC',
    'hhh..hhh',
    'hhhH.hhhH',
    'hhhH.hhhH',
  ])
  // the tunic, belted, both arms out to the crossbow
  .put(8, 9, [
    '....Scc.....',
    '.gggggggGg..',
    'ggggggggggGgg',
    'gggggggGGGGGG',
    '.gggggGg....',
    '.gggggGgG...',
    '.TTTTyTTT...',
    '.gggggGgg...',
    'ggggggGgggg.',
    'ggggggGgggg.',
    'gggggGGgggG.',
    'GGGGGGGGGGG.',
  ])
  // the head: a headcloth over the topknot
  .put(10, 2, [
    '..hh...',
    '.RRrrr.',
    'hRrrrrr',
    'hhssssS',
    'hsssksS',
    '.ssssss',
    '.Sssss.',
  ])
  // the crossbow: its stock, the prod across its end, its string, and a bolt's head
  .put(15, 12, ['sttttsttttttTll', '.TTTT..........'])
  .put(24, 7, [
    't...',
    'Tt..',
    '.Tt.',
    '..t.',
    '..Tt',
    '....',
    '..Tt',
    '..t.',
    '.Tt.',
    'Tt..',
    't...',
  ])
  .line(23, 8, 23, 11, 'c')
  .line(23, 14, 23, 16, 'c')
  .outline()
  .save('crossbowman');

// The Lancer.
new Figure()
  // the horse: small, thick in the neck and short in the leg
  .put(3, 10, [
    '....................hh....',
    '...................hnoon..',
    '..................hnnokon.',
    '.................hhnnnnnoo',
    '................hhnnnN.nnN',
    '...............hhnnnN.....',
    '..............hhnnnnN.....',
    '....nnooooooooonnnnnN.....',
    '..hnnnnnnnnnnnnnnnnnN.....',
    '.hhnnnnnnnnnnnnnnnnnN.....',
    '.hhnnnnnnnnnnnnnnnnN......',
    '.hh.nnnnnnnnnnnnnnnN......',
    '.hh.nNNNNNNNNNNNNNN.......',
    '.h..nnN.nN....nnN.nN......',
    '....nN..nN....nN..nN......',
    '....nN..nN....nN..nN......',
    '....nN...nN...nN...nN.....',
    '....nN...nN...nN...nN.....',
    '....hh...hh...hh...hh.....',
  ])
  // the reins
  .line(19, 16, 24, 13, 'T')
  // the saddle cloth
  .put(10, 17, ['rrrrrrrrR', 'rryrrryrR', '.rrrrrrR.'])
  // the lance, behind the rider: its head, and a red tassel under it
  .line(6, 20, 30, 3, 't')
  .line(27, 5, 30, 3, 'l')
  .put(25, 6, ['rr', 'r.'])
  // the rider: an iron cap with a red tuft, lamellar over a red tunic, a boot in the stirrup
  .put(11, 2, [
    '...rr...',
    '..mllm..',
    '.mlllmM.',
    '.mmmmMM.',
    '.MsssS..',
    '.MsskS..',
    '..sssS..',
    '.rmlmlMr',
    'rrMMMMMrr',
    'rRlmlmMRrs',
    'rRMMMMMM.',
    '.slmlmlM.',
    '..MMMMMM.',
    '..TTyyTT.',
    '..lmlmM..',
    '..MMMMM..',
    '...bbB...',
    '...bbB...',
    '...bbB...',
    '...hhhH..',
    '...hhhH..',
  ])
  .outline()
  .save('lancer');

// The Migrants.
new Figure()
  // the cart's load: sacks, a red chest with a bronze lock, and a child sat on top
  .put(2, 9, [
    '....hh..........',
    '...hssh.cccc....',
    '...sksS.cccCC...',
    '..bbbbb.ccccCC..',
    '.cccbbbrrrrcCC..',
    'ccccCcrrrrRrcC..',
    'cccCCcryyrRrcCC.',
    'ccCCCcrrrrRcccC.',
  ])
  // its bed, and the shafts he pulls it by
  .put(2, 17, ['tttttttttttttttttttt', 'TTTTTTTTTTTTTTT.....'])
  // its wheel
  .put(4, 18, [
    '...TTTTT...',
    '..T..t..T..',
    '.T.t.t.t.T.',
    'T...ttt...T',
    'T..tyyyt..T',
    'TtttyYytttT',
    'T..tyyyt..T',
    'T...ttt...T',
    '.T.t.t.t.T.',
    '..T..t..T..',
    '...TTTTT...',
  ])
  // the man: a conical straw hat, a blue robe with an undyed collar and a sash, cloth shoes
  .put(19, 5, [
    '....yy....',
    '...yyyY...',
    '..yyyyYY..',
    '.yyyyyyYY.',
    'yyyyyyyYYY',
    '...sssS...',
    '...sskS...',
    '...sssS...',
    '..bcccbB..',
    '.bbbccbBB.',
    '.bbbbcbBB.',
    '.bbbbbbBB.',
    'ssbTTTTBB.',
    '..bbbbbBB.',
    '..bbbbbBB.',
    '..bbbbbBBB',
    '..bbbbbbBB',
    '.bbbbbbbBB',
    '.BBBBBBBBB',
    '...cc.cC..',
    '...cc.cC..',
    '...cc.cC..',
    '...hh.hhH.',
    '...hhHhhH.',
  ])
  .outline()
  .save('migrants');

// The Tower Ship.
new Figure()
  // the water, with foam along the hull
  .put(1, 26, [
    'aawwaaaawwwaaaaawwaaaaawwwaaaa',
    'aaaaaAAaaaaaAAAaaaaaAAaaaaaaAa',
    '.aAAaaaaaAAaaaaaaAAaaaaaAAaaa.',
  ])
  // the oars, a bank of them slanting back into the water
  .put(3, 23, [
    '..t..t..t..t..t..t..t..t.',
    '.t..t..t..t..t..t..t..t..',
    '.t..t..t..t..t..t..t..t..',
    't..t..t..t..t..t..t..t...',
  ])
  // the hull: a high stern, a raised bow
  .put(1, 18, [
    'tT..........................tt',
    'ttT.......................ttTT',
    'ttttttttttttttttttttttttttttT.',
    '.TtyTtyTtyTtyTtyTtyTtyTtyTTT..',
    '..TTTTTTTTTTTTTTTTTTTTTTTTT...',
  ])
  // the mast and the battened sail
  .line(24, 1, 24, 19, 'T')
  .put(19, 2, [
    '..eeeeeeee.',
    '.eeeeeeeeeE',
    'TTTTTTTTTTT',
    'eeeeeeeeeeE',
    'eeeeeeeeeEE',
    'TTTTTTTTTTT',
    'eeeeeeeeeeE',
    'eeeeeeeeeEE',
    'TTTTTTTTTTT',
    'eeeeeeeeeeE',
    'eeeeeeeeeEE',
    'TTTTTTTTTTT',
    'eeeeeeeeeEE',
    '.EEEEEEEEE.',
  ])
  // the deckhouse's lower storey: battlements over a wall with arrow slits and red posts
  .put(4, 13, [
    'c.c.c.c.c.c.c.c',
    'ccccccccccccccC',
    'rthtrthtrthtrtR',
    'rthtrthtrthtrtR',
    'rtttrtttrtttrtR',
    'rtttrtttrtttrtR',
    'TTTTTTTTTTTTTTT',
  ])
  // its upper storey, under a tiled roof, and a pennant over it
  .put(6, 4, [
    '.....trrr..',
    '.....trr...',
    '.....t.....',
    '...mmmmm...',
    '.mmmmmmmmM.',
    'MMMMMMMMMMM',
    '.c.c.c.c.c.',
    '.ccccccccC.',
    '.rthtrthtR.',
  ])
  .outline()
  .save('towership');

// The Refugees.
new Figure()
  // the old man: a white topknot and beard, an undyed robe, bent over his staff
  .line(3, 10, 3, 28, 't')
  .line(4, 12, 4, 28, 'T')
  .put(5, 6, [
    '...ww...',
    '..wwww..',
    '.sssww..',
    '.ksssw..',
    '.sssss..',
    '.wwsS...',
    '.wwcccC.',
    '..wccccC',
    '..ccccCC',
    's.ccccCC',
    'ssccccCC',
    '..TTTTTT',
    '..ccccCC',
    '..ccccCC',
    '..ccccCC',
    '..cccCCC',
    '..cccCCC',
    '..CCCCCC',
    '...c..C.',
    '...c..C.',
    '..hh.hh.',
  ])
  // the woman: a green robe, and a bundle on her back as big as she is
  .put(20, 5, [
    '.....rr....',
    '....rrrrR..',
    '...rryrrRR.',
    '...rrrryRR.',
    '...ryrrrRR.',
    '...rrrrRRR.',
    '....RRRRR..',
  ])
  .put(15, 4, [
    '..hhh...',
    '.hhhhh..',
    '.sshhh..',
    '.kssh...',
    '.ssss...',
    '..sS....',
    '.ggcgGtt',
    '.gggcGGt',
    '.ggggGGG',
    'gggggGGG',
    'gGgggGGG',
    's.yyyYY.',
    '..gggGG.',
    '..gggGG.',
    '..gggGG.',
    '..gggGGG',
    '.ggggGGG',
    '.ggggGGG',
    '.ggggGGG',
    '.GGGGGGG',
    '..cc.CC.',
    '..cc.CC.',
    '..hh.hhH',
  ])
  // the child she has by the hand
  .put(23, 16, [
    '..hh..',
    '.hhhh.',
    '.sshh.',
    '.ssss.',
    'sbbbB.',
    '.bbbBs',
    '.bbbB.',
    '.bbbBB',
    '.BBBBB',
    '.s..S.',
    '.hh.hh',
  ])
  .outline()
  .save('refugees');

// The Fire Boat.
new Figure()
  // the water, with the fire in it
  .put(1, 26, [
    'aawwaaaOaaaaOaaawwaaOaaawwwaaaa',
    'aaaaaAAaaOaaAAAaaaaaAAaaaOaaaAa',
    '.aAAaaaaaAAaaaaaaAAaaaaaAAaaa.',
  ])
  // the flag at its stern
  .line(4, 8, 4, 21, 'T')
  .put(5, 8, ['bbbbb.', 'bbwbbB', 'bbbbB.', 'bBB...'])
  // the smoke, blown ahead of it
  .put(18, 0, [
    '......dd.ddd',
    '....ddWWddWd',
    '...dWWWWWWd.',
    '..dWWWdd....',
    '.dWWd.......',
  ])
  // the fire
  .put(9, 3, [
    '..........r.....',
    '.........rr..r..',
    '....r...rOr.rr..',
    '...rr..rOOrrOr..',
    '..rOr.rOyOrOOr..',
    '..rOOrOyyOOyOrr.',
    '.rOyOOyyyyOyyOr.',
    '.rOyyyywyyyywOOr',
    'rOOywyywwyywwyOr',
    'rOyywwywwwyywyOr',
  ])
  // the reeds, bound in bundles
  .put(7, 13, [
    '..yyYyyyyYyyyyYy..',
    '.yyYyyyyYyyyyYyyY.',
    'yyYyyyyYyyyyYyyyYy',
    'TTTTTTTTTTTTTTTTTT',
    'yYyyyyYyyyyYyyyyYy',
    'yyyyYyyyyYyyyyYyyY',
  ])
  // the hull, its bow spiked with iron
  .put(2, 19, [
    'tT.........................tm',
    'ttT.......................ttTmm',
    '.ttttttttttttttttttttttttttT',
    '..TttTtttTtttTtttTtttTtttTT.',
    '...TTTTTTTTTTTTTTTTTTTTTTT..',
    '....TTTTTTTTTTTTTTTTTTTTT...',
  ])
  .outline()
  .save('fireboat');
