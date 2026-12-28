---
titulo: Alteração de status de usuário sobrescrita ao salvar cadastro
data: 2026-12-03
area: js
stack:
  - javascript
  - axios
  - promises
  - try/catch
tags:
  - race-condition
  - async-await
  - promises
  - optional-chaining
  - formulario
conceitos:
  - "[[race-condition]]"
  - "[[async-await]]"
  - "[[promises]]"
  - "[[optional-chaining]]"
---

## Sintoma

Ao abrir o cadastro de um usuário já existente, alterar seu status (desativando quem estava ativo, ou reativando quem estava inativo) e clicar no botão **Salvar**, a tela exibia a mensagem de sucesso normalmente. Porém, ao reabrir o cadastro em seguida, o status continuava exatamente como estava antes da edição.

- O problema acontecia nos dois sentidos: tanto de ativo para inativo quanto de inativo para ativo.
- Os demais campos editados no formulário continuavam funcionando, mas a troca de status era perdida silenciosamente.
- Nenhuma mensagem de erro aparecia na interface quando isso ocorria.

## Contexto

A tela exibe o cadastro de um usuário já existente em modo editável. Junto aos campos tradicionais do formulário — como perfil de acesso, telefone e horários permitidos — há um interruptor para ativar ou desativar aquele usuário.

Quando a pessoa clica em **Salvar**, o front-end não envia uma única requisição para o servidor. Ele executa duas operações distintas:

1. Se o valor atual do interruptor estiver diferente do status com que a tela abriu, envia uma requisição específica apenas para ativar ou desativar o usuário.
2. Envia uma segunda requisição para salvar os demais dados do formulário. No back-end, porém, essa segunda operação não altera apenas os campos editados: ela lê o registro do usuário no banco de dados e regrava o cadastro inteiro, incluindo o campo de status que encontrou nessa leitura.

## Causa raiz

Havia uma [[race-condition]] provocada pelo disparo paralelo de duas [[promises]] sem controle de ordem:

1. Ao clicar em **Salvar**, a função de envio disparava a requisição de troca de status sem aguardá-la e, imediatamente na linha seguinte, disparava a requisição de atualização completa do cadastro.
2. Além de não esperar a conclusão, a chamada de troca de status descartava o próprio retorno com um encadeamento vazio, ignorando se a operação tinha dado certo, falhado na validação ou sofrido erro de rede.
3. Como as duas requisições corriam ao mesmo tempo pela rede, a ordem de execução no servidor variava. A troca de status até chegava a alterar o usuário no banco, mas a requisição de atualização do formulário já tinha lido o cadastro com o status antigo e terminava por último, regravando o registro inteiro com o valor anterior.
4. Como a segunda requisição concluía sem erros de validação para os demais campos, a tela exibia sucesso ao usuário, escondendo que a troca de status havia sido desfeita.

Esse é o momento em que a noção de [[promises]] concorrentes mostra o risco: disparar duas operações assíncronas independentes sobre o mesmo registro faz o resultado final depender da latência de cada requisição, e ignorar o retorno da primeira impede qualquer feedback de erro.

## Solução

A correção substituiu o disparo simultâneo pela execução sequencial com [[async-await]] e tratamento explícito de erros e validações:

- **Aguardar a troca de status antes de atualizar o cadastro**: Quando há mudança no interruptor, a função de salvamento agora espera com `await` a resposta da chamada de ativação ou desativação antes de prosseguir.
- **Interromper em caso de erro ou validação**: Se a API recusar a troca de status na validação — verificada com [[optional-chaining]] ao ler as propriedades da resposta — ou se ocorrer erro de comunicação, a execução é interrompida imediatamente. A atualização do restante do cadastro não chega a ser chamada, e a mensagem de erro retornada pela API é exibida na tela.
- **Atualizar o restante do cadastro apenas após o novo status existir**: Só depois que a troca de status é confirmada é que a requisição de atualização do formulário é disparada (dentro de um bloco `try/catch`), lendo o registro já com o status novo e exibindo erro se houver falha de comunicação ou erros de validação.
- **Padronizar o cadastro de novo usuário**: O fluxo de criação de usuário novo, que não possui etapa prévia de troca de status, também foi migrado para o mesmo padrão com `async/await` e `try/catch`, aguardando a resposta e exibindo erro em caso de falha.

Abaixo está um exemplo fictício e ilustrativo do padrão aplicado (com nomes e estrutura inventados, sem relação com o código real):

```javascript
// Exemplo fictício e ilustrativo
async function salvarPedido(pedidoId, novoNivel, dadosEntrega) {
  try {
    const etapaNivel = await apiPedidos.atualizarNivel(pedidoId, novoNivel);

    if (!etapaNivel?.sucesso) {
      mostrarMensagemErro(etapaNivel?.mensagem);
      return;
    }

    const etapaEntrega = await apiPedidos.atualizarEntrega(pedidoId, dadosEntrega);

    if (!etapaEntrega?.sucesso) {
      mostrarMensagemErro(etapaEntrega?.mensagem);
      return;
    }

    mostrarMensagemSucesso();
  } catch (erro) {
    mostrarMensagemErro(erro?.response?.data?.mensagem);
  }
}
```

## Por que funciona

O `await` pausa o fluxo da função de salvamento até que a requisição de ativar ou desativar termine no servidor e devolva sua resposta. Com isso:

- Se a mudança de status falhar (seja por regra de negócio da API ou por erro de rede), a segunda requisição nunca é enviada e o usuário vê o erro real na tela.
- Se a mudança de status for aceita, o registro no banco já está atualizado antes mesmo de a segunda requisição começar. Quando a atualização completa lê o usuário para regravar os demais campos, ela já encontra o status novo e o preserva.

## Como evitar

- **Ordenar operações dependentes no mesmo registro**: Sempre que uma ação de salvar disparar mais de uma requisição que altera ou lê e regrava o mesmo recurso, execute-as em sequência com [[async-await]] em vez de disparar [[promises]] em paralelo.
- **Nunca ignorar retornos de *Promises***: Evite encadeamentos vazios que descartam respostas ou erros; trate falhas de rede com `try/catch` e valide o retorno da API antes de continuar o fluxo.
- **Proteger leituras de resposta da API**: Use [[optional-chaining]] ao acessar campos aninhados de validação ou mensagens de erro, garantindo que respostas inesperadas não quebrem a rotina de tratamento.
- **Observar o sinal de alerta**: Sempre que uma tela mostrar mensagem de sucesso mas um campo específico "voltar atrás" ao recarregar, suspeite de [[race-condition]] entre requisições ou de sobrescrita parcial no back-end.

## Relacionados

- [[race-condition]]
- [[async-await]]
- [[promises]]
- [[optional-chaining]]
