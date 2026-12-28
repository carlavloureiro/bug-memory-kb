# Glossário

Vocabulário controlado do repositório. Use estes termos exatamente como definidos aqui em specs, tickets, código e ADRs.

## Domínio da base de conhecimento

- **Nota de bug**: arquivo Markdown em `content/bugs/` nomeado `AAAA-MM-DD-slug-curto.md`, com frontmatter e seções padronizadas de relato.
- **Nota de conceito**: arquivo Markdown em `content/conceitos/` nomeado pelo termo em kebab-case, referenciado por `[[wikilinks]]`.
- **Sintoma**: seção `## Sintoma` de uma **nota de bug**, descrevendo em linguagem simples o comportamento visível na interface.
- **Listagem de bugs**: seção principal de navegação (`#listagem-bugs`) que exibe as abas de bugs e conceitos e o modal de detalhes da nota.

## Domínio da busca semântica

- **Texto indexável**: texto limpo (sem marcações Markdown nem `[[wikilinks]]`) composto por `titulo` + `## Sintoma` de uma **nota de bug**, usado para gerar o *embedding* e o *hash* de alteração. *(Evitar sinônimos como "conteúdo do bug" ou "resumo".)*
- **Índice de embeddings**: arquivo JSON estático versionado no repositório contendo cabeçalho de configuração (`model`, `dimensions`, `preprocessingVersion`) e o mapa ordenado `id -> { hash, vector }`.
- **Limiar de similaridade** (*threshold*): valor mínimo de *cosine similarity* para considerar um bug relevante a uma consulta. Abaixo dele, nenhum resultado é exibido.
- **Faixa de relevância**: rótulo qualitativo exibido no card de resultado (ex.: *Muito parecido*, *Parecido*), no lugar da porcentagem numérica.
- **Fallback lexical**: mecanismo automático de busca por palavras-chave normalizadas acionado somente quando o modelo de *embeddings* falha ao baixar ou executar no navegador.
- **Conjunto de avaliação** (*eval set*): conjunto offline de consultas reais em português informal (positivas e fora de escopo) usado para comparar modelos candidatos e calibrar o **limiar de similaridade**.
