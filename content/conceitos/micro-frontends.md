# Micro-frontends

Micro-frontends é um padrão arquitetural no qual uma aplicação web completa (geralmente uma SPA) é dividida em submódulos ou aplicações menores e independentes que operam juntas no navegador.

## Vantagens

- **Deploy independente**: Diferentes equipes podem implantar partes do sistema de forma isolada.
- **Autonomia técnica**: Possibilidade de usar diferentes frameworks ou versões de bibliotecas em cada módulo.
- **Isolamento de escopo**: Falhas em um micro-frontend isolado não precisam necessariamente quebrar a aplicação inteira.

## Desafios

- **Coordenação de ciclo de vida**: Controlar quando cada aplicação é baixada (*load*), inicializada (*bootstrap*), montada (*mount*) e desmontada (*unmount*).
- **Compartilhamento de DOM**: Garantir que as aplicações montem nos containers corretos sem colisão.
- **Roteamento compartilhado**: Sincronizar o roteador global (ou orquestrador) com os roteadores internos de cada subaplicação.

## Orquestradores comuns

- **single-spa**: Framework clássico de orquestração via *activity functions* e ciclo de vida de aplicações.
- **Module Federation (Webpack)**: Compartilhamento dinâmico de módulos em tempo de execução.
