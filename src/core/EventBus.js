/**
 * EventBus — Barramento de eventos simples para desacoplar sistemas.
 */

export class EventBus {
  constructor() {
    this.listeners = new Map()
  }

  on(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, [])
    this.listeners.get(type).push(callback)
  }

  off(type, callback) {
    const list = this.listeners.get(type)
    if (!list) return
    const idx = list.indexOf(callback)
    if (idx >= 0) list.splice(idx, 1)
  }

  emit(type, payload) {
    const list = this.listeners.get(type)
    if (!list) return
    for (const cb of list) cb(payload)
  }
}
