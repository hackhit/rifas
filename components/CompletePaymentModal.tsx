
import React from 'react';
import { Sale } from '../types';
import { X, CheckCircle, Info } from 'lucide-react';

interface CompletePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  sale: Sale;
}

const CompletePaymentModal: React.FC<CompletePaymentModalProps> = ({ isOpen, onClose, onConfirm, sale }) => {
  if (!isOpen) return null;

  const remainingAmount = sale.totalAmount - sale.paidAmount;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 w-full max-w-md rounded-2xl border border-slate-700 shadow-xl relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={24} />
        </button>
        <div className="p-8">
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-green-500/20 rounded-full">
              <CheckCircle className="h-8 w-8 text-green-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-white text-center">Completar Pago</h2>
          <p className="text-slate-400 mt-2 text-center">
            Está a punto de registrar el pago final para la venta a <strong className="text-white">{sale.participant.name} {sale.participant.lastName}</strong>.
          </p>
          
          <div className="mt-6 bg-slate-900/50 p-4 rounded-lg text-center">
            <p className="text-sm text-slate-400">Monto Pendiente</p>
            <p className="text-4xl font-bold text-white">${remainingAmount.toFixed(2)}</p>
          </div>

          <div className="mt-4 bg-slate-700/50 p-3 rounded-lg flex items-center">
              <Info size={20} className="text-blue-400 flex-shrink-0" />
              <p className="ml-3 text-sm text-slate-300">
                  Al confirmar, el estado de la venta cambiará a <strong className="text-green-400">Pagado</strong>.
              </p>
          </div>

          <div className="flex justify-end pt-6 space-x-3">
            <button type="button" onClick={onClose} className="px-6 py-2 rounded-md bg-slate-700 text-white hover:bg-slate-600 transition-colors">Cancelar</button>
            <button type="button" onClick={onConfirm} className="px-6 py-2 rounded-md bg-green-600 text-white font-semibold hover:bg-green-500 transition-colors">
              Confirmar Pago
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletePaymentModal;
