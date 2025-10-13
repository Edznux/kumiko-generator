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
  nameJapanese: string;
  description: string;
  lines: Line[];
  complexity: "simple" | "medium" | "complex";
  category: "geometric" | "nature" | "abstract";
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
  // Triangle Rhombus - triangles forming diamond shapes
  TRIANGLE_RHOMBUS: {
    name: "Triangle Rhombus",
    nameJapanese: "三角菱",
    description:
      "Triangles forming diamond patterns where points meet their mirrored opposites",
    complexity: "simple",
    category: "geometric",
    lines: [
      // Full triangle outline to emphasize rhombus formation
      createLine(0.5, 0, 0, 1), // Top/bottom point to left corner
      createLine(0, 1, 1, 1), // Left corner to right corner (base)
      createLine(1, 1, 0.5, 0), // Right corner back to top/bottom point
      // Internal lines to show the diamond structure
      createLine(0.25, 0.5, 0.75, 0.5), // Horizontal center line
      createLine(0.5, 0, 0.5, 1), // Vertical line from point to base
    ],
  },

  // Simple triangle outline for clear rhombus visualization
  SIMPLE_TRIANGLE: {
    name: "Simple Triangle",
    nameJapanese: "単純三角",
    description:
      "Clean triangle outlines that form perfect rhombi when tessellated",
    complexity: "simple",
    category: "geometric",
    lines: [
      // Just the triangle outline - clean and simple
      createLine(0.5, 0, 0, 1), // Point to left corner
      createLine(0, 1, 1, 1), // Base line
      createLine(1, 1, 0.5, 0), // Right corner to point
    ],
  },

  // Diamond grid pattern - explicitly shows rhombus formed by triangle pairs
  DIAMOND_GRID: {
    name: "Diamond Grid",
    nameJapanese: "菱格子",
    description:
      "Explicit diamond/rhombus grid where triangle pairs form complete diamonds",
    complexity: "simple",
    category: "geometric",
    lines: [
      // Draw the rhombus outline that will be formed by two triangles
      // This pattern draws lines that will connect across triangle boundaries
      createLine(0, 0.5, 0.5, 0), // Left to top point
      createLine(0.5, 0, 1, 0.5), // Top point to right
      createLine(1, 0.5, 0.5, 1), // Right to bottom point
      createLine(0.5, 1, 0, 0.5), // Bottom point to left
      // Center cross for structure
      createLine(0, 0.5, 1, 0.5), // Horizontal center line
      createLine(0.5, 0, 0.5, 1), // Vertical center line
    ],
  },

  // Perfect rhombus pattern optimized for tessellation
  PERFECT_RHOMBUS: {
    name: "Perfect Rhombus",
    nameJapanese: "完璧菱",
    description:
      "Clean rhombus formation where triangle pairs create perfect diamonds",
    complexity: "simple",
    category: "geometric",
    lines: [
      // Simple triangle outline that will form perfect rhombi when tessellated
      createLine(0.5, 0, 0, 0.866), // From triangle tip to left base corner
      createLine(0, 0.866, 1, 0.866), // Base line of triangle
      createLine(1, 0.866, 0.5, 0), // From right base corner back to tip
    ],
  },

  // Rhombus outline pattern - draws explicit diamond shapes
  RHOMBUS_OUTLINE: {
    name: "Rhombus Outline",
    nameJapanese: "菱形輪郭",
    description:
      "Explicit rhombus outlines that form when triangles meet at their points",
    complexity: "simple",
    category: "geometric",
    lines: [
      // Draw diamond/rhombus shape that spans across triangle boundaries
      createLine(0.5, 0, 0.25, 0.433), // Top point to left middle
      createLine(0.25, 0.433, 0.5, 0.866), // Left middle to bottom point
      createLine(0.5, 0.866, 0.75, 0.433), // Bottom point to right middle
      createLine(0.75, 0.433, 0.5, 0), // Right middle back to top point
      // Center marker
      createLine(0.4, 0.433, 0.6, 0.433), // Small horizontal center line
    ],
  },

  // Test pattern to understand coordinate mapping
  TEST_COORDINATES: {
    name: "Test Coordinates",
    nameJapanese: "座標試験",
    description: "Test pattern to visualize coordinate mapping in triangles",
    complexity: "simple",
    category: "geometric",
    lines: [
      // Draw lines to show coordinate mapping
      createLine(0, 0, 1, 0), // Top edge of coordinate space
      createLine(0, 1, 1, 1), // Bottom edge of coordinate space
      createLine(0, 0, 0, 1), // Left edge of coordinate space
      createLine(1, 0, 1, 1), // Right edge of coordinate space
      createLine(0, 0, 1, 1), // Diagonal from top-left to bottom-right
      createLine(1, 0, 0, 1), // Diagonal from top-right to bottom-left
      createLine(0.5, 0, 0.5, 1), // Vertical center line
      createLine(0, 0.5, 1, 0.5), // Horizontal center line
    ],
  },

  // Basic geometric patterns
  SHIPPO: {
    name: "Shippo",
    nameJapanese: "七宝",
    description: "Seven treasures - interlocking circles",
    complexity: "medium",
    category: "geometric",
    lines: [
      // Outer diamond frame
      createLine(0, 0, 1, 0.5),
      // Inner cross
      createLine(1, 0.5, 0, 1),
      // Corner decorations
      createLine(0, 0, 0, 1),
    ],
  },

  // ASANOHA: {
  //   name: "Asanoha",
  //   nameJapanese: "麻の葉",
  //   description: "Hemp leaf - hexagonal star pattern",
  //   complexity: "complex",
  //   category: "nature",
  //   lines: [
  //     // Central hexagon
  //     createLine(0.5, 0.2, 0.8, 0.35),
  //     createLine(0.8, 0.35, 0.8, 0.65),
  //     createLine(0.8, 0.65, 0.5, 0.8),
  //     createLine(0.5, 0.8, 0.2, 0.65),
  //     createLine(0.2, 0.65, 0.2, 0.35),
  //     createLine(0.2, 0.35, 0.5, 0.2),
  //     // Inner star
  //     createLine(0.5, 0.35, 0.65, 0.5),
  //     createLine(0.65, 0.5, 0.5, 0.65),
  //     createLine(0.5, 0.65, 0.35, 0.5),
  //     createLine(0.35, 0.5, 0.5, 0.35),
  //     createLine(0.5, 0.2, 0.5, 0.35),
  //     createLine(0.65, 0.35, 0.8, 0.35),
  //   ],
  // },

  // SEIGAIHA: {
  //   name: "Seigaiha",
  //   nameJapanese: "青海波",
  //   description: "Blue ocean waves - overlapping semicircles",
  //   complexity: "medium",
  //   category: "nature",
  //   lines: [
  //     // Wave arcs (simplified as connected lines)
  //     createLine(0, 0.7, 0.2, 0.5),
  //     createLine(0.2, 0.5, 0.4, 0.4),
  //     createLine(0.4, 0.4, 0.6, 0.5),
  //     createLine(0.6, 0.5, 0.8, 0.7),
  //     createLine(0.8, 0.7, 1, 0.9),
  //     // Second wave layer
  //     createLine(0, 0.9, 0.3, 0.6),
  //     createLine(0.3, 0.6, 0.5, 0.5),
  //     createLine(0.5, 0.5, 0.7, 0.6),
  //     createLine(0.7, 0.6, 1, 0.9),
  //     // Third wave layer
  //     createLine(0.1, 0.3, 0.4, 0.1),
  //     createLine(0.4, 0.1, 0.6, 0.1),
  //     createLine(0.6, 0.1, 0.9, 0.3),
  //   ],
  // },

  // KUMIKO_GRID: {
  //   name: "Kumiko Grid",
  //   nameJapanese: "組子格子",
  //   description: "Basic grid pattern",
  //   complexity: "simple",
  //   category: "geometric",
  //   lines: [
  //     // Vertical lines
  //     createLine(0.25, 0, 0.25, 1),
  //     createLine(0.5, 0, 0.5, 1),
  //     createLine(0.75, 0, 0.75, 1),
  //     // Horizontal lines
  //     createLine(0, 0.25, 1, 0.25),
  //     createLine(0, 0.5, 1, 0.5),
  //     createLine(0, 0.75, 1, 0.75),
  //   ],
  // },

  // YABANE: {
  //   name: "Yabane",
  //   nameJapanese: "矢羽根",
  //   description: "Arrow feathers - zigzag pattern",
  //   complexity: "simple",
  //   category: "abstract",
  //   lines: [
  //     createLine(0, 0.5, 0.25, 0.25),
  //     createLine(0.25, 0.25, 0.5, 0.5),
  //     createLine(0.5, 0.5, 0.75, 0.25),
  //     createLine(0.75, 0.25, 1, 0.5),
  //     createLine(0, 0.5, 0.25, 0.75),
  //     createLine(0.25, 0.75, 0.5, 0.5),
  //     createLine(0.5, 0.5, 0.75, 0.75),
  //     createLine(0.75, 0.75, 1, 0.5),
  //   ],
  // },

  // SAYAGATA: {
  //   name: "Sayagata",
  //   nameJapanese: "紗綾形",
  //   description: "Interlocking swastika pattern",
  //   complexity: "medium",
  //   category: "geometric",
  //   lines: [
  //     // Central cross
  //     createLine(0.2, 0.5, 0.8, 0.5),
  //     createLine(0.5, 0.2, 0.5, 0.8),
  //     // Corner elements
  //     createLine(0.2, 0.2, 0.2, 0.5),
  //     createLine(0.2, 0.2, 0.5, 0.2),
  //     createLine(0.8, 0.2, 0.8, 0.5),
  //     createLine(0.5, 0.2, 0.8, 0.2),
  //     createLine(0.2, 0.8, 0.2, 0.5),
  //     createLine(0.2, 0.8, 0.5, 0.8),
  //     createLine(0.8, 0.8, 0.8, 0.5),
  //     createLine(0.5, 0.8, 0.8, 0.8),
  //   ],
  // },

  // KIKKO: {
  //   name: "Kikko",
  //   nameJapanese: "亀甲",
  //   description: "Tortoise shell - hexagonal pattern",
  //   complexity: "medium",
  //   category: "nature",
  //   lines: [
  //     // Hexagon
  //     createLine(0.5, 0.15, 0.8, 0.35),
  //     createLine(0.8, 0.35, 0.8, 0.65),
  //     createLine(0.8, 0.65, 0.5, 0.85),
  //     createLine(0.5, 0.85, 0.2, 0.65),
  //     createLine(0.2, 0.65, 0.2, 0.35),
  //     createLine(0.2, 0.35, 0.5, 0.15),
  //     // Inner lines
  //     createLine(0.5, 0.15, 0.5, 0.5),
  //     createLine(0.2, 0.35, 0.5, 0.5),
  //     createLine(0.8, 0.35, 0.5, 0.5),
  //     createLine(0.2, 0.65, 0.5, 0.5),
  //     createLine(0.8, 0.65, 0.5, 0.5),
  //     createLine(0.5, 0.85, 0.5, 0.5),
  //   ],
  // },

  // SHIPPOU_HANABISHI: {
  //   name: "Shippou Hanabishi",
  //   nameJapanese: "七宝花菱",
  //   description: "Seven treasures with flower diamonds",
  //   complexity: "complex",
  //   category: "geometric",
  //   lines: [
  //     // Outer diamond
  //     createLine(0.5, 0.1, 0.9, 0.5),
  //     createLine(0.9, 0.5, 0.5, 0.9),
  //     createLine(0.5, 0.9, 0.1, 0.5),
  //     createLine(0.1, 0.5, 0.5, 0.1),
  //     // Inner flower pattern
  //     createLine(0.5, 0.3, 0.7, 0.5),
  //     createLine(0.7, 0.5, 0.5, 0.7),
  //     createLine(0.5, 0.7, 0.3, 0.5),
  //     createLine(0.3, 0.5, 0.5, 0.3),
  //     // Connecting elements
  //     createLine(0.5, 0.1, 0.5, 0.3),
  //     createLine(0.7, 0.5, 0.9, 0.5),
  //     createLine(0.5, 0.7, 0.5, 0.9),
  //     createLine(0.3, 0.5, 0.1, 0.5),
  //   ],
  // },

  // GINDAMA: {
  //   name: "Gindama",
  //   nameJapanese: "銀玉",
  //   description: "Silver balls - circular dots pattern",
  //   complexity: "simple",
  //   category: "geometric",
  //   lines: [
  //     // Simplified as small diamonds representing circles
  //     createLine(0.2, 0.15, 0.25, 0.2),
  //     createLine(0.25, 0.2, 0.2, 0.25),
  //     createLine(0.2, 0.25, 0.15, 0.2),
  //     createLine(0.15, 0.2, 0.2, 0.15),

  //     createLine(0.5, 0.35, 0.55, 0.4),
  //     createLine(0.55, 0.4, 0.5, 0.45),
  //     createLine(0.5, 0.45, 0.45, 0.4),
  //     createLine(0.45, 0.4, 0.5, 0.35),

  //     createLine(0.8, 0.55, 0.85, 0.6),
  //     createLine(0.85, 0.6, 0.8, 0.65),
  //     createLine(0.8, 0.65, 0.75, 0.6),
  //     createLine(0.75, 0.6, 0.8, 0.55),
  //   ],
  // },

  // HISHI: {
  //   name: "Hishi",
  //   nameJapanese: "菱",
  //   description: "Diamond pattern",
  //   complexity: "simple",
  //   category: "geometric",
  //   lines: [
  //     // Central diamond
  //     createLine(0.5, 0.2, 0.8, 0.5),
  //     createLine(0.8, 0.5, 0.5, 0.8),
  //     createLine(0.5, 0.8, 0.2, 0.5),
  //     createLine(0.2, 0.5, 0.5, 0.2),
  //     // Corner diamonds (smaller)
  //     createLine(0.5, 0, 0.6, 0.1),
  //     createLine(0.6, 0.1, 0.5, 0.2),
  //     createLine(0.5, 0.2, 0.4, 0.1),
  //     createLine(0.4, 0.1, 0.5, 0),
  //   ],
  // },

  // NOWAKI: {
  //   name: "Nowaki",
  //   nameJapanese: "野分",
  //   description: "Autumn wind - diagonal lines",
  //   complexity: "simple",
  //   category: "nature",
  //   lines: [
  //     createLine(0, 0.2, 1, 0.4),
  //     createLine(0, 0.4, 1, 0.6),
  //     createLine(0, 0.6, 1, 0.8),
  //     createLine(0, 0, 1, 0.2),
  //     createLine(0, 0.8, 1, 1),
  //     // Counter diagonals
  //     createLine(0, 0.3, 0.7, 0),
  //     createLine(0.3, 1, 1, 0.7),
  //   ],
  // },

  // UROKO: {
  //   name: "Uroko",
  //   nameJapanese: "鱗",
  //   description: "Fish scales - overlapping triangular scales",
  //   complexity: "medium",
  //   category: "nature",
  //   lines: [
  //     // Scale triangles
  //     createLine(0.2, 0.3, 0.5, 0.1),
  //     createLine(0.5, 0.1, 0.8, 0.3),
  //     createLine(0.8, 0.3, 0.2, 0.3),

  //     createLine(0.1, 0.6, 0.4, 0.4),
  //     createLine(0.4, 0.4, 0.7, 0.6),
  //     createLine(0.7, 0.6, 0.1, 0.6),

  //     createLine(0.3, 0.9, 0.6, 0.7),
  //     createLine(0.6, 0.7, 0.9, 0.9),
  //     createLine(0.9, 0.9, 0.3, 0.9),
  //   ],
  // },

  // KANOKO: {
  //   name: "Kanoko",
  //   nameJapanese: "鹿の子",
  //   description: "Fawn spots - scattered dot pattern",
  //   complexity: "simple",
  //   category: "nature",
  //   lines: [
  //     // Simplified dots as small crosses
  //     createLine(0.15, 0.15, 0.25, 0.25),
  //     createLine(0.25, 0.15, 0.15, 0.25),

  //     createLine(0.45, 0.35, 0.55, 0.45),
  //     createLine(0.55, 0.35, 0.45, 0.45),

  //     createLine(0.75, 0.15, 0.85, 0.25),
  //     createLine(0.85, 0.15, 0.75, 0.25),

  //     createLine(0.25, 0.65, 0.35, 0.75),
  //     createLine(0.35, 0.65, 0.25, 0.75),

  //     createLine(0.65, 0.75, 0.75, 0.85),
  //     createLine(0.75, 0.75, 0.65, 0.85),
  //   ],
  // },

  // SEIKEN: {
  //   name: "Seiken",
  //   nameJapanese: "青軒",
  //   description: "Blue eaves - overlapping rectangles",
  //   complexity: "medium",
  //   category: "geometric",
  //   lines: [
  //     // Outer rectangle
  //     createLine(0.1, 0.2, 0.9, 0.2),
  //     createLine(0.9, 0.2, 0.9, 0.8),
  //     createLine(0.9, 0.8, 0.1, 0.8),
  //     createLine(0.1, 0.8, 0.1, 0.2),
  //     // Inner rectangles
  //     createLine(0.3, 0.1, 0.7, 0.1),
  //     createLine(0.7, 0.1, 0.7, 0.5),
  //     createLine(0.7, 0.5, 0.3, 0.5),
  //     createLine(0.3, 0.5, 0.3, 0.1),

  //     createLine(0.2, 0.6, 0.8, 0.6),
  //     createLine(0.8, 0.6, 0.8, 0.9),
  //     createLine(0.8, 0.9, 0.2, 0.9),
  //     createLine(0.2, 0.9, 0.2, 0.6),
  //   ],
  // },

  // YAMAJI: {
  //   name: "Yamaji",
  //   nameJapanese: "山路",
  //   description: "Mountain path - zigzag mountain pattern",
  //   complexity: "medium",
  //   category: "nature",
  //   lines: [
  //     createLine(0, 0.8, 0.2, 0.4),
  //     createLine(0.2, 0.4, 0.4, 0.6),
  //     createLine(0.4, 0.6, 0.6, 0.2),
  //     createLine(0.6, 0.2, 0.8, 0.7),
  //     createLine(0.8, 0.7, 1, 0.3),
  //     // Secondary mountain line
  //     createLine(0, 0.9, 0.3, 0.6),
  //     createLine(0.3, 0.6, 0.5, 0.8),
  //     createLine(0.5, 0.8, 0.7, 0.4),
  //     createLine(0.7, 0.4, 1, 0.5),
  //   ],
  // },

  // GOFUN: {
  //   name: "Gofun",
  //   nameJapanese: "胡粉",
  //   description: "White powder - fine granular pattern",
  //   complexity: "simple",
  //   category: "abstract",
  //   lines: [
  //     // Small scattered elements
  //     createLine(0.1, 0.1, 0.15, 0.15),
  //     createLine(0.3, 0.2, 0.35, 0.25),
  //     createLine(0.6, 0.15, 0.65, 0.2),
  //     createLine(0.8, 0.3, 0.85, 0.35),
  //     createLine(0.2, 0.5, 0.25, 0.55),
  //     createLine(0.5, 0.6, 0.55, 0.65),
  //     createLine(0.7, 0.7, 0.75, 0.75),
  //     createLine(0.4, 0.8, 0.45, 0.85),
  //     createLine(0.1, 0.9, 0.15, 0.95),
  //     createLine(0.9, 0.8, 0.95, 0.85),
  //   ],
  // },

  // TSUYUSHIBA: {
  //   name: "Tsuyushiba",
  //   nameJapanese: "露芝",
  //   description: "Dew grass - grass with dewdrops",
  //   complexity: "medium",
  //   category: "nature",
  //   lines: [
  //     // Grass blades
  //     createLine(0.1, 1, 0.15, 0.6),
  //     createLine(0.2, 1, 0.25, 0.5),
  //     createLine(0.3, 1, 0.35, 0.7),
  //     createLine(0.5, 1, 0.55, 0.4),
  //     createLine(0.7, 1, 0.75, 0.6),
  //     createLine(0.8, 1, 0.85, 0.5),
  //     // Dew drops (small circles as diamonds)
  //     createLine(0.4, 0.3, 0.45, 0.35),
  //     createLine(0.45, 0.35, 0.4, 0.4),
  //     createLine(0.4, 0.4, 0.35, 0.35),
  //     createLine(0.35, 0.35, 0.4, 0.3),

  //     createLine(0.6, 0.2, 0.65, 0.25),
  //     createLine(0.65, 0.25, 0.6, 0.3),
  //     createLine(0.6, 0.3, 0.55, 0.25),
  //     createLine(0.55, 0.25, 0.6, 0.2),
  //   ],
  // },

  // BISHAMON: {
  //   name: "Bishamon",
  //   nameJapanese: "毘沙門",
  //   description: "Bishamon armor - chevron pattern",
  //   complexity: "medium",
  //   category: "geometric",
  //   lines: [
  //     // Chevron pattern
  //     createLine(0, 0.2, 0.5, 0),
  //     createLine(0.5, 0, 1, 0.2),
  //     createLine(0, 0.4, 0.5, 0.2),
  //     createLine(0.5, 0.2, 1, 0.4),
  //     createLine(0, 0.6, 0.5, 0.4),
  //     createLine(0.5, 0.4, 1, 0.6),
  //     createLine(0, 0.8, 0.5, 0.6),
  //     createLine(0.5, 0.6, 1, 0.8),
  //     createLine(0, 1, 0.5, 0.8),
  //     createLine(0.5, 0.8, 1, 1),
  //   ],
  // },
};

export const getPatternNames = (): string[] => {
  return Object.keys(KUMIKO_PATTERNS);
};

export const getPatternByName = (name: string): KumikoPattern | null => {
  return KUMIKO_PATTERNS[name] || null;
};

export const getPatternsByComplexity = (
  complexity: "simple" | "medium" | "complex",
): KumikoPattern[] => {
  return Object.values(KUMIKO_PATTERNS).filter(
    (pattern) => pattern.complexity === complexity,
  );
};

export const getPatternsByCategory = (
  category: "geometric" | "nature" | "abstract",
): KumikoPattern[] => {
  return Object.values(KUMIKO_PATTERNS).filter(
    (pattern) => pattern.category === category,
  );
};
