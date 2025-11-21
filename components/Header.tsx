import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, UserCircle, Menu, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { Notification } from '../types';

interface HeaderProps {
  notifications: Notification[];
  onClearNotifications: () => void;
  onMarkAsRead: (id: string) => void;
  onMenuToggle: () => void;
}

const Header: React.FC<HeaderProps> = ({ notifications, onClearNotifications, onMarkAsRead, onMenuToggle }) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter(n => !n.read).length;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertCircle size={16} className="text-brand-orange" />;
      case 'success': return <CheckCircle size={16} className="text-green-400" />;
      default: return <Info size={16} className="text-blue-400" />;
    }
  };

  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " años";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " meses";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " días";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " h";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " min";
    return "hace un momento";
  };

  return (
    <header className="flex items-center justify-between h-16 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 lg:px-8 border-b border-slate-700 relative z-30 flex-shrink-0">
      <div className="flex items-center">
        <button 
            onClick={onMenuToggle}
            className="md:hidden mr-4 text-slate-400 hover:text-white p-1"
        >
            <Menu size={24} />
        </button>
        <h1 className="text-xl font-semibold text-white truncate">Dashboard</h1>
      </div>
      <div className="flex items-center space-x-2 sm:space-x-4">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar rifa, participante..."
            className="w-64 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple"
          />
        </div>
        
        {/* Notifications Section */}
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="p-2 rounded-full hover:bg-slate-700 relative transition-colors"
          >
            <Bell className={`h-6 w-6 ${isNotificationsOpen ? 'text-white' : 'text-slate-400'}`} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-pink opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-pink"></span>
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-800 border border-slate-700 shadow-xl rounded-xl overflow-hidden animate-fade-in origin-top-right z-50">
                <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                    <h3 className="font-semibold text-white">Notificaciones</h3>
                    {notifications.length > 0 && (
                        <button 
                            onClick={onClearNotifications}
                            className="text-xs text-slate-400 hover:text-white transition-colors"
                        >
                            Limpiar todo
                        </button>
                    )}
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                    {notifications.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            <Bell className="h-8 w-8 mx-auto mb-2 opacity-20" />
                            <p className="text-sm">No tienes notificaciones nuevas</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-slate-700">
                            {notifications.map(notification => (
                                <li 
                                    key={notification.id} 
                                    className={`p-4 hover:bg-slate-700/50 transition-colors relative group ${!notification.read ? 'bg-slate-700/20' : ''}`}
                                    onClick={() => onMarkAsRead(notification.id)}
                                >
                                    <div className="flex items-start">
                                        <div className={`flex-shrink-0 mt-0.5 p-1.5 rounded-full bg-slate-700 ${notification.read ? 'opacity-50' : ''}`}>
                                            {getIcon(notification.type)}
                                        </div>
                                        <div className="ml-3 flex-1">
                                            <p className={`text-sm font-medium ${notification.read ? 'text-slate-400' : 'text-white'}`}>
                                                {notification.title}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                                                {notification.message}
                                            </p>
                                            <p className="text-[10px] text-slate-500 mt-1.5">
                                                {getTimeAgo(notification.timestamp)}
                                            </p>
                                        </div>
                                        {!notification.read && (
                                            <span className="h-2 w-2 bg-brand-purple rounded-full mt-2"></span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div className="p-2 border-t border-slate-700 bg-slate-800/50 text-center">
                    <button className="text-xs text-brand-purple hover:text-brand-purple/80 font-medium w-full py-1">
                        Ver todas las notificaciones
                    </button>
                </div>
            </div>
          )}
        </div>

        <div className="relative">
          <button className="flex items-center space-x-2 p-1 hover:bg-slate-700 rounded-lg transition-colors">
            <UserCircle className="h-8 w-8 text-slate-300" />
            <span className="hidden sm:inline text-white text-sm font-medium">Admin</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;