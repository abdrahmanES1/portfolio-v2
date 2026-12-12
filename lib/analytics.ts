"use client";

import { track } from "@vercel/analytics";

export function trackEvent(
  name: string,
  props?: Record<string, string | number | boolean>
): void {
  try {
    track(name, props);
  } catch {
    // Ignore analytics errors when blocked by ad blockers or SSR
  }
}
