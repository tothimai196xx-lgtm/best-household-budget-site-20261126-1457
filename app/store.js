// HomeLedger store: state, persistence, and every number the views add up.
// Data lives in localStorage under one key; the seed file only fills it on first run.

import { MEMBERS, CATEGORIES, BUDGETS, GOALS, BILLS, SEED_TRANSACTIONS } from "./data.js";

export const STORAGE_KEY = "homeledger-v1";
export const CURRENT_MONTH = "2026-11";

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: id, kind: "out", color: "#475569" };
}
export function memberById(id) {
  return MEMBERS.find((m) => m.id === id) || { id, name: "Household", role: "", avatar: "HH", cls: "a5" };
}
export function monthLabel(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}
export function shortMonth(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short" });
}
export function money(n) {
  return (n < 0 ? "-$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function money0(n) {
  return (n < 0 ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
}
export function monthOf(dateStr) { return dateStr.slice(0, 7); }
export function monthList(state) {
  const set = new Set(state.transactions.map((t) => monthOf(t.date)));
  return [...set].sort().reverse();
}

function freshState() {
  return {
    version: 1,
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...BUDGETS },
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
    members: MEMBERS.map((m) => ({ ...m })),
    createdAt: new Date().toISOString()
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return {
      ...freshState(),
      ...parsed,
      budgets: { ...BUDGETS, ...(parsed.budgets || {}) },
      goals: Array.isArray(parsed.goals) && parsed.goals.length ? parsed.goals : GOALS.map((g) => ({ ...g })),
      bills: Array.isArray(parsed.bills) && parsed.bills.length ? parsed.bills : BILLS.map((b) => ({ ...b })),
      members: Array.isArray(parsed.members) && parsed.members.length ? parsed.members : MEMBERS.map((m) => ({ ...m }))
    };
  } catch (e) {
    return freshState();
  }
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
}

export function resetState() {
  const fresh = freshState();
  saveState(fresh);
  return fresh;
}

// ---------- adding up ----------

export function monthTransactions(state, ym) {
  return state.transactions.filter((t) => monthOf(t.date) === ym);
}
export function monthTotals(state, ym) {
  let income = 0, spending = 0;
  for (const t of state.transactions) {
    if (monthOf(t.date) !== ym) continue;
    if (t.kind === "in") income += t.amount; else spending += t.amount;
  }
  return { income, spending, saved: income - spending };
}
export function totalsFor(state, ymList) {
  let income = 0, spending = 0;
  for (const t of state.transactions) {
    if (!ymList.includes(monthOf(t.date))) continue;
    if (t.kind === "in") income += t.amount; else spending += t.amount;
  }
  return { income, spending, saved: income - spending };
}
export function spendByCategory(state, ym) {
  const out = {};
  for (const t of state.transactions) {
    if (t.kind !== "out" || monthOf(t.date) !== ym) continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return Object.entries(out)
    .map(([category, amount]) => ({ category, amount, ...categoryById(category) }))
    .sort((a, b) => b.amount - a.amount);
}
export function incomeByCategory(state, ym) {
  const out = {};
  for (const t of state.transactions) {
    if (t.kind !== "in" || monthOf(t.date) !== ym) continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return Object.entries(out)
    .map(([category, amount]) => ({ category, amount, ...categoryById(category) }))
    .sort((a, b) => b.amount - a.amount);
}
export function spendByMember(state, ym) {
  const out = {};
  for (const t of state.transactions) {
    if (t.kind !== "out" || monthOf(t.date) !== ym) continue;
    out[t.member] = (out[t.member] || 0) + t.amount;
  }
  return Object.entries(out)
    .map(([member, amount]) => ({ member, amount, ...memberById(member) }))
    .sort((a, b) => b.amount - a.amount);
}
export function budgetStatus(state, ym) {
  const spent = spendByCategory(state, ym);
  const spentMap = Object.fromEntries(spent.map((s) => [s.category, s.amount]));
  return CATEGORIES.filter((c) => c.kind === "out" && (state.budgets[c.id] || 0) > 0)
    .map((c) => {
      const budget = state.budgets[c.id];
      const used = spentMap[c.id] || 0;
      return { ...c, budget, used, left: budget - used, pct: budget ? (used / budget) * 100 : 0 };
    })
    .sort((a, b) => b.pct - a.pct);
}
export function monthlySeries(state, months) {
  return months.map((ym) => ({ ym, label: shortMonth(ym), ...monthTotals(state, ym) }));
}
export function upcomingBills(state, todayDay) {
  return [...state.bills].sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => ({ ...b, overdue: b.dueDay < todayDay, daysAway: b.dueDay - todayDay }));
}
export function goalProgress(goal) {
  const pct = goal.target ? Math.min(100, (goal.saved / goal.target) * 100) : 0;
  return { ...goal, pct, left: Math.max(0, goal.target - goal.saved) };
}
export function savingsRate(state, ym) {
  const t = monthTotals(state, ym);
  return t.income > 0 ? (t.saved / t.income) * 100 : 0;
}

// ---------- edits ----------

export function addTransaction(state, fields) {
  const tx = {
    id: "tx-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 10000),
    date: fields.date, payee: fields.payee.trim(), category: fields.category,
    member: fields.member, amount: Math.round(fields.amount * 100) / 100, kind: fields.kind
  };
  state.transactions.push(tx);
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  saveState(state);
  return tx;
}
export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}
export function setBudget(state, categoryId, amount) {
  state.budgets[categoryId] = Math.max(0, Math.round(amount * 100) / 100);
  saveState(state);
}
export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  saveState(state);
  return goal;
}
export function addGoal(state, fields) {
  const goal = {
    id: "goal-" + Date.now().toString(36),
    name: fields.name.trim(), target: fields.target, saved: fields.saved || 0,
    due: fields.due || "", note: fields.note || ""
  };
  state.goals.push(goal);
  saveState(state);
  return goal;
}
export function addMember(state, fields) {
  const member = {
    id: "mem-" + Date.now().toString(36),
    name: fields.name.trim(), role: fields.role || "Household member",
    avatar: fields.name.trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
    cls: "a" + ((state.members.length % 6) + 1), allowance: fields.allowance || 0
  };
  state.members.push(member);
  saveState(state);
  return member;
}
export function toggleBillAutopay(state, billId) {
  const bill = state.bills.find((b) => b.id === billId);
  if (bill) { bill.autopay = !bill.autopay; saveState(state); }
  return bill;
}

// ---------- export / import ----------

export function exportJSON(state) {
  return JSON.stringify({
    app: "HomeLedger", version: 1, exportedAt: new Date().toISOString(),
    household: { name: "The Alvarez Family" },
    transactions: state.transactions, budgets: state.budgets,
    goals: state.goals, bills: state.bills, members: state.members
  }, null, 2);
}
export function exportCSV(state) {
  const esc = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const lines = [["date", "payee", "category", "member", "kind", "amount"].join(",")];
  for (const t of [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    lines.push([t.date, esc(t.payee), esc(categoryById(t.category).name), esc(memberById(t.member).name), t.kind, t.amount.toFixed(2)].join(","));
  }
  return lines.join("\n");
}
export function importJSON(state, text) {
  const data = JSON.parse(text);
  if (!data || !Array.isArray(data.transactions)) throw new Error("That file is not a HomeLedger export: no transactions list found.");
  const clean = data.transactions.filter((t) => t && t.date && t.payee && typeof t.amount === "number");
  if (!clean.length) throw new Error("The file has transactions but none with a date, a payee and an amount.");
  state.transactions = clean.map((t, i) => ({
    id: t.id || ("imp-" + i), date: String(t.date).slice(0, 10), payee: String(t.payee),
    category: String(t.category || "other"), member: String(t.member || "daniel"),
    amount: Math.abs(t.amount), kind: t.kind === "in" ? "in" : "out"
  }));
  if (data.budgets && typeof data.budgets === "object") state.budgets = { ...state.budgets, ...data.budgets };
  if (Array.isArray(data.goals) && data.goals.length) state.goals = data.goals;
  if (Array.isArray(data.bills) && data.bills.length) state.bills = data.bills;
  if (Array.isArray(data.members) && data.members.length) state.members = data.members;
  saveState(state);
  return state.transactions.length;
}
