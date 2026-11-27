# useLayoutEffect

O `useLayoutEffect` é um hook nativo do React com assinatura idêntica ao `useEffect`, porém com momento de execução diferente.

## Diferença de Timing

- **`useEffect`**: Executa de forma **assíncrona** após a renderização e **após** o navegador ter pintado a tela (*paint*). Ideal para chamadas de API, *event listeners* e tarefas que não afetam a disposição visual imediata.
- **`useLayoutEffect`**: Executa de forma **síncrona** imediatamente após a mutação do DOM pelo React, mas **antes** do navegador pintar a tela.

## Casos de Uso

- **Medições de DOM**: Quando é necessário ler tamanhos, posições (`getBoundingClientRect`) ou rolar a página antes do usuário ver o elemento.
- **Sincronização com bibliotecas externas**: Quando uma ferramenta ou orquestrador externo precisa interagir com o nó do DOM recém-criado sem causar piscadas visuais (*layout shift* ou *flash of unstyled content*).

## Cuidados

Por rodar de forma síncrona na thread principal, operações pesadas dentro de `useLayoutEffect` podem bloquear a renderização e afetar a percepção de desempenho do usuário.
