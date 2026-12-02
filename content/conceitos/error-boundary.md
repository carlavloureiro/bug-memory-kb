# Error Boundary

Um *error boundary* é um componente do React que captura um erro de JavaScript lançado na árvore de componentes abaixo dele. A captura vale para o render, para construtores e para métodos de ciclo de vida.

## Sem error boundary

O erro sobe até a raiz. O React desmonta a árvore inteira, a tela fica branca e a exceção aparece no console. Não há mensagem no lugar do trecho que quebrou.

## O que ele não captura

O *error boundary* não captura erros em *event handlers*, em código assíncrono (como um `setTimeout` ou uma *Promise*) nem no servidor. Também não corrige o dado que causou a exceção: só impede que a falha apague o restante da interface.

## Leitura de nulo no render

Ler uma propriedade de `null` durante o render lança `TypeError`. Um [[error-boundary]] em volta da tela trocaria a página branca por um fallback local. A leitura continua precisando de uma guarda, como [[optional-chaining]], para o componente renderizar com o valor ausente.
