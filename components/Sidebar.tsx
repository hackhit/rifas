
import React from 'react';
import { Home, BarChart2, Ticket, Users, Settings, LifeBuoy, LogOut, X, Wallet, Shield, UserCircle } from 'lucide-react';
import { Page, AuthUser } from '../types';

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate, isOpen, onClose, currentUser, onLogout }) => {
  
  // Filter items based on Role
  const getNavItems = () => {
    const role = currentUser?.role;

    const allItems = [
      { id: 'Dashboard', icon: Home, label: 'Resumen', roles: ['ADMINISTRATOR', 'SALESPERSON'] },
      { id: 'Rifas', icon: Ticket, label: 'Rifas', roles: ['ADMINISTRATOR', 'SALESPERSON', 'REGISTERED_USER'] },
      { id: 'Participantes', icon: Users, label: 'Participantes', roles: ['ADMINISTRATOR', 'SALESPERSON'] },
      { id: 'Gastos', icon: Wallet, label: 'Finanzas', roles: ['ADMINISTRATOR'] },
      { id: 'Soporte', icon: LifeBuoy, label: 'Help Desk', roles: ['ADMINISTRATOR', 'SALESPERSON', 'REGISTERED_USER'] },
      { id: 'Reportes', icon: BarChart2, label: 'Inteligencia', roles: ['ADMINISTRATOR'] },
      { id: 'Configuración', icon: Settings, label: 'Ajustes', roles: ['ADMINISTRATOR'] },
    ];

    return allItems.filter(item => item.roles.includes(role || ''));
  };

  const navItems = getNavItems() as { id: Page; icon: React.ElementType; label: string }[];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden transition-opacity"
            onClick={onClose}
        />
      )}

      <aside className={`
        fixed md:relative top-0 left-0 z-50 h-screen w-72 p-4 transition-transform duration-300 ease-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:flex flex-col
      `}>
        {/* Floating Glass Container */}
        <div className="flex-1 flex flex-col glass-panel rounded-2xl overflow-hidden relative">
            
            {/* Brand Area */}
            <div className="h-20 flex items-center px-6 border-b border-white/5 bg-white/[0.02]">
              <div className="flex items-center w-full">
                <div className="h-9 w-9 bg-instagram-gradient rounded-xl flex items-center justify-center shadow-glow mr-3 shrink-0">
                    <Ticket className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                    <h1 className="text-base font-bold text-white tracking-tight truncate">Rifas La Favorita</h1>
                    <p className="text-[10px] text-soft-gray uppercase tracking-widest font-medium">
                        {currentUser?.role.replace('_', ' ') || 'GUEST'}
                    </p>
                </div>
                {/* Close button for mobile */}
                <button onClick={onClose} className="md:hidden text-soft-gray hover:text-white p-1">
                    <X size={20} />
                </button>
              </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto scrollbar-hide">
              <div className="px-3 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Menu Principal</div>
              {navItems.map((item) => {
                  const isActive = currentPage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      className={`group flex items-center w-full p-3 rounded-xl transition-all duration-300 ease-out relative overflow-hidden ${
                          isActive 
                          ? 'bg-white/10 text-white shadow-lg border border-white/5' 
                          : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'
                      }`}
                    >
                      {/* Active Glow Background */}
                      {isActive && <div className="absolute inset-0 bg-brand-purple/10 blur-md"></div>}

                      <item.icon className={`h-5 w-5 mr-3 transition-transform group-hover:scale-110 relative z-10 ${isActive ? 'text-brand-purple' : 'text-slate-500 group-hover:text-white'}`} />
                      <span className="font-medium text-sm tracking-wide relative z-10">{item.label}</span>
                      
                      {/* Active Indicator Dot */}
                      {isActive && (
                        <div className="absolute right-3 w-1.5 h-1.5 bg-brand-purple rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
                      )}
                    </button>
                  );
              })}
            </nav>

            {/* Footer Actions */}
            <div className="p-4 border-t border-white/5 bg-black/20">
              <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-3 border border-white/5 mb-2">
                  <div className="flex items-center">
                      <div className="h-8 w-8 rounded-full bg-soft-bg border border-white/10 flex items-center justify-center">
                          {currentUser ? (
                             <span className="font-bold text-xs text-white">{currentUser.firstName.charAt(0)}{currentUser.lastName.charAt(0)}</span>
                          ) : (
                             <UserCircle size={16} className="text-slate-400"/>
                          )}
                      </div>
                      <div className="ml-3 overflow-hidden">
                          <p className="text-xs font-bold text-white truncate">{currentUser?.firstName || 'Usuario'}</p>
                          <p className="text-[10px] text-slate-500 truncate">{currentUser?.email || 'Sin email'}</p>
                      </div>
                  </div>
              </div>
              <button 
                onClick={onLogout}
                className="flex items-center w-full p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-colors text-xs font-bold uppercase tracking-wider justify-center mt-1"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Cerrar Sesión
              </button>
            </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
