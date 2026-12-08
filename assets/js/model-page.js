/*
 * CreditLens — model-page.js
 * Renders the "How the Model Works" page entirely from model-data.js via the
 * rule engine, so documentation and calculations share one source of truth.
 */
(function () {
  'use strict';
  var E = window.CreditLensEngine, M = E.MODEL, CL = window.CL, h = CL.h, clear = CL.clear, signed = CL.signed;
  var IND = {}; M.INDICATORS.forEach(function (i) { IND[i.id] = i; });
  var STK = {}; M.STAKEHOLDERS.forEach(function (s) { STK[s.id] = s; });
  var VAR = {}; M.VARIABLES.forEach(function (v) { VAR[v.id] = v; });
  function $(id) { return document.getElementById(id); }
  function srcLinks(ids) { var out = []; ids.forEach(function (id, i) { if (i) out.push(', '); out.push(h('a', { href: 'references.html#' + id, class: 'mono' }, id)); }); return out; }
  function table(caption, headers, rows, opts) {
    opts = opts || {};
    return h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': caption },
      h('table', { class: opts.cls || null },
        h('caption', null, caption),
        h('thead', null, h('tr', null, headers.map(function (x) { return h('th', { scope: 'col', class: x.num ? 'num' : null }, x.label || x); }))),
        h('tbody', null, rows)));
  }
  function cfgText(when) { return Object.keys(when).map(function (v) { return v + ' (' + VAR[v].name + ') = ' + when[v].join(' or '); }).join(' AND '); }

  $('nDirect').textContent = E.RULES.length;
  $('nBranches').textContent = E.BRANCHES.length;

  /* 2. Variables */
  $('variablesTable').appendChild(table('Eight decision variables and their options', ['Variable', 'Option A', 'Option B', 'Option C', 'Course concepts'],
    M.VARIABLES.map(function (v) {
      return h('tr', null, h('th', { scope: 'row' }, v.id + ' ' + v.name, h('div', { class: 'small muted' }, v.question)),
        v.options.map(function (o) { return h('td', null, h('strong', null, o.label), h('div', { class: 'small muted' }, o.description), h('div', { class: 'small' }, h('em', null, 'Assumes: '), o.assumption)); }),
        h('td', { class: 'small' }, v.concepts.map(function (c) { return M.CONCEPTS[c].label; }).join('; ')));
    })));
  M.VARIABLES.filter(function (v) { return v.legalNote; }).forEach(function (v) {
    $('variablesTable').appendChild(h('div', { class: 'callout legal' }, h('p', null, h('strong', null, v.id + ' legal note: '), v.legalNote)));
  });

  /* 3. Indicators */
  $('indicatorsTable').appendChild(table('Eight consequence indicators (0–100, higher = more favorable modeled outcome)', ['Indicator', 'Definition', 'High score means', 'Low score means', 'Caveat', { label: 'Variables', num: true }],
    M.INDICATORS.map(function (i) {
      var vars = {}; E.RULES.forEach(function (r) { if (r.indicator === i.id) vars[r.variable] = true; });
      return h('tr', null, h('th', { scope: 'row' }, i.code + ' ' + i.name, h('div', { class: 'small muted' }, M.CONCEPTS[i.concept].label)), h('td', null, i.definition), h('td', null, i.high), h('td', null, i.low), h('td', { class: 'small' }, i.caveat), h('td', { class: 'num' }, Object.keys(vars).sort().join(' ')));
    })));
  $('bandsTable').appendChild(table('Interpretation bands', ['Range', 'Symbol', 'Interpretation'], M.BANDS.map(function (b) {
    return h('tr', { class: 'band-' + b.id }, h('th', { scope: 'row' }, b.min + '–' + Math.floor(b.max)), h('td', null, h('span', { class: 'band-chip' }, b.symbol)), h('td', null, b.label));
  })));

  /* 5. Weights */
  $('weightScale').appendChild(table('Ordinal weight scale', ['Weight', 'Meaning', 'When used', { label: 'Rules using it', num: true }], M.WEIGHT_SCALE.map(function (w) {
    var n = E.RULES.filter(function (r) { return Math.abs(r.effect) === w.value; }).length + E.BRANCHES.reduce(function (a, b) { return a + b.effects.filter(function (e) { return Math.abs(e.effect) === w.value; }).length; }, 0);
    return h('tr', null, h('th', { scope: 'row', class: 'mono' }, '±' + w.value), h('td', null, w.label), h('td', null, w.guidance), h('td', { class: 'num' }, String(n)));
  })));
  $('calibration').appendChild(table('Changes made during calibration (directions unchanged)', ['Change', 'Reason'], M.CALIBRATION.map(function (c) { return h('tr', null, h('td', { class: 'mono small' }, c.change), h('td', null, c.reason)); })));

  /* 6. Matrix */
  (function () {
    var rows = [];
    M.VARIABLES.forEach(function (v) {
      rows.push(h('tr', null, h('th', { colspan: 9, scope: 'colgroup', class: 'var-row' }, v.id + ' · ' + v.name)));
      v.options.forEach(function (o) {
        rows.push(h('tr', null, h('th', { scope: 'row' }, h('span', { class: 'mono' }, v.id + o.id), ' ', o.short),
          M.INDICATORS.map(function (ind) {
            var r = E.RULES.filter(function (x) { return x.variable === v.id && x.option === o.id && x.indicator === ind.id; })[0];
            if (!r) return h('td', { class: 'cell', 'aria-label': '0' }, '');
            return h('td', { class: 'cell ' + (r.effect > 0 ? 'p' : 'n'), style: { '--m': String(Math.abs(r.effect) / 5) }, title: r.id + ': ' + r.rationale }, signed(r.effect));
          })));
      });
    });
    $('ruleMatrix').appendChild(table('Direct effects by option (rows) and indicator (columns)', ['Option'].concat(M.INDICATORS.map(function (i) { return { label: i.code + ' ' + i.short }; })), rows, { cls: 'matrix' }));
  })();

  /* 7. Rule details with filter */
  var fVar = $('fVar'), fInd = $('fInd'), fText = $('fText');
  M.VARIABLES.forEach(function (v) { fVar.appendChild(h('option', { value: v.id }, v.id + ' ' + v.name)); });
  M.INDICATORS.forEach(function (i) { fInd.appendChild(h('option', { value: i.id }, i.code + ' ' + i.name)); });
  function ruleCard(r) {
    return h('article', { class: 'rule-card', id: r.id },
      h('h4', null, h('span', { class: 'mono' }, r.id), h('span', { class: r.effect > 0 ? 'pos' : 'neg' }, signed(r.effect) + ' ' + IND[r.indicator].name), h('span', { class: 'tag' }, r.tier)),
      h('p', { style: { margin: 0 } }, h('strong', null, 'IF '), r.variable + ' ' + r.variableName + ' = ' + r.option + ' (' + r.optionLabel + ') ', h('strong', null, 'THEN '), IND[r.indicator].name + ' ' + signed(r.effect) + ' ', h('strong', null, 'BECAUSE '), r.rationale),
      h('dl', null,
        h('dt', null, 'Weight justification'), h('dd', null, r.magnitude),
        h('dt', null, 'Supporting sources'), h('dd', null, srcLinks(r.sources)),
        h('dt', null, 'Stakeholders'), h('dd', null, r.stakeholders.map(function (s) { return STK[s].name; }).join('; ')),
        h('dt', null, 'Frameworks'), h('dd', null, r.frameworks.map(function (f) { return M.FRAMEWORKS[f].label; }).join('; ') || '—'),
        h('dt', null, 'Course concepts'), h('dd', null, r.concepts.map(function (c) { return M.CONCEPTS[c].label; }).join('; ')),
        h('dt', null, 'Assumption'), h('dd', null, r.assumption),
        h('dt', null, 'Limitation'), h('dd', null, r.limitation),
        h('dt', null, 'Evidence status'), h('dd', null, h('span', { class: 'tag pending' }, r.verification)),
        h('dt', null, 'Weight status'), h('dd', null, h('span', { class: 'tag pending' }, r.approval))));
  }
  function renderRules() {
    var q = fText.value.trim().toLowerCase();
    var list = E.RULES.filter(function (r) {
      if (fVar.value && r.variable !== fVar.value) return false;
      if (fInd.value && r.indicator !== fInd.value) return false;
      if (q && (r.id + ' ' + r.rationale + ' ' + r.optionLabel + ' ' + r.sources.join(' ') + ' ' + r.magnitude).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    $('fCount').textContent = list.length + ' of ' + E.RULES.length + ' direct rules shown';
    var host = clear($('rulesDetail'));
    M.VARIABLES.forEach(function (v) {
      var vr = list.filter(function (r) { return r.variable === v.id; });
      if (!vr.length) return;
      host.appendChild(h('details', { open: !!(fVar.value || fInd.value || q) }, h('summary', null, v.id + ' ' + v.name + ' — ' + vr.length + ' rules'),
        h('div', { class: 'details-body' }, v.options.map(function (o) {
          var orr = vr.filter(function (r) { return r.option === o.id; });
          return orr.length ? [h('h4', null, 'Option ' + o.id + ': ' + o.label)].concat(orr.map(ruleCard)) : null;
        }))));
    });
  }
  [fVar, fInd].forEach(function (el) { el.addEventListener('change', renderRules); });
  fText.addEventListener('input', renderRules);
  renderRules();
  if (location.hash && /^#R-/.test(location.hash)) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) { var d = target.closest('details'); if (d) d.open = true; target.scrollIntoView(); }
  }

  /* 8. Interactions */
  (function () {
    var vars = M.VARIABLES.map(function (v) { return v.id; });
    var rows = vars.map(function (a) {
      return h('tr', null, h('th', { scope: 'row' }, a + ' ' + VAR[a].name), vars.map(function (b) {
        if (a === b) return h('td', { class: 'cell muted' }, '—');
        var it = M.INTERACTIONS.filter(function (x) { return x.variables.indexOf(a) !== -1 && x.variables.indexOf(b) !== -1; })[0];
        return h('td', { class: 'cell' + (it ? ' p' : '') }, it ? h('a', { href: '#' + it.id }, it.id) : '');
      }));
    });
    $('interactionGrid').appendChild(table('Variable interaction matrix (which pairs interact)', [''].concat(vars), rows, { cls: 'matrix' }));
    var host = $('interactionsDetail');
    M.INTERACTIONS.forEach(function (it) {
      var card = h('article', { class: 'card', id: it.id, style: { marginTop: '1rem' } },
        h('h3', null, it.id + ' · ' + it.name),
        h('p', null, h('strong', null, 'Why the combined effect differs from the independent effects: '), it.why),
        h('p', { class: 'small muted' }, 'Course concepts: ' + it.concepts.map(function (c) { return M.CONCEPTS[c].label; }).join('; ')));
      it.branches.forEach(function (bd) {
        var b = E.RULE_INDEX[bd.id];
        card.appendChild(h('div', { class: 'rule-card' },
          h('h4', null, h('span', { class: 'mono' }, b.id), b.label),
          h('p', { style: { margin: 0 } }, h('strong', null, 'Triggering condition: '), cfgText(b.when)),
          h('dl', null,
            h('dt', null, 'Effects'), h('dd', null, h('ul', { style: { margin: 0, paddingLeft: '1rem' } }, b.effects.map(function (e) { return h('li', null, h('span', { class: (e.effect > 0 ? 'pos' : 'neg') + ' mono' }, signed(e.effect) + ' ' + IND[e.indicator].name), ' (' + e.tier + ') — ' + e.rationale); }))),
            h('dt', null, 'Sources'), h('dd', null, srcLinks(b.sources)),
            h('dt', null, 'Stakeholders'), h('dd', null, b.stakeholders.map(function (s) { return STK[s].name; }).join('; ')),
            h('dt', null, 'Frameworks'), h('dd', null, b.frameworks.map(function (f) { return M.FRAMEWORKS[f].label; }).join('; ')),
            h('dt', null, 'Assumption'), h('dd', null, b.assumption),
            h('dt', null, 'Limitation'), h('dd', null, b.limitation),
            h('dt', null, 'Duplicate prevention'), h('dd', null, 'Applied at most once; mutually exclusive with the other ' + it.id + ' branch' + (it.branches.length > 2 ? 'es' : '') + '.'),
            h('dt', null, 'Evidence / weight status'), h('dd', null, h('span', { class: 'tag pending' }, b.verification), ' ', h('span', { class: 'tag pending' }, b.approval)))));
      });
      host.appendChild(card);
    });
  })();

  /* 9. Frameworks */
  $('frameworksTable').appendChild(table('Ethical frameworks mapped to rule IDs', ['Framework', 'Guiding question', 'Focus in this model', 'Mapped rules'], Object.keys(M.FRAMEWORKS).map(function (k) {
    var f = M.FRAMEWORKS[k];
    var ids = E.RULES.filter(function (r) { return r.frameworks.indexOf(k) !== -1; }).map(function (r) { return r.id; })
      .concat(E.BRANCHES.filter(function (b) { return b.frameworks.indexOf(k) !== -1; }).map(function (b) { return b.id; }));
    return h('tr', null, h('th', { scope: 'row' }, f.label), h('td', null, f.question), h('td', null, f.focus),
      h('td', null, h('details', null, h('summary', null, ids.length + ' rules'), h('div', { class: 'details-body mono small' }, ids.join(', ')))));
  })));

  /* 10. Concepts */
  $('conceptsTable').appendChild(table('How each IS 201 dimension shapes the model', ['Dimension', 'Required?', 'Indicators', 'Variables', { label: 'Rules + branches', num: true }], Object.keys(M.CONCEPTS).map(function (k) {
    var c = M.CONCEPTS[k];
    var inds = M.INDICATORS.filter(function (i) { return i.concept === k; }).map(function (i) { return i.name; });
    var vars = M.VARIABLES.filter(function (v) { return v.concepts.indexOf(k) !== -1; }).map(function (v) { return v.id; });
    var n = E.RULES.filter(function (r) { return r.concepts.indexOf(k) !== -1; }).length + E.BRANCHES.filter(function (b) { return b.concepts.indexOf(k) !== -1; }).length;
    return h('tr', null, h('th', { scope: 'row' }, c.label), h('td', null, c.required ? 'Required' : 'Additional'), h('td', null, inds.join('; ') || '— (applied through rules)'), h('td', null, vars.join(', ')), h('td', { class: 'num' }, String(n)));
  })));

  /* 11. Worked examples */
  (function () {
    var host = $('examples');
    function example(title, intro, cfg, indId, note) {
      var res = E.calculateConsequences(cfg);
      var br = E.getCalculationBreakdown(res).filter(function (b) { return b.indicator === indId; })[0];
      host.appendChild(h('article', { class: 'card', style: { marginBottom: '1rem' } },
        h('h3', null, title),
        h('p', null, intro),
        h('p', { class: 'small' }, 'Configuration: ', h('span', { class: 'mono' }, E.encodeConfig(cfg)), ' (', M.VARIABLES.map(function (v) { return v.id + '=' + cfg[v.id]; }).join(', '), ') · ', h('a', { href: 'simulator.html?c=' + E.encodeConfig(cfg) }, 'open in simulator')),
        table(IND[indId].name + ' step by step', ['Step', 'Rule', { label: 'Effect', num: true }, { label: 'Running total', num: true }],
          (function () {
            var total = 50, rows = [h('tr', null, h('td', null, 'Start'), h('td', null, 'Baseline'), h('td', { class: 'num' }, '50'), h('td', { class: 'num' }, '50'))];
            br.contributions.forEach(function (c, i) { total += c.effect; rows.push(h('tr', null, h('td', null, String(i + 1)), h('td', null, h('span', { class: 'mono' }, c.ruleId), ' — ', c.label), h('td', { class: 'num' }, signed(c.effect)), h('td', { class: 'num' }, String(E.round1(total))))); });
            rows.push(h('tr', null, h('td', null, 'Bound'), h('td', null, 'max(0, min(100, ' + br.raw + '))'), h('td', { class: 'num' }, ''), h('td', { class: 'num' }, h('strong', null, String(br.final)))));
            return rows;
          })()),
        h('p', { class: 'mono small', style: { marginTop: '.5rem' } }, br.formula),
        note ? h('p', { class: 'small muted' }, note) : null));
      return res;
    }
    example('Example 1 — Financial Inclusion under the all-B reference policy', 'Every decision set to option B (the Reset configuration). Note the INT-01a interaction: proportionate alternative data in an explainable model adds +5 beyond the two decisions’ separate effects.', E.defaultConfiguration(), 'INC');
    example('Example 2 — Algorithmic Fairness under “Data-Intensive Automated Lending” (bounding)', 'Extensive behavioral data, a complex ensemble, and only pre-deployment validation. Two interactions (INT-01b and INT-02b) compound the fairness concern; the raw score falls below zero and is bounded to 0 only at the end.', E.loadPreset('dataintensive'), 'FAIR');
    var a = E.loadPreset('inclusion'), b = JSON.parse(JSON.stringify(a)); b.V5 = 'A';
    example('Example 3a — Credit Risk Management: inclusion-oriented threshold WITH human review', 'Under “Financial Inclusion First”, the inclusive threshold (−15) is partly offset by INT-05a (+10) because officers review borderline and appealed cases for affordability.', a, 'RISK');
    example('Example 3b — the same policy with full automation', 'Changing only V5 to “Fully automated” removes INT-05a and activates INT-05b (−10). The difference between 3a and 3b is therefore larger than V5’s direct effects alone — that is what makes it an interaction.', b, 'RISK',
      'Difference 3a − 3b = ' + (E.calculateConsequences(a).scores.RISK - E.calculateConsequences(b).scores.RISK) + ' points, of which ' + (5 - (-5)) + ' come from V5’s direct rules and 20 from switching INT-05a (+10) to INT-05b (−10).');
  })();

  /* 12. Limitations */
  M.LIMITATIONS.forEach(function (l) { $('limitationsList').appendChild(h('div', { class: 'callout' }, h('p', null, h('strong', null, l.id + ' · ' + l.title + '. '), l.text))); });
  $('warningsTable').appendChild(table('Conditional warnings', ['ID', 'Shown when', 'Type', 'Text'], M.WARNINGS.map(function (w) {
    return h('tr', null, h('th', { scope: 'row', class: 'mono' }, w.id), h('td', null, cfgText(w.when)), h('td', null, w.level), h('td', null, w.text));
  })));

  /* 13. Sensitivity */
  (function () {
    var rows = M.PRESETS.map(function (p) {
      var s = E.runSensitivityAnalysis(E.loadPreset(p.id));
      var unstable = s.indicators.filter(function (i) { return !i.bandStable; }).map(function (i) { return IND[i.indicator].short + ' (' + i.values.join('/') + ')'; });
      return h('tr', null, h('th', { scope: 'row' }, p.name), h('td', { class: 'num' }, s.indicators.filter(function (i) { return i.bandStable; }).length + ' / 8'),
        h('td', { class: 'num' }, s.indicators.filter(function (i) { return i.directionStable; }).length + ' / 8'), h('td', { class: 'small' }, unstable.join('; ') || 'None'));
    });
    $('sensitivityTable').appendChild(table('Stability of preset results at 80% / 100% / 120% weights', ['Preset', { label: 'Bands stable', num: true }, { label: 'Direction stable', num: true }, 'Indicators whose band changes (80/100/120)'], rows));
    var dom = [0.8, 1, 1.2].map(function (m) { return Math.round(m * 100) + '%: ' + E.runModelDiagnostics(m).dominance.length + ' dominated options'; });
    $('sensitivityTable').appendChild(h('p', { class: 'small' }, 'Across all 6,561 configurations — ' + dom.join(' · ') + '. A result whose band changes under ±20% weights should be described as weight-dependent rather than as a firm conclusion.'));
    $('sensitivityTable').appendChild(h('div', { class: 'callout' }, h('p', null, h('strong', null, 'Interpretation. '), 'Because weights are multiples of 5, many scores land exactly on a band boundary (60 or 80); a ±20% change then moves them just across it (e.g., 60 → 58). The direction of every preset’s indicators relative to the baseline is stable at all three levels, and no option becomes dominant. The group therefore treats ', h('em', null, 'directions and large differences'), ' as robust findings, and treats exact band labels near boundaries as approximate.')));
  })();

  /* 14. Validation */
  (function () {
    var d = E.runModelDiagnostics();
    var rows = M.INDICATORS.map(function (i) {
      var s = d.indicatorStats[i.id];
      return h('tr', null, h('th', { scope: 'row' }, i.name), h('td', { class: 'num' }, String(s.min)), h('td', { class: 'num' }, String(s.mean)), h('td', { class: 'num' }, String(s.max)),
        h('td', { class: 'num' }, ((s.atZero + s.atHundred) / d.configurations * 100).toFixed(1) + '%'), h('td', { class: 'num' }, String(d.coverageCounts[i.id])));
    });
    $('diagnostics').appendChild(table('Live diagnostics across all ' + d.configurations.toLocaleString() + ' configurations (computed now in your browser)',
      ['Indicator', { label: 'Min', num: true }, { label: 'Mean', num: true }, { label: 'Max', num: true }, { label: 'At 0 or 100', num: true }, { label: 'Variables affecting', num: true }], rows));
    $('diagnostics').appendChild(h('p', { class: 'small' }, 'Invalid values: ' + d.invalidValues + ' · unreachable interaction branches: ' + (d.unreachableBranches.join(', ') || 'none') + ' · dominated options: ' + d.dominance.length + ' · unique interaction pairs: ' + d.uniqueInteractionPairs + ' · rules lacking documentation: ' + d.unmappedRules.length + '.'));

    $('runTests').addEventListener('click', function () {
      var btn = this; btn.disabled = true; btn.textContent = 'Running…';
      setTimeout(function () {
        var s = document.createElement('script');
        s.src = 'tests/rule-engine.test.js';
        s.onload = function () {
          var r = window.CREDITLENS_TEST_RESULTS, host = clear($('testResults'));
          host.appendChild(h('p', null, h('strong', { class: r.failed ? 'test-fail' : 'test-pass' }, r.passed + ' / ' + r.total + ' tests passed'), ' · run at ' + new Date(r.ranAt).toLocaleString()));
          host.appendChild(table('Automated test results', ['Group', 'Test', 'Result', 'Detail'], r.results.map(function (t) {
            return h('tr', null, h('td', null, t.group), h('td', null, t.name), h('td', { class: t.pass ? 'test-pass' : 'test-fail' }, t.pass ? 'PASS' : 'FAIL'), h('td', { class: 'small' }, t.detail));
          })));
          btn.textContent = 'Tests complete';
        };
        s.onerror = function () { btn.disabled = false; btn.textContent = 'Could not load tests — retry'; };
        document.body.appendChild(s);
      }, 30);
    });
  })();
})();
