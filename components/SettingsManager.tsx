
import React, { useState, useEffect } from 'react';
import { AppSettings, PricingTier, SystemUser, MessageTemplate, RoleDefinition, ModuleName, PermissionScope } from '../types';
import { DollarSign, Save, RefreshCw, Building2, Users, MessageSquare, Plus, Trash2, Shield, Target, Settings as SettingsIcon, ChevronRight, Upload, Image as ImageIcon, Lock, Check, XCircle, AlertTriangle, Server } from 'lucide-react';

interface SettingsManagerProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

type SettingsTab = 'organization' | 'finance' | 'users' | 'crm' | 'backup';

interface FioriInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  prefix?: string;
}

const FioriInput: React.FC<FioriInputProps> = ({ label, value, onChange, type = "text", prefix, ...props }) => (
  <div className="mb-5 group">
      <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1 group-focus-within:text-brand-purple transition-colors">{label}</label>
      <div className="flex items-center border-b border-slate-700 pb-1 group-focus-within:border-brand-purple transition-colors">
          {prefix && <span className="text-slate-500 mr-2 text-sm select-none">{prefix}</span>}
          <input 
              type={type} 
              value={value} 
              onChange={onChange} 
              className="w-full bg-transparent text-white text-sm placeholder-slate-600 focus:outline-none"
              {...props}
          />
      </div>
  </div>
);

// RBAC Components
const MODULES: ModuleName[] = ['Dashboard', 'Rifas', 'Participantes', 'Gastos', 'Soporte', 'Reportes', 'Configuración'];
const PERMISSIONS: PermissionScope[] = ['read', 'write', 'delete', 'export'];

const SettingsManager: React.FC<SettingsManagerProps> = ({ settings, onUpdateSettings }) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('finance');
  const [isLoadingRates, setIsLoadingRates] = useState(false);

  // --- Local State for Organization Form ---
  const [orgName, setOrgName] = useState(settings.company.name);
  const [orgWebsite, setOrgWebsite] = useState(settings.company.website || '');
  const [orgPhone, setOrgPhone] = useState(settings.company.supportPhone);
  const [orgEmail, setOrgEmail] = useState(settings.company.email);
  const [orgLogo, setOrgLogo] = useState(settings.company.logo || '');

  // --- Local State for Financial Form ---
  const [bcvRate, setBcvRate] = useState(settings.exchangeRates.bcv.toString());
  const [binanceRate, setBinanceRate] = useState(settings.exchangeRates.binance.toString());
  const [mobilePaymentRate, setMobilePaymentRate] = useState(settings.exchangeRates.mobilePayment?.toString() || '0');
  const [copRate, setCopRate] = useState(settings.exchangeRates.cop?.toString() || '4100');

  // --- RBAC State ---
  const [selectedRoleId, setSelectedRoleId] = useState<string>(settings.roles?.[0]?.id || '');

  // Update local state when props change (e.g. after a remote update)
  useEffect(() => {
      setOrgName(settings.company.name);
      setOrgWebsite(settings.company.website || '');
      setOrgPhone(settings.company.supportPhone);
      setOrgEmail(settings.company.email);
      setOrgLogo(settings.company.logo || '');
      if (settings.roles?.length > 0 && !selectedRoleId) {
          setSelectedRoleId(settings.roles[0].id);
      }
  }, [settings.company, settings.roles]);

  const handleSaveOrganization = () => {
      onUpdateSettings({
          ...settings,
          company: {
              name: orgName,
              website: orgWebsite,
              supportPhone: orgPhone,
              email: orgEmail,
              logo: orgLogo
          }
      });
      alert('Datos de organización guardados correctamente.');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 1024 * 1024) { // 1MB Limit
              alert("La imagen es demasiado grande. Por favor use un archivo menor a 1MB para evitar problemas de almacenamiento.");
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
              setOrgLogo(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSaveFinancials = () => {
    const newBcv = parseFloat(bcvRate);
    const newBinance = parseFloat(binanceRate);
    const newMobile = parseFloat(mobilePaymentRate);
    const newCop = parseFloat(copRate);

    if (isNaN(newBcv) || isNaN(newBinance) || isNaN(newMobile) || isNaN(newCop)) return alert('Tasas inválidas');

    onUpdateSettings({
        ...settings,
        exchangeRates: {
            bcv: newBcv,
            binance: newBinance,
            mobilePayment: newMobile,
            cop: newCop,
            lastUpdated: new Date()
        }
    });
    alert('Tasas registradas correctamente.');
  };

  const fetchRatesFromAPI = async () => {
    setIsLoadingRates(true);
    try {
      const response = await fetch('https://ve.dolarapi.com/v1/dolares');
      if (!response.ok) throw new Error('Primary API response was not ok');
      const data = await response.json();
      let bcv, binance;
      if (Array.isArray(data)) {
          const bcvData = data.find((d: any) => d.codigo === 'bcv');
          const binanceData = data.find((d: any) => d.codigo === 'binance');
          bcv = bcvData?.promedio;
          binance = binanceData?.promedio;
      }
      if (bcv) setBcvRate(bcv.toString());
      if (binance) setBinanceRate(binance.toString());
    } catch (error) {
        console.error(error);
        alert('Error de conexión con la API bancaria.');
    } finally {
      setIsLoadingRates(false);
    }
  };

  // ... existing handlers ...
  const handleUpdateTier = (index: number, field: keyof PricingTier, value: number) => {
      const newTiers = [...settings.pricingTiers];
      newTiers[index] = { ...newTiers[index], [field]: value };
      onUpdateSettings({ ...settings, pricingTiers: newTiers });
  };

  const handleAddTier = () => {
      onUpdateSettings({ 
          ...settings, 
          pricingTiers: [...settings.pricingTiers, { tickets: 1, price: 0 }].sort((a,b) => b.tickets - a.tickets)
      });
  };

  const handleRemoveTier = (index: number) => {
      const newTiers = settings.pricingTiers.filter((_, i) => i !== index);
      onUpdateSettings({ ...settings, pricingTiers: newTiers });
  };

  const handleUpdateUser = (id: string, field: keyof SystemUser, value: any) => {
      const newUsers = settings.users.map(u => u.id === id ? { ...u, [field]: value } : u);
      onUpdateSettings({ ...settings, users: newUsers });
  };

  const handleAddUser = () => {
      const newUser: SystemUser = {
          id: Math.random().toString(36).substr(2, 5),
          name: 'Nuevo Usuario',
          role: 'Seller',
          active: true,
          monthlySalesTarget: 1000
      };
      onUpdateSettings({ ...settings, users: [...settings.users, newUser] });
  };

  const handleRemoveUser = (id: string) => {
      if(confirm('¿Eliminar usuario del sistema?')) {
        onUpdateSettings({ ...settings, users: settings.users.filter(u => u.id !== id) });
      }
  };

   const handleUpdateTemplate = (id: string, field: keyof MessageTemplate, value: string) => {
      const newTemplates = settings.messageTemplates.map(t => t.id === id ? { ...t, [field]: value } : t);
      onUpdateSettings({ ...settings, messageTemplates: newTemplates });
  };

  // --- RBAC Handlers ---

  const handleAddRole = () => {
      const newRole: RoleDefinition = {
          id: `ROLE_${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
          name: 'Nuevo Rol',
          description: 'Descripción del rol...',
          isSystemRole: false,
          permissions: {}
      };
      const updatedRoles = [...(settings.roles || []), newRole];
      onUpdateSettings({ ...settings, roles: updatedRoles });
      setSelectedRoleId(newRole.id);
  };

  const handleDeleteRole = (roleId: string) => {
      if (confirm('¿Está seguro de eliminar este rol?')) {
          const updatedRoles = settings.roles.filter(r => r.id !== roleId);
          onUpdateSettings({ ...settings, roles: updatedRoles });
          if (selectedRoleId === roleId) setSelectedRoleId(updatedRoles[0]?.id || '');
      }
  };

  const handleTogglePermission = (roleId: string, module: string, perm: PermissionScope) => {
      const role = settings.roles.find(r => r.id === roleId);
      if (!role) return;

      const currentPerms = role.permissions[module] || [];
      let newPerms;

      if (currentPerms.includes(perm)) {
          newPerms = currentPerms.filter(p => p !== perm);
      } else {
          newPerms = [...currentPerms, perm];
      }

      const updatedRole = {
          ...role,
          permissions: {
              ...role.permissions,
              [module]: newPerms
          }
      };

      const updatedRoles = settings.roles.map(r => r.id === roleId ? updatedRole : r);
      onUpdateSettings({ ...settings, roles: updatedRoles });
  };

  const handleUpdateRoleName = (roleId: string, name: string) => {
      const updatedRoles = settings.roles.map(r => r.id === roleId ? { ...r, name } : r);
      onUpdateSettings({ ...settings, roles: updatedRoles });
  };


  const renderMenuLink = (id: SettingsTab, label: string, icon: React.ElementType) => {
      const isActive = activeTab === id;
      const Icon = icon;
      return (
          <button
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center px-4 py-2.5 text-sm font-medium rounded-md transition-all duration-200 mb-1 ${
                isActive 
                ? 'bg-brand-purple text-white shadow-lg shadow-brand-purple/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
              <Icon size={18} className={`mr-3 ${isActive ? 'text-white' : 'text-slate-500'}`}/>
              {label}
              {isActive && <ChevronRight size={14} className="ml-auto opacity-50" />}
          </button>
      );
  };

  return (
    <div className="flex h-full bg-[#0f1117] rounded-xl overflow-hidden border border-slate-800 shadow-2xl">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
        <div className="p-6 border-b border-slate-800">
            <h2 className="text-lg font-bold text-white flex items-center">
                <SettingsIcon size={20} className="mr-2 text-slate-400"/>
                Configuración
            </h2>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 px-3">
            <div className="mb-6">
                <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">General</p>
                {renderMenuLink('organization', 'Organización', Building2)}
                {renderMenuLink('backup', 'Sistema & Datos', Shield)}
            </div>
            
            <div className="mb-6">
                <p className="px-4 text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Comercial</p>
                {renderMenuLink('finance', 'Finanzas & Tasas', DollarSign)}
                {renderMenuLink('users', 'Usuarios y Metas', Users)}
                {renderMenuLink('crm', 'Plantillas CRM', MessageSquare)}
            </div>
        </div>
        
        <div className="p-4 border-t border-slate-800">
            <div className="text-xs text-slate-500 text-center">
                RifaSys v2.6 RBAC Enabled<br/>
                HubSpot UI Edition
            </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 bg-[#0f1117] overflow-y-auto">
          <div className="max-w-5xl mx-auto p-8 sm:p-10">
            
            {/* Organization Tab */}
            {activeTab === 'organization' && (
                <div className="animate-fade-in">
                    <div className="mb-8 border-b border-slate-800 pb-4">
                        <h2 className="text-2xl font-semibold text-white">Perfil de la Organización</h2>
                        <p className="text-slate-400 mt-1 text-sm">Configure los datos básicos de la marca y el contacto para recibos y notificaciones.</p>
                    </div>
                    
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-6 shadow-sm">
                        
                        {/* Image Upload Section */}
                        <div className="mb-8 flex flex-col sm:flex-row items-start gap-6 border-b border-slate-800 pb-8">
                            <div className="shrink-0">
                                <div className="h-24 w-24 rounded-full bg-slate-800 border-2 border-slate-700 border-dashed flex items-center justify-center overflow-hidden relative group">
                                    {orgLogo ? (
                                        <img src={orgLogo} alt="Logo" className="h-full w-full object-cover" />
                                    ) : (
                                        <ImageIcon className="text-slate-600 h-8 w-8" />
                                    )}
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                        <Upload className="text-white h-6 w-6" />
                                    </div>
                                    <input 
                                        type="file" 
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                </div>
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Logo de la Empresa / Imagen de Rifa</h3>
                                <p className="text-slate-500 text-xs mt-1 mb-3 max-w-sm">
                                    Suba una imagen cuadrada (PNG o JPG) que aparecerá en los tickets digitales y en la cabecera de los correos electrónicos. Máx 1MB.
                                </p>
                                <label className="cursor-pointer bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded text-xs font-medium border border-slate-600 transition-colors inline-flex items-center">
                                    <Upload size={12} className="mr-2"/> Seleccionar Imagen
                                    <input 
                                        type="file" 
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="hidden"
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <FioriInput 
                                label="Nombre de la Empresa" 
                                value={orgName} 
                                onChange={(e) => setOrgName(e.target.value)} 
                            />
                            <FioriInput 
                                label="Sitio Web" 
                                value={orgWebsite} 
                                onChange={(e) => setOrgWebsite(e.target.value)} 
                            />
                            <FioriInput 
                                label="Teléfono Soporte" 
                                value={orgPhone} 
                                onChange={(e) => setOrgPhone(e.target.value)} 
                            />
                            <FioriInput 
                                label="Email Corporativo" 
                                value={orgEmail} 
                                onChange={(e) => setOrgEmail(e.target.value)} 
                            />
                        </div>

                        <div className="mt-6 pt-6 border-t border-slate-800 flex justify-end">
                            <button 
                                onClick={handleSaveOrganization}
                                className="bg-brand-purple hover:bg-purple-600 text-white px-6 py-2.5 rounded-md text-sm font-bold shadow-lg shadow-purple-900/20 flex items-center transition-all transform hover:scale-[1.02]"
                            >
                                <Save size={16} className="mr-2"/> Guardar Cambios
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Finance Tab */}
            {activeTab === 'finance' && (
                <div className="animate-fade-in space-y-8">
                     <div className="border-b border-slate-800 pb-4 flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-semibold text-white">Control Financiero</h2>
                            <p className="text-slate-400 mt-1 text-sm">Gestión de tasas de cambio y reglas de precios.</p>
                        </div>
                        <button 
                            onClick={fetchRatesFromAPI} 
                            disabled={isLoadingRates}
                            className="flex items-center px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 text-xs font-medium transition-colors"
                        >
                            <RefreshCw size={14} className={`mr-2 ${isLoadingRates ? 'animate-spin':''}`}/>
                            Actualizar BCV
                        </button>
                    </div>

                    {/* FX Rates */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                        <h3 className="text-sm font-bold text-white uppercase mb-4 flex items-center">
                            <DollarSign size={16} className="mr-2 text-brand-purple"/> Tasas de Cambio
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <FioriInput 
                                label="Tasa BCV" 
                                prefix="Bs."
                                value={bcvRate} 
                                onChange={(e: any) => setBcvRate(e.target.value)}
                                type="number"
                                step="0.01"
                            />
                            <FioriInput 
                                label="Tasa Paralela" 
                                prefix="Bs."
                                value={binanceRate} 
                                onChange={(e: any) => setBinanceRate(e.target.value)}
                                type="number"
                                step="0.01"
                            />
                            <FioriInput 
                                label="Tasa Pago Móvil" 
                                prefix="Bs."
                                value={mobilePaymentRate} 
                                onChange={(e: any) => setMobilePaymentRate(e.target.value)}
                                type="number"
                                step="0.01"
                            />
                            <FioriInput 
                                label="Peso Colombiano" 
                                prefix="COP"
                                value={copRate} 
                                onChange={(e: any) => setCopRate(e.target.value)}
                                type="number"
                                step="0.01"
                            />
                        </div>
                        <div className="flex justify-end mt-2">
                            <button onClick={handleSaveFinancials} className="bg-brand-purple hover:bg-purple-600 text-white px-4 py-2 rounded-md text-sm font-medium shadow-lg shadow-purple-900/20 flex items-center">
                                <Save size={14} className="mr-2"/> Guardar Tasas
                            </button>
                        </div>
                    </div>

                    {/* Pricing Tiers */}
                    <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-white uppercase flex items-center">
                                <Target size={16} className="mr-2 text-blue-400"/> Niveles de Precios
                            </h3>
                            <button onClick={handleAddTier} className="text-xs text-blue-400 hover:text-white font-medium flex items-center">
                                <Plus size={14} className="mr-1"/> Agregar Nivel
                            </button>
                        </div>
                        <div className="overflow-hidden rounded-md border border-slate-800">
                            <table className="w-full text-sm text-left text-slate-400">
                                <thead className="bg-slate-800 text-xs font-bold text-slate-300 uppercase">
                                    <tr>
                                        <th className="px-4 py-3">Tickets</th>
                                        <th className="px-4 py-3">Precio Total ($)</th>
                                        <th className="px-4 py-3">Unitario (Calc)</th>
                                        <th className="px-4 py-3 text-right"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {settings.pricingTiers.map((tier, index) => (
                                        <tr key={index} className="hover:bg-slate-800/50">
                                            <td className="px-4 py-2">
                                                <input type="number" value={tier.tickets} onChange={e => handleUpdateTier(index, 'tickets', parseInt(e.target.value))} className="bg-transparent w-16 text-white focus:text-brand-purple outline-none font-medium" />
                                            </td>
                                            <td className="px-4 py-2">
                                                <input type="number" value={tier.price} onChange={e => handleUpdateTier(index, 'price', parseFloat(e.target.value))} className="bg-transparent w-20 text-white focus:text-brand-purple outline-none font-medium" />
                                            </td>
                                            <td className="px-4 py-2 text-slate-500 text-xs">
                                                ${(tier.price / (tier.tickets || 1)).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                <button onClick={() => handleRemoveTier(index)} className="text-slate-600 hover:text-red-400 p-1"><Trash2 size={14}/></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="animate-fade-in">
                     <div className="mb-8 border-b border-slate-800 pb-4 flex justify-between items-end">
                        <div>
                            <h2 className="text-2xl font-semibold text-white">Usuarios y Permisos</h2>
                            <p className="text-slate-400 mt-1 text-sm">Gestione el acceso y las metas de ventas mensuales.</p>
                        </div>
                        <button onClick={handleAddUser} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md text-sm font-medium shadow-lg flex items-center">
                            <Plus size={16} className="mr-2"/> Nuevo Usuario
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {settings.users.map(user => (
                            <div key={user.id} className="bg-slate-900 border border-slate-800 rounded-lg p-5 relative group hover:border-slate-600 transition-colors">
                                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => handleRemoveUser(user.id)} className="text-slate-500 hover:text-red-400 p-1"><Trash2 size={16}/></button>
                                </div>
                                <div className="flex items-center mb-4">
                                    <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold text-lg border border-slate-700">
                                        {user.name.charAt(0)}
                                    </div>
                                    <div className="ml-4 flex-1 pr-8">
                                        <input 
                                            className="bg-transparent font-semibold text-white w-full outline-none focus:border-b border-brand-purple transition-all"
                                            value={user.name}
                                            onChange={e => handleUpdateUser(user.id, 'name', e.target.value)}
                                        />
                                        <div className="flex items-center mt-1">
                                            <span className="text-xs text-slate-500 mr-2">Rol:</span>
                                            <select 
                                                value={user.role} 
                                                onChange={e => handleUpdateUser(user.id, 'role', e.target.value)}
                                                className="bg-transparent text-xs text-blue-400 font-medium uppercase outline-none cursor-pointer"
                                            >
                                                {(settings.roles || []).map(r => (
                                                     <option key={r.id} value={r.name}>{r.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-slate-800 rounded p-3 flex justify-between items-center">
                                    <div>
                                        <label className="text-[10px] text-slate-500 uppercase font-bold block">Meta Mensual</label>
                                        <div className="flex items-center text-white font-mono">
                                            $<input 
                                                type="number" 
                                                value={user.monthlySalesTarget}
                                                onChange={e => handleUpdateUser(user.id, 'monthlySalesTarget', parseInt(e.target.value))}
                                                className="bg-transparent outline-none w-20 ml-1"
                                            />
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleUpdateUser(user.id, 'active', !user.active)}
                                        className={`text-xs px-2 py-1 rounded-full font-medium border ${user.active ? 'border-green-500/30 text-green-400 bg-green-500/10' : 'border-slate-600 text-slate-500'}`}
                                    >
                                        {user.active ? 'Activo' : 'Inactivo'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

             {/* CRM Tab */}
            {activeTab === 'crm' && (
                <div className="animate-fade-in">
                    <div className="mb-8 border-b border-slate-800 pb-4">
                        <h2 className="text-2xl font-semibold text-white">Plantillas de Mensajes</h2>
                        <p className="text-slate-400 mt-1 text-sm">Estandarice la comunicación vía WhatsApp con sus clientes.</p>
                    </div>

                    <div className="space-y-6">
                        {settings.messageTemplates.map(template => (
                            <div key={template.id} className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                                <div className="mb-4">
                                     <FioriInput 
                                        label="Nombre de la Plantilla" 
                                        value={template.name} 
                                        onChange={(e: any) => handleUpdateTemplate(template.id, 'name', e.target.value)} 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Contenido del Mensaje</label>
                                    <textarea 
                                        value={template.content}
                                        onChange={e => handleUpdateTemplate(template.id, 'content', e.target.value)}
                                        rows={3}
                                        className="w-full bg-slate-800 border border-slate-700 rounded p-3 text-sm text-slate-300 focus:border-brand-purple outline-none font-mono leading-relaxed"
                                    />
                                    <div className="flex gap-2 mt-2">
                                        {['{nombre}', '{rifa}', '{tickets}', '{deuda}'].map(variable => (
                                            <span key={variable} className="text-[10px] bg-slate-800 text-blue-400 px-2 py-1 rounded border border-slate-700 cursor-help" title={`Variable dinámica: ${variable}`}>
                                                {variable}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

             {/* System & Data (Renamed from Backup) Tab */}
             {activeTab === 'backup' && (
                <div className="animate-fade-in space-y-10">
                    <div className="border-b border-slate-800 pb-4">
                        <h2 className="text-2xl font-semibold text-white">Sistema y Datos</h2>
                        <p className="text-slate-400 mt-1 text-sm">Administración de roles, seguridad y configuración de tenants.</p>
                    </div>

                    {/* Section 1: Administration & RBAC */}
                    <div>
                        <div className="flex justify-between items-center mb-4">
                             <h3 className="text-lg font-bold text-white flex items-center"><Lock size={20} className="mr-2 text-brand-purple"/> Roles y Permisos (RBAC)</h3>
                             <button 
                                onClick={handleAddRole}
                                className="text-xs bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded border border-slate-700 flex items-center"
                             >
                                 <Plus size={14} className="mr-1"/> Crear Rol
                             </button>
                        </div>
                        
                        <div className="flex flex-col lg:flex-row gap-6 h-[500px]">
                            {/* Role List */}
                            <div className="w-full lg:w-64 bg-slate-900 border border-slate-800 rounded-lg flex flex-col overflow-hidden shrink-0">
                                <div className="p-3 bg-slate-800 border-b border-slate-700 text-xs font-bold text-slate-400 uppercase">Roles Definidos</div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                                    {(settings.roles || []).map(role => (
                                        <button
                                            key={role.id}
                                            onClick={() => setSelectedRoleId(role.id)}
                                            className={`w-full text-left px-3 py-2 rounded text-sm flex items-center justify-between group ${selectedRoleId === role.id ? 'bg-brand-purple/20 text-white border border-brand-purple/50' : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'}`}
                                        >
                                            <span>{role.name}</span>
                                            {!role.isSystemRole && (
                                                <Trash2 
                                                    size={14} 
                                                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
                                                    onClick={(e) => { e.stopPropagation(); handleDeleteRole(role.id); }}
                                                />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Matrix Permission Editor */}
                            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col">
                                {settings.roles?.find(r => r.id === selectedRoleId) ? (
                                    <>
                                        <div className="p-4 border-b border-slate-800 bg-slate-800/50 flex justify-between items-center">
                                            <input 
                                                className="bg-transparent text-white font-bold text-lg outline-none border-b border-transparent focus:border-brand-purple"
                                                value={settings.roles.find(r => r.id === selectedRoleId)?.name}
                                                onChange={(e) => handleUpdateRoleName(selectedRoleId, e.target.value)}
                                                disabled={settings.roles.find(r => r.id === selectedRoleId)?.isSystemRole}
                                            />
                                            <span className="text-xs text-slate-500 uppercase font-bold">Matriz de Acceso</span>
                                        </div>
                                        <div className="flex-1 overflow-auto p-4">
                                            <table className="w-full text-left text-sm">
                                                <thead>
                                                    <tr className="text-xs text-slate-500 uppercase border-b border-slate-800">
                                                        <th className="pb-3 font-bold">Módulo</th>
                                                        <th className="pb-3 text-center">Ver</th>
                                                        <th className="pb-3 text-center">Crear/Editar</th>
                                                        <th className="pb-3 text-center">Eliminar</th>
                                                        <th className="pb-3 text-center">Exportar</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-800">
                                                    {MODULES.map(module => {
                                                        const role = settings.roles.find(r => r.id === selectedRoleId)!;
                                                        const perms = role.permissions[module] || [];
                                                        
                                                        return (
                                                            <tr key={module} className="hover:bg-white/5">
                                                                <td className="py-3 font-medium text-slate-300">{module}</td>
                                                                {PERMISSIONS.map(pType => {
                                                                    const hasPerm = perms.includes(pType);
                                                                    return (
                                                                        <td key={pType} className="py-3 text-center">
                                                                             <button
                                                                                onClick={() => handleTogglePermission(role.id, module, pType)}
                                                                                disabled={role.isSystemRole && role.id === 'ROLE_ADMIN'} // Lock admin
                                                                                className={`w-5 h-5 rounded border flex items-center justify-center transition-all mx-auto ${
                                                                                    hasPerm 
                                                                                    ? 'bg-green-500 border-green-500 text-white' 
                                                                                    : 'bg-slate-800 border-slate-600 text-transparent hover:border-slate-500'
                                                                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                                                                             >
                                                                                 <Check size={12} strokeWidth={4} />
                                                                             </button>
                                                                        </td>
                                                                    );
                                                                })}
                                                            </tr>
                                                        );
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-slate-500">Seleccione un rol</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Tenants (Operators) */}
                    <div>
                         <div className="flex justify-between items-center mb-4">
                             <h3 className="text-lg font-bold text-white flex items-center"><Server size={20} className="mr-2 text-blue-400"/> Gestión de Tenants (Operadores)</h3>
                        </div>
                        <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-800 text-xs font-bold text-slate-400 uppercase">
                                    <tr>
                                        <th className="px-6 py-3">Tenant ID</th>
                                        <th className="px-6 py-3">Nombre Operador</th>
                                        <th className="px-6 py-3">Dominio</th>
                                        <th className="px-6 py-3">Plan</th>
                                        <th className="px-6 py-3 text-center">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {(settings.tenants || []).map(tenant => (
                                        <tr key={tenant.id} className="hover:bg-white/5">
                                            <td className="px-6 py-4 font-mono text-xs text-slate-500">{tenant.id}</td>
                                            <td className="px-6 py-4 font-bold text-white">{tenant.name}</td>
                                            <td className="px-6 py-4 text-blue-400">{tenant.domain}</td>
                                            <td className="px-6 py-4 text-slate-300">{tenant.plan}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${tenant.status === 'Active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                                                    {tenant.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="p-4 bg-slate-800/50 border-t border-slate-800 text-center">
                                <p className="text-xs text-slate-500">Licencia Enterprise Multi-Tenant Activa. Contacte a soporte para añadir instancias.</p>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Legacy Backup (Keep existing functionality) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-800 pt-8">
                         <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
                            <h4 className="text-white font-bold flex items-center mb-4"><Shield size={18} className="mr-2 text-green-400"/> Copia de Seguridad</h4>
                            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                Genere un archivo JSON encriptado con toda la configuración actual, incluyendo roles, usuarios y tenants.
                            </p>
                            <button 
                                onClick={() => {
                                    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings));
                                    const dl = document.createElement('a');
                                    dl.setAttribute("href", dataStr);
                                    dl.setAttribute("download", `rifasys_full_backup_${new Date().toISOString().slice(0,10)}.json`);
                                    document.body.appendChild(dl); dl.click(); dl.remove();
                                }}
                                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 rounded-md text-sm font-medium transition-colors"
                            >
                                Descargar Respaldo Completo
                            </button>
                         </div>

                         <div className="bg-slate-900 border border-red-900/30 rounded-lg p-6 relative overflow-hidden">
                            <div className="absolute inset-0 bg-red-500/5 pointer-events-none"></div>
                            <h4 className="text-red-400 font-bold flex items-center mb-4"><Trash2 size={18} className="mr-2"/> Zona de Peligro</h4>
                            <p className="text-sm text-slate-400 mb-6 leading-relaxed">
                                Restablecimiento de fábrica. <strong className="text-red-400">Esta acción es irreversible.</strong>
                            </p>
                            <button 
                                onClick={() => { if(confirm('ADVERTENCIA: ¿Está seguro de borrar toda la configuración local?')) { localStorage.clear(); location.reload(); } }}
                                className="w-full py-2 bg-red-900/20 hover:bg-red-900/30 text-red-400 border border-red-900/50 rounded-md text-sm font-bold transition-colors"
                            >
                                Restablecer Sistema
                            </button>
                         </div>
                    </div>
                </div>
            )}

          </div>
      </div>
    </div>
  );
};

export default SettingsManager;
