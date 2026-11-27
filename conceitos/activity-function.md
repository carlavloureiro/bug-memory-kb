# Activity Function

No ecossistema do **single-spa**, uma *activity function* é uma função síncrona responsável por definir se uma subaplicação (micro-frontend) deve estar montada (*mounted*) ou desmontada (*unmounted*) no momento atual.

## Funcionamento

A função recebe o objeto `location` da janela e deve retornar um valor *truthy* (para indicar que o app deve estar ativo) ou *falsy* (para indicar que deve ser desmontado).

```javascript
// Exemplo conceitual genérico
const isActive = location => location.pathname.startsWith('/modulo');
```

## Momentos de Avaliação

O single-spa não monitora o DOM continuamente; ele avalia as *activity functions* apenas em momentos predefinidos:
1. Durante a inicialização global (`singleSpa.start()`).
2. Quando ocorrem alterações de rota no navegador (eventos `hashchange` e `popstate`).
3. Quando a reavaliação é solicitada manualmente via `triggerAppChange()`.

## Boas Práticas

- **Funções puras**: A função não deve causar efeitos colaterais.
- **Preferir rotas a nós do DOM**: Basear a ativação em URLs (`location.pathname`) em vez de seletores do DOM (`document.querySelector`), evitando *race conditions* de montagem.
- **Uso de `triggerAppChange()`**: Quando a montagem depender obrigatoriamente da criação prévia de um container DOM por outro framework, invocar `triggerAppChange()` imediatamente após o nó estar disponível.
