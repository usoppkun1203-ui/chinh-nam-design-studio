import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface KeyboardShortcutsProps {
    isOpen: boolean;
    onClose: () => void;
}

const shortcuts = [
    {
        category: 'File',
        items: [
            { keys: ['Ctrl', 'S'], description: 'Save project' },
            { keys: ['Ctrl', 'N'], description: 'New project' },
            { keys: ['Ctrl', 'O'], description: 'Open project' },
        ],
    },
    {
        category: 'Edit',
        items: [
            { keys: ['Ctrl', 'Z'], description: 'Undo' },
            { keys: ['Ctrl', 'Y'], description: 'Redo' },
            { keys: ['Ctrl', 'Shift', 'Z'], description: 'Redo (alternative)' },
            { keys: ['Ctrl', 'C'], description: 'Copy' },
            { keys: ['Ctrl', 'V'], description: 'Paste' },
            { keys: ['Ctrl', 'D'], description: 'Duplicate' },
            { keys: ['Ctrl', 'A'], description: 'Select all' },
            { keys: ['Del'], description: 'Delete selected' },
            { keys: ['Esc'], description: 'Deselect' },
        ],
    },
    {
        category: 'View',
        items: [
            { keys: ['G'], description: 'Toggle grid' },
            { keys: ['R'], description: 'Toggle rulers' },
            { keys: ['+'], description: 'Zoom in' },
            { keys: ['-'], description: 'Zoom out' },
            { keys: ['0'], description: 'Fit to screen' },
        ],
    },
    {
        category: 'Tools',
        items: [
            { keys: ['T'], description: 'Add text' },
            { keys: ['V'], description: 'Select tool' },
        ],
    },
    {
        category: 'Other',
        items: [
            { keys: ['?'], description: 'Show/hide shortcuts' },
        ],
    },
];

export const KeyboardShortcuts: React.FC<KeyboardShortcutsProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="bg-[#232323] rounded-2xl shadow-2xl w-[90%] max-w-2xl max-h-[80vh] flex flex-col overflow-hidden border border-gray-700">
                {/* Header */}
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Keyboard className="text-blue-400" size={24} />
                        <h2 className="text-lg font-semibold text-white">Keyboard Shortcuts</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {shortcuts.map((group) => (
                            <div key={group.category}>
                                <h3 className="text-sm font-medium text-gray-400 uppercase mb-3">
                                    {group.category}
                                </h3>
                                <div className="space-y-2">
                                    {group.items.map((shortcut, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between py-1.5"
                                        >
                                            <span className="text-sm text-gray-300">
                                                {shortcut.description}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                {shortcut.keys.map((key, keyIndex) => (
                                                    <React.Fragment key={keyIndex}>
                                                        <kbd className="px-2 py-1 bg-gray-700 rounded text-xs text-gray-300 font-mono">
                                                            {key}
                                                        </kbd>
                                                        {keyIndex < shortcut.keys.length - 1 && (
                                                            <span className="text-gray-500 text-xs">+</span>
                                                        )}
                                                    </React.Fragment>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-700 text-center">
                    <span className="text-xs text-gray-500">
                        Press <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-gray-300 font-mono">?</kbd> to toggle this panel
                    </span>
                </div>
            </div>
        </div>
    );
};

export default KeyboardShortcuts;
