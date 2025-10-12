// Main Application - Kumiko Pattern Generator
// Interactive controls for generating kumiko patterns

import { KumikoRenderer, RenderOptions } from "./kumiko-renderer.js";
import {
  KUMIKO_PATTERNS,
  getPatternNames,
  getPatternByName,
  getPatternsByComplexity,
  getPatternsByCategory,
} from "./kumiko-patterns.js";

interface AppState {
  selectedPattern: string;
  size: number;
  colors: string[];
  triangleOrientation: "up" | "sideways";
  backgroundColor: string;
  strokeWidth: number;
  showGrid: boolean;
  gridLineColor: string;
}

export class KumikoApp {
  private canvas: HTMLCanvasElement;
  private renderer: KumikoRenderer;
  private state: AppState;
  private controls: HTMLElement;

  constructor(canvasId: string, controlsId: string) {
    // Initialize canvas
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error(`Canvas element with id "${canvasId}" not found`);
    }

    // Initialize controls container
    this.controls = document.getElementById(controlsId) as HTMLElement;
    if (!this.controls) {
      throw new Error(`Controls element with id "${controlsId}" not found`);
    }

    // Initialize renderer
    this.renderer = new KumikoRenderer(this.canvas);

    // Initialize state
    this.state = {
      selectedPattern: "SHIPPO",
      size: 60,
      colors: ["#2c3e50", "#e74c3c", "#3498db"],
      triangleOrientation: "up",
      backgroundColor: "#ecf0f1",
      strokeWidth: 2,
      showGrid: true,
      gridLineColor: "#cccccc",
    };

    this.init();
  }

  private init(): void {
    this.setupCanvas();
    this.createControls();
    this.render();
  }

  private setupCanvas(): void {
    // Set initial canvas size
    this.canvas.width = 1200;
    this.canvas.height = 800;

    // Handle canvas resize
    window.addEventListener("resize", () => {
      this.updateCanvasSize();
    });

    this.updateCanvasSize();
  }

  private updateCanvasSize(): void {
    const container = this.canvas.parentElement;
    if (container) {
      const rect = container.getBoundingClientRect();
      // For screens wider than 1200px, use most of the available space minus controls
      const availableWidth =
        window.innerWidth > 1200
          ? window.innerWidth - 370 - 40
          : rect.width - 40;
      const availableHeight = window.innerHeight - 40;

      // Calculate size maintaining aspect ratio
      const maxWidth = Math.min(availableWidth, 1400);
      const maxHeight = Math.min(availableHeight, 900);

      // Use 4:3 aspect ratio, but allow flexibility
      let width = maxWidth;
      let height = width * 0.67; // Slightly wider aspect ratio

      // If height exceeds available space, scale down
      if (height > maxHeight) {
        height = maxHeight;
        width = height * 1.5;
      }

      this.canvas.width = Math.floor(width);
      this.canvas.height = Math.floor(height);
      this.render();
    }
  }

  private createControls(): void {
    this.controls.innerHTML = "";

    const controlsHTML = `
      <div class="controls-grid">
        <!-- Pattern Selection Grid -->
        <div class="control-group">
          <label>Select Pattern:</label>
          <div class="pattern-grid" id="pattern-grid">
            ${this.createPatternGrid()}
          </div>
        </div>

        <!-- Pattern Info -->
        <div class="control-group" id="pattern-info">
          <div class="pattern-details"></div>
        </div>

        <!-- Size Control -->
        <div class="control-group">
          <label for="size-slider">Triangle Size: <span id="size-value">${this.state.size}</span>px</label>
          <input type="range" id="size-slider" class="control-slider"
                 min="20" max="150" value="${this.state.size}">
        </div>

        <!-- Triangle Orientation -->
        <div class="control-group">
          <label>Triangle Orientation:</label>
          <div class="radio-group">
            <label class="radio-label">
              <input type="radio" name="orientation" value="up"
                     ${this.state.triangleOrientation === "up" ? "checked" : ""}>
              <span>Up ▲</span>
            </label>
            <label class="radio-label">
              <input type="radio" name="orientation" value="sideways"
                     ${this.state.triangleOrientation === "sideways" ? "checked" : ""}>
              <span>Sideways ▶</span>
            </label>
          </div>
        </div>

        <!-- Grid Controls -->
        <div class="control-group">
          <label>Grid Options:</label>
          <div class="grid-controls">
            <label class="radio-label">
              <input type="checkbox" id="show-grid" ${this.state.showGrid ? "checked" : ""}>
              <span>Show Grid Lines</span>
            </label>
            <div class="color-row" style="margin-top: 10px;">
              <label for="grid-color" style="font-size: 12px;">Grid Color:</label>
              <input type="color" id="grid-color" value="${this.state.gridLineColor}">
            </div>
          </div>
        </div>

        <!-- Colors -->
        <div class="control-group">
          <label>Colors:</label>
          <div class="color-controls">
            ${this.createColorInputs()}
            <button id="add-color" class="btn-small">+ Add Color</button>
            <button id="preset-colors" class="btn-small">Presets</button>
          </div>
        </div>

        <!-- Background Color -->
        <div class="control-group">
          <label for="bg-color">Background:</label>
          <div class="color-row">
            <input type="color" id="bg-color" value="${this.state.backgroundColor}">
            <button id="transparent-bg" class="btn-small">Transparent</button>
          </div>
        </div>

        <!-- Stroke Width -->
        <div class="control-group">
          <label for="stroke-slider">Line Width: <span id="stroke-value">${this.state.strokeWidth}</span>px</label>
          <input type="range" id="stroke-slider" class="control-slider"
                 min="0.5" max="5" step="0.5" value="${this.state.strokeWidth}">
        </div>

        <!-- Filter Controls -->
        <div class="control-group">
          <label>Filter by:</label>
          <div class="filter-buttons">
            <button class="filter-btn active" data-filter="all">All</button>
            <button class="filter-btn" data-filter="simple">Simple</button>
            <button class="filter-btn" data-filter="medium">Medium</button>
            <button class="filter-btn" data-filter="complex">Complex</button>
            <button class="filter-btn" data-filter="geometric">Geometric</button>
            <button class="filter-btn" data-filter="nature">Nature</button>
            <button class="filter-btn" data-filter="abstract">Abstract</button>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="control-group">
          <div class="action-buttons">
            <button id="randomize" class="btn-primary">🎲 Randomize</button>
            <button id="export-png" class="btn-secondary">📸 Export PNG</button>
            <button id="export-svg" class="btn-secondary">📄 Export SVG</button>
          </div>
        </div>
      </div>
    `;

    this.controls.innerHTML = controlsHTML;
    this.renderPatternPreviews();
    this.attachEventListeners();
    this.updatePatternInfo();
  }

  private createPatternGrid(): string {
    const patterns = getPatternNames();
    return patterns
      .map((name) => {
        const pattern = KUMIKO_PATTERNS[name];
        const isSelected = name === this.state.selectedPattern;
        return `
          <div class="pattern-item ${isSelected ? "selected" : ""}" data-pattern="${name}">
            <canvas class="pattern-preview" width="80" height="80" data-pattern="${name}"></canvas>
            <div class="pattern-name">${pattern.name}</div>
          </div>
        `;
      })
      .join("");
  }

  private renderPatternPreviews(): void {
    const patterns = getPatternNames();
    patterns.forEach((patternName) => {
      const canvas = document.querySelector(
        `canvas[data-pattern="${patternName}"]`,
      ) as HTMLCanvasElement;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const pattern = KUMIKO_PATTERNS[patternName];
          const previewRenderer = new KumikoRenderer(canvas);
          const previewOptions: RenderOptions = {
            size: 60,
            colors: ["#333333"],
            triangleOrientation: "up",
            backgroundColor: "white",
            strokeWidth: 1,
            gridLineColor: "#ddd",
            showGrid: false,
          };
          previewRenderer.renderSingle(pattern, previewOptions);
        }
      }
    });
  }

  private createColorInputs(): string {
    return this.state.colors
      .map(
        (color, index) => `
        <div class="color-input-group">
          <input type="color" class="color-input" data-index="${index}" value="${color}">
          ${this.state.colors.length > 1 ? `<button class="remove-color" data-index="${index}">×</button>` : ""}
        </div>
      `,
      )
      .join("");
  }

  private attachEventListeners(): void {
    // Pattern selection from grid
    document.querySelectorAll(".pattern-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        const patternName = (e.currentTarget as HTMLElement).dataset.pattern;
        if (patternName) {
          // Remove selected class from all items
          document.querySelectorAll(".pattern-item").forEach((i) => {
            i.classList.remove("selected");
          });
          // Add selected class to clicked item
          (e.currentTarget as HTMLElement).classList.add("selected");

          this.state.selectedPattern = patternName;
          this.updatePatternInfo();
          this.render();
        }
      });
    });

    // Size control
    const sizeSlider = document.getElementById(
      "size-slider",
    ) as HTMLInputElement;
    const sizeValue = document.getElementById("size-value") as HTMLElement;
    sizeSlider?.addEventListener("input", (e) => {
      this.state.size = parseInt((e.target as HTMLInputElement).value);
      if (sizeValue) sizeValue.textContent = this.state.size.toString();
      this.render();
    });

    // Triangle orientation
    document.querySelectorAll('input[name="orientation"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        this.state.triangleOrientation = (e.target as HTMLInputElement)
          .value as "up" | "sideways";
        this.render();
      });
    });

    // Grid controls
    const showGrid = document.getElementById("show-grid") as HTMLInputElement;
    showGrid?.addEventListener("change", (e) => {
      this.state.showGrid = (e.target as HTMLInputElement).checked;
      this.render();
    });

    const gridColor = document.getElementById("grid-color") as HTMLInputElement;
    gridColor?.addEventListener("change", (e) => {
      this.state.gridLineColor = (e.target as HTMLInputElement).value;
      this.render();
    });

    // Color controls
    this.attachColorEventListeners();

    // Background color
    const bgColor = document.getElementById("bg-color") as HTMLInputElement;
    bgColor?.addEventListener("change", (e) => {
      this.state.backgroundColor = (e.target as HTMLInputElement).value;
      this.render();
    });

    const transparentBg = document.getElementById("transparent-bg");
    transparentBg?.addEventListener("click", () => {
      this.state.backgroundColor = "transparent";
      this.render();
    });

    // Stroke width
    const strokeSlider = document.getElementById(
      "stroke-slider",
    ) as HTMLInputElement;
    const strokeValue = document.getElementById("stroke-value") as HTMLElement;
    strokeSlider?.addEventListener("input", (e) => {
      this.state.strokeWidth = parseFloat((e.target as HTMLInputElement).value);
      if (strokeValue)
        strokeValue.textContent = this.state.strokeWidth.toString();
      this.render();
    });

    // Filter buttons
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        document
          .querySelectorAll(".filter-btn")
          .forEach((b) => b.classList.remove("active"));
        (e.target as HTMLElement).classList.add("active");
        this.filterPatterns((e.target as HTMLElement).dataset.filter || "all");
      });
    });

    // Action buttons
    const randomize = document.getElementById("randomize");
    randomize?.addEventListener("click", () => this.randomize());

    const exportPng = document.getElementById("export-png");
    exportPng?.addEventListener("click", () => this.exportImage("png"));

    const exportSvg = document.getElementById("export-svg");
    exportSvg?.addEventListener("click", () => this.exportSVG());
  }

  private attachColorEventListeners(): void {
    // Color inputs
    document.querySelectorAll(".color-input").forEach((input) => {
      input.addEventListener("change", (e) => {
        const index = parseInt((e.target as HTMLElement).dataset.index || "0");
        const color = (e.target as HTMLInputElement).value;
        this.state.colors[index] = color;
        this.render();
      });
    });

    // Remove color buttons
    document.querySelectorAll(".remove-color").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const index = parseInt((e.target as HTMLElement).dataset.index || "0");
        this.state.colors.splice(index, 1);
        this.createControls();
        this.render();
      });
    });

    // Add color button
    const addColor = document.getElementById("add-color");
    addColor?.addEventListener("click", () => {
      this.state.colors.push(
        "#" + Math.floor(Math.random() * 16777215).toString(16),
      );
      this.createControls();
      this.render();
    });

    // Color presets
    const presetColors = document.getElementById("preset-colors");
    presetColors?.addEventListener("click", () => this.showColorPresets());
  }

  private updatePatternInfo(): void {
    const pattern = getPatternByName(this.state.selectedPattern);
    if (pattern) {
      const infoElement = document.querySelector(".pattern-details");
      if (infoElement) {
        infoElement.innerHTML = `
          <div class="pattern-info-content">
            <h3>${pattern.name} (${pattern.nameJapanese})</h3>
            <p>${pattern.description}</p>
            <div class="pattern-tags">
              <span class="tag complexity-${pattern.complexity}">${pattern.complexity}</span>
              <span class="tag category-${pattern.category}">${pattern.category}</span>
            </div>
          </div>
        `;
      }
    }
  }

  private filterPatterns(filter: string): void {
    let patterns;
    switch (filter) {
      case "simple":
      case "medium":
      case "complex":
        patterns = getPatternsByComplexity(filter as any);
        break;
      case "geometric":
      case "nature":
      case "abstract":
        patterns = getPatternsByCategory(filter as any);
        break;
      default:
        patterns = Object.values(KUMIKO_PATTERNS);
    }

    // Get the pattern names that match the filter
    const filteredPatternNames = patterns
      .map((pattern) => {
        return Object.keys(KUMIKO_PATTERNS).find(
          (k) => KUMIKO_PATTERNS[k] === pattern,
        );
      })
      .filter(Boolean) as string[];

    // Show/hide pattern items based on filter
    document.querySelectorAll(".pattern-item").forEach((item) => {
      const patternName = (item as HTMLElement).dataset.pattern;
      if (
        filter === "all" ||
        (patternName && filteredPatternNames.includes(patternName))
      ) {
        (item as HTMLElement).style.display = "flex";
      } else {
        (item as HTMLElement).style.display = "none";
      }
    });
  }

  private showColorPresets(): void {
    const presets = [
      { name: "Traditional", colors: ["#2c3e50", "#e74c3c", "#f39c12"] },
      { name: "Ocean", colors: ["#3498db", "#2980b9", "#1abc9c"] },
      { name: "Forest", colors: ["#27ae60", "#16a085", "#f39c12"] },
      { name: "Sunset", colors: ["#e74c3c", "#f39c12", "#e67e22"] },
      { name: "Monochrome", colors: ["#2c3e50", "#34495e", "#7f8c8d"] },
      { name: "Pastel", colors: ["#f8c471", "#85c1e9", "#aed6f1"] },
    ];

    const presetHtml = presets
      .map(
        (preset) =>
          `<button class="preset-btn" data-colors='${JSON.stringify(preset.colors)}'>
        ${preset.name}
        <div class="preset-colors">
          ${preset.colors.map((color) => `<div class="preset-color" style="background: ${color}"></div>`).join("")}
        </div>
      </button>`,
      )
      .join("");

    const modal = document.createElement("div");
    modal.className = "modal";
    modal.innerHTML = `
      <div class="modal-content">
        <h3>Color Presets</h3>
        <div class="preset-grid">${presetHtml}</div>
        <button class="modal-close">Close</button>
      </div>
    `;

    document.body.appendChild(modal);

    // Add event listeners
    modal.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const colors = JSON.parse(
          (e.currentTarget as HTMLElement).dataset.colors || "[]",
        );
        this.state.colors = colors;
        this.createControls();
        this.render();
        document.body.removeChild(modal);
      });
    });

    modal.querySelector(".modal-close")?.addEventListener("click", () => {
      document.body.removeChild(modal);
    });
  }

  private randomize(): void {
    // Random pattern
    const patterns = getPatternNames();
    this.state.selectedPattern =
      patterns[Math.floor(Math.random() * patterns.length)];

    // Random colors
    const colorCount = 2 + Math.floor(Math.random() * 4);
    this.state.colors = Array.from(
      { length: colorCount },
      () => "#" + Math.floor(Math.random() * 16777215).toString(16),
    );

    // Random orientation
    this.state.triangleOrientation = Math.random() > 0.5 ? "up" : "sideways";

    // Random size
    this.state.size = 30 + Math.floor(Math.random() * 100);

    // Random stroke width
    this.state.strokeWidth = 0.5 + Math.random() * 3;

    this.createControls();
    this.render();
  }

  private render(): void {
    const pattern = getPatternByName(this.state.selectedPattern);
    if (!pattern) return;

    const options: RenderOptions = {
      size: this.state.size,
      colors: this.state.colors,
      triangleOrientation: this.state.triangleOrientation,
      backgroundColor: this.state.backgroundColor,
      strokeWidth: this.state.strokeWidth,
      showGrid: this.state.showGrid,
      gridLineColor: this.state.gridLineColor,
    };

    this.renderer.renderTessellation(pattern, options);
  }

  private exportImage(format: "png" | "jpeg"): void {
    const dataUrl = this.renderer.exportImage(format);
    const link = document.createElement("a");
    link.download = `kumiko-${this.state.selectedPattern.toLowerCase()}.${format}`;
    link.href = dataUrl;
    link.click();
  }

  private exportSVG(): void {
    // This is a placeholder for SVG export functionality
    // Would require implementing SVG rendering instead of canvas
    alert("SVG export coming soon!");
  }

  // Public API
  public setPattern(patternName: string): void {
    if (KUMIKO_PATTERNS[patternName]) {
      this.state.selectedPattern = patternName;
      this.createControls();
      this.render();
    }
  }

  public setColors(colors: string[]): void {
    this.state.colors = colors;
    this.createControls();
    this.render();
  }

  public getState(): AppState {
    return { ...this.state };
  }
}

// Initialize app when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  try {
    const app = new KumikoApp("kumiko-canvas", "kumiko-controls");

    // Make app available globally for debugging
    (window as any).kumikoApp = app;
  } catch (error) {
    console.error("Failed to initialize Kumiko Generator:", error);
  }
});
