## Visão Geral

Este bot implementa um fluxo de atendimento com menus e transferência para atendente ou corretor, com auditoria, validação e timeout.

## Arquitetura

- Núcleo do fluxo em src/bot/engine.ts
- Orquestração e execução em src/runner.ts
- Serviços integráveis: tickets, mensagens, timer, logger

## Integração com Tickets

Implemente src/services/ticket.ts exportando as funções updateStatus, transferToAgent, transferToBroker conforme seu sistema.

## Integração com Mensageria

Implemente src/services/messaging.ts para enviar mensagens com botões interativos na sua plataforma.

## Timeout e Auditoria

- Chamadas externas (mensagens e tickets) são protegidas por timeout configurável em src/config.ts (guardMs).
- Todas as ações são registradas via logger em src/services/logger.ts.

## Configuração

- Ajuste src/config.ts para textos, botões e agentes.

## Execução

1. npm install
2. npm run dev

## Testes

- npm test
- npm run test:report para gerar reports/TEST-REPORT.md
