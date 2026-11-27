// HomeLedger views: every screen the household uses, rendered from the store.
// Each view returns an HTML string; main.js mounts it and wires the controls.

import {
  CURRENT_MONTH, categoryById, memberById, monthLabel, shortMonth, money, money0,
  monthOf, monthList, monthTransactions, monthTotals, totalsFor, spendByCategory,
  incomeByCategory, spendByMember, budgetStatus, monthlySeries, upcomingBills,
  goalProgress, savingsRate
} from "./store.js";
import { donutChart, legendList, incomeSpendingBars, lineChart, sparkline } from "./charts.js";
import { CATEGORIES, MEMBERS, TIPS } from "./data.js";

export function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function niceDate(d) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function monthOptions(state, current) {
  return monthList(state).map((ym) =>
    `<option value="${ym}"${ym === current ? " selected" : ""}>${monthLabel(ym)}</option>`).join("");
}
function categoryOptions(selected, kind) {
  const list = CATEGORIES.filter((c) => !kind || c.kind === kind);
  return list.map((c) => `<option value="${c.id}"${c.id === selected ? " selected" : ""}>${esc(c.name)}</option>`).join("");
}
function memberOptions(selected) {
  return MEMBERS.map((m) => `<option value="${m.id}"${m.id === selected ? " selected" : ""}>${esc(m.name)}</option>`).join("");
}
function txRow(t) {
  const cat = categoryById(t.category), mem = memberById(t.member);
  return `<tr>
    <td class="num">${niceDate(t.date)}</td>
    <td><strong>${esc(t.payee)}</strong><br><span class="tiny muted">${esc(mem.name)}</span></td>
    <td><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</td>
    <td class="r num ${t.kind === "in" ? "pos" : "neg"}">${t.kind === "in" ? "+" : "−"}${money(t.amount)}</td>
    <td class="r"><button class="btn btn-danger btn-small" data-action="delete-tx" data-id="${t.id}" aria-label="Delete ${esc(t.payee)}">Delete</button></td>
  </tr>`;
}
function budgetBarRow(b) {
  const cls = b.pct > 100 ? "over" : b.pct > 85 ? "warn" : "";
  const pill = b.pct > 100
    ? `<span class="pill red">Over by ${money(b.used - b.budget)}</span>`
    : b.pct > 85 ? `<span class="pill amber">Almost there</span>` : `<span class="pill green">${money(b.left)} left</span>`;
  return `<div class="bar-row">
    <span class="bar-label"><span class="cat-dot" style="background:${b.color}"></span>${esc(b.name)}</span>
    <span><span class="bar ${cls}"><i style="width:${Math.min(100, b.pct).toFixed(1)}%"></i></span></span>
    <span class="bar-amt num">${money0(b.used)} <span class="muted">/ ${money0(b.budget)}</span><br>${pill}</span>
  </div>`;
}

// ---------------- Dashboard ----------------

export function renderDashboard(state, ctx) {
  const ym = ctx.month || CURRENT_MONTH;
  const t = monthTotals(state, ym);
  const rate = savingsRate(state, ym);
  const months = monthList(state).slice(0, 6).reverse();
  const series = monthlySeries(state, months);
  const byCat = spendByCategory(state, ym);
  const budgets = budgetStatus(state, ym);
  const over = budgets.filter((b) => b.pct > 100);
  const all = totalsFor(state, monthList(state));
  const bills = upcomingBills(state, 26).filter((b) => b.daysAway >= -3).slice(0, 5);
  const recent = monthTransactions(state, ym).slice(0, 8);
  const goals = state.goals.map(goalProgress);
  const byMember = spendByMember(state, ym);
  const topSpend = byCat.slice(0, 3);
  return `
  <div class="page-head">
    <div><h1>${monthLabel(ym)} at a glance</h1>
    <p class="muted">The Alvarez household · 4 people · one shared ledger. Everything below is live — add a transaction and every number on this page moves.</p></div>
    <label class="small" style="font-weight:600">Month
      <select id="dashMonth" data-action-change="month" style="width:auto;display:inline-block;margin-left:6px">${monthOptions(state, ym)}</select>
    </label>
  </div>

  <div class="grid g4" style="margin-bottom:16px">
    <div class="card kpi-card a-income"><div class="kpi-label">Income</div>
      <div class="kpi-big num pos">${money(t.income)}</div>
      <div class="kpi-sub">${incomeByCategory(state, ym).map((c) => esc(c.name) + " " + money0(c.amount)).join(" · ") || "No income yet"}</div></div>
    <div class="card kpi-card a-spend"><div class="kpi-label">Spending</div>
      <div class="kpi-big num neg">${money(t.spending)}</div>
      <div class="kpi-sub">${monthTransactions(state, ym).filter((x) => x.kind === "out").length} purchases · top: ${topSpend.map((c) => esc(c.name)).join(", ") || "—"}</div></div>
    <div class="card kpi-card a-saved"><div class="kpi-label">Saved this month</div>
      <div class="kpi-big num">${money(t.saved)}</div>
      <div class="kpi-sub">Savings rate <strong>${rate.toFixed(1)}%</strong> of income ${sparkline(series.map((s) => s.saved), 110, 30, "#c47b12")}</div></div>
    <div class="card kpi-card a-balance"><div class="kpi-label">Household balance · Jun–Nov</div>
      <div class="kpi-big num">${money(all.saved)}</div>
      <div class="kpi-sub">${money(all.income)} in · ${money(all.spending)} out across ${monthList(state).length} months</div></div>
  </div>

  ${over.length ? `<div class="callout red" style="margin-bottom:16px"><strong>Over budget:</strong> ${over.map((b) => esc(b.name) + " (" + money0(b.used) + " of " + money0(b.budget) + ")").join(", ")}. See <a href="#/budgets">Budgets</a> to adjust the plan or move money between categories.</div>` : `<div class="callout" style="margin-bottom:16px"><strong>On track:</strong> every category is inside its ${monthLabel(ym)} budget. The biggest remaining pot is ${budgets.length ? esc(budgets.slice().sort((a, b) => b.left - a.left)[0].name) + " with " + money(budgets.slice().sort((a, b) => b.left - a.left)[0].left) + " left" : "—"}.</div>`}

  <div class="grid g32" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Where the money went</h2><a class="link" href="#/transactions">All transactions →</a></div>
      <div class="chart-box">
        <div class="donut-wrap">${donutChart(byCat, t.spending)}</div>
        <div style="flex:1;min-width:220px">${legendList(byCat.slice(0, 8), t.spending)}</div>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Budgets — ${shortMonth(ym)}</h2><a class="link" href="#/budgets">Plan →</a></div>
      ${budgets.slice(0, 6).map(budgetBarRow).join("")}
      <p class="small muted" style="margin:10px 0 0">Total planned ${money0(budgets.reduce((s, b) => s + b.budget, 0))} · spent ${money0(budgets.reduce((s, b) => s + b.used, 0))} across ${budgets.length} categories.</p>
    </div>
  </div>

  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Income vs spending — last 6 months</h2><a class="link" href="#/reports">Full report →</a></div>
      ${incomeSpendingBars(series)}
      <p class="small muted">Best saving month: <strong>${series.slice().sort((a, b) => b.saved - a.saved)[0].label} (${money0(series.slice().sort((a, b) => b.saved - a.saved)[0].saved)} saved)</strong>. Spending peaked in ${series.slice().sort((a, b) => b.spending - a.spending)[0].label} — back-to-school shopping.</p>
    </div>
    <div class="card">
      <div class="card-head"><h2>Recent transactions</h2><a class="link" href="#/transactions">See all →</a></div>
      <table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="r">Amount</th></tr></thead>
      <tbody>${recent.map((x) => { const c = categoryById(x.category); return `<tr><td class="num">${niceDate(x.date)}</td><td><strong>${esc(x.payee)}</strong><br><span class="tiny muted">${esc(memberById(x.member).name)}</span></td><td><span class="cat-dot" style="background:${c.color}"></span>${esc(c.name)}</td><td class="r num ${x.kind === "in" ? "pos" : "neg"}">${x.kind === "in" ? "+" : "−"}${money(x.amount)}</td></tr>`; }).join("")}</tbody></table>
    </div>
  </div>

  <div class="grid g3">
    <div class="card">
      <div class="card-head"><h2>Who spent what</h2><a class="link" href="#/household">Household →</a></div>
      ${byMember.length ? byMember.map((m) => `<div class="bar-row"><span class="bar-label">${esc(m.name.split(" ")[0])}</span><span><span class="bar"><i style="width:${(m.amount / Math.max(1, byMember[0].amount) * 100).toFixed(1)}%"></i></span></span><span class="bar-amt num">${money(m.amount)}</span></div>`).join("") : `<p class="muted">No spending recorded in ${shortMonth(ym)} yet.</p>`}
      <p class="small muted" style="margin-top:10px">Shared bills (rent, utilities, internet) are booked to Daniel as the bill-payer; groceries rotate between Daniel and Maria.</p>
    </div>
    <div class="card">
      <div class="card-head"><h2>Savings goals</h2><a class="link" href="#/goals">All goals →</a></div>
      ${goals.slice(0, 3).map((g) => `<p style="margin:0 0 10px"><strong>${esc(g.name)}</strong> <span class="muted small">— ${money0(g.saved)} of ${money0(g.target)}</span><br><span class="meter"><i style="width:${g.pct.toFixed(1)}%"></i></span><br><span class="small ${g.pct >= 100 ? "pos" : "muted"}">${g.pct.toFixed(0)}% · ${money(g.left)} to go${g.due ? " · due " + g.due : ""}</span></p>`).join("")}
    </div>
    <div class="card">
      <div class="card-head"><h2>Bills coming up</h2><a class="link" href="#/household">All bills →</a></div>
      ${bills.map((b) => `<div class="bill-row"><span>${esc(b.name)} <span class="tiny muted">· due ${b.dueDay}th</span></span><span class="num"><strong>${money(b.amount)}</strong> ${b.autopay ? '<span class="pill green">Autopay</span>' : '<span class="pill amber">Pay manually</span>'}</span></div>`).join("")}
      <p class="small muted" style="margin-top:10px">Recurring bills total <strong>${money0(state.bills.reduce((s, b) => s + b.amount, 0))}/month</strong> — ${money0(state.bills.filter((b) => b.autopay).reduce((s, b) => s + b.amount, 0))} of it on autopay.</p>
    </div>
  </div>

  <div class="card" style="margin-top:16px">
    <div class="card-head"><h2>Money tip for this household</h2><span class="pill amber">From your own numbers</span></div>
    <p style="margin:0"><strong>${esc(TIPS[0].title)}.</strong> ${esc(TIPS[0].body)}</p>
  </div>`;
}

// ---------------- Transactions ----------------

export function renderTransactions(state, ctx) {
  const ym = ctx.month || CURRENT_MONTH;
  const q = ctx.q || {};
  const showForm = q.action === "add";
  let list = monthTransactions(state, ym);
  const totalIn = list.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0);
  const totalOut = list.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0);
  if (q.cat) list = list.filter((t) => t.category === q.cat);
  if (q.member) list = list.filter((t) => t.member === q.member);
  if (q.kind) list = list.filter((t) => t.kind === q.kind);
  if (q.search) {
    const needle = q.search.toLowerCase();
    list = list.filter((t) => t.payee.toLowerCase().includes(needle));
  }
  return `
  <div class="page-head">
    <div><h1>Transactions</h1>
    <p class="muted">${monthLabel(ym)}: <strong class="pos">${money(totalIn)} in</strong> · <strong class="neg">${money(totalOut)} out</strong> · net <strong>${money(totalIn - totalOut)}</strong> across ${monthTransactions(state, ym).length} moves. Everything is editable — delete a mistaken entry and the totals update everywhere.</p></div>
    <button class="btn" data-action="toggle-add-form">${showForm ? "Hide the form" : "+ Add a transaction"}</button>
  </div>

  ${showForm ? `<div class="card" style="margin-bottom:16px">
    <div class="card-head"><h2>Add a transaction</h2><span class="small muted">Saved to this browser instantly</span></div>
    <form id="addTxForm">
      <div class="form-grid">
        <div class="field"><label for="fKind">Type</label>
          <select id="fKind" name="kind"><option value="out">Spending</option><option value="in">Income</option></select></div>
        <div class="field"><label for="fAmount">Amount ($)</label>
          <input id="fAmount" name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
        <div class="field full"><label for="fPayee">What was it?</label>
          <input id="fPayee" name="payee" type="text" required maxlength="80" placeholder="e.g. GreenMart weekly shop"></div>
        <div class="field"><label for="fDate">Date</label>
          <input id="fDate" name="date" type="date" required value="${ym}-26" min="2026-06-01" max="2026-11-30"></div>
        <div class="field"><label for="fCat">Category</label>
          <select id="fCat" name="category">${categoryOptions("groceries")}</select></div>
        <div class="field"><label for="fMember">Who</label>
          <select id="fMember" name="member">${memberOptions("maria")}</select></div>
        <div class="field full"><button class="btn" type="submit">Add to the ledger</button>
          <span class="small muted" style="margin-left:10px">Try it: add a $12.50 coffee under Dining Out and watch the dashboard move.</span></div>
      </div>
    </form>
  </div>` : ""}

  <div class="card">
    <form id="filterForm" class="toolbar">
      <div class="field"><label for="fltMonth">Month</label>
        <select id="fltMonth" name="month">${monthOptions(state, ym)}</select></div>
      <div class="field"><label for="fltCat">Category</label>
        <select id="fltCat" name="cat"><option value="">All categories</option>${categoryOptions(q.cat || "")}</select></div>
      <div class="field"><label for="fltMember">Person</label>
        <select id="fltMember" name="member"><option value="">Everyone</option>${memberOptions(q.member || "")}</select></div>
      <div class="field"><label for="fltKind">Type</label>
        <select id="fltKind" name="kind"><option value="">Both</option><option value="out"${q.kind === "out" ? " selected" : ""}>Spending</option><option value="in"${q.kind === "in" ? " selected" : ""}>Income</option></select></div>
      <div class="field grow"><label for="fltSearch">Search</label>
        <input id="fltSearch" name="search" type="search" placeholder="Search payee…" value="${esc(q.search || "")}"></div>
      <div class="field"><button class="btn btn-ghost" type="submit">Filter</button></div>
    </form>
    ${list.length ? `<table><thead><tr><th>Date</th><th>What / who</th><th>Category</th><th class="r">Amount</th><th class="r"> </th></tr></thead>
    <tbody>${list.map(txRow).join("")}</tbody></table>
    <p class="small muted" style="margin:12px 0 0">Showing ${list.length} of ${monthTransactions(state, ym).length} in ${monthLabel(ym)} · filtered total <strong class="neg">${money(list.filter((t) => t.kind === "out").reduce((s, t) => s + t.amount, 0))} out</strong> / <strong class="pos">${money(list.filter((t) => t.kind === "in").reduce((s, t) => s + t.amount, 0))} in</strong></p>`
    : `<div class="empty"><p><strong>Nothing matches those filters.</strong></p><p>Try another month or clear the search — or add the first transaction for this view.</p></div>`}
  </div>`;
}

// ---------------- Budgets ----------------

export function renderBudgets(state, ctx) {
  const ym = ctx.month || CURRENT_MONTH;
  const budgets = budgetStatus(state, ym);
  const totalBudget = budgets.reduce((s, b) => s + b.budget, 0);
  const totalUsed = budgets.reduce((s, b) => s + b.used, 0);
  const over = budgets.filter((b) => b.pct > 100);
  const t = monthTotals(state, ym);
  const needs = budgets.filter((b) => ["housing", "utilities", "groceries", "transport", "health"].includes(b.id));
  const wants = budgets.filter((b) => ["dining", "entertain", "shopping", "personal", "travel"].includes(b.id));
  const pct = (arr) => t.income ? ((arr.reduce((s, b) => s + b.used, 0) / t.income) * 100).toFixed(0) : "0";
  return `
  <div class="page-head">
    <div><h1>Budgets — ${monthLabel(ym)}</h1>
    <p class="muted">A plan for every dollar before the month starts. Set a monthly limit per category, watch the bars fill, and move money between categories when life happens. Budgets are saved in this browser.</p></div>
    <label class="small" style="font-weight:600">Month
      <select data-action-change="month" style="width:auto;display:inline-block;margin-left:6px">${monthOptions(state, ym)}</select>
    </label>
  </div>

  <div class="grid g3" style="margin-bottom:16px">
    <div class="card kpi-card a-income"><div class="kpi-label">Total planned</div><div class="kpi-big num">${money(totalBudget)}</div><div class="kpi-sub">across ${budgets.length} categories</div></div>
    <div class="card kpi-card a-spend"><div class="kpi-label">Spent so far</div><div class="kpi-big num neg">${money(totalUsed)}</div><div class="kpi-sub">${((totalUsed / Math.max(1, totalBudget)) * 100).toFixed(0)}% of the plan used</div></div>
    <div class="card kpi-card ${totalBudget - totalUsed >= 0 ? "a-saved" : "a-spend"}"><div class="kpi-label">Remaining in plan</div><div class="kpi-big num">${money(totalBudget - totalUsed)}</div><div class="kpi-sub">${over.length ? over.length + " categor" + (over.length === 1 ? "y" : "ies") + " over budget" : "No category over budget"}</div></div>
  </div>

  ${over.length ? `<div class="callout red" style="margin-bottom:16px"><strong>Over budget this month:</strong> ${over.map((b) => esc(b.name) + " is " + money0(b.used - b.budget) + " over").join("; ")}. Raise the limit below, or cut the next two weeks of that category — the plan updates everywhere at once.</div>` : ""}

  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Every category</h2><span class="small muted">Click a limit to change it</span></div>
      ${budgets.map((b) => `<div class="bar-row">
        <span class="bar-label"><span class="cat-dot" style="background:${b.color}"></span>${esc(b.name)}</span>
        <span><span class="bar ${b.pct > 100 ? "over" : b.pct > 85 ? "warn" : ""}"><i style="width:${Math.min(100, b.pct).toFixed(1)}%"></i></span></span>
        <span class="bar-amt num">${money0(b.used)} / <input type="number" min="0" step="10" value="${b.budget}" data-action-change="budget" data-id="${b.id}" aria-label="${esc(b.name)} budget" style="width:84px;padding:4px 7px;display:inline-block"></span>
      </div>`).join("")}
    </div>
    <div>
      <div class="card" style="margin-bottom:16px">
        <div class="card-head"><h2>The 50/30/20 check</h2><span class="pill ${Number(pct(needs)) <= 55 ? "green" : "amber"}">${pct(needs)} / ${pct(wants)} / ${(100 - Number(pct(needs)) - Number(pct(wants))).toFixed(0)}</span></div>
        <p>Needs (housing, utilities, groceries, transport, health): <strong>${money0(needs.reduce((s, b) => s + b.used, 0))} — ${pct(needs)}% of income</strong> (aim ≈ 50%).</p>
        <p>Wants (dining, fun, shopping, personal, travel): <strong>${money0(wants.reduce((s, b) => s + b.used, 0))} — ${pct(wants)}% of income</strong> (aim ≈ 30%).</p>
        <p style="margin:0">Savings &amp; giving: <strong>${money0(t.saved + (budgets.find((b) => b.id === "giving")?.used || 0))} — ${(100 - Number(pct(needs)) - Number(pct(wants))).toFixed(0)}% of income</strong> (aim ≈ 20%).</p>
        <hr class="hr">
        <p class="insight" style="margin:0"><strong>Where to find $150:</strong> dining out is running at ${money0(budgets.find((b) => b.id === "dining")?.used || 0)} of a ${money0(budgets.find((b) => b.id === "dining")?.budget || 0)} budget. One fewer takeaway a week covers the whole Japan-trip monthly saving.</p>
      </div>
      <div class="card">
        <div class="card-head"><h2>How the plan is built</h2></div>
        <p>Budgets come from the last three months' real averages, rounded to the nearest $10, then trimmed 5% where the family chose to save. Rent is fixed; groceries flex with the seasons; travel is a sinking fund — $150 a month whether a trip is booked or not.</p>
        <p style="margin:0">Change any limit above and the dashboard, the report and the 50/30/20 check all move with it. Nothing here is a demo number: every bar is added up from the transactions list.</p>
      </div>
    </div>
  </div>`;
}

// ---------------- Reports ----------------

export function renderReports(state, ctx) {
  const ym = ctx.month || CURRENT_MONTH;
  const t = monthTotals(state, ym);
  const months = monthList(state).slice(0, 6).reverse();
  const series = monthlySeries(state, months);
  const byCat = spendByCategory(state, ym);
  const byIncome = incomeByCategory(state, ym);
  const budgets = budgetStatus(state, ym);
  const big = monthTransactions(state, ym).filter((x) => x.kind === "out").sort((a, b) => b.amount - a.amount).slice(0, 5);
  const avgSpend = series.reduce((s, m) => s + m.spending, 0) / Math.max(1, series.length);
  const avgSaved = series.reduce((s, m) => s + m.saved, 0) / Math.max(1, series.length);
  const prev = monthTotals(state, months[months.length - 2] || ym);
  const delta = t.spending - prev.spending;
  return `
  <div class="page-head">
    <div><h1>Monthly report — ${monthLabel(ym)}</h1>
    <p class="muted">The month in numbers, written for a family meeting: what came in, what went out, what changed since last month, and what to do about it. Print it or export the CSV from Tools.</p></div>
    <label class="small" style="font-weight:600">Month
      <select data-action-change="month" style="width:auto;display:inline-block;margin-left:6px">${monthOptions(state, ym)}</select>
    </label>
  </div>

  <div class="grid g4" style="margin-bottom:16px">
    <div class="card kpi-card a-income"><div class="kpi-label">Income</div><div class="kpi-big num pos">${money(t.income)}</div><div class="kpi-sub">${byIncome.map((c) => esc(c.name) + " " + money0(c.amount)).join(" · ")}</div></div>
    <div class="card kpi-card a-spend"><div class="kpi-label">Spending</div><div class="kpi-big num neg">${money(t.spending)}</div><div class="kpi-sub">${delta >= 0 ? "Up " : "Down "}${money(Math.abs(delta))} vs ${shortMonth(months[months.length - 2] || ym)} (${money(prev.spending)})</div></div>
    <div class="card kpi-card a-saved"><div class="kpi-label">Saved</div><div class="kpi-big num">${money(t.saved)}</div><div class="kpi-sub">6-month average saved: ${money(avgSaved)}/mo</div></div>
    <div class="card kpi-card a-balance"><div class="kpi-label">Savings rate</div><div class="kpi-big num">${savingsRate(state, ym).toFixed(1)}%</div><div class="kpi-sub">6-month average spending: ${money(avgSpend)}/mo</div></div>
  </div>

  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Income vs spending</h2><span class="small muted">Last 6 months</span></div>
      ${incomeSpendingBars(series)}
    </div>
    <div class="card">
      <div class="card-head"><h2>Money saved each month</h2><span class="small muted">Income minus spending</span></div>
      ${lineChart(series.map((s) => ({ label: s.label, value: Math.round(s.saved) })), 190, "#c47b12")}
      <p class="small muted">Every month since June ended in the black. The thinnest month was ${series.slice().sort((a, b) => a.saved - b.saved)[0].label} (${money0(series.slice().sort((a, b) => a.saved - b.saved)[0].saved)} saved); the strongest was ${series.slice().sort((a, b) => b.saved - a.saved)[0].label} (${money0(series.slice().sort((a, b) => b.saved - a.saved)[0].saved)}).</p>
    </div>
  </div>

  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Spending by category</h2><span class="small muted">Budget vs actual</span></div>
      <table><thead><tr><th>Category</th><th class="r">Budget</th><th class="r">Actual</th><th class="r">Diff</th></tr></thead>
      <tbody>${budgets.map((b) => `<tr><td><span class="cat-dot" style="background:${b.color}"></span>${esc(b.name)}</td><td class="r num">${money(b.budget)}</td><td class="r num">${money(b.used)}</td><td class="r num ${b.left >= 0 ? "pos" : "neg"}">${b.left >= 0 ? money(b.left) + " left" : money(-b.left) + " over"}</td></tr>`).join("")}</tbody></table>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px">
        <div class="card-head"><h2>Biggest single spends</h2></div>
        <table><thead><tr><th>Date</th><th>What</th><th class="r">Amount</th></tr></thead>
        <tbody>${big.map((x) => `<tr><td class="num">${niceDate(x.date)}</td><td>${esc(x.payee)}</td><td class="r num">${money(x.amount)}</td></tr>`).join("")}</tbody></table>
        <p class="small muted" style="margin:10px 0 0">Rent is the largest fixed cost every month; the largest variable spend in ${shortMonth(ym)} was ${big[1] ? esc(big[1].payee) + " (" + money(big[1].amount) + ")" : "—"}.</p>
      </div>
      <div class="card">
        <div class="card-head"><h2>What this month means</h2></div>
        <p class="insight"><strong>Spending ${delta >= 0 ? "rose" : "fell"} ${money(Math.abs(delta))}</strong> versus last month, driven by ${byCat[0] ? esc(byCat[0].name) + " at " + money(byCat[0].amount) : "—"} — the biggest category, as usual.</p>
        <p class="insight"><strong>Groceries are steady:</strong> weekly shops in ${shortMonth(ym)} ran ${money0(Math.min(...monthTransactions(state, ym).filter((x) => x.category === "groceries").map((x) => x.amount)))}–${money0(Math.max(...monthTransactions(state, ym).filter((x) => x.category === "groceries").map((x) => x.amount)))} — no blow-out weeks.</p>
        <p class="insight" style="margin:0"><strong>Next month's move:</strong> keep the savings rate above 15% and the emergency fund hits its target by June 2027. See <a href="#/goals">Goals</a>.</p>
      </div>
    </div>
  </div>`;
}

// ---------------- Goals ----------------

export function renderGoals(state) {
  const goals = state.goals.map(goalProgress);
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <div><h1>Savings goals</h1>
    <p class="muted">${money(totalSaved)} saved toward ${money(totalTarget)} across ${goals.length} goals — <strong>${((totalSaved / Math.max(1, totalTarget)) * 100).toFixed(0)}% of the way there.</strong> Add money whenever there's spare cash; the bars move at once.</p></div>
  </div>

  <div class="grid g2" style="margin-bottom:16px">
    ${goals.map((g) => `<div class="goal">
      <div class="goal-top"><h2>${esc(g.name)}</h2><span class="pill ${g.pct >= 100 ? "green" : g.pct >= 50 ? "blue" : "amber"}">${g.pct.toFixed(0)}%</span></div>
      <p class="goal-amt num" style="margin:8px 0 2px">${money(g.saved)} <span class="muted small">of ${money(g.target)}</span></p>
      <p><span class="meter"><i style="width:${g.pct.toFixed(1)}%"></i></span></p>
      <p class="small muted">${money(g.left)} to go${g.due ? " · target date " + g.due : ""}</p>
      <p class="small">${esc(g.note || "")}</p>
      <form class="add-goal-form" data-goal="${g.id}" style="display:flex;gap:8px;align-items:end">
        <div class="field" style="flex:1;margin:0"><label for="add-${g.id}">Add money ($)</label>
        <input id="add-${g.id}" name="amount" type="number" min="1" step="1" required placeholder="50"></div>
        <button class="btn btn-small" type="submit">Add</button>
      </form>
    </div>`).join("")}
  </div>

  <div class="grid g2">
    <div class="card">
      <div class="card-head"><h2>Start a new goal</h2></div>
      <form id="newGoalForm">
        <div class="form-grid">
          <div class="field full"><label for="gName">Goal name</label>
            <input id="gName" name="name" required maxlength="60" placeholder="e.g. Christmas fund"></div>
          <div class="field"><label for="gTarget">Target amount ($)</label>
            <input id="gTarget" name="target" type="number" min="1" step="10" required placeholder="1000"></div>
          <div class="field"><label for="gSaved">Already saved ($)</label>
            <input id="gSaved" name="saved" type="number" min="0" step="10" value="0"></div>
          <div class="field"><label for="gDue">Target date</label>
            <input id="gDue" name="due" type="date"></div>
          <div class="field"><label for="gNote">Why it matters</label>
            <input id="gNote" name="note" maxlength="120" placeholder="One sentence"></div>
          <div class="field full"><button class="btn" type="submit">Create goal</button></div>
        </div>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h2>How goals get funded</h2></div>
      <p><strong>Payday transfer:</strong> $550 moves to the emergency fund on the 1st of every month, before any spending. That single habit built $3,200 in six months.</p>
      <p><strong>Round-downs:</strong> dining-out savings go straight to the Japan trip — the family treats a skipped takeaway as a $35 deposit.</p>
      <p><strong>Kids contribute:</strong> Sofia puts $15 a week of allowance toward her laptop; Leo's football subs come out of his own $40 allowance.</p>
      <p style="margin:0"><strong>Windfalls:</strong> cashback and refunds (about $15 a month) are swept into the car fund instead of being spent.</p>
    </div>
  </div>`;
}

// ---------------- Household ----------------

export function renderHousehold(state, ctx) {
  const ym = ctx.month || CURRENT_MONTH;
  const byMember = spendByMember(state, ym);
  const byMemberMap = Object.fromEntries(byMember.map((m) => [m.member, m.amount]));
  const bills = upcomingBills(state, 26);
  const totalBills = state.bills.reduce((s, b) => s + b.amount, 0);
  return `
  <div class="page-head">
    <div><h1>The household</h1>
    <p class="muted">${esc(state.members.length ? "The Alvarez family" : "")} · ${state.members.length} people, one ledger, one set of bills. Everyone can see the same numbers; allowances keep the kids' spending theirs.</p></div>
    <label class="small" style="font-weight:600">Month
      <select data-action-change="month" style="width:auto;display:inline-block;margin-left:6px">${monthOptions(state, ym)}</select>
    </label>
  </div>

  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Members</h2><span class="small muted">Spending in ${shortMonth(ym)}</span></div>
      ${state.members.map((m) => `<div class="member-row">
        <span class="avatar ${m.cls}">${esc(m.avatar)}</span>
        <span style="flex:1"><strong>${esc(m.name)}</strong><br><span class="small muted">${esc(m.role)}</span></span>
        <span style="text-align:right"><span class="num"><strong>${money(byMemberMap[m.id] || 0)}</strong></span><br><span class="tiny muted">allowance ${money(m.allowance || 0)}/mo</span></span>
      </div>`).join("")}
      <p class="small muted" style="margin:12px 0 0">Daniel books the shared bills, so his total looks biggest — ${money(byMemberMap["daniel"] || 0)} includes rent and utilities the whole family shares.</p>
    </div>
    <div class="card">
      <div class="card-head"><h2>Add a member</h2></div>
      <form id="newMemberForm">
        <div class="form-grid">
          <div class="field full"><label for="mName">Name</label>
            <input id="mName" name="name" required maxlength="60" placeholder="e.g. Grandma Rosa"></div>
          <div class="field"><label for="mRole">Role</label>
            <input id="mRole" name="role" maxlength="60" placeholder="e.g. Grandparent · visits weekly"></div>
          <div class="field"><label for="mAllowance">Monthly allowance ($)</label>
            <input id="mAllowance" name="allowance" type="number" min="0" step="5" value="0"></div>
          <div class="field full"><button class="btn" type="submit">Add member</button></div>
        </div>
      </form>
      <hr class="hr">
      <p class="small muted" style="margin:0">New members appear in the “Who” list on every transaction form and in the spending split above. Removing a member is not offered — their past transactions stay in the ledger's history.</p>
    </div>
  </div>

  <div class="card">
    <div class="card-head"><h2>Recurring bills — ${money0(totalBills)} a month</h2><span class="small muted">${state.bills.filter((b) => b.autopay).length} of ${state.bills.length} on autopay</span></div>
    <div class="grid g2">
      <div>${bills.slice(0, 5).map((b) => `<div class="bill-row"><span>${esc(b.name)} <span class="tiny muted">· due ${b.dueDay}th · ${esc(categoryById(b.category).name)}</span></span><span class="num"><strong>${money(b.amount)}</strong> <button class="btn btn-ghost btn-small" data-action="toggle-autopay" data-id="${b.id}">${b.autopay ? "Autopay on" : "Autopay off"}</button></span></div>`).join("")}</div>
      <div>${bills.slice(5).map((b) => `<div class="bill-row"><span>${esc(b.name)} <span class="tiny muted">· due ${b.dueDay}th · ${esc(categoryById(b.category).name)}</span></span><span class="num"><strong>${money(b.amount)}</strong> <button class="btn btn-ghost btn-small" data-action="toggle-autopay" data-id="${b.id}">${b.autopay ? "Autopay on" : "Autopay off"}</button></span></div>`).join("")}</div>
    </div>
    <p class="small muted" style="margin:12px 0 0">Bills due in the next 7 days are flagged on the dashboard. Tap “Autopay off” to mark a bill for manual payment — the button works, and the choice is saved.</p>
  </div>`;
}

// ---------------- Tools / Settings ----------------

export function renderSettings(state) {
  const raw = (() => { try { return (localStorage.getItem("homeledger-v1") || "").length; } catch (e) { return 0; } })();
  const count = state.transactions.length;
  const months = monthList(state);
  return `
  <div class="page-head">
    <div><h1>Tools — export, import &amp; data</h1>
    <p class="muted">Your ledger lives only in this browser. Export it to keep a backup, import it on another device, or start over with the sample family.</p></div>
  </div>

  <div class="grid g2" style="margin-bottom:16px">
    <div class="card">
      <div class="card-head"><h2>Export your ledger</h2><span class="pill green">${count} transactions · ${months.length} months</span></div>
      <p>Downloads a file to your device — nothing is uploaded anywhere.</p>
      <p><button class="btn" data-action="export-json">Download JSON backup</button>
      <button class="btn btn-ghost" data-action="export-csv" style="margin-left:8px">Download transactions CSV</button></p>
      <p class="small muted">JSON keeps everything (transactions, budgets, goals, bills, members). CSV is just the transactions, ready for a spreadsheet.</p>
      <hr class="hr">
      <div class="card-head"><h2>Import a backup</h2></div>
      <form id="importForm">
        <div class="field"><label for="importFile">HomeLedger JSON file</label>
        <input id="importFile" name="file" type="file" accept=".json,application/json" required></div>
        <button class="btn btn-ghost" type="submit">Import &amp; replace current data</button>
      </form>
      <p class="small muted">Import replaces the transactions (and budgets, goals, bills and members when the file has them). Export first if you want a safety copy.</p>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px">
        <div class="card-head"><h2>Your data, at a glance</h2></div>
        <p>Stored in this browser's local storage: <strong>${(raw / 1024).toFixed(1)} KB</strong> for ${count} transactions, ${state.goals.length} goals, ${state.bills.length} bills and ${state.members.length} members, covering ${months[months.length - 1] ? monthLabel(months[months.length - 1]) : "—"} to ${months[0] ? monthLabel(months[0]) : "—"}.</p>
        <p style="margin:0">Clearing the browser's site data erases the ledger — export a backup first. HomeLedger sets no cookies, registers no service worker and makes no network requests.</p>
      </div>
      <div class="card">
        <div class="card-head"><h2>Start over</h2></div>
        <p>Restore the sample Alvarez household (June–November 2026) exactly as it shipped. Your current entries are replaced.</p>
        <p style="margin:0"><button class="btn btn-danger" data-action="reset-data">Reset to sample data</button></p>
      </div>
    </div>
  </div>

  <div class="card">
    <div class="card-head"><h2>Four habits that built this ledger</h2></div>
    ${TIPS.map((tip) => `<p class="insight"><strong>${esc(tip.title)}.</strong> ${esc(tip.body)}</p>`).join("")}
    <p class="small muted" style="margin:0">HomeLedger is a single-page site that runs entirely from its own files. Every screen above is computed from the same ledger — change a number once and the dashboard, budgets, reports, goals and household pages all agree.</p>
  </div>`;
}
