import { config } from '../config.js'
import type { Conversation, Outgoing, UserMessage } from '../types.js'

export class BotEngine {
  start(input: { ticketId: string; firstName: string }): { context: Conversation; actions: Outgoing[] } {
    const ctx: Conversation = {
      state: 'MAIN_MENU',
      firstName: input.firstName,
      ticketId: input.ticketId,
      invalidAttempts: 0
    }
    const text = `Olá ${input.firstName}, recebemos seu contato.`
    const actions: Outgoing[] = [
      { kind: 'sendMessage', text, buttons: config.mainMenu.map(b => ({ id: b.id, title: b.title })) }
    ]
    return { context: ctx, actions }
  }

  next(context: Conversation, msg: UserMessage): { context: Conversation; actions: Outgoing[] } {
    if (context.state === 'FINALIZED') {
      return { context, actions: [] }
    }
    if (msg.type === 'button') {
      if (context.state === 'MAIN_MENU') {
        if (msg.id === 'ATENDENTE') {
          context.state = 'AGENT_SUBMENU'
          context.invalidAttempts = 0
          return {
            context,
            actions: [
              {
                kind: 'sendMessage',
                text: `Certo ${context.firstName}, selecione o setor:`,
                buttons: config.sectors.map(s => ({ id: s.id, title: s.title }))
              }
            ]
          }
        }
        if (msg.id === 'VALOR_1' || msg.id === 'VALOR_2' || msg.id === 'VALOR_3') {
          context.state = 'BROKER_MESSAGE'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: `Entendi ${context.firstName}, estamos transferindo para corretor especializado. Tempo médio de espera: ${Math.round(config.waitMs / 1000)} segundos.` },
              { kind: 'wait', ms: config.waitMs },
              { kind: 'transfer', to: { type: 'broker', id: String(msg.id) } },
              { kind: 'setTicketStatus', status: 'aguardando' },
              { kind: 'end' }
            ]
          }
        }
        context.invalidAttempts++
        if (context.invalidAttempts >= config.maxInvalid) {
          context.state = 'FINALIZED'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: 'Opção inválida. Encerrando atendimento.' },
              { kind: 'setTicketStatus', status: 'aguardando' },
              { kind: 'end' }
            ]
          }
        }
        return {
          context,
          actions: [
            {
              kind: 'sendMessage',
              text: 'Opção inválida. Escolha uma das opções.',
              buttons: config.mainMenu.map(b => ({ id: b.id, title: b.title }))
            }
          ]
        }
      }
      if (context.state === 'AGENT_SUBMENU') {
        const sector = config.sectors.find(s => s.id === msg.id)
        if (sector) {
          context.state = 'FINALIZED'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: `Perfeito ${context.firstName}, estamos transferindo seu atendimento para o setor selecionado. Tempo médio de espera: ${Math.round(config.waitMs / 1000)} segundos.` },
              { kind: 'transfer', to: { type: 'agent', id: sector.agentId } },
              { kind: 'setTicketStatus', status: 'aguardando' },
              { kind: 'end' }
            ]
          }
        }
        context.invalidAttempts++
        if (context.invalidAttempts >= config.maxInvalid) {
          context.state = 'FINALIZED'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: 'Opção inválida. Encerrando atendimento.' },
              { kind: 'setTicketStatus', status: 'aguardando' },
              { kind: 'end' }
            ]
          }
        }
        return {
          context,
          actions: [
            {
              kind: 'sendMessage',
              text: 'Seleção inválida. Informe o setor.',
              buttons: config.sectors.map(s => ({ id: s.id, title: s.title }))
            }
          ]
        }
      }
    }
    return { context, actions: [] }
  }
}
