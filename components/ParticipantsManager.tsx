
import React, { useMemo, useState, useEffect } from 'react';
import { Sale, Participant, PaymentStatus, AcquisitionChannel } from '../types';
import { Search, User, Phone, Trophy, AlertCircle, Eye, Download, Filter, Wallet, Calendar, SlidersHorizontal, Ticket, CreditCard, ChevronDown, Globe } from 'lucide-react';
import ParticipantDetailModal from './ParticipantDetailModal';

interface ParticipantsManagerProps {
  sales: Sale[];
}

// Extended interface
interface ParticipantProfile extends Participant {
  totalTicketsBought: number;
  totalSpent: number;
  totalDebt: number;
  lastPurchaseDate: Date;
  participatedRaffles: number;
  salesHistory: Sale[];
  status: 'VIP' | 'Regular' | 'Deudor' | 'Nuevo';
}

type SortOption = 'recent' | 'spent' | 'tickets' | 'debt';
const STORAGE_KEY = 'raffle_sys_participants_state_v2';

const ACQUISITION_CHANNELS: AcquisitionChannel[] = ['Instagram Ads', 'Facebook Ads', 'Influencers', 'Organic', 'Referral', 'Direct'];

const ParticipantsManager: React.FC<ParticipantsManagerProps> = ({ sales }) => {
  const getInitialState = () => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            return {
                searchTerm: parsed.searchTerm || '',
                statusFilter: parsed.statusFilter || 'Todos',
                dateRange: parsed.dateRange || { start: '', end: '' },
                sortBy: parsed.sortBy || 'recent',
                ticketRange: parsed.ticketRange || { min: '', max: '' },
                spentRange: parsed.spentRange || { min: '', max: '' },
                selectedRaffleId: parsed.selectedRaffleId || '',
                paymentStatusFilter: parsed.paymentStatusFilter || '',
                channelFilter: parsed.channelFilter || '',
                showAdvancedFilters: parsed.showAdvancedFilters || false,
            };
        }
    } catch (e) {
        console.error(e);
    }
    return {
        searchTerm: '', statusFilter: 'Todos', dateRange: { start: '', end: '' },
        sortBy: 'recent' as SortOption, ticketRange: { min: '', max: '' },
        spentRange: { min: '', max: '' }, selectedRaffleId: '', paymentStatusFilter: '',
        channelFilter: '',
        showAdvancedFilters: false,
    };
  };

  const [state, setState] = useState(getInitialState);
  const [selectedParticipant, setSelectedParticipant] = useState<ParticipantProfile | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }, [state]);

  // Helpers to update state cleanly
  const updateState = (key: keyof typeof state, value: any) => setState(prev => ({ ...prev, [key]: value }));

  const uniqueRaffles = useMemo(() => {
      const map = new Map();
      sales.forEach(s => !map.has(s.raffleId) && map.set(s.raffleId, s.raffleName));
      return Array.from(map.entries());
  }, [sales]);

  const participants = useMemo(() => {
    const profiles: { [key: string]: ParticipantProfile } = {};
    sales.forEach((sale) => {
      const key = sale.participant.idNumber || sale.participant.id;
      if (!profiles[key]) {
        profiles[key] = {
          ...sale.participant, totalTicketsBought: 0, totalSpent: 0, totalDebt: 0,
          lastPurchaseDate: sale.saleDate, participatedRaffles: 0, salesHistory: [], status: 'Nuevo',
        };
      }
      const p = profiles[key];
      p.totalTicketsBought += sale.ticketCount;
      p.totalSpent += sale.paidAmount;
      p.salesHistory.push(sale);
      if (sale.saleDate > p.lastPurchaseDate) p.lastPurchaseDate = sale.saleDate;
      if (sale.paymentStatus === PaymentStatus.Pending || sale.paymentStatus === PaymentStatus.Overdue) {
        p.totalDebt += (sale.totalAmount - sale.paidAmount);
      }
    });
    return Object.values(profiles).map(p => {
      if (p.totalDebt > 0) p.status = 'Deudor';
      else if (p.totalTicketsBought >= 30) p.status = 'VIP';
      else if (p.salesHistory.length > 1) p.status = 'Regular';
      else p.status = 'Nuevo';
      return p;
    });
  }, [sales]);

  const filteredParticipants = useMemo(() => {
    let result = participants.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
            p.lastName.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
            p.idNumber.includes(state.searchTerm) || p.phone.includes(state.searchTerm);
        const matchesStatus = state.statusFilter === 'Todos' || (state.statusFilter === 'Deudores' ? p.totalDebt > 0 : p.status === state.statusFilter);
        
        // Date Check
        let matchesDate = true;
        if (state.dateRange.start) {
            const startDate = new Date(state.dateRange.start);
            // Reset time to start of day
            startDate.setHours(0,0,0,0);
            if (p.lastPurchaseDate < startDate) matchesDate = false;
        }
        if (state.dateRange.end) {
            const endDate = new Date(state.dateRange.end);
            // Set time to end of day
            endDate.setHours(23,59,59,999);
            if (p.lastPurchaseDate > endDate) matchesDate = false;
        }
        
        // Advanced Checks
        let matchesAdv = true;
        if (state.ticketRange.min && p.totalTicketsBought < Number(state.ticketRange.min)) matchesAdv = false;
        if (state.ticketRange.max && p.totalTicketsBought > Number(state.ticketRange.max)) matchesAdv = false;
        if (state.spentRange.min && p.totalSpent < Number(state.spentRange.min)) matchesAdv = false;
        if (state.spentRange.max && p.totalSpent > Number(state.spentRange.max)) matchesAdv = false;
        if (state.selectedRaffleId && !p.salesHistory.some(s => s.raffleId === state.selectedRaffleId)) matchesAdv = false;
        if (state.paymentStatusFilter && !p.salesHistory.some(s => s.paymentStatus === state.paymentStatusFilter)) matchesAdv = false;
        if (state.channelFilter && !p.salesHistory.some(s => s.acquisitionChannel === state.channelFilter)) matchesAdv = false;

        return matchesSearch && matchesStatus && matchesDate && matchesAdv;
    });

    result.sort((a, b) => {
        if (state.sortBy === 'spent') return b.totalSpent - a.totalSpent;
        if (state.sortBy === 'tickets') return b.totalTicketsBought - a.totalTicketsBought;
        if (state.sortBy === 'debt') return b.totalDebt - a.totalDebt;
        return b.lastPurchaseDate.getTime() - a.lastPurchaseDate.getTime();
    });
    return result;
  }, [participants, state]);

  const stats = useMemo(() => ({
    totalClients: participants.length,
    totalDebtors: participants.filter(p => p.totalDebt > 0).length,
    totalDebtAmount: participants.reduce((sum, p) => sum + p.totalDebt, 0),
    vipClients: participants.filter(p => p.status === 'VIP').length,
    totalRevenue: participants.reduce((sum, p) => sum + p.totalSpent, 0),
  }), [participants]);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* --- CRM Header --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">Participantes</h1>
            <p className="text-soft-gray text-sm mt-1 font-medium">Base de datos centralizada de clientes</p>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
            <button className="flex-1 md:flex-none justify-center glass-panel px-4 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/10 transition-colors flex items-center">
                <Download size={16} className="mr-2"/> Exportar
            </button>
            <button className="flex-1 md:flex-none justify-center bg-soft-blue hover:bg-blue-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-glow transition-all transform hover:scale-105">
                + Nuevo Cliente
            </button>
        </div>
      </div>

      {/* --- Executive Stats Cards --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {[
            { label: 'Clientes Totales', val: stats.totalClients, icon: User, col: 'text-soft-blue', bg: 'bg-soft-blue/10' },
            { label: 'Recaudación Global', val: `$${stats.totalRevenue.toLocaleString()}`, icon: Wallet, col: 'text-soft-green', bg: 'bg-soft-green/10' },
            { label: 'Cartera Vencida', val: `$${stats.totalDebtAmount.toLocaleString()}`, icon: AlertCircle, col: 'text-soft-red', bg: 'bg-soft-red/10' },
            { label: 'Clientes VIP', val: stats.vipClients, icon: Trophy, col: 'text-soft-purple', bg: 'bg-soft-purple/10' }
        ].map((kpi, idx) => (
            <div key={idx} className="glass-panel p-5 rounded-3xl flex items-center justify-between group hover:bg-white/5 transition-colors">
                <div>
                    <p className="text-xs font-bold text-soft-gray uppercase tracking-wider mb-1">{kpi.label}</p>
                    <p className={`text-2xl font-bold ${kpi.col}`}>{kpi.val}</p>
                </div>
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${kpi.bg} ${kpi.col} group-hover:scale-110 transition-transform`}>
                    <kpi.icon size={24} />
                </div>
            </div>
        ))}
      </div>

      {/* --- Control Bar (Filter & Search) --- */}
      <div className="glass-panel p-2 rounded-2xl flex flex-col xl:flex-row justify-between items-center gap-4 sticky top-4 z-30 shadow-2xl backdrop-blur-xl">
         <div className="flex items-center bg-[#000000]/40 rounded-xl p-1 overflow-x-auto no-scrollbar w-full xl:w-auto">
            {['Todos', 'VIP', 'Deudores', 'Nuevo'].map(st => (
                <button
                    key={st}
                    onClick={() => updateState('statusFilter', st)}
                    className={`px-5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                        state.statusFilter === st ? 'bg-soft-card text-white shadow-lg' : 'text-soft-gray hover:text-white'
                    }`}
                >
                    {st}
                </button>
            ))}
         </div>
         
         <div className="flex items-center gap-3 w-full xl:w-auto px-2 overflow-x-auto no-scrollbar">
             
             {/* Raffle Filter - Main Bar */}
             <div className="relative w-full md:w-48 min-w-[150px]">
                 <select 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-3 pr-8 text-sm text-white focus:outline-none focus:border-soft-blue appearance-none cursor-pointer transition-colors hover:bg-white/10"
                    value={state.selectedRaffleId}
                    onChange={e => updateState('selectedRaffleId', e.target.value)}
                 >
                    <option value="">Todas las Rifas</option>
                    {uniqueRaffles.map(([id, name]) => (
                        <option key={id} value={id}>{name}</option>
                    ))}
                 </select>
                 <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-gray pointer-events-none"/>
             </div>

             {/* Payment Status Filter - Main Bar */}
             <div className="relative w-full md:w-40 min-w-[140px]">
                 <select 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-3 pr-8 text-sm text-white focus:outline-none focus:border-soft-blue appearance-none cursor-pointer transition-colors hover:bg-white/10"
                    value={state.paymentStatusFilter}
                    onChange={e => updateState('paymentStatusFilter', e.target.value)}
                 >
                    <option value="">Estado Pago</option>
                    <option value={PaymentStatus.Paid}>Pagado</option>
                    <option value={PaymentStatus.Pending}>Abonado</option>
                    <option value={PaymentStatus.Overdue}>Vencido</option>
                 </select>
                 <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-gray pointer-events-none"/>
             </div>

             <div className="relative flex-1 xl:w-60 min-w-[200px]">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-soft-gray h-4 w-4"/>
                 <input 
                    type="text" 
                    placeholder="Buscar..." 
                    value={state.searchTerm}
                    onChange={e => updateState('searchTerm', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-soft-blue transition-colors"
                 />
             </div>
             <button 
                onClick={() => updateState('showAdvancedFilters', !state.showAdvancedFilters)}
                className={`p-2.5 rounded-xl border transition-all shrink-0 ${state.showAdvancedFilters ? 'bg-soft-blue text-white border-soft-blue' : 'bg-white/5 text-soft-gray border-white/10 hover:bg-white/10'}`}
             >
                 <SlidersHorizontal size={20} />
             </button>
         </div>
      </div>

      {/* Collapsible Advanced Filters */}
      <div className={`transition-all duration-500 ease-in-out overflow-hidden ${state.showAdvancedFilters ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-4 border border-white/5">
              {/* Date Range Filter */}
              <div>
                  <label className="text-xs font-bold text-soft-gray uppercase mb-2 block flex items-center"><Calendar size={12} className="mr-1"/> Última Compra</label>
                  <div className="flex gap-2">
                      <input 
                          type="date" 
                          className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue [color-scheme:dark]" 
                          value={state.dateRange.start}
                          onChange={e => updateState('dateRange', {...state.dateRange, start: e.target.value})} 
                      />
                      <input 
                          type="date" 
                          className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue [color-scheme:dark]" 
                          value={state.dateRange.end}
                          onChange={e => updateState('dateRange', {...state.dateRange, end: e.target.value})} 
                      />
                  </div>
              </div>

              {/* Spent Range Filter */}
              <div>
                  <label className="text-xs font-bold text-soft-gray uppercase mb-2 block flex items-center"><Wallet size={12} className="mr-1"/> Rango Gastado ($)</label>
                  <div className="flex gap-2">
                      <input type="number" placeholder="Min" className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue" value={state.spentRange.min} onChange={e => updateState('spentRange', {...state.spentRange, min: e.target.value})} />
                      <input type="number" placeholder="Max" className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue" value={state.spentRange.max} onChange={e => updateState('spentRange', {...state.spentRange, max: e.target.value})} />
                  </div>
              </div>

              {/* Ticket Range Filter */}
              <div>
                  <label className="text-xs font-bold text-soft-gray uppercase mb-2 block flex items-center"><Ticket size={12} className="mr-1"/> Cantidad Tickets</label>
                  <div className="flex gap-2">
                      <input type="number" placeholder="Min" className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue" value={state.ticketRange.min} onChange={e => updateState('ticketRange', {...state.ticketRange, min: e.target.value})} />
                      <input type="number" placeholder="Max" className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue" value={state.ticketRange.max} onChange={e => updateState('ticketRange', {...state.ticketRange, max: e.target.value})} />
                  </div>
              </div>

              {/* Acquisition Channel Filter */}
              <div>
                  <label className="text-xs font-bold text-soft-gray uppercase mb-2 block flex items-center"><Globe size={12} className="mr-1"/> Canal Adquisición</label>
                  <div className="relative w-full">
                       <select 
                            className="w-full bg-white/5 rounded-lg pl-2 pr-6 py-2 text-xs text-white outline-none border border-white/10 focus:border-soft-blue appearance-none"
                            value={state.channelFilter}
                            onChange={e => updateState('channelFilter', e.target.value)}
                        >
                            <option value="">Todos los Canales</option>
                            {ACQUISITION_CHANNELS.map(channel => (
                                <option key={channel} value={channel}>{channel}</option>
                            ))}
                        </select>
                        <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-soft-gray pointer-events-none"/>
                   </div>
              </div>
          </div>
      </div>

      {/* --- Premium Table --- */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
                <thead className="bg-white/5 text-xs font-bold text-soft-gray uppercase tracking-wider">
                    <tr>
                        <th className="px-8 py-5">Participante</th>
                        <th className="px-6 py-5">Contacto</th>
                        <th className="px-6 py-5 text-center">Estadísticas</th>
                        <th className="px-6 py-5 text-right">Total Gastado</th>
                        <th className="px-6 py-5 text-center">Estado</th>
                        <th className="px-6 py-5 text-right">Acción</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                    {filteredParticipants.map(p => (
                        <tr key={p.id} className={`hover:bg-white/5 transition-colors group ${p.status === 'Deudor' ? 'bg-red-900/10 border-2 border-red-500/30' : ''}`}>
                            <td className="px-8 py-4">
                                <div className="flex items-center">
                                    <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-900 border border-white/10 flex items-center justify-center text-lg font-bold text-white shadow-lg">
                                        {p.name.charAt(0)}
                                    </div>
                                    <div className="ml-4">
                                        <div className="font-bold text-white text-base">{p.name} {p.lastName}</div>
                                        <div className="text-soft-gray text-xs mt-0.5">{p.idNumber}</div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center text-gray-300 mb-1"><Phone size={12} className="mr-2 opacity-50"/> {p.phone}</div>
                                {p.email && <div className="flex items-center text-gray-500 text-xs"><div className="w-3 mr-2"/> {p.email}</div>}
                            </td>
                            <td className="px-6 py-4 text-center">
                                <div className="inline-flex items-center bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                                    <Ticket size={12} className="text-soft-purple mr-2"/>
                                    <span className="font-mono font-bold text-white">{p.totalTicketsBought}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <span className="text-white font-bold text-base">${p.totalSpent.toFixed(2)}</span>
                            </td>
                            <td className="px-6 py-4 text-center">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${
                                    p.status === 'VIP' ? 'bg-soft-purple/10 border-soft-purple/20 text-soft-purple' :
                                    p.status === 'Deudor' ? 'bg-red-500/20 border-red-500/50 text-red-400 animate-pulse shadow-[0_0_10px_rgba(248,113,113,0.3)]' :
                                    'bg-white/5 border-white/10 text-gray-400'
                                }`}>
                                    {p.status === 'VIP' && <Trophy size={10} className="mr-1.5"/>}
                                    {p.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <button onClick={() => { setSelectedParticipant(p); setIsDetailModalOpen(true); }} className="p-2 rounded-full bg-white/5 hover:bg-white/20 text-white transition-colors">
                                    <Eye size={18} />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
      </div>

      {selectedParticipant && (
        <ParticipantDetailModal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} participant={selectedParticipant} />
      )}
    </div>
  );
};

export default ParticipantsManager;
