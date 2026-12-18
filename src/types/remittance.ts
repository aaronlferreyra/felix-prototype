export type CardBrand = 'mastercard' | 'visa' | 'amex' | 'unknown';

export type ChatStep =
  | 'REMINDER'
  | 'ASK_AMOUNT'
  | 'ASK_RECIPIENT_NAME'
  | 'CONFIRM_SURNAME'
  | 'ASK_SECOND_SURNAME'
  | 'ASK_CITY'
  | 'ASK_DELIVERY_METHOD'
  | 'ASK_DOC_TYPE'
  | 'ASK_DOC_NUMBER'
  | 'ASK_BANK'
  | 'ASK_ACCOUNT_TYPE'
  | 'ASK_ACCOUNT_NUMBER'
  | 'CONFIRM_SUMMARY'
  | 'PAYMENT_LINK_READY'
  | 'POST_REJECTION'
  | 'POST_PENDING'
  | 'POST_SUCCESS'
  | 'POST_SUPPORT';

export type CheckoutScreen =
  | 'INITIAL_LOADER'
  | 'OVERVIEW'
  | 'KYC_PERSONAL'
  | 'KYC_ADDRESS'
  | 'PAYMENT_METHOD'
  | 'ADD_CARD'
  | 'CARD_ADDED_SUCCESS'
  | 'ADD_BANK_ACCOUNT'
  | 'BANK_ADDED_SUCCESS'
  | 'SUMMARY'
  | 'SENDING_LOADER'
  | 'PAYMENT_REJECTED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_SUCCESS';

export type BankPaymentOutcome = 'APPROVED' | 'REJECTED_BANK' | 'PENDING';

export type PaymentMethodSelection =
  | 'saved'
  | 'new_card'
  | 'saved_bank'
  | 'new_bank'
  | 'apple_pay'
  | null;

export type AppEnvironment = 'WHATSAPP' | 'CHECKOUT';

export interface QuickReplyButton {
  id: string;
  label: string;
  value: string;
  icon?: 'reply' | 'list' | 'external' | 'support';
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user' | 'divider';
  text: string;
  timestamp?: string;
  quotedTitle?: string;
  quotedBody?: string;
  headerTitle?: string;
  footerText?: string;
  buttons?: QuickReplyButton[];
  illustration?: 'payment-link';
  linkAction?: boolean;
  isSummaryCard?: boolean;
  unreadMarker?: boolean;
}

export interface RecipientData {
  fullName: string;
  city: string;
  deliveryMethod: string;
  docType: string;
  docNumber: string;
  bank: string;
  accountType: string;
  accountNumber: string;
}

export interface SenderKycData {
  firstName: string;
  middleName: string;
  lastName: string;
  secondLastName: string;
  dobDay: string;
  dobMonth: string;
  dobYear: string;
  email: string;
  street: string;
  apt: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface SavedCardData {
  cardNumber: string;
  last4: string;
  brand: CardBrand;
  expiry: string;
  cvv: string;
  holderName: string;
  isUsIssued: boolean;
}

export interface SavedBankAccountData {
  bankName: string;
  accountNumber: string;
  last4: string;
  holderName: string;
  isUsBank: boolean;
}

export interface RemittanceQuote {
  amountUsd: number;
  exchangeRate: number;
  amountCop: number;
  feeUsd: number;
  taxesUsd: number;
  promoDiscountUsd: number;
  totalToPayUsd: number;
}

export interface AddressSuggestion {
  id: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  label: string;
}
