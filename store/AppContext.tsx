import React, { createContext, useContext, useReducer, useCallback, useRef, useEffect } from 'react';
import { AppState, AppAction, Project, UIState, CanvasLayer, AspectRatio } from '../types/index';

// Initial UI State
const initialUIState: UIState = {
    activePanel: 'generate',
    showGrid: false,
    showRulers: false,
    showProjectGallery: false,
    showExportPanel: false,
    showShareModal: false,
    showShortcuts: false,
    zoom: 1,
};

// Initial App State
const initialState: AppState = {
    currentProject: null,
    isDirty: false,
    history: [],
    historyIndex: -1,
    ui: initialUIState,
    selectedObjectId: null,
    layers: [],
};

// Max history entries
const MAX_HISTORY = 50;

// Reducer
function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'SET_PROJECT':
            return {
                ...state,
                currentProject: action.payload,
                isDirty: false,
                history: [action.payload.canvasJSON],
                historyIndex: 0,
            };

        case 'NEW_PROJECT':
            const newProject: Project = {
                id: `project-${Date.now()}`,
                name: action.payload.name,
                thumbnail: '',
                canvasJSON: {},
                metadata: {
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                    tags: [],
                    category: 'general',
                    aspectRatio: action.payload.aspectRatio,
                },
                versions: [],
            };
            return {
                ...state,
                currentProject: newProject,
                isDirty: false,
                history: [{}],
                historyIndex: 0,
                layers: [],
            };

        case 'SET_DIRTY':
            return { ...state, isDirty: action.payload };

        case 'PUSH_HISTORY':
            const newHistory = state.history.slice(0, state.historyIndex + 1);
            newHistory.push(action.payload);
            // Limit history size
            if (newHistory.length > MAX_HISTORY) {
                newHistory.shift();
            }
            return {
                ...state,
                history: newHistory,
                historyIndex: newHistory.length - 1,
                isDirty: true,
            };

        case 'UNDO':
            if (state.historyIndex > 0) {
                return {
                    ...state,
                    historyIndex: state.historyIndex - 1,
                };
            }
            return state;

        case 'REDO':
            if (state.historyIndex < state.history.length - 1) {
                return {
                    ...state,
                    historyIndex: state.historyIndex + 1,
                };
            }
            return state;

        case 'SET_UI':
            return {
                ...state,
                ui: { ...state.ui, ...action.payload },
            };

        case 'SET_SELECTED_OBJECT':
            return { ...state, selectedObjectId: action.payload };

        case 'UPDATE_LAYERS':
            return { ...state, layers: action.payload };

        case 'UPDATE_PROJECT_METADATA':
            if (!state.currentProject) return state;
            return {
                ...state,
                currentProject: {
                    ...state.currentProject,
                    metadata: { ...state.currentProject.metadata, ...action.payload },
                },
                isDirty: true,
            };

        case 'SET_CANVAS_JSON':
            if (!state.currentProject) return state;
            return {
                ...state,
                currentProject: {
                    ...state.currentProject,
                    canvasJSON: action.payload,
                    metadata: {
                        ...state.currentProject.metadata,
                        updatedAt: Date.now(),
                    },
                },
            };

        default:
            return state;
    }
}

// Context type
interface AppContextType {
    state: AppState;
    dispatch: React.Dispatch<AppAction>;
    // Convenience methods
    undo: () => void;
    redo: () => void;
    canUndo: boolean;
    canRedo: boolean;
    pushHistory: (canvasJSON: object) => void;
    setDirty: (dirty: boolean) => void;
    toggleGrid: () => void;
    toggleRulers: () => void;
    setZoom: (zoom: number) => void;
    openProjectGallery: () => void;
    closeProjectGallery: () => void;
    createNewProject: (name: string, aspectRatio: AspectRatio) => void;
    loadProject: (project: Project) => void;
    updateLayers: (layers: CanvasLayer[]) => void;
    setActivePanel: (panel: UIState['activePanel']) => void;
    // Canvas ref for external access
    canvasRef: React.MutableRefObject<any>;
}

const AppContext = createContext<AppContextType | null>(null);

// Provider component
export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialState);
    const canvasRef = useRef<any>(null);
    const previousHistoryIndexRef = useRef<number>(-1);

    // Restore canvas when history index changes (undo/redo)
    useEffect(() => {
        if (
            canvasRef.current &&
            state.history.length > 0 &&
            state.historyIndex >= 0 &&
            previousHistoryIndexRef.current !== state.historyIndex
        ) {
            const canvasJSON = state.history[state.historyIndex];
            if (canvasJSON && Object.keys(canvasJSON).length > 0) {
                canvasRef.current.loadFromJSON(canvasJSON, () => {
                    canvasRef.current.renderAll();
                });
            }
            previousHistoryIndexRef.current = state.historyIndex;
        }
    }, [state.historyIndex, state.history]);

    // Convenience methods
    const undo = useCallback(() => {
        dispatch({ type: 'UNDO' });
    }, []);

    const redo = useCallback(() => {
        dispatch({ type: 'REDO' });
    }, []);

    const pushHistory = useCallback((canvasJSON: object) => {
        dispatch({ type: 'PUSH_HISTORY', payload: canvasJSON });
    }, []);

    const setDirty = useCallback((dirty: boolean) => {
        dispatch({ type: 'SET_DIRTY', payload: dirty });
    }, []);

    const toggleGrid = useCallback(() => {
        dispatch({ type: 'SET_UI', payload: { showGrid: !state.ui.showGrid } });
    }, [state.ui.showGrid]);

    const toggleRulers = useCallback(() => {
        dispatch({ type: 'SET_UI', payload: { showRulers: !state.ui.showRulers } });
    }, [state.ui.showRulers]);

    const setZoom = useCallback((zoom: number) => {
        dispatch({ type: 'SET_UI', payload: { zoom } });
    }, []);

    const openProjectGallery = useCallback(() => {
        dispatch({ type: 'SET_UI', payload: { showProjectGallery: true } });
    }, []);

    const closeProjectGallery = useCallback(() => {
        dispatch({ type: 'SET_UI', payload: { showProjectGallery: false } });
    }, []);

    const createNewProject = useCallback((name: string, aspectRatio: AspectRatio) => {
        dispatch({ type: 'NEW_PROJECT', payload: { name, aspectRatio } });
    }, []);

    const loadProject = useCallback((project: Project) => {
        dispatch({ type: 'SET_PROJECT', payload: project });
    }, []);

    const updateLayers = useCallback((layers: CanvasLayer[]) => {
        dispatch({ type: 'UPDATE_LAYERS', payload: layers });
    }, []);

    const setActivePanel = useCallback((panel: UIState['activePanel']) => {
        dispatch({ type: 'SET_UI', payload: { activePanel: panel } });
    }, []);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Ignore if user is typing in input/textarea
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
                return;
            }

            // Ctrl/Cmd + Z = Undo
            if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
                e.preventDefault();
                undo();
            }
            // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z = Redo
            if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
                e.preventDefault();
                redo();
            }
            // G = Toggle grid
            if (e.key === 'g' && !e.ctrlKey && !e.metaKey) {
                toggleGrid();
            }
            // R = Toggle rulers  
            if (e.key === 'r' && !e.ctrlKey && !e.metaKey) {
                toggleRulers();
            }
            // ? = Show shortcuts
            if (e.key === '?') {
                dispatch({ type: 'SET_UI', payload: { showShortcuts: !state.ui.showShortcuts } });
            }
            // Delete = Delete selected object
            if (e.key === 'Delete' && canvasRef.current) {
                const canvas = canvasRef.current;
                const activeObject = canvas.getActiveObject();
                if (activeObject) {
                    canvas.remove(activeObject);
                    canvas.renderAll();
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [undo, redo, toggleGrid, toggleRulers, state.ui.showShortcuts]);

    const value: AppContextType = {
        state,
        dispatch,
        undo,
        redo,
        canUndo: state.historyIndex > 0,
        canRedo: state.historyIndex < state.history.length - 1,
        pushHistory,
        setDirty,
        toggleGrid,
        toggleRulers,
        setZoom,
        openProjectGallery,
        closeProjectGallery,
        createNewProject,
        loadProject,
        updateLayers,
        setActivePanel,
        canvasRef,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Hook to use context
export const useAppContext = (): AppContextType => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within AppProvider');
    }
    return context;
};

export default AppContext;
