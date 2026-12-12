import { el, append } from "../core/dom.js";

const GLYPHS = { pawn:"♟", knight:"♞", bishop:"♝", rook:"♜", queen:"♛", king:"♚" };

export function ChessPiece({ type = "pawn", side = "white", glyph, label } = {}) {
  const piece = el("span", `ct-piece ct-piece--${side}`, glyph || GLYPHS[type] || "♟");
  piece.setAttribute("aria-label", label || `${type} ${side}`);
  return piece;
}

export function UnitCard({ unit = {}, selected = false, onClick } = {}) {
  const card = el("button", `ct-unit-card ${selected ? "is-selected" : ""}`);
  card.type = "button";
  card.style.width = "100%";
  card.style.textAlign = "left";
  card.style.color = "inherit";
  card.style.cursor = onClick ? "pointer" : "default";
  const art = el("div", "ct-unit-art", unit.art || GLYPHS[unit.type] || "♟");
  const copy = el("div", "ct-unit-copy");
  copy.appendChild(el("strong", "ct-unit-name", unit.name || unit.type || "Unidade"));
  copy.appendChild(el("small", "ct-unit-sub", `${unit.role || unit.type || ""} · Nível ${unit.level || 1}`));
  const stats = el("div", "ct-mini-stats");
  [["HP", unit.stats?.hp], ["ATK", unit.stats?.atk]].forEach(([k,v]) => {
    const span = el("span");
    append(span, [k + " ", el("b", "", v ?? "—")]);
    stats.appendChild(span);
  });
  copy.appendChild(stats);
  append(card, [art, copy, el("span", "ct-unit-level", ["I","II","III"][(unit.level || 1)-1] || "I")]);
  if (onClick) card.addEventListener("click", onClick);
  return card;
}

export function UnitStats({ stats = {} } = {}) {
  const wrap = el("div");
  const hpLabel = el("div");
  hpLabel.style.cssText = "display:flex;justify-content:space-between;font-size:10px;margin-bottom:6px";
  append(hpLabel, [el("span", "", "HP"), el("b", "", `${stats.hp ?? 0} / ${stats.maxHp ?? stats.hp ?? 0}`)]);
  wrap.appendChild(hpLabel);
  wrap.appendChild((awaitProgress(stats.hp, stats.maxHp)));
  const row = el("div", "ct-mini-stats");
  ["atk","def","spd","crit"].forEach(key => {
    if (stats[key] === undefined) return;
    const item = el("span");
    append(item, [key.toUpperCase() + " ", el("b", "", stats[key])]);
    row.appendChild(item);
  });
  wrap.appendChild(row);
  return wrap;
}
function awaitProgress(hp, maxHp) {
  const { ProgressBar } = globalThis.__ctProgress || {};
  if (ProgressBar) return ProgressBar({ value: hp || 0, max: maxHp || hp || 1 });
  const bar = el("div", "ct-progress");
  const fill = el("span");
  fill.style.width = `${maxHp ? Math.max(0, Math.min(100, (hp || 0) / maxHp * 100)) : 0}%`;
  bar.appendChild(fill);
  return bar;
}
