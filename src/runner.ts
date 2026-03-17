import type { Logger, MessagingService, TicketService, Timer } from './types.js'
import { BotEngine } from './bot/engine.js'
import { config } from './config.js'

export class BotRunner {
  private engine = new BotEngine()
  constructor(
    private readonly services: { logger: Logger; messaging: MessagingService; tickets: TicketService; timer: Timer }
  ) {}

  async activate(input: { ticketId: string; firstName: string; source?: 'crm' | 'default' }) {
    const { context, actions } = this.engine.start(input)
    await this.execute(context.ticketId, actions)
    return context
  }

  async handle(context: any, msg: any) {
    const { actions } = this.engine.next(context, msg)
    await this.execute(context.ticketId, actions)
    return context
  }

  private async withTimeout<T>(p: Promise<T>) {
    const t = new Promise<never>((_resolve, reject) =>
      setTimeout(() => reject(new Error('timeout')), config.guardMs)
    )
    return Promise.race([p, t]) as Promise<T>
  }

  private async execute(ticketId: string, actions: any[]) {
    for (const a of actions) {
      if (a.kind === 'sendMessage') {
        await this.withTimeout(this.services.messaging.send(ticketId, { text: a.text, buttons: a.buttons }))
        this.services.logger.audit({ ticketId, action: 'sendMessage', text: a.text })
      }
      if (a.kind === 'transfer' && a.to.type === 'agent') {
        await this.withTimeout(this.services.tickets.transferToAgent(ticketId, a.to.id))
        this.services.logger.audit({ ticketId, action: 'transferAgent', agentId: a.to.id })
      }
      if (a.kind === 'transfer' && a.to.type === 'broker') {
        await this.withTimeout(this.services.tickets.transferToBroker(ticketId, a.to.id))
        this.services.logger.audit({ ticketId, action: 'transferBroker', brokerId: a.to.id })
      }
      if (a.kind === 'setTicketStatus') {
        await this.withTimeout(this.services.tickets.updateStatus(ticketId, a.status))
        this.services.logger.audit({ ticketId, action: 'setStatus', status: a.status })
      }
      if (a.kind === 'wait') {
        await this.services.timer.wait(a.ms)
      }
      if (a.kind === 'end') {
        this.services.logger.audit({ ticketId, action: 'end' })
      }
    }
  }
}
