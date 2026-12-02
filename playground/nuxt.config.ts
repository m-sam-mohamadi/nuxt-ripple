import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  modules: ['../src/module'],
  devtools: { enabled: false },
  routeRules: {
    '/no-ssr': { ssr: false },
  },
  ripple: {
    enabled: true,
    duration: 700,
    color: 'currentColor',
    opacity: 0.16,
  },
})
