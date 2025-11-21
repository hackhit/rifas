
import React from 'react';
import { Raffle, Sale } from '../types';
import RafflesTable from './RafflesTable';
import { PlusCircle } from 'lucide-react';

interface RaffleManagerProps {
  raffles: Raffle[];
  sales?: Sale[];
  onSellTicket: (raffle: Raffle) => void;
  onOpenCreateModal: () => void;
  onEditRaffle: (raffle: Raffle) => void;
  onDeleteRaffle: (raffleId: string) => void;
  onManageExpenses: (raffle: Raffle) => void;
}

const RaffleManager: React.FC<RaffleManagerProps> = ({ raffles, sales, onSellTicket, onOpenCreateModal, onEditRaffle, onDeleteRaffle, onManageExpenses }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
            <h1 className="text-2xl font-bold text-white">Gestión de Rifas</h1>
            <p className="text-slate-400 text-sm mt-1">Administre sus sorteos, premios y venta de tickets.</p>
        </div>
        <button
          onClick={onOpenCreateModal}
          className="flex items-center justify-center font-medium text-white bg-instagram-gradient hover:opacity-90 px-4 py-2 rounded-md text-sm transition-opacity w-full sm:w-auto shadow-lg shadow-orange-500/20"
        >
          <PlusCircle className="h-5 w-5 mr-2"/>
          Crear Nueva Rifa
        </button>
      </div>
      <RafflesTable 
        raffles={raffles} 
        sales={sales}
        onSellTicket={onSellTicket} 
        onEdit={onEditRaffle} 
        onDelete={onDeleteRaffle}
        onManageExpenses={onManageExpenses}
      />
    </div>
  );
};

export default RaffleManager;
