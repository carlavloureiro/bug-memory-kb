# 01: Indexação incremental por hash, checagem de sincronia e base de testes

**What to build:** Configurar a suíte Vitest no projeto de interface e entregar o pipeline offline de indexação: um módulo compartilhado de extração e pré-processamento do **texto indexável** (`titulo` + **Sintoma** limpos, com versão e prefixos de consulta/passagem), um comando CLI incremental que gera e atualiza o **índice de embeddings** por *hash* apenas para **notas de bug** novas ou alteradas (removendo deletadas), um comando de checagem de sincronia que falha em qualquer divergência, e a atualização das instruções de autoria para executar o comando incremental após salvar um bug.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Suíte Vitest configurada e rodando no projeto de interface
- [x] Extração do **texto indexável** remove marcações Markdown e `[[wikilinks]]`, preservando apenas `titulo` e **Sintoma** (sem expor Contexto, Causa raiz, Solução ou dados privados)
- [x] Pré-processamento versionado aplica prefixos explícitos de consulta e passagem compatíveis com o modelo configurado
- [x] Comando incremental gera arquivo JSON com cabeçalho (`model`, `dimensions`, `preprocessingVersion`) e mapa ordenado por identificador (`id -> { hash, vector }`), uma entrada por linha, valores arredondados para 4 ou 5 casas decimais, sem duplicar texto das notas
- [x] Nova execução sem alterações nas notas não modifica nenhum vetor existente; edição de título/sintoma recalcula só o bug alterado; remoção de nota remove a entrada correspondente
- [x] Comando de checagem falha com código de saída não zero se faltar vetor para algum bug, se sobrar vetor de bug removido ou se o *hash* de algum bug estiver desatualizado
- [x] Documentação do fluxo de registro de bugs instrui rodar o comando incremental ao salvar ou editar uma **nota de bug**
- [x] Testes automatizados no *seam* dos scripts CLI cobrem criação, atualização incremental, remoção e todos os cenários de falha da checagem
