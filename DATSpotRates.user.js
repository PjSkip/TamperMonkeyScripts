// ==UserScript==
// @name         DAT Spot Rates
// @namespace    ShipSierra-Scripts
// @version      2026.49.5.3
// @description  Look up one DAT spot rate from origin and destination, using the open DAT One session.
// @author       Ivan Karpenko
// @updateURL    https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/DATSpotRates.user.js
// @downloadURL  https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/DATSpotRates.user.js
// @match        https://one.dat.com/*
// @match        https://mail.google.com/*
// @connect      freight.api.dat.com
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @grant        GM_addValueChangeListener
// @grant        GM_setClipboard
// @grant        unsafeWindow
// @run-at       document-start
// ==/UserScript==

(function () {
  "use strict";

  var AUTH_KEY = "ss-dat-spot-auth";
  var LOGGED_OUT_KEY = "ss-dat-logged-out";
  var API = "https://freight.api.dat.com/one-web-bff/graphql";

  var LOCATION_QUERY =
    "query GetLocationSuggestions($lookupTerm: String!) {\n" +
    "  locationSuggestions(term: $lookupTerm) {\n" +
    "    id name city state latitude longitude postalCode marketArea areaName\n" +
    "  }\n}";

  var RATES_QUERY =
    "query MarketRates($criteria: RateRequestCriteria!) {\n" +
    "  contractRates(criteria: $criteria) {\n" +
    "    avgTotalTripRate totalTripRateLow totalTripRateHigh tripMiles\n" +
    "    avgTotalPerMileRate daysBack noOfCompanies noOfReports\n" +
    "    geoOrigin { name } geoDestination { name }\n" +
    "  }\n" +
    "  spotRates(criteria: $criteria) {\n" +
    "    avgTotalTripRate currentLaneRate totalTripRateLow totalTripRateHigh tripMiles\n" +
    "    avgTotalPerMileRate daysBack noOfCompanies noOfReports\n" +
    "    geoOrigin { name } geoDestination { name }\n" +
    "  }\n}";

  function goodAuth(v) {
    v = v == null ? "" : String(v);
    return v.length > 200 && v.slice(0, 7) === "Bearer ";
  }

  function saveAuth(v) {
    v = v == null ? "" : String(v);
    if (!goodAuth(v)) return;
    var rec = GM_getValue(AUTH_KEY, null);
    if (rec && rec.value === v && rec.savedAt && Date.now() - rec.savedAt < 60000) return;
    try {
      if (document.documentElement) document.documentElement.setAttribute("data-ss-auth-try", "1");
      GM_setValue(AUTH_KEY, { value: v, savedAt: Date.now() });
      clearLoggedOut();
      if (document.documentElement) document.documentElement.setAttribute("data-ss-auth-saved", String(v.length));
    } catch (err) {
      try {
        if (document.documentElement) document.documentElement.setAttribute("data-ss-auth-err", String(err).slice(0, 120));
      } catch (e2) {}
    }
  }

  function authFromHeaders(h) {
    if (!h) return "";
    try {
      if (typeof h.get === "function") return h.get("Authorization") || h.get("authorization") || "";
    } catch (e) {}
    if (Array.isArray(h)) {
      var i;
      for (i = 0; i < h.length; i++) {
        if (h[i] && /^authorization$/i.test(String(h[i][0] || ""))) return h[i][1];
      }
      return "";
    }
    if (typeof h === "object") return h.Authorization || h.authorization || "";
    return "";
  }

  function hookPageAuth() {
    if (location.hostname !== "one.dat.com") return;
    var page = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
    function assign(obj, key, fn) {
      if (typeof exportFunction === "function") {
        try {
          obj[key] = exportFunction(fn, page, { allowCrossOriginArguments: true });
          if (document.documentElement) document.documentElement.setAttribute("data-ss-hook-mode", "export");
          return true;
        } catch (e) {}
      }
      try {
        obj[key] = fn;
        if (document.documentElement) document.documentElement.setAttribute("data-ss-hook-mode", "assign");
        return true;
      } catch (e2) {}
      return false;
    }
    try {
      var XHR = page.XMLHttpRequest;
      if (XHR && XHR.prototype && !XHR.prototype.__ssDatHooked) {
        var origSet = XHR.prototype.setRequestHeader;
        var wrappedSet = function (k, v) {
          try {
            if (k && /^authorization$/i.test(String(k))) saveAuth(v);
          } catch (e) {}
          return origSet.apply(this, arguments);
        };
        if (assign(XHR.prototype, "setRequestHeader", wrappedSet)) XHR.prototype.__ssDatHooked = true;
      }
    } catch (e) {}
    try {
      if (typeof page.fetch === "function" && !page.fetch.__ssDatHooked) {
        var origFetch = page.fetch;
        var wrappedFetch = function (input, init) {
          try {
            var auth = authFromHeaders(init && init.headers);
            if (!auth && input && typeof input === "object" && input.headers) auth = authFromHeaders(input.headers);
            saveAuth(auth);
          } catch (e) {}
          return origFetch.apply(this, arguments);
        };
        if (assign(page, "fetch", wrappedFetch)) page.fetch.__ssDatHooked = true;
      }
    } catch (e2) {}
  }

  hookPageAuth();

  function money(n) {
    if (n == null || n === "" || Number.isNaN(Number(n))) return "";
    return "$" + Math.round(Number(n)).toLocaleString("en-US");
  }

  function perMi(n) {
    if (n == null || n === "" || Number.isNaN(Number(n))) return "";
    return "$" + Number(n).toFixed(2) + "/mi";
  }

  function equipCode(text) {
    var t = String(text || "").toLowerCase();
    if (t === "f" || t.indexOf("flat") === 0) return "F";
    if (t === "r" || t.indexOf("reef") === 0) return "R";
    return "V";
  }

  function remoteLookup(originTerm, destTerm, equip) {
    var rec = GM_getValue(AUTH_KEY, null);
    if (!rec || !goodAuth(rec.value)) {
      if (location.hostname === "one.dat.com") {
        return Promise.reject(new Error("Waiting for DAT to load, click again in a moment"));
      }
      markLoggedOut();
      return Promise.reject(new Error("Logged out of DAT"));
    }
    function post(payload) {
      return new Promise(function (resolve, reject) {
        GM_xmlhttpRequest({
          method: "POST",
          url: API,
          anonymous: true,
          timeout: 20000,
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "dat-source-app": "datone.web|1.0",
            Authorization: rec.value,
          },
          data: JSON.stringify(payload),
          onload: function (res) {
            if (res.status === 401 || res.status === 403) {
              markLoggedOut();
              reject(new Error("DAT login was not accepted."));
              return;
            }
            try {
              var json = JSON.parse(res.responseText);
              if (json.errors && json.errors.length) {
                reject(new Error(json.errors[0].message || "DAT error"));
                return;
              }
              resolve(json.data || {});
            } catch (e) {
              reject(e);
            }
          },
          onerror: function () {
            reject(new Error("DAT request failed"));
          },
          ontimeout: function () {
            reject(new Error("DAT timed out"));
          },
        });
      });
    }
    function pick(term, list) {
      if (!list || !list.length) return null;
      var raw = String(term || "").trim();
      var cityState = raw.match(/^([^,]+?)\s*,\s*([A-Za-z]{2})\b/) || raw.match(/^(.+?)\s+([A-Za-z]{2})$/);
      var i;
      if (cityState) {
        var city = cityState[1].trim().toLowerCase();
        var st = cityState[2].toUpperCase();
        for (i = 0; i < list.length; i++) {
          if (String(list[i].city || "").toLowerCase() === city && String(list[i].state || "").toUpperCase() === st) return list[i];
        }
      }
      return list[0];
    }
    function suggest(term) {
      return post({
        operationName: "GetLocationSuggestions",
        variables: { lookupTerm: term },
        query: LOCATION_QUERY,
      }).then(function (data) {
        var place = pick(term, data.locationSuggestions || []);
        if (!place) throw new Error("No DAT place for " + term);
        return place;
      });
    }
    return suggest(originTerm).then(function (origin) {
      return suggest(destTerm).then(function (dest) {
        return post({
          operationName: "MarketRates",
          variables: {
            criteria: {
              origin: { city: origin.city, state: origin.state, latitude: origin.latitude, longitude: origin.longitude },
              destination: { city: dest.city, state: dest.state, latitude: dest.latitude, longitude: dest.longitude },
              equipmentTypes: [equip],
            },
          },
          query: RATES_QUERY,
        }).then(function (data) {
          return {
            origin: origin.name || originTerm,
            dest: dest.name || destTerm,
            spot: data.spotRates || null,
            contract: data.contractRates || null,
          };
        });
      });
    });
  }

  function showResult(box, data) {
    var spot = data.spot || {};
    var contract = data.contract || {};
    var market = "";
    if (spot.geoOrigin && spot.geoDestination) market = spot.geoOrigin.name + " - " + spot.geoDestination.name;
    var spotPay = spot.avgTotalTripRate != null ? spot.avgTotalTripRate : spot.currentLaneRate;
    box.textContent = "";
    function line(className, text) {
      var p = document.createElement("p");
      p.className = className;
      p.textContent = text;
      box.appendChild(p);
    }
    line("ss-lane", (data.origin || "") + " to " + (data.dest || ""));
    if (market) line("ss-mkt", market);
    if (typeof spotPay === "number" && isFinite(spotPay)) {
      var spotLine = document.createElement("p");
      spotLine.className = "ss-spot";
      spotLine.appendChild(amountBlock(money(spotPay)));
      box.appendChild(spotLine);
    } else {
      line("ss-spot", "No spot rate");
    }
    line(
      "ss-sub",
      [perMi(spot.avgTotalPerMileRate), spot.tripMiles != null ? spot.tripMiles + " mi" : "", spot.daysBack != null ? spot.daysBack + " day spot" : ""]
        .filter(Boolean)
        .join(" · ")
    );
    if (spot.totalTripRateLow != null) {
      line("ss-sub", "Range " + money(spot.totalTripRateLow) + " - " + money(spot.totalTripRateHigh));
    }
    if (spot.noOfCompanies != null) {
      line("ss-sub", spot.noOfCompanies + " companies · " + (spot.noOfReports || 0) + " reports");
    }
    if (typeof contract.avgTotalTripRate === "number" && isFinite(contract.avgTotalTripRate)) {
      var contractLine = document.createElement("p");
      contractLine.className = "ss-sub";
      contractLine.appendChild(document.createTextNode("Contract "));
      contractLine.appendChild(amountBlock(money(contract.avgTotalTripRate)));
      var extra = "";
      if (contract.avgTotalPerMileRate != null) extra += " (" + perMi(contract.avgTotalPerMileRate) + ")";
      if (contract.daysBack != null) extra += " · " + contract.daysBack + " day";
      if (extra) contractLine.appendChild(document.createTextNode(extra));
      box.appendChild(contractLine);
    }
  }

  function amountBlock(shown) {
    var wrap = document.createElement("span");
    wrap.className = "ss-amt";
    var text = document.createElement("span");
    text.className = "ss-amt-text";
    text.textContent = shown;
    var hold = copyIcon();
    function flash(ok) {
      text.textContent = ok ? "Copied" : "Copy failed";
      setTimeout(function () {
        text.textContent = shown;
      }, 1200);
    }
    function onCopy(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      copyDollar(shown).then(flash);
    }
    text.addEventListener("click", onCopy);
    hold.addEventListener("click", onCopy);
    wrap.appendChild(text);
    wrap.appendChild(hold);
    return wrap;
  }

  function copyIcon() {
    var ns = "http://www.w3.org/2000/svg";
    var hold = document.createElement("span");
    hold.className = "ss-copy-hold";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "ss-copy");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    function rect(x, y) {
      var node = document.createElementNS(ns, "rect");
      node.setAttribute("x", x);
      node.setAttribute("y", y);
      node.setAttribute("width", "8");
      node.setAttribute("height", "8");
      node.setAttribute("rx", "1");
      node.setAttribute("fill", "none");
      node.setAttribute("stroke", "#0b3a82");
      node.setAttribute("stroke-width", "1.4");
      return node;
    }
    svg.appendChild(rect("5", "5"));
    svg.appendChild(rect("2", "2"));
    var tip = document.createElement("span");
    tip.className = "ss-tip";
    tip.textContent = "Click to copy dollar amount";
    hold.appendChild(svg);
    hold.appendChild(tip);
    return hold;
  }

  function datMark() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "ss-dat-mark");
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("aria-hidden", "true");
    var bg = document.createElementNS(ns, "rect");
    bg.setAttribute("width", "32");
    bg.setAttribute("height", "32");
    bg.setAttribute("rx", "6");
    bg.setAttribute("fill", "#1565C0");
    var letter = document.createElementNS(ns, "path");
    letter.setAttribute("fill", "#fff");
    letter.setAttribute("fill-rule", "evenodd");
    letter.setAttribute(
      "d",
      "M8 6h9.2C23.4 6 27 9.8 27 16s-3.6 10-9.8 10H8V6zm4.2 3.6v12.8h4.6c3.4 0 5.6-2.4 5.6-6.4s-2.2-6.4-5.6-6.4H12.2z"
    );
    svg.appendChild(bg);
    svg.appendChild(letter);
    return svg;
  }

  function buildPanel() {
    if (document.getElementById("ss-dat-rates-btn")) return;
    if (location.hostname === "mail.google.com" && !gmailGear()) return;
    GM_addStyle(
      "#ss-dat-rates-btn{display:inline-flex;align-items:center;gap:6px;position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#0b3a82;color:#fff;border:1px solid #d7e6ff;border-radius:999px;padding:4px 12px 4px 6px;font:13px/1 Helvetica,Arial,sans-serif;cursor:pointer;box-shadow:0 0 0 1px #0b3a82}" +
        "#ss-dat-rates-btn.ss-dat-in-bar{position:relative;top:0;right:auto;bottom:auto;height:36px;margin:0 8px;z-index:5;flex:0 0 auto;padding:0 12px 0 6px}" +
        "#ss-dat-rates-btn .ss-dat-mark{width:18px;height:18px;display:block;flex:none}" +
        "#ss-dat-rates{display:none !important;position:fixed;right:16px;bottom:52px;z-index:2147483647;width:300px;max-height:calc(100vh - 80px);overflow:auto;background:#fff;color:#1c2430;border:1px solid #d5dbe3;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);font:13px/1.35 Helvetica,Arial,sans-serif;padding:0}" +
        "#ss-dat-rates.ss-open{display:block !important}" +
        "#ss-dat-rates header{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-bottom:1px solid #e6ebf2}" +
        "#ss-dat-rates header strong{font-size:14px}" +
        "#ss-dat-rates .ss-x{border:0;background:#eef2f6;color:#1c2430;width:28px;height:28px;border-radius:6px;cursor:pointer;font-size:18px;line-height:28px;padding:0}" +
        "#ss-dat-rates .ss-pad{padding:10px}" +
        "#ss-dat-rates label{display:block;margin:8px 0 4px;color:#526070;font-size:12px}" +
        "#ss-dat-rates input,#ss-dat-rates select{width:100%;box-sizing:border-box;height:34px;border:1px solid #c5ced8;border-radius:6px;padding:0 8px;font:14px Helvetica,Arial,sans-serif;background:#fff;color:#1c2430}" +
        "#ss-dat-rates .ss-actions{display:flex;gap:8px;margin-top:10px}" +
        "#ss-dat-rates .ss-go,#ss-dat-rates .ss-clear{flex:1 1 0;height:34px;border-radius:6px;font:14px Helvetica,Arial,sans-serif;cursor:pointer}" +
        "#ss-dat-rates .ss-go{border:0;background:#0b3a82;color:#fff}" +
        "#ss-dat-rates .ss-go:disabled{opacity:.6}" +
        "#ss-dat-rates .ss-clear{border:1px solid #c5ced8;background:#fff;color:#1c2430}" +
        "#ss-dat-rates .ss-status{min-height:18px;margin:8px 0 0;color:#8a4b08}" +
        "#ss-dat-rates .ss-lane{margin:8px 0 0;font-weight:600}" +
        "#ss-dat-rates .ss-mkt{margin:2px 0;color:#526070}" +
        "#ss-dat-rates .ss-spot{margin:6px 0 0;font-size:28px;font-weight:700;color:#0b3a82}" +
        "#ss-dat-rates .ss-amt{position:relative;display:inline-block;padding-right:18px}" +
        "#ss-dat-rates .ss-amt-text{cursor:pointer}" +
        "#ss-dat-rates .ss-copy-hold{position:absolute;top:0;right:0;width:14px;height:14px}" +
        "#ss-dat-rates .ss-copy{width:14px;height:14px;display:block;opacity:.5;cursor:pointer}" +
        "#ss-dat-rates .ss-copy-hold:hover .ss-copy{opacity:1}" +
        "#ss-dat-rates .ss-tip{display:none;position:absolute;top:16px;right:0;background:#1c2430;color:#fff;font:11px/1.2 Helvetica,Arial,sans-serif;font-weight:400;padding:3px 6px;border-radius:4px;white-space:nowrap;pointer-events:none;z-index:2}" +
        "#ss-dat-rates .ss-copy-hold:hover .ss-tip{display:block}" +
        "#ss-dat-rates .ss-sub{margin:2px 0;color:#1c2430}" +
        "#ss-dat-rates .ss-logged-out{display:none}" +
        "#ss-dat-rates.ss-logged-out .ss-logged-out{display:block}" +
        "#ss-dat-rates.ss-logged-out .ss-field,#ss-dat-rates.ss-logged-out .ss-actions,#ss-dat-rates.ss-logged-out .ss-go,#ss-dat-rates.ss-logged-out .ss-clear,#ss-dat-rates.ss-logged-out .ss-status,#ss-dat-rates.ss-logged-out .ss-result{display:none}" +
        "#ss-dat-rates .ss-out{margin:0 0 8px;color:#8a1f11;font-weight:600}" +
        "#ss-dat-rates .ss-login{width:100%;height:34px;border:0;border-radius:6px;background:#8a1f11;color:#fff;font:14px Helvetica,Arial,sans-serif;cursor:pointer}"
    );

    var btn = document.createElement("button");
    btn.id = "ss-dat-rates-btn";
    btn.type = "button";
    btn.setAttribute("data-ss-version", "2026.49.5.3");
    btn.appendChild(datMark());
    var btnLabel = document.createElement("span");
    btnLabel.textContent = "Rates";
    btn.appendChild(btnLabel);

    function el(tag, attrs, text) {
      var node = document.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach(function (key) {
          node.setAttribute(key, attrs[key]);
        });
      }
      if (text != null) node.textContent = text;
      return node;
    }

    var panel = document.createElement("section");
    panel.id = "ss-dat-rates";
    var header = el("header");
    header.appendChild(el("strong", null, "DAT spot rate"));
    var closeBtn = el("button", { type: "button", class: "ss-x", "aria-label": "Close" }, "x");
    header.appendChild(closeBtn);
    var pad = el("div", { class: "ss-pad" });
    pad.appendChild(el("label", { for: "ss-dat-from", class: "ss-field" }, "Origin"));
    pad.appendChild(el("input", { id: "ss-dat-from", class: "ss-field", type: "text", placeholder: "Sacramento, CA or 95814", autocomplete: "off" }));
    pad.appendChild(el("label", { for: "ss-dat-to", class: "ss-field" }, "Destination"));
    pad.appendChild(el("input", { id: "ss-dat-to", class: "ss-field", type: "text", placeholder: "Laredo, TX or 78040", autocomplete: "off" }));
    pad.appendChild(el("label", { for: "ss-dat-eq", class: "ss-field" }, "Equipment"));
    var equipSel = el("select", { id: "ss-dat-eq", class: "ss-field" });
    equipSel.appendChild(el("option", { value: "V" }, "Van"));
    equipSel.appendChild(el("option", { value: "F" }, "Flatbed"));
    equipSel.appendChild(el("option", { value: "R" }, "Reefer"));
    pad.appendChild(equipSel);
    var actions = el("div", { class: "ss-actions" });
    var go = el("button", { type: "button", class: "ss-go" }, "Look up");
    var clearBtn = el("button", { type: "button", class: "ss-clear" }, "Clear");
    actions.appendChild(go);
    actions.appendChild(clearBtn);
    var status = el("p", { class: "ss-status" });
    var result = el("div", { class: "ss-result" });
    pad.appendChild(actions);
    pad.appendChild(status);
    pad.appendChild(result);
    panel.appendChild(header);
    panel.appendChild(pad);

    function openPanel() {
      if (btn.classList.contains("ss-dat-in-bar")) {
        var box = btn.getBoundingClientRect();
        panel.style.top = Math.round(box.bottom + 8) + "px";
        panel.style.left = Math.max(8, Math.round(box.left)) + "px";
        panel.style.right = "auto";
        panel.style.bottom = "auto";
      }
      panel.classList.add("ss-open");
    }
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (panel.classList.contains("ss-open")) {
        panel.classList.remove("ss-open");
        return;
      }
      if (location.hostname === "one.dat.com" || !isFlaggedLoggedOut()) {
        if (!isFlaggedLoggedOut()) hideLoggedOutUI(panel);
        openPanel();
        return;
      }
      if (btn.getAttribute("data-ss-checking") === "1") return;
      btn.setAttribute("data-ss-checking", "1");
      checkSession().then(function (result) {
        btn.removeAttribute("data-ss-checking");
        if (result === "valid") {
          clearLoggedOut();
          hideLoggedOutUI(panel);
        } else if (result === "unknown") {
          renderLoggedOutUI(panel, "Could not check DAT, try again");
        } else {
          renderLoggedOutUI(panel);
        }
        openPanel();
      });
    });
    closeBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      panel.classList.remove("ss-open");
    });
    var pressInside = false;
    document.addEventListener(
      "mousedown",
      function (ev) {
        var target = ev.target;
        pressInside = !!(target && (panel.contains(target) || btn.contains(target)));
      },
      true
    );
    document.addEventListener(
      "click",
      function (ev) {
        if (!panel.classList.contains("ss-open")) return;
        var startedInside = pressInside;
        pressInside = false;
        if (startedInside) return;
        var target = ev.target;
        if (target && (panel.contains(target) || btn.contains(target))) return;
        panel.classList.remove("ss-open");
      },
      true
    );
    function runLookup() {
      if (go.disabled) return;
      var origin = panel.querySelector("#ss-dat-from").value.trim();
      var dest = panel.querySelector("#ss-dat-to").value.trim();
      var equip = equipCode(panel.querySelector("#ss-dat-eq").value);
      if (!origin || !dest) {
        status.textContent = "Enter an origin and a destination.";
        return;
      }
      go.disabled = true;
      status.textContent = "Looking up...";
      result.textContent = "";
      var job = remoteLookup(origin, dest, equip);
      job.then(
        function (data) {
          status.textContent = "";
          showResult(result, data);
          go.disabled = false;
        },
        function (err) {
          status.textContent = err && err.message ? err.message : String(err);
          if (isFlaggedLoggedOut()) renderLoggedOutUI(panel);
          go.disabled = false;
        }
      );
    }
    go.addEventListener("click", runLookup);
    clearBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      panel.querySelector("#ss-dat-from").value = "";
      panel.querySelector("#ss-dat-to").value = "";
      panel.querySelector("#ss-dat-eq").value = "V";
      status.textContent = "";
      result.textContent = "";
      panel.querySelector("#ss-dat-from").focus();
    });
    ["keydown", "keyup", "keypress"].forEach(function (type) {
      ["#ss-dat-from", "#ss-dat-to"].forEach(function (sel) {
        panel.querySelector(sel).addEventListener(type, function (ev) {
          if (ev.key !== "Enter" && ev.keyCode !== 13) return;
          ev.preventDefault();
          ev.stopPropagation();
          if (type === "keydown" && sel === "#ss-dat-to") runLookup();
        });
      });
    });

    if (typeof GM_addValueChangeListener === "function") {
      GM_addValueChangeListener(LOGGED_OUT_KEY, function (name, oldValue, newValue) {
        if (newValue) renderLoggedOutUI(panel);
        else hideLoggedOutUI(panel);
      });
    }
    document.documentElement.appendChild(panel);
    placeBtn(btn);
  }

  function isFlaggedLoggedOut() {
    return !!GM_getValue(LOGGED_OUT_KEY, null);
  }

  function markLoggedOut() {
    GM_setValue(LOGGED_OUT_KEY, { at: Date.now() });
  }

  function clearLoggedOut() {
    GM_setValue(LOGGED_OUT_KEY, null);
  }

  function checkSession() {
    return new Promise(function (resolve) {
      var rec = GM_getValue(AUTH_KEY, null);
      if (!rec || !goodAuth(rec.value)) {
        resolve("invalid");
        return;
      }
      GM_xmlhttpRequest({
        method: "POST",
        url: API,
        anonymous: true,
        timeout: 20000,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "dat-source-app": "datone.web|1.0",
          Authorization: rec.value,
        },
        data: JSON.stringify({
          operationName: "GetLocationSuggestions",
          variables: { lookupTerm: "Sacramento" },
          query: LOCATION_QUERY,
        }),
        onload: function (res) {
          if (res.status === 401 || res.status === 403) {
            resolve("invalid");
            return;
          }
          if (res.status < 200 || res.status >= 300) {
            resolve("unknown");
            return;
          }
          try {
            var json = JSON.parse(res.responseText || "");
            if (json.errors && json.errors.length) {
              var msg = String(json.errors[0].message || "");
              if (/unauth|login|token|forbidden/i.test(msg)) resolve("invalid");
              else resolve("unknown");
              return;
            }
            resolve("valid");
          } catch (e) {
            resolve("unknown");
          }
        },
        onerror: function () {
          resolve("unknown");
        },
        ontimeout: function () {
          resolve("unknown");
        },
      });
    });
  }

  function renderLoggedOutUI(panel, message) {
    var pad = panel.querySelector(".ss-pad");
    var box = panel.querySelector(".ss-logged-out");
    if (!box) {
      box = document.createElement("div");
      box.className = "ss-logged-out";
      var line = document.createElement("p");
      line.className = "ss-out";
      var login = document.createElement("button");
      login.type = "button";
      login.className = "ss-login";
      login.textContent = "Log in to DAT";
      login.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        window.open("https://one.dat.com/", "_blank", "noopener");
      });
      box.appendChild(line);
      box.appendChild(login);
      pad.insertBefore(box, pad.firstChild);
    }
    box.querySelector(".ss-out").textContent = message || "Logged out of DAT";
    panel.classList.add("ss-logged-out");
  }

  function hideLoggedOutUI(panel) {
    panel.classList.remove("ss-logged-out");
  }

  function gmailGear() {
    var nodes = document.querySelectorAll("[aria-label],[data-tooltip]");
    var list = [];
    var i;
    for (i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var label = (el.getAttribute("aria-label") || el.getAttribute("data-tooltip") || "").trim().toLowerCase();
      if (label !== "settings") continue;
      var r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 24 || r.top < 0 || r.top > 70) continue;
      list.push(el);
    }
    var gear = null;
    for (i = 0; i < list.length; i++) {
      var inside = false;
      var j;
      for (j = 0; j < list.length; j++) {
        if (i !== j && list[j].contains(list[i])) inside = true;
      }
      if (!inside) gear = list[i];
    }
    return gear;
  }

  function placeBtn(btn) {
    if (location.hostname !== "mail.google.com") {
      document.documentElement.appendChild(btn);
      return true;
    }
    var gear = gmailGear();
    if (!gear || !gear.parentElement) return false;
    btn.classList.add("ss-dat-in-bar");
    btn.style.setProperty("position", "relative", "important");
    btn.style.setProperty("top", "0px", "important");
    btn.style.setProperty("right", "auto", "important");
    btn.style.setProperty("bottom", "auto", "important");
    gear.parentElement.insertBefore(btn, gear);
    return true;
  }

  function startUi() {
    if (!document.documentElement) return;
    buildPanel();
    var btn = document.getElementById("ss-dat-rates-btn");
    if (btn && location.hostname === "mail.google.com" && !btn.classList.contains("ss-dat-in-bar")) placeBtn(btn);
  }

  var placing = false;
  function ensureBtn() {
    if (placing) return;
    placing = true;
    try {
      startUi();
      if (location.hostname !== "mail.google.com") return;
      var btn = document.getElementById("ss-dat-rates-btn");
      var gear = gmailGear();
      if (!btn || !gear) return;
      if (btn.parentElement === gear.parentElement && btn.nextElementSibling === gear && btn.classList.contains("ss-dat-in-bar")) return;
      placeBtn(btn);
    } finally {
      placing = false;
    }
  }
  function copyDollar(text) {
    return new Promise(function (resolve) {
      try {
        if (typeof GM_setClipboard === "function") {
          GM_setClipboard(text, "text");
          resolve(true);
          return;
        }
      } catch (e) {}
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            resolve(true);
          },
          function () {
            resolve(copySpotFallback(text));
          }
        );
        return;
      }
      resolve(copySpotFallback(text));
    });
  }

  function copySpotFallback(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.documentElement.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function bootUi() {
    ensureBtn();
    var uiObserver = new MutationObserver(function () {
      ensureBtn();
    });
    function watchBar() {
      if (!document.documentElement) return;
      uiObserver.observe(document.documentElement, { childList: true, subtree: true });
    }
    watchBar();
    var uiTries = 0;
    var uiTimer = setInterval(function () {
      uiTries += 1;
      ensureBtn();
      var btn = document.getElementById("ss-dat-rates-btn");
      var parked = btn && btn.classList.contains("ss-dat-in-bar");
      if ((parked || (btn && location.hostname !== "mail.google.com")) && uiTries > 2) clearInterval(uiTimer);
      if (uiTries > 180) clearInterval(uiTimer);
    }, 1000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootUi);
  else bootUi();
})();
