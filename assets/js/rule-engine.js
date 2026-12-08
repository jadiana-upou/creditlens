/*
 * CreditLens — rule-engine.js
 * Pure, deterministic rule engine. No randomness, no network, no DOM.
 * Works in the browser (window.CreditLensEngine) and in Node (module.exports).
 *
 *   Indicator Score = Baseline + Σ Direct Rule Effects + Σ Interaction Effects
 *   Final Score     = max(0, min(100, Raw Score))   (bounds applied LAST)
 */
(function (root, factory) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = factory(require('./model-data.js'));
  } else {
    root.CreditLensEngine = factory(root.CREDITLENS_MODEL);
  }
})(typeof window !== 'undefined' ? window : this, function (M) {
  'use strict';

  var VAR_IDS = M.VARIABLES.map(function (v) { return v.id; });
  var IND_IDS = M.INDICATORS.map(function (i) { return i.id; });
  var OPTION_IDS = ['A', 'B', 'C'];

  /* ---------------- Rule compilation (single source of truth) -------- */
  var RULES = [];            // flat list of direct rules
  var RULES_BY_OPTION = {};  // "V1:A" -> [rules]
  var RULE_INDEX = {};       // id -> rule or interaction branch
  var SOURCE_INDEX = {};
  M.SOURCES.forEach(function (s) { SOURCE_INDEX[s.id] = s; });

  function tierLabel(effect) {
    var a = Math.abs(effect);
    for (var i = 0; i < M.WEIGHT_SCALE.length; i++) if (M.WEIGHT_SCALE[i].value === a) return M.WEIGHT_SCALE[i].label;
    return 'Non-standard weight';
  }
  function verificationOf(srcIds) {
    var all = srcIds.every(function (id) { return SOURCE_INDEX[id] && SOURCE_INDEX[id].verification === 'checked'; });
    var any = srcIds.some(function (id) { return SOURCE_INDEX[id] && SOURCE_INDEX[id].verification === 'checked'; });
    if (all) return 'Sources located online; group must confirm relevant passages';
    if (any) return 'Partially located; PENDING VERIFICATION by group';
    return 'PENDING VERIFICATION by group';
  }
  function conceptsFor(variable, indicatorId) {
    var ind = M.INDICATORS.filter(function (i) { return i.id === indicatorId; })[0];
    var set = {}; set[ind.concept] = true;
    variable.concepts.forEach(function (c) { set[c] = true; });
    return Object.keys(set);
  }

  M.VARIABLES.forEach(function (v) {
    v.options.forEach(function (o) {
      var key = v.id + ':' + o.id;
      RULES_BY_OPTION[key] = [];
      o.rules.forEach(function (r) {
        var rule = {
          id: 'R-' + v.id + o.id + '-' + r.indicator,
          type: 'direct',
          variable: v.id, variableName: v.name,
          option: o.id, optionLabel: o.label, optionShort: o.short,
          indicator: r.indicator,
          effect: r.effect,
          tier: tierLabel(r.effect),
          rationale: r.rationale,
          magnitude: r.magnitude || (tierLabel(r.effect) + ' (±' + Math.abs(r.effect) + '): assigned relative to other effects on the same indicator; hypothetical group judgment.'),
          sources: r.sources.slice(),
          stakeholders: r.stakeholders.slice(),
          frameworks: (r.frameworks || []).slice(),
          concepts: conceptsFor(v, r.indicator),
          assumption: o.assumption,
          limitation: o.limitation,
          verification: verificationOf(r.sources),
          approval: M.META.weightStatus
        };
        if (RULE_INDEX[rule.id]) throw new Error('Duplicate rule id ' + rule.id);
        RULES.push(rule);
        RULES_BY_OPTION[key].push(rule);
        RULE_INDEX[rule.id] = rule;
      });
    });
  });

  var BRANCHES = [];
  M.INTERACTIONS.forEach(function (it) {
    it.branches.forEach(function (b) {
      var br = {
        id: b.id, type: 'interaction', interaction: it.id, interactionName: it.name,
        variables: it.variables.slice(), label: b.label, when: b.when, why: it.why,
        effects: b.effects.map(function (e) {
          return { indicator: e.indicator, effect: e.effect, rationale: e.rationale, tier: tierLabel(e.effect) };
        }),
        sources: b.sources.slice(), stakeholders: b.stakeholders.slice(), frameworks: b.frameworks.slice(),
        concepts: it.concepts.slice(), assumption: b.assumption, limitation: b.limitation,
        verification: verificationOf(b.sources), approval: M.META.weightStatus
      };
      if (RULE_INDEX[br.id]) throw new Error('Duplicate rule id ' + br.id);
      RULE_INDEX[br.id] = br;
      BRANCHES.push(br);
    });
  });

  /* ---------------- Helpers ---------------------------------------- */
  function clamp(x) { return Math.max(M.META.min, Math.min(M.META.max, x)); }
  function round1(x) { return Math.round(x * 10) / 10; }
  function band(score) {
    for (var i = 0; i < M.BANDS.length; i++) {
      if (score >= M.BANDS[i].min && score <= M.BANDS[i].max) return M.BANDS[i];
    }
    return M.BANDS[M.BANDS.length - 1];
  }
  function matches(when, cfg) {
    return Object.keys(when).every(function (vid) { return when[vid].indexOf(cfg[vid]) !== -1; });
  }

  /* ---------------- Validation ------------------------------------- */
  function validateConfiguration(config) {
    var errors = [];
    if (config === null || typeof config !== 'object' || Array.isArray(config)) {
      return { valid: false, errors: ['Configuration must be an object mapping V1–V8 to A, B, or C.'], normalized: null };
    }
    var normalized = {};
    VAR_IDS.forEach(function (vid) {
      var val = config[vid];
      if (typeof val === 'string') val = val.trim().toUpperCase();
      if (OPTION_IDS.indexOf(val) === -1) errors.push(vid + ' must be one of A, B, C (received ' + JSON.stringify(config[vid]) + ').');
      else normalized[vid] = val;
    });
    Object.keys(config).forEach(function (k) {
      if (VAR_IDS.indexOf(k) === -1) errors.push('Unknown decision variable: ' + k + '.');
    });
    return { valid: errors.length === 0, errors: errors, normalized: errors.length ? null : normalized };
  }

  function normalizeSensitivity(s) {
    if (s === undefined || s === null) return { direct: 1, interaction: 1 };
    if (typeof s === 'number') s = { direct: s, interaction: s };
    else if (typeof s !== 'object' || Array.isArray(s)) throw new RangeError('Sensitivity must be a number or {direct, interaction}.');
    var out = { direct: s.direct === undefined ? 1 : s.direct, interaction: s.interaction === undefined ? 1 : s.interaction };
    ['direct', 'interaction'].forEach(function (k) {
      if (typeof out[k] !== 'number' || !isFinite(out[k]) || out[k] < 0.5 || out[k] > 1.5) {
        throw new RangeError('Sensitivity multiplier "' + k + '" must be a number between 0.5 and 1.5.');
      }
    });
    return out;
  }

  /* ---------------- Core calculation ------------------------------- */
  function calculateConsequences(configuration, sensitivity) {
    var v = validateConfiguration(configuration);
    if (!v.valid) { var err = new TypeError(v.errors.join(' ')); err.errors = v.errors; throw err; }
    var cfg = v.normalized;
    var sens = normalizeSensitivity(sensitivity);

    var contributions = {};
    IND_IDS.forEach(function (id) { contributions[id] = []; });
    var appliedRules = [];
    var applied = {}; // duplicate guard

    VAR_IDS.forEach(function (vid) {
      RULES_BY_OPTION[vid + ':' + cfg[vid]].forEach(function (rule) {
        if (applied[rule.id]) return;
        applied[rule.id] = true;
        var eff = rule.effect * sens.direct;
        appliedRules.push(rule);
        contributions[rule.indicator].push({ ruleId: rule.id, type: 'direct', variable: vid, option: cfg[vid], label: rule.variableName + ': ' + rule.optionShort, baseEffect: rule.effect, effect: eff, rationale: rule.rationale, sources: rule.sources });
      });
    });

    var activeInteractions = [];
    var interactionStatus = [];
    M.INTERACTIONS.forEach(function (it) {
      var activeBranch = null;
      it.branches.forEach(function (b) {
        if (!activeBranch && matches(b.when, cfg)) activeBranch = RULE_INDEX[b.id];
      });
      interactionStatus.push({ id: it.id, name: it.name, active: !!activeBranch, branch: activeBranch ? activeBranch.id : null, label: activeBranch ? activeBranch.label : null });
      if (activeBranch && !applied[activeBranch.id]) {
        applied[activeBranch.id] = true;
        activeInteractions.push(activeBranch);
        activeBranch.effects.forEach(function (e) {
          var eff = e.effect * sens.interaction;
          contributions[e.indicator].push({ ruleId: activeBranch.id, type: 'interaction', variable: it.variables.join('×'), label: it.name + ' — ' + activeBranch.label, baseEffect: e.effect, effect: eff, rationale: e.rationale, sources: activeBranch.sources });
        });
      }
    });

    var raw = {}, scores = {}, bands = {}, directSum = {}, interactionSum = {};
    IND_IDS.forEach(function (id) {
      var d = 0, x = 0;
      contributions[id].forEach(function (c) { if (c.type === 'direct') d += c.effect; else x += c.effect; });
      directSum[id] = round1(d); interactionSum[id] = round1(x);
      raw[id] = round1(M.META.baseline + d + x);
      scores[id] = clamp(raw[id]);
      bands[id] = band(scores[id]);
    });

    var srcSet = {};
    appliedRules.concat(activeInteractions).forEach(function (r) { r.sources.forEach(function (s) { srcSet[s] = true; }); });

    var result = {
      configuration: cfg,
      sensitivity: sens,
      baseline: M.META.baseline,
      rawScores: raw,
      scores: scores,
      bands: bands,
      directSum: directSum,
      interactionSum: interactionSum,
      contributions: contributions,
      appliedRules: appliedRules,
      activeInteractions: activeInteractions,
      interactionStatus: interactionStatus,
      sourceIds: Object.keys(srcSet).sort(),
      warnings: M.WARNINGS.filter(function (w) { return matches(w.when, cfg); }),
      clamped: IND_IDS.filter(function (id) { return raw[id] !== scores[id]; })
    };
    result.stakeholderEffects = aggregateStakeholderImpacts(result);
    result.tradeoffs = identifyTradeoffs(result);
    return result;
  }

  /* ---------------- Stakeholders ----------------------------------- */
  var INDICATOR_RIGHTS = {
    INC: 'Access to financial services', FAIR: 'Equal and non-discriminatory treatment', GOV: 'Right to explanation and to contest',
    SUS: 'Environmental and intergenerational interests', PRIV: 'Data privacy and correction rights', RISK: 'Protection from over-indebtedness / institutional soundness',
    SEC: 'Security of personal information', OPS: 'Reasonable workload and service quality'
  };

  function bestAlternative(variable, indicator, currentOption) {
    var v = M.VARIABLES.filter(function (x) { return x.id === variable; })[0];
    var best = null;
    v.options.forEach(function (o) {
      if (o.id === currentOption) return;
      var eff = 0;
      o.rules.forEach(function (r) { if (r.indicator === indicator) eff += r.effect; });
      if (best === null || eff > best.effect) best = { option: o.id, label: o.short, effect: eff };
    });
    return best;
  }

  function aggregateStakeholderImpacts(result) {
    var items = result.appliedRules.map(function (r) {
      return { id: r.id, stakeholders: r.stakeholders, entries: [{ indicator: r.indicator, effect: r.effect * result.sensitivity.direct, rationale: r.rationale }], variable: r.variable, option: r.option, type: 'direct' };
    }).concat(result.activeInteractions.map(function (b) {
      return { id: b.id, stakeholders: b.stakeholders, entries: b.effects.map(function (e) { return { indicator: e.indicator, effect: e.effect * result.sensitivity.interaction, rationale: e.rationale }; }), type: 'interaction', interaction: b.interaction };
    }));

    return M.STAKEHOLDERS.map(function (s) {
      var benefits = [], harms = [], rights = {}, mitigations = [], mitSeen = {};
      items.forEach(function (it) {
        if (it.stakeholders.indexOf(s.id) === -1) return;
        it.entries.forEach(function (e) {
          var row = { ruleId: it.id, indicator: e.indicator, effect: round1(e.effect), text: e.rationale };
          if (e.effect > 0) benefits.push(row);
          else if (e.effect < 0) {
            harms.push(row);
            rights[INDICATOR_RIGHTS[e.indicator]] = true;
            if (it.type === 'direct') {
              var alt = bestAlternative(it.variable, e.indicator, it.option);
              var key = it.variable + ':' + alt.option + ':' + e.indicator;
              if (alt && alt.effect > e.effect && !mitSeen[key]) {
                mitSeen[key] = true;
                var vname = M.VARIABLES.filter(function (x) { return x.id === it.variable; })[0].name;
                mitigations.push({ ruleId: it.id, text: vname + ': option ' + alt.option + ' (' + alt.label + ') would change the direct ' + e.indicator + ' effect from ' + e.effect + ' to ' + (alt.effect > 0 ? '+' : '') + alt.effect + ' — with its own trade-offs.' });
              }
            } else {
              var key2 = it.id;
              if (!mitSeen[key2]) { mitSeen[key2] = true; mitigations.push({ ruleId: it.id, text: 'Changing either decision in ' + it.interaction + ' deactivates this combined effect.' }); }
            }
          }
        });
      });
      var gain = benefits.reduce(function (a, b) { return a + b.effect; }, 0);
      var loss = harms.reduce(function (a, b) { return a + b.effect; }, 0);
      var distribution;
      if (!benefits.length && !harms.length) distribution = 'Not directly affected by the active rules.';
      else if (gain + loss >= 15) distribution = 'Modeled benefits clearly outweigh modeled burdens for this group.';
      else if (gain + loss <= -15) distribution = 'This group bears more modeled burdens than benefits.';
      else distribution = 'Benefits and burdens are mixed for this group.';
      return {
        id: s.id, name: s.name, interest: s.interest, baseRights: s.rights,
        benefits: benefits, harms: harms, net: round1(gain + loss), gain: round1(gain), loss: round1(loss),
        rightsAffected: Object.keys(rights), distribution: distribution, mitigations: mitigations
      };
    });
  }

  /* ---------------- Trade-offs ------------------------------------- */
  function identifyTradeoffs(result) {
    var decisionTradeoffs = VAR_IDS.map(function (vid) {
      var rules = RULES_BY_OPTION[vid + ':' + result.configuration[vid]];
      var v = M.VARIABLES.filter(function (x) { return x.id === vid; })[0];
      var o = v.options.filter(function (x) { return x.id === result.configuration[vid]; })[0];
      return {
        variable: vid, variableName: v.name, option: o.id, optionShort: o.short,
        gains: rules.filter(function (r) { return r.effect > 0; }).map(function (r) { return { indicator: r.indicator, effect: r.effect, ruleId: r.id }; }),
        costs: rules.filter(function (r) { return r.effect < 0; }).map(function (r) { return { indicator: r.indicator, effect: r.effect, ruleId: r.id }; })
      };
    });
    var tensions = M.TRADEOFFS.filter(function (t) {
      return result.scores[t.a] >= 60 && result.scores[t.b] < 50;
    }).map(function (t) {
      return { id: t.id, a: t.a, b: t.b, scoreA: result.scores[t.a], scoreB: result.scores[t.b], frameworks: t.frameworks, text: t.text };
    });
    return { decisions: decisionTradeoffs, tensions: tensions };
  }

  /* ---------------- Personas --------------------------------------- */
  function getPersonaPerspectives(result) {
    var cfg = result.configuration;
    var activeBranchIds = result.activeInteractions.map(function (b) { return b.id; });
    return M.PERSONAS.map(function (p) {
      var notes = M.PERSONA_RULES.filter(function (pr) {
        if (pr.persona !== p.id && pr.persona !== 'all') return false;
        if (pr.options === null) return activeBranchIds.indexOf(pr.trigger) !== -1;
        return pr.options.indexOf(cfg[pr.trigger]) !== -1;
      });
      return { persona: p, notes: notes };
    });
  }

  /* ---------------- Presets ---------------------------------------- */
  function loadPreset(id) {
    var p = M.PRESETS.filter(function (x) { return x.id === id; })[0];
    if (!p) throw new Error('Unknown preset: ' + id);
    var cfg = {}; VAR_IDS.forEach(function (k) { cfg[k] = p.config[k]; });
    return cfg;
  }
  function defaultConfiguration() {
    var cfg = {}; VAR_IDS.forEach(function (k) { cfg[k] = 'B'; }); return cfg;
  }
  function matchPreset(cfg) {
    var p = M.PRESETS.filter(function (x) { return VAR_IDS.every(function (k) { return x.config[k] === cfg[k]; }); })[0];
    return p ? p.id : 'custom';
  }

  /* ---------------- Breakdown -------------------------------------- */
  function getCalculationBreakdown(result) {
    return IND_IDS.map(function (id) {
      var ind = M.INDICATORS.filter(function (x) { return x.id === id; })[0];
      var parts = ['' + result.baseline];
      result.contributions[id].forEach(function (c) { parts.push((c.effect >= 0 ? '+ ' : '− ') + round1(Math.abs(c.effect))); });
      return {
        indicator: id, name: ind.name, baseline: result.baseline,
        contributions: result.contributions[id],
        direct: result.directSum[id], interaction: result.interactionSum[id],
        raw: result.rawScores[id], final: result.scores[id], clamped: result.rawScores[id] !== result.scores[id],
        formula: parts.join(' ') + ' = ' + result.rawScores[id] + (result.rawScores[id] !== result.scores[id] ? ' → bounded to ' + result.scores[id] : '')
      };
    });
  }

  /* ---------------- Comparison ------------------------------------- */
  function comparePolicies(cfgA, cfgB, sensitivity) {
    var a = calculateConsequences(cfgA, sensitivity), b = calculateConsequences(cfgB, sensitivity);
    var changed = VAR_IDS.filter(function (k) { return a.configuration[k] !== b.configuration[k]; });
    var aInt = a.activeInteractions.map(function (x) { return x.id; }), bInt = b.activeInteractions.map(function (x) { return x.id; });
    var indicators = IND_IDS.map(function (id) {
      // exact attribution of raw differences (before bounding)
      var causes = [];
      changed.forEach(function (vid) {
        var sum = function (res) { return res.contributions[id].filter(function (c) { return c.type === 'direct' && c.variable === vid; }).reduce(function (s, c) { return s + c.effect; }, 0); };
        var d = round1(sum(b) - sum(a));
        if (d !== 0) causes.push({ kind: 'decision', variable: vid, from: a.configuration[vid], to: b.configuration[vid], delta: d });
      });
      var intSum = function (res) {
        var m = {}; res.contributions[id].filter(function (c) { return c.type === 'interaction'; }).forEach(function (c) { m[c.ruleId] = (m[c.ruleId] || 0) + c.effect; }); return m;
      };
      var ia = intSum(a), ib = intSum(b), keys = {};
      Object.keys(ia).concat(Object.keys(ib)).forEach(function (k) { keys[k] = true; });
      Object.keys(keys).sort().forEach(function (k) {
        var d = round1((ib[k] || 0) - (ia[k] || 0));
        if (d !== 0) causes.push({ kind: 'interaction', id: k, active: ib[k] !== undefined ? 'B' : 'A', delta: d });
      });
      return {
        indicator: id, a: a.scores[id], b: b.scores[id], diff: round1(b.scores[id] - a.scores[id]),
        rawDiff: round1(b.rawScores[id] - a.rawScores[id]), causes: causes
      };
    });
    var stake = a.stakeholderEffects.map(function (sa, i) {
      var sb = b.stakeholderEffects[i];
      return { id: sa.id, name: sa.name, netA: sa.net, netB: sb.net, diff: round1(sb.net - sa.net) };
    });
    return {
      a: a, b: b, changedVariables: changed, indicators: indicators, stakeholders: stake,
      interactionsOnlyInA: aInt.filter(function (x) { return bInt.indexOf(x) === -1; }),
      interactionsOnlyInB: bInt.filter(function (x) { return aInt.indexOf(x) === -1; }),
      gainsForB: indicators.filter(function (x) { return x.diff > 0; }).map(function (x) { return x.indicator; }),
      gainsForA: indicators.filter(function (x) { return x.diff < 0; }).map(function (x) { return x.indicator; })
    };
  }

  /* ---------------- Sensitivity ------------------------------------ */
  function runSensitivityAnalysis(config, levels) {
    levels = levels || M.META.sensitivityLevels;
    var runs = levels.map(function (m) { return { multiplier: m, result: calculateConsequences(config, m) }; });
    var ref = calculateConsequences(config, 1);
    var indicators = IND_IDS.map(function (id) {
      var vals = runs.map(function (r) { return r.result.scores[id]; });
      var bandsSeen = {}; runs.forEach(function (r) { bandsSeen[r.result.bands[id].id] = true; });
      var direction = function (x) { return x > M.META.baseline ? 'above' : (x < M.META.baseline ? 'below' : 'at'); };
      var dirs = {}; vals.forEach(function (x) { dirs[direction(x)] = true; });
      return {
        indicator: id, values: vals, min: Math.min.apply(null, vals), max: Math.max.apply(null, vals),
        bandStable: Object.keys(bandsSeen).length === 1, directionStable: Object.keys(dirs).length === 1,
        reference: ref.scores[id]
      };
    });
    return {
      levels: levels, runs: runs, indicators: indicators,
      allBandsStable: indicators.every(function (i) { return i.bandStable; }),
      allDirectionsStable: indicators.every(function (i) { return i.directionStable; })
    };
  }

  function compareSensitivity(cfgA, cfgB, levels) {
    levels = levels || M.META.sensitivityLevels;
    return IND_IDS.map(function (id) {
      var signs = levels.map(function (m) {
        var d = calculateConsequences(cfgB, m).scores[id] - calculateConsequences(cfgA, m).scores[id];
        return d > 0 ? 'B' : (d < 0 ? 'A' : '=');
      });
      return { indicator: id, favored: signs, stable: signs.every(function (s) { return s === signs[0]; }) };
    });
  }

  /* ---------------- Serialization ---------------------------------- */
  function serializeResults(result, extra) {
    var payload = {
      tool: M.META.title, modelVersion: M.META.version,
      disclaimer: 'Educational simulation with hypothetical weights. Not a credit score, lending decision, prediction, or legal compliance assessment.',
      configuration: result.configuration,
      decisions: VAR_IDS.map(function (vid) {
        var v = M.VARIABLES.filter(function (x) { return x.id === vid; })[0];
        var o = v.options.filter(function (x) { return x.id === result.configuration[vid]; })[0];
        return { variable: vid, name: v.name, option: o.id, label: o.label };
      }),
      sensitivity: result.sensitivity,
      indicators: IND_IDS.map(function (id) {
        var ind = M.INDICATORS.filter(function (x) { return x.id === id; })[0];
        return { id: id, name: ind.name, raw: result.rawScores[id], score: result.scores[id], interpretation: result.bands[id].label, direct: result.directSum[id], interaction: result.interactionSum[id] };
      }),
      appliedRules: result.appliedRules.map(function (r) { return { id: r.id, indicator: r.indicator, effect: r.effect, sources: r.sources }; }),
      activeInteractions: result.activeInteractions.map(function (b) { return { id: b.id, label: b.label, effects: b.effects.map(function (e) { return { indicator: e.indicator, effect: e.effect }; }) }; }),
      warnings: result.warnings.map(function (w) { return w.text; }),
      sources: result.sourceIds
    };
    if (extra) Object.keys(extra).forEach(function (k) { payload[k] = extra[k]; });
    return JSON.stringify(payload, null, 2);
  }
  function encodeConfig(cfg) { return VAR_IDS.map(function (k) { return cfg[k]; }).join(''); }
  function decodeConfig(str) {
    if (typeof str !== 'string' || !/^[ABCabc]{8}$/.test(str)) return null;
    var cfg = {}; VAR_IDS.forEach(function (k, i) { cfg[k] = str[i].toUpperCase(); }); return cfg;
  }

  /* ---------------- Enumeration & diagnostics ---------------------- */
  function enumerateConfigurations() {
    var out = [];
    var n = Math.pow(3, VAR_IDS.length);
    for (var i = 0; i < n; i++) {
      var cfg = {}, x = i;
      for (var j = VAR_IDS.length - 1; j >= 0; j--) { cfg[VAR_IDS[j]] = OPTION_IDS[x % 3]; x = Math.floor(x / 3); }
      out.push(cfg);
    }
    return out;
  }

  function runModelDiagnostics(sensitivity) {
    var configs = enumerateConfigurations();
    var stats = {};
    IND_IDS.forEach(function (id) { stats[id] = { min: Infinity, max: -Infinity, sum: 0, atZero: 0, atHundred: 0, clampedLow: 0, clampedHigh: 0 }; });
    var reach = {}; BRANCHES.forEach(function (b) { reach[b.id] = 0; });
    var invalid = 0;
    // option means for dominance check
    var optSums = {};
    VAR_IDS.forEach(function (v) { OPTION_IDS.forEach(function (o) { optSums[v + ':' + o] = {}; IND_IDS.forEach(function (id) { optSums[v + ':' + o][id] = 0; }); }); });

    configs.forEach(function (cfg) {
      var res = calculateConsequences(cfg, sensitivity);
      IND_IDS.forEach(function (id) {
        var s = res.scores[id], st = stats[id];
        if (typeof s !== 'number' || isNaN(s) || s < 0 || s > 100) invalid++;
        if (s < st.min) st.min = s; if (s > st.max) st.max = s; st.sum += s;
        if (s === 0) st.atZero++; if (s === 100) st.atHundred++;
        if (res.rawScores[id] < 0) st.clampedLow++; if (res.rawScores[id] > 100) st.clampedHigh++;
        VAR_IDS.forEach(function (v) { optSums[v + ':' + cfg[v]][id] += s; });
      });
      res.activeInteractions.forEach(function (b) { reach[b.id]++; });
    });
    var n = configs.length, perOpt = n / 3;
    IND_IDS.forEach(function (id) { stats[id].mean = round1(stats[id].sum / n); delete stats[id].sum; });

    var dominance = [];
    VAR_IDS.forEach(function (v) {
      OPTION_IDS.forEach(function (x) {
        OPTION_IDS.forEach(function (y) {
          if (x === y) return;
          var ge = true, gt = false;
          IND_IDS.forEach(function (id) {
            var mx = optSums[v + ':' + x][id] / perOpt, my = optSums[v + ':' + y][id] / perOpt;
            if (mx < my - 1e-9) ge = false; if (mx > my + 1e-9) gt = true;
          });
          if (ge && gt) dominance.push({ variable: v, dominant: x, dominated: y });
        });
      });
    });

    // indicator coverage by variable
    var coverage = {};
    IND_IDS.forEach(function (id) { coverage[id] = {}; });
    RULES.forEach(function (r) { coverage[r.indicator][r.variable] = true; });
    BRANCHES.forEach(function (b) { b.effects.forEach(function (e) { b.variables.forEach(function (v) { coverage[e.indicator][v] = true; }); }); });
    var coverageCounts = {}; IND_IDS.forEach(function (id) { coverageCounts[id] = Object.keys(coverage[id]).length; });

    var optionsWithoutRules = [];
    VAR_IDS.forEach(function (v) { OPTION_IDS.forEach(function (o) { if (!RULES_BY_OPTION[v + ':' + o].length) optionsWithoutRules.push(v + o); }); });

    var unmappedRules = RULES.concat(BRANCHES).filter(function (r) {
      return !r.sources.length || r.sources.some(function (s) { return !SOURCE_INDEX[s]; }) || !(r.rationale || (r.effects && r.effects.every(function (e) { return e.rationale; })));
    }).map(function (r) { return r.id; });

    var pairs = {};
    M.INTERACTIONS.forEach(function (it) { pairs[it.variables.slice().sort().join('×')] = true; });

    return {
      configurations: n, invalidValues: invalid, indicatorStats: stats, branchReach: reach,
      unreachableBranches: Object.keys(reach).filter(function (k) { return reach[k] === 0; }),
      dominance: dominance, coverageCounts: coverageCounts, optionsWithoutRules: optionsWithoutRules,
      unmappedRules: unmappedRules, directRuleCount: RULES.length, interactionBranchCount: BRANCHES.length,
      interactionCount: M.INTERACTIONS.length, uniqueInteractionPairs: Object.keys(pairs).length
    };
  }

  return {
    MODEL: M, RULES: RULES, BRANCHES: BRANCHES, RULE_INDEX: RULE_INDEX, SOURCE_INDEX: SOURCE_INDEX,
    VAR_IDS: VAR_IDS, IND_IDS: IND_IDS, OPTION_IDS: OPTION_IDS,
    validateConfiguration: validateConfiguration, calculateConsequences: calculateConsequences,
    loadPreset: loadPreset, defaultConfiguration: defaultConfiguration, matchPreset: matchPreset,
    getCalculationBreakdown: getCalculationBreakdown, aggregateStakeholderImpacts: aggregateStakeholderImpacts,
    identifyTradeoffs: identifyTradeoffs, getPersonaPerspectives: getPersonaPerspectives,
    comparePolicies: comparePolicies, runSensitivityAnalysis: runSensitivityAnalysis, compareSensitivity: compareSensitivity,
    serializeResults: serializeResults, encodeConfig: encodeConfig, decodeConfig: decodeConfig,
    enumerateConfigurations: enumerateConfigurations, runModelDiagnostics: runModelDiagnostics,
    band: band, clamp: clamp, round1: round1
  };
});
