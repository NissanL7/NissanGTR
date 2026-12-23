import { ControlSystemId } from "../data/gtr";

export default function MechanismDiagram({ system, rModes }: { system: ControlSystemId; rModes: Record<"transmission" | "suspension" | "vdc", boolean> }) {
  return (
    <svg key={system} className={`mechanism-diagram mechanism-${system}`} viewBox="0 0 520 520" role="img" aria-label={`${system} technical diagram`}>
      <g className="mechanism-guides"><circle cx="260" cy="260" r="210" /><circle cx="260" cy="260" r="155" /><path d="M30 260H490M260 30V490" /></g>
      {system === "transmission" && <g className="transmission-drawing">
        <circle className={rModes.transmission ? "active-part" : ""} cx="190" cy="205" r="69" /><circle cx="330" cy="205" r="69" />
        <circle cx="190" cy="205" r="48" /><circle cx="330" cy="205" r="48" />
        <path d="M190 136V274M330 136V274M190 205H330M190 274V365H110M330 274V365H410M110 365H410" />
        {[0,1,2,3,4,5].map((i) => <g key={i}><circle cx={140 + i * 48} cy="365" r={18 + (i % 2) * 6} /><path d={`M${140 + i * 48} 337V393`} /></g>)}
        <path className="flow-line" d="M260 80V136M260 274V310M260 410V455" />
        <text x="190" y="210" textAnchor="middle">CLUTCH A / ODD</text><text x="330" y="210" textAnchor="middle">CLUTCH B / EVEN</text>
        <text x="260" y="478" textAnchor="middle">OUTPUT / REAR TRANSAXLE</text>
      </g>}
      {system === "suspension" && <g className="suspension-drawing">
        <circle cx="335" cy="284" r="113" /><circle cx="335" cy="284" r="78" /><circle cx="335" cy="284" r="15" />
        <path d="M120 160L276 254 335 284M120 397L276 314 335 284M120 160V397M105 160H135M105 397H135" />
        <path className={rModes.suspension ? "active-part damper" : "damper"} d="M175 120L255 244" />
        <path className="coil" d="M169 137L196 132 184 157 213 151 201 177 230 171 218 197 246 191 238 218" />
        <path d="M335 171V65M325 65H345M335 397V456" />
        <text x="72" y="445">DOUBLE WISHBONE / FRONT STUDY</text>
      </g>}
      {system === "brakes" && <g className="brakes-drawing">
        <circle cx="260" cy="260" r="174" /><circle cx="260" cy="260" r="132" /><circle cx="260" cy="260" r="50" /><circle cx="260" cy="260" r="19" />
        {Array.from({ length: 20 }, (_, i) => <circle key={i} cx={260 + Math.cos(i / 20 * Math.PI * 2) * 151} cy={260 + Math.sin(i / 20 * Math.PI * 2) * 151} r="3" />)}
        {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={260 + Math.cos(i / 5 * Math.PI * 2) * 36} cy={260 + Math.sin(i / 5 * Math.PI * 2) * 36} r="5" />)}
        <path className="caliper" d="M386 137Q450 152 449 252L422 309 381 294 397 240 376 186Z" />
        <path className="flow-line" d="M410 109V68H462" /><text x="468" y="72">6 PISTON</text>
        <text x="260" y="475" textAnchor="middle">VENTILATED ROTOR / SERVICE VIEW</text>
      </g>}
      {system === "modes" && <g className="modes-drawing">
        {(["transmission", "suspension", "vdc"] as const).map((mode, i) => <g key={mode} transform={`translate(${95 + i * 130} 0)`} className={rModes[mode] ? "mode-active" : ""}>
          <rect x="0" y="105" width="70" height="285" /><path d="M35 135V360M17 165H53M17 240H53M17 315H53" />
          <rect className="mode-handle" x="12" y={rModes[mode] ? 137 : 304} width="46" height="45" />
          <text transform={`translate(35 425) rotate(-90)`} textAnchor="end">{mode.toUpperCase()}</text>
          <text x="35" y="85" textAnchor="middle">{rModes[mode] ? "R" : "N"}</text>
        </g>)}
      </g>}
    </svg>
  );
}
