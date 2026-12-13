/**
 * MovementValidator — Validação de movimentos de cada peça de xadrez.
 *
 * Fonte: MVP.md seção 4.3 (movimento e captura), ADR-001 (segurança do rei).
 *
 * Este módulo calcula movimentos legais GEOMÉTRICOS de cada peça, sem considerar
 * xeque (a segurança do rei é tratada pelo CheckValidator/ChessEngine).
 *
 * Todas as funções recebem o tabuleiro (matriz 8x8), a origem e o destino,
 * e retornam { valid: boolean, capture: boolean, reason?: string }.
 */

import { isOnBoard, cloneBoard, toAlgebraic } from './Board.js';

/**
 * Retorna os movimentos geométricos brutos de uma peça, ignorando outras peças
 * exceto para determinar se o destino está ocupado.
 * @param {Array} board - matriz 8x8
 * @param {number} fromRow
 * @param {number} fromCol
 * @returns {Array<{row, col, capture: boolean}>}
 */
function getRawMoves(board, fromRow, fromCol) {
  const piece = board[fromRow][fromCol];
  if (!piece) return [];

  switch (piece.type) {
    case 'pawn':
      return pawnMoves(board, fromRow, fromCol, piece);
    case 'knight':
      return knightMoves(board, fromRow, fromCol, piece);
    case 'bishop':
      return slidingMoves(board, fromRow, fromCol, piece, [[-1, -1], [-1, 1], [1, -1], [1, 1]]);
    case 'rook':
      return slidingMoves(board, fromRow, fromCol, piece, [[-1, 0], [1, 0], [0, -1], [0, 1]]);
    case 'queen':
      return slidingMoves(board, fromRow, fromCol, piece, [
        [-1, -1], [-1, 1], [1, -1], [1, 1],
        [-1, 0], [1, 0], [0, -1], [0, 1]
      ]);
    case 'king':
      return kingMoves(board, fromRow, fromCol, piece);
    default:
      return [];
  }
}

/**
 * Movimentos do peão.
 * - Avança 1 casa para frente se vazia.
 * - Avança 2 casas da fileira inicial se ambas vazias.
 * - Captura diagonalmente 1 casa se houver peça inimiga.
 * Direção: brancas vão de row 6 para row 0 (decrescente); pretas de row 1 para row 7 (crescente).
 */
function pawnMoves(board, fromRow, fromCol, piece) {
  const moves = [];
  const direction = piece.side === 'white' ? -1 : 1;
  const startRow = piece.side === 'white' ? 6 : 1;
  const nextRow = fromRow + direction;

  // Avanço 1 casa
  if (isOnBoard(nextRow, fromCol) && !board[nextRow][fromCol]) {
    moves.push({ row: nextRow, col: fromCol, capture: false });

    // Avanço 2 casas da posição inicial
    if (fromRow === startRow && !board[fromRow + 2 * direction][fromCol]) {
      moves.push({ row: fromRow + 2 * direction, col: fromCol, capture: false });
    }
  }

  // Capturas diagonais
  for (const dc of [-1, 1]) {
    const targetRow = fromRow + direction;
    const targetCol = fromCol + dc;
    if (isOnBoard(targetRow, targetCol)) {
      const target = board[targetRow][targetCol];
      if (target && target.side !== piece.side) {
        moves.push({ row: targetRow, col: targetCol, capture: true });
      }
    }
  }

  return moves;
}

/**
 * Movimentos do cavalo (salto em L).
 */
function knightMoves(board, fromRow, fromCol, piece) {
  const moves = [];
  const offsets = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];

  for (const [dr, dc] of offsets) {
    const r = fromRow + dr;
    const c = fromCol + dc;
    if (isOnBoard(r, c)) {
      const target = board[r][c];
      moves.push({ row: r, col: c, capture: Boolean(target && target.side !== piece.side) });
    }
  }

  return moves;
}

/**
 * Movimentos de peças deslizantes (bispo, torre, dama).
 * Para em cada direção ao encontrar uma peça.
 */
function slidingMoves(board, fromRow, fromCol, piece, directions) {
  const moves = [];

  for (const [dr, dc] of directions) {
    let r = fromRow + dr;
    let c = fromCol + dc;

    while (isOnBoard(r, c)) {
      const target = board[r][c];
      if (!target) {
        moves.push({ row: r, col: c, capture: false });
      } else if (target.side !== piece.side) {
        moves.push({ row: r, col: c, capture: true });
        break; // captura e para
      } else {
        break; // peça aliada, para
      }
      r += dr;
      c += dc;
    }
  }

  return moves;
}

/**
 * Movimentos do rei (1 casa em qualquer direção).
 * Não considera xeque aqui — apenas geometria.
 */
function kingMoves(board, fromRow, fromCol, piece) {
  const moves = [];
  const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  for (const [dr, dc] of directions) {
    const r = fromRow + dr;
    const c = fromCol + dc;
    if (isOnBoard(r, c)) {
      const target = board[r][c];
      moves.push({ row: r, col: c, capture: Boolean(target && target.side !== piece.side) });
    }
  }

  return moves;
}

/**
 * Verifica se um movimento é válido geometricamente para a peça.
 * @param {Array} board
 * @param {number} fromRow
 * @param {number} fromCol
 * @param {number} toRow
 * @param {number} toCol
 * @returns {Object} { valid, capture, reason }
 */
function validateMove(board, fromRow, fromCol, toRow, toCol) {
  if (!isOnBoard(fromRow, fromCol) || !isOnBoard(toRow, toCol)) {
    return { valid: false, capture: false, reason: 'Fora dos limites do tabuleiro' };
  }

  const piece = board[fromRow][fromCol];
  if (!piece) {
    return { valid: false, capture: false, reason: 'Nenhuma peça na origem' };
  }

  const target = board[toRow][toCol];
  if (target && target.side === piece.side) {
    return { valid: false, capture: false, reason: 'Casa ocupada por peça aliada' };
  }

  const rawMoves = getRawMoves(board, fromRow, fromCol, piece);
  const move = rawMoves.find(m => m.row === toRow && m.col === toCol);

  if (!move) {
    return { valid: false, capture: false, reason: 'Movimento inválido para esta peça' };
  }

  return { valid: true, capture: move.capture, reason: null };
}

/**
 * Retorna todos os movimentos legais geométricos de uma peça (sem considerar xeque).
 * @param {Array} board
 * @param {number} fromRow
 * @param {number} fromCol
 * @returns {Array<{row, col, capture: boolean}>}
 */
function getLegalMoves(board, fromRow, fromCol) {
  const piece = board[fromRow][fromCol];
  if (!piece) return [];
  return getRawMoves(board, fromRow, fromCol, piece);
}

/**
 * Encontra o rei de um lado no tabuleiro.
 * @param {Array} board
 * @param {string} side
 * @returns {Object|null} { row, col } ou null
 */
function findKing(board, side) {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (p && p.type === 'king' && p.side === side) return { row: r, col: c };
    }
  }
  return null;
}

/**
 * Verifica se uma casa está atacada por alguma peça do lado oposto.
 * @param {Array} board
 * @param {number} row
 * @param {number} col
 * @param {string} attackingSide
 * @returns {boolean}
 */
function isSquareAttacked(board, row, col, attackingSide) {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const p = board[r][c];
      if (!p || p.side !== attackingSide) continue;

      const raw = getRawMoves(board, r, c, p);
      if (raw.some(m => m.row === row && m.col === col)) return true;
    }
  }
  return false;
}

/**
 * Verifica se o rei de um lado está em xeque.
 * @param {Array} board
 * @param {string} side
 * @returns {boolean}
 */
function isInCheck(board, side) {
  const kingPos = findKing(board, side);
  if (!kingPos) return false;
  const opponentSide = side === 'white' ? 'black' : 'white';
  return isSquareAttacked(board, kingPos.row, kingPos.col, opponentSide);
}

/**
 * Simula um movimento e verifica se o rei do jogador ficaria em xeque.
 * @param {Array} board
 * @param {number} fromRow
 * @param {number} fromCol
 * @param {number} toRow
 * @param {number} toCol
 * @returns {boolean} true se o movimento deixa o próprio rei em xeque (ilegal)
 */
function wouldLeaveKingInCheck(board, fromRow, fromCol, toRow, toCol) {
  const piece = board[fromRow][fromCol];
  if (!piece) return true;

  const simulated = cloneBoard(board);
  simulated[toRow][toCol] = simulated[fromRow][fromCol];
  simulated[fromRow][fromCol] = null;
  simulated[toRow][toCol].hasMoved = true;

  return isInCheck(simulated, piece.side);
}

export {
  getRawMoves,
  validateMove,
  getLegalMoves,
  isSquareAttacked,
  isInCheck,
  findKing,
  wouldLeaveKingInCheck,
  cloneBoard,
  toAlgebraic,
};
