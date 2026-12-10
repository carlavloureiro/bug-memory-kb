# Base de conhecimento de bugs front-end

Este repositório é minha biblioteca pessoal de bugs resolvidos.
Notas em Markdown, navegadas pelo Obsidian.
Este projeto será publicado, então tudo que for escrito aqui é público.

O sistema de agentes transforma experiência de trabalho em conhecimento
público, sem vazar dados privados. Quem lê é um estudante ou um
desenvolvedor júnior. A pessoa quer ver um conceito de programação, ou
um recurso específico, aplicado num problema real. A pergunta que o
relato precisa responder é: onde isso se usa, e como reconhecer, dentro
de um contexto, a hora certa de aplicar.

## Regras gerais
- Idioma: português. Termos técnicos ficam em inglês (ex.: stacking context).
- Nomes de arquivo em kebab-case, sem acentos.
- Bugs ficam em `bugs/`, nomeados `AAAA-MM-DD-slug-curto.md`.
- Conceitos ficam em `conceitos/`, nomeados pelo termo (ex.: `stacking-context.md`).
- Links usam o formato `[[nome-do-arquivo]]`.

## Tom do relato (regra obrigatória)
- Escreva para quem nunca viu o sistema. Não use o nome de uma tela,
  de um fluxo ou o jargão interno como se o leitor já soubesse o que é.
- Na primeira menção, descreva a cena em linguagem comum: o que a
  pessoa vê na tela e o que ela tenta fazer. Se um termo do domínio
  ainda ajudar, explique o que ele é antes de usá-lo de novo.
- Mantenha o caso real. Não transforme o relato num tutorial genérico
  nem invente um cenário diferente do que aconteceu.
- Deixe visível o momento em que o conceito entra. No Contexto, a tela
  como a pessoa a vê. Na Causa raiz e em Como evitar, o ponto da
  interface em que aquele recurso era a ferramenta certa.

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
  que eu não forneci. Isso vale para causa raiz, solução, stack, data,
  versões e qualquer outro campo do template.
- Se algo estiver faltando ou ambíguo, pergunte antes de escrever a nota.
- Faça todas as perguntas necessárias de uma vez, em lista curta,
  em vez de uma por mensagem.
- Só deixe um campo vazio ou como "não informado" se eu disser
  explicitamente que não sei ou que não importa.

## Projeto
- O nome do projeto nunca aparece nos relatos.
- Nunca pergunte o nome do projeto.
- Não inclua o campo `projeto` no cabeçalho nem mencione o projeto no
  texto da nota.
- Não deduza o projeto pelo nome da pasta, pelo código ou por bugs
  anteriores.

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

## Agent skills

### Índice de busca semântica

Após salvar, editar ou remover uma nota de bug em `content/bugs/`, execute `npm run embeddings:generate` dentro de `ui/` para atualizar `ui/public/data/embeddings.json` de forma incremental e inclua o arquivo atualizado no commit/PR. Para validar sincronia antes de abrir PR, execute `npm run embeddings:check` em `ui/`.

### Issue tracker

Issues and specs are tracked as local markdown files under `.scratch/`. See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context layout (`GLOSSARY.md` and `docs/adr/` at the repo root). See `docs/agents/domain.md`.
