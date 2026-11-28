import {
  ArrowRight,
  Heart,
  MapPin,
  Play,
  Phone,
  ShieldCheck,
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

interface HomeDashboardProps {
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

function getNextPrayerId(timings: PrayerTiming[]): string {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  for (const p of timings) {
    const [h, m] = p.iqamah.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      if (h * 60 + m > currentMins) return p.id;
    }
  }
  return timings[0]?.id || 'fajr';
}

export function HomeDashboard({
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

  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const availableBalance = totalIncome - totalExpense;
  const nextPrayerId = getNextPrayerId(prayerTimings);
  const nextPrayer = prayerTimings.find((p) => p.id === nextPrayerId) || prayerTimings[0];
  const latestBayans = bayanVideos.slice(0, 2);
  const spotlightAd = advertisements.find((a) => a.active && a.slotType === 'Home Spotlight') || advertisements[0];
  const latestWafath = wafathAnnouncements[0] || null;

  return (
    <div className="space-y-12 sm:space-y-16 pb-16">
      {latestWafath && (
        <section className="pt-6">
          <div className="bg-[#1C1917] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-widest text-[#F59E0B] font-semibold">
                {t.wafath.latestBannerTitle} · {t.wafath.verseSubtitle}
              </p>
              <h2 className="font-serif text-xl font-semibold text-white">
                {latestWafath.deceasedName}
              </h2>
              <p className="text-xs sm:text-sm text-white/80 font-mono tabular-nums">
                {t.wafath.janazahLabel}: {latestWafath.janazahDate} · {latestWafath.janazahTime} · {latestWafath.area}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenWafath(latestWafath)}
              className="min-h-[44px] px-4 py-2.5 text-xs font-semibold text-[#1C1917] bg-white rounded-xl hover:bg-[#F7F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.wafath.viewDetails}
            </button>
          </div>
        </section>
      )}

      {/* Institutional Hero Split */}
      <section className={latestWafath ? 'pt-2' : 'pt-8 lg:pt-12'}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#78350F] mb-3">
                {t.home.heroKicker}
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#1C1917] leading-[1.15]">
                {organization.mosqueName}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#44403C] leading-relaxed max-w-xl">
                {organization.tagline}
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm text-[#57534E]">
                <MapPin className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
                <span>
                  {organization.location.area}, {organization.location.city}, {organization.location.state}, {organization.location.country}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('contributions')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Heart className="w-4 h-4" aria-hidden="true" />
                {t.home.supportCause}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('prayers')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1C1917] bg-white border border-[#E7E2D8] rounded-lg hover:bg-[#F7F4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.home.prayerTimesMap}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#57534E] hover:text-[#14532D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                {t.home.adminDashboard}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-80 lg:h-full min-h-[320px] rounded-xl overflow-hidden border border-[#E7E2D8] bg-[#EBE6DF]">
              <SafeImage
                src="/src/assets/images/hero_mosque_courtyard_1795690170871.jpg"
                alt={organization.mosqueName}
                className="w-full h-full object-cover"
                fallbackTitle={organization.mosqueName}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
                <p className="text-xs tracking-widest uppercase text-white/80">
                  {t.home.foundedBy}
                </p>
                <p className="text-sm sm:text-base font-medium mt-1">
                  {t.home.heroCaption}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Operational Summary Strip */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E7E2D8] rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E7E2D8]">
          <button
            type="button"
            onClick={() => onNavigate('prayers')}
            className="p-5 text-left hover:bg-[#FBF9F5] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#57534E]">{t.home.nextCongregation}</p>
            <p className="mt-1.5 font-serif text-xl font-semibold text-[#1C1917] flex items-baseline justify-between gap-2">
              <span>{nextPrayer ? prayerLabel(nextPrayer) : 'Fajr'}</span>
              <span className="font-mono tabular-nums text-[#14532D]">{nextPrayer?.iqamah || '05:20'}</span>
            </p>
            <p className="mt-1 text-xs text-[#78716C] font-mono tabular-nums">
              {t.home.adhan} {nextPrayer?.adhan || '05:00'} · {t.home.dailySchedule}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('finance')}
            className="p-5 text-left hover:bg-[#FBF9F5] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#57534E]">{t.home.availableBalance}</p>
            <p className="mt-1.5 font-mono tabular-nums text-xl font-semibold text-[#14532D]">
              ₹{availableBalance.toLocaleString('en-IN')}
            </p>
            <p className="mt-1 text-xs text-[#78716C] font-mono tabular-nums">
              {t.home.incomeLabel} ₹{totalIncome.toLocaleString('en-IN')} · {t.home.expenseLabel} ₹{totalExpense.toLocaleString('en-IN')}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('contributions')}
            className="p-5 text-left hover:bg-[#FBF9F5] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#57534E]">{t.home.activeInitiatives}</p>
            <p className="mt-1.5 font-mono tabular-nums text-xl font-semibold text-[#1C1917]">
              {charityProjects.filter((p) => p.status === 'active').length} {t.home.ongoingDrives}
            </p>
            <p className="mt-1 text-xs text-[#78716C]">
              {t.home.upiReceipts}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('bayan')}
            className="p-5 text-left hover:bg-[#FBF9F5] transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-[#57534E]">{t.home.imamBayanLibrary}</p>
            <p className="mt-1.5 font-mono tabular-nums text-xl font-semibold text-[#1C1917]">
              {bayanVideos.length} {t.home.shortTalks}
            </p>
            <p className="mt-1 text-xs text-[#78716C]">
              {t.home.weeklyReminders}
            </p>
          </button>
        </div>
      </section>

      {/* Daily Prayer Timings */}
      <section className="border-t border-[#E7E2D8] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
              {t.home.salahKicker}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
              {t.home.mosquePrayerTimings}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('prayers')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.home.fullScheduleMap}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {prayerTimings.map((prayer) => {
            const isNext = prayer.id === nextPrayerId;
            return (
              <div
                key={prayer.id}
                className={`rounded-xl border p-5 transition-colors ${
                  isNext
                    ? 'bg-[#14532D] text-white border-[#14532D]'
                    : 'bg-white text-[#1C1917] border-[#E7E2D8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-sm font-semibold ${isNext ? 'text-white' : 'text-[#1C1917]'}`}>
                    {prayerLabel(prayer)}
                  </span>
                  <span className={`text-xs ${isNext ? 'text-white/80' : 'text-[#78716C]'}`}>
                    {isNext ? t.home.nextBadge : prayer.arabicName}
                  </span>
                </div>
                <p className="mt-4 font-mono tabular-nums text-2xl font-semibold">
                  {prayer.iqamah}
                </p>
                <p className={`mt-1 text-xs font-mono tabular-nums ${isNext ? 'text-white/80' : 'text-[#57534E]'}`}>
                  {t.home.adhan} {prayer.adhan}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Imam Bayan Videos + Announcements */}
      <section className="border-t border-[#E7E2D8] pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
                {t.home.imamBayan}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
                {t.home.latestShortReminders}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('bayan')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.home.allBayanVideos}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {latestBayans.map((video) => {
              const title = loc(video.id, 'title', video.title);
              const desc = loc(video.id, 'description', video.description);
              const topic = loc(video.id, 'category', video.topic);
              return (
                <article
                  key={video.id}
                  className="group bg-white border border-[#E7E2D8] rounded-xl overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onWatchBayan(video)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF] cursor-pointer text-left"
                  >
                    <SafeImage
                      src={video.thumbnailUrl}
                      alt={title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackTitle={title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end justify-between p-4">
                      <span className="text-xs font-mono tabular-nums text-white/90">
                        {video.duration}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-[#1C1917] text-xs font-semibold">
                        <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        {t.home.watch}
                      </span>
                    </div>
                  </button>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#57534E]">
                        <span>{topic}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{video.uploadDate}</span>
                      </div>
                      <h3 className="mt-2 font-serif text-lg font-semibold text-[#1C1917] leading-snug">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm text-[#57534E] line-clamp-2">{desc}</p>
                    </div>
                    <p className="mt-4 pt-3 border-t border-[#F1EDE5] text-xs text-[#78716C]">
                      {video.imamName} · {video.likes} {t.home.likes}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Announcements & Charity Spotlight */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
              {t.home.jamaathUpdates}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1 mb-6">
              {t.home.latestAnnouncements}
            </h2>

            <div className="bg-white border border-[#E7E2D8] rounded-xl divide-y divide-[#E7E2D8]">
              {announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="p-5">
                  <div className="flex items-center gap-2 text-xs text-[#57534E]">
                    <span className="font-medium text-[#14532D]">
                      {loc(ann.id, 'category', ann.category)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{ann.date}</span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-base font-semibold text-[#1C1917]">
                    {loc(ann.id, 'title', ann.title)}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
                    {loc(ann.id, 'description', ann.body)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {charityProjects[0] && (
            <div className="bg-[#F7F4EE] border border-[#E7E2D8] rounded-xl p-6">
              <p className="text-xs uppercase tracking-widest text-[#14532D] font-medium">
                {t.home.priorityCharity}
              </p>
              <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#1C1917]">
                {loc(charityProjects[0].id, 'title', charityProjects[0].title)}
              </h3>
              <p className="mt-2 text-sm text-[#57534E]">
                {loc(charityProjects[0].id, 'description', charityProjects[0].description)}
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#44403C] mb-1.5">
                  <span>{t.home.raised} ₹{charityProjects[0].raisedAmount.toLocaleString('en-IN')}</span>
                  <span>{t.home.goal} ₹{charityProjects[0].targetAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#E7E2D8] overflow-hidden">
                  <div
                    className="h-full bg-[#14532D]"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          (charityProjects[0].raisedAmount / charityProjects[0].targetAmount) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectDonationProject(charityProjects[0].id);
                  onNavigate('contributions');
                }}
                className="mt-5 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
              >
                {t.home.contributeUpiBtn}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Financial Transparency Snapshot */}
      <section className="border-t border-[#E7E2D8] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
              {t.home.publicStewardship}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
              {t.home.incomeExpenseSummary}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finance')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.home.openFullLedger}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-[#E7E2D8] rounded-xl p-6 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs text-[#57534E]">{t.home.totalVerifiedIncome}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#14532D]">
                ₹{totalIncome.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="border-t border-[#F1EDE5] pt-4">
              <p className="text-xs text-[#57534E]">{t.home.totalDisbursedExpenses}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#9A3412]">
                ₹{totalExpense.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="border-t border-[#F1EDE5] pt-4">
              <p className="text-xs text-[#57534E]">{t.home.netAvailableBalance}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#1C1917]">
                ₹{availableBalance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E7E2D8] flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
                {t.home.recentLedgerEntries}
              </h3>
              <span className="text-xs text-[#57534E]">{t.home.auditedRecords}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FBF9F5] text-xs text-[#57534E] border-b border-[#E7E2D8]">
                  <tr>
                    <th className="py-3 px-6 font-medium">{t.home.date}</th>
                    <th className="py-3 px-4 font-medium">{t.home.categoryDescription}</th>
                    <th className="py-3 px-4 font-medium">{t.home.type}</th>
                    <th className="py-3 px-6 font-medium text-right">{t.home.amount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDE5]">
                  {transactions.slice(0, 5).map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#FBF9F5]">
                      <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-[#57534E] whitespace-nowrap">
                        {tx.date}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#1C1917]">{tx.description}</p>
                        <p className="text-xs text-[#78716C]">{tx.category}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium">
                        <span className={tx.type === 'income' ? 'text-[#14532D]' : 'text-[#9A3412]'}>
                          {tx.type === 'income' ? t.home.income : t.home.expense}
                        </span>
                      </td>
                      <td
                        className={`py-3.5 px-6 text-right font-mono tabular-nums font-semibold whitespace-nowrap ${
                          tx.type === 'income' ? 'text-[#14532D]' : 'text-[#1C1917]'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Organization Leadership */}
      <section className="border-t border-[#E7E2D8] pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
              {t.home.officeBearers}
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
              {t.home.iycfLeadership}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('leadership')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.home.leadershipMembersLink}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leadership.map((leader) => (
            <div
              key={leader.id}
              className="bg-white border border-[#E7E2D8] rounded-xl p-6 flex items-start gap-4"
            >
              <div className="w-16 h-16 rounded-lg overflow-hidden border border-[#E7E2D8] shrink-0 bg-[#EBE6DF]">
                <SafeImage
                  src={leader.photoUrl}
                  alt={leader.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={leader.name}
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#14532D] uppercase tracking-wider">
                  {roleLabel(leader.role)}
                </p>
                <h3 className="mt-1 font-serif text-lg font-semibold text-[#1C1917] truncate">
                  {leader.name}
                </h3>
                <p className="mt-1 text-xs text-[#57534E] line-clamp-2">{leader.bio}</p>
                <a
                  href={`tel:${leader.mobile.replace(/\s+/g, '')}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#1C1917] hover:text-[#14532D]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#57534E]" aria-hidden="true" />
                  {leader.mobile}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Local Business Sponsor Spotlight */}
      {spotlightAd && (
        <section className="border-t border-[#E7E2D8] pt-12">
          <div className="bg-[#F7F4EE] border border-[#E7E2D8] rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
                {t.home.communitySponsor} · {spotlightAd.category}
              </p>
              <h3 className="mt-1 font-serif text-2xl font-semibold text-[#1C1917]">
                {spotlightAd.businessName}
              </h3>
              <p className="mt-2 text-sm text-[#44403C] max-w-2xl">{spotlightAd.tagline}</p>
              <p className="mt-2 text-xs text-[#14532D] font-medium">
                {spotlightAd.offer} · {spotlightAd.location} · {spotlightAd.contactPhone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sponsors')}
              className="px-5 py-2.5 text-sm font-medium text-[#1C1917] bg-white border border-[#E7E2D8] rounded-lg hover:bg-[#FBF9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.home.viewAllSponsors}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
