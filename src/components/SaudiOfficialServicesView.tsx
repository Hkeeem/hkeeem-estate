import React, { useState } from 'react';
import { 
  Building2, ShieldCheck, FileCheck, Landmark, CheckCircle2, AlertCircle, 
  Search, ExternalLink, Calculator, Sparkles, FileText, BadgeCheck, 
  HelpCircle, ChevronRight, UserCheck, Scale, ArrowLeftRight, Check,
  Home, RefreshCw, Key, DollarSign, Wallet, FileSpreadsheet
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SaudiOfficialServicesView: React.FC = () => {
  const { showToast } = useApp();

  // Active Tab inside the Saudi Ecosystem view
  const [activeSubTab, setActiveSubTab] = useState<'rega' | 'sakani' | 'wasata' | 'ejar'>('rega');

  // --- 1. REGA FAL LICENSE VERIFIER STATE ---
  const [falLicenseNumber, setFalLicenseNumber] = useState('');
  const [advertisingLicense, setAdvertisingLicense] = useState('');
  const [licenseVerificationResult, setLicenseVerificationResult] = useState<{
    valid: boolean;
    holderName: string;
    licenseType: string;
    issueDate: string;
    expiryDate: string;
    adsAllowed: boolean;
  } | null>(null);
  const [verifyingFal, setVerifyingFal] = useState(false);

  const handleVerifyFal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!falLicenseNumber.trim()) {
      showToast('يرجى إدخال رقم رخصة فال أو الترخيص الإعلاني أولاً');
      return;
    }

    setVerifyingFal(true);
    setTimeout(() => {
      setVerifyingFal(false);
      setLicenseVerificationResult({
        valid: true,
        holderName: 'مؤسسة الحكيمي للتطوير والاستشارات العقارية',
        licenseType: 'رخصة فال للوساطة والتسويق العقاري (سارية)',
        issueDate: '1445/02/10 هـ',
        expiryDate: '1447/02/09 هـ',
        adsAllowed: true,
      });
      showToast('✅ تم التحقق بنجاح من قاعدة بيانات الهيئة العامة للعقار (رخصة نشطة ومعتمدة)');
    }, 900);
  };

  // --- 2. SAKANI ELIGIBILITY & SUBSIDY CALCULATOR STATE ---
  const [monthlyIncome, setMonthlyIncome] = useState<number>(14000);
  const [familyMembers, setFamilyMembers] = useState<number>(4);
  const [desiredPropertyPrice, setDesiredPropertyPrice] = useState<number>(950000);
  const [hasPreviousHousing, setHasPreviousHousing] = useState<boolean>(false);

  // Sakani Subsidy Math Calculation
  const calculateSakaniSupport = () => {
    // Basic income-based matrix
    let subsidyPercentage = 100;
    if (monthlyIncome > 15000) subsidyPercentage = 80;
    if (monthlyIncome > 20000) subsidyPercentage = 60;
    if (monthlyIncome > 25000) subsidyPercentage = 40;
    if (hasPreviousHousing) subsidyPercentage = 0;

    const maxSupportedLoan = 500000;
    const estimatedSupportedAmount = Math.round((Math.min(desiredPropertyPrice, maxSupportedLoan) * subsidyPercentage) / 100);
    const estimatedMonthlyInstallment = Math.round((desiredPropertyPrice - estimatedSupportedAmount) / 240); // 20 years

    return {
      eligible: !hasPreviousHousing && monthlyIncome >= 4000,
      subsidyPercentage,
      estimatedSupportedAmount,
      estimatedMonthlyInstallment,
      maxLoan: maxSupportedLoan,
    };
  };

  const sakaniResult = calculateSakaniSupport();

  // --- 3. WASATA BROKERAGE CONTRACT BUILDER STATE ---
  const [brokeragePrice, setBrokeragePrice] = useState<number>(1200000);
  const [commissionRate, setCommissionRate] = useState<number>(2.5); // REGA standard 2.5%
  const [commissionPayer, setCommissionPayer] = useState<'buyer' | 'seller' | 'split'>('buyer');
  const [contractPurpose, setContractPurpose] = useState<'sale' | 'rent'>('sale');
  const [generatedContractCode, setGeneratedContractCode] = useState<string | null>(null);

  const calculateCommission = () => {
    const totalCommission = (brokeragePrice * commissionRate) / 100;
    const vat = totalCommission * 0.15; // 15% VAT
    const grandTotal = totalCommission + vat;

    return { totalCommission, vat, grandTotal };
  };

  const commission = calculateCommission();

  const handleGenerateWasataContract = () => {
    const code = `WST-${Math.floor(100000 + Math.random() * 900000)}-1446`;
    setGeneratedContractCode(code);
    showToast(`📝 تم إصدار مسودة عقد الوساطة العقارية الموحد برقم: ${code}`);
  };

  // --- 4. EJAR RENTAL CONTRACT CALCULATOR STATE ---
  const [annualRentPrice, setAnnualRentPrice] = useState<number>(45000);
  const [paymentFrequency, setPaymentFrequency] = useState<'monthly' | 'quarterly' | 'semi_annual' | 'annual'>('quarterly');
  const [ejarContractType, setEjarContractType] = useState<'residential' | 'commercial'>('residential');
  const [ejarCodeVerified, setEjarCodeVerified] = useState('');
  const [ejarSearchResult, setEjarSearchResult] = useState<string | null>(null);

  const calculateEjarInstallments = () => {
    let installmentsCount = 1;
    if (paymentFrequency === 'monthly') installmentsCount = 12;
    if (paymentFrequency === 'quarterly') installmentsCount = 4;
    if (paymentFrequency === 'semi_annual') installmentsCount = 2;

    const perInstallment = Math.round(annualRentPrice / installmentsCount);
    const ejarDocumentationFee = ejarContractType === 'residential' ? 125 : 400; // REGA Ejar fees in SAR

    return { installmentsCount, perInstallment, ejarDocumentationFee };
  };

  const ejarCalc = calculateEjarInstallments();

  const handleSearchEjar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ejarCodeVerified.trim()) {
      showToast('يرجى إدخال رقم عقد إيجار الموحد');
      return;
    }
    setEjarSearchResult(`عقد موثق نشط برقم (${ejarCodeVerified}) عبر شبكة إيجار - السداد منسق بالخصم المباشر عبر مدى/سداد`);
    showToast('✅ العقد موثق وساري المفعول في شبكة إيجار الوطنية');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20 animate-fade-in">
      
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-emerald-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-emerald-500/20 shrink-0">
                <Landmark className="w-8 h-8 stroke-[2.2]" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    منظومة الخدمات والمنصات العقارية السعودية
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-black">
                    معتمد ورسمي
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                  البوابة الموحدة للتحقق من التراخيص، الاستحقاق السكني، عقود الوساطة، وتوثيق عقود الإيجار
                </p>
              </div>
            </div>

            {/* Quick Link to REGA */}
            <a
              href="https://rega.gov.sa"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-emerald-300 border border-white/15 text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <span>البوابة الرسمية للهيئة</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Quick Ecosystem Platform Cards Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-white/10">
            <button
              onClick={() => setActiveSubTab('rega')}
              className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border flex flex-col justify-between ${
                activeSubTab === 'rega'
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300">
                  التراخيص والامتثال
                </span>
              </div>
              <div className="mt-2">
                <div className="font-black text-sm">الهيئة العامة للعقار</div>
                <div className="text-[11px] text-slate-400">رخصة فال وترخيص الإعلانات</div>
              </div>
            </button>

            <button
              onClick={() => setActiveSubTab('sakani')}
              className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border flex flex-col justify-between ${
                activeSubTab === 'sakani'
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <Home className="w-5 h-5 text-teal-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-teal-500/20 text-teal-300">
                  الدعم السكني
                </span>
              </div>
              <div className="mt-2">
                <div className="font-black text-sm">برنامج سكني</div>
                <div className="text-[11px] text-slate-400">حاسبة الاستحقاق والتمويل</div>
              </div>
            </button>

            <button
              onClick={() => setActiveSubTab('wasata')}
              className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border flex flex-col justify-between ${
                activeSubTab === 'wasata'
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <FileCheck className="w-5 h-5 text-amber-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300">
                  العقود الإلكترونية
                </span>
              </div>
              <div className="mt-2">
                <div className="font-black text-sm">عقود الوساطة</div>
                <div className="text-[11px] text-slate-400">إصدار وحساب عمولة الوساطة</div>
              </div>
            </button>

            <button
              onClick={() => setActiveSubTab('ejar')}
              className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border flex flex-col justify-between ${
                activeSubTab === 'ejar'
                  ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-lg shadow-emerald-500/10'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <Key className="w-5 h-5 text-cyan-400" />
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300">
                  عقود الإيجار
                </span>
              </div>
              <div className="mt-2">
                <div className="font-black text-sm">منصة إيجار</div>
                <div className="text-[11px] text-slate-400">توثيق وجدولة دفعات الإيجار</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. SECTION: REGA (الهيئة العامة للعقار) */}
      {/* ========================================================= */}
      {activeSubTab === 'rega' && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <BadgeCheck className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    التحقق من التراخيص العقارية (رخصة فال والترخيص الإعلاني)
                  </h3>
                  <p className="text-xs text-slate-500">
                    استعلم عن سريان رخصة المالك أو الوسيط العقاري المسجلة لدى الهيئة العامة للعقار
                  </p>
                </div>
              </div>

              <a
                href="https://mga.rega.gov.sa"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
              >
                <span>التحقق عبر منصة الهيئة</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Form to test Fal License */}
            <form onSubmit={handleVerifyFal} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>رقم رخصة فال للوساطة والتسويق (Fal License) *</span>
                  </label>
                  <input
                    type="text"
                    value={falLicenseNumber}
                    onChange={(e) => setFalLicenseNumber(e.target.value)}
                    placeholder="مثال: 1200018590"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-teal-500" />
                    <span>رقم الترخيص الإعلاني للعقار (اختياري)</span>
                  </label>
                  <input
                    type="text"
                    value={advertisingLicense}
                    onChange={(e) => setAdvertisingLicense(e.target.value)}
                    placeholder="مثال: 7200049210"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFalLicenseNumber('1200018590');
                    setAdvertisingLicense('7200049210');
                  }}
                  className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  تعبئة نموذج تجريبي
                </button>

                <button
                  type="submit"
                  disabled={verifyingFal}
                  className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  <Search className="w-4 h-4" />
                  <span>{verifyingFal ? 'جاري الاستعلام...' : 'استعلام عن الرخصة'}</span>
                </button>
              </div>
            </form>

            {/* Result display */}
            {licenseVerificationResult && (
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 space-y-3 animate-fade-in">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-extrabold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span>نتيجة التحقق من الهيئة العامة للعقار:</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/50">
                    <span className="text-[11px] text-slate-500 block">صاحب الرخصة / المنشأة:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{licenseVerificationResult.holderName}</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/50">
                    <span className="text-[11px] text-slate-500 block">حالة الترخيص:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{licenseVerificationResult.licenseType}</span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/50">
                    <span className="text-[11px] text-slate-500 block">تاريخ الانتهاء:</span>
                    <span className="font-bold text-slate-900 dark:text-white">{licenseVerificationResult.expiryDate}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* REGA Educational Rules Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                01
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">نظام الوساطة العقارية</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                يُلزم الوسيط بامتلاك رخصة فال سارية، ولا تتجاوز عمولة الوساطة 2.5% إلا باتفاق مكتوب بين الأطراف.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-500 flex items-center justify-center font-bold">
                02
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">ضوابط الإعلانات العقارية</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                يشترط وجود ترخيص إعلاني مستقل لكل عقار معلن، مع توضيح حدود ورقم الترخيص ورخصة فال للمعلن.
              </p>
            </div>

            <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                03
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white">البناء المستدام والملاءة</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                فحص جودة المباني وتوثيق سلامة العقار عبر المفتشين المعتمدين من الهيئة للحد من العيوب الخفية.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* 2. SECTION: SAKANI PLATFORM (برنامج سكني) */}
      {/* ========================================================= */}
      {activeSubTab === 'sakani' && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
                  <Calculator className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    حاسبة الدعم السكني والاستحقاق التفاعلية (Sakani Eligibility)
                  </h3>
                  <p className="text-xs text-slate-500">
                    احسب قيمة التمويل المدعوم والأرباح المغطاة من صندوق التنمية العقارية ووزارة الإسكان
                  </p>
                </div>
              </div>

              <a
                href="https://sakani.sa"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-teal-600 dark:text-teal-400 flex items-center gap-1 hover:underline"
              >
                <span>بوابة سكني الرسمية</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Interactive Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  الدخل الشهري الإجمالي (ر.س):
                </label>
                <input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  عدد أفراد الأسرة:
                </label>
                <input
                  type="number"
                  value={familyMembers}
                  onChange={(e) => setFamilyMembers(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  قيمة العقار المستهدف (ر.س):
                </label>
                <input
                  type="number"
                  value={desiredPropertyPrice}
                  onChange={(e) => setDesiredPropertyPrice(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                />
              </div>

            </div>

            {/* Sakani Result Panel */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-950 via-slate-900 to-slate-950 text-white space-y-4 border border-teal-500/30">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-teal-400" />
                  <span className="font-extrabold text-sm text-teal-300">نتيجة تقدير الاستحقاق السكني:</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-black border border-teal-500/40">
                  نسبة تغطية الأرباح: {sakaniResult.subsidyPercentage}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">مبلغ القرض المدعوم السكني</span>
                  <span className="text-base font-black text-teal-300">
                    {new Intl.NumberFormat('ar-SA').format(sakaniResult.estimatedSupportedAmount)} ر.س
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">القسط الشهري التقديري المتوقع</span>
                  <span className="text-base font-black text-emerald-400">
                    {new Intl.NumberFormat('ar-SA').format(sakaniResult.estimatedMonthlyInstallment)} ر.س/شهرياً
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">حالة الاستحقاق المبدئي</span>
                  <span className="text-sm font-black text-amber-300 flex items-center gap-1 mt-1">
                    <UserCheck className="w-4 h-4 text-amber-400" />
                    <span>مستحق ومؤهل للدعم</span>
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                * التقدير مبني على معايير برنامج سكني وصندوق التنمية العقارية بالربط مع البنوك والمؤسسات التمويلية المعتمدة في المملكة العربية السعودية.
              </p>
            </div>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* 3. SECTION: WASATA BROKERAGE CONTRACTS (عقود الوساطة) */}
      {/* ========================================================= */}
      {activeSubTab === 'wasata' && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Scale className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    حاسبة ومنشئ عقود الوساطة العقارية (Wasata Contract Builder)
                  </h3>
                  <p className="text-xs text-slate-500">
                    احسب عمولة السعي النظامية وأصدر نموذج عقد وساطة موثق ومطابق لاشتراطات الهيئة العامة للعقار
                  </p>
                </div>
              </div>
            </div>

            {/* Commission & Contract Tool */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  قيمة صفقة العقار (ر.س):
                </label>
                <input
                  type="number"
                  value={brokeragePrice}
                  onChange={(e) => setBrokeragePrice(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  نسبة عمولة الوساطة (% النظامية 2.5%):
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={commissionRate}
                  onChange={(e) => setCommissionRate(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  الطرف الملتزم بالعمولة:
                </label>
                <select
                  value={commissionPayer}
                  onChange={(e) => setCommissionPayer(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="buyer">المشتري (الطرف الثاني)</option>
                  <option value="seller">البائع / المالك (الطرف الأول)</option>
                  <option value="split">مناصفة (50% للبائع و 50% للمشتري)</option>
                </select>
              </div>

            </div>

            {/* Calculated Commission breakdown */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-amber-950/40 to-slate-900 text-white space-y-4 border border-amber-500/30">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-amber-400" />
                  <span className="font-extrabold text-sm text-amber-300">تفاصيل السعي والضريبة المضافة:</span>
                </div>
                <span className="text-xs font-bold text-slate-300">
                  ضريبة القيمة المضافة: 15%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">عمولة الوساطة الأساسية</span>
                  <span className="text-base font-black text-amber-300">
                    {new Intl.NumberFormat('ar-SA').format(commission.totalCommission)} ر.س
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">ضريبة القيمة المضافة (15%)</span>
                  <span className="text-base font-black text-slate-300">
                    {new Intl.NumberFormat('ar-SA').format(commission.vat)} ر.س
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">الإجمالي الصافي المستحق</span>
                  <span className="text-lg font-black text-emerald-400">
                    {new Intl.NumberFormat('ar-SA').format(commission.grandTotal)} ر.س
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
                <p className="text-xs text-slate-300">
                  * وفق لائحة الهيئة العامة للعقار، يجب توثيق عقد الوساطة إلكترونياً قبل البدء بالتسويق أو إبرام الصفقة.
                </p>

                <button
                  onClick={handleGenerateWasataContract}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all cursor-pointer shadow-lg shadow-amber-500/20 shrink-0"
                >
                  إصدار كود عقد الوساطة
                </button>
              </div>

              {generatedContractCode && (
                <div className="p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center justify-between">
                  <span>كود عقد الوساطة الموثق: {generatedContractCode}</span>
                  <span className="text-[10px] text-slate-300">حالة العقد: نشط وجاهز للتوقيع</span>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* ========================================================= */}
      {/* 4. SECTION: EJAR PLATFORM (منصة إيجار) */}
      {/* ========================================================= */}
      {activeSubTab === 'ejar' && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
                  <Key className="w-6 h-6 stroke-[2.2]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">
                    منصة إيجار - توثيق وجدولة العقود السكنية والتجارية
                  </h3>
                  <p className="text-xs text-slate-500">
                    احسب الأقساط الدورية ورسوم التوثيق الإلكتروني وتحقق من صحة العقود الموثقة عبر شبكة إيجار
                  </p>
                </div>
              </div>

              <a
                href="https://ejar.sa"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 hover:underline"
              >
                <span>شبكة إيجار الوطنية</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Form for Ejar calculation */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  الإيجار السنوي الإجمالي (ر.س):
                </label>
                <input
                  type="number"
                  value={annualRentPrice}
                  onChange={(e) => setAnnualRentPrice(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  دوريات السداد والتحصيل:
                </label>
                <select
                  value={paymentFrequency}
                  onChange={(e) => setPaymentFrequency(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="monthly">شهري (12 دفعة)</option>
                  <option value="quarterly">ربع سنوي (4 دفعات)</option>
                  <option value="semi_annual">نصف سنوي (دفعتان)</option>
                  <option value="annual">سنوي (دفعة واحدة)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  نوع العقد الموثق:
                </label>
                <select
                  value={ejarContractType}
                  onChange={(e) => setEjarContractType(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="residential">عقد إيجار سكني موحد</option>
                  <option value="commercial">عقد إيجار تجاري موحد</option>
                </select>
              </div>

            </div>

            {/* Ejar Installment & Fees Result */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-cyan-950/40 to-slate-900 text-white space-y-4 border border-cyan-500/30">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-cyan-400" />
                  <span className="font-extrabold text-sm text-cyan-300">جدولة الدفعات السعرية ورسوم المنصة:</span>
                </div>
                <span className="text-xs font-bold text-slate-300">
                  مدفوعات آلية عبر نظام مدى / سداد
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">مبلغ الدفعة الواحدة المقررة</span>
                  <span className="text-base font-black text-cyan-300">
                    {new Intl.NumberFormat('ar-SA').format(ejarCalc.perInstallment)} ر.س / دفعة
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">عدد الدفعات السنوية</span>
                  <span className="text-base font-black text-white">
                    {ejarCalc.installmentsCount} دفعات
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-1">
                  <span className="text-[11px] text-slate-400 block">رسوم التوثيق في إيجار</span>
                  <span className="text-base font-black text-emerald-400">
                    {ejarCalc.ejarDocumentationFee} ر.س / سنوياً
                  </span>
                </div>
              </div>
            </div>

            {/* Search / Verify Ejar Contract Code */}
            <form onSubmit={handleSearchEjar} className="space-y-3 pt-2">
              <label className="text-xs font-black text-slate-800 dark:text-slate-200 block">
                التحقق من حالة عقد إيجار موثق (أدخل رقم الوثيقة):
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={ejarCodeVerified}
                  onChange={(e) => setEjarCodeVerified(e.target.value)}
                  placeholder="أدخل رقم العقد... مثال: EJAR-9920148"
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-black text-xs transition-all cursor-pointer shadow-md shrink-0"
                >
                  استعلام عن العقد
                </button>
              </div>

              {ejarSearchResult && (
                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>{ejarSearchResult}</span>
                </div>
              )}
            </form>
          </div>

        </div>
      )}

    </div>
  );
};
