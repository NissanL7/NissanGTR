import { useState } from "react";
import { controlSystems, ControlSystemId } from "../data/gtr";
import { useAudio } from "../audio/AudioProvider";
import MechanismDiagram from "./MechanismDiagram";
import { Reveal, SceneHeader } from "./Reveal";

type RModes = Record<"transmission" | "suspension" | "vdc", boolean>;

export default function Control() {
  const [selected, setSelected] = useState<ControlSystemId>("transmission");
  const [rModes, setRModes] = useState<RModes>({ transmission: false, suspension: false, vdc: false });
  const { relay } = useAudio();
  const system = controlSystems.find((item) => item.id === selected)!;
  const activeCount = Object.values(rModes).filter(Boolean).length;
  const setupCharacter = activeCount === 3 ? "Full R configuration" : activeCount === 0 ? "Road-biased configuration" : "Mixed driver setup";

  const select = (id: ControlSystemId) => { setSelected(id); relay(); };
  const toggleMode = (mode: keyof RModes) => { setRModes((current) => ({ ...current, [mode]: !current[mode] })); relay(); };

  return (
    <section id="control" className="control scene section-pad" aria-labelledby="control-heading">
      <SceneHeader id="control" aside="Speed is a systems problem. Inspect one mechanism at a time, then combine the three driver-selectable R modes below." />
      <div className="control-bench">
        <div className="control-selectors" aria-label="Select a chassis system">
          {controlSystems.map((item) => <button key={item.id} type="button" onClick={() => select(item.id)} aria-pressed={selected === item.id}><span>{item.index}</span><strong>{item.label}</strong><i /></button>)}
        </div>
        <Reveal className="mechanism-wrap"><MechanismDiagram system={selected} rModes={rModes} /></Reveal>
        <div key={selected} className="control-description">
          <span>{system.kicker}</span>
          <h3>{system.label}</h3>
          <p>{system.body}</p>
          <strong>{system.fact}</strong>
        </div>
      </div>

      <Reveal className="r-mode-bench">
        <div className="r-mode-intro"><span>Driver setup / live state</span><h3>R, where you want it.</h3><p>Each switch is independent. Your selection persists while you inspect the other systems.</p></div>
        <div className="r-switches">
          {(["transmission", "suspension", "vdc"] as const).map((mode, index) => <button key={mode} type="button" role="switch" aria-checked={rModes[mode]} onClick={() => toggleMode(mode)}>
            <span>0{index + 1} / {mode === "vdc" ? "Vehicle dynamic control" : mode}</span>
            <div><i /><strong>{rModes[mode] ? "R" : "NORMAL"}</strong></div>
          </button>)}
        </div>
        <div className="setup-result" aria-live="polite"><span>Current character</span><strong>{setupCharacter}</strong><small>{activeCount} of 3 in R mode</small><p>{rModes.vdc ? "VDC intervention threshold is raised in this model. Stability control is not switched off." : "VDC remains in its normal intervention setting."}</p></div>
      </Reveal>
    </section>
  );
}
