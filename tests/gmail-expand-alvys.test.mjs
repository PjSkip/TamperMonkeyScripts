/**
 * DOM simulation + stress tests for GmailExpandThreadsAndAlvysLoads.user.js
 * Run: npm install jsdom && node tests/gmail-expand-alvys.test.mjs
 */
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const NEW_SRC = fs.readFileSync(path.join(ROOT, 'GmailExpandThreadsAndAlvysLoads.user.js'), 'utf8');
const OLD_SRC = fs.readFileSync('/tmp/gmail-alvys-audit/v1.3.1.user.js', 'utf8');

const results = [];
let failed = 0;

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function record(name, ok, detail) {
  results.push({ name, ok, detail: detail || '' });
  if (!ok) failed += 1;
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`${mark}  ${name}${detail ? ' — ' + detail : ''}`);
}

async function test(name, fn) {
  try {
    const detail = await fn();
    record(name, true, typeof detail === 'string' ? detail : '');
  } catch (err) {
    record(name, false, err && err.message ? err.message : String(err));
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function gmailHtml({
  subject = 'Rate confirmation 1005478 Chicago to Dallas',
  older = 27,
  messages = 3,
  inboxRows = 40,
  extraButtons = 80,
} = {}) {
  const rows = [];
  for (let i = 0; i < inboxRows; i++) {
    rows.push(`<tr class="zA"><td><span class="bog">Inbox row ${i}</span></td></tr>`);
  }
  const msgs = [];
  for (let i = 0; i < messages; i++) {
    msgs.push(
      `<div class="h7" data-msg="${i}"><div class="adn ads"><div class="kv"><span>msg ${i}</span></div>` +
        `<div class="ii gt"><div class="a3s">Body of message ${i} with MC 123456 and $1500</div></div></div></div>`
    );
  }
  const buttons = [];
  for (let i = 0; i < extraButtons; i++) {
    buttons.push(`<div role="button" aria-label="Toolbar ${i}">Btn ${i}</div>`);
  }
  const chip = older
    ? `<span class="adx" role="button" aria-label="${older} older messages">${older}</span>`
    : '';
  return `<!DOCTYPE html><html><body>
    <div role="banner">${buttons.join('')}<div aria-label="Settings" data-tooltip="Settings">S</div></div>
    <div role="main">
      <table><tbody>${rows.join('')}</tbody></table>
      <div class="nH">${chip}<h2 class="hP">${subject}</h2>${msgs.join('')}</div>
    </div>
    <div id="chat"><div class="chat-row">chat ping</div></div>
  </body></html>`;
}

function createTab(src, opts = {}) {
  const hidden = !!opts.hidden;
  const hash = opts.hash || '#inbox/FMfcgzThreadAAA111';
  const store = opts.store || { data: {} };
  const stats = {
    qsa: 0,
    qs: 0,
    rect: 0,
    mo: 0,
    clicks: 0,
    gmGet: 0,
    gmSet: 0,
  };
  const dom = new JSDOM(opts.html || gmailHtml(opts.gmail), {
    url: 'https://mail.google.com/mail/u/0/' + hash,
    pretendToBeVisual: true,
    runScripts: 'outside-only',
  });
  const { window } = dom;
  let hiddenFlag = hidden;

  Object.defineProperty(window.document, 'hidden', {
    configurable: true,
    get: () => hiddenFlag,
  });
  Object.defineProperty(window.document, 'visibilityState', {
    configurable: true,
    get: () => (hiddenFlag ? 'hidden' : 'visible'),
  });

  window.HTMLElement.prototype.getBoundingClientRect = function getBoundingClientRect() {
    stats.rect += 1;
    if (this.getAttribute && this.getAttribute('data-ss-hidden-subject') === '1') {
      return { x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 0, height: 0, toJSON() {} };
    }
    if (this.matches && this.matches('h2.hP')) {
      return { x: 20, y: 80, top: 80, left: 20, bottom: 104, right: 420, width: 400, height: 24, toJSON() {} };
    }
    return { x: 0, y: 0, top: 10, left: 10, bottom: 42, right: 110, width: 100, height: 32, toJSON() {} };
  };

  const origQsa = window.Document.prototype.querySelectorAll;
  window.Document.prototype.querySelectorAll = function querySelectorAll(...args) {
    stats.qsa += 1;
    return origQsa.apply(this, args);
  };
  const origQs = window.Document.prototype.querySelector;
  window.Document.prototype.querySelector = function querySelector(...args) {
    stats.qs += 1;
    return origQs.apply(this, args);
  };
  const origElQsa = window.Element.prototype.querySelectorAll;
  window.Element.prototype.querySelectorAll = function querySelectorAll(...args) {
    stats.qsa += 1;
    return origElQsa.apply(this, args);
  };

  const OrigMO = window.MutationObserver;
  window.MutationObserver = class extends OrigMO {
    constructor(cb) {
      super((records, obs) => {
        stats.mo += 1;
        cb(records, obs);
      });
    }
  };

  window.GM_getValue = (key, fallback) => {
    stats.gmGet += 1;
    return Object.prototype.hasOwnProperty.call(store.data, key) ? store.data[key] : fallback;
  };
  window.GM_setValue = (key, value) => {
    stats.gmSet += 1;
    store.data[key] = value;
  };

  window.document.addEventListener('click', (ev) => {
    const chip = ev.target && ev.target.closest && ev.target.closest('span.adx, [aria-label*="older message" i]');
    if (!chip) return;
    stats.clicks += 1;
    if (opts.onExpand) opts.onExpand(window, chip, stats);
  }, true);

  window.eval(src);

  return {
    dom,
    window,
    stats,
    store,
    setHidden(next) {
      hiddenFlag = !!next;
      window.document.dispatchEvent(new window.Event('visibilitychange'));
    },
    snapshot() {
      return { ...stats };
    },
    resetStats() {
      stats.qsa = 0;
      stats.qs = 0;
      stats.rect = 0;
      stats.mo = 0;
      stats.clicks = 0;
      stats.gmGet = 0;
      stats.gmSet = 0;
    },
    close() {
      hiddenFlag = true;
      try { window.document.dispatchEvent(new window.Event('visibilitychange')); } catch (_) { /* ignore */ }
      window.close();
    },
  };
}

function defaultExpand(window, chip) {
  chip.setAttribute('aria-expanded', 'true');
  chip.remove();
  const main = window.document.querySelector('.nH');
  for (let i = 0; i < 8; i++) {
    const msg = window.document.createElement('div');
    msg.className = 'h7';
    msg.innerHTML = `<div class="adn ads"><div class="ii gt"><div class="a3s">expanded ${i}</div></div></div>`;
    main.appendChild(msg);
  }
}

function floodInbox(window, n) {
  const tbody = window.document.querySelector('tbody');
  const chat = window.document.getElementById('chat');
  for (let i = 0; i < n; i++) {
    const tr = window.document.createElement('tr');
    tr.className = 'zA';
    tr.innerHTML = `<td>live row ${i}</td>`;
    tbody.appendChild(tr);
    const ping = window.document.createElement('div');
    ping.className = 'chat-row';
    ping.textContent = 'ping ' + i;
    chat.appendChild(ping);
    const btn = window.document.createElement('div');
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-label', 'Noise ' + i);
    window.document.querySelector('[role="banner"]').appendChild(btn);
  }
}

function floodLargeThread(window, messageCount) {
  const main = window.document.querySelector('.nH');
  for (let i = 0; i < messageCount; i++) {
    const msg = window.document.createElement('div');
    msg.className = 'h7';
    msg.innerHTML =
      `<div class="adn ads"><div class="kv">hdr ${i}</div>` +
      `<div class="ii gt"><div class="a3s">${'Long body '.repeat(40)} ${i}</div></div></div>`;
    main.appendChild(msg);
    const body = msg.querySelector('.a3s');
    body.appendChild(window.document.createTextNode(' extra'));
  }
}

function injectForeignUi(window) {
  const subject = window.document.querySelector('h2.hP');
  const wrap = window.document.createElement('span');
  wrap.className = 'hwy-mc-wrap';
  wrap.setAttribute('data-hwy-mc', '123456');
  wrap.textContent = 'MC 123456';
  subject.appendChild(window.document.createTextNode(' '));
  subject.appendChild(wrap);

  const bar = window.document.createElement('div');
  bar.id = 'ss-intel-bar';
  bar.innerHTML = '<div class="ss-intel-card" data-ss-mc="123456">Highway card</div>';
  window.document.querySelector('[role="main"]').appendChild(bar);

  const dat = window.document.createElement('button');
  dat.id = 'ss-dat-rates-btn';
  dat.setAttribute('data-ss-version', '2026.50.2.28');
  dat.textContent = 'DAT';
  window.document.querySelector('[role="banner"]').appendChild(dat);
}

async function settle(ms = 450) {
  await wait(ms);
}

// ---------------------------------------------------------------------------
// Feature parity
// ---------------------------------------------------------------------------

await test('userscript header stays Tampermonkey-compatible and version is 1.3.2', () => {
  assert(/@name\s+Gmail expand threads and Alvys loads/.test(NEW_SRC), 'name changed');
  assert(/@namespace\s+shipsierra/.test(NEW_SRC), 'namespace changed');
  assert(/@match\s+https:\/\/mail\.google\.com\/\*/.test(NEW_SRC), 'match changed');
  assert(/@grant\s+GM_getValue/.test(NEW_SRC) && /@grant\s+GM_setValue/.test(NEW_SRC), 'grants changed');
  assert(/@version\s+1\.3\.2/.test(NEW_SRC), 'version not bumped');
  assert(!/@version\s+1\.3\.1/.test(NEW_SRC), 'old version still present');
});

await test('expands Gmail span.adx older-messages chip', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 27, messages: 2 } });
  await settle();
  assert(tab.stats.clicks >= 1, 'chip was not clicked');
  assert(!tab.window.document.querySelector('span.adx'), 'chip still present after expand');
  tab.close();
});

await test('fallback clicks role=button older message control', async () => {
  const html = gmailHtml({ older: 0, messages: 1 }).replace(
    '<h2 class="hP">',
    '<div role="button" aria-label="12 older messages">12 older messages</div><h2 class="hP">'
  );
  const tab = createTab(NEW_SRC, { html, onExpand: defaultExpand });
  await settle();
  assert(tab.stats.clicks >= 1, 'fallback expand control was not clicked');
  tab.close();
});

await test('does not click an already expanded chip', async () => {
  const html = gmailHtml({ older: 9 }).replace(
    'aria-label="9 older messages"',
    'aria-label="9 older messages" aria-expanded="true"'
  );
  const tab = createTab(NEW_SRC, { html, onExpand: defaultExpand });
  await settle();
  assert(tab.stats.clicks === 0, 'expanded chip was clicked');
  tab.close();
});

await test('links a 100xxxx load number in the open subject to Alvys', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand });
  await settle();
  const link = tab.window.document.querySelector('h2.hP a[data-ss-load="1005478"]');
  assert(link, 'Alvys link missing');
  assert(link.href === 'https://app.alvys.com/#/loads/1005478', 'wrong href: ' + link.href);
  assert(link.target === '_blank', 'target');
  assert(link.rel === 'noopener noreferrer', 'rel');
  assert(link.textContent === '1005478', 'link text');
  tab.close();
});

await test('does not link numbers that are not 100xxxx loads', async () => {
  const tab = createTab(NEW_SRC, {
    onExpand: defaultExpand,
    gmail: { subject: 'Invoice 2005478 and 10012 and 9999999', older: 0 },
  });
  await settle();
  assert(!tab.window.document.querySelector('a[data-ss-load]'), 'unexpected load link');
  tab.close();
});

await test('restores the Alvys link after Gmail redraws the subject', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  const subject = tab.window.document.querySelector('h2.hP');
  subject.textContent = 'Rate confirmation 1005478 Chicago to Dallas';
  await settle(200);
  const link = tab.window.document.querySelector('h2.hP a[data-ss-load="1005478"]');
  assert(link, 'link was not restored after redraw');
  tab.close();
});

await test('remembers the load for the thread and restores from GM storage', async () => {
  const store = { data: {} };
  const tab1 = createTab(NEW_SRC, { store, onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  tab1.close();
  const saved = store.data['ss-alvys-load-links'];
  assert(saved && saved.items, 'memory not written');
  const tab2 = createTab(NEW_SRC, {
    store,
    onExpand: defaultExpand,
    gmail: { older: 0, subject: 'Rate confirmation 1005478 Chicago to Dallas' },
  });
  await settle();
  assert(tab2.window.document.querySelector('a[data-ss-load="1005478"]'), 'memory restore failed');
  tab2.close();
});

await test('ignores a tiny/hidden subject header', async () => {
  const html = gmailHtml({ older: 0 }).replace('<h2 class="hP">', '<h2 class="hP" data-ss-hidden-subject="1">');
  const tab = createTab(NEW_SRC, { html, onExpand: defaultExpand });
  await settle();
  assert(!tab.window.document.querySelector('a[data-ss-load]'), 'hidden subject was linked');
  tab.close();
});

await test('hashchange to a new thread links the new subject', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  tab.window.location.hash = '#inbox/FMfcgzThreadBBB222';
  const subject = tab.window.document.querySelector('h2.hP');
  subject.textContent = 'Pickup 1008888 Atlanta';
  tab.window.dispatchEvent(new tab.window.HashChangeEvent('hashchange'));
  await settle(700);
  const link = tab.window.document.querySelector('a[data-ss-load="1008888"]');
  assert(link, 'new thread subject was not linked');
  tab.close();
});

await test('cooldown prevents immediate re-click of the same chip', async () => {
  let clicks = 0;
  const tab = createTab(NEW_SRC, {
    gmail: { older: 4, messages: 1 },
    onExpand: () => { clicks += 1; },
  });
  await settle(200);
  const first = tab.stats.clicks;
  floodInbox(tab.window, 5);
  await settle(200);
  assert(first >= 1, 'first click missing');
  assert(tab.stats.clicks === first, `re-clicked during cooldown: ${tab.stats.clicks}`);
  tab.close();
});

// ---------------------------------------------------------------------------
// Hidden / background tabs
// ---------------------------------------------------------------------------

await test('background tab stays idle and does not expand or link', async () => {
  const tab = createTab(NEW_SRC, { hidden: true, onExpand: defaultExpand });
  await settle(500);
  floodInbox(tab.window, 50);
  floodLargeThread(tab.window, 60);
  await settle(300);
  assert(tab.stats.clicks === 0, 'hidden tab clicked expand');
  assert(!tab.window.document.querySelector('a[data-ss-load]'), 'hidden tab linked a load');
  const before = tab.snapshot();
  floodInbox(tab.window, 40);
  await settle(200);
  assert(tab.stats.qsa === before.qsa, `hidden tab kept scanning: qsa ${before.qsa} -> ${tab.stats.qsa}`);
  assert(tab.stats.mo === 0, 'hidden tab MutationObserver still firing: ' + tab.stats.mo);
  tab.close();
  return `hidden qsa=${before.qsa} mo=${tab.stats.mo}`;
});

await test('tab catches up after becoming visible', async () => {
  const tab = createTab(NEW_SRC, { hidden: true, onExpand: defaultExpand });
  await settle(300);
  assert(tab.stats.clicks === 0, 'should start idle');
  tab.setHidden(false);
  await settle(500);
  assert(tab.stats.clicks >= 1, 'did not expand after focus');
  assert(tab.window.document.querySelector('a[data-ss-load="1005478"]'), 'did not link after focus');
  tab.close();
});

await test('visible tab goes idle when hidden and does not resume scanning', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  tab.setHidden(true);
  tab.resetStats();
  floodInbox(tab.window, 80);
  floodLargeThread(tab.window, 60);
  await settle(250);
  assert(tab.stats.qsa === 0, 'hidden after visible still scanned: ' + tab.stats.qsa);
  assert(tab.stats.mo === 0, 'observer still active while hidden');
  tab.close();
});

// ---------------------------------------------------------------------------
// Cross-script isolation
// ---------------------------------------------------------------------------

await test('does not rewrite Highway/DAT nodes and keeps the Alvys link', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  injectForeignUi(tab.window);
  await settle(200);
  const wrap = tab.window.document.querySelector('.hwy-mc-wrap');
  assert(wrap && wrap.textContent === 'MC 123456', 'Highway wrap was rewritten');
  assert(!wrap.querySelector('a[data-ss-load]'), 'Alvys link injected into Highway wrap');
  assert(tab.window.document.querySelector('#ss-intel-bar'), 'intel bar missing');
  assert(tab.window.document.querySelector('#ss-dat-rates-btn'), 'DAT button missing');
  assert(tab.window.document.querySelector('h2.hP a[data-ss-load="1005478"]'), 'Alvys link lost after foreign UI');
  tab.close();
});

await test('foreign UI mutations do not cause unbounded rescans', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  tab.resetStats();
  for (let i = 0; i < 40; i++) {
    const bar = tab.window.document.getElementById('ss-intel-bar') || (() => {
      const el = tab.window.document.createElement('div');
      el.id = 'ss-intel-bar';
      tab.window.document.body.appendChild(el);
      return el;
    })();
    const card = tab.window.document.createElement('div');
    card.className = 'ss-intel-card';
    card.textContent = 'update ' + i;
    bar.appendChild(card);
    const dat = tab.window.document.getElementById('ss-dat-rates-btn') || (() => {
      const el = tab.window.document.createElement('button');
      el.id = 'ss-dat-rates-btn';
      tab.window.document.body.appendChild(el);
      return el;
    })();
    dat.textContent = 'DAT ' + i;
  }
  await settle(200);
  const neu = tab.snapshot();
  tab.close();

  const old = createTab(OLD_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  old.resetStats();
  for (let i = 0; i < 40; i++) {
    const bar = old.window.document.getElementById('ss-intel-bar') || (() => {
      const el = old.window.document.createElement('div');
      el.id = 'ss-intel-bar';
      old.window.document.body.appendChild(el);
      return el;
    })();
    const card = old.window.document.createElement('div');
    card.className = 'ss-intel-card';
    card.textContent = 'update ' + i;
    bar.appendChild(card);
  }
  await settle(200);
  const prev = old.snapshot();
  old.close();
  assert(neu.qsa < prev.qsa, `expected fewer scans than v1.3.1, new=${neu.qsa} old=${prev.qsa}`);
  return `foreign-ui qsa v1.3.1=${prev.qsa} v1.3.2=${neu.qsa}`;
});

await test('subject can hold both a Highway MC wrap and an Alvys load link', async () => {
  const tab = createTab(NEW_SRC, {
    onExpand: defaultExpand,
    gmail: { older: 0, subject: 'Load 1005478 MC 123456' },
  });
  await settle();
  const subject = tab.window.document.querySelector('h2.hP');
  const wrap = tab.window.document.createElement('span');
  wrap.className = 'hwy-mc-wrap';
  wrap.textContent = 'MC 123456';
  subject.appendChild(tab.window.document.createTextNode(' '));
  subject.appendChild(wrap);
  await settle(200);
  assert(subject.querySelector('a[data-ss-load="1005478"]'), 'load link missing beside MC wrap');
  assert(subject.querySelector('.hwy-mc-wrap').textContent === 'MC 123456', 'MC wrap changed');
  tab.close();
});

// ---------------------------------------------------------------------------
// Stress: inbox noise, 60-message threads, 30 tabs, loop detection
// ---------------------------------------------------------------------------

async function measureFlood(src, kind) {
  const tab = createTab(src, { onExpand: defaultExpand, gmail: { older: 0, messages: 4 } });
  await settle();
  tab.resetStats();
  const t0 = performance.now();
  const waves = 8;
  for (let w = 0; w < waves; w++) {
    if (kind === 'inbox') floodInbox(tab.window, 40);
    if (kind === 'thread60') floodLargeThread(tab.window, 60);
    await wait(90);
  }
  await settle(120);
  const elapsed = performance.now() - t0;
  const snap = tab.snapshot();
  const linked = !!tab.window.document.querySelector('a[data-ss-load="1005478"]');
  tab.close();
  return { ...snap, elapsed, linked, waves };
}

await test('inbox mutation flood does far less DOM work than v1.3.1', async () => {
  const prev = await measureFlood(OLD_SRC, 'inbox');
  const neu = await measureFlood(NEW_SRC, 'inbox');
  assert(neu.linked, 'new script lost the subject link');
  assert(neu.qsa < prev.qsa, `inbox qsa not reduced old=${prev.qsa} new=${neu.qsa}`);
  assert(neu.qsa <= 4, `inbox scans should stay near idle, got ${neu.qsa}`);
  return `inbox waves=${neu.waves} qsa ${prev.qsa} -> ${neu.qsa}; rect ${prev.rect} -> ${neu.rect}; mo ${prev.mo} -> ${neu.mo}`;
});

await test('60-message thread mutation flood stays bounded and keeps the link', async () => {
  const prev = await measureFlood(OLD_SRC, 'thread60');
  const neu = await measureFlood(NEW_SRC, 'thread60');
  assert(neu.linked, 'link lost on 60-message thread');
  assert(neu.qsa < prev.qsa, `60-msg qsa old=${prev.qsa} new=${neu.qsa}`);
  assert(neu.qsa < 40, `60-msg scan count too high: ${neu.qsa}`);
  return `60-msg waves=${neu.waves} qsa ${prev.qsa} -> ${neu.qsa}; rect ${prev.rect} -> ${neu.rect}; mo ${prev.mo} -> ${neu.mo}; ${neu.elapsed.toFixed(1)}ms`;
});

await test('expanding a 58-message thread still clicks once and stays fast', async () => {
  const tab = createTab(NEW_SRC, {
    onExpand: (window, chip) => {
      chip.remove();
      floodLargeThread(window, 58);
    },
    gmail: { older: 58, messages: 2 },
  });
  const t0 = performance.now();
  await settle(500);
  const elapsed = performance.now() - t0;
  assert(tab.stats.clicks === 1, 'expected one expand click, got ' + tab.stats.clicks);
  assert(tab.window.document.querySelectorAll('.h7').length >= 58, 'thread did not expand');
  assert(tab.window.document.querySelector('a[data-ss-load="1005478"]'), 'link missing after large expand');
  const qsa = tab.stats.qsa;
  tab.close();
  assert(elapsed < 1500, 'large expand hung: ' + elapsed);
  return `clicks=1 qsa=${qsa} ${elapsed.toFixed(1)}ms`;
});

await test('30-tab equivalent: 29 hidden tabs stay idle, visible tab still works', async () => {
  const tabs = [];
  const t0 = performance.now();
  for (let i = 0; i < 30; i++) {
    tabs.push(createTab(NEW_SRC, {
      hidden: i !== 0,
      onExpand: defaultExpand,
      hash: '#inbox/FMfcgzThread' + String(i).padStart(3, '0'),
      gmail: { older: 12, messages: 3, inboxRows: 30 },
    }));
  }
  await settle(500);
  for (let i = 0; i < 30; i++) {
    floodInbox(tabs[i].window, 25);
    floodLargeThread(tabs[i].window, 50);
  }
  await settle(300);
  const visible = tabs[0];
  assert(visible.stats.clicks >= 1, 'visible tab did not expand');
  assert(visible.window.document.querySelector('a[data-ss-load]'), 'visible tab did not link');
  let hiddenQsa = 0;
  let hiddenClicks = 0;
  let hiddenMo = 0;
  for (let i = 1; i < 30; i++) {
    hiddenQsa += tabs[i].stats.qsa;
    hiddenClicks += tabs[i].stats.clicks;
    hiddenMo += tabs[i].stats.mo;
    assert(!tabs[i].window.document.querySelector('a[data-ss-load]'), 'hidden tab linked');
  }
  assert(hiddenClicks === 0, 'hidden tabs clicked');
  assert(hiddenMo === 0, 'hidden tabs observer fired: ' + hiddenMo);
  assert(hiddenQsa === 0, 'hidden tabs scanned DOM: ' + hiddenQsa);
  const elapsed = performance.now() - t0;
  tabs.forEach((t) => t.close());
  return `30 tabs ${elapsed.toFixed(1)}ms; visible qsa=${visible.stats.qsa}; hidden qsa=${hiddenQsa}`;
});

await test('rapid mutations cannot create an infinite observer/schedule loop', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  tab.resetStats();
  const start = Date.now();
  let bursts = 0;
  while (Date.now() - start < 1200) {
    floodInbox(tab.window, 8);
    floodLargeThread(tab.window, 4);
    bursts += 1;
    await wait(10);
  }
  await settle(200);
  const snap = tab.snapshot();
  tab.close();
  assert(snap.mo < bursts * 20, `observer ran away: mo=${snap.mo} bursts=${bursts}`);
  assert(snap.qsa < 80, `scans ran away: qsa=${snap.qsa}`);
  return `bursts=${bursts} mo=${snap.mo} qsa=${snap.qsa} rect=${snap.rect}`;
});

await test('restore cap stops a redraw fight from spinning', async () => {
  const tab = createTab(NEW_SRC, { onExpand: defaultExpand, gmail: { older: 0 } });
  await settle();
  const subject = tab.window.document.querySelector('h2.hP');
  let writes = 0;
  const start = Date.now();
  while (Date.now() - start < 900) {
    subject.textContent = 'Rate confirmation 1005478 Chicago to Dallas';
    writes += 1;
    await wait(20);
  }
  await settle(200);
  const links = tab.window.document.querySelectorAll('a[data-ss-load]').length;
  tab.close();
  assert(links <= 1, 'duplicate links after redraw fight');
  return `redraws=${writes} links=${links}`;
});

await test('v1.3.1 vs v1.3.2 CPU-work comparison summary', async () => {
  const kinds = ['inbox', 'thread60'];
  const lines = [];
  for (const kind of kinds) {
    const prev = await measureFlood(OLD_SRC, kind);
    const neu = await measureFlood(NEW_SRC, kind);
    lines.push(`${kind}: qsa ${prev.qsa}->${neu.qsa}, rect ${prev.rect}->${neu.rect}, mo ${prev.mo}->${neu.mo}`);
  }
  return lines.join(' | ');
});

console.log('\n' + results.filter((r) => r.ok).length + '/' + results.length + ' passed');
if (failed) {
  console.error(failed + ' failed');
  process.exit(1);
}
