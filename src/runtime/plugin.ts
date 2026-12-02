import { defineNuxtPlugin, useRuntimeConfig } from '#app'
import type { NuxtApp } from '#app'
import { createRippleEngine } from '../core/engine'
import type { RippleOptionsInput } from '../core/types'

export default defineNuxtPlugin({
  name: 'nuxt-ripple',
  setup(nuxtApp: NuxtApp) {
    // This plugin is registered as client-only by the Nuxt module. The guard
    // also makes direct/manual inclusion safe in SSR contexts.
    if (import.meta.server || typeof document === 'undefined')
      return

    const config = useRuntimeConfig().public.ripple as RippleOptionsInput
    const engine = createRippleEngine(config)

    nuxtApp.hook('app:mounted', () => {
      engine.mount(document)
      nuxtApp.vueApp.onUnmount(() => engine.destroy())
    })

    return {
      provide: {
        ripple: engine,
      },
    }
  },
})
