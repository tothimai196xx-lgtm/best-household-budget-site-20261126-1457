// HomeLedger boot: hash router, event wiring, and the glue between views and store.
// Routes: #/dashboard #/transactions #/budgets #/reports #/goals #/household #/settings
// The month is kept in a module variable so every view agrees on it.

import {
  CURRENT_MONTH, loadState, saveState, resetState, addTransaction, deleteTransaction,
  setBudget, addToGoal, addGoal, addMember, toggleBillAutopay,
  exportJSON, exportCSV, importJSON, monthLabel
} from "./store.js";
import {
  renderDashboard, renderTransactions, renderBudgets, renderReports,
  renderGoals, renderHousehold, renderSettings
} from "./views.js";

let state = loadState();
let currentMonth = CURRENT_MONTH;
const viewEl = document.getElementById("view");
const monthChip = document.getElementById("monthChip");

function toast(message) {
  const old = document.querySelector(".toast");
  if (old) old.remove();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, queryString] = raw.split("?");
  const route = (path || "dashboard").split("/")[0] || "dashboard";
  const q = {};
  if (queryString) {
    for (const pair of queryString.split("&")) {
      const [k, v] = pair.split("=");
      if (k) q[decodeURIComponent(k)] = decodeURIComponent(v || "");
    }
  }
  return { route, q };
}

function render() {
  const { route, q } = parseHash();
  const ctx = { month: currentMonth, q };
  let html;
  if (route === "transactions") html = renderTransactions(state, ctx);
  else if (route === "budgets") html = renderBudgets(state, ctx);
  else if (route === "reports") html = renderReports(state, ctx);
  else if (route === "goals") html = renderGoals(state, ctx);
  else if (route === "household") html = renderHousehold(state, ctx);
  else if (route === "settings") html = renderSettings(state, ctx);
  else html = renderDashboard(state, ctx);
  viewEl.innerHTML = html;
  monthChip.textContent = monthLabel(currentMonth);
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === (route === "" ? "dashboard" : route));
  });
  window.scrollTo({ top: 0 });
  wireView(route);
}

function wireView(route) {
  // Add-transaction form
  const addForm = document.getElementById("addTxForm");
  if (addForm) {
    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(addForm);
      const amount = Number(data.get("amount"));
      const date = String(data.get("date") || "");
      const payee = String(data.get("payee") || "");
      if (!amount || amount <= 0 || !date || !payee.trim()) { toast("Fill in an amount, a date and a description."); return; }
      addTransaction(state, {
        kind: data.get("kind") === "in" ? "in" : "out",
        amount, date, payee,
        category: String(data.get("category") || "groceries"),
        member: String(data.get("member") || "daniel")
      });
      currentMonth = date.slice(0, 7);
      toast("Added to the ledger — every total updated.");
      render();
    });
  }
  // Filters
  const filterForm = document.getElementById("filterForm");
  if (filterForm) {
    filterForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(filterForm);
      const params = new URLSearchParams();
      for (const [k, v] of data.entries()) if (v) params.set(k, String(v));
      const month = String(data.get("month") || currentMonth);
      currentMonth = month;
      location.hash = "#/transactions" + (params.toString() ? "?" + params.toString() : "");
      render();
    });
  }
  // New goal form
  const goalForm = document.getElementById("newGoalForm");
  if (goalForm) {
    goalForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(goalForm);
      const target = Number(data.get("target"));
      if (!String(data.get("name") || "").trim() || !target || target <= 0) { toast("Give the goal a name and a target amount."); return; }
      addGoal(state, {
        name: String(data.get("name")), target,
        saved: Number(data.get("saved") || 0), due: String(data.get("due") || ""),
        note: String(data.get("note") || "")
      });
      toast("Goal created — start adding money to it.");
      render();
    });
  }
  // Add money to a goal (one small form per goal)
  document.querySelectorAll(".add-goal-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const amount = Number(new FormData(form).get("amount"));
      if (!amount || amount <= 0) { toast("Enter an amount to add."); return; }
      const goal = addToGoal(state, form.dataset.goal, amount);
      toast(goal ? `Added $${amount.toFixed(2)} to ${goal.name}.` : "Goal not found.");
      render();
    });
  });
  // New member form
  const memberForm = document.getElementById("newMemberForm");
  if (memberForm) {
    memberForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(memberForm);
      if (!String(data.get("name") || "").trim()) { toast("Enter the member's name."); return; }
      const member = addMember(state, {
        name: String(data.get("name")), role: String(data.get("role") || ""),
        allowance: Number(data.get("allowance") || 0)
      });
      toast(`${member.name} joined the household.`);
      render();
    });
  }
  // Import form
  const importForm = document.getElementById("importForm");
  if (importForm) {
    importForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const file = importForm.querySelector('input[type="file"]').files[0];
      if (!file) { toast("Choose a HomeLedger JSON file first."); return; }
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const n = importJSON(state, String(reader.result || ""));
          toast(`Imported ${n} transactions.`);
          render();
        } catch (err) {
          toast(err.message || "That file could not be imported.");
        }
      };
      reader.onerror = () => toast("Could not read that file.");
      reader.readAsText(file);
    });
  }
}

// Global click delegation for buttons that appear in any view.
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  if (action === "delete-tx") {
    if (confirm("Delete this transaction? The totals update at once.")) {
      deleteTransaction(state, btn.dataset.id);
      toast("Transaction deleted.");
      render();
    }
  } else if (action === "toggle-add-form") {
    const { q } = parseHash();
    location.hash = q.action === "add" ? "#/transactions" : "#/transactions?action=add";
    render();
  } else if (action === "toggle-autopay") {
    const bill = toggleBillAutopay(state, btn.dataset.id);
    toast(bill ? `${bill.name}: autopay ${bill.autopay ? "on" : "off"}.` : "Bill not found.");
    render();
  } else if (action === "export-json") {
    download("homeledger-backup.json", exportJSON(state), "application/json");
    toast("JSON backup downloaded.");
  } else if (action === "export-csv") {
    download("homeledger-transactions.csv", exportCSV(state), "text/csv");
    toast("Transactions CSV downloaded.");
  } else if (action === "reset-data") {
    if (confirm("Reset to the sample Alvarez household? Your current entries will be replaced.")) {
      state = resetState();
      currentMonth = CURRENT_MONTH;
      toast("Sample data restored.");
      render();
    }
  }
});

// Global change delegation: month pickers and budget limit editors.
document.addEventListener("change", (e) => {
  const el = e.target.closest("[data-action-change]");
  if (!el) return;
  if (el.dataset.actionChange === "month") {
    currentMonth = el.value;
    render();
  } else if (el.dataset.actionChange === "budget") {
    const amount = Number(el.value);
    if (!Number.isFinite(amount) || amount < 0) { toast("Enter a budget of $0 or more."); render(); return; }
    setBudget(state, el.dataset.id, amount);
    toast("Budget updated.");
    render();
  }
});

window.addEventListener("hashchange", render);
render();
