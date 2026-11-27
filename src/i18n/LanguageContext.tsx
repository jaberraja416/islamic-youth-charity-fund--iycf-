import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  TAMIL_ABOUT_CONTENT,
  TAMIL_ITEM_TRANSLATIONS,
  TAMIL_PRAYER_NAMES,
  TAMIL_ROLE_NAMES,
  TRANSLATIONS,
  type Language,
  type Translations,
} from './translations.ts';
import type { OrganizationInfo, PrayerTiming } from '../types.ts';

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Translations;
  loc: (
    id: string,
    field: 'title' | 'description' | 'category' | 'impactMetric' | 'notes',
    fallback: string
  ) => string;
  prayerLabel: (prayer: PrayerTiming) => string;
  roleLabel: (role: string) => string;
  orgLocalized: (org: OrganizationInfo) => OrganizationInfo;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const STORAGE_KEY = 'iycf_lang';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === 'ta' ? 'ta' : 'en';
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage quota errors
    }
  }, [lang]);

  const setLang = (next: Language) => {
    setLangState(next);
  };

  const t = TRANSLATIONS[lang];

  const loc = (
    id: string,
    field: 'title' | 'description' | 'category' | 'impactMetric' | 'notes',
    fallback: string
  ): string => {
    if (lang === 'en') return fallback;
    const entry = TAMIL_ITEM_TRANSLATIONS[id];
    const translated = entry?.[field];
    return translated || fallback;
  };

  const prayerLabel = (prayer: PrayerTiming): string => {
    if (lang === 'ta') {
      return TAMIL_PRAYER_NAMES[prayer.id] || prayer.name;
    }
    return prayer.name;
  };

  const roleLabel = (role: string): string => {
    if (lang === 'ta') {
      return TAMIL_ROLE_NAMES[role] || role;
    }
    return role;
  };

  const orgLocalized = (org: OrganizationInfo): OrganizationInfo => {
    if (lang === 'en') return org;
    return {
      ...org,
      name: t.orgName,
      mosqueName: t.mosqueName,
      tagline: t.tagline,
      location: {
        ...org.location,
        area: 'இந்திரா நகர்',
        city: 'பொன்னமராவதி',
        state: 'தமிழ்நாடு',
        country: 'இந்தியா',
        fullAddress: `${t.mosqueName}, ${t.locationLine}`,
      },
      intro: TAMIL_ABOUT_CONTENT.intro,
      vision: TAMIL_ABOUT_CONTENT.vision,
      mission: TAMIL_ABOUT_CONTENT.mission,
      objectives: TAMIL_ABOUT_CONTENT.objectives,
      welfareActivities: TAMIL_ABOUT_CONTENT.welfareActivities,
      futurePlans: TAMIL_ABOUT_CONTENT.futurePlans,
    };
  };

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, t, loc, prayerLabel, roleLabel, orgLocalized }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
