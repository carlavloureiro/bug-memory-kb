---
titulo: Dashboard em branco por timing de montagem em micro-frontends
data: 2026-11-26
projeto:
area: react
stack:
  - react
  - single-spa
  - react-router
tags:
  - micro-frontends
  - race-condition
  - single-spa
  - react-router
  - dom
conceitos:
  - "[[race-condition]]"
  - "[[micro-frontends]]"
  - "[[activity-function]]"
  - "[[use-layout-effect]]"
---

## Sintoma

Ao navegar para a tela de um registro específico, a área principal do painel (*dashboard*) permanecia completamente em branco.
- O problema ocorria de maneira intermitente e aleatória, sem apresentar erros no console, mensagens visuais ou indicadores de carregamento (*spinners*).
- Elementos estáticos e complementares (como barras de navegação, modais automáticos e painéis laterais de dados) renderizavam normalmente.
- O recarregamento forçado da página (F5) recuperava o conteúdo.
- O sintoma tornava-se frequente especificamente ao utilizar a navegação pelo histórico do navegador (botão "Voltar").

## Contexto

A aplicação utiliza uma arquitetura de [[micro-frontends]] orquestrada por **single-spa**, em conjunto com **React Router** para o gerenciamento de rotas internas.

Nesse modelo, os módulos secundários são registrados com carregamento sob demanda (*lazy loading*) e dependem de uma [[activity-function]] para determinar o momento exato em que devem ser montados no DOM.

## Causa raiz

Foi identificada uma [[race-condition]] entre o fluxo de eventos do navegador, o roteador e a avaliação do orquestrador de micro-frontends:

1. Na navegação regular via links da aplicação, a atualização do estado do roteador ocorre de forma antecipada, garantindo que o elemento container (`div`) já esteja renderizado no DOM antes de o orquestrador avaliar a função de ativação.
2. Na navegação pelo histórico (`popstate`), o navegador notifica o orquestrador global antes que o ciclo de renderização do componente termine.
3. O orquestrador executa a [[activity-function]], que realiza uma consulta no DOM buscando o container.
4. Como o elemento ainda não havia sido criado pelo React, a consulta retorna `null` (*falsy*).
5. O orquestrador decide que a aplicação não deve ser montada.
6. Em seguida, o componente completa sua renderização e cria o elemento no DOM, porém o orquestrador só reavalia suas aplicações em mudanças de URL ou chamadas explícitas, deixando o container vazio indefinidamente.

## Solução

A resolução consistiu em sincronizar explicitamente a criação do container no DOM com o orquestrador.

Utilizou-se o hook [[useLayoutEffect]] no componente responsável por encapsular a montagem. Dessa forma, assim que o React conclui a mutação do DOM e injeta o container, dispara-se manualmente a reavaliação do orquestrador via função de atualização de ciclo de vida.

```jsx
// Exemplo genérico e ilustrativo
import { useLayoutEffect } from 'react';
import { triggerAppChange } from 'single-spa';

function SubAppHost() {
  useLayoutEffect(() => {
    // Força o orquestrador a reavaliar as activity functions
    // no momento em que o elemento já existe no DOM, antes da pintura
    triggerAppChange();
  }, []);

  return <div id="subapp-container" />;
}

export default SubAppHost;
```

## Por que funciona

O [[useLayoutEffect]] é executado de forma síncrona imediatamente após o React inserir o elemento no DOM e antes de o navegador pintar a tela.

Ao acionar a notificação manual nesse exato momento:
- Uma segunda checagem é forçada no orquestrador.
- Na segunda verificação, o container já existe no DOM.
- A aplicação é montada e exibida sem gerar atrasos visuais ou piscadas de tela (*layout flash*).

## Como evitar

- **Desacoplar ativação do DOM**: Sempre que viável, configure a [[activity-function]] baseando-se estritamente na URL (`location.pathname`), e não na presença de seletores no DOM.
- **Sincronização explícita em nós tardios**: Quando a montagem depender estruturalmente de um container provido por outro framework, garanta que o componente pai notifique o orquestrador imediatamente após a renderização do nó.
- **Atenção às diferenças entre pushState e popstate**: Testar o comportamento da aplicação tanto em transições internas por links quanto na navegação pelos botões de avançar/voltar do navegador.

## Relacionados

- [[race-condition]]
- [[micro-frontends]]
- [[activity-function]]
- [[use-layout-effect]]
