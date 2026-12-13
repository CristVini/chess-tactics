# THREEJS_HYBRID_VOXEL_INTEGRATION.md — Chess Tactics

**Versão:** 1.0  
**Status:** Proposta de arquitetura visual (não implementada no runtime)  
**Projeto:** Chess Tactics  
**Skill incorporada:** `hybrid-voxel-sprite` (MIT, Yunsik Kim / yskim3271)  
**Commit da skill:** `7fb72f2`  
**Local da skill:** `E:\hermes\profiles\magachess\skills\hybrid-voxel-sprite\`  
**Three.js alvo:** r187 (`three@0.187.0`)  
**WebGL2:** GLSL ES 3.00, MRT, `DEPTH_COMPONENT24`, `DATA_3D_TEXTURE`

---

## 1. Contexto e direção proposta

A missão 003 adiciona ao ambiente Hermes a skill `hybrid-voxel-sprite`, que provê um pipeline de renderização de sprites voxel 3D articulados (Track A) e megastructures (Track B), com adaptador verificado para **Three.js r187 + WebGL2**.

Para o Chess Tactics, a direção proposta é:

| Elemento | Abordagem |
|---|---|
| **Peças e unidades** | Modelos 3D voxel/pixel art (Track A), animações idle, movimentação, ataque, vitória e derrota via rig de partes rígidas e deformações analíticas |
| **Combate** | Animações de ataque/impacto, feedback de dano, partículas/emissivos, apresentação no modal de combate |
| **Tabuleiro e ambiente** | Avaliar geometria 3D com iluminação, sombras e materiais; manter proporção 1:1 do tabuleiro 8×8 |
| **Interface** | Manter a UI library atual (`src/ui/`) para painéis, loja, reserva e controles; Three.js como camada independente de renderização 3D |

**Regra de integração:** Nenhuma regra do jogo (movimento, dano, vitória) será implementada no renderer 3D. O renderer apenas apresenta estado recebido do GameManager e emite intenções de interação (clique em casa/peça) de volta ao Game Core.

---

## 2. Licença e atribuição

- **Licença:** MIT (Copyright 2026 Yunsik Kim / yskim3271)
- **Atribuição:** Manter o cabeçalho MIT e a referência ao repositório original `https://github.com/yskim3271/hybrid-voxel-sprite` em qualquer derivada.
- **Origem:** Repositório clonado em `/tmp/hybrid-voxel-sprite`, commit `7fb72f2`, pasta da skill copiada para `skills/hybrid-voxel-sprite/`.

---

## 3. Conteúdo da skill instalada

A skill foi copiada para `skills/hybrid-voxel-sprite/` com a seguinte estrutura:

```
skills/hybrid-voxel-sprite/
├── SKILL.md                              # Documento principal da skill
├── assets/
│   └── minimal_reference/                # Bundle de referência (3 partes: torso, arm_blade, cape)
│       ├── bake_stats.json
│       ├── parts/
│       │   ├── arm_blade.albedo.png
│       │   ├── arm_blade.normal_ao.png
│       │   ├── cape.albedo.png
│       │   ├── cape.normal_ao.png
│       │   ├── torso.albedo.png
│       │   └── torso.normal_ao.png
│       ├── rig.json
│       └── sample_cube.vox
├── references/
│   ├── 01_contract_and_math.md           # Coordenadas, pivots, rig.json, IK, springs, deform formulas
│   ├── 02_shader_pipeline_spec.md        # Pipeline de shaders (2-pass MRT G-buffer)
│   ├── 03_pitfalls_and_qa_gates.md       # Pitfalls + QA Gates G1–G4
│   ├── 04_megastructure_voxel_pipeline.md# Track B (megastructures)
│   └── targets/
│       ├── webgl2_threejs.md             # Adaptador WebGL2 / Three.js r187 (verificado)
│       ├── blender_exporter.md           # Blender 5.3.0
│       ├── godot4.md                     # Godot 4.7.2
│       └── unity_urp.md                  # Unity 6 URP
├── scripts/
│   ├── svox_cli.py                       # SVOX asset CLI (Python stdlib)
│   ├── mesh_source.mjs                   # Provedores de modelo 3D (Track B)
│   ├── mesh_to_voxel.mjs                 # Mesh-to-voxel engine (Track B)
│   ├── mega_voxel_kit.mjs                # Megastructure kit (Track B)
│   ├── mega_diff_utils.mjs               # Diff utils (Track B)
│   ├── test_mesh_harness.mjs             # Testes Track A (32/32)
│   └── test_mega_kit.mjs                 # Testes Track B (78/78)
```

---

## 4. Track recomendado para o Chess Tactics

**Track A — Articulated voxel sprites** é o adequado para peças de xadrez e unidades:

- 10–15 partes por unidade, cada parte com 40–96 voxels
- Partes rígidas com pivots, rig via `rig.json`, deformações analíticas (squash/twist/shear/wave)
- Animações via clips de pose + `SpringVec3` para movimento secundário
- Sem UV unwrapping, retopologia ou skin weights

**Track B** é para megastructures (~500–1500 u), não se aplica a peças individuais do xadrez.

---

## 5. QA Gates G1–G4 (obrigatórios para qualquer assunto Track A)

Todos os quatro gates devem passar para cada novo modelo de peça:

| Gate | O que verifica | Critério de aprovação |
|---|---|---|
| **G1** | Low-pitch 14° zero-gap (fendas entre slices) | 0 cracks em 12 yaws × 4 phases × 2 pitches |
| **G2** | Sub-texel pixel-snap: 0 px crawl | 0 pixels alterados com snap ativado; > 0 com snap desativado |
| **G3** | `undeform(deform(p))` < 1e-5 | Erro máximo < 1e-5 voxel em 200+ amostras |
| **G4** | Ground / loop / occlusion integrity | Chão dentro de |z| ≤ 0.5, pose(0) == pose(duration), 0 px diferença com draw order invertido |

Um gate não executado conta como falhado.

---

## 6. API probes P1–P6 (Three.js r187)

O adaptador Three.js verificado define 6 probes de API que devem ser respeitados na integração:

| Probe | Descrição |
|---|---|
| **P1** | MRT FBO + `DEPTH_COMPONENT24` como depth texture (não renderbuffer) |
| **P2** | `renderer.autoClear = false`; clear pass com `RawShaderMaterial` escrevendo C0 e C1 separadamente |
| **P3** | G-buffer shaders devem declarar `location 0` **e** `location 1` (MRT com 2 attachments) |
| **P4** | `RawShaderMaterial` com `glslVersion: THREE.GLSL3` — não incluir `#version 300 es` no source |
| **P5** | `transparent: false` em todos os meshes (mesmo com CustomBlending) para evitar reordenação por Three.js |
| **P6** | `THREE.Data3DTexture` para volumes 3D; `texelFetch` ignora filtro; cópia LINEAR + cópia NEAREST por texture |

---

## 7. Estrutura de pastas recomendada (não implementar nesta missão)

```
src/
├── presentation/
│   ├── 3d/                              # Camada de renderização 3D (Three.js)
│   │   ├── ThreeScene.js                # Cena Three.js, câmera, luzes
│   │   ├── ThreeRenderer.js             # Loop de render, MRT G-buffer, pós-processamento
│   │   ├── BoardScene.js                # Tabuleiro 3D, casas, iluminação, sombras
│   │   ├── PieceFactory.js              # Criação de peças voxel a partir de bundles SVOX
│   │   ├── AssetLoader.js               # Carregamento de .vox / PNG / SVOX via svox_cli.py
│   │   ├── AnimationController.js       # Clips de pose, idle, movimento, ataque, vitória
│   │   └── CameraController.js          # Câmera orbital, pixel snap, pixelScale
│   └── ui/                              # UI library existente (src/ui/) — inalterada
├── core/                                # Game Core (GameState, EventBus, GameManager) — inalterado
└── ...
```

**Responsabilidades:**
- `ThreeScene`: cena, câmera, luzes, ambiente
- `ThreeRenderer`: loop principal, G-buffer MRT (pass 1), pós-processamento + outline (pass 2), WebGL2 context
- `BoardScene`: geometria do tabuleiro 3D, casas, iluminação, sombras analíticas de caixas
- `PieceFactory`: instância peças a partir de definições SVOX (`rig.json`, volumes 3D)
- `AssetLoader`: carrega assets via `svox_cli.py`, converte PNG strips para volumes 3D (`Data3DTexture`)
- `AnimationController`: avalia clips de pose, aplica deformações, spring secondary motion
- `CameraController`: câmera orbital, pixel snap com `snapTieBias`, projeção ortográfica para G-buffer

---

## 8. Contrato entre renderer 3D e Game Core

```
UI (painéis, loja, reserva)      ←→   GameManager (Game Core)
     ↑                                      ↑
     └─── Three.js renderer (apenas visual) ───┘
              (não conhece regras do jogo)
```

- O renderer 3D **não** modifica `GameState`
- O renderer recebe `board`, `selectedSquare`, `lastMove`, unidades e poses do GameManager
- Clique em casa/peça no canvas 3D emite `onSquareSelect(square, piece)` para o GameManager
- Animações de combate são acionadas por eventos do `EventBus` (`CombatStarted`, `CombatResolved`)

---

## 9. Performance e compatibilidade

| Item | Avaliação |
|---|---|
| **WebGL2** | Obrigatório para GLSL ES 3.00 e `TEXTURE_3D` / `DEPTH_COMPONENT24` |
| **Three.js** | r187 (`three@0.187.0`), verificado em D3D11 (GTX 1080) e SwiftShader |
| **Desktop** | 60 fps esperado; referência mede 0.6–0.8 ms (pass 1) em 640×360 ×3 |
| **Mobile** | Cuidado com `pixelScale`; aumentar para reduzir virtual pixels; evitar close-ups de tela cheia |
| **Memória** | Descarregar texturas 3D e render targets ao trocar de cena/partida |
| **Instancing** | Uma `Mesh` por parte (BackSide box proxy); materiais compartilhados por programa |
| **Draw calls** | Referência: 8 chamadas no pass 1 (clear, grid, 3 sombras, 3 partes) + 1 no post |
| **Fallback sem WebGL2** | Não implementar fallback obrigatório; avisar o usuário que WebGL2 é necessário para visualização 3D |

---

## 10. Impactos previstos no M1 (Marco 1 — Fundação jogável)

- **Zero impacto funcional:** O M1 entrega tabuleiro 8×8 e movimentos legais em 2D via `GameBoard` da UI library existente. O renderer 3D é opcional e não bloqueia o M1.
- **Zero modificação no Game Core:** `ChessEngine`, `GameManager`, `GameState` permanecem inalterados.
- **Paralelismo:** A documentação e estrutura do renderer 3D podem ser preparadas enquanto o M1 avança em 2D.
- **Integração futura:** Após o M1, o renderer 3D pode ser ligado ao `GameManager` substituindo ou complementando o `GameBoard` 2D, sem alterar regras de jogo.

---

## 11. Comandos SVOX CLI (referência)

A skill provê `scripts/svox_cli.py` (Python stdlib, funciona com `python` ou `uv run`):

```bash
# Inicializar bundle de referência mínimo
python scripts/svox_cli.py init-demo --out assets/minimal_reference

# Importar .vox (MagicaVoxel) e dividir em partes por nó de cena
python scripts/svox_cli.py from-vox --input hero.vox --out build/hero [--part-name body] [--rotate-z180] [--bake]

# Importar slice strip horizontal
python scripts/svox_cli.py from-strip --input sword.png --size-x 7 --size-y 4 --size-z 20 --out build/hero --part-name sword --pivot 3.5,2,3.5 [--bake]

# Gerar normais + AO + dilatação de casca de 1 voxel
python scripts/svox_cli.py bake-normal-ao --bundle build/hero

# Validar schema, dims, normais, partes finas, contato com chão, loop seams, undeform(deform(p)) < 1e-5
python scripts/svox_cli.py validate --bundle build/hero --output build/hero_report.json

# Empacotar para o engine (strip_x PNG | grid_2d flipbook | raw_3d RGBA8 .bin + manifest.json)
python scripts/svox_cli.py pack-atlas --bundle build/hero --format raw_3d --out build/hero_packed
```

---

## 12. Limitações desta missão

- Não foi instalada dependência Three.js no projeto principal (`package.json` do Chess Tactics continua sem `three`)
- Não foi implementado nenhum módulo de renderização 3D no `src/`
- Não foi modificado `ChessEngine`, `GameManager`, `GameState` ou `GameBoard`
- Não foi substituída a UI atual
- Não foram criados modelos definitivos de peças
- A skill está instalada em `skills/hybrid-voxel-sprite/` (fora do projeto Chess Tactics, dentro do perfil Hermes)

---

## 13. Próximo passo recomendado

Aguardar aprovação do orquestrador antes de:
1. Adicionar `three@0.187.0` ao `package.json` do Chess Tactics
2. Implementar os módulos de `src/presentation/3d/`
3. Criar modelos voxel definitivos para as 6 peças de xadrez
4. Integrar o renderer 3D ao `GameManager` após conclusão do M1
