import { useEffect, useState } from 'react';
import {
  Award,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  Heart,
  Info,
  MapPin,
  Megaphone,
  Phone,
  Play,
  PlaySquare,
  UserCheck,
  Users,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type {
  Advertisement,
  Announcement,
  BayanVideo,
  CharityProject,
  FinancialTransaction,
  LeadershipMember,
  OrganizationInfo,
  PrayerTiming,
  SectionKey,
  WafathAnnouncement,
} from '../types.ts';
import { SafeImage } from './SafeImage.tsx';
import { BrandMark, Button, Card, SectionHeader, SkeletonBlock } from './ui/Primitives.tsx';

interface HomeDashboardProps {
  loading?: boolean;
  organization: OrganizationInfo;
  prayerTimings: PrayerTiming[];
  bayanVideos: BayanVideo[];
  transactions: FinancialTransaction[];
  announcements: Announcement[];
  wafathAnnouncements: WafathAnnouncement[];
  leadership: LeadershipMember[];
  charityProjects: CharityProject[];
  advertisements: Advertisement[];
  onNavigate: (section: SectionKey) => void;
  onWatchBayan: (video: BayanVideo) => void;
  onSelectDonationProject: (projectId: string) => void;
  onOpenWafath: (wafath: WafathAnnouncement) => void;
}

function getPrayerStatus(timings: PrayerTiming[]): {
  currentId: string | null;
  nextPrayer: PrayerTiming | null;
  remainingText: string;
} {
  if (timings.length === 0) {
    return { currentId: null, nextPrayer: null, remainingText: '' };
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

  return {
    currentId: timings[currentIdx]?.id ?? null,
    nextPrayer: timings[nextIdx] ?? null,
    remainingText: hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`,
  };
}

export function HomeDashboard({
  loading = false,
  organization,
  prayerTimings,
  bayanVideos,
  transactions,
  announcements,
  wafathAnnouncements,
  leadership,
  charityProjects,
  advertisements,
  onNavigate,
  onWatchBayan,
  onSelectDonationProject,
  onOpenWafath,
}: HomeDashboardProps) {
  const { t, loc, prayerLabel, roleLabel } = useLanguage();
  const [, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((tk) => tk + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const availableBalance = totalIncome - totalExpense;

  const { currentId, nextPrayer, remainingText } = getPrayerStatus(prayerTimings);
  const spotlightAd =
    advertisements.find((a) => a.active && a.slotType === 'Home Spotlight') || advertisements[0];
  const latestWafath = wafathAnnouncements[0] || null;

  const quickActions: { id: SectionKey; label: string; icon: typeof Clock; tint: string }[] = [
    { id: 'prayers', label: t.nav.prayers, icon: Clock, tint: 'bg-[#14532D]/10 text-[#14532D]' },
    { id: 'bayan', label: t.nav.bayan, icon: PlaySquare, tint: 'bg-[#14532D]/10 text-[#14532D]' },
    { id: 'contributions', label: t.nav.donateShort, icon: Heart, tint: 'bg-[#14532D]/10 text-[#14532D]' },
    { id: 'finance', label: t.nav.transparency, icon: FileSpreadsheet, tint: 'bg-[#14532D]/10 text-[#14532D]' },
    { id: 'members', label: t.nav.members, icon: Users, tint: 'bg-[#F5F1E8] text-[#78350F]' },
    { id: 'leadership', label: t.nav.leadership, icon: Award, tint: 'bg-[#F5F1E8] text-[#78350F]' },
    { id: 'about', label: t.nav.about, icon: Info, tint: 'bg-[#F5F1E8] text-[#78350F]' },
    { id: 'admin', label: t.nav.memberLogin, icon: UserCheck, tint: 'bg-[#F5F1E8] text-[#78350F]' },
  ];

  return (
    <div className="space-y-7 sm:space-y-9 pt-2 pb-6">
      {/* Native App Mosque & Live Next Prayer Card */}
      <section>
        <div className="relative rounded-3xl overflow-hidden bg-[#14532D] text-white shadow-sm">
          <SafeImage
            src="/src/assets/images/hero_mosque_courtyard_1795690170871.jpg"
            alt={organization.mosqueName}
            className="absolute inset-0 w-full h-full object-cover opacity-25"
            fallbackTitle={organization.mosqueName}
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#14532D]/95 via-[#14532D]/90 to-[#0C371D]/95" />

          <div className="relative z-10 p-5 sm:p-7 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <BrandMark className="w-10 h-10 shrink-0 ring-1 ring-white/20 rounded-[10px]" />
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-white/80 truncate">
                    {organization.name}
                  </p>
                  <p className="text-[13px] text-white/85 flex items-center gap-1 truncate mt-0.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {organization.location.area}, {organization.location.city}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h1 className="font-serif text-[26px] sm:text-[32px] font-semibold leading-[1.18] text-white">
                {organization.mosqueName}
              </h1>
              <p className="mt-2 text-[14px] sm:text-[15px] text-white/85 leading-relaxed max-w-xl">
                {organization.tagline}
              </p>
            </div>

            {/* Embedded Live Next Congregation Strip */}
            <button
              type="button"
              onClick={() => onNavigate('prayers')}
              className="w-full text-left bg-white/12 hover:bg-white/18 active:scale-[0.99] transition-all rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3 border border-white/15 cursor-pointer"
            >
              {loading && prayerTimings.length === 0 ? (
                <div className="w-full flex items-center justify-between gap-4">
                  <div className="h-5 w-36 rounded-lg bg-white/20 animate-pulse" />
                  <div className="h-6 w-20 rounded-lg bg-white/20 animate-pulse" />
                </div>
              ) : (
                <>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-white/80">
                      {t.home.nextCongregation}
                    </p>
                    <p className="font-serif text-[19px] sm:text-[21px] font-semibold text-white truncate">
                      {nextPrayer ? prayerLabel(nextPrayer) : 'Fajr'}
                      <span className="ml-2 text-[13px] font-sans font-normal text-white/80">
                        · {t.home.adhan} {nextPrayer?.adhan || '05:00'}
                      </span>
                    </p>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <p className="font-mono tabular-nums text-[22px] sm:text-[24px] font-bold text-white leading-none">
                        {nextPrayer?.iqamah || '05:20'}
                      </p>
                      {remainingText && (
                        <p className="mt-1 text-[12px] font-mono tabular-nums text-white/85">
                          {remainingText} {t.prayers.remaining}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-white/75" aria-hidden="true" />
                  </div>
                </>
              )}
            </button>

            {/* Primary Mobile App Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('contributions')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white text-[#14532D] font-semibold text-[15px] inline-flex items-center justify-center gap-2 hover:bg-[#F5F1E8] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                {t.home.supportCause}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('members')}
                className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white/14 text-white border border-white/25 font-semibold text-[15px] inline-flex items-center justify-center gap-2 hover:bg-white/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                {t.home.exploreCommunity}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile App Quick-Launcher Grid */}
      <section aria-label={t.nav.quickActions}>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="min-h-[78px] bg-white border border-[#E5DFD3] rounded-2xl p-2 flex flex-col items-center justify-center gap-1.5 hover:border-[#14532D]/40 active:scale-[0.96] transition-all cursor-pointer"
              >
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.tint}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-medium text-[#1C1917] leading-tight text-center line-clamp-1 max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dignified Wafath / Janazah Tap Row (if active) */}
      {latestWafath && (
        <section>
          <button
            type="button"
            onClick={() => onOpenWafath(latestWafath)}
            className="w-full text-left bg-[#1C1917] text-white rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 active:scale-[0.99] transition-transform cursor-pointer"
          >
            <div className="min-w-0 space-y-1">
              <p className="text-[12px] uppercase tracking-wider text-[#F59E0B] font-semibold truncate">
                {t.wafath.latestBannerTitle}
              </p>
              <h2 className="font-serif text-[19px] font-semibold text-white truncate">
                {latestWafath.deceasedName}
              </h2>
              <p className="text-[13px] text-white/80 font-mono tabular-nums truncate">
                {t.wafath.janazahLabel}: {latestWafath.janazahDate} · {latestWafath.janazahTime}
              </p>
            </div>
            <span className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <ChevronRight className="w-5 h-5 text-white" aria-hidden="true" />
            </span>
          </button>
        </section>
      )}

      {/* Daily Prayer Times Horizontal Swipe Strip */}
      <section>
        <SectionHeader
          kicker={t.home.salahKicker}
          title={t.home.mosquePrayerTimings}
          actionLabel={t.home.fullScheduleMap}
          onAction={() => onNavigate('prayers')}
          className="mb-3.5"
        />

        {loading && prayerTimings.length === 0 ? (
          <div className="flex gap-3 overflow-x-auto no-scrollbar sm:grid sm:grid-cols-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonBlock key={i} className="h-32 w-36 sm:w-full shrink-0 rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-5">
            {prayerTimings.map((prayer) => {
              const isNext = nextPrayer?.id === prayer.id;
              const isCurrent = currentId === prayer.id && !isNext;
              return (
                <button
                  key={prayer.id}
                  type="button"
                  onClick={() => onNavigate('prayers')}
                  className={`w-[144px] sm:w-auto shrink-0 snap-start text-left rounded-2xl border p-4 transition-all active:scale-[0.97] cursor-pointer ${
                    isNext
                      ? 'bg-[#14532D] text-white border-[#14532D]'
                      : isCurrent
                        ? 'bg-[#F5F1E8] text-[#1C1917] border-[#14532D]/40'
                        : 'bg-white text-[#1C1917] border-[#E5DFD3]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span
                      className={`text-[14px] font-semibold truncate ${
                        isNext ? 'text-white' : 'text-[#1C1917]'
                      }`}
                    >
                      {prayerLabel(prayer)}
                    </span>
                    <span
                      className={`text-[11px] font-semibold shrink-0 ${
                        isNext
                          ? 'text-white/90'
                          : isCurrent
                            ? 'text-[#14532D]'
                            : 'text-[#78716C]'
                      }`}
                    >
                      {isNext ? t.home.nextBadge : isCurrent ? t.home.currentBadge : ''}
                    </span>
                  </div>
                  <p className="mt-2.5 font-mono tabular-nums text-[22px] font-semibold">
                    {prayer.iqamah}
                  </p>
                  <p
                    className={`mt-0.5 text-[12px] font-mono tabular-nums ${
                      isNext ? 'text-white/80' : 'text-[#57534E]'
                    }`}
                  >
                    {t.home.adhan} {prayer.adhan}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Priority Charity Drive */}
      {charityProjects[0] && (
        <section>
          <Card padding="none" className="overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-5 aspect-[16/10] sm:aspect-auto bg-[#EBE6DF] overflow-hidden">
                <SafeImage
                  src={charityProjects[0].imageUrl}
                  alt={loc(charityProjects[0].id, 'title', charityProjects[0].title)}
                  className="w-full h-full object-cover"
                  fallbackTitle={loc(charityProjects[0].id, 'title', charityProjects[0].title)}
                />
              </div>
              <div className="sm:col-span-7 p-4 sm:p-6 flex flex-col justify-between space-y-4">
                <div>
                  <p className="text-[12px] uppercase tracking-wider text-[#14532D] font-semibold">
                    {t.home.priorityCharity}
                  </p>
                  <h2 className="mt-1 font-serif text-[20px] sm:text-[22px] font-semibold text-[#1C1917] leading-snug">
                    {loc(charityProjects[0].id, 'title', charityProjects[0].title)}
                  </h2>
                  <p className="mt-1.5 text-[14px] text-[#44403C] line-clamp-2 leading-relaxed">
                    {loc(charityProjects[0].id, 'description', charityProjects[0].description)}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between text-[13px] font-mono tabular-nums text-[#292524] mb-1.5">
                      <span>
                        {t.home.raised} ₹{charityProjects[0].raisedAmount.toLocaleString('en-IN')}
                      </span>
                      <span>
                        {t.home.goal} ₹{charityProjects[0].targetAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#EFECE4] overflow-hidden">
                      <div
                        className="h-full bg-[#14532D]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.round(
                              (charityProjects[0].raisedAmount / charityProjects[0].targetAmount) *
                                100
                            )
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    fullWidth
                    onClick={() => {
                      onSelectDonationProject(charityProjects[0].id);
                      onNavigate('contributions');
                    }}
                  >
                    {t.home.contributeUpiBtn}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Imam Bayan Horizontal Video Reels */}
      <section>
        <SectionHeader
          kicker={t.home.imamBayan}
          title={t.home.latestShortReminders}
          actionLabel={t.home.allBayanVideos}
          onAction={() => onNavigate('bayan')}
          className="mb-3.5"
        />

        {loading && bayanVideos.length === 0 ? (
          <div className="flex gap-3.5 overflow-x-auto no-scrollbar sm:grid sm:grid-cols-2">
            <SkeletonBlock className="h-64 w-[78vw] max-w-[300px] sm:w-full shrink-0 rounded-2xl" />
            <SkeletonBlock className="h-64 w-[78vw] max-w-[300px] sm:w-full shrink-0 rounded-2xl" />
          </div>
        ) : (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2">
            {bayanVideos.slice(0, 4).map((video) => {
              const title = loc(video.id, 'title', video.title);
              const topic = loc(video.id, 'category', video.topic);
              return (
                <Card
                  key={video.id}
                  padding="none"
                  className="w-[78vw] max-w-[300px] sm:w-auto shrink-0 snap-start overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onWatchBayan(video)}
                    className="group relative aspect-[16/10] w-full overflow-hidden bg-[#EBE6DF] cursor-pointer text-left block"
                  >
                    <SafeImage
                      src={video.thumbnailUrl}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackTitle={title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex items-end justify-between p-3.5">
                      <span className="text-[12px] font-mono tabular-nums text-white/95 font-medium">
                        {video.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 rounded-xl bg-white text-[#1C1917] text-[12px] font-semibold">
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        {t.home.watch}
                      </span>
                    </div>
                  </button>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[12px] text-[#57534E]">
                        <span className="font-semibold text-[#14532D]">{topic}</span> ·{' '}
                        <span className="font-mono tabular-nums">{video.uploadDate}</span>
                      </p>
                      <h3 className="mt-1.5 font-serif text-[17px] sm:text-[18px] font-semibold text-[#1C1917] leading-snug line-clamp-2">
                        {title}
                      </h3>
                    </div>
                    <p className="mt-2.5 text-[13px] text-[#57534E] truncate">
                      {video.imamName} · {video.likes} {t.home.likes}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Announcements Tap List */}
      <section id="announcements" className="scroll-mt-16">
        <SectionHeader
          kicker={t.home.jamaathUpdates}
          title={t.home.latestAnnouncements}
          className="mb-3.5"
        />

        <Card padding="none" className="divide-y divide-[#EFECE4] overflow-hidden">
          {announcements.slice(0, 3).map((ann) => (
            <div key={ann.id} className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 text-[12px] sm:text-[13px] text-[#57534E]">
                {ann.pinned && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#9A3412]">
                    <Megaphone className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.home.pinnedLabel}
                  </span>
                )}
                {ann.pinned && <span aria-hidden="true">·</span>}
                <span className="font-semibold text-[#14532D]">
                  {loc(ann.id, 'category', ann.category)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{ann.date}</span>
              </div>
              <h3 className="mt-1.5 font-serif text-[18px] font-semibold text-[#1C1917] leading-snug">
                {loc(ann.id, 'title', ann.title)}
              </h3>
              <p className="mt-1 text-[14px] text-[#44403C] leading-relaxed">
                {loc(ann.id, 'description', ann.body)}
              </p>
            </div>
          ))}
        </Card>
      </section>

      {/* Financial Transparency Compact App Feed */}
      <section>
        <SectionHeader
          kicker={t.home.publicStewardship}
          title={t.home.incomeExpenseSummary}
          actionLabel={t.home.openFullLedger}
          onAction={() => onNavigate('finance')}
          className="mb-3.5"
        />

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2.5">
            <Card padding="sm" className="text-center">
              <p className="text-[11px] sm:text-[12px] text-[#57534E] font-medium truncate">
                {t.home.incomeLabel}
              </p>
              <p className="mt-1 font-mono tabular-nums text-[16px] sm:text-[20px] font-semibold text-[#14532D]">
                ₹{totalIncome.toLocaleString('en-IN')}
              </p>
            </Card>
            <Card padding="sm" className="text-center">
              <p className="text-[11px] sm:text-[12px] text-[#57534E] font-medium truncate">
                {t.home.expenseLabel}
              </p>
              <p className="mt-1 font-mono tabular-nums text-[16px] sm:text-[20px] font-semibold text-[#9A3412]">
                ₹{totalExpense.toLocaleString('en-IN')}
              </p>
            </Card>
            <Card variant="highlight" padding="sm" className="text-center">
              <p className="text-[11px] sm:text-[12px] text-white/85 font-medium truncate">
                {t.home.availableBalance}
              </p>
              <p className="mt-1 font-mono tabular-nums text-[16px] sm:text-[20px] font-semibold text-white">
                ₹{availableBalance.toLocaleString('en-IN')}
              </p>
            </Card>
          </div>

          <Card padding="none" className="divide-y divide-[#F1EDE5] overflow-hidden">
            {transactions.slice(0, 4).map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onNavigate('finance')}
                className="w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FBF9F5] active:bg-[#F5F1E8] transition-colors cursor-pointer min-h-[60px]"
              >
                <div className="min-w-0">
                  <p className="text-[14px] sm:text-[15px] font-medium text-[#1C1917] truncate">
                    {tx.description}
                  </p>
                  <p className="text-[12px] text-[#57534E] truncate mt-0.5">
                    {tx.date} · {tx.category}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-[14px] sm:text-[15px] font-semibold ${
                      tx.type === 'income' ? 'text-[#14532D]' : 'text-[#9A3412]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#A8A29E]" aria-hidden="true" />
                </div>
              </button>
            ))}
          </Card>
        </div>
      </section>

      {/* Office Bearers Horizontal Cards */}
      <section>
        <SectionHeader
          kicker={t.home.officeBearers}
          title={t.home.iycfLeadership}
          actionLabel={t.home.leadershipMembersLink}
          onAction={() => onNavigate('leadership')}
          className="mb-3.5"
        />

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3">
          {leadership.map((leader) => (
            <Card
              key={leader.id}
              padding="md"
              className="w-[78vw] max-w-[290px] sm:w-auto shrink-0 snap-start flex items-center gap-3.5"
            >
              <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#E5DFD3] shrink-0 bg-[#EBE6DF]">
                <SafeImage
                  src={leader.photoUrl}
                  alt={leader.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={leader.name}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-[#14532D] uppercase tracking-wider truncate">
                  {roleLabel(leader.role)}
                </p>
                <h3 className="font-serif text-[17px] font-semibold text-[#1C1917] truncate">
                  {leader.name}
                </h3>
                <a
                  href={`tel:${leader.mobile.replace(/\s+/g, '')}`}
                  className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-mono tabular-nums font-medium text-[#44403C] hover:text-[#14532D]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                  {leader.mobile}
                </a>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Local Business Sponsor Tap Card */}
      {spotlightAd && (
        <section>
          <button
            type="button"
            onClick={() => onNavigate('sponsors')}
            className="w-full text-left bg-[#F5F1E8] border border-[#E5DFD3] rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-[#14532D]/40 active:scale-[0.99] transition-all cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[12px] uppercase tracking-wider text-[#78350F] font-semibold">
                {t.home.communitySponsor} · {spotlightAd.category}
              </p>
              <h3 className="mt-0.5 font-serif text-[19px] font-semibold text-[#1C1917] truncate">
                {spotlightAd.businessName}
              </h3>
              <p className="mt-1 text-[13px] text-[#14532D] font-semibold truncate">
                {spotlightAd.offer} · {spotlightAd.location}
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-[#57534E] shrink-0" aria-hidden="true" />
          </button>
        </section>
      )}
    </div>
  );
}
