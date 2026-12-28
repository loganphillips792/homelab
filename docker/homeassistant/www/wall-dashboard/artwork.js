// Idle artwork: public-domain (CC0) paintings from The Met's open collection. Image addresses are
// stored here rather than looked up, so museum API changes cannot break the display.
// at: the part of the painting to keep centered when a portrait screen crops the sides.

const MET = "https://images.metmuseum.org/CRDImages/";
export const PAINTINGS = [
  { file: "ep/original/DP164836.jpg", title: "Hermann von Wedigh III", artist: "Hans Holbein the Younger", date: "1532" },
  { file: "ep/original/DP169218.jpg", title: "Elizabeth Farren", artist: "Sir Thomas Lawrence", date: "1790" },
  { file: "ep/original/DP273977.jpg", title: "Young Lady in 1866", artist: "Edouard Manet", date: "1866" },
  { file: "ep/original/DP-19451-001.jpg", title: "A Bouquet of Flowers", artist: "Clara Peeters", date: "ca. 1612" },
  { file: "ep/original/DP243354.jpg", title: "Mäda Primavesi", artist: "Gustav Klimt", date: "1912–13" },
  { file: "ep/original/DP169215.jpg", title: "Captain George K. H. Coussmaker", artist: "Sir Joshua Reynolds", date: "1782" },
  { file: "ep/original/DP-44361-001.jpg", title: "Portrait of a Carthusian", artist: "Petrus Christus", date: "1446" },
  { file: "ep/original/DP320128.jpg", title: "Madame Cézanne in a Red Dress", artist: "Paul Cézanne", date: "1888–90" },
  { file: "ep/original/DP-27910-001.jpg", title: "The Penitent Magdalen", artist: "Georges de La Tour", date: "ca. 1640" },
  { file: "ep/original/DP287624.jpg", title: "Manuel Osorio Manrique de Zuñiga", artist: "Francisco de Goya", date: "1787–88" },
  { file: "ep/original/DT1500.jpg", title: "The Englishman at the Moulin Rouge", artist: "Henri de Toulouse-Lautrec", date: "1892" },
  { file: "ep/original/DP-17777-001.jpg", title: "Cardinal Fernando Niño de Guevara", artist: "El Greco", date: "ca. 1600" },
  { file: "ep/original/DP-14936-039.jpg", title: "By the Seashore", artist: "Auguste Renoir", date: "1883" },
  { file: "ep/original/DP-14201-023.jpg", title: "Oedipus and the Sphinx", artist: "Gustave Moreau", date: "1864" },
];

// Counts local calendar days, so the painting changes at midnight and not in between.
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export const paintingFor = (day) => PAINTINGS[day % PAINTINGS.length];

const load = async (p) => {
  // The original is sharp enough for 4K. The smaller copy is the fallback on a poor connection.
  for (const file of [p.file, p.file.replace("/original/", "/web-large/")]) {
    const img = new Image();
    img.alt = `${p.title}, ${p.artist}`;
    img.style.objectPosition = p.at || "50% 50%";
    img.src = MET + file;
    try {
      await img.decode();
      return img;
    } catch { /* try the smaller copy */ }
  }
  return null;
};

const CSS = `
  :host { position: fixed; inset: 0; z-index: 9999; background: #111; cursor: pointer; opacity: 0; transition: opacity 1.2s; }
  :host(.on) { opacity: 1; }
  :host(.leaving) { opacity: 0; transition-duration: .35s; }
  /* Slightly oversized: several museum photographs include a sliver of the frame. */
  img { position: absolute; inset: -1%; width: 102%; height: 102%; object-fit: cover; }
  figcaption { position: absolute; inset: auto 0 0; padding: 14vh 4vmin 4vmin; color: #fff; background: linear-gradient(#0000, #000b);
    font: 600 3vmin/1.3 "Cormorant Garamond", Georgia, serif; }
  figure { margin: 0; } b { display: block; font-size: 1.800em; line-height: 1.1; }
  @media (prefers-reduced-motion: reduce) { :host { transition: none; } }
`;

// Covers the whole window after a stretch without touches. The waking tap lands on the
// painting, never on the tile underneath.
export class Gallery {
  constructor({ minutes, onShow, onFail }) {
    this._ms = minutes * 60000;
    this._onShow = onShow;
    this._onFail = onFail;
    this._activity = () => this._arm();
    this._wake = (e) => {
      if (!this._host) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.type === "click" || e.type === "keydown") this.hide();
    };
  }

  start() {
    for (const t of ["pointerdown", "pointermove", "wheel"]) window.addEventListener(t, this._activity, { passive: true });
    window.addEventListener("keydown", this._activity);
    this._arm();
  }

  stop() {
    for (const t of ["pointerdown", "pointermove", "wheel", "keydown"]) window.removeEventListener(t, this._activity);
    clearTimeout(this._timer);
    this._request = null;
    this._remove();
  }

  _arm() {
    clearTimeout(this._timer);
    // Activity cancels an idle painting that is still loading, but not one picked from the menu.
    if (!this._request?.asked) this._request = null;
    if (this._ms > 0 && !this._host) this._timer = setTimeout(() => this.show(), this._ms);
  }

  async show(day = dayNumber(), asked = false) {
    const request = (this._request = { asked });
    this._onShow();
    const p = paintingFor(day);
    const img = await load(p);
    if (this._request !== request) return;
    this._request = null;
    if (!img) {
      if (asked) this._onFail();
      if (!this._host) this._arm(); // leave the dashboard up and try again later
      return;
    }
    this._day = day;
    if (!this._host) {
      this._host = document.createElement("div");
      this._host.attachShadow({ mode: "open" });
      for (const t of ["pointerdown", "pointerup", "click"]) this._host.addEventListener(t, this._wake);
      window.addEventListener("keydown", this._wake, true);
      document.body.append(this._host);
    }
    const cap = document.createElement("figcaption");
    const title = document.createElement("b");
    title.textContent = p.title;
    cap.append(title, `${p.artist}, ${p.date}`);
    const fig = document.createElement("figure");
    fig.append(img, cap);
    const style = document.createElement("style");
    style.textContent = CSS;
    this._host.shadowRoot.replaceChildren(style, fig);
    this._host.getBoundingClientRect(); // so the fade-in starts from transparent
    this._host.classList.add("on");
  }

  // Called every second by the card, so an overnight painting changes with the date.
  tick() {
    const day = dayNumber();
    if (this._host && day !== this._day) {
      this._day = day;
      this.show(day);
    }
  }

  hide() {
    if (this._leaving) return;
    this._leaving = setTimeout(() => {
      this._remove();
      this._arm();
    }, 350);
    this._host.classList.add("leaving");
  }

  _remove() {
    clearTimeout(this._leaving);
    this._leaving = null;
    window.removeEventListener("keydown", this._wake, true);
    this._host?.remove();
    this._host = null;
  }
}
