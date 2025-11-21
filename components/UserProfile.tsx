
import React, { useState, useEffect } from 'react';
import { AuthUser } from '../types';
import { User, Shield, FileText, Upload, CheckCircle, AlertTriangle, RefreshCw, Camera } from 'lucide-react';

interface UserProfileProps {
  currentUser: AuthUser;
  onUpdateProfile: (user: AuthUser) => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ currentUser, onUpdateProfile }) => {
  const [profileImage, setProfileImage] = useState<string | undefined>(currentUser.profileImage);
  const [idDocument, setIdDocument] = useState<string | undefined>(currentUser.idDocumentImage);
  const [docHash, setDocHash] = useState<string | undefined>(currentUser.documentHash);
  const [isUploading, setIsUploading] = useState(false);

  // Simple SHA-256 simulation for demo purposes
  const generateHash = async (data: string) => {
      const msgBuffer = new TextEncoder().encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const handleProfileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              setProfileImage(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          setIsUploading(true);
          const reader = new FileReader();
          reader.onloadend = async () => {
              const base64 = reader.result as string;
              setIdDocument(base64);
              const hash = await generateHash(base64 + currentUser.id); // Salt with ID
              setDocHash(hash);
              setIsUploading(false);
          };
          reader.readAsDataURL(file);
      }
  };

  const handleSave = () => {
      onUpdateProfile({
          ...currentUser,
          profileImage,
          idDocumentImage: idDocument,
          documentHash: docHash
      });
  };

  return (
      <div className="max-w-4xl mx-auto p-6 space-y-8 animate-fade-in">
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
              <div>
                  <h1 className="text-2xl font-bold text-white">Mi Perfil</h1>
                  <p className="text-slate-400 text-sm mt-1">Gestiona tu identidad y seguridad.</p>
              </div>
              <div className="px-3 py-1 rounded-full bg-brand-purple/10 border border-brand-purple/30 text-brand-purple text-xs font-bold flex items-center">
                  <Shield size={14} className="mr-2"/> Cuenta Verificada
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Profile Card */}
              <div className="col-span-1">
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center relative overflow-hidden group">
                       <div className="relative w-32 h-32 mb-4">
                           <div className="w-32 h-32 rounded-full border-4 border-slate-800 overflow-hidden bg-slate-800 shadow-2xl">
                               {profileImage ? (
                                   <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                               ) : (
                                   <div className="w-full h-full flex items-center justify-center bg-slate-700 text-slate-500">
                                       <User size={48} />
                                   </div>
                               )}
                           </div>
                           <label className="absolute bottom-0 right-0 p-2 bg-brand-purple rounded-full text-white cursor-pointer hover:bg-purple-600 transition-colors shadow-lg">
                               <Camera size={16} />
                               <input type="file" accept="image/*" className="hidden" onChange={handleProfileUpload} />
                           </label>
                       </div>
                       <h2 className="text-xl font-bold text-white">{currentUser.firstName} {currentUser.lastName}</h2>
                       <p className="text-sm text-slate-500 font-mono mt-1">{currentUser.idNumber}</p>
                       <p className="text-xs text-slate-600 mt-2">{currentUser.email}</p>
                  </div>
              </div>

              {/* Security & Documents */}
              <div className="col-span-2 space-y-6">
                   {/* ID Verification */}
                   <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                       <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                           <FileText size={20} className="mr-2 text-blue-400"/> Documento de Identidad
                       </h3>
                       
                       <div className="bg-black/20 rounded-xl p-4 border border-white/5 flex items-start gap-4">
                           <div className="w-24 h-16 bg-slate-800 rounded-lg flex items-center justify-center shrink-0 overflow-hidden border border-slate-700">
                               {idDocument ? (
                                   <img src={idDocument} alt="ID" className="w-full h-full object-cover opacity-50 hover:opacity-100 transition-opacity" />
                               ) : (
                                   <FileText size={24} className="text-slate-600" />
                               )}
                           </div>
                           <div className="flex-1">
                               <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-medium text-white">Cédula / Pasaporte</p>
                                        <p className="text-xs text-slate-500 mt-1">
                                            {idDocument ? 'Documento cargado y encriptado.' : 'Pendiente de carga.'}
                                        </p>
                                    </div>
                                    <label className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg cursor-pointer transition-colors flex items-center border border-slate-700">
                                        <Upload size={12} className="mr-2" /> Subir
                                        <input type="file" accept="image/*" className="hidden" onChange={handleDocUpload} />
                                    </label>
                               </div>
                               
                               {docHash && (
                                   <div className="mt-3 p-2 bg-green-500/5 border border-green-500/20 rounded text-[10px] font-mono text-green-400 flex items-center break-all">
                                       <CheckCircle size={12} className="mr-2 shrink-0" />
                                       Hash: {docHash.substring(0, 20)}...
                                   </div>
                               )}
                           </div>
                       </div>
                   </div>

                   {/* Security Status */}
                   <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
                       <h3 className="text-lg font-bold text-white mb-4 flex items-center">
                           <Shield size={20} className="mr-2 text-green-400"/> Seguridad de la Cuenta
                       </h3>
                       <div className="space-y-3">
                           <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                               <div className="flex items-center">
                                   <div className="p-2 bg-green-500/10 rounded-lg mr-3">
                                       <RefreshCw size={16} className="text-green-400"/>
                                   </div>
                                   <div>
                                       <p className="text-sm font-bold text-white">Token de Sesión</p>
                                       <p className="text-xs text-slate-500">Expira: {currentUser.tokenExpiry.toLocaleTimeString()}</p>
                                   </div>
                               </div>
                               <span className="text-xs font-mono text-slate-600 bg-black/30 px-2 py-1 rounded">Activo</span>
                           </div>
                           
                           <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl">
                               <div className="flex items-center">
                                   <div className="p-2 bg-slate-700/50 rounded-lg mr-3">
                                       <User size={16} className="text-slate-400"/>
                                   </div>
                                   <div>
                                       <p className="text-sm font-bold text-white">Rol de Usuario</p>
                                       <p className="text-xs text-slate-500">{currentUser.role}</p>
                                   </div>
                               </div>
                           </div>
                       </div>
                   </div>

                   <div className="flex justify-end">
                       <button 
                          onClick={handleSave}
                          className="bg-brand-purple hover:bg-purple-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-purple-900/20 transition-all transform hover:scale-[1.02] flex items-center"
                       >
                           <CheckCircle size={18} className="mr-2"/> Guardar Cambios
                       </button>
                   </div>
              </div>
          </div>
      </div>
  );
};

export default UserProfile;
