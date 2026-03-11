export const config = {
  mainMenu: [
    { id: 'VALOR_1', title: 'Até R$ 150.000' },
    { id: 'VALOR_2', title: 'R$ 150.001 a R$ 300.000' },
    { id: 'VALOR_3', title: 'Acima de R$ 300.000' },
    { id: 'ATENDENTE', title: 'Falar com atendente' }
  ],
  sectors: [
    { id: 'FINANCEIRO', title: 'Financeiro', agentId: 'X' },
    { id: 'COMERCIAL', title: 'Comercial', agentId: 'Y' },
    { id: 'ADMINISTRATIVO', title: 'Administrativo', agentId: 'Z' }
  ],
  waitMs: Number(process.env.WAIT_MS_OVERRIDE ?? 60000),
  maxInvalid: 3,
  guardMs: 5000
} as const
