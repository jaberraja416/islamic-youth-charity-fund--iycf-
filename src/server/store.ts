import crypto from 'node:crypto';
import type {
  Achievement,
  Advertisement,
  Announcement,
  AuditLogEntry,
  BayanVideo,
  CharityProject,
  Contribution,
  FinancialTransaction,
  LeadershipMember,
  Member,
  OrganizationInfo,
  PrayerTiming,
  WafathAnnouncement,
} from '../types.ts';

export interface MemberAccountRecord {
  id: string;
  memberId: string;
  name: string;
  age: number;
  maritalStatus: 'Married' | 'Unmarried';
  mobile: string;
  profession: string;
  committeeRole: string;
  joinedYear: string;
  publicConsent: boolean;
  passwordHash: string;
  createdAt: string;
}

export interface PublicAccountRecord {
  id: string;
  name: string;
  contact: string;
  area: string;
  passwordHash: string;
  createdAt: string;
}

export interface DemoState {
  adminPasswordHash: string | null;
  pstPasswordHash: string | null;
  memberAccounts: MemberAccountRecord[];
  publicAccounts: PublicAccountRecord[];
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
}

function createDemoState(): DemoState {
  return {
    adminPasswordHash: null,
    pstPasswordHash: null,
    memberAccounts: [
      {
        id: 'mu-demo-1',
        memberId: 'mem-4',
        name: 'K. Thowfeeq Ahamed',
        age: 27,
        maritalStatus: 'Unmarried',
        mobile: '+91 96775 30112',
        profession: 'Software Developer',
        committeeRole: 'Media & Bayan Coordinator',
        joinedYear: '2021',
        publicConsent: true,
        passwordHash: '',
        createdAt: '2026-11-01T09:00:00Z',
      },
      {
        id: 'mu-demo-2',
        memberId: 'mem-2',
        name: 'S. Mohamed Riyaz',
        age: 32,
        maritalStatus: 'Married',
        mobile: '+91 94432 88219',
        profession: 'Civil Engineer',
        committeeRole: 'Secretary',
        joinedYear: '2019',
        publicConsent: true,
        passwordHash: '',
        createdAt: '2026-11-01T09:00:00Z',
      },
    ],
    publicAccounts: [
      {
        id: 'pub-demo-1',
        name: 'A. Yaseen (Demo Visitor)',
        contact: '+91 98421 55501',
        area: 'Indhra Nagar, Ponnamaravathy',
        passwordHash: '',
        createdAt: '2026-11-01T09:00:00Z',
      },
    ],
    organization: {
      name: 'Islamic Youth Charity Fund',
      shortName: 'IYCF',
      mosqueName: "Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal",
      location: {
        area: 'Indhra Nagar',
        city: 'Ponnamaravathy',
        state: 'Tamil Nadu',
        country: 'India',
        fullAddress: "Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal, Indhra Nagar, Ponnamaravathy, Pudukkottai District, Tamil Nadu 622407, India",
      },
      tagline: 'Connecting our community through Islamic values, transparency, charity, and unity.',
      upiId: 'iycf.ponnamaravathy@upi',
      upiPayeeName: 'Islamic Youth Charity Fund',
      intro:
        "Founded by dedicated youth volunteers of Indhra Nagar, Ponnamaravathy, the Islamic Youth Charity Fund (IYCF) serves as the welfare and community stewardship arm of Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal. We bridge religious education, mosque upkeep, and accountable neighborhood relief under one open digital ledger.",
      vision:
        'A self-reliant, compassionate Muslim neighborhood in Ponnamaravathy anchored in prophetic service, educational upliftment, and transparent stewardship of every donated rupee.',
      mission:
        'To maintain accurate mosque services, circulate authentic Islamic reminders from our area Imam, deliver dignified aid to families in need, and publish every income and expense with complete accountability.',
      objectives: [
        'Support widows, senior citizens, and low-income households with monthly essential ration kits and medical assistance.',
        'Maintain and expand facilities at Mu\'aath Ibnu Jabal (Rali) Jumma Pallivasal including Wudhu amenities and Madrasah classrooms.',
        'Empower youth through evening Quranic studies, career mentorship, and school supply drives.',
        'Publish real-time, auditable income and expense ledgers accessible to every donor and community member.',
      ],
      welfareActivities: [
        'Monthly Family Ration & Essential Grain Distribution',
        'Ramadan Iftar & Eid-ul-Fitr Clothing Assistance',
        'Emergency Hospitalization & Prescription Relief Grants',
        'Masjid Maintenance, Sound System & Clean Water Upkeep',
      ],
      futurePlans: [
        'Solar Rooftop Power & Backup Battery Bank for the Jumma Pallivasal',
        'IYCF Youth Community Library & Digital Literacy Room',
        'Interest-Free Micro-Emergency Revolving Aid Fund (Qard Hasan)',
      ],
    },
    prayerTimings: [
      {
        id: 'fajr',
        name: 'Fajr',
        arabicName: 'الفجر',
        adhan: '05:00',
        iqamah: '05:20',
        notes: 'Dawn prayer · Verify seasonal shift with Imam on 1st of every Hijri month',
        updatedAt: '2026-11-20',
      },
      {
        id: 'dhuhr',
        name: 'Dhuhr',
        arabicName: 'الظهر',
        adhan: '12:25',
        iqamah: '12:45',
        notes: 'Midday prayer · Jumu\'ah Khutbah starts 12:45 PM on Fridays',
        updatedAt: '2026-11-20',
      },
      {
        id: 'asr',
        name: 'Asr',
        arabicName: 'العصر',
        adhan: '15:40',
        iqamah: '16:00',
        notes: 'Afternoon congregation',
        updatedAt: '2026-11-20',
      },
      {
        id: 'maghrib',
        name: 'Maghrib',
        arabicName: 'المغرب',
        adhan: '17:52',
        iqamah: '17:58',
        notes: 'Sunset prayer · Short 6-minute wait after Adhan',
        updatedAt: '2026-11-20',
      },
      {
        id: 'isha',
        name: 'Isha',
        arabicName: 'العشاء',
        adhan: '19:15',
        iqamah: '19:35',
        notes: 'Night congregation · Followed by youth Tafsir study on Thursdays',
        updatedAt: '2026-11-20',
      },
    ],
    bayanVideos: [
      {
        id: 'bayan-1',
        title: 'The Dignity of Secret Charity & Community Trust',
        imamName: 'Moulavi H. Abdul Rahman Qasimi',
        topic: 'Charity & Zakat',
        duration: '03:45',
        uploadDate: '2026-11-22',
        description:
          'Friday reminder from Mu\'aath Ibnu Jabal (Rali) Jumma Pallivasal on how consistent small Sadaqah protects a neighborhood and why financial trust (Amanah) is the backbone of youth charity work.',
        thumbnailUrl: '/src/assets/images/bayan_imam_lecture_1795690172240.jpg',
        videoUrl: '',
        likes: 142,
        views: 890,
        featured: true,
        transcriptHighlights: [
          '00:00 — Opening reflection on Surah Al-Baqarah (2:261) and multiplying sincere charity.',
          '01:25 — Serving neighbors in Indhra Nagar without announcing recipients publicly.',
          '02:40 — Accountability before Allah and transparency before the Jamaath.',
        ],
      },
      {
        id: 'bayan-2',
        title: 'Youth Character & Respect for Parents in Modern Times',
        imamName: 'Moulavi H. Abdul Rahman Qasimi',
        topic: 'Youth Guidance',
        duration: '04:15',
        uploadDate: '2026-11-15',
        description:
          'A short Bayan addressed to students and working youth of Ponnamaravathy on balancing career ambition with Fajr discipline, humility, and service to elders.',
        thumbnailUrl: '/src/assets/images/hero_mosque_courtyard_1795690170871.jpg',
        videoUrl: '',
        likes: 118,
        views: 740,
        featured: true,
        transcriptHighlights: [
          '00:00 — Beginning the day with Fajr in congregation builds mental steadiness.',
          '01:50 — Speaking gently to parents even when stressed by work or studies.',
          '03:15 — Practical weekly volunteer habits for IYCF youth members.',
        ],
      },
      {
        id: 'bayan-3',
        title: 'Virtues of Mu\'aath Ibnu Jabal (Rali) & Seeking Knowledge',
        imamName: 'Usthad M. Sadiq Ali',
        topic: 'Seerah & History',
        duration: '05:10',
        uploadDate: '2026-11-08',
        description:
          'Reflections on the companion after whom our Pallivasal is named — his scholarship, integrity as a governor, and the Prophet\'s (SAW) counsel to him on gratitude and prayer.',
        thumbnailUrl: '/src/assets/images/bayan_imam_lecture_1795690172240.jpg',
        videoUrl: '',
        likes: 96,
        views: 615,
        featured: false,
        transcriptHighlights: [
          '00:00 — Why our neighborhood mosque bears the name of Mu\'aath Ibnu Jabal (Rali).',
          '02:10 — The famous dua: Allahumma a\'inni ala dhikrika wa shukrika wa husni ibadatik.',
          '04:00 — Applying sound judgment and fairness in local community affairs.',
        ],
      },
      {
        id: 'bayan-4',
        title: 'Cleanliness in the Masjid & Neighborhood Stewardship',
        imamName: 'Moulavi H. Abdul Rahman Qasimi',
        topic: 'Akhlaq',
        duration: '02:55',
        uploadDate: '2026-11-01',
        description:
          'Short message encouraging families and children to keep the Wudhu courtyard, prayer mats, and surrounding streets of Indhra Nagar spotless.',
        thumbnailUrl: '/src/assets/images/charity_community_drive_1795690171545.jpg',
        videoUrl: '',
        likes: 84,
        views: 502,
        featured: false,
        transcriptHighlights: [
          '00:00 — Removing harm from the path is a branch of Iman.',
          '01:15 — Caring for mosque Wudhu water conservation.',
          '02:10 — Monthly Sunday youth clean-up initiative.',
        ],
      },
    ],
    achievements: [
      {
        id: 'ach-1',
        title: 'Annual Family Ration & Essential Grain Drive',
        date: '2026-10-18',
        category: 'Social Welfare',
        summary:
          'Packed and discreetly delivered 125 monthly family grocery kits (25 kg rice, lentils, cooking oil, dates, and spices) across Indhra Nagar and neighboring wards in Ponnamaravathy.',
        impactMetric: '125 Families Supported · ₹1,87,500 Distributed',
        imageUrl: '/src/assets/images/charity_community_drive_1795690171545.jpg',
        videoUrl: '',
      },
      {
        id: 'ach-2',
        title: 'Pallivasal Courtyard Limestone Paving & Shade Canopy',
        date: '2026-08-24',
        category: 'Mosque Development',
        summary:
          'Completed weather-resistant stone paving and heat-reflective shade awning outside the main prayer hall for comfortable Jumu\'ah congregation.',
        impactMetric: '1,400 sq. ft. Renovated · 450+ Worshippers Served',
        imageUrl: '/src/assets/images/hero_mosque_courtyard_1795690170871.jpg',
        videoUrl: '',
      },
      {
        id: 'ach-3',
        title: 'Youth Evening Madrasah & Exam Scholarship Kits',
        date: '2026-06-12',
        category: 'Education',
        summary:
          'Provided school bags, stationery, and tuition fee assistance for 48 deserving students from local government and aided schools.',
        impactMetric: '48 Students Equipped · 100% Donor Funded',
        imageUrl: '/src/assets/images/bayan_imam_lecture_1795690172240.jpg',
        videoUrl: '',
      },
    ],
    charityProjects: [
      {
        id: 'proj-wudhu',
        title: 'Wudhu Area & RO Drinking Water Expansion',
        category: 'Mosque Infrastructure',
        description:
          'Upgrading 14 seating taps, non-slip tiling, and installing a 250 LPH chilled RO drinking water unit for daily musallis and travelers.',
        targetAmount: 250000,
        raisedAmount: 184500,
        beneficiaries: '400+ daily worshippers',
        status: 'active',
        imageUrl: '/src/assets/images/hero_mosque_courtyard_1795690170871.jpg',
      },
      {
        id: 'proj-ration',
        title: 'Monthly Widow & Elder Ration Stipend',
        category: 'Neighborhood Relief',
        description:
          'Sustaining 45 vulnerable households in Ponnamaravathy with monthly staple groceries and essential medicine reimbursement.',
        targetAmount: 150000,
        raisedAmount: 112000,
        beneficiaries: '45 families / month',
        status: 'active',
        imageUrl: '/src/assets/images/charity_community_drive_1795690171545.jpg',
      },
      {
        id: 'proj-library',
        title: 'Youth Quran & Career Study Room',
        category: 'Education & Youth',
        description:
          'Equipping the upper room with desks, Islamic reference books, competitive exam guides, and quiet study lighting for youth.',
        targetAmount: 120000,
        raisedAmount: 76000,
        beneficiaries: '60+ local students',
        status: 'active',
        imageUrl: '/src/assets/images/bayan_imam_lecture_1795690172240.jpg',
      },
    ],
    contributions: [
      {
        id: 'c-1',
        receiptNo: 'IYCF-2026-1041',
        donorName: 'Mohamed Farooq S.',
        donorPhone: '+91 98421 00142',
        projectId: 'proj-wudhu',
        projectTitle: 'Wudhu Area & RO Drinking Water Expansion',
        amount: 15000,
        paymentMethod: 'UPI',
        referenceCode: 'UPI-63194822104',
        note: 'In memory of late father',
        date: '2026-11-23',
        verified: true,
        verifiedAt: '2026-11-23T14:20:00Z',
      },
      {
        id: 'c-2',
        receiptNo: 'IYCF-2026-1042',
        donorName: 'Anonymous Well-Wisher',
        donorPhone: 'Private',
        projectId: 'proj-ration',
        projectTitle: 'Monthly Widow & Elder Ration Stipend',
        amount: 10000,
        paymentMethod: 'Bank Transfer',
        referenceCode: 'NEFT-882910442',
        note: 'Monthly Sadaqah',
        date: '2026-11-21',
        verified: true,
        verifiedAt: '2026-11-21T18:10:00Z',
      },
      {
        id: 'c-3',
        receiptNo: 'IYCF-2026-1043',
        donorName: 'Kader Ibrahim A.',
        donorPhone: '+91 94432 11904',
        projectId: 'proj-library',
        projectTitle: 'Youth Quran & Career Study Room',
        amount: 5500,
        paymentMethod: 'UPI',
        referenceCode: 'UPI-63188019442',
        note: 'For youth study desks',
        date: '2026-11-19',
        verified: true,
        verifiedAt: '2026-11-19T10:05:00Z',
      },
      {
        id: 'c-4',
        receiptNo: 'IYCF-2026-1044',
        donorName: 'Syed Sulaiman K.',
        donorPhone: '+91 97890 44218',
        projectId: 'proj-wudhu',
        projectTitle: 'Wudhu Area & RO Drinking Water Expansion',
        amount: 2500,
        paymentMethod: 'UPI',
        referenceCode: 'UPI-63199502311',
        note: 'Awaiting bank statement check',
        date: '2026-11-25',
        verified: false,
        verifiedAt: null,
      },
    ],
    transactions: [
      {
        id: 'tx-101',
        type: 'income',
        category: 'Member Contributions',
        description: 'November Monthly Membership Subscriptions (42 Members)',
        amount: 42000,
        date: '2026-11-05',
        recordedBy: 'Secretary',
        reference: 'REG-NOV-01',
        createdAt: '2026-11-05T09:00:00Z',
        updatedAt: '2026-11-05T09:00:00Z',
      },
      {
        id: 'tx-102',
        type: 'income',
        category: 'Charity Collections',
        description: 'Jumu\'ah Masjid Box Collection (First 3 Weeks of November)',
        amount: 38600,
        date: '2026-11-22',
        recordedBy: 'Trustee',
        reference: 'JUM-NOV-03',
        createdAt: '2026-11-22T15:30:00Z',
        updatedAt: '2026-11-22T15:30:00Z',
      },
      {
        id: 'tx-103',
        type: 'income',
        category: 'Public Donations',
        description: 'Verified Online & UPI Project Donations (Nov Cycle)',
        amount: 30500,
        date: '2026-11-23',
        recordedBy: 'Secretary',
        reference: 'UPI-BATCH-11',
        createdAt: '2026-11-23T14:25:00Z',
        updatedAt: '2026-11-23T14:25:00Z',
      },
      {
        id: 'tx-104',
        type: 'income',
        category: 'Other Income',
        description: 'Community Sponsor Slots (Ponnamaravathy Local Businesses)',
        amount: 8500,
        date: '2026-11-10',
        recordedBy: 'President',
        reference: 'SPON-NOV-01',
        createdAt: '2026-11-10T11:15:00Z',
        updatedAt: '2026-11-10T11:15:00Z',
      },
      {
        id: 'tx-201',
        type: 'expense',
        category: 'Charity Distributions',
        description: '45 Household Monthly Ration Kits & Pharmacy Aid',
        amount: 34800,
        date: '2026-11-12',
        recordedBy: 'Trustee',
        reference: 'VCH-2026-88',
        createdAt: '2026-11-12T17:00:00Z',
        updatedAt: '2026-11-12T17:00:00Z',
      },
      {
        id: 'tx-202',
        type: 'expense',
        category: 'Mosque Expenses',
        description: 'Imam & Muezzin Monthly Honorarium + Electricity Bill',
        amount: 28500,
        date: '2026-11-04',
        recordedBy: 'Trustee',
        reference: 'VCH-2026-84',
        createdAt: '2026-11-04T12:10:00Z',
        updatedAt: '2026-11-04T12:10:00Z',
      },
      {
        id: 'tx-203',
        type: 'expense',
        category: 'Maintenance & Development',
        description: 'Wudhu Plumbing Material & Tap Hardware Advance',
        amount: 19400,
        date: '2026-11-18',
        recordedBy: 'Secretary',
        reference: 'VCH-2026-91',
        createdAt: '2026-11-18T16:40:00Z',
        updatedAt: '2026-11-18T16:40:00Z',
      },
      {
        id: 'tx-204',
        type: 'expense',
        category: 'Community Welfare',
        description: 'Evening Madrasah Stationery & Drinking Water Refills',
        amount: 6200,
        date: '2026-11-16',
        recordedBy: 'Secretary',
        reference: 'VCH-2026-90',
        createdAt: '2026-11-16T18:05:00Z',
        updatedAt: '2026-11-16T18:05:00Z',
      },
    ],
    auditLogs: [
      {
        id: 'aud-1',
        timestamp: '2026-11-23T14:25:00Z',
        actor: 'IYCF Secretary',
        action: 'VERIFY_CONTRIBUTION',
        entityType: 'contribution',
        entityId: 'c-1',
        summary: 'Verified ₹15,000 UPI contribution (IYCF-2026-1041) and posted to public donations ledger.',
      },
      {
        id: 'aud-2',
        timestamp: '2026-11-22T15:30:00Z',
        actor: 'IYCF Trustee',
        action: 'CREATE_TRANSACTION',
        entityType: 'transaction',
        entityId: 'tx-102',
        summary: 'Recorded ₹38,600 income under Charity Collections (Jumu\'ah Masjid Box Collection).',
      },
      {
        id: 'aud-3',
        timestamp: '2026-11-18T16:40:00Z',
        actor: 'IYCF Secretary',
        action: 'CREATE_TRANSACTION',
        entityType: 'transaction',
        entityId: 'tx-203',
        summary: 'Recorded ₹19,400 expense under Maintenance & Development (Wudhu Plumbing Material).',
      },
    ],
    members: [
      {
        id: 'mem-1',
        name: 'Haji M. Abdul Kareem',
        age: 48,
        maritalStatus: 'Married',
        profession: 'Timber & Hardware Merchant',
        mobile: '+91 98421 77410',
        photoUrl: '/src/assets/images/leader_president_1795690172342.jpg',
        joinedYear: '2018',
        committeeRole: 'President',
        publicConsent: true,
      },
      {
        id: 'mem-2',
        name: 'S. Mohamed Riyaz',
        age: 32,
        maritalStatus: 'Married',
        profession: 'Civil Engineer',
        mobile: '+91 94432 88219',
        photoUrl: '/src/assets/images/leader_secretary_1795690173756.jpg',
        joinedYear: '2019',
        committeeRole: 'Secretary',
        publicConsent: true,
      },
      {
        id: 'mem-3',
        name: 'Al-Haj A. Noorudeen',
        age: 58,
        maritalStatus: 'Married',
        profession: 'Agricultural Wholesale Trader',
        mobile: '+91 98424 51092',
        photoUrl: '/src/assets/images/leader_trustee_1795690173998.jpg',
        joinedYear: '2018',
        committeeRole: 'Trustee',
        publicConsent: true,
      },
      {
        id: 'mem-4',
        name: 'K. Thowfeeq Ahamed',
        age: 27,
        maritalStatus: 'Unmarried',
        profession: 'Software Developer',
        mobile: '+91 96775 30112',
        photoUrl: '/src/assets/images/leader_secretary_1795690173756.jpg',
        joinedYear: '2021',
        committeeRole: 'Media & Bayan Coordinator',
        publicConsent: true,
      },
      {
        id: 'mem-5',
        name: 'N. Jafar Sadiq',
        age: 36,
        maritalStatus: 'Married',
        profession: 'Pharmacist',
        mobile: '+91 97892 61409',
        photoUrl: '/src/assets/images/leader_president_1795690172342.jpg',
        joinedYear: '2020',
        committeeRole: 'Medical Relief Lead',
        publicConsent: false,
      },
      {
        id: 'mem-6',
        name: 'R. Imran Khan',
        age: 24,
        maritalStatus: 'Unmarried',
        profession: 'Accountant',
        mobile: '+91 95004 22819',
        photoUrl: '/src/assets/images/leader_secretary_1795690173756.jpg',
        joinedYear: '2023',
        committeeRole: 'Youth Volunteer',
        publicConsent: false,
      },
    ],
    leadership: [
      {
        id: 'lead-pres',
        role: 'President',
        name: 'Haji M. Abdul Kareem',
        mobile: '+91 98421 77410',
        photoUrl: '/src/assets/images/leader_president_1795690172342.jpg',
        sinceYear: '2022',
        bio: 'Oversees IYCF community outreach, Jumma Pallivasal coordination, and annual welfare distribution in Ponnamaravathy.',
      },
      {
        id: 'lead-sec',
        role: 'Secretary',
        name: 'S. Mohamed Riyaz',
        mobile: '+91 94432 88219',
        photoUrl: '/src/assets/images/leader_secretary_1795690173756.jpg',
        sinceYear: '2022',
        bio: 'Manages member coordination, donation receipts, mosque civil upkeep, and digital Bayan archives.',
      },
      {
        id: 'lead-trust',
        role: 'Trustee',
        name: 'Al-Haj A. Noorudeen',
        mobile: '+91 98424 51092',
        photoUrl: '/src/assets/images/leader_trustee_1795690173998.jpg',
        sinceYear: '2018',
        bio: 'Custodian of charity reserves, monthly audit verification, and mosque endowment stewardship.',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Jumu\'ah Khutbah & Wudhu Project Update',
        date: '2026-11-24',
        category: 'Mosque Notice',
        body: 'This Friday\'s Khutbah at Mu\'aath Ibnu Jabal (Rali) Jumma Pallivasal begins promptly at 12:45 PM. Plumbing work for the new Wudhu taps is 74% funded — thank you to all contributors.',
        pinned: true,
      },
      {
        id: 'ann-2',
        title: 'Monthly Ration Distribution Schedule — Indhra Nagar',
        date: '2026-11-20',
        category: 'Charity Relief',
        body: 'Volunteers will gather at the Pallivasal courtyard on Sunday at 9:30 AM to assemble and distribute the monthly household ration packs.',
        pinned: false,
      },
      {
        id: 'ann-3',
        title: 'Thursday Evening Youth Tafsir Circle',
        date: '2026-11-18',
        category: 'Education',
        body: 'All youth and students are invited after Isha Salah (7:55 PM) for a 25-minute interactive Tafsir and career Q&A session with Moulavi Abdul Rahman.',
        pinned: false,
      },
    ],
    wafathAnnouncements: [
      {
        id: 'wafath-demo-1',
        deceasedName: 'Marhum Haji K. Mohamed Ismail',
        relationOrParent: 'S/O Late K. Kader Mohideen',
        age: 74,
        area: 'Indhra Nagar, Ponnamaravathy',
        janazahDate: '2026-11-26',
        janazahTime: 'After Asr (4:15 PM)',
        burialPlace: 'Ponnamaravathy Muslim Kabarasthan',
        notes: 'Namaz-e-Janazah will be offered at Mu\'aath Ibnu Jabal (Rali) Jumma Pallivasal courtyard. Kindly remember him in your duas.',
        postedBy: 'IYCF Secretary',
        postedAt: '2026-11-26T08:30:00Z',
      },
    ],
    advertisements: [
      {
        id: 'ad-1',
        businessName: 'Al-Madina Hardware & Plumbing Mart',
        category: 'Building & Electricals',
        tagline: 'Supplying Ponnamaravathy builders for 18 years · Special discounts for Masjid & charitable works',
        offer: '5% of every Friday sale donated to IYCF',
        contactPhone: '+91 98421 33401',
        location: 'Main Road, Ponnamaravathy',
        slotType: 'Home Spotlight',
        monthlyContribution: 3500,
        active: true,
      },
      {
        id: 'ad-2',
        businessName: 'Crescent Halal Foods & Dates House',
        category: 'Groceries & Provisions',
        tagline: 'Fresh Madinah dates, cold-pressed oils, and wholesale wedding & ration rice',
        offer: 'Wholesale rates for community relief kits',
        contactPhone: '+91 94435 19022',
        location: 'Indhra Nagar Cross, Ponnamaravathy',
        slotType: 'Community Directory',
        monthlyContribution: 2500,
        active: true,
      },
      {
        id: 'ad-3',
        businessName: 'Noor Optics & Health Clinic',
        category: 'Healthcare',
        tagline: 'Comprehensive eye checkup, prescription spectacles & senior citizen vision care',
        offer: 'Free monthly eye screening at IYCF medical camps',
        contactPhone: '+91 97890 88210',
        location: 'Bus Stand Road, Ponnamaravathy',
        slotType: 'Community Directory',
        monthlyContribution: 2500,
        active: true,
      },
    ],
  };
}

let demoState: DemoState = createDemoState();

export function getState(): DemoState {
  return demoState;
}

export function saveState(state: DemoState): void {
  demoState = state;
}

export function resetDemoState(): DemoState {
  demoState = createDemoState();
  return demoState;
}

export function appendAuditLog(
  state: DemoState,
  entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
): void {
  state.auditLogs.unshift({
    id: `aud-${crypto.randomBytes(4).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  if (state.auditLogs.length > 250) {
    state.auditLogs = state.auditLogs.slice(0, 250);
  }
}

export function sanitizeUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}
