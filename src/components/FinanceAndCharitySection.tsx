import { useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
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
    const header = ['Date', 'Type', 'Category', 'Description', 'Reference', 'Amount (INR)', 'Recorded By'];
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
    <div className="space-y-10 pb-16 pt-8">
      {/* Header + Sub-module Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E7E2D8] pb-8">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#78350F] font-medium">
            {mode === 'contributions'
              ? t.finance.kickerContributions
              : t.finance.kickerFinance}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1">
            {mode === 'contributions' ? t.finance.titleContributions : t.finance.titleFinance}
          </h1>
          <p className="mt-2 text-base text-[#57534E] max-w-2xl">
            {mode === 'contributions'
              ? t.finance.subtitleContributions
              : t.finance.subtitleFinance}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1EDE5] rounded-lg shrink-0 self-start md:self-auto">
          <button
            type="button"
            onClick={() => onModeChange('contributions')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'contributions'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {t.finance.tabContributions}
          </button>
          <button
            type="button"
            onClick={() => onModeChange('finance')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'finance'
                ? 'bg-white text-[#1C1917] shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {t.finance.tabFinance}
          </button>
        </div>
      </div>

      {mode === 'contributions' ? (
        <div className="space-y-12">
          {/* Ongoing Charity Projects */}
          <section>
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
              <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                {t.finance.ongoingProjects}
              </h2>
              <p className="text-sm font-mono tabular-nums text-[#14532D] font-semibold">
                {t.finance.verifiedLogged}: ₹{totalVerifiedContributions.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {charityProjects.map((proj) => {
                const pct = Math.min(100, Math.round((proj.raisedAmount / proj.targetAmount) * 100));
                const isSelected = projectId === proj.id;
                const projTitle = loc(proj.id, 'title', proj.title);
                const projCategory = loc(proj.id, 'category', proj.category);
                const projDesc = loc(proj.id, 'description', proj.description);

                return (
                  <div
                    key={proj.id}
                    className={`bg-white rounded-xl overflow-hidden flex flex-col justify-between border transition-colors ${
                      isSelected ? 'border-[#14532D] ring-1 ring-[#14532D]' : 'border-[#E7E2D8]'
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
                      <div className="p-5">
                        <p className="text-xs text-[#14532D] font-medium">
                          {projCategory} · {proj.beneficiaries}
                        </p>
                        <h3 className="mt-1.5 font-serif text-lg font-semibold text-[#1C1917]">
                          {projTitle}
                        </h3>
                        <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                          {projDesc}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2">
                      <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#44403C] mb-1.5">
                        <span>
                          ₹{proj.raisedAmount.toLocaleString('en-IN')} {t.finance.raisedWord}
                        </span>
                        <span>
                          {pct}% {t.finance.ofWord} ₹{proj.targetAmount.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EBE6DF] overflow-hidden mb-4">
                        <div className="h-full bg-[#14532D]" style={{ width: `${pct}%` }} />
                      </div>
                      <button
                        type="button"
                        onClick={() => setProjectId(proj.id)}
                        className={`w-full py-2 px-4 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#14532D] text-white'
                            : 'bg-[#F7F4EE] text-[#1C1917] border border-[#E7E2D8] hover:bg-[#EBE6DF]'
                        }`}
                      >
                        {isSelected ? t.finance.selectedProject : t.finance.selectProject}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Donation Form + UPI Payment Panel */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleDonationSubmit}
              className="lg:col-span-7 bg-white border border-[#E7E2D8] rounded-xl p-6 sm:p-8 space-y-5"
            >
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                  {t.finance.recordContribution}
                </h2>
                <p className="text-sm text-[#57534E] mt-1">
                  {t.finance.recordSubtitle}
                </p>
              </div>

              {submitError && (
                <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {submitError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  {t.finance.charityInitiative}
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                >
                  {charityProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {loc(p.id, 'title', p.title)}
                    </option>
                  ))}
                  <option value="general">{t.finance.generalFund}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  {t.finance.amountInr}
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {['500', '1000', '2500', '5000'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset)}
                      className={`px-3.5 py-1.5 text-xs font-mono tabular-nums rounded-md border cursor-pointer ${
                        amount === preset
                          ? 'bg-[#14532D] text-white border-[#14532D]'
                          : 'bg-[#FBF9F5] text-[#1C1917] border-[#E7E2D8]'
                      }`}
                    >
                      ₹{Number(preset).toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={10}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.finance.donorNameLabel}
                  </label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder={t.finance.donorNamePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.finance.mobileLabel}
                  </label>
                  <input
                    type="tel"
                    value={donorPhone}
                    onChange={(e) => setDonorPhone(e.target.value)}
                    placeholder="+91 98421 XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.finance.paymentMethodLabel}
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as 'UPI' | 'Bank Transfer' | 'Cash')
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                  >
                    <option value="UPI">{t.finance.upiOption}</option>
                    <option value="Bank Transfer">{t.finance.bankOption}</option>
                    <option value="Cash">{t.finance.cashOption}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                    {t.finance.refLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    placeholder="e.g., UPI-63201849210"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#44403C] mb-1.5">
                  {t.finance.noteLabel}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t.finance.notePlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? t.finance.submittingBtn : t.finance.submitReceiptBtn}
              </button>
            </form>

            {/* Direct UPI Info Panel */}
            <div className="lg:col-span-5 bg-[#F7F4EE] border border-[#E7E2D8] rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold">
                  {t.finance.directUpiKicker}
                </p>
                <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                  {organization.upiPayeeName}
                </h3>
                <p className="mt-1 text-xs text-[#57534E]">
                  {t.finance.upiScanNote}
                </p>
              </div>

              <div className="bg-white border border-[#E7E2D8] rounded-lg p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[#78716C]">{t.finance.officialUpiId}</p>
                  <p className="font-mono text-sm font-semibold text-[#1C1917] truncate">
                    {organization.upiId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1C1917] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EBE6DF] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#14532D]" />
                      {t.finance.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      {t.finance.copyUpi}
                    </>
                  )}
                </button>
              </div>

              <a
                href={upiDeepLink}
                className="block w-full text-center py-2.5 px-4 text-sm font-semibold text-[#14532D] bg-white border border-[#14532D] rounded-lg hover:bg-[#14532D]/5 transition-colors"
              >
                {t.finance.openUpiApp} ₹{parsedAmount.toLocaleString('en-IN')}
              </a>

              <div className="text-xs text-[#57534E] space-y-1.5 border-t border-[#E7E2D8] pt-4">
                <p className="font-semibold text-[#1C1917]">{t.finance.verificationTitle}</p>
                <p>{t.finance.verificationBody}</p>
              </div>
            </div>
          </section>

          {/* Contribution History & Receipts */}
          <section className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E7E2D8] flex flex-wrap items-center justify-between gap-4">
              <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                {t.finance.recentHistory}
              </h2>
              <span className="text-xs text-[#57534E]">{t.finance.clickReceiptHint}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FBF9F5] border-b border-[#E7E2D8] text-xs text-[#57534E]">
                  <tr>
                    <th className="py-3.5 px-6 font-medium">{t.finance.receiptCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.finance.donorCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.finance.projectCol}</th>
                    <th className="py-3.5 px-4 font-medium">{t.finance.statusCol}</th>
                    <th className="py-3.5 px-6 font-medium text-right">{t.finance.amountCol}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EDE5]">
                  {contributions.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FBF9F5]">
                      <td className="py-3.5 px-6">
                        <button
                          type="button"
                          onClick={() => setReceipt(c)}
                          className="font-mono text-xs font-medium text-[#14532D] hover:underline cursor-pointer"
                        >
                          {c.receiptNo}
                        </button>
                        <p className="text-xs text-[#78716C] font-mono tabular-nums">{c.date}</p>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#1C1917]">{c.donorName}</td>
                      <td className="py-3.5 px-4 text-[#57534E]">
                        <p>{getLocalizedProjectTitle(c.projectId, c.projectTitle)}</p>
                        <p className="text-xs text-[#78716C] font-mono">
                          {c.paymentMethod} · {c.referenceCode}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs">
                        {c.verified ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#14532D]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            {t.finance.verifiedStatus}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#9A3412]">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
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
          </section>
        </div>
      ) : (
        /* FINANCIAL TRANSPARENCY DASHBOARD */
        <div className="space-y-10">
          {/* Top Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E7E2D8] rounded-xl p-6">
              <p className="text-xs font-medium text-[#57534E]">{t.finance.totalIncome}</p>
              <p className="mt-2 font-mono tabular-nums text-3xl font-semibold text-[#14532D]">
                ₹{totalIncome.toLocaleString('en-IN')}
              </p>
              <div className="mt-4 pt-4 border-t border-[#F1EDE5] space-y-1.5 text-xs">
                {Object.entries(incomeByCategory).map(([cat, val]) => (
                  <div key={cat} className="flex justify-between text-[#57534E]">
                    <span>{cat}</span>
                    <span className="font-mono tabular-nums text-[#1C1917]">
                      ₹{val.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#E7E2D8] rounded-xl p-6">
              <p className="text-xs font-medium text-[#57534E]">{t.finance.totalExpenses}</p>
              <p className="mt-2 font-mono tabular-nums text-3xl font-semibold text-[#9A3412]">
                ₹{totalExpense.toLocaleString('en-IN')}
              </p>
              <div className="mt-4 pt-4 border-t border-[#F1EDE5] space-y-1.5 text-xs">
                {Object.entries(expenseByCategory).map(([cat, val]) => (
                  <div key={cat} className="flex justify-between text-[#57534E]">
                    <span>{cat}</span>
                    <span className="font-mono tabular-nums text-[#1C1917]">
                      ₹{val.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#14532D] text-white rounded-xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-white/80">{t.finance.availableFundBalance}</p>
                <p className="mt-2 font-mono tabular-nums text-3xl font-semibold">
                  ₹{availableBalance.toLocaleString('en-IN')}
                </p>
                <p className="mt-2 text-xs text-white/80 leading-relaxed">
                  {t.finance.balanceDesc}
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-xs">
                <span>{t.finance.auditEntriesLabel}</span>
                <span className="font-mono tabular-nums font-semibold">{auditLogs.length}</span>
              </div>
            </div>
          </div>

          {/* Ledger vs Immutable Audit Trail Tabs */}
          <div className="bg-white border border-[#E7E2D8] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E7E2D8] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 bg-[#F1EDE5] rounded-lg">
                <button
                  type="button"
                  onClick={() => setFinanceTab('ledger')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    financeTab === 'ledger'
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.finance.transactionLedgerTab}
                </button>
                <button
                  type="button"
                  onClick={() => setFinanceTab('audit')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap shrink-0 ${
                    financeTab === 'audit'
                      ? 'bg-white text-[#1C1917] shadow-sm'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                  }`}
                >
                  {t.finance.auditTrailTab} ({auditLogs.length})
                </button>
              </div>

              {financeTab === 'ledger' && (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={txSearch}
                      onChange={(e) => setTxSearch(e.target.value)}
                      placeholder={t.finance.filterPlaceholder}
                      className="pl-8 pr-3 py-1.5 text-xs bg-[#FBF9F5] border border-[#E7E2D8] rounded-lg focus:outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-[#F1EDE5] rounded-lg">
                    {(['all', 'income', 'expense'] as const).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setTxFilter(kind)}
                        className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer whitespace-nowrap shrink-0 ${
                          txFilter === kind ? 'bg-white text-[#1C1917]' : 'text-[#57534E]'
                        }`}
                      >
                        {kind === 'all'
                          ? t.finance.all
                          : kind === 'income'
                            ? t.home.income
                            : t.home.expense}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1C1917] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EBE6DF] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.finance.downloadCsv}
                  </button>
                </div>
              )}
            </div>

            {financeTab === 'ledger' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FBF9F5] border-b border-[#E7E2D8] text-xs text-[#57534E]">
                    <tr>
                      <th className="py-3.5 px-6 font-medium">{t.home.date}</th>
                      <th className="py-3.5 px-4 font-medium">{t.home.categoryDescription}</th>
                      <th className="py-3.5 px-4 font-medium">{t.finance.refRecordedCol}</th>
                      <th className="py-3.5 px-4 font-medium">{t.home.type}</th>
                      <th className="py-3.5 px-6 font-medium text-right">{t.home.amount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EDE5]">
                    {filteredTx.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#FBF9F5]">
                        <td className="py-3.5 px-6 font-mono tabular-nums text-xs text-[#57534E] whitespace-nowrap">
                          {tx.date}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-[#1C1917]">{tx.description}</p>
                          <p className="text-xs text-[#78716C]">{tx.category}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#57534E]">
                          <span className="font-mono">{tx.reference}</span>
                          <span className="mx-1.5" aria-hidden="true">·</span>
                          <span>{tx.recordedBy}</span>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium">
                          <span className={tx.type === 'income' ? 'text-[#14532D]' : 'text-[#9A3412]'}>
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
            ) : (
              <div className="divide-y divide-[#F1EDE5]">
                {auditLogs.map((log) => (
                  <div key={log.id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-[#1C1917] flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
                        {log.summary}
                      </p>
                      <p className="text-xs text-[#78716C] mt-1">
                        {t.finance.actorLabel}: {log.actor} · {t.finance.actionLabel}: {log.action}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-[#57534E] shrink-0">
                      {log.timestamp.slice(0, 19).replace('T', ' ')} UTC
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Official Receipt Modal */}
      {receipt && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={t.finance.receiptTitle}
        >
          <div className="bg-white border border-[#E7E2D8] rounded-xl max-w-md w-full p-6 sm:p-8 space-y-5">
            <div className="border-b border-[#E7E2D8] pb-4">
              <p className="text-xs uppercase tracking-widest text-[#14532D] font-semibold">
                {organization.name}
              </p>
              <h3 className="font-serif text-xl font-semibold text-[#1C1917] mt-1">
                {t.finance.receiptTitle}
              </h3>
              <p className="text-xs text-[#57534E]">{organization.mosqueName}</p>
            </div>

            <dl className="space-y-2.5 text-sm">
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
                <dd className="font-mono text-xs text-[#1C1917]">
                  {receipt.paymentMethod} · {receipt.referenceCode}
                </dd>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-[#E7E2D8]">
                <dt className="font-semibold text-[#1C1917]">{t.home.amount}</dt>
                <dd className="font-mono tabular-nums text-lg font-semibold text-[#14532D]">
                  ₹{receipt.amount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between gap-4 items-center">
                <dt className="text-[#57534E]">{t.finance.verificationLabel}</dt>
                <dd className="text-xs font-medium">
                  {receipt.verified ? (
                    <span className="text-[#14532D]">{t.finance.verifiedByIycf}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#9A3412]">
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      {t.finance.pendingAdminVerify}
                    </span>
                  )}
                </dd>
              </div>
            </dl>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#1C1917] bg-[#F7F4EE] border border-[#E7E2D8] rounded-lg hover:bg-[#EBE6DF] cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                {t.finance.printReceipt}
              </button>
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#14532D] rounded-lg hover:bg-[#166534] cursor-pointer"
              >
                {t.finance.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
