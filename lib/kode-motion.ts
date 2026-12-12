export const KODE_MOTION = {
  duration: {
    fast: 120,
    base: 200,
    medium: 320,
    slow: 600,
    choreo: 1000,
  },
  easing: {
    emphasized: "cubic-bezier(0.2, 0, 0, 1)",
    decelerate: "cubic-bezier(0.05, 0.7, 0.1, 1)",
    accelerate: "cubic-bezier(0.3, 0, 0.8, 0.15)",
  },
  staggerStepMs: 45,
} as const;

export const KODE_PALETTE = {
  ink: "#0B0D10",
  surface: "#FFFFFF",
  surfaceRaised: "#F4F5F7",
  stage: "#0B0D10",
  stageRaised: "#14171D",
  borderLight: "#E2E4E9",
  borderDark: "#252A34",
  textLight: "#0B0D10",
  mutedLight: "#525866",
  textDark: "#F4F5F7",
  mutedDark: "#9CA3AF",
  ember: "#FF5B1F",
  emberText: "#D93E07",
  sun: "#FFC233",
  success: "#15803D",
  warning: "#B45309",
  error: "#DC2626",
} as const;
