
import React, { useState } from 'react';
import { Raffle, Expense, ExpenseCategory } from '../types';
import { X, DollarSign, Tag, FileText, Calendar, Building2, User, Hash, CreditCard } from 'lucide-react';

interface AddExpenseGlobalModalProps {
  isOpen: boolean;
  onClose: () => void;
  raffles: Raffle[];
  onAddExpense: (raffleId: string, expense: Expense) => void;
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

const AddExpenseGlobalModal: React.FC<AddExpenseGlobalModalProps> = ({ isOpen, onClose, raffles, onAddExpense }) => {
  const [selectedRaffleId, setSelectedRaffleId] = useState(raffles[0]?.id || '');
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
      if (!amount || !category || !selectedRaffleId) return;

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

      onAddExpense(selectedRaffleId, newExpense);
      
      // Reset and Close
      setAmount('');
      setDescription('');
      setCategory('Marketing y Adquisición');
      setProvider('');
      setReference('');
      setPaymentMethod('Transferencia Bancaria');
      onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[#0f1117] w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-800 shadow-2xl relative animate-fade-in-up overflow-y-auto">
        
        <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 sticky top-0 z-10 backdrop-blur-md">
            <div>
                <h2 className="text-xl font-bold text-white">Registrar Gasto</h2>
                <p className="text-slate-400 text-xs mt-0.5">Complete todos los campos para auditoría financiera.</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* Section 1: Context */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Centro de Costo / Rifa</label>
                    <div className="relative">
                        <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
                        <select 
                            value={selectedRaffleId}
                            onChange={e => setSelectedRaffleId(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-brand-purple appearance-none"
                            required
                        >
                            {raffles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                        </select>
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Categoría Contable</label>
                    <div className="relative">
                        <Tag className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
                        <select 
                            value={category}
                            onChange={e => setCategory(e.target.value as ExpenseCategory)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-brand-purple appearance-none"
                        >
                            {EXPENSE_CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Section 2: Amount & Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Monto ($)</label>
                    <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
                        <input 
                            type="number" 
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-brand-purple font-mono"
                            required
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Fecha</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
                        <input 
                            type="date" 
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-brand-purple [color-scheme:dark]"
                            required
                        />
                    </div>
                </div>
            </div>

            {/* Section 3: Vendor & Payment Details (New) */}
            <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-4">
                <h3 className="text-xs font-bold text-white uppercase mb-2 border-b border-slate-800 pb-2">Detalles de Pago (Auditoría)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Proveedor / Beneficiario</label>
                        <div className="relative">
                            <User className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <input 
                                type="text" 
                                value={provider}
                                onChange={e => setProvider(e.target.value)}
                                placeholder="Ej: Meta Platforms, Toyota..."
                                className="w-full bg-slate-800 border border-slate-700 rounded py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-brand-purple"
                            />
                        </div>
                    </div>
                    <div>
                         <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Referencia / Factura</label>
                        <div className="relative">
                            <Hash className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <input 
                                type="text" 
                                value={reference}
                                onChange={e => setReference(e.target.value)}
                                placeholder="Ej: INV-00123"
                                className="w-full bg-slate-800 border border-slate-700 rounded py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-brand-purple font-mono"
                            />
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5">Método de Pago (Salida)</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500"/>
                            <select
                                value={paymentMethod}
                                onChange={e => setPaymentMethod(e.target.value)}
                                className="w-full bg-slate-800 border border-slate-700 rounded py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-brand-purple appearance-none"
                            >
                                <option value="Transferencia Bancaria">Transferencia Bancaria</option>
                                <option value="Tarjeta Corporativa">Tarjeta Corporativa</option>
                                <option value="Zelle">Zelle</option>
                                <option value="Efectivo">Efectivo</option>
                                <option value="Binance USDT">Binance USDT</option>
                                <option value="Pago Móvil">Pago Móvil</option>
                                <option value="Cheque">Cheque</option>
                                <option value="Otro">Otro</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Section 4: Description */}
            <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Descripción / Nota</label>
                <div className="relative">
                    <FileText className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
                    <textarea 
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        rows={2}
                        placeholder="Ej: Pago publicidad Instagram semana 1..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-brand-purple resize-none"
                        required
                    />
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <button type="button" onClick={onClose} className="mr-3 px-4 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors text-sm font-medium">Cancelar</button>
                <button type="submit" className="bg-red-600 hover:bg-red-500 text-white font-bold py-2 px-6 rounded-lg shadow-lg shadow-red-900/20 transition-all transform hover:scale-105 text-sm">
                    Guardar Gasto
                </button>
            </div>

        </form>
      </div>
    </div>
  );
};

export default AddExpenseGlobalModal;
