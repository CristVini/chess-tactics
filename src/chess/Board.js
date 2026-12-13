/**
 * Board — Representação do tabuleiro 8x8 e estado das peças.
 *
 * Fonte: MVP.md seção 4.3 e ADR-001/ADR-004.
 *
 * O tabuleiro é uma matriz 8x8. Cada casa contém null (vazia) ou um objeto
 * descrevendo a unidade naquela posição. Não armazena atributos de combate
 * (HP, ATK, etc.) — estes pertencem ao Domain Layer (CombatEngine/Economy).
 *
 * Formato de posição: { row, col } com row e col em 0..7.
 * row 0 = fileira 8 do xadrez (topo), row 7 = fileira 1 (base).
 * col 0 = coluna a, col 7 = coluna h.
 */

const PIECE_TYPES = Object.freeze([
  'pawn', 'knight', 'bishop', 'rook', 'queen', 'king'
]);

const SIDES = Object.freeze(['white', 'black']);

/**
 * Cria uma peça padrão no tabuleiro.
 * @param {string} type - 'pawn' | 'knight' | 'bishop' | 'rook' | 'queen' | 'king'
 * @param {string} side - 'white' | 'black'
 * @param {string} id - identificador único da unidade
 * @returns {Object}
 */
function createPiece(type, side, id) {
  if (!PIECE_TYPES.includes(type)) {
    throw new Error(`Tipo de peça inválido: ${type}`);
  }
  if (!SIDES.includes(side)) {
    throw new Error(`Lado inválido: ${side}`);
  }
  return { type, side, id, hasMoved: false };
}

/**
 * Posicionamento inicial tradicional do xadrez.
 * Retorna matriz 8x8 com as peças nos lugares de partida.
 *
 * Brancas (white) começam nas rows 6 e 7.
 * Pretas (black) começam nas rows 0 e 1.
 */
function createInitialBoard() {
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));

  const backRank = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];

  // Pretas (topo)
  for (let c = 0; c < 8; c += 1) {
    board[0][c] = createPiece(backRank[c], 'black', `b-${backRank[c]}-${c}`);
    board[1][c] = createPiece('pawn', 'black', `b-pawn-${c}`);
  }

  // Brancas (base)
  for (let c = 0; c < 8; c += 1) {
    board[6][c] = createPiece('pawn', 'white', `w-pawn-${c}`);
    board[7][c] = createPiece(backRank[c], 'white', `w-${backRank[c]}-${c}`);
  }

  return board;
}

/**
 * Verifica se uma posição está dentro dos limites do tabuleiro.
 * @param {number} row
 * @param {number} col
 * @returns {boolean}
 */
function isOnBoard(row, col) {
  return row >= 0 && row < 8 && col >= 0 && col < 8;
}

/**
 * Clona profundamente o tabuleiro para simulações sem mutar o original.
 * @param {Array} board
 * @returns {Array} novo tabuleiro clonado
 */
function cloneBoard(board) {
  return board.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

/**
 * Converte { row, col } para notação algébrica (ex: e4).
 * @param {number} row
 * @param {number} col
 * @returns {string}
 */
function toAlgebraic(row, col) {
  const file = String.fromCharCode(97 + col); // a-h
  const rank = 8 - row; // row 0 -> 8, row 7 -> 1
  return `${file}${rank}`;
}

export {
  PIECE_TYPES,
  SIDES,
  createPiece,
  createInitialBoard,
  isOnBoard,
  cloneBoard,
  toAlgebraic,
};
