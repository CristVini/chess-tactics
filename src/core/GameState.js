/**
 * GameState — Fonte oficial do estado da partida.
 *
 * Conforme MVP.md seção 7.3 e ADR-004. Nenhum componente altera este objeto
 * diretamente. Todas as mudanças passam pelo GameManager.
 *
 * O estado é versionado para permitir persistência futura (schemaVersion).
 */

import { createInitialBoard } from '../chess/Board.js';

const DEFAULT_SCHEMA_VERSION = 1;

/**
 * Cria uma instância de GameState.
 * @param {Object} opts
 * @param {string} opts.matchId
 * @param {string} opts.playerId
 * @param {string} opts.aiId
 * @param {string} opts.difficulty
 */
class GameState {
  constructor({ matchId, playerId, aiId, difficulty } = {}) {
    this.id = matchId || `match-${crypto.randomUUID()}`;
    this.schemaVersion = DEFAULT_SCHEMA_VERSION;
    this.status = 'setup'; // setup | in_progress | victory | defeat | draw
    this.phase = 'player_planning'; // player_planning | combat_resolving | player_management | ai_turn | match_ended
    this.turn = 1;
    this.activeSide = 'player'; // 'player' | 'ai' (mapeia para white/black no ChessEngine)
    this.difficulty = difficulty || 'normal';
    this.board = createInitialBoard();
    this.player = {
      id: playerId,
      side: 'white',
      coins: 20,
      reserve: [],
      units: [],
    };
    this.opponent = {
      id: aiId,
      side: 'black',
      coins: 20,
      reserve: [],
      units: [],
    };
    this.selectedSquare = null; // { row, col } | null
    this.legalMoves = []; // Array<{row, col, capture}>
    this.lastMove = null; // { fromRow, fromCol, toRow, toCol, fromAlgebraic, toAlgebraic }
    this.eventLog = [];
    this.result = null; // 'victory' | 'defeat' | 'draw' | null
    this.winnerId = null;
    this.castlingRights = {
      white: { kingside: true, queenside: true },
      black: { kingside: true, queenside: true },
    };
    this.enPassantTarget = null; // { row, col } | null
    this.halfmoveClock = 0;
  }

  /**
   * Adiciona um evento ao histórico.
   * @param {Object} event
   */
  addEvent(event) {
    this.eventLog.push({
      ...event,
      timestamp: event.timestamp || Date.now(),
      turn: this.turn,
      matchId: this.id,
    });
  }

  /**
   * Retorna uma cópia rasa do estado para exposição segura à UI.
   * A UI deve tratar isso como somente-leitura.
   * @returns {Object}
   */
  toSnapshot() {
    return {
      id: this.id,
      schemaVersion: this.schemaVersion,
      status: this.status,
      phase: this.phase,
      turn: this.turn,
      activeSide: this.activeSide,
      difficulty: this.difficulty,
      board: this.board.map(row => row.map(cell => (cell ? { ...cell } : null))),
      player: { ...this.player, reserve: [...this.player.reserve], units: [...this.player.units] },
      opponent: { ...this.opponent, reserve: [...this.opponent.reserve], units: [...this.opponent.units] },
      selectedSquare: this.selectedSquare ? { ...this.selectedSquare } : null,
      legalMoves: this.legalMoves.map(m => ({ ...m })),
      lastMove: this.lastMove ? { ...this.lastMove } : null,
      result: this.result,
      winnerId: this.winnerId,
      castlingRights: { ...this.castlingRights },
      enPassantTarget: this.enPassantTarget ? { ...this.enPassantTarget } : null,
      halfmoveClock: this.halfmoveClock,
      eventLog: [...this.eventLog],
    };
  }
}

export { GameState, DEFAULT_SCHEMA_VERSION };
