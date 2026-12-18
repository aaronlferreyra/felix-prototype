import React from 'react';
import type { AppEnvironment, CheckoutScreen } from '../types/remittance';

interface IPhoneFrameProps {
  environment: AppEnvironment;
  checkoutScreen: CheckoutScreen;
  children: React.ReactNode;
}

export function IPhoneFrame({
  environment,
  checkoutScreen,
  children,
}: IPhoneFrameProps) {
  const isWhatsApp = environment === 'WHATSAPP';
  const isLoader =
    !isWhatsApp &&
    (checkoutScreen === 'INITIAL_LOADER' ||
      checkoutScreen === 'SENDING_LOADER');
  const isSuccessCyan =
    !isWhatsApp &&
    (checkoutScreen === 'CARD_ADDED_SUCCESS' ||
      checkoutScreen === 'BANK_ADDED_SUCCESS');
  const isCreamBottom =
    !isWhatsApp &&
    (checkoutScreen === 'PAYMENT_REJECTED' ||
      checkoutScreen === 'PAYMENT_PENDING' ||
      checkoutScreen === 'PAYMENT_SUCCESS');

  const topBgClass = isWhatsApp ? 'bg-[#131C21]' : 'bg-[#484848]';

  const bottomBgClass = isWhatsApp
    ? 'bg-[#131C21]'
    : isLoader
      ? 'bg-[#05281F]'
      : isSuccessCyan
        ? 'bg-[#0EF5E6]'
        : isCreamBottom
          ? 'bg-[#FBFBF9]'
          : 'bg-[#3B3B3B]';

  const homeIndicatorDark = isSuccessCyan || isCreamBottom;

  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  return (
    <section
      aria-label="Prototipo interactivo móvil en marco de iPhone"
      className="relative w-full max-w-[406px] h-[calc(100dvh-1rem)] sm:h-[824px] sm:max-h-[calc(100vh-2.5rem)] rounded-[46px] sm:rounded-[54px] p-[9px] sm:p-[11px] bg-gradient-to-b from-[#3A3A3E] via-[#1C1C1E] to-[#111113] shadow-[0_28px_72px_-16px_rgba(5,40,31,0.42),0_0_0_1px_rgba(255,255,255,0.16)_inset] select-none"
      data-testid="iphone-frame"
    >
      {/* Hardware Side Buttons */}
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -left-[3px] top-[102px] w-[3px] h-[26px] rounded-l-sm bg-[#2D2D30]"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -left-[3px] top-[148px] w-[3px] h-[48px] rounded-l-sm bg-[#2D2D30]"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -left-[3px] top-[206px] w-[3px] h-[48px] rounded-l-sm bg-[#2D2D30]"
      />
      <span
        aria-hidden="true"
        className="hidden sm:block absolute -right-[3px] top-[168px] w-[3px] h-[74px] rounded-r-sm bg-[#2D2D30]"
      />

      {/* Inner Display Bezel */}
      <div className="w-full h-full rounded-[38px] sm:rounded-[43px] bg-black p-[2px] overflow-hidden">
        <div className="w-full h-full rounded-[36px] sm:rounded-[41px] overflow-hidden flex flex-col bg-[#0B141A]">
          {/* iPhone Status Bar & Dynamic Island */}
          <div
            aria-hidden="true"
            className={`shrink-0 ${topBgClass} text-white px-5 pt-2.5 pb-1.5 flex items-center justify-between transition-colors`}
          >
            <span className="w-12 text-[13px] font-semibold tracking-tight tabular-nums leading-none">
              {timeStr}
            </span>

            {/* Dynamic Island */}
            <div className="w-[104px] h-[27px] rounded-full bg-black flex items-center justify-end pr-2.5 shadow-inner border border-white/5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#0D192B] ring-1 ring-white/10" />
            </div>

            {/* Signal, Wi-Fi & Battery */}
            <div className="w-14 flex items-center justify-end gap-1.5">
              {/* Cellular bars */}
              <svg viewBox="0 0 18 12" className="w-4 h-2.5 fill-white">
                <rect x="0" y="7" width="2.8" height="5" rx="0.8" />
                <rect x="4.2" y="5" width="2.8" height="7" rx="0.8" />
                <rect x="8.4" y="2.5" width="2.8" height="9.5" rx="0.8" />
                <rect x="12.6" y="0" width="2.8" height="12" rx="0.8" />
              </svg>
              {/* Wi-Fi */}
              <svg viewBox="0 0 16 12" className="w-3.5 h-2.5 fill-white">
                <path d="M8 9.2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm-3.6-2a5.2 5.2 0 0 1 7.2 0 .7.7 0 0 1-.98 1 3.8 3.8 0 0 0-5.24 0 .7.7 0 1 1-.98-1Zm-2.6-2.7a8.9 8.9 0 0 1 12.4 0 .7.7 0 1 1-.98 1 7.5 7.5 0 0 0-10.44 0 .7.7 0 0 1-.98-1Z" />
              </svg>
              {/* Battery */}
              <div className="flex items-center">
                <div className="w-[21px] h-[11px] rounded-[3px] border border-white/60 p-[1.5px] flex items-center">
                  <div className="w-full h-full rounded-[1.5px] bg-[#34C759]" />
                </div>
                <div className="w-[1.5px] h-[4px] bg-white/60 rounded-r-sm ml-[1px]" />
              </div>
            </div>
          </div>

          {/* App Viewport */}
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden select-text">
            {children}
          </div>

          {/* iPhone Home Indicator */}
          <div
            aria-hidden="true"
            className={`shrink-0 h-5 ${bottomBgClass} flex items-center justify-center transition-colors`}
          >
            <div
              className={`w-32 h-[4.5px] rounded-full ${
                homeIndicatorDark ? 'bg-[#05281F]/30' : 'bg-white/40'
              }`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
