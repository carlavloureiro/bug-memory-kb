Status: ready-for-agent

# Busca Semântica de Bugs em Português

## Problem Statement

Pessoas iniciantes em programação, React e front-end chegam à biblioteca procurando ajuda para um problema que estão vendo na tela, mas quase nunca conhecem os termos técnicos corretos (como *stale closure*, *race condition* ou *activity function*). Hoje, o botão **Pesquisar** na página inicial não executa nenhuma ação, e quem visita o site precisa percorrer manualmente toda a **listagem de bugs** lendo títulos e descrições até reconhecer algo parecido com o seu cenário.

Além disso, o projeto tem restrição estrita de custo zero e hospedagem 100% estática — sem banco de dados, sem backend pago e sem exposição de chaves de API — enquanto garante que nenhuma informação privada da empresa vaze no índice gerado.

## Solution

Adicionar uma busca semântica em português executada inteiramente no navegador sobre um **índice de embeddings** estático versionado no repositório:

1. Ao clicar em **Pesquisar**, a página rola até a **listagem de bugs** e abre o campo de busca ali.
2. Somente nesse momento (sob demanda), o navegador baixa em segundo plano o modelo multilíngue de *embeddings* usando Web Worker e cache persistente, mantendo o campo de busca bloqueado com indicador de carregamento até concluir.
3. Se o carregamento ou execução do modelo falhar, o site ativa automaticamente o **fallback lexical** para que a busca continue utilizável.
4. Ao enviar uma frase em linguagem simples, o navegador compara o vetor da consulta por *cosine similarity* contra os vetores pré-calculados de cada **nota de bug** (`titulo` + **Sintoma** limpos) e exibe até os 5 resultados mais próximos acima do **limiar de similaridade**, com **faixas de relevância** qualitativas (ou *"Nenhum bug parecido encontrado"* quando nada atingir o corte). Clicar em um resultado abre o modal de detalhes já existente.
5. No fluxo de autoria do repositório, um comando incremental atualiza o **índice de embeddings** por *hash* apenas para bugs novos ou alterados (e remove deletados), um comando de checagem valida a sincronia para uso em CI, e um script de avaliação offline com um **conjunto de avaliação** calibra a escolha do modelo e os cortes de relevância.

## User Stories

1. Como visitante iniciante, eu quero clicar no botão **Pesquisar** na tela inicial e ser levado direto ao campo de busca na **listagem de bugs**, para que eu encontre rapidamente onde descrever meu problema.
2. Como visitante que apenas navega pelas abas de bugs e conceitos, eu quero que nenhum modelo pesado seja baixado ao abrir o site, para que o carregamento inicial da página continue rápido e leve.
3. Como visitante que clica em **Pesquisar** pela primeira vez, eu quero ver um aviso claro de carregamento enquanto o modelo é baixado e inicializado, com o campo de busca bloqueado até ficar pronto, para que eu entenda o que está acontecendo e não envie buscas antes da hora.
4. Como visitante que já carregou o modelo em uma visita anterior, eu quero que o navegador reaproveite o modelo em cache, para que a busca fique pronta quase instantaneamente nas vezes seguintes.
5. Como visitante usando a busca, eu quero que a interface não trave enquanto o modelo baixa ou calcula o vetor da minha frase, para que a página continue responsiva.
6. Como visitante em um dispositivo limitado ou com falha de rede ao baixar o modelo, eu quero que o sistema alterne automaticamente para o **fallback lexical**, para que eu ainda consiga pesquisar bugs por palavras-chave em vez de ficar bloqueado por um erro.
7. Como visitante iniciante, eu quero descrever o comportamento que vejo na tela em português informal (sem saber termos técnicos), para que o sistema encontre as **notas de bug** com **Sintoma** equivalente.
8. Como visitante buscando um problema, eu quero ver no máximo os 5 resultados mais próximos acima do **limiar de similaridade**, ordenados do mais relevante para o menos relevante, para que eu não precise filtrar dezenas de cards irrelevantes.
9. Como visitante iniciante, eu quero ver **faixas de relevância** qualitativas (como "Muito parecido" e "Parecido") em vez de porcentagens numéricas cruas, para que eu interprete facilmente o quão próximo cada bug está do meu relato.
10. Como visitante fazendo uma pergunta fora do escopo da base ou sem correspondência confiável, eu quero ver a mensagem "Nenhum bug parecido encontrado", para que o site não me induza ao erro com resultados ruins.
11. Como visitante que encontrou um bug parecido nos resultados, eu quero clicar nele e abrir o mesmo modal de detalhes já usado na **listagem de bugs**, para que eu leia o contexto, a causa raiz, a solução e os conceitos ligados no mesmo padrão visual.
12. Como visitante, eu quero poder limpar ou ajustar a consulta (ou voltar à listagem normal de bugs), para que eu possa refinar minha busca ou explorar todas as notas livremente.
13. Como mantenedor da base de conhecimento, eu quero um comando incremental que calcule o *hash* do **texto indexável** (`titulo` + **Sintoma**) e gere *embeddings* apenas para bugs novos ou alterados (removendo bugs deletados), para que o processo após registrar um bug seja rápido e não altere vetores já existentes.
14. Como mantenedor da base de conhecimento, eu quero que o **índice de embeddings** seja salvo ordenado por identificador com uma entrada por linha e valores arredondados, sem duplicar textos das notas, para que os diffs em Pull Requests sejam limpos e sem ruído.
15. Como mantenedor da base de conhecimento, eu quero um comando de verificação que falhe se faltar vetor para algum bug, se sobrar vetor de um bug removido ou se o *hash* de algum bug estiver desatualizado, para que o repositório e futuros checks de CI garantam sincronia total entre as notas e o índice.
16. Como mantenedor da base de conhecimento, eu quero um script de avaliação offline rodando sobre um **conjunto de avaliação** em português informal, para que eu compare objetivamente os modelos multilíngues candidatos e calibre o **limiar de similaridade** e as **faixas de relevância** antes de fixar o modelo padrão.
17. Como mantenedor preocupado com privacidade pública, eu quero garantir que apenas o **texto indexável** de bugs públicos já sanitizados entre no cálculo de *hash* e *embedding*, para que nenhum dado sensível seja indexado ou exposto.

## Implementation Decisions

- **Arquitetura 100% estática e sem LLM (ADR-0001):** Toda a busca semântica ocorre no navegador comparando o vetor da consulta com o **índice de embeddings** estático servido junto ao site. Explicações geradas por LLM ficam fora desta arquitetura para preservar custo zero e evitar exposição de chaves de API no cliente.
- **Texto indexável e pré-processamento compartilhado (ADR-0003):** Apenas o título e a seção de **Sintoma** de cada **nota de bug** compõem o **texto indexável**, após remoção de sintaxe Markdown e `[[wikilinks]]` e normalização de espaços. Um módulo compartilhado entre os scripts Node e o cliente no navegador define a versão de pré-processamento e aplica de forma idêntica os prefixos exigidos pelo modelo (como prefixos de consulta e passagem quando aplicável), garantindo que o vetor gerado no navegador pertença exatamente ao mesmo espaço vetorial do índice pré-calculado.
- **Formato do índice de embeddings (ADR-0003):** O arquivo JSON estático possui um cabeçalho declarando identificador do modelo, dimensão do vetor e versão/regras de pré-processamento (incluindo os prefixos de consulta e passagem), seguido de um mapa indexado pelo identificador único do bug (`id -> { hash, vector }`). As chaves do mapa são ordenadas alfabeticamente por identificador, formatadas com uma entrada de bug por linha e com componentes numéricos do vetor arredondados para 4 ou 5 casas decimais. O índice não duplica títulos, sintomas nem metadados que o carregamento padrão de notas já disponibiliza na aplicação.
- **Comando incremental e checagem de sincronia (ADR-0003):** Um comando de CLI lê todas as **notas de bug**, extrai o **texto indexável**, calcula um *hash* determinístico por nota e compara com o **índice de embeddings** existente. Apenas notas novas, notas com *hash* divergente ou mudança de cabeçalho (modelo/pré-processamento) têm seus vetores recalculados; entradas cujo bug foi removido são descartadas. Um segundo comando de checagem valida em modo somente leitura que o cabeçalho corresponde à configuração ativa e que o conjunto de identificadores e hashes do índice coincide exatamente com as notas atuais, retornando código de saída não zero quando faltar bug, sobrar vetor órfão ou houver *hash* desatualizado. O fluxo de registro de bugs do projeto passa a instruir a execução do comando incremental ao salvar ou editar uma **nota de bug**.
- **Avaliação offline e seleção de modelo (ADR-0004):** Antes de fixar o modelo definitivo e os cortes numéricos no código de produção, um script de avaliação offline compara os candidatos multilíngues leves compatíveis com o navegador (`Xenova/multilingual-e5-small` quantizado em INT8 como candidato principal para *retrieval* assimétrico vs `Xenova/paraphrase-multilingual-MiniLM-L12-v2` quantizado em INT8, além do **fallback lexical** como linha de base) usando um **conjunto de avaliação** composto por consultas positivas em linguagem de iniciante e consultas negativas fora do tema. Os resultados dessa avaliação determinam o modelo final registrado no cabeçalho do índice, o **limiar de similaridade** e os pontos de corte das **faixas de relevância**.
- **Carregamento sob demanda em Web Worker e estado bloqueado (ADR-0002):** Na página inicial, o botão **Pesquisar** dispara a rolagem suave (respeitando preferência de movimento reduzido) até a **listagem de bugs**, abre a barra de busca e inicia o carregamento sob demanda do cliente de inferência dentro de um Web Worker. Enquanto o download/inicialização estiver em andamento, o campo de texto e o envio permanecem bloqueados com feedback visual de progresso. O navegador reutiliza o cache padrão do runtime de inferência para evitar novos downloads de ~113–118 MB em visitas subsequentes.
- **Fallback lexical automático (ADR-0002):** Caso o Web Worker ou o carregamento do modelo falhe (rede, memória ou ausência de suporte WASM), o motor de busca alterna automaticamente para o **fallback lexical** sobre o **texto indexável** e as tags das notas, desbloqueando o campo de busca e informando discretamente que a busca está operando em modo por palavras-chave.
- **Apresentação dos resultados e integração com a listagem (ADR-0004):** O motor de busca pontua as **notas de bug** via *cosine similarity*, filtra pelo **limiar de similaridade**, ordena decrescentemente, limita ao Top 5 e mapeia cada pontuação para uma **faixa de relevância** qualitativa. Abaixo do limiar, exibe "Nenhum bug parecido encontrado". Ao clicar em qualquer card retornado, a aplicação seleciona a nota correspondente no estado da **listagem de bugs**, reutilizando o modal de detalhes já existente.

## Testing Decisions

- **Princípio de teste:** Testar exclusivamente comportamento observável nas fronteiras externas (interface renderizada e entrada/saída dos scripts CLI), evitando acoplamento a detalhes internos de cálculo matemático ou estrutura interna de hooks/componentes.
- **Seam único da UI:** A interface de busca consome um cliente/porta de inferência injetável na fronteira com o Web Worker. Nos testes automatizados com Vitest e Testing Library, um fake determinístico substitui esse cliente para simular progresso de carregamento, retorno de vetores controlados e erro de inicialização. Isso permite validar de ponta a ponta: rolagem e abertura da busca ao clicar em **Pesquisar**, bloqueio do input durante carregamento, ordenação Top 5 com **faixas de relevância** qualitativas, estado vazio "Nenhum bug parecido encontrado" abaixo do **limiar de similaridade**, ativação automática do **fallback lexical** em erro e abertura do modal de detalhes ao clicar em um resultado.
- **Seam dos scripts CLI:** Os scripts de geração incremental, checagem de sincronia e avaliação recebem diretório de notas, caminho do índice e função geradora de *embeddings* injetável. Os testes automatizados usam diretórios temporários com notas Markdown de fixture e uma função de vetorização determinística leve para verificar: criação inicial ordenada, atualização seletiva apenas de bugs com *hash* alterado, remoção de bugs apagados, formatação linha-a-linha com precisão decimal esperada e falhas exatas do script de checagem (bug sem vetor, vetor órfão e *hash* desatualizado).
- **Precedente no repositório:** Não existe suíte de testes configurada atualmente no projeto de interface; portanto, esta entrega estabelece a configuração inicial de Vitest e Testing Library como base para testes futuros.

## Out of Scope

- Explicações ou resumos gerados por LLM (local ou via API/proxy).
- Criação de workflow de CI no GitHub Actions (apenas o script de checagem fica pronto para ser plugado depois).
- Busca semântica sobre **notas de conceito** ou sobre as seções `Contexto`, `Causa raiz` e `Solução` dos bugs.
- Banco de dados vetorial externo ou backend dinâmico.
- Qualquer alteração nos textos ou regras de anonimato das notas existentes além da geração do índice público a partir delas.

## Further Notes

- As decisões arquiteturais e termos padronizados que fundamentam esta spec estão registrados no glossário do projeto e nos ADRs 0001 a 0004.
- Antes de publicar o primeiro **índice de embeddings** em produção, a execução do script de avaliação offline deve validar com o **conjunto de avaliação** real se `titulo` + **Sintoma** em `multilingual-e5-small` atinge a qualidade esperada para consultas de iniciantes e confirmar o valor numérico exato do **limiar de similaridade**.
