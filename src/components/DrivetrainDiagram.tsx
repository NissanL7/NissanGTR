import { CSSProperties } from "react";

interface DiagramProps {
  front: number;
  rear: number;
  throttle: number;
  steering: number;
  slipIndex: number;
  wheels: { frontLeft: number; frontRight: number; rearLeft: number; rearRight: number };
}

export default function DrivetrainDiagram({ front, rear, throttle, steering, slipIndex, wheels }: DiagramProps) {
  const style = {
    "--front-opacity": Math.max(.12, front / 50),
    "--rear-opacity": Math.max(.2, rear / 100),
    "--flow-time": `${Math.max(.35, 1.7 - throttle / 100 * 1.3)}s`,
    "--yaw": `${steering * .08}deg`,
  } as CSSProperties;
  const wheelData = [
    { key: "frontLeft", x: 146, y: 158, value: wheels.frontLeft, label: "FL" },
    { key: "frontRight", x: 398, y: 158, value: wheels.frontRight, label: "FR" },
    { key: "rearLeft", x: 146, y: 480, value: wheels.rearLeft, label: "RL" },
    { key: "rearRight", x: 398, y: 480, value: wheels.rearRight, label: "RR" },
  ];

  return (
    <svg className={`drivetrain-diagram ${slipIndex > 65 ? "high-slip" : ""}`} style={style} viewBox="0 0 600 680" role="img" aria-label={`Modeled torque distribution: ${Math.round(front)} percent front, ${100 - Math.round(front)} percent rear`}>
      <g className="bench-guides"><path d="M40 80H560M40 600H560M85 40V640M515 40V640" /><path d="M50 340H550" strokeDasharray="2 8" /></g>
      <g className="chassis-yaw">
        <path className="chassis-outline" d="M242 75Q300 48 358 75L407 133 430 267 424 489 385 571Q300 611 215 571L176 489 170 267 193 133Z" />
        <path className="chassis-inner" d="M218 159L245 111Q300 88 355 111L382 159 388 297 365 321H235L212 297ZM231 348H369L383 489 355 546Q300 567 245 546L217 489Z" />
        <path className="glass-line" d="M224 294H376M236 354H364M300 103V556" />
        <g className="engine-block"><rect x="247" y="145" width="106" height="93" /><path d="M260 162H340M260 179H340M260 196H340M260 213H340" /><text x="300" y="132" textAnchor="middle">VR38 / FRONT</text></g>
        <g className="transaxle-block"><rect x="254" y="452" width="92" height="65" /><path d="M268 466H332M268 482H332M268 498H332" /><text x="300" y="543" textAnchor="middle">TRANSAXLE / REAR</text></g>
        <path className="prop-shaft" d="M300 238V452" />
        <path className="torque-path rear-path" d="M300 238V452" />
        <path className="torque-path front-path" d="M300 474L377 424V278L300 220" />
        <path className="axle-path front-axle" d="M181 192H419" />
        <path className="axle-path rear-axle" d="M181 513H419" />
        <circle className="transfer-node" cx="300" cy="474" r="9" />
        {wheelData.map((wheel) => (
          <g className="torque-wheel" key={wheel.key}>
            <rect x={wheel.x} y={wheel.y} width="56" height="105" rx="13" />
            <path d={`M${wheel.x + 12} ${wheel.y + 17}H${wheel.x + 44}M${wheel.x + 12} ${wheel.y + 88}H${wheel.x + 44}`} />
            <text x={wheel.x + 28} y={wheel.y + 52} textAnchor="middle">{wheel.label}</text>
            <text className="wheel-value" x={wheel.x + 28} y={wheel.y + 69} textAnchor="middle">{wheel.value.toFixed(1)}%</text>
          </g>
        ))}
        <text className="diagram-direction" x="300" y="42" textAnchor="middle">DIRECTION OF TRAVEL ↑</text>
      </g>
      <g className="diagram-legend"><text x="42" y="655">MODEL OUTPUT / TOTAL TORQUE = 100%</text><text x="558" y="655" textAnchor="end">SLIP INDEX {Math.round(slipIndex).toString().padStart(2, "0")}</text></g>
    </svg>
  );
}
