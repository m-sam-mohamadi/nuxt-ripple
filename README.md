# nuxt-ripple

A small, framework-agnostic ripple engine distributed as a Nuxt module. It uses delegated DOM events, computed element geometry, and the Web Animations API with a CSS fallback. It has no runtime dependencies.

> **Release status:** 0.2.0 is a development release. The core TypeScript checks are run independently; the full Nuxt build, Vitest suite, and real-browser matrix must pass before publishing a stable release.

## Requirements

- Nuxt 3.15+ or Nuxt 4
- Node.js 20.19+
- Modern browsers with Pointer Events (Web Animations API is preferred but not required)

## Install

```bash
# npm
npm install nuxt-ripple

# pnpm
pnpm add nuxt-ripple

# bun
bun add nuxt-ripple
```

Register the module in `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ['nuxt-ripple'],
  ripple: {
    enabled: true,
    color: 'currentColor',
    opacity: 0.16,
    duration: 550,
    easing: 'ease-out',
    centered: false,
    maxRipples: 5,
    respectReducedMotion: true,
  },
})
```

The module installs a client-only Nuxt plugin. It runs after the Vue application is mounted, so the server never evaluates DOM-dependent code and the initial hydration markup is not modified. The same integration works when the Nuxt application is configured with `ssr: false`.

## Defaults

| Option | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Globally enables or disables ripple effects. |
| `selector` | See below | CSS selector used to find eligible controls. |
| `color` | `currentColor` | Ripple color; `currentColor` resolves from the clicked control. |
| `opacity` | `0.16` | Initial ripple opacity, clamped to 0–1. |
| `duration` | `550` | Animation duration in milliseconds. |
| `easing` | `ease-out` | CSS/WAAPI easing function. |
| `centered` | `false` | Starts all ripples from the center. |
| `maxRipples` | `5` | Maximum simultaneous ripples per target. |
| `respectReducedMotion` | `true` | Suppresses the effect when the OS requests reduced motion. |
| `excludeAttribute` | `data-ripple` | Attribute used for per-element opt-out. |

Default selector:

```css
button,
a[href],
[role="button"],
input[type="button"],
input[type="submit"],
input[type="reset"],
[data-ripple]
```

## Per-element controls

```html
<button>Automatic ripple</button>

<button data-ripple="false">Disable ripple</button>

<button data-ripple-centered>Start in the center</button>

<button data-ripple-color="#d5b984">Custom color</button>

<button>
  Save
  <span data-ripple-ignore>Icon area without ripple</span>
</button>
```

Any custom component whose root element is not a native button, link, or `[role="button"]` can opt in with `data-ripple`.

## Framework compatibility

The core does not import Vue, Nuxt, or any UI framework. It uses event delegation and standard DOM APIs, so it can work with native controls and components from Nuxt UI, Vuetify, PrimeVue, Element Plus, and shadcn-vue as long as their rendered root element matches the selector or has `data-ripple`.

This is DOM-level compatibility, not a guarantee for every custom component structure. Portals, closed shadow roots, unusual stacking contexts, and controls whose clickable surface is not their root element need browser-level verification.

## Automatic geometry

For every interaction, the engine reads the target's `getBoundingClientRect()` and computed styles. It copies all four computed corner radii to the clipping host, so asymmetric corners, inherited values, CSS variables, and responsive styles are reflected without per-button configuration.

The ripple host uses viewport coordinates. While an animation is active, one shared passive capture-phase scroll listener per document observes nested scroll containers; one animation-frame update repositions active hosts. Resize and Visual Viewport changes are also observed. Layout reads are batched before style writes.

## SSR and no-SSR safety

- The Nuxt runtime plugin is registered in `client` mode.
- The Core Engine has no DOM access at module evaluation time.
- Calling `mount()` without a DOM is a no-op, including in an SSR process.
- The module works with both hydrated SSR routes and `ssr: false` Nuxt applications.
- The `nuxt-ripple/core` subpath exports the framework-independent engine without importing Nuxt Kit.

## Using the Core Engine outside Nuxt

```ts
import { createRippleEngine } from 'nuxt-ripple/core'

const ripple = createRippleEngine({
  color: '#d5b984',
  duration: 500,
})

ripple.mount(document)

// When the owning view is disposed:
ripple.destroy()
```

## Development

```bash
bun install
bun run dev
bun run typecheck
bun run test
bun run build
```

Before publishing, run `bun run release:check` and the browser compatibility suite on Chromium, Firefox, and WebKit. Install Playwright browsers with `bunx playwright install --with-deps` where supported.

## Performance design

- One delegated `pointerdown` listener and one keyboard/assistive-technology `click` listener per mounted root.
- One shared scroll/resize tracker per document while ripples are active.
- No per-button Vue directives, watchers, or reactive state.
- Web Animations API is preferred; a CSS transition fallback is included.
- Ripple elements are removed after completion, on eviction, or when the engine is destroyed.
- `transform` and `opacity` are animated; layout-affecting properties are not animated.

No library can promise zero runtime cost or identical frame rates on every device. Performance should be evaluated with the target application's DOM, browser, and hardware.

## License

MIT
