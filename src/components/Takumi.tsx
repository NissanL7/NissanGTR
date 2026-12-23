import { useRef } from "react";
import { useSceneProgress } from "../hooks/useSceneProgress";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Reveal, SceneHeader } from "./Reveal";

export default function Takumi() {
  const section = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  useSceneProgress(section, reducedMotion);

  return (
    <section ref={section} id="takumi" className="takumi scene section-pad" aria-labelledby="takumi-heading">
      <SceneHeader id="takumi" aside="Before software and torque maps, there is a person tightening one fastener to one specified value." />
      <div className="takumi-layout">
        <div className="takumi-copy">
          <Reveal><span className="technical-kicker">VR38DETT / Hand assembly</span></Reveal>
          <Reveal delay={70}><h3>One engine.<br />One pair<br />of hands.</h3></Reveal>
          <Reveal delay={140}>
            <p>Each GT-R engine is hand-assembled by a takumi technician. The 3.8-litre V6 uses twin turbochargers, with an intercooler and catalyst for each bank. A nameplate closes the loop between process and accountability.</p>
          </Reveal>
          <Reveal delay={200} className="takumi-note">
            <span>Craft is not the opposite of precision.</span>
            <p>It is how precision becomes repeatable.</p>
          </Reveal>
        </div>
        <Reveal className="takumi-photo-wrap">
          <div className="takumi-photo">
            <img src="/images/gtr-engine.jpg" alt="A takumi technician hand-assembling a twin-turbo V6 engine in a dark clean room" loading="lazy" decoding="async" />
          </div>
          <div className="engine-annotation" aria-hidden="true"><i /><span>Torque / verify / sign</span></div>
          <span className="photo-index">02.1 / Engine atelier</span>
        </Reveal>
      </div>
      <div className="engine-facts">
        <Reveal><span><small>Configuration</small><strong>60° V6 / DOHC / 24 valve</strong></span></Reveal>
        <Reveal delay={60}><span><small>Induction</small><strong>Twin parallel turbochargers</strong></span></Reveal>
        <Reveal delay={120}><span><small>Construction</small><strong>Hand-assembled / Takumi nameplate</strong></span></Reveal>
      </div>
    </section>
  );
}
