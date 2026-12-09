import { useEffect, useState } from "react";

/**
 * Lightweight scroll-progress + IntersectionObserver engine.
 * Respects prefers-reduced-motion and batches scroll reads via requestAnimationFrame.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export function useScrollProgress(chapterIds) {
  const reducedMotion = usePrefersReducedMotion();
  const [scrollState, setScrollState] = useState({
    pageProgress: 0,
    activeChapter: chapterIds[0] || "story-entrance",
    scrollY: 0,
  });

  useEffect(() => {
    let rafId = null;

    const compute = () => {
      rafId = null;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const pageProgress = Math.min(1, Math.max(0, scrollY / maxScroll));

      let activeChapter = chapterIds[0];
      const probeY = window.innerHeight * 0.38;
      for (const id of chapterIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          activeChapter = id;
        }
      }

      setScrollState({ pageProgress, activeChapter, scrollY });
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapterIds.join(",")]);

  // Progressive reveal observer for [data-reveal] elements
  useEffect(() => {
    const nodes = Array.from(
      document.querySelectorAll('[data-reveal]:not([data-revealed="true"])')
    );
    if (nodes.length === 0) return;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      nodes.forEach((n) => n.setAttribute("data-revealed", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-revealed", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  });

  return { ...scrollState, reducedMotion };
}
