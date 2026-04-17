import { useRef, useCallback, useState, useEffect } from "react";
import * as fabric from "fabric";

/**
 * Hook to manage a Fabric.js canvas instance.
 *
 * Handles:
 * - Canvas initialization and cleanup
 * - Loading designs from Fabric.js JSON
 * - Exporting as PNG / SVG
 * - Zoom and pan controls
 * - Undo / redo history
 */
export function useDesignCanvas() {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [canvas, setCanvas] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [selectedObject, setSelectedObject] = useState(null);
  const skipHistoryRef = useRef(false);

  /**
   * Initialize the Fabric.js canvas on a <canvas> element.
   */
  const initCanvas = useCallback((canvasEl, width = 1200, height = 800) => {
    if (!canvasEl) return null;

    // Use left/top origin (more intuitive for AI-generated coordinates)
    fabric.FabricObject.ownDefaults.originX = "left";
    fabric.FabricObject.ownDefaults.originY = "top";

    const c = new fabric.Canvas(canvasEl, {
      width,
      height,
      backgroundColor: "#ffffff",
      selection: true,
      preserveObjectStacking: true,
    });

    // Track selection
    c.on("selection:created", (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });
    c.on("selection:updated", (e) => {
      setSelectedObject(e.selected?.[0] || null);
    });
    c.on("selection:cleared", () => {
      setSelectedObject(null);
    });

    // Save history on object modifications
    c.on("object:modified", () => {
      if (!skipHistoryRef.current) {
        _pushHistory(c);
      }
    });

    canvasRef.current = c;
    setCanvas(c);
    return c;
  }, []);

  /**
   * Push current canvas state to history.
   */
  const _pushHistory = useCallback((c) => {
    if (!c) return;
    const json = JSON.stringify(c.toJSON());
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1);
      const next = [...trimmed, json];
      // Limit history to 50 entries
      if (next.length > 50) next.shift();
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [historyIndex]);

  /**
   * Dispose the canvas (cleanup on unmount).
   */
  const disposeCanvas = useCallback(() => {
    if (canvasRef.current) {
      canvasRef.current.dispose();
      canvasRef.current = null;
      setCanvas(null);
    }
  }, []);

  /**
   * Save current state to history (public).
   */
  const saveToHistory = useCallback(() => {
    _pushHistory(canvasRef.current);
  }, [_pushHistory]);

  /**
   * Create a single Fabric.js object from a simplified spec (without adding to canvas).
   */
  const _createObject = useCallback(async (spec) => {
    const { type, ...props } = spec;

    const commonProps = {
      left: props.x ?? props.left ?? 0,
      top: props.y ?? props.top ?? 0,
      opacity: props.opacity ?? 1,
    };

    if (props.name || props.id) {
      commonProps.name = props.name || props.id;
    }

    if (props.shadow) {
      commonProps.shadow = new fabric.Shadow(
        typeof props.shadow === "string"
          ? { color: "rgba(0,0,0,0.2)", blur: 10, offsetX: 2, offsetY: 2 }
          : props.shadow
      );
    }

    switch (type?.toLowerCase()) {
      case "rect":
      case "rectangle": {
        return new fabric.Rect({
          ...commonProps,
          width: props.width || 100,
          height: props.height || 100,
          fill: props.fill || props.color || "#e2e8f0",
          stroke: props.stroke || props.borderColor || null,
          strokeWidth: props.strokeWidth || props.borderWidth || 0,
          rx: props.rx || props.borderRadius || 0,
          ry: props.ry || props.borderRadius || 0,
        });
      }
      case "text":
      case "textbox": {
        return new fabric.Textbox(props.text || props.content || "Text", {
          ...commonProps,
          width: props.width || 200,
          fontSize: props.fontSize || props.size || 16,
          fontFamily: props.fontFamily || props.font || "Inter, system-ui, sans-serif",
          fontWeight: props.fontWeight || props.weight || "normal",
          fontStyle: props.fontStyle || "normal",
          fill: props.fill || props.color || "#1e293b",
          textAlign: props.textAlign || props.align || "left",
          underline: props.underline || false,
          lineHeight: props.lineHeight || 1.4,
        });
      }
      case "circle": {
        return new fabric.Circle({
          ...commonProps,
          radius: props.radius || props.r || 50,
          fill: props.fill || props.color || "#e2e8f0",
          stroke: props.stroke || null,
          strokeWidth: props.strokeWidth || 0,
        });
      }
      case "ellipse": {
        return new fabric.Ellipse({
          ...commonProps,
          rx: props.rx || 60,
          ry: props.ry || 40,
          fill: props.fill || props.color || "#e2e8f0",
          stroke: props.stroke || null,
          strokeWidth: props.strokeWidth || 0,
        });
      }
      case "line": {
        return new fabric.Line(
          [props.x1 || 0, props.y1 || 0, props.x2 || 200, props.y2 || 0],
          {
            stroke: props.stroke || props.color || "#cbd5e1",
            strokeWidth: props.strokeWidth || 1,
            opacity: commonProps.opacity,
          }
        );
      }
      case "triangle": {
        return new fabric.Triangle({
          ...commonProps,
          width: props.width || 100,
          height: props.height || 100,
          fill: props.fill || props.color || "#e2e8f0",
          stroke: props.stroke || null,
          strokeWidth: props.strokeWidth || 0,
        });
      }
      case "image": {
        if (props.src || props.url) {
          try {
            const img = await fabric.FabricImage.fromURL(
              props.src || props.url,
              { crossOrigin: "anonymous" }
            );
            img.set({
              left: commonProps.left,
              top: commonProps.top,
              opacity: commonProps.opacity,
            });
            if (props.width) img.scaleToWidth(props.width);
            if (props.height && !props.width) img.scaleToHeight(props.height);
            if (commonProps.name) img.set("name", commonProps.name);
            return img;
          } catch {
            // Fallback: placeholder rect
            return new fabric.Rect({
              ...commonProps,
              width: props.width || 200,
              height: props.height || 150,
              fill: "#f1f5f9",
              stroke: "#cbd5e1",
              strokeWidth: 1,
              rx: 4,
              ry: 4,
            });
          }
        }
        return null;
      }
      case "group": {
        const items = props.children || props.objects;
        if (Array.isArray(items)) {
          const groupObjects = [];
          for (const childSpec of items) {
            const childObj = await _createObject(childSpec);
            if (childObj) groupObjects.push(childObj);
          }
          if (groupObjects.length > 0) {
            return new fabric.Group(groupObjects, {
              left: commonProps.left,
              top: commonProps.top,
              opacity: commonProps.opacity,
            });
          }
        }
        return null;
      }
      case "polygon": {
        if (Array.isArray(props.points)) {
          return new fabric.Polygon(props.points, {
            ...commonProps,
            fill: props.fill || props.color || "#e2e8f0",
            stroke: props.stroke || null,
            strokeWidth: props.strokeWidth || 0,
          });
        }
        return null;
      }
      default:
        console.warn(`Unknown design element type: ${type}`);
        return null;
    }
  }, []);

  /**
   * Load a Fabric.js JSON design onto the canvas.
   * Accepts either:
   *  - Full Fabric.js canvas JSON ({ version, objects, background })
   *  - Simplified spec array [{ type, x, y, ... }, ...]
   *  - A string of either format
   */
  const loadDesign = useCallback(
    async (designJson) => {
      const c = canvasRef.current;
      if (!c) return;

      try {
        const data =
          typeof designJson === "string" ? JSON.parse(designJson) : designJson;

        skipHistoryRef.current = true;

        if (data.objects && data.version) {
          // Full Fabric.js canvas JSON
          await c.loadFromJSON(data);
          c.renderAll();
        } else if (data.objects && !data.version) {
          // Object with objects array but no version — treat as simplified
          c.clear();
          c.backgroundColor = data.background || data.backgroundColor || "#ffffff";
          for (const objSpec of data.objects) {
            const obj = await _createObject(objSpec);
            if (obj) c.add(obj);
          }
          c.renderAll();
        } else if (Array.isArray(data)) {
          // Array of simplified specs
          c.clear();
          c.backgroundColor = "#ffffff";
          for (const objSpec of data) {
            const obj = await _createObject(objSpec);
            if (obj) c.add(obj);
          }
          c.renderAll();
        }

        skipHistoryRef.current = false;
        fitToContent();
        _pushHistory(c);
      } catch (err) {
        skipHistoryRef.current = false;
        console.error("Failed to load design:", err);
      }
    },
    [_createObject, _pushHistory]
  );

  /**
   * Add a single object from spec (public).
   */
  const addObjectFromSpec = useCallback(
    async (spec) => {
      const c = canvasRef.current;
      if (!c) return;
      const obj = await _createObject(spec);
      if (obj) {
        c.add(obj);
        c.renderAll();
        _pushHistory(c);
      }
    },
    [_createObject, _pushHistory]
  );

  /**
   * Fit the viewport so all objects are visible.
   */
  const fitToContent = useCallback(() => {
    const c = canvasRef.current;
    if (!c || c.getObjects().length === 0) return;

    const objects = c.getObjects();
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;

    for (const obj of objects) {
      const bound = obj.getBoundingRect();
      minX = Math.min(minX, bound.left);
      minY = Math.min(minY, bound.top);
      maxX = Math.max(maxX, bound.left + bound.width);
      maxY = Math.max(maxY, bound.top + bound.height);
    }

    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    const canvasWidth = c.width;
    const canvasHeight = c.height;
    const padding = 40;

    if (contentWidth <= 0 || contentHeight <= 0) return;

    const scaleX = (canvasWidth - padding * 2) / contentWidth;
    const scaleY = (canvasHeight - padding * 2) / contentHeight;
    const newZoom = Math.min(scaleX, scaleY, 2);

    c.setViewportTransform([1, 0, 0, 1, 0, 0]);
    c.zoomToPoint(new fabric.Point(canvasWidth / 2, canvasHeight / 2), newZoom);

    // Center content
    const vpCenter = c.getCenterPoint();
    const contentCenter = { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
    const vpt = [...c.viewportTransform];
    vpt[4] += vpCenter.x - contentCenter.x * newZoom;
    vpt[5] += vpCenter.y - contentCenter.y * newZoom;
    c.setViewportTransform(vpt);

    setZoom(newZoom);
  }, []);

  const zoomIn = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const newZoom = Math.min(zoom * 1.2, 5);
    c.zoomToPoint(c.getCenterPoint(), newZoom);
    setZoom(newZoom);
  }, [zoom]);

  const zoomOut = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const newZoom = Math.max(zoom / 1.2, 0.1);
    c.zoomToPoint(c.getCenterPoint(), newZoom);
    setZoom(newZoom);
  }, [zoom]);

  const resetZoom = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.setViewportTransform([1, 0, 0, 1, 0, 0]);
    setZoom(1);
  }, []);

  const exportAsPng = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return null;
    return c.toDataURL({ format: "png", quality: 1, multiplier: 2 });
  }, []);

  const exportAsSvg = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return null;
    return c.toSVG();
  }, []);

  const getDesignJson = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return null;
    return c.toJSON();
  }, []);

  const undo = useCallback(async () => {
    if (historyIndex <= 0) return;
    const c = canvasRef.current;
    if (!c) return;
    skipHistoryRef.current = true;
    const newIndex = historyIndex - 1;
    await c.loadFromJSON(JSON.parse(history[newIndex]));
    c.renderAll();
    skipHistoryRef.current = false;
    setHistoryIndex(newIndex);
  }, [history, historyIndex]);

  const redo = useCallback(async () => {
    if (historyIndex >= history.length - 1) return;
    const c = canvasRef.current;
    if (!c) return;
    skipHistoryRef.current = true;
    const newIndex = historyIndex + 1;
    await c.loadFromJSON(JSON.parse(history[newIndex]));
    c.renderAll();
    skipHistoryRef.current = false;
    setHistoryIndex(newIndex);
  }, [history, historyIndex]);

  const clearCanvas = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    c.clear();
    c.backgroundColor = "#ffffff";
    c.renderAll();
    _pushHistory(c);
  }, [_pushHistory]);

  const deleteSelected = useCallback(() => {
    const c = canvasRef.current;
    if (!c) return;
    const active = c.getActiveObjects();
    if (active.length > 0) {
      active.forEach((obj) => c.remove(obj));
      c.discardActiveObject();
      c.renderAll();
      _pushHistory(c);
    }
  }, [_pushHistory]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (canvasRef.current) {
        canvasRef.current.dispose();
        canvasRef.current = null;
      }
    };
  }, []);

  return {
    canvas,
    canvasRef: containerRef,
    initCanvas,
    disposeCanvas,
    loadDesign,
    addObjectFromSpec,
    fitToContent,
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    exportAsPng,
    exportAsSvg,
    getDesignJson,
    undo,
    redo,
    clearCanvas,
    deleteSelected,
    selectedObject,
    saveToHistory,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
  };
}
