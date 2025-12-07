import React, { useState, useEffect } from 'react';
import { X, Search, Trash2, Copy, FolderOpen, Plus, Clock, Tag } from 'lucide-react';
import { Project } from '../types/index';
import { storageService } from '../store/storageService';
import { formatDate } from '../utils/canvasHelpers';
import { Button } from './Button';

interface ProjectGalleryProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectProject: (project: Project) => void;
    onNewProject: () => void;
}

export const ProjectGallery: React.FC<ProjectGalleryProps> = ({
    isOpen,
    onClose,
    onSelectProject,
    onNewProject,
}) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    // Load projects
    useEffect(() => {
        if (isOpen) {
            loadProjects();
        }
    }, [isOpen]);

    const loadProjects = async () => {
        setLoading(true);
        try {
            const allProjects = await storageService.getAllProjects();
            setProjects(allProjects);
        } catch (error) {
            console.error('Failed to load projects:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (projectId: string) => {
        try {
            await storageService.deleteProject(projectId);
            setProjects(prev => prev.filter(p => p.id !== projectId));
            setDeleteConfirm(null);
        } catch (error) {
            console.error('Failed to delete project:', error);
        }
    };

    const handleDuplicate = async (projectId: string) => {
        try {
            const duplicate = await storageService.duplicateProject(projectId);
            setProjects(prev => [duplicate, ...prev]);
        } catch (error) {
            console.error('Failed to duplicate project:', error);
        }
    };

    // Filter projects
    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || project.metadata.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    // Get unique categories
    const categories = ['all', ...new Set(projects.map(p => p.metadata.category).filter(Boolean))];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="bg-[#232323] rounded-2xl shadow-2xl w-[90%] max-w-5xl max-h-[85vh] flex flex-col overflow-hidden border border-gray-700">
                {/* Header */}
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <FolderOpen className="text-blue-400" size={24} />
                        <h2 className="text-lg font-semibold text-white">My Projects</h2>
                        <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded-full">
                            {projects.length} projects
                        </span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Search & Filters */}
                <div className="p-4 border-b border-gray-700 flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        />
                    </div>
                    <div className="flex gap-2 overflow-x-auto">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${selectedCategory === cat
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                    }`}
                            >
                                {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Projects Grid */}
                <div className="flex-1 overflow-y-auto p-4">
                    {loading ? (
                        <div className="flex items-center justify-center h-48">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
                        </div>
                    ) : filteredProjects.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-48 text-center">
                            <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mb-4">
                                <FolderOpen className="text-gray-500" size={32} />
                            </div>
                            <p className="text-gray-400 mb-4">
                                {searchTerm ? 'No projects found matching your search' : 'No projects yet'}
                            </p>
                            <Button onClick={onNewProject} className="!px-6">
                                <Plus size={16} className="mr-2" />
                                Create Your First Project
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {/* New Project Card */}
                            <button
                                onClick={onNewProject}
                                className="border-2 border-dashed border-gray-600 rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:border-blue-500 hover:bg-blue-500/5 transition-all group min-h-[200px]"
                            >
                                <div className="w-12 h-12 rounded-full bg-gray-700 group-hover:bg-blue-600/20 flex items-center justify-center transition-colors">
                                    <Plus className="text-gray-400 group-hover:text-blue-400" size={24} />
                                </div>
                                <span className="text-gray-400 group-hover:text-blue-400 font-medium">
                                    New Project
                                </span>
                            </button>

                            {/* Project Cards */}
                            {filteredProjects.map(project => (
                                <div
                                    key={project.id}
                                    className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-blue-500 transition-all group"
                                >
                                    {/* Thumbnail */}
                                    <div
                                        onClick={() => onSelectProject(project)}
                                        className="aspect-video bg-gray-900 relative cursor-pointer overflow-hidden"
                                    >
                                        {project.thumbnail ? (
                                            <img
                                                src={project.thumbnail}
                                                alt={project.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-600">
                                                <FolderOpen size={48} />
                                            </div>
                                        )}
                                        {/* Overlay on hover */}
                                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <span className="text-white font-medium">Open Project</span>
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="p-3">
                                        <h3 className="text-white font-medium text-sm truncate mb-1">
                                            {project.name}
                                        </h3>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                <Clock size={12} />
                                                <span>{formatDate(project.metadata.updatedAt)}</span>
                                            </div>
                                            {project.metadata.category && (
                                                <span className="text-xs bg-gray-700 px-2 py-0.5 rounded text-gray-400">
                                                    {project.metadata.category}
                                                </span>
                                            )}
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 mt-3">
                                            <button
                                                onClick={() => handleDuplicate(project.id)}
                                                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs transition-colors"
                                                title="Duplicate"
                                            >
                                                <Copy size={12} />
                                                <span>Duplicate</span>
                                            </button>
                                            {deleteConfirm === project.id ? (
                                                <div className="flex-1 flex items-center gap-1">
                                                    <button
                                                        onClick={() => handleDelete(project.id)}
                                                        className="flex-1 py-1.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs transition-colors"
                                                    >
                                                        Confirm
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirm(null)}
                                                        className="flex-1 py-1.5 rounded bg-gray-600 hover:bg-gray-500 text-white text-xs transition-colors"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => setDeleteConfirm(project.id)}
                                                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded bg-gray-700 hover:bg-red-600/80 text-gray-300 hover:text-white text-xs transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={12} />
                                                    <span>Delete</span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectGallery;
