
import React from 'react';
import { Raffle, Sale } from '../types';
import { Ticket, User, Calendar, Gift, Hash, CheckCircle, Clock, ScanLine } from 'lucide-react';

interface TicketReceiptProps {
  sale: Sale;
  raffle: Raffle;
}

const TicketReceipt: React.FC<TicketReceiptProps> = ({ sale, raffle }) => {
    const isPaid = sale.paymentStatus === 'Pagado';

  return (
    <div id="ticket-to-print" className="bg-slate-900/50 p-6 rounded-lg border-2 border-dashed border-slate-600 text-white relative overflow-hidden">
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #ticket-to-print, #ticket-to-print * {
            visibility: visible;
          }
          #ticket-to-print {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
          }
          /* Ensure QR code background prints white */
          #qr-container {
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }
        }
      `}</style>
      
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-instagram-gradient">{raffle.name}</h3>
        <p className="text-slate-400 text-sm uppercase tracking-widest mt-1">Comprobante Digital</p>
      </div>
      
      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Participant Details */}
        <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
          <h4 className="font-semibold mb-2 text-slate-300 flex items-center text-sm uppercase border-b border-slate-700/50 pb-1">
            <User size={14} className="mr-2 text-brand-purple"/> Participante
          </h4>
          <p className="text-lg font-medium text-white">{sale.participant.name} {sale.participant.lastName}</p>
          <div className="text-sm text-slate-400 mt-1 space-y-0.5">
             <p>{sale.participant.idNumber}</p>
             <p>{sale.participant.phone}</p>
          </div>
        </div>

        {/* Raffle Details */}
        <div className="bg-slate-800/30 p-3 rounded-lg border border-slate-700/50">
          <h4 className="font-semibold mb-2 text-slate-300 flex items-center text-sm uppercase border-b border-slate-700/50 pb-1">
            <Gift size={14} className="mr-2 text-brand-pink"/> Detalles Sorteo
          </h4>
          <div className="space-y-1">
             <p className="text-sm flex justify-between"><span className="text-slate-400">Premio:</span> <span className="text-white text-right">{raffle.prize}</span></p>
             <p className="text-sm flex justify-between"><span className="text-slate-400">Fecha:</span> <span className="text-white text-right">{raffle.drawDate.toLocaleString('es-VE')}</span></p>
             <p className="text-sm flex justify-between"><span className="text-slate-400">Lotería:</span> <span className="text-white text-right">{raffle.lottery}</span></p>
          </div>
        </div>
      </div>

      {/* Tickets Section */}
      <div className="mb-8 text-center">
        <h4 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center justify-center">
             <Hash size={12} className="mr-1"/> Números Asignados
        </h4>
        <div className="flex flex-wrap justify-center gap-3">
          {sale.tickets.map(ticketNumber => (
            <span key={ticketNumber} className="bg-slate-800 border border-slate-600 text-white font-mono font-bold text-xl px-4 py-2 rounded-md shadow-lg relative group overflow-hidden">
               <span className="absolute inset-0 bg-instagram-gradient opacity-10 group-hover:opacity-20 transition-opacity"></span>
               {String(ticketNumber).padStart(String(raffle.totalTickets).length, '0')}
            </span>
          ))}
        </div>
      </div>
      
      {/* Footer with QR and Totals */}
      <div className="mt-6 border-t border-slate-700 pt-6 flex flex-col sm:flex-row justify-between items-end gap-6">
        
        {/* QR Verification Section */}
        <div className="flex items-center gap-4 bg-white/5 p-3 rounded-xl border border-white/10 w-full sm:w-auto">
             <div id="qr-container" className="bg-white p-1.5 rounded-lg shadow-sm flex-shrink-0">
                <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=000000&bgcolor=ffffff&data=${encodeURIComponent(sale.operationId)}`} 
                    alt="QR" 
                    className="w-16 h-16 mix-blend-multiply"
                    loading="lazy"
                />
            </div>
            <div className="text-left overflow-hidden">
                <p className="text-[10px] text-slate-500 uppercase font-bold mb-0.5 flex items-center">
                    <ScanLine size={10} className="mr-1"/> Verificación
                </p>
                <p className="text-xs text-white font-mono truncate w-32 sm:w-auto" title={sale.operationId}>{sale.operationId}</p>
                <p className="text-[10px] text-slate-400 mt-1">{sale.saleDate.toLocaleDateString('es-VE', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}</p>
            </div>
        </div>
        
        {/* Financial Totals */}
        <div className="text-right flex-shrink-0 w-full sm:w-auto">
            <p className="text-slate-400 text-xs uppercase font-bold mb-1">Monto Total</p>
            <p className="font-bold text-4xl text-white tracking-tight">${sale.totalAmount.toFixed(2)}</p>
            <div className="flex justify-end mt-2">
                {isPaid ? (
                    <span className="flex items-center text-emerald-400 font-bold text-sm bg-emerald-400/10 px-3 py-1 rounded-full border border-emerald-400/20">
                        <CheckCircle size={14} className="mr-1.5"/> Pagado
                    </span>
                ) : (
                    <div className="text-right">
                        <p className="text-yellow-400 text-xs mb-0.5">Abonado: ${sale.paidAmount.toFixed(2)}</p>
                        <p className="text-red-400 font-bold text-sm flex items-center justify-end">
                             <Clock size={14} className="mr-1"/> Resta: ${(sale.totalAmount - sale.paidAmount).toFixed(2)}
                        </p>
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default TicketReceipt;
