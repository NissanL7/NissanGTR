import { useCallback, useRef, useState } from "react";
import { useSceneProgress } from "../hooks/useSceneProgress";
import { useReducedMotion } from "../hooks/useReducedMotion";

const frames = [
  { number: "3.8", unit: "litres", caption: "Six cylinders. One forged path from fuel to force." },
  { number: "02", unit: "turbochargers", caption: "One for each bank. Pressure rises; inertia falls away." },
  { number: "01", unit: "relentless curve", caption: "Now leave the photograph. Put the engine under load." },
];

export default function VelocityFilm() {
  const film = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const [frame, setFrame] = useState(0);
  const onProgress = useCallback((progress: number) => {
    if (reducedMotion) setFrame(2);
    else setFrame(Math.min(2, Math.floor(progress * 3)));
  }, [reducedMotion]);
  useSceneProgress(film, reducedMotion, onProgress);

  return (
    <section ref={film} className="velocity-film scene" aria-label="From engine assembly to dynamometer">
      <div className="velocity-sticky">
        <div className="velocity-photo" aria-hidden="true"><img src="/images/gtr-engine.jpg" alt="" loading="lazy" decoding="async" /></div>
        <div className="velocity-shutters" aria-hidden="true"><i /><i /></div>
        <div className="velocity-scan" aria-hidden="true" />
        <div className="velocity-frame-count" aria-hidden="true">0{frame + 1} / 03</div>
        <div className="velocity-copy" aria-live="polite">
          {frames.map((item, index) => (
            <div key={item.unit} className={frame === index ? "active" : ""} aria-hidden={frame !== index}>
              <span>{item.unit}</span>
              <strong>{item.number}</strong>
              <p>{item.caption}</p>
            </div>
          ))}
        </div>
        <div className="velocity-rule" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
