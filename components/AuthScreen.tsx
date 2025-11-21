
import React, { useState } from 'react';
import { AuthUser, UserRole } from '../types';
import { ShieldCheck, UserPlus, LogIn, Mail, User, Hash, Lock, AlertCircle, CheckCircle2, Eye, EyeOff, ScrollText, X, Check } from 'lucide-react';

interface AuthScreenProps {
  onLogin: (user: AuthUser) => void;
}

type AuthMode = 'LOGIN' | 'REGISTER';

const TERMS_AND_CONDITIONS = `
TÉRMINOS Y CONDICIONES DE USO DE “RIFAS LA FAVORITA”
1. Aceptación de los términos

1.1. El presente documento establece los términos y condiciones de uso (en adelante, los “Términos”) que regulan el acceso y utilización de la plataforma digital de rifas denominada “Rifas La Favorita” (en adelante, la “Plataforma”), accesible a través de sus sitios web, aplicaciones móviles u otros canales digitales autorizados.

1.2. Al registrarse, crear una cuenta, comprar boletos o utilizar cualquier funcionalidad de la Plataforma, el usuario (en adelante, el “Usuario”) declara haber leído, entendido y aceptado íntegramente estos Términos.

1.3. Si el Usuario no está de acuerdo con estos Términos, debe abstenerse de utilizar la Plataforma.

2. Definiciones

2.1. Organizador: Persona natural o jurídica titular de la marca, operación y administración de Rifas La Favorita.

2.2. Usuario: Persona natural que se registra en la Plataforma y participa en las rifas ofrecidas.

2.3. Rifa: Dinámica de juego lícito en la que se asignan uno o varios números o boletos a los Usuarios participantes, resultando ganador el número determinado por las reglas específicas de cada rifa, generalmente anclada a resultados oficiales de sorteos o loterías legalmente autorizadas, cuando aplique.

2.4. Cuenta: Perfil único del Usuario en la Plataforma, asociado a datos de identificación, medios de pago y registro de operaciones.

2.5. Cliente VIP: Usuario al que el Organizador, de forma discrecional, otorga beneficios especiales de reserva de boletos bajo las condiciones descritas en estos Términos.

3. Capacidad y elegibilidad

3.1. Solo pueden registrarse y participar en la Plataforma personas naturales mayores de 18 años o la mayoría de edad legal exigida en la jurisdicción donde se encuentren.

3.2. Se prohíbe expresamente el registro y la participación de menores de edad. El Organizador podrá solicitar en cualquier momento documentación que acredite edad e identidad del Usuario.

3.3. El uso de la Plataforma por parte de terceros en nombre de menores o la participación indirecta de menores a través de adultos está igualmente prohibido.

3.4. El Usuario declara que tiene plena capacidad jurídica para contratar y que no se encuentra impedido legalmente para participar en rifas o juegos de azar en su país de residencia.

4. Registro, datos verificables y veracidad de la información

4.1. Para utilizar la Plataforma, el Usuario deberá completar un proceso de registro proporcionando información veraz, completa, actualizada y verificable, que podrá incluir, entre otros:
a) Nombre y apellido completos.
b) Documento de identidad oficial.
c) Fecha de nacimiento.
d) Correo electrónico y número de teléfono válidos.
e) Dirección de residencia.

4.2. El Usuario se compromete a mantener sus datos permanentemente actualizados y a reportar cualquier cambio relevante.

4.3. El Organizador se reserva el derecho de verificar la información proporcionada por el Usuario mediante mecanismos electrónicos, solicitudes de documentación adicional o validaciones con terceros autorizados (por ejemplo, procesadores de pago, proveedores de verificación de identidad).

4.4. Cualquier falsedad, omisión maliciosa, suplantación de identidad o uso de datos de terceras personas sin autorización constituirá incumplimiento grave de estos Términos.

5. Prohibición de fraude, estafa y engaño

5.1. Se prohíbe cualquier intento de fraude, estafa, manipulación, engaño o conducta deshonesta relacionada con:
a) El registro de la cuenta y los datos personales.
b) La adquisición de boletos o números de rifa.
c) La presentación de comprobantes de pago falsos, alterados o no correspondientes al Usuario.
d) El uso de tarjetas de pago, cuentas bancarias o medios de pago sin autorización de su titular.
e) La manipulación del sistema, vulneración de seguridad, uso de scripts, bots o cualquier medio técnico destinado a alterar el funcionamiento normal de la Plataforma.

5.2. Ante cualquier indicio o evidencia de fraude, estafa o engaño, el Organizador podrá, a su sola discreción y sin previo aviso:
a) Suspender temporalmente la cuenta del Usuario.
b) Cancelar boletos en curso asociados a operaciones dudosas.
c) Eliminar de forma definitiva la cuenta del Usuario.
d) Retener o anular premios pendientes de entrega, hasta culminar la investigación.
e) Reportar los hechos a las autoridades competentes y a los proveedores de servicios de pago involucrados.

5.3. La eliminación de la cuenta por fraude, estafa o engaño implica la pérdida de cualquier saldo, boleto o derecho pendiente, sin derecho a reembolso o indemnización.

6. Equidad, transparencia y prohibición de coacción

6.1. Cada rifa contará con reglas específicas que indicarán el número total de boletos, el valor de cada boleto, el mecanismo de determinación del número ganador y las condiciones de entrega del premio.

6.2. Cada boleto adquirido representa una oportunidad de ganar el premio, en igualdad de condiciones con el resto de boletos emitidos, siempre que el Usuario cumpla con los requisitos de estos Términos y las reglas particulares de la rifa.

6.3. Queda estrictamente prohibida cualquier forma de:
a) Coacción, presión, amenaza o chantaje hacia los Organizadores para obtener trato preferencial.
b) Acuerdo indebido entre Organizadores y Usuarios para beneficiar a uno o varios participantes.
c) Manipulación interna por parte de empleados, socios o terceros relacionados con el Organizador para alterar el resultado o el proceso de asignación del premio.

6.4. El Organizador se compromete a mantener la independencia y transparencia del mecanismo de selección del número ganador, especialmente cuando este dependa de resultados oficiales de loterías o sorteos públicos.

6.5. Ante cualquier indicio de colusión o acuerdo ilícito, el Organizador podrá anular la rifa o excluir a los Usuarios involucrados, sin perjuicio de las acciones legales correspondientes.

7. Operativa de las rifas

7.1. La información esencial de cada rifa (premio, valor del boleto, cantidad total de boletos, fecha de cierre de ventas, mecanismo de determinación del ganador, fecha de anuncio del ganador y condiciones de entrega) estará disponible en la Plataforma antes de la compra de boletos.

7.2. Como regla general, todo participante está obligado a pagar de manera inmediata el 100% del valor del boleto o boleto(s) al momento de la compra para poder participar de forma directa e inmediata en la rifa correspondiente. Sin pago íntegro, el boleto no se considera válido para participar ni genera derecho alguno, salvo en la modalidad VIP regulada en la sección 14, donde se permiten abonos parciales únicamente como mecanismo de reserva.

7.3. No se permiten reservas, apartados ni bloqueos de números sin pago completo, salvo las excepciones expresamente previstas para clientes VIP en la sección 14.

7.4. Una vez cerrada la venta de boletos, no se admitirán modificaciones, cancelaciones ni reembolsos, salvo error técnico atribuible directamente al Organizador debidamente comprobado.

7.5. El ganador será el titular del boleto cuyo número coincida con el resultado determinado en las reglas particulares de la rifa.

7.6. Los resultados serán publicados en la Plataforma y, cuando corresponda, asociados a resultados oficiales de loterías públicas debidamente identificadas.

7.7. El Organizador podrá requerir al ganador la presentación de su documento de identidad y otra documentación que sea razonablemente necesaria para validar su identidad antes de entregar el premio.

8. Pagos y comprobantes

8.1. Los pagos se realizarán a través de los medios de pago habilitados por la Plataforma (por ejemplo, transferencias bancarias, pasarelas de pago, billeteras electrónicas).

8.2. El Usuario es responsable de conservar y, si se le solicita, suministrar comprobantes de pago auténticos y legibles.

8.3. El uso de comprobantes falsos, modificados, duplicados o no correspondientes al Usuario será considerado intento de estafa y dará lugar a la eliminación de la cuenta, sin perjuicio de las acciones legales pertinentes.

9. Cierre y eliminación de cuentas

9.1. El Organizador podrá suspender o cerrar una cuenta, con o sin notificación previa, en los siguientes casos:
a) Incumplimiento de estos Términos.
b) Sospecha razonable de fraude, estafa, lavado de dinero o financiamiento de actividades ilícitas.
c) Falta de verificación satisfactoria de identidad.
d) Uso de la cuenta por menores de edad.
e) Uso de lenguaje ofensivo, amenazas o acoso hacia el personal del Organizador u otros Usuarios.

9.2. La eliminación de la cuenta por razones disciplinarias conlleva la pérdida de cualquier derecho pendiente derivado de la participación en rifas, sin derecho a indemnización.

10. Responsabilidad y limitaciones

10.1. La Plataforma se ofrece “tal cual” dentro de los límites permitidos por la ley aplicable. El Organizador no garantiza la disponibilidad ininterrumpida de los servicios, pudiendo existir interrupciones por mantenimiento, fallas técnicas o causas de fuerza mayor.

10.2. El Organizador no será responsable por:
a) Fallas en servicios de terceros (proveedores de internet, bancos, pasarelas de pago, loterías oficiales).
b) Errores de registro o de envío de datos imputables al Usuario.
c) Pérdida de acceso a la cuenta por falta de resguardo de credenciales por parte del Usuario.

10.3. En todo caso, la responsabilidad máxima del Organizador frente al Usuario, cuando sea exigible, se limitará al monto efectivamente pagado por el Usuario en la rifa específica que originó la reclamación.

11. Protección de datos personales

11.1. Los datos personales del Usuario serán tratados conforme a la política de privacidad de la Plataforma, la cual forma parte integrante de estos Términos.

11.2. El Usuario autoriza el tratamiento de sus datos para fines de:
a) Gestión de su cuenta.
b) Participación en rifas.
c) Prevención de fraude y verificación de identidad.
d) Envío de comunicaciones relacionadas con la Plataforma y sus servicios.

12. Modificaciones

12.1. El Organizador podrá modificar estos Términos en cualquier momento. Las modificaciones serán publicadas en la Plataforma y entrarán en vigor desde su publicación o en la fecha que se indique expresamente.

12.2. El uso continuado de la Plataforma tras la publicación de cambios implica la aceptación de los nuevos Términos.

13. Ley aplicable y jurisdicción

13.1. Los presentes Términos se regirán por la legislación del país en el que se encuentre legalmente domiciliado el Organizador. A falta de disposición específica, se aplicará la legislación de la República Bolivariana de Venezuela u otra que corresponda, según se indique en la versión definitiva.

13.2. Cualquier controversia derivada de estos Términos será sometida a los tribunales competentes del domicilio del Organizador, sin perjuicio de normas imperativas de protección al consumidor que resulten aplicables.

14. Condiciones especiales para clientes VIP y pagos parciales

14.1. El Organizador podrá, de forma discrecional y conforme a criterios internos de negocio y riesgo, otorgar a determinados Usuarios la condición de cliente VIP. La condición de VIP no es un derecho adquirido, puede ser revocada en cualquier momento y no genera obligación de otorgar beneficios equivalentes a otros Usuarios.

14.2. Los clientes VIP podrán optar, en las rifas en las que el Organizador así lo habilite, por reservar un conjunto de números o boletos mediante el pago de un abono inicial equivalente al cuarenta por ciento (40%) del valor total de la boletería reservada.

14.3. El abono del 40% tiene naturaleza de garantía de reserva, no constituye pago total del boleto ni otorga, por sí mismo, derecho a participar en la rifa. Los números reservados solo se considerarán válidamente adquiridos y habilitados para participar cuando el cliente VIP haya completado el pago del sesenta por ciento (60%) restante dentro del plazo establecido.

14.4. El cliente VIP dispondrá de un plazo máximo de siete (7) días calendario contados a partir de la fecha de confirmación del abono del 40% para cancelar el saldo pendiente (60%) del valor total de los boletos reservados. Vencido dicho plazo sin que se haya acreditado el pago completo:

a) Los números o boletos reservados quedarán automáticamente desbloqueados y podrán ser ofrecidos y vendidos a otros Usuarios sin necesidad de notificación adicional.
b) El cliente VIP pierde cualquier expectativa de participación en la rifa con respecto a esos números, salvo que proceda a adquirir nuevos boletos disponibles mediante pago completo.
c) El abono del 40% se mantendrá en condición de garantía retenida hasta culminar el sorteo, conforme se indica en la cláusula 14.5.

14.5. El retorno del abono del 40% en casos de pérdida de la reserva por falta de pago total se realizará bajo las siguientes condiciones:

a) El abono se reembolsará únicamente una vez culmine el sorteo asociado a los números originalmente reservados.
b) El reembolso se efectuará a través del mismo medio de pago utilizado o a otro medio acordado, dentro de un plazo razonable posterior al sorteo, sujeto a validaciones de seguridad y prevención de fraude.
c) El abono no generará intereses ni rendimientos de ningún tipo, y podrá estar sujeto a descuentos por comisiones bancarias, costos de procesamiento de pago u otros cargos razonables asociados al medio de pago utilizado, en la medida permitida por la legislación aplicable.

14.6. Mientras el abono permanezca retenido a la espera del sorteo, el cliente VIP no podrá exigir su devolución anticipada, salvo que exista suspensión definitiva, anulación o imposibilidad sobrevenida de celebración de la rifa por causas imputables exclusivamente al Organizador. En tal caso, el Organizador procederá al reembolso del abono dentro de los plazos y condiciones que comunique de forma general a los Usuarios afectados.

14.7. En ningún caso el abono del 40% otorgará al cliente VIP derechos preferenciales sobre el resultado de la rifa ni modificará las probabilidades de ganar. El único efecto del abono es la reserva temporal de números, condicionada a su pago total en el plazo establecido.

14.8. La modalidad de abono parcial para clientes VIP no podrá utilizarse como sistema de billetera, monedero electrónico o cuenta de inversión. Cualquier intento de usar esta funcionalidad con fines distintos a la reserva de boletos será considerado uso indebido y podrá dar lugar a la suspensión o eliminación de la cuenta, sin perjuicio de otras acciones previstas en estos Términos.

14.9. La participación del cliente VIP en esta modalidad de reserva no exime del cumplimiento de todas las demás obligaciones previstas en estos Términos y en las reglas específicas de cada rifa, incluyendo las disposiciones sobre veracidad de la información, antifraude, prohibición de menores de edad y conductas de coacción o manipulación.

14.10. El Organizador se reserva el derecho de:

a) Modificar el porcentaje de abono, el plazo de pago del saldo y las condiciones de la modalidad VIP para rifas futuras, respetando en todo caso los compromisos ya asumidos frente a los clientes VIP en rifas en curso.
b) Limitar el número máximo de boletos reservables mediante abono parcial por cliente VIP y por rifa.
c) Suspender o eliminar la modalidad VIP en ciertas rifas o territorios, cuando así lo exijan consideraciones legales, comerciales o de gestión de riesgo.
`;

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<AuthMode>('LOGIN');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTermsModal, setShowTermsModal] = useState(false);

  // Form Fields
  const [idNumber, setIdNumber] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('REGISTERED_USER');

  // Password Complexity State
  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    uppercase: false,
    number: false,
    special: false
  });

  // --- DATA NORMALIZATION & VALIDATION ---

  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow numbers, remove anything else immediately
    const val = e.target.value.replace(/\D/g, '');
    setIdNumber(val);
  };

  const handleNameChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string) => {
    // UpperCase and allow letters + spaces only
    const normalized = value.toUpperCase();
    setter(normalized);
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setPassword(val);
      if (mode === 'REGISTER') {
          setPasswordCriteria({
              length: val.length >= 8,
              uppercase: /[A-Z]/.test(val),
              number: /[0-9]/.test(val),
              special: /[!@#$%^&*(),.?":{}|<>]/.test(val)
          });
      }
  };

  const validateForm = (): boolean => {
    setError('');
    
    if (!idNumber) { setError('La Cédula de Identidad es requerida.'); return false; }
    if (idNumber.length < 1) { setError('La Cédula no puede estar vacía.'); return false; }
    
    if (mode === 'REGISTER') {
        if (!firstName || !lastName) { setError('Nombre y Apellido son obligatorios.'); return false; }
        // Check for symbols in names
        if (/[^A-Z\sÑ]/.test(firstName) || /[^A-Z\sÑ]/.test(lastName)) {
            setError('Los nombres solo deben contener letras.');
            return false;
        }

        // Password Complexity Validation
        const { length, uppercase, number, special } = passwordCriteria;
        if (!length || !uppercase || !number || !special) {
             setError('La contraseña debe cumplir con todos los requisitos de seguridad.');
             return false;
        }
    }

    if (password.length < 1) { setError('La contraseña es requerida.'); return false; }
    
    // Email Regex: Standard Format (user@domain.com)
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('El formato del correo electrónico no es válido (ej. usuario@dominio.com).');
        return false;
    }

    return true;
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateForm()) return;
      
      // Open Terms Modal before proceeding
      setShowTermsModal(true);
  };

  const handleTermsAction = (accepted: boolean) => {
      setShowTermsModal(false);
      if (!accepted) {
          setError('Debe aceptar los términos y condiciones para registrarse.');
          return;
      }
      
      // Proceed with registration logic
      processLoginOrRegister();
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!validateForm()) return;
      processLoginOrRegister();
  };

  const generateSecureToken = () => {
      // Simulate a unique token generation (UUID-like)
      const array = new Uint8Array(16);
      window.crypto.getRandomValues(array);
      return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  };

  const processLoginOrRegister = async () => {
    setLoading(true);

    // Simulate API Latency
    setTimeout(() => {
        setLoading(false);
        
        // Generate Security Token (4h Session)
        const token = generateSecureToken();
        const tokenExpiry = new Date(Date.now() + 4 * 60 * 60 * 1000); // 4 Hours

        if (mode === 'REGISTER') {
            if (email) {
                // Simulate Email Sending
                alert(`[SISTEMA] Enviando correo de bienvenida a: ${email}\n\n"Hola ${firstName}, gracias por registrarte en Rifas La Favorita."`);
            }

            // Create User Object for Registration
            const user: AuthUser = {
                id: `U-${idNumber}`,
                idNumber,
                firstName: firstName,
                lastName: lastName,
                email,
                role: role,
                lastLogin: new Date(),
                token,
                tokenExpiry
            };
            onLogin(user);
            return;
        }

        if (mode === 'LOGIN') {
             // STRICT CREDENTIAL CHECK
             // 1. Administrator
             if (idNumber === '16130552' && password === 'Venezuela2025') {
                 const user: AuthUser = {
                    id: 'U-ADMIN',
                    idNumber: '16130552',
                    firstName: 'ADMINISTRADOR',
                    lastName: 'PRINCIPAL',
                    email: 'admin@rifaslafavorita.com',
                    role: 'ADMINISTRATOR',
                    lastLogin: new Date(),
                    token,
                    tokenExpiry
                 };
                 onLogin(user);
             } 
             // 2. Seller
             else if (idNumber === '1' && password === 'Venezuela') {
                 const user: AuthUser = {
                    id: 'U-SELLER',
                    idNumber: '1',
                    firstName: 'VENDEDOR',
                    lastName: 'UNO',
                    email: 'vendedor@rifaslafavorita.com',
                    role: 'SALESPERSON',
                    lastLogin: new Date(),
                    token,
                    tokenExpiry
                 };
                 onLogin(user);
             } 
             // 3. Registered User
             else if (idNumber === '7187170' && password === 'VenezuelaMaracay') {
                  const user: AuthUser = {
                    id: 'U-USER',
                    idNumber: '7187170',
                    firstName: 'USUARIO',
                    lastName: 'REGISTRADO',
                    email: 'usuario@email.com',
                    role: 'REGISTERED_USER',
                    lastLogin: new Date(),
                    token,
                    tokenExpiry
                 };
                 onLogin(user);
             } 
             else {
                 setError('Credenciales inválidas. Verifique Cédula y Contraseña.');
             }
        }
    }, 1500);
  };

  const PasswordRequirement = ({ met, text }: { met: boolean; text: string }) => (
    <div className={`flex items-center text-[10px] font-medium transition-colors duration-200 ${met ? 'text-green-400' : 'text-slate-500'}`}>
        {met ? <Check size={12} className="mr-1.5 shrink-0" /> : <div className="w-3 h-3 rounded-full border border-slate-600 mr-1.5 shrink-0" />}
        {text}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#050507] p-4 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-brand-purple/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px]"></div>

        <div className="w-full max-w-md z-10">
            <div className="text-center mb-8">
                <div className="h-16 w-16 bg-instagram-gradient rounded-2xl mx-auto flex items-center justify-center shadow-glow mb-4">
                    <ShieldCheck size={32} className="text-white" />
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Rifas La Favorita</h1>
                <p className="text-slate-400 text-sm mt-2">Plataforma Oficial de Gestión de Sorteos</p>
            </div>

            <div className="glass-panel border border-white/10 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                {loading && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex items-center justify-center flex-col">
                        <div className="w-10 h-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin mb-3"></div>
                        <p className="text-white font-medium text-sm animate-pulse">Autenticando...</p>
                    </div>
                )}

                <div className="flex border-b border-white/10 mb-6">
                    <button 
                        className={`flex-1 pb-3 text-sm font-bold uppercase tracking-wide transition-colors ${mode === 'LOGIN' ? 'text-brand-purple border-b-2 border-brand-purple' : 'text-slate-500 hover:text-slate-300'}`}
                        onClick={() => { setMode('LOGIN'); setError(''); }}
                    >
                        Iniciar Sesión
                    </button>
                    <button 
                        className={`flex-1 pb-3 text-sm font-bold uppercase tracking-wide transition-colors ${mode === 'REGISTER' ? 'text-brand-purple border-b-2 border-brand-purple' : 'text-slate-500 hover:text-slate-300'}`}
                        onClick={() => { setMode('REGISTER'); setError(''); }}
                    >
                        Registro
                    </button>
                </div>

                <form onSubmit={mode === 'REGISTER' ? handleRegisterSubmit : handleLoginSubmit} className="space-y-5">
                    
                    {/* ID Field - Numeric Only */}
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Cédula de Identidad</label>
                        <div className="relative group">
                            <Hash className="absolute left-3 top-3 h-5 w-5 text-slate-500 group-focus-within:text-brand-purple transition-colors" />
                            <input 
                                type="text" 
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={idNumber}
                                onChange={handleIdChange}
                                placeholder="Ej: 12345678"
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple outline-none transition-all font-mono tracking-wide placeholder-slate-600"
                                maxLength={12}
                            />
                        </div>
                        <p className="text-[10px] text-slate-600 mt-1 ml-1">Ingrese solo números, sin puntos ni caracteres.</p>
                    </div>

                    {/* Registration Only Fields */}
                    {mode === 'REGISTER' && (
                        <div className="space-y-5 animate-fade-in">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Nombre</label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-3 h-5 w-5 text-slate-500 group-focus-within:text-brand-purple transition-colors" />
                                        <input 
                                            type="text" 
                                            value={firstName}
                                            onChange={(e) => handleNameChange(setFirstName, e.target.value)}
                                            placeholder="JUAN"
                                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple outline-none transition-all placeholder-slate-600 uppercase"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Apellido</label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-3 h-5 w-5 text-slate-500 group-focus-within:text-brand-purple transition-colors" />
                                        <input 
                                            type="text" 
                                            value={lastName}
                                            onChange={(e) => handleNameChange(setLastName, e.target.value)}
                                            placeholder="PEREZ"
                                            className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple outline-none transition-all placeholder-slate-600 uppercase"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Email <span className="text-slate-600 text-[10px] lowercase">(opcional)</span></label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500 group-focus-within:text-brand-purple transition-colors" />
                                    <input 
                                        type="email" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="juan.perez@ejemplo.com"
                                        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-4 text-white focus:border-brand-purple outline-none transition-all placeholder-slate-600"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Password Field */}
                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-1.5 ml-1">Contraseña</label>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500 group-focus-within:text-brand-purple transition-colors" />
                            <input 
                                type={showPassword ? "text" : "password"} 
                                value={password}
                                onChange={handlePasswordChange}
                                placeholder="••••••••"
                                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl py-3 pl-10 pr-10 text-white focus:border-brand-purple outline-none transition-all placeholder-slate-600"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3 text-slate-500 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                        
                        {/* Password Strength Checklist */}
                        {mode === 'REGISTER' && (
                            <div className="grid grid-cols-2 gap-2 mt-3 pl-1 animate-fade-in">
                                <PasswordRequirement met={passwordCriteria.length} text="Mínimo 8 caracteres" />
                                <PasswordRequirement met={passwordCriteria.uppercase} text="Una Mayúscula" />
                                <PasswordRequirement met={passwordCriteria.number} text="Un Número" />
                                <PasswordRequirement met={passwordCriteria.special} text="Un Símbolo (!@#$)" />
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start">
                            <AlertCircle className="text-red-500 h-5 w-5 mr-2 shrink-0 mt-0.5" />
                            <p className="text-xs text-red-400 font-medium">{error}</p>
                        </div>
                    )}

                    <button 
                        type="submit"
                        className="w-full bg-instagram-gradient text-white font-bold py-3.5 rounded-xl shadow-lg shadow-purple-900/20 hover:opacity-90 transition-all transform hover:scale-[1.01] active:scale-95 flex items-center justify-center uppercase tracking-wide text-sm"
                    >
                        {mode === 'LOGIN' ? <LogIn className="mr-2 h-5 w-5"/> : <UserPlus className="mr-2 h-5 w-5"/>}
                        {mode === 'LOGIN' ? 'Ingresar al Sistema' : 'Crear Cuenta'}
                    </button>

                </form>
            </div>
        </div>

        {/* --- Terms & Conditions Modal --- */}
        {showTermsModal && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
                <div className="bg-slate-900 w-full max-w-2xl max-h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col animate-fade-in-up relative">
                     
                    {/* Header */}
                    <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 rounded-t-2xl">
                         <div className="flex items-center">
                             <ScrollText size={24} className="text-brand-purple mr-3"/>
                             <h2 className="text-xl font-bold text-white">Contrato de Adhesión</h2>
                         </div>
                    </div>

                    {/* Content - Scrollable */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-950/50">
                        <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                            {TERMS_AND_CONDITIONS}
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 border-t border-slate-800 bg-slate-900/50 rounded-b-2xl flex justify-end gap-4">
                         <button 
                            onClick={() => handleTermsAction(false)}
                            className="px-6 py-3 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors font-bold uppercase text-xs tracking-wider flex items-center"
                        >
                            <X size={16} className="mr-2"/> No Apruebo
                        </button>
                        <button 
                            onClick={() => handleTermsAction(true)}
                            className="px-6 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white shadow-lg shadow-green-900/20 transition-colors font-bold uppercase text-xs tracking-wider flex items-center"
                        >
                            <CheckCircle2 size={16} className="mr-2"/> Apruebo
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default AuthScreen;
