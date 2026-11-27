import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { Achievement, OrganizationInfo, SectionKey } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';

interface AboutSectionProps {
  organization: OrganizationInfo;
  achievements: Achievement[];
  onNavigate?: (section: SectionKey) => void;
}

export function AboutSection({ organization, achievements, onNavigate }: AboutSectionProps) {
  const { t, loc } = useLanguage();

  return (
    <div className="space-y-14 pb-16 pt-8">
      {/* Editorial Introduction */}
      <section className="border-b border-[#E7E2D8] pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
              {t.about.kicker}
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1 max-w-3xl">
              {organization.name}
            </h1>
          </div>
          {onNavigate && (
            <div className="flex items-center gap-1 p-1 bg-[#F1EDE5] rounded-lg shrink-0 self-start md:self-auto overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-3.5 py-2 text-xs font-medium rounded-md bg-white text-[#1C1917] shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.about}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('members')}
                className="px-3.5 py-2 text-xs font-medium rounded-md text-[#57534E] hover:text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.members}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('leadership')}
                className="px-3.5 py-2 text-xs font-medium rounded-md text-[#57534E] hover:text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.leadership}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sponsors')}
                className="px-3.5 py-2 text-xs font-medium rounded-md text-[#57534E] hover:text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.sponsors}
              </button>
            </div>
          )}
        </div>
        <p className="mt-5 text-base sm:text-lg text-[#44403C] leading-relaxed max-w-3xl first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#14532D]">
          {organization.intro}
        </p>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-[#E7E2D8] rounded-xl p-8">
          <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold">
            {t.about.ourVision}
          </p>
          <p className="mt-3 font-serif text-xl text-[#1C1917] leading-relaxed">
            {organization.vision}
          </p>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-xl p-8">
          <p className="text-xs uppercase tracking-widest text-[#78350F] font-semibold">
            {t.about.ourMission}
          </p>
          <p className="mt-3 font-serif text-xl text-[#1C1917] leading-relaxed">
            {organization.mission}
          </p>
        </div>
      </section>

      {/* Objectives, Welfare & Future Plans */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-[#F7F4EE] border border-[#E7E2D8] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">{t.about.coreObjectives}</h2>
          <ul className="mt-4 space-y-3 text-sm text-[#44403C]">
            {organization.objectives.map((item, idx) => (
              <li key={idx} className="leading-relaxed pb-3 border-b border-[#E7E2D8] last:border-b-0 last:pb-0">
                <span className="font-mono text-xs text-[#14532D] mr-2">0{idx + 1}.</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            {t.about.socialWelfare}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-[#44403C]">
            {organization.welfareActivities.map((item, idx) => (
              <li key={idx} className="leading-relaxed pb-3 border-b border-[#F1EDE5] last:border-b-0 last:pb-0">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-[#E7E2D8] rounded-xl p-6">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            {t.about.futurePlans}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-[#44403C]">
            {organization.futurePlans.map((item, idx) => (
              <li key={idx} className="leading-relaxed pb-3 border-b border-[#F1EDE5] last:border-b-0 last:pb-0">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Published Achievements */}
      <section className="border-t border-[#E7E2D8] pt-12">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
            {t.about.completedInitiatives}
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
            {t.about.achievementsTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {achievements.map((ach) => {
            const title = loc(ach.id, 'title', ach.title);
            const category = loc(ach.id, 'category', ach.category);
            const summary = loc(ach.id, 'description', ach.summary);
            const impactMetric = loc(ach.id, 'impactMetric', ach.impactMetric);

            return (
              <article
                key={ach.id}
                className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#EBE6DF] overflow-hidden">
                  <SafeImage
                    src={ach.imageUrl}
                    alt={title}
                    className="w-full h-full object-cover"
                    fallbackTitle={title}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#57534E]">
                      <span className="font-medium text-[#14532D]">{category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{ach.date}</span>
                    </div>
                    <h3 className="mt-2 font-serif text-lg font-semibold text-[#1C1917] leading-snug">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{summary}</p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-[#F1EDE5] text-xs font-mono tabular-nums font-medium text-[#1C1917]">
                    {impactMetric}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
