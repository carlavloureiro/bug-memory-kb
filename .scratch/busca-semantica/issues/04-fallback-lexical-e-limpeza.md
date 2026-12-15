# 04: Fallback lexical automático em falha do modelo e limpeza da busca

**What to build:** Garantir que a busca continue utilizável quando o download ou a inicialização do modelo no Web Worker falhar (rede, memória ou ausência de suporte WASM), alternando automaticamente para o **fallback lexical** sobre o **texto indexável** e tags das **notas de bug**, desbloqueando o campo de busca com indicação discreta do modo por palavras-chave, e permitindo limpar/encerrar a busca para voltar à navegação normal das abas.

**Blocked by:** 03: Busca semântica no navegador a partir do botão Pesquisar

**Status:** done

- [x] Falha no carregamento ou execução do modelo no Web Worker ativa automaticamente o **fallback lexical** e desbloqueia o campo de busca
- [x] Interface sinaliza discretamente ao usuário que está operando em modo por palavras-chave
- [x] **Fallback lexical** ranqueia até Top 5 resultados relevantes por palavras-chave normalizadas (ou exibe *"Nenhum bug parecido encontrado"* quando não houver correspondência) e abre o mesmo modal de detalhes ao clicar
- [x] Usuário consegue limpar ou fechar a busca e retornar à **listagem de bugs** normal
- [x] Testes de UI no *seam* do cliente de inferência cobrem erro de carregamento, transição para o **fallback lexical**, estado vazio e limpeza da busca
