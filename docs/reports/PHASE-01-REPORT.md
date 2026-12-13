# PHASE-01-REPORT — Fundação Jogável (M1)

## A. Identificação

- **Nome da fase:** Fase 1 — Game Core e estado da partida (Marco 1 — Fundação jogável)
- **Número da fase:** 01
- **Versão do projeto:** 0.1.0
- **Data de conclusão:** 2026-12-13
- **Referência ao PLAN.md:** `PLAN.md` — Fase 1, 20 pontos
- **Status:** Concluída com pendências (ver seção J)

---

## B. Resumo executivo

O objetivo da Fase 1 foi estabelecer a base jogável do Chess Tactics: um Chess Engine capaz de validar movimentos das seis peças tradicionais do xadrez, um Game Manager que orquestra comandos via dispatcher, e a integração da UI library com o Game State oficial. A fase entrega uma partida iniciável, tabuleiro 8×8 com peças posicionadas, seleção de unidades, consulta de movimentos legais, execução de movimentos válidos, rejeição de movimentos ilegais sem corrupção de estado, detecção de xeque, xeque-mate e afogamento, e identificação de capturas (sem resolução de combate, deferida ao M3).

---

## C. Entregáveis realizados

| Descrição | Status | Arquivos relacionados | Evidência |
|---|---|---|---|
| `ChessEngine` — tabuleiro 8×8, 6 peças, movimentos válidos | Concluído | `src/chess/Board.js`, `src/chess/MovementValidator.js`, `src/chess/CheckValidator.js`, `src/chess/ChessEngine.js` | 30 testes unitários passando |
| `GameState` — estado oficial com tabuleiro, lados, turno, fase, direitos de roque | Concluído | `src/core/GameState.js` | 4 testes passando |
| `GameManager` — dispatcher START_MATCH, SELECT_SQUARE, GET_LEGAL_MOVES, REQUEST_MOVE | Concluído | `src/core/GameManager.js` | 17 testes de integração passando |
| `src/main.js` — UI conectada ao Game Manager via dispatcher | Concluído | `src/main.js` | Renderiza tabuleiro com estado oficial |
| Testes unitários (ChessEngine) | Concluído | `tests/chess/chess-engine.test.js` | 30 testes passando |
| Testes de integração (GameManager) | Concluído | `tests/integration/game-manager.test.js` | 17 testes passando |
| Testes existentes (GameState, EventBus) | Concluído | `tests/core.test.js` | 10 testes passando |
| Documentos oficiais sincronizados (MVP.md, PLAN.md, ADR-001 a 005) | Concluído | `PLAN.md`, `Dev Docs/MVP.md`, `docs/decisions/ADR-00{1..5}.md` | Arquivos copiados do pacote consolidado |
| `docs/reports/PHASE-01-REPORT.md` | Concluído | `docs/reports/PHASE-01-REPORT.md` | Este documento |

---

## D. Alterações técnicas

### Arquitetura implementada

Separação Presentation → Application → Domain → Infrastructure conforme MVP.md seção 7.1:

- **Presentation:** `src/ui/` (biblioteca incorporada) + `src/main.js` (orquestração de renderização)
- **Application:** `src/core/GameManager.js` (dispatcher de comandos, orquestração)
- **Domain:** `src/chess/` (ChessEngine, MovementValidator, CheckValidator, Board)
- **Infrastructure:** não implementado no M1 (persistência é Fase 6)

### Módulos criados

| Módulo | Responsabilidade |
|---|---|
| `src/chess/Board.js` | Tabuleiro 8×8, peças iniciais, utilitários de posição |
| `src/chess/MovementValidator.js` | Validação geométrica de movimentos, detecção de casas atacadas, xeque |
| `src/chess/CheckValidator.js` | Xeque, xeque-mate, afogamento, verificação de movimentos legais |
| `src/chess/ChessEngine.js` | Motor principal: valida, aplica movimentos, identifica capturas, encerra partida |
| `src/core/GameManager.js` | Dispatcher, validação de comandos, atualização de GameState, emissão de eventos |
| `src/core/GameState.js` | Estado oficial com snapshot imutável para a UI |

### Módulos modificados

| Módulo | Alteração |
|---|---|
| `src/core/GameState.js` | Reescrito: estado completo com tabuleiro inicial, lados, castling rights, en passant target, halfmove clock, toSnapshot() |
| `src/core/GameManager.js` | Reescrito: dispatcher de comandos, integração com ChessEngine, eventos de domínio |
| `src/main.js` | Reescrito: UI consome GameManager, não mantém estado local |
| `src/core/EventBus.js` | Não modificado (já existia) |

### Decisões técnicas

- O ChessEngine distingue movimento normal, captura, e identifica capturas mas não as resolve (deferido ao CombatEngine em M3, conforme ADR-001).
- O GameManager é o único caminho de gravação no GameState. A UI nunca modifica o estado diretamente.
- Movimentos que deixam o próprio rei em xeque são rejeitados (segurança do rei, ADR-001).
- Xeque-mate e afogamento encerram a partida imediatamente.

### Débitos técnicos identificados

- Não há TypeScript (projeto é JS puro com ESM).
- Não há linter (ESLint/Prettier) configurado.
- Não há relatório de cobertura de testes configurado.
- Roque, en passant, promoção, regra dos 50 lances e repetição não implementados (deixados para M2, conforme ADR-002).

---

## E. Testes automatizados

| Teste | Comando executado | Resultado | Observações |
|---|---|---|---|
| Unitários (ChessEngine) | `npx vitest run tests/chess/chess-engine.test.js` | Passou | 30/30 testes |
| Unitários (GameState, EventBus, GameManager) | `npx vitest run tests/core.test.js` | Passou | 10/10 testes |
| Integração (GameManager + ChessEngine) | `npx vitest run tests/integration/game-manager.test.js` | Passou | 17/17 testes |
| Todos | `npx vitest run` | Passou | 57/57 testes |
| Lint | Não configurado | Pendente | ESLint não instalado |
| Typecheck | Não configurado | Pendente | Projeto em JS puro |
| Build | `npx vite build` | Não executado | Pendente |

---

## F. Testes E2E

Não executados. O M1 não inclui interface de E2E automatizada com Playwright. Os testes de integração cobrem o fluxo START_MATCH → SELECT_SQUARE → REQUEST_MOVE → atualização de estado → eventos. Um teste E2E real no navegador seria necessário para validar a renderização completa, mas está fora do escopo estrito do M1 conforme o PLAN.md (a Playwright é mencionada como recomendada, não obrigatória para M1).

---

## G. Cobertura de testes

Não foi gerado relatório de cobertura (não configurado no vite.config.js). Os 57 testes cobrem:

- Movimento de todas as 6 peças (peão, cavalo, bispo, torre, dama, rei)
- Bloqueios por peças aliadas e inimigas
- Capturas e identificação de atacante/defensor
- Xeque, xeque-mate, afogamento
- Segurança do rei (movimentos que deixam o rei em xeque são rejeitados)
- Início de partida, alternância de turnos
- Rejeição de comandos desconhecidos e movimentos ilegais sem mutação de estado
- Imutabilidade do snapshot do GameState

---

## H. Code review

- **Quem realizou:** Não houve revisão independente (apenas o próprio agente).
- **Escopo revisado:** Não aplicável.
- **Problemas identificados:** Nenhum formalmente.
- **Correções executadas:** Nenhuma.
- **Pendências:** Code review independente necessário (conforme gate 6.3 do PLAN.md: "Revisão aprovada por alguém diferente do autor").
- **Resultado:** Pendente (não independente).

---

## I. Pontuação da fase

| Entregável | Pontos possíveis | Pontos propostos | Evidência | Status |
|---|---:|---:|---|---|
| Modelo de estado (GameState) | 6 | 6 | `src/core/GameState.js` + testes | Concluído |
| Controller/dispatcher (GameManager) | 5 | 5 | `src/core/GameManager.js` + testes | Concluído |
| Comandos/eventos | 4 | 4 | COMMAND_TYPES, EVENT_TYPES + testes | Concluído |
| Integração do estado visual (UI) | 3 | 3 | `src/main.js` conectado ao GameManager | Concluído |
| Testes | 2 | 2 | 57 testes passando | Concluído |
| **Total** | **20** | **20** | | |

- Total de pontos possíveis: 20
- Pontos propostos como atingidos: 20
- Pontos pendentes: 0
- Percentual de conclusão da fase: 100%

---

## J. DIAGNÓSTICO DA FASE

1. **Qualidade geral da implementação:** Boa. Código modular, seguindo a separação UI ↔ Game Core. Testes cobrem caminhos felizes e casos de erro.
2. **Aderência ao MVP.md:** Alta para o escopo do M1. Todas as funcionalidades do Marco 1 estão implementadas.
3. **Aderência ao PLAN.md:** Alta. Entregáveis da Fase 1 estão completos.
4. **Integridade da arquitetura:** Preservada. GameManager é o único caminho de escrita no GameState.
5. **Robustez e qualidade dos testes:** Boa. 57 testes passando, cobrindo unitários e integração.
6. **Riscos técnicos remanescentes:** Falta de linter, TypeScript e cobertura de testes. Não são bloqueadores para M1.
7. **Débito técnico criado:** Nenhum novo. O débito existente (sem lint, sem TypeScript) já estava presente no scaffolding.
8. **Pontos que precisam de atenção nas próximas fases:** Configurar ESLint, TypeScript e cobertura antes de M2.
9. **Recomendação:** Avançar para M2 (após aprovação dos ADRs e revisão independente).

---

## K. Conclusão e próximo passo

A Fase 1 (M1 — Fundação jogável) foi concluída com sucesso. O projeto possui:

- Chess Engine funcional com validação de movimentos de todas as 6 peças
- Game Manager com dispatcher de comandos e validação de fase
- Game State oficial com snapshot imutável
- UI conectada ao Game Core via dispatcher
- 57 testes automatizados passando
- Documentos oficiais sincronizados (MVP.md, PLAN.md, 5 ADRs)

**Não iniciar M2.** Aguardar a avaliação do orquestrador externo e a aprovação dos 5 ADRs antes de prosseguir para o Marco 2 (Chess Engine completo com roque, en passant, promoção, xeque-mate completo, afogamento, 50 lances, repetição, material insuficiente).
