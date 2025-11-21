
import React, { useState, useMemo, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import RaffleManager from './components/RaffleManager';
import ParticipantsManager from './components/ParticipantsManager';
import ReportsManager from './components/ReportsManager';
import ExpensesManager from './components/ExpensesManager';
import SupportManager from './components/SupportManager'; 
import SellTicketModal from './components/SellTicketModal';
import CreateRaffleModal from './components/CreateRaffleModal';
import CompletePaymentModal from './components/CompletePaymentModal';
import SettingsManager from './components/SettingsManager';
import RaffleExpensesModal from './components/RaffleExpensesModal';
import AuthScreen from './components/AuthScreen';
import UserProfile from './components/UserProfile';
import { Page, Raffle, Sale, PaymentStatus, Notification, AppSettings, Expense, SupportTicket, StaffProfile, TicketPriority, TicketStatus, KnowledgeArticle, RoleDefinition, Tenant, AuthUser, AuditLog, TicketEvaluation, SupportAgent } from './types';
import { INITIAL_COMPANY, INITIAL_PRICING_TIERS, INITIAL_TEMPLATES, INITIAL_USERS } from './constants';

const initialRaffles: Raffle[] = [
  { 
    id: 'R001', 
    name: 'Gran Rifa de Fin de Año', 
    prize: 'Toyota Corolla 2024', 
    ticketPrice: 40, 
    totalTickets: 1000, 
    soldTickets: 345, 
    lottery: 'Lotería de Caracas', 
    drawType: 'Triple A',
    startDate: new Date('2025-09-01T08:00:00'),
    drawDate: new Date('2025-12-20T21:00:00'),
    projectedSalesCurve: [5000, 12000, 25000, 40000], 
    partners: [
        { id: 'INV1', name: 'Grupo Inversionista A', investmentAmount: 15000, equityPercentage: 30 },
        { id: 'INV2', name: 'Socio Operativo B', investmentAmount: 5000, equityPercentage: 10 }
    ],
    expenses: [
        { id: 'E1', category: 'Costo Producción (Activo)', amount: 25000, description: 'Compra Vehículo Toyota', date: new Date('2024-09-01'), provider: 'Toyota Venezuela', reference: 'INV-8821', paymentMethod: 'Transferencia Bancaria' },
        { id: 'E2', category: 'Marketing y Adquisición', amount: 1200, description: 'Campaña Instagram Ads', date: new Date('2024-10-01'), provider: 'Meta Platforms', reference: 'ADS-221', paymentMethod: 'Tarjeta Corporativa' },
        { id: 'E3', category: 'Administrativo y Software', amount: 500, description: 'Pago Servidores y Dominio', date: new Date('2024-10-05'), provider: 'AWS', reference: 'AWS-SEP', paymentMethod: 'Tarjeta Corporativa' },
        { id: 'E4', category: 'Logística de Eventos', amount: 300, description: 'Alquiler Sonido Lanzamiento', date: new Date('2024-09-15'), provider: 'Eventos CCS', reference: 'EVT-001', paymentMethod: 'Pago Móvil' },
        { id: 'E5', category: 'Comisiones Bancarias', amount: 150, description: 'Fee Pasarela Pagos', date: new Date('2024-10-10'), provider: 'Banco Plaza', reference: 'COM-OCT', paymentMethod: 'Débito Automático' },
        { id: 'E6', category: 'Impuestos y Legal', amount: 400, description: 'Permiso Notariado', date: new Date('2024-09-10'), provider: 'Notaría Quinta', reference: 'LEG-123', paymentMethod: 'Transferencia Bancaria' }
    ]
  },
  { 
    id: 'R002', 
    name: 'Rifa - Finca El Paraiso', 
    prize: 'Finca El Paraiso', 
    ticketPrice: 25, 
    totalTickets: 10000, 
    soldTickets: 210, 
    lottery: 'Triple tachira',
    drawType: 'Terminal', 
    startDate: new Date('2024-09-15T08:00:00'),
    drawDate: new Date('2024-11-30T13:00:00'),
    projectedSalesCurve: [2000, 5000, 12500],
    partners: [
        { id: 'INV3', name: 'Inversionista Angel', investmentAmount: 8000, equityPercentage: 50 }
    ],
    expenses: [
        { id: 'E5', category: 'Costo Producción (Activo)', amount: 10500, description: 'Compra Moto Yamaha', date: new Date('2024-09-10'), provider: 'Yamaha Motors', reference: 'FAC-991', paymentMethod: 'Zelle' },
        { id: 'E6', category: 'Funcionamiento Plataforma', amount: 200, description: 'Mantenimiento Mensual', date: new Date('2024-10-01'), provider: 'Dev Team', reference: 'DEV-OCT', paymentMethod: 'Binance USDT' },
        { id: 'E7', category: 'Marketing y Adquisición', amount: 800, description: 'Influencers Motores', date: new Date('2024-10-05'), provider: 'Agencia Viral', reference: 'INF-002', paymentMethod: 'Transferencia Bancaria' }
    ]
  },
];

const initialSales: Sale[] = [
    { id: 'S001', operationId: 'OP-ASDF-1234', raffleId: 'R001', raffleName: 'Gran Rifa de Fin de Año', participant: { id: 'P01', name: 'Carlos', lastName: 'Rodriguez', idNumber: 'V12345678', phone: '+584125551234', city: 'Caracas', state: 'Distrito Capital' }, tickets: [1, 2, 3], ticketCount: 3, totalAmount: 110, paidAmount: 110, paymentStatus: PaymentStatus.Paid, saleDate: new Date('2024-10-15T10:00:00'), seller: 'Admin', acquisitionChannel: 'Instagram Ads', location: 'Caracas', paymentMethod: 'Binance (USDT)', approvalStatus: 'Approved' },
    { id: 'S002', operationId: 'OP-QWER-5678', raffleId: 'R001', raffleName: 'Gran Rifa de Fin de Año', participant: { id: 'P02', name: 'Ana', lastName: 'Gomez', idNumber: 'V18765432', phone: '+584245555678', city: 'Valencia', state: 'Carabobo' }, tickets: [5, 6, 7, 8, 9], ticketCount: 5, totalAmount: 190, paidAmount: 100, paymentStatus: PaymentStatus.Pending, saleDate: new Date('2024-10-28T14:30:00'), dueDate: new Date(Date.now() + 86400000), seller: 'Revendedor01', acquisitionChannel: 'Influencers', location: 'Valencia', paymentMethod: 'Pago Móvil', approvalStatus: 'Pending' },
    { id: 'S003', operationId: 'OP-ZXCV-9101', raffleId: 'R002', raffleName: 'Rifa Moto de Alta Cilindrada', participant: { id: 'P03', name: 'Luis', lastName: 'Martinez', idNumber: 'V9876543', phone: '+584165559101', city: 'Maracaibo', state: 'Zulia' }, tickets: [10], ticketCount: 1, totalAmount: 25, paidAmount: 0, paymentStatus: PaymentStatus.Overdue, saleDate: new Date('2024-10-20T11:00:00'), dueDate: new Date('2024-10-15T11:00:00'), seller: 'Admin', acquisitionChannel: 'Facebook Ads', location: 'Maracaibo', paymentMethod: 'Zelle', approvalStatus: 'Approved' },
    { id: 'S004', operationId: 'OP-TYUI-2233', raffleId: 'R001', raffleName: 'Gran Rifa de Fin de Año', participant: { id: 'P04', name: 'Maria', lastName: 'Perez', idNumber: 'V20222333', phone: '+584141112222', city: 'Barquisimeto', state: 'Lara' }, tickets: [15, 16], ticketCount: 2, totalAmount: 80, paidAmount: 80, paymentStatus: PaymentStatus.Paid, saleDate: new Date('2024-11-01T09:00:00'), seller: 'Admin', acquisitionChannel: 'Organic', location: 'Barquisimeto', paymentMethod: 'Efectivo USD', approvalStatus: 'Approved' },
    { id: 'S005', operationId: 'OP-GHJK-4455', raffleId: 'R002', raffleName: 'Rifa Moto de Alta Cilindrada', participant: { id: 'P05', name: 'Pedro', lastName: 'Castillo', idNumber: 'V15444555', phone: '+584129998888', city: 'Caracas', state: 'Distrito Capital' }, tickets: [20, 21, 22, 23, 24], ticketCount: 5, totalAmount: 125, paidAmount: 125, paymentStatus: PaymentStatus.Paid, saleDate: new Date('2024-11-02T16:00:00'), seller: 'Revendedor01', acquisitionChannel: 'Instagram Ads', location: 'Caracas', paymentMethod: 'Binance (USDT)', approvalStatus: 'Pending' }
];

const initialTickets: SupportTicket[] = [
    {
        id: 'T001', publicId: 'RF-2024-00123', clientId: 'P02', clientName: 'Ana Gomez', clientTier: 'Regular',
        channel: 'WhatsApp', language: 'es-VE',
        category: 'Pagos', subcategory: 'Pago Móvil no acreditado',
        priority: TicketPriority.High, status: TicketStatus.InProgress, impact: 'Financial',
        title: 'Reporte de Pago Móvil no reflejado',
        description: 'Hice el pago móvil hace 2 horas y no me llega el ticket digital. Adjunto comprobante.',
        createdAt: new Date(Date.now() - 3600000), updatedAt: new Date(),
        slaDueDate: new Date(Date.now() + 3600000), slaBreached: false,
        transactionId: 'S002', raffleId: 'R001',
        assignedAgentId: 'A01', assignedTeamId: 'Pagos',
        tags: ['Pago Móvil', 'Retraso', 'Verificación Manual'],
        interactions: [
            { id: 'I1', ticketId: 'T001', type: 'Message', authorType: 'Client', authorName: 'Ana Gomez', content: 'Hice el pago móvil hace 2 horas y no me llega el ticket digital.', timestamp: new Date(Date.now() - 3600000), visibleToClient: true },
            { id: 'I2', ticketId: 'T001', type: 'InternalNote', authorType: 'Agent', authorName: 'Agente 01', content: 'Revisando conciliación bancaria de Banesco. El monto coincide con referencia 123456.', timestamp: new Date(Date.now() - 1800000), visibleToClient: false }
        ]
    },
    {
        id: 'T002', publicId: 'RF-2024-00124', clientId: 'P03', clientName: 'Luis Martinez', clientTier: 'Riesgo',
        channel: 'Email', language: 'es-VE',
        category: 'Acceso', subcategory: 'Password Reset',
        priority: TicketPriority.Low, status: TicketStatus.New, impact: 'Low',
        title: 'No puedo entrar a mi perfil',
        description: 'Olvide mi contraseña y el correo de recuperación no llega.',
        createdAt: new Date(Date.now() - 7200000), updatedAt: new Date(Date.now() - 7200000),
        slaDueDate: new Date(Date.now() - 100000), slaBreached: true, 
        tags: ['Login', 'Email Delivery'],
        interactions: []
    },
    {
        id: 'T003', publicId: 'RF-2024-00125', clientId: 'P05', clientName: 'Pedro Castillo', clientTier: 'VIP',
        channel: 'Web', language: 'es-VE',
        category: 'Fraude', subcategory: 'Alerta Automática',
        priority: TicketPriority.Critical, status: TicketStatus.New, impact: 'Financial',
        title: 'Posible duplicidad de identidad',
        description: 'Sistema detectó IP sospechosa con múltiples intentos de pago fallidos.',
        riskScore: 85, transactionId: 'S005',
        createdAt: new Date(), updatedAt: new Date(),
        slaDueDate: new Date(Date.now() + 900000), slaBreached: false,
        tags: ['Riesgo', 'Automático', 'High Value'],
        interactions: [
             { id: 'I3', ticketId: 'T003', type: 'SystemEvent', authorType: 'System', authorName: 'RiskBot', content: 'Alerta de fraude generada automáticamente. Score: 85/100.', timestamp: new Date(), visibleToClient: false }
        ]
    }
];

const initialStaffProfiles: StaffProfile[] = [
    { 
        id: 'A01', userId: 'U-SELLER', displayName: 'Vendedor 1', role: 'Agent', 
        teams: ['General', 'Pagos'], specialties: ['Pagos Móviles', 'Ventas'],
        isAvailable: true, maxActiveTickets: 5, currentActiveTickets: 1,
        performanceMetrics: { ticketsClosed: 45, avgResponseTime: 15, avgResolutionTime: 2.5, csatScore: 4.8 }
    },
    { 
        id: 'A02', userId: 'U-FRAUD', displayName: 'Supervisor Fraude', role: 'Supervisor', 
        teams: ['Riesgo'], specialties: ['Fraude', 'Reembolsos'],
        isAvailable: true, maxActiveTickets: 3, currentActiveTickets: 1,
        performanceMetrics: { ticketsClosed: 12, avgResponseTime: 45, avgResolutionTime: 8, csatScore: 4.9 }
    },
     { 
        id: 'A03', userId: 'U-ADMIN', displayName: 'Admin Principal', role: 'Admin', 
        teams: ['Gerencia'], specialties: ['Todo'],
        isAvailable: true, maxActiveTickets: 10, currentActiveTickets: 0,
        performanceMetrics: { ticketsClosed: 120, avgResponseTime: 5, avgResolutionTime: 1, csatScore: 5.0 }
    }
];

const initialArticles: KnowledgeArticle[] = [
    { id: 'KB01', title: '¿Cómo reportar un pago móvil?', category: 'Pagos', content: 'Para reportar un pago móvil debe enviar captura al WhatsApp con la referencia...', tags: ['pagos'], views: 150, lastUpdated: new Date() },
    { id: 'KB02', title: 'Política de Reembolsos', category: 'Legal', content: 'Los reembolsos se procesan solo en caso de cancelación de la rifa...', tags: ['reembolso'], views: 45, lastUpdated: new Date() }
];

const initialRoles: RoleDefinition[] = [
    {
        id: 'ROLE_ADMIN', name: 'Administrador', description: 'Acceso total a todos los módulos.',
        isSystemRole: true,
        permissions: { 'Dashboard': ['read', 'write', 'delete', 'export'], 'Rifas': ['read', 'write', 'delete', 'export'], 'Participantes': ['read', 'write', 'delete', 'export'], 'Gastos': ['read', 'write', 'delete', 'export'], 'Soporte': ['read', 'write', 'delete', 'export'], 'Reportes': ['read', 'write', 'delete', 'export'], 'Configuración': ['read', 'write', 'delete', 'export'], 'AuditLog': ['read', 'export'] }
    },
    {
        id: 'ROLE_SELLER', name: 'Vendedor', description: 'Gestión de ventas.',
        isSystemRole: true,
        permissions: { 'Dashboard': ['read'], 'Rifas': ['read'], 'Participantes': ['read', 'write'], 'Gastos': [], 'Soporte': ['read'], 'Reportes': [], 'Configuración': [], 'AuditLog': [] }
    },
    {
        id: 'ROLE_AUDITOR', name: 'Auditor', description: 'Acceso de solo lectura.',
        isSystemRole: false,
        permissions: { 'Dashboard': ['read'], 'Rifas': ['read'], 'Participantes': ['read', 'export'], 'Gastos': ['read', 'export'], 'Soporte': ['read'], 'Reportes': ['read', 'export'], 'Configuración': ['read'], 'AuditLog': ['read'] }
    }
];

const initialTenants: Tenant[] = [
    { id: 'T001', name: 'Rifas La Favorita Principal', status: 'Active', domain: 'app.rifaslafavorita.com', plan: 'Enterprise', createdAt: new Date() }
];

const SETTINGS_STORAGE_KEY = 'rifasys_global_settings_v1';
const USER_STORAGE_KEY = 'rifasys_current_user_v1';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) {
          const parsed = JSON.parse(saved);
          // Re-hydrate date objects
          parsed.tokenExpiry = new Date(parsed.tokenExpiry);
          parsed.lastLogin = new Date(parsed.lastLogin);
          return parsed;
      }
      return null;
  });

  const [currentPage, setCurrentPage] = useState<Page>('Configuración');
  const [raffles, setRaffles] = useState<Raffle[]>(initialRaffles);
  const [sales, setSales] = useState<Sale[]>(initialSales);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  
  // Support Module State
  const [tickets, setTickets] = useState<SupportTicket[]>(initialTickets);
  const [staffProfiles, setStaffProfiles] = useState<StaffProfile[]>(initialStaffProfiles);
  const [kbArticles, setKbArticles] = useState<KnowledgeArticle[]>(initialArticles);
  const [evaluations, setEvaluations] = useState<TicketEvaluation[]>([]);
  
  // Global Settings State
  const [appSettings, setAppSettings] = useState<AppSettings>(() => {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
          try {
              const parsed = JSON.parse(saved);
              return {
                  ...parsed,
                  roles: parsed.roles || initialRoles,
                  tenants: parsed.tenants || initialTenants,
                  exchangeRates: {
                      ...parsed.exchangeRates,
                      mobilePayment: parsed.exchangeRates.mobilePayment || parsed.exchangeRates.binance || 50.00,
                      cop: parsed.exchangeRates.cop || 4100.00,
                      lastUpdated: new Date(parsed.exchangeRates.lastUpdated)
                  }
              };
          } catch (e) { console.error("Failed to parse settings", e); }
      }
      return {
          company: INITIAL_COMPANY,
          exchangeRates: { bcv: 45.50, binance: 52.10, mobilePayment: 51.00, cop: 4100.00, lastUpdated: new Date() },
          pricingTiers: INITIAL_PRICING_TIERS,
          users: INITIAL_USERS,
          messageTemplates: INITIAL_TEMPLATES,
          paymentMethods: ['Efectivo USD', 'Zelle', 'Binance (USDT)', 'Transferencia Bs', 'Pago Móvil', 'Transferencia COP (Colombia)', 'Nequi / Daviplata'],
          monthlyRevenueGoal: 10000,
          roles: initialRoles,
          tenants: initialTenants
      };
  });

  useEffect(() => { localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(appSettings)); }, [appSettings]);
  
  useEffect(() => { 
      if (currentUser) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      else localStorage.removeItem(USER_STORAGE_KEY);
  }, [currentUser]);

  // --- SESSION SECURITY CHECK ---
  useEffect(() => {
      if (!currentUser) return;

      const checkSession = () => {
          if (new Date() > currentUser.tokenExpiry) {
              console.warn("Session Token Expired. Logging out.");
              handleLogout();
              alert("Su sesión ha expirado por seguridad (4 horas). Por favor ingrese nuevamente.");
          }
      };

      // Check immediately and then every minute
      checkSession();
      const interval = setInterval(checkSession, 60000);
      return () => clearInterval(interval);
  }, [currentUser]);

  const [isSellModalOpen, setIsSellModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCompletePaymentModalOpen, setIsCompletePaymentModalOpen] = useState(false);
  const [isExpensesModalOpen, setIsExpensesModalOpen] = useState(false);
  
  const [selectedRaffle, setSelectedRaffle] = useState<Raffle | null>(null);
  const [editingRaffle, setEditingRaffle] = useState<Raffle | null>(null);
  const [raffleForExpenses, setRaffleForExpenses] = useState<Raffle | null>(null);
  const [saleToComplete, setSaleToComplete] = useState<Sale | null>(null);

  // --- Audit Log Helper ---
  const logAction = (action: string, details: string) => {
      if (!currentUser) return;
      const log: AuditLog = {
          id: Math.random().toString(36).substr(2, 9),
          action,
          userId: currentUser.id,
          userName: `${currentUser.firstName} ${currentUser.lastName}`,
          timestamp: new Date(),
          details,
          ipAddress: '192.168.1.105', // Simulated IP
          macAddress: '00:1B:44:11:3A:B7' // Simulated MAC
      };
      setAuditLogs(prev => [log, ...prev]);
  };

  const addNotification = (title: string, message: string, type: 'info' | 'warning' | 'success') => {
    setNotifications(prev => [{ id: Math.random().toString(36).substring(2, 9), title, message, type, timestamp: new Date(), read: false }, ...prev]);
  };

  const clearNotifications = () => setNotifications([]);
  const markNotificationAsRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const soldTicketsForRaffle = useMemo(() => {
    if (!selectedRaffle) return [];
    return sales.filter(sale => sale.raffleId === selectedRaffle.id).flatMap(sale => sale.tickets);
  }, [sales, selectedRaffle]);

  const handleNavigate = (page: Page) => { setCurrentPage(page); setIsMobileMenuOpen(false); };
  const openSellModal = (raffle: Raffle) => { setSelectedRaffle(raffle); setIsSellModalOpen(true); };
  const closeSellModal = () => { setIsSellModalOpen(false); setSelectedRaffle(null); };
  const openCreateModal = () => { setEditingRaffle(null); setIsCreateModalOpen(true); };
  const openEditModal = (raffle: Raffle) => { setEditingRaffle(raffle); setIsCreateModalOpen(true); }
  const closeCreateModal = () => { setIsCreateModalOpen(false); setEditingRaffle(null); };
  const openExpensesModal = (raffle: Raffle) => { setRaffleForExpenses(raffle); setIsExpensesModalOpen(true); };
  const closeExpensesModal = () => { setRaffleForExpenses(null); setIsExpensesModalOpen(false); };

  const handleSaveExpense = (expense: Expense) => {
      if (!raffleForExpenses) return;
      const updatedRaffle = { ...raffleForExpenses, expenses: [expense, ...raffleForExpenses.expenses] };
      setRaffles(prev => prev.map(r => r.id === raffleForExpenses.id ? updatedRaffle : r));
      setRaffleForExpenses(updatedRaffle); 
      logAction('ADD_EXPENSE', `Added expense of $${expense.amount} to raffle ${raffleForExpenses.name}`);
      addNotification('Gasto Registrado', `Se agregó un gasto de $${expense.amount} a ${raffleForExpenses.name}`, 'info');
  };

  const handleDeleteExpense = (expenseId: string) => {
      if (!raffleForExpenses) return;
      const updatedRaffle = { ...raffleForExpenses, expenses: raffleForExpenses.expenses.filter(e => e.id !== expenseId) };
      setRaffles(prev => prev.map(r => r.id === raffleForExpenses.id ? updatedRaffle : r));
      setRaffleForExpenses(updatedRaffle);
      logAction('DELETE_EXPENSE', `Deleted expense ${expenseId} from raffle ${raffleForExpenses.name}`);
  };

  const handleGlobalAddExpense = (raffleId: string, expense: Expense) => {
      setRaffles(prev => prev.map(r => r.id === raffleId ? { ...r, expenses: [expense, ...r.expenses] } : r));
      logAction('ADD_EXPENSE', `Added expense of $${expense.amount} to raffle ID ${raffleId}`);
      addNotification('Gasto Registrado', `Gasto de $${expense.amount} registrado exitosamente.`, 'info');
  };

  const handleGlobalDeleteExpense = (raffleId: string, expenseId: string) => {
      setRaffles(prev => prev.map(r => r.id === raffleId ? { ...r, expenses: r.expenses.filter(e => e.id !== expenseId) } : r));
      logAction('DELETE_EXPENSE', `Deleted expense ${expenseId} from raffle ID ${raffleId}`);
      addNotification('Gasto Eliminado', 'El registro ha sido eliminado.', 'info');
  };

  // --- Support Module Handlers ---

  const handleUpdateTicket = (updatedTicket: SupportTicket) => {
      setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
      logAction('UPDATE_TICKET', `Updated ticket ${updatedTicket.publicId} status: ${updatedTicket.status}`);
  };

  const handleAddTicket = (ticket: SupportTicket) => {
      setTickets(prev => [ticket, ...prev]);
      logAction('CREATE_TICKET', `Created ticket ${ticket.publicId}`);
      addNotification('Ticket Creado', `Ticket ${ticket.publicId} registrado.`, 'success');
  };

  const handleDeleteTicket = (ticketId: string) => {
      setTickets(prev => prev.filter(t => t.id !== ticketId));
      logAction('DELETE_TICKET', `Deleted ticket ID ${ticketId}`);
  };

  const handleAssignTicket = (ticketId: string, agentId: string) => {
      const agent = staffProfiles.find(a => a.id === agentId);
      const updatedTicket = tickets.find(t => t.id === ticketId);
      if (!updatedTicket || !agent) return;

      const newTicket = {
          ...updatedTicket,
          assignedAgentId: agentId,
          status: updatedTicket.status === TicketStatus.New ? TicketStatus.InProgress : updatedTicket.status,
          interactions: [...updatedTicket.interactions, {
              id: Math.random().toString(36).substr(2, 9),
              ticketId,
              type: 'SystemEvent',
              authorType: 'System',
              authorName: 'Sistema',
              content: `Ticket asignado a ${agent.displayName}`,
              timestamp: new Date(),
              visibleToClient: false
          } as any]
      };
      
      setTickets(prev => prev.map(t => t.id === ticketId ? newTicket : t));
      logAction('ASSIGN_TICKET', `Assigned ticket ${updatedTicket.publicId} to ${agent.displayName}`);
  };

  const handleEvaluateTicket = (evaluation: TicketEvaluation) => {
      setEvaluations(prev => [...prev, evaluation]);
      // Also link evaluation to ticket
      setTickets(prev => prev.map(t => t.id === evaluation.ticketId ? { ...t, evaluationId: evaluation.id } : t));
      logAction('EVALUATE_TICKET', `Evaluated ticket ${evaluation.ticketId} Score: ${evaluation.score}`);
      addNotification('Evaluación Guardada', 'La evaluación de desempeño ha sido registrada.', 'success');
  };

  const handleUpdateStaff = (profile: StaffProfile) => {
      setStaffProfiles(prev => prev.map(p => p.id === profile.id ? profile : p));
      logAction('UPDATE_STAFF', `Updated staff profile for ${profile.displayName}`);
  };

  const handleCreateArticle = (article: KnowledgeArticle) => { setKbArticles(prev => [article, ...prev]); addNotification('Base de Conocimiento', `Artículo "${article.title}" publicado.`, 'success'); };

  const openCompletePaymentModal = (sale: Sale) => { setSaleToComplete(sale); setIsCompletePaymentModalOpen(true); }
  const closeCompletePaymentModal = () => { setSaleToComplete(null); setIsCompletePaymentModalOpen(false); }

  const handleCompletePayment = () => {
    if (!saleToComplete) return;
    setSales(prevSales => prevSales.map(sale => sale.id === saleToComplete.id ? { ...sale, paidAmount: sale.totalAmount, paymentStatus: PaymentStatus.Paid, dueDate: undefined } : sale));
    logAction('COMPLETE_PAYMENT', `Completed payment for sale ${saleToComplete.operationId}`);
    addNotification('Pago Completado', `Pago total registrado para venta ${saleToComplete.operationId}`, 'success');
    closeCompletePaymentModal();
  };

  const handleSaveRaffle = (raffleData: Partial<Raffle>) => {
    // Only Admin can create/edit raffles
    if (currentUser?.role !== 'ADMINISTRATOR') {
        alert("Acceso Denegado. Solo administradores pueden editar rifas.");
        return;
    }

    if (editingRaffle) {
        setRaffles(prev => prev.map(r => r.id === editingRaffle.id ? { ...r, ...raffleData } : r));
        logAction('EDIT_RAFFLE', `Updated raffle ${editingRaffle.name}`);
        addNotification('Rifa Actualizada', `Rifa modificada exitosamente.`, 'info');
    } else {
        const newRaffle: Raffle = { id: `R${String(raffles.length + 1).padStart(3, '0')}`, name: raffleData.name || 'Nueva Rifa', prize: raffleData.prize || 'Premio', ticketPrice: raffleData.ticketPrice || 0, totalTickets: raffleData.totalTickets || 100, soldTickets: 0, lottery: raffleData.lottery || '', drawType: raffleData.drawType || 'Triple', startDate: raffleData.startDate || new Date(), drawDate: raffleData.drawDate || new Date(), expenses: [], partners: [] };
        setRaffles(prev => [...prev, newRaffle]);
        logAction('CREATE_RAFFLE', `Created raffle ${newRaffle.name}`);
        addNotification('Rifa Creada', `Nueva rifa creada.`, 'success');
    }
    closeCreateModal();
  };

  const handleDeleteRaffle = (raffleId: string) => {
      if (currentUser?.role !== 'ADMINISTRATOR') return;
      if(window.confirm('¿Está seguro de eliminar esta rifa?')) {
          setRaffles(prev => prev.filter(r => r.id !== raffleId));
          logAction('DELETE_RAFFLE', `Deleted raffle ID ${raffleId}`);
          addNotification('Rifa Eliminada', 'La rifa ha sido eliminada.', 'info');
      }
  };

  const handleSellTicket = (saleData: any): Sale => {
    const isApprovalRequired = currentUser?.role !== 'ADMINISTRATOR';
    const approvalStatus = isApprovalRequired ? 'Pending' : 'Approved';

    const newSale: Sale = { 
        id: `S${String(sales.length + 1).padStart(3, '0')}`, 
        operationId: `OP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`, 
        raffleId: saleData.raffleId, 
        raffleName: selectedRaffle?.name || 'N/A', 
        participant: { id: `P${String(sales.length + 1).padStart(2, '0')}`, ...saleData.participant }, 
        tickets: saleData.tickets, 
        ticketDetails: saleData.ticketDetails, 
        ticketCount: saleData.tickets.length, 
        totalAmount: saleData.totalAmount, 
        paidAmount: saleData.paidAmount, 
        paymentStatus: saleData.isAbono ? PaymentStatus.Pending : PaymentStatus.Paid, 
        saleDate: new Date(), 
        dueDate: saleData.isAbono ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) : undefined, 
        seller: currentUser?.firstName || 'Admin', 
        acquisitionChannel: 'Direct', 
        location: 'Caracas', 
        paymentMethod: saleData.paymentMethod,
        approvalStatus 
    };

    setSales(prev => [...prev, newSale]);
    
    // Only update sold count if approved immediately (Admin) or handle logic elsewhere. 
    // For now, we update count but Dashboard might filter 'Pending' ones if needed.
    setRaffles(prev => prev.map(r => r.id === saleData.raffleId ? { ...r, soldTickets: r.soldTickets + newSale.ticketCount } : r));
    
    logAction('SELL_TICKET', `Sold ${newSale.ticketCount} tickets to ${newSale.participant.name}. Approval: ${approvalStatus}`);
    addNotification('Venta Registrada', isApprovalRequired ? 'Venta enviada a aprobación del administrador.' : 'Venta aprobada automáticamente.', 'success');
    return newSale;
  };
  
  const handleApproveSale = (saleId: string) => {
      if (currentUser?.role !== 'ADMINISTRATOR') return;
      setSales(prev => prev.map(s => s.id === saleId ? { ...s, approvalStatus: 'Approved' } : s));
      logAction('APPROVE_SALE', `Approved sale ID ${saleId}`);
      addNotification('Aprobación', 'Venta aprobada correctamente.', 'success');
  };

  const handleRejectSale = (saleId: string) => {
      if (currentUser?.role !== 'ADMINISTRATOR') return;
      setSales(prev => prev.map(s => s.id === saleId ? { ...s, approvalStatus: 'Rejected', paymentStatus: PaymentStatus.Cancelled } : s));
      logAction('REJECT_SALE', `Rejected sale ID ${saleId}`);
      addNotification('Rechazo', 'Venta rechazada.', 'warning');
  };

  const handleUpdateProfile = (user: AuthUser) => {
      setCurrentUser(user);
      // In a real app, we would also update the backend
      logAction('UPDATE_PROFILE', `User ${user.id} updated profile.`);
      addNotification('Perfil Actualizado', 'Sus datos han sido guardados correctamente.', 'success');
  };

  const handleLogin = (user: AuthUser) => {
      setCurrentUser(user);
      // Default redirection based on role
      if (user.role === 'REGISTERED_USER') setCurrentPage('Rifas');
      else setCurrentPage('Dashboard');
      logAction('LOGIN', 'User logged in');
  };

  const handleLogout = () => {
      logAction('LOGOUT', 'User logged out');
      setCurrentUser(null);
  };
  
  // RBAC Route Protection / Rendering
  const renderPage = () => {
    if (!currentUser) return null;

    switch (currentPage) {
      case 'Rifas': 
          return <RaffleManager raffles={raffles} sales={sales} onSellTicket={openSellModal} onOpenCreateModal={openCreateModal} onEditRaffle={openEditModal} onDeleteRaffle={handleDeleteRaffle} onManageExpenses={openExpensesModal} />;
      case 'Participantes': 
          if (currentUser.role === 'REGISTERED_USER') return <div className="p-8 text-center text-slate-500">Acceso Restringido</div>;
          return <ParticipantsManager sales={sales} />;
      case 'Gastos': 
          if (currentUser.role !== 'ADMINISTRATOR') return <div className="p-8 text-center text-slate-500">Acceso Restringido</div>;
          return <ExpensesManager raffles={raffles} onAddExpense={handleGlobalAddExpense} onDeleteExpense={handleGlobalDeleteExpense} />;
      case 'Soporte': 
          return (
            <SupportManager 
                tickets={tickets} 
                agents={staffProfiles} 
                articles={kbArticles} 
                sales={sales} 
                raffles={raffles}
                evaluations={evaluations}
                currentUser={currentUser}
                onUpdateTicket={handleUpdateTicket} 
                onCreateArticle={handleCreateArticle}
                onAddTicket={handleAddTicket}
                onDeleteTicket={handleDeleteTicket}
                onAssignTicket={handleAssignTicket}
                onEvaluateTicket={handleEvaluateTicket}
                onUpdateStaff={handleUpdateStaff}
            />
          );
      case 'Reportes': 
          if (currentUser.role !== 'ADMINISTRATOR') return <div className="p-8 text-center text-slate-500">Acceso Restringido</div>;
          return <ReportsManager raffles={raffles} sales={sales} companyGoal={appSettings.monthlyRevenueGoal} />;
      case 'Configuración': 
          if (currentUser.role !== 'ADMINISTRATOR') return <div className="p-8 text-center text-slate-500">Acceso Restringido</div>;
          return <SettingsManager settings={{...appSettings, auditLogs}} onUpdateSettings={setAppSettings} />;
      case 'Perfil':
          return <UserProfile currentUser={currentUser} onUpdateProfile={handleUpdateProfile} />;
      case 'Dashboard': default: 
          if (currentUser.role === 'REGISTERED_USER') {
               // Simplified Dashboard for Users
               return (
                   <div className="space-y-6">
                       <h2 className="text-2xl font-bold text-white">Mis Rifas Disponibles</h2>
                       <RaffleManager raffles={raffles} sales={sales} onSellTicket={openSellModal} onOpenCreateModal={()=>{}} onEditRaffle={()=>{}} onDeleteRaffle={()=>{}} onManageExpenses={()=>{}} />
                   </div>
               );
          }
          return <Dashboard 
                    raffles={raffles.filter(r => r.drawDate > new Date())} 
                    sales={sales} 
                    onSellTicket={openSellModal} 
                    onCompletePayment={openCompletePaymentModal} 
                    pendingApprovals={currentUser.role === 'ADMINISTRATOR' ? sales.filter(s => s.approvalStatus === 'Pending') : []}
                    onApproveSale={handleApproveSale}
                    onRejectSale={handleRejectSale}
                 />;
    }
  };

  if (!currentUser) {
      return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-soft-bg overflow-hidden">
      <Sidebar 
          currentPage={currentPage} 
          onNavigate={handleNavigate} 
          isOpen={isMobileMenuOpen} 
          onClose={() => setIsMobileMenuOpen(false)} 
          currentUser={currentUser}
          onLogout={handleLogout}
      />
      <div className="flex-1 flex flex-col w-full">
        <Header notifications={notifications} onClearNotifications={clearNotifications} onMarkAsRead={markNotificationAsRead} onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden">
          {renderPage()}
        </main>
      </div>

      {selectedRaffle && <SellTicketModal isOpen={isSellModalOpen} onClose={closeSellModal} raffle={selectedRaffle} onSave={handleSellTicket} soldTickets={soldTicketsForRaffle} exchangeRates={appSettings.exchangeRates} pricingTiers={appSettings.pricingTiers} companyInfo={appSettings.company} currentUser={currentUser} />}
      <CreateRaffleModal isOpen={isCreateModalOpen} onClose={closeCreateModal} onSave={handleSaveRaffle} raffleToEdit={editingRaffle} />
      {raffleForExpenses && <RaffleExpensesModal isOpen={isExpensesModalOpen} onClose={closeExpensesModal} raffle={raffleForExpenses} onAddExpense={handleSaveExpense} onDeleteExpense={handleDeleteExpense} />}
      {saleToComplete && <CompletePaymentModal isOpen={isCompletePaymentModalOpen} onClose={closeCompletePaymentModal} onConfirm={handleCompletePayment} sale={saleToComplete} />}
    </div>
  );
};

export default App;
