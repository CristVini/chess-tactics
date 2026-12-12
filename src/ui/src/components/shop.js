import { el } from "../core/dom.js";

const DEFAULT_ART = { pawn:"♟", knight:"♞", bishop:"✧", rook:"♜", queen:"♛", king:"♚" };

export function ShopItem({ item = {}, currency = 0, onBuy } = {}) {
  const disabled = Boolean(item.disabled) || currency < (item.price || 0);
  const button = el("button", "ct-shop-item");
  button.type = "button";
  button.disabled = disabled;
  button.setAttribute("aria-label", `Comprar ${item.name || item.type} por ${item.price} moedas`);
  button.appendChild(el("span", "ct-shop-art", item.art || DEFAULT_ART[item.type] || "✦"));
  button.appendChild(el("strong", "ct-shop-name", item.name || item.type || "Unidade"));
  button.appendChild(el("small", "ct-shop-price", `${item.price ?? "—"} ◈`));
  if (item.description) button.title = item.description;
  button.addEventListener("click", () => onBuy?.(item));
  return button;
}

export function Shop({ items = [], currency = 0, onBuy, title = "ARSENAL · LOJA", kicker = "RECRUTAMENTO" } = {}) {
  const panel = el("section", "ct-panel");
  const head = el("header", "ct-panel-head");
  head.appendChild(el("span", "ct-panel-title", title));
  head.appendChild(el("span", "ct-panel-kicker", kicker));
  panel.appendChild(head);
  const body = el("div", "ct-panel-body");
  const list = el("div", "ct-shop-items");
  items.forEach(item => list.appendChild(ShopItem({ item, currency, onBuy })));
  body.appendChild(list);
  panel.appendChild(body);
  return panel;
}
