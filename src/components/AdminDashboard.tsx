import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Bell,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  Globe,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type {
  Achievement,
  Advertisement,
  Announcement,
  AuditLogEntry,
  AuthState,
  BayanVideo,
  CharityProject,
  Contribution,
  FinancialTransaction,
  LeadershipMember,
  Member,
  OrganizationInfo,
  PrayerTiming,
  SectionKey,
  WafathAnnouncement,
} from '../types.ts';

type AdminTab =
  | 'overview'
  | 'wafath'
  | 'bayan'
  | 'prayers'
  | 'about'
  | 'contributions'
  | 'finance'
  | 'members'
  | 'leadership'
  | 'sponsors';

interface AdminDashboardProps {
  auth: AuthState;
  token: string | null;
  organization: OrganizationInfo;
  prayerTimings: PrayerTiming[];
  bayanVideos: BayanVideo[];
  achievements: Achievement[];
  charityProjects: CharityProject[];
  contributions: Contribution[];
  transactions: FinancialTransaction[];
  auditLogs: AuditLogEntry[];
  members: Member[];
  leadership: LeadershipMember[];
  announcements: Announcement[];
  wafathAnnouncements: WafathAnnouncement[];
  advertisements: Advertisement[];
  onAuthSuccess: (token: string) => Promise<void>;
  onLogout: () => void;
  onRefresh: () => Promise<void>;
  onNavigate?: (target: SectionKey) => void;
}

export function AdminDashboard({
  auth,
  token,
  organization,
  prayerTimings,
  bayanVideos,
  achievements,
  contributions,
  transactions,
  auditLogs,
  members,
  leadership,
  wafathAnnouncements,
  advertisements,
  onAuthSuccess,
  onLogout,
  onRefresh,
  onNavigate,
}: AdminDashboardProps) {
  const { t, prayerLabel, roleLabel } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loginRole, setLoginRole] = useState<'admin' | 'member' | 'public'>('admin');
  const [adminSubRole, setAdminSubRole] = useState<'admin' | 'pst'>('admin');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [pstDesignation, setPstDesignation] = useState<'President' | 'Secretary' | 'Trustee'>('President');
  const [pstPasswordInput, setPstPasswordInput] = useState('');
  const [pstConfirmPasswordInput, setPstConfirmPasswordInput] = useState('');
  const [memberAuthMode, setMemberAuthMode] = useState<'login' | 'register'>('register');
  const [memberLoginMobile, setMemberLoginMobile] = useState('');
  const [memberLoginPassword, setMemberLoginPassword] = useState('');
  const [memberRegConfirmPassword, setMemberRegConfirmPassword] = useState('');
  const [memberRegName, setMemberRegName] = useState('');
  const [memberRegAge, setMemberRegAge] = useState('28');
  const [memberRegMarital, setMemberRegMarital] = useState<'Married' | 'Unmarried'>('Unmarried');
  const [memberRegProfession, setMemberRegProfession] = useState('');
  const [memberRegRole, setMemberRegRole] = useState('Youth Volunteer');
  const [memberRegJoinedYear, setMemberRegJoinedYear] = useState(String(new Date().getFullYear()));
  const [memberRegConsent, setMemberRegConsent] = useState(true);
  const [publicAuthMode, setPublicAuthMode] = useState<'login' | 'register'>('login');
  const [publicName, setPublicName] = useState('');
  const [publicContact, setPublicContact] = useState('');
  const [publicArea, setPublicArea] = useState('Indhra Nagar, Ponnamaravathy');
  const [publicPassword, setPublicPassword] = useState('');
  const [publicConfirmPassword, setPublicConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Logged-in Member Self-Profile State
  const [myProfName, setMyProfName] = useState('');
  const [myProfAge, setMyProfAge] = useState('28');
  const [myProfMarital, setMyProfMarital] = useState<'Married' | 'Unmarried'>('Unmarried');
  const [myProfProfession, setMyProfProfession] = useState('');
  const [myProfRole, setMyProfRole] = useState('Member');
  const [myProfYear, setMyProfYear] = useState(String(new Date().getFullYear()));
  const [myProfConsent, setMyProfConsent] = useState(true);
  const [myProfMobile, setMyProfMobile] = useState('');
  const [myProfSaving, setMyProfSaving] = useState(false);

  // Admin-only PST Passcode update
  const [newPstPasscode, setNewPstPasscode] = useState('');
  const [pstMgmtLoading, setPstMgmtLoading] = useState(false);

  // Prayer Timings Edit State
  const [prayerDraft, setPrayerDraft] = useState<PrayerTiming[]>(prayerTimings);

  // Bayan Form State
  const [bayanTitle, setBayanTitle] = useState('');
  const [bayanImam, setBayanImam] = useState('Moulavi H. Abdul Rahman Qasimi');
  const [bayanTopic, setBayanTopic] = useState('Charity & Zakat');
  const [bayanDuration, setBayanDuration] = useState('03:30');
  const [bayanDesc, setBayanDesc] = useState('');
  const [bayanVideoUrl, setBayanVideoUrl] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedLocalFile, setUploadedLocalFile] = useState(false);

  // Transaction Form State
  const [txType, setTxType] = useState<'income' | 'expense'>('income');
  const [txCategory, setTxCategory] = useState('Public Donations');
  const [txDesc, setTxDesc] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txRef, setTxRef] = useState('');

  // Member Form State
  const [memName, setMemName] = useState('');
  const [memAge, setMemAge] = useState('28');
  const [memMarital, setMemMarital] = useState<'Married' | 'Unmarried'>('Unmarried');
  const [memProfession, setMemProfession] = useState('');
  const [memMobile, setMemMobile] = useState('');
  const [memRole, setMemRole] = useState('Youth Volunteer');
  const [memConsent, setMemConsent] = useState(true);

  // Leadership Edit State
  const [leadDraft, setLeadDraft] = useState<LeadershipMember[]>(leadership);

  // About & Achievement State
  const [aboutIntro, setAboutIntro] = useState(organization.intro);
  const [aboutVision, setAboutVision] = useState(organization.vision);
  const [aboutMission, setAboutMission] = useState(organization.mission);
  const [aboutUpi, setAboutUpi] = useState(organization.upiId);
  const [achTitle, setAchTitle] = useState('');
  const [achCategory, setAchCategory] = useState('Social Welfare');
  const [achSummary, setAchSummary] = useState('');
  const [achImpact, setAchImpact] = useState('');

  // Sponsor & Announcement State
  const [adName, setAdName] = useState('');
  const [adCat, setAdCat] = useState('Local Business');
  const [adTagline, setAdTagline] = useState('');
  const [adOffer, setAdOffer] = useState('');
  const [adPhone, setAdPhone] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annCat, setAnnCat] = useState('Mosque Notice');
  const [annBody, setAnnBody] = useState('');

  // Wafath (Death News) Form State
  const [wafathName, setWafathName] = useState('');
  const [wafathRelation, setWafathRelation] = useState('');
  const [wafathAge, setWafathAge] = useState('');
  const [wafathArea, setWafathArea] = useState('Indhra Nagar, Ponnamaravathy');
  const [wafathDate, setWafathDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [wafathTime, setWafathTime] = useState('');
  const [wafathBurial, setWafathBurial] = useState('Ponnamaravathy Muslim Kabarasthan');
  const [wafathNotes, setWafathNotes] = useState('');
  const [wafathSubmitting, setWafathSubmitting] = useState(false);
  const [editingWafathId, setEditingWafathId] = useState<string | null>(null);
  const [wafathPushOnUpdate, setWafathPushOnUpdate] = useState(true);

  const flash = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(null), 3500);
  };

  useEffect(() => {
    setPrayerDraft(prayerTimings);
  }, [prayerTimings]);

  useEffect(() => {
    setLeadDraft(leadership);
  }, [leadership]);

  useEffect(() => {
    setAboutIntro(organization.intro);
    setAboutVision(organization.vision);
    setAboutMission(organization.mission);
    setAboutUpi(organization.upiId);
  }, [organization.intro, organization.vision, organization.mission, organization.upiId]);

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

  const apiCall = async (url: string, method: string, body?: unknown) => {
    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Operation failed.');
    }
    return data;
  };

  const handleSetupAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed.');
      setPasswordInput('');
      setConfirmPasswordInput('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to claim admin access.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign-in failed.');
      setPasswordInput('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSetupPst = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (pstPasswordInput !== pstConfirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/pst/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pstPasswordInput, designation: pstDesignation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'PST setup failed.');
      setPstPasswordInput('');
      setPstConfirmPasswordInput('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Unable to activate PST access.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginPst = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/pst/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pstPasswordInput, designation: pstDesignation }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'PST sign-in failed.');
      setPstPasswordInput('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Invalid PST passcode.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleMemberAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (memberAuthMode === 'register' && memberLoginPassword !== memberRegConfirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint =
        memberAuthMode === 'register' ? '/api/auth/member/register' : '/api/auth/member/login';
      const payload =
        memberAuthMode === 'register'
          ? {
              name: memberRegName,
              age: Number(memberRegAge),
              maritalStatus: memberRegMarital,
              profession: memberRegProfession,
              mobile: memberLoginMobile,
              committeeRole: memberRegRole,
              joinedYear: memberRegJoinedYear,
              publicConsent: memberRegConsent,
              password: memberLoginPassword,
            }
          : {
              mobile: memberLoginMobile,
              password: memberLoginPassword,
            };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Member authentication failed.');
      setMemberLoginPassword('');
      setMemberRegConfirmPassword('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePublicAuth = async (e: FormEvent) => {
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
      if (!res.ok) throw new Error(data.error || 'Public sign-in failed.');
      setPublicPassword('');
      setPublicConfirmPassword('');
      await onAuthSuccess(data.token);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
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

  const handleVideoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadError(null);
    if (file.size > 50 * 1024 * 1024) {
      setUploadError('Video file must be 50MB or smaller.');
      return;
    }
    const nameParts = file.name.split('.');
    const ext = (nameParts.length > 1 ? nameParts[nameParts.length - 1] : 'mp4').toLowerCase();
    setUploadingVideo(true);
    try {
      const res = await fetch(`/api/admin/bayan/upload?ext=${encodeURIComponent(ext)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': file.type || 'video/mp4',
        },
        body: file,
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Video upload failed.');
      setBayanVideoUrl(body.videoUrl || '');
      setUploadedLocalFile(true);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload video.');
    } finally {
      setUploadingVideo(false);
    }
  };

  if (!auth.isAuthenticated || !token) {
    const adminNeedsSetup = !auth.envPasscodeConfigured && !auth.adminClaimed;
    const pstNeedsSetup = !auth.envPstPasscodeConfigured && !auth.pstClaimed;

    const headerTitle =
      loginRole === 'admin'
        ? adminSubRole === 'admin'
          ? adminNeedsSetup
            ? t.admin.initTitle
            : t.admin.portalTitle
          : pstNeedsSetup
            ? t.admin.pstInitTitle
            : t.admin.pstTitle
        : loginRole === 'member'
          ? t.admin.memberPortalHeadline
          : t.admin.publicPortalHeadline;

    const headerSub =
      loginRole === 'admin'
        ? adminSubRole === 'admin'
          ? adminNeedsSetup
            ? t.admin.initSub
            : t.admin.portalSub
          : pstNeedsSetup
            ? t.admin.pstInitSub
            : t.admin.pstLoginSub
        : loginRole === 'member'
          ? t.admin.memberPortalSub
          : t.admin.publicPortalSub;

    return (
      <div className="py-12 flex justify-center">
        <div className="w-full max-w-xl bg-white border border-[#E7E2D8] rounded-xl p-8 space-y-6">
          {/* Primary 3-Login Switcher: Admin | Member | General Public */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F1EDE5] rounded-xl">
            {(
              [
                ['admin', t.admin.roleAdmin],
                ['member', t.admin.roleMember],
                ['public', t.admin.rolePublic],
              ] as const
            ).map(([roleKey, roleText]) => (
              <button
                key={roleKey}
                type="button"
                onClick={() => {
                  setLoginRole(roleKey);
                  setAuthError(null);
                }}
                className={`py-2 px-2 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                  loginRole === roleKey
                    ? 'bg-white text-[#1C1917] shadow-sm font-semibold'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {roleText}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
              {loginRole === 'member' ? (
                <Users className="w-5 h-5" aria-hidden="true" />
              ) : loginRole === 'public' ? (
                <Globe className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {headerTitle}
              </h1>
              <p className="text-xs text-[#57534E]">{headerSub}</p>
            </div>
          </div>

          {authError && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
              {authError}
            </div>
          )}

          {/* 1. ADMIN LOGIN (Administrator or PST Office Bearers) */}
          {loginRole === 'admin' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setAdminSubRole('admin');
                    setAuthError(null);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    adminSubRole === 'admin'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.admin.adminAccessAdmin}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminSubRole('pst');
                    setAuthError(null);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    adminSubRole === 'pst'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.admin.adminAccessPst}
                </button>
              </div>

              {adminSubRole === 'admin' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={authLoading}
                    onClick={() => void handleDemoEnter('admin')}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                  >
                    {authLoading ? t.admin.verifyingBtn : t.admin.demoEnterAdminBtn}
                  </button>
                  <p className="text-[11px] text-center text-[#78716C]">{t.admin.demoOrDivider}</p>
                </div>
              )}

              {adminSubRole === 'admin' &&
                (adminNeedsSetup ? (
                  <form onSubmit={handleSetupAdmin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                        {t.admin.createPasswordLabel}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                        {t.admin.confirmPasswordLabel}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPasswordInput}
                        onChange={(e) => setConfirmPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-[#14532D] bg-[#F7F4EE] border border-[#14532D]/30 rounded-lg hover:bg-[#EFECE4] cursor-pointer"
                    >
                      {authLoading ? t.admin.claimingBtn : t.admin.claimBtn}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                        {t.admin.passcodeLabel}
                      </label>
                      <input
                        type="password"
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={t.admin.passcodePlaceholder}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-[#14532D] bg-[#F7F4EE] border border-[#14532D]/30 rounded-lg hover:bg-[#EFECE4] cursor-pointer"
                    >
                      {authLoading ? t.admin.verifyingBtn : t.admin.signInBtn}
                    </button>
                  </form>
                ))}

              {adminSubRole === 'pst' && (
                <form
                  onSubmit={pstNeedsSetup ? handleSetupPst : handleLoginPst}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                      {t.admin.designationLabel}
                    </label>
                    <select
                      value={pstDesignation}
                      onChange={(e) =>
                        setPstDesignation(e.target.value as 'President' | 'Secretary' | 'Trustee')
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                    >
                      <option value="President">{roleLabel('President')}</option>
                      <option value="Secretary">{roleLabel('Secretary')}</option>
                      <option value="Trustee">{roleLabel('Trustee')}</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={() => void handleDemoEnter('pst')}
                      className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                    >
                      {authLoading
                        ? t.admin.verifyingBtn
                        : `${t.admin.demoEnterPstBtn} (${roleLabel(pstDesignation)})`}
                    </button>
                    <p className="text-[11px] text-center text-[#78716C]">
                      {t.admin.demoOrDivider}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                      {pstNeedsSetup ? t.admin.createPasswordLabel : t.admin.pstPasscodeLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={pstNeedsSetup ? 6 : 1}
                      value={pstPasswordInput}
                      onChange={(e) => setPstPasswordInput(e.target.value)}
                      placeholder={t.admin.pstPasscodePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  {pstNeedsSetup && (
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                        {t.admin.confirmPasswordLabel}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={pstConfirmPasswordInput}
                        onChange={(e) => setPstConfirmPasswordInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-[#14532D] bg-[#F7F4EE] border border-[#14532D]/30 rounded-lg hover:bg-[#EFECE4] cursor-pointer"
                  >
                    {authLoading
                      ? t.admin.verifyingBtn
                      : pstNeedsSetup
                        ? t.admin.claimPstBtn
                        : t.admin.signInPstBtn}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* 2. MEMBER LOGIN (Members enter all required directory details on registration) */}
          {loginRole === 'member' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void handleDemoEnter('member')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  {authLoading ? t.admin.verifyingBtn : t.admin.demoEnterMemberBtn}
                </button>
                <p className="text-[11px] text-center text-[#78716C]">{t.admin.demoOrDivider}</p>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setMemberAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    memberAuthMode === 'register'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.admin.memberRegisterTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMemberAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    memberAuthMode === 'login'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.admin.memberLoginTab}
                </button>
              </div>

              <form onSubmit={handleMemberAuth} className="space-y-3.5">
                {memberAuthMode === 'register' && (
                  <>
                    <p className="text-xs text-[#57534E] bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg px-3 py-2">
                      {t.admin.memberRequiredDetailsNote}
                    </p>

                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.admin.memberNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={memberRegName}
                        onChange={(e) => setMemberRegName(e.target.value)}
                        placeholder={t.admin.fullNamePlaceholder}
                        className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1">
                          {t.admin.memberAgeLabel}
                        </label>
                        <input
                          type="number"
                          required
                          min={16}
                          max={110}
                          value={memberRegAge}
                          onChange={(e) => setMemberRegAge(e.target.value)}
                          placeholder={t.admin.agePlaceholder}
                          className="w-full px-3.5 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1">
                          {t.admin.memberMaritalLabel}
                        </label>
                        <select
                          required
                          value={memberRegMarital}
                          onChange={(e) =>
                            setMemberRegMarital(e.target.value as 'Married' | 'Unmarried')
                          }
                          className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                        >
                          <option value="Married">{t.community.married}</option>
                          <option value="Unmarried">{t.community.unmarried}</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.admin.memberProfessionLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={memberRegProfession}
                        onChange={(e) => setMemberRegProfession(e.target.value)}
                        placeholder={t.admin.professionPlaceholder}
                        className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1">
                          {t.admin.memberCommitteeRoleLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={memberRegRole}
                          onChange={(e) => setMemberRegRole(e.target.value)}
                          placeholder={t.admin.rolePlaceholder}
                          className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#44403C] mb-1">
                          {t.admin.memberJoinedYearLabel}
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={10}
                          value={memberRegJoinedYear}
                          onChange={(e) => setMemberRegJoinedYear(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    {t.admin.memberMobileLabel}
                  </label>
                  <input
                    type="tel"
                    required
                    value={memberLoginMobile}
                    onChange={(e) => setMemberLoginMobile(e.target.value)}
                    placeholder="+91 98421..."
                    className="w-full px-3.5 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                  />
                </div>

                <div className={memberAuthMode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
                  <div>
                    <label className="block text-xs font-medium text-[#44403C] mb-1">
                      {t.admin.memberPasswordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={memberLoginPassword}
                      onChange={(e) => setMemberLoginPassword(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  {memberAuthMode === 'register' && (
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.admin.memberConfirmPasswordLabel}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={memberRegConfirmPassword}
                        onChange={(e) => setMemberRegConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  )}
                </div>

                {memberAuthMode === 'register' && (
                  <label className="flex items-center gap-2 text-xs text-[#44403C] pt-1">
                    <input
                      type="checkbox"
                      checked={memberRegConsent}
                      onChange={(e) => setMemberRegConsent(e.target.checked)}
                      className="accent-[#14532D]"
                    />
                    {t.admin.consentCheckbox}
                  </label>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
                >
                  {authLoading
                    ? t.admin.verifyingBtn
                    : memberAuthMode === 'register'
                      ? t.admin.memberRegisterBtn
                      : t.admin.memberSignInBtn}
                </button>
              </form>
            </div>
          )}

          {/* 3. GENERAL PUBLIC LOGIN */}
          {loginRole === 'public' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => void handleDemoEnter('public')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] transition-colors cursor-pointer"
                >
                  {authLoading ? t.admin.verifyingBtn : t.admin.demoEnterPublicBtn}
                </button>
                <p className="text-[11px] text-center text-[#78716C]">{t.admin.demoOrDivider}</p>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setPublicAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    publicAuthMode === 'login'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.admin.publicLoginTab}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPublicAuthMode('register');
                    setAuthError(null);
                  }}
                  className={`py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    publicAuthMode === 'register'
                      ? 'bg-[#14532D] text-white'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.admin.publicRegisterTab}
                </button>
              </div>

              <form onSubmit={handlePublicAuth} className="space-y-3.5">
                {publicAuthMode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.admin.memberNameLabel}
                      </label>
                      <input
                        type="text"
                        required
                        value={publicName}
                        onChange={(e) => setPublicName(e.target.value)}
                        placeholder={t.admin.fullNamePlaceholder}
                        className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.admin.publicAreaLabel}
                      </label>
                      <input
                        type="text"
                        value={publicArea}
                        onChange={(e) => setPublicArea(e.target.value)}
                        placeholder={t.admin.publicAreaPlaceholder}
                        className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1">
                    {t.admin.publicContactLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={publicContact}
                    onChange={(e) => setPublicContact(e.target.value)}
                    placeholder={t.admin.publicContactPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                  />
                </div>

                <div className={publicAuthMode === 'register' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
                  <div>
                    <label className="block text-xs font-medium text-[#44403C] mb-1">
                      {t.admin.memberPasswordLabel}
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={publicPassword}
                      onChange={(e) => setPublicPassword(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  {publicAuthMode === 'register' && (
                    <div>
                      <label className="block text-xs font-medium text-[#44403C] mb-1">
                        {t.admin.memberConfirmPasswordLabel}
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={publicConfirmPassword}
                        onChange={(e) => setPublicConfirmPassword(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
                >
                  {authLoading
                    ? t.admin.verifyingBtn
                    : publicAuthMode === 'register'
                      ? t.admin.publicRegisterBtn
                      : t.admin.publicSignInBtn}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Signed-in Member Portal (View & update own Member Directory details + quick community links)
  if (auth.role === 'member') {
    const quickLinks: { section: SectionKey; label: string; icon: typeof Bell }[] = [
      { section: 'prayers', label: t.admin.memberQuickPrayers, icon: Bell },
      { section: 'bayan', label: t.admin.memberQuickBayan, icon: Video },
      { section: 'contributions', label: t.admin.memberQuickContribute, icon: CreditCard },
      { section: 'finance', label: t.admin.memberQuickLedger, icon: FileSpreadsheet },
      { section: 'members', label: t.admin.memberQuickDirectory, icon: Users },
    ];

    return (
      <div className="space-y-8 pb-16 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2D8] pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold flex items-center gap-1.5">
              <UserCheck className="w-4 h-4" aria-hidden="true" />
              {t.admin.memberPortalBadge} · {auth.userName}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
              {t.admin.memberPortalTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#E7E2D8] rounded-lg hover:bg-[#F7F4EE] cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            {t.admin.signOut}
          </button>
        </div>

        {statusMessage && (
          <div className="p-3.5 rounded-lg bg-[#14532D]/10 border border-[#14532D]/30 text-sm text-[#14532D] font-medium">
            {statusMessage}
          </div>
        )}

        <div className="p-4 rounded-xl bg-[#F7F4EE] border border-[#E7E2D8] text-sm text-[#44403C]">
          {t.admin.memberReadOnlyNotice}
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setMyProfSaving(true);
            try {
              await apiCall('/api/member/profile', 'PUT', {
                name: myProfName,
                age: Number(myProfAge),
                maritalStatus: myProfMarital,
                profession: myProfProfession,
                committeeRole: myProfRole,
                joinedYear: myProfYear,
                publicConsent: myProfConsent,
              });
              await onRefresh();
              flash(t.admin.memberProfileSaved);
            } catch (err: unknown) {
              flash(err instanceof Error ? err.message : 'Unable to update member details.');
            } finally {
              setMyProfSaving(false);
            }
          }}
          className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.memberMyProfileTitle}
            </h2>
            {myProfMobile && (
              <span className="font-mono text-xs text-[#57534E]">{myProfMobile}</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.memberNameLabel}
              </label>
              <input
                type="text"
                required
                value={myProfName}
                onChange={(e) => setMyProfName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.memberAgeLabel}
              </label>
              <input
                type="number"
                required
                min={16}
                max={110}
                value={myProfAge}
                onChange={(e) => setMyProfAge(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.memberMaritalLabel}
              </label>
              <select
                value={myProfMarital}
                onChange={(e) => setMyProfMarital(e.target.value as 'Married' | 'Unmarried')}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              >
                <option value="Married">{t.community.married}</option>
                <option value="Unmarried">{t.community.unmarried}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.memberProfessionLabel}
              </label>
              <input
                type="text"
                required
                value={myProfProfession}
                onChange={(e) => setMyProfProfession(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.memberCommitteeRoleLabel}
              </label>
              <input
                type="text"
                required
                value={myProfRole}
                onChange={(e) => setMyProfRole(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.memberJoinedYearLabel}
              </label>
              <input
                type="text"
                required
                value={myProfYear}
                onChange={(e) => setMyProfYear(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="flex items-center gap-2 text-xs text-[#44403C]">
              <input
                type="checkbox"
                checked={myProfConsent}
                onChange={(e) => setMyProfConsent(e.target.checked)}
                className="accent-[#14532D]"
              />
              {t.admin.consentCheckbox}
            </label>

            <button
              type="submit"
              disabled={myProfSaving}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.admin.memberSaveProfileBtn}
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => onNavigate?.(item.section)}
                className="flex items-center gap-3 p-5 bg-white border border-[#E7E2D8] rounded-xl hover:border-[#14532D]/50 text-left transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-serif text-lg font-semibold text-[#1C1917]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Signed-in General Public Portal (Read-only Public Community Access)
  if (auth.role === 'public') {
    const quickLinks: { section: SectionKey; label: string; icon: typeof Bell }[] = [
      { section: 'prayers', label: t.admin.memberQuickPrayers, icon: Bell },
      { section: 'bayan', label: t.admin.memberQuickBayan, icon: Video },
      { section: 'contributions', label: t.admin.memberQuickContribute, icon: CreditCard },
      { section: 'finance', label: t.admin.memberQuickLedger, icon: FileSpreadsheet },
      { section: 'members', label: t.admin.memberQuickDirectory, icon: Users },
    ];

    return (
      <div className="space-y-8 pb-16 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2D8] pb-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold flex items-center gap-1.5">
              <Globe className="w-4 h-4" aria-hidden="true" />
              {t.admin.publicPortalBadge} · {auth.userName}
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
              {t.admin.publicPortalTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#E7E2D8] rounded-lg hover:bg-[#F7F4EE] cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            {t.admin.signOut}
          </button>
        </div>

        <div className="p-4 rounded-xl bg-[#F7F4EE] border border-[#E7E2D8] text-sm text-[#44403C]">
          {t.admin.publicReadOnlyNotice}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => onNavigate?.(item.section)}
                className="flex items-center gap-3 p-5 bg-white border border-[#E7E2D8] rounded-xl hover:border-[#14532D]/50 text-left transition-colors cursor-pointer"
              >
                <div className="w-10 h-10 rounded-lg bg-[#14532D]/10 text-[#14532D] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <span className="font-serif text-lg font-semibold text-[#1C1917]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((s, tx) => s + tx.amount, 0);
  const totalExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((s, tx) => s + tx.amount, 0);
  const pendingContributions = contributions.filter((c) => !c.verified);

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: t.admin.tabs.overview },
    { id: 'wafath', label: `${t.wafath.tabLabel} (${wafathAnnouncements.length})` },
    { id: 'contributions', label: `${t.admin.tabs.contributions} (${pendingContributions.length})` },
    { id: 'finance', label: t.admin.tabs.finance },
    { id: 'prayers', label: t.admin.tabs.prayers },
    { id: 'bayan', label: t.admin.tabs.bayan },
    { id: 'members', label: t.admin.tabs.members },
    { id: 'leadership', label: t.admin.tabs.leadership },
    { id: 'about', label: t.admin.tabs.about },
    { id: 'sponsors', label: t.admin.tabs.sponsors },
  ];

  const sessionLabel =
    auth.role === 'pst'
      ? `${t.admin.pstSessionBadge} · ${auth.userName || 'PST'}`
      : t.admin.verifiedSession;

  return (
    <div className="space-y-8 pb-16 pt-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2D8] pb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            {sessionLabel}
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
            {t.admin.consoleTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={async () => {
              try {
                await apiCall('/api/admin/demo-reset', 'POST');
                await onRefresh();
                flash(t.admin.demoResetDone);
              } catch (err: unknown) {
                flash(err instanceof Error ? err.message : 'Unable to reset demo data.');
              }
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#44403C] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EFECE4] cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            {t.admin.demoResetBtn}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#E7E2D8] rounded-lg hover:bg-[#F7F4EE] cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            {t.admin.signOut}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-lg bg-[#14532D]/10 border border-[#14532D]/30 text-sm text-[#14532D] font-medium">
          {statusMessage}
        </div>
      )}

      {/* Module Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F1EDE5] rounded-xl">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5">
              <p className="text-xs text-[#57534E]">{t.admin.availableBalance}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#14532D]">
                ₹{(totalIncome - totalExpense).toLocaleString('en-IN')}
              </p>
            </div>
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5">
              <p className="text-xs text-[#57534E]">{t.admin.pendingVerification}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#9A3412]">
                {pendingContributions.length} {t.admin.donationsSuffix}
              </p>
            </div>
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5">
              <p className="text-xs text-[#57534E]">{t.admin.registeredMembers}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#1C1917]">
                {members.length} {t.admin.membersSuffix}
              </p>
            </div>
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-5">
              <p className="text-xs text-[#57534E]">{t.admin.bayanAchievements}</p>
              <p className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#1C1917]">
                {bayanVideos.length} / {achievements.length}
              </p>
            </div>
          </div>

          {auth.role === 'admin' && !auth.envPstPasscodeConfigured && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPstMgmtLoading(true);
                try {
                  await apiCall('/api/admin/pst-passcode', 'PUT', { password: newPstPasscode });
                  setNewPstPasscode('');
                  await onRefresh();
                  flash('PST office bearers passcode updated.');
                } catch (err: unknown) {
                  flash(err instanceof Error ? err.message : 'Unable to update PST passcode.');
                } finally {
                  setPstMgmtLoading(false);
                }
              }}
              className="bg-white border border-[#E7E2D8] rounded-xl p-6 flex flex-col md:flex-row md:items-end justify-between gap-4"
            >
              <div className="space-y-1 max-w-xl">
                <h2 className="font-serif text-lg font-semibold text-[#1C1917] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                  {t.admin.pstPasscodeMgmtTitle}
                </h2>
                <p className="text-xs text-[#57534E]">{t.admin.pstPasscodeMgmtDesc}</p>
              </div>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full md:w-auto">
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPstPasscode}
                  onChange={(e) => setNewPstPasscode(e.target.value)}
                  placeholder={t.admin.newPstPasscodePlaceholder}
                  className="flex-1 sm:w-60 px-3.5 py-2 text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                />
                <button
                  type="submit"
                  disabled={pstMgmtLoading}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.admin.updatePstPasscodeBtn}
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-[#E7E2D8] rounded-xl p-6">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917] mb-4">
              {t.admin.recentAuditLog}
            </h2>
            <div className="divide-y divide-[#F1EDE5]">
              {auditLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="py-3 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-[#1C1917]">{log.summary}</span>
                  <span className="font-mono tabular-nums text-xs text-[#78716C]">
                    {log.actor} · {log.timestamp.slice(0, 16).replace('T', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* WAFATH (DEATH NEWS) & PUSH NOTIFICATION — ADMIN & PST ONLY */}
      {activeTab === 'wafath' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setWafathSubmitting(true);
              try {
                if (editingWafathId) {
                  const res = (await apiCall(`/api/admin/wafath/${editingWafathId}`, 'PUT', {
                    deceasedName: wafathName,
                    relationOrParent: wafathRelation,
                    age: wafathAge ? Number(wafathAge) : null,
                    area: wafathArea,
                    janazahDate: wafathDate,
                    janazahTime: wafathTime,
                    burialPlace: wafathBurial,
                    notes: wafathNotes,
                    pushAlert: wafathPushOnUpdate,
                  })) as { wafath: WafathAnnouncement; notifiedClients: number };
                  setEditingWafathId(null);
                  setWafathName('');
                  setWafathRelation('');
                  setWafathAge('');
                  setWafathTime('');
                  setWafathNotes('');
                  await onRefresh();
                  flash(
                    `Updated Wafath notice for ${res.wafath.deceasedName}${wafathPushOnUpdate ? ` & pushed pop-up notification to ${res.notifiedClients} active user connection(s).` : '.'}`
                  );
                } else {
                  const res = (await apiCall('/api/admin/wafath', 'POST', {
                    deceasedName: wafathName,
                    relationOrParent: wafathRelation,
                    age: wafathAge ? Number(wafathAge) : null,
                    area: wafathArea,
                    janazahDate: wafathDate,
                    janazahTime: wafathTime,
                    burialPlace: wafathBurial,
                    notes: wafathNotes,
                  })) as { wafath: WafathAnnouncement; notifiedClients: number };
                  setWafathName('');
                  setWafathRelation('');
                  setWafathAge('');
                  setWafathTime('');
                  setWafathNotes('');
                  await onRefresh();
                  flash(
                    `Wafath notice posted for ${res.wafath.deceasedName} & push-notified to ${res.notifiedClients} active user connection(s).`
                  );
                }
              } catch (err: unknown) {
                flash(err instanceof Error ? err.message : 'Unable to save Wafath notice.');
              } finally {
                setWafathSubmitting(false);
              }
            }}
            className="lg:col-span-6 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#78350F]">
                {t.wafath.kicker}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#1C1917] mt-1">
                {t.wafath.adminTitle}
              </h2>
              <p className="text-xs text-[#57534E] mt-1">{t.wafath.adminSub}</p>
              <p className="text-[11px] text-[#14532D] font-medium mt-1">
                {t.wafath.adminPstOnlyNotice}
              </p>
            </div>

            <input
              type="text"
              required
              value={wafathName}
              onChange={(e) => setWafathName(e.target.value)}
              placeholder={t.wafath.deceasedPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={wafathRelation}
                onChange={(e) => setWafathRelation(e.target.value)}
                placeholder={t.wafath.relationPlaceholder}
                className="sm:col-span-2 w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
              />
              <input
                type="number"
                min={0}
                max={125}
                value={wafathAge}
                onChange={(e) => setWafathAge(e.target.value)}
                placeholder={t.wafath.agePlaceholder}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <input
              type="text"
              value={wafathArea}
              onChange={(e) => setWafathArea(e.target.value)}
              placeholder={t.wafath.areaPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                  {t.wafath.janazahDateLabel}
                </label>
                <input
                  type="date"
                  required
                  value={wafathDate}
                  onChange={(e) => setWafathDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-[#57534E] mb-1">
                  {t.wafath.janazahLabel} *
                </label>
                <input
                  type="text"
                  required
                  value={wafathTime}
                  onChange={(e) => setWafathTime(e.target.value)}
                  placeholder={t.wafath.janazahTimePlaceholder}
                  className="w-full px-3.5 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            <input
              type="text"
              value={wafathBurial}
              onChange={(e) => setWafathBurial(e.target.value)}
              placeholder={t.wafath.burialPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
            />

            <textarea
              rows={3}
              value={wafathNotes}
              onChange={(e) => setWafathNotes(e.target.value)}
              placeholder={t.wafath.notesPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
            />

            {editingWafathId && (
              <label className="flex items-center gap-2 text-xs text-[#44403C]">
                <input
                  type="checkbox"
                  checked={wafathPushOnUpdate}
                  onChange={(e) => setWafathPushOnUpdate(e.target.checked)}
                  className="accent-[#14532D]"
                />
                {t.wafath.pushOnUpdateLabel}
              </label>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={wafathSubmitting}
                className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-semibold text-white bg-[#1C1917] rounded-lg hover:bg-[#292524] cursor-pointer disabled:opacity-60"
              >
                <Bell className="w-4 h-4" aria-hidden="true" />
                {editingWafathId ? t.wafath.updatePushBtn : t.wafath.postPushBtn}
              </button>
              {editingWafathId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingWafathId(null);
                    setWafathName('');
                    setWafathRelation('');
                    setWafathAge('');
                    setWafathArea('Indhra Nagar, Ponnamaravathy');
                    setWafathDate(new Date().toISOString().slice(0, 10));
                    setWafathTime('');
                    setWafathBurial('Ponnamaravathy Muslim Kabarasthan');
                    setWafathNotes('');
                  }}
                  className="min-h-[44px] px-4 py-2.5 text-xs font-medium text-[#44403C] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EFECE4] cursor-pointer"
                >
                  {t.wafath.cancelEditBtn}
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-6 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.wafath.historyTitle} ({wafathAnnouncements.length})
            </h2>
            {wafathAnnouncements.length === 0 ? (
              <p className="text-sm text-[#78716C] py-6">{t.wafath.emptyHistory}</p>
            ) : (
              <div className="divide-y divide-[#F1EDE5]">
                {wafathAnnouncements.map((w) => (
                  <div key={w.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <p className="font-serif text-base font-semibold text-[#1C1917]">
                        {w.deceasedName}
                      </p>
                      <p className="text-xs text-[#57534E]">
                        {[w.relationOrParent, w.age !== null ? `${w.age} ${t.wafath.ageYears}` : null, w.area]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[#14532D] font-medium">
                        {t.wafath.janazahLabel}: {w.janazahDate} · {w.janazahTime}
                      </p>
                      <p className="text-xs text-[#78716C]">{w.burialPlace}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWafathId(w.id);
                          setWafathName(w.deceasedName);
                          setWafathRelation(w.relationOrParent);
                          setWafathAge(w.age !== null ? String(w.age) : '');
                          setWafathArea(w.area);
                          setWafathDate(w.janazahDate);
                          setWafathTime(w.janazahTime);
                          setWafathBurial(w.burialPlace);
                          setWafathNotes(w.notes);
                          setWafathPushOnUpdate(true);
                        }}
                        aria-label={`${t.wafath.editBtn} ${w.deceasedName}`}
                        className="min-h-[40px] px-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:bg-[#14532D]/10 rounded-lg cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.wafath.editBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiCall(`/api/admin/wafath/${w.id}`, 'DELETE');
                          if (editingWafathId === w.id) {
                            setEditingWafathId(null);
                          }
                          await onRefresh();
                          flash('Wafath notice removed.');
                        }}
                        aria-label={`Delete ${w.deceasedName}`}
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#9A3412] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VERIFY CONTRIBUTIONS */}
      {activeTab === 'contributions' && (
        <div className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E7E2D8]">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.verifyQueueTitle}
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              {t.admin.verifyQueueSub}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FBF9F5] border-b border-[#E7E2D8] text-xs text-[#57534E]">
                <tr>
                  <th className="py-3 px-6">{t.finance.receiptCol}</th>
                  <th className="py-3 px-4">{t.admin.donorPhoneCol}</th>
                  <th className="py-3 px-4">{t.admin.projectRefCol}</th>
                  <th className="py-3 px-4 text-right">{t.home.amount}</th>
                  <th className="py-3 px-6 text-right">{t.admin.actionCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EDE5]">
                {contributions.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3.5 px-6 font-mono text-xs">{c.receiptNo}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#1C1917]">{c.donorName}</p>
                      <p className="text-xs text-[#78716C] font-mono">{c.donorPhone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#57534E]">
                      <p className="font-medium text-[#1C1917]">{c.projectTitle}</p>
                      <p className="font-mono">
                        {c.paymentMethod} · {c.referenceCode}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold">
                      ₹{c.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      {c.verified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D]">
                          <CheckCircle2 className="w-4 h-4" /> {t.admin.verifiedBadge}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiCall(`/api/admin/contributions/${c.id}/verify`, 'PATCH');
                            await onRefresh();
                            flash(`Verified ${c.receiptNo} and posted to income ledger.`);
                          }}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {t.admin.verifyPostBtn}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FINANCE LEDGER */}
      {activeTab === 'finance' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiCall('/api/admin/transactions', 'POST', {
                type: txType,
                category: txCategory,
                description: txDesc,
                amount: Number(txAmount),
                reference: txRef,
              });
              setTxDesc('');
              setTxAmount('');
              setTxRef('');
              await onRefresh();
              flash('Financial record saved and logged to audit trail.');
            }}
            className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.recordFinanceTitle}
            </h2>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F1EDE5] rounded-lg">
              {(['income', 'expense'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    setTxType(kind);
                    setTxCategory(kind === 'income' ? 'Public Donations' : 'Mosque Expenses');
                  }}
                  className={`py-2 text-xs font-medium rounded-md cursor-pointer ${
                    txType === kind ? 'bg-white text-[#1C1917] shadow-sm' : 'text-[#57534E]'
                  }`}
                >
                  {kind === 'income' ? t.home.income : t.home.expense}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.categoryLabel}
              </label>
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              >
                {txType === 'income' ? (
                  <>
                    <option>Member Contributions</option>
                    <option>Public Donations</option>
                    <option>Charity Collections</option>
                    <option>Other Income</option>
                  </>
                ) : (
                  <>
                    <option>Mosque Expenses</option>
                    <option>Charity Distributions</option>
                    <option>Community Welfare</option>
                    <option>Maintenance & Development</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.descriptionLabel}
              </label>
              <input
                type="text"
                required
                value={txDesc}
                onChange={(e) => setTxDesc(e.target.value)}
                placeholder="e.g., Friday Collection / Ration Kits"
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  {t.admin.amountLabel}
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1">
                  {t.admin.voucherRefLabel}
                </label>
                <input
                  type="text"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  placeholder="VCH-2026-99"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              {t.admin.addAuditedEntry}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.auditTrailTitle}
            </h2>
            <div className="divide-y divide-[#F1EDE5] max-h-[420px] overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-3 text-xs">
                  <p className="font-medium text-[#1C1917]">{log.summary}</p>
                  <p className="text-[#78716C] mt-0.5 font-mono">
                    {log.action} · {log.actor} · {log.timestamp.slice(0, 19).replace('T', ' ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PRAYER TIMINGS */}
      {activeTab === 'prayers' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await apiCall('/api/admin/prayers', 'PUT', { prayerTimings: prayerDraft });
            await onRefresh();
            flash('Prayer timings updated and logged.');
          }}
          className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.updatePrayersTitle}
            </h2>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.admin.saveSchedule}
            </button>
          </div>
          <div className="space-y-3">
            {prayerDraft.map((p, idx) => (
              <div
                key={p.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 rounded-lg bg-[#FBF9F5] border border-[#E7E2D8]"
              >
                <div className="md:col-span-2 font-serif font-semibold text-[#1C1917]">
                  {prayerLabel(p)}
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] text-[#57534E]">{t.admin.adhanLabel}</label>
                  <input
                    type="text"
                    value={p.adhan}
                    onChange={(e) => {
                      const next = [...prayerDraft];
                      next[idx] = { ...p, adhan: e.target.value };
                      setPrayerDraft(next);
                    }}
                    className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-[#E7E2D8] rounded"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] text-[#57534E]">{t.admin.iqamahLabel}</label>
                  <input
                    type="text"
                    value={p.iqamah}
                    onChange={(e) => {
                      const next = [...prayerDraft];
                      next[idx] = { ...p, iqamah: e.target.value };
                      setPrayerDraft(next);
                    }}
                    className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-[#E7E2D8] rounded"
                  />
                </div>
                <div className="md:col-span-6">
                  <label className="block text-[11px] text-[#57534E]">{t.admin.notesLabel}</label>
                  <input
                    type="text"
                    value={p.notes}
                    onChange={(e) => {
                      const next = [...prayerDraft];
                      next[idx] = { ...p, notes: e.target.value };
                      setPrayerDraft(next);
                    }}
                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-[#E7E2D8] rounded"
                  />
                </div>
              </div>
            ))}
          </div>
        </form>
      )}

      {/* BAYAN VIDEOS */}
      {activeTab === 'bayan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiCall('/api/admin/bayan', 'POST', {
                title: bayanTitle,
                imamName: bayanImam,
                topic: bayanTopic,
                duration: bayanDuration,
                description: bayanDesc,
                videoUrl: bayanVideoUrl,
              });
              setBayanTitle('');
              setBayanDesc('');
              setBayanVideoUrl('');
              setUploadedLocalFile(false);
              await onRefresh();
              flash('New Imam Bayan published.');
            }}
            className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.publishBayanTitle}
            </h2>
            <input
              type="text"
              required
              value={bayanTitle}
              onChange={(e) => setBayanTitle(e.target.value)}
              placeholder={t.admin.videoTitlePlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={bayanImam}
                onChange={(e) => setBayanImam(e.target.value)}
                placeholder={t.admin.speakerPlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <input
                type="text"
                value={bayanTopic}
                onChange={(e) => setBayanTopic(e.target.value)}
                placeholder={t.admin.topicPlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-[#FBF9F5] border border-dashed border-[#D6CFC2] space-y-2">
              <label className="block text-xs font-medium text-[#1C1917] flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-[#14532D]" aria-hidden="true" />
                {t.admin.uploadVideoFileLabel}
              </label>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                disabled={uploadingVideo}
                onChange={handleVideoFileChange}
                className="block w-full text-xs text-[#57534E] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border file:border-[#E7E2D8] file:text-xs file:font-medium file:bg-white file:text-[#1C1917] hover:file:bg-[#F1EDE5] cursor-pointer"
              />
              {uploadingVideo && (
                <p className="text-xs text-[#14532D] font-medium">{t.admin.uploadingVideo}</p>
              )}
              {uploadError && (
                <p className="text-xs text-[#991B1B]">{uploadError}</p>
              )}
              {uploadedLocalFile && bayanVideoUrl && (
                <p className="text-xs text-[#14532D] font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {t.admin.videoUploadedBadge} ({bayanVideoUrl})
                </p>
              )}
              {!uploadedLocalFile && !uploadingVideo && (
                <p className="text-[11px] text-[#78716C]">{t.admin.uploadVideoHint}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={bayanDuration}
                onChange={(e) => setBayanDuration(e.target.value)}
                placeholder={t.admin.durationPlaceholder}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <input
                type="text"
                value={bayanVideoUrl}
                onChange={(e) => {
                  setBayanVideoUrl(e.target.value);
                  setUploadedLocalFile(false);
                }}
                placeholder={t.admin.videoUrlPlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <textarea
              required
              rows={3}
              value={bayanDesc}
              onChange={(e) => setBayanDesc(e.target.value)}
              placeholder={t.admin.bayanSummaryPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <button
              type="submit"
              disabled={uploadingVideo}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer disabled:opacity-60"
            >
              <Plus className="w-4 h-4" /> {t.admin.publishBayanBtn}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.publishedVideosTitle} ({bayanVideos.length})
            </h2>
            <div className="divide-y divide-[#F1EDE5]">
              {bayanVideos.map((v) => (
                <div key={v.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#1C1917]">{v.title}</p>
                    <p className="text-xs text-[#78716C]">
                      {v.topic} · {v.imamName} · {v.uploadDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiCall(`/api/admin/bayan/${v.id}`, 'DELETE');
                      await onRefresh();
                      flash('Video removed.');
                    }}
                    aria-label={`Delete ${v.title}`}
                    className="p-2 text-[#9A3412] hover:bg-[#FEF2F2] rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MEMBERS */}
      {activeTab === 'members' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiCall('/api/admin/members', 'POST', {
                name: memName,
                age: Number(memAge),
                maritalStatus: memMarital,
                profession: memProfession,
                mobile: memMobile,
                committeeRole: memRole,
                publicConsent: memConsent,
              });
              setMemName('');
              setMemProfession('');
              setMemMobile('');
              await onRefresh();
              flash('Member added to IYCF directory.');
            }}
            className="lg:col-span-5 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">{t.admin.addMemberTitle}</h2>
            <input
              type="text"
              required
              value={memName}
              onChange={(e) => setMemName(e.target.value)}
              placeholder={t.admin.fullNamePlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                min={16}
                max={110}
                value={memAge}
                onChange={(e) => setMemAge(e.target.value)}
                placeholder={t.admin.agePlaceholder}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <select
                value={memMarital}
                onChange={(e) => setMemMarital(e.target.value as 'Married' | 'Unmarried')}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              >
                <option value="Married">{t.community.married}</option>
                <option value="Unmarried">{t.community.unmarried}</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={memProfession}
              onChange={(e) => setMemProfession(e.target.value)}
              placeholder={t.admin.professionPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="tel"
                required
                value={memMobile}
                onChange={(e) => setMemMobile(e.target.value)}
                placeholder="+91 98421..."
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <input
                type="text"
                value={memRole}
                onChange={(e) => setMemRole(e.target.value)}
                placeholder={t.admin.rolePlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#44403C]">
              <input
                type="checkbox"
                checked={memConsent}
                onChange={(e) => setMemConsent(e.target.checked)}
                className="accent-[#14532D]"
              />
              {t.admin.consentCheckbox}
            </label>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              {t.admin.saveMemberBtn}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.directoryTitle} ({members.length} {t.admin.membersSuffix})
            </h2>
            <div className="divide-y divide-[#F1EDE5] max-h-[420px] overflow-y-auto">
              {members.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div>
                    <p className="font-medium text-[#1C1917]">{m.name}</p>
                    <p className="text-xs text-[#78716C] font-mono">
                      {m.profession} · {m.mobile} · {m.publicConsent ? t.admin.publicConsentLabel : t.admin.privateConsentLabel}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await apiCall(`/api/admin/members/${m.id}`, 'PUT', {
                          publicConsent: !m.publicConsent,
                        });
                        await onRefresh();
                        flash(`Updated privacy consent for ${m.name}.`);
                      }}
                      className="px-2.5 py-1 text-xs bg-[#F7F4EE] border border-[#E7E2D8] rounded cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {m.publicConsent ? t.admin.setPrivate : t.admin.setPublic}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiCall(`/api/admin/members/${m.id}`, 'DELETE');
                        await onRefresh();
                        flash('Member removed.');
                      }}
                      aria-label={`Delete ${m.name}`}
                      className="p-1.5 text-[#9A3412] hover:bg-[#FEF2F2] rounded cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LEADERSHIP */}
      {activeTab === 'leadership' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {leadDraft.map((leader, idx) => (
            <form
              key={leader.id}
              onSubmit={async (e) => {
                e.preventDefault();
                await apiCall(`/api/admin/leadership/${leader.id}`, 'PUT', leader);
                await onRefresh();
                flash(`Updated ${leader.role} details.`);
              }}
              className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-3"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-[#14532D]">
                {roleLabel(leader.role)}
              </p>
              <input
                type="text"
                required
                value={leader.name}
                onChange={(e) => {
                  const next = [...leadDraft];
                  next[idx] = { ...leader, name: e.target.value };
                  setLeadDraft(next);
                }}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <input
                type="tel"
                required
                value={leader.mobile}
                onChange={(e) => {
                  const next = [...leadDraft];
                  next[idx] = { ...leader, mobile: e.target.value };
                  setLeadDraft(next);
                }}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <textarea
                rows={3}
                value={leader.bio}
                onChange={(e) => {
                  const next = [...leadDraft];
                  next[idx] = { ...leader, bio: e.target.value };
                  setLeadDraft(next);
                }}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                {t.admin.updateLeaderPrefix} {roleLabel(leader.role)}
              </button>
            </form>
          ))}
        </div>
      )}

      {/* ABOUT & ACHIEVEMENTS */}
      {activeTab === 'about' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiCall('/api/admin/about', 'PUT', {
                intro: aboutIntro,
                vision: aboutVision,
                mission: aboutMission,
                upiId: aboutUpi,
              });
              await onRefresh();
              flash('Organization details updated.');
            }}
            className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.aboutUpiTitle}
            </h2>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.introLabel}
              </label>
              <textarea
                rows={3}
                value={aboutIntro}
                onChange={(e) => setAboutIntro(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.visionLabel}
              </label>
              <textarea
                rows={2}
                value={aboutVision}
                onChange={(e) => setAboutVision(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.missionLabel}
              </label>
              <textarea
                rows={2}
                value={aboutMission}
                onChange={(e) => setAboutMission(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#44403C] mb-1">
                {t.admin.upiIdLabel}
              </label>
              <input
                type="text"
                value={aboutUpi}
                onChange={(e) => setAboutUpi(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              {t.admin.saveAboutBtn}
            </button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiCall('/api/admin/achievements', 'POST', {
                title: achTitle,
                category: achCategory,
                summary: achSummary,
                impactMetric: achImpact,
              });
              setAchTitle('');
              setAchSummary('');
              setAchImpact('');
              await onRefresh();
              flash('Achievement published.');
            }}
            className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.publishAchTitle}
            </h2>
            <input
              type="text"
              required
              value={achTitle}
              onChange={(e) => setAchTitle(e.target.value)}
              placeholder={t.admin.achTitlePlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <input
              type="text"
              value={achCategory}
              onChange={(e) => setAchCategory(e.target.value)}
              placeholder={t.admin.achCategoryPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <textarea
              required
              rows={3}
              value={achSummary}
              onChange={(e) => setAchSummary(e.target.value)}
              placeholder={t.admin.achSummaryPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <input
              type="text"
              value={achImpact}
              onChange={(e) => setAchImpact(e.target.value)}
              placeholder={t.admin.achImpactPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              {t.admin.publishAchBtn}
            </button>
          </form>
        </div>
      )}

      {/* SPONSORS & NOTICES */}
      {activeTab === 'sponsors' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.manageAdsTitle}
            </h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await apiCall('/api/admin/advertisements', 'POST', {
                  businessName: adName,
                  category: adCat,
                  tagline: adTagline,
                  offer: adOffer,
                  contactPhone: adPhone,
                });
                setAdName('');
                setAdTagline('');
                setAdOffer('');
                setAdPhone('');
                await onRefresh();
                flash('Sponsor advertisement added.');
              }}
              className="space-y-3 border-b border-[#E7E2D8] pb-5"
            >
              <input
                type="text"
                required
                value={adName}
                onChange={(e) => setAdName(e.target.value)}
                placeholder={t.admin.businessNamePlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={adCat}
                  onChange={(e) => setAdCat(e.target.value)}
                  placeholder={t.admin.categoryPlaceholder}
                  className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
                />
                <input
                  type="tel"
                  required
                  value={adPhone}
                  onChange={(e) => setAdPhone(e.target.value)}
                  placeholder={t.admin.contactPhonePlaceholder}
                  className="w-full px-3 py-2 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
                />
              </div>
              <input
                type="text"
                required
                value={adTagline}
                onChange={(e) => setAdTagline(e.target.value)}
                placeholder={t.admin.taglinePlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <input
                type="text"
                value={adOffer}
                onChange={(e) => setAdOffer(e.target.value)}
                placeholder={t.admin.offerPlaceholder}
                className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
              />
              <button
                type="submit"
                className="w-full py-2 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                {t.admin.addSponsorBtn}
              </button>
            </form>

            <div className="divide-y divide-[#F1EDE5]">
              {advertisements.map((ad) => (
                <div key={ad.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="font-medium text-[#1C1917]">{ad.businessName}</p>
                    <p className="text-xs text-[#78716C]">{ad.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiCall(`/api/admin/advertisements/${ad.id}/toggle`, 'PATCH');
                      await onRefresh();
                    }}
                    className="px-3 py-1 text-xs bg-[#F7F4EE] border border-[#E7E2D8] rounded cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {ad.active ? t.admin.activeLabel : t.admin.pausedLabel}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await apiCall('/api/admin/announcements', 'POST', {
                title: annTitle,
                category: annCat,
                body: annBody,
              });
              setAnnTitle('');
              setAnnBody('');
              await onRefresh();
              flash('Announcement posted to home dashboard.');
            }}
            className="bg-white border border-[#E7E2D8] rounded-xl p-6 space-y-4 self-start"
          >
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              {t.admin.postNoticeTitle}
            </h2>
            <input
              type="text"
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder={t.admin.noticeHeadlinePlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <input
              type="text"
              value={annCat}
              onChange={(e) => setAnnCat(e.target.value)}
              placeholder={t.admin.noticeCategoryPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <textarea
              required
              rows={4}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder={t.admin.noticeBodyPlaceholder}
              className="w-full px-3 py-2 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg"
            />
            <button
              type="submit"
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
            >
              {t.admin.publishNoticeBtn}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
