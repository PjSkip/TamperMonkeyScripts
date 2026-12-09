// ==UserScript==
// @name         DAT Spot Rates
// @namespace    DAT-Spot-Rates
// @version      2026.50.2.28
// @description  Look up one DAT spot rate from origin and destination, using the open DAT One session.
// @author       Ivan Karp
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

  function gqlPost(rec, payload, handlers) {
    handlers.method = "POST";
    handlers.url = API;
    handlers.anonymous = true;
    handlers.timeout = 20000;
    handlers.headers = {
      "Content-Type": "application/json",
      Accept: "application/json",
      "dat-source-app": "datone.web|1.0",
      Authorization: rec.value,
    };
    handlers.data = JSON.stringify(payload);
    return GM_xmlhttpRequest(handlers);
  }

  function citySuggestions(term) {
    return new Promise(function (resolve) {
      var rec = GM_getValue(AUTH_KEY, null);
      var out = [];
      var done = function () {
        resolve(out);
      };
      if (!rec || !goodAuth(rec.value)) return done();
      gqlPost(rec, { operationName: "GetLocationSuggestions", variables: { lookupTerm: term }, query: LOCATION_QUERY }, {
        onload: function (res) {
          try {
            ((JSON.parse(res.responseText || "").data || {}).locationSuggestions || []).forEach(function (p) {
              var city = String(p.city || "").trim();
              var st = String(p.state || "").trim().toUpperCase();
              if (st.length !== 2) st = (String(p.name || "").match(/,\s*([A-Za-z]{2})\b/) || ["", ""])[1].toUpperCase();
              var label = city + ", " + st;
              if (city && /^[A-Z]{2}$/.test(st) && out.indexOf(label) < 0 && out.length < 6) out.push(label);
            });
          } catch (e) {}
          done();
        },
        onerror: done,
        ontimeout: done,
      });
    });
  }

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
        gqlPost(rec, payload, {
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
    box.textContent = "";
    function mk(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    }
    function market(r) {
      return r.geoOrigin && r.geoDestination ? (r.geoOrigin.name + " to " + r.geoDestination.name).replace(/ X?-?Mkt\b/g, "") : "";
    }
    function num(n) {
      return typeof n === "number" && isFinite(n);
    }
    function block(label, r, pay, spot) {
      if (!num(pay)) return false;
      try {
      var b = mk("div", "ss-block");
      var h = mk("div", "ss-bh");
      h.appendChild(mk("span", "ss-bl", label));
      var m = market(r);
      if (m) h.appendChild(mk("span", "ss-bm", m));
      b.appendChild(h);
      var body = mk("div", "ss-bb");
      var row = mk("div", "ss-rate" + (spot ? " ss-spotc" : ""));
      var amt = amountBlock(money(pay));
      amt.classList.add("ss-amt-col");
      row.appendChild(amt);
      var pm = perMi(r.avgTotalPerMileRate);
      if (pm) row.appendChild(mk("span", "ss-rpm", "(" + pm + ")"));
      body.appendChild(row);
      var sub = [];
      if (r.tripMiles != null) sub.push(Number(r.tripMiles).toLocaleString("en-US") + " mi");
      if (r.daysBack != null) sub.push(r.daysBack + "d average");
      if (sub.length) body.appendChild(mk("div", "ss-mi", sub.join(" | ")));
      if (r.totalTripRateLow != null) {
        var rg = mk("div", "ss-rg");
        rg.appendChild(mk("span", "ss-rl", "Range:"));
        var rt = money(r.totalTripRateLow) + (r.totalTripRateHigh != null ? " - " + money(r.totalTripRateHigh) : "");
        if (r.tripMiles && num(r.totalTripRateHigh)) {
          rt += " (" + perMi(r.totalTripRateLow / r.tripMiles).replace("/mi", "") + " - " + perMi(r.totalTripRateHigh / r.tripMiles) + ")";
        }
        rg.appendChild(mk("span", null, rt));
        body.appendChild(rg);
      }
      if (r.noOfCompanies != null) body.appendChild(mk("div", "ss-co", r.noOfCompanies + " Companies | " + (r.noOfReports || 0) + " Reports"));
      b.appendChild(body);
      box.appendChild(b);
      return true;
      } catch (e) {}
    }
    var lane = (data.origin || "") + " to " + (data.dest || "");
    var lp = mk("p", "ss-lane");
    var a = mk("a", null, lane);
    a.href = "https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=" + encodeURIComponent(data.origin || "") + "&destination=" + encodeURIComponent(data.dest || "");
    a.target = "_blank";
    a.rel = "noopener";
    lp.appendChild(a);
    lp.appendChild(mapPin(a.href));
    box.appendChild(lp);
    var spot = data.spot || {};
    var contract = data.contract || {};
    var spotPay = spot.avgTotalTripRate != null ? spot.avgTotalTripRate : spot.currentLaneRate;
    if (!block("SPOT", spot, spotPay, true) && !num(spotPay)) box.appendChild(mk("p", "ss-spot", "No spot rate"));
    block("CONTRACT", contract, contract.avgTotalTripRate, false);
  }
  function amountBlock(shown) {
    var wrap = document.createElement("span");
    wrap.className = "ss-amt";
    var text = document.createElement("span");
    text.className = "ss-amt-text";
    text.textContent = shown;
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
    wrap.appendChild(text);
    return wrap;
  }

  function mapPin(href) {
    var ns = "http://www.w3.org/2000/svg";
    var b = document.createElement("a");
    b.className = "ss-pin";
    b.href = href;
    b.target = "_blank";
    b.rel = "noopener";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 290 389");
    function sh(tag, a) {
      var n = document.createElementNS(ns, tag);
      for (var k in a) n.setAttribute(k, a[k]);
      return n;
    }
    var cp = sh("clipPath", { id: "ss-mp" });
    cp.appendChild(sh("path", { "clip-rule": "evenodd", d: "M145 18C75 18 18 75 18 150c0 80 77 140 107 200q20 30 40 0c30-60 107-120 107-200 0-75-57-132-127-132zm0 75a52 52 0 1 0 .1 0z" }));
    svg.appendChild(cp);
    var g = sh("g", { "clip-path": "url(#ss-mp)" });
    [["#34A853", "0,0 290,0 290,389 0,389"], ["#4285F4", "0,0 290,0 290,50 100,265 0,265"], ["#EA4335", "0,15 107,122 0,227"], ["#FBBC04", "0,227 107,122 150,90 205,155 0,388"]].forEach(function (c) {
      g.appendChild(sh("polygon", { fill: c[0], points: c[1] }));
    });
    svg.appendChild(g);
    b.appendChild(svg);
    return b;
  }

  function datMark() {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "ss-dat-mark");
    svg.setAttribute("viewBox", "0 0 118 36");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    [["#0046E0", "M35.7548 0H0V36H35.7548V0ZM76.8916 0H41.1297V36H76.8916V0ZM82.2452 0H118V36H82.2452V0Z"], ["white", "M89.2988 6.36839H110.616V11.6342H103.145V29.2055H96.7769V11.6342H89.2988V6.36839ZM16.5677 6.36839H7.57706V29.2126H16.5607C22.929 29.2126 28.11 24.0882 28.11 17.7905C28.1171 11.4928 22.9361 6.36839 16.5677 6.36839ZM15.4934 11.825C19.2324 11.825 21.5578 14.108 21.5578 17.7905C21.5578 21.5295 19.2678 23.7631 15.4298 23.7631H13.896V11.825H15.4934ZM71.8971 29.2126L62.2844 6.36839H62.2774H55.492H55.4849L45.8722 29.2126H52.1063L53.6613 25.5089H64.108L65.663 29.2126H71.8971ZM61.8886 20.7167H55.8736L58.8847 13.5708L61.8886 20.7167Z"]].forEach(function (c) {
      var p = document.createElementNS(ns, "path");
      p.setAttribute("fill", c[0]);
      p.setAttribute("d", c[1]);
      svg.appendChild(p);
    });
    return svg;
  }

  function buildPanel() {
    if (document.getElementById("ss-dat-rates-btn")) return;
    if (location.hostname === "mail.google.com" && !gmailGear()) return;
    GM_addStyle(
      "#ss-dat-rates-btn{display:inline-flex;align-items:center;gap:6px;position:fixed;right:16px;bottom:16px;z-index:2147483647;background:none;border:0;border-radius:4px;padding:4px 6px;cursor:pointer}" +
        "#ss-dat-rates-btn.ss-dat-in-bar{position:relative;top:0;right:auto;bottom:auto;height:36px;margin:0 8px;z-index:5;flex:0 0 auto;padding:0 6px}" +
        "#ss-dat-rates-btn .ss-dat-mark{width:56px;height:17px;display:block;flex:none}" +
        "#ss-dat-rates{display:none !important;position:fixed;right:16px;bottom:52px;z-index:2147483647;width:340px;max-height:calc(100vh - 80px);overflow:auto;background:#fff;color:#1c2430;border:1px solid #d5dbe3;border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);font:13px/1.35 Helvetica,Arial,sans-serif;padding:0}" +
        "#ss-dat-rates.ss-open{display:block !important}" +
        "#ss-dat-rates header{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-bottom:1px solid #e6ebf2}" +
        "#ss-dat-rates header strong{font-size:14px}" +
        "#ss-dat-rates .ss-x{border:0;background:#eef2f6;color:#1c2430;width:28px;height:28px;border-radius:6px;cursor:pointer;font-size:18px;line-height:28px;padding:0}" +
        "#ss-dat-rates .ss-pad{padding:10px;position:relative}" +
        "#ss-dat-rates .ss-form,#ss-dat-rates .ss-form *{font-family:'Sequel Sans',Helvetica,Arial,sans-serif}" +
        "#ss-dat-rates .ss-form{margin:0 -3px;padding:16px;border:1px solid #d5dbe3;border-radius:6px;background:#fff}" +
        "#ss-dat-rates .ss-fld{position:relative;margin-top:26px}" +
        "#ss-dat-rates .ss-fld:first-child{margin-top:0}" +
        "#ss-dat-rates .ss-fld input,#ss-dat-rates .ss-fld select{width:100%;box-sizing:border-box;height:41px;border:1px solid #9CA5AF;border-radius:4px;padding:0 11px;font-size:14px;background:#fff;color:rgba(0,0,0,.87)}" +
        "#ss-dat-rates .ss-fld input:focus,#ss-dat-rates .ss-fld select:focus{outline:none;border-color:#0046E0;box-shadow:0 0 0 1px #0046E0}" +
        "#ss-dat-rates .ss-fld label{position:absolute;left:11px;top:50%;transform:translateY(-50%);transform-origin:0 50%;font-size:14px;color:rgba(0,0,0,.6);pointer-events:none}" +
        "#ss-dat-rates .ss-fld input:focus+label,#ss-dat-rates .ss-fld input:not(:placeholder-shown)+label,#ss-dat-rates .ss-fld select+label{top:0;left:7px;padding:0 4px;background:#fff;transform:translateY(-50%) scale(.75)}" +
        "#ss-dat-rates .ss-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}" +
        "#ss-dat-rates .ss-go,#ss-dat-rates .ss-clear{border:1px solid #d5dbe3;background:#f1f3f4;color:#3c4043;border-radius:6px;padding:0 16px;font-size:14px;font-weight:500;line-height:34px;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.08)}" +
        "#ss-dat-rates .ss-go{background:#e8f0fe;border-color:#c6dafc;color:#0b57d0}" +
        "#ss-dat-rates .ss-go:hover,#ss-dat-rates .ss-clear:hover{filter:brightness(.96)}" +
        "#ss-dat-rates .ss-go:disabled{background:#f1f3f4;border-color:#e0e3e7;color:rgba(0,0,0,.38);box-shadow:none;filter:none;cursor:default}" +
        "#ss-dat-rates .ss-clear{color:rgba(0,0,0,.6)}" +
        "#ss-dat-rates .ss-status{margin:8px 0 0;color:#8a4b08}" +
        "#ss-dat-rates .ss-status:empty{display:none}" +
        "#ss-dat-rates .ss-lane{margin:8px 0;font-weight:600;padding:0 10px;display:flex;align-items:center;gap:6px}" +
        "#ss-dat-rates .ss-lane a{color:inherit;text-decoration:underline}" +
        "#ss-dat-rates .ss-pin{display:block;width:12px;height:16px;position:relative;top:-1px}" +
        "#ss-dat-rates .ss-pin svg{width:12px;height:16px;display:block}" +
        "#ss-dat-rates .ss-result{margin:8px -10px -10px}" +
        "#ss-dat-rates .ss-block{border-top:1px solid #e1e4e8}" +
        "#ss-dat-rates .ss-bh{display:flex;justify-content:space-between;align-items:center;background:#eef0f2;padding:4px 10px;font-size:12.5px}" +
        "#ss-dat-rates .ss-bl{font-weight:700;font-size:11px;letter-spacing:1px}" +
        "#ss-dat-rates .ss-bm{color:#4d5864}" +
        "#ss-dat-rates .ss-bb{padding:10px 10px 12px}" +
        "#ss-dat-rates .ss-rate{position:relative;display:flex;align-items:center}" +
        "#ss-dat-rates .ss-amt-col,#ss-dat-rates .ss-rl{width:92px;flex:none;box-sizing:border-box}" +
        "#ss-dat-rates .ss-rate .ss-amt-text{font-size:17px;font-weight:700;color:#1c2430}" +
        "#ss-dat-rates .ss-spotc .ss-amt-text{color:#0b3a82}" +
        "#ss-dat-rates .ss-spot{margin:6px 10px;color:#8a4b08}" +
        "#ss-dat-rates .ss-rpm{color:#4d5864;font-size:16px;margin-right:6px;white-space:nowrap}" +
        "#ss-dat-rates .ss-mi,#ss-dat-rates .ss-co{margin:3px 0 7px 92px;color:#4d5864;font-size:11.5px}" +
        "#ss-dat-rates .ss-co{font-size:12.5px;margin:5px 0 0 92px}" +
        "#ss-dat-rates .ss-rg{display:flex;font-size:11.5px;white-space:nowrap}" +
        "#ss-dat-rates .ss-rl{color:#4d5864}" +
        "#ss-dat-rates .ss-amt{display:inline-block}" +
        "#ss-dat-rates .ss-amt-text{cursor:pointer}" +
        "#ss-dat-rates .ss-logged-out{display:none}" +
        "#ss-dat-rates.ss-logged-out .ss-logged-out{display:block}" +
        "#ss-dat-rates.ss-logged-out .ss-form,#ss-dat-rates.ss-logged-out .ss-field,#ss-dat-rates.ss-logged-out .ss-actions,#ss-dat-rates.ss-logged-out .ss-go,#ss-dat-rates.ss-logged-out .ss-clear,#ss-dat-rates.ss-logged-out .ss-status,#ss-dat-rates.ss-logged-out .ss-result{display:none}" +
        "#ss-dat-rates .ss-out{margin:0 0 8px;color:#8a1f11;font-weight:600}" +
        "#ss-dat-rates .ss-login{width:100%;height:34px;border:0;border-radius:6px;background:#8a1f11;color:#fff;font:14px Helvetica,Arial,sans-serif;cursor:pointer}" +
        "#ss-dat-rates .ss-ac{display:none;position:absolute;left:24px;right:24px;z-index:3;margin:2px 0 0;padding:0;list-style:none;background:#fff;border:1px solid #c5ced8;border-radius:6px;max-height:176px;overflow:auto}" +
        "#ss-dat-rates .ss-ac.ss-show{display:block}" +
        "#ss-dat-rates .ss-ac li{padding:6px 8px;cursor:pointer}" +
        "#ss-dat-rates .ss-ac li.ss-on,#ss-dat-rates .ss-ac li:hover{background:#e8eef8}" +
        "#ss-dat-rates.ss-logged-out .ss-ac{display:none}"
    );

    var btn = document.createElement("button");
    btn.id = "ss-dat-rates-btn";
    btn.type = "button";
    btn.setAttribute("data-ss-version", "2026.50.2.28");
    btn.appendChild(datMark());
    btn.setAttribute("aria-label", "DAT Spot Rates");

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
    header.appendChild(el("strong", null, "DAT Spot Rate"));
    var closeBtn = el("button", { type: "button", class: "ss-x", "aria-label": "Close" }, "x");
    header.appendChild(closeBtn);
    var pad = el("div", { class: "ss-pad" });
    var form = el("div", { class: "ss-form" });
    function syncGo() {
      go.disabled = !(fromInput.value.trim() && toInput.value.trim());
    }
    function fld(tag, id, label) {
      var w = el("div", { class: "ss-fld ss-field" });
      var c = el(tag, { id: id, placeholder: " ", autocomplete: "off" });
      w.appendChild(c);
      w.appendChild(el("label", { for: id }, label));
      form.appendChild(w);
      return c;
    }
    var fromInput = fld("input", "ss-dat-from", "Origin (City, ST / ZIP)*");
    var toInput = fld("input", "ss-dat-to", "Destination (City, ST / ZIP)*");
    var equipSel = fld("select", "ss-dat-eq", "Equipment Type *");
    equipSel.appendChild(el("option", { value: "V" }, "Van"));
    equipSel.appendChild(el("option", { value: "F" }, "Flatbed"));
    equipSel.appendChild(el("option", { value: "R" }, "Reefer"));
    var actions = el("div", { class: "ss-actions" });
    var go = el("button", { type: "button", class: "ss-go", disabled: "" }, "SEARCH");
    var clearBtn = el("button", { type: "button", class: "ss-clear" }, "CLEAR");
    actions.appendChild(clearBtn);
    actions.appendChild(go);
    form.appendChild(actions);
    pad.appendChild(form);
    var status = el("p", { class: "ss-status" });
    var result = el("div", { class: "ss-result" });
    pad.appendChild(status);
    pad.appendChild(result);
    panel.appendChild(header);
    panel.appendChild(pad);

    var acSeq = 0;
    var acTimer = 0;
    var acHi = -1;
    var acList = el("ul", { class: "ss-ac" });
    function hideAc() {
      clearTimeout(acTimer);
      acSeq += 1;
      acList.classList.remove("ss-show");
    }
    ["mousedown", "click"].forEach(function (type) {
      acList.addEventListener(type, function (ev) {
        ev.preventDefault();
        var li = ev.target.closest("li");
        if (type === "mousedown" || !li) return;
        acList.ssInput.value = li.textContent;
        syncGo();
        hideAc();
        acList.ssInput.focus();
      });
    });
    [fromInput, toInput].forEach(function (input) {
      input.addEventListener("input", function () {
        syncGo();
        clearTimeout(acTimer);
        acSeq += 1;
        var term = input.value.trim();
        if (term.length < 2 || acList.ssInput !== input) acList.classList.remove("ss-show");
        if (term.length < 2) return;
        var mine = acSeq;
        acTimer = setTimeout(function () {
          citySuggestions(term).then(function (items) {
            if (mine !== acSeq) return;
            if (!items.length) return acList.classList.remove("ss-show");
            acList.textContent = "";
            items.forEach(function (label) {
              acList.appendChild(el("li", null, label));
            });
            acHi = -1;
            acList.ssInput = input;
            acList.style.top = input.getBoundingClientRect().bottom - pad.getBoundingClientRect().top + "px";
            pad.appendChild(acList);
            acList.classList.add("ss-show");
          });
        }, 250);
      });
      input.addEventListener("blur", hideAc);
      input.ssAcKey = function (ev) {
        var k = ev.key;
        var n = acList.children.length;
        if (!n || !acList.classList.contains("ss-show")) return false;
        if (k === "ArrowDown" || k === "ArrowUp") {
          acHi = Math.max(-1, Math.min(n - 1, acHi + (k === "ArrowDown" ? 1 : -1)));
          for (var i = 0; i < n; i++) acList.children[i].classList.toggle("ss-on", i === acHi);
        } else if (k === "Escape") {
          hideAc();
        } else if (acHi >= 0 && (k === "Enter" || ev.keyCode === 13)) {
          input.value = acList.children[acHi].textContent;
          hideAc();
        } else {
          return false;
        }
        ev.preventDefault();
        ev.stopPropagation();
        return true;
      };
    });

    function openPanel() {
      if (btn.classList.contains("ss-dat-in-bar")) {
        var box = btn.getBoundingClientRect();
        panel.style.top = Math.round(box.bottom + 8) + "px";
        panel.style.left = Math.max(8, Math.min(innerWidth - 350, Math.round(box.left + box.width / 2 - 171))) + "px";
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
      hideAc();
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
          syncGo();
        },
        function (err) {
          status.textContent = err && err.message ? err.message : String(err);
          if (isFlaggedLoggedOut()) renderLoggedOutUI(panel);
          syncGo();
        }
      );
    }
    go.addEventListener("click", runLookup);
    clearBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      hideAc();
      panel.querySelector("#ss-dat-from").value = "";
      panel.querySelector("#ss-dat-to").value = "";
      panel.querySelector("#ss-dat-eq").value = "V";
      syncGo();
      status.textContent = "";
      result.textContent = "";
      panel.querySelector("#ss-dat-from").focus();
    });
    ["keydown", "keyup", "keypress"].forEach(function (type) {
      ["#ss-dat-from", "#ss-dat-to"].forEach(function (sel) {
        panel.querySelector(sel).addEventListener(type, function (ev) {
          if (type === "keyup") syncGo();
          if (type === "keydown" && this.ssAcKey && this.ssAcKey(ev)) return;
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
      gqlPost(
        rec,
        {
          operationName: "GetLocationSuggestions",
          variables: { lookupTerm: "Sacramento" },
          query: LOCATION_QUERY,
        },
        {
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
        }
      );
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
    if (location.hostname !== "mail.google.com") return;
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
