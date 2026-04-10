# Pipeline Runner — Instruções de Execução

Este documento define como o Pipeline Runner executa um squad.

## Fluxo Geral

1. Ler `squad.yaml` para entender o pipeline
2. Ler `squad-party.csv` para carregar os agentes
3. Para cada agente no CSV, ler o `.agent.md` correspondente em `_opensquad/agents/`
4. Carregar contexto da empresa de `_opensquad/_memory/company.md`
5. Carregar memória do squad de `squads/{name}/_memory/memories.md`
6. Executar o pipeline passo a passo

## Tipos de Etapa

### `checkpoint`
- **SEMPRE** usar `AskUserQuestion` para coletar input
- Nunca pular um checkpoint
- Aguardar resposta do usuário antes de prosseguir

### `agent`
- Ativar a persona do agente especificado (ler seu `.agent.md`)
- Executar a tarefa descrita usando as ferramentas disponíveis
- Reportar resultado antes de avançar

## Integração com o Projeto Next.js

**URL base local:** `http://localhost:3000`

### Gerar e salvar imagem (endpoint principal)
```
POST http://localhost:3000/api/generate
{
  "prompt": "[prompt detalhado em inglês para geração]",
  "formato": "post|story|banner|flyer",
  "evento": "[Nome do Evento]",
  "eventoSlug": "[slug-do-evento]",
  "filename": "Genesis_[Evento]_[Data]_[formato].png",
  "data": "[data do evento]",
  "tema": "[tema/título]",
  "categoria": "[Cultos|Eventos|Conferência|...]",
  "tags": ["tag1", "tag2"],
  "provider": "pollinations"
}
```
Resposta: `{ "success": true, "url": "/artes/[slug]/[filename]", "id": "...", "provider": "pollinations" }`

**Providers disponíveis:**
- `"pollinations"` — Pollinations.ai com FLUX, gratuito, sem chave (padrão)
- `"huggingface"` — FLUX.1-schnell via HF Inference API, gratuito com limites
- `"auto"` — tenta pollinations, faz fallback para HF se falhar

### Salvar imagem de URL externa (Canva ou outra fonte)
```
POST http://localhost:3000/api/artes/save
{
  "imageUrl": "[URL da imagem]",
  "filename": "[Genesis_Evento_Data_formato.png]",
  "eventoSlug": "[slug-do-evento]"
}
```

### Registrar metadados manualmente
```
POST http://localhost:3000/api/artes
{
  "id": "[unique-id]",
  "filename": "[filename]",
  "url": "/artes/[slug]/[filename]",
  "evento": "[Nome do Evento]",
  "eventoSlug": "[slug]",
  "formato": "post|story|banner|flyer",
  "data": "[data do evento]",
  "tema": "[tema/título]",
  "categoria": "[Cultos|Louvor|Eventos|Conferência|...]",
  "tags": ["tag1", "tag2"]
}
```

### Listar artes salvas
```
GET http://localhost:3000/api/artes
```

## Convenção de Nomenclatura

```
[NOME_IGREJA]_[EVENTO]_[DATA]_[FORMATO].[ext]
Genesis_CultoCelebracao_20abril2025_post.png
Genesis_Vigilia_15maio2025_story.png
Genesis_Conferencia_10junho2025_banner.png
Genesis_Culto_20abril2025_flyer.pdf
```

## Slug do Evento

Formato: `[tipo-evento]-[data-sem-espacos]`
Exemplo: `culto-celebracao-20abril2025`

## Formatos Canva → Arquivo

| Formato | Canva Design Type | Extensão |
|---------|------------------|----------|
| Post Instagram | instagram_post | .png |
| Story / Status | instagram_story | .png |
| Banner Projeção | presentation_169 | .png |
| Flyer A4 | a4_document | .pdf ou .png |

## Executar Export no Canva

1. `mcp__claude_ai_Canva__get-export-formats` → ver formatos disponíveis
2. `mcp__claude_ai_Canva__export-design` com formato PNG ou PDF
3. O resultado retorna uma URL de download temporária
4. Usar `POST /api/artes/save` para salvar permanentemente no projeto

## Após Cada Arte Criada

1. Export do Canva → URL temporária
2. `POST /api/artes/save` → salva no filesystem do projeto
3. `POST /api/artes` → registra metadados
4. Arte aparece automaticamente em `/artes` no app

## Atualizar Memória do Squad

Ao final de cada execução bem-sucedida, adicionar em `squads/{name}/_memory/memories.md`:
- Evento criado
- Estilos que funcionaram melhor
- Feedbacks do usuário
- Ajustes para próximas execuções
