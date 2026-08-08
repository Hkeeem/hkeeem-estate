import React, { useState } from 'react';
import { 
  Share2, Copy, Check, Download, Link as LinkIcon, X, 
  Sparkles, Layers, BookOpen, QrCode, ShieldCheck, CheckCircle2 
} from 'lucide-react';
import { FlashcardDeck } from '../types';
import { exportDeckToShareCode, generateDeckShareUrl } from '../utils/deckSharing';
import { useApp } from '../context/AppContext';

interface DeckShareModalProps {
  deck: FlashcardDeck | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DeckShareModal: React.FC<DeckShareModalProps> = ({ deck, isOpen, onClose }) => {
  const { showToast, language } = useApp();

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'code' | 'link' | 'file'>('code');

  if (!isOpen || !deck) return null;

  const shareCode = exportDeckToShareCode(deck);
  const shareUrl = generateDeckShareUrl(shareCode);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(shareCode);
      setCopiedCode(true);
      showToast('📋 تم نسخ كود المشاركة بنجاح إلى الحافظة!');
      setTimeout(() => setCopiedCode(false), 2500);
    } catch (e) {
      showToast('⚠️ يتعذر النسخ التلقائي، يمكنك تحديد الكود ونسخه يدوياً.');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      showToast('🔗 تم نسخ رابط الاستيراد المباشر بنجاح!');
      setTimeout(() => setCopiedLink(false), 2500);
    } catch (e) {
      showToast('⚠️ يتعذر نسخ الرابط تلقائياً.');
    }
  };

  const handleDownloadJson = () => {
    try {
      const cleanData = {
        title: deck.title,
        description: deck.description,
        category: deck.category,
        createdAt: deck.createdAt,
        cards: deck.cards
      };
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(cleanData, null, 2));
      const downloadAnchor = document.createElement('a');
      const filename = `deck-${deck.title.replace(/\s+/g, '_')}.aqardeck.json`;
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', filename);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast(`💾 تم تحميل ملف المجموعة: "${filename}"`);
    } catch (e) {
      showToast('⚠️ حدث خطأ أثناء تحميل الملف.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full border border-amber-500/30 shadow-2xl overflow-hidden space-y-0 relative">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950 p-6 text-white border-b border-amber-500/30 relative">
          <button
            onClick={onClose}
            className="absolute left-4 top-4 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/10">
              <Share2 className="w-6 h-6" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-amber-300">
                  مشاركة مجموعة البطاقات
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black border border-amber-500/30">
                  {deck.cards.length} بطاقات
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium truncate max-w-xs mt-0.5">
                "{deck.title}"
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Deck Summary Badge */}
          <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold">
              <Layers className="w-4 h-4 text-amber-500" />
              <span>التصنيف: <strong className="text-amber-600 dark:text-amber-400">{deck.category}</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-sky-500" />
              <span>جاهزة للاستيراد الفوري</span>
            </div>
          </div>

          {/* Navigation Tabs (Code / Link / File) */}
          <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-black">
            <button
              onClick={() => setActiveTab('code')}
              className={`py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'code'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>كود الاستيراد</span>
            </button>

            <button
              onClick={() => setActiveTab('link')}
              className={`py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'link'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>رابط مباشر</span>
            </button>

            <button
              onClick={() => setActiveTab('file')}
              className={`py-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                activeTab === 'file'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل ملف</span>
            </button>
          </div>

          {/* TAB 1: CODE */}
          {activeTab === 'code' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-900 dark:text-white flex items-center justify-between">
                  <span>كود المشاركة الموحد:</span>
                  <span className="text-[10px] text-amber-500 font-bold">انسخ الكود وأرسله لزملائك</span>
                </label>
                
                <div className="relative">
                  <textarea
                    readOnly
                    rows={3}
                    value={shareCode}
                    className="w-full p-3 rounded-2xl bg-slate-900 text-amber-300 font-mono text-[11px] leading-relaxed border border-amber-500/30 focus:outline-none resize-none break-all"
                  />
                </div>
              </div>

              <button
                onClick={handleCopyCode}
                className={`w-full py-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                  copiedCode
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                    : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-amber-500/20 hover:scale-[1.01]'
                }`}
              >
                {copiedCode ? <Check className="w-4 h-4 stroke-[3]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedCode ? 'تم نسخ كود المشاركة!' : 'نسخ كود المشاركة'}</span>
              </button>
            </div>
          )}

          {/* TAB 2: LINK */}
          {activeTab === 'link' && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-900 dark:text-white flex items-center justify-between">
                  <span>رابط الاستيراد المباشر:</span>
                  <span className="text-[10px] text-sky-500 font-bold">يفتح التطبيق ويستورد بضغطة زر</span>
                </label>
                
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  className="w-full p-3 rounded-2xl bg-slate-900 text-sky-300 font-mono text-[11px] border border-sky-500/30 focus:outline-none truncate"
                />
              </div>

              <button
                onClick={handleCopyLink}
                className={`w-full py-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                  copiedLink
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                    : 'bg-sky-600 hover:bg-sky-500 text-white shadow-sky-600/20 hover:scale-[1.01]'
                }`}
              >
                {copiedLink ? <Check className="w-4 h-4 stroke-[3]" /> : <LinkIcon className="w-4 h-4" />}
                <span>{copiedLink ? 'تم نسخ الرابط المباشر!' : 'نسخ رابط الاستيراد المباشر'}</span>
              </button>
            </div>
          )}

          {/* TAB 3: FILE EXPORT */}
          {activeTab === 'file' && (
            <div className="space-y-3 text-center py-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-500 border border-amber-500/30 flex items-center justify-center mx-auto">
                <Download className="w-7 h-7" />
              </div>
              
              <div className="space-y-1">
                <h4 className="text-sm font-black text-slate-900 dark:text-white">
                  تصدير المجموعة كملف JSON
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                  يمكنك حفظ هذه المجموعة كملف واستيراده لاحقاً في أي جهاز أو مشاركته كملف مرفق.
                </p>
              </div>

              <button
                onClick={handleDownloadJson}
                className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-black text-xs border border-amber-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:scale-[1.01]"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>تحميل ملف (.aqardeck.json)</span>
              </button>
            </div>
          )}

          {/* Footer Safety Note */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>تشفير آمن للبيانات</span>
            </span>
            <span>عقار تراك • AQAR TRACK</span>
          </div>

        </div>

      </div>
    </div>
  );
};
