# Base de conhecimento de bugs front-end

Este repositório é minha biblioteca pessoal de bugs resolvidos.
Notas em Markdown, navegadas pelo Obsidian.
Este projeto será publicado, então tudo que for escrito aqui é público.

## Regras gerais
- Idioma: português. Termos técnicos ficam em inglês (ex.: stacking context).
- Nomes de arquivo em kebab-case, sem acentos.
- Bugs ficam em `bugs/`, nomeados `AAAA-MM-DD-slug-curto.md`.
- Conceitos ficam em `conceitos/`, nomeados pelo termo (ex.: `stacking-context.md`).
- Links usam o formato `[[nome-do-arquivo]]`.

## Privacidade e código (regra obrigatória)
- Nunca registre código real do projeto ou da empresa, mesmo que eu
  cole o código no meu relato. Nenhum trecho, nem parcial.
- Também não registre nada que identifique a empresa ou o sistema:
  nomes reais de funções, variáveis, componentes, classes, arquivos,
  rotas, endpoints, URLs, chaves, tokens, nomes de clientes e de
  sistemas internos.
- Quando o relato envolver código, explique em prosa, de forma genérica,
  o que ele faz. Exemplo: "um componente de modal renderizado dentro de
  um container com `position: relative`", e não o código em si.
- Não inclua blocos de código nas notas. Se um exemplo ajudar a
  entender o conceito, pergunte antes se eu quero um exemplo fictício.
  Só crie se eu aprovar, com nomes neutros e inventados, sem se basear
  na estrutura do código real.
- Se tiver dúvida se uma informação é sensível, pergunte antes de escrever.

## Quando faltar informação (regra obrigatória)
- Nunca suponha, invente ou preencha por conta própria uma informação
  que eu não forneci. Isso vale para projeto, causa raiz, solução,
  stack, data, versões e qualquer outro campo do template.
- Se algo estiver faltando ou ambíguo, pergunte antes de escrever a nota.
- Faça todas as perguntas necessárias de uma vez, em lista curta,
  em vez de uma por mensagem.
- Só deixe um campo vazio ou como "não informado" se eu disser
  explicitamente que não sei ou que não importa.

## Projeto
- Todo bug deve registrar o projeto em que foi encontrado, no campo
  `projeto` do cabeçalho.
- Se eu não disser o projeto, pergunte. Não deduza pelo nome da pasta,
  pelo código ou por bugs anteriores.
- Use o nome do projeto exatamente como eu informar.
- Reutilize o nome exato de projetos já registrados em `bugs/`
  (liste os existentes antes de perguntar, e me ofereça as opções).
  Só crie um nome novo se eu confirmar que é um projeto novo.

## Vocabulário controlado (regra mais importante)
Antes de criar qualquer conceito, liste `conceitos/` e reutilize o
existente. Só crie um conceito novo se realmente não houver equivalente.
Nunca crie variações do mesmo termo.

## Template de bug
---
titulo:
data:
area: (css | react | js | acessibilidade | build | outro)
stack: []
tags: []
conceitos: []
---

## Sintoma
## Contexto
## Causa raiz
## Solução
(descrição em texto, sem código real)
## Por que funciona
## Como evitar
## Relacionados