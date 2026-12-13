/**
 * Chess Tactics — MVP
 * Ponto de entrada da aplicação.
 *
 * Arquitetura (conforme MVP.md seção 7.4):
 *   UI  →  GameManager  →  sistemas de domínio (ChessEngine, etc.)
 *   UI NUNCA altera o GameState diretamente.
 *
 * Este arquivo importa o GameManager real e a UI library, conectando os
 * callbacks da UI aos comandos do Game Core via dispatcher.
 */

import {
  GameLayout,
  TopBar,
  GameBoard,
  Shop,
  Reserve,
  BattleLog,
  Panel,
  StatGrid,
  UnitCard,
  UnitStats,
  SectionLabel,
  Button,
} from './ui/src/index.js'

import { GameManager, COMMAND_TYPES } from './src/core/GameManager.js'

// ---------------------------------------------------------------------------
// Instância única do Game Core
// ---------------------------------------------------------------------------

const gameManager = new GameManager({
  playerId: 'player-1',
  aiId: 'ai-1',
  difficulty: 'normal',
})

// Iniciar a partida automaticamente
gameManager.dispatch({ type: 'START_MATCH', payload: { difficulty: 'normal' } })

// ---------------------------------------------------------------------------
// Callbacks da UI → Game Core (via dispatcher)
// ---------------------------------------------------------------------------

function onSquareSelect(square, piece) {
  const { row, col } = square
  const result = gameManager.dispatch({
    type: 'SELECT_SQUARE',
    payload: { row, col },
  })

  if (!result.ok) {
    console.warn('[Game Core] Seleção rejeitada:', result.reason)
  }
  render()
}

function onGetLegalMoves(square) {
  const { row, col } = square
  const result = gameManager.dispatch({
    type: 'GET_LEGAL_MOVES',
    payload: { row, col },
  })
  return result.ok ? result.data.legalMoves : []
}

function onRequestMove(from, to) {
  const result = gameManager.dispatch({
    type: 'REQUEST_MOVE',
    payload: {
      fromRow: from.row,
      fromCol: from.col,
      toRow: to.row,
      toCol: to.col,
    },
  })

  if (!result.ok) {
    console.warn('[Game Core] Movimento rejeitado:', result.reason)
    // Não alterar estado visual — o GameState oficial não foi modificado
  }

  if (result.data && result.data.captureIdentified) {
    console.info('[Game Core] Captura identificada, aguardando CombatEngine (M3):', result.data.captureInfo)
  }

  render()
}

function onThemeToggle() {
  const root = document.documentElement
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  root.dataset.theme = next
}

function onConfirmTurn() {
  // No M1, a confirmação de turno acontece automaticamente após REQUEST_MOVE
  // Este botão está disponível para a fase de gestão (M4+)
  console.info('[Game Core] Confirmar turno — gerenciado automaticamente no M1')
}

function onSettings() {
  alert('Abrir configurações (tema, áudio, animações).')
}

function onBuy(item) {
  const result = gameManager.dispatch({
    type: 'BUY_UNIT',
    payload: { offerId: item.id },
  })
  // BUY_UNIT não está implementado no M1 — será rejeitado com erro controlado
  if (!result.ok) {
    alert(`Loja: ${result.reason}. (Disponível a partir do M4)`)
  }
}

function onReserveSelect(unit, index) {
  console.info('[Game Core] Reserva selecionada:', unit, index)
}

function onCombine() {
  alert('Evolução solicitada. Disponível a partir do M4.')
}

// ---------------------------------------------------------------------------
// Render — lê o estado oficial do GameManager e renderiza a UI
// ---------------------------------------------------------------------------

function buildLeftPanel() {
  const state = gameManager.getState()

  return Panel({
    title: 'SEU EXÉRCITO',
    kicker: 'JOGADOR 01',
    children: [
      (() => {
        const row = document.createElement('div')
        row.style.cssText = 'display:flex;align-items:center;gap:10px;margin-bottom:14px'
        const avatar = document.createElement('div')
        avatar.className = 'ct-unit-art'
        avatar.textContent = '♛'
        const copy = document.createElement('div')
        copy.innerHTML = "<strong style='font-size:13px'>Comandante</strong><div style='font-size:10px;color:var(--ct-muted);margin-top:4px'>Reino do Alvorecer</div>"
        row.append(avatar, copy)
        return row
      })(),
      StatGrid({
        stats: [
          { label: 'MOEDAS', value: `${state.player.coins} ◈`, gold: true },
          { label: 'UNIDADES', value: `${state.player.units.length} / 16` },
          { label: 'VITÓRIAS', value: '08' },
          { label: 'DERROTAS', value: '03' },
        ],
      }),
      SectionLabel('UNIDADE SELECIONADA'),
      (() => {
        const state = gameManager.getState()
        if (!state.selectedSquare) {
          return SectionLabel('Nenhuma peça selecionada')
        }
        const piece = state.board[state.selectedSquare.row]?.[state.selectedSquare.col]
        if (!piece) return SectionLabel('Casa vazia')
        return UnitCard({ unit: piece, selected: true })
      })(),
      SectionLabel('FASE ATUAL'),
      (() => {
        const state = gameManager.getState()
        return document.createElement('div')
          .appendChild(document.createTextNode(
            `${state.phase} · Turno ${state.turn} · ${state.activeSide}`
          ))
      })(),
    ],
  })
}

function buildCenter() {
  const center = document.createElement('div')
  const boardMount = document.createElement('div')
  center.appendChild(boardMount)

  function renderBoard() {
    const state = gameManager.getState()
    boardMount.replaceChildren(
      GameBoard({
        board: state.board,
        selectedSquare: state.selectedSquare,
        legalMoves: state.legalMoves,
        lastMove: state.lastMove,
        orientation: 'white',
        onSquareSelect,
      })
    )
  }
  renderBoard()

  // Expor renderBoard para uso externo se necessário
  center.renderBoard = renderBoard
  return center
}

function buildRightPanel() {
  const right = document.createElement('aside')
  right.className = 'ct-panel ct-right-panel'

  const enemy = Panel({
    title: 'ESTADO DA PARTIDA',
    kicker: 'AO VIVO',
    children: [
      (() => {
        const row = document.createElement('div')
        row.className = 'ct-enemy-row'
        row.innerHTML =
          "<div class='ct-enemy-avatar'>☠</div><div><div class='ct-enemy-name'>Senhor das Sombras</div><div class='ct-enemy-sub'>Reino das Sombras · IA Normal</div></div>"
        return row
      })(),
      SectionLabel('FASE ATUAL'),
      (() => {
        const state = gameManager.getState()
        const box = document.createElement('div')
        box.className = 'ct-stat'
        box.innerHTML = `<strong style='font-size:11px'>${state.phase}</strong><div style='font-size:10px;color:var(--ct-muted);margin-top:5px'>Turno ${state.turn} · Lado: ${state.activeSide}</div>`
        return box
      })(),
      Button({ label: 'Confirmar turno →', variant: 'primary', full: true, onClick: onConfirmTurn }),
    ],
  })

  const log = BattleLog({
    entries: [],
    onViewAll: () => alert('Abrir tela de histórico'),
  })

  right.append(enemy, log)
  return right
}

function buildTopBar() {
  const state = gameManager.getState()
  return TopBar({
    coins: state.player.coins,
    match: state.id,
    difficulty: state.difficulty,
    onThemeToggle,
    onSettings,
  })
}

function render() {
  const state = gameManager.getState()
  const appRoot = document.getElementById('app')
  appRoot.replaceChildren(
    GameLayout({
      title: 'O Cerco das Terras Antigas',
      eyebrow: `CAMPO DE BATALHA · TURNO ${state.turn}`,
      turnLabel: `${state.phase.toUpperCase()} · ${state.activeSide.toUpperCase()}`,
      topbar: buildTopBar(),
      left: buildLeftPanel(),
      center: buildCenter(),
      right: buildRightPanel(),
    })
  )
}

// Inicial render
render()

// Expor gameManager globalmente para depuração no console do navegador
window.__chessTactics = { gameManager }
