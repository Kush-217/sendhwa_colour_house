/**
 * Lightweight, high-craft custom SVG charts for the Sales Analytics dashboard.
 * Zero external libraries — crisp retina scaling and smooth styling.
 */
(function (global) {
  'use strict';

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function renderRevenueChart(series, fmtMoney) {
    if (!series.length) {
      return `<div class="chart-empty">No sales recorded in this period yet. Complete a bill to see your live revenue curve.</div>`;
    }

    const W = 680;
    const H = 250;
    const padL = 62;
    const padR = 22;
    const padT = 20;
    const padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxVal = Math.max(1000, ...series.map((d) => d.revenue));
    const niceMax = Math.ceil(maxVal / 10000) * 10000 || 10000;

    const xOf = (i) => (series.length === 1 ? padL + plotW / 2 : padL + (i / (series.length - 1)) * plotW);
    const yOf = (v) => padT + plotH - (v / niceMax) * plotH;

    // Smooth cubic bezier curve
    const pts = series.map((d, i) => ({ x: xOf(i), y: yOf(d.revenue), ...d }));
    let lineD = '';
    if (pts.length === 1) {
      lineD = `M ${pts[0].x} ${pts[0].y}`;
    } else {
      lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const cx = ((p0.x + p1.x) / 2).toFixed(1);
        lineD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      }
    }

    const areaD = pts.length === 1
      ? ''
      : `${lineD} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const gridSteps = 4;
    const gridLines = [];
    for (let g = 0; g <= gridSteps; g++) {
      const val = (niceMax / gridSteps) * g;
      const y = yOf(val);
      const label = val >= 100000 ? `${(val / 100000).toFixed(1)}L` : val >= 1000 ? `${Math.round(val / 1000)}k` : `${Math.round(val)}`;
      gridLines.push(`
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(20,20,19,0.07)" stroke-dasharray="${g === 0 ? '' : '3 4'}"/>
        <text x="${padL - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="svg-axis-label">₹${label}</text>
      `);
    }

    const labelStep = series.length > 9 ? 2 : 1;
    const xLabels = pts
      .filter((_, i) => i % labelStep === 0 || i === pts.length - 1)
      .map((p) => `<text x="${p.x.toFixed(1)}" y="${H - 12}" text-anchor="middle" class="svg-axis-label">${esc(p.label)}</text>`)
      .join('');

    const dots = pts
      .map((p, i) => `
        <g class="chart-dot-group" data-idx="${i}">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="12" fill="transparent"/>
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#FFFFFF" stroke="#A6834D" stroke-width="2.2" class="chart-dot"/>
          <title>${esc(p.label)} · ${fmtMoney(p.revenue)} (${p.orders} ${p.orders === 1 ? 'order' : 'orders'})</title>
        </g>
      `)
      .join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" class="analytics-svg" role="img" aria-label="Revenue trend chart">
        <defs>
          <linearGradient id="goldAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#A6834D" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#A6834D" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridLines.join('')}
        ${areaD ? `<path d="${areaD}" fill="url(#goldAreaGrad)"/>` : ''}
        <path d="${lineD}" fill="none" stroke="#A6834D" stroke-width="2.6" stroke-linecap="round"/>
        ${xLabels}
        ${dots}
      </svg>
    `;
  }

  function renderCategoryBars(rows, fmtMoney) {
    if (!rows.length) {
      return `<div class="chart-empty">No category sales yet.</div>`;
    }
    const max = Math.max(1, ...rows.map((r) => r.revenue));
    const palette = ['#141413', '#A6834D', '#6E5A3C', '#9B9082', '#C5B49A', '#4A4640'];

    return `<div class="cat-bars">
      ${rows.map((r, i) => {
        const w = Math.max(4, Math.round((r.revenue / max) * 100));
        return `
          <div class="cat-bar-row">
            <div class="cat-bar-head">
              <span class="cat-bar-name">${esc(r.category)}</span>
              <span class="cat-bar-val">${fmtMoney(r.revenue)} <em>${r.share}%</em></span>
            </div>
            <div class="cat-bar-track">
              <div class="cat-bar-fill" style="width:${w}%; background:${palette[i % palette.length]}"></div>
            </div>
            <div class="cat-bar-meta">${r.units} ${r.units === 1 ? 'unit' : 'units'} sold</div>
          </div>
        `;
      }).join('')}
    </div>`;
  }

  function renderPaymentDonut(rows, totalRevenue, fmtMoney) {
    const valid = rows.filter((r) => r.revenue > 0);
    if (!valid.length || totalRevenue <= 0) {
      return `<div class="chart-empty">No payment mix recorded yet.</div>`;
    }

    const colorMap = {
      'UPI QR': '#A6834D',
      'Card': '#141413',
      'Cash': '#B8AEA0',
    };

    const size = 180;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 68;
    const circ = 2 * Math.PI * radius;

    let offset = 0;
    const segs = valid.map((r) => {
      const frac = r.revenue / totalRevenue;
      const dash = frac * circ;
      const seg = `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${colorMap[r.method] || '#888'}" stroke-width="20" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`;
      offset += dash;
      return seg;
    }).join('');

    const legend = rows.map((r) => `
      <div class="donut-legend-row">
        <span class="donut-swatch" style="background:${colorMap[r.method] || '#888'}"></span>
        <span class="donut-legend-name">${esc(r.method)}</span>
        <span class="donut-legend-pct">${r.share}%</span>
        <span class="donut-legend-val">${fmtMoney(r.revenue)}</span>
      </div>
    `).join('');

    return `
      <div class="donut-wrap">
        <div class="donut-svg-box">
          <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Payment method mix">
            <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="rgba(20,20,19,0.06)" stroke-width="20"/>
            ${segs}
          </svg>
          <div class="donut-center">
            <span class="donut-center-label">Net Total</span>
            <strong class="donut-center-val">${fmtMoney(totalRevenue)}</strong>
          </div>
        </div>
        <div class="donut-legend">${legend}</div>
      </div>
    `;
  }

  global.LuxuryCharts = {
    renderRevenueChart,
    renderCategoryBars,
    renderPaymentDonut,
  };
})(window);
