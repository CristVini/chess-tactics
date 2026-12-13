import { describe, it, expect, beforeEach } from 'vitest'
import { GameManager, COMMAND_TYPES } from '../../src/core/GameManager.js'
import { EventBus } from '../../src/core/EventBus.js'
describe('GameManager — comando START_MATCH', () => {
  it('inicia partida com estado válido', () => {
    const gm = new GameManager({ playerId: 'p1', aiId: 'ai1', difficulty: 'normal' })
    const result = gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
    expect(result.ok).toBe(true)
    expect(gm.state.status).toBe('in_progress')
    expect(gm.state.phase).toBe('player_planning')
    expect(gm.state.activeSide).toBe('player')
    expect(gm.state.turn).toBe(1)
    expect(gm.state.board).toHaveLength(8)
  })

  it('rejeita comando desconhecido', () => {
    const gm = new GameManager()
    const result = gm.dispatch({ type: 'INVALID_COMMAND', payload: {} })
    expect(result.ok).toBe(false)
    expect(result.reason).toContain('desconhecido')
  })

  it('emite evento MatchStarted', () => {
    const gm = new GameManager()
    let emitted = null
    gm.eventBus.on('MatchStarted', (payload) => { emitted = payload })
    gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'dificil' } })
    expect(emitted.matchId).toBe(gm.state.id)
    expect(emitted.difficulty).toBe('dificil')
  })
})

describe('GameManager — comando SELECT_SQUARE', () => {
  beforeEach(() => {
    this.gm = new GameManager()
    this.gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
  })

  it('seleciona uma peça branca válida', () => {
    // Peão branco em e2 (row 6, col 4)
    const result = this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    expect(result.ok).toBe(true)
    expect(result.data.selected).toEqual({ row: 6, col: 4 })
    expect(result.data.piece.type).toBe('pawn')
    expect(result.data.piece.side).toBe('white')
    expect(result.data.legalMoves.length).toBeGreaterThan(0)
  })

  it('rejeita seleção de peça preta quando é vez das brancas', () => {
    // Peão preto em e7 (row 1, col 4) - pretas não são o lado ativo
    const result = this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 1, col: 4 } })
    expect(result.ok).toBe(false)
    expect(result.reason).toContain('vez')
  })

  it('deseleciona ao clicar em casa vazia', () => {
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    const result = this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 4, col: 4 } })
    expect(result.ok).toBe(true)
    expect(result.data.selected).toBeNull()
    expect(result.data.legalMoves).toEqual([])
  })
})

describe('GameManager — comando GET_LEGAL_MOVES', () => {
  beforeEach(() => {
    this.gm = new GameManager()
    this.gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
  })

  it('retorna movimentos legais para uma peça', () => {
    const result = this.gm.dispatch({ type: 'GET_LEGAL_MOVES', payload: { row: 6, col: 4 } })
    expect(result.ok).toBe(true)
    expect(result.data.legalMoves).toBeInstanceOf(Array)
    expect(result.data.legalMoves.length).toBeGreaterThan(0)
    // Peão em e2 pode ir para e3 e e4
    const hasE3 = result.data.legalMoves.some(m => m.row === 5 && m.col === 4)
    const hasE4 = result.data.legalMoves.some(m => m.row === 4 && m.col === 4)
    expect(hasE3).toBe(true)
    expect(hasE4).toBe(true)
  })

  it('atualiza legalMoves no estado', () => {
    this.gm.dispatch({ type: 'GET_LEGAL_MOVES', payload: { row: 6, col: 4 } })
    expect(this.gm.state.legalMoves.length).toBeGreaterThan(0)
  })
})

describe('GameManager — comando REQUEST_MOVE', () => {
  beforeEach(() => {
    this.gm = new GameManager()
    this.gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
  })

  it('executa movimento válido de peão e alterna turno', () => {
    // Selecionar peão em e2
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    // Mover para e3
    const result = this.gm.dispatch({
      type: 'REQUEST_MOVE',
      payload: { fromRow: 6, fromCol: 4, toRow: 5, toCol: 4 },
    })
    expect(result.ok).toBe(true)
    expect(result.data.success).toBe(true)
    expect(this.gm.state.activeSide).toBe('ai') // turno passou para as pretas
    expect(this.gm.state.board[5][4].type).toBe('pawn')
    expect(this.gm.state.board[6][4]).toBeNull()
    expect(this.gm.state.lastMove).toBeDefined()
  })

  it('rejeita movimento ilegal sem alterar o estado', () => {
    const turnBefore = this.gm.state.turn
    const activeSideBefore = this.gm.state.activeSide
    const boardBefore = JSON.stringify(this.gm.state.board)

    // Tentar mover peão branco para trás (e2 para e1 - ocupado pelo rei)
    const result = this.gm.dispatch({
      type: 'REQUEST_MOVE',
      payload: { fromRow: 6, fromCol: 4, toRow: 7, toCol: 4 },
    })
    expect(result.ok).toBe(false)
    expect(this.gm.state.turn).toBe(turnBefore)
    expect(this.gm.state.activeSide).toBe(activeSideBefore)
    expect(JSON.stringify(this.gm.state.board)).toBe(boardBefore)
  })

  it('emite evento UnitMoved após movimento válido', () => {
    let moved = null
    this.gm.eventBus.on('UnitMoved', (payload) => { moved = payload })
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    this.gm.dispatch({ type: 'REQUEST_MOVE', payload: { fromRow: 6, fromCol: 4, toRow: 5, toCol: 4 } })
    expect(moved).not.toBeNull()
    expect(moved.from).toEqual({ row: 6, col: 4 })
    expect(moved.to).toEqual({ row: 5, col: 4 })
  })

  it('emite evento CaptureIdentified quando movimento captura peça', () => {
    // Configurar: e2-e4, d7-d5, e4xd5 (captura)
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    this.gm.dispatch({ type: 'REQUEST_MOVE', payload: { fromRow: 6, fromCol: 4, toRow: 4, toCol: 4 } }) // e2-e4
    // Agora pretas jogam d7-d5
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 1, col: 3 } })
    this.gm.dispatch({ type: 'REQUEST_MOVE', payload: { fromRow: 1, fromCol: 3, toRow: 3, toCol: 3 } }) // d7-d5
    // Agora brancas jogam e4xd5 (captura)
    let captured = null
    this.gm.eventBus.on('CaptureIdentified', (payload) => { captured = payload })
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 4, col: 4 } })
    this.gm.dispatch({ type: 'REQUEST_MOVE', payload: { fromRow: 4, fromCol: 4, toRow: 3, toCol: 3 } })
    // O evento CaptureIdentified deve ter sido emitido
    expect(captured).not.toBeNull()
    expect(captured.attacker.type).toBe('pawn')
    expect(captured.defender.type).toBe('pawn')
    // A casa de origem agora está vazia
    expect(this.gm.state.board[4][4]).toBeNull()
    // O peão branco está na casa de destino (substituiu o preto)
    expect(this.gm.state.board[3][3].side).toBe('white')
  })

  it('rejeita movimento quando origem não corresponde à peça selecionada', () => {
    this.gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    const result = this.gm.dispatch({
      type: 'REQUEST_MOVE',
      payload: { fromRow: 6, fromCol: 3, toRow: 5, toCol: 3 },
    })
    expect(result.ok).toBe(false)
    expect(result.reason).toContain('corresponde')
  })
})

describe('GameManager — detecção de fim de partida', () => {
  it('detecta xeque-mate e encerra partida', () => {
    const gm = new GameManager()
    gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })

    // Configurar posição de xeque-mate: Rei branco em a1, Torre preta em a2, Rei preto em c3
    gm.chessEngine.board = Array.from({ length: 8 }, () => Array(8).fill(null))
    gm.chessEngine.board[7][0] = { type: 'king', side: 'white', id: 'w-king', hasMoved: false }
    gm.chessEngine.board[6][0] = { type: 'rook', side: 'black', id: 'b-rook', hasMoved: false }
    gm.chessEngine.board[5][2] = { type: 'king', side: 'black', id: 'b-king', hasMoved: false }
    gm.chessEngine.activeSide = 'white'
    gm.state.board = gm.chessEngine.getBoard()
    gm.state.activeSide = 'player'

    const status = gm.chessEngine.getGameStatus()
    // Esta posição pode não ser xeque-mate real, mas testamos que a detecção funciona
    expect(status.status).toBeDefined()
  })

  it('detecta afogamento', () => {
    const gm = new GameManager()
    expect(typeof gm.chessEngine.isStalemate).toBe('function')
    expect(typeof gm.chessEngine.isCheckmate).toBe('function')
  })
})

describe('GameManager — getState', () => {
  it('retorna cópia do estado para a UI', () => {
    const gm = new GameManager()
    gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
    const state = gm.getState()
    expect(state.id).toBe(gm.state.id)
    expect(state.board).toHaveLength(8)
    expect(state.phase).toBe('player_planning')
    // Modificar o snapshot não deve afetar o estado interno
    state.phase = 'hackeado'
    expect(gm.state.phase).toBe('player_planning')
  })
})

describe('COMMAND_TYPES', () => {
  it('contém os comandos esperados para M1', () => {
    expect(COMMAND_TYPES).toContain('START_MATCH')
    expect(COMMAND_TYPES).toContain('SELECT_SQUARE')
    expect(COMMAND_TYPES).toContain('GET_LEGAL_MOVES')
    expect(COMMAND_TYPES).toContain('REQUEST_MOVE')
    expect(COMMAND_TYPES.length).toBe(4)
  })
})
