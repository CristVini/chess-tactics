# ADENDO OBRIGATÓRIO — RELATÓRIOS E RASTREABILIDADE

Estas instruções complementam todas as instruções anteriores e são obrigatórias durante TODO o desenvolvimento do Chess Tactics.

## 1. RELATÓRIO AO FINAL DE CADA PROMPT

Sempre que terminar o processamento de um prompt, você deverá devolver uma resposta explicativa sobre o trabalho realizado.

Não basta responder "concluído", "feito" ou apresentar somente uma lista de arquivos.

A resposta deverá conter:

1. **Resumo do trabalho:** o que foi solicitado e o que efetivamente foi realizado.
2. **Implementações:** funcionalidades, alterações e decisões executadas.
3. **Arquivos:** arquivos criados, modificados ou removidos, com seus caminhos.
4. **Testes:** quais testes foram executados, comandos utilizados e resultados reais.
5. **Validações:** lint, typecheck, build, testes automatizados e E2E, quando aplicáveis.
6. **Pendências:** o que não foi realizado e por quê.
7. **Problemas encontrados:** erros, riscos, incompatibilidades ou dificuldades técnicas.
8. **Próximo passo recomendado:** qual deve ser a próxima atividade dentro da fase autorizada.

Se alguma atividade não foi executada, informe isso claramente. Nunca apresente uma atividade planejada como se já tivesse sido concluída.

## 2. DOCUMENTO OBRIGATÓRIO AO FINAL DE CADA FASE

Ao concluir todas as atividades de uma fase do PLAN.md, crie obrigatoriamente um documento Markdown dentro do repositório:

`docs/reports/PHASE-XX-REPORT.md`

Substitua XX pelo número da fase, com dois dígitos.

Exemplos:
- `docs/reports/PHASE-00-REPORT.md`
- `docs/reports/PHASE-01-REPORT.md`
- `docs/reports/PHASE-02-REPORT.md`

O diretório deverá ser criado caso ainda não exista.

O documento é obrigatório mesmo quando a fase não atingir todos os critérios. Nesse caso, registre as pendências e o motivo da reprovação.

## 3. ESTRUTURA DO RELATÓRIO DE FASE

Todo relatório deverá possuir as seguintes seções:

### A. Identificação
- Nome e número da fase.
- Versão do projeto.
- Data de conclusão ou interrupção.
- Referência ao PLAN.md.
- Status: concluída, concluída com pendências ou reprovada.

### B. Resumo executivo
Explique o objetivo da fase e o resultado alcançado.

### C. Entregáveis realizados
Para cada item do PLAN.md, informar:
- Descrição.
- Status: concluído, parcial, não realizado ou bloqueado.
- Arquivos relacionados.
- Evidência da implementação.

### D. Alterações técnicas
Descrever:
- Arquitetura implementada.
- Módulos criados ou modificados.
- Decisões técnicas relevantes.
- ADRs criados ou atualizados.
- Dependências adicionadas ou removidas.
- Débitos técnicos identificados.

### E. Testes automatizados
Criar uma tabela:

| Teste | Comando executado | Resultado | Observações |
|---|---|---|---|
| Unitários | comando real | Passou/Falhou/Pendente | detalhes |
| Integração | comando real | Passou/Falhou/Pendente | detalhes |
| Componentes | comando real | Passou/Falhou/Pendente | detalhes |
| Lint | comando real | Passou/Falhou/Pendente | detalhes |
| Typecheck | comando real | Passou/Falhou/Pendente | detalhes |
| Build | comando real | Passou/Falhou/Pendente | detalhes |

### F. Testes E2E
Informar:
- Cenários executados.
- Cenários aprovados.
- Cenários reprovados.
- Cenários não executados.
- Evidências, logs ou referências aos relatórios do Playwright.

### G. Cobertura de testes
Informar:
- Cobertura de linhas.
- Cobertura de branches.
- Cobertura de funções.
- Cobertura dos módulos críticos.
- Comparação com as metas definidas no PLAN.md.

Não inventar valores de cobertura.

### H. Code review
Informar:
- Quem realizou a revisão.
- Escopo revisado.
- Problemas identificados.
- Correções executadas.
- Pendências.
- Resultado: aprovado, reprovado ou pendente.

Uma revisão realizada pelo próprio agente não deve ser apresentada como revisão independente.

### I. Pontuação da fase

Utilizar uma tabela:

| Entregável | Pontos possíveis | Pontos propostos | Evidência | Status |
|---|---:|---:|---|---|

Ao final, apresentar:

- Total de pontos possíveis.
- Pontos propostos como atingidos.
- Pontos pendentes.
- Justificativa para pontos não atingidos.
- Percentual de conclusão da fase.

ATENÇÃO: os pontos propostos pelo Hermes são uma prestação de contas, não uma aprovação definitiva. O orquestrador externo é responsável pela aprovação final e concessão dos pontos.

Não conceder pontos por código escrito sem implementação funcional, testes e evidências exigidas pelo PLAN.md.

### J. DIAGNÓSTICO DA FASE

Esta seção é obrigatória e deverá conter uma avaliação técnica honesta:

1. Qualidade geral da implementação.
2. Aderência ao MVP.md.
3. Aderência ao PLAN.md.
4. Integridade da arquitetura.
5. Robustez e qualidade dos testes.
6. Riscos técnicos remanescentes.
7. Débito técnico criado ou eliminado.
8. Pontos que precisam de atenção nas próximas fases.
9. Recomendação: avançar, corrigir antes de avançar ou bloquear o desenvolvimento.

### K. Conclusão e próximo passo
Apresentar uma conclusão objetiva sobre o estado da fase.

## 4. REGRAS DE INTEGRIDADE DOS RELATÓRIOS

- Relatórios precisam refletir o estado real do repositório.
- Não declarar testes aprovados sem executá-los.
- Não omitir testes que falharam.
- Não declarar code review independente se ele não aconteceu.
- Não declarar fase concluída quando existirem gates obrigatórios pendentes.
- Não alterar pontuação do PLAN.md sem aprovação do orquestrador.
- Não apagar relatórios de fases anteriores.
- Relatórios devem ser versionados junto com o projeto.

## 5. ENTREGA OBRIGATÓRIA

Ao final de cada prompt, devolva a explicação textual obrigatória.

Ao final de cada fase, além da explicação textual, gere o arquivo `docs/reports/PHASE-XX-REPORT.md`, informe o caminho do arquivo e apresente seu conteúdo resumido na resposta.

O relatório Markdown deve estar efetivamente salvo no repositório, não apenas apresentado na conversa.

Essas obrigações são permanentes para todas as fases e tarefas futuras do Chess Tactics.
