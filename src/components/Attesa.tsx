import { CSSProperties, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { calculateTorque, Surface } from "../simulation/attesa";
import { useAudio } from "../audio/AudioProvider";
import DrivetrainDiagram from "./DrivetrainDiagram";
import { Reveal, SceneHeader } from "./Reveal";
import { useInView } from "../hooks/useInView";

const defaults = { surface: "dry" as Surface, throttle: 64, steering: 12, speed: 72 };
const surfaces: { id: Surface; label: string; grip: string }[] = [
  { id: "dry", label: "Dry", grip: "μ 1.00" },
  { id: "wet", label: "Wet", grip: "μ 0.68" },
  { id: "snow", label: "Snow", grip: "μ 0.38" },
];

export default function Attesa() {
  const section = useRef<HTMLElement>(null);
  const [input, setInput] = useState(defaults);
  const inView = useInView(section);
  const { relay, updateEngine } = useAudio();
  const result = useMemo(() => calculateTorque(input), [input]);
  const frontDisplay = Math.round(result.front);
  const rearDisplay = 100 - frontDisplay;
  const update = <K extends keyof typeof input>(key: K, value: (typeof input)[K]) => {
    setInput((current) => ({ ...current, [key]: value }));
    if (key === "throttle") updateEngine(900 + Number(value) * 14, Number(value) / 350);
  };
  const selectSurface = (surface: Surface) => { update("surface", surface); relay(); };

  return (
    <section ref={section} id="attesa" className={`attesa scene section-pad ${inView ? "is-inview" : ""}`} aria-labelledby="attesa-heading">
      <SceneHeader id="attesa" aside="ATTESA E-TS can vary front-to-rear delivery. Change the conditions and watch this transparent teaching model redistribute a fixed 100% torque total." />
      <div className="attesa-bench">
        <Reveal className="drivetrain-wrap">
          <DrivetrainDiagram front={result.front} rear={result.rear} throttle={input.throttle} steering={input.steering} slipIndex={result.slipIndex} wheels={result.wheels} />
        </Reveal>
        <div className="attesa-interface">
          <Reveal className="torque-total">
            <span>Modeled torque split</span>
            <div><strong>{frontDisplay.toString().padStart(2, "0")}</strong><i>:</i><strong>{rearDisplay.toString().padStart(2, "0")}</strong></div>
            <div className="axle-labels"><span>Front</span><span>Rear</span></div>
            <div className="torque-bar"><i style={{ width: `${result.front}%` }} /><i style={{ width: `${result.rear}%` }} /></div>
          </Reveal>
          <Reveal delay={70} className="surface-control">
            <span className="control-label">Contact surface / assumed grip</span>
            <div>{surfaces.map((surface) => <button type="button" key={surface.id} aria-pressed={input.surface === surface.id} onClick={() => selectSurface(surface.id)}><strong>{surface.label}</strong><small>{surface.grip}</small></button>)}</div>
          </Reveal>
          <Reveal delay={120} className="attesa-sliders">
            <label><span>Throttle <b>{input.throttle}%</b></span><input type="range" min="0" max="100" value={input.throttle} onChange={(event) => update("throttle", Number(event.target.value))} style={{ "--value": `${input.throttle}%` } as CSSProperties} /></label>
            <label><span>Steering <b>{input.steering > 0 ? "+" : ""}{input.steering}°</b></span><input className="center-range" type="range" min="-45" max="45" value={input.steering} onChange={(event) => update("steering", Number(event.target.value))} style={{ "--value": `${(input.steering + 45) / 90 * 100}%` } as CSSProperties} /></label>
            <label><span>Road speed <b>{input.speed} km/h</b></span><input type="range" min="0" max="240" value={input.speed} onChange={(event) => update("speed", Number(event.target.value))} style={{ "--value": `${input.speed / 240 * 100}%` } as CSSProperties} /></label>
          </Reveal>
          <Reveal delay={170} className="attesa-interpretation">
            <span>Model interpretation / slip index {Math.round(result.slipIndex)}</span>
            <h3>{result.interpretation.title}</h3>
            <p>{result.interpretation.body}</p>
          </Reveal>
          <div className="attesa-bottom">
            <button type="button" onClick={() => { setInput(defaults); updateEngine(900, 0); }}><RotateCcw size={14} />Reset conditions</button>
            <details><summary>Inspect the rules</summary><p>Front allocation starts at 2%, then responds to throttle, assumed grip loss, steering angle, low-speed demand and a combined slip term. It is capped at 50%. Outer-wheel values add a small steering-based bias for illustration. Actual ATTESA E-TS uses vehicle sensors and proprietary control logic not reproduced here.</p></details>
          </div>
        </div>
      </div>
    </section>
  );
}
