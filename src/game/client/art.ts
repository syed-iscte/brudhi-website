/**
 * All pictures of the game, drawn in code as flat layers of cut paper.
 * Everything here is original artwork. The colours follow the purple of the BRUDHI website.
 */
import type { PuzzleId } from "../logic/machine.ts";
import type { Mood } from "../schema.ts";

const C = {
  night: "#1f0b38",
  deep: "#2f0b46",
  plum: "#47146a",
  grape: "#5f1f8c",
  lilac: "#b58ad0",
  snow: "#f3edfb",
  shade: "#d9cbea",
  cream: "#fbf0da",
  amber: "#f2c14e",
  gold: "#d99a2b",
  coral: "#e07a5f",
  sage: "#7fb89a",
  pine: "#2c6e5b",
  pineDark: "#1f5547",
  wood: "#8a4f3d",
  woodDark: "#66372c",
  skin: "#c98a63",
  skinShade: "#b27450",
  ink: "#2b1140",
  // The colours of Silas: cold and grey.
  stone: "#8d88a3",
  stoneLight: "#aaa5bd",
  stoneDark: "#65607c",
  cloak: "#4d4863",
  cloakDark: "#383349",
  face: "#c3bed2",
} as const;

const svg = (viewBox: string, content: string, className = "", extra = ""): string =>
  `<svg viewBox="${viewBox}" class="${className}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" ${extra}>${content}</svg>`;

const times = (count: number, draw: (i: number) => string): string =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");

// ---------- Scenery ----------

export const hills = (): string =>
  svg(
    "0 0 1440 400",
    `<path fill="#3a1258" d="M0 190C160 90 300 110 470 170S760 250 930 150s340-110 510 10v240H0z"/>
<path fill="#4b1870" d="M0 280c200-90 360-60 560-10s420 40 600-40 220-20 280 10v160H0z"/>
<path fill="${C.shade}" d="M0 340c220-60 420-40 700-14s520 20 740-26v100H0z"/>
<path fill="${C.snow}" d="M0 362c260-44 480-26 740-8s480 12 700-16v62H0z"/>`,
    "hills",
    'preserveAspectRatio="none"',
  );

/** The silo on the hill. Two amber eyes look out of the window. */
export const silo = (): string =>
  svg(
    "0 0 260 400",
    `<path fill="#341050" d="M0 400c10-70 60-118 130-118s120 48 130 118z"/>
<path fill="${C.stoneDark}" d="M62 120h136v196c-40 16-96 16-136 0z"/>
<path fill="${C.stone}" d="M62 120h92v206c-32 4-66 0-92-10z"/>
<path fill="${C.stoneLight}" d="M62 120h30v204c-12-2-22-4-30-8z"/>
${times(4, (i) => `<path fill="none" stroke="${C.cloak}" stroke-width="3" opacity=".55" d="M62 ${166 + i * 40}c40 12 96 12 136 0"/>`)}
<path fill="${C.cloak}" d="M130 34 44 124c50 22 122 22 172 0z"/>
<path fill="${C.cloakDark}" d="m130 34 86 90c-22 10-50 15-78 16z"/>
<path fill="${C.snow}" d="M130 26 84 76c10 10 18-2 26 6s14 10 22 0 16 2 24 4 14 0 18-8z"/>
<circle cx="130" cy="26" r="8" fill="${C.stoneLight}"/>
<rect x="98" y="178" width="64" height="52" rx="6" fill="${C.night}"/>
<g class="eyes"><path fill="${C.amber}" d="m108 196 16 6-4 8-12-2zM152 196l-16 6 4 8 12-2z"/></g>
<path fill="none" stroke="${C.cloakDark}" stroke-width="5" d="M98 178h64v52H98z"/>
<rect x="112" y="262" width="36" height="58" rx="4" fill="${C.cloakDark}"/>
<circle cx="130" cy="290" r="9" fill="${C.amber}"/><rect x="127" y="290" width="6" height="14" fill="${C.amber}"/>
<path fill="${C.snow}" d="M30 336c30-26 64-22 100-18s70-4 100 18c20 18 26 40 30 64H0c4-26 12-48 30-64z"/>`,
    "silo",
  );

const litWindow = (x: number, y: number, w = 22, h = 28): string =>
  `<rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C.amber}"/><path stroke="${C.woodDark}" stroke-width="3" fill="none" d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}"/>`;

const house = (
  x: number,
  width: number,
  height: number,
  roof: number,
  wall: string,
  side: string,
  inside: string,
): string => {
  const top = 300 - height;
  const right = x + width;
  const middle = x + width / 2;
  return `<path fill="${wall}" d="M${x} ${top}h${width}v${height + 20}H${x}z"/>
<path fill="${side}" d="M${right - width * 0.22} ${top}H${right}v${height + 20}h${-width * 0.22}z"/>
<path fill="${C.woodDark}" d="M${x - 12} ${top + 4} ${middle} ${top - roof}l${width / 2 + 12} ${roof + 4}z"/>
<path fill="${C.snow}" d="M${x - 16} ${top + 2} ${middle} ${top - roof - 10}l${width / 2 + 16} ${roof + 12}c-8 8-14-4-22-2s-10-10-18-8l${-width / 2 + 24} ${-roof + 12}-${width / 2 - 24} ${roof - 12}c-8-4-12 6-18 6s-14 12-22 4z"/>
${inside}`;
};

/** The village square: houses, the clock tower that waits for New Year, and the Christmas tree. */
export const village = (): string =>
  svg(
    "0 0 1000 340",
    `${house(40, 120, 92, 62, "#7a3f86", "#653071", litWindow(62, 228) + litWindow(112, 228) + `<rect x="84" y="268" width="26" height="46" rx="4" fill="${C.woodDark}"/>`)}
${house(168, 104, 128, 54, "#a4576f", "#8a455c", litWindow(188, 190) + litWindow(228, 190) + litWindow(188, 240) + litWindow(228, 240))}
${house(730, 112, 118, 58, "#8c4a94", "#74397c", litWindow(750, 202) + litWindow(796, 202) + litWindow(750, 248) + `<rect x="794" y="250" width="28" height="66" rx="4" fill="${C.woodDark}"/>`)}
${house(852, 116, 88, 60, "#b0606a", "#944d57", litWindow(874, 232) + litWindow(920, 232))}
<g><path fill="#6b2a94" d="M592 96h92v224h-92z"/><path fill="#57207b" d="M662 96h22v224h-22z"/>
<path fill="${C.woodDark}" d="m582 100 56-82 56 82z"/>
<path fill="${C.snow}" d="m578 102 60-92 60 92c-8 8-14-6-22-4s-10-12-16-12l-22-34-24 36c-8-2-8 10-16 8s-12 14-20 6z"/>
<circle cx="638" cy="134" r="31" fill="${C.woodDark}"/><circle cx="638" cy="134" r="26" fill="${C.cream}"/>
<path stroke="${C.ink}" stroke-width="4" stroke-linecap="round" d="m638 134-6-14M638 134l-2-21"/>
<circle cx="638" cy="134" r="3.5" fill="${C.coral}"/>
${litWindow(606, 186)}${litWindow(644, 186)}${litWindow(606, 234)}${litWindow(644, 234)}</g>
<g class="lights-string"><path fill="none" stroke="${C.ink}" stroke-width="2.5" d="M220 138c60 60 120 66 176 34M396 172c70 40 140 10 200-46M690 120c20 44 50 60 96 60"/>
${(
  [
    [246, 160],
    [280, 180],
    [318, 190],
    [358, 186],
    [440, 188],
    [484, 186],
    [526, 170],
    [564, 148],
    [704, 144],
    [730, 166],
    [760, 177],
  ] as const
)
  .map(
    ([x, y], i) =>
      `<circle class="bulb bulb-${i % 3}" cx="${x}" cy="${y + 6}" r="6" fill="${[C.amber, C.coral, C.sage][i % 3]}"/>`,
  )
  .join("")}</g>
${tree(396, 318, 1.22)}
${present(470, 300, 34, C.coral, C.cream)}${present(330, 304, 30, "#8517ac", C.amber)}${present(508, 306, 24, C.sage, C.coral)}`,
    "village",
  );

/** A Christmas tree that stands on the given point. */
function tree(x: number, y: number, scale: number): string {
  const layer = (top: number, half: number, height: number): string =>
    `<path fill="${C.pine}" d="M0 ${top}-${half} ${top + height}c${half * 0.5} 12 ${half * 1.5} 12 ${half * 2} 0z"/><path fill="${C.pineDark}" d="M0 ${top}l${half} ${height}c-${half * 0.3} 8-${half * 0.6} 9-${half * 0.75} 9z"/>`;
  const bulbs = [
    [-30, -38],
    [4, -32],
    [34, -40],
    [-18, -74],
    [16, -70],
    [-8, -108],
    [12, -112],
    [0, -140],
  ] as const;
  return `<g transform="translate(${x} ${y}) scale(${scale})"><rect x="-8" y="-28" width="16" height="30" fill="${C.woodDark}"/>
${layer(-96, 58, 72)}${layer(-132, 46, 62)}${layer(-164, 34, 54)}
<path fill="none" stroke="${C.amber}" stroke-width="2.5" opacity=".75" d="M-46-34c30 14 66 8 88-6M-34-70c22 12 48 6 64-6M-22-106c14 8 30 4 42-6"/>
${bulbs.map(([bx, by], i) => `<circle class="bulb bulb-${i % 3}" cx="${bx}" cy="${by}" r="5" fill="${[C.coral, C.cream, C.lilac][i % 3]}"/>`).join("")}
<path class="tree-star" fill="${C.amber}" d="m0-190 7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z"/></g>`;
}

function present(x: number, y: number, size: number, paper: string, ribbon: string): string {
  const half = size / 2;
  return `<g transform="translate(${x} ${y})"><rect width="${size}" height="${size * 0.8}" rx="3" fill="${paper}"/><path fill="${ribbon}" d="M${half - 3} 0h6v${size * 0.8}h-6z"/><path fill="none" stroke="${ribbon}" stroke-width="4" d="M${half} 0c-12-12-16 0 0 0 16 0 12-12 0 0"/></g>`;
}

// ---------- People ----------

const EYES: Record<Mood, string> = {
  grumpy: `<path fill="${C.amber}" d="m83 100 18 7-3 9-14-3zM137 100l-18 7 3 9 14-3z"/><circle cx="93" cy="109" r="2.6" fill="${C.ink}"/><circle cx="127" cy="109" r="2.6" fill="${C.ink}"/><path stroke="${C.cloakDark}" stroke-width="6" stroke-linecap="round" d="m78 92 24 9M142 92l-24 9"/>`,
  shocked: `<circle cx="92" cy="107" r="10" fill="${C.amber}"/><circle cx="128" cy="107" r="10" fill="${C.amber}"/><circle cx="92" cy="107" r="3" fill="${C.ink}"/><circle cx="128" cy="107" r="3" fill="${C.ink}"/><path stroke="${C.cloakDark}" stroke-width="6" stroke-linecap="round" d="m80 90 18-5M140 90l-18-5"/>`,
  soft: `<path fill="${C.amber}" d="M83 104h18v9H84zM137 104h-18v9h17z"/><circle cx="93" cy="109" r="3" fill="${C.ink}"/><circle cx="127" cy="109" r="3" fill="${C.ink}"/><path stroke="${C.cloakDark}" stroke-width="6" stroke-linecap="round" d="m78 97 22-7M142 97l-22-7"/>`,
  happy: `<path fill="none" stroke="${C.gold}" stroke-width="6" stroke-linecap="round" d="M82 112c4-10 14-10 18 0M120 112c4-10 14-10 18 0"/><path stroke="${C.cloakDark}" stroke-width="6" stroke-linecap="round" d="m80 94 18-5M140 94l-18-5"/>`,
  calm: "",
};
EYES.calm = EYES.soft;
const MOUTH: Record<Mood, string> = {
  grumpy: `<path fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round" d="M96 144c8-8 20-8 28 0"/>`,
  shocked: `<path fill="${C.ink}" d="M102 136h16l4 14-12 8-12-8z"/>`,
  soft: `<path fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round" d="M99 142h22"/>`,
  happy: `<path fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round" d="M94 138c8 12 24 12 32 0"/>`,
  calm: "",
};
MOUTH.calm = MOUTH.soft;

/**
 * Silas Silo: cold, angular, and shaped like the silo that he lives in.
 * His hood is the roof, his cloak is the tower, and he never lets go of his folders.
 */
export const silas = (mood: Mood): string => {
  const happy = mood === "happy";
  return svg(
    "0 -14 220 294",
    `<path fill="${C.cloakDark}" d="M58 150h104l34 130H24z"/>
<path fill="${C.cloak}" d="M58 150h62l-4 130H24z"/>
<path fill="none" stroke="${C.cloakDark}" stroke-width="3" opacity=".7" d="M46 196c40 10 88 10 128 0M36 236c48 12 100 12 148 0"/>
<path fill="${C.face}" d="M72 82h76l6 44-20 36-24 14-24-14-20-36z"/>
<path fill="${C.stoneLight}" d="M110 82h38l6 44-20 36-24 14z" opacity=".75"/>
${EYES[mood]}
<path fill="${C.stone}" d="m110 106 10 24-10 5z"/>
${MOUTH[mood]}
<path fill="${C.stoneDark}" d="M110 8 48 88c38-10 86-10 124 0z"/>
<path fill="${C.stone}" d="M110 8 48 88c18-5 40-7 62-7z"/>
<circle cx="72" cy="78" r="3" fill="${C.cloakDark}"/><circle cx="110" cy="73" r="3" fill="${C.cloakDark}"/><circle cx="148" cy="78" r="3" fill="${C.cloakDark}"/>
<path fill="${C.stoneDark}" d="m58 150 26 2 26 30-30 16zM162 150l-26 2-26 30 30 16z"/>
${
  happy
    ? `<path fill="${C.coral}" d="M60 152c32 18 68 18 100 0l6 16c-36 20-76 20-112 0z"/><path fill="${C.coral}" d="m136 168 22-4 8 52-20 4z"/><path stroke="${C.cream}" stroke-width="4" d="m140 190 22-4M143 206l22-4"/>
<path fill="#8517ac" d="m110-2-20 40c12 5 28 5 40 0z"/><path stroke="${C.amber}" stroke-width="5" d="m99 22 24-8M93 34l34-10"/><circle cx="110" cy="2" r="8" fill="${C.amber}"/>
<path fill="${C.cream}" d="M34 214h34v30H34z"/><path fill="none" stroke="${C.cream}" stroke-width="6" d="M34 222c-14 0-14 16 0 16"/><path fill="${C.stoneLight}" d="M58 218h22v18H58z"/><path stroke="${C.shade}" stroke-width="3" fill="none" stroke-linecap="round" d="M44 206c-6-8 6-10 0-18M57 206c-6-8 6-10 0-18"/>`
    : `<g><rect x="74" y="204" width="76" height="52" rx="4" fill="${C.gold}" transform="rotate(-5 112 230)"/><rect x="78" y="198" width="70" height="50" rx="3" fill="${C.cream}" transform="rotate(3 112 224)"/><rect x="72" y="212" width="80" height="50" rx="4" fill="${C.amber}"/><path fill="${C.gold}" d="M72 212h34l6-8H78z"/><path stroke="${C.woodDark}" stroke-width="3.5" stroke-linecap="round" d="M90 234h44M90 246h28"/></g>
<path fill="${C.stoneLight}" d="m58 222 26 4-4 18-26-2zM164 222l-24 4 4 18 24-2z"/>`
}`,
    `silas silas-${mood}`,
  );
};

/** The Data Elf: round and warm, with a BRUDHI purple hat and a badge. */
export const elf = (): string =>
  svg(
    "0 0 180 240",
    `<path fill="${C.coral}" d="M52 148c-14 22-22 54-24 92h124c-2-38-10-70-24-92z"/>
<path fill="#c8654c" d="M110 148h18c14 22 22 54 24 92h-30c2-40-2-70-12-92z"/>
<path fill="${C.cream}" d="M50 146c24 18 56 18 80 0l6 16c-28 20-64 20-92 0z"/>
<path stroke="#8517ac" stroke-width="5" fill="none" d="m66 160 24 40 24-40"/>
<rect x="70" y="196" width="40" height="30" rx="5" fill="${C.cream}"/><path fill="${C.coral}" d="M90 219c-18-10-9-21 0-13 9-8 18 3 0 13z"/>
<path fill="${C.skin}" d="M38 96 8 80c-2 22 12 36 34 38zM142 96l30-16c2 22-12 36-34 38z"/>
<path fill="${C.skinShade}" d="m34 100-16-9c2 10 8 16 18 18zM146 100l16-9c-2 10-8 16-18 18z"/>
<path fill="${C.skin}" d="M36 92c0-28 24-40 54-40s54 12 54 40c0 38-24 64-54 64S36 130 36 92z"/>
<path fill="${C.woodDark}" d="M38 92c0-18 10-30 22-34-2 12-10 22-22 34zM142 92c0-18-10-30-22-34 2 12 10 22 22 34z"/>
<circle cx="68" cy="104" r="6" fill="${C.ink}"/><circle cx="112" cy="104" r="6" fill="${C.ink}"/><circle cx="70" cy="102" r="2" fill="#fff"/><circle cx="114" cy="102" r="2" fill="#fff"/>
<circle cx="56" cy="120" r="8" fill="${C.coral}" opacity=".5"/><circle cx="124" cy="120" r="8" fill="${C.coral}" opacity=".5"/>
<path fill="none" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round" d="M74 126c8 10 24 10 32 0"/>
<path fill="#8517ac" d="M34 72c4-40 32-64 66-64 26 0 46 14 54 40-14-12-24-10-30-4 12 8 20 18 22 28z"/>
<path fill="#6a1189" d="M124 44c12 8 20 18 22 28h-30c2-12 4-20 8-28z"/>
<rect x="26" y="66" width="128" height="20" rx="10" fill="${C.cream}"/>
<circle cx="156" cy="54" r="11" fill="${C.amber}"/>`,
    "elf",
  );

// ---------- Things ----------

const star = (fill: string): string =>
  `<path fill="${fill}" d="m20 3 5 11 12 1.600-9 8.400 2.400 12L20 30l-10.400 6L12 24l-9-8.400L15 14z"/>`;

export const starIcon = (earned: boolean): string =>
  svg(
    "0 0 40 40",
    earned
      ? star(C.amber)
      : `<path fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3" d="m20 3 5 11 12 1.600-9 8.400 2.400 12L20 30l-10.400 6L12 24l-9-8.400L15 14z"/>`,
    `star ${earned ? "earned" : "missed"}`,
  );

export const keyIcon = (): string =>
  svg(
    "0 0 48 48",
    `<g fill="none" stroke="${C.amber}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="16" r="9"/><path d="m23 23 18 18M33 33l6-6M39 39l4-4"/></g><circle cx="16" cy="16" r="3" fill="${C.coral}"/>`,
    "key",
  );

export const padlock = (): string =>
  svg(
    "0 0 48 56",
    `<path class="shackle" fill="none" stroke="${C.shade}" stroke-width="6" d="M13 28V17a11 11 0 0 1 22 0v11"/><rect x="5" y="25" width="38" height="28" rx="7" fill="${C.coral}"/><path fill="${C.ink}" d="M24 33a5 5 0 0 1 3 9v5h-6v-5a5 5 0 0 1 3-9z"/>`,
    "padlock",
  );

export const bulbIcon = (): string =>
  svg(
    "0 0 32 32",
    `<path fill="currentColor" d="M16 3a9 9 0 0 0-5 16c1 1 2 2 2 4h6c0-2 1-3 2-4a9 9 0 0 0-5-16zM13 25h6v2h-6zM14 28h4v1.500h-4z"/>`,
  );

export const soundIcon = (on: boolean): string =>
  svg(
    "0 0 32 32",
    `<path fill="currentColor" d="M5 12h5l7-6v20l-7-6H5z"/>${
      on
        ? `<path fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" d="M21 12c2 2 2 6 0 8M24.500 8.500c4 4 4 11 0 15"/>`
        : `<path stroke="currentColor" stroke-width="2.500" stroke-linecap="round" d="m22 12 7 8M29 12l-7 8"/>`
    }`,
  );

export const backIcon = (): string =>
  svg(
    "0 0 32 32",
    `<path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M19 7l-9 9 9 9"/>`,
  );

export const niceIcon = (): string =>
  svg(
    "0 0 32 32",
    `<path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="m6 17 7 7L26 9"/>`,
  );

export const naughtyIcon = (): string =>
  svg(
    "0 0 32 32",
    `<path stroke="currentColor" stroke-width="4" stroke-linecap="round" d="m8 8 16 16M24 8 8 24"/>`,
  );

// ---------- The rooms of the Health Centre ----------

const ROOM_ART: Record<PuzzleId, string> = {
  sorting: `<rect width="200" height="130" fill="#6d3558"/><path fill="#58284a" d="M0 98h200v32H0z"/>
<path fill="${C.wood}" d="M18 20h116v8H18zM18 58h116v8H18zM18 96h116v8H18z"/><path fill="${C.woodDark}" d="M18 20h6v84h-6zM128 20h6v84h-6zM73 20h6v84h-6z"/>
<g><path fill="${C.amber}" d="M28 38h14v20H28zM86 36h10v22H86z"/><path fill="${C.coral}" d="M44 34h11v24H44zM98 40h24v18H98z"/><path fill="${C.sage}" d="M57 40h13v18H57zM30 78h24v18H30z"/><path fill="${C.cream}" d="M58 72h12v24H58zM84 76h16v20H84z"/><path fill="${C.lilac}" d="M103 72h20v24h-20z"/></g>
<path fill="${C.cream}" d="m146 60 34-6 6 40-34 6z"/><path stroke="${C.grape}" stroke-width="3" stroke-linecap="round" d="m154 68 20-3M155 77l22-3M157 86l14-2"/>
<path fill="${C.wood}" d="M138 100h56v8h-56zM146 108h6v22h-6zM182 108h6v22h-6z"/>`,
  border: `<rect width="200" height="130" fill="#3c4a86"/><path fill="${C.shade}" d="M0 92c60-16 130-16 200-4v42H0z"/><path fill="${C.snow}" d="M0 104c60-14 130-12 200-2v28H0z"/>
<rect x="22" y="38" width="54" height="70" fill="#8c4a94"/><path fill="${C.woodDark}" d="m14 42 35-24 35 24z"/><path fill="${C.snow}" d="m12 42 37-28 37 28c-8 5-14-4-20-3L49 26 32 39c-8-1-12 8-20 3z"/><rect x="32" y="52" width="34" height="24" rx="2" fill="${C.amber}"/><path stroke="${C.woodDark}" stroke-width="3" d="M49 52v24"/>
<rect x="92" y="62" width="10" height="48" fill="${C.ink}"/><g transform="rotate(-14 97 68)"><rect x="92" y="62" width="96" height="11" rx="4" fill="${C.cream}"/><path fill="${C.coral}" d="M106 62h14v11h-14zM134 62h14v11h-14zM162 62h14v11h-14z"/></g>
<rect x="132" y="88" width="36" height="26" rx="4" fill="${C.gold}"/><path fill="none" stroke="${C.woodDark}" stroke-width="4" d="M143 88v-6h14v6"/><path fill="${C.cream}" d="M147 94h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>`,
  rights: `<rect width="200" height="130" fill="#7a3346"/><path fill="#632838" d="M0 104h200v26H0z"/>
<path fill="${C.wood}" d="M60 34h80v74H60z"/><path fill="${C.woodDark}" d="M52 28h96v10H52z"/><path fill="${C.ink}" d="M74 108V66c0-20 52-20 52 0v42z"/>
<g class="fire"><path fill="${C.coral}" d="M84 108c-6-20 10-22 10-40 14 12 10 18 16 20 2-4 2-6 1-10 10 12 8 22 4 30z"/><path fill="${C.amber}" d="M92 108c-2-12 8-14 8-24 8 8 10 16 6 24z"/></g>
<g fill="${C.snow}"><path d="M66 38h10v16c0 6 8 4 8 10s-12 6-16 2z" fill="${C.coral}"/><path d="M64 36h14v6H64z"/><path d="M116 38h10v16c0 6 8 4 8 10s-12 6-16 2z" fill="${C.sage}"/><path d="M114 36h14v6h-14z"/></g>
<path fill="#8517ac" d="M8 70c0-12 30-12 30 0v18h10v24H6z"/><path fill="#6a1189" d="M6 88h42v12H6z"/>
<path fill="${C.cream}" d="M160 44h30v40h-30z"/><path stroke="${C.gold}" stroke-width="4" fill="none" d="M160 44h30v40h-30z"/><path fill="${C.coral}" d="M175 74c-16-9-8-19 0-12 8-7 16 3 0 12z"/>`,
  access: `<rect width="200" height="130" fill="#2f5a63"/><path fill="#244850" d="M0 104h200v26H0z"/>
<rect x="16" y="18" width="50" height="44" rx="3" fill="${C.cream}"/><path stroke="${C.sage}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="m24 32 4 4 7-8M24 50l4 4 7-8"/><path stroke="${C.ink}" stroke-width="3" stroke-linecap="round" d="M42 33h16M42 51h16"/>
<path fill="${C.wood}" d="M28 82h150v12H28z"/><path fill="${C.woodDark}" d="M36 94h60v30H36zM158 94h10v30h-10z"/><circle cx="66" cy="108" r="3" fill="${C.amber}"/>
<path fill="${C.amber}" opacity=".28" d="M126 52h32l14 30h-60z"/><path fill="${C.amber}" d="M134 32h16l10 22h-36z"/><path stroke="${C.gold}" stroke-width="4" d="M142 54v28M132 82h20"/>
<path fill="${C.cream}" d="M82 70h34v12H82z"/><path fill="${C.coral}" d="M92 56h14l2 14H90z"/><circle cx="99" cy="52" r="7" fill="${C.coral}"/>`,
  finale: `<circle cx="100" cy="65" r="60" fill="${C.stoneDark}"/><circle cx="100" cy="65" r="51" fill="${C.stone}"/><circle cx="100" cy="65" r="40" fill="${C.stoneLight}"/>
${times(8, (i) => `<circle cx="${(100 + 55.5 * Math.cos((i * Math.PI) / 4)).toFixed(1)}" cy="${(65 + 55.5 * Math.sin((i * Math.PI) / 4)).toFixed(1)}" r="3.500" fill="${C.cloakDark}"/>`)}
<g class="wheel"><path stroke="${C.cloak}" stroke-width="8" stroke-linecap="round" d="M100 35v60M74 50l52 30M74 80l52-30"/><circle cx="100" cy="65" r="13" fill="${C.gold}"/><circle cx="100" cy="65" r="6" fill="${C.amber}"/></g>`,
};

export const roomArt = (id: PuzzleId): string =>
  svg("0 0 200 130", ROOM_ART[id], "room-art", 'preserveAspectRatio="xMidYMid slice"');

/** The lower edge of the snow: soft drops along the right side, and then along the left. */
const roofSnow = (): string =>
  times(10, (i) => `q-6 ${i % 2 ? 10 : 16}-30.400-8`) +
  times(10, (i) => `q-16 ${i % 2 ? 26 : 20}-30.400 8`);

/** The snowy roof of the Health Centre, with a string of lights. */
export const roof = (): string =>
  svg(
    "0 0 600 130",
    `<path fill="${C.woodDark}" d="M440 20h44v70h-44z"/><path fill="${C.snow}" d="M434 12h56v14c-10 8-16-2-26 2s-22 2-30-2z"/>
<path fill="#3d1230" d="M300 22 8 126h584z"/><path fill="${C.woodDark}" d="m300 22 292 104H330z" opacity=".5"/>
<path fill="${C.snow}" d="M-4 118 300 4l304 114${roofSnow()}z"/>
<circle cx="300" cy="78" r="26" fill="${C.cream}"/><path fill="${C.coral}" d="M300 97c-30-17-15-36 0-22 15-14 30 5 0 22z"/>`,
    "roof",
  );

/** Coloured lights that hang under the roof. */
export const garland = (): string =>
  svg(
    "0 0 600 40",
    `<path fill="none" stroke="${C.pine}" stroke-width="7" stroke-linecap="round" d="${times(5, (i) => `M${i * 120} 4c30 32 90 32 120 0`)}"/>${times(
      15,
      (i) =>
        `<circle class="bulb bulb-${i % 3}" cx="${20 + i * 40}" cy="${i % 3 === 1 ? 33 : 24}" r="6" fill="${[C.amber, C.coral, C.lilac][i % 3]}"/>`,
    )}`,
    "garland",
    'preserveAspectRatio="none"',
  );

// ---------- The story panels ----------

const wagon = (x: number): string =>
  `<g transform="translate(${x} 0)"><path fill="${C.amber}" d="M0 96h26l6-7h28v37H0z"/><path fill="${C.cream}" d="M8 82h20v14H8zM36 78h16v12H36z"/><path stroke="${C.woodDark}" stroke-width="3" stroke-linecap="round" d="M10 108h36"/><circle cx="12" cy="130" r="8" fill="${C.woodDark}"/><circle cx="48" cy="130" r="8" fill="${C.woodDark}"/></g>`;

const inner = (source: string): string =>
  source.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");

const place = (source: string, x: number, y: number, scale: number): string =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${inner(source)}</g>`;

export const panels = (): string[] => [
  svg(
    "0 0 400 240",
    `<rect width="400" height="240" fill="#2a0d45"/><circle cx="320" cy="60" r="34" fill="${C.cream}"/>
${place(silo(), 280, 24, 0.42)}
<path fill="#4b1870" d="M0 190c60-40 200-50 400-30v80H0z"/><path fill="${C.snow}" d="M0 220c100-30 260-60 400-58v78H0z"/>
<g transform="rotate(-5 150 200) translate(-34 76)">${wagon(150)}${wagon(84)}<path stroke="${C.woodDark}" stroke-width="4" d="M142 122h10M210 120h22"/></g>
${place(silas("grumpy"), 200, 92, 0.44)}`,
    "panel-art",
  ),
  svg(
    "0 0 400 240",
    `<rect width="400" height="240" fill="#36124f"/><path fill="${C.snow}" d="M0 206c120-14 260-14 400 0v34H0z"/>
<g transform="translate(24 56)"><path fill="#7a3f86" d="M0 40h110v116H0z"/><path fill="${C.woodDark}" d="M-8 40 55 0l63 40z"/><path fill="${C.snow}" d="M-12 42 55-6l67 48c-10 6-16-6-24-4L55 12 14 38c-8-2-14 10-26 4z"/><rect x="14" y="56" width="82" height="42" rx="4" fill="${C.ink}"/><path fill="${C.sage}" d="M50 62h10v12h12v10H60v12H50V84H38V74h12z"/><path fill="${C.cream}" d="M22 108h66v22H22z"/><path stroke="${C.coral}" stroke-width="5" stroke-linecap="round" d="m48 112 14 14M62 112l-14 14"/></g>
<g transform="translate(160 96)"><rect x="0" y="20" width="9" height="90" fill="${C.ink}"/><rect x="0" y="24" width="92" height="12" rx="4" fill="${C.cream}"/><path fill="${C.coral}" d="M14 24h14v12H14zM42 24h14v12H42zM70 24h14v12H70z"/><circle cx="50" cy="64" r="12" fill="${C.skinShade}"/><path fill="${C.sage}" d="M34 112c0-40 32-40 32 0z"/><path fill="${C.coral}" d="M37 60c0-18 26-18 26 0z"/><rect x="72" y="88" width="24" height="22" rx="3" fill="${C.gold}"/></g>
<g transform="translate(284 84)"><path fill="${C.wood}" d="M-6 78h104v10H-6z"/><path fill="${C.woodDark}" d="M2 88h8v40H2zM82 88h8v40h-8z"/><circle cx="46" cy="30" r="14" fill="${C.skin}"/><path fill="${C.cream}" d="M22 78c0-44 48-44 48 0z"/><path fill="${C.woodDark}" d="M31 28c0-22 30-22 30 0-10-6-20-6-30 0z"/><path fill="${C.shade}" d="M60 58h30v20H60z"/><path stroke="${C.coral}" stroke-width="4" stroke-linecap="round" d="M75 62v6"/><circle cx="75" cy="73" r="2" fill="${C.coral}"/></g>`,
    "panel-art",
  ),
  svg(
    "0 0 400 240",
    `<rect width="400" height="240" fill="#4b1870"/><circle cx="200" cy="130" r="150" fill="${C.amber}" opacity=".16"/><circle cx="200" cy="130" r="104" fill="${C.amber}" opacity=".2"/>
<path fill="${C.snow}" d="M0 214c120-16 280-16 400 0v26H0z"/>
${place(elf(), 128, 44, 0.8)}
${[
  [60, 60],
  [40, 138],
  [306, 60],
  [326, 138],
]
  .map(([x, y]) => place(keyIcon(), x!, y!, 0.95))
  .join("")}`,
    "panel-art",
  ),
];

/** A clock that is about to strike twelve, for the ending. */
export const midnightClock = (): string =>
  svg(
    "0 0 120 120",
    `<circle cx="60" cy="60" r="56" fill="${C.gold}"/><circle cx="60" cy="60" r="47" fill="${C.cream}"/>${times(12, (i) => `<rect x="58" y="17" width="4" height="${i % 3 === 0 ? 11 : 6}" fill="${C.ink}" transform="rotate(${i * 30} 60 60)"/>`)}<path class="hour-hand" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" d="M60 60V36"/><path class="minute-hand" stroke="${C.ink}" stroke-width="4" stroke-linecap="round" d="M60 60V24"/><circle cx="60" cy="60" r="5" fill="${C.coral}"/>`,
    "clock",
  );

const VILLAGERS = [
  {
    skin: "#e3b08c",
    top: "#8517ac",
    hair: `<circle cx="50" cy="16" r="12" fill="${C.shade}"/><path fill="${C.shade}" d="M24 46c-2-34 54-34 52 0-12-16-40-16-52 0z"/>`,
    glasses: true,
  },
  {
    skin: "#8d5a3c",
    top: C.cream,
    hair: `<path fill="${C.cream}" d="M26 32c-8-22 14-24 24-20 10-4 32-2 24 20z"/><path fill="${C.shade}" d="M26 30h48v8H26z"/>`,
  },
  {
    skin: C.skin,
    top: "#3c6aa0",
    hair: `<path fill="#3c6aa0" d="M25 36c0-26 50-26 50 0z"/><path fill="${C.ink}" d="M22 34h56v6H22z"/>`,
  },
  {
    skin: "#f0c6a4",
    top: C.coral,
    hair: `<path fill="${C.gold}" d="M22 78c-6-70 62-70 56 0-8-4-6-30-12-38-10 4-24 4-32 0-6 8-4 34-12 38z"/>`,
  },
  {
    skin: "#6f4430",
    top: C.sage,
    hair: `<path fill="${C.ink}" d="M27 44c-4-32 50-32 46 0-10-10-36-10-46 0z"/>`,
    glasses: true,
  },
  {
    skin: "#d79a70",
    top: "#b0606a",
    hair: `<path fill="${C.coral}" d="M25 46c-4-32 54-32 50 0-8-8-14-12-18-14-8 8-24 8-32 14z"/><circle cx="76" cy="40" r="9" fill="${C.coral}"/>`,
  },
] as const;

/** Six villagers with different faces, hair, and jumpers. */
export const villager = (index: number): string => {
  const person = VILLAGERS[index % VILLAGERS.length]!;
  return svg(
    "0 0 100 120",
    `<path fill="${person.top}" d="M14 120c0-52 72-52 72 0z"/><path fill="${person.skin}" d="M42 70h16v16c-4 6-12 6-16 0z"/><ellipse cx="50" cy="52" rx="25" ry="28" fill="${person.skin}"/>${person.hair}
<circle cx="41" cy="53" r="3" fill="${C.ink}"/><circle cx="59" cy="53" r="3" fill="${C.ink}"/><path fill="none" stroke="${C.ink}" stroke-width="2.500" stroke-linecap="round" d="M43 65c4 4 10 4 14 0"/>${"glasses" in person ? `<g fill="none" stroke="${C.ink}" stroke-width="2"><circle cx="41" cy="53" r="8"/><circle cx="59" cy="53" r="8"/><path d="M49 53h2"/></g>` : ""}`,
    "villager",
  );
};
