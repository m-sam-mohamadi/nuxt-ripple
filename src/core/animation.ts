export interface AnimationConfig {
  duration: number
  easing: string
  opacity: number
  color: string
}

export interface RippleAnimation {
  finished: Promise<void>
  cancel: () => void
}

export function animateRipple(
  ripple: HTMLElement,
  config: AnimationConfig,
): RippleAnimation {
  const view = ripple.ownerDocument.defaultView
  const duration = Math.max(0, config.duration)
  const keyframes: Keyframe[] = [
    { transform: 'translate(-50%, -50%) scale(0)', opacity: String(config.opacity) },
    { transform: 'translate(-50%, -50%) scale(1)', opacity: '0' },
  ]

  if (typeof ripple.animate === 'function') {
    try {
      const animation = ripple.animate(keyframes, {
        duration,
        easing: config.easing,
        fill: 'forwards',
      })

      return {
        finished: animation.finished.then(() => undefined),
        cancel: () => animation.cancel(),
      }
    }
    catch {
      // Fall through to CSS transitions if the browser rejects WAAPI options.
    }
  }

  // CSS fallback for browsers/environments without Web Animations API.
  let firstFrame = 0
  let secondFrame = 0
  let timeout: number | undefined
  let settled = false
  let resolveFinished!: () => void
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve
  })

  const clearFrame = (id: number) => {
    if (!id || !view)
      return
    if (view.cancelAnimationFrame)
      view.cancelAnimationFrame(id)
    else
      view.clearTimeout(id)
  }

  const finish = () => {
    if (settled)
      return
    settled = true
    ripple.removeEventListener('transitionend', onTransitionEnd)
    if (timeout !== undefined)
      view?.clearTimeout(timeout)
    resolveFinished()
  }

  const onTransitionEnd = (event: TransitionEvent) => {
    if (event.target === ripple && (event.propertyName === 'opacity' || event.propertyName === 'transform'))
      finish()
  }

  ripple.style.transform = 'translate(-50%, -50%) scale(0)'
  ripple.style.opacity = String(config.opacity)
  ripple.style.transition = 'none'
  ripple.addEventListener('transitionend', onTransitionEnd)

  const raf = view?.requestAnimationFrame
    ? view.requestAnimationFrame.bind(view)
    : (callback: FrameRequestCallback) => view?.setTimeout(() => callback(view.performance.now()), 16) ?? 0

  firstFrame = raf(() => {
    secondFrame = raf(() => {
      ripple.style.transition = `transform ${duration}ms ${config.easing}, opacity ${duration}ms ${config.easing}`
      ripple.style.transform = 'translate(-50%, -50%) scale(1)'
      ripple.style.opacity = '0'
      timeout = view?.setTimeout(finish, duration + 80)
    })
  })

  return {
    finished,
    cancel: () => {
      if (settled)
        return
      clearFrame(firstFrame)
      clearFrame(secondFrame)
      finish()
    },
  }
}
