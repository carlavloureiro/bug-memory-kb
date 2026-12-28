# Date-only form

A *date-only form* é a data ISO 8601 só com ano, mês e dia, no formato `YYYY-MM-DD`. Não há hora nem fuso na string. O dia do calendário já está escrito nela.

## No JavaScript

`new Date("2026-12-15")` e `Date.parse` leem essa forma como meia-noite em UTC. O instante é 15/12 às 00:00 no tempo universal, em qualquer máquina.

`toLocaleDateString` formata esse instante no fuso da máquina. Num fuso atrás de UTC, meia-noite UTC cai na noite do dia anterior. Em `America/Sao_Paulo` (UTC−3), `2026-12-15` às 00:00 UTC é 14/12 às 21:00. O número do dia e o dia da semana recuam um.

Uma string que já traz hora, sem offset, é outra forma. `2026-12-15T14:30:00` é horário local. O horário marcado permanece.

Dia e mês precisam de dois dígitos. `2026-12-5` não é uma *date-only form* válida.

## Quando a tela precisa do dia civil

O dia que a string já nomeia sai do construtor com componentes: `new Date(ano, mêsIndex, dia)`. Esse instante é meia-noite no fuso local. O mês desse construtor começa em zero: janeiro é 0, dezembro é 11.

Essa leitura serve ao ponto que exibe o dia escrito na string, como o texto da data e o dia em que um calendário abre. Um valor que já traz hora segue no `new Date` da string inteira.

## O sinal

O título da data está um dia atrás, e a lista que consulta a string original continua no dia certo. A string chegou certa. A leitura tratou o dia como meia-noite UTC.
