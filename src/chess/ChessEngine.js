/**
 * ChessEngine — Motor de regras do xadrez tradicional.
 *
 * Fonte: MVP.md seção 4.3, 4.5, 4.6; ADR-001; ADR-004.
 *
 * Responsabilidades do M1:
 * - Criar tabuleiro 8x8 com peças iniciais
 * - Validar movimentos legais de cada peça
 * - Impedir movimentos que deixam o próprio rei em xeque
 * - Detectar xeque, xeque-mate e afogamento
 * - Identificar capturas potenciais (sem resolver combate)
 *
 * O ChessEngine é independente da UI. Não conhece componentes visuais,
 * moedas, loja, reserva ou combate. Ele apenas valida regras de xadrez.
 *
 * O fluxo de captura (conforme ADR-001):
 * 1. Validar intenção de captura (movimento legal para casa ocupada por inimigo)
 * 2. Identificar atacante e defensor
 * 3. Emitir intenção de captura (não remover defensor automaticamente)
 * 4. Aguardar resolução do CombatEngine (M3)
 * 5. Aplicar resultado ao estado oficial
 *
 * Este módulo NÃO implementa roque, en passant, promoção, regra dos 50 lances
 * ou repetição — deixados para M2 conforme ADR-002.
 */

import {
  createInitialBoard,
  isOnBoard,
  toAlgebraic,
} from './Board.js';

import {
  validateMove,
  getLegalMoves,
  isInCheck,
  findKing,
  wouldLeaveKingInCheck,
  isSquareAttacked,
} from './MovementValidator.js';

import {
  evaluateGameStatus,
  isCheckmate,
  isStalemate,
  hasAnyLegalMove,
} from './CheckValidator.js';

const PIECE_TYPES = Object.freeze([
  'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'
]);

/**
 * Resultado de validação de movimento.
 * @typedef {Object} ValidationResult
 * @property {boolean} valid - se o movimento é legal
 * @property {boolean} capture - se há captura potencial
 * @property {string|null} reason - motivo da rejeição, se inválido
 * @property {Object|null} attacker - dados da peça atacante (se captura)
 * @property {Object|null} defender - dados da peça defensor (se captura)
 * @property {Object} move - { fromRow, fromCol, toRow, toCol }
 */

/**
 * Cria uma instância do ChessEngine.
 */
class ChessEngine {
  constructor() {
    this.board = createInitialBoard();
    this.moveNumber = 1;
    this.activeSide = 'white'; // brancas começam
    this.castlingRights = {
      white: { kingside: true, queenside: true },
      black: { kingside: true, queenside: true },
    };
    this.enPassantTarget = null; // { row, col } ou null
    this.halfmoveClock = 0; // para regra dos 50 lances (M2)
    this.moveHistory = []; // array de movimentos executados
  }

  /**
   * Retorna uma cópia do estado atual do tabuleiro.
   * @returns {Array} matriz 8x8 (clonada)
   */
  getBoard() {
    // Clonagem simples para evitar exposção direta
    return this.board.map(row => row.map(cell => (cell ? { ...cell } : null)));
  }

  /**
   * Retorna o lado ativo.
   * @returns {string} 'white' | 'black'
   */
  getActiveSide() {
    return this.activeSide;
  }

  /**
   * Retorna os movimentos legais de uma peça em uma posição.
   * Considera bloqueios, ocupação aliada e segurança do rei.
   * @param {number} row
   * @param {number} col
   * @returns {Array<{row, col, capture: boolean}>}
   */
  getLegalMoves(row, col) {
    if (!isOnBoard(row, col)) return [];
    const piece = this.board[row][col];
    if (!piece || piece.side !== this.activeSide) return [];

    const rawMoves = getLegalMoves(this.board, row, col);
    // Filtrar movimentos que deixam o próprio rei em xeque
    return rawMoves.filter(move =>
      !wouldLeaveKingInCheck(this.board, row, col, move.row, move.col)
    );
  }

  /**
   * Valida se um movimento é legal sem aplicá-lo.
   * @param {number} fromRow
   * @param {number} fromCol
   * @param {number} toRow
   * @param {number} toCol
   * @returns {ValidationResult}
   */
  validateMove(fromRow, fromCol, toRow, toCol) {
    const piece = this.board[fromRow][fromCol];

    if (!piece) {
      return {
        valid: false,
        capture: false,
        reason: 'Nenhuma peça na casa de origem',
        move: { fromRow, fromCol, toRow, toCol },
      };
    }

    if (piece.side !== this.activeSide) {
      return {
        valid: false,
        capture: false,
        reason: 'Não é a vez desta peça',
        move: { fromRow, fromCol, toRow, toCol },
      };
    }

    const geometric = validateMove(
      this.board, fromRow, fromCol, toRow, toCol
    );

    if (!geometric.valid) {
      return {
        valid: false,
        capture: false,
        reason: geometric.reason,
        move: { fromRow, fromCol, toRow, toCol },
      };
    }

    // Verificar segurança do rei
    if (wouldLeaveKingInCheck(this.board, fromRow, fromCol, toRow, toCol)) {
      return {
        valid: false,
        capture: false,
        reason: 'Movimento deixa o próprio rei em xeque',
        move: { fromRow, fromCol, toRow, toCol },
      };
    }

    // Determinar se é captura
    const target = this.board[toRow][toCol];
    const capture = Boolean(target && target.side !== piece.side);

    // Preparar dados de captura para integração futura com CombatEngine
    let attacker = null;
    let defender = null;
    if (capture) {
      attacker = { ...piece, row: fromRow, col: fromCol };
      defender = { ...target, row: toRow, col: toCol };
    }

    return {
      valid: true,
      capture,
      reason: null,
      attacker,
      defender,
      move: { fromRow, fromCol, toRow, toCol },
    };
  }

  /**
   * Aplica um movimento validado ao tabuleiro.
   * Só deve ser chamado após validateMove retornar valid: true.
   * @param {number} fromRow
   * @param {number} fromCol
   * @param {number} toRow
   * @param {number} toCol
   * @returns {Object} { success, capture, capturedPiece, move }
   */
  applyMove(fromRow, fromCol, toRow, toCol) {
    const validation = this.validateMove(fromRow, fromCol, toRow, toCol);
    if (!validation.valid) {
      return { success: false, reason: validation.reason };
    }

    const piece = this.board[fromRow][fromCol];
    const capturedPiece = this.board[toRow][toCol] || null;

    // Aplicar movimento
    this.board[toRow][toCol] = { ...piece, hasMoved: true };
    this.board[fromRow][fromCol] = null;

    // Atualizar estado
    this.moveNumber += 1;
    this.activeSide = this.activeSide === 'white' ? 'black' : 'white';
    this.enPassantTarget = null; // M1 não implementa en passant

    // Registrar no histórico
    this.moveHistory.push({
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
      piece: { type: piece.type, side: piece.side },
      captured: capturedPiece ? { type: capturedPiece.type, side: capturedPiece.side } : null,
      turn: this.moveNumber,
    });

    return {
      success: true,
      capture: Boolean(capturedPiece),
      capturedPiece,
      move: {
        fromRow, fromCol, toRow, toCol,
        fromAlgebraic: toAlgebraic(fromRow, fromCol),
        toAlgebraic: toAlgebraic(toRow, toCol),
      },
    };
  }

  /**
   * Verifica se o lado ativo está em xeque.
   * @returns {boolean}
   */
  isActiveSideInCheck() {
    return isInCheck(this.board, this.activeSide);
  }

  /**
   * Avalia o estado do jogo para o lado ativo.
   * @returns {Object} { inCheck, hasLegalMove, status }
   */
  getGameStatus() {
    return evaluateGameStatus(this.board, this.activeSide);
  }

  /**
   * Verifica se o lado ativo está em xeque-mate.
   * @returns {boolean}
   */
  isCheckmate() {
    return isCheckmate(this.board, this.activeSide);
  }

  /**
   * Verifica se o lado ativo está em afogamento.
   * @returns {boolean}
   */
  isStalemate() {
    return isStalemate(this.board, this.activeSide);
  }

  /**
   * Identifica se um movimento para uma casa é uma captura potencial.
   * Não resolve o combate — apenas informa que há uma peça inimiga no destino.
   * @param {number} fromRow
   * @param {number} fromCol
   * @param {number} toRow
   * @param {number} toCol
   * @returns {Object|null} { attacker, defender, move } ou null se não há captura
   */
  identifyCapture(fromRow, fromCol, toRow, toCol) {
    const validation = this.validateMove(fromRow, fromCol, toRow, toCol);
    if (!validation.valid || !validation.capture) return null;

    return {
      attacker: validation.attacker,
      defender: validation.defender,
      move: validation.move,
    };
  }

  /**
   * Reinicia o tabuleiro para o estado inicial.
   */
  reset() {
    this.board = createInitialBoard();
    this.moveNumber = 1;
    this.activeSide = 'white';
    this.castlingRights = {
      white: { kingside: true, queenside: true },
      black: { kingside: true, queenside: true },
    };
    this.enPassantTarget = null;
    this.halfmoveClock = 0;
    this.moveHistory = [];
  }
}

export { ChessEngine, PIECE_TYPES };
