/*
 * CreditLens — references.js
 * Renders references, evidence-to-rule mapping, verification status, and the
 * contribution table from model-data.js and the site config in main.js.
 */
(function () {
  'use strict';
  var E = window.CreditLensEngine, M = E.MODEL, CL = window.CL, h = CL.h;
  function $(id) { return document.getElementById(id); }
  var TYPE = { law: 'Law', regulation: 'Regulation', guideline: 'Guideline / principles', standard: 'Standard / framework', empirical: 'Empirical study', scholarly: 'Scholarly analysis' };
  var STATUS = { checked: 'Located online (AI-assisted); group to confirm passage', pending: 'PENDING VERIFICATION' };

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
        h('span', { class: 'tag ' + (s.verification === 'checked' ? 'green' : 'pending') }, STATUS[s.verification]), ' ',
        h('span', { class: 'small muted' }, 'Cited by ' + citing(s.id).length + ' rules'))));
  });

  /* Type summary */
  var counts = {}; M.SOURCES.forEach(function (s) { counts[s.type] = (counts[s.type] || 0) + 1; });
  $('typeSummary').appendChild(h('p', { class: 'small muted' }, 'Registry composition: ' + Object.keys(counts).map(function (k) { return counts[k] + ' ' + TYPE[k].toLowerCase(); }).join(', ') + ' — ' + M.SOURCES.length + ' sources in total; ' +
    M.SOURCES.filter(function (s) { return /Philippines/.test(s.jurisdiction); }).length + ' Philippine.'));

  /* Mapping */
  $('mappingTable').appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Evidence to rule mapping' },
    h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Source'), h('th', { scope: 'col' }, 'Relevant section'), h('th', { scope: 'col' }, 'What the evidence supports'), h('th', { scope: 'col' }, 'Rules / interactions citing it'))),
      h('tbody', null, M.SOURCES.map(function (s) {
        var ids = citing(s.id), links = [];
        ids.forEach(function (id, i) { if (i) links.push(', '); links.push(ruleLink(id)); });
        return h('tr', null, h('th', { scope: 'row' }, h('a', { href: '#' + s.id, class: 'mono' }, s.id), h('div', { class: 'small' }, s.apa.split('.').slice(0, 2).join('.') + '.')),
          h('td', { class: 'small' }, s.section), h('td', { class: 'small' }, s.supports), h('td', { class: 'small' }, links.length ? links : 'Context only (not cited by a rule)'));
      })))));

  /* Verification */
  $('verificationTable').appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Verification status' },
    h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'ID'), h('th', { scope: 'col' }, 'Type'), h('th', { scope: 'col' }, 'Development status'), h('th', { scope: 'col' }, 'Verified by (group)'), h('th', { scope: 'col' }, 'Date verified'))),
      h('tbody', null, M.SOURCES.map(function (s) {
        return h('tr', null, h('th', { scope: 'row', class: 'mono' }, s.id), h('td', null, TYPE[s.type]),
          h('td', null, h('span', { class: 'tag ' + (s.verification === 'checked' ? 'green' : 'pending') }, STATUS[s.verification])),
          h('td', null, h('span', { class: 'placeholder' }, '[Member]')), h('td', null, h('span', { class: 'placeholder' }, '[Date]')));
      })))));
  var nChecked = M.SOURCES.filter(function (s) { return s.verification === 'checked'; }).length;
  $('verificationTable').appendChild(h('p', { class: 'small' }, nChecked + ' of ' + M.SOURCES.length + ' sources located online during development; ' + (M.SOURCES.length - nChecked) + ' pending verification; 0 verified by the group.'));

  /* Contributions */
  $('contribTable').appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Group contributions' },
    h('table', null,
      h('caption', null, 'Member contributions'),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Member'), h('th', { scope: 'col' }, 'Proposed responsibilities'), h('th', { scope: 'col' }, 'Actual contributions'))),
      h('tbody', null, CL.CONFIG.members.map(function (m) {
        return h('tr', null, h('th', { scope: 'row' }, h('span', { class: /^\[/.test(m.name) ? 'placeholder' : null }, m.name)), h('td', null, m.proposedRole),
          h('td', null, h('span', { class: /^\[/.test(m.actualContributions) ? 'placeholder' : null }, m.actualContributions)));
      })))));

  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
