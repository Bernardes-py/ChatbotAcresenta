export type MenuOptionId =
  | 'VALOR_1'
  | 'VALOR_2'
  | 'VALOR_3'
  | 'ATENDENTE'
  | 'AGENDAR'
  | 'FALAR_CORRETOR'
  | 'OUTRAS_OPCOES'

export type SectorId = 'FINANCEIRO' | 'COMERCIAL' | 'ADMINISTRATIVO'
export type ScheduleOptionId = 'HORARIO_1' | 'HORARIO_2' | 'HORARIO_3'

export type BotState =
  | 'INIT'
  | 'CRM_MENU'
  | 'MAIN_MENU'
  | 'AGENT_SUBMENU'
  | 'CRM_BAIRRO'
  | 'SCHEDULE_MENU'
  | 'BROKER_MESSAGE'
  | 'WAITING_BROKER'
  | 'FINALIZED'

export type UserMessage =
  | { type: 'activate'; ticketId: string; firstName: string; source?: 'crm' | 'default' }
  | { type: 'button'; id: MenuOptionId | SectorId | ScheduleOptionId }
  | { type: 'text'; text: string }

export type Button = { id: string; title: string }

export type Outgoing =
  | { kind: 'sendMessage'; text: string; buttons?: Button[] }
  | { kind: 'transfer'; to: { type: 'agent' | 'broker'; id: string } }
  | { kind: 'setTicketStatus'; status: 'aguardando' | 'em_andamento' | 'fechado' }
  | { kind: 'wait'; ms: number }
  | { kind: 'end' }

export type Conversation = {
  state: BotState
  firstName: string
  ticketId: string
  invalidAttempts: number
  source: 'crm' | 'default'
  bairro?: string
  schedule?: ScheduleOptionId
}

export type TicketService = {
  updateStatus: (ticketId: string, status: 'aguardando' | 'em_andamento' | 'fechado') => Promise<void>
  transferToAgent: (ticketId: string, agentId: string) => Promise<void>
  transferToBroker: (ticketId: string, brokerId: string) => Promise<void>
}

export type MessagingService = {
  send: (ticketId: string, payload: { text: string; buttons?: Button[] }) => Promise<void>
}

export type Timer = {
  wait: (ms: number) => Promise<void>
}

export type Logger = {
  audit: (entry: Record<string, any>) => void
  error: (entry: Record<string, any>) => void
}
