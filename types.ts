
export enum PaymentStatus {
  Paid = 'Pagado',
  Pending = 'Abonado',
  Overdue = 'Vencido',
  Cancelled = 'Rechazado',
}

export interface Participant {
  id: string;
  name: string;
  lastName: string;
  idNumber: string;
  phone: string;
  email?: string;
  city?: string; // Added for Geo Risk Report
  state?: string;
}

export type ExpenseCategory = 
  | 'Marketing y Adquisición'
  | 'Logística de Eventos'
  | 'Administrativo y Software'
  | 'Funcionamiento Plataforma'
  | 'Fondo de Contingencia'
  | 'Gastos de Alimentación'
  | 'Costo Producción (Activo)'
  | 'Comisiones Bancarias' // Added for Payment Risk Report
  | 'Impuestos y Legal'    // Added for Fiscal Report
  | 'Otros';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  date: Date;
  // Extended fields for real-world accounting
  provider?: string; // e.g., 'Meta Platforms', 'Toyota Cars'
  reference?: string; // Invoice ID or Transaction Ref
  paymentMethod?: string; // e.g., 'Corporate Card', 'Bank Transfer'
}

export interface Partner {
    id: string;
    name: string;
    investmentAmount: number;
    equityPercentage: number; // Share of profit
}

export interface Raffle {
  id: string;
  name: string;
  prize: string;
  ticketPrice: number; // For single ticket
  totalTickets: number;
  soldTickets: number;
  lottery: string;
  drawType: string; // New: Modalidad (Triple, Terminal, Signo)
  startDate: Date; // New: Inicio de Campaña
  drawDate: Date;  // Fin de Campaña / Sorteo
  expenses: Expense[]; 
  partners?: Partner[]; // For Investor Report
  projectedSalesCurve?: number[]; // For Cashflow Projection (simple array of monthly targets)
  status?: 'Active' | 'Closed' | 'Draft';
}

export interface TicketDetail {
  number: number;
  unitPrice: number;
  paidAmount: number;
}

export type AcquisitionChannel = 'Instagram Ads' | 'Facebook Ads' | 'Influencers' | 'Organic' | 'Referral' | 'Direct';

export interface Sale {
  id: string;
  operationId: string;
  raffleId: string;
  raffleName: string;
  participant: Participant;
  tickets: number[];
  ticketDetails?: TicketDetail[];
  ticketCount: number;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  saleDate: Date;
  dueDate?: Date;
  seller: string;
  acquisitionChannel?: AcquisitionChannel; // For ROI Marketing Report
  location?: string; // For Geo Risk Report
  paymentMethod?: string; // For Payment Risk Report
  approvalStatus?: 'Pending' | 'Approved' | 'Rejected';
  receiptImage?: string; // New: Base64 image of payment receipt
}

export interface AuditLog {
  id: string;
  action: string;
  userId: string;
  userName: string;
  timestamp: Date;
  details: string;
  ipAddress: string;
  macAddress: string; // Simulated
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  timestamp: Date;
  read: boolean;
}

export type PricingTier = {
  tickets: number;
  price: number;
};

export type Page = 'Dashboard' | 'Rifas' | 'Participantes' | 'Gastos' | 'Reportes' | 'Configuración' | 'Soporte' | 'AuditLog' | 'Perfil';

// Contact Log Types
export type ContactMethod = 'WhatsApp' | 'Llamada' | 'Email' | 'SMS';
export type ContactOutcome = 'Contestado' | 'Sin respuesta' | 'Mensaje enviado' | 'Número equivocado' | 'Promesa de Pago';

export interface ContactLog {
  id: string;
  date: Date;
  method: ContactMethod;
  outcome: ContactOutcome;
  notes?: string;
  adminUser: string;
}

// Financial & Banking Types
export interface ExchangeRates {
  bcv: number;
  binance: number;
  mobilePayment: number;
  cop: number; // Colombian Peso
  lastUpdated: Date;
}

export interface Bank {
  code: string;
  name: string;
}

// --- World-Class Configuration Types ---

export type UserRole = 'ADMINISTRATOR' | 'SALESPERSON' | 'REGISTERED_USER';

export interface AuthUser {
  id: string;
  idNumber: string; // Normalized (Numeric String)
  firstName: string; // Normalized (UPPERCASE)
  lastName: string;  // Normalized (UPPERCASE)
  email?: string;
  role: UserRole;
  lastLogin?: Date;
  token: string; // Security Token for API/Cloudflare
  tokenExpiry: Date; // Session Expiry (4 hours)
  profileImage?: string; // Base64
  idDocumentImage?: string; // Base64
  documentHash?: string; // SHA-256 Hash for integrity
}

export interface SystemUser {
  id: string;
  name: string;
  role: string;
  active: boolean;
  monthlySalesTarget: number; // For management reports
}

export interface MessageTemplate {
  id: string;
  name: string;
  content: string; 
}

export interface CompanyInfo {
  name: string;
  supportPhone: string;
  email: string;
  address?: string;
  website?: string;
  logo?: string; // Base64 or URL for the company logo/raffle image
}

// --- RBAC & Tenants ---

export type PermissionScope = 'read' | 'write' | 'delete' | 'export';
export type ModuleName = 'Dashboard' | 'Rifas' | 'Participantes' | 'Gastos' | 'Soporte' | 'Reportes' | 'Configuración';

export interface RoleDefinition {
    id: string;
    name: string;
    description: string;
    isSystemRole: boolean; // If true, cannot be deleted
    permissions: Record<string, PermissionScope[]>; // Key is ModuleName
}

export interface Tenant {
    id: string;
    name: string;
    status: 'Active' | 'Suspended';
    domain: string;
    plan: 'Enterprise' | 'Standard';
    createdAt: Date;
}

export interface AppSettings {
  company: CompanyInfo;
  exchangeRates: ExchangeRates;
  pricingTiers: PricingTier[];
  users: SystemUser[];
  messageTemplates: MessageTemplate[];
  paymentMethods: string[]; // Active payment methods
  monthlyRevenueGoal: number; // Global company goal
  // New RBAC & Tenants fields
  roles: RoleDefinition[];
  tenants: Tenant[];
}

// --- WORLD-CLASS SUPPORT MODULE TYPES ---

export enum TicketPriority {
  Low = 'Baja',
  Medium = 'Media',
  High = 'Alta',
  Critical = 'Crítica'
}

export enum TicketStatus {
  New = 'Nuevo',
  InProgress = 'En Progreso',
  WaitingClient = 'Esperando Cliente',
  WaitingThirdParty = 'Esperando Tercero',
  Resolved = 'Resuelto',
  Closed = 'Cerrado'
}

export type TicketCategory = 'Pagos' | 'Acceso' | 'Fraude' | 'Reclamo Premio' | 'Comercial' | 'Sistema' | 'General';
export type TicketChannel = 'WhatsApp' | 'Email' | 'Web' | 'Llamada' | 'App';

// 1.3 Perfil de Staff (Agentes/Vendedores)
export interface StaffProfile {
  id: string; // Linked to AuthUser ID or SystemUser ID
  userId: string; 
  displayName: string;
  role: 'Agent' | 'Supervisor' | 'Admin' | 'Seller';
  teams: string[]; // ['L1', 'Pagos', 'Fraude']
  specialties: string[]; // ['Payments', 'Technical']
  isAvailable: boolean;
  maxActiveTickets: number;
  currentActiveTickets: number;
  performanceMetrics: {
      ticketsClosed: number;
      avgResponseTime: number; // minutes
      avgResolutionTime: number; // hours
      csatScore: number; // 1-5
  };
}

// 1.4 Interacciones
export interface TicketInteraction {
  id: string;
  ticketId: string;
  type: 'Message' | 'InternalNote' | 'SystemEvent';
  authorType: 'Client' | 'Agent' | 'System';
  authorName: string;
  content: string;
  timestamp: Date;
  visibleToClient: boolean;
  channel?: TicketChannel;
  attachments?: string[]; 
}

// 1.6 Evaluación de Gestión (Performance Review)
export interface TicketEvaluation {
    id: string;
    ticketId: string;
    agentId: string;
    evaluatorId: string;
    score: number; // 1-5 Global
    metrics: {
        responseTime: number; // 1-5
        solutionQuality: number; // 1-5
        procedureCompliance: number; // 1-5
    };
    comments: string;
    createdAt: Date;
}

// 1.1 Ticket de Soporte (Nucleo)
export interface SupportTicket {
  // Identificación Básica
  id: string;
  publicId: string; // RF-2025-000123
  channel: TicketChannel;
  language: string; // 'es-VE', 'es-CO'
  
  // Vinculación de Negocio
  clientId: string; // AuthUser ID or Participant ID
  clientName: string; // Denormalized
  clientTier?: 'VIP' | 'Regular' | 'Nuevo' | 'Riesgo';
  raffleId?: string;
  transactionId?: string; // Linked Payment/Sale
  riskScore?: number; // 0-100
  
  // Clasificación
  category: TicketCategory;
  subcategory?: string;
  
  // Prioridad y Estado
  priority: TicketPriority;
  status: TicketStatus;
  impact?: 'Low' | 'Financial' | 'Legal' | 'Reputational';
  
  // Contenido
  title: string;
  description: string;
  attachments?: string[]; // Base64 or URLs
  
  // Gestión Operativa
  assignedAgentId?: string;
  assignedTeamId?: string;
  tags: string[];
  
  // Tiempos y SLAs
  createdAt: Date;
  updatedAt: Date;
  slaDueDate?: Date; // When is the next SLA breach?
  slaBreached: boolean;
  firstResponseAt?: Date;
  resolvedAt?: Date;
  closedAt?: Date;

  interactions: TicketInteraction[];
  evaluationId?: string; // Link to TicketEvaluation if exists
}

// 1.5 Base de Conocimiento
export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  views: number;
  lastUpdated: Date;
}

// 1.2 Cliente (Vista Soporte)
export interface CustomerSupportProfile {
    id: string;
    name: string;
    email: string;
    phone: string;
    tier: 'VIP' | 'Regular' | 'Nuevo' | 'Riesgo';
    status: 'Active' | 'Suspended' | 'Blocked';
    totalBet: number;
    totalWon: number;
    riskFlags: number; // Count of fraud alerts
    kycStatus: 'Verified' | 'Pending' | 'None';
    openTicketsCount: number;
}

// Use SupportAgent as alias for StaffProfile in contexts where we iterate agents
export type SupportAgent = StaffProfile;
