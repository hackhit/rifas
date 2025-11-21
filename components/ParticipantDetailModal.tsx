
import React, { useState, useEffect } from 'react';
import { Sale, PaymentStatus, Participant, ContactLog, ContactMethod, ContactOutcome } from '../types';
import { X, Phone, CreditCard, Calendar, MessageCircle, Mail, Ticket, AlertTriangle, Clock, History, Send, Plus, Check, User, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';

// Re-using the extended interface locally
interface ExtendedParticipant extends Participant {
    totalTicketsBought: number;
    totalSpent: number;
    totalDebt: number;
    salesHistory: Sale[];
    status: string;
}

interface ParticipantDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  participant: ExtendedParticipant;
}

const STORAGE_KEY_PREFIX = 'raffle_contact_logs_';
const ITEMS_PER_PAGE = 5;

const ParticipantDetailModal: React.FC<ParticipantDetailModalProps> = ({ isOpen, onClose, participant }) => {
  const [logs, setLogs] = useState<ContactLog[]>([]);
  const [isAddingLog, setIsAddingLog] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  
  // Form State
  const [newLogMethod, setNewLogMethod] = useState<ContactMethod>('WhatsApp');
  const [newLogOutcome, setNewLogOutcome] = useState<ContactOutcome>('Mensaje enviado');
  const [newLogNotes, setNewLogNotes] = useState('');

  // Load logs from localStorage when participant changes or modal opens
  useEffect(() => {
    if (isOpen && participant) {
        setCurrentPage(1); // Reset pagination
        const storedLogs = localStorage.getItem(`${STORAGE_KEY_PREFIX}${participant.id}`);
        if (storedLogs) {
            try {
                const parsedLogs = JSON.parse(storedLogs).map((log: any) => ({
                    ...log,
                    date: new Date(log.date)
                }));
                // Sort by date descending
                parsedLogs.sort((a: ContactLog, b: ContactLog) => b.date.getTime() - a.date.getTime());
                setLogs(parsedLogs);
            } catch (e) {
                console.error("Error loading logs", e);
                setLogs([]);
            }
        } else {
            setLogs([]);
        }
        setIsAddingLog(false);
        setNewLogNotes('');
    }
  }, [isOpen, participant]);

  const saveLog = () => {
      const newLog: ContactLog = {
          id: Math.random().toString(36).substr(2, 9),
          date: new Date(),
          method: newLogMethod,
          outcome: newLogOutcome,
          notes: newLogNotes,
          adminUser: 'Admin' // Hardcoded for now
      };

      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${participant.id}`, JSON.stringify(updatedLogs));
      
      // Reset form
      setIsAddingLog(false);
      setNewLogNotes('');
      setNewLogMethod('WhatsApp');
      setNewLogOutcome('Mensaje enviado');
  };

  const handleWhatsAppClick = () => {
      // 1. Clean Input (Remove everything except digits)
      const phoneClean = participant.phone.replace(/\D/g, '');

      // 2. Validate Pattern (Must be Venezuelan Mobile pattern)
      // Allows input to be: 4121234567, 04121234567, 584121234567, 5804121234567
      const regex = /^(58)?(0)?(412|414|424|416|426)\d{7}$/;
      
      if (!regex.test(phoneClean)) {
          alert("El número no cumple con el formato válido (+58 4XX). Por favor verifique el contacto.");
          return;
      }

      // 3. Normalize to 584XX...
      let finalPhone = phoneClean;
      
      // Remove existing 58 prefix temporarily to handle leading 0 consistently
      if (finalPhone.startsWith('58')) {
          finalPhone = finalPhone.substring(2);
      }
      
      // Remove leading 0 if present (e.g., 0412 -> 412)
      if (finalPhone.startsWith('0')) {
          finalPhone = finalPhone.substring(1);
      }
      
      // Prepend 58 back
      finalPhone = '58' + finalPhone;

      const message = encodeURIComponent(`Hola ${participant.name}, te escribimos de la administración de rifas...`);
      window.open(`https://wa.me/${finalPhone}?text=${message}`, '_blank');
      
      // Auto-open log form for convenience
      setIsAddingLog(true);
      setNewLogMethod('WhatsApp');
      setNewLogOutcome('Mensaje enviado');
  };

  const handleSendDebtEmail = (sale: Sale) => {
      if (!participant.email) {
          alert("El participante no tiene un correo electrónico registrado.");
          return;
      }

      const pending = (sale.totalAmount - sale.paidAmount).toFixed(2);
      const tickets = sale.tickets.join(', ');
      
      const subject = encodeURIComponent(`⚠️ Aviso de Pago Pendiente - ${sale.raffleName}`);
      const body = encodeURIComponent(`Hola ${participant.name},

Esperamos que estés bien.

Te escribimos en relación a tu participación en el sorteo: ${sale.raffleName}.

Detalles de tu cuenta:
--------------------------------------
🎟️ Números: ${tickets}
✅ Monto Abonado: $${sale.paidAmount.toFixed(2)}
❗ Saldo Pendiente: $${pending}
--------------------------------------

🚨 IMPORTANTE:
Según nuestras políticas, tienes un periodo máximo de 3 días a partir de hoy para cancelar el saldo pendiente. 

De no realizarse el pago en este lapso, el sistema eliminará automáticamente los números asignados y perderás la opción de optar al premio en caso de resultar ganador en el sorteo.

Por favor, responde a este correo o contáctanos por WhatsApp para enviar tu comprobante de pago.

Atentamente,
La Administración`);

      window.open(`mailto:${participant.email}?subject=${subject}&body=${body}`);
      
      // Log interaction
      setIsAddingLog(true);
      setNewLogMethod('Email');
      setNewLogOutcome('Mensaje enviado');
      setNewLogNotes(`Recordatorio de deuda enviado para rifa ${sale.raffleName}. Deuda: $${pending}`);
  };

  if (!isOpen) return null;

  // Pagination Logic
  const totalPages = Math.ceil(participant.salesHistory.length / ITEMS_PER_PAGE);
  const paginatedHistory = participant.salesHistory.slice(
      (currentPage - 1) * ITEMS_PER_PAGE,
      currentPage * ITEMS_PER_PAGE
  );

  const getStatusBadge = (status: PaymentStatus) => {
      switch(status) {
          case PaymentStatus.Paid: return <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 text-xs border border-green-500/30">Pagado</span>;
          case PaymentStatus.Pending: return <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 text-xs border border-yellow-500/30">Abonado</span>;
          case PaymentStatus.Overdue: return <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 text-xs border border-red-500/30">Vencido</span>;
          default: return null;
      }
  };

  const getMethodIcon = (method: ContactMethod) => {
      switch (method) {
          case 'WhatsApp': return <MessageCircle size={14} className="text-green-400" />;
          case 'Email': return <Mail size={14} className="text-blue-400" />;
          case 'Llamada': return <Phone size={14} className="text-orange-400" />;
          case 'SMS': return <Send size={14} className="text-purple-400" />;
      }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 shadow-2xl relative animate-fade-in-up">
        
        {/* Header */}
        <div className="flex-shrink-0 p-4 sm:p-6 border-b border-slate-700 flex justify-between items-start bg-slate-800 rounded-t-2xl z-10">
            <div className="flex items-center">
                 <div className="h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-gradient-to-r from-brand-purple to-blue-600 flex items-center justify-center text-white text-xl sm:text-2xl font-bold border-4 border-slate-700 shadow-lg">
                    {participant.name.charAt(0)}{participant.lastName.charAt(0)}
                </div>
                <div className="ml-4">
                    <h2 className="text-lg sm:text-2xl font-bold text-white">{participant.name} {participant.lastName}</h2>
                    <div className="flex items-center text-slate-400 text-sm mt-1">
                        <span className="bg-slate-700 px-2 py-0.5 rounded text-xs mr-2 text-white">{participant.idNumber}</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${participant.status === 'Deudor' ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-brand-purple/20 text-brand-purple border-brand-purple/30'}`}>
                            {participant.status}
                        </span>
                    </div>
                </div>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1 hover:bg-slate-700 rounded-full transition-colors">
                <X size={24} />
            </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 sm:p-6 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-slate-800">
            {/* Contact Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                 {/* WhatsApp Card */}
                 <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 hover:border-slate-600 transition-colors flex flex-col justify-between shadow-lg shadow-black/20">
                    <div>
                        <div className="flex items-center mb-3">
                            <div className="p-1.5 bg-slate-800 rounded-lg mr-2">
                                <Phone size={18} className="text-brand-purple" />
                            </div>
                            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Teléfono Móvil</span>
                        </div>
                        <p className="text-white font-bold text-xl tracking-tight mb-4 pl-1">{participant.phone}</p>
                    </div>
                    <button 
                        onClick={handleWhatsAppClick} 
                        className="w-full bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center transition-all transform hover:-translate-y-0.5 hover:shadow-xl shadow-green-900/20 uppercase tracking-wide text-sm"
                    >
                        <MessageCircle size={20} className="mr-2" />
                        Contactar WhatsApp
                    </button>
                 </div>

                 {/* Email Card */}
                 <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center mb-3">
                             <div className="p-1.5 bg-slate-800 rounded-lg mr-2">
                                <Mail size={18} className="text-blue-400" />
                             </div>
                            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">Email</span>
                        </div>
                        <p className="text-white font-medium break-all pl-1 text-lg">{participant.email || 'No registrado'}</p>
                    </div>
                    {participant.email && (
                         <a 
                            href={`mailto:${participant.email}`}
                            className="mt-4 text-xs text-blue-400 hover:text-white flex items-center font-medium"
                         >
                             Enviar correo general <ArrowUpRight size={12} className="ml-1"/>
                         </a>
                    )}
                 </div>

                 {/* LTV Card */}
                 <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center mb-3">
                             <div className="p-1.5 bg-slate-800 rounded-lg mr-2">
                                <CreditCard size={18} className="text-brand-orange" />
                             </div>
                            <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">LTV (Valor Total)</span>
                        </div>
                        <p className="text-white font-bold text-3xl pl-1 tracking-tight">${participant.totalSpent.toFixed(2)}</p>
                    </div>
                    <div className="mt-2 text-xs text-slate-500">
                        Cliente desde: {participant.salesHistory.length > 0 ? participant.salesHistory[participant.salesHistory.length -1].saleDate.toLocaleDateString() : 'N/A'}
                    </div>
                 </div>
            </div>

            {/* Debt Alert Section */}
            {participant.totalDebt > 0 && (
                <div className="mb-8 space-y-4 animate-fade-in">
                    <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex items-center justify-between relative overflow-hidden">
                         <div className="absolute inset-0 bg-red-500/5 opacity-20"></div>
                         <div className="flex items-center relative z-10">
                             <div className="p-2 bg-red-500/20 rounded-lg mr-4">
                                <AlertTriangle className="text-red-400 h-6 w-6" />
                             </div>
                            <div>
                                <h4 className="text-red-400 font-bold text-lg">Saldo Pendiente Global</h4>
                                <p className="text-red-300/70 text-sm">
                                    El cliente tiene deudas activas. Revise el historial para gestionar cobros.
                                </p>
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-red-400 relative z-10 tracking-tight">
                            ${participant.totalDebt.toFixed(2)}
                        </div>
                    </div>
                </div>
            )}

            {/* History Table with Actions */}
            <div className="mb-8">
                <div className="flex justify-between items-end mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                        <Calendar className="mr-2 text-slate-400" size={20}/> Historial de Transacciones
                    </h3>
                    <span className="text-xs text-slate-500">Total: {participant.salesHistory.length} operaciones</span>
                </div>
                
                <div className="bg-slate-900/50 rounded-xl overflow-hidden border border-slate-700 shadow-md">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-400 min-w-[600px]">
                            <thead className="text-xs text-slate-500 uppercase bg-slate-800 border-b border-slate-700">
                                <tr>
                                    <th className="px-4 py-3">Fecha / Ref</th>
                                    <th className="px-4 py-3">Rifa</th>
                                    <th className="px-4 py-3">Tickets</th>
                                    <th className="px-4 py-3 text-right">Monto / Resta</th>
                                    <th className="px-4 py-3 text-center">Estado</th>
                                    <th className="px-4 py-3 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {paginatedHistory.map(sale => {
                                    const pendingAmount = sale.totalAmount - sale.paidAmount;
                                    const isDebt = pendingAmount > 0;
                                    
                                    return (
                                    <tr key={sale.id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="text-white font-medium">{sale.saleDate.toLocaleDateString('es-VE')}</div>
                                            <div className="text-[10px] text-slate-600 font-mono">{sale.operationId}</div>
                                        </td>
                                        <td className="px-4 py-3 text-white">{sale.raffleName}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                                                {sale.tickets.map(t => (
                                                    <span key={t} className="bg-slate-700 text-slate-300 px-1.5 rounded text-xs border border-slate-600">{t}</span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="text-white font-medium">${sale.totalAmount}</div>
                                            {isDebt && (
                                                <div className="text-[10px] text-red-400 font-bold">Resta: ${pendingAmount.toFixed(2)}</div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {getStatusBadge(sale.paymentStatus)}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {isDebt && participant.email && (
                                                <button 
                                                    onClick={() => handleSendDebtEmail(sale)}
                                                    className="p-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/20 transition-colors"
                                                    title="Enviar Recordatorio de Pago por Correo"
                                                >
                                                    <Mail size={16} />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )})}
                            </tbody>
                        </table>
                    </div>
                    
                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="px-4 py-3 border-t border-slate-700 bg-slate-800/50 flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                                Mostrando {((currentPage - 1) * ITEMS_PER_PAGE) + 1} - {Math.min(currentPage * ITEMS_PER_PAGE, participant.salesHistory.length)} de {participant.salesHistory.length}
                            </span>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                    disabled={currentPage === 1}
                                    className="p-1.5 rounded-md bg-slate-700 text-white disabled:opacity-30 hover:bg-slate-600 transition-colors"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <button 
                                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                    disabled={currentPage === totalPages}
                                    className="p-1.5 rounded-md bg-slate-700 text-white disabled:opacity-30 hover:bg-slate-600 transition-colors"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* --- Communication Log Section --- */}
            <div className="mb-8 animate-fade-in">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                        <History className="mr-2 text-slate-400" size={20}/> Bitácora de Comunicación
                    </h3>
                    <button 
                        onClick={() => setIsAddingLog(!isAddingLog)} 
                        className="text-xs flex items-center bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-md transition-colors border border-slate-600"
                    >
                        {isAddingLog ? <X size={14} className="mr-1"/> : <Plus size={14} className="mr-1"/>}
                        {isAddingLog ? 'Cancelar' : 'Registrar Interacción'}
                    </button>
                </div>

                {/* Add Log Form */}
                {isAddingLog && (
                    <div className="bg-slate-800 border border-slate-600 rounded-lg p-4 mb-4 animate-fade-in shadow-inner">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1">Método</label>
                                <div className="flex space-x-2">
                                    {(['WhatsApp', 'Llamada', 'Email', 'SMS'] as ContactMethod[]).map(m => (
                                        <button
                                            key={m}
                                            onClick={() => setNewLogMethod(m)}
                                            className={`flex-1 text-xs py-2 rounded border transition-colors flex justify-center items-center ${newLogMethod === m ? 'bg-brand-purple text-white border-brand-purple' : 'bg-slate-700 text-slate-400 border-slate-600 hover:bg-slate-600'}`}
                                        >
                                            {getMethodIcon(m)}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-400 mb-1">Resultado</label>
                                <select 
                                    value={newLogOutcome} 
                                    onChange={(e) => setNewLogOutcome(e.target.value as ContactOutcome)}
                                    className="w-full bg-slate-700 border border-slate-600 text-white text-xs rounded p-2 focus:outline-none focus:border-brand-purple"
                                >
                                    <option value="Mensaje enviado">Mensaje enviado</option>
                                    <option value="Contestado">Contestado</option>
                                    <option value="Sin respuesta">Sin respuesta</option>
                                    <option value="Promesa de Pago">Promesa de Pago</option>
                                    <option value="Número equivocado">Número equivocado</option>
                                </select>
                            </div>
                        </div>
                        <div className="mb-3">
                             <label className="block text-xs font-medium text-slate-400 mb-1">Notas Adicionales</label>
                             <textarea 
                                value={newLogNotes}
                                onChange={(e) => setNewLogNotes(e.target.value)}
                                className="w-full bg-slate-700 border border-slate-600 text-white text-xs rounded p-2 focus:outline-none focus:border-brand-purple min-h-[60px]"
                                placeholder="Detalles de la conversación..."
                             />
                        </div>
                        <div className="flex justify-end">
                            <button 
                                onClick={saveLog}
                                className="bg-green-600 hover:bg-green-500 text-white text-xs font-medium px-4 py-2 rounded flex items-center transition-colors"
                            >
                                <Check size={14} className="mr-1.5" /> Guardar Registro
                            </button>
                        </div>
                    </div>
                )}

                {/* Timeline */}
                <div className="bg-slate-900/30 rounded-xl p-4 border border-slate-700/50 max-h-[300px] overflow-y-auto">
                    {logs.length === 0 ? (
                        <div className="text-center py-6 text-slate-500 text-sm">
                            No hay registros de comunicación aún.
                        </div>
                    ) : (
                        <div className="space-y-0">
                            {logs.map((log, index) => (
                                <div key={log.id} className="flex gap-3 relative pb-6 last:pb-0">
                                    {/* Vertical Line */}
                                    {index !== logs.length - 1 && (
                                        <div className="absolute left-[15px] top-8 bottom-0 w-px bg-slate-700"></div>
                                    )}
                                    
                                    {/* Icon */}
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center z-10">
                                        {getMethodIcon(log.method)}
                                    </div>
                                    
                                    {/* Content */}
                                    <div className="flex-grow pt-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm font-medium text-white">{log.outcome}</p>
                                                <div className="flex items-center text-xs text-slate-500 mt-0.5">
                                                    <span>{log.method}</span>
                                                    <span className="mx-1.5">•</span>
                                                    <User size={10} className="mr-1"/> {log.adminUser}
                                                </div>
                                            </div>
                                            <span className="text-xs text-slate-500 whitespace-nowrap">
                                                {log.date.toLocaleDateString('es-VE')} {log.date.toLocaleTimeString('es-VE', {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                        {log.notes && (
                                            <div className="mt-2 text-xs text-slate-300 bg-slate-800/50 p-2 rounded border border-slate-700/50">
                                                {log.notes}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

        </div>

        <div className="flex-shrink-0 p-4 border-t border-slate-700 flex justify-end space-x-3">
            <button onClick={onClose} className="px-6 py-2 rounded-md bg-slate-700 text-white hover:bg-slate-600 transition-colors">
                Cerrar
            </button>
            <button 
                onClick={handleWhatsAppClick}
                className="px-6 py-2 rounded-md bg-[#25D366] text-white font-semibold hover:bg-[#128C7E] transition-colors flex items-center uppercase text-sm tracking-wide"
            >
                <MessageCircle size={18} className="mr-2"/> Contactar WhatsApp
            </button>
        </div>
      </div>
    </div>
  );
};

export default ParticipantDetailModal;
