
import React, { useMemo } from 'react';
import { LucideProps } from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  icon: React.ComponentType<LucideProps>;
  change: string;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, icon: Icon, change }) => {
  const isPositive = change.startsWith('+');
  
  // Determine colors based on title keywords using useMemo for efficiency
  const style = useMemo(() => {
    const lowerTitle = title.toLowerCase();
    
    if (lowerTitle.includes('ingresos')) {
      return { 
        text: 'text-emerald-400', 
        bg: 'bg-emerald-500/10', 
        border: 'group-hover:border-emerald-500/30',
        glow: 'from-emerald-500/20'
      };
    }
    if (lowerTitle.includes('tickets')) {
      return { 
        text: 'text-brand-purple', 
        bg: 'bg-brand-purple/10', 
        border: 'group-hover:border-brand-purple/30',
        glow: 'from-brand-purple/20'
      };
    }
    if (lowerTitle.includes('cobrar')) {
      return { 
        text: 'text-rose-400', 
        bg: 'bg-rose-500/10', 
        border: 'group-hover:border-rose-500/30',
        glow: 'from-rose-500/20'
      };
    }
    
    // Default
    return { 
      text: 'text-blue-400', 
      bg: 'bg-blue-500/10', 
      border: 'group-hover:border-blue-500/30',
      glow: 'from-blue-500/20'
    };
  }, [title]);

  return (
    <div className={`glass-panel p-6 rounded-2xl transition-all duration-300 relative overflow-hidden group border border-white/5 ${style.border} hover:-translate-y-1`}>
      
      {/* Ambient Background Light */}
      <div className={`absolute -right-6 -top-6 w-32 h-32 rounded-full bg-gradient-to-br ${style.glow} to-transparent blur-[40px] opacity-20 group-hover:opacity-40 transition-opacity duration-500`}></div>
      <div className={`absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-gradient-to-tr ${style.glow} to-transparent blur-[40px] opacity-10 group-hover:opacity-20 transition-opacity duration-500`}></div>

      <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className={`p-3 rounded-xl ${style.bg} ${style.text} shadow-inner`}>
                <Icon size={22} strokeWidth={2} />
            </div>
            <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${isPositive ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
                {change}
            </span>
          </div>
          
          <div>
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider mb-1">{title}</p>
              <h3 className={`text-3xl font-bold tracking-tight text-white`}>{value}</h3>
          </div>
      </div>
    </div>
  );
};

export default KPICard;
