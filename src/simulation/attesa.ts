export type Surface = "dry" | "wet" | "snow";
export interface AttesaInput { surface: Surface; throttle: number; steering: number; speed: number; }

const clamp = (value: number, min = 0, max = 100) => Math.min(max, Math.max(min, value));
export const gripLevels: Record<Surface, number> = { dry: 1, wet: 0.68, snow: 0.38 };

/** Transparent teaching rules, intentionally not represented as Nissan's proprietary calibration. */
export function calculateTorque(input: AttesaInput) {
  const grip = gripLevels[input.surface];
  const throttle = clamp(input.throttle) / 100;
  const turn = Math.abs(clamp(input.steering, -45, 45)) / 45;
  const lowSpeed = Math.max(0, 1 - clamp(input.speed, 0, 240) / 80);
  const slipDemand = throttle * (1.2 - grip) * 0.65 + turn * throttle * 0.25;
  const front = clamp(2 + throttle * 12 + (1 - grip) * 32 + turn * 10 + lowSpeed * throttle * 8 + slipDemand * 10, 2, 50);
  const rear = 100 - front;
  const bias = input.steering / 45 * 0.08;
  const wheels = {
    frontLeft: front / 2 * (1 + bias),
    frontRight: front / 2 * (1 - bias),
    rearLeft: rear / 2 * (1 + bias * 0.6),
    rearRight: rear / 2 * (1 - bias * 0.6),
  };
  const slipIndex = clamp(throttle * (1.12 - grip) * 100 + turn * throttle * 32 - input.speed * 0.04);
  const interpretation = front >= 40
    ? { title: "Maximum stabilization", body: "The model approaches a 50:50 ceiling as low-grip demand, steering and throttle combine." }
    : front >= 25
      ? { title: "Front axle assisting", body: "More torque is sent forward to stabilize the chassis while the rear axle retains the larger share." }
      : front >= 10
        ? { title: "Balancing the exit", body: "A moderate front allocation supports traction without erasing the rear-driven character." }
        : { title: "Rear-biased", body: "With little modeled slip demand, the front axle receives only a small torque share." };
  return { front, rear, wheels, slipIndex, grip, interpretation };
}
