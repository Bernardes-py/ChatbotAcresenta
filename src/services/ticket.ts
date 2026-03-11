import type { TicketService } from '../types.js'

export const createDummyTicketService = (): TicketService => {
  return {
    updateStatus: async () => {},
    transferToAgent: async () => {},
    transferToBroker: async () => {}
  }
}

export type TicketServiceAdapter = TicketService
