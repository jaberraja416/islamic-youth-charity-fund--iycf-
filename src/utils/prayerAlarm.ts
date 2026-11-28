import type { PrayerTiming } from '../types.ts';

export type AlarmTriggerMode = 'both' | 'adhan' | 'iqamah';

export interface PrayerAlarmPrefs {
  enabled: boolean;
  triggerMode: AlarmTriggerMode;
  soundEnabled: boolean;
}

export interface ActivePrayerAlarm {
  prayer: PrayerTiming;
  phase: 'adhan' | 'iqamah';
  time: string;
  key: string;
  isTest?: boolean;
}

const ALARM_PREFS_KEY = 'iycf_prayer_alarm_prefs';

const DEFAULT_PREFS: PrayerAlarmPrefs = {
  enabled: true,
  triggerMode: 'both',
  soundEnabled: true,
};

export function loadAlarmPrefs(): PrayerAlarmPrefs {
  try {
    const raw = window.localStorage.getItem(ALARM_PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<PrayerAlarmPrefs>;
    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      triggerMode:
        parsed.triggerMode === 'adhan' || parsed.triggerMode === 'iqamah' || parsed.triggerMode === 'both'
          ? parsed.triggerMode
          : 'both',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function saveAlarmPrefs(prefs: PrayerAlarmPrefs): void {
  try {
    window.localStorage.setItem(ALARM_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

let sharedAudioCtx: AudioContext | null = null;
let chimeIntervalId: number | null = null;
let chimeTimeoutId: number | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  return sharedAudioCtx;
}

export async function unlockAlarmAudio(): Promise<void> {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // browser autoplay policy may ignore until user gesture
    }
  }
}

function playSingleHarmonicChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }

  const now = ctx.currentTime;
  // Gentle harmonic ascending mosque call chime (D4 - F#4 - A4 - D5)
  const notes = [
    { freq: 293.66, start: 0.0, duration: 0.9 },
    { freq: 369.99, start: 0.35, duration: 0.9 },
    { freq: 440.0, start: 0.7, duration: 1.0 },
    { freq: 587.33, start: 1.1, duration: 1.5 },
  ];

  for (const n of notes) {
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(n.freq, now + n.start);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(n.freq * 2, now + n.start);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.15, now + n.start);

    gain.gain.setValueAtTime(0.0001, now + n.start);
    gain.gain.exponentialRampToValueAtTime(0.22, now + n.start + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.duration);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + n.start);
    harmonic.start(now + n.start);
    osc.stop(now + n.start + n.duration + 0.05);
    harmonic.stop(now + n.start + n.duration + 0.05);
  }
}

export function startPrayerAlarmSound(): void {
  stopPrayerAlarmSound();
  playSingleHarmonicChime();
  chimeIntervalId = window.setInterval(() => {
    playSingleHarmonicChime();
  }, 4200);
  // Auto-stop after 60 seconds so it never loops indefinitely
  chimeTimeoutId = window.setTimeout(() => {
    stopPrayerAlarmSound();
  }, 60000);
}

export function stopPrayerAlarmSound(): void {
  if (chimeIntervalId !== null) {
    window.clearInterval(chimeIntervalId);
    chimeIntervalId = null;
  }
  if (chimeTimeoutId !== null) {
    window.clearTimeout(chimeTimeoutId);
    chimeTimeoutId = null;
  }
}

export function playWafathNotificationTone(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => undefined);
  }
  const now = ctx.currentTime;
  const tones = [
    { freq: 440, start: 0, duration: 0.45 },
    { freq: 523.25, start: 0.25, duration: 0.65 },
  ];
  for (const t of tones) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(t.freq, now + t.start);
    gain.gain.setValueAtTime(0.0001, now + t.start);
    gain.gain.exponentialRampToValueAtTime(0.18, now + t.start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t.start + t.duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + t.start);
    osc.stop(now + t.start + t.duration + 0.04);
  }
}

function normalizeTimeHHMM(raw: string): string {
  const match = raw.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return '';
  const hh = String(Number(match[1])).padStart(2, '0');
  const mm = match[2];
  return `${hh}:${mm}`;
}

export function checkPrayerAlarmMatch(
  timings: PrayerTiming[],
  prefs: PrayerAlarmPrefs,
  triggeredKeys: Set<string>,
  now: Date = new Date()
): ActivePrayerAlarm | null {
  if (!prefs.enabled) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const currentHHMM = `${hh}:${mm}`;
  const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;

  for (const prayer of timings) {
    const adhanTime = normalizeTimeHHMM(prayer.adhan);
    const iqamahTime = normalizeTimeHHMM(prayer.iqamah);

    if (
      (prefs.triggerMode === 'both' || prefs.triggerMode === 'adhan') &&
      adhanTime === currentHHMM
    ) {
      const key = `${dateStamp}_${prayer.id}_adhan_${adhanTime}`;
      if (!triggeredKeys.has(key)) {
        return { prayer, phase: 'adhan', time: prayer.adhan, key };
      }
    }

    if (
      (prefs.triggerMode === 'both' || prefs.triggerMode === 'iqamah') &&
      iqamahTime === currentHHMM
    ) {
      const key = `${dateStamp}_${prayer.id}_iqamah_${iqamahTime}`;
      if (!triggeredKeys.has(key)) {
        return { prayer, phase: 'iqamah', time: prayer.iqamah, key };
      }
    }
  }

  return null;
}
