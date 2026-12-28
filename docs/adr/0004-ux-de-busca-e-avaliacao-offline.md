# ADR-0004: UX da busca semântica e validação offline de qualidade

**Status:** Aceito  
**Data:** 2026-12-09

## Contexto

O botão **Pesquisar** em `HeroSection` ainda não possui ação. Para um público iniciante, exibir pontuações brutas de *cosine similarity* (ex.: `0.79`) ou retornar resultados irrelevantes quando a consulta está fora de escopo prejudica a confiança na ferramenta.

Além disso, escolher entre modelos multilíngues leves (`Xenova/multilingual-e5-small` vs `Xenova/paraphrase-multilingual-MiniLM-L12-v2`) e definir o **limiar de similaridade** sem medir em português informal levaria a decisões arbitrárias.

## Decisão

1. **Fluxo na interface:** clicar em **Pesquisar** rola a página até `#listagem-bugs` e abre/foca o campo de busca lá.
2. **Apresentação dos resultados:** exibir no máximo **Top 5** bugs acima do **limiar de similaridade**, cada um com uma **faixa de relevância** qualitativa (sem porcentagem numérica). Clicar em um resultado abre o mesmo modal de detalhes já existente na **listagem de bugs**.
3. **Estado vazio:** quando nenhum bug atingir o **limiar de similaridade**, exibir `"Nenhum bug parecido encontrado"`.
4. **Avaliação offline antes de travar o modelo:** criar um script de *eval* usando um **conjunto de avaliação** em linguagem simples de iniciantes (casos positivos e consultas fora do tema) para comparar os modelos candidatos e calibrar o **limiar de similaridade** e as **faixas de relevância** com dados reais.

## Consequências

- Mantém a navegação consistente com o restante da interface (`#listagem-bugs` e modal de detalhes).
- Permite validar objetivamente a qualidade da busca em PT-BR antes e depois de mudanças no pré-processamento ou no corpus.
