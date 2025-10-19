// Main Application - Kumiko Pattern Generator
// Interactive controls for generating kumiko patterns

import { KumikoRenderer, RenderOptions } from "./kumiko-renderer.js";
import {
  KUMIKO_PATTERNS,
  getPatternNames,
  getPatternByName,
} from "./kumiko-patterns.js";

interface AppState {
  selectedPattern: string;
  trianglePatterns: Map<string, string>; // Maps triangle ID to pattern name
  size: number;
  colors: string[];
  triangleOrientation: "up" | "sideways";
  backgroundColor: string;
  strokeWidth: number;
  showGrid: boolean;
  showBoundingBoxes: boolean;
  gridLineColor: string;
  zoom: number;
  panX: number;
  panY: number;
  debugCoordinates: boolean;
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
      trianglePatterns: new Map<string, string>(),
      size: 60,
      colors: ["#2c3e50", "#e74c3c", "#3498db"],
      triangleOrientation: "up",
      backgroundColor: "#ecf0f1",
      strokeWidth: 2,
      showGrid: true,
      showBoundingBoxes: false,
      gridLineColor: "#cccccc",
      zoom: 1.0,
      panX: 0,
      panY: 0,
      debugCoordinates: false,
    };

    this.init();
  }

  private init(): void {
    this.setupCanvas();
    this.createControls();
    this.render();
  }

  private setupCanvas(): void {
    // Handle canvas resize
    window.addEventListener("resize", () => {
      this.updateCanvasSize();
    });

    // Add zoom and pan event listeners
    this.setupZoomAndPan();

    this.updateCanvasSize();
  }

  private updateCanvasSize(): void {
    const container = this.canvas.parentElement;
    if (container) {
      let availableWidth: number;
      let availableHeight: number;

      if (window.innerWidth > 1200) {
        // Desktop: side panel layout with bottom pattern panel
        availableWidth = window.innerWidth - 350; // Controls panel width
        availableHeight = window.innerHeight - 200; // Subtract bottom pattern panel height
      } else {
        // Mobile/tablet: stacked layout
        availableWidth = window.innerWidth;
        availableHeight =
          window.innerWidth <= 768
            ? window.innerHeight - 500 // Mobile: subtract pattern + controls height
            : window.innerHeight - 480; // Tablet: subtract pattern + controls height
      }

      // Get device pixel ratio for crisp rendering on high-DPI displays
      const dpr = window.devicePixelRatio || 1;

      // Set canvas resolution (actual drawing area) with device pixel ratio
      this.canvas.width = Math.floor(availableWidth * dpr);
      this.canvas.height = Math.floor(availableHeight * dpr);

      // Set CSS display size
      this.canvas.style.width = `${availableWidth}px`;
      this.canvas.style.height = `${availableHeight}px`;

      // Scale the canvas context to match device pixel ratio
      const ctx = this.canvas.getContext("2d");
      if (ctx) {
        ctx.scale(dpr, dpr);
      }

      this.render();
    }
  }

  private setupZoomAndPan(): void {
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    // Mouse wheel zoom
    this.canvas.addEventListener("wheel", (e: WheelEvent) => {
      e.preventDefault();

      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Calculate zoom factor
      const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
      const newZoom = Math.max(
        0.5,
        Math.min(5.0, this.state.zoom * zoomFactor),
      );

      // Calculate pan offset to zoom towards mouse position
      const zoomRatio = newZoom / this.state.zoom;
      this.state.panX = mouseX - (mouseX - this.state.panX) * zoomRatio;
      this.state.panY = mouseY - (mouseY - this.state.panY) * zoomRatio;
      this.state.zoom = newZoom;

      this.updateZoomDisplay();
      this.render();
    });

    // Mouse drag pan
    this.canvas.addEventListener("mousedown", (e: MouseEvent) => {
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      this.canvas.style.cursor = "grabbing";
    });

    this.canvas.addEventListener("mousemove", (e: MouseEvent) => {
      // Get mouse position relative to canvas
      const rect = this.canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Convert screen coordinates to canvas coordinates accounting for zoom and pan
      const canvasX = (mouseX - this.state.panX) / this.state.zoom;
      const canvasY = (mouseY - this.state.panY) / this.state.zoom;

      // Get triangle information at mouse position (only log if debug mode is on)
      if (this.state.debugCoordinates) {
        const triangleInfo = this.renderer.getTriangleInfoAt(canvasX, canvasY);

        if (triangleInfo) {
          // Get triangle vertices to calculate normalized coordinates
          const triangleCell = this.renderer
            .getTriangleCells()
            .find((cell) => this.getTriangleId(cell) === triangleInfo.id);

          let normalizedInfo = "";
          if (triangleCell) {
            const normalizedCoords =
              this.renderer.getNormalizedCoordinatesInTriangle(
                { x: canvasX, y: canvasY },
                triangleCell.vertices,
              );

            if (normalizedCoords) {
              normalizedInfo = ` | ✨ Norm: (${normalizedCoords.x.toFixed(3)}, ${normalizedCoords.y.toFixed(3)})`;
            }
          }

          console.log(
            `Mouse: (${mouseX.toFixed(1)}, ${mouseY.toFixed(1)}) | ` +
              `Canvas: (${canvasX.toFixed(1)}, ${canvasY.toFixed(1)}) | ` +
              `Triangle: X=${triangleInfo.col}, Y=${triangleInfo.row} (${triangleInfo.pointsUp ? "up" : "down"}) | ` +
              `Center: (${triangleInfo.center.x.toFixed(1)}, ${triangleInfo.center.y.toFixed(1)})` +
              normalizedInfo,
          );
        } else {
          console.log(
            `Mouse: (${mouseX.toFixed(1)}, ${mouseY.toFixed(1)}) | ` +
              `Canvas: (${canvasX.toFixed(1)}, ${canvasY.toFixed(1)}) | ` +
              `Triangle: none`,
          );
        }
      }

      if (isDragging) {
        const deltaX = e.clientX - lastMouseX;
        const deltaY = e.clientY - lastMouseY;

        this.state.panX += deltaX;
        this.state.panY += deltaY;

        lastMouseX = e.clientX;
        lastMouseY = e.clientY;

        this.updateZoomDisplay();
        this.render();
      } else {
        this.canvas.style.cursor = "grab";
      }
    });

    this.canvas.addEventListener("mouseup", () => {
      isDragging = false;
      this.canvas.style.cursor = "grab";
    });

    this.canvas.addEventListener("mouseleave", () => {
      isDragging = false;
      this.canvas.style.cursor = "default";
    });

    // Touch events for mobile
    let lastTouchDistance = 0;
    let lastTouchX = 0;
    let lastTouchY = 0;

    this.canvas.addEventListener("touchstart", (e: TouchEvent) => {
      e.preventDefault();

      if (e.touches.length === 1) {
        // Single touch - pan
        isDragging = true;
        lastMouseX = e.touches[0].clientX;
        lastMouseY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        // Two finger touch - zoom
        isDragging = false;
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        lastTouchDistance = Math.sqrt(
          Math.pow(touch2.clientX - touch1.clientX, 2) +
            Math.pow(touch2.clientY - touch1.clientY, 2),
        );
        lastTouchX = (touch1.clientX + touch2.clientX) / 2;
        lastTouchY = (touch1.clientY + touch2.clientY) / 2;
      }
    });

    this.canvas.addEventListener("touchmove", (e: TouchEvent) => {
      e.preventDefault();

      if (e.touches.length === 1 && isDragging) {
        // Single touch pan
        const deltaX = e.touches[0].clientX - lastMouseX;
        const deltaY = e.touches[0].clientY - lastMouseY;

        this.state.panX += deltaX;
        this.state.panY += deltaY;

        lastMouseX = e.touches[0].clientX;
        lastMouseY = e.touches[0].clientY;

        this.updateZoomDisplay();
        this.render();
      } else if (e.touches.length === 2) {
        // Two finger zoom
        const touch1 = e.touches[0];
        const touch2 = e.touches[1];
        const currentDistance = Math.sqrt(
          Math.pow(touch2.clientX - touch1.clientX, 2) +
            Math.pow(touch2.clientY - touch1.clientY, 2),
        );

        if (lastTouchDistance > 0) {
          const rect = this.canvas.getBoundingClientRect();
          const centerX = (touch1.clientX + touch2.clientX) / 2 - rect.left;
          const centerY = (touch1.clientY + touch2.clientY) / 2 - rect.top;

          const zoomFactor = currentDistance / lastTouchDistance;
          const newZoom = Math.max(
            0.1,
            Math.min(5.0, this.state.zoom * zoomFactor),
          );

          const zoomRatio = newZoom / this.state.zoom;
          this.state.panX = centerX - (centerX - this.state.panX) * zoomRatio;
          this.state.panY = centerY - (centerY - this.state.panY) * zoomRatio;
          this.state.zoom = newZoom;

          this.updateZoomDisplay();
          this.render();
        }

        lastTouchDistance = currentDistance;
      }
    });

    this.canvas.addEventListener("touchend", () => {
      isDragging = false;
      lastTouchDistance = 0;
    });

    // Set initial cursor
    this.canvas.style.cursor = "grab";
  }

  private createControls(): void {
    // Create pattern selection in bottom panel
    this.createPatternSelection();

    // Create controls in side panel
    this.controls.innerHTML = "";

    const controlsHTML = `
      <div class="controls-grid">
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
            <label class="radio-label">
              <input type="checkbox" id="show-bounding-boxes" ${this.state.showBoundingBoxes ? "checked" : ""}>
              <span>Show Bounding Boxes (Debug)</span>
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

        <!-- Zoom and Pan Controls -->
        <div class="control-group">
          <label>View Controls:</label>
          <div class="action-buttons">
            <button id="reset-view" class="btn-secondary">🔄 Reset View</button>
            <button id="fit-to-screen" class="btn-secondary">📏 Fit to Screen</button>
          </div>
          <div class="view-info">
            <div>Zoom: <span id="zoom-value">${Math.round(this.state.zoom * 100)}%</span></div>
            <div>🖱️ Scroll wheel: Zoom</div>
            <div>🖱️ Click & drag: Pan</div>
          </div>
        </div>

        <!-- Pattern Management -->
        <div class="control-group">
          <label>Pattern Management:</label>
          <div class="action-buttons">
            <button id="fill-all" class="btn-primary">🎨 Fill All</button>
            <button id="clear-all" class="btn-secondary">🗑️ Clear All</button>
          </div>
          <div style="font-size: 11px; color: #6c757d; margin-top: 8px;">
            <strong>Keyboard Shortcuts:</strong><br>
            F - Fill All | C - Clear All | R - Randomize<br>
            G - Toggle Grid | B - Toggle Bounding Boxes | ESC - Reset View<br>
            <strong>Mouse:</strong> Left-click - Place | Right-click - Remove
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
    this.attachEventListeners();
    this.updatePatternInfo();
  }

  private createPatternSelection(): void {
    // Create pattern selection in the bottom panel
    const patternGrid = document.getElementById("pattern-grid");
    if (patternGrid) {
      patternGrid.innerHTML = this.createPatternGrid();
      this.renderPatternPreviews();
    }

    this.attachPatternEventListeners();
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
            showBoundingBoxes: false,
            zoom: 1.0,
            panX: 0,
            panY: 0,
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

    const showBoundingBoxes = document.getElementById(
      "show-bounding-boxes",
    ) as HTMLInputElement;
    showBoundingBoxes?.addEventListener("change", (e) => {
      this.state.showBoundingBoxes = (e.target as HTMLInputElement).checked;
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

    // Pattern management buttons
    const fillAll = document.getElementById("fill-all");
    fillAll?.addEventListener("click", () => this.fillAllTriangles());

    const clearAll = document.getElementById("clear-all");
    clearAll?.addEventListener("click", () => this.clearAllTriangles());

    // Action buttons
    const randomize = document.getElementById("randomize");
    randomize?.addEventListener("click", () => this.randomize());

    const exportPng = document.getElementById("export-png");
    exportPng?.addEventListener("click", () => this.exportImage("png"));

    const exportSvg = document.getElementById("export-svg");
    exportSvg?.addEventListener("click", () => this.exportSVG());

    // Zoom and pan controls
    const resetView = document.getElementById("reset-view");
    resetView?.addEventListener("click", () => this.resetView());

    const fitToScreen = document.getElementById("fit-to-screen");
    fitToScreen?.addEventListener("click", () => this.fitToScreen());

    // Canvas click handling for pattern placement
    this.canvas.addEventListener("click", (e) => {
      this.handleCanvasClick(e);
    });

    // Canvas right-click handling for pattern removal
    this.canvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      this.handleCanvasRightClick(e);
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      this.handleKeyboardShortcuts(e);
    });
  }

  private attachPatternEventListeners(): void {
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
          // Don't render automatically - user will click on triangles to place pattern
        }
      });
    });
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
      // Update bottom panel pattern info
      const infoElement = document.getElementById("pattern-info-display");
      if (infoElement) {
        infoElement.innerHTML = `
          <h4>Selected: ${pattern.name}</h4>
          <p><strong>💡 Click on triangles in the grid to place this pattern</strong></p>
        `;
      }

      // Update status bar
      const statusElement = document.getElementById("selected-pattern-name");
      if (statusElement) {
        statusElement.textContent = `${pattern.name}`;
      }
    }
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

    this.createControls();
    this.render();
  }

  private render(): void {
    const options: RenderOptions = {
      size: this.state.size,
      colors: this.state.colors,
      triangleOrientation: this.state.triangleOrientation,
      backgroundColor: this.state.backgroundColor,
      strokeWidth: this.state.strokeWidth,
      showGrid: this.state.showGrid,
      showBoundingBoxes: this.state.showBoundingBoxes,
      gridLineColor: this.state.gridLineColor,
      zoom: this.state.zoom,
      panX: this.state.panX,
      panY: this.state.panY,
    };

    this.renderer.renderTessellationWithIndividualPatterns(
      this.state.trianglePatterns,
      options,
    );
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

  private resetView(): void {
    this.state.zoom = 1.0;
    this.state.panX = 0;
    this.state.panY = 0;
    this.updateZoomDisplay();
    this.render();
  }

  private fitToScreen(): void {
    // Reset to default zoom and center the view
    this.state.zoom = 1.0;
    this.state.panX = 0;
    this.state.panY = 0;
    this.updateZoomDisplay();
    this.render();
  }

  private updateZoomDisplay(): void {
    const zoomValue = document.getElementById("zoom-value");
    if (zoomValue) {
      zoomValue.textContent = `${Math.round(this.state.zoom * 100)}%`;
    }
  }

  private handleCanvasClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert screen coordinates to canvas coordinates accounting for zoom and pan
    const canvasX = (x - this.state.panX) / this.state.zoom;
    const canvasY = (y - this.state.panY) / this.state.zoom;

    // Find which triangle was clicked
    const triangleId = this.renderer.getTriangleAt(canvasX, canvasY);
    const triangleInfo = this.renderer.getTriangleInfoAt(canvasX, canvasY);

    if (triangleInfo) {
      // Get triangle vertices to calculate normalized coordinates
      const triangleCell = this.renderer
        .getTriangleCells()
        .find((cell) => this.getTriangleId(cell) === triangleInfo.id);

      if (triangleCell) {
        // Calculate normalized coordinates (0-1) within the triangle
        const normalizedCoords =
          this.renderer.getNormalizedCoordinatesInTriangle(
            { x: canvasX, y: canvasY },
            triangleCell.vertices,
          );

        if (normalizedCoords) {
          console.log("🎯 Coordinate Mapping (Left Click):");
          console.log(`  📍 Triangle: ${triangleInfo.id}`);
          console.log(
            `  🖱️  Click position: (${canvasX.toFixed(2)}, ${canvasY.toFixed(2)})`,
          );
          console.log(`  📐 Triangle vertices:`);
          console.log(
            `     A: (${triangleCell.vertices[0].x.toFixed(2)}, ${triangleCell.vertices[0].y.toFixed(2)})`,
          );
          console.log(
            `     B: (${triangleCell.vertices[1].x.toFixed(2)}, ${triangleCell.vertices[1].y.toFixed(2)})`,
          );
          console.log(
            `     C: (${triangleCell.vertices[2].x.toFixed(2)}, ${triangleCell.vertices[2].y.toFixed(2)})`,
          );
          console.log(
            `  ✨ Normalized (0-1): x=${normalizedCoords.x.toFixed(4)}, y=${normalizedCoords.y.toFixed(4)}`,
          );
          console.log(
            `  📝 For pattern: createLine(${normalizedCoords.x.toFixed(4)}, ${normalizedCoords.y.toFixed(4)}, x2, y2)`,
          );
          console.log("─".repeat(60));
        }
      }
    }

    if (triangleId && this.state.selectedPattern) {
      // Set the pattern for this specific triangle
      this.state.trianglePatterns.set(triangleId, this.state.selectedPattern);
      this.render();
    }
  }

  private handleCanvasRightClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Convert screen coordinates to canvas coordinates accounting for zoom and pan
    const canvasX = (x - this.state.panX) / this.state.zoom;
    const canvasY = (y - this.state.panY) / this.state.zoom;

    // Find which triangle was clicked
    const triangleId = this.renderer.getTriangleAt(canvasX, canvasY);
    const triangleInfo = this.renderer.getTriangleInfoAt(canvasX, canvasY);

    if (triangleInfo) {
      // Get triangle vertices to calculate normalized coordinates
      const triangleCell = this.renderer
        .getTriangleCells()
        .find((cell) => this.getTriangleId(cell) === triangleInfo.id);

      if (triangleCell) {
        // Calculate normalized coordinates (0-1) within the triangle
        const normalizedCoords =
          this.renderer.getNormalizedCoordinatesInTriangle(
            { x: canvasX, y: canvasY },
            triangleCell.vertices,
          );

        if (normalizedCoords) {
          console.log("🎯 Coordinate Mapping (Right Click):");
          console.log(`  📍 Triangle: ${triangleInfo.id}`);
          console.log(
            `  🖱️  Click position: (${canvasX.toFixed(2)}, ${canvasY.toFixed(2)})`,
          );
          console.log(`  📐 Triangle vertices:`);
          console.log(
            `     A: (${triangleCell.vertices[0].x.toFixed(2)}, ${triangleCell.vertices[0].y.toFixed(2)})`,
          );
          console.log(
            `     B: (${triangleCell.vertices[1].x.toFixed(2)}, ${triangleCell.vertices[1].y.toFixed(2)})`,
          );
          console.log(
            `     C: (${triangleCell.vertices[2].x.toFixed(2)}, ${triangleCell.vertices[2].y.toFixed(2)})`,
          );
          console.log(
            `  ✨ Normalized (0-1): x=${normalizedCoords.x.toFixed(4)}, y=${normalizedCoords.y.toFixed(4)}`,
          );
          console.log(
            `  📝 For pattern: createLine(${normalizedCoords.x.toFixed(4)}, ${normalizedCoords.y.toFixed(4)}, x2, y2)`,
          );
          console.log("─".repeat(60));
        }
      }
    }

    if (triangleId) {
      // Remove the pattern from this specific triangle
      this.state.trianglePatterns.delete(triangleId);
      this.render();
    }
  }

  private fillAllTriangles(): void {
    if (!this.state.selectedPattern) return;

    // Generate triangle grid to get all triangle IDs
    const triangleCells = this.createTriangularGrid();

    // Fill all triangles with selected pattern
    triangleCells.forEach((cell) => {
      const triangleId = this.getTriangleId(cell);
      this.state.trianglePatterns.set(triangleId, this.state.selectedPattern);
    });

    this.render();
  }

  private clearAllTriangles(): void {
    this.state.trianglePatterns.clear();
    this.render();
  }

  private createTriangularGrid(): any[] {
    // Helper method to create triangles for pattern management
    // This mirrors the renderer's createTriangularGrid logic
    const cells: any[] = [];
    const padding = 20;
    const triangleSize = this.state.size;
    const height = (triangleSize * Math.sqrt(3)) / 2;
    const width = triangleSize;

    let effectiveWidth: number;
    let effectiveHeight: number;
    let rowHeight: number;
    let colWidth: number;

    if (this.state.triangleOrientation === "up") {
      effectiveWidth = this.canvas.width - 2 * padding;
      effectiveHeight = this.canvas.height - 2 * padding;
      rowHeight = height * 0.75;
      colWidth = width * 0.5;
    } else {
      effectiveWidth = this.canvas.width - 2 * padding;
      effectiveHeight = this.canvas.height - 2 * padding;
      rowHeight = width * 0.5;
      colWidth = height * 0.75;
    }

    const numRows = Math.ceil(effectiveHeight / rowHeight) + 2;
    const numCols = Math.ceil(effectiveWidth / colWidth) + 4;

    for (let row = 0; row < numRows; row++) {
      for (let col = 0; col < numCols; col++) {
        const pointsUp = (row + col) % 2 === 0;
        cells.push({ row, col, pointsUp });
      }
    }

    return cells;
  }

  private getTriangleId(cell: {
    row: number;
    col: number;
    pointsUp: boolean;
  }): string {
    return `${cell.row}-${cell.col}-${cell.pointsUp}`;
  }

  private handleKeyboardShortcuts(event: KeyboardEvent): void {
    // Don't trigger shortcuts if user is typing in an input
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    switch (event.key.toLowerCase()) {
      case "f":
        event.preventDefault();
        this.fillAllTriangles();
        break;
      case "c":
        event.preventDefault();
        this.clearAllTriangles();
        break;
      case "r":
        event.preventDefault();
        this.randomize();
        break;
      case "g":
        event.preventDefault();
        this.state.showGrid = !this.state.showGrid;
        const showGridCheckbox = document.getElementById(
          "show-grid",
        ) as HTMLInputElement;
        if (showGridCheckbox) {
          showGridCheckbox.checked = this.state.showGrid;
        }
        this.render();
        break;
      case "b":
        event.preventDefault();
        this.state.showBoundingBoxes = !this.state.showBoundingBoxes;
        const showBoundingBoxesCheckbox = document.getElementById(
          "show-bounding-boxes",
        ) as HTMLInputElement;
        if (showBoundingBoxesCheckbox) {
          showBoundingBoxesCheckbox.checked = this.state.showBoundingBoxes;
        }
        this.render();
        break;
      case "escape":
        event.preventDefault();
        this.resetView();
        break;
      case "d":
        event.preventDefault();
        this.state.debugCoordinates = !this.state.debugCoordinates;
        console.log(
          `🐛 Debug coordinates mode: ${this.state.debugCoordinates ? "✅ ON" : "❌ OFF"}`,
        );
        if (this.state.debugCoordinates) {
          console.log(
            "🖱️  Move mouse over triangles to see live normalized coordinates",
          );
          console.log(
            "👆 Click/right-click triangles for detailed coordinate mapping",
          );
          console.log(
            "📐 Coordinates range from 0 to 1 for easy pattern creation",
          );
          console.log("═".repeat(60));
        } else {
          console.log("🤫 Mouse coordinate logging disabled");
        }
        break;
    }
  }

  public setPattern(patternName: string): void {
    if (KUMIKO_PATTERNS[patternName]) {
      this.state.selectedPattern = patternName;
      this.updatePatternInfo();
      // Update selected pattern in grid
      document.querySelectorAll(".pattern-item").forEach((i) => {
        i.classList.remove("selected");
      });
      const selectedItem = document.querySelector(
        `[data-pattern="${patternName}"]`,
      );
      if (selectedItem) {
        selectedItem.classList.add("selected");
      }
      // Don't render automatically - user will click on triangles to place pattern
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
