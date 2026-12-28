// La Maison: engraved invitation. Gilt double frames with corner flourishes, sage and gold.

const INK = "#33392f";
const GOLD = "#a3853c";
const corner = (deg) => `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" stroke="${GOLD}" stroke-width="1.600" stroke-linecap="round"><g transform="rotate(${deg} 20 20)">
    <path d="M4 36V18Q4 4 18 4H36"/><path d="M4 22q10 0 10-8 0-5-4-5-4 0-3 4M22 4q0 10-8 10"/><circle cx="19" cy="19" r="1.800" fill="${GOLD}"/></g></svg>`)}")`;

export default {
  name: "La Maison",
  title: "La Maison",
  swatch: ["#f7f4e9", "#c4cdb8", "#7f927b", "#b7973f"],
  strings: { climate: "Comfort", lights: "Chandeliers", plan: "Plan of the House" },
  fonts: [
    ["Cormorant Garamond", "cormorant-garamond-latin-600-normal.woff2", "600"],
    ["Cormorant SC", "cormorant-sc-latin-600-normal.woff2", "600"],
  ],

  hero({ night, anyLight, condition }) {
    const snow = /snow/.test(condition);
    const wet = /rain|pouring|lightning|hail/.test(condition);
    const cloudy = wet || snow || /cloud|fog/.test(condition);
    const clear = !cloudy || condition === "partlycloudy";
    const glass = anyLight ? "#ecc65c" : night ? "#3d4a5c" : "#c7d6da";
    const win = (x, y, h = 26) => `<path d="M${x} ${y + h}V${y + 6}q6-9 12 0v${h - 6}z" fill="${glass}"/>`;
    const row = (from, n, gap, y, h) => Array.from({ length: n }, (_, i) => win(from + i * gap, y, h)).join("");
    const cone = (x, y, h) => `<path d="M${x} ${y}v8"/><path d="M${x - h * .27} ${y}L${x} ${y - h}l${h * .27} ${h}z" fill="${night ? "#3f5945" : "#6f8a69"}"/>`;
    return `<svg viewBox="0 0 1012 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="1012" height="300" fill="${night ? "#2f3b4d" : "#dfe6e2"}"/>
      <g stroke="${night ? "#1c231d" : INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
        ${clear ? (night ? `<path d="M520 44a24 24 0 1 0 18 40 27 27 0 0 1-18-40z" fill="#f1e6bd" stroke="none"/>` : `<circle cx="522" cy="68" r="24" fill="#e6c766"/>`) : ""}
        ${cloudy ? `<g fill="${night ? "#8b97a5" : "#f7f4e9"}"><path d="M536 104q-9 0-9-10t12-10q3-16 18-16 12 0 17 11 18-2 18 13 0 12-12 12z"/><path d="M440 72q-7 0-7-8t9-8q3-12 14-12 9 0 13 8 14-1 14 10 0 10-9 10z"/></g>` : ""}
        ${wet ? `<path d="M446 86l-6 16M466 86l-6 16M546 118l-6 16M568 118l-6 16M590 118l-6 16" stroke="${night ? "#c4d0dd" : "#6d8590"}" stroke-width="2.500"/>` : ""}
        ${snow ? `<g fill="#fff" stroke="none">${[[448, 92], [468, 106], [546, 122], [568, 136], [588, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join("")}</g>` : ""}
        <path d="M0 300V222H1012V300z" fill="${night ? "#4a624c" : "#a9ba98"}"/>
        <path d="M0 222H1012"/>
        <rect x="640" y="142" width="340" height="80" fill="#f5f0df"/>
        <path d="M634 142l14-36h324l14 36z" fill="#7d8a93"/>
        <rect x="768" y="122" width="84" height="100" fill="#f5f0df"/>
        <path d="M762 122l12-46h72l12 46z" fill="#68757e"/>
        <path d="M768 134h84M640 180h128M852 180h128"/>
        <path d="M810 76V56M806 60h8"/>
        ${row(656, 5, 22, 150, 22)}${row(656, 5, 22, 188, 28)}${row(866, 5, 22, 150, 22)}${row(866, 5, 22, 188, 28)}
        ${row(780, 3, 22, 142, 28)}
        <path d="M798 222v-26q12-15 24 0v26z" fill="${GOLD}"/><path d="M810 190v32"/>
        <circle cx="810" cy="100" r="9" fill="${glass}"/>
        ${[664, 700, 736, 884, 920, 956].map((x) => `<path d="M${x - 8} 128v-14l8-7 8 7v14z" fill="${glass}"/>`).join("")}
        <path d="M770 300 802 222h16l32 78z" fill="${night ? "#a59a7c" : "#ece2c4"}"/>
        ${cone(612, 246, 62)}${cone(566, 258, 50)}${cone(524, 268, 40)}${cone(998, 252, 58)}
        <path d="M640 268q0-10 40-10t40 10-40 10-40-10z" fill="${night ? "#7f98a5" : "#b9d3d8"}"/>
        <path fill="none" d="M680 262v-24M668 238h24M680 238q-3-18-18-10M680 238q3-18 18-10M680 236v-18"/>
        <path d="M900 280h70M900 288h70" stroke-width="5" stroke="${night ? "#3f5945" : "#6f8a69"}"/>
      </g></svg>`;
  },

  css: `
    .page { background: #dcddd2; color: ${INK}; }
    .wall { --ink: ${INK}; --paper: #f7f4e9; --a1: #a9ba98; --a2: #7f927b; --a3: #d3ae4d; --glow: #94731f; --accent: #775d1c; --surface: #f7f4e9;
      font-family: "Cormorant Garamond", Garamond, serif; font-weight: 600; font-size: calc(30 * var(--u)); font-variant-numeric: lining-nums; }
    .inner { inset: 0; border: calc(2 * var(--u)) solid ${GOLD}; background-color: var(--tone, #f7f4e9);
      background-image: ${[0, 90, 180, 270].map(corner).join(", ")};
      background-position: ${["left", "right"].map((x) => `${x} calc(7 * var(--u)) top calc(7 * var(--u))`).join(", ")}, ${["right", "left"].map((x) => `${x} calc(7 * var(--u)) bottom calc(7 * var(--u))`).join(", ")};
      background-size: calc(44 * var(--u)) calc(44 * var(--u)); background-repeat: no-repeat; box-shadow: 0 calc(2 * var(--u)) calc(6 * var(--u)) #33392f30; }
    .hero .inner { background-image: none; outline: calc(1.500 * var(--u)) solid #f7f4e9; outline-offset: calc(-9 * var(--u)); }
    .head { padding: 0; }
    .head h2, .label, .date, .plate, .pill, .demo { font-family: "Cormorant SC", "Cormorant Garamond", serif; font-weight: 600; letter-spacing: .06em; }
    .head h2 { font-size: calc(42 * var(--u)); }
    .head .rule { border-top: calc(4 * var(--u)) double ${GOLD}; }
    .pill { background: #f7f4e9; border: calc(2 * var(--u)) solid ${GOLD}; border-radius: 99em; padding: 0 calc(28 * var(--u)) calc(4 * var(--u)); height: calc(56 * var(--u)); }
    .steps button { background: #f7f4e9; border: calc(2 * var(--u)) solid ${GOLD}; border-radius: 50%; }
    .steps svg { stroke-width: 2; }
    .pill:active, .steps button:active { background: #775d1c; color: #f7f4e9; }

    .label { font-size: calc(30 * var(--u)); letter-spacing: .03em; }
    .tile .label { left: calc(32 * var(--u)); top: calc(22 * var(--u)); right: calc(92 * var(--u)); }
    .tile .demo { right: calc(32 * var(--u)); top: calc(32 * var(--u)); font-size: calc(20 * var(--u)); color: #775d1c; }
    .value { font-size: calc(98 * var(--u)); line-height: 1; }
    .climate .value, .climate .mode, .lights .value { left: calc(32 * var(--u)); }
    .climate .value { top: calc(56 * var(--u)); } .lights .value { top: calc(62 * var(--u)); font-size: calc(82 * var(--u)); }
    .climate .mode { top: calc(150 * var(--u)); }
    .tile .art { right: calc(24 * var(--u)); }
    .lights .tile .art { bottom: calc(20 * var(--u)); }
    .climate .tile .art { bottom: calc(100 * var(--u)); }
    .steps { inset: auto calc(28 * var(--u)) calc(24 * var(--u)); }
    .note { line-height: 1.05; }
    .active .mode { color: #775d1c; }
    .lights .tile:not(.off) { --tone: #f3e5b4; }
    .gone .inner { --tone: #e2e1d8; } .gone .art { opacity: .35; }

    .clock { font-size: calc(130 * var(--u)); line-height: .98; }
    .clock small { font-size: .3em; margin-left: .25em; }
    .date { font-size: calc(30 * var(--u)); letter-spacing: .03em; }
    .outside { display: inline-block; background: #f7f4e9; color: ${INK}; border: calc(2 * var(--u)) solid ${GOLD}; border-radius: 99em; padding: calc(1 * var(--u)) calc(22 * var(--u)) calc(4 * var(--u)); }
    .night .date, .night .clock { color: #f5ecd0; }
    .plate { background: #f7f4e9; border: calc(2 * var(--u)) solid ${GOLD}; padding: 0 calc(22 * var(--u)) calc(4 * var(--u)); font-size: calc(32 * var(--u)); }

    .plan { inset: calc(26 * var(--u)); width: calc(100% - 52 * var(--u)); height: calc(100% - 52 * var(--u)); }
    .plan-room { fill: #e9ebdf; } .plan-room.on { fill: #f1dea0; }
    .plan-furniture { fill: #f7f4e9; stroke: #7f927b; stroke-width: 2; }
    .plan-walls { stroke: ${INK}; stroke-width: 9; } .plan-doors { stroke: ${INK}; stroke-width: 1.800; } .plan-windows { stroke: #f7f4e9; stroke-width: 4; }
    .plan-label { font: 600 33px "Cormorant SC", serif; fill: ${INK}; } .plan-temp { font: 600 37px "Cormorant Garamond", serif; fill: ${INK}; }
    .plan-light .dot { fill: #f7f4e9; stroke: ${INK}; stroke-width: 2.500; } .plan-light.on .dot { fill: #c29a34; } .plan-light.on .halo { fill: #b7973f50; }
  `,
};
