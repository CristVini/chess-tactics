/**
 * GameState — Fonte oficial do estado da partida.
 *
 * Conforme MVP.md seção 7.3. Nenhum componente altera este objeto diretamente.
 * Todas as mudanças passam pelo GameManager.
 */

export class GameState {
  constructor({ matchId, playerId, aiId, difficulty } = {}) {
    this.id = matchId || `match-${crypto.randomUUID()}`
    this.status = 'setup' // setup | in_progress | victory | defeat | draw
    this.phase = 'player_planning'
    this.turn = 1
    this.activeSide = 'player'
    this.difficulty = difficulty || 'normal'
    this.board = Array.from({ length: 8 }, () => Array(8).fill(null))
    this.player = {
      coins: 20,
      reserve: [],
      units: [],
    }
    this.opponent = {
      coins: 20,
      reserve: [],
      units: [],
    }
    this.selectedSquare = null
    this.legalMoves = []
    this.lastMove = null
    this.eventLog = []
    this.result = null
  }

  addEvent(event) {
    this.eventLog.push(event)
  }
}
