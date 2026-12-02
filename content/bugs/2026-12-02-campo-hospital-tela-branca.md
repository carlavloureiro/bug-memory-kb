---
titulo: Tela branca ao apagar o nome do hospital já selecionado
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

A tela abre um registro que já existe. No formulário, o campo Nome do Hospital mostra o hospital que já estava escolhido. Apagar um caractere nesse campo derruba a tela inteira. Vale tanto para Backspace (no teclado brasileiro a tecla aparece como "Apagar") quanto para Delete. A tela fica branca.

- Só clicar no campo não quebra.
- Qualquer edição que altere o texto quebra, inclusive apagar uma letra.

## Contexto

O registro é uma internação hospitalar, a estadia de um paciente num hospital. A pessoa não está diante de um formulário vazio. A URL abre a tela já em visualização, com os dados carregados.

O hospital aparece num campo de busca com seleção. Ele vem de uma API que lista os hospitais daquele paciente. No dia a dia, esse hospital também é chamado de prestador. Para acompanhar o bug, basta tratá-lo como o item já selecionado no campo: ele tem nome e identificador, e o campo mostra o nome.

Outra tela do mesmo sistema reutiliza esse campo de busca. Lá, o nome já era lido de um jeito que continua funcionando quando o hospital não está presente.

## Causa raiz

No primeiro Backspace ou Delete, o campo de busca trata a edição de um valor já preenchido como limpeza da seleção e avisa a tela de que o hospital selecionado passou a ser nulo. A tela grava nulo no lugar do hospital.

No render seguinte, o texto do campo precisa do nome e lê essa propriedade direto. Esse é o momento do [[optional-chaining]]: a leitura acontece durante o render, e o dado pode ter acabado de virar nulo. Sem a guarda, a leitura lança `TypeError: Cannot read properties of null (reading 'name')`.

Não há um [[error-boundary]] em volta da tela. Esse é o momento dele: uma exceção no render de um campo não deveria apagar a página. O React desmonta a árvore inteira e a tela fica branca. O *error boundary* conteria a falha num aviso local. Ele não corrige a leitura em nulo.

Na outra tela que usa o mesmo campo, o nome já era lido com [[optional-chaining]] e, se o hospital não existisse, o campo mostrava texto vazio. Nesta tela essa proteção não existia. O console aponta a quebra nessa leitura do nome.

## Solução

A correção ficou na tela que exibe o campo Nome do Hospital.

- Se a seleção é limpa, o estado volta para um objeto vazio, o mesmo valor com que a tela começa.
- O valor exibido lê o nome com acesso opcional. Se o hospital não estiver lá, o campo fica com texto vazio.

## Por que funciona

Backspace e Delete passam a apagar só o texto. A tela permanece, a busca abre de novo e, ao escolher outro hospital, o estado recebe esse hospital. Salvar sem escolher um hospital continua barrado pela validação do próprio campo Nome do Hospital, que já exigia o identificador do hospital selecionado.

## Como evitar

- Se o estado inicial da seleção é um objeto vazio, limpar a seleção deve repor esse objeto. Gravar nulo faz o render seguinte ler uma propriedade de nulo.
- Use [[optional-chaining]], com um texto vazio de reserva, quando o render lê uma propriedade de um dado que o campo pode apagar no meio da edição. Era o que a outra tela já fazia.
- Um [[error-boundary]] em volta da tela serve para quando uma exceção no render não pode virar página branca. A falha fica num aviso local. A leitura em nulo continua precisando da guarda acima.

## Relacionados

- [[error-boundary]]
- [[optional-chaining]]
