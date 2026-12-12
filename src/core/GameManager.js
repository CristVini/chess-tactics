/**
 * GameManager — Orquestrador central.
 *
 * Regra fundamental (MVP.md seção 7.4):
 *   A UI solicita uma ação → GameManager valida → chama o sistema responsável
 *   → atualiza o GameState oficial → notifica via EventBus.
 *
 * Neste stub, os sistemas de domínio ainda não estão implementados.
 */

import { GameState } from './GameState.js'
import { EventBus } from './EventBus.js'

export class GameManager {
  constructor({ playerId = 'player-1', aiId = 'ai-1', difficulty = 'normal' } = {}) {
    this.eventBus = new EventBus()
    this.state = new GameState({
      matchId: `match-${Date.now()}`,
      playerId,
      aiId,
      difficulty,
    })
  }

  selectSquare(square, piece) {
    this.eventBus.emit('square-selected', { square, piece })
    return { ok: true }
  }

  requestBuy(unitId) {
    const player = this.state.player
    this.eventBus.emit('buy-requested', { playerId: player.id, unitId })
    return { ok: true }
  }

  requestCombine(unitIds) {
    this.eventBus.emit('combine-requested', {
      playerId: this.state.player.id,
      unitIds,
    })
    return { ok: true }
  }

  confirmTurn() {
    this.state.turn += 1
    this.state.phase = 'player_planning'
    this.eventBus.emit('turn-advanced', { turn: this.state.turn })
    return { ok: true }
  }
}
