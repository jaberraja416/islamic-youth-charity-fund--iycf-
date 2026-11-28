import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  Globe,
  Heart,
  Home,
  Menu,
  PlaySquare,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { AboutSection } from './components/AboutSection.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { BayanSection, BayanVideoModal } from './components/BayanSection.tsx';
import { CommunitySection } from './components/CommunitySection.tsx';
import { FinanceAndCharitySection } from './components/FinanceAndCharitySection.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { PrayerAlarmModal } from './components/PrayerAlarmModal.tsx';
import { PrayerLocationSection } from './components/PrayerLocationSection.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { WafathAlertModal } from './components/WafathAlertModal.tsx';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext.tsx';
import type {
  BayanVideo,
  BootstrapPayload,
  Contribution,
  SectionKey,
  WafathAnnouncement,
} from './types.ts';
import {
  checkPrayerAlarmMatch,
  loadAlarmPrefs,
  playWafathNotificationTone,
  saveAlarmPrefs,
  startPrayerAlarmSound,
  stopPrayerAlarmSound,
  unlockAlarmAudio,
  type ActivePrayerAlarm,
  type PrayerAlarmPrefs,
} from './utils/prayerAlarm.ts';

const WAFATH_ACK_STORAGE_KEY = 'iycf_ack_wafath_keys';
const INITIAL_DEMO_WAFATH_KEY = 'wafath-demo-1:2026-11-26T08:30:00Z';

function loadAckWafathKeys(): Set<string> {
  try {
    const raw = window.localStorage.getItem(WAFATH_ACK_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    const set = new Set(Array.isArray(parsed) ? parsed : []);
    set.add(INITIAL_DEMO_WAFATH_KEY);
    return set;
  } catch {
    return new Set([INITIAL_DEMO_WAFATH_KEY]);
  }
}

function saveAckWafathKey(key: string): void {
  try {
    const existing = loadAckWafathKeys();
    existing.add(key);
    window.localStorage.setItem(WAFATH_ACK_STORAGE_KEY, JSON.stringify([...existing].slice(-50)));
  } catch {
    // ignore storage errors
  }
}

function PortalShell() {
  const { lang, setLang, t, orgLocalized, prayerLabel } = useLanguage();
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [section, setSection] = useState<SectionKey>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<BayanVideo | null>(null);
  const [preselectedProjectId, setPreselectedProjectId] = useState('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [alarmPrefs, setAlarmPrefs] = useState<PrayerAlarmPrefs>(() => loadAlarmPrefs());
  const [activeAlarm, setActiveAlarm] = useState<ActivePrayerAlarm | null>(null);
  const [activeWafathAlert, setActiveWafathAlert] = useState<WafathAnnouncement | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const triggeredAlarmKeysRef = useRef<Set<string>>(new Set());
  const triggeredWafathKeysRef = useRef<Set<string>>(new Set());

  const fetchBootstrap = useCallback(async (overrideToken?: string | null) => {
    const activeToken = overrideToken !== undefined ? overrideToken : adminToken;
    try {
      const res = await fetch('/api/bootstrap', {
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
      });
      if (!res.ok) throw new Error('Unable to load IYCF community data.');
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
      setLoadError(null);
      if (payload.auth.isAuthenticated && payload.wafathAnnouncements.length > 0) {
        const ackKeys = loadAckWafathKeys();
        const latest = payload.wafathAnnouncements[0];
        const latestKey = `${latest.id}:${latest.postedAt}`;
        if (!ackKeys.has(latestKey) && !triggeredWafathKeysRef.current.has(latestKey)) {
          triggeredWafathKeysRef.current.add(latestKey);
          setActiveWafathAlert(latest);
        }
      }
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, [adminToken]);

  useEffect(() => {
    void fetchBootstrap();
  }, [fetchBootstrap]);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const handleUpdateAlarmPrefs = useCallback((next: PrayerAlarmPrefs) => {
    setAlarmPrefs(next);
    saveAlarmPrefs(next);
    if (!next.enabled) {
      stopPrayerAlarmSound();
    }
  }, []);

  const triggerPrayerAlarm = useCallback(
    (alarm: ActivePrayerAlarm) => {
      stopPrayerAlarmSound();
      setActiveAlarm(alarm);
      if (alarmPrefs.soundEnabled) {
        startPrayerAlarmSound();
      }
      if (
        !alarm.isTest &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        try {
          const phaseText = alarm.phase === 'adhan' ? t.prayers.adhanCol : t.prayers.iqamahCol;
          new Notification(`${prayerLabel(alarm.prayer)} · ${phaseText} (${alarm.time})`, {
            body: t.mosqueName,
          });
        } catch {
          // ignore notification blocks inside embedded frames
        }
      }
    },
    [alarmPrefs.soundEnabled, prayerLabel, t.mosqueName, t.prayers.adhanCol, t.prayers.iqamahCol]
  );

  const handleDismissAlarm = useCallback(() => {
    stopPrayerAlarmSound();
    setActiveAlarm(null);
  }, []);

  const isLoggedIn = Boolean(data?.auth.isAuthenticated && adminToken);

  useEffect(() => {
    if (!isLoggedIn || !data || !alarmPrefs.enabled) return;
    const checkNow = () => {
      const match = checkPrayerAlarmMatch(
        data.prayerTimings,
        alarmPrefs,
        triggeredAlarmKeysRef.current
      );
      if (match) {
        triggeredAlarmKeysRef.current.add(match.key);
        triggerPrayerAlarm(match);
      }
    };
    checkNow();
    const id = window.setInterval(checkNow, 5000);
    return () => window.clearInterval(id);
  }, [isLoggedIn, data, alarmPrefs, triggerPrayerAlarm]);

  const showSystemWafathNotification = useCallback(
    async (wafath: WafathAnnouncement) => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const title = `${t.wafath.kicker}: ${wafath.deceasedName}`;
      const body = `${t.wafath.janazahLabel}: ${wafath.janazahDate} · ${wafath.janazahTime} · ${wafath.area}`;
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: wafath.id,
          });
          return;
        }
      } catch {
        // fallback to window Notification
      }
      try {
        new Notification(title, {
          body,
          icon: '/pwa-192x192.png',
          tag: wafath.id,
        });
      } catch {
        // ignore embedded frame notification restrictions
      }
    },
    [t.wafath.janazahLabel, t.wafath.kicker]
  );

  const requestPushPermission = useCallback(async () => {
    void unlockAlarmAudio();
    if (typeof Notification === 'undefined') return;
    try {
      const result = await Notification.requestPermission();
      setNotificationPermission(result);
    } catch {
      // ignore permission errors inside unsupported webviews
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !adminToken) return;
    const es = new EventSource(`/api/notifications/stream?token=${encodeURIComponent(adminToken)}`);

    const triggerPopNotification = (wafath: WafathAnnouncement) => {
      const key = `${wafath.id}:${wafath.postedAt}`;
      if (triggeredWafathKeysRef.current.has(key)) return;
      triggeredWafathKeysRef.current.add(key);
      setActiveWafathAlert(wafath);
      if (alarmPrefs.soundEnabled) {
        playWafathNotificationTone();
      }
      void showSystemWafathNotification(wafath);
    };

    es.addEventListener('wafath:posted', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data) as { wafath?: WafathAnnouncement };
        const wafath = parsed.wafath;
        if (!wafath) return;
        setData((prev) => {
          if (!prev) return prev;
          const exists = prev.wafathAnnouncements.some((w) => w.id === wafath.id);
          return exists
            ? prev
            : {
                ...prev,
                wafathAnnouncements: [wafath, ...prev.wafathAnnouncements],
              };
        });
        triggerPopNotification(wafath);
      } catch {
        // ignore malformed SSE event
      }
    });

    es.addEventListener('wafath:updated', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data) as {
          wafath?: WafathAnnouncement;
          pushAlert?: boolean;
        };
        const wafath = parsed.wafath;
        if (!wafath) return;
        setData((prev) =>
          prev
            ? {
                ...prev,
                wafathAnnouncements: prev.wafathAnnouncements.map((w) =>
                  w.id === wafath.id ? wafath : w
                ),
              }
            : prev
        );
        if (parsed.pushAlert !== false) {
          triggerPopNotification(wafath);
        }
      } catch {
        // ignore malformed SSE event
      }
    });

    es.addEventListener('wafath:deleted', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent).data) as { id?: string };
        if (!parsed.id) return;
        setData((prev) =>
          prev
            ? {
                ...prev,
                wafathAnnouncements: prev.wafathAnnouncements.filter((w) => w.id !== parsed.id),
              }
            : prev
        );
        setActiveWafathAlert((prev) => (prev && prev.id === parsed.id ? null : prev));
      } catch {
        // ignore malformed SSE event
      }
    });

    return () => {
      es.close();
    };
  }, [isLoggedIn, adminToken, alarmPrefs.soundEnabled, showSystemWafathNotification]);

  useEffect(() => {
    return () => stopPrayerAlarmSound();
  }, []);

  const navigate = (target: SectionKey) => {
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLikeVideo = async (videoId: string) => {
    const res = await fetch(`/api/bayan/${videoId}/like`, {
      method: 'POST',
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    });
    if (!res.ok) return;
    const updated = (await res.json()) as BayanVideo;
    setData((prev) =>
      prev
        ? {
            ...prev,
            bayanVideos: prev.bayanVideos.map((v) => (v.id === updated.id ? updated : v)),
          }
        : prev
    );
    setSelectedVideo((prev) => (prev && prev.id === updated.id ? updated : prev));
  };

  const handleSubmitContribution = async (payload: {
    donorName: string;
    donorPhone: string;
    projectId: string;
    amount: number;
    paymentMethod: 'UPI' | 'Bank Transfer' | 'Cash';
    referenceCode: string;
    note: string;
  }): Promise<Contribution> => {
    const res = await fetch('/api/contributions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
      },
      body: JSON.stringify(payload),
    });
    const body = await res.json();
    if (!res.ok) {
      throw new Error(body.error || 'Could not record contribution.');
    }
    await fetchBootstrap();
    return body as Contribution;
  };

  const mapsApiKey =
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || data?.mapsApiKey || '';

  const navItems: { id: SectionKey; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'bayan', label: t.nav.bayan },
    { id: 'prayers', label: t.nav.prayers },
    { id: 'finance', label: t.nav.transparency },
    { id: 'members', label: t.nav.community },
  ];

  const isCommunityActive =
    section === 'members' || section === 'leadership' || section === 'sponsors' || section === 'about';
  const isFinanceActive = section === 'finance' || section === 'contributions';
  const localizedOrg = data ? orgLocalized(data.organization) : null;

  const languageSwitcher = (
    <div
      className="flex items-center gap-2 shrink-0"
      role="group"
      aria-label={t.languageLabel}
    >
      <Globe className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
      <span className="text-[#57534E] hidden sm:inline">{t.languageLabel}:</span>
      <div className="flex items-center gap-1 p-0.5 bg-[#F1EDE5] rounded-lg">
        <button
          type="button"
          onClick={() => setLang('en')}
          aria-pressed={lang === 'en'}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            lang === 'en'
              ? 'bg-white text-[#1C1917] shadow-sm'
              : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          English
        </button>
        <button
          type="button"
          onClick={() => setLang('ta')}
          aria-pressed={lang === 'ta'}
          className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            lang === 'ta'
              ? 'bg-white text-[#1C1917] shadow-sm'
              : 'text-[#57534E] hover:text-[#1C1917]'
          }`}
        >
          தமிழ்
        </button>
      </div>
    </div>
  );

  const handleAuthSuccess = async (newToken: string) => {
    setAdminToken(newToken);
    await fetchBootstrap(newToken);
    setSection('home');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    stopPrayerAlarmSound();
    setActiveAlarm(null);
    setActiveWafathAlert(null);
    setSelectedVideo(null);
    setMobileMenuOpen(false);
    setAdminToken(null);
    setSection('home');
    void fetchBootstrap(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
        <div className="flex-1 flex items-center justify-center px-4 text-sm text-[#57534E]">
          {t.common.loading}
        </div>
      </div>
    );
  }

  if (loadError || !data || !localizedOrg) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
        <div className="flex-1 flex flex-col items-center justify-center px-4 space-y-4 text-center">
          <p className="text-sm text-[#991B1B]">{loadError || t.common.loadError}</p>
          <button
            type="button"
            onClick={() => void fetchBootstrap()}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg cursor-pointer"
          >
            {t.common.retry}
          </button>
        </div>
      </div>
    );
  }

  // Initial Login Gate: show ONLY the 3-role Login screen before signing in
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
        <OfflineIndicator />
        <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E7E2D8]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 md:h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-serif text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0">
                {t.brandShort}
              </span>
              <span className="hidden sm:inline text-xs text-[#57534E] truncate">
                {t.mosqueName}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs shrink-0">
              <PWAInstallButton compact />
              {languageSwitcher}
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8">
          <div className="max-w-xl mx-auto text-center space-y-2 pt-2">
            <p className="text-[11px] font-medium text-[#57534E]">{t.admin.demoModeBadge}</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#14532D]">
              {t.orgName}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917]">
              {t.mosqueName}
            </h2>
            <p className="text-xs text-[#57534E]">{t.locationLine}</p>
            <p className="text-sm text-[#44403C] pt-1">{t.admin.loginGateNotice}</p>
          </div>

          <AdminDashboard
            key="login-gate"
            auth={data.auth}
            token={adminToken}
            organization={data.organization}
            prayerTimings={data.prayerTimings}
            bayanVideos={data.bayanVideos}
            achievements={data.achievements}
            charityProjects={data.charityProjects}
            contributions={data.contributions}
            transactions={data.transactions}
            auditLogs={data.auditLogs}
            members={data.members}
            leadership={data.leadership}
            announcements={data.announcements}
            wafathAnnouncements={data.wafathAnnouncements}
            advertisements={data.advertisements}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onRefresh={() => fetchBootstrap()}
            onNavigate={navigate}
          />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917] pb-16 md:pb-0">
      <OfflineIndicator />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E7E2D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-serif text-xl font-bold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.brandShort}
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]">
            {navItems.map((item) => {
              const active =
                section === item.id ||
                (item.id === 'finance' && isFinanceActive) ||
                (item.id === 'members' && isCommunityActive);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#14532D] border-[#14532D] font-semibold'
                      : 'border-transparent hover:text-[#1C1917]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('contributions')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.contribute}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg text-[#1C1917] hover:bg-[#F1EDE5] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E7E2D8] bg-white px-4 py-4 space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['home', t.nav.home],
                  ['bayan', t.nav.bayan],
                  ['prayers', t.nav.prayers],
                  ['about', t.nav.about],
                  ['contributions', t.nav.contributions],
                  ['finance', t.nav.finance],
                  ['members', t.nav.members],
                  ['leadership', t.nav.leadership],
                  ['sponsors', t.nav.sponsors],
                  ['admin', t.nav.admin],
                ] as [SectionKey, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => navigate(key)}
                  className={`px-3 py-2.5 text-left rounded-lg font-medium cursor-pointer ${
                    section === key
                      ? 'bg-[#14532D]/10 text-[#14532D]'
                      : 'text-[#44403C] hover:bg-[#F7F4EE]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Workspace Utility Bar (Alarm status, Login Portal & Language Switcher) */}
        <div className="pt-4 pb-2 border-b border-[#E7E2D8]/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#57534E] truncate max-w-full sm:max-w-lg">
            {`${localizedOrg.mosqueName} · ${localizedOrg.location.city}`}
          </span>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <PWAInstallButton />

            {typeof Notification !== 'undefined' && (
              <button
                type="button"
                onClick={() => void requestPushPermission()}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  notificationPermission === 'granted'
                    ? 'bg-[#14532D]/10 text-[#14532D] border-[#14532D]/30 font-medium'
                    : notificationPermission === 'denied'
                      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                      : 'bg-white text-[#1C1917] border-[#E7E2D8] hover:bg-[#F7F4EE]'
                }`}
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {notificationPermission === 'granted'
                    ? t.pwa.pushActive
                    : notificationPermission === 'denied'
                      ? t.pwa.pushDenied
                      : t.pwa.enablePush}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                void unlockAlarmAudio();
                handleUpdateAlarmPrefs({ ...alarmPrefs, enabled: !alarmPrefs.enabled });
              }}
              aria-pressed={alarmPrefs.enabled}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                alarmPrefs.enabled
                  ? 'bg-[#14532D]/10 text-[#14532D] border-[#14532D]/30 font-medium'
                  : 'bg-[#F1EDE5] text-[#57534E] border-[#E7E2D8]'
              }`}
            >
              {alarmPrefs.enabled ? (
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <BellOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{alarmPrefs.enabled ? t.alarm.alarmOn : t.alarm.alarmOff}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer bg-[#14532D] text-white border-[#14532D] font-medium"
            >
              <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{data.auth.userName || t.nav.portal}</span>
            </button>

            {languageSwitcher}
          </div>
        </div>

        {section === 'home' && (
          <HomeDashboard
            organization={localizedOrg}
            prayerTimings={data.prayerTimings}
            bayanVideos={data.bayanVideos}
            transactions={data.transactions}
            announcements={data.announcements}
            wafathAnnouncements={data.wafathAnnouncements}
            leadership={data.leadership}
            charityProjects={data.charityProjects}
            advertisements={data.advertisements}
            onNavigate={navigate}
            onWatchBayan={(v) => setSelectedVideo(v)}
            onSelectDonationProject={(id) => setPreselectedProjectId(id)}
            onOpenWafath={(w) => setActiveWafathAlert(w)}
          />
        )}

        {section === 'bayan' && (
          <BayanSection
            videos={data.bayanVideos}
            selectedVideo={selectedVideo}
            onSelectVideo={setSelectedVideo}
            onLikeVideo={handleLikeVideo}
          />
        )}

        {section === 'prayers' && (
          <PrayerLocationSection
            organization={localizedOrg}
            prayerTimings={data.prayerTimings}
            mapsApiKey={mapsApiKey}
            alarmPrefs={alarmPrefs}
            onUpdateAlarmPrefs={handleUpdateAlarmPrefs}
            onTestAlarm={() => {
              const samplePrayer = data.prayerTimings[0];
              if (!samplePrayer) return;
              triggerPrayerAlarm({
                prayer: samplePrayer,
                phase: alarmPrefs.triggerMode === 'iqamah' ? 'iqamah' : 'adhan',
                time:
                  alarmPrefs.triggerMode === 'iqamah'
                    ? samplePrayer.iqamah
                    : samplePrayer.adhan,
                key: `test_${Date.now()}`,
                isTest: true,
              });
            }}
          />
        )}

        {section === 'about' && (
          <AboutSection
            organization={localizedOrg}
            achievements={data.achievements}
            onNavigate={navigate}
          />
        )}

        {(section === 'contributions' || section === 'finance') && (
          <FinanceAndCharitySection
            mode={section}
            onModeChange={(nextMode) => navigate(nextMode)}
            organization={localizedOrg}
            charityProjects={data.charityProjects}
            contributions={data.contributions}
            transactions={data.transactions}
            auditLogs={data.auditLogs}
            preselectedProjectId={preselectedProjectId}
            onSubmitContribution={handleSubmitContribution}
          />
        )}

        {(section === 'members' || section === 'leadership' || section === 'sponsors') && (
          <CommunitySection
            activeTab={section}
            onTabChange={(nextTab) => navigate(nextTab)}
            members={data.members}
            leadership={data.leadership}
            advertisements={data.advertisements}
            isAdmin={data.auth.role === 'admin' || data.auth.role === 'pst'}
            onOpenAdmin={() => navigate('admin')}
          />
        )}

        {section === 'admin' && (
          <AdminDashboard
            key="authed-portal"
            auth={data.auth}
            token={adminToken}
            organization={data.organization}
            prayerTimings={data.prayerTimings}
            bayanVideos={data.bayanVideos}
            achievements={data.achievements}
            charityProjects={data.charityProjects}
            contributions={data.contributions}
            transactions={data.transactions}
            auditLogs={data.auditLogs}
            members={data.members}
            leadership={data.leadership}
            announcements={data.announcements}
            wafathAnnouncements={data.wafathAnnouncements}
            advertisements={data.advertisements}
            onAuthSuccess={handleAuthSuccess}
            onLogout={handleLogout}
            onRefresh={() => fetchBootstrap()}
            onNavigate={navigate}
          />
        )}

        {section === 'home' && selectedVideo && (
          <BayanVideoModal
            video={selectedVideo}
            onClose={() => setSelectedVideo(null)}
            onLike={handleLikeVideo}
          />
        )}

        {activeAlarm && (
          <PrayerAlarmModal
            alarm={activeAlarm}
            mosqueName={localizedOrg.mosqueName}
            onDismiss={handleDismissAlarm}
            onViewSchedule={() => navigate('prayers')}
          />
        )}

        {activeWafathAlert && (
          <WafathAlertModal
            wafath={activeWafathAlert}
            mosqueName={localizedOrg.mosqueName}
            onDismiss={() => {
              saveAckWafathKey(`${activeWafathAlert.id}:${activeWafathAlert.postedAt}`);
              setActiveWafathAlert(null);
            }}
          />
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[#E7E2D8] bg-[#F7F4EE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-2">
            <p className="font-serif text-lg font-semibold text-[#1C1917]">{t.orgName}</p>
            <p className="text-sm text-[#44403C]">
              {t.mosqueName} · {t.locationLine}
            </p>
            <p className="text-xs text-[#78716C] italic pt-1">{t.footer.quote}</p>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            {(
              [
                ['home', t.nav.home],
                ['bayan', t.nav.bayan],
                ['prayers', t.nav.prayers],
                ['about', t.nav.about],
                ['contributions', t.nav.contributions],
                ['finance', t.nav.finance],
                ['members', t.nav.members],
                ['leadership', t.nav.leadership],
                ['sponsors', t.nav.sponsors],
                ['admin', t.nav.admin],
              ] as [SectionKey, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => navigate(key)}
                className="text-left text-[#44403C] hover:text-[#14532D] hover:underline cursor-pointer"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </footer>

      {/* Mobile App Bottom Tab Navigation (Thumb Zone) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-[#E7E2D8] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 items-center h-15">
          {(
            [
              { id: 'home', label: t.nav.home, icon: Home },
              { id: 'prayers', label: t.nav.prayers, icon: Clock },
              { id: 'bayan', label: t.nav.bayan, icon: PlaySquare },
              { id: 'contributions', label: t.nav.contribute, icon: Heart },
              { id: 'admin', label: t.nav.portal, icon: ShieldCheck },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive =
              section === item.id ||
              (item.id === 'contributions' && (section === 'contributions' || section === 'finance'));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#14532D]' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span className="text-[10px] font-medium tracking-tight truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <PortalShell />
    </LanguageProvider>
  );
}
