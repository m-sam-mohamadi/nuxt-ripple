interface ActiveRipple {
  host: HTMLElement
  dispose: () => void
}

const active = new WeakMap<HTMLElement, Map<HTMLElement, ActiveRipple>>()

export function registerRipple(
  target: HTMLElement,
  host: HTMLElement,
  max: number,
  dispose: () => void,
): void {
  let items = active.get(target)
  if (!items) {
    items = new Map()
    active.set(target, items)
  }

  items.set(host, { host, dispose })

  const limit = Math.max(1, Math.floor(max) || 1)
  while (items.size > limit) {
    const oldest = items.values().next().value as ActiveRipple | undefined
    if (!oldest)
      break
    oldest.dispose()
  }
}

export function unregisterRipple(target: HTMLElement, host: HTMLElement): void {
  const items = active.get(target)
  items?.delete(host)
  if (items?.size === 0)
    active.delete(target)
}

export function clearRipples(target: HTMLElement): void {
  const items = active.get(target)
  if (!items)
    return

  // Copy first because dispose() unregisters itself from this map.
  for (const item of [...items.values()])
    item.dispose()

  active.delete(target)
}
