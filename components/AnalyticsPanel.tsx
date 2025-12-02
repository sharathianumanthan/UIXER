import React from 'react';
import { AnalysisResult, SaliencyPoint } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

interface AnalyticsPanelProps {
  result: AnalysisResult;
}

const AnalyticsPanel: React.FC<AnalyticsPanelProps> = ({ result }) => {
  // Prepare data for chart - top 5 elements
  const chartData = [...result.points]
    .sort((a, b) => b.intensity - a.intensity)
    .slice(0, 5)
    .map(p => ({
      name: p.label || 'Unknown',
      score: Math.round(p.intensity * 100)
    }));

  const COLORS = ['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe', '#e0e7ff'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
      
      {/* Score Card 1: Attention Score */}
      <div className="bg-white dark:bg-surface-dim p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between">
        <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-2">Hierarchy Score</h3>
        <div className="flex items-end gap-2">
          <span className="text-4xl font-bold text-gray-900 dark:text-white">{result.attentionScore}</span>
          <span className="text-sm text-gray-500 mb-1">/100</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-3 overflow-hidden">
          <div className="h-full bg-primary-500 rounded-full" style={{ width: `${result.attentionScore}%` }}></div>
        </div>
      </div>

      {/* Score Card 2: Clarity Score */}
      <div className="bg-white dark:bg-surface-dim p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between">
        <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400 mb-2">Clarity Score</h3>
        <div className="flex items-end gap-2">
          <span className="text-4xl font-bold text-gray-900 dark:text-white">{result.clarityScore}</span>
          <span className="text-sm text-gray-500 mb-1">/100</span>
        </div>
         <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-3 overflow-hidden">
          <div className="h-full bg-green-500 rounded-full" style={{ width: `${result.clarityScore}%` }}></div>
        </div>
      </div>

      {/* Flow & Description */}
      <div className="md:col-span-2 bg-white dark:bg-surface-dim p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Analysis Summary</h3>
            <span className="px-2 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-xs rounded-md font-medium">
                Flow: {result.dominantFlow}
            </span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
            {result.description}
        </p>
      </div>

      {/* Top Attracted Elements Chart */}
      <div className="col-span-1 md:col-span-2 lg:col-span-4 bg-white dark:bg-surface-dim p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm min-h-[300px]">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-6">Attention Distribution (Top Elements)</h3>
        <div className="w-full h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#374151" opacity={0.1} />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                width={120} 
                tick={{fill: '#6b7280', fontSize: 12}}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                cursor={{fill: 'transparent'}}
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
              />
              <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default AnalyticsPanel;
