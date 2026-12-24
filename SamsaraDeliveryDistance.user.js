// ==UserScript==
// @name         Samsara delivery distance
// @namespace    shipsierra.samsara.delivery
// @version      1.14.6
// @description  Pin a confirmed delivery on a Samsara live viewer map and open driving directions from the truck GPS.
// @author       Ivan Karpenko
// @homepageURL  https://github.com/PjSkip/TamperMonkeyScripts
// @updateURL    https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/SamsaraDeliveryDistance.user.js
// @downloadURL  https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/SamsaraDeliveryDistance.user.js
// @match        https://cloud.samsara.com/o/*/fleet/viewer/*
// @match        https://cloud.samsara.com/o/*/fleet/viewer/
// @match        https://cloud.eu.samsara.com/o/*/fleet/viewer/*
// @match        https://cloud.eu.samsara.com/o/*/fleet/viewer/
// @match        https://cloud.ca.samsara.com/o/*/fleet/viewer/*
// @match        https://cloud.ca.samsara.com/o/*/fleet/viewer/
// @run-at       document-start
// @grant        none
// ==/UserScript==
//
// Adds a delivery panel and truck status to any Samsara live share link.
// It only reads the page. It never writes to Samsara, and it uses the Google
// Maps code Samsara already loaded, so there is no API key here.
//
// Backups, in the order they are tried:
//   Truck GPS   the link's own record, a scan of the map, the last reading
//   Route       Google Directions, Google Distance Matrix (what Samsara's own
//               ETA uses), the last good route, straight-line miles
//   Time zone   the state in the address, saved answers, timeapi.io (rounded
//               coordinates only), this computer's zone
//   Address     Google suggestions, then a plain address search on Enter

(function () {
  "use strict";

  const CARD = "ss-delivery-card";
  const PILLS = "ss-unit-stats";
  const ZONES = "ss-delivery-zones";
  const MINUTE = 60 * 1000;
  const TICK = 4000;             // how often the panel updates
  const STALE = 20 * MINUTE;     // older truck GPS pauses the numbers
  const REFRESH = 5 * MINUTE;    // traffic re-check while the truck is parked
  const KEEP = 15 * MINUTE;      // how long an old route may stand in
  const RETRY = 30 * 1000;       // wait after a failed route
  const MOVED = 0.0004;          // degrees, about 45 yards

  const S = {};                  // everything known about the open link
  let ui = null;                 // the panel's elements

  const $ = (selector) => document.querySelector(selector);

  function h(tag, className, ...children) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.append(...children);
    return node;
  }

  function button(className, onClick, ...children) {
    const node = h("button", className, ...children);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  function load(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }

  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  // Runs a Google callback service. Always answers: [result or null, status].
  function ask(call) {
    return new Promise((resolve) => {
      const done = (result, status) => resolve([status === "OK" ? result : null, status]);
      setTimeout(done, 10000, null, "TIMEOUT");
      try {
        const pending = call(done);
        if (pending && pending.catch) pending.catch((e) => done(null, (e && e.code) || "ERROR"));
      } catch (e) {
        done(null, "MAPS_NOT_READY");
      }
    });
  }

  // ---- Truck data -------------------------------------------------------

  const fiberOf = (node) => node && node[Object.keys(node).find((key) => key.startsWith("__reactFiber$"))];
  const latest = (list) => (list || []).reduce((best, item) => (!best || item.time > best.time ? item : best), null);
  const isFix = (x) => typeof x.latitude === "number" && typeof x.longitude === "number" && typeof x.time === "number" &&
    (!x.locationSource || x.locationSource === "LOCATION_SOURCE_GPS_FIX");

  // The record Samsara sent for this link: truck, driver and destination.
  function readLink() {
    let best = null;
    let bestTime = -1;
    for (let fiber = fiberOf($(".FleetViewerV2")), i = 0; fiber && i < 40; fiber = fiber.return, i++) {
      [fiber.stateNode, fiber, fiber.alternate].forEach((source) => {
        const props = source && (source.props || source.memoizedProps);
        const link = props && props.data && props.data.value && props.data.value.fleetViewerToken;
        if (!link || !link.devices || !link.devices.length) return;
        const fix = latest(link.devices[0].location);
        const time = fix ? fix.time : 0;
        if (time > bestTime) { best = link; bestTime = time; }
      });
    }
    return best;
  }

  // Slower search through the map's own data. Finds the Google map object,
  // and the truck too if Samsara ever changes the record above.
  function scanMap(visit) {
    for (let fiber = fiberOf($("div.map") || $(".FleetViewerV2")), i = 0; fiber && i < 40; fiber = fiber.return, i++) {
      for (const start of [fiber.memoizedProps, fiber.memoizedState]) {
        const stack = [start];
        const seen = new Set();
        while (stack.length && seen.size < 500) {
          const item = stack.pop();
          if (!item || typeof item !== "object" || seen.has(item)) continue;
          seen.add(item);
          if (visit(item)) return;
          Object.keys(item).forEach((key) => {
            if (key !== "window" && key !== "parent" && key !== "children") stack.push(item[key]);
          });
        }
      }
    }
  }

  function readTruck() {
    const link = readLink();
    const unit = link && link.devices[0];
    let fix = unit && latest((unit.location || []).filter(isFix));
    if (!fix) scanMap((item) => { if (isFix(item) && (!fix || item.time > fix.time)) fix = item; });
    if (fix) S.gps = { lat: fix.latitude, lng: fix.longitude, time: fix.time, formatted: fix.formatted || "" };
    drawPills(unit, fix);

    const lat = link && Number(link.destinationLatitude);
    const lng = link && Number(link.destinationLongitude);
    const formatted = (link && (link.destinationAddress || link.destinationName)) || "";
    if (formatted && lat && lng && (!S.linkStop || S.linkStop.formatted !== formatted)) {
      S.linkStop = { formatted, lat, lng, precision: "link" };
      drawRecent();
    }
  }

  function drawPills(unit, fix) {
    let box = document.getElementById(PILLS);
    const label = $(".FleetViewerV2-header--description");
    const host = label || $(".FleetViewerV2-header");
    if (!unit || !host) {
      if (box) box.remove();
      return;
    }
    const texts = [];
    // Samsara sends speed in thousandths of a knot.
    if (fix && typeof fix.speed === "number") texts.push(Math.round(fix.speed * 0.0115077945) / 10 + " mph");
    const engine = latest(unit.engineState);
    if (engine) {
      const age = engine.time > 1e12 ? Date.now() - engine.time : 0;
      const since = age < MINUTE ? "" : " for " + (age < 2880 * MINUTE ? duration(age / 1000) : Math.floor(age / (1440 * MINUTE)) + " days");
      texts.push("Engine Status: " + (["Off", "On", "Idle"][engine.value] || "State " + engine.value) + since);
    }
    if (unit.currentDriver && unit.currentDriver.name) texts.push(unit.currentDriver.name);
    if (!box) box = h("div");
    box.id = PILLS;
    box.replaceChildren(...texts.map((text) => h("span", "", text)));
    if (!label) host.append(box);
    else if (label.nextSibling !== box) label.after(box);
  }

  // ---- Text and numbers -------------------------------------------------

  const PRECISION = {
    street: "Street address",
    business: "Business location",
    postal: "ZIP center only",
    locality: "City center only",
    link: "Set by the carrier on this link"
  };

  function precisionOf(result) {
    const has = (...types) => types.some((type) => (result.types || []).includes(type));
    if (has("street_address", "premise", "subpremise") || ["ROOFTOP", "RANGE_INTERPOLATED"].includes(result.geometry.location_type)) return "street";
    if (has("establishment")) return "business";
    if (has("postal_code")) return "postal";
    if (has("locality", "administrative_area_level_3", "administrative_area_level_1")) return "locality";
    return "approximate";
  }

  const withoutCountry = (text) => String(text || "").replace(/,\s*(USA|United States)\s*$/i, "");

  // "123 Main St, Dallas, TX 75201" becomes a street line and a city line.
  function addressLines(formatted) {
    const [first, ...rest] = withoutCountry(formatted).split(",").map((part) => part.trim()).filter(Boolean);
    return rest.length ? [first, rest.join(", ")] : [first || ""];
  }

  // The same for truck GPS: moves "3 mi W" up to the road and drops the county.
  function gpsLines(formatted) {
    let [first, ...rest] = withoutCountry(formatted).split(",").map((part) => part.trim()).filter(Boolean);
    const offset = rest[0] && rest[0].match(/^(\d+(?:\.\d+)?\s+mi\s+[NSEW]{1,3})\s+(.+)$/i);
    if (offset) {
      first += ", " + offset[1];
      rest[0] = offset[2];
    }
    rest = rest.filter((part) => !/county$/i.test(part));
    return rest.length ? [first, rest.join(", ")] : [first || "Waiting for truck GPS"];
  }

  function duration(seconds) {
    const total = Math.max(seconds > 0 ? 1 : 0, Math.round(seconds / 60));
    const hours = Math.floor(total / 60);
    const minutes = total % 60;
    return [hours && hours + " hr", (minutes || !hours) && minutes + " min"].filter(Boolean).join(" ");
  }

  function clock(ms, timeZone, withDay) {
    const options = { hour: "numeric", minute: "2-digit", timeZoneName: "short" };
    if (withDay) options.month = options.day = "numeric";
    if (timeZone) options.timeZone = timeZone;
    return new Date(ms).toLocaleString("en-US", options);
  }

  const weekday = (ms, timeZone) => new Date(ms).toLocaleDateString("en-US", { weekday: "short", timeZone: timeZone || undefined });

  function straightMiles(a, b) {
    const rad = Math.PI / 180;
    const x = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
      Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
    return 2 * 3958.76 * Math.asin(Math.min(1, Math.sqrt(x)));
  }

  const moved = (a, b) => !a || Math.abs(a.lat - b.lat) > MOVED || Math.abs(a.lng - b.lng) > MOVED;
  const isStale = () => !!S.gps && Date.now() - S.gps.time > STALE;
  const isPaused = () => isStale() && !S.allowStale;

  // ---- Time zones -------------------------------------------------------

  // States that sit in one zone, with that group's west and east edges.
  // Any other state spans two zones and needs a lookup.
  const ONE_ZONE = [
    ["America/New_York", "CT DE DC GA ME MD MA NH NJ NY NC OH PA RI SC VT VA WV", -85.7, -66.8],
    ["America/Chicago", "AL AR IL IA LA MN MS MO OK WI", -103.1, -84.8],
    ["America/Denver", "CO MT NM UT WY", -116.1, -102.0],
    ["America/Los_Angeles", "CA WA", -124.9, -114.0]
  ];
  const zones = load(ZONES, {});
  const lookingUp = new Set();
  let zoneRetryAt = 0;

  function zoneOf(place, digits) {
    const state = (withoutCountry(place.formatted).match(/,\s*([A-Z]{2})(?:,?\s+\d{5}(?:-\d{4})?)?\s*$/) || [])[1];
    const row = state && ONE_ZONE.find((item) => item[1].split(" ").includes(state));
    if (row && place.lat < 49.01 && place.lng > row[2] && place.lng < row[3]) return row[0];
    const key = place.lat.toFixed(digits) + "," + place.lng.toFixed(digits);
    if (!zones[key]) lookUpZone(key);
    return zones[key] || "";
  }

  async function lookUpZone(key) {
    if (lookingUp.has(key) || Date.now() < zoneRetryAt) return;
    lookingUp.add(key);
    try {
      const [lat, lng] = key.split(",");
      const answer = await fetch(`https://timeapi.io/api/TimeZone/coordinate?latitude=${lat}&longitude=${lng}`, { signal: AbortSignal.timeout(8000) });
      const { timeZone } = await answer.json();
      if (!timeZone) throw new Error("no zone");
      clock(0, timeZone);        // throws if this browser does not know the zone
      zones[key] = timeZone;
      Object.keys(zones).slice(0, -200).forEach((old) => delete zones[old]);
      save(ZONES, zones);
      draw();
    } catch (e) {
      zoneRetryAt = Date.now() + 5 * MINUTE;
    }
    lookingUp.delete(key);
  }

  // ---- Choosing the stop ------------------------------------------------

  const historyKey = () => "ss-delivery-history-" + (location.pathname.match(/^\/o\/(\d+)/) || [])[1];

  function recentStops() {
    const list = load(historyKey(), []);
    return Array.isArray(list) ? list.filter((item) => item && item.formatted && typeof item.lat === "number").slice(0, 3) : [];
  }

  function setStop({ formatted, lat, lng, precision }) {
    const others = recentStops().filter((item) => item.formatted !== formatted);
    save(historyKey(), [{ formatted, lat, lng, precision, usedAt: Date.now() }, ...others].slice(0, 3));
    S.stop = { formatted, lat, lng, precision, drive: null, straight: null };
    resetRoute();
    endSearch();
    ui.input.value = formatted;
    setStatus("Delivery confirmed.");
    drawRecent();
    placeMarker();
    route();
  }

  function clearStop() {
    S.stop = null;
    resetRoute();
    endSearch();
    clearMap();
    ui.input.value = "";
    setStatus("Delivery cleared.");
    draw();
  }

  function endSearch() {
    clearTimeout(S.typing);
    S.search = {};               // answers to any older search are ignored
    showChoices([]);
  }

  function showChoices(choices) {
    ui.choices.replaceChildren(...choices.slice(0, 5).map(([label, pick]) => button("", pick, label)));
    ui.choices.hidden = !choices.length;
  }

  function pickResult(result, label) {
    const { location: spot } = result.geometry;
    setStop({ formatted: result.formatted_address || result.name || label, lat: spot.lat(), lng: spot.lng(), precision: precisionOf(result) });
  }

  async function suggest() {
    const query = ui.input.value.trim();
    const search = S.search = {};
    if (query.length < 3) return showChoices([]);
    const find = async (input) => (await ask((done) => new google.maps.places.AutocompleteService()
      .getPlacePredictions({ input, componentRestrictions: { country: "us" } }, done)))[0] || [];
    let found = await find(query);
    const [first, ...others] = query.toLowerCase().split(/\s+/);
    if (!found.length && first.length >= 3 && others.length) {
      // Nothing for the full text: search the first word, then prefer results
      // that also contain the longer words that followed it.
      found = await find(first);
      const words = others.filter((word) => word.length >= 5);
      const having = (test) => found.filter((item) => words[test]((word) => item.description.toLowerCase().includes(word)));
      if (words.length) found = [having("every"), having("some"), found].find((list) => list.length) || [];
    }
    if (S.search !== search) return;
    if (found.length) setStatus("");
    showChoices(found.map((item) => [item.description, () => pickSuggestion(item)]));
  }

  async function pickSuggestion(item) {
    const search = S.search = {};
    setStatus("Checking that place...");
    const [place] = await ask((done) => new google.maps.places.PlacesService(S.map || h("div"))
      .getDetails({ placeId: item.place_id, fields: ["formatted_address", "geometry", "name", "types"] }, done));
    if (S.search !== search) return;
    if (place && place.geometry && place.geometry.location) pickResult(place, item.description);
    else searchAddress(item.description);
  }

  async function searchAddress(query) {
    if (!query) return;
    clearTimeout(S.typing);
    const search = S.search = {};
    setStatus("Checking that address...");
    const [results, status] = await ask((done) => new google.maps.Geocoder()
      .geocode({ address: query, componentRestrictions: { country: "US" } }, done));
    if (S.search !== search) return;
    const found = (results || []).filter((result) => !result.types.includes("country"));
    if (found.length === 1) return pickResult(found[0], query);
    setStatus(found.length ? "More than one match. Choose one." : "No match for that address" + (status === "OK" || status === "ZERO_RESULTS" ? "." : ` (${status}).`));
    showChoices(found.map((result) => [result.formatted_address, () => pickResult(result, query)]));
  }

  // ---- Routing ----------------------------------------------------------

  function resetRoute() {
    S.job = S.routedFrom = null;
    S.retryAt = 0;
  }

  async function findRoute(from, to) {
    const origin = { lat: from.lat, lng: from.lng };
    const destination = { lat: to.lat, lng: to.lng };
    const options = () => ({ travelMode: "DRIVING", unitSystem: google.maps.UnitSystem.IMPERIAL, drivingOptions: { departureTime: new Date() } });
    const [result, status] = await ask((done) => new google.maps.DirectionsService().route({ origin, destination, ...options() }, done));
    const path = result && result.routes && result.routes[0];
    const leg = path && path.legs && path.legs[0];
    if (leg && leg.distance && leg.duration) return { leg, path };
    const [table] = await ask((done) => new google.maps.DistanceMatrixService()
      .getDistanceMatrix({ origins: [origin], destinations: [destination], ...options() }, done));
    const cell = table && table.rows[0] && table.rows[0].elements[0];
    return cell && cell.status === "OK" ? { leg: cell } : { status };
  }

  async function route() {
    const { stop, gps } = S;
    if (!stop || !gps) return draw();
    if (isPaused()) {
      S.job = null;
      stop.drive = null;
      stop.straight = straightMiles(gps, stop);
      return draw();
    }
    const now = Date.now();
    const parked = stop.drive && !moved(S.routedFrom, gps);
    // Same spot means the same drive time, so the ETA moves with the clock.
    if (parked) stop.drive.eta = now + stop.drive.seconds * 1000;
    if (S.job || (parked && now - stop.drive.at < REFRESH)) return draw();
    if (now < S.retryAt) return useBackup();

    const job = S.job = {};
    setStatus("Getting the driving route...");
    draw();
    const { leg, path, status } = await findRoute(gps, stop);
    if (S.job !== job) return;   // the stop changed while Google was working
    S.job = null;
    if (!leg) {
      S.retryAt = Date.now() + RETRY;
      S.routeError = status;
      return useBackup();
    }
    const time = leg.duration_in_traffic || leg.duration;
    stop.drive = { miles: leg.distance.text, seconds: time.value, at: Date.now(), eta: Date.now() + time.value * 1000, traffic: !!leg.duration_in_traffic };
    stop.straight = null;
    S.routedFrom = gps;
    if (path) drawRoute(path);
    else clearRoute();
    setStatus(path ? "" : "Using the backup route service, so there is no line on the map.");
    draw();
  }

  function useBackup() {
    const { stop, gps } = S;
    if (stop.drive && (!moved(S.routedFrom, gps) || Date.now() - stop.drive.at < KEEP)) {
      stop.drive.old = true;
      setStatus(`Could not refresh the driving route (${S.routeError}). The last good route is shown.`);
    } else {
      stop.drive = null;
      stop.straight = straightMiles(gps, stop);
      clearRoute();
      setStatus(`Driving route is unavailable (${S.routeError}). Straight-line distance is shown instead.`);
    }
    draw();
  }

  function openDirections() {
    if (!S.gps || !S.stop) return;
    if (isPaused()) return setStatus("Truck GPS is stale. Allow that reading before opening directions.");
    const spot = (place) => place.lat.toFixed(6) + "," + place.lng.toFixed(6);
    window.open("https://www.google.com/maps/dir/?" + new URLSearchParams({ api: 1, origin: spot(S.gps), destination: spot(S.stop), travelmode: "driving" }), "_blank", "noopener");
  }

  // ---- Map --------------------------------------------------------------

  function findMap() {
    if (S.map && S.map.getDiv().isConnected) return;
    if (!window.google || !google.maps || !google.maps.Map) return;
    let found = null;
    scanMap((item) => item instanceof google.maps.Map && (found = item));
    if (!found) return;
    clearMap();
    S.map = found;
    google.maps.event.trigger(found, "resize");
    placeMarker();
  }

  function placeMarker() {
    if (S.marker) S.marker.setMap(null);
    S.marker = null;
    if (!S.map || !S.stop) return;
    const { stop, map } = S;
    const marker = S.marker = new google.maps.Marker({
      map,
      position: { lat: stop.lat, lng: stop.lng },
      title: "Delivery",
      label: { text: "D", color: "#fff", fontSize: "12px" },
      zIndex: 999999
    });
    marker.addListener("click", () => {
      S.info = S.info || new google.maps.InfoWindow();
      S.info.setContent(h("div", "ss-info", h("strong", "", "Delivery"), h("div", "", stop.formatted),
        h("div", "", PRECISION[stop.precision] || "Approximate"), button("", openDirections, "Open driving directions")));
      S.info.open(map, marker);
    });
  }

  function drawRoute(path) {
    if (!S.map || !path.overview_path || !path.overview_path.length) return;
    const first = !S.lines;
    const line = (strokeColor, strokeWeight, strokeOpacity, zIndex) => new google.maps.Polyline({ strokeColor, strokeWeight, strokeOpacity, zIndex, clickable: false });
    S.lines = S.lines || [line("#ffffff", 9, 0.95, 1000), line("#155eef", 5, 1, 1001)];
    S.lines.forEach((item) => {
      item.setPath(path.overview_path);
      item.setMap(S.map);
    });
    if (first && path.bounds) S.map.fitBounds(path.bounds, 64);
  }

  function clearRoute() {
    if (S.lines) S.lines.forEach((item) => item.setMap(null));
    S.lines = null;
  }

  function clearMap() {
    if (S.marker) S.marker.setMap(null);
    if (S.info) S.info.close();
    S.marker = S.info = null;
    clearRoute();
  }

  // ---- Copy button ------------------------------------------------------

  async function copySummary() {
    const { stop, gps } = S;
    let miles = "not available";
    if (stop && stop.drive) miles = stop.drive.miles + (/mi\b/i.test(stop.drive.miles) ? "" : " mi");
    else if (stop && stop.straight != null) miles = stop.straight.toFixed(1) + " mi straight-line";
    const rows = [["Truck's Current Location", (gps && gps.formatted) || "not available", true], ["Distance to Stop", miles, true], ["Tracking Link", location.href]];
    const plain = rows.map(([label, value]) => label + ": " + value).join("\n\n");
    const html = rows.map(([label, value, bold]) => {
      const safe = value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      return label + ": " + (bold ? "<b>" + safe + "</b>" : safe);
    }).join("<br><br>");
    const blob = (text, type) => new Blob([text], { type });
    try {
      await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob(plain, "text/plain"), "text/html": blob(html, "text/html") })])
        .catch(() => navigator.clipboard.writeText(plain));
      setStatus("Copied current location.");
    } catch (e) {
      setStatus("Could not copy. Select the text and copy it manually.");
    }
  }

  // ---- Panel ------------------------------------------------------------

  const CSS = `
    #${CARD} { box-sizing: border-box; grid-column: 1; grid-row: 1 / span 2; height: 100%; min-height: 0; display: flex; flex-direction: column; overflow: hidden; margin: 12px 0 12px 12px; padding: 16px; border-radius: 18px; background: #fff; color: #101828; font: 13px/1.45 -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif; box-shadow: 0 10px 30px rgba(16,24,40,.08) }
    #${CARD} [hidden] { display: none !important }
    #${CARD} button { border: 0; border-radius: 12px; background: #f2f4f7; color: #344054; padding: 8px 10px; cursor: pointer }
    #${CARD} .ss-title { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #98a2b3; font-weight: 700 }
    #${CARD} .ss-top { position: relative; z-index: 3; display: flex; align-items: flex-start; gap: 8px; margin-bottom: 14px }
    #${CARD} .ss-top > div { flex: 1; min-width: 0 }
    #${CARD} .ss-where { font-weight: 650; margin-top: 2px; line-height: 1.35 }
    #${CARD} .ss-cut, #${CARD} .ss-where div, #${CARD} .ss-recent div { white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
    #${CARD} .ss-copy { flex: 0 0 auto; width: 32px; height: 32px; border-radius: 10px; padding: 0 }
    #${CARD} .ss-tip { display: none; position: absolute; right: 0; top: calc(100% + 6px); z-index: 4; width: 176px; padding: 6px 8px; border-radius: 8px; background: #101828; color: #fff; font-size: 12px; line-height: 1.35; font-weight: 600; box-shadow: 0 8px 18px rgba(16,24,40,.16); pointer-events: none }
    #${CARD} .ss-copy:hover + .ss-tip, #${CARD} .ss-copy:focus-visible + .ss-tip { display: block }
    #${CARD} .ss-input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #e4e7ec; border-radius: 12px; margin: 8px 0 10px; background: #f8fafc; outline: none }
    #${CARD} .ss-choices { margin: -4px 0 10px; border: 1px solid #e4e7ec; border-radius: 12px; overflow: auto; max-height: 180px }
    #${CARD} .ss-choices button { display: block; width: 100%; text-align: left; border-radius: 0; border-bottom: 1px solid #f2f4f7; background: #fff; color: inherit }
    #${CARD} .ss-buttons { display: flex; gap: 8px; margin-bottom: 10px }
    #${CARD} .ss-buttons button { flex: 1 }
    #${CARD} .ss-buttons .ss-open { background: #155eef; color: #fff; font-weight: 650 }
    #${CARD} .ss-first { font-weight: 650; line-height: 1.35 }
    #${CARD} .ss-second { font-size: 12px; line-height: 1.35; color: #344054 }
    #${CARD} .ss-note { font-size: 12px; color: #667085; margin: 2px 0 12px }
    #${CARD} .ss-tiles { display: grid; grid-template-columns: minmax(0,.85fr) minmax(0,1.1fr) minmax(0,1.05fr); gap: 6px }
    #${CARD} .ss-tiles > div { background: #f4f7fb; border-radius: 10px; padding: 6px 8px; min-width: 0; white-space: nowrap; font-weight: 700; letter-spacing: -.02em }
    #${CARD} .ss-tiles span { display: block; color: #667085; font-size: 10px; font-weight: 400; letter-spacing: .04em; text-transform: uppercase }
    #${CARD} .ss-tiles + .ss-note { margin: 8px 0 0; white-space: nowrap }
    #${CARD} .ss-scroll { flex: 1 1 auto; min-height: 0; overflow: auto; margin-top: 10px }
    #${CARD} .ss-stale { display: flex; align-items: center; gap: 4px; margin-bottom: 8px }
    #${CARD} .ss-status { min-height: 16px; color: #667085; margin-bottom: 16px }
    #${CARD} .ss-recent { display: grid; gap: 6px; margin-top: 8px }
    #${CARD} .ss-recent button { text-align: left; background: #f8fafc; color: inherit; min-width: 0; max-width: 100%; font-size: 12px; line-height: 1.35 }
    #${CARD} .ss-recent .ss-when { color: #656d76; font-size: 11px }
    .ss-info { font: 13px/1.4 Arial, sans-serif; max-width: 240px }
    .ss-info button { margin-top: 6px }
    #${PILLS} { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px }
    #${PILLS} span { padding: 4px 9px; border-radius: 999px; background: rgba(255,255,255,.14); color: #fff; font: 600 12px/1.2 -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif; letter-spacing: 0; white-space: nowrap; border: 1px solid rgba(255,255,255,.2) }`;

  function buildPanel() {
    if (!$("#ss-delivery-style")) {
      const style = h("style", "", CSS);
      style.id = "ss-delivery-style";
      document.documentElement.append(style);
    }
    const input = h("input", "ss-input");
    Object.assign(input, { type: "text", placeholder: "Address or business name", autocomplete: "off", ariaLabel: "Delivery location", value: S.stop ? S.stop.formatted : "" });
    input.addEventListener("input", () => {
      clearTimeout(S.typing);
      S.typing = setTimeout(suggest, 250);
    });
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      const first = ui.choices.querySelector("button");
      if (first) first.click();
      else searchAddress(input.value.trim());
    });
    const check = h("input");
    check.type = "checkbox";
    check.checked = !!S.allowStale;
    check.addEventListener("change", () => {
      S.allowStale = check.checked;
      resetRoute();
      route();
    });
    const copy = button("ss-copy", copySummary);
    copy.ariaLabel = "Copies location, miles, and tracking link";
    copy.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>';

    ui = {
      input,
      where: h("div", "ss-where"),
      choices: h("div", "ss-choices"),
      open: button("ss-open", openDirections, "Directions"),
      results: h("div"),
      stale: h("label", "ss-stale", check, "Use stale GPS"),
      status: h("div", "ss-status"),
      recent: h("div", "ss-recent")
    };
    ui.choices.hidden = true;
    ui.card = h("section", "",
      h("div", "ss-top", h("div", "", h("div", "ss-title", "Current location"), ui.where), copy, h("span", "ss-tip", copy.ariaLabel)),
      h("div", "ss-title", "Delivery location"), input, ui.choices,
      h("div", "ss-buttons", button("", clearStop, "Clear"), ui.open),
      ui.results,
      h("div", "ss-scroll", ui.stale, ui.status, h("div", "ss-title", "Recent"), ui.recent));
    ui.card.id = CARD;
    ui.card.dataset.ssVersion = "1.14.6";
    drawRecent();
  }

  function setStatus(text) {
    ui.status.textContent = text;
  }

  function drawRecent() {
    const row = (item, note) => {
      const [first, second] = addressLines(item.formatted);
      const bold = h("div", "", first);
      bold.style.fontWeight = 600;
      return button("", () => setStop(item), bold, h("div", "", second || ""), h("div", "ss-when", note));
    };
    const rows = recentStops().filter((item) => !S.linkStop || item.formatted !== S.linkStop.formatted).map((item) => row(item, item.usedAt ? clock(item.usedAt, "", true) : ""));
    if (S.linkStop) rows.unshift(row(S.linkStop, PRECISION.link));
    ui.recent.replaceChildren(...(rows.length ? rows : ["None yet"]));
  }

  function draw() {
    const { stop, gps } = S;
    ui.where.replaceChildren(...gpsLines(gps && gps.formatted).map((line) => h("div", "", line)));
    ui.stale.hidden = !isStale();
    ui.open.disabled = !stop || !gps || isPaused();
    ui.results.replaceChildren();
    if (!stop) return;

    const [first, second] = addressLines(stop.formatted);
    ui.results.append(h("div", "ss-first ss-cut", first), h("div", "ss-second ss-cut", second || ""),
      h("div", "ss-note", PRECISION[stop.precision] || "Approximate"));
    if (!gps) return ui.results.append("Truck GPS is not available yet.");

    const { drive, straight } = stop;
    S.truckZone = zoneOf(gps, 1) || S.truckZone || "";
    let tiles = [["Distance", "..."], ["Drive time", "..."], ["ETA", "..."]];
    if (isPaused()) tiles = [["Distance", "Paused"], ["Drive time", "Paused"], ["ETA", "Paused"]];
    else if (drive) {
      const zone = zoneOf(stop, 2);
      const day = weekday(drive.eta, zone);
      tiles = [["Distance", drive.miles], ["Drive time", duration(drive.seconds)], [day === weekday(Date.now(), zone) ? "ETA" : "ETA " + day, clock(drive.eta, zone)]];
    }
    else if (straight != null) tiles = [["Direct", straight.toFixed(1) + " mi"], ["Drive time", "None"], ["ETA", "None"]];

    let note = "GPS " + clock(gps.time, S.truckZone, true) + (isStale() ? ", stale" : "");
    if (drive) note += drive.old ? " · Route from " + clock(drive.at, S.truckZone) : drive.traffic ? " · Live traffic" : " · No live traffic";
    ui.results.append(h("div", "ss-tiles", ...tiles.map(([label, value]) => h("div", "", h("span", "", label), value))), h("div", "ss-note", note));
  }

  // Puts the panel on the left and keeps Samsara's header and map beside it.
  function mount(header) {
    const wrap = $(".FleetViewerV2-wrapper") || header.parentNode;
    if (!ui || !ui.card.isConnected) {
      buildPanel();
      wrap.append(ui.card);
    }
    const map = $("div.map");
    if (!map) return;
    Object.assign(wrap.style, { display: "grid", gridTemplateColumns: "372px minmax(0,1fr)", gridTemplateRows: "auto minmax(0,1fr)", columnGap: "20px", height: "100%", minHeight: "0" });
    Object.assign(header.style, { gridColumn: "2", gridRow: "1", width: "auto" });
    Object.assign(map.style, { gridColumn: "2", gridRow: "2", width: "100%", height: "100%", minHeight: "0" });
  }

  // ---- Clockwork --------------------------------------------------------

  let page = "";
  let lastTick = 0;

  function beat() {
    if (document.hidden) return;                       // no work in background tabs
    if (page !== location.pathname) {
      // A different link is a different truck, so start clean.
      if (S.map) clearMap();
      if (ui) ui.card.remove();
      Object.keys(S).forEach((key) => delete S[key]);
      ui = null;
      page = location.pathname;
    }
    const mounted = ui && ui.card.isConnected;
    if (mounted && Math.abs(Date.now() - lastTick) < TICK) return;
    const header = /^\/o\/\d+\/fleet\/viewer(\/|$)/.test(page) && $(".FleetViewerV2-header");
    if (!header) return;
    lastTick = Date.now();
    mount(header);
    readTruck();
    findMap();
    route();
  }

  setInterval(beat, 500);
  document.addEventListener("visibilitychange", beat);
  beat();
})();
