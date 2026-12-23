import { useCallback, useRef } from "react";
import { ArrowUp, ArrowUpRight, Gauge } from "lucide-react";
import { useSceneProgress } from "../hooks/useSceneProgress";
import { useReducedMotion, useDeviceQuality } from "../hooks/useReducedMotion";
import { useAudio } from "../audio/AudioProvider";
import { useInView } from "../hooks/useInView";

export default function Departure() {
  const film = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const lowPower = useDeviceQuality();
  const inView = useInView(film);
  const { updateEngine, setAtmosphere } = useAudio();
  const onProgress = useCallback((progress: number) => {
    setAtmosphere(.35 + progress * .65);
    updateEngine(1100 + progress * 2200, Math.sin(progress * Math.PI) * .28);
  }, [setAtmosphere, updateEngine]);
  useSceneProgress(film, reducedMotion, onProgress);

  return (
    <section id="departure" className="departure scene" aria-labelledby="departure-title">
      <div ref={film} className={`departure-film scene ${inView ? "is-inview" : ""}`}>
        <div className="departure-sticky">
          <div className="departure-photo" aria-hidden="true"><picture><source media="(max-width: 640px)" srcSet="/images/gtr-rear-mobile.jpg" /><img src="/images/gtr-rear.jpg" alt="" loading="lazy" decoding="async" /></picture></div>
          <div className="departure-shade" aria-hidden="true" />
          {!reducedMotion && !lowPower && <div className="rain rain-departure" aria-hidden="true" />}
          <div className="departure-copy">
            <span>07 / Tunnel / End of run</span>
            <h2 id="departure-title">Legends don’t<br />stand still.</h2>
            <p>Four circles recede into the dark.<br />The engineering remains.</p>
          </div>
          <div className="departure-ghost" aria-hidden="true"><span>GT</span><i>—</i><strong>R</strong></div>
          <div className="departure-lane" aria-hidden="true"><i /><i /><i /></div>
          <div className="departure-progress" aria-hidden="true"><span>RUN COMPLETE</span><i /></div>
        </div>
      </div>
      <footer className="end-credits">
        <div className="end-mark"><span>GT</span><i>—</i><strong>R</strong></div>
        <div className="end-statement"><span>Midnight proving ground</span><h3>The machine,<br />reassembled.</h3></div>
        <div className="end-actions"><a href="#ignition"><ArrowUp size={16} />Replay from ignition</a><a href="#dynamometer"><Gauge size={16} />Return to the dyno</a><a href="https://www.nissanusa.com/" target="_blank" rel="noreferrer">Nissan USA<ArrowUpRight size={15} /></a></div>
        <div className="credits-copy"><p>An independent, non-commercial editorial experience. Not affiliated with or endorsed by Nissan Motor Co. GT-R, Nismo and ATTESA E-TS are names belonging to their respective owner.</p><p>Automotive scenes and engine photography were generated for this experience. Headlamp detail: Alex Hoces / Pexels. Audio is a local synthesized interpretation, not a GT-R recording. Simulation results are educational estimates.</p></div>
        <span className="end-coordinate">35.4437° N / 139.6470° E<br />DESIGN STUDY / 2026</span>
      </footer>
    </section>
  );
}
