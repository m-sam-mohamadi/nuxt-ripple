import { addPlugin, createResolver, defineNuxtModule } from '@nuxt/kit'
import { defaultOptions } from './core/defaults'
import type { RippleEngine, RippleOptions, RippleOptionsInput } from './core/types'

export type ModuleOptions = RippleOptionsInput

declare module '@nuxt/schema' {
  interface NuxtConfig {
    ripple?: ModuleOptions
  }

  interface PublicRuntimeConfig {
    ripple: RippleOptions
  }
}

declare module '#app' {
  interface NuxtApp {
    $ripple: RippleEngine
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $ripple: RippleEngine
  }
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-ripple',
    configKey: 'ripple',
    compatibility: { nuxt: '^3.15.0 || ^4.0.0' },
  },
  defaults: defaultOptions,
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)
    nuxt.options.runtimeConfig.public.ripple = {
      ...defaultOptions,
      ...options,
    }

    // The browser-only plugin is safe for both SSR routes and ssr:false apps.
    addPlugin({ src: resolver.resolve('./runtime/plugin'), mode: 'client' })
  },
})
