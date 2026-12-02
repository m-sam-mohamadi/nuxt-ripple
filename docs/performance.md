# Performance methodology

Performance is a measured property, not a marketing claim.

## Automated checks

`test/e2e/performance.spec.ts` instruments `EventTarget.addEventListener`, records delegated `pointerdown` and `click` listeners on `document`, then inserts 1,000 additional buttons. The listener count must not increase when the number of eligible controls grows.

`test/e2e/ripple.spec.ts` creates repeated interactions on one target, verifies that active hosts stay within `maxRipples`, and checks that all hosts are removed after the animation finishes.

Run the browser suite with:

```bash
bunx playwright install chromium firefox webkit
bun run test:e2e
```

## Manual profiling

Compare the same page with Ripple enabled and disabled under the same browser, device, viewport and interaction script. Record:

- Pointer event handler duration (p50/p95)
- Animation frame duration and dropped frames
- DOM node count before/after repeated interactions
- Heap usage after forced cleanup / garbage collection where available
- Long Tasks and Layout Shifts

Do not claim zero overhead or universal 60 FPS. The target is low, bounded overhead with no cumulative node or listener growth.
