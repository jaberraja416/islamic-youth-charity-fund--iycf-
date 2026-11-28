import { useState } from 'react';
import { Lock, Phone, Search } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { Advertisement, LeadershipMember, Member, SectionKey } from '../types.ts';
import { SafeImage } from './SafeImage.tsx';

interface CommunitySectionProps {
  activeTab: 'members' | 'leadership' | 'sponsors';
  onTabChange: (tab: SectionKey) => void;
  members: Member[];
  leadership: LeadershipMember[];
  advertisements: Advertisement[];
  isAdmin: boolean;
  onOpenAdmin: () => void;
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

  const filteredMembers = members.filter((m) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.profession.toLowerCase().includes(q) ||
      m.committeeRole.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-10 pb-16 pt-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E7E2D8] pb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
            {t.community.kicker}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            {activeTab === 'members'
              ? t.community.membersTitle
              : activeTab === 'leadership'
                ? t.community.leadershipTitle
                : t.community.sponsorsTitle}
          </h1>
          <p className="mt-2 text-base text-[#57534E] max-w-2xl">
            {activeTab === 'members'
              ? t.community.membersSubtitle
              : activeTab === 'leadership'
                ? t.community.leadershipSubtitle
                : t.community.sponsorsSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1EDE5] rounded-lg shrink-0 self-start md:self-auto overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => onTabChange('about')}
            className="px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer text-[#57534E] hover:text-[#1C1917]"
          >
            {t.nav.about}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('members')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'members'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {t.nav.members} ({members.length})
          </button>
          <button
            type="button"
            onClick={() => onTabChange('leadership')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'leadership'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {t.nav.leadership}
          </button>
          <button
            type="button"
            onClick={() => onTabChange('sponsors')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sponsors'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {t.nav.sponsors}
          </button>
        </div>
      </div>

      {activeTab === 'members' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.community.searchPlaceholder}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
              />
            </div>

            {!isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                {t.community.adminUnlockLink}
              </button>
            )}
          </div>

          {filteredMembers.length === 0 ? (
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-10 text-center text-sm text-[#57534E]">
              {t.community.noMembersMatch}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMembers.map((member) => (
                <article
                  key={member.id}
                  className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-[#E7E2D8] shrink-0 bg-[#EBE6DF]">
                      <SafeImage
                        src={member.photoUrl}
                        alt={member.name}
                        className="w-full h-full object-cover"
                        fallbackTitle={member.name}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#14532D]">{member.committeeRole}</p>
                      <h2 className="mt-0.5 font-serif text-lg font-semibold text-[#1C1917] truncate">
                        {member.name}
                      </h2>
                      <p className="text-xs text-[#57534E]">{member.profession}</p>
                    </div>
                  </div>

                  <dl className="pt-3 border-t border-[#F1EDE5] grid grid-cols-2 gap-y-2 text-xs">
                    <div>
                      <dt className="text-[#78716C]">{t.community.ageLabel}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917] mt-0.5">
                        {member.age !== null
                          ? `${member.age} ${t.community.yearsSuffix}`
                          : t.community.privateLabel}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">{t.community.maritalLabel}</dt>
                      <dd className="text-[#1C1917] mt-0.5">
                        {member.maritalStatus === 'Private'
                          ? t.community.privateLabel
                          : member.maritalStatus === 'Married'
                            ? t.community.married
                            : t.community.unmarried}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">{t.community.memberSince}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917] mt-0.5">
                        {member.joinedYear}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#78716C]">{t.community.contactLabel}</dt>
                      <dd className="font-mono tabular-nums text-[#1C1917] mt-0.5">
                        {member.mobile || t.community.consentPrivate}
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'leadership' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {leadership.map((leader) => (
            <article
              key={leader.id}
              className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="aspect-square bg-[#EBE6DF] overflow-hidden">
                <SafeImage
                  src={leader.photoUrl}
                  alt={leader.name}
                  className="w-full h-full object-cover"
                  fallbackTitle={leader.name}
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-[#14532D]">
                      {roleLabel(leader.role)}
                    </span>
                    <span className="font-mono tabular-nums text-[#78716C]">
                      {t.community.sincePrefix} {leader.sinceYear}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#1C1917]">
                    {leader.name}
                  </h2>
                  <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{leader.bio}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#F1EDE5]">
                  <a
                    href={`tel:${leader.mobile.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 text-sm font-mono tabular-nums font-medium text-[#1C1917] hover:text-[#14532D]"
                  >
                    <Phone className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                    {leader.mobile}
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'sponsors' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {advertisements
              .filter((ad) => ad.active)
              .map((ad) => (
                <article
                  key={ad.id}
                  className="bg-white border border-[#E7E2D8] rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-[#57534E]">
                      <span className="font-medium text-[#14532D]">{ad.category}</span>
                      <span>{ad.slotType}</span>
                    </div>
                    <h2 className="mt-2 font-serif text-xl font-semibold text-[#1C1917]">
                      {ad.businessName}
                    </h2>
                    <p className="mt-2 text-sm text-[#57534E] leading-relaxed">{ad.tagline}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F1EDE5] space-y-1.5 text-xs">
                    <p className="font-medium text-[#78350F]">{ad.offer}</p>
                    <p className="text-[#57534E]">
                      {ad.location} · <span className="font-mono tabular-nums">{ad.contactPhone}</span>
                    </p>
                  </div>
                </article>
              ))}
          </div>

          <div className="bg-[#F7F4EE] border border-[#E7E2D8] rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917]">
                {t.community.sponsorCtaTitle}
              </h3>
              <p className="text-sm text-[#57534E] mt-1">
                {t.community.sponsorCtaDesc}
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.community.manageSlotsBtn}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
