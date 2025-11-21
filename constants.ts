
import { PricingTier, Bank, SystemUser, MessageTemplate, CompanyInfo } from './types';

// These are now INITIAL values. The app should load from State/LocalStorage.
export const INITIAL_PRICING_TIERS: PricingTier[] = [
  { tickets: 10, price: 350 },
  { tickets: 5, price: 190 },
  { tickets: 3, price: 110 },
  { tickets: 1, price: 40 },
];

export const VENEZUELAN_BANKS: Bank[] = [
  { code: '0102', name: 'Banco de Venezuela' },
  { code: '0134', name: 'Banesco' },
  { code: '0105', name: 'Banco Mercantil' },
  { code: '0108', name: 'Banco Provincial' },
  { code: '0114', name: 'Bancaribe' },
  { code: '0115', name: 'Banco Exterior' },
  { code: '0116', name: 'Banco Occidental de Descuento (BOD)' },
  { code: '0128', name: 'Banco Caroní' },
  { code: '0137', name: 'Sofitasa' },
  { code: '0138', name: 'Banco Plaza' },
  { code: '0146', name: 'Bangente' },
  { code: '0151', name: 'BFC Banco Fondo Común' },
  { code: '0156', name: '100% Banco' },
  { code: '0157', name: 'DelSur' },
  { code: '0163', name: 'Banco del Tesoro' },
  { code: '0166', name: 'Banco Agrícola de Venezuela' },
  { code: '0168', name: 'Bancrecer' },
  { code: '0169', name: 'Mi Banco' },
  { code: '0171', name: 'Banco Activo' },
  { code: '0172', name: 'Bancamiga' },
  { code: '0173', name: 'Banco Internacional de Desarrollo' },
  { code: '0174', name: 'Banplus' },
  { code: '0175', name: 'Banco Bicentenario' },
  { code: '0177', name: 'Banfanb' },
  { code: '0178', name: 'N58 Banco Digital' },
  { code: '0191', name: 'BNC Nacional de Crédito' },
  { code: '0601', name: 'IMCP' },
  { code: '0001', name: 'Banco Central de Venezuela' },
  { code: '0104', name: 'Banco Venezolano de Crédito' },
];

export const COLOMBIAN_BANKS: Bank[] = [
  // Digital Wallets & Fintechs (High Priority)
  { code: '507', name: 'Nequi' },
  { code: '551', name: 'Daviplata' },
  { code: '007', name: 'Bancolombia' },
  { code: '001', name: 'Banco de Bogotá' },
  { code: '051', name: 'Davivienda' },
  { code: '013', name: 'BBVA Colombia' },
  { code: '809', name: 'Nu (Nu Colombia)' },
  { code: '804', name: 'Ualá' },
  { code: '811', name: 'RappiPay' },
  { code: '070', name: 'Lulo Bank' },
  { code: '801', name: 'Movii' },
  { code: '812', name: 'Coink' },
  { code: '814', name: 'Global66' },
  
  // Traditional Banks
  { code: '002', name: 'Banco Popular' },
  { code: '006', name: 'Itaú Corpbanca' },
  { code: '009', name: 'Citibank' },
  { code: '012', name: 'GNB Sudameris' },
  { code: '014', name: 'Itaú' },
  { code: '019', name: 'Scotiabank Colpatria' },
  { code: '023', name: 'Banco de Occidente' },
  { code: '031', name: 'Bancóldex' },
  { code: '032', name: 'Banco Caja Social' },
  { code: '040', name: 'Banco Agrario' },
  { code: '042', name: 'BNP Paribas' },
  { code: '047', name: 'Banco Mundo Mujer' },
  { code: '052', name: 'Banco AV Villas' },
  { code: '053', name: 'Banco W' },
  { code: '058', name: 'ProCredit' },
  { code: '059', name: 'Bancamía' },
  { code: '060', name: 'Banco Pichincha' },
  { code: '061', name: 'Bancoomeva' },
  { code: '062', name: 'Banco Falabella' },
  { code: '063', name: 'Banco Finandina' },
  { code: '065', name: 'Banco Santander' },
  { code: '066', name: 'Coopcentral' },
  { code: '067', name: 'Mibanco' },
  { code: '069', name: 'Banco Serfinanza' },
  { code: '071', name: 'J.P. Morgan Colombia' },
  { code: '292', name: 'Confiar' },
  { code: '303', name: 'Banco Unión' },
  { code: '370', name: 'Coltefinanciera' },
  { code: '121', name: 'Financiera Juriscoop' },
  { code: '558', name: 'BAN100' },
  { code: '637', name: 'Iris' },
  { code: '805', name: 'Banco BTG Pactual' },
  { code: '808', name: 'Bold CF' },
  { code: '860', name: 'Pibank' },
];

export const INITIAL_USERS: SystemUser[] = [
    { id: 'U01', name: 'Admin Principal', role: 'Admin', active: true, monthlySalesTarget: 5000 },
    { id: 'U02', name: 'Vendedor Estrella', role: 'Seller', active: true, monthlySalesTarget: 2000 },
];

export const INITIAL_TEMPLATES: MessageTemplate[] = [
    { id: 'T01', name: 'Envío de Ticket', content: 'Hola *{nombre}*! 👋 Aquí tienes tu comprobante digital para el sorteo *{rifa}*. Tus números son: *{tickets}*. ¡Mucha suerte!' },
    { id: 'T02', name: 'Recordatorio de Pago', content: 'Hola *{nombre}*, te recordamos que tu abono para la *{rifa}* vence el *{vencimiento}*. El monto pendiente es ${deuda}.' },
];

export const INITIAL_COMPANY: CompanyInfo = {
    name: 'Rifas La Favorita',
    supportPhone: '+584120000000',
    email: 'soporte@rifaslafavorita.com',
    website: 'www.rifaslafavorita.com'
};
