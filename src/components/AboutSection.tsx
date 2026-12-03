import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { Achievement, OrganizationInfo, SectionKey } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';
import { Card, SectionHeader, SegmentedTabs } from './ui/Primitives.tsx';

interface AboutSectionProps {
  organization: OrganizationInfo;
  achievements: Achievement[];
  onNavigate?: (section: SectionKey) => void;
}

export function AboutSection({ organization, achievements, onNavigate }: AboutSectionProps) {
  const { t, loc } = useLanguage();

  return (
    <div className="space-y-8 sm:space-y-10 pb-8 pt-2">
      <section className="space-y-4">
        <SectionHeader as="h1" kicker={t.about.kicker} title={organization.name} />
        {onNavigate && (
          <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
            <SegmentedTabs<SectionKey>
              ariaLabel="Organization sections"
              activeId="about"
              onChange={onNavigate}
              items={[
                { id: 'about', label: t.nav.about },
                { id: 'members', label: t.nav.members },
                { id: 'leadership', label: t.nav.leadership },
                { id: 'sponsors', label: t.nav.sponsors },
              ]}
            />
          </div>
        )}
        <Card padding="md">
          <p className="text-[15px] sm:text-[17px] text-[#44403C] leading-relaxed">
            {organization.intro}
          </p>
        </Card>
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <Card padding="md">
          <p className="text-[12px] uppercase tracking-wider text-[#14532D] font-semibold">
            {t.about.ourVision}
          </p>
          <p className="mt-2 font-serif text-[19px] sm:text-[21px] text-[#1C1917] leading-relaxed">
            {organization.vision}
          </p>
        </Card>

        <Card padding="md">
          <p className="text-[12px] uppercase tracking-wider text-[#78350F] font-semibold">
            {t.about.ourMission}
          </p>
          <p className="mt-2 font-serif text-[19px] sm:text-[21px] text-[#1C1917] leading-relaxed">
            {organization.mission}
          </p>
        </Card>
      </section>

      {/* Objectives, Welfare & Future Plans */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card variant="tinted" padding="md">
          <h2 className="font-serif text-[19px] font-semibold text-[#1C1917]">
            {t.about.coreObjectives}
          </h2>
          <ul className="mt-3 space-y-2.5 text-[14px] sm:text-[15px] text-[#44403C]">
            {organization.objectives.map((item, idx) => (
              <li
                key={idx}
                className="leading-relaxed pb-2.5 border-b border-[#E5DFD3] last:border-b-0 last:pb-0"
              >
                <span className="font-mono text-[13px] font-semibold text-[#14532D] mr-2">
                  0{idx + 1}.
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md">
          <h2 className="font-serif text-[19px] font-semibold text-[#1C1917]">
            {t.about.socialWelfare}
          </h2>
          <ul className="mt-3 space-y-2.5 text-[14px] sm:text-[15px] text-[#44403C]">
            {organization.welfareActivities.map((item, idx) => (
              <li
                key={idx}
                className="leading-relaxed pb-2.5 border-b border-[#F1EDE5] last:border-b-0 last:pb-0"
              >
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md">
          <h2 className="font-serif text-[19px] font-semibold text-[#1C1917]">
            {t.about.futurePlans}
          </h2>
          <ul className="mt-3 space-y-2.5 text-[14px] sm:text-[15px] text-[#44403C]">
            {organization.futurePlans.map((item, idx) => (
              <li
                key={idx}
                className="leading-relaxed pb-2.5 border-b border-[#F1EDE5] last:border-b-0 last:pb-0"
              >
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </section>

      {/* Published Achievements */}
      <section>
        <SectionHeader
          kicker={t.about.completedInitiatives}
          title={t.about.achievementsTitle}
          className="mb-4"
        />

        <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-3">
          {achievements.map((ach) => {
            const title = loc(ach.id, 'title', ach.title);
            const category = loc(ach.id, 'category', ach.category);
            const summary = loc(ach.id, 'description', ach.summary);
            const impactMetric = loc(ach.id, 'impactMetric', ach.impactMetric);

            return (
              <Card
                key={ach.id}
                padding="none"
                className="w-[82vw] max-w-[320px] md:w-auto shrink-0 snap-start overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EBE6DF] overflow-hidden">
                  <SafeImage
                    src={ach.imageUrl}
                    alt={title}
                    className="w-full h-full object-cover"
                    fallbackTitle={title}
                  />
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[13px] text-[#57534E]">
                      <span className="font-semibold text-[#14532D]">{category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{ach.date}</span>
                    </div>
                    <h3 className="mt-1.5 font-serif text-[18px] font-semibold text-[#1C1917] leading-snug">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-[14px] text-[#44403C] leading-relaxed">{summary}</p>
                  </div>
                  <p className="mt-4 pt-3 border-t border-[#F1EDE5] text-[13px] font-mono tabular-nums font-semibold text-[#1C1917]">
                    {impactMetric}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
