<template>
  <main class="page">
    <h1>No-SSR route</h1>
    <p>This route is rendered on the client only.</p>
    <button data-testid="no-ssr-button" class="button">Client-only button</button>
  </main>
</template>

<style>
.page { max-width: 900px; margin: 8vh auto; padding: 24px; font-family: system-ui, sans-serif; }
.button { border: 0; border-radius: 14px; padding: 14px 22px; background: #172f55; color: white; cursor: pointer; }
</style>
