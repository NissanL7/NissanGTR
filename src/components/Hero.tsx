import { useRef } from "react";
import { ArrowDown, Volume2, VolumeX } from "lucide-react";
import { useSceneProgress } from "../hooks/useSceneProgress";
import { useReducedMotion, useDeviceQuality } from "../hooks/useReducedMotion";
import { useAudio } from "../audio/AudioProvider";
import { useInView } from "../hooks/useInView";

export default function Hero() {
  const scene = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const lowPower = useDeviceQuality();
  const inView = useInView(scene);
  const { enabled, supported, toggle } = useAudio();
  useSceneProgress(scene, reducedMotion);

  return (
    <section ref={scene} id="ignition" className={`hero-scene scene ${inView ? "is-inview" : ""}`} aria-labelledby="hero-title">
      <div className="hero-sticky">
        <div className="hero-media" aria-hidden="true">
          <picture>
            <source media="(max-width: 640px)" srcSet="/images/gtr-hero-mobile.jpg" />
            <img src="/images/gtr-hero.jpg" alt="" fetchPriority="high" decoding="async" />
          </picture>
        </div>
        <div className="hero-shade" aria-hidden="true" />
        {!reducedMotion && !lowPower && <div className="rain rain-hero" aria-hidden="true" />}

        <div className="hero-topline">
          <span>Midnight proving ground</span>
          <span>35.4437° N&nbsp;&nbsp;139.6470° E</span>
        </div>

        <div className="hero-copy">
          <div className="hero-eyebrow masked-line"><span>Nissan / R35 / Engineering study</span></div>
          <h1 id="hero-title" className="hero-title" aria-label="Nissan GT-R">
            {"GT-R".split("").map((letter, index) => (
              <span className="hero-letter-mask" key={`${letter}-${index}`} aria-hidden="true">
                <span className="hero-letter" style={{ "--delay": `${180 + index * 90}ms` } as React.CSSProperties}>{letter}</span>
              </span>
            ))}
          </h1>
          <div className="hero-intro masked-line"><span>Built by hand.<br />Measured in milliseconds.</span></div>
        </div>

        <div className="hero-bottom">
          <a className="hero-enter" href="#bloodline">
            <span>Enter the machine</span>
            <ArrowDown size={18} strokeWidth={1.5} aria-hidden="true" />
          </a>
          <div className="hero-spec" aria-label="Engine overview">
            <span>VR38DETT</span>
            <strong>3.8L / V6 / TT</strong>
          </div>
          <button className="sound-button" type="button" onClick={() => void toggle()} disabled={!supported} aria-pressed={enabled}>
            {enabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
            <span>{!supported ? "Audio unavailable" : enabled ? "Synth audio on" : "Enable synth audio"}</span>
          </button>
        </div>

        <div className="hero-end-title" aria-hidden="true">
          <span>01 / An anatomy in eight scenes</span>
          <strong>A LEGEND,<br />DISASSEMBLED.</strong>
        </div>
        <div className="hero-progress-line" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
