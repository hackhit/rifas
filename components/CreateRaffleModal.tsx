
import React, { useState, useEffect } from 'react';
import { X, Tag, Gift, Hash, Calendar, Building, DollarSign, Clock, Layers, AlertCircle } from 'lucide-react';
import { Raffle } from '../types';

interface CreateRaffleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (newRaffle: Partial<Raffle>) => void;
  raffleToEdit?: Raffle | null;
}

const DRAFT_KEY = 'rifasys_raffle_draft';

const CreateRaffleModal: React.FC<CreateRaffleModalProps> = ({ isOpen, onClose, onSave, raffleToEdit }) => {
  const [name, setName] = useState('');
  const [prize, setPrize] = useState('');
  const [totalTickets, setTotalTickets] = useState(100);
  const [ticketPrice, setTicketPrice] = useState(40);
  const [lottery, setLottery] = useState('');
  const [drawType, setDrawType] = useState('Triple A'); // Modalidad
  const [startDate, setStartDate] = useState(''); // Fecha Inicio Campaña
  const [drawDate, setDrawDate] = useState(''); // Fecha Sorteo
  const [error, setError] = useState('');

  // Load initial data or draft
  useEffect(() => {
    if (isOpen) {
        setError(''); // Reset error on open
        if (raffleToEdit) {
            // Edit Mode: Populate fields from existing raffle
            setName(raffleToEdit.name);
            setPrize(raffleToEdit.prize);
            setTotalTickets(raffleToEdit.totalTickets);
            setTicketPrice(raffleToEdit.ticketPrice);
            setLottery(raffleToEdit.lottery);
            setDrawType(raffleToEdit.drawType || 'Triple A');
            
            // Format dates for input type="datetime-local"
            const startD = new Date(raffleToEdit.startDate || new Date());
            startD.setMinutes(startD.getMinutes() - startD.getTimezoneOffset());
            setStartDate(startD.toISOString().slice(0, 16));

            const endD = new Date(raffleToEdit.drawDate);
            endD.setMinutes(endD.getMinutes() - endD.getTimezoneOffset());
            setDrawDate(endD.toISOString().slice(0, 16));
        } else {
            // Create Mode: Try to load draft, otherwise defaults
            const savedDraft = localStorage.getItem(DRAFT_KEY);
            if (savedDraft) {
                try {
                    const draft = JSON.parse(savedDraft);
                    setName(draft.name || '');
                    setPrize(draft.prize || '');
                    setTotalTickets(draft.totalTickets || 100);
                    setTicketPrice(draft.ticketPrice || 40);
                    setLottery(draft.lottery || '');
                    setDrawType(draft.drawType || 'Triple A');
                    setStartDate(draft.startDate || '');
                    setDrawDate(draft.drawDate || '');
                } catch (e) {
                    console.error("Error loading draft", e);
                }
            } else {
                // Defaults
                setName('');
                setPrize('');
                setTotalTickets(100);
                setTicketPrice(40);
                setLottery('');
                setDrawType('Triple A');
                
                const now = new Date();
                now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
                setStartDate(now.toISOString().slice(0, 16));
                setDrawDate('');
            }
        }
    }
  }, [isOpen, raffleToEdit]);

  // Auto-save Draft Effect (only when creating new raffle)
  useEffect(() => {
    if (isOpen && !raffleToEdit) {
        const draft = { name, prize, totalTickets, ticketPrice, lottery, drawType, startDate, drawDate };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    }
  }, [name, prize, totalTickets, ticketPrice, lottery, drawType, startDate, drawDate, isOpen, raffleToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !prize || totalTickets <= 0 || ticketPrice < 0 || !lottery || !startDate || !drawDate) {
      setError('Por favor, complete todos los campos correctamente.');
      return;
    }
    
    const start = new Date(startDate);
    const end = new Date(drawDate);

    // Validation: Start Date must be before Draw Date
    if (start >= end) {
        setError('La fecha de inicio debe ser anterior a la fecha del sorteo.');
        return;
    }
    
    onSave({
      name,
      prize,
      totalTickets,
      ticketPrice,
      lottery,
      drawType,
      startDate: start,
      drawDate: end,
    });
    
    // Clear draft on success
    localStorage.removeItem(DRAFT_KEY);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 w-full max-w-lg rounded-2xl border border-slate-700 shadow-xl relative animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white z-10">
          <X size={24} />
        </button>
        <div className="p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-white">{raffleToEdit ? 'Editar Rifa' : 'Crear Nueva Rifa'}</h2>
          <p className="text-slate-400 mt-1 text-sm">
            {raffleToEdit ? 'Modifique los datos de la rifa existente.' : 'Los datos se guardan automáticamente mientras escribe.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="relative">
                <Tag className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                <label htmlFor="raffleName" className="text-sm font-medium text-slate-300">Nombre de la Rifa</label>
                <input id="raffleName" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Ej: Gran Rifa Navideña" className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" required />
            </div>

            <div className="relative">
                <Gift className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                <label htmlFor="rafflePrize" className="text-sm font-medium text-slate-300">Premio Principal</label>
                <input id="rafflePrize" type="text" value={prize} onChange={e => setPrize(e.target.value)} placeholder="Ej: Moto 0km" className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" required />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                    <Hash className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                    <label htmlFor="totalTickets" className="text-sm font-medium text-slate-300">Total de Tickets</label>
                    <input id="totalTickets" type="number" value={totalTickets} onChange={e => setTotalTickets(Number(e.target.value))} min="1" className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" required />
                </div>
                <div className="relative">
                    <DollarSign className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                    <label htmlFor="ticketPrice" className="text-sm font-medium text-slate-300">Precio por Ticket ($)</label>
                    <input id="ticketPrice" type="number" value={ticketPrice} onChange={e => setTicketPrice(Number(e.target.value))} min="0" step="0.01" className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" required />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                    <Building className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                    <label htmlFor="lottery" className="text-sm font-medium text-slate-300">Lotería</label>
                    <input id="lottery" type="text" value={lottery} onChange={e => setLottery(e.target.value)} placeholder="Ej: Lotería de Caracas" className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" required />
                </div>
                <div className="relative">
                    <Layers className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                    <label htmlFor="drawType" className="text-sm font-medium text-slate-300">Modalidad</label>
                    <select id="drawType" value={drawType} onChange={e => setDrawType(e.target.value)} className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple appearance-none">
                        <option value="Triple A">Triple A</option>
                        <option value="Triple B">Triple B</option>
                        <option value="Terminal">Terminal</option>
                        <option value="Aproximación">Aproximación</option>
                        <option value="Signo">Signo Zodiacal</option>
                        <option value="Especial">Especial</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                    <Clock className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                    <label htmlFor="startDate" className="text-sm font-medium text-slate-300">Inicio de Campaña</label>
                    <input id="startDate" type="datetime-local" value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple [color-scheme:dark]" required />
                </div>
                <div className="relative">
                    <Calendar className="absolute left-3 top-10 h-5 w-5 text-slate-400" />
                    <label htmlFor="drawDate" className="text-sm font-medium text-slate-300">Cierre / Sorteo</label>
                    <input id="drawDate" type="datetime-local" value={drawDate} onChange={e => setDrawDate(e.target.value)} className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple [color-scheme:dark]" required />
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-start animate-fade-in">
                    <AlertCircle className="text-red-500 h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-400">{error}</p>
                </div>
            )}

            <div className="flex justify-end pt-4 space-x-3">
              <button type="button" onClick={onClose} className="px-6 py-2 rounded-md bg-slate-700 text-white hover:bg-slate-600 transition-colors">Cancelar</button>
              <button type="submit" className="px-6 py-2 rounded-md bg-instagram-gradient text-white font-semibold hover:opacity-90 transition-opacity">
                {raffleToEdit ? 'Actualizar Rifa' : 'Crear Rifa'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateRaffleModal;
    