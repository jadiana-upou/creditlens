/*
 * CreditLens — simulator.js
 * UI controller for the simulator page. All scoring is delegated to the
 * deterministic rule engine (rule-engine.js). This file only renders.
 */
(function () {
  'use strict';
  var E = window.CreditLensEngine, M = E.MODEL, CL = window.CL, h = CL.h, clear = CL.clear, signed = CL.signed;
  var IND = {}; M.INDICATORS.forEach(function (i) { IND[i.id] = i; });
  var STK = {}; M.STAKEHOLDERS.forEach(function (s) { STK[s.id] = s; });
  var VAR = {}; M.VARIABLES.forEach(function (v) { VAR[v.id] = v; });

  /* ---------------- State ---------------- */
  var params = new URLSearchParams(location.search);
  var state = {
    config: E.decodeConfig(params.get('c') || '') || CL.store.get('last', null) || E.defaultConfiguration(),
    sens: parseFloat(params.get('s')) || 1,
    lastScores: null
  };
  if (!E.validateConfiguration(state.config).valid) state.config = E.defaultConfiguration();
  if ([0.8, 1, 1.2].indexOf(state.sens) === -1) state.sens = 1;
  var result;

  function optionOf(vid, oid) { return VAR[vid].options.filter(function (o) { return o.id === oid; })[0]; }
  function srcLink(id) { return h('a', { href: 'references.html#' + id, class: 'mono small' }, id); }
  function srcLinks(ids) { var out = []; ids.forEach(function (id, i) { if (i) out.push(', '); out.push(srcLink(id)); }); return out; }
  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; clearTimeout(toast._t); toast._t = setTimeout(function () { t.textContent = ''; }, 3500); }
  function bandClass(b) { return 'band-' + b.id; }

  /* ---------------- Controls ---------------- */
  function buildControls() {
    var form = document.getElementById('decisionForm');
    clear(form);
    M.VARIABLES.forEach(function (v) {
      var noteId = 'note-' + v.id;
      var fs = h('fieldset', { class: 'decision', id: 'fs-' + v.id },
        h('legend', null, h('span', { class: 'vid' }, v.id), v.name),
        h('p', { class: 'q' }, v.question),
        v.legalNote ? h('p', { class: 'legal-note' }, h('strong', null, 'Legal note: '), v.legalNote) : null);
      v.options.forEach(function (o) {
        var id = v.id + '-' + o.id;
        var input = h('input', { type: 'radio', name: v.id, id: id, value: o.id, 'aria-describedby': noteId, on: { change: function () { setDecision(v.id, o.id); } } });
        if (state.config[v.id] === o.id) input.checked = true;
        fs.appendChild(h('div', { class: 'opt' }, input,
          h('label', { for: id },
            h('span', { class: 'opt-key', 'aria-hidden': 'true' }, o.id),
            h('span', null, h('span', { class: 'opt-title' }, o.label), h('span', { class: 'opt-desc' }, o.description)))));
      });
      fs.appendChild(h('div', { class: 'evidence-note', id: noteId, 'aria-live': 'polite' }));
      form.appendChild(fs);
    });
    updateNotes();
  }
  function updateNotes() {
    M.VARIABLES.forEach(function (v) {
      var o = optionOf(v.id, state.config[v.id]);
      var el = document.getElementById('note-' + v.id);
      clear(el).appendChild(h('span', null, h('b', null, 'Evidence note: '), o.tooltip));
    });
  }
  function syncRadios() {
    M.VARIABLES.forEach(function (v) {
      var r = document.getElementById(v.id + '-' + state.config[v.id]);
      if (r) r.checked = true;
    });
    updateNotes();
  }
  function setDecision(vid, oid) {
    state.config[vid] = oid;
    updateNotes();
    render();
  }

  function buildPresets() {
    var sel = document.getElementById('presetSelect');
    clear(sel);
    M.PRESETS.forEach(function (p, i) { sel.appendChild(h('option', { value: p.id }, (i + 1) + '. ' + p.name)); });
    sel.appendChild(h('option', { value: 'custom' }, '7. Custom configuration'));
    sel.addEventListener('change', function () {
      if (sel.value === 'custom') { render(); return; }
      state.config = E.loadPreset(sel.value);
      syncRadios(); render();
      toast('Loaded preset: ' + sel.options[sel.selectedIndex].text + '. Scores computed by the same rule engine.');
    });
  }

  /* ---------------- Render ---------------- */
  function render() {
    result = E.calculateConsequences(state.config, state.sens);
    CL.store.set('last', state.config);
    var code = E.encodeConfig(state.config);
    var url = new URL(location.href); url.searchParams.set('c', code);
    if (state.sens !== 1) url.searchParams.set('s', state.sens); else url.searchParams.delete('s');
    try { history.replaceState(null, '', url.toString()); } catch (e) { /* file:// may block */ }

    var presetId = E.matchPreset(state.config);
    var sel = document.getElementById('presetSelect'); sel.value = presetId;
    var preset = M.PRESETS.filter(function (p) { return p.id === presetId; })[0];
    document.getElementById('presetIntent').textContent = preset ? preset.intent + ' (A combination of decisions only — not a recommended or “correct” policy.)' : 'Custom combination of decisions.';

    renderSummary(code);
    renderWarnings();
    renderIndicators();
    window.CLCharts.radar(document.getElementById('radarChart'), [{ name: 'Current policy', scores: result.scores }]);
    window.CLCharts.deltaBars(document.getElementById('barChart'), result);
    renderWhy();
    renderStakeholders();
    renderTradeoffs();
    renderPersonas();
    renderCalc();
    renderSensitivity();
    if (window.CLComparison) window.CLComparison.render(document.getElementById('comparePanel'), state.sens, result);
    state.lastScores = result.scores;
  }

  function renderSummary(code) {
    document.getElementById('sumConfig').textContent = code.split('').map(function (c, i) { return 'V' + (i + 1) + c; }).join(' ');
    document.getElementById('sumInteractions').textContent = result.activeInteractions.length + ' of ' + M.INTERACTIONS.length;
    document.getElementById('sumRules').textContent = result.appliedRules.length + ' direct + ' + result.activeInteractions.length + ' interaction';
    document.getElementById('sumWarnings').textContent = String(result.warnings.length);
    document.getElementById('sumSens').textContent = Math.round(state.sens * 100) + '%' + (state.sens !== 1 ? ' (testing)' : ' (reference)');
  }

  function renderWarnings() {
    var host = clear(document.getElementById('warnings'));
    result.warnings.forEach(function (w) {
      host.appendChild(h('div', { class: 'warning ' + w.level, role: 'note' },
        h('span', { class: 'w-tag' }, w.level === 'legal' ? 'Legal' : 'Assumption'), h('span', null, w.text)));
    });
  }

  function renderIndicators() {
    var host = clear(document.getElementById('indicatorGrid'));
    M.INDICATORS.forEach(function (ind) {
      var s = result.scores[ind.id], b = result.bands[ind.id], d = s - M.META.baseline;
      var changed = state.lastScores && state.lastScores[ind.id] !== s;
      var prev = state.lastScores ? state.lastScores[ind.id] : null;
      var card = h('article', { class: 'ind-card ' + bandClass(b) + (changed ? ' flash' : ''), 'aria-label': ind.name + ': ' + s + ' out of 100, ' + b.label + ', ' + signed(d) + ' from baseline' + (changed ? ', changed from ' + prev : '') },
        h('div', { class: 'ind-head' }, h('h3', null, ind.name), h('span', { class: 'ind-code' }, ind.code)),
        h('div', { class: 'ind-score', 'aria-hidden': 'true' }, String(s), h('small', null, ' /100')),
        h('div', { class: 'meter', 'aria-hidden': 'true' }, h('span', { style: { width: s + '%' } })),
        h('div', { class: 'ind-band' }, b.symbol + ' ' + b.label),
        h('div', { class: 'ind-delta' }, signed(d) + ' from baseline' + (result.rawScores[ind.id] !== s ? ' · raw ' + result.rawScores[ind.id] + ' bounded' : '') + (result.interactionSum[ind.id] ? ' · interactions ' + signed(result.interactionSum[ind.id]) : '')),
        h('div', { class: 'ind-concept' }, M.CONCEPTS[ind.concept].label));
      card.title = ind.definition + ' ' + ind.caveat;
      host.appendChild(card);
    });
  }

  /* ---------------- Why panel ---------------- */
  function renderWhy() {
    var host = clear(document.getElementById('whyPanel'));
    host.appendChild(h('h4', null, 'Variable interactions'));
    host.appendChild(h('div', { class: 'int-status' }, result.interactionStatus.map(function (s) {
      var it = M.INTERACTIONS.filter(function (x) { return x.id === s.id; })[0];
      return h('div', { class: 'int-pill' + (s.active ? ' on' : '') },
        h('b', null, (s.active ? '● ACTIVE — ' : '○ Inactive — ') + s.id + ' ' + s.name),
        s.active ? h('span', null, s.branch + ': ' + s.label) : h('span', { class: 'muted' }, 'Triggers: ' + it.branches.map(function (b) {
          return b.id + ' (' + Object.keys(b.when).map(function (v) { return v + '=' + b.when[v].join('/'); }).join(' & ') + ')';
        }).join('; ')));
    })));
    host.appendChild(h('p', { class: 'small muted' }, 'Each indicator below lists every rule that moved it away from the baseline of 50, with its rationale and sources. Interaction effects are highlighted.'));

    M.INDICATORS.forEach(function (ind) {
      var cs = result.contributions[ind.id].slice().sort(function (a, b) { return Math.abs(b.effect) - Math.abs(a.effect); });
      var det = h('details', { class: 'why-group', open: true },
        h('summary', null, ind.code + ' ' + ind.name + ' — ' + result.scores[ind.id] + ' (' + signed(result.scores[ind.id] - 50) + ' from baseline)'));
      var list = h('ul', { class: 'why-list' });
      cs.forEach(function (c) {
        list.appendChild(h('li', { class: 'why-item' + (c.type === 'interaction' ? ' interaction' : '') },
          h('span', { class: 'eff ' + (c.effect > 0 ? 'pos' : 'neg') }, signed(c.effect)),
          h('span', null, h('strong', null, c.label), ' — ', c.rationale),
          h('span', { class: 'meta' }, h('span', { class: 'mono' }, c.ruleId), ' · ', c.type === 'interaction' ? 'interaction effect' : 'direct rule', ' · Sources: ', srcLinks(c.sources))));
      });
      if (!cs.length) list.appendChild(h('li', { class: 'muted small' }, 'No active rules affect this indicator.'));
      det.appendChild(h('div', { class: 'details-body' }, h('p', { class: 'small muted' }, ind.definition + ' ', h('em', null, ind.caveat)), list));
      host.appendChild(det);
    });
  }

  /* ---------------- Stakeholders ---------------- */
  function ruleRow(r) {
    return h('li', null, h('span', { class: (r.effect > 0 ? 'pos' : 'neg') + ' mono' }, signed(r.effect) + ' ' + r.indicator), ' ', r.text, ' ', h('span', { class: 'mono small muted' }, '(' + r.ruleId + ')'));
  }
  function renderStakeholders() {
    var host = clear(document.getElementById('stakePanel'));
    result.stakeholderEffects.forEach(function (s) {
      var active = s.benefits.length || s.harms.length;
      var cls = s.net > 0 ? 'pos' : (s.net < 0 ? 'neg' : 'muted');
      host.appendChild(h('article', { class: 'stake-card' + (active ? '' : ' inactive') },
        h('h4', null, s.name),
        h('div', { class: 'net ' + cls }, 'Net modeled effect: ' + signed(s.net) + ' (benefits ' + signed(s.gain) + ', burdens ' + signed(s.loss) + ')'),
        h('p', { class: 'small muted', style: { margin: '.2rem 0' } }, s.interest),
        h('div', { class: 'label' }, 'Distribution of risks'), h('p', { class: 'small', style: { margin: 0 } }, s.distribution),
        h('div', { class: 'label' }, 'Potential benefits (' + s.benefits.length + ')'),
        s.benefits.length ? h('ul', null, s.benefits.slice(0, 5).map(ruleRow), s.benefits.length > 5 ? h('li', { class: 'muted' }, '+ ' + (s.benefits.length - 5) + ' more') : null) : h('p', { class: 'small muted' }, 'None from active rules.'),
        h('div', { class: 'label' }, 'Potential harms (' + s.harms.length + ')'),
        s.harms.length ? h('ul', null, s.harms.slice(0, 5).map(ruleRow), s.harms.length > 5 ? h('li', { class: 'muted' }, '+ ' + (s.harms.length - 5) + ' more') : null) : h('p', { class: 'small muted' }, 'None from active rules.'),
        h('div', { class: 'label' }, 'Rights and interests affected'),
        h('p', { class: 'small', style: { margin: 0 } }, (s.rightsAffected.length ? s.rightsAffected : s.baseRights).join(' · ')),
        s.mitigations.length ? [h('div', { class: 'label' }, 'Opportunities for mitigation'), h('ul', null, s.mitigations.slice(0, 3).map(function (m) { return h('li', null, m.text); }))] : null));
    });
  }

  /* ---------------- Trade-offs ---------------- */
  function chip(x) { return h('span', { class: 'chip ' + (x.effect > 0 ? 'pos' : 'neg'), title: x.ruleId }, IND[x.indicator].short + ' ' + signed(x.effect * state.sens)); }
  function renderTradeoffs() {
    var host = clear(document.getElementById('tradePanel'));
    var t = result.tradeoffs;
    host.appendChild(h('h4', null, 'Outcome tensions in this configuration'));
    if (t.tensions.length) {
      host.appendChild(h('div', { class: 'trade-grid' }, t.tensions.map(function (x) {
        return h('article', { class: 'trade-card tension' },
          h('h4', null, IND[x.a].name + ' (' + x.scoreA + ') vs. ' + IND[x.b].name + ' (' + x.scoreB + ')'),
          h('p', { style: { margin: '0 0 .3rem' } }, x.text),
          h('p', { class: 'small muted', style: { margin: 0 } }, 'Lenses: ' + x.frameworks.map(function (f) { return M.FRAMEWORKS[f].label; }).join(', ') + ' · ' + x.id));
      })));
    } else {
      host.appendChild(h('p', { class: 'small muted' }, 'No predefined tension is triggered (a tension is flagged when one indicator is ≥ 60 while a related indicator is below 50). Trade-offs still exist at the decision level below.'));
    }
    host.appendChild(h('h4', { style: { marginTop: '1.2rem' } }, 'What each selected decision gains and costs'));
    host.appendChild(h('div', { class: 'trade-grid' }, t.decisions.map(function (d) {
      return h('article', { class: 'trade-card' },
        h('h4', null, d.variable + ' ' + d.variableName + ': ', h('span', { class: 'muted' }, d.optionShort)),
        h('div', { class: 'small' }, 'Gains: '), h('div', { class: 'chips' }, d.gains.length ? d.gains.map(chip) : h('span', { class: 'small muted' }, 'none')),
        h('div', { class: 'small', style: { marginTop: '.3rem' } }, 'Costs: '), h('div', { class: 'chips' }, d.costs.length ? d.costs.map(chip) : h('span', { class: 'small muted' }, 'none')));
    })));

    host.appendChild(h('h4', { style: { marginTop: '1.2rem' } }, 'Ethical framework lenses on the active rules'));
    host.appendChild(h('p', { class: 'small muted' }, 'Each active rule is tagged with the frameworks that most directly justify it. No single framework resolves every trade-off; the lenses show which values the current policy serves and which it sacrifices.'));
    var all = result.appliedRules.map(function (r) { return { id: r.id, fw: r.frameworks, eff: r.effect, ind: r.indicator, text: r.rationale }; })
      .concat(result.activeInteractions.reduce(function (acc, b) { return acc.concat(b.effects.map(function (e) { return { id: b.id, fw: b.frameworks, eff: e.effect, ind: e.indicator, text: e.rationale }; })); }, []));
    host.appendChild(h('div', { class: 'trade-grid' }, Object.keys(M.FRAMEWORKS).map(function (fk) {
      var f = M.FRAMEWORKS[fk];
      var rs = all.filter(function (r) { return r.fw.indexOf(fk) !== -1; });
      var pos = rs.filter(function (r) { return r.eff > 0; }), neg = rs.filter(function (r) { return r.eff < 0; });
      return h('article', { class: 'trade-card' },
        h('h4', null, f.label),
        h('p', { class: 'small', style: { margin: '0 0 .3rem' } }, f.question),
        h('p', { class: 'small', style: { margin: 0 } }, h('span', { class: 'pos' }, pos.length + ' supporting'), ' · ', h('span', { class: 'neg' }, neg.length + ' concerning'), ' active rule effects'),
        neg.length ? h('p', { class: 'small muted', style: { margin: '.3rem 0 0' } }, 'Main concern: ' + neg.sort(function (a, b) { return a.eff - b.eff; })[0].text + ' (' + neg[0].id + ')') : null);
    })));
  }

  /* ---------------- Personas ---------------- */
  function avatar(p) {
    var colors = { maria: '#7B1113', carlo: '#14283F', ana: '#014421', ben: '#8a6d12' };
    return h('svg', { class: 'avatar', viewBox: '0 0 52 52', 'aria-hidden': 'true' },
      h('circle', { cx: 26, cy: 26, r: 25, fill: colors[p.id] }),
      h('circle', { cx: 26, cy: 20, r: 9, fill: 'rgba(255,255,255,.85)' }),
      h('path', { d: 'M10 44c3-9 9-13 16-13s13 4 16 13', fill: 'rgba(255,255,255,.85)' }));
  }
  function renderPersonas() {
    var host = clear(document.getElementById('personaPanel'));
    E.getPersonaPerspectives(result).forEach(function (pp) {
      var p = pp.persona;
      var order = { hinders: 0, mixed: 1, helps: 2, neutral: 3 };
      var notes = pp.notes.slice().sort(function (a, b) { return order[a.direction] - order[b.direction]; });
      host.appendChild(h('article', { class: 'persona-card' },
        h('div', { class: 'persona-top' }, avatar(p), h('div', null, h('h4', { style: { margin: 0 } }, p.name + ' — ' + p.role), h('p', { class: 'small muted', style: { margin: 0 } }, 'Fictional persona · groups: ' + p.groups.map(function (g) { return STK[g].name; }).join('; ')))),
        h('p', { class: 'small', style: { margin: '0 0 .3rem' } }, p.profile),
        h('ul', null, notes.map(function (n) {
          return h('li', null, h('span', { class: 'dir ' + n.direction }, n.direction === 'helps' ? '↑ helps' : n.direction === 'hinders' ? '↓ hinders' : n.direction === 'mixed' ? '↕ mixed' : '· context'),
            h('span', null, n.text, ' ', h('span', { class: 'mono small muted' }, '(' + n.id + ' ← ' + n.basedOn.join(', ') + ')')));
        }))));
    });
  }

  /* ---------------- Calculation ---------------- */
  function renderCalc() {
    var host = clear(document.getElementById('calcPanel'));
    var rows = E.getCalculationBreakdown(result);
    host.appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Calculation breakdown table' },
      h('table', { class: 'calc-table' },
        h('caption', null, 'Calculation for configuration ' + E.encodeConfig(state.config) + ' at ' + Math.round(state.sens * 100) + '% weight sensitivity'),
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Indicator'), h('th', { scope: 'col' }, 'Formula (baseline + contributions)'), h('th', { scope: 'col', class: 'num' }, 'Direct'), h('th', { scope: 'col', class: 'num' }, 'Interact.'), h('th', { scope: 'col', class: 'num' }, 'Raw'), h('th', { scope: 'col', class: 'num' }, 'Final'))),
        h('tbody', null, rows.map(function (r) {
          return h('tr', null, h('th', { scope: 'row' }, IND[r.indicator].code + ' ' + r.name), h('td', { class: 'formula' }, r.formula),
            h('td', { class: 'num' }, signed(r.direct)), h('td', { class: 'num' }, signed(r.interaction)), h('td', { class: 'num' }, String(r.raw)), h('td', { class: 'num' }, h('strong', null, String(r.final))));
        })))));
    host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Term-by-term contributions'));
    rows.forEach(function (r) {
      host.appendChild(h('details', null, h('summary', null, IND[r.indicator].code + ' ' + r.name + ' = ' + r.final),
        h('div', { class: 'details-body' }, h('div', { class: 'table-wrap' }, h('table', null,
          h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Rule'), h('th', { scope: 'col' }, 'Source of contribution'), h('th', { scope: 'col', class: 'num' }, 'Weight'), h('th', { scope: 'col', class: 'num' }, '× sens.'), h('th', { scope: 'col', class: 'num' }, 'Effect'))),
          h('tbody', null,
            h('tr', null, h('td', { class: 'calc-rule' }, '—'), h('td', null, 'Baseline (modeling reference)'), h('td', { class: 'num' }, '50'), h('td', { class: 'num' }, '—'), h('td', { class: 'num' }, '50')),
            r.contributions.map(function (c) {
              return h('tr', null, h('td', { class: 'calc-rule' }, c.ruleId), h('td', null, c.label), h('td', { class: 'num' }, signed(c.baseEffect)), h('td', { class: 'num' }, String(c.type === 'direct' ? result.sensitivity.direct : result.sensitivity.interaction)), h('td', { class: 'num' }, signed(c.effect)));
            }),
            h('tr', null, h('td', null), h('th', { scope: 'row' }, 'Raw total → bounded [0, 100]'), h('td'), h('td'), h('td', { class: 'num' }, h('strong', null, r.raw + ' → ' + r.final)))))))));
    });
  }

  /* ---------------- Sensitivity ---------------- */
  function renderSensitivity() {
    var host = clear(document.getElementById('sensPanel'));
    var s = E.runSensitivityAnalysis(state.config);
    host.appendChild(h('p', null, 'Sensitivity analysis multiplies every weight by 80%, 100%, and 120% to test whether conclusions depend on the exact hypothetical magnitudes. It is a test of the ', h('em', null, 'model’s assumptions'), ', not a ninth policy decision.'));
    host.appendChild(h('p', null, h('strong', null, s.allBandsStable ? 'All eight interpretation bands are stable' : (s.indicators.filter(function (i) { return !i.bandStable; }).length + ' of 8 indicators change interpretation band')), ' for this configuration across the three weight levels; ',
      h('strong', null, s.allDirectionsStable ? 'every indicator stays on the same side of the baseline.' : 'some indicators cross the baseline.')));
    host.appendChild(h('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': 'Sensitivity table' }, h('table', null,
      h('caption', null, 'Scores for configuration ' + E.encodeConfig(state.config) + ' at three weight levels'),
      h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Indicator'), s.levels.map(function (l) { return h('th', { scope: 'col', class: 'num' }, Math.round(l * 100) + '%'); }), h('th', { scope: 'col' }, 'Band stable?'), h('th', { scope: 'col' }, 'Direction vs. baseline stable?'))),
      h('tbody', null, s.indicators.map(function (i) {
        return h('tr', null, h('th', { scope: 'row' }, IND[i.indicator].name), i.values.map(function (v) { return h('td', { class: 'num' }, String(v)); }),
          h('td', null, i.bandStable ? '✓ Yes' : '⚠ No — interpretation depends on weights'), h('td', null, i.directionStable ? '✓ Yes' : '⚠ No'));
      })))));
    var A = CL.store.get('policyA', null), B = CL.store.get('policyB', null);
    if (A && B && E.validateConfiguration(A.config).valid && E.validateConfiguration(B.config).valid) {
      var cs = E.compareSensitivity(A.config, B.config);
      host.appendChild(h('h4', { style: { marginTop: '1rem' } }, 'Is the Policy A vs. Policy B comparison robust?'));
      host.appendChild(h('div', { class: 'table-wrap' }, h('table', null,
        h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Indicator'), h('th', { scope: 'col' }, 'Higher at 80% / 100% / 120%'), h('th', { scope: 'col' }, 'Stable?'))),
        h('tbody', null, cs.map(function (c) { return h('tr', null, h('th', { scope: 'row' }, IND[c.indicator].name), h('td', null, c.favored.join(' / ')), h('td', null, c.stable ? '✓ Yes' : '⚠ No')); })))));
    } else {
      host.appendChild(h('p', { class: 'small muted' }, 'Save a Policy A and Policy B to also test whether the comparison between them is robust to weight changes.'));
    }
  }

  /* ---------------- Tabs ---------------- */
  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      CL.store.set('tab', tab.id);
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, j = null;
        if (k === 'ArrowRight') j = (i + 1) % tabs.length; else if (k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') j = 0; else if (k === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); select(tabs[j], true); }
      });
    });
    var saved = document.getElementById(CL.store.get('tab', 'tab-why'));
    if (saved) select(saved);
    window.CLSelectTab = function (id) { var t = document.getElementById(id); if (t) select(t); };
  }

  /* ---------------- Toolbar ---------------- */
  function toCsv() {
    var q = function (s) { s = String(s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    var lines = [['CreditLens educational simulation — hypothetical weights; not a credit score or compliance assessment'], [], ['Decision', 'Option', 'Label']];
    M.VARIABLES.forEach(function (v) { lines.push([v.id + ' ' + v.name, state.config[v.id], optionOf(v.id, state.config[v.id]).label]); });
    lines.push([], ['Weight sensitivity', state.sens], [], ['Indicator', 'Direct', 'Interactions', 'Raw', 'Final', 'Interpretation']);
    M.INDICATORS.forEach(function (i) { lines.push([i.name, result.directSum[i.id], result.interactionSum[i.id], result.rawScores[i.id], result.scores[i.id], result.bands[i.id].label]); });
    lines.push([], ['Rule ID', 'Type', 'Indicator', 'Base weight', 'Applied effect', 'Sources']);
    M.INDICATORS.forEach(function (i) { result.contributions[i.id].forEach(function (c) { lines.push([c.ruleId, c.type, i.id, c.baseEffect, c.effect, c.sources.join(' ')]); }); });
    return lines.map(function (l) { return l.map(q).join(','); }).join('\r\n');
  }
  function initToolbar() {
    document.getElementById('btnReset').addEventListener('click', function () {
      state.config = E.defaultConfiguration(); state.sens = 1; document.getElementById('sensSelect').value = '1';
      syncRadios(); render(); toast('Reset: all decisions set to option B and weights to 100%.');
    });
    function save(slot) {
      var code = E.encodeConfig(state.config), p = E.matchPreset(state.config);
      var name = p === 'custom' ? 'Custom ' + code : M.PRESETS.filter(function (x) { return x.id === p; })[0].name;
      CL.store.set('policy' + slot, { config: JSON.parse(JSON.stringify(state.config)), name: name });
      render(); toast('Saved current configuration as Policy ' + slot + ' (' + name + '). Open the “Compare policies” tab.');
    }
    document.getElementById('btnSaveA').addEventListener('click', function () { save('A'); });
    document.getElementById('btnSaveB').addEventListener('click', function () { save('B'); });
    document.getElementById('btnExportJson').addEventListener('click', function () {
      var extra = { generatedAt: new Date().toISOString(), personaPerspectives: E.getPersonaPerspectives(result).map(function (p) { return { persona: p.persona.name, notes: p.notes.map(function (n) { return { id: n.id, direction: n.direction, text: n.text }; }) }; }) };
      CL.download('creditlens-' + E.encodeConfig(state.config) + '.json', E.serializeResults(result, extra), 'application/json');
      toast('Exported JSON.');
    });
    document.getElementById('btnExportCsv').addEventListener('click', function () {
      CL.download('creditlens-' + E.encodeConfig(state.config) + '.csv', '﻿' + toCsv(), 'text/csv;charset=utf-8');
      toast('Exported CSV.');
    });
    document.getElementById('btnCopyLink').addEventListener('click', function () {
      var link = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { toast('Link copied: anyone opening it sees this exact configuration.'); }, function () { toast(link); });
      else toast(link);
    });
    document.getElementById('btnPrint').addEventListener('click', function () { window.print(); });
    var sens = document.getElementById('sensSelect');
    sens.value = String(state.sens);
    sens.addEventListener('change', function () { state.sens = parseFloat(sens.value); render(); toast('Weights scaled to ' + Math.round(state.sens * 100) + '%. Policy decisions unchanged.'); });
    var toggle = document.getElementById('controlsToggle'), controls = document.querySelector('.controls');
    toggle.addEventListener('click', function () {
      var collapsed = controls.classList.toggle('collapsed');
      toggle.setAttribute('aria-expanded', String(!collapsed)); toggle.textContent = collapsed ? 'Show' : 'Hide';
    });
  }

  /* ---------------- Print header ---------------- */
  function initPrintHeader() {
    var main = document.getElementById('main');
    var ph = h('div', { class: 'print-header', style: { display: 'none' } });
    main.insertBefore(ph, main.firstChild);
    window.addEventListener('beforeprint', function () {
      clear(ph).appendChild(h('div', null,
        h('h1', { style: { fontSize: '16pt' } }, 'CreditLens Simulation Report'),
        h('p', null, 'UPOU · MIS · IS 201 – Computer Ethics · Group: ' + CL.CONFIG.groupName + ' · Submitted to: ' + CL.CONFIG.submittedTo.name + ', ' + CL.CONFIG.submittedTo.unit),
        h('p', null, 'Configuration ' + E.encodeConfig(state.config) + ' · weight sensitivity ' + Math.round(state.sens * 100) + '% · generated ' + new Date().toLocaleString()),
        h('p', null, h('strong', null, 'Educational simulation with hypothetical weights. Not a credit score, lending decision, prediction, or legal compliance assessment.'))));
    });
  }

  /* ---------------- Init ---------------- */
  buildPresets();
  buildControls();
  initTabs();
  initToolbar();
  initPrintHeader();
  render();
  document.addEventListener('creditlens:theme', function () { /* charts use CSS variables; no redraw needed */ });
})();
