import React, { useState } from 'react';
import { 
  LayoutDashboard, Building2, TrendingUp, Users, ShieldCheck, 
  DollarSign, FileCheck, Landmark, CheckCircle2, AlertTriangle, 
  Search, Filter, Plus, Edit3, Trash2, Eye, Download, ArrowUpRight,
  RefreshCw, BarChart2, Check, Clock, Settings, Bell, Lock, Key
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminDashboardView: React.FC = () => {
  const { properties, setActiveTab, openAddModal, showToast } = useApp();
  
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA').format(val);
  };
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'sold'>('all');
  const [selectedTab, setSelectedTab] = useState<'overview' | 'properties' | 'licenses' | 'transactions'>('overview');

  // Filtered properties for management table
  const displayProperties = properties.filter(p => {
    const matchesSearch = 
      (p.title && p.title.includes(searchTerm)) || 
      (p.city && p.city.includes(searchTerm)) || 
      (p.district && p.district.includes(searchTerm));
    return matchesSearch;
  });

  // Calculate high level stats
  const totalPropertyValue = properties.reduce((sum, p) => sum + p.price, 0);
  const totalCommissionEstimate = properties.reduce((sum, p) => sum + (p.price * 0.025), 0);
  const activeListingsCount = properties.length;
  const verifiedRegaCount = properties.length; // all registered

  const handleExportReport = () => {
    showToast('📊 تم تصدير تقرير لوحة التحكم العقارية الإحصائي (PDF/Excel) بنجاح');
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20 animate-fade-in">
      
      {/* Dashboard Top Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-black shadow-lg shadow-indigo-500/20 shrink-0">
                <LayoutDashboard className="w-8 h-8 stroke-[2.2]" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    لوحة التحكم العقارية الإدارية
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[11px] font-black">
                    نظام الحكيمي الإداري
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 font-medium mt-1">
                  إدارة العروض، التراخيص العقارية، العقول والصفقات، وتحليلات الأداء الشاملة
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleExportReport}
                className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-black transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                <span>تصدير التقرير</span>
              </button>

              <button
                onClick={openAddModal}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة عقار جديد</span>
              </button>
            </div>
          </div>

          {/* Sub Navigation Bar */}
          <div className="flex items-center gap-2 pt-4 border-t border-white/10 overflow-x-auto">
            <button
              onClick={() => setSelectedTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                selectedTab === 'overview'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <BarChart2 className="w-4 h-4 text-indigo-300" />
              <span>نظرة عامة والمؤشرات</span>
            </button>

            <button
              onClick={() => setSelectedTab('properties')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                selectedTab === 'properties'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-400" />
              <span>إدارة العروض والوحدات ({activeListingsCount})</span>
            </button>

            <button
              onClick={() => setSelectedTab('licenses')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                selectedTab === 'licenses'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>امتثال التراخيص (فال وإيجار)</span>
            </button>

            <button
              onClick={() => setSelectedTab('transactions')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                selectedTab === 'transactions'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <FileCheck className="w-4 h-4 text-amber-400" />
              <span>سجل عقود الوساطة والعمولات</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">إجمالي القيمة السوقية للعقارات</span>
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalPropertyValue)}
            </span>
            <span className="text-xs text-slate-400 font-normal mr-1">ر.س</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+12.4% مقارنة بالربع السابق</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">تقدير العمولات والعيّنات 2.5%</span>
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalCommissionEstimate)}
            </span>
            <span className="text-xs text-slate-400 font-normal mr-1">ر.س</span>
          </div>
          <div className="text-[11px] text-slate-400">
            صافي متوقع بعد استقطاع ضريبة 15%
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">العقود والاعتمادات النشطة</span>
            <div className="p-2.5 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {verifiedRegaCount} / {activeListingsCount}
            </span>
            <span className="text-xs text-teal-600 font-bold mr-2">100% موثق</span>
          </div>
          <div className="text-[11px] text-slate-400">
            رخص فال وترخيص إعلاني معتمد من REGA
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-bold">مؤشر نشاط المستخدمين</span>
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              1,420
            </span>
            <span className="text-xs text-amber-600 font-bold mr-1">استفسار هذا الشهر</span>
          </div>
          <div className="text-[11px] text-slate-400">
            تفاعل مباشر عبر الواتساب والمكالمات
          </div>
        </div>

      </div>

      {/* Main Selected Tab Content */}
      {selectedTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Quick System Summary */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                <span>أحدث عقود الوساطة والطلبات المستلمة</span>
              </h3>
              <span className="text-xs text-slate-400 font-bold">تحديث حي</span>
            </div>

            <div className="space-y-3">
              {[
                { title: 'عقد وساطة فيلا مودرن بالنرجس', price: '2,400,000 ر.س', code: 'WST-882194', status: 'موثق إلكترونياً', date: 'منذ 10 دقائق' },
                { title: 'توثيق إيجار شقة فاخرة بحطين', price: '85,000 ر.س/سنوياً', code: 'EJAR-392019', status: 'نشط برقم سداد', date: 'منذ ساعتين' },
                { title: 'طلب تقييم عادل بذكاء Gemini', price: '1,850,000 ر.س', code: 'VAL-102948', status: 'مكتمل', date: 'منذ 4 ساعات' },
              ].map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>كود التوثيق: <strong className="text-indigo-600 dark:text-indigo-400">{item.code}</strong></span>
                      <span>•</span>
                      <span>{item.price}</span>
                    </div>
                  </div>

                  <div className="text-left space-y-1">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[11px] font-black block">
                      {item.status}
                    </span>
                    <span className="text-[10px] text-slate-400 block">{item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick System Status & Rega Status Card */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 border border-indigo-500/30 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-white/10">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              <h3 className="font-black text-base text-white">حالة الربط والامتثال الحكومي</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <span>الهيئة العامة للعقار (REGA):</span>
                <span className="font-black text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>متصل ومفعل</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <span>شبكة منصة إيجار الوطنية:</span>
                <span className="font-black text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>ربط API ساري</span>
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                <span>برنامج سكني للدعم:</span>
                <span className="font-black text-teal-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>حاسبة معتمدة</span>
                </span>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('saudi_services')}
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs transition-all cursor-pointer text-center shadow-lg shadow-indigo-500/20"
            >
              الانتقال لمنظومة الخدمات الحكومية
            </button>
          </div>

        </div>
      )}

      {/* Property Management Table Tab */}
      {selectedTab === 'properties' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <h3 className="font-black text-lg text-slate-900 dark:text-white">
              جدول إدارة العقارات المتاحة والعروض
            </h3>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 absolute right-3 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="بحث في العقارات أو الأحياء..."
                  className="w-full pr-9 pl-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th className="p-3 font-extrabold">العقار</th>
                  <th className="p-3 font-extrabold">النوع / الغرض</th>
                  <th className="p-3 font-extrabold">السعر المطلوب</th>
                  <th className="p-3 font-extrabold">رخصة فال / ترخيص الإعلان</th>
                  <th className="p-3 font-extrabold">الحالة</th>
                  <th className="p-3 font-extrabold text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {displayProperties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <img src={p.images[0]} alt="" className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{p.title}</div>
                          <div className="text-[10px] text-slate-400">{p.city} - {p.district}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                      {p.type === 'villa' ? 'فيلا' : p.type === 'apartment' ? 'شقة' : 'عقار'} / {p.listingType === 'sale' ? 'بيع' : 'إيجار'}
                    </td>

                    <td className="p-3 font-black text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(p.price)} ر.س
                    </td>

                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black">
                        REGA-72000{p.id}
                      </span>
                    </td>

                    <td className="p-3">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-black">
                        متاح للعرض
                      </span>
                    </td>

                    <td className="p-3 text-left">
                      <button
                        onClick={() => showToast(`🔍 تم فتح ملف إدارة العقار: ${p.title}`)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                        title="معاينة وتعديل"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Licenses and Compliance Tab */}
      {selectedTab === 'licenses' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-500" />
              <span>سجل تراخيص المنشأة والوساطة المعتمدة</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">رخصة فال للوساطة والتسويق العقاري</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 text-[10px] font-black">سارية</span>
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white">رقم الرخصة: 1200018590</div>
              <p className="text-xs text-slate-500">تاريخ الانتهاء: 1447/02/09 هـ - صادرة من الهيئة العامة للعقار</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">منصة إيجار - شبكة توثيق العقود</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-600 text-[10px] font-black">مربوط آلياً</span>
              </div>
              <div className="text-base font-black text-slate-900 dark:text-white">عضوية وسيط موثق #EJAR-SA-9018</div>
              <p className="text-xs text-slate-500">إمكانية تحصيل الدفعات وتسجيل المؤجر والمستأجر فورياً</p>
            </div>
          </div>
        </div>
      )}

      {/* Transactions & Wasata Contracts Tab */}
      {selectedTab === 'transactions' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <h3 className="font-black text-lg text-slate-900 dark:text-white flex items-center gap-2">
              <FileCheck className="w-6 h-6 text-amber-500" />
              <span>سجل عقود الوساطة والعمولات المستحقة</span>
            </h3>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold">
            💡 تعتمد جميع عقود الوساطة المسجلة هنا الصيغة الموحدة من الهيئة العامة للعقار وتلتزم بسقف السعي النظامي 2.5%.
          </div>
        </div>
      )}

    </div>
  );
};
