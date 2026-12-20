// World's Worst Guard Dog: The Snack Heist.
// A wordless cartoon, drawn pixel by pixel and written as a 1024x1024 PNG:
// a huge, proud guard dog in a blue cap holds a ladder steady with both
// front paws while a masked raccoon climbs it to a tipped cookie jar on
// the kitchen counter, sack already bulging. No letters anywhere; the
// joke is the dog's dopey pride and the raccoon's grin.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const W = 1024;
const H = 1024;
type RGB = [number, number, number];
const px = new Uint8Array(W * H * 3);

function set(x: number, y: number, c: RGB): void {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
  const i = (iy * W + ix) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function rect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.floor(y0); y < y1; y++)
    for (let x = Math.floor(x0); x < x1; x++) set(x, y, c);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB, rot = 0): void {
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const R = Math.max(rx, ry) + 2;
  for (let y = Math.floor(cy - R); y <= cy + R; y++)
    for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = (dx * cos + dy * sin) / rx;
      const v = (-dx * sin + dy * cos) / ry;
      if (u * u + v * v <= 1) set(x, y, c);
    }
}
function circle(cx: number, cy: number, r: number, c: RGB): void {
  ellipse(cx, cy, r, r, c);
}
function poly(pts: [number, number][], c: RGB): void {
  const ys = pts.map((p) => p[1]);
  const y0 = Math.floor(Math.min(...ys));
  const y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= y && by > y) || (by <= y && ay > y))
        xs.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) rect(xs[i], y, xs[i + 1], y + 1, c);
  }
}
function line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB): void {
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1;
  for (let i = 0; i <= steps; i++)
    circle(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, w / 2, c);
}
function ring(cx: number, cy: number, r: number, w: number, c: RGB): void {
  for (let a = 0; a < Math.PI * 2; a += 0.004)
    circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, w / 2, c);
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, w: number, c: RGB): void {
  for (let a = a0; a <= a1; a += 0.004)
    circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, w / 2, c);
}
function heart(cx: number, cy: number, s: number, c: RGB): void {
  circle(cx - s * 0.45, cy - s * 0.25, s * 0.52, c);
  circle(cx + s * 0.45, cy - s * 0.25, s * 0.52, c);
  poly(
    [
      [cx - s * 0.92, cy - s * 0.05],
      [cx + s * 0.92, cy - s * 0.05],
      [cx, cy + s * 1.05],
    ],
    c,
  );
}
function star(cx: number, cy: number, r: number, c: RGB): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  poly(pts, c);
}
function cookie(cx: number, cy: number, r: number): void {
  circle(cx, cy, r, [196, 128, 62]);
  circle(cx, cy, r * 0.86, [222, 160, 84]);
  const chips: [number, number][] = [
    [-0.4, -0.3],
    [0.25, -0.45],
    [0.45, 0.2],
    [-0.15, 0.35],
    [0.05, -0.05],
    [-0.55, 0.25],
  ];
  for (const [dx, dy] of chips) circle(cx + dx * r, cy + dy * r, r * 0.14, [92, 52, 28]);
}

// Palette
const WALL: RGB = [255, 238, 199];
const WALL2: RGB = [250, 222, 170];
const FLOOR: RGB = [196, 138, 92];
const FLOOR2: RGB = [172, 114, 72];
const INK: RGB = [58, 40, 34];
const DOG: RGB = [232, 168, 92];
const DOG_D: RGB = [196, 124, 58];
const CREAM: RGB = [255, 240, 214];
const BLUE: RGB = [46, 92, 168];
const BLUE_D: RGB = [32, 66, 128];
const RED: RGB = [214, 64, 64];
const GREY: RGB = [128, 132, 140];
const GREY_D: RGB = [84, 88, 98];
const WOOD: RGB = [150, 96, 56];
const WOOD_D: RGB = [116, 70, 40];

// ---- kitchen ----
rect(0, 0, W, 800, WALL);
for (let x = 0; x < W; x += 128) rect(x, 0, x + 4, 800, WALL2);
rect(0, 800, W, H, FLOOR);
for (let y = 840; y < H; y += 46) rect(0, y, W, y + 5, FLOOR2);
rect(0, 788, W, 802, WOOD_D);
// window, night outside, moon (the heist is after hours)
rect(56, 70, 330, 350, [255, 255, 255]);
rect(72, 86, 314, 334, [38, 52, 96]);
circle(248, 150, 40, [250, 240, 190]);
circle(232, 140, 36, [38, 52, 96]);
for (const [sx, sy] of [[110, 130], [150, 210], [110, 280], [270, 260], [200, 300]] as [number, number][])
  star(sx, sy, 9, [255, 244, 190]);
rect(186, 86, 200, 334, [255, 255, 255]);
rect(72, 202, 314, 216, [255, 255, 255]);
// wall clock, no numerals, hands at snack o'clock
circle(470, 150, 62, [255, 255, 255]);
ring(470, 150, 62, 10, INK);
line(470, 150, 470, 108, 9, INK);
line(470, 150, 502, 168, 9, INK);
circle(470, 150, 8, RED);
// hanging pans
line(620, 60, 620, 110, 6, INK);
circle(620, 150, 42, GREY);
circle(620, 150, 32, GREY_D);
line(730, 60, 730, 100, 6, INK);
circle(730, 132, 34, [178, 84, 60]);
circle(730, 132, 25, [150, 64, 46]);

// counter on the right, high enough to need a ladder
rect(590, 452, W, 492, WOOD);
rect(590, 452, W, 466, [178, 120, 74]);
rect(612, 492, W, 800, [96, 140, 132]);
for (const dx of [650, 790, 920]) {
  rect(dx, 530, dx + 110, 760, [84, 124, 116]);
  circle(dx + 88, 645, 9, [240, 200, 90]);
}
rect(612, 492, W, 510, [76, 112, 104]);

// tipped cookie jar on the counter, lid off, cookies spilling
ellipse(918, 400, 74, 58, [190, 224, 232], -0.5);
ellipse(918, 400, 58, 44, [222, 160, 84], -0.5);
cookie(896, 386, 24);
cookie(940, 416, 22);
ellipse(862, 356, 30, 20, [160, 200, 214], -0.5);
ellipse(862, 356, 19, 12, [120, 170, 190], -0.5);
arc(918, 400, 66, 2.6, 4.4, 8, [255, 255, 255]); // glass highlight
circle(972, 452, 26, RED);
circle(972, 452, 10, [170, 44, 44]);
cookie(838, 436, 26);
cookie(792, 448, 22);
cookie(884, 448, 20);
// a crinkle chip bag and snack bars beside the jar: the whole haul
poly([[612, 452], [632, 372], [700, 360], [716, 452]], RED);
poly([[632, 372], [700, 360], [706, 392], [626, 402]], [246, 180, 60]);
circle(666, 424, 24, [255, 240, 200]);
cookie(666, 424, 17);
rect(724, 424, 792, 446, [80, 160, 90]);
rect(724, 424, 792, 434, [60, 130, 70]);

// ---- ladder, leaning to the counter, dog holding it ----
const lad = (t: number): [number, number] => [486 + t * 230, 880 - t * 440];
// dark outline pass first so the ladder reads against dog and cabinets
line(468, 900, 698, 448, 30, INK);
line(552, 900, 782, 448, 30, INK);
line(468, 900, 698, 448, 20, [196, 140, 84]);
line(552, 900, 782, 448, 20, [196, 140, 84]);
for (let i = 1; i <= 6; i++) {
  const t = i / 7;
  const [x, y] = lad(t);
  line(x - 42, y + 8, x + 42, y - 8, 18, INK);
  line(x - 42, y + 8, x + 42, y - 8, 11, [222, 176, 112]);
}

// ---- the raccoon, halfway up, sack bulging, delighted ----
const RX = 636;
const RY = 512;
// striped tail curling out behind
for (let i = 0; i < 7; i++) {
  const a = 2.4 + i * 0.42;
  const tx = RX - 78 + Math.cos(a) * (46 + i * 9);
  const ty = RY + 66 + Math.sin(a) * (40 + i * 6);
  circle(tx, ty, 27 - i * 2, i % 2 ? GREY_D : GREY);
}
// body
ellipse(RX, RY + 52, 66, 78, GREY, -0.25);
ellipse(RX + 14, RY + 66, 42, 54, [206, 210, 216], -0.25);
// sack over one shoulder, cookies poking out
ellipse(RX - 86, RY - 6, 52, 62, [168, 138, 92], 0.3);
ellipse(RX - 86, RY - 6, 40, 50, [190, 160, 110], 0.3);
cookie(RX - 104, RY - 66, 24);
cookie(RX - 66, RY - 74, 20);
poly([[RX - 96, RY - 52], [RX - 70, RY - 52], [RX - 84, RY - 30]], [140, 112, 70]);
// legs gripping a rung
line(RX - 26, RY + 118, RX - 52, RY + 168, 30, GREY_D);
line(RX + 36, RY + 112, RX + 58, RY + 156, 30, GREY_D);
ellipse(RX - 56, RY + 172, 24, 13, INK, 0.3);
ellipse(RX + 62, RY + 160, 24, 13, INK, -0.3);
// one arm reaching for the jar, one hugging the sack
line(RX + 44, RY + 6, RX + 142, RY - 70, 28, GREY);
cookie(RX + 158, RY - 82, 27); // already got one
circle(RX + 140, RY - 66, 17, INK);
line(RX - 40, RY + 16, RX - 88, RY + 30, 28, GREY);
circle(RX - 92, RY + 32, 18, INK);
// head with burglar mask
circle(RX - 44, RY - 78, 24, GREY_D);
circle(RX + 46, RY - 82, 24, GREY_D);
circle(RX - 44, RY - 78, 12, [240, 190, 190]);
circle(RX + 46, RY - 82, 12, [240, 190, 190]);
ellipse(RX, RY - 46, 62, 54, GREY);
ellipse(RX, RY - 22, 40, 30, [226, 228, 232]);
ellipse(RX, RY - 58, 60, 24, INK); // mask band
circle(RX - 24, RY - 58, 13, [255, 255, 255]);
circle(RX + 26, RY - 58, 13, [255, 255, 255]);
circle(RX - 20, RY - 60, 6, INK);
circle(RX + 30, RY - 60, 6, INK);
ellipse(RX + 2, RY - 34, 11, 8, INK);
arc(RX + 2, RY - 30, 24, 0.25, Math.PI - 0.6, 7, INK); // smug grin
circle(RX - 46, RY - 30, 11, [246, 168, 168]);
circle(RX + 50, RY - 32, 11, [246, 168, 168]);

// ---- the guard dog: huge, upright, holding the ladder, beaming ----
// tail wagging hard
arc(150, 700, 96, -0.6, 1.5, 34, DOG_D);
arc(150, 700, 128, -0.4, 1.2, 10, [214, 170, 120]);
arc(150, 700, 152, -0.2, 0.9, 10, [214, 170, 120]);
// hind legs and big feet
ellipse(268, 856, 52, 92, DOG, 0.15);
ellipse(420, 856, 52, 92, DOG, -0.15);
ellipse(246, 946, 66, 26, DOG_D);
ellipse(446, 946, 66, 26, DOG_D);
for (const fx of [216, 252, 416, 452]) line(fx, 932, fx, 958, 6, INK);
// body
ellipse(345, 690, 138, 178, DOG);
ellipse(352, 716, 92, 132, CREAM);
// front paws gripping the ladder rails, arms stretched out helping
line(428, 606, 562, 700, 52, DOG);
line(452, 668, 606, 778, 52, DOG);
circle(568, 704, 35, DOG_D);
circle(612, 782, 35, DOG_D);
for (const [fx, fy] of [[550, 682], [576, 678], [594, 760], [620, 756]] as [number, number][])
  line(fx, fy, fx + 8, fy + 24, 6, INK);
// head: big, dopey, proud
ellipse(238, 452, 44, 96, DOG_D, 0.35); // floppy ear
ellipse(452, 452, 44, 96, DOG_D, -0.35);
ellipse(345, 440, 128, 112, DOG);
ellipse(345, 500, 78, 56, CREAM);
// eyes squeezed shut with pride, brows up (below the cap brim, visible)
arc(292, 438, 27, Math.PI * 1.08, Math.PI * 1.92, 12, INK);
arc(398, 438, 27, Math.PI * 1.08, Math.PI * 1.92, 12, INK);
arc(292, 412, 30, Math.PI * 1.15, Math.PI * 1.8, 8, DOG_D);
arc(398, 412, 30, Math.PI * 1.2, Math.PI * 1.85, 8, DOG_D);
// nose, huge grin, tongue out
ellipse(345, 478, 34, 24, INK);
circle(334, 470, 9, [120, 110, 110]);
arc(345, 492, 62, 0.35, Math.PI - 0.35, 12, INK);
ellipse(392, 548, 26, 42, [246, 130, 150], -0.25);
line(392, 522, 398, 578, 6, [214, 96, 120]);
circle(258, 496, 20, [246, 168, 140]);
circle(434, 496, 20, [246, 168, 140]);
// guard cap with a star badge (no lettering), tilted jauntily
poly([[258, 368], [432, 356], [408, 282], [284, 292]], BLUE);
ellipse(346, 288, 66, 24, BLUE_D);
ellipse(345, 370, 112, 18, BLUE_D);
star(346, 326, 25, [250, 206, 70]);
// collar with round tag
arc(345, 528, 96, 0.5, Math.PI - 0.5, 26, RED);
circle(345, 622, 24, [250, 206, 70]);
star(345, 622, 13, [196, 144, 32]);

// hearts: he adores his new best friend
heart(520, 300, 30, RED);
heart(588, 228, 22, [240, 110, 130]);
heart(468, 214, 18, [240, 140, 150]);
// crumbs and a dropped cookie trail to the door
cookie(560, 940, 24);
cookie(660, 966, 18);
cookie(150, 972, 20);
for (const [cx, cy] of [[610, 920], [720, 940], [500, 972], [240, 940]] as [number, number][])
  circle(cx, cy, 6, [160, 104, 54]);

// ---- PNG encode (RGBA-free, 8-bit RGB, filter 0 rows) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) {
  raw[y * (1 + W * 3)] = 0;
  Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type RGB
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);
if (png.length > 1_048_576) throw new Error(`PNG is ${png.length} bytes, over the 1 MiB gate`);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
