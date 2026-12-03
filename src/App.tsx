import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  Globe,
  Heart,
  Home,
  Info,
  LayoutGrid,
  MapPin,
  Megaphone,
  PlaySquare,
  RefreshCw,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { OfflineIndicator } from './components/OfflineIndicator.tsx';
import { PWAInstallButton } from './components/PWAInstallButton.tsx';
import { BrandMark, Button, SkeletonBlock } from './components/ui/Primitives.tsx';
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

const AboutSection = lazy(() =>
  import('./components/AboutSection.tsx').then((m) => ({ default: m.AboutSection }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard.tsx').then((m) => ({ default: m.AdminDashboard }))
);
const AuthPortal = lazy(() =>
  import('./components/AuthPortal.tsx').then((m) => ({ default: m.AuthPortal }))
);
const BayanSection = lazy(() =>
  import('./components/BayanSection.tsx').then((m) => ({ default: m.BayanSection }))
);
const BayanVideoModal = lazy(() =>
  import('./components/BayanSection.tsx').then((m) => ({ default: m.BayanVideoModal }))
);
const CommunitySection = lazy(() =>
  import('./components/CommunitySection.tsx').then((m) => ({ default: m.CommunitySection }))
);
const FinanceAndCharitySection = lazy(() =>
  import('./components/FinanceAndCharitySection.tsx').then((m) => ({
    default: m.FinanceAndCharitySection,
  }))
);
const PrayerLocationSection = lazy(() =>
  import('./components/PrayerLocationSection.tsx').then((m) => ({
    default: m.PrayerLocationSection,
  }))
);
const PrayerAlarmModal = lazy(() =>
  import('./components/PrayerAlarmModal.tsx').then((m) => ({ default: m.PrayerAlarmModal }))
);
const WafathAlertModal = lazy(() =>
  import('./components/WafathAlertModal.tsx').then((m) => ({ default: m.WafathAlertModal }))
);

const WAFATH_ACK_STORAGE_KEY = 'iycf_ack_wafath_keys';
const INITIAL_DEMO_WAFATH_KEY = 'wafath-demo-1:2026-11-26T08:30:00Z';
const BOOTSTRAP_CACHE_KEY = 'iycf_bootstrap_cache_v1';
const AUTH_TOKEN_KEY = 'iycf_auth_token';

const DEFAULT_BOOTSTRAP: BootstrapPayload = {
  organization: {
    name: 'Islamic Youth Charity Fund (IYCF)',
    shortName: 'IYCF',
    mosqueName: "Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal",
    tagline:
      'Serving Indhra Nagar & Ponnamaravathy with faith, education, and transparent community charity.',
    intro:
      'Islamic Youth Charity Fund (IYCF) brings together youth, elders, and well-wishers around daily prayer life, Islamic learning, and accountable welfare initiatives.',
    vision:
      'A united, compassionate, and transparent community centered around the mosque.',
    mission:
      'Organize charitable drives, youth education, and open financial stewardship with dignity.',
    objectives: [],
    welfareActivities: [],
    futurePlans: [],
    upiId: 'iycf.pallivasal@upi',
    upiPayeeName: 'Islamic Youth Charity Fund (IYCF)',
    location: {
      area: 'Indhra Nagar',
      city: 'Ponnamaravathy',
      state: 'Tamil Nadu',
      country: 'India',
      fullAddress:
        "Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal, Indhra Nagar, Ponnamaravathy, Tamil Nadu, India",
    },
  },
  prayerTimings: [],
  bayanVideos: [],
  achievements: [],
  charityProjects: [],
  contributions: [],
  transactions: [],
  auditLogs: [],
  members: [],
  leadership: [],
  announcements: [],
  wafathAnnouncements: [],
  advertisements: [],
  mapsApiKey: '',
  auth: {
    isAuthenticated: false,
    role: null,
    userName: null,
    adminClaimed: false,
    envPasscodeConfigured: false,
    pstClaimed: false,
    envPstPasscodeConfigured: false,
  },
};

function loadCachedBootstrap(): { payload: BootstrapPayload; hasCache: boolean } {
  try {
    const raw = window.localStorage.getItem(BOOTSTRAP_CACHE_KEY);
    if (!raw) return { payload: DEFAULT_BOOTSTRAP, hasCache: false };
    const parsed = JSON.parse(raw) as BootstrapPayload;
    if (!parsed || !parsed.organization || !Array.isArray(parsed.prayerTimings)) {
      return { payload: DEFAULT_BOOTSTRAP, hasCache: false };
    }
    return { payload: parsed, hasCache: true };
  } catch {
    return { payload: DEFAULT_BOOTSTRAP, hasCache: false };
  }
}

function saveCachedBootstrap(payload: BootstrapPayload): void {
  try {
    window.localStorage.setItem(BOOTSTRAP_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage quota errors
  }
}

function loadSavedToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

function saveToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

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

function SectionSkeleton() {
  return (
    <div className="space-y-4 py-4">
      <SkeletonBlock className="h-8 w-48" />
      <SkeletonBlock className="h-5 w-72 max-w-full" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <SkeletonBlock className="h-44 w-full" />
        <SkeletonBlock className="h-44 w-full" />
      </div>
    </div>
  );
}

function PortalShell() {
  const { lang, setLang, t, orgLocalized, prayerLabel } = useLanguage();
  const initialCacheRef = useRef<{ payload: BootstrapPayload; hasCache: boolean } | null>(null);
  if (!initialCacheRef.current) {
    initialCacheRef.current = loadCachedBootstrap();
  }

  const [data, setData] = useState<BootstrapPayload>(() => initialCacheRef.current!.payload);
  const [loading, setLoading] = useState(() => !initialCacheRef.current!.hasCache);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [section, setSection] = useState<SectionKey>('home');
  const [historyStack, setHistoryStack] = useState<SectionKey[]>([]);
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(() => loadSavedToken());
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

  const fetchBootstrap = useCallback(
    async (overrideToken?: string | null) => {
      const activeToken = overrideToken !== undefined ? overrideToken : adminToken;
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 8000);

      try {
        const res = await fetch('/api/bootstrap', {
          headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(t.common.loadError);
        const payload = (await res.json()) as BootstrapPayload;
        setData(payload);
        setLoadError(null);
        saveCachedBootstrap(payload);

        if (activeToken && !payload.auth.isAuthenticated) {
          setAdminToken(null);
          saveToken(null);
        }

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
        const msg =
          err instanceof Error && err.name === 'AbortError'
            ? t.common.loadError
            : err instanceof Error
              ? err.message
              : t.common.loadError;
        setLoadError(msg);
      } finally {
        window.clearTimeout(timeoutId);
        setLoading(false);
      }
    },
    [adminToken, t.common.loadError]
  );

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

  const isLoggedIn = Boolean(data.auth.isAuthenticated && adminToken);

  useEffect(() => {
    if (!alarmPrefs.enabled || data.prayerTimings.length === 0) return;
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
  }, [data.prayerTimings, alarmPrefs, triggerPrayerAlarm]);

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
        setData((prev) => ({
          ...prev,
          wafathAnnouncements: prev.wafathAnnouncements.map((w) =>
            w.id === wafath.id ? wafath : w
          ),
        }));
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
        setData((prev) => ({
          ...prev,
          wafathAnnouncements: prev.wafathAnnouncements.filter((w) => w.id !== parsed.id),
        }));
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

  const navigate = (target: SectionKey, anchorId?: string) => {
    setMoreSheetOpen(false);
    if (target !== section) {
      if (target === 'home') {
        setHistoryStack([]);
      } else {
        setHistoryStack((prev) => [...prev.slice(-6), section]);
      }
      setSection(target);
    }
    if (anchorId) {
      window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goBack = () => {
    setMoreSheetOpen(false);
    if (historyStack.length > 0) {
      const prev = historyStack[historyStack.length - 1];
      setHistoryStack((stack) => stack.slice(0, -1));
      setSection(prev);
    } else {
      setSection('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLikeVideo = async (videoId: string) => {
    const res = await fetch(`/api/bayan/${videoId}/like`, {
      method: 'POST',
      headers: adminToken ? { Authorization: `Bearer ${adminToken}` } : {},
    });
    if (!res.ok) return;
    const updated = (await res.json()) as BayanVideo;
    setData((prev) => ({
      ...prev,
      bayanVideos: prev.bayanVideos.map((v) => (v.id === updated.id ? updated : v)),
    }));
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
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || data.mapsApiKey || '';
  const localizedOrg = orgLocalized(data.organization);

  const handleAuthSuccess = async (newToken: string) => {
    setAdminToken(newToken);
    saveToken(newToken);
    await fetchBootstrap(newToken);
    setHistoryStack([]);
    setSection('home');
    setMoreSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    stopPrayerAlarmSound();
    setActiveAlarm(null);
    setActiveWafathAlert(null);
    setSelectedVideo(null);
    setMoreSheetOpen(false);
    setAdminToken(null);
    saveToken(null);
    setHistoryStack([]);
    setSection('home');
    void fetchBootstrap(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPrivilegedManager =
    data.auth.isAuthenticated &&
    Boolean(adminToken) &&
    (data.auth.role === 'admin' || data.auth.role === 'pst');

  const pageTitleMap: Record<SectionKey, string> = {
    home: t.brandShort,
    prayers: t.nav.prayers,
    bayan: t.nav.bayan,
    contributions: t.nav.contributions,
    finance: t.nav.finance,
    members: t.nav.members,
    leadership: t.nav.leadership,
    sponsors: t.nav.sponsors,
    about: t.nav.about,
    admin: isPrivilegedManager ? t.nav.admin : t.nav.memberLogin,
  };

  const appGroups: {
    groupLabel: string;
    items: {
      key: string;
      target: SectionKey;
      label: string;
      icon: typeof Home;
      anchor?: string;
    }[];
  }[] = [
    {
      groupLabel: t.nav.groupMain,
      items: [
        { key: 'home', target: 'home', label: t.nav.home, icon: Home },
        { key: 'about', target: 'about', label: t.nav.about, icon: Info },
        { key: 'members', target: 'members', label: t.nav.members, icon: Users },
      ],
    },
    {
      groupLabel: t.nav.groupActivities,
      items: [
        { key: 'prayers', target: 'prayers', label: t.nav.prayers, icon: Clock },
        { key: 'bayan', target: 'bayan', label: t.nav.bayan, icon: PlaySquare },
        {
          key: 'announcements',
          target: 'home',
          label: t.nav.announcements,
          icon: Megaphone,
          anchor: 'announcements',
        },
      ],
    },
    {
      groupLabel: t.nav.groupTransparency,
      items: [
        { key: 'finance', target: 'finance', label: t.nav.finance, icon: FileSpreadsheet },
        { key: 'contributions', target: 'contributions', label: t.nav.contributions, icon: Heart },
        {
          key: 'projects',
          target: 'contributions',
          label: t.nav.projects,
          icon: Award,
          anchor: 'projects',
        },
      ],
    },
    {
      groupLabel: t.nav.groupOrganization,
      items: [
        { key: 'leadership', target: 'leadership', label: t.nav.leadership, icon: ShieldCheck },
        { key: 'sponsors', target: 'sponsors', label: t.nav.sponsors, icon: Store },
        {
          key: 'contact',
          target: 'prayers',
          label: t.nav.contact,
          icon: MapPin,
          anchor: 'mosque-contact',
        },
      ],
    },
  ];

  const compactLanguageToggle = (
    <div
      className="flex items-center p-0.5 bg-[#EFECE4] rounded-xl shrink-0"
      role="group"
      aria-label={t.languageLabel}
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`min-h-[34px] px-2.5 py-1 text-[12px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          lang === 'en' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ta')}
        aria-pressed={lang === 'ta'}
        className={`min-h-[34px] px-2.5 py-1 text-[12px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          lang === 'ta' ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
        }`}
      >
        தமிழ்
      </button>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917] pb-24">
      <OfflineIndicator />
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs text-center sticky top-0 z-50">
          <span>
            Google Maps Platform quota reached.{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              Maps setup info
            </a>
          </span>
        </div>
      )}

      {/* Native Mobile App Top Bar */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E5DFD3]">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
          {section === 'home' ? (
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-2.5 min-h-[44px] pl-1 pr-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BrandMark className="w-8 h-8 shrink-0" />
              <span className="font-serif text-[20px] font-bold tracking-tight text-[#1C1917]">
                {t.brandShort}
              </span>
            </button>
          ) : (
            <div className="flex items-center gap-1 min-w-0">
              <button
                type="button"
                onClick={goBack}
                aria-label={t.nav.back}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#1C1917] hover:bg-[#EFECE4] active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <span className="font-serif text-[18px] sm:text-[20px] font-semibold text-[#1C1917] truncate">
                {pageTitleMap[section]}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {compactLanguageToggle}

            <button
              type="button"
              onClick={() => navigate('prayers')}
              aria-label={alarmPrefs.enabled ? t.alarm.alarmOn : t.alarm.alarmOff}
              className={`min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                alarmPrefs.enabled
                  ? 'bg-[#14532D]/10 text-[#14532D] border-[#14532D]/25'
                  : 'bg-white text-[#57534E] border-[#E5DFD3]'
              }`}
            >
              {alarmPrefs.enabled ? (
                <Bell className="w-4 h-4" aria-hidden="true" />
              ) : (
                <BellOff className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('admin')}
              aria-label={isLoggedIn ? data.auth.userName || t.nav.portal : t.nav.memberLogin}
              className={`min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isLoggedIn
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white text-[#1C1917] border border-[#D6CFC2] hover:bg-[#F5F1E8]'
              }`}
            >
              <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="max-w-[92px] truncate hidden xs:inline sm:inline">
                {isLoggedIn ? data.auth.userName?.split(' ')[0] : t.nav.memberLogin}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main App Viewport */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 pt-3">
        {loadError && (
          <div
            role="status"
            className="mb-4 p-3.5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] flex flex-wrap items-center justify-between gap-3"
          >
            <p className="text-[14px] text-[#991B1B] font-medium">{loadError}</p>
            <Button
              variant="secondary"
              onClick={() => {
                setLoading(true);
                void fetchBootstrap();
              }}
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              {t.common.retry}
            </Button>
          </div>
        )}

        {section === 'home' && (
          <HomeDashboard
            loading={loading}
            organization={localizedOrg}
            prayerTimings={data.prayerTimings}
            bayanVideos={data.bayanVideos}
            transactions={data.transactions}
            announcements={data.announcements}
            wafathAnnouncements={data.wafathAnnouncements}
            leadership={data.leadership}
            charityProjects={data.charityProjects}
            advertisements={data.advertisements}
            onNavigate={(target) => navigate(target)}
            onWatchBayan={(v) => setSelectedVideo(v)}
            onSelectDonationProject={(id) => setPreselectedProjectId(id)}
            onOpenWafath={(w) => setActiveWafathAlert(w)}
          />
        )}

        <Suspense fallback={<SectionSkeleton />}>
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
              onNavigate={(target) => navigate(target)}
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
              isAdmin={isPrivilegedManager}
              onOpenAdmin={() => navigate('admin')}
            />
          )}

          {section === 'admin' &&
            (isPrivilegedManager ? (
              <AdminDashboard
                key="authed-admin-console"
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
                onNavigate={(target) => navigate(target)}
              />
            ) : (
              <AuthPortal
                auth={data.auth}
                token={adminToken}
                onAuthSuccess={handleAuthSuccess}
                onLogout={handleLogout}
                onRefresh={() => fetchBootstrap()}
                onNavigate={(target) => navigate(target)}
              />
            ))}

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
        </Suspense>
      </main>

      {/* Native App "More" Bottom Sheet */}
      {moreSheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.more}
          onClick={() => setMoreSheetOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-[#FBF9F5] rounded-t-3xl border-t border-[#E5DFD3] shadow-2xl max-h-[86vh] overflow-y-auto animate-sheet-up pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#FBF9F5]/95 backdrop-blur-md pt-3 pb-3 px-5 border-b border-[#E5DFD3] flex flex-col gap-2 z-10">
              <div className="w-10 h-1.5 bg-[#D6CFC2] rounded-full mx-auto" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandMark className="w-7 h-7" />
                  <span className="font-serif text-[19px] font-semibold text-[#1C1917]">
                    {t.brandShort} · {t.nav.menu}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMoreSheetOpen(false)}
                  aria-label={t.finance.close}
                  className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#57534E] hover:bg-[#EFECE4] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-6">
              {/* Account Profile Tap Row */}
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="w-full text-left bg-white border border-[#E5DFD3] rounded-2xl p-4 flex items-center justify-between gap-3 active:scale-[0.99] transition-transform cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif text-[17px] font-semibold text-[#1C1917] truncate">
                      {isLoggedIn ? data.auth.userName : t.nav.memberLogin}
                    </p>
                    <p className="text-[13px] text-[#57534E] truncate">
                      {isLoggedIn ? t.nav.portal : t.admin.memberPortalSub}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#78716C] shrink-0" aria-hidden="true" />
              </button>

              {/* Grouped App Menu Tiles */}
              {appGroups.map((group) => (
                <div key={group.groupLabel} className="space-y-2.5">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-[#78350F] px-1">
                    {group.groupLabel}
                  </p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = section === item.target && !item.anchor;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => navigate(item.target, item.anchor)}
                          className={`min-h-[68px] p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-center active:scale-[0.97] transition-all cursor-pointer ${
                            active
                              ? 'bg-[#14532D] text-white border-[#14532D]'
                              : 'bg-white text-[#1C1917] border-[#E5DFD3] hover:border-[#14532D]/40'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span className="text-[12px] font-medium leading-tight line-clamp-2">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* App Settings Tap List */}
              <div className="bg-white border border-[#E5DFD3] rounded-2xl divide-y divide-[#F1EDE5] overflow-hidden">
                <div className="px-4 py-3 flex items-center justify-between gap-3 min-h-[56px]">
                  <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[#1C1917]">
                    <Globe className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                    {t.languageLabel}
                  </span>
                  {compactLanguageToggle}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void unlockAlarmAudio();
                    handleUpdateAlarmPrefs({ ...alarmPrefs, enabled: !alarmPrefs.enabled });
                  }}
                  aria-pressed={alarmPrefs.enabled}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 min-h-[56px] text-left hover:bg-[#FBF9F5] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[#1C1917]">
                    {alarmPrefs.enabled ? (
                      <Bell className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                    ) : (
                      <BellOff className="w-4 h-4 text-[#57534E]" aria-hidden="true" />
                    )}
                    {t.alarm.alarmSettingsTitle}
                  </span>
                  <span
                    className={`text-[13px] font-semibold ${
                      alarmPrefs.enabled ? 'text-[#14532D]' : 'text-[#57534E]'
                    }`}
                  >
                    {alarmPrefs.enabled ? t.alarm.alarmOn : t.alarm.alarmOff}
                  </span>
                </button>

                {typeof Notification !== 'undefined' && (
                  <button
                    type="button"
                    onClick={() => void requestPushPermission()}
                    className="w-full px-4 py-3 flex items-center justify-between gap-3 min-h-[56px] text-left hover:bg-[#FBF9F5] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 text-[14px] font-medium text-[#1C1917]">
                      <Megaphone className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                      {t.pwa.enablePush}
                    </span>
                    <span className="text-[13px] font-semibold text-[#14532D]">
                      {notificationPermission === 'granted'
                        ? t.pwa.pushActive
                        : notificationPermission === 'denied'
                          ? t.pwa.pushDenied
                          : t.pwa.enablePush}
                    </span>
                  </button>
                )}

                <div className="px-4 py-3 flex items-center justify-between gap-3">
                  <span className="text-[13px] text-[#57534E] truncate">{t.mosqueName}</span>
                  <PWAInstallButton compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Persistent Native App Bottom Tab Bar */}
      <nav
        aria-label="App navigation"
        className="fixed bottom-0 left-0 right-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-t border-[#E5DFD3] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="max-w-4xl mx-auto grid grid-cols-5 items-center h-[62px]">
          {(
            [
              { id: 'home', label: t.nav.home, icon: Home },
              { id: 'prayers', label: t.nav.prayers, icon: Clock },
              { id: 'bayan', label: t.nav.bayan, icon: PlaySquare },
              { id: 'contributions', label: t.nav.donateShort, icon: Heart },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const isActive =
              !moreSheetOpen &&
              (section === item.id ||
                (item.id === 'contributions' &&
                  (section === 'contributions' || section === 'finance')));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors active:scale-95 cursor-pointer ${
                  isActive ? 'text-[#14532D]' : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                <Icon
                  className={`w-[22px] h-[22px] ${isActive ? 'stroke-[2.3]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span
                  className={`text-[11px] tracking-tight truncate max-w-full ${
                    isActive ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreSheetOpen((o) => !o)}
            aria-expanded={moreSheetOpen}
            className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors active:scale-95 cursor-pointer ${
              moreSheetOpen ? 'text-[#14532D]' : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            <LayoutGrid
              className={`w-[22px] h-[22px] ${moreSheetOpen ? 'stroke-[2.3]' : 'stroke-[1.75]'}`}
              aria-hidden="true"
            />
            <span
              className={`text-[11px] tracking-tight truncate max-w-full ${
                moreSheetOpen ? 'font-semibold' : 'font-medium'
              }`}
            >
              {t.nav.more}
            </span>
          </button>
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
