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
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="prayer-alarm-title"
    >
      <div className="bg-white border border-[#E7E2D8] rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="bg-[#14532D] text-white px-6 py-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-widest text-white/80 font-medium">
                {alarm.isTest ? t.alarm.testAlertTag : t.alarm.liveAlertTag}
              </p>
              <h2 id="prayer-alarm-title" className="font-serif text-2xl font-semibold mt-0.5">
                {prayerLabel(alarm.prayer)} · {phaseLabel}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.alarm.stopAlarm}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg px-4 py-3">
            <div>
              <p className="text-xs text-[#57534E]">{alarm.prayer.arabicName}</p>
              <p className="text-sm font-medium text-[#1C1917] mt-0.5">{mosqueName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#57534E] flex items-center justify-end gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {phaseLabel}
              </p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#14532D]">
                {alarm.time}
              </p>
            </div>
          </div>

          <p className="text-sm text-[#44403C] leading-relaxed flex items-start gap-2.5">
            <Volume2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.alarm.alertBody}</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onDismiss}
              className="flex-1 py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
            >
              {t.alarm.stopAlarm}
            </button>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onViewSchedule();
              }}
              className="py-2.5 px-4 text-sm font-medium text-[#1C1917] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EBE6DF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.alarm.viewSchedule}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
