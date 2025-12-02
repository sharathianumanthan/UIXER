import React from 'react';
import { DesignSuggestion } from '../types';
import { XMarkIcon, LightBulbIcon } from '@heroicons/react/24/outline';
import { SparklesIcon } from '@heroicons/react/24/solid';

interface SuggestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  suggestions: DesignSuggestion[] | null;
}

const SuggestionModal: React.FC<SuggestionModalProps> = ({ isOpen, onClose, suggestions }) => {
  if (!isOpen || !suggestions) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up border border-gray-200 dark:border-gray-800 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-indigo-50 to-white dark:from-indigo-950/30 dark:to-zinc-900">
            <div className="flex items-center gap-2">
                <SparklesIcon className="w-6 h-6 text-indigo-500" />
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Design Recommendations</h2>
            </div>
            <button 
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500"
            >
                <XMarkIcon className="w-5 h-5" />
            </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-4">
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Based on standard UI/UX principles, here are suggested improvements for your uploaded screen.
            </p>

            <div className="space-y-4">
                {suggestions.map((item, index) => (
                    <div 
                        key={index} 
                        className="bg-gray-50 dark:bg-surface-dim rounded-xl p-5 border border-gray-200 dark:border-gray-800 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-300 group"
                    >
                        <div className="flex items-start gap-4">
                            <div className="shrink-0 mt-1">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center 
                                    ${item.impact === 'High' ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' : 
                                      item.impact === 'Medium' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                                      'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                                    }
                                `}>
                                    <LightBulbIcon className="w-4 h-4" />
                                </div>
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center justify-between mb-1">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">{item.title}</h3>
                                    <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full
                                        ${item.impact === 'High' ? 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' : 
                                          item.impact === 'Medium' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' :
                                          'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                                        }
                                    `}>
                                        {item.impact} Impact
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-2">
                                    {item.description}
                                </p>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-zinc-800 border border-gray-200 dark:border-gray-700">
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                        Principle: {item.principle}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-zinc-900/50 flex justify-end">
             <button 
                onClick={onClose}
                className="px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-black font-medium rounded-lg hover:opacity-90 transition-opacity"
             >
                Done
             </button>
        </div>
      </div>
    </div>
  );
};

export default SuggestionModal;