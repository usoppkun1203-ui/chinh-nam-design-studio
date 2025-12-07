import React, { useEffect, useRef, useState, useMemo } from 'react';
import { LOGO_PRESETS } from '../constants';
import { Button } from './Button';
import {
  Download, Type, RefreshCw, Trash2, Image as ImageIcon,
  AlignLeft, AlignCenter, AlignRight, AlignStartVertical, AlignCenterVertical, AlignEndVertical,
  FlipHorizontal, FlipVertical, RotateCcw, Copy, Layers
} from 'lucide-react';
import { AspectRatio } from '../types/index';
import {
  getTargetDimensions,
  alignObjects,
  distributeObjects,
  drawGrid,
  removeGrid,
  findAlignmentGuides,
  drawGuides,
  clearGuides,
  snapToGrid,
  generateId
} from '../utils/canvasHelpers';

// Declare fabric on window since we use CDN
declare global {
  interface Window {
    fabric: any;
  }
}

interface CanvasEditorProps {
  generatedImage: string | null;
  onCanvasReady: (canvas: any) => void;
  aspectRatio: AspectRatio;
  showGrid?: boolean;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
}

export const CanvasEditor: React.FC<CanvasEditorProps> = ({
  generatedImage,
  onCanvasReady,
  aspectRatio,
  showGrid = false,
  zoom = 1,
  onZoomChange,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<any>(null);
  const gridRef = useRef<any>(null);
  const baseZoomRef = useRef<number>(1); // Store the auto-fit zoom
  const [activeObject, setActiveObject] = useState<any>(null);
  const [selectionCount, setSelectionCount] = useState(0);

  // Memoize targetDimensions to prevent unnecessary re-renders
  const targetDimensions = useMemo(() => getTargetDimensions(aspectRatio), [aspectRatio]);

  // Initialize Canvas
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return;

    const initCanvas = () => {
      if (!window.fabric) {
        console.warn("Fabric.js not loaded yet");
        return;
      }

      const { width, height } = targetDimensions;

      const canvas = new window.fabric.Canvas(canvasRef.current, {
        width: width,
        height: height,
        backgroundColor: '#f3f4f6',
        preserveObjectStacking: true,
        selection: true,
      });

      fabricRef.current = canvas;
      onCanvasReady(canvas);

      // Selection events
      canvas.on('selection:created', (e: any) => {
        setActiveObject(e.selected[0]);
        setSelectionCount(e.selected.length);
      });
      canvas.on('selection:updated', (e: any) => {
        setActiveObject(e.selected[0]);
        setSelectionCount(e.selected.length);
      });
      canvas.on('selection:cleared', () => {
        setActiveObject(null);
        setSelectionCount(0);
      });

      // Smart guides on object moving
      canvas.on('object:moving', (e: any) => {
        const movingObject = e.target;
        const allObjects = canvas.getObjects();

        const guides = findAlignmentGuides(movingObject, allObjects);
        drawGuides(canvas, guides);

        // Snap to grid if enabled
        if (showGrid) {
          movingObject.set({
            left: snapToGrid(movingObject.left),
            top: snapToGrid(movingObject.top),
          });
        }
      });

      // Clear guides when done moving
      canvas.on('object:modified', () => {
        clearGuides(canvas);
      });

      // Assign unique IDs to objects
      canvas.on('object:added', (e: any) => {
        if (!e.target.id) {
          e.target.id = generateId();
        }
      });
    };

    const timer = setTimeout(initCanvas, 100);
    return () => clearTimeout(timer);
  }, []);

  // Handle Grid Toggle
  useEffect(() => {
    if (!fabricRef.current) return;
    const canvas = fabricRef.current;

    if (showGrid) {
      if (!gridRef.current) {
        gridRef.current = drawGrid(canvas);
        canvas.add(gridRef.current);
        canvas.sendToBack(gridRef.current);
      }
    } else {
      if (gridRef.current) {
        canvas.remove(gridRef.current);
        gridRef.current = null;
      }
      removeGrid(canvas);
    }
    canvas.renderAll();
  }, [showGrid]);

  // Handle Resize & Aspect Ratio Changes
  useEffect(() => {
    if (!fabricRef.current || !canvasRef.current) return;

    const canvas = fabricRef.current;
    const { width: targetWidth, height: targetHeight } = targetDimensions;

    const handleResize = () => {
      const wrapper = canvasRef.current?.parentElement;
      if (wrapper && canvas) {
        const containerWidth = wrapper.clientWidth;
        const containerHeight = wrapper.clientHeight;

        // Validate container dimensions
        if (containerWidth <= 0 || containerHeight <= 0) return;

        // Calculate scale to fit canvas in container (this is what 100% zoom means)
        const scaleX = containerWidth / targetWidth;
        const scaleY = containerHeight / targetHeight;
        const fitScale = Math.min(scaleX, scaleY) * 0.9; // 90% of container for padding

        // Store the fit scale for reference
        baseZoomRef.current = fitScale;

        // User zoom is a percentage relative to fit size
        // zoom = 1 means 100% (fit to container)
        // zoom = 2 means 200% (2x the fit size)
        // zoom = 0.25 means 25% (quarter the fit size)
        const safeZoom = Math.max(0.25, Math.min(zoom, 2)); // Clamp zoom between 25% and 200%
        const actualZoom = fitScale * safeZoom;

        // Calculate canvas dimensions with minimum size protection
        const canvasWidth = Math.max(targetWidth * actualZoom, 100);
        const canvasHeight = Math.max(targetHeight * actualZoom, 100);

        canvas.setZoom(actualZoom);
        canvas.setWidth(canvasWidth);
        canvas.setHeight(canvasHeight);
        canvas.renderAll();
      }
    };

    handleResize();

    // Re-center background image if it exists
    const bg = canvas.backgroundImage;
    if (bg) {
      const scaleX = targetWidth / bg.width;
      const scaleY = targetHeight / bg.height;
      const scale = Math.max(scaleX, scaleY);

      bg.set({
        left: targetWidth / 2,
        top: targetHeight / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
      });
      canvas.renderAll();
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [aspectRatio, zoom]);

  // Handle Generated Image Update
  useEffect(() => {
    if (generatedImage && fabricRef.current) {
      window.fabric.Image.fromURL(generatedImage, (img: any) => {
        const canvas = fabricRef.current;
        const { width: targetWidth, height: targetHeight } = targetDimensions;

        const scaleX = targetWidth / img.width;
        const scaleY = targetHeight / img.height;
        const scale = Math.max(scaleX, scaleY);

        img.set({
          left: targetWidth / 2,
          top: targetHeight / 2,
          originX: 'center',
          originY: 'center',
          scaleX: scale,
          scaleY: scale,
          selectable: false,
          evented: false,
        });

        canvas.setBackgroundImage(img, canvas.renderAll.bind(canvas));
        addDefaultLogos();
      }, { crossOrigin: 'anonymous' });
    }
  }, [generatedImage]);

  const addDefaultLogos = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    LOGO_PRESETS.forEach((preset, index) => {
      const offset = index * 20;

      window.fabric.Image.fromURL(preset.url, (img: any) => {
        if (!img) return;

        img.set({
          id: generateId(),
          name: preset.name,
          left: preset.defaultPosition.left + offset,
          top: preset.defaultPosition.top + offset,
          scaleX: preset.defaultPosition.scale,
          scaleY: preset.defaultPosition.scale,
          cornerSize: 10,
          transparentCorners: false,
          cornerColor: '#3b82f6',
          borderColor: '#3b82f6',
        });

        canvas.add(img);
        canvas.setActiveObject(img);
      }, { crossOrigin: 'anonymous' });
    });
  };

  const addText = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const { width, height } = targetDimensions;

    const text = new window.fabric.IText('Double click to edit', {
      id: generateId(),
      name: 'Text',
      left: width / 2 - 100,
      top: height / 2,
      fontFamily: 'Inter',
      fill: '#ffffff',
      fontSize: 40,
      shadow: 'rgba(0,0,0,0.5) 2px 2px 5px',
    });

    canvas.add(text);
    canvas.setActiveObject(text);
  };

  const deleteActive = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (active) {
      if (active.type === 'activeSelection') {
        active.forEachObject((obj: any) => canvas.remove(obj));
      } else {
        canvas.remove(active);
      }
      canvas.discardActiveObject();
      canvas.renderAll();
      setActiveObject(null);
    }
  };

  const duplicateActive = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (active) {
      active.clone((cloned: any) => {
        cloned.set({
          id: generateId(),
          left: active.left + 20,
          top: active.top + 20,
        });
        canvas.add(cloned);
        canvas.setActiveObject(cloned);
        canvas.renderAll();
      });
    }
  };

  const flipActive = (direction: 'horizontal' | 'vertical') => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (active) {
      if (direction === 'horizontal') {
        active.set('flipX', !active.flipX);
      } else {
        active.set('flipY', !active.flipY);
      }
      canvas.renderAll();
    }
  };

  const rotateActive = (angle: number) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (active) {
      active.rotate((active.angle || 0) + angle);
      canvas.renderAll();
    }
  };

  const handleAlign = (alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    const canvas = fabricRef.current;
    if (canvas) {
      alignObjects(canvas, alignment);
    }
  };

  const handleDistribute = (direction: 'horizontal' | 'vertical') => {
    const canvas = fabricRef.current;
    if (canvas) {
      distributeObjects(canvas, direction);
    }
  };

  const downloadCanvas = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const { width: targetWidth, height: targetHeight } = targetDimensions;

    // Save current state
    const currentZoom = canvas.getZoom();
    const currentWidth = canvas.getWidth();
    const currentHeight = canvas.getHeight();

    // Remove grid temporarily for export
    if (gridRef.current) {
      canvas.remove(gridRef.current);
    }

    // Reset to full resolution
    canvas.setZoom(1);
    canvas.setWidth(targetWidth);
    canvas.setHeight(targetHeight);

    const dataURL = canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 1,
    });

    const link = document.createElement('a');
    link.download = `chinh-nam-design-${Date.now()}.png`;
    link.href = dataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Restore viewport state
    canvas.setZoom(currentZoom);
    canvas.setWidth(currentWidth);
    canvas.setHeight(currentHeight);

    // Restore grid
    if (gridRef.current) {
      canvas.add(gridRef.current);
      canvas.sendToBack(gridRef.current);
    }

    canvas.renderAll();
  };

  const clearCanvas = () => {
    const canvas = fabricRef.current;
    if (canvas) {
      canvas.clear();
      canvas.setBackgroundColor('#f3f4f6', canvas.renderAll.bind(canvas));

      // Re-add grid if enabled
      if (showGrid) {
        gridRef.current = drawGrid(canvas);
        canvas.add(gridRef.current);
        canvas.sendToBack(gridRef.current);
      }
    }
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Toolbar */}
      <div className="bg-[#2d2d2d] p-2 flex items-center justify-between border-b border-gray-700 rounded-t-xl flex-wrap gap-2">
        {/* Left tools */}
        <div className="flex items-center gap-1">
          <Button variant="secondary" onClick={addText} title="Add Text (T)" className="!p-2">
            <Type size={16} />
          </Button>
          <Button variant="secondary" onClick={addDefaultLogos} title="Add Logos" className="!p-2">
            <ImageIcon size={16} />
          </Button>

          <div className="w-px h-6 bg-gray-600 mx-1" />

          {/* Alignment tools - only show when multiple objects selected */}
          {selectionCount >= 2 && (
            <>
              <Button variant="secondary" onClick={() => handleAlign('left')} title="Align Left" className="!p-2">
                <AlignLeft size={16} />
              </Button>
              <Button variant="secondary" onClick={() => handleAlign('center')} title="Align Center" className="!p-2">
                <AlignCenter size={16} />
              </Button>
              <Button variant="secondary" onClick={() => handleAlign('right')} title="Align Right" className="!p-2">
                <AlignRight size={16} />
              </Button>
              <Button variant="secondary" onClick={() => handleAlign('top')} title="Align Top" className="!p-2">
                <AlignStartVertical size={16} />
              </Button>
              <Button variant="secondary" onClick={() => handleAlign('middle')} title="Align Middle" className="!p-2">
                <AlignCenterVertical size={16} />
              </Button>
              <Button variant="secondary" onClick={() => handleAlign('bottom')} title="Align Bottom" className="!p-2">
                <AlignEndVertical size={16} />
              </Button>

              <div className="w-px h-6 bg-gray-600 mx-1" />
            </>
          )}

          {/* Transform tools */}
          {activeObject && (
            <>
              <Button variant="secondary" onClick={duplicateActive} title="Duplicate (Ctrl+D)" className="!p-2">
                <Copy size={16} />
              </Button>
              <Button variant="secondary" onClick={() => flipActive('horizontal')} title="Flip Horizontal" className="!p-2">
                <FlipHorizontal size={16} />
              </Button>
              <Button variant="secondary" onClick={() => flipActive('vertical')} title="Flip Vertical" className="!p-2">
                <FlipVertical size={16} />
              </Button>
              <Button variant="secondary" onClick={() => rotateActive(-90)} title="Rotate -90°" className="!p-2">
                <RotateCcw size={16} />
              </Button>
            </>
          )}
        </div>

        {/* Right tools */}
        <div className="flex items-center gap-1">
          <Button variant="secondary" onClick={clearCanvas} title="Clear All" className="!p-2">
            <RefreshCw size={16} />
          </Button>
          <Button
            variant="danger"
            onClick={deleteActive}
            disabled={!activeObject}
            title="Delete Selected (Del)"
            className="!p-2"
          >
            <Trash2 size={16} />
          </Button>
          <Button variant="primary" onClick={downloadCanvas} className="!px-3 !py-1.5 text-sm">
            <Download size={14} className="mr-1" />
            Download
          </Button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="flex-1 bg-gray-900 p-4 overflow-hidden flex items-center justify-center rounded-b-xl relative">
        <div className="shadow-2xl">
          <canvas ref={canvasRef} />
        </div>
        {!window.fabric && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white z-50">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              <span>Loading Fabric.js...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CanvasEditor;