import React, { useEffect } from 'react';

function CanvasContainer({
  canvasRef,
  onClearCanvas,
  onUndoLast,
  onZoomIn,
  onZoomOut,
  onToggleGrid,
  onToggleSnap,
  gridVisible,
  snapToGrid,
  planningCanvasInstance
}) {

  // Effect to handle canvas resizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !planningCanvasInstance.current) return;

    const resizeCanvas = () => {
      if (planningCanvasInstance.current) {
        planningCanvasInstance.current.resizeCanvas();
      }
    };

    resizeCanvas(); // Initial resize
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [canvasRef, planningCanvasInstance]);

  return (
    <div className="canvas-container">
      <canvas ref={canvasRef} id="canvas"></canvas>

      <div className="canvas-overlay">
        <button className="overlay-btn" onClick={onClearCanvas} title="Clear canvas">
          🗑️ Clear
        </button>
        <button className="overlay-btn" onClick={onUndoLast} title="Undo last action">
          ↶ Undo
        </button>
        <button className="overlay-btn" onClick={onZoomIn} title="Zoom in">
          🔍 Zoom In
        </button>
        <button className="overlay-btn" onClick={onZoomOut} title="Zoom out">
          🔎 Zoom Out
        </button>
        <button
          className="overlay-btn"
          onClick={onToggleGrid}
          title="Toggle grid visibility"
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
          title="Toggle snap to grid"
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