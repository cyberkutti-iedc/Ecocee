export const KODE_MOTION = {
  duration: {
    fast: 0.12,
    base: 0.2,
    medium: 0.32,
    slow: 0.6,
    choreo: 1.0,
  },
  easing: {
    emphasized: [0.2, 0, 0, 1] as const,
    decelerate: [0.05, 0.7, 0.1, 1] as const,
    accelerate: [0.3, 0, 0.8, 0.15] as const,
  },
  spring: {
    snappy: { type: "spring" as const, stiffness: 460, damping: 32, mass: 0.8 },
    press: { type: "spring" as const, stiffness: 520, damping: 28 },
    pupil: { stiffness: 280, damping: 22, mass: 0.4 },
    stage: { stiffness: 160, damping: 24, mass: 0.9 },
  },
  staggerStep: 0.045,
} as const;
