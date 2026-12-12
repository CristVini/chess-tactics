import { el, append } from "../core/dom.js";
import { ChessPiece } from "./units.js";

const coordKey = p => `${p.row},${p.col}`;

export function GameBoard({
  board = Array.from({ length: 8 }, () => Array(8).fill(null)),
  selectedSquare = null,
  legalMoves = [],
  lastMove = null,
  orientation = "white",
  onSquareSelect
} = {}) {
  const root = el("div", "ct-board-wrap");
  const topline = el("div", "ct-board-topline");
  append(topline, [el("span", "", "✦ REINO DO ALVORECER"), el("span", "", "8 × 8 · TABULEIRO CLÁSSICO"), el("span", "", "REINO DAS SOMBRAS ✦")]);
  root.appendChild(topline);

  const grid = el("div", "ct-board");
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-label", "Tabuleiro de xadrez");
  const rows = orientation === "black" ? [...board].reverse().map(row => [...row].reverse()) : board;
  const legal = new Map(legalMoves.map(move => [coordKey(move), move]));
  const selectedKey = selectedSquare ? coordKey(selectedSquare) : null;
  const lastKeys = new Set();
  if (lastMove?.from) lastKeys.add(coordKey(lastMove.from));
  if (lastMove?.to) lastKeys.add(coordKey(lastMove.to));

  rows.forEach((row, visualRow) => row.forEach((piece, visualCol) => {
    const rowIndex = orientation === "black" ? 7 - visualRow : visualRow;
    const colIndex = orientation === "black" ? 7 - visualCol : visualCol;
    const square = { row: rowIndex, col: colIndex };
    const move = legal.get(coordKey(square));
    const cell = el("button", `ct-square ${(rowIndex + colIndex) % 2 === 0 ? "ct-square--light" : "ct-square--dark"}`);
    cell.type = "button";
    cell.setAttribute("role", "gridcell");
    cell.setAttribute("aria-label", `Casa ${rowIndex + 1}, ${colIndex + 1}${piece ? `, ${piece.name || piece.type}` : ""}`);
    if (selectedKey === coordKey(square)) cell.classList.add("is-selected");
    if (move) cell.classList.add(move.capture ? "is-capture" : "is-legal");
    if (lastKeys.has(coordKey(square))) cell.classList.add("is-last");
    if (piece) append(cell, ChessPiece({ type: piece.type, side: piece.side, glyph: piece.glyph, label: piece.name }));
    cell.addEventListener("click", () => onSquareSelect?.(square, piece || null));
    grid.appendChild(cell);
  }));
  root.appendChild(grid);
  const legend = el("div", "ct-board-legend");
  append(legend, [el("span", "", "● Casa selecionada"), el("span", "", "Movimento válido · Captura possível")]);
  root.appendChild(legend);
  return root;
}
