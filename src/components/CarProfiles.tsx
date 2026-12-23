import { Generation } from "../data/gtr";

export default function CarProfile({ type }: { type: Generation["profile"] }) {
  const modern = type === "r35" || type === "r35facelift";
  const r32 = type === "r32";
  const r34 = type === "r34";
  return (
    <svg className="car-profile" viewBox="0 0 900 280" role="img" aria-label={`${type.toUpperCase()} side elevation illustration`}>
      <g className="profile-ground"><path d="M35 237H865" /><path d="M90 246H250M650 246H810" /></g>
      {modern ? (
        <g className="profile-body">
          <path d="M74 199L87 160 151 143 242 127 337 64 451 45 572 53 673 115 778 132 819 155 831 195 802 208 746 208C737 151 643 150 630 208H285C274 150 180 151 166 208H96Z" />
          <path d="M261 124L351 75 447 60 465 121ZM481 60L561 67 641 117 485 121Z" />
          <path d="M89 163L173 156 151 176 83 179M777 143L817 157 823 174 769 169M316 133H605M468 61L474 123M313 139L298 193M615 133L635 194" />
          <path d="M686 110L756 103 762 110 689 119M732 106V128" />
          {type === "r35facelift" && <path className="profile-accent" d="M78 197L166 196M746 196H825M119 150L161 143" />}
        </g>
      ) : (
        <g className="profile-body">
          <path d={r34 ? "M75 202L88 157 192 137 295 125 385 64 533 60 650 119 781 137 820 161 824 201 749 207C738 151 644 151 630 207H280C269 151 176 151 161 207H91Z" : r32 ? "M73 201L86 159 191 140 283 129 379 71 528 65 641 122 781 140 819 160 826 200 749 207C738 151 644 151 630 207H280C269 151 176 151 161 207H90Z" : "M73 202L84 158 192 143 278 137 364 83 512 75 623 128 778 143 818 161 825 201 749 207C738 151 644 151 630 207H280C269 151 176 151 161 207H90Z"} />
          <path d={r34 || r32 ? "M302 124L392 79 453 75 453 122ZM469 75L521 76 613 120 469 122Z" : "M298 132L376 94 437 87 437 128ZM453 86L505 86 590 125 453 128Z"} />
          <path d="M88 160H172V177H84M777 145L818 161 821 178H774M454 77V126M305 135L292 193M615 133L631 193M174 187H267M640 187H754" />
          {(r32 || r34) && <path d="M669 111L764 105 768 114 672 120M714 112V133" />}
          {type === "pgc10" && <path d="M460 136H604M464 139V192M206 145V134M220 145V134" />}
          {type === "kpgc110" && <path d="M115 146L161 141M674 125L723 132" />}
        </g>
      )}
      {[218, 688].map((cx) => (
        <g className="profile-wheel" key={cx}>
          <circle cx={cx} cy="202" r="57" /><circle cx={cx} cy="202" r="37" /><circle cx={cx} cy="202" r="7" />
          {[0, 45, 90, 135].map((angle) => <path key={angle} d={`M${cx - 29} 202H${cx + 29}`} transform={`rotate(${angle} ${cx} 202)`} />)}
        </g>
      ))}
      <g className="profile-measure"><path d="M161 265V252M749 265V252M161 259H749" /><path d="M161 259L172 254V264ZM749 259L738 254V264Z" /></g>
    </svg>
  );
}
