// ==UserScript==
// @name         Gmail Highway Carrier411 MC badges
// @name:en      Broker Defender
// @namespace    shipsierra.highway.gmail
// @version      2026.53.2.11
// @description  Broker Defender: Highway and Carrier411 carrier checks in Gmail.
// @author       Ivan Karpenko
// @copyright    2026, ShipSierra.com (Ivan Karpenko)
// @license      Proprietary. Copyright (c) 2026 ShipSierra.com. All rights reserved. Copying or redistribution is not allowed.
// @homepageURL  https://github.com/PjSkip/TamperMonkeyScripts
// @updateURL    https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/GmailHighwayCarrier411MCBadges.user.js
// @downloadURL  https://raw.githubusercontent.com/PjSkip/TamperMonkeyScripts/main/GmailHighwayCarrier411MCBadges.user.js
// @match        https://mail.google.com/*
// @match        https://www.carrier411.com/*
// @match        https://carrier411.com/*
// @match        https://highway.com/broker/*
// @match        https://*.highway.com/broker/*
// @connect      highway.com
// @connect      www.carrier411.com
// @connect      carrier411.com
// @grant        GM_xmlhttpRequest
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @grant        GM_setClipboard
// @grant        GM_addValueChangeListener
// @run-at       document-idle
// ==/UserScript==

/**
 * Copyright (c) 2026 ShipSierra.com. All rights reserved.
 * Developer: Ivan Karpenko.
 * Copying, modification, or redistribution of this source is not allowed.
 */

(function () {
  'use strict';
  var CACHE_KEY = 'hwy_mc_cache_v10';
  var C411_CACHE_KEY = 'c411_fg_cache_v9';
  var C411_CLAIM_KEY = 'c411_claim_v1';
  var SETTINGS_KEY = 'hwy_c411_badge_settings_v3';
  var SCRIPT_VERSION = '2026.53.2.11';
  var SCRIPT_TITLE = 'Broker Defender';
  var ORG_MC_KEY = 'ss_org_mc';
  var ORG_MC_NEED_KEY = 'ss_org_mc_need';
  var NOTES_VER_KEY = 'ss_notes_seen';
  var CACHE_VER_KEY = 'ss_hwy_cache_ver';
  var ADDR_MC_KEY = 'ss_addr_mc_v2';
  var SESSION_HWY_KEY = 'ss_session_hwy';
  var SESSION_C411_KEY = 'ss_session_c411';
  var C411_HOME_URL = 'https://www.carrier411.com/manager/mycarriers.cfm';
  // Email threads remember their MC today and the 6 days before. The limit only keeps the saved list small.
  var MC_DAYS = 7;
  var MC_MAX = 5000;
  var ORG_MC_WHY = 'So your own company is never checked as a carrier.';
  var STAR_PATH = 'M93.1,181.1c1.4,1.2,3.5,1,4.7-.5h.1c0-.1,10.6-13,10.6-13v-.2c1.1-1.2,1-3-.2-4.1-1.2-1.1-3.1-1-4.2.2l-11.4,12.6h-.1c-1.2,1.6-1,3.7.4,4.9h0Z M132.8,143.1c.9-.7,1-2,.4-2.9-.7-.9-2-1.1-2.9-.4-4.6,3.4-8.9,7.1-13.1,10.9,0,0,0,0,0,0-1,1-1,2.6,0,3.6,1,1,2.6,1,3.6,0h0c3.8-4,7.9-7.7,12.1-11.2h0Z M144.4,132.7c.3,0,1.1-.9,1.3-1.1.6-.4,1.1-.9,1.7-1.3,1-.8,2-1.6,3-2.3,2.2-1.6,4.4-3.1,6.8-4.5.8-.4,1.6-1.2,1.1-2.1-.3-.6-1.1-.9-1.7-.5-5,2.7-9.8,5.8-14.3,9.3,0,0,0,0,0,0-.7.6-.8,1.7-.2,2.4s1.7.8,2.4.2h0s0,0,0,0Z M169.6,115.5h0c1.3-.9,2.6-1.8,3.9-2.7.7-.4,1.3-.9,2-1.3.6-.3,1.3-.7,1.8-1.2,0,0,.1-.2.1-.3s0-.2-.2-.4c0,0-.1-.2-.2-.2-.1,0-.2,0-.4,0-.7.2-1.3.6-2,1-.7.4-1.4.8-2.1,1.2-1.4.8-2.7,1.7-4.1,2.5-.4.3-.5.8-.2,1.2.3.4.8.5,1.2.2h0,0Z M21.2,132.3l-3.7,15h-4.8l-1.4-6.5c0-.1,0-.3-.1-.6s-.1-.6-.2-1-.1-.8-.2-1.1-.1-.7-.1-.9c0,.2,0,.6-.1.9s-.1.7-.2,1.1-.1.7-.2,1-.1.5-.1.6l-1.4,6.5H3.7l-3.7-15h3.9l1.6,7.5c0,.2,0,.4.2.8s.2.7.2,1.1.2.8.2,1.2.1.7.2.9c0-.4.1-.9.2-1.4,0-.5.2-1.1.3-1.6s.2-1.1.3-1.6.2-.9.3-1.2l1.3-5.7h3.8l1.3,5.7c0,.3.2.7.3,1.2s.2,1,.3,1.6.2,1.1.3,1.7.2,1,.2,1.4c0-.3.1-.8.2-1.3s.2-1,.3-1.5.2-.9.2-1.1l1.7-7.5h3.9,0Z M242.4,147.3h-8.9v-15h8.9v3.2h-4.9v2.4h4.5v3.2h-4.5v2.8h4.9v3.3h0Z M153.6,80.8c-.2,0-.4.2-.6.2-1.5.1-2.8,0-3.9-.2,0,0,0,0,0,0-1.8-.8-3.2-2.4-3.9-3.2,0,0-.2-.2-.2-.2l-.5-.7c-.9-1.2-1.8-2.4-2.7-3.6-.8-1-1.5-2-2.3-2.9-3.1-3.6-6.3-6.6-9.6-7.8,0-3.7,0-7.4,0-11.2h.3c.4.3.6.7,1,.9.9.8,1.8,1.7,2.9,2.2,1.1.6,2.5,0,3.4-.9.8-.9.9-2,.1-3.2-2.5-4.3-5-8.7-7.5-13-.6-1.1-1.5-1.8-2.7-1.9-1.2,0-2.1.8-2.7,1.9-2.5,4.3-5,8.7-7.5,13-.7,1.2-.7,2.3.1,3.2.8,1,2.2,1.5,3.4.9,1.1-.6,2-1.4,2.9-2.2.4-.2.6-.6,1-1h.3c0,3.9,0,7.6,0,11.3-3.3,1.2-6.5,4.2-9.6,7.8-.8.9-1.6,1.9-2.3,2.9-.9,1.2-1.8,2.4-2.7,3.6l-.5.7s0,.2-.2.2c-.6.9-2,2.4-3.9,3.2,0,0,0,0,0,0-1.1.2-2.4.3-3.9.2-.2,0-.4-.2-.6-.2-3.1-1.4-4.4-5.2-2.9-8.2l2.4-4.9,1.4-2.9,1.4-2.9,18.4-38.6c.3-.6.7-1.2,1.1-1.7,1.2-1.2,2.7-1.9,4.4-1.9h.3c1.7,0,3.2.7,4.4,1.9.5.5.8,1,1.1,1.7l18.4,38.6,1.4,2.9,1.4,2.9,2.4,4.9c1.5,3.1.2,6.8-2.9,8.2h0,0Z M101,197.9c.2,0,.4-.2.6-.2,1.5-.1,2.8,0,3.9.2,0,0,0,0,0,0,1.8.8,3.2,2.4,3.9,3.2,0,0,.2.2.2.2l.5.7c.9,1.2,1.8,2.4,2.7,3.6.8,1,1.5,2,2.3,2.9,3.1,3.6,6.3,6.6,9.6,7.8,0,3.7,0,7.4,0,11.2h-.3c-.4-.3-.6-.7-1-.9-.9-.8-1.8-1.7-2.9-2.2-1.1-.6-2.5,0-3.4.9-.8.9-.9,2-.1,3.2,2.5,4.3,5,8.7,7.5,13,.6,1.1,1.5,1.8,2.7,1.9,1.2,0,2.1-.8,2.7-1.9,2.5-4.3,5-8.7,7.5-13,.7-1.2.7-2.3-.1-3.2-.9-1-2.2-1.5-3.4-.9-1.1.6-2,1.4-2.9,2.2-.4.2-.6.6-1,1h-.3c0-3.9,0-7.6,0-11.3,3.3-1.2,6.5-4.2,9.6-7.8.8-.9,1.6-1.9,2.3-2.9.9-1.2,1.8-2.4,2.7-3.6l.5-.7s0-.2.2-.2c.6-.9,2-2.4,3.9-3.2,0,0,0,0,0,0,1.1-.2,2.4-.3,3.9-.2.2,0,.4.2.6.2,3.1,1.4,4.4,5.2,2.9,8.2l-2.4,4.9-1.4,2.9-1.4,2.9-18.4,38.6c-.3.6-.7,1.2-1.1,1.7-1.2,1.2-2.7,1.9-4.4,1.9h-.3c-1.7,0-3.2-.7-4.4-1.9-.5-.5-.8-1-1.1-1.7l-18.4-38.6-1.4-2.9-1.4-2.9-2.4-4.9c-1.5-3.1-.2-6.8,2.9-8.2h0Z M184.4,134.7c-.2-.2-.4-.4-.6-.6-2.1-2.4-1.7-5.7-.2-8.3,0,0,.1-.2.1-.2l.4-.8c.7-1.3,1.4-2.7,2.1-4,.6-1.1,1.2-2.2,1.7-3.4,1.9-4.3,3.2-8.5,2.9-12,3.4-1.6,6.7-3.2,10.2-4.8l.2.2c-.2.5-.4.9-.5,1.3-.3,1.2-.7,2.4-.8,3.6,0,1.3,1,2.3,2.2,2.7,1.1.3,2.2,0,2.9-1.3,2.8-4.1,5.7-8.3,8.5-12.4.7-1,1-2.1.5-3.3-.6-1.1-1.6-1.5-2.9-1.6-5-.4-10-.8-15-1.2-1.4-.1-2.4.4-2.8,1.5-.5,1.2-.4,2.7.6,3.4,1,.7,2.1,1.2,3.2,1.6.4.2.8.3,1.3.4v.3c-3.4,1.6-6.7,3.3-10.1,4.9-2.5-2.4-6.6-4.1-11.1-5.3-1.2-.3-2.4-.6-3.7-.8-1.4-.3-2.9-.6-4.4-.9l-.8-.2s-.2,0-.2,0c-1.1-.2-3.1-.8-4.6-2.1,0,0,0,0,0,0-.7-.9-1.3-2-1.8-3.4,0-.2,0-.4,0-.7,0-3.4,2.8-6.2,6.2-6.2h54.7c.7,0,1.4.1,2,.3,1.5.6,2.9,1.7,3.6,3.2,0,0,0,0,0,.1,0,0,0,0,0,.1.7,1.5.8,3.2.2,4.8-.2.6-.6,1.2-1,1.7l-26.9,33.3-2,2.5-2,2.5-3.4,4.3c-2.1,2.6-6.1,3-8.6.8h0Z M65.1,113.6c-.4-1.6-.9-3.3-1.1-4.9,0-.4.1-3.2-.2-3.3-3.4-1.6-6.8-3.1-10.2-4.8l-.2.2c.2.5.4.9.5,1.3.3,1.2.7,2.4.8,3.6,0,1.3-1,2.3-2.2,2.7-1.1.3-2.2,0-2.9-1.3-2.8-4.2-5.7-8.3-8.5-12.4-.7-1-1-2.1-.5-3.2.6-1.1,1.6-1.5,2.9-1.6,5-.4,10-.8,15-1.2,1.4-.1,2.4.4,2.8,1.5.5,1.2.4,2.7-.7,3.4-1,.7-2.1,1.2-3.2,1.6-.4.2-.8.3-1.3.4v.3c3.4,1.6,6.7,3.3,10.1,4.9,2.5-2.4,6.6-4.1,11.1-5.3,1.2-.3,2.4-.6,3.7-.8,1.4-.3,2.9-.6,4.4-.9l.8-.2s.2,0,.2,0c1.1-.2,3.1-.8,4.6-2.1,0,0,0,0,0,0,.7-.9,1.3-2,1.8-3.4,0-.2,0-.4,0-.6,0-3.4-2.8-6.2-6.2-6.2h-54.7c-.7,0-1.4.1-2,.3-1.5.5-2.9,1.7-3.6,3.2,0,0,0,0,0,.1,0,0,0,0,0,.1-.7,1.5-.8,3.2-.2,4.8.2.6.6,1.2,1,1.7,4.7,5.6,9.2,11.4,13.8,17.1,3.2,4,6.5,7.9,9.8,11.9,1.6,1.9,3.3,3.9,5.2,5.7,4.2-1.7,8.4-3.6,12.5-5.7-1.5-2-2.7-4.2-3.3-6.7h0Z M187.3,98.7c-1.5.7-3,1.4-4.6,2.1-3.9,1.8-7.8,3.4-11.7,5.1-5.6,2.3-11.1,4.6-16.8,6.7-6.5,2.4-13.1,4.8-19.7,6.8-6.8,2.1-13.6,4.1-20.6,5.6-6.4,1.4-12.8,2.5-19.4,2.9-7.3.5-15.7.5-22-3.7-1.6-1.1-3-2.4-4.2-3.9-4.1,2.1-8.3,4-12.5,5.7,3.7,3.7,7.8,6.8,12.7,8.5,5.8,2,12.1,1.8,18.2,1.3,13.3-1.2,26.4-4.2,39.1-8.4,21.5-7.3,42.2-16.7,62.7-26.6l-1.3-2.2h0Z M70.3,143.9c.2.1.3.3.5.4.8,1.3,1.3,2.5,1.5,3.6,0,0,0,0,0,0,0,2-.8,4-1.3,4.9,0,0-.1.2-.1.2l-.4.8c-.7,1.3-1.4,2.7-2.1,4-.6,1.1-1.2,2.2-1.7,3.4-1.9,4.3-3.2,8.5-2.9,12-3.4,1.6-6.7,3.1-10.2,4.8l-.2-.2c.2-.5.4-.9.5-1.3.3-1.2.7-2.4.8-3.6,0-1.3-1-2.3-2.2-2.7-1.1-.3-2.2,0-3,1.3-2.8,4.1-5.7,8.3-8.5,12.4-.7,1-1,2.1-.5,3.3.6,1.1,1.6,1.5,2.9,1.6,5,.4,10,.8,15,1.2,1.4.1,2.4-.4,2.8-1.5.5-1.2.4-2.7-.7-3.4-1-.7-2.1-1.2-3.2-1.6-.4-.2-.8-.3-1.3-.4v-.3c3.4-1.6,6.7-3.3,10.1-4.9,2.5,2.4,6.6,4.1,11.1,5.3,1.2.3,2.4.6,3.7.8,1.4.3,2.9.6,4.4.9l.8.2s.2,0,.2,0c1.1.2,3.1.8,4.6,2.1,0,0,0,0,0,0,.7.9,1.3,2,1.8,3.4,0,.2,0,.4,0,.6,0,3.4-2.8,6.2-6.2,6.2h-54.7c-.7,0-1.4-.1-2-.3-1.5-.6-2.9-1.7-3.6-3.2,0,0,0-.1,0-.1,0,0,0,0,0-.1-.7-1.5-.8-3.2-.2-4.8.2-.6.6-1.2,1-1.7l26.9-33.3,2-2.5,2-2.5,3.5-4.3c2.1-2.7,6.1-3.1,8.7-.9h0s0,0,0,0Z M228.2,193.8s0,0,0,.1c0,0,0,.1,0,.1-.7,1.5-2,2.6-3.6,3.2-.6.2-1.3.3-2,.3h-54.8c-7,0-13.3-4.3-17.3-9.8-4.7-6.5-7.5-15.5-7.2-23.5.5-17.4,13.8-32.9,26.1-44.1,6.8-6.1,14.3-11.3,22.5-15.3.6.4.6,1.3.2,1.8-.4.6-1,.9-1.6,1.3-9.8,5.6-18.6,12.9-25.9,21.6-6.8,8.1-13.3,17.3-15.2,27.9-1.9,10.2,5.4,20.4,14.3,24.8,1.8.9,3.8,1.5,5.8,1.7,3.6.5,7.2-.2,10.5-1.4,1.7-.6,3.3-1.4,4.8-2.2.4-.2,3.4-2.6,3.6-2.5,3.4,1.6,6.7,3.2,10.1,4.9v.3c-.5.2-1,.2-1.4.4-1.1.5-2.3.9-3.2,1.6-1,.8-1.2,2.2-.6,3.4.5,1.1,1.4,1.6,2.8,1.5,5-.4,10-.8,15-1.2,1.2,0,2.3-.6,2.9-1.6.5-1.1.2-2.2-.6-3.2-2.8-4.1-5.7-8.3-8.5-12.4-.8-1.2-1.8-1.6-2.9-1.3-1.2.3-2.3,1.4-2.2,2.6,0,1.2.4,2.4.8,3.6,0,.4.3.8.5,1.3l-.2.2c-3.4-1.6-6.8-3.1-10.2-4.8.4-3.5-1-7.7-2.9-12-1-2.4-2.2-4.6-3.4-6.9s-2.5-4.5-2-7.1c1.1-4.8,7.4-6.4,10.5-2.5l3.5,4.3,2,2.5,2,2.5,26.9,33.2c.4.5.8,1.1,1,1.7.6,1.5.5,3.3-.2,4.8h0Z';
  var HWY_FAIL_REPLY =
    'Hello,\n\nThanks for your interest in this load.\n\nUnfortunately, you do not pass our Highway.com requirements, so we are unable to proceed.\n\nWe appreciate you reaching out.\n\nBest regards,';
  var RELEASE_NOTES =
    '\u2022 New name: Broker Defender.\n\u2022 New bar in Gmail\u2019s toolbar. Always in the same spot.\n\u2022 Highway and Carrier411 each have their own box.\n\u2022 No carrier in the email? Type an MC in the bar.\n\u2022 Can\u2019t Verify: free emails like Gmail, unless it\u2019s the exact one on Highway. Call to confirm.\n\u2022 A truck VIN or plate in the email is checked on Highway. Turn it on in the menu.\n\u2022 The copied image looks just like the bar.\n\u2022 P. Pass: hover over it to see why.\n\u2022 Email \u2713: same address as on Highway. Domain \u2713: same domain only.\n\u2022 The carrier stays with its email thread for 7 days.\n\u2022 New menu. Every result can be turned off.';
  var HWY_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAHGSURBVHgB7ZZNTsJQEMdnWqWwqwsjyx5BtxJjOQF6AnoDuYF4MkgMuhRPQNlh3LCyBdOOry2B8j4LYWd/m5fMTOf937yPKUBNzX8HTQHRpD1EpGfOPG3eft2UDfHb1YwNXtlGhC+tzmIIGiwwKUTqC0aCucT2KSRHegIDWgHRa9sHblWFKgh5UwqijQDcTY7jBICdBgpPCBVE5RPY+iooBUSjtoeAfZmPEpwK8xMuFal8GrkuHCoAGuCrXLaVCJPZkExlsdk2rBwngEMFIKTK0jU638JkiWWrKpDRU88jYT25vE7R+gA1ocLuqT5g29Zt3S3GvP1MFpwgDgwPhAcHgjY9sGHM26VbwA7fPZwYtqC+7DAKAtjLF8ARKzSRHcYfp+WDSYD05TsRtuRg7211fvcdmoGeUO0iVmJ0QYOzWl1gd7m9MfuHsAEBGLAofZRdw4zonS2A9AuIG80BG4bbfGVnlfKfr39Dla8Zx7q3oJiQa1BbAcrGU4Lt17JcPsGf+0grgm9QuwqoG0/54xDMQcaYcoPKBegaD5d8bowBrBCza1BFBTSNZz+3eXVphSqVG5RV5E2Nfy4bQmNEBZEbelBTU8P4A46qjYFyL5/4AAAAAElFTkSuQmCC';
  var C411_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAC1UlEQVR4nMSWTUwTQRTHZ5cWqkAopAoVFA2CihEwaow1ICSGg0D0oKLx4MFEL3Iw4SAYY4gQ4sfJePOgXvwIEBWDMR4Uw4cGjdHwWTCBgBJaU8XWUtvd7vp/W7M0bS3hsOs7/Dp9b2by/pl5b9ZQd+sUY2xi1s7+bUFRjvJIbCnLz9oE8kxjM3yeG8cPx3Mxw6FMOSUNn/83aE23gmvSc0D3ghu0fx0FjXxixFr7LPm1VxA/LAZFcNv6ErDlxDUw2ZQaMcfrIx2tbc1gz3A3bcovbqu5Au5AS2nMgBAQwMrt1WD9wQvgT28AvN7eC844f4A5Gcng6ard4LqsdPBqB+l4NvAUTOATdFJQFifc1dgNTjt/gYdbO0DB71ejkt+rju+erwVL8rPBo601oMvjYrrcoqgCCIp0cyqLq5V/FG560E9+iWqCNxrJLfgolkD5ZaaZwK7+IVVBedF+sK33vi4KuOgS5qjzZJqzVMebiTkwxUBTZUVfqBPJEs0szKWZVbZC0PGdTiV1BdWKLMvsf1Uyp+KvyXLMxaFTsVrSGNU8jc0ppsUNlOT1OAMuLKMg5SITR78Mqf4jtnyw8+2Ymlgor2yLGaw/VgG2vfwA7tycCzrm6cx4TpdKNsjKnQkI1GdKt5SDeavpJbIV7FMnXay1gdMO6j/vxmYUH2UmiKT1Sc8gWLO3GPT4PGDnQDtoMq5keigI9byGQ01gxdbKiPCUc1Id3z5HtT00+Q3sG5kCC9dawNKiDeqcszfPgEmJdJdkpVq076YuN2WUkWqJGS67RG+ZOTkDPL7nJLhj4y6wwEp1Oz47Ar6fGADv9d4BA8orEm7aK5CjqtS9MA82P6JXbHD6U0RUFMSYGxk4Y0y/vgpeDb8Abzy/AgbEAFu+SVGLtFcgKR3x8uNGsM/+GkwyGJdcFhTiRaWwL1ftFTQ8rGN0Wz6y5ZskcHGieauoB2uu4A8AAAD//1ZDwTcAAAAGSURBVAMARiLtUypmc+4AAAAASUVORK5CYII=';
  var SET_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAd4klEQVR42u2cd5yV1bnvv2u9726z95Q9jQFGGaQozUbHRPAoehMJFgTJTWzR2BLRaM4xtjOMmkuiNyfXSDzJTTQxGJKIaXotETwwIiOgYA0RKQMMZQpT955d3rLW/WOXKQxNMcn93P0b9oeZXd613udZT/utZ23IIYcccsghhxxyyCGHHHLIIYcccsghhxxyyCGHHHLIIYcccsghhxxyyCGHEw7xzzQXrTWLFy8WW7ZsEQBjx44VW7Zs0StWrHABtNZiwYIF8v9lga9YsUIB+p9iMlprMX/+fGPmzJnm/68WYP4jhJ5ZxUIIF3Azr02dOnVQQ0ND4ZmTJo1qb2sRZ4w/Y0xzW9uGPzz77OsA11xzTUVjY+PUhJNwvdIrAFxcwMAwDHBTl3JdFwxSz9EzQmYgA8AwSLoxLNfFMAx8mBiGgeu6ODjp58GHL3399DWs1FUMrwGu0Xv66QuDQeo6Li5G+kmttRBC2BdccMEbd999dyTtffTfVQHz5883egt96tSpg0aMGH1uWVnJuWVlJZPLBw06tThcFCovLzf9/gAlJaW89OILXbt37Dht06ZNB4YNG/bMAw/cf77jukghEEKg0QgECAlaZ26WtIL7Kx8NKFwMYZIn/fiED4XC0haOdhEIPNKDBxOlFXEdJ6EsJAIpJVopNALZ/9ro1Hg6NW5qrNTcdFralpXkpz/9yRLg3urqaqOmpsb5eylAaq0RQrj19fX+h5cs+WJpOHz5KcOHXzxm7NiikSNHEA6H8Xg8CEBp3GQyicdjqpGjRhVMmzZt/KZNmw5UVFSMGjFipAso4FPHgo/tHayMvsEHsS3ssxuJ2N2Y0qTUKOIUXxWTg2cyNTSRQgpOhAwcwAwEguUAs2bNoqam5rN3QfPnzzdWrFjhCiE499xzv/jM8uU1V1x22aSJZ59FuLgErV1lWbbq7o5Jx7GFUi5aC0MpRSgUkkJI/frrr0cAXO1aSikjkUwIQxrHpQBHuwRlHg4Of2h/kadalrMp+g6ddhQBGMJIWRLgaoXCxRQmlf7BfDE8mxvLr2Zs4FSSbhKlFYYw0McQSzPWaBiGltIwtNb23ysGiHTUd0tLh466+pqF3519wQXzp0+fTigUVPF4XLe1HZSu60oQUgiBlBm/LVFKIYTQoVBIlpWF8wFQSCklhjSQ8tjl72qXoCePD2J/4+49NazuWIepJXlGHqXe4l5OJDPxlCq01rTaHfzkwC/5Xeuf+ObgG/i3wd/EixdLWUhx7HOQUmIYEtHPL34mKV11dbUUQmghpL5kzpwb/seSxW/e853vzJ99wfmuEKiWloMyEokaSmkhpURKQc+0+vhvVVBQyJgxE0an5H/8abOrXfymn+fanueiLVdQ215H2Cgk3wxlX089FCr9cLWLo11cFB5hUuIpxlUuNbsf4fJt19LsHMQnvSitjls26rPOgqqrq+VDDz2ktNbeW7/5jce/fOWVN06aNAmlXKe1rc1UygFxaBBLmSsgRB8pe71eOiMRBfR8Rhyf8JcdXMHNO+4iQIAiswBHu8eetaFxtINEUu4pY2XbGi6zruYPpz5NuVmKrW3k8axj1VcF8kQL/8EHH1RKqeBdd9310jduueXGKVOmOIlEQkciUdN1XaSUAwq/1x1n/abWGo/HQywadVNW0cdIji58w8/KjjV8c+fdBEUQjzSPS/j9FWFrm1KzhM3R9/najkUkdTKd5Rx7XdU/dJ1ABWhRU1OjtNbBu+6864VFi247/5RTqpxYLGomEnGhtcJID54R8GE1kL4hpRQej8Gw4Sefml75eqAg1/96Go1Hemi0m1m06x6kkphCfiKXIRCYwsj6+4wSVrbXsmT/Y3ilF6XUUe6plwH0m4N5ooqrxYsXi7q62Xmnn376nxctuv280tISJ5GwzEQiiRS9lq+WfYR8JIZEa41hePD5/OUDrZfeN51Oc9M3qfEaBo/sf5ydsd2UekpwtPOJhG9rh3Ynild6Ccq8rEsqMYt4ovEpLg9fzBl540m6SSTykNrjEAU47om3gMWLFxs1NTVqyNAhP/nGrbecX1ZWYltW0kwk4vSdT2YJi14PmX70/rtHqKZpYFmWPaCABrhZhcInvWyNbee3B/9IoVHwKYRvU+4p5ZHhi7kwPIu4SiDTxZ8hDLqdGEubnszOQxxDcJJSnFgLmDlzpllTU+PMvfTSf7/l5pu/WlJSbHd0dHr6rlB9HLyfRvRK74QAV2l5HNaIMATPtT1Pq91GqVn8ify+FJKYG+fRU2qYUzybayuu5MzN/0LEiWAKE1e75MsQr3asZmdiN8O9J2Np6+gBuV/6bJ6AIsu5+uqrL7vmmqtrpk6d5nR1dZqFhYX9fHp/19I73Tz0edd1IV36e70evB7TATCkOKoVGMLAdm1Wdb6ephmOn3g0hclBu5WvD76KOcWzAdgUeZ+IE+1TgJnSpNlqpbarjlPKh6EclaohhPjsybh0xuNefPHF413lPhWJRPWyZ54xvB5T2LaFYZjodEaTMTulVIaD6qME0plEJtDl54fShRhCSoPOrkhpml/RR86xNT7hZUdyFzsS9fiEd8DgKBBIIXEHsAxDSKJuNxOCY/jusPvQaPYnG7lh2x24uHgw+ihVABu7N3MdXz6sW0zNQQ+Yhn5SBYiamhpWr15t/vDxpcukN6/oh4//2O1qbzVM00O4tJSCgiKU61K/cwdev5+y0nK8fl+vyYjMP9AaaUi2bd3KFZddxrx5lxOJdGIYHmEYBkMHDxmhlBJP/OcT6qhlvwG7k3vocLoIijxUv9In49vjboJ8I9QnjRQIlE4RaEtHfp9CswCN5vad93HAaqLYDPeJJxqNKUx2JnahVIqe+LvQ0TNnzjTWrl3r/PCHj/3g8xdcdGa4tMx56Y/PmT7Tw7CRozhn1vlYySTKcfjTc79BAmdPmUrVyFFYtoXEAJFSgtYKn9fHjm1bMbTi5ptvwjQ9DBpUgRACn89LKBR0hBD8+Iknjho/AA66bTjaOWQ1CgRJnWSwt4IJeWOo7axDoZDIbGBtsQ/ycNW9TMufBMDj+3/O860vU+YpPSSYa60xkLSrTuI6nmVW+wfj3m5WSvPTZUEzZ840a2trndmzZy8Yf/akOwZXnuysWfWq2dLYhC8Q5IyJU4hEukhaFknLwrEdHMfBsm2SySRWwiJpJUgmkySTCSzLojvWzYa6N7js0ksJBAJ0d0ewrDjJZJxkMolSShyuAhvIxVjaPoKL8vHrU3/C78b8nIer7qXD6UQKiSkMOpxOLgyfx51DbwXg3egH1Ox+lLBZNKC7ylqUslOB/rDZtTgsGSGP1+/X1tY6X5o9e3jl8JE/Hj3udPXXD9+Xe+t34PF6mDRjBqbHzPjvviSX6EnUhMgEKo3fH2Drhx9QUVrMhRddSFdXF6ZpIEQqp5ZSZm/KMMQRC7AMgiIvQ6f1EVQqw4KgkQfADRVf5e7KRbTabbhaUewJ86MRSzCEpFvFuHX7v2Fr+7DMp0Cg0OTJAF7hOaaKWH0KKkLU1NQwf/58I1Q++JlJU2eUdra38s76Oiml5NTx46k8aRjJZDLLVArZU1CJdNDVgmyxZBgmse4of31vM9dcfRWGNA5ZIUKIXgtIHjELEmkjGeQtwyf7ZkCalLtIKIt5W65lW3wnAA9V3cPXK66iKdHAf5zyIKf4hyEQLN79CG9H36XACB129SNSlEeZWUJA+g//viOIXB6P3xdCKNvV3ztj8tQZ/mDQWf/GWplMJCgqLuXMSdOIxbr70sRap3aIeqWZmZVrejz4fD5e+8vLTJs6mWnTphKNRtKfF+n40N+ExRFTUCFSO1aneKso8xRja6ePP1ZoAtLPzsRurvzoehqtZgC+P7yaJ0/7CfNLLwHgxbaVPLH/SUrT1zhSsebgMCZwKghxSMAf0E3KT6CAjN+fM2fOnJFjxn178EnDnA/f3Ww27WvA9HiYPONzqdUmenJgrXWWIxFCY5gmfr+fQF4eXq+PzrY2fv+b5ZQVhlh02zeIRruR0ugjZCH659T6iFWwQGBpm0GeMibkjSWRrlz7k3Rhs5CPYttZ+NENRNwoQSOPr1V8BYXigNXE7TvuxSf9HJ3e0ZjC4Jz8KT37COLItYo8oj0cxu+vWbPGnTt37pDSwUP/96jTxumm/Xvlh+9sAq0ZPXYc5YMqsBKJnlzaMPD5/fj9fqQhkVISi0ao37GdjXVvsOrF53nr9dXMPu9zfP/7S3AcF8tKorXqV6DpPlRGbyKrr//vReChEFLwpfBFuLgD0gO2dig2i1jftYmrt95KUlkoncqG7tz5APuSBwhI32FXdEbYCZXklEAV54Sm4Cr3mNJQpZzjU8CWLVuEEEKH8oueOnvy9MFCSLXhjdelchyKSss5a/J0XKXID+WTF8hLFTJdXdRv+5iNb67jYEszyUSCAw27aNmzg6ElBZz3+Wl89SsLGTtmDK+88goffPD+MVWP8ig8UOo9qY6EL4UvYnTeCOJuAnkYJZR6inmh9S/cs+shutwIP298hj+3vkzYU3RU+sIQBlEVY2HJ5YQ9RVjaOsYKWB97HTBz5kxzxYoVzpy5c++cMHHyRcH8Amdd7WrTSSYoLC7mjImT6exsp7nxAK0Hm+lobcVKJgj4fZSWlDBu9HAqwvkMGTqUyspKkskEUkp8fh9+X4BwOMzYsWMJBAIo1+mVRcg+fr3nD9mvshSHdEBIkSq0is0wiyq+zq077yYgAqgBfLmtHco8pTzVuJwX21bSareRf6Sgm52dJO7GGRkYztfLvoqjnGz7SX8L7a8UKT3HpoAMz3PttV+fYSt7SVdHu1u3ttY4sLeByspKuro6eevNNzANSXlZKaOqhnPy56ZSXlaOz+cjaSWxkjYbujagtSYcDlNUVEg4XExeXhDTNFHKwbYtbDvZJ3hn3Yvuv1t7FBIufbOGMLCUxTVlX+bFjlW80vYaJWZ4wICqUASkn4N2Kx7hOepoIv2TIMnDJ91DmbeUuBPH7FdgHc4a+j9tHoHf10uXLq347W9/t7yktNT73tvrlWmYYsb0qYwefSojTqli8OAhBEMhbNumra2Vg60HaW5uwjBNCgvDjBw5ikg0ysgRIxg7bhyRSASlFJaVxLKSCJEJtLJX8O2bOh5uB0xrccjN9F51Go2JYGnV9/hC4kp2xnZTZBYcVgmeY8jjBQJDGDTZzdx/0l1cXjyHuJPAEPKYGd/+gX1ABcyaNcuora11vnHbbf/r0f/5yLCVf3nVOedzM8wzzjgTKQWdnREaGvbw0cdbiXXH8Xq9lJYWM7zqFMrKylIuRSm8Ph/mh+8Ti8WIRqNYloWUsldpnimmRB+3kinSDjfrlNJ6fj9kR0yniD1LOQz1DuZ3I59k/ravsSNeT4kZxtHuIcI+mvANYeBql2anhW8NuYXqof9Kwk1iSHlIoO9tjcfNBWVcz8QpUy5ZuGDBgnh3zJk8ZYo5bdoMOjs7WbduLdFojIqKCsaOGUtFxSDy8vKQ0sC2bRzHRSmVUoDHg98fIJAXJBQKYRhGvw2J3pVtqnpWSpNMWgNW8kof/ib7K0JrjSEkCTfBmMAoXh7zW26u/zYr29eQL/Pxp7OcTAfb4Va8THfcdTpd+E0fj1bVcEfFTSRdK12tiGPaKDpcO7TZP+VcvHixmjNnztC5l1zyn16vj61bP5Lz5s2nvb0dr9fL7NkXEgyGUMqlu7ubaDRCR0cHlmXjODaOk+J+bNvB6/Wxfft22tvbSSTiJBLxtAXIQ6gEKSWu6xIMBhk+vCr9ev9Zqz7Cz5T1A1lBD1lmkFAJTvIM5c+jl7G06Ul+3PgkexJ78QkvfuFPNWX16sbQOuWWbG0Tc1P+fVb4HP596LeZGppIwk1kY8GR2iAH3LFzj0BHp1NOdfsdd3xv2vRpg9fWrnWvvuorhpAGfr+PlpZmGhsbaWlpIR6P4zipVSuFwDQ9eLwmHo8HmW6cCgZDJJOJtGU4OI6LlD08Ucb9pPLjVOWbEqpO1wAia02Z1Mh1XVzXPYRTya5ZMfDWZcyNIRDcUXYTVxTO4dn2P/N/2l7lb/GP6XQ6sZXTk4MJgV/6GewtZ1r+JK4svpTZBbPwCJNoMoohjWPehM8sDsMwtBBC9edazP4thJdffvkFF1988Vffe+dd95K5c43de/awc+dOCgryaW5qJpRfwMknnUxhUSHFxSWEQiFM04MQAtu2saxURqO1JhgM4jgOgwYNYuzYscRisQFWRV9/r5RLMpkADJRyME2TUH4I0zRdj+nFMAyCweCn2kat9A7lztCt3HnSrRygma3WdvYm9hNRUUxMSjxhRviGcao5Cj++Pp8NEfqkwxqAtF07OJACxLPPPqumT58eqKoa/h/79x/QZ5x+ulhdW8vaug007t/LXd+6nS/NnUs8HicQCGBZSbZt28bOnbuIxWIUFRUxcuQITqo8iUTCIpGIozXE4zFisRjd3d29FKD7ZQ2i136wQEqB4zjk5eXJhoYG1r6+dvRV1163euXKVcP27t2H3++XrutiSInH6+216iVKudhWEq1BpLvu+lub1gqFwhQGXuHFKzzZvVwHQSMR9lHPSvUKSW2lY0EPN5XauFEIwOv1pXb/erXSpKr6nm5p13UoKSmJIURja1vHHwCeeOIJnVVAmmhz5l057wtVw6smTJ482d2wfr3x9nsfkpcX4IH772XMaafR0tJCYUEBGzZs5Omnn2bjxo0cPHgQy7bx+XwMHVLJhRddyHXXXUtpSUl6EmRp5Wy/fj/iPBMTMiSc47jk5eVx8OBB7r//ATqjsYCtxCzLsqlbvxGlNF6vBzuRpKmpkda2gziOQzAYorx8EOGSYlyV4qJkhk3VpJrFxaENXH2CcHazLvNDtsW8N6XsMU1QiqamRtpaMzLwUlZWTll5BQqwLQvDNB3Hts2C/NDjf/7j76sBG1I9s4fEgIryITOvueZqvau+Xm/c9C6F4SImnj6WCePH09TURHFxmOeff54HH3yI+l27cGy7j59raW5m68dbefutt3jooQc5++yzcBw1AHeTbuPI7or1POe6LnnBIC3NTdx73/3Ekg7hkhIcx3EDgYARyAvg8/rY17CHdze/TXt7e3YOzbqRht31DKk8iYmTp+IP5OG6NkKmD0mkGn4HjBta9y9F9AANBCLdLOah7WAL77y7ieampuy+t1aavXv2UDF4CGdPmkxxcQWOk+qmDxcXdQoh7DFjxni3bNli9aFXZs2alfJHpulHa7F+/UaKyweB6zBz5kxaW1spKipkXd2bPPDv1Wzfvh3bsrKC72E9Bd3RCGvXvs59991HS0szPp/3MAEr1QOkdY9AMllQS3Mz99x7P/GkQ0FhAbZlgdZGyu0Y7Nz2MatfW0l7e3u2gs62MwJ7du/itVdfJhaNoDU4to3rOCilskG8J5i7OI6D6zq4TvrhOn1ez3zOtm2EkDQe2M9rK1+hqbExO75SmY0nwb59e1n5l5dpbWlGCLBtG9dyTK21KCsrU4cl44QQwnFcDhxoYteObUyceBY+nx+A7u5unvjxE+zevbtPGjhp0iTmzZvH8OHDcdPHfZLJJHVvvskvf/Er/H4/rutmT6dkd03QfeqrtM+nqamRe+69j6TtUlBYiG3ZPRSDaRLp6uStjeuzVLVSiokTJ3LppZdy8sknZ+fQ1dXF5rffwuPxaCGEc6SHlNI5hve4hmG4jm2x8c112LaTPdI0btw4LrnkEkaMGJEdP5FIsHH9m6C1ltJw0u0QekCCcc2aNRmqNBLtjnDFFZdy2y03ct6smUSjUfLz83nn3XfYuHEDynWzN//II4+watUqfvGLX1BXV8e1117bM4F4nFdXrWL/gf1ZK9BKD0grKKXIz8+nqbmZe+67H8tV5BcU4th2qplXSjRgmgY7tn2cXokCwzB47LHHeO2113j66aepq6tj4cKF2Tk0NOyh8cB+YZoeU2tMnXK5qYdO/a/BRGAKIUwhhAmi5z293mfbtiGlNOp3bCcajWaFf//997N27Vp+9avU+Lfddlt2/I6Odhp215te0zBRynfUSvjjjz7e0tXZQVXVcGzLwrJtpNBIKfnggw9pb2/HkAaucrniiiv41re+xYEDB1BKEQgEWLJkCWvXrmXHjh0A7Nu7l+3btjN+7Pi0Fah0vq971QJgmib1u+qprl6M7WqCoRDd3dFU8M6wnIaBazs0NzVmlbZw4UJuueWW7BxCoRCPPvoo69ato6GhQQMi2tXRWjlkyKpoZ0QLmapsRdpfK61ASKRMJwpph5BaJwpUqkXF0UqXlZUO9hhmsrOj/TwhhNd1Xc4991zuueceOjo6cFwHn8/Hww8/TN26OjZt3qSFEKL1YEvn6NEjX83Ly3s17e5VbW3twAooLCw2ah76rvJ5/RqttJHaHBcg2LV7t/L5fETtiASYMWMGiUQi20Iej8cJh8OcddZZWQUkknG1ek2t+PjjbZheL1qlOJpM1pHqs0xVwXv37aWrs4tgKERnezuk40vmPaVlZSjDIJm0sonsjBkziMfj6PQ5glgsRmFhARMmjKehoUEJIQzbst9Y/utfLXQc91PVDl6vl2Qy6Rl96ql7tNYVgJ42fZpQSmG7Dh6Ph0QySSgYYvKUyWzavEkJIYxINPLeM8ueudJNn+Csqak5tBArLy/XAKWl5Zvrd22XrhISBCQdHNdVhiFwXSVFdr9WU19fj9frxXGcPplQQ0NDNqFzHVd6vD4cLYl1x5HSSG/b9ZTuqZOEUF4xhIohJ/W5Xt8OCNDKRUqRzVf27NmTijGOg0QgpMBVmn379mU+p/MLC4K27ZhCCMH8+YoVKz5JH5Sora1VgF9rHc9Mq6GhQXi8HpTr4gqJVhrDMNizZ0923n6f3+M4jiEWL9b0E35WAemcVPz0p0vfnjdv/n2RaPR2V6mAEMITDOb5AYrDRR+OHDHS2Lx502lCCL18+XJ55ZVXMnnyZOLxOMFgkJ/97Ge89dZbSCmVEEKOHDlyhWEYZ3RHuyuF0EpmCZd06pdRp9YkY7E0Wd6LI8qkhzpVPHm9HorC4WAkEtFSSrFs2TIWLFjA6RMmEE8kCOWHePxHj/P+++8jhNCGYQqPx/OylNIBTNK59/Ei7TIMj8cTGX/66e8AVVJK9cLzL8jV/7Wa2bNn093dTTAU4vfPPcdrr72GEEJr0CUlJe8ZhuGilDnACaWBCezHn3685LmnnguEQiHv+RdeODKRSJhXXHbZGz/4wQ/+27Jly34Xi8VswFNSUsL111/P8OHD2bBhA8uWLUMppbXWbll5ufPrZ589vaO5ufmFVasKS0XQdbyOiKfXT4A4BNK/ZZ4rDhAA4pkneiGZ7JAjRox31q1bd/XLL7+8xHEcW2vtqaio4Prrr6eyspL169ezbNmydIhQevDgIdbSpY+Pnjdv3t70QWn9aU973nTTrZcsX77sT5FIxAY8BQUF3HDDDYwaNYr33nuPX/7ylyQSCQ24JSUl5vXX33zOI498ty7z+WMa6Ai7TuZZZ038g5RSA1b6wHWGYFJCCAewQ6GQPu+8874Dn81J+/Hjx7+eFuYhc0ifx3ULCgr1nDlzbk15nvnGiRm9WmqtjZkzZz7r9Xoz4zsDjG95vV49e/ZFj6erf+O4vqwjvVpEdXU148aNEyuAsX/9q66pqdFa64KJEyf+5m9/+9sXBlqpRUVFTJ0+/YevvPTSvwohdHV1NSfoEIhesGCBXLFihXrzzffLb7jhv6/YsWP75xO9ujH6zGHq9Jo1a/5rcTKZlAOZ/ic9hgVCaK1DEydOXLp9+/arurq6Bhg/zPjxE55cu7b2xvSx1BP2BR0CwOfzMXfu3OvGTxi/YejQodFBFRXWsGHDOqZNm7Zq0aJFc4SQn/k3vGitjYsvvviWUaNG1VVWVnYPGlSRHDasqnXK1Kkvf/OOO/7lszqGq9Olu8/n48Ybb7xu7LixtVVVVfGKwYOdysrK9vHjx6+66aZbF/j9/s/mG2l0L+4gEAjw0ksvVT722GMj6uvrK3oNavAZf+FH5ne/38/zzz9/8mOPPTZi+/YD5T6f7zOfQ3p8AeD1eamrqxv5ox/99LQ333x/UK/xxWf9dUAD3aA4cf72mCzhHzqH9DjiHyiD1DZmdXW17L0q/974R8/hn0EGOeSQQw455JBDDjnkkEMOOeSQQw455JBDDjnkkEMOOeSQQw455JBDDjnk0Av/F3j61DqTYOC5AAAAAElFTkSuQmCC';
  var SEARCH_URL = 'https://highway.com/broker/carriers/search-results?q=';
  var C411_URL = 'https://www.carrier411.com/manager/companydetail.cfm?docket=';
  var HWY_LOGIN_URL = 'https://highway.com/broker/login';
  var C411_LOGIN_URL = 'https://www.carrier411.com/';
  var API_SEARCH_BASE =
    'https://highway.com/monitor/api/v1/carriers/global_search?page=1' +
    '&q%5Bs%5D=legal_name_search+asc';
  var MC_GAP = '[\\s\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\ufeff\\-#.:\\uFF1A]*';
  // In front of the number also brackets, long dashes and the stars of plain-text bold: "MC (123456)", "*MC:* 123456".
  var MC_SEP = '(?:' + MC_GAP.replace(']*', '\\u2010-\\u2015()]') + '|(?<!\\s)\\*)*';
  // "MC", "M.C.", the same typed on a Cyrillic keyboard, or "Motor Carrier 123456". Then "number", "is", "no".
  var MC_WORD = '(?<![A-Za-z0-9_\\u0400-\\u04ff])(?:[M\\u041c](?:\\.\\s?)?[C\\u0421]|Motor\\s+Carrier(?=[^0-9]{0,14}[0-9]{5}))';
  var MC_HEAD = MC_WORD + MC_SEP + '(?:(?:is|no|num(?:ber)?)' + MC_SEP + '){0,2}';
  // Digits of one MC may be split by nbsp (signature pills); a normal space still separates.
  var MC_NBSP = '[\\u00a0\\u2007\\u202f\\u200b\\u200c\\u200d\\u2060\\ufeff]?';
  var MC_NUM = '[0-9](?:' + MC_NBSP + '[0-9]){3,7}';
  // "MC 1,234,567". Round amounts ("100,000 cargo") are not an MC.
  var MC_COMMA = '(?:[0-9]{1,2},)?[0-9]{3},(?!000)[0-9]{3}(?![0-9,])';
  var MC_RE = new RegExp(MC_HEAD + '(' + MC_NUM + '|' + MC_COMMA + ')(?!' + MC_NBSP + '[0-9])', 'gi');
  var MC_AFTER_RE = new RegExp('\\b(' + MC_NUM + ')' + MC_GAP + 'MC\\b', 'gi');
  // "MC: 13<br>7469": the first piece alone is too short to be an MC.
  var MC_SHORT_RE = new RegExp(MC_HEAD + '([0-9]{1,3})(?![0-9])', 'gi');
  // Both numbers behind both words: "MC/DOT 123456 / 3456789", "DOT/MC 3456789 / 123456".
  var MC_DOT_RE = /\bMC\s*#?\s*[/&]\s*(?:US\s?)?DOT[\s#:.()-]*(?:(?:no|numbers?)[\s#:.-]*)?([0-9]{4,8})(?=\s*[/|,&-]\s*(?:(?:US\s?)?DOT[\s#:]*)?[0-9]{5,8}(?![0-9]))/gi;
  var DOT_MC_RE = /\bDOT\s*#?\s*[/&]\s*MC[\s#:.()-]*(?:(?:no|numbers?)[\s#:.-]*)?[0-9]{5,8}\s*[/|,&-]\s*(?:MC[\s#:]*)?([0-9]{4,8})(?![0-9])/gi;
  var MC_TEST = new RegExp(MC_HEAD + '(?:[0-9]{4,8}(?![0-9])|' + MC_COMMA + ')|\\b[0-9]{4,8}' + MC_GAP + 'MC\\b|' + MC_DOT_RE.source + '|' + DOT_MC_RE.source, 'i');
  // The rest of a number that was split by a space or a line break.
  // Not when those digits start another number ("2,500", "24/7", "53'").
  var MC_MORE_RE = /\s+([0-9](?:[\u00a0\u2007\u202f]?[0-9])*)(?![0-9]|[,.:/-][0-9]|['"\u2019\u201d%])/y;
  var MC_ASK = /\bmc(?:\s*(?:#|no\.?|num(?:ber)?))?\b|\bmotor\s*carrier\b/i;
  var BARE_MC_REPLY = /^\s*#?\s*([0-9]{5,8})\s*\.?\s*$/;
  var BARE_RATE_REPLY = /^\s*\$?\s*([1-9]\d?,\d{3}|[1-9]\d{2,4})\s*\$?\s*[.!?]?\s*$/;
  var USPS_ST = new Set(
    ('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY ' +
      'DC PR VI GU AS MP').split(' ')
  );
  // "DOT 3456789 MC 123456", "USDOT# 3456789", "US DOT No. 3456789": the number right after a DOT
  // label is the DOT, even when the next word is "MC" (which made it look like "3456789 MC").
  const DOT_BEFORE = /(?:\bUS[\s\u00a0.]*|\b)DOT[\s\u00a0]*(?:(?:#|:|\uFF1A|\.|-|no\.?|num(?:ber)?)[\s\u00a0]*)*$/i;
  const PHONE_BEFORE = /(?:\bfax|\btele?(?:phone)?\b|\bphone\b|\bph\b|\bcell\b|\bmobile\b|\boffice\b|\bext(?:ension)?\b|\bpager\b|\bsms\b)\s*[:.#]?\s*$/i;
  // A DOT, ZIP, phone number, amount or weight next to the word "MC".
  function isFalseMcNumber(text, start, end, num) {
    const before = (n) => text.slice(Math.max(0, start - n), start);
    const len = num.length;
    const state = before(48).match(/(?:^|[^A-Za-z])([A-Za-z]{2})\s+$/)?.[1];
    return (
      DOT_BEFORE.test(before(24)) ||
      (len === 4 && /\d{5}-$/.test(before(6))) ||
      (len === 5 && (/^\d{5}-\d{4}\b/.test(text.slice(start)) || (!!state && USPS_ST.has(state.toUpperCase())))) ||
      PHONE_BEFORE.test(before(44)) ||
      (len === 4 && /(?:\d{3}[-.\s]|\(\d{3}\)[-.\s]*)\d{3}[-.\s]$/.test(before(44))) ||
      (len <= 4 && /(?:\d{3}[-.\s]|\(\d{3}\)[-.\s]*)\d{3}[-.\s]\d{4}/.test(text.slice(Math.max(0, start - 18), end + 18))) ||
      /\$\s*$/.test(before(28)) ||
      (len <= 5 && /\brates?\s*[:.\-#]?\s*$/i.test(before(28))) ||
      /^\s*(?:lbs?|pounds?|kgs?|miles?)\b/i.test(text.slice(end, end + 12))
    );
  }

  var HWY_FIELD_META = {
    assessment: { label: 'Pass / Fail', source: 'Does the carrier pass your Highway rules?' },
    units: { label: 'Units', source: 'Trucks on Highway' },
    safety: { label: 'Safety', source: 'Highway unsafe driving score' },
    alerts: { label: 'ID alerts', source: 'Open identity alerts on Highway' },
    cargo: { label: 'Cargo', source: 'Cargo insurance on Highway' },
    bipd: { label: 'Auto insurance', source: 'Auto liability on Highway' },
    gl: { label: 'Gen liability', source: 'General liability on Highway' },
    connection: { label: 'Connected', source: 'Connected to you on Highway?' },
    dnu: { label: 'Do Not Use', source: 'Marked Do Not Use on Highway' },
    domain: { label: 'Email / Domain', source: 'Email \u2713: same address as on Highway. Domain \u2713: only the domain is the same.' },
    truckPlate: { label: 'Truck plate', source: 'Plate in the email vs. the trucks on Highway' },
    trailerPlate: { label: 'Trailer plate', source: 'Plate in the email vs. the trailers on Highway' },
    truckVin: { label: 'Truck VIN', source: 'VIN in the email vs. the trucks on Highway' }
  };
  var C411_FIELD_META = {
    fg: { label: 'FreightGuard', source: 'Newest FreightGuard report' },
    authAge: { label: 'Authority', source: 'How long the authority has been active' },
    dbReport: { label: 'Double broker', source: 'Red: reported for double brokering. Yellow: only in a broker\'s comment.' },
    dbRisk: { label: 'DB risk (AI)', source: 'Carrier411\'s AI guess. Not a report.' },
    loss: { label: 'Freight loss', source: 'Reported loss of freight' },
    rating: { label: 'Safety rating', source: 'Safety rating on Carrier411' },
    related: { label: 'Related cos', source: 'Related companies found by Carrier411' }
  };

  GM_addStyle(`
    /* ---- MC numbers and rates in the email text */
    .hwy-mc-wrap{display:inline-block;white-space:nowrap;vertical-align:middle;}
    :is(.hwy-mc-link,.ss-rate-wrap){color:#1a73e8;text-decoration:underline;cursor:pointer;-webkit-user-select:text;user-select:text;}
    .hwy-mc-link{font-weight:600;}
    .ss-rate-wrap{font-weight:700;}
    /* With one bar per thread they stay plain text. */
    html.ss-mode-sum :is(.hwy-mc-wrap,.hwy-mc-wrap .hwy-mc-link,.ss-rate-wrap){display:inline !important;color:inherit !important;background:none !important;border:0 !important;padding:0 !important;margin:0 !important;font:inherit !important;text-decoration:none !important;cursor:auto !important;box-shadow:none !important;border-radius:0 !important;outline:none !important;pointer-events:none !important;white-space:inherit !important;vertical-align:baseline !important;}
    :is(mark,.ss-rate-wrap).ss-eq-hi{font:inherit;color:inherit;border-radius:2px;padding:0 1px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12);}
    :is(mark,.ss-rate-wrap).ss-eq-hi-pass{background:#86efac;}
    :is(mark,.ss-rate-wrap).ss-eq-hi-fail{background:#fda4af;}

    /* ---- The settings button in Gmail's header */
    #ss-hwy-c411-set-wrap{display:inline-flex;align-items:center;justify-content:center;flex:none;position:relative;margin:0 4px 0 0;vertical-align:middle;}
    #ss-hwy-c411-set-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;position:relative;width:64px;height:36px;margin:0;padding:0 4px;border:0;border-radius:18px;outline:none;box-sizing:border-box;background:transparent;color:#5f6368;overflow:visible;cursor:pointer;}
    #ss-hwy-c411-set-btn:hover{background:rgba(60,64,67,.08);}
    #ss-hwy-c411-set-btn .ss-set-icon{display:block;width:50px;height:50px;pointer-events:none;object-fit:contain;}
    #ss-hwy-c411-notice{position:absolute;top:-5px;right:-4px;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:#d93025;color:#fff;font:700 10px/16px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;text-align:center;pointer-events:none;z-index:2;box-shadow:0 0 0 2px #fff;animation:ss-pulse 2.6s ease-in-out infinite;}
    #ss-hwy-c411-notice.ss-paused{background:#FEF08A !important;color:#713F12;letter-spacing:-1px;}
    @keyframes ss-pulse{50%{background:#ea4335;}}

    /* ---- Pills: the same colors everywhere. Green good, yellow look at it, red bad, light blue waiting. */
    .hwy-mc-pill{display:inline-flex;align-items:center;gap:3px;box-sizing:border-box;border:0;border-radius:4px;padding:1px 6px;font-weight:700;white-space:nowrap;}
    a.hwy-mc-pill{text-decoration:none;cursor:pointer;}
    .hwy-mc-pass,.hwy-mc-partial,.hwy-mc-units-ok{background:#e3f3e8;color:#1f6b3e;}
    .hwy-mc-basic-mid,.hwy-mc-unmatch{background:#fbf0da;color:#8a5a0c;}
    .hwy-mc-fail,.hwy-mc-noconn,.hwy-mc-dnu{background:#fbe4e1;color:#a3271d;}
    .hwy-mc-wait{background:#e8f0fe;color:#1a56b0;}
    .ss-verdict.hwy-mc-pass{background:#2e7d4f;color:#fff;}
    .ss-verdict.hwy-mc-partial{background:#a8e7c4;color:#035f3d;}
    .ss-verdict.hwy-mc-fail{background:#b3433a;color:#fff;}
    .ss-login-action,.ss-mark,.ss-fail-reply{cursor:pointer;}
    .ss-mark{justify-content:center;}
    .ss-mark svg,.ss-mail-ico{display:block;flex:none;}
    .hwy-mc-logo{display:block;flex:none;object-fit:contain;border-radius:3px;}
    .ss-plus,.ss-more-hwy{display:none;}

    /* ---- Small things on a card */
    .ss-copy-btn{display:inline-flex;align-items:center;justify-content:center;box-sizing:content-box;flex:none;width:16px;height:18px;margin:0 2px 0 0;padding:3px;border:0;background:transparent;color:#5f6368;cursor:pointer;vertical-align:middle;line-height:0;transition:color .12s ease,transform .12s ease;}
    .ss-copy-btn.ss-copied{color:#15803d;}
    .ss-copy-btn.ss-copied svg{animation:ss-copy-pop .28s ease;}
    @keyframes ss-copy-pop{40%{transform:scale(1.25)}}
    .ss-phone-match{display:inline-flex;align-items:center;margin-left:3px;font-weight:800;font-size:12px;line-height:1;cursor:default;}
    .ss-phone-ok{color:#1a6d38;}
    .ss-phone-bad{color:#b91c1c;}
    .ss-share-btn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:22px;height:22px;margin:0 0 0 4px;padding:0;border:0;border-radius:6px;background:transparent;color:#3c4043;cursor:pointer;}
    .ss-share-btn:hover{background:#e8f0fe;color:#0b57d0;}
    .ss-share-btn svg{display:block;width:16px;height:16px;}
    .ss-share-toast{position:fixed;z-index:2147483647;padding:6px 10px;border-radius:8px;background:#202124;color:#fff;font:600 12px/16px Roboto,Arial,sans-serif;pointer-events:none;}
    .ss-intel-note{color:#9b1b30;font-weight:700;font-size:10px;}

    /* ---- A card: carrier on the first line, results on the second */
    .ss-intel-card{display:flex;flex-direction:column;box-sizing:border-box;min-width:0;background:#fff;text-align:left;}
    .ss-intel-row{display:flex;align-items:center;justify-content:flex-start;min-width:0;}
    .ss-intel-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
    .ss-intel-mc{background:#e8f0fe;color:#0b57d0;white-space:nowrap;cursor:default;}
    .ss-intel-phone{white-space:nowrap;font-variant-numeric:tabular-nums;text-decoration:none;cursor:pointer;}
    .ss-intel-phone:hover{text-decoration:underline;}
    .ss-intel-rate{white-space:nowrap;}
    .ss-intel-pills,.hwy-mc-hit,.hwy-c411-hit{display:flex;align-items:center;min-width:0;}
    .hwy-mc-hit,.hwy-c411-hit{cursor:pointer;}

    /* The flat card: the toolbar bar, a search in the menu, and the copied image. */
    .ss-flat{align-items:stretch;justify-content:center;gap:1px;min-height:40px;padding:1px 5px;border-radius:8px;color:#1d1d1f;font:500 13px/20px Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;box-shadow:0 0 0 1px rgba(0,0,0,.13),0 3px 9px -1px rgba(0,0,0,.14);}
    .ss-flat .ss-intel-row{flex:none;height:19px;}
    .ss-flat .ss-intel-row > *{flex:none;}
    .ss-flat .ss-intel-row > .ss-intel-name{flex:0 1 auto;min-width:0;font:700 13.5px/19px Roboto,Arial,sans-serif;}
    .ss-flat .ss-intel-mc{margin-left:6px;padding:0 5px;border-radius:4px;font:700 12.5px/16px Roboto,Arial,sans-serif;}
    .ss-flat :is(.ss-intel-phone,.ss-intel-rate){margin-left:8px;color:inherit;}
    .ss-flat .ss-intel-rate{font-weight:700;}
    .ss-flat .ss-phone-match{margin-left:4px;}
    .ss-flat .ss-copy-btn{width:14px;margin:0;padding:0 2px 0 4px;color:#7b8794;}
    .ss-flat .ss-copy-btn svg{width:12px;height:12px;}
    .ss-flat :is(.ss-share-btn,.ss-top-next){height:16px;border-radius:4px;background:rgba(0,122,255,.1);color:#007aff;}
    .ss-flat :is(.ss-share-btn,.ss-top-next):hover{background:rgba(0,122,255,.2);}
    .ss-flat .ss-share-btn{width:22px;margin:0 0 0 8px;}
    .ss-flat .ss-share-btn svg{width:14px;height:14px;}
    .ss-intel-card .ss-forget{padding:0 5px;border:0;background:none;color:#5f6368;font:600 12px/16px Roboto,Arial,sans-serif;cursor:pointer;}
    .ss-flat .ss-top-next{margin-left:8px;padding:0 7px;border:0;font:600 11.5px/16px Roboto,Arial,sans-serif;white-space:nowrap;cursor:pointer;}
    .ss-flat .ss-intel-pills{align-items:flex-start;gap:5px;flex:none;width:max-content;min-height:18px;}
    .ss-flat :is(.hwy-mc-hit,.hwy-c411-hit,.ss-more-hwy){align-items:center;gap:2px;flex:none;box-sizing:border-box;min-height:18px;padding:1px;border-radius:5px;background:#fff;box-shadow:0 0 0 1px #cfd6de;cursor:pointer;}
    .ss-flat .hwy-mc-logo{width:14px;height:14px;margin:0 2px;}
    .ss-flat .hwy-mc-pill{justify-content:center;flex:none;height:16px;padding:0 5px;font:600 11px/16px Roboto,Arial,sans-serif;}
    .ss-flat :is(.hwy-mc-fail,.hwy-mc-noconn,.hwy-mc-dnu){font-weight:700;}
    .ss-flat .hwy-mc-pill.ss-mark{width:16px;padding:0;}
    .ss-flat .ss-mark svg{width:12px;height:12px;}
    .ss-flat .ss-mail-ico{width:11.5px;height:8.5px;}
    .ss-shot{position:fixed;left:0;top:0;width:max-content;visibility:hidden;}

    /* The cards on the subject line and on an email. */
    .ss-intel-host{display:block;margin:1px 0 0;padding:0;text-align:right;max-width:100%;overflow:hidden;}
    tr.ss-intel-tr td{padding:7px calc(2px + var(--ss-time-pad, 0px)) 1px 0 !important;text-align:right !important;vertical-align:top;border:0 !important;outline:none !important;box-shadow:none !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;overflow:hidden !important;}
    .ss-intel-msg{--ss-z:var(--ss-bar-zoom,1);display:inline-flex;flex-direction:column;align-items:flex-end;width:fit-content;max-width:100%;min-width:0;box-sizing:border-box;margin:0 0 0 auto;padding:1px 10px 12px;overflow:hidden;color:#202124;}
    .ss-intel-card:not(.ss-flat){
      align-items:flex-start;gap:calc(3px * var(--ss-z));width:fit-content;max-width:100%;padding:calc(4px * var(--ss-z)) calc(12px * var(--ss-z)) calc(5px * var(--ss-z)) calc(9px * var(--ss-z));border:1px solid #dadce0;border-radius:calc(14px * var(--ss-z));font:500 calc(12px * var(--ss-z))/calc(16px * var(--ss-z)) Roboto,Arial,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;box-shadow:0 1px 2px rgba(60,64,67,.16),0 6px 14px rgba(60,64,67,.14),0 14px 28px -8px rgba(60,64,67,.16);
      .ss-intel-row{flex-wrap:wrap;gap:4px;max-width:100%;min-height:20px;}
      .ss-intel-min{display:inline-block;flex:none;width:12px;height:12px;margin:0 6px 0 0;border-radius:50%;box-sizing:border-box;cursor:pointer;outline:none;line-height:0;font-size:0;}
      .ss-intel-min svg{display:block;width:12px;height:12px;pointer-events:none;}
      .ss-intel-min:hover{filter:brightness(.94);}
      .ss-intel-min:focus-visible{box-shadow:0 0 0 2px rgba(26,115,232,.45);}
      .ss-intel-name{max-width:36ch;font-weight:800;font-size:calc(13px * var(--ss-z));letter-spacing:.2px;color:#111;}
      .ss-intel-mc{padding:0 calc(7px * var(--ss-z));border-radius:999px;font-weight:800;}
      .ss-intel-rate{font-size:calc(13px * var(--ss-z));font-weight:700;color:#000;}
      .ss-intel-phone{font-size:calc(13px * var(--ss-z));color:#202124;}
      .ss-intel-sep{color:#80868b;margin:0 2px;}
      .ss-copy-btn:hover{color:#1a73e8;}
      .ss-intel-pills{flex-wrap:wrap;max-width:100%;min-height:calc(24px * var(--ss-z));gap:calc(6px * var(--ss-z)) calc(6px * var(--ss-z) + 15px);overflow-x:clip;}
      .hwy-mc-hit,.hwy-c411-hit{flex-wrap:wrap;max-width:calc(100% + 11px);gap:calc(6px * var(--ss-z));margin-left:-11px;padding-left:10px;border-left:1px solid #dadce0;}
      .hwy-mc-logo{width:calc(16px * var(--ss-z));height:calc(16px * var(--ss-z));}
      .hwy-mc-pill{height:calc(20px * var(--ss-z));padding:0 calc(8px * var(--ss-z));border-radius:calc(4px * var(--ss-z));font-size:calc(12px * var(--ss-z));line-height:calc(20px * var(--ss-z));}
      .hwy-mc-pill.ss-mark{width:calc(22px * var(--ss-z));padding:0;}
      .ss-mark svg{width:calc(13px * var(--ss-z));height:calc(13px * var(--ss-z));}
      .ss-mail-ico{width:calc(11.5px * var(--ss-z));height:calc(8.5px * var(--ss-z));}
      &:has(> .ss-share-btn){position:relative;padding-right:calc(9px * var(--ss-z));}
      &:has(> .ss-share-btn) .ss-intel-row{padding-right:24px;}
      > .ss-share-btn{position:absolute;top:calc(3px * var(--ss-z));right:calc(6px * var(--ss-z));margin:0;}
    }

    /* ---- The bar on the subject line: our own layer on top of Gmail, placed by the script */
    #ss-intel-bar *{transition:none !important;}
    #ss-intel-bar.ss-sum-bar{
      position:fixed;right:8px;z-index:4;flex-direction:row;align-items:flex-start;justify-content:flex-end;gap:6px;max-width:none;padding:0;visibility:hidden;overflow:visible;pointer-events:none;
      .ss-sum-list{display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:0;}
      .ss-sum-more{flex:none;margin:3px 0 0;padding:0;border:0;background:transparent;color:#1a73e8;font:11px/16px Roboto,Arial,sans-serif;white-space:nowrap;cursor:pointer;pointer-events:auto;}
      .ss-sum-more:hover{text-decoration:underline;}
      .ss-intel-card{flex-direction:row;align-items:center;gap:calc(7px * var(--ss-z));max-width:var(--ss-bw,100%);padding:calc(1px * var(--ss-z)) calc(9px * var(--ss-z)) calc(1px * var(--ss-z)) calc(6px * var(--ss-z));border-radius:calc(12px * var(--ss-z));pointer-events:auto;}
      .ss-intel-row{flex:none;flex-wrap:nowrap;gap:2px;min-height:0;}
      .ss-intel-row > *{flex:none;}
      .ss-intel-row > .ss-intel-name{min-width:28px;}
      :is(.ss-intel-name,.ss-intel-mc,.ss-intel-rate){font-size:calc(12px * var(--ss-z));font-weight:600;}
      .ss-intel-phone{font-size:calc(12px * var(--ss-z));font-weight:400;}
      .ss-intel-note{display:none;}
      .ss-copy-btn{margin:0;padding:2px;}
      .ss-intel-card:has(> .ss-share-btn){padding-right:3px;}
      .ss-intel-card:has(> .ss-share-btn) .ss-intel-row{padding-right:0;}
      .ss-share-btn{position:static;width:20px;height:20px;margin:0 0 0 -4px;}
      .ss-intel-pills{flex:none;flex-wrap:nowrap;min-height:0;gap:calc(4px * var(--ss-z));overflow:visible;}
      :is(.hwy-mc-hit,.hwy-c411-hit){flex:none;gap:calc(4px * var(--ss-z));margin:0;padding:0;border:0;}
      .hwy-mc-hit + .hwy-c411-hit{margin-left:1px;padding-left:calc(7px * var(--ss-z));border-left:1px solid #dadce0;}
      .hwy-mc-pill{height:calc(17px * var(--ss-z));padding:0 calc(6px * var(--ss-z));font-size:calc(10.5px * var(--ss-z));font-weight:600;line-height:calc(17px * var(--ss-z));}
      .hwy-mc-pill.ss-mark{width:calc(19px * var(--ss-z));padding:0;}
      &.ss-tight .ss-intel-card{padding:0 6px 0 4px;gap:4px;}
      &.ss-tight .ss-intel-row{gap:1px;}
      &.ss-tight .ss-intel-pills{gap:3px;}
      &.ss-tight .hwy-mc-pill:not(.ss-mark){padding:0 5px;}
      &.ss-tight .hwy-mc-hit + .hwy-c411-hit{margin-left:0;padding-left:5px;}
      &.ss-tight .ss-copy-btn{width:12px;padding:0;}
      /* Too wide for one line: the results go on a second line, then Highway and Carrier411 each get their own. */
      &.ss-sum-wrap .ss-intel-card{flex-direction:column;align-items:flex-start;gap:2px;padding-top:2px;padding-bottom:2px;}
      &.ss-sum-wrap .ss-intel-card:has(> .ss-share-btn){padding-right:calc(6px * var(--ss-z));}
      &.ss-sum-wrap .ss-intel-card:has(> .ss-share-btn) .ss-intel-row{padding-right:22px;}
      &.ss-sum-wrap .ss-intel-row{min-height:calc(19px * var(--ss-z));}
      &.ss-sum-wrap .ss-share-btn{position:absolute;top:1px;right:3px;margin:0;}
      &.ss-sum-stack .ss-intel-row{flex-wrap:wrap;}
      &.ss-sum-stack .ss-intel-pills{flex:0 1 auto;flex-direction:column;align-items:flex-start;gap:2px;}
      &.ss-sum-stack .ss-intel-pills > *{flex:0 1 auto;flex-wrap:wrap;row-gap:2px;margin-left:0 !important;padding-left:0 !important;border-left:0;}
      &.ss-thin .ss-intel-card{padding-top:0;padding-bottom:0;}
      &.ss-thin .hwy-mc-pill{height:calc(14px * var(--ss-z));line-height:calc(14px * var(--ss-z));}
    }

    /* ---- The bar in Gmail's toolbar: 40px high, always the same spot. */
    #ss-intel-bar.ss-top{
      position:fixed;display:block;z-index:4;width:max-content;max-width:var(--ss-w);height:40px;margin:0;padding:0;overflow:visible;visibility:hidden;
      .ss-top-card{display:flex;box-sizing:border-box;height:40px;border-radius:8px;background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.13),0 3px 9px -1px rgba(0,0,0,.14);}
      .ss-tight .hwy-mc-pill:not(.ss-mark){padding:0 2.5px;font-size:10.5px;letter-spacing:-.1px;}
      .ss-tight .hwy-mc-logo{width:14px;height:14px;margin:0 1px;}
      .ss-tight .ss-intel-pills{gap:5px;}
      .ss-hid{display:none;}
      .ss-fold .ss-plus{display:inline-flex;width:13px;height:18px;padding:0;margin-left:-3px;font-weight:800;line-height:18px;}
      .ss-nophone .ss-intel-phone,.ss-intel-note{display:none;}
      /* On hover: what did not fit goes to a second line, and nothing else moves. */
      &.ss-open{z-index:6;}
      &.ss-open .ss-intel-card{width:max-content;min-width:100%;max-width:var(--ss-room);}
      &.ss-open .ss-plus{display:none;}
      &.ss-open .ss-hid{display:inline-flex;}
      &.ss-open .ss-intel-pills{flex-wrap:wrap;width:auto;row-gap:4px;}
      &.ss-open .hwy-c411-hit{flex-wrap:wrap;}
      &.ss-open .ss-more-hwy:not(:empty){display:flex;flex-wrap:wrap;}
      &.ss-open .ss-nophone .ss-intel-phone{display:inline;order:1;}
      /* Loading: gray shapes. No carrier: a search box. */
      .ss-top-wait{flex-direction:column;justify-content:center;gap:1px;width:min(var(--ss-lw,520px),var(--ss-w));padding:1px 5px;}
      :is(.ss-top-l1,.ss-top-l2){display:flex;align-items:center;gap:9px;height:19px;}
      .ss-top-l2{gap:3px;height:18px;}
      .ss-top-wait i{display:block;height:11px;min-width:0;border-radius:5px;background:#e6eaee;}
      .ss-top-l2 i{height:16px;border-radius:4px;background:#eff2f5;}
      .ss-top-none{align-items:center;gap:9px;padding:0 8px 0 11px;font:500 13px/20px Roboto,Arial,sans-serif;color:#5b6675;white-space:nowrap;}
      .ss-top-none input{flex:0 1 180px;min-width:0;height:28px;box-sizing:border-box;padding:0 11px;border:0;border-radius:7px;background:#f3f6f9;box-shadow:inset 0 0 0 1px #d5dbe1;font:400 13px Roboto,Arial,sans-serif;color:#1d1d1f;outline:none;}
      .ss-top-none input:focus{background:#fff;box-shadow:inset 0 0 0 2px rgba(0,122,255,.55);}
      .ss-top-none button{flex:none;height:28px;padding:0 14px;border:0;border-radius:7px;background:#007aff;color:#fff;font:600 13px Roboto,Arial,sans-serif;cursor:pointer;}
      .ss-top-none button:hover{background:#0a6fe0;}
    }

    /* ---- Hover tips */
    .ss-fast-tip{white-space:pre-wrap;position:fixed !important;z-index:2147483647;box-sizing:border-box;max-width:400px;padding:9px 12px;border:0;border-radius:11px;background:#fff;color:#1d1d1f;font:400 12.5px/18px Roboto,Arial,sans-serif;pointer-events:none !important;box-shadow:0 0 0 .5px rgba(0,0,0,.2),0 10px 28px rgba(15,30,50,.2);}
    .ss-fast-tip .ss-tip-head{display:block;margin:0 0 2px;font-weight:700;}
    .ss-fast-tip .ss-tip-warn{color:#8a5a0c;}
    .ss-fast-tip .ss-tip-fail{color:#b3433a;}
    .ss-fast-tip .ss-tip-pass{color:#1f6b3e;}
    .ss-fast-tip .ss-tip-small{margin-top:5px;font-size:11.5px;line-height:16px;color:#6e6e73;}
    .ss-fast-tip :is(.ss-tip-from,.ss-tip-main){font-weight:600;}
    .ss-fast-tip .ss-tip-in{padding-left:21px;}
    .ss-fast-tip .ss-tip-li{margin-top:3px;padding-left:10px;text-indent:-10px;}
    .ss-fast-tip .ss-tip-foot{margin-top:7px;padding-top:6px;border-top:1px solid #e6eaee;}
    .ss-fast-tip .ss-tip-note{margin-left:8px;color:#6e6e73;font-weight:400;}
    .ss-fast-tip .ss-tip-tag{margin-left:8px;padding:1px 7px;border-radius:7px;background:rgba(0,122,255,.12);color:#0062cc;font-size:11px;font-weight:600;}
    .ss-fast-tip .hwy-mc-logo{display:inline-block;width:15px;height:15px;margin-right:6px;vertical-align:-3px;}
    /* ---- The menu */
    #ss-hwy-c411-panel{
      position:fixed !important;inset:8px 8px 8px auto !important;width:404px !important;max-width:calc(100vw - 16px) !important;min-width:0 !important;height:auto !important;margin:0 !important;padding:0 !important;border:0 !important;border-radius:22px !important;transform:none !important;z-index:2147483647 !important;display:flex !important;flex-direction:column !important;overflow:hidden !important;visibility:visible !important;opacity:1 !important;pointer-events:auto !important;font-size:13px;line-height:1.35;color:#1d1d1f !important;background:rgba(240,246,250,.82) !important;-webkit-backdrop-filter:blur(28px) saturate(1.7);backdrop-filter:blur(28px) saturate(1.7);box-shadow:0 0 0 .5px rgba(0,0,0,.16),0 18px 50px rgba(15,30,50,.28),inset 0 1px 0 rgba(255,255,255,.9) !important;
      &:not(.ss-open){right:-424px !important;}
      .ss-set-head{display:flex;align-items:center;gap:9px;flex:none;padding:4px 12px 4px 8px;background:linear-gradient(100deg,rgba(255,255,255,.95),rgba(243,248,252,.7) 45%,rgba(200,218,238,.75));}
      .ss-set-star{position:relative;flex:none;width:44px;height:50px;}
      .ss-set-star svg{position:absolute;left:8.5px;top:6.5px;display:block;}
      .ss-set-star i{position:absolute;width:6px;font:700 5.5px/6px Arial,sans-serif;text-align:center;color:#cc1414;}
      .ss-star-n{left:19px;top:0;}
      .ss-star-s{left:19px;top:44px;}
      .ss-star-w{left:2px;top:22px;}
      .ss-star-e{left:36px;top:22px;}
      .ss-set-name{flex:1;min-width:0;white-space:nowrap;}
      .ss-set-title{font:800 15px/18px Roboto,Arial,sans-serif;letter-spacing:.08em;color:#111827;}
      .ss-set-title b{font-weight:800;color:#d6182a;}
      .ss-set-ver{font:400 11px/14px Roboto,Arial,sans-serif;color:#5b6675;}
      .ss-set-ver button{padding:0;border:0;background:none;color:inherit;font:600 11px/14px Roboto,Arial,sans-serif;text-decoration:underline;text-decoration-color:rgba(128,140,155,.6);text-underline-offset:2px;cursor:pointer;}
      .ss-set-ver button:hover{color:#d6182a;}
      .ss-set-run{display:inline-flex;align-items:center;gap:7px;flex:none;height:26px;padding:0 11px 0 10px;border:0;border-radius:13px;background:rgba(255,255,255,.62);color:#1d1d1f;font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 0 0 .5px rgba(0,0,0,.14),0 1px 3px rgba(0,0,0,.1),inset 0 1px 0 rgba(255,255,255,.95);}
      .ss-set-run:hover{background:#fff;}
      .ss-set-run i{width:8px;height:8px;border-radius:50%;background:#34c759;box-shadow:0 0 0 3px rgba(52,199,89,.2);}
      .ss-set-run.ss-off i{background:#ff9f0a;box-shadow:0 0 0 3px rgba(255,159,10,.22);}
      .ss-lu-top{flex:none;padding:10px 14px 4px;}
      .ss-lu-row{display:flex;gap:7px;}
      .ss-lu-row input{flex:1;min-width:0;}
      .ss-lu-result{margin-top:8px;}
      .ss-lu-result .ss-intel-msg{display:block;width:100%;padding:0;overflow:visible;}
      .ss-lu-result .ss-flat{gap:5px;padding:8px 9px 9px 11px;border-radius:14px;box-shadow:0 0 0 .5px rgba(0,0,0,.14),0 1px 3px rgba(0,0,0,.07);}
      .ss-lu-result .ss-intel-row{flex-wrap:wrap;height:auto;row-gap:2px;}
      .ss-lu-result .ss-intel-name{max-width:calc(100% - 24px);}
      .ss-lu-result :is(.ss-intel-mc,.ss-intel-phone){margin-left:0;}
      .ss-lu-result .ss-copy-btn{margin-right:4px;}
      .ss-lu-result .ss-intel-pills{flex-direction:column;width:auto;}
      .ss-lu-result :is(.hwy-mc-hit,.hwy-c411-hit){flex-wrap:wrap;}
      .ss-lu-clear{height:26px;margin-top:7px;padding:0 12px;border:0;border-radius:13px;background:rgba(116,116,128,.13);color:#3c3c43;font-size:12px;font-weight:600;cursor:pointer;}
      .ss-set-body{flex:1 1 auto;min-width:0;min-height:0;overflow:hidden auto;padding:4px 10px;box-sizing:border-box;}
      .ss-adv-page{padding:10px 10px 16px;}
      .ss-adv-open{flex:none;padding:12px 18px;border:0;border-top:.5px solid rgba(0,0,0,.12);background:none;color:#007aff;font-size:13.5px;font-weight:500;text-align:left;cursor:pointer;}
      .ss-adv-back{height:30px;margin:2px 4px 4px;padding:0 14px 0 11px;border:0;border-radius:15px;background:rgba(255,255,255,.75);box-shadow:0 0 0 .5px rgba(0,0,0,.14),0 1px 3px rgba(0,0,0,.08);color:#007aff;font-size:13px;font-weight:600;cursor:pointer;}
      .ss-adv-back:hover{background:#fff;}
      .ss-set-sec{margin:8px 4px;padding:9px 11px 8px;border-radius:18px;background:rgba(255,255,255,.5);box-shadow:0 0 0 .5px rgba(0,0,0,.09);}
      .ss-adv-page .ss-set-sec{padding:12px 14px;}
      .ss-set-sec h3{display:flex;align-items:center;gap:7px;margin:0 0 5px;font-size:14px;font-weight:600;line-height:22px;color:#1d1d1f;}
      .ss-set-sec h3 img{width:17px;height:17px;}
      .ss-set-hint{margin:0 0 4px;font-size:12px;line-height:17px;color:#6e6e73;}
      .ss-set-search{display:block;width:calc(100% - 8px);margin:8px 4px;}
      .cs-r{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:28px;padding-left:2px;}
      .cs-r + .cs-r{margin-top:6px;}
      .cs-seg{display:inline-flex;flex:none;height:28px;box-sizing:border-box;padding:2px;border-radius:14px;background:rgba(116,116,128,.13);}
      .cs-opt{min-width:14px;padding:0 12px;border-radius:12px;text-align:center;font-size:12.5px;font-weight:500;line-height:24px;color:#3c3c43;cursor:pointer;}
      .cs-opt.cs-on{background:#fff;color:#007aff;font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.16),0 0 0 .5px rgba(0,0,0,.05);}
      .ss-sw{position:relative;flex:none;width:38px;height:22px;border-radius:11px;background:rgba(120,120,128,.28);cursor:pointer;}
      h3 .ss-sw{margin-left:auto;}
      .ss-sw-knob{position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);}
      .ss-sw[aria-checked="true"]{background:#007aff;}
      .ss-sw[aria-checked="true"] .ss-sw-knob{left:18px;}
      .ss-set-list{display:grid;grid-template-rows:repeat(var(--ss-rows),auto);grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;gap:4px 6px;padding:2px 0;}
      .ss-set-row{position:relative;isolation:isolate;display:flex;align-items:center;align-self:center;gap:4px;min-width:0;min-height:28px;margin-left:18px;padding:0 5px 0 2px;box-sizing:border-box;cursor:grab;}
      .ss-set-row:active{cursor:grabbing;}
      .ss-set-row::before{content:attr(data-n);position:absolute;left:-20px;width:16px;text-align:right;font:700 11px/14px Roboto,Arial,sans-serif;color:#5f6368;}
      .ss-set-row::after{content:"";position:absolute;inset:0 0 0 12px;z-index:-1;border-radius:13px;background:rgba(116,116,128,.07);}
      .ss-set-row:hover::after{background:rgba(255,255,255,.95);box-shadow:0 0 0 .5px rgba(0,122,255,.5),0 1px 4px rgba(0,122,255,.18);}
      .ss-set-row.ss-set-dragging{opacity:.5;}
      .ss-set-row.ss-set-drop-before::after{box-shadow:0 -3px 0 -1px #007aff;}
      .ss-set-row.ss-set-drop-after::after{box-shadow:0 3px 0 -1px #007aff;}
      .ss-set-grip{flex:none;padding-right:7px;font:700 13px/14px Arial,sans-serif;letter-spacing:-2px;color:#6b7782;user-select:none;}
      .ss-set-row:hover .ss-set-grip{color:#007aff;}
      .ss-set-check{flex:none;width:16px;height:16px;box-sizing:border-box;border:1.5px solid #b4b8bf;border-radius:5px;background:#fff;color:#fff;text-align:center;font:700 11px/13px sans-serif;cursor:pointer;}
      .ss-set-check[aria-checked="true"]{border-color:#007aff;background:#007aff;}
      .ss-set-lab{flex:none;white-space:nowrap;font-size:13px;letter-spacing:-.1px;}
      .ss-set-extra{display:flex;flex-direction:column;align-items:flex-end;gap:2px;margin-left:auto;padding:3px 0;cursor:default;}
      .ss-set-nlab{display:inline-flex;align-items:center;gap:3px;white-space:nowrap;font-size:11.5px;color:#6e6e73;}
      .ss-set-num{width:26px;height:20px;box-sizing:border-box;padding:0;border:0;border-radius:6px;background:rgba(116,116,128,.14);text-align:center;font-size:12px;color:#1d1d1f;appearance:textfield;-moz-appearance:textfield;outline:none;}
      .ss-set-num::-webkit-inner-spin-button{appearance:none;-webkit-appearance:none;margin:0;}
      .ss-set-num:focus{background:#fff;box-shadow:0 0 0 2px rgba(0,122,255,.45);}
      [data-id="authAge"] .ss-set-num{width:20px;}
      [data-id="authAge"]{flex-wrap:wrap;row-gap:0;padding-top:4px;padding-bottom:4px;}
      [data-id="authAge"]::before{top:8px;}
      [data-id="authAge"] .ss-set-extra{display:contents;}
      [data-id="authAge"] .ss-set-nlab{margin-left:auto;}
      [data-id="authAge"] .ss-set-nlab ~ .ss-set-nlab{flex:1 0 100%;justify-content:flex-end;margin-top:2px;}
      .ss-dot{flex:none;width:8px;height:8px;border-radius:50%;background:#34c759;}
      .ss-dot-red{background:#ff3b30;}
      .ss-dot-yellow{background:#ffb800;}
      .ss-set-depth{display:flex;align-items:center;justify-content:space-between;margin:4px 0 2px;}
      .ss-set-depth span{padding:2px 10px;border-radius:10px;background:rgba(0,122,255,.1);color:#007aff;font-weight:600;}
      .ss-set-range{appearance:none;-webkit-appearance:none;width:100%;height:4px;margin:14px 0 12px;border-radius:2px;background:rgba(116,116,128,.25);}
      .ss-set-range::-webkit-slider-thumb{appearance:none;-webkit-appearance:none;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.12),0 2px 6px rgba(0,0,0,.22);cursor:pointer;}
      .ss-org-mc{width:100%;margin:5px 0 4px;background:#fff;}
      .ss-org-box-need{box-shadow:0 0 0 2px rgba(255,159,10,.55);}
      .ss-ign-row{display:flex;align-items:center;gap:8px;min-height:38px;}
      .ss-ign-row + .ss-ign-row{border-top:.5px solid rgba(0,0,0,.1);}
      .ss-ign-mc{min-width:78px;font-weight:600;}
      .ss-ign-why{flex:1;font-size:12px;color:#6e6e73;}
      .ss-ign-x{height:26px;padding:0 12px;border:0;border-radius:13px;background:rgba(255,59,48,.1);color:#d70015;font-size:12px;font-weight:600;cursor:pointer;}
      .ss-ign-x:hover{background:rgba(255,59,48,.18);}
      .ss-login-notes{display:flex;flex-direction:column;gap:6px;flex:none;margin:10px 14px 0;}
      .ss-login-note{display:flex;align-items:center;gap:8px;min-height:40px;padding:0 7px 0 14px;border-radius:20px;background:rgba(255,255,255,.75);box-shadow:0 0 0 1.5px rgba(255,159,10,.6);}
      .ss-login-note.ss-login-done{box-shadow:0 0 0 1.5px rgba(52,199,89,.6);}
      .ss-login-lab{flex:1;font-weight:500;}
      .ss-login-note .hwy-mc-pill{height:28px;padding:0 14px;border-radius:14px;background:#007aff;color:#fff;font-size:12.5px;font-weight:600;cursor:pointer;}
    }
    #ss-hwy-c411-panel,#ss-ss-callout{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Roboto,sans-serif;}
    #ss-hwy-c411-shade{position:fixed;inset:0;z-index:2147483646;background:rgba(15,23,42,.1);display:none;}
    #ss-hwy-c411-shade.ss-open{display:block;}
    #ss-hwy-c411-panel :is(button,input),#ss-ss-callout :is(button,input){font-family:inherit;}
    .ss-round-x{display:inline-flex;align-items:center;justify-content:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:50%;background:rgba(60,64,72,.1);color:#4b5563;cursor:pointer;}
    .ss-round-x:hover{background:rgba(60,64,72,.2);}
    #ss-hwy-c411-panel :is(.ss-lu-row input,.ss-set-search,.ss-org-mc),#ss-ss-callout input{height:36px;box-sizing:border-box;padding:0 15px;border:0;border-radius:18px;background:rgba(255,255,255,.75);box-shadow:0 0 0 .5px rgba(0,0,0,.14),0 1px 3px rgba(0,0,0,.07);font-size:13.5px;color:#1d1d1f;outline:none;}
    #ss-hwy-c411-panel :is(.ss-lu-row input,.ss-set-search,.ss-org-mc):focus,#ss-ss-callout input:focus{background:#fff;box-shadow:0 0 0 2px rgba(0,122,255,.45);}
    #ss-hwy-c411-panel .ss-lu-row button,#ss-ss-callout .ss-co-field button{height:36px;padding:0 17px;border:0;border-radius:18px;background:#007aff;color:#fff;font-size:13.5px;font-weight:600;cursor:pointer;box-shadow:0 1px 3px rgba(0,122,255,.3);}
    #ss-hwy-c411-panel .ss-lu-row button:hover,#ss-ss-callout .ss-co-field button:hover{background:#0a6fe0;}
    #ss-hwy-c411-panel :is(.ss-lu-err,.ss-org-err),#ss-ss-callout .ss-co-err{margin:6px 4px 0;color:#d70015;font-size:12px;}
    #ss-hwy-c411-panel :is(.ss-lu-err,.ss-org-err):empty,#ss-ss-callout .ss-co-err:empty{display:none;}
    #ss-hwy-c411-panel:not(.ss-adv) .ss-adv-page,#ss-hwy-c411-panel.ss-adv > :not(.ss-set-head,.ss-adv-page){display:none;}
    /* ---- The pop-up under the settings button */
    #ss-ss-callout{position:fixed;z-index:2147483646;width:360px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:17px 20px 18px;border-radius:22px;background:rgba(244,248,251,.9);-webkit-backdrop-filter:blur(28px) saturate(1.7);backdrop-filter:blur(28px) saturate(1.7);box-shadow:0 0 0 .5px rgba(0,0,0,.16),0 18px 50px rgba(15,30,50,.28),inset 0 1px 0 rgba(255,255,255,.9);color:#1d1d1f;font-size:13px;line-height:19px;}
    #ss-ss-callout .ss-round-x{position:absolute;top:13px;right:13px;}
    #ss-ss-callout h4{margin:0 34px 0 0;font-size:17px;font-weight:700;line-height:22px;}
    #ss-ss-callout .ss-co-ver{font-size:12px;line-height:18px;color:#6e6e73;}
    #ss-ss-callout .ss-co-body{margin-top:9px;white-space:pre-line;overflow-wrap:break-word;color:#3c3c43;}
    #ss-ss-callout .ss-co-field{display:flex;gap:7px;margin-top:12px;}
    #ss-ss-callout .ss-co-field input{flex:1;min-width:0;background:#fff;}
  `);

  // ==== Small helpers ====
  const DAY = 86400000;
  const read = (key, def) => {
    try {
      return GM_getValue(key, def);
    } catch (e) {
      return def;
    }
  };
  // Every save is copied to every open Gmail tab, so only real changes are written.
  const save = (key, v) => {
    try {
      if (GM_getValue(key) !== v) GM_setValue(key, v);
    } catch (e) {}
  };
  const parseObj = (raw) => {
    try {
      const o = JSON.parse(raw);
      return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
    } catch (e) {
      return null;
    }
  };
  const readObj = (key) => parseObj(read(key, '{}'));
  const saveObj = (key, o) => save(key, JSON.stringify(o));
  const quiet = (fn) => {
    try {
      return fn();
    } catch (e) {}
  };
  const uniq = (list) => [...new Set(list)];
  const squash = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const lower = (s) => String(s || '').toLowerCase();
  const isNum = (v) => v != null && v !== '' && !isNaN(Number(v));
  const isObj = (o) => !!o && typeof o === 'object';
  const inGmail = () => /mail\.google|inbox\.google/i.test(location.hostname);
  function digits(s) {
    return String(s || '').replace(/\D/g, '');
  }
  function normMc(s) {
    const d = digits(s);
    return d ? String(Number(d)) : '';
  }
  function el(tag, cls, text, attrs) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  }
  function onTap(n, fn) {
    n.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      fn(ev);
    });
    return n;
  }

  // ==== Carrier names ====
  function cleanCarrierName(v) {
    const s = squash(v);
    return /^(n\/?a|none|null|undefined|-|unknown)$/i.test(s) || /^mc\s*#?\s*\d+$/i.test(s) ? '' : s;
  }
  const NAME_KEYS = ['legal_name', 'legalName', 'dba_name', 'dbaName', 'dba', 'name', 'company_name', 'companyName', 'carrier_name', 'carrierName'];
  function nameFromCarrierObj(obj) {
    if (!isObj(obj)) return '';
    const own = NAME_KEYS.map((k) => cleanCarrierName(obj[k])).find(Boolean);
    return own || [obj.carrier, obj.company, obj.carrier_detail, obj.carrierDetail, obj.data].map(nameFromCarrierObj).find(Boolean) || '';
  }
  function pickC411Name(html, plain) {
    const labeled = plain.match(/(?:Legal Name|Company Name|Carrier Name|DBA(?:\s+Name)?)\s*[:\-]\s*(.+?)(?=\s+(?:USDOT|US DOT|MC\b|DOT\b|DBA|Safety|Operating|Sign out|My carriers)|$)/i);
    if (labeled && cleanCarrierName(labeled[1])) return cleanCarrierName(labeled[1]);
    const title = html.match(/<title[^>]*>([^<]+)/i);
    const t = title ? cleanCarrierName(title[1].replace(/\s*[\|\-].*$/, '').replace(/carrier\s*411/gi, '')) : '';
    return /sign in|log in|login|my carriers/i.test(t) ? '' : t;
  }
  function carrierDisplayName(mc, st) {
    return cleanCarrierName(st?.hwy?.name) || cleanCarrierName(st?.fg?.name) || cleanCarrierName(getC411Cached(mc)?.name);
  }

  // ==== Your company MC and other ignored MCs (one comma separated setting, company MC first) ====
  let ignoreListMem = null;
  function parseMcList(raw) {
    const parts = String(raw || '').split(/[^0-9]+/).filter((p) => p && p.length <= 9);
    return uniq(parts.map(normMc)).filter((n) => n && n !== '0');
  }
  function loadIgnoreList() {
    return ignoreListMem || (ignoreListMem = parseMcList(read(ORG_MC_KEY, '')));
  }
  function saveOrgTyped(list) {
    const clean = parseMcList(list.join(','));
    save(ORG_MC_KEY, clean.join(', '));
    ignoreListMem = null;
    return clean;
  }
  function removeIgnoreMc(mc) {
    const list = loadIgnoreList();
    if (list.includes(mc)) saveOrgTyped(list.filter((x) => x !== mc));
    if (list[0] === mc) setOrgMcNeeded(true);
  }
  function loadOrgMc() {
    return loadIgnoreList()[0] || '';
  }
  let orgMcNeedMem = null;
  function orgMcNeeded() {
    if (orgMcNeedMem === null || (!orgMcNeedMem && !loadOrgMc())) orgMcNeedMem = String(read(ORG_MC_NEED_KEY, '')) === '1' || !loadOrgMc();
    return orgMcNeedMem;
  }
  function setOrgMcNeeded(on) {
    orgMcNeedMem = !!on;
    save(ORG_MC_NEED_KEY, on ? '1' : '0');
  }
  function dropOrgMcWraps(n) {
    (openThreadRoot() || document).querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + n + '"]').forEach(unwrapToText);
    schedulePaintBar();
  }
  // Saves the company MC (first) and keeps the extra ignored MCs after it.
  function saveOrgMc(mc) {
    const n = normMc(mc);
    if (!n) return '';
    saveOrgTyped([n].concat(loadIgnoreList().slice(1)));
    setOrgMcNeeded(false);
    dropOrgMcWraps(n);
    return n;
  }
  function renderIgnoreList(host = document.getElementById('ss-ign-list')) {
    host?.replaceChildren();
    loadIgnoreList().forEach((mc, i) => {
      if (!host) return;
      const row = el('div', 'ss-ign-row', null, { 'data-ss-ign': mc });
      const x = el('button', 'ss-ign-x', 'Remove', { type: 'button', title: 'Stop ignoring MC ' + mc });
      onTap(x, () => {
        removeIgnoreMc(mc);
        rescanAfterIgnoreChange();
        const inp = panelEl && panelEl.querySelector('.ss-org-mc');
        if (inp) inp.value = loadIgnoreList().join(', ');
        renderIgnoreList(host);
      });
      row.append(el('span', 'ss-ign-mc', 'MC ' + mc), el('span', 'ss-ign-why', i ? 'Added by you' : 'Your company'), x);
      host.append(row);
    });
  }
  function rescanAfterIgnoreChange() {
    document.querySelectorAll('[data-ss-scanned]').forEach((n) => n.removeAttribute('data-ss-scanned'));
    kickScan();
    schedulePaintBar();
  }

  // ==== Sign-in state for both sites: true / false / null (not known yet). Shared by all tabs. ====
  const SITES = {
    hwy: { name: 'Highway.com', alt: 'Highway', logo: HWY_LOGO, login: HWY_LOGIN_URL, key: SESSION_HWY_KEY },
    c411: { name: 'Carrier411', alt: 'Carrier411', logo: C411_LOGO, login: C411_LOGIN_URL, key: SESSION_C411_KEY }
  };
  const session = { hwy: null, c411: null };
  const signedOut = (site) => session[site] === false && srcOn(site);
  const loginRefreshPending = { hwy: false, c411: false };
  const loginOpened = {};
  const loginDone = {};
  function noticeReasons() {
    if (otherCopy) return ['An older copy is also on. Turn it off in Tampermonkey.'];
    if (isPaused()) return ['Broker Defender is paused'];
    const out = orgMcNeeded() ? ['Enter your company MC'] : [];
    return out.concat(['hwy', 'c411'].filter(signedOut).map((s) => 'Sign in to ' + SITES[s].name));
  }
  function setSession(site, ok, fromStore) {
    const was = session[site];
    if (!fromStore) save(SITES[site].key, ok ? '1' : '0');
    session[site] = ok;
    syncNotice();
    if (was === ok) return;
    if (site === 'c411' && ok) dropC411LoginCache();
    paintLoginNotes(was === false && ok ? site : '');
    if (site === 'c411') ok ? refreshOpenC411AfterLogin() : showC411LoggedOut();
    else if (was === false && ok) refreshOpenHwyAfterLogin();
  }
  // Every MC that has pills or a bar card in the open thread.
  function threadMcs(shownOnly) {
    const host = openThreadRoot();
    if (!host || !inGmail()) return [];
    const nodes = [...host.querySelectorAll('.hwy-mc-wrap[data-hwy-mc], .ss-intel-card[data-ss-mc]'), ...document.querySelectorAll('#ss-intel-bar .ss-intel-card')];
    return uniq(nodes.filter((n) => !shownOnly || isShown(n)).map((n) => n.getAttribute('data-hwy-mc') || n.getAttribute('data-ss-mc')));
  }
  const fgGood = (fg) => !!fg && !fg.login && !fg.error;
  function showC411LoggedOut() {
    threadMcs().forEach((mc) => {
      const st = mcStore[mc];
      if (!st || fgGood(st.fg)) return;
      st.fg = { ok: false, hasFg: false, login: true };
      notifyMc(mc);
    });
  }
  // A hidden tab waits until it is shown.
  function readyToRefresh(site) {
    if (isPaused() || !inGmail()) return false;
    loginRefreshPending[site] = document.hidden;
    return !document.hidden;
  }
  function refreshOpenC411AfterLogin() {
    if (!readyToRefresh('c411')) return;
    threadMcs(true).forEach((mc) => {
      const st = mcStore[mc];
      if (fgGood(st?.fg)) return;
      const hit = getC411Cached(mc);
      if (hit) return applyC411ToMc(mc, hit);
      if (c411Inflight[mc]) return;
      if (st) Object.assign(st, { _gotFg: false, fg: null });
      ensureMc(mc);
    });
  }
  function refreshOpenHwyAfterLogin() {
    if (!readyToRefresh('hwy')) return;
    Object.keys(mcStore).forEach((mc) => {
      if (mcStore[mc]?.hwy?.login && !inflight[mc]) relookupHwy(mc);
    });
  }
  function makeLoginNote(site) {
    const s = SITES[site];
    const done = session[site] !== false;
    const row = el('div', 'ss-login-note' + (done ? ' ss-login-done' : ''), null, { 'data-ss-login': site });
    row.append(logoImg(s.logo, s.alt), el('span', 'ss-login-lab', done ? 'Signed in to ' + s.name + ' \u2713' : 'Sign in to ' + s.name + ' for results.'));
    if (done) return row;
    const pill = el('span', 'hwy-mc-pill hwy-mc-wait', loginOpened[site] ? 'Waiting\u2026' : 'Log In', {
      title: 'Opens the sign-in page. Results come back on their own.'
    });
    onTap(pill, () => {
      loginOpened[site] = true;
      pill.textContent = 'Waiting\u2026';
      window.open(s.login, '_blank', 'noopener');
    });
    row.append(pill);
    return row;
  }
  function paintLoginNotes(justSignedIn) {
    if (justSignedIn) {
      delete loginOpened[justSignedIn];
      loginDone[justSignedIn] = true;
      setTimeout(() => {
        delete loginDone[justSignedIn];
        paintLoginNotes();
      }, 3000);
    }
    if (!panelEl) return;
    const notes = ['hwy', 'c411'].filter((s) => srcOn(s) && (session[s] === false || loginDone[s]));
    let host = panelEl.querySelector('.ss-login-notes');
    if (!notes.length) return host && host.remove();
    if (!host) {
      host = el('div', 'ss-login-notes');
      panelEl.querySelector('.ss-set-head').after(host);
    }
    host.replaceChildren(...notes.map(makeLoginNote));
  }
  function probeHwySession() {
    gmGet(searchUrl(1), null).then(
      () => setSession('hwy', true),
      (err) => err.sure && setSession('hwy', false)
    );
  }
  let c411Probing = false;
  function probeC411Session(tries = 0) {
    if (c411Probing || c411BackedOff()) return;
    c411Probing = true;
    gmGetHtml(C411_HOME_URL)
      .finally(() => (c411Probing = false))
      .then(
        (html) => {
          if (isC411Challenge(html)) return noteC411Blocked();
          if (parseC411Page(html).login) return setSession('c411', false);
          if (c411LooksSignedIn(html)) c411Answered();
        },
        (err) => {
          if (c411IsBlock(err)) return noteC411Blocked();
          // Cloudflare sometimes challenges this request; without a retry the sign-in state stays unknown.
          if (tries < 2) setTimeout(probeC411Session, 4000 * (tries + 1), tries + 1);
        }
      );
  }
  // One probe a minute covers all tabs. While signed out: every 30 s, or 5 s after coming back / clicking Log In.
  const PROBE_AT_KEY = 'ss_probe_at';
  const PROBE_FAST_MS = 5000;
  function probeSessions(fast) {
    const out = signedOut('hwy') || signedOut('c411');
    const gap = !out ? 60000 : fast || loginOpened.hwy || loginOpened.c411 ? PROBE_FAST_MS : 30000;
    const now = Date.now();
    const last = Number(read(PROBE_AT_KEY, 0)) || 0;
    if (last && now >= last && now - last < gap) return;
    save(PROBE_AT_KEY, now);
    // While one site is signed out, only that one is asked again.
    if (out ? signedOut('hwy') : srcOn('hwy')) probeHwySession();
    if (out ? signedOut('c411') : srcOn('c411')) probeC411Session();
  }
  // The red count on the settings button.
  function syncNotice() {
    const btn = document.getElementById('ss-hwy-c411-set-btn');
    if (!btn) return;
    const n = noticeReasons().length;
    const paused = isPaused();
    let b = document.getElementById('ss-hwy-c411-notice');
    if (!n) return b && b.remove();
    if (!b) btn.append((b = el('span', 'ss-notice', '', { id: 'ss-hwy-c411-notice', 'aria-label': 'Open Settings' })));
    const label = paused ? 'II' : String(n);
    if (b.textContent !== label) b.textContent = label;
    b.classList.toggle('ss-paused', paused);
  }
  function shouldIgnore(mc) {
    const n = normMc(mc);
    if (!n) return false;
    const own = loadIgnoreList();
    if (own.includes(n)) return true;
    // A cut-off preview ("MC 1234...") of an ignored longer number.
    if (!own.some((o) => o.length > n.length && o.startsWith(n))) return false;
    const memo = memoTask().ign;
    if (!memo.has(n)) {
      memo.set(
        n,
        [...(openThreadRoot() || document).querySelectorAll('.iA.g6, .y2')].some((sn) => {
          const t = sn.textContent.replace(/[\s\u2026.]+$/, '');
          return t.endsWith(n) && !/\d$/.test(t.slice(0, -n.length));
        })
      );
    }
    return memo.get(n);
  }

  // ==== Text shown on pills and copied to the clipboard ====
  const copyMcText = (mc) => (normMc(mc) ? 'MC ' + normMc(mc) : '');
  function formatUsdAmount(n) {
    const v = Math.round(Number(n));
    return isFinite(v) && v >= 0 ? '$' + v.toLocaleString('en-US') : '';
  }
  const copyMcRateText = (mc, amount) => [copyMcText(mc), formatUsdAmount(amount)].filter(Boolean).join(' ');
  const clipText = (text) => quiet(() => GM_setClipboard(text, 'text'));
  const padMcLine = (mc) => (digits(mc) ? 'MC ' + digits(mc).padStart(6, '0') : '');
  const docketFromMc = (mc) => 'MC' + digits(mc).padStart(6, '0');
  function carrierClipboardText(name, mc, dot, mcList) {
    const mcs = uniq([mc].concat(mcList || []).map(normMc)).filter(Boolean);
    return [squash(name) || padMcLine(mc) || 'MC', ...mcs.map(padMcLine), digits(dot) ? 'DOT ' + digits(dot) : ''].filter(Boolean).join('\n');
  }
  const formatSafety = (n) => (isNum(n) ? String(Number(n)) : '?');
  const safetyPillText = (n) => 'Safety ' + formatSafety(n);
  function unitsPillText(n) {
    if (n == null || n === '') return '? Units';
    return Number(n) === 1 ? '1 Unit' : (isNum(n) ? Number(n) : n) + ' Units';
  }

  // ==== Dates. Carrier411 writes "AUG 12, 2026", "8/12/26" or "2026-08-12". ====
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MONTH_DATE = '[A-Za-z]{3,9}\\.?\\s+\\d{1,2},?\\s+\\d{4}';
  // Returns [year, month 1-12, day] or null.
  function readDate(s) {
    const t = squash(s);
    const year = (y) => (Number(y) < 100 ? 2000 : 0) + Number(y);
    let m = t.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{2,4})$/);
    if (m) {
      const mo = MONTHS.findIndex((x) => lower(x).startsWith(lower(m[1]).slice(0, 3))) + 1;
      return mo && m[1].length > 2 ? [year(m[3]), mo, Number(m[2])] : null;
    }
    if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/))) return [Number(m[1]), Number(m[2]), Number(m[3])];
    if ((m = t.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/))) return [year(m[3]), Number(m[1]), Number(m[2])];
    return null;
  }
  function compactFgDate(s) {
    const d = readDate(s);
    return d ? d[1] + '/' + d[2] + '/' + String(d[0]).slice(-2) : squash(s);
  }
  function parseAuthDate(s) {
    const d = readDate(s);
    return d && new Date(d[0], d[1] - 1, d[2]);
  }
  function monthsSinceDate(d) {
    return d && !isNaN(d) ? Math.max(0, (Date.now() - d) / ((DAY * 365.25) / 12)) : null;
  }
  const monthName = (n, len) => (MONTHS[n - 1] || '').slice(0, len);
  function authDateShort(s) {
    const d = parseAuthDate(s);
    return d ? monthName(d.getMonth() + 1, 3) + ' ' + d.getDate() + ', ' + d.getFullYear() : squash(s);
  }
  function authAgeShort(months) {
    if (!isNum(months)) return '';
    let y = Math.floor(months / 12);
    let m = Math.round(months - y * 12);
    if (m === 12) [y, m] = [y + 1, 0];
    return [y && y + 'y', m && m + 'm'].filter(Boolean).join(' ') || '<1m';
  }
  const authAgeLabel = (months) => ('Active ' + authAgeShort(months)).trim();

  // ==== Pills built from one value: { text, cls, title } ====
  function compactAssessment(label) {
    const l = lower(label);
    if (l === 'pass') return 'Pass';
    const hit = [['partial', 'P. Pass'], ['incomplete', 'Incomplete'], ['no mc', 'Not On Highway'], ['sign', 'Sign In'], ['lookup', 'Error'], ['fail', 'Fail']].find((p) => l.includes(p[0]));
    return hit ? hit[1] : label || ' - ';
  }
  const isHwyFailLabel = (label) => lower(label).includes('fail') && !lower(label).includes('lookup');
  function pillClass(assessment) {
    const a = lower(assessment);
    if (isHwyFailLabel(a)) return 'hwy-mc-fail';
    return a.includes('partial') ? 'hwy-mc-partial' : a === 'pass' ? 'hwy-mc-pass' : 'hwy-mc-wait';
  }
  function unitsClass(fleet) {
    return isNum(fleet) && Number(fleet) >= loadThresh().unitsMin ? 'hwy-mc-units-ok' : 'hwy-mc-basic-mid';
  }
  function moneyShort(n) {
    const v = Number(n);
    if (!isFinite(v) || v < 0) return null;
    if (v >= 1000000) return '$' + Math.round(v / 100000) / 10 + 'm';
    return '$' + (v >= 1000 ? Math.round(v / 1000) + 'k' : Math.round(v));
  }
  function cargoPill(amount) {
    const s = isNum(amount) && moneyShort(amount);
    if (!s) return null;
    if (Number(amount) === 0) return { text: 'No Cargo', cls: 'hwy-mc-fail', title: 'No cargo insurance on file' };
    const short = (x) => moneyShort(x).slice(1).toUpperCase();
    const k = Number(loadThresh().cargoMinK);
    const min = k >= 0 ? k * 1000 : 100000;
    const ok = Number(amount) >= min;
    return { text: 'Cargo ' + short(amount), cls: ok ? 'hwy-mc-pass' : 'hwy-mc-fail', title: 'Cargo insurance ' + short(amount) + (ok ? '' : ' is below ' + short(min)) };
  }
  function liabilityPill(amount, label, title, clsFor) {
    const s = isNum(amount) && moneyShort(amount);
    const n = Number(amount);
    return s ? { text: n > 0 ? label + ' ' + s.slice(1).toUpperCase() : 'No ' + label, cls: clsFor(n), title: title + ' ' + (n > 0 ? '$' + n.toLocaleString() : 'none on file') } : null;
  }
  const bipdPill = (amount) => liabilityPill(amount, 'Auto', 'Auto insurance', (n) => (n >= 750000 ? 'hwy-mc-pass' : n > 0 ? 'hwy-mc-basic-mid' : 'hwy-mc-fail'));
  const glPill = (amount) => liabilityPill(amount, 'Gen Liab', 'General liability', (n) => (n > 0 ? 'hwy-mc-pass' : 'hwy-mc-fail'));
  const DB_REPORT = 'Double Broker';
  function alertPill(info) {
    if (!info || !isNum(info.count)) return null;
    const n = Number(info.count);
    if (n <= 0) return { text: 'ID OK', cls: 'hwy-mc-pass', title: 'No open Highway identity alerts' };
    const types = lower((info.types || []).join(' '));
    const kind = [['double', DB_REPORT, 'double brokering'], ['hostage', 'Hostage Load', 'hostage load'], ['theft', 'ID Theft', 'identity theft']].find((k) => types.includes(k[0]));
    if (kind) return { text: kind[1], cls: 'hwy-mc-fail', title: 'Highway identity alert: ' + kind[2] };
    return { text: plural(n, 'ID Alert'), cls: 'hwy-mc-fail', title: plural(n, 'open identity alert') + ' on Highway' };
  }
  function ratingPill(v) {
    const s = lower(v);
    const has = (x) => s.includes(x);
    const short = has('unsat') ? 'UNSAT' : has('cond') ? 'COND' : has('sat') ? 'SAT' : !s || s === 'none' || has('not') ? 'NR' : null;
    const cls = short === 'SAT' ? 'hwy-mc-pass' : short === 'NR' ? 'hwy-mc-wait' : 'hwy-mc-fail';
    return short && { text: short, cls, title: 'Carrier411 safety rating ' + String(v) };
  }
  function safetyClass(score) {
    if (!isNum(score)) return 'hwy-mc-basic-mid';
    return Number(score) < loadThresh().safetyRed ? 'hwy-mc-pass' : 'hwy-mc-fail';
  }
  // Safety hover: the score, then crashes and unsafe driving violations, newest first.
  function safetyTip(hwy) {
    const head = hwy.safety != null ? (hwy.safetyParts?.[0]?.label || 'Safety') + ' score ' + formatSafety(hwy.safety) : 'Highway safety score';
    return [head, safetyLogs[hwy.id]?.text || (hwy.id ? 'Loading crashes and violations' : ''), hwy.safetyDate && 'Score from ' + compactFgDate(hwy.safetyDate)].filter(Boolean).join('\n');
  }
  function safetyLogText(violations, crashes) {
    const hits = (list, key) => (list || []).filter((x) => x?.[key]).sort((a, b) => String(b[key]).localeCompare(String(a[key])));
    const datesLine = (list) => list.slice(0, 8).join(', ') + (list.length > 8 ? ' +' + (list.length - 8) + ' more' : '');
    const hurt = (c) => [Number(c.fatalities) > 0 && plural(c.fatalities, 'death'), Number(c.injuries) > 0 && c.injuries + ' injured'].filter(Boolean).join(', ');
    const crashed = hits(crashes?.records, 'report_date').map((c) => compactFgDate(c.report_date) + (hurt(c) ? ' (' + hurt(c) + ')' : ''));
    const kinds = {};
    const unsafe = hits(violations?.unsafe_driving?.violations, 'inspection_date');
    unsafe.forEach((v) => {
      // "Speeding 2" and "Speeding 3" share a line: the number only stands for how far over the limit.
      const kind = String(v.group_description || 'Other').replace(/\s+\d+$/, '');
      const mph = grab(v.section_description, /(\d+(?:\s*-\s*\d+| or more)?) (?:miles per hour|mph)/i).replace(' or more', '+');
      const note = mph ? mph + ' mph over' : /\b(work|construction)\b.*\bzone\b/i.test(v.section_description) ? 'work zone' : '';
      (kinds[kind] = kinds[kind] || []).push(compactFgDate(v.inspection_date) + (note ? ' (' + note + ')' : ''));
    });
    return [crashed.length ? 'Crashes: ' + crashed.length + '  -  ' + datesLine(crashed) : 'No crashes', unsafe.length ? 'Unsafe driving violations: ' + unsafe.length : 'No unsafe driving violations']
      .concat(Object.keys(kinds).map((k) => '\u2022 ' + k + ': ' + datesLine(kinds[k])))
      .join('\n');
  }
  // One read per carrier and tab, the first time its Safety pill is hovered.
  const safetyLogs = {};
  function loadSafetyLog(mc, id, then) {
    if (!id || safetyLogs[id]) return;
    const log = (safetyLogs[id] = { text: '' });
    Promise.all(['violations', 'crashes'].map((p) => gmGet(HWY_API + 'carriers/' + enc(id) + '/' + p, mc))).then(
      (got) => (log.text = safetyLogText(...got)),
      () => {
        log.text = 'Crashes and violations did not load. Hover again to retry.';
        setTimeout(() => delete safetyLogs[id], 3000);
      }
    ).then(then);
  }
  const logoImg = (src, alt) => el('img', 'hwy-mc-logo', null, { src, alt: alt || '', width: 16, height: 16, decoding: 'async', draggable: 'false' });

  // ==== Settings ====
  const DEFAULT_THRESH = { unitsMin: 10, cargoMinK: 100, safetyRed: 3, authAgeYears: 1, changeYears: 5 };
  const HWY_ON = 'assessment units safety alerts -cargo -bipd -gl connection dnu domain -truckPlate -trailerPlate -truckVin';
  const C411_ON = 'fg dbReport authAge -dbRisk loss -rating -related';
  const rowsFrom = (spec) => spec.split(' ').map((id) => ({ id: id.replace('-', ''), on: id[0] !== '-' }));
  // One-time moves for older saved settings. The flag is saved so a later choice is kept.
  const MIGRATIONS = {
    equipMig: (s) => s.hwy.forEach((r) => /^(truckPlate|trailerPlate|truckVin)$/.test(r.id) && (r.on = false)),
    msgDepthMigrated10: (s) => s.msgDepth === 20 && (s.msgDepth = 10),
    // Once: everyone starts with the bar in the toolbar. What they pick later stays.
    toolbarBar: (s) => (s.display = 'top'),
    dbRiskOff: (s) => s.c411.forEach((r) => r.id === 'dbRisk' && (r.on = false))
  };
  function mergeThresh(got) {
    const num = (k) => (isNum(got?.[k]) ? Number(got[k]) : DEFAULT_THRESH[k]);
    return Object.fromEntries(Object.keys(DEFAULT_THRESH).map((k) => [k, num(k)]));
  }
  // Saved order and on/off. A pill added since goes after its neighbour in the default order.
  function mergeRows(spec, got) {
    const def = rowsFrom(spec);
    const list = Array.isArray(got) ? got : [];
    const ids = uniq(list.map((x) => x?.id)).filter((id) => def.some((d) => d.id === id));
    def.forEach((d, i) => ids.includes(d.id) || ids.splice(i ? ids.indexOf(def[i - 1].id) + 1 : 0, 0, d.id));
    return ids.map((id) => {
      const on = list.find((x) => x?.id === id)?.on;
      return typeof on === 'boolean' ? { id, on } : def.find((d) => d.id === id);
    });
  }
  function mergeSettings(saved) {
    const s = saved || {};
    const size = (v) => ([1, 2, 3].includes(Number(v)) ? Number(v) : 2);
    const out = {
      paused: !!s.paused,
      display: ['email', 'summary'].includes(s.display) ? s.display : 'top',
      barSize: size(s.barSize),
      barSizeEmail: size(s.barSizeEmail || s.barSize),
      msgDepth: clampMsgDepth(s.msgDepth),
      shareIcon: s.shareIcon !== false,
      hwy: mergeRows(HWY_ON, s.hwy),
      c411: mergeRows(C411_ON, s.c411),
      thresh: mergeThresh(s.thresh),
      src: { hwy: s.src?.hwy !== false, c411: s.src?.c411 !== false }
    };
    Object.keys(MIGRATIONS).forEach((k) => (out[k] = s[k] === 1 ? 1 : 0));
    return out;
  }
  let settingsMem = null;
  function loadSettings() {
    if (settingsMem) return settingsMem;
    const raw = read(SETTINGS_KEY, 'null');
    const parsed = parseObj(!raw || raw === 'null' ? read('hwy_c411_badge_settings_v2', 'null') : raw);
    const s = (settingsMem = mergeSettings(parsed));
    const todo = Object.keys(MIGRATIONS).filter((k) => !s[k]);
    todo.forEach((k) => {
      MIGRATIONS[k](s);
      s[k] = 1;
    });
    if (todo.length) saveSettings(s);
    return s;
  }
  function saveSettings(s) {
    settingsMem = s;
    saveObj(SETTINGS_KEY, s);
    quiet(s.paused ? applyPausedState : applyUiMode);
  }
  const loadThresh = () => loadSettings().thresh;
  const isPaused = () => otherCopy || loadSettings().paused;
  // Another copy of this script (for example the one with the old name) is on. Two would fight over the page, so this one waits.
  let otherCopy = false;
  const COPY_ID = Math.random().toString(36).slice(2);
  function ownCopy(n) {
    // The other copy may also paint into our bar.
    if (n.getAttribute('data-ss-copy') === COPY_ID && !(n.classList.contains('ss-top') && n.querySelector('.ss-sum-list'))) return true;
    if (!otherCopy) {
      otherCopy = true;
      setTimeout(() => {
        dropNode(document.getElementById('ss-hwy-c411-set-wrap'));
        injectSettingsBtn();
        applyPausedState();
        showSsCallout('copy');
      });
    }
    return false;
  }
  // 'top' = one bar in Gmail's toolbar (default), 'summary' = one bar next to the subject, 'email' = a bar on each email.
  const summaryMode = () => loadSettings().display !== 'email';
  const topMode = () => loadSettings().display === 'top';
  const shareIconOn = () => loadSettings().shareIcon;
  // A source that is off: no lookups, no chips, no sign-in notices, and saved results are hidden.
  const srcOn = (which) => loadSettings().src[which];
  const extrasOn = (which, ids) => loadSettings()[which].some((x) => x.on && ids.includes(x.id));
  const settingsSig = () => JSON.stringify([loadSettings().hwy, loadSettings().c411, loadSettings().src, loadThresh()]);

  // ==== MC numbers in text ====
  // dot -> MC map from Highway results this tab already has (mcStore and the Highway cache).
  // No network. Rebuilt at most once per task.
  function knownDotOwners() {
    const memo = memoTask();
    if (memo.dots) return memo.dots;
    const map = (memo.dots = {});
    const take = (mc, hwy) => {
      const d = normMc(hwy?.dot);
      if (d && d !== mc) map[d] = map[d] || mc;
    };
    Object.keys(mcStore).forEach((mc) => take(mc, mcStore[mc]?.hwy));
    Object.entries(readCache('hwy')).forEach(([mc, hwy]) => take(mc, hwy));
    return map;
  }
  // The MC whose Highway DOT is this number, when that MC is also in the same text.
  function dotTwinIn(mc, text) {
    const owner = knownDotOwners()[mc];
    return owner && new RegExp('(^|[^0-9])0*' + owner + '(?![0-9])').test(text) ? owner : '';
  }
  const dropDotTwins = (mcs) => mcs.filter((mc) => !mcs.includes(knownDotOwners()[mc]));
  // Every MC number in a text, in order: "MC 123456", "123456 MC", "MC/DOT 123456 / 3456789", or split by a space or
  // line break ("MC 1234<br>56").
  function findMcMatches(text) {
    const s = String(text || '');
    const out = [];
    const own = (n) => loadIgnoreList().includes(normMc(n));
    [MC_DOT_RE, DOT_MC_RE, MC_RE, MC_AFTER_RE, MC_SHORT_RE].forEach((rx) => {
      rx.lastIndex = 0;
      for (let m; (m = rx.exec(s)); ) {
        const digitStart = m.index + m[0].lastIndexOf(m[1]);
        let digitEnd = digitStart + m[1].length;
        let end = m.index + m[0].length;
        let num = digits(m[1]);
        // Five digits are already a full MC: "MC 12345 53 ft" is not MC 1234553 (unless that is your own MC).
        const cut = rx === MC_RE && !own(num) ? m[1].search(/[\u00a0\u2007\u202f]/) : -1;
        if (cut > 4) {
          num = digits(m[1].slice(0, cut));
          digitEnd = end = digitStart + cut;
        }
        MC_MORE_RE.lastIndex = digitEnd;
        const more = MC_MORE_RE.exec(s);
        const whole = more ? num + digits(more[1]) : '';
        const join = num.length < 5 || own(whole);
        if (more && join && /^\d{4,8}$/.test(normMc(whole))) {
          num = whole;
          digitEnd += more[0].length;
          end += more[0].length;
        } else if (rx === MC_SHORT_RE) continue;
        const mc = normMc(num);
        const both = rx === MC_DOT_RE || rx === DOT_MC_RE;
        if (!mc || shouldIgnore(mc) || (!both && isFalseMcNumber(s, digitStart, digitEnd, num))) continue;
        // Four digits only in the plain form: in "got our MC (2024)" it is a year.
        if (mc.length < 5 && /[()*\u2010-\u2015]|^m\./i.test(m[0])) continue;
        // "12 3456 MC" where 123456 is on the ignore list.
        const pre = rx === MC_AFTER_RE && /([0-9]+)\s+$/.exec(s.slice(Math.max(0, digitStart - 12), digitStart));
        if (pre && own(pre[1] + num)) continue;
        if (out.some((o) => end > o.start && m.index < o.end)) continue;
        out.push({ start: m.index, end, digitStart, digitEnd, mc });
      }
    });
    return out.sort((a, b) => a.start - b.start);
  }
  function mcsInText(text) {
    return [...new Set(findMcMatches(text).map((h) => h.mc))];
  }

  // ==== Email addresses ====
  const EMAIL_RE = /[a-z0-9._%+\-]+@[a-z0-9.-]+\.[a-z]{2,}/i;
  // host -> the first host of the same company.
  const PUBLIC_MAIL = Object.fromEntries(
    (
      'gmail.com googlemail.com|yahoo.com ymail.com rocketmail.com|aol.com aim.com|hotmail.com|outlook.com|live.com|msn.com|icloud.com me.com mac.com' +
      '|protonmail.com proton.me pm.me|gmx.com gmx.net gmx.us|mail.com email.com usa.com consultant.com post.com engineer.com myself.com|zoho.com zohomail.com' +
      '|yandex.com ya.ru|mail.ru bk.ru inbox.ru list.ru internet.ru|rambler.ru|ukr.net|i.ua ua.fm email.ua|meta.ua|abv.bg|wp.pl|o2.pl|onet.pl op.pl|interia.pl' +
      '|web.de|libero.it|rediffmail.com|qq.com|163.com 126.com|tutanota.com tuta.io tuta.com tutamail.com|fastmail.com fastmail.fm|hushmail.com|duck.com' +
      '|inbox.com|juno.com netzero.net netzero.com|earthlink.net mindspring.com|comcast.net|att.net ameritech.net pacbell.net swbell.net prodigy.net' +
      '|sbcglobal.net|verizon.net|bellsouth.net|cox.net|charter.net|rr.com twc.com roadrunner.com spectrum.net' +
      '|centurylink.net embarqmail.com centurytel.net q.com|frontier.com frontiernet.net|windstream.net|optonline.net optimum.net suddenlink.net' +
      '|mediacombb.net mchsi.com|tds.net|cableone.net|wowway.com|hughes.net|bell.net sympatico.ca|rogers.com|shaw.ca|telus.net|videotron.ca'
    ).split('|').flatMap((g) => g.split(' ').map((h, i, all) => [h, all[0]]))
  );
  function normEmail(s) {
    const m = lower(s).trim().replace(/^mailto:/, '').split('?')[0].match(EMAIL_RE);
    return m ? m[0] : '';
  }
  const emailDomain = (s) => normEmail(s).split('@').pop();
  // Also a country's own version: yahoo.ca, hotmail.co.uk, live.com.mx.
  const COUNTRY_MAIL = /^(yahoo|hotmail|outlook|live|msn|aol|gmx|yandex)\.[a-z]{2,3}(\.[a-z]{2})?$/;
  const publicMailBrand = (domain) => PUBLIC_MAIL[domain] || PUBLIC_MAIL[domain.split('.').slice(-2).join('.')] || PUBLIC_MAIL[domain.replace(COUNTRY_MAIL, '$1.com')] || '';
  let myAddrMem = '';
  let myAddrMissAt = 0;
  function myGmailAddr() {
    if (myAddrMem) return myAddrMem;
    myAddrMem = normEmail(document.title);
    if (myAddrMem || Date.now() - myAddrMissAt < 10000) return myAddrMem;
    const nodes = document.querySelectorAll('a[aria-label*="Google Account"], a[href*="SignOutOptions"], a[aria-label*="@"], img[aria-label*="@"], [data-identifier]');
    for (const n of nodes) {
      myAddrMem = normEmail(['aria-label', 'data-identifier', 'href'].map((a) => n.getAttribute(a) || '').join(' '));
      if (myAddrMem) return myAddrMem;
    }
    myAddrMissAt = Date.now();
    return '';
  }
  function isSelfOrCoworkerAddr(addr) {
    const e = normEmail(addr);
    const mine = myGmailAddr();
    if (!e || !mine) return false;
    return e === mine || (emailDomain(e) === emailDomain(mine) && !publicMailBrand(emailDomain(e)));
  }
  function isBoardOrSystemAddr(addr) {
    const e = normEmail(addr);
    return (
      !e ||
      /^(no-?reply|noreply|mailer-daemon|notifications?|postedloads|donotreply|do-not-reply)(\+.*)?@/.test(e) ||
      /^(sylectus\.com|dat\.com|truckstop\.com|123loadboard\.com|loadboard\.com|u-?ship\.com|convoy\.com|transfix\.io)$/.test(emailDomain(e))
    );
  }
  const isSkipCarrierAddr = (addr) => isBoardOrSystemAddr(addr) || isSelfOrCoworkerAddr(addr);

  // ==== The email / domain check pill ====
  const sameMailbox = (a, b) => a.replace('@googlemail.com', '@gmail.com') === b.replace('@googlemail.com', '@gmail.com');
  // look: 'warn', 'fail' or 'pass'
  function domainTip(from, look, status, list) {
    if (!from) return 'No carrier email in this message';
    const icon = { warn: '\u26a0 ', fail: '\u2715 ', pass: '\u2713 ' }[look] || '';
    const lines = [{ text: icon + status, cls: 'ss-tip-' + look }, { text: 'This email came from', cls: 'ss-tip-small' }, { text: from, cls: 'ss-tip-from ss-tip-' + look }];
    if (list.length) lines.push({ text: 'On Highway', cls: 'ss-tip-small' }, { text: list[0], logo: HWY_LOGO, tag: list.length > 1 ? 'Main' : '' });
    list.slice(1, 9).forEach((e) => lines.push({ text: e.replace(/^holder@/, '@'), cls: 'ss-tip-in' }));
    if (list.length > 9) lines.push({ text: '+' + (list.length - 9) + ' more', cls: 'ss-tip-in' });
    if (look === 'warn') lines.push({ text: 'Call to confirm.', cls: 'ss-tip-foot' });
    return { plain: lines.map((l) => l.text).join('\n'), lines };
  }
  function emailPill(gmailAddr, hwyEmails) {
    const from = normEmail(gmailAddr);
    const list = uniq((hwyEmails || []).map(normEmail)).filter(Boolean);
    const brand = publicMailBrand(emailDomain(from));
    const domains = list.map(emailDomain);
    const pill = (text, look, status, more) => ({ text, cls: 'hwy-mc-' + ({ warn: 'unmatch', none: 'wait' }[look] || look), title: domainTip(from, look, status, list), ...more });
    if (!from) return pill('No Carrier Email', 'none');
    if (isSelfOrCoworkerAddr(from)) return { text: 'Team Email', cls: 'hwy-mc-wait', title: 'Sent by your team' };
    if (list.some((e) => sameMailbox(e, from))) return pill('Email \u2713', 'pass', 'Same email as on Highway');
    if (domains.includes(emailDomain(from)) && !brand) return pill('Domain \u2713', 'pass', 'Same domain as on Highway');
    const unsure = (status) => pill("Can't Verify", 'warn', status, { envelope: true });
    if (!list.length) return unsure('No email on Highway');
    // A free address (Gmail, Yahoo) says nothing about the company: it is the exact one, or it can't be verified.
    const free = domains.filter((d) => publicMailBrand(d));
    if (brand) return unsure(free.length ? 'Not the email on Highway' : 'Highway has a company email');
    if (free.length === domains.length) return unsure('Highway only has free emails');
    return pill('Email Mismatch', 'fail', "Domain doesn't match Highway");
  }
  // Highway's email list is only known once the carrier detail came back. Until then: "Email ?".
  function hwyEmailsKnown(h) {
    if (!h || h.nocache || h.login) return false;
    return !h.id || !!h.emails?.length || hwyParts(h).includes('d');
  }
  function emailPillFor(gmailAddr, h) {
    const from = normEmail(gmailAddr);
    if (hwyEmailsKnown(h) || !from || isSelfOrCoworkerAddr(from)) return emailPill(gmailAddr, h?.emails);
    return {
      text: 'Email ?',
      cls: 'hwy-mc-wait',
      title: "Waiting for Highway's emails for this carrier"
    };
  }

  // ==== Which MCs each sender used in a thread (kept 7 days, the oldest day goes as a new one starts) ====
  let addrMcMem = null;
  let addrMcTimer = 0;
  let addrMcDay = '';
  const dayStart = (back) => new Date(new Date().setHours(0, 0, 0, 0)).setDate(new Date().getDate() - back);
  // A thread without its own Gmail ID is only known by its subject ("#inbox..."), so it is kept for one day.
  function recentMcs(all) {
    const [week, today] = [dayStart(MC_DAYS - 1), dayStart(0)];
    const recs = Object.entries(all).filter(([k, rec]) => rec?.ts >= (k[0] === '#' ? today : week));
    return Object.fromEntries(recs.sort((a, b) => b[1].ts - a[1].ts).slice(0, MC_MAX));
  }
  function loadAddrMcMap() {
    const day = new Date().toDateString();
    if (!addrMcMem || addrMcDay !== day) addrMcMem = recentMcs(addrMcMem || readObj(ADDR_MC_KEY) || {});
    addrMcDay = day;
    return addrMcMem;
  }
  function saveAddrMcNow() {
    if (!addrMcTimer) return;
    clearTimeout(addrMcTimer);
    addrMcTimer = 0;
    // Other tabs save here too: the newest of each wins, so a removed carrier stays removed.
    const mine = loadAddrMcMap();
    Object.entries(readObj(ADDR_MC_KEY) || {}).forEach(([k, rec]) => {
      if (!(mine[k]?.ts >= rec?.ts)) mine[k] = rec;
    });
    addrMcMem = recentMcs(mine);
    saveObj(ADDR_MC_KEY, addrMcMem);
  }
  const saveAddrMcSoon = () => (addrMcTimer = addrMcTimer || setTimeout(saveAddrMcNow, 700));
  const addrMcKey = (tid, email) => tid + '\x1e' + email;
  function rememberAddrMc(addr, mcs, tid) {
    const e = normEmail(addr);
    if (!e || !tid || isSkipCarrierAddr(e)) return;
    const good = (list) => uniq(list || []).filter((mc) => mc && !shouldIgnore(mc));
    const map = loadAddrMcMap();
    const key = addrMcKey(tid, e);
    const prev = map[key]?.mcs || [];
    // A cut-off preview (MC 1234) goes once the whole number (MC 123456) is known.
    const merged = good(prev.concat(mcs || [])).filter((mc, i, all) => !all.some((f) => f !== mc && f.startsWith(mc)));
    if (!good(mcs).length || merged.join() === prev.join()) return;
    map[key] = { mcs: merged, ts: Date.now() };
    saveAddrMcSoon();
  }
  function assignedMcsForAddr(addr, tid) {
    const rec = tid && loadAddrMcMap()[addrMcKey(tid, normEmail(addr))];
    return uniq(rec?.mcs || []).filter((mc) => mc && !shouldIgnore(mc) && !threadCutSnippetMc(mc));
  }
  // The carriers of a whole thread, as the bar showed them last. Kept in the same map.
  function savedMcs(key) {
    return uniqMcs(key && loadAddrMcMap()[key]?.mcs);
  }
  function saveThreadMcs(key, mcs) {
    const map = loadAddrMcMap();
    const ts = Date.now();
    if (!key || !mcs.length || (isToday(map[key]?.ts) && savedMcs(key).join() === mcs.join())) return;
    // Its 7 days start again each day the thread is opened, also for its senders.
    Object.keys(map).forEach((k) => k.startsWith(addrMcKey(key, '')) && (map[k].ts = ts));
    map[key] = { mcs: mcs.slice(0, 20), ts };
    saveAddrMcSoon();
  }
  function forgetThreadMc(key, mc) {
    Object.entries(loadAddrMcMap()).forEach(([k, rec]) => {
      if (k.split('\x1e')[0] === key) Object.assign(rec, { mcs: rec.mcs.filter((m) => m !== mc), ts: Date.now() });
    });
    scanGen++;
    topBar.since = 0;
    saveAddrMcSoon();
    schedulePaintBar();
  }
  // Saved carriers that are not in the emails being read ("MC 1234" was a cut-off preview of MC 123456).
  // With more than one carrier, each keeps its own sender.
  function savedItems(key, root, items) {
    const old = savedMcs(key).filter((mc) => !items.some((it) => it.mc.startsWith(mc)));
    if (items.length + old.length < 2) return old.map((mc) => ({ mc, msg: threadMessages(root).slice(-1)[0] || root, rate: null }));
    const senders = Object.entries(loadAddrMcMap()).filter(([k]) => k.startsWith(addrMcKey(key, '')));
    return old.map((mc) => ({ mc, msg: el('div'), rate: null, from: senders.find(([, rec]) => rec.mcs.includes(mc))?.[0].split('\x1e')[1] || '' }));
  }
  const THREAD_ID_ATTRS = ['data-legacy-thread-id', 'data-thread-perm-id', 'data-thread-id'];
  const attrThreadId = (n) => THREAD_ID_ATTRS.map((a) => n.getAttribute(a)).find(Boolean)?.replace(/^#/, '') || '';
  function hashThreadId() {
    const hash = location.hash;
    const tagged = hash.match(/(?:thread-f:|thread-a:|th\/)([A-Za-z0-9:_-]+)/i);
    if (tagged) return tagged[1];
    const parts = hash.replace(/^#\/?/, '').split('/').map((p) => (quiet(() => decodeURIComponent(p)) || '').split('?')[0]);
    return parts.reverse().find((p) => p.length >= 8 && (/^FMfc/i.test(p) || /^[0-9a-f]{12,}$/i.test(p) || p.length >= 16)) || '';
  }
  function gmailThreadId(node) {
    const memo = memoTask().tids;
    if (!memo.has(node)) memo.set(node, findGmailThreadId(node));
    return memo.get(node);
  }
  function findGmailThreadId(node) {
    let n = (node?.querySelectorAll && [...node.querySelectorAll(THREAD_SUBJ_SEL)].find(isShown)) || node;
    for (let hops = 0; n && n !== document.body && hops < 20 && !n.matches('tr.zA'); hops++, n = n.parentElement) {
      const marked = n.querySelectorAll('tr.zA').length > 3 ? null : n.querySelector('[data-legacy-thread-id], [data-thread-perm-id], [data-thread-id]');
      const id = attrThreadId(n) || (marked && !marked.closest('tr.zA') && attrThreadId(marked));
      if (id) return id;
    }
    return hashThreadId();
  }

  // ==== Saved results. Highway and Carrier411 results are kept for the day and shared by all tabs. ====
  const caches = {
    hwy: { key: CACHE_KEY, mem: null, dirty: false },
    c411: { key: C411_CACHE_KEY, mem: null, dirty: false }
  };
  let cacheWriteTimer = 0;
  function readCache(which) {
    const c = caches[which];
    if (c.mem) return c.mem;
    c.mem = readObj(c.key) || {};
    // Older versions saved some Carrier411 results under "MC123456": keep the newest under "123456".
    Object.keys(c.mem).forEach((k) => {
      const n = normMc(k);
      if (n === k) return;
      if (n && !(c.mem[n]?.ts > c.mem[k]?.ts)) c.mem[n] = c.mem[k];
      delete c.mem[k];
    });
    return c.mem;
  }
  function touchCache(which) {
    dropStaleCache(readCache(which));
    caches[which].dirty = true;
    cacheWriteTimer = cacheWriteTimer || setTimeout(persistCaches, 800);
  }
  // Another tab may have saved since we read: keep the newest of each carrier.
  function persistCaches() {
    clearTimeout(cacheWriteTimer);
    cacheWriteTimer = 0;
    saveAddrMcNow();
    Object.keys(caches).forEach((which) => {
      const c = caches[which];
      if (!c.dirty) return;
      c.dirty = false;
      const disk = readObj(c.key) || {};
      Object.keys(disk).forEach((k) => {
        const [mine, theirs] = [c.mem[k], disk[k]];
        if (!theirs) return;
        const [first, second] = !mine || (theirs.ts || 0) > (mine.ts || 0) ? [theirs, mine] : [mine, theirs];
        c.mem[k] = which === 'hwy' ? mergeHwyParts(first, second) : first;
      });
      dropStaleCache(c.mem);
      saveObj(c.key, c.mem);
    });
  }
  // Results from before an update are dropped, so a changed lookup starts clean.
  function resetCachesOnUpdate() {
    if (read(CACHE_VER_KEY, '') === SCRIPT_VERSION) return;
    Object.values(caches).forEach((c) => {
      c.mem = {};
      save(c.key, '{}');
    });
    save(CACHE_VER_KEY, SCRIPT_VERSION);
  }
  const isToday = (ts) => new Date(ts).toDateString() === new Date().toDateString();
  function cacheStillGood(hit) {
    if (!hit?.ts) return false;
    return fgGood(hit) ? isToday(hit.ts) : Date.now() - hit.ts < 120000;
  }
  function dropStaleCache(all) {
    const byAge = Object.keys(all).sort((a, b) => (all[b]?.ts || 0) - (all[a]?.ts || 0));
    byAge.filter((k, i) => i >= 80 || !cacheStillGood(all[k])).forEach((k) => delete all[k]);
  }
  function getCached(mc) {
    const hit = readCache('hwy')[mc];
    return cacheStillGood(hit) && fgGood(hit) ? hit : null;
  }

  // ==== Highway: which parts of a carrier are loaded. d = detail, s = safety, c = connection, i = insurance ====
  const HWY_PART_FIELDS = {
    d: ['emails', 'alerts', 'alertTypes', 'phone'],
    s: ['safety', 'safetyParts', 'safetyDate'],
    c: ['connStatus', 'dnu', 'dnuNote', 'connAt', 'dnuBy', 'dnuAt', 'invBy', 'invAt', 'cmpBy', 'cmpAt'],
    i: ['cargoAmt', 'bipdAmt', 'glAmt']
  };
  const hwyParts = (rec) => (typeof rec?.xd === 'string' ? rec.xd.replace('-', '') : '');
  function hwyPartsWanted(hit) {
    return [
      extrasOn('hwy', ['domain', 'alerts']) || !hit?.assessment ? 'd' : '',
      extrasOn('hwy', ['safety']) ? 's' : '',
      extrasOn('hwy', ['connection', 'dnu']) ? 'c' : '',
      extrasOn('hwy', ['cargo', 'bipd', 'gl']) ? 'i' : ''
    ].join('');
  }
  // A connected record saved before the invite details were stored: fetch them once more.
  const connDateMissing = (hit) => !!hit?.id && connKind(hit.connStatus) === 'connected' && (typeof hit.connAt !== 'string' || typeof hit.invAt !== 'string');
  function hwyPartsMissing(hit) {
    const have = hwyParts(hit);
    return [...hwyPartsWanted(hit)].filter((p) => {
      if (p === 'd') return !(have.includes('d') && hit.assessment && typeof hit.phone === 'string');
      if (p === 'c') return !have.includes('c') || (extrasOn('hwy', ['connection']) && connDateMissing(hit));
      return !have.includes(p);
    });
  }
  function cacheNeedsHwyExtras(hit) {
    if (!hit?.id) return false;
    if (!hit.xd || (extrasOn('hwy', ['connection']) && connDateMissing(hit))) return true;
    return [...hwyPartsWanted(hit)].some((p) => !hit.xd.includes(p));
  }
  // A copy of base plus every part that other finished and base did not (same Highway carrier only).
  function mergeHwyParts(base, other) {
    if (!base?.id || base.id !== other?.id) return base;
    const extra = [...hwyParts(other)].filter((p) => !hwyParts(base).includes(p) && HWY_PART_FIELDS[p]);
    if (!extra.length) return base;
    const out = { ...base, xd: hwyParts(base) + extra.join('') };
    extra.forEach((p) => HWY_PART_FIELDS[p].forEach((f) => (out[f] = other[f])));
    return out;
  }
  const HWY_EMPTY = {
    name: null, assessment: null, fleet: null, safety: null, safetyParts: null, safetyDate: null, alerts: null, alertTypes: null,
    cargoAmt: null, bipdAmt: null, glAmt: null, connStatus: null, dnu: false, emails: [], id: null, dot: ''
  };
  const HWY_SAVED = Object.keys(HWY_EMPTY).concat('partialWhy dnuNote connAt dnuBy dnuAt invBy invAt cmpBy cmpAt phone xd vehicles'.split(' '));
  function setCached(mc, data) {
    const all = readCache('hwy');
    const prev = all[mc] || {};
    const rec = { ts: Date.now() };
    HWY_SAVED.forEach((k) => (rec[k] = data[k] === undefined ? HWY_EMPTY[k] : data[k]));
    ['partialWhy', 'vehicles'].forEach((k) => (rec[k] = rec[k] || prev[k]));
    all[mc] = mergeHwyParts(rec, prev);
    touchCache('hwy');
  }
  // Save a carrier, show it everywhere it appears.
  function showHwy(mc, result) {
    setCached(mc, result);
    if (!mcStore[mc]) return;
    mcStore[mc].hwy = result;
    notifyMc(mc);
  }

  // ==== Highway: requests ====
  const HWY_API = 'https://highway.com/monitor/api/v1/';
  const enc = encodeURIComponent;
  const isChallenge = (text) => /Just a moment|challenges\.cloudflare\.com/i.test(text);
  // Surely signed out (as opposed to a random 403).
  function hwyLogoutEvidence(res) {
    const text = String(res.responseText || '').trim();
    if (isChallenge(text)) return false;
    if (res.status === 401 || /\/broker\/login|\/onboarding\/sign-|\/users\/sign_in|\/login/i.test(res.finalUrl || '')) return true;
    return !/^[{[]/.test(text) && /<html|<!doctype/i.test(text) && /password|sign in|log in|broker\/login/i.test(text);
  }
  const httpOk = (res) => res.status >= 200 && res.status < 300;
  // fail(why) returns the handler for that failure.
  const request = (url, accept, timeout, fail, onload, more) =>
    GM_xmlhttpRequest({ method: 'GET', url, anonymous: false, timeout, headers: { Accept: accept }, onload, onerror: fail('network'), ontimeout: fail('timeout'), onabort: fail('abort'), ...more });
  const hwyRequests = {};
  function gmGet(url, mc) {
    return new Promise((resolve, reject) => {
      let req = null;
      const settle = (fn, arg) => {
        if (mc && hwyRequests[mc]) hwyRequests[mc].delete(req);
        fn(arg);
      };
      const fail = (msg) => () => settle(reject, new Error(msg));
      req = request(url, 'application/json', 10000, fail, (res) => {
        const text = String(res.responseText || '');
        const sure = hwyLogoutEvidence(res);
        const ok = httpOk(res);
        const json = ok && !sure && parseJson(text);
        if (json) return settle(resolve, json.v);
        if (sure || (res.status === 403 && !isChallenge(text)) || (ok && /<html|<!doctype/i.test(text))) return settle(reject, Object.assign(new Error('login'), { code: 'login', sure }));
        fail(ok ? 'bad json' : 'HTTP ' + res.status)();
      });
      if (mc && req) (hwyRequests[mc] = hwyRequests[mc] || new Set()).add(req);
    });
  }
  function parseJson(text) {
    try {
      return { v: JSON.parse(text) };
    } catch (e) {
      return null;
    }
  }
  function abortHwy(mc) {
    [...(hwyRequests[mc] || [])].forEach((r) => quiet(() => r.abort()));
    delete hwyRequests[mc];
  }
  function searchUrl(mc, prefix) {
    return API_SEARCH_BASE + (prefix ? '&q%5Bidentifiers_value_non_padded_start%5D=' : '&q%5Bidentifiers_value_eq%5D=') + enc(mc);
  }

  // ==== Highway: reading a carrier record ====
  function jsonWalk(obj, fn, depth = 0) {
    if (!isObj(obj) || depth > 8) return;
    fn(obj);
    (Array.isArray(obj) ? obj.slice(0, 40) : Object.values(obj)).forEach((v) => jsonWalk(v, fn, depth + 1));
  }
  function firstList(src, keys) {
    if (Array.isArray(src)) return src;
    return (isObj(src) && keys.map((k) => src[k]).find(Array.isArray)) || null;
  }
  // MC or DOT numbers from an identifiers list.
  function idsOf(list, types) {
    const hits = (Array.isArray(list) ? list : []).filter((id) => id && types.includes(String(id.is_type || id.type || '').toUpperCase()));
    return uniq(hits.map((id) => (types[0] === 'MC' ? normMc(id.value_non_padded || id.value) : digits(id.value || id.value_non_padded)))).filter(Boolean);
  }
  const mcsFromCarrier = (obj) => uniq([obj?.identifiers, obj?.carrier?.identifiers].flatMap((l) => idsOf(l, ['MC'])));
  function pickDot(obj) {
    let found = idsOf(obj?.identifiers, ['DOT', 'USDOT'])[0] || idsOf(obj?.carrier?.identifiers, ['DOT', 'USDOT'])[0] || '';
    if (!found) jsonWalk(obj, (n) => (found = found || idsOf(n.identifiers, ['DOT', 'USDOT'])[0] || ''));
    return found;
  }
  function pickCarrierByMc(data, mc) {
    return (firstList(data, ['carriers', 'results', 'data', 'items']) || []).find((c) => idsOf(c?.identifiers, ['MC']).includes(mc)) || null;
  }
  // Why Highway says Partial / Fail: the rules that did not pass.
  const HWY_RULE_LABELS = {
    authority_age_requirement: 'Authority age requirement not met',
    dot_age_requirement: 'DOT age requirement not met',
    has_carb_truck_bus: 'CARB truck and bus requirement not met',
    has_dot_number: 'No DOT number',
    has_mc_number: 'No MC number',
    has_no_published_identity_alerts: 'Identity alerts published',
    has_verified_manually_entered_identifier: 'Identifier not verified',
    has_verified_physical_location_activity: 'Physical location activity not verified',
    motus_active_intrastate_only_carrier: 'Intrastate-only carrier',
    motus_authorized_for_property_excluding_broker: 'Not authorized for property',
    motus_dot_status_active: 'DOT status not active',
    multi_currency_bipd_requirement: 'Auto liability insurance requirement not met',
    multi_currency_cargo_requirement: 'Cargo insurance requirement not met',
    multi_currency_trailer_interchange_requirement: 'Trailer interchange insurance requirement not met',
    new_jersey_auto_plus_umbrella_or_excess_liability: 'New Jersey liability requirement not met',
    no_active_oos_orders: 'Active out-of-service order',
    no_open_or_sold_ownership_attestation: 'Ownership attestation open',
    safety_rating_satisfactory_or_unrated: 'Safety rating not satisfactory'
  };
  const capFirst = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const hwyRuleLabel = (key) => HWY_RULE_LABELS[key] || capFirst(key.replace(/_/g, ' ').trim()) + ' not met';
  function pickPartialReasons(obj) {
    const groups = (obj?.rules_assessment || obj?.carrier?.rules_assessment)?.classifications;
    if (!isObj(groups)) return null;
    const list = Object.values(groups);
    const out = list.flatMap((g) =>
      Object.entries(g?.rules || {})
        .map(([key, rule]) => [key, lower(rule?.result)])
        .filter(([, r]) => r && r !== 'pass')
        .map(([key, r]) => (list.length > 1 && (g.name || g.classification) ? (g.name || g.classification) + ': ' : '') + hwyRuleLabel(key) + (r === 'incomplete' ? ' (incomplete)' : ''))
    );
    return uniq(out).slice(0, 12);
  }
  function pickAssessment(obj) {
    const word = (v) => {
      const r = lower(v).replace(/[\s-]+/g, '_');
      return r === 'fail' ? 'Fail' : r === 'pass' ? 'Pass' : r.includes('partial') ? 'Partial Pass' : r.includes('incomplete') ? 'Incomplete' : null;
    };
    const own = word((obj?.rules_assessment?.summary || obj?.carrier?.rules_assessment?.summary)?.overall_result);
    if (own) return own;
    const raw = JSON.stringify(obj) || '';
    return word(raw.match(/"overall_result"\s*:\s*"([^"]+)"/i)?.[1]) || (/partial[_\s-]*pass/i.test(raw) ? 'Partial Pass' : null);
  }
  function pickFleet(obj) {
    const ep = obj.equipment_portfolio || obj.carrier?.equipment_portfolio || obj.equipment?.summary || obj.equipment;
    const n = ep?.total_observed_power_units;
    if (typeof n === 'number' || /^\d+$/.test(n)) return Number(n);
    const m = JSON.stringify(obj).match(/"total_observed_power_units"\s*:\s*(\d+)/);
    return m ? Number(m[1]) : null;
  }
  const BASIC_MEASURES = {
    unsafe_driving_measure: 'Unsafe Driving',
    hos_compliance_measure: 'HOS',
    vehicle_maintenance_measure: 'Vehicle',
    substance_alcohol_measure: 'Substances',
    controlled_substance_measure: 'Substances',
    driver_fitness_measure: 'Fitness'
  };
  // The newest safety snapshot. Unsafe Driving is the score shown on the pill.
  function pickSafetyDetail(obj) {
    const list = Array.isArray(obj?.sms_basics) ? obj.sms_basics.filter(Boolean) : [];
    const latest = [...list].sort((a, b) => String(b.file_date || '').localeCompare(String(a.file_date || '')))[0];
    const parts = Object.keys(BASIC_MEASURES)
      .filter((k) => isNum(latest?.[k]))
      .map((k) => ({ label: BASIC_MEASURES[k], value: Number(latest[k]) }))
      .filter((p, i, all) => all.findIndex((x) => x.label === p.label) === i);
    if (!parts.length) return null;
    return { value: (parts.find((p) => p.label === 'Unsafe Driving') || parts[0]).value, parts, date: latest.file_date || null };
  }
  function pickAlerts(obj) {
    let count = null;
    const types = [];
    const take = (list, keys) => {
      if (!Array.isArray(list)) return;
      count = list.length;
      list.filter(Boolean).forEach((a) => types.push(String(keys.map((k) => a[k]).find(Boolean) || '')));
    };
    jsonWalk(obj, (node) => {
      take(node.identity_alerts, ['type', 'kind', 'category', 'name', 'title']);
      if (typeof node.open_identity_alerts_count === 'number') count = node.open_identity_alerts_count;
      const sum = node.identity_alerts_summary;
      const c = typeof sum?.open_count === 'number' ? sum.open_count : sum?.count;
      if (typeof c === 'number') count = c;
      if (node.has_identity_alerts === true && count == null) count = 1;
      take(node.published_identity_alerts, ['type', 'is_type', 'kind', 'category', 'name', 'title']);
    });
    if (count == null && /"identity_alerts"/i.test(JSON.stringify(obj))) count = 0;
    return { count, types };
  }
  // First 10-digit US number under a phone key (contact info first).
  function nanp10(v) {
    const d = digits(v == null ? '' : v).replace(/^1(?=\d{10}$)/, '').slice(-10);
    return d.length === 10 ? d : '';
  }
  function pickHwyPhone(obj) {
    let seen = 0;
    const phone = (v) => {
      const d = digits(v).replace(/^1(?=\d{10}$)/, '');
      return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : '';
    };
    const walk = (o, depth) => {
      if (!isObj(o) || depth > 4 || ++seen > 400) return '';
      const all = Object.entries(o);
      const own = all.filter(([k, v]) => !isObj(v) && /phone|telephone/i.test(k) && !/fax|ext|type|verified|country/i.test(k)).map(([, v]) => phone(v)).find(Boolean);
      if (own) return own;
      for (const [k, v] of all) {
        const got = isObj(v) && !/fax/i.test(k) && walk(v, depth + 1);
        if (got) return got;
      }
      return '';
    };
    return walk(obj?.contact_information, 0) || walk(obj, 0);
  }
  function collectHwyEmails(obj) {
    const from = (n) => (typeof n === 'string' ? n : n ? [n.email, n.value].find((x) => typeof x === 'string') ?? (n.email_address ? from(n.email_address) : n.domain || '') : '');
    const ci = obj?.contact_information || {};
    const lists = [ci.email_addresses, obj?.email_addresses, ci.contacts, obj?.contacts, obj?.company_domains];
    return lists.flatMap((l, i) =>
      (Array.isArray(l) ? l : [])
        .map(from)
        .map((v) => (v && !v.includes('@') && i > 3 ? 'holder@' + v : v))
        .map((v) => lower(v).trim().replace(/^mailto:/, '').split('?')[0])
        .filter((v) => v.includes('@') && !v.endsWith('@highway.com'))
    );
  }
  const asMoney = (v) => {
    const s = typeof v === 'number' ? String(v) : typeof v === 'string' ? v.replace(/[$,\s]/g, '') : '';
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  };
  const POLICY_FIELDS = {
    motor_truck_cargo: ['cargoAmt', 'limit'],
    automobile_liability: ['bipdAmt', 'combined_single_limit', 'limit'],
    commercial_general_liability: ['glAmt', 'general_aggregate', 'each_occurrence', 'limit']
  };
  function applyHwyInsurance(result, data) {
    (firstList(data, ['insurance_policies', 'data']) || []).forEach((p) => {
      const [field, ...limits] = POLICY_FIELDS[p?.is_type || p?.type] || [];
      if (!field || /cancel|inactive|expire/i.test(p.status || '')) return;
      const values = limits.flatMap((t) => (p.insurance_limits || []).filter((l) => l?.is_type === t).map((l) => asMoney(l.value)));
      const n = values.concat(asMoney(p.limit)).find((v) => v != null);
      if (n != null) result[field] = n;
    });
    // Highway answered and lists no such policy.
    Object.entries({ cargo: 'cargoAmt', bipd: 'bipdAmt', gl: 'glAmt' }).forEach(([id, f]) => {
      if (extrasOn('hwy', [id]) && result[f] == null) result[f] = 0;
    });
  }

  // ==== Highway: connection (Connected / Do Not Use) ====
  const normConnStatus = (status) => lower(status).replace(/[\s-]+/g, '_');
  const connKind = (status) => (/^(onboarded|connected)$/.test(normConnStatus(status)) ? 'connected' : 'none');
  const isDnuStatus = (status) => /^do_not_(dispatch|use)$/.test(normConnStatus(status));
  const connRecords = (src) => firstList(src, ['connections', 'data', 'results', 'items', 'records']);
  function connFirst(src) {
    const list = connRecords(src);
    if (list) return list[0] || null;
    return src?.connection || (src?.status && (src.carrier_id || src.issuer_id) ? src : null);
  }
  function connDateOf(c) {
    const v = c?.created_at || c?.connected_at || c?.onboarded_at || c?.receiver?.signed_contract?.signed_at;
    return typeof v === 'string' ? v : '';
  }
  function applyHwyConn(result, src) {
    const list = connRecords(src);
    const conn = connFirst(src);
    if (list && typeof result.connAt !== 'string') result.connAt = '';
    if (list && !list.length && result.connStatus == null) result.connStatus = '';
    if (!conn) return;
    result.connStatus = normConnStatus(conn.status);
    result.dnu = isDnuStatus(result.connStatus) || conn.do_not_dispatch === true || conn.do_not_use === true;
    if (conn.notes) result.dnuNote = String(conn.notes);
    if (conn.last_updated_by?.full_name) result.dnuBy = nameCase(conn.last_updated_by.full_name);
    if (conn.notes_updated_at) result.dnuAt = String(conn.notes_updated_at);
    const at = connDateOf(conn) || (list || []).filter((c) => connKind(c?.status) === 'connected').map(connDateOf).find(Boolean);
    if (at) result.connAt = at;
  }
  // The connections answer is final: a connected carrier without a date or a record gets '' so it is not asked again.
  function applyHwyConns(result, src) {
    applyHwyConn(result, src);
    if (connKind(result.connStatus) !== 'connected') return;
    result.connAt = result.connAt || '';
    if (!connFirst(src)) result.invAt = result.invAt || '';
  }
  // "4/17/26" in local time, or ''.
  function connDateText(iso) {
    const d = new Date(typeof iso === 'string' && iso ? iso : NaN);
    return isNaN(d) ? '' : d.getMonth() + 1 + '/' + d.getDate() + '/' + String(d.getFullYear()).slice(-2);
  }
  // "PETR LEUS" -> "Petr Leus"; mixed-case names stay as typed.
  function nameCase(n) {
    const s = String(n || '').trim();
    if (s !== s.toLowerCase() && s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
  }
  // "Invited by A B on 4/17/26" / "Completed 4/17/26 by C D"; parts without data are left out.
  const by = (who) => (who ? ' by ' + who : '');
  function connLines(h) {
    if (!h) return [];
    const [iAt, cAt] = [connDateText(h.invAt), connDateText(h.cmpAt)];
    const out = h.invBy || iAt ? ['Invited' + by(h.invBy) + (iAt ? ' on ' + iAt : '')] : [];
    if (h.cmpBy || cAt) out.push('Completed' + (cAt ? ' ' + cAt : '') + by(h.cmpBy));
    else if (out.length) out.push('Not yet completed by carrier');
    return out;
  }
  const connectedTip = (hwy) => connLines(hwy).join('\n') || 'Connected via Highway';
  function dnuTip(h) {
    const at = connDateText(h?.dnuAt);
    return 'DNU' + by(h?.dnuBy) + (at ? ' on ' + at : '') + (h?.dnuNote ? ': ' + h.dnuNote : '');
  }
  // Newest claimed invitation, else the newest one.
  function pickInvite(src) {
    const rank = (a) => (a.status === 'claimed' ? 1e15 : 0) + (Date.parse(a.created_at) || 0);
    return (firstList(src, ['connection_invitations', 'data']) || []).filter(Boolean).sort((a, b) => rank(b) - rank(a))[0];
  }
  // Who invited a connected carrier and who completed it: two more requests.
  async function loadConnMore(result, mc, data) {
    const c = connFirst(data);
    if (!c || connKind(result.connStatus) !== 'connected' || typeof result.invAt === 'string') return;
    const sc = c.receiver?.signed_contract || {};
    let failed = false;
    const get = (path) => gmGet(HWY_API + path, mc).catch(() => void (failed = true));
    const [inv, pk] = await Promise.all([
      c.issuer_id && c.carrier_id && get('connection_invitations?q%5Bissuer_id_eq%5D=' + enc(c.issuer_id) + '&q%5Bcarrier_id_eq%5D=' + enc(c.carrier_id)),
      sc.onboarding_packet_id && get('onboarding_packets/' + enc(sc.onboarding_packet_id))
    ]);
    const invite = pickInvite(inv);
    const who = invite?.invitors?.[0] || {};
    result.invBy = nameCase([who.first_name, who.last_name].join(' '));
    result.cmpAt = pk?.completed_at || sc.signed_at || '';
    result.cmpBy = nameCase(pk?.user_full_name || sc.signer_name);
    if (failed) throw new Error('invite details');
    result.invAt = invite?.created_at || '';
    showHwy(mc, result);
  }

  // ==== Highway: lookups. At most two carriers at a time; a failed one waits before it is tried again. ====
  const inflight = {};
  const hwyExtrasInflight = {};
  const hwyVehiclesInflight = {};
  const failAt = {};
  function noteFail(key, maxMs) {
    failAt[key] = { t: Date.now(), wait: Math.min(failAt[key] ? failAt[key].wait * 2 : 20000, maxMs) };
  }
  const failFresh = (key) => !!failAt[key] && Date.now() - failAt[key].t < failAt[key].wait;
  // Runs at most `max` jobs at once.
  function makeQueue(max) {
    let active = 0;
    const wait = [];
    const next = () => {
      if (active >= max || !wait.length) return;
      active++;
      wait.shift()().finally(() => {
        active--;
        next();
      });
    };
    return (job) =>
      new Promise((resolve, reject) => {
        wait.push(() => job().then(resolve, reject));
        next();
      });
  }
  function applyHwyDetail(result, detail) {
    result.assessment = pickAssessment(detail) || result.assessment;
    result.partialWhy = pickPartialReasons(detail) || result.partialWhy;
    result.fleet = result.fleet ?? pickFleet(detail);
    result.name = cleanCarrierName(result.name) || nameFromCarrierObj(detail) || null;
    result.phone = pickHwyPhone(detail) || result.phone || '';
    result.dot = pickDot(detail) || result.dot;
    applyHwyFacts(result, detail);
  }
  function applyHwyFacts(result, obj) {
    const alerts = pickAlerts(obj);
    if (alerts.count != null) Object.assign(result, { alerts: alerts.count, alertTypes: alerts.types });
    // The dispatch contact is the main email, so it goes first.
    const ci = obj?.contact_information || {};
    const isMain = (c) => lower(c?.is_type) === 'dispatch';
    const main = collectHwyEmails({ contacts: [ci.dispatch_contact].concat([ci.contacts, obj?.contacts, ci.email_addresses, obj?.email_addresses].flatMap((l) => (Array.isArray(l) ? l.filter(isMain) : []))).filter(Boolean) });
    result.emails = uniq(main.concat(result.emails || [], collectHwyEmails(obj)));
    applyHwyConn(result, obj);
    applyHwySafety(result, obj);
  }
  function applyHwySafety(result, obj) {
    const s = pickSafetyDetail(obj);
    if (s) Object.assign(result, { safety: s.value, safetyParts: s.parts, safetyDate: s.date });
  }
  const HWY_PART_JOBS = {
    d: { url: (id) => HWY_API + 'carriers/' + id, apply: applyHwyDetail },
    s: { url: (id) => HWY_API + 'carriers/' + id + '/safety', apply: applyHwySafety },
    c: { url: (id) => HWY_API + 'connections?q%5Bcarrier_id_eq%5D=' + enc(id) + '&page=1&per_page=5', apply: applyHwyConns, more: loadConnMore },
    i: { url: (id) => HWY_API + 'insurance_policies/active_by_carrier_id?with_cancelled=true&with_active_pending=true&carrier_id=' + enc(id), apply: applyHwyInsurance }
  };
  function loadHwyExtras(mc, id, result) {
    const failKey = 'x' + mc;
    if (!id || failFresh(failKey)) return Promise.resolve(result);
    if (hwyExtrasInflight[mc]) return hwyExtrasInflight[mc];
    const parts = hwyPartsMissing(result);
    let done = hwyPartsWanted(result);
    if (!parts.length) {
      if (!result.xd) {
        result.xd = '-';
        setCached(mc, result);
      }
      return Promise.resolve(result);
    }
    let okParts = '';
    let failed = false;
    const jobs = parts.map(async (p) => {
      const job = HWY_PART_JOBS[p];
      try {
        const data = await gmGet(job.url(id), mc);
        if (data) job.apply(result, data);
        okParts += p;
        showHwy(mc, result);
        if (job.more) await job.more(result, mc, data);
      } catch (e) {
        failed = true;
      }
    });
    return (hwyExtrasInflight[mc] = Promise.all(jobs).then(() => {
      if (failed) noteFail(failKey, 120000);
      else delete failAt[failKey];
      if (failed) done = okParts;
      const before = result.xd;
      const have = uniq([...hwyParts(result), ...done]).join('');
      if (have || !failed) result.xd = have || '-';
      setCached(mc, result);
      delete hwyExtrasInflight[mc];
      const shown = mcStore[mc]?.hwy;
      // "Domain ?" turns into the real check once the detail part is known.
      if (mcStore[mc] && result.xd !== before) {
        if (shown && shown !== result && shown.id === result.id) mcStore[mc].hwy = mergeHwyParts(result, shown);
        else if (!shown || shown.nocache) mcStore[mc].hwy = result;
        notifyMc(mc);
      }
      return result;
    }));
  }
  const alnum = (v) => String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  function slimVehicle(v) {
    const lcv = v?.latest_carrier_vehicle || v?.current_carrier_vehicle || v?.carrier_vehicle || v || {};
    const val = (x) => (isObj(x) ? x.number || x.value : x);
    const plate = alnum([lcv.license_plate_number, lcv.plate_number, lcv.plate, v?.license_plate_number, v?.plate_number, isObj(lcv.license_plate) && lcv.license_plate].map(val).find(Boolean));
    const vin = alnum(v?.vin || v?.VIN);
    const about = [v?.year, squash(v?.make)].filter(Boolean).join(' ').slice(0, 34);
    const type = lower(v?.is_type || v?.type || v?.vehicle_type);
    const kind = type.includes('trailer') ? 'trailer' : /power|^truck$|^tractor$/.test(type) ? 'truck' : 'other';
    return plate || vin ? { plate, vin, kind, about } : null;
  }
  function loadHwyVehicles(mc, id, result) {
    if (!id || !result || Array.isArray(result.vehicles) || result.vehiclesFailed) return Promise.resolve(result);
    const pages = async () => {
      const all = [];
      for (let page = 1; page <= 15; page++) {
        const data = await gmGet(HWY_API + 'carriers/' + enc(id) + '/vehicles?page=' + page + '&per_page=100', mc);
        const list = firstList(data, ['vehicles', 'carrier_vehicles', 'results', 'data', 'items']) || [];
        all.push(...list.map(slimVehicle).filter(Boolean));
        if (list.length < 50) return all;
      }
      // A very big fleet: a miss is then not proof.
      result.vehiclesCut = true;
      return all;
    };
    return (hwyVehiclesInflight[mc] =
      hwyVehiclesInflight[mc] ||
      pages()
        .then(
          (list) => {
            result.vehicles = list;
            showHwy(mc, result);
          },
          (err) => {
            if (err.sure) setSession('hwy', false);
            result.vehiclesFailed = true;
            notifyMc(mc);
          }
        )
        .then(() => {
          delete hwyVehiclesInflight[mc];
          return result;
        }));
  }
  async function fetchHwy(mc) {
    try {
      const best = pickCarrierByMc(await gmGet(searchUrl(mc), mc), mc) || pickCarrierByMc(await gmGet(searchUrl(mc, true), mc), mc);
      setSession('hwy', true);
      if (!best) {
        const miss = { ...HWY_EMPTY, emails: [], assessment: 'No MC match', connStatus: '' };
        setCached(mc, miss);
        return miss;
      }
      const phone = pickHwyPhone(best);
      const result = {
        ...HWY_EMPTY,
        name: nameFromCarrierObj(best) || null,
        assessment: pickAssessment(best),
        partialWhy: pickPartialReasons(best) || undefined,
        fleet: pickFleet(best),
        emails: [],
        id: best.id || null,
        dot: pickDot(best),
        mcList: mcsFromCarrier(best),
        ...(phone && { phone })
      };
      applyHwyFacts(result, best);
      Object.assign(result, { safetyParts: null, safetyDate: null });
      loadHwyExtras(mc, best.id, result);
      showHwy(mc, result);
      return result;
    } catch (err) {
      if (err.sure) setSession('hwy', false);
      return hwyFailResult(err.code === 'login');
    }
  }
  function hwyFailResult(login) {
    return { ...HWY_EMPTY, emails: [], assessment: login ? 'Sign in' : 'Lookup failed', login, nocache: true };
  }
  const hwyQueue = makeQueue(2);
  function lookupMc(mc, force) {
    if (force) {
      abortHwy(mc);
      delete hwyVehiclesInflight[mc];
    } else {
      const cached = getCached(mc);
      if (cached && cacheNeedsHwyExtras(cached)) loadHwyExtras(mc, cached.id, cached);
      if (cached) return Promise.resolve(cached);
      if (inflight[mc]) return inflight[mc];
      if (session.hwy === false) return Promise.resolve(hwyFailResult(true));
      if (failFresh('h' + mc)) return Promise.resolve(hwyFailResult(false));
    }
    const mine = hwyQueue(() => fetchHwy(mc)).then((r) => {
      if (inflight[mc] === mine) delete inflight[mc];
      if (r.nocache && !r.login) noteFail('h' + mc, 120000);
      else if (!r.nocache) delete failAt['h' + mc];
      return r;
    });
    return (inflight[mc] = mine);
  }
  // Highway's site changes pages without reloading (signing in included), so watch the address.
  function startHwyPageHint() {
    let last = '';
    const check = (force) => {
      if (document.hidden || (force !== true && location.href === last)) return;
      last = location.href;
      probeHwySession();
    };
    check(true);
    setInterval(check, 2500);
    window.addEventListener('pageshow', () => check(true));
    document.addEventListener('visibilitychange', () => check(true));
  }

  // ==== Carrier411: reading a company page. The site has no API, so these patterns follow its HTML. ====
  function stripHtml(html) {
    return String(html || '')
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#(\d{2,5});/g, (m, n) => String.fromCodePoint(n))
      .replace(/&quot;/gi, '"')
      .replace(/&amp;/gi, '&');
  }
  const grab = (text, re) => squash(text.match(re)?.[1]);
  function parseDollarLine(s) {
    const money = s.match(/\$[\s]*([\d,]+(?:\.\d+)?)/);
    const plain = !money && s.match(/\b(\d{1,3}(?:,\d{3}){1,3})\b/);
    const n = Number((money || plain || [])[1]?.replace(/,/g, '') ?? NaN);
    return isFinite(n) && (money || n >= 5000) ? n : null;
  }
  // Cargo and auto (BIPD) insurance amounts.
  function parseC411Coverage(plain) {
    const out = { cargoAmt: null, bipdAmt: null };
    let start = plain.search(/Insurance Status/i);
    if (start < 0) start = plain.search(/\bBIPD\s*(\/Primary)?\b/i);
    if (start < 0) return out;
    let slice = plain.slice(start, start + 4000);
    const cut = slice.search(/\n\s*(Inspections|Crashes|Census Data|SMS BASIC|Reported Items)\b/i);
    if (cut > 80) slice = slice.slice(0, cut);
    const pending = [];
    const loose = [];
    slice.split(/\n+/).map(squash).filter(Boolean).forEach((line) => {
      const dol = parseDollarLine(line);
      if (dol == null && /FILED|REQUIRED|CARGOREQ|BIPDREQ/i.test(line)) return;
      const kind = /\bBIPD\b/i.test(line) ? 'bipdAmt' : /\bCARGO\b/i.test(line) && !/claim|guard/i.test(line) ? 'cargoAmt' : '';
      if (kind && dol != null) out[kind] = dol;
      else if (kind) pending.push(kind);
      else if (dol != null) loose.push(dol);
    });
    // Labels first, amounts later: match them up in order.
    pending.forEach((kind) => {
      if (out[kind] == null && loose.length) out[kind] = loose.shift();
    });
    if (out.bipdAmt == null && /BIPD[\s\S]{0,100}\bNONE\b/i.test(slice)) out.bipdAmt = 0;
    if (out.cargoAmt == null && /CARGO[\s\S]{0,100}\bNONE\b/i.test(slice)) out.cargoAmt = 0;
    return out;
  }
  // FreightGuard reports: { date, type }
  function prettyFgReason(s) {
    const t = lower(squash(s));
    return capFirst(/unethical or deceptive business practices/.test(t) ? 'unethical or deceptive business practices' : t);
  }
  // "REPORTED ITEMS", every reason of all reports together, then the reports, newest first: "1.  AUG 8, 2024  866 DAYS".
  function c411Reports(plain) {
    const at = plain.search(/\bReported Items\b/i);
    const rest = at < 0 ? '' : plain.slice(at + 14);
    const end = rest.search(/Carrier Qualification|BASIC PERCENTILE|Insurance Status/i);
    const lines = rest.slice(0, end > 40 ? end : 4000).split(/\n+/).map(squash);
    const dateIn = (l) => (l.match(new RegExp(MONTH_DATE, 'i')) || []).find(readDate);
    const dates = lines.map(dateIn).filter(Boolean);
    const label = /^(?:ddid|submit|report age)|view report|freightguard reports?$|days$|^\S{20,}$/i;
    const reasons = uniq(lines.filter((l) => /^[a-z][a-z0-9 /,&'-]{3,70}$/i.test(l) && !label.test(l) && !dateIn(l)).map(prettyFgReason));
    const count = Number(grab(plain, /(\d+)\s+FreightGuard Reports?\s+(?:was|were) submitted/i)) || dates.length || (at < 0 ? 0 : 1);
    return {
      hasFg: count > 0,
      count,
      date: dates[0] || null,
      dates: dates.slice(0, 3),
      reasons,
      dbReport: DB_WORDS.test(reasons.join('. ')) || /DOUBLE\s+BROKERING\s+REPORTED/i.test(plain),
      dbCount: Number(grab(plain, /detected\s+(\d+)\s+FreightGuard Reports?\s+for double brokering/i)) || 0
    };
  }
  // ---- A broker can describe double brokering under another reason, so read the newest three comments for the words.
  // Only the broker's side, not the carrier's answer, and not "was not double brokered".
  const DB_WORDS = /\b(?:doubled?|dbl|triple|quadruple)[\s-]*brok(?!en)\w*|\b(?:re|co)[\s-]?broker(?:ed|ing|s)\b|\brebroker\b|(?<!\b(?:we|i)\s)\bbrokered\s+(?:out|our)\b|\bbrokers freight without\b/i;
  const DB_DENIED = /\b(?:not|never|no|without|cannot|(?:do|does|did|was|is|has|have|would|ca)n['\u2019]?t)\s+(?:(?:been|be|a|any|to)\s+)?(?:double|triple|re|co)[\s-]?brok\w*\b(?!\s+(?:policy|clause|rule|agreement))/gi;
  function dbSentence(comment) {
    const s = squash(comment).split(/(?<=[.!?])\s+/).find((x) => DB_WORDS.test(x.replace(DB_DENIED, '')));
    if (!s) return '';
    const from = s.length > 200 ? Math.max(0, s.search(DB_WORDS) - 90) : 0;
    return (from ? '\u2026' : '') + capFirst(lower(s.slice(from, from + 200))) + (s.length > from + 200 ? '\u2026' : '');
  }
  async function readBrokerComments(html) {
    const links = uniq([...html.matchAll(/viewratingpop\.cfm\?[^'"<>\s]+/gi)].map((m) => m[0].replace(/&amp;/g, '&'))).filter((u) => !/response/i.test(u));
    for (const u of links.slice(0, 3)) {
      const plain = squash(stripHtml(await gmGetHtml(C411_URL.replace(/[^/]*$/, u))));
      const text = dbSentence(grab(plain, /REPORTED COMMENTS(.*?)(?:RESPONSE FROM REPORTED COMPANY|$)/i));
      if (text) return { text, date: grab(plain, new RegExp('SUBMITTED (' + MONTH_DATE + ')', 'i')) };
    }
    return '';
  }
  // "View Authority Update History": every FMCSA update since 2005 with the status of each authority on that day.
  // Finds since when the carrier has had common or contract authority without a break.
  async function readAuthHistory(html) {
    const link = html.match(/namechange\.cfm\?[^'"<>\s)]+/i);
    if (!link) return {};
    const page = stripHtml(await gmGetHtml(C411_URL.replace(/[^/]*$/, link[0].replace(/&amp;/g, '&'))));
    const text = page.split(/\n+/).map(squash).filter(Boolean).join('\n');
    const rows = text.split(new RegExp('^(?=\\d+\\.\\s+' + MONTH_DATE + '$)', 'im')).slice(1).map((p) => ({
      date: grab(p, new RegExp('(' + MONTH_DATE + ')', 'i')),
      kind: grab(p, /^(COMMON|CONTRACT)\nACTIVE$/im).toLowerCase()
    }));
    const off = rows.findLastIndex((x) => !x.kind);
    const run = rows.slice(off + 1);
    if (!run.length) return {};
    let gap = off;
    while (gap > 0 && !rows[gap - 1].kind) gap--;
    return { since: run[0].date, moved: run.find((x) => x.kind !== run[0].kind)?.date || '', gap: gap > 0 ? rows[gap].date : '' };
  }
  function useAuthHistory(fg) {
    const h = fg.authHist;
    const months = h.since ? monthsSinceDate(parseAuthDate(h.since)) : null;
    if (!isNum(months) || months < fg.authMonths) return;
    if (fg.effectiveMonths === fg.authMonths) fg.effectiveMonths = months;
    Object.assign(fg, { authMonths: months, authSince: h.since });
  }
  function dbReportTip(fg) {
    if (!fg.dbReport) return 'Only in a broker\'s comment (FreightGuard ' + compactFgDate(fg.dbNote.date) + '):\n\u201c' + fg.dbNote.text + '\u201d';
    const n = fg.dbCount;
    return 'Carrier411: ' + (n && fg.count > n ? n + ' of ' + fg.count + ' FreightGuard reports are' : n > 1 ? n + ' FreightGuard reports' : 'FreightGuard report') + ' for double brokering';
  }
  // The newest three reports, then the reasons. A click on the pill opens the rest on Carrier411.
  function fgTip(fg) {
    const dates = (fg.dates?.length ? fg.dates : [fg.date]).filter(Boolean).slice(0, 3);
    const total = Math.max(fg.count || 1, dates.length);
    const ago = (d) => {
      const m = Math.floor(monthsSinceDate(parseAuthDate(d)) ?? -1);
      return m < 0 ? '' : m < 1 ? 'this month' : m < 12 ? plural(m, 'month') + ' ago' : plural(Math.floor(m / 12), 'year') + ' ago';
    };
    const lines = [{ text: total > 1 ? total + ' FreightGuard Reports' : 'FreightGuard Report', cls: 'ss-tip-fail' }];
    dates.forEach((d, i) => lines.push({ text: compactFgDate(d), cls: i ? '' : 'ss-tip-main', note: ago(d), tag: i || total < 2 ? '' : 'Latest' }));
    const reasons = fg.reasons || [];
    if (reasons.length) lines.push({ text: total > 1 ? 'Reasons in all reports' : 'Reasons', cls: 'ss-tip-small' }, ...reasons.slice(0, 6).map((r) => ({ text: r })));
    if (reasons.length > 6) lines.push({ text: '+' + (reasons.length - 6) + ' more' });
    lines.push({ text: total > dates.length ? 'Click to see all ' + total + ' on Carrier411' : 'Click to open Carrier411', cls: 'ss-tip-foot' });
    return { plain: lines.map((l) => [l.text, l.note, l.tag].filter(Boolean).join(' ')).join('\n'), lines };
  }
  // ---- Authority: "COMMON MAINTAINED: 6 YEARS 2 MONTHS", active since, DOT start, renames
  function c411MaintMonths(text) {
    const s = squash(text);
    const y = s.match(/(\d+(?:\.\d+)?)\s*YEARS?/i);
    const m = s.match(/(\d+(?:\.\d+)?)\s*MONTHS?/i);
    if (/^n\/?a\b/i.test(s) || (!y && !m)) return null;
    return (y ? Number(y[1]) : 0) * 12 + (m ? Number(m[1]) : 0);
  }
  function c411Tables(html) {
    const all = (re) => [...html.matchAll(re)].map((m) => m[1]);
    const auth = all(/<table\b[^>]*class\s*=\s*["'][^"']*\binsauth\b[^"']*["'][^>]*>([\s\S]*?)<\/table>/gi);
    const tables = auth.length ? auth : all(/<table\b[^>]*>([\s\S]*?)<\/table>/gi);
    const cells = (tr) => [...tr.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => squash(stripHtml(m[1])));
    return tables.map((t) => [...t.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) => cells(m[1])).filter((r) => r.length));
  }
  const notNa = (s) => (/^n\/?a\b/i.test(s || '') ? '' : s || '');
  // First cell that matches, reading rows from the given one down.
  function findCell(rows, test, from = 0) {
    for (let r = from; r < rows.length; r++) {
      const c = rows[r].findIndex((cell, i) => test(cell, i, r));
      if (c >= 0) return { r, c };
    }
    return null;
  }
  const AUTH_DATE = '(?:' + MONTHS.concat(MONTHS.map((m) => m.slice(0, 3))).join('|') + ')[A-Z]*\\.?\\s+\\d{1,2},?\\s+\\d{4}';
  const NUM_DATE = '\\d{1,2}[\\/\\-]\\d{1,2}[\\/\\-]\\d{2,4}';
  // "Active since" date for one kind of authority: in the cell itself, or in the cell below.
  function c411ActiveSince(rows, kind) {
    const named = new RegExp('\\b' + kind + '\\s+ACTIVE\\s+SINCE\\b', 'i');
    const word = new RegExp('\\b' + kind + '\\b', 'i');
    const date = new RegExp('(' + AUTH_DATE + '|' + NUM_DATE + ')', 'i');
    let found = '';
    findCell(rows, (cell, c, r) => {
      const generic = /\bACTIVE\s+SINCE\b/i.test(cell) && !/\b(?:COMMON|CONTRACT|BROKER)\s+ACTIVE\s+SINCE\b/i.test(cell);
      if (!named.test(cell) && !(generic && rows.slice(0, r).some((row) => word.test(row[c] || '')))) return false;
      found = grab(cell, date) || grab(notNa(rows[r + 1]?.[c]), date);
      return !!found;
    });
    return found;
  }
  const longerKept = (a, b) => (a && b ? (a.months >= b.months ? a : b) : a || b || null);
  // The "Authority Status" table: COMMON | ACTIVE | NO (application pending) | NO (pending revocation)
  function c411AuthStatus(tables) {
    const rows = (tables.find((t) => /AUTHORITY STATUS/i.test(t[0])) || []).filter((row) => /^(COMMON|CONTRACT)$/i.test(row[0]) && row[1]);
    const on = rows.filter((row) => /^ACTIVE$/i.test(row[1]));
    return { authority: on.length ? 'active' : rows.length ? 'inactive' : null, revoking: on.some((row) => /^YES/i.test(row[3])) };
  }
  function c411Maintained(tables, plain) {
    const fromTable = (rows, kind) => {
      const re = new RegExp('\\b' + kind + '\\s+MAINTAINED\\b', 'i');
      const at = findCell(rows, (cell) => re.test(cell));
      if (!at || !rows[at.r + 1]) return null;
      const s = findCell(rows, (cell, c, r) => c === at.c && /ACTIVE\s+SINCE/i.test(cell) && !!rows[r + 1], at.r + 1);
      const since = s ? notNa(rows[s.r + 1][at.c]) : '';
      const day = parseAuthDate(since);
      // Under a month there are no "MONTHS" to read: count from the date.
      const months = c411MaintMonths(rows[at.r + 1][at.c]) ?? (day && Math.floor(monthsSinceDate(day)));
      return months == null ? null : { kind: kind.toLowerCase(), months, since };
    };
    const pick = tables.map((rows) => longerKept(fromTable(rows, 'COMMON'), fromTable(rows, 'CONTRACT'))).find(Boolean);
    if (pick) {
      pick.since = pick.since || tables.map((rows) => c411ActiveSince(rows, pick.kind)).find(Boolean) || '';
      return pick;
    }
    const fromText = (kind) => {
      const hit = plain.match(new RegExp(kind + '\\s+MAINTAINED\\s*[:\\-]?\\s*([\\s\\S]{0,48})', 'i'));
      const months = hit ? c411MaintMonths(hit[1]) : null;
      if (months == null) return null;
      return { kind: kind.toLowerCase(), months, since: grab(plain.slice(hit.index, hit.index + 160), new RegExp('ACTIVE\\s+SINCE\\s*[:\\-]?\\s*(' + MONTH_DATE + '|' + NUM_DATE + ')', 'i')) };
    };
    return longerKept(fromText('COMMON'), fromText('CONTRACT'));
  }
  function c411MaintSinceFallback(html, plain, kept) {
    if (!kept || kept.since) return kept;
    const paren = /MAINTAINED[\s\S]{0,80}?\d+\s+YEARS?(?:\s+\d+\s+MONTHS?)?\s*\(([A-Za-z]+\s+\d{1,2},\s+\d{4})\)/i;
    kept.since = grab(html, paren) || grab(plain, paren) || grab(html, new RegExp(kept.kind + '\\s+ACTIVE\\s+SINCE[\\s\\S]{0,240}?(' + AUTH_DATE + ')', 'i'));
    return kept;
  }
  // ---- Contact change history: one snapshot per change (name, DBA, address, phone)
  function c411LooksLikeAddressLine(s) {
    if (/^(PHONE|FAX|NO FAX|STREET VIEW)\b/i.test(s)) return false;
    return /^\d|^P\.?\s*O\.?\s*BOX\b/i.test(s) || /,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/.test(s);
  }
  function c411SnapLines(tdHtml) {
    const lines = tdHtml
      .split(/<br\s*\/?>/i)
      .map((p) => squash(stripHtml(p)))
      .filter((t) => t && !/^STREET VIEW$|^(BUSINESS|MAIL)\s+ADDRESS$/i.test(t));
    if (!lines.length) return null;
    // Line 1 is the legal name. Line 2 is a DBA when it says DBA, or when it is not a street.
    const hasDba = !!lines[1] && (/^DBA\b/i.test(lines[1]) || !c411LooksLikeAddressLine(lines[1]));
    const rest = lines.slice(hasDba ? 2 : 1);
    const phones = rest.filter((l) => /^PHONE\b/i.test(l));
    return {
      name: lines[0],
      dba: hasDba ? lines[1].replace(/^DBA\b\s*[:\-]?\s*/i, '') : '',
      address: rest.filter((l) => !/^(PHONE|FAX|NO FAX|STREET VIEW|DBA)\b/i.test(l)).join(', '),
      phone: phones.length ? phones.pop().replace(/^PHONE\s*/i, '') : ''
    };
  }
  function c411ContactSnaps(html) {
    const mark = html.match(/<a\b[^>]*\bname=["']?contactchangealert["']?[^>]*>/i) || html.match(/<h2[^>]*>\s*FMCSA Authority Data Contact Change History\s*<\/h2>/i);
    if (!mark) return [];
    const body = html.slice(mark.index + mark[0].length, mark.index + 60000);
    const end = body.search(/<a\b[^>]*\bname=/i);
    const slice = end >= 0 ? body.slice(0, end) : body;
    const heads = [...slice.matchAll(/<strong[^>]*>\s*(\d+)\.\s*([A-Za-z]{3,9}\.?\s+\d{1,2},?\s+\d{4})\s*<\/strong>/gi)];
    const snaps = heads.map((h, i) => {
      let block = slice.slice(h.index + h[0].length, heads[i + 1]?.index);
      block = block.slice(Math.max(0, block.search(/<strong[^>]*>\s*BUSINESS\s+ADDRESS\s*<\/strong>/i)));
      const rowEnd = block.search(/<\/tr>/i);
      const TOP_CELL = /<td\b[^>]*\bvalign\s*=\s*["']?top["']?[^>]*>([\s\S]*?)<\/td>/gi;
      const row = block.slice(rowEnd < 0 ? 0 : rowEnd + 5).split(/<\/tr>/i).find((tr) => tr.search(TOP_CELL) >= 0);
      const [main, mail] = [...(row || '').matchAll(TOP_CELL)].map((m) => m[1]);
      const snap = main && c411SnapLines(main);
      return snap && { date: squash(h[2]), mail: squash(stripHtml(mail || '')).replace(/\s*STREET VIEW$/i, ''), ...snap };
    });
    return snaps.filter(Boolean).sort((a, b) => (parseAuthDate(a.date) || 0) - (parseAuthDate(b.date) || 0));
  }
  const CONTACT_PARTS = { name: 'name', address: 'address', mail: 'mailing address', phone: 'phone' };
  function c411ContactDiff(snaps) {
    const out = { nameChange: null, addrChanges: 0, phoneChanges: 0, firstRecord: snaps[0]?.date || '', lastChange: '' };
    const changed = [];
    // Commas and periods do not count.
    const same = (a, b) => alnum(a) === alnum(b);
    snaps.slice(1).forEach((cur, i) => {
      const prev = snaps[i];
      if (prev.name && cur.name && !same(prev.name, cur.name)) {
        out.nameChange = { date: cur.date, fromName: prev.dba || prev.name, toName: cur.dba || cur.name, monthsAgo: monthsSinceDate(parseAuthDate(cur.date)) };
      }
      if (!same(prev.address, cur.address)) out.addrChanges++;
      if (!same(prev.phone, cur.phone)) out.phoneChanges++;
      if (monthsSinceDate(parseAuthDate(cur.date)) > 3.1) return;
      changed.push(...Object.keys(CONTACT_PARTS).filter((k) => !same(prev[k], cur[k])).map((k) => CONTACT_PARTS[k]));
      out.lastChange = capFirst(uniq(changed).join(' and ') || 'contact info') + ' changed ' + authDateShort(cur.date);
    });
    return out;
  }
  function c411MainPhone(html) {
    const i = html.search(/BUSINESS\s+ADDRESS/i);
    const slice = i < 0 ? '' : html.slice(i, i + 1400);
    const raw = grab(slice, /<strong[^>]*>\s*PHONE\s*<\/strong>\s*([^<\n]+)/i) || grab(stripHtml(slice), /PHONE\s*(\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4})/i);
    return nanp10(raw) ? { c411Phone: raw, c411Phone10: nanp10(raw) } : { c411Phone: '', c411Phone10: '' };
  }
  function c411AuthAge(html, plain, kept) {
    const startRe = new RegExp('STARTED\\s+(' + MONTH_DATE + ')', 'i');
    const startedDate = grab(html, startRe) || grab(plain, startRe);
    const startedMonths = monthsSinceDate(parseAuthDate(startedDate));
    const diff = c411ContactDiff(c411ContactSnaps(html));
    const nameMonths = diff.nameChange ? diff.nameChange.monthsAgo : null;
    const recent90dChange = !/NO RECENT CONTACT CHANGES/i.test(plain) && /RECENT CONTACT CHANGES/i.test(plain);
    // The pill's age is DOT start or the latest rename. Maintained months are only a fallback.
    const life = [startedMonths, nameMonths].filter((m) => m != null);
    return {
      startedDate,
      startedMonths,
      ...diff,
      recent90dChange,
      effectiveMonths: life.length ? Math.min(...life) : kept ? kept.months : null
    };
  }
  const C411_LOGGED_OUT_MARK = '<!--ss-c411-logged-out-->';
  const toCount = (text, re) => (re.test(text) ? Number(digits(grab(text, re))) : null);
  function parseC411Page(html) {
    html = String(html || '');
    const plain = stripHtml(html);
    const password = /type=["']password["']/i.test(html);
    const outText = password || /unauthorized=1/i.test(html) || /please (?:log in|enter your username)/i.test(plain);
    if (html.startsWith(C411_LOGGED_OUT_MARK) || (outText && !/USDOT\s+\d+/i.test(plain))) return { ok: false, login: true, hasFg: false };

    const tables = c411Tables(html);
    const kept = c411MaintSinceFallback(html, plain, c411Maintained(tables, plain));
    const RATING = '(SATISFACTORY|CONDITIONAL|UNSATISFACTORY|NONE|NOT RATED)';
    return {
      ok: true,
      login: false,
      ...c411Reports(plain),
      ...c411AuthStatus(tables),
      authMonths: kept ? kept.months : null,
      authKind: kept ? kept.kind : '',
      authSince: kept ? kept.since : '',
      ...c411AuthAge(html, plain, kept),
      ...c411MainPhone(html),
      ...parseC411Coverage(plain),
      rating:
        grab(plain, new RegExp('Safety Rating[:\\s]*\\n+\\s*' + RATING, 'i')) ||
        grab(html, new RegExp('Safety Rating[\\s\\S]{0,180}?' + RATING, 'i')) ||
        grab(plain, /CURRENT CARRIER SAFETY RATING[:\s]*(SATISFACTORY|CONDITIONAL|UNSATISFACTORY)/i) ||
        null,
      name: pickC411Name(html, plain) || null,
      related: /RELATED COMPANIES DETECTED/i.test(plain),
      loss: /UNJUSTIFIED LOSS OF FREIGHT/i.test(plain),
      dbRisk: /DOUBLE\s+BROKERING\s+RISK/i.test(plain),
      // The two lines at the top: "8 TRUCKS REPORTED", "5 INSPECTIONS" (24 months).
      trucks: toCount(plain, /([\d,]+)\s+TRUCKS?\s+REPORTED\b/i),
      inspections: toCount(plain, /TRUCKS?\s+REPORTED\s+([\d,]+)\s+INSPECTIONS?\b/i),
      unknown: /No companies match your search/i.test(plain),
      dot: grab(plain, /USDOT\s+(\d+)/i)
    };
  }
  // A login form or a member page can also load Cloudflare code; only the check page itself counts.
  const isC411Challenge = (html) => isChallenge(String(html || '')) && !/type=["']password["']/i.test(html) && !c411LooksSignedIn(html);
  const c411LooksSignedIn = (html) => /USDOT\s+\d+|sign out|log out|my carriers/i.test(html);

  // ==== Carrier411: saved results ====
  const C411_EMPTY = {
    ok: false, hasFg: false, date: null, dates: [], reasons: [], count: 0, dbReport: false, dbCount: 0, dbNote: null, dbRisk: false, authHist: null, retryAt: 0,
    trucks: null, inspections: null, unknown: false, cargoAmt: null, bipdAmt: null, rating: null, authority: null, revoking: false,
    authMonths: null, authKind: '', authSince: '', startedDate: '', startedMonths: null, nameChange: null, addrChanges: 0,
    phoneChanges: 0, recent90dChange: false, effectiveMonths: null, firstRecord: '', lastChange: '', c411Phone: '', c411Phone10: '',
    name: null, related: false, loss: false, login: false, error: false
  };
  const needsComments = (fg) => fg.hasFg && !fg.dbReport && extrasOn('c411', ['dbReport']);
  // Carrier411 counts from the last switch between contract and common. Only worth a look when the MC is much older than that.
  const needsHistory = (fg) =>
    fg.authority === 'active' && !fg.authHist && fg.authMonths < 24 && monthsSinceDate(parseAuthDate(fg.firstRecord)) - fg.authMonths >= 12 && extrasOn('c411', ['authAge']);
  function getC411Cached(mc) {
    const hit = readCache('c411')[normMc(mc)];
    if (!cacheStillGood(hit) || !fgGood(hit)) return null;
    // Saved before these fields existed: look it up again.
    if (hit.ok && (!('authHist' in hit) || (hit.retryAt && hit.retryAt < Date.now()))) return null;
    // Not read, because the chip was off.
    if ((hit.dbNote === null && needsComments(hit)) || needsHistory(hit)) return null;
    return extrasOn('c411', ['rating']) && hit.extras !== 2 ? null : hit;
  }
  // A failure never replaces today's good result, and an older answer never replaces a newer one.
  function setC411Cached(mc, data, startedAt) {
    const all = readCache('c411');
    const prev = all[mc];
    const prevGood = prev?.ok && fgGood(prev) && cacheStillGood(prev);
    if (!mc || (!data.ok && (prevGood || fgGood(data))) || (data.ok && prevGood && startedAt && prev.ts > startedAt)) return;
    all[mc] = { extras: 2, ts: Date.now() };
    Object.keys(C411_EMPTY).forEach((k) => (all[mc][k] = data[k] ?? C411_EMPTY[k]));
    touchCache('c411');
  }
  function dropC411LoginCache() {
    const all = readCache('c411');
    const bad = Object.keys(all).filter((mc) => !fgGood(all[mc]));
    bad.forEach((mc) => delete all[mc]);
    if (bad.length) touchCache('c411');
  }

  // ==== Carrier411: requests ====
  function gmGetHtml(url) {
    return new Promise((resolve, reject) => {
      const fail = (msg) => () => reject(new Error(msg));
      const onload = (res) => {
        const html = String(res.responseText || '');
        const at = String(res.finalUrl || '');
        // Signed-out members get bounced off /manager/ pages to the public site.
        const bounced = /carrier411\.com/i.test(at) && !/\/manager\//i.test(at) && !/USDOT\s+\d+/i.test(html);
        const out = !isC411Challenge(html) && (/unauthorized=1|login|signin|sign_in/i.test(at) || bounced || res.status === 401);
        if (out) return resolve(C411_LOGGED_OUT_MARK + html);
        if (httpOk(res) || (res.status !== 429 && !isC411Challenge(html) && parseC411Page(html).login)) return resolve(html);
        fail(res.status === 429 ? '429' : 'HTTP ' + res.status)();
      };
      // cf_clearance is stored only for the carrier411.com site partition. Without this Cloudflare returns 403.
      request(url, 'text/html', 15000, fail, onload, { cookiePartition: { topLevelSite: 'https://carrier411.com' } });
    });
  }
  // Shared by all tabs. A Cloudflare "Just a moment" (HTTP 403) or a 429 pauses Carrier411 lookups everywhere:
  // 30 s, then 1, 2, 4, 5 min if it keeps happening. For 90 s after a pause only a sign-in probe is sent; when
  // Carrier411 answers with a real page again, everything resumes.
  const C411_BACKOFF_KEY = 'ss_c411_backoff';
  const c411Block = () => readObj(C411_BACKOFF_KEY) || {};
  const c411IsBlock = (err) => /^(429|HTTP 403)$/.test(err.message);
  const c411BackedOff = () => Date.now() < (c411Block().until || 0);
  const c411Cooling = () => !!c411Block().until && Date.now() < c411Block().until + 90000;
  function noteC411Blocked() {
    const o = c411Block();
    const now = Date.now();
    if (c411BackedOff()) return;
    const n = o.n && now - (o.at || 0) < 15 * 60000 ? Math.min(o.n + 1, 5) : 1;
    saveObj(C411_BACKOFF_KEY, { until: now + Math.min(30000 * 2 ** (n - 1), 300000), n, at: now });
  }
  function c411Answered() {
    const o = c411Block();
    const held = !!(o.until || o.n);
    // First the pause, then the session: other tabs look carriers up again as soon as they hear of the session.
    if (held) saveObj(C411_BACKOFF_KEY, { until: 0, n: 0, at: Date.now() });
    setSession('c411', true);
    if (held) setTimeout(refreshOpenC411AfterLogin, 0);
  }
  let c411BackoffTimer = 0;
  function retryAfterC411Backoff(delay) {
    if (c411BackoffTimer) return;
    const wait = delay || Math.max(1000, (c411Block().until || Date.now() + 30000) - Date.now());
    c411BackoffTimer = setTimeout(() => {
      c411BackoffTimer = 0;
      if (isPaused() || session.c411 === false) return;
      if (c411BackedOff()) return retryAfterC411Backoff();
      if (c411Cooling() && !document.hidden) {
        probeC411Session();
        return retryAfterC411Backoff(95000);
      }
      refreshOpenC411AfterLogin();
    }, wait + Math.random() * 1500);
  }

  // ==== Carrier411: lookups. One tab asks for a carrier; other tabs that need it wait for that answer. ====
  const c411Inflight = {};
  const c411Clicked = {};
  const c411Fail = (more) => ({ ok: false, hasFg: false, error: true, ...more });
  const C411_LOGIN = { ok: false, hasFg: false, login: true };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const c411OwnerId = 'o' + Math.random().toString(36).slice(2) + Date.now().toString(36);
  let c411Wakers = [];
  const wakeC411Waiters = () => c411Wakers.splice(0).forEach((fn) => fn());
  // A claim is refreshed every 5 s and counts as dead after 20 s.
  const claimLive = (c) => !!c && Date.now() - c.t >= 0 && Date.now() - c.t < 20000;
  function otherClaim(mc) {
    const c = (readObj(C411_CLAIM_KEY) || {})[mc];
    return claimLive(c) && c.owner !== c411OwnerId ? c : null;
  }
  function setClaim(mc, on) {
    const all = readObj(C411_CLAIM_KEY) || {};
    Object.keys(all).forEach((k) => claimLive(all[k]) || delete all[k]);
    if (on) all[mc] = { owner: c411OwnerId, mc, t: Date.now() };
    else if (all[mc]?.owner === c411OwnerId) delete all[mc];
    saveObj(C411_CLAIM_KEY, all);
  }
  async function waitForOtherTab(mc, since) {
    for (const start = Date.now(); Date.now() - start < 40000; ) {
      const hit = getC411Cached(mc);
      if (hit?.ok && hit.ts >= since) return { hit };
      if (!otherClaim(mc)) return {};
      await Promise.race([sleep(1000), new Promise((r) => c411Wakers.push(r))]);
    }
    return { stuck: true };
  }
  async function fetchC411(mc) {
    const startedAt = Date.now();
    let data, html;
    try {
      html = await gmGetHtml(C411_URL + docketFromMc(mc));
      data = isC411Challenge(html) ? c411Fail({ challenge: true }) : parseC411Page(html);
    } catch (err) {
      const auth = /^HTTP 40[13]$/.test(err.message);
      data = auth && session.c411 === false ? C411_LOGIN : c411Fail({ slow: err.message === '429', challenge: err.message === 'HTTP 403' });
    }
    if (data.login) setSession('c411', false);
    else if (data.ok) c411Answered();
    else if (data.challenge || data.slow) noteC411Blocked();
    // At most 5 seconds: the chips never wait longer for these pages. If one fails they show without it, and the next look after 5 minutes tries again.
    const extra = (job) => Promise.race([job, sleep(5000).then(() => Promise.reject())]).catch(() => void (data.retryAt = Date.now() + 300000));
    if (needsComments(data)) data.dbNote = (await extra(readBrokerComments(html))) || '';
    if (needsHistory(data)) {
      data.authHist = (await extra(readAuthHistory(html))) || {};
      useAuthHistory(data);
    }
    setC411Cached(mc, data, startedAt);
    // Saved before the claim is released, so waiting tabs use this answer instead of asking again.
    persistCaches();
    return getC411Cached(mc) || data;
  }
  const c411Queue = makeQueue(2);
  // Returns null when another tab claimed this carrier while we were in line.
  async function fetchC411Claimed(mc, takeOver) {
    if (!takeOver && otherClaim(mc)) return null;
    setClaim(mc, true);
    const beat = setInterval(setClaim, 5000, mc, true);
    try {
      return await Promise.race([fetchC411(mc), sleep(30000).then(() => getC411Cached(mc) || c411Fail())]);
    } finally {
      clearInterval(beat);
      setClaim(mc, false);
    }
  }
  async function shareC411(mc, force) {
    let focused = document.hasFocus();
    let takeOver = false;
    for (;;) {
      const cached = !force && getC411Cached(mc);
      if (cached) return cached;
      const claim = !takeOver && otherClaim(mc);
      if (claim) {
        const out = await waitForOtherTab(mc, claim.t);
        if (out.hit) return out.hit;
        takeOver = !!out.stuck;
        // The other tab just failed: use that instead of every tab asking again.
        const rec = readCache('c411')[mc];
        if (!force && session.c411 === false) return C411_LOGIN;
        if (!force && c411BackedOff()) return c411Fail({ challenge: true });
        if (!force && rec && !fgGood(rec) && Date.now() - rec.ts < 20000) return { ok: false, hasFg: false, error: !!rec.error, login: !!rec.login };
      } else if (!focused) {
        // Let the tab in front go first.
        focused = true;
        await sleep(250 + Math.random() * 100);
      } else {
        const out = await c411Queue(() => (c411BackedOff() ? c411Fail({ challenge: true }) : fetchC411Claimed(mc, takeOver)));
        if (out) return out;
        takeOver = false;
      }
    }
  }
  function lookupC411(mc, force) {
    mc = normMc(mc);
    if (!mc) return Promise.resolve(c411Fail());
    if (c411Inflight[mc]) return c411Inflight[mc];
    if (!force) {
      const cached = getC411Cached(mc);
      if (cached) return Promise.resolve(cached);
      if (session.c411 === false) return Promise.resolve(C411_LOGIN);
      if (c411Cooling()) {
        retryAfterC411Backoff();
        return Promise.resolve(c411Fail({ challenge: true }));
      }
      if (failFresh('c' + mc)) return Promise.resolve(c411Fail());
    }
    return (c411Inflight[mc] = shareC411(mc, force)
      .catch(() => c411Fail())
      .then((out) => {
        delete c411Inflight[mc];
        if (out.login) return out;
        if (!out.error) delete failAt['c' + mc];
        else if (out.challenge || out.slow) retryAfterC411Backoff();
        else noteFail('c' + mc, 300000);
        return out;
      }));
  }
  // Show a result, but never replace a good one with a failure.
  function applyC411ToMc(mc, fg) {
    const st = mcStore[mc];
    if (!st) return;
    if (fgGood(fg) || !fgGood(st.fg)) st.fg = fg;
    notifyMc(mc);
  }
  function refreshC411WrapsFromCache() {
    threadMcs().forEach((mc) => {
      const hit = getC411Cached(mc);
      const cur = mcStore[mc]?.fg;
      if (hit && !(fgGood(cur) && cur.ts === hit.ts)) applyC411ToMc(mc, hit);
    });
  }
  // A chip that was clicked to open Carrier411: refresh it when you come back.
  function markC411Clicked(mc) {
    c411Clicked[mc] = Date.now();
  }
  function retryClickedC411() {
    if (!inGmail()) return;
    Object.keys(c411Clicked).forEach((mc) => Date.now() - c411Clicked[mc] > 15 * 60000 && delete c411Clicked[mc]);
    Object.keys(c411Clicked).slice(0, 8).forEach((mc) => {
      const show = (fg) => {
        applyC411ToMc(mc, fg);
        if (fgGood(fg)) delete c411Clicked[mc];
      };
      const hit = getC411Cached(mc);
      if (hit) return show(hit);
      if (c411Cooling()) return;
      if (mcStore[mc]) {
        mcStore[mc].fg = null;
        notifyMc(mc);
      }
      lookupC411(mc, true).then(show);
    });
  }
  // Safety net for a missed cross-tab update: while a chip says "Loading", re-read the shared results for up to a minute.
  let c411PaintTimer = 0;
  function stopC411PaintWatch() {
    clearInterval(c411PaintTimer);
    c411PaintTimer = 0;
  }
  function armC411PaintWatch() {
    if (document.hidden || isPaused() || c411PaintTimer) return;
    const since = Date.now();
    let last = null;
    c411PaintTimer = setInterval(() => {
      if (document.hidden || isPaused() || Date.now() - since > 60000 || !document.querySelector('.hwy-c411-hit [data-ss-c411-loading]')) return stopC411PaintWatch();
      const raw = read(C411_CACHE_KEY, '{}');
      if (raw === last) return;
      last = raw;
      if (!caches.c411.dirty) caches.c411.mem = null;
      refreshC411WrapsFromCache();
      schedulePaintBar();
    }, 600);
  }
  // On carrier411.com itself: read the open page, so Gmail shows it without another request.
  function startC411PageHint() {
    const readPageNow = () => {
      if (document.hidden) return;
      const html = document.documentElement.innerHTML;
      if (isC411Challenge(html)) return;
      const live = parseC411Page(html);
      if (live.login) return setSession('c411', false);
      if (!c411LooksSignedIn(html)) return;
      const m = location.search.match(/docket=MC0*(\d+)/i);
      if (m) {
        setC411Cached(m[1], live);
        persistCaches();
      }
      // A page that opened after the pause began shows that Carrier411 answers again. An older open tab does not.
      if (performance.timeOrigin > (c411Block().at || 0)) c411Answered();
      else setSession('c411', true);
    };
    readPageNow();
    window.addEventListener('pageshow', readPageNow);
    document.addEventListener('visibilitychange', readPageNow);
  }

  // ==== Changes made in other tabs ====
  function closeCalloutIf(isSetup) {
    const co = document.getElementById('ss-ss-callout');
    if (co && !!co.querySelector('.ss-co-field') === isSetup) hideSsCallout();
  }
  let c411RefreshSoon = 0;
  const TAB_EVENTS = {
    [ORG_MC_NEED_KEY]: () => (orgMcNeedMem = null),
    [C411_CLAIM_KEY]: wakeC411Waiters,
    [C411_CACHE_KEY]() {
      if (!caches.c411.dirty) caches.c411.mem = null;
      wakeC411Waiters();
      if (document.hidden || c411RefreshSoon) return;
      // Several tabs often write within a few ms; one repaint covers them all.
      c411RefreshSoon = setTimeout(() => {
        c411RefreshSoon = 0;
        if (!document.hidden && !isPaused()) refreshC411WrapsFromCache();
      }, 150);
    },
    [CACHE_KEY]() {
      if (!caches.hwy.dirty) caches.hwy.mem = null;
      adoptCachedHwySoon();
    },
    [C411_BACKOFF_KEY](oldV, newV, remote) {
      const [was, now] = [parseObj(oldV), parseObj(newV)];
      if (inGmail() && !document.hidden) schedulePaintBar();
      if (remote !== false && was && (was.until || was.n) && now && !now.until && !now.n && session.c411 !== false) refreshOpenC411AfterLogin();
    },
    [ORG_MC_KEY](oldV, newV) {
      ignoreListMem = null;
      const [was, now] = [parseMcList(oldV), parseMcList(newV)];
      if (now.length) closeCalloutIf(true);
      syncNotice();
      now.forEach(dropOrgMcWraps);
      if (was.some((mc) => !now.includes(mc))) rescanAfterIgnoreChange();
      renderIgnoreList();
    },
    ss_org_mc_snooze: () => closeCalloutIf(true),
    [SETTINGS_KEY]() {
      const was = settingsMem;
      settingsMem = null;
      if (was && was.paused !== isPaused()) applyPausedState();
      if (!document.hidden) applyUiMode();
      if (!document.activeElement?.matches?.('.ss-set-num, .ss-set-range, .ss-org-mc')) refreshPanel();
    }
  };
  ['hwy', 'c411'].forEach((site) => {
    TAB_EVENTS[SITES[site].key] = (oldV, newV, remote) => {
      if (remote !== false && String(read(SITES[site].key, '')) === String(newV) && /^[01]$/.test(newV)) setSession(site, newV === '1', true);
    };
  });
  if (typeof GM_addValueChangeListener === 'function') {
    Object.keys(TAB_EVENTS).forEach((key) => GM_addValueChangeListener(key, (name, oldV, newV, remote) => quiet(() => TAB_EVENTS[key](oldV, newV, remote))));
  }

  // ==== Tips. All of them open under their anchor, or above it when there is no room. ====
  // Last on the page, so a tip also shows on top of the open settings menu.
  const inPage = (box) => document.documentElement.append(box);
  function placeNear(box, anchor, gap) {
    const r = anchor.getBoundingClientRect();
    const [w, h] = [box.offsetWidth, box.offsetHeight];
    // Under the whole toolbar bar, so the tip never covers its second line.
    const bottom = Math.max(r.bottom, anchor.closest('.ss-top .ss-intel-card')?.getBoundingClientRect().bottom || 0);
    const below = bottom + gap + h <= window.innerHeight - 8;
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    box.style.left = Math.round(left) + 'px';
    box.style.top = Math.round(below ? bottom + gap : Math.max(8, r.top - h - gap)) + 'px';
  }
  const isHovered = (n) => !!n && n.isConnected && !!quiet(() => n.matches(':hover'));
  let fastTipEl = null;
  let fastTipAnchor = null;
  function hideFastTip() {
    if (fastTipEl) fastTipEl.remove();
    fastTipEl = fastTipAnchor = null;
  }
  // One line of a tip: { text, cls, logo, note, tag }, or { pairs: [[bold label, text]] }
  function tipLine(l, i) {
    const row = el('div', (i ? '' : 'ss-tip-head ') + (l.cls || ''));
    if (l.logo) row.append(logoImg(l.logo));
    row.append(l.text || '');
    l.pairs?.forEach(([label, rest], n) => row.append(n ? ' \u00b7 ' : '', el('b', '', label), rest));
    if (l.note) row.append(el('span', 'ss-tip-note', l.note));
    if (l.tag) row.append(el('span', 'ss-tip-tag', l.tag));
    return row;
  }
  // text: a string, or { plain, lines: [see tipLine] }
  function showFastTip(anchor, text) {
    const plain = String((isObj(text) ? text.plain : text) || '');
    if (!anchor || !plain || (fastTipAnchor === anchor && fastTipEl?.getAttribute('data-ss-tip') === plain)) return;
    hideFastTip();
    const r = anchor.getBoundingClientRect();
    if (!anchor.isConnected || !r.width || !r.height) return;
    fastTipAnchor = anchor;
    fastTipEl = el('div', 'ss-fast-tip', null, { 'data-ss-tip': plain });
    const lines = text.lines || plain.split('\n').map((t) => ({ text: t }));
    fastTipEl.append(...(text.lines || lines[1] ? lines.map(tipLine) : [plain]));
    inPage(fastTipEl);
    placeNear(fastTipEl, anchor, 4);
  }
  // text may be a function: it is read when the pointer arrives.
  function bindHoverTip(n, text) {
    const bound = n._ssTip !== undefined;
    n._ssTip = text || '';
    if (bound) return n;
    n.addEventListener('mouseenter', () => {
      const t = typeof n._ssTip === 'function' ? n._ssTip() : n._ssTip;
      if (t && !n.classList.contains('ss-copied')) showFastTip(n, t);
    });
    n.addEventListener('mouseleave', hideFastTip);
    return n;
  }
  function flashCopied(anchor, restoreTip) {
    showFastTip(anchor, 'Copied');
    setTimeout(() => (restoreTip && isHovered(anchor) ? showFastTip(anchor, restoreTip) : hideFastTip()), 1400);
  }
  // ---- The authority behind "Active 3y 4m"
  const fgAgeMonths = (fg) => (isNum(fg.effectiveMonths) ? fg.effectiveMonths : fg.authMonths);
  const authRedYears = () => (loadThresh().authAgeYears >= 0 ? loadThresh().authAgeYears : 1);
  const isYoungAuth = (fg) => isNum(fgAgeMonths(fg)) && Number(fgAgeMonths(fg)) < authRedYears() * 12;
  // Why the Active pill is red besides a young authority, or ''.
  function majorChange(fg) {
    const years = loadThresh().changeYears;
    const within = (months) => isNum(months) && Number(months) <= years * 12;
    if (within(fg.nameChange?.monthsAgo)) return 'Renamed within ' + plural(years, 'year');
    if (within(fg.startedMonths) && fg.authMonths - fg.startedMonths >= 12) return 'DOT is under ' + plural(years, 'year') + ' old, but the MC is older';
    return fg.recent90dChange ? fg.lastChange || 'Contact info changed in the last 90 days' : '';
  }
  // What the authority pill says: color, text, and the first line of its hover.
  function authState(fg) {
    const limit = authRedYears() * 12;
    const under = 'Authority under ' + plural(authRedYears(), 'year');
    const months = isNum(fg.authMonths) ? fg.authMonths : fg.effectiveMonths;
    const major = majorChange(fg);
    // New authority on an older DOT: it was restarted, or FMCSA changed the date.
    const restarted = isNum(months) && months < limit && fg.startedMonths >= limit;
    const text = authAgeLabel(months) + (restarted ? ' \u00b7 DOT ' + Math.floor(fg.startedMonths / 12) + 'y' : '');
    if (fg.authority === 'inactive') return ['fail', 'Inactive', 'No active carrier authority'];
    if (fg.revoking) return ['fail', 'Revocation pending', 'The authority is about to be revoked'];
    if (major || isYoungAuth(fg)) return ['fail', text, major || under];
    if (restarted) return ['basic-mid', text, under + ', but the DOT is older'];
    return ['pass', text, 'Clean authority (no major changes in ' + plural(loadThresh().changeYears, 'year') + ')'];
  }
  const authHash = (fg) => (fg.authority !== 'inactive' && !fg.revoking && (majorChange(fg) || fg.nameChange || fg.addrChanges || fg.phoneChanges) ? '#contactchangealert' : '#authority');
  const plural = (n, word, many) => n + ' ' + word + (Number(n) === 1 ? '' : many || 's');
  function authTip(fg) {
    const [color, , why] = authState(fg);
    const lines = [{ text: (color === 'pass' ? '\u2713 ' : '\u26a0 ') + why, cls: 'ss-tip-' + (color === 'basic-mid' ? 'warn' : color) }];
    const line = (...pairs) => {
      const known = pairs.filter((p) => p[1]);
      if (known.length) lines.push({ pairs: known });
    };
    const ch = fg.nameChange;
    line(['Renamed ', ch?.date && authDateShort(ch.date) + ': ' + ch.fromName + ' \u2192 ' + ch.toName]);
    const age = authAgeShort(fg.authMonths);
    const h = fg.authHist || {};
    line(['DOT started: ', fg.startedDate && authDateShort(fg.startedDate)], [capFirst(h.moved ? 'carrier' : fg.authKind || 'MC') + ' authority since: ', fg.authSince && authDateShort(fg.authSince) + (age ? ' (' + age + ')' : '')]);
    line(['Switched to ' + fg.authKind + ' authority: ', h.moved && authDateShort(h.moved)]);
    line(['Was inactive: ', h.gap && fg.authMonths < 24 && authDateShort(h.gap) + ' to ' + authDateShort(h.since)]);
    line(['MC on record since: ', !h.since && monthsSinceDate(parseAuthDate(fg.firstRecord)) - fg.authMonths >= 12 && authDateShort(fg.firstRecord)]);
    const [ac, pc] = [fg.addrChanges || 0, fg.phoneChanges || 0];
    line(['Authority history: ', ac + pc > 0 && plural(ac, 'address change') + ', ' + plural(pc, 'phone change')]);
    return { plain: why, lines };
  }
  document.addEventListener('scroll', () => isHovered(fastTipAnchor) || hideFastTip(), true);
  // A repaint can remove the hovered pill without a mouseleave.
  document.addEventListener('mouseover', () => fastTipAnchor && !fastTipAnchor.isConnected && hideFastTip(), true);

  // ==== Pills ====
  function addPill(parent, cls, text, title) {
    const p = el('span', 'hwy-mc-pill ' + cls, text);
    if (title) bindHoverTip(p, title);
    parent.append(p);
    return p;
  }

  // ---- Plates and VINs in the email, checked against the carrier's Highway equipment list
  const wordSet = (s) => new Set(s.split(' '));
  const PLATE_STOP = wordSet(
    'IS AM PM AT TO OF ON NO BE AS BY UP IT IF SO AN MY ME WE HE DO GO THE AND FOR ARE WAS HAS HAD NOT BUT OUT ETA APT PO ST RD AVE HWY MI HR HRS MIN MINS MILE MILES ' +
      'EMPTY LOAD LOADED AWAY FROM WITH THIS THAT UNIT UNITS TRUCK TRUCKS TRAILER TRAILERS PLATE PLATES TAG TAGS LATE LEFT LIVE DISPATCH DRIVER PHONE EMAIL'
  );
  const PLATE_UNITS = wordSet('LB LBS KG KGS FT IN MI HR HRS MPH TON TONS PCS DEG GAL OZ CM MM KM F C');
  const badSuffix = (p) => {
    const s = p.match(/[A-Z]+$/)?.[0];
    return !!s && (PLATE_UNITS.has(s) || PLATE_STOP.has(s));
  };
  function plateLooksLikeMeasure(text, start, end) {
    const after = text.slice(end, end + 20);
    const before = text.slice(Math.max(0, start - 14), start);
    return (
      /^\s*(LBS?|#|POUNDS?|KGS?|KILOS?|FEET|FT\b|INCH(?:ES)?|IN\b|MILES?|MI\b|KMS?|HOURS?|HRS?\b|MINS?\b|MINUTES?|AWAY|OUT\b|EMPTY|LOADED|LATE|PALLETS?|SKIDS?|CASES?|PIECES?|MPH|DEGREES?)\b/.test(after) ||
      /\$\s*$|\b(?:RATE|RPM|PAY|WEIGHT|WT|LBS?|POUNDS?)\s*$/.test(before)
    );
  }
  // cue: the word "plate" or "tag" is right next to it.
  function looksLikePlateToken(p, cue) {
    if (p.length < (cue ? 5 : 6) || p.length > 8 || PLATE_STOP.has(p) || (!cue && badSuffix(p))) return false;
    if (/^(MC|DOT|US|USDOT)[0-9]+$|^[0-9]{2,3}X[0-9]{2,3}$|^X[0-9]+$|^[0-9]+X$/.test(p)) return false;
    const prefix = p.match(/^[A-Z]+/)?.[0] || '';
    const nums = p.replace(/[^0-9]/g, '').length;
    if (prefix && PLATE_STOP.has(prefix) && nums === p.length - prefix.length) return false;
    if (!cue && USPS_ST.has(prefix) && p.length === 7 && nums === 5) return false;
    return nums === p.length ? !!cue : nums >= 2;
  }
  function plateKindFromLeft(left) {
    const last = (re) => [...left.matchAll(re)].pop()?.index ?? -1;
    const trailer = last(/\b(?:TRAILERS?|TRLRS?|TRL)\b/g);
    const truck = last(/\b(?:TRUCKS?|TRACTORS?|POWER\s*UNITS?)\b/g);
    return trailer === truck ? 'unlabeled' : trailer > truck ? 'trailer' : 'truck';
  }
  // The check digit of a North American VIN.
  function vinChecks(vin) {
    const at = '0123456789.ABCDEFGH..JKLMN.P.R..STUVWXYZ';
    const sum = [...vin].reduce((n, c, i) => n + (at.indexOf(c) % 10) * [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2][i], 0) % 11;
    return vin[8] === (sum === 10 ? 'X' : String(sum));
  }
  const PLATE_CUE = /\b(?:LICENSE\s*PLATES?|LIC(?:ENSE)?\s*PLATES?|PLATES?|PLTS?|TAGS?|L\/P|LP)\b(?:\s*(?:#|NO\.?|NUM(?:BER)?)?)?:?/g;
  const EQUIP_HINT = /\b(?:VIN|PLATES?|PLTS?|TAGS?)\b|\b(?=[A-Z]*[0-9])[A-HJ-NPR-Z0-9]{17}\b|\b(?:TRUCKS?|TRACTORS?|TRAILERS?|TRL)\b.{0,24}?\b(?=[A-Z]*[0-9])[A-Z0-9-]{5,8}\b/;
  // What the email mentions. vehicles: the carrier's Highway list, so plates of any format on it are found by themselves.
  function findEquipMentions(text, vehicles) {
    const upper = squash(text).toUpperCase();
    const found = { truck: [], trailer: [], unlabeled: [], vins: [], tails: [], hint: EQUIP_HINT.test(upper) };
    const used = new Set();
    const isUsed = (at, len) => {
      for (let k = at; k < at + len; k++) if (used.has(k)) return true;
      return false;
    };
    const use = (at, len) => {
      for (let k = at; k < at + len; k++) used.add(k);
    };
    for (const m of upper.matchAll(/\b([A-HJ-NPR-Z0-9]{17})\b/g)) {
      if (!/[A-Z]/.test(m[1]) || !/[0-9]{4}$/.test(m[1])) continue;
      if (!vinChecks(m[1]) && !/\bVIN\b/.test(upper.slice(Math.max(0, m.index - 40), m.index)) && !vehicles?.some((v) => v.vin === m[1])) continue;
      use(m.index, 17);
      // "Trailer VIN" of a trailer that is not on the list says nothing about the truck.
      if (/\bTRAILER\W{0,3}S?\s*VIN\b\W*(?:IS|NO|NUMBER)?\W*$/.test(upper.slice(Math.max(0, m.index - 30), m.index))) continue;
      found.vins.push(m[1]);
    }
    // "VIN last 6: 123456"
    for (const m of upper.matchAll(/\bVIN\b[^A-Z0-9]{0,4}(?:(?:LAST|#|NO\.?|NUMBER|ENDS?|ENDING|IN|IS|DIGITS|OF)[^A-Z0-9]{0,3}|[4-8](?![A-Z0-9])[^A-Z0-9]{0,3}){0,5}([A-HJ-NPR-Z0-9]{6,8})\b/g)) {
      const at = m.index + m[0].length - m[1].length;
      if (!/[0-9]{4}$/.test(m[1]) || isUsed(at, m[1].length)) continue;
      found.tails.push(m[1]);
      use(at, m[1].length);
    }
    const onList = new Map((vehicles || []).filter((v) => v.plate.length >= 5 && v.plate.replace(/[^0-9]/g, '').length >= 2).map((v) => [v.plate, v.kind === 'trailer' ? 'trailer' : 'truck']));
    if (onList.size) {
      const words = [...upper.matchAll(/[A-Z0-9]+/g)];
      // A plate can be written "XP 12345" or "4ZZ-1234".
      words.forEach((w, i) => {
        let joined = '';
        for (let k = i; k < Math.min(i + 3, words.length); k++) {
          if (k > i && !/^[ .-]{1,2}$/.test(upper.slice(words[k - 1].index + words[k - 1][0].length, words[k].index))) break;
          joined += words[k][0];
          const len = words[k].index + words[k][0].length - w.index;
          if (!onList.has(joined) || isUsed(w.index, len)) continue;
          found[onList.get(joined)].push(joined);
          use(w.index, len);
          break;
        }
      });
    }
    const plate = (raw, at, cue) => {
      // "ME 1234567", "123456 TX": the state is not part of the plate.
      const st = cue && raw.match(/^(?:([A-Z]{2})[- ])?([A-Z0-9]+?)(?:[- ]([A-Z]{2}))?$/);
      if (st?.[1] && USPS_ST.has(st[1])) [raw, at] = [raw.slice(3), at + 3];
      if (st?.[3] && USPS_ST.has(st[3])) raw = raw.slice(0, -3);
      const p = alnum(raw);
      if (isUsed(at, raw.length) || !looksLikePlateToken(p, cue) || plateLooksLikeMeasure(upper, at, at + raw.length)) return;
      use(at, raw.length);
      found[plateKindFromLeft(upper.slice(Math.max(0, at - 36), at))].push(p);
    };
    const near = /\b((?=[A-Z]*[0-9][A-Z]*[0-9])[A-Z0-9]{5,8}|[A-Z]{1,3}[\- ]?[0-9]{3,6}[A-Z]{0,2}|[0-9]{3,6}[\- ][A-Z]{1,3})\b/g;
    for (const cue of upper.matchAll(PLATE_CUE)) {
      const from = Math.max(0, cue.index - 14);
      for (const m of upper.slice(from, cue.index + cue[0].length + 24).matchAll(near)) {
        // In front of the word it has to be right next to it: "XP12345 plate", not "PO 1234567 tag along".
        if (from + m.index > cue.index || (cue.index - from - m.index - m[0].length <= 1 && !/^\s*ALONG/.test(upper.slice(cue.index + cue[0].length)))) plate(m[0], from + m.index, true);
      }
    }
    for (const m of upper.matchAll(/\b([0-9]{1,3}[A-Z]{3}[0-9]{1,3}|[A-Z]{1,3}[-\s]?[0-9]{4,6}[A-Z]{0,2}|[0-9]{4,6}[-\s]?[A-Z]{1,3})\b/g)) plate(m[0], m.index, false);
    Object.keys(found).forEach((k) => k !== 'hint' && (found[k] = uniq(found[k])));
    return found;
  }
  const equipOn = () => extrasOn('hwy', ['truckPlate', 'trailerPlate', 'truckVin']);
  // The email to read: a carrier often sends the VIN in a later reply that has no MC in it. So with one carrier in the
  // chain, take the newest open email from outside that has a VIN or a plate.
  function equipMessage(msg) {
    const root = topMode() && msg && openThreadRoot();
    if (!root || !root.contains(msg) || uniq(threadMcs()).length > 1) return msg;
    const has = (m) => {
      const f = findEquipMentions(unquotedMessageText(messageBodyBox(m)), mcStore[threadMcs()[0]]?.hwy?.vehicles);
      return f.vins.length + f.tails.length + f.truck.length + f.trailer.length > 0;
    };
    const open = threadMessages(root).filter((m) => isExpandedMsg(m) && !isSelfOrCoworkerAddr(messageFromAddr(m))).slice(-8).reverse();
    return open.find(has) || msg;
  }
  // { truckPlate, trailerPlate, truckVin }: pills for what the email mentions.
  function planEquipPills(cardMsg, mc, hwy) {
    if (!equipOn()) return {};
    const msg = equipMessage(cardMsg);
    const listed = Array.isArray(hwy.vehicles);
    const found = findEquipMentions(unquotedMessageText(messageBodyBox(msg)), hwy.vehicles);
    if (found.hint) loadHwyVehicles(mc, hwy.id, hwy);
    if (!listed && !hwy.vehiclesFailed) return {};
    const all = hwy.vehicles || [];
    const trailers = all.filter((v) => v.kind === 'trailer');
    const trucks = all.filter((v) => v.kind !== 'trailer');
    // same(value, vehicle): is it this one. sure: a miss really means it is not on Highway.
    const spec = (text, what, vals, have, same, sure) => {
      if (!vals.length) return null;
      const hits = vals.map((v) => have.find((x) => same(v, x)));
      const missing = vals.filter((v, i) => !hits[i]);
      const look = !missing.length ? 'pass' : sure && listed && !hwy.vehiclesCut ? 'fail' : 'warn';
      const status = { pass: "\u2713 On this carrier's Highway list", fail: "\u2715 Not on this carrier's Highway list", warn: hwy.vehiclesFailed ? '\u26a0 Highway did not answer' : "\u26a0 Can't verify. Highway has no full list of " + what + '.' }[look];
      const lines = [{ text: status, cls: 'ss-tip-' + look }].concat(vals.map((v, i) => ({ text: v, note: (hits[i] ? '\u2713 ' + (hits[i].about || '') : missing.length < vals.length ? '\u2715' : '').trim() })));
      return { text: text + { pass: ' \u2713', fail: ' \u2715', warn: ' ?' }[look], vals, msg, ok: look === 'pass', cls: 'hwy-mc-' + (look === 'warn' ? 'unmatch' : look), title: { plain: lines.map((l) => [l.text, l.note].filter(Boolean).join(' ')).join('\n'), lines } };
    };
    const samePlate = (p, v) => v.plate === p;
    const sameVin = (p, v) => v.vin === p || (p.length < 17 && v.vin.endsWith(p));
    // A trailer's VIN says nothing about the truck.
    const truckVins = found.vins.concat(found.tails).filter((p) => !trailers.some((v) => sameVin(p, v)));
    const plates = (list) => list.length > 0 && list.every((v) => v.plate);
    return {
      truckPlate: spec('Truck Plate', 'truck plates', found.truck, trucks, samePlate, plates(trucks)),
      trailerPlate: spec('Trailer Plate', 'trailer plates', found.trailer, trailers, samePlate, plates(trailers)),
      truckVin: spec('Truck VIN', 'truck VINs', truckVins, trucks, sameVin, trucks.length > 0)
    };
  }

  // ---- Hovering a plate, VIN or rate pill highlights it in the email
  let eqHiState = null;
  function findTokenHitsInText(text, tokens) {
    const esc = (c) => c.replace(/[^A-Z0-9]/gi, '\\$&');
    const alts = tokens.filter((t) => t && t.length >= 4).map((t) => [...t].map(esc).join('[ \\-.\\u00a0]*'));
    if (!alts.length) return [];
    alts.sort((a, b) => b.length - a.length);
    return [...text.matchAll(new RegExp('(?<![A-Z0-9])(?:' + alts.join('|') + ')(?![A-Z0-9])', 'gi'))].map((m) => ({ start: m.index, end: m.index + m[0].length }));
  }
  function unwrapEquipHi(root) {
    root.querySelectorAll('mark.ss-eq-hi').forEach((m) => {
      const p = m.parentNode;
      m.replaceWith(...m.childNodes);
      p.normalize();
      forgetText();
    });
  }
  function hideEquipHi() {
    eqHiState = null;
    unwrapEquipHi(document);
    document.querySelectorAll('.ss-rate-wrap.ss-eq-hi').forEach((n) => n.classList.remove('ss-eq-hi', 'ss-eq-hi-pass'));
  }
  function paintEquipHi() {
    if (!eqHiState?.msg?.isConnected) return hideEquipHi();
    const { msg, vals, fail } = eqHiState;
    const box = msg.querySelector('div.a3s, div.ii.gt') || msg;
    unwrapEquipHi(box);
    if (!vals.length) return;
    collectTextNodes(box)
      .filter((n) => isShown(n.parentElement))
      .forEach((n) => wrapHits(n, findTokenHitsInText(n.nodeValue, vals), (h, text) => el('mark', 'ss-eq-hi ' + (fail ? 'ss-eq-hi-fail' : 'ss-eq-hi-pass'), text)));
  }
  function bindHighlight(n, show) {
    n.addEventListener('mouseenter', show);
    n.addEventListener('mouseleave', hideEquipHi);
    return n;
  }
  function bindRateHi(n, msg, amount) {
    if (!n || !msg || amount == null) return n;
    return bindHighlight(n, () => {
      const wraps = msg.querySelectorAll('.ss-rate-wrap[data-ss-rate="' + amount + '"]');
      hideEquipHi();
      wraps.forEach((w) => w.classList.add('ss-eq-hi', 'ss-eq-hi-pass'));
      eqHiState = { msg, vals: wraps.length ? [] : uniq([String(amount), Number(amount).toLocaleString('en-US')]), fail: false };
      paintEquipHi();
    });
  }

  // ---- Highway pills, one entry per setting. x = { hit, hwy, from, msg, mc, equip }
  const plainPill = (hit, p) => p && addPill(hit, p.cls, p.text, p.title);
  function equipPill(x, spec) {
    if (!spec) return;
    const p = plainPill(x.hit, spec);
    bindHighlight(p, () => {
      eqHiState = { msg: spec.msg, vals: spec.vals, fail: !spec.ok };
      paintEquipHi();
    });
  }
  // Read on hover: Carrier411 can answer after Highway.
  function unitsTip(mc) {
    const fg = srcOn('c411') && mcStore[mc]?.fg;
    if (!isNum(fg?.trucks)) return 'Power units on Highway';
    return 'Power units on Highway\nFMCSA: ' + plural(fg.trucks, 'truck') + (isNum(fg.inspections) ? ', ' + plural(fg.inspections, 'inspection') + ' in 2 years' : '');
  }
  const envelopeIco = () =>
    svg(19, { viewBox: '0 0 19 14', class: 'ss-mail-ico', 'aria-hidden': 'true', fill: '#fff', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linejoin': 'round' }, [
      ['rect', { x: '1', y: '1', width: '17', height: '12', rx: '1.8' }],
      ['path', { d: 'M1.8 2.4l7.7 5.8 7.7-5.8', fill: 'none' }]
    ]);
  // Pass and Fail are a small square with a check or an X. A partial pass says "P. Pass".
  const VERDICT_MARKS = { Pass: 'M3 8.6l3.3 3.3L13 4.7', Fail: 'M4 4l8 8M12 4l-8 8' };
  const verdictIco = (d) =>
    svg(16, { viewBox: '0 0 16 16', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [['path', { d }]]);
  // The Highway rules that did not pass. Read on hover: they can arrive after the pill.
  function partialTip(hwy) {
    if (!hwy.partialWhy?.length) return hwy.assessment;
    const lines = hwy.partialWhy.map((why) => {
      const [, rule, rest] = why.match(/^(.+?: )?(.*)$/);
      return { pairs: [['\u2022 ' + (rule || ''), rest]], cls: 'ss-tip-li' };
    });
    lines.unshift({ text: 'Why Partial (Highway rules)', cls: 'ss-tip-warn' });
    return { plain: 'Why Partial\n' + hwy.partialWhy.join('\n'), lines };
  }
  const HWY_PILLS = {
    assessment({ hit, hwy, mc }) {
      const label = hwy.assessment || 'No assessment';
      const word = compactAssessment(label);
      const mark = VERDICT_MARKS[word];
      const p = addPill(hit, pillClass(label) + ' ss-verdict', mark ? '' : word, label);
      if (mark) {
        p.classList.add('ss-mark');
        p.setAttribute('data-ss-word', word);
        p.setAttribute('role', 'img');
        p.setAttribute('aria-label', label);
        p.append(verdictIco(mark));
      }
      if (/partial/i.test(label)) bindHoverTip(p, () => partialTip(mcStore[mc]?.hwy?.partialWhy ? mcStore[mc].hwy : hwy));
      if (!isHwyFailLabel(label)) return;
      p.classList.add('ss-fail-reply');
      bindHoverTip(p, 'Reply: you do not pass Highway');
      onTap(p, openHwyFailDraft);
    },
    units: ({ hit, hwy, mc }) => addPill(hit, unitsClass(hwy.fleet), unitsPillText(hwy.fleet), () => unitsTip(mc)),
    safety({ hit, hwy, mc }) {
      const p = addPill(hit, safetyClass(hwy.safety), safetyPillText(hwy.safety), () => safetyTip(hwy));
      p.addEventListener('mouseenter', () => loadSafetyLog(mc, hwy.id, () => isHovered(p) && showFastTip(p, safetyTip(hwy))));
    },
    alerts: ({ hit, hwy }) => plainPill(hit, alertPill({ count: hwy.alerts, types: hwy.alertTypes })),
    cargo: ({ hit, hwy }) => plainPill(hit, cargoPill(hwy.cargoAmt)),
    bipd: ({ hit, hwy }) => plainPill(hit, bipdPill(hwy.bipdAmt)),
    gl: ({ hit, hwy }) => plainPill(hit, glPill(hwy.glAmt)),
    connection({ hit, hwy, mc }) {
      if (connKind(hwy.connStatus) !== 'connected') return addPill(hit, 'hwy-mc-noconn', 'Not Connected', 'Not connected on Highway');
      // Read on hover, so invite details that arrived after painting are shown.
      const tip = () => {
        const recs = [mcStore[mc]?.hwy, hwy, getCached(mc)];
        return connectedTip(recs.find((h) => connKind(h?.connStatus) === 'connected' && connLines(h).length) || hwy);
      };
      addPill(hit, 'hwy-mc-pass', 'Connected', tip);
    },
    dnu({ hit, hwy }) {
      if (!hwy.dnu && !isDnuStatus(hwy.connStatus)) return;
      addPill(hit, 'hwy-mc-dnu', 'DNU', hwy.dnuNote || hwy.dnuBy ? dnuTip(hwy) : 'Highway Do Not Use is on');
    },
    domain({ hit, hwy, from, msg }) {
      // A number typed in the menu has no email to compare.
      if (!from && msg === document.body) return;
      const d = emailPillFor(from, hwy);
      const p = addPill(hit, d.cls, d.text, d.title);
      if (d.envelope) p.prepend(envelopeIco());
    },
    truckPlate: (x) => equipPill(x, x.equip.truckPlate),
    trailerPlate: (x) => equipPill(x, x.equip.trailerPlate),
    truckVin: (x) => equipPill(x, x.equip.truckVin)
  };
  function paintHwyPills(hit, state, from, msg, mc) {
    const hwy = state.hwy;
    const logo = logoImg(HWY_LOGO, 'Highway');
    hit.append(logo);
    if (hwy?.login) return addPill(hit, 'hwy-mc-wait ss-state', 'Sign In', 'Sign in to Highway');
    if (!hwy) return addPill(hit, 'hwy-mc-wait ss-state', 'Loading', 'Looking up Highway. Click to open it.');
    const x = { hit, hwy, from, msg, mc, equip: planEquipPills(msg, mc, hwy) };
    loadSettings().hwy.forEach((row) => row.on && HWY_PILLS[row.id](x));
    const name = carrierDisplayName(mc, state);
    bindHoverTip(logo, name ? name + ' (open Highway)' : 'Open Highway');
  }

  // ---- Carrier411 pills
  const C411_PILLS = {
    fg(hit, fg) {
      if (!fg.hasFg) return addPill(hit, 'hwy-mc-partial', 'No FG', 'No FreightGuard reports');
      addPill(hit, 'hwy-mc-fail ss-fgbad', ('FG ' + compactFgDate(fg.date)).trim(), fgTip(fg));
    },
    rating(hit, fg) {
      const none = { text: 'NR', cls: 'hwy-mc-wait', title: 'Carrier411 safety rating not listed yet. Click to open Carrier411.' };
      plainPill(hit, ratingPill(fg.rating) || none);
    },
    related: (hit, fg) => fg.related && addPill(hit, 'hwy-mc-fail', 'Related Cos', 'Carrier411: related companies detected'),
    dbReport(hit, fg) {
      if (fg.dbReport) addPill(hit, 'hwy-mc-fail', DB_REPORT, dbReportTip(fg));
      else if (fg.dbNote) addPill(hit, 'hwy-mc-basic-mid', DB_REPORT, dbReportTip(fg));
    },
    dbRisk: (hit, fg) => fg.dbRisk && addPill(hit, 'hwy-mc-basic-mid', 'Double Broker Risk', 'Carrier411\'s AI sees signs of double brokering. Not a report.'),
    loss: (hit, fg) => fg.loss && addPill(hit, 'hwy-mc-dnu', 'Freight Loss', 'Carrier411: unjustified loss of freight reported'),
    authAge(hit, fg, mc) {
      if (!fg.authority && !isNum(fgAgeMonths(fg))) return;
      const [color, text] = authState(fg);
      const a = el('a', 'hwy-mc-pill hwy-mc-' + color, text, {
        href: C411_URL + docketFromMc(mc) + authHash(fg),
        target: '_blank',
        rel: 'noopener noreferrer',
        'data-ss-auth-age': '1'
      });
      bindHoverTip(a, () => authTip(fg));
      a.addEventListener('click', (ev) => ev.stopPropagation());
      hit.append(a);
    }
  };
  // No result, and lookups are on hold.
  const c411Held = (fg) => !fgGood(fg) && c411Cooling();
  function paintC411Pills(hit, state, mc) {
    const fg = state.fg;
    const logo = logoImg(C411_LOGO, 'Carrier411');
    hit.append(logo);
    if (fg?.login || (session.c411 === false && !fgGood(fg))) {
      bindHoverTip(logo, 'Login to Carrier411');
      const p = addPill(hit, 'hwy-mc-wait ss-state ss-login-action', 'Sign In To Carrier411', 'Click to sign in');
      return onTap(p, () => window.open(C411_LOGIN_URL, '_blank', 'noopener'));
    }
    if (c411Held(fg)) {
      const tip = 'Carrier411 is blocking automatic lookups right now. Click to open this carrier on Carrier411. If it asks for a check or a login, finish it there and the results come back here.';
      bindHoverTip(logo, tip);
      const p = addPill(hit, 'hwy-mc-wait ss-state', 'Open Carrier411', tip);
      if (fg) return;
      p.setAttribute('data-ss-c411-loading', '1');
      return armC411PaintWatch();
    }
    if (!fg) {
      addPill(hit, 'hwy-mc-wait ss-state', 'Loading', 'Looking up Carrier411').setAttribute('data-ss-c411-loading', '1');
      return armC411PaintWatch();
    }
    if (fg.error) {
      addPill(hit, 'hwy-mc-wait ss-state', 'Retry', 'Carrier411 did not answer. Click to retry.');
      return scheduleC411AutoRetry(mc);
    }
    bindHoverTip(logo, 'Open Carrier411 for ' + docketFromMc(mc));
    if (fg.unknown) return addPill(hit, 'hwy-mc-wait ss-state', 'Not On Carrier411', 'Carrier411 has no company with this MC');
    const on = loadSettings().c411.filter((r) => r.on).map((r) => r.id);
    if (on.includes('fg')) C411_PILLS.fg(hit, fg);
    on.filter((id) => id !== 'fg').forEach((id) => C411_PILLS[id](hit, fg, mc));
  }
  // "Retry" tries once more by itself after 5 s (once per carrier per page).
  const c411AutoRetried = new Set();
  function scheduleC411AutoRetry(mc) {
    if (c411AutoRetried.has(mc)) return;
    c411AutoRetried.add(mc);
    setTimeout(() => {
      const fg = mcStore[mc]?.fg;
      if (!fg?.error || fg.login || session.c411 === false || c411Cooling()) return;
      delete failAt['c' + mc];
      lookupC411(mc).then((r) => applyC411ToMc(mc, r));
    }, 5000);
  }

  // ==== Where things are in Gmail ====
  const THREAD_SUBJ_SEL = 'h2.hP, h2[data-thread-perm-id], h2[data-legacy-thread-id]';
  const QUOTE_SEL = '.gmail_quote, .gmail_extra, blockquote.gmail_quote';
  const EDIT_SEL = '[contenteditable="true"], [g_editable="true"], [role="dialog"], #compose-dialog, #reply-editor, [role="search"]';
  const MAIL_SEL = THREAD_SUBJ_SEL + ', .h7, div.kv, .adn, .gs, [data-legacy-message-id], div.a3s, div.ii.gt, .iA.g6';
  const OFF_SEL =
    EDIT_SEL + ', input[name="q"], textarea, div.Am.Al, div.editable, [aria-label="New Message"], [aria-label^="Message Body"], [aria-label^="Message body"], ' +
    '[role="navigation"], nav, aside, .nH.Hd, .nH.oy8, .aeN, .bkK, .dw, #chat-box';
  const OWN_FIXED = '#ss-intel-bar, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap, #ss-ss-callout, #ss-dat-rates, #ss-dat-rates-btn, .ss-fast-tip';
  const OWN_INLINE = '.hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, .ss-intel-card, .ss-intel-host, tr.ss-intel-tr, mark.ss-eq-hi, a[data-ss-load]';
  const inQuoted = (node) => !!(node.nodeType === 3 ? node.parentElement : node)?.closest(QUOTE_SEL + ', .gmail_attr, .adL');
  const inOpenThreadMail = (n) => !n.closest('tr.zA, ' + EDIT_SEL) && !!n.closest(MAIL_SEL + ', [data-message-id], .nH.a98, .nH.ao8');
  // Compose, search, navigation. Gmail mounts the open conversation inside .bkK, so mail there still counts.
  const isOffTargetSurface = (n) => !inOpenThreadMail(n) && !!n.closest(OFF_SEL);
  const isIntendedMailSurface = (n) => !!n.closest(OWN_FIXED) || (inOpenThreadMail(n) && !!n.closest(MAIL_SEL)) || isFullMessageView();
  const inComposeOrSignature = (n) => !!n.closest('[contenteditable="true"], [g_editable="true"], .gmail_signature');
  const inInboxList = (n) => !!n.closest('tr.zA');
  const skipScanNode = (n) => !n || inInboxList(n) || isOffTargetSurface(n);
  const threadSubjectIn = (root) => root?.querySelector(THREAD_SUBJ_SEL) || null;
  // The whole message a node belongs to: the outermost kind of message box that is there.
  const MSG_BOXES = ['.h7', 'div.kv', '.adn', '.adf', '.gs', '[data-legacy-message-id]'];
  const messageRoot = (n) => MSG_BOXES.map((s) => n?.closest(s)).find(Boolean) || null;
  const messageBodyBox = (msg) => ['div.a3s', 'div.ii.gt', '.iA.g6'].map((s) => msg?.querySelector(s)).find(Boolean) || msg;

  // Layout answers are kept until the current task ends (Gmail cannot change the page in the middle of our task).
  let taskMemo = null;
  function memoTask() {
    if (!taskMemo) {
      taskMemo = { text: new Map(), tids: new Map(), shown: new Map(), ign: new Map(), msgs: new Map() };
      queueMicrotask(() => (taskMemo = null));
    }
    return taskMemo;
  }
  function isShown(n) {
    const memo = memoTask().shown;
    if (!memo.has(n)) {
      const r = n.getBoundingClientRect();
      const st = getComputedStyle(n);
      memo.set(n, !n.closest('[hidden], [aria-hidden="true"]') && r.width >= 2 && r.height >= 2 && st.display !== 'none' && st.visibility !== 'hidden');
    }
    return memo.get(n);
  }
  function openThreadRoot() {
    const memo = memoTask();
    if (memo.root === undefined || (memo.root && !memo.root.isConnected)) memo.root = findOpenThreadRoot();
    return memo.root;
  }
  function threadSubjectEl() {
    const list = [...document.querySelectorAll(THREAD_SUBJ_SEL)].concat([...document.querySelectorAll('[role="main"] h2')]);
    return list.find((h) => !inInboxList(h) && !h.closest('[role="dialog"], [contenteditable="true"]') && isShown(h)) || null;
  }
  const threadHasMessages = (n) => !!n?.querySelector('.h7, .adn, div.a3s, div.kv .iA.g6, .gs .iA.g6');
  function climbThreadRoot(start) {
    let best = null;
    for (let n = start; n && n !== document.body; n = n.parentElement) {
      if (n.getAttribute('role') === 'main') return best || (threadHasMessages(n) ? n : null);
      if (isOffTargetSurface(n) && n !== start) break;
      if (threadHasMessages(n)) best = n;
      if (n.querySelectorAll('tr.zA').length > 1 || n.querySelectorAll(THREAD_SUBJ_SEL).length > 1) break;
    }
    return best;
  }
  function findOpenThreadRoot() {
    if (isFullMessageView()) return document.body;
    const h2 = threadSubjectEl();
    let root = h2 && (climbThreadRoot(h2.parentElement) || h2.closest('.nH.a98, .nH.ao8') || h2.parentElement);
    if (!threadHasMessages(root)) {
      const main = document.querySelector('[role="main"]') || document.body;
      const body = [...main.querySelectorAll('div.a3s, div.ii.gt')].find((b) => !skipScanNode(b) && isShown(b));
      if (body) root = climbThreadRoot(body) || body.parentElement;
    }
    return !root || (isOffTargetSurface(root) && !threadHasMessages(root)) || threadGone(root) ? null : root;
  }
  // The reading pane shows "No conversations selected".
  function paneIsEmpty() {
    const memo = memoTask();
    if (memo.empty !== undefined) return memo.empty;
    const words = document.createTreeWalker(document.querySelector('[role="main"]') || document.body, NodeFilter.SHOW_TEXT);
    memo.empty = false;
    while (!memo.empty && words.nextNode()) memo.empty = /^\s*No conversations selected\.?\s*$/i.test(words.currentNode.nodeValue) && isShown(words.currentNode.parentElement);
    return memo.empty;
  }
  // Closing the reading pane can hide the thread and leave its box in place.
  function threadGone(root) {
    return !root?.isConnected || !isShown(root) || Number(getComputedStyle(root).opacity) === 0 || paneIsEmpty();
  }
  // "View entire message" (view=lg) opens the email in its own page, sometimes inside a sandboxed frame that the
  // parent cannot read. That frame paints itself; a readable frame is painted by its parent.
  const isFullViewUrl = (search) => /[?&](view=lg|permmsgid=)/.test(search);
  function isFullMessageView() {
    const mail = /mail\.google\.com/i.test(location.hostname);
    if (window === window.top) return mail && isFullViewUrl(location.search);
    if ((!mail && location.hostname) || quiet(() => !!window.top.document)) return false;
    return (mail && isFullViewUrl(location.search)) || !document.querySelector('tr.zA, h2.hP, [role="main"]');
  }
  function watchFullMessageFrames() {
    if (!isFullMessageView()) return;
    document.querySelectorAll('iframe:not([data-ss-frame])').forEach((f) => {
      f.setAttribute('data-ss-frame', '1');
      f.addEventListener('load', kickScan);
    });
  }

  // ==== Messages in the open thread ====
  function isExpandedMsg(msg) {
    const body = msg?.querySelector('div.a3s, div.ii.gt');
    return !!body && isShown(body);
  }
  function isThreadMessageEl(n) {
    if (inInboxList(n)) return false;
    return n.matches('.h7, div.kv, .adn.ads') || !!n.querySelector('div.a3s, div.ii.gt, .iA.g6, span.gD, [email], tr.acZ');
  }
  function threadMessages(root) {
    const memo = memoTask().msgs;
    if (memo.has(root)) return memo.get(root);
    let out = [];
    root.querySelectorAll('.h7, div.kv, .adn.ads, .gs, [data-legacy-message-id], [data-message-id]').forEach((n) => {
      if (isThreadMessageEl(n) && !out[out.length - 1]?.contains(n)) out.push(n);
    });
    if (!out.length && (root === document.body || isFullMessageView())) out = [root];
    if (!out.length) out = uniq([...root.querySelectorAll('div.a3s')].filter((b) => !skipScanNode(b)).map((b) => b.closest('[data-message-id]') || b.parentElement));
    memo.set(root, out);
    return out;
  }
  function expandedMessages(root) {
    const all = threadMessages(root);
    const open = all.filter(isExpandedMsg);
    return open.length ? open : all.slice(-1);
  }
  const clampMsgDepth = (n) => Math.min(90, Math.max(10, Math.round(Number(n)) || 10));
  // The newest messages (a setting), plus any older one that is open.
  function threadMessageNodes(root) {
    const all = threadMessages(root);
    const from = all.length - clampMsgDepth(loadSettings().msgDepth);
    return all.filter((m, i) => (i >= from || isExpandedMsg(m)) && (!m.matches('.kv') || m.querySelector('.iA.g6, [email], span.gD')));
  }
  function msgInViewport(msg) {
    const r = msg.getBoundingClientRect();
    return r.bottom > -80 && r.top < window.innerHeight + 80 && r.height > 0;
  }
  // Read first: the newest open message, then the open ones on screen.
  function hotMessages(root) {
    const open = expandedMessages(root);
    return uniq(open.slice(-1).concat(open.filter(msgInViewport)));
  }
  const collapsedSnippetBox = (msg) => msg.querySelector('.iA.g6') || msg.querySelector('.g6');
  const collapsedSnippetText = (msg) => unquotedMessageText(collapsedSnippetBox(msg), 1200);
  // Everything that can have a bar: hot messages, open ones already read, collapsed ones that mention an MC or a rate.
  function threadScanMessages(root) {
    const open = expandedMessages(root).filter((m) => m.querySelector('.hwy-mc-wrap, .ss-intel-msg, [data-ss-scanned="1"]'));
    const closed = threadMessageNodes(root).filter((m) => {
      if (isExpandedMsg(m)) return false;
      const text = collapsedSnippetText(m);
      return m.querySelector('.hwy-mc-wrap, .ss-intel-msg, .ss-rate-wrap') || MC_TEST.test(text) || findRateMatches(text).length || bareRateInText(text) != null;
    });
    return uniq(hotMessages(root).concat(open, closed));
  }

  // ==== Who wrote it ====
  function messageFromAddr(msg) {
    const from = msg?.querySelector('span.gD[email], span[email].g2, [email].gD');
    const addr = from?.getAttribute('email') || from?.getAttribute('data-hovercard-id') || '';
    if (addr.includes('@')) return addr;
    const plain = msg?.querySelector('span.go')?.textContent || '';
    return plain.includes('@') ? plain : '';
  }
  // The carrier's address: the sender, else an address written in the email.
  function threadCarrierAddr(node) {
    const msg = messageRoot(node);
    if (!msg) return '';
    const box = messageBodyBox(msg);
    const links = [...box.querySelectorAll('a[href^="mailto:"]')];
    const href = (a) => a.getAttribute('href');
    const text = unquotedMessageText(box, 8000).match(new RegExp(EMAIL_RE, 'gi')) || [];
    return [messageFromAddr(msg), ...links.filter((a) => !inQuoted(a)).map(href), ...text, ...links.map(href)].map(normEmail).find((e) => e && !isSkipCarrierAddr(e)) || '';
  }
  function nonTeamRecipients(msg) {
    const from = normEmail(messageFromAddr(msg));
    const all = [...msg.querySelectorAll('.gE [email], .hb [email], span.g2[email], span.gD[email]')].map((n) => normEmail(n.getAttribute('email')));
    return uniq(all).filter((e) => e && e !== from && !isSkipCarrierAddr(e));
  }
  function firstQuotedBody(box) {
    const q = box.querySelector(':scope > .gmail_quote, :scope > .gmail_extra') || box.querySelector(QUOTE_SEL);
    return (q && [...q.children].find((k) => !k.matches('.gmail_attr') && k.matches('blockquote, .gmail_quote, .gmail_extra'))) || q;
  }
  // The address in "On Monday, Joe <joe@acme.com> wrote:" above the quote this node is in.
  function quoteAuthor(node) {
    for (let q = node?.closest('.gmail_quote, .gmail_extra, blockquote'); q; q = q.parentElement?.closest('.gmail_quote, .gmail_extra, blockquote')) {
      const above = q.tagName === 'BLOCKQUOTE' && [...(q.parentElement?.children || [])].filter((k) => k.matches('.gmail_attr') && k.compareDocumentPosition(q) & 4).pop();
      const attr = above || q.querySelector('.gmail_attr');
      const tagged = attr?.querySelector('a[href^="mailto:"], [email], [data-hovercard-id]');
      const e = (tagged && ['href', 'email', 'data-hovercard-id'].map((a) => normEmail(tagged.getAttribute(a))).find(Boolean)) || normEmail(attr?.textContent);
      if (e) return e;
    }
    return '';
  }

  // ==== Which MCs belong to a message ====
  let scanGen = 1;
  let msgMemo = new WeakMap();
  // Per message, until the next message is scanned.
  function memoMsg(msg, key, fn) {
    const rec = msgMemo.get(msg);
    const memo = rec?.gen === scanGen ? rec : { gen: scanGen };
    msgMemo.set(msg, memo);
    return (memo[key] = memo[key] || fn());
  }
  const wrapMcs = (wraps) => uniq(wraps.map((w) => w.getAttribute('data-hwy-mc'))).filter((mc) => mc && !shouldIgnore(mc));
  const wrapsIn = (n) => [...n.querySelectorAll('.hwy-mc-wrap[data-hwy-mc]')];
  const wrapIsQuoted = (w) => w.getAttribute('data-ss-quoted') === '1' || inQuoted(w);
  function ownMcs(msg) {
    if (!msg) return [];
    return memoMsg(msg, 'own', () => {
      const wraps = wrapsIn(msg).filter((w) => !wrapIsQuoted(w) && !(w.closest('.iA.g6') && snippetMsgCutOff(msg, w.getAttribute('data-hwy-mc'))));
      const found = wrapMcs(wraps);
      return found.length ? found : mcsInText(unquotedMessageText(messageBodyBox(msg))).filter((mc) => !snippetMsgCutOff(msg, mc));
    });
  }
  function quotedMcs(msg) {
    return memoMsg(msg, 'quoted', () => {
      const found = wrapMcs(wrapsIn(msg).filter(wrapIsQuoted));
      return found.length ? found : mcsInText(unquotedMessageText(firstQuotedBody(messageBodyBox(msg)), 2500));
    });
  }
  const firstQuoteAuthor = (msg) => {
    const who = quoteAuthor(messageBodyBox(msg).querySelector(QUOTE_SEL));
    return isSkipCarrierAddr(who) ? '' : who;
  };
  // A reply from your team belongs to the carrier it answers: quoted MC, quoted sender, or the recipients.
  function assignedMcsForTeamMessage(msg, tid) {
    const quoted = quotedMcs(msg);
    const byAuthor = quoted.length ? quoted : assignedMcsForAddr(firstQuoteAuthor(msg), tid);
    return byAuthor.length ? byAuthor : uniqMcs(nonTeamRecipients(msg).flatMap((e) => assignedMcsForAddr(e, tid)));
  }
  function uniqMcs(mcs) {
    return dropDotTwins(uniq(mcs || []).filter((mc) => mc && !shouldIgnore(mc)));
  }
  function barMcsForMessage(msg) {
    return memoMsg(msg, 'bar', () => {
      const from = messageFromAddr(msg);
      const tid = gmailThreadId(openThreadRoot() || msg);
      return uniqMcs(ownMcs(msg).concat(isSelfOrCoworkerAddr(from) ? assignedMcsForTeamMessage(msg, tid) : assignedMcsForAddr(from, tid).concat(quotedMcs(msg))));
    });
  }
  // Remember which MC each sender used, so their next email without an MC still gets a bar.
  let learnedAt = '';
  let learnedRoot = null;
  function learnMcsFromThread(root) {
    const tid = gmailThreadId(root);
    if (!tid || (learnedAt === scanGen && learnedRoot === root)) return;
    learnedAt = scanGen;
    learnedRoot = root;
    const wrote = {};
    const quoted = {};
    const add = (map, addr, mcs) => {
      const e = normEmail(addr);
      if (e && mcs.length && !isSkipCarrierAddr(e)) map[e] = uniq((map[e] || []).concat(mcs));
    };
    threadScanMessages(root).forEach((msg) => {
      const from = messageFromAddr(msg);
      const own = ownMcs(msg);
      const inQuote = quotedMcs(msg);
      const author = firstQuoteAuthor(msg);
      add(wrote, from, own);
      add(quoted, author, inQuote);
      if (!isSelfOrCoworkerAddr(from) || !wrapsIn(msg).some((w) => !wrapIsQuoted(w))) return;
      const to = nonTeamRecipients(msg);
      if (to.length === 1) add(wrote, to[0], own);
      else add(wrote, author, inQuote);
    });
    wrapsIn(root).filter(wrapIsQuoted).forEach((w) => add(quoted, quoteAuthor(w), [w.getAttribute('data-hwy-mc')]));
    Object.keys({ ...quoted, ...wrote }).forEach((e) => rememberAddrMc(e, wrote[e] || quoted[e], tid));
  }

  // ==== One record per MC on the page: { hwy, fg } ====
  const mcStore = {};
  function hwyPageUrl(mc) {
    const id = mcStore[mc]?.hwy?.id;
    return id ? 'https://highway.com/broker/carriers/' + enc(id) : SEARCH_URL + enc(mc);
  }
  const hwyNeedsRetry = (h) => !h || h.login || h.nocache || !h.assessment || lower(h.assessment).includes('lookup');
  // What another tab saved that this one lacks: a good record after our lookup failed, or more parts of it.
  function betterCachedHwy(mc, cur) {
    const hit = getCached(mc);
    if (!hit || hit === cur || hwyNeedsRetry(hit)) return null;
    if (hwyNeedsRetry(cur)) return hit;
    const merged = cacheNeedsHwyExtras(cur) ? mergeHwyParts(cur, hit) : cur;
    return merged.xd !== cur.xd ? merged : null;
  }
  function ensureMc(mc) {
    dropYesterday();
    const st = (mcStore[mc] = mcStore[mc] || { hwy: null, fg: null, _hwyGen: 0 });
    if (isPaused()) return st;
    if (srcOn('hwy')) {
      const better = st.hwy && !inflight[mc] && !hwyExtrasInflight[mc] && betterCachedHwy(mc, st.hwy);
      if (better) schedulePaintBar();
      st.hwy = better || st.hwy || getCached(mc);
      if (st.hwy?.id && !st.hwy.login && cacheNeedsHwyExtras(st.hwy)) loadHwyExtras(mc, st.hwy.id, st.hwy);
      // A failed lookup is tried again after two minutes.
      if (st._hwyDoneAt && !inflight[mc] && hwyNeedsRetry(st.hwy) && Date.now() - st._hwyDoneAt >= 120000) st._gotHwy = false;
      if (!st._gotHwy) runHwyLookup(mc, st);
    }
    if (srcOn('c411')) {
      st.fg = st.fg || getC411Cached(mc);
      if (!st._gotFg) {
        st._gotFg = true;
        lookupC411(mc).then((fg) => applyC411ToMc(mc, fg));
      }
    }
    return st;
  }
  function runHwyLookup(mc, st, force) {
    st._gotHwy = true;
    const gen = st._hwyGen;
    lookupMc(mc, force).then((info) => {
      st._hwyDoneAt = Date.now();
      // Superseded, or a failure when there already is a result.
      if (st._hwyGen !== gen || (info.nocache && st.hwy?.assessment && !st.hwy.login)) return;
      st.hwy = info;
      notifyMc(mc);
    });
  }
  function relookupHwy(mc) {
    const st = (mcStore[mc] = mcStore[mc] || { fg: null, _hwyGen: 0 });
    st._hwyGen++;
    st.hwy = null;
    notifyMc(mc);
    runHwyLookup(mc, st, true);
  }
  function openHighway(mc) {
    if (hwyNeedsRetry(mcStore[mc]?.hwy)) relookupHwy(mc);
    window.open(hwyPageUrl(mc), '_blank', 'noopener');
  }
  function adoptCachedHwySoon() {
    later('adopt', 1500, () => {
      if (document.hidden || isPaused() || !srcOn('hwy')) return;
      Object.keys(mcStore).forEach((mc) => {
        const st = mcStore[mc];
        const better = st.hwy && !inflight[mc] && !hwyExtrasInflight[mc] && betterCachedHwy(mc, st.hwy);
        if (!better) return;
        st.hwy = better;
        notifyMc(mc);
      });
    });
  }
  function notifyMc(mc) {
    if (isPaused() || !mcStore[mc]) return;
    unwrapDotTwins(mc);
    if (mc === lookupMcNum) paintMcLookupBar();
    schedulePaintBar();
  }
  // Highway says MC X has DOT D, and D was wrapped as an MC in the same email ("Acme 3456789 MC ... MC 123456").
  function unwrapDotTwins(mc) {
    const dot = normMc(mcStore[mc].hwy?.dot);
    if (!dot || dot === mc) return;
    const near = new RegExp('(^|[^0-9])0*' + mc + '(?![0-9])');
    (openThreadRoot() || document).querySelectorAll('.hwy-mc-wrap[data-hwy-mc="' + dot + '"]').forEach((w) => {
      if (near.test((messageRoot(w) || w.parentNode).textContent)) unwrapToText(w);
    });
  }
  // Forget carriers that are no longer on the page or tied to a sender.
  function pruneIdleMc(root) {
    const shown = root ? [threadSubjectIn(root), ...expandedMessages(root)].filter(Boolean).flatMap(wrapsIn).map((w) => w.getAttribute('data-hwy-mc')) : [];
    const keep = new Set(shown.concat(Object.values(loadAddrMcMap()).flatMap((r) => r.mcs || []), lookupMcNum));
    dropMcs(keep);
  }
  const dropMcs = (keep) => Object.keys(mcStore).forEach((mc) => keep.has(mc) || inflight[mc] || c411Inflight[mc] || hwyExtrasInflight[mc] || delete mcStore[mc]);
  // Results are kept for one day, also in a tab that stays open overnight.
  let storeDay = new Date().toDateString();
  function dropYesterday() {
    const day = new Date().toDateString();
    if (day === storeDay) return false;
    storeDay = day;
    dropMcs(new Set());
    Object.keys(safetyLogs).forEach((id) => delete safetyLogs[id]);
    return true;
  }

  // ==== Linking MC numbers, and unlinking them ====
  function makeWrap(text, mc, opts) {
    const wrap = el('span', 'hwy-mc-wrap', null, { 'data-hwy-mc': mc });
    if (opts?.quoted) wrap.setAttribute('data-ss-quoted', '1');
    const a = bindHoverTip(el('span', 'hwy-mc-link', text), 'Copy MC');
    onTap(a, () => {
      clipText(copyMcText(mc));
      flashCopied(a, 'Copy MC');
    });
    wrap.append(a);
    ensureMc(mc);
    return wrap;
  }
  const dropNode = (n) => n && n.remove();
  // Compose and signatures are left exactly as they are.
  function unwrapToText(n) {
    if (inComposeOrSignature(n)) return;
    n.replaceWith(n.textContent);
    forgetText();
  }
  const TEXT_WRAPS = '.hwy-mc-wrap, .ss-rate-wrap, mark.ss-eq-hi';
  const allBars = () => [...document.querySelectorAll('.ss-intel-msg')].filter((b) => !b.closest('#ss-intel-bar, #ss-hwy-c411-panel'));
  function dropEmailBars() {
    allBars().forEach(dropNode);
    dropEmptyHosts();
  }
  function dropSumBar() {
    dropNode(document.getElementById('ss-intel-bar'));
    if (sumGeo.box) sumGeo.box.style.borderTop = '';
    sumGeo.root = sumGeo.box = null;
  }
  function dropAllBars() {
    dropSumBar();
    dropEmailBars();
  }
  // Paused: put every email back the way it was.
  function unwrapGmailUi() {
    hideFastTip();
    hideEquipHi();
    hideSsCallout();
    dropAllBars();
    document.querySelectorAll(TEXT_WRAPS).forEach(unwrapToText);
    document.querySelectorAll('[data-ss-scanned]').forEach((n) => n.removeAttribute('data-ss-scanned'));
  }
  // Gmail sometimes copies our links somewhere else (another pane, a pop-up): clean those up.
  function sweepStrayUi() {
    document.querySelectorAll(TEXT_WRAPS + ', .ss-intel-msg, .ss-intel-card, tr.ss-intel-tr, .ss-intel-host').forEach((n) => {
      if (isIntendedMailSurface(n) || inComposeOrSignature(n)) return;
      if (n.matches(TEXT_WRAPS)) unwrapToText(n);
      else n.remove();
    });
  }

  // ==== When to scan and paint. One pending timer per job; scrolling comes first. ====
  const timers = {};
  function later(job, ms, fn) {
    if (timers[job]) return;
    timers[job] = setTimeout(() => {
      delete timers[job];
      fn();
    }, ms);
  }
  function stopTimers(...jobs) {
    jobs.forEach((job) => {
      clearTimeout(timers[job]);
      delete timers[job];
    });
  }
  const SCROLL_QUIET_MS = 640;
  let lastScrollAt = 0;
  let scanAfterScroll = false;
  const scrollBusy = () => Date.now() - lastScrollAt < SCROLL_QUIET_MS;
  function noteScroll() {
    lastScrollAt = Date.now();
    scanAfterScroll = true;
    later('scroll', SCROLL_QUIET_MS + 20, flushScroll);
  }
  function flushScroll() {
    if (scrollBusy()) return later('scroll', SCROLL_QUIET_MS + 20 - (Date.now() - lastScrollAt), flushScroll);
    if (!scanAfterScroll || isPaused() || document.hidden) return;
    scanAfterScroll = false;
    schedule();
    drainSoon();
    schedulePaintBar();
  }
  const holdForScroll = () => scrollBusy() && (scanAfterScroll = true);
  let lastBarPaintAt = 0;
  // Bursts of results are painted together; the first one right away. A hidden tab repaints when shown again.
  function schedulePaintBar() {
    if (isPaused() || document.hidden || holdForScroll()) return;
    later('paint', Date.now() - lastBarPaintAt < 240 ? 180 : 16, () => {
      if (document.hidden || isPaused()) return;
      lastBarPaintAt = Date.now();
      paintBar();
    });
  }
  function schedule() {
    if (isPaused()) return injectSettingsBtn();
    later('scan', 420, () => holdForScroll() || scanNow());
  }
  function kickScan() {
    if (isPaused()) return injectSettingsBtn();
    stopTimers('scan');
    scanNow();
    // Gmail can fill the email in later.
    [900, 2200].forEach((ms) => later('retry' + ms, ms, () => !isPaused() && openMailUnread() && schedule()));
  }
  // After opening, closing or expanding a message: read the open ones again.
  function kickExpandScan() {
    stopTimers('expand');
    later('expand', 350, () => {
      const root = !isPaused() && openThreadRoot();
      if (!root) return;
      expandedMessages(root).forEach((m) => {
        m.removeAttribute('data-ss-scanned');
        enqueue(m, true);
      });
    });
  }
  // An open message has an MC in its text but no link yet.
  function openMailUnread() {
    const root = openThreadRoot();
    return !!root && hotMessages(root).some((m) => !m.querySelector('.hwy-mc-wrap, .ss-intel-msg') && mcsInText(unquotedMessageText(messageBodyBox(m))).length);
  }

  // ==== Scanning ====
  // The message bodies to read in one message.
  function scanScopes(msg) {
    const bodies = [...msg.querySelectorAll('div.a3s, div.ii.gt')].filter((b) => !b.querySelector('div.a3s') && isShown(b));
    if (isFullMessageView() && !msg.querySelector('div.a3s, div.ii.gt, .iA.g6')) return [msg];
    const snip = !isExpandedMsg(msg) && collapsedSnippetBox(msg);
    const scopes = bodies.concat(snip || []).filter((n) => !skipScanNode(n) && !n.closest('.ss-intel-msg'));
    if (!scopes.length && MC_TEST.test(unquotedMessageText(messageBodyBox(msg)))) return [messageBodyBox(msg)];
    return uniq(scopes.flatMap((n) => [n, firstQuotedBody(n)]).filter(Boolean));
  }
  function processOneMessage(msg) {
    if (skipScanNode(msg)) return;
    const scopes = scanScopes(msg);
    scopes.forEach(processScope);
    scopes.forEach(wrapRatesInScope);
    msg.setAttribute('data-ss-scanned', '1');
    scanGen++;
  }
  // The first two messages are read at once, the rest four at a time in between.
  let idleQueue = [];
  let unpainted = 0;
  function enqueue(msg, front) {
    if (!msg.isConnected || (!front && msg.getAttribute('data-ss-scanned') === '1') || idleQueue.includes(msg)) return;
    if (front) idleQueue.unshift(msg);
    else idleQueue.push(msg);
    drainSoon();
  }
  function drainSoon() {
    if (!isPaused() && !document.hidden && idleQueue.length && !holdForScroll()) later('drain', 90, drainQueue);
  }
  function drainQueue() {
    if (isPaused()) return (idleQueue = []);
    if (document.hidden || holdForScroll()) return;
    obs.disconnect();
    for (let n = 0; n < 4 && idleQueue.length; ) {
      const m = idleQueue.shift();
      if (!m.isConnected || m.getAttribute('data-ss-scanned') === '1') continue;
      quiet(() => processOneMessage(m));
      n++;
      unpainted++;
    }
    armObserver();
    if (unpainted && (!idleQueue.length || unpainted >= 12)) {
      unpainted = 0;
      applyUiMode();
    }
    drainSoon();
  }
  let rescans = 0;
  let scannedKey = '';
  function scanNow() {
    bumpCutEpoch();
    obs.disconnect();
    quiet(() => {
      if (isPaused()) return unwrapGmailUi();
      watchFullMessageFrames();
      const root = openThreadRoot();
      if (root) {
        const subj = threadSubjectIn(root);
        if (subj && !skipScanNode(subj)) {
          processScope(subj);
          wrapRatesInScope(subj);
        }
        const hot = hotMessages(root);
        hot.slice(0, 2).forEach(processOneMessage);
        hot.slice(2).forEach((m) => enqueue(m, true));
        threadMessageNodes(root).forEach((m) => hot.includes(m) || enqueue(m));
        scannedKey = sumThreadKey(root);
        applyUiMode();
      } else {
        scannedKey = '';
        leaveThread();
      }
      pruneIdleMc(root);
      sweepStrayUi();
    });
    injectSettingsBtn();
    maybeShowCallout();
    armObserver();
    if (eqHiState) paintEquipHi();
    rescans = !isPaused() && rescans < 2 && openMailUnread() ? rescans + 1 : 0;
    if (rescans) schedule();
  }

  // ==== Watching Gmail ====
  const NEW_MAIL = '.h7, .adn, .gs, div.a3s, div.ii.gt, div.kv, .kQ, h2.hP, [data-legacy-message-id]';
  // Text that can hold an MC or a rate.
  const MAIL_HINT = /MC|M\.\s?C|\u041c\u0421|motor\s+carrier|\$\s*\d|\d\s*k\b|\brate\b|\d\s*(?:usd|dollars|all.?in)\b/i;
  const isEl = (n) => n.nodeType === 1;
  const isOurs = (n) => isEl(n) && !!n.closest(OWN_FIXED + ', ' + OWN_INLINE);
  const hasMail = (n) => isEl(n) && (n.matches(NEW_MAIL) || !!n.querySelector(NEW_MAIL));
  const openState = (cls) => ['kv', 'kQ', 'h7'].map((c) => new RegExp('\\b' + c + '\\b').test(cls || '')).join();
  // A message was opened, closed or added.
  function isExpandChange(m) {
    if (m.attributeName === 'class') return openState(m.oldValue) !== openState(m.target.className);
    if (m.attributeName === 'aria-expanded') return m.oldValue !== m.target.getAttribute('aria-expanded');
    return [...m.addedNodes].some((n) => isEl(n) && !isOurs(n) && !isOffTargetSurface(n) && n.matches(NEW_MAIL));
  }
  function needsScan(m) {
    if (m.type === 'attributes') return m.attributeName === 'aria-hidden' && !!m.target.closest(MAIL_SEL);
    const added = [...m.addedNodes].filter((n) => !isOurs(n) && !(isEl(n) && skipScanNode(n)));
    const hits = added.filter((n) => hasMail(n) || MAIL_HINT.test(n.textContent.slice(0, 500)));
    hits.forEach((n) => messageRoot(isEl(n) ? n : n.parentElement)?.removeAttribute('data-ss-scanned'));
    return hits.length > 0 || [...m.removedNodes].some((n) => isEl(n) && !isOurs(n) && (hasMail(n) || n.childElementCount > 15));
  }
  // The thread was closed: the summary bar sits on top of Gmail, so it has to be removed at once.
  function dropBarsIfThreadClosed() {
    if (isFullMessageView() || (!document.getElementById('ss-intel-bar') && !allBars().length)) return false;
    if (topHeld() || (!(sumGeo.root && threadGone(sumGeo.root)) && !paneIsEmpty())) return false;
    dropAllBars();
    return true;
  }
  const obs = new MutationObserver((muts) => {
    if (isPaused()) return injectSettingsBtn();
    const real = muts.filter((m) => !m.target.isContentEditable && !isOurs(m.target));
    if (!real.length || dropBarsIfThreadClosed()) return;
    if (real.some((m) => [...m.addedNodes].some((n) => isEl(n) && (n.matches('iframe') || n.querySelector('iframe'))))) return kickScan();
    const mail = real.filter((m) => !isOffTargetSurface(m.target));
    if (!mail.length || holdForScroll()) return;
    if (mail.some(isExpandChange)) kickExpandScan();
    else if (mail.some(needsScan)) schedule();
  });
  function armObserver() {
    obs.disconnect();
    if (document.hidden) return;
    if (isPaused()) return obs.observe(document.getElementById('ss-hwy-c411-set-wrap')?.parentElement || document.querySelector('[role="banner"]') || document.body, { childList: true });
    const thread = openThreadRoot();
    const main = document.querySelector('[role="main"]');
    if (!thread) return obs.observe(main || document.body, { childList: true, subtree: true });
    const pane = thread.closest('.nH.bkK') || (main?.contains(thread) ? main : thread);
    obs.observe(pane, { childList: true, subtree: true, attributeFilter: ['class', 'style', 'hidden', 'aria-expanded', 'aria-hidden'], attributeOldValue: true });
  }
  // A click on a collapsed message, "Expand all" or "Show trimmed content".
  function clickExpands(target) {
    const n = target.nodeType === 1 ? target : target.parentElement;
    if (!n || n.closest('tr.zA, a[href], ' + OWN_FIXED + ', ' + OWN_INLINE)) return false;
    if (n.closest('div.kv, .kQ')) return true;
    const btn = n.closest('button, [role="button"], [role="menuitem"], [aria-label], [data-tooltip]');
    const label = btn && [btn.getAttribute('aria-label'), btn.getAttribute('data-tooltip'), squash(btn.textContent).slice(0, 40)].join(' ');
    return /expand all|collapse all|show trimmed/i.test(label || '');
  }
  function applyPausedState() {
    syncModeClass();
    syncNotice();
    const label = isPaused() ? 'Broker Defender is paused. Open settings to turn it back on.' : 'Broker Defender settings';
    document.getElementById('ss-hwy-c411-set-btn')?.setAttribute('aria-label', label);
    if (!isPaused()) {
      kickScan();
      return setTimeout(kickScan, 280);
    }
    stopTimers(...Object.keys(timers));
    idleQueue = [];
    scanNow();
  }

  // ==== A cut-off preview: "MC 1234..." in a collapsed message whose full number is longer ====
  let cutFull = null;
  let cutMemo = {};
  function bumpCutEpoch() {
    cutFull = null;
    cutMemo = {};
  }
  function expandedMcList() {
    if (cutFull) return cutFull;
    const bodies = [...(openThreadRoot()?.querySelectorAll('div.a3s') || [])].filter(isShown);
    const inBody = (b) => mcsInText(unquotedMessageText(b)).concat(wrapsIn(b).filter((w) => !inQuoted(w)).map((w) => w.getAttribute('data-hwy-mc')));
    return (cutFull = { full: loadIgnoreList().concat(bodies.flatMap(inBody)), sawExpanded: bodies.length > 0 });
  }
  function snippetIsCutOff(sb, mc) {
    if (!sb || !mc) return false;
    const t = sb.textContent;
    const key = mc + '\n' + t;
    if (key in cutMemo) return cutMemo[key];
    const at = t.lastIndexOf(mc);
    const atEnd = at >= 0 && /^[\s\u2026.]*$/.test(t.slice(at + mc.length));
    // No open email yet: hold the preview's MC until the full number can be checked.
    const info = atEnd && expandedMcList();
    return (cutMemo[key] = atEnd && (!info.sawExpanded || info.full.concat(savedMcs(sumThreadKey(openThreadRoot()))).some((f) => f.length > mc.length && f.startsWith(mc))));
  }
  const snippetMsgCutOff = (msg, mc) => !isExpandedMsg(msg) && snippetIsCutOff(msg.querySelector('.iA.g6'), mc);
  const threadCutSnippetMc = (mc) => [...(openThreadRoot()?.querySelectorAll('.iA.g6') || [])].some((sb) => !isExpandedMsg(messageRoot(sb)) && snippetIsCutOff(sb, mc));

  // ==== Reading email text, and linking what is found in it ====
  var SKIP_WALK = /gmail_quote|gmail_extra|gmail_attr|(?:^|\s)adL(?:\s|$)/;
  var SS_BLOCK_TAGS = /^(ADDRESS|ARTICLE|ASIDE|BLOCKQUOTE|BR|CENTER|DD|DIV|DL|DT|FIELDSET|FIGCAPTION|FIGURE|FOOTER|FORM|H[1-6]|HEADER|HR|LI|MAIN|OL|P|PRE|SECTION|TABLE|TD|TH|TR|UL)$/;
  // Never read: the inbox list, our own UI, and anything the user types in.
  var SKIP_READ =
    'tr.zA, .hwy-mc-wrap, .ss-rate-wrap, .ss-intel-msg, #ss-intel-bar, #ss-hwy-c411-panel, #ss-ss-callout, .ss-fast-tip, mark.ss-eq-hi, ' +
    '[contenteditable="true"], [g_editable="true"], [role="dialog"], [role="search"], #compose-dialog, #reply-editor';
  var LINE = '\u2028';
  var WALL = '\u0000';
  // ---- One reader for all email text. Returns the text as you see it, plus where each piece sits in the page.
  // Inline tags join ("<b>MC</b> 12<i>34</i>56" reads "MC 123456"), blocks and <br> become LINE, skipped parts become
  // WALL (nothing matches across them), zero-width characters are dropped.
  function readPage(root, max) {
    const page = { text: '', segs: [] };
    if (!root || (root.closest && root.closest(SKIP_READ))) return page;
    const strict = !inOpenThreadMail(root);
    let gap = '';
    (function walk(node) {
      if (page.text.length >= (max || Infinity)) return;
      if (node.nodeType === 3) {
        if (!node.nodeValue || (strict && isOffTargetSurface(node.parentElement))) return;
        if (page.text) page.text += gap;
        gap = '';
        node.nodeValue.replace(/[^\u200b\u200c\u200d\u2060\ufeff]+/g, (part, off) => {
          // Digits from two tags that are too long for one MC are two numbers (an MC, then a rate).
          const head = /^[0-9]+/.exec(part);
          const tail = head && /[0-9]+$/.exec(page.text.slice(-9));
          if (tail && (tail[0] + head[0]).length > 8) page.text += ' ';
          page.segs.push({ at: page.text.length, node, off });
          page.text += part;
        });
        return;
      }
      if (node.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(node.tagName)) return;
      if (node.isContentEditable || (node !== root && (SKIP_WALK.test(node.className) || node.matches(SKIP_READ)))) {
        gap = WALL;
        return;
      }
      const block = SS_BLOCK_TAGS.test(node.tagName);
      if (block) gap = gap || LINE;
      node.childNodes.forEach(walk);
      if (block) gap = gap || LINE;
    })(root);
    return page;
  }
  function pagePoint(page, pos) {
    const seg = page.segs.findLast((g) => g.at <= pos);
    return [seg.node, seg.off + pos - seg.at];
  }
  // Turn one hit into a clickable MC, keeping the email's own styling. When "MC" and the number sit in separate
  // blocks (table cells), only the number is wrapped.
  function wrapMc(page, h, quoted) {
    const from = page.text.slice(h.start, h.digitStart).includes(LINE) ? h.digitStart : h.start;
    const to = page.text.slice(h.digitEnd, h.end).includes(LINE) ? h.digitEnd : h.end;
    try {
      const range = document.createRange();
      range.setStart(...pagePoint(page, from));
      const [node, off] = pagePoint(page, to - 1);
      range.setEnd(node, off + 1);
      const wrap = makeWrap('', h.mc, { quoted });
      wrap.firstChild.appendChild(range.extractContents());
      range.insertNode(wrap);
      forgetText();
    } catch (eW) {}
  }
  function collectTextNodes(root) {
    return [...new Set(readPage(root).segs.map((g) => g.node))];
  }
  // Replace hits inside one text node with elements built by make(hit, text).
  function wrapHits(node, hits, make) {
    const text = node.nodeValue;
    const parts = [];
    let last = 0;
    hits.forEach((h) => {
      parts.push(text.slice(last, h.start), make(h, text.slice(h.start, h.end)));
      last = h.end;
    });
    if (!hits.length) return;
    node.replaceWith(...parts.concat(text.slice(last)).filter((p) => p !== ''));
    forgetText();
  }
  var scanMemo = new Set();
  function scanMemoKey(root, raw) {
    const host = root.closest('[data-message-id],[data-legacy-message-id]');
    const id = host && (host.getAttribute('data-message-id') || host.getAttribute('data-legacy-message-id'));
    return id ? id + '|' + raw.length : '';
  }
  function processScope(root) {
    if (skipScanNode(root)) return;
    const hasWrap = () => !!root.querySelector('.hwy-mc-wrap');
    const done = () => root.setAttribute('data-ss-scanned', '1');
    const wrapped = hasWrap();
    if (wrapped && root.getAttribute('data-ss-scanned') === '1') return;
    const raw = root.textContent;
    const memoKey = wrapped ? '' : scanMemoKey(root, raw);
    if (memoKey && scanMemo.has(memoKey)) return done();
    const page = readPage(root);
    const quoted = inQuoted(root);
    const scope = raw.slice(0, 20000);
    const snip = root.closest('.iA.g6');
    // Right to left, so earlier positions stay valid.
    findMcMatches(page.text)
      .filter((h) => !dotTwinIn(h.mc, scope) && !(snip && snippetIsCutOff(snip, h.mc)))
      .reverse()
      .forEach((h) => wrapMc(page, h, quoted));
    maybeWrapBareMcReply(root);
    const maybeMc = MC_TEST.test(raw.slice(0, 8000));
    if (maybeMc && !hasWrap()) return;
    done();
    if (memoKey && !maybeMc && !hasWrap()) {
      scanMemo.add(memoKey);
      if (scanMemo.size > 400) scanMemo.delete(scanMemo.values().next().value);
    }
  }
  // An email's own text (quoted text skipped). Read once per task, until we change the email ourselves.
  function unquotedMessageText(a3s, max = 16000) {
    const memo = memoTask().text;
    const seen = memo.get(a3s) || {};
    memo.set(a3s, seen);
    return (seen[max] = seen[max] ?? readPage(a3s, max).text.replace(/[\u0000\u2028]/g, '\n'));
  }
  const forgetText = () => memoTask().text.clear();
  // Did the message just before this one ask for an MC?
  function nearbyAskedMc(a3s) {
    let n = a3s.closest('.h7, .adn')?.previousElementSibling;
    while (n && !n.matches('.h7, .adn') && !n.querySelector('div.a3s')) n = n.previousElementSibling;
    return !!n && MC_ASK.test(unquotedMessageText(n, 1500));
  }
  // A reply that is only a number ("123456") right after someone asked for the MC.
  function maybeWrapBareMcReply(root) {
    const a3s = root.closest('div.a3s');
    if (!a3s || a3s.querySelector('.hwy-mc-wrap')) return;
    const page = readPage(a3s);
    const m = page.text.replace(/\u0000/g, ' ').match(BARE_MC_REPLY);
    const mc = m && normMc(m[1]);
    if (!mc || shouldIgnore(mc) || !nearbyAskedMc(a3s)) return;
    const start = page.text.indexOf(m[1]);
    const end = start + m[1].length;
    wrapMc(page, { start, end, digitStart: start, digitEnd: end, mc }, false);
  }

  // ==== Rates in an email: "$1,500", "1500$", "2k" ====
  function parseRateNum(raw, isK) {
    const n = Number(String(raw).replace(/,/g, '')) * (isK ? 1000 : 1);
    return n >= 100 && n < 50000 ? Math.round(n) : null;
  }
  // An email that is only a number ("1500").
  function bareRateInText(s) {
    const t = squash(s);
    const m = t.length <= 80 && t.match(BARE_RATE_REPLY);
    return m ? parseRateNum(m[1]) : null;
  }
  function parseDollarBody(body) {
    const t = body.replace(/[\s$]/g, '');
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) return parseRateNum(t.replace(/\./g, ''));
    const m = t.match(/^(\d{1,3}(?:,\d{3})+|\d{3,8})(?:\.\d{1,2})?$/);
    return m ? parseRateNum(m[1]) : null;
  }
  // Weights, distances, cargo value, insurance amounts and add-ons (detention, layover, TONU ...) are not rates.
  const ADD_ON = '(?:detention|layover|lumper|tonu|tarp(?:s|ing)?|stop[\\s-]?offs?|(?:(?:extra|additional|each|per)\\s+)+(?:stop|drop|pick)(?:[\\s-]?up)?)';
  const ADD_ON_BEFORE = new RegExp('\\b' + ADD_ON + '(?:\\s+(?:fee|pay|charge|is|of|at|for|up\\s+to|reimburs\\w*))*\\s*[:=-]?\\s*$', 'i');
  const ADD_ON_AFTER = new RegExp('^\\s*(?:(?:/|per|an?)\\s*(?:hr|hour|day)\\b|(?:for\\s+)?(?:an?\\s+)?' + ADD_ON + '\\b(?!\\s*[:=-]?\\s*\\$?\\d))', 'i');
  function notARate(s, start, end, n) {
    const pre = s.slice(Math.max(0, start - 70), start).replace(/\s+/g, ' ');
    const post = s.slice(end, end + 36);
    return (
      /^\s*(?:lbs?|pounds?|kgs?|kilos?|mi(?:les?)?|kms?)\b|^\s*(?:coverage|deductible|insurance|liability|limit)\b/i.test(post) ||
      /\b(?:trailer|cargo|equipment|declared|insured|unit|load)?\s*value\s*(?:is|of|:|=)?\s*$|\b(?:worth|valued\s+at)\s*$|\b(?:insurance|insured|coverage|deductible|bipd|motor\s+truck\s+cargo)\b\s*$/i.test(pre) ||
      (n <= 600 && !/\brate\W*$/i.test(pre) && (ADD_ON_BEFORE.test(pre) || ADD_ON_AFTER.test(post)))
    );
  }
  function findRateMatches(text) {
    const s = String(text || '');
    const out = [];
    const take = (re, read) => {
      for (const m of s.matchAll(re)) {
        const [start, end, n] = [m.index, m.index + m[0].length, read(m)];
        if (n != null && !notARate(s, start, end, n) && !out.some((o) => end > o.start && start < o.end)) out.push({ start, end, n });
      }
    };
    // "$100k" is cargo coverage, and in "MC 123456 $1,900" the $ belongs to the second number.
    take(/\$\s*(\d{1,3}(?:[.,]\d{3})+|\d{3,8})(?:\.\d{1,2})?(?!\d*\s?k\b)|(\d{1,3}(?:[.,]\d{3})+|\d{3,8})(?:\.\d{1,2})?\s*\$(?!\d)/gi, (m) => parseDollarBody(m[0]));
    take(/(?<!\d[.,]?)\$?\s*([1-9]\d?(?:\.\d{1,2})?)\s*k(?:\s*\$)?(?![A-Za-z])/gi, (m) => parseRateNum(m[1], true));
    // No dollar sign, but the words say it: "2500 all in", "2500 USD", "rate 2500". A year is not a rate.
    take(/(?<![\d$.,/-])(?!20[23]\d\b)((?:\d{1,2},\d{3}|[1-9]\d{2,4})(?:\.\d{2})?)(?=\s*(?:usd|dollars?|bucks|all[\s-]?in)\b)/gi, (m) => parseRateNum(m[1]));
    take(/(?<=(?:\brates?(?:\s+(?:is|of|would\s+be))?|\busd|\ball[\s-]?in(?:\s+(?:is|for|at))?)\s*[:=-]?\s*)(?<![\d$.,/-])(?!20[23]\d\b)((?:\d{1,2},\d{3}|[1-9]\d{2,3})(?:\.\d{2})?)(?![\d,.:/-]*\d|\s*(?:k|%|x|mi|miles?|lbs?|pounds?|hrs?|hours?)\b)/gi, (m) => parseRateNum(m[1]));
    return out.sort((a, b) => a.start - b.start);
  }
  // The MC a rate belongs to: the email's own MC, the sender's, or the only one in the thread.
  function mcForRates(root) {
    const msg = messageRoot(root);
    const box = msg || root;
    const from = normEmail(messageFromAddr(box));
    const tid = gmailThreadId(openThreadRoot() || box);
    const mine = ownMcs(box)[0] || (isSelfOrCoworkerAddr(from) ? assignedMcsForTeamMessage(box, tid) : assignedMcsForAddr(from, tid))[0];
    if (mine) return mine;
    const cards = (n) => [...n.querySelectorAll('.ss-intel-card[data-ss-mc]')];
    const mcOf = (c) => c.getAttribute('data-ss-mc');
    if (msg && cards(msg).length) return mcOf(cards(msg)[0]);
    const thread = openThreadRoot();
    if ((msg && !from) || !thread?.contains(root)) return '';
    const mcs = uniq(cards(thread).filter((c) => !from || normEmail(messageFromAddr(messageRoot(c))) === from).map(mcOf));
    return mcs.length === 1 ? mcs[0] : '';
  }
  // Rates your own team wrote are not the carrier's bid.
  function isTeamRate(node, teamMsg) {
    const n = node.parentElement;
    if (n.closest('.gmail_attr')) return true;
    const who = n.closest(QUOTE_SEL) && quoteAuthor(n);
    return who ? isSelfOrCoworkerAddr(who) : teamMsg;
  }
  function wrapRatesInScope(root) {
    if (skipScanNode(root)) return;
    const nodes = collectTextNodes(root).filter((n) => /\$|\d\s*k\b|\brate|\busd\b|\bdollars?\b|\bbucks\b|\ball.?in\b/i.test(n.nodeValue));
    const mc = nodes.length && mcForRates(root);
    if (!mc) return;
    const teamMsg = isSelfOrCoworkerAddr(messageFromAddr(messageRoot(root) || root));
    nodes.filter((n) => !isTeamRate(n, teamMsg)).forEach((n) =>
      wrapHits(n, findRateMatches(n.nodeValue), (h, text) => {
        const w = bindHoverTip(el('span', 'ss-rate-wrap', text, { 'data-ss-rate': h.n, 'data-ss-rate-mc': mc }), 'Copy MC + Rate');
        return onTap(w, () => {
          clipText(copyMcRateText(mc, h.n));
          flashCopied(w, 'Copy MC + Rate');
        });
      })
    );
  }
  // Messages whose MC only became known after they were read.
  function wrapRatesInOpenThread(root) {
    const msgs = threadScanMessages(root);
    const subj = threadSubjectIn(root);
    if (subj && !skipScanNode(subj)) wrapRatesInScope(subj);
    msgs.forEach((msg) => scanScopes(msg).filter((n) => !inQuoted(n)).forEach(wrapRatesInScope));
  }
  // The last rate the sender wrote in a message.
  function latestRateInMessage(msg) {
    const text = isExpandedMsg(msg) ? unquotedMessageText(messageBodyBox(msg)) : collapsedSnippetText(msg);
    const written = findRateMatches(text).pop()?.n ?? bareRateInText(text);
    if (written != null) return written;
    const wraps = [...msg.querySelectorAll('.ss-rate-wrap[data-ss-rate]')].filter((w) => !inQuoted(w));
    return wraps.length ? Number(wraps.pop().getAttribute('data-ss-rate')) : null;
  }
  // Newest rate per outside sender.
  function senderRateMap(root) {
    const map = {};
    threadMessageNodes(root).forEach((msg) => {
      const from = normEmail(messageFromAddr(msg));
      const rate = isSkipCarrierAddr(from) ? null : latestRateInMessage(msg);
      if (rate != null) map[from] = rate;
    });
    return map;
  }
  function rateForBarMessage(msg, rateMap) {
    const own = latestRateInMessage(msg);
    if (own != null) return own;
    const from = normEmail(messageFromAddr(msg));
    const subject = findRateMatches(threadSubjectEl()?.textContent)[0]?.n ?? null;
    if (!isSelfOrCoworkerAddr(from)) return subject ?? rateMap[from] ?? null;
    const to = nonTeamRecipients(msg);
    return (to.length === 1 ? rateMap[to[0]] : null) ?? subject;
  }

  // ==== Icons and small buttons ====
  function svg(size, attrs, shapes) {
    const make = (name, a) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', name);
      Object.entries(a).forEach(([k, v]) => n.setAttribute(k, v));
      return n;
    };
    const root = make('svg', { viewBox: '0 0 ' + size + ' ' + size, ...attrs });
    shapes.forEach(([name, a, inner]) => {
      const n = make(name, a);
      if (inner) n.append(make(...inner));
      root.append(n);
    });
    return root;
  }
  const LINE_ICON = { fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  const pauseIconSvg = () =>
    svg(12, { width: '12', height: '12', 'aria-hidden': 'true' }, [
      ['circle', { cx: '6', cy: '6', r: '5.5', fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': '1' }],
      ...['3.9', '6.6'].map((x) => ['rect', { x, y: '3.4', width: '1.5', height: '5.2', rx: '0.5', fill: '#713F12' }])
    ]);
  // A copy button. getText is read on click.
  function copyBtn(tip, getText) {
    const b = bindHoverTip(el('button', 'ss-copy-btn', null, { type: 'button', 'aria-label': tip }), tip);
    b.append(svg(24, { width: '14', height: '14', ...LINE_ICON }, [['rect', { x: '8', y: '8', width: '13', height: '13', rx: '2' }], ['path', { d: 'M16 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2' }]]));
    return onTap(b, () => {
      clipText(getText());
      b.classList.add('ss-copied');
      flashCopied(b, tip);
      setTimeout(() => b.classList.remove('ss-copied'), 1400);
    });
  }
  function minimizeBtn() {
    const tip = 'Pause Broker Defender';
    const b = bindHoverTip(el('span', 'ss-intel-min', null, { role: 'button', tabindex: '0', 'aria-label': tip }), tip);
    b.append(pauseIconSvg());
    const stop = (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
    };
    b.addEventListener('mousedown', stop);
    b.addEventListener('mouseup', stop);
    b.addEventListener('keydown', (ev) => (ev.key === 'Enter' || ev.key === ' ' ? b.click() : ev.stopPropagation()));
    return onTap(b, () => {
      hideFastTip();
      setRunPaused(true);
    });
  }

  // ==== "Fail" pill: open a reply that says the carrier does not pass Highway ====
  const COMPOSE_BOX =
    'div[aria-label="Message Body"], div[aria-label="Message body"], div.Am.Al[contenteditable="true"], div.editable[contenteditable="true"], div[contenteditable="true"][g_editable="true"]';
  let failMsg = null;
  let failTimer = 0;
  function stopFail() {
    clearTimeout(failTimer);
    failMsg = null;
  }
  // A click somewhere else while the reply is still loading: you moved on.
  document.addEventListener('mousedown', (ev) => failMsg && ev.isTrusted && !failMsg.contains(ev.target) && !isOurs(ev.target) && stopFail(), true);
  // The reply buttons of the last email: the one at its top, then the ones under it (bkI is Reply all, bkH is Reply).
  // Gmail has a Reply all only when more people are on the email, and then that is the one to use.
  function lastReplyButtons(msg) {
    const onTop = (re) => [...(msg?.querySelectorAll('[aria-label]') || [])].filter((n) => re.test(squash(n.getAttribute('aria-label')))).pop();
    const under = (cls) => [...document.querySelectorAll('.ams.' + cls)].filter(isShown).pop();
    const all = [onTop(/^reply (?:to )?all$/i), under('bkI')].filter(Boolean);
    return all.length ? all : [onTop(/^reply$/i), under('bkH')].filter(Boolean);
  }
  function openHwyFailDraft() {
    const root = openThreadRoot();
    const msg = root && threadMessages(root).at(-1);
    const btns = lastReplyButtons(msg);
    if (!btns.length || (failMsg && failMsg === msg)) return;
    stopFail();
    failMsg = msg;
    // Whatever is open now is somebody else's draft.
    const old = new Set(document.querySelectorAll(COMPOSE_BOX));
    pressReply(btns.shift());
    fillFailReply(old, 0, btns.pop());
  }
  // No "view: window" in these events: in Tampermonkey window is not the real one, and the browser refuses it.
  function pressReply(btn) {
    btn.focus();
    ['mousedown', 'mouseup'].forEach((t) => btn.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, button: 0 })));
    btn.click();
  }
  // Nothing typed in it yet (a saved draft has text), and not a new email (that one has an empty subject).
  function isBlankReply(box) {
    const own = box.cloneNode(true);
    own.querySelectorAll('.gmail_signature, .gmail_signature_prefix, .gmail_quote, .gmail_extra, [contenteditable="false"], [aria-hidden="true"], [role="button"], [class*="placeholder" i]').forEach(dropNode);
    const typed = own.textContent.replace(/[\u200b\ufeff]/g, '').trim();
    return (!typed || /^--\s/.test(typed)) && box.closest('[role="dialog"]')?.querySelector('input[name="subjectbox"]')?.value !== '';
  }
  // Gmail builds the reply box a moment later, so keep looking for about 6 seconds. No reply: nothing is typed.
  function fillFailReply(old, tries, other) {
    const fresh = [...document.querySelectorAll(COMPOSE_BOX)].filter((b) => !old.has(b));
    const box = tries > 2 && fresh.find(isBlankReply);
    // Nothing opened after 1.5 seconds: press the other button.
    if (tries === 11 && !fresh.length && other?.isConnected) pressReply(other);
    if (!box && tries < 42) return (failTimer = setTimeout(fillFailReply, 140, old, tries + 1, other));
    stopFail();
    if (!box) return;
    box.focus();
    const range = document.createRange();
    range.selectNodeContents(box);
    range.collapse(true);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    quiet(() => document.execCommand('insertText', false, HWY_FAIL_REPLY + '\n\n'));
    if (box.textContent.includes('our Highway.com requirements')) return;
    const n = el('div');
    HWY_FAIL_REPLY.split('\n').forEach((line, i) => n.append(...(i ? [el('br'), line] : [line])));
    const gap = el('div');
    gap.append(el('br'));
    const sig = box.querySelector(':scope > .gmail_signature, :scope > .gmail_signature_prefix, :scope > .gmail_quote');
    if (sig) sig.before(n, gap);
    else box.prepend(n, gap);
  }

  // ==== One carrier card: name, MC, phone, rate, then the pills ====
  // The summary bar checks the newest outside sender in the thread.
  function latestOutsideSender(root) {
    const msgs = [...root.querySelectorAll('.h7, div.kv')];
    return (msgs.length ? msgs : [...root.querySelectorAll('.adn')]).reverse().map((m) => normEmail(messageFromAddr(m))).find((a) => !isSkipCarrierAddr(a)) || '';
  }
  const hwyPhone = (st) => (srcOn('hwy') && st.hwy?.phone) || '';
  // Does the Highway phone match Carrier411?
  function phoneMatchMark(st) {
    const fg = st.fg;
    const hwy10 = nanp10(hwyPhone(st));
    if (!hwy10 || !fgGood(fg) || !fg.c411Phone || session.c411 === false || !srcOn('c411')) return '';
    const ok = hwy10 === (fg.c411Phone10 || nanp10(fg.c411Phone));
    const mark = el('span', 'ss-phone-match ' + (ok ? 'ss-phone-ok' : 'ss-phone-bad'), ok ? '\u2713' : '\u2715', { 'data-ss-phone-match': ok ? '1' : '0' });
    return bindHoverTip(mark, ok ? 'Phone matches Carrier411: ' + fg.c411Phone : 'Phone mismatch \u2014 Highway: ' + st.hwy.phone + ' \u00b7 Carrier411: ' + fg.c411Phone);
  }
  function openC411(mc) {
    const st = mcStore[mc];
    // While lookups are on hold a retry cannot work, but the page itself can: it shows the check or the login.
    const held = c411Held(st?.fg);
    const failed = !held && !!st?.fg?.error;
    markC411Clicked(mc);
    if (st && !held && !fgGood(st.fg)) {
      Object.assign(st, { _gotFg: false, fg: null });
      notifyMc(mc);
      ensureMc(mc);
    }
    if (!failed) window.open(C411_URL + docketFromMc(mc), '_blank', 'noopener,noreferrer');
  }
  function buildMsgCard({ msg, mc, rate, kept }, first, sumFrom, top) {
    const st = ensureMc(mc);
    const from = sumFrom || threadCarrierAddr(msg.querySelector('.hwy-mc-wrap[data-hwy-mc="' + mc + '"]') || msg);
    const name = carrierDisplayName(mc, st) || 'MC ' + mc;
    const card = el('div', top ? 'ss-intel-card ss-flat' : 'ss-intel-card', null, { 'data-ss-mc': mc });
    const head = el('span', 'ss-intel-row');
    const sep = () => (top ? '' : el('span', 'ss-intel-sep', '\u00b7'));
    if (first && !top) head.append(minimizeBtn());
    head.append(
      bindHoverTip(el('span', 'ss-intel-name', name, { 'data-ss-full-name': name }), name),
      copyBtn('Copy Carrier + MC/DOT', () => {
        const cur = ensureMc(mc);
        return carrierClipboardText(carrierDisplayName(mc, cur), mc, cur.hwy?.dot, cur.hwy?.mcList);
      }),
      sep(),
      el('span', 'ss-intel-mc', 'MC ' + mc),
      copyBtn('Copy MC', () => copyMcText(mc))
    );
    if (hwyPhone(st)) {
      const phone = el('a', 'ss-intel-phone', st.hwy.phone, { href: 'tel:+1' + nanp10(st.hwy.phone) });
      ['click', 'mousedown'].forEach((t) => phone.addEventListener(t, (ev) => ev.stopPropagation()));
      phone.append(phoneMatchMark(st));
      head.append(sep(), phone);
    }
    if (rate != null) {
      const amount = el('span', 'ss-intel-rate', formatUsdAmount(rate), { 'data-ss-rate': rate });
      head.append(sep(), bindRateHi(amount, msg, rate), copyBtn('Copy MC and Rate', () => copyMcRateText(mc, rate)));
    }
    if (srcOn('hwy') && (st.hwy?.dnu || isDnuStatus(st.hwy?.connStatus)) && st.hwy.dnuNote) head.append(el('span', 'ss-intel-note', dnuTip(st.hwy)));

    const pills = el('span', 'ss-intel-pills');
    if (srcOn('hwy')) {
      const hit = onTap(el('span', 'hwy-mc-hit'), () => openHighway(mc));
      paintHwyPills(hit, st, from, msg, mc);
      pills.append(hit);
    }
    if (srcOn('c411')) {
      const hit = onTap(el('span', 'hwy-c411-hit'), () => openC411(mc));
      paintC411Pills(hit, st, mc);
      pills.append(hit);
    }
    if (top) {
      // Results that do not fit: Highway ones move to a box of their own, which only shows on hover.
      pills.append(el('span', 'hwy-mc-pill ss-plus', '+'), onTap(el('span', 'ss-more-hwy'), () => openHighway(mc)));
    }
    card.append(head, pills);
    if (shareIconOn()) (top ? head : card).append(shareSnapshotBtn(mc, msg, from));
    if (kept) head.append(rowButton('\u00d7', 'Wrong carrier? Remove it', () => forgetThreadMc(sumThreadKey(openThreadRoot()), mc), ' ss-forget'));
    return card;
  }
  const rowButton = (text, tip, go, cls = '') =>
    onTap(bindHoverTip(el('button', 'ss-top-next' + cls, text, { type: 'button', 'aria-label': tip }), tip), () => {
      hideFastTip();
      go();
    });
  // What a card shows. The same signature means there is nothing to repaint.
  function cardStateSig(mc, msg, rate) {
    const { hwy, fg } = mcStore[mc] || {};
    const equip = equipOn() && findEquipMentions(unquotedMessageText(messageBodyBox(equipMessage(msg))), hwy?.vehicles);
    return JSON.stringify([mc, settingsSig(), shareIconOn(), hwy && { ...hwy, ts: 0, vehicles: hwy.vehicles?.length }, fg && { ...fg, ts: 0 }, session.c411, c411Held(fg), equip, messageFromAddr(msg), rate]);
  }
  function hydrateFgFromCache(mc) {
    const st = mcStore[mc];
    if (st && !fgGood(st.fg)) st.fg = getC411Cached(mc) || st.fg;
  }
  // Fill a bar with cards, only when something changed.
  function fillBar(bar, items, sumFrom, extra, top) {
    items.forEach((it) => hydrateFgFromCache(it.mc));
    const sig = [sumFrom, extra, top].concat(items.map((it) => [cardStateSig(it.mc, it.msg, it.rate), it.from, it.kept].join())).join('\n');
    if (bar._ssSig === sig && bar.firstChild) return false;
    if (fastTipAnchor && bar.contains(fastTipAnchor)) hideFastTip();
    if (eqHiState && items.some((it) => it.msg === eqHiState.msg)) hideEquipHi();
    bar.replaceChildren(...items.map((it, i) => buildMsgCard(it, i === 0, it.from ?? sumFrom, top)));
    bar._ssSig = sig;
    return true;
  }

  // ==== Bar size and display mode ====
  const BAR_ZOOM = { 1: 0.75, 2: 0.87, 3: 1 };
  const barSizeKey = () => (summaryMode() ? 'barSize' : 'barSizeEmail');
  const barSizeValue = () => loadSettings()[barSizeKey()];
  function setBarSize(n) {
    loadSettings()[barSizeKey()] = n;
    saveSettings(loadSettings());
    refreshPanel();
  }
  function syncModeClass() {
    const de = document.documentElement;
    const zoom = String(BAR_ZOOM[barSizeValue()]);
    if (de.style.getPropertyValue('--ss-bar-zoom') !== zoom) de.style.setProperty('--ss-bar-zoom', zoom);
    de.classList.toggle('ss-mode-sum', summaryMode() && !isPaused());
  }
  function applyUiMode() {
    syncModeClass();
    if (isPaused()) return;
    if (!summaryMode()) dropSumBar();
    schedulePaintBar();
    paintMcLookupBar();
  }
  function setDisplayMode(v) {
    dropAllBars();
    topBar.failed = false;
    loadSettings().display = v;
    saveSettings(loadSettings());
    refreshPanel();
  }

  // ==== A bar on top of one email (per-email mode, or a thread with two or more carriers) ====
  function messageHeaderHost(msg) {
    const row = msg.querySelector('tr.acZ');
    const table = row?.closest('table') || msg.querySelector('.gE table.cf.gJ, table.cf.gJ');
    if (!table) return msg.querySelector('.gE') || msg;
    const top = row || table.querySelector('tbody > tr, tr');
    let tr = table.querySelector('tr.ss-intel-tr');
    if (!tr) {
      tr = el('tr', 'ss-intel-tr');
      tr.append(el('td'));
      if (top) top.after(tr);
      else table.append(tr);
    }
    const td = tr.firstChild;
    td.colSpan = [...(top?.children || [])].reduce((n, c) => n + (c.colSpan || 1), 0) || 4;
    // Line the bar up with the message's menu button on the right.
    const winW = window.innerWidth;
    if (!td.style.getPropertyValue('--ss-time-pad') || Math.abs(winW - (Number(td.getAttribute('data-ss-w')) || 0)) > 24) {
      const menu = top?.querySelector('[aria-label*="More message" i], td.gH.acX') || table;
      const pad = Math.round(table.getBoundingClientRect().right - menu.getBoundingClientRect().right);
      td.style.setProperty('--ss-time-pad', (pad >= 0 && pad <= 80 ? pad : 0) + 'px');
      td.setAttribute('data-ss-w', winW);
    }
    return td;
  }
  function paintEmailBar(msg, mcs, rate) {
    const host = messageHeaderHost(msg);
    const bar = msg.querySelector('.ss-intel-msg') || el('div', 'ss-intel-msg');
    if (bar.parentNode !== host) host.append(bar);
    fillBar(bar, mcs.map((mc) => ({ mc, msg, rate, kept: !writtenMcs.has(mc) })), '');
    bar._ssNav = navOf(openThreadRoot());
    return bar;
  }
  function reflowIntelToPane() {
    const root = openThreadRoot();
    const w = root ? root.getBoundingClientRect().width : 0;
    if (w <= 80) return;
    root.querySelectorAll('.ss-intel-msg, tr.ss-intel-tr td, .ss-intel-host').forEach((n) => {
      n.style.maxWidth = Math.max(120, Math.round(w - 8)) + 'px';
      n.removeAttribute('data-ss-w');
    });
    // Results on two lines: the card ends after its longest line instead of leaving an empty strip.
    const lists = [...root.querySelectorAll('.ss-intel-msg .ss-intel-pills')];
    lists.forEach((n) => (n.style.width = ''));
    const ends = lists.map((n) => Math.max(n.previousElementSibling.getBoundingClientRect().width, ...[...n.querySelectorAll('.hwy-mc-pill')].map((p) => p.getBoundingClientRect().right - n.getBoundingClientRect().left)));
    lists.forEach((n, i) => ends[i] > 0 && (n.style.width = Math.ceil(ends[i]) + 'px'));
    placeSumSoon(true);
  }

  // ==== Painting: one summary bar for the thread, or a bar per email ====
  let barQueue = [];
  // Carriers whose MC is in the emails being read now. The others are remembered ones.
  let writtenMcs = new Set();
  function drainBarQueue() {
    if (isPaused() || document.hidden) return (barQueue = []);
    if (!scrollBusy()) barQueue.splice(0, 4).forEach((job) => job.msg.isConnected && paintEmailBar(job.msg, job.mcs, job.rate));
    if (barQueue.length) later('bars', 32, drainBarQueue);
    else reflowIntelToPane();
  }
  function paintBar() {
    dropYesterday();
    bumpCutEpoch();
    syncModeClass();
    if (isPaused()) return;
    const sumMode = summaryMode();
    const root = openThreadRoot();
    if (!root || (sumMode && navBlocks(root))) {
      leaveThread();
      return paintMcLookupBar();
    }
    const key = sumThreadKey(root);
    const top = topMode() && !isFullMessageView() && !topBar.failed;
    // Not read yet: show the carrier we know from before.
    if (top && scannedKey !== key) {
      schedule();
      return paintTopBar(root, savedItems(key, root, []));
    }
    const msgs = uniq(threadScanMessages(root).concat(wrapsIn(root).map(messageRoot).filter(Boolean)));
    learnMcsFromThread(root);
    root.querySelectorAll('.iA.g6 .hwy-mc-wrap').forEach((w) => snippetIsCutOff(w.closest('.iA.g6'), w.getAttribute('data-hwy-mc')) && unwrapToText(w));
    const rateMap = senderRateMap(root);
    const subject = ownMcs(threadSubjectIn(root));
    const rows = msgs.map((msg, i) => {
      const mcs = barMcsForMessage(msg);
      return { msg, mcs: uniqMcs(mcs.length || i < msgs.length - 1 ? mcs : subject) };
    });
    let items = [];
    writtenMcs = new Set(msgs.flatMap((m) => ownMcs(m).concat(quotedMcs(m))).concat(subject));
    if (sumMode) {
      rows.forEach((r) => (r.mcs = r.mcs.filter((mc) => !threadCutSnippetMc(mc))));
      items = carriersInOrder(rows, rateMap);
      if (!items.length && !savedMcs(key).length) items = mcsFromRootText(root).map((mc) => ({ mc: (writtenMcs.add(mc), mc), msg: msgs[msgs.length - 1] || root, rate: null }));
    }
    // Two or more carriers in one thread: a bar on each email instead of one summary bar.
    const perEmail = !sumMode || (!top && items.length > 1 && !isFullMessageView() && rows.some((r) => r.mcs.length));
    if (perEmail && rows.length && !rows.some((r) => r.mcs.length)) rows[0].mcs = savedMcs(key);
    // Newest carrier first in the toolbar, remembered ones last, in the order they had.
    const was = savedMcs(key);
    const rank = (mc) => (writtenMcs.has(mc) ? -1 : was.indexOf(mc));
    if (top) items.sort((a, b) => (a.msg === b.msg ? rank(a.mc) - rank(b.mc) : a.msg.compareDocumentPosition(b.msg) & 4 ? 1 : -1));
    items = items.concat(savedItems(key, root, items));
    if (!idleQueue.length) saveThreadMcs(key, uniq(items.map((it) => it.mc).concat(rows.flatMap((r) => r.mcs))));
    items.forEach((it) => (it.kept = !writtenMcs.has(it.mc)));
    const keep = new Set();
    if (perEmail) {
      dropSumBar();
      barQueue = [];
      rows.filter((r) => r.mcs.length).forEach((r) => {
        const old = r.msg.querySelector('.ss-intel-msg');
        const rate = rateForBarMessage(r.msg, rateMap);
        // Emails that are off screen keep their bar, or get one after the visible ones.
        if (!sumMode || msgInViewport(r.msg)) keep.add(paintEmailBar(r.msg, r.mcs, rate));
        else if (old) keep.add(old);
        else barQueue.push({ ...r, rate });
      });
      if (barQueue.length) later('bars', 32, drainBarQueue);
    } else if (top) paintTopBar(root, items);
    else paintSummaryBar(root, items, latestOutsideSender(root));
    allBars().forEach((b) => keep.has(b) || b.remove());
    dropEmptyHosts();
    wrapRatesInOpenThread(root);
    reflowIntelToPane();
  }
  function dropEmptyHosts() {
    document.querySelectorAll('tr.ss-intel-tr, .ss-intel-host').forEach((h) => h.querySelector('.ss-intel-msg') || h.remove());
  }
  // Every carrier once. The card uses the newest email that mentions it; the order follows the oldest.
  function carriersInOrder(rows, rateMap) {
    const seen = new Map();
    const isBefore = (a, b) => !!(a.compareDocumentPosition(b) & 4);
    rows.forEach(({ msg, mcs }) =>
      mcs.forEach((mc, at) => {
        const it = seen.get(mc);
        if (!it) seen.set(mc, { mc, msg, rate: rateForBarMessage(msg, rateMap), first: msg, at });
        else if (isBefore(msg, it.first)) Object.assign(it, { first: msg, at });
      })
    );
    return [...seen.values()].sort((a, b) => (a.first === b.first ? a.at - b.at : isBefore(a.first, b.first) ? -1 : 1));
  }
  // Last resort: read all visible text in the thread, newest first.
  function mcsFromRootText(root) {
    const bodies = isFullMessageView() ? [document.body] : [...root.querySelectorAll('div.a3s, div.ii.gt, .iA.g6, blockquote, .gmail_quote')].reverse();
    const frames = [...document.querySelectorAll('iframe')].map((f) => quiet(() => f.contentDocument?.body));
    const text = (n) => (n && !skipScanNode(n) ? String(n.innerText || '').slice(0, 8000) : '');
    let left = 60000;
    const own = bodies.map((b) => (left > 0 ? text(b) : '')).filter((t) => (left -= t.length, t));
    return mcsInText((own.length ? own : [text(root)]).concat(frames.map(text)).join('\n'));
  }

  // ==== An MC number box with its button ====
  const textInput = (cls, attrs) => el('input', cls, null, { type: 'text', ...attrs });
  // Gmail has keyboard shortcuts: typing and clicking in our boxes must not reach it.
  const keepInside = (n, ...types) => {
    types.forEach((t) => n.addEventListener(t, (ev) => ev.stopPropagation()));
    return n;
  };
  function mcBox(cls, label, button, go, value) {
    const inp = keepInside(textInput('', { placeholder: 'Input MC number', 'aria-label': label, inputmode: 'numeric', maxlength: '12', value: value || '' }), 'mousedown', 'click', 'keydown', 'keyup', 'keypress');
    const send = () => go(inp.value.trim(), inp);
    inp.addEventListener('keydown', (ev) => ev.key === 'Enter' && send());
    const row = el('div', cls);
    row.append(inp, onTap(el('button', '', button, { type: 'button' }), send));
    return row;
  }

  // ==== The summary bar ====
  const sumOpen = {};
  const sumThreadKey = (root) => gmailThreadId(root) || location.hash + (threadSubjectEl()?.textContent || '');
  let threadSeen = { key: '', at: 0 };
  function navOf(root) {
    const key = root ? sumThreadKey(root) : '';
    if (key !== threadSeen.key) threadSeen = { key, at: Date.now() };
    return { key, hash: location.hash };
  }
  function paintSummaryBar(root, items, sumFrom) {
    let bar = document.getElementById('ss-intel-bar');
    if (bar && !ownCopy(bar)) return;
    if (bar?.classList.contains('ss-top')) bar = dropSumBar();
    if (!items.length) return dropNode(bar);
    bar = bar || el('div', 'ss-intel-msg ss-sum-bar', null, { id: 'ss-intel-bar', 'data-ss-copy': COPY_ID });
    if (bar.parentNode !== document.body) document.body.append(bar);
    const key = sumThreadKey(root);
    const open = !!sumOpen[key];
    const extra = items.length - 1;
    const list = bar.querySelector('.ss-sum-list') || el('div', 'ss-sum-list');
    const changed = fillBar(list, open ? items : items.slice(0, 1), sumFrom, open + '|' + extra);
    if (changed || !list.parentNode) {
      bar.replaceChildren(list);
      if (extra) {
        const more = el('button', 'ss-sum-more', open ? 'Show less \u25b4' : '+' + extra + ' more \u25be', { type: 'button' });
        list.before(
          onTap(more, () => {
            sumOpen[key] = !open;
            schedulePaintBar();
          })
        );
      }
      bar._ssNav = navOf(root);
    }
    placeSumBar(bar, root, changed);
  }
  // ---- The bar in Gmail's toolbar: the free space left of "1-50 of 6,636". Always the same size and spot.
  // It shows gray shapes until the emails are read and the results are in, then everything at once.
  const topBar = { key: '', since: 0, ready: '', pick: 0, holdUntil: 0, tries: 0, failed: false, gap: null };
  const TOP_WAIT_MS = 8000;
  const TOP_NONE_MS = 2500;
  const TOP_MIN = 260;
  const isTopBar = (bar) => !!bar?.classList.contains('ss-top');
  // Left edge, width and middle of the free space, or null.
  function toolbarGap() {
    const seen = (sel) => [...document.querySelectorAll(sel)].find((n) => n.getClientRects().length);
    const pager = seen('div.Cr.aqJ') || seen('.G-atb .adF > .iG') || seen('.G-atb .adF');
    if (!pager) return null;
    const p = pager.getBoundingClientRect();
    const mid = (p.top + p.bottom) / 2;
    let left = 0;
    document.querySelectorAll('.G-atb [role=button]').forEach((b) => {
      if (pager.contains(b)) return;
      const r = b.getBoundingClientRect();
      if (r.width && r.height && Math.abs((r.top + r.bottom) / 2 - mid) < 20 && r.right <= p.left) left = Math.max(left, r.right);
    });
    left = Math.ceil(left || pager.closest('.G-atb')?.getBoundingClientRect().left || 0) + 8;
    const width = Math.floor(p.left - 2 - left);
    return width >= TOP_MIN && p.height ? { left, width, top: Math.round(mid - 24) } : null;
  }
  // Still waiting for a site to answer.
  function stillLoading(mc) {
    const st = ensureMc(mc);
    const hwy = srcOn('hwy') && (!st.hwy || (!!hwyExtrasInflight[mc] && !st.hwy.login));
    return hwy || (srcOn('c411') && !st.fg && session.c411 !== false && !c411Held(st.fg));
  }
  function topBarEl() {
    let bar = document.getElementById('ss-intel-bar');
    if (bar && !ownCopy(bar)) return null;
    if (bar && !isTopBar(bar)) bar = dropSumBar();
    if (!bar) {
      bar = el('div', 'ss-intel-msg ss-top', null, { id: 'ss-intel-bar', 'data-ss-copy': COPY_ID });
      let shut = 0;
      bar.addEventListener('mouseenter', () => {
        clearTimeout(shut);
        openTop(bar);
      });
      bar.addEventListener('mouseleave', () => {
        clearTimeout(shut);
        shut = setTimeout(() => closeTop(bar), 120);
      });
      document.body.append(bar);
    }
    return bar;
  }
  function paintTopBar(root, list) {
    const key = sumThreadKey(root);
    if (topBar.key !== key) Object.assign(topBar, { key, since: Date.now(), ready: '', pick: 0 });
    const age = Date.now() - topBar.since;
    const bar = topBarEl();
    if (!bar) return;
    bar._ssNav = navOf(root);
    const it = list[topBar.pick % (list.length || 1)];
    // One carrier we know from before does not have to wait until the emails are read.
    const reading = (scannedKey !== key || idleQueue.length) && !(list.length === 1 && savedMcs(key).includes(it.mc));
    const wait = (ms) => later('top', Math.max(60, Math.min(600, ms - age)), schedulePaintBar);
    if (!it) {
      if (age < TOP_NONE_MS || (reading && age < TOP_WAIT_MS)) {
        showTopLoading(bar);
        wait(TOP_NONE_MS);
      } else showTopEmpty(bar);
    } else if (topBar.ready !== key && age < TOP_WAIT_MS && (reading || stillLoading(it.mc))) {
      showTopLoading(bar);
      wait(TOP_WAIT_MS);
    } else {
      topBar.ready = key;
      const box = bar.querySelector('.ss-top-list') || el('div', 'ss-top-list');
      const from = list.length > 1 ? '' : latestOutsideSender(root);
      if (fillBar(box, [it], from, topBar.pick + '|' + list.length, true) || !box.parentNode) {
        const at = topBar.pick % list.length;
        const next = () => {
          topBar.pick = (at + 1) % list.length;
          schedulePaintBar();
        };
        const row = box.querySelector('.ss-intel-row');
        if (list.length > 1) row.insertBefore(rowButton(at + 1 + '/' + list.length + ' \u203a', list.length + ' carriers in this chain. Click for the next one.', next), row.querySelector('.ss-forget'));
        bar.replaceChildren(box);
        bar._ssFold = '';
        bar.classList.remove('ss-open');
      }
    }
    placeTopBar(bar, root);
    if (isHovered(bar)) openTop(bar);
  }
  function showTopLoading(bar) {
    if (bar.querySelector('.ss-top-wait')) return;
    if (fastTipAnchor && bar.contains(fastTipAnchor)) hideFastTip();
    const box = el('div', 'ss-top-card ss-top-wait', null, { 'aria-label': 'Loading' });
    const line = (cls, sizes) => {
      const r = el('div', cls);
      r.append(...sizes.map((w) => el('i', '', null, { style: 'flex:' + w })));
      return r;
    };
    box.append(line('ss-top-l1', ['0 1 150px', '0 1 70px', '0 1 100px', '0 0 24px']), line('ss-top-l2', ['1', '2', '2', '2', '3', '3', '2']));
    bar.classList.remove('ss-open');
    bar.replaceChildren(box);
  }
  function showTopEmpty(bar) {
    if (bar.querySelector('.ss-top-none')) return;
    const box = mcBox('ss-top-card ss-top-none', 'Input MC number', 'Search', (text, inp) => {
      const mc = normMc(text);
      if (mc.length < 4) {
        box.firstChild.textContent = 'Enter an MC number';
        return inp.focus();
      }
      Object.assign(topBar, { pick: 0, ready: '', since: Date.now() });
      saveThreadMcs(topBar.key, [mc]);
      schedulePaintBar();
    });
    box.prepend(el('span', '', 'No carrier found'));
    bar.classList.remove('ss-open');
    bar.replaceChildren(box);
  }
  function placeTopBar(bar, root) {
    if (!ownCopy(bar)) return;
    if (sumGeo.root !== root) {
      if (sumGeo.box) sumGeo.box.style.borderTop = '';
      Object.assign(sumGeo, { root, pane: null, box: null, dy: null });
      sumSizes.disconnect();
      sumSizes.observe(root);
      const pager = document.querySelector('div.Cr.aqJ, .G-atb .adF');
      if (pager?.parentElement) sumSizes.observe(pager.parentElement);
    }
    const gap = toolbarGap();
    if (!gap) {
      // Gmail can swap its toolbar while it opens an email: stay where we are for a moment, then use the subject line.
      if (topBar.tries++ < (topBar.gap ? 12 : 20)) return later('topgap', 250, () => bar.isConnected && placeTopBar(bar, root));
      topBar.failed = true;
      dropSumBar();
      return schedulePaintBar();
    }
    topBar.tries = 0;
    topBar.gap = gap;
    if (bar.classList.contains('ss-open')) return;
    bar.style.left = gap.left + 'px';
    bar.style.top = gap.top + 'px';
    bar.style.setProperty('--ss-w', gap.width + 'px');
    bar.style.visibility = 'visible';
    foldTop(bar, gap.width);
  }
  // Fit the results in the space: Highway always goes first and FreightGuard always shows. What does not fit goes
  // away from the end (Carrier411 first, then Highway) and comes back on hover.
  function foldTop(bar, room) {
    const card = bar.querySelector('.ss-intel-card');
    const sig = room + '|' + bar.querySelector('.ss-top-list')?._ssSig;
    if (!card || bar._ssFold === sig) return;
    bar._ssFold = sig;
    const pills = card.querySelector('.ss-intel-pills');
    const [hwyBox, c4Box, more, plus] = ['.hwy-mc-hit', '.hwy-c411-hit', '.ss-more-hwy', '.ss-plus'].map((q) => pills.querySelector(q));
    if (hwyBox) hwyBox.append(...more.querySelectorAll('.hwy-mc-pill'));
    more.replaceChildren();
    const keep = '.hwy-mc-pill:not(.ss-verdict, .ss-fgbad, .ss-state)';
    const hwy = hwyBox ? [...hwyBox.querySelectorAll(keep)] : [];
    const c4 = c4Box ? [...c4Box.querySelectorAll(keep)] : [];
    c4.forEach((p) => p.classList.remove('ss-hid'));
    card.classList.remove('ss-tight', 'ss-fold', 'ss-nophone');
    plus.className = 'hwy-mc-pill ss-plus';
    const over = () => pills.offsetWidth > room - 12;
    let bad = false;
    if (over()) card.classList.add('ss-tight');
    if (over()) {
      card.classList.add('ss-fold');
      const isBad = (p) => /hwy-mc-(fail|noconn|dnu)\b/.test(p.className);
      while (over() && (c4.length || hwy.length)) {
        const p = c4.pop() || hwy.pop();
        bad = bad || isBad(p);
        if (p.closest('.hwy-c411-hit')) p.classList.add('ss-hid');
        else more.prepend(p);
      }
      if (more.childNodes.length) more.prepend(logoImg(HWY_LOGO, 'Highway'));
      plus.classList.add(bad ? 'hwy-mc-fail' : 'hwy-mc-pass');
      plus.setAttribute('aria-label', 'More results');
    }
    // First line: a long name is cut, and the phone goes when there is almost no name left.
    const name = card.querySelector('.ss-intel-name');
    if (name.offsetWidth < Math.min(110, name.scrollWidth)) card.classList.add('ss-nophone');
    bar.style.setProperty('--ss-lw', bar.offsetWidth + 'px');
  }
  // On hover the bar only grows to the right. Nothing that was already visible moves.
  function openTop(bar) {
    const card = bar.querySelector('.ss-intel-card');
    if (!card || bar.classList.contains('ss-open') || !card.matches('.ss-fold, .ss-nophone')) return;
    const pills = card.querySelector('.ss-intel-pills');
    const name = card.querySelector('.ss-intel-name');
    const c4 = pills.querySelector('.hwy-c411-hit');
    Object.assign(name.style, { flex: 'none', width: name.getBoundingClientRect().width + 'px' });
    const left = bar.getBoundingClientRect().left;
    const room = document.documentElement.clientWidth - left - 12;
    bar.classList.add('ss-open');
    card.style.setProperty('--ss-room', room + 'px');
    if (c4) c4.style.maxWidth = Math.max(120, Math.floor(room - 12 - (c4.getBoundingClientRect().left - pills.getBoundingClientRect().left))) + 'px';
  }
  function closeTop(bar) {
    if (!bar.classList.contains('ss-open')) return;
    bar.classList.remove('ss-open');
    bar.querySelectorAll('.ss-intel-card, .ss-intel-name, .hwy-c411-hit').forEach((n) => n.removeAttribute('style'));
    bar._ssFold = '';
    if (sumGeo.root) placeTopBar(bar, sumGeo.root);
  }
  // Going to another email: the bar stays in place with gray shapes. Leaving for the list: it goes away.
  function holdTopBar(toThread) {
    const bar = document.getElementById('ss-intel-bar');
    if (!isTopBar(bar) || !toThread) return false;
    topBar.holdUntil = Date.now() + 1600;
    topBar.key = '';
    showTopLoading(bar);
    return true;
  }
  const topHeld = () => isTopBar(document.getElementById('ss-intel-bar')) && Date.now() < topBar.holdUntil;
  function leaveThread() {
    if (!topHeld()) return dropAllBars();
    dropEmailBars();
    showTopLoading(document.getElementById('ss-intel-bar'));
    later('hold', 120, schedulePaintBar);
  }
  // Gmail shows other toolbar buttons after a click (a ticked email, a new selection).
  function toolbarMayChange() {
    const bar = document.getElementById('ss-intel-bar');
    if (isTopBar(bar)) [150, 600].forEach((ms) => later('topclick' + ms, ms, () => placeSumSoon(true)));
  }

  // ---- Where the subject bar goes: right side of the reading pane, in the strip between Gmail's toolbar and the subject.
  // The browser tells us about size changes; there is no polling.
  const sumGeo = { root: null, pane: null, box: null, dy: null, right: 0, tries: 0 };
  const sumSizes = new ResizeObserver(() => placeSumSoon(true));
  // The pane is the box that may scroll, also while its email is too short to need it.
  function findScrollPane(from) {
    for (let n = from; n && n !== document.body; n = n.parentElement) {
      if (/(auto|scroll|overlay)/.test(getComputedStyle(n).overflowY) && n.clientHeight > 0) return n;
    }
    return null;
  }
  // Left and right edge of the reading column.
  function columnBounds(subj, root, pane) {
    const win = document.documentElement.clientWidth;
    const s = subj.getBoundingClientRect();
    const r = root.getBoundingClientRect();
    let col = null;
    if (pane) {
      const p = pane.getBoundingClientRect();
      if (pane.clientWidth > 120) col = { left: p.left, right: Math.min(p.left + pane.clientWidth, win) };
    }
    if (!col) {
      // The widest box around the subject that is not the whole window (that would include the left menu).
      const boxes = [];
      for (let n = subj; n && n !== document.body; n = n.parentElement) {
        const b = n.getBoundingClientRect();
        if (b.width > 240 && b.left <= s.left + 2 && b.right >= s.right - 2 && b.right <= win + 1) boxes.push(b);
      }
      boxes.sort((a, b) => (b.left >= 60) - (a.left >= 60) || b.width - a.width);
      col = { left: (boxes[0] || s).left, right: Math.min((boxes[0] || s).right, win) };
    }
    if (r.width > 300 && r.right < col.right && r.right > col.left + 300) col.right = r.right;
    return col;
  }
  // Bottom of the "1 of 50" or "1\u201350 of many" text in Gmail's toolbar, or null while it is not there.
  function pagerBottom(limit) {
    const rects = [];
    document.querySelectorAll('.Dj').forEach((d) => {
      if (!/\d\s+of\s+\S/.test(d.textContent)) return;
      const range = document.createRange();
      range.selectNodeContents(d);
      rects.push(...range.getClientRects());
    });
    const pager = rects.filter((r) => r.height > 0 && r.bottom <= limit).map((r) => r.bottom);
    return pager.length ? Math.max(...pager) - 1 : null;
  }
  // Without that text: the lowest thing right above the pane.
  function toolbarBottom(x0, x1, paneTop) {
    for (let y = Math.min(paneTop - 1, window.innerHeight - 2); y >= Math.max(paneTop - 70, 1); y -= 8) {
      for (let x = x0; x <= x1; x += 36) {
        const n = document.elementFromPoint(x, y);
        const hit = n?.closest('a, button, input, select, textarea, img, svg, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [data-tooltip]') || (n && [...n.childNodes].some((k) => k.nodeType === 3 && k.nodeValue.trim()) && n);
        if (hit && hit.getBoundingClientRect().height <= 90) return Math.min(y + 8, paneTop - 1);
      }
    }
    return Math.max(paneTop - 70, 1);
  }
  // One line when it fits, else the carrier on the first line and all results on the second.
  // Only when those do not fit either do Highway and Carrier411 get a line each.
  const SUM_STYLES = ['ss-tight', 'ss-sum-wrap', 'ss-sum-stack', 'ss-thin'];
  const SUM_FITS = [[], ['ss-tight'], ['ss-sum-wrap'], ['ss-sum-wrap', 'ss-tight'], ['ss-sum-wrap', 'ss-tight', 'ss-sum-stack']];
  function fitSumBar(bar, avail) {
    const more = bar.querySelector('.ss-sum-more');
    const cards = [...bar.querySelectorAll('.ss-intel-card')];
    bar.style.setProperty('--ss-bw', 'none');
    const room = Math.max(160, avail - (more ? more.offsetWidth + 6 : 0));
    SUM_FITS.some((styles) => {
      bar.classList.remove(...SUM_STYLES);
      bar.classList.add(...styles);
      return cards.every((c) => c.scrollWidth <= room);
    });
    bar.style.setProperty('--ss-bw', room + 'px');
  }
  function placeSumBar(bar, root, full) {
    if (threadGone(root)) return leaveThread();
    if (isTopBar(bar)) return placeTopBar(bar, root);
    const g = sumGeo;
    const subj = threadSubjectIn(root) || root;
    if (g.root !== root || (g.pane && !g.pane.isConnected)) {
      if (g.box) g.box.style.borderTop = '';
      Object.assign(g, { root, pane: findScrollPane(subj), dy: null, tries: 0 });
      // What scrolls inside the reading pane: a bar of several lines moves it down.
      for (g.box = subj; g.box !== root && g.box.parentElement !== g.pane; ) g.box = g.box.parentElement;
      sumSizes.disconnect();
      sumSizes.observe(root);
      if (g.pane) sumSizes.observe(g.pane);
    }
    // Without an inner scroll pane the page itself scrolls.
    const scrolled = g.pane ? g.pane.scrollTop : window.scrollY;
    const paneTop = g.pane ? g.pane.getBoundingClientRect().top : root.getBoundingClientRect().top + window.scrollY;
    const col = columnBounds(subj, root, g.pane);
    const width = col.right - col.left;
    if (full || g.dy == null) {
      const pushed = parseFloat(g.box.style.borderTopWidth) || 0;
      const contentTop = subj.getBoundingClientRect().top + scrolled - pushed;
      bar.style.visibility = 'hidden';
      fitSumBar(bar, Math.max(120, Math.round(width - 16)));
      const x1 = Math.round(col.right - 8);
      const x0 = Math.round(Math.max(col.left + 8, x1 - bar.offsetWidth));
      const pager = pagerBottom(Math.max(contentTop, paneTop));
      const free = pager == null ? toolbarBottom(x0, x1, Math.round(paneTop)) : pager;
      // Gmail can load its toolbar after the thread: look again for a few seconds.
      if (pager == null && g.tries++ < 15) later('pager', 400, () => placeSumSoon(true));
      const h = bar.querySelector('.ss-intel-card').getBoundingClientRect().height || 22;
      const room = Math.max(0, Math.min(14, Math.round(contentTop - paneTop - 3)));
      const wrapped = bar.classList.contains('ss-sum-wrap');
      bar.classList.toggle('ss-thin', !wrapped && free + 2 + h > paneTop + room - 1);
      // A bar of several lines moves the email down, so it does not cover the subject.
      const push = wrapped ? Math.max(0, Math.round(free + 2 + h + 6 - contentTop)) : 0;
      if (push !== pushed) g.box.style.borderTop = push ? push + 'px solid transparent' : '';
      g.dy = free + 2 - paneTop;
      g.right = Math.max(0, Math.round(document.documentElement.clientWidth - col.right + 8));
    }
    const top = Math.round(paneTop + g.dy);
    if (width <= 120 || top <= 0) return dropAllBars();
    bar.style.top = top + 'px';
    bar.style.right = g.right + 'px';
    bar.style.visibility = 'visible';
  }
  let placeFull = false;
  function placeSumSoon(full) {
    placeFull = placeFull || full === true;
    later('place', 16, () => {
      const bar = document.getElementById('ss-intel-bar');
      if (bar && !document.hidden) placeSumBar(bar, sumGeo.root, placeFull);
      placeFull = false;
    });
  }

  // ---- The bar sits on top of Gmail, so it is removed the moment you leave a thread. It stays away for that
  // thread for 1.5 s, because Gmail keeps the old thread on the page for a while.
  let navHold = null;
  function clearSumBarForNav(fromClick) {
    const bar = document.getElementById('ss-intel-bar') || allBars()[0];
    const nav = bar?._ssNav;
    if (isPaused() || !nav || (fromClick !== true && location.hash === nav.hash)) return;
    // Gmail sometimes changes the address only after it showed the new thread: that bar is right.
    const root = openThreadRoot();
    if (fromClick !== true && root && location.hash.includes('/') && nav.key === sumThreadKey(root) && Date.now() - threadSeen.at < 800) {
      nav.hash = location.hash;
      return;
    }
    navHold = { key: nav.key, until: Date.now() + 1500 };
    if (holdTopBar(fromClick === true || /\/\w{12,}$/.test(location.hash))) dropEmailBars();
    else dropAllBars();
  }
  function navBlocks(root) {
    if (!navHold || sumThreadKey(root) !== navHold.key || Date.now() > navHold.until) navHold = null;
    else setTimeout(schedulePaintBar, navHold.until - Date.now() + 50);
    return !!navHold;
  }
  function onRowClick(ev) {
    const row = ev.target.closest?.('tr.zA');
    if (!row || ev.target.closest('[role="checkbox"], .oZ, .T-KT')) return;
    const bar = document.getElementById('ss-intel-bar') || allBars()[0];
    const key = [row, ...row.querySelectorAll('[data-legacy-thread-id], [data-thread-perm-id]')].map(attrThreadId).find(Boolean);
    if (key && key === bar?._ssNav?.key) navHold = null;
    else if (bar) clearSumBarForNav(true);
  }
  function bindNavigation() {
    ['hashchange', 'popstate'].forEach((t) => window.addEventListener(t, clearSumBarForNav, true));
    // Gmail also changes the address without either event.
    ['pushState', 'replaceState'].forEach((fn) => {
      const orig = history[fn];
      history[fn] = function (...args) {
        const before = location.href;
        const r = orig.apply(this, args);
        if (location.href !== before) clearSumBarForNav();
        return r;
      };
    });
    document.addEventListener('click', onRowClick, true);
  }

  // ==== MC lookup in the settings panel ====
  let lookupMcNum = '';
  const lookupPart = (sel) => document.getElementById('ss-hwy-c411-panel')?.querySelector(sel) || null;
  function setLookupError(text) {
    const err = lookupPart('.ss-lu-err');
    if (err) err.textContent = text;
  }
  function closeMcLookup() {
    lookupMcNum = '';
    dropNode(lookupPart('.ss-lu-result'));
    setLookupError('');
  }
  function submitMcLookup(raw) {
    const mc = normMc(raw);
    setLookupError(mc.length < 4 ? 'Enter an MC number.' : '');
    if (mc.length < 4) return;
    lookupMcNum = mc;
    ensureMc(mc);
    paintMcLookupBar();
  }
  function paintMcLookupBar() {
    const row = lookupMcNum && lookupPart('.ss-lu-row');
    if (!row) return;
    let host = lookupPart('.ss-lu-result');
    if (!host) {
      host = el('div', 'ss-lu-result');
      host.append(el('div', 'ss-intel-msg'), onTap(el('button', 'ss-lu-clear', 'Clear', { type: 'button' }), closeMcLookup));
      row.after(host);
    }
    const root = openThreadRoot();
    const msg = root && messageRoot(wrapsIn(root).filter((w) => w.getAttribute('data-hwy-mc') === lookupMcNum).pop());
    const rate = msg ? rateForBarMessage(msg, senderRateMap(root)) : null;
    fillBar(host.firstChild, [{ mc: lookupMcNum, msg: msg || document.body, rate }], '', '', true);
    const { hwy, fg } = mcStore[lookupMcNum] || {};
    setLookupError(hwy?.login || (fg?.login && !hwy) ? 'Sign in to finish this lookup.' : '');
  }

  // ==== "Copy image": a real bar with every result in one row, read part by part and drawn as a PNG ====
  const loadImage = (src) =>
    new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => done(null);
      img.src = src;
    });
  // Where everything in the card is: boxes, texts and icons, from the card's corner.
  function cardParts(card, ctx) {
    const from = card.getBoundingClientRect();
    const parts = [];
    const add = (r, more) => parts.push({ x: r.left - from.left, y: r.top - from.top, w: r.width, h: r.height, ...more });
    const read = (n) => {
      const s = getComputedStyle(n);
      const r = n.getBoundingClientRect();
      if (n.matches('img')) return add(r, { src: n.src });
      if (n.matches('svg')) {
        const copy = n.cloneNode(true);
        Object.entries({ width: r.width, height: r.height, style: 'color:' + s.color }).forEach(([k, v]) => copy.setAttribute(k, v));
        return add(r, { src: 'data:image/svg+xml,' + enc(new XMLSerializer().serializeToString(copy)) });
      }
      if (n !== card) add(r, { fill: s.backgroundColor, radius: parseFloat(s.borderRadius) || 0, ring: s.boxShadow.match(/^(rgb.*?\)) 0px 0px 0px 1px$/)?.[1] });
      n.childNodes.forEach((k) => {
        if (k.nodeType !== 3) return read(k);
        const range = document.createRange();
        range.selectNodeContents(k);
        ctx.font = [s.fontWeight, s.fontSize, s.fontFamily].join(' ');
        add(range.getBoundingClientRect(), { text: k.nodeValue, font: ctx.font, color: s.color, up: ctx.measureText('M').fontBoundingBoxAscent });
      });
    };
    read(card);
    return { parts, w: from.width, h: from.height };
  }
  async function renderSnapshot(mc, msg, from) {
    const ctx = el('canvas').getContext('2d');
    const card = buildMsgCard({ msg, mc }, false, from, true);
    card.querySelectorAll('.ss-copy-btn, .ss-share-btn, .ss-plus, .ss-more-hwy').forEach(dropNode);
    card.querySelectorAll('.hwy-c411-hit .ss-state').forEach((p) => /^(Retry|Open|Sign)/.test(p.textContent) && (p.textContent = 'C411 N/A'));
    const shot = el('div', 'ss-shot');
    shot.append(card);
    inPage(shot);
    const { parts, w, h } = cardParts(card, ctx);
    shot.remove();
    await Promise.all(parts.map(async (p) => p.src && (p.img = await loadImage(p.src))));
    const EDGE = 12;
    ctx.canvas.width = Math.ceil(w + EDGE * 2) * 2;
    ctx.canvas.height = Math.ceil(h + EDGE * 2) * 2;
    ctx.scale(2, 2);
    ctx.translate(EDGE, EDGE);
    ctx.imageSmoothingQuality = 'high';
    const box = (x, y, bw, bh, r, fill, ring) => {
      ctx.beginPath();
      ctx.roundRect(x, y, bw, bh, r);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      if (!ring) return;
      ctx.beginPath();
      ctx.roundRect(x - 0.5, y - 0.5, bw + 1, bh + 1, r + 0.5);
      ctx.strokeStyle = ring;
      ctx.stroke();
    };
    Object.assign(ctx, { shadowColor: 'rgba(0,0,0,.16)', shadowBlur: 12, shadowOffsetY: 4 });
    box(0, 0, w, h, 9, '#fff', '#d9dcdf');
    parts.forEach((p) => {
      if (p.img) ctx.drawImage(p.img, p.x, p.y, p.w, p.h);
      else if (p.fill) box(p.x, p.y, p.w, p.h, p.radius, p.fill, p.ring);
      else if (p.text) {
        Object.assign(ctx, { font: p.font, fillStyle: p.color });
        ctx.fillText(p.text, p.x, p.y + p.up);
      }
    });
    return new Promise((done) => ctx.canvas.toBlob(done, 'image/png'));
  }
  function showShareToast(anchor, text) {
    document.querySelectorAll('.ss-share-toast').forEach(dropNode);
    const tip = el('div', 'ss-share-toast', text);
    inPage(tip);
    const r = anchor.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.round(r.left)) + 'px';
    tip.style.top = Math.max(8, Math.round(r.bottom + 6)) + 'px';
    setTimeout(() => tip.remove(), 1600);
  }
  function shareSnapshotBtn(mc, msg, from) {
    const b = bindHoverTip(el('button', 'ss-share-btn', null, { type: 'button', 'aria-label': 'Copy image' }), 'Copy as picture. Shift-click to save.');
    b.append(svg(24, { ...LINE_ICON, 'aria-hidden': 'true' }, [['rect', { x: '3', y: '4', width: '18', height: '16', rx: '2.5' }], ['path', { d: 'M4 17l5-5 4 4 2.5-2.5 5 4.5' }]]));
    return onTap(b, async (ev) => {
      const png = await renderSnapshot(mc, msg, from);
      const copied = !ev.altKey && !ev.shiftKey && (await quiet(() => navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(() => true, () => false)));
      if (!copied) {
        const a = el('a', '', null, { href: URL.createObjectURL(png), download: 'MC-' + mc + '-snapshot.png' });
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      showShareToast(b, copied ? 'Copied image!' : 'Saved image');
    });
  }

  // ==== Settings panel ====
  let panelEl = null;
  let shadeEl = null;
  let lastToggle = 0;
  function saveOrgMcFromPanel() {
    const inp = panelEl.querySelector('.ss-org-mc');
    const typed = parseMcList(inp.value);
    const before = loadIgnoreList().join();
    if (typed.length) {
      saveOrgTyped(typed);
      setOrgMcNeeded(false);
      typed.forEach(dropOrgMcWraps);
      if (before !== typed.join()) rescanAfterIgnoreChange();
    } else if (!inp.value.trim()) setOrgMcNeeded(true);
    syncNotice();
  }
  function closePanel() {
    if (!panelEl) return;
    saveOrgMcFromPanel();
    [panelEl, shadeEl].forEach((n) => {
      n.classList.remove('ss-open');
      setTimeout(() => n.remove(), 180);
    });
    panelEl = shadeEl = null;
  }
  function togglePanel() {
    if (Date.now() - lastToggle < 350) return;
    lastToggle = Date.now();
    if (panelEl) closePanel();
    else openPanel();
  }
  function setRunPaused(paused) {
    const s = loadSettings();
    s.paused = paused;
    saveObj(SETTINGS_KEY, s);
    applyPausedState();
    refreshPanel();
  }
  function refreshPanel() {
    if (panelEl) renderPanel(panelEl.querySelector('.ss-set-search').value);
  }
  // Two or three choices side by side.
  function segSwitch(opts, cur, pick) {
    const g = el('span', 'cs-seg', null, { role: 'radiogroup' });
    g.append(...opts.map(([value, label]) => onTap(el('span', value === cur ? 'cs-opt cs-on' : 'cs-opt', label, { role: 'radio', 'aria-checked': String(value === cur) }), () => value === cur || pick(value))));
    return g;
  }
  // An on / off switch. paintSwitch shows its state.
  function switchBtn(label, flip) {
    const sw = el('span', 'ss-sw', null, { role: 'switch', 'aria-label': label });
    sw.append(el('span', 'ss-sw-knob'));
    return onTap(sw, flip);
  }
  const paintSwitch = (sw, on) => sw.setAttribute('aria-checked', String(on));
  // On / off for a whole site.
  function srcSwitch(which) {
    const sw = switchBtn(SITES[which].alt, () => {
      const s = loadSettings();
      s.src[which] = !s.src[which];
      saveSettings(s);
      refreshPanel();
      syncNotice();
      paintLoginNotes();
      if (s.src[which]) probeSessions(true);
      kickScan();
    });
    sw.setAttribute('data-ss-src', which);
    return sw;
  }
  function paintSrcSection(which) {
    const on = srcOn(which);
    const sw = panelEl.querySelector('.ss-sw[data-ss-src="' + which + '"]');
    const list = panelEl.querySelector('#ss-set-' + which);
    paintSwitch(sw, on);
    sw.title = on ? 'Turn off if you do not use this site' : 'Turn back on';
    list.style.display = on ? '' : 'none';
    dropNode(list.parentElement.querySelector('.ss-src-note'));
    if (!on) list.after(el('p', 'ss-set-hint ss-src-note', 'Off. Nothing from ' + SITES[which].alt + ' shows.'));
  }
  // The number boxes on some pills: { word, left: [color, tip], sign, key, unit, right: [color, tip] }. The dots are the pill's colors.
  const ROW_EXTRAS = {
    units: [{ left: ['yellow', 'Yellow below this number'], key: 'unitsMin', right: ['green', 'Green from this number up'] }],
    cargo: [{ left: ['red', 'Red below this amount'], key: 'cargoMinK', unit: 'K', right: ['green', 'Green from this amount up'] }],
    safety: [{ left: ['green', 'Green below this number'], key: 'safetyRed', right: ['red', 'Red from this number up'] }],
    authAge: [
      { left: ['red', 'Red below this age'], key: 'authAgeYears', unit: 'y' },
      { word: 'renamed', left: ['red', 'Red if renamed within this time'], key: 'changeYears', unit: 'y' }
    ]
  };
  function numberBox({ word, left, key, unit, right }) {
    const inp = keepInside(el('input', 'ss-set-num', null, { type: 'number', min: '0', step: 'any', value: loadThresh()[key], 'aria-label': left[1] }), 'mousedown', 'click', 'keydown');
    const store = (v) => {
      loadThresh()[key] = v;
      saveSettings(loadSettings());
    };
    inp.addEventListener('input', () => isNum(inp.value) && store(Number(inp.value)));
    inp.addEventListener('change', () => {
      if (isNum(inp.value)) return;
      inp.value = DEFAULT_THRESH[key];
      store(DEFAULT_THRESH[key]);
    });
    const dot = (d) => (d ? el('i', 'ss-dot ss-dot-' + d[0], null, { title: d[1] }) : '');
    const lab = keepInside(el('label', 'ss-set-nlab'), 'click');
    lab.append(word || '', dot(left), '<', inp, unit || '', dot(right));
    return lab;
  }
  // One pill setting: drag to reorder, click to turn on or off.
  function settingRow(which, item, label, tip, n) {
    const row = el('div', 'ss-set-row', null, { draggable: 'true', 'data-id': item.id, 'data-n': n, title: tip });
    const box = el('span', 'ss-set-check', '', { role: 'checkbox', 'aria-label': label });
    const paintBox = () => {
      box.setAttribute('aria-checked', String(item.on));
      box.textContent = item.on ? '\u2713' : '';
    };
    paintBox();
    const grip = el('span', 'ss-set-grip', '\u22ee\u22ee', { title: 'Drag to move' });
    row.append(grip, box, el('span', 'ss-set-lab', label));
    if (ROW_EXTRAS[item.id]) {
      const more = keepInside(el('div', 'ss-set-extra'), 'click', 'mousedown');
      more.append(...ROW_EXTRAS[item.id].map(numberBox));
      row.append(more);
    }
    onTap(row, (ev) => {
      if (ev.target === grip) return;
      item.on = !item.on;
      paintBox();
      saveSettings(loadSettings());
    });
    const marks = ['ss-set-drop-before', 'ss-set-drop-after'];
    const clearMarks = () => row.parentNode?.querySelectorAll('.' + marks.join(', .')).forEach((x) => x.classList.remove(...marks));
    row.addEventListener('dragstart', (ev) => {
      ev.dataTransfer.setData('text/plain', item.id);
      ev.dataTransfer.effectAllowed = 'move';
      row.classList.add('ss-set-dragging');
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('ss-set-dragging');
      clearMarks();
    });
    row.addEventListener('dragover', (ev) => {
      ev.preventDefault();
      ev.dataTransfer.dropEffect = 'move';
      clearMarks();
      const r = row.getBoundingClientRect();
      row.classList.add(marks[ev.clientY < r.top + r.height / 2 ? 0 : 1]);
    });
    row.addEventListener('dragleave', (ev) => row.contains(ev.relatedTarget) || row.classList.remove(...marks));
    row.addEventListener('drop', (ev) => {
      ev.preventDefault();
      const after = row.classList.contains(marks[1]);
      clearMarks();
      const list = loadSettings()[which];
      const moved = list.find((x) => x.id === ev.dataTransfer.getData('text/plain'));
      if (!moved || moved === item) return;
      list.splice(list.indexOf(moved), 1);
      list.splice(list.indexOf(item) + (after ? 1 : 0), 0, moved);
      saveSettings(loadSettings());
      refreshPanel();
    });
    return row;
  }
  function settingLine(label, control) {
    const r = el('div', 'cs-r');
    r.append(el('span', 'cs-lbl', label), control);
    return r;
  }
  function quickSection(host) {
    const s = loadSettings();
    const where = segSwitch([['top', 'Toolbar'], ['summary', 'Subject'], ['email', 'Per email']], s.display, setDisplayMode);
    host.replaceChildren(settingLine('Bar location', where));
    // The toolbar bar always has the same size.
    if (!topMode()) host.append(settingLine('Bar size', segSwitch([[1, 'S'], [2, 'M'], [3, 'L']], barSizeValue(), setBarSize)));
  }
  // Look up an MC that is not in an email.
  function lookupSection() {
    const box = el('div', 'ss-lu-top');
    box.append(mcBox('ss-lu-row', 'Input MC number', 'Search', submitMcLookup, lookupMcNum), el('div', 'ss-lu-err'));
    return box;
  }
  function depthSection(host) {
    const n = String(loadSettings().msgDepth);
    const row = el('div', 'ss-set-depth', 'Newest in each chain');
    const count = el('span', '', n);
    row.append(count);
    const range = keepInside(el('input', 'ss-set-range', null, { type: 'range', min: '10', max: '90', step: '1', value: n, 'aria-label': 'How many of the newest emails to scan' }), 'mousedown', 'click', 'keydown');
    range.addEventListener('input', () => {
      count.textContent = range.value;
      loadSettings().msgDepth = clampMsgDepth(range.value);
      saveSettings(loadSettings());
      stopTimers('depth');
      later('depth', 300, kickScan);
    });
    host.replaceChildren(row, range, el('p', 'ss-set-hint', 'Older ones are scanned when you open them.'));
  }
  function renderPanel(query) {
    const q = lower(query);
    const run = panelEl.querySelector('.ss-set-run');
    run.classList.toggle('ss-off', isPaused());
    run.title = isPaused() ? 'Click to resume' : 'Click to pause';
    run.lastChild.textContent = isPaused() ? 'Paused' : 'Active';
    quickSection(panelEl.querySelector('#ss-set-quick'));
    paintMcLookupBar();
    depthSection(panelEl.querySelector('#ss-set-ui'));
    paintSwitch(panelEl.querySelector('.ss-sw-image'), shareIconOn());
    Object.entries({ hwy: HWY_FIELD_META, c411: C411_FIELD_META }).forEach(([which, meta]) => {
      const list = panelEl.querySelector('#ss-set-' + which);
      const rows = loadSettings()[which]
        .map((item, i) => [item, meta[item.id].label, meta[item.id].source, i + 1])
        .filter(([item, label]) => !q || lower(label).includes(q) || lower(item.id).includes(q));
      // Numbered down the left column, then the right one.
      list.style.setProperty('--ss-rows', Math.ceil(rows.length / 2) || 1);
      list.replaceChildren(...rows.map((r) => settingRow(which, ...r)));
      paintSrcSection(which);
    });
  }
  function orgMcSection() {
    const need = orgMcNeeded();
    const box = el('div', need ? 'ss-set-sec ss-org-box ss-org-box-need' : 'ss-set-sec ss-org-box');
    const inp = keepInside(
      textInput('ss-org-mc', { inputmode: 'numeric', maxlength: '120', 'aria-label': 'Your company MC number', value: need ? '' : loadIgnoreList().join(', '), placeholder: (need && loadOrgMc()) || 'Input MC number' }),
      'keydown'
    );
    const msg = el('div', 'ss-org-err');
    inp.addEventListener('input', () => (msg.textContent = /[^\d,;\s]/.test(inp.value) ? 'Numbers and commas only.' : ''));
    const list = el('div', 'ss-ign-list', null, { id: 'ss-ign-list' });
    renderIgnoreList(list);
    box.append(el('h3', '', need ? 'Your company MC' : 'Ignored MCs'), el('p', 'ss-set-hint', need ? ORG_MC_WHY : 'No results show for these. Put yours first, then commas.'), inp, msg, list);
    return box;
  }
  // The ShipSierra star with its compass letters.
  function compassStar() {
    const box = el('span', 'ss-set-star', null, { 'aria-hidden': 'true' });
    box.append(svg(0, { viewBox: '43 18 179 244', width: '27', height: '37', fill: '#cc1414' }, [['path', { d: STAR_PATH }]]), ...['N', 'E', 'S', 'W'].map((x) => el('i', 'ss-star-' + lower(x), x)));
    return box;
  }
  const crossIco = () => svg(14, { width: '11', height: '11', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round' }, [['path', { d: 'M2.5 2.5l9 9M11.5 2.5l-9 9' }]]);
  function closeBtn(fn) {
    const x = el('button', 'ss-round-x', null, { type: 'button', title: 'Close', 'aria-label': 'Close' });
    x.append(crossIco());
    return onTap(x, fn);
  }
  function panelHead() {
    const head = el('div', 'ss-set-head');
    const name = el('div', 'ss-set-title', 'BROKER ');
    name.append(el('b', '', 'DEFENDER'));
    const sub = el('div', 'ss-set-ver', 'v' + SCRIPT_VERSION + ' \u00b7 ');
    sub.append(
      onTap(el('button', '', 'What\u2019s new', { type: 'button' }), () => {
        closePanel();
        showSsCallout('notes');
      })
    );
    const text = el('div', 'ss-set-name');
    text.append(name, sub);
    const run = el('button', 'ss-set-run', null, { type: 'button' });
    run.append(el('i'), el('span'));
    head.append(compassStar(), text, onTap(run, () => setRunPaused(!isPaused())), closeBtn(closePanel));
    return head;
  }
  function openPanel() {
    shadeEl = el('div', 'ss-open', null, { id: 'ss-hwy-c411-shade' });
    shadeEl.addEventListener('mousedown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      closePanel();
    });
    panelEl = el('div', 'ss-open', null, { id: 'ss-hwy-c411-panel', role: 'dialog', 'aria-label': 'Broker Defender settings' });
    const search = textInput('ss-set-search', { placeholder: 'Find a setting', 'aria-label': 'Find a setting' });
    search.addEventListener('input', refreshPanel);
    const section = (id, title, site) => {
      const sec = el('div', 'ss-set-sec');
      const h = el('h3');
      if (site) h.append(logoImg(SITES[site].logo, ''), title, srcSwitch(site));
      else h.append(title);
      sec.append(h, el('div', site ? 'ss-set-list' : '', null, { id }));
      return sec;
    };
    const flipPage = (cls, text) => onTap(el('button', cls, text, { type: 'button' }), () => panelEl.classList.toggle('ss-adv'));
    const body = el('div', 'ss-set-body');
    body.append(el('div', 'ss-set-sec', null, { id: 'ss-set-quick' }), search, section('ss-set-hwy', 'Highway', 'hwy'), section('ss-set-c411', 'Carrier411', 'c411'));
    if (orgMcNeeded()) search.before(orgMcSection());
    const advanced = el('div', 'ss-set-body ss-adv-page');
    const image = switchBtn('Copy image button', () => {
      loadSettings().shareIcon = !shareIconOn();
      saveSettings(loadSettings());
      refreshPanel();
    });
    image.classList.add('ss-sw-image');
    const extras = el('div', 'ss-set-sec');
    extras.append(settingLine('Copy image button', image));
    const help = el('div', 'ss-set-sec');
    help.append(el('h3', '', 'No results?'), el('p', 'ss-set-hint', 'Open Highway or Carrier411 and log in. Results come back on their own.'));
    advanced.append(flipPage('ss-adv-back', '\u2039 Back'), section('ss-set-ui', 'Emails to scan'), ...(orgMcNeeded() ? [] : [orgMcSection()]), extras, help);
    panelEl.append(panelHead(), lookupSection(), body, flipPage('ss-adv-open', 'Advanced \u203a'), advanced);
    document.documentElement.append(shadeEl, panelEl);
    paintLoginNotes();
    renderPanel('');
  }

  // ==== The settings button in Gmail's header, left of Gmail's own gear ====
  function findSettingsSlot() {
    const gear = document.querySelector('[aria-label="Settings"], [data-tooltip="Settings"], header svg.Xy, svg.Xy');
    const first = gear && (gear.closest('[aria-label="Settings"]') || gear.closest('[role="button"], button, a') || gear);
    // Climb to the row that holds more than one header button.
    for (let n = first; n?.parentElement && n.parentElement !== document.body; n = n.parentElement) {
      const others = [...n.parentElement.children].filter((c) => c.id !== 'ss-hwy-c411-set-wrap' && c.offsetWidth >= 20 && c.offsetHeight >= 20);
      if (others.length >= 2) return n;
    }
    return first || null;
  }
  let buttonTries = 0;
  function injectSettingsBtn() {
    const old = document.getElementById('ss-hwy-c411-set-btn');
    if (old && !ownCopy(old)) return;
    if (!old) {
      const slot = findSettingsSlot();
      if (!slot) return buttonTries++ < 24 && later('button', 350, injectSettingsBtn);
      const btn = el('div', '', null, { id: 'ss-hwy-c411-set-btn', 'data-ss-copy': COPY_ID, role: 'button', 'aria-label': 'Broker Defender settings', tabindex: '0' });
      btn.append(el('img', 'ss-set-icon', null, { src: SET_LOGO, alt: '', width: 50, height: 50, draggable: 'false' }));
      btn.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        ev.preventDefault();
        togglePanel();
      });
      // The tip says what the red number is for.
      bindHoverTip(btn, () => noticeReasons().join(' \u00b7 ') || 'Broker Defender');
      const wrap = el('div', '', null, { id: 'ss-hwy-c411-set-wrap' });
      wrap.append(btn);
      slot.before(wrap);
    }
    syncNotice();
    placeSsCallout();
  }
  function bindSettingsClicks() {
    const onButton = (ev) => {
      if (!ev.target.closest?.('#ss-hwy-c411-set-wrap')) return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (ev.type !== 'click' && !ev.button) togglePanel();
    };
    ['pointerdown', 'mousedown', 'click'].forEach((t) => document.addEventListener(t, onButton, true));
    document.addEventListener('click', (ev) => panelEl && Date.now() - lastToggle >= 400 && !ev.target.closest?.('#ss-hwy-c411-panel, #ss-ss-callout') && closePanel(), true);
  }

  // ==== The pop-up under the settings button: company MC setup, or what's new ====
  const ORG_MC_SNOOZE_KEY = 'ss_org_mc_snooze';
  // Release notes open by themselves once per version. They count as seen as soon as they show, however they are closed,
  // and a tab still running an older version cannot bring them back. After that: the button in the settings menu.
  const notesSeen = () => String(read(NOTES_VER_KEY, '')).localeCompare(SCRIPT_VERSION, 'en', { numeric: true }) >= 0;
  const markNotesSeen = () => notesSeen() || save(NOTES_VER_KEY, SCRIPT_VERSION);
  let calloutWatch = null;
  function hideSsCallout() {
    if (calloutWatch) calloutWatch.disconnect();
    calloutWatch = null;
    dropNode(document.getElementById('ss-ss-callout'));
  }
  function placeSsCallout() {
    const card = document.getElementById('ss-ss-callout');
    const r = card && document.getElementById('ss-hwy-c411-set-btn')?.getBoundingClientRect();
    if (!r?.width || !r.height) return;
    card.style.left = Math.round(Math.max(8, Math.min(r.left - 20, document.documentElement.clientWidth - card.offsetWidth - 8))) + 'px';
    card.style.top = Math.round(r.bottom + 8) + 'px';
  }
  // kind: 'setup' = company MC, 'notes' = what's new, 'copy' = another copy of this script is on
  function showSsCallout(kind) {
    hideSsCallout();
    if (!document.getElementById('ss-hwy-c411-set-btn')) return;
    const card = el('div', '', null, { id: 'ss-ss-callout', 'data-ss-kind': kind });
    card.append(
      closeBtn(() => {
        if (kind === 'setup') save(ORG_MC_SNOOZE_KEY, Date.now());
        hideSsCallout();
      })
    );
    if (kind === 'setup') card.append(...setupForm());
    else if (kind === 'copy') card.append(el('h4', '', 'Two copies are on'), el('div', 'ss-co-body', 'Turn the older one off in Tampermonkey. Then reload Gmail.'));
    else card.append(el('h4', '', 'What\u2019s new'), el('div', 'ss-co-ver', SCRIPT_TITLE + ' v' + SCRIPT_VERSION), el('div', 'ss-co-body', RELEASE_NOTES));
    document.body.append(card);
    if (kind === 'notes') markNotesSeen();
    placeSsCallout();
    // Gmail's header moves while it loads.
    calloutWatch = new ResizeObserver(placeSsCallout);
    calloutWatch.observe(document.querySelector('[role="banner"]') || document.body);
    [280, 700].forEach((ms) => setTimeout(placeSsCallout, ms));
    setTimeout(() => card.querySelector('input')?.focus(), 50);
  }
  function setupForm() {
    const err = el('div', 'ss-co-err');
    const row = mcBox('ss-co-field', 'Your company MC number', 'Save', (text) => {
      const raw = text.replace(/\s+/g, '');
      err.textContent = !raw ? 'Enter your MC number.' : /\D/.test(raw) ? 'Numbers only.' : '';
      if (err.textContent) return;
      saveOrgMc(raw);
      syncNotice();
      markNotesSeen();
      hideSsCallout();
    });
    return [el('h4', '', 'Your company MC'), el('div', 'ss-co-body', ORG_MC_WHY), row, err];
  }
  function maybeShowCallout() {
    if (document.hidden || isPaused() || document.getElementById('ss-ss-callout') || !document.getElementById('ss-hwy-c411-set-btn')) return;
    if (!loadOrgMc()) {
      setOrgMcNeeded(true);
      syncNotice();
      const ago = Date.now() - (Number(read(ORG_MC_SNOOZE_KEY, 0)) || 0);
      if (ago < 0 || ago >= DAY / 2) showSsCallout('setup');
    } else if (!notesSeen()) later('notes', 600, () => document.hidden || isPaused() || notesSeen() || document.getElementById('ss-ss-callout') || showSsCallout('notes'));
  }

  // ==== On highway.com: click the MC on a carrier page to copy name, MCs and DOT ====
  function startHwyCopy() {
    if (!/^\/broker\//.test(location.pathname)) return;
    GM_addStyle('.ss-hwy-mc{color:#93c5fd!important;text-decoration:underline;cursor:pointer;font-weight:700;}');
    const apply = () => {
      const name = /^\/broker\/carriers\/\d+/.test(location.pathname) && squash(document.querySelector('h1.carrier-name')?.innerText);
      const mcSpan = name && [...document.querySelectorAll('[class*="gap-x-2"] > span')].find((s) => /^MC\s+\d+$/i.test(squash(s.textContent)));
      if (!mcSpan) return;
      const labels = [...mcSpan.parentElement.children].map((c) => squash(c.textContent));
      const mcs = uniq(labels.filter((t) => /^MC\b/i.test(t)).flatMap((t) => t.match(/\d+/g) || [])).map((d) => 'MC ' + d);
      const mcEl = [...mcSpan.parentElement.children].find((c) => /^MC\b/i.test(squash(c.textContent)));
      mcEl._ssClip = [name, ...mcs, ...labels.filter((t) => /^DOT\s+\d+$/i.test(t))].join('\n');
      if (mcEl.classList.contains('ss-hwy-mc')) return;
      mcEl.classList.add('ss-hwy-mc');
      mcEl.removeAttribute('title');
      const tip = 'Copy carrier info to clipboard';
      onTap(bindHoverTip(mcEl, tip), () => {
        clipText(mcEl._ssClip);
        flashCopied(mcEl, tip);
      });
    };
    const soon = () => document.hidden || later('hwycopy', 200, apply);
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('visibilitychange', soon);
    apply();
  }

  // ==== Start ====
  // Copying a selection that includes a bar copies clean text.
  function onCopy(ev) {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !ev.clipboardData) return;
    const at = sel.getRangeAt(0).commonAncestorContainer;
    if (!(at.nodeType === 3 ? at.parentNode : at).closest?.('.ss-intel-msg')) return;
    const box = el('div');
    box.append(sel.getRangeAt(0).cloneContents());
    ev.preventDefault();
    ev.clipboardData.setData('text/plain', box.textContent.replace(/[ \t\u00a0]{2,}/g, ' '));
    ev.clipboardData.setData('text/html', box.innerHTML);
  }
  function onVisibility() {
    if (document.hidden) {
      persistCaches();
      addrMcMem = null;
      stopTimers('drain', 'paint');
      stopC411PaintWatch();
      closeCalloutIf(false);
      return armObserver();
    }
    if (isPaused()) {
      injectSettingsBtn();
      return armObserver();
    }
    kickScan();
    drainSoon();
    probeSessions(true);
    refreshC411WrapsFromCache();
    armC411PaintWatch();
    retryClickedC411();
    if (c411BackedOff()) retryAfterC411Backoff();
    else if (loginRefreshPending.c411 && session.c411 !== false) refreshOpenC411AfterLogin();
    if (loginRefreshPending.hwy && session.hwy) refreshOpenHwyAfterLogin();
  }
  function start() {
    if (/highway\.com$/i.test(location.hostname)) {
      startHwyPageHint();
      return startHwyCopy();
    }
    if (/carrier411\.com$/i.test(location.hostname)) return startC411PageHint();
    if (!document.body) return setTimeout(start, 300);
    ['hwy', 'c411'].forEach((s) => {
      const saved = String(read(SITES[s].key, ''));
      if (saved) session[s] = saved === '1';
    });
    resetCachesOnUpdate();
    bindSettingsClicks();
    bindNavigation();
    if (!isPaused()) probeSessions();
    kickScan();
    armObserver();
    document.addEventListener('copy', onCopy, true);
    window.addEventListener('resize', () => {
      placeSsCallout();
      topBar.failed = false;
      topBar.tries = 0;
      if (isPaused()) return;
      if (topMode() && !isTopBar(document.getElementById('ss-intel-bar'))) schedulePaintBar();
      reflowIntelToPane();
    });
    window.addEventListener('scroll', () => {
      noteScroll();
      placeSumSoon();
    }, { capture: true, passive: true });
    ['hashchange', 'popstate'].forEach((t) => window.addEventListener(t, kickScan));
    document.addEventListener('click', (ev) => {
      if (isPaused()) return injectSettingsBtn();
      toolbarMayChange();
      if (ev.target.closest?.('tr.zA')) kickScan();
      if (clickExpands(ev.target)) kickExpandScan();
    }, true);
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      if (lookupMcNum) closeMcLookup();
      else closePanel();
    });
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', () => isPaused() || probeSessions(true));
    setInterval(() => {
      if (document.hidden || isPaused()) return;
      if (dropYesterday()) applyUiMode();
      if (signedOut('hwy') || signedOut('c411')) probeSessions();
    }, PROBE_FAST_MS + 1000);
  }
  start();
})();
