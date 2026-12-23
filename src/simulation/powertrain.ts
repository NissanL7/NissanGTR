export const GEAR_RATIOS = [4.056, 2.301, 1.595, 1.248, 1.001, 0.796];
export const FINAL_DRIVE = 3.7;
const WHEEL_RADIUS_M = 0.344;
const MASS_KG = 1765;
const DRIVETRAIN_EFFICIENCY = 0.85;

export interface PowertrainState {
  rpm: number;
  speed: number; // m/s
  gear: number;
  shiftTime: number;
  elapsed: number;
  distance: number;
  peakPower: number;
  peakTorque: number;
  maxSpeed: number;
  limiter: boolean;
}

export const initialPowertrain: PowertrainState = {
  rpm: 0, speed: 0, gear: 1, shiftTime: 0, elapsed: 0, distance: 0,
  peakPower: 0, peakTorque: 0, maxSpeed: 0, limiter: false,
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Full-load curve shaped to published 2024 Premium peaks; educational, not factory data. */
export function torqueAtRpm(rpm: number): number {
  if (rpm < 900) return 0;
  if (rpm < 2200) return lerp(145, 355, smooth((rpm - 900) / 1300));
  if (rpm < 3300) return lerp(355, 467, smooth((rpm - 2200) / 1100));
  if (rpm <= 5800) return 467 - Math.sin((rpm - 3300) / 2500 * Math.PI) * 3;
  if (rpm < 6400) return lerp(467, 462, smooth((rpm - 5800) / 600));
  if (rpm < 6800) return lerp(462, 436.4, smooth((rpm - 6400) / 400));
  return lerp(436.4, 280, clamp((rpm - 6800) / 600, 0, 1));
}

export function powerAtRpm(rpm: number) {
  return torqueAtRpm(rpm) * rpm / 5252;
}

export function createCurvePoints(count = 90) {
  return Array.from({ length: count }, (_, index) => {
    const rpm = 900 + index / (count - 1) * 6500;
    return { rpm, torque: torqueAtRpm(rpm), power: powerAtRpm(rpm) };
  });
}

export function shiftGear(state: PowertrainState, direction: -1 | 1): PowertrainState {
  const gear = clamp(state.gear + direction, 1, 6);
  if (gear === state.gear || state.shiftTime > 0) return state;
  return { ...state, gear, shiftTime: 0.18 };
}

/** A single fixed-step-friendly powertrain integration. No random or pre-scripted results. */
export function stepPowertrain(
  previous: PowertrainState,
  throttleInput: number,
  delta: number,
  running: boolean,
  automatic: boolean,
): PowertrainState {
  const dt = clamp(delta, 0, 0.05);
  const throttle = clamp(throttleInput, 0, 1);
  let { gear, shiftTime } = previous;
  const ratio = GEAR_RATIOS[gear - 1];
  const wheelRpm = previous.speed * ratio * FINAL_DRIVE * 60 / (2 * Math.PI * WHEEL_RADIUS_M);
  const launchAssist = running ? clamp(1 - previous.speed / 3, 0, 1) * throttle * 1400 : 0;
  const targetRpm = running ? Math.max(900, wheelRpm + launchAssist) : Math.max(0, wheelRpm);
  const rpmResponse = Math.min(1, dt * (running ? 15 : 3.5));
  let rpm = previous.rpm + (targetRpm - previous.rpm) * rpmResponse;
  rpm = clamp(rpm, 0, 7500);
  const limiter = running && rpm >= 7380;
  const fullTorque = torqueAtRpm(rpm);
  const deliveredTorque = running && shiftTime <= 0 && !limiter ? fullTorque * throttle : 0;
  const wheelForce = deliveredTorque * ratio * FINAL_DRIVE * DRIVETRAIN_EFFICIENCY / WHEEL_RADIUS_M;
  const aeroDrag = 0.5 * 1.225 * 0.26 * 2.0 * previous.speed * previous.speed;
  const rolling = previous.speed > 0.02 ? 175 : 0;
  const coastingLoss = !running || throttle < 0.02 ? 85 + previous.speed * 4 : 0;
  const acceleration = (wheelForce - aeroDrag - rolling - coastingLoss) / MASS_KG;
  let speed = Math.max(0, previous.speed + acceleration * dt);
  if (speed < 0.015 && throttle < 0.02) speed = 0;

  shiftTime = Math.max(0, shiftTime - dt);
  if (running && automatic && shiftTime <= 0) {
    if (rpm > 7000 && gear < 6 && speed > 4) {
      gear += 1;
      shiftTime = 0.18;
    } else if (rpm < 1550 && gear > 1 && speed > 3) {
      gear -= 1;
      shiftTime = 0.12;
    }
  }

  const currentPower = powerAtRpm(rpm) * (running ? throttle : 0);
  const currentTorque = fullTorque * (running ? throttle : 0);
  return {
    rpm: speed === 0 && !running ? Math.max(0, rpm - dt * 900) : rpm,
    speed,
    gear,
    shiftTime,
    elapsed: previous.elapsed + (running ? dt : 0),
    distance: previous.distance + speed * dt,
    peakPower: Math.max(previous.peakPower, currentPower),
    peakTorque: Math.max(previous.peakTorque, currentTorque),
    maxSpeed: Math.max(previous.maxSpeed, speed),
    limiter,
  };
}
