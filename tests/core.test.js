import { describe, it, expect } from 'vitest'
import { GameManager } from '../src/core/GameManager.js'
import { GameState } from '../src/core/GameState.js'
import { EventBus } from '../src/core/EventBus.js'

describe('GameManager stub', () => {
  it('inicia uma partida com estado válido', () => {
    const gm = new GameManager({ playerId: 'p1', aiId: 'ai1', difficulty: 'normal' })
    expect(gm.state.status).toBe('setup')
    expect(gm.state.player.coins).toBe(20)
    expect(gm.state.opponent.coins).toBe(20)
    expect(gm.state.difficulty).toBe('normal')
  })

  it('avança o turno ao confirmar', () => {
    const gm = new GameManager()
    gm.state.status = 'in_progress'
    const result = gm.confirmTurn()
    expect(result.ok).toBe(true)
    expect(gm.state.turn).toBe(2)
    expect(gm.state.phase).toBe('player_planning')
  })

  it('emite evento de seleção de casa', () => {
    const gm = new GameManager()
    let captured = null
    gm.eventBus.on('square-selected', (payload) => { captured = payload })
    gm.selectSquare({ row: 0, col: 0 }, { id: 'u1', type: 'rook' })
    expect(captured.square).toEqual({ row: 0, col: 0 })
  })
})

describe('GameState', () => {
  it('cria tabuleiro 8x8', () => {
    const gs = new GameState()
    expect(gs.board).toHaveLength(8)
    expect(gs.board[0]).toHaveLength(8)
  })

  it('começa sem resultado', () => {
    const gs = new GameState()
    expect(gs.result).toBeNull()
    expect(gs.status).toBe('setup')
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
