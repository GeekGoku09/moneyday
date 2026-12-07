const dialog = document.querySelector("#transactionDialog");
const form = document.querySelector("#transactionForm");
const list = document.querySelector("#transactionList");
const toast = document.querySelector("#toast");
let toastTimer;

function announce(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
}

function formatToday(date = new Date()) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric"
  }).format(date);
}

function setCurrentDates() {
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const todayLabel = document.querySelector("#todayLabel");
  todayLabel.textContent = formatToday(now).toUpperCase();
  const dayLabels = [...document.querySelectorAll(".day-label")];
  const todayDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(now).toUpperCase();
  const yesterdayDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(yesterday).toUpperCase();
  if (dayLabels[0]) dayLabels[0].querySelector("span").textContent = todayDate;
  if (dayLabels[1]) dayLabels[1].querySelector("span").textContent = yesterdayDate;
}

setCurrentDates();

document.querySelector("#addTransaction").addEventListener("click", () => {
  form.reset();
  dialog.showModal();
  form.elements.description.focus();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const description = String(data.get("description")).trim();
  const category = String(data.get("category"));
  const amount = Number(data.get("amount"));
  const isIncome = data.get("type") === "income";
  if (!description || !Number.isFinite(amount) || amount <= 0) return;

  const now = new Date();
  const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(now);
  let todayGroup = list.querySelector(".day-label");
  if (!todayGroup) {
    todayGroup = document.createElement("div");
    todayGroup.className = "day-label";
    todayGroup.innerHTML = "TODAY <span></span>";
    list.prepend(todayGroup);
  }
  const dateText = new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit" }).format(now).toUpperCase();
  todayGroup.querySelector("span").textContent = dateText;

  const icons = { Food: ["☕", "icon-coffee"], Home: ["⌂", "icon-home"], Transport: ["↗", "icon-ride"], Shopping: ["▣", "icon-shop"], Income: ["↙", "icon-salary"], Other: ["•", "icon-shop"] };
  const [icon, iconClass] = icons[category] || icons.Other;
  const row = document.createElement("div");
  row.className = "transaction";
  row.dataset.category = category;
  const formattedAmount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
  row.innerHTML = `<div class="merchant-icon ${iconClass}">${icon}</div><div class="transaction-main"><strong></strong><span></span></div><strong class="transaction-amount${isIncome ? " positive" : ""}">${isIncome ? "+" : "−"}${formattedAmount}</strong>`;
  row.querySelector(".transaction-main strong").textContent = description;
  row.querySelector(".transaction-main span").textContent = `${category} · ${time}`;
  todayGroup.after(row);
  dialog.close();
  announce("Transaction added to your activity.");
});

const pageTargets = {
  Overview: "overview",
  Activity: "activity",
  Budgets: "budgets",
  Goals: "goals"
};

function navigate(page) {
  const target = document.getElementById(pageTargets[page]);
  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.page === page;
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  document.querySelector("#pageTitle").textContent = page;
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.querySelectorAll("[data-page]").forEach((button) => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});

document.querySelector("#spendingPeriod").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const isThisMonth = button.childNodes[0].textContent.trim() === "This month";
  button.childNodes[0].textContent = isThisMonth ? "Last month " : "This month ";
  document.querySelector(".spending-note").innerHTML = isThisMonth
    ? '<span class="under-budget">↑ 4%</span> more than the month before'
    : '<span class="under-budget">↓ 12%</span> less than last month';
  announce(isThisMonth ? "Showing last month’s spending." : "Showing this month’s spending.");
});

document.querySelector("#accountsButton").addEventListener("click", () => announce("Checking and savings are both up to date."));
document.querySelector(".notification-button").addEventListener("click", () => announce("You’re all caught up."));
document.querySelector(".profile-button").addEventListener("click", () => announce("Profile settings are coming soon."));
document.querySelector(".top-avatar").addEventListener("click", () => announce("Profile settings are coming soon."));
document.querySelector(".balance-menu").addEventListener("click", () => announce("Your balance includes checking and savings."));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && dialog.open) dialog.close();
});

