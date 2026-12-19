// Stands in for Vanum's Rust side so the real home screen can run on the website.
// Nothing here reaches a PC: the library, friends and settings are simulated.
(() => {
  const subs = {},
    cbs = {};
  let n = 0;
  const games = [
    ["Cyberpunk 2077", 1091500, "#ff7a59", "#5b2a86", "orbit"],
    ["ELDEN RING", 1245620, "#2bd4c5", "#0b3954", "waves"],
    ["Stardew Valley", 413150, "#9be15d", "#1e6b3a", "blocks"],
    ["HELLDIVERS 2", 553850, "#f2c14e", "#5a2e0e", "peaks"],
    ["Marvel Rivals", 2767030, "#ff4f8b", "#1b1446", "grid"],
    ["Warframe", 230410, "#8ec5ff", "#2b4c9b", "orbit"],
    ["Red Dead Redemption 2", 1174180, "#ffb347", "#7a1f1f", "peaks"],
    ["Baldur's Gate 3", 1086940, "#c3e88d", "#24442d", "waves"],
    ["Apex Legends", 1172470, "#d4a5ff", "#30155c", "grid"],
    ["Terraria", 105600, "#ffd36e", "#8a3b12", "blocks"],
    ["Counter-Strike 2", 730, "#5ee7df", "#102a43", "orbit"],
    ["Dota 2", 570, "#ff8c42", "#13315c", "peaks"],
  ];
  const esc = (s) => s.replace(/&/g, "&amp;");
  const art = (title, a, b, kind, w, h, words = true) => {
    const m = Math.min(w, h),
      shapes = {
        orbit: `<circle cx="${w * 0.62}" cy="${h * 0.36}" r="${m * 0.28}" fill="${a}" opacity=".9"/><circle cx="${w * 0.62}" cy="${h * 0.36}" r="${m * 0.42}" fill="none" stroke="${a}" stroke-width="${m * 0.015}" opacity=".5"/><circle cx="${w * 0.25}" cy="${h * 0.2}" r="${m * 0.04}" fill="#fff" opacity=".7"/>`,
        waves: [0, 1, 2, 3]
          .map(
            (i) =>
              `<path d="M0 ${h * (0.45 + i * 0.1)} Q ${w * 0.25} ${h * (0.38 + i * 0.1)} ${w * 0.5} ${h * (0.45 + i * 0.1)} T ${w} ${h * (0.45 + i * 0.1)} V ${h} H 0Z" fill="${a}" opacity="${0.25 + i * 0.18}"/>`,
          )
          .join(""),
        blocks: [...Array(9)]
          .map(
            (_, i) =>
              `<rect x="${w * (0.1 + (i % 3) * 0.27)}" y="${h * (0.12 + Math.floor(i / 3) * 0.2)}" width="${w * 0.22}" height="${h * 0.16}" rx="${m * 0.03}" fill="${a}" opacity="${0.35 + ((i * 37) % 5) / 8}"/>`,
          )
          .join(""),
        peaks: `<path d="M0 ${h * 0.75} L ${w * 0.3} ${h * 0.3} L ${w * 0.5} ${h * 0.55} L ${w * 0.72} ${h * 0.2} L ${w} ${h * 0.65} V ${h} H 0Z" fill="${a}" opacity=".85"/><circle cx="${w * 0.8}" cy="${h * 0.16}" r="${m * 0.07}" fill="#fff" opacity=".8"/>`,
        grid:
          [...Array(8)]
            .map(
              (_, i) =>
                `<path d="M${(w * i) / 7} ${h * 0.55} L ${w * (i / 7 - 0.5) * 2 + w / 2} ${h}" stroke="${a}" stroke-width="${m * 0.008}"/>`,
            )
            .join("") +
          [0, 1, 2, 3]
            .map(
              (i) =>
                `<path d="M0 ${h * (0.55 + i * i * 0.03 + i * 0.04)} H ${w}" stroke="${a}" stroke-width="${m * 0.008}"/>`,
            )
            .join("") +
          `<circle cx="${w / 2}" cy="${h * 0.42}" r="${m * 0.2}" fill="${a}" opacity=".9"/>`,
      }[kind];
    const t = words
      ? `<text x="${w / 2}" y="${h * 0.86}" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="${m * Math.min(0.11, 1.35 / title.length)}" fill="#fff" letter-spacing="${m * 0.004}">${esc(title).toUpperCase()}</text>`
      : "";
    return (
      "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="#07080c"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/>${shapes}${t}</svg>`,
      )
    );
  };
  const logo = (title) =>
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" width="800" height="200"><text x="400" y="130" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="${Math.min(96, 1100 / title.length)}" fill="#fff">${esc(title).toUpperCase()}</text></svg>`,
    );
  const now = (Date.now() / 1000) | 0;
  const fallbacks = new Map();
  addEventListener(
    "error",
    (e) => {
      const img = e.target;
      if (img instanceof HTMLImageElement && fallbacks.has(img.src))
        img.src = fallbacks.get(img.src);
    },
    true,
  );
  const list = games.map(([title, appId, a, b, kind], i) => {
    const asset = (file, fallback) => {
      const url =
        "https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/" +
        appId +
        "/" +
        file;
      fallbacks.set(url, fallback);
      return url;
    };
    return {
      id: "demo:" + i,
      source: "steam",
      platform: null,
      title,
      installed: i < 10,
      cover: asset("library_600x900.jpg", art(title, a, b, kind, 600, 900)),
      wide: asset("header.jpg", art(title, a, b, kind, 920, 430)),
      hero: asset("library_hero.jpg", art(title, a, b, kind, 1920, 620, false)),
      logo: asset("logo.png", logo(title)),
      hold: null,
      askSteam: false,
      lastPlayed: now - i * 86400,
      pinned: i === 2,
      hidden: false,
    };
  });
  const pic = (c) =>
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><rect width="9" height="9" fill="${c}"/><circle cx="4.5" cy="3.5" r="1.8" fill="#fff"/><path d="M1 9q3.5-6 7 0z" fill="#fff"/></svg>`,
    );
  const F = (id, name, c, presence, playing = null) => ({
    id,
    name,
    avatar: pic(c),
    presence,
    playing,
  });
  const view = {
    link: "online",
    name: "Player 1",
    friends: [
      F("1", "Rook", "#c0392b", "online", games[0][0]),
      F("2", "Juniper", "#16a085", "online"),
      F("3", "Saffron", "#8e44ad", "idle"),
      F("4", "Pixel", "#d35400", "busy"),
      F("5", "Wren", "#27ae60", "offline"),
    ],
    voice: null,
    seesCalls: false,
    muted: false,
    deafened: false,
    blocked: [],
    invites: [],
  };
  let settings = {
    experiments: [],
    needsSetup: false,
    profileName: "Player 1",
    discordAge: "ok",
    alertStyle: "console",
    avatarPicture: null,
    sharePlaying: true,
    windowMode: "borderless",
    theme: "rewind",
    background: "dunes",
    colour: "black",
    buttons: "xbox",
    customBackground: null,
    volume: 0,
    music: 6,
    overlay: true,
    holdController: false,
    holdWith: "gameInput",
    shortcuts: true,
    gameAlerts: true,
    soundSet: "rewind",
    services: [
      "spotify",
      "netflix",
      "youtube",
      "disney",
      "prime",
      "hulu",
      "twitch",
      "plex",
    ],
    emulators: [],
    sites: [],
    profilePicture: null,
  };
  const emit = (e, p) =>
    (subs[e] || []).forEach((h) => cbs[h]({ event: e, payload: p, id: 0 }));
  // The website's color buttons put on another color, as Settings would.
  window.vanumColour = (colour) => {
    settings = { ...settings, colour };
    emit("settings", settings);
  };
  const cmds = {
    load: () => ({ games: list, settings }),
    get_settings: () => settings,
    save_settings: (a) => {
      settings = a.settings;
    },
    list_themes: () => [],
    find_themes: () => [],
    discord_view: () => view,
    discord_messages: () => [],
    now_playing: () => null,
    get_downloads: () => [],
    get_battery: () => ({ percent: 80, exact: true, low: false }),
    get_volume: () => ({ pc: 60, game: 80 }),
    get_startup: () => false,
    get_outputs: () => [],
    get_game_bar_button: () => true,
    signed_in: () => false,
    launch_game: () => list,
    overlay_contents: () => ({ games: list, settings, playing: null }),
  };
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
  window.__TAURI_INTERNALS__ = {
    metadata: {
      currentWindow: { label: "main" },
      currentWebview: { label: "main", windowLabel: "main" },
    },
    convertFileSrc: (x) => x,
    transformCallback: (f) => {
      cbs[++n] = f;
      return n;
    },
    invoke: async (c, a) => {
      if (c === "plugin:event|listen") {
        (subs[a.event] ??= []).push(a.handler);
        return ++n;
      }
      return cmds[c] ? cmds[c](a || {}) : null;
    },
  };
})();

// A look, not a working launcher: the mouse and arrow keys move around, but nothing opens.
(() => {
  const allowedKeys = new Set([
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
  ]);
  const urls = {};
  const realFetch = window.fetch.bind(window);
  window.fetch = (u, ...r) => {
    const s = String(u);
    const m = s.match(/([a-z-]+)-[\w-]+\.mp3/);
    if (m) urls[m[1]] = s;
    return realFetch(u, ...r);
  };
  // Sounds stay off until the page turns them on (website button), because the launcher's
  // volume starts at nothing here. The first gain the app makes is its master volume.
  const Real = window.AudioContext;
  let ctx, master;
  window.AudioContext = class extends Real {
    constructor(o) {
      super(o);
      ctx = this;
      const make = this.createGain.bind(this);
      this.createGain = () => {
        const g = make();
        master ??= g;
        return g;
      };
    }
  };
  let on = false;
  const buffers = {};
  window.vanumSoundState = () => ({
    state: ctx?.state,
    volume: master?.gain.value,
  });
  window.vanumSound = async (want) => {
    on = want;
    if (!ctx) return;
    if (want) await ctx.resume();
    if (master) master.gain.value = want ? 0.36 : 0;
  };
  const playFile = async (name) => {
    if (!on || !ctx || !urls[name]) return;
    buffers[name] ??= realFetch(urls[name])
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b));
    const s = new AudioBufferSourceNode(ctx, { buffer: await buffers[name] });
    s.connect(master || ctx.destination);
    s.start();
  };
  // Clicking a game further along the row steps there one arrow press at a time, like a
  // controller does, so it slides and ticks the same way.
  let sliding = 0;
  const slideTo = (item) => {
    const row = [
      ...item.parentElement.querySelectorAll(":scope>button.item"),
    ].sort(
      (a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left,
    );
    const here = row.findIndex((b) => b.classList.contains("here")),
      to = row.indexOf(item);
    if (here < 0) {
      item.focus();
      return;
    }
    const key = to > here ? "ArrowRight" : "ArrowLeft",
      run = ++sliding;
    for (let i = 0; i < Math.abs(to - here); i++)
      setTimeout(() => {
        if (run !== sliding) return;
        for (const t of ["keydown", "keyup"])
          dispatchEvent(
            new KeyboardEvent(t, { key, code: key, bubbles: true }),
          );
      }, i * 110);
  };
  const block = (e) => {
    if (e.type === "pointerdown") {
      engaged = true;
      window.focus();
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  for (const t of [
    "pointerdown",
    "mousedown",
    "mouseup",
    "pointerup",
    "dblclick",
    "auxclick",
    "contextmenu",
  ])
    addEventListener(t, block, true);
  addEventListener(
    "click",
    (e) => {
      // The logo opens and closes the guide, and clicking beside the guide closes it.
      if (e.button === 0 && e.target.closest?.(".mark, .shade")) return;
      block(e);
      if (e.button !== 0) return;
      // Rows that slide only move to a game when it's clicked. Do that much, without starting it.
      const item = e.target.closest?.("button.item");
      if (item && item !== document.activeElement) {
        slideTo(item);
        return;
      }
      if (e.target.closest?.("button,[data-nav]")) playFile("select");
    },
    true,
  );
  for (const t of ["keydown", "keyup"])
    addEventListener(
      t,
      (e) => {
        if (e.key === "Tab" || e.key === "Escape") {
          if (parent === window) return;
          block(e);
          if (t === "keydown")
            parent.document
              .querySelector(
                e.key === "Tab" && e.shiftKey ? "#preview .skip" : "#sound",
              )
              ?.focus();
        } else if (!allowedKeys.has(e.key)) e.stopImmediatePropagation();
      },
      true,
    );
  navigator.getGamepads = () => [];
  // Keep wheel scrolling and browser zoom available.
  addEventListener("wheel", (e) => e.stopImmediatePropagation(), {
    capture: true,
    passive: true,
  });
  // Don't pull the website's page down to the preview when the app moves its highlight.
  let engaged = parent === window;
  addEventListener("focus", () => {
    engaged = true;
  });
  addEventListener("blur", () => {
    engaged = false;
  });
  const focus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (o) {
    if (engaged) return focus.call(this, { ...o, preventScroll: true });
  };
})();
