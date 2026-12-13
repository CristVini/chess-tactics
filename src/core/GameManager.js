/**
 * GameManager — Orquestrador central.
 *
 * Regra fundamental (MVP.md seção 7.4):
 *   A UI solicita uma ação → GameManager valida → chama o sistema responsável
 *   → atualiza o GameState oficial → notifica via EventBus.
 *
 * O GameManager é o único caminho de gravação no GameState. A UI nunca
 * modifica o GameState diretamente.
 *
 * Comandos suportados no M1:
 *   - START_MATCH(difficulty)
 *   - SELECT_SQUARE(position)
 *   - GET_LEGAL_MOVES(position)
 *   - REQUEST_MOVE(from, to)
 */

import { GameState, DEFAULT_SCHEMA_VERSION } from './GameState.js'
import { EventBus } from './EventBus.js'
import { ChessEngine } from '../chess/ChessEngine.js'

const COMMAND_TYPES = Object.freeze([
  'START_MATCH',
  'SELECT_SQUARE',
  'GET_LEGAL_MOVES',
  'REQUEST_MOVE',
])

const EVENT_TYPES = Object.freeze([
  'MatchStarted',
  'TurnStarted',
  'UnitSelected',
  'MoveValidated',
  'UnitMoved',
  'CaptureIdentified',
  'TurnCompleted',
  'MatchEnded',
  'CommandRejected',
])

/**
 * Mapeia o lado do GameState ('player'|'ai') para o lado do ChessEngine ('white'|'black').
 */
function sideToChessSide(activeSide) {
  return activeSide === 'player' ? 'white' : 'black'
}

/**
 * Cria uma instância do GameManager.
 * @param {Object} opts
 * @param {string} opts.playerId
 * @param {string} opts.aiId
 * @param {string} opts.difficulty
 */
class GameManager {
  constructor({ playerId = 'player-1', aiId = 'ai-1', difficulty = 'normal' } = {}) {
    this.eventBus = new EventBus()
    this.state = new GameState({
      matchId: `match-${Date.now()}`,
      playerId,
      aiId,
      difficulty,
    })
    this.chessEngine = new ChessEngine()
  }

  /**
   * Dispatcha um comando de entrada. Valida, executa e atualiza o estado.
   * @param {Object} command
   * @param {string} command.type - um de COMMAND_TYPES
   * @param {Object} command.payload - dados específicos do comando
   * @returns {Object} { ok: boolean, reason?: string, data?: any }
   */
  dispatch(command) {
    if (!command || !COMMAND_TYPES.includes(command.type)) {
      const err = { ok: false, reason: 'Comando desconhecido ou inválido' }
      this.eventBus.emit('CommandRejected', { command, error: err.reason })
      return err
    }

    try {
      switch (command.type) {
        case 'START_MATCH':
          return this._handleStartMatch(command.payload)
        case 'SELECT_SQUARE':
          return this._handleSelectSquare(command.payload)
        case 'GET_LEGAL_MOVES':
          return this._handleGetLegalMoves(command.payload)
        case 'REQUEST_MOVE':
          return this._handleRequestMove(command.payload)
        default:
          return { ok: false, reason: `Comando não implementado: ${command.type}` }
      }
    } catch (error) {
      const err = { ok: false, reason: error.message || 'Erro interno' }
      this.eventBus.emit('CommandRejected', { command, error: err.reason })
      return err
    }
  }

  // ------------------------------------------------------------------
  // Handlers internos
  // ------------------------------------------------------------------

  _handleStartMatch(payload) {
    const { difficulty } = payload || {}
    this.state.status = 'in_progress'
    this.state.phase = 'player_planning'
    this.state.activeSide = 'player'
    this.state.difficulty = difficulty || this.state.difficulty
    this.state.turn = 1
    this.state.result = null
    this.state.winnerId = null
    this.state.board = this.chessEngine.getBoard()
    this.state.selectedSquare = null
    this.state.legalMoves = []
    this.state.lastMove = null
    this.state.eventLog = []
    this.chessEngine.reset()

    this.eventBus.emit('MatchStarted', {
      matchId: this.state.id,
      difficulty: this.state.difficulty,
      turn: this.state.turn,
      side: this.state.activeSide,
    })

    return { ok: true, data: this.state.toSnapshot() }
  }

  _handleSelectSquare(payload) {
    const { row, col } = payload || {}
    if (!Number.isInteger(row) || !Number.isInteger(col)) {
      return { ok: false, reason: 'Posição inválida' }
    }

    const piece = this.state.board[row] && this.state.board[row][col]
    if (!piece) {
      // Deselecionar
      this.state.selectedSquare = null
      this.state.legalMoves = []
      this.eventBus.emit('UnitSelected', {
        matchId: this.state.id,
        square: { row, col },
        piece: null,
      })
      return { ok: true, data: { selected: null, legalMoves: [] } }
    }

    const chessSide = sideToChessSide(this.state.activeSide)
    if (piece.side !== chessSide) {
      return { ok: false, reason: 'Não é a vez desta peça' }
    }

    const legalMoves = this.chessEngine.getLegalMoves(row, col)
    this.state.selectedSquare = { row, col }
    this.state.legalMoves = legalMoves.map(m => ({
      row: m.row,
      col: m.col,
      capture: m.capture,
    }))

    this.eventBus.emit('UnitSelected', {
      matchId: this.state.id,
      square: { row, col },
      piece: { ...piece },
      legalMoves: this.state.legalMoves,
    })

    return {
      ok: true,
      data: {
        selected: { row, col },
        piece: { ...piece },
        legalMoves: this.state.legalMoves,
      },
    }
  }

  _handleGetLegalMoves(payload) {
    const { row, col } = payload || {}
    if (!Number.isInteger(row) || !Number.isInteger(col)) {
      return { ok: false, reason: 'Posição inválida' }
    }

    const legalMoves = this.chessEngine.getLegalMoves(row, col)
    this.state.legalMoves = legalMoves.map(m => ({
      row: m.row,
      col: m.col,
      capture: m.capture,
    }))

    return {
      ok: true,
      data: {
        square: { row, col },
        legalMoves: this.state.legalMoves,
      },
    }
  }

  _handleRequestMove(payload) {
    const { fromRow, fromCol, toRow, toCol } = payload || {}

    if (!Number.isInteger(fromRow) || !Number.isInteger(fromCol) ||
        !Number.isInteger(toRow) || !Number.isInteger(toCol)) {
      return { ok: false, reason: 'Posições inválidas' }
    }

    // Verificar se há uma peça selecionada na origem (se aplicável)
    if (this.state.selectedSquare) {
      if (this.state.selectedSquare.row !== fromRow ||
          this.state.selectedSquare.col !== fromCol) {
        return { ok: false, reason: 'Peça selecionada não corresponde à origem' }
      }
    }

    // Validar movimento no ChessEngine
    const validation = this.chessEngine.validateMove(fromRow, fromCol, toRow, toCol)
    if (!validation.valid) {
      this.eventBus.emit('CommandRejected', {
        command: { type: 'REQUEST_MOVE', payload },
        reason: validation.reason,
      })
      return { ok: false, reason: validation.reason }
    }

    // Identificar captura potencial (sem resolver combate ainda)
    const captureInfo = this.chessEngine.identifyCapture(fromRow, fromCol, toRow, toCol)

    // Aplicar o movimento no tabuleiro
    const applied = this.chessEngine.applyMove(fromRow, fromCol, toRow, toCol)
    if (!applied.success) {
      return { ok: false, reason: applied.reason }
    }

    // Sincronizar GameState com o tabuleiro atualizado
    this.state.board = this.chessEngine.getBoard()
    this.state.lastMove = applied.move
    this.state.selectedSquare = null
    this.state.legalMoves = []

    // Verificar fim de partida (xeque-mate ou afogamento)
    const gameStatus = this.chessEngine.getGameStatus()
    if (gameStatus.status === 'checkmate') {
      this.state.status = 'match_ended'
      this.state.phase = 'match_ended'
      this.state.result = this.state.activeSide === 'player' ? 'defeat' : 'victory'
      this.state.winnerId = this.state.activeSide === 'player' ? this.state.opponent.id : this.state.player.id

      this.eventBus.emit('MatchEnded', {
        matchId: this.state.id,
        result: this.state.result,
        winnerId: this.state.winnerId,
        reason: 'checkmate',
        turn: this.state.turn,
      })

      return {
        ok: true,
        data: {
          ...applied,
          gameEnded: true,
          result: this.state.result,
          winnerId: this.state.winnerId,
        },
      }
    }

    if (gameStatus.status === 'stalemate') {
      this.state.status = 'match_ended'
      this.state.phase = 'match_ended'
      this.state.result = 'draw'
      this.state.winnerId = null

      this.eventBus.emit('MatchEnded', {
        matchId: this.state.id,
        result: 'draw',
        winnerId: null,
        reason: 'stalemate',
        turn: this.state.turn,
      })

      return {
        ok: true,
        data: {
          ...applied,
          gameEnded: true,
          result: 'draw',
          winnerId: null,
        },
      }
    }

    // Se há captura identificada, notificar mas não resolver (deferido ao CombatEngine em M3)
    if (captureInfo) {
      this.eventBus.emit('CaptureIdentified', {
        matchId: this.state.id,
        turn: this.state.turn,
        attacker: captureInfo.attacker,
        defender: captureInfo.defender,
        move: captureInfo.move,
      })
    }

    // Emitir eventos de movimento
    this.eventBus.emit('UnitMoved', {
      matchId: this.state.id,
      turn: this.state.turn,
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
      piece: { type: applied.move.pieceType || 'unknown', side: this.state.activeSide },
      capture: applied.capture,
    })

    // Avançar turno (alternar lado ativo)
    this.state.activeSide = this.state.activeSide === 'player' ? 'ai' : 'player'
    this.state.phase = this.state.activeSide === 'player' ? 'player_planning' : 'ai_turn'

    this.eventBus.emit('TurnCompleted', {
      matchId: this.state.id,
      turn: this.state.turn,
      nextSide: this.state.activeSide,
      phase: this.state.phase,
    })

    return {
      ok: true,
      data: {
        ...applied,
        captureIdentified: Boolean(captureInfo),
        captureInfo,
        nextSide: this.state.activeSide,
        phase: this.state.phase,
      },
    }
  }

  /**
   * Retorna uma cópia do estado atual para a UI.
   * @returns {Object}
   */
  getState() {
    return this.state.toSnapshot()
  }
}

export { GameManager, COMMAND_TYPES, EVENT_TYPES }
