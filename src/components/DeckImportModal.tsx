import React, { useState, useEffect } from 'react';
import { 
  Import, Upload, CheckCircle2, AlertCircle, X, 
  Sparkles, Layers, BookOpen, FileText, ArrowRight, 
  Check, HelpCircle, Eye, ChevronDown, ChevronUp 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { parseDeckFromShareCode, SharedDeckPayload } from '../utils/deckSharing';
import { FlashcardDeck } from '../types';

interface DeckImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCode?: string;
  onImportSuccess?: (importedDeck: FlashcardDeck) => void;
}

export const DeckImportModal: React.FC<DeckImportModalProps> = ({ 
  isOpen, 
  onClose, 
  initialCode = '', 
  onImportSuccess 
}) => {
  const { addDeck, decks, showToast, language } = useApp();

  const [inputCode, setInputCode] = useState(initialCode);
  const [parsedDeck, setParsedDeck] = useState<SharedDeckPayload | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [showCardPreview, setShowCardPreview] = useState(false);

  // Sync initial code if provided
  useEffect(() => {
    if (initialCode) {
      setInputCode(initialCode);
      handleValidate(initialCode);
    }
  }, [initialCode, isOpen]);

  if (!isOpen) return null;

  const handleValidate = (val: string) => {
    setInputCode(val);
    setParseError(null);

    if (!val.trim()) {
      setParsedDeck(null);
      return;
    }

    const payload = parseDeckFromShareCode(val);
    if (payload) {
      setParsedDeck(payload);
      setParseError(null);
    } else {
      setParsedDeck(null);
      setParseError('كود أو رابط الاستيراد غير صالح، يرجى التحقق والتأكد من نسخ الكود بالكامل.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        handleValidate(content);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (!parsedDeck) return;

    // Duplicate title check
    let finalTitle = parsedDeck.title.trim();
    const isDuplicate = decks.some((d) => d.title.trim().toLowerCase() === finalTitle.toLowerCase());
    if (isDuplicate) {
      finalTitle = `${finalTitle} (مستوردة)`;
    }

    const newDeck: FlashcardDeck = {
      id: `deck-imported-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: finalTitle,
      description: parsedDeck.description || 'مجموعة بطاقات تعليمية تم استيرادها بنجاح.',
      category: parsedDeck.category || 'مستوردة',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      cards: parsedDeck.cards.map((c, idx) => ({
        id: `card-imp-${Date.now()}-${idx}`,
        front: c.front,
        back: c.back,
        hint: c.hint || ''
      }))
    };

    addDeck(newDeck);
    showToast(`🎉 تم استيراد مجموعة "${newDeck.title}" بـ ${newDeck.cards.length} بطاقات بنجاح!`);

    if (onImportSuccess) {
      onImportSuccess(newDeck);
    }

    onClose();
    setInputCode('');
    setParsedDeck(null);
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
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20">
              <Import className="w-6 h-6 stroke-[2.5]" />
            </div>

            <div>
              <h3 className="text-lg font-black text-amber-300">
                استيراد مجموعة بطاقات
              </h3>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                أدخل كود المشاركة أو رابط المجموعة المباشر لإضافتها لمكتبتك
              </p>
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-5">
          
          {/* Input Text Area */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-900 dark:text-white flex items-center justify-between">
              <span>الصق كود المشاركة أو الرابط هنا:</span>
              <span className="text-[10px] text-amber-500 font-bold">AQARDECK:...</span>
            </label>

            <textarea
              rows={3}
              value={inputCode}
              onChange={(e) => handleValidate(e.target.value)}
              placeholder="الصق كود المشاركة (مثال: AQARDECK:...) أو رابط الاستيراد المباشر أو صيغة JSON..."
              className="w-full p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-amber-300 text-xs font-mono border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-amber-500 transition-all resize-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Or File Upload Dropzone */}
          <div className="flex items-center gap-3">
            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
            <span className="text-[11px] font-bold text-slate-400">أو رفع ملف مباشرة</span>
            <div className="h-px bg-slate-200 dark:bg-slate-800 flex-1" />
          </div>

          <label className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-amber-500/60 dark:hover:border-amber-500/60 rounded-2xl p-3 flex items-center justify-center gap-2 cursor-pointer transition-all bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 text-xs font-extrabold hover:bg-amber-500/5">
            <Upload className="w-4 h-4 text-amber-500" />
            <span>اختر ملف (.aqardeck.json) من جهازك</span>
            <input
              type="file"
              accept=".json,.aqardeck"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {/* Parse Error Display */}
          {parseError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold flex items-center gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Validated Deck Preview Box */}
          {parsedDeck && (
            <div className="bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-transparent rounded-2xl p-4 border border-amber-500/40 space-y-3 animate-fade-in">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black">
                      جاهز للاستيراد
                    </span>
                    <span className="text-xs font-black text-amber-600 dark:text-amber-400">
                      {parsedDeck.category}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    {parsedDeck.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {parsedDeck.description || 'بدون وصف'}
                  </p>
                </div>

                <div className="text-center px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/30 shrink-0">
                  <div className="text-base font-black text-amber-500">{parsedDeck.cards.length}</div>
                  <div className="text-[10px] font-extrabold text-slate-400">بطاقة</div>
                </div>
              </div>

              {/* Expandable Cards List Preview */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowCardPreview(!showCardPreview)}
                  className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showCardPreview ? 'إخفاء المعاينة التفصيلية للبطاقات' : 'معاينة أسئلة المجموعة قبل الاستيراد'}</span>
                  {showCardPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>

                {showCardPreview && (
                  <div className="mt-2 space-y-2 max-h-48 overflow-y-auto pr-1">
                    {parsedDeck.cards.map((c, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                          <span className="text-amber-500 font-black">{idx + 1}.</span>
                          <span>{c.front}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium border-t border-slate-100 dark:border-slate-800/80 pt-1">
                          الجواب: {c.back}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-extrabold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              إلغاء
            </button>

            <button
              disabled={!parsedDeck}
              onClick={handleConfirmImport}
              className={`flex-1 py-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
                parsedDeck
                  ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 shadow-amber-500/20 hover:scale-[1.02]'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              <span>تأكيد استيراد المجموعة 🚀</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
