import { describe, it, expect } from 'vitest'
import { GameManager, COMMAND_TYPES } from '../src/core/GameManager.js'
import { GameState } from '../src/core/GameState.js'
import { EventBus } from '../src/core/EventBus.js'

describe('GameManager', () => {
  it('inicia uma partida com estado válido', () => {
    const gm = new GameManager({ playerId: 'p1', aiId: 'ai1', difficulty: 'normal' })
    expect(gm.state.status).toBe('setup')
    expect(gm.state.player.coins).toBe(20)
    expect(gm.state.opponent.coins).toBe(20)
    expect(gm.state.difficulty).toBe('normal')
  })

  it('inicia partida via START_MATCH', () => {
    const gm = new GameManager()
    const result = gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
    expect(result.ok).toBe(true)
    expect(gm.state.status).toBe('in_progress')
    expect(gm.state.phase).toBe('player_planning')
    expect(gm.state.activeSide).toBe('player')
    expect(gm.state.turn).toBe(1)
  })

  it('avança o turno ao executar movimento válido', () => {
    const gm = new GameManager()
    gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
    gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    const result = gm.dispatch({
      type: 'REQUEST_MOVE',
      payload: { fromRow: 6, fromCol: 4, toRow: 5, toCol: 4 },
    })
    expect(result.ok).toBe(true)
    expect(gm.state.turn).toBe(1)
    expect(gm.state.activeSide).toBe('ai')
  })

  it('emite evento de seleção de casa', () => {
    const gm = new GameManager()
    gm.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })
    let captured = null
    gm.eventBus.on('UnitSelected', (payload) => { captured = payload })
    gm.dispatch({ type: 'SELECT_SQUARE', payload: { row: 6, col: 4 } })
    expect(captured.square).toEqual({ row: 6, col: 4 })
    expect(captured.piece.type).toBe('pawn')
  })

  it('rejeita comando desconhecido', () => {
    const gm = new GameManager()
    const result = gm.dispatch({ type: 'INVALID_COMMAND', payload: {} })
    expect(result.ok).toBe(false)
  })
})

describe('GameState', () => {
  it('cria tabuleiro 8x8 com peças', () => {
    const gs = new GameState()
    expect(gs.board).toHaveLength(8)
    expect(gs.board[0]).toHaveLength(8)
    expect(gs.board[7][4].type).toBe('king')
    expect(gs.board[7][4].side).toBe('white')
  })

  it('começa sem resultado', () => {
    const gs = new GameState()
    expect(gs.result).toBeNull()
    expect(gs.status).toBe('setup')
  })

  it('toSnapshot retorna cópia independente', () => {
    const gs = new GameState()
    const snap = gs.toSnapshot()
    snap.phase = 'hackeado'
    expect(gs.phase).toBe('player_planning')
  })
})

describe('EventBus', () => {
  it('emite e recebe eventos', () => {
    const bus = new EventBus()
    let received = null
    bus.on('test-event', (payload) => { received = payload })
    bus.emit('test-event', { value: 42 })
    expect(received.value).toBe(42)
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
