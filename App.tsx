import React, { useState, useEffect } from 'react';
import { AppState, ModelType, AnalysisResult } from './types';
import Sidebar from './components/Sidebar';
import HeatmapViewer from './components/HeatmapViewer';
import UploadZone from './components/UploadZone';
import AnalyticsPanel from './components/AnalyticsPanel';
import SuggestionModal from './components/SuggestionModal';
import { analyzeImageSaliency, getDesignSuggestions } from './services/geminiService';
import { MoonIcon, SunIcon, ArrowPathIcon } from '@heroicons/react/24/solid';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    image: null,
    isProcessing: false,
    isGeneratingSuggestions: false,
    result: null,
    suggestions: null,
    showSuggestionModal: false,
    settings: {
      model: ModelType.ATTENTION_CNN,
      opacity: 0.6,
      blur: 0,
      showOriginal: true,
      showHeatmap: true,
    },
    theme: 'dark',
  });

  // Apply theme class to document
  useEffect(() => {
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = () => {
    setState(prev => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const updateSetting = (key: string, value: any) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, [key]: value }
    }));
  };

  const handleImageUpload = async (base64: string) => {
    setState(prev => ({ 
        ...prev, 
        image: base64, 
        result: null, 
        suggestions: null,
        isProcessing: true 
    }));
    try {
      // Simulate API call with current model selection
      const result = await analyzeImageSaliency(base64, state.settings.model);
      setState(prev => ({ ...prev, result, isProcessing: false }));
    } catch (error) {
      console.error(error);
      alert("Analysis failed. Please try again or check your API key.");
      setState(prev => ({ ...prev, isProcessing: false }));
    }
  };

  // Re-run analysis ONLY if model changes
  const handleModelChange = async (model: string) => {
     updateSetting('model', model);
     if (state.image) {
         setState(prev => ({ ...prev, isProcessing: true, settings: {...prev.settings, model: model as ModelType} }));
         try {
             const result = await analyzeImageSaliency(state.image, model as ModelType);
             setState(prev => ({ ...prev, result, isProcessing: false }));
         } catch (e) {
             console.error(e);
             setState(prev => ({ ...prev, isProcessing: false }));
         }
     }
  };

  // Generate Design Suggestions
  const handleGenerateSuggestions = async () => {
    if (!state.image) return;
    
    // If we already have suggestions, just open modal
    if (state.suggestions) {
        setState(prev => ({ ...prev, showSuggestionModal: true }));
        return;
    }

    setState(prev => ({ ...prev, isGeneratingSuggestions: true }));
    try {
        const suggestions = await getDesignSuggestions(state.image);
        setState(prev => ({ 
            ...prev, 
            suggestions, 
            isGeneratingSuggestions: false,
            showSuggestionModal: true 
        }));
    } catch (error) {
        console.error("Failed to generate suggestions", error);
        alert("Could not generate suggestions. Please try again.");
        setState(prev => ({ ...prev, isGeneratingSuggestions: false }));
    }
  };

  // Router to decide whether to trigger re-analysis or just update local state
  const handleSidebarChange = (key: string, value: any) => {
    if (key === 'model') {
      handleModelChange(value);
    } else {
      updateSetting(key, value);
    }
  };

  const handleExport = () => {
    alert("Export feature would generate a merged canvas blob here.");
  };

  const resetApp = () => {
      setState(prev => ({...prev, image: null, result: null, suggestions: null}));
  }

  return (
    <div className="flex h-screen w-full bg-gray-50 dark:bg-zinc-900 transition-colors duration-300 overflow-hidden">
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="h-16 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-surface-dark flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center gap-2 cursor-pointer group" onClick={resetApp}>
            <h1 className="text-2xl font-black tracking-tighter text-gray-900 dark:text-white transition-opacity group-hover:opacity-80">
              uixer<span className="text-primary-500">.</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
             {state.image && (
                 <button 
                    onClick={resetApp}
                    className="text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                 >
                    New Upload
                 </button>
             )}
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              {state.theme === 'dark' ? <SunIcon className="w-5 h-5"/> : <MoonIcon className="w-5 h-5"/>}
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 relative">
          
          {!state.image ? (
            <UploadZone onImageSelected={handleImageUpload} />
          ) : (
            <div className="h-full flex flex-col gap-6">
              
              {/* Viewer Container */}
              <div className="flex-1 relative min-h-[400px] flex items-center justify-center">
                 {state.isProcessing && (
                     <div className="absolute z-50 flex flex-col items-center justify-center bg-white/80 dark:bg-black/60 backdrop-blur-sm rounded-2xl p-8 shadow-2xl">
                         <ArrowPathIcon className="w-10 h-10 text-primary-500 animate-spin mb-4" />
                         <p className="text-lg font-medium text-gray-900 dark:text-white">Analyzing Saliency...</p>
                         <p className="text-sm text-gray-500">Running {state.settings.model} simulation</p>
                     </div>
                 )}
                 
                 <HeatmapViewer 
                   imageSrc={state.image}
                   analysisData={state.result}
                   opacity={state.settings.opacity}
                   blur={state.settings.blur}
                   showOriginal={state.settings.showOriginal}
                   showHeatmap={state.settings.showHeatmap}
                 />
              </div>

              {/* Data Panel */}
              {state.result && !state.isProcessing && (
                  <div className="shrink-0 animate-fade-in-up">
                      <AnalyticsPanel result={state.result} />
                  </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* Sidebar Controls */}
      <Sidebar 
        settings={state.settings} 
        onUpdateSettings={handleSidebarChange}
        onExport={handleExport}
        onGenerateSuggestions={handleGenerateSuggestions}
        result={state.result}
        isProcessing={state.isProcessing}
        isGeneratingSuggestions={state.isGeneratingSuggestions}
      />

      {/* Suggestion Modal */}
      <SuggestionModal 
        isOpen={state.showSuggestionModal}
        onClose={() => setState(prev => ({ ...prev, showSuggestionModal: false }))}
        suggestions={state.suggestions}
      />
      
    </div>
  );
};

export default App;