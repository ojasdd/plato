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
    
    // Selection and clipboard
    this.clipboard = null;
    this.draggingSelected = false; // Move mode flag
    this.moveStartX = 0;
    this.moveStartY = 0;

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

    if (this.currentTool === 'select') {
      this.selectElement(pos.x, pos.y);
      if (this.draggingSelected && this.selectedElement) {
        this.saveState();
        this.isDrawing = true;
        this.moveStartX = pos.x;
        this.moveStartY = pos.y;
      } else {
        this.isDrawing = false;
      }
    } else {
      this.isDrawing = true;
      this.saveState();
    }
  }

  onMouseMove(e) {
    const pos = this.getMousePos(e);
    if (!this.isDrawing) return;

    // If we're in move mode and a selected element exists, translate it
    if (this.draggingSelected && this.selectedElement) {
      const dx = pos.x - this.moveStartX;
      const dy = pos.y - this.moveStartY;

      const moved = this.elements.map(el => {
        if (el !== this.selectedElement) return el;
        // create moved copy depending on type
        const copy = JSON.parse(JSON.stringify(el));
        switch (copy.type) {
          case 'rectangle':
            copy.x += dx; copy.y += dy; break;
          case 'circle':
            copy.x += dx; copy.y += dy; break;
          case 'ellipse':
            copy.x += dx; copy.y += dy; break;
          case 'line':
          case 'arrow':
            copy.x1 += dx; copy.y1 += dy; copy.x2 += dx; copy.y2 += dy; break;
          case 'text':
            copy.x += dx; copy.y += dy; break;
          default:
            break;
        }
        // update selectedElement reference to the moved object
        this.selectedElement = copy;
        return copy;
      });

      this.setElements(() => {
        this.elements = moved;
        return moved;
      });

      this.moveStartX = pos.x;
      this.moveStartY = pos.y;
      this.redraw();
      return;
    }

    this.redraw();
    this.drawPreview(pos.x, pos.y);
  }

  onMouseUp(e) {
    if (!this.isDrawing) return;

    const pos = this.getMousePos(e);
    if (this.draggingSelected && this.selectedElement) {
      // finish move
      this.isDrawing = false;
      this.draggingSelected = false; // keep move toggle simple
      this.redraw();
      return;
    }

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
        this.setElements(prev => {
          const next = [
            ...prev,
            {
              type: 'text',
              x: pos.x,
              y: pos.y,
              text: text,
              fillColor: this.fillColor
            }
          ];
          this.elements = next;
          return next;
        });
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
      case 'start':
      case 'end':
        // Ellipse preview for Start/End tools using bounding box (like rectangle)
        const ew = Math.abs(endX - this.startX);
        const eh = Math.abs(endY - this.startY);
        const ecx = Math.min(this.startX, endX) + ew / 2;
        const ecy = Math.min(this.startY, endY) + eh / 2;
        const erxPreview = ew / 2;
        const eryPreview = eh / 2;
        this.ctx.beginPath();
        if (this.ctx.ellipse) {
          this.ctx.ellipse(ecx, ecy, Math.max(1, erxPreview), Math.max(1, eryPreview), 0, 0, 2 * Math.PI);
        } else {
          // Fallback: approximate ellipse with bezier curves (smooth, no corner artifacts)
          const kappa = 0.5522847498307936;
          const ox = Math.max(1, erxPreview) * kappa; // control point offset horizontal
          const oy = Math.max(1, eryPreview) * kappa; // control point offset vertical
          const x = ecx;
          const y = ecy;

          const rrX = Math.max(1, erxPreview);
          const rrY = Math.max(1, eryPreview);

          this.ctx.moveTo(x + rrX, y);
          this.ctx.bezierCurveTo(x + rrX, y - oy, x + ox, y - rrY, x, y - rrY);
          this.ctx.bezierCurveTo(x - ox, y - rrY, x - rrX, y - oy, x - rrX, y);
          this.ctx.bezierCurveTo(x - rrX, y + oy, x - ox, y + rrY, x, y + rrY);
          this.ctx.bezierCurveTo(x + ox, y + rrY, x + rrX, y + oy, x + rrX, y);
        }
        this.ctx.setLineDash([]);
        this.ctx.stroke();
        // draw label centered in the preview
        this.ctx.setLineDash([]);
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '14px Arial';
        const label = this.currentTool === 'start' ? 'Start' : 'End';
        const textWidth = this.ctx.measureText(label).width;
        this.ctx.fillText(label, ecx - textWidth / 2, ecy + 5);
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
      case 'start':
      case 'end':
        // Create an ellipse element with a label using bounding-box semantics
        const ewidth = Math.abs(endX - this.startX);
        const eheight = Math.abs(endY - this.startY);
        const cx = Math.min(this.startX, endX) + ewidth / 2;
        const cy = Math.min(this.startY, endY) + eheight / 2;
        const erxFinal = ewidth / 2;
        const eryFinal = eheight / 2;
        element = {
          type: 'ellipse',
          x: cx,
          y: cy,
          rx: erxFinal,
          ry: eryFinal,
          fillColor,
          strokeColor,
          strokeWidth,
          label: this.currentTool === 'start' ? 'Start' : 'End',
          labelColor: '#ffffff'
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
      this.setElements(prev => {
        const next = [...prev, element];
        this.elements = next;
        return next;
      });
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

    // Draw selection highlight for selected element (inside transform)
    if (this.selectedElement) {
      this.drawSelectionBox(this.selectedElement);
    }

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
      case 'ellipse':
        this.ctx.fillStyle = element.fillColor;
        this.ctx.strokeStyle = element.strokeColor;
        this.ctx.lineWidth = element.strokeWidth;
        this.ctx.beginPath();
        if (this.ctx.ellipse) {
          this.ctx.ellipse(element.x, element.y, Math.max(1, element.rx), Math.max(1, element.ry), 0, 0, 2 * Math.PI);
        } else {
          // Fallback: approximate ellipse with bezier curves
          const kappa = 0.5522847498307936;
          const ox = Math.max(1, element.rx) * kappa;
          const oy = Math.max(1, element.ry) * kappa;
          const x = element.x;
          const y = element.y;
          const rrX = Math.max(1, element.rx);
          const rrY = Math.max(1, element.ry);

          this.ctx.moveTo(x + rrX, y);
          this.ctx.bezierCurveTo(x + rrX, y - oy, x + ox, y - rrY, x, y - rrY);
          this.ctx.bezierCurveTo(x - ox, y - rrY, x - rrX, y - oy, x - rrX, y);
          this.ctx.bezierCurveTo(x - rrX, y + oy, x - ox, y + rrY, x, y + rrY);
          this.ctx.bezierCurveTo(x + ox, y + rrY, x + rrX, y + oy, x + rrX, y);
        }
        this.ctx.setLineDash([]);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.closePath();
        // draw label centered
        if (element.label) {
          this.ctx.fillStyle = element.labelColor || '#000000';
          this.ctx.font = '14px Arial';
          const tw = this.ctx.measureText(element.label).width;
          this.ctx.fillText(element.label, element.x - tw / 2, element.y + 5);
        }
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

  // Calculate whether a point is inside various element types
  isPointInElement(x, y, element) {
    switch (element.type) {
      case 'rectangle':
        return x >= element.x && x <= element.x + element.width &&
          y >= element.y && y <= element.y + element.height;
      case 'circle':
        {
          const distance = Math.sqrt(Math.pow(x - element.x, 2) + Math.pow(y - element.y, 2));
          return distance <= element.radius;
        }
      case 'ellipse':
        {
          // standard ellipse point check ((x-h)^2/rx^2 + (y-k)^2/ry^2 <= 1)
          const nx = x - element.x;
          const ny = y - element.y;
          return (nx * nx) / (Math.max(1, element.rx) * Math.max(1, element.rx)) + (ny * ny) / (Math.max(1, element.ry) * Math.max(1, element.ry)) <= 1;
        }
      case 'line':
      case 'arrow':
        {
          // distance from point to segment
          const x1 = element.x1, y1 = element.y1, x2 = element.x2, y2 = element.y2;
          const A = x - x1;
          const B = y - y1;
          const C = x2 - x1;
          const D = y2 - y1;
          const dot = A * C + B * D;
          const len_sq = C * C + D * D;
          let param = -1;
          if (len_sq !== 0) param = dot / len_sq;
          let xx, yy;
          if (param < 0) { xx = x1; yy = y1; }
          else if (param > 1) { xx = x2; yy = y2; }
          else { xx = x1 + param * C; yy = y1 + param * D; }
          const dx = x - xx;
          const dy = y - yy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          return dist <= (element.strokeWidth || 6);
        }
      case 'text':
        {
          this.ctx.save();
          this.ctx.font = '16px Arial';
          const tw = this.ctx.measureText(element.text).width;
          this.ctx.restore();
          const th = 18;
          return x >= element.x && x <= element.x + tw && y <= element.y && y >= element.y - th;
        }
      default:
        return false;
    }
  }

  // Draw a small properties panel with actions near the canvas (simple DOM insertion)
  showProperties() {
    let panel = document.getElementById('propertiesPanel');
    const rect = this.canvas.getBoundingClientRect();
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'propertiesPanel';
      panel.style.position = 'absolute';
      panel.style.zIndex = 9999;
      panel.style.background = 'rgba(255,255,255,0.95)';
      panel.style.border = '1px solid #ddd';
      panel.style.padding = '6px';
      panel.style.borderRadius = '4px';
      panel.style.boxShadow = '0 2px 6px rgba(0,0,0,0.1)';
      document.body.appendChild(panel);
    }

    panel.style.left = (rect.right + 8) + 'px';
    panel.style.top = (rect.top) + 'px';

    panel.innerHTML = '';

    const title = document.createElement('div');
    title.style.fontSize = '13px';
    title.style.marginBottom = '6px';
    title.style.fontWeight = '600';
    title.textContent = 'Element';
    panel.appendChild(title);

    const btn = (label, cb) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.margin = '2px';
      b.onclick = (ev) => { ev.stopPropagation(); cb(); };
      return b;
    };

    panel.appendChild(btn('Copy', () => this.copySelected()));
    panel.appendChild(btn('Paste', () => this.pasteClipboard()));
    panel.appendChild(btn('Duplicate', () => this.duplicateSelected()));
    panel.appendChild(btn(this.draggingSelected ? 'Stop Move' : 'Move', () => this.toggleMoveMode()));
    panel.appendChild(btn('Delete', () => this.deleteSelected()));

    panel.classList.add('show');
  }

  hideProperties() {
    const panel = document.getElementById('propertiesPanel');
    if (panel) panel.classList.remove('show');
  }

  copySelected() {
    if (!this.selectedElement) return;
    this.clipboard = JSON.parse(JSON.stringify(this.selectedElement));
  }

  pasteClipboard() {
    if (!this.clipboard) return;
    const copy = JSON.parse(JSON.stringify(this.clipboard));
    // offset a bit so pasted item is visible
    switch (copy.type) {
      case 'rectangle': copy.x += 10; copy.y += 10; break;
      case 'circle': copy.x += 10; copy.y += 10; break;
      case 'ellipse': copy.x += 10; copy.y += 10; break;
      case 'line':
      case 'arrow': copy.x1 += 10; copy.y1 += 10; copy.x2 += 10; copy.y2 += 10; break;
      case 'text': copy.x += 10; copy.y += 10; break;
      default: break;
    }
    this.setElements(prev => {
      const next = [...prev, copy];
      this.elements = next;
      return next;
    });
  }

  duplicateSelected() {
    if (!this.selectedElement) return;
    this.clipboard = JSON.parse(JSON.stringify(this.selectedElement));
    this.pasteClipboard();
  }

  deleteSelected() {
    if (!this.selectedElement) return;
    this.setElements(prev => {
      const next = prev.filter(el => el !== this.selectedElement);
      this.elements = next;
      this.selectedElement = null;
      return next;
    });
    this.hideProperties();
    this.redraw();
  }

  toggleMoveMode() {
    this.draggingSelected = !this.draggingSelected;
    // toggle button text will update on re-show
    this.showProperties();
  }

  // Helper: get bounding box for selection highlight
  getBoundingBox(element) {
    switch (element.type) {
      case 'rectangle':
        return { x: element.x, y: element.y, w: element.width, h: element.height };
      case 'circle':
        return { x: element.x - element.radius, y: element.y - element.radius, w: element.radius * 2, h: element.radius * 2 };
      case 'ellipse':
        return { x: element.x - element.rx, y: element.y - element.ry, w: element.rx * 2, h: element.ry * 2 };
      case 'line':
      case 'arrow':
        return { x: Math.min(element.x1, element.x2), y: Math.min(element.y1, element.y2), w: Math.abs(element.x2 - element.x1), h: Math.abs(element.y2 - element.y1) };
      case 'text':
        this.ctx.save();
        this.ctx.font = '16px Arial';
        const tw = this.ctx.measureText(element.text).width;
        this.ctx.restore();
        return { x: element.x, y: element.y - 16, w: tw, h: 18 };
      default:
        return { x: 0, y: 0, w: 0, h: 0 };
    }
  }

  drawSelectionBox(element) {
    if (!element) return;
    const bb = this.getBoundingBox(element);
    this.ctx.save();
    this.ctx.setLineDash([6, 4]);
    this.ctx.strokeStyle = '#0078d4';
    this.ctx.lineWidth = 1 / Math.max(1, this.zoom);
    this.ctx.strokeRect(bb.x, bb.y, bb.w, bb.h);
    // draw small corner handles
    const handleSize = 6 / Math.max(1, this.zoom);
    const drawHandle = (hx, hy) => {
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
      this.ctx.strokeStyle = '#0078d4';
      this.ctx.strokeRect(hx - handleSize / 2, hy - handleSize / 2, handleSize, handleSize);
    };
    drawHandle(bb.x, bb.y);
    drawHandle(bb.x + bb.w, bb.y);
    drawHandle(bb.x, bb.y + bb.h);
    drawHandle(bb.x + bb.w, bb.y + bb.h);
    this.ctx.restore();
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
      const parsed = JSON.parse(lastState);
      this.elements = parsed;
      this.setElements(parsed); // Update React state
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
