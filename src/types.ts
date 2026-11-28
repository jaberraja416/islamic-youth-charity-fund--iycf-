export type SectionKey =
  | 'home'
  | 'bayan'
  | 'prayers'
  | 'about'
  | 'contributions'
  | 'finance'
  | 'members'
  | 'leadership'
  | 'sponsors'
  | 'admin';

export interface OrganizationInfo {
  name: string;
  shortName: string;
  mosqueName: string;
  location: {
    area: string;
    city: string;
    state: string;
    country: string;
    fullAddress: string;
  };
  tagline: string;
  upiId: string;
  upiPayeeName: string;
  intro: string;
  vision: string;
  mission: string;
  objectives: string[];
  welfareActivities: string[];
  futurePlans: string[];
}

export interface PrayerTiming {
  id: string;
  name: string;
  arabicName: string;
  adhan: string;
  iqamah: string;
  notes: string;
  updatedAt: string;
}

export interface BayanVideo {
  id: string;
  title: string;
  imamName: string;
  topic: string;
  duration: string;
  uploadDate: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  likes: number;
  views: number;
  featured: boolean;
  transcriptHighlights: string[];
}

export interface Achievement {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  impactMetric: string;
  imageUrl: string;
  videoUrl: string;
}

export interface CharityProject {
  id: string;
  title: string;
  category: string;
  description: string;
  targetAmount: number;
  raisedAmount: number;
  beneficiaries: string;
  status: 'active' | 'completed';
  imageUrl: string;
}

export interface Contribution {
  id: string;
  receiptNo: string;
  donorName: string;
  donorPhone: string;
  projectId: string;
  projectTitle: string;
  amount: number;
  paymentMethod: 'UPI' | 'Bank Transfer' | 'Cash';
  referenceCode: string;
  note: string;
  date: string;
  verified: boolean;
  verifiedAt: string | null;
}

export interface FinancialTransaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  date: string;
  recordedBy: string;
  reference: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
}

export interface Member {
  id: string;
  name: string;
  age: number | null;
  maritalStatus: 'Married' | 'Unmarried' | 'Private';
  profession: string;
  mobile: string | null;
  photoUrl: string;
  joinedYear: string;
  committeeRole: string;
  publicConsent: boolean;
}

export interface LeadershipMember {
  id: string;
  role: 'President' | 'Secretary' | 'Trustee';
  name: string;
  mobile: string;
  photoUrl: string;
  sinceYear: string;
  bio: string;
}

export interface Announcement {
  id: string;
  title: string;
  date: string;
  category: string;
  body: string;
  pinned: boolean;
}

export interface WafathAnnouncement {
  id: string;
  deceasedName: string;
  relationOrParent: string;
  age: number | null;
  area: string;
  janazahDate: string;
  janazahTime: string;
  burialPlace: string;
  notes: string;
  postedBy: string;
  postedAt: string;
}

export interface Advertisement {
  id: string;
  businessName: string;
  category: string;
  tagline: string;
  offer: string;
  contactPhone: string;
  location: string;
  slotType: 'Home Spotlight' | 'Community Directory';
  monthlyContribution: number;
  active: boolean;
}

export type UserRole = 'admin' | 'pst' | 'member' | 'public';

export interface AuthState {
  envPasscodeConfigured: boolean;
  envPstPasscodeConfigured: boolean;
  adminClaimed: boolean;
  pstClaimed: boolean;
  isAuthenticated: boolean;
  role: UserRole | null;
  userName: string | null;
  memberId?: string | null;
}

export interface BootstrapPayload {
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
  mapsApiKey: string;
  auth: AuthState;
}
