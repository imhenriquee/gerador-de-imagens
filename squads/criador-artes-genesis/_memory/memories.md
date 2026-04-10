# Memória do Squad — Criador de Artes Gênesis Church

## Contexto da Igreja
- **Igreja:** Gênesis Church
- **Endereço:** Rua Tijuca, 161 - Bairro Tijuca
- **Identidade visual:** Preto + Dourado (paleta padrão)
- **Padrão de qualidade:** Hillsong / Elevation Church

## Diretrizes Fixas
- Sempre gerar 3 estilos por padrão (Dramático, Elegante, Moderno) quando não especificado
- 4 formatos padrão: Post, Story, Banner, Flyer A4
- Tipografia: Playfair Display (título) + Montserrat (corpo)
- Nunca usar mais de 2 fontes por arte

## Histórico de Artes Criadas

### [2026-04-10] Culto de Domingo — 12 de abril — 19h
- Post (1024×1024): `Genesis_CultoDomingo_12abril_post.png`
- Story (768×1344): `Genesis_CultoDomingo_12abril_story.png`
- Provider: Pollinations.ai (FLUX)
- Estilo: Preto + Dourado, luz volumétrica, cruz ao fundo
- Status: Aprovado pelo usuário

## Aprendizados

- **Pollinations.ai** funciona bem para imagens quadradas e verticais, mas tem rate limit — aguardar ~35 segundos entre requisições consecutivas
- **1080×1920 causa erro 500** no Pollinations — usar 768×1344 para story (proporção 9:16 correta)
- **HuggingFace router** requer HF_TOKEN — sem token retorna 401
- **FLUX gera texto como imagem** — pode haver distorções em textos específicos; aceito pelo usuário para uso padrão
- Canva MCP atinge quota rapidamente — evitar para geração em volume, usar /api/generate como substituto
