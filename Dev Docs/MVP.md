# Chess Tactics — MVP

- **Versão:** 0.2
- **Status:** Especificação atualizada após fechamento das decisões de produto
- **Plataforma:** Web responsiva (desktop e mobile)
- **Formato:** Single-player contra IA
- **Tabuleiro:** Xadrez tradicional 8×8
- **Combate:** Automático nas capturas de unidades que não sejam o rei
- **Direção visual:** Dark Fantasy, madeira, metal envelhecido, bronze e dourado
- **Temas:** Dark e Light

---

## 1. Objetivo do MVP

Entregar uma versão jogável de Chess Tactics na qual uma pessoa consiga:

1.  Iniciar uma nova partida e escolher a dificuldade.
2.  Entender o estado do tabuleiro, suas unidades, recursos e fase
    atual.
3.  Selecionar e movimentar unidades respeitando as regras de movimento.
4.  Iniciar um combate automático ao tentar ocupar uma casa inimiga.
5.  Entender o resultado do combate e por que uma unidade venceu ou
    perdeu.
6.  Receber moedas somente ao derrotar unidades inimigas.
7.  Comprar unidades na loja, guardá-las na reserva e posicioná-las no
    tabuleiro.
8.  Evoluir unidades repetidas por combinação.
9.  Jogar contra uma IA até alcançar vitória ou derrota.
10. Consultar o resumo da partida e indicadores de desempenho (BI).

O MVP só será considerado completo quando uma partida puder ser
iniciada, jogada do começo ao fim e encerrada com um resultado, sem
depender de intervenção manual no estado do jogo.

## 2. Princípios inegociáveis

-   **Mover → lutar → ganhar moeda → comprar/evoluir → analisar** é o
    ciclo central.
-   O tabuleiro é sempre 8×8.
-   O combate é automático; não existe minigame de execução ou escolha
    de golpes.
-   A captura não remove instantaneamente a peça: primeiro resolve-se o
    combate.
-   O jogador recebe uma explicação legível do resultado.
-   Não existe renda passiva por turno ou por tempo.
-   A moeda inicial é concedida uma única vez no início da partida.
-   Moedas adicionais só são concedidas por derrotar unidades inimigas.
-   A lógica do jogo não pode ficar acoplada aos componentes visuais.
-   O resultado e os eventos da partida devem ser registrados para
    análise posterior.

## 3. Escopo funcional do MVP

### 3.1 Incluído

| Área | Funcionalidade obrigatória |
|---|---|
| Fluxo | Tela inicial, seleção de dificuldade, nova partida, partida em andamento, vitória/derrota e resumo. |
| Tabuleiro | Grade 8×8, coordenadas, casas selecionáveis, destaque de seleção, movimentos válidos, ameaça/captura e último movimento. |
| Unidades | Seis tipos tradicionais: peão, cavalo, bispo, torre, dama e rei. |
| Movimento | Regras de movimento do xadrez, bloqueio por peças, turnos alternados e validação de movimentos legais. |
| Combate | Resolução automática nas capturas de unidades que não sejam o rei, atributos, ordem de ação, dano, sobrevivência, morte e relatório. |
| Economia | Saldo inicial fixo, recompensa por eliminação, custo de compra e validação de saldo. |
| Loja | Ofertas de unidades, compra, estado de disponibilidade, bloqueio quando não houver compra possível e feedback. |
| Reserva | Slots limitados, seleção, posicionamento no tabuleiro e devolução à reserva quando permitido. |
| Evolução | Combinar três unidades iguais do mesmo nível para subir um nível. |
| IA | Um oponente controlado pelo computador com três níveis de dificuldade. |
| Partida | Condições de vitória, derrota, empate/limite de turnos, reinício e abandono. |
| Análise | Histórico de eventos e resumo com métricas de desempenho. |
| UI | Layout responsivo, tema Dark/Light, estados de carregamento, vazio, erro e confirmação. |
| Persistência | Salvar e recuperar a partida atual localmente; registrar partidas concluídas. |

### 3.2 Fora do MVP

Não implementar nesta entrega:

-   Multiplayer, PvP, matchmaking, ranking online ou salas.
-   Novas classes, facções ou tipos de peças além das seis peças
    tradicionais.
-   Mapas alternativos, terrenos, obstáculos ou tabuleiros diferentes de
    8×8.
-   Itens equipáveis, equipamentos, relíquias ou inventário de itens.
-   Campanha, história, missões, eventos temporários ou temporadas.
-   Habilidades ativas, árvore de talentos ou efeitos de status
    complexos.
-   Progressão permanente entre partidas, conta de usuário ou
    monetização.
-   Editor de mapas, replay compartilhável ou espectador.
-   Backend obrigatório, telemetria remota ou dashboards externos.

## 4. Regras de partida

As regras abaixo formam a baseline necessária para implementar uma
partida completa. Valores de balanceamento devem ficar em configuração,
não hardcoded nos componentes.

### 4.1 Configuração inicial

-   Tabuleiro de 8×8.
-   Jogador controla as peças brancas; IA controla as pretas.
-   Configuração inicial tradicional de xadrez.
-   Moedas iniciais: **20** (valor provisório e ajustável).
-   Reserva do jogador: **8 espaços**.
-   Loja apresenta cinco ofertas por rodada de loja, uma para cada
    arquétipo comercial definido no MVP. A oferta deve mapear para um
    tipo de unidade jogável; se a equipe optar por manter os seis tipos
    de xadrez, documentar quais tipos aparecem na loja.
-   A partida começa na fase de planejamento do jogador.
-   Sem renda automática por turno, rodada ou tempo.

> Decisão de produto a validar: o xadrez tradicional possui rei e dama,
> enquanto a loja do wireframe apresenta Soldado, Cavaleiro, Oráculo,
> Guardião e Soberana. Para o MVP, manter uma tabela explícita de
> correspondência entre nome de fantasia e tipo/regra de xadrez. Não
> criar regras de movimento próprias para nomes cosméticos.

### 4.2 Fases do turno

Cada turno segue esta sequência:

1.  **Planejamento do jogador:** selecionar unidades e executar
    movimentos disponíveis.
2.  **Resolução de combate:** se um movimento terminar em casa inimiga,
    resolver a batalha automaticamente.
3.  **Recompensa:** creditar moedas por cada unidade inimiga derrotada,
    conforme tabela de recompensa.
4.  **Gestão:** comprar unidades, organizar reserva, posicionar reforços
    e combinar unidades.
5.  **Confirmação:** jogador confirma o fim do turno.
6.  **Turno da IA:** IA movimenta, combate e recebe suas recompensas
    segundo as mesmas regras.
7.  **Verificação de fim:** verificar vitória, derrota, empate ou
    continuar para o próximo turno.

Cada lado realiza **um único movimento por turno**, como no xadrez tradicional. A gestão da loja, reserva e evolução acontece na fase própria, sem conceder movimentos adicionais. Após o movimento e a resolução de eventual combate, o turno passa ao adversário. O botão de confirmação encerra a etapa de gestão e libera o turno da IA.

### 4.3 Movimento e captura

-   Implementar movimentos legais do xadrez: peão, cavalo, bispo, torre,
    dama e rei.
-   Não permitir mover para uma casa ocupada por unidade aliada.
-   Peças bloqueiam movimentos deslizantes conforme as regras
    tradicionais.
-   O cavalo pode saltar sobre outras peças.
-   O peão move para frente e ataca diagonalmente.
-   Implementar também roque, en passant e promoção de peão conforme as regras tradicionais. A promoção oferece as opções tradicionais (dama, torre, bispo ou cavalo).
-   Aplicar todas as regras legais do xadrez tradicional: xeque, xeque-mate, afogamento, roque, en passant, promoção, repetição de posição, regra dos 50 lances, material insuficiente e restrições de segurança do rei.
-   Ao selecionar uma unidade, destacar somente destinos legais.
-   Ao escolher uma casa inimiga atacável ocupada por uma unidade que não
    seja o rei, iniciar combate em vez de remover a peça imediatamente.
-   O rei nunca é capturado: aplicar xeque e xeque-mate conforme o xadrez
    tradicional. O xeque-mate encerra a partida imediatamente.
-   Se o atacante vencer, ocupa a casa do defensor. Se perder, é
    removido e o defensor permanece. Em caso de empate, ambos sobrevivem
    e o atacante retorna à casa de origem; registrar o resultado como
    empate.
-   Cada jogador movimenta exatamente uma peça por turno, respeitando todas as regras tradicionais de alternância e legalidade do xadrez.

### 4.4 Combate automático

O combate é resolvido pelo Combat Engine, sem decisões de timing do
jogador.

Cada unidade sujeita ao combate automático possui, no mínimo:

-   HP máximo e HP atual.
-   Ataque (ATK).
-   Defesa (DEF).
-   Velocidade (SPD).
-   Tipo de unidade.
-   Nível (1, 2 ou 3).
-   Identificador único.

O rei não possui atributos de combate: sua proteção e derrota seguem as
regras tradicionais de xeque e xeque-mate.

**Resolução sugerida para a primeira versão:**

1.  Calcular iniciativa pela SPD; maior velocidade ataca primeiro.
2.  Em empate de SPD, atacante inicia.
3.  Calcular dano: `max(1, ATK do atacante - DEF do defensor)`.
4.  Aplicar dano e verificar morte.
5.  Se ambos continuarem vivos, alternar ataques até uma unidade ser
    derrotada.
6.  Para evitar combate infinito, definir limite de 20 ações de ataque.
    Se atingido, vence a unidade com maior HP percentual restante;
    empate permanece empate.
7.  Aplicar modificadores de nível por uma fórmula centralizada e
    configurável.
8.  Gerar um `CombatReport` com atributos iniciais, sequência de
    ataques, dano, HP restante e resultado.

**Importante:** esta fórmula é uma baseline de protótipo, não um
balanceamento final. A fórmula deve ser determinística para facilitar
testes e permitir que o jogador entenda o resultado. Aleatoriedade
crítica não é recomendada no primeiro MVP.

### 4.5 Atributos iniciais sugeridos

Valores de referência para teste, ajustáveis em arquivo de configuração:

| Tipo | HP | ATK | DEF | SPD | Recompensa ao derrotar |
|---|---:|---:|---:|---:|---:|
| Peão / Soldado | 60 | 12 | 5 | 7 | 2 moedas |
| Cavalo / Cavaleiro | 90 | 20 | 8 | 10 | 3 moedas |
| Bispo / Oráculo | 75 | 16 | 7 | 8 | 3 moedas |
| Torre / Guardião | 130 | 22 | 15 | 5 | 4 moedas |
| Dama / Soberana | 150 | 28 | 12 | 9 | 5 moedas |
| Rei | — | — | — | — | Não é capturado nem gera recompensa; xeque-mate encerra a partida. |

O rei segue as regras tradicionais de xadrez e não participa do sistema de combate automático. A derrota do rei é representada pelo xeque-mate, não pela remoção física da peça do tabuleiro. Os atributos de combate são aplicáveis às outras cinco unidades.

### 4.6 Economia

-   Conceder 20 moedas uma única vez no começo da partida.
-   Não conceder renda passiva.
-   Recompensar apenas eliminações confirmadas de unidades inimigas.
-   A recompensa é creditada depois do combate.
-   Não conceder moedas por dano, combate empatado, movimento, passagem
    de turno ou tempo.
-   Compra deve falhar de forma segura se não houver saldo ou espaço na
    reserva.
-   Custos sugeridos: Soldado 3, Cavaleiro 6, Oráculo 6, Guardião 8,
    Soberana 10.
-   Valores ficam em `economy.config`, sem dependência da UI.

### 4.7 Loja, reserva e posicionamento

-   A loja apresenta nome, arte, preço, descrição curta e estado de
    disponibilidade.
-   Ao comprar, a unidade entra na reserva, nunca diretamente em uma
    casa ocupada.
-   A reserva tem oito espaços no MVP.
-   O jogador escolhe uma unidade da reserva e uma casa vazia válida da
    sua zona de implantação para posicioná-la.
-   Reforços só podem ser implantados na zona inicial do jogador (duas
    fileiras mais próximas do jogador) e não podem ocupar casa ocupada.
-   Unidade comprada não pode se mover no mesmo turno em que foi
    implantada.
-   Se a reserva estiver cheia, bloquear a compra e explicar o motivo.
-   A loja entra em estado **travado** quando nenhuma compra válida puder ser concluída, seja por falta de moedas para todas as ofertas disponíveis, reserva cheia ou ausência de ofertas compráveis. Nesse estado, compras e ações de atualização ficam desabilitadas, com indicação clara do motivo.
-   A loja só é destravada quando voltar a existir pelo menos uma compra válida. O bloqueio afeta somente a loja: não impede movimentos legais, gestão permitida nem a continuidade da partida.
-   A UI emite intenção de compra/implantação; o Game Core valida.

### 4.8 Evolução de unidades

-   Três unidades do mesmo tipo e mesmo nível podem ser combinadas.
-   A combinação consome as três unidades e cria uma unidade do mesmo
    tipo no nível seguinte.
-   Nível máximo: 3.
-   Unidade nível 3 não pode ser combinada novamente.
-   Combinação pode ocorrer com unidades na reserva. Combinação de
    unidades no tabuleiro só será permitida se houver regra e UX
    explícitas; para reduzir risco, no primeiro MVP combinar somente
    unidades na reserva.
-   A unidade resultante recebe atributos recalculados por fórmula
    configurável.
-   Registrar evento de evolução e unidades consumidas/criadas.

### 4.9 Condições de fim de partida

Para garantir um começo e fim claros no MVP:

-   **Vitória:** aplicar xeque-mate ao rei inimigo.
-   **Derrota:** sofrer xeque-mate; a derrota do rei encerra a partida
    imediatamente. O rei não é removido do tabuleiro nem capturado.
-   **Empate:** aplicar as condições de empate do xadrez tradicional,
    incluindo afogamento, repetição de posição, regra dos 50 lances e
    material insuficiente. O jogo deve distinguir afogamento de xeque-mate:
    sem movimentos legais e sem xeque é empate; sem movimentos legais e
    em xeque é xeque-mate. Não adicionar um limite fixo de turnos.
-   O fim da partida bloqueia movimentos, compras, implantação e
    confirmação de turno.
-   Exibir tela de resultado com opção "Jogar novamente" e "Voltar ao
    menu".
-   Registrar motivo do encerramento.

As condições tradicionais de xeque, xeque-mate e afogamento são aplicadas
pelo Chess Engine. O xeque-mate representa a derrota do rei e encerra a
partida imediatamente, sem executar ações restantes do turno. Como o
MVP mantém as regras tradicionais, o rei não é alvo de captura nem de
combate automático.

## 5. Dificuldade da IA

As três dificuldades devem alterar comportamento estratégico, não atributos ou regras fundamentais.

| Dificuldade | Comportamento esperado |
|---|---|
| Fácil | Prioriza movimentos legais simples, combate favorável evidente e proteção básica do rei; pode não antecipar ameaças longas. |
| Normal | Avalia valor das peças, risco de combate, defesa do rei e oportunidades de compra/implantação. |
| Difícil | Avalia ameaças em mais de um turno, protege unidades valiosas, calcula probabilidade/resultado de combate e administra recursos com maior eficiência. |

Requisitos:

-   IA sempre usa as mesmas regras de movimento, combate e economia do
    jogador.
-   A IA não pode trapacear, gerar moedas ou acessar informação oculta
    inexistente.
-   Deve sempre produzir uma ação válida ou encerrar o turno se não
    houver ação.
-   A dificuldade escolhida deve ser salva no registro da partida.
-   A IA precisa ter limite de tempo de decisão para evitar travar a
    interface.

## 6. Telas e fluxos

### 6.1 Menu inicial

-   Marca e identidade visual Chess Tactics.
-   Botão "Jogar".
-   Seleção de dificuldade: Fácil, Normal e Difícil.
-   Acesso a configurações de áudio, tema e acessibilidade básica.
-   Continuar partida, se houver uma partida salva.
-   Créditos/versão discretos.

### 6.2 Tela de partida

Deve conter:

-   Tabuleiro 8×8.
-   Identificação do turno e da fase.
-   Saldo de moedas.
-   Painel da unidade selecionada e atributos.
-   Loja.
-   Reserva.
-   Informações do oponente e dificuldade.
-   Histórico recente de eventos.
-   Botão de confirmar turno.
-   Ajuda contextual para movimento, combate, compra e evolução.

### 6.3 Modal de combate

Obrigatório mostrar:

-   Nome, arte, tipo e nível das duas unidades.
-   HP inicial e atual.
-   ATK, DEF e SPD.
-   Ordem de iniciativa.
-   Sequência de ataques e dano aplicado.
-   Resultado: vitória, derrota ou empate.
-   Motivo resumido: por exemplo, "O Cavaleiro atacou primeiro por ter
    maior velocidade e venceu após três ataques".
-   Recompensa em moedas, quando houver.
-   Botão para fechar/continuar.

O modal deve apresentar o relatório recebido do Combat Engine; não
calcular combate na camada visual.

### 6.4 Tela de fim de partida

-   Vitória, derrota ou empate com motivo.
-   Duração e quantidade de turnos.
-   Unidades derrotadas por lado.
-   Moedas recebidas e gastas.
-   Compras e evoluções realizadas.
-   Botão para jogar novamente.
-   Botão para voltar ao menu.
-   Acesso ao relatório de desempenho.

### 6.5 Resumo/BI da partida

Mostrar métricas compreensíveis:

-   Resultado e dificuldade.
-   Total de turnos.
-   Movimentos realizados.
-   Combates iniciados e vencidos.
-   Taxa de vitória em combate.
-   Unidades próprias perdidas.
-   Unidades inimigas derrotadas.
-   Moedas recebidas, gastas e saldo final.
-   Compras e combinações.
-   Tipos de unidade com melhor/pior desempenho.
-   Causas mais frequentes de derrota (ex.: unidade exposta, combate
    desfavorável, rei desprotegido), apenas quando houver evidência nos
    eventos.

Não apresentar inferências como fatos se o sistema não tiver dados
suficientes. Para o MVP, BI é por partida e local; não precisa de conta
ou serviço externo.

## 7. Arquitetura técnica

### 7.1 Camadas

``` text
Presentation Layer
  ├── Screens
  ├── UI Components (biblioteca atual)
  └── View Models
          │
Application Layer
  ├── GameController
  ├── TurnController
  └── Command / Event Dispatcher
          │
Domain Layer
  ├── Chess Engine
  ├── Combat Engine
  ├── Economy Manager
  ├── Shop / Reserve Manager
  ├── Upgrade Manager
  ├── AI Controller
  └── Match Rules
          │
Infrastructure Layer
  ├── Local Save Repository
  ├── Match History Repository
  └── Analytics Event Store
```

### 7.2 Responsabilidades

| Módulo | Responsabilidade |
|---|---|
| GameController | Orquestrar comandos, validar fase e coordenar módulos. |
| ChessEngine | Validar movimentos legais, ocupação, bloqueios e coordenadas. |
| CombatEngine | Simular combate das unidades capturadas e devolver relatório determinístico. |
| EconomyManager | Gerenciar saldo, custos e recompensas por eliminação. |
| ShopManager | Gerenciar ofertas, bloqueios e validação de compra. |
| ReserveManager | Gerenciar slots, implantação e limites. |
| UpgradeManager | Combinar três unidades e controlar progressão de nível. |
| AIController | Escolher ações válidas de acordo com a dificuldade. |
| MatchManager | Gerenciar estado, turnos, vitória, derrota, empate e reinício. |
| AnalyticsManager | Registrar eventos e calcular métricas da partida. |
| SaveRepository | Salvar e recuperar a partida local. |
| UI Library | Renderizar dados e emitir intenções de interação. |

### 7.3 Estado central da partida

Modelo conceitual:

``` js
const gameState = {
  matchId: "local-match-id",
  status: "in_progress", // in_progress | victory | defeat | draw
  phase: "player_planning",
  turn: 1,
  activeSide: "player",
  difficulty: "normal",
  board: [],             // matriz 8x8
  player: {
    coins: 20,
    reserve: [],
    units: []
  },
  opponent: {
    coins: 20,
    reserve: [],
    units: []
  },
  selectedSquare: null,
  legalMoves: [],
  lastMove: null,
  eventLog: [],
  result: null
};
```

O estado é a fonte de verdade. Componentes não devem alterar `gameState`
diretamente.

### 7.4 Contratos principais

**Comandos de entrada:**

-   `START_MATCH(difficulty)`
-   `SELECT_SQUARE(position)`
-   `REQUEST_MOVE(from, to)`
-   `BUY_UNIT(offerId)`
-   `SELECT_RESERVE_UNIT(unitId)`
-   `DEPLOY_UNIT(unitId, position)`
-   `COMBINE_UNITS(unitIds)`
-   `CONFIRM_PLAYER_TURN()`
-   `RESTART_MATCH()`
-   `ABANDON_MATCH()`

**Eventos de domínio:**

-   `MatchStarted`
-   `TurnStarted`
-   `UnitSelected`
-   `MoveValidated`
-   `UnitMoved`
-   `CombatStarted`
-   `CombatResolved`
-   `UnitDefeated`
-   `CoinsAwarded`
-   `UnitPurchased`
-   `UnitDeployed`
-   `UnitsCombined`
-   `TurnCompleted`
-   `MatchEnded`

Cada comando deve retornar sucesso ou erro de domínio legível. Cada
evento deve conter `matchId`, `turn`, `timestamp`, `side` e dados
específicos.

### 7.5 Persistência

Para o MVP local:

-   Salvar automaticamente após cada transição importante.
-   Recuperar partida em andamento ao recarregar a página.
-   Salvar partidas concluídas separadamente do estado atual.
-   Versionar o formato do save (`schemaVersion`).
-   Tratar save corrompido com opção de iniciar nova partida, sem travar
    o jogo.
-   Não armazenar dados pessoais desnecessários.

## 8. Contrato entre UI e Game Core

A biblioteca visual existente deve permanecer independente do motor.

Exemplo:

``` js
const boardElement = GameBoard({
  board: state.board,
  selectedSquare: state.selectedSquare,
  legalMoves: state.legalMoves,
  lastMove: state.lastMove,
  onSquareSelect: (square) => {
    gameController.dispatch({
      type: "SELECT_SQUARE",
      payload: { square }
    });
  }
});
```

A UI deve:

-   Apresentar estado recebido.
-   Emitir intenções do usuário.
-   Exibir mensagens de validação e erro.
-   Não calcular dano, custo, movimento legal, recompensa ou vitória.
-   Não modificar diretamente arrays ou objetos do estado oficial.

## 9. Design System e componentes

Reutilizar a biblioteca criada em `chess-tactics-ui` como base,
evoluindo-a sem misturar regra de negócio.

Componentes já previstos:

-   `GameLayout`, `TopBar`
-   `GameBoard`, `ChessPiece`
-   `Shop`, `ShopItem`
-   `Reserve`, `ReserveSlot`
-   `UnitCard`, `UnitStats`
-   `Panel`, `StatGrid`, `ProgressBar`, `Button`
-   `BattleLog`

Componentes necessários para completar o MVP:

-   `MainMenu`
-   `DifficultySelector`
-   `CombatModal`
-   `CombatTimeline`
-   `TurnPhaseIndicator`
-   `DeployPlacementOverlay`
-   `UpgradeFeedback`
-   `ConfirmDialog`
-   `GameResultScreen`
-   `MatchSummary`
-   `SettingsPanel`
-   `Toast/Notification`

### Requisitos visuais

-   Fantasy medieval Dark Fantasy.
-   Tabuleiro com textura/estética de madeira e moldura escura.
-   Peças com silhuetas fantasy consistentes e legíveis em tamanho
    pequeno.
-   Loja com ilustrações de artefatos/miniaturas, sem emojis como arte
    final.
-   Bronze, ouro envelhecido, ferro escuro e vermelho profundo como
    acentos.
-   Tema Dark como padrão; tema Light deve manter contraste e
    hierarquia.
-   Layout responsivo: tabuleiro deve continuar prioritário em telas
    pequenas.
-   Estados de foco visíveis e navegação por teclado nos controles
    principais.
-   Não depender somente de cor para indicar seleção, captura ou
    resultado.

## 10. Requisitos não funcionais

-   Aplicação deve funcionar nos navegadores modernos atuais.
-   Layout utilizável em desktop, tablet e mobile.
-   Tabuleiro deve manter proporção quadrada.
-   Nenhum cálculo pesado deve bloquear a thread visual por tempo
    perceptível.
-   A IA deve ter limite de tempo de decisão.
-   Erros de comando devem ser recuperáveis e explicados ao jogador.
-   Dados de partida devem sobreviver a refresh no navegador.
-   Regras centrais devem ser cobertas por testes unitários.
-   Componentes devem ter testes de interação para ações críticas.
-   A aplicação deve permitir jogar uma partida completa sem conexão de
    rede, se não houver dependências externas obrigatórias.

## 11. Plano de implementação

### Marco 1 --- Fundação jogável

-   [ ] Configurar projeto e ambiente de desenvolvimento.
-   [ ] Integrar a biblioteca visual.
-   [ ] Criar modelo de estado e ciclo de vida da partida.
-   [ ] Criar menu inicial e seleção de dificuldade.
-   [ ] Implementar tabuleiro 8×8 e peças.
-   [ ] Implementar movimentos legais básicos e alternância de turnos.
-   [ ] Criar testes de movimento e bloqueio.

**Critério de aceite:** iniciar uma partida e movimentar peças
legalmente contra um jogador de teste, sem combate ainda.

### Marco 2 --- Combate e vitória/derrota

-   [ ] Implementar atributos e configuração de unidades.
-   [ ] Implementar Combat Engine determinístico.
-   [ ] Criar relatório de combate.
-   [ ] Integrar combate ao movimento para casa inimiga.
-   [ ] Implementar remoção/ocupação/empate conforme resultado.
-   [ ] Implementar xeque, xeque-mate, afogamento e encerramento imediato da partida.
-   [ ] Criar CombatModal.
-   [ ] Registrar eventos de combate.

**Critério de aceite:** uma captura sempre inicia combate e o resultado
altera corretamente o tabuleiro e pode encerrar a partida.

### Marco 3 --- Economia, loja e evolução

-   [ ] Implementar saldo inicial fixo.
-   [ ] Implementar recompensa por unidade inimiga derrotada.
-   [ ] Garantir ausência de renda passiva.
-   [ ] Implementar loja e validação de compra.
-   [ ] Implementar reserva de oito espaços.
-   [ ] Implementar implantação em casas válidas.
-   [ ] Implementar combinação de três unidades iguais.
-   [ ] Bloquear compra sem moedas ou reserva cheia.
-   [ ] Criar feedbacks visuais de compra, recompensa e evolução.

**Critério de aceite:** o jogador consegue ganhar moedas por
eliminações, comprar unidades, implantá-las e evoluí-las sem
inconsistência de saldo ou inventário.

### Marco 4 --- IA e partida completa

-   [ ] Implementar IA Fácil.
-   [ ] Implementar IA Normal.
-   [ ] Implementar IA Difícil.
-   [ ] Garantir que a IA respeite regras e economia.
-   [ ] Implementar fluxo completo jogador → IA.
-   [ ] Implementar condições tradicionais de empate: afogamento, repetição, regra dos 50 lances e material insuficiente.
-   [ ] Implementar abandono e reinício.
-   [ ] Testar vitória, derrota e empate.

**Critério de aceite:** completar partidas contra a IA em todas as
dificuldades, com início, meio e fim.

### Marco 5 --- Persistência, BI e polimento

-   [ ] Implementar salvamento automático.
-   [ ] Implementar retomada da partida.
-   [ ] Implementar histórico de partidas.
-   [ ] Criar resumo pós-partida e BI local.
-   [ ] Implementar tema Dark/Light.
-   [ ] Ajustar responsividade.
-   [ ] Adicionar estados vazios, erros, confirmações e tutorial
    contextual.
-   [ ] Rodar testes de regressão e sessão completa.

**Critério de aceite:** uma partida concluída gera resumo correto, e uma
partida em andamento pode ser retomada após refresh.

## 12. Estratégia de testes

### Testes unitários

-   Movimento legal e ilegal de cada tipo de peça.
-   Bloqueio por peças aliadas e inimigas.
-   Cálculo de dano e iniciativa.
-   Resultado de combate e limite de ações.
-   Recompensa apenas por eliminação.
-   Compra com saldo suficiente/insuficiente.
-   Limite de reserva.
-   Implantação em zona válida.
-   Combinação de unidades e limite de nível.
-   Condições de vitória, derrota e empate.
-   Cálculo das métricas de BI.

### Testes de integração

-   Movimento em casa vazia.
-   Movimento contra inimigo → combate → resultado → atualização do
    tabuleiro.
-   Vitória em combate → recompensa → atualização do saldo.
-   Compra → reserva → implantação.
-   Compra de três unidades → combinação → unidade evoluída.
-   Turno do jogador → turno da IA → novo turno.
-   Xeque-mate / derrota do rei → fim imediato da partida.
-   Salvar → recarregar → recuperar o mesmo estado.

### Teste ponta a ponta obrigatório

1.  Abrir o jogo.
2.  Selecionar dificuldade Normal.
3.  Iniciar partida.
4.  Fazer movimentos válidos.
5.  Iniciar pelo menos um combate.
6.  Ver o relatório e entender o resultado.
7.  Ganhar moedas por uma eliminação.
8.  Comprar uma unidade.
9.  Implantar a unidade.
10. Combinar três unidades iguais (pode ser em cenário preparado de
    teste).
11. Confirmar turno e observar a IA jogar.
12. Continuar até vitória, derrota ou empate.
13. Consultar o resumo e conferir as métricas.
14. Reiniciar e iniciar outra partida.

## 13. Critérios de aceite do MVP

O MVP está pronto para validação quando todos os itens forem
verdadeiros:

-   [ ] Um jogador consegue iniciar uma partida sem ajuda do
    desenvolvedor.
-   [ ] As três dificuldades estão selecionáveis e produzem
    comportamentos distintos.
-   [ ] O tabuleiro 8×8 e as seis peças seguem as regras legais do xadrez tradicional.
-   [ ] A tentativa de captura sempre aciona o combate automático.
-   [ ] O combate explica iniciativa, dano, HP restante e resultado.
-   [ ] O resultado do combate atualiza corretamente as peças no
    tabuleiro.
-   [ ] Moedas iniciais são concedidas uma única vez.
-   [ ] Não há renda passiva.
-   [ ] Moedas só são concedidas por derrotar unidades inimigas.
-   [ ] Loja, reserva, implantação e evolução funcionam.
-   [ ] A IA completa seu turno sem ações ilegais ou travamentos.
-   [ ] Vitória, derrota, empate, abandono e reinício funcionam.
-   [ ] A partida pode ser salva e retomada.
-   [ ] O histórico e o resumo BI refletem os eventos reais da partida.
-   [ ] O jogo funciona em desktop e mobile.
-   [ ] Não existem bugs bloqueadores conhecidos no fluxo de uma partida
    completa.

## 14. Riscos e decisões que precisam ser fechadas

| Tema | Risco | Decisão/baseline |
|---|---|---|
| Rei e fim de partida | Confundir captura do rei com derrota. | O rei não é capturado. Xeque-mate representa a derrota do rei e encerra imediatamente a partida. |
| Regras de xadrez | Regras simplificadas gerarem movimentos ilegais. | Manter regras tradicionais: movimentos, turnos, roque, en passant, promoção, xeque, xeque-mate e afogamento. |
| Unidade derrotada | Jogador pode não entender por que perdeu. | Exibir relatório com iniciativa, dano, HP e resultado do combate. |
| Economia | Jogador pode ficar sem opções de compra. | Validar moedas, custos, recompensas e atributos em playtests. |
| Loja | Jogador sem saldo e sem oferta comprável. | Travar ações da loja quando não houver compra possível; não bloquear o tabuleiro. |
| Evolução | Unidades evoluídas podem quebrar o equilíbrio. | Evoluir atributos, não movimento; nível máximo 3. |
| IA | Dificuldade pode parecer injusta. | Mesmas regras e economia para IA e jogador; variar avaliação estratégica. |
| Mobile | Painéis podem reduzir espaço do tabuleiro. | Priorizar tabuleiro; usar painéis empilhados ou colapsáveis. |

### Decisões obrigatórias antes de balancear

As decisões de produto abaixo foram respondidas e passam a ser baseline
obrigatória do MVP:

1.  **Derrota do rei:** sim. Quando o rei for derrotado (condição de
    xeque-mate), a partida termina imediatamente e o adversário vence.
    Para manter as regras tradicionais, o rei não é capturado nem entra
    no combate automático.
2.  **Identidade das peças da loja:** manter os nomes tradicionais e/ou
    nomes fantasy como apresentação comercial, sem alterar os seis tipos
    ou suas regras de xadrez.
3.  **Balanceamento:** validar moedas iniciais, custos, recompensas,
    HP, ATK, DEF, SPD e progressão por meio de partidas de teste. Os
    valores atuais são parâmetros iniciais, não balanceamento aprovado.
4.  **Regras de turno e movimento:** seguir as regras do xadrez normal,
    incluindo alternância de turnos, movimentos legais, roque, en passant,
    promoção, xeque, xeque-mate, afogamento e demais condições oficiais
    de empate. O combate automático é a adaptação própria do Chess Tactics
    para resolver capturas de peças que não sejam o rei.
5.  **Loja sem compra possível:** travar a loja quando não houver saldo
    suficiente nem oferta comprável. O bloqueio afeta somente a loja;
    o jogador continua podendo realizar movimentos legais e jogar a
    partida normalmente.

Não há pendências de decisão de produto nesta lista. O balanceamento
numérico permanece sujeito a validação por playtests.

## 15. Definição de pronto (Definition of Done)

Uma funcionalidade só está concluída quando:

-   A regra está documentada e implementada no módulo correto.
-   O estado inválido é rejeitado pelo Game Core.
-   A UI mostra o estado e o feedback correspondente.
-   Existem testes automatizados para o caminho feliz e casos de erro.
-   Eventos relevantes são registrados para o BI.
-   A funcionalidade funciona em desktop e mobile.
-   Não introduz regressão no fluxo de partida completa.

---

## Resultado esperado

Ao final deste MVP, Chess Tactics será um jogo single-player funcional
de partidas completas: o jogador movimenta unidades em um tabuleiro 8×8,
enfrenta combates automáticos explicáveis, recebe moedas por
eliminações, compra e evolui unidades, joga contra uma IA com três
dificuldades e termina a partida com um resumo que mostra o que
aconteceu e onde pode melhorar.

O objetivo desta entrega não é ter muitas peças, mapas ou modos. É
provar que o ciclo principal é divertido, compreensível, equilibrado o
suficiente para testes e tecnicamente sustentável para futuras
expansões.
