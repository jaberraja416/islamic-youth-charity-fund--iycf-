import { useState } from 'react';
import { Download, Share, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { useLanguage } from '../i18n/LanguageContext.tsx';

export function PWAInstallButton({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] text-white font-semibold hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'min-h-[44px] px-3 py-2 text-xs' : 'min-h-[40px] px-3.5 py-2 text-xs'
        }`}
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{t.pwa.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-[#14532D]/30 bg-[#14532D]/10 text-[#14532D] font-medium hover:bg-[#14532D]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'min-h-[44px] px-3 py-2 text-xs' : 'min-h-[40px] px-3 py-1.5 text-xs'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.pwa.installIos}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={t.pwa.iosGuideTitle}
          >
            <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white border border-[#E7E2D8] p-6 shadow-xl space-y-4">
              <div className="w-10 h-1 bg-[#D6CFC2] rounded-full mx-auto sm:hidden" />
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                  <Share className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                  {t.pwa.iosGuideTitle}
                </h3>
              </div>
              <div className="space-y-2 text-sm text-[#44403C]">
                <p>{t.pwa.iosStep1}</p>
                <p>{t.pwa.iosStep2}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#166534] cursor-pointer"
              >
                {t.finance.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
