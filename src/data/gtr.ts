export interface Generation {
  year: string;
  chassis: string;
  name: string;
  engine: string;
  output: string;
  drive: string;
  thesis: string;
  story: string;
  profile: "pgc10" | "kpgc110" | "r32" | "r34" | "r35" | "r35facelift";
}

export const generations: Generation[] = [
  {
    year: "1969", chassis: "PGC10", name: "Hakosuka", engine: "2.0L S20 / inline-six", output: "160 PS", drive: "Front engine / rear drive",
    thesis: "A racing engine finds the road.",
    story: "The first Skyline GT-R paired Prince’s competition-derived S20 with a four-door sedan body. Its purpose was explicit: take the GT-R racing, then let the name speak on the road.",
    profile: "pgc10",
  },
  {
    year: "1973", chassis: "KPGC110", name: "Kenmeri", engine: "2.0L S20 / inline-six", output: "160 PS", drive: "Front engine / rear drive",
    thesis: "A brief second chapter.",
    story: "The second-generation GT-R retained the S20 and added a more sculpted two-door body. Emissions pressures and the oil crisis made its production run exceptionally short, turning rarity into part of its mythology.",
    profile: "kpgc110",
  },
  {
    year: "1989", chassis: "BNR32", name: "Godzilla", engine: "2.6L RB26DETT / twin-turbo", output: "280 PS", drive: "ATTESA E-TS / all-wheel drive",
    thesis: "Technology becomes the weapon.",
    story: "Sixteen years later, the GT-R returned around Group A ambitions. The RB26, ATTESA E-TS and Super-HICAS created a devastating touring-car package—and an Australian nickname that outlived the race program.",
    profile: "r32",
  },
  {
    year: "1999", chassis: "BNR34", name: "The interface", engine: "2.6L RB26DETT / twin-turbo", output: "280 PS", drive: "ATTESA E-TS Pro / all-wheel drive",
    thesis: "The driver gets a data stream.",
    story: "The R34 condensed the formula into a shorter, tauter chassis. Its multifunction display put boost, temperature and driver-selected telemetry in the cabin decades before performance data became routine.",
    profile: "r34",
  },
  {
    year: "2007", chassis: "R35", name: "A car of its own", engine: "3.8L VR38DETT / twin-turbo", output: "480 PS at launch", drive: "ATTESA E-TS / rear transaxle",
    thesis: "GT-R drops the Skyline name.",
    story: "The R35 was engineered as a standalone supercar on the Premium Midship platform. A hand-built V6 sat ahead of the driver; the dual-clutch transaxle moved aft to rebalance the chassis.",
    profile: "r35",
  },
  {
    year: "2024", chassis: "R35", name: "Refined force", engine: "3.8L VR38DETT / twin-turbo", output: "565 hp / Nismo 600 hp", drive: "ATTESA E-TS / all-wheel drive",
    thesis: "Seventeen years of revision, one identity.",
    story: "The 2024 update introduced new aero surfaces and the T-spec while preserving the essential layout. Nismo added a front limited-slip differential; every VR38 still carried the discipline of takumi assembly.",
    profile: "r35facelift",
  },
];

export type TrimId = "premium" | "tspec" | "nismo";
export type UnitSystem = "us" | "metric";
export type LocalValue = { us: string; metric: string };

export const trims: { id: TrimId; label: string; note: string }[] = [
  { id: "premium", label: "Premium", note: "The core R35: hand-built VR38, rear transaxle and Bilstein DampTronic control." },
  { id: "tspec", label: "T-spec", note: "A focused bridge: wider front bodywork, carbon-ceramic braking and exclusive finish details." },
  { id: "nismo", label: "Nismo", note: "GT3-derived turbochargers, carbon bodywork and, for 2024, a front limited-slip differential." },
];

const fixed = (value: string): LocalValue => ({ us: value, metric: value });

export const specificationRows: { label: string; values: Record<TrimId, LocalValue> }[] = [
  { label: "Engine", values: { premium: fixed("3.8L twin-turbo V6"), tspec: fixed("3.8L twin-turbo V6"), nismo: fixed("Nismo-tuned 3.8L twin-turbo V6") } },
  { label: "Power @ 6,800 rpm", values: { premium: { us: "565 hp", metric: "421 kW" }, tspec: { us: "565 hp", metric: "421 kW" }, nismo: { us: "600 hp", metric: "447 kW" } } },
  { label: "Torque", values: { premium: { us: "467 lb-ft / 3,300–5,800", metric: "633 Nm / 3,300–5,800" }, tspec: { us: "467 lb-ft / 3,300–5,800", metric: "633 Nm / 3,300–5,800" }, nismo: { us: "481 lb-ft / 3,600–5,800", metric: "652 Nm / 3,600–5,800" } } },
  { label: "Transmission", values: { premium: fixed("6-speed dual-clutch / rear transaxle"), tspec: fixed("6-speed dual-clutch / rear transaxle"), nismo: fixed("6-speed dual-clutch / rear transaxle") } },
  { label: "Drive", values: { premium: fixed("ATTESA E-TS all-wheel drive"), tspec: fixed("ATTESA E-TS all-wheel drive"), nismo: fixed("ATTESA E-TS all-wheel drive") } },
  { label: "Front limited-slip differential", values: { premium: fixed("Not listed"), tspec: fixed("Not listed"), nismo: fixed("Standard / 2024") } },
  { label: "Braking hardware", values: { premium: fixed("Brembo / 6-piston front, 4-piston rear"), tspec: fixed("Brembo carbon-ceramic"), nismo: { us: "Carbon-ceramic / 16.1 in front, 15.3 in rear", metric: "Carbon-ceramic / 410 mm front, 390 mm rear" } } },
  { label: "Suspension", values: { premium: fixed("Bilstein DampTronic"), tspec: fixed("Bilstein DampTronic / specific tuning"), nismo: fixed("Nismo-tuned Bilstein DampTronic") } },
  { label: "Overall length", values: { premium: { us: "185.4 in", metric: "4,710 mm" }, tspec: { us: "185.4 in", metric: "4,710 mm" }, nismo: { us: "184.6 in", metric: "4,690 mm" } } },
  { label: "Wheelbase", values: { premium: { us: "109.4 in", metric: "2,780 mm" }, tspec: { us: "109.4 in", metric: "2,780 mm" }, nismo: { us: "109.4 in", metric: "2,780 mm" } } },
  { label: "EPA city / highway / combined", values: { premium: { us: "16 / 22 / 18 mpg", metric: "14.7 / 10.7 / 13.1 L/100 km" }, tspec: { us: "16 / 22 / 18 mpg", metric: "14.7 / 10.7 / 13.1 L/100 km" }, nismo: { us: "16 / 22 / 18 mpg", metric: "14.7 / 10.7 / 13.1 L/100 km" } } },
];

export const controlSystems = [
  {
    id: "transmission", index: "01", label: "GR6 transaxle", kicker: "Two clutches. Six forward ratios.",
    body: "The gearbox sits at the rear, integrated with the differential and transfer case. One clutch manages odd gears, the other even gears, allowing the next ratio to be prepared before a shift.",
    fact: "Rear-mounted transaxle / steering-wheel paddles",
  },
  {
    id: "suspension", index: "02", label: "DampTronic", kicker: "Damping that reads the road.",
    body: "Bilstein DampTronic adjusts damper force through driver-selectable settings. The hardware layout pairs double wishbones at the front with a multi-link rear, balancing ride compliance against camber and body control.",
    fact: "Double wishbone front / multi-link rear",
  },
  {
    id: "brakes", index: "03", label: "Braking", kicker: "The other half of speed.",
    body: "Premium uses a Nissan/Brembo system with six-piston front and four-piston rear calipers. Nismo’s larger carbon-ceramic rotors reduce unsprung mass and are engineered for repeated high-energy stops.",
    fact: "Nismo rotors: 410 mm front / 390 mm rear",
  },
  {
    id: "modes", index: "04", label: "R-mode logic", kicker: "Three decisions, left to the driver.",
    body: "Separate switches alter transmission shift logic, suspension damping and Vehicle Dynamic Control thresholds. VDC R-mode permits more slip before intervention; selecting it is not the same as switching stability control off.",
    fact: "Transmission / suspension / VDC — independently selectable",
  },
] as const;

export type ControlSystemId = typeof controlSystems[number]["id"];
