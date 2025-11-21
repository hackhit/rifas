
import React, { useState } from 'react';
import { SupportTicket, TicketCategory, TicketPriority, TicketStatus } from '../types';
import { X, MessageSquare, Tag, FileText, Paperclip } from 'lucide-react';

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (ticket: SupportTicket) => void;
  currentUser: any; // AuthUser
}

const CreateTicketModal: React.FC<CreateTicketModalProps> = ({ isOpen, onClose, onCreate, currentUser }) => {
  const [category, setCategory] = useState<TicketCategory>('General');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;

    const newTicket: SupportTicket = {
        id: `T-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        publicId: `RF-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000)}`,
        clientId: currentUser.id,
        clientName: `${currentUser.firstName} ${currentUser.lastName}`,
        clientTier: 'Regular', // Default
        channel: 'Web',
        language: 'es-VE',
        category: category,
        priority: TicketPriority.Medium, // Default
        status: TicketStatus.New,
        title: title,
        description: description,
        createdAt: new Date(),
        updatedAt: new Date(),
        slaBreached: false,
        slaDueDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Default 24h SLA
        tags: [],
        interactions: []
    };

    onCreate(newTicket);
    onClose();
    // Reset form
    setTitle('');
    setDescription('');
    setCategory('General');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 w-full max-w-lg rounded-2xl border border-slate-700 shadow-xl relative animate-fade-in-up">
        <div className="p-6 border-b border-slate-700 flex justify-between items-center">
            <h2 className="text-xl font-bold text-white flex items-center">
                <MessageSquare className="mr-2 text-brand-purple"/> Nueva Solicitud de Soporte
            </h2>
            <button onClick={onClose} className="text-slate-400 hover:text-white">
                <X size={24}/>
            </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
             <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Categoría</label>
                <div className="relative">
                    <Tag className="absolute left-3 top-3 h-4 w-4 text-slate-500"/>
                    <select 
                        value={category}
                        onChange={e => setCategory(e.target.value as TicketCategory)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white focus:border-brand-purple outline-none appearance-none"
                    >
                        {['Pagos', 'Acceso', 'Fraude', 'Reclamo Premio', 'Comercial', 'Sistema', 'General'].map(c => (
                            <option key={c} value={c}>{c}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Asunto</label>
                <input 
                    type="text" 
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Ej: No he recibido mi ticket"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 px-4 text-sm text-white focus:border-brand-purple outline-none"
                    required
                />
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Descripción Detallada</label>
                <div className="relative">
                    <textarea 
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        rows={5}
                        placeholder="Describa su problema con el mayor detalle posible..."
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-2.5 px-4 text-sm text-white focus:border-brand-purple outline-none resize-none"
                        required
                    />
                </div>
            </div>

            <div className="pt-2">
                 <button type="button" className="text-xs text-blue-400 flex items-center hover:text-white transition-colors">
                     <Paperclip size={14} className="mr-1"/> Adjuntar imagen o comprobante (Opcional)
                 </button>
            </div>

            <div className="flex justify-end pt-4">
                <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white mr-2 font-medium text-sm">Cancelar</button>
                <button type="submit" className="bg-brand-purple hover:bg-purple-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg text-sm transition-all">
                    Enviar Ticket
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicketModal;
