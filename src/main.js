/**
 * Chess Tactics — MVP
 * Ponto de entrada da aplicação.
 *
 * Arquitetura (conforme MVP.md):
 *   UI  →  GameManager  →  sistemas de domínio
 *   UI NUNCA altera o GameState diretamente.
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
} from './src/ui/src/index.js'

// ---------------------------------------------------------------------------
// Game Core stub (substituir pelas implementações reais em src/core/)
// ---------------------------------------------------------------------------

const state = {
  matchId: '0018',
  difficulty: 'NORMAL',
  coins: 24,
  turn: 6,
  phase: 'Planejamento',
  board: Array.from({ length: 8 }, () => Array(8).fill(null)),
  selectedSquare: { row: 3, col: 3 },
  legalMoves: [
    { row: 4, col: 3 },
    { row: 4, col: 4 },
    { row: 2, col: 3 },
  ],
  lastMove: { from: { row: 6, col: 3 }, to: { row: 3, col: 3 } },
  selectedUnit: {
    id: 'r1-white',
    type: 'rook',
    side: 'white',
    name: 'Guardião',
    level: 2,
    art: '♜',
    stats: { hp: 130, maxHp: 130, atk: 22, def: 15, spd: 5 },
  },
  reserve: [
    { unit: { id: 'p1', type: 'pawn', side: 'white', name: 'Soldado', level: 1, art: '♟', stats: { hp: 60, maxHp: 60, atk: 12, def: 5, spd: 7 } } },
    { unit: { id: 'p2', type: 'pawn', side: 'white', name: 'Soldado', level: 1, art: '♟', stats: { hp: 60, maxHp: 60, atk: 12, def: 5, spd: 7 } } },
    { unit: { id: 'n1', type: 'knight', side: 'white', name: 'Cavaleiro', level: 1, art: '♞', stats: { hp: 90, maxHp: 90, atk: 20, def: 8, spd: 10 } } },
    { unit: null },
    { unit: null },
    { unit: null },
    { unit: null },
    { unit: null },
  ],
}

// ---------------------------------------------------------------------------
// Callbacks da UI → Game Core
// ---------------------------------------------------------------------------

function onSquareSelect(square, piece) {
  console.log('[Game Core] Solicitação de seleção:', square, piece)
  state.selectedSquare = square
  render()
}

function onBuy(item) {
  console.log('[Game Core] Solicitação de compra:', item)
  alert(`Compra solicitada: ${item.name} (${item.price} ◈). O Game Core deve validar saldo e estoque.`)
}

function onReserveSelect(unit, index) {
  console.log('[Game Core] Reserva selecionada:', unit, index)
}

function onCombine() {
  console.log('[Game Core] Solicitação de evolução (combinar unidades)')
  alert('Evolução solicitada. O Game Core deve validar 3 unidades iguais e nível.')
}

function onThemeToggle() {
  const root = document.documentElement
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  root.dataset.theme = next
}

function onConfirmTurn() {
  console.log('[Game Core] Confirmar turno — avançar fase')
  alert('Turno confirmado. O Game Core deve processar a transição de fase.')
}

function onSettings() {
  alert('Abrir configurações (tema, áudio, animações).')
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

function buildLeftPanel() {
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
          { label: 'MOEDAS', value: `${state.coins} ◈`, gold: true },
          { label: 'UNIDADES', value: '11 / 16' },
          { label: 'VITÓRIAS', value: '08' },
          { label: 'DERROTAS', value: '03' },
        ],
      }),
      SectionLabel('UNIDADE SELECIONADA'),
      UnitCard({ unit: state.selectedUnit, selected: true }),
      SectionLabel('ATRIBUTOS'),
      UnitStats({ stats: state.selectedUnit.stats }),
    ],
  })
}

function buildCenter() {
  const center = document.createElement('div')
  const boardMount = document.createElement('div')
  center.appendChild(boardMount)

  const bottom = document.createElement('div')
  bottom.className = 'ct-bottom-panels'
  bottom.append(
    Shop({
      currency: state.coins,
      items: [
        { id: 'pawn', type: 'pawn', name: 'Soldado', price: 3, art: '♟' },
        { id: 'knight', type: 'knight', name: 'Cavaleiro', price: 6, art: '♞' },
        { id: 'bishop', type: 'bishop', name: 'Oráculo', price: 6, art: '✧' },
        { id: 'rook', type: 'rook', name: 'Guardião', price: 8, art: '♜' },
        { id: 'queen', type: 'queen', name: 'Soberana', price: 10, art: '♛' },
      ],
      onBuy,
    }),
    Reserve({
      slots: state.reserve,
      capacity: 8,
      onSelect: onReserveSelect,
      onCombine,
      canCombine: true,
    })
  )
  center.appendChild(bottom)

  function renderBoard() {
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
        const box = document.createElement('div')
        box.className = 'ct-stat'
        box.innerHTML = `<strong style='font-size:11px'>${state.phase}</strong><div style='font-size:10px;color:var(--ct-muted);margin-top:5px'>Selecione uma unidade e escolha seu próximo movimento.</div>`
        return box
      })(),
      Button({ label: 'Confirmar turno →', variant: 'primary', full: true, onClick: onConfirmTurn }),
    ],
  })

  const log = BattleLog({
    entries: [
      { icon: '⚔', message: 'Cavaleiro derrotou um Soldado inimigo.', time: 'Turno 05 · +2 moedas' },
      { icon: '◈', message: 'Você recebeu 2 moedas pela vitória.', time: 'Turno 05 · Economia' },
      { icon: '⬆', message: 'Dois Soldados foram combinados.', time: 'Turno 04 · Reserva' },
    ],
    onViewAll: () => alert('Abrir tela de histórico'),
  })

  right.append(enemy, log)
  return right
}

function buildTopBar() {
  return TopBar({
    coins: state.coins,
    match: state.matchId,
    difficulty: state.difficulty,
    onThemeToggle,
    onSettings,
  })
}

function render() {
  const appRoot = document.getElementById('app')
  appRoot.replaceChildren(
    GameLayout({
      title: 'O Cerco das Terras Antigas',
      eyebrow: `CAMPO DE BATALHA · TURNO ${state.turn}`,
      turnLabel: `● SEU TURNO · ${state.phase}`,
      topbar: buildTopBar(),
      left: buildLeftPanel(),
      center: buildCenter(),
      right: buildRightPanel(),
    })
  )
}

render()
