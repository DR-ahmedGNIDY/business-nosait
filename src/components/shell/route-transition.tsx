"use client";

import { usePathname } from "next/navigation";

/**
 * Replays the page-enter animation on every route change.
 *
 * Keying on the pathname remounts the wrapper, which restarts the CSS
 * animation — enough for the "a new screen was pushed" cue without pulling
 * framer-motion into the bundle for it. There is deliberately no exit
 * animation: with server-rendered routes an exit means holding the old screen
 * on-screen after the tap, which reads as lag rather than polish.
 */
export function RouteTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  );
}
