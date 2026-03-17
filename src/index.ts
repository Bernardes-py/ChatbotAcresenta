import { createConsoleMessaging } from './services/messaging.js'
import { createDummyTicketService } from './services/ticket.js'
import { createTimer } from './services/timer.js'
import { createLogger } from './services/logger.js'
import { BotRunner } from './runner.js'
import type { UserMessage } from './types.js'

const logger = createLogger()
const runner = new BotRunner({
  logger,
  messaging: createConsoleMessaging(),
  tickets: createDummyTicketService(),
  timer: createTimer()
})

async function demo() {
  const ctx = await runner.activate({ ticketId: 'T-001', firstName: 'Cliente', source: 'default' })
  const msg1: UserMessage = { type: 'button', id: 'ATENDENTE' }
  await runner.handle(ctx, msg1)
  const msg2: UserMessage = { type: 'button', id: 'COMERCIAL' }
  await runner.handle(ctx, msg2)
  if (process.env.DEMO_BROKER === '1') {
    const ctx2 = await runner.activate({ ticketId: 'T-002', firstName: 'Cliente', source: 'default' })
    const msgB: UserMessage = { type: 'button', id: 'VALOR_1' }
    await runner.handle(ctx2, msgB)
  }
}

demo().catch((e) => {
  logger.error({ error: String(e) })
  process.exitCode = 1
})
