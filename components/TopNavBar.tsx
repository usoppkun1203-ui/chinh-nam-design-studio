import React, { useState } from 'react';
import {
    Save, FolderOpen, FilePlus, Undo2, Redo2, Download, Share2,
    Grid3X3, Ruler, ZoomIn, ZoomOut, Maximize, ChevronDown, Keyboard
} from 'lucide-react';
import { Button } from './Button';

interface TopNavBarProps {
    projectName: string;
    onProjectNameChange: (name: string) => void;
    onSave: () => void;
    onOpen: () => void;
    onNew: () => void;
    onExport: () => void;
    onShare: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    showGrid: boolean;
    showRulers: boolean;
    onToggleGrid: () => void;
    onToggleRulers: () => void;
    zoom: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onZoomFit: () => void;
    isSaving?: boolean;
    isDirty?: boolean;
    onShowShortcuts: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
    projectName,
    onProjectNameChange,
    onSave,
    onOpen,
    onNew,
    onExport,
    onShare,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
    showGrid,
    showRulers,
    onToggleGrid,
    onToggleRulers,
    zoom,
    onZoomIn,
    onZoomOut,
    onZoomFit,
    isSaving = false,
    isDirty = false,
    onShowShortcuts,
}) => {
    const [isEditingName, setIsEditingName] = useState(false);

    return (
        <div className="h-14 bg-[#1e1e1e] border-b border-gray-800 flex items-center justify-between px-4 z-20">
            {/* Left Section: Logo & Project Name */}
            <div className="flex items-center gap-4">
                {/* Logo */}
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <span className="font-bold text-white text-lg">C</span>
                    </div>
                    <span className="text-white font-semibold hidden sm:block">Chinh Nam Studio</span>
                </div>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-700 hidden sm:block" />

                {/* Project Name */}
                <div className="flex items-center gap-2">
                    {isEditingName ? (
                        <input
                            type="text"
                            value={projectName}
                            onChange={(e) => onProjectNameChange(e.target.value)}
                            onBlur={() => setIsEditingName(false)}
                            onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                            autoFocus
                            className="bg-gray-800 border border-blue-500 rounded px-2 py-1 text-sm text-white outline-none min-w-[150px]"
                        />
                    ) : (
                        <button
                            onClick={() => setIsEditingName(true)}
                            className="text-gray-300 hover:text-white text-sm flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-700 transition-colors"
                        >
                            <span className="truncate max-w-[150px]">{projectName || 'Untitled Project'}</span>
                            {isDirty && <span className="text-blue-400">•</span>}
                            <ChevronDown size={14} className="text-gray-500" />
                        </button>
                    )}
                </div>
            </div>

            {/* Center Section: Main Actions */}
            <div className="flex items-center gap-1">
                {/* File Actions */}
                <div className="flex items-center gap-1 px-2">
                    <button
                        onClick={onNew}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="New Project (Ctrl+N)"
                    >
                        <FilePlus size={18} />
                    </button>
                    <button
                        onClick={onOpen}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Open Project (Ctrl+O)"
                    >
                        <FolderOpen size={18} />
                    </button>
                    <button
                        onClick={onSave}
                        disabled={isSaving}
                        className={`p-2 hover:bg-gray-700 rounded-lg transition-colors ${isDirty ? 'text-blue-400' : 'text-gray-400'
                            } hover:text-white`}
                        title="Save Project (Ctrl+S)"
                    >
                        {isSaving ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white" />
                        ) : (
                            <Save size={18} />
                        )}
                    </button>
                </div>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-700" />

                {/* Undo/Redo */}
                <div className="flex items-center gap-1 px-2">
                    <button
                        onClick={onUndo}
                        disabled={!canUndo}
                        className={`p-2 rounded-lg transition-colors ${canUndo
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-white'
                            : 'text-gray-600 cursor-not-allowed'
                            }`}
                        title="Undo (Ctrl+Z)"
                    >
                        <Undo2 size={18} />
                    </button>
                    <button
                        onClick={onRedo}
                        disabled={!canRedo}
                        className={`p-2 rounded-lg transition-colors ${canRedo
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-white'
                            : 'text-gray-600 cursor-not-allowed'
                            }`}
                        title="Redo (Ctrl+Y)"
                    >
                        <Redo2 size={18} />
                    </button>
                </div>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-700" />

                {/* View Controls */}
                <div className="flex items-center gap-2 px-3 bg-gray-800/50 rounded-lg py-1">
                    <button
                        onClick={onToggleGrid}
                        className={`p-2 rounded-lg transition-colors ${showGrid
                            ? 'bg-blue-600/20 text-blue-400'
                            : 'hover:bg-gray-700 text-gray-400 hover:text-white'
                            }`}
                        title="Toggle Grid (G)"
                    >
                        <Grid3X3 size={18} />
                    </button>
                    <button
                        onClick={onToggleRulers}
                        className={`p-2 rounded-lg transition-colors ${showRulers
                            ? 'bg-blue-600/20 text-blue-400'
                            : 'hover:bg-gray-700 text-gray-400 hover:text-white'
                            }`}
                        title="Toggle Rulers (R)"
                    >
                        <Ruler size={18} />
                    </button>
                </div>

                {/* Divider */}
                <div className="h-6 w-px bg-gray-600 mx-1" />

                {/* Zoom Controls */}
                <div className="flex items-center gap-1 px-3 bg-gray-800/50 rounded-lg py-1">
                    <button
                        onClick={onZoomOut}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Zoom Out (-)"
                    >
                        <ZoomOut size={18} />
                    </button>
                    <span className="text-xs text-gray-400 w-14 text-center font-mono bg-gray-900 rounded px-2 py-1">
                        {Math.round(zoom * 100)}%
                    </span>
                    <button
                        onClick={onZoomIn}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Zoom In (+)"
                    >
                        <ZoomIn size={18} />
                    </button>
                    <div className="w-px h-4 bg-gray-600 mx-1" />
                    <button
                        onClick={onZoomFit}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                        title="Fit to Screen (0)"
                    >
                        <Maximize size={18} />
                    </button>
                </div>
            </div>

            {/* Right Section: Export & Share */}
            <div className="flex items-center gap-2">
                <button
                    onClick={onShowShortcuts}
                    className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                    title="Keyboard Shortcuts (?)"
                >
                    <Keyboard size={18} />
                </button>
                <button
                    onClick={onShare}
                    className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                    title="Share"
                >
                    <Share2 size={18} />
                </button>
                <Button onClick={onExport} className="!py-1.5 !px-3 !text-sm">
                    <Download size={16} className="mr-1" />
                    Export
                </Button>
            </div>
        </div>
    );
};

export default TopNavBar;
