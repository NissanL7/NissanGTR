import { useState } from "react";
import { ArrowUpRight, Printer } from "lucide-react";
import { specificationRows, TrimId, trims, UnitSystem } from "../data/gtr";
import { useAudio } from "../audio/AudioProvider";
import { Reveal, SceneHeader } from "./Reveal";

export default function Specification() {
  const [trim, setTrim] = useState<TrimId>("premium");
  const [units, setUnits] = useState<UnitSystem>("us");
  const { relay } = useAudio();
  const trimInfo = trims.find((item) => item.id === trim)!;
  const power = specificationRows.find((row) => row.label.startsWith("Power"))!.values[trim][units];
  const torque = specificationRows.find((row) => row.label === "Torque")!.values[trim][units].split(" /")[0];

  const chooseTrim = (id: TrimId) => { setTrim(id); relay(); };
  const chooseUnits = (system: UnitSystem) => { setUnits(system); relay(); };

  return (
    <section id="specification" className="specification scene section-pad" aria-labelledby="specification-heading">
      <SceneHeader id="specification" aside="US-market 2024 reference figures. Switch trims and units; every value comes from the same specification dataset." />
      <div className="trim-selector" role="group" aria-label="Select GT-R trim">
        {trims.map((item, index) => <button key={item.id} type="button" aria-pressed={trim === item.id} onClick={() => chooseTrim(item.id)}><span>0{index + 1}</span><strong>{item.label}</strong></button>)}
        <div className="unit-selector" aria-label="Measurement units"><button type="button" aria-pressed={units === "us"} onClick={() => chooseUnits("us")}>US</button><button type="button" aria-pressed={units === "metric"} onClick={() => chooseUnits("metric")}>Metric</button></div>
      </div>
      <Reveal className="trim-summary">
        <div key={trim} className="trim-summary-main"><span>Selected specification / 2024</span><h3>GT-R {trimInfo.label}</h3><p>{trimInfo.note}</p></div>
        <div key={`${trim}-${units}-figures`} className="trim-summary-figures"><div><span>Power</span><strong>{power}</strong></div><div><span>Peak torque</span><strong>{torque}</strong></div></div>
      </Reveal>

      <Reveal className="spec-table-wrap">
        <table className="spec-table">
          <caption>2024 GT-R Premium, T-spec and Nismo technical comparison</caption>
          <thead><tr><th scope="col">Inspection item</th>{trims.map((item) => <th key={item.id} scope="col" className={trim === item.id ? "selected" : ""}><button type="button" onClick={() => chooseTrim(item.id)} aria-label={`Select ${item.label}`}>{item.label}<i /></button></th>)}</tr></thead>
          <tbody key={units}>{specificationRows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{trims.map((item) => <td key={item.id} className={trim === item.id ? "selected" : ""}>{row.values[item.id][units]}</td>)}</tr>)}</tbody>
        </table>
      </Reveal>
      <div className="spec-footer">
        <p>Reference: 2024 US model-year materials. Figures and equipment can vary by market and model year. “Not listed” means the cited 2024 Premium/T-spec material does not list a front LSD; it does not describe the differential’s internal design.</p>
        <div className="spec-actions">
          <button type="button" onClick={() => window.print()}><Printer size={15} />Print / save sheet</button>
          <a href="https://usa.nissannews.com/en-US/releases/2024-nissan-gt-r-receives-updated-aerodynamics-t-spec-special-edition-and-heritage-paint-options" target="_blank" rel="noreferrer">Nissan source<ArrowUpRight size={14} /></a>
          <a href="https://www.nissanusa.com/content/dam/Nissan/us/vehicle-brochures/2024/2024-nissan-gt-r-brochure-en.pdf" target="_blank" rel="noreferrer">2024 brochure<ArrowUpRight size={14} /></a>
        </div>
      </div>
    </section>
  );
}
