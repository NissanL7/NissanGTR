export type SceneId =
  | "ignition"
  | "bloodline"
  | "takumi"
  | "dynamometer"
  | "attesa"
  | "control"
  | "specification"
  | "departure";

export interface SceneConfig {
  id: SceneId;
  order: string;
  navLabel: string;
  chapter: string;
  title: string;
  atmosphere: "garage" | "archive" | "clean-room" | "dyno" | "bench" | "inspection" | "tunnel";
  scroll: "sticky-film" | "document" | "interactive";
  sound: "idle" | "room" | "engine" | "driveline" | "silent" | "fade";
}

export const scenes: SceneConfig[] = [
  { id: "ignition", order: "00", navLabel: "Ignition", chapter: "Arrival bay", title: "GT-R", atmosphere: "garage", scroll: "sticky-film", sound: "idle" },
  { id: "bloodline", order: "01", navLabel: "Bloodline", chapter: "Archive bay", title: "Three letters. Fifty-five years.", atmosphere: "archive", scroll: "interactive", sound: "room" },
  { id: "takumi", order: "02", navLabel: "Takumi", chapter: "Engine clean room", title: "One engine. One pair of hands.", atmosphere: "clean-room", scroll: "document", sound: "room" },
  { id: "dynamometer", order: "03", navLabel: "VR38 / Dyno", chapter: "Dynamometer", title: "Feel the curve.", atmosphere: "dyno", scroll: "interactive", sound: "engine" },
  { id: "attesa", order: "04", navLabel: "ATTESA E-TS", chapter: "Drivetrain bench", title: "Rear drive. Until it isn’t.", atmosphere: "bench", scroll: "interactive", sound: "driveline" },
  { id: "control", order: "05", navLabel: "Control", chapter: "Chassis bench", title: "Three switches. One character.", atmosphere: "bench", scroll: "interactive", sound: "silent" },
  { id: "specification", order: "06", navLabel: "Specification", chapter: "Inspection light", title: "The measure of the machine.", atmosphere: "inspection", scroll: "document", sound: "silent" },
  { id: "departure", order: "07", navLabel: "Departure", chapter: "Tunnel", title: "Legends don’t stand still.", atmosphere: "tunnel", scroll: "sticky-film", sound: "fade" },
];

export const sceneIds = scenes.map((scene) => scene.id);
