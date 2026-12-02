import type { RippleOptions } from './types'

export const defaultOptions: RippleOptions = {
  enabled: true,
  selector: [
    'button',
    'a[href]',
    '[role="button"]',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    '[data-ripple]',
  ].join(','),
  color: 'currentColor',
  opacity: 0.16,
  duration: 550,
  easing: 'ease-out',
  centered: false,
  maxRipples: 5,
  respectReducedMotion: true,
  excludeAttribute: 'data-ripple',
}
