import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, Unlock, Trash2, ChevronUp, ChevronDown, GripVertical, Type, Image as ImageIcon, Square } from 'lucide-react';
import { CanvasLayer } from '../types/index';
import { Button } from './Button';

interface LayersPanelProps {
    canvas: any;
    onLayerSelect?: (objectId: string) => void;
}

export const LayersPanel: React.FC<LayersPanelProps> = ({ canvas, onLayerSelect }) => {
    const [layers, setLayers] = useState<CanvasLayer[]>([]);
    const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    // Extract layers from canvas
    const updateLayers = () => {
        if (!canvas) return;

        const objects = canvas.getObjects().filter((obj: any) =>
            obj.id !== 'grid-group' && obj.id !== 'grid-line' && obj.id !== 'guide-line'
        );

        const newLayers: CanvasLayer[] = objects.map((obj: any, index: number) => ({
            id: obj.id || `layer-${index}`,
            name: obj.name || getObjectTypeName(obj),
            type: obj.type,
            visible: obj.visible !== false,
            locked: obj.selectable === false && obj.evented === false,
        })).reverse(); // Reverse to show top layers first

        setLayers(newLayers);
    };

    const getObjectTypeName = (obj: any): string => {
        switch (obj.type) {
            case 'i-text':
            case 'text':
            case 'textbox':
                return `Text: "${obj.text?.substring(0, 15) || 'Text'}..."`;
            case 'image':
                return 'Image';
            case 'rect':
                return 'Rectangle';
            case 'circle':
                return 'Circle';
            case 'path':
                return 'Path';
            case 'group':
                return 'Group';
            default:
                return obj.type || 'Object';
        }
    };

    const getLayerIcon = (type: string) => {
        switch (type) {
            case 'i-text':
            case 'text':
            case 'textbox':
                return <Type size={14} />;
            case 'image':
                return <ImageIcon size={14} />;
            default:
                return <Square size={14} />;
        }
    };

    useEffect(() => {
        if (!canvas) return;

        updateLayers();

        // Listen for canvas changes
        canvas.on('object:added', updateLayers);
        canvas.on('object:removed', updateLayers);
        canvas.on('object:modified', updateLayers);
        canvas.on('selection:created', handleSelection);
        canvas.on('selection:updated', handleSelection);
        canvas.on('selection:cleared', () => setSelectedLayerId(null));

        return () => {
            canvas.off('object:added', updateLayers);
            canvas.off('object:removed', updateLayers);
            canvas.off('object:modified', updateLayers);
            canvas.off('selection:created', handleSelection);
            canvas.off('selection:updated', handleSelection);
            canvas.off('selection:cleared');
        };
    }, [canvas]);

    const handleSelection = (e: any) => {
        if (e.selected && e.selected[0]) {
            setSelectedLayerId(e.selected[0].id);
        }
    };

    const selectLayer = (layerId: string) => {
        if (!canvas) return;

        const objects = canvas.getObjects();
        const obj = objects.find((o: any) => o.id === layerId);

        if (obj && obj.selectable !== false) {
            canvas.setActiveObject(obj);
            canvas.renderAll();
            setSelectedLayerId(layerId);
            onLayerSelect?.(layerId);
        }
    };

    const toggleVisibility = (layerId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!canvas) return;

        const objects = canvas.getObjects();
        const obj = objects.find((o: any) => o.id === layerId);

        if (obj) {
            obj.visible = !obj.visible;
            canvas.renderAll();
            updateLayers();
        }
    };

    const toggleLock = (layerId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!canvas) return;

        const objects = canvas.getObjects();
        const obj = objects.find((o: any) => o.id === layerId);

        if (obj) {
            const isLocked = obj.selectable === false;
            obj.selectable = isLocked;
            obj.evented = isLocked;
            canvas.renderAll();
            updateLayers();
        }
    };

    const deleteLayer = (layerId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!canvas) return;

        const objects = canvas.getObjects();
        const obj = objects.find((o: any) => o.id === layerId);

        if (obj) {
            canvas.remove(obj);
            canvas.renderAll();
        }
    };

    const moveLayer = (layerId: string, direction: 'up' | 'down', e: React.MouseEvent) => {
        e.stopPropagation();
        if (!canvas) return;

        const objects = canvas.getObjects();
        const obj = objects.find((o: any) => o.id === layerId);

        if (obj) {
            if (direction === 'up') {
                canvas.bringForward(obj);
            } else {
                canvas.sendBackwards(obj);
            }
            canvas.renderAll();
            updateLayers();
        }
    };

    // Drag and drop handling
    const handleDragStart = (index: number) => {
        setDraggedIndex(index);
    };

    const handleDragOver = (e: React.DragEvent, index: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === index) return;

        // Reorder layers visually
        const newLayers = [...layers];
        const draggedLayer = newLayers[draggedIndex];
        newLayers.splice(draggedIndex, 1);
        newLayers.splice(index, 0, draggedLayer);
        setLayers(newLayers);
        setDraggedIndex(index);
    };

    const handleDragEnd = () => {
        if (!canvas || draggedIndex === null) {
            setDraggedIndex(null);
            return;
        }

        // Apply new z-order to canvas
        const objects = canvas.getObjects().filter((obj: any) =>
            obj.id !== 'grid-group' && obj.id !== 'grid-line' && obj.id !== 'guide-line'
        );

        // Reverse layers to match canvas order (bottom to top)
        const orderedIds = [...layers].reverse().map(l => l.id);

        orderedIds.forEach((id, newIndex) => {
            const obj = objects.find((o: any) => o.id === id);
            if (obj) {
                canvas.moveTo(obj, newIndex);
            }
        });

        canvas.renderAll();
        setDraggedIndex(null);
    };

    if (!canvas) {
        return (
            <div className="p-4 text-center text-gray-500 text-sm">
                Canvas not ready
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            <div className="p-3 border-b border-gray-700 flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-300">Layers</h3>
                <span className="text-xs text-gray-500">{layers.length} objects</span>
            </div>

            <div className="flex-1 overflow-y-auto">
                {layers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                        No objects on canvas
                    </div>
                ) : (
                    <div className="p-2 space-y-1">
                        {layers.map((layer, index) => (
                            <div
                                key={layer.id}
                                draggable
                                onDragStart={() => handleDragStart(index)}
                                onDragOver={(e) => handleDragOver(e, index)}
                                onDragEnd={handleDragEnd}
                                onClick={() => selectLayer(layer.id)}
                                className={`
                  flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all
                  ${selectedLayerId === layer.id
                                        ? 'bg-blue-600/30 border border-blue-500'
                                        : 'bg-gray-800 hover:bg-gray-700 border border-transparent'}
                  ${!layer.visible ? 'opacity-50' : ''}
                  ${draggedIndex === index ? 'shadow-lg scale-105' : ''}
                `}
                            >
                                {/* Drag handle */}
                                <GripVertical size={14} className="text-gray-500 cursor-grab" />

                                {/* Icon */}
                                <div className="text-gray-400">
                                    {getLayerIcon(layer.type)}
                                </div>

                                {/* Name */}
                                <span className="flex-1 text-xs text-gray-300 truncate">
                                    {layer.name}
                                </span>

                                {/* Actions */}
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={(e) => moveLayer(layer.id, 'up', e)}
                                        className="p-1 hover:bg-gray-600 rounded text-gray-400 hover:text-white"
                                        title="Move up"
                                    >
                                        <ChevronUp size={12} />
                                    </button>
                                    <button
                                        onClick={(e) => moveLayer(layer.id, 'down', e)}
                                        className="p-1 hover:bg-gray-600 rounded text-gray-400 hover:text-white"
                                        title="Move down"
                                    >
                                        <ChevronDown size={12} />
                                    </button>
                                    <button
                                        onClick={(e) => toggleVisibility(layer.id, e)}
                                        className="p-1 hover:bg-gray-600 rounded text-gray-400 hover:text-white"
                                        title={layer.visible ? 'Hide' : 'Show'}
                                    >
                                        {layer.visible ? <Eye size={12} /> : <EyeOff size={12} />}
                                    </button>
                                    <button
                                        onClick={(e) => toggleLock(layer.id, e)}
                                        className="p-1 hover:bg-gray-600 rounded text-gray-400 hover:text-white"
                                        title={layer.locked ? 'Unlock' : 'Lock'}
                                    >
                                        {layer.locked ? <Lock size={12} /> : <Unlock size={12} />}
                                    </button>
                                    <button
                                        onClick={(e) => deleteLayer(layer.id, e)}
                                        className="p-1 hover:bg-red-600 rounded text-gray-400 hover:text-white"
                                        title="Delete"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default LayersPanel;
