import type { Timer } from '../types.js'

export const createTimer = (): Timer => {
  return {
    wait: (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
  }
}
