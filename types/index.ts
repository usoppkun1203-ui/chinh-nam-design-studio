// Extended types for Chinh Nam Design Studio

export enum ImageSize {
    SIZE_1K = '1K',
    SIZE_2K = '2K',
    SIZE_4K = '4K',
}

export enum AspectRatio {
    SQUARE = '1:1',
    PORTRAIT = '3:4',
    LANDSCAPE = '4:3',
    WIDE = '16:9',
    TALL = '9:16',
}

export interface GenerationConfig {
    prompt: string;
    imageSize: ImageSize;
    aspectRatio: AspectRatio;
    referenceImage?: string;
}

export interface LogoPreset {
    id: string;
    name: string;
    url: string;
    defaultPosition: {
        left: number;
        top: number;
        scale: number;
    };
}

// Project types
export interface Project {
    id: string;
    name: string;
    thumbnail: string;
    canvasJSON: object;
    metadata: ProjectMetadata;
    versions: ProjectVersion[];
}

export interface ProjectMetadata {
    createdAt: number;
    updatedAt: number;
    tags: string[];
    category: string;
    aspectRatio: AspectRatio;
}

export interface ProjectVersion {
    versionId: string;
    timestamp: number;
    canvasJSON: object;
}

// Template types
export type TemplateCategory = 'admission' | 'event' | 'announcement' | 'promotion' | 'general';

export interface Template {
    id: string;
    name: string;
    category: TemplateCategory;
    thumbnail: string;
    canvasJSON: object;
    aspectRatio: AspectRatio;
}

// Canvas layer type
export interface CanvasLayer {
    id: string;
    name: string;
    type: string;
    visible: boolean;
    locked: boolean;
    thumbnail?: string;
}

// Export options
export interface ExportOptions {
    format: 'png' | 'jpg' | 'pdf' | 'svg';
    quality: number;
    width?: number;
    height?: number;
    watermark?: WatermarkConfig;
    includeBleed?: boolean;
    transparentBg?: boolean;
}

export interface WatermarkConfig {
    text?: string;
    logoUrl?: string;
    position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
    opacity: number;
}

// UI State
export interface UIState {
    activePanel: 'generate' | 'templates' | 'assets' | 'text' | 'ai' | 'export' | null;
    showGrid: boolean;
    showRulers: boolean;
    showProjectGallery: boolean;
    showExportPanel: boolean;
    showShareModal: boolean;
    showShortcuts: boolean;
    zoom: number;
}

// App State for Context
export interface AppState {
    currentProject: Project | null;
    isDirty: boolean;
    history: object[];
    historyIndex: number;
    ui: UIState;
    selectedObjectId: string | null;
    layers: CanvasLayer[];
}

export type AppAction =
    | { type: 'SET_PROJECT'; payload: Project }
    | { type: 'NEW_PROJECT'; payload: { name: string; aspectRatio: AspectRatio } }
    | { type: 'SET_DIRTY'; payload: boolean }
    | { type: 'PUSH_HISTORY'; payload: object }
    | { type: 'UNDO' }
    | { type: 'REDO' }
    | { type: 'SET_UI'; payload: Partial<UIState> }
    | { type: 'SET_SELECTED_OBJECT'; payload: string | null }
    | { type: 'UPDATE_LAYERS'; payload: CanvasLayer[] }
    | { type: 'UPDATE_PROJECT_METADATA'; payload: Partial<ProjectMetadata> }
    | { type: 'SET_CANVAS_JSON'; payload: object };
