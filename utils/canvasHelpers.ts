import { AspectRatio } from '../types/index';

// Canvas dimension calculations
export const getTargetDimensions = (ratio: AspectRatio) => {
    switch (ratio) {
        case AspectRatio.PORTRAIT: return { width: 768, height: 1024 };
        case AspectRatio.LANDSCAPE: return { width: 1024, height: 768 };
        case AspectRatio.WIDE: return { width: 1024, height: 576 };
        case AspectRatio.TALL: return { width: 576, height: 1024 };
        case AspectRatio.SQUARE:
        default: return { width: 1024, height: 1024 };
    }
};

// Alignment helpers
export type AlignmentType = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export type DistributeType = 'horizontal' | 'vertical';

export const alignObjects = (canvas: any, alignment: AlignmentType) => {
    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length < 2) return;

    const bounds = getSelectionBounds(activeObjects);

    activeObjects.forEach((obj: any) => {
        switch (alignment) {
            case 'left':
                obj.set('left', bounds.left);
                break;
            case 'center':
                obj.set('left', bounds.left + (bounds.width - obj.getScaledWidth()) / 2);
                break;
            case 'right':
                obj.set('left', bounds.left + bounds.width - obj.getScaledWidth());
                break;
            case 'top':
                obj.set('top', bounds.top);
                break;
            case 'middle':
                obj.set('top', bounds.top + (bounds.height - obj.getScaledHeight()) / 2);
                break;
            case 'bottom':
                obj.set('top', bounds.top + bounds.height - obj.getScaledHeight());
                break;
        }
        obj.setCoords();
    });

    canvas.renderAll();
};

export const distributeObjects = (canvas: any, direction: DistributeType) => {
    const activeObjects = canvas.getActiveObjects();
    if (activeObjects.length < 3) return;

    // Sort objects by position
    const sorted = [...activeObjects].sort((a: any, b: any) => {
        if (direction === 'horizontal') {
            return a.left - b.left;
        }
        return a.top - b.top;
    });

    const bounds = getSelectionBounds(sorted);

    if (direction === 'horizontal') {
        const totalWidth = sorted.reduce((sum: number, obj: any) => sum + obj.getScaledWidth(), 0);
        const spacing = (bounds.width - totalWidth) / (sorted.length - 1);
        let currentLeft = bounds.left;

        sorted.forEach((obj: any) => {
            obj.set('left', currentLeft);
            currentLeft += obj.getScaledWidth() + spacing;
            obj.setCoords();
        });
    } else {
        const totalHeight = sorted.reduce((sum: number, obj: any) => sum + obj.getScaledHeight(), 0);
        const spacing = (bounds.height - totalHeight) / (sorted.length - 1);
        let currentTop = bounds.top;

        sorted.forEach((obj: any) => {
            obj.set('top', currentTop);
            currentTop += obj.getScaledHeight() + spacing;
            obj.setCoords();
        });
    }

    canvas.renderAll();
};

function getSelectionBounds(objects: any[]) {
    let minLeft = Infinity, minTop = Infinity;
    let maxRight = -Infinity, maxBottom = -Infinity;

    objects.forEach((obj: any) => {
        const left = obj.left;
        const top = obj.top;
        const right = left + obj.getScaledWidth();
        const bottom = top + obj.getScaledHeight();

        minLeft = Math.min(minLeft, left);
        minTop = Math.min(minTop, top);
        maxRight = Math.max(maxRight, right);
        maxBottom = Math.max(maxBottom, bottom);
    });

    return {
        left: minLeft,
        top: minTop,
        width: maxRight - minLeft,
        height: maxBottom - minTop,
    };
}

// Snap to grid
export const snapToGrid = (value: number, gridSize: number = 20): number => {
    return Math.round(value / gridSize) * gridSize;
};

// Draw grid on canvas
export const drawGrid = (canvas: any, gridSize: number = 20) => {
    const width = canvas.getWidth() / canvas.getZoom();
    const height = canvas.getHeight() / canvas.getZoom();

    const gridLines: any[] = [];

    // Vertical lines
    for (let x = 0; x <= width; x += gridSize) {
        const line = new window.fabric.Line([x, 0, x, height], {
            stroke: '#444444',
            strokeWidth: 0.5,
            selectable: false,
            evented: false,
            excludeFromExport: true,
            id: 'grid-line',
        });
        gridLines.push(line);
    }

    // Horizontal lines
    for (let y = 0; y <= height; y += gridSize) {
        const line = new window.fabric.Line([0, y, width, y], {
            stroke: '#444444',
            strokeWidth: 0.5,
            selectable: false,
            evented: false,
            excludeFromExport: true,
            id: 'grid-line',
        });
        gridLines.push(line);
    }

    // Create group for grid
    const gridGroup = new window.fabric.Group(gridLines, {
        selectable: false,
        evented: false,
        excludeFromExport: true,
        id: 'grid-group',
    });

    return gridGroup;
};

// Remove grid from canvas
export const removeGrid = (canvas: any) => {
    const objects = canvas.getObjects();
    objects.forEach((obj: any) => {
        if (obj.id === 'grid-group' || obj.id === 'grid-line') {
            canvas.remove(obj);
        }
    });
    canvas.renderAll();
};

// Smart guides helper
export const findAlignmentGuides = (
    movingObject: any,
    allObjects: any[],
    threshold: number = 5
): { vertical: number[]; horizontal: number[] } => {
    const guides = { vertical: [] as number[], horizontal: [] as number[] };

    const movingBounds = {
        left: movingObject.left,
        right: movingObject.left + movingObject.getScaledWidth(),
        top: movingObject.top,
        bottom: movingObject.top + movingObject.getScaledHeight(),
        centerX: movingObject.left + movingObject.getScaledWidth() / 2,
        centerY: movingObject.top + movingObject.getScaledHeight() / 2,
    };

    allObjects.forEach((obj: any) => {
        if (obj === movingObject || obj.id === 'guide-line') return;

        const objBounds = {
            left: obj.left,
            right: obj.left + obj.getScaledWidth(),
            top: obj.top,
            bottom: obj.top + obj.getScaledHeight(),
            centerX: obj.left + obj.getScaledWidth() / 2,
            centerY: obj.top + obj.getScaledHeight() / 2,
        };

        // Check vertical alignments (left, center, right)
        [objBounds.left, objBounds.centerX, objBounds.right].forEach(x => {
            [movingBounds.left, movingBounds.centerX, movingBounds.right].forEach(mx => {
                if (Math.abs(x - mx) < threshold) {
                    guides.vertical.push(x);
                }
            });
        });

        // Check horizontal alignments (top, middle, bottom)
        [objBounds.top, objBounds.centerY, objBounds.bottom].forEach(y => {
            [movingBounds.top, movingBounds.centerY, movingBounds.bottom].forEach(my => {
                if (Math.abs(y - my) < threshold) {
                    guides.horizontal.push(y);
                }
            });
        });
    });

    return guides;
};

// Draw smart guide lines
export const drawGuides = (canvas: any, guides: { vertical: number[]; horizontal: number[] }) => {
    // Remove existing guides
    clearGuides(canvas);

    const height = canvas.getHeight() / canvas.getZoom();
    const width = canvas.getWidth() / canvas.getZoom();

    // Draw vertical guides
    guides.vertical.forEach(x => {
        const line = new window.fabric.Line([x, 0, x, height], {
            stroke: '#ff4444',
            strokeWidth: 1,
            strokeDashArray: [5, 5],
            selectable: false,
            evented: false,
            id: 'guide-line',
        });
        canvas.add(line);
    });

    // Draw horizontal guides
    guides.horizontal.forEach(y => {
        const line = new window.fabric.Line([0, y, width, y], {
            stroke: '#ff4444',
            strokeWidth: 1,
            strokeDashArray: [5, 5],
            selectable: false,
            evented: false,
            id: 'guide-line',
        });
        canvas.add(line);
    });

    canvas.renderAll();
};

// Clear guide lines
export const clearGuides = (canvas: any) => {
    const objects = canvas.getObjects();
    objects.forEach((obj: any) => {
        if (obj.id === 'guide-line') {
            canvas.remove(obj);
        }
    });
};

// Export helpers
export const exportToFormat = async (
    canvas: any,
    format: 'png' | 'jpg' | 'svg',
    options: { quality?: number; multiplier?: number } = {}
): Promise<string> => {
    const { quality = 1, multiplier = 1 } = options;

    if (format === 'svg') {
        return canvas.toSVG();
    }

    return canvas.toDataURL({
        format: format === 'jpg' ? 'jpeg' : 'png',
        quality,
        multiplier,
    });
};

// Generate unique ID
export const generateId = (): string => {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Format date for display
export const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};
