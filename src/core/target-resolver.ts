import type { RippleOptions } from "./types";

function isElement(value: EventTarget | null): value is Element {
  return (
    value !== null &&
    typeof value === "object" &&
    (value as Node).nodeType === 1
  );
}

function isHTMLElementLike(element: Element): element is HTMLElement {
  return (
    "style" in element &&
    typeof (element as HTMLElement).getBoundingClientRect === "function"
  );
}

function isDisabled(element: Element): boolean {
  if (element.hasAttribute("disabled") || element.matches(":disabled")) {
    return true;
  }

  if (isDisabledByFieldset(element)) return true;

  return Boolean(element.closest('[inert], [aria-disabled="true"]'));
}

function isOptedOut(element: Element, attribute: string): boolean {
  let current: Element | null = element;
  while (current) {
    if (current.hasAttribute("data-ripple-ignore")) return true;
    if (attribute && current.getAttribute(attribute) === "false") return true;
    current = current.parentElement;
  }
  return false;
}
function isDisabledByFieldset(element: Element): boolean {
  let ancestor = element.parentElement;

  while (ancestor) {
    if (
      ancestor.tagName === "FIELDSET" &&
      (ancestor as HTMLFieldSetElement).disabled
    ) {
      const firstLegend = Array.from(ancestor.children).find(
        (child) => child.tagName === "LEGEND",
      );

      if (!firstLegend?.contains(element)) return true;
    }

    ancestor = ancestor.parentElement;
  }

  return false;
}
export function resolveRippleTarget(
  event: Event,
  options: RippleOptions,
): HTMLElement | null {
  const path =
    typeof event.composedPath === "function"
      ? event.composedPath()
      : [event.target];
  const elements = path.filter(isElement);

  // Check opt-outs once across the composed path. This also handles ignored
  // icons/labels nested inside a button without repeatedly walking ancestors.
  for (const element of elements) {
    if (
      element.hasAttribute("data-ripple-ignore") ||
      (options.excludeAttribute &&
        element.getAttribute(options.excludeAttribute) === "false")
    )
      return null;
  }

  for (const element of elements) {
    let candidate: Element | null = null;
    try {
      candidate =
        typeof event.composedPath === "function"
          ? element.matches(options.selector)
            ? element
            : null
          : element.closest(options.selector);
    } catch {
      // Invalid user-provided selectors should not break the host application.
      return null;
    }

    if (!candidate || !isHTMLElementLike(candidate)) continue;

    if (
      isDisabled(candidate) ||
      isOptedOut(candidate, options.excludeAttribute)
    )
      return null;

    return candidate;
  }

  return null;
}
