import React, { useMemo } from 'react';
import { Sale } from '../types';
import { Clock } from 'lucide-react';

interface SalesHeatmapProps {
  sales: Sale[];
}

const DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

const SalesHeatmap: React.FC<SalesHeatmapProps> = ({ sales }) => {
  const { matrix, maxValue } = useMemo(() => {
    // Initialize 7x24 matrix with 0
    const data = Array(7).fill(0).map(() => Array(24).fill(0));
    let max = 0;

    sales.forEach(sale => {
      const date = new Date(sale.saleDate);
      const day = date.getDay();
      const hour = date.getHours();
      
      data[day][hour] += 1; // Counting number of sales. Could be changed to += sale.totalAmount for revenue heat.
      
      if (data[day][hour] > max) {
        max = data[day][hour];
      }
    });

    return { matrix: data, maxValue: max };
  }, [sales]);

  const getOpacity = (value: number) => {
    if (value === 0) return 0.05; // Base visibility for empty cells
    // Calculate opacity between 0.2 and 1 based on value relative to max
    return 0.2 + (0.8 * (value / (maxValue || 1)));
  };

  const getTooltip = (dayIndex: number, hour: number, value: number) => {
    const timeLabel = `${hour}:00 - ${hour}:59`;
    return `${DAYS[dayIndex]}, ${timeLabel}: ${value} ventas`;
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h3 className="text-lg font-semibold text-white flex items-center">
                <Clock className="mr-2 text-brand-purple" size={20} />
                Mapa de Calor de Ventas
            </h3>
            <p className="text-slate-400 text-sm">Concentración de ventas por día y hora.</p>
        </div>
        <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span className="block w-3 h-3 bg-slate-700 rounded-sm"></span>
            <span>0</span>
            <span className="block w-3 h-3 bg-brand-purple rounded-sm opacity-40"></span>
            <span className="block w-3 h-3 bg-brand-purple rounded-sm"></span>
            <span>Máx ({maxValue})</span>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
            {/* Header Row (Hours) */}
            <div className="flex mb-2">
                <div className="w-10 flex-shrink-0"></div> {/* Spacer for Day labels */}
                <div className="flex-1 grid grid-cols-24 gap-1">
                    {HOURS.map(h => (
                        <div key={h} className="text-[10px] text-slate-500 text-center border-l border-slate-700/50 h-4">
                            {h % 3 === 0 ? h : ''}
                        </div>
                    ))}
                </div>
            </div>

            {/* Grid Rows */}
            <div className="space-y-1">
                {matrix.map((row, dayIndex) => (
                    <div key={dayIndex} className="flex items-center">
                        {/* Day Label */}
                        <div className="w-10 flex-shrink-0 text-xs font-medium text-slate-400">
                            {DAYS[dayIndex]}
                        </div>
                        
                        {/* Cells */}
                        <div className="flex-1 grid grid-cols-24 gap-1">
                            {row.map((value, hourIndex) => (
                                <div
                                    key={hourIndex}
                                    title={getTooltip(dayIndex, hourIndex, value)}
                                    className={`h-8 rounded-sm transition-all duration-300 hover:border hover:border-white/50 relative group cursor-default ${value === 0 ? 'bg-slate-700/30' : 'bg-brand-purple'}`}
                                    style={{
                                        opacity: value === 0 ? 1 : getOpacity(value)
                                    }}
                                >
                                    {value > 0 && (
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                            <span className="text-[8px] font-bold text-white drop-shadow-md">{value}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default SalesHeatmap;