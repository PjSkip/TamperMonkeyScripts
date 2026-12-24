// ==UserScript==
// @name         LoadBase Stop Maps Pins + Globe View
// @namespace    ShipSierra-Scripts
// @version      2026.52.4.0
// @description  Maps pins, local arrival time, miles, idle time, Alvys load# links, Globe View, Rain Viewer radar, Cloud View, vehicle speed, US timezone lines.
// @author       Ivan Karpenko
// @match        https://app.loadbase.com/*
// @grant        none
// @run-at       document-end
// @homepageURL  https://github.com/PjSkip/TamperMonkeyScripts
// @updateURL    https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/LoadBase_Stop_Maps_Pins_GlobeView.user.js
// @downloadURL  https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/LoadBase_Stop_Maps_Pins_GlobeView.user.js
// ==/UserScript==

// How it fits together:
//   sync()     Repaints everything from what is already known. Never waits on the network.
//   refresh()  Fetches the open load, then asks for a sync.
//   tick       One 5 second timer drives both. Nothing runs while the tab is hidden.
// "@grant none" runs this in the page itself, so google.maps is used directly.

(function () {
  "use strict";
  if (window.__lbBuild) return;
  window.__lbBuild = "2026.52.4.0";

  const TICK_MS = 5_000;
  const SYNC_GAP_MS = 120;
  const LOAD_NUM_RE = /\b100\d{4,}\b/;
  const MARKER = "gmp-advanced-marker";
  const MENU = ".context-menu";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const rad = (deg) => (deg * Math.PI) / 180;

  function make(tag, props = {}, ...kids) {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...kids);
    return el;
  }

  // Text of each text node, so "TX" + "Departed" never run together as "TXDeparted".
  function textOf(el) {
    const out = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) out.push(walk.currentNode.nodeValue);
    return clean(out.join(" "));
  }

  // An adopted sheet adds no element to the page, so the site's own rendering never sees it.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(`
    [data-ss-city] { display:flex; align-items:center; gap:6px; width:100%; }
    .ss-maps-pin { margin-left:auto; flex-shrink:0; display:inline-flex; padding:4px; margin-block:-4px; border-radius:8px;
      position:relative; z-index:50; transition:background .15s, transform .15s; }
    .ss-maps-pin:hover { background:rgba(59,130,246,.14); transform:scale(1.12); }
    .ss-maps-pin svg { width:18px; height:18px; display:block; pointer-events:none; }
    .ss-miles-to-delivery { margin:6px 0 4px; padding:8px 10px; border-radius:10px; color:#334155;
      font-size:13px; line-height:1.35; border:1px solid rgba(100,140,190,.35);
      background:rgba(239,246,255,.9); }
    .ss-miles-to-delivery p { margin:0; }
    .ss-miles-to-delivery p.ss-main { font-size:15px; font-weight:600; color:#0f172a; }
    .ss-miles-to-delivery p.ss-fresh { color:#15803d; font-weight:600; }
    .ss-miles-to-delivery p.ss-stale { color:#76828f; }
    .ss-miles-to-delivery p.ss-small { font-size:11px; color:#76828f; }
    .ss-miles-to-delivery p[title] { cursor:help; }
    .ss-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:2px;
      font-size:9px; font-weight:700; letter-spacing:.05em; color:#6b8aad; white-space:nowrap; }
    .ss-head button { padding:2px 8px; border:0; border-radius:99px; cursor:pointer; font-size:11px; font-weight:600;
      letter-spacing:0; color:#2563eb; background:rgba(59,130,246,.14); transition:background .15s; }
    .ss-head button:hover { background:rgba(59,130,246,.26); }
    [data-ss-load] { cursor:pointer; }
    ::highlight(ss-load) { color:#5B9BD5; text-decoration:underline; }
    .ss-row { display:flex; gap:8px; align-items:center; justify-content:center; white-space:nowrap; }
    /* LoadBase animates this menu to a height measured without our rows, which cuts them off. */
    .context-menu:has(.ss-row) { width:auto !important; height:auto !important; }
    .ss-row button { width:35px; height:22px; padding:0; border:0; flex-shrink:0; border-radius:11px; cursor:pointer;
      background:#d1d5db; transition:background .15s; }
    .ss-row button::after { content:""; display:block; width:18px; height:18px; margin:2px; border-radius:50%;
      background:#fff; box-shadow:0 1px 3px rgba(0,0,0,.3); transition:transform .15s; }
    .ss-row button[aria-checked=true] { background:#3b82f6; }
    .ss-row button[aria-checked=true]::after { transform:translateX(13px); }
    #ss-weather { display:flex; }
    #ss-weather button { width:32px; height:32px; padding:0; border:0; border-radius:99px; cursor:pointer; background:none;
      display:grid; place-items:center; color:#626d7a; transition:background .2s, color .2s; }
    #ss-weather button:hover { color:#3f4955; }
    #ss-weather svg { width:22px; height:22px; pointer-events:none; }
    #ss-weather path + path { stroke:currentColor; transition:stroke .2s; }
    #ss-weather button[aria-pressed=true] { color:#fff; background:linear-gradient(#8796ab,#62728a); }
    #ss-weather button[aria-pressed=true] path + path { stroke:#6fd3ff; }
    #ss-credit { position:absolute; left:8px; bottom:28px; z-index:6; padding:2px 6px; border-radius:4px;
      font:11px/1.2 Helvetica,Arial,sans-serif; color:#fff; background:rgba(15,23,42,.55); pointer-events:none; }
    .ss-square { position:relative; width:256px; height:256px; pointer-events:none; }
    .ss-square > canvas { position:absolute; left:0; top:0; max-width:none; }
    [data-ss-raise] { z-index:9 !important; }
    #ss-globe-overlay, #ss-globe-overlay > * { position:absolute; inset:0; }
    #ss-globe-overlay { z-index:3; }
    #ss-globe-overlay[data-loading] { pointer-events:none; }
    .ss-globe-map { width:100%; height:100%; display:block; }
    .ss-globe-catcher { z-index:6; touch-action:none; cursor:grab; }
    .ss-globe-catcher:active { cursor:grabbing; }
    .ss-globe-popups { z-index:8; pointer-events:none; overflow:hidden; }
    .ss-globe-card { position:absolute; transform:translate(-50%,calc(-100% - 12px)); min-width:180px; max-width:280px;
      padding:12px 14px; border:1px solid rgba(0,0,0,.12); border-radius:12px; pointer-events:auto;
      background:var(--background,#fff); color:var(--foreground,#111); box-shadow:0 8px 24px rgba(0,0,0,.18);
      font:13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; }
    .ss-globe-card > button { position:absolute; top:6px; right:8px; border:0; background:none; color:inherit;
      font-size:18px; line-height:1; cursor:pointer; }
  `);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];

  // ---------------------------------------------------------------- Helpers

  function parseLL(lat, lng) {
    if (lat == null || lng == null || lat === "" || lng === "") return null;
    const ll = { lat: Number(lat), lng: Number(lng) };
    return Math.abs(ll.lat) <= 90 && Math.abs(ll.lng) <= 180 ? ll : null;
  }
  const fmtLL = (ll) => ll.lat.toFixed(6) + "," + ll.lng.toFixed(6);
  const markerLL = (mk) => parseLL(...(mk.getAttribute("position") || "").split(","));
  const isDriver = (mk) => !!$(".location-marker", mk);

  function milesBetween(a, b) {
    const h =
      Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
    return 2 * 3958.8 * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  async function getJson(url, options = {}) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000), ...options });
      return r.ok ? await r.json() : null;
    } catch (e) {
      return null;
    }
  }

  // The page's google.maps.Map, reached through any marker on it. LoadBase can rebuild
  // the map while you move around, so a map that has left the page is dropped.
  let mapRef = null;
  function getMap() {
    if (mapRef && mapRef.getDiv().isConnected) return mapRef;
    mapRef = $$(MARKER).map((mk) => mk.map).find((m) => m && m.getDiv) || null;
    if (mapRef) {
      mapRef.addListener("maptypeid_changed", queueSync);
      mapRef.addListener("zoom_changed", () => {
        zoomedAt = Date.now();
        queueSync();
      });
      mapRef.addListener("idle", () => [rain, clouds].forEach((layer) => layer.planNearby()));
    }
    return mapRef;
  }

  // ---------------------------------------------------------------- Load data

  let load = null;
  const lastSpeeds = new Map(); // by load id, so coming back to a load shows its last speed

  const newLoad = (id) => ({
    id, item: null, reached: new Set(), target: null, askedAt: 0, busy: false, list: null, listAt: 0, fixes: [], seenAt: 0, quickTries: 0, quickTimer: 0, measured: false, speed: lastSpeeds.get(id) || null,
    still: null, driveFrom: 0, droveAt: 0,
    route: null, routing: false,
  });

  const isTrackingPage = () => /^\/tracking(\/|$)/.test(location.pathname);

  function trackingId() {
    const m = location.pathname.match(/^\/tracking\/([^/]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  }

  async function findInLists(id) {
    for (const filter of [
      "filters[accepted][status]=1",
      "filters[pending][status]=1",
      "filters[completed][status]=1&filters[completed][after]=1%2F1%2F2020",
    ]) {
      const page = await getJson("/api/tracking?" + filter + "&user_id=");
      const hit = ((page && page.data) || []).find((it) => it && it.id === id);
      if (hit) return hit;
    }
    return null;
  }

  async function refresh() {
    const me = load;
    if (!me || me.busy) return;
    me.busy = true;
    me.askedAt = Date.now();
    try {
      const reply = await getJson("/api/tracking/" + encodeURIComponent(me.id));
      let item = reply && reply.data && !Array.isArray(reply.data) ? reply.data : reply;
      const hasStops = item && (item.stops || []).some((s) => s && s.address);
      if (!hasStops) {
        // Slower lookup, used only when the load's own record has no stop addresses.
        if (Date.now() - me.listAt > 120_000) {
          me.list = (await findInLists(me.id)) || me.list;
          me.listAt = Date.now();
        }
        if (me.list) item = { ...me.list, ...item, stops: me.list.stops };
      }
      if (!item) return;
      me.item = item;
      recordFix(me);
    } finally {
      me.busy = false;
      queueSync();
      // Check every second until the speed is solid, at most 15 times per load,
      // then leave it to the tick. One timer, so checks never overlap.
      clearTimeout(me.quickTimer);
      if (me === load && me.item && isLive() && !me.measured && !document.hidden && me.quickTries++ < 15) {
        me.quickTimer = setTimeout(() => me === load && !document.hidden && refresh(), 1000);
      }
    }
  }

  const isLive = () => !!load.item && Date.now() - Date.parse(load.item.last_updated || "") < 10 * 60_000;

  function driverLL() {
    const addr = load.item && load.item.trackee_address;
    if (addr) {
      const p = addr.lat_lng || addr.latlng || addr;
      const ll = parseLL(p.latitude ?? p.lat, p.longitude ?? p.lng);
      if (ll) return ll;
    }
    const mk = $$(MARKER).find(isDriver);
    return mk ? markerLL(mk) : null;
  }

  const STILL_MILES = 0.1; // parked GPS wanders, but not this far
  const YARD_MILES = 0.25; // moving around a yard is still the same stop

  // LoadBase sends no speed for real drivers, so it is measured between GPS positions.
  // Only a changed position counts as a new fix. "seenAt" is the latest report of any kind.
  function recordFix(me) {
    const addr = me.item.trackee_address;
    const p = addr && (addr.lat_lng || addr.latlng);
    const ll = p && parseLL(p.latitude ?? p.lat, p.longitude ?? p.lng);
    const t = Date.parse(me.item.last_updated || "");
    if (!ll || !t || t <= me.seenAt) return;
    me.seenAt = t;
    if (!me.still || milesBetween(me.still, ll) > STILL_MILES) me.still = { ...ll, t };
    const last = me.fixes.at(-1);
    if (!last || milesBetween(last, ll) > 0.003) me.fixes = [...me.fixes, { ...ll, t }].slice(-20);
    const demo = Number(me.item.demo?.speed_mph ?? NaN); // only LoadBase's demo loads have it
    const [mph, sure] = demo >= 0 && demo <= 90 ? [demo, true] : measureMph(me);
    me.measured = sure;
    if (mph == null) return; // keep showing the last number
    me.driveFrom = mph >= 15 ? me.driveFrom || t : 0;
    if (isDriving(me)) me.droveAt = t;
    me.speed = { mph: mph < 4 ? 0 : Math.round(mph / 5) * 5, at: Date.now() };
    lastSpeeds.set(me.id, me.speed);
  }

  // Returns [mph, sure]. Most phones report every second, so 5 seconds already give a fair
  // first number and 8 make it solid. Phones that report rarely need the longer stretch.
  function measureMph(me) {
    const newest = me.fixes.at(-1);
    if (me.seenAt - newest.t >= 10_000) return [0, true]; // still reporting, not moving
    const age = (f) => newest.t - f.t;
    const recent = me.fixes.filter((f) => age(f) <= 15_000);
    const steady = age(recent[0]) >= 8_000 || (age(recent[0]) >= 4_900 && recent.length >= 4);
    const from = steady ? recent[0] : me.fixes.findLast((f) => age(f) >= 8_000 && age(f) <= 120_000);
    if (!from) return [null, false];
    const mph = milesBetween(from, newest) / (age(from) / 3_600_000);
    return mph <= 90 ? [mph, age(from) >= 8_000] : [null, false];
  }

  // Steady speed for 20 seconds. A single GPS jump does not count as driving off.
  const isDriving = (me) => !!me.driveFrom && me.seenAt - me.driveFrom >= 20_000;

  // When the truck stopped moving, or null while it is driving. LoadBase logs every place it
  // sat ("idles", in UTC), which survives a page refresh. It splits one visit when the truck
  // crosses the yard, so neighbors are joined. The first minutes come from our own readings.
  function idleSince() {
    const { item, still, seenAt, droveAt } = load;
    if (!still || isDriving(load)) return null;
    let since = still.t;
    let until = seenAt;
    const utc = (text) => Date.parse(String(text).replace(" ", "T").replace(/Z?$/, "Z"));
    const sat = (item.idles || [])
      .map((i) => ({ ll: parseLL(i.latitude, i.longitude), from: utc(i.start_date), to: utc(i.end_date) }))
      .filter((i) => i.ll && i.from && i.to > droveAt)
      .sort((a, b) => b.to - a.to);
    for (const { ll, from, to } of sat) {
      if (milesBetween(still, ll) > YARD_MILES || until - to > 10 * 60_000) break;
      since = Math.min(since, from);
      until = from;
    }
    return seenAt - since >= 2 * 60_000 ? since : null;
  }

  function shortTime(ms) {
    const mins = Math.max(1, Math.round(ms / 60_000));
    const [d, h, m] = [Math.floor(mins / 1440), Math.floor(mins / 60) % 24, mins % 60];
    return [d && d + (d === 1 ? " day" : " days"), h && h + " hr", !d && m && m + " min"].filter(Boolean).join(" ");
  }

  function speedLine() {
    const truck = "\u{1F69A} ";
    const since = idleSince();
    if (since) {
      const quiet = Date.now() - load.seenAt > 2 * 60_000;
      return { text: truck + "Idle " + shortTime(load.seenAt - since), look: quiet ? "ss-stale" : "" };
    }
    if (!load.speed) return { text: truck + "Vehicle Speed: Calibrating" };
    const fresh = Date.now() - load.speed.at <= 30_000;
    return { text: truck + "Vehicle Speed: " + load.speed.mph + " mph", look: fresh ? "ss-fresh" : "ss-stale" };
  }

  // ---------------------------------------------------------------- Local arrival time

  // LoadBase does not say which time zone a stop is in, so each stop's zone is looked up once.
  const stopZones = new Map(); // "lat,lng" -> { zone, at }. No zone means the lookup failed.

  function zoneOf(ll) {
    const key = ll.lat.toFixed(2) + "," + ll.lng.toFixed(2);
    const known = stopZones.get(key);
    if (!known || (known.zone === null && Date.now() - known.at > 5 * 60_000)) {
      stopZones.set(key, { zone: known ? null : undefined, at: Date.now() });
      const [lat, lng] = key.split(",");
      getJson(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&timezone=auto`, {
        signal: AbortSignal.timeout(5000), referrerPolicy: "no-referrer",
      }).then((reply) => {
        stopZones.set(key, { zone: (reply && reply.timezone) || null, at: Date.now() });
        queueSync();
      });
    }
    return stopZones.get(key).zone; // undefined while the first lookup is running
  }

  // Without a zone this falls back to the time on this computer, labeled as such.
  function clock(ms, timeZone) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timeZone || undefined, month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short",
    }).formatToParts(ms);
    const get = (type) => parts.find((p) => p.type === type).value;
    return { date: get("month") + "/" + get("day"), time: `${get("hour")}:${get("minute")} ${get("dayPeriod")} ${get("timeZoneName")}` };
  }

  // Asks for a new route when the stop changes, or the truck has moved a mile.
  // Never more than once a minute for the same stop, including after a failure.
  async function updateRoute(from, dest) {
    const me = load;
    const old = me.route;
    if (me.routing) return;
    if (old && old.dest === fmtLL(dest)) {
      const wait = Date.now() - old.at < 60_000;
      if (wait || (old.miles != null && milesBetween(old.from, from) < 1)) return;
    }
    me.routing = true;
    const reply = await getJson(
      `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${dest.lng},${dest.lat}?overview=false`
    );
    const best = reply && reply.routes && reply.routes[0];
    const kept = old && old.dest === fmtLL(dest) ? old : {};
    me.route = {
      dest: fmtLL(dest),
      from: best || !kept.from ? from : kept.from,
      at: Date.now(),
      miles: best ? Math.ceil(best.distance / 1609.344) : kept.miles,
      seconds: best ? best.duration : kept.seconds,
    };
    me.routing = false;
    queueSync();
  }

  // ---------------------------------------------------------------- Stops panel

  // Google Maps icon, built in so it never waits on a download.
  const PIN_SVG = '<svg viewBox="0 0 92.3 132.3" aria-hidden="true">' +
    '<path fill="#1a73e8" d="M60.2 2.2C55.8.8 51 0 46.1 0 32 0 19.3 6.4 10.8 16.5l21.8 18.3L60.2 2.2z"/>' +
    '<path fill="#ea4335" d="M10.8 16.5C4.1 24.5 0 34.9 0 46.1c0 8.7 1.7 15.7 4.6 22l28-33.3-21.8-18.3z"/>' +
    '<path fill="#4285f4" d="M46.2 28.5c9.8 0 17.7 7.9 17.7 17.7 0 4.3-1.6 8.3-4.2 11.4 0 0 13.9-16.6 27.5-32.7-5.6-10.8-15.3-19-27-22.7L32.6 34.8c3.3-3.8 8.1-6.3 13.6-6.3"/>' +
    '<path fill="#fbbc04" d="M46.2 63.8c-9.8 0-17.7-7.9-17.7-17.7 0-4.3 1.5-8.3 4.1-11.3l-28 33.3c4.8 10.6 12.8 19.2 21 29.9l34.1-40.5c-3.3 3.9-8.1 6.3-13.5 6.3"/>' +
    '<path fill="#34a853" d="M59.1 109.2c15.4-24.1 33.3-35 33.3-63 0-7.7-1.9-14.9-5.2-21.3L25.6 98c2.6 3.4 5.3 7.3 7.9 11.3 9.4 14.5 6.8 23.1 12.8 23.1s3.4-8.7 12.8-23.2"/>' +
    '</svg>';

  function stopRows() {
    const head = $$("h3").find((h) => clean(h.textContent) === "Stops");
    const section = head && (head.closest("div.flex.flex-col.gap-2.px-3") || head.parentElement);
    return section ? $$("div.flex.gap-3.px-3.py-4.items-start", section) : [];
  }

  // LoadBase says "Arrived" at the edge of its geofence, which can be miles out. While the
  // truck is live, a stop counts as reached only once the truck has been within half a mile.
  const REACHED_MILES = 0.5;

  function stopIsDone(stop, row, truck) {
    const names = ((stop && stop.statuses) || []).map((s) => (s && s.name) || "").join(" ") + " " + textOf(row);
    if (/\bdeparted\b/i.test(names)) return true;
    if (!/\barrived\b/i.test(names)) return false;
    const at = stop && stop.address && parseLL(stop.address.latitude, stop.address.longitude);
    if (!at || !truck || !isLive()) return true;
    if (milesBetween(truck, at) <= REACHED_MILES) load.reached.add(fmtLL(at));
    return load.reached.has(fmtLL(at));
  }

  function addressText(addr, row, city) {
    if (!addr) return [clean($("p.pb-1", row)?.textContent), city].filter(Boolean).join(", ");
    const built = [addr.street, addr.city, addr.state, addr.zip, "USA"].filter(Boolean).join(", ");
    const full = addr.formatted_address || built;
    return addr.zip && !full.includes(String(addr.zip)) ? built : full;
  }

  function paintPin(row, addr, origin) {
    const cityEl = $("p.font-medium", row) || $("p.font-semibold", row) || $("p.truncate", row);
    if (!cityEl) return;
    const ll = addr && parseLL(addr.latitude, addr.longitude);
    const dest = ll ? fmtLL(ll) : addressText(addr, row, clean(cityEl.textContent));
    if (!dest) return;

    const cityRow = cityEl.closest("div.flex") || cityEl.parentElement;
    let pin = $(".ss-maps-pin", row);
    if (!pin) {
      pin = make("a", { className: "ss-maps-pin", target: "_blank", rel: "noopener noreferrer", innerHTML: PIN_SVG });
      pin.title = "Driving directions in Google Maps";
      pin.addEventListener("click", (e) => e.stopPropagation());
    }
    if (pin.parentElement !== cityRow) {
      cityRow.dataset.ssCity = "";
      cityRow.append(pin);
    }
    const query = new URLSearchParams({ api: "1", travelmode: "driving", destination: dest });
    if (origin) query.set("origin", fmtLL(origin));
    const href = "https://www.google.com/maps/dir/?" + query;
    if (pin.href !== href) pin.href = href;
  }

  const TRUCK_MPH = 50; // a realistic average, with fuel and short stops

  const milesText = (route) => `${route.miles.toLocaleString()} mile${route.miles === 1 ? "" : "s"}`;

  function etaLines(route, zone) {
    if (!route || (route.miles != null && zone === undefined)) return [{ text: "Calculating distance...", look: "ss-main" }];
    if (route.miles == null) return [{ text: "Distance unavailable", look: "ss-main" }];
    const now = Date.now();
    const there = clock(now + route.seconds * 1000, zone);
    const here = clock(now + route.seconds * 1000);
    const lines = [{ text: `Arrives ${there.date}, ${there.time}`, look: "ss-main" }];
    if (here.time !== there.time) {
      lines.push({ text: (here.date === there.date ? "" : here.date + ", ") + here.time + " your time", look: "ss-small" });
    }
    lines.push({ text: `${milesText(route)} left \u00B7 ${shortTime(route.seconds * 1000)} nonstop` });
    const slow = (route.miles / TRUCK_MPH) * 3600;
    if (slow > route.seconds) {
      const truck = clock(now + slow * 1000, zone);
      lines.push({ text: `Truck ETA: ${truck.date}, ${truck.time}`, look: "ss-stale", hint: `Based on a ${TRUCK_MPH} mph average` });
    }
    return lines;
  }

  const place = (addr) => [addr.city, addr.state].filter(Boolean).join(", ");

  // Miles and ETA to the next stop, or where the truck is once every stop is done.
  function progressLines() {
    const { stop, finished, away, zone } = load.target;
    if (!finished) return etaLines(load.route, zone);
    const name = place(stop) || "the last stop";
    const text = away <= REACHED_MILES ? "At " + name : `About ${away.toFixed(away < 10 ? 1 : 0)} miles from ${name}`;
    return [{ text, look: "ss-main" }];
  }

  // LoadBase spells the truck's state out ("Texas") but abbreviates it for stops.
  const STATES = Object.fromEntries((
    "Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,Delaware DE,District of Columbia DC,Florida FL,Georgia GA,Hawaii HI,Idaho ID,Illinois IL,Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,Maryland MD,Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,Nevada NV,New Hampshire NH,New Jersey NJ,New Mexico NM,New York NY,North Carolina NC,North Dakota ND,Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA,Rhode Island RI,South Carolina SC,South Dakota SD,Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA,West Virginia WV,Wisconsin WI,Wyoming WY"
  ).split(",").map((s) => [s.slice(0, -3), s.slice(-2)]));

  const isDropOff = (stop) => /drop|deliver/i.test(stop.name || "") || Number(stop.stop_type_id) === 2;

  // "Irving, TX (2 pickups) and Grapevine, TX to Manor, TX"
  function laneText(stops) {
    const side = (list, word) => {
      const counts = new Map();
      list.forEach((s) => place(s.address) && counts.set(place(s.address), (counts.get(place(s.address)) || 0) + 1));
      const names = [...counts].map(([name, n]) => (n > 1 ? `${name} (${n} ${word})` : name));
      return names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.at(-1) : names[0];
    };
    const known = stops.filter((s) => s && s.address);
    const from = side(known.filter((s) => !isDropOff(s)), "pickups");
    const to = side(known.filter(isDropOff), "deliveries");
    return from && to ? `${from} to ${to}` : "";
  }

  // The update for a customer, as [label, words, link]. Leaves out our own load number and
  // the truck's speed, which is only an estimate.
  function updateLines() {
    const at = (load.item && load.item.trackee_address) || {};
    const here = [at.street, at.city, STATES[at.state] || at.state].filter(Boolean).join(", ");
    const truck = driverLL();
    const { stop, finished, zone, parkedAt } = load.target;
    const route = !finished && load.route && load.route.miles != null ? load.route : null;
    const status = parkedAt && `At ${isDropOff(parkedAt) ? "delivery" : "pickup"} in ${place(parkedAt.address)}`;
    const eta = route && clock(Date.now() + route.seconds * 1000, zone);
    return [
      ["Lane", laneText(load.item.stops || [])],
      ["Status", status && status + (route ? " (ETA assumes departure now)" : "")],
      ["Current location", here, truck && "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(fmtLL(truck))],
      ["Remaining", route && milesText(route)],
      ["ETA to " + place(stop), eta && `${eta.date} at ${eta.time}`],
    ].filter(([, words]) => words);
  }

  // Copies two versions at once: email gets links, a text message gets plain words.
  // The page behind "View shipment" is the one LoadBase's Share Location button copies.
  async function copyUpdate() {
    const title = "Shipment Update";
    const tracking = "https://loadbase.com/tracking/" + encodeURIComponent(load.id);
    const lines = updateLines();
    const plain = [title, "", ...lines.map(([label, words]) => `${label}: ${words}`), "", "Live tracking: " + tracking].join("\n");
    const safe = (text) => make("i", { textContent: text }).innerHTML;
    // The last character keeps phones from turning the arrow into an emoji.
    const link = (words, url) => `<a href="${safe(url)}" style="color:#3a6ea5">${safe(words)} \u2197\uFE0E</a>`;
    const row = (html) => `<div>${html}</div>`;
    const html = [
      row(`<b>${title}</b>`), row("<br>"),
      ...lines.map(([label, words, url]) => row(`${safe(label)}: ${url ? link(words, url) : safe(words)}`)),
      row("<br>"), row("Live tracking: " + link("View shipment", tracking)),
    ].join("");
    try {
      const as = (type, text) => ({ [type]: new Blob([text], { type }) });
      await navigator.clipboard.write([new ClipboardItem({ ...as("text/plain", plain), ...as("text/html", html) })]);
    } catch (e) {
      await navigator.clipboard.writeText(plain);
    }
  }

  function copyButton() {
    const button = make("button", { type: "button", textContent: "Copy update" });
    button.addEventListener("click", async (e) => {
      e.stopPropagation();
      const done = await copyUpdate().then(() => true, () => false);
      button.textContent = done ? "Copied \u2713" : "Copy failed";
      setTimeout(() => (button.textContent = "Copy update"), 1500);
    });
    return button;
  }

  function paintEtaBox(row) {
    const col = $("div.flex.flex-col.flex-1", row);
    if (!col) return;
    const lines = progressLines();
    // The slower truck estimate goes last, below the live readings.
    lines.splice(lines.at(-1).hint ? -1 : lines.length, 0, speedLine());
    const key = JSON.stringify(lines);

    let box = $(".ss-miles-to-delivery", row);
    if (!box) {
      box = make("div", { className: "ss-miles-to-delivery" },
        make("div", { className: "ss-head" }, "IVAN'S SCRIPT", copyButton()), make("div"));
    }
    if (box.dataset.ssText !== key) {
      box.dataset.ssText = key;
      box.lastChild.replaceChildren(...lines.map(({ text, look = "", hint = "" }) => {
        const p = make("p", { className: look, textContent: text });
        if (hint) p.title = hint;
        return p;
      }));
      box.firstChild.lastChild.hidden = !load.target.finished && load.route?.miles == null; // nothing to copy yet
    }
    // Sits right below LoadBase's own ETA when there is one, otherwise last.
    const native = [...col.children].find(
      (el) => el !== box && /\bETA\b|\bmi away\b/i.test(textOf(el)) && /\b(hrs?|mins?|mi away)\b/i.test(textOf(el))
    );
    if (native ? native.nextSibling !== box : col.lastElementChild !== box) {
      if (native) native.after(box);
      else col.append(box);
    }
  }

  function syncStops() {
    const rows = stopRows();
    if (!rows.length) return;
    const stops = (load.item && load.item.stops) || [];
    const origin = driverLL();
    rows.forEach((row, i) => paintPin(row, stops[i] && stops[i].address, origin));

    const next = rows.findIndex((row, i) => !stopIsDone(stops[i], row, origin));
    const finished = next < 0;
    const at = finished ? rows.length - 1 : next;
    const stop = stops[at] && stops[at].address;
    const dest = stop && parseLL(stop.latitude, stop.longitude);
    // After the last stop the box stays while the truck is live, for its place and speed.
    const active = origin && dest && (!finished || isLive()) ? rows[at] : null;
    rows.forEach((row) => row !== active && $(".ss-miles-to-delivery", row)?.remove());
    if (!active) return;
    // The stop the truck is standing at: arrived, not departed, and still close by.
    const parkedAt = stops.find((s, i) => {
      const ll = s && s.address && rows[i] && parseLL(s.address.latitude, s.address.longitude);
      const names = ll && (s.statuses || []).map((x) => x.name).join(" ") + " " + textOf(rows[i]);
      return ll && /\barrived\b/i.test(names) && !/\bdeparted\b/i.test(names) && milesBetween(origin, ll) <= REACHED_MILES;
    });
    load.target = { stop, finished, parkedAt, zone: finished ? null : zoneOf(dest), away: milesBetween(origin, dest) };
    if (load.route && load.route.dest !== fmtLL(dest)) load.route = null;
    if (!finished) updateRoute(origin, dest);
    paintEtaBox(active);
  }

  // The load number is highlighted in place and never rewritten. Swapping the site's own
  // text for a link is what left an old number behind after moving to another load.
  let loadNumRange = null;

  function syncLoadLink() {
    loadNumRange = null;
    const title = $$("h1, h2, h3, h4, [role='heading']").find((h) => LOAD_NUM_RE.test(h.textContent));
    $$("[data-ss-load]").forEach((el) => el !== title && el.removeAttribute("data-ss-load"));
    if (title) {
      const num = title.textContent.match(LOAD_NUM_RE)[0];
      if (title.dataset.ssLoad !== num) title.dataset.ssLoad = num;
      loadNumRange = document.createRange();
      loadNumRange.selectNodeContents(title);
      const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
      while (walk.nextNode()) {
        const at = walk.currentNode.nodeValue.indexOf(num);
        if (at < 0) continue;
        loadNumRange.setStart(walk.currentNode, at);
        loadNumRange.setEnd(walk.currentNode, at + num.length);
        break;
      }
    }
    if (!window.Highlight) return;
    if (loadNumRange) CSS.highlights.set("ss-load", new Highlight(loadNumRange));
    else CSS.highlights.delete("ss-load");
  }

  function onLoadNumberClick(e) {
    const title = e.target.closest && e.target.closest("[data-ss-load]");
    if (!title || !loadNumRange || e.button > 1) return;
    const hit = [...loadNumRange.getClientRects()].some(
      (r) => e.clientX >= r.left - 3 && e.clientX <= r.right + 3 && e.clientY >= r.top - 3 && e.clientY <= r.bottom + 3
    );
    if (!hit) return;
    e.preventDefault();
    e.stopPropagation();
    window.open("https://app.alvys.com/#/loads/" + title.dataset.ssLoad, "_blank", "noopener,noreferrer");
  }

  // ---------------------------------------------------------------- Map menu switches

  const SWITCHES = [
    { id: "ss-globe-row", key: "ssGlobeView", label: "Globe View" },
    { id: "ss-weather-row", key: "ssWeatherView", label: "Rain Viewer" },
    { id: "ss-cloud-row", key: "ssCloudView", label: "Cloud View" },
    { id: "ss-zones-row", key: "ssTimeZones", label: "Time Zones" },
  ];
  const [GLOBE, RAIN, CLOUDS, ZONES] = SWITCHES.map((s) => s.key);
  // Time zone lines are on until switched off. The others are off until switched on.
  const isOn = (key) => (localStorage.getItem(key) ?? String(key === ZONES)) === "true";

  function setOn(key, on) {
    localStorage.setItem(key, String(on));
    sync();
  }

  function syncMenu() {
    if (!isTrackingPage()) return;
    const traffic = $$("p").find((p) => clean(p.textContent) === "Traffic Overlay");
    let above = traffic && traffic.parentElement;
    if (!above) return;
    for (const { id, key, label } of SWITCHES) {
      let row = document.getElementById(id);
      if (!row) {
        const button = make("button", { type: "button" });
        button.setAttribute("role", "switch");
        button.setAttribute("aria-label", label);
        button.addEventListener("click", (e) => {
          e.stopPropagation();
          setOn(key, !isOn(key));
        });
        row = make("div", { id, className: "ss-row" }, make("p", { textContent: label }), button);
      }
      const state = String(isOn(key));
      if (row.lastChild.getAttribute("aria-checked") !== state) row.lastChild.setAttribute("aria-checked", state);
      if (above.nextElementSibling !== row) above.after(row);
      above = row;
    }
  }

  // One tap for rain and clouds together, in its own capsule below LoadBase's zoom buttons.
  // It borrows their classes, so it follows the site's look. Lit while either layer is on.
  const WEATHER_SVG = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<path fill="currentColor" d="M6.9 14.6a3.9 3.9 0 0 1-.5-7.8 5.5 5.5 0 0 1 10.5-.2 4 4 0 0 1 .3 8z"/>' +
    '<path stroke-width="1.6" stroke-linecap="round" d="M8 17.3l-1.2 2.6M11.2 17.3L10 19.9M14.4 17.3l-1.2 2.6M17.6 17.3l-1.2 2.6"/></svg>';

  function syncWeatherButton() {
    let box = document.getElementById("ss-weather");
    const column = isTrackingPage() && $("div.fixed.right-2.top-2 > div.flex.flex-col");
    const zoom = column && $$(":scope > .glass-fill:not(#ss-weather)", column).at(-1);
    // The globe has no weather layers, so there is nothing to switch there.
    if (!zoom || globe.el) {
      if (box) box.remove();
      return;
    }
    if (!box) {
      const button = make("button", { type: "button", innerHTML: WEATHER_SVG });
      button.addEventListener("click", (e) => {
        e.stopPropagation();
        const on = !(isOn(RAIN) || isOn(CLOUDS));
        [RAIN, CLOUDS].forEach((key) => localStorage.setItem(key, String(on)));
        sync();
      });
      box = make("div", { id: "ss-weather", className: zoom.className }, button);
    }
    const on = String(isOn(RAIN) || isOn(CLOUDS));
    const button = box.firstChild;
    if (button.getAttribute("aria-pressed") !== on) {
      button.setAttribute("aria-pressed", on);
      button.setAttribute("aria-label", "Rain and clouds");
      button.title = on === "true" ? "Hide rain and clouds" : "Show rain and clouds";
    }
    if (zoom.nextElementSibling !== box) zoom.after(box);
  }

  // Picking LoadBase's "Standard" map also leaves Globe View.
  function onStandardMapClick(e) {
    if (!isOn(GLOBE)) return;
    const tile = e.target.closest && e.target.closest("div.flex.flex-col.items-center");
    if (tile && $("img", tile) && clean($("p", tile)?.textContent) === "Standard") setOn(GLOBE, false);
  }

  // ---------------------------------------------------------------- Rain and cloud layers

  // Google asks for one square per map tile and moves, scales and fades it with the map.
  // Both weather sources stop at zoom 7, so closer squares show a cropped piece of a zoom 7
  // tile. The piece is drawn at normal size: stretching the whole tile instead makes it
  // millions of pixels wide up close, which chokes the browser.
  const MAX_TILE_ZOOM = 7;
  const SQUARE = 256;
  const KEEP_TILES = 150; // per layer, about 40 MB at most
  const FADE_MS = 220;

  // New tiles wait until the zoom animation is over, so they never make it stutter.
  let zoomedAt = 0;
  async function zoomSettled() {
    for (let left; (left = zoomedAt + 450 - Date.now()) > 0; ) await new Promise((done) => setTimeout(done, left));
  }

  // Full strength for the big picture, then fading so streets and towns show up close.
  const seeThrough = (zoom) => clamp(1 - (zoom - 7) * 0.18, 0.42, 1);

  class WeatherLayer {
    constructor(options) {
      Object.assign(this, options); // key, below, opacity, refreshMs, maxAgeMs, findFrame, tileUrls, prepare
      this.map = null;
      this.frame = null; // { id, time } of the newest picture
      this.checkedAt = 0;
      this.reset();
    }

    reset() {
      this.stop?.abort();
      clearTimeout(this.idleTimer);
      this.stop = new AbortController();
      this.squares = new Map(); // element Google holds -> what it shows
      this.tiles = new Map(); // "z/x/y" -> { frame, image }
      this.loading = new Set();
      this.failed = new Map();
      this.plan = []; // nearby tiles to load quietly
    }

    // Called on every sync. Off means no requests and nothing kept in memory.
    async update(map) {
      if (this.frame && Date.now() - this.frame.time > this.maxAgeMs) {
        this.detach(); // for example after the computer slept: no weather beats old weather
        this.frame = null;
        this.checkedAt = 0;
      }
      if (this.map !== map) {
        this.detach();
        if (map) this.attach(map);
      }
      if (!map || Date.now() - this.checkedAt < this.refreshMs) return;
      this.checkedAt = Date.now();
      let frame = await this.findFrame();
      if (frame && Date.now() - frame.time > this.maxAgeMs) frame = null; // the source itself is behind
      if (!frame) this.checkedAt = Date.now() - this.refreshMs + 60_000; // try again in a minute
      if (!frame || frame.id === this.frame?.id) return;
      // The previous picture stays up until each new tile is ready. Anything older goes.
      for (const [id, tile] of this.tiles) if (tile.frame !== this.frame?.id) this.tiles.delete(id);
      const first = !this.frame;
      this.frame = frame;
      this.failed.clear();
      if (first) this.planNearby();
      this.pump();
      queueSync(); // the credit line shows the time
    }

    attach(map) {
      this.map = map;
      this.type = {
        tileSize: new google.maps.Size(SQUARE, SQUARE),
        maxZoom: 22,
        getTile: (at, zoom) => this.addSquare(at, zoom),
        releaseTile: (el) => this.squares.delete(el),
      };
      map.overlayMapTypes.insertAt(this.below ? 0 : map.overlayMapTypes.getLength(), this.type);
    }

    detach() {
      const list = this.map?.overlayMapTypes;
      const at = list ? list.getArray().indexOf(this.type) : -1;
      if (at >= 0) list.removeAt(at);
      this.map = null;
      this.reset();
    }

    addSquare(at, zoom) {
      const el = make("div", { className: "ss-square" });
      const n = 2 ** zoom;
      if (at.y < 0 || at.y >= n) return el;
      const x = ((at.x % n) + n) % n;
      const z = Math.min(MAX_TILE_ZOOM, zoom);
      const k = 2 ** (zoom - z);
      const square = { el, zoom, x, y: at.y, z, tx: Math.floor(x / k), ty: Math.floor(at.y / k), canvas: null };
      square.id = [z, square.tx, square.ty].join("/");
      this.squares.set(el, square);
      this.paint(square, false);
      queueMicrotask(() => this.pump());
      return el;
    }

    // Shows the exact tile, or until it is here a stand-in: a wider one enlarged, or the
    // four closer ones shrunk. Zooming then sharpens instead of blinking.
    paint(square, fade) {
      const { zoom, x, y, z, tx, ty } = square;
      const pieces = [];
      const add = (pz, px, py) => {
        const tile = this.tiles.get([pz, px, py].join("/"));
        if (tile) pieces.push([tile.image, pz, px, py]);
        return !!tile;
      };
      for (let up = 0; up <= z && !add(z - up, tx >> up, ty >> up); up++);
      if (!pieces.length && z === zoom) for (const i of [0, 1, 2, 3]) add(z + 1, x * 2 + (i & 1), y * 2 + (i >> 1));
      if (!pieces.length) return;
      const old = square.canvas;
      const drawn = pieces.filter(([image]) => image);
      square.el.toggleAttribute("data-clear", !drawn.length);
      square.canvas = null;
      if (!drawn.length) return old?.remove(); // clear sky costs nothing

      const canvas = make("canvas", { width: SQUARE, height: SQUARE });
      const ctx = canvas.getContext("2d");
      ctx.globalAlpha = this.opacity * seeThrough(zoom);
      ctx.imageSmoothingQuality = "high";
      for (const [image, pz, px, py] of drawn) {
        const k = 2 ** (zoom - pz);
        ctx.drawImage(image, (px * k - x) * SQUARE, (py * k - y) * SQUARE, SQUARE * k, SQUARE * k);
      }
      square.canvas = canvas;
      square.el.append(canvas);
      if (!fade) return old?.remove();
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], FADE_MS);
      if (old) old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE_MS, fill: "forwards" }).onfinish = () => old.remove();
    }

    needs(id) {
      return this.tiles.get(id)?.frame !== this.frame.id && !this.loading.has(id) &&
        Date.now() - (this.failed.get(id) || 0) > 60_000;
    }

    // What is on screen loads right away. Nearby tiles follow one at a time, unhurried.
    pump() {
      if (!this.map || !this.frame || document.hidden) return;
      const wanted = new Set([...this.squares.values()].map((s) => s.id).filter((id) => this.needs(id)));
      for (const id of wanted) {
        if (this.loading.size >= 6) return;
        this.fetchTile(id);
      }
      clearTimeout(this.idleTimer);
      if (this.loading.size) return;
      this.plan = this.plan.filter((id) => this.needs(id));
      if (this.plan.length) this.idleTimer = setTimeout(() => !document.hidden && this.map && this.plan.length && this.fetchTile(this.plan.shift()), 350);
    }

    async fetchTile(id) {
      const { stop, frame } = this;
      this.loading.add(id);
      try {
        let reply;
        for (const url of this.tileUrls(frame, ...id.split("/").map(Number))) {
          reply = await fetch(url, { signal: stop.signal, referrerPolicy: "no-referrer" });
          if (reply.ok) break;
        }
        if (!reply.ok) throw new Error(reply.status);
        const photo = await createImageBitmap(await reply.blob());
        await zoomSettled();
        if (stop.signal.aborted) return;
        const image = this.prepare(photo);
        if (stop.signal.aborted || frame !== this.frame) return;
        this.tiles.delete(id);
        this.tiles.set(id, { frame: frame.id, image });
        const shown = [...this.squares.values()].filter((s) => s.id === id);
        shown.forEach((s) => this.paint(s, true));
        this.trim();
      } catch {
        if (!stop.signal.aborted) this.failed.set(id, Date.now());
      } finally {
        if (!stop.signal.aborted) {
          this.loading.delete(id);
          this.pump();
        }
      }
    }

    trim() {
      const shown = new Set([...this.squares.values()].map((s) => s.id));
      for (const id of this.tiles.keys()) {
        if (this.tiles.size <= KEEP_TILES) return;
        if (!shown.has(id)) this.tiles.delete(id);
      }
    }

    // One zoom out for the whole view, then two zooms in around its center.
    planNearby() {
      const center = this.map?.getCenter();
      const zoom = this.map?.getZoom();
      if (!center) return;
      const plan = new Set();
      const z = Math.min(MAX_TILE_ZOOM, zoom);
      for (const s of this.squares.values()) if (s.zoom === zoom && z > 0) plan.add([z - 1, s.tx >> 1, s.ty >> 1].join("/"));
      const sin = Math.sin(rad(center.lat()));
      const cx = (center.lng() + 180) / 360;
      const cy = 0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI);
      for (const [step, reach] of [[1, 2], [2, 1]]) {
        const n = 2 ** (zoom + step);
        if (zoom + step > MAX_TILE_ZOOM) break;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -reach; dx <= reach; dx++) {
            const y = Math.floor(cy * n) + dy;
            if (y >= 0 && y < n) plan.add([zoom + step, (((Math.floor(cx * n) + dx) % n) + n) % n, y].join("/"));
          }
        }
      }
      this.plan = [...plan];
      this.pump();
    }
  }

  // RainViewer radar, a new picture every 10 minutes.
  const rain = new WeatherLayer({
    key: RAIN,
    credit: "Radar: RainViewer",
    opacity: 0.82,
    refreshMs: 5 * 60_000,
    maxAgeMs: 45 * 60_000,
    async findFrame() {
      const maps = await getJson("https://api.rainviewer.com/public/weather-maps.json");
      const last = maps && maps.radar && maps.radar.past && maps.radar.past.at(-1);
      return last ? { id: maps.host + last.path, time: last.time * 1000 } : null;
    },
    tileUrls: (frame, z, x, y) => [`${frame.id}/256/${z}/${x}/${y}/2/1_1.png`],
    prepare: (image) => filterPixels(image, () => {}),
  });

  // NASA GIBS satellite photos, about 50 minutes behind. West of 105W uses GOES-West.
  const cloudUrl = (time, z, x, y) => {
    const side = ((x + 0.5) / 2 ** z) * 360 - 180 < -105 ? "West" : "East";
    return `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GOES-${side}_ABI_GeoColor/default/${time}` +
      `/GoogleMapsCompatible_Level7/${z}/${y}/${x}.jpg`;
  };

  const slotName = (ms) => new Date(ms).toISOString().slice(0, 19) + "Z";

  const clouds = new WeatherLayer({
    key: CLOUDS,
    credit: "Clouds: NOAA / NASA",
    below: true,
    opacity: 1,
    refreshMs: 10 * 60_000,
    maxAgeMs: 150 * 60_000,
    async findFrame() {
      for (let lag = 50; lag <= 110; lag += 10) {
        const slot = Math.floor((Date.now() - lag * 60_000) / 600_000) * 600_000;
        const time = slotName(slot);
        // One tile from each satellite: they are often published minutes apart.
        const probes = await Promise.all([2, 4].map((x) => fetch(cloudUrl(time, 4, x, 6), { cache: "no-store" }).catch(() => null)));
        if (probes.every((p) => p && p.ok)) return { id: time, time: slot };
      }
      return null;
    },
    // Pictures are published piece by piece. A missing piece comes from the one before.
    tileUrls: (frame, ...tile) => [0, 10, 20].map((minutes) => cloudUrl(slotName(frame.time - minutes * 60_000), ...tile)),
    prepare: keepOnlyClouds,
  });

  // Copies a tile, lets "edit" change its pixels, and returns null if nothing is visible.
  function filterPixels(image, edit) {
    const canvas = make("canvas", { width: SQUARE, height: SQUARE });
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, SQUARE, SQUARE);
    image.close();
    const photo = ctx.getImageData(0, 0, SQUARE, SQUARE);
    edit(photo.data);
    let seen = false;
    for (let i = 3; i < photo.data.length && !seen; i += 4) seen = photo.data[i] > 8;
    if (!seen) return null;
    ctx.putImageData(photo, 0, 0);
    return canvas;
  }

  // The photo is opaque. Clouds are bright and white, or bluish at night. Warm colors are
  // desert by day and city lights by night, so those turn transparent with the rest.
  function keepOnlyClouds(image) {
    return filterPixels(image, (px) => {
      for (let i = 0; i < px.length; i += 4) {
        const r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
        const max = Math.max(r, g, b);
        const saturation = max < 0.02 ? 0 : (max - Math.min(r, g, b)) / max;
        const bright = clamp((0.2126 * r + 0.7152 * g + 0.0722 * b - 0.62) / 0.26, 0, 1);
        const allowed = b >= r ? 0.32 : 0.14;
        const warm = clamp((r - b - 0.05) / 0.08, 0, 1);
        px[i + 3] = 235 * bright * bright * (3 - 2 * bright) * clamp(1 - (saturation - allowed) / 0.34, 0, 1) * (1 - warm);
      }
    });
  }

  function syncLayers(allowed) {
    const map = allowed ? getMap() : null;
    const active = [rain, clouds].filter((layer) => {
      const show = !!map && isOn(layer.key);
      layer.update(show ? map : null);
      return show;
    });
    const at = (layer) => layer.frame
      ? " " + new Date(layer.frame.time).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      : "";
    const credit = active.map((layer) => layer.credit + at(layer)).join(" · ");
    let el = document.getElementById("ss-credit");
    if (!credit) return el?.remove();
    el = el || make("div", { id: "ss-credit" });
    if (el.textContent !== credit) el.textContent = credit;
    const root = $(".gm-style", map.getDiv());
    if (root && el.parentElement !== root) root.append(el);
  }

  // ---------------------------------------------------------------- Time zone lines

  // [borders, color, line]. Lines use Google's encoded polyline format, as lng/lat x 1000.
  const TZ_LINES = [
    ["Central / Mountain","#b45309","`fjEou~AI|q@O|J_@P[\\K@WKa@RI`@Ez@DxB}@LqC@}@Tg@j@U~@?tAG`AOh@WT]?UJORG`@?h@Q`@_@To@H}@?o@F_@POZA~@GXsAHaAi@uCVo@WVg@CYKSF[gACq@Q]Ja@COLQCY@]Vc@IEUMGg@NeAJqAXYIU@KSKF_@IoBNe@Y?[e@_@GQFKGAGFGC@MZUDQAUYG_ATCFe@@GLUBCHDPEHOEm@NYA[D_Ap@i@Hs@A]FeAAYFIEER]HKNw@E[VAFNL@JU\\W@o@Sk@@s@Oo@`@iB^iAEc@LQ?EDKE[HWSXSIm@LK@SSEMJEc@MOe@AUBGFSGIFg@QWYQDADu@AeAJGCAUEEKBg@`@Ql@IfAGtHM|@W\\_@@Wj@OtAMnLKtAQj@U@Q^M`AEbBAbCo@`B_B`AmC`@}D?mCH}ATm@^?j@s@^eBT}CHoE@{C^gB`Au@~A?`C]`B_A~@}A^{B@}AH}@T_@`@FvBPHn@EPD@DKB?HZJVZU@EPZ`@NDXATTd@@AFFFTAVJFHE@@JIVHFAPb@GRHAJJFf@CHHP?FFNCFHPINJNEJHUTFRZHALNCTLF~@EVDl@EfBgBXkEPsHFqU@wHFa@`@_@NoBDIXVb@y@RkALEF@Fl@n@FXy@bAg@|AUTi@XIP^x@RTVLd@DnAIv@NDR?~@H^TXlAz@DVOV]R]FmBBc@Fq@j@]bAqBnCBPx@jAJ^GXOZeAfAG`@j@hDdAhAPp@CXKVi@f@]RENNLL@tBQ\\@jA\\Zd@Bv@Et@Ql@_@t@CTBTjDpBnAhAr@PhAEj@Ql@YrAgAXO`@APFRVLd@Ed@WT}@`@yATQPMXM`@@Vx@dD?ROXYTi@RiCPWHORALFJvBt@Bl@KXYPg@HkD_@u@Bs@RWZ_@|BWn@`@DLKdA|@xCbD|BdAdDn@jEVnF?tDRxBj@z@~@@vCJ`AH?FPJ~EJx@PB?ID?TFPEEJBD`@IVBLLKJNNRBBMLGABJFDXHCXP^QVXLBFjH?zTg@hHqAfE{BbBaD?{BVqAl@g@bAE`DIl@KTQ?UJGb@CFWDGPDXJFf@BNPJb@D|BOt@[b@k@P{@?k@T[j@M~@FtCLj@RRZ?RJLTDjAEt@GHI?EPQzEMd@UP]?ULM\\Gj@?x@Jh@V\\`@Ln@?b@h@TvAJ`C?nDdA`CjCtApEj@vGApEh@lCtAdA`C?lDO`Ca@vAq@h@cA?s@j@a@tAO`CIfKGj@I?MbCCpHHbCVvAb@j@p@?b@h@VtAJ`CGdKGh@I@K`CApHxA`CtDtApGj@jJ?pGt@tDjBxAbDAxEqA`DeDlBwFt@iI?uFt@cDjBqA`D?xEH`DTjB`@t@h@?`@t@VlBL`D@xEL`DTlB^t@f@?^t@RlBHbDA|JEjBIv@K?It@EjBIlSCt@G?I`@AnA~@`@`CT~DJ`GA~DzA`CxD~@vG?rJvBvGnFvDfJxA~MCfJz@nFzBvBxDDtLHzBL~@R?LvHJnRLv_CZzs@F|m@dFtJnMxFvT|B|[?tTnClMbH`FrLG|g@LhJFbANr@V`@lAj@"],
    ["Mountain / Pacific","#0f766e","bw}EoggAB{\\Mw{DFcFNwCXkAz@CXQ?MYS{@C[]Q{@I{AAko@tAuJhDyF|F{BfiDIHiD@iKtCiDfHoB|Lu@pQ?|Lw@hHsBtCmDDkONqB@kB@kSFcFAyOGwI?}QHaBEe@WOk@EIQm@EYIMk@WCIUc@KIU]EMo@UEMYYCM_@YEIc@a@OGQ{@GMG?Eo@EkLE}GHGN_@DGReAHKR]FEPYBO^AjAa@^aATcBJkHCa@Aa@YQ_@?OpAcAPc@a@_@Q_@Ce@Jw@ASk@]e@o@e@KQOMe@BSi@o@O{@c@s@Ko@Wg@_@a@Gg@OSo@_@y@McAa@aAUA_@u@aAQe@k@U_@_@i@yABa@Nc@e@g@BEJ@XPJGOg@Em@gB{A[cAg@Y]g@UOg@qBYcBi@w@Gw@Su@aAcB{@{@Yu@{@s@CmAq@{@KW@Ie@Qi@_@m@aAFW\\[HYvAmAL_BTa@pAm@b@Kn@Eh@DXEVQf@s@NIh@CdANn@UJo@CCqAe@g@s@d@k@HY?]O[a@SSUa@Ue@Ck@HYGGKFk@CMk@GQLJd@_APk@b@i@Pc@DuACy@LYPO`AIP_@@ENGDUAaAJ{@Pu@n@MR@Zf@dBLr@Cf@c@\\RX?b@KZPT]L_@GKBRNBJQb@ZTq@h@DJd@ZLTAd@Nb@W|@b@^On@Dd@JRIHB`@Q@UOi@?mA^q@HWEe@Y_ASWDW^c@FqBe@mBO_Aa@u@SyFSo@Hy@ZkCNs@V{Ax@mEh@w@g@ISWSS_@o@g@uAi@[De@IKIYIU_@G]e@Y}ASgAq@c@Ck@HwAn@wA`@k@HOLa@CaBZmAz@i@RUP{@V]\\s@NsAf@g@DwAGOEr@e@B]j@IFIG_@Nc@EYDSISGEUAmAd@eBJKJAJSFWQeAqA_Bu@c@k@A[_@k@FOVOHWc@OGKe@CYOKOASTQSQGOL_@l@Sb@]@Y^]?K_@W_@w@_@WBMKMe@Kk@?s@Q_ADMYMEKM@_@h@c@Xk@IQe@_@JYZSl@IVMd@@LE@OQWDMHIb@?JI[a@k@[AUKEEMB[XWlAWHI?OHMSWCSi@Ae@Fo@MGKAk@Ja@GMBOFS\\QBc@GIk@E_@SFo@Ma@QSE_@LgAQUi@WQi@SKVQ?Wb@k@@[SO{@E_@WD[Ce@Ys@NY_@e@BUK[B[HOdAYzANDDl@B^LLTVHnBQ^K\\JX?^Lf@CNGAUn@SCSLCCI_@[AWv@w@b@Ix@?d@j@l@JTT\\?HK^MI[WSGQ@WXULWXBx@MnAw@t@P@a@t@QHOEYh@WY[@i@ISMI@EbA[DIj@[j@k@d@GZFRAHUXWJc@?ULIN[h@Qn@e@JOHi@v@Qr@y@~A_@NOLa@r@MRKCo@LSf@[?_@`@KhCGn@Yp@AVK\\DjA]LIVs@NIFYj@UTWr@QbA?Na@l@M@IFG~@IRO~@CEO_@UgASy@Bo@GOIMSFId@AXOb@AHWPIT[[UxASRMCMMMk@[[G_@c@NWKQBIVSl@UFI@SO]Ee@BKd@YdAWDO?SNSTGt@B`@}@Bi@CQJU^QXWh@B^Sr@}@j@YFYVIRQv@kATOZEDcK@_s@"],
    ["Mountain / Arizona","#be123c","r~sEge|@EqjCR{h@f@}Zz@_MxDGRE@KHEL@DN`@HjA?`@KTUHc@CwBBADF`AZZEj@J\\RPXPJXDnBFTFHJ@`@FXTBHkABaGFmAZK\\@DMCWIE_AG_@KELK?EMMACK_@GCUOOg@KcAC_@DIR_@FGHx@FLHFPTDF^KJw@JcBDIDGPO@KY@uBZADQ?WGKOAGQ[ECOl@IvCG\\GLKD_@NCHTFpAJLFXT?HMJb@^HFJf@PRC@Mf@GzACf@HZTL^BjAJ^T@LTn@B|@CLQZED]Gi@MKQEm@AKIEO?UxCQpHIjMEl`@?hMH?Dh@DrABbH?|Bg@rAsAh@{BBoLVg@@]ZaAXYl@W?]N]A[^m@O]FYAQc@YDWPY?_@lAM~DCpAFt@LZR@r@HTNDD`AHTRL\\DdAERGHI?MLKdAIv@?j@IZQLYG_AMSSGY?SIKSG]FyADIRGB[NGHe@?_CCe@II?c@LOBSXEHUREFWF_HFgAd@NVGj@kALu@v@gABSHSEc@z@mAeAWKGFMj@BJGQWIg@YK]c@Lw@EQZQCMs@{@Wo@gAu@[[KWD_@E][YYu@e@]Ka@YYEQm@]UWUe@Ic@o@_AGWSOk@QWb@QDUAIC?Ed@o@mDAs@Gc@MQSCs@DYHKDUJG@OIAKH_@JY?[OSa@{@p@WAKF?LMJNPOB@HMBCHw@DI^[BEFO@k@Xc@b@Fh@Sk@i@CWVLOEO^Dl@AFGAEp@]AKP?JI^I@MKCDIz@EPQ@SRQ@O|@U@G\\[b@CRSf^KheC?"],
    ["Eastern / Central","#1d4ed8","bnoDwczAnA~BL^ELWAiBm@aAAgE{@{HeAoAe@yEkCg@KITEj@AvCO~@]j@m@R}@?o@J]TO^?j@m@^}ATkCH{D?mCT}Aj@m@~@?tAm@`A}Ah@kCT{D?kCI}AUm@_@?k@mB_@yEUgIKuL?eIT{Ej@kB~@?tA}@`A}Bh@{DTyF?{D`@}B~@}@`B?`C]`B}@`A}A^{B?}AJ}@T]^EjAITOHU?Oj@ItAIrLOtAUj@aAFe@JiCtA"],
    ["Eastern / Central","#1d4ed8","`_iDaqpAeS@aEL_CZ_Af@A~AIZMLS?MHKPElB@RPRH|@DHTFHJDTBjAG`@MTUH]?S^O`AE`B?bCx@`BrB~@lD^fF?lD^rB`Ax@~ADbFL~@T`@Z?TFLPD|@LZZPh@Fv@@h@JZXJf@?r@r@d@hBX`DJtE?`DhBlBtEv@~HFn{@DdEJA^Rn@Dr@r@TJCD_@BLd@ILCb@QPWKKBFNAv@Xb@`@VTBJX`@LCFOF\\BRXCLa@\\HFN?BHaARA\\q@Pi@h@JZKn@J`@_@PTDwAb@YX?NFNCZRVAHMJXHDPFID?@HMPLH?PJHm@\\G^@Xs@`A@LVLWLD^GJ^l@Jf@LRhCl@R`@TP@b@Nf@GHQD?FPD\\CBRVX@NXV?Re@l@@FRJZCz@f@pANNLFVa@JIHLRF\\KJM?q@Io@S]?GITSe@UU@ST{@Ge@y@@e@a@Hi@AEKH[UIMFEXYAe@Fk@a@OWMpBYRGb@GFa@BMDGNKbBIACEE@GIIJIIEDICGDYQI@ADOCEHS@GECFIGC|EIp@UDAJsAFyGBw@F[H?Lc@JeADuF@iBEeAIa@Q@UMO[ImCGi@G?GMEyBEg@D[LKT?ZMR[Li@Fu@?i@JYXKd@@dCQNa@NKPBTVVz@LBHMP_C~AwGzDaD~BSv@HfA`@vAjBvDb@pAWADIGEKBKMEDBHKFITUECFQ?GFKAORYB@FCBW[]Pk@I[?uBbCBBEFDFMXPLDJGDHDMB?LOGkNf@qFJm@ADMCKi@[K[S?]Lc@OIJC`@KVaAv@eC~A[Xu@lA[ZaAhB^LBL{@JYRILWDkAu@Bc@[@y@a@oCQMWGs@a@EoCbAg@Z[ZMZA\\K`@Ub@]d@sBpBSF]@gAQDpAGf@Yd@g@b@o@XAJb@b@vAt@N?b@QZDHPJt@lDhB`@d@Qd@y@|@Wn@Gj@R~@CPFXENIBMLCJFLONARJTANGJQJiGVoAPaA\\q@h@c@t@u@xAg@|Ak@bAIZb@RJPPLl@IRVGPZHARBFT@HF\\CPL?JPL@Xb@FZCb@Nb@GPHJP?RNv@LHFRRNJTEf@ORFn@{@^uA|AGBSMKJK@c@x@sApAy@fAk@rAM`@Cb@`@VdAjAbAp@v@NfCdAv@TdA|@pF|FhB~AFLBRGHODHBDRLPJDHAJFVn@QHYZl@j@VDHCPLhEnHfFjHHl@CTm@\\CLFZ^v@j@Jv@bAlAh@bD?j@ZTx@?vAUtBaGbf@aEj]iEd`@s@rHOzCNFPPf@fATt@Jp@An@Kj@m@rAg@bBy@fEIpAB`@X|@?\\O^_@^m@b@mAjAiAxBUXUP{@N_@[a@AT\\?XsCbAq@d@Y^b@PV@?DKBAHV\\~AR@JYJ?Jz@Rh@TnAhABTMhANlAEX@LKPb@x@@l@\\XAb@v@t@CLHPb@LCRPj@B`@OVA^@\\JZW^?VKb@Hl@A\\y@bA[T@Xe@f@Kd@EbAUv@Dl@d@pAFj@Cj@PTBl@XhAINB\\GVFr@JTb@\\AZ[lAPh@?TKNCXu@`@c@v@]ZMPIp@]n@Q|@CvAg@Z?t@SNcAtA@VSz@LN@Ta@zACd@s@Zm@r@M^DXp@x@Zn@FVh@ZZXHZ`@H?Zn@jAPjAHR]PX\\?HKFYAfAZZVCJ[DZRWJCHRVXD?NQJVNLVEf@QR\\?CLL@A\\FD?NFLCNLHFLLBDTALRD?FNH@FNEFNH?APV^LHFTKPFZGDFFJVSNNF?HJACRHH[Z@PGJDJC^_@b@[HICALmAXQTa@L_@`AGZFf@KRDT?|@FRTJFTEROLATh@|@L@XIf@Xp@M~@a@|A_ATWVI@{@`Bc@\\O`@a@Xs@ROZIx@G\\SHOKY?SNg@NIDb@AxAFh@J^TRfA`@`@`@"],
    ["Pacific / Arizona","#6d28d9","bw}EoggAA|g@JtHXTNZX\\DPj@p@JXBb@R`@T`AVPr@@lAP`@@XEx@s@t@_@HQD_@j@u@hAu@`AOTBb@VXDd@Mh@LZ@DEB_@^EnA@hB^b@IdAh@fC^NFTZg@t@F^a@P^h@DP?b@Sf@Eb@g@f@CVKT{@t@@JJJl@^Ch@Pj@Ob@Ez@DrACP[t@Bn@Q^c@h@IRHZVXMh@AZDZTj@@V[dAyBtFk@nFUx@DvAJ`@JFtARTLBHMPo@`@KRFPj@f@JXIlADd@Gx@B`AFd@CTU^k@\\[\\m@zAa@h@s@j@eB`A_@hA@^SRSr@UXNX_AfAU`@Kp@I`CcA@WD{@d@[d@{@Zu@l@aBh@mAtAIXK~@HDr@@FL`BpAZf@PN|A\\`An@dAVj@^~@FNF\\b@HZBh@Cd@HZNL^F@FML?DRHbAx@h@TRZ?Pm@f@@NX?i@v@@Hf@ZBHKj@D\\CNa@xAHj@Y`@CRJVj@VLNAPUNVTGTDVGXZp@C\\Ob@v@n@L`@p@\\Z\\d@x@Np@NP\\LdAC~@TAN]p@Gl@Lh@d@j@BPWT_AVOVPd@Sj@DdBp@tBDXEPYL]r@GZIJM?OMOC_@XSFo@@i@Ma@A{@HYLS`@Qv@MHWAIH?VTp@[l@@nAJn@JNdAn@V\\JZEl@BFL@DHj@DBFXBJHp@DVFbAEtAQRJV`@"],
  ];

  function decodeLine(text) {
    const nums = [];
    for (let i = 0, value = 0, shift = 0; i < text.length; i++) {
      const bits = text.charCodeAt(i) - 63;
      value |= (bits & 31) << shift;
      shift += 5;
      if (bits >= 32) continue;
      nums.push(value & 1 ? ~(value >> 1) : value >> 1);
      value = shift = 0;
    }
    const points = [];
    for (let i = 0, x = 0, y = 0; i < nums.length; i += 2) points.push([(x += nums[i]), (y += nums[i + 1])]);
    return points.map(([x, y]) => ({ lng: x / 1000, lat: y / 1000 }));
  }

  // Drops wiggles smaller than the tolerance in degrees (Douglas-Peucker).
  function simplify(points, tolerance) {
    if (points.length < 3) return points;
    const a = points[0];
    const b = points.at(-1);
    const dx = b.lng - a.lng;
    const dy = b.lat - a.lat;
    let far = 0;
    let at = 0;
    points.forEach((p, i) => {
      const t = clamp(((p.lng - a.lng) * dx + (p.lat - a.lat) * dy) / (dx * dx + dy * dy || 1e-12), 0, 1);
      const d = Math.hypot(p.lng - a.lng - t * dx, p.lat - a.lat - t * dy);
      if (d > far) [far, at] = [d, i];
    });
    if (far <= tolerance) return [a, b];
    return [...simplify(points.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(points.slice(at), tolerance)];
  }

  // Rounds every corner (Chaikin). The ends stay put so lines still meet.
  function roundCorners(points, passes) {
    for (; passes; passes--) {
      const mix = (a, b, t) => ({ lng: a.lng + (b.lng - a.lng) * t, lat: a.lat + (b.lat - a.lat) * t });
      const cut = points.slice(1).flatMap((p, i) => [mix(points[i], p, 0.25), mix(points[i], p, 0.75)]);
      points = [points[0], ...cut, points.at(-1)];
    }
    return points;
  }

  const zones = { map: null, close: null, lines: [], shapes: null };

  function syncZones(allowed) {
    if (!isOn(ZONES)) {
      zones.lines.flat().forEach((l) => l.setMap(null));
      Object.assign(zones, { map: null, close: null, lines: [], shapes: null });
      return;
    }
    const map = getMap();
    const show = allowed && map && window.google?.maps?.Polyline;
    const target = show ? map : null;
    if (show) {
      zones.shapes = zones.shapes || TZ_LINES.map(([, color, text]) => {
        const exact = decodeLine(text);
        return { color, exact, smooth: roundCorners(simplify(exact, 0.05), 3) };
      });
      // Smooth curve from afar, the true border once you are close enough for it to matter.
      const close = map.getZoom() >= 8;
      if (!zones.lines.length) {
        const line = (strokeColor, strokeOpacity, strokeWeight, zIndex) =>
          new google.maps.Polyline({ strokeColor, strokeOpacity, strokeWeight, zIndex, clickable: false, geodesic: false });
        zones.lines = zones.shapes.map((s) => [line("#ffffff", 0.75, 6, 3), line(s.color, 0.95, 2.75, 4)]);
      }
      if (close !== zones.close) {
        zones.close = close;
        zones.lines.forEach((pair, i) => pair.forEach((l) => l.setPath(zones.shapes[i][close ? "exact" : "smooth"])));
      }
    }
    if (target === zones.map) return;
    zones.map = target;
    zones.lines.flat().forEach((l) => l.setMap(target));
  }

  // ---------------------------------------------------------------- Globe View

  const globe = { el: null, map: null, starting: null, pins: new Map(), card: null, height: 1, width: 1 };
  const PIN_ALT = { driver: 1.5, stop: 2, idle: 4, hist: 3 };
  const PIN_REACH = { driver: 40, stop: 34, idle: 24, hist: 22 };
  const pinKind = (key) => key.split(":")[0];
  const metersPerLng = (lat) => 111320 * Math.cos(rad(lat)) || 1e-6;

  function readCam() {
    const m = globe.map;
    const c = m.center;
    return { lat: c.lat, lng: c.lng, alt: c.altitude || 0, tilt: m.tilt || 0, heading: m.heading || 0, range: m.range || 400, fov: m.fov || 35 };
  }

  function writeCam(cam) {
    const m = globe.map;
    m.center = { lat: cam.lat, lng: cam.lng, altitude: cam.alt };
    m.tilt = clamp(cam.tilt, 0, 88);
    m.heading = ((cam.heading % 360) + 360) % 360;
    m.range = clamp(cam.range, 40, 8e6);
  }

  const focalLength = (cam) => globe.height / 2 / Math.tan(rad(cam.fov) / 2);

  // Ground position to a pixel on the globe, and back.
  function project(ll, cam, alt) {
    const north = (ll.lat - cam.lat) * 111320;
    const east = (ll.lng - cam.lng) * metersPerLng(cam.lat);
    const h = rad(cam.heading), t = rad(cam.tilt), k = focalLength(cam);
    const x = east * Math.cos(h) - north * Math.sin(h);
    const y = east * Math.sin(h) + north * Math.cos(h);
    const depth = y * Math.sin(t) + cam.range - alt * Math.cos(t);
    if (depth <= 4) return null;
    return {
      x: globe.width / 2 + (x / depth) * k,
      y: globe.height / 2 - ((y * Math.cos(t) + alt * Math.sin(t)) / depth) * k,
    };
  }

  function unproject(px, py, cam) {
    const h = rad(cam.heading), t = rad(cam.tilt), k = focalLength(cam);
    const nx = (px - globe.width / 2) / k;
    const ny = (globe.height / 2 - py) / k;
    const den = Math.cos(t) - ny * Math.sin(t);
    if (Math.abs(den) < 0.02) return cam;
    const y = (ny * cam.range) / den;
    const x = nx * (y * Math.sin(t) + cam.range);
    return {
      lat: cam.lat + (-x * Math.sin(h) + y * Math.cos(h)) / 111320,
      lng: cam.lng + (x * Math.cos(h) + y * Math.sin(h)) / metersPerLng(cam.lat),
    };
  }

  function pinKey(mk, ll) {
    if (isDriver(mk)) return "driver";
    const label = clean(mk.textContent);
    if (/^\d+$/.test(label)) return "hist:" + label;
    if (/^Was here/i.test(label)) return "idle:" + label;
    return ($(".marker-jiggle", mk) ? "stop:" : "other:") + ll.lat.toFixed(5) + "," + ll.lng.toFixed(5);
  }

  // Copies a 2D marker's artwork. Ids are renamed so its gradients do not clash with
  // the original, and grow-in animations are frozen at full size.
  function pinArtwork(mk, key) {
    const label = clean(mk.textContent);
    if (/^\d+$/.test(label)) {
      const size = label.length > 2 ? 8 : label.length > 1 ? 10 : 11;
      return make("div", {
        innerHTML: `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="11" fill="#1a1a1a"/><text x="12" y="16" text-anchor="middle" fill="#fff"
          font-size="${size}" font-weight="700" font-family="Arial,sans-serif">${label}</text></svg>`,
      }).firstChild;
    }
    const suffix = "_" + key.replace(/[^a-z0-9]/gi, "");
    const art = make("div", {
      innerHTML: mk.innerHTML
        .replace(/\bid="([^"]+)"/g, `id="$1${suffix}"`)
        .replace(/url\(#([^)]+)\)/g, `url(#$1${suffix})`)
        .replace(/href="#([^"]+)"/g, `href="#$1${suffix}"`)
        .replace(/scale\(0\)/g, "scale(1)")
        .replace(/hidden-label/g, ""),
    });
    art.style.cssText = "pointer-events:none;line-height:0";
    $$(".marker-jiggle, .marker-grow", art).forEach((n) => (n.style.cssText += ";transform:scale(1);animation:none"));
    $$("div", art).forEach((n) => /translate\(\s*0%\s*,\s*50%\s*\)/.test(n.style.transform) && (n.style.transform = "none"));
    return (/^(driver|stop)/.test(key) && $("svg", art)) || art;
  }

  function syncGlobePins() {
    if (!globe.map || !globe.lib) return;
    const { Marker3DInteractiveElement, Marker3DElement } = globe.lib;
    const Marker = Marker3DInteractiveElement || Marker3DElement;
    if (!Marker) return;
    const seen = new Set();
    for (const mk of $$(MARKER + "[position]")) {
      const ll = markerLL(mk);
      if (!ll) continue;
      const key = pinKey(mk, ll);
      const kind = pinKind(key);
      const position = { ...ll, altitude: PIN_ALT[kind] || 3 };
      seen.add(key);
      let pin = globe.pins.get(key);
      if (!pin) {
        const major = kind === "driver" || kind === "stop";
        const marker = new Marker({
          position,
          altitudeMode: "RELATIVE_TO_MESH",
          drawsWhenOccluded: major,
          sizePreserved: true,
          zIndex: kind === "driver" ? 30 : major ? 20 : 10,
          collisionBehavior: "REQUIRED",
        });
        const template = make("template");
        template.content.append(pinArtwork(mk, key));
        marker.append(template);
        globe.map.append(marker);
        globe.pins.set(key, (pin = { marker, ll }));
      } else if (pin.ll.lat !== ll.lat || pin.ll.lng !== ll.lng) {
        pin.ll = ll;
        pin.marker.position = position;
      }
    }
    // The 2D map hides pins that scroll out of view, so known kinds are kept.
    for (const [key, pin] of globe.pins) {
      if (seen.has(key) || pinKind(key) !== "other") continue;
      pin.marker.remove();
      globe.pins.delete(key);
    }
    placeCard();
  }

  function pinPixel(key, cam) {
    const pin = globe.pins.get(key);
    return pin ? project(pin.ll, cam, PIN_ALT[pinKind(key)] || 3) : null;
  }

  function placeCard() {
    if (!globe.card) return;
    const at = pinPixel(globe.card.key, readCam());
    globe.card.el.hidden = !at;
    if (at) globe.card.el.style.cssText = `left:${at.x}px;top:${at.y}px`;
  }

  function closeCard() {
    globe.card?.el.remove();
    globe.card = null;
  }

  function onGlobeClick(px, py) {
    closeCard();
    const cam = readCam();
    let hit = null;
    let best = Infinity;
    for (const key of globe.pins.keys()) {
      const at = pinPixel(key, cam);
      const d = at ? Math.hypot(at.x - px, at.y - py) : Infinity;
      if (d < best && d <= (PIN_REACH[pinKind(key)] || 22)) [best, hit] = [d, key];
    }
    if (hit && /^(hist|idle):/.test(hit)) showPinDetails(hit);
  }

  // Opens the pin's details on the hidden 2D map and copies them into a card on the globe.
  async function showPinDetails(key) {
    const mk = $$(MARKER + "[position]").find((m) => pinKey(m, markerLL(m) || { lat: 0, lng: 0 }) === key);
    if (mk) {
      const inner = $("div", mk) || mk;
      inner.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, view: window }));
      inner.click();
    }
    let body = null;
    for (let i = 0; i < 12 && !body; i++) {
      await new Promise((done) => setTimeout(done, 50));
      const popup = $(".popup-container");
      const inner = popup && ($("div", popup) || popup);
      if (inner && /Date|Address|Latitude/i.test(inner.textContent)) body = make("div", { innerHTML: inner.innerHTML });
    }
    $(".popup-container .close-button")?.click();
    const pin = globe.pins.get(key);
    if (!globe.el || !pin) return;
    closeCard();
    const close = make("button", { type: "button", textContent: "×", onclick: closeCard });
    const el = make("div", { className: "ss-globe-card" }, close, body || "Location: " + fmtLL(pin.ll));
    $(".ss-globe-popups", globe.el).append(el);
    globe.card = { key, el };
    placeCard();
  }

  // Google's own globe controls ignore Command-drag and bob up and down near the ground, so
  // these replace them. Drag moves, Command, Ctrl, Shift or right-drag looks around, and both
  // glide to a stop. The camera moves once per frame, and nothing runs when it is still.
  const GLIDE_MS = 300;
  const ZOOM_MS = 90;

  function bindGlobeMouse(catcher) {
    let drag = null; // { x, y, startX, startY, moved, turning }
    let todo = [0, 0]; // pixels dragged since the last frame
    let trail = []; // recent [time, x, y], for the speed at release
    let glide = null; // { vx, vy, turning } in pixels per ms
    let zoom = null; // { left, at }: how much zoom is left to do, and around which pixel
    let frame = 0;
    let lastAt = 0;

    const wake = () => {
      if (frame) return;
      lastAt = performance.now();
      frame = requestAnimationFrame(step);
    };
    const move = (cam, dx, dy, turning) => {
      if (turning) {
        cam.heading += dx * 0.35;
        cam.tilt = clamp(cam.tilt - dy * 0.28, 0, 88);
        return;
      }
      const perPx = cam.range / focalLength(cam); // the ground stays under the cursor
      const up = dy / Math.max(0.4, Math.cos(rad(cam.tilt)));
      const h = rad(cam.heading);
      cam.lat = clamp(cam.lat + ((dx * Math.sin(h) + up * Math.cos(h)) * perPx) / 111320, -85, 85);
      cam.lng += ((-dx * Math.cos(h) + up * Math.sin(h)) * perPx) / metersPerLng(cam.lat);
      cam.lng = ((((cam.lng + 180) % 360) + 360) % 360) - 180;
    };
    const step = (now) => {
      frame = 0;
      if (!globe.map || !catcher.isConnected) return;
      const ms = clamp(now - lastAt, 1, 50);
      lastAt = now;
      const cam = readCam();
      if (todo[0] || todo[1]) move(cam, ...todo, drag ? drag.turning : false);
      todo = [0, 0];
      if (glide) {
        const fade = Math.exp(-ms / GLIDE_MS);
        const reach = GLIDE_MS * (1 - fade);
        move(cam, glide.vx * reach, glide.vy * reach, glide.turning);
        glide.vx *= fade;
        glide.vy *= fade;
        if (Math.hypot(glide.vx, glide.vy) < 0.01) glide = null;
      }
      if (zoom) {
        const now = Math.abs(zoom.left) < 0.002 ? zoom.left : zoom.left * (1 - Math.exp(-ms / ZOOM_MS));
        const before = unproject(...zoom.at, cam);
        cam.range = clamp(cam.range * Math.exp(now), 40, 8e6);
        const after = unproject(...zoom.at, cam);
        cam.lat += before.lat - after.lat;
        cam.lng += before.lng - after.lng;
        zoom.left -= now;
        if (!zoom.left) zoom = null;
      }
      writeCam(cam);
      if (glide || zoom) frame = requestAnimationFrame(step);
    };

    catcher.addEventListener("contextmenu", (e) => e.preventDefault());
    catcher.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.button !== 2) return;
      glide = null;
      const turning = e.metaKey || e.ctrlKey || e.shiftKey || e.button === 2;
      drag = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false, turning };
      trail = [[e.timeStamp, e.clientX, e.clientY]];
      catcher.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    catcher.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const turning = e.metaKey || e.ctrlKey || e.shiftKey || !!(e.buttons & 2);
      if (turning !== drag.turning) {
        drag.turning = turning; // Command pressed or let go halfway through
        trail = [];
      }
      todo[0] += e.clientX - drag.x;
      todo[1] += e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved = drag.moved || Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 5;
      trail = [...trail.filter(([t]) => e.timeStamp - t < 80), [e.timeStamp, e.clientX, e.clientY]];
      wake();
    });
    const release = (e) => {
      const was = drag;
      if (!was) return;
      if (todo[0] || todo[1]) {
        const cam = readCam();
        move(cam, ...todo, was.turning);
        writeCam(cam);
        todo = [0, 0];
      }
      drag = null;
      if (e.type !== "pointerup") return;
      if (!was.moved) {
        const box = catcher.getBoundingClientRect();
        if (e.button === 0) onGlobeClick(e.clientX - box.left, e.clientY - box.top);
        return;
      }
      // Glide only if the mouse was still moving when it was let go.
      const from = trail.find(([t]) => e.timeStamp - t < 80);
      const to = trail.at(-1);
      if (!from || to[0] - from[0] < 8 || e.timeStamp - to[0] > 80) return;
      const ms = to[0] - from[0];
      glide = { vx: (to[1] - from[1]) / ms, vy: (to[2] - from[2]) / ms, turning: was.turning };
      wake();
    };
    catcher.addEventListener("pointerup", release);
    catcher.addEventListener("pointercancel", release);
    catcher.addEventListener("wheel", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const box = catcher.getBoundingClientRect();
      const lines = e.deltaMode ? 30 : 1;
      const pinch = e.ctrlKey ? 5 : 1; // trackpad pinches arrive as small ctrl-wheel steps
      const by = clamp(e.deltaY * lines * pinch, -150, 150) * 0.002;
      glide = null;
      zoom = { left: clamp((zoom ? zoom.left : 0) + by, -2, 2), at: [e.clientX - box.left, e.clientY - box.top] };
      wake();
    }, { passive: false });
  }

  // Opens straight down over the same spot and scale as the 2D map.
  async function startGlobe(map) {
    const run = (globe.starting = {});
    const cancelled = () => globe.starting !== run;
    try {
      const gm = $(".gm-style");
      const center = { lat: map.getCenter().lat(), lng: map.getCenter().lng() };
      const metersPerPx = (156543.034 * Math.cos(rad(center.lat))) / 2 ** map.getZoom();
      const range = (gm.clientHeight * metersPerPx) / (2 * Math.tan(rad(17.5)));
      // Without the ground height the camera can start inside a hill.
      const [lib, ground] = await Promise.all([
        google.maps.importLibrary("maps3d"),
        getJson(`https://api.open-meteo.com/v1/elevation?latitude=${center.lat}&longitude=${center.lng}`, {
          signal: AbortSignal.timeout(2500),
        }),
      ]);
      if (cancelled()) return;
      const alt = Number(ground && ground.elevation && ground.elevation[0]) || 0;
      const view = { ...center, alt, tilt: 0, heading: 0, range: clamp(range, 120, 8e6) };

      globe.lib = lib;
      globe.map = new lib.Map3DElement({
        center: { ...center, altitude: alt },
        range: view.range, tilt: 0, heading: 0, roll: 0, minTilt: 0, maxTilt: 88,
        mode: "HYBRID", gestureHandling: "GREEDY", defaultUIHidden: true,
      });
      globe.map.className = "ss-globe-map";
      const catcher = make("div", { className: "ss-globe-catcher" });
      globe.el = make("div", { id: "ss-globe-overlay" }, globe.map, catcher, make("div", { className: "ss-globe-popups" }));
      globe.el.dataset.loading = "";
      gm.parentElement.append(globe.el);
      const measure = () => ([globe.width, globe.height] = [globe.el?.clientWidth || 1, globe.el?.clientHeight || 1]);
      measure();
      globe.resize = new ResizeObserver(measure);
      globe.resize.observe(globe.el);
      bindGlobeMouse(catcher);
      for (const what of ["center", "heading", "tilt", "range"]) globe.map.addEventListener(`gmp-${what}change`, placeCard);
      syncGlobePins();
      globe.watch = new MutationObserver(() => {
        clearTimeout(globe.pinTimer);
        globe.pinTimer = setTimeout(syncGlobePins, 100);
      });
      globe.watch.observe(gm, { subtree: true, childList: true, attributes: true, attributeFilter: ["position"] });

      // The 2D map stays visible until the globe has drawn, so there is no black flash.
      for (let waited = 0; !globe.map.isSteady; waited += 200) {
        if (waited >= 20_000) throw new Error("the 3D map did not finish loading");
        await new Promise((done) => setTimeout(done, 200));
        if (cancelled()) return;
      }
      writeCam(view);
      delete globe.el.dataset.loading;
      gm.style.visibility = "hidden";
      globe.hidden = gm;
    } catch (e) {
      if (cancelled()) return;
      console.warn("[LoadBase script] Globe View could not start:", e);
      stopGlobe();
      setOn(GLOBE, false);
    }
  }

  function stopGlobe() {
    if (!globe.starting) return;
    globe.starting = null;
    globe.watch?.disconnect();
    globe.resize?.disconnect();
    clearTimeout(globe.pinTimer);
    if (globe.hidden) globe.hidden.style.visibility = "";
    globe.el?.remove();
    globe.pins.clear();
    Object.assign(globe, { el: null, map: null, card: null, hidden: null, watch: null, resize: null });
    $$("[data-ss-raise]").forEach((el) => el.removeAttribute("data-ss-raise"));
  }

  function syncGlobe(allowed) {
    if (globe.el && !globe.el.isConnected) stopGlobe();
    if (!allowed || !isOn(GLOBE)) return stopGlobe();
    const map = getMap();
    if (!globe.starting && map && $(".gm-style")) startGlobe(map);
    // LoadBase's side panels sit lower than the globe, so lift them while it is up.
    if (!globe.el) return;
    for (const panel of $$(".glass-panel")) {
      let shell = panel;
      while (shell && !/fixed|absolute/.test(getComputedStyle(shell).position)) shell = shell.parentElement;
      if (shell && !(parseInt(getComputedStyle(shell).zIndex, 10) >= 9)) shell.dataset.ssRaise = "";
    }
  }

  // ---------------------------------------------------------------- Keeping it all current

  let syncTimer = 0;
  let lastSync = 0;

  // Runs at once after a quiet spell, then at most every SYNC_GAP_MS. A busy page can
  // slow this down but can never keep postponing it.
  function queueSync() {
    if (syncTimer || document.hidden) return;
    syncTimer = setTimeout(sync, Math.max(0, lastSync + SYNC_GAP_MS - Date.now()));
  }

  // One failing part, say after a LoadBase redesign, must not take down the others.
  function attempt(name, step) {
    try {
      step();
    } catch (e) {
      console.warn("[LoadBase script] " + name + " failed:", e);
    }
  }

  function sync() {
    clearTimeout(syncTimer);
    syncTimer = 0;
    lastSync = Date.now();
    const onTracking = isTrackingPage();
    const id = onTracking ? trackingId() : null;
    if (id !== (load && load.id)) {
      stopGlobe();
      load = id ? newLoad(id) : null;
      refresh();
    }
    if (load) {
      attempt("Load link", syncLoadLink);
      attempt("Stops", syncStops);
    }
    attempt("Map menu", syncMenu);
    attempt("Globe View", () => syncGlobe(onTracking));
    attempt("Weather button", syncWeatherButton);
    const flat = onTracking && !globe.el;
    attempt("Map layers", () => syncLayers(flat));
    attempt("Time zones", () => syncZones(flat));
    pageWatch.takeRecords(); // our own edits are not page changes
  }

  function tick() {
    if (document.hidden) return;
    // Every tick while you are in this window, every other one while it is only in view.
    if (load && (!load.item || document.hasFocus() || Date.now() - load.askedAt > 15_000)) refresh();
    sync();
  }

  // The map redraws itself constantly and is watched separately, so it is ignored here
  // unless its first marker is still awaited.
  const pageWatch = new MutationObserver((changes) => {
    // The map menu gets its switches before it is first drawn, so it opens complete.
    if (changes.some((c) => [...c.addedNodes].some((n) => n.matches && (n.matches(MENU) || $(MENU, n))))) {
      attempt("Map menu", syncMenu);
    }
    if (syncTimer) return;
    const inMap = ({ target }) => !!(target.closest ? target : target.parentElement)?.closest(".gm-style");
    if (!mapRef || changes.some((c) => !inMap(c))) queueSync();
  });

  pageWatch.observe(document.body, { childList: true, subtree: true, characterData: true });
  window.navigation?.addEventListener("currententrychange", queueSync);
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("focus", tick);
  document.addEventListener("click", onLoadNumberClick, true);
  document.addEventListener("auxclick", onLoadNumberClick, true);
  document.addEventListener("click", onStandardMapClick, true);
  setInterval(tick, TICK_MS);
  sync();
})();
