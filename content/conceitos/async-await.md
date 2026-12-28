# Async/Await

`async/await` é uma sintaxe do JavaScript construída sobre [[promises]] que permite escrever código assíncrono em ordem sequencial, com leitura próxima à de um código síncrono.

## Como funciona

- Uma função marcada com `async` sempre retorna uma *Promise*.
- A palavra-chave `await` pausa apenas a execução daquela função `async` até que a *Promise* aguardada seja resolvida ou rejeitada, sem travar a interface do navegador.
- Se a *Promise* for rejeitada, o erro pode ser capturado diretamente com blocos `try/catch`.

## Quando usar `await` em sequência vs. em paralelo

- **Sequencial (`await` um após o outro)**: Obrigatório quando a segunda requisição depende do efeito colateral da primeira no servidor — por exemplo, quando a segunda leitura/gravação precisa enxergar o estado já atualizado pela primeira, evitando uma [[race-condition]].
- **Paralelo (`Promise.all`)**: Adequado apenas quando as requisições são independentes entre si e nenhuma sobrescreve ou depende dos dados que a outra está alterando.

## Tratamento de resposta e erros

Ao aguardar uma requisição com `await`:
- Envolva as chamadas em `try/catch` para capturar falhas de rede ou respostas de erro da API e informar o usuário na interface.
- Ao ler campos aninhados da resposta para checar validações de negócio, combine com [[optional-chaining]] para não quebrar caso alguma propriedade esperada não venha preenchida.
