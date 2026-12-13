/**
 * CheckValidator — Detecção de xeque, xeque-mate e afogamento (núcleo básico).
 *
 * Fonte: MVP.md seção 4.5 e 4.6, ADR-001.
 *
 * Esta versão do M1 implementa:
 * - Detecção de xeque (rei sob ataque)
 * - Detecção de xeque-mate (sem movimentos legais e em xeque)
 * - Detecção de afogamento (sem movimentos legais e NÃO em xeque)
 *
 * Roque, en passant, promoção, regra dos 50 lances e repetição são deixados para M2.
 */

import {
  cloneBoard,
  isInCheck,
  findKing,
  isSquareAttacked,
  getLegalMoves,
  wouldLeaveKingInCheck,
  PIECE_TYPES,
} from './MovementValidator.js';

/**
 * Verifica se existe pelo menos um movimento legal para o lado dado.
 * Um movimento é legal se não deixa o próprio rei em xeque.
 * @param {Array} board - matriz 8x8
 * @param {string} side - 'white' | 'black'
 * @returns {boolean}
 */
function hasAnyLegalMove(board, side) {
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const piece = board[r][c];
      if (!piece || piece.side !== side) continue;

      const moves = getLegalMoves(board, r, c);
      for (const move of moves) {
        if (!wouldLeaveKingInCheck(board, r, c, move.row, move.col)) {
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Classifica o estado do jogo para um lado após uma tentativa de movimento.
 *
 * @param {Array} board - matriz 8x8 (estado ATUAL, antes do movimento)
 * @param {string} side - lado a ser avaliado
 * @returns {Object} {
 *   inCheck: boolean,
 *   hasLegalMove: boolean,
 *   status: 'checkmate' | 'stalemate' | 'check' | 'ok'
 * }
 */
function evaluateGameStatus(board, side) {
  const inCheck = isInCheck(board, side);
  const hasLegal = hasAnyLegalMove(board, side);

  let status;
  if (inCheck && !hasLegal) status = 'checkmate';
  else if (!inCheck && !hasLegal) status = 'stalemate';
  else if (inCheck) status = 'check';
  else status = 'ok';

  return { inCheck, hasLegalMove: hasLegal, status };
}

/**
 * Verifica se um lado está em xeque-mate.
 * @param {Array} board
 * @param {string} side
 * @returns {boolean}
 */
function isCheckmate(board, side) {
  return evaluateGameStatus(board, side).status === 'checkmate';
}

/**
 * Verifica se um lado está em afogamento.
 * @param {Array} board
 * @param {string} side
 * @returns {boolean}
 */
function isStalemate(board, side) {
  return evaluateGameStatus(board, side).status === 'stalemate';
}

export {
  hasAnyLegalMove,
  evaluateGameStatus,
  isCheckmate,
  isStalemate,
};
