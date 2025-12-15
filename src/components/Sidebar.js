import React from 'react';

function Sidebar({
  currentTool,
  onToolChange,
  fillColor,
  onFillColorChange,
  strokeColor,
  onStrokeColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onLoadTemplate,
  onExportCanvas,
  onSaveProject,
}) {
  return (
    <div className="sidebar">
      <div className="tool-section">
        <h3>📝 Drawing Tools</h3>
        <div className="tool-grid">
          <button
            className={`tool-btn ${currentTool === 'select' ? 'active' : ''}`}
            onClick={() => onToolChange('select')}
            data-tool="select"
          >
            ✋ Select
          </button>
          <button
            className={`tool-btn ${currentTool === 'rectangle' ? 'active' : ''}`}
            onClick={() => onToolChange('rectangle')}
            data-tool="rectangle"
          >
            ⬜ Rectangle
          </button>
          <button
            className={`tool-btn ${currentTool === 'circle' ? 'active' : ''}`}
            onClick={() => onToolChange('circle')}
            data-tool="circle"
          >
            ⭕ Circle
          </button>
          <button
            className={`tool-btn ${currentTool === 'start' ? 'active' : ''}`}
            onClick={() => onToolChange('start')}
            data-tool="start"
          >
            🟢 Start
          </button>
          <button
            className={`tool-btn ${currentTool === 'end' ? 'active' : ''}`}
            onClick={() => onToolChange('end')}
            data-tool="end"
          >
            🔴 End
          </button>
          <button
            className={`tool-btn ${currentTool === 'line' ? 'active' : ''}`}
            onClick={() => onToolChange('line')}
            data-tool="line"
          >
            📏 Line
          </button>
          <button
            className={`tool-btn ${currentTool === 'arrow' ? 'active' : ''}`}
            onClick={() => onToolChange('arrow')}
            data-tool="arrow"
          >
            ➡️ Arrow
          </button>
          <button
            className={`tool-btn ${currentTool === 'text' ? 'active' : ''}`}
            onClick={() => onToolChange('text')}
            data-tool="text"
          >
            📝 Text
          </button>
        </div>
      </div>

      <div className="tool-section">
        <h3>🎨 Styling</h3>
        <label htmlFor="fillColor">Fill Color:</label>
        <input
          type="color"
          className="color-picker"
          id="fillColor"
          aria-label="Fill color"
          value={fillColor}
          onChange={onFillColorChange}
        />
        <br />
        <br />
        <label htmlFor="strokeColor">Stroke Color:</label>
        <input
          type="color"
          className="color-picker"
          id="strokeColor"
          aria-label="Stroke color"
          value={strokeColor}
          onChange={onStrokeColorChange}
        />
        <br />
        <br />
        <label htmlFor="strokeWidth">Stroke Width:</label>
        <input
          type="range"
          className="slider"
          id="strokeWidth"
          aria-label="Stroke width"
          min="1"
          max="10"
          value={strokeWidth}
          onChange={onStrokeWidthChange}
          aria-valuemin="1"
          aria-valuemax="10"
        />
      </div>

      <div className="templates-section">
        <h3>📋 Quick Templates</h3>
        <button className="template-btn" onClick={() => onLoadTemplate('flowchart')}>
          📊 Basic Flowchart
        </button>
        <button className="template-btn" onClick={() => onLoadTemplate('mindmap')}>
          🧠 Mind Map
        </button>
        <button className="template-btn" onClick={() => onLoadTemplate('timeline')}>
          ⏱️ Timeline
        </button>
        <button className="template-btn" onClick={() => onLoadTemplate('org')}>
          🏢 Org Chart
        </button>
      </div>

      <div className="export-section">
        <h3>💾 Export Options</h3>
        <button className="export-btn" onClick={() => onExportCanvas('png')}>
          📷 Export as PNG
        </button>
        <button className="export-btn" onClick={() => onExportCanvas('svg')}>
          🎨 Export as SVG
        </button>
        <button className="export-btn" onClick={onSaveProject}>
          💾 Save Project
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
