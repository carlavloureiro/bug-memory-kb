# ADR-0003: Índice incremental por hash com formato amigável a PRs e checagem de sincronia

**Status:** Aceito  
**Data:** 2026-12-09

## Contexto

O repositório crescerá para cerca de ~70 **notas de bug**. Recalcular todos os *embeddings* em todo deploy exigiria baixar o modelo no build de publicação. Além disso, o formato do **índice de embeddings** precisa evitar conflitos de merge e ruído em diffs de Pull Requests.

Outro risco clássico em busca vetorial client-side é a divergência silenciosa entre o modelo/pré-processamento usado no script offline e o usado no navegador (por exemplo, esquecer prefixos `query:` / `passage:` exigidos por modelos `e5`).

## Decisão

1. **Escopo do texto indexável:** indexar apenas `titulo` + seção `## Sintoma` de cada **nota de bug**, com Markdown e `[[wikilinks]]` removidos. Nunca indexar `Contexto`, `Causa raiz`, `Solução` ou dados não presentes nas notas públicas.
2. **Geração incremental no fluxo de registro de bugs:** após salvar ou editar uma **nota de bug**, um comando local calcula o hash do **texto indexável**, gera *embeddings* apenas para bugs novos ou alterados e remove entradas de bugs deletados. O arquivo JSON atualizado vai no próprio PR.
3. **Formato do JSON estático:**
   - Cabeçalho com `model`, `dimensions` e `preprocessingVersion` (documentando e versionando os prefixos `query:` / `passage:` e a normalização).
   - Mapa por identificador (`id -> { hash, vector }`), ordenado alfabeticamente por `id`, com **uma entrada por linha** (sem duplicar `titulo` nem `Sintoma`, já carregados por `ui/src/data/loadNotes.ts`).
   - Valores dos vetores arredondados para **4 ou 5 casas decimais**.
4. **Script de verificação para CI:** comando determinístico que falha se faltar vetor para algum bug em `content/bugs/`, se sobrar vetor de bug removido ou se o hash armazenado divergir do **texto indexável** atual. *(A criação de workflow no GitHub Actions fica adiada para etapa futura.)*

## Consequências

- O build do site (`vite build`) não precisa baixar nem rodar modelo de ML.
- PRs com novos bugs mostram apenas uma linha alterada/adicionada no JSON do índice.
- O navegador lê o cabeçalho do índice para validar compatibilidade de modelo, dimensão e versão de pré-processamento.
