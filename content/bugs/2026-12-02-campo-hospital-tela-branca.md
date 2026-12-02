---
titulo: Tela branca ao apagar o nome do hospital na internação
data: 2026-12-02
area: react
stack:
  - react
  - react-router-dom
tags:
  - error-boundary
  - optional-chaining
conceitos:
  - "[[error-boundary]]"
  - "[[optional-chaining]]"
---

## Sintoma

Na visualização da internação, apagar um caractere no campo Nome do Hospital derruba a tela inteira. Vale tanto para Backspace (no teclado brasileiro a tecla aparece como "Apagar") quanto para Delete. A tela fica branca.

- Só clicar no campo não quebra.
- Qualquer edição que dispare a mudança do valor quebra, inclusive apagar uma letra.

## Contexto

A URL abre a tela de internação. O hospital da internação aparece num campo de busca com seleção. Esse hospital vem de uma API que lista os hospitais do paciente, e por isso o campo também é chamado de prestador.

Quando a internação termina de carregar, já existe um hospital selecionado, com nome e identificador. O campo mostra esse nome.

O mesmo campo de busca é usado na tela de negociação.

## Causa raiz

1. No primeiro Backspace ou Delete, o campo de busca trata a edição de um valor já preenchido como limpeza da seleção e avisa o pai de que a seleção passou a ser nula.
2. O pai grava nulo no lugar do hospital selecionado.
3. No render seguinte, o valor exibido no campo lê o nome desse hospital.
4. A leitura em nulo lança `TypeError: Cannot read properties of null (reading 'name')`.
5. Não há [[error-boundary]] em volta da tela. O React desmonta a árvore e a tela fica branca.

Na negociação, o mesmo campo já lê o nome com [[optional-chaining]] e, se o hospital não existir, mostra texto vazio. Na internação essa proteção não existia. O console aponta a quebra nessa leitura do nome.

## Solução

A correção ficou no campo Nome do Hospital da internação.

- Se a seleção é limpa, o estado volta para um objeto vazio, o mesmo valor inicial.
- O valor exibido lê o nome com acesso opcional e, na ausência do prestador, usa texto vazio.

## Por que funciona

Backspace e Delete passam a apagar só o texto. A tela permanece, a busca abre de novo e, ao escolher outro hospital, o estado recebe o novo prestador. Salvar sem escolher um hospital continua barrado pela validação de "Nome do Hospital", que já exigia o identificador do hospital selecionado.

## Como evitar

- Quando o estado inicial da seleção é um objeto vazio, a limpeza deve repor esse objeto. Gravar nulo faz o render seguinte ler uma propriedade de nulo.
- Exibir o nome com [[optional-chaining]] e fallback de texto vazio, como a tela de negociação já fazia.
- Um [[error-boundary]] na tela conteria a falha num fallback local. A página branca some; a leitura em nulo continua precisando da guarda acima.

## Relacionados

- [[error-boundary]]
- [[optional-chaining]]
