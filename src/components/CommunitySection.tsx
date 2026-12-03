import { useState } from 'react';
import { Lock, Phone, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { Advertisement, LeadershipMember, Member, SectionKey } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';
import { Button, Card, SectionHeader, SegmentedTabs, TextInput } from './ui/Primitives.tsx';

interface CommunitySectionProps {
  activeTab: 'members' | 'leadership' | 'sponsors';
  onTabChange: (tab: SectionKey) => void;
  members: Member[];
  leadership: LeadershipMember[];
  advertisements: Advertisement[];
  isAdmin: boolean;
  onOpenAdmin: () => void;
}

type MemberRoleFilter = 'all' | 'office' | 'volunteer' | 'member';

function classifyMemberRole(committeeRole: string): Exclude<MemberRoleFilter, 'all'> {
  const lower = committeeRole.toLowerCase();
  if (
    lower.includes('president') ||
    lower.includes('secretary') ||
    lower.includes('trustee') ||
    lower.includes('treasurer') ||
    lower.includes('lead') ||
    lower.includes('coordinator') ||
    lower.includes('head') ||
    lower.includes('committee')
  ) {
    return 'office';
  }
  if (
    lower.includes('volunteer') ||
    lower.includes('youth') ||
    lower.includes('media') ||
    lower.includes('welfare')
  ) {
    return 'volunteer';
  }
  return 'member';
}

export function CommunitySection({
  activeTab,
  onTabChange,
  members,
  leadership,
  advertisements,
  isAdmin,
  onOpenAdmin,
}: CommunitySectionProps) {
  const { t, roleLabel } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<MemberRoleFilter>('all');

  const filteredMembers = members.filter((m) => {
    if (roleFilter !== 'all' && classifyMemberRole(m.committeeRole) !== roleFilter) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.profession.toLowerCase().includes(q) ||
      m.committeeRole.toLowerCase().includes(q)
    );
  });

  const sectionTitle =
    activeTab === 'members'
      ? t.community.membersTitle
      : activeTab === 'leadership'
        ? t.community.leadershipTitle
        : t.community.sponsorsTitle;

  const sectionSubtitle =
    activeTab === 'members'
      ? t.community.membersSubtitle
      : activeTab === 'leadership'
        ? t.community.leadershipSubtitle
        : t.community.sponsorsSubtitle;

  return (
    <div className="space-y-6 sm:space-y-8 pb-8 pt-2">
      <div className="space-y-4">
        <SectionHeader
          as="h1"
          kicker={t.community.kicker}
          title={sectionTitle}
          subtitle={sectionSubtitle}
        />

        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <SegmentedTabs<SectionKey>
            ariaLabel="Community sections"
            activeId={activeTab}
            onChange={onTabChange}
            items={[
              { id: 'about', label: t.nav.about },
              { id: 'members', label: `${t.nav.members} (${members.length})` },
              { id: 'leadership', label: t.nav.leadership },
              { id: 'sponsors', label: t.nav.sponsors },
            ]}
          />
        </div>
      </div>

      {activeTab === 'members' && (
        <div className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
              <div className="relative max-w-md w-full">
                <Search
                  className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <TextInput
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.community.searchPlaceholder}
                  aria-label={t.community.searchPlaceholder}
                  className="pl-10 bg-white"
                />
              </div>

              <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
                <SegmentedTabs<MemberRoleFilter>
                  ariaLabel="Filter members by role"
                  activeId={roleFilter}
                  onChange={setRoleFilter}
                  items={[
                    { id: 'all', label: t.community.filterAll },
                    { id: 'office', label: t.community.filterOfficeBearers },
                    { id: 'volunteer', label: t.community.filterVolunteers },
                    { id: 'member', label: t.community.filterMembers },
                  ]}
                />
              </div>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 min-h-[44px] text-[13px] font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                {t.community.adminUnlockLink}
              </button>
            )}
          </div>

          {filteredMembers.length === 0 ? (
            <Card padding="lg" className="text-center py-10">
              <p className="text-[15px] text-[#57534E]">{t.community.noMembersMatch}</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredMembers.map((member) => (
                <Card key={member.id} padding="md" className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#E5DFD3] shrink-0 bg-[#EBE6DF]">
                      <SafeImage
                        src={member.photoUrl}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        fallbackTitle={member.name}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#14532D] truncate">
                        {member.committeeRole}
                      </p>
                      <h2 className="mt-0.5 font-serif text-[19px] font-semibold text-[#1C1917] truncate">
                        {member.name}
                      </h2>
                      <p className="text-[14px] text-[#44403C] truncate">{member.profession}</p>
                    </div>
                  </div>

                  <dl className="pt-3 border-t border-[#F1EDE5] grid grid-cols-2 gap-y-2.5 gap-x-3 text-[13px]">
                    <div>
                      <dt className="text-[#78716C]">{t.community.ageLabel}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917] font-medium mt-0.5">
                        {member.age !== null
                          ? `${member.age} ${t.community.yearsSuffix}`
                          : t.community.privateLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">{t.community.maritalLabel}</dt>
                      <dd className="text-[#1C1917] font-medium mt-0.5">
                        {member.maritalStatus === 'Private'
                          ? t.community.privateLabel
                          : member.maritalStatus === 'Married'
                            ? t.community.married
                            : t.community.unmarried}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">{t.community.memberSince}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917] font-medium mt-0.5">
                        {member.joinedYear}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">{t.community.contactLabel}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917] font-medium mt-0.5 truncate">
                        {member.mobile || t.community.consentPrivate}
                      </dd>
                    </div>
                  </dl>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'leadership' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {leadership.map((leader) => (
            <Card key={leader.id} padding="none" className="overflow-hidden flex flex-col">
              <div className="aspect-square bg-[#EBE6DF] overflow-hidden">
                <SafeImage
                  src={leader.photoUrl}
                  alt={leader.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={leader.name}
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold uppercase tracking-wider text-[#14532D]">
                      {roleLabel(leader.role)}
                    </span>
                    <span className="font-mono tabular-nums text-[#57534E]">
                      {t.community.sincePrefix} {leader.sinceYear}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-[22px] font-semibold text-[#1C1917]">
                    {leader.name}
                  </h2>
                  <p className="mt-2 text-[15px] text-[#44403C] leading-relaxed">{leader.bio}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F1EDE5]">
                  <a
                    href={`tel:${leader.mobile.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 min-h-[44px] text-[15px] font-mono tabular-nums font-semibold text-[#1C1917] hover:text-[#14532D]"
                  >
                    <Phone className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                    {leader.mobile}
                  </a>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'sponsors' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {advertisements
              .filter((ad) => ad.active)
              .map((ad) => (
                <Card key={ad.id} padding="md" className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[13px] text-[#57534E]">
                      <span className="font-semibold text-[#14532D]">{ad.category}</span>
                      <span>{ad.slotType}</span>
                    </div>
                    <h2 className="mt-2 font-serif text-[20px] font-semibold text-[#1C1917]">
                      {ad.businessName}
                    </h2>
                    <p className="mt-2 text-[14px] sm:text-[15px] text-[#44403C] leading-relaxed">
                      {ad.tagline}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F1EDE5] space-y-1.5 text-[13px]">
                    <p className="font-semibold text-[#78350F]">{ad.offer}</p>
                    <p className="text-[#44403C]">
                      {ad.location} ·{' '}
                      <a
                        href={`tel:${ad.contactPhone.replace(/\s+/g, '')}`}
                        className="font-mono tabular-nums font-medium text-[#14532D] hover:underline"
                      >
                        {ad.contactPhone}
                      </a>
                    </p>
                  </div>
                </Card>
              ))}
          </div>

          <Card
            variant="tinted"
            padding="lg"
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <h3 className="font-serif text-[20px] font-semibold text-[#1C1917]">
                {t.community.sponsorCtaTitle}
              </h3>
              <p className="text-[14px] sm:text-[15px] text-[#44403C] mt-1">
                {t.community.sponsorCtaDesc}
              </p>
            </div>
            {isAdmin && (
              <Button variant="primary" onClick={onOpenAdmin}>
                {t.community.manageSlotsBtn}
              </Button>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
