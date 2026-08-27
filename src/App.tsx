import { useRef } from "react";
import { Toolbar } from "./components/Toolbar";
import { useDrawing } from "./hooks/useDrawing";
import "./App.css";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useDrawing(canvasRef);

  return (
    <div className="app">
      <Toolbar
        tool={drawing.tool}
        color={drawing.color}
        size={drawing.size}
        canUndo={drawing.canUndo}
        canRedo={drawing.canRedo}
        onTool={drawing.setTool}
        onColor={drawing.setColor}
        onSize={drawing.setSize}
        onUndo={drawing.undo}
        onRedo={drawing.redo}
        onClear={drawing.clear}
        onDownload={drawing.download}
      />

      <main className="stage">
        <div className="canvas-shell">
          <header className="stage-hint">
            <p>在画布上拖拽开始创作 · 支持触控与鼠标</p>
          </header>
          <div className="canvas-frame">
            <canvas
              ref={canvasRef}
              className="draw-canvas"
              onPointerDown={drawing.onPointerDown}
              onPointerMove={drawing.onPointerMove}
              onPointerUp={drawing.onPointerUp}
              onPointerCancel={drawing.onPointerUp}
              onPointerLeave={drawing.onPointerUp}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
