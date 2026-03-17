export const config = {
  crmMenu: [
    { id: 'AGENDAR', title: 'Agendar' },
    { id: 'FALAR_CORRETOR', title: 'Falar com corretor' },
    { id: 'OUTRAS_OPCOES', title: 'Enviar outras opções' },
    { id: 'ATENDENTE', title: 'Falar com atendente' }
  ],
  scheduleSlots: [
    { id: 'HORARIO_1', title: '09:00' },
    { id: 'HORARIO_2', title: '14:00' },
    { id: 'HORARIO_3', title: '18:00' }
  ],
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
