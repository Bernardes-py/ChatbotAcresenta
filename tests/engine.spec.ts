import { BotEngine } from '../src/bot/engine'
import { config } from '../src/config'

describe('BotEngine', () => {
  test('boas-vindas e menu inicial', () => {
    const engine = new BotEngine()
    const { context, actions } = engine.start({ ticketId: 'T', firstName: 'A', source: 'default' })
    expect(context.state).toBe('MAIN_MENU')
    const a0 = actions[0]
    expect(a0.kind).toBe('sendMessage')
    if (a0.kind === 'sendMessage') {
      expect(a0.buttons?.length).toBe(4)
    }
  })

  test('boas-vindas CRM e menu CRM', () => {
    const engine = new BotEngine()
    const { context, actions } = engine.start({ ticketId: 'T', firstName: 'A', source: 'crm' })
    expect(context.state).toBe('CRM_MENU')
    const a0 = actions[0]
    expect(a0.kind).toBe('sendMessage')
    if (a0.kind === 'sendMessage') {
      expect(a0.buttons?.length).toBe(config.crmMenu.length)
    }
  })

  test('fluxo falar com atendente e setor', () => {
    const engine = new BotEngine()
    let { context } = engine.start({ ticketId: 'T', firstName: 'A', source: 'default' })
    let res = engine.next(context, { type: 'button', id: 'ATENDENTE' })
    context = res.context
    expect(res.actions[0].kind).toBe('sendMessage')
    const sector = config.sectors[0].id
    res = engine.next(context, { type: 'button', id: sector })
    expect(res.actions.find(a => a.kind === 'transfer')).toBeTruthy()
    expect(res.actions.find(a => a.kind === 'setTicketStatus')).toBeTruthy()
    expect(res.actions.find(a => a.kind === 'end')).toBeTruthy()
  })

  test('fluxo corretor espera exata', () => {
    const engine = new BotEngine()
    let { context } = engine.start({ ticketId: 'T', firstName: 'A', source: 'default' })
    const res = engine.next(context, { type: 'button', id: 'VALOR_1' })
    const wait = res.actions.find(a => a.kind === 'wait')
    expect(wait).toBeTruthy()
    // @ts-expect-error
    expect(wait.ms).toBe(config.waitMs)
    expect(res.actions.find(a => a.kind === 'transfer')).toBeTruthy()
    expect(res.actions.find(a => a.kind === 'setTicketStatus')).toBeTruthy()
    expect(res.actions.find(a => a.kind === 'end')).toBeTruthy()
  })

  test('fluxo CRM agendar com 3 horários', () => {
    const engine = new BotEngine()
    let { context } = engine.start({ ticketId: 'T', firstName: 'A', source: 'crm' })
    let res = engine.next(context, { type: 'button', id: 'AGENDAR' as any })
    expect(res.actions[0].kind).toBe('sendMessage')
    const a0 = res.actions[0]
    if (a0.kind === 'sendMessage') {
      expect(a0.buttons?.length).toBe(3)
    }
    context = res.context
    res = engine.next(context, { type: 'button', id: 'HORARIO_1' as any })
    expect(res.actions.find(a => a.kind === 'transfer')).toBeTruthy()
    expect(res.actions.find(a => a.kind === 'setTicketStatus')).toBeTruthy()
    expect(res.actions.find(a => a.kind === 'end')).toBeTruthy()
  })

  test('tratamento de inválidos com encerramento', () => {
    const engine = new BotEngine()
    let { context } = engine.start({ ticketId: 'T', firstName: 'A', source: 'default' })
    for (let i = 0; i < config.maxInvalid; i++) {
      const res = engine.next(context, { type: 'button', id: 'X' as any })
      context = res.context
      if (i < config.maxInvalid - 1) {
        expect(res.actions[0].kind).toBe('sendMessage')
      }
      if (i === config.maxInvalid - 1) {
        expect(res.actions.find(a => a.kind === 'end')).toBeTruthy()
      }
    }
  })
})
