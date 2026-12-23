import { CSSProperties, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from "lucide-react";
import { useAudio } from "../audio/AudioProvider";
import { createCurvePoints, initialPowertrain, powerAtRpm, shiftGear, stepPowertrain, torqueAtRpm } from "../simulation/powertrain";
import { Reveal, SceneHeader } from "./Reveal";

const CURVE = createCurvePoints();
const mapX = (rpm: number) => 52 + (rpm - 900) / 6500 * 818;
const mapTorqueY = (torque: number) => 294 - torque / 520 * 242;
const mapPowerY = (power: number) => 294 - power / 650 * 242;
const torquePath = CURVE.map((point, index) => `${index ? "L" : "M"}${mapX(point.rpm).toFixed(1)},${mapTorqueY(point.torque).toFixed(1)}`).join(" ");
const powerPath = CURVE.map((point, index) => `${index ? "L" : "M"}${mapX(point.rpm).toFixed(1)},${mapPowerY(point.power).toFixed(1)}`).join(" ");

export default function Dynamometer() {
  const [sim, setSim] = useState(initialPowertrain);
  const [running, setRunning] = useState(false);
  const [automatic, setAutomatic] = useState(true);
  const [throttle, setThrottle] = useState(68);
  const [inView, setInView] = useState(false);
  const section = useRef<HTMLElement>(null);
  const simRef = useRef(initialPowertrain);
  const throttleRef = useRef(throttle);
  const runningRef = useRef(running);
  const automaticRef = useRef(automatic);
  const { updateEngine, relay } = useAudio();

  useEffect(() => { throttleRef.current = throttle; }, [throttle]);
  useEffect(() => { runningRef.current = running; }, [running]);
  useEffect(() => { automaticRef.current = automatic; }, [automatic]);

  const commit = (next: typeof initialPowertrain) => {
    simRef.current = next;
    setSim(next);
  };

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (!entry.isIntersecting) updateEngine(900, 0);
    }, { rootMargin: "15% 0px 15%" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [updateEngine]);

  useEffect(() => {
    if (!inView || (!running && simRef.current.speed === 0 && simRef.current.rpm === 0)) return;
    let frame = 0;
    let last = performance.now();
    let paint = 0;
    let active = true;

    const animate = (now: number) => {
      if (!active || document.hidden) { frame = 0; return; }
      const dt = Math.min(.05, (now - last) / 1000);
      last = now;
      const next = stepPowertrain(simRef.current, throttleRef.current, dt, runningRef.current, automaticRef.current);
      simRef.current = next;
      updateEngine(next.rpm, runningRef.current ? throttleRef.current : 0);
      if (now - paint > 40) {
        paint = now;
        setSim(next);
      }
      if (!runningRef.current && next.speed === 0 && next.rpm < 1) {
        simRef.current = { ...next, rpm: 0 };
        setSim(simRef.current);
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(animate);
    };
    const onVisibility = () => {
      if (!document.hidden && active && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(animate);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibility);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [inView, running, updateEngine]);

  const reset = () => {
    setRunning(false);
    runningRef.current = false;
    commit(initialPowertrain);
    updateEngine(900, 0);
  };
  const manualShift = (direction: -1 | 1) => {
    if (automatic) return;
    commit(shiftGear(simRef.current, direction));
    relay();
  };

  const rpmRatio = Math.min(1, sim.rpm / 7500);
  const speedKmh = Math.round(sim.speed * 3.6);
  const livePower = Math.round(powerAtRpm(sim.rpm) * (running ? throttle / 100 : 0));
  const liveTorque = Math.round(torqueAtRpm(sim.rpm) * (running ? throttle / 100 : 0));
  const markerX = mapX(Math.max(900, sim.rpm));
  const torqueMarkerY = mapTorqueY(torqueAtRpm(sim.rpm));
  const powerMarkerY = mapPowerY(powerAtRpm(sim.rpm));

  return (
    <section ref={section} id="dynamometer" className="dynamometer scene section-pad" aria-labelledby="dynamometer-heading">
      <SceneHeader id="dynamometer" title="Put it under load." aside="Set the throttle. Choose automatic or hold a gear. Every number below is computed by the same local powertrain model." />
      <Reveal className="dyno-shell">
        <div className="dyno-statusbar">
          <span className={running ? "live" : ""}><i />{running ? sim.shiftTime > 0 ? "Shift interrupt" : sim.limiter ? "Rev limiter" : "Pull in progress" : "Rig armed"}</span>
          <span>2024 Premium reference / educational model</span>
          <span>{sim.elapsed.toFixed(1)} s</span>
        </div>

        <div className="dyno-main">
          <div className="tach-panel">
            <svg className="tach" viewBox="0 0 280 180" role="img" aria-label={`${Math.round(sim.rpm)} revolutions per minute`}>
              <path className="tach-track" d="M24 151A118 118 0 0 1 256 151" pathLength="100" />
              <path className="tach-redline" d="M218 57A118 118 0 0 1 256 151" pathLength="100" />
              <path className="tach-value" d="M24 151A118 118 0 0 1 256 151" pathLength="100" strokeDasharray={`${rpmRatio * 100} 100`} />
              {Array.from({ length: 9 }, (_, i) => {
                const angle = Math.PI - i / 8 * Math.PI;
                const x1 = 140 + Math.cos(angle) * 104, y1 = 151 - Math.sin(angle) * 104;
                const x2 = 140 + Math.cos(angle) * 94, y2 = 151 - Math.sin(angle) * 94;
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="tach-tick" />;
              })}
            </svg>
            <div className="rpm-readout"><strong>{Math.round(sim.rpm).toLocaleString()}</strong><span>rpm</span></div>
            <div className="gear-readout"><span>Gear</span><strong>{sim.rpm < 1 ? "N" : sim.gear}</strong></div>
          </div>

          <div className="curve-panel">
            <div className="curve-legend"><span className="power">Power / hp</span><span className="torque">Torque / lb-ft</span><span>Full-load reference curve</span></div>
            <svg className="dyno-curve" viewBox="0 0 900 340" role="img" aria-label="Power and torque curves with live RPM position">
              {[0, 1, 2, 3, 4].map((i) => <line key={`h${i}`} x1="52" y1={52 + i * 60.5} x2="870" y2={52 + i * 60.5} className="curve-grid" />)}
              {[1000, 2000, 3000, 4000, 5000, 6000, 7000].map((rpm) => <g key={rpm}><line x1={mapX(rpm)} y1="52" x2={mapX(rpm)} y2="294" className="curve-grid" /><text x={mapX(rpm)} y="320" textAnchor="middle">{rpm / 1000}k</text></g>)}
              <path d={torquePath} className="torque-line" />
              <path d={powerPath} className="power-line" />
              {sim.rpm >= 900 && <g className="curve-markers"><line x1={markerX} y1="48" x2={markerX} y2="294" /><circle cx={markerX} cy={torqueMarkerY} r="5" className="torque-dot" /><circle cx={markerX} cy={powerMarkerY} r="5" className="power-dot" /></g>}
            </svg>
          </div>
        </div>

        <div className="dyno-telemetry">
          <div><small>Road speed</small><strong>{speedKmh}<span> km/h</span></strong></div>
          <div><small>Power at throttle</small><strong>{livePower}<span> hp</span></strong></div>
          <div><small>Torque at throttle</small><strong>{liveTorque}<span> lb-ft</span></strong></div>
          <div><small>Run peak</small><strong>{Math.round(sim.peakPower)}<span> hp</span></strong></div>
          <div><small>Distance</small><strong>{sim.distance.toFixed(1)}<span> m</span></strong></div>
        </div>

        <div className="dyno-controls">
          <div className="throttle-control">
            <label htmlFor="throttle"><span>Throttle command</span><strong>{throttle}%</strong></label>
            <input id="throttle" type="range" min="0" max="100" value={throttle} onChange={(event) => setThrottle(Number(event.target.value))} style={{ "--value": `${throttle}%` } as CSSProperties} />
            <div className="range-labels"><span>Closed</span><span>Wide open</span></div>
          </div>
          <div className="run-controls">
            <button type="button" className="run-button" onClick={() => setRunning((value) => !value)}>{running ? <Pause size={17} /> : <Play size={17} />}<span>{running ? "Pause pull" : sim.elapsed > 0 ? "Resume pull" : "Start pull"}</span></button>
            <button type="button" className="reset-button" onClick={reset}><RotateCcw size={16} /><span>Reset</span></button>
          </div>
          <div className="shift-controls">
            <button type="button" className="mode-button" onClick={() => setAutomatic((value) => !value)} aria-pressed={automatic}><span>Transmission</span><strong>{automatic ? "Automatic" : "Hold gear"}</strong></button>
            <div><button type="button" onClick={() => manualShift(-1)} disabled={automatic || sim.gear === 1} aria-label="Shift down"><ChevronDown size={18} /></button><button type="button" onClick={() => manualShift(1)} disabled={automatic || sim.gear === 6} aria-label="Shift up"><ChevronUp size={18} /></button></div>
          </div>
        </div>
      </Reveal>
      <p className="model-disclaimer">Model note: the full-load curve is shaped to published 2024 Premium peak figures. A 15% drivetrain loss, estimated mass, drag and rolling resistance inform the vehicle response. This is not a measured dyno run or Nissan factory calibration. Keyboard: focus the throttle and use arrow keys.</p>
    </section>
  );
}
