// ==UserScript==
// @name         Gmail expand threads and Alvys loads
// @namespace    shipsierra
// @version      1.3.2
// @description  Auto-clicks Gmail's "N older messages" chip, and links a load number in the open subject to Alvys.
// @author       ShipSierra
// @match        https://mail.google.com/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

(function () {
  'use strict';

  // Snappy debounce; still batches rapid Gmail DOM thrash.
  const DEBOUNCE_MS = 60;
  // Avoid double-click loops if Gmail re-renders the same chip.
  const COOLDOWN_MS = 800;

  // Other ShipSierra Gmail scripts (Highway/C411 badges, DAT rates) own these nodes.
  // Never rewrite them, and ignore their mutations unless a subject or expand chip changed.
  const FOREIGN_UI =
    '.hwy-mc-wrap, .hwy-mc-badges, .ss-rate-wrap, .ss-intel-msg, .ss-intel-host, .ss-intel-tr, .ss-intel-card, #ss-intel-bar, #ss-hwy-c411-panel, #ss-hwy-c411-set-wrap, #ss-hwy-c411-set-btn, #ss-ss-callout, #ss-dat-rates, #ss-dat-rates-btn, .ss-fast-tip, mark.ss-eq-hi';
  const MESSAGE_CHROME = 'div.a3s, div.ii.gt, .h7, .adn, .adn.ads, div.kv, tr.zA';

  let timer = 0;
  let bootTimer1 = 0;
  let bootTimer2 = 0;
  const recentlyClicked = new WeakMap(); // el -> timestamp
  let writing = 0;
  let memoryCache = null;
  let memoryDay = '';

  function closestSafe(el, selector) {
    try {
      return el && el.closest ? el.closest(selector) : null;
    } catch (_) {
      return null;
    }
  }

  function isForeignUi(node) {
    if (!node) return false;
    const el = node.nodeType === 1 ? node : node.parentElement;
    return !!(el && closestSafe(el, FOREIGN_UI));
  }

  function withDomWrite(fn) {
    writing += 1;
    try {
      return fn();
    } finally {
      writing -= 1;
      if (!writing && mo) {
        try { mo.takeRecords(); } catch (_) { /* ignore */ }
      }
    }
  }

  function findExpandButtons() {
    const list = [];
    // Exact control: <span class="adx" role="button" aria-label="27 older messages">
    document.querySelectorAll('span.adx[role="button"]').forEach((el) => {
      if (el.getAttribute('aria-expanded') === 'true') return;
      const label = el.getAttribute('aria-label') || '';
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (/older\s+messages?/i.test(label) || /^\d+$/.test(text)) {
        list.push(el);
      }
    });
    if (!list.length) {
      document.querySelectorAll('[role="button"][aria-label*="older message" i]').forEach((el) => {
        if (el.getAttribute('aria-expanded') !== 'true') list.push(el);
      });
    }
    return list;
  }

  function tryExpand() {
    if (document.hidden) return;
    const buttons = findExpandButtons();
    if (!buttons.length) return;

    const now = Date.now();
    for (const btn of buttons) {
      const last = recentlyClicked.get(btn) || 0;
      if (now - last < COOLDOWN_MS) continue;
      recentlyClicked.set(btn, now);
      try {
        btn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true, view: window }));
        btn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true, view: window }));
        btn.click();
      } catch (_) {
        try { btn.click(); } catch (__) { /* ignore */ }
      }
    }
  }

  function schedule() {
    if (document.hidden) return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      if (document.hidden) return;
      memoryCache = null;
      tryExpand();
      linkOnce();
    }, DEBOUNCE_MS);
  }

  // Load numbers look like 1005478: 7 digits, starting with 100.
  const LOAD_RE = /\b100\d{4}\b/g;
  const MEMORY_KEY = 'ss-alvys-load-links';
  // Gmail redraws the subject after the first link. Cap put-backs so a redraw fight cannot spin.
  const RESTORE_CAP = 5;
  const RESTORE_PAUSE_MS = 8000;
  let doneKey = '';
  let seenThread = '';
  let seenSubject = '';
  let linkTimer = 0;
  let linkTries = 0;
  let restoreId = '';
  let restoreCount = 0;
  let restoreHoldUntil = 0;
  let restoreTimer = 0;

  window.addEventListener('hashchange', () => {
    doneKey = '';
    restoreId = '';
    restoreCount = 0;
    restoreHoldUntil = 0;
    memoryCache = null;
    if (document.hidden) return;
    schedule();
    retryLink();
  });
  window.addEventListener('popstate', schedule);

  function subjectVisible(h) {
    if (!h || !h.isConnected) return false;
    const box = h.getBoundingClientRect();
    return box.width >= 40 && box.height >= 8;
  }

  function openSubjects() {
    const found = [];
    document.querySelectorAll('h2.hP').forEach((h) => {
      if (!subjectVisible(h)) return;
      found.push(h);
    });
    return found;
  }

  function linkLoads(subject) {
    const nodes = [];
    const walker = document.createTreeWalker(subject, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      nodes.push(node);
      node = walker.nextNode();
    }
    withDomWrite(() => {
      nodes.forEach((textNode) => {
        const parent = textNode.parentElement;
        if (parent && parent.closest('a')) return;
        // Leave Highway/C411/DAT wraps alone if they share the subject line.
        if (parent && parent.closest(FOREIGN_UI)) return;
        const value = textNode.nodeValue || '';
        LOAD_RE.lastIndex = 0;
        if (!LOAD_RE.test(value)) return;
        LOAD_RE.lastIndex = 0;
        const match = LOAD_RE.exec(value);
        if (!match) return;
        const load = match[0];
        const after = textNode.splitText(match.index);
        after.splitText(load.length);
        const link = document.createElement('a');
        link.href = 'https://app.alvys.com/#/loads/' + load;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('data-ss-load', load);
        link.textContent = load;
        link.style.color = '#1a73e8';
        link.style.textDecoration = 'underline';
        after.parentNode.replaceChild(link, after);
      });
    });
  }

  function subjectKey(subject) {
    return (subject.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function todayStamp() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
  }

  function threadKey() {
    const hash = (location.hash || '').replace(/^#/, '');
    return hash.indexOf('/') === -1 ? '' : hash;
  }

  function readMemory() {
    const day = todayStamp();
    if (memoryCache && memoryDay === day) return memoryCache;
    let saved = {};
    try { saved = GM_getValue(MEMORY_KEY, {}) || {}; } catch (_) { saved = {}; }
    if (!saved || saved.day !== day || !saved.items) {
      memoryCache = {};
      memoryDay = day;
      return memoryCache;
    }
    memoryCache = saved.items;
    memoryDay = day;
    return memoryCache;
  }

  function rememberLoad(load, subject) {
    if (!load) return;
    const items = readMemory();
    const thread = threadKey();
    const text = subject ? subjectKey(subject) : '';
    let changed = false;
    if (thread && items['t:' + thread] !== load) {
      items['t:' + thread] = load;
      changed = true;
    }
    if (text && items['s:' + text] !== load) {
      items['s:' + text] = load;
      changed = true;
    }
    if (!changed) return;
    memoryCache = items;
    memoryDay = todayStamp();
    try { GM_setValue(MEMORY_KEY, { day: memoryDay, items: items }); } catch (_) { /* ignore */ }
  }

  function allowRestore(id) {
    const now = Date.now();
    if (id !== restoreId) {
      restoreId = id;
      restoreCount = 0;
      restoreHoldUntil = 0;
    }
    if (now < restoreHoldUntil) return false;
    restoreCount += 1;
    if (restoreCount > RESTORE_CAP) {
      restoreHoldUntil = now + RESTORE_PAUSE_MS;
      restoreCount = 0;
      if (!restoreTimer) {
        restoreTimer = setTimeout(() => {
          restoreTimer = 0;
          if (!document.hidden) linkOnce();
        }, RESTORE_PAUSE_MS);
      }
      return false;
    }
    return true;
  }

  function clearRestore(id) {
    if (id !== restoreId) return;
    restoreCount = 0;
    restoreHoldUntil = 0;
  }

  function savedLoad(subject) {
    const items = readMemory();
    const thread = threadKey();
    const text = subjectKey(subject);
    const load = (thread && items['t:' + thread]) || items['s:' + text] || '';
    if (!load || text.indexOf(load) === -1) return '';
    return load;
  }

  function markDone(key) {
    doneKey = key;
    seenSubject = key;
  }

  function linkOnce() {
    if (document.hidden) return;
    const thread = threadKey();
    const subjects = openSubjects();
    const subject = subjects[0];
    const key = subject ? subjectKey(subject) : '';
    if (thread !== seenThread) {
      const previous = seenThread;
      const previousSubject = seenSubject;
      seenThread = thread;
      doneKey = '';
      // Skip only while the previous email's subject is still on screen.
      if (previous && key && key === previousSubject) return;
    }
    if (!subject || !key) return;

    const anchor = subject.querySelector('a[data-ss-load]');
    // Hot path: this subject is already linked. Skip storage and DOM edits.
    if (anchor && key === doneKey) {
      clearRestore(thread || key);
      return;
    }

    const id = thread || key;
    const known = savedLoad(subject);
    if (known) {
      if (!anchor || anchor.getAttribute('data-ss-load') !== known) {
        if (!allowRestore(id)) return;
        linkLoads(subject);
      } else {
        clearRestore(id);
      }
      markDone(key);
      return;
    }

    // Same subject text, but Gmail replaced the node and dropped the anchor.
    if (key === doneKey) {
      if (anchor || !/\b100\d{4}\b/.test(key)) return;
      if (!allowRestore(id)) return;
      linkLoads(subject);
      const linked = subject.querySelector('a[data-ss-load]');
      if (linked) rememberLoad(linked.getAttribute('data-ss-load'), subject);
      return;
    }

    // Subject paints before the message body. Link as soon as the number is in the subject.
    if (/\b100\d{4}\b/.test(key)) {
      linkLoads(subject);
      const linked = subject.querySelector('a[data-ss-load]');
      if (linked) {
        rememberLoad(linked.getAttribute('data-ss-load'), subject);
        markDone(key);
        return;
      }
      if (!allowRestore(id)) markDone(key);
      return;
    }

    markDone(key);
  }

  function retryLink() {
    linkTries = 0;
    clearTimeout(linkTimer);
    const step = () => {
      linkTimer = 0;
      if (document.hidden) return;
      linkOnce();
      const subject = openSubjects()[0];
      const key = subject ? subjectKey(subject) : '';
      if (key && key === doneKey) return;
      if (linkTries >= 6) return;
      linkTries += 1;
      linkTimer = setTimeout(step, 600 * linkTries);
    };
    linkTimer = setTimeout(step, 500);
  }

  function nodeTouchesWork(node) {
    if (!node) return false;
    if (node.nodeType === 3) {
      const parent = node.parentElement;
      return !!(parent && closestSafe(parent, 'h2.hP, span.adx') && !isForeignUi(parent));
    }
    if (node.nodeType !== 1) return false;
    if (isForeignUi(node)) {
      return !!(node.querySelector && node.querySelector('h2.hP, span.adx, a[data-ss-load]'));
    }
    if (node.matches && node.matches('h2.hP, span.adx, a[data-ss-load]')) return true;
    // Message bodies and inbox rows never hold the subject chip we act on, even in 60-message threads.
    if (node.matches && node.matches(MESSAGE_CHROME)) {
      return !!(node.querySelector && node.querySelector('span.adx, h2.hP'));
    }
    if (closestSafe(node, 'h2.hP, span.adx')) return true;
    if (node.querySelector && node.querySelector('h2.hP, span.adx')) return true;
    return false;
  }

  function mutationNeedsWork(records) {
    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      const node = rec.target;
      const el = node && node.nodeType === 1 ? node : (node && node.parentElement);
      if (!el) return true;
      if (!el.closest) return true;
      if (isForeignUi(el) && !closestSafe(el, 'h2.hP, span.adx')) continue;
      if (closestSafe(el, 'a[data-ss-load]')) continue;
      if (closestSafe(el, 'h2.hP, span.adx')) return true;

      const added = rec.addedNodes;
      if (added) {
        for (let j = 0; j < added.length; j++) {
          if (nodeTouchesWork(added[j])) return true;
        }
      }
      const removed = rec.removedNodes;
      if (removed) {
        for (let j = 0; j < removed.length; j++) {
          if (nodeTouchesWork(removed[j])) return true;
        }
      }
    }
    return false;
  }

  let mo = null;
  function startWatch() {
    if (mo || !document.body || document.hidden) return;
    mo = new MutationObserver((records) => {
      if (writing || document.hidden) return;
      if (!mutationNeedsWork(records)) return;
      schedule();
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }
  function clearBootTimers() {
    if (bootTimer1) {
      clearTimeout(bootTimer1);
      bootTimer1 = 0;
    }
    if (bootTimer2) {
      clearTimeout(bootTimer2);
      bootTimer2 = 0;
    }
  }
  function stopWatch() {
    if (mo) {
      mo.disconnect();
      mo = null;
    }
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
    clearTimeout(linkTimer);
    linkTimer = 0;
    clearTimeout(restoreTimer);
    restoreTimer = 0;
    clearBootTimers();
  }

  function wake() {
    if (document.hidden) return;
    memoryCache = null;
    startWatch();
    retryLink();
    tryExpand();
    linkOnce();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopWatch();
      return;
    }
    wake();
  });

  // Background Gmail tabs stay idle. Work starts when the tab is actually visible.
  wake();
  if (!document.hidden) {
    schedule();
    bootTimer1 = setTimeout(tryExpand, 120);
    bootTimer2 = setTimeout(tryExpand, 350);
  }
})();
