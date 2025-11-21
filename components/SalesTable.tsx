
import React, { useMemo } from 'react';
import { Sale, PaymentStatus } from '../types';
import { CreditCard, User, Calendar } from 'lucide-react';

interface SalesTableProps {
  sales: Sale[];
  title: string;
  filter?: PaymentStatus;
  onCompletePayment?: (sale: Sale) => void;
}

const SalesTable: React.FC<SalesTableProps> = ({ sales, title, filter, onCompletePayment }) => {
  
  const processedSales = useMemo(() => {
    // 1. Filter
    let result = filter 
        ? sales.filter(s => s.paymentStatus === filter || s.paymentStatus === PaymentStatus.Overdue) 
        : sales;
    
    // 2. Sort Descending by Date
    return result.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime());
  }, [sales, filter]);

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-xl border border-slate-700 h-full flex flex-col">
      <h3 className="text-lg font-semibold text-white mb-4 flex-shrink-0">{title}</h3>
      <div className="overflow-y-auto flex-1 pr-1 custom-scrollbar">
        <ul className="space-y-1">
          {processedSales.map((sale) => (
            <li 
                key={sale.id} 
                onClick={() => onCompletePayment && onCompletePayment(sale)}
                className={`p-3 space-y-2 rounded-lg border border-transparent transition-all duration-200 ${
                    onCompletePayment 
                    ? 'cursor-pointer hover:bg-slate-700/50 hover:border-slate-600 active:scale-[0.99]' 
                    : ''
                }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-white">{sale.participant.name} {sale.participant.lastName}</p>
                  <div className="flex flex-col sm:flex-row sm:items-center text-xs text-slate-400 mt-0.5">
                    <span className="font-medium text-brand-purple mr-2">{sale.raffleName}</span>
                    <span className="hidden sm:inline text-slate-600 mr-2">•</span>
                    <span className="flex items-center text-slate-500">
                        <User size={10} className="mr-1" /> {sale.seller}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">${(sale.totalAmount - sale.paidAmount).toFixed(2)}</p>
                  {sale.dueDate ? (
                      <p className={`text-xs flex items-center justify-end mt-0.5 ${sale.paymentStatus === PaymentStatus.Overdue ? 'text-red-500 font-bold' : 'text-red-400'}`}>
                        <Calendar size={10} className="mr-1"/> 
                        {sale.dueDate.toLocaleDateString('es-VE')}
                      </p>
                  ) : (
                      <p className="text-xs text-slate-500 mt-0.5">{new Date(sale.saleDate).toLocaleDateString('es-VE')}</p>
                  )}
                </div>
              </div>
              
               {/* Visual hint for action, though entire row is clickable */}
               {onCompletePayment && (sale.paymentStatus === PaymentStatus.Pending || sale.paymentStatus === PaymentStatus.Overdue) && (
                 <div className="flex justify-end mt-1 pt-2 border-t border-slate-700/30">
                    <span className="flex items-center text-[10px] text-green-400 font-medium opacity-80 group-hover:opacity-100">
                        <CreditCard size={12} className="mr-1" />
                        Click para pagar saldo
                    </span>
                 </div>
               )}
            </li>
          ))}
          {processedSales.length === 0 && (
            <div className="flex flex-col items-center justify-center h-32 text-slate-500">
                <p className="text-sm">No hay registros recientes.</p>
            </div>
          )}
        </ul>
      </div>
    </div>
  );
};

export default SalesTable;
