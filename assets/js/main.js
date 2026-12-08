/*
 * CreditLens — main.js
 * Shared site runtime: SITE CONFIG (edit group details here), safe DOM helper,
 * header/footer, theme toggle, mobile navigation, print preparation.
 */
(function () {
  'use strict';

  /* ===================================================================
   * SITE CONFIGURATION — EDIT THIS BLOCK WITH YOUR GROUP'S REAL DETAILS
   * Nothing here is invented: every value below is a clearly marked
   * placeholder until the group supplies it.
   * =================================================================== */
  var CONFIG = {
    groupName: 'Isko-Iska.Technology',
    submittedTo: { name: 'Dr. Reinald Adrian Pugoy', unit: 'Faculty of Information and Communication Studies' },
    // Full names of ALL participating members (4–5). Replace placeholders.
    members: [
      { name: 'Asgar, Acsan M.', proposedRole: 'Project coordination; system architecture; rule-engine integration', actualContributions: '[To be completed by the group]' },
      { name: 'Diana, Jeffrey A.', proposedRole: 'Equity and financial inclusion research; algorithmic fairness rules', actualContributions: '[To be completed by the group]' },
      { name: 'Ponce, Billy Jan C.', proposedRole: 'Governance, privacy, cybersecurity, and legal research', actualContributions: '[To be completed by the group]' },
      { name: 'Ramal, Jenevive T.', proposedRole: 'Computing sustainability research; model validation', actualContributions: '[To be completed by the group]' },
      { name: 'Tomenio, Deniel S.', proposedRole: 'UI/UX; documentation; presentation and video coordination', actualContributions: '[To be completed by the group]' }
    ],
    // YouTube video ID only (the part after "v=" or after "youtu.be/"), e.g. 'dQw4w9WgXcQ'.
    // Leave empty until the public/unlisted video is uploaded.
    youtubeId: '',
    repositoryUrl: '', // e.g. 'https://github.com/<user>/is201-creditlens-ethics-simulator'
    lastUpdated: '2026-11-25'
  };

  /* ------------------------------------------------------------------ */
  /* Safe DOM helper — never uses innerHTML with data                    */
  /* h('div', {class:'x', on:{click:fn}, attrs:{...}}, 'text', childEl) */
  /* ------------------------------------------------------------------ */
  function h(tag, props) {
    var isSvg = /^(svg|g|path|circle|line|polygon|polyline|rect|text|title|desc|tspan)$/.test(tag);
    var el = isSvg ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') el.setAttribute('class', v);
      else if (k === 'text') el.textContent = v;
      else if (k === 'on') Object.keys(v).forEach(function (ev) { el.addEventListener(ev, v[ev]); });
      else if (k === 'style' && typeof v === 'object') Object.keys(v).forEach(function (s) { el.style.setProperty(s.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }), v[s]); });
      else if (k === 'dataset') Object.keys(v).forEach(function (d) { el.dataset[d] = v[d]; });
      else el.setAttribute(k, v === true ? '' : String(v));
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function signed(n) { n = Math.round(n * 10) / 10; return (n > 0 ? '+' : (n < 0 ? '−' : '±')) + Math.abs(n); }

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('creditlens-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('creditlens-' + k, JSON.stringify(v)); } catch (e) { /* storage optional */ } },
    remove: function (k) { try { localStorage.removeItem('creditlens-' + k); } catch (e) { /* noop */ } }
  };

  function download(filename, content, type) {
    var blob = new Blob([content], { type: type || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: filename });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ------------------------------------------------------------------ */
  /* Header / footer                                                     */
  /* ------------------------------------------------------------------ */
  var PAGES = [
    { href: 'index.html', label: 'Home' },
    { href: 'simulator.html', label: 'Simulator' },
    { href: 'model.html', label: 'How the Model Works' },
    { href: 'references.html', label: 'References, AI Use & Contributions' }
  ];

  function renderHeader() {
    var host = document.querySelector('[data-component="header"]');
    if (!host) return;
    var path = location.pathname.split('/').pop() || 'index.html';
    var nav = h('nav', { class: 'nav', id: 'siteNav', 'aria-label': 'Primary' },
      h('ul', null, PAGES.map(function (p) {
        return h('li', null, h('a', { href: p.href, 'aria-current': path === p.href ? 'page' : null }, p.label));
      })),
      h('button', { type: 'button', class: 'icon-btn', id: 'themeToggle', 'aria-pressed': 'false', on: { click: toggleTheme } }, h('span', { 'aria-hidden': 'true' }, '◐'), h('span', { id: 'themeLabel' }, 'Dark theme')));
    var toggle = h('button', { type: 'button', class: 'icon-btn nav-toggle', 'aria-expanded': 'false', 'aria-controls': 'siteNav', on: { click: function () {
      var open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open));
    } } }, '☰ Menu');
    clear(host).appendChild(h('div', { class: 'wrap' },
      h('a', { class: 'brand', href: 'index.html' }, h('span', { class: 'up-seal', role: 'img', 'aria-label': 'University of the Philippines Open University seal' }), h('span', { class: 'brand-text' }, h('b', null, CONFIG.groupName), h('span', null, 'CreditLens · IS 201 Technology and Society Ethics Simulator'))),
      toggle, nav));
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus(); } });
    syncThemeButton();
  }

  function renderFooter() {
    var host = document.querySelector('[data-component="footer"]');
    if (!host) return;
    clear(host).appendChild(h('div', { class: 'wrap' },
      h('div', { class: 'grid' },
        h('div', null, h('img', { src: 'assets/images/upou-logo.png', alt: 'University of the Philippines Open University', class: 'footer-logo', width: 584, height: 572, loading: 'lazy' }), h('h2', null, 'CreditLens'),
          h('p', null, 'Final Group Project · IS 201 – Computer Ethics · Master of Information Systems · University of the Philippines Open University.'),
          h('p', null, 'Group: ', CONFIG.groupName),
          h('p', null, 'Submitted to: ' + CONFIG.submittedTo.name + ', ' + CONFIG.submittedTo.unit)),
        h('div', null, h('h2', null, 'Disclaimer'),
          h('p', null, 'Educational simulation using a fictional institution, fictional personas, and hypothetical weights. Not a production lending system, credit score, prediction, legal advice, or compliance assessment. Not an official UPOU service. No personal data is collected.')),
        h('div', null, h('h2', null, 'Pages'),
          h('ul', { style: { 'padding-left': '1.1rem', margin: 0 } }, PAGES.map(function (p) { return h('li', null, h('a', { href: p.href }, p.label)); })),
          h('p', { class: 'small', style: { 'margin-top': '.6rem' } }, 'Model v' + window.CREDITLENS_MODEL.META.version + ' · updated ' + CONFIG.lastUpdated)))));
  }

  /* ------------------------------------------------------------------ */
  /* Theme                                                               */
  /* ------------------------------------------------------------------ */
  function currentTheme() {
    var t = document.documentElement.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function syncThemeButton() {
    var b = document.getElementById('themeToggle'), l = document.getElementById('themeLabel');
    if (!b) return;
    var dark = currentTheme() === 'dark';
    b.setAttribute('aria-pressed', String(dark));
    l.textContent = dark ? 'Light theme' : 'Dark theme';
  }
  function toggleTheme() {
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('creditlens-theme', next); } catch (e) { /* optional */ }
    syncThemeButton();
    document.dispatchEvent(new CustomEvent('creditlens:theme'));
  }

  /* ------------------------------------------------------------------ */
  /* Print: open all <details> so collapsed content prints               */
  /* ------------------------------------------------------------------ */
  var reopened = [];
  window.addEventListener('beforeprint', function () {
    reopened = Array.prototype.filter.call(document.querySelectorAll('details'), function (d) { return !d.open; });
    reopened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () { reopened.forEach(function (d) { d.open = false; }); reopened = []; });

  window.CL = { CONFIG: CONFIG, h: h, append: append, clear: clear, signed: signed, store: store, download: download };

  /* ------------------------------------------------------------------ */
  /* Bindings used on several pages                                      */
  /* ------------------------------------------------------------------ */
  function bindConfig() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-bind="groupName"]'), function (el) { el.textContent = CONFIG.groupName; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-bind="submittedTo"]'), function (el) { el.textContent = CONFIG.submittedTo.name + ', ' + CONFIG.submittedTo.unit; });
    var list = document.getElementById('memberList');
    if (list) {
      clear(list);
      CONFIG.members.forEach(function (m) {
        var ph = /^\[/.test(m.name);
        list.appendChild(h('li', null, h('span', { class: ph ? 'placeholder' : null }, m.name)));
      });
    }
    var vf = document.getElementById('videoFrame');
    if (vf && CONFIG.youtubeId && /^[A-Za-z0-9_-]{6,20}$/.test(CONFIG.youtubeId)) {
      clear(vf).appendChild(h('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + CONFIG.youtubeId,
        title: 'CreditLens group presentation and demo (YouTube)',
        allow: 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
        allowfullscreen: true, loading: 'lazy', referrerpolicy: 'strict-origin-when-cross-origin'
      }));
    }
  }

  /* ------------------------------------------------------------------ */
  /* Home page — rendered from model-data.js (single source of truth)    */
  /* ------------------------------------------------------------------ */
  function renderHome() {
    var E = window.CreditLensEngine, M = window.CREDITLENS_MODEL;
    if (!E || !document.body.classList.contains('page-home')) return;
    var tb = document.getElementById('stakeTable');
    if (tb) {
      M.STAKEHOLDERS.forEach(function (s) {
        var n = E.RULES.concat(E.BRANCHES).filter(function (r) { return r.stakeholders.indexOf(s.id) !== -1; }).length;
        tb.appendChild(h('tr', null, h('th', { scope: 'row' }, s.name), h('td', null, s.interest), h('td', null, s.rights.join('; ')), h('td', { class: 'num' }, String(n))));
      });
    }
    var dc = document.getElementById('dimensionCards');
    if (dc) {
      var desc = {
        EQ: 'Financial Inclusion and Algorithmic Fairness indicators; rules on thin-file exclusion, proxy discrimination, inclusive thresholds, and who bears model errors.',
        GOVC: 'Governance and Accountability, Credit Risk Management, and Operational Efficiency indicators; rules on explainability, audits, human oversight, appeals, and consumer protection.',
        SUSC: 'Computing Sustainability indicator; rules on model complexity, data volume, monitoring load, retraining frequency, and lower-carbon computing (never zero impact).'
      };
      var tints = { EQ: 'tint-maroon', GOVC: 'tint-navy', SUSC: 'tint-green' };
      ['EQ', 'GOVC', 'SUSC'].forEach(function (c) {
        var n = E.RULES.filter(function (r) { return r.concepts.indexOf(c) !== -1; }).length + E.BRANCHES.filter(function (b) { return b.concepts.indexOf(c) !== -1; }).length;
        dc.appendChild(h('div', { class: 'card ' + tints[c] }, h('div', { class: 'stat' }, String(n)), h('p', { class: 'small muted' }, 'rules and interaction branches apply this dimension'), h('h3', null, M.CONCEPTS[c].label), h('p', null, desc[c])));
      });
      var others = Object.keys(M.CONCEPTS).filter(function (c) { return !M.CONCEPTS[c].required; });
      dc.appendChild(h('div', { class: 'card tint-gold' }, h('h3', null, 'Additional dimensions applied'), h('ul', null, others.map(function (c) {
        var n = E.RULES.filter(function (r) { return r.concepts.indexOf(c) !== -1; }).length + E.BRANCHES.filter(function (b) { return b.concepts.indexOf(c) !== -1; }).length;
        return h('li', null, M.CONCEPTS[c].label + ' — ' + n + ' rules');
      })), h('p', { class: 'small muted' }, 'Ethical frameworks (utilitarian, deontological, rights-based, justice, virtue) are mapped to every rule.')));
    }
  }

  function init() { renderHeader(); renderFooter(); bindConfig(); renderHome(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
