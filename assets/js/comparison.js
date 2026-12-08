/*
 * CreditLens — comparison.js
 * Side-by-side comparison of two saved hypothetical policies. Explains every
 * score difference deterministically. Never recommends a policy.
 */
(function () {
  'use strict';
  var E = window.CreditLensEngine, M = E.MODEL, CL = window.CL, h = CL.h, clear = CL.clear, signed = CL.signed;
  var IND = {}; M.INDICATORS.forEach(function (i) { IND[i.id] = i; });
  var VAR = {}; M.VARIABLES.forEach(function (v) { VAR[v.id] = v; });
  function opt(vid, oid) { return VAR[vid].options.filter(function (o) { return o.id === oid; })[0]; }

  function load(slot) {
    var p = CL.store.get('policy' + slot, null);
    return p && p.config && E.validateConfiguration(p.config).valid ? p : null;
  }

  function policyBox(slot, p, onLoad) {
    return h('div', { class: 'policy-box ' + slot.toLowerCase() },
      h('h4', { style: { margin: 0 } }, 'Policy ' + slot + ': ' + p.name),
      h('ol', null, M.VARIABLES.map(function (v) { return h('li', null, v.name + ': ', h('strong', null, p.config[v.id] + ' — ' + opt(v.id, p.config[v.id]).short)); })),
      h('div', { class: 'btn-row', style: { marginTop: '.5rem' } },
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', on: { click: onLoad } }, 'Load into simulator'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', on: { click: function () { CL.store.remove('policy' + slot); document.dispatchEvent(new CustomEvent('creditlens:rerender')); } } }, 'Clear')));
  }

  function causeText(c) {
    if (c.kind === 'decision') {
      return VAR[c.variable].name + ' changed ' + c.from + ' → ' + c.to + ' (' + opt(c.variable, c.from).short + ' → ' + opt(c.variable, c.to).short + ')';
    }
    var b = E.RULE_INDEX[c.id];
    return 'Interaction ' + c.id + ' (' + b.label + ') active only in Policy ' + c.active;
  }

  function render(host, sens) {
    clear(host);
    var A = load('A'), B = load('B');
    if (!A || !B) {
      host.appendChild(h('div', { class: 'empty-state' },
        h('p', null, h('strong', null, 'Save two configurations to compare them.')),
        h('p', { class: 'small' }, 'Set up a policy, press “Save as Policy A”; change decisions (or choose another preset), then press “Save as Policy B”.'),
        h('p', { class: 'small' }, 'Saved: Policy A — ' + (A ? A.name : 'none') + ' · Policy B — ' + (B ? B.name : 'none'))));
      if (A || B) host.appendChild(h('div', { class: 'compare-grid', style: { marginTop: '1rem' } }, A ? policyBox('A', A, loader(A)) : null, B ? policyBox('B', B, loader(B)) : null));
      return;
    }
    var cmp = E.comparePolicies(A.config, B.config, sens);

    host.appendChild(h('div', { class: 'callout' }, h('p', null, 'This comparison explains ', h('em', null, 'why'), ' scores differ. It does not recommend either policy: a higher number on one indicator may be bought with a lower number on another, and the indicators are deliberately not added together.')));
    host.appendChild(h('div', { class: 'compare-grid' }, policyBox('A', A, loader(A)), policyBox('B', B, loader(B))));

    host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Selected decision differences (' + cmp.changedVariables.length + ')'));
    host.appendChild(h('div', { class: 'table-wrap' }, h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Decision'), h('th', { scope: 'col' }, 'Policy A'), h('th', { scope: 'col' }, 'Policy B'))),
      h('tbody', null, M.VARIABLES.map(function (v) {
        var changed = A.config[v.id] !== B.config[v.id];
        return h('tr', { class: changed ? 'diff-row-changed' : null }, h('th', { scope: 'row' }, (changed ? '≠ ' : '= ') + v.id + ' ' + v.name),
          h('td', null, A.config[v.id] + ' — ' + opt(v.id, A.config[v.id]).short), h('td', null, B.config[v.id] + ' — ' + opt(v.id, B.config[v.id]).short));
      })))));

    var chartHost = h('div', { class: 'chart' });
    var radarHost = h('div', { class: 'chart' });
    host.appendChild(h('div', { class: 'compare-grid', style: { marginTop: '1rem' } },
      h('figure', { class: 'card chart-card' }, h('figcaption', null, h('strong', null, 'Indicator scores side by side')), chartHost),
      h('figure', { class: 'card chart-card' }, h('figcaption', null, h('strong', null, 'Profile overlay')), radarHost)));
    window.CLCharts.compareBars(chartHost, cmp.a, cmp.b, 'Policy A', 'Policy B');
    window.CLCharts.radar(radarHost, [{ name: 'Policy A', scores: cmp.a.scores }, { name: 'Policy B', scores: cmp.b.scores }]);

    host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Score differences and their causes'));
    host.appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Score differences' }, h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Indicator'), h('th', { scope: 'col', class: 'num' }, 'A'), h('th', { scope: 'col', class: 'num' }, 'B'), h('th', { scope: 'col', class: 'num' }, 'B − A'), h('th', { scope: 'col' }, 'What caused the difference (exact, before bounding)'))),
      h('tbody', null, cmp.indicators.map(function (r) {
        return h('tr', null, h('th', { scope: 'row' }, IND[r.indicator].name), h('td', { class: 'num' }, String(r.a)), h('td', { class: 'num' }, String(r.b)),
          h('td', { class: 'num ' + (r.diff > 0 ? 'pos' : r.diff < 0 ? 'neg' : '') }, signed(r.diff)),
          h('td', null, r.causes.length ? h('ul', { style: { margin: 0, paddingLeft: '1rem' } }, r.causes.map(function (c) { return h('li', null, h('span', { class: 'mono ' + (c.delta > 0 ? 'pos' : 'neg') }, signed(c.delta)), ' ', causeText(c)); }))
            : h('span', { class: 'muted' }, 'No difference')));
      })))));
    var clampNote = cmp.indicators.filter(function (r) { return r.rawDiff !== r.diff; });
    if (clampNote.length) host.appendChild(h('p', { class: 'small muted' }, 'Note: for ' + clampNote.map(function (r) { return IND[r.indicator].name; }).join(', ') + ', the visible difference is smaller than the sum of causes because at least one score was bounded at 0 or 100.'));

    host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Activated rules'));
    var aIds = cmp.a.appliedRules.map(function (r) { return r.id; }), bIds = cmp.b.appliedRules.map(function (r) { return r.id; });
    host.appendChild(h('p', { class: 'small' }, 'Direct rules only in A: ', h('span', { class: 'mono' }, aIds.filter(function (x) { return bIds.indexOf(x) === -1; }).join(', ') || 'none')));
    host.appendChild(h('p', { class: 'small' }, 'Direct rules only in B: ', h('span', { class: 'mono' }, bIds.filter(function (x) { return aIds.indexOf(x) === -1; }).join(', ') || 'none')));
    host.appendChild(h('p', { class: 'small' }, 'Interactions only in A: ', h('span', { class: 'mono' }, cmp.interactionsOnlyInA.join(', ') || 'none'), ' · only in B: ', h('span', { class: 'mono' }, cmp.interactionsOnlyInB.join(', ') || 'none')));

    host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Stakeholder gains and losses (B relative to A)'));
    host.appendChild(h('div', { class: 'table-wrap' }, h('table', null,
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Stakeholder'), h('th', { scope: 'col', class: 'num' }, 'Net A'), h('th', { scope: 'col', class: 'num' }, 'Net B'), h('th', { scope: 'col', class: 'num' }, 'Change'))),
      h('tbody', null, cmp.stakeholders.map(function (s) {
        return h('tr', null, h('th', { scope: 'row' }, s.name), h('td', { class: 'num' }, signed(s.netA)), h('td', { class: 'num' }, signed(s.netB)), h('td', { class: 'num ' + (s.diff > 0 ? 'pos' : s.diff < 0 ? 'neg' : '') }, signed(s.diff) + (s.diff > 0 ? ' ↑' : s.diff < 0 ? ' ↓' : '')));
      })))));

    host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Important trade-offs'));
    var up = cmp.gainsForB.map(function (i) { return IND[i].name; }), down = cmp.gainsForA.map(function (i) { return IND[i].name; });
    var items = [];
    if (up.length && down.length) items.push('Moving from A to B improves ' + up.join(', ') + ' but worsens ' + down.join(', ') + '. Neither policy is better on every indicator; choosing between them requires deciding which values to prioritize.');
    else if (up.length) items.push('B scores at least as high as A on every indicator in this comparison. That does not make B “ethical”: both may still fall into concern bands, and the weights are hypothetical (check the Sensitivity tab).');
    else if (down.length) items.push('A scores at least as high as B on every indicator in this comparison. That does not make A “ethical”: both may still fall into concern bands, and the weights are hypothetical (check the Sensitivity tab).');
    else items.push('The two policies produce identical modeled scores.');
    var winners = cmp.stakeholders.filter(function (s) { return s.diff > 0; }).map(function (s) { return s.name; });
    var losers = cmp.stakeholders.filter(function (s) { return s.diff < 0; }).map(function (s) { return s.name; });
    if (winners.length) items.push('Stakeholders with a better net modeled position under B: ' + winners.join('; ') + '.');
    if (losers.length) items.push('Stakeholders with a worse net modeled position under B: ' + losers.join('; ') + '.');
    host.appendChild(h('ul', null, items.map(function (t) { return h('li', null, t); })));
  }

  function loader(p) {
    return function () {
      var u = new URL(location.href); u.searchParams.set('c', E.encodeConfig(p.config));
      location.href = u.toString();
    };
  }

  document.addEventListener('creditlens:rerender', function () {
    var host = document.getElementById('comparePanel');
    var sel = document.getElementById('sensSelect');
    if (host) render(host, sel ? parseFloat(sel.value) : 1);
  });

  window.CLComparison = { render: render };
})();
