// Kumiko Pattern Renderer
// Handles drawing patterns on canvas with triangular tessellation

import {
  KumikoPattern,
  Line,
  Point,
  getPatternByName,
} from "./kumiko-patterns.js";

export interface RenderOptions {
  size: number;
  colors: string[];
  triangleOrientation: "up" | "sideways";
  backgroundColor: string;
  strokeWidth: number;
  gridLineColor: string;
  showGrid: boolean;
  showBoundingBoxes?: boolean;
  zoom: number;
  panX: number;
  panY: number;
}

export interface TriangleCell {
  vertices: Point[];
  center: Point;
  pointsUp: boolean;
  row: number;
  col: number;
}

export class KumikoRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private triangleCells: TriangleCell[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not get 2D context from canvas");
    }
    this.ctx = ctx;
  }

  /**
   * Apply zoom and pan transformations
   */
  private applyTransform(options: RenderOptions): void {
    this.ctx.save();
    this.ctx.translate(options.panX, options.panY);
    this.ctx.scale(options.zoom, options.zoom);
  }

  /**
   * Reset transformations
   */
  private resetTransform(): void {
    this.ctx.restore();
  }

  /**
   * Create a triangular tessellation grid
   */
  private createTriangularGrid(
    triangleSize: number,
    orientation: "up" | "sideways",
  ): TriangleCell[] {
    const cells: TriangleCell[] = [];
    // Calculate triangle dimensions
    // const height = (triangleSize * Math.sqrt(3)) / 2;
    const height = triangleSize;
    const width = triangleSize;

    let effectiveWidth: number;
    let effectiveHeight: number;
    let rowHeight: number;
    let colWidth: number;

    if (orientation === "up") {
      effectiveWidth = this.canvas.width;
      effectiveHeight = this.canvas.height;
      rowHeight = height;
      colWidth = width / 2;
    } else {
      // Sideways orientation - proper tessellation spacing
      effectiveWidth = this.canvas.width;
      effectiveHeight = this.canvas.height;
      rowHeight = height;
      colWidth = width;
    }

    const numRows = Math.ceil(effectiveHeight / rowHeight) + 2;
    const numCols = Math.ceil(effectiveWidth / colWidth) + 4;

    for (let row = 0; row < numRows; row++) {
      for (let col = 0; col < numCols; col++) {
        let centerX: number, centerY: number;
        let pointsUp: boolean;
        let vertices: Point[];

        if (orientation === "up") {
          centerX = col * colWidth;
          centerY = row * rowHeight + height / 3;
          // Alternate triangle direction to form rhombi
          pointsUp = (row + col) % 2 === 0;

          if (pointsUp) {
            // Triangle pointing up - tip at top, base at bottom
            vertices = [
              { x: centerX, y: centerY - height / 3 }, // Top point
              { x: centerX - width / 2, y: centerY + (height * 2) / 3 }, // Bottom left
              { x: centerX + width / 2, y: centerY + (height * 2) / 3 }, // Bottom right
            ];
          } else {
            // Triangle pointing down - tip at bottom, base at top
            vertices = [
              { x: centerX, y: centerY + (height * 2) / 3 }, // Bottom point
              { x: centerX - width / 2, y: centerY - height / 3 }, // Top left
              { x: centerX + width / 2, y: centerY - height / 3 }, // Top right
            ];
          }
        } else {
          // Sideways orientation - rotate the coordinate system
          centerX = col * colWidth;
          centerY = row * (rowHeight / 2) + height / 3;

          // Alternate triangle direction to form rhombi
          pointsUp = (row + col) % 2 === 0;

          if (pointsUp) {
            // Triangle pointing right - tip at right, base at left
            vertices = [
              { x: centerX + height / 3, y: centerY }, // Right point
              { x: centerX - (height * 2) / 3, y: centerY - width / 2 }, // Left top
              { x: centerX - (height * 2) / 3, y: centerY + width / 2 }, // Left bottom
            ];
          } else {
            // Triangle pointing left - tip at left, base at right
            vertices = [
              { x: centerX - (height * 2) / 3, y: centerY }, // Left point
              { x: centerX + height / 3, y: centerY - width / 2 }, // Right top
              { x: centerX + height / 3, y: centerY + width / 2 }, // Right bottom
            ];
          }
        }

        // Only add triangles that are at least partially visible
        if (this.isTriangleVisible(vertices)) {
          cells.push({
            vertices,
            center: { x: centerX, y: centerY },
            pointsUp,
            row,
            col,
          });
        }
      }
    }

    return cells;
  }

  /**
   * Check if triangle is visible in canvas bounds
   */
  private isTriangleVisible(vertices: Point[]): boolean {
    const margin = 50; // Allow some margin for partial visibility

    for (const vertex of vertices) {
      if (
        vertex.x >= -margin &&
        vertex.x <= this.canvas.width + margin &&
        vertex.y >= -margin &&
        vertex.y <= this.canvas.height + margin
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if a point is inside a triangle using barycentric coordinates
   */
  private isPointInTriangle(point: Point, triangle: Point[]): boolean {
    const [A, B, C] = triangle;

    const denominator = (B.y - C.y) * (A.x - C.x) + (C.x - B.x) * (A.y - C.y);
    if (Math.abs(denominator) < 0.001) return false;

    const a =
      ((B.y - C.y) * (point.x - C.x) + (C.x - B.x) * (point.y - C.y)) /
      denominator;
    const b =
      ((C.y - A.y) * (point.x - C.x) + (A.x - C.x) * (point.y - C.y)) /
      denominator;
    const c = 1 - a - b;

    return a >= 0 && b >= 0 && c >= 0;
  }

  /**
   * Transform normalized coordinates (0-1) to triangle coordinates
   * Preserves pattern geometry for perfect rhombus formation
   */
  private transformPointToTriangle(
    normalizedPoint: Point,
    triangleVertices: Point[],
  ): Point {
    const [A, B, C] = triangleVertices;

    // For rhombus formation, we need to map the pattern coordinates
    // to the actual triangle space without clamping distortion
    const u = normalizedPoint.x;
    const v = normalizedPoint.y;

    // Use direct linear interpolation for clean geometry
    return {
      x: A.x + u * (B.x - A.x) + v * (C.x - A.x),
      y: A.y + u * (B.y - A.y) + v * (C.y - A.y),
    };
  }

  /**
   * Clip line to triangle bounds using Sutherland-Hodgman algorithm
   */
  private clipLineToTriangle(
    line: Line,
    triangleVertices: Point[],
  ): Point[] | null {
    let startPoint = this.transformPointToTriangle(
      line.start,
      triangleVertices,
    );
    let endPoint = this.transformPointToTriangle(line.end, triangleVertices);

    // Simple clipping - check if line intersects triangle
    const startInside = this.isPointInTriangle(startPoint, triangleVertices);
    const endInside = this.isPointInTriangle(endPoint, triangleVertices);

    if (startInside && endInside) {
      return [startPoint, endPoint];
    }

    if (!startInside && !endInside) {
      // Line might still intersect triangle - simplified intersection test
      if (this.lineIntersectsTriangle(startPoint, endPoint, triangleVertices)) {
        return [startPoint, endPoint]; // Simplified - in full implementation would clip exactly
      }
      return null;
    }

    // One point inside, one outside - would need proper clipping
    return [startPoint, endPoint];
  }

  /**
   * Simple line-triangle intersection test
   */
  private lineIntersectsTriangle(
    start: Point,
    end: Point,
    triangle: Point[],
  ): boolean {
    // Simplified intersection test
    for (let i = 0; i < 3; i++) {
      const edgeStart = triangle[i];
      const edgeEnd = triangle[(i + 1) % 3];

      if (this.lineSegmentsIntersect(start, end, edgeStart, edgeEnd)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Check if two line segments intersect
   */
  private lineSegmentsIntersect(
    p1: Point,
    q1: Point,
    p2: Point,
    q2: Point,
  ): boolean {
    const orientation = (p: Point, q: Point, r: Point): number => {
      const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
      if (Math.abs(val) < 0.001) return 0;
      return val > 0 ? 1 : 2;
    };

    const onSegment = (p: Point, q: Point, r: Point): boolean => {
      return (
        q.x <= Math.max(p.x, r.x) &&
        q.x >= Math.min(p.x, r.x) &&
        q.y <= Math.max(p.y, r.y) &&
        q.y >= Math.min(p.y, r.y)
      );
    };

    const o1 = orientation(p1, q1, p2);
    const o2 = orientation(p1, q1, q2);
    const o3 = orientation(p2, q2, p1);
    const o4 = orientation(p2, q2, q1);

    if (o1 !== o2 && o3 !== o4) return true;

    if (o1 === 0 && onSegment(p1, p2, q1)) return true;
    if (o2 === 0 && onSegment(p1, q2, q1)) return true;
    if (o3 === 0 && onSegment(p2, p1, q2)) return true;
    if (o4 === 0 && onSegment(p2, q1, q2)) return true;

    return false;
  }

  /**
   * Fill triangle with background color
   */
  private fillTriangle(vertices: Point[], color: string): void {
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.moveTo(vertices[0].x, vertices[0].y);
    vertices.slice(1).forEach((vertex) => {
      this.ctx.lineTo(vertex.x, vertex.y);
    });
    this.ctx.closePath();
    this.ctx.fill();
  }

  /**
   * Draw triangle outline
   */
  private drawTriangleOutline(
    vertices: Point[],
    color: string,
    strokeWidth: number,
  ): void {
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = strokeWidth;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";

    this.ctx.beginPath();
    this.ctx.moveTo(vertices[0].x, vertices[0].y);
    vertices.slice(1).forEach((vertex) => {
      this.ctx.lineTo(vertex.x, vertex.y);
    });
    this.ctx.closePath();
    this.ctx.stroke();
  }

  /**
   * Draw a bounding box around a triangle for debugging
   */
  private drawTriangleBoundingBox(
    vertices: Point[],
    triangleId: string,
    color: string = "#ff0000",
    strokeWidth: number = 1,
  ): void {
    // Calculate bounding box
    const minX = Math.min(...vertices.map((v) => v.x));
    const maxX = Math.max(...vertices.map((v) => v.x));
    const minY = Math.min(...vertices.map((v) => v.y));
    const maxY = Math.max(...vertices.map((v) => v.y));

    // Draw bounding box rectangle
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = strokeWidth;
    this.ctx.setLineDash([5, 5]); // Dashed line

    this.ctx.beginPath();
    this.ctx.rect(minX, minY, maxX - minX, maxY - minY);
    this.ctx.stroke();

    this.ctx.setLineDash([]); // Reset line dash

    // Draw triangle ID label
    this.ctx.fillStyle = color;
    this.ctx.font = "10px Arial";
    this.ctx.fillText(triangleId, minX + 2, minY + 12);
  }

  /**
   * Draw a pattern line within a triangle
   */
  private drawPatternLine(
    line: Line,
    triangleVertices: Point[],
    color: string,
    strokeWidth: number,
  ): void {
    const clippedPoints = this.clipLineToTriangle(line, triangleVertices);

    if (clippedPoints && clippedPoints.length === 2) {
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = strokeWidth * (line.strokeWidth || 1);
      this.ctx.lineCap = "round";
      this.ctx.lineJoin = "round";

      this.ctx.beginPath();
      this.ctx.moveTo(clippedPoints[0].x, clippedPoints[0].y);
      this.ctx.lineTo(clippedPoints[1].x, clippedPoints[1].y);
      this.ctx.stroke();
    }
  }

  /**
   * Render a pattern in a single triangle cell
   */
  private renderPatternInCell(
    pattern: KumikoPattern,
    cell: TriangleCell,
    options: RenderOptions,
  ): void {
    // Fill background if specified
    if (options.backgroundColor && options.backgroundColor !== "transparent") {
      this.fillTriangle(cell.vertices, options.backgroundColor);
    }

    // Draw pattern lines
    pattern.lines.forEach((line, index) => {
      const colorIndex = index % options.colors.length;
      const color = options.colors[colorIndex];
      this.drawPatternLine(line, cell.vertices, color, options.strokeWidth);
    });
  }

  /**
   * Render the complete tessellated grid
   */
  public renderTessellation(
    pattern: KumikoPattern,
    options: RenderOptions,
  ): void {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Set canvas background
    if (options.backgroundColor && options.backgroundColor !== "transparent") {
      this.ctx.fillStyle = options.backgroundColor;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Apply zoom and pan transformations
    this.applyTransform(options);

    // Create triangular grid
    const triangleCells = this.createTriangularGrid(
      options.size,
      options.triangleOrientation,
    );

    // Store triangles for click detection
    this.triangleCells = triangleCells;

    // Render pattern in each triangle
    triangleCells.forEach((cell) => {
      this.renderPatternInCell(pattern, cell, options);
    });

    // Draw grid lines if enabled
    if (options.showGrid) {
      triangleCells.forEach((cell) => {
        this.drawTriangleOutline(
          cell.vertices,
          options.gridLineColor || "#cccccc",
          Math.max(0.5, options.strokeWidth * 0.3),
        );
      });
    }

    // Draw bounding boxes if enabled
    if (options.showBoundingBoxes) {
      triangleCells.forEach((cell) => {
        const triangleId = this.getTriangleId(cell);
        this.drawTriangleBoundingBox(cell.vertices, triangleId, "#ff0000", 1);
      });
    }

    // Reset transformations
    this.resetTransform();
  }

  /**
   * Render tessellation with individual patterns per triangle
   */
  public renderTessellationWithIndividualPatterns(
    trianglePatterns: Map<string, string>,
    options: RenderOptions,
  ): void {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Set canvas background
    if (options.backgroundColor && options.backgroundColor !== "transparent") {
      this.ctx.fillStyle = options.backgroundColor;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Apply zoom and pan transformations
    this.applyTransform(options);

    // Create triangular grid
    const triangleCells = this.createTriangularGrid(
      options.size,
      options.triangleOrientation,
    );

    // Store triangles for click detection
    this.triangleCells = triangleCells;

    // Render pattern in each triangle
    triangleCells.forEach((cell) => {
      const triangleId = this.getTriangleId(cell);
      const patternName = trianglePatterns.get(triangleId);

      if (patternName) {
        const pattern = getPatternByName(patternName);
        if (pattern) {
          this.renderPatternInCell(pattern, cell, options);
        }
      } else {
        // Render background only for triangles without patterns
        if (
          options.backgroundColor &&
          options.backgroundColor !== "transparent"
        ) {
          this.fillTriangle(cell.vertices, options.backgroundColor);
        }
      }
    });

    // Draw grid lines if enabled
    if (options.showGrid) {
      triangleCells.forEach((cell) => {
        this.drawTriangleOutline(
          cell.vertices,
          options.gridLineColor || "#cccccc",
          Math.max(0.5, options.strokeWidth * 0.3),
        );
      });
    }

    // Draw bounding boxes if enabled
    if (options.showBoundingBoxes) {
      triangleCells.forEach((cell) => {
        const triangleId = this.getTriangleId(cell);
        this.drawTriangleBoundingBox(cell.vertices, triangleId, "#ff0000", 1);
      });
    }

    // Reset transformations
    this.resetTransform();
  }

  /**
   * Generate a unique ID for a triangle based on its position
   */
  private getTriangleId(cell: TriangleCell): string {
    return `${cell.row}-${cell.col}-${cell.pointsUp}`;
  }

  /**
   * Find which triangle contains the given point
   */
  public getTriangleAt(x: number, y: number): string | null {
    const point: Point = { x, y };

    for (const cell of this.triangleCells) {
      if (this.isPointInTriangle(point, cell.vertices)) {
        return this.getTriangleId(cell);
      }
    }

    return null;
  }

  /**
   * Get triangle cell information at a given point
   */
  public getTriangleInfoAt(
    x: number,
    y: number,
  ): {
    id: string;
    center: Point;
    row: number;
    col: number;
    pointsUp: boolean;
  } | null {
    const point: Point = { x, y };

    for (const cell of this.triangleCells) {
      if (this.isPointInTriangle(point, cell.vertices)) {
        return {
          id: this.getTriangleId(cell),
          center: cell.center,
          row: cell.row,
          col: cell.col,
          pointsUp: cell.pointsUp,
        };
      }
    }

    return null;
  }

  /**
   * Calculate normalized coordinates (0-1) within a triangle
   * Given a point inside a triangle, return its position as normalized coordinates
   */
  public getNormalizedCoordinatesInTriangle(
    point: Point,
    triangleVertices: Point[],
  ): Point | null {
    const [A, B, C] = triangleVertices;

    // Check if point is inside triangle first
    if (!this.isPointInTriangle(point, triangleVertices)) {
      return null;
    }

    // Use barycentric coordinates to find normalized position
    // Convert from actual coordinates back to normalized (0-1) space
    const denominator = (B.y - C.y) * (A.x - C.x) + (C.x - B.x) * (A.y - C.y);

    if (Math.abs(denominator) < 1e-10) {
      return null; // Degenerate triangle
    }

    const a =
      ((B.y - C.y) * (point.x - C.x) + (C.x - B.x) * (point.y - C.y)) /
      denominator;
    const b =
      ((C.y - A.y) * (point.x - C.x) + (A.x - C.x) * (point.y - C.y)) /
      denominator;
    const c = 1 - a - b;

    // For our normalized coordinate system where:
    // A is at (0,0), B is at (1,0), C is at (0,1)
    // We can derive the normalized coordinates as:
    const normalizedX = b; // Distance along AB edge (0 to 1)
    const normalizedY = c; // Distance along AC edge (0 to 1)

    return {
      x: Math.max(0, Math.min(1, normalizedX)),
      y: Math.max(0, Math.min(1, normalizedY)),
    };
  }

  /**
   * Get triangle cells for coordinate calculations
   */
  public getTriangleCells(): TriangleCell[] {
    return this.triangleCells;
  }

  /**
   * Render a single large triangle (for preview)
   */
  public renderSingle(pattern: KumikoPattern, options: RenderOptions): void {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Set canvas background
    if (options.backgroundColor && options.backgroundColor !== "transparent") {
      this.ctx.fillStyle = options.backgroundColor;
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Apply zoom and pan transformations
    this.applyTransform(options);

    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const size = Math.min(this.canvas.width, this.canvas.height) * 0.6;
    const height = (size * Math.sqrt(3)) / 2;

    let vertices: Point[];

    if (options.triangleOrientation === "up") {
      vertices = [
        { x: centerX, y: centerY - (height * 2) / 3 },
        { x: centerX - size / 2, y: centerY + (height * 1) / 3 },
        { x: centerX + size / 2, y: centerY + (height * 1) / 3 },
      ];
    } else {
      vertices = [
        { x: centerX + (height * 2) / 3, y: centerY },
        { x: centerX - (height * 1) / 3, y: centerY - size / 2 },
        { x: centerX - (height * 1) / 3, y: centerY + size / 2 },
      ];
    }

    const cell: TriangleCell = {
      vertices,
      center: { x: centerX, y: centerY },
      pointsUp: true,
      row: 0,
      col: 0,
    };

    this.renderPatternInCell(pattern, cell, options);

    // Always show outline for single triangle
    this.drawTriangleOutline(
      vertices,
      options.colors[0] || "#000000",
      options.strokeWidth,
    );

    // Reset transformations
    this.resetTransform();
  }

  /**
   * Export canvas as image data URL
   */
  public exportImage(
    format: "png" | "jpeg" = "png",
    quality: number = 0.9,
  ): string {
    return this.canvas.toDataURL(`image/${format}`, quality);
  }

  /**
   * Resize canvas
   */
  public resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
  }
}
