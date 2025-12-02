export enum ModelType {
  GRAD_CAM = 'Grad-CAM',
  DEEP_SALIENCY = 'Deep Saliency',
  ATTENTION_CNN = 'Attention-Based CNN',
}

export interface SaliencyPoint {
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  intensity: number; // 0-1
  label?: string;
  width?: number; // Approximate width of element in %
  height?: number; // Approximate height of element in %
}

export interface AnalysisResult {
  points: SaliencyPoint[];
  attentionScore: number; // 0-100
  clarityScore: number; // 0-100
  dominantFlow: string; // e.g., "F-Pattern", "Z-Pattern"
  description: string;
}

export interface DesignSuggestion {
  title: string;
  description: string;
  principle: string; // e.g. "Law of Proximity", "Accessibility"
  impact: 'High' | 'Medium' | 'Low';
}

export interface AppState {
  image: string | null; // base64
  isProcessing: boolean;
  isGeneratingSuggestions: boolean;
  result: AnalysisResult | null;
  suggestions: DesignSuggestion[] | null;
  showSuggestionModal: boolean;
  settings: {
    model: ModelType;
    opacity: number;
    blur: number;
    showOriginal: boolean;
    showHeatmap: boolean;
  };
  theme: 'light' | 'dark';
}