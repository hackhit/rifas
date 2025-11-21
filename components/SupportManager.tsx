
import React, { useState, useMemo, useEffect } from 'react';
import { SupportTicket, StaffProfile, KnowledgeArticle, TicketStatus, TicketPriority, Sale, Raffle, AuthUser, TicketEvaluation, TicketCategory } from '../types';
import { Search, Inbox, Book, BarChart2, Plus, AlertCircle, Clock, ChevronRight, User, AlertTriangle, Users, Zap, Timer, Activity, Radio, X, Type, Tag as TagIcon, AlignLeft, Save, Shield, Star, Trash2, CheckSquare } from 'lucide-react';
import SupportTicketDetail from './SupportTicketDetail';
import CreateTicketModal from './CreateTicketModal';

interface SupportManagerProps {
  tickets: SupportTicket[];
  agents: StaffProfile[];
  articles: KnowledgeArticle[];
  sales: Sale[]; 
  raffles: Raffle[]; 
  evaluations: TicketEvaluation[];
  currentUser: AuthUser;
  onUpdateTicket: (ticket: SupportTicket) => void;
  onCreateArticle: (article: KnowledgeArticle) => void;
  onAddTicket: (ticket: SupportTicket) => void;
  onDeleteTicket: (id: string) => void;
  onAssignTicket: (ticketId: string, agentId: string) => void;
  onEvaluateTicket: (evaluation: TicketEvaluation) => void;
  onUpdateStaff: (profile: StaffProfile) => void;
}

type SupportView = 'Dashboard' | 'Inbox' | 'Agents' | 'KnowledgeBase' | 'Evaluations' | 'Audit';

const SLA_WARNING_THRESHOLD_MS = 2 * 60 * 60 * 1000; // 2 Hours
const SIMULATION_INTERVAL = 5000; // 5 Seconds

const SupportManager: React.FC<SupportManagerProps> = ({ 
    tickets, agents, articles, sales, raffles, evaluations, currentUser, 
    onUpdateTicket, onCreateArticle, onAddTicket, onDeleteTicket, onAssignTicket, onEvaluateTicket, onUpdateStaff 
}) => {
  const [currentView, setCurrentView] = useState<SupportView>('Dashboard');
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // --- State for Modals ---
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [isArticleFormOpen, setIsArticleFormOpen] = useState(false);
  
  // --- Article Form State ---
  const [newArticle, setNewArticle] = useState<Partial<KnowledgeArticle>>({ title: '', category: 'General', content: '', tags: [] });
  const [tagInput, setTagInput] = useState('');

  // --- RTG State (Visual Only) ---
  const [liveActivity, setLiveActivity] = useState<{id: string, msg: string, type: 'ticket' | 'status' | 'sla', time: Date}[]>([]);
  
  // --- Permissions Check ---
  const isAdmin = currentUser.role === 'ADMINISTRATOR';
  const isAgent = currentUser.role === 'SALESPERSON' || agents.some(a => a.userId === currentUser.id); // Basic check, refine with real roles if needed
  const isClient = currentUser.role === 'REGISTERED_USER';

  // --- Derived Data ---
  
  // Filter tickets visible to current user
  const visibleTickets = useMemo(() => {
      if (isAdmin) return tickets;
      if (isAgent) {
          // Agents see tickets assigned to them OR unassigned tickets in their teams (simplified here to assigned)
          const myProfile = agents.find(a => a.userId === currentUser.id);
          if (!myProfile) return [];
          return tickets.filter(t => t.assignedAgentId === myProfile.id || !t.assignedAgentId); 
      }
      if (isClient) {
          return tickets.filter(t => t.clientId === currentUser.id);
      }
      return [];
  }, [tickets, currentUser, isAdmin, isAgent, isClient, agents]);

  // KPIs
  const openTickets = visibleTickets.filter(t => t.status !== TicketStatus.Closed && t.status !== TicketStatus.Resolved);
  const criticalTickets = visibleTickets.filter(t => t.priority === TicketPriority.Critical && t.status !== TicketStatus.Closed);
  
  // SLA Logic
  const { breachedTickets, warningTickets } = useMemo(() => {
    const now = new Date().getTime();
    const activeWithSla = visibleTickets.filter(t => 
        t.status !== TicketStatus.Closed && 
        t.status !== TicketStatus.Resolved && 
        t.slaDueDate
    );
    const breached = activeWithSla.filter(t => t.slaDueDate!.getTime() < now);
    const warning = activeWithSla.filter(t => {
        const due = t.slaDueDate!.getTime();
        return due > now && (due - now) < SLA_WARNING_THRESHOLD_MS;
    });
    return { breachedTickets: breached, warningTickets: warning };
  }, [visibleTickets]);

  // RTG Effect
  useEffect(() => {
    if (!isAdmin) return; // Only run simulation for admins
    const interval = setInterval(() => {
        if (Math.random() > 0.7) {
             const priorities = [TicketPriority.Low, TicketPriority.Medium, TicketPriority.High];
             const p = priorities[Math.floor(Math.random() * priorities.length)];
             setLiveActivity(prev => [
                { id: Math.random().toString(), msg: `Nuevo Ticket entrante: Prioridad ${p}`, type: 'ticket', time: new Date() },
                ...prev.slice(0, 4)
            ]);
        }
    }, SIMULATION_INTERVAL);
    return () => clearInterval(interval);
  }, [isAdmin]);

  // --- Render Helpers ---

  const renderStatusBadge = (status: TicketStatus) => {
      switch(status) {
          case TicketStatus.New: return <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px] border border-blue-500/30 uppercase font-bold">Nuevo</span>;
          case TicketStatus.InProgress: return <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 text-[10px] border border-yellow-500/30 uppercase font-bold">En Progreso</span>;
          case TicketStatus.WaitingClient: return <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 text-[10px] border border-purple-500/30 uppercase font-bold">Esperando</span>;
          case TicketStatus.Resolved: return <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 text-[10px] border border-green-500/30 uppercase font-bold">Resuelto</span>;
          default: return <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-400 text-[10px] border border-slate-600 uppercase font-bold">Cerrado</span>;
      }
  };

  const renderPriorityBadge = (p: TicketPriority) => {
      const color = p === TicketPriority.Critical ? 'text-red-500' : p === TicketPriority.High ? 'text-orange-400' : 'text-slate-400';
      return <span className={`text-xs font-bold ${color}`}>{p}</span>;
  };

  // --- Handlers ---

  const handleArticleSave = () => {
      if (!newArticle.title || !newArticle.content) return;
      const article: KnowledgeArticle = {
         id: `KB-${Math.random().toString(36).substr(2,6)}`,
         title: newArticle.title || 'Sin Título',
         category: newArticle.category || 'General',
         content: newArticle.content || '',
         tags: tagInput.split(',').map(t => t.trim()).filter(t => t !== ''),
         views: 0,
         lastUpdated: new Date()
      };
      onCreateArticle(article);
      setIsArticleFormOpen(false);
      setNewArticle({ title: '', category: 'General', content: '', tags: [] });
      setTagInput('');
  };

  const handleStaffToggle = (agentId: string) => {
      const agent = agents.find(a => a.id === agentId);
      if (agent) {
          onUpdateStaff({ ...agent, isAvailable: !agent.isAvailable });
      }
  };


  // --- Conditional Detail View ---
  if (selectedTicketId) {
      const ticket = tickets.find(t => t.id === selectedTicketId);
      const assignedAgent = agents.find(a => a.id === ticket?.assignedAgentId) || agents[0]; // Fallback
      
      if (ticket) {
          return (
              <SupportTicketDetail 
                ticket={ticket} 
                agent={assignedAgent} 
                sales={sales}
                raffles={raffles}
                onBack={() => setSelectedTicketId(null)}
                onUpdate={onUpdateTicket}
                currentUser={currentUser}
                allAgents={agents}
                onAssign={onAssignTicket}
                onEvaluate={onEvaluateTicket}
              />
          );
      }
  }

  // --- Navigation Tabs ---
  const navTabs = [
      { id: 'Dashboard', icon: BarChart2, label: 'Resumen', show: true },
      { id: 'Inbox', icon: Inbox, label: isClient ? 'Mis Tickets' : 'Bandeja de Entrada', show: true },
      { id: 'Agents', icon: Users, label: 'Equipo', show: isAdmin },
      { id: 'KnowledgeBase', icon: Book, label: 'Base de Conocimiento', show: true },
      { id: 'Evaluations', icon: Star, label: 'Calidad', show: isAdmin },
  ].filter(t => t.show);


  return (
    <div className="space-y-6 animate-fade-in h-full flex flex-col pb-20">
      {/* Header */}
      <div className="flex justify-between items-center shrink-0">
          <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center">
                  Mesa de Ayuda
                  {isAdmin && (
                    <span className="ml-3 flex items-center px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                        <span className="relative flex h-2 w-2 mr-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        <span className="text-[10px] text-green-400 font-bold uppercase">Live Ops</span>
                    </span>
                  )}
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                  {isClient ? 'Centro de soporte y ayuda.' : 'Gestión omnicanal de incidencias.'}
              </p>
          </div>
          {isClient && (
             <button onClick={() => setIsCreateTicketOpen(true)} className="bg-brand-purple hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-lg flex items-center transition-colors">
                  <Plus size={16} className="mr-2"/> Crear Ticket
             </button>
          )}
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-slate-900/50 p-1 rounded-xl border border-slate-800 w-fit shrink-0 overflow-x-auto">
          {navTabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setCurrentView(tab.id as SupportView)}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    currentView === tab.id ? 'bg-slate-800 text-white shadow-md ring-1 ring-white/10' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                  <tab.icon size={16} className="mr-2"/> {tab.label}
              </button>
          ))}
      </div>

      {/* --- VIEW: DASHBOARD --- */}
      {currentView === 'Dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-y-auto">
              
              {/* Alerts (Admin/Agent) */}
              {!isClient && (
                  <div className="lg:col-span-3 space-y-3">
                      {/* Live Feed */}
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center overflow-hidden relative">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-purple"></div>
                          <div className="mr-4 shrink-0 flex items-center text-brand-purple font-bold text-xs uppercase">
                              <Radio size={14} className="mr-2 animate-pulse"/> Live Feed
                          </div>
                          <div className="flex-1 overflow-hidden relative h-6">
                               {liveActivity.length > 0 ? (
                                   <div className="animate-fade-in-up absolute top-0 left-0 w-full transition-all duration-500">
                                       <span className="text-sm text-white font-medium">
                                           {liveActivity[0].time.toLocaleTimeString()} - {liveActivity[0].msg}
                                       </span>
                                   </div>
                               ) : <span className="text-sm text-slate-500 italic">Monitoreando actividad...</span>}
                          </div>
                      </div>
                      
                      {breachedTickets.length > 0 && (
                          <div className="bg-red-500/10 border border-red-500/40 p-4 rounded-xl flex justify-between items-center animate-pulse">
                              <div className="flex items-center">
                                  <AlertTriangle className="text-red-500 mr-3"/>
                                  <div>
                                      <h3 className="text-red-400 font-bold">SLA Vencido: {breachedTickets.length} Tickets</h3>
                                      <p className="text-red-400/70 text-xs">Atención requerida de inmediato.</p>
                                  </div>
                              </div>
                              <button onClick={() => setCurrentView('Inbox')} className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg">Ver</button>
                          </div>
                      )}
                  </div>
              )}

              {/* Stats Cards */}
              <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                      <div>
                          <p className="text-xs font-bold text-slate-500 uppercase">Tickets Abiertos</p>
                          <p className="text-3xl font-bold text-white mt-1">{openTickets.length}</p>
                      </div>
                      <div className="h-10 w-10 bg-blue-500/10 text-blue-400 rounded-lg flex items-center justify-center"><Inbox size={20}/></div>
                  </div>
                  <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                      <div>
                          <p className="text-xs font-bold text-slate-500 uppercase">{isClient ? 'Resueltos' : 'Críticos'}</p>
                          <p className="text-3xl font-bold text-white mt-1">{isClient ? visibleTickets.filter(t => t.status === TicketStatus.Resolved).length : criticalTickets.length}</p>
                      </div>
                      <div className="h-10 w-10 bg-red-500/10 text-red-400 rounded-lg flex items-center justify-center"><AlertCircle size={20}/></div>
                  </div>
                  {!isClient && (
                      <>
                        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase">Tiempo Respuesta</p>
                                <p className="text-3xl font-bold text-green-400 mt-1">
                                    {Math.round(agents.reduce((acc, curr) => acc + curr.performanceMetrics.avgResponseTime, 0) / (agents.length || 1))}m
                                </p>
                            </div>
                            <div className="h-10 w-10 bg-green-500/10 text-green-400 rounded-lg flex items-center justify-center"><Clock size={20}/></div>
                        </div>
                        <div className="glass-panel p-5 rounded-2xl flex items-center justify-between">
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase">CSAT Global</p>
                                <p className="text-3xl font-bold text-yellow-400 mt-1">4.8</p>
                            </div>
                            <div className="h-10 w-10 bg-yellow-500/10 text-yellow-400 rounded-lg flex items-center justify-center"><Star size={20}/></div>
                        </div>
                      </>
                  )}
              </div>
          </div>
      )}

      {/* --- VIEW: INBOX --- */}
      {currentView === 'Inbox' && (
          <div className="glass-panel rounded-2xl border border-slate-800 flex flex-col h-full overflow-hidden">
              <div className="p-4 border-b border-slate-800 flex gap-4 bg-slate-900/30 shrink-0">
                  <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-4 w-4"/>
                      <input type="text" placeholder="Buscar..." className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:border-brand-purple outline-none"/>
                  </div>
                  <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-brand-purple"
                  >
                      <option value="All">Todos</option>
                      <option value={TicketStatus.New}>Nuevos</option>
                      <option value={TicketStatus.InProgress}>En Progreso</option>
                      <option value={TicketStatus.Resolved}>Resueltos</option>
                  </select>
              </div>

              <div className="flex-1 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-900 text-xs font-bold text-slate-500 uppercase sticky top-0 z-10">
                          <tr>
                              <th className="px-6 py-3">Ref</th>
                              <th className="px-6 py-3">Asunto</th>
                              <th className="px-6 py-3">Cliente</th>
                              <th className="px-6 py-3 text-center">Estado</th>
                              {!isClient && <th className="px-6 py-3 text-center">Prioridad</th>}
                              {!isClient && <th className="px-6 py-3 text-center">Agente</th>}
                              <th className="px-6 py-3"></th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-sm">
                          {visibleTickets
                            .filter(t => statusFilter === 'All' || t.status === statusFilter)
                            .map(ticket => {
                                const assignedAgent = agents.find(a => a.id === ticket.assignedAgentId);
                                return (
                                  <tr key={ticket.id} onClick={() => setSelectedTicketId(ticket.id)} className="hover:bg-white/5 cursor-pointer group">
                                      <td className="px-6 py-4 font-mono text-xs text-slate-400">{ticket.publicId}</td>
                                      <td className="px-6 py-4">
                                          <div className="font-bold text-white">{ticket.title}</div>
                                          <div className="text-xs text-slate-500 truncate max-w-[200px]">{ticket.description}</div>
                                      </td>
                                      <td className="px-6 py-4 text-slate-300">{ticket.clientName}</td>
                                      <td className="px-6 py-4 text-center">{renderStatusBadge(ticket.status)}</td>
                                      {!isClient && <td className="px-6 py-4 text-center">{renderPriorityBadge(ticket.priority)}</td>}
                                      {!isClient && (
                                          <td className="px-6 py-4 text-center">
                                              {assignedAgent ? (
                                                  <span className="text-xs bg-slate-800 px-2 py-1 rounded text-white">{assignedAgent.displayName}</span>
                                              ) : <span className="text-xs text-slate-500">-</span>}
                                          </td>
                                      )}
                                      <td className="px-6 py-4 text-right"><ChevronRight size={18} className="text-slate-600 group-hover:text-white"/></td>
                                  </tr>
                                )
                          })}
                          {visibleTickets.length === 0 && (
                              <tr><td colSpan={7} className="text-center py-10 text-slate-500">No hay tickets para mostrar.</td></tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>
      )}

      {/* --- VIEW: AGENTS (Admin Only) --- */}
      {currentView === 'Agents' && isAdmin && (
          <div className="glass-panel rounded-2xl border border-slate-800 p-0 overflow-hidden">
              <div className="p-5 border-b border-slate-800 bg-slate-900/30">
                  <h3 className="font-bold text-white">Gestión del Equipo de Soporte</h3>
              </div>
              <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                      <thead className="bg-slate-900 text-xs text-slate-500 uppercase">
                          <tr>
                              <th className="px-6 py-3">Agente</th>
                              <th className="px-6 py-3">Rol</th>
                              <th className="px-6 py-3">Equipos</th>
                              <th className="px-6 py-3 text-center">Disponibilidad</th>
                              <th className="px-6 py-3 text-center">Carga Actual</th>
                              <th className="px-6 py-3 text-center">Rendimiento</th>
                              <th className="px-6 py-3 text-right">Acciones</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                          {agents.map(agent => (
                              <tr key={agent.id} className="hover:bg-white/5">
                                  <td className="px-6 py-4 font-bold text-white">{agent.displayName}</td>
                                  <td className="px-6 py-4 text-slate-300">{agent.role}</td>
                                  <td className="px-6 py-4">
                                      <div className="flex gap-1">
                                          {agent.teams.map(t => <span key={t} className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 text-slate-400">{t}</span>)}
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      <button 
                                        onClick={() => handleStaffToggle(agent.id)}
                                        className={`px-3 py-1 rounded-full text-xs font-bold ${agent.isAvailable ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
                                      >
                                          {agent.isAvailable ? 'Online' : 'Offline'}
                                      </button>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      <span className="text-white font-mono">{agent.currentActiveTickets} / {agent.maxActiveTickets}</span>
                                  </td>
                                  <td className="px-6 py-4 text-center">
                                      <span className="text-yellow-400 font-bold flex items-center justify-center">
                                          <Star size={12} className="mr-1 fill-current"/> {agent.performanceMetrics.csatScore}
                                      </span>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                      <button className="text-slate-400 hover:text-brand-purple">Editar</button>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      )}

      {/* --- VIEW: EVALUATIONS (Admin Only) --- */}
      {currentView === 'Evaluations' && isAdmin && (
           <div className="glass-panel rounded-2xl border border-slate-800 p-0 overflow-hidden">
               <div className="p-5 border-b border-slate-800 bg-slate-900/30 flex justify-between items-center">
                  <h3 className="font-bold text-white">Auditoría de Calidad (QA)</h3>
                  <div className="text-xs text-slate-400">Total Evaluaciones: {evaluations.length}</div>
              </div>
              <table className="w-full text-sm text-left">
                  <thead className="bg-slate-900 text-xs text-slate-500 uppercase">
                      <tr>
                          <th className="px-6 py-3">Fecha</th>
                          <th className="px-6 py-3">Ticket Ref</th>
                          <th className="px-6 py-3">Agente Evaluado</th>
                          <th className="px-6 py-3 text-center">Score Global</th>
                          <th className="px-6 py-3">Comentarios</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                      {evaluations.map(ev => {
                          const agentName = agents.find(a => a.id === ev.agentId)?.displayName || 'Unknown';
                          const ticketRef = tickets.find(t => t.id === ev.ticketId)?.publicId || ev.ticketId;
                          return (
                              <tr key={ev.id} className="hover:bg-white/5">
                                  <td className="px-6 py-4 text-slate-400">{ev.createdAt.toLocaleDateString()}</td>
                                  <td className="px-6 py-4 font-mono text-white">{ticketRef}</td>
                                  <td className="px-6 py-4 text-brand-purple">{agentName}</td>
                                  <td className="px-6 py-4 text-center">
                                      <div className="inline-flex items-center bg-yellow-500/10 text-yellow-400 px-2 py-1 rounded font-bold border border-yellow-500/20">
                                          <Star size={12} className="mr-1 fill-current"/> {ev.score}
                                      </div>
                                  </td>
                                  <td className="px-6 py-4 text-slate-300 italic">"{ev.comments}"</td>
                              </tr>
                          );
                      })}
                      {evaluations.length === 0 && (
                          <tr><td colSpan={5} className="text-center py-8 text-slate-500">No hay evaluaciones registradas.</td></tr>
                      )}
                  </tbody>
              </table>
           </div>
      )}

      {/* --- VIEW: KNOWLEDGE BASE --- */}
      {currentView === 'KnowledgeBase' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 overflow-y-auto">
              {articles.map(article => (
                  <div key={article.id} className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-brand-purple/50 transition-colors cursor-pointer group relative overflow-hidden">
                      <div className="flex justify-between items-start mb-4 relative z-10">
                          <span className="bg-slate-800 text-brand-purple text-[10px] font-bold px-2 py-1 rounded border border-slate-700 uppercase">
                              {article.category}
                          </span>
                          <Book size={18} className="text-slate-500 group-hover:text-white transition-colors"/>
                      </div>
                      <h3 className="font-bold text-white text-lg mb-2 group-hover:text-brand-purple transition-colors relative z-10">{article.title}</h3>
                      <p className="text-sm text-slate-400 line-clamp-3 relative z-10">{article.content}</p>
                      <div className="mt-4 pt-4 border-t border-slate-700/50 flex justify-between items-center text-xs text-slate-500 relative z-10">
                           <span>Visto {article.views} veces</span>
                      </div>
                  </div>
              ))}
              {(isAdmin || isAgent) && (
                <button 
                    onClick={() => setIsArticleFormOpen(true)}
                    className="glass-panel p-6 rounded-2xl border border-slate-800 border-dashed hover:border-slate-500 hover:bg-slate-800/50 transition-all flex flex-col items-center justify-center text-slate-500 hover:text-white min-h-[200px]"
                >
                    <Plus size={32} className="mb-2"/>
                    <span className="font-bold">Crear Nuevo Artículo</span>
                </button>
              )}
          </div>
      )}

      {/* Modals */}
      <CreateTicketModal 
        isOpen={isCreateTicketOpen} 
        onClose={() => setIsCreateTicketOpen(false)} 
        onCreate={onAddTicket} 
        currentUser={currentUser} 
      />
      
      {isArticleFormOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
             <div className="bg-slate-800 w-full max-w-2xl rounded-2xl border border-slate-700 shadow-xl p-6">
                  <h2 className="text-xl font-bold text-white mb-4">Nuevo Artículo</h2>
                  <input className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white mb-3" placeholder="Título" value={newArticle.title} onChange={e => setNewArticle({...newArticle, title: e.target.value})}/>
                  <textarea className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white mb-4 h-32" placeholder="Contenido" value={newArticle.content} onChange={e => setNewArticle({...newArticle, content: e.target.value})}/>
                  <div className="flex justify-end gap-2">
                      <button onClick={() => setIsArticleFormOpen(false)} className="px-4 py-2 text-slate-400">Cancelar</button>
                      <button onClick={handleArticleSave} className="px-4 py-2 bg-brand-purple text-white rounded font-bold">Guardar</button>
                  </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default SupportManager;
