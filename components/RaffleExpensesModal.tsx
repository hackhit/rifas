
import React, { useState } from 'react';
import { Raffle, Expense, ExpenseCategory } from '../types';
import { X, Plus, DollarSign, Tag, FileText, Calendar, Trash2, TrendingDown, Wallet, User, Hash, CreditCard } from 'lucide-react';

interface RaffleExpensesModalProps {
  isOpen: boolean;
  onClose: () => void;
  raffle: Raffle;
  onAddExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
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

const RaffleExpensesModal: React.FC<RaffleExpensesModalProps> = ({ isOpen, onClose, raffle, onAddExpense, onDeleteExpense }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Marketing y Adquisición');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Extended Fields
  const [provider, setProvider] = useState('');
  const [reference, setReference] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Transferencia Bancaria');

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!amount || !category) return;

      const newExpense: Expense = {
          id: Math.random().toString(36).substr(2, 9),
          category,
          amount: parseFloat(amount),
          description,
          date: new Date(date),
          provider,
          reference,
          paymentMethod
      };

      onAddExpense(newExpense);
      
      // Reset
      setAmount('');
      setDescription('');
      setCategory('Marketing y Adquisición');
      setProvider('');
      setReference('');
  };

  if (!isOpen) return null;

  const totalExpenses = raffle.expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f1117] w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-800 shadow-2xl relative animate-fade-in-up overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex justify-between items-start bg-slate-900/50">
            <div>
                <h2 className="text-2xl font-bold text-white flex items-center">
                    <Wallet className="mr-3 text-brand-pink" size={28}/>
                    Gestión de Costos
                </h2>
                <p className="text-slate-400 mt-1">Contabilidad detallada para: <span className="text-white font-semibold">{raffle.name}</span></p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-2 hover:bg-white/5 rounded-full transition-colors">
                <X size={24} />
            </button>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
            {/* Left: Add Expense Form */}
            <div className="w-full lg:w-1/3 p-6 bg-slate-900/30 border-r border-slate-800 overflow-y-auto">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center">
                    <Plus size={16} className="mr-2 text-blue-400"/> Registrar Nuevo Gasto
                </h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Categoría</label>
                        <div className="relative">
                            <Tag className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <select 
                                value={category}
                                onChange={e => setCategory(e.target.value as ExpenseCategory)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink appearance-none"
                            >
                                {EXPENSE_CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Monto ($)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                                <input 
                                    type="number" 
                                    value={amount}
                                    onChange={e => setAmount(e.target.value)}
                                    min="0"
                                    step="0.01"
                                    placeholder="0.00"
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink placeholder-slate-600 font-mono"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Fecha</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                                <input 
                                    type="date" 
                                    value={date}
                                    onChange={e => setDate(e.target.value)}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink [color-scheme:dark]"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* New Audit Fields */}
                     <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Proveedor</label>
                        <div className="relative">
                            <User className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <input 
                                type="text" 
                                value={provider}
                                onChange={e => setProvider(e.target.value)}
                                placeholder="Ej: Meta Ads..."
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink placeholder-slate-600"
                            />
                        </div>
                    </div>
                     <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Referencia</label>
                        <div className="relative">
                            <Hash className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <input 
                                type="text" 
                                value={reference}
                                onChange={e => setReference(e.target.value)}
                                placeholder="Ej: #12345"
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink placeholder-slate-600 font-mono"
                            />
                        </div>
                    </div>
                     <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Método de Pago</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <select 
                                value={paymentMethod}
                                onChange={e => setPaymentMethod(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink appearance-none"
                            >
                                <option value="Transferencia Bancaria">Transferencia</option>
                                <option value="Tarjeta Corporativa">Tarjeta</option>
                                <option value="Zelle">Zelle</option>
                                <option value="Efectivo">Efectivo</option>
                                <option value="Otro">Otro</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Descripción</label>
                        <div className="relative">
                            <FileText className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <textarea 
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                rows={2}
                                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-9 pr-4 text-xs text-white outline-none focus:border-brand-pink placeholder-slate-600 resize-none"
                            />
                        </div>
                    </div>

                    <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2.5 rounded-lg shadow-lg shadow-red-900/20 transition-all transform hover:scale-[1.02] text-sm mt-2">
                        Guardar Registro
                    </button>
                </form>
            </div>

            {/* Right: Expense List */}
            <div className="flex-1 p-6 flex flex-col bg-[#0f1117]">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Historial de Egresos</h3>
                    <div className="bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 flex items-center">
                        <span className="text-xs text-slate-400 mr-2 uppercase font-bold">Total Gastos:</span>
                        <span className="text-lg font-bold text-white">${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto rounded-xl border border-slate-800 bg-slate-900/20">
                    {raffle.expenses.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 p-8 text-center">
                            <TrendingDown size={48} className="mb-4 opacity-20"/>
                            <p className="text-sm">No hay gastos registrados para esta rifa.</p>
                            <p className="text-xs mt-1">Utilice el formulario para agregar costos operativos.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-800/80 text-xs uppercase font-bold text-slate-400 sticky top-0 backdrop-blur-md">
                                <tr>
                                    <th className="p-4">Concepto / Proveedor</th>
                                    <th className="p-4">Categoría</th>
                                    <th className="p-4 text-right">Monto</th>
                                    <th className="p-4 text-center">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm divide-y divide-slate-800">
                                {[...raffle.expenses].sort((a,b) => b.date.getTime() - a.date.getTime()).map(expense => (
                                    <tr key={expense.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="p-4">
                                            <div className="text-white font-medium">{expense.description || 'Sin descripción'}</div>
                                            <div className="text-xs text-slate-500 flex items-center gap-2">
                                                <span>{expense.date.toLocaleDateString()}</span>
                                                {expense.provider && <span className="text-slate-400">• {expense.provider}</span>}
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">
                                                {expense.category}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right font-mono text-white">
                                            ${expense.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="p-4 text-center">
                                            <button 
                                                onClick={() => onDeleteExpense(expense.id)}
                                                className="text-slate-600 hover:text-red-400 p-2 rounded-full hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                                                title="Eliminar Gasto"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RaffleExpensesModal;
