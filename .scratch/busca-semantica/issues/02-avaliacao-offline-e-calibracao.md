# 02: Avaliação offline dos modelos e calibração do limiar de similaridade

**What to build:** Criar o **conjunto de avaliação** em português informal (casos positivos mapeados para bugs reais da base e consultas negativas fora de escopo) e o script de avaliação offline para comparar os modelos multilíngues candidatos (`Xenova/multilingual-e5-small` vs `Xenova/paraphrase-multilingual-MiniLM-L12-v2` vs linha de base lexical). Com base nos resultados observados, travar o modelo padrão, o **limiar de similaridade** e os cortes das **faixas de relevância** na configuração compartilhada, e gerar o primeiro **índice de embeddings** real versionado no repositório.

**Blocked by:** 01: Indexação incremental por hash, checagem de sincronia e base de testes

**Status:** done

- [x] **Conjunto de avaliação** contém consultas realistas de iniciantes em português simples e consultas fora de tema para calibrar rejeição
- [x] Script de avaliação offline compara os modelos candidatos e a linha de base lexical, reportando acertos no topo e separação de pontuação entre positivos e negativos
- [x] Modelo padrão, **limiar de similaridade** e cortes das **faixas de relevância** ficam definidos na configuração compartilhada com base nos resultados da avaliação
- [x] Primeiro **índice de embeddings** real gerado para as **notas de bug** atuais e validado com sucesso pelo comando de checagem
