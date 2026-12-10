# ADR-0001: Busca semântica 100% estática no navegador, sem LLM

**Status:** Aceito  
**Data:** 2026-12-09

## Contexto

O repositório publica um site estático de biblioteca de bugs para iniciantes em front-end, com restrição firme de **custo zero** (sem assinaturas, sem banco de dados e sem servidor backend) e exigência de anonimato em relação ao trabalho real.

Havia duas decisões em aberto:
1. Onde executar a geração de *embeddings* da consulta do usuário e a comparação vetorial.
2. Se seria viável incluir uma explicação curta gerada por um LLM gratuito explicando por que o bug retornado se parece com o problema digitado.

## Decisão

1. **Arquitetura 100% client-side e estática:** os vetores das notas são pré-calculados no fluxo de registro de bugs em um arquivo JSON estático; no navegador, o modelo gera apenas o *embedding* da frase digitada e calcula *cosine similarity* localmente.
2. **Descartar explicação por LLM por enquanto:** chamadas diretas do navegador a APIs gratuitas exporiam chaves no bundle público, um proxy serverless exigiria infraestrutura fora do site estático e LLMs locais no navegador exigiriam downloads incompatíveis (~1 GB+ e WebGPU).

## Consequências

- Zero custo operacional, zero infraestrutura backend e zero risco de vazamento de chaves de API.
- A qualidade da busca depende exclusivamente do **índice de embeddings** e do modelo escolhido para português.
- Caso no futuro se deseje adicionar explicações por LLM, será necessária uma nova decisão arquitetural prevendo um proxy com rate limit.
