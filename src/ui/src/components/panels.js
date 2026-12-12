import { el, append } from "../core/dom.js";

export function Panel({ title, kicker = "", children = [], className = "" } = {}) {
  const panel = el("section", `ct-panel ${className}`.trim());
  if (title || kicker) {
    const head = el("header", "ct-panel-head");
    append(head, el("span", "ct-panel-title", title || ""));
    append(head, el("span", "ct-panel-kicker", kicker));
    panel.appendChild(head);
  }
  const body = el("div", "ct-panel-body");
  append(body, children);
  panel.appendChild(body);
  return panel;
}

export function StatCard({ label, value, gold = false } = {}) {
  const card = el("div", "ct-stat");
  card.appendChild(el("div", "ct-stat-label", label));
  card.appendChild(el("div", `ct-stat-value ${gold ? "ct-gold" : ""}`, value));
  return card;
}

export function StatGrid({ stats = [] } = {}) {
  const grid = el("div", "ct-stat-grid");
  stats.forEach(stat => grid.appendChild(StatCard(stat)));
  return grid;
}

export function ProgressBar({ value = 0, max = 100, tone = "green", label = "" } = {}) {
  const wrap = el("div", "ct-progress");
  const fill = el("span");
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  fill.style.width = `${pct}%`;
  if (tone === "red") fill.style.background = "var(--ct-red)";
  if (tone === "gold") fill.style.background = "var(--ct-gold)";
  if (label) wrap.setAttribute("aria-label", label);
  wrap.appendChild(fill);
  return wrap;
}

export function SectionLabel(text) {
  return el("div", "ct-section-label", text);
}
