# Race Condition

Uma *race condition* (condição de corrida) ocorre quando o comportamento ou o resultado de um sistema depende da ordem ou do *timing* relativo de eventos concorrentes ou assíncronos não controlados.

## No Front-end

Em aplicações front-end modernas, *race conditions* costumam surgir entre:
- Respostas de requisições assíncronas concorrentes (ex.: buscas rápidas por digitação onde a primeira requisição responde depois da segunda).
- Eventos de roteamento e renderização de componentes (ex.: `popstate` vs renderização do React).
- Mutações no DOM e consultas externas (ex.: uma biblioteca externa buscando um container que o React ainda não montou).

## Características

- **Intermitência**: O bug nem sempre acontece em todos os computadores ou redes, variando conforme a velocidade de processamento, taxa de atualização do monitor ou latência.
- **Dificuldade de reprodução**: Pode se manifestar apenas em fluxos específicos (como usar o botão "Voltar" do navegador em vez de cliques em links internos).

## Estratégias de Mitigação

- **Sincronização explícita**: Emitir sinais ou chamadas de atualização logo após a conclusão da etapa crítica.
- **Cancelamento**: Descartar resultados de ações ou requisições anteriores obsoletas (ex.: `AbortController`).
- **Arquitetura desacoplada do DOM**: Evitar que orquestradores dependam da existência física de nós no DOM para tomada de decisões.
