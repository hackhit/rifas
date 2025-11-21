
import React, { useState, useEffect, useMemo } from 'react';
import { Raffle, Sale, ExchangeRates, PricingTier, CompanyInfo, TicketDetail, AuthUser } from '../types';
import { VENEZUELAN_BANKS, COLOMBIAN_BANKS } from '../constants';
import { X, User, Hash, Phone, CreditCard, Wallet, ClipboardList, CheckCircle, AlertCircle, BadgeInfo, Mail, Link as LinkIcon, Printer, Trophy, Sparkles, UserCheck, Building2, Calculator, Upload, Image as ImageIcon, Trash2 } from 'lucide-react';
import TicketReceipt from './TicketReceipt';

interface SellTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  raffle: Raffle;
  onSave: (saleData: any) => Sale;
  soldTickets: number[];
  exchangeRates: ExchangeRates;
  pricingTiers: PricingTier[];
  companyInfo?: CompanyInfo;
  currentUser?: AuthUser | null;
}

const PAYMENT_METHODS = [
    'Efectivo USD',
    'Zelle',
    'Binance (USDT)',
    'Transferencia Bs',
    'Pago Móvil',
    'Transferencia COP (Colombia)',
    'Nequi / Daviplata',
];

type TicketStatus = 'idle' | 'available' | 'sold' | 'selected' | 'invalid';

const SellTicketModal: React.FC<SellTicketModalProps> = ({ isOpen, onClose, raffle, onSave, soldTickets, exchangeRates, pricingTiers, companyInfo, currentUser }) => {
  // Function to calculate optimal price using the Dynamic Pricing Tiers from props
  const calculateOptimalPrice = (count: number): number => {
    if (count <= 0) return 0;
    
    // Clone and sort tiers descending by ticket count just in case
    const sortedTiers = [...pricingTiers].sort((a,b) => b.tickets - a.tickets);

    let remainingTickets = count;
    let totalPrice = 0;

    for (const tier of sortedTiers) {
        const numTiers = Math.floor(remainingTickets / tier.tickets);
        if (numTiers > 0) {
            totalPrice += numTiers * tier.price;
            remainingTickets %= tier.tickets;
        }
    }
    
    // Fallback if single ticket tier is missing or math is odd (shouldn't happen with valid config)
    if (remainingTickets > 0) {
        totalPrice += remainingTickets * raffle.ticketPrice;
    }
    
    return totalPrice;
  };

  const [selectedTickets, setSelectedTickets] = useState<number[]>([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [isAbono, setIsAbono] = useState(false);
  const [formError, setFormError] = useState('');
  
  // Payment State
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [paymentReference, setPaymentReference] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedRateType, setSelectedRateType] = useState<'bcv' | 'binance'>('bcv');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  
  // Participant State
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  
  const [saleCompleted, setSaleCompleted] = useState<Sale | null>(null);

  // New state for ticket input
  const [ticketInput, setTicketInput] = useState('');
  const [ticketStatus, setTicketStatus] = useState<TicketStatus>('idle');

  const soldTicketsSet = useMemo(() => new Set(soldTickets), [soldTickets]);
  const isBsPayment = paymentMethod === 'Transferencia Bs' || paymentMethod === 'Pago Móvil';
  const isCopPayment = paymentMethod === 'Transferencia COP (Colombia)' || paymentMethod === 'Nequi / Daviplata';
  
  // Determine VIP Status dynamically
  const currentStatus = useMemo(() => {
      const count = selectedTickets.length;
      if (count >= 30) return 'VIP';
      if (count > 0) return 'Regular';
      return 'Nuevo';
  }, [selectedTickets]);

  const resetForm = (keepParticipant = false) => {
    setSelectedTickets([]);
    setTotalPrice(0);
    setPaidAmount(0);
    setIsAbono(false);
    setFormError('');
    setPaymentMethod(PAYMENT_METHODS[0]);
    setPaymentReference('');
    setSelectedBank('');
    setSelectedRateType('bcv');
    setReceiptImage(null);
    if (!keepParticipant && (!currentUser || currentUser.role !== 'REGISTERED_USER')) {
      setName('');
      setLastName('');
      setIdNumber('');
      setPhone('');
      setEmail('');
    }
    setSaleCompleted(null);
    setTicketInput('');
    setTicketStatus('idle');
  };

  useEffect(() => {
    if (isOpen) {
        resetForm();
        // Auto-fill for Registered Users
        if (currentUser && currentUser.role === 'REGISTERED_USER') {
            setName(currentUser.firstName);
            setLastName(currentUser.lastName);
            setIdNumber(currentUser.idNumber);
            setEmail(currentUser.email || '');
        }
    }
  }, [isOpen, currentUser]);

  // Price calculation and Auto-Abono Logic
  useEffect(() => {
    const price = calculateOptimalPrice(selectedTickets.length);
    setTotalPrice(price);
    
    // Automatically set paid amount based on Abono status
    if (isAbono) {
        setPaidAmount(price * 0.40);
    } else {
        setPaidAmount(price);
    }
  }, [selectedTickets, pricingTiers, isAbono]);

  // Form validation
  useEffect(() => {
    let error = '';
    
    // 1. Payment Amount Validation
    if (isAbono) {
        const minAbono = totalPrice * 0.4;
        // Allow small tolerance for floating point math
        if (paidAmount < (minAbono - 0.01) && totalPrice > 0) {
            error = `El abono mínimo debe ser de $${minAbono.toFixed(2)} (40%)`;
        } else if (paidAmount >= (totalPrice - 0.01) && totalPrice > 0) {
             // Optional: warn if full payment is entered while 'Abono' is checked
        }
    } else {
        if (Math.abs(paidAmount - totalPrice) > 0.01) {
           // If not abono, enforce full payment (auto-corrected by effect usually, but safety check)
           error = `El monto total ($${paidAmount.toFixed(2)}) no coincide con el precio ($${totalPrice.toFixed(2)}).`;
        }
    }

    // 2. Bs Payment Validation
    if (isBsPayment) {
        if (!selectedBank) {
             error = 'Debe seleccionar el banco de origen.';
        }
        // Last 6 digits validation
        if (paymentReference.length !== 6 || isNaN(Number(paymentReference))) {
            error = 'La referencia bancaria debe ser los últimos 6 dígitos numéricos.';
        }
    }

    // 3. COP Payment Validation
    if (isCopPayment) {
        if (!selectedBank) {
             error = 'Debe seleccionar el banco/entidad de origen.';
        }
        if (!paymentReference) {
             error = 'Debe ingresar el número de comprobante.';
        }
    }

    setFormError(error);
  }, [paidAmount, totalPrice, isAbono, isBsPayment, isCopPayment, selectedBank, paymentReference]);

  // Real-time ticket input validation
  useEffect(() => {
    const num = parseInt(ticketInput, 10);
    if (!ticketInput) {
        setTicketStatus('idle');
        return;
    }
    if (isNaN(num) || num <= 0 || num > raffle.totalTickets) {
        setTicketStatus('invalid');
    } else if (soldTicketsSet.has(num)) {
        setTicketStatus('sold');
    } else if (selectedTickets.includes(num)) {
        setTicketStatus('selected');
    } else {
        setTicketStatus('available');
    }
  }, [ticketInput, selectedTickets, soldTicketsSet, raffle.totalTickets]);

  const handleAddTicket = () => {
    if (ticketStatus !== 'available') return;
    const num = parseInt(ticketInput, 10);
    setSelectedTickets(prev => [...prev, num].sort((a,b) => a-b));
    setTicketInput('');
  };
  
  const handleRemoveTicket = (ticketToRemove: number) => {
    setSelectedTickets(prev => prev.filter(t => t !== ticketToRemove));
  };
  
  const handlePaidAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setPaidAmount(isNaN(value) ? 0 : value);
  };

  const handleReferenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isBsPayment) {
          // Allow only numbers and max 6 chars
          const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 6);
          setPaymentReference(val);
      } else {
          setPaymentReference(e.target.value);
      }
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 1024 * 1024) { // 1MB Check
              alert("La imagen es demasiado grande. Máximo 1MB.");
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
              setReceiptImage(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };

  const validatePhoneFormat = (phoneNumber: string): boolean => {
      // Strip non-numeric characters
      const clean = phoneNumber.replace(/\D/g, '');
      // Regex: Optional 58, Optional 0, then Code (412/414/424/416/426), then 7 digits.
      const regex = /^(58)?(0)?(412|414|424|416|426)\d{7}$/;
      return regex.test(clean);
  };

  const validateEmailFormat = (email: string): boolean => {
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return regex.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formError) {
        alert(`Error: ${formError}`);
        return;
    }
    
    // Phone Validation
    if (!validatePhoneFormat(phone)) {
        setFormError('Formato de teléfono inválido. Use: 0412 1234567 o +58 412 1234567');
        return;
    }

    // Email Validation (if provided)
    if (email && !validateEmailFormat(email)) {
        setFormError('Formato de correo electrónico inválido (ej. usuario@dominio.com).');
        return;
    }

    if (selectedTickets.length === 0) {
        alert('Debe seleccionar al menos un ticket.');
        return;
    }

    // Construct Ticket Details (Uniform Distribution)
    const unitPrice = selectedTickets.length > 0 ? totalPrice / selectedTickets.length : 0;
    const paidPerTicket = selectedTickets.length > 0 ? paidAmount / selectedTickets.length : 0;

    const ticketDetails: TicketDetail[] = selectedTickets.map(t => ({
        number: t,
        unitPrice: unitPrice,
        paidAmount: paidPerTicket
    }));

    const saleData = {
        raffleId: raffle.id,
        participant: { name, lastName, idNumber, phone, email },
        tickets: selectedTickets,
        ticketDetails: ticketDetails,
        totalAmount: totalPrice,
        paidAmount,
        paymentMethod,
        paymentReference: isBsPayment || isCopPayment ? `${selectedBank}-${paymentReference}` : paymentReference,
        isAbono,
        receiptImage
    };
    const newSale = onSave(saleData);
    setSaleCompleted(newSale);
  };
  
  const handleStartNewSale = () => {
    resetForm(true); 
  };

  const handleShareLink = () => {
    const link = `${window.location.origin}/ticket/${saleCompleted?.operationId}`;
    navigator.clipboard.writeText(link).then(() => alert('Enlace copiado!'));
  };

  const handleSendEmail = () => {
      alert(`Simulando envío de ticket a: ${saleCompleted?.participant.email}`);
  };


  if (!isOpen) return null;

  const renderTicketStatus = () => {
    switch (ticketStatus) {
        case 'available': return <span className="flex items-center text-xs text-green-400"><CheckCircle size={14} className="mr-1"/> Disponible</span>;
        case 'sold': return <span className="flex items-center text-xs text-red-400"><AlertCircle size={14} className="mr-1"/> Vendido</span>;
        case 'selected': return <span className="flex items-center text-xs text-yellow-400"><BadgeInfo size={14} className="mr-1"/> Ya en la lista</span>;
        case 'invalid': return <span className="flex items-center text-xs text-red-400"><AlertCircle size={14} className="mr-1"/> Número inválido</span>;
        default: return <span className="text-xs text-slate-500">Ingrese un número de ticket</span>;
    }
  };

  const renderCurrentStatusBadge = () => {
      if (currentStatus === 'VIP') {
          return (
            <div className="bg-brand-purple/20 border border-brand-purple/40 rounded-lg p-3 flex items-center shadow-[0_0_15px_rgba(131,58,180,0.2)] animate-pulse">
                <div className="p-2 bg-brand-purple rounded-full mr-3 shadow-lg">
                    <Trophy size={20} className="text-white" />
                </div>
                <div>
                    <p className="text-brand-purple font-bold text-sm uppercase tracking-wide">Cliente VIP</p>
                    <p className="text-xs text-slate-300">Descuento a discreción aplicable</p>
                </div>
            </div>
          );
      }
      return (
        <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3 flex items-center">
            <div className="p-2 bg-slate-700 rounded-full mr-3">
                {currentStatus === 'Regular' ? <UserCheck size={20} className="text-blue-400" /> : <Sparkles size={20} className="text-slate-400" />}
            </div>
            <div>
                <p className={`font-bold text-sm uppercase tracking-wide ${currentStatus === 'Regular' ? 'text-blue-400' : 'text-slate-400'}`}>Cliente {currentStatus}</p>
                <p className="text-xs text-slate-500">{30 - selectedTickets.length} tickets más para VIP</p>
            </div>
        </div>
      );
  };

  // Currency Conversion Logic
  let amountInLocalCurrency = 0;
  let currentRate = 0;
  let currencySymbol = '';
  let currencyCode = '';

  if (isBsPayment) {
      currentRate = selectedRateType === 'bcv' ? exchangeRates.bcv : exchangeRates.binance;
      amountInLocalCurrency = paidAmount * currentRate;
      currencySymbol = 'Bs.';
      currencyCode = 'VES';
  } else if (isCopPayment) {
      currentRate = exchangeRates.cop;
      amountInLocalCurrency = paidAmount * currentRate;
      currencySymbol = '$';
      currencyCode = 'COP';
  }
  
  const isSelfService = currentUser?.role === 'REGISTERED_USER';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-slate-800 w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-700 shadow-xl relative animate-fade-in-up">
        <div className="flex-shrink-0 p-4 sm:p-6 border-b border-slate-700 flex justify-between items-center">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
                {saleCompleted ? 'Operación Exitosa' : (isSelfService ? 'Comprar / Reservar Ticket' : 'Vender Ticket')}
            </h2>
            <p className="text-slate-400 mt-1 text-sm sm:text-base">Para la rifa: <span className="font-semibold text-brand-purple">{raffle.name}</span></p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        {saleCompleted ? (
            <div className="p-4 sm:p-8 overflow-y-auto">
                <TicketReceipt sale={saleCompleted} raffle={raffle} />

                {saleCompleted.ticketDetails && (
                    <div className="mt-6 border-t border-slate-700 pt-6">
                         <h4 className="text-sm font-bold text-white mb-3 flex items-center uppercase tracking-wider">
                            <ClipboardList size={16} className="mr-2 text-slate-400"/> 
                            Detalle de Tickets
                        </h4>
                        <div className="bg-slate-900/50 border border-slate-700 rounded-lg overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-800 text-xs uppercase font-bold text-slate-400">
                                    <tr>
                                        <th className="px-4 py-2">Ticket #</th>
                                        <th className="px-4 py-2 text-right">Precio Unit.</th>
                                        <th className="px-4 py-2 text-right">Abonado</th>
                                        <th className="px-4 py-2 text-center">Estado</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800 text-slate-300">
                                    {saleCompleted.ticketDetails.map((detail, idx) => (
                                        <tr key={idx} className="hover:bg-white/5">
                                            <td className="px-4 py-2 font-mono font-bold text-white">
                                                {String(detail.number).padStart(String(raffle.totalTickets).length, '0')}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                ${detail.unitPrice.toFixed(2)}
                                            </td>
                                            <td className="px-4 py-2 text-right">
                                                ${detail.paidAmount.toFixed(2)}
                                            </td>
                                            <td className="px-4 py-2 text-center">
                                                {detail.paidAmount >= detail.unitPrice - 0.01 ? (
                                                    <span className="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded border border-green-500/30 font-bold">Completo</span>
                                                ) : (
                                                    <span className="text-[10px] bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded border border-yellow-500/30 font-bold">Parcial</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot className="bg-slate-800/80 font-bold text-white border-t border-slate-700">
                                    <tr>
                                        <td className="px-4 py-2">Total Operación</td>
                                        <td className="px-4 py-2 text-right">${saleCompleted.totalAmount.toFixed(2)}</td>
                                        <td className="px-4 py-2 text-right text-green-400">${saleCompleted.paidAmount.toFixed(2)}</td>
                                        <td className="px-4 py-2 text-center text-xs text-slate-400">
                                            {saleCompleted.tickets.length} tickets
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row justify-between items-center pt-6 gap-4 print:hidden">
                    {!isSelfService && (
                        <button onClick={handleStartNewSale} className="w-full sm:w-auto px-6 py-2 rounded-md bg-slate-700 text-white hover:bg-slate-600 transition-colors">Nueva Venta</button>
                    )}
                    <div className="flex items-center justify-center flex-wrap gap-3 w-full sm:w-auto">
                         <button onClick={handleSendEmail} className="flex-1 sm:flex-none flex items-center justify-center px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-500 transition-colors text-sm">
                            <Mail size={16} className="mr-2"/> Email
                        </button>
                         <button onClick={handleShareLink} className="flex-1 sm:flex-none flex items-center justify-center px-4 py-2 rounded-md bg-slate-600 text-white hover:bg-slate-500 transition-colors text-sm">
                            <LinkIcon size={16} className="mr-2"/> Copiar
                        </button>
                        <button onClick={() => window.print()} className="flex-1 sm:flex-none flex items-center justify-center px-6 py-2 rounded-md bg-instagram-gradient text-white font-semibold hover:opacity-90 transition-opacity text-sm">
                            <Printer size={16} className="mr-2"/> Imprimir
                        </button>
                    </div>
                </div>
            </div>
        ) : (
            <div className="flex-grow overflow-y-auto p-4 sm:p-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Side: Ticket Selection */}
                <div className="space-y-4">
                    <h3 className="font-semibold text-white">1. Ingrese y Agregue Tickets</h3>
                    <div className="flex items-start gap-2">
                        <div className="flex-grow">
                            <input 
                                type="number" 
                                value={ticketInput}
                                onChange={e => setTicketInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTicket())}
                                placeholder={`1 - ${raffle.totalTickets}`}
                                className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple"
                            />
                            <div className="h-4 mt-1 px-1">{renderTicketStatus()}</div>
                        </div>
                        <button 
                            type="button" 
                            onClick={handleAddTicket}
                            disabled={ticketStatus !== 'available'}
                            className="px-4 py-2 rounded-md bg-instagram-gradient text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
                            Agregar
                        </button>
                    </div>

                    <div className="bg-slate-900/50 p-4 rounded-lg min-h-[120px]">
                        <h4 className="font-semibold text-white mb-2">Tickets Seleccionados ({selectedTickets.length})</h4>
                        {selectedTickets.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {selectedTickets.map(num => (
                                    <div key={num} className="flex items-center bg-brand-purple text-white text-sm font-bold pl-3 pr-2 py-1 rounded-full">
                                        <span>{num}</span>
                                        <button type="button" onClick={() => handleRemoveTicket(num)} className="ml-1.5 text-white/70 hover:text-white">
                                            <X size={14} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-slate-400 text-sm">Aún no ha agregado tickets.</p>
                        )}
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="bg-slate-900/50 p-4 rounded-lg">
                            <p className="text-sm text-slate-400">Total a Pagar</p>
                            <p className="text-3xl font-bold text-white">${totalPrice.toFixed(2)}</p>
                        </div>
                        {renderCurrentStatusBadge()}
                    </div>
                </div>

                {/* Right Side: Participant and Payment */}
                <div className="space-y-6">
                    <div>
                        <h3 className="font-semibold text-white mb-2">2. Datos del Participante</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Nombre" 
                                    value={name} 
                                    onChange={e => setName(e.target.value)} 
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple disabled:opacity-50 disabled:cursor-not-allowed" 
                                    required 
                                    disabled={isSelfService}
                                />
                            </div>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Apellido" 
                                    value={lastName} 
                                    onChange={e => setLastName(e.target.value)} 
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple disabled:opacity-50 disabled:cursor-not-allowed" 
                                    required 
                                    disabled={isSelfService}
                                />
                            </div>
                            <div className="relative">
                                <Hash className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                <input 
                                    type="text" 
                                    placeholder="Cédula (V-12345678)" 
                                    value={idNumber} 
                                    onChange={e => setIdNumber(e.target.value)} 
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple disabled:opacity-50 disabled:cursor-not-allowed" 
                                    required 
                                    disabled={isSelfService}
                                />
                            </div>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                <input 
                                    type="tel" 
                                    placeholder="0412 1234567" 
                                    value={phone} 
                                    onChange={e => setPhone(e.target.value)} 
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" 
                                    required 
                                />
                            </div>
                            <div className="relative sm:col-span-2">
                                <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                                <input 
                                    type="email" 
                                    placeholder="Correo Electrónico (Opcional)" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)} 
                                    className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple disabled:opacity-50 disabled:cursor-not-allowed" 
                                    disabled={isSelfService}
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className="space-y-3">
                        <h3 className="font-semibold text-white">3. Detalles del Pago</h3>
                        <div className="bg-slate-900/50 p-4 rounded-lg space-y-4">
                             {/* Payment Method Selection */}
                             <div className="relative">
                                <Wallet className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
                                <label htmlFor="paymentMethod" className="text-sm font-medium text-slate-300">Método de Pago</label>
                                <select id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple appearance-none">
                                    {PAYMENT_METHODS.map(method => <option key={method} value={method}>{method}</option>)}
                                </select>
                            </div>

                             {/* Conditional: Bs/COP Payment Fields */}
                             {(isBsPayment || isCopPayment) ? (
                                <div className="space-y-4 animate-fade-in">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="relative">
                                            <Building2 className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
                                            <label className="text-sm font-medium text-slate-300">Banco/Entidad Origen</label>
                                            <select 
                                                value={selectedBank} 
                                                onChange={(e) => setSelectedBank(e.target.value)}
                                                className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple appearance-none"
                                            >
                                                <option value="">Seleccione Banco</option>
                                                {(isBsPayment ? VENEZUELAN_BANKS : COLOMBIAN_BANKS).map(bank => (
                                                    <option key={bank.code} value={`${bank.code} - ${bank.name}`}>{bank.code} - {bank.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="relative">
                                            <Hash className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
                                            <label className="text-sm font-medium text-slate-300">
                                                {isBsPayment ? 'Referencia (6 dígitos)' : 'Nro. Comprobante'}
                                            </label>
                                            <input 
                                                type="text" 
                                                value={paymentReference} 
                                                onChange={handleReferenceChange}
                                                placeholder="Ej: 123456" 
                                                maxLength={isBsPayment ? 6 : undefined}
                                                className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple font-mono tracking-widest" 
                                            />
                                        </div>
                                    </div>

                                    {/* Conversion Calculator */}
                                    <div className="bg-slate-800 p-3 rounded border border-slate-600">
                                        <div className="flex justify-between items-center mb-2">
                                            <label className="text-xs font-bold text-slate-400 uppercase flex items-center">
                                                <Calculator size={12} className="mr-1"/> Conversión a {currencyCode}
                                            </label>
                                            {isBsPayment && (
                                                <div className="flex bg-slate-700 rounded p-0.5">
                                                    <button 
                                                        type="button"
                                                        onClick={() => setSelectedRateType('bcv')}
                                                        className={`text-[10px] px-2 py-0.5 rounded transition-colors ${selectedRateType === 'bcv' ? 'bg-brand-purple text-white' : 'text-slate-400 hover:text-white'}`}
                                                    >
                                                        BCV
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={() => setSelectedRateType('binance')}
                                                        className={`text-[10px] px-2 py-0.5 rounded transition-colors ${selectedRateType === 'binance' ? 'bg-brand-orange text-white' : 'text-slate-400 hover:text-white'}`}
                                                    >
                                                        Binance
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-xs text-slate-500">Tasa: {currentRate.toFixed(2)} {currencySymbol}/USD</p>
                                                <p className="text-xs text-slate-500">Monto USD: ${paidAmount.toFixed(2)}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs text-slate-400 mb-0.5">Monto a Pagar</p>
                                                <p className="text-xl font-bold text-white font-mono">
                                                    {currencySymbol} {amountInLocalCurrency.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                             ) : (
                                 // Standard Payment Reference Input
                                 paymentMethod !== 'Efectivo USD' && (
                                    <div className="relative animate-fade-in">
                                        <ClipboardList className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
                                        <label htmlFor="paymentReference" className="text-sm font-medium text-slate-300">Referencia</label>
                                        <input id="paymentReference" type="text" value={paymentReference} onChange={(e) => setPaymentReference(e.target.value)} placeholder="Ej: 12345ABC" className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple" required />
                                    </div>
                                 )
                             )}
                             
                            {/* Upload Receipt Section */}
                            <div className="animate-fade-in border-t border-white/5 pt-4">
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Comprobante de Pago (Imagen)</label>
                                <div className="flex items-center gap-4">
                                    {receiptImage ? (
                                        <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-600 group shadow-lg">
                                            <img src={receiptImage} alt="Receipt" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    type="button"
                                                    onClick={() => setReceiptImage(null)}
                                                    className="text-red-400 hover:text-red-300 p-1 bg-white/10 rounded-full"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer hover:bg-slate-700/50 hover:border-slate-500 transition-all group">
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload className="w-6 h-6 text-slate-500 group-hover:text-slate-300 mb-1 transition-colors" />
                                                <p className="text-[10px] text-slate-500 group-hover:text-slate-300 transition-colors">Click para subir imagen (Max 1MB)</p>
                                            </div>
                                            <input type="file" className="hidden" accept="image/*" onChange={handleReceiptUpload} />
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Common Amount Logic */}
                            <div className="border-t border-white/5 pt-4">
                                <div className="flex justify-between items-center mb-3">
                                    <div className="flex items-center mt-1">
                                        <input id="isAbono" type="checkbox" checked={isAbono} onChange={(e) => setIsAbono(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-brand-purple focus:ring-brand-purple bg-slate-700" />
                                        <label htmlFor="isAbono" className="ml-2 block text-sm text-slate-300">Registrar como Abono</label>
                                    </div>
                                </div>
                                
                                <div className="relative">
                                    <CreditCard className="absolute left-3 top-9 h-5 w-5 text-slate-400" />
                                    <label htmlFor="paidAmount" className="text-sm font-medium text-slate-300">Monto Total en USD ($)</label>
                                    <input 
                                        id="paidAmount" 
                                        type="number" 
                                        step="0.01" 
                                        value={paidAmount} 
                                        onChange={handlePaidAmountChange} 
                                        min="0"
                                        disabled={!isAbono}
                                        className="w-full mt-1 bg-slate-700 border border-slate-600 rounded-md py-2 pl-10 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-purple disabled:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-70" 
                                    />
                                </div>
                            </div>
                            
                            {formError && <p className="text-sm text-red-400 pt-2 flex items-center"><AlertCircle size={14} className="mr-1"/> {formError}</p>}
                        </div>
                    </div>
                    
                    <div className="flex justify-end pt-2 space-x-3">
                        <button type="button" onClick={onClose} className="px-6 py-2 rounded-md bg-slate-700 text-white hover:bg-slate-600 transition-colors">Cancelar</button>
                        <button type="submit" disabled={!!formError || selectedTickets.length === 0} className="px-6 py-2 rounded-md bg-instagram-gradient text-white font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
                            {isSelfService ? 'Confirmar Pedido' : 'Confirmar Venta'}
                        </button>
                    </div>
                </div>
                </form>
            </div>
        )}
      </div>
    </div>
  );
};

export default SellTicketModal;
