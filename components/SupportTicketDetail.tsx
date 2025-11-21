
import React, { useState, useMemo, useEffect } from 'react';
import { SupportTicket, StaffProfile, TicketInteraction, TicketPriority, TicketStatus, Sale, PaymentStatus, Raffle, AuthUser, TicketEvaluation } from '../types';
import { ArrowLeft, Clock, Send, Lock, AlertTriangle, User, History, ShieldAlert, Zap, CheckCircle, Hash, Tag, Briefcase, Flag, Globe, ChevronDown, Paperclip, MoreVertical, Star, CheckSquare } from 'lucide-react';

interface SupportTicketDetailProps {
  ticket: SupportTicket;
  agent: StaffProfile; // The currently assigned agent
  allAgents: StaffProfile[]; // For re-assignment list
  sales: Sale[];
  raffles: Raffle[];
  currentUser: AuthUser;
  onBack: () => void;
  onUpdate: (ticket: SupportTicket) => void;
  onAssign: (ticketId: string, agentId: string) => void;
  onEvaluate: (evaluation: TicketEvaluation) => void;
}

const SupportTicketDetail: React.FC<SupportTicketDetailProps> = ({ ticket, agent, allAgents, sales, raffles, currentUser, onBack, onUpdate, onAssign, onEvaluate }) => {
  const [newMessage, setNewMessage] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>('');
  
  // Evaluation State
  const [showEvaluationForm, setShowEvaluationForm] = useState(false);
  const [evalScore, setEvalScore] = useState(5);
  const [evalComment, setEvalComment] = useState('');

  const isAdmin = currentUser.role === 'ADMINISTRATOR';
  const isAgent = currentUser.role === 'SALESPERSON';
  const isClient = currentUser.role === 'REGISTERED_USER';

  // --- SLA Timer ---
  useEffect(() => {
      if (!ticket.slaDueDate || ticket.status === TicketStatus.Resolved || ticket.status === TicketStatus.Closed) {
          setTimeLeft('');
          return;
      }
      const interval = setInterval(() => {
          const now = new Date().getTime();
          const due = new Date(ticket.slaDueDate!).getTime();
          const diff = due - now;

          if (diff < 0) setTimeLeft('VENCIDO');
          else {
              const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
              const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
              setTimeLeft(`${hours}h ${minutes}m`);
          }
      }, 60000);
      return () => clearInterval(interval);
  }, [ticket.slaDueDate, ticket.status]);

  // --- Context Data ---
  const context = useMemo(() => {
      // Find user by ID or string match if legacy data
      const customerSales = sales.filter(s => s.participant.id === ticket.clientId || s.participant.idNumber === ticket.clientId); 
      const totalSpent = customerSales.reduce((sum, s) => sum + s.paidAmount, 0);
      const pendingDebt = customerSales.filter(s => s.paymentStatus !== PaymentStatus.Paid).reduce((sum, s) => sum + (s.totalAmount - s.paidAmount), 0);
      const fraudAttempts = customerSales.filter(s => s.paymentStatus === PaymentStatus.Cancelled).length;
      
      const isHighRisk = (ticket.riskScore && ticket.riskScore > 70) || fraudAttempts > 0 || pendingDebt > 200;
      const linkedRaffle = ticket.raffleId ? raffles.find(r => r.id === ticket.raffleId) : null;
      const linkedTransaction = ticket.transactionId ? sales.find(s => s.id === ticket.transactionId) : null;

      return { totalSpent, pendingDebt, fraudAttempts, isHighRisk, customerSales, linkedRaffle, linkedTransaction };
  }, [sales, ticket, raffles]);

  const handleSendMessage = () => {
      if (!newMessage.trim()) return;
      const interaction: TicketInteraction = {
          id: Math.random().toString(36).substr(2, 9),
          ticketId: ticket.id,
          type: isInternalNote ? 'InternalNote' : 'Message',
          authorType: isAgent || isAdmin ? 'Agent' : 'Client',
          authorName: isAgent || isAdmin ? (agent?.displayName || currentUser.firstName) : currentUser.firstName,
          content: newMessage,
          timestamp: new Date(),
          visibleToClient: !isInternalNote
      };
      
      // Logic to change status automatically based on who is replying
      let newStatus = ticket.status;
      if (isAgent || isAdmin) {
          newStatus = TicketStatus.WaitingClient; // Agent replied -> Waiting for client
      } else if (isClient) {
          newStatus = TicketStatus.InProgress; // Client replied -> Back to progress
      }

      const updatedTicket = {
          ...ticket,
          interactions: [...ticket.interactions, interaction],
          updatedAt: new Date(),
          status: newStatus
      };
      onUpdate(updatedTicket);
      setNewMessage('');
  };

  const handleSubmitEvaluation = () => {
      if (!agent) return;
      const evaluation: TicketEvaluation = {
          id: Math.random().toString(36).substr(2, 9),
          ticketId: ticket.id,
          agentId: agent.id,
          evaluatorId: currentUser.id,
          score: evalScore,
          metrics: { responseTime: 5, solutionQuality: 5, procedureCompliance: 5 }, // Simplified for UI
          comments: evalComment,
          createdAt: new Date()
      };
      onEvaluate(evaluation);
      setShowEvaluationForm(false);
  };

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-120px)] animate-fade-in">
        
        {/* --- Header --- */}
        <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-4 shrink-0 pt-1">
            <div className="flex items-center">
                <button onClick={onBack} className="mr-4 text-slate-400 hover:text-white p-2 hover:bg-white/5 rounded-full transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-mono font-bold text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">{ticket.publicId}</span>
                        {ticket.slaDueDate && ticket.status !== TicketStatus.Resolved && ticket.status !== TicketStatus.Closed && (
                            <span className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded border ${timeLeft === 'VENCIDO' ? 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse' : 'bg-white/5 text-slate-400 border-white/10'}`}>
                                <Clock size={10} className="mr-1"/> SLA: {timeLeft}
                            </span>
                        )}
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                            ticket.status === TicketStatus.Resolved ? 'bg-green-500/20 text-green-400 border-green-500/30' : 
                            ticket.status === TicketStatus.New ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                            'bg-slate-700 text-slate-300 border-slate-600'
                        }`}>
                            {ticket.status}
                        </span>
                    </div>
                    <h1 className="text-xl font-bold text-white truncate max-w-lg">{ticket.title}</h1>
                </div>
            </div>
            
            <div className="flex items-center gap-3">
                {/* Priority Selector (Admin Only) */}
                {isAdmin && (
                    <div className="relative group">
                         <select
                            value={ticket.priority}
                            onChange={(e) => onUpdate({ ...ticket, priority: e.target.value as TicketPriority })}
                            className={`appearance-none pl-3 pr-8 py-1.5 rounded-full text-xs font-bold border cursor-pointer outline-none transition-all focus:ring-2 focus:ring-offset-1 focus:ring-offset-slate-900 ${
                                ticket.priority === TicketPriority.Critical ? 'bg-red-500/10 text-red-500 border-red-500/30' :
                                ticket.priority === TicketPriority.High ? 'bg-orange-500/10 text-orange-500 border-orange-500/30' :
                                'bg-white/5 text-slate-400 border-white/10'
                            }`}
                        >
                            {Object.values(TicketPriority).map(p => <option key={p} value={p} className="bg-slate-900 text-slate-300">{p}</option>)}
                        </select>
                        <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-current opacity-50"/>
                    </div>
                )}

                {/* Resolve Button (Agent/Admin) */}
                {(isAgent || isAdmin) && ticket.status !== TicketStatus.Resolved && ticket.status !== TicketStatus.Closed && (
                    <button 
                        onClick={() => onUpdate({ ...ticket, status: TicketStatus.Resolved, resolvedAt: new Date() })}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center shadow-lg shadow-emerald-900/20 transition-colors"
                    >
                        <CheckCircle size={16} className="mr-2"/> Resolver
                    </button>
                )}
            </div>
        </div>

        <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden min-h-0">
            
            {/* Left Column: Chat */}
            <div className="col-span-12 lg:col-span-8 flex flex-col glass-panel rounded-2xl overflow-hidden h-full relative">
                
                {/* Evaluation Banner (Admin Only, if Resolved) */}
                {isAdmin && (ticket.status === TicketStatus.Resolved || ticket.status === TicketStatus.Closed) && !ticket.evaluationId && (
                    <div className="bg-indigo-500/10 border-b border-indigo-500/20 p-3 flex justify-between items-center">
                        <span className="text-indigo-400 text-sm font-bold flex items-center"><Star size={16} className="mr-2"/> Calidad: Este ticket requiere evaluación.</span>
                        <button onClick={() => setShowEvaluationForm(!showEvaluationForm)} className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1 rounded font-bold">Calificar Agente</button>
                    </div>
                )}

                {/* Evaluation Form */}
                {showEvaluationForm && (
                    <div className="p-4 bg-slate-900 border-b border-slate-700 animate-fade-in">
                        <h4 className="text-white font-bold text-sm mb-3">Evaluación de Desempeño: {agent?.displayName}</h4>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-slate-400 text-xs uppercase font-bold">Score:</span>
                            {[1,2,3,4,5].map(s => (
                                <button key={s} onClick={() => setEvalScore(s)} className={`p-1 rounded hover:bg-white/10 ${evalScore >= s ? 'text-yellow-400' : 'text-slate-600'}`}>
                                    <Star size={20} fill={evalScore >= s ? "currentColor" : "none"}/>
                                </button>
                            ))}
                        </div>
                        <textarea value={evalComment} onChange={e => setEvalComment(e.target.value)} placeholder="Comentarios sobre la gestión..." className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs text-white mb-2"/>
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setShowEvaluationForm(false)} className="text-xs text-slate-400 px-2">Cancelar</button>
                            <button onClick={handleSubmitEvaluation} className="text-xs bg-green-600 text-white px-3 py-1 rounded">Guardar Evaluación</button>
                        </div>
                    </div>
                )}
                
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-transparent to-black/20">
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 bg-black/20 px-3 py-1 rounded-full">
                            Ticket Creado: {ticket.createdAt.toLocaleDateString()}
                        </span>
                    </div>

                    {/* Initial Description */}
                    <div className="flex gap-4">
                         <div className="h-10 w-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-bold shrink-0 border border-white/10 shadow-lg">
                            {ticket.clientName.charAt(0)}
                         </div>
                         <div className="flex-1 max-w-[85%]">
                             <div className="flex items-baseline justify-between mb-1">
                                 <span className="font-bold text-white text-sm">{ticket.clientName} (Cliente)</span>
                                 <span className="text-xs text-slate-500">{ticket.createdAt.toLocaleTimeString()}</span>
                             </div>
                             <div className="bg-white/5 p-5 rounded-2xl rounded-tl-none border border-white/10 text-sm text-slate-200 leading-relaxed shadow-sm">
                                 {ticket.description}
                             </div>
                         </div>
                    </div>

                    {ticket.interactions.map((msg) => {
                        // Hide internal notes from client
                        if (isClient && !msg.visibleToClient) return null;

                        return (
                        <div key={msg.id} className={`flex gap-4 ${msg.authorType === 'Agent' ? 'flex-row-reverse' : ''}`}>
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white font-bold shrink-0 shadow-lg ${
                                msg.authorType === 'Agent' ? 'bg-gradient-to-br from-brand-purple to-purple-600' : 
                                msg.authorType === 'System' ? 'bg-slate-700' : 'bg-slate-800'
                            }`}>
                                {msg.authorType === 'System' ? <Zap size={16}/> : msg.authorName.charAt(0)}
                            </div>
                            
                            <div className={`flex-1 max-w-[85%] ${msg.authorType === 'Agent' ? 'text-right' : ''}`}>
                                <div className={`flex items-baseline mb-1 ${msg.authorType === 'Agent' ? 'justify-end' : 'justify-between'}`}>
                                    <span className="font-bold text-white text-sm">{msg.authorName}</span>
                                    <span className="text-xs text-slate-500 ml-2">{msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                
                                {msg.type === 'InternalNote' ? (
                                    <div className="bg-yellow-500/5 border border-yellow-500/20 p-4 rounded-2xl text-sm text-yellow-200/80 text-left relative backdrop-blur-sm">
                                        <div className="flex items-center gap-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-yellow-500 border-b border-yellow-500/10 pb-1">
                                            <Lock size={10}/> Nota Privada
                                        </div>
                                        {msg.content}
                                    </div>
                                ) : msg.type === 'SystemEvent' ? (
                                     <div className="bg-black/20 border border-white/5 p-3 rounded-xl text-xs text-slate-400 font-mono text-center flex items-center justify-center mx-auto w-fit">
                                         <Zap size={12} className="mr-2 text-slate-500"/>
                                         {msg.content}
                                     </div>
                                ) : (
                                    <div className={`p-4 rounded-2xl border text-sm text-left shadow-md leading-relaxed ${
                                        msg.authorType === 'Agent' 
                                        ? 'bg-brand-purple text-white border-transparent rounded-tr-none' 
                                        : 'bg-slate-800 border-slate-700 text-slate-300 rounded-tl-none'
                                    }`}>
                                        {msg.content}
                                    </div>
                                )}
                            </div>
                        </div>
                    )})}
                </div>

                {/* Input Area */}
                {ticket.status !== TicketStatus.Closed && (
                    <div className="p-4 bg-black/20 border-t border-white/5 shrink-0">
                        {(isAgent || isAdmin) && (
                            <div className="flex items-center gap-3 mb-3">
                                <div className="flex p-1 bg-black/30 rounded-lg border border-white/5">
                                    <button onClick={() => setIsInternalNote(false)} className={`text-xs font-bold px-3 py-1.5 rounded-md transition-all ${!isInternalNote ? 'bg-brand-purple text-white shadow-glow' : 'text-slate-500 hover:text-white'}`}>
                                        Público
                                    </button>
                                    <button onClick={() => setIsInternalNote(true)} className={`text-xs font-bold px-3 py-1.5 rounded-md transition-all flex items-center ${isInternalNote ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' : 'text-slate-500 hover:text-white'}`}>
                                        <Lock size={10} className="mr-1"/> Nota Interna
                                    </button>
                                </div>
                            </div>
                        )}
                        <div className={`relative rounded-xl border overflow-hidden transition-colors shadow-inner ${isInternalNote ? 'border-yellow-500/20 bg-yellow-500/5' : 'border-white/10 bg-white/5'}`}>
                            <textarea 
                                value={newMessage}
                                onChange={e => setNewMessage(e.target.value)}
                                placeholder={isInternalNote ? "Escribe una nota visible solo para el equipo..." : "Escribe tu respuesta..."}
                                className="w-full bg-transparent text-white text-sm p-4 outline-none min-h-[80px] resize-none placeholder-slate-600"
                            />
                            <div className="flex justify-between items-center p-2 px-3 bg-black/20 border-t border-white/5">
                                <div className="flex gap-1">
                                    <button className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"><Paperclip size={16}/></button>
                                </div>
                                <button 
                                    onClick={handleSendMessage}
                                    disabled={!newMessage.trim()}
                                    className={`px-6 py-2 rounded-lg text-sm font-bold flex items-center transition-all shadow-lg ${
                                        isInternalNote 
                                        ? 'bg-yellow-600 hover:bg-yellow-500 text-white' 
                                        : 'bg-white text-black hover:bg-slate-200'
                                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    <Send size={16} className="mr-2"/> {isInternalNote ? 'Guardar' : 'Enviar'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Column: Info */}
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 overflow-y-auto min-h-0 pr-1 scrollbar-thin">
                
                {/* Admin/Agent Controls */}
                {!isClient && (
                     <div className="glass-panel rounded-2xl p-5 border border-white/5">
                        <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center mb-4"><Flag size={14} className="mr-2"/> Gestión</h3>
                        <div className="space-y-4">
                             <div>
                                <label className="text-[10px] text-slate-400 uppercase font-bold mb-1 block">Asignado a</label>
                                {isAdmin ? (
                                    <select 
                                        value={ticket.assignedAgentId || ''}
                                        onChange={(e) => onAssign(ticket.id, e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-white outline-none"
                                    >
                                        <option value="">Sin Asignar</option>
                                        {allAgents.map(a => <option key={a.id} value={a.id}>{a.displayName}</option>)}
                                    </select>
                                ) : (
                                    <div className="flex items-center text-sm text-white p-2 bg-slate-800 rounded border border-slate-700">
                                        <div className="h-5 w-5 rounded-full bg-brand-purple flex items-center justify-center text-[10px] mr-2 font-bold">
                                            {agent?.displayName?.charAt(0) || '?'}
                                        </div>
                                        {agent?.displayName || 'Sin Asignar'}
                                    </div>
                                )}
                             </div>
                        </div>
                     </div>
                )}

                {/* Customer Card */}
                <div className="glass-panel rounded-2xl p-0 border border-white/5 overflow-hidden">
                     <div className="p-4 border-b border-white/5 bg-white/[0.02] flex justify-between items-center">
                         <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center">
                             <User size={14} className="mr-2"/> Cliente
                         </h3>
                         {ticket.clientTier && (
                             <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                                 ticket.clientTier === 'VIP' ? 'bg-brand-purple/20 text-brand-purple border-brand-purple/30' : 
                                 'bg-white/5 text-slate-400 border-white/10'
                             }`}>
                                 {ticket.clientTier}
                             </span>
                         )}
                     </div>
                     <div className="p-5">
                        <div className="flex items-center mb-6">
                            <div className="h-12 w-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-lg font-bold text-white">
                                {ticket.clientName.charAt(0)}
                            </div>
                            <div className="ml-3 overflow-hidden">
                                <div className="font-bold text-white truncate">{ticket.clientName}</div>
                                <div className="text-xs text-slate-400 truncate">ID: {ticket.clientId}</div>
                            </div>
                        </div>

                        {context.isHighRisk && (
                            <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start mb-4">
                                <ShieldAlert size={16} className="text-red-500 mr-2 mt-0.5 shrink-0"/>
                                <div>
                                    <p className="text-xs font-bold text-red-400 uppercase">Riesgo Detectado</p>
                                    <p className="text-[10px] text-red-300/60 mt-1">Fraude: {context.fraudAttempts} intentos</p>
                                </div>
                            </div>
                        )}

                        {!isClient && (
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-black/20 p-3 rounded-xl text-center border border-white/5">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">LTV</p>
                                    <p className="text-sm font-bold text-white">${context.totalSpent}</p>
                                </div>
                                <div className="bg-black/20 p-3 rounded-xl text-center border border-white/5">
                                    <p className="text-[10px] text-slate-500 uppercase font-bold">Deuda</p>
                                    <p className={`text-sm font-bold ${context.pendingDebt > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                                        ${context.pendingDebt}
                                    </p>
                                </div>
                            </div>
                        )}
                     </div>
                </div>

                {/* Context Card */}
                {(context.linkedRaffle || context.linkedTransaction) && (
                    <div className="glass-panel rounded-2xl p-0 border border-white/5 overflow-hidden">
                        <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                            <h3 className="text-xs font-bold text-slate-500 uppercase flex items-center">
                                <Briefcase size={14} className="mr-2"/> Contexto
                            </h3>
                        </div>
                        <div className="p-4 space-y-2">
                            {context.linkedRaffle && (
                                <div className="flex items-center p-3 bg-white/5 rounded-xl border border-white/5">
                                    <Tag size={14} className="text-brand-purple mr-3"/>
                                    <div className="truncate">
                                        <p className="text-[10px] text-slate-500 uppercase font-bold">Rifa</p>
                                        <p className="text-sm font-bold text-white truncate">{context.linkedRaffle.name}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default SupportTicketDetail;
