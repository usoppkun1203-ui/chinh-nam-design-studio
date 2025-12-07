import { Project } from '../types/index';

// IndexedDB database name and version
const DB_NAME = 'ChinhNamDesignStudio';
const DB_VERSION = 1;

// Store names
const PROJECTS_STORE = 'projects';
const SETTINGS_STORE = 'settings';
const ASSETS_STORE = 'assets';

// Open database connection
function openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;

            // Create projects store
            if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
                const projectsStore = db.createObjectStore(PROJECTS_STORE, { keyPath: 'id' });
                projectsStore.createIndex('name', 'name', { unique: false });
                projectsStore.createIndex('updatedAt', 'metadata.updatedAt', { unique: false });
                projectsStore.createIndex('category', 'metadata.category', { unique: false });
            }

            // Create settings store
            if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
                db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
            }

            // Create assets store for user uploads
            if (!db.objectStoreNames.contains(ASSETS_STORE)) {
                const assetsStore = db.createObjectStore(ASSETS_STORE, { keyPath: 'id' });
                assetsStore.createIndex('type', 'type', { unique: false });
            }
        };
    });
}

// Storage Service
export const storageService = {
    // Save a project
    async saveProject(project: Project): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(PROJECTS_STORE, 'readwrite');
            const store = transaction.objectStore(PROJECTS_STORE);

            // Update the updatedAt timestamp
            const projectToSave = {
                ...project,
                metadata: {
                    ...project.metadata,
                    updatedAt: Date.now(),
                },
            };

            const request = store.put(projectToSave);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    },

    // Load a project by ID
    async loadProject(id: string): Promise<Project | null> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(PROJECTS_STORE, 'readonly');
            const store = transaction.objectStore(PROJECTS_STORE);
            const request = store.get(id);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result || null);
        });
    },

    // Get all projects (sorted by updatedAt descending)
    async getAllProjects(): Promise<Project[]> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(PROJECTS_STORE, 'readonly');
            const store = transaction.objectStore(PROJECTS_STORE);
            const request = store.getAll();

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                const projects = request.result as Project[];
                // Sort by updatedAt descending
                projects.sort((a, b) => b.metadata.updatedAt - a.metadata.updatedAt);
                resolve(projects);
            };
        });
    },

    // Delete a project
    async deleteProject(id: string): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(PROJECTS_STORE, 'readwrite');
            const store = transaction.objectStore(PROJECTS_STORE);
            const request = store.delete(id);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    },

    // Duplicate a project
    async duplicateProject(id: string): Promise<Project> {
        const original = await this.loadProject(id);
        if (!original) {
            throw new Error('Project not found');
        }

        const duplicate: Project = {
            ...original,
            id: `project-${Date.now()}`,
            name: `${original.name} (Copy)`,
            metadata: {
                ...original.metadata,
                createdAt: Date.now(),
                updatedAt: Date.now(),
            },
            versions: [],
        };

        await this.saveProject(duplicate);
        return duplicate;
    },

    // Save a version of the project
    async saveVersion(projectId: string, canvasJSON: object): Promise<void> {
        const project = await this.loadProject(projectId);
        if (!project) {
            throw new Error('Project not found');
        }

        const version = {
            versionId: `v-${Date.now()}`,
            timestamp: Date.now(),
            canvasJSON,
        };

        // Keep only last 10 versions
        const versions = [...project.versions, version].slice(-10);

        await this.saveProject({
            ...project,
            versions,
        });
    },

    // Settings management
    async getSetting<T>(key: string, defaultValue: T): Promise<T> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(SETTINGS_STORE, 'readonly');
            const store = transaction.objectStore(SETTINGS_STORE);
            const request = store.get(key);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                resolve(request.result?.value ?? defaultValue);
            };
        });
    },

    async setSetting<T>(key: string, value: T): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(SETTINGS_STORE, 'readwrite');
            const store = transaction.objectStore(SETTINGS_STORE);
            const request = store.put({ key, value });

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    },

    // Asset management
    async saveAsset(asset: { id: string; type: string; data: string; name: string }): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(ASSETS_STORE, 'readwrite');
            const store = transaction.objectStore(ASSETS_STORE);
            const request = store.put(asset);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    },

    async getAssets(type?: string): Promise<any[]> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(ASSETS_STORE, 'readonly');
            const store = transaction.objectStore(ASSETS_STORE);

            if (type) {
                const index = store.index('type');
                const request = index.getAll(type);
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve(request.result);
            } else {
                const request = store.getAll();
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve(request.result);
            }
        });
    },

    async deleteAsset(id: string): Promise<void> {
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(ASSETS_STORE, 'readwrite');
            const store = transaction.objectStore(ASSETS_STORE);
            const request = store.delete(id);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve();
        });
    },

    // Generate thumbnail from canvas
    generateThumbnail(canvas: any, width: number = 300, height: number = 200): string {
        if (!canvas) return '';

        const currentZoom = canvas.getZoom();
        const currentWidth = canvas.getWidth();
        const currentHeight = canvas.getHeight();

        // Calculate scale for thumbnail
        const scaleX = width / currentWidth;
        const scaleY = height / currentHeight;
        const scale = Math.min(scaleX, scaleY);

        // Reset to get clean export
        canvas.setZoom(scale);

        const dataURL = canvas.toDataURL({
            format: 'png',
            quality: 0.6,
            multiplier: 1,
        });

        // Restore canvas state
        canvas.setZoom(currentZoom);

        return dataURL;
    },
};

export default storageService;
