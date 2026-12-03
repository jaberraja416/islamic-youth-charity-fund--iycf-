import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Download,
  FileCheck2,
  Printer,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext.tsx';
import type {
  AuditLogEntry,
  CharityProject,
  Contribution,
  FinancialTransaction,
  OrganizationInfo,
} from '../types.ts';
import { SafeImage } from './SafeImage.tsx';
import {
  Button,
  Card,
  FieldLabel,
  SectionHeader,
  SegmentedTabs,
  SelectInput,
  TextInput,
} from './ui/Primitives.tsx';

interface FinanceAndCharitySectionProps {
  mode: 'contributions' | 'finance';
  onModeChange: (mode: 'contributions' | 'finance') => void;
  organization: OrganizationInfo;
  charityProjects: CharityProject[];
  contributions: Contribution[];
  transactions: FinancialTransaction[];
  auditLogs: AuditLogEntry[];
  preselectedProjectId: string;
  onSubmitContribution: (payload: {
    donorName: string;
    donorPhone: string;
    projectId: string;
    amount: number;
    paymentMethod: 'UPI' | 'Bank Transfer' | 'Cash';
    referenceCode: string;
    note: string;
  }) => Promise<Contribution>;
}

export function FinanceAndCharitySection({
  mode,
  onModeChange,
  organization,
  charityProjects,
  contributions,
  transactions,
  auditLogs,
  preselectedProjectId,
  onSubmitContribution,
}: FinanceAndCharitySectionProps) {
  const { t, loc, lang } = useLanguage();

  // Contribution form state
  const [donorName, setDonorName] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [projectId, setProjectId] = useState(
    preselectedProjectId || charityProjects[0]?.id || 'general'
  );
  const [amount, setAmount] = useState('1000');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Bank Transfer' | 'Cash'>('UPI');
  const [referenceCode, setReferenceCode] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Contribution | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Finance filter state
  const [txFilter, setTxFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [txSearch, setTxSearch] = useState('');
  const [financeTab, setFinanceTab] = useState<'ledger' | 'audit'>('ledger');

  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalExpense = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const availableBalance = totalIncome - totalExpense;
  const totalVerifiedContributions = contributions
    .filter((c) => c.verified)
    .reduce((sum, c) => sum + c.amount, 0);

  const incomeByCategory = transactions
    .filter((tx) => tx.type === 'income')
    .reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {});

  const expenseByCategory = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce<Record<string, number>>((acc, tx) => {
      acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
      return acc;
    }, {});

  const filteredTx = transactions.filter((tx) => {
    if (txFilter !== 'all' && tx.type !== txFilter) return false;
    if (txSearch.trim()) {
      const q = txSearch.toLowerCase();
      return (
        tx.description.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCopyUpi = async () => {
    try {
      await navigator.clipboard.writeText(organization.upiId);
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDonationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const created = await onSubmitContribution({
        donorName: donorName.trim() || 'Anonymous Well-Wisher',
        donorPhone: donorPhone.trim(),
        projectId,
        amount: Number(amount),
        paymentMethod,
        referenceCode: referenceCode.trim(),
        note: note.trim(),
      });
      setReceipt(created);
      setDonorName('');
      setDonorPhone('');
      setReferenceCode('');
      setNote('');
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit contribution.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadCsv = () => {
    const header = [
      'Date',
      'Type',
      'Category',
      'Description',
      'Reference',
      'Amount (INR)',
      'Recorded By',
    ];
    const rows = filteredTx.map((tx) => [
      tx.date,
      tx.type,
      `"${tx.category.replace(/"/g, '""')}"`,
      `"${tx.description.replace(/"/g, '""')}"`,
      tx.reference,
      String(tx.amount),
      `"${tx.recordedBy.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iycf-financial-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getLocalizedProjectTitle = (id: string, fallback: string) => {
    if (id === 'general' && lang === 'ta') return t.finance.generalFund;
    return loc(id, 'title', fallback);
  };

  const parsedAmount = Math.max(10, Number(amount) || 0);
  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    organization.upiId
  )}&pn=${encodeURIComponent(organization.upiPayeeName)}&am=${parsedAmount}&cu=INR`;

  return (
    <div className="space-y-7 sm:space-y-9 pb-8 pt-2">
      <div className="space-y-4">
        <SectionHeader
          as="h1"
          kicker={
            mode === 'contributions' ? t.finance.kickerContributions : t.finance.kickerFinance
          }
          title={mode === 'contributions' ? t.finance.titleContributions : t.finance.titleFinance}
          subtitle={
            mode === 'contributions'
              ? t.finance.subtitleContributions
              : t.finance.subtitleFinance
          }
        />

        <SegmentedTabs<'contributions' | 'finance'>
          fullWidth
          ariaLabel="Transparency and contributions mode"
          activeId={mode}
          onChange={onModeChange}
          items={[
            { id: 'contributions', label: t.finance.tabContributions },
            { id: 'finance', label: t.finance.tabFinance },
          ]}
        />
      </div>

      {mode === 'contributions' ? (
        <div className="space-y-8 sm:space-y-10">
          {/* Ongoing Charity Projects */}
          <section id="projects" className="scroll-mt-16">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2 className="font-serif text-[22px] sm:text-[24px] font-semibold text-[#1C1917]">
                {t.finance.ongoingProjects}
              </h2>
              <p className="text-[13px] sm:text-[14px] font-mono tabular-nums text-[#14532D] font-semibold">
                {t.finance.verifiedLogged}: ₹{totalVerifiedContributions.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-1 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 md:grid md:grid-cols-3">
              {charityProjects.map((proj) => {
                const pct = Math.min(100, Math.round((proj.raisedAmount / proj.targetAmount) * 100));
                const isSelected = projectId === proj.id;
                const projTitle = loc(proj.id, 'title', proj.title);
                const projCategory = loc(proj.id, 'category', proj.category);
                const projDesc = loc(proj.id, 'description', proj.description);

                return (
                  <div
                    key={proj.id}
                    className={`w-[82vw] max-w-[320px] md:w-auto shrink-0 snap-start bg-white rounded-2xl overflow-hidden flex flex-col justify-between border transition-colors ${
                      isSelected ? 'border-[#14532D] ring-1 ring-[#14532D]' : 'border-[#E5DFD3]'
                    }`}
                  >
                    <div>
                      <div className="aspect-[16/10] bg-[#EBE6DF] overflow-hidden">
                        <SafeImage
                          src={proj.imageUrl}
                          alt={projTitle}
                          className="w-full h-full object-cover"
                          fallbackTitle={projTitle}
                        />
                      </div>
                      <div className="p-4 sm:p-5">
                        <p className="text-[13px] text-[#14532D] font-semibold">
                          {projCategory} · {proj.beneficiaries}
                        </p>
                        <h3 className="mt-1.5 font-serif text-[19px] font-semibold text-[#1C1917] leading-snug">
                          {projTitle}
                        </h3>
                        <p className="mt-2 text-[14px] sm:text-[15px] text-[#44403C] leading-relaxed">
                          {projDesc}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 pb-5 pt-2">
                      <div className="flex items-center justify-between text-[13px] font-mono tabular-nums text-[#292524] mb-2">
                        <span>
                          ₹{proj.raisedAmount.toLocaleString('en-IN')} {t.finance.raisedWord}
                        </span>
                        <span>
                          {pct}% {t.finance.ofWord} ₹{proj.targetAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#EBE6DF] overflow-hidden mb-4">
                        <div className="h-full bg-[#14532D]" style={{ width: `${pct}%` }} />
                      </div>
                      <Button
                        variant={isSelected ? 'primary' : 'secondary'}
                        fullWidth
                        onClick={() => setProjectId(proj.id)}
                      >
                        {isSelected ? t.finance.selectedProject : t.finance.selectProject}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Donation Form + UPI Payment Panel */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <Card padding="lg" className="lg:col-span-7">
              <form onSubmit={handleDonationSubmit} className="space-y-5">
                <div>
                  <h2 className="font-serif text-[22px] sm:text-[24px] font-semibold text-[#1C1917]">
                    {t.finance.recordContribution}
                  </h2>
                  <p className="text-[14px] sm:text-[15px] text-[#57534E] mt-1">
                    {t.finance.recordSubtitle}
                  </p>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[14px] text-[#991B1B] font-medium"
                  >
                    {submitError}
                  </div>
                )}

                <div>
                  <FieldLabel htmlFor="contrib-project">{t.finance.charityInitiative}</FieldLabel>
                  <SelectInput
                    id="contrib-project"
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                  >
                    {charityProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {loc(p.id, 'title', p.title)}
                      </option>
                    ))}
                    <option value="general">{t.finance.generalFund}</option>
                  </SelectInput>
                </div>

                <div>
                  <FieldLabel htmlFor="contrib-amount">{t.finance.amountInr}</FieldLabel>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {['500', '1000', '2500', '5000'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setAmount(preset)}
                        className={`min-h-[40px] px-4 py-1.5 text-[13px] font-mono tabular-nums font-semibold rounded-xl border cursor-pointer transition-colors ${
                          amount === preset
                            ? 'bg-[#14532D] text-white border-[#14532D]'
                            : 'bg-[#FBF9F5] text-[#1C1917] border-[#D6CFC2] hover:bg-[#F5F1E8]'
                        }`}
                      >
                        ₹{Number(preset).toLocaleString('en-IN')}
                      </button>
                    ))}
                  </div>
                  <TextInput
                    id="contrib-amount"
                    type="number"
                    min={10}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="font-mono tabular-nums"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="contrib-name">{t.finance.donorNameLabel}</FieldLabel>
                    <TextInput
                      id="contrib-name"
                      type="text"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder={t.finance.donorNamePlaceholder}
                    />
                  </div>
                  <div>
                    <FieldLabel htmlFor="contrib-phone">{t.finance.mobileLabel}</FieldLabel>
                    <TextInput
                      id="contrib-phone"
                      type="tel"
                      value={donorPhone}
                      onChange={(e) => setDonorPhone(e.target.value)}
                      placeholder="+91 98421 XXXXX"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel htmlFor="contrib-method">{t.finance.paymentMethodLabel}</FieldLabel>
                    <SelectInput
                      id="contrib-method"
                      value={paymentMethod}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value as 'UPI' | 'Bank Transfer' | 'Cash')
                      }
                    >
                      <option value="UPI">{t.finance.upiOption}</option>
                      <option value="Bank Transfer">{t.finance.bankOption}</option>
                      <option value="Cash">{t.finance.cashOption}</option>
                    </SelectInput>
                  </div>
                  <div>
                    <FieldLabel htmlFor="contrib-ref">{t.finance.refLabel}</FieldLabel>
                    <TextInput
                      id="contrib-ref"
                      type="text"
                      required
                      value={referenceCode}
                      onChange={(e) => setReferenceCode(e.target.value)}
                      placeholder="e.g., UPI-63201849210"
                      className="font-mono"
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel htmlFor="contrib-note">{t.finance.noteLabel}</FieldLabel>
                  <TextInput
                    id="contrib-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.finance.notePlaceholder}
                  />
                </div>

                <Button type="submit" fullWidth size="lg" disabled={submitting}>
                  {submitting ? t.finance.submittingBtn : t.finance.submitReceiptBtn}
                </Button>
              </form>
            </Card>

            {/* Direct UPI Info Panel */}
            <Card variant="tinted" padding="lg" className="lg:col-span-5 space-y-6">
              <div>
                <p className="text-[12px] uppercase tracking-wider text-[#14532D] font-semibold">
                  {t.finance.directUpiKicker}
                </p>
                <h3 className="mt-1 font-serif text-[22px] font-semibold text-[#1C1917]">
                  {organization.upiPayeeName}
                </h3>
                <p className="mt-1.5 text-[14px] text-[#44403C] leading-relaxed">
                  {t.finance.upiScanNote}
                </p>
              </div>

              <div className="bg-white border border-[#E5DFD3] rounded-xl p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] text-[#57534E] font-medium">{t.finance.officialUpiId}</p>
                  <p className="font-mono text-[15px] font-semibold text-[#1C1917] truncate mt-0.5">
                    {organization.upiId}
                  </p>
                </div>
                <Button variant="outline" onClick={handleCopyUpi}>
                  {copiedUpi ? (
                    <>
                      <Check className="w-4 h-4 text-[#14532D]" aria-hidden="true" />
                      {t.finance.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      {t.finance.copyUpi}
                    </>
                  )}
                </Button>
              </div>

              <a
                href={upiDeepLink}
                className="flex items-center justify-center w-full min-h-[48px] py-3 px-5 text-[15px] font-semibold text-white bg-[#14532D] rounded-xl hover:bg-[#166534] transition-colors"
              >
                {t.finance.openUpiApp} ₹{parsedAmount.toLocaleString('en-IN')}
              </a>

              <div className="text-[13px] text-[#44403C] space-y-1.5 border-t border-[#E5DFD3] pt-4 leading-relaxed">
                <p className="font-semibold text-[#1C1917]">{t.finance.verificationTitle}</p>
                <p>{t.finance.verificationBody}</p>
              </div>
            </Card>
          </section>

          {/* Contribution History & Receipts */}
          <Card padding="none" className="overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-[20px] sm:text-[22px] font-semibold text-[#1C1917]">
                {t.finance.recentHistory}
              </h2>
              <span className="text-[13px] text-[#57534E]">{t.finance.clickReceiptHint}</span>
            </div>

            {/* Mobile interactive tap-list receipts */}
            <div className="md:hidden divide-y divide-[#F1EDE5]">
              {contributions.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setReceipt(c)}
                  className="w-full text-left p-4 space-y-2 hover:bg-[#FBF9F5] active:bg-[#F5F1E8] transition-colors cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="font-mono text-[13px] font-semibold text-[#14532D]">
                        {c.receiptNo}
                      </span>
                      <p className="font-medium text-[15px] text-[#1C1917] mt-0.5">{c.donorName}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <p className="font-mono tabular-nums font-semibold text-[16px] text-[#1C1917]">
                        ₹{c.amount.toLocaleString('en-IN')}
                      </p>
                      <ChevronRight className="w-4 h-4 text-[#A8A29E]" aria-hidden="true" />
                    </div>
                  </div>
                  <p className="text-[13px] text-[#44403C]">
                    {getLocalizedProjectTitle(c.projectId, c.projectTitle)}
                  </p>
                  <div className="flex items-center justify-between text-[12px] text-[#57534E]">
                    <span className="font-mono tabular-nums">
                      {c.date} · {c.paymentMethod}
                    </span>
                    {c.verified ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#14532D]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.finance.verifiedStatus}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#9A3412]">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {t.finance.pendingStatus}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-[14px]">
                <thead className="bg-[#FBF9F5] border-b border-[#E5DFD3] text-[13px] text-[#57534E]">
                  <tr>
                    <th className="py-3.5 px-6 font-semibold">{t.finance.receiptCol}</th>
                    <th className="py-3.5 px-4 font-semibold">{t.finance.donorCol}</th>
                    <th className="py-3.5 px-4 font-semibold">{t.finance.projectCol}</th>
                    <th className="py-3.5 px-4 font-semibold">{t.finance.statusCol}</th>
                    <th className="py-3.5 px-6 font-semibold text-right">{t.finance.amountCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDE5]">
                  {contributions.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FBF9F5]">
                      <td className="py-3.5 px-6">
                        <button
                          type="button"
                          onClick={() => setReceipt(c)}
                          className="font-mono text-[13px] font-semibold text-[#14532D] hover:underline cursor-pointer"
                        >
                          {c.receiptNo}
                        </button>
                        <p className="text-[12px] text-[#78716C] font-mono tabular-nums">{c.date}</p>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#1C1917]">{c.donorName}</td>
                      <td className="py-3.5 px-4 text-[#44403C]">
                        <p>{getLocalizedProjectTitle(c.projectId, c.projectTitle)}</p>
                        <p className="text-[12px] text-[#78716C] font-mono">
                          {c.paymentMethod} · {c.referenceCode}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[13px]">
                        {c.verified ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#14532D]">
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            {t.finance.verifiedStatus}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#9A3412]">
                            <Clock className="w-4 h-4" aria-hidden="true" />
                            {t.finance.pendingStatus}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums font-semibold text-[#1C1917]">
                        ₹{c.amount.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : (
        /* FINANCIAL TRANSPARENCY DASHBOARD */
        <div className="space-y-8 sm:space-y-10">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card padding="md">
              <p className="text-[13px] font-medium text-[#57534E]">{t.finance.totalIncome}</p>
              <p className="mt-2 font-mono tabular-nums text-[30px] font-semibold text-[#14532D]">
                ₹{totalIncome.toLocaleString('en-IN')}
              </p>
              <div className="mt-4 pt-4 border-t border-[#F1EDE5] space-y-2 text-[13px]">
                {Object.entries(incomeByCategory).map(([cat, val]) => (
                  <div key={cat} className="flex justify-between gap-2 text-[#44403C]">
                    <span>{cat}</span>
                    <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                      ₹{val.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card padding="md">
              <p className="text-[13px] font-medium text-[#57534E]">{t.finance.totalExpenses}</p>
              <p className="mt-2 font-mono tabular-nums text-[30px] font-semibold text-[#9A3412]">
                ₹{totalExpense.toLocaleString('en-IN')}
              </p>
              <div className="mt-4 pt-4 border-t border-[#F1EDE5] space-y-2 text-[13px]">
                {Object.entries(expenseByCategory).map(([cat, val]) => (
                  <div key={cat} className="flex justify-between gap-2 text-[#44403C]">
                    <span>{cat}</span>
                    <span className="font-mono tabular-nums font-medium text-[#1C1917]">
                      ₹{val.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card variant="highlight" padding="md" className="flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-medium text-white/85">
                  {t.finance.availableFundBalance}
                </p>
                <p className="mt-2 font-mono tabular-nums text-[32px] font-semibold text-white">
                  ₹{availableBalance.toLocaleString('en-IN')}
                </p>
                <p className="mt-2 text-[14px] text-white/85 leading-relaxed">
                  {t.finance.balanceDesc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-[13px]">
                <span className="text-white/90">{t.finance.auditEntriesLabel}</span>
                <span className="font-mono tabular-nums font-semibold text-white">
                  {auditLogs.length}
                </span>
              </div>
            </Card>
          </div>

          {/* Ledger vs Immutable Audit Trail Tabs */}
          <Card padding="none" className="overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-[#E5DFD3] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <SegmentedTabs<'ledger' | 'audit'>
                ariaLabel="Ledger or audit trail view"
                activeId={financeTab}
                onChange={setFinanceTab}
                items={[
                  { id: 'ledger', label: t.finance.transactionLedgerTab },
                  { id: 'audit', label: `${t.finance.auditTrailTab} (${auditLogs.length})` },
                ]}
              />

              {financeTab === 'ledger' && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 sm:flex-initial min-w-[200px]">
                    <Search
                      className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder={t.finance.filterPlaceholder}
                      aria-label={t.finance.filterPlaceholder}
                      className="w-full min-h-[42px] pl-9 pr-3 py-1.5 text-[14px] bg-[#FBF9F5] border border-[#D6CFC2] rounded-xl focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <SegmentedTabs<'all' | 'income' | 'expense'>
                    ariaLabel="Filter transaction type"
                    activeId={txFilter}
                    onChange={setTxFilter}
                    items={[
                      { id: 'all', label: t.finance.all },
                      { id: 'income', label: t.home.income },
                      { id: 'expense', label: t.home.expense },
                    ]}
                  />
                  <Button variant="secondary" onClick={handleDownloadCsv}>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    {t.finance.downloadCsv}
                  </Button>
                </div>
              )}
            </div>

            {financeTab === 'ledger' ? (
              <>
                {/* Mobile stacked ledger */}
                <div className="md:hidden divide-y divide-[#F1EDE5]">
                  {filteredTx.map((tx) => (
                    <div key={tx.id} className="p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-[15px] text-[#1C1917] leading-snug">
                          {tx.description}
                        </p>
                        <p className="mt-1 text-[13px] text-[#57534E]">
                          {tx.date} · {tx.category}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#78716C] font-mono">
                          {tx.reference} · {tx.recordedBy}
                        </p>
                      </div>
                      <p
                        className={`font-mono tabular-nums text-[15px] font-semibold whitespace-nowrap shrink-0 ${
                          tx.type === 'income' ? 'text-[#14532D]' : 'text-[#9A3412]'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Desktop table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-[14px]">
                    <thead className="bg-[#FBF9F5] border-b border-[#E5DFD3] text-[13px] text-[#57534E]">
                      <tr>
                        <th className="py-3.5 px-6 font-semibold">{t.home.date}</th>
                        <th className="py-3.5 px-4 font-semibold">{t.home.categoryDescription}</th>
                        <th className="py-3.5 px-4 font-semibold">{t.finance.refRecordedCol}</th>
                        <th className="py-3.5 px-4 font-semibold">{t.home.type}</th>
                        <th className="py-3.5 px-6 font-semibold text-right">{t.home.amount}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1EDE5]">
                      {filteredTx.map((tx) => (
                        <tr key={tx.id} className="hover:bg-[#FBF9F5]">
                          <td className="py-3.5 px-6 font-mono tabular-nums text-[13px] text-[#57534E] whitespace-nowrap">
                            {tx.date}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#1C1917]">{tx.description}</p>
                            <p className="text-[13px] text-[#57534E]">{tx.category}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[13px] text-[#57534E]">
                            <span className="font-mono">{tx.reference}</span>
                            <span className="mx-1.5" aria-hidden="true">
                              ·
                            </span>
                            <span>{tx.recordedBy}</span>
                          </td>
                          <td className="py-3.5 px-4 text-[13px] font-semibold">
                            <span
                              className={tx.type === 'income' ? 'text-[#14532D]' : 'text-[#9A3412]'}
                            >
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
              </>
            ) : (
              <div className="divide-y divide-[#F1EDE5]">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-[15px] font-medium text-[#1C1917] flex items-center gap-2">
                        <FileCheck2
                          className="w-4 h-4 text-[#14532D] shrink-0"
                          aria-hidden="true"
                        />
                        {log.summary}
                      </p>
                      <p className="text-[13px] text-[#57534E] mt-1">
                        {t.finance.actorLabel}: {log.actor} · {t.finance.actionLabel}: {log.action}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-[12px] text-[#57534E] shrink-0">
                      {log.timestamp.slice(0, 19).replace('T', ' ')} UTC
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Official Receipt Bottom Sheet */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.finance.receiptTitle}
        >
          <Card
            padding="lg"
            className="max-w-md w-full space-y-5 rounded-t-3xl sm:rounded-2xl animate-sheet-up max-h-[90vh] overflow-y-auto"
          >
            <div className="w-10 h-1.5 bg-[#D6CFC2] rounded-full mx-auto sm:hidden" />
            <div className="border-b border-[#E5DFD3] pb-4">
              <p className="text-[12px] uppercase tracking-wider text-[#14532D] font-semibold">
                {organization.name}
              </p>
              <h3 className="font-serif text-[22px] font-semibold text-[#1C1917] mt-1">
                {t.finance.receiptTitle}
              </h3>
              <p className="text-[13px] text-[#57534E]">{organization.mosqueName}</p>
            </div>

            <dl className="space-y-3 text-[14px]">
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">{t.finance.receiptNo}</dt>
                <dd className="font-mono font-semibold text-[#1C1917]">{receipt.receiptNo}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">{t.home.date}</dt>
                <dd className="font-mono tabular-nums text-[#1C1917]">{receipt.date}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">{t.finance.donorCol}</dt>
                <dd className="font-medium text-[#1C1917]">{receipt.donorName}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">{t.finance.causeLabel}</dt>
                <dd className="font-medium text-[#1C1917] text-right">
                  {getLocalizedProjectTitle(receipt.projectId, receipt.projectTitle)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#57534E]">{t.finance.paymentRefLabel}</dt>
                <dd className="font-mono text-[13px] text-[#1C1917]">
                  {receipt.paymentMethod} · {receipt.referenceCode}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-3 border-t border-[#E5DFD3]">
                <dt className="font-semibold text-[#1C1917]">{t.home.amount}</dt>
                <dd className="font-mono tabular-nums text-[20px] font-semibold text-[#14532D]">
                  ₹{receipt.amount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between gap-4 items-center">
                <dt className="text-[#57534E]">{t.finance.verificationLabel}</dt>
                <dd className="text-[13px] font-semibold">
                  {receipt.verified ? (
                    <span className="text-[#14532D]">{t.finance.verifiedByIycf}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#9A3412]">
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                      {t.finance.pendingAdminVerify}
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <Button variant="secondary" fullWidth onClick={() => window.print()}>
                <Printer className="w-4 h-4" aria-hidden="true" />
                {t.finance.printReceipt}
              </Button>
              <Button variant="primary" fullWidth onClick={() => setReceipt(null)}>
                {t.finance.close}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
