/*
 * CreditLens — charts.js
 * Dependency-free, accessible SVG charts. Each chart has role="img", an
 * aria-label summarizing every value, and a companion data table.
 */
(function () {
  'use strict';
  var h = window.CL.h, clear = window.CL.clear, signed = window.CL.signed;
  var M = window.CREDITLENS_MODEL;

  function dataTable(caption, headers, rows) {
    return h('details', { class: 'chart-table' },
      h('summary', null, 'View chart data as a table'),
      h('div', { class: 'details-body' },
        h('div', { class: 'table-wrap' },
          h('table', null,
            h('caption', null, caption),
            h('thead', null, h('tr', null, headers.map(function (x, i) { return h('th', { scope: 'col', class: i ? 'num' : null }, x); }))),
            h('tbody', null, rows.map(function (r) { return h('tr', null, r.map(function (c, i) { return i ? h('td', { class: 'num' }, String(c)) : h('th', { scope: 'row' }, c); })); }))))));
  }

  /* -------- Radar -------- */
  function radar(container, series, opts) {
    opts = opts || {};
    var inds = M.INDICATORS, n = inds.length;
    var W = 420, H = 400, cx = W / 2, cy = H / 2 + 4, R = 138;
    function pt(i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v / 100, cy + Math.sin(a) * R * v / 100]; }
    var label = series.map(function (s) { return s.name + ': ' + inds.map(function (ind) { return ind.short + ' ' + s.scores[ind.id]; }).join(', '); }).join('. ');
    var svg = h('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Radar chart. ' + label + '. Baseline 50 shown as dashed line.' });
    [20, 40, 60, 80, 100].forEach(function (v) {
      svg.appendChild(h('polygon', { class: 'grid-line', points: inds.map(function (_, i) { return pt(i, v).join(','); }).join(' ') }));
    });
    inds.forEach(function (ind, i) {
      var e = pt(i, 100), l = pt(i, 121);
      svg.appendChild(h('line', { class: 'grid-line', x1: cx, y1: cy, x2: e[0], y2: e[1] }));
      var anchor = Math.abs(l[0] - cx) < 8 ? 'middle' : (l[0] > cx ? 'start' : 'end');
      svg.appendChild(h('text', { x: l[0], y: l[1] + 4, 'text-anchor': anchor, class: 'axis-label' }, ind.code + ' ' + ind.short));
    });
    svg.appendChild(h('polygon', { class: 'baseline-line', points: inds.map(function (_, i) { return pt(i, 50).join(','); }).join(' ') }));
    series.forEach(function (s, si) {
      var cls = si === 0 ? 'series-a' : 'series-b';
      svg.appendChild(h('polygon', { class: cls, points: inds.map(function (ind, i) { return pt(i, s.scores[ind.id]).join(','); }).join(' ') }));
      inds.forEach(function (ind, i) {
        var p = pt(i, s.scores[ind.id]);
        svg.appendChild(h('circle', { cx: p[0], cy: p[1], r: 3.5, class: cls }, h('title', null, s.name + ' — ' + ind.name + ': ' + s.scores[ind.id])));
      });
    });
    var legend = h('div', { class: 'chart-legend', 'aria-hidden': 'true' },
      series.map(function (s, si) { return h('span', null, h('i', { class: si === 0 ? 'lg-a' : 'lg-b' }), s.name); }),
      h('span', null, h('i', { class: 'lg-base' }), 'Baseline 50'));
    clear(container).appendChild(svg);
    container.appendChild(legend);
    container.appendChild(dataTable('Radar chart values', ['Indicator'].concat(series.map(function (s) { return s.name; })),
      inds.map(function (ind) { return [ind.code + ' ' + ind.name].concat(series.map(function (s) { return s.scores[ind.id]; })); })));
  }

  /* -------- Diverging delta bars (direct vs interaction) -------- */
  function deltaBars(container, result) {
    var inds = M.INDICATORS;
    var W = 560, rowH = 34, top = 22, left = 150, right = 54, H = top + rowH * inds.length + 18;
    var span = 60; // ±60 axis
    var plotW = W - left - right, zero = left + plotW / 2;
    function x(v) { return zero + (Math.max(-span, Math.min(span, v)) / span) * (plotW / 2); }
    var svg = h('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Change from baseline by indicator. ' + inds.map(function (ind) {
      return ind.short + ': direct ' + signed(result.directSum[ind.id]) + ', interactions ' + signed(result.interactionSum[ind.id]) + ', final ' + result.scores[ind.id];
    }).join('; ') });
    [-60, -40, -20, 0, 20, 40, 60].forEach(function (t) {
      svg.appendChild(h('line', { class: t === 0 ? 'baseline-line' : 'grid-line', x1: x(t), x2: x(t), y1: top - 6, y2: H - 14 }));
      svg.appendChild(h('text', { x: x(t), y: 12, 'text-anchor': 'middle', class: 'axis-label' }, t === 0 ? '50' : signed(t)));
    });
    inds.forEach(function (ind, i) {
      var y = top + i * rowH + 6, d = result.directSum[ind.id], it = result.interactionSum[ind.id];
      svg.appendChild(h('text', { x: left - 8, y: y + 14, 'text-anchor': 'end', class: 'axis-label' }, ind.code + ' ' + ind.short));
      var x0 = x(0), x1 = x(d);
      svg.appendChild(h('rect', { class: 'bar-direct', x: Math.min(x0, x1), y: y, width: Math.max(1, Math.abs(x1 - x0)), height: 11, rx: 2 }, h('title', null, ind.name + ' direct ' + signed(d))));
      if (it !== 0) {
        var xi0 = x(d), xi1 = x(d + it);
        svg.appendChild(h('rect', { class: 'bar-inter', x: Math.min(xi0, xi1), y: y + 12, width: Math.max(1, Math.abs(xi1 - xi0)), height: 8, rx: 2 }, h('title', null, ind.name + ' interactions ' + signed(it))));
      }
      var total = d + it;
      svg.appendChild(h('text', { x: W - right + 6, y: y + 14, class: 'val' }, signed(total)));
    });
    clear(container).appendChild(svg);
    container.appendChild(h('div', { class: 'chart-legend', 'aria-hidden': 'true' },
      h('span', null, h('i', { class: 'lg-direct' }), 'Direct rule effects'),
      h('span', null, h('i', { class: 'lg-inter' }), 'Interaction effects (stacked)'),
      h('span', null, 'Right column: total change before bounding')));
    container.appendChild(dataTable('Change from baseline', ['Indicator', 'Direct', 'Interactions', 'Raw', 'Final'],
      inds.map(function (ind) { return [ind.name, signed(result.directSum[ind.id]), signed(result.interactionSum[ind.id]), result.rawScores[ind.id], result.scores[ind.id]]; })));
  }

  /* -------- Grouped bars for comparison -------- */
  function compareBars(container, a, b, nameA, nameB) {
    var inds = M.INDICATORS;
    var W = 620, rowH = 36, top = 20, left = 150, right = 40, H = top + rowH * inds.length + 10;
    var plotW = W - left - right;
    function x(v) { return left + v / 100 * plotW; }
    var svg = h('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Grouped bar chart comparing ' + nameA + ' and ' + nameB + '. ' + inds.map(function (ind) {
      return ind.short + ': ' + nameA + ' ' + a.scores[ind.id] + ', ' + nameB + ' ' + b.scores[ind.id];
    }).join('; ') });
    [0, 25, 50, 75, 100].forEach(function (t) {
      svg.appendChild(h('line', { class: t === 50 ? 'baseline-line' : 'grid-line', x1: x(t), x2: x(t), y1: top - 4, y2: H - 6 }));
      svg.appendChild(h('text', { x: x(t), y: 11, 'text-anchor': 'middle', class: 'axis-label' }, String(t)));
    });
    inds.forEach(function (ind, i) {
      var y = top + i * rowH + 4;
      svg.appendChild(h('text', { x: left - 8, y: y + 15, 'text-anchor': 'end', class: 'axis-label' }, ind.code + ' ' + ind.short));
      svg.appendChild(h('rect', { class: 'bar-a', x: left, y: y, width: Math.max(1, x(a.scores[ind.id]) - left), height: 12, rx: 2 }));
      svg.appendChild(h('text', { x: x(a.scores[ind.id]) + 4, y: y + 10, class: 'val' }, 'A ' + a.scores[ind.id]));
      svg.appendChild(h('rect', { class: 'bar-b', x: left, y: y + 14, width: Math.max(1, x(b.scores[ind.id]) - left), height: 12, rx: 2 }));
      svg.appendChild(h('text', { x: x(b.scores[ind.id]) + 4, y: y + 24, class: 'val' }, 'B ' + b.scores[ind.id]));
    });
    clear(container).appendChild(svg);
    container.appendChild(h('div', { class: 'chart-legend', 'aria-hidden': 'true' },
      h('span', null, h('i', { class: 'lg-a' }), 'Policy A'), h('span', null, h('i', { class: 'lg-b', style: { background: 'var(--green-500)' } }), 'Policy B'), h('span', null, h('i', { class: 'lg-base' }), 'Baseline 50')));
  }

  window.CLCharts = { radar: radar, deltaBars: deltaBars, compareBars: compareBars, dataTable: dataTable };
})();
