import { el } from "../core/dom.js";

const ICONS = { pawn:"♟", knight:"♞", bishop:"♝", rook:"♜", queen:"♛", king:"♚" };

export function ReserveSlot({ unit = null, index = 0, selected = false, onSelect } = {}) {
  const slot = el("button", `ct-reserve-slot ${unit ? "is-filled" : ""} ${selected ? "is-selected" : ""}`);
  slot.type = "button";
  slot.setAttribute("aria-label", unit ? `Reserva: ${unit.name || unit.type}` : `Espaço vazio ${index + 1}`);
  slot.textContent = unit ? (unit.art || ICONS[unit.type] || "♟") : "+";
  slot.addEventListener("click", () => onSelect?.(unit, index));
  return slot;
}

export function Reserve({ slots = [], capacity = 8, selectedIndex = null, onSelect, onCombine, canCombine = false } = {}) {
  const panel = el("section", "ct-panel");
  const head = el("header", "ct-panel-head");
  head.appendChild(el("span", "ct-panel-title", "RESERVA"));
  head.appendChild(el("span", "ct-panel-kicker", `${slots.filter(s => s?.unit).length} / ${capacity}`));
  panel.appendChild(head);
  const body = el("div", "ct-panel-body");
  const grid = el("div", "ct-reserve-grid");
  for (let i = 0; i < capacity; i++) {
    const slotData = slots[i] || { unit: null };
    grid.appendChild(ReserveSlot({ unit: slotData.unit || null, index: i, selected: selectedIndex === i, onSelect }));
  }
  body.appendChild(grid);
  const note = el("div");
  note.style.cssText = "font-size:9px;color:var(--ct-quiet);margin-top:8px";
  note.textContent = "Combine 3 unidades iguais para evoluir.";
  body.appendChild(note);
  if (canCombine) {
    const action = el("button", "ct-btn ct-btn--full", "Combinar unidades selecionadas");
    action.style.marginTop = "10px";
    action.addEventListener("click", () => onCombine?.());
    body.appendChild(action);
  }
  panel.appendChild(body);
  return panel;
}
