# Chess Tactics UI

Biblioteca visual modular, independente de framework, baseada no wireframe Dark Fantasy Tactical.

## Requisitos

- Node.js 18+
- npm

## Executar

```bash
npm install
npm run dev
```

## Estrutura

```text
src/
  components/
    board.js          # Tabuleiro, casas e peças
    button.js         # Botões
    panels.js         # Painéis, cabeçalhos e cards de estatística
    units.js          # Cartão de unidade e atributos
    shop.js           # Loja e itens compráveis
    reserve.js        # Reserva de 8 espaços
    battle-log.js     # Crônica/histórico
    game-layout.js    # Composição principal da partida
  core/
    events.js         # Contrato simples de eventos de UI
  styles/
    tokens.css        # Design tokens e temas
    components.css    # Estilos dos componentes
  index.js            # API pública
demo/
  main.js             # Demonstração isolada com dados fictícios
```

## Princípio arquitetural

A biblioteca cuida somente da apresentação e das interações visuais. Ela **não** decide se um movimento é válido, quem vence um combate, quanto custa uma unidade ou como funciona a economia.

O fluxo recomendado é:

1. O Game Core mantém o estado oficial da partida.
2. A camada de aplicação entrega dados aos componentes.
3. O componente emite um evento (`onSquareSelect`, `onBuy`, `onConfirmTurn` etc.).
4. O Game Core valida e atualiza o estado.
5. A aplicação renderiza novamente com o novo estado.

Assim, a interface pode ser substituída sem reescrever as regras do jogo.

## API pública resumida

```js
import {
  GameLayout,
  GameBoard,
  Shop,
  Reserve,
  UnitCard,
  BattleLog,
  Button
} from "./src/index.js";
```

Todos os componentes recebem `props` e retornam elementos DOM. Listas e objetos de estado são passados pelo chamador; a biblioteca não mantém estado de partida global.

### GameBoard

```js
GameBoard({
  board,                 // matriz 8x8 de peças ou null
  selectedSquare,        // { row, col } ou null
  legalMoves,            // [{ row, col, capture?: boolean }]
  lastMove,              // { from:{row,col}, to:{row,col} }
  orientation: "white",  // "white" | "black"
  onSquareSelect(square, piece)
});
```

Peça:
```js
{
  id: "unit-01",
  type: "rook",           // pawn, knight, bishop, rook, queen, king
  side: "white",          // white | black
  name: "Guardião",
  level: 2,
  stats: { hp: 130, maxHp: 130, atk: 22, def: 15, spd: 8 }
}
```

### Shop

```js
Shop({
  items: [{ id, name, type, price, description, disabled }],
  currency: 24,
  onBuy(item)
});
```

A compra só é solicitada. A aplicação/Game Core deve validar saldo, estoque, limite de unidades e posicionamento.

### Reserve

```js
Reserve({
  slots: [{ id, unit }],  // até 8
  capacity: 8,
  onSelect(unit, index),
  onCombine(units)
});
```

A combinação de três unidades deve ser calculada no Game Core. O componente apenas apresenta a ação.

### Tema

Defina `document.documentElement.dataset.theme = "light"` ou `"dark"`.
Os tokens ficam em `src/styles/tokens.css`.

## Convenções

- Os nomes de classes usam o prefixo `ct-`.
- Componentes recebem callbacks opcionais.
- Conteúdo dinâmico é inserido via `textContent`, não por HTML arbitrário.
- Os componentes não acessam `localStorage`, rede ou regras do jogo.
- A biblioteca não depende de React, Vue ou Angular. Pode ser usada em JavaScript puro e adaptada para outros frameworks.

## Próximos módulos recomendados

1. `CombatModal`: apresentação de combate e resultado recebido do Combat Engine.
2. `TurnTimeline`: fases e progresso do turno.
3. `ReplayViewer`: reprodução de eventos gravados pelo Analytics Manager.
4. `SettingsModal`: áudio, acessibilidade, tema e preferências.
5. `TutorialOverlay`: onboarding e dicas contextuais.
