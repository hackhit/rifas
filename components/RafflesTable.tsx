
import React, { useState } from 'react';
import { Raffle, Sale } from '../types';
import { Ticket, Edit, Trash2, Calendar, Award, DollarSign, BarChart, Wallet, AlertTriangle } from 'lucide-react';

interface RafflesTableProps {
  raffles: Raffle[];
  sales?: Sale[];
  onSellTicket: (raffle: Raffle) => void;
  onEdit?: (raffle: Raffle) => void;
  onDelete?: (raffleId: string) => void;
  onManageExpenses?: (raffle: Raffle) => void;
}

const RafflesTable: React.FC<RafflesTableProps> = ({ raffles, sales, onSellTicket, onEdit, onDelete, onManageExpenses }) => {
  const [raffleToDelete, setRaffleToDelete] = useState<Raffle | null>(null);

  const getStatus = (date: Date, total: number, sold: number) => {
      if (sold >= total) return { label: 'Sold Out', color: 'text-red-400 bg-red-400/10 border-red-400/20' };
      if (new Date() > date) return { label: 'Finalizado', color: 'text-slate-400 bg-slate-400/10 border-slate-400/20' };
      return { label: 'Activa', color: 'text-green-400 bg-green-400/10 border-green-400/20' };
  };

  const confirmDelete = () => {
      if (raffleToDelete && onDelete) {
          onDelete(raffleToDelete.id);
          setRaffleToDelete(null);
      }
  };

  return (
    <>
    {/* Delete Confirmation Modal */}
    {raffleToDelete && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
             <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl max-w-sm w-full p-6 animate-fade-in-up relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-red-500"></div>
                <div className="flex flex-col items-center text-center">
                    <div className="h-14 w-14 bg-red-500/10 rounded-full flex items-center justify-center mb-4 border border-red-500/20">
                        <AlertTriangle size={28} className="text-red-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">¿Eliminar Rifa?</h3>
                    <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                        Estás a punto de eliminar <span className="text-white font-semibold block mt-1">"{raffleToDelete.name}"</span>
                        <span className="block mt-1 text-xs opacity-75">Esta acción es irreversible.</span>
                    </p>
                    <div className="flex space-x-3 w-full">
                        <button 
                            onClick={() => setRaffleToDelete(null)}
                            className="flex-1 px-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors border border-slate-600"
                        >
                            Cancelar
                        </button>
                        <button 
                            onClick={confirmDelete}
                            className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold transition-colors shadow-lg shadow-red-900/20 flex items-center justify-center"
                        >
                            <Trash2 size={16} className="mr-2"/> Eliminar
                        </button>
                    </div>
                </div>
             </div>
        </div>
    )}

    <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-lg">
      <div className="p-6 border-b border-slate-700 flex justify-between items-center bg-slate-900/50">
        <h3 className="text-lg font-semibold text-white">Listado de Rifas</h3>
        <span className="bg-slate-700 text-slate-300 text-xs font-medium px-2.5 py-0.5 rounded-full border border-slate-600">{raffles.length} Total</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-400">
          <thead className="text-xs text-slate-400 uppercase bg-slate-900 border-b border-slate-700">
            <tr>
              <th scope="col" className="px-6 py-4 font-semibold text-slate-300">Rifa</th>
              <th scope="col" className="px-6 py-4 font-semibold text-slate-300">Estadísticas y Progreso</th>
              <th scope="col" className="px-6 py-4 text-center font-semibold text-slate-300">Estado</th>
              <th scope="col" className="px-6 py-4 text-right font-semibold text-slate-300">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {raffles.map((raffle) => {
                const percentage = (raffle.soldTickets / raffle.totalTickets) * 100;
                const status = getStatus(raffle.drawDate, raffle.totalTickets, raffle.soldTickets);
                
                const relevantSales = sales ? sales.filter(s => s.raffleId === raffle.id) : [];
                const collectedRevenue = sales 
                    ? relevantSales.reduce((sum, s) => sum + s.paidAmount, 0)
                    : raffle.soldTickets * raffle.ticketPrice;

                return (
                <tr key={raffle.id} className="bg-slate-800 hover:bg-slate-700/30 transition-all duration-200 group">
                    <td className="px-6 py-4 align-top border-r border-slate-700/30 last:border-r-0">
                        <div className="flex items-start">
                            <div className="flex-shrink-0 h-12 w-12 rounded-xl bg-slate-700/50 border border-slate-600 flex items-center justify-center text-brand-purple shadow-sm">
                                <Award size={24} />
                            </div>
                            <div className="ml-4">
                                <div className="text-base font-bold text-white group-hover:text-brand-purple transition-colors">{raffle.name}</div>
                                <div className="text-xs text-slate-500 flex items-center mt-1.5">
                                    <Calendar size={12} className="mr-1.5"/>
                                    {raffle.drawDate.toLocaleDateString('es-VE', { year: 'numeric', month: 'long', day: 'numeric' })}
                                </div>
                                <div className="text-xs font-medium text-slate-400 mt-1.5 bg-slate-700/50 px-2 py-0.5 rounded inline-block">
                                    ${raffle.ticketPrice} / ticket
                                </div>
                            </div>
                        </div>
                    </td>
                    <td className="px-6 py-4 w-5/12 align-top border-r border-slate-700/30 last:border-r-0">
                         <div className="space-y-3">
                            {/* Progress Bar Section */}
                            <div>
                                <div className="flex justify-between text-xs mb-1.5">
                                    <span className="text-slate-400 flex items-center font-medium"><BarChart size={12} className="mr-1.5"/> Venta General</span>
                                    <span className="text-white font-bold">{percentage.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-slate-700 rounded-full h-2 shadow-inner">
                                    <div className="bg-gradient-to-r from-brand-purple to-blue-500 h-2 rounded-full transition-all duration-700 ease-out shadow-glow" style={{ width: `${percentage}%` }}></div>
                                </div>
                            </div>
                            
                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-700 flex items-center">
                                    <div className="p-1.5 bg-brand-purple/10 rounded-md text-brand-purple mr-2.5">
                                        <Ticket size={14} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-500 uppercase font-bold leading-none mb-1">Tickets</div>
                                        <div className="text-sm text-white font-bold leading-none">
                                            {raffle.soldTickets} <span className="text-slate-600 text-[10px] font-normal">/ {raffle.totalTickets}</span>
                                        </div>
                                    </div>
                                </div>
                                 <div className="bg-slate-900/50 p-2.5 rounded-lg border border-slate-700 flex items-center">
                                    <div className="p-1.5 bg-green-500/10 rounded-md text-green-400 mr-2.5">
                                        <DollarSign size={14} />
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-slate-500 uppercase font-bold leading-none mb-1">Recaudado</div>
                                        <div className="text-sm text-green-400 font-bold leading-none">
                                            ${collectedRevenue.toLocaleString('en-US')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </td>
                    <td className="px-6 py-4 text-center align-middle border-r border-slate-700/30 last:border-r-0">
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${status.color} shadow-sm`}>
                            {status.label}
                        </span>
                    </td>
                    <td className="px-6 py-4 text-right align-middle">
                        <div className="flex items-center justify-end space-x-2">
                             {onManageExpenses && (
                                <button 
                                    onClick={() => onManageExpenses(raffle)}
                                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors border border-transparent hover:border-slate-600"
                                    title="Gestión de Costos"
                                >
                                    <Wallet size={16} />
                                </button>
                            )}

                            <button
                                onClick={() => onSellTicket(raffle)}
                                className="flex items-center font-bold text-white bg-brand-purple hover:bg-purple-600 px-4 py-2 rounded-lg text-xs transition-all shadow-lg shadow-brand-purple/20 hover:shadow-brand-purple/40"
                                title="Vender Ticket"
                            >
                                <Ticket className="h-3.5 w-3.5 mr-1.5"/>
                                Vender
                            </button>
                            
                            <div className="h-6 w-px bg-slate-700 mx-2"></div>

                            {onEdit && (
                                <button 
                                    onClick={() => onEdit(raffle)}
                                    className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                    title="Editar Rifa"
                                >
                                    <Edit size={16} />
                                </button>
                            )}
                            
                            {onDelete && (
                                <button 
                                    onClick={() => setRaffleToDelete(raffle)}
                                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                                    title="Eliminar Rifa"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                    </td>
                </tr>
            )})}
            {raffles.length === 0 && (
                <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500 bg-slate-800/50">
                        <Ticket size={48} className="mx-auto mb-3 opacity-20"/>
                        <p className="text-sm font-medium">No hay rifas creadas actualmente.</p>
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
    </>
  );
};

export default RafflesTable;
