import { RefObject, useEffect } from "react";

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/** Writes deterministic scroll progress without re-rendering React on every frame. */
export function useSceneProgress<T extends HTMLElement>(
  ref: RefObject<T | null>,
  reducedMotion = false,
  onProgress?: (progress: number) => void,
) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    let active = true;
    let last = -1;

    const measure = () => {
      frame = 0;
      if (!active) return;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      const distance = Math.max(1, rect.height - viewport);
      const stickyProgress = clamp(-rect.top / distance);
      const visibleProgress = clamp((viewport - rect.top) / (viewport + rect.height));
      const progress = reducedMotion ? 0 : stickyProgress;
      element.style.setProperty("--progress", progress.toFixed(4));
      element.style.setProperty("--visible", visibleProgress.toFixed(4));
      if (Math.abs(progress - last) > 0.002 || last === -1) {
        last = progress;
        onProgress?.(progress);
      }
    };

    const requestMeasure = () => {
      if (!frame && active) frame = requestAnimationFrame(measure);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        if (active) requestMeasure();
        else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      },
      { rootMargin: "100% 0px 100% 0px" },
    );

    observer.observe(element);
    window.addEventListener("scroll", requestMeasure, { passive: true });
    window.addEventListener("resize", requestMeasure, { passive: true });
    measure();

    return () => {
      active = false;
      observer.disconnect();
      window.removeEventListener("scroll", requestMeasure);
      window.removeEventListener("resize", requestMeasure);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref, reducedMotion, onProgress]);
}
