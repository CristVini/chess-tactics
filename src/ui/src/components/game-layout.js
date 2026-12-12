import { el, append } from "../core/dom.js";

export function GameLayout({
  title = "O Cerco das Terras Antigas",
  eyebrow = "CAMPO DE BATALHA · TURNO 01",
  turnLabel = "SEU TURNO · Planejamento",
  topbar,
  left,
  center,
  right,
  mobileNav
} = {}) {
  const app = el("div", "ct-app");
  if (topbar) app.appendChild(topbar);
  const main = el("main", "ct-main");
  const meta = el("div", "ct-game-meta");
  const titleWrap = el("div");
  titleWrap.appendChild(el("div", "ct-eyebrow", eyebrow));
  const h1 = el("h1", "ct-page-title", title);
  titleWrap.appendChild(h1);
  meta.appendChild(titleWrap);
  meta.appendChild(el("div", "ct-turn-label", turnLabel));
  main.appendChild(meta);

  const grid = el("div", "ct-game-grid");
  if (left) { left.classList.add("ct-left-panel"); grid.appendChild(left); }
  const centerCol = el("section", "ct-center-column");
  append(centerCol, center);
  grid.appendChild(centerCol);
  if (right) { right.classList.add("ct-right-panel"); grid.appendChild(right); }
  main.appendChild(grid);
  app.appendChild(main);
  if (mobileNav) { mobileNav.classList.add("ct-mobile-nav"); app.appendChild(mobileNav); }
  return app;
}

export function TopBar({ coins = 0, match = "0001", difficulty = "NORMAL", onThemeToggle, onSettings } = {}) {
  const bar = el("header", "ct-topbar");
  const brand = el("div", "ct-brand");
  brand.appendChild(el("div", "ct-brand-mark", "♜"));
  const brandCopy = el("div");
  brandCopy.appendChild(el("div", "ct-brand-name", "CHESS TACTICS"));
  brandCopy.appendChild(el("div", "ct-brand-sub", "THE ART OF WAR"));
  brand.appendChild(brandCopy);
  bar.appendChild(brand);
  const meta = el("div");
  meta.style.cssText = "display:flex;gap:8px;align-items:center";
  const matchPill = el("span", "ct-pill");
  matchPill.innerHTML = `PARTIDA <strong>#${String(match).replace(/[<>&"]/g, "")}</strong>`;
  const difficultyPill = el("span", "ct-pill");
  difficultyPill.innerHTML = `DIFICULDADE <strong>${String(difficulty).replace(/[<>&"]/g, "")}</strong>`;
  append(meta, [matchPill, difficultyPill]);
  bar.appendChild(meta);
  const actions = el("div", "ct-topbar-actions");
  const coinsPill = el("span", "ct-pill");
  coinsPill.textContent = `◈ ${coins}`;
  const theme = el("button", "ct-btn", "☼ Tema");
  theme.addEventListener("click", () => onThemeToggle?.());
  const settings = el("button", "ct-btn", "⚙");
  settings.setAttribute("aria-label", "Configurações");
  settings.addEventListener("click", () => onSettings?.());
  append(actions, [coinsPill, theme, settings]);
  bar.appendChild(actions);
  return bar;
}
