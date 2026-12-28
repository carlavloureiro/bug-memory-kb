# 03: Busca semântica no navegador a partir do botão Pesquisar

**What to build:** Conectar o botão **Pesquisar** na página inicial para rolar suavemente até a **listagem de bugs** e abrir o campo de busca ali. Carregar o modelo multilíngue sob demanda em um Web Worker (com cache persistente do navegador) mantendo o campo bloqueado com aviso/progresso até concluir. Ao enviar a consulta, gerar o vetor com o pré-processamento compartilhado, comparar por *cosine similarity* contra o **índice de embeddings**, validar compatibilidade do cabeçalho, exibir até os Top 5 bugs acima do **limiar de similaridade** com **faixas de relevância** qualitativas (ou *"Nenhum bug parecido encontrado"* quando nada atingir o corte) e abrir o modal de detalhes existente ao clicar em um resultado.

**Blocked by:** 02: Avaliação offline dos modelos e calibração do limiar de similaridade

**Status:** done

- [x] Clicar em **Pesquisar** na seção inicial rola até a **listagem de bugs** e abre/foca o campo de busca
- [x] Nenhum peso de modelo é baixado antes de o usuário clicar em **Pesquisar**
- [x] Durante download e inicialização no Web Worker, o campo de busca e o envio ficam bloqueados com feedback de carregamento/progresso
- [x] Consulta gerada usa exatamente o mesmo pré-processamento e prefixo de consulta registrados no cabeçalho do **índice de embeddings**
- [x] Resultados exibem no máximo Top 5 bugs acima do **limiar de similaridade**, ordenados por proximidade, com **faixas de relevância** qualitativas (sem porcentagem numérica)
- [x] Abaixo do **limiar de similaridade**, a interface exibe exatamente *"Nenhum bug parecido encontrado"*
- [x] Clicar em qualquer resultado abre o modal de detalhes da nota já existente na **listagem de bugs**
- [x] Testes de UI (Vitest + Testing Library) no *seam* do cliente de inferência cobrem carregamento bloqueado, Top 5, estado vazio e abertura do modal
