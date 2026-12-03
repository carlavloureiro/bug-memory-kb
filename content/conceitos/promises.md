# Promises

Uma *Promise* é um objeto do JavaScript que representa a eventual conclusão (ou falha) de uma operação assíncrona, como uma requisição HTTP para uma API.

## Estados de uma Promise

Toda *Promise* passa por um ciclo bem definido:
- **Pending (pendente)**: A operação ainda está em andamento e não há resultado disponível.
- **Fulfilled (resolvida)**: A operação terminou com sucesso e entregou um valor.
- **Rejected (rejeitada)**: A operação falhou (por exemplo, erro de rede ou resposta de erro do servidor) e gerou um motivo de rejeição.

## Armadilhas comuns no Front-end

- **Disparar e esquecer (*fire-and-forget*)**: Chamar uma função que retorna uma *Promise* sem aguardar sua conclusão faz o código seguinte rodar imediatamente, antes que o servidor termine de processar a primeira requisição. Se a segunda operação depender do resultado da primeira, surge uma [[race-condition]].
- **Callbacks vazios**: Encadear `.then()` sem inspecionar a resposta nem tratar erros com `.catch()` faz falhas silenciosas parecerem operações bem-sucedidas para o usuário.
- **Múltiplas *Promises* sobre o mesmo recurso**: Disparar duas gravações paralelas que alteram o mesmo cadastro no banco de dados faz a ordem final depender da latência de cada resposta, permitindo que uma sobrescreva o efeito da outra.

## Como lidar com segurança

- Quando houver dependência de ordem entre chamadas, aguarde explicitamente a primeira *Promise* terminar antes de iniciar a próxima usando [[async-await]].
- Sempre trate tanto a rejeição da *Promise* (falha de rede ou status HTTP de erro) quanto eventuais erros de validação retornados no corpo da resposta.
