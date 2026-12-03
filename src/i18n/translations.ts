export type Language = 'en' | 'ta';

export interface Translations {
  brandShort: string;
  orgName: string;
  mosqueName: string;
  locationLine: string;
  tagline: string;
  languageLabel: string;
  nav: {
    home: string;
    bayan: string;
    prayers: string;
    transparency: string;
    community: string;
    contribute: string;
    about: string;
    contributions: string;
    finance: string;
    members: string;
    leadership: string;
    sponsors: string;
    admin: string;
    portal: string;
    menu: string;
    announcements: string;
    projects: string;
    contact: string;
    groupMain: string;
    groupActivities: string;
    groupTransparency: string;
    groupOrganization: string;
    memberLogin: string;
    back: string;
    more: string;
    quickActions: string;
    donateShort: string;
  };
  home: {
    heroKicker: string;
    supportCause: string;
    exploreCommunity: string;
    viewActivities: string;
    prayerTimesMap: string;
    adminDashboard: string;
    foundedBy: string;
    heroCaption: string;
    nextCongregation: string;
    dailySchedule: string;
    availableBalance: string;
    incomeLabel: string;
    expenseLabel: string;
    activeInitiatives: string;
    ongoingDrives: string;
    upiReceipts: string;
    imamBayanLibrary: string;
    shortTalks: string;
    weeklyReminders: string;
    salahKicker: string;
    mosquePrayerTimings: string;
    fullScheduleMap: string;
    nextBadge: string;
    currentBadge: string;
    adhan: string;
    iqamah: string;
    imamBayan: string;
    latestShortReminders: string;
    allBayanVideos: string;
    watch: string;
    likes: string;
    jamaathUpdates: string;
    latestAnnouncements: string;
    pinnedLabel: string;
    priorityCharity: string;
    raised: string;
    goal: string;
    contributeUpiBtn: string;
    publicStewardship: string;
    incomeExpenseSummary: string;
    openFullLedger: string;
    totalVerifiedIncome: string;
    totalDisbursedExpenses: string;
    netAvailableBalance: string;
    recentLedgerEntries: string;
    auditedRecords: string;
    date: string;
    categoryDescription: string;
    type: string;
    amount: string;
    income: string;
    expense: string;
    officeBearers: string;
    iycfLeadership: string;
    leadershipMembersLink: string;
    communitySponsor: string;
    viewAllSponsors: string;
  };
  bayan: {
    kicker: string;
    title: string;
    subtitle: string;
    allTopic: string;
    empty: string;
    playShort: string;
    copied: string;
    share: string;
    like: string;
    linkCopied: string;
    keyTakeaways: string;
    shortTag: string;
    closePlayer: string;
  };
  prayers: {
    kicker: string;
    title: string;
    subtitle: string;
    nextCongregation: string;
    remaining: string;
    prayerCol: string;
    adhanCol: string;
    iqamahCol: string;
    notesCol: string;
    verifiedCol: string;
    nextLabel: string;
    currentLabel: string;
    todayLabel: string;
    imamVerifyNote: string;
    mosqueAddress: string;
    mosqueLabel: string;
    areaLabel: string;
    cityLabel: string;
    stateLabel: string;
    countryLabel: string;
    openDirections: string;
    getDirections: string;
    resolvedVia: string;
    locatingMap: string;
    mapUnavailable: string;
    openInMaps: string;
  };
  alarm: {
    liveAlertTag: string;
    testAlertTag: string;
    alertBody: string;
    stopAlarm: string;
    viewSchedule: string;
    alarmOn: string;
    alarmOff: string;
    triggerModeLabel: string;
    bothMode: string;
    adhanOnly: string;
    iqamahOnly: string;
    testAlarmBtn: string;
    soundOn: string;
    soundMuted: string;
    enableSoundHint: string;
    alarmSettingsTitle: string;
    alarmSettingsDesc: string;
  };
  about: {
    kicker: string;
    ourVision: string;
    ourMission: string;
    coreObjectives: string;
    socialWelfare: string;
    futurePlans: string;
    completedInitiatives: string;
    achievementsTitle: string;
  };
  finance: {
    kickerContributions: string;
    kickerFinance: string;
    titleContributions: string;
    titleFinance: string;
    subtitleContributions: string;
    subtitleFinance: string;
    tabContributions: string;
    tabFinance: string;
    ongoingProjects: string;
    verifiedLogged: string;
    raisedWord: string;
    ofWord: string;
    selectedProject: string;
    selectProject: string;
    recordContribution: string;
    recordSubtitle: string;
    charityInitiative: string;
    generalFund: string;
    amountInr: string;
    donorNameLabel: string;
    donorNamePlaceholder: string;
    mobileLabel: string;
    paymentMethodLabel: string;
    upiOption: string;
    bankOption: string;
    cashOption: string;
    refLabel: string;
    noteLabel: string;
    notePlaceholder: string;
    submittingBtn: string;
    submitReceiptBtn: string;
    directUpiKicker: string;
    upiScanNote: string;
    officialUpiId: string;
    copyUpi: string;
    copied: string;
    openUpiApp: string;
    verificationTitle: string;
    verificationBody: string;
    recentHistory: string;
    clickReceiptHint: string;
    receiptCol: string;
    donorCol: string;
    projectCol: string;
    statusCol: string;
    amountCol: string;
    verifiedStatus: string;
    pendingStatus: string;
    totalIncome: string;
    totalExpenses: string;
    availableFundBalance: string;
    balanceDesc: string;
    auditEntriesLabel: string;
    transactionLedgerTab: string;
    auditTrailTab: string;
    filterPlaceholder: string;
    all: string;
    downloadCsv: string;
    refRecordedCol: string;
    actorLabel: string;
    actionLabel: string;
    receiptTitle: string;
    receiptNo: string;
    causeLabel: string;
    paymentRefLabel: string;
    verificationLabel: string;
    verifiedByIycf: string;
    pendingAdminVerify: string;
    printReceipt: string;
    close: string;
  };
  community: {
    kicker: string;
    membersTitle: string;
    leadershipTitle: string;
    sponsorsTitle: string;
    membersSubtitle: string;
    leadershipSubtitle: string;
    sponsorsSubtitle: string;
    searchPlaceholder: string;
    adminUnlockLink: string;
    noMembersMatch: string;
    ageLabel: string;
    yearsSuffix: string;
    privateLabel: string;
    maritalLabel: string;
    married: string;
    unmarried: string;
    memberSince: string;
    contactLabel: string;
    consentPrivate: string;
    sincePrefix: string;
    sponsorCtaTitle: string;
    sponsorCtaDesc: string;
    manageSlotsBtn: string;
    filterAll: string;
    filterOfficeBearers: string;
    filterVolunteers: string;
    filterMembers: string;
  };
  admin: {
    initTitle: string;
    portalTitle: string;
    initSub: string;
    portalSub: string;
    createPasswordLabel: string;
    confirmPasswordLabel: string;
    claimBtn: string;
    claimingBtn: string;
    passcodeLabel: string;
    passcodePlaceholder: string;
    signInBtn: string;
    verifyingBtn: string;
    verifiedSession: string;
    consoleTitle: string;
    signOut: string;
    tabs: {
      overview: string;
      contributions: string;
      finance: string;
      prayers: string;
      bayan: string;
      members: string;
      leadership: string;
      about: string;
      sponsors: string;
    };
    verifyQueueTitle: string;
    verifyQueueSub: string;
    verifyPostBtn: string;
    recordFinanceTitle: string;
    addAuditedEntry: string;
    auditTrailTitle: string;
    updatePrayersTitle: string;
    saveSchedule: string;
    publishBayanTitle: string;
    publishBayanBtn: string;
    publishedVideosTitle: string;
    addMemberTitle: string;
    saveMemberBtn: string;
    directoryTitle: string;
    consentCheckbox: string;
    setPrivate: string;
    setPublic: string;
    updateLeaderPrefix: string;
    aboutUpiTitle: string;
    saveAboutBtn: string;
    publishAchTitle: string;
    publishAchBtn: string;
    manageAdsTitle: string;
    addSponsorBtn: string;
    postNoticeTitle: string;
    publishNoticeBtn: string;
    activeLabel: string;
    pausedLabel: string;
    availableBalance: string;
    pendingVerification: string;
    donationsSuffix: string;
    registeredMembers: string;
    membersSuffix: string;
    bayanAchievements: string;
    recentAuditLog: string;
    donorPhoneCol: string;
    projectRefCol: string;
    actionCol: string;
    verifiedBadge: string;
    categoryLabel: string;
    descriptionLabel: string;
    amountLabel: string;
    voucherRefLabel: string;
    adhanLabel: string;
    iqamahLabel: string;
    notesLabel: string;
    videoTitlePlaceholder: string;
    speakerPlaceholder: string;
    topicPlaceholder: string;
    durationPlaceholder: string;
    videoUrlPlaceholder: string;
    bayanSummaryPlaceholder: string;
    fullNamePlaceholder: string;
    agePlaceholder: string;
    professionPlaceholder: string;
    rolePlaceholder: string;
    publicConsentLabel: string;
    privateConsentLabel: string;
    introLabel: string;
    visionLabel: string;
    missionLabel: string;
    upiIdLabel: string;
    achTitlePlaceholder: string;
    achCategoryPlaceholder: string;
    achSummaryPlaceholder: string;
    achImpactPlaceholder: string;
    businessNamePlaceholder: string;
    categoryPlaceholder: string;
    contactPhonePlaceholder: string;
    taglinePlaceholder: string;
    offerPlaceholder: string;
    noticeHeadlinePlaceholder: string;
    noticeCategoryPlaceholder: string;
    noticeBodyPlaceholder: string;
    roleAdmin: string;
    rolePst: string;
    roleMember: string;
    rolePublic: string;
    adminAccessTypeLabel: string;
    adminAccessAdmin: string;
    adminAccessPst: string;
    pstTitle: string;
    pstInitTitle: string;
    pstInitSub: string;
    pstLoginSub: string;
    designationLabel: string;
    pstPasscodeLabel: string;
    pstPasscodePlaceholder: string;
    claimPstBtn: string;
    signInPstBtn: string;
    pstSessionBadge: string;
    pstPasscodeMgmtTitle: string;
    pstPasscodeMgmtDesc: string;
    newPstPasscodePlaceholder: string;
    updatePstPasscodeBtn: string;
    memberPortalHeadline: string;
    memberPortalSub: string;
    memberLoginTab: string;
    memberRegisterTab: string;
    memberMobileLabel: string;
    memberPasswordLabel: string;
    memberConfirmPasswordLabel: string;
    memberNameLabel: string;
    memberAgeLabel: string;
    memberMaritalLabel: string;
    memberProfessionLabel: string;
    memberCommitteeRoleLabel: string;
    memberJoinedYearLabel: string;
    memberRequiredDetailsNote: string;
    memberSignInBtn: string;
    memberRegisterBtn: string;
    memberPortalTitle: string;
    memberPortalBadge: string;
    memberReadOnlyNotice: string;
    memberMyProfileTitle: string;
    memberSaveProfileBtn: string;
    memberProfileSaved: string;
    memberQuickPrayers: string;
    memberQuickBayan: string;
    memberQuickContribute: string;
    memberQuickLedger: string;
    memberQuickDirectory: string;
    publicPortalHeadline: string;
    publicPortalSub: string;
    publicLoginTab: string;
    publicRegisterTab: string;
    publicContactLabel: string;
    publicContactPlaceholder: string;
    publicAreaLabel: string;
    publicAreaPlaceholder: string;
    publicSignInBtn: string;
    publicRegisterBtn: string;
    publicPortalTitle: string;
    publicPortalBadge: string;
    publicReadOnlyNotice: string;
    uploadVideoFileLabel: string;
    uploadVideoHint: string;
    uploadingVideo: string;
    videoUploadedBadge: string;
    loginGateNotice: string;
    demoModeBadge: string;
    demoEnterAdminBtn: string;
    demoEnterPstBtn: string;
    demoEnterMemberBtn: string;
    demoEnterPublicBtn: string;
    demoOrDivider: string;
    demoResetBtn: string;
    demoResetDone: string;
  };
  footer: {
    quote: string;
  };
  common: {
    loading: string;
    retry: string;
    loadError: string;
  };
  pwa: {
    installApp: string;
    installIos: string;
    iosGuideTitle: string;
    iosStep1: string;
    iosStep2: string;
    offlineBanner: string;
    enablePush: string;
    pushActive: string;
    pushDenied: string;
  };
  wafath: {
    kicker: string;
    arabicVerse: string;
    verseSubtitle: string;
    livePushBadge: string;
    janazahLabel: string;
    burialLabel: string;
    areaLabel: string;
    ageYears: string;
    postedBy: string;
    acknowledgeBtn: string;
    shareWafathBtn: string;
    tabLabel: string;
    adminTitle: string;
    adminSub: string;
    deceasedPlaceholder: string;
    relationPlaceholder: string;
    agePlaceholder: string;
    areaPlaceholder: string;
    janazahDateLabel: string;
    janazahTimePlaceholder: string;
    burialPlaceholder: string;
    notesPlaceholder: string;
    postPushBtn: string;
    updatePushBtn: string;
    cancelEditBtn: string;
    editBtn: string;
    pushOnUpdateLabel: string;
    adminPstOnlyNotice: string;
    historyTitle: string;
    emptyHistory: string;
    latestBannerTitle: string;
    viewDetails: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandShort: 'IYCF',
    orgName: 'Islamic Youth Charity Fund',
    mosqueName: "Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal",
    locationLine: 'Indhra Nagar, Ponnamaravathy, Tamil Nadu, India',
    tagline: 'Connecting our community through Islamic values, transparency, charity, and unity.',
    languageLabel: 'Language',
    nav: {
      home: 'Home',
      bayan: 'Short Talks / Bayan',
      prayers: 'Prayer Timings',
      transparency: 'Transparency',
      community: 'Community',
      contribute: 'Contribute',
      about: 'About Us',
      contributions: 'Charity Contributions',
      finance: 'Income & Expenses',
      members: 'Members',
      leadership: 'Leadership',
      sponsors: 'Sponsors',
      admin: 'Office Bearer Portal',
      portal: 'Member Login',
      menu: 'Menu',
      announcements: 'Announcements',
      projects: 'Projects',
      contact: 'Contact',
      groupMain: 'Main',
      groupActivities: 'Activities',
      groupTransparency: 'Transparency',
      groupOrganization: 'Organization',
      memberLogin: 'Member Login',
      back: 'Back',
      more: 'More',
      quickActions: 'Quick Actions',
      donateShort: 'Donate',
    },
    home: {
      heroKicker: 'Islamic Youth Charity Fund · Indhra Nagar, Ponnamaravathy',
      supportCause: 'Support Our Community',
      exploreCommunity: 'Explore Community',
      viewActivities: 'View Activities',
      prayerTimesMap: 'Prayer Times & Map',
      adminDashboard: 'Member & Admin Portal',
      foundedBy: 'Islamic Youth Charity Fund (IYCF)',
      heroCaption: 'Open community stewardship, daily congregation & neighborhood relief',
      nextCongregation: 'Next Congregation',
      dailySchedule: 'Daily Schedule',
      availableBalance: 'Available Charity Balance',
      incomeLabel: 'Income',
      expenseLabel: 'Expense',
      activeInitiatives: 'Active Charity Initiatives',
      ongoingDrives: 'Ongoing Drives',
      upiReceipts: 'UPI & Bank Transfer with receipts',
      imamBayanLibrary: 'Imam Bayan Library',
      shortTalks: 'Short Talks',
      weeklyReminders: 'Weekly reminders & youth guidance',
      salahKicker: 'Daily Salah Schedule',
      mosquePrayerTimings: 'Mosque Prayer Timings',
      fullScheduleMap: 'Full schedule & Mosque Map',
      nextBadge: 'Next Prayer',
      currentBadge: 'Current',
      adhan: 'Adhan',
      iqamah: 'Iqamah',
      imamBayan: 'Imam Bayan',
      latestShortReminders: 'Latest Short Talks',
      allBayanVideos: 'View All Talks',
      watch: 'Watch',
      likes: 'likes',
      jamaathUpdates: 'Jamaath Updates',
      latestAnnouncements: 'Recent Announcements',
      pinnedLabel: 'Important Notice',
      priorityCharity: 'Priority Charity Project',
      raised: 'Raised',
      goal: 'Goal',
      contributeUpiBtn: 'Contribute via UPI or Bank Transfer',
      publicStewardship: 'Public Stewardship',
      incomeExpenseSummary: 'Income & Expense Summary',
      openFullLedger: 'Open full financial ledger',
      totalVerifiedIncome: 'Total Verified Income',
      totalDisbursedExpenses: 'Total Disbursed Expenses',
      netAvailableBalance: 'Net Available Balance',
      recentLedgerEntries: 'Recent Ledger Entries',
      auditedRecords: 'Audited records',
      date: 'Date',
      categoryDescription: 'Category & Description',
      type: 'Type',
      amount: 'Amount',
      income: 'Income',
      expense: 'Expense',
      officeBearers: 'Office Bearers',
      iycfLeadership: 'IYCF Leadership',
      leadershipMembersLink: 'Leadership & Members Directory',
      communitySponsor: 'Community Sponsor',
      viewAllSponsors: 'View All Sponsors',
    },
    bayan: {
      kicker: 'Imam Bayan · Short Islamic Talks',
      title: 'Short Video Reminders',
      subtitle:
        "Watch brief, focused Bayan recordings from our area Imam and visiting scholars at Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal.",
      allTopic: 'All',
      empty: 'No Bayan recordings found under this topic yet.',
      playShort: 'Play Short',
      copied: 'Copied',
      share: 'Share',
      like: 'Like',
      linkCopied: 'Link Copied',
      keyTakeaways: 'Key Takeaways',
      shortTag: 'IYCF Bayan Short',
      closePlayer: 'Close video player',
    },
    prayers: {
      kicker: 'Salah Schedule & Mosque Locator',
      title: 'Daily Prayer Timings',
      subtitle:
        "Verified congregational timings for Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal in Indhra Nagar, Ponnamaravathy.",
      nextCongregation: 'Next Congregation',
      remaining: 'remaining',
      prayerCol: 'Prayer',
      adhanCol: 'Adhan',
      iqamahCol: 'Iqamah',
      notesCol: 'Congregation Notes',
      verifiedCol: 'Last Verified',
      nextLabel: 'Next Prayer',
      currentLabel: 'Current Window',
      todayLabel: 'Today',
      imamVerifyNote:
        'Prayer timings are reviewed and confirmed with the local Pallivasal Imam before seasonal adjustments.',
      mosqueAddress: 'Mosque Address',
      mosqueLabel: 'Mosque',
      areaLabel: 'Area',
      cityLabel: 'City',
      stateLabel: 'State',
      countryLabel: 'Country',
      openDirections: 'Open Directions',
      getDirections: 'Get Directions',
      resolvedVia: 'Resolved via Google Maps Places',
      locatingMap: 'Locating Ponnamaravathy & Indhra Nagar on Google Maps...',
      mapUnavailable: 'Unable to resolve map coordinates right now.',
      openInMaps: 'Open Mosque in Google Maps',
    },
    alarm: {
      liveAlertTag: 'Prayer Time Alarm',
      testAlertTag: 'Alarm Test Preview',
      alertBody:
        'It is time for congregation at the Pallivasal. Please prepare for Wudhu and Salah.',
      stopAlarm: 'Stop Alarm',
      viewSchedule: 'View Salah Schedule',
      alarmOn: 'Prayer Alarm Active',
      alarmOff: 'Alarm Paused',
      triggerModeLabel: 'Alert Trigger',
      bothMode: 'Adhan & Iqamah',
      adhanOnly: 'Adhan Only',
      iqamahOnly: 'Iqamah Only',
      testAlarmBtn: 'Test Alarm',
      soundOn: 'Chime Sound On',
      soundMuted: 'Chime Muted',
      enableSoundHint: 'Keep tab open for automatic chime alerts when Adhan or Iqamah arrives.',
      alarmSettingsTitle: 'Prayer Time Alarm',
      alarmSettingsDesc: 'Automatic local chime & alert banner when Salah timing arrives',
    },
    about: {
      kicker: 'About Us · IYCF',
      ourVision: 'Our Vision',
      ourMission: 'Our Mission',
      coreObjectives: 'Core Objectives',
      socialWelfare: 'Social Welfare Activities',
      futurePlans: 'Future Development Plans',
      completedInitiatives: 'Completed Initiatives',
      achievementsTitle: 'Community Achievements',
    },
    finance: {
      kickerContributions: 'Charity Contributions & Projects',
      kickerFinance: 'Financial Transparency & Audit Trail',
      titleContributions: 'Support Our Community',
      titleFinance: 'Income & Expense Ledger',
      subtitleContributions:
        'Contribute directly via UPI or bank transfer toward active mosque and neighborhood welfare initiatives with admin-verified receipts.',
      subtitleFinance:
        'Complete public visibility into every rupee received and disbursed by Islamic Youth Charity Fund, protected by an immutable audit trail.',
      tabContributions: 'Charity Contributions',
      tabFinance: 'Income & Expenses',
      ongoingProjects: 'Ongoing Charity Projects',
      verifiedLogged: 'Verified Contributions Logged',
      raisedWord: 'raised',
      ofWord: 'of',
      selectedProject: 'Selected for Contribution',
      selectProject: 'Select This Project',
      recordContribution: 'Record Your Contribution',
      recordSubtitle:
        'Transfer via UPI or Bank Transfer first, then submit your reference ID below to receive an official IYCF receipt.',
      charityInitiative: 'Charity Initiative',
      generalFund: 'General IYCF Welfare Fund',
      amountInr: 'Amount (INR)',
      donorNameLabel: 'Donor Name (leave blank for Anonymous)',
      donorNamePlaceholder: 'e.g., Mohamed Ismail',
      mobileLabel: 'Mobile Number (kept private to admins)',
      paymentMethodLabel: 'Payment Method',
      upiOption: 'UPI (GPay / PhonePe / Paytm)',
      bankOption: 'Bank Transfer (NEFT / IMPS)',
      cashOption: 'Cash at Pallivasal Office',
      refLabel: 'UPI / Transaction Reference No. *',
      noteLabel: 'Dua / Intention Note (Optional)',
      notePlaceholder: 'Optional note or prayer intention',
      submittingBtn: 'Generating Receipt...',
      submitReceiptBtn: 'Submit Contribution & Generate Receipt',
      directUpiKicker: 'Direct UPI Payment',
      upiScanNote: 'Scan or tap with any Indian UPI app (GPay, PhonePe, BHIM, Paytm)',
      officialUpiId: 'Official UPI ID',
      copyUpi: 'Copy UPI',
      copied: 'Copied',
      openUpiApp: 'Open UPI App for',
      verificationTitle: 'Verification Process',
      verificationBody:
        'Every online contribution is cross-checked against the Pallivasal bank statement by our Secretary or Trustee before being added to the verified public ledger.',
      recentHistory: 'Recent Contribution History',
      clickReceiptHint: 'Click any receipt to view or print',
      receiptCol: 'Receipt',
      donorCol: 'Donor',
      projectCol: 'Project',
      statusCol: 'Status',
      amountCol: 'Amount',
      verifiedStatus: 'Verified',
      pendingStatus: 'Pending Review',
      totalIncome: 'Total Income',
      totalExpenses: 'Total Expenses',
      availableFundBalance: 'Available Fund Balance',
      balanceDesc:
        'Net audited funds held in the IYCF community account for mosque upkeep and neighborhood relief.',
      auditEntriesLabel: 'Audit Log Entries',
      transactionLedgerTab: 'Transaction Ledger',
      auditTrailTab: 'Immutable Audit Trail',
      filterPlaceholder: 'Filter transactions...',
      all: 'All',
      downloadCsv: 'Download CSV',
      refRecordedCol: 'Ref & Recorded By',
      actorLabel: 'Actor',
      actionLabel: 'Action',
      receiptTitle: 'Contribution Receipt',
      receiptNo: 'Receipt No.',
      causeLabel: 'Cause',
      paymentRefLabel: 'Payment Ref',
      verificationLabel: 'Verification',
      verifiedByIycf: 'Verified by IYCF',
      pendingAdminVerify: 'Pending Admin Verification',
      printReceipt: 'Print Receipt',
      close: 'Close',
    },
    community: {
      kicker: 'Community & Governance',
      membersTitle: 'IYCF Members Directory',
      leadershipTitle: 'Organization Leadership',
      sponsorsTitle: 'Community Sponsors & Advertisements',
      membersSubtitle:
        'Registered members of Islamic Youth Charity Fund. Contact numbers and personal details are shared only with member consent or to authorized admins.',
      leadershipSubtitle:
        "Current office bearers guiding IYCF community outreach and Mu'aath Ibnu Jabal (Rali) Jumma Pallivasal affairs.",
      sponsorsSubtitle:
        'Local businesses in Ponnamaravathy supporting IYCF welfare drives through community sponsorships.',
      searchPlaceholder: 'Search members by name, profession, or role...',
      adminUnlockLink: 'Admin sign-in for full member directory',
      noMembersMatch: 'No members matched your search.',
      ageLabel: 'Age',
      yearsSuffix: 'yrs',
      privateLabel: 'Private',
      maritalLabel: 'Marital Status',
      married: 'Married',
      unmarried: 'Unmarried',
      memberSince: 'Member Since',
      contactLabel: 'Contact',
      consentPrivate: 'Consent Private',
      sincePrefix: 'Since',
      sponsorCtaTitle: 'Sponsor Local Community Initiatives',
      sponsorCtaDesc:
        '100% of local business sponsorship fees are deposited directly into the IYCF Charity & Pallivasal Development account.',
      manageSlotsBtn: 'Manage Slots in Admin',
      filterAll: 'All Members',
      filterOfficeBearers: 'Office Bearers',
      filterVolunteers: 'Volunteers',
      filterMembers: 'Community Members',
    },
    admin: {
      initTitle: 'Initialize Admin Access',
      portalTitle: 'IYCF Admin Portal',
      initSub: 'Set the administrator password for first-run stewardship',
      portalSub: 'Authorized office bearers only',
      createPasswordLabel: 'Create Admin Password (min 6 characters)',
      confirmPasswordLabel: 'Confirm Admin Password',
      claimBtn: 'Claim Admin Access',
      claimingBtn: 'Initializing...',
      passcodeLabel: 'Administrator Passcode',
      passcodePlaceholder: 'Enter admin password',
      signInBtn: 'Sign In to Admin Panel',
      verifyingBtn: 'Verifying...',
      verifiedSession: 'Verified Admin Session',
      consoleTitle: 'IYCF Management Console',
      signOut: 'Sign Out',
      tabs: {
        overview: 'Overview',
        contributions: 'Verify Donations',
        finance: 'Finance Ledger',
        prayers: 'Prayer Timings',
        bayan: 'Bayan Videos',
        members: 'Members',
        leadership: 'Leadership',
        about: 'About & Achievements',
        sponsors: 'Sponsors & Notices',
      },
      verifyQueueTitle: 'Contribution Verification Queue',
      verifyQueueSub:
        'Verifying a donation automatically credits the project total, creates an income ledger entry, and writes an audit trail record.',
      verifyPostBtn: 'Verify & Post',
      recordFinanceTitle: 'Record Income or Expense',
      addAuditedEntry: 'Add Audited Entry',
      auditTrailTitle: 'Audit Trail (Tamper-Evident Log)',
      updatePrayersTitle: 'Update Daily Prayer Schedule',
      saveSchedule: 'Save Schedule',
      publishBayanTitle: 'Publish Imam Bayan Short',
      publishBayanBtn: 'Publish Bayan',
      publishedVideosTitle: 'Published Videos',
      addMemberTitle: 'Add New Member',
      saveMemberBtn: 'Save Member',
      directoryTitle: 'Directory',
      consentCheckbox: 'Member consented to display mobile & age publicly',
      setPrivate: 'Set Private',
      setPublic: 'Set Public',
      updateLeaderPrefix: 'Update',
      aboutUpiTitle: 'About IYCF & UPI Settings',
      saveAboutBtn: 'Save About Us',
      publishAchTitle: 'Publish New Achievement',
      publishAchBtn: 'Publish Achievement',
      manageAdsTitle: 'Manage Community Advertisements',
      addSponsorBtn: 'Add Sponsor Slot',
      postNoticeTitle: 'Post Mosque Announcement',
      publishNoticeBtn: 'Publish Notice',
      activeLabel: 'Active',
      pausedLabel: 'Paused',
      availableBalance: 'Available Balance',
      pendingVerification: 'Pending Verification',
      donationsSuffix: 'Donations',
      registeredMembers: 'Registered Members',
      membersSuffix: 'Members',
      bayanAchievements: 'Bayan Videos & Achievements',
      recentAuditLog: 'Recent Audit Log',
      donorPhoneCol: 'Donor & Phone',
      projectRefCol: 'Project & Ref',
      actionCol: 'Action',
      verifiedBadge: 'Verified',
      categoryLabel: 'Category',
      descriptionLabel: 'Description',
      amountLabel: 'Amount (₹)',
      voucherRefLabel: 'Voucher / Ref',
      adhanLabel: 'Adhan',
      iqamahLabel: 'Iqamah',
      notesLabel: 'Notes',
      videoTitlePlaceholder: 'Video title',
      speakerPlaceholder: 'Speaker / Imam',
      topicPlaceholder: 'Islamic topic',
      durationPlaceholder: 'Duration (e.g. 03:30)',
      videoUrlPlaceholder: 'Optional MP4 URL',
      bayanSummaryPlaceholder: 'Summary of the Bayan message',
      fullNamePlaceholder: 'Full name',
      agePlaceholder: 'Age',
      professionPlaceholder: 'Profession',
      rolePlaceholder: 'Committee role',
      publicConsentLabel: 'Public Consent',
      privateConsentLabel: 'Private',
      introLabel: 'Introduction',
      visionLabel: 'Vision',
      missionLabel: 'Mission',
      upiIdLabel: 'Official UPI ID',
      achTitlePlaceholder: 'Achievement title',
      achCategoryPlaceholder: 'Category (e.g., Education, Medical Relief)',
      achSummaryPlaceholder: 'Project summary & community benefit',
      achImpactPlaceholder: 'Impact metric (e.g., 60 Families Served)',
      businessNamePlaceholder: 'Business Name',
      categoryPlaceholder: 'Category',
      contactPhonePlaceholder: 'Contact Phone',
      taglinePlaceholder: 'Business tagline',
      offerPlaceholder: 'Community offer / charity pledge',
      noticeHeadlinePlaceholder: 'Announcement headline',
      noticeCategoryPlaceholder: 'Category (Mosque Notice, Charity Relief, Education)',
      noticeBodyPlaceholder: 'Announcement details...',
      roleAdmin: 'Admin',
      rolePst: 'PST (Office Bearers)',
      roleMember: 'Member',
      rolePublic: 'General Public',
      adminAccessTypeLabel: 'Access Tier',
      adminAccessAdmin: 'Administrator',
      adminAccessPst: 'PST (President / Secretary / Trustee)',
      pstTitle: 'PST Management Portal',
      pstInitTitle: 'Initialize PST Access',
      pstInitSub: 'President, Secretary & Trustee shared management passcode',
      pstLoginSub: 'Full edit access for President, Secretary & Trustee',
      designationLabel: 'Office Designation',
      pstPasscodeLabel: 'PST Passcode',
      pstPasscodePlaceholder: 'Enter PST passcode',
      claimPstBtn: 'Activate PST Access',
      signInPstBtn: 'Sign In as PST',
      pstSessionBadge: 'Verified PST Session',
      pstPasscodeMgmtTitle: 'PST Office Bearers Passcode',
      pstPasscodeMgmtDesc:
        'Set or rotate the shared passcode for President, Secretary, and Trustee to edit timings and upload Bayan videos.',
      newPstPasscodePlaceholder: 'New PST passcode (min 6 chars)',
      updatePstPasscodeBtn: 'Save PST Passcode',
      memberPortalHeadline: 'IYCF Member Login',
      memberPortalSub: 'Members sign in or complete full membership details to join the directory',
      memberLoginTab: 'Member Sign In',
      memberRegisterTab: 'Register & Enter Details',
      memberMobileLabel: 'Mobile Number *',
      memberPasswordLabel: 'Password (min 6 chars) *',
      memberConfirmPasswordLabel: 'Confirm Password *',
      memberNameLabel: 'Full Name *',
      memberAgeLabel: 'Age (16–110) *',
      memberMaritalLabel: 'Marital Status *',
      memberProfessionLabel: 'Profession / Occupation *',
      memberCommitteeRoleLabel: 'Committee / Volunteer Role *',
      memberJoinedYearLabel: 'Member Since (Year) *',
      memberRequiredDetailsNote:
        'All required IYCF member details must be completed for directory enrollment and verified member access.',
      memberSignInBtn: 'Sign In as Member',
      memberRegisterBtn: 'Complete Registration & Sign In',
      memberPortalTitle: 'IYCF Member Portal',
      memberPortalBadge: 'Verified IYCF Member',
      memberReadOnlyNotice:
        'You can view & update your own member directory profile below. Mosque timings, Bayan uploads, and financial ledger management remain restricted to Admin.',
      memberMyProfileTitle: 'My Member Directory Details',
      memberSaveProfileBtn: 'Update My Member Details',
      memberProfileSaved: 'Your member profile details have been updated.',
      memberQuickPrayers: 'Prayer Timings & Alarm',
      memberQuickBayan: 'Watch Imam Bayan',
      memberQuickContribute: 'Contribute to Charity',
      memberQuickLedger: 'View Financial Ledger',
      memberQuickDirectory: 'Members Directory',
      publicPortalHeadline: 'General Public Login',
      publicPortalSub:
        'Sign in or register as a community visitor for mosque updates, Bayan shorts & charity receipts',
      publicLoginTab: 'Public Sign In',
      publicRegisterTab: 'New Public Account',
      publicContactLabel: 'Mobile Number or Email *',
      publicContactPlaceholder: '+91 98421... or email',
      publicAreaLabel: 'Neighborhood / City',
      publicAreaPlaceholder: 'e.g., Indhra Nagar, Ponnamaravathy',
      publicSignInBtn: 'Sign In (General Public)',
      publicRegisterBtn: 'Create Public Account',
      publicPortalTitle: 'General Public Portal',
      publicPortalBadge: 'General Public Visitor',
      publicReadOnlyNotice:
        'Welcome to Mu\'aath Ibnu Jabal (Rali) Jumma Pallivasal & IYCF. You have public access to daily prayer timings, Bayan videos, charity drives, and public financial transparency records.',
      uploadVideoFileLabel: 'Upload Video File (MP4 / WebM / MOV, max 50MB)',
      uploadVideoHint: 'Uploaded locally to Pallivasal server or paste external MP4 URL below',
      uploadingVideo: 'Uploading video file...',
      videoUploadedBadge: 'Local video file uploaded',
      loginGateNotice:
        'Please sign in as Admin, Member, or General Public to access the Home dashboard, prayer schedule & alarm, Bayan videos, and all community portals.',
      demoModeBadge: 'Demo Application · In-Memory Sample Dummy Data',
      demoEnterAdminBtn: '1-Click Demo Enter as Admin',
      demoEnterPstBtn: '1-Click Demo Enter as PST',
      demoEnterMemberBtn: '1-Click Demo Enter (K. Thowfeeq Ahamed)',
      demoEnterPublicBtn: '1-Click Demo Enter (General Public)',
      demoOrDivider: 'or sign in / register with custom details below',
      demoResetBtn: 'Reset Demo Data',
      demoResetDone: 'Demo sample data restored to initial snapshot.',
    },
    footer: {
      quote: '“Connecting our community through Islamic values, transparency, charity, and unity.”',
    },
    common: {
      loading: 'Loading Islamic Youth Charity Fund portal...',
      retry: 'Retry',
      loadError: 'Failed to load portal data.',
    },
    pwa: {
      installApp: 'Install App',
      installIos: 'Add App',
      iosGuideTitle: 'Install IYCF Mobile App on iPhone / iPad',
      iosStep1: '1. Tap the Share button in the Safari toolbar.',
      iosStep2: '2. Scroll down and tap "Add to Home Screen".',
      offlineBanner: 'Offline Mode — Showing cached community data.',
      enablePush: 'Enable Push Alerts',
      pushActive: 'Push Alerts On',
      pushDenied: 'Alerts Blocked',
    },
    wafath: {
      kicker: 'Wafath & Janazah Notice',
      arabicVerse: 'إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
      verseSubtitle: 'Inna Lillahi Wa Inna Ilayhi Raji\'un',
      livePushBadge: 'Community Push Alert',
      janazahLabel: 'Namaz-e-Janazah',
      burialLabel: 'Burial Place',
      areaLabel: 'Residence / Area',
      ageYears: 'yrs',
      postedBy: 'Posted by',
      acknowledgeBtn: 'Make Dua & Close',
      shareWafathBtn: 'Share Notice',
      tabLabel: 'Wafath News',
      adminTitle: 'Post Wafath (Death News) & Notify All Users',
      adminSub:
        'Publishing a Wafath notice immediately pushes a live notification to all active community app users.',
      deceasedPlaceholder: 'Deceased full name (e.g., Marhum Haji...)',
      relationPlaceholder: 'S/O, W/O, or D/O family reference',
      agePlaceholder: 'Age',
      areaPlaceholder: 'Area (e.g., Indhra Nagar, Ponnamaravathy)',
      janazahDateLabel: 'Janazah Date',
      janazahTimePlaceholder: 'Janazah Time (e.g., After Asr · 4:15 PM)',
      burialPlaceholder: 'Kabarasthan / Burial place',
      notesPlaceholder: 'Additional Janazah instructions or dua request...',
      postPushBtn: 'Post Wafath News & Push Notify All Users',
      updatePushBtn: 'Save Changes & Push Update',
      cancelEditBtn: 'Cancel Edit',
      editBtn: 'Edit',
      pushOnUpdateLabel: 'Push pop-up notification to all users when saving',
      adminPstOnlyNotice: 'Only Admin and PST office bearers can add, edit, or remove Wafath notices.',
      historyTitle: 'Published Wafath Notices',
      emptyHistory: 'No Wafath notices posted yet.',
      latestBannerTitle: 'Latest Wafath (Janazah) Notice',
      viewDetails: 'View Details',
    },
  },
  ta: {
    brandShort: 'IYCF',
    orgName: 'இஸ்லாமிய இளைஞர் நல நிதி (IYCF)',
    mosqueName: 'முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசல்',
    locationLine: 'இந்திரா நகர், பொன்னமராவதி, தமிழ்நாடு, இந்தியா',
    tagline: 'இஸ்லாமிய விழுமியங்கள், வெளிப்படைத்தன்மை, தர்மம் மற்றும் ஒற்றுமை மூலம் நம் சமூகத்தை இணைத்தல்.',
    languageLabel: 'மொழி',
    nav: {
      home: 'முகப்பு',
      bayan: 'பயான் உரைகள்',
      prayers: 'தொழுகை நேரம்',
      transparency: 'நிதி நிலை',
      community: 'சமூகம்',
      contribute: 'நன்கொடை',
      about: 'எங்களை பற்றி',
      contributions: 'தர்ம நன்கொடைகள்',
      finance: 'வரவு & செலவு',
      members: 'உறுப்பினர்கள்',
      leadership: 'நிர்வாகிகள்',
      sponsors: 'ஆதரவாளர்கள்',
      admin: 'நிர்வாகப் பலகை',
      portal: 'உறுப்பினர் உள்நுழைவு',
      menu: 'பட்டியல்',
      announcements: 'அறிவிப்புகள்',
      projects: 'திட்டங்கள்',
      contact: 'தொடர்பு',
      groupMain: 'முதன்மை',
      groupActivities: 'செயல்பாடுகள்',
      groupTransparency: 'வெளிப்படைத்தன்மை',
      groupOrganization: 'அமைப்பு',
      memberLogin: 'உறுப்பினர் உள்நுழைவு',
      back: 'பின்செல்',
      more: 'மேலும்',
      quickActions: 'விரைவு சேவைகள்',
      donateShort: 'நன்கொடை',
    },
    home: {
      heroKicker: 'இஸ்லாமிய இளைஞர் நல நிதி · இந்திரா நகர், பொன்னமராவதி',
      supportCause: 'நம் சமூகத்திற்கு உதவுங்கள்',
      exploreCommunity: 'சமூகத்தை அறிய',
      viewActivities: 'செயல்பாடுகளைப் பார்க்க',
      prayerTimesMap: 'தொழுகை நேரம் & வரைபடம்',
      adminDashboard: 'உறுப்பினர் & நிர்வாக தளம்',
      foundedBy: 'இஸ்லாமிய இளைஞர் நல நிதி (IYCF)',
      heroCaption: 'வெளிப்படையான சமூக சேவை, தினசரி ஜமாஅத் மற்றும் நலத்திட்டங்கள்',
      nextCongregation: 'அடுத்த ஜமாஅத் தொழுகை',
      dailySchedule: 'தினசரி அட்டவணை',
      availableBalance: 'கையிருப்பு நல நிதி',
      incomeLabel: 'வரவு',
      expenseLabel: 'செலவு',
      activeInitiatives: 'நடப்பு நலத்திட்டங்கள்',
      ongoingDrives: 'செயல்பாட்டுத் திட்டங்கள்',
      upiReceipts: 'UPI மற்றும் வங்கிப் பரிமாற்ற ரசீதுகள்',
      imamBayanLibrary: 'இமாம் பயான் தொகுப்பு',
      shortTalks: 'குறுங்காணொளிகள்',
      weeklyReminders: 'வாராந்திர உபதேசம் & இளைஞர் வழிகாட்டுதல்',
      salahKicker: 'தினசரி தொழுகை அட்டவணை',
      mosquePrayerTimings: 'பள்ளிவாசல் தொழுகை நேரங்கள்',
      fullScheduleMap: 'முழு நேர அட்டவணை & வரைபடம்',
      nextBadge: 'அடுத்த தொழுகை',
      currentBadge: 'தற்போதைய நேரம்',
      adhan: 'அதான்',
      iqamah: 'இகாமத்',
      imamBayan: 'இமாம் பயான்',
      latestShortReminders: 'சமீபத்திய குறு உரைகள்',
      allBayanVideos: 'அனைத்தையும் பார்க்க',
      watch: 'பார்க்க',
      likes: 'விருப்பங்கள்',
      jamaathUpdates: 'ஜமாஅத் அறிவிப்புகள்',
      latestAnnouncements: 'சமீபத்திய அறிவிப்புகள்',
      pinnedLabel: 'முக்கிய அறிவிப்பு',
      priorityCharity: 'முன்னுரிமை தர்மத் திட்டம்',
      raised: 'திரட்டியது',
      goal: 'இலக்கு',
      contributeUpiBtn: 'UPI அல்லது வங்கி மூலம் நன்கொடை அளிக்க',
      publicStewardship: 'பொது நிதி வெளிப்படைத்தன்மை',
      incomeExpenseSummary: 'வரவு & செலவு சுருக்கம்',
      openFullLedger: 'முழு நிதிப் பதிவேட்டைப் பார்க்க',
      totalVerifiedIncome: 'மொத்த சரிபார்க்கப்பட்ட வரவு',
      totalDisbursedExpenses: 'மொத்த நலத்திட்டச் செலவுகள்',
      netAvailableBalance: 'நிகர கையிருப்பு இருப்பு',
      recentLedgerEntries: 'சமீபத்திய கணக்குப் பதிவுகள்',
      auditedRecords: 'தணிக்கை செய்யப்பட்ட பதிவுகள்',
      date: 'தேதி',
      categoryDescription: 'வகை & விவரம்',
      type: 'வகை',
      amount: 'தொகை',
      income: 'வரவு',
      expense: 'செலவு',
      officeBearers: 'பொறுப்பாளர்கள்',
      iycfLeadership: 'IYCF நிர்வாகக் குழு',
      leadershipMembersLink: 'நிர்வாகிகள் & உறுப்பினர் பட்டியல்',
      communitySponsor: 'சமூக ஆதரவாளர்',
      viewAllSponsors: 'அனைத்து ஆதரவாளர்களையும் பார்க்க',
    },
    bayan: {
      kicker: 'இமாம் பயான் · குறு இஸ்லாமிய உரைகள்',
      title: 'பயான் குறுங்காணொளிகள்',
      subtitle:
        'முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசல் இமாம் மற்றும் அறிஞர்களின் பயனுள்ள குறு உரைகளை இங்கே காண்க.',
      allTopic: 'அனைத்தும்',
      empty: 'இந்தத் தலைப்பில் இன்னும் காணொளிகள் பதிவேற்றப்படவில்லை.',
      playShort: 'இயக்குக',
      copied: 'நகலெடுக்கப்பட்டது',
      share: 'பகிர்',
      like: 'விருப்பம்',
      linkCopied: 'இணைப்பு நகலெடுக்கப்பட்டது',
      keyTakeaways: 'முக்கியக் கருத்துகள்',
      shortTag: 'IYCF பயான் குறும்படம்',
      closePlayer: 'காணொளியை மூடு',
    },
    prayers: {
      kicker: 'தொழுகை அட்டவணை & பள்ளிவாசல் இருப்பிடம்',
      title: 'தினசரி தொழுகை நேரங்கள்',
      subtitle:
        'இந்திரா நகர், பொன்னமராவதி முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசலின் சரிபார்க்கப்பட்ட ஜமாஅத் நேரங்கள்.',
      nextCongregation: 'அடுத்த ஜமாஅத்',
      remaining: 'மீதமுள்ளது',
      prayerCol: 'தொழுகை',
      adhanCol: 'அதான்',
      iqamahCol: 'இகாமத்',
      notesCol: 'குறிப்புகள்',
      verifiedCol: 'சரிபார்த்த தேதி',
      nextLabel: 'அடுத்த தொழுகை',
      currentLabel: 'தற்போதைய நேரம்',
      todayLabel: 'இன்று',
      imamVerifyNote:
        'பருவகால மாற்றங்களுக்கு முன்னர் பள்ளிவாசல் இமாம் அவர்களுடன் நேரங்கள் சரிபார்க்கப்பட்டு வெளியிடப்படுகின்றன.',
      mosqueAddress: 'பள்ளிவாசல் முகவரி',
      mosqueLabel: 'பள்ளிவாசல்',
      areaLabel: 'பகுதி',
      cityLabel: 'நகரம்',
      stateLabel: 'மாநிலம்',
      countryLabel: 'நாடு',
      openDirections: 'வழிகாட்டுதல் பெற',
      getDirections: 'வழி பார்க்க',
      resolvedVia: 'Google Maps Places மூலம் பெறப்பட்டது',
      locatingMap: 'பொன்னமராவதி & இந்திரா நகர் வரைபடத்தில் தேடப்படுகிறது...',
      mapUnavailable: 'தற்போது வரைபட ஆயத்தொலைவுகளைப் பெற முடியவில்லை.',
      openInMaps: 'Google Maps-ல் பள்ளிவாசலைப் பார்க்க',
    },
    alarm: {
      liveAlertTag: 'தொழுகை நேர அலாரம்',
      testAlertTag: 'அலாரம் சோதனை முன்னோட்டம்',
      alertBody:
        'பள்ளிவாசலில் ஜமாஅத் தொழுகை நேரம் வந்துவிட்டது. தயவுசெய்து உளூ செய்து தொழுகைக்குத் தயாராகுங்கள்.',
      stopAlarm: 'அலாரத்தை நிறுத்து',
      viewSchedule: 'தொழுகை அட்டவணை பார்க்க',
      alarmOn: 'தொழுகை அலாரம் செயலில்',
      alarmOff: 'அலாரம் நிறுத்தப்பட்டுள்ளது',
      triggerModeLabel: 'அலாரம் நேரம்',
      bothMode: 'அதான் & இகாமத்',
      adhanOnly: 'அதான் மட்டும்',
      iqamahOnly: 'இகாமத் மட்டும்',
      testAlarmBtn: 'சோதனை அலாரம்',
      soundOn: 'ஒலி செயலில்',
      soundMuted: 'ஒலி முடக்கப்பட்டது',
      enableSoundHint: 'அதான் அல்லது இகாமத் நேரத்தில் தானியங்கி ஒலி அறிவிப்பு பெற இந்தத் தளத்தைத் திறந்து வைக்கவும்.',
      alarmSettingsTitle: 'தொழுகை நேர அலாரம்',
      alarmSettingsDesc: 'தொழுகை நேரம் வரும்போது தானியங்கி ஒலி & திரை அறிவிப்பு',
    },
    about: {
      kicker: 'எங்களை பற்றி · IYCF',
      ourVision: 'நமது தொலைநோக்கு',
      ourMission: 'நமது இலக்கு',
      coreObjectives: 'முக்கிய நோக்கங்கள்',
      socialWelfare: 'சமூக நலப் பணிகள்',
      futurePlans: 'எதிர்கால வளர்ச்சித் திட்டங்கள்',
      completedInitiatives: 'நிறைவேற்றப்பட்ட பணிகள்',
      achievementsTitle: 'சமூக சாதனைகள்',
    },
    finance: {
      kickerContributions: 'தர்ம நன்கொடைகள் & திட்டங்கள்',
      kickerFinance: 'நிதி வெளிப்படைத்தன்மை & தணிக்கை',
      titleContributions: 'நம் சமூகத்திற்கு உதவுங்கள்',
      titleFinance: 'வரவு & செலவுப் பதிவேடு',
      subtitleContributions:
        'UPI அல்லது வங்கிப் பரிமாற்றம் மூலம் பள்ளிவாசல் மற்றும் நலத்திட்டங்களுக்கு நன்கொடை அளித்து அதிகாரப்பூர்வ ரசீது பெறுங்கள்.',
      subtitleFinance:
        'இஸ்லாமிய இளைஞர் நல நிதியின் ஒவ்வொரு ரூபாய் வரவும் செலவும் மாற்ற முடியாத தணிக்கைப் பதிவேட்டுடன் பொதுமக்களுக்குத் திறந்திருக்கும்.',
      tabContributions: 'நன்கொடைகள்',
      tabFinance: 'வரவு & செலவு',
      ongoingProjects: 'நடப்பு தர்மத் திட்டங்கள்',
      verifiedLogged: 'சரிபார்க்கப்பட்ட நன்கொடைகள்',
      raisedWord: 'திரட்டியது',
      ofWord: 'இலக்கு',
      selectedProject: 'தேர்ந்தெடுக்கப்பட்ட திட்டம்',
      selectProject: 'இத்திட்டத்தைத் தேர்ந்தெடுக்க',
      recordContribution: 'உங்கள் நன்கொடையைப் பதிவு செய்க',
      recordSubtitle:
        'முதலில் UPI அல்லது வங்கி மூலம் பணம் செலுத்திவிட்டு, பரிவர்த்தனை எண்ணை கீழே பதிவிட்டு ரசீது பெறுங்கள்.',
      charityInitiative: 'நலத்திட்டம்',
      generalFund: 'பொது IYCF நல நிதி',
      amountInr: 'தொகை (₹)',
      donorNameLabel: 'நன்கொடையாளர் பெயர் (பெயரில்லாமல் இருக்க காலியாக விடலாம்)',
      donorNamePlaceholder: 'எ.கா., முஹம்மது இஸ்மாயில்',
      mobileLabel: 'கைபேசி எண் (நிர்வாகிகளுக்கு மட்டும்)',
      paymentMethodLabel: 'கட்டண முறை',
      upiOption: 'UPI (GPay / PhonePe / Paytm)',
      bankOption: 'வங்கிப் பரிமாற்றம் (NEFT / IMPS)',
      cashOption: 'பள்ளிவாசல் அலுவலகத்தில் ரொக்கம்',
      refLabel: 'UPI / பரிவர்த்தனை குறிப்பு எண் *',
      noteLabel: 'துஆ / குறிப்பு (விருப்பம்)',
      notePlaceholder: 'விருப்பக் குறிப்பு அல்லது பிரார்த்தனை',
      submittingBtn: 'ரசீது உருவாக்கப்படுகிறது...',
      submitReceiptBtn: 'நன்கொடையைப் பதிந்து ரசீது பெறுக',
      directUpiKicker: 'நேரடி UPI கட்டணம்',
      upiScanNote: 'GPay, PhonePe, BHIM அல்லது Paytm மூலம் செலுத்தலாம்',
      officialUpiId: 'அதிகாரப்பூர்வ UPI ஐடி',
      copyUpi: 'UPI நகலெடு',
      copied: 'நகலெடுக்கப்பட்டது',
      openUpiApp: 'UPI செயலியில் செலுத்த:',
      verificationTitle: 'சரிபார்ப்பு முறை',
      verificationBody:
        'அனைத்து ஆன்லைன் நன்கொடைகளும் செயலாளர் அல்லது அறங்காவலரால் வங்கி அறிக்கையுடன் சரிபார்க்கப்பட்ட பின் பொதுப் பதிவேட்டில் சேர்க்கப்படும்.',
      recentHistory: 'சமீபத்திய நன்கொடை வரலாறு',
      clickReceiptHint: 'ரசீதைப் பார்க்க அல்லது அச்சிட எண்ணை அழுத்தவும்',
      receiptCol: 'ரசீது எண்',
      donorCol: 'நன்கொடையாளர்',
      projectCol: 'திட்டம்',
      statusCol: 'நிலை',
      amountCol: 'தொகை',
      verifiedStatus: 'சரிபார்க்கப்பட்டது',
      pendingStatus: 'ஆய்வில் உள்ளது',
      totalIncome: 'மொத்த வரவு',
      totalExpenses: 'மொத்த செலவு',
      availableFundBalance: 'கையிருப்பு நிதி',
      balanceDesc:
        'பள்ளிவாசல் பராமரிப்பு மற்றும் நலத்திட்டங்களுக்காக IYCF கணக்கில் உள்ள நிகர தணிக்கை இருப்பு.',
      auditEntriesLabel: 'தணிக்கைப் பதிவுகள்',
      transactionLedgerTab: 'பரிவர்த்தனைப் பதிவேடு',
      auditTrailTab: 'மாற்ற முடியாத தணிக்கைப் பதிவு',
      filterPlaceholder: 'பரிவர்த்தனைகளைத் தேடு...',
      all: 'அனைத்தும்',
      downloadCsv: 'CSV பதிவிறக்கு',
      refRecordedCol: 'குறிப்பு & பதிந்தவர்',
      actorLabel: 'பதிந்தவர்',
      actionLabel: 'செயல்',
      receiptTitle: 'நன்கொடை ரசீது',
      receiptNo: 'ரசீது எண்',
      causeLabel: 'திட்டம்',
      paymentRefLabel: 'பரிவர்த்தனை எண்',
      verificationLabel: 'சரிபார்ப்பு',
      verifiedByIycf: 'IYCF மூலம் சரிபார்க்கப்பட்டது',
      pendingAdminVerify: 'நிர்வாகச் சரிபார்ப்பில் உள்ளது',
      printReceipt: 'ரசீதை அச்சிடு',
      close: 'மூடு',
    },
    community: {
      kicker: 'சமூகம் & நிர்வாகம்',
      membersTitle: 'IYCF உறுப்பினர்கள் பட்டியல்',
      leadershipTitle: 'அமைப்பின் நிர்வாகிகள்',
      sponsorsTitle: 'சமூக ஆதரவாளர்கள் & விளம்பரங்கள்',
      membersSubtitle:
        'இஸ்லாமிய இளைஞர் நல நிதியின் பதிவுசெய்யப்பட்ட உறுப்பினர்கள். உறுப்பினர் ஒப்புதலுடன் மட்டுமே தொடர்பு எண்கள் பொதுவில் காட்டப்படும்.',
      leadershipSubtitle:
        'IYCF நலப்பணிகள் மற்றும் முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசல் பணிகளை வழிநடத்தும் பொறுப்பாளர்கள்.',
      sponsorsSubtitle:
        'பொன்னமராவதி உள்ளூர் வணிக ஆதரவாளர்கள் — விளம்பர நிதி நேரடியாக நலத்திட்டங்களுக்குச் செல்கிறது.',
      searchPlaceholder: 'பெயர், தொழில் அல்லது பொறுப்பு மூலம் தேடு...',
      adminUnlockLink: 'முழு உறுப்பினர் விவரங்களுக்கு நிர்வாகி உள்நுழைவு',
      noMembersMatch: 'தேடலுக்குப் பொருந்தும் உறுப்பினர்கள் இல்லை.',
      ageLabel: 'வயது',
      yearsSuffix: 'வயது',
      privateLabel: 'தனிப்பட்டது',
      maritalLabel: 'திருமண நிலை',
      married: 'திருமணமானவர்',
      unmarried: 'திருமணமாகாதவர்',
      memberSince: 'இணைந்த ஆண்டு',
      contactLabel: 'தொடர்பு எண்',
      consentPrivate: 'அனுமதியுடன் தனிப்பட்டது',
      sincePrefix: 'முதல்',
      sponsorCtaTitle: 'உள்ளூர் சமூக நலப்பணிகளுக்கு ஆதரவு அளியுங்கள்',
      sponsorCtaDesc:
        'வணிக விளம்பரக் கட்டணத்தில் 100% நேரடியாக IYCF தர்ம மற்றும் பள்ளிவாசல் வளர்ச்சி நிதியில் சேர்க்கப்படுகிறது.',
      manageSlotsBtn: 'நிர்வாகத்தில் விளம்பரங்களை நிர்வகி',
      filterAll: 'அனைத்து உறுப்பினர்கள்',
      filterOfficeBearers: 'நிர்வாகப் பொறுப்பாளர்கள்',
      filterVolunteers: 'தன்னார்வலர்கள்',
      filterMembers: 'பொது உறுப்பினர்கள்',
    },
    admin: {
      initTitle: 'நிர்வாக அணுகலைத் தொடங்குக',
      portalTitle: 'IYCF நிர்வாகப் பலகை',
      initSub: 'முதல் முறை பயன்பாட்டிற்கான நிர்வாக கடவுச்சொல்லை அமைக்கவும்',
      portalSub: 'அங்கீகரிக்கப்பட்ட பொறுப்பாளர்கள் மட்டும்',
      createPasswordLabel: 'புதிய நிர்வாக கடவுச்சொல் (குறைந்தது 6 எழுத்துகள்)',
      confirmPasswordLabel: 'கடவுச்சொல்லை உறுதி செய்க',
      claimBtn: 'நிர்வாக அணுகலைப் பெறுக',
      claimingBtn: 'அமைக்கப்படுகிறது...',
      passcodeLabel: 'நிர்வாகக் கடவுச்சொல்',
      passcodePlaceholder: 'கடவுச்சொல்லை உள்ளிடவும்',
      signInBtn: 'நிர்வாகப் பலகையில் உள்நுழைக',
      verifyingBtn: 'சரிபார்க்கப்படுகிறது...',
      verifiedSession: 'சரிபார்க்கப்பட்ட நிர்வாக அமர்வு',
      consoleTitle: 'IYCF மேலாண்மைப் பலகை',
      signOut: 'வெளியேறு',
      tabs: {
        overview: 'சுருக்கம்',
        contributions: 'நன்கொடை சரிபார்ப்பு',
        finance: 'நிதிப் பதிவேடு',
        prayers: 'தொழுகை நேரங்கள்',
        bayan: 'பயான் காணொளிகள்',
        members: 'உறுப்பினர்கள்',
        leadership: 'நிர்வாகிகள்',
        about: 'அமைப்பு & சாதனைகள்',
        sponsors: 'விளம்பரம் & அறிவிப்பு',
      },
      verifyQueueTitle: 'நன்கொடை சரிபார்ப்புப் பட்டியல்',
      verifyQueueSub:
        'நன்கொடையைச் சரிபார்த்தவுடன் திட்டத் தொகை, வரவுப் பதிவேடு மற்றும் தணிக்கைப் பதிவு தானாகப் புதுப்பிக்கப்படும்.',
      verifyPostBtn: 'சரிபார்த்து பதிவிடு',
      recordFinanceTitle: 'வரவு அல்லது செலவைப் பதிவு செய்க',
      addAuditedEntry: 'தணிக்கைப் பதிவைச் சேர்',
      auditTrailTitle: 'தணிக்கைப் பதிவேடு',
      updatePrayersTitle: 'தினசரி தொழுகை நேரங்களைப் புதுப்பிக்க',
      saveSchedule: 'நேரங்களைச் சேமி',
      publishBayanTitle: 'இமாம் பயான் வெளியிட',
      publishBayanBtn: 'பயான் வெளியிடு',
      publishedVideosTitle: 'வெளியிடப்பட்ட காணொளிகள்',
      addMemberTitle: 'புதிய உறுப்பினரைச் சேர்',
      saveMemberBtn: 'உறுப்பினரைச் சேமி',
      directoryTitle: 'உறுப்பினர் பட்டியல்',
      consentCheckbox: 'கைபேசி எண் & வயதைப் பொதுவில் காட்ட உறுப்பினர் சம்மதம் அளித்துள்ளார்',
      setPrivate: 'தனிப்பட்டதாக்கு',
      setPublic: 'பொதுவாக்கு',
      updateLeaderPrefix: 'புதுப்பி:',
      aboutUpiTitle: 'அமைப்பு தகவல் & UPI அமைப்புகள்',
      saveAboutBtn: 'தகவல்களைச் சேமி',
      publishAchTitle: 'புதிய சாதனையை வெளியிட',
      publishAchBtn: 'சாதனை வெளியிடு',
      manageAdsTitle: 'சமூக விளம்பரங்களை நிர்வகி',
      addSponsorBtn: 'ஆதரவாளர் சேர்',
      postNoticeTitle: 'பள்ளிவாசல் அறிவிப்பை வெளியிட',
      publishNoticeBtn: 'அறிவிப்பு வெளியிடு',
      activeLabel: 'செயலில்',
      pausedLabel: 'நிறுத்தப்பட்டது',
      availableBalance: 'கையிருப்பு இருப்பு',
      pendingVerification: 'சரிபார்ப்பு நிலுவையில்',
      donationsSuffix: 'நன்கொடைகள்',
      registeredMembers: 'பதிவுசெய்யப்பட்ட உறுப்பினர்கள்',
      membersSuffix: 'உறுப்பினர்கள்',
      bayanAchievements: 'பயான் & சாதனைகள்',
      recentAuditLog: 'சமீபத்திய தணிக்கைப் பதிவுகள்',
      donorPhoneCol: 'நன்கொடையாளர் & எண்',
      projectRefCol: 'திட்டம் & குறிப்பு எண்',
      actionCol: 'செயல்',
      verifiedBadge: 'சரிபார்க்கப்பட்டது',
      categoryLabel: 'வகை',
      descriptionLabel: 'விவரம்',
      amountLabel: 'தொகை (₹)',
      voucherRefLabel: 'ரசீது / குறிப்பு எண்',
      adhanLabel: 'அதான்',
      iqamahLabel: 'இகாமத்',
      notesLabel: 'குறிப்புகள்',
      videoTitlePlaceholder: 'காணொளித் தலைப்பு',
      speakerPlaceholder: 'உரையாளர் / இமாம்',
      topicPlaceholder: 'மார்க்கத் தலைப்பு',
      durationPlaceholder: 'நேர அளவு (எ.கா. 03:30)',
      videoUrlPlaceholder: 'விருப்ப MP4 இணைப்பு',
      bayanSummaryPlaceholder: 'பயான் உரையின் சுருக்கம்',
      fullNamePlaceholder: 'முழுப் பெயர்',
      agePlaceholder: 'வயது',
      professionPlaceholder: 'தொழில்',
      rolePlaceholder: 'குழுப் பொறுப்பு',
      publicConsentLabel: 'பொது ஒப்புதல்',
      privateConsentLabel: 'தனிப்பட்டது',
      introLabel: 'அறிமுகம்',
      visionLabel: 'தொலைநோக்கு',
      missionLabel: 'இலக்கு',
      upiIdLabel: 'அதிகாரப்பூர்வ UPI ஐடி',
      achTitlePlaceholder: 'சாதனைத் தலைப்பு',
      achCategoryPlaceholder: 'வகை (எ.கா. கல்வி, மருத்துவ உதவி)',
      achSummaryPlaceholder: 'திட்டச் சுருக்கம் & சமூகப் பயன்',
      achImpactPlaceholder: 'தாக்க அளவீடு (எ.கா. 60 குடும்பங்கள் பயன்)',
      businessNamePlaceholder: 'நிறுவனத்தின் பெயர்',
      categoryPlaceholder: 'வகை',
      contactPhonePlaceholder: 'தொடர்பு எண்',
      taglinePlaceholder: 'நிறுவன வாசகம்',
      offerPlaceholder: 'சமூகச் சலுகை / தர்மப் பங்களிப்பு',
      noticeHeadlinePlaceholder: 'அறிவிப்புத் தலைப்பு',
      noticeCategoryPlaceholder: 'வகை (பள்ளிவாசல் அறிவிப்பு, நல உதவி, கல்வி)',
      noticeBodyPlaceholder: 'அறிவிப்பு விவரங்கள்...',
      roleAdmin: 'நிர்வாகி (Admin)',
      rolePst: 'PST பொறுப்பாளர்கள்',
      roleMember: 'உறுப்பினர்',
      rolePublic: 'பொதுமக்கள்',
      adminAccessTypeLabel: 'அணுகல் நிலை',
      adminAccessAdmin: 'தலைமை நிர்வாகி (Admin)',
      adminAccessPst: 'PST (தலைவர் / செயலாளர் / அறங்காவலர்)',
      pstTitle: 'PST மேலாண்மை தளம்',
      pstInitTitle: 'PST அணுகலைத் தொடங்குக',
      pstInitSub: 'தலைவர், செயலாளர் & அறங்காவலருக்கான பகிரப்பட்ட கடவுச்சொல்',
      pstLoginSub: 'தலைவர், செயலாளர் & அறங்காவலருக்கு முழு திருத்த அணுகல்',
      designationLabel: 'பொறுப்புப் பதவி',
      pstPasscodeLabel: 'PST கடவுச்சொல்',
      pstPasscodePlaceholder: 'PST கடவுச்சொல்லை உள்ளிடவும்',
      claimPstBtn: 'PST அணுகலைச் செயல்படுத்து',
      signInPstBtn: 'PST ஆக உள்நுழைக',
      pstSessionBadge: 'சரிபார்க்கப்பட்ட PST அமர்வு',
      pstPasscodeMgmtTitle: 'PST பொறுப்பாளர்கள் கடவுச்சொல்',
      pstPasscodeMgmtDesc:
        'தொழுகை நேரங்களை மாற்றவும் பயான் காணொளிகளைப் பதிவேற்றவும் தலைவர், செயலாளர் மற்றும் அறங்காவலருக்கான கடவுச்சொல்லை அமைக்கவும்.',
      newPstPasscodePlaceholder: 'புதிய PST கடவுச்சொல் (குறைந்தது 6 எழுத்துகள்)',
      updatePstPasscodeBtn: 'PST கடவுச்சொல்லைச் சேமி',
      memberPortalHeadline: 'IYCF உறுப்பினர் உள்நுழைவு',
      memberPortalSub: 'உறுப்பினர்கள் உள்நுழையவும் அல்லது அனைத்து கட்டாய விவரங்களுடன் புதிய உறுப்பினராகப் பதிவு செய்யவும்',
      memberLoginTab: 'உறுப்பினர் உள்நுழைவு',
      memberRegisterTab: 'பதிவு & முழு விவரங்கள்',
      memberMobileLabel: 'கைபேசி எண் *',
      memberPasswordLabel: 'கடவுச்சொல் (குறைந்தது 6 எழுத்துகள்) *',
      memberConfirmPasswordLabel: 'கடவுச்சொல்லை உறுதி செய்க *',
      memberNameLabel: 'முழுப் பெயர் *',
      memberAgeLabel: 'வயது (16–110) *',
      memberMaritalLabel: 'திருமண நிலை *',
      memberProfessionLabel: 'தொழில் / பணி *',
      memberCommitteeRoleLabel: 'குழுப் பொறுப்பு / தன்னார்வலர் *',
      memberJoinedYearLabel: 'இணைந்த ஆண்டு *',
      memberRequiredDetailsNote:
        'உறுப்பினர் பட்டியலில் சேர மற்றும் உறுப்பினர் அணுகல் பெற அனைத்து கட்டாய விவரங்களையும் நிரப்பவும்.',
      memberSignInBtn: 'உறுப்பினராக உள்நுழைக',
      memberRegisterBtn: 'முழு விவரங்களைப் பதிந்து உள்நுழைக',
      memberPortalTitle: 'IYCF உறுப்பினர் தளம்',
      memberPortalBadge: 'சரிபார்க்கப்பட்ட IYCF உறுப்பினர்',
      memberReadOnlyNotice:
        'கீழே உங்கள் உறுப்பினர் பட்டியல் விவரங்களைப் பார்க்கலாம் மற்றும் திருத்தலாம். பள்ளிவாசல் நேரங்கள், பயான் பதிவேற்றம் மற்றும் நிதி நிர்வாகம் Admin-க்கு மட்டுமே.',
      memberMyProfileTitle: 'எனது உறுப்பினர் பட்டியல் விவரங்கள்',
      memberSaveProfileBtn: 'எனது விவரங்களைப் புதுப்பி',
      memberProfileSaved: 'உங்கள் உறுப்பினர் விவரங்கள் புதுப்பிக்கப்பட்டன.',
      memberQuickPrayers: 'தொழுகை நேரம் & அலாரம்',
      memberQuickBayan: 'இமாம் பயான் பார்க்க',
      memberQuickContribute: 'நன்கொடை அளிக்க',
      memberQuickLedger: 'நிதிப் பதிவேடு பார்க்க',
      memberQuickDirectory: 'உறுப்பினர்கள் பட்டியல்',
      publicPortalHeadline: 'பொதுமக்கள் உள்நுழைவு',
      publicPortalSub:
        'தொழுகை நேரம், பயான் காணொளிகள் மற்றும் நன்கொடை ரசீதுகளைப் பெற பொதுமக்கள் உள்நுழையலாம்',
      publicLoginTab: 'பொதுமக்கள் உள்நுழைவு',
      publicRegisterTab: 'புதிய பொதுக் கணக்கு',
      publicContactLabel: 'கைபேசி எண் அல்லது மின்னஞ்சல் *',
      publicContactPlaceholder: '+91 98421... அல்லது மின்னஞ்சல்',
      publicAreaLabel: 'பகுதி / ஊர்',
      publicAreaPlaceholder: 'எ.கா., இந்திரா நகர், பொன்னமராவதி',
      publicSignInBtn: 'பொதுமக்களாக உள்நுழைக',
      publicRegisterBtn: 'பொதுக் கணக்கை உருவாக்குக',
      publicPortalTitle: 'பொதுமக்கள் தளம்',
      publicPortalBadge: 'பொது சமூகப் பார்வையாளர்',
      publicReadOnlyNotice:
        'முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசல் & IYCF தளத்திற்கு நல்வரவு. தினசரி தொழுகை நேரங்கள், பயான் காணொளிகள், நலத்திட்டங்கள் மற்றும் பொது நிதிப் பதிவேட்டைப் பார்க்கலாம்.',
      uploadVideoFileLabel: 'காணொளிக் கோப்பைப் பதிவேற்றவும் (MP4 / WebM / MOV, அதிகபட்சம் 50MB)',
      uploadVideoHint: 'பள்ளிவாசல் சேவையகத்தில் பதிவேற்றவும் அல்லது கீழே MP4 இணைப்பை இடவும்',
      uploadingVideo: 'காணொளி பதிவேற்றப்படுகிறது...',
      videoUploadedBadge: 'காணொளிக் கோப்பு பதிவேற்றப்பட்டது',
      loginGateNotice:
        'முகப்புப் பக்கம், தொழுகை நேரம் & அலாரம், பயான் காணொளிகள் மற்றும் அனைத்து சமூகத் தளங்களையும் பார்க்க Admin, உறுப்பினர் அல்லது பொதுமக்களாக உள்நுழையவும்.',
      demoModeBadge: 'மாதிரி செயலி · மாதிரி தரவு (தற்காலிக நினைவகம்)',
      demoEnterAdminBtn: 'ஒரே கிளிக்கில் Admin மாதிரி உள்நுழைவு',
      demoEnterPstBtn: 'ஒரே கிளிக்கில் PST மாதிரி உள்நுழைவு',
      demoEnterMemberBtn: 'ஒரே கிளிக்கில் உறுப்பினர் உள்நுழைவு (K. தௌஃபீக் அஹமது)',
      demoEnterPublicBtn: 'ஒரே கிளிக்கில் பொதுமக்கள் மாதிரி உள்நுழைவு',
      demoOrDivider: 'அல்லது கீழே விவரங்களைப் பதிவு செய்து உள்நுழையவும்',
      demoResetBtn: 'மாதிரி தரவை மீட்டமை',
      demoResetDone: 'மாதிரி தரவுகள் ஆரம்ப நிலைக்கு மீட்டமைக்கப்பட்டன.',
    },
    footer: {
      quote: '“இஸ்லாமிய விழுமியங்கள், வெளிப்படைத்தன்மை, தர்மம் மற்றும் ஒற்றுமை மூலம் நம் சமூகத்தை இணைத்தல்.”',
    },
    common: {
      loading: 'இஸ்லாமிய இளைஞர் நல நிதி தளம் ஏற்றப்படுகிறது...',
      retry: 'மீண்டும் முயற்சி',
      loadError: 'தகவல்களை ஏற்ற முடியவில்லை.',
    },
    pwa: {
      installApp: 'செயலி நிறுவுக',
      installIos: 'முகப்பில் சேர்',
      iosGuideTitle: 'iPhone / iPad-ல் IYCF மொபைல் செயலியை நிறுவ',
      iosStep1: '1. Safari கீழே உள்ள பகிர் (Share) பொத்தானைத் தட்டவும்.',
      iosStep2: '2. கீழே சென்று "Add to Home Screen" என்பதைத் தேர்ந்தெடுக்கவும்.',
      offlineBanner: 'இணையம் இல்லை — சேமிக்கப்பட்ட தகவல்கள் காட்டப்படுகின்றன.',
      enablePush: 'அறிவிப்பை இயக்கு',
      pushActive: 'புஷ் அறிவிப்பு செயலில்',
      pushDenied: 'அறிவிப்பு தடுக்கப்பட்டது',
    },
    wafath: {
      kicker: 'வஃபாத் & ஜனாஸா அறிவிப்பு',
      arabicVerse: 'إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
      verseSubtitle: 'இன்னா லில்லாஹி வ இன்னா இலைஹி ராஜிஊன்',
      livePushBadge: 'உடனடி சமூக அறிவிப்பு',
      janazahLabel: 'ஜனாஸா தொழுகை',
      burialLabel: 'நல்லடக்க இடம்',
      areaLabel: 'பகுதி / முகவரி',
      ageYears: 'வயது',
      postedBy: 'வெளியிட்டவர்',
      acknowledgeBtn: 'துஆ செய்து மூடு',
      shareWafathBtn: 'செய்தியைப் பகிர்',
      tabLabel: 'வஃபாத் செய்தி',
      adminTitle: 'வஃபாத் (மரண செய்தி) பதிவிட்டு அனைவருக்கும் அனுப்புக',
      adminSub:
        'வஃபாத் செய்தியை வெளியிட்டவுடன் செயலியில் உள்ள அனைத்து உறுப்பினர்கள் மற்றும் பொதுமக்களுக்கும் உடனடி புஷ் அறிவிப்பு செல்லும்.',
      deceasedPlaceholder: 'மறைந்தவரின் முழுப் பெயர்',
      relationPlaceholder: 'தந்தை / கணவர் பெயர் விவரம்',
      agePlaceholder: 'வயது',
      areaPlaceholder: 'பகுதி (எ.கா. இந்திரா நகர், பொன்னமராவதி)',
      janazahDateLabel: 'ஜனாஸா தேதி',
      janazahTimePlaceholder: 'ஜனாஸா நேரம் (எ.கா. அஸருக்குப் பின் · 4:15 PM)',
      burialPlaceholder: 'கப்ரஸ்தான் / அடக்க இடம்',
      notesPlaceholder: 'கூடுதல் ஜனாஸா விவரங்கள் அல்லது துஆ வேண்டுகோள்...',
      postPushBtn: 'வஃபாத் செய்தியை வெளியிட்டு அனைவருக்கும் புஷ் அறிவிப்பு அனுப்பு',
      updatePushBtn: 'மாற்றங்களைச் சேமித்து அறிவிப்பை அனுப்பு',
      cancelEditBtn: 'திருத்தத்தை ரத்து செய்',
      editBtn: 'திருத்து',
      pushOnUpdateLabel: 'சேமிக்கும்போது அனைத்து பயனர்களுக்கும் பாப்-அப் அறிவிப்பை அனுப்பு',
      adminPstOnlyNotice: 'Admin மற்றும் PST பொறுப்பாளர்கள் மட்டுமே வஃபாத் செய்தியைச் சேர்க்க, திருத்த அல்லது நீக்க முடியும்.',
      historyTitle: 'வெளியிடப்பட்ட வஃபாத் அறிவிப்புகள்',
      emptyHistory: 'இன்னும் வஃபாத் அறிவிப்புகள் வெளியிடப்படவில்லை.',
      latestBannerTitle: 'சமீபத்திய வஃபாத் (ஜனாஸா) அறிவிப்பு',
      viewDetails: 'முழு விவரம்',
    },
  },
};

export const TAMIL_PRAYER_NAMES: Record<string, string> = {
  fajr: 'ஃபஜ்ர்',
  dhuhr: 'லுஹர்',
  asr: 'அஸர்',
  maghrib: 'மஃக்ரிப்',
  isha: 'இஷா',
};

export const TAMIL_ROLE_NAMES: Record<string, string> = {
  President: 'தலைவர்',
  Secretary: 'செயலாளர்',
  Trustee: 'அறங்காவலர்',
};

export const TAMIL_ABOUT_CONTENT = {
  intro:
    'பொன்னமராவதி இந்திரா நகர் இஸ்லாமிய இளைஞர் தன்னார்வலர்களால் நிறுவப்பட்ட இஸ்லாமிய இளைஞர் நல நிதி (IYCF), முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசலின் சமூக நல மற்றும் சேவைப் பிரிவாகச் செயல்படுகிறது. மார்க்கக் கல்வி, பள்ளிவாசல் பராமரிப்பு மற்றும் வெளிப்படையான நலத்திட்ட உதவிகளை ஒரே தளத்தில் இணைக்கிறோம்.',
  vision:
    'நபிவழி சேவை, கல்வி மேம்பாடு மற்றும் ஒவ்வொரு ரூபாய்க்கும் வெளிப்படையான கணக்குடன் கூடிய தன்னிறைவு பெற்ற கருணைமிகு முஸ்லிம் சமூகம்.',
  mission:
    'துல்லியமான பள்ளிவாசல் தொழுகை நேரங்களைப் பராமரித்தல், நமது இமாம் அவர்களின் மார்க்க உரைகளைப் பகிர்தல், ஏழைக் குடும்பங்களுக்கு மரியாதையுடன் உதவுதல் மற்றும் அனைத்து வரவு செலவுகளையும் வெளிப்படையாக வெளியிடுதல்.',
  objectives: [
    'கைம்பெண்கள், முதியவர்கள் மற்றும் நலிந்த குடும்பங்களுக்கு மாதாந்திர அத்தியாவசிய உணவுப் பொருட்கள் மற்றும் மருத்துவ உதவி வழங்குதல்.',
    'முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசலில் உளூ வசதிகள் மற்றும் மதரஸா வகுப்பறைகளை மேம்படுத்துதல்.',
    'மாலை நேர குர்ஆன் வகுப்புகள், கல்வி வழிகாட்டல் மற்றும் பள்ளி மாணவர்களுக்கு உதவித்தொகை வழங்குதல்.',
    'நன்கொடையாளர்கள் மற்றும் பொதுமக்கள் அனைவரும் பார்க்கக்கூடிய வகையில் தணிக்கை செய்யப்பட்ட வரவு-செலவுப் பதிவேட்டைப் பராமரித்தல்.',
  ],
  welfareActivities: [
    'மாதாந்திர குடும்ப ரேஷன் & மளிகைப் பொருட்கள் விநியோகம்',
    'ரமலான் இஃப்தார் & ஈதுல் ஃபித்ர் புத்தாடை உதவி',
    'அவசர மருத்துவமனை மற்றும் மருந்து உதவித் திட்டம்',
    'பள்ளிவாசல் பராமரிப்பு, ஒலிபெருக்கி & சுத்தமான குடிநீர் வசதி',
  ],
  futurePlans: [
    'ஜும்மா பள்ளிவாசலுக்கு சூரிய சக்தி (Solar) மின்சாரம் & பேட்டரி காப்பு வசதி',
    'IYCF இளைஞர் சமூக நூலகம் & கணினிப் பயிற்சி அறை',
    'வட்டி இல்லாத அவசரக் கடன் உதவி நிதி (கர்ல் ஹஸன்)',
  ],
};

export const TAMIL_ITEM_TRANSLATIONS: Record<
  string,
  { title?: string; description?: string; category?: string; impactMetric?: string; notes?: string }
> = {
  'bayan-1': {
    title: 'ரகசிய தர்மத்தின் சிறப்பும் சமூக நம்பிக்கையும்',
    category: 'தர்மம் & ஜகாத்',
    description:
      'சிறிய அளவிலான தொடர் சதக்கா எவ்வாறு ஒரு சமூகத்தைப் பாதுகாக்கிறது மற்றும் இளைஞர் நலப்பணிகளில் அமானிதம் (நம்பிக்கை) ஏன் அவசியம் என்பதைப் பற்றிய வெள்ளிக்கிழமை உரை.',
  },
  'bayan-2': {
    title: 'இளைஞர் பண்பாடும் பெற்றோருக்கான மரியாதையும்',
    category: 'இளைஞர் வழிகாட்டல்',
    description:
      'பொன்னமராவதி மாணவர்கள் மற்றும் இளைஞர்கள் ஃபஜ்ர் தொழுகையின் ஒழுங்குடனும் பெற்றோர் சேவையுடனும் வாழ்க்கையை அமைத்துக் கொள்வதற்கான குறு உரை.',
  },
  'bayan-3': {
    title: 'முஆத் இப்னு ஜபல் (ரலி) அவர்களின் சிறப்பும் கல்வியும்',
    category: 'சீரா & வரலாறு',
    description:
      'நம் பள்ளிவாசலுக்குப் பெயர் சூட்டப்பட்ட நபித்தோழர் முஆத் இப்னு ஜபல் (ரலி) அவர்களின் அறிவு, நேர்மை மற்றும் நபிகளார் (ஸல்) கற்றுக்கொடுத்த துஆ பற்றிய சிந்தனைகள்.',
  },
  'bayan-4': {
    title: 'பள்ளிவாசல் தூய்மையும் சுற்றுப்புறப் பாதுகாப்பும்',
    category: 'நற்பண்புகள்',
    description:
      'உளூ செய்யும் இடம், தொழுகை விரிப்புகள் மற்றும் இந்திரா நகர் தெருக்களைத் தூய்மையாகப் பராமரிக்க வலியுறுத்தும் குறுஞ்செய்தி.',
  },
  'proj-wudhu': {
    title: 'உளூ இடம் & RO குடிநீர் விரிவாக்கத் திட்டம்',
    category: 'பள்ளிவாசல் கட்டமைப்பு',
    description:
      '14 புதிய குழாய்கள், வழுக்காத தரைத்தளம் மற்றும் தொழுகையாளிகளுக்கு 250 LPH குளிர்ந்த RO குடிநீர் இயந்திரம் அமைத்தல்.',
  },
  'proj-ration': {
    title: 'கைம்பெண்கள் & முதியோர் மாதாந்திர ரேஷன் உதவி',
    category: 'சமூக நல உதவி',
    description:
      'பொன்னமராவதியில் உள்ள 45 நலிந்த குடும்பங்களுக்கு மாதாந்திர அத்தியாவசிய உணவுப் பொருட்கள் மற்றும் மருந்து உதவி.',
  },
  'proj-library': {
    title: 'இளைஞர் குர்ஆன் & போட்டித் தேர்வு படிப்பகம்',
    category: 'கல்வி & இளைஞர்',
    description:
      'மாணவர்கள் அமைதியாகப் படிக்க மேசைகள், இஸ்லாமிய நூல்கள் மற்றும் போட்டித் தேர்வு வழிகாட்டி நூல்கள் அமைத்தல்.',
  },
  'ach-1': {
    title: 'வருடாந்திர குடும்ப ரேஷன் & தானிய விநியோகம்',
    category: 'சமூக நலன்',
    description:
      'இந்திரா நகர் மற்றும் பொன்னமராவதி சுற்றுவட்டாரத்தில் 125 குடும்பங்களுக்கு 25 கிலோ அரிசி, பருப்பு, எண்ணெய் மற்றும் மளிகைப் பொருட்கள் வழங்கப்பட்டது.',
    impactMetric: '125 குடும்பங்கள் பயனடைந்தன · ₹1,87,500 மதிப்பு',
  },
  'ach-2': {
    title: 'பள்ளிவாசல் முற்றத்தில் கற்கள் பதித்தல் & நிழல் பந்தல்',
    category: 'பள்ளிவாசல் வளர்ச்சி',
    description:
      'ஜும்மா தொழுகையாளிகளின் வசதிக்காகப் பள்ளிவாசல் வெளி முற்றத்தில் வெப்பம் தணிக்கும் தரைத்தளமும் நிழல் மேற்கூரையும் அமைக்கப்பட்டது.',
    impactMetric: '1,400 சதுர அடி சீரமைப்பு · 450+ தொழுகையாளிகள்',
  },
  'ach-3': {
    title: 'மாலை மதரஸா & மாணவர் கல்வி உதவிப் பெட்டகம்',
    category: 'கல்வி',
    description:
      'அரசு மற்றும் உதவி பெறும் பள்ளி மாணவர்கள் 48 பேருக்குப் புத்தகப் பை, எழுதுபொருட்கள் மற்றும் கல்வி உதவித்தொகை வழங்கப்பட்டது.',
    impactMetric: '48 மாணவர்கள் பயன் · 100% நன்கொடை நிதி',
  },
  'ann-1': {
    title: 'ஜும்மா குத்பா & உளூ திட்டப் பணி அறிவிப்பு',
    category: 'பள்ளிவாசல் அறிவிப்பு',
    description:
      'வரும் வெள்ளிக்கிழமை முஆத் இப்னு ஜபல் (ரலி) ஜும்மா பள்ளிவாசலில் குத்பா சரியாக மதியம் 12:45 மணிக்குத் தொடங்கும். புதிய உளூ குழாய் பணி 74% நிதி திரட்டப்பட்டுவிட்டது.',
  },
  'ann-2': {
    title: 'மாதாந்திர ரேஷன் விநியோக அட்டவணை — இந்திரா நகர்',
    category: 'தர்ம உதவி',
    description:
      'ஞாயிற்றுக்கிழமை காலை 9:30 மணிக்கு பள்ளிவாசல் முற்றத்தில் தன்னார்வலர்கள் கூடி மாதாந்திர உணவுப் பொருட்களை விநியோகம் செய்வார்கள்.',
  },
  'ann-3': {
    title: 'வியாழன் மாலை இளைஞர் தஃப்ஸீர் வகுப்பு',
    category: 'கல்வி',
    description:
      'வியாழக்கிழமை இஷா தொழுகைக்குப் பிறகு (இரவு 7:55) அனைத்து இளைஞர்களும் 25 நிமிட தஃப்ஸீர் மற்றும் கலந்துரையாடலில் பங்கேற்க அழைக்கப்படுகிறார்கள்.',
  },
  fajr: { notes: 'அதிகாலைத் தொழுகை · ஒவ்வொரு ஹிஜ்ரி மாதம் 1-ஆம் தேதி இமாமுடன் நேரம் சரிபார்க்கப்படும்' },
  dhuhr: { notes: 'மதியத் தொழுகை · வெள்ளிக்கிழமைகளில் ஜும்மா குத்பா 12:45 மணிக்குத் தொடங்கும்' },
  asr: { notes: 'மாலை ஜமாஅத் தொழுகை' },
  maghrib: { notes: 'சூரிய அஸ்தமனத் தொழுகை · அதானுக்குப் பின் 6 நிமிட இடைவெளி' },
  isha: { notes: 'இரவு ஜமாஅத் · வியாழக்கிழமைகளில் இளைஞர் தஃப்ஸீர் வகுப்பு நடைபெறும்' },
};
