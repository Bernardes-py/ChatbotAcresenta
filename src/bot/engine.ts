import { config } from '../config.js'
import type { Conversation, Outgoing, UserMessage } from '../types.js'

export class BotEngine {
  start(input: { ticketId: string; firstName: string; source?: 'crm' | 'default' }): { context: Conversation; actions: Outgoing[] } {
    const source = input.source ?? 'default'
    const ctx: Conversation = {
      state: source === 'crm' ? 'CRM_MENU' : 'MAIN_MENU',
      firstName: input.firstName,
      ticketId: input.ticketId,
      invalidAttempts: 0,
      source
    }
    const actions: Outgoing[] = source === 'crm'
      ? [
          {
            kind: 'sendMessage',
            text: `Olá ${input.firstName}, tudo bem? Você fez uma consulta neste imóvel.`,
            buttons: config.crmMenu.map(b => ({ id: b.id, title: b.title }))
          }
        ]
      : [
          {
            kind: 'sendMessage',
            text: `Olá ${input.firstName}, recebemos seu contato.`,
            buttons: config.mainMenu.map(b => ({ id: b.id, title: b.title }))
          }
        ]
    return { context: ctx, actions }
  }

  next(context: Conversation, msg: UserMessage): { context: Conversation; actions: Outgoing[] } {
    if (context.state === 'FINALIZED') {
      return { context, actions: [] }
    }
    if (msg.type === 'text' && context.state === 'CRM_BAIRRO') {
      const bairro = msg.text.trim()
      if (!bairro) {
        context.invalidAttempts++
        if (context.invalidAttempts >= config.maxInvalid) {
          context.state = 'FINALIZED'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: 'Entrada inválida. Encerrando atendimento.' },
              { kind: 'setTicketStatus', status: 'aguardando' },
              { kind: 'end' }
            ]
          }
        }
        return {
          context,
          actions: [
            { kind: 'sendMessage', text: 'Informe um bairro ou região para prosseguir.' }
          ]
        }
      }
      context.bairro = bairro
      context.state = 'MAIN_MENU'
      context.invalidAttempts = 0
      return {
        context,
        actions: [
          {
            kind: 'sendMessage',
            text: `Perfeito ${context.firstName}. Bairro/região: ${bairro}. Qual faixa de valores você procura?`,
            buttons: config.mainMenu.filter(x => x.id !== 'ATENDENTE').map(b => ({ id: b.id, title: b.title }))
          }
        ]
      }
    }
    if (msg.type === 'button') {
      if (context.state === 'CRM_MENU') {
        if (msg.id === 'AGENDAR') {
          context.state = 'SCHEDULE_MENU'
          context.invalidAttempts = 0
          return {
            context,
            actions: [
              {
                kind: 'sendMessage',
                text: `Certo ${context.firstName}. Qual horário você prefere?`,
                buttons: config.scheduleSlots.map(s => ({ id: s.id, title: s.title }))
              }
            ]
          }
        }
        if (msg.id === 'FALAR_CORRETOR') {
          context.state = 'BROKER_MESSAGE'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: `Perfeito ${context.firstName}, estamos transferindo para um corretor. Tempo médio de espera: ${Math.round(config.waitMs / 1000)} segundos.` },
              { kind: 'wait', ms: config.waitMs },
              { kind: 'transfer', to: { type: 'broker', id: 'CRM' } },
              { kind: 'setTicketStatus', status: 'aguardando' },
              { kind: 'end' }
            ]
          }
        }
        if (msg.id === 'OUTRAS_OPCOES') {
          context.state = 'CRM_BAIRRO'
          context.invalidAttempts = 0
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: `Certo ${context.firstName}. Qual bairro ou região você procura?` }
            ]
          }
        }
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
              buttons: config.crmMenu.map(b => ({ id: b.id, title: b.title }))
            }
          ]
        }
      }
      if (context.state === 'SCHEDULE_MENU') {
        const slot = config.scheduleSlots.find(s => s.id === msg.id)
        if (slot) {
          context.schedule = slot.id
          context.state = 'FINALIZED'
          return {
            context,
            actions: [
              { kind: 'sendMessage', text: `Obrigado ${context.firstName}. Solicitação de agendamento recebida para ${slot.title}. Um corretor vai confirmar com você.` },
              { kind: 'transfer', to: { type: 'broker', id: 'AGENDAR' } },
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
              text: 'Seleção inválida. Escolha um horário.',
              buttons: config.scheduleSlots.map(s => ({ id: s.id, title: s.title }))
            }
          ]
        }
      }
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
