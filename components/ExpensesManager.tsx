
import React, { useState, useMemo } from 'react';
import { Raffle, Expense, ExpenseCategory } from '../types';
import { Search, Filter, Download, Plus, Calendar, Tag, Wallet, TrendingDown, ArrowUpRight, Trash2, Building2, FileSpreadsheet } from 'lucide-react';
import AddExpenseGlobalModal from './AddExpenseGlobalModal';

interface ExpensesManagerProps {
  raffles: Raffle[];
  onAddExpense: (raffleId: string, expense: Expense) => void;
  onDeleteExpense: (raffleId: string, expenseId: string) => void;
}

// Flattened Expense Type for Table Display
interface FlatExpense extends Expense {
    raffleId: string;
    raffleName: string;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
    'Marketing y Adquisición',
    'Logística de Eventos',
    'Administrativo y Software',
    'Funcionamiento Plataforma',
    'Fondo de Contingencia',
    'Gastos de Alimentación',
    'Costo Producción (Activo)',
    'Comisiones Bancarias',
    'Impuestos y Legal',
    'Otros'
];

const ExpensesManager: React.FC<ExpensesManagerProps> = ({ raffles, onAddExpense, onDeleteExpense }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [raffleFilter, setRaffleFilter] = useState<string>('Todas');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // 1. Flatten all expenses into a single list
  const allExpenses: FlatExpense[] = useMemo(() => {
      return raffles.flatMap(raffle => 
          raffle.expenses.map(expense => ({
              ...expense,
              raffleId: raffle.id,
              raffleName: raffle.name
          }))
      );
  }, [raffles]);

  // 2. Filter Logic
  const filteredExpenses = useMemo(() => {
      return allExpenses.filter(e => {
          const matchesSearch = e.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                (e.provider && e.provider.toLowerCase().includes(searchTerm.toLowerCase())) ||
                                (e.reference && e.reference.toLowerCase().includes(searchTerm.toLowerCase()));
                                
          const matchesCategory = categoryFilter === 'Todas' || e.category === categoryFilter;
          const matchesRaffle = raffleFilter === 'Todas' || e.raffleId === raffleFilter;
          
          let matchesDate = true;
          if (dateRange.start) {
              matchesDate = matchesDate && new Date(e.date) >= new Date(dateRange.start);
          }
          if (dateRange.end) {
              matchesDate = matchesDate && new Date(e.date) <= new Date(dateRange.end);
          }

          return matchesSearch && matchesCategory && matchesRaffle && matchesDate;
      }).sort((a,b) => b.date.getTime() - a.date.getTime());
  }, [allExpenses, searchTerm, categoryFilter, raffleFilter, dateRange]);

  // 3. Stats Calculation
  const stats = useMemo(() => {
      const total = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
      const count = filteredExpenses.length;
      const avg = count > 0 ? total / count : 0;
      
      // Find top category
      const catMap: Record<string, number> = {};
      filteredExpenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount });
      const topCat = Object.entries(catMap).sort((a,b) => b[1] - a[1])[0];

      return { total, count, avg, topCategory: topCat ? topCat[0] : 'N/A' };
  }, [filteredExpenses]);

  const handleDownloadCSV = () => {
      const headers = ['Fecha', 'Concepto', 'Categoría', 'Proveedor', 'Referencia', 'Método Pago', 'Rifa', 'Monto'];
      const csvContent = [
          headers.join(','),
          ...filteredExpenses.map(e => [
              e.date.toISOString().split('T')[0],
              `"${e.description.replace(/"/g, '""')}"`,
              `"${e.category}"`,
              `"${e.provider || ''}"`,
              `"${e.reference || ''}"`,
              `"${e.paymentMethod || ''}"`,
              `"${e.raffleName.replace(/"/g, '""')}"`,
              e.amount.toFixed(2)
          ].join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `gastos_reporte_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Control de Gastos</h1>
            <p className="text-slate-400 text-sm mt-1">Registro centralizado de egresos, inversiones y costos operativos.</p>
        </div>
        <div className="flex space-x-3 w-full md:w-auto">
             <button onClick={handleDownloadCSV} className="flex-1 md:flex-none justify-center glass-panel px-4 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/10 transition-colors flex items-center">
                <FileSpreadsheet size={16} className="mr-2"/> Exportar CSV
            </button>
            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="flex-1 md:flex-none justify-center bg-red-600 hover:bg-red-500 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-lg shadow-red-900/20 transition-all transform hover:scale-105 flex items-center"
            >
                <Plus size={18} className="mr-2"/> Registrar Gasto
            </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
              <div className="flex justify-between items-start">
                  <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Egresos (Filtrado)</p>
                      <p className="text-2xl font-bold text-white mt-1">${stats.total.toLocaleString()}</p>
                  </div>
                  <div className="p-2 bg-red-500/10 rounded-lg text-red-400"><Wallet size={20}/></div>
              </div>
          </div>
           <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
              <div className="flex justify-between items-start">
                  <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gasto Promedio</p>
                      <p className="text-2xl font-bold text-white mt-1">${stats.avg.toFixed(2)}</p>
                  </div>
                  <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><TrendingDown size={20}/></div>
              </div>
          </div>
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
              <div className="flex justify-between items-start">
                  <div>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transacciones</p>
                      <p className="text-2xl font-bold text-white mt-1">{stats.count}</p>
                  </div>
                  <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400"><Tag size={20}/></div>
              </div>
          </div>
          <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
              <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mayor Categoría</p>
                  <p className="text-lg font-bold text-white mt-1 truncate" title={stats.topCategory}>{stats.topCategory}</p>
              </div>
              <div className="w-full bg-slate-700 h-1 mt-3 rounded-full overflow-hidden">
                   <div className="bg-red-500 h-full w-3/4"></div>
              </div>
          </div>
      </div>

      {/* Filters & Controls */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col lg:flex-row gap-4 items-center shadow-xl">
          <div className="flex-1 w-full relative">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-4 w-4"/>
               <input 
                  type="text" 
                  placeholder="Buscar concepto, proveedor, ref..." 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full bg-black/20 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-soft-blue transition-colors"
               />
          </div>
          
          <div className="flex flex-wrap gap-3 w-full lg:w-auto">
               <select 
                    value={raffleFilter}
                    onChange={e => setRaffleFilter(e.target.value)}
                    className="bg-black/20 text-white text-sm border border-white/5 rounded-xl px-3 py-2.5 outline-none focus:border-soft-blue"
                >
                    <option value="Todas">Todas las Rifas</option>
                    {raffles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>

                <select 
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="bg-black/20 text-white text-sm border border-white/5 rounded-xl px-3 py-2.5 outline-none focus:border-soft-blue"
                >
                    <option value="Todas">Todas las Categorías</option>
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>

                <input 
                    type="date" 
                    value={dateRange.start}
                    onChange={e => setDateRange({...dateRange, start: e.target.value})}
                    className="bg-black/20 text-white text-sm border border-white/5 rounded-xl px-3 py-2.5 outline-none focus:border-soft-blue [color-scheme:dark]"
                />
          </div>
      </div>

      {/* Master Table */}
      <div className="glass-panel rounded-3xl overflow-hidden border border-white/5">
          <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                  <thead className="bg-white/5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <tr>
                          <th className="px-6 py-4">Fecha</th>
                          <th className="px-6 py-4">Concepto</th>
                          <th className="px-6 py-4">Categoría</th>
                          <th className="px-6 py-4">Proveedor / Ref</th>
                          <th className="px-6 py-4">Centro de Costo</th>
                          <th className="px-6 py-4 text-right">Monto</th>
                          <th className="px-6 py-4 text-center">Acciones</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm">
                      {filteredExpenses.map((expense) => (
                          <tr key={`${expense.raffleId}-${expense.id}`} className="hover:bg-white/5 transition-colors group">
                              <td className="px-6 py-4 text-slate-400 font-mono text-xs">
                                  {expense.date.toLocaleDateString('es-VE')}
                              </td>
                              <td className="px-6 py-4 font-medium text-white">
                                  {expense.description}
                              </td>
                              <td className="px-6 py-4">
                                  <span className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-xs text-slate-300">
                                      {expense.category}
                                  </span>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="flex flex-col">
                                      <span className="text-xs text-white font-medium">{expense.provider || '-'}</span>
                                      <span className="text-[10px] text-slate-500 font-mono">{expense.reference || '-'}</span>
                                  </div>
                              </td>
                              <td className="px-6 py-4">
                                  <div className="flex items-center text-slate-300 text-xs">
                                      <Building2 size={12} className="mr-1.5 opacity-50"/>
                                      {expense.raffleName}
                                  </div>
                              </td>
                              <td className="px-6 py-4 text-right font-bold text-white">
                                  ${expense.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                              </td>
                              <td className="px-6 py-4 text-center">
                                  <button 
                                    onClick={() => onDeleteExpense(expense.raffleId, expense.id)}
                                    className="p-2 rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                                    title="Eliminar Gasto"
                                  >
                                      <Trash2 size={16}/>
                                  </button>
                              </td>
                          </tr>
                      ))}
                      {filteredExpenses.length === 0 && (
                          <tr>
                              <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                                  No se encontraron gastos registrados con los filtros actuales.
                              </td>
                          </tr>
                      )}
                  </tbody>
              </table>
          </div>
      </div>

      <AddExpenseGlobalModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        raffles={raffles}
        onAddExpense={onAddExpense}
      />
    </div>
  );
};

export default ExpensesManager;
