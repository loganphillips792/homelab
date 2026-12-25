// Shared illustrations. Every tile drawing uses the same 200x150 box and stands on the same
// ground line (y=140), so art lines up from tile to tile whatever the subject.
// Colors come from the theme: --a1, --a2, --a3 (accents), --ink (outline), --paper (highlights).

const box = (body, cls = "") =>
  `<svg class="art ${cls}" viewBox="0 0 200 150" aria-hidden="true">
    <g fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g>
  </svg>`;
const ground = `<path d="M6 140H194" stroke-dasharray="1 7"/>`;

const furniture = {
  sofa: () => `${ground}
    <path d="M44 128v12M156 128v12"/>
    <path d="M38 88V58q0-14 14-14h96q14 0 14 14v30z" fill="var(--a1)"/>
    <path d="M100 44v44"/>
    <rect x="34" y="84" width="132" height="44" rx="5" fill="var(--a1)"/>
    <path d="M42 102h116M100 88v14"/>
    <path d="M20 84q0-12 11-12t11 12v44H20z" fill="var(--a2)"/>
    <path d="M158 84q0-12 11-12t11 12v44h-22z" fill="var(--a2)"/>
    <path d="M56 98 50 66l30-5 5 32z" fill="var(--a3)"/>`,

  stove: () => `${ground}
    <path d="M52 134v6M148 134v6"/>
    <rect x="42" y="66" width="116" height="68" rx="4" fill="var(--a2)"/>
    <rect x="42" y="66" width="116" height="17" fill="var(--paper)"/>
    <g fill="var(--a1)"><circle cx="60" cy="74.500" r="3.500"/><circle cx="80" cy="74.500" r="3.500"/><circle cx="120" cy="74.500" r="3.500"/><circle cx="140" cy="74.500" r="3.500"/></g>
    <rect x="58" y="93" width="84" height="30" rx="3" fill="var(--a3)"/>
    <path d="M70 101h60"/>
    <path d="M58 60h34l4-24H54z" fill="var(--a1)"/>
    <path d="M52 36h46M75 36v-7M96 44l12-8M60 29q15-22 30 0"/>
    <path d="M112 60h34V44h-34zM146 50h16M108 44h42" fill="var(--paper)"/>
    <path d="M50 63h100"/>`,

  bed: () => `${ground}
    <path d="M22 140V38M178 140V74"/>
    <path d="M22 52q0-10 10-10h4v62H22z" fill="var(--a2)"/>
    <rect x="22" y="100" width="156" height="25" fill="var(--a2)"/>
    <path d="M36 100V84q0-8 8-8h28q8 0 8 8v16z" fill="var(--paper)"/>
    <path d="M74 100V86q0-10 12-10h80q12 0 12 12v12z" fill="var(--a1)"/>
    <path d="M128 76v24h50V88q0-12-12-12z" fill="var(--a3)"/>`,
};

const rays = (x, y, r) =>
  `<g class="rays" stroke="var(--glow)">${[20, 55, 90, 125, 160]
    .map((d) => {
      const a = (d * Math.PI) / 180;
      const p = (k) => `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`;
      return `<path d="M${p(r)}L${p(r + 14)}"/>`;
    })
    .join("")}</g>`;

const lamps = {
  floor: (on) => `${ground}
    <path d="M100 66v70"/>
    <path d="M76 140q0-9 24-9t24 9z" fill="var(--a2)"/>
    <path d="M78 22h44l18 44H60z" fill="${on ? "var(--a3)" : "var(--paper)"}"/>
    <path d="M88 22 78 66M112 22l10 44"/>
    ${on ? rays(100, 66, 14) : ""}`,

  pendant: (on) => `${ground}
    <path d="M100 6v30"/>
    <path d="M88 36h24v10H88z" fill="var(--a2)"/>
    <path d="M54 88q4-42 46-42t46 42z" fill="var(--a1)"/>
    <path d="M86 88a14 14 0 0 0 28 0z" fill="${on ? "var(--a3)" : "var(--paper)"}"/>
    ${on ? rays(100, 90, 24) : ""}`,

  table: (on) => `${ground}
    <path d="M100 74v10"/>
    <path d="M82 112q-8-28 18-28t18 28q0 6-8 6H90q-8 0-8-6z" fill="var(--a2)"/>
    <path d="M52 118h96v8H52z" fill="var(--a1)"/>
    <path d="M62 126v14M138 126v14"/>
    <path d="M80 32h40l16 42H64z" fill="${on ? "var(--a3)" : "var(--paper)"}"/>
    ${on ? rays(100, 74, 32).replace(/<path d="M100[^>]*>/, "") : ""}`,
};

export const furnitureArt = (name) => box((furniture[name] || furniture.sofa)());
export const lampArt = (name, on) => box((lamps[name] || lamps.floor)(on), on ? "lit" : "unlit");

// Three-room plan, 1000x620. Walls are drawn once on top so shared walls never double up.
export const PLAN = {
  living: { x: 20, y: 20, w: 540, h: 580, light: [290, 330], label: [52, 74] },
  kitchen: { x: 560, y: 20, w: 420, h: 270, light: [770, 172], label: [592, 74] },
  bedroom: { x: 560, y: 290, w: 420, h: 310, light: [740, 420], label: [592, 344] },
};

const planFurniture = `
  <g class="plan-furniture">
    <rect x="46" y="230" width="84" height="230" rx="12"/><path d="M72 238v214M72 306h58M72 384h58"/>
    <rect x="176" y="282" width="68" height="126" rx="6"/>
    <rect x="516" y="240" width="22" height="130" rx="3"/>
    <circle cx="420" cy="520" r="44"/><circle cx="352" cy="520" r="15"/><circle cx="488" cy="520" r="15"/><circle cx="420" cy="452" r="15"/>
    <path d="M898 38h64v234h-64zM898 116h64M898 196h64"/><circle cx="930" cy="140" r="11"/><circle cx="930" cy="172" r="11"/><rect x="912" y="60" width="38" height="36" rx="6"/>
    <rect x="800" y="400" width="162" height="150" rx="8"/><path d="M850 400v150"/><rect x="920" y="412" width="34" height="56" rx="6"/><rect x="920" y="482" width="34" height="56" rx="6"/>
    <rect x="926" y="358" width="36" height="34" rx="3"/>
  </g>`;

const walls = `
  <path class="plan-walls" d="M240 600H20V20H980V600H340M560 20V110M560 200V400M560 490V600M560 290H980"/>
  <path class="plan-doors" d="M240 600v-100a100 100 0 0 1 100 100M560 110h-90a90 90 0 0 0 90 90M560 490h90a90 90 0 0 0-90-90"/>
  <path class="plan-windows" d="M20 130V210M20 480V560M200 20H380M700 20H840M980 420V540"/>`;

// rooms: [{ index, plan, name, on, unavailable, temp }]
export const floorPlan = (rooms, esc) => {
  const drawn = rooms.filter((r) => PLAN[r.plan]);
  return `<svg class="plan" viewBox="0 0 1000 620" role="group" aria-label="Floor plan">
    ${drawn
      .map((r) => {
        const p = PLAN[r.plan];
        return `<rect class="plan-room ${r.on ? "on" : ""}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"/>`;
      })
      .join("")}
    ${planFurniture}${walls}
    ${drawn
      .map((r) => {
        const p = PLAN[r.plan];
        const [lx, ly] = p.light;
        const state = r.unavailable ? "unavailable" : r.on ? "on" : "off";
        return `<g class="plan-light ${state}">
            <circle class="halo" cx="${lx}" cy="${ly}" r="46"/><circle class="dot" cx="${lx}" cy="${ly}" r="19"/>
          </g>
          <text class="plan-label" x="${p.label[0]}" y="${p.label[1]}">${esc(r.name)}</text>
          <text class="plan-temp" x="${p.label[0]}" y="${p.label[1] + 40}">${esc(r.temp)}</text>
          <rect class="plan-hit" data-action="light" data-room="${r.index}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"
            role="button" tabindex="0" aria-pressed="${r.on}" aria-label="${esc(r.name)} light, ${state}"/>`;
      })
      .join("")}
  </svg>`;
};
