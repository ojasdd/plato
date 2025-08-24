// src/utils/PlanningCanvas.js
class PlanningCanvas {
  constructor(canvasDomElement, initialElements, setElementsCallback, initialTool, initialFillColor, initialStrokeColor, initialStrokeWidth, initialGridVisible, initialSnapToGrid) {
    this.canvas = canvasDomElement;
    this.ctx = this.canvas.getContext('2d');
    this.isDrawing = false;
    this.currentTool = initialTool; // Managed by React state
    this.startX = 0;
    this.startY = 0;
    this.elements = initialElements; // Managed by React state
    this.setElements = setElementsCallback; // Callback to update React state
    this.selectedElement = null;
    this.history = []; // History for undo
    this.zoom = 1;
    this.panX = 0;
    this.panY = 0;
    this.gridVisible = initialGridVisible; // Managed by React state
    this.snapToGrid = initialSnapToGrid; // Managed by React state
    this.gridSize = 20;

    // Styling properties, now passed from React state
    this.fillColor = initialFillColor;
    this.strokeColor = initialStrokeColor;
    this.strokeWidth = initialStrokeWidth;

    this.setupEventListeners();
    this.resizeCanvas(); // Initial resize
  }

  // No longer needed here as resize is handled in CanvasContainer's useEffect
  // setupCanvas() {
  //     this.resizeCanvas();
  //     window.addEventListener('resize', () => this.resizeCanvas());
  // }

  resizeCanvas() {
    this.canvas.width = this.canvas.offsetWidth;
    this.canvas.height = this.canvas.offsetHeight;
    this.redraw();
  }

  setupEventListeners() {
    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
    this.canvas.addEventListener('click', (e) => this.onClick(e));
  }

  // Tool button setup is now handled by React component rendering
  // setupToolButtons() { ... }

  getMousePos(e) {
    const rect = this.canvas.getBoundingClientRect();
    let x = (e.clientX - rect.left) / this.zoom - this.panX;
    let y = (e.clientY - rect.top) / this.zoom - this.panY;

    // Snap to grid if enabled
    if (this.snapToGrid) {
      x = Math.round(x / this.gridSize) * this.gridSize;
      y = Math.round(y / this.gridSize) * this.gridSize;
    }

    return { x, y };
  }

  onMouseDown(e) {
    const pos = this.getMousePos(e);
    this.startX = pos.x;
    this.startY = pos.y;
    this.isDrawing = true;

    if (this.currentTool === 'select') {
      this.selectElement(pos.x, pos.y);
    } else {
      this.saveState();
    }
  }

  onMouseMove(e) {
    if (!this.isDrawing) return;

    const pos = this.getMousePos(e);
    this.redraw();
    this.drawPreview(pos.x, pos.y);
  }

  onMouseUp(e) {
    if (!this.isDrawing) return;

    const pos = this.getMousePos(e);
    this.createElement(pos.x, pos.y);
    this.isDrawing = false;
    this.redraw();
  }

  onClick(e) {
    if (this.currentTool === 'text') {
      const pos = this.getMousePos(e);
      const text = window.prompt('Enter text:'); // Use window.prompt in React
      if (text) {
        // Update elements via the callback to trigger React re-render
        this.setElements(prevElements => [
          ...prevElements,
          {
            type: 'text',
            x: pos.x,
            y: pos.y,
            text: text,
            fillColor: this.fillColor // Use class property
          }
        ]);
      }
    }
  }

  drawPreview(endX, endY) {
    this.ctx.save();
    this.ctx.setLineDash([5, 5]);
    this.ctx.strokeStyle = '#666';
    this.ctx.lineWidth = 1;

    switch (this.currentTool) {
      case 'rectangle':
        this.ctx.strokeRect(this.startX, this.startY, endX - this.startX, endY - this.startY);
        break;
      case 'circle':
        const radius = Math.sqrt(Math.pow(endX - this.startX, 2) + Math.pow(endY - this.startY, 2));
        this.ctx.beginPath();
        this.ctx.arc(this.startX, this.startY, radius, 0, 2 * Math.PI);
        this.ctx.stroke();
        break;
      case 'line':
        this.ctx.beginPath();
        this.ctx.moveTo(this.startX, this.startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
        break;
      case 'arrow':
        this.drawArrowPreview(this.startX, this.startY, endX, endY);
        break;
    }
    this.ctx.restore();
  }

  createElement(endX, endY) {
    // Use class properties for styling
    const fillColor = this.fillColor;
    const strokeColor = this.strokeColor;
    const strokeWidth = this.strokeWidth;

    let element;

    switch (this.currentTool) {
      case 'rectangle':
        element = {
          type: 'rectangle',
          x: Math.min(this.startX, endX),
          y: Math.min(this.startY, endY),
          width: Math.abs(endX - this.startX),
          height: Math.abs(endY - this.startY),
          fillColor,
          strokeColor,
          strokeWidth
        };
        break;
      case 'circle':
        const radius = Math.sqrt(Math.pow(endX - this.startX, 2) + Math.pow(endY - this.startY, 2));
        element = {
          type: 'circle',
          x: this.startX,
          y: this.startY,
          radius,
          fillColor,
          strokeColor,
          strokeWidth
        };
        break;
      case 'line':
        element = {
          type: 'line',
          x1: this.startX,
          y1: this.startY,
          x2: endX,
          y2: endY,
          strokeColor,
          strokeWidth
        };
        break;
      case 'arrow':
        element = {
          type: 'arrow',
          x1: this.startX,
          y1: this.startY,
          x2: endX,
          y2: endY,
          strokeColor,
          strokeWidth
        };
        break;
      default:
        break;
    }

    if (element) {
      // Update elements via the callback to trigger React re-render
      this.setElements(prevElements => [...prevElements, element]);
    }
  }

  drawArrowPreview(x1, y1, x2, y2) {
    this.ctx.beginPath();
    this.ctx.moveTo(x1, y1);
    this.ctx.lineTo(x2, y2);

    // Arrow head
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLength = 20;
    this.ctx.moveTo(x2, y2);
    this.ctx.lineTo(x2 - headLength * Math.cos(angle - Math.PI / 6), y2 - headLength * Math.sin(angle - Math.PI / 6));
    this.ctx.moveTo(x2, y2);
    this.ctx.lineTo(x2 - headLength * Math.cos(angle + Math.PI / 6), y2 - headLength * Math.sin(angle + Math.PI / 6));
    this.ctx.stroke();
  }

  redraw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw grid
    this.drawGrid();

    this.ctx.save();
    this.ctx.scale(this.zoom, this.zoom);
    this.ctx.translate(this.panX, this.panY);

    this.elements.forEach(element => {
      this.drawElement(element);
    });

    this.ctx.restore();
  }

  drawGrid() {
    if (!this.gridVisible) return;

    const gridSize = this.gridSize * this.zoom;
    const offsetX = (this.panX * this.zoom) % gridSize;
    const offsetY = (this.panY * this.zoom) % gridSize;

    this.ctx.save();
    this.ctx.strokeStyle = '#e2e8f0';
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([1, 3]);

    // Draw vertical lines
    for (let x = offsetX; x < this.canvas.width; x += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Draw horizontal lines
    for (let y = offsetY; y < this.canvas.height; y += gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }

    this.ctx.restore();
  }

  drawElement(element) {
    this.ctx.save();

    switch (element.type) {
      case 'rectangle':
        this.ctx.fillStyle = element.fillColor;
        this.ctx.strokeStyle = element.strokeColor;
        this.ctx.lineWidth = element.strokeWidth;
        this.ctx.fillRect(element.x, element.y, element.width, element.height);
        this.ctx.strokeRect(element.x, element.y, element.width, element.height);
        break;
      case 'circle':
        this.ctx.fillStyle = element.fillColor;
        this.ctx.strokeStyle = element.strokeColor;
        this.ctx.lineWidth = element.strokeWidth;
        this.ctx.beginPath();
        this.ctx.arc(element.x, element.y, element.radius, 0, 2 * Math.PI);
        this.ctx.fill();
        this.ctx.stroke();
        break;
      case 'line':
        this.ctx.strokeStyle = element.strokeColor;
        this.ctx.lineWidth = element.strokeWidth;
        this.ctx.beginPath();
        this.ctx.moveTo(element.x1, element.y1);
        this.ctx.lineTo(element.x2, element.y2);
        this.ctx.stroke();
        break;
      case 'arrow':
        this.drawArrow(element);
        break;
      case 'text':
        this.ctx.fillStyle = element.fillColor;
        this.ctx.font = '16px Arial';
        this.ctx.fillText(element.text, element.x, element.y);
        break;
      default:
        break;
    }

    this.ctx.restore();
  }

  drawArrow(element) {
    this.ctx.strokeStyle = element.strokeColor;
    this.ctx.lineWidth = element.strokeWidth;
    this.ctx.beginPath();
    this.ctx.moveTo(element.x1, element.y1);
    this.ctx.lineTo(element.x2, element.y2);
    this.ctx.stroke();

    // Arrow head
    const angle = Math.atan2(element.y2 - element.y1, element.x2 - element.x1);
    const headLength = 20;
    this.ctx.beginPath();
    this.ctx.moveTo(element.x2, element.y2);
    this.ctx.lineTo(element.x2 - headLength * Math.cos(angle - Math.PI / 6), element.y2 - headLength * Math.sin(angle - Math.PI / 6));
    this.ctx.moveTo(element.x2, element.y2);
    this.ctx.lineTo(element.x2 - headLength * Math.cos(angle + Math.PI / 6), element.y2 - headLength * Math.sin(angle + Math.PI / 6));
    this.ctx.stroke();
  }

  selectElement(x, y) {
    // Find element at position
    for (let i = this.elements.length - 1; i >= 0; i--) {
      if (this.isPointInElement(x, y, this.elements[i])) {
        this.selectedElement = this.elements[i];
        this.showProperties();
        return;
      }
    }
    this.selectedElement = null;
    this.hideProperties();
  }

  isPointInElement(x, y, element) {
    switch (element.type) {
      case 'rectangle':
        return x >= element.x && x <= element.x + element.width &&
          y >= element.y && y <= element.y + element.height;
      case 'circle':
        const distance = Math.sqrt(Math.pow(x - element.x, 2) + Math.pow(y - element.y, 2));
        return distance <= element.radius;
      default:
        return false;
    }
  }

  showProperties() {
    // In React, you'd manage the visibility of the properties panel via state
    // For now, directly manipulate DOM as in original, but ideally pass a prop
    document.getElementById('propertiesPanel').classList.add('show');
  }

  hideProperties() {
    document.getElementById('propertiesPanel').classList.remove('show');
  }

  saveState() {
    this.history.push(JSON.stringify(this.elements));
    if (this.history.length > 20) {
      this.history.shift();
    }
  }

  // Public methods to be called from React components
  undoLast() {
    if (this.history.length > 0) {
      const lastState = this.history.pop();
      this.setElements(JSON.parse(lastState)); // Update React state
    }
  }

  zoomIn() {
    this.zoom = Math.min(this.zoom * 1.2, 3);
    this.redraw();
  }

  zoomOut() {
    this.zoom = Math.max(this.zoom / 1.2, 0.3);
    this.redraw();
  }

  // Grid and Snap toggles are now handled by React state directly in App.js
  // and passed as props. The class just uses the current value.

  exportCanvas(format) {
    if (format === 'png') {
      const link = document.createElement('a');
      link.download = 'planning-diagram.png';
      link.href = this.canvas.toDataURL();
      link.click();
    } else if (format === 'svg') {
      alert('SVG export coming soon! Use PNG export for now.');
    }
  }

  saveProject() {
    const projectData = JSON.stringify(this.elements);
    const blob = new Blob([projectData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'planning-project.json';
    a.click();
    URL.revokeObjectURL(url);
  }
}

export default PlanningCanvas;
