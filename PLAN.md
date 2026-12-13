# Chess Tactics — Development Plan

- **Versão:** 1.0
- **Documento de referência:** `MVP.md` v0.2
- **Status:** Plano de execução
- **Modelo:** desenvolvimento por fases com gates obrigatórios de qualidade
- **Pontuação total:** 200 pontos de entrega

---

## 1. Objetivo do plano

Organizar a implementação do Chess Tactics em fases pequenas, verificáveis e entregáveis. Cada fase termina somente após:

1. implementação dos entregáveis previstos;
2. testes automatizados unitários e de integração aprovados;
3. testes E2E da funcionalidade da fase aprovados;
4. code review concluído e aprovado;
5. critérios de aceite da fase atendidos;
6. registro da pontuação e das evidências de conclusão.

O jogo não deve avançar acumulando funcionalidades instáveis. Uma fase reprovada volta para correção e passa novamente por seus testes e revisão.

## 2. Regras do MVP que orientam o desenvolvimento

Estas regras são premissas do plano. As fases não podem alterá-las sem uma atualização formal do `MVP.md`.

- Tabuleiro 8×8, jogador com peças brancas e IA com peças pretas.
- Seis tipos tradicionais de xadrez: peão, cavalo, bispo, torre, dama e rei.
- Movimento, alternância de turnos, roque, en passant, promoção, xeque, xeque-mate, afogamento e condições tradicionais de empate.
- Cada lado executa um movimento de xadrez por turno. Compras, organização da reserva e evolução pertencem à fase de gestão e não concedem movimentos extras.
- O rei nunca é capturado e nunca participa do combate. Xeque-mate encerra a partida imediatamente.
- Capturas de unidades que não sejam o rei acionam combate automático e determinístico. O vencedor ocupa ou mantém a casa conforme o resultado; em empate, ambas as unidades sobrevivem e o atacante retorna à origem.
- Moedas iniciais são concedidas uma única vez. Não existe renda passiva. Moedas adicionais vêm somente de unidades inimigas efetivamente derrotadas.
- A loja oferece unidades correspondentes às cinco peças que participam do combate. O rei não é uma oferta comprável.
- A reserva possui oito espaços. A evolução combina três unidades do mesmo tipo e nível, somente na reserva, até o nível 3.
- A loja fica travada quando não existe compra válida. O bloqueio não impede movimentos legais nem a continuidade da partida.
- A IA possui três dificuldades e obedece às mesmas regras e limites econômicos do jogador.
- Partidas e histórico são locais; não há backend obrigatório, conta, multiplayer ou telemetria remota no MVP.

## 3. Estratégia de arquitetura e qualidade

### 3.1 Separação obrigatória de responsabilidades

A lógica do jogo deve permanecer independente da interface:

- **Presentation:** telas, tabuleiro, componentes visuais, acessibilidade e feedback.
- **Application:** controladores, comandos, transições de fase/turno e coordenação dos módulos.
- **Domain:** regras de xadrez, combate, economia, loja, reserva, evolução, IA e condições de fim.
- **Infrastructure:** armazenamento local, histórico e leitura/gravação de configurações.

A UI apenas apresenta o estado e envia comandos. Ela não calcula movimentos legais, dano, preços, recompensas, vitória ou derrota.

### 3.2 Ferramentas de qualidade recomendadas

Ajustar às ferramentas já existentes no repositório, sem criar dependências desnecessárias:

| Finalidade | Ferramenta recomendada |
|---|---|
| Testes unitários e de integração | Vitest |
| Testes de componentes/interação | React Testing Library, caso o projeto use React |
| Testes E2E | Playwright |
| Tipagem estática | TypeScript e `tsc --noEmit` |
| Lint e formatação | ESLint e Prettier |
| Execução contínua | Pipeline CI do repositório |

Se o projeto já tiver ferramentas equivalentes configuradas, manter as existentes e registrar a decisão no README técnico.

### 3.3 Pirâmide de testes

- **Unitários:** regras puras e casos-limite dos módulos de domínio. Devem ser rápidos, determinísticos e independentes do navegador.
- **Integração:** comunicação entre Game Core, motores, economia, persistência e adaptadores.
- **Componentes:** interação dos controles críticos e representação correta do estado recebido.
- **E2E:** fluxos reais no navegador, do menu ao resultado, incluindo falhas e recuperação.

Os testes devem usar cenários determinísticos e dados de partida preparados. Não usar aleatoriedade não controlada nos testes.

### 3.4 Metas mínimas de cobertura

A cobertura é um indicador complementar; não substitui testes de regras e cenários.

- Chess Engine, Combat Engine, Economy, Shop, Reserve, Upgrade e Match Rules: **mínimo de 90% de cobertura de branches** ao finalizar a fase que introduzir cada módulo.
- Projeto como um todo: **mínimo de 80% de cobertura de linhas** antes da fase final de estabilização.
- Toda correção de bug deve incluir um teste de regressão que falhe antes da correção e passe depois dela.
- Nenhum teste pode ser ignorado (`skip`) para fazer a pipeline passar sem justificativa documentada e aprovação no code review.

## 4. Fases de desenvolvimento

## Fase 0 — Preparação, contratos e base de qualidade

**Pontuação:** 10 pontos  
**Objetivo:** preparar o repositório e eliminar ambiguidades técnicas que poderiam gerar retrabalho nas fases seguintes.

### Entregáveis

- [ ] Auditar o projeto e a biblioteca visual existente `chess-tactics-ui`.
- [ ] Confirmar estrutura de pastas e limites entre Presentation, Application, Domain e Infrastructure.
- [ ] Definir scripts de desenvolvimento, build, lint, typecheck e testes.
- [ ] Configurar pipeline CI para executar lint, typecheck, testes e build.
- [ ] Definir convenções de commits, branches e pull requests.
- [ ] Documentar contratos iniciais de `GameState`, comandos, eventos e erros de domínio.
- [ ] Criar decisões técnicas curtas (ADR) para as regras especiais listadas abaixo.

### ADRs obrigatórios antes de implementar o motor de regras

1. **Xadrez tradicional + combate:** definir como o Chess Engine valida um lance e como o Combat Engine resolve uma tentativa de captura sem permitir que a UI altere o tabuleiro diretamente.
2. **Repetição e regra dos 50 lances:** definir a chave de posição e o contador considerando HP, níveis, reserva, implantação e combates. A decisão deve preservar o comportamento descrito no MVP e ter cenários de teste explícitos.
3. **Material insuficiente:** definir como a regra se comporta quando ainda existem unidades na reserva ou compras possíveis na loja. Não declarar empate enquanto houver uma possibilidade de continuação incompatível com a regra escolhida.
4. **Relógio/estado de turno:** definir exatamente quando o turno muda, quando a gestão acontece e como a IA recebe seu movimento, mantendo um único movimento de xadrez por lado em cada turno.
5. **Catálogo da loja:** manter cinco ofertas de unidades de combate mapeadas para peão, cavalo, bispo, torre e dama; o rei permanece fora da loja.

### Testes da fase

- **Automatizados:** testes de criação do estado inicial, validação básica de schema/configuração, contratos de comandos e eventos e rejeição de comandos desconhecidos.
- **E2E:** abrir a aplicação, confirmar que a tela inicial carrega e que não há erros fatais no console.
- **Code review:** revisar arquitetura, contratos, scripts, CI e ADRs; confirmar que nenhuma regra de negócio foi colocada em componentes visuais.

### Critérios de aceite

- Projeto inicia, compila e executa a pipeline local e na CI.
- Contratos iniciais estão documentados e os ADRs obrigatórios estão aprovados.
- Um comando inválido retorna erro controlado, sem corromper o estado.

**Gate:** 10/10 pontos, CI verde, E2E de inicialização aprovado e code review aprovado.

---

## Fase 1 — Game Core e estado da partida

**Pontuação:** 20 pontos  
**Objetivo:** estabelecer a fonte única da verdade e o ciclo de comandos/eventos, ainda sem combate completo.

### Entregáveis

- [ ] Implementar `GameState` tipado e versionável.
- [ ] Implementar criação de partida com tabuleiro inicial tradicional e lados corretos.
- [ ] Implementar `GameController` e dispatcher de comandos.
- [ ] Implementar validação de fase, lado ativo e permissões de ação.
- [ ] Implementar eventos básicos: `MatchStarted`, `TurnStarted`, `UnitSelected`, `TurnCompleted` e `MatchEnded`.
- [ ] Implementar seleção de casa e unidade sem mutação direta pela UI.
- [ ] Integrar menu inicial, seleção de dificuldade e criação de partida.
- [ ] Implementar tratamento padronizado de erros de domínio.

### Testes da fase

- **Unitários:** estado inicial, criação de partida, comandos permitidos/proibidos por fase, alternância do lado ativo e imutabilidade do estado anterior.
- **Integração:** menu → `START_MATCH` → Game Core → estado atualizado → UI renderiza o estado retornado.
- **E2E:** selecionar dificuldade, iniciar partida, visualizar tabuleiro 8×8, selecionar uma peça e confirmar que o estado selecionado é refletido na tela.
- **Code review:** revisar fluxo unidirecional de estado, tipagem, contratos e ausência de regras duplicadas na UI.

### Critérios de aceite

- Uma partida é criada sempre no mesmo estado inicial, salvo identificadores e timestamps.
- A UI não consegue modificar diretamente o estado oficial.
- Comandos inválidos não alteram saldo, tabuleiro, turno ou histórico.

**Gate:** 20/20 pontos, testes da fase aprovados, E2E aprovado e code review aprovado.

---

## Fase 2 — Chess Engine e regras tradicionais

**Pontuação:** 30 pontos  
**Objetivo:** implementar e validar integralmente as regras de movimento e adjudicação do xadrez tradicional.

### Entregáveis

- [ ] Implementar ou integrar um Chess Engine isolado do React/UI.
- [ ] Validar movimentos de peão, cavalo, bispo, torre, dama e rei.
- [ ] Validar ocupação, bloqueios, captura potencial e casas atacadas.
- [ ] Impedir movimentos que deixem o próprio rei em xeque.
- [ ] Implementar roque, incluindo restrições de caminho, xeque e movimentação prévia.
- [ ] Implementar en passant e sua janela de validade.
- [ ] Implementar promoção para dama, torre, bispo ou cavalo.
- [ ] Implementar xeque, xeque-mate e afogamento.
- [ ] Implementar repetição de posição, regra dos 50 lances e material insuficiente conforme ADR aprovado.
- [ ] Implementar histórico de movimentos e direitos de roque/en passant.
- [ ] Destacar na UI somente destinos legais, além de xeque e último movimento.

### Testes da fase

- **Unitários:** movimentos legais/ilegais de cada peça; bloqueios; cavalo saltando; proteção do rei; roque permitido/proibido; en passant válido/inválido; todas as opções de promoção; xeque, xeque-mate, afogamento e condições de empate.
- **Integração:** comando de movimento → validação do Chess Engine → atualização do tabuleiro → evento de movimento; rejeição sem mutação para lance ilegal.
- **E2E:** executar uma partida de teste com movimentos comuns; validar pelo menos um cenário de roque, en passant e promoção por fixtures; validar xeque-mate e afogamento em posições preparadas.
- **Code review:** conferir regras contra os cenários de referência, revisar direitos especiais e garantir que o motor seja independente da UI.

### Critérios de aceite

- Todos os tipos de peça respeitam movimento e restrições tradicionais.
- Nenhum movimento ilegal é aceito pelo Game Core.
- Xeque-mate encerra a partida imediatamente; afogamento resulta em empate.
- As condições de empate seguem as decisões documentadas nos ADRs.

**Gate:** 30/30 pontos, 90% ou mais de branch coverage no Chess Engine, E2E aprovado e code review aprovado.

---

## Fase 3 — Combat Engine e resolução de capturas

**Pontuação:** 25 pontos  
**Objetivo:** integrar a mecânica própria do Chess Tactics às capturas de peças que não sejam o rei.

### Entregáveis

- [ ] Criar configuração centralizada dos atributos e modificadores por nível.
- [ ] Implementar iniciativa por SPD e desempate a favor do atacante.
- [ ] Implementar cálculo de dano `max(1, ATK - DEF)`.
- [ ] Implementar alternância de ataques, limite de 20 ações e desempate por HP percentual.
- [ ] Garantir determinismo: os mesmos dados de entrada produzem o mesmo resultado.
- [ ] Gerar `CombatReport` com atributos, sequência, dano, HP restante e resultado.
- [ ] Integrar a resolução ao fluxo de tentativa de captura.
- [ ] Aplicar corretamente os três resultados: atacante vence, defensor vence ou empate.
- [ ] Registrar `CombatStarted`, `CombatResolved` e `UnitDefeated`.
- [ ] Criar `CombatModal` baseado somente no relatório do motor.
- [ ] Garantir que o rei nunca entre no combate e que xeque-mate encerre a partida sem resolução de combate.

### Testes da fase

- **Unitários:** iniciativa, dano mínimo, ordem de ataque, morte, sobrevivência, limite de ações, desempate por HP, modificador por nível e relatório determinístico.
- **Integração:** tentativa de captura → combate → resultado → tabuleiro atualizado; derrota do atacante; derrota do defensor; empate com retorno à origem; crédito de evento de eliminação sem ainda depender da UI.
- **E2E:** realizar uma captura de peça não-rei, conferir relatório e tabuleiro após fechar o modal; validar um cenário de vitória e um de derrota do atacante; confirmar que o rei não pode ser alvo de captura/combate.
- **Code review:** revisar fórmula, determinismo, limites, integridade do tabuleiro e separação entre relatório e apresentação.

### Critérios de aceite

- Toda captura válida de unidade não-rei aciona exatamente um combate.
- O resultado altera o tabuleiro conforme o MVP, sem estados intermediários inconsistentes.
- O relatório explica iniciativa, dano, HP e resultado.
- O rei não é removido nem gera recompensa; xeque-mate encerra a partida.

**Gate:** 25/25 pontos, 90% ou mais de branch coverage no Combat Engine, E2E aprovado e code review aprovado.

---

## Fase 4 — Economia, loja, reserva e evolução

**Pontuação:** 25 pontos  
**Objetivo:** implementar o ciclo de recompensa e gestão de unidades, sem permitir inconsistências econômicas.

### Entregáveis

- [ ] Implementar concessão única de 20 moedas no início da partida.
- [ ] Implementar recompensas configuráveis por eliminação confirmada.
- [ ] Garantir ausência de renda passiva e de recompensa por dano/empate.
- [ ] Implementar cinco ofertas da loja mapeadas às cinco unidades de combate.
- [ ] Validar saldo e espaço na reserva antes de qualquer compra.
- [ ] Implementar reserva com oito slots.
- [ ] Implementar implantação em casa vazia da zona inicial do jogador.
- [ ] Impedir que unidade recém-implantada se mova no mesmo turno.
- [ ] Implementar combinação de três unidades do mesmo tipo e nível na reserva.
- [ ] Restringir evolução ao nível máximo 3.
- [ ] Implementar estado `locked` da loja quando não existir compra válida, com motivo legível.
- [ ] Garantir que loja travada não bloqueie movimentos nem a continuidade da partida.

### Testes da fase

- **Unitários:** saldo inicial uma única vez; recompensa apenas por eliminação; custos; saldo insuficiente; reserva cheia; implantação em casa inválida/ocupada; restrição de turno da unidade recém-implantada; combinações válidas/inválidas; nível máximo; transições de loja travada/destravada.
- **Integração:** combate vencido → eliminação → recompensa; compra → reserva; reserva → implantação; três unidades → combinação → unidade nível seguinte.
- **E2E:** comprar uma unidade, implantá-la e verificar que não pode mover no mesmo turno; preencher reserva ou esgotar ofertas compráveis e validar loja travada; verificar que o tabuleiro continua jogável enquanto a loja está travada.
- **Code review:** revisar transações de compra/evolução, consistência de saldo/inventário e validação sempre no domínio, nunca somente na UI.

### Critérios de aceite

- Moedas só entram por concessão inicial única ou eliminação inimiga confirmada.
- Nenhuma compra ou combinação parcialmente aplicada deixa o estado inconsistente.
- A loja trava e destrava conforme as regras e o bloqueio não afeta o tabuleiro.
- Reserva, implantação e evolução obedecem aos limites do MVP.

**Gate:** 25/25 pontos, 90% ou mais de branch coverage nos módulos econômicos, E2E aprovado e code review aprovado.

---

## Fase 5 — IA e orquestração da partida completa

**Pontuação:** 25 pontos  
**Objetivo:** permitir partidas completas contra a IA nas três dificuldades.

### Entregáveis

- [ ] Implementar IA Fácil com priorização de movimentos legais e proteção básica do rei.
- [ ] Implementar IA Normal com avaliação de peças, risco de combate, defesa e economia.
- [ ] Implementar IA Difícil com avaliação de ameaças em mais de um turno e gestão de recursos.
- [ ] Usar o mesmo Game Core, Chess Engine, Combat Engine e regras econômicas para jogador e IA.
- [ ] Impedir acesso da IA a informação que o jogador não teria.
- [ ] Implementar limite de tempo de decisão e fallback para ação válida/encerramento do turno.
- [ ] Orquestrar planejamento, movimento, combate, recompensa, gestão, confirmação e turno da IA.
- [ ] Implementar vitória, derrota, empate, abandono e reinício.
- [ ] Garantir encerramento imediato após xeque-mate, sem executar ações posteriores.

### Testes da fase

- **Unitários:** seleção de ação válida, avaliação de posição, limites de decisão, fallback, comportamento por dificuldade e ausência de geração indevida de moedas.
- **Integração:** turno do jogador → gestão → confirmação → turno da IA → novo turno; combate da IA; compra/implantação da IA se prevista para seu fluxo; transições de vitória/derrota/empate.
- **E2E:** iniciar partidas em Fácil, Normal e Difícil; executar turnos alternados; completar partidas com cenários determinísticos preparados para vitória, derrota e empate; confirmar que a IA nunca realiza lance ilegal.
- **Code review:** revisar simetria das regras entre os lados, ausência de trapaça, limite de tempo e previsibilidade do fluxo.

### Critérios de aceite

- As três dificuldades são distintas por comportamento, não por regras ou atributos injustos.
- A IA sempre produz uma ação válida ou encerra sua etapa de forma segura.
- Uma partida pode alcançar vitória, derrota ou empate sem intervenção manual.
- Xeque-mate encerra o jogo imediatamente.

**Gate:** 25/25 pontos, testes automatizados da IA aprovados, E2E de fluxo completo aprovado e code review aprovado.

---

## Fase 6 — Persistência local, histórico e BI da partida

**Pontuação:** 20 pontos  
**Objetivo:** preservar partidas e gerar um resumo confiável baseado nos eventos registrados.

### Entregáveis

- [ ] Implementar `SaveRepository` com `schemaVersion`.
- [ ] Salvar automaticamente após transições críticas: movimento, combate, economia, gestão, troca de turno e fim de partida.
- [ ] Recuperar a partida em andamento após refresh.
- [ ] Tratar save inválido/corrompido com recuperação controlada e opção de nova partida.
- [ ] Armazenar histórico local de partidas concluídas.
- [ ] Registrar eventos com `matchId`, turno, timestamp, lado e dados relevantes.
- [ ] Calcular métricas BI a partir dos eventos, sem inventar causas não comprovadas.
- [ ] Criar tela de resumo com resultado, turnos, combates, unidades, moedas, compras e evoluções.

### Testes da fase

- **Unitários:** serialização, desserialização, migração de schema, cálculo de métricas, totais de moedas, contagem de combates e unidades derrotadas.
- **Integração:** salvar → recarregar repositório → reconstruir partida; concluir partida → gravar histórico → gerar resumo.
- **E2E:** iniciar partida, avançar estado, atualizar navegador e continuar do mesmo ponto; concluir cenário preparado e conferir resumo; carregar save corrompido e confirmar recuperação sem travamento.
- **Code review:** revisar integridade e versionamento do save, robustez contra dados inválidos e cálculo do BI exclusivamente a partir de eventos reais.

### Critérios de aceite

- A partida em andamento sobrevive a refresh.
- Partidas concluídas aparecem no histórico local.
- Resumo e BI correspondem aos eventos reais e não apresentam inferências sem evidência.

**Gate:** 20/20 pontos, testes de persistência e BI aprovados, E2E de recuperação aprovado e code review aprovado.

---

## Fase 7 — Experiência visual, responsividade e acessibilidade

**Pontuação:** 20 pontos  
**Objetivo:** completar os fluxos de interface e garantir que o jogo seja compreensível e utilizável em diferentes telas.

### Entregáveis

- [ ] Integrar todos os componentes do Design System e da biblioteca `chess-tactics-ui`.
- [ ] Finalizar Menu, seletor de dificuldade, tabuleiro, loja, reserva e painéis de unidade.
- [ ] Finalizar modal/timeline de combate e feedback de evolução.
- [ ] Finalizar indicadores de fase, turno, saldo, estado da loja e histórico recente.
- [ ] Finalizar telas de resultado, resumo/BI e configurações.
- [ ] Implementar temas Dark e Light.
- [ ] Ajustar desktop, tablet e mobile, priorizando o tabuleiro.
- [ ] Implementar foco visível, navegação por teclado e rótulos acessíveis nos controles principais.
- [ ] Garantir que seleção, captura, xeque, bloqueio e resultado não dependam somente de cor.
- [ ] Incluir estados vazios, carregamento, erro, confirmação e notificações.

### Testes da fase

- **Automatizados:** testes de interação para controles críticos, tema, estados de carregamento/erro e acessibilidade básica.
- **Integração:** confirmar que cada componente apresenta o estado do Game Core e emite somente comandos previstos.
- **E2E:** percorrer os fluxos principais em viewport desktop e mobile; alternar Dark/Light; validar foco/teclado nos controles essenciais; conferir que loja travada, modal de combate e resultado são compreensíveis.
- **Code review:** revisar consistência visual, responsividade, acessibilidade e ausência de lógica de domínio escondida em componentes.

### Critérios de aceite

- Todos os fluxos incluídos no MVP possuem interface funcional.
- Tabuleiro permanece utilizável em telas pequenas.
- Temas Dark/Light mantêm legibilidade e contraste.
- Estados críticos possuem feedback claro e acessível.

**Gate:** 20/20 pontos, testes de componentes aprovados, E2E desktop/mobile aprovado e code review aprovado.

---

## Fase 8 — Estabilização, regressão e entrega do MVP

**Pontuação:** 25 pontos  
**Objetivo:** consolidar o produto, corrigir regressões e liberar uma versão candidata à validação de jogo.

### Entregáveis

- [ ] Executar suíte completa de testes unitários, integração, componentes e E2E.
- [ ] Executar cenários completos e determinísticos de vitória, derrota, empate e abandono.
- [ ] Executar partidas exploratórias nas três dificuldades.
- [ ] Validar balanceamento inicial em playtests e registrar observações; não alterar regras aprovadas sem atualizar o MVP.
- [ ] Testar recuperação de saves, histórico e resumo.
- [ ] Testar navegadores modernos definidos como alvo do projeto.
- [ ] Verificar performance, console, erros não tratados e travamentos da IA.
- [ ] Corrigir bugs bloqueadores e críticos; registrar problemas menores conhecidos.
- [ ] Atualizar README, instruções de execução, build, testes e changelog.
- [ ] Gerar build de produção e validar o artefato final.

### Testes da fase

- **Automatizados:** pipeline integral verde; regressão de todos os módulos; cobertura mínima global; nenhum teste crítico desabilitado.
- **E2E:** fluxo ponta a ponta completo do MVP: iniciar, movimentar, combater, receber moedas, comprar, implantar, evoluir, jogar contra IA, terminar partida e consultar o resumo. Repetir com fixtures para vitória, derrota e empate.
- **Code review:** revisão final do diff de release, dependências, configuração, documentação, logs, tratamento de erros e aderência ao `MVP.md`.

### Critérios de aceite

- Nenhum bug bloqueador ou crítico conhecido no fluxo principal.
- Build de produção executa corretamente.
- Uma partida completa pode ser jogada sem intervenção manual no estado.
- Todos os critérios de aceite do MVP estão demonstrados por teste ou evidência de validação.

**Gate:** 25/25 pontos, 100% dos testes críticos aprovados, cobertura mínima atingida, E2E completo aprovado e code review final aprovado.

---

## 5. Tabela de pontos a atingir

Os pontos abaixo são **pontos de entrega**, não horas nem estimativa de duração. Eles são concedidos somente quando o item foi implementado, testado, revisado e aceito. Não conceder pontos por código apenas produzido ou por tarefa marcada como concluída sem evidência.

| Fase | Entrega principal | Pontos | Acumulado | Meta de conclusão |
|---|---|---:|---:|---|
| 0 | Preparação, contratos e qualidade | 10 | 10 | Base técnica aprovada |
| 1 | Game Core e estado da partida | 20 | 30 | Partida criada e estado controlado |
| 2 | Chess Engine e regras tradicionais | 30 | 60 | Movimentos e regras legais validados |
| 3 | Combate automático | 25 | 85 | Capturas não-rei resolvidas corretamente |
| 4 | Economia, loja, reserva e evolução | 25 | 110 | Ciclo econômico funcional |
| 5 | IA e partida completa | 25 | 135 | Partidas completas contra IA |
| 6 | Persistência, histórico e BI | 20 | 155 | Partida recuperável e resumo confiável |
| 7 | UI, responsividade e acessibilidade | 20 | 175 | Experiência completa em desktop/mobile |
| 8 | Estabilização e release | 25 | 200 | MVP validado e pronto para playtest |
| **Total** |  | **200** | **200** | **MVP concluído** |

### 5.1 Pontuação detalhada por fase

| Fase | Itens que pontuam | Pontos |
|---|---|---:|
| 0 | Auditoria e escopo (2); arquitetura e ADRs (4); scripts/CI (3); convenções e documentação (1) | 10 |
| 1 | Modelo de estado (6); controller/dispatcher (5); comandos/eventos (4); integração do menu e estado visual (3); testes (2) | 20 |
| 2 | Movimentos e restrições (10); regras especiais (8); xeque/fim/empates (6); integração visual (2); suíte de testes (4) | 30 |
| 3 | Fórmula/atributos determinísticos (8); aplicação do resultado no tabuleiro (7); CombatReport/modal (4); eventos (2); testes (4) | 25 |
| 4 | Economia e recompensas (6); loja e bloqueio (6); reserva e implantação (6); evolução (4); testes (3) | 25 |
| 5 | IA Fácil/Normal/Difícil (10); orquestração de turnos (6); fim de partida/abandono/reinício (4); testes E2E e regressão (5) | 25 |
| 6 | Save/versionamento/recuperação (8); histórico/event store (4); métricas e resumo (5); testes (3) | 20 |
| 7 | Telas e componentes (7); responsividade/temas (5); acessibilidade (4); estados/feedback (2); testes E2E (2) | 20 |
| 8 | Regressão e cenários completos (8); correções de estabilização (6); playtests/balanceamento inicial (4); documentação/build/release (4); revisão final (3) | 25 |

### 5.2 Como acompanhar o progresso

Manter esta tabela atualizada no pull request ou no quadro de tarefas. O campo de pontos só muda após aprovação do gate da fase.

| Fase | Pontos possíveis | Pontos obtidos | Status | Evidência (PR/CI/teste) |
|---|---:|---:|---|---|
| 0 | 10 | 0 | Não iniciada | — |
| 1 | 20 | 0 | Não iniciada | — |
| 2 | 30 | 0 | Não iniciada | — |
| 3 | 25 | 0 | Não iniciada | — |
| 4 | 25 | 0 | Não iniciada | — |
| 5 | 25 | 0 | Não iniciada | — |
| 6 | 20 | 0 | Não iniciada | — |
| 7 | 20 | 0 | Não iniciada | — |
| 8 | 25 | 0 | Não iniciada | — |
| **Total** | **200** | **0** | **0%** | — |

## 6. Gate obrigatório ao final de TODA fase

Nenhuma fase é considerada concluída sem cumprir todos os itens abaixo.

### 6.1 Testes automatizados

- [ ] Testes unitários dos novos comportamentos e casos-limite.
- [ ] Testes de integração entre os módulos alterados.
- [ ] Testes de regressão dos módulos anteriores afetados.
- [ ] Lint sem erros.
- [ ] Typecheck sem erros.
- [ ] Build sem erros.
- [ ] Cobertura mínima aplicável atingida.

### 6.2 Testes E2E

- [ ] Cenário feliz principal da fase executado no navegador.
- [ ] Pelo menos um cenário de erro ou limite relevante executado.
- [ ] Fluxos anteriores críticos continuam funcionando.
- [ ] Sem erros fatais no console ou falhas de navegação.
- [ ] Evidência do resultado anexada ao PR (relatório, screenshot ou vídeo quando útil).

### 6.3 Code review

- [ ] PR descreve o objetivo e os arquivos/módulos alterados.
- [ ] Implementação respeita a arquitetura e os contratos do MVP.
- [ ] Regras de domínio não estão duplicadas na interface.
- [ ] Tratamento de erro e estados inválidos estão cobertos.
- [ ] Testes são legíveis, determinísticos e verificam comportamento, não detalhes internos frágeis.
- [ ] Não há dependências, abstrações ou escopo adicionados sem justificativa.
- [ ] Não há bugs bloqueadores, críticos ou de alta severidade em aberto introduzidos pela fase.
- [ ] Revisão aprovada por alguém diferente do autor. Revisão por IA pode complementar, mas não substitui a aprovação responsável.

### 6.4 Decisão do gate

| Resultado | Ação |
|---|---|
| Aprovado | Integrar a fase, registrar os pontos e iniciar a próxima. |
| Aprovado com ressalvas menores | Integrar somente se as ressalvas estiverem registradas, priorizadas e não afetarem critérios de aceite. |
| Reprovado | Não integrar como fase concluída; corrigir, executar novamente testes e solicitar novo review. |

## 7. Definition of Done por tarefa

Uma tarefa individual só pode ser marcada como concluída quando:

- [ ] O comportamento está implementado no módulo correto.
- [ ] O contrato de entrada/saída está tipado e documentado quando necessário.
- [ ] Caminho feliz, erro e limites relevantes têm cobertura automatizada.
- [ ] A UI apresenta o estado recebido sem reproduzir regra de negócio.
- [ ] Eventos relevantes são registrados quando alimentam histórico ou BI.
- [ ] Não existe regressão conhecida nos testes afetados.
- [ ] O code review da alteração foi aprovado.

## 8. Estratégia de branches e entregas

- Trabalhar em uma branch por tarefa ou conjunto pequeno de tarefas relacionadas.
- Abrir PRs pequenos, revisáveis e com escopo de uma fase.
- Não acumular todas as funcionalidades para uma única revisão no final.
- Manter `main` sempre compilável e com a pipeline verde.
- Usar fixtures de domínio para cenários complexos, sem depender de cliques longos ou aleatoriedade nos testes.
- Toda mudança de regra deve atualizar primeiro ou junto o `MVP.md`, os ADRs e os testes afetados.
- Não adicionar funcionalidades fora do escopo do MVP durante as fases. Ideias futuras devem ir para backlog separado.

## 9. Definition of Done do projeto

O Chess Tactics pode ser considerado MVP concluído quando:

- [ ] As nove fases somam 200/200 pontos aprovados.
- [ ] Todos os gates de fase foram aprovados e possuem evidências.
- [ ] Os critérios de aceite do `MVP.md` estão satisfeitos.
- [ ] A suíte automatizada e a suíte E2E estão verdes.
- [ ] A cobertura mínima definida neste plano foi atingida.
- [ ] A build de produção foi validada.
- [ ] Uma partida pode ser iniciada, jogada até vitória/derrota/empate e resumida sem intervenção manual.
- [ ] Não existem bugs bloqueadores ou críticos conhecidos.
- [ ] `MVP.md`, `PLAN.md` e README refletem o comportamento entregue.

---

## Resultado esperado

Ao concluir as fases e atingir **200/200 pontos**, o Chess Tactics terá uma base técnica separada da interface, regras de xadrez verificadas, combate automático integrado, economia e loja consistentes, IA em três dificuldades, persistência local, resumo da partida e uma experiência responsiva. Cada avanço terá sido validado por testes automatizados, testes E2E e code review, reduzindo o risco de chegar ao fim com um jogo visualmente pronto, mas sem um ciclo de partida confiável.
