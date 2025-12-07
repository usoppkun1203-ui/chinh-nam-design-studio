import React, { useState } from 'react';
import { Layers, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { LayersPanel } from './LayersPanel';

interface RightPanelProps {
    canvas: any;
    isCollapsed: boolean;
    onToggleCollapse: () => void;
    selectedObject: any;
}

type TabType = 'layers' | 'properties';

export const RightPanel: React.FC<RightPanelProps> = ({
    canvas,
    isCollapsed,
    onToggleCollapse,
    selectedObject,
}) => {
    const [activeTab, setActiveTab] = useState<TabType>('layers');

    const tabs = [
        { id: 'layers' as TabType, label: 'Layers', icon: Layers },
        { id: 'properties' as TabType, label: 'Properties', icon: Settings },
    ];

    // Object properties
    const renderProperties = () => {
        if (!selectedObject) {
            return (
                <div className="p-4 text-center text-gray-500 text-sm">
                    Select an object to edit properties
                </div>
            );
        }

        const updateProperty = (prop: string, value: any) => {
            if (!selectedObject || !canvas) return;
            selectedObject.set(prop, value);
            canvas.renderAll();
        };

        return (
            <div className="p-3 space-y-4">
                {/* Position */}
                <div>
                    <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase">Position</h4>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-500">X</label>
                            <input
                                type="number"
                                value={Math.round(selectedObject.left || 0)}
                                onChange={(e) => updateProperty('left', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">Y</label>
                            <input
                                type="number"
                                value={Math.round(selectedObject.top || 0)}
                                onChange={(e) => updateProperty('top', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
                            />
                        </div>
                    </div>
                </div>

                {/* Size */}
                <div>
                    <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase">Size</h4>
                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <label className="text-xs text-gray-500">Width</label>
                            <input
                                type="number"
                                value={Math.round(selectedObject.getScaledWidth?.() || selectedObject.width || 0)}
                                onChange={(e) => {
                                    const newWidth = parseFloat(e.target.value);
                                    const currentWidth = selectedObject.getScaledWidth?.() || selectedObject.width;
                                    if (currentWidth > 0) {
                                        updateProperty('scaleX', newWidth / (selectedObject.width || 1));
                                    }
                                }}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">Height</label>
                            <input
                                type="number"
                                value={Math.round(selectedObject.getScaledHeight?.() || selectedObject.height || 0)}
                                onChange={(e) => {
                                    const newHeight = parseFloat(e.target.value);
                                    const currentHeight = selectedObject.getScaledHeight?.() || selectedObject.height;
                                    if (currentHeight > 0) {
                                        updateProperty('scaleY', newHeight / (selectedObject.height || 1));
                                    }
                                }}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
                            />
                        </div>
                    </div>
                </div>

                {/* Rotation */}
                <div>
                    <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase">Rotation</h4>
                    <div className="flex items-center gap-2">
                        <input
                            type="range"
                            min="-180"
                            max="180"
                            value={selectedObject.angle || 0}
                            onChange={(e) => updateProperty('angle', parseFloat(e.target.value))}
                            className="flex-1"
                        />
                        <input
                            type="number"
                            value={Math.round(selectedObject.angle || 0)}
                            onChange={(e) => updateProperty('angle', parseFloat(e.target.value))}
                            className="w-16 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white text-center"
                        />
                        <span className="text-xs text-gray-500">°</span>
                    </div>
                </div>

                {/* Opacity */}
                <div>
                    <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase">Opacity</h4>
                    <div className="flex items-center gap-2">
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={selectedObject.opacity ?? 1}
                            onChange={(e) => updateProperty('opacity', parseFloat(e.target.value))}
                            className="flex-1"
                        />
                        <span className="text-xs text-gray-400 w-10 text-right">
                            {Math.round((selectedObject.opacity ?? 1) * 100)}%
                        </span>
                    </div>
                </div>

                {/* Text-specific properties */}
                {(selectedObject.type === 'i-text' || selectedObject.type === 'text' || selectedObject.type === 'textbox') && (
                    <>
                        <div>
                            <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase">Text</h4>
                            <textarea
                                value={selectedObject.text || ''}
                                onChange={(e) => updateProperty('text', e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white resize-none"
                                rows={3}
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">Font Size</label>
                            <input
                                type="number"
                                value={selectedObject.fontSize || 24}
                                onChange={(e) => updateProperty('fontSize', parseInt(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-500">Fill Color</label>
                            <input
                                type="color"
                                value={selectedObject.fill || '#ffffff'}
                                onChange={(e) => updateProperty('fill', e.target.value)}
                                className="w-full h-8 bg-gray-800 border border-gray-700 rounded cursor-pointer"
                            />
                        </div>
                    </>
                )}

                {/* Image-specific: Filters */}
                {selectedObject.type === 'image' && (
                    <div>
                        <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase">Filters</h4>
                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <label className="text-xs text-gray-500 w-20">Brightness</label>
                                <input
                                    type="range"
                                    min="-1"
                                    max="1"
                                    step="0.1"
                                    defaultValue="0"
                                    onChange={(e) => {
                                        // Apply brightness filter
                                        const value = parseFloat(e.target.value);
                                        if (window.fabric) {
                                            selectedObject.filters = selectedObject.filters || [];
                                            const brightnessFilter = new window.fabric.Image.filters.Brightness({ brightness: value });
                                            selectedObject.filters[0] = brightnessFilter;
                                            selectedObject.applyFilters();
                                            canvas.renderAll();
                                        }
                                    }}
                                    className="flex-1"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className={`bg-[#232323] border-l border-gray-800 flex flex-col h-full transition-all duration-300 ${isCollapsed ? 'w-12' : 'w-64'}`}>
            {/* Collapse Button */}
            <button
                onClick={onToggleCollapse}
                className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-6 h-12 bg-gray-700 rounded-l flex items-center justify-center hover:bg-gray-600 text-gray-400"
            >
                {isCollapsed ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
            </button>

            {isCollapsed ? (
                // Collapsed view - just icons
                <div className="flex flex-col items-center py-4 gap-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => {
                                setActiveTab(tab.id);
                                onToggleCollapse();
                            }}
                            className={`p-2 rounded-lg transition-colors ${activeTab === tab.id
                                    ? 'bg-blue-600/20 text-blue-400'
                                    : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                                }`}
                            title={tab.label}
                        >
                            <tab.icon size={18} />
                        </button>
                    ))}
                </div>
            ) : (
                // Expanded view
                <>
                    {/* Tabs */}
                    <div className="flex border-b border-gray-700">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-medium transition-colors ${activeTab === tab.id
                                        ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-600/10'
                                        : 'text-gray-400 hover:text-white hover:bg-gray-700'
                                    }`}
                            >
                                <tab.icon size={14} />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="flex-1 overflow-y-auto">
                        {activeTab === 'layers' && <LayersPanel canvas={canvas} />}
                        {activeTab === 'properties' && renderProperties()}
                    </div>
                </>
            )}
        </div>
    );
};

export default RightPanel;
