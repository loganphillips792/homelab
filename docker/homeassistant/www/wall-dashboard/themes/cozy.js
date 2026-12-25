// Cozy minimal: soft cards in warm neutrals. The header is a room, and its window shows the weather.

const INK = "#3a322c";

export default {
  name: "Cozy minimal",
  title: "Our Home",
  swatch: ["#fbf8f3", "#dcd2c4", "#8d9c86", "#a8502f"],
  strings: { climate: "Comfort", lights: "Lighting", plan: "Floor Plan" },
  fonts: [
    ["Fraunces", "fraunces-latin-500-normal.woff2", "500"],
    ["Nunito", "nunito-latin-400-normal.woff2", "400"],
    ["Nunito", "nunito-latin-600-normal.woff2", "600"],
  ],

  hero({ night, anyLight, condition }) {
    const snow = /snow/.test(condition);
    const wet = /rain|pouring|lightning|hail/.test(condition);
    const cloudy = wet || snow || /cloud|fog/.test(condition);
    const clear = !cloudy || condition === "partlycloudy";
    const bricks = [];
    for (let r = 0; r < 9; r++)
      for (let x = 470 + (r % 2 ? -24 : 0); x < 690; x += 48) bricks.push(`<path d="M${Math.max(x, 470)} ${28 + r * 24}v24"/>`);
    return `<svg viewBox="0 0 1012 300" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <rect width="1012" height="300" fill="${night ? "#4b423c" : "#ebe1d3"}"/>
      <rect y="244" width="1012" height="56" fill="${night ? "#7d5437" : "#b98a62"}"/>
      <path d="M0 244H1012M0 272H1012M120 244v28M330 244v28M760 244v28M230 272v28M450 272v28M700 272v28M900 272v28" stroke="${INK}" stroke-opacity=".35" stroke-width="2"/>
      <g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
        <rect x="470" y="28" width="220" height="216" fill="#e4d6c5"/>
        <g stroke-width="1.500" stroke-opacity=".5">${[1, 2, 3, 4, 5, 6, 7, 8].map((r) => `<path d="M470 ${28 + r * 24}h220"/>`).join("")}${bricks.join("")}</g>
        <rect x="510" y="122" width="140" height="122" fill="#2e2723"/>
        <path d="M546 232q-16-26 6-50 2 14 10 16-2-32 20-50 0 24 14 36 6-8 4-18 24 34 6 66z" fill="#d9772f"/>
        <path d="M564 232q-8-16 6-30 4 10 10 10 0-14 8-20 14 24 6 40z" fill="#f2c25a" stroke="none"/>
        <path d="M530 236l100-6M532 228l98 9" stroke-width="7" stroke="#6b4a33"/>
        <rect x="454" y="92" width="252" height="18" rx="4" fill="#8a5d3d"/>
        <path d="M478 92V72h16v20z" fill="#8d9c86"/><path d="M486 72q-10-16 0-26 10 10 0 26z" fill="#8d9c86"/>
        <rect x="646" y="56" width="38" height="36" fill="#fbf8f3"/><path d="M650 86l12-14 8 8 6-6 6 12z" fill="#a8502f" stroke-width="2"/>
        <rect x="748" y="78" width="122" height="104" fill="${night ? "#26324a" : "#bcd3dc"}"/>
        ${clear ? (night ? `<path d="M842 92a16 16 0 1 0 12 26 18 18 0 0 1-12-26z" fill="#f3e7c0" stroke="none"/>` : `<circle cx="842" cy="106" r="14" fill="#edb84d" stroke="none"/>`) : ""}
        ${cloudy ? `<path d="M764 134q-7 0-7-8t9-8q3-12 14-12 9 0 13 8 14-1 14 10 0 10-9 10z" fill="#f7f4ee" stroke-width="2"/>` : ""}
        ${wet ? `<path d="M766 146l-4 12M782 146l-4 12M798 146l-4 12M836 138l-4 12M854 146l-4 12" stroke="${night ? "#a9bdd8" : "#5d7f96"}" stroke-width="2.500"/>` : ""}
        ${snow ? `<g fill="#fff" stroke="none">${[[768, 148], [784, 160], [800, 146], [832, 140], [850, 158], [820, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500"/>`).join("")}</g>` : ""}
        <path d="M748 130h122M809 78v104"/><rect x="748" y="78" width="122" height="104" fill="none" stroke-width="6"/>
        <path d="M740 186h138" stroke-width="7"/>
        <path d="M956 248V130"/><path d="M934 248h44" stroke-width="5"/>
        ${anyLight ? `<circle cx="956" cy="124" r="62" fill="#f2c25a" fill-opacity=".28" stroke="none"/>` : ""}
        <path d="M936 92h40l14 40h-68z" fill="${anyLight ? "#f2c25a" : "#fbf8f3"}"/>
        <path d="M772 254v10M876 254v10"/>
        <path d="M776 222v-34q0-14 14-14h68q14 0 14 14v34z" fill="#a8502f"/>
        <path d="M760 214q0-10 11-10t11 10v14h84v-14q0-10 11-10t11 10v40H760z" fill="#c06a45"/>
        <ellipse cx="580" cy="272" rx="118" ry="13" fill="#8d9c86"/>
      </g></svg>`;
  },

  css: `
    .page { background: #e6dfd4; color: ${INK}; }
    .wall { --ink: ${INK}; --paper: #fbf8f3; --a1: #c9a58a; --a2: #8d9c86; --a3: #d99a4e; --glow: #b8691f; --accent: #a04a2a; --surface: #fbf8f3; --round: calc(18 * var(--u));
      font-family: "Nunito", system-ui, sans-serif; font-size: calc(25 * var(--u)); }
    .inner { inset: 0; background: #fbf8f3; border-radius: calc(24 * var(--u)); }
    .tile { filter: drop-shadow(0 calc(3 * var(--u)) calc(7 * var(--u)) #3a322c2e); }
    .head { padding: 0 calc(8 * var(--u)); }
    .head h2 { font: 500 calc(38 * var(--u)) "Fraunces", Georgia, serif; }
    .head .rule { border-top: calc(1.500 * var(--u)) solid #3a322c40; }
    .pill, .steps button { background: #ede5d9; border-radius: 99em; }
    .pill { padding: 0 calc(28 * var(--u)); height: calc(56 * var(--u)); font-weight: 600; }
    .pill:active, .steps button:active { background: #a04a2a; color: #fbf8f3; }

    .label { font-weight: 600; font-size: calc(23 * var(--u)); letter-spacing: .06em; text-transform: uppercase; }
    .tile .label { left: calc(24 * var(--u)); top: calc(22 * var(--u)); }
    .tile .demo { right: calc(22 * var(--u)); top: calc(25 * var(--u)); color: #75685c; }
    .value { font: 500 calc(82 * var(--u)) / 1.05 "Fraunces", Georgia, serif; }
    .climate .value, .climate .mode, .lights .value { left: calc(24 * var(--u)); }
    .climate .value { top: calc(62 * var(--u)); } .lights .value { font-size: calc(68 * var(--u)); top: calc(66 * var(--u)); }
    .climate .mode { top: calc(156 * var(--u)); }
    .note { line-height: 1.2; color: #5f544a; } .steps .target { color: ${INK}; font-weight: 600; }
    .active .mode, .lights .tile:not(.off) .value { color: #a04a2a; }
    .lights .tile:not(.off) .inner { background: radial-gradient(circle at 74% 66%, #f8dfae, #fbf8f3 58%); }
    .gone .inner { background: #ece7df; } .gone .art { opacity: .35; }

    .clock { font: 500 calc(116 * var(--u)) / 1.08 "Fraunces", Georgia, serif; }
    .clock small { font-size: .3em; margin-left: .25em; }
    .date { font-weight: 600; font-size: calc(27 * var(--u)); }
    .outside { display: inline-block; background: #fbf8f3; color: ${INK}; border-radius: 99em; padding: calc(6 * var(--u)) calc(22 * var(--u)); font-weight: 600; }
    .night .date, .night .clock { color: #fbf1e0; }
    .plate { background: #fbf8f3; border-radius: 99em; padding: calc(5 * var(--u)) calc(24 * var(--u)); font: 500 calc(29 * var(--u)) / 1.3 "Fraunces", Georgia, serif; }

    .plan-room { fill: #efe9df; } .plan-room.on { fill: #f8e0ad; }
    .plan-furniture { fill: #fbf8f3; stroke: #8d9c86; stroke-width: 2.500; }
    .plan-walls { stroke: #5f544a; stroke-width: 9; stroke-linejoin: round; stroke-linecap: round; } .plan-doors { stroke: #8f8377; stroke-width: 2.500; } .plan-windows { stroke: #bcd3dc; stroke-width: 5; }
    .plan-label { font: 600 25px "Nunito", sans-serif; fill: ${INK}; letter-spacing: .04em; text-transform: uppercase; }
    .plan-temp { font: 500 32px "Fraunces", Georgia, serif; fill: ${INK}; }
    .plan-light .dot { fill: #fbf8f3; stroke: #8f8377; stroke-width: 3; } .plan-light.on .dot { fill: #d98a35; stroke: #a04a2a; } .plan-light.on .halo { fill: #d98a3545; }
  `,
};
