/*
 * CreditLens — automated rule-engine tests.
 * Run in Node:     node tests/rule-engine.test.js
 * Run in browser:  open tests/validation.html
 * No test framework required. Results are computed live — never hard-coded.
 */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var E = isNode ? require('../assets/js/rule-engine.js') : root.CreditLensEngine;
  var M = E.MODEL;

  var results = [];
  function test(group, name, fn) {
    var t0 = Date.now();
    try { var detail = fn(); results.push({ group: group, name: name, pass: true, detail: detail || '', ms: Date.now() - t0 }); }
    catch (e) { results.push({ group: group, name: name, pass: false, detail: e && e.message ? e.message : String(e), ms: Date.now() - t0 }); }
  }
  function assert(c, msg) { if (!c) throw new Error(msg || 'Assertion failed'); }
  function eq(a, b, msg) { if (a !== b) throw new Error((msg || 'Expected equality') + ': expected ' + JSON.stringify(b) + ', got ' + JSON.stringify(a)); }

  var ALL_B = E.defaultConfiguration();
  function cfgWith(over) { var c = {}; Object.keys(ALL_B).forEach(function (k) { c[k] = over[k] || ALL_B[k]; }); return c; }
  function contrib(res, ind, id) { return res.contributions[ind].filter(function (c) { return c.ruleId === id; }); }

  /* ---------------- 1. Individual rules ---------------- */
  test('Direct rules', 'Every direct rule contributes exactly its declared effect when its option is selected', function () {
    E.RULES.forEach(function (r) {
      var o = {}; o[r.variable] = r.option;
      var res = E.calculateConsequences(cfgWith(o));
      var c = contrib(res, r.indicator, r.id);
      eq(c.length, 1, r.id + ' applied count');
      eq(c[0].effect, r.effect, r.id + ' effect');
    });
    return E.RULES.length + ' direct rules checked';
  });
  test('Direct rules', 'Rules for unselected options are never applied', function () {
    var res = E.calculateConsequences(ALL_B);
    res.appliedRules.forEach(function (r) { eq(r.option, 'B', r.id); });
    return res.appliedRules.length + ' rules applied for all-B';
  });
  test('Direct rules', 'Worked example: all-B Financial Inclusion = 50 + 10 + 5 + 0 + 5 + 5(INT-01a) = 75', function () {
    var res = E.calculateConsequences(ALL_B);
    eq(res.rawScores.INC, 75, 'INC');
    return 'INC = ' + res.rawScores.INC;
  });

  /* ---------------- 2. Interactions ---------------- */
  test('Interactions', 'Each interaction branch applies its declared effects only when its conditions hold', function () {
    E.BRANCHES.forEach(function (b) {
      var o = {}; Object.keys(b.when).forEach(function (v) { o[v] = b.when[v][0]; });
      var res = E.calculateConsequences(cfgWith(o));
      var active = res.activeInteractions.map(function (x) { return x.id; });
      assert(active.indexOf(b.id) !== -1, b.id + ' should be active');
      b.effects.forEach(function (e) {
        var c = contrib(res, e.indicator, b.id);
        eq(c.length, 1, b.id + ' on ' + e.indicator);
        eq(c[0].effect, e.effect, b.id + ' effect on ' + e.indicator);
      });
    });
    return E.BRANCHES.length + ' branches checked';
  });
  test('Interactions', 'Interactions are not triggered when only one of the two conditions holds', function () {
    // INT-01b requires V1=C AND V2=C
    var r1 = E.calculateConsequences(cfgWith({ V1: 'C', V2: 'B' }));
    var r2 = E.calculateConsequences(cfgWith({ V1: 'B', V2: 'C' }));
    assert(!r1.activeInteractions.some(function (x) { return x.id === 'INT-01b'; }), 'INT-01b with V2=B');
    assert(!r2.activeInteractions.some(function (x) { return x.id === 'INT-01b'; }), 'INT-01b with V1=B');
    var r3 = E.calculateConsequences(cfgWith({ V3: 'B', V5: 'A' }));
    assert(!r3.activeInteractions.some(function (x) { return x.interaction === 'INT-05'; }), 'INT-05 requires V3=C');
    return 'Partial conditions correctly inactive';
  });
  test('Interactions', 'Branches of the same interaction are mutually exclusive across all 6,561 configurations', function () {
    var bad = 0;
    E.enumerateConfigurations().forEach(function (cfg) {
      M.INTERACTIONS.forEach(function (it) {
        var n = it.branches.filter(function (b) {
          return Object.keys(b.when).every(function (v) { return b.when[v].indexOf(cfg[v]) !== -1; });
        }).length;
        if (n > 1) bad++;
      });
    });
    eq(bad, 0, 'overlapping branches');
    return 'No overlapping branch conditions';
  });
  test('Interactions', 'At least four interactions involve unique variable pairs', function () {
    var pairs = {};
    M.INTERACTIONS.forEach(function (it) { pairs[it.variables.slice().sort().join('×')] = true; });
    assert(Object.keys(pairs).length >= 4, 'unique pairs');
    eq(Object.keys(pairs).length, M.INTERACTIONS.length, 'each interaction uses a different pair');
    return Object.keys(pairs).length + ' unique pairs: ' + Object.keys(pairs).join(', ');
  });

  /* ---------------- 3. Duplicate prevention ---------------- */
  test('Duplicates', 'No rule or interaction is applied more than once in any configuration', function () {
    var bad = 0;
    E.enumerateConfigurations().forEach(function (cfg) {
      var res = E.calculateConsequences(cfg), seen = {};
      res.appliedRules.concat(res.activeInteractions).forEach(function (r) { if (seen[r.id]) bad++; seen[r.id] = true; });
      E.IND_IDS.forEach(function (id) {
        var s = {}; res.contributions[id].forEach(function (c) { if (s[c.ruleId]) bad++; s[c.ruleId] = true; });
      });
    });
    eq(bad, 0, 'duplicates');
    return 'Checked 6,561 configurations';
  });
  test('Duplicates', 'All rule IDs are unique', function () {
    var ids = E.RULES.map(function (r) { return r.id; }).concat(E.BRANCHES.map(function (b) { return b.id; }));
    var s = {}; ids.forEach(function (i) { assert(!s[i], 'duplicate ' + i); s[i] = true; });
    return ids.length + ' unique IDs';
  });

  /* ---------------- 4. Multiple variables per indicator ---------------- */
  test('Coverage', 'Every indicator is influenced by at least three different decision variables', function () {
    var d = E.runModelDiagnostics();
    E.IND_IDS.forEach(function (id) { assert(d.coverageCounts[id] >= 3, id + ' has ' + d.coverageCounts[id]); });
    return E.IND_IDS.map(function (id) { return id + ':' + d.coverageCounts[id]; }).join(' ');
  });
  test('Coverage', 'Every decision option has at least one non-zero modeled consequence', function () {
    var d = E.runModelDiagnostics();
    eq(d.optionsWithoutRules.length, 0, 'options without rules: ' + d.optionsWithoutRules.join(','));
    return '24 options checked';
  });
  test('Coverage', 'Every decision option affects at least two indicators except where documented', function () {
    var single = [];
    M.VARIABLES.forEach(function (v) { v.options.forEach(function (o) { if (o.rules.length < 2) single.push(v.id + o.id); }); });
    // V3-B (balanced threshold) is intentionally the reference cut-off with a single limited effect.
    single.forEach(function (x) { assert(x === 'V3B', 'Undocumented single-effect option ' + x); });
    return single.length ? 'Documented single-effect option: ' + single.join(', ') : 'All options affect ≥2 indicators';
  });
  test('Coverage', 'Each indicator receives contributions from several variables in a single configuration', function () {
    var res = E.calculateConsequences(ALL_B);
    var vars = {}; E.IND_IDS.forEach(function (id) { vars[id] = {}; res.contributions[id].forEach(function (c) { vars[id][c.variable] = true; }); });
    var multi = E.IND_IDS.filter(function (id) { return Object.keys(vars[id]).length >= 2; });
    assert(multi.length >= 6, 'only ' + multi.length + ' indicators have ≥2 contributing variables under all-B');
    return multi.length + ' of 8 indicators have ≥2 contributing variables under all-B';
  });

  /* ---------------- 5. Bounds ---------------- */
  test('Bounds', 'Bounds are applied only after summing (raw may exceed, final may not)', function () {
    var res = E.calculateConsequences(E.loadPreset('dataintensive'));
    assert(res.rawScores.FAIR < 0, 'expected raw FAIR below 0, got ' + res.rawScores.FAIR);
    eq(res.scores.FAIR, 0, 'bounded FAIR');
    return 'Data-intensive FAIR raw ' + res.rawScores.FAIR + ' → final ' + res.scores.FAIR;
  });
  test('Bounds', 'Clamp function enforces 0–100', function () {
    eq(E.clamp(-12), 0); eq(E.clamp(130), 100); eq(E.clamp(47), 47);
    return 'ok';
  });

  /* ---------------- 6. Invalid input ---------------- */
  test('Validation', 'Invalid configurations are rejected with informative errors', function () {
    var cases = [null, undefined, 42, 'ABC', [], {}, cfgWith({ V1: 'D' }), (function () { var c = cfgWith({}); delete c.V8; return c; })(), (function () { var c = cfgWith({}); c.V9 = 'A'; return c; })(), cfgWith({ V2: 1 })];
    cases.forEach(function (c, i) {
      var threw = false;
      try { E.calculateConsequences(c); } catch (e) { threw = true; }
      assert(threw, 'case ' + i + ' should throw');
      assert(!E.validateConfiguration(c).valid, 'case ' + i + ' should be invalid');
    });
    return cases.length + ' invalid inputs rejected';
  });
  test('Validation', 'Lower-case and padded option values are normalized', function () {
    var c = cfgWith({}); c.V1 = ' a '; c.V2 = 'c';
    var res = E.calculateConsequences(c);
    eq(res.configuration.V1, 'A'); eq(res.configuration.V2, 'C');
    return 'normalized';
  });
  test('Validation', 'Out-of-range sensitivity multipliers are rejected', function () {
    [0, 2, -1, NaN, 'x'].forEach(function (m) {
      var threw = false; try { E.calculateConsequences(ALL_B, m); } catch (e) { threw = true; }
      assert(threw, 'multiplier ' + m);
    });
    return 'ok';
  });

  /* ---------------- 7. Presets ---------------- */
  test('Presets', 'Every preset is a valid configuration processed by the same rule engine', function () {
    M.PRESETS.forEach(function (p) {
      var cfg = E.loadPreset(p.id);
      assert(E.validateConfiguration(cfg).valid, p.id);
      var res = E.calculateConsequences(cfg);
      eq(E.matchPreset(res.configuration), p.id, 'match ' + p.id);
      assert(p.scores === undefined, 'preset must not carry fixed scores');
    });
    return M.PRESETS.length + ' presets';
  });
  test('Presets', 'No preset is best on every indicator', function () {
    var res = M.PRESETS.map(function (p) { return E.calculateConsequences(E.loadPreset(p.id)); });
    res.forEach(function (r, i) {
      var bestAll = E.IND_IDS.every(function (id) { return res.every(function (o) { return r.scores[id] >= o.scores[id]; }); });
      assert(!bestAll, M.PRESETS[i].id + ' dominates all presets');
    });
    return 'No universally best preset';
  });
  test('Presets', 'Unknown preset throws', function () {
    var threw = false; try { E.loadPreset('nope'); } catch (e) { threw = true; } assert(threw); return 'ok';
  });

  /* ---------------- 8. Comparison ---------------- */
  test('Comparison', 'Score differences equal B − A and are fully attributed to changed decisions and interactions', function () {
    var a = E.loadPreset('traditional'), b = E.loadPreset('inclusion');
    var cmp = E.comparePolicies(a, b);
    cmp.indicators.forEach(function (row) {
      eq(row.diff, E.round1(row.b - row.a), row.indicator + ' diff');
      var sum = row.causes.reduce(function (s, c) { return s + c.delta; }, 0);
      eq(E.round1(sum), row.rawDiff, row.indicator + ' attribution');
    });
    assert(cmp.changedVariables.length > 0, 'changed variables');
    return cmp.changedVariables.length + ' changed decisions; attribution exact for 8 indicators';
  });
  test('Comparison', 'Comparing a policy with itself yields zero differences', function () {
    var cmp = E.comparePolicies(ALL_B, ALL_B);
    cmp.indicators.forEach(function (r) { eq(r.diff, 0); eq(r.causes.length, 0); });
    return 'ok';
  });

  /* ---------------- 9. Sensitivity ---------------- */
  test('Sensitivity', 'Multipliers scale every contribution exactly', function () {
    var cfg = E.loadPreset('responsible');
    var base = E.calculateConsequences(cfg, 1), hi = E.calculateConsequences(cfg, 1.2);
    E.IND_IDS.forEach(function (id) {
      var expected = E.round1(50 + (base.rawScores[id] - 50) * 1.2);
      eq(hi.rawScores[id], expected, id);
    });
    return 'ok';
  });
  test('Sensitivity', 'Direct and interaction multipliers can be set independently', function () {
    var cfg = ALL_B;
    var r = E.calculateConsequences(cfg, { direct: 1, interaction: 1.2 });
    var b = E.calculateConsequences(cfg, 1);
    E.IND_IDS.forEach(function (id) { eq(E.round1(r.directSum[id]), E.round1(b.directSum[id]), id); });
    return 'ok';
  });
  test('Sensitivity', 'No option dominates another at 80%, 100%, or 120% weights', function () {
    [0.8, 1, 1.2].forEach(function (m) {
      var d = E.runModelDiagnostics(m);
      eq(d.dominance.length, 0, 'dominance at ' + m + ': ' + JSON.stringify(d.dominance));
    });
    return 'Checked 3 × 6,561 configurations';
  });
  test('Sensitivity', 'Sensitivity analysis reports stability for each indicator', function () {
    var s = E.runSensitivityAnalysis(E.loadPreset('inclusion'));
    eq(s.indicators.length, 8); eq(s.runs.length, 3);
    s.indicators.forEach(function (i) { assert(typeof i.bandStable === 'boolean'); });
    return 'Inclusion-first: ' + s.indicators.filter(function (i) { return i.bandStable; }).length + '/8 bands stable';
  });

  /* ---------------- 10. Reset & determinism ---------------- */
  test('Reset', 'Default (reset) configuration is all-B and valid', function () {
    var d = E.defaultConfiguration();
    E.VAR_IDS.forEach(function (k) { eq(d[k], 'B'); });
    assert(E.validateConfiguration(d).valid);
    var d2 = E.defaultConfiguration(); d2.V1 = 'C';
    eq(E.defaultConfiguration().V1, 'B', 'reset returns a fresh object');
    return 'ok';
  });
  test('Determinism', 'Identical inputs produce identical serialized results', function () {
    var n = 0;
    E.enumerateConfigurations().forEach(function (cfg, i) {
      if (i % 37 !== 0) return;
      eq(E.serializeResults(E.calculateConsequences(cfg)), E.serializeResults(E.calculateConsequences(JSON.parse(JSON.stringify(cfg)))), 'config ' + i);
      n++;
    });
    return n + ' configurations recomputed identically';
  });
  test('Determinism', 'Config encoding round-trips', function () {
    E.enumerateConfigurations().forEach(function (cfg) {
      var d = E.decodeConfig(E.encodeConfig(cfg));
      E.VAR_IDS.forEach(function (k) { eq(d[k], cfg[k]); });
    });
    eq(E.decodeConfig('ABCD'), null); eq(E.decodeConfig('ABCABCAX'), null);
    return 'ok';
  });

  /* ---------------- 11. Exhaustive ---------------- */
  var diag = E.runModelDiagnostics();
  test('Exhaustive', 'All 6,561 configurations produce numeric scores within 0–100 (no NaN/undefined)', function () {
    eq(diag.configurations, 6561); eq(diag.invalidValues, 0);
    return '6,561 × 8 = 52,488 scores valid';
  });
  test('Exhaustive', 'Every interaction branch is reachable', function () {
    eq(diag.unreachableBranches.length, 0, diag.unreachableBranches.join(','));
    return Object.keys(diag.branchReach).map(function (k) { return k + ':' + diag.branchReach[k]; }).join(' ');
  });
  test('Exhaustive', 'No option is universally superior to another option of the same variable (mean scores)', function () {
    eq(diag.dominance.length, 0, JSON.stringify(diag.dominance));
    return 'No dominance found';
  });
  test('Exhaustive', 'Scores do not excessively saturate (≤ 10% of configurations at 0 or 100 per indicator)', function () {
    var out = [];
    E.IND_IDS.forEach(function (id) {
      var s = diag.indicatorStats[id], pct = (s.atZero + s.atHundred) / diag.configurations * 100;
      assert(pct <= 10, id + ' saturates in ' + pct.toFixed(1) + '%');
      out.push(id + ' ' + pct.toFixed(1) + '%');
    });
    return out.join(', ');
  });
  test('Exhaustive', 'Every indicator spans a wide range across configurations (max − min ≥ 50)', function () {
    E.IND_IDS.forEach(function (id) { var s = diag.indicatorStats[id]; assert(s.max - s.min >= 50, id); });
    return E.IND_IDS.map(function (id) { var s = diag.indicatorStats[id]; return id + ' ' + s.min + '–' + s.max; }).join(', ');
  });

  /* ---------------- 12. Documentation integrity ---------------- */
  test('Documentation', 'All rules map to rationale, sources, stakeholders, assumptions and limitations', function () {
    eq(diag.unmappedRules.length, 0, diag.unmappedRules.join(','));
    E.RULES.forEach(function (r) {
      assert(r.rationale && r.sources.length && r.stakeholders.length && r.assumption && r.limitation && r.magnitude && r.verification, r.id);
    });
    E.BRANCHES.forEach(function (b) { assert(b.why && b.sources.length && b.stakeholders.length && b.assumption && b.limitation, b.id); });
    return (E.RULES.length + E.BRANCHES.length) + ' rules documented';
  });
  test('Documentation', 'All weights use the ±5/10/15/20 ordinal scale', function () {
    var allowed = [5, 10, 15, 20];
    E.RULES.forEach(function (r) { assert(allowed.indexOf(Math.abs(r.effect)) !== -1, r.id); });
    E.BRANCHES.forEach(function (b) { b.effects.forEach(function (e) { assert(allowed.indexOf(Math.abs(e.effect)) !== -1, b.id); }); });
    return 'ok';
  });
  test('Documentation', 'Persona notes reference existing rules and never contain numbers that look like scores', function () {
    M.PERSONA_RULES.forEach(function (p) {
      p.basedOn.forEach(function (id) { assert(E.RULE_INDEX[id], p.id + ' references missing ' + id); });
      assert(!/\d+\s*%|score of \d|probability/i.test(p.text), p.id + ' contains score-like text');
    });
    return M.PERSONA_RULES.length + ' persona rules';
  });
  test('Documentation', 'Stakeholder and framework references are valid', function () {
    var st = {}; M.STAKEHOLDERS.forEach(function (s) { st[s.id] = true; });
    E.RULES.concat(E.BRANCHES).forEach(function (r) {
      r.stakeholders.forEach(function (s) { assert(st[s], r.id + ' stakeholder ' + s); });
      r.frameworks.forEach(function (f) { assert(M.FRAMEWORKS[f], r.id + ' framework ' + f); });
    });
    return 'ok';
  });
  test('Documentation', 'The three required IS 201 dimensions shape indicators and rules', function () {
    ['EQ', 'GOVC', 'SUSC'].forEach(function (c) {
      var n = E.RULES.filter(function (r) { return r.concepts.indexOf(c) !== -1; }).length;
      assert(n >= 10, c + ' only in ' + n + ' rules');
    });
    return 'ok';
  });

  /* ---------------- Report ---------------- */
  var passed = results.filter(function (r) { return r.pass; }).length;
  var summary = { total: results.length, passed: passed, failed: results.length - passed, results: results, diagnostics: diag, ranAt: new Date().toISOString() };

  if (isNode) {
    var groups = {};
    results.forEach(function (r) { (groups[r.group] = groups[r.group] || []).push(r); });
    Object.keys(groups).forEach(function (g) {
      console.log('\n' + g);
      groups[g].forEach(function (r) { console.log('  ' + (r.pass ? 'PASS' : 'FAIL') + '  ' + r.name + (r.detail ? '\n        → ' + r.detail : '')); });
    });
    console.log('\n' + passed + ' / ' + results.length + ' tests passed. (' + summary.ranAt + ')');
    module.exports = summary;
    if (require.main === module && passed !== results.length) process.exitCode = 1;
  } else {
    root.CREDITLENS_TEST_RESULTS = summary;
  }
})(typeof window !== 'undefined' ? window : this);
