import type {
  AddressSuggestion,
  BankPaymentOutcome,
  CardBrand,
  RemittanceQuote,
} from '../types/remittance';

export const EXCHANGE_RATE_COP = 3590;
export const MAX_PROMO_CREDIT_USD = 10;

export const COLOMBIA_BANKS = [
  { id: 'BANCOLOMBIA', name: 'BANCOLOMBIA', subtitle: 'Transferencia inmediata' },
  { id: 'BANCO_DAVIVIENDA', name: 'BANCO DAVIVIENDA', subtitle: 'Depósito directo' },
  { id: 'BBVA', name: 'BBVA', subtitle: 'Cuenta ahorros o corriente' },
  { id: 'BRE_B', name: 'Bre-B', subtitle: 'Llave instantánea Colombia' },
] as const;

export const DELIVERY_METHODS = [
  {
    id: 'Depósito en cuenta',
    name: 'Depósito en cuenta',
    subtitle: 'A una cuenta bancaria',
  },
  {
    id: 'Pago en efectivo',
    name: 'Pago en efectivo',
    subtitle: 'Retiro en puntos autorizados',
  },
  {
    id: 'Billetera digital',
    name: 'Billetera digital',
    subtitle: 'Nequi o Daviplata',
  },
] as const;

export const US_STATES = [
  'Alabama',
  'Arizona',
  'California',
  'Colorado',
  'Florida',
  'Georgia',
  'Illinois',
  'New Jersey',
  'New York',
  'North Carolina',
  'Texas',
  'Virginia',
] as const;

export const US_ADDRESS_SUGGESTIONS: AddressSuggestion[] = [
  {
    id: 'brickell-1221',
    street: '1221 Brickell Avenue',
    city: 'Miami',
    state: 'Florida',
    zipCode: '33131',
    label: '1221 Brickell Avenue · Miami, Florida, EE. UU.',
  },
  {
    id: 'brickell-bay-1221',
    street: '1221 Brickell Bay Drive',
    city: 'Miami',
    state: 'Florida',
    zipCode: '33131',
    label: '1221 Brickell Bay Drive · Miami, Florida, EE. UU.',
  },
  {
    id: 'palm-bay-1221',
    street: '1221 Brickell Street Southeast',
    city: 'Palm Bay',
    state: 'Florida',
    zipCode: '32909',
    label: '1221 Brickell Street Southeast · Palm Bay, Florida, EE. UU.',
  },
  {
    id: 'biscayne-400',
    street: '400 Biscayne Boulevard',
    city: 'Miami',
    state: 'Florida',
    zipCode: '33132',
    label: '400 Biscayne Boulevard · Miami, Florida, EE. UU.',
  },
  {
    id: 'congress-600',
    street: '600 Congress Avenue',
    city: 'Austin',
    state: 'Texas',
    zipCode: '78701',
    label: '600 Congress Avenue · Austin, Texas, EE. UU.',
  },
  {
    id: 'broadway-350',
    street: '350 Broadway',
    city: 'New York',
    state: 'New York',
    zipCode: '10013',
    label: '350 Broadway · New York, New York, EE. UU.',
  },
];

// 100% fictitious test card numbers (all pass Luhn check)
export const FICTITIOUS_TEST_CARDS = {
  usApproved: {
    label: 'Tarjeta EE. UU. (Aprobada)',
    cardNumber: '5500 0000 0000 4246',
    expiry: '08/30',
    cvv: '842',
    holderName: 'Aaron Ferreyra',
    bankNote: 'Emitida en EE. UU. · Pago exitoso',
  },
  foreignDeclined: {
    label: 'Tarjeta Extranjera (Rechazada)',
    cardNumber: '5412 7500 1234 8810',
    expiry: '06/30',
    cvv: '317',
    holderName: 'Aaron Ferreyra',
    bankNote: 'Emitida fuera de EE. UU. · Dispara error de país',
  },
} as const;

export const US_BANKS = [
  'Bank of America',
  'JPMorgan Chase',
  'Wells Fargo',
  'Citibank',
  'U.S. Bank',
  'PNC Bank',
  'TD Bank',
  'Capital One',
  'Truist Bank',
  'Charles Schwab Bank',
  'Ally Bank',
  'Regions Bank',
] as const;

export const FICTITIOUS_TEST_BANK_ACCOUNTS = {
  approved: {
    label: 'Bank of America',
    outcomeLabel: 'Pago exitoso',
    bankName: 'Bank of America',
    accountNumber: '001234567890',
    last4: '7890',
    holderName: 'Aaron Ferreyra',
  },
  rejected: {
    label: 'JPMorgan Chase',
    outcomeLabel: 'Pago rechazado',
    bankName: 'JPMorgan Chase',
    accountNumber: '009876544412',
    last4: '4412',
    holderName: 'Aaron Ferreyra',
  },
  pending: {
    label: 'Wells Fargo',
    outcomeLabel: 'Pago pendiente',
    bankName: 'Wells Fargo',
    accountNumber: '004512383305',
    last4: '3305',
    holderName: 'Aaron Ferreyra',
  },
} as const;

export function calculateRemittanceQuote(
  amountUsd: number,
  applyPromo = true
): RemittanceQuote {
  const safeUsd = Number.isFinite(amountUsd) && amountUsd > 0 ? amountUsd : 1;
  const amountCop = Math.round(safeUsd * EXCHANGE_RATE_COP * 100) / 100;
  const feeUsd = 0;
  const taxesUsd = 0;
  const promoDiscountUsd = applyPromo
    ? Math.min(safeUsd, MAX_PROMO_CREDIT_USD)
    : 0;
  const totalToPayUsd = Math.max(
    0,
    Math.round((safeUsd + feeUsd + taxesUsd - promoDiscountUsd) * 100) / 100
  );

  return {
    amountUsd: safeUsd,
    exchangeRate: EXCHANGE_RATE_COP,
    amountCop,
    feeUsd,
    taxesUsd,
    promoDiscountUsd,
    totalToPayUsd,
  };
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCop(amount: number): string {
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatCopWhole(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`;
}

export function getInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'RF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts[0] || 'Radamel';
}

export function getLastName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts.length > 1 ? parts[parts.length - 1] : parts[0] || 'Falcao';
}

export function cleanDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectCardBrand(cardNumber: string): CardBrand {
  const digits = cleanDigits(cardNumber);
  if (!digits) return 'unknown';
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  return 'unknown';
}

export function formatCardNumber(cardNumber: string): string {
  const digits = cleanDigits(cardNumber).slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

export function isValidLuhn(cardNumber: string): boolean {
  const digits = cleanDigits(cardNumber);
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number.parseInt(digits[i], 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatExpiry(raw: string): string {
  const digits = cleanDigits(raw).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

export function isValidExpiry(mmYy: string, now = new Date()): boolean {
  const digits = cleanDigits(mmYy);
  if (digits.length !== 4) return false;
  const month = Number.parseInt(digits.slice(0, 2), 10);
  const year = 2000 + Number.parseInt(digits.slice(2, 4), 10);
  if (month < 1 || month > 12) return false;

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;
  return true;
}

export function isValidCvv(cvv: string, brand: CardBrand): boolean {
  const digits = cleanDigits(cvv);
  if (brand === 'amex') return digits.length === 4;
  return digits.length === 3;
}

export function isAdultDob(
  day: string,
  month: string,
  year: string,
  now = new Date()
): boolean {
  const d = Number.parseInt(day, 10);
  const m = Number.parseInt(month, 10);
  const y = Number.parseInt(year, 10);
  if (!d || !m || !y) return false;
  const birth = new Date(y, m - 1, d);
  if (
    birth.getFullYear() !== y ||
    birth.getMonth() !== m - 1 ||
    birth.getDate() !== d
  ) {
    return false;
  }

  let age = now.getFullYear() - y;
  const monthDiff = now.getMonth() + 1 - m;
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < d)) {
    age -= 1;
  }
  return age >= 18;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidColombianAccount(account: string): boolean {
  const digits = cleanDigits(account);
  return digits.length >= 10 && digits.length <= 20;
}

export function isValidUsBankAccount(account: string): boolean {
  const digits = cleanDigits(account);
  return digits.length >= 6 && digits.length <= 17;
}

export function searchUsAddresses(query: string): AddressSuggestion[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return US_ADDRESS_SUGGESTIONS.slice(0, 4);
  return US_ADDRESS_SUGGESTIONS.filter(
    (item) =>
      item.street.toLowerCase().includes(normalized) ||
      item.city.toLowerCase().includes(normalized) ||
      item.state.toLowerCase().includes(normalized) ||
      item.zipCode.includes(normalized)
  );
}

/**
 * Evaluates whether a fictitious test card simulates a US-issued card (approved)
 * or a non-US-issued card (rejected per Félix's US-only card issuer policy).
 * Prefix 5412 or 4000 simulates foreign BINs; all other valid cards default to US-issued.
 */
export function isUsIssuedTestCard(cardNumber: string): boolean {
  const digits = cleanDigits(cardNumber);
  if (digits.startsWith('5412') || digits.startsWith('4000')) {
    return false;
  }
  return true;
}

export function evaluatePaymentOutcome(
  cardNumber: string
): 'APPROVED' | 'REJECTED_NON_US_CARD' {
  return isUsIssuedTestCard(cardNumber) ? 'APPROVED' : 'REJECTED_NON_US_CARD';
}

/**
 * Evaluates US bank account payment outcome for prototype simulation:
 * - JPMorgan Chase -> REJECTED_BANK
 * - Wells Fargo -> PENDING
 * - Bank of America (and other US banks) -> APPROVED
 */
export function evaluateBankPaymentOutcome(
  bankName: string
): BankPaymentOutcome {
  const normalized = bankName.trim().toLowerCase();
  if (normalized.includes('jpmorgan') || normalized.includes('jp morgan')) {
    return 'REJECTED_BANK';
  }
  if (normalized.includes('wells fargo')) {
    return 'PENDING';
  }
  return 'APPROVED';
}
