// Kumiko Pattern Definitions
// Traditional Japanese woodworking patterns for generative art

export interface Point {
  x: number;
  y: number;
}

export interface Line {
  start: Point;
  end: Point;
  strokeWidth?: number;
}

export interface KumikoPattern {
  name: string;
  lines: Line[];
}

// Utility function to create normalized patterns (0-1 coordinate system)
const createLine = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  strokeWidth = 1,
): Line => ({
  start: { x: x1, y: y1 },
  end: { x: x2, y: y2 },
  strokeWidth,
});

export const KUMIKO_PATTERNS: Record<string, KumikoPattern> = {
  TRIANGLE: {
    name: "Triangle",
    lines: [
      createLine(0, 0, 0, 1),
      createLine(1, 0, 0, 1),
      createLine(1, 0, 0, 0),
    ],
  },
  CROSS: {
    name: "Cross",
    lines: [
      createLine(0.33, 0.33, 0, 1),
      createLine(0.33, 0.33, 1, 0),
      createLine(0.33, 0.33, 0, 0),
    ],
  },
  PARRALEL: {
    name: "Parralel",
    lines: [
      createLine(0.85, 0.15, 0, 0.15),
      createLine(0.15, 0, 0.15, 0.85),
      createLine(0.85, 0, 0, 0.85),
    ],
  },
  HEX: {
    name: "Cross small",
    lines: [
      createLine(0.5, 0, 0.33, 0.33),
      createLine(0, 0.5, 0.33, 0.33),
      createLine(0.5, 0.5, 0.33, 0.33),
    ],
  },
  HEX_SMALL: {
    name: "Hex small",
    lines: [
      // central cross
      createLine(0.33, 0.33, 0.16, 0.66),
      createLine(0.33, 0.33, 0.66, 0.16),
      createLine(0.33, 0.33, 0.166, 0.16),

      createLine(0, 0.2, 0.166, 0.16),
      createLine(0.2, 0, 0.166, 0.16),

      createLine(0.8, 0, 0.66, 0.16),
      createLine(0.8, 0.2, 0.66, 0.16),

      createLine(0, 0.8, 0.16, 0.66),
      createLine(0.2, 0.8, 0.16, 0.66),
    ],
  },
};

export const getPatternNames = (): string[] => {
  return Object.keys(KUMIKO_PATTERNS);
};

export const getPatternByName = (name: string): KumikoPattern | null => {
  return KUMIKO_PATTERNS[name] || null;
};
