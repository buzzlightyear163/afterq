import { useEffect } from 'react';

/** Adds .in to every .rv inside root when it scrolls into view (the reference's reveal-on-scroll). */
export function useReveal(root: React.RefObject<HTMLElement>, onReveal?: (el: Element) => void) {
  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target); onReveal?.(e.target);
    }), { threshold: 0.15 });
    el.querySelectorAll('.rv').forEach((r) => io.observe(r));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
