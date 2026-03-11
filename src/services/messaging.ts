import type { MessagingService } from '../types.js'

export const createConsoleMessaging = (): MessagingService => {
  return {
    send: async (_ticketId, _payload) => {
      const b = _payload.buttons?.map(x => `[${x.title}]`).join(' ') ?? ''
      const line = b ? `${_payload.text} ${b}` : _payload.text
      console.log(line)
    }
  }
}
