import { useEffect, useMemo, useRef, useState } from 'react';
import { FelixCheckout } from './components/FelixCheckout';
import { IPhoneFrame } from './components/IPhoneFrame';
import { WhatsAppMockup } from './components/WhatsAppMockup';
import type {
  AppEnvironment,
  ChatMessage,
  ChatStep,
  CheckoutScreen,
  PaymentMethodSelection,
  RecipientData,
  SavedBankAccountData,
  SavedCardData,
  SenderKycData,
} from './types/remittance';
import {
  FICTITIOUS_TEST_CARDS,
  calculateRemittanceQuote,
  cleanDigits,
  evaluateBankPaymentOutcome,
  evaluatePaymentOutcome,
  formatCopWhole,
  formatUsd,
  getFirstName,
  isValidColombianAccount,
} from './utils/remittance';

function nowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

function toDisplayName(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function buildInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'hist-1',
      sender: 'bot',
      text: 'El tipo de cambio subió a $3,623 pesos por dólar 🚀.\n\nAprovecha y envía ahora.',
      timestamp: '10:24',
      buttons: [{ id: 'hist-send', label: 'Enviar dinero 💸', value: 'START_FLOW', icon: 'reply' }],
    },
    {
      id: 'div-ayer',
      sender: 'divider',
      text: 'Ayer',
    },
    {
      id: 'reminder-card',
      sender: 'bot',
      text: '🔒 Tus envíos, respaldados por Félix.\n\nCuidamos cada detalle para que tu dinero llegue seguro a casa. Y para empezar hoy, tu próximo envío tiene comisión gratis.',
      timestamp: '16:35',
      buttons: [{ id: 'cta-enviar-ahora', label: 'Enviar ahora', value: 'START_FLOW', icon: 'reply' }],
    },
  ];
}

const DEFAULT_RECIPIENT: RecipientData = {
  fullName: 'Radamel Falcao',
  city: 'Barranquilla',
  deliveryMethod: 'Depósito en cuenta',
  docType: 'Cédula Ciudadanía',
  docNumber: '79845123',
  bank: 'BANCOLOMBIA',
  accountType: 'Corriente',
  accountNumber: '48300005673',
};

const EMPTY_KYC: SenderKycData = {
  firstName: '',
  middleName: '',
  lastName: '',
  secondLastName: '',
  dobDay: '',
  dobMonth: '',
  dobYear: '',
  email: '',
  street: '',
  apt: '',
  city: '',
  state: '',
  zipCode: '',
};

export default function App() {
  const [environment, setEnvironment] = useState<AppEnvironment>('WHATSAPP');
  const [chatStep, setChatStep] = useState<ChatStep>('REMINDER');
  const [checkoutScreen, setCheckoutScreen] =
    useState<CheckoutScreen>('INITIAL_LOADER');
  const [messages, setMessages] = useState<ChatMessage[]>(buildInitialMessages);
  const [activeSheet, setActiveSheet] = useState<'delivery' | 'bank' | null>(
    null
  );

  const [amountUsd, setAmountUsd] = useState<number>(1);
  const [recipient, setRecipient] = useState<RecipientData>(DEFAULT_RECIPIENT);
  const [kyc, setKyc] = useState<SenderKycData>(EMPTY_KYC);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [savedCard, setSavedCard] = useState<SavedCardData | null>(null);
  const [savedBankAccount, setSavedBankAccount] =
    useState<SavedBankAccountData | null>(null);
  const [selectedMethod, setSelectedMethod] =
    useState<PaymentMethodSelection>(null);

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // Support ?autostart=1 query param for instant start
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      startFlowFromReminder('Enviar ahora');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const quote = useMemo(
    () => calculateRemittanceQuote(amountUsd, true),
    [amountUsd]
  );

  const appendMessages = (next: ChatMessage[]) => {
    setMessages((prev) => [...prev, ...next]);
  };

  const buildSummaryCardMessage = (
    usd: number,
    rec: RecipientData
  ): ChatMessage => {
    const q = calculateRemittanceQuote(usd, true);
    const digitsAccount = cleanDigits(rec.accountNumber);
    const bankLabel =
      rec.bank === 'BANCOLOMBIA'
        ? 'Bancolombia'
        : rec.bank === 'BANCO DAVIVIENDA'
          ? 'Banco Davivienda'
          : rec.bank;

    return {
      id: `summary-${Date.now()}`,
      sender: 'bot',
      timestamp: nowTime(),
      isSummaryCard: true,
      text: `🧾 RESUMEN\nMonto: ${formatCopWhole(q.amountCop)} pesos ($${q.amountUsd} dólares)\nTasa: ${formatCopWhole(q.exchangeRate)} pesos por dólar\nPromoción: ${formatUsd(q.promoDiscountUsd)} dólares de regalo y comisión gratis\n\n🏦 DESTINO\nA: ${rec.fullName}\nBanco: ${bankLabel}\nCuenta: ${digitsAccount}\n\n🪩 TARIFAS\nComisión: $${q.feeUsd} dólares\n\n💵 TOTAL A PAGAR\n$${q.totalToPayUsd} + $${q.feeUsd} = $${q.totalToPayUsd} dólares`,
      buttons: [
        {
          id: 'confirm-summary-yes',
          label: 'Sí, correcto 👍',
          value: 'SUMMARY_CONFIRM',
          icon: 'reply',
        },
        {
          id: 'confirm-summary-edit',
          label: 'Cambiar algo',
          value: 'SUMMARY_EDIT',
          icon: 'reply',
        },
      ],
    };
  };

  const startFlowFromReminder = (userLabel: string) => {
    const t = nowTime();
    appendMessages([
      {
        id: `u-start-${Date.now()}`,
        sender: 'user',
        text: userLabel,
        timestamp: t,
        quotedTitle: 'Felix',
        quotedBody: '🔒 Tus envíos, respaldados por Félix.',
      },
      {
        id: `b-rate-${Date.now()}`,
        sender: 'bot',
        text: 'Tipo de cambio preferencial: $3,590 pesos por dólar',
        timestamp: t,
      },
      {
        id: `b-promo-${Date.now()}`,
        sender: 'bot',
        text: 'Tu siguiente envío no paga comisión y tienes $10 dólares a favor',
        timestamp: t,
      },
      {
        id: `b-amount-${Date.now()}`,
        sender: 'bot',
        text: '¿Cuánto quieres enviar? 🇨🇴',
        timestamp: t,
        buttons: [
          { id: 'amt-50', label: '$50 dólares', value: '50', icon: 'reply' },
          { id: 'amt-200', label: '$200 dólares', value: '200', icon: 'reply' },
          { id: 'amt-500', label: '$500 dólares', value: '500', icon: 'reply' },
        ],
      },
    ]);
    setChatStep('ASK_AMOUNT');
  };

  const handleAmountInput = (rawAmount: string, isButton = false) => {
    const parsed = Number.parseFloat(rawAmount.replace(/[^0-9.]/g, ''));
    const t = nowTime();
    if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 5000) {
      appendMessages([
        {
          id: `u-bad-amt-${Date.now()}`,
          sender: 'user',
          text: rawAmount,
          timestamp: t,
        },
        {
          id: `b-bad-amt-${Date.now()}`,
          sender: 'bot',
          text: 'Ingresa un monto válido entre $1 y $5,000 dólares (por ejemplo: 1 o 50).',
          timestamp: t,
        },
      ]);
      return;
    }

    const q = calculateRemittanceQuote(parsed, true);
    setAmountUsd(parsed);

    appendMessages([
      {
        id: `u-amt-${Date.now()}`,
        sender: 'user',
        text: isButton ? `$${parsed} dólares` : rawAmount,
        timestamp: t,
        ...(isButton
          ? { quotedTitle: 'Felix', quotedBody: '¿Cuánto quieres enviar? 🇨🇴' }
          : {}),
      },
      {
        id: `b-cop-${Date.now()}`,
        sender: 'bot',
        text: `Tu beneficiario recibirá ${formatCopWhole(q.amountCop)} pesos colombianos`,
        timestamp: t,
      },
      {
        id: `b-name-${Date.now()}`,
        sender: 'bot',
        text: '¿A quién le quieres enviar? 🙋\nEscribe el nombre completo como aparece en su documento 🪪',
        footerText: 'Ejemplo: Sofia Vergara Vergara',
        timestamp: t,
      },
    ]);
    setChatStep('ASK_RECIPIENT_NAME');
  };

  const handleRecipientNameInput = (rawName: string) => {
    const t = nowTime();
    const clean = toDisplayName(rawName);
    if (clean.length < 3) {
      appendMessages([
        { id: `u-bn-${Date.now()}`, sender: 'user', text: rawName, timestamp: t },
        {
          id: `b-bn-${Date.now()}`,
          sender: 'bot',
          text: 'Por favor escribe el nombre y apellido completo del destinatario.',
          timestamp: t,
        },
      ]);
      return;
    }

    setRecipient((prev) => ({ ...prev, fullName: clean }));
    appendMessages([
      {
        id: `u-name-${Date.now()}`,
        sender: 'user',
        text: rawName,
        timestamp: t,
      },
      {
        id: `b-surname-${Date.now()}`,
        sender: 'bot',
        text: `Para asegurarnos de que el dinero llegue bien, ¿${clean} tiene un segundo apellido?`,
        timestamp: t,
        buttons: [
          {
            id: 'surname-ok',
            label: 'Nombre completo ✅',
            value: 'NAME_COMPLETE',
            icon: 'reply',
          },
          {
            id: 'surname-add',
            label: 'Agregar Apellido ➕',
            value: 'ADD_SURNAME',
            icon: 'reply',
          },
        ],
      },
    ]);
    setChatStep('CONFIRM_SURNAME');
  };

  const askCityMessage = (fullName: string) => {
    const first = getFirstName(fullName);
    appendMessages([
      {
        id: `b-city-${Date.now()}`,
        sender: 'bot',
        text: `¿En qué ciudad de Colombia vive ${first}? 🌆`,
        footerText: 'Ejemplo: Medellín, Antioquia',
        timestamp: nowTime(),
      },
    ]);
    setChatStep('ASK_CITY');
  };

  const handleCityInput = (rawCity: string) => {
    const t = nowTime();
    const city = toDisplayName(rawCity);
    const nextRecipient = { ...recipient, city };
    setRecipient(nextRecipient);
    const first = getFirstName(nextRecipient.fullName);

    appendMessages([
      { id: `u-city-${Date.now()}`, sender: 'user', text: rawCity, timestamp: t },
      {
        id: `b-deliv-${Date.now()}`,
        sender: 'bot',
        text: `¿Cómo quieres que ${first} reciba su dinero? 💸`,
        timestamp: t,
        buttons: [
          {
            id: 'open-delivery-opts',
            label: 'Opciones',
            value: 'OPEN_DELIVERY_SHEET',
            icon: 'list',
          },
        ],
      },
    ]);
    setChatStep('ASK_DELIVERY_METHOD');
  };

  const handleDeliverySelected = (methodName: string) => {
    const t = nowTime();
    const nextRecipient = { ...recipient, deliveryMethod: methodName };
    setRecipient(nextRecipient);
    setActiveSheet(null);
    const first = getFirstName(nextRecipient.fullName);

    appendMessages([
      {
        id: `u-deliv-${Date.now()}`,
        sender: 'user',
        text: `${methodName}\nA una cuenta bancaria`,
        timestamp: t,
        quotedTitle: 'Felix',
        quotedBody: `¿Cómo quieres que ${first} reciba su dinero? 💸`,
      },
      {
        id: `b-doctype-${Date.now()}`,
        sender: 'bot',
        text: `¿Qué tipo de documento tiene ${first}? 🪪`,
        timestamp: t,
        buttons: [
          {
            id: 'doc-cc',
            label: 'Cédula Ciudadanía',
            value: 'Cédula Ciudadanía',
            icon: 'reply',
          },
          {
            id: 'doc-ce',
            label: 'Cédula Extranjería',
            value: 'Cédula Extranjería',
            icon: 'reply',
          },
          {
            id: 'doc-pp',
            label: 'Pasaporte',
            value: 'Pasaporte',
            icon: 'reply',
          },
        ],
      },
    ]);
    setChatStep('ASK_DOC_TYPE');
  };

  const handleDocTypeSelected = (docType: string) => {
    const t = nowTime();
    const nextRecipient = { ...recipient, docType };
    setRecipient(nextRecipient);
    const first = getFirstName(nextRecipient.fullName);

    appendMessages([
      {
        id: `u-doctype-${Date.now()}`,
        sender: 'user',
        text: docType,
        timestamp: t,
        quotedTitle: 'Felix',
        quotedBody: `¿Qué tipo de documento tiene ${first}? 🪪`,
      },
      {
        id: `b-docnum-${Date.now()}`,
        sender: 'bot',
        text: `¿Cuál es el número de ${docType} de ${first}?`,
        timestamp: t,
      },
    ]);
    setChatStep('ASK_DOC_NUMBER');
  };

  const handleDocNumberInput = (rawDoc: string) => {
    const t = nowTime();
    const digits = cleanDigits(rawDoc);
    if (digits.length < 6) {
      appendMessages([
        { id: `u-bdoc-${Date.now()}`, sender: 'user', text: rawDoc, timestamp: t },
        {
          id: `b-bdoc-${Date.now()}`,
          sender: 'bot',
          text: 'El número de documento debe tener al menos 6 dígitos. Intenta nuevamente.',
          timestamp: t,
        },
      ]);
      return;
    }

    setRecipient((prev) => ({ ...prev, docNumber: rawDoc.trim() }));
    appendMessages([
      {
        id: `u-docnum-${Date.now()}`,
        sender: 'user',
        text: rawDoc.trim(),
        timestamp: t,
      },
      {
        id: `b-bank-${Date.now()}`,
        sender: 'bot',
        text: 'Selecciona tu banco de la lista 👇',
        timestamp: t,
        buttons: [
          {
            id: 'open-bank-opts',
            label: 'Opciones',
            value: 'OPEN_BANK_SHEET',
            icon: 'list',
          },
        ],
      },
    ]);
    setChatStep('ASK_BANK');
  };

  const handleBankSelected = (bankName: string) => {
    const t = nowTime();
    setRecipient((prev) => ({ ...prev, bank: bankName }));
    setActiveSheet(null);

    appendMessages([
      {
        id: `u-bank-${Date.now()}`,
        sender: 'user',
        text: bankName,
        timestamp: t,
        quotedTitle: 'Felix',
        quotedBody: 'Selecciona tu banco de la lista 👇',
      },
      {
        id: `b-acctype-${Date.now()}`,
        sender: 'bot',
        text: '¿Cuál es el tipo de cuenta?',
        timestamp: t,
        buttons: [
          { id: 'acc-ahorro', label: 'Ahorro', value: 'Ahorro', icon: 'reply' },
          {
            id: 'acc-corriente',
            label: 'Corriente',
            value: 'Corriente',
            icon: 'reply',
          },
        ],
      },
    ]);
    setChatStep('ASK_ACCOUNT_TYPE');
  };

  const handleAccountTypeSelected = (accType: string) => {
    const t = nowTime();
    const nextRecipient = { ...recipient, accountType: accType };
    setRecipient(nextRecipient);

    appendMessages([
      {
        id: `u-acctype-${Date.now()}`,
        sender: 'user',
        text: accType,
        timestamp: t,
        quotedTitle: 'Felix',
        quotedBody: '¿Cuál es el tipo de cuenta?',
      },
      {
        id: `b-accnum-${Date.now()}`,
        sender: 'bot',
        text: `¿Cuál es el número de cuenta de ${nextRecipient.fullName}? 🏧`,
        footerText: 'Las cuentas tienen entre 10-20 dígitos',
        timestamp: t,
      },
    ]);
    setChatStep('ASK_ACCOUNT_NUMBER');
  };

  const handleAccountNumberInput = (rawAcc: string) => {
    const t = nowTime();
    if (!isValidColombianAccount(rawAcc)) {
      appendMessages([
        { id: `u-bacc-${Date.now()}`, sender: 'user', text: rawAcc, timestamp: t },
        {
          id: `b-bacc-${Date.now()}`,
          sender: 'bot',
          text: 'El número de cuenta debe tener entre 10 y 20 dígitos. Verifica e intenta de nuevo.',
          timestamp: t,
        },
      ]);
      return;
    }

    const nextRecipient = { ...recipient, accountNumber: rawAcc.trim() };
    setRecipient(nextRecipient);
    appendMessages([
      {
        id: `u-accnum-${Date.now()}`,
        sender: 'user',
        text: rawAcc.trim(),
        timestamp: t,
      },
      buildSummaryCardMessage(amountUsd, nextRecipient),
    ]);
    setChatStep('CONFIRM_SUMMARY');
  };

  const handleSummaryConfirmed = () => {
    const t = nowTime();
    appendMessages([
      {
        id: `u-sum-ok-${Date.now()}`,
        sender: 'user',
        text: 'Sí, correcto 👍',
        timestamp: t,
        quotedTitle: 'Felix',
        quotedBody: `🧾 RESUMEN\nMonto: ${formatCopWhole(quote.amountCop)} pesos ($${quote.amountUsd} dólares)`,
      },
      {
        id: `b-gen-link-${Date.now()}`,
        sender: 'bot',
        text: 'Estamos generando tu link de pago.',
        timestamp: t,
      },
      {
        id: `b-link-card-${Date.now()}`,
        sender: 'bot',
        illustration: 'payment-link',
        text: 'Para continuar con tu envío, completa tu pago entrando a la siguiente liga segura y confidencial para ingresar tus datos. 🔒',
        footerText: 'Toca al botón abajo',
        timestamp: t,
        linkAction: true,
        buttons: [
          {
            id: 'btn-completar-pago',
            label: 'Completar pago',
            value: 'OPEN_PAYMENT_LINK',
            icon: 'external',
          },
        ],
      },
    ]);
    setChatStep('PAYMENT_LINK_READY');
  };

  const handleSelectButton = (value: string, label: string) => {
    if (value === 'START_FLOW') {
      startFlowFromReminder(label);
      return;
    }

    if (value === 'REQUEST_SUPPORT') {
      const t = nowTime();
      appendMessages([
        {
          id: `u-sup-${Date.now()}`,
          sender: 'user',
          text: label,
          timestamp: t,
        },
        {
          id: `b-sup-${Date.now()}`,
          sender: 'bot',
          text: `🎧 Hemos conectado tu consulta (#FP-2026-8492 · ${recipient.fullName}) con nuestro equipo de soporte Félix Pago.\n\nUn especialista revisará tu transacción y te responderá por este chat en unos minutos.`,
          timestamp: t,
          buttons: [
            {
              id: `btn-new-sup-${Date.now()}`,
              label: 'Nuevo envío',
              value: 'START_FLOW',
              icon: 'reply',
            },
          ],
        },
      ]);
      setChatStep('POST_SUPPORT');
      return;
    }

    if (chatStep === 'ASK_AMOUNT' && (value === '50' || value === '200' || value === '500')) {
      handleAmountInput(value, true);
      return;
    }

    if (chatStep === 'CONFIRM_SURNAME') {
      const t = nowTime();
      if (value === 'NAME_COMPLETE') {
        appendMessages([
          {
            id: `u-nc-${Date.now()}`,
            sender: 'user',
            text: label,
            timestamp: t,
            quotedTitle: 'Felix',
            quotedBody: `Para asegurarnos de que el dinero llegue bien, ¿${recipient.fullName} tiene un segundo apellido?`,
          },
        ]);
        askCityMessage(recipient.fullName);
      } else if (value === 'ADD_SURNAME') {
        appendMessages([
          { id: `u-as-${Date.now()}`, sender: 'user', text: label, timestamp: t },
          {
            id: `b-as-${Date.now()}`,
            sender: 'bot',
            text: `Escribe el segundo apellido de ${getFirstName(recipient.fullName)}:`,
            timestamp: t,
          },
        ]);
        setChatStep('ASK_SECOND_SURNAME');
      }
      return;
    }

    if (value === 'OPEN_DELIVERY_SHEET') {
      setActiveSheet('delivery');
      return;
    }
    if (activeSheet === 'delivery') {
      handleDeliverySelected(value);
      return;
    }

    if (chatStep === 'ASK_DOC_TYPE') {
      handleDocTypeSelected(value);
      return;
    }

    if (value === 'OPEN_BANK_SHEET') {
      setActiveSheet('bank');
      return;
    }
    if (activeSheet === 'bank') {
      handleBankSelected(value);
      return;
    }

    if (chatStep === 'ASK_ACCOUNT_TYPE') {
      handleAccountTypeSelected(value);
      return;
    }

    if (chatStep === 'CONFIRM_SUMMARY') {
      if (value === 'SUMMARY_CONFIRM') {
        handleSummaryConfirmed();
      } else if (value === 'SUMMARY_EDIT') {
        startFlowFromReminder('Cambiar algo');
      }
      return;
    }
  };

  const handleSendText = (text: string) => {
    switch (chatStep) {
      case 'REMINDER':
        startFlowFromReminder(text);
        break;
      case 'ASK_AMOUNT':
        handleAmountInput(text, false);
        break;
      case 'ASK_RECIPIENT_NAME':
        handleRecipientNameInput(text);
        break;
      case 'ASK_SECOND_SURNAME': {
        const updatedName = `${recipient.fullName} ${toDisplayName(text)}`.trim();
        setRecipient((prev) => ({ ...prev, fullName: updatedName }));
        appendMessages([
          {
            id: `u-ss-${Date.now()}`,
            sender: 'user',
            text: text.trim(),
            timestamp: nowTime(),
          },
        ]);
        askCityMessage(updatedName);
        break;
      }
      case 'ASK_CITY':
        handleCityInput(text);
        break;
      case 'ASK_DOC_NUMBER':
        handleDocNumberInput(text);
        break;
      case 'ASK_ACCOUNT_NUMBER':
        handleAccountNumberInput(text);
        break;
      case 'POST_REJECTION':
      case 'POST_PENDING':
      case 'POST_SUCCESS':
      case 'POST_SUPPORT':
        startFlowFromReminder(text);
        break;
      default:
        break;
    }
  };

  const handleOpenPaymentLink = () => {
    clearTimers();
    setEnvironment('CHECKOUT');
    setCheckoutScreen('INITIAL_LOADER');
    const timer = window.setTimeout(() => {
      setCheckoutScreen('OVERVIEW');
    }, 650);
    timersRef.current.push(timer);
  };

  const handleConfirmPayment = () => {
    clearTimers();
    setCheckoutScreen('SENDING_LOADER');
    const timer = window.setTimeout(() => {
      if (selectedMethod === 'saved_bank' && savedBankAccount) {
        const bankOutcome = evaluateBankPaymentOutcome(
          savedBankAccount.bankName
        );
        if (bankOutcome === 'REJECTED_BANK') {
          setCheckoutScreen('PAYMENT_REJECTED');
        } else if (bankOutcome === 'PENDING') {
          setCheckoutScreen('PAYMENT_PENDING');
        } else {
          setCheckoutScreen('PAYMENT_SUCCESS');
        }
        return;
      }
      const cardNum =
        savedCard?.cardNumber ?? FICTITIOUS_TEST_CARDS.usApproved.cardNumber;
      const outcome = evaluatePaymentOutcome(cardNum);
      setCheckoutScreen(
        outcome === 'APPROVED' ? 'PAYMENT_SUCCESS' : 'PAYMENT_REJECTED'
      );
    }, 1050);
    timersRef.current.push(timer);
  };

  const getActivePaymentMethodLabel = () => {
    if (selectedMethod === 'saved_bank' && savedBankAccount) {
      return `${savedBankAccount.bankName} ···· ${savedBankAccount.last4}`;
    }
    if (savedCard) {
      return `${savedCard.brand === 'visa' ? 'Visa' : 'Mastercard'} ···· ${savedCard.last4}`;
    }
    if (savedBankAccount) {
      return `${savedBankAccount.bankName} ···· ${savedBankAccount.last4}`;
    }
    return 'Método de pago Félix';
  };

  const handleBackToWhatsApp = (
    outcome?: 'rejected' | 'approved' | 'pending' | 'abandoned'
  ) => {
    clearTimers();
    setEnvironment('WHATSAPP');
    const t = nowTime();
    if (outcome === 'rejected') {
      const isBankRejection =
        selectedMethod === 'saved_bank' && Boolean(savedBankAccount);
      appendMessages([
        {
          id: `b-rej-wa-${Date.now()}`,
          sender: 'bot',
          unreadMarker: true,
          text: isBankRejection
            ? `⚠️ Tu transacción de ${formatUsd(quote.amountUsd)} USD con ${savedBankAccount?.bankName} (···· ${savedBankAccount?.last4}) no pudo completarse.\n\nPor favor verifica tu cuenta o intenta con otro método de pago.`
            : 'Por el momento, solo aceptamos tarjetas 💳 emitidas por bancos de Estados Unidos 🇺🇸 como método de pago. ¡Disculpa las molestias!',
          timestamp: t,
        },
      ]);
      setChatStep('POST_REJECTION');
    } else if (outcome === 'pending') {
      appendMessages([
        {
          id: `b-pend-wa-${Date.now()}`,
          sender: 'bot',
          unreadMarker: true,
          text: `⏳ Tu pago de ${formatUsd(quote.amountUsd)} USD (${formatCopWhole(quote.amountCop)} COP) con ${savedBankAccount?.bankName || 'tu cuenta bancaria'} está en proceso.\n\nEn breve te avisaremos por este medio sobre el estado del mismo.`,
          timestamp: t,
        },
      ]);
      setChatStep('POST_PENDING');
    } else if (outcome === 'approved') {
      appendMessages([
        {
          id: `b-ok-wa-${Date.now()}`,
          sender: 'bot',
          unreadMarker: true,
          text: `🎉 ¡Listo! Tu envío de ${formatUsd(quote.amountUsd)} USD (${formatCopWhole(quote.amountCop)} COP) para ${recipient.fullName} ha sido aprobado y está en camino a ${recipient.bank}. Referencia: #FP-2026-8492.`,
          timestamp: t,
        },
      ]);
      setChatStep('POST_SUCCESS');
    }
  };

  const handleSimulateAsyncSuccess = () => {
    clearTimers();
    setEnvironment('WHATSAPP');
    const t = nowTime();
    const acctDigits = cleanDigits(recipient.accountNumber);
    const paymentLabel = getActivePaymentMethodLabel();
    appendMessages([
      {
        id: `b-async-ok-${Date.now()}`,
        sender: 'bot',
        unreadMarker: true,
        text:
          `🎉 ¡Tu envío fue realizado con éxito!\n\n` +
          `Detalles de la transacción:\n` +
          `• Destinatario: ${recipient.fullName} (${recipient.city})\n` +
          `• Monto enviado: ${formatUsd(quote.amountUsd)} USD\n` +
          `• Recibe en Colombia: ${formatCopWhole(quote.amountCop)} COP\n` +
          `• Banco destino: ${recipient.bank} · ${recipient.accountType} ···${acctDigits.slice(-4)}\n` +
          `• Método de pago: ${paymentLabel}\n` +
          `• Referencia: #FP-2026-8492`,
        timestamp: t,
        buttons: [
          {
            id: `btn-async-ok-new-${Date.now()}`,
            label: 'Hacer otro envío',
            value: 'START_FLOW',
            icon: 'reply',
          },
        ],
      },
    ]);
    setChatStep('POST_SUCCESS');
  };

  const handleSimulateAsyncRejection = () => {
    clearTimers();
    setEnvironment('WHATSAPP');
    const t = nowTime();
    const paymentLabel = getActivePaymentMethodLabel();
    appendMessages([
      {
        id: `b-async-rej-${Date.now()}`,
        sender: 'bot',
        unreadMarker: true,
        text:
          `⚠️ La transacción #FP-2026-8492 con ${paymentLabel} no pudo completarse.\n\n` +
          `No pudimos procesar el pago de ${formatUsd(quote.amountUsd)} USD para ${recipient.fullName}. Puedes intentar con otra cuenta bancaria o solicitar soporte con un asesor.`,
        timestamp: t,
        buttons: [
          {
            id: `btn-async-rej-retry-${Date.now()}`,
            label: 'Intentar nuevo envío',
            value: 'START_FLOW',
            icon: 'reply',
          },
          {
            id: `btn-async-rej-sup-${Date.now()}`,
            label: 'Solicitar soporte',
            value: 'REQUEST_SUPPORT',
            icon: 'support',
          },
        ],
      },
    ]);
    setChatStep('POST_REJECTION');
  };

  const handleResetAll = () => {
    clearTimers();
    setEnvironment('WHATSAPP');
    setChatStep('REMINDER');
    setCheckoutScreen('INITIAL_LOADER');
    setMessages(buildInitialMessages());
    setActiveSheet(null);
    setAmountUsd(1);
    setRecipient(DEFAULT_RECIPIENT);
    setKyc(EMPTY_KYC);
    setTermsAccepted(false);
    setSavedCard(null);
    setSavedBankAccount(null);
    setSelectedMethod(null);
  };

  return (
    <main className="min-h-screen w-full bg-white text-[#05281F] flex items-center justify-center p-2 sm:p-6 overflow-x-hidden">
      <IPhoneFrame environment={environment} checkoutScreen={checkoutScreen}>
        {environment === 'WHATSAPP' ? (
          <WhatsAppMockup
            messages={messages}
            currentStep={chatStep}
            activeSheet={activeSheet}
            onCloseSheet={() => setActiveSheet(null)}
            onSelectButton={handleSelectButton}
            onSendText={handleSendText}
            onOpenPaymentLink={handleOpenPaymentLink}
            onResetFlow={handleResetAll}
            onSimulateAsyncSuccess={handleSimulateAsyncSuccess}
            onSimulateAsyncRejection={handleSimulateAsyncRejection}
          />
        ) : (
          <FelixCheckout
            screen={checkoutScreen}
            quote={quote}
            recipient={recipient}
            kyc={kyc}
            savedCard={savedCard}
            savedBankAccount={savedBankAccount}
            selectedMethod={selectedMethod}
            termsAccepted={termsAccepted}
            onBackToWhatsApp={handleBackToWhatsApp}
            onNavigateScreen={setCheckoutScreen}
            onAcceptTerms={() => setTermsAccepted(true)}
            onUpdateKyc={setKyc}
            onSelectMethod={setSelectedMethod}
            onSaveCard={(card) => {
              setSavedCard(card);
              setSelectedMethod('saved');
            }}
            onDeleteSavedCard={() => {
              setSavedCard(null);
              setSelectedMethod(savedBankAccount ? 'saved_bank' : 'new_card');
            }}
            onSaveBankAccount={(account) => {
              setSavedBankAccount(account);
              setSelectedMethod('saved_bank');
            }}
            onDeleteSavedBankAccount={() => {
              setSavedBankAccount(null);
              setSelectedMethod(savedCard ? 'saved' : 'new_bank');
            }}
            onConfirmPayment={handleConfirmPayment}
          />
        )}
      </IPhoneFrame>
    </main>
  );
}
