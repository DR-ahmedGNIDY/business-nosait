"use client";

import * as React from "react";

/**
 * iOS-style large title.
 *
 * The page title starts large in the content, and once it scrolls out of view
 * a compact copy fades into the app bar so you always know where you are. An
 * IntersectionObserver on the large title drives it — no scroll listener, so
 * nothing runs on the main thread while scrolling.
 *
 * The two halves talk through a context rather than props because the app bar
 * is rendered by the layout and the title by the page beneath it.
 */
const TitleContext = React.createContext<{
  title: string | null;
  setTitle: (t: string | null) => void;
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
} | null>(null);

export function CollapsingTitleProvider({ children }: { children: React.ReactNode }) {
  const [title, setTitle] = React.useState<string | null>(null);
  const [collapsed, setCollapsed] = React.useState(false);
  const value = React.useMemo(() => ({ title, setTitle, collapsed, setCollapsed }), [title, collapsed]);
  return <TitleContext.Provider value={value}>{children}</TitleContext.Provider>;
}

/** Registers the page's title and reports whether it has scrolled away. */
export function useRegisterTitle(title: string) {
  const ctx = React.useContext(TitleContext);
  const ref = React.useRef<HTMLHeadingElement>(null);

  const setTitle = ctx?.setTitle;
  const setCollapsed = ctx?.setCollapsed;

  React.useEffect(() => {
    if (!setTitle || !setCollapsed) return;
    setTitle(title);
    setCollapsed(false);
    return () => {
      setTitle(null);
      setCollapsed(false);
    };
  }, [title, setTitle, setCollapsed]);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || !setCollapsed) return;
    const io = new IntersectionObserver(([entry]) => setCollapsed(!entry.isIntersecting), {
      // Fire as the title passes under the app bar rather than the viewport top.
      rootMargin: "-56px 0px 0px 0px",
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [setCollapsed]);

  return ref;
}

/** Whether the page title has scrolled under the app bar. */
export function useTitleCollapsed(): boolean {
  const ctx = React.useContext(TitleContext);
  return Boolean(ctx?.collapsed && ctx.title);
}

/** The large in-page title. Registers itself with the app bar. */
export function LargeTitle({ title, className }: { title: string; className?: string }) {
  const ref = useRegisterTitle(title);
  return (
    <h1 ref={ref} className={className}>
      {title}
    </h1>
  );
}

/** The compact copy shown in the app bar. Mobile only. */
export function HeaderTitle() {
  const ctx = React.useContext(TitleContext);
  if (!ctx?.title) return null;
  return (
    <span
      aria-hidden={!ctx.collapsed}
      className={`truncate text-sm font-semibold transition-opacity duration-200 lg:hidden ${
        ctx.collapsed ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {ctx.title}
    </span>
  );
}
