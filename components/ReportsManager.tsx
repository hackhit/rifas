
import React, { useMemo, useState } from 'react';
import { Sale, Raffle, ExpenseCategory } from '../types';
import { TrendingUp, DollarSign, Activity, PieChart as PieIcon, Target, BarChart2, Layers, Zap, AlertCircle, Map as MapIcon, CreditCard, Users, Landmark, Calculator, ArrowUpRight, ShieldAlert, FileBarChart } from 'lucide-react';
import { PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ReferenceLine, ScatterChart, Scatter, ZAxis } from 'recharts';

interface ReportsManagerProps {
  raffles: Raffle[];
  sales: Sale[];
  companyGoal: number;
}

const COLORS = ['#5A95E5', '#5CB85C', '#FFBD2E', '#FF5F57', '#AF52DE', '#8E8E93', '#E11D48', '#0891B2'];

// Type for Report Tabs
type ReportCategory = 'finance' | 'marketing' | 'risk' | 'strategy';

const CustomTooltip = ({ active, payload, label, prefix = '' }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 border border-slate-700 p-3 rounded-lg shadow-xl text-xs backdrop-blur-md">
        <p className="text-slate-300 font-bold mb-1 border-b border-slate-700 pb-1">{label}</p>
        {payload.map((p: any, index: number) => (
            <p key={index} style={{ color: p.color }} className="font-medium flex justify-between gap-4">
                <span>{p.name}:</span>
                <span>{prefix}{Number(p.value).toLocaleString()}</span>
            </p>
        ))}
      </div>
    );
  }
  return null;
};

const ReportsManager: React.FC<ReportsManagerProps> = ({ raffles, sales, companyGoal }) => {
  const [activeTab, setActiveTab] = useState<ReportCategory>('finance');
  const [selectedRaffleId, setSelectedRaffleId] = useState<string>(raffles[0]?.id || '');
  
  // --- Strategy Simulators State ---
  const [breakEvenPrice, setBreakEvenPrice] = useState(raffles[0]?.ticketPrice || 20);
  const [scenarioOccupancy, setScenarioOccupancy] = useState(80); // 80% sales

  // --- DATA AGGREGATION HELPERS --- //

  const selectedRaffle = useMemo(() => raffles.find(r => r.id === selectedRaffleId), [raffles, selectedRaffleId]);

  // 1. Financial Master Data
  const financialData = useMemo(() => {
    return raffles.map(r => {
        const rSales = sales.filter(s => s.raffleId === r.id);
        const revenue = rSales.reduce((acc, s) => acc + s.paidAmount, 0); // Real Income
        const grossRevenue = rSales.reduce((acc, s) => acc + s.totalAmount, 0); // Including debt
        
        const expenses = r.expenses || [];
        const totalCost = expenses.reduce((sum, e) => sum + e.amount, 0);
        
        const taxes = expenses.filter(e => e.category === 'Impuestos y Legal').reduce((sum,e) => sum + e.amount, 0);
        const commissions = expenses.filter(e => e.category === 'Comisiones Bancarias').reduce((sum,e) => sum + e.amount, 0);
        
        const netProfit = revenue - totalCost;
        const margin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
        const occupancy = (r.soldTickets / r.totalTickets) * 100;

        return {
            id: r.id,
            name: r.name,
            revenue,
            grossRevenue,
            totalCost,
            taxes,
            commissions,
            netProfit,
            margin,
            occupancy,
            avgTicket: r.soldTickets > 0 ? revenue / r.soldTickets : 0,
            partners: r.partners || []
        };
    });
  }, [raffles, sales]);

  // 2. Marketing ROI Data
  const marketingData = useMemo(() => {
      const channels = ['Instagram Ads', 'Facebook Ads', 'Influencers', 'Organic', 'Referral', 'Direct'];
      const data = channels.map(channel => {
          const channelSales = sales.filter(s => s.acquisitionChannel === channel);
          const revenue = channelSales.reduce((sum, s) => sum + s.paidAmount, 0);
          
          // Estimate Costs (Mock logic as we don't have Marketing API)
          // In real app, expenses would have a 'channel' tag
          let cost = 0;
          if (selectedRaffle) {
             const mktExpenses = selectedRaffle.expenses.filter(e => e.category === 'Marketing y Adquisición');
             // Distribute mock cost based on channel for demo
             const totalMkt = mktExpenses.reduce((s,e) => s+e.amount, 0);
             if(channel === 'Instagram Ads') cost = totalMkt * 0.4;
             if(channel === 'Facebook Ads') cost = totalMkt * 0.3;
             if(channel === 'Influencers') cost = totalMkt * 0.2;
             if(channel === 'Organic') cost = 0; // Free?
          }

          const roi = cost > 0 ? ((revenue - cost) / cost) * 100 : 0;
          const cac = channelSales.length > 0 ? cost / channelSales.length : 0;

          return { name: channel, revenue, cost, roi, cac, count: channelSales.length };
      });
      return data.sort((a,b) => b.revenue - a.revenue);
  }, [sales, selectedRaffle]);

  // 3. Cash Flow Data
  const cashFlowData = useMemo(() => {
      if (!selectedRaffle) return [];
      const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
      
      // Projections (Mocked from raffle config or flat curve)
      const projection = selectedRaffle.projectedSalesCurve || [1000, 2000, 5000, 8000, 1000]; 
      
      // Real Sales mapped to months (simplistic mapping)
      const realSales = [0,0,0,0,0];
      sales.filter(s => s.raffleId === selectedRaffle.id).forEach(s => {
          const m = s.saleDate.getMonth(); // 8=Sep, 9=Oct...
          // Adjust index based on start date (assuming Sep start for demo)
          const idx = m - 8; 
          if(idx >= 0 && idx < 5) realSales[idx] += s.paidAmount;
      });

      return months.map((m, i) => ({
          name: m,
          Proyectado: projection[i] || 0,
          Real: realSales[i] || 0,
          Diferencia: (realSales[i] || 0) - (projection[i] || 0)
      }));
  }, [selectedRaffle, sales]);

  // 5. Geo Risk
  const geoRiskData = useMemo(() => {
      const locs: Record<string, {sales: number, fraud: number, count: number}> = {};
      sales.forEach(s => {
          const loc = s.location || 'Desconocido';
          if(!locs[loc]) locs[loc] = { sales: 0, fraud: 0, count: 0};
          locs[loc].sales += s.paidAmount;
          locs[loc].count += 1;
          if(s.paymentStatus === 'Rechazado') locs[loc].fraud += 1;
      });
      return Object.entries(locs).map(([name, d]) => ({
          name,
          sales: d.sales,
          riskScore: (d.fraud / d.count) * 100,
          concentration: (d.sales / sales.reduce((t,x)=>t+x.paidAmount, 0)) * 100
      })).sort((a,b) => b.sales - a.sales);
  }, [sales]);

  // 6. Payment Risk
  const paymentRiskData = useMemo(() => {
      const methods: Record<string, {count: number, volume: number, failures: number}> = {};
      sales.forEach(s => {
          const m = s.paymentMethod || 'Otros';
          if(!methods[m]) methods[m] = { count: 0, volume: 0, failures: 0 };
          methods[m].count++;
          methods[m].volume += s.paidAmount;
          if (s.paymentStatus === 'Rechazado' || s.paymentStatus === 'Vencido') methods[m].failures++;
      });
      return Object.entries(methods).map(([name, d]) => ({
          name,
          volume: d.volume,
          failRate: (d.failures / d.count) * 100,
          avgTicket: d.volume / d.count
      }));
  }, [sales]);


  // 11. Concentration Analysis (Top 10)
  const concentrationData = useMemo(() => {
     const clients: Record<string, number> = {};
     sales.forEach(s => {
         const id = s.participant.idNumber;
         clients[id] = (clients[id] || 0) + s.paidAmount;
     });
     const sortedClients = Object.entries(clients).sort((a,b) => b[1] - a[1]).slice(0, 10);
     const top10Total = sortedClients.reduce((sum, item) => sum + item[1], 0);
     const totalSales = sales.reduce((sum, s) => sum + s.paidAmount, 0);
     
     return {
         topClients: sortedClients,
         top10Share: (top10Total / totalSales) * 100
     };
  }, [sales]);


  const renderTabButton = (id: ReportCategory, label: string, icon: React.ElementType) => {
      const Icon = icon;
      const isActive = activeTab === id;
      return (
        <button 
            onClick={() => setActiveTab(id)}
            className={`flex items-center px-4 py-3 text-sm font-medium transition-all border-b-2 ${isActive ? 'border-brand-purple text-white bg-white/5' : 'border-transparent text-slate-400 hover:text-white'}`}
        >
            <Icon size={16} className={`mr-2 ${isActive ? 'text-brand-purple' : ''}`}/>
            {label}
        </button>
      );
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
            <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Centro de Inteligencia (BI)</h1>
                <p className="text-slate-400 text-sm mt-1">Reportes estratégicos y análisis de riesgo en tiempo real.</p>
            </div>
            <div className="flex items-center bg-slate-900 rounded-lg border border-slate-800 p-1">
                <span className="text-xs font-bold text-slate-500 uppercase px-3 hidden sm:inline">Filtro Global:</span>
                <select 
                    value={selectedRaffleId}
                    onChange={(e) => setSelectedRaffleId(e.target.value)}
                    className="bg-slate-800 text-white text-sm font-medium rounded-md py-1.5 px-3 outline-none border border-transparent focus:border-brand-purple min-w-[200px]"
                >
                    {raffles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
            </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto border-b border-slate-800">
            {renderTabButton('finance', 'Finanzas & Rentabilidad', DollarSign)}
            {renderTabButton('marketing', 'Marketing & Clientes', Users)}
            {renderTabButton('risk', 'Riesgo & Operaciones', ShieldAlert)}
            {renderTabButton('strategy', 'Estrategia & Proyección', Target)}
        </div>

        {/* --- TAB: FINANCE --- */}
        {activeTab === 'finance' && (
            <div className="space-y-8 animate-fade-in">
                {/* Report 1: Master Profitability */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                    <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                         <h3 className="font-bold text-white flex items-center"><DollarSign className="mr-2 text-green-400"/> Reporte Maestro de Rentabilidad</h3>
                         <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400 border border-slate-700">Tiempo Real</span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-400">
                            <thead className="bg-slate-800/50 text-xs uppercase font-bold">
                                <tr>
                                    <th className="px-6 py-3">Rifa / Campaña</th>
                                    <th className="px-6 py-3 text-right">Ingreso Bruto</th>
                                    <th className="px-6 py-3 text-right text-red-400">Costos Totales</th>
                                    <th className="px-6 py-3 text-right text-blue-400">Ganancia Neta</th>
                                    <th className="px-6 py-3 text-center">Margen %</th>
                                    <th className="px-6 py-3 text-center">Ticket Promedio</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {financialData.map(d => (
                                    <tr key={d.id} className="hover:bg-white/5">
                                        <td className="px-6 py-4 font-medium text-white">{d.name}</td>
                                        <td className="px-6 py-4 text-right text-white">${d.revenue.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-right text-red-400">-${d.totalCost.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-right font-bold text-blue-400">${d.netProfit.toLocaleString()}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2 py-1 rounded ${d.margin > 20 ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                                                {d.margin.toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-center">${d.avgTicket.toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Report 3: Cash Flow */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                        <h3 className="font-bold text-white mb-4 flex items-center"><Activity className="mr-2 text-brand-purple"/> Flujo de Caja: Proyección vs Real</h3>
                        <div className="h-[300px]">
                             <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={cashFlowData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12}/>
                                    <YAxis stroke="#94a3b8" fontSize={12}/>
                                    <Tooltip content={<CustomTooltip prefix="$"/>} />
                                    <Legend />
                                    <Line type="monotone" dataKey="Proyectado" stroke="#8E8E93" strokeDasharray="5 5" strokeWidth={2} />
                                    <Line type="monotone" dataKey="Real" stroke="#5CB85C" strokeWidth={3} activeDot={{ r: 8 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Report 7: Investor Share */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                        <h3 className="font-bold text-white mb-4 flex items-center"><Users className="mr-2 text-blue-500"/> Distribución de Ganancias (Socios)</h3>
                        {selectedRaffle?.partners && selectedRaffle.partners.length > 0 ? (
                            <div className="space-y-4">
                                {selectedRaffle.partners.map(p => {
                                    const currentRaffleFinancials = financialData.find(f => f.id === selectedRaffleId);
                                    const netProfit = currentRaffleFinancials?.netProfit || 0;
                                    const partnerShare = (netProfit * p.equityPercentage) / 100;
                                    return (
                                        <div key={p.id} className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-white font-bold">{p.name}</span>
                                                <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded">{p.equityPercentage}% Equity</span>
                                            </div>
                                            <div className="flex justify-between text-sm text-slate-400 mb-1">
                                                <span>Inversión Inicial:</span>
                                                <span>${p.investmentAmount.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-sm font-bold text-green-400">
                                                <span>Retorno Estimado:</span>
                                                <span>${partnerShare > 0 ? partnerShare.toLocaleString() : 0}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                             <div className="h-full flex items-center justify-center text-slate-500">
                                 No hay socios registrados para esta rifa.
                             </div>
                        )}
                    </div>
                </div>
                
                 {/* Report 12: Fiscal & Tax */}
                 <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                     <h3 className="font-bold text-white mb-4 flex items-center"><Landmark className="mr-2 text-slate-400"/> Reporte Fiscal y Obligaciones</h3>
                     <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        {financialData.map(d => (
                            <React.Fragment key={d.id}>
                                <div className="bg-slate-800 p-4 rounded-lg text-center">
                                    <p className="text-xs text-slate-500 uppercase font-bold">Impuestos Estimados</p>
                                    <p className="text-xl text-white font-bold">${d.taxes.toLocaleString()}</p>
                                </div>
                                <div className="bg-slate-800 p-4 rounded-lg text-center">
                                    <p className="text-xs text-slate-500 uppercase font-bold">Comisiones Pasarelas</p>
                                    <p className="text-xl text-white font-bold">${d.commissions.toLocaleString()}</p>
                                </div>
                                <div className="bg-slate-800 p-4 rounded-lg text-center">
                                    <p className="text-xs text-slate-500 uppercase font-bold">Gastos Deducibles</p>
                                    <p className="text-xl text-white font-bold">${(d.totalCost - d.taxes).toLocaleString()}</p>
                                </div>
                                <div className="bg-slate-800 p-4 rounded-lg text-center border border-blue-500/30">
                                    <p className="text-xs text-blue-400 uppercase font-bold">Utilidad Neta Fiscal</p>
                                    <p className="text-xl text-blue-400 font-bold">${(d.revenue - d.totalCost).toLocaleString()}</p>
                                </div>
                            </React.Fragment>
                        ))}
                     </div>
                 </div>
            </div>
        )}

        {/* --- TAB: MARKETING --- */}
        {activeTab === 'marketing' && (
            <div className="space-y-8 animate-fade-in">
                 {/* Report 2: ROI by Channel */}
                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                     <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">
                        <h3 className="font-bold text-white mb-4 flex items-center"><Target className="mr-2 text-red-500"/> Retorno de Inversión (ROI) por Canal</h3>
                        <div className="h-[350px]">
                             <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={marketingData} layout="vertical" margin={{ left: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                    <XAxis type="number" stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `$${val}`}/>
                                    <YAxis type="category" dataKey="name" stroke="#fff" fontSize={12} width={100}/>
                                    <Tooltip content={<CustomTooltip prefix="$"/>} />
                                    <Legend />
                                    <Bar dataKey="revenue" name="Ingresos Generados" fill="#5CB85C" radius={[0, 4, 4, 0]} barSize={20}/>
                                    <Bar dataKey="cost" name="Costo Marketing" fill="#FF5F57" radius={[0, 4, 4, 0]} barSize={20}/>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                     </div>
                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                         <h3 className="font-bold text-white mb-4">Métricas de Eficiencia</h3>
                         <div className="space-y-4">
                             {marketingData.slice(0,5).map((m, i) => (
                                 <div key={i} className="bg-slate-800 p-3 rounded-lg border border-slate-700">
                                     <div className="flex justify-between mb-1">
                                         <span className="text-sm font-bold text-white">{m.name}</span>
                                         <span className={`text-xs font-bold px-2 rounded ${m.roi > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                                             ROI: {m.roi.toFixed(0)}%
                                         </span>
                                     </div>
                                     <div className="flex justify-between text-xs text-slate-400">
                                         <span>CAC (Costo/Cliente):</span>
                                         <span className="text-white">${m.cac.toFixed(2)}</span>
                                     </div>
                                 </div>
                             ))}
                         </div>
                     </div>
                 </div>

                 {/* Report 10: Cohorts & LTV (Visual Mock) */}
                 <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                     <h3 className="font-bold text-white mb-4 flex items-center"><Users className="mr-2 text-purple-400"/> Valor de Vida del Cliente (LTV) & Cohortes</h3>
                     <div className="h-[250px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={cashFlowData}> {/* Using cashflow data structure for demo shape */}
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="name" stroke="#94a3b8" />
                                <YAxis stroke="#94a3b8" />
                                <Tooltip />
                                <Area type="monotone" dataKey="Real" name="LTV Promedio Acumulado" stroke="#AF52DE" fill="#AF52DE" fillOpacity={0.2} />
                            </AreaChart>
                        </ResponsiveContainer>
                     </div>
                     <p className="text-xs text-slate-500 mt-2 text-center">Gráfica: Crecimiento del valor del cliente promedio a lo largo de los meses.</p>
                 </div>

                 {/* Report 11: Concentration */}
                 <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                     <h3 className="font-bold text-white mb-4 flex items-center"><AlertCircle className="mr-2 text-yellow-500"/> Riesgo de Concentración (Top 10 Clientes)</h3>
                     <div className="flex items-center justify-between mb-6">
                         <div>
                             <p className="text-slate-400 text-xs uppercase">Dependencia del Top 10</p>
                             <p className="text-2xl font-bold text-white">{concentrationData.top10Share.toFixed(1)}%</p>
                         </div>
                         <div className="h-2 flex-1 mx-6 bg-slate-800 rounded-full overflow-hidden">
                             <div className={`h-full ${concentrationData.top10Share > 20 ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${concentrationData.top10Share}%`}}></div>
                         </div>
                         <div className={`text-xs px-3 py-1 rounded border ${concentrationData.top10Share > 20 ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-green-500/10 border-green-500/30 text-green-400'}`}>
                             {concentrationData.top10Share > 20 ? 'ALTO RIESGO' : 'BAJO RIESGO'}
                         </div>
                     </div>
                 </div>
            </div>
        )}

        {/* --- TAB: RISK --- */}
        {activeTab === 'risk' && (
            <div className="space-y-8 animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Report 5: Geo Risk */}
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                        <h3 className="font-bold text-white mb-4 flex items-center"><MapIcon className="mr-2 text-blue-400"/> Riesgo por Zona Geográfica</h3>
                        <div className="overflow-y-auto max-h-[300px]">
                            <table className="w-full text-sm text-left text-slate-400">
                                <thead className="bg-slate-800 text-xs uppercase sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2">Zona</th>
                                        <th className="px-4 py-2 text-right">Ventas</th>
                                        <th className="px-4 py-2 text-center">Riesgo Fraude</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {geoRiskData.map((d, i) => (
                                        <tr key={i}>
                                            <td className="px-4 py-3 text-white font-medium">{d.name}</td>
                                            <td className="px-4 py-3 text-right">${d.sales.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-center">
                                                <div className="w-full bg-slate-800 rounded-full h-1.5 mb-1">
                                                    <div className={`h-1.5 rounded-full ${d.riskScore > 5 ? 'bg-red-500' : 'bg-green-500'}`} style={{width: `${d.riskScore * 5}%`}}></div>
                                                </div>
                                                <span className="text-[10px]">{d.riskScore.toFixed(1)}%</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                     {/* Report 6: Payment Risk */}
                     <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                        <h3 className="font-bold text-white mb-4 flex items-center"><CreditCard className="mr-2 text-orange-400"/> Riesgo por Método de Pago</h3>
                        <div className="h-[300px]">
                             <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                    <CartesianGrid />
                                    <XAxis type="number" dataKey="volume" name="Volumen ($)" stroke="#94a3b8" tickFormatter={(val)=>`$${val/1000}k`}/>
                                    <YAxis type="number" dataKey="failRate" name="Fallo (%)" stroke="#94a3b8"/>
                                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={({active, payload}) => {
                                        if(active && payload && payload.length) {
                                            return (
                                                <div className="bg-slate-900 p-2 border border-slate-700 rounded text-xs">
                                                    <p className="text-white font-bold">{payload[0].payload.name}</p>
                                                    <p className="text-slate-400">Vol: ${payload[0].value}</p>
                                                    <p className="text-red-400">Fail: {payload[1].value}%</p>
                                                </div>
                                            )
                                        }
                                        return null;
                                    }}/>
                                    <Scatter name="Métodos" data={paymentRiskData} fill="#FFBD2E" />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                        <p className="text-xs text-slate-500 text-center">Eje X: Volumen Transaccional | Eje Y: Tasa de Fallo/Fraude</p>
                    </div>
                </div>

                {/* Report 8: Contingencies */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h3 className="font-bold text-white mb-4 flex items-center"><ShieldAlert className="mr-2 text-slate-300"/> Gastos Fortuitos y Fugas</h3>
                    <div className="flex items-center justify-between bg-red-900/10 border border-red-900/30 p-4 rounded-lg">
                        <div>
                            <p className="text-red-400 font-bold">Total Gastos No Planificados</p>
                            <p className="text-xs text-red-400/70">Categoría: Fondo Contingencia + Otros</p>
                        </div>
                        <p className="text-2xl font-bold text-white">
                            ${(selectedRaffle?.expenses.filter(e => ['Fondo de Contingencia', 'Otros'].includes(e.category)).reduce((s,e)=>s+e.amount,0) || 0).toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>
        )}

        {/* --- TAB: STRATEGY --- */}
        {activeTab === 'strategy' && (
            <div className="space-y-8 animate-fade-in">
                 {/* Report 4: Break-even Simulator */}
                 <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <div className="flex flex-col md:flex-row justify-between items-start mb-6">
                         <div>
                             <h3 className="font-bold text-white flex items-center"><Calculator className="mr-2 text-brand-purple"/> Simulador de Punto de Equilibrio</h3>
                             <p className="text-xs text-slate-400 mt-1">Ajuste las variables para recalcular la viabilidad.</p>
                         </div>
                         <div className="bg-slate-800 p-4 rounded-lg flex gap-6">
                             <div>
                                 <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Precio Ticket</label>
                                 <input 
                                    type="range" min="5" max="100" step="1" 
                                    value={breakEvenPrice} 
                                    onChange={e => setBreakEvenPrice(Number(e.target.value))}
                                    className="w-32 accent-brand-purple"
                                 />
                                 <div className="text-white font-bold text-center">${breakEvenPrice}</div>
                             </div>
                             <div>
                                 <label className="text-[10px] uppercase font-bold text-slate-500 block mb-1">% Ocupación</label>
                                 <input 
                                    type="range" min="10" max="100" step="5" 
                                    value={scenarioOccupancy} 
                                    onChange={e => setScenarioOccupancy(Number(e.target.value))}
                                    className="w-32 accent-blue-500"
                                 />
                                 <div className="text-white font-bold text-center">{scenarioOccupancy}%</div>
                             </div>
                         </div>
                    </div>

                    <div className="bg-black/20 rounded-xl p-6 border border-slate-800">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                            <div>
                                <p className="text-xs text-slate-500 uppercase">Ingresos Proyectados</p>
                                <p className="text-2xl font-bold text-white mt-1">
                                    ${(selectedRaffle ? (selectedRaffle.totalTickets * (scenarioOccupancy/100) * breakEvenPrice) : 0).toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase">Costos Fijos (Reales)</p>
                                <p className="text-2xl font-bold text-red-400 mt-1">
                                    -${(selectedRaffle?.expenses.reduce((s,e)=>s+e.amount,0) || 0).toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase">Ganancia Estimada</p>
                                <p className={`text-4xl font-bold mt-1 ${(selectedRaffle && (selectedRaffle.totalTickets * (scenarioOccupancy/100) * breakEvenPrice) - (selectedRaffle.expenses.reduce((s,e)=>s+e.amount,0))) > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    ${(selectedRaffle ? (selectedRaffle.totalTickets * (scenarioOccupancy/100) * breakEvenPrice) - (selectedRaffle.expenses.reduce((s,e)=>s+e.amount,0)) : 0).toLocaleString()}
                                </p>
                            </div>
                        </div>
                    </div>
                 </div>

                 {/* Report 9: Scenarios */}
                 <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                     <h3 className="font-bold text-white mb-4 flex items-center"><FileBarChart className="mr-2 text-gray-400"/> Proyección de Escenarios (Optimista / Base / Pesimista)</h3>
                     <div className="grid grid-cols-3 gap-4">
                         {['Pesimista (40%)', 'Base (70%)', 'Optimista (95%)'].map((label, idx) => {
                             const percent = idx === 0 ? 0.4 : idx === 1 ? 0.7 : 0.95;
                             const totalCost = selectedRaffle?.expenses.reduce((s,e)=>s+e.amount,0) || 0;
                             const revenue = selectedRaffle ? selectedRaffle.totalTickets * selectedRaffle.ticketPrice * percent : 0;
                             const profit = revenue - totalCost;
                             return (
                                 <div key={idx} className={`p-4 rounded-lg border ${idx===1 ? 'bg-slate-800 border-slate-600' : 'bg-slate-900 border-slate-800'}`}>
                                     <p className="text-sm font-bold text-white mb-2">{label}</p>
                                     <div className="space-y-1 text-xs">
                                         <div className="flex justify-between text-slate-400"><span>Ingresos:</span> <span>${revenue.toLocaleString()}</span></div>
                                         <div className="flex justify-between text-slate-400"><span>Costos:</span> <span>-${totalCost.toLocaleString()}</span></div>
                                         <div className={`flex justify-between font-bold pt-2 border-t border-slate-700 ${profit > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                             <span>Neto:</span> <span>${profit.toLocaleString()}</span>
                                         </div>
                                     </div>
                                 </div>
                             );
                         })}
                     </div>
                 </div>
            </div>
        )}
    </div>
  );
};

export default ReportsManager;
