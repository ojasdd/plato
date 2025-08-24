import React, { useState, useRef, useEffect } from 'react';
import './App.css'; // Or import component-specific CSS files
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import CanvasContainer from './components/CanvasContainer';
import PlanningCanvas from './utils/PlanningCanvas';

function App() {
  const [elements, setElements] = useState([]);
  const [currentTool, setCurrentTool] = useState('rectangle');
  const [fillColor, setFillColor] = useState('#4299e1');
  const [strokeColor, setStrokeColor] = useState('#2d3748');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [gridVisible, setGridVisible] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const canvasRef = useRef(null); // Ref to access the canvas DOM element
  const planningCanvasInstance = useRef(null); // Ref to hold the PlanningCanvas class instance

  // Initialize PlanningCanvas instance after component mounts
  useEffect(() => {
    if (canvasRef.current) {
      // Pass necessary state and setters to the PlanningCanvas instance
      planningCanvasInstance.current = new PlanningCanvas(
        canvasRef.current,
        elements,
        setElements,
        currentTool,
        fillColor,
        strokeColor,
        strokeWidth,
        gridVisible,
        snapToGrid
      );
      // Re-render canvas when elements change
      planningCanvasInstance.current.redraw();
    }
  }, [elements, currentTool, fillColor, strokeColor, strokeWidth, gridVisible, snapToGrid]); // Dependencies

  // Update PlanningCanvas instance properties when React state changes
  useEffect(() => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.elements = elements;
      planningCanvasInstance.current.currentTool = currentTool;
      planningCanvasInstance.current.fillColor = fillColor;
      planningCanvasInstance.current.strokeColor = strokeColor;
      planningCanvasInstance.current.strokeWidth = strokeWidth;
      planningCanvasInstance.current.gridVisible = gridVisible;
      planningCanvasInstance.current.snapToGrid = snapToGrid;
      planningCanvasInstance.current.redraw(); // Redraw on relevant state changes
    }
  }, [elements, currentTool, fillColor, strokeColor, strokeWidth, gridVisible, snapToGrid]);


  const handleToolChange = (tool) => {
    setCurrentTool(tool);
  };

  const handleFillColorChange = (e) => {
    setFillColor(e.target.value);
  };

  const handleStrokeColorChange = (e) => {
    setStrokeColor(e.target.value);
  };

  const handleStrokeWidthChange = (e) => {
    setStrokeWidth(parseInt(e.target.value));
  };

  const handleLoadTemplate = (templateType) => {
    // This logic will be moved into the PlanningCanvas class or a helper
    // For now, directly manipulate elements state
    let newElements = [];
    switch (templateType) {
      case 'flowchart':
        newElements = [
          {type: 'rectangle', x: 100, y: 50, width: 120, height: 60, fillColor: '#4299e1', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 160, y: 85, text: 'Start', fillColor: '#ffffff'},
          {type: 'arrow', x1: 160, y1: 110, x2: 160, y2: 170, strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'rectangle', x: 100, y: 180, width: 120, height: 60, fillColor: '#48bb78', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 160, y: 215, text: 'Process', fillColor: '#ffffff'},
          {type: 'arrow', x1: 160, y1: 240, x2: 160, y2: 300, strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'rectangle', x: 100, y: 310, width: 120, height: 60, fillColor: '#ed8936', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 160, y: 345, text: 'End', fillColor: '#ffffff'}
        ];
        break;
      case 'mindmap':
        newElements = [
          {type: 'circle', x: 300, y: 200, radius: 50, fillColor: '#9f7aea', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 290, y: 205, text: 'Main Idea', fillColor: '#ffffff'},
          {type: 'line', x1: 350, y1: 200, x2: 450, y2: 150, strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'circle', x: 480, y: 130, radius: 30, fillColor: '#4299e1', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 470, y: 135, text: 'Branch 1', fillColor: '#ffffff'},
          {type: 'line', x1: 350, y1: 200, x2: 450, y2: 250, strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'circle', x: 480, y: 270, radius: 30, fillColor: '#48bb78', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 470, y: 275, text: 'Branch 2', fillColor: '#ffffff'}
        ];
        break;
      case 'timeline':
        newElements = [
          {type: 'line', x1: 50, y1: 200, x2: 550, y2: 200, strokeColor: '#2d3748', strokeWidth: 3},
          {type: 'circle', x: 150, y: 200, radius: 8, fillColor: '#4299e1', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'rectangle', x: 100, y: 120, width: 100, height: 40, fillColor: '#4299e1', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 150, y: 145, text: 'Phase 1', fillColor: '#ffffff'},
          {type: 'circle', x: 350, y: 200, radius: 8, fillColor: '#48bb78', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'rectangle', x: 300, y: 120, width: 100, height: 40, fillColor: '#48bb78', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 350, y: 145, text: 'Phase 2', fillColor: '#ffffff'}
        ];
        break;
      case 'org':
        newElements = [
          {type: 'rectangle', x: 250, y: 50, width: 100, height: 60, fillColor: '#9f7aea', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 300, y: 85, text: 'CEO', fillColor: '#ffffff'},
          {type: 'line', x1: 300, y1: 110, x2: 200, y2: 170, strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'line', x1: 300, y1: 110, x2: 400, y2: 170, strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'rectangle', x: 150, y: 180, width: 100, height: 60, fillColor: '#4299e1', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 200, y: 215, text: 'Manager A', fillColor: '#ffffff'},
          {type: 'rectangle', x: 350, y: 180, width: 100, height: 60, fillColor: '#48bb78', strokeColor: '#2d3748', strokeWidth: 2},
          {type: 'text', x: 400, y: 215, text: 'Manager B', fillColor: '#ffffff'}
        ];
        break;
      default:
        break;
    }
    setElements(newElements);
  };

  const handleClearCanvas = () => {
    if (window.confirm('Are you sure you want to clear the canvas?')) {
      setElements([]);
    }
  };

  const handleUndoLast = () => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.undoLast(); // Call method on the class instance
    }
  };

  const handleZoomIn = () => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.zoomOut();
    }
  };

  const handleToggleGrid = () => {
    setGridVisible(prev => !prev);
  };

  const handleToggleSnap = () => {
    setSnapToGrid(prev => !prev);
  };

  const handleExportCanvas = (format) => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.exportCanvas(format);
    }
  };

  const handleSaveProject = () => {
    if (planningCanvasInstance.current) {
      planningCanvasInstance.current.saveProject();
    }
  };

  return (
    <div className="App">
      <Header />
      <div className="main-container">
        <Sidebar
          currentTool={currentTool}
          onToolChange={handleToolChange}
          fillColor={fillColor}
          onFillColorChange={handleFillColorChange}
          strokeColor={strokeColor}
          onStrokeColorChange={handleStrokeColorChange}
          strokeWidth={strokeWidth}
          onStrokeWidthChange={handleStrokeWidthChange}
          onLoadTemplate={handleLoadTemplate}
          onExportCanvas={handleExportCanvas}
          onSaveProject={handleSaveProject}
        />
        <CanvasContainer
          canvasRef={canvasRef}
          elements={elements}
          setElements={setElements} // Pass setter to allow canvas to update elements
          currentTool={currentTool}
          fillColor={fillColor}
          strokeColor={strokeColor}
          strokeWidth={strokeWidth}
          gridVisible={gridVisible}
          snapToGrid={snapToGrid}
          onClearCanvas={handleClearCanvas}
          onUndoLast={handleUndoLast}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onToggleGrid={handleToggleGrid}
          onToggleSnap={handleToggleSnap}
          planningCanvasInstance={planningCanvasInstance} // Pass the ref to the instance
        />
      </div>
    </div>
  );
}

export default App;
