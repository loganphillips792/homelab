// Retro-atomic: 1950s appliance-brochure look with chunky type, hard shadows and starbursts.

const INK = "#2b2421";
const star = (x, y, r, fill, waist = 0.2) => {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    const k = i % 2 ? r * waist : i % 4 ? r * 0.55 : r;
    return `${(x + Math.sin(a) * k).toFixed(1)},${(y - Math.cos(a) * k).toFixed(1)}`;
  });
  return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
};

export default {
  name: "Retro-atomic",
  title: "Atom House",
  swatch: ["#7fc0c1", "#e0a995", "#e0a92e", "#b23a26"],
  strings: { climate: "Climate-Matic", lights: "Illumination", plan: "Home Schematic" },
  fonts: [
    ["Bowlby One", "bowlby-one-latin-400-normal.woff2"],
    ["Patrick Hand", "patrick-hand-latin-400-normal.woff2"],
  ],

  hero({ night, anyLight, condition }) {
    const snow = /snow/.test(condition);
    const wet = /rain|pouring|lightning|hail/.test(condition);
    const cloudy = wet || snow || /cloud|fog/.test(condition);
    const clear = !cloudy || condition === "partlycloudy";
    const glass = anyLight ? "#f0bb3c" : night ? "#2f5560" : "#d9ece6";
    const pill = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="10" fill="#f6efdc"/>`;
    return `<svg viewBox="0 0 1012 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="1012" height="300" fill="${night ? "#1f4a57" : "#7fc0c1"}"/>
      <g fill="${night ? "#25566380" : "#92cccb"}">${Array.from({ length: 12 }, (_, i) =>
        `<path d="M560 92 ${560 + 1100 * Math.cos(i * Math.PI / 6)} ${92 + 1100 * Math.sin(i * Math.PI / 6)} ${560 + 1100 * Math.cos((i + .5) * Math.PI / 6)} ${92 + 1100 * Math.sin((i + .5) * Math.PI / 6)}z"/>`).join("")}</g>
      <g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
        ${clear ? (night ? `<path d="M572 54a40 40 0 1 0 26 66 44 44 0 0 1-26-66z" fill="#f6efdc"/>` : `<circle cx="560" cy="92" r="38" fill="#e8ae32"/>`) : ""}
        ${cloudy ? pill(572, 98, 96) + pill(544, 116, 92) + pill(436, 50, 78) + pill(462, 68, 74) : ""}
        ${wet ? `<path d="M470 116l-9 22M508 118l-9 22M584 156l-9 22M622 152l-9 22"/>` : ""}
        ${snow ? `<g fill="#f6efdc" stroke-width="2.500">${star(476, 126, 12, "#f6efdc")}${star(518, 146, 12, "#f6efdc")}${star(590, 168, 12, "#f6efdc")}${star(634, 150, 12, "#f6efdc")}</g>` : ""}
        ${night && clear ? `<g stroke="none">${star(450, 44, 13, "#f6efdc")}${star(478, 146, 9, "#f6efdc")}${star(662, 40, 11, "#f6efdc")}</g>` : ""}
        <path d="M0 300V262Q230 218 470 246T1012 222V300z" fill="${night ? "#2f6b5e" : "#d8b45a"}"/>
        <path d="M684 246V150l128-28v124z" fill="#b23a26"/>
        <path d="M812 246v-124l118 32v92z" fill="#f6efdc"/>
        <path d="M660 146 812 110l146 40-4 14-142-38-150 34z" fill="${INK}"/>
        <rect x="704" y="174" width="86" height="44" fill="${glass}"/><path d="M732 174v44M762 174v44"/>
        <rect x="832" y="172" width="34" height="74" fill="#e8ae32"/><circle cx="849" cy="194" r="7" fill="${glass}"/><circle cx="859" cy="214" r="1.500" fill="${INK}"/>
        <rect x="880" y="178" width="34" height="38" fill="${glass}"/>
        <path d="M692 140V62M672 78h40M678 94h28"/>
        <circle cx="692" cy="58" r="6" fill="#b23a26"/>
        <path d="M978 252V186"/><g stroke-width="3">${star(978, 160, 44, night ? "#4a917f" : "#5c9a7c", 0.4)}</g>
        <path d="M640 252v-36"/><g stroke-width="3">${star(640, 196, 32, night ? "#4a917f" : "#5c9a7c", 0.4)}</g>
        <path d="M0 278H1012" stroke-dasharray="26 18" stroke-width="3"/>
      </g></svg>`;
  },

  css: `
    .page { color: ${INK}; background: #dcd5c0 radial-gradient(circle, #b9b09a 22%, #0000 24%) 0 0 / .62vh .62vh; }
    .wall { --ink: ${INK}; --paper: #f6efdc; --a1: #b8452f; --a2: #3f8f95; --a3: #e8ae32; --glow: #a4650a; --accent: #a8321f; --surface: #f6efdc;
      font-family: "Patrick Hand", "Comic Sans MS", cursive; font-size: calc(29 * var(--u)); }
    .inner { inset: 0 calc(8 * var(--u)) calc(8 * var(--u)) 0; background: var(--tone, #7fc0c1); border: calc(4 * var(--u)) solid ${INK};
      border-radius: calc(5 * var(--u)); box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK}; }
    .tone-0 { --tone: #86c3c3; } .tone-1 { --tone: #e3b09d; } .tone-2 { --tone: #dcd191; } .tone-plan { --tone: #f3ecd9; }
    .head { padding: 0; }
    .head h2 { font: 400 calc(37 * var(--u)) "Bowlby One", Impact, sans-serif; text-transform: uppercase; color: #a8321f; }
    .head .rule { border-top: calc(4 * var(--u)) solid ${INK}; }
    .pill, .plate, .label, .outside, .menu-button { background: #f6efdc; border: calc(3 * var(--u)) solid ${INK}; }
    .pill { border-radius: 99em; padding: 0 calc(26 * var(--u)); height: calc(56 * var(--u)); }
    .steps button { background: #f6efdc; border: calc(4 * var(--u)) solid ${INK}; border-radius: 50%; }
    .pill:active, .steps button:active { background: ${INK}; color: #f6efdc; }

    .tile .label { right: auto; max-width: 68%; padding: calc(1 * var(--u)) calc(14 * var(--u)); border-radius: calc(14 * var(--u)); }
    .demo { text-transform: uppercase; letter-spacing: .06em; }
    .tile .demo { font-size: calc(20 * var(--u)); }
    .value { font: 400 calc(60 * var(--u)) / 1.18 "Bowlby One", Impact, sans-serif; background: #f6efdc; border: calc(4 * var(--u)) solid ${INK};
      padding: 0 calc(12 * var(--u)); }
    .climate .value { top: calc(68 * var(--u)); } .lights .value { top: calc(74 * var(--u)); text-transform: uppercase; font-size: calc(50 * var(--u)); }
    .climate .mode { top: calc(154 * var(--u)); }
    .active .value, .lights .tile:not(.off) .value { background: #e8ae32; }
    .note { line-height: 1.1; } .steps .target { font-size: calc(31 * var(--u)); }
    .gone .inner { --tone: #cfc9b8; } .gone .art { opacity: .35; }

    .clock { font: 400 calc(100 * var(--u)) / 1.16 "Bowlby One", Impact, sans-serif; }
    .clock small { font-size: .32em; margin-left: .25em; }
    .date { font-size: calc(32 * var(--u)); }
    .outside { display: inline-block; padding: calc(1 * var(--u)) calc(18 * var(--u)); border-radius: calc(14 * var(--u)); }
    .night .date, .night .clock { color: #f6efdc; }
    .plate { background: #b23a26; color: #fff6e0; padding: calc(4 * var(--u)) calc(20 * var(--u)); font: 400 calc(27 * var(--u)) / 1.4 "Bowlby One", Impact, sans-serif; text-transform: uppercase; }

    .plan-room { fill: #cfe0da; } .plan-room.on { fill: #f0c65f; }
    .plan-furniture { fill: #f6efdc; stroke: ${INK}; stroke-width: 3; }
    .plan-walls { stroke: ${INK}; stroke-width: 13; } .plan-doors { stroke: ${INK}; stroke-width: 3; } .plan-windows { stroke: #7fc0c1; stroke-width: 6; }
    .plan-label { font: 400 25px "Bowlby One", Impact, sans-serif; text-transform: uppercase; fill: ${INK}; }
    .plan-temp { font: 400 33px "Patrick Hand", cursive; fill: ${INK}; }
    .plan-light .dot { fill: #f6efdc; stroke: ${INK}; stroke-width: 4; } .plan-light.on .dot { fill: #b23a26; } .plan-light.on .halo { fill: #b23a2645; }
  `,
};
