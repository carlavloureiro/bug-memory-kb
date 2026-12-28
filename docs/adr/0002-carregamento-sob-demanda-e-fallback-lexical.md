# ADR-0002: Barra de busca sempre visível, carregamento por intenção e fallback lexical

**Status:** Aceito (atualizado em 2026-12-21)  
**Data:** 2026-12-09

## Contexto

Modelos multilíngues de *embeddings* baseados em Transformers no navegador (via ONNX / Transformers.js, quantizados em INT8) pesam cerca de **113–118 MB** (ex.: `Xenova/multilingual-e5-small` ou `Xenova/paraphrase-multilingual-MiniLM-L12-v2`). Alternativas menores em peso só cobrem inglês (~23–35 MB) ou são *static embeddings* sem compreensão de relação/negação entre palavras ou com arquivos ONNX maiores.

Baixar ~118 MB no carregamento inicial da página prejudicaria todos os visitantes; por outro lado, redes móveis ou dispositivos com pouca memória podem falhar ao baixar ou inicializar o runtime WASM/WebGPU.

## Decisão

1. **Barra sempre visível com carregamento por intenção:** o campo de busca fica sempre visível na aba de **Bugs**, mas o modelo só começa a ser baixado no primeiro sinal de intenção de busca (`onFocus` ou `onChange` do campo, clique no botão **Pesquisar** do Hero ou envio do formulário), rodando em Web Worker (para não travar a interface) e utilizando o cache persistente do navegador nas buscas seguintes.
2. **Input habilitado durante o carregamento, spinner ao buscar e aviso tardio:** o campo permanece livre para digitar enquanto o modelo baixa/inicializa em silêncio (nenhuma mensagem técnica aparece antes do clique). Como a busca executa apenas no envio (`onSubmit`), não há troca de resultados no meio da digitação. Após clicar em **Buscar**, um spinner de carregamento é exibido no botão; somente se a busca continuar aguardando o carregamento inicial por mais de 2,5 segundos é exibida uma mensagem discreta sem jargão técnico (`"Preparando a busca semântica pela primeira vez — isso leva só alguns segundos."`).
3. **Fallback lexical automático em caso de falha:** se o download ou a inicialização do modelo falhar, a busca alterna automaticamente para um **fallback lexical** sobre o **texto indexável** dos bugs, mantendo a pesquisa funcional sem deixar o usuário sem resposta.

## Consequências

- Visitantes que apenas navegam pela **listagem de bugs** não pagam custo de rede nem memória do modelo.
- Quem pretende pesquisar pode começar a digitar imediatamente enquanto o modelo carrega em segundo plano; ao enviar antes do término, acompanha o spinner até a resposta.
- O **fallback lexical** garante degradação graciosa em dispositivos ou redes limitadas.
