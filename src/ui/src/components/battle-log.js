import { el, append } from "../core/dom.js";

export function BattleLog({ entries = [], onViewAll } = {}) {
  const panel = el("section", "ct-panel");
  const head = el("header", "ct-panel-head");
  append(head, [el("span", "ct-panel-title", "CRÔNICA DA BATALHA"), el("span", "ct-panel-kicker", "RECENTES")]);
  panel.appendChild(head);
  const body = el("div", "ct-panel-body");
  const list = el("div", "ct-log");
  entries.forEach(entry => {
    const row = el("div", "ct-log-entry");
    row.appendChild(el("span", "ct-log-icon", entry.icon || "✦"));
    const copy = el("div");
    append(copy, [entry.message || "", entry.time ? el("small", "ct-log-time", entry.time) : null]);
    row.appendChild(copy);
    list.appendChild(row);
  });
  body.appendChild(list);
  if (onViewAll) {
    const button = el("button", "ct-btn ct-btn--full", "Ver histórico completo");
    button.style.marginTop = "14px";
    button.addEventListener("click", onViewAll);
    body.appendChild(button);
  }
  panel.appendChild(body);
  return panel;
}
