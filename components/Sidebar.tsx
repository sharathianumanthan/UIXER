import React from 'react';
import { ModelType, AnalysisResult } from '../types';
import { 
  ArrowDownTrayIcon, 
  EyeIcon, 
  EyeSlashIcon, 
  AdjustmentsHorizontalIcon,
  CpuChipIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';

interface SidebarProps {
  settings: {
    model: ModelType;
    opacity: number;
    blur: number;
    showOriginal: boolean;
    showHeatmap: boolean;
  };
  onUpdateSettings: (key: string, value: any) => void;
  onExport: () => void;
  onGenerateSuggestions: () => void;
  result: AnalysisResult | null;
  isProcessing: boolean;
  isGeneratingSuggestions: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    settings, 
    onUpdateSettings, 
    onExport, 
    onGenerateSuggestions,
    result, 
    isProcessing,
    isGeneratingSuggestions
}) => {
  return (
    <aside className="w-full md:w-80 bg-white dark:bg-surface-dark border-l border-gray-200 dark:border-gray-800 flex flex-col h-full overflow-y-auto z-20 shadow-xl md:shadow-none">
      <div className="p-6 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <AdjustmentsHorizontalIcon className="w-5 h-5" />
          Configuration
        </h2>
      </div>

      <div className="p-6 space-y-8 flex-1">
        
        {/* Model Selection */}
        <div className="space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Prediction Model
          </label>
          <div className="relative">
            <select
              disabled={isProcessing}
              value={settings.model}
              onChange={(e) => onUpdateSettings('model', e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-surface-dim border border-gray-300 dark:border-gray-700 rounded-lg appearance-none text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            >
              {Object.values(ModelType).map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <CpuChipIcon className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            {settings.model === ModelType.GRAD_CAM && "Simulates class activation maps focusing on actionable elements."}
            {settings.model === ModelType.DEEP_SALIENCY && "Simulates deep gaze prediction trained on eye-tracking datasets."}
            {settings.model === ModelType.ATTENTION_CNN && "General attention model balancing layout and contrast."}
          </p>
        </div>

        {/* AI Suggestions (New Feature) */}
        <div className="space-y-3">
             <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                AI Assistant
             </label>
             <button
                onClick={onGenerateSuggestions}
                disabled={!result || isGeneratingSuggestions}
                className={`
                    w-full group relative overflow-hidden rounded-xl p-3 border text-left transition-all duration-300
                    ${!result 
                        ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:border-gray-700' 
                        : 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 hover:border-indigo-400 dark:from-indigo-900/20 dark:to-purple-900/20 dark:border-indigo-800 dark:hover:border-indigo-600'
                    }
                `}
             >
                <div className="relative z-10 flex items-center gap-3">
                    <div className={`
                        p-2 rounded-lg transition-colors
                        ${isGeneratingSuggestions ? 'animate-pulse bg-indigo-200 dark:bg-indigo-800' : 'bg-white dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'}
                    `}>
                        <SparklesIcon className={`w-5 h-5 ${isGeneratingSuggestions ? 'animate-spin' : ''}`} />
                    </div>
                    <div>
                        <h3 className={`text-sm font-semibold ${!result ? 'text-gray-400' : 'text-gray-900 dark:text-white'}`}>
                            {isGeneratingSuggestions ? 'Analyzing...' : 'Get AI Improvements'}
                        </h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            Actionable UX advice
                        </p>
                    </div>
                </div>
                {/* Background shimmer effect for active state */}
                {result && !isGeneratingSuggestions && (
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent z-0 pointer-events-none" />
                )}
             </button>
        </div>

        {/* Visibility Controls */}
        <div className="space-y-4">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Visualization
          </label>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700 dark:text-gray-300">Show Original UI</span>
            <button 
              onClick={() => onUpdateSettings('showOriginal', !settings.showOriginal)}
              className={`p-1.5 rounded-md transition-colors ${settings.showOriginal ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-800'}`}
            >
              {settings.showOriginal ? <EyeIcon className="w-5 h-5"/> : <EyeSlashIcon className="w-5 h-5"/>}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-700 dark:text-gray-300">Show Heatmap Overlay</span>
            <button 
              onClick={() => onUpdateSettings('showHeatmap', !settings.showHeatmap)}
              className={`p-1.5 rounded-md transition-colors ${settings.showHeatmap ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400' : 'bg-gray-100 text-gray-400 dark:bg-gray-800'}`}
            >
              {settings.showHeatmap ? <EyeIcon className="w-5 h-5"/> : <EyeSlashIcon className="w-5 h-5"/>}
            </button>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 dark:text-gray-300">Heatmap Opacity</span>
              <span className="text-gray-500">{Math.round(settings.opacity * 100)}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.1" 
              value={settings.opacity}
              onChange={(e) => onUpdateSettings('opacity', parseFloat(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-700 dark:text-gray-300">Background Blur</span>
              <span className="text-gray-500">{settings.blur}px</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="20" 
              step="1" 
              value={settings.blur}
              onChange={(e) => onUpdateSettings('blur', parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-600"
            />
          </div>
        </div>
      </div>

      {/* Export Action */}
      <div className="p-6 border-t border-gray-200 dark:border-gray-800">
        <button 
          onClick={onExport}
          disabled={!result}
          className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-xl shadow-lg transition-all"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
          Export Visualization
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;