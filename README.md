# Acresenta • Bot de Atendimento

## Visão Geral

Bot de atendimento automatizado com menu inicial, transferência para atendente (setores) ou corretor, auditoria de ações, timeout de segurança e integração desacoplada ao sistema de tickets/mensageria. Inclui testes unitários e um servidor web de demonstração.

## Funcionalidades

- Boas-vindas imediatas com menu interativo de 4 opções (3 valores + falar com atendente)
- Submenu de setores ao escolher “Falar com atendente” (Financeiro, Administrativo, Comercial)
- Transferência automática para atendentes X/Y/Z ou corretores especializados
- Espera exata de 60 segundos antes de transferência a corretor (configurável)
- Atualização do status do ticket para “aguardando” ao finalizar o bot
- Tratamento de inválidos com reintento e encerramento após 3 tentativas
- Auditoria de todas as ações (envio de mensagens, transferências, status, encerramento)
- Timeout de proteção para chamadas externas (mensageria/tickets)

## Arquitetura

- Núcleo do fluxo: [engine.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/bot/engine.ts)
- Orquestração/execução: [runner.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/runner.ts)
- Configuração: [config.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/config.ts)
- Tipos/Contratos: [types.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/types.ts)
- Serviços (adapters):
  - Mensageria: [messaging.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/messaging.ts)
  - Tickets: [ticket.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/ticket.ts)
  - Timer: [timer.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/timer.ts)
  - Logger: [logger.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/logger.ts)
- Servidor web de teste: [server.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/web/server.ts)
- Demonstração CLI: [index.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/index.ts)

Fluxo principal:
1. start() envia boas-vindas + botões
2. next() processa seleção do usuário
3. runner.execute() aplica ações (mensagens, transferências, status, espera, fim)

## Instalação

Pré-requisitos: Node.js LTS e npm.

```bash
npm install
```

## Comandos

- Desenvolvimento (CLI): `npm run dev`
- Demonstração corretor (espera padrão): `npm run dev:broker`
- Demonstração corretor rápida (override 5s): `npm run dev:broker:fast`
- Servidor web local: `npm run dev:web` (abre http://localhost:3000)
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Testes: `npm test`
- Relatório de testes: `npm run test:report` (gera reports/TEST-REPORT.md)

## Configuração

- Ajuste textos, botões, agentes e parâmetros em [config.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/config.ts)
  - `mainMenu` e `sectors` (X/Y/Z)
  - `waitMs`: padrão 60000 (sobreposto por `WAIT_MS_OVERRIDE`)
  - `guardMs`: timeout de proteção para chamadas externas (padrão 5000ms)
  - `maxInvalid`: limite de tentativas inválidas (padrão 3)
- Manual dos atendentes: [CONFIG-AGENTES.md](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/docs/CONFIG-AGENTES.md) e [ATENDENTES.md](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/docs/ATENDENTES.md)

### Variáveis de Ambiente

- `WAIT_MS_OVERRIDE`: sobrescreve a espera para o fluxo do corretor (ms)
- `DEMO_BROKER=1`: ativa cenário de corretor no demo CLI
- `PORT`: porta do servidor web (padrão 3000)

## Integração com Sistema de Tickets

Implemente as funções em [ticket.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/ticket.ts):
- `updateStatus(ticketId, status)`
- `transferToAgent(ticketId, agentId)`
- `transferToBroker(ticketId, brokerId)`

Boas práticas:
- Mapear X/Y/Z para IDs reais do seu sistema
- Garantir idempotência e tratamento de erros (timeouts/logs)

## Integração de Mensageria

Adapte [messaging.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/messaging.ts) para sua plataforma (WhatsApp API, Telegram, Webchat):
- `send(ticketId, { text, buttons })` deve enviar a mensagem e renderizar botões
- Evento de clique deve retornar `id` do botão ao motor (rota /button no web ou via sua plataforma)

## Servidor Web de Teste

Rotas principais em [server.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/web/server.ts):
- `POST /activate` → ativa o fluxo (JSON: `{ kind: 'agent'|'broker', firstName?: string, ticketId?: string }`)
- `POST /button` → envia seleção (JSON: `{ ticketId: string, id: string }`)
- `GET /events?ticketId=...` → polling de mensagens, status e transferências

A página HTML já inclusa permite testar menus, botões e ver transferências/status.

## Testes e Critérios de Sucesso

- Testes unitários: [engine.spec.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/tests/engine.spec.ts)
- Cobrem: boas-vindas/menu, atendente/setor, corretor/espera exata, inválidos/encerramento
- Critérios:
  - Resposta instantânea ao ativar
  - Transferências corretas e atualização do status para “aguardando”
  - Espera de 60s exata para corretor (ou override controlado)
  - Logs de auditoria consistentes

## Segurança e Logs

- Logger estruturado: [logger.ts](file:///c:/Users/gusta/Desktop/Trampo/Chatbot%20Acresenta/src/services/logger.ts) (pino + pino-pretty)
- Não incluir segredos no repositório; usar variáveis de ambiente
- Timeouts (`guardMs`) previnem travamentos em integrações externas

## Troubleshooting

- “node/npm não encontrados”: instale Node.js LTS e verifique o PATH
- Erros de ESM/Jest: manter `module: NodeNext` e preset `ts-jest/presets/default-esm`
- Tempo de espera em desenvolvimento: use `WAIT_MS_OVERRIDE` para reduzir

## Licença

Uso interno Acresenta. Ajuste conforme a política da empresa.
