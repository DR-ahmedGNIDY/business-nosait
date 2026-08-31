/**
 * Short haptic pulses for actions that commit something.
 *
 * `navigator.vibrate` is Android-only — iOS Safari has no web equivalent — so
 * this is a progressive enhancement, never something behaviour depends on. It
 * is also skipped when the user asked for reduced motion, since the setting
 * covers vestibular and sensory sensitivity generally, not just visuals.
 */
function canVibrate(): boolean {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
  if (typeof window === "undefined") return true;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A single light tick — a save landed, an item was collected. */
export function hapticSuccess(): void {
  if (canVibrate()) navigator.vibrate(12);
}

/** A double tick — something was destroyed and cannot be undone. */
export function hapticWarning(): void {
  if (canVibrate()) navigator.vibrate([10, 40, 10]);
}
