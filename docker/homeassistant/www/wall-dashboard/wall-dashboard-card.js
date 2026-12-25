// Illustrated wall dashboard for Home Assistant: one full-page card, no build step.
//
// Home Assistant caches /local files for a month, so the ?v= on this file's URL is passed on to
// every module it imports. After changing any file here, bump ?v= in configuration.yaml.
const V = new URL(import.meta.url).search;
const { furnitureArt, lampArt, floorPlan } = await import(`./art.js${V}`);
const { Gallery } = await import(`./artwork.js${V}`);
const THEMES = {};
for (const id of ["stamps", "atomic", "cozy", "maison"]) THEMES[id] = (await import(`./themes/${id}.js${V}`)).default;

// Each browser remembers its own theme, so a wall screen and a phone can differ.
const THEME_KEY = "wall-dashboard-theme";
const savedTheme = () => {
  try { return localStorage.getItem(THEME_KEY); } catch { return null; }
};

const DEMO_CLIMATE = [
  { current: 71, target: 69 },
  { current: 68, target: 70 },
  { current: 67, target: 65 },
];
const DEMO_LIGHTS = [true, true, false];

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const isGone = (s) => !s || s.state === "unavailable" || s.state === "unknown";
const num = (v) => (v == null || v === "" || Number.isNaN(Number(v)) ? null : Number(v));

const loadedFonts = new Set();
const loadFonts = (fonts) => {
  for (const [family, file, weight] of fonts) {
    if (loadedFonts.has(file)) continue;
    loadedFonts.add(file);
    const face = new FontFace(family, `url(${new URL(`./fonts/${file}`, import.meta.url)})`, {
      weight: weight || "400",
    });
    document.fonts.add(face);
    face.load().catch(() => loadedFonts.delete(file));
  }
};

// --u is 1/1080 of the card's width, so the page keeps its proportions from 1080p to 4K.
// The width cap keeps it portrait when opened on a landscape screen.
const BASE_CSS = `
  :host { display: block; }
  * { box-sizing: border-box; }
  .page { --h: calc(100vh - var(--header-height, 0px)); height: var(--h); overflow: hidden;
    display: flex; justify-content: center; }
  .frame { container-type: inline-size; width: min(100%, calc(var(--h) * 0.62)); height: 100%; }
  .wall { --u: calc(100cqw / 1080); height: 100%; padding: calc(30 * var(--u)) calc(34 * var(--u));
    display: flex; flex-direction: column; gap: calc(20 * var(--u)); font-size: calc(26 * var(--u));
    line-height: 1.2; user-select: none; -webkit-user-select: none; }
  button { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0;
    cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
  button:disabled { opacity: .4; cursor: default; }
  .tile { position: relative; isolation: isolate; min-width: 0; }
  .inner { position: absolute; inset: calc(22 * var(--u)); overflow: hidden; }
  .hit { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 1; }
  .row { display: grid; grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr)); gap: calc(20 * var(--u)); }
  .head { padding: 0 calc(8 * var(--u)); display: flex; align-items: center; gap: calc(18 * var(--u)); height: calc(60 * var(--u)); margin-bottom: calc(10 * var(--u)); }
  .head h2 { margin: 0; font-weight: 400; white-space: nowrap; }
  .head .rule { flex: 1; }
  .hero { height: calc(300 * var(--u)); flex: none; }
  .hero .scene, .hero .scene svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .hero .when { position: absolute; left: calc(26 * var(--u)); top: calc(20 * var(--u)); }
  .climate .tile { height: calc(410 * var(--u)); }
  .lights .tile { height: calc(250 * var(--u)); }
  .tile .label { position: absolute; left: calc(18 * var(--u)); top: calc(14 * var(--u)); right: calc(78 * var(--u));
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile .demo { position: absolute; right: calc(16 * var(--u)); top: calc(18 * var(--u)); font-size: calc(17 * var(--u)); }
  .tile .art { position: absolute; right: calc(10 * var(--u)); bottom: calc(10 * var(--u)); width: calc(168 * var(--u)); height: calc(126 * var(--u)); }
  .climate .art { bottom: calc(92 * var(--u)); }
  .climate .value { position: absolute; left: calc(18 * var(--u)); top: calc(58 * var(--u)); }
  .climate .mode { position: absolute; left: calc(18 * var(--u)); top: calc(152 * var(--u)); white-space: nowrap; }
  .steps { position: absolute; inset: auto calc(16 * var(--u)) calc(16 * var(--u)); display: flex; align-items: center; z-index: 2; pointer-events: none; }
  .steps button { pointer-events: auto; }
  .steps .target { flex: 1; text-align: center; }
  .steps button { width: calc(66 * var(--u)); height: calc(66 * var(--u)); display: grid; place-items: center; }
  .steps svg { width: 42%; height: 42%; stroke: currentColor; stroke-width: 3; stroke-linecap: round; fill: none; }
  .lights .value { position: absolute; left: calc(18 * var(--u)); top: calc(56 * var(--u)); }
  .planwrap { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .planwrap .tile { flex: 1; min-height: 0; }
  .planwrap .demo { z-index: 1; }
  .plan { position: absolute; inset: calc(18 * var(--u)); width: calc(100% - 36 * var(--u)); height: calc(100% - 36 * var(--u)); }
  .plan-hit { fill: transparent; cursor: pointer; outline: none; }
  .plan-room { transition: fill .25s; }
  .plan-furniture { stroke-linejoin: round; }
  .plan-walls, .plan-doors, .plan-windows, .plan-light .halo { fill: none; }
  .plan-light.unavailable .dot { stroke-dasharray: 5 5; }
  .plate { position: absolute; right: calc(18 * var(--u)); top: calc(18 * var(--u)); }
  .dateline { display: flex; align-items: center; gap: calc(12 * var(--u)); }
  .menu-button { width: calc(52 * var(--u)); height: calc(46 * var(--u)); display: grid; place-items: center; border-radius: var(--round, 0);
    background: var(--surface); color: var(--ink); position: relative; }
  .menu-button::after { content: ""; position: absolute; inset: calc(-14 * var(--u)); }
  .menu-button svg { width: 58%; stroke: currentColor; stroke-width: 2.500; stroke-linecap: round; }
  .menu { position: absolute; left: calc(56 * var(--u)); top: calc(104 * var(--u)); z-index: 6; width: calc(430 * var(--u)); padding: calc(10 * var(--u));
    background: var(--surface); color: var(--ink); border: calc(3 * var(--u)) solid var(--ink); border-radius: var(--round, 0); box-shadow: 0 calc(10 * var(--u)) calc(30 * var(--u)) #0005; }
  .menu[hidden] { display: none; }
  .menu button { display: flex; align-items: center; gap: calc(16 * var(--u)); width: 100%; height: calc(76 * var(--u)); padding: 0 calc(14 * var(--u)); text-align: left; }
  .menu button[aria-pressed="true"] { box-shadow: inset 0 0 0 calc(3 * var(--u)) var(--accent); }
  .menu .art-now { border-top: calc(2 * var(--u)) solid var(--ink); margin-top: calc(8 * var(--u)); }
  .swatch { display: flex; flex: none; width: calc(92 * var(--u)); height: calc(36 * var(--u)); border: calc(2 * var(--u)) solid var(--ink); }
  .swatch i { flex: 1; }
  button:focus-visible, .plan-hit:focus-visible { outline: calc(4 * var(--u)) solid var(--accent); outline-offset: calc(-6 * var(--u)); }
  .toast { background: var(--ink); color: var(--surface); padding: calc(16 * var(--u)) calc(28 * var(--u)); border-radius: var(--round, 0); }
  .toast { position: absolute; left: 50%; bottom: calc(60 * var(--u)); transform: translateX(-50%); z-index: 5;
    max-width: 86%; opacity: 0; pointer-events: none; transition: opacity .2s; }
  .toast.show { opacity: 1; }
  .wall { position: relative; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
`;

class WallDashboardCard extends HTMLElement {
  setConfig(config) {
    if (!Array.isArray(config.rooms) || !config.rooms.length) throw new Error("Add at least one room under 'rooms'.");
    if (config.theme && !THEMES[config.theme]) throw new Error(`Unknown theme '${config.theme}'.`);
    this._config = { weather: "weather.forecast_home", idle_minutes: 5, ...config };
    const saved = savedTheme();
    this._theme = THEMES[saved] ? saved : config.theme || "stamps";
    this._demo = config.rooms.map((_, i) => ({
      ...DEMO_CLIMATE[i % DEMO_CLIMATE.length],
      on: DEMO_LIGHTS[i % DEMO_LIGHTS.length],
    }));
    this._pending = {};
    this._built = null;
    if (this.isConnected) this._startGallery();
    if (this._hass) this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._config) this._render();
  }

  getCardSize() { return 20; }

  connectedCallback() {
    this._clock = setInterval(() => {
      if (this._built) this._renderHero();
      this._gallery?.tick();
    }, 1000);
    if (this._config) this._startGallery();
  }

  _startGallery() {
    this._gallery?.stop();
    this._gallery = new Gallery({
      minutes: Math.max(0, Number(this._config.idle_minutes) || 0),
      onShow: () => loadFonts(THEMES.maison.fonts), // the caption's typeface
      onFail: () => this._toast("Couldn't load the painting. Check the internet connection."),
    });
    this._gallery.start();
  }

  disconnectedCallback() {
    clearInterval(this._clock);
    this._gallery?.stop();
    this._gallery = null;
    clearTimeout(this._toastTimer);
  }

  // ---- state ----

  _state(id) { return id ? this._hass.states[id] : undefined; }

  _light(i) {
    const id = this._config.rooms[i].light;
    if (!id) return { demo: true, on: this._demo[i].on };
    const s = this._state(id);
    return { id, gone: isGone(s), on: s?.state === "on" };
  }

  _climate(i) {
    const id = this._config.rooms[i].climate;
    if (!id) {
      const { current, target } = this._demo[i];
      return { demo: true, current, target, action: current < target ? "heating" : "idle", step: 1, min: 50, max: 85 };
    }
    const s = this._state(id);
    if (isGone(s)) return { id, gone: true };
    const a = s.attributes;
    const target = num(a.temperature);
    const pending = this._pending[i];
    return {
      id,
      current: num(a.current_temperature),
      // Heat/cool range and "off" modes have no single target, so there is nothing to step.
      target: target == null ? null : pending?.target ?? target,
      action: a.hvac_action || s.state,
      step: num(a.target_temp_step) || 1,
      min: num(a.min_temp) ?? 45,
      max: num(a.max_temp) ?? 95,
    };
  }

  // ---- actions ----

  _call(domain, service, data) {
    return Promise.resolve(this._hass.callService(domain, service, data)).catch(() =>
      this._toast("Home Assistant didn't accept that. Try again."));
  }

  _toggleLight(i) {
    const l = this._light(i);
    const { name } = this._config.rooms[i];
    if (l.gone) return this._toast(`${name} light is unavailable.`);
    if (l.demo) {
      this._demo[i].on = !this._demo[i].on;
      return this._render();
    }
    this._call(l.id.split(".")[0], "toggle", { entity_id: l.id });
  }

  _allOff() {
    const byDomain = {};
    this._config.rooms.forEach((_, i) => {
      const l = this._light(i);
      if (l.demo) this._demo[i].on = false;
      else if (!l.gone && l.on) (byDomain[l.id.split(".")[0]] ||= []).push(l.id);
    });
    for (const [domain, ids] of Object.entries(byDomain)) this._call(domain, "turn_off", { entity_id: ids });
    this._render();
  }

  _step(i, dir) {
    const c = this._climate(i);
    if (c.gone || c.target == null) return;
    const target = Math.min(c.max, Math.max(c.min, Math.round((c.target + dir * c.step) * 10) / 10));
    if (c.demo) {
      this._demo[i].target = target;
      return this._render();
    }
    // Show the new target at once and send one request after the last tap.
    clearTimeout(this._pending[i]?.timer);
    this._pending[i] = {
      target,
      timer: setTimeout(async () => {
        const mine = this._pending[i];
        await this._call("climate", "set_temperature", { entity_id: c.id, temperature: target });
        setTimeout(() => {
          if (this._pending[i] !== mine) return;
          delete this._pending[i];
          this._render();
        }, 2000);
      }, 600),
    };
    this._render();
  }

  _openClimate(i) {
    const c = this._climate(i);
    if (c.demo) return this._toast("Demo tile. Add a thermostat to this room to make it live.");
    this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: c.id } }));
  }

  _menu(open) {
    const menu = this.shadowRoot.querySelector(".menu");
    menu.hidden = !(open ?? menu.hidden);
    this.shadowRoot.querySelector(".menu-button").setAttribute("aria-expanded", String(!menu.hidden));
  }

  _pickTheme(id) {
    this._theme = id;
    try { localStorage.setItem(THEME_KEY, id); } catch { /* private window: lasts until reload */ }
    this._render();
    this.shadowRoot.querySelector(".menu-button").focus({ preventScroll: true });
  }

  _showArt() {
    this._menu(false);
    this._gallery?.show(undefined, true);
  }

  _onAction(el) {
    const i = Number(el.dataset.room);
    ({
      light: () => this._toggleLight(i),
      climate: () => this._openClimate(i),
      up: () => this._step(i, 1),
      down: () => this._step(i, -1),
      "all-off": () => this._allOff(),
      menu: () => this._menu(),
      theme: () => this._pickTheme(el.dataset.theme),
      art: () => this._showArt(),
    })[el.dataset.action]?.();
  }

  _toast(text) {
    const t = this.shadowRoot.querySelector(".toast");
    t.textContent = text;
    t.classList.add("show");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove("show"), 3500);
  }

  // ---- rendering ----

  _build(theme) {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: "open" });
      root.addEventListener("click", (e) => {
        const el = e.target.closest("[data-action]");
        if (!e.target.closest(".menu, .menu-button") && !this.shadowRoot.querySelector(".menu").hidden) return this._menu(false);
        if (el && !el.disabled) this._onAction(el);
      });
      root.addEventListener("keydown", (e) => {
        if (e.key === "Escape") return this._menu(false);
        if ((e.key !== "Enter" && e.key !== " ") || !e.target.matches(".plan-hit")) return;
        e.preventDefault();
        this._onAction(e.target);
      });
    }
    loadFonts(theme.fonts);
    const t = theme.strings;
    const rooms = this._config.rooms;
    const minus = `<svg viewBox="0 0 24 24"><path d="M3 12H21"/></svg>`;
    const plus = `<svg viewBox="0 0 24 24"><path d="M3 12H21M12 3V21"/></svg>`;
    this.shadowRoot.innerHTML = `
      <style>${BASE_CSS}${theme.css}</style>
      <div class="page"><div class="frame"><div class="wall">
        <header class="tile hero"><div class="inner">
          <div class="scene" data-slot="scene"></div>
          <div class="when">
            <div class="dateline">
              <button class="menu-button" data-action="menu" aria-label="Theme and artwork" aria-expanded="false">
                <svg viewBox="0 0 24 18"><path d="M3 3H21M3 9H21M3 15H21"/></svg></button>
              <div class="date" data-slot="date"></div>
            </div>
            <div class="clock" data-slot="clock"></div>
            <div class="outside" data-slot="outside"></div>
          </div>
          <div class="plate">${esc(this._config.title || theme.title)}</div>
        </div></header>
        <section class="climate">
          <div class="head"><h2>${t.climate}</h2><span class="rule"></span></div>
          <div class="row" style="--cols:${Math.min(rooms.length, 3)}">${rooms.map((r, i) => `
            <div class="tile tone-${i % 3}" data-tile="climate-${i}"><div class="inner">
              <div class="label">${esc(r.name)}</div>
              ${r.climate ? "" : `<div class="demo">Demo</div>`}
              <div class="value" data-slot="temp-${i}"></div>
              <div class="note mode" data-slot="mode-${i}"></div>
              ${furnitureArt(r.art)}
              <button class="hit" data-action="climate" data-room="${i}" aria-label="${esc(r.name)} climate details"></button>
              <div class="steps">
                <button data-action="down" data-room="${i}" aria-label="Lower ${esc(r.name)} temperature">${minus}</button>
                <div class="note target" data-slot="target-${i}"></div>
                <button data-action="up" data-room="${i}" aria-label="Raise ${esc(r.name)} temperature">${plus}</button>
              </div>
            </div></div>`).join("")}</div>
        </section>
        <section class="lights">
          <div class="head"><h2>${t.lights}</h2><span class="rule"></span>
            <button class="pill" data-action="all-off">All off</button></div>
          <div class="row" style="--cols:${Math.min(rooms.length, 3)}">${rooms.map((r, i) => `
            <div class="tile tone-${(i + 1) % 3}" data-tile="light-${i}"><div class="inner">
              <div class="label">${esc(r.name)}</div>
              ${r.light ? "" : `<div class="demo">Demo</div>`}
              <div class="value" data-slot="light-${i}"></div>
              <div data-slot="lamp-${i}"></div>
              <button class="hit" data-action="light" data-room="${i}" aria-label="${esc(r.name)} light"></button>
            </div></div>`).join("")}</div>
        </section>
        <section class="planwrap">
          <div class="head"><h2>${t.plan}</h2><span class="rule"></span></div>
          <div class="tile tone-plan"><div class="inner">
            <div data-slot="plan"></div>
          </div></div>
        </section>
        <div class="menu" hidden>${Object.entries(THEMES).map(([id, th]) => `
          <button data-action="theme" data-theme="${id}" aria-pressed="${th === theme}">
            <span class="swatch">${th.swatch.map((c) => `<i style="background:${c}"></i>`).join("")}</span>${esc(th.name)}</button>`).join("")}
          <button class="art-now" data-action="art">Show artwork now</button>
        </div>
        <div class="toast" role="status"></div>
      </div></div></div>`;
    this._slots = {};
    this.shadowRoot.querySelectorAll("[data-slot]").forEach((el) => (this._slots[el.dataset.slot] = { el, html: null }));
    this._built = theme;
  }

  // Touches the page only where the markup changed.
  _set(name, html) {
    const slot = this._slots[name];
    if (!slot || slot.html === html) return;
    slot.html = html;
    slot.el.innerHTML = html;
  }

  _render() {
    const theme = THEMES[this._theme];
    if (this._built !== theme) this._build(theme);
    this._renderHero();
    const $ = (s) => this.shadowRoot.querySelector(s);
    const temp = (v) => (v == null ? "--" : `${Math.round(v * 10) / 10}°`);

    const planRooms = this._config.rooms.map((r, i) => {
      const c = this._climate(i);
      const l = this._light(i);

      this._set(`temp-${i}`, c.gone ? "--" : temp(c.current));
      const action = String(c.action || "").replace(/_/g, " ");
      this._set(`mode-${i}`, c.gone ? "Offline" : esc(action.charAt(0).toUpperCase() + action.slice(1)));
      this._set(`target-${i}`, c.gone || c.target == null ? "No<br>target" : `Set<br>${temp(c.target)}`);
      const ct = $(`[data-tile="climate-${i}"]`);
      ct.classList.toggle("gone", !!c.gone);
      ct.classList.toggle("active", ["heating", "cooling"].includes(c.action));
      ct.querySelectorAll(".steps button").forEach((b) => (b.disabled = c.gone || c.target == null));

      this._set(`light-${i}`, l.gone ? "--" : l.on ? "On" : "Off");
      this._set(`lamp-${i}`, lampArt(r.lamp, l.on));
      const lt = $(`[data-tile="light-${i}"]`);
      lt.classList.toggle("gone", !!l.gone);
      lt.classList.toggle("off", !l.on);
      lt.querySelector(".hit").setAttribute("aria-pressed", String(!!l.on));

      return { index: i, plan: r.plan, name: r.name, on: l.on, unavailable: l.gone, temp: c.gone ? "--" : temp(c.current) };
    });

    const focused = this.shadowRoot.activeElement?.matches?.(".plan-hit") && this.shadowRoot.activeElement.dataset.room;
    this._set("plan", floorPlan(planRooms, esc));
    if (focused) $(`.plan-hit[data-room="${focused}"]`)?.focus();
  }

  _renderHero() {
    const h = this._hass;
    if (!h) return;
    const now = new Date();
    const lang = h.locale?.language || h.language || "en";
    const pref = h.locale?.time_format;
    const hour12 = pref === "12" ? true : pref === "24" ? false : undefined;
    const parts = new Intl.DateTimeFormat(lang, { hour: "numeric", minute: "2-digit", hour12 }).formatToParts(now);
    const suffix = parts.find((p) => p.type === "dayPeriod")?.value;
    const time = parts.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();
    this._set("clock", `${esc(time)}${suffix ? `<small>${esc(suffix)}</small>` : ""}`);
    this._set("date", esc(new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric" }).format(now)));

    const w = this._state(this._config.weather);
    const outside = isGone(w) ? null : num(w.attributes.temperature);
    this._set("outside", outside == null ? "No weather" : `Outside ${Math.round(outside)}°`);

    const sun = this._state("sun.sun");
    const night = sun ? sun.state === "below_horizon" : now.getHours() < 7 || now.getHours() >= 19;
    const anyLight = this._config.rooms.some((_, i) => this._light(i).on);
    this.shadowRoot.querySelector(".wall").classList.toggle("night", night);
    this._set("scene", this._built.hero({ night, anyLight, condition: isGone(w) ? "" : w.state }));
  }
}

if (!customElements.get("wall-dashboard-card")) {
  customElements.define("wall-dashboard-card", WallDashboardCard);
  (window.customCards ||= []).push({
    type: "wall-dashboard-card",
    name: "Wall dashboard",
    description: "Full-page illustrated dashboard with switchable themes",
  });
}
