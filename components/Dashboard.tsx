
import React, { useMemo } from 'react';
import { DollarSign, Ticket, Users, TrendingUp, AlertTriangle, CheckCircle2, Activity, ArrowRight, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import KPICard from './KPICard';
import RafflesTable from './RafflesTable';
import SalesTable from './SalesTable';
import { Raffle, Sale, PaymentStatus } from '../types';

interface DashboardProps {
  raffles: Raffle[];
  sales: Sale[];
  onSellTicket: (raffle: Raffle) => void;
  onCompletePayment: (sale: Sale) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ raffles, sales, onSellTicket, onCompletePayment }) => {
  
  // --- KPI Calculation ---
  const kpiData = useMemo(() => {
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.paidAmount, 0);
    const totalTicketsSold = sales.reduce((sum, sale) => sum + sale.ticketCount, 0);
    const uniqueParticipants = new Set(sales.map(s => s.participant.id)).size;
    const accountsReceivable = sales.filter(s => s.paymentStatus === PaymentStatus.Pending || s.paymentStatus === PaymentStatus.Overdue).reduce((sum, sale) => sum + (sale.totalAmount - sale.paidAmount), 0);

    return [
      { title: 'Ingresos Totales', value: `$${totalRevenue.toLocaleString('en-US')}`, icon: DollarSign, change: '+12.5%' },
      { title: 'Tickets Vendidos', value: totalTicketsSold.toString(), icon: Ticket, change: '+8.2%' },
      { title: 'Cuentas por Cobrar', value: `$${accountsReceivable.toLocaleString('en-US')}`, icon: TrendingUp, change: '-2.1%' },
      { title: 'Participantes Activos', value: uniqueParticipants.toString(), icon: Users, change: '+5' },
    ];
  }, [sales]);

  // --- Chart Data Calculation (Last 7 Days) ---
  const weeklySalesData = useMemo(() => {
      const days = [];
      const today = new Date();
      
      // Generate last 7 days (including today)
      for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(today.getDate() - i);
          // Set to midnight for comparison
          d.setHours(0,0,0,0);
          
          const dayLabel = d.toLocaleDateString('es-VE', { weekday: 'short' }); // 'lun', 'mar'...
          
          // Sum sales for this day
          const dailyTotal = sales
            .filter(s => {
                const sDate = new Date(s.saleDate);
                sDate.setHours(0,0,0,0);
                return sDate.getTime() === d.getTime();
            })
            .reduce((sum, s) => sum + s.paidAmount, 0);

          days.push({ name: dayLabel.charAt(0).toUpperCase() + dayLabel.slice(1), sales: dailyTotal });
      }
      return days;
  }, [sales]);

  // --- SAP Style Data Preparations ---
  
  // 1. Recent Activity Feed (Last 5 sales)
  const recentActivity = useMemo(() => {
      return [...sales].sort((a, b) => b.saleDate.getTime() - a.saleDate.getTime()).slice(0, 5);
  }, [sales]);

  // 2. Exception List (Top 5 Highest Debts/Overdue)
  const priorityCollection = useMemo(() => {
      return sales
        .filter(s => s.paymentStatus === PaymentStatus.Overdue || s.paymentStatus === PaymentStatus.Pending)
        .map(s => ({
            ...s,
            debt: s.totalAmount - s.paidAmount
        }))
        .sort((a, b) => b.debt - a.debt) // Sort by highest debt
        .slice(0, 5);
  }, [sales]);

  // 3. Operational Efficiency (Active Raffles Snapshot)
  const activeRafflesSnapshot = useMemo(() => {
      return raffles.filter(r => new Date(r.drawDate) > new Date()).map(r => ({
          ...r,
          progress: (r.soldTickets / r.totalTickets) * 100,
          revenue: sales.filter(s => s.raffleId === r.id).reduce((sum, s) => sum + s.paidAmount, 0)
      }));
  }, [raffles, sales]);

  return (
    <div className="space-y-6 pb-10 animate-fade-in">
      
      {/* KPI Section - Top Anchor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <KPICard key={index} {...kpi} />
        ))}
      </div>

      {/* --- SAP S/4HANA Style Operational Summary (Compact) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Real-Time Activity Stream */}
          <div className="glass-panel rounded-xl overflow-hidden border border-slate-700/50 flex flex-col h-full">
              <div className="px-4 py-3 border-b border-slate-700/50 bg-slate-800/30 flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white flex items-center uppercase tracking-wide">
                      <Activity size={14} className="mr-2 text-brand-purple"/> Actividad Reciente
                  </h3>
                  <span className="text-[10px] bg-brand-purple/10 text-brand-purple px-2 py-0.5 rounded-full border border-brand-purple/20">Live</span>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[250px]">
                  <ul className="divide-y divide-slate-700/30">
                      {recentActivity.map(sale => (
                          <li key={sale.id} className="px-4 py-3 hover:bg-white/5 transition-colors flex justify-between items-center">
                              <div className="flex items-center">
                                  <div className={`h-2 w-2 rounded-full mr-3 ${sale.paymentStatus === PaymentStatus.Paid ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                                  <div>
                                      <p className="text-sm font-medium text-white leading-none">{sale.participant.name} {sale.participant.lastName}</p>
                                      <p className="text-[10px] text-slate-400 mt-1">{sale.raffleName}</p>
                                  </div>
                              </div>
                              <div className="text-right">
                                  <p className="text-sm font-bold text-white font-mono">+${sale.paidAmount}</p>
                                  <p className="text-[10px] text-slate-500">{new Date(sale.saleDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                              </div>
                          </li>
                      ))}
                      {recentActivity.length === 0 && <li className="p-4 text-center text-xs text-slate-500">Sin actividad reciente.</li>}
                  </ul>
              </div>
          </div>

          {/* Card 2: Priority Exceptions (Debt) */}
          <div className="glass-panel rounded-xl overflow-hidden border border-slate-700/50 flex flex-col h-full">
              <div className="px-4 py-3 border-b border-slate-700/50 bg-slate-800/30 flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white flex items-center uppercase tracking-wide">
                      <AlertTriangle size={14} className="mr-2 text-red-400"/> Gestión de Cobranza
                  </h3>
                  <span className="text-[10px] text-slate-400">Top 5 Prioridad</span>
              </div>
              <div className="flex-1 overflow-y-auto max-h-[250px]">
                   <table className="w-full text-left text-xs">
                       <thead className="text-slate-500 bg-slate-800/20">
                           <tr>
                               <th className="px-4 py-2 font-medium">Cliente</th>
                               <th className="px-4 py-2 font-medium text-right">Deuda</th>
                               <th className="px-4 py-2 font-medium text-center">Acción</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-slate-700/30">
                           {priorityCollection.map(sale => (
                               <tr key={sale.id} className="hover:bg-white/5 transition-colors group">
                                   <td className="px-4 py-2.5 text-slate-300">
                                       <span className="block text-white font-medium">{sale.participant.name}</span>
                                       <span className="text-[10px] opacity-60">{sale.operationId}</span>
                                   </td>
                                   <td className="px-4 py-2.5 text-right text-red-400 font-mono font-bold">
                                       ${sale.debt.toFixed(2)}
                                   </td>
                                   <td className="px-4 py-2.5 text-center">
                                       <button 
                                            onClick={() => onCompletePayment(sale)}
                                            className="p-1 rounded bg-slate-700 hover:bg-green-600 text-slate-300 hover:text-white transition-colors"
                                            title="Registrar Pago"
                                       >
                                           <CheckCircle2 size={12}/>
                                       </button>
                                   </td>
                               </tr>
                           ))}
                           {priorityCollection.length === 0 && (
                               <tr><td colSpan={3} className="p-4 text-center text-slate-500">No hay cuentas por cobrar críticas.</td></tr>
                           )}
                       </tbody>
                   </table>
              </div>
          </div>

          {/* Card 3: Operational Snapshot (Raffles) */}
          <div className="glass-panel rounded-xl overflow-hidden border border-slate-700/50 flex flex-col h-full">
              <div className="px-4 py-3 border-b border-slate-700/50 bg-slate-800/30 flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white flex items-center uppercase tracking-wide">
                      <Ticket size={14} className="mr-2 text-blue-400"/> Snapshot de Campañas
                  </h3>
                  <span className="text-[10px] text-slate-400">Activas: {activeRafflesSnapshot.length}</span>
              </div>
              <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[250px]">
                  {activeRafflesSnapshot.map(r => (
                      <div key={r.id} className="group">
                          <div className="flex justify-between items-end mb-1">
                              <div>
                                  <p className="text-sm font-medium text-white truncate max-w-[150px]">{r.name}</p>
                                  <p className="text-[10px] text-slate-400">Meta: ${r.totalTickets * r.ticketPrice}</p>
                              </div>
                              <div className="text-right">
                                  <p className="text-xs font-bold text-green-400">${r.revenue.toLocaleString()}</p>
                                  <p className="text-[10px] text-slate-500">{r.progress.toFixed(1)}% Vendido</p>
                              </div>
                          </div>
                          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-soft-blue h-full rounded-full transition-all duration-500 group-hover:bg-brand-purple" 
                                style={{ width: `${r.progress}%` }}
                              ></div>
                          </div>
                      </div>
                  ))}
                  {activeRafflesSnapshot.length === 0 && (
                      <div className="h-full flex items-center justify-center text-xs text-slate-500">
                          No hay rifas activas en este momento.
                      </div>
                  )}
              </div>
              <div className="p-2 bg-slate-800/30 border-t border-slate-700/50 text-center">
                    <button 
                        onClick={() => { /* Navigation handled by parent logic normally */ }}
                        className="text-[10px] text-blue-400 hover:text-white flex items-center justify-center w-full py-1 transition-colors"
                    >
                        Ver Reporte Detallado <ArrowRight size={10} className="ml-1"/>
                    </button>
              </div>
          </div>

      </div>

      {/* --- Weekly Sales Bar Chart --- */}
      <div className="glass-panel p-6 rounded-xl border border-slate-700/50">
          <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white flex items-center">
                  <BarChart3 className="mr-2 text-brand-purple" size={20} />
                  Ventas Diarias (Última Semana)
              </h3>
          </div>
          <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklySalesData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis 
                          dataKey="name" 
                          stroke="#94a3b8" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false}
                      />
                      <YAxis 
                          stroke="#94a3b8" 
                          fontSize={12} 
                          tickLine={false} 
                          axisLine={false}
                          tickFormatter={(value) => `$${value}`}
                      />
                      <Tooltip 
                          cursor={{ fill: '#ffffff05' }}
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#fff', borderRadius: '8px' }}
                          itemStyle={{ color: '#fff' }}
                          formatter={(value: number) => [`$${value.toLocaleString()}`, 'Ingresos']}
                      />
                      <Bar 
                          dataKey="sales" 
                          fill="#AF52DE" 
                          radius={[4, 4, 0, 0]} 
                          barSize={40}
                          activeBar={{ fill: '#5A95E5' }}
                      />
                  </BarChart>
              </ResponsiveContainer>
          </div>
      </div>

      {/* Main Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <RafflesTable raffles={raffles} sales={sales} onSellTicket={onSellTicket} />
        </div>
        <div className="lg:col-span-1 h-full">
            <SalesTable sales={sales} title="Abonos por Vencer" filter={PaymentStatus.Pending} onCompletePayment={onCompletePayment}/>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
