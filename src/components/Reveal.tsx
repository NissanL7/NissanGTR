import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react";
import { scenes, SceneId } from "../data/scenes";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.18, rootMargin: "0px 0px -5%" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} className={`reveal ${visible ? "is-visible" : ""} ${className}`} style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}>{children}</div>;
}

export function SceneHeader({ id, title, aside }: { id: SceneId; title?: string; aside?: string }) {
  const scene = scenes.find((item) => item.id === id)!;
  return (
    <div className="scene-heading">
      <Reveal className="scene-heading-meta">
        <span>{scene.order}</span>
        <span>{scene.chapter}</span>
      </Reveal>
      <Reveal delay={80} className="scene-heading-title">
        <h2 id={`${id}-heading`}>{title || scene.title}</h2>
      </Reveal>
      {aside && <Reveal delay={150} className="scene-heading-aside"><p>{aside}</p></Reveal>}
    </div>
  );
}
