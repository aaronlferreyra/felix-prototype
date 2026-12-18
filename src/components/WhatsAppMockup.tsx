import React, { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ExternalLink,
  Headphones,
  List,
  Mic,
  Plus,
  Reply,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import type { ChatMessage, ChatStep } from '../types/remittance';
import { COLOMBIA_BANKS, DELIVERY_METHODS } from '../utils/remittance';
import { FelixAvatar, PaymentLinkIllustration } from './FelixIllustrations';

interface WhatsAppMockupProps {
  messages: ChatMessage[];
  currentStep: ChatStep;
  activeSheet: 'delivery' | 'bank' | null;
  onCloseSheet: () => void;
  onSelectButton: (value: string, label: string, messageId: string) => void;
  onSendText: (text: string) => void;
  onOpenPaymentLink: () => void;
  onResetFlow: () => void;
  onSimulateAsyncSuccess: () => void;
  onSimulateAsyncRejection: () => void;
}

const STEP_SUGGESTIONS: Partial<
  Record<ChatStep, { placeholder: string; chips: string[] }>
> = {
  ASK_AMOUNT: {
    placeholder: 'Escribe un monto en USD (ej. 1 o 50)',
    chips: ['1', '50', '100'],
  },
  ASK_RECIPIENT_NAME: {
    placeholder: 'Nombre completo (ej. Radamel Falcao)',
    chips: ['Radamel Falcao', 'Sofía Vergara'],
  },
  ASK_SECOND_SURNAME: {
    placeholder: 'Segundo apellido (ej. García)',
    chips: ['García'],
  },
  ASK_CITY: {
    placeholder: 'Ciudad en Colombia (ej. Barranquilla)',
    chips: ['Barranquilla', 'Medellín', 'Bogotá'],
  },
  ASK_DOC_NUMBER: {
    placeholder: 'Número de documento (ej. 79845123)',
    chips: ['79845123', '901971887-1'],
  },
  ASK_ACCOUNT_NUMBER: {
    placeholder: 'Número de cuenta (10-20 dígitos)',
    chips: ['483-000056-73', '0048300005673'],
  },
};

export function WhatsAppMockup({
  messages,
  currentStep,
  activeSheet,
  onCloseSheet,
  onSelectButton,
  onSendText,
  onOpenPaymentLink,
  onResetFlow,
  onSimulateAsyncSuccess,
  onSimulateAsyncRejection,
}: WhatsAppMockupProps) {
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length, activeSheet]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendText(trimmed);
    setInputText('');
  };

  const suggestionConfig = STEP_SUGGESTIONS[currentStep];
  const sheetOptions =
    activeSheet === 'bank'
      ? COLOMBIA_BANKS
      : activeSheet === 'delivery'
        ? DELIVERY_METHODS
        : [];

  return (
    <div
      className="relative flex flex-col h-full w-full bg-[#0B141A] text-[#E9EDEF] overflow-hidden"
      data-testid="whatsapp-environment"
    >
      {/* WhatsApp Top Bar */}
      <header className="shrink-0 bg-[#131C21]/95 backdrop-blur-md border-b border-white/10 px-3 py-2.5 flex items-center justify-between z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onResetFlow}
            aria-label="Reiniciar conversación con Felix"
            className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#E9EDEF] hover:bg-white/10 transition-colors"
            title="Reiniciar chat"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <FelixAvatar size={38} />
          <div className="min-w-0 ml-1">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[16px] leading-tight text-white truncate">
                Felix
              </span>
              <BadgeCheck
                className="w-4 h-4 text-[#25D366] shrink-0 fill-[#25D366]/20"
                aria-label="Cuenta oficial verificada"
              />
            </div>
            <p className="text-[11px] text-[#8696A0] leading-tight truncate">
              Cuenta de empresa
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetFlow}
          className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#8696A0] hover:text-white hover:bg-white/10 flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          aria-label="Reiniciar flujo de chat"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reiniciar</span>
        </button>
      </header>

      {/* Scrollable Chat Thread */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto wa-doodle-bg px-3 py-3 space-y-2.5 prototype-scroll"
      >
        {messages.map((msg) => {
          if (msg.sender === 'divider') {
            return (
              <div key={msg.id} className="flex justify-center py-1.5">
                <span className="px-3 py-1 rounded-lg bg-[#182229]/95 text-[11px] font-medium text-[#8696A0] shadow-sm">
                  {msg.text}
                </span>
              </div>
            );
          }

          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-[#005C4B] text-[#E9EDEF] px-3 py-2 shadow-sm">
                  {msg.quotedTitle && (
                    <div className="mb-1.5 rounded-lg bg-[#024A3E] px-2.5 py-1.5 text-xs">
                      <p className="font-semibold text-[#34E5B8] mb-0.5">
                        {msg.quotedTitle}
                      </p>
                      <p className="text-[#D1D7DB] line-clamp-2 whitespace-pre-line">
                        {msg.quotedBody}
                      </p>
                    </div>
                  )}
                  <div className="flex items-end gap-2">
                    <p className="text-[14px] leading-snug whitespace-pre-line break-words">
                      {msg.text}
                    </p>
                    {msg.timestamp && (
                      <span className="text-[10px] text-[#99BEB7] tabular-nums shrink-0 leading-none pb-0.5">
                        {msg.timestamp} ✓✓
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="space-y-1.5">
              {msg.unreadMarker && (
                <div className="flex items-center justify-center py-2">
                  <span className="px-3.5 py-1 rounded-full bg-[#182229]/95 border border-white/10 text-[11px] font-medium text-[#E9EDEF]">
                    1 mensaje no leído
                  </span>
                </div>
              )}

              <div className="flex justify-start">
                <div className="max-w-[86%] rounded-2xl rounded-tl-sm bg-[#1F2C34] text-[#E9EDEF] shadow-sm overflow-hidden">
                  {msg.illustration === 'payment-link' && (
                    <PaymentLinkIllustration />
                  )}

                  <div className="px-3 py-2.5">
                    {msg.headerTitle && (
                      <p className="font-semibold text-[14px] text-white mb-1.5">
                        {msg.headerTitle}
                      </p>
                    )}

                    <p className="text-[14px] leading-[1.42] whitespace-pre-line break-words">
                      {msg.text}
                    </p>

                    {msg.footerText && (
                      <div className="mt-2 pt-1.5 border-t border-white/10 text-[12px] text-[#8696A0]">
                        {msg.footerText}
                      </div>
                    )}

                    {msg.timestamp && (
                      <div className="flex justify-end mt-1">
                        <span className="text-[10px] text-[#8696A0] tabular-nums">
                          {msg.timestamp}
                        </span>
                      </div>
                    )}
                  </div>

                  {msg.buttons && msg.buttons.length > 0 && (() => {
                    const lastInteractiveId = [...messages]
                      .reverse()
                      .find((m) => m.sender === 'bot' && m.buttons && m.buttons.length > 0)?.id;
                    const isLatestInteractive = msg.id === lastInteractiveId;

                    return (
                      <div className="border-t border-white/10 divide-y divide-white/10">
                        {msg.buttons.map((btn) => {
                          const isExternal = btn.icon === 'external';
                          const isDisabled = !isExternal && !isLatestInteractive;
                          return (
                            <button
                              key={btn.id}
                              type="button"
                              disabled={isDisabled}
                              onClick={() => {
                                if (isExternal) {
                                  onOpenPaymentLink();
                                } else {
                                  onSelectButton(btn.value, btn.label, msg.id);
                                }
                              }}
                              className={`w-full min-h-[44px] px-3 py-2.5 flex items-center justify-center gap-2 text-[14px] font-medium transition-colors ${
                                isDisabled
                                  ? 'text-[#5A6A72] cursor-default'
                                  : 'text-[#25D366] hover:bg-white/5 active:bg-white/10'
                              }`}
                            >
                              {btn.icon === 'list' && (
                                <List className="w-4 h-4 shrink-0" />
                              )}
                              {btn.icon === 'external' && (
                                <ExternalLink className="w-4 h-4 shrink-0" />
                              )}
                              {btn.icon === 'support' && (
                                <Headphones className="w-4 h-4 shrink-0" />
                              )}
                              {(!btn.icon || btn.icon === 'reply') && (
                                <Reply className="w-4 h-4 shrink-0" />
                              )}
                              <span>{btn.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          );
        })}

        {currentStep === 'PAYMENT_LINK_READY' && (
          <div className="pt-1 pb-2 flex justify-start">
            <button
              type="button"
              onClick={onOpenPaymentLink}
              className="text-xs font-medium text-[#0EF5E6] hover:underline px-2 py-1"
            >
              Abrir pasarela segura (payments-ui.prod.fpago.com) →
            </button>
          </div>
        )}
      </div>

      {/* Pending Bank Resolution Bar (visible in WhatsApp when awaiting bank webhook) */}
      {currentStep === 'POST_PENDING' && (
        <div className="shrink-0 bg-[#0F244D] border-t border-[#60A5FA]/35 px-3 py-2 space-y-1.5">
          <p className="text-[11px] font-medium text-[#BFDBFE]">
            Pago en proceso · Simular notificación del banco:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSimulateAsyncSuccess}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#0EF5E6] hover:bg-[#09E0D2] text-[#05281F] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Simular éxito
            </button>
            <button
              type="button"
              onClick={onSimulateAsyncRejection}
              className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#2A1B1D] hover:bg-[#3B2326] border border-[#F87171]/45 text-[#FCA5A5] text-xs font-semibold transition-colors whitespace-nowrap"
            >
              Simular rechazo
            </button>
          </div>
        </div>
      )}

      {/* Suggestion Chips when text input is expected */}
      {suggestionConfig && (
        <div className="shrink-0 bg-[#111B21] border-t border-white/10 px-3 py-2 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] text-[#8696A0] shrink-0">
            Sugerencia:
          </span>
          {suggestionConfig.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onSendText(chip)}
              className="min-h-[32px] px-3 py-1 rounded-lg bg-[#1F2C34] hover:bg-[#2A3942] border border-white/10 text-xs font-medium text-[#0EF5E6] whitespace-nowrap shrink-0 transition-colors"
            >
              {chip}
            </button>
          ))}
        </div>
      )}

      {/* WhatsApp Bottom Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 bg-[#131C21] border-t border-white/10 px-2.5 py-2 flex items-center gap-2"
      >
        <button
          type="button"
          onClick={onResetFlow}
          aria-label="Opciones del chat"
          className="min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center text-[#8696A0] hover:text-white hover:bg-white/5 transition-colors shrink-0"
        >
          <Plus className="w-5 h-5" />
        </button>

        <div className="flex-1 flex items-center bg-[#2A3942] rounded-full px-3.5 py-1.5 min-h-[42px]">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              suggestionConfig?.placeholder ??
              'Responde usando las opciones del chat...'
            }
            aria-label="Mensaje de WhatsApp"
            className="w-full bg-transparent text-[14px] text-white placeholder-[#8696A0] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          aria-label={inputText.trim() ? 'Enviar mensaje' : 'Nota de voz'}
          className="min-w-[44px] min-h-[44px] rounded-full bg-[#00A884] hover:bg-[#06CF9C] text-[#0B141A] flex items-center justify-center transition-colors shrink-0"
        >
          {inputText.trim() ? (
            <Send className="w-4 h-4 ml-0.5" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>
      </form>

      {/* WhatsApp Dark Options Bottom Sheet (for Delivery Method or Bank list) */}
      {activeSheet && (
        <div
          className="absolute inset-0 z-30 bg-black/60 backdrop-blur-[1px] flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Opciones"
        >
          <button
            type="button"
            className="flex-1 w-full cursor-default"
            onClick={onCloseSheet}
            aria-label="Cerrar lista de opciones"
          />
          <div className="bg-[#1C2327] rounded-t-3xl border-t border-white/10 shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/10">
              <div className="w-8" />
              <h3 className="text-[16px] font-semibold text-white">Opciones</h3>
              <button
                type="button"
                onClick={onCloseSheet}
                aria-label="Cerrar opciones"
                className="min-w-[40px] min-h-[40px] -mr-2 rounded-full flex items-center justify-center text-[#8696A0] hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="divide-y divide-white/10 max-h-[340px] overflow-y-auto px-4">
              {sheetOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    onSelectButton(item.name, item.name, `sheet-${activeSheet}`)
                  }
                  className="w-full min-h-[58px] py-3 px-2 text-left flex items-center justify-between hover:bg-white/5 active:bg-white/10 transition-colors"
                >
                  <div>
                    <p className="text-[15px] font-medium text-white">
                      {item.name}
                    </p>
                    <p className="text-[12px] text-[#8696A0] mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                  <ChevronDown className="w-4 h-4 -rotate-90 text-[#8696A0]" />
                </button>
              ))}
            </div>

            <div className="px-4 py-4 text-center border-t border-white/10">
              <p className="text-[13px] text-[#8696A0]">
                Toca un elemento para seleccionarlo
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
