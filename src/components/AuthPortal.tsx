import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Bell,
  CreditCard,
  FileSpreadsheet,
  Globe,
  Lock,
  LogOut,
  ShieldCheck,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type { AuthState, SectionKey } from '../types.ts';
import {
  Button,
  Card,
  FieldLabel,
  SectionHeader,
  SegmentedTabs,
  SelectInput,
  TextInput,
} from './ui/Primitives.tsx';

interface AuthPortalProps {
  auth: AuthState;
  token: string | null;
  onAuthSuccess: (token: string) => Promise<void>;
  onLogout: () => void;
  onRefresh: () => Promise<void>;
  onNavigate: (target: SectionKey) => void;
}

type PublicVisitorTab = 'member-login' | 'member-register' | 'visitor';

export function AuthPortal({
  auth,
  token,
  onAuthSuccess,
  onLogout,
  onRefresh,
  onNavigate,
}: AuthPortalProps) {
  const { t, roleLabel } = useLanguage();

  // Simplified Member-First Auth State (Admin access separated)
  const [visitorTab, setVisitorTab] = useState<PublicVisitorTab>('member-login');
  const [showAdminGate, setShowAdminGate] = useState(false);
  const [adminSubRole, setAdminSubRole] = useState<'admin' | 'pst'>('pst');

  // Member Login & Registration fields
  const [memberMobile, setMemberMobile] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [memberConfirmPassword, setMemberConfirmPassword] = useState('');
  const [memberName, setMemberName] = useState('');
  const [memberAge, setMemberAge] = useState('28');
  const [memberMarital, setMemberMarital] = useState<'Married' | 'Unmarried'>('Unmarried');
  const [memberProfession, setMemberProfession] = useState('');
  const [memberRole, setMemberRole] = useState('Youth Volunteer');
  const [memberJoinedYear, setMemberJoinedYear] = useState(String(new Date().getFullYear()));
  const [memberConsent, setMemberConsent] = useState(true);

  // Visitor Auth fields
  const [publicAuthMode, setPublicAuthMode] = useState<'login' | 'register'>('login');
  const [publicName, setPublicName] = useState('');
  const [publicContact, setPublicContact] = useState('');
  const [publicArea, setPublicArea] = useState('Indhra Nagar, Ponnamaravathy');
  const [publicPassword, setPublicPassword] = useState('');
  const [publicConfirmPassword, setPublicConfirmPassword] = useState('');

  // Admin / PST fields
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [pstDesignation, setPstDesignation] = useState<'President' | 'Secretary' | 'Trustee'>(
    'President'
  );
  const [pstPasswordInput, setPstPasswordInput] = useState('');
  const [pstConfirmPasswordInput, setPstConfirmPasswordInput] = useState('');

  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Signed-in Member Self-Profile State
  const [myProfName, setMyProfName] = useState('');
  const [myProfAge, setMyProfAge] = useState('28');
  const [myProfMarital, setMyProfMarital] = useState<'Married' | 'Unmarried'>('Unmarried');
  const [myProfProfession, setMyProfProfession] = useState('');
  const [myProfRole, setMyProfRole] = useState('Member');
  const [myProfYear, setMyProfYear] = useState(String(new Date().getFullYear()));
  const [myProfConsent, setMyProfConsent] = useState(true);
  const [myProfMobile, setMyProfMobile] = useState('');
  const [myProfSaving, setMyProfSaving] = useState(false);

  useEffect(() => {
    if (auth.role !== 'member' || !token) return;
    let cancelled = false;
    fetch('/api/member/profile', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((profile) => {
        if (cancelled || !profile) return;
        setMyProfName(profile.name || '');
        setMyProfAge(profile.age ? String(profile.age) : '28');
        setMyProfMarital(profile.maritalStatus === 'Married' ? 'Married' : 'Unmarried');
        setMyProfProfession(profile.profession || '');
        setMyProfRole(profile.committeeRole || 'Member');
        setMyProfYear(profile.joinedYear || String(new Date().getFullYear()));
        setMyProfConsent(Boolean(profile.publicConsent));
        setMyProfMobile(profile.mobile || '');
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [auth.role, auth.memberId, token]);

  const handleMemberSubmit = async (e: FormEvent, mode: 'login' | 'register') => {
    e.preventDefault();
    setAuthError(null);
    if (mode === 'register' && memberPassword !== memberConfirmPassword) {
      setAuthError('Passwords do not match. Please re-enter carefully.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint =
        mode === 'register' ? '/api/auth/member/register' : '/api/auth/member/login';
      const payload =
        mode === 'register'
          ? {
              name: memberName,
              age: Number(memberAge),
              maritalStatus: memberMarital,
              profession: memberProfession,
              mobile: memberMobile,
              committeeRole: memberRole,
              joinedYear: memberJoinedYear,
              publicConsent: memberConsent,
              password: memberPassword,
            }
          : {
              mobile: memberMobile,
              password: memberPassword,
            };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Member authentication failed.');
      setMemberPassword('');
      setMemberConfirmPassword('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePublicSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (publicAuthMode === 'register' && publicPassword !== publicConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint =
        publicAuthMode === 'register' ? '/api/auth/public/register' : '/api/auth/public/login';
      const payload =
        publicAuthMode === 'register'
          ? {
              name: publicName,
              contact: publicContact,
              area: publicArea,
              password: publicPassword,
            }
          : {
              contact: publicContact,
              password: publicPassword,
            };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign-in failed.');
      setPublicPassword('');
      setPublicConfirmPassword('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminSubmit = async (e: FormEvent, isSetup: boolean) => {
    e.preventDefault();
    setAuthError(null);
    if (isSetup && passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint = isSetup ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin sign-in failed.');
      setPasswordInput('');
      setConfirmPasswordInput('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePstSubmit = async (e: FormEvent, isSetup: boolean) => {
    e.preventDefault();
    setAuthError(null);
    if (isSetup && pstPasswordInput !== pstConfirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint = isSetup ? '/api/auth/pst/setup' : '/api/auth/pst/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pstPasswordInput, designation: pstDesignation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'PST sign-in failed.');
      setPstPasswordInput('');
      setPstConfirmPasswordInput('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid PST passcode.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleDemoEnter = async (role: 'admin' | 'pst' | 'member' | 'public') => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role,
          ...(role === 'pst' ? { designation: pstDesignation } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Demo sign-in failed.');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setAuthLoading(false);
    }
  };

  // SIGNED-IN MEMBER PORTAL
  if (auth.isAuthenticated && token && auth.role === 'member') {
    const quickLinks: { section: SectionKey; label: string; icon: typeof Bell }[] = [
      { section: 'prayers', label: t.admin.memberQuickPrayers, icon: Bell },
      { section: 'bayan', label: t.admin.memberQuickBayan, icon: Video },
      { section: 'contributions', label: t.admin.memberQuickContribute, icon: CreditCard },
      { section: 'finance', label: t.admin.memberQuickLedger, icon: FileSpreadsheet },
      { section: 'members', label: t.admin.memberQuickDirectory, icon: Users },
    ];

    return (
      <div className="space-y-8 pb-16 pt-6 sm:pt-8">
        <div className="border-b border-[#E5DFD3] pb-6">
          <SectionHeader
            as="h1"
            kicker={`${t.admin.memberPortalBadge} · ${auth.userName || ''}`}
            title={t.admin.memberPortalTitle}
            rightSlot={
              <Button variant="secondary" onClick={onLogout}>
                <LogOut className="w-4 h-4" aria-hidden="true" />
                {t.admin.signOut}
              </Button>
            }
          />
        </div>

        {statusMessage && (
          <div className="p-4 rounded-xl bg-[#14532D]/10 border border-[#14532D]/30 text-[15px] text-[#14532D] font-medium">
            {statusMessage}
          </div>
        )}

        <Card variant="tinted" padding="md">
          <p className="text-[15px] text-[#44403C] leading-relaxed">{t.admin.memberReadOnlyNotice}</p>
        </Card>

        <Card padding="lg">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setMyProfSaving(true);
              try {
                const res = await fetch('/api/member/profile', {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                  },
                  body: JSON.stringify({
                    name: myProfName,
                    age: Number(myProfAge),
                    maritalStatus: myProfMarital,
                    profession: myProfProfession,
                    committeeRole: myProfRole,
                    joinedYear: myProfYear,
                    publicConsent: myProfConsent,
                  }),
                });
                const body = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(body.error || 'Unable to update member details.');
                await onRefresh();
                setStatusMessage(t.admin.memberProfileSaved);
                window.setTimeout(() => setStatusMessage(null), 3500);
              } catch (err: unknown) {
                setStatusMessage(
                  err instanceof Error ? err.message : 'Unable to update member details.'
                );
              } finally {
                setMyProfSaving(false);
              }
            }}
            className="space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-[22px] font-semibold text-[#1C1917]">
                {t.admin.memberMyProfileTitle}
              </h2>
              {myProfMobile && (
                <span className="font-mono text-[13px] text-[#57534E]">{myProfMobile}</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <FieldLabel htmlFor="prof-name">{t.admin.memberNameLabel}</FieldLabel>
                <TextInput
                  id="prof-name"
                  type="text"
                  required
                  value={myProfName}
                  onChange={(e) => setMyProfName(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-age">{t.admin.memberAgeLabel}</FieldLabel>
                <TextInput
                  id="prof-age"
                  type="number"
                  required
                  min={16}
                  max={110}
                  value={myProfAge}
                  onChange={(e) => setMyProfAge(e.target.value)}
                  className="font-mono"
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-marital">{t.admin.memberMaritalLabel}</FieldLabel>
                <SelectInput
                  id="prof-marital"
                  value={myProfMarital}
                  onChange={(e) => setMyProfMarital(e.target.value as 'Married' | 'Unmarried')}
                >
                  <option value="Married">{t.community.married}</option>
                  <option value="Unmarried">{t.community.unmarried}</option>
                </SelectInput>
              </div>
              <div>
                <FieldLabel htmlFor="prof-profession">{t.admin.memberProfessionLabel}</FieldLabel>
                <TextInput
                  id="prof-profession"
                  type="text"
                  required
                  value={myProfProfession}
                  onChange={(e) => setMyProfProfession(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-role">{t.admin.memberCommitteeRoleLabel}</FieldLabel>
                <TextInput
                  id="prof-role"
                  type="text"
                  required
                  value={myProfRole}
                  onChange={(e) => setMyProfRole(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="prof-year">{t.admin.memberJoinedYearLabel}</FieldLabel>
                <TextInput
                  id="prof-year"
                  type="text"
                  required
                  value={myProfYear}
                  onChange={(e) => setMyProfYear(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <label className="flex items-center gap-2.5 text-[14px] text-[#44403C] cursor-pointer min-h-[44px]">
                <input
                  type="checkbox"
                  checked={myProfConsent}
                  onChange={(e) => setMyProfConsent(e.target.checked)}
                  className="w-4 h-4 accent-[#14532D]"
                />
                <span>{t.admin.consentCheckbox}</span>
              </label>

              <Button type="submit" disabled={myProfSaving}>
                {t.admin.memberSaveProfileBtn}
              </Button>
            </div>
          </form>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="flex items-center gap-3.5 p-5 bg-white border border-[#E5DFD3] rounded-2xl hover:border-[#14532D]/50 text-left transition-colors cursor-pointer min-h-[68px]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-serif text-[18px] font-semibold text-[#1C1917]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // SIGNED-IN GENERAL PUBLIC PORTAL
  if (auth.isAuthenticated && token && auth.role === 'public') {
    const quickLinks: { section: SectionKey; label: string; icon: typeof Bell }[] = [
      { section: 'prayers', label: t.admin.memberQuickPrayers, icon: Bell },
      { section: 'bayan', label: t.admin.memberQuickBayan, icon: Video },
      { section: 'contributions', label: t.admin.memberQuickContribute, icon: CreditCard },
      { section: 'finance', label: t.admin.memberQuickLedger, icon: FileSpreadsheet },
      { section: 'members', label: t.admin.memberQuickDirectory, icon: Users },
    ];

    return (
      <div className="space-y-8 pb-16 pt-6 sm:pt-8">
        <div className="border-b border-[#E5DFD3] pb-6">
          <SectionHeader
            as="h1"
            kicker={`${t.admin.publicPortalBadge} · ${auth.userName || ''}`}
            title={t.admin.publicPortalTitle}
            rightSlot={
              <Button variant="secondary" onClick={onLogout}>
                <LogOut className="w-4 h-4" aria-hidden="true" />
                {t.admin.signOut}
              </Button>
            }
          />
        </div>

        <Card variant="tinted" padding="md">
          <p className="text-[15px] text-[#44403C] leading-relaxed">{t.admin.publicReadOnlyNotice}</p>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => onNavigate(item.section)}
                className="flex items-center gap-3.5 p-5 bg-white border border-[#E5DFD3] rounded-2xl hover:border-[#14532D]/50 text-left transition-colors cursor-pointer min-h-[68px]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-serif text-[18px] font-semibold text-[#1C1917]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // UNAUTHENTICATED LOGIN & REGISTRATION (MEMBER-FIRST, ADMIN SEPARATED)
  const adminNeedsSetup = !auth.envPasscodeConfigured && !auth.adminClaimed;
  const pstNeedsSetup = !auth.envPstPasscodeConfigured && !auth.pstClaimed;

  return (
    <div className="py-8 sm:py-12 pb-20">
      <div className="max-w-xl mx-auto space-y-6">
        {!showAdminGate ? (
          <Card padding="lg" className="space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                {visitorTab === 'visitor' ? (
                  <Globe className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Users className="w-5 h-5" aria-hidden="true" />
                )}
              </div>
              <div>
                <h1 className="font-serif text-[26px] sm:text-[30px] font-semibold text-[#1C1917] leading-tight">
                  {visitorTab === 'visitor'
                    ? t.admin.publicPortalHeadline
                    : t.admin.memberPortalHeadline}
                </h1>
                <p className="mt-1 text-[14px] sm:text-[15px] text-[#57534E] leading-relaxed">
                  {visitorTab === 'visitor' ? t.admin.publicPortalSub : t.admin.memberPortalSub}
                </p>
              </div>
            </div>

            <SegmentedTabs<PublicVisitorTab>
              ariaLabel="Account sign in options"
              fullWidth
              activeId={visitorTab}
              onChange={(next) => {
                setVisitorTab(next);
                setAuthError(null);
              }}
              items={[
                { id: 'member-login', label: t.admin.memberLoginTab },
                { id: 'member-register', label: t.admin.memberRegisterTab },
                { id: 'visitor', label: t.admin.rolePublic },
              ]}
            />

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[14px] text-[#991B1B] font-medium"
              >
                {authError}
              </div>
            )}

            {visitorTab === 'member-login' && (
              <div className="space-y-5">
                <form onSubmit={(e) => handleMemberSubmit(e, 'login')} className="space-y-4">
                  <div>
                    <FieldLabel htmlFor="mem-login-mobile">{t.admin.memberMobileLabel}</FieldLabel>
                    <TextInput
                      id="mem-login-mobile"
                      type="tel"
                      required
                      value={memberMobile}
                      onChange={(e) => setMemberMobile(e.target.value)}
                      placeholder="+91 98421 XXXXX"
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="mem-login-pass">{t.admin.memberPasswordLabel}</FieldLabel>
                    <TextInput
                      id="mem-login-pass"
                      type="password"
                      required
                      minLength={6}
                      value={memberPassword}
                      onChange={(e) => setMemberPassword(e.target.value)}
                      placeholder="••••••"
                    />
                  </div>
                  <Button type="submit" fullWidth size="lg" disabled={authLoading}>
                    {authLoading ? t.admin.verifyingBtn : t.admin.memberSignInBtn}
                  </Button>
                </form>

                <div className="pt-4 border-t border-[#EBE6DF] space-y-3">
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={authLoading}
                    onClick={() => void handleDemoEnter('member')}
                  >
                    <UserCheck className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                    {t.admin.demoEnterMemberBtn}
                  </Button>
                </div>
              </div>
            )}

            {visitorTab === 'member-register' && (
              <form onSubmit={(e) => handleMemberSubmit(e, 'register')} className="space-y-4">
                <div>
                  <FieldLabel htmlFor="mem-reg-name">{t.admin.memberNameLabel}</FieldLabel>
                  <TextInput
                    id="mem-reg-name"
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder={t.admin.fullNamePlaceholder}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="mem-reg-age">{t.admin.memberAgeLabel}</FieldLabel>
                    <TextInput
                      id="mem-reg-age"
                      type="number"
                      required
                      min={16}
                      max={110}
                      value={memberAge}
                      onChange={(e) => setMemberAge(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="mem-reg-marital">{t.admin.memberMaritalLabel}</FieldLabel>
                    <SelectInput
                      id="mem-reg-marital"
                      value={memberMarital}
                      onChange={(e) => setMemberMarital(e.target.value as 'Married' | 'Unmarried')}
                    >
                      <option value="Married">{t.community.married}</option>
                      <option value="Unmarried">{t.community.unmarried}</option>
                    </SelectInput>
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="mem-reg-prof">{t.admin.memberProfessionLabel}</FieldLabel>
                  <TextInput
                    id="mem-reg-prof"
                    type="text"
                    required
                    value={memberProfession}
                    onChange={(e) => setMemberProfession(e.target.value)}
                    placeholder={t.admin.professionPlaceholder}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="mem-reg-role">{t.admin.memberCommitteeRoleLabel}</FieldLabel>
                    <TextInput
                      id="mem-reg-role"
                      type="text"
                      required
                      value={memberRole}
                      onChange={(e) => setMemberRole(e.target.value)}
                      placeholder={t.admin.rolePlaceholder}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="mem-reg-year">{t.admin.memberJoinedYearLabel}</FieldLabel>
                    <TextInput
                      id="mem-reg-year"
                      type="text"
                      required
                      maxLength={10}
                      value={memberJoinedYear}
                      onChange={(e) => setMemberJoinedYear(e.target.value)}
                      className="font-mono"
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="mem-reg-mobile">{t.admin.memberMobileLabel}</FieldLabel>
                  <TextInput
                    id="mem-reg-mobile"
                    type="tel"
                    required
                    value={memberMobile}
                    onChange={(e) => setMemberMobile(e.target.value)}
                    placeholder="+91 98421 XXXXX"
                    className="font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="mem-reg-pass">{t.admin.memberPasswordLabel}</FieldLabel>
                    <TextInput
                      id="mem-reg-pass"
                      type="password"
                      required
                      minLength={6}
                      value={memberPassword}
                      onChange={(e) => setMemberPassword(e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="mem-reg-pass2">
                      {t.admin.memberConfirmPasswordLabel}
                    </FieldLabel>
                    <TextInput
                      id="mem-reg-pass2"
                      type="password"
                      required
                      minLength={6}
                      value={memberConfirmPassword}
                      onChange={(e) => setMemberConfirmPassword(e.target.value)}
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 text-[14px] text-[#44403C] pt-1 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={memberConsent}
                    onChange={(e) => setMemberConsent(e.target.checked)}
                    className="w-4 h-4 accent-[#14532D]"
                  />
                  <span>{t.admin.consentCheckbox}</span>
                </label>

                <Button type="submit" fullWidth size="lg" disabled={authLoading}>
                  {authLoading ? t.admin.verifyingBtn : t.admin.memberRegisterBtn}
                </Button>
              </form>
            )}

            {visitorTab === 'visitor' && (
              <div className="space-y-5">
                <SegmentedTabs<'login' | 'register'>
                  fullWidth
                  activeId={publicAuthMode}
                  onChange={(mode) => {
                    setPublicAuthMode(mode);
                    setAuthError(null);
                  }}
                  items={[
                    { id: 'login', label: t.admin.publicLoginTab },
                    { id: 'register', label: t.admin.publicRegisterTab },
                  ]}
                />

                <form onSubmit={handlePublicSubmit} className="space-y-4">
                  {publicAuthMode === 'register' && (
                    <>
                      <div>
                        <FieldLabel htmlFor="pub-name">{t.admin.memberNameLabel}</FieldLabel>
                        <TextInput
                          id="pub-name"
                          type="text"
                          required
                          value={publicName}
                          onChange={(e) => setPublicName(e.target.value)}
                          placeholder={t.admin.fullNamePlaceholder}
                        />
                      </div>
                      <div>
                        <FieldLabel htmlFor="pub-area">{t.admin.publicAreaLabel}</FieldLabel>
                        <TextInput
                          id="pub-area"
                          type="text"
                          value={publicArea}
                          onChange={(e) => setPublicArea(e.target.value)}
                          placeholder={t.admin.publicAreaPlaceholder}
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <FieldLabel htmlFor="pub-contact">{t.admin.publicContactLabel}</FieldLabel>
                    <TextInput
                      id="pub-contact"
                      type="text"
                      required
                      value={publicContact}
                      onChange={(e) => setPublicContact(e.target.value)}
                      placeholder={t.admin.publicContactPlaceholder}
                    />
                  </div>

                  <div
                    className={
                      publicAuthMode === 'register'
                        ? 'grid grid-cols-1 sm:grid-cols-2 gap-4'
                        : ''
                    }
                  >
                    <div>
                      <FieldLabel htmlFor="pub-pass">{t.admin.memberPasswordLabel}</FieldLabel>
                      <TextInput
                        id="pub-pass"
                        type="password"
                        required
                        minLength={6}
                        value={publicPassword}
                        onChange={(e) => setPublicPassword(e.target.value)}
                      />
                    </div>
                    {publicAuthMode === 'register' && (
                      <div>
                        <FieldLabel htmlFor="pub-pass2">
                          {t.admin.memberConfirmPasswordLabel}
                        </FieldLabel>
                        <TextInput
                          id="pub-pass2"
                          type="password"
                          required
                          minLength={6}
                          value={publicConfirmPassword}
                          onChange={(e) => setPublicConfirmPassword(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  <Button type="submit" fullWidth size="lg" disabled={authLoading}>
                    {authLoading
                      ? t.admin.verifyingBtn
                      : publicAuthMode === 'register'
                        ? t.admin.publicRegisterBtn
                        : t.admin.publicSignInBtn}
                  </Button>
                </form>

                <div className="pt-4 border-t border-[#EBE6DF]">
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={authLoading}
                    onClick={() => void handleDemoEnter('public')}
                  >
                    {t.admin.demoEnterPublicBtn}
                  </Button>
                </div>
              </div>
            )}

            {/* Quiet Separated Entry for Office Bearers / Admin */}
            <div className="pt-4 border-t border-[#EBE6DF] flex items-center justify-between gap-4">
              <span className="text-[13px] text-[#57534E]">{t.admin.portalSub}</span>
              <button
                type="button"
                onClick={() => {
                  setShowAdminGate(true);
                  setAuthError(null);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 text-[13px] font-semibold text-[#14532D] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                {t.nav.admin}
              </button>
            </div>
          </Card>
        ) : (
          <Card padding="lg" className="space-y-6">
            <button
              type="button"
              onClick={() => {
                setShowAdminGate(false);
                setAuthError(null);
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-[14px] font-medium text-[#44403C] hover:text-[#14532D] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t.nav.memberLogin}
            </button>

            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-serif text-[26px] font-semibold text-[#1C1917] leading-tight">
                  {adminSubRole === 'pst' ? t.admin.pstTitle : t.admin.portalTitle}
                </h1>
                <p className="mt-1 text-[14px] text-[#57534E]">
                  {adminSubRole === 'pst' ? t.admin.pstLoginSub : t.admin.portalSub}
                </p>
              </div>
            </div>

            <SegmentedTabs<'pst' | 'admin'>
              fullWidth
              activeId={adminSubRole}
              onChange={(role) => {
                setAdminSubRole(role);
                setAuthError(null);
              }}
              items={[
                { id: 'pst', label: t.admin.adminAccessPst },
                { id: 'admin', label: t.admin.adminAccessAdmin },
              ]}
            />

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[14px] text-[#991B1B] font-medium"
              >
                {authError}
              </div>
            )}

            {adminSubRole === 'pst' ? (
              <form
                onSubmit={(e) => handlePstSubmit(e, pstNeedsSetup)}
                className="space-y-4"
              >
                <div>
                  <FieldLabel htmlFor="pst-role">{t.admin.designationLabel}</FieldLabel>
                  <SelectInput
                    id="pst-role"
                    value={pstDesignation}
                    onChange={(e) =>
                      setPstDesignation(e.target.value as 'President' | 'Secretary' | 'Trustee')
                    }
                  >
                    <option value="President">{roleLabel('President')}</option>
                    <option value="Secretary">{roleLabel('Secretary')}</option>
                    <option value="Trustee">{roleLabel('Trustee')}</option>
                  </SelectInput>
                </div>

                <div>
                  <FieldLabel htmlFor="pst-pass">
                    {pstNeedsSetup ? t.admin.createPasswordLabel : t.admin.pstPasscodeLabel}
                  </FieldLabel>
                  <TextInput
                    id="pst-pass"
                    type="password"
                    required
                    minLength={pstNeedsSetup ? 6 : 1}
                    value={pstPasswordInput}
                    onChange={(e) => setPstPasswordInput(e.target.value)}
                    placeholder={t.admin.pstPasscodePlaceholder}
                  />
                </div>

                {pstNeedsSetup && (
                  <div>
                    <FieldLabel htmlFor="pst-pass2">{t.admin.confirmPasswordLabel}</FieldLabel>
                    <TextInput
                      id="pst-pass2"
                      type="password"
                      required
                      minLength={6}
                      value={pstConfirmPasswordInput}
                      onChange={(e) => setPstConfirmPasswordInput(e.target.value)}
                    />
                  </div>
                )}

                <Button type="submit" fullWidth size="lg" disabled={authLoading}>
                  {authLoading
                    ? t.admin.verifyingBtn
                    : pstNeedsSetup
                      ? t.admin.claimPstBtn
                      : t.admin.signInPstBtn}
                </Button>

                <div className="pt-3 border-t border-[#EBE6DF]">
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={authLoading}
                    onClick={() => void handleDemoEnter('pst')}
                  >
                    {`${t.admin.demoEnterPstBtn} (${roleLabel(pstDesignation)})`}
                  </Button>
                </div>
              </form>
            ) : (
              <form
                onSubmit={(e) => handleAdminSubmit(e, adminNeedsSetup)}
                className="space-y-4"
              >
                <div>
                  <FieldLabel htmlFor="adm-pass">
                    {adminNeedsSetup ? t.admin.createPasswordLabel : t.admin.passcodeLabel}
                  </FieldLabel>
                  <TextInput
                    id="adm-pass"
                    type="password"
                    required
                    minLength={adminNeedsSetup ? 6 : 1}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={t.admin.passcodePlaceholder}
                  />
                </div>

                {adminNeedsSetup && (
                  <div>
                    <FieldLabel htmlFor="adm-pass2">{t.admin.confirmPasswordLabel}</FieldLabel>
                    <TextInput
                      id="adm-pass2"
                      type="password"
                      required
                      minLength={6}
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    />
                  </div>
                )}

                <Button type="submit" fullWidth size="lg" disabled={authLoading}>
                  {authLoading
                    ? t.admin.verifyingBtn
                    : adminNeedsSetup
                      ? t.admin.claimBtn
                      : t.admin.signInBtn}
                </Button>

                <div className="pt-3 border-t border-[#EBE6DF]">
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={authLoading}
                    onClick={() => void handleDemoEnter('admin')}
                  >
                    {t.admin.demoEnterAdminBtn}
                  </Button>
                </div>
              </form>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
