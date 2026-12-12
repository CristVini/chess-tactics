import { el } from "../core/dom.js";

export function Button({ label, children, variant = "default", full = false, disabled = false, onClick, type = "button", className = "" } = {}) {
  const classes = ["ct-btn", variant === "primary" ? "ct-btn--primary" : "", full ? "ct-btn--full" : "", className].filter(Boolean).join(" ");
  const button = el("button", classes, label ?? children ?? "");
  button.type = type;
  button.disabled = disabled;
  if (onClick) button.addEventListener("click", onClick);
  return button;
}
