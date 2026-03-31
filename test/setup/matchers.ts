import { expect } from 'vitest'

expect.extend({
  toContainKey(received: Record<string, unknown>, key: string) {
    const pass = Object.prototype.hasOwnProperty.call(received, key)
    if (pass) {
      return {
        message: () => `expected object not to contain key "${key}"`,
        pass: true,
      }
    } else {
      return {
        message: () => `expected object to contain key "${key}", but it did not.\nReceived keys: [${Object.keys(received).join(', ')}]`,
        pass: false,
      }
    }
  },
})
