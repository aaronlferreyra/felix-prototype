import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  CreditCard,
  Eye,
  EyeOff,
  Info,
  Landmark,
  Lock,
  MapPin,
  MoreHorizontal,
  Pencil,
  ScanFace,
  Send,
  ShieldCheck,
  Store,
  ThumbsUp,
  Trash2,
  User,
  Wallet,
  X,
} from 'lucide-react';
import type {
  CheckoutScreen,
  PaymentMethodSelection,
  RecipientData,
  RemittanceQuote,
  SavedBankAccountData,
  SavedCardData,
  SenderKycData,
} from '../types/remittance';
import {
  FICTITIOUS_TEST_BANK_ACCOUNTS,
  FICTITIOUS_TEST_CARDS,
  US_BANKS,
  US_STATES,
  cleanDigits,
  detectCardBrand,
  formatCardNumber,
  formatCop,
  formatExpiry,
  formatUsd,
  getInitials,
  getLastName,
  isAdultDob,
  isUsIssuedTestCard,
  isValidCvv,
  isValidEmail,
  isValidExpiry,
  isValidLuhn,
  isValidUsBankAccount,
  searchUsAddresses,
} from '../utils/remittance';
import {
  BankAddedIllustration,
  CardAddedIllustration,
  ColombiaFlag,
  FelixWordmark,
  PaymentApprovedIllustration,
  PaymentPendingIllustration,
  PaymentRejectedIllustration,
  SpinningCoin,
} from './FelixIllustrations';

interface FelixCheckoutProps {
  screen: CheckoutScreen;
  quote: RemittanceQuote;
  recipient: RecipientData;
  kyc: SenderKycData;
  savedCard: SavedCardData | null;
  savedBankAccount: SavedBankAccountData | null;
  selectedMethod: PaymentMethodSelection;
  termsAccepted: boolean;
  onBackToWhatsApp: (
    outcome?: 'rejected' | 'approved' | 'pending' | 'abandoned'
  ) => void;
  onNavigateScreen: (screen: CheckoutScreen) => void;
  onAcceptTerms: () => void;
  onUpdateKyc: (next: SenderKycData) => void;
  onSelectMethod: (method: Exclude<PaymentMethodSelection, null>) => void;
  onSaveCard: (card: SavedCardData) => void;
  onDeleteSavedCard: () => void;
  onSaveBankAccount: (account: SavedBankAccountData) => void;
  onDeleteSavedBankAccount: () => void;
  onConfirmPayment: (cvv: string) => void;
}

const MONTHS = [
  { value: '01', label: 'Enero' },
  { value: '02', label: 'Febrero' },
  { value: '03', label: 'Marzo' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Mayo' },
  { value: '06', label: 'Junio' },
  { value: '07', label: 'Julio' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Septiembre' },
  { value: '10', label: 'Octubre' },
  { value: '11', label: 'Noviembre' },
  { value: '12', label: 'Diciembre' },
];

export function FelixCheckout({
  screen,
  quote,
  recipient,
  kyc,
  savedCard,
  savedBankAccount,
  selectedMethod,
  termsAccepted,
  onBackToWhatsApp,
  onNavigateScreen,
  onAcceptTerms,
  onUpdateKyc,
  onSelectMethod,
  onSaveCard,
  onDeleteSavedCard,
  onSaveBankAccount,
  onDeleteSavedBankAccount,
  onConfirmPayment,
}: FelixCheckoutProps) {
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showAddressDropdown, setShowAddressDropdown] = useState(false);
  const [showSummaryDetails, setShowSummaryDetails] = useState(false);
  const [showCvvModal, setShowCvvModal] = useState(false);

  // Form states for KYC & Card & Bank
  const [kycErrors, setKycErrors] = useState<Record<string, string>>({});
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});

  const [cardNumberInput, setCardNumberInput] = useState(
    savedCard?.cardNumber ?? ''
  );
  const [expiryInput, setExpiryInput] = useState(savedCard?.expiry ?? '');
  const [cvvInput, setCvvInput] = useState('');
  const [holderInput, setHolderInput] = useState(
    savedCard?.holderName ??
      `${kyc.firstName} ${kyc.lastName}`.trim()
  );
  const [cardErrors, setCardErrors] = useState<Record<string, string>>({});

  const [bankNameInput, setBankNameInput] = useState(
    savedBankAccount?.bankName ?? ''
  );
  const [bankAccountInput, setBankAccountInput] = useState(
    savedBankAccount?.accountNumber ?? ''
  );
  const [bankHolderInput, setBankHolderInput] = useState(
    savedBankAccount?.holderName ??
      `${kyc.firstName} ${kyc.lastName}`.trim()
  );
  const [bankErrors, setBankErrors] = useState<Record<string, string>>({});

  // CVV confirm modal state
  const [confirmCvv, setConfirmCvv] = useState('');
  const [showConfirmCvv, setShowConfirmCvv] = useState(false);
  const [confirmCvvError, setConfirmCvvError] = useState('');

  const stepMeta = (() => {
    if (screen === 'KYC_PERSONAL' || screen === 'KYC_ADDRESS') {
      return { label: '1 de 3', percent: 33 };
    }
    if (
      screen === 'PAYMENT_METHOD' ||
      screen === 'ADD_CARD' ||
      screen === 'CARD_ADDED_SUCCESS' ||
      screen === 'ADD_BANK_ACCOUNT' ||
      screen === 'BANK_ADDED_SUCCESS'
    ) {
      return { label: '2 de 3', percent: 66 };
    }
    if (screen === 'SUMMARY') {
      return { label: '3 de 3', percent: 100 };
    }
    return null;
  })();

  const handleStartClick = () => {
    if (!termsAccepted) {
      setShowTermsModal(true);
    } else {
      onNavigateScreen('KYC_PERSONAL');
    }
  };

  const handleAcceptZeroHash = () => {
    setShowTermsModal(false);
    onAcceptTerms();
    onNavigateScreen('KYC_PERSONAL');
  };

  const handleKycPersonalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!kyc.firstName.trim()) errs.firstName = 'Ingresa tu nombre';
    if (!kyc.lastName.trim()) errs.lastName = 'Ingresa tu apellido paterno';
    if (!isAdultDob(kyc.dobDay, kyc.dobMonth, kyc.dobYear)) {
      errs.dob = 'Debes tener 18 años o más con una fecha válida.';
    }
    if (!isValidEmail(kyc.email)) {
      errs.email = 'Ingresa un correo electrónico válido.';
    }
    setKycErrors(errs);
    if (Object.keys(errs).length === 0) {
      if (!holderInput.trim()) {
        setHolderInput(`${kyc.firstName} ${kyc.lastName}`.trim());
      }
      if (!bankHolderInput.trim()) {
        setBankHolderInput(`${kyc.firstName} ${kyc.lastName}`.trim());
      }
      onNavigateScreen('KYC_ADDRESS');
    }
  };

  const handleKycAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!kyc.street.trim()) errs.street = 'Ingresa tu dirección';
    if (!kyc.city.trim()) errs.city = 'Ingresa tu ciudad';
    if (!kyc.state.trim()) errs.state = 'Selecciona un estado';
    if (cleanDigits(kyc.zipCode).length < 5) {
      errs.zipCode = 'Código postal de 5 dígitos';
    }
    setAddressErrors(errs);
    if (Object.keys(errs).length === 0) {
      onNavigateScreen('PAYMENT_METHOD');
    }
  };

  const handlePaymentMethodContinue = () => {
    if (selectedMethod === 'new_card') {
      onNavigateScreen('ADD_CARD');
    } else if (selectedMethod === 'new_bank') {
      if (!bankHolderInput.trim()) {
        setBankHolderInput(
          `${kyc.firstName || 'Aaron'} ${kyc.lastName || 'Ferreyra'}`.trim()
        );
      }
      onNavigateScreen('ADD_BANK_ACCOUNT');
    } else if (selectedMethod === 'saved' && savedCard) {
      onNavigateScreen('SUMMARY');
    } else if (selectedMethod === 'saved_bank' && savedBankAccount) {
      onNavigateScreen('SUMMARY');
    } else if (selectedMethod === 'apple_pay') {
      onSaveCard({
        cardNumber: FICTITIOUS_TEST_CARDS.usApproved.cardNumber,
        last4: '4246',
        brand: 'mastercard',
        expiry: '08 / 30',
        cvv: '842',
        holderName: `${kyc.firstName || 'Aaron'} ${kyc.lastName || 'Ferreyra'}`,
        isUsIssued: true,
      });
      onNavigateScreen('SUMMARY');
    }
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const brand = detectCardBrand(cardNumberInput);
    const errs: Record<string, string> = {};
    if (!isValidLuhn(cardNumberInput)) {
      errs.cardNumber = 'Número de tarjeta inválido (verifica los dígitos).';
    }
    if (!isValidExpiry(expiryInput)) {
      errs.expiry = 'Fecha inválida o vencida (MM / AA).';
    }
    if (!isValidCvv(cvvInput, brand)) {
      errs.cvv = brand === 'amex' ? '4 dígitos' : '3 dígitos';
    }
    if (!holderInput.trim()) {
      errs.holder = 'Ingresa el nombre del titular';
    }
    setCardErrors(errs);
    if (Object.keys(errs).length === 0) {
      const digits = cleanDigits(cardNumberInput);
      onSaveCard({
        cardNumber: formatCardNumber(digits),
        last4: digits.slice(-4),
        brand: brand === 'unknown' ? 'mastercard' : brand,
        expiry: expiryInput,
        cvv: cvvInput,
        holderName: holderInput.trim(),
        isUsIssued: isUsIssuedTestCard(digits),
      });
      onNavigateScreen('CARD_ADDED_SUCCESS');
    }
  };

  const handleAddBankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!bankNameInput.trim()) {
      errs.bankName = 'Selecciona un banco de Estados Unidos.';
    }
    if (!isValidUsBankAccount(bankAccountInput)) {
      errs.accountNumber =
        'Ingresa un número de cuenta válido (6 a 17 dígitos).';
    }
    if (!bankHolderInput.trim()) {
      errs.holder = 'Ingresa el nombre del titular de la cuenta.';
    }
    setBankErrors(errs);
    if (Object.keys(errs).length === 0) {
      const digits = cleanDigits(bankAccountInput);
      onSaveBankAccount({
        bankName: bankNameInput.trim(),
        accountNumber: digits,
        last4: digits.slice(-4),
        holderName: bankHolderInput.trim(),
        isUsBank: true,
      });
      onNavigateScreen('BANK_ADDED_SUCCESS');
    }
  };

  const applyPresetCard = (preset: 'usApproved' | 'foreignDeclined') => {
    const data = FICTITIOUS_TEST_CARDS[preset];
    setCardNumberInput(data.cardNumber);
    setExpiryInput(formatExpiry(data.expiry));
    setCvvInput(data.cvv);
    setHolderInput(
      `${kyc.firstName || 'Aaron'} ${kyc.lastName || 'Ferreyra'}`.trim()
    );
    setCardErrors({});
  };

  const applyPresetBankAccount = (
    preset: 'approved' | 'rejected' | 'pending'
  ) => {
    const data = FICTITIOUS_TEST_BANK_ACCOUNTS[preset];
    setBankNameInput(data.bankName);
    setBankAccountInput(data.accountNumber);
    setBankHolderInput(
      `${kyc.firstName || 'Aaron'} ${kyc.lastName || 'Ferreyra'}`.trim()
    );
    setBankErrors({});
  };

  const handleConfirmCvvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const expectedBrand = savedCard?.brand ?? 'mastercard';
    if (!isValidCvv(confirmCvv, expectedBrand)) {
      setConfirmCvvError('Ingresa el código de seguridad válido (3 o 4 dígitos).');
      return;
    }
    setConfirmCvvError('');
    setShowCvvModal(false);
    setConfirmCvv('');
    onConfirmPayment(confirmCvv);
  };

  const addressResults = searchUsAddresses(kyc.street);
  const currentBrand = detectCardBrand(cardNumberInput);
  const cardDigits = cleanDigits(cardNumberInput);
  const cardLast4 = cardDigits.length >= 12 ? cardDigits.slice(-4) : '';
  const hasCardPreviewData = cardDigits.length >= 4;

  const isLoader =
    screen === 'INITIAL_LOADER' || screen === 'SENDING_LOADER';
  const isSuccessCyan =
    screen === 'CARD_ADDED_SUCCESS' || screen === 'BANK_ADDED_SUCCESS';

  return (
    <div
      className="relative flex flex-col h-full w-full bg-[#FBFBF9] text-[#05281F] overflow-hidden"
      data-testid="felix-checkout-environment"
    >
      {/* In-App Browser Top Bar */}
      <div className="shrink-0 bg-[#484848] text-white px-3 py-2.5 flex items-center justify-between z-20">
        <button
          type="button"
          onClick={() => onBackToWhatsApp('abandoned')}
          className="min-w-[44px] min-h-[36px] text-[15px] font-medium text-white hover:text-[#0EF5E6] text-left transition-colors"
        >
          OK
        </button>
        <div className="text-center min-w-0 px-2">
          <p className="text-[13px] font-semibold leading-tight">WhatsApp</p>
          <p className="text-[11px] text-white/75 flex items-center justify-center gap-1 leading-tight truncate">
            <Lock className="w-2.5 h-2.5 shrink-0" />
            <span>payments-ui.prod.fpago.com</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateScreen('OVERVIEW')}
          aria-label="Ir al inicio del checkout"
          className="min-w-[44px] min-h-[36px] flex items-center justify-end text-white/85 hover:text-white"
        >
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Step Progress Line */}
      {stepMeta && (
        <div className="shrink-0 w-full h-1 bg-[#E5E8E6]">
          <div
            className="h-full bg-[#0EF5E6] transition-all duration-300"
            style={{ width: `${stepMeta.percent}%` }}
          />
        </div>
      )}

      {/* Main Screen Content */}
      {isLoader ? (
        <div className="flex-1 bg-[#05281F] text-white flex flex-col items-center justify-center px-6 text-center">
          <SpinningCoin />
          {screen === 'SENDING_LOADER' && (
            <div className="mt-6 space-y-2">
              <p className="text-[15px] text-[#0EF5E6] font-medium">
                Enviando...
              </p>
              <div className="flex items-center justify-center gap-2.5 text-[20px] font-display font-extrabold tabular-nums">
                <span>{formatUsd(quote.amountUsd)} USD</span>
                <ArrowRight className="w-5 h-5 text-[#0EF5E6]" />
                <span>{formatCop(quote.amountCop)} COP</span>
              </div>
              <p className="text-[14px] text-[#0EF5E6]/90">Ya casi llega.</p>
            </div>
          )}
        </div>
      ) : isSuccessCyan ? (
        <div className="flex-1 bg-[#0EF5E6] text-[#05281F] flex flex-col justify-between px-5 py-6 overflow-y-auto">
          <div className="flex justify-center pt-1">
            <FelixWordmark />
          </div>

          <div className="flex flex-col items-center text-center my-auto py-6">
            {screen === 'BANK_ADDED_SUCCESS' ? (
              <BankAddedIllustration />
            ) : (
              <CardAddedIllustration />
            )}
            <p className="mt-4 text-[14px] font-medium text-[#05281F]/80">
              ¡Lista para usar!
            </p>
            <h2 className="mt-1 font-display font-extrabold text-[34px] leading-[1.05] tracking-tight text-[#05281F]">
              {screen === 'BANK_ADDED_SUCCESS'
                ? 'Cuenta bancaria'
                : 'Tarjeta de crédito'}
            </h2>
            <p className="mt-3 text-[15px] font-semibold text-[#05281F] font-mono-num">
              {screen === 'BANK_ADDED_SUCCESS'
                ? `${savedBankAccount?.bankName || 'Bank of America'} ···· ${
                    savedBankAccount?.last4 || '7890'
                  }`
                : `${savedCard?.brand === 'visa' ? 'Visa' : 'Mastercard'} ···· ${
                    savedCard?.last4 || '4242'
                  }`}
            </p>
            <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#05281F]/15 text-[13px] font-semibold text-[#05281F]">
              <ShieldCheck className="w-4 h-4" />
              <span>Encriptado · Verificado · Listo</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateScreen('PAYMENT_METHOD')}
            className="w-full min-h-[52px] rounded-full bg-[#05281F] hover:bg-[#083B2E] text-white font-semibold text-[16px] transition-colors"
          >
            Continuar
          </button>
        </div>
      ) : screen === 'PAYMENT_REJECTED' ? (
        <div className="flex-1 bg-[#FBFBF9] flex flex-col justify-between px-5 py-6 overflow-y-auto">
          <div className="flex justify-center pt-1">
            <FelixWordmark />
          </div>

          <div className="flex flex-col items-center text-center my-auto py-6">
            <PaymentRejectedIllustration />
            <h2 className="mt-5 font-display font-extrabold text-[30px] leading-[1.1] tracking-tight text-[#05281F] max-w-xs">
              Tu pago no pudo ser procesado.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-[#3A4A44] max-w-xs">
              {selectedMethod === 'saved_bank' && savedBankAccount
                ? `La transacción desde ${savedBankAccount.bankName} ···· ${savedBankAccount.last4} no pudo completarse. Intenta con otro método de pago o vuelve a WhatsApp.`
                : 'Intenta de nuevo o usa otro método de pago. Si vuelves a ver este error, revisa con tu banco si necesitas autorizar pagos a Félix Pago.'}
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onBackToWhatsApp('rejected')}
              className="w-full min-h-[52px] rounded-full bg-[#05281F] hover:bg-[#083B2E] text-white font-semibold text-[16px] transition-colors"
            >
              Volver a WhatsApp
            </button>
            <button
              type="button"
              onClick={() => onNavigateScreen('PAYMENT_METHOD')}
              className="w-full min-h-[42px] rounded-full text-[13px] font-semibold text-[#05281F]/75 hover:text-[#05281F] hover:bg-black/5 transition-colors"
            >
              {selectedMethod === 'saved_bank'
                ? 'Intentar con otro método en el checkout'
                : 'Intentar con otra tarjeta en el checkout'}
            </button>
          </div>
        </div>
      ) : screen === 'PAYMENT_PENDING' ? (
        <div className="flex-1 bg-[#FBFBF9] flex flex-col justify-between px-5 py-6 overflow-y-auto">
          <div className="flex justify-center pt-1">
            <FelixWordmark />
          </div>

          <div className="flex flex-col items-center text-center my-auto py-6">
            <PaymentPendingIllustration />
            <h2 className="mt-5 font-display font-extrabold text-[30px] leading-[1.1] tracking-tight text-[#05281F] max-w-xs">
              Tu pago está en proceso.
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-[#3A4A44] max-w-xs">
              Estamos validando tu transferencia con{' '}
              <strong className="text-[#05281F]">
                {savedBankAccount?.bankName || 'tu banco'}
              </strong>
              . En breve te avisaremos por WhatsApp sobre el estado del mismo.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onBackToWhatsApp('pending')}
              className="w-full min-h-[52px] rounded-full bg-[#05281F] hover:bg-[#083B2E] text-white font-semibold text-[16px] transition-colors"
            >
              Volver a WhatsApp
            </button>
          </div>
        </div>
      ) : screen === 'PAYMENT_SUCCESS' ? (
        <div className="flex-1 bg-[#FBFBF9] flex flex-col justify-between px-5 py-6 overflow-y-auto">
          <div className="flex justify-center pt-1">
            <FelixWordmark />
          </div>

          <div className="flex flex-col items-center text-center my-auto py-4">
            <PaymentApprovedIllustration />
            <h2 className="mt-4 font-display font-extrabold text-[30px] leading-[1.1] tracking-tight text-[#05281F]">
              ¡Envío completado!
            </h2>
            <p className="mt-2 text-[14px] text-[#3A4A44] max-w-xs">
              Tu remesa va en camino a{' '}
              <strong className="text-[#05281F]">{recipient.fullName}</strong>{' '}
              en {recipient.city}.
            </p>

            <div className="w-full mt-5 rounded-2xl border border-[#DCE1DF] bg-white p-4 text-left space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#5C6B66]">Monto enviado</span>
                <span className="font-semibold font-mono-num">
                  {formatUsd(quote.amountUsd)} USD
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B66]">Recibe en Colombia</span>
                <span className="font-bold text-[#05281F] font-mono-num">
                  {formatCop(quote.amountCop)} COP
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B66]">Banco destino</span>
                <span className="font-medium">
                  {recipient.bank} ···{cleanDigits(recipient.accountNumber).slice(-4)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#ECEFED] pt-2">
                <span className="text-[#5C6B66]">Referencia</span>
                <span className="font-mono-num font-semibold text-[#05281F]">
                  #FP-2026-8492
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onBackToWhatsApp('approved')}
            className="w-full min-h-[52px] rounded-full bg-[#05281F] hover:bg-[#083B2E] text-white font-semibold text-[16px] transition-colors"
          >
            Volver a WhatsApp
          </button>
        </div>
      ) : (
        /* Standard Félix Page Shell */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Félix Page Sub-header */}
          <div className="shrink-0 px-4 pt-3 pb-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Regresar al paso anterior"
              onClick={() => {
                if (screen === 'OVERVIEW') onBackToWhatsApp('abandoned');
                else if (screen === 'KYC_PERSONAL') onNavigateScreen('OVERVIEW');
                else if (screen === 'KYC_ADDRESS') onNavigateScreen('KYC_PERSONAL');
                else if (screen === 'PAYMENT_METHOD') onNavigateScreen('KYC_ADDRESS');
                else if (screen === 'ADD_CARD') onNavigateScreen('PAYMENT_METHOD');
                else if (screen === 'ADD_BANK_ACCOUNT')
                  onNavigateScreen('PAYMENT_METHOD');
                else if (screen === 'SUMMARY') onNavigateScreen('PAYMENT_METHOD');
              }}
              className="w-10 h-10 rounded-full border border-[#05281F]/30 flex items-center justify-center text-[#05281F] hover:bg-black/5 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <FelixWordmark />

            <div className="w-10 text-right">
              {stepMeta && (
                <span className="text-[13px] font-medium text-[#3A4A44] tabular-nums">
                  {stepMeta.label}
                </span>
              )}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-4 pb-6 prototype-scroll">
            {screen === 'OVERVIEW' && (
              <div className="space-y-4 pt-2">
                <h1 className="font-display font-extrabold text-[28px] leading-[1.1] tracking-tight text-[#05281F]">
                  Sólo te faltan 3 pasos
                </h1>

                {/* Dark Pine Recipient Card */}
                <div className="rounded-3xl bg-[#05281F] text-white p-5 space-y-4 shadow-sm">
                  <div className="flex items-center gap-3.5">
                    <div className="w-14 h-14 rounded-full bg-[#0EF5E6] text-[#05281F] font-display font-extrabold text-[20px] flex items-center justify-center shrink-0">
                      {getInitials(recipient.fullName)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] text-[#0EF5E6] font-medium">
                        Destinatario
                      </p>
                      <p className="font-display font-bold text-[19px] leading-tight text-white truncate">
                        {recipient.fullName}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[13px] text-[#0EF5E6]">
                        <span>{recipient.city}, CO</span>
                        <ColombiaFlag size={16} />
                      </div>
                    </div>
                  </div>

                  <div className="h-px bg-[#0EF5E6]/45" />

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[12px] text-white/80 mb-1">Tú envías</p>
                      <p className="font-display font-extrabold text-[24px] leading-none tabular-nums">
                        {formatUsd(quote.amountUsd)}
                      </p>
                      <p className="text-[12px] text-white/75 mt-1">USD</p>
                    </div>

                    <ArrowRight className="w-5 h-5 text-[#0EF5E6] mb-5 shrink-0" />

                    <div className="text-right">
                      <p className="text-[12px] text-[#0EF5E6] mb-1">
                        {getLastName(recipient.fullName)} recibe
                      </p>
                      <p className="font-display font-extrabold text-[24px] leading-none text-[#0EF5E6] tabular-nums">
                        {formatCop(quote.amountCop)}
                      </p>
                      <p className="text-[12px] text-[#0EF5E6] mt-1">COP</p>
                    </div>
                  </div>
                </div>

                {/* 3 Steps Card */}
                <div className="rounded-3xl bg-white border border-[#DCE1DF] p-4 space-y-3">
                  <div className="divide-y divide-[#ECEFED]">
                    {[
                      {
                        num: '1',
                        title: 'Completa tus datos personales',
                        icon: User,
                      },
                      {
                        num: '2',
                        title: 'Elige un método de pago',
                        icon: Wallet,
                      },
                      {
                        num: '3',
                        title: 'Envía tu dinero',
                        icon: Send,
                      },
                    ].map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.num}
                          className="py-3 first:pt-1 last:pb-2 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-7 h-7 rounded-full bg-[#05281F] text-[#0EF5E6] text-[13px] font-bold flex items-center justify-center shrink-0">
                              {item.num}
                            </span>
                            <span className="text-[14px] font-semibold text-[#05281F]">
                              {item.title}
                            </span>
                          </div>
                          <Icon className="w-5 h-5 text-[#9AA6A1] shrink-0" />
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleStartClick}
                    className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
                  >
                    Comenzar
                  </button>
                </div>
              </div>
            )}

            {screen === 'KYC_PERSONAL' && (
              <form onSubmit={handleKycPersonalSubmit} className="space-y-3.5 pt-2">
                <div>
                  <h1 className="font-display font-extrabold text-[27px] leading-[1.08] tracking-tight text-[#05281F]">
                    Cuéntanos más sobre ti
                  </h1>
                  <p className="mt-1.5 text-[14px] text-[#5C6B66]">
                    Necesitamos estos datos para cumplir con la regulación.
                  </p>
                </div>

                {/* Identity Promo Banner */}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateKyc({
                      ...kyc,
                      firstName: kyc.firstName || 'Aaron',
                      lastName: kyc.lastName || 'Ferreyra',
                      dobDay: kyc.dobDay || '15',
                      dobMonth: kyc.dobMonth || '05',
                      dobYear: kyc.dobYear || '1994',
                      email: kyc.email || 'aaron.ferreyra@ejemplo.com',
                    });
                    setKycErrors({});
                  }}
                  className="w-full text-left rounded-2xl border border-[#0EBDB1] bg-[#E8FEFC] p-3.5 flex items-center justify-between gap-3 hover:bg-[#DDFBF8] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ScanFace className="w-6 h-6 text-[#0EBDB1] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-bold text-[#09988E]">
                        Desbloquear mas beneficios
                      </p>
                      <p className="text-[12px] text-[#09988E]/90">
                        Autocompleta o verifica tu identidad de forma segura.
                      </p>
                    </div>
                  </div>
                  <span className="w-7 h-7 rounded-lg bg-[#0EF5E6] text-[#05281F] flex items-center justify-center shrink-0 text-xs font-bold">
                    ↗
                  </span>
                </button>

                {/* Inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      value={kyc.firstName}
                      onChange={(e) =>
                        onUpdateKyc({ ...kyc, firstName: e.target.value })
                      }
                      placeholder="Nombre *"
                      aria-label="Nombre"
                      className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px] text-[#05281F] focus:outline-none focus:border-[#05281F] focus:ring-2 focus:ring-[#0EF5E6]/40"
                    />
                    {kycErrors.firstName && (
                      <p className="text-xs text-[#C82313] mt-1">
                        {kycErrors.firstName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      Segundo nombre
                    </label>
                    <input
                      type="text"
                      value={kyc.middleName}
                      onChange={(e) =>
                        onUpdateKyc({ ...kyc, middleName: e.target.value })
                      }
                      placeholder="Segundo nombre"
                      aria-label="Segundo nombre"
                      className="w-full min-h-[46px] rounded-xl border border-[#CFD6D3] bg-white px-3.5 text-[15px] text-[#05281F] focus:outline-none focus:border-[#05281F]"
                    />
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      Apellido Paterno *
                    </label>
                    <input
                      type="text"
                      value={kyc.lastName}
                      onChange={(e) =>
                        onUpdateKyc({ ...kyc, lastName: e.target.value })
                      }
                      placeholder="Apellido Paterno *"
                      aria-label="Apellido Paterno"
                      className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px] text-[#05281F] focus:outline-none focus:border-[#05281F] focus:ring-2 focus:ring-[#0EF5E6]/40"
                    />
                    {kycErrors.lastName && (
                      <p className="text-xs text-[#C82313] mt-1">
                        {kycErrors.lastName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      Apellido Materno
                    </label>
                    <input
                      type="text"
                      value={kyc.secondLastName}
                      onChange={(e) =>
                        onUpdateKyc({ ...kyc, secondLastName: e.target.value })
                      }
                      placeholder="Apellido Materno"
                      aria-label="Apellido Materno"
                      className="w-full min-h-[46px] rounded-xl border border-[#CFD6D3] bg-white px-3.5 text-[15px] text-[#05281F] focus:outline-none focus:border-[#05281F]"
                    />
                  </div>

                  <div className="rounded-2xl border border-[#0EBDB1] bg-[#E8FEFC]/70 p-3 flex items-start gap-2.5 text-[13px] text-[#09988E]">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Los bancos requieren tu nombre completo para autorizar
                      transferencias y evitar rechazos.
                    </p>
                  </div>

                  {/* DOB */}
                  <div>
                    <label className="block text-[14px] font-medium text-[#05281F] mb-1.5">
                      Fecha de nacimiento *
                    </label>
                    <div className="grid grid-cols-[1fr_1.2fr_1fr_auto] gap-2 items-center">
                      <select
                        value={kyc.dobDay}
                        onChange={(e) =>
                          onUpdateKyc({ ...kyc, dobDay: e.target.value })
                        }
                        aria-label="Día de nacimiento"
                        className="min-h-[44px] rounded-xl border border-[#CFD6D3] bg-white px-2.5 text-[14px]"
                      >
                        <option value="">Día</option>
                        {Array.from({ length: 31 }, (_, i) =>
                          String(i + 1).padStart(2, '0')
                        ).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>

                      <select
                        value={kyc.dobMonth}
                        onChange={(e) =>
                          onUpdateKyc({ ...kyc, dobMonth: e.target.value })
                        }
                        aria-label="Mes de nacimiento"
                        className="min-h-[44px] rounded-xl border border-[#CFD6D3] bg-white px-2.5 text-[14px]"
                      >
                        <option value="">Mes</option>
                        {MONTHS.map((m) => (
                          <option key={m.value} value={m.value}>
                            {m.label}
                          </option>
                        ))}
                      </select>

                      <select
                        value={kyc.dobYear}
                        onChange={(e) =>
                          onUpdateKyc({ ...kyc, dobYear: e.target.value })
                        }
                        aria-label="Año de nacimiento"
                        className="min-h-[44px] rounded-xl border border-[#CFD6D3] bg-white px-2.5 text-[14px]"
                      >
                        <option value="">Año</option>
                        {Array.from({ length: 75 }, (_, i) =>
                          String(2008 - i)
                        ).map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>

                      <Calendar className="w-5 h-5 text-[#5C6B66]" />
                    </div>
                    <p className="text-[12px] text-[#5C6B66] mt-1">
                      Debes tener 18 años o más.
                    </p>
                    {kycErrors.dob && (
                      <p className="text-xs text-[#C82313] mt-0.5">
                        {kycErrors.dob}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      Correo electrónico *
                    </label>
                    <input
                      type="email"
                      value={kyc.email}
                      onChange={(e) =>
                        onUpdateKyc({ ...kyc, email: e.target.value })
                      }
                      placeholder="Correo electrónico *"
                      aria-label="Correo electrónico"
                      className="w-full min-h-[46px] rounded-xl border border-[#CFD6D3] bg-white px-3.5 text-[15px] text-[#05281F] focus:outline-none focus:border-[#05281F]"
                    />
                    <p className="text-[12px] text-[#5C6B66] mt-1">
                      Aquí te llegarán tus recibos.
                    </p>
                    {kycErrors.email && (
                      <p className="text-xs text-[#C82313] mt-0.5">
                        {kycErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors mt-2"
                >
                  Continuar
                </button>
              </form>
            )}

            {screen === 'KYC_ADDRESS' && (
              <form onSubmit={handleKycAddressSubmit} className="space-y-3.5 pt-2">
                <h1 className="font-display font-extrabold text-[28px] leading-[1.08] tracking-tight text-[#05281F]">
                  Ingresa tu dirección
                </h1>

                <div className="relative">
                  <label className="block text-[12px] font-medium text-[#09988E] mb-1">
                    Dirección *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={kyc.street}
                      onFocus={() => setShowAddressDropdown(true)}
                      onChange={(e) => {
                        onUpdateKyc({ ...kyc, street: e.target.value });
                        setShowAddressDropdown(true);
                      }}
                      placeholder="1221 Brickell Avenue"
                      aria-label="Dirección"
                      className="w-full min-h-[48px] rounded-xl border border-[#05281F]/40 bg-white pl-3.5 pr-10 text-[15px] text-[#05281F] focus:outline-none focus:border-[#0EF5E6] focus:ring-2 focus:ring-[#0EF5E6]/40"
                    />
                    <MapPin className="w-4 h-4 text-[#5C6B66] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                  {addressErrors.street && (
                    <p className="text-xs text-[#C82313] mt-1">
                      {addressErrors.street}
                    </p>
                  )}

                  {showAddressDropdown && addressResults.length > 0 && (
                    <div className="mt-1.5 rounded-2xl border border-[#DCE1DF] bg-white shadow-lg divide-y divide-[#ECEFED] overflow-hidden z-10">
                      {addressResults.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            onUpdateKyc({
                              ...kyc,
                              street: item.street,
                              city: item.city,
                              state: item.state,
                              zipCode: item.zipCode,
                            });
                            setShowAddressDropdown(false);
                            setAddressErrors({});
                          }}
                          className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 hover:bg-[#F1F8F7] transition-colors"
                        >
                          <MapPin className="w-4 h-4 text-[#0EBDB1] shrink-0" />
                          <span className="text-[13px] text-[#05281F] truncate">
                            <strong className="font-semibold">
                              {item.street}
                            </strong>{' '}
                            <span className="text-[#09988E]">
                              {item.city}, {item.state}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Apartamento, suite o piso
                  </label>
                  <input
                    type="text"
                    value={kyc.apt}
                    onChange={(e) =>
                      onUpdateKyc({ ...kyc, apt: e.target.value })
                    }
                    placeholder="2"
                    aria-label="Apartamento, suite o piso"
                    className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px]"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    value={kyc.city}
                    onChange={(e) =>
                      onUpdateKyc({ ...kyc, city: e.target.value })
                    }
                    placeholder="Miami"
                    aria-label="Ciudad"
                    className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px]"
                  />
                  {addressErrors.city && (
                    <p className="text-xs text-[#C82313] mt-1">
                      {addressErrors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Estado *
                  </label>
                  <div className="relative">
                    <select
                      value={kyc.state}
                      onChange={(e) =>
                        onUpdateKyc({ ...kyc, state: e.target.value })
                      }
                      aria-label="Estado"
                      className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px] appearance-none"
                    >
                      <option value="">Selecciona un estado</option>
                      {US_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#5C6B66] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  {addressErrors.state && (
                    <p className="text-xs text-[#C82313] mt-1">
                      {addressErrors.state}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Código Postal *
                  </label>
                  <input
                    type="text"
                    value={kyc.zipCode}
                    onChange={(e) =>
                      onUpdateKyc({
                        ...kyc,
                        zipCode: cleanDigits(e.target.value).slice(0, 5),
                      })
                    }
                    placeholder="33131"
                    aria-label="Código Postal"
                    className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px] font-mono-num"
                  />
                  {addressErrors.zipCode && (
                    <p className="text-xs text-[#C82313] mt-1">
                      {addressErrors.zipCode}
                    </p>
                  )}
                </div>

                <p className="text-[12px] text-center text-[#5C6B66] pt-2 leading-relaxed">
                  Al continuar, aceptas nuestros{' '}
                  <span className="text-[#09988E]">términos de uso</span> y{' '}
                  <span className="text-[#09988E]">políticas de privacidad</span>.
                </p>

                <button
                  type="submit"
                  className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
                >
                  Continuar
                </button>
              </form>
            )}

            {screen === 'PAYMENT_METHOD' && (
              <div className="space-y-4 pt-2">
                <div>
                  <h1 className="font-display font-extrabold text-[27px] leading-[1.08] tracking-tight text-[#05281F]">
                    Elige tu forma de pago
                  </h1>
                  <div className="mt-2.5 flex items-start gap-2 text-[#1E8E4E]">
                    <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-[13px] leading-snug">
                      <p className="font-semibold">
                        Tu información está segura con nosotros
                      </p>
                      <p className="text-[#2E9E5E] text-[12px]">
                        Pago encriptado con SSL de 256 bits.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[13px] font-medium text-center text-[#5C6B66]">
                    Pago rápido con
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectMethod('apple_pay')}
                    className={`w-full min-h-[56px] rounded-2xl border px-4 flex items-center gap-3 text-left transition-colors ${
                      selectedMethod === 'apple_pay'
                        ? 'border-[#0EBDB1] bg-[#E8FEFC]/60'
                        : 'border-[#DCE1DF] bg-white hover:border-[#05281F]/30'
                    }`}
                  >
                    <span className="px-2 py-0.5 rounded border border-[#05281F]/40 text-[12px] font-bold">
                      Apple Pay
                    </span>
                    <span className="text-[16px] font-semibold text-[#05281F]">
                      Apple Pay
                    </span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[13px] font-medium text-center text-[#5C6B66]">
                    O elige otro método
                  </p>

                  {/* Saved Card if added */}
                  {savedCard && (
                    <div
                      className={`w-full rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                        selectedMethod === 'saved'
                          ? 'border-[#0EBDB1] bg-[#E8FEFC]/50'
                          : 'border-[#DCE1DF] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectMethod('saved')}
                        className="flex items-center gap-3 text-left flex-1 min-w-0"
                      >
                        <div className="w-10 h-7 rounded bg-[#182229] flex items-center justify-center shrink-0">
                          <span className="flex items-center">
                            <span className="w-3 h-3 rounded-full bg-[#EB001B]" />
                            <span className="w-3 h-3 rounded-full bg-[#F79E1B] -ml-1.5 opacity-90" />
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-bold text-[#05281F] font-mono-num">
                            ···· {savedCard.last4}
                          </p>
                          <p className="text-[13px] text-[#5C6B66] truncate">
                            Tarjeta de crédito{' '}
                            {savedCard.brand === 'visa' ? 'Visa' : 'Mastercard'}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={onDeleteSavedCard}
                        aria-label="Eliminar tarjeta guardada"
                        className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#E0532C] hover:bg-[#FEECE8] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Saved Bank Account if added */}
                  {savedBankAccount && (
                    <div
                      className={`w-full rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                        selectedMethod === 'saved_bank'
                          ? 'border-[#0EBDB1] bg-[#E8FEFC]/50'
                          : 'border-[#DCE1DF] bg-white'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectMethod('saved_bank')}
                        className="flex items-center gap-3 text-left flex-1 min-w-0"
                      >
                        <div className="w-10 h-7 rounded bg-[#05281F] text-[#0EF5E6] flex items-center justify-center shrink-0">
                          <Landmark className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[15px] font-bold text-[#05281F] font-mono-num">
                            ···· {savedBankAccount.last4}
                          </p>
                          <p className="text-[13px] text-[#5C6B66] truncate">
                            Cuenta bancaria · {savedBankAccount.bankName}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={onDeleteSavedBankAccount}
                        aria-label="Eliminar cuenta bancaria guardada"
                        className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#E0532C] hover:bg-[#FEECE8] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Credit/Debit Card Option */}
                  <button
                    type="button"
                    onClick={() => onSelectMethod('new_card')}
                    className={`w-full rounded-2xl border p-4 text-left flex items-center justify-between gap-3 transition-colors ${
                      selectedMethod === 'new_card'
                        ? 'border-[#0EBDB1] bg-[#E8FEFC]/45'
                        : 'border-[#DCE1DF] bg-white hover:border-[#05281F]/30'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <CreditCard className="w-6 h-6 text-[#05281F] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-bold text-[#05281F]">
                            Tarjeta de crédito/débito
                          </span>
                          <span className="w-6 h-5 rounded-full bg-[#DCFF00] border border-[#05281F]/15 flex items-center justify-center shrink-0">
                            <ThumbsUp className="w-3 h-3 text-[#05281F]" />
                          </span>
                        </div>
                        <p className="text-[12px] text-[#5C6B66] mt-1">
                          Instantáneo · Sin comisiones con tarjeta débito
                        </p>
                      </div>
                    </div>

                    {selectedMethod === 'new_card' && (
                      <span className="w-6 h-6 rounded-full bg-[#0EF5E6] text-[#05281F] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    )}
                  </button>

                  {/* US Bank Account Option */}
                  <button
                    type="button"
                    onClick={() => onSelectMethod('new_bank')}
                    className={`w-full rounded-2xl border p-4 text-left flex items-center justify-between gap-3 transition-colors ${
                      selectedMethod === 'new_bank'
                        ? 'border-[#0EBDB1] bg-[#E8FEFC]/45'
                        : 'border-[#DCE1DF] bg-white hover:border-[#05281F]/30'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <Landmark className="w-6 h-6 text-[#05281F] mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <span className="block text-[15px] font-bold text-[#05281F]">
                          Cuenta bancaria
                        </span>
                        <p className="text-[12px] text-[#5C6B66] mt-1">
                          Transferencia ACH · Banco en EE. UU.
                        </p>
                      </div>
                    </div>

                    {selectedMethod === 'new_bank' && (
                      <span className="w-6 h-6 rounded-full bg-[#0EF5E6] text-[#05281F] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </span>
                    )}
                  </button>

                  {/* Cash at Store Option */}
                  <div className="w-full rounded-2xl border border-[#DCE1DF] bg-[#EFEFEF] p-4 flex items-start gap-3 opacity-80">
                    <Store className="w-6 h-6 text-[#7D8580] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[15px] font-bold text-[#5C6B66]">
                        Efectivo en tienda
                      </p>
                      <p className="text-[12px] text-[#7D8580] mt-1">
                        {quote.amountUsd < 20 || quote.amountUsd > 500
                          ? 'Disponible para envíos entre $20 y $500 USD'
                          : 'No disponible en NY y OK · Con comisión de tienda'}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!selectedMethod}
                  onClick={handlePaymentMethodContinue}
                  className={`w-full min-h-[50px] rounded-full font-semibold text-[16px] transition-colors ${
                    selectedMethod
                      ? 'bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F]'
                      : 'bg-[#BAFAF5] text-[#5C6B66] cursor-not-allowed'
                  }`}
                >
                  Continuar
                </button>
              </div>
            )}

            {screen === 'ADD_CARD' && (
              <form onSubmit={handleAddCardSubmit} className="space-y-3.5 pt-2">
                <div>
                  <h1 className="font-display font-extrabold text-[27px] leading-[1.08] tracking-tight text-[#05281F]">
                    Agrega tu tarjeta
                  </h1>
                  <p className="mt-1 text-[14px] text-[#5C6B66]">
                    Tus pagos están protegidos.
                  </p>
                </div>

                {/* Live Interactive Card Preview */}
                <div
                  className={`rounded-2xl p-4 transition-colors duration-200 relative overflow-hidden ${
                    hasCardPreviewData
                      ? 'bg-[#05281F] text-white'
                      : 'bg-[#7A7E78] text-[#05281F]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <FelixWordmark
                      className={
                        hasCardPreviewData ? 'text-[#0EF5E6]' : 'text-[#05281F]'
                      }
                    />
                    <span
                      className={`text-[13px] font-semibold tracking-wide ${
                        hasCardPreviewData ? 'text-[#0EF5E6]' : 'text-[#05281F]'
                      }`}
                    >
                      {hasCardPreviewData ? 'CRÉDITO' : 'Nueva tarjeta'}
                    </span>
                  </div>

                  <div className="mt-5 font-mono-num text-[17px] tracking-widest flex items-center gap-2.5">
                    <span
                      className={
                        hasCardPreviewData ? 'text-white' : 'text-[#05281F]/70'
                      }
                    >
                      •••• •••• ••••
                    </span>
                    <span className="font-bold">
                      {cardLast4 || '••••'}
                    </span>
                  </div>

                  <div className="mt-5 flex items-end justify-between text-[12px]">
                    <div className="min-w-0 pr-2">
                      <p
                        className={
                          hasCardPreviewData
                            ? 'text-[#0EF5E6]'
                            : 'text-[#05281F]/75'
                        }
                      >
                        Titular
                      </p>
                      <p className="font-semibold uppercase truncate mt-0.5">
                        {holderInput || '|'}
                      </p>
                    </div>

                    <div className="flex items-end gap-4 shrink-0">
                      <div>
                        <p
                          className={
                            hasCardPreviewData
                              ? 'text-[#0EF5E6]'
                              : 'text-[#05281F]/75'
                          }
                        >
                          Válida hasta
                        </p>
                        <p className="font-mono-num font-semibold mt-0.5">
                          {expiryInput || '__ / __'}
                        </p>
                      </div>
                      <div>
                        <p
                          className={
                            hasCardPreviewData
                              ? 'text-[#0EF5E6]'
                              : 'text-[#05281F]/75'
                          }
                        >
                          CVC
                        </p>
                        <p className="font-mono-num font-semibold mt-0.5">
                          {cvvInput ? '•'.repeat(cvvInput.length) : '___'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fictitious Test Card Quick-Fill */}
                <div className="rounded-xl border border-[#DCE1DF] bg-[#F3F5F4] p-2.5 space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#5C6B66]">
                    Tarjetas ficticias de prueba:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => applyPresetCard('usApproved')}
                      className="min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#DCE1DF] hover:border-[#05281F] text-left transition-colors"
                    >
                      <span className="block text-[12px] font-bold text-[#05281F] font-mono-num whitespace-nowrap">
                        EE. UU. ···· 4246
                      </span>
                      <span className="block text-[11px] text-[#09988E] whitespace-nowrap">
                        Pago aprobado
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPresetCard('foreignDeclined')}
                      className="min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#DCE1DF] hover:border-[#C82313] text-left transition-colors"
                    >
                      <span className="block text-[12px] font-bold text-[#C82313] font-mono-num whitespace-nowrap">
                        Extranjera ···· 8810
                      </span>
                      <span className="block text-[11px] text-[#5C6B66] whitespace-nowrap">
                        Rechazo de país
                      </span>
                    </button>
                  </div>
                </div>

                {/* Card Inputs */}
                <div>
                  <label className="block text-[12px] font-medium text-[#09988E] mb-1">
                    Número de tarjeta *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={cardNumberInput}
                      onChange={(e) =>
                        setCardNumberInput(formatCardNumber(e.target.value))
                      }
                      placeholder="5500 0000 0000 4246"
                      aria-label="Número de tarjeta"
                      className="w-full min-h-[46px] rounded-xl border border-[#0EF5E6] bg-white pl-3.5 pr-12 text-[15px] font-mono-num focus:outline-none focus:ring-2 focus:ring-[#0EF5E6]/40"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#5C6B66] uppercase">
                      {currentBrand === 'visa'
                        ? 'VISA'
                        : currentBrand === 'mastercard'
                          ? 'MC'
                          : 'CARD'}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[#C87D0A] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Las tarjetas de Crédito puede aplicar cargos extras.</span>
                  </p>
                  {cardErrors.cardNumber && (
                    <p className="text-xs text-[#C82313] mt-0.5">
                      {cardErrors.cardNumber}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      Vence *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={expiryInput}
                      onChange={(e) =>
                        setExpiryInput(formatExpiry(e.target.value))
                      }
                      placeholder="06 / 30"
                      aria-label="Fecha de vencimiento"
                      className="w-full min-h-[46px] rounded-xl border border-[#CFD6D3] bg-white px-3.5 text-[15px] font-mono-num"
                    />
                    {cardErrors.expiry && (
                      <p className="text-xs text-[#C82313] mt-0.5">
                        {cardErrors.expiry}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                      CVC *
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={cvvInput}
                      onChange={(e) =>
                        setCvvInput(cleanDigits(e.target.value).slice(0, 4))
                      }
                      placeholder="•••"
                      aria-label="Código CVC"
                      className="w-full min-h-[46px] rounded-xl border border-[#CFD6D3] bg-white px-3.5 text-[15px] font-mono-num"
                    />
                    {cardErrors.cvv && (
                      <p className="text-xs text-[#C82313] mt-0.5">
                        {cardErrors.cvv}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Nombre en la Tarjeta *
                  </label>
                  <input
                    type="text"
                    value={holderInput}
                    onChange={(e) => setHolderInput(e.target.value)}
                    placeholder="Nombre del titular"
                    aria-label="Nombre en la Tarjeta"
                    className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px]"
                  />
                  {cardErrors.holder && (
                    <p className="text-xs text-[#C82313] mt-0.5">
                      {cardErrors.holder}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[12px] text-[#5C6B66] mb-1">
                    Dirección de facturación
                  </p>
                  <div className="rounded-2xl border border-[#DCE1DF] bg-white p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-5 h-5 text-[#05281F] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#05281F] truncate">
                          {kyc.street}
                          {kyc.apt ? `, ${kyc.apt}` : ''}
                        </p>
                        <p className="text-[12px] text-[#5C6B66] truncate">
                          {kyc.city}, {kyc.state} {kyc.zipCode}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateScreen('KYC_ADDRESS')}
                      aria-label="Editar dirección de facturación"
                      className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#05281F] hover:bg-black/5"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
                >
                  Agregar tarjeta
                </button>
              </form>
            )}

            {screen === 'ADD_BANK_ACCOUNT' && (
              <form onSubmit={handleAddBankSubmit} className="space-y-3.5 pt-2">
                <div>
                  <h1 className="font-display font-extrabold text-[27px] leading-[1.08] tracking-tight text-[#05281F]">
                    Agrega tu cuenta bancaria
                  </h1>
                  <p className="mt-1 text-[14px] text-[#5C6B66]">
                    Conecta una cuenta corriente o de ahorros en Estados Unidos.
                  </p>
                </div>

                {/* 3 Fictitious US Bank Account Presets (Approved, Rejected, Pending) */}
                <div className="rounded-xl border border-[#DCE1DF] bg-[#F3F5F4] p-2.5 space-y-2">
                  <p className="text-[11px] font-semibold text-[#5C6B66]">
                    Cuentas bancarias de prueba (autocompletado):
                  </p>
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => applyPresetBankAccount('approved')}
                      className="w-full min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#DCE1DF] hover:border-[#05281F] text-left flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="text-[12px] font-bold text-[#05281F] font-mono-num whitespace-nowrap">
                        Bank of America ···· 7890
                      </span>
                      <span className="text-[11px] font-semibold text-[#09988E] whitespace-nowrap">
                        Pago exitoso
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyPresetBankAccount('rejected')}
                      className="w-full min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#DCE1DF] hover:border-[#C82313] text-left flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="text-[12px] font-bold text-[#05281F] font-mono-num whitespace-nowrap">
                        JPMorgan Chase ···· 4412
                      </span>
                      <span className="text-[11px] font-semibold text-[#C82313] whitespace-nowrap">
                        Pago rechazado
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => applyPresetBankAccount('pending')}
                      className="w-full min-h-[44px] px-3 py-1.5 rounded-lg bg-white border border-[#DCE1DF] hover:border-[#155EEF] text-left flex items-center justify-between gap-2 transition-colors"
                    >
                      <span className="text-[12px] font-bold text-[#05281F] font-mono-num whitespace-nowrap">
                        Wells Fargo ···· 3305
                      </span>
                      <span className="text-[11px] font-semibold text-[#155EEF] whitespace-nowrap">
                        Pago pendiente
                      </span>
                    </button>
                  </div>
                </div>

                {/* US Bank Select */}
                <div>
                  <label className="block text-[12px] font-medium text-[#09988E] mb-1">
                    Banco en Estados Unidos *
                  </label>
                  <div className="relative">
                    <select
                      value={bankNameInput}
                      onChange={(e) => setBankNameInput(e.target.value)}
                      aria-label="Banco en Estados Unidos"
                      className="w-full min-h-[46px] rounded-xl border border-[#0EF5E6] bg-white pl-3.5 pr-10 text-[15px] text-[#05281F] appearance-none focus:outline-none focus:ring-2 focus:ring-[#0EF5E6]/40"
                    >
                      <option value="">Selecciona tu banco</option>
                      {US_BANKS.map((bank) => (
                        <option key={bank} value={bank}>
                          {bank}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#5C6B66] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                  {bankErrors.bankName && (
                    <p className="text-xs text-[#C82313] mt-1">
                      {bankErrors.bankName}
                    </p>
                  )}
                </div>

                {/* Account Number Input */}
                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Número de cuenta *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={bankAccountInput}
                    onChange={(e) =>
                      setBankAccountInput(cleanDigits(e.target.value).slice(0, 17))
                    }
                    placeholder="001234567890"
                    aria-label="Número de cuenta"
                    className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px] font-mono-num focus:outline-none focus:border-[#05281F] focus:ring-2 focus:ring-[#0EF5E6]/40"
                  />
                  <p className="mt-1 text-[12px] text-[#5C6B66]">
                    Ingresa entre 6 y 17 dígitos de tu cuenta bancaria en EE. UU.
                  </p>
                  {bankErrors.accountNumber && (
                    <p className="text-xs text-[#C82313] mt-0.5">
                      {bankErrors.accountNumber}
                    </p>
                  )}
                </div>

                {/* Holder Name */}
                <div>
                  <label className="block text-[12px] font-medium text-[#5C6B66] mb-1">
                    Nombre del titular *
                  </label>
                  <input
                    type="text"
                    value={bankHolderInput}
                    onChange={(e) => setBankHolderInput(e.target.value)}
                    placeholder="Nombre del titular"
                    aria-label="Nombre del titular"
                    className="w-full min-h-[46px] rounded-xl border border-[#05281F]/35 bg-white px-3.5 text-[15px]"
                  />
                  {bankErrors.holder && (
                    <p className="text-xs text-[#C82313] mt-0.5">
                      {bankErrors.holder}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[12px] text-[#5C6B66] mb-1">
                    Dirección de facturación
                  </p>
                  <div className="rounded-2xl border border-[#DCE1DF] bg-white p-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MapPin className="w-5 h-5 text-[#05281F] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#05281F] truncate">
                          {kyc.street}
                          {kyc.apt ? `, ${kyc.apt}` : ''}
                        </p>
                        <p className="text-[12px] text-[#5C6B66] truncate">
                          {kyc.city}, {kyc.state} {kyc.zipCode}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigateScreen('KYC_ADDRESS')}
                      aria-label="Editar dirección de facturación"
                      className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#05281F] hover:bg-black/5"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
                >
                  Agregar cuenta
                </button>
              </form>
            )}

            {screen === 'SUMMARY' && (
              <div className="space-y-4 pt-2">
                <h1 className="font-display font-extrabold text-[28px] leading-[1.08] tracking-tight text-[#05281F]">
                  Completa tu envío
                </h1>

                {/* Receipt Card */}
                <div className="rounded-3xl bg-[#F3F4F1] border border-[#DCE1DF] overflow-hidden">
                  <div className="bg-white rounded-3xl p-4 shadow-sm space-y-3">
                    <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#05281F]">
                      <Send className="w-3.5 h-3.5" />
                      <span>Envío</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#0EBDB1]">
                      <div>
                        <p className="text-[12px] text-[#5C6B66]">Envías · USD</p>
                        <p className="font-display font-extrabold text-[26px] leading-tight text-[#05281F] tabular-nums">
                          {formatUsd(quote.amountUsd)}
                        </p>
                      </div>
                      <ArrowRight className="w-5 h-5 text-[#05281F]" />
                      <div className="text-right">
                        <p className="text-[12px] text-[#5C6B66]">
                          Recibe · COP
                        </p>
                        <p className="font-display font-extrabold text-[26px] leading-tight text-[#05281F] tabular-nums">
                          {formatCop(quote.amountCop)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[14px]">
                      <span className="text-[#5C6B66]">Destinatario</span>
                      <div className="flex items-center gap-2 font-semibold text-[#05281F]">
                        <span>{recipient.fullName}</span>
                        <ColombiaFlag size={18} />
                      </div>
                    </div>
                  </div>

                  {/* Receipt Breakdown */}
                  <div className="px-4 py-3.5 space-y-2.5 text-[13px]">
                    <div className="flex justify-between">
                      <span className="text-[#5C6B66]">Tipo de cambio</span>
                      <span className="font-medium font-mono-num">
                        $1 USD = {formatCop(quote.exchangeRate)} COP
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5C6B66]">Otras comisiones</span>
                      <span className="font-medium font-mono-num">
                        + {formatUsd(quote.feeUsd)} USD
                      </span>
                    </div>

                    {showSummaryDetails && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#5C6B66]">Impuestos</span>
                          <span className="font-medium font-mono-num">
                            + {formatUsd(quote.taxesUsd)} USD
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5C6B66]">
                            Descuento por promoción
                          </span>
                          <span className="font-medium text-[#09988E] font-mono-num">
                            - {formatUsd(quote.promoDiscountUsd)} USD
                          </span>
                        </div>
                      </>
                    )}

                    <div className="flex justify-between items-center pt-2 border-t border-[#DCE1DF]">
                      <span className="font-bold text-[#05281F] text-[15px]">
                        Total
                      </span>
                      <span className="font-display font-extrabold text-[22px] text-[#05281F] tabular-nums">
                        {formatUsd(quote.totalToPayUsd)} USD
                      </span>
                    </div>

                    <div className="pt-1 text-center">
                      <button
                        type="button"
                        onClick={() => setShowSummaryDetails((v) => !v)}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-[#05281F] underline underline-offset-2"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            showSummaryDetails ? 'rotate-180' : ''
                          }`}
                        />
                        <span>
                          {showSummaryDetails
                            ? 'Ver menos detalle'
                            : 'Ver más detalle'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Pagas con */}
                <div className="space-y-2">
                  <h2 className="font-display font-bold text-[15px] text-[#05281F]">
                    Pagas con
                  </h2>
                  <div className="rounded-2xl border border-[#DCE1DF] bg-white p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      {selectedMethod === 'saved_bank' && savedBankAccount ? (
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-6 rounded bg-[#05281F] text-[#0EF5E6] flex items-center justify-center shrink-0">
                            <Landmark className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <span className="block text-[14px] font-bold text-[#05281F] truncate font-mono-num">
                              Cuenta bancaria ···· {savedBankAccount.last4}
                            </span>
                            <span className="block text-[12px] text-[#5C6B66] truncate">
                              {savedBankAccount.bankName} · EE. UU.
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-6 rounded bg-[#182229] flex items-center justify-center shrink-0">
                            <span className="flex items-center">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#EB001B]" />
                              <span className="w-2.5 h-2.5 rounded-full bg-[#F79E1B] -ml-1 opacity-90" />
                            </span>
                          </div>
                          <span className="text-[14px] font-bold text-[#05281F] truncate font-mono-num">
                            Tarjeta Crédito ···· {savedCard?.last4 || '4242'}
                          </span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => onNavigateScreen('PAYMENT_METHOD')}
                        className="min-h-[34px] px-3.5 py-1 rounded-full border border-[#05281F] text-[13px] font-semibold text-[#05281F] hover:bg-black/5 shrink-0"
                      >
                        Cambiar
                      </button>
                    </div>

                    <p className="text-[12px] text-[#5C6B66] flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {selectedMethod === 'saved_bank' && savedBankAccount
                          ? 'Transferencia ACH desde cuenta en Estados Unidos · Sin comisiones.'
                          : 'Tu emisor de tarjeta puede aplicar cargos extras.'}
                      </span>
                    </p>
                  </div>
                </div>

                <p className="text-[11px] leading-relaxed text-[#5C6B66]">
                  Puedes cancelar tu envío para obtener un reembolso completo
                  dentro de los 30 minutos posteriores al pago, salvo que los
                  fondos ya hayan sido cobrados o depositados. Al hacer clic en
                  &quot;Confirmar&quot;, reconoces y aceptas los{' '}
                  <span className="text-[#09988E] underline">
                    Términos de Uso
                  </span>{' '}
                  de Félix y la{' '}
                  <span className="text-[#09988E] underline">
                    Política de Privacidad
                  </span>
                  .
                </p>

                <button
                  type="button"
                  onClick={() => {
                    if (selectedMethod === 'saved_bank' && savedBankAccount) {
                      onConfirmPayment('');
                    } else {
                      setConfirmCvvError('');
                      setShowCvvModal(true);
                    }
                  }}
                  className="w-full min-h-[52px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
                >
                  Confirmar envío de USD {quote.totalToPayUsd.toFixed(2)}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Browser Bar (when in checkout steps) */}
      {!isSuccessCyan &&
        screen !== 'PAYMENT_REJECTED' &&
        screen !== 'PAYMENT_PENDING' &&
        screen !== 'SENDING_LOADER' && (
        <div className="shrink-0 bg-[#3B3B3B] text-white/70 px-6 py-2 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => onBackToWhatsApp('abandoned')}
            aria-label="Atrás"
            className="p-1 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-white/40">›</span>
          <span className="text-white/75 text-[11px] font-mono-num">
            SSL · 256-bit
          </span>
          <span className="text-white/75 text-[11px]">↻</span>
        </div>
      )}

      {/* ZeroHash Terms Bottom Sheet */}
      {showTermsModal && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Términos y condiciones de ZeroHash"
        >
          <div className="bg-[#FBFBF9] rounded-t-3xl px-5 pt-3 pb-6 shadow-2xl space-y-4">
            <div className="w-10 h-1 rounded-full bg-[#5C6B66]/40 mx-auto" />
            <h2 className="font-display font-bold text-[18px] text-center text-[#05281F] border-b border-[#DCE1DF] pb-3">
              Términos y condiciones de ZeroHash
            </h2>
            <div className="text-[14px] leading-relaxed text-[#5C6B66] space-y-3">
              <p>
                Para poder seguir utilizando nuestros servicios y garantizar la
                seguridad de tus transacciones, ahora trabajamos con un nuevo
                proveedor, Zero Hash. Antes de continuar, necesitamos que
                aceptes sus Términos y Condiciones.
              </p>
              <p>
                Acepto el{' '}
                <span className="text-[#09988E]">
                  Acuerdo de Usuario de Zero Hash y Zero Hash Liquidity Services
                </span>
                , y he leído y entiendo la{' '}
                <span className="text-[#09988E]">
                  Política de Privacidad de Zero Hash
                </span>{' '}
                y la{' '}
                <span className="text-[#09988E]">Divulgación Reglamentaria</span>.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAcceptZeroHash}
              className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
            >
              Estoy de acuerdo
            </button>
          </div>
        </div>
      )}

      {/* CVV Confirmation Bottom Sheet */}
      {showCvvModal && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Ingresa el código de seguridad"
        >
          <form
            onSubmit={handleConfirmCvvSubmit}
            className="bg-[#FBFBF9] rounded-t-3xl px-5 pt-3 pb-6 shadow-2xl space-y-4"
          >
            <div className="w-10 h-1 rounded-full bg-[#5C6B66]/40 mx-auto" />
            <div className="flex items-start justify-between gap-3">
              <p className="text-[15px] font-medium text-[#05281F] leading-snug">
                Ingresa el código de seguridad que se encuentra en el reverso de
                tu tarjeta
              </p>
              <button
                type="button"
                onClick={() => setShowCvvModal(false)}
                aria-label="Cerrar diálogo de código de seguridad"
                className="min-w-[36px] min-h-[36px] rounded-full flex items-center justify-center text-[#05281F] hover:bg-black/5 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <div className="relative">
                <input
                  type={showConfirmCvv ? 'text' : 'password'}
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmCvv}
                  onChange={(e) =>
                    setConfirmCvv(cleanDigits(e.target.value).slice(0, 4))
                  }
                  placeholder="•••"
                  aria-label="Código de seguridad CVV"
                  autoFocus
                  className="w-full min-h-[48px] rounded-xl border border-[#D4CBB8] bg-white pl-4 pr-20 text-[18px] tracking-widest font-mono-num focus:outline-none focus:border-[#05281F]"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2 text-[#5C6B66]">
                  <button
                    type="button"
                    onClick={() => setShowConfirmCvv((v) => !v)}
                    aria-label={
                      showConfirmCvv ? 'Ocultar código CVV' : 'Mostrar código CVV'
                    }
                    className="p-1 hover:text-[#05281F]"
                  >
                    {showConfirmCvv ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  <span className="text-[10px] font-bold border border-[#CFD6D3] rounded px-1.5 py-0.5">
                    CVV
                  </span>
                </div>
              </div>
              {confirmCvvError && (
                <p className="text-xs text-[#C82313] mt-1">{confirmCvvError}</p>
              )}
              <p className="text-[11px] text-[#5C6B66] mt-1.5">
                Tarjeta terminada en {savedCard?.last4 || '4242'} ·{' '}
                {savedCard?.isUsIssued
                  ? 'Banco EE. UU. (Aprobará)'
                  : 'Banco extranjero (Simulará rechazo)'}
              </p>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] rounded-full bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] font-semibold text-[16px] transition-colors"
            >
              Confirmar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
