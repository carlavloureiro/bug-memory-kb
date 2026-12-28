---
titulo: Calendário da página inicial mostra o dia anterior
data: 2026-12-15
area: js
stack:
  - javascript
  - react
tags:
  - date-only-form
  - timezone
  - calendario
conceitos:
  - "[[date-only-form]]"
---

## Sintoma

Na página inicial, o bloco da data mostra o dia anterior ao de hoje. Em 15 de dezembro de 2026, uma terça-feira, o bloco exibia **14 SEG DEZ**: dia 14, segunda-feira, dezembro. O dia certo seria 15, terça (TER).

- A lista do que está marcado para o dia continuava em 15 de dezembro.
- O calendário do mês abria já no dia 14.

## Contexto

A página inicial mostra a data de hoje em destaque — o número do dia, o dia da semana abreviado e o mês — e um calendário do mês. Abaixo fica a agenda, a lista do que está marcado para aquela data.

O dia é montado no horário local da máquina. Ano, mês e dia saem da data de hoje e viram a string `2026-12-15`. Essa string segue para a página inicial.

Dois pontos leem essa string criando uma data do JavaScript a partir dela. O texto do bloco formata o dia da semana e o dia do mês com `toLocaleDateString('pt-BR')`. O calendário do mês também cria uma data a partir da mesma string e abre já nesse dia.

A busca da agenda usa a string original, `2026-12-15`. O título fica no dia anterior e a lista continua no dia certo.

## Causa raiz

Uma string só com ano, mês e dia, no formato `YYYY-MM-DD`, é uma [[date-only-form]]. No JavaScript, `new Date` lê essa forma como meia-noite em UTC.

`toLocaleDateString('pt-BR')` converte esse instante para o fuso da máquina. Em Brasília (`America/Sao_Paulo`, UTC−3), 15/12 às 00:00 UTC é 14/12 às 21:00. O dia do calendário recua um. O dia 15 vira 14, e terça (TER) vira segunda (SEG).

Esse é o momento da [[date-only-form]]: o bloco e o calendário precisavam do dia civil que a string já trazia, e leram um instante UTC. A string `2026-12-15` estava certa. O deslocamento está na leitura.

O mesmo deslocamento pode aparecer num dia de 1 a 9 escrito sem zero à esquerda, como `2026-12-5`, porque isso não é uma data ISO válida. O que a tela mostrou neste caso foi o fuso.

## Solução

A leitura de `YYYY-MM-DD` passou a tratar a string como data local.

- A leitura reconhece a string que traz só a data, separa ano, mês e dia, e monta a data com o construtor de componentes locais. O instante fica na meia-noite do fuso da máquina.
- O bloco da data usa essa leitura, e o cabeçalho passa a mostrar **15 TER DEZ**.
- O calendário usa a mesma leitura e abre no dia 15.
- Uma data que já traz hora, como `2026-12-15T14:30:00`, continua no `new Date` da string inteira. O horário do evento permanece.
- A agenda segue consultando a string original, `2026-12-15`.

## Por que funciona

`new Date(ano, mêsIndex, dia)` é meia-noite no fuso local. `new Date("2026-12-15")` é meia-noite UTC. No fuso de Brasília, meia-noite UTC do dia 15 é a noite do dia 14. Meia-noite local continua no dia 15, então o dia da semana e o número do dia batem com a string. No construtor, o mês começa em zero: dezembro é 11.

No fuso de Brasília, `2026-12-15` lida como UTC formata SEG, 14 DE DEZ. Lida como data local, formata TER, 15 DE DEZ, às 00:00. Uma data com hora, `2026-12-15T14:30:00`, continua TER, 15 DE DEZ às 14:30. Um dia sem zero à esquerda, `2026-12-5`, formata SÁB, 05 DE DEZ.

O bundle recompilou. A aba aberta estava na tela de login, então o bloco da página inicial em si não foi conferido na tela.

## Como evitar

- Quando o bloco da data ou o calendário precisam do dia civil de uma string `YYYY-MM-DD`, leia essa string como meia-noite local, com ano, mês e dia. `new Date` na forma só com a data é meia-noite UTC, e em UTC−3 o cabeçalho recua um dia. No construtor de componentes, o mês começa em zero.
- Use a mesma leitura em todo ponto que interpreta essa string para exibir um dia. O bloco e o calendário divergem se um deles continuar no parse UTC.
- Reserve essa leitura para a string que traz só o dia. Um valor que já traz hora segue no `new Date` da string inteira, e o horário do evento permanece.
- Escreva o dia com dois dígitos. De 1 a 9, sem o zero, a string deixa de ser uma data ISO válida e pode cair no mesmo deslocamento.
- O sinal na tela: o título está um dia atrás e a lista da agenda, que usa a string original, continua no dia certo.

## Relacionados

- [[date-only-form]]
