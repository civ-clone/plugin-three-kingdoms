// How far apart two colours look: the CIE's colour difference formula of 2000 (CIEDE2000), on colours written as
//  `#RRGGBB`. The renderer puts a player in other colours when its fill is nearer than 20 to one already playing.

type Lab = [number, number, number];

const lab = (colour: string): Lab => {
  const [r, g, b] = [1, 3, 5]
      .map((index) => parseInt(colour.slice(index, index + 2), 16) / 255)
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4
      ) as [number, number, number],
    f = (t: number): number =>
      t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116,
    // D65.
    x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047),
    y = f(0.2126 * r + 0.7152 * g + 0.0722 * b),
    z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);

  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
};

const radians = (degrees: number): number => (degrees * Math.PI) / 180,
  hue = (b: number, a: number): number =>
    ((((Math.atan2(b, a) * 180) / Math.PI) % 360) + 360) % 360;

export const deltaE = (one: string, other: string): number => {
  const [L1, a1, b1] = lab(one),
    [L2, a2, b2] = lab(other),
    meanC = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2,
    G = 0.5 * (1 - Math.sqrt(meanC ** 7 / (meanC ** 7 + 25 ** 7))),
    a1p = a1 * (1 + G),
    a2p = a2 * (1 + G),
    C1 = Math.hypot(a1p, b1),
    C2 = Math.hypot(a2p, b2),
    h1 = hue(b1, a1p),
    h2 = hue(b2, a2p),
    grey = C1 * C2 === 0,
    dL = L2 - L1,
    dC = C2 - C1,
    dh = grey
      ? 0
      : Math.abs(h2 - h1) <= 180
      ? h2 - h1
      : h2 > h1
      ? h2 - h1 - 360
      : h2 - h1 + 360,
    dH = 2 * Math.sqrt(C1 * C2) * Math.sin(radians(dh / 2)),
    meanL = (L1 + L2) / 2,
    meanCp = (C1 + C2) / 2,
    meanH = grey
      ? h1 + h2
      : Math.abs(h1 - h2) <= 180
      ? (h1 + h2) / 2
      : h1 + h2 < 360
      ? (h1 + h2 + 360) / 2
      : (h1 + h2 - 360) / 2,
    T =
      1 -
      0.17 * Math.cos(radians(meanH - 30)) +
      0.24 * Math.cos(radians(2 * meanH)) +
      0.32 * Math.cos(radians(3 * meanH + 6)) -
      0.2 * Math.cos(radians(4 * meanH - 63)),
    SL = 1 + (0.015 * (meanL - 50) ** 2) / Math.sqrt(20 + (meanL - 50) ** 2),
    SC = 1 + 0.045 * meanCp,
    SH = 1 + 0.015 * meanCp * T,
    RT =
      -Math.sin(radians(60 * Math.exp(-(((meanH - 275) / 25) ** 2)))) *
      2 *
      Math.sqrt(meanCp ** 7 / (meanCp ** 7 + 25 ** 7));

  return Math.sqrt(
    (dL / SL) ** 2 +
      (dC / SC) ** 2 +
      (dH / SH) ** 2 +
      RT * (dC / SC) * (dH / SH)
  );
};

export default deltaE;
