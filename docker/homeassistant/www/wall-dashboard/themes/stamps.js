// Postage stamps on an album page: perforated paper, a framed colored panel, and a postmark
// that cancels any light that is switched off.

const postmark = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 110" fill="none" stroke="#23283a" stroke-width="2.500">
    <circle cx="55" cy="55" r="44"/><circle cx="55" cy="55" r="30"/>
    <path d="M37 48h36M37 62h36"/>
    ${[22, 38, 54, 70, 86].map((y) => `<path d="M104 ${y}q14-10 28 0t28 0 28 0 28 0 28 0 28 0"/>`).join("")}
  </svg>`
)}")`;

const cloud = (x, y, s) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M10 40q-10 0-10-11t13-11q3-18 21-18 14 0 19 12 21-3 22 14 0 14-14 14z"
    fill="#fbf8ee" stroke="#23283a" stroke-width="${2.5 / s}"/>`;

export default {
  name: "Postage stamps",
  title: "Home Post",
  swatch: ["#f2d0cf", "#cbd6f1", "#efe5b9", "#a5321f"],
  strings: { climate: "Climate", lights: "Lights", plan: "Floor Plan" },
  fonts: [
    ["Abril Fatface", "abril-fatface-latin-400-normal.woff2"],
    ["Oswald", "oswald-latin-400-normal.woff2", "400"],
    ["Oswald", "oswald-latin-500-normal.woff2", "500"],
    ["Courier Prime", "courier-prime-latin-400-normal.woff2"],
  ],

  hero({ night, anyLight, condition }) {
    const wet = /rain|pouring|lightning|hail/.test(condition);
    const snow = /snow/.test(condition);
    const cloudy = wet || snow || /cloud|fog/.test(condition);
    const clear = !cloudy || condition === "partlycloudy";
    const ink = "#23283a";
    const glass = anyLight ? "#f2bd3f" : night ? "#39466b" : "#fbf8ee";
    const drops = [500, 560, 610, 668, 850, 905, 950]
      .map((x, i) => {
        const y = 92 + (i % 3) * 26;
        return snow
          ? `<circle cx="${x}" cy="${y}" r="4" fill="#fbf8ee"/>`
          : `<path d="M${x} ${y}l-7 20" stroke="${night ? "#c9d5f2" : "#3f5fa8"}"/>`;
      })
      .join("");
    return `<svg viewBox="0 0 968 256" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
      <defs><pattern id="engrave" width="8" height="6" patternUnits="userSpaceOnUse">
        <path d="M0 3H8" stroke="${night ? "#4b5a86" : "#8fa6d8"}" stroke-width="1"/></pattern></defs>
      <rect width="968" height="256" fill="${night ? "#2c3757" : "#c3d2f0"}"/>
      <rect width="968" height="256" fill="url(#engrave)"/>
      <g stroke="${ink}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">
        ${clear ? (night
          ? `<path d="M556 34a30 30 0 1 0 22 52 34 34 0 0 1-22-52z" fill="#f6ecc4"/>`
          : `<circle cx="560" cy="62" r="28" fill="#e9b03c"/>`) : ""}
        ${night && clear ? `<g fill="#f6ecc4" stroke="none"><circle cx="470" cy="40" r="2.500"/><circle cx="640" cy="34" r="2.500"/><circle cx="500" cy="96" r="2"/><circle cx="900" cy="104" r="2.500"/><circle cx="430" cy="82" r="2"/></g>` : ""}
        ${cloudy ? cloud(574, 48, 1.1) + cloud(470, 34, 0.8) : ""}
        ${wet || snow ? drops : ""}
        <path d="M0 256V226Q190 176 420 208T968 168V256z" fill="${night ? "#48684f" : "#8fae76"}"/>
        <path d="M300 256Q560 178 968 204V256z" fill="${night ? "#38563f" : "#6f945d"}"/>
        <path d="M722 226l-26 30h56l-8-30z" fill="#e6d9b0"/>
        <rect x="654" y="136" width="128" height="90" fill="#fbf8ee"/>
        <path d="M640 140 718 78l78 62z" fill="#b8402f"/>
        <path d="M752 96V74h16v36" fill="#b8402f"/>
        <rect x="718" y="176" width="30" height="50" fill="#3f5fa8"/><circle cx="741" cy="202" r="1.500" fill="${ink}"/>
        <rect x="670" y="158" width="32" height="32" fill="${glass}"/><path d="M686 158v32M670 174h32"/>
        <circle cx="718" cy="118" r="10" fill="${glass}"/>
        <path d="M846 236v-46" stroke-width="5"/>
        <path d="M822 190v-18q0-13 13-13h30q13 0 13 13v18z" fill="#3f5fa8"/>
        <path d="M822 190v-18q0-13 13-13t13 13v18z" fill="#c9d5f2"/>
        <path d="M868 172v-22h13v9h-13" fill="#b8402f"/>
      </g></svg>`;
  },

  css: `
    .page { background: #cdccc3; background-image:
      linear-gradient(#0000 calc(100% - max(1px, .055vh)), #bbb9ae 0), linear-gradient(90deg, #0000 calc(100% - max(1px, .055vh)), #bbb9ae 0);
      background-size: .94vh .94vh; color: #23283a; }
    .wall { --ink: #23283a; --paper: #fbf8ee; --a1: #c2503c; --a2: #4a68ac; --a3: #e3b041; --glow: #c98a12; --red: #a5321f; --accent: #34508f; --surface: #fbf8ee;
      font-family: "Oswald", "Arial Narrow", sans-serif; }

    /* Paper with punched edges: holes are centered on the clip line, so each edge keeps half of every hole. */
    .tile { --p: calc(15 * var(--u)); filter: drop-shadow(0 calc(2 * var(--u)) calc(3 * var(--u)) #23283a59); }
    .tile::before { content: ""; position: absolute; inset: 0; z-index: -1; background: #fbf8ee; clip-path: inset(calc(var(--p) / 2));
      -webkit-mask: linear-gradient(#000 0 0) center / calc(100% - 2 * var(--p)) calc(100% - 2 * var(--p)) no-repeat,
        radial-gradient(circle calc(var(--p) * .3), #0000 96%, #000) 0 0 / var(--p) var(--p) round;
      mask: linear-gradient(#000 0 0) center / calc(100% - 2 * var(--p)) calc(100% - 2 * var(--p)) no-repeat,
        radial-gradient(circle calc(var(--p) * .3), #0000 96%, #000) 0 0 / var(--p) var(--p) round; }
    .inner { background: var(--tone, #f0e7c0); border: calc(2 * var(--u)) solid var(--line, #a5321f);
      outline: calc(1.500 * var(--u)) solid var(--line, #a5321f); outline-offset: calc(-8 * var(--u)); }
    .tone-0 { --tone: #f2d0cf; --line: #a5321f; }
    .tone-1 { --tone: #cbd6f1; --line: #34508f; }
    .tone-2 { --tone: #efe5b9; --line: #7d6413; }
    .tone-plan { --tone: #eef0e6; --line: #34508f; }
    .hero .inner { --line: #34508f; }

    .head h2 { font: 400 calc(42 * var(--u)) "Abril Fatface", Georgia, serif; }
    .head .rule { border-top: calc(2 * var(--u)) dashed #23283a99; }
    .pill { background: #fbf8ee; border: calc(2 * var(--u)) solid #23283a; padding: 0 calc(24 * var(--u)); height: calc(56 * var(--u)); }
    .steps button { background: #fbf8ee; border: calc(2 * var(--u)) solid #23283a; }
    .pill:active, .steps button:active { background: #23283a; color: #fbf8ee; }

    .label { font-size: calc(27 * var(--u)); letter-spacing: .07em; text-transform: uppercase; }
    .demo { letter-spacing: .08em; text-transform: uppercase; color: var(--line); }
    .value { font: 400 calc(88 * var(--u)) / 1 "Abril Fatface", Georgia, serif; color: var(--red); }
    .lights .value { font-size: calc(76 * var(--u)); color: var(--ink); }
    .note { font: 400 calc(25 * var(--u)) / 1.25 "Courier Prime", monospace; }
    .active .mode { color: var(--red); }

    .off:not(.gone) .inner::after { content: ""; position: absolute; right: calc(-26 * var(--u)); top: calc(96 * var(--u)); width: calc(270 * var(--u));
      height: calc(106 * var(--u)); background: ${postmark} center / contain no-repeat; opacity: .42; transform: rotate(-9deg); }
    .lights .off .value { color: var(--red); }
    .gone .inner { --tone: #dedcd2; --line: #77766e; }
    .gone .art { opacity: .35; }

    .date { font-size: calc(27 * var(--u)); letter-spacing: .07em; text-transform: uppercase; }
    .clock { font: 400 calc(118 * var(--u)) / 1.05 "Abril Fatface", Georgia, serif; }
    .clock small { font-size: .3em; margin-left: .25em; }
    .outside { display: inline-block; margin-top: calc(4 * var(--u)); padding: calc(4 * var(--u)) calc(16 * var(--u)); background: #fbf8ee; color: #23283a;
      border: calc(2 * var(--u)) solid #23283a; font-size: calc(26 * var(--u)); letter-spacing: .04em; }
    .night .date, .night .clock { color: #fbf3d6; }
    .plate { padding: calc(5 * var(--u)) calc(18 * var(--u));
      background: #fbf8ee; border: calc(2 * var(--u)) solid var(--red); color: var(--red); font-size: calc(27 * var(--u)); letter-spacing: .1em; text-transform: uppercase; }

    .plan-room { fill: #dfe3da; }
    .plan-room.on { fill: #f6dd93; }
    .plan-furniture { fill: #fbf8ee; fill-opacity: .75; stroke: #34508f; stroke-width: 2.500; }
    .plan-walls { stroke: #23283a; stroke-width: 11; stroke-linejoin: miter; }
    .plan-doors { stroke: #23283a; stroke-width: 2.500; }
    .plan-windows { stroke: #fbf8ee; stroke-width: 5; }
    .plan-label { font: 500 28px "Oswald", sans-serif; letter-spacing: .07em; text-transform: uppercase; fill: #23283a; }
    .plan-temp { font: 400 28px "Courier Prime", monospace; fill: #23283a; }
    .plan-light .dot { fill: #fbf8ee; stroke: #23283a; stroke-width: 3; }
    .plan-light.on .dot { fill: #c2503c; }
    .plan-light.on .halo { fill: #c2503c40; }

  `,
};
