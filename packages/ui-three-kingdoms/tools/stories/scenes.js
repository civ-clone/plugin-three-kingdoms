// The storylines' pictures, each a scene by the name of its file in `art/stories`, painted with the brushes in `ink.js`.
//  1280 by 512. Each has what it is written on it: 赤壁, the Red Cliffs, say.
const SCENES = {
  'red-cliffs': (cv) => { const i = makeInk(cv, 208); i.paper([226, 208, 172]);
    i.range({ base: 300, peaks: [[620, 95, 230], [830, 120, 200], [1010, 80, 190], [430, 70, 180]], al: 0.24, tint: i.BLUE, k: 3, texture: 0.35 });
    i.mist(292, 40, 0.8);
    i.range({ base: 372, peaks: [[40, 300, 250], [190, 236, 150], [300, 130, 120]], al: 0.85, tint: [150, 66, 44], k: 11, rough: 40, fade: 270, texture: 2.2, trees: 26, steep: 2.6, edge: 2.6 });
    i.mist(366, 34, 0.75, -40, 480);
    i.water(318, 512, 0.42, 210);
    i.smoke(760, 330, 120, 300, 260, 0.75); i.smoke(960, 340, 130, 310, 240, 0.8); i.smoke(1120, 360, 110, 300, 160, 0.7);
    i.ship(700, 352, 92, { floors: 2, sails: 0, al: 0.8 }); i.flame(706, 338, 74, 84);
    i.ship(836, 364, 120, { floors: 2, sails: 1, al: 0.85 }); i.flame(846, 346, 104, 128);
    i.ship(1000, 356, 110, { floors: 2, sails: 0, al: 0.85 }); i.flame(1004, 340, 96, 104);
    i.ship(1150, 388, 158, { floors: 3, sails: 0 }); i.flame(1160, 362, 140, 150);
    i.ship(560, 424, 74, { sails: 1, dir: 1 }); i.ship(436, 452, 92, { sails: 1, dir: 1 });
    i.flame(596, 414, 34, 40);
    i.birds(520, 110, 7); i.colophon('赤壁', 420, 60, 34, '吳'); i.weave(); },
  'siege-of-ye': (cv) => { const i = makeInk(cv, 204); i.paper();
    i.sun(1010, 104, 34, i.RED, 0.62);
    i.range({ base: 250, peaks: [[160, 118, 220], [390, 82, 220], [820, 74, 260], [1120, 122, 240]], al: 0.3, tint: i.BLUE, k: 5, texture: 0.4 });
    i.mist(246, 44, 0.9);
    for (const [x, y, w, f] of [[430, 262, 60, 1], [520, 256, 84, 2], [640, 252, 118, 3], [780, 258, 84, 2], [880, 262, 62, 1], [960, 264, 54, 1]]) i.tower(x, y, w, f, 0.62);
    i.mist(262, 20, 0.5, 330, 1000);
    i.wall(250, 1090, 286, 74, 0.8);
    i.tower(670, 281, 150, 2, 0.95); i.gate(670, 360, 38, 52);
    i.tower(262, 283, 78, 2, 0.95); i.tower(1078, 283, 78, 2, 0.95);
    for (let k = 0; k < 9; k++) i.banner(330 + k * 86 + (k > 3 ? 30 : 0), 282, 34, [52, 78, 98], 0.85, -1);
    i.water(352, 512, 0.6, 190); i.mist(362, 14, 0.5);
    i.range({ base: 520, peaks: [[60, 96, 330], [330, 52, 260], [700, 34, 330], [1040, 58, 300], [1270, 110, 230]], al: 0.5, tint: i.OCHRE, k: 8, rough: 14, fade: 90, texture: 0.8, steep: 1.8 });
    for (const [x, y, q] of [[150, 452, 40], [232, 468, 46], [330, 476, 42], [452, 488, 40], [990, 474, 44], [1090, 462, 46], [900, 486, 40]]) { i.c.fillStyle = i.rgba(i.PAPER, 1); i.c.beginPath(); i.c.moveTo(x - q, y); i.c.quadraticCurveTo(x - q * 0.2, y - q * 0.34, x, y - q * 0.95); i.c.quadraticCurveTo(x + q * 0.2, y - q * 0.34, x + q, y); i.c.closePath(); i.c.fill(); i.c.fillStyle = i.rgba([128, 98, 66], 0.5); i.c.fill(); i.c.strokeStyle = i.rgba(i.INK, 0.85); i.c.lineWidth = 1.5; i.c.stroke(); i.gate(x, y, q * 0.3, q * 0.42); i.banner(x, y - q * 0.9, 34, i.RED, 0.92); }
    for (const [x, y, h] of [[560, 494, 44], [600, 498, 50], [642, 496, 46], [740, 498, 48], [790, 494, 44]]) i.banner(x, y, h, i.RED, 0.9);
    i.pine(52, 440, 96, 0.95); i.pine(1236, 434, 112, 0.95); i.pine(1190, 446, 66, 0.85);
    i.birds(500, 90, 6); i.colophon('圍鄴', 62, 58, 34, '魏'); i.weave(); },
  'road-to-shu': (cv) => { const i = makeInk(cv, 214); i.paper();
    i.range({ base: 330, peaks: [[250, 250, 130], [420, 200, 120], [610, 268, 120], [800, 190, 130], [980, 258, 130], [1150, 210, 130]], al: 0.24, tint: i.BLUE, k: 2, rough: 34, texture: 0.6, fade: 230, steep: 1.7 });
    i.mist(318, 60, 0.95);
    i.range({ base: 420, peaks: [[520, 215, 100], [650, 160, 90], [770, 240, 105]], al: 0.45, tint: i.GREEN, k: 14, rough: 36, texture: 1.1, fade: 220, trees: 12, steep: 2 });
    i.mist(408, 46, 0.95, 380, 900);
    i.range({ base: 540, peaks: [[-10, 480, 210], [150, 380, 170], [300, 220, 140]], al: 0.8, tint: [66, 98, 84], k: 21, rough: 46, texture: 2.4, fade: 380, trees: 22, steep: 2.8, edge: 2.6 });
    i.range({ base: 540, peaks: [[1290, 490, 230], [1110, 350, 170], [960, 190, 140]], al: 0.8, tint: [66, 98, 84], k: 31, rough: 46, texture: 2.4, fade: 380, trees: 22, steep: 2.8, edge: 2.6 });
    i.water(452, 512, 0.42, 90); i.mist(462, 26, 0.7, 340, 980);
    // The plank road, on posts let into the cliff.
    const road = (pts) => { for (let k = 0; k < pts.length - 1; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 9); for (let j = 0; j <= n; j++) { const x = x0 + (x1 - x0) * j / n, y = y0 + (y1 - y0) * j / n; i.stroke([[x, y], [x - 1, y + 9], [x - 5, y + 19]], 1.5, i.INK, 0.85); i.stroke([[x, y], [x, y - 8]], 1, i.INK, 0.8); } const line = (dy, w, col) => { i.c.strokeStyle = i.rgba(col, 0.92); i.c.lineWidth = w; i.c.lineCap = 'round'; i.c.beginPath(); i.c.moveTo(x0, y0 + dy); i.c.lineTo(x1, y1 + dy); i.c.stroke(); }; line(1.2, 5, i.INK); line(0, 3.6, [150, 100, 60]); line(-8, 1.1, i.INK); } };
    road([[70, 268], [150, 286], [214, 326], [286, 372], [352, 398]]);
    i.tower(382, 412, 54, 2, 0.9);
    road([[1210, 238], [1128, 268], [1050, 324], [984, 366]]);
    i.tower(956, 382, 50, 1, 0.9);
    i.birds(690, 96, 8); i.sun(560, 74, 22, i.RED, 0.55); i.colophon('蜀道', 870, 58, 32, '蜀'); i.weave(); },

  'guandu': (cv) => { const i = makeInk(cv, 200); i.paper([214, 198, 166]);
    i.range({ base: 250, peaks: [[200, 60, 280], [560, 84, 300], [900, 50, 260], [1180, 90, 260]], al: 0.32, tint: i.BLUE, k: 41, texture: 0.4 }); i.mist(244, 36, 0.8);
    i.water(262, 330, 0.5, 90, [150, 112, 60]); i.range({ base: 540, peaks: [[640, 214, 1300]], al: 0.42, tint: i.OCHRE, k: 44, rough: 14, fade: 180, texture: 1.1, steep: 3 }); i.mist(330, 12, 0.7);
    i.smoke(820, 330, 120, 320, 330, 0.85); i.smoke(980, 340, 140, 330, 260, 0.85); i.smoke(700, 340, 90, 260, 260, 0.6);
    i.palisade(560, 1130, 356, 34, 0.7); for (const [x, y, q] of [[640, 372, 60], [748, 380, 74], [874, 374, 70], [990, 384, 80], [1096, 376, 62]]) { i.house(x, y, q); i.flame(x, y - q * 0.3, q * 0.95, q * 1.35); }
    i.palisade(530, 1170, 420, 40); i.banner(560, 388, 60, [52, 78, 98]); i.banner(1146, 388, 56, [52, 78, 98]);
    [[90, 470, 62], [176, 452, 58], [262, 474, 64], [356, 456, 58], [440, 478, 62]].forEach(([x, y, q]) => i.rider(x, y, q)); i.banner(140, 448, 92); i.banner(318, 446, 84);
    i.colophon('官渡', 60, 62, 34, '魏'); i.weave(); },
  'nanpi': (cv) => { const i = makeInk(cv, 205); i.paper([220, 214, 196]);
    i.range({ base: 262, peaks: [[300, 40, 400], [900, 54, 460]], al: 0.24, tint: i.BLUE, k: 51, texture: 0.3 }); i.mist(258, 34, 0.9);
    for (const [x, y, w, f] of [[640, 270, 66, 2], [740, 264, 96, 3], [850, 270, 70, 2]]) i.tower(x, y, w, f, 0.55);
    i.wall(500, 1010, 298, 66, 0.75); i.tower(752, 293, 118, 2); i.gate(752, 364, 32, 46); i.tower(510, 295, 62, 1); i.tower(1000, 295, 62, 1); for (let k = 0; k < 6; k++) i.banner(552 + k * 78, 294, 30, [52, 78, 98], 0.85, -1);
    i.mist(370, 26, 0.9); i.range({ base: 560, peaks: [[200, 160, 520], [600, 140, 420], [1130, 130, 460]], al: 0.3, tint: [120, 122, 118], k: 55, rough: 12, fade: 130, texture: 0.6, steep: 2 });
    [[196, 452, 66], [292, 440, 60], [392, 462, 68], [486, 446, 60], [588, 470, 66]].forEach(([x, y, q]) => i.rider(x, y, q)); i.banner(246, 436, 96); i.banner(440, 440, 88);
    i.pine(1150, 452, 128); i.pine(1216, 462, 92); i.pine(66, 446, 104); i.snow(520); i.colophon('南皮', 1196, 58, 34, '魏'); i.weave(); },
  'the-north': (cv) => { const i = makeInk(cv, 207); i.paper([224, 210, 178]);
    i.sun(330, 118, 30); i.range({ base: 300, peaks: [[160, 150, 200], [420, 120, 190], [700, 210, 210], [960, 140, 190], [1190, 190, 210]], al: 0.3, tint: i.BLUE, k: 61, texture: 0.7, rough: 40, steep: 1.2 }); i.mist(296, 40, 0.9);
    const top = i.range({ base: 440, peaks: [[120, 120, 260], [430, 170, 240], [760, 130, 230], [1120, 210, 300]], al: 0.62, tint: [128, 112, 78], k: 64, rough: 22, texture: 1.6, fade: 170, steep: 1.6, edge: 2 });
    for (const x of [372, 420, 470, 1060, 1110, 1162]) i.rider(x, top(x) + 3, 34, { dir: -1, col: [96, 84, 66], al: 0.75 }); for (const x of [446, 1136]) i.banner(x, top(x) + 2, 44, [120, 98, 60], 0.8, -1);
    i.mist(442, 36, 0.8); i.range({ base: 560, peaks: [[640, 100, 1200]], al: 0.45, tint: i.OCHRE, k: 68, rough: 12, fade: 100, texture: 0.8, steep: 3 });
    [[560, 486, 56], [642, 476, 54], [724, 490, 58], [810, 478, 54], [894, 492, 58], [976, 480, 54]].forEach(([x, y, q]) => i.rider(x, y, q)); i.banner(602, 474, 84); i.birds(860, 80, 7); i.colophon('白狼山', 1226, 46, 30, '魏'); i.weave(); },
  'the-fleet-of-wei': (cv) => { const i = makeInk(cv, 209); i.paper();
    i.range({ base: 268, peaks: [[120, 90, 260], [420, 120, 230], [760, 70, 260], [1080, 130, 280]], al: 0.28, tint: i.BLUE, k: 71, texture: 0.4 }); i.mist(262, 40, 0.95); i.water(280, 512, 0.5, 230);
    for (let k = 0; k < 9; k++) i.ship(560 + k * 82, 306 + (k % 3) * 7, 60, { sails: 1, al: 0.5, dir: -1 });
    for (let k = 0; k < 5; k++) i.ship(420 + k * 178, 366 + (k % 2) * 14, 126, { floors: 2, sails: k % 2, al: 0.8, dir: -1 });
    i.ship(330, 456, 190, { floors: 3, sails: 0, dir: -1 }); i.ship(690, 470, 200, { floors: 3, sails: 1, dir: -1 }); i.ship(1050, 460, 190, { floors: 3, sails: 0, dir: -1 });
    i.range({ base: 560, peaks: [[-20, 230, 240]], al: 0.7, tint: i.GREEN, k: 75, rough: 24, fade: 200, texture: 1.1, trees: 10 }); i.birds(250, 110, 7); i.colophon('長江', 1220, 52, 34, '魏'); i.weave(); },
  'crossing-the-river': (cv) => { const i = makeInk(cv, 201); i.paper([228, 208, 164]);
    i.range({ base: 236, peaks: [[260, 60, 300], [760, 90, 320], [1160, 54, 260]], al: 0.28, tint: i.BLUE, k: 81, texture: 0.4 }); i.mist(232, 36, 0.9); i.range({ base: 290, peaks: [[640, 54, 1500]], al: 0.4, tint: i.OCHRE, k: 82, rough: 10, fade: 60, texture: 0.6, steep: 4 }); i.palisade(860, 1200, 250, 22, 0.55); for (const x of [900, 980, 1070, 1160]) i.banner(x, 246, 36, [52, 78, 98], 0.75);
    i.water(276, 512, 1, 290, [172, 124, 58]); [[250, 330, 84], [470, 322, 78], [720, 332, 84], [380, 388, 116], [640, 384, 120], [900, 392, 116]].forEach(([x, y, w], k) => { i.ship(x, y, w, { sails: k % 2 ? 1 : 0, floors: 0 }); for (let j = 0; j < 5; j++) i.soldier(x - w * 0.26 + j * w * 0.12, y - w * 0.05, w * 0.24, { col: [150, 70, 44] }); i.banner(x + w * 0.36, y - w * 0.07, w * 0.42, [196, 146, 50]); });
    i.range({ base: 570, peaks: [[100, 170, 420], [640, 86, 420], [1200, 140, 420]], al: 0.55, tint: i.OCHRE, k: 86, rough: 14, fade: 130, texture: 1, steep: 2 }); [[90, 446, 62], [180, 456, 60], [270, 474, 62]].forEach(([x, y, q]) => i.rider(x, y, q, { col: [196, 146, 50] })); for (let k = 0; k < 14; k++) i.soldier(960 + k * 20, 484 - (k % 2) * 8 - k * 2, 46, { col: [150, 70, 44] }); i.banner(330, 470, 90, [196, 146, 50]); i.banner(1110, 462, 100, [196, 146, 50]); i.colophon('渡河', 60, 60, 34, '袁'); i.weave(); },
  'xuchang': (cv) => { const i = makeInk(cv, 196); i.paper();
    i.range({ base: 230, peaks: [[300, 60, 340], [960, 80, 360]], al: 0.24, tint: i.BLUE, k: 91, texture: 0.3 }); i.mist(236, 44, 0.95); for (const [x, y, w] of [[180, 300, 110], [1100, 300, 110], [330, 290, 84], [950, 290, 84]]) i.tower(x, y, w, 2, 0.6); i.mist(306, 22, 0.8);
    i.hall(640, 372, 470); i.hall(230, 392, 220, 0.85); i.hall(1050, 392, 220, 0.85);
    i.c.fillStyle = i.rgba([176, 160, 128], 0.45); i.c.beginPath(); i.c.moveTo(560, 372); i.c.lineTo(720, 372); i.c.lineTo(860, 512); i.c.lineTo(420, 512); i.c.fill(); for (let k = 0; k < 9; k++) { const t = k / 8, y = 384 + 118 * t; for (const d of [-1, 1]) { const x = 640 + d * (104 + 150 * t); i.soldier(x, y + 6, 40 + 34 * t, { col: [120, 40, 32] }); } i.stroke([[640 - 80 - 134 * t, y], [640, y + 0.5], [640 + 80 + 134 * t, y]], 0.9, i.INK, 0.35); }
    i.pine(90, 470, 130); i.pine(1192, 474, 138); i.birds(820, 70, 7); i.sun(420, 78, 24, i.RED, 0.55); i.colophon('許都', 1220, 58, 34, '袁'); i.weave(); },
  'ashes-of-luoyang': (cv) => { const i = makeInk(cv, 190); i.paper([208, 184, 146]);
    i.range({ base: 246, peaks: [[220, 90, 280], [640, 64, 300], [1080, 110, 300]], al: 0.36, tint: [96, 74, 66], k: 101, texture: 0.5 }); i.mist(248, 36, 0.6); i.smoke(330, 320, 130, 340, 300, 0.85); i.smoke(640, 320, 170, 340, 330, 0.95); i.smoke(960, 320, 140, 340, 260, 0.85);
    for (const [x, w, f] of [[300, 120, 2], [460, 90, 2], [860, 100, 3], [1010, 120, 2]]) { i.tower(x, 330, w, f, 0.85); i.flame(x + 8, 300, w * 0.8, w * 1.05); } i.hall(650, 352, 330, 0.9); i.flame(600, 300, 190, 150); i.flame(730, 292, 130, 120);
    i.wall(160, 560, 362, 58, 0.85); i.wall(730, 1120, 362, 58, 0.85); i.tower(645, 368, 130, 1); i.wall(560, 730, 366, 54, 0.9); i.gate(645, 420, 42, 50); i.mist(424, 22, 0.55); i.range({ base: 560, peaks: [[640, 126, 1300]], al: 0.5, tint: [112, 86, 60], k: 107, rough: 12, fade: 120, texture: 1, steep: 3 });
    for (let k = 0; k < 17; k++) i.soldier(120 + k * 34 + (k % 3) * 5, 478 + (k % 2) * 10, 34 + (k % 3) * 5, { col: i.r() < 0.5 ? [120, 98, 70] : [92, 92, 84], arm: 'none' }); i.rider(80, 484, 62, { dir: -1, col: [52, 78, 98] }); i.birds(1060, 90, 8); i.colophon('洛陽', 62, 56, 34, '袁'); i.weave(); },
  'central-plains': (cv) => { const i = makeInk(cv, 203); i.paper();
    i.range({ base: 226, peaks: [[180, 70, 280], [620, 46, 340], [1080, 84, 320]], al: 0.24, tint: i.BLUE, k: 111, texture: 0.3 }); i.mist(224, 36, 0.95); i.wall(760, 1020, 236, 28, 0.55); i.tower(890, 233, 54, 2, 0.6); i.tower(766, 234, 30, 1, 0.55); i.tower(1014, 234, 30, 1, 0.55); i.mist(262, 16, 0.6);
    i.fields(264, 512, 0.75); const riv = []; for (let x = 0; x <= 20; x++) riv.push([420 + Math.sin(x / 2.6) * 60 + x * 8, 262 + x * 12.6]); for (let k = 0; k < 20; k++) { i.c.strokeStyle = i.rgba([172, 176, 158], 0.95); i.c.lineCap = 'round'; i.c.lineWidth = 5 + k * 2.4; i.c.beginPath(); i.c.moveTo(...riv[k]); i.c.lineTo(...riv[k + 1]); i.c.stroke(); }
    for (const [x, y, q] of [[190, 336, 44], [240, 344, 50], [150, 350, 48], [800, 356, 50], [856, 348, 44], [1080, 420, 74], [1166, 408, 66]]) i.house(x, y, q); i.willow(286, 366, 84); i.willow(1020, 436, 118); i.willow(900, 366, 70); i.pine(90, 474, 130); [[640, 478, 58], [720, 488, 60], [806, 476, 56]].forEach(([x, y, q]) => i.rider(x, y, q, { col: [196, 146, 50] })); i.banner(680, 474, 88, [196, 146, 50]); i.birds(480, 90, 9); i.sun(1010, 92, 26, i.RED, 0.55); i.colophon('中原', 60, 60, 34, '袁'); i.weave(); },
  'jianye': (cv) => { const i = makeInk(cv, 280); i.paper();
    i.range({ base: 260, peaks: [[700, 100, 240], [960, 150, 260], [1200, 120, 220]], al: 0.3, tint: i.GREEN, k: 121, texture: 0.6 }); i.mist(256, 40, 0.95); i.water(290, 512, 0.5, 210);
    i.range({ base: 392, peaks: [[760, 90, 180], [1000, 116, 330], [1260, 100, 260]], al: 0.7, tint: [142, 78, 54], k: 124, rough: 20, fade: 120, texture: 1.3, steep: 3, edge: 2.2 }); i.tower(880, 276, 74, 2, 0.75); i.tower(1130, 270, 90, 3, 0.8); i.wall(700, 1290, 288, 44, 0.85); i.tower(1000, 284, 110, 2); i.tower(716, 286, 62, 2); for (let k = 0; k < 6; k++) i.banner(766 + k * 84, 284, 34, i.RED, 0.9, -1); i.mist(394, 20, 0.7, 640, 1300);
    [[120, 330, 70], [240, 338, 76], [380, 332, 72], [500, 344, 78]].forEach(([x, y, w]) => i.ship(x, y, w, { sails: 1, al: 0.7, flag: [196, 146, 50] })); i.ship(210, 420, 160, { floors: 2, sails: 1, flag: [196, 146, 50] }); i.ship(480, 450, 186, { floors: 3, sails: 1, flag: [196, 146, 50] }); i.willow(1190, 372, 84); i.birds(400, 110, 8); i.colophon('建業', 60, 60, 34, '袁'); i.weave(); },
  'hanzhong': (cv) => { const i = makeInk(cv, 219); i.paper();
    i.range({ base: 330, peaks: [[300, 230, 160], [520, 180, 150], [740, 250, 150], [980, 210, 160]], al: 0.26, tint: i.BLUE, k: 131, rough: 36, texture: 0.7, fade: 220, steep: 1.5 }); i.mist(322, 54, 0.95);
    i.range({ base: 540, peaks: [[60, 440, 340], [330, 260, 170]], al: 0.8, tint: [66, 98, 84], k: 134, rough: 44, texture: 2.2, fade: 360, trees: 20, steep: 2.4, edge: 2.6 }); i.range({ base: 540, peaks: [[1240, 450, 340], [950, 260, 180]], al: 0.8, tint: [66, 98, 84], k: 138, rough: 44, texture: 2.2, fade: 360, trees: 20, steep: 2.4, edge: 2.6 });
    i.wall(440, 850, 350, 92, 0.95); i.tower(645, 344, 190, 2); i.gate(645, 442, 52, 66); i.tower(462, 346, 74, 1); i.tower(828, 346, 74, 1); for (const x of [510, 556, 740, 784]) i.banner(x, 346, 50, i.GREEN.map((v) => v * 0.8)); i.range({ base: 580, peaks: [[645, 140, 700]], al: 0.45, tint: i.OCHRE, k: 139, rough: 8, fade: 90, texture: 0.7, steep: 5 }); i.mist(446, 14, 0.5, 420, 880); for (let k = 0; k < 14; k++) i.soldier(k < 7 ? 480 + k * 20 : 690 + (k - 7) * 20, 476 + (k % 2) * 8, 42, { col: [60, 96, 74] }); i.rider(645, 494, 70, { col: [60, 96, 74] });
    i.birds(640, 80, 7); i.colophon('漢中', 420, 58, 34, '蜀'); i.weave(); },
  'crossbows': (cv) => { const i = makeInk(cv, 231); i.paper();
    i.range({ base: 270, peaks: [[160, 150, 190], [420, 190, 200], [720, 130, 200], [1010, 200, 210], [1230, 150, 160]], al: 0.3, tint: i.GREEN, k: 141, texture: 0.7, rough: 34, steep: 1.5 }); i.mist(268, 44, 0.95); i.palisade(60, 1240, 318, 34, 0.65); for (const x of [250, 1060]) { i.palisade(x - 26, x + 26, 318, 70, 0.8); i.tower(x, 252, 66, 1, 0.85); } for (let k = 0; k < 8; k++) i.banner(330 + k * 88, 314, 58, k % 2 ? i.RED : i.GREEN.map((v) => v * 0.8), 0.85);
    i.range({ base: 580, peaks: [[640, 230, 1500]], al: 0.32, tint: i.OCHRE, k: 144, rough: 6, fade: 110, texture: 0.5, steep: 5 }); for (let row = 0; row < 3; row++) for (let k = 0; k < 12 - row; k++) i.soldier(130 + k * (54 + row * 6) + row * 22, 392 + row * 48, 62 + row * 15, { col: row % 2 ? [120, 46, 36] : [60, 96, 74], arm: 'bow' });
    for (const [x, y] of [[1040, 384], [1104, 414], [1176, 446]]) { i.stroke([[x - 12, y + 44], [x, y - 8]], 3, i.INK, 0.9); i.stroke([[x + 12, y + 44], [x, y - 8]], 3, i.INK, 0.9); i.c.fillStyle = i.rgba(i.PAPER, 1); i.c.beginPath(); i.c.arc(x, y, 24, 0, 7); i.c.fill(); for (const [q, col] of [[24, i.INK], [16, i.RED], [6, i.RED]]) { i.c.strokeStyle = i.rgba(col, 0.9); i.c.lineWidth = 2.4; i.c.beginPath(); i.c.arc(x, y, q, 0, 7); i.c.stroke(); } } for (let k = 0; k < 12; k++) { const x = 790 + i.R(0, 190), y = 350 + i.R(0, 80); i.stroke([[x, y], [x + 14, y + 0.6], [x + 28, y + 1.6]], 1.5, i.INK, 0.8); }
    i.colophon('連弩', 1224, 56, 34, '蜀'); i.weave(); },
  'wancheng': (cv) => { const i = makeInk(cv, 227); i.paper([226, 200, 160]);
    i.sun(280, 150, 44, i.RED, 0.66); i.range({ base: 280, peaks: [[140, 110, 260], [470, 150, 240], [820, 120, 260], [1150, 170, 270]], al: 0.32, tint: [104, 84, 96], k: 151, texture: 0.6 }); i.mist(276, 40, 0.9); i.wall(690, 1230, 316, 64, 0.8); i.tower(960, 311, 130, 2); i.gate(960, 380, 36, 50); i.tower(704, 313, 68, 2); i.tower(1216, 313, 68, 2); i.tower(850, 296, 56, 2, 0.5); i.tower(1080, 296, 66, 3, 0.5); for (let k = 0; k < 5; k++) i.banner(750 + k * 92, 312, 32, [52, 78, 98], 0.85, -1); i.mist(384, 20, 0.7);
    i.range({ base: 560, peaks: [[200, 180, 500], [620, 130, 420], [1000, 96, 600]], al: 0.5, tint: i.OCHRE, k: 156, rough: 14, fade: 140, texture: 1, steep: 2.2 }); for (let k = 0; k < 18; k++) i.soldier(300 + k * 26, 466 + (k % 3) * 9, 46, { col: [60, 96, 74] }); [[110, 424, 66], [200, 428, 64]].forEach(([x, y, q]) => i.rider(x, y, q, { col: [60, 96, 74] })); for (const x of [330, 460, 590, 720]) i.banner(x, 462, 92, i.GREEN.map((v) => v * 0.8)); i.pine(1170, 484, 120); i.pine(50, 440, 96); i.birds(620, 84, 7); i.colophon('宛城', 60, 56, 32, '蜀'); i.weave(); },
  'restore-the-han': (cv) => { const i = makeInk(cv, 234); i.paper([232, 214, 172]);
    i.sun(300, 96, 40, i.RED, 0.7); i.range({ base: 260, peaks: [[180, 120, 260], [440, 80, 220], [860, 84, 230], [1120, 130, 260]], al: 0.26, tint: i.BLUE, k: 161, texture: 0.5 }); i.mist(262, 46, 0.95); for (const [x, w] of [[250, 110], [1030, 110], [390, 86], [890, 86]]) i.tower(x, 330, w, 3, 0.6); i.mist(330, 24, 0.7); i.hall(640, 392, 400);
    i.wall(120, 560, 410, 62, 0.85); i.wall(720, 1160, 410, 62, 0.85); i.tower(560, 412, 84, 3); i.tower(720, 412, 84, 3); i.tower(136, 408, 76, 2); i.tower(1144, 408, 76, 2); for (let k = 0; k < 4; k++) { i.banner(210 + k * 84, 406, 46); i.banner(812 + k * 84, 406, 46); } i.mist(474, 16, 0.5); for (let k = 0; k < 7; k++) for (const d of [-1, 1]) i.soldier(640 + d * (54 + k * 26), 484 + (k % 2) * 8, 44, { col: [60, 96, 74] }); i.rider(640, 502, 74, { col: i.RED }); i.birds(880, 90, 8); i.colophon('漢室', 1220, 56, 34, '蜀'); i.weave(); },
  'jiangnan': (cv) => { const i = makeInk(cv, 226); i.paper();
    i.range({ base: 250, peaks: [[160, 100, 220], [380, 140, 200], [640, 90, 200], [900, 150, 220], [1180, 110, 220]], al: 0.26, tint: i.GREEN, k: 171, texture: 0.5, steep: 1.6 }); i.mist(250, 46, 0.98); i.water(270, 380, 0.4, 90); i.ship(340, 316, 58, { sails: 1, al: 0.75 }); i.ship(560, 304, 44, { sails: 1, al: 0.6 }); i.ship(760, 330, 66, { sails: 1, al: 0.8, dir: -1 });
    i.fields(376, 512, 0.75, [i.GREEN, [140, 160, 130], [170, 178, 140]]); for (const [x, y, q] of [[970, 372, 64], [1040, 380, 74], [1120, 370, 60], [180, 384, 62], [250, 376, 54]]) i.house(x, y, q); i.willow(890, 394, 120); i.willow(1190, 402, 150); i.willow(100, 412, 150); i.willow(320, 390, 90);
    for (const [x, y] of [[520, 440], [590, 452], [700, 436]]) { i.soldier(x, y, 40, { col: [92, 112, 120], arm: 'none' }); i.c.fillStyle = i.rgba([170, 136, 80], 1); i.c.beginPath(); i.c.moveTo(x - 9, y - 35); i.c.lineTo(x, y - 44); i.c.lineTo(x + 9, y - 35); i.c.fill(); } i.birds(520, 100, 9, 110); i.colophon('江南', 1224, 52, 32, '吳'); i.weave(); },
  'tower-ships': (cv) => { const i = makeInk(cv, 230); i.paper();
    i.range({ base: 262, peaks: [[220, 120, 220], [500, 80, 220], [1040, 130, 280]], al: 0.26, tint: i.BLUE, k: 181, texture: 0.4 }); i.mist(258, 42, 0.95); i.water(276, 512, 0.6, 250); for (let k = 0; k < 6; k++) i.ship(150 + k * 200, 314 + (k % 2) * 12, 76, { sails: 1, al: 0.55 });
    i.ship(250, 414, 240, { floors: 3, sails: 1 }); i.ship(1040, 424, 250, { floors: 3, sails: 1 }); i.ship(640, 456, 330, { floors: 4, sails: 1 }); for (const [x, y, w] of [[640, 440, 330], [250, 402, 240], [1040, 412, 250]]) for (let k = 0; k < 5; k++) i.banner(x - w * 0.42 + k * w * 0.035, y - w * 0.03, w * 0.13, i.RED, 0.9);
    i.sun(850, 90, 28, i.RED, 0.6); i.birds(430, 90, 7); i.colophon('樓船', 60, 58, 34, '吳'); i.weave(); },
  'baidi': (cv) => { const i = makeInk(cv, 222); i.paper();
    i.range({ base: 380, peaks: [[420, 280, 130], [560, 220, 120], [700, 300, 130]], al: 0.26, tint: i.BLUE, k: 191, rough: 36, texture: 0.6, fade: 260, steep: 1.8 }); i.mist(368, 60, 0.98); i.water(396, 512, 0.6, 130);
    i.range({ base: 520, peaks: [[-10, 480, 250], [200, 350, 150], [330, 190, 100]], al: 0.82, tint: [66, 98, 84], k: 194, rough: 48, texture: 2.4, fade: 380, trees: 20, steep: 3, edge: 2.7 }); const top = i.range({ base: 520, peaks: [[1290, 420, 160], [1000, 300, 230]], al: 0.82, tint: [142, 84, 58], k: 199, rough: 30, texture: 2.2, fade: 330, trees: 12, steep: 3.4, edge: 2.7 });
    i.wall(900, 1100, 226, 28, 0.9); i.tower(1000, 224, 96, 3); i.tower(914, 226, 46, 1); i.tower(1086, 226, 46, 1); i.banner(946, 222, 40, i.GREEN.map((v) => v * 0.8)); i.mist(440, 28, 0.6, 300, 900); i.ship(560, 456, 92, { sails: 1 }); i.ship(690, 478, 110, { floors: 2, sails: 1 }); i.ship(450, 436, 62, { sails: 1, al: 0.8 }); i.birds(620, 120, 8); i.colophon('白帝城', 860, 40, 26, '吳'); i.weave(); },
  'xiapi': (cv) => { const i = makeInk(cv, 198); i.paper([220, 206, 176]);
    i.range({ base: 226, peaks: [[240, 40, 320], [700, 30, 340], [1120, 50, 300]], al: 0.24, tint: i.BLUE, k: 201, texture: 0.3 }); i.mist(226, 36, 0.95);
    for (const [x, w, f] of [[900, 74, 2], [1010, 92, 3], [1090, 66, 2]]) i.tower(x, 250, w, f, 0.55); i.wall(800, 1200, 272, 50, 0.85); i.tower(1000, 268, 118, 2); i.gate(1000, 322, 32, 38); i.tower(814, 270, 58, 2); i.tower(1186, 270, 58, 2); for (let k = 0; k < 4; k++) i.banner(856 + k * 84 + (k > 1 ? 24 : 0), 270, 32, [52, 78, 98], 0.85, -1); i.mist(326, 14, 0.6);
    i.fields(334, 420, 0.5, [i.OCHRE, [196, 168, 96], [170, 166, 120]]); for (const [x, y, q] of [[690, 352, 46], [742, 360, 52]]) i.house(x, y, q); i.willow(630, 366, 80); i.willow(1230, 372, 96);
    [[150, 368, 46], [214, 360, 42], [280, 372, 48], [346, 362, 44], [412, 374, 48]].forEach(([x, y, q]) => i.rider(x, y, q, { col: [52, 78, 98] })); i.banner(182, 362, 66, [52, 78, 98]); i.banner(314, 364, 66, [52, 78, 98]);
    i.water(408, 512, 0.85, 170); i.mist(410, 9, 0.6); i.ship(210, 464, 118, { floors: 2, sails: 1 }); i.ship(480, 476, 104, { sails: 1 }); i.ship(760, 470, 140, { floors: 2, sails: 1 }); i.ship(1050, 478, 112, { sails: 1 }); i.birds(560, 100, 7); i.colophon('下邳', 62, 56, 34, '吳'); i.weave(); },
};
