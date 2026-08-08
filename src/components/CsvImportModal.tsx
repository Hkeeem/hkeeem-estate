import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, Upload, Download, CheckCircle2, AlertCircle, X, 
  Eye, Layers, HelpCircle, FileText, Plus, Sparkles, ChevronDown, ChevronUp, Check 
} from 'lucide-react';
import { parseCsvToCards, downloadSampleCsv, ParsedCsvCard } from '../utils/csvParser';
import { Flashcard, FlashcardDeck } from '../types';
import { useApp } from '../context/AppContext';

interface CsvImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** If provided, user is currently building/editing a deck and can append cards to it */
  currentDeckTitle?: string;
  /** Callback when user imports cards directly into the active builder */
  onImportToCurrentDeck?: (cards: Flashcard[]) => void;
}

export const CsvImportModal: React.FC<CsvImportModalProps> = ({
  isOpen,
  onClose,
  currentDeckTitle,
  onImportToCurrentDeck,
}) => {
  const { addDeck, decks, showToast } = useApp();

  const [rawInput, setRawInput] = useState('');
  const [parsedCards, setParsedCards] = useState<ParsedCsvCard[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [headerDetected, setHeaderDetected] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  // New deck creation form fields if user imports as a new deck
  const [importMode, setImportMode] = useState<'current' | 'new'>(
    currentDeckTitle ? 'current' : 'new'
  );
  const [newDeckTitle, setNewDeckTitle] = useState('مجموعة مستوردة من CSV');
  const [newDeckCategory, setNewDeckCategory] = useState('عقارات وتقييم');

  useEffect(() => {
    if (isOpen) {
      setImportMode(currentDeckTitle ? 'current' : 'new');
    }
  }, [isOpen, currentDeckTitle]);

  if (!isOpen) return null;

  const handleTextChange = (val: string) => {
    setRawInput(val);
    setParseError(null);

    if (!val.trim()) {
      setParsedCards([]);
      return;
    }

    const { cards, headerDetected: isHeader, error } = parseCsvToCards(val);
    if (error) {
      setParseError(error);
      setParsedCards([]);
    } else {
      setParsedCards(cards);
      setHeaderDetected(isHeader);
      setParseError(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Default title from file name
    const fileNameWithoutExt = file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
    if (fileNameWithoutExt && importMode === 'new') {
      setNewDeckTitle(`مجموعة ${fileNameWithoutExt}`);
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        handleTextChange(content);
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleConfirmImport = () => {
    if (parsedCards.length === 0) return;

    const formattedCards: Flashcard[] = parsedCards.map((c, idx) => ({
      id: `card-csv-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 5)}`,
      front: c.front,
      back: c.back,
      hint: c.hint,
    }));

    if (importMode === 'current' && onImportToCurrentDeck) {
      onImportToCurrentDeck(formattedCards);
      showToast(`⚡ تم استيراد ${formattedCards.length} بطاقة مباشرة للمجموعة الحالية!`);
    } else {
      // Create new deck
      let finalTitle = newDeckTitle.trim() || 'مجموعة مستوردة من CSV';
      const isDuplicate = decks.some((d) => d.title.trim().toLowerCase() === finalTitle.toLowerCase());
      if (isDuplicate) {
        finalTitle = `${finalTitle} (${new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })})`;
      }

      const newDeck: FlashcardDeck = {
        id: `deck-csv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: finalTitle,
        description: `مجموعة تحتوي على ${formattedCards.length} بطاقة تم استيرادها عبر ملف CSV.`,
        category: newDeckCategory || 'عقارات وتقييم',
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        cards: formattedCards,
      };

      addDeck(newDeck);
      showToast(`🎉 تم إنشاء مجموعة "${newDeck.title}" بـ ${formattedCards.length} بطاقة بنجاح!`);
    }

    onClose();
    setRawInput('');
    setParsedCards([]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full border border-amber-500/30 shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950 p-5 text-white border-b border-amber-500/30 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute left-4 top-4 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/10">
              <FileSpreadsheet className="w-6 h-6 stroke-[2.5]" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-amber-300">
                  استيراد البطاقات من ملف CSV
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30">
                  توليد جماعي
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                قم برفع ملف Excel أو CSV لإضافة مئات البطاقات بضغطة زر واحدة
              </p>
            </div>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1">

          {/* Sample Download Banner */}
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-xs gap-3">
            <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 font-bold">
              <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>تحتاج إلى نموذج جاهز للبدء؟</span>
            </div>
            <button
              onClick={downloadSampleCsv}
              className="py-1.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[11px] transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تحميل النموذج (.csv)</span>
            </button>
          </div>

          {/* Import Target Choice */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-900 dark:text-white">
              وجهة استيراد البطاقات:
            </label>
            <div className="grid grid-cols-2 gap-2">
              {currentDeckTitle && (
                <button
                  type="button"
                  onClick={() => setImportMode('current')}
                  className={`p-3 rounded-2xl border text-xs font-black text-right transition-all cursor-pointer flex items-center gap-2 ${
                    importMode === 'current'
                      ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Plus className="w-4 h-4 text-amber-500 shrink-0" />
                  <div className="truncate">
                    <div>دمج في المجموعة الحالية</div>
                    <div className="text-[10px] font-normal text-slate-400 truncate">"{currentDeckTitle}"</div>
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => setImportMode('new')}
                className={`p-3 rounded-2xl border text-xs font-black text-right transition-all cursor-pointer flex items-center gap-2 ${
                  importMode === 'new'
                    ? 'bg-amber-500/10 border-amber-500 text-amber-600 dark:text-amber-400'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                <Layers className="w-4 h-4 text-amber-500 shrink-0" />
                <div>
                  <div>إنشاء مجموعة جديدة بالكامل</div>
                  <div className="text-[10px] font-normal text-slate-400">حفظ كـ Deck جديد</div>
                </div>
              </button>
            </div>
          </div>

          {/* If creating a new deck, ask for title & category */}
          {importMode === 'new' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="sm:col-span-2 space-y-1">
                <label className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">
                  اسم المجموعة الجديدة *
                </label>
                <input
                  type="text"
                  value={newDeckTitle}
                  onChange={(e) => setNewDeckTitle(e.target.value)}
                  placeholder="أدخل عنوان المجموعة..."
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">
                  التصنيف
                </label>
                <select
                  value={newDeckCategory}
                  onChange={(e) => setNewDeckCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="عقارات وتقييم">عقارات وتقييم</option>
                  <option value="أنظمة ولوائح">أنظمة ولوائح</option>
                  <option value="مصطلحات مالية">مصطلحات مالية</option>
                  <option value="تسويق عقاري">تسويق عقاري</option>
                  <option value="عام">عام</option>
                </select>
              </div>
            </div>
          )}

          {/* File Upload Dropzone */}
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-900 dark:text-white flex items-center justify-between">
              <span>اختر ملف CSV أو الصق النصوص مباشرة:</span>
              <span className="text-[10px] text-amber-500 font-bold">يدعم الترميز العربي UTF-8</span>
            </label>

            <label className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300 hover:bg-emerald-500/5 group">
              <Upload className="w-6 h-6 text-emerald-500 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                اضغط هنا لاختيار ملف (.csv, .tsv, .txt) من جهازك
              </span>
              <span className="text-[10px] text-slate-400">أو اسحب الملف وإفلاطه هنا</span>
              <input
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Textarea Fallback */}
          <div className="space-y-1">
            <textarea
              rows={3}
              value={rawInput}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="مثال على المحتوى:&#10;السؤال الأول,الإجابة الأول,تلميح اختياري&#10;&quot;السؤال الثاني&quot;,&quot;الإجابة الثانية&quot;,تلميح"
              className="w-full p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-emerald-300 font-mono text-xs border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-emerald-500 resize-none placeholder:text-slate-400"
            />
          </div>

          {/* Error Message */}
          {parseError && (
            <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold flex items-center gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Parsed Cards Preview Box */}
          {parsedCards.length > 0 && (
            <div className="bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-transparent rounded-2xl p-4 border border-emerald-500/40 space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 text-xs font-black">
                    تم استخراج {parsedCards.length} بطاقة
                  </span>
                  {headerDetected && (
                    <span className="text-[10px] font-bold text-slate-400">
                      (تم تخطي سطر العناوين تلقائياً)
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 cursor-pointer hover:underline"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showPreview ? 'إخفاء المعاينة' : 'عرض المعاينة'}</span>
                  {showPreview ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {showPreview && (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {parsedCards.map((c, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-1 shadow-2xs"
                    >
                      <div className="font-extrabold text-slate-900 dark:text-white flex items-start gap-1.5">
                        <span className="text-emerald-500 font-black">{idx + 1}.</span>
                        <span>{c.front}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 font-medium border-t border-slate-100 dark:border-slate-800 pt-1 flex items-center justify-between">
                        <span>الإجابة: {c.back}</span>
                        {c.hint && <span className="text-amber-500 text-[10px]">💡 {c.hint}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Footer Actions */}
        <div className="p-5 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 shrink-0">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-extrabold hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            إلغاء
          </button>

          <button
            disabled={parsedCards.length === 0}
            onClick={handleConfirmImport}
            className={`flex-1 py-3 rounded-2xl font-black text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
              parsedCards.length > 0
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-emerald-500/20 hover:scale-[1.02]'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed shadow-none'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
            <span>تأكيد استيراد ({parsedCards.length}) بطاقة 🚀</span>
          </button>
        </div>

      </div>
    </div>
  );
};
