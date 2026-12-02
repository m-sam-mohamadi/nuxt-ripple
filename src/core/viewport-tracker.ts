import { getElementGeometry } from "./geometry";

interface TrackedRipple {
  target: HTMLElement;
  host: HTMLElement;
}

interface DocumentTracker {
  entries: Set<TrackedRipple>;
  start: () => void;
  stop: () => void;
  schedule: () => void;
}

const trackers = new WeakMap<Document, DocumentTracker>();

function createDocumentTracker(doc: Document): DocumentTracker {
  const view = doc.defaultView;
  const entries = new Set<TrackedRipple>();
  let frame = 0;
  let listening = false;

  const update = () => {
    frame = 0;

    const updates: Array<{
      host: HTMLElement;
      geometry: ReturnType<typeof getElementGeometry>;
    }> = [];

    // Read layout first, then update all hosts.
    for (const item of entries) {
      if (!item.target.isConnected) {
        item.host.remove();
        entries.delete(item);
        continue;
      }

      const geometry = getElementGeometry(item.target);

      if (geometry.width <= 0 || geometry.height <= 0) {
        item.host.remove();
        entries.delete(item);
        continue;
      }

      updates.push({ host: item.host, geometry });
    }

    // Write after all layout reads.
    for (const { host, geometry } of updates) {
      Object.assign(host.style, {
        left: `${geometry.x}px`,
        top: `${geometry.y}px`,
        width: `${geometry.width}px`,
        height: `${geometry.height}px`,
        borderRadius: geometry.radius,
      });
    }

    if (entries.size === 0) {
      stop();
      return;
    }

    // Keep tracking while ripples are active.
    // This prevents stale positions during fast or simultaneous scrolling.
    schedule();
  };

  const schedule = () => {
    if (frame || !view) return;

    frame = view.requestAnimationFrame
      ? view.requestAnimationFrame(update)
      : view.setTimeout(update, 16);
  };

  const start = () => {
    if (listening || !view) return;

    // Capture also observes nested scroll containers.
    doc.addEventListener("scroll", schedule, {
      passive: true,
      capture: true,
    });

    view.addEventListener("scroll", schedule, { passive: true });
    view.addEventListener("resize", schedule, { passive: true });

    view.visualViewport?.addEventListener("scroll", schedule, {
      passive: true,
    });

    view.visualViewport?.addEventListener("resize", schedule, {
      passive: true,
    });

    listening = true;
  };

  const stop = () => {
    if (!listening) return;

    doc.removeEventListener("scroll", schedule, true);
    view?.removeEventListener("scroll", schedule);
    view?.removeEventListener("resize", schedule);

    view?.visualViewport?.removeEventListener("scroll", schedule);
    view?.visualViewport?.removeEventListener("resize", schedule);

    if (frame) {
      if (view?.cancelAnimationFrame) view.cancelAnimationFrame(frame);
      else view?.clearTimeout(frame);
    }

    frame = 0;
    listening = false;
  };

  return { entries, start, stop, schedule };
}

function getTracker(doc: Document): DocumentTracker {
  let tracker = trackers.get(doc);

  if (!tracker) {
    tracker = createDocumentTracker(doc);
    trackers.set(doc, tracker);
  }

  return tracker;
}

export function trackRipplePosition(
  target: HTMLElement,
  host: HTMLElement,
): () => void {
  const tracker = getTracker(target.ownerDocument);
  const entry = { target, host };

  tracker.entries.add(entry);
  tracker.start();
  tracker.schedule();

  return () => {
    tracker.entries.delete(entry);

    if (tracker.entries.size === 0) tracker.stop();
  };
}
