import React, { useState, useRef, useCallback, useEffect } from 'react';
import { AppProvider, useAppContext } from './store/AppContext';
import { CanvasEditor } from './components/CanvasEditor';
import { TopNavBar } from './components/TopNavBar';
import { RightPanel } from './components/RightPanel';
import { ProjectGallery } from './components/ProjectGallery';
import { KeyboardShortcuts } from './components/KeyboardShortcuts';
import { Button } from './components/Button';
import { generateImage } from './services/geminiService';
import { storageService } from './store/storageService';
import { GenerationConfig, ImageSize, AspectRatio, Project } from './types/index';
import { Sparkles, ImagePlus, Upload, Settings2, ChevronLeft, ChevronRight, Layers, Palette } from 'lucide-react';

// Main App Content (uses context)
const AppContent: React.FC = () => {
  const {
    state,
    undo,
    redo,
    canUndo,
    canRedo,
    toggleGrid,
    toggleRulers,
    setZoom,
    openProjectGallery,
    closeProjectGallery,
    createNewProject,
    loadProject,
    pushHistory,
    canvasRef,
    dispatch,
  } = useAppContext();

  // Local state for generation
  const [prompt, setPrompt] = useState('');
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT);
  const [refImage, setRefImage] = useState<string | undefined>(undefined);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // UI state
  const [projectName, setProjectName] = useState('Untitled Project');
  const [isSaving, setIsSaving] = useState(false);
  const [leftSidebarCollapsed, setLeftSidebarCollapsed] = useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);
  const [selectedObject, setSelectedObject] = useState<any>(null);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectRatio, setNewProjectRatio] = useState<AspectRatio>(AspectRatio.PORTRAIT);

  // Initialize with a new project
  useEffect(() => {
    if (!state.currentProject) {
      createNewProject('Untitled Project', AspectRatio.PORTRAIT);
    }
  }, []);

  // Update project name when project changes
  useEffect(() => {
    if (state.currentProject) {
      setProjectName(state.currentProject.name);
    }
  }, [state.currentProject]);

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRefImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle image generation
  const handleGenerate = async () => {
    if (!prompt) {
      setError('Please enter a description for your poster.');
      return;
    }
    setError(null);
    setIsGenerating(true);

    try {
      const config: GenerationConfig = {
        prompt: `Create a professional advertising poster for "Chính Nam Academy" or "Xây dựng Chính Nam". ${prompt}`,
        imageSize,
        aspectRatio,
        referenceImage: refImage
      };

      const resultBase64 = await generateImage(config);
      setGeneratedImage(resultBase64);

      // Push to history after generation
      if (canvasRef.current) {
        setTimeout(() => {
          pushHistory(canvasRef.current.toJSON());
        }, 500);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Canvas ready callback
  const handleCanvasReady = (canvas: any) => {
    canvasRef.current = canvas;

    // Listen for selection changes
    canvas.on('selection:created', (e: any) => setSelectedObject(e.selected[0]));
    canvas.on('selection:updated', (e: any) => setSelectedObject(e.selected[0]));
    canvas.on('selection:cleared', () => setSelectedObject(null));

    // Listen for modifications to push history
    canvas.on('object:modified', () => {
      pushHistory(canvas.toJSON());
    });
  };

  // Save project
  const handleSave = async () => {
    if (!canvasRef.current || !state.currentProject) return;

    setIsSaving(true);
    try {
      const canvas = canvasRef.current;
      const thumbnail = storageService.generateThumbnail(canvas);
      const canvasJSON = canvas.toJSON();

      const projectToSave: Project = {
        ...state.currentProject,
        name: projectName,
        thumbnail,
        canvasJSON,
        metadata: {
          ...state.currentProject.metadata,
          updatedAt: Date.now(),
        },
      };

      await storageService.saveProject(projectToSave);
      loadProject(projectToSave);
      dispatch({ type: 'SET_DIRTY', payload: false });
    } catch (error) {
      console.error('Failed to save project:', error);
      setError('Failed to save project. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Load project from gallery
  const handleSelectProject = (project: Project) => {
    loadProject(project);
    setProjectName(project.name);
    setAspectRatio(project.metadata.aspectRatio);
    closeProjectGallery();

    // Load canvas JSON
    if (canvasRef.current && project.canvasJSON) {
      canvasRef.current.loadFromJSON(project.canvasJSON, () => {
        canvasRef.current.renderAll();
      });
    }
  };

  // Create new project
  const handleNewProject = () => {
    setShowNewProjectModal(true);
  };

  const confirmNewProject = () => {
    createNewProject(newProjectName || 'Untitled Project', newProjectRatio);
    setProjectName(newProjectName || 'Untitled Project');
    setAspectRatio(newProjectRatio);
    setGeneratedImage(null);
    setShowNewProjectModal(false);
    closeProjectGallery();

    // Clear canvas
    if (canvasRef.current) {
      canvasRef.current.clear();
      canvasRef.current.setBackgroundColor('#f3f4f6', canvasRef.current.renderAll.bind(canvasRef.current));
    }
  };

  // Export (placeholder - will be expanded in Phase 3)
  const handleExport = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const dataURL = canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 1,
    });

    const link = document.createElement('a');
    link.download = `${projectName}-${Date.now()}.png`;
    link.href = dataURL;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Share (placeholder)
  const handleShare = () => {
    // Will be implemented in Phase 4
    alert('Share functionality coming soon!');
  };

  // Zoom controls - using percentage steps with safe limits
  const handleZoomIn = () => {
    // Increase by 10% steps, max 200%
    const currentPercent = Math.round(state.ui.zoom * 100);
    const newPercent = Math.min(currentPercent + 10, 200);
    setZoom(newPercent / 100);
  };

  const handleZoomOut = () => {
    // Decrease by 10% steps, min 25% to prevent canvas disappearing
    const currentPercent = Math.round(state.ui.zoom * 100);
    const newPercent = Math.max(currentPercent - 10, 25);
    setZoom(newPercent / 100);
  };

  const handleZoomFit = () => {
    setZoom(1); // Reset to 100% (fit to container)
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#1a1a1a]">
      {/* Top Navigation */}
      <TopNavBar
        projectName={projectName}
        onProjectNameChange={setProjectName}
        onSave={handleSave}
        onOpen={openProjectGallery}
        onNew={handleNewProject}
        onExport={handleExport}
        onShare={handleShare}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        showGrid={state.ui.showGrid}
        showRulers={state.ui.showRulers}
        onToggleGrid={toggleGrid}
        onToggleRulers={toggleRulers}
        zoom={state.ui.zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onZoomFit={handleZoomFit}
        isSaving={isSaving}
        isDirty={state.isDirty}
        onShowShortcuts={() => dispatch({ type: 'SET_UI', payload: { showShortcuts: true } })}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <div className={`bg-[#232323] border-r border-gray-800 flex flex-col transition-all duration-300 ${leftSidebarCollapsed ? 'w-12' : 'w-[350px]'}`}>
          {/* Collapse Toggle */}
          <button
            onClick={() => setLeftSidebarCollapsed(!leftSidebarCollapsed)}
            className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 z-10 w-6 h-12 bg-gray-700 rounded-r flex items-center justify-center hover:bg-gray-600 text-gray-400"
          >
            {leftSidebarCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          {leftSidebarCollapsed ? (
            // Collapsed view
            <div className="flex flex-col items-center py-4 gap-2">
              <button
                onClick={() => setLeftSidebarCollapsed(false)}
                className="p-2 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white"
                title="Generate"
              >
                <Sparkles size={18} />
              </button>
            </div>
          ) : (
            // Expanded view
            <>
              <div className="p-4 border-b border-gray-800">
                <div className="flex items-center gap-2">
                  <Sparkles className="text-blue-400" size={20} />
                  <h2 className="text-white font-semibold">AI Generate</h2>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Reference Image */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                    <Upload size={14} className="text-blue-400" /> Reference Image
                  </label>
                  <div className="relative group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center text-center transition-colors ${refImage ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 hover:border-gray-500 bg-gray-800'}`}>
                      {refImage ? (
                        <div className="relative w-full h-24">
                          <img src={refImage} alt="Reference" className="w-full h-full object-contain rounded-md" />
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-md">
                            <span className="text-xs">Click to change</span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <ImagePlus className="text-gray-400 mb-2" size={20} />
                          <span className="text-xs text-gray-400">Upload reference (Optional)</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Configuration */}
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                    <Settings2 size={14} className="text-blue-400" /> Configuration
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Aspect Ratio</label>
                      <select
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                      >
                        <option value={AspectRatio.PORTRAIT}>Portrait (3:4)</option>
                        <option value={AspectRatio.LANDSCAPE}>Landscape (4:3)</option>
                        <option value={AspectRatio.SQUARE}>Square (1:1)</option>
                        <option value={AspectRatio.WIDE}>Wide (16:9)</option>
                        <option value={AspectRatio.TALL}>Story (9:16)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Quality</label>
                      <select
                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-2 py-1.5 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        value={imageSize}
                        onChange={(e) => setImageSize(e.target.value as ImageSize)}
                      >
                        <option value={ImageSize.SIZE_1K}>1K (Fast)</option>
                        <option value={ImageSize.SIZE_2K}>2K (HD)</option>
                        <option value={ImageSize.SIZE_4K}>4K (Ultra)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Prompt */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                    <Sparkles size={14} className="text-blue-400" /> Description
                  </label>
                  <textarea
                    className="w-full h-28 bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    placeholder="Describe the poster you want to create..."
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                  />
                </div>

                {/* Error */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-2 rounded-lg text-xs">
                    {error}
                  </div>
                )}

                {/* Generate Button */}
                <Button
                  onClick={handleGenerate}
                  isLoading={isGenerating}
                  className="w-full !py-2.5"
                >
                  <Sparkles size={16} className="mr-2" />
                  Generate Poster
                </Button>
              </div>

              <div className="p-3 border-t border-gray-800 text-center text-gray-600 text-xs">
                Powered by Gemini 3.0 Pro
              </div>
            </>
          )}
        </div>

        {/* Canvas Area */}
        <div className="flex-1 bg-[#1a1a1a] p-4 flex flex-col overflow-hidden relative">
          <CanvasEditor
            generatedImage={generatedImage}
            onCanvasReady={handleCanvasReady}
            aspectRatio={aspectRatio}
            showGrid={state.ui.showGrid}
            zoom={state.ui.zoom}
          />
        </div>

        {/* Right Panel */}
        <RightPanel
          canvas={canvasRef.current}
          isCollapsed={rightPanelCollapsed}
          onToggleCollapse={() => setRightPanelCollapsed(!rightPanelCollapsed)}
          selectedObject={selectedObject}
        />
      </div>

      {/* Modals */}
      <ProjectGallery
        isOpen={state.ui.showProjectGallery}
        onClose={closeProjectGallery}
        onSelectProject={handleSelectProject}
        onNewProject={handleNewProject}
      />

      <KeyboardShortcuts
        isOpen={state.ui.showShortcuts}
        onClose={() => dispatch({ type: 'SET_UI', payload: { showShortcuts: false } })}
      />

      {/* New Project Modal */}
      {showNewProjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-[#232323] rounded-xl p-6 w-96 border border-gray-700">
            <h2 className="text-lg font-semibold text-white mb-4">New Project</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Project Name</label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Untitled Project"
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-1">Aspect Ratio</label>
                <select
                  value={newProjectRatio}
                  onChange={(e) => setNewProjectRatio(e.target.value as AspectRatio)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value={AspectRatio.PORTRAIT}>Portrait (3:4)</option>
                  <option value={AspectRatio.LANDSCAPE}>Landscape (4:3)</option>
                  <option value={AspectRatio.SQUARE}>Square (1:1)</option>
                  <option value={AspectRatio.WIDE}>Wide (16:9)</option>
                  <option value={AspectRatio.TALL}>Story (9:16)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button
                variant="secondary"
                onClick={() => setShowNewProjectModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button onClick={confirmNewProject} className="flex-1">
                Create
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Root App with Provider
const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;