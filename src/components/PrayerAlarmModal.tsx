import { BellRing, Clock, Volume2, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { ActivePrayerAlarm } from '../utils/prayerAlarm.ts';

interface PrayerAlarmModalProps {
  alarm: ActivePrayerAlarm;
  mosqueName: string;
  onDismiss: () => void;
  onViewSchedule: () => void;
}

export function PrayerAlarmModal({
  alarm,
  mosqueName,
  onDismiss,
  onViewSchedule,
}: PrayerAlarmModalProps) {
  const { t, prayerLabel } = useLanguage();
  const phaseLabel = alarm.phase === 'adhan' ? t.prayers.adhanCol : t.prayers.iqamahCol;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="prayer-alarm-title"
    >
      <div className="bg-white border border-[#E5DFD3] rounded-t-3xl sm:rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-sheet-up">
        <div className="bg-[#14532D] text-white px-5 sm:px-6 pt-3 pb-5 space-y-3">
          <div className="w-10 h-1 bg-white/30 rounded-full mx-auto sm:hidden" />
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[12px] uppercase tracking-wider text-white/80 font-semibold">
                  {alarm.isTest ? t.alarm.testAlertTag : t.alarm.liveAlertTag}
                </p>
                <h2 id="prayer-alarm-title" className="font-serif text-[24px] font-semibold mt-0.5">
                  {prayerLabel(alarm.prayer)} · {phaseLabel}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.alarm.stopAlarm}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between bg-[#F5F1E8] border border-[#E5DFD3] rounded-2xl px-4 py-3.5">
            <div>
              <p className="text-[13px] text-[#57534E]">{alarm.prayer.arabicName}</p>
              <p className="text-[15px] font-medium text-[#1C1917] mt-0.5">{mosqueName}</p>
            </div>
            <div className="text-right">
              <p className="text-[12px] text-[#57534E] flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {phaseLabel}
              </p>
              <p className="font-mono tabular-nums text-[26px] font-semibold text-[#14532D]">
                {alarm.time}
              </p>
            </div>
          </div>

          <p className="text-[14px] text-[#44403C] leading-relaxed flex items-start gap-2.5">
            <Volume2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.alarm.alertBody}</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onDismiss}
              className="flex-1 min-h-[48px] py-3 px-4 text-[15px] font-semibold text-white bg-[#14532D] rounded-xl hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {t.alarm.stopAlarm}
            </button>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onViewSchedule();
              }}
              className="min-h-[48px] py-3 px-4 text-[15px] font-medium text-[#1C1917] bg-[#F5F1E8] border border-[#D6CFC2] rounded-xl hover:bg-[#EBE6DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.alarm.viewSchedule}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
