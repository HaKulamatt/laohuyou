import type { ReactNode } from "react";
import type { Tool } from "../hooks/useDrawing";
import "./Toolbar.css";

const COLORS = [
  "#1c1917",
  "#0a6e6e",
  "#c45c4a",
  "#e6a817",
  "#3b6ea5",
  "#6b4f9a",
  "#2d6a4f",
  "#f7faf9",
];

const TOOLS: { id: Tool; label: string; icon: ReactNode }[] = [
  {
    id: "pen",
    label: "画笔",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    id: "eraser",
    label: "橡皮",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4L13 3l8 8-9.7 9.7c-.9.9-2.4.9-3.3 0z" />
        <path d="M8 21h12" />
        <path d="m18.5 12.5-8-8" />
      </svg>
    ),
  },
  {
    id: "line",
    label: "直线",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
        <path d="M5 19 19 5" />
      </svg>
    ),
  },
  {
    id: "rect",
    label: "矩形",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
        <rect x="4" y="5" width="16" height="14" rx="1.5" />
      </svg>
    ),
  },
  {
    id: "ellipse",
    label: "椭圆",
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <ellipse cx="12" cy="12" rx="9" ry="6.5" />
      </svg>
    ),
  },
];

type Props = {
  tool: Tool;
  color: string;
  size: number;
  canUndo: boolean;
  canRedo: boolean;
  onTool: (t: Tool) => void;
  onColor: (c: string) => void;
  onSize: (s: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onDownload: () => void;
};

export function Toolbar({
  tool,
  color,
  size,
  canUndo,
  canRedo,
  onTool,
  onColor,
  onSize,
  onUndo,
  onRedo,
  onClear,
  onDownload,
}: Props) {
  return (
    <aside className="toolbar" aria-label="绘图工具">
      <div className="toolbar-brand">
        <span className="brand-mark" aria-hidden />
        <div className="brand-text">
          <strong>墨迹</strong>
          <span>Drawing</span>
        </div>
      </div>

      <div className="toolbar-section">
        <p className="section-label">工具</p>
        <div className="tool-grid">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tool-btn ${tool === t.id ? "is-active" : ""}`}
              aria-label={t.label}
              aria-pressed={tool === t.id}
              title={t.label}
              onClick={() => onTool(t.id)}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <p className="section-label">颜色</p>
        <div className="color-row">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`swatch ${color === c ? "is-active" : ""} ${c === "#f7faf9" ? "is-light" : ""}`}
              style={{ background: c }}
              aria-label={`颜色 ${c}`}
              aria-pressed={color === c}
              onClick={() => onColor(c)}
            />
          ))}
          <label className="swatch custom" title="自定义颜色">
            <input
              type="color"
              value={color}
              onChange={(e) => onColor(e.target.value)}
              aria-label="自定义颜色"
            />
            <span>+</span>
          </label>
        </div>
      </div>

      <div className="toolbar-section">
        <p className="section-label">
          粗细 <span>{size}px</span>
        </p>
        <div className="size-wrap">
          <input
            type="range"
            min={1}
            max={48}
            value={size}
            onChange={(e) => onSize(Number(e.target.value))}
            aria-label="画笔粗细"
          />
          <span
            className="size-preview"
            style={{
              width: Math.max(4, size * 0.7),
              height: Math.max(4, size * 0.7),
              background: tool === "eraser" ? "transparent" : color,
              border: tool === "eraser" ? "2px dashed rgba(255,255,255,0.5)" : "none",
            }}
          />
        </div>
      </div>

      <div className="toolbar-actions">
        <button type="button" onClick={onUndo} disabled={!canUndo} title="撤销">
          撤销
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo} title="重做">
          重做
        </button>
        <button type="button" className="danger" onClick={onClear} title="清空画布">
          清空
        </button>
        <button type="button" className="primary" onClick={onDownload} title="导出 PNG">
          导出
        </button>
      </div>
    </aside>
  );
}
