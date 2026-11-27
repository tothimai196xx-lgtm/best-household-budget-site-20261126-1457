// HomeLedger charts: small hand-rolled SVG charts, no libraries, no network.
// Every chart is pure SVG built from numbers, so it renders identically offline.

import { money0 } from "./store.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Donut of parts [{name, amount, color}]. Centre shows the total.
export function donutChart(parts, total, size = 190) {
  const totalAmount = parts.reduce((s, p) => s + p.amount, 0) || 1;
  const r = 70, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = parts.slice(0, 9).map((p) => {
    const frac = p.amount / totalAmount;
    const len = Math.max(0, frac * circ - 2);
    const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="26" stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * circ;
    return el;
  }).join("");
  const rest = parts.length > 9 ? parts.slice(9).reduce((s, p) => s + p.amount, 0) : 0;
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category chart">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ece5d2" stroke-width="26" />
    ${rings}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-center">${money0(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" style="font-size:12px;fill:#5c5546">spent ${parts.length > 9 ? "· top 9 shown" : ""}</text>
  </svg>${rest ? `<p class="tiny muted">+ ${money0(rest)} in ${parts.length - 9} smaller categories</p>` : ""}`;
}

export function legendList(parts, total) {
  const totalAmount = parts.reduce((s, p) => s + p.amount, 0) || 1;
  return `<ul class="legend">${parts.map((p) => `
    <li><span><span class="cat-dot" style="background:${p.color}"></span><span class="lg-name">${esc(p.name)}</span></span>
    <span class="lg-val num">${money0(p.amount)} · ${((p.amount / totalAmount) * 100).toFixed(0)}%</span></li>`).join("")}</ul>`;
}

// Vertical bars: [{label, income, spending}] — grouped income vs spending.
export function incomeSpendingBars(series, height = 210) {
  const w = 560, padL = 46, padB = 26, padT = 12;
  const maxV = Math.max(100, ...series.flatMap((s) => [s.income, s.spending]));
  const innerW = w - padL - 8, innerH = height - padT - padB;
  const slot = innerW / series.length, barW = Math.min(26, (slot - 14) / 2);
  const y = (v) => padT + innerH - (v / maxV) * innerH;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + innerH * (1 - f);
    return `<line x1="${padL}" y1="${gy}" x2="${w - 4}" y2="${gy}" stroke="#e9e2cf" stroke-width="1" />
      <text x="${padL - 6}" y="${gy + 4}" text-anchor="end" class="axis">$${Math.round((maxV * f) / 100) * 100 >= 1000 ? ((maxV * f) / 1000).toFixed(1) + "k" : Math.round(maxV * f)}</text>`;
  }).join("");
  const bars = series.map((s, i) => {
    const x0 = padL + i * slot + (slot - barW * 2 - 6) / 2;
    return `<rect x="${x0.toFixed(1)}" y="${y(s.income).toFixed(1)}" width="${barW}" height="${(innerH - (y(s.income) - padT)).toFixed(1)}" rx="3" fill="#2e7d5b">
        <title>${esc(s.label)} income ${money0(s.income)}</title></rect>
      <rect x="${(x0 + barW + 6).toFixed(1)}" y="${y(s.spending).toFixed(1)}" width="${barW}" height="${(innerH - (y(s.spending) - padT)).toFixed(1)}" rx="3" fill="#b3362b">
        <title>${esc(s.label)} spending ${money0(s.spending)}</title></rect>
      <text x="${(padL + i * slot + slot / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${esc(s.label)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${height}" width="100%" role="img" aria-label="Income versus spending by month">
    ${grid}${bars}
    <line x1="${padL}" y1="${padT + innerH}" x2="${w - 4}" y2="${padT + innerH}" stroke="#cfc5a8" stroke-width="1.5" />
  </svg>
  <p class="small muted" style="margin:6px 0 0"><span style="color:#2e7d5b">■</span> Income &nbsp; <span style="color:#b3362b">■</span> Spending</p>`;
}

// Line chart of one series: [{label, value}] with a soft fill under the line.
export function lineChart(points, height = 190, color = "#145c40") {
  const w = 560, padL = 44, padB = 26, padT = 14;
  const maxV = Math.max(100, ...points.map((p) => p.value));
  const minV = Math.min(0, ...points.map((p) => p.value));
  const innerW = w - padL - 8, innerH = height - padT - padB;
  const x = (i) => padL + (points.length === 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
  const y = (v) => padT + innerH - ((v - minV) / (maxV - minV || 1)) * innerH;
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${line} L${x(points.length - 1).toFixed(1)},${(padT + innerH).toFixed(1)} L${x(0).toFixed(1)},${(padT + innerH).toFixed(1)} Z`;
  const dots = points.map((p, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="4.5" fill="#fffdf7" stroke="${color}" stroke-width="2.5"><title>${esc(p.label)}: ${money0(p.value)}</title></circle>`).join("");
  const labels = points.map((p, i) => `<text x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle" class="axis">${esc(p.label)}</text>`).join("");
  const grid = [0, 0.5, 1].map((f) => {
    const gy = padT + innerH * (1 - f);
    const v = minV + (maxV - minV) * f;
    return `<line x1="${padL}" y1="${gy}" x2="${w - 4}" y2="${gy}" stroke="#e9e2cf" stroke-width="1" />
      <text x="${padL - 6}" y="${gy + 4}" text-anchor="end" class="axis">$${v >= 1000 ? (v / 1000).toFixed(1) + "k" : Math.round(v)}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${height}" width="100%" role="img" aria-label="Trend chart">
    ${grid}<path d="${area}" fill="${color}" opacity="0.10" />
    <path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
    ${dots}${labels}
  </svg>`;
}

// Tiny sparkline for a KPI card: [{value}] — no axes, just the shape.
export function sparkline(values, width = 120, height = 34, color = "#2e7d5b") {
  if (values.length < 2) return "";
  const maxV = Math.max(...values), minV = Math.min(...values);
  const span = maxV - minV || 1;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * width).toFixed(1)},${(height - 4 - ((v - minV) / span) * (height - 8)).toFixed(1)}`).join(" ");
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" /></svg>`;
}
