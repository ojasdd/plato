import React, { useEffect, useRef } from 'react';

// This component will render the canvas and manage its direct interactions
// The actual drawing logic will be encapsulated in the PlanningCanvas class
function CanvasContainer({
  canvasRef,
  elements,
  setElements, // Passed from App.js to allow Canvas to update elements
  currentTool,
  fillColor,
  strokeColor,
  strokeWidth,
  gridVisible,
  snapToGrid,
  onClearCanvas,
  onUndoLast,
  onZoomIn,
  onZoomOut,
  onToggleGrid,
  onToggleSnap,
  planningCanvasInstance // The ref to the PlanningCanvas class instance
}) {

  // Effect to handle canvas resizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      if (planningCanvasInstance.current) {
        planningCanvasInstance.current.redraw();
      }
    };

    resizeCanvas(); // Initial resize
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [canvasRef, planningCanvasInstance]); // Depend on canvasRef and the instance

  // Effect to update PlanningCanvas instance properties when props change
  useEffect(() => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.elements = elements;
      planningCanvasInstance.current.currentTool = currentTool;
      planningCanvasInstance.current.fillColor = fillColor;
      planningCanvasInstance.current.strokeColor = strokeColor;
      planningCanvasInstance.current.strokeWidth = strokeWidth;
      planningCanvasInstance.current.gridVisible = gridVisible;
      planningCanvasInstance.current.snapToGrid = snapToGrid;
      planningCanvasInstance.current.redraw();
    }
  }, [elements, currentTool, fillColor, strokeColor, strokeWidth, gridVisible, snapToGrid, planningCanvasInstance]);


  return (
    <div className="canvas-container">
      <canvas ref={canvasRef} id="canvas"></canvas>

      <div className="canvas-overlay">
        <button className="overlay-btn" onClick={onClearCanvas}>
          🗑️ Clear
        </button>
        <button className="overlay-btn" onClick={onUndoLast}>
          ↶ Undo
        </button>
        <button className="overlay-btn" onClick={onZoomIn}>
          🔍 Zoom In
        </button>
        <button className="overlay-btn" onClick={onZoomOut}>
          🔎 Zoom Out
        </button>
        <button
          className="overlay-btn"
          onClick={onToggleGrid}
          style={{
            background: gridVisible ? 'rgba(72, 187, 120, 0.9)' : 'rgba(255, 255, 255, 0.9)',
            color: gridVisible ? 'white' : 'black',
          }}
        >
          ⊞ Grid
        </button>
        <button
          className="overlay-btn"
          onClick={onToggleSnap}
          style={{
            background: snapToGrid ? 'rgba(72, 187, 120, 0.9)' : 'rgba(255, 255, 255, 0.9)',
            color: snapToGrid ? 'white' : 'black',
          }}
        >
          🧲 Snap
        </button>
      </div>

      <div className="properties-panel" id="propertiesPanel">
        <h4>Element Properties</h4>
        <div id="propertyControls"></div>
      </div>
    </div>
  );
}

export default CanvasContainer;
