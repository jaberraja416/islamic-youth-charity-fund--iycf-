import { useState } from 'react';
import { Calendar, Check, Clock, MapPin, Share2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { WafathAnnouncement } from '../types.ts';

interface WafathAlertModalProps {
  wafath: WafathAnnouncement;
  mosqueName: string;
  onDismiss: () => void;
}

export function WafathAlertModal({
  wafath,
  mosqueName,
  onDismiss,
}: WafathAlertModalProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const shareText = [
    `${t.wafath.arabicVerse} (${t.wafath.verseSubtitle})`,
    `${t.wafath.kicker}: ${wafath.deceasedName}`,
    wafath.relationOrParent ? wafath.relationOrParent : null,
    wafath.age !== null ? `${t.community.ageLabel}: ${wafath.age} ${t.wafath.ageYears}` : null,
    `${t.wafath.areaLabel}: ${wafath.area}`,
    `${t.wafath.janazahLabel}: ${wafath.janazahDate} · ${wafath.janazahTime}`,
    `${t.wafath.burialLabel}: ${wafath.burialPlace}`,
    wafath.notes,
    `— ${mosqueName}`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${t.wafath.kicker}: ${wafath.deceasedName}`,
          text: shareText,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard restriction
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="wafath-alert-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-lg bg-[#FBF9F5] border border-[#E7E2D8] rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="bg-[#1C1917] text-white px-6 py-5 space-y-2">
          <div className="w-10 h-1 bg-white/30 rounded-full mx-auto mb-2 sm:hidden" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[#F59E0B] font-semibold">
                {t.wafath.livePushBadge} · {t.wafath.kicker}
              </p>
              <p className="mt-2 font-serif text-xl sm:text-2xl text-white leading-snug" dir="rtl">
                {t.wafath.arabicVerse}
              </p>
              <p className="text-xs text-white/75 mt-0.5">{t.wafath.verseSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.finance.close}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-white/75 hover:text-white hover:bg-white/10 cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h2
              id="wafath-alert-title"
              className="font-serif text-2xl font-semibold text-[#1C1917] leading-tight"
            >
              {wafath.deceasedName}
            </h2>
            {(wafath.relationOrParent || wafath.age !== null) && (
              <p className="mt-1 text-sm text-[#57534E]">
                {[
                  wafath.relationOrParent,
                  wafath.age !== null ? `${wafath.age} ${t.wafath.ageYears}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </div>

          <div className="bg-white border border-[#E7E2D8] rounded-xl divide-y divide-[#F1EDE5] text-sm">
            <div className="p-3.5 flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#78716C]">{t.wafath.areaLabel}</p>
                <p className="font-medium text-[#1C1917]">{wafath.area}</p>
              </div>
            </div>
            <div className="p-3.5 flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#78716C]">{t.wafath.janazahLabel}</p>
                <p className="font-semibold text-[#1C1917] font-mono tabular-nums">
                  {wafath.janazahDate} · {wafath.janazahTime}
                </p>
              </div>
            </div>
            <div className="p-3.5 flex items-start gap-3">
              <Calendar className="w-4 h-4 text-[#14532D] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#78716C]">{t.wafath.burialLabel}</p>
                <p className="font-medium text-[#1C1917]">{wafath.burialPlace}</p>
              </div>
            </div>
          </div>

          {wafath.notes && (
            <p className="text-sm text-[#44403C] leading-relaxed bg-[#F7F4EE] border border-[#E7E2D8] rounded-xl p-4">
              {wafath.notes}
            </p>
          )}

          <p className="text-xs text-[#78716C]">
            {t.wafath.postedBy}: {wafath.postedBy} · {mosqueName}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#1C1917] bg-white border border-[#E7E2D8] rounded-xl hover:bg-[#F7F4EE] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                  <span>{t.bayan.copied}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>{t.wafath.shareWafathBtn}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#1C1917] rounded-xl hover:bg-[#292524] cursor-pointer"
            >
              {t.wafath.acknowledgeBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
