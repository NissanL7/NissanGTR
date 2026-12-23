import { useEffect, useRef, useState } from "react";
import { Menu, Volume2, VolumeX, X } from "lucide-react";
import { scenes, SceneId } from "../data/scenes";
import { useAudio } from "../audio/AudioProvider";

export default function Navigation() {
  const [active, setActive] = useState<SceneId>("ignition");
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  const { enabled, supported, toggle } = useAudio();

  useEffect(() => {
    const elements = scenes.map((scene) => document.getElementById(scene.id)).filter(Boolean) as HTMLElement[];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) setActive(visible[0].target.id as SceneId);
    }, { rootMargin: "-35% 0px -45%", threshold: [0, 0.1, 0.4] });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => menuPanel.current?.querySelector<HTMLButtonElement>("button")?.focus(), 80);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !menuPanel.current) return;
      const focusable = Array.from(menuPanel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter((element) => element.tabIndex !== -1);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.documentElement.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <a href="#main-content" className="skip-link">Skip to experience</a>
      <header className="site-header">
        <a href="#ignition" className="wordmark" aria-label="GT-R, return to ignition"><span>GT</span><i>—</i><strong>R</strong></a>
        <span className="header-study">Midnight proving ground</span>
        <div className="header-actions">
          <button type="button" className="header-audio" onClick={() => void toggle()} disabled={!supported} aria-label={enabled ? "Disable synthesized audio" : "Enable synthesized audio"} aria-pressed={enabled}>
            {enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button ref={menuButton} type="button" className="menu-trigger" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="scene-menu">
            <span>Index</span><Menu size={19} strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <nav className="scene-rail" aria-label="Scene progress">
        {scenes.map((scene) => (
          <a key={scene.id} href={`#${scene.id}`} className={active === scene.id ? "active" : ""} aria-label={`${scene.order} ${scene.navLabel}`} aria-current={active === scene.id ? "location" : undefined}>
            <span>{scene.order}</span><i />
          </a>
        ))}
      </nav>

      <div id="scene-menu" className={`scene-menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <div className="menu-backdrop" onClick={() => setOpen(false)} />
        <div ref={menuPanel} className="menu-panel" role="dialog" aria-modal="true" aria-label="Scene index">
          <div className="menu-panel-top">
            <span>Eight scenes / one machine</span>
            <button type="button" onClick={() => { setOpen(false); menuButton.current?.focus(); }} aria-label="Close scene index" tabIndex={open ? 0 : -1}><X size={22} strokeWidth={1.4} /></button>
          </div>
          <div className="menu-links">
            {scenes.map((scene, index) => (
              <a key={scene.id} href={`#${scene.id}`} onClick={() => { setOpen(false); menuButton.current?.focus(); }} tabIndex={open ? 0 : -1} className={active === scene.id ? "active" : ""} style={{ "--menu-delay": `${index * 35}ms` } as React.CSSProperties}>
                <span>{scene.order}</span><strong>{scene.navLabel}</strong><small>{scene.chapter}</small>
              </a>
            ))}
          </div>
          <p className="menu-note">An independent editorial study. Audio is synthesized locally and never starts without your input.</p>
        </div>
      </div>
    </>
  );
}
