import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Clock, MapPin, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { OrganizationInfo, PrayerTiming } from '../types.ts';
import {
  unlockAlarmAudio,
  type AlarmTriggerMode,
  type PrayerAlarmPrefs,
} from '../utils/prayerAlarm.ts';
import { MosqueMap } from './MosqueMap.tsx';

interface PrayerLocationSectionProps {
  organization: OrganizationInfo;
  prayerTimings: PrayerTiming[];
  mapsApiKey: string;
  alarmPrefs: PrayerAlarmPrefs;
  onUpdateAlarmPrefs: (next: PrayerAlarmPrefs) => void;
  onTestAlarm: () => void;
}

function computeNextPrayer(timings: PrayerTiming[]): {
  prayer: PrayerTiming | null;
  hrs: number;
  mins: number;
} {
  if (timings.length === 0) return { prayer: null, hrs: 0, mins: 0 };
  const now = new Date();
  const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const p of timings) {
    const [h, m] = p.iqamah.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) continue;
    const targetSecs = h * 3600 + m * 60;
    if (targetSecs > nowSecs) {
      const diff = targetSecs - nowSecs;
      return {
        prayer: p,
        hrs: Math.floor(diff / 3600),
        mins: Math.floor((diff % 3600) / 60),
      };
    }
  }

  const first = timings[0];
  const [h, m] = first.iqamah.split(':').map(Number);
  const targetSecs = h * 3600 + m * 60 + 24 * 3600;
  const diff = targetSecs - nowSecs;
  return {
    prayer: first,
    hrs: Math.floor(diff / 3600),
    mins: Math.floor((diff % 3600) / 60),
  };
}

export function PrayerLocationSection({
  organization,
  prayerTimings,
  mapsApiKey,
  alarmPrefs,
  onUpdateAlarmPrefs,
  onTestAlarm,
}: PrayerLocationSectionProps) {
  const { t, loc, prayerLabel } = useLanguage();
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((tk) => tk + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const nextInfo = computeNextPrayer(prayerTimings);
  const remainingText =
    nextInfo.hrs > 0
      ? `${nextInfo.hrs}h ${nextInfo.mins}m ${t.prayers.remaining}`
      : `${nextInfo.mins}m ${t.prayers.remaining}`;

  const handleToggleAlarm = () => {
    void unlockAlarmAudio();
    const nextEnabled = !alarmPrefs.enabled;
    if (nextEnabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      void Notification.requestPermission().catch(() => undefined);
    }
    onUpdateAlarmPrefs({ ...alarmPrefs, enabled: nextEnabled });
  };

  return (
    <div className="space-y-12 pb-16 pt-8">
      <div className="border-b border-[#E7E2D8] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
            {t.prayers.kicker}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            {t.prayers.title}
          </h1>
          <p className="mt-2 text-base text-[#57534E] max-w-2xl">
            {t.prayers.subtitle}
          </p>
        </div>

        {nextInfo.prayer && (
          <div className="bg-[#14532D] text-white rounded-xl px-6 py-4 shrink-0">
            <div className="flex items-center gap-2 text-xs text-white/80">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t.prayers.nextCongregation} ({prayerLabel(nextInfo.prayer)})
              </span>
            </div>
            <p className="mt-1 font-mono tabular-nums text-2xl font-semibold">
              {nextInfo.prayer.iqamah}
            </p>
            <p className="text-xs text-white/80 font-mono tabular-nums">{remainingText}</p>
          </div>
        )}
      </div>

      {/* Prayer Time Alarm Controls Bar */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
            {alarmPrefs.enabled ? (
              <BellRing className="w-5 h-5" aria-hidden="true" />
            ) : (
              <BellOff className="w-5 h-5 text-[#78716C]" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
              {t.alarm.alarmSettingsTitle}
            </h2>
            <p className="text-xs text-[#57534E]">
              {t.alarm.alarmSettingsDesc} · {t.alarm.enableSoundHint}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleAlarm}
            aria-pressed={alarmPrefs.enabled}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              alarmPrefs.enabled
                ? 'bg-[#14532D] text-white border-[#14532D] hover:bg-[#166534]'
                : 'bg-[#FBF9F5] text-[#44403C] border-[#E7E2D8] hover:bg-[#F1EDE5]'
            }`}
          >
            {alarmPrefs.enabled ? (
              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {alarmPrefs.enabled ? t.alarm.alarmOn : t.alarm.alarmOff}
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-[#57534E] bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-1.5">
            <span className="whitespace-nowrap">{t.alarm.triggerModeLabel}:</span>
            <select
              value={alarmPrefs.triggerMode}
              onChange={(e) => {
                void unlockAlarmAudio();
                onUpdateAlarmPrefs({
                  ...alarmPrefs,
                  triggerMode: e.target.value as AlarmTriggerMode,
                });
              }}
              className="bg-transparent font-medium text-[#1C1917] focus:outline-none cursor-pointer"
            >
              <option value="both">{t.alarm.bothMode}</option>
              <option value="adhan">{t.alarm.adhanOnly}</option>
              <option value="iqamah">{t.alarm.iqamahOnly}</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              void unlockAlarmAudio();
              onUpdateAlarmPrefs({ ...alarmPrefs, soundEnabled: !alarmPrefs.soundEnabled });
            }}
            aria-pressed={alarmPrefs.soundEnabled}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1917] bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg hover:bg-[#F1EDE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {alarmPrefs.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#78716C]" aria-hidden="true" />
            )}
            {alarmPrefs.soundEnabled ? t.alarm.soundOn : t.alarm.soundMuted}
          </button>

          <button
            type="button"
            onClick={() => {
              void unlockAlarmAudio();
              onTestAlarm();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#78350F] bg-[#FEF3C7]/60 border border-[#F59E0B]/40 rounded-lg hover:bg-[#FEF3C7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
            {t.alarm.testAlarmBtn}
          </button>
        </div>
      </div>

      {/* Prayer Timings Table */}
      <div className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#FBF9F5] border-b border-[#E7E2D8] text-xs uppercase tracking-wider text-[#57534E]">
              <tr>
                <th className="py-4 px-6 font-semibold">{t.prayers.prayerCol}</th>
                <th className="py-4 px-4 font-semibold">{t.prayers.adhanCol}</th>
                <th className="py-4 px-4 font-semibold">{t.prayers.iqamahCol}</th>
                <th className="py-4 px-4 font-semibold">{t.prayers.notesCol}</th>
                <th className="py-4 px-6 font-semibold text-right">{t.prayers.verifiedCol}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EDE5] text-sm">
              {prayerTimings.map((p) => {
                const isNext = nextInfo.prayer?.id === p.id;
                return (
                  <tr
                    key={p.id}
                    className={isNext ? 'bg-[#14532D]/[0.04]' : 'hover:bg-[#FBF9F5]'}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <span className="font-serif text-lg font-semibold text-[#1C1917]">
                          {prayerLabel(p)}
                        </span>
                        <span className="text-sm text-[#78716C]">{p.arabicName}</span>
                        {isNext && (
                          <span className="text-xs font-semibold text-[#14532D]">
                            {t.prayers.nextLabel}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums text-base text-[#44403C]">
                      {p.adhan}
                    </td>
                    <td className="py-4 px-4 font-mono tabular-nums text-base font-semibold text-[#14532D]">
                      {p.iqamah}
                    </td>
                    <td className="py-4 px-4 text-[#57534E]">{loc(p.id, 'notes', p.notes)}</td>
                    <td className="py-4 px-6 text-right font-mono tabular-nums text-xs text-[#78716C]">
                      {p.updatedAt}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3.5 bg-[#FBF9F5] border-t border-[#E7E2D8] text-xs text-[#57534E]">
          {t.prayers.imamVerifyNote}
        </div>
      </div>

      {/* Location & Google Maps Integration */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-[#14532D]">
            <MapPin className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.prayers.mosqueAddress}
            </h2>
          </div>

          <dl className="divide-y divide-[#F1EDE5] text-sm">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">{t.prayers.mosqueLabel}</dt>
              <dd className="font-medium text-[#1C1917] text-right">{organization.mosqueName}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">{t.prayers.areaLabel}</dt>
              <dd className="font-medium text-[#1C1917] text-right">{organization.location.area}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">{t.prayers.cityLabel}</dt>
              <dd className="font-medium text-[#1C1917] text-right">{organization.location.city}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">{t.prayers.stateLabel}</dt>
              <dd className="font-medium text-[#1C1917] text-right">{organization.location.state}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">{t.prayers.countryLabel}</dt>
              <dd className="font-medium text-[#1C1917] text-right">{organization.location.country}</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-8">
          <MosqueMap apiKey={mapsApiKey} organization={organization} />
        </div>
      </div>
    </div>
  );
}
