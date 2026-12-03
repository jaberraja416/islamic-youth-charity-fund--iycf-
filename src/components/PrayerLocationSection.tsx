import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Calendar, Clock, MapPin, Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { OrganizationInfo, PrayerTiming } from '../types.ts';
import type { AlarmTriggerMode, PrayerAlarmPrefs } from '../utils/prayerAlarm.ts';
import { unlockAlarmAudio } from '../utils/prayerAlarm.ts';
import { MosqueMap } from './MosqueMap.tsx';
import { Button, Card, SectionHeader } from './ui/Primitives.tsx';

interface PrayerLocationSectionProps {
  organization: OrganizationInfo;
  prayerTimings: PrayerTiming[];
  mapsApiKey: string;
  alarmPrefs: PrayerAlarmPrefs;
  onUpdateAlarmPrefs: (prefs: PrayerAlarmPrefs) => void;
  onTestAlarm: () => void;
}

function getPrayerClockInfo(timings: PrayerTiming[]): {
  currentPrayer: PrayerTiming | null;
  nextPrayer: PrayerTiming | null;
  countdownClock: string;
  remainingText: string;
} {
  if (timings.length === 0) {
    return { currentPrayer: null, nextPrayer: null, countdownClock: '00:00:00', remainingText: '' };
  }
  const now = new Date();
  const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  let nextIdx = -1;
  let diffSecs = 0;

  for (let i = 0; i < timings.length; i += 1) {
    const [h, m] = timings[i].iqamah.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) continue;
    const targetSecs = h * 3600 + m * 60;
    if (targetSecs > nowSecs) {
      nextIdx = i;
      diffSecs = targetSecs - nowSecs;
      break;
    }
  }

  if (nextIdx === -1) {
    nextIdx = 0;
    const [h, m] = timings[0].iqamah.split(':').map(Number);
    diffSecs = h * 3600 + m * 60 + 24 * 3600 - nowSecs;
  }

  const currentIdx = (nextIdx - 1 + timings.length) % timings.length;
  const hrs = Math.floor(diffSecs / 3600);
  const mins = Math.floor((diffSecs % 3600) / 60);
  const secs = diffSecs % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    currentPrayer: timings[currentIdx] ?? null,
    nextPrayer: timings[nextIdx] ?? null,
    countdownClock: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
    remainingText: hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`,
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
  const { t, lang, prayerLabel } = useLanguage();
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((tk) => tk + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const { currentPrayer, nextPrayer, countdownClock, remainingText } =
    getPrayerClockInfo(prayerTimings);

  const todayDisplay = new Date().toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleToggleAlarm = () => {
    void unlockAlarmAudio();
    const nextEnabled = !alarmPrefs.enabled;
    if (nextEnabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      void Notification.requestPermission().catch(() => undefined);
    }
    onUpdateAlarmPrefs({ ...alarmPrefs, enabled: nextEnabled });
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-8 pt-2">
      <div className="space-y-4">
        <SectionHeader
          as="h1"
          kicker={t.prayers.kicker}
          title={t.prayers.title}
          subtitle={t.prayers.subtitle}
        />

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] sm:text-[14px] text-[#44403C]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
            {todayDisplay}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
            {organization.location.area}, {organization.location.city}
          </span>
        </div>

        {/* Current vs Next Prayer Prominent Highlight Cards */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          {nextPrayer && (
            <Card
              variant="highlight"
              padding="md"
              className="md:col-span-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-[12px] uppercase tracking-wider text-white/80 font-semibold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.prayers.nextLabel}
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-serif text-[26px] sm:text-[30px] font-semibold text-white">
                    {prayerLabel(nextPrayer)}
                  </span>
                  <span className="text-[15px] text-white/80">{nextPrayer.arabicName}</span>
                </div>
                <p className="mt-1 text-[14px] text-white/85 font-mono tabular-nums">
                  {t.prayers.adhanCol}: {nextPrayer.adhan} · {t.prayers.iqamahCol}:{' '}
                  <strong className="text-white">{nextPrayer.iqamah}</strong>
                </p>
              </div>
              <div className="sm:text-right border-t sm:border-t-0 sm:border-l border-white/15 pt-3 sm:pt-0 sm:pl-5 shrink-0">
                <p className="text-[12px] uppercase tracking-wider text-white/75">
                  {t.prayers.remaining}
                </p>
                <p className="font-mono tabular-nums text-[28px] sm:text-[32px] font-semibold text-white leading-tight mt-0.5">
                  {countdownClock}
                </p>
                <p className="text-[12px] text-white/80">{remainingText}</p>
              </div>
            </Card>
          )}

          {currentPrayer && (
            <Card variant="tinted" padding="md" className="md:col-span-5 flex flex-col justify-between">
              <div>
                <p className="text-[12px] uppercase tracking-wider text-[#14532D] font-semibold">
                  {t.prayers.currentLabel}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <span className="font-serif text-[22px] sm:text-[24px] font-semibold text-[#1C1917]">
                    {prayerLabel(currentPrayer)}
                  </span>
                  <span className="text-[15px] text-[#57534E]">{currentPrayer.arabicName}</span>
                </div>
              </div>
              <p className="mt-3 text-[14px] text-[#44403C] font-mono tabular-nums">
                {t.prayers.adhanCol}: {currentPrayer.adhan} · {t.prayers.iqamahCol}:{' '}
                <strong className="text-[#14532D]">{currentPrayer.iqamah}</strong>
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* App-Native Tap-List Prayer Schedule */}
      <Card padding="none" className="overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 bg-[#FBF9F5] border-b border-[#E5DFD3] flex items-center justify-between text-[12px] font-semibold uppercase tracking-wider text-[#57534E]">
          <span>{t.prayers.prayerCol}</span>
          <span>
            {t.prayers.adhanCol} / {t.prayers.iqamahCol}
          </span>
        </div>

        <div className="divide-y divide-[#EFECE4]">
          {prayerTimings.map((p) => {
            const isNext = nextPrayer?.id === p.id;
            const isCurrent = currentPrayer?.id === p.id && !isNext;
            return (
              <div
                key={p.id}
                className={`px-4 sm:px-5 py-4 min-h-[68px] flex items-center justify-between gap-4 ${
                  isNext ? 'bg-[#14532D]/[0.07]' : isCurrent ? 'bg-[#F5F1E8]/70' : 'bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif text-[19px] font-semibold text-[#1C1917]">
                      {prayerLabel(p)}
                    </span>
                    <span className="text-[14px] text-[#57534E]">{p.arabicName}</span>
                    {isNext && (
                      <span className="text-[12px] font-semibold text-[#14532D]">
                        · {t.prayers.nextLabel}
                      </span>
                    )}
                    {isCurrent && (
                      <span className="text-[12px] font-semibold text-[#78350F]">
                        · {t.prayers.currentLabel}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] text-[#57534E] leading-snug">
                    {p.notes}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono tabular-nums text-[20px] font-semibold text-[#14532D]">
                    {p.iqamah}
                  </p>
                  <p className="text-[12px] font-mono tabular-nums text-[#57534E]">
                    {t.prayers.adhanCol}: {p.adhan}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Prayer Alarm Controls */}
      <Card
        variant="tinted"
        padding="md"
        className="flex flex-col lg:flex-row lg:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-white border border-[#E5DFD3] flex items-center justify-center shrink-0 text-[#14532D]">
            {alarmPrefs.enabled ? (
              <BellRing className="w-5 h-5" aria-hidden="true" />
            ) : (
              <BellOff className="w-5 h-5 text-[#57534E]" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="font-serif text-[19px] font-semibold text-[#1C1917]">
              {t.alarm.alarmSettingsTitle}
            </h2>
            <p className="text-[14px] text-[#57534E] leading-snug">
              {t.alarm.alarmSettingsDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
          <Button
            variant={alarmPrefs.enabled ? 'primary' : 'secondary'}
            onClick={handleToggleAlarm}
            aria-pressed={alarmPrefs.enabled}
          >
            {alarmPrefs.enabled ? (
              <Bell className="w-4 h-4" aria-hidden="true" />
            ) : (
              <BellOff className="w-4 h-4" aria-hidden="true" />
            )}
            {alarmPrefs.enabled ? t.alarm.alarmOn : t.alarm.alarmOff}
          </Button>

          <Button
            variant="secondary"
            onClick={() => {
              void unlockAlarmAudio();
              onUpdateAlarmPrefs({ ...alarmPrefs, soundEnabled: !alarmPrefs.soundEnabled });
            }}
            aria-pressed={alarmPrefs.soundEnabled}
          >
            {alarmPrefs.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
            )}
            {alarmPrefs.soundEnabled ? t.alarm.soundOn : t.alarm.soundMuted}
          </Button>

          <label className="col-span-2 sm:col-span-1 inline-flex items-center justify-between gap-2 min-h-[46px] text-[14px] text-[#44403C] bg-[#FBF9F5] border border-[#D6CFC2] rounded-xl px-3.5">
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
              className="bg-transparent font-semibold text-[#1C1917] focus:outline-none cursor-pointer"
            >
              <option value="both">{t.alarm.bothMode}</option>
              <option value="adhan">{t.alarm.adhanOnly}</option>
              <option value="iqamah">{t.alarm.iqamahOnly}</option>
            </select>
          </label>

          <Button
            variant="outline"
            className="col-span-2 sm:col-span-1"
            onClick={() => {
              void unlockAlarmAudio();
              onTestAlarm();
            }}
          >
            <BellRing className="w-4 h-4" aria-hidden="true" />
            {t.alarm.testAlarmBtn}
          </Button>
        </div>
      </Card>

      {/* Location & Google Maps Integration */}
      <div id="mosque-contact" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start scroll-mt-16">
        <Card padding="md" className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2 text-[#14532D]">
            <MapPin className="w-5 h-5" aria-hidden="true" />
            <h2 className="font-serif text-[20px] font-semibold text-[#1C1917]">
              {t.prayers.mosqueAddress}
            </h2>
          </div>

          <dl className="divide-y divide-[#F1EDE5] text-[14px]">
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
              <dd className="font-medium text-[#1C1917] text-right">
                {organization.location.country}
              </dd>
            </div>
          </dl>
        </Card>

        <div className="lg:col-span-8">
          <MosqueMap apiKey={mapsApiKey} organization={organization} />
        </div>
      </div>
    </div>
  );
}
