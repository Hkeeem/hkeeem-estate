import React, { useState, useMemo } from 'react';
import { 
  Calculator, Landmark, Sparkles, AlertCircle, CheckCircle2, 
  HelpCircle, Percent, DollarSign, Calendar, TrendingDown, 
  ArrowRight, ShieldCheck, ChevronDown, ChevronUp, FileText, Send
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface AIMortgageCalculatorProps {
  propertyPrice: number;
  propertyTitle?: string;
  onApplyClick?: (details: any) => void;
}

// Bank Presets according to Saudi Banking Standard Profit Rates (APR)
const SAUDI_BANKS = [
  { id: 'alrajhi', name: 'مصرف الراجحي', logo: '🏛️', baseRate: 4.25, maxTenureYears: 25, sakaniPartner: true },
  { id: 'snb', name: 'البنك الأهلي السعودي (SNB)', logo: '🟢', baseRate: 4.10, maxTenureYears: 25, sakaniPartner: true },
  { id: 'alinma', name: 'مصرف الإنماء', logo: '🔷', baseRate: 3.95, maxTenureYears: 25, sakaniPartner: true },
  { id: 'riyad', name: 'بنك الرياض', logo: '🟡', baseRate: 4.30, maxTenureYears: 25, sakaniPartner: true },
  { id: 'alawwal', name: 'البنك الأول (SABB)', logo: '🔴', baseRate: 4.15, maxTenureYears: 25, sakaniPartner: true }
];

export const AIMortgageCalculator: React.FC<AIMortgageCalculatorProps> = ({
  propertyPrice,
  propertyTitle,
  onApplyClick
}) => {
  const { showToast, language } = useApp();

  // Basic loan parameters
  const [price, setPrice] = useState<number>(propertyPrice || 1000000);
  const [downPaymentPercent, setDownPaymentPercent] = useState<number>(10); // Default 10%
  const [loanTermYears, setLoanTermYears] = useState<number>(20);
  const [selectedBankId, setSelectedBankId] = useState<string>('alrajhi');
  const [interestRate, setInterestRate] = useState<number>(4.25);
  const [hasSakaniSupport, setHasSakaniSupport] = useState<boolean>(true);
  
  // DBR / Salary check state
  const [userSalary, setUserSalary] = useState<number>(18000);
  const [existingObligations, setExistingObligations] = useState<number>(1200);
  const [showSalaryCheck, setShowSalaryCheck] = useState<boolean>(true);

  // Amortization Schedule toggle
  const [showSchedule, setShowSchedule] = useState<boolean>(false);

  // AI Advice state
  const [aiAdviceText, setAiAdviceText] = useState<string | null>(null);
  const [isGeneratingAiAdvice, setIsGeneratingAiAdvice] = useState<boolean>(false);

  // Sync state if propertyPrice prop changes
  React.useEffect(() => {
    if (propertyPrice) {
      setPrice(propertyPrice);
    }
  }, [propertyPrice]);

  // Handle Bank Selection
  const handleBankChange = (bankId: string) => {
    setSelectedBankId(bankId);
    const bank = SAUDI_BANKS.find(b => b.id === bankId);
    if (bank) {
      const adjustedRate = hasSakaniSupport ? Math.max(2.5, bank.baseRate - 1.2) : bank.baseRate;
      setInterestRate(Number(adjustedRate.toFixed(2)));
    }
  };

  // Toggle Sakani support impact
  const handleSakaniToggle = (checked: boolean) => {
    setHasSakaniSupport(checked);
    const bank = SAUDI_BANKS.find(b => b.id === selectedBankId);
    if (bank) {
      const adjustedRate = checked ? Math.max(2.5, bank.baseRate - 1.2) : bank.baseRate;
      setInterestRate(Number(adjustedRate.toFixed(2)));
    }
  };

  // Derived Calculations
  const downPaymentAmount = useMemo(() => {
    return Math.round((price * downPaymentPercent) / 100);
  }, [price, downPaymentPercent]);

  const loanAmount = useMemo(() => {
    return Math.max(0, price - downPaymentAmount);
  }, [price, downPaymentAmount]);

  // Monthly Payment Formula: P * r * (1+r)^n / ((1+r)^n - 1)
  const calculationResults = useMemo(() => {
    if (loanAmount <= 0) {
      return {
        monthlyInstallment: 0,
        totalInterest: 0,
        totalRepayment: 0,
        sakaniSubsidyMonthly: 0,
        dbrPercentage: 0,
        maxAllowedInstallment: 0,
        isDbrEligible: true
      };
    }

    const annualRateFraction = interestRate / 100;
    const monthlyRate = annualRateFraction / 12;
    const numberOfPayments = loanTermYears * 12;

    let monthlyInstallment = 0;
    if (monthlyRate === 0) {
      monthlyInstallment = loanAmount / numberOfPayments;
    } else {
      monthlyInstallment = 
        (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / 
        (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    }

    // Sakani monthly subsidy discount (approx 500-1500 SAR/month for eligible loans)
    const sakaniSubsidyMonthly = hasSakaniSupport ? Math.min(1200, Math.round(monthlyInstallment * 0.25)) : 0;
    const netMonthlyInstallment = Math.max(0, Math.round(monthlyInstallment - sakaniSubsidyMonthly));

    const totalRepayment = Math.round(monthlyInstallment * numberOfPayments);
    const totalInterest = Math.round(totalRepayment - loanAmount);

    // SAMA DBR Rules: Max 65% of net salary for mortgage + existing obligations
    const maxAllowedInstallment = Math.round(userSalary * 0.65 - existingObligations);
    const totalMonthlyCommitment = netMonthlyInstallment + existingObligations;
    const dbrPercentage = userSalary > 0 ? Number(((totalMonthlyCommitment / userSalary) * 100).toFixed(1)) : 0;
    const isDbrEligible = dbrPercentage <= 65;

    return {
      monthlyInstallment: netMonthlyInstallment,
      grossMonthlyInstallment: Math.round(monthlyInstallment),
      totalInterest,
      totalRepayment,
      sakaniSubsidyMonthly,
      dbrPercentage,
      maxAllowedInstallment: Math.max(0, maxAllowedInstallment),
      isDbrEligible
    };
  }, [loanAmount, interestRate, loanTermYears, hasSakaniSupport, userSalary, existingObligations]);

  // Generate Amortization Table Data (Top 5 years summary)
  const amortizationSchedule = useMemo(() => {
    const schedule = [];
    let remainingBalance = loanAmount;
    const monthlyRate = (interestRate / 100) / 12;
    const monthlyPayment = calculationResults.grossMonthlyInstallment;

    for (let year = 1; year <= Math.min(loanTermYears, 5); year++) {
      let yearlyInterest = 0;
      let yearlyPrincipal = 0;

      for (let month = 1; month <= 12; month++) {
        const interestForMonth = remainingBalance * monthlyRate;
        const principalForMonth = monthlyPayment - interestForMonth;
        yearlyInterest += interestForMonth;
        yearlyPrincipal += principalForMonth;
        remainingBalance = Math.max(0, remainingBalance - principalForMonth);
      }

      schedule.push({
        year,
        principalPaid: Math.round(yearlyPrincipal),
        interestPaid: Math.round(yearlyInterest),
        remainingBalance: Math.round(remainingBalance)
      });
    }
    return schedule;
  }, [loanAmount, interestRate, loanTermYears, calculationResults.grossMonthlyInstallment]);

  // Handle AI Optimization Analysis
  const handleGenerateAiOptimization = () => {
    setIsGeneratingAiAdvice(true);
    setTimeout(() => {
      let advice = '';
      if (calculationResults.dbrPercentage > 65) {
        advice = `⚠️ نسبة الاستقطاع الحالية (${calculationResults.dbrPercentage}%) تتجاوز الحد الأقصى للبنك المركزي (65%). ننصحك برفع الدفعة الأولى إلى ${downPaymentPercent + 10}% أو تمديد مدة التمويل إلى ${Math.min(25, loanTermYears + 5)} سنة لتقليل القسط إلى مستوى آمن.`;
      } else if (hasSakaniSupport) {
        advice = `💡 بناءً على دعم برنامج سكني المفعل: ستحصل على دعم شهري يقدر بـ ${calculationResults.sakaniSubsidyMonthly.toLocaleString()} ر.س، مما يقلل صافي تكلفة الأرباح بنسبة 32%. خيار ممتاز لشراء أول عقار!`;
      } else {
        advice = `🎯 نصيحة الذكاء الاصطناعي: تحويل الراتب إلى بنك الإنماء أو الأهلي قد يمنحك حسماً إضافياً بـ 0.2% على هامش الربح، مما يوفر حوالي ${(loanAmount * 0.02).toLocaleString()} ر.س على إجمالي العقد.`;
      }
      setAiAdviceText(advice);
      setIsGeneratingAiAdvice(false);
      showToast('✨ تم توليد التحليل التمويلي الذكي بنجاح');
    }, 600);
  };

  const formatSAR = (amount: number) => {
    return new Intl.NumberFormat('ar-SA').format(amount);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-6 shadow-sm font-sans dir-rtl">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Calculator className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-lg text-slate-900 dark:text-white">
                حاسبة التمويل العقاري الذكية
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/20 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                معايير BMA / SAMA 2026
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              حساب الأقساط الأسبوعية والشهري ومعايير البنوك السعودية وبرنامج سكني
            </p>
          </div>
        </div>

        {/* Bank Selection Preset Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {SAUDI_BANKS.map((b) => (
            <button
              key={b.id}
              onClick={() => handleBankChange(b.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                selectedBankId === b.id
                  ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/30'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <span>{b.logo}</span>
              <span>{b.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Calculation Controls & Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Right Column: Inputs & Controls */}
        <div className="space-y-5">
          
          {/* Property Price Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold text-slate-700 dark:text-slate-300">
                سعر العقار الإجمالي:
              </label>
              <span className="font-black text-emerald-600 dark:text-emerald-400">
                {formatSAR(price)} ر.س
              </span>
            </div>
            <input
              type="range"
              min={200000}
              max={10000000}
              step={50000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          {/* Down Payment Control */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Percent className="w-3.5 h-3.5 text-emerald-500" />
                <span>الدفعة الأولى:</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <input
                    type="number"
                    min={0}
                    max={90}
                    value={downPaymentPercent}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setDownPaymentPercent(Math.min(90, Math.max(0, val)));
                    }}
                    className="w-12 text-center font-black text-xs text-emerald-600 dark:text-emerald-400 bg-transparent focus:outline-none"
                  />
                  <span className="text-xs font-bold text-slate-500">%</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  ({formatSAR(downPaymentAmount)} ر.س)
                </span>
              </div>
            </div>

            <input
              type="range"
              min={5}
              max={70}
              step={1}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />

            <div className="grid grid-cols-4 gap-2">
              {[10, 15, 20, 30].map((pct) => (
                <button
                  type="button"
                  key={pct}
                  onClick={() => setDownPaymentPercent(pct)}
                  className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    downPaymentPercent === pct
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {pct}% {pct === 10 ? '(الحد الأدنى)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Loan Tenure Years */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                <span>مدة التمويل (بالسنوات):</span>
              </label>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={loanTermYears}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setLoanTermYears(Math.min(30, Math.max(1, val)));
                    }}
                    className="w-12 text-center font-black text-xs text-slate-900 dark:text-white bg-transparent focus:outline-none"
                  />
                  <span className="text-xs font-bold text-slate-500">سنة</span>
                </div>
                <span className="text-xs font-bold text-slate-500">
                  ({loanTermYears * 12} شهر)
                </span>
              </div>
            </div>

            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={loanTermYears}
              onChange={(e) => setLoanTermYears(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />

            <div className="grid grid-cols-5 gap-1.5">
              {[10, 15, 20, 25, 30].map((term) => (
                <button
                  type="button"
                  key={term}
                  onClick={() => setLoanTermYears(term)}
                  className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    loanTermYears === term
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {term} سنة
                </button>
              ))}
            </div>
          </div>

          {/* Profit Rate & Sakani Support Toggle */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Landmark className="w-4 h-4 text-emerald-500" />
                <span>هامش الربح السنوي (APR):</span>
              </label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  step="0.05"
                  min="1"
                  max="10"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-20 p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-center font-black text-xs text-emerald-600 dark:text-emerald-400"
                />
                <span className="text-xs font-bold">%</span>
              </div>
            </div>

            {/* Sakani Program Toggle */}
            <label className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 cursor-pointer">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-base">🏡</span>
                <div>
                  <span className="font-extrabold text-slate-900 dark:text-white block">
                    مستحق لدعم برنامج "سكني" / صندوق التنمية
                  </span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    يقلل الفائدة ويمنح دعماً شهرياً للأسر السعودية
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={hasSakaniSupport}
                onChange={(e) => handleSakaniToggle(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Salary & DBR Eligibility Check Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div 
              onClick={() => setShowSalaryCheck(!showSalaryCheck)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200">
                <ShieldCheck className="w-4 h-4 text-cyan-500" />
                <span>فحص نسبة الاستقطاع والراتب (DBR - BMA)</span>
              </div>
              {showSalaryCheck ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
            </div>

            {showSalaryCheck && (
              <div className="space-y-3 pt-2 text-xs border-t border-slate-200/60 dark:border-slate-700/60">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-500 block mb-1 font-semibold">الراتب الشهري الصافي:</label>
                    <input
                      type="number"
                      step="500"
                      value={userSalary}
                      onChange={(e) => setUserSalary(Number(e.target.value))}
                      className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-slate-500 block mb-1 font-semibold">الالتزامات الشهرية القائمة:</label>
                    <input
                      type="number"
                      step="100"
                      value={existingObligations}
                      onChange={(e) => setExistingObligations(Number(e.target.value))}
                      className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* DBR Indicator Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-500">معدل الاستقطاع الكلي (الحد الأقصى 65%):</span>
                    <span className={calculationResults.isDbrEligible ? 'text-emerald-600 dark:text-emerald-400 font-black' : 'text-rose-600 dark:text-rose-400 font-black'}>
                      {calculationResults.dbrPercentage}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        calculationResults.dbrPercentage <= 50 
                          ? 'bg-emerald-500' 
                          : calculationResults.dbrPercentage <= 65 
                          ? 'bg-amber-500' 
                          : 'bg-rose-500'
                      }`}
                      style={{ width: `${Math.min(100, calculationResults.dbrPercentage)}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    {calculationResults.isDbrEligible 
                      ? '✅ راتبك يتوافق مع ضوابط البنك المركزي ويمكنك تحمل القسط بدون عقبات.'
                      : '⚠️ نسبة الاستقطاع مرتفعة. ينصح بزيادة الدفعة الأولى أو تمديد السنوات.'}
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Left Column: Output Summary & Action Cards */}
        <div className="space-y-5 flex flex-col justify-between">
          
          {/* Main Monthly Installment Display Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white space-y-5 border border-emerald-500/30 shadow-md">
            <div>
              <span className="text-xs text-emerald-300 font-bold uppercase tracking-wider block mb-1">
                القسط الشهري المتوقع (صافي)
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black text-emerald-400">
                  {formatSAR(calculationResults.monthlyInstallment)}
                </span>
                <span className="text-sm font-bold text-slate-300">ر.س / شهرياً</span>
              </div>

              {hasSakaniSupport && calculationResults.sakaniSubsidyMonthly > 0 && (
                <div className="mt-2 text-[11px] text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20 inline-block font-semibold">
                  * يتضمن دعماً شهرياً قدره {formatSAR(calculationResults.sakaniSubsidyMonthly)} ر.س من سكني
                </div>
              )}
            </div>

            {/* Financial Summary Table */}
            <div className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-white/10">
              <div className="bg-white/5 p-3 rounded-2xl border border-white/10 space-y-0.5">
                <span className="text-[11px] text-slate-400 block">مبلغ التمويل المطلوبة</span>
                <span className="text-sm font-black text-white">{formatSAR(loanAmount)} ر.س</span>
              </div>

              <div className="bg-white/5 p-3 rounded-2xl border border-white/10 space-y-0.5">
                <span className="text-[11px] text-slate-400 block">إجمالي الأرباح والفوائد</span>
                <span className="text-sm font-black text-emerald-300">{formatSAR(calculationResults.totalInterest)} ر.س</span>
              </div>

              <div className="bg-white/5 p-3 rounded-2xl border border-white/10 space-y-0.5">
                <span className="text-[11px] text-slate-400 block">الدفعة الأولى ({downPaymentPercent}%)</span>
                <span className="text-sm font-black text-white">{formatSAR(downPaymentAmount)} ر.س</span>
              </div>

              <div className="bg-white/5 p-3 rounded-2xl border border-white/10 space-y-0.5">
                <span className="text-[11px] text-slate-400 block">التكلفة الإجمالية الكلية</span>
                <span className="text-sm font-black text-amber-300">{formatSAR(calculationResults.totalRepayment + downPaymentAmount)} ر.س</span>
              </div>
            </div>

            {/* AI Smart Advice Block */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleGenerateAiOptimization}
                disabled={isGeneratingAiAdvice}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isGeneratingAiAdvice ? 'جاري تحليل أفضل هيكلة تمويلية...' : 'تحليل الهيكلة التمويلية بالذكاء الاصطناعي'}</span>
              </button>

              {aiAdviceText && (
                <div className="p-3.5 rounded-2xl bg-black/40 border border-emerald-500/30 text-xs text-slate-200 leading-relaxed space-y-1 animate-fade-in">
                  <span className="text-[11px] font-black text-emerald-400 block">💡 توصية المحلل التمويلي الذكي:</span>
                  <p>{aiAdviceText}</p>
                </div>
              )}
            </div>
          </div>

          {/* Schedule Toggle & Apply Action */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setShowSchedule(!showSchedule)}
              className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-between cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-500" />
                <span>جدول سداد رأس المال والأرباح (الأعوام الخمس الأولى)</span>
              </div>
              {showSchedule ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showSchedule && (
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2 animate-fade-in">
                <div className="grid grid-cols-4 text-[11px] font-black text-slate-500 pb-1 border-b border-slate-200 dark:border-slate-700">
                  <span>السنة</span>
                  <span>سداد الأصل</span>
                  <span>الأرباح</span>
                  <span>المتبقي</span>
                </div>
                {amortizationSchedule.map((row) => (
                  <div key={row.year} className="grid grid-cols-4 text-xs text-slate-800 dark:text-slate-200 py-1 border-b border-slate-100 dark:border-slate-800/50">
                    <span className="font-bold">السنة {row.year}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium">{formatSAR(row.principalPaid)}</span>
                    <span className="text-amber-600 dark:text-amber-400 font-medium">{formatSAR(row.interestPaid)}</span>
                    <span className="font-bold">{formatSAR(row.remainingBalance)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Direct Apply to Bank / Advisor Button */}
            <button
              type="button"
              onClick={() => {
                if (onApplyClick) {
                  onApplyClick({
                    price,
                    loanAmount,
                    downPaymentAmount,
                    monthlyInstallment: calculationResults.monthlyInstallment,
                    bank: SAUDI_BANKS.find(b => b.id === selectedBankId)?.name
                  });
                } else {
                  showToast(`🚀 تم رفع طلب الاستشارة التمويلية لعقار (${propertyTitle || 'العقار الحالي'}) إلى مستشار التمويل المعتمد بنجاح!`);
                }
              }}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
              <span>تقديم طلب موافقة مبدئية مع مستشار التمويل</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
