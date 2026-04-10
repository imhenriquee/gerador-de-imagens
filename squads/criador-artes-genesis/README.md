# Squad: Criador de Artes — Gênesis Church

Squad completo para criação de artes profissionais para eventos e cultos da Gênesis Church.

## Como usar

```
/opensquad run criador-artes-genesis
```

## Pipeline

| Etapa | Agente | Tipo |
|-------|--------|------|
| 1. Briefing do Evento | Briefing Collector | Checkpoint (input do usuário) |
| 2. Direção Visual | Art Director | Automático |
| 3. Aprovar Direção | Art Director | Checkpoint (aprovação) |
| 4. Pesquisa de Referências | Art Director | Automático |
| 5. Criação no Canva | Canva Designer | Automático |
| 6. Revisão de Qualidade | Quality Reviewer | Automático |
| 7. Entrega Final | Quality Reviewer | Checkpoint (aprovação) |

## Formatos Gerados

- **Post Instagram** — 1080x1080 px (Feed)
- **Story / Status** — 1080x1920 px (Stories, WhatsApp)
- **Banner Projeção** — 1920x1080 px (Telão no culto)
- **Flyer A4** — 210x297mm 300 DPI (Impressão)

## Padrão de Qualidade

Equivalente a: Hillsong Church, Elevation Church, Bethel Church, Life.Church

## Arquivos

```
squads/criador-artes-genesis/
├── squad.yaml          # Pipeline e configurações
├── squad-party.csv     # Lista de agentes
├── README.md           # Este arquivo
├── _memory/
│   └── memories.md     # Histórico e aprendizados
├── _investigations/    # Referências visuais pesquisadas
└── output/             # Artes finais organizadas por evento
    └── [EVENTO]_[DATA]/
        ├── Genesis_[Evento]_[Data]_post.png
        ├── Genesis_[Evento]_[Data]_story.png
        ├── Genesis_[Evento]_[Data]_banner.png
        └── Genesis_[Evento]_[Data]_flyer.pdf
```
