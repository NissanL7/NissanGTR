import { KeyboardEvent, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { generations } from "../data/gtr";
import { scenes } from "../data/scenes";
import { useAudio } from "../audio/AudioProvider";
import CarProfile from "./CarProfiles";
import { Reveal, SceneHeader } from "./Reveal";

export default function Bloodline() {
  const [selected, setSelected] = useState(4);
  const [photoError, setPhotoError] = useState(false);
  const { relay } = useAudio();
  const generation = generations[selected];

  const select = (index: number) => {
    setSelected((index + generations.length) % generations.length);
    relay();
  };
  const onKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (selected + 1) % generations.length;
    if (event.key === "ArrowLeft") next = (selected - 1 + generations.length) % generations.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = generations.length - 1;
    if (next === null) return;
    event.preventDefault();
    select(next);
    event.currentTarget.querySelectorAll<HTMLButtonElement>("button")[next]?.focus();
  };

  return (
    <section id="bloodline" className="bloodline scene section-pad" aria-labelledby="bloodline-heading">
      <SceneHeader id="bloodline" aside="The R35 did not appear from nowhere. Select a station on the chassis line to trace the ideas that survived." />
      <div className="bloodline-stage">
        <div className={`lineage-photo ${photoError ? "has-error" : ""}`} aria-hidden="true">
          {!photoError && <img
            src="https://images.pexels.com/photos/11585908/pexels-photo-11585908.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200"
            srcSet="https://images.pexels.com/photos/11585908/pexels-photo-11585908.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=500&w=640 640w, https://images.pexels.com/photos/11585908/pexels-photo-11585908.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200 1200w, https://images.pexels.com/photos/11585908/pexels-photo-11585908.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1100&w=1600 1600w"
            sizes="(max-width: 800px) 100vw, 38vw"
            alt="" loading="lazy" decoding="async" onError={() => setPhotoError(true)}
          />}
          <span>{photoError ? "Photographic layer unavailable / technical profile active" : "Detail study / light into metal"}</span>
        </div>
        <Reveal className="generation-copy">
          <div key={generation.year} className="generation-swap">
            <span className="generation-chassis">{generation.chassis} / {generation.name}</span>
            <strong className="generation-year">{generation.year}</strong>
            <h3>{generation.thesis}</h3>
            <p>{generation.story}</p>
          </div>
        </Reveal>
        <Reveal className="generation-profile" delay={100}>
          <div key={`${generation.year}-car`} className="profile-swap"><CarProfile type={generation.profile} /></div>
          <div className="generation-telemetry">
            <span><small>Engine</small>{generation.engine}</span>
            <span><small>Quoted output</small>{generation.output}</span>
            <span><small>Layout</small>{generation.drive}</span>
          </div>
        </Reveal>
      </div>

      <div className="generation-controls">
        <div className="generation-arrows">
          <button type="button" onClick={() => select(selected - 1)} aria-label="Previous GT-R generation"><ArrowLeft size={19} /></button>
          <button type="button" onClick={() => select(selected + 1)} aria-label="Next GT-R generation"><ArrowRight size={19} /></button>
        </div>
        <div className="generation-tabs" role="tablist" aria-label="GT-R generations" onKeyDown={onKeys}>
          {generations.map((item, index) => (
            <button key={item.year} type="button" role="tab" aria-selected={selected === index} aria-controls="generation-panel" tabIndex={selected === index ? 0 : -1} onClick={() => select(index)}>
              <span>{item.year}</span><small>{item.chassis}</small>
            </button>
          ))}
          <i className="generation-marker" style={{ left: `${(selected / (generations.length - 1)) * 100}%` }} />
        </div>
        <a className="photo-credit" href="https://www.pexels.com/@ahrphotography" target="_blank" rel="noreferrer">Headlamp photograph / Alex Hoces</a>
      </div>
      <div id="generation-panel" role="tabpanel" className="sr-only">Selected {generation.year} {generation.chassis}</div>
      <div className="scene-number-watermark" aria-hidden="true">{scenes[1].order}</div>
    </section>
  );
}
