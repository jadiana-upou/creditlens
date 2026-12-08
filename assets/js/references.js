/*
 * CreditLens — references.js
 * Renders the reference list and the contribution table from model-data.js and the site config in main.js.
 */
(function () {
  'use strict';
  var E = window.CreditLensEngine, M = E.MODEL, CL = window.CL, h = CL.h;
  function $(id) { return document.getElementById(id); }
  var TYPE = { law: 'Law', regulation: 'Regulation', guideline: 'Guideline / principles', standard: 'Standard / framework', empirical: 'Empirical study', scholarly: 'Scholarly analysis' };

  function citing(id) {
    return E.RULES.filter(function (r) { return r.sources.indexOf(id) !== -1; }).map(function (r) { return r.id; })
      .concat(E.BRANCHES.filter(function (b) { return b.sources.indexOf(id) !== -1; }).map(function (b) { return b.id; }));
  }
  function ruleLink(id) { return h('a', { href: /^INT/.test(id) ? 'model.html#' + id.slice(0, 6) : 'model.html#' + id, class: 'mono' }, id); }

  /* Reference list (alphabetical by APA entry) */
  var sorted = M.SOURCES.slice().sort(function (a, b) { return a.apa.localeCompare(b.apa); });
  var list = $('refList');
  sorted.forEach(function (s) {
    list.appendChild(h('li', { id: s.id, class: 'ref-item' },
      h('p', { class: 'ref-apa' }, s.apa, ' ', h('a', { href: s.url, rel: 'noopener', target: '_blank' }, s.url, h('span', { class: 'visually-hidden' }, ' (opens in a new tab)'))),
      h('p', { class: 'ref-meta' },
        h('span', { class: 'tag' }, s.id), ' ', h('span', { class: 'tag' }, TYPE[s.type]), ' ', h('span', { class: 'tag' }, s.jurisdiction), ' ',
        h('span', { class: 'small muted' }, 'Cited by ' + citing(s.id).length + ' rules'))));
  });

  /* Contributions */
  $('contribTable').appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Group contributions' },
    h('table', null,
      h('caption', null, 'Member contributions'),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Member'), h('th', { scope: 'col' }, 'Contributions'))),
      h('tbody', null, CL.CONFIG.members.map(function (m) {
        return h('tr', null, h('th', { scope: 'row' }, h('span', { class: /^\[/.test(m.name) ? 'placeholder' : null }, m.name)), h('td', null, m.contribution));
      })))));

  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
