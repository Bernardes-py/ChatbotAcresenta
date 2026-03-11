import pino from 'pino'
import type { Logger } from '../types.js'

const base = pino({
  level: 'info',
  transport: {
    targets: [
      { target: 'pino-pretty', options: { colorize: true } }
    ]
  }
})

export const createLogger = (): Logger => {
  return {
    audit: (entry) => base.info({ type: 'audit', ...entry }),
    error: (entry) => base.error({ type: 'error', ...entry })
  }
}
