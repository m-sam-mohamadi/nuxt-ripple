<template>
  <main class="page">
    <h1>nuxt-ripple playground</h1>
    <p>Try native controls, nested scrolling, keyboard activation, and computed corner radii.</p>

    <section class="row">
      <button data-testid="rounded" class="button rounded">Rounded 12px</button>
      <button data-testid="pill" class="button pill">Pill button</button>
      <button data-testid="asymmetric" class="button asymmetric">Asymmetric corners</button>
      <button data-testid="disabled" class="button" disabled>Disabled</button>
      <button data-testid="opt-out" class="button" data-ripple="false">Ripple disabled</button>
    </section>

    <section class="scroll-section">
      <h2>Nested scroll test</h2>
      <div data-testid="scroll-container" class="scroll-container">
        <div class="scroll-content">
          <button data-testid="scroll-button" class="button rounded">Scroll while ripple is active</button>
        </div>
      </div>
    </section>
  </main>
</template>

<style>
:root { font-family: system-ui, sans-serif; color: #172033; background: #f5f7fb; }
.page { max-width: 900px; margin: 8vh auto; padding: 24px; }
.row { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 28px; }
.button { position: relative; border: 0; padding: 14px 22px; background: #172f55; color: white; cursor: pointer; }
.button:disabled { opacity: .5; cursor: not-allowed; }
.rounded { border-radius: 12px; }
.pill { border-radius: 999px; }
.asymmetric { border-radius: 24px 4px 24px 4px; }
.scroll-section { margin-top: 40px; }
.scroll-container { height: 180px; overflow: auto; border: 1px solid #aab4c4; border-radius: 8px; }
.scroll-content { height: 620px; padding: 300px 24px 24px; }
</style>
