# ADR-0002: Carregamento sob demanda com input bloqueado e fallback lexical

**Status:** Aceito  
**Data:** 2026-12-09

## Contexto

Modelos multilíngues de *embeddings* baseados em Transformers no navegador (via ONNX / Transformers.js, quantizados em INT8) pesam cerca de **113–118 MB** (ex.: `Xenova/multilingual-e5-small` ou `Xenova/paraphrase-multilingual-MiniLM-L12-v2`). Alternativas menores em peso só cobrem inglês (~23–35 MB) ou são *static embeddings* sem compreensão de relação/negação entre palavras ou com arquivos ONNX maiores.

Baixar ~118 MB no carregamento inicial da página prejudicaria todos os visitantes; por outro lado, redes móveis ou dispositivos com pouca memória podem falhar ao baixar ou inicializar o runtime WASM/WebGPU.

## Decisão

1. **Carregamento sob demanda (*lazy*):** o modelo só começa a ser baixado quando a pessoa clica no botão **Pesquisar**, rodando em Web Worker (para não travar a interface) e utilizando o cache persistente do navegador nas buscas seguintes.
2. **Input bloqueado durante o carregamento:** enquanto o modelo está sendo baixado/inicializado, o campo de busca permanece bloqueado exibindo aviso/progresso de carregamento.
3. **Fallback lexical automático em caso de falha:** se o download ou a inicialização do modelo falhar, a busca alterna automaticamente para um **fallback lexical** sobre o **texto indexável** dos bugs, desbloqueando a pesquisa sem deixar o usuário sem resposta.

## Consequências

- Visitantes que apenas navegam pela **listagem de bugs** não pagam custo de rede nem memória do modelo.
- Na primeira busca, há uma espera explícita pelo download inicial; em contrapartida, o resultado não muda de repente no meio da digitação.
- O **fallback lexical** garante degradação graciosa em dispositivos ou redes limitadas.
