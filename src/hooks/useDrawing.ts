import { useCallback, useEffect, useRef, useState } from "react";

export type Tool = "pen" | "eraser" | "line" | "rect" | "ellipse";

export type DrawingState = {
  tool: Tool;
  color: string;
  size: number;
};

type Point = { x: number; y: number };

const HISTORY_LIMIT = 40;

export function useDrawing(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const [tool, setTool] = useState<Tool>("pen");
  const [color, setColor] = useState("#1c1917");
  const [size, setSize] = useState(6);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const drawing = useRef(false);
  const startPoint = useRef<Point | null>(null);
  const snapshot = useRef<ImageData | null>(null);
  const history = useRef<ImageData[]>([]);
  const redoStack = useRef<ImageData[]>([]);
  const lastPoint = useRef<Point | null>(null);

  const getCtx = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.getContext("2d", { willReadFrequently: true });
  }, [canvasRef]);

  const getPoint = useCallback(
    (e: PointerEvent | React.PointerEvent): Point => {
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    },
    [canvasRef],
  );

  const pushHistory = useCallback(() => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    history.current.push(data);
    if (history.current.length > HISTORY_LIMIT) history.current.shift();
    redoStack.current = [];
    setCanUndo(history.current.length > 0);
    setCanRedo(false);
  }, [canvasRef, getCtx]);

  const fillPaper = useCallback(() => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas) return;
    ctx.fillStyle = "#f7faf9";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [canvasRef, getCtx]);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = getCtx();
    if (!canvas || !ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = parent.clientWidth;
    const h = parent.clientHeight;

    let backup: ImageData | null = null;
    if (canvas.width > 0 && canvas.height > 0) {
      try {
        backup = ctx.getImageData(0, 0, canvas.width, canvas.height);
      } catch {
        backup = null;
      }
    }

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    fillPaper();
    if (backup) {
      ctx.putImageData(backup, 0, 0);
    }
  }, [canvasRef, fillPaper, getCtx]);

  useEffect(() => {
    resizeCanvas();
    pushHistory();
    const onResize = () => resizeCanvas();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const configureStroke = useCallback(
    (ctx: CanvasRenderingContext2D) => {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = size * (window.devicePixelRatio || 1);
      ctx.globalCompositeOperation = "source-over";
      const stroke = tool === "eraser" ? "#f7faf9" : color;
      ctx.strokeStyle = stroke;
      ctx.fillStyle = stroke;
    },
    [color, size, tool],
  );

  const drawShape = useCallback(
    (ctx: CanvasRenderingContext2D, from: Point, to: Point) => {
      configureStroke(ctx);
      ctx.beginPath();
      if (tool === "line") {
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      } else if (tool === "rect") {
        ctx.strokeRect(from.x, from.y, to.x - from.x, to.y - from.y);
      } else if (tool === "ellipse") {
        const cx = (from.x + to.x) / 2;
        const cy = (from.y + to.y) / 2;
        const rx = Math.abs(to.x - from.x) / 2;
        const ry = Math.abs(to.y - from.y) / 2;
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    [configureStroke, tool],
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      const ctx = getCtx();
      if (!canvas || !ctx) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      drawing.current = true;
      const point = getPoint(e);
      startPoint.current = point;
      lastPoint.current = point;
      snapshot.current = ctx.getImageData(0, 0, canvas.width, canvas.height);

      if (tool === "pen" || tool === "eraser") {
        configureStroke(ctx);
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(point.x + 0.01, point.y + 0.01);
        ctx.stroke();
      }
    },
    [canvasRef, configureStroke, getCtx, getPoint, tool],
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      if (!drawing.current) return;
      const ctx = getCtx();
      if (!ctx) return;

      const point = getPoint(e);

      if (tool === "pen" || tool === "eraser") {
        configureStroke(ctx);
        const prev = lastPoint.current;
        if (prev) {
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(point.x, point.y);
          ctx.stroke();
        }
        lastPoint.current = point;
      } else if (startPoint.current && snapshot.current) {
        ctx.putImageData(snapshot.current, 0, 0);
        drawShape(ctx, startPoint.current, point);
      }
    },
    [configureStroke, drawShape, getCtx, getPoint, tool],
  );

  const onPointerUp = useCallback(() => {
    if (!drawing.current) return;
    drawing.current = false;
    startPoint.current = null;
    lastPoint.current = null;
    snapshot.current = null;
    pushHistory();
  }, [pushHistory]);

  const undo = useCallback(() => {
    const ctx = getCtx();
    const canvas = canvasRef.current;
    if (!ctx || !canvas || history.current.length < 2) return;

    const current = history.current.pop()!;
    redoStack.current.push(current);
    const prev = history.current[history.current.length - 1];
    ctx.putImageData(prev, 0, 0);
    setCanUndo(history.current.length > 1);
    setCanRedo(true);
  }, [canvasRef, getCtx]);

  const redo = useCallback(() => {
    const ctx = getCtx();
    if (!ctx || redoStack.current.length === 0) return;
    const next = redoStack.current.pop()!;
    history.current.push(next);
    ctx.putImageData(next, 0, 0);
    setCanUndo(true);
    setCanRedo(redoStack.current.length > 0);
  }, [getCtx]);

  const clear = useCallback(() => {
    fillPaper();
    pushHistory();
  }, [fillPaper, pushHistory]);

  const download = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `moji-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }, [canvasRef]);

  return {
    tool,
    setTool,
    color,
    setColor,
    size,
    setSize,
    canUndo,
    canRedo,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    undo,
    redo,
    clear,
    download,
  };
}
